"""
NH MNK - Procedural 3D Uterus, Fallopian Tube, Ovary & Corpus Luteum Cutaway Generator (Blender 5.3 bpy)
Refactored museum-grade, Style A Anatomical Atlas normal-anatomy base mesh (export_yup=False).
Clean deformation-ready topology with zero clipping, zero stiff rods/claws, and translucent peritoneal cradling.

Exact 7 Named Meshes (compatible with OrganViewport.tsx parameter-driven rupture & hemoperitoneum):
  1. Uterus_Pelvic_Wall            (origin [0, 0, 0])         - Sculpted uterus, flared flat ovarian ligament & soft translucent pelvic peritoneum (Pouch of Douglas)
  2. Fallopian_Tube_Fimbria        (origin [0, 0, 0])         - Gracefully arched tube w/ 11 thin ruffled petal-like fimbriae softly embracing ovary
  3. Ovary_Cortex_Cutaway          (origin [0.58, 0.14, 0])   - Clean quad-grid almond ovary coronal cutaway w/ pearlescent tunica, blush cortex & resting follicles
  4. Corpus_Luteum_Body            (origin [0.68, 0.16, 0.16])- Asymmetric organic biological thick-walled folded golden corpus luteum + central cavity
  5. Luteal_Capillary_Ring         (origin [0.68, 0.16, 0.19])- Ultra-fine tapered conforming microvascular network hugging luteal folds (zero intersecting back rod!)
  6. Rupture_Fissure_Clot          (origin [1.04, -0.08, 0.28])- Parameter-driven rupture tear mesh (hidden in normal base state; revealed in Three.js on rupture)
  7. Douglas_Pouch_Hemoperitoneum  (origin [0.00, -1.12, -0.14])- Parameter-driven conforming blood pool (hidden in normal base state; rises in Three.js on bleed)
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix


# =============================================================================
# Scene, Color, Math & Material Helpers
# =============================================================================

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgb(hex_str: str) -> tuple:
    h = hex_str.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b))


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def clamp(x: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, x))


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def make_material(
    name: str,
    base_color: tuple,
    roughness: float = 0.42,
    metallic: float = 0.0,
    alpha: float = 1.0,
    coat: float = 0.18,
    coat_roughness: float = 0.24,
    use_vertex_color: bool = False,
):
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        if use_vertex_color:
            vcol = nt.nodes.new("ShaderNodeVertexColor")
            vcol.layer_name = "Col"
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[6].default_value = (*base_color, 1.0)
            nt.links.new(vcol.outputs["Color"], mix.inputs[7])
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    if alpha < 0.99 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def smooth_mesh(obj):
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        for poly in mesh.polygons:
            poly.use_smooth = True


def apply_vertex_color_fn(mesh, color_fn):
    vcol = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    verts = mesh.vertices
    for poly in mesh.polygons:
        mi = poly.material_index
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            v = verts[vi]
            r, g, b = color_fn(v.co, v.normal, mi)
            vcol.data[li].color = (clamp(r, 0.0, 1.0), clamp(g, 0.0, 1.0), clamp(b, 0.0, 1.0), 1.0)


def catmull_rom_sample(points: list, t_global: float) -> Vector:
    vecs = [Vector(p) for p in points]
    n = len(vecs)
    if t_global <= 0.0:
        return vecs[0].copy()
    if t_global >= 1.0:
        return vecs[-1].copy()
    scaled = t_global * (n - 1)
    i = min(int(scaled), n - 2)
    t = scaled - i
    p0 = vecs[max(0, i - 1)]
    p1 = vecs[i]
    p2 = vecs[i + 1]
    p3 = vecs[min(n - 1, i + 2)]
    t2 = t * t
    t3 = t2 * t
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * t
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
    )


def sample_curve(ctrl_pts: list, n_samples: int) -> list[Vector]:
    return [catmull_rom_sample(ctrl_pts, i / (n_samples - 1)) for i in range(n_samples)]


def compute_parallel_transport_frames(pts: list[Vector], init_up: Vector = Vector((0.0, 0.0, 1.0))):
    n = len(pts)
    tangents = []
    for i in range(n):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        tangents.append(t)

    t0 = tangents[0]
    n0 = init_up - t0 * init_up.dot(t0)
    if n0.length < 1e-4:
        alt = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        n0 = alt - t0 * alt.dot(t0)
    n0.normalize()

    normals = [n0]
    binormals = [t0.cross(n0).normalized()]
    for i in range(1, n):
        t_prev = tangents[i - 1]
        t_curr = tangents[i]
        axis = t_prev.cross(t_curr)
        sin_a = axis.length
        cos_a = clamp(t_prev.dot(t_curr), -1.0, 1.0)
        if sin_a > 1e-6:
            axis.normalize()
            angle = math.atan2(sin_a, cos_a)
            rot = Matrix.Rotation(angle, 3, axis)
            ni = (rot @ normals[-1]).normalized()
        else:
            ni = normals[-1].copy()
        ni = (ni - t_curr * ni.dot(t_curr)).normalized()
        bi = t_curr.cross(ni).normalized()
        normals.append(ni)
        binormals.append(bi)
    return tangents, normals, binormals


def add_tube_to_bmesh(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii: list[float],
    ring_steps: int = 16,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    init_up: Vector = Vector((0.0, 0.0, 1.0)),
):
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=init_up)
    rings = []
    for i, c in enumerate(pts):
        r = radii[i]
        ni = normals[i]
        bi = binormals[i]
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * math.tau
            p = c + (ni * math.cos(ang) + bi * math.sin(ang)) * r
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = mat_idx

    if cap_start:
        c0, t0, n0, b0, r0 = pts[0], tangents[0], normals[0], binormals[0], radii[0]
        prev = rings[0]
        for k in (1, 2):
            phi = (k / 3.0) * (0.5 * math.pi)
            cr = r0 * math.cos(phi)
            cz = -r0 * math.sin(phi)
            nxt = [
                bm.verts.new(
                    c0 + t0 * cz + (n0 * math.cos(j / ring_steps * math.tau) + b0 * math.sin(j / ring_steps * math.tau)) * cr
                )
                for j in range(ring_steps)
            ]
            for j in range(ring_steps):
                jn = (j + 1) % ring_steps
                bm.faces.new((prev[jn], prev[j], nxt[j], nxt[jn])).material_index = mat_idx
            prev = nxt
        tip = bm.verts.new(c0 - t0 * r0)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((prev[jn], prev[j], tip)).material_index = mat_idx

    if cap_end:
        ce, te, ne, be, re = pts[-1], tangents[-1], normals[-1], binormals[-1], radii[-1]
        prev = rings[-1]
        for k in (1, 2):
            phi = (k / 3.0) * (0.5 * math.pi)
            cr = re * math.cos(phi)
            cz = re * math.sin(phi)
            nxt = [
                bm.verts.new(
                    ce + te * cz + (ne * math.cos(j / ring_steps * math.tau) + be * math.sin(j / ring_steps * math.tau)) * cr
                )
                for j in range(ring_steps)
            ]
            for j in range(ring_steps):
                jn = (j + 1) % ring_steps
                bm.faces.new((prev[j], prev[jn], nxt[jn], nxt[j])).material_index = mat_idx
            prev = nxt
        tip = bm.verts.new(ce + te * re)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((prev[j], prev[jn], tip)).material_index = mat_idx


def square_to_unit_disc(u: float, v: float) -> tuple[float, float]:
    return (
        u * math.sqrt(max(0.0, 1.0 - 0.5 * v * v)),
        v * math.sqrt(max(0.0, 1.0 - 0.5 * u * u)),
    )


# =============================================================================
# Shared Organic Corpus Luteum Radial Field (ensures capillaries cling flush!)
# =============================================================================

def eval_luteum_radius(u: float) -> tuple[float, float]:
    """
    Asymmetric biological corpus luteum outline:
    breaks mechanical gear-donut symmetry using multi-frequency non-harmonic folds.
    Returns (R_center_ring, wall_half_thickness).
    """
    # Organic irregular biological lobulations (velvety rounded uneven folds, zero sharp corners!)
    f1 = 0.038 * math.sin(u * 6.0 + 0.55)
    f2 = 0.024 * math.cos(u * 9.0 - 1.25)
    f3 = 0.011 * math.sin(u * 12.0 + 2.40)
    f4 = 0.022 * math.cos(u * 2.0 - 0.45)  # gentle overall ovoid asymmetry
    r_maj = 0.302 + f1 + f2 + f3 + f4

    # Plump organic wall varies smoothly from lobe to lobe
    w_var = 0.020 * math.sin(u * 6.0 + 0.85) + 0.010 * math.cos(u * 10.0 - 0.6)
    r_wall = 0.120 + w_var
    return r_maj, r_wall


# =============================================================================
# 1. Uterus_Pelvic_Wall (Organic Uterus + Flared Flat Ovarian Ligament + Translucent Peritoneum)
# =============================================================================

def eval_peritoneum_surface(u: float, v: float) -> Vector:
    """
    Sculpted anatomical pelvic floor & Pouch of Douglas cul-de-sac concavity
    wrapping naturally behind the uterine cervix and beneath the ovary (zero flat disk!).
    """
    dx, dz_n = square_to_unit_disc(u, lerp(-1.0, 1.0, v))
    x = -0.10 + dx * 1.62
    z = -0.26 + dz_n * 0.66

    # Deep posterior peritoneal reflection (broad ligament & rectouterine fold) curving smoothly upward
    back_rise = 0.88 * (max(0.0, -dz_n) ** 1.45)
    lat_cradle = 0.34 * (dx * dx)
    douglas_dip = -0.26 * math.exp(-(((x - 0.04) / 0.82) ** 2 + ((z + 0.14) / 0.44) ** 2))
    cervix_seat = 0.08 * math.exp(-(((x + 1.18) / 0.46) ** 2 + ((z + 0.14) / 0.38) ** 2))
    soft_fold = 0.022 * math.sin(x * 3.1 + 0.4) * math.cos(z * 3.6)

    y = -1.12 + back_rise + lat_cradle + douglas_dip + cervix_seat + soft_fold
    return Vector((x, y, z))


def build_uterus_pelvic_wall(mat_uterus, mat_ligament, mat_peritoneum, mat_endometrium, mat_artery):
    bm = bmesh.new()

    # --- A. Sculpted Coronal-Cutaway Pear Uterus (Thick Myometrium + Recessed Endometrial Cavity!) ---
    ux_center = -1.18
    uz_center = -0.14
    z_cut_u = 0.04
    u_prof = [
        (0.00, -0.92, 0.00),
        (0.24, -0.84, 0.22),
        (0.29, -0.58, 0.26),  # cervical isthmus
        (0.43, -0.20, 0.34),  # lower uterine segment
        (0.65,  0.24, 0.43),  # uterine corpus
        (0.75,  0.66, 0.45),  # cornual flare
        (0.57,  0.95, 0.36),  # rounded fundus dome
        (0.26,  1.07, 0.19),
        (0.00,  1.11, 0.00),
    ]
    v_steps = 40
    t_steps = 34  # posterior half-shell (-pi/2 .. +pi/2) with rounded beveled coronal cutaway front!
    rim_steps = 4

    def eval_uterus_outer(v: float):
        p = catmull_rom_sample(u_prof, v)
        return max(0.02, p.x), p.y, max(0.02, p.z), 0.04 * math.sin(v * math.pi)

    def eval_cavity_half_width(y: float) -> float:
        # Triangular endometrial cavity (wide at upper corpus/fundus, slender in cervical canal)
        if y < -0.78 or y > 0.84:
            return 0.0
        if y < -0.18:
            # Slender cervical canal
            return lerp(0.045, 0.068, smoothstep(-0.78, -0.18, y))
        # Triangular uterine corpus cavity widening toward cornua then rounding off at fundus
        w_up = lerp(0.068, 0.34, smoothstep(-0.18, 0.56, y))
        top_close = 1.0 - smoothstep(0.54, 0.84, y) ** 1.3
        return max(0.0, w_up * top_close)

    # 1. Posterior sculpted uterine shell (myometrium exterior, mat 0)
    post_rings = []
    for iv in range(1, v_steps):
        v = iv / v_steps
        rx, y, rz, x_shift = eval_uterus_outer(v)
        ring = []
        for it in range(t_steps + 1):
            ang = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            cornu = 1.0 + 0.06 * max(0.0, math.sin(ang)) * math.exp(-((y - 0.62) / 0.32) ** 2)
            # Subtle organic smooth-muscle contour undulation
            ripple = 0.008 * math.sin(y * 9.5 + ang * 4.0)
            x = ux_center + x_shift + (rx * cornu + ripple) * math.sin(ang)
            z = uz_center + z_cut_u - (rz + ripple * 0.6) * math.cos(ang)
            ring.append(bm.verts.new(Vector((x, y, z))))
        post_rings.append(ring)

    bot_v = bm.verts.new(Vector((ux_center, -0.92, uz_center + z_cut_u - 0.06)))
    top_v = bm.verts.new(Vector((ux_center,  1.11, uz_center + z_cut_u - 0.06)))

    for iv in range(len(post_rings) - 1):
        rA, rB = post_rings[iv], post_rings[iv + 1]
        for it in range(t_steps):
            bm.faces.new((rA[it], rA[it + 1], rB[it + 1], rB[it])).material_index = 0
    for it in range(t_steps):
        bm.faces.new((post_rings[0][it + 1], post_rings[0][it], bot_v)).material_index = 0
        bm.faces.new((post_rings[-1][it], post_rings[-1][it + 1], top_v)).material_index = 0

    # 2. Anterior Coronal Cutaway Wall (boundary-fitted smooth myometrium + smooth endometrial cavity, ZERO stair-stepping!)
    # Columns: 0..6 left myometrium | 6..16 smooth endometrial cavity | 16..22 right myometrium
    n_wall = 6
    n_cav = 10
    cut_cols = n_wall * 2 + n_cav  # 22 columns whose seam aligns EXACTLY with ±cav_w(y)!
    front_grid = []
    for iv, r_post in enumerate(post_rings):
        v = (iv + 1) / v_steps
        rx, y, rz, x_shift = eval_uterus_outer(v)
        v_left = r_post[0]
        v_right = r_post[-1]
        cx_u = ux_center + x_shift
        cav_w = eval_cavity_half_width(y)
        # Keep cavity smoothly pinched near 0 outside cavity Y range so grid stays topologically regular
        half_c = max(0.008, min(cav_w, (v_right.co.x - v_left.co.x) * 0.36))
        x_cav_l = cx_u - half_c
        x_cav_r = cx_u + half_c

        row = [v_left]
        # Left myometrium wall columns (1..n_wall)
        for iw in range(1, n_wall + 1):
            t = iw / n_wall
            x = lerp(v_left.co.x, x_cav_l, t)
            # Rounded organic bevel rising from outer edge & gently rolling into cavity lip
            bevel = 0.042 * math.sin(lerp(0.0, 0.85, t) * math.pi) ** 0.55
            z = uz_center + z_cut_u + bevel
            row.append(bm.verts.new(Vector((x, y, z))))
        # Inner endometrial cavity columns (1..n_cav-1)
        for ic in range(1, n_cav):
            fc = ic / n_cav
            x = lerp(x_cav_l, x_cav_r, fc)
            if cav_w > 0.018:
                u_c = 2.0 * fc - 1.0  # -1..+1
                depth_env = smoothstep(0.018, 0.060, cav_w)
                ruga = 0.007 * math.sin(y * 26.0) * math.cos(u_c * 3.14)
                recess = -0.145 * depth_env * ((1.0 - u_c * u_c) ** 0.68) + ruga * depth_env
                lip = 0.020 * (u_c * u_c)
                z = uz_center + z_cut_u + lip + recess
            else:
                z = uz_center + z_cut_u + 0.036
            row.append(bm.verts.new(Vector((x, y, z))))
        # Right cavity lip + right myometrium wall columns (0..n_wall-1)
        for iw in range(n_wall):
            t = iw / n_wall
            x = lerp(x_cav_r, v_right.co.x, t)
            bevel = 0.042 * math.sin(lerp(0.15, 1.0, t) * math.pi) ** 0.55
            z = uz_center + z_cut_u + bevel
            row.append(bm.verts.new(Vector((x, y, z))))
        row.append(v_right)
        front_grid.append(row)

    for iv in range(len(front_grid) - 1):
        v_mid = (iv + 1.5) / v_steps
        _, y_mid, _, _ = eval_uterus_outer(v_mid)
        has_cav = eval_cavity_half_width(y_mid) > 0.022
        rA, rB = front_grid[iv], front_grid[iv + 1]
        for ic in range(cut_cols):
            is_endo = has_cav and (n_wall <= ic < n_wall + n_cav)
            bm.faces.new((rA[ic], rB[ic], rB[ic + 1], rA[ic + 1])).material_index = 3 if is_endo else 0
    for ic in range(cut_cols):
        bm.faces.new((front_grid[0][ic], front_grid[0][ic + 1], bot_v)).material_index = 0
        bm.faces.new((front_grid[-1][ic + 1], front_grid[-1][ic], top_v)).material_index = 0

    # --- B. Graceful Flared Flat Ovarian Proper Ligament + Mesovarium Curtain ---
    lig_ctrl = [
        (-0.56,  0.42, -0.12),
        (-0.42,  0.29, -0.10),
        (-0.29,  0.20, -0.07),
        (-0.16,  0.16, -0.04),
    ]
    n_lig = 28
    lig_pts = sample_curve(lig_ctrl, n_lig)
    tangents, normals, binormals = compute_parallel_transport_frames(lig_pts, init_up=Vector((0.0, 0.0, 1.0)))
    lig_rings = []
    sec_steps = 18
    for i, c in enumerate(lig_pts):
        u = i / (n_lig - 1)
        end_flare = 1.0 + 0.78 * ((2.0 * u - 1.0) ** 2)
        ry_band = 0.068 * end_flare
        rz_band = 0.032 * (0.9 + 0.35 * ((2.0 * u - 1.0) ** 2))
        ni = normals[i]
        bi = binormals[i]
        ring = []
        for j in range(sec_steps):
            ang = (j / sec_steps) * math.tau
            p = c + ni * (math.cos(ang) * rz_band) + bi * (math.sin(ang) * ry_band)
            ring.append(bm.verts.new(p))
        lig_rings.append(ring)

    for i in range(len(lig_rings) - 1):
        rA, rB = lig_rings[i], lig_rings[i + 1]
        for j in range(sec_steps):
            jn = (j + 1) % sec_steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = 1
    bm.faces.new(tuple(reversed(lig_rings[0]))).material_index = 1
    bm.faces.new(tuple(lig_rings[-1])).material_index = 1

    # --- C. Uterine-Ovarian Arterial Arcade hugging right uterine lateral wall & mesovarium snugly ---
    ut_art_ctrl = [
        (-0.88, -0.80, -0.18),
        (-0.84, -0.44, -0.16),
        (-0.72, -0.06, -0.16),
        (-0.56,  0.30, -0.13),
        (-0.24,  0.40, -0.13),
        ( 0.14,  0.44, -0.14),
        ( 0.54,  0.48, -0.14),
        ( 0.92,  0.42, -0.12),
    ]
    art_pts = sample_curve(ut_art_ctrl, 56)
    art_pts_w = []
    for i, pt in enumerate(art_pts):
        u = i / 55.0
        tort = 0.018 * math.sin(u * math.tau * 5.0)
        art_pts_w.append(pt + Vector((tort * 0.5, tort * 0.7, 0.010 * math.cos(u * math.tau * 4.0))))
    art_rads = [lerp(0.030, 0.019, i / 55.0) for i in range(56)]
    add_tube_to_bmesh(bm, art_pts_w, art_rads, ring_steps=12, mat_idx=4)

    for bx, by in ((0.18, 0.42), (0.46, 0.46), (0.74, 0.44)):
        twig = sample_curve([(bx, by, -0.14), (bx + 0.03, by - 0.12, -0.12), (bx + 0.05, by - 0.24, -0.10)], 14)
        add_tube_to_bmesh(bm, twig, [lerp(0.017, 0.009, k / 13.0) for k in range(14)], ring_steps=10, mat_idx=4)

    # --- D. Sculpted Thick Organic Pelvic Peritoneum / Pouch of Douglas Cradle (zero paper-thin disk!) ---
    N_p = 32
    top_grid = []
    bot_grid = []
    for iv in range(N_p + 1):
        vf = iv / N_p
        t_row = []
        b_row = []
        for iu in range(N_p + 1):
            uf = lerp(-1.0, 1.0, iu / N_p)
            p = eval_peritoneum_surface(uf, vf)
            r_edge = math.hypot(uf, lerp(-1.0, 1.0, vf))
            # Substantive rounded biological cushion thickness tapering cleanly to rounded edge
            thick = lerp(0.088, 0.024, clamp(r_edge / 1.25, 0.0, 1.0))
            t_row.append(bm.verts.new(p))
            b_row.append(bm.verts.new(p + Vector((0.0, -thick, -thick * 0.35))))
        top_grid.append(t_row)
        bot_grid.append(b_row)

    for iv in range(N_p):
        for iu in range(N_p):
            bm.faces.new((top_grid[iv][iu], top_grid[iv + 1][iu], top_grid[iv + 1][iu + 1], top_grid[iv][iu + 1])).material_index = 2
            bm.faces.new((bot_grid[iv][iu], bot_grid[iv][iu + 1], bot_grid[iv + 1][iu + 1], bot_grid[iv + 1][iu])).material_index = 2

    for iu in range(N_p):
        bm.faces.new((top_grid[0][iu], top_grid[0][iu + 1], bot_grid[0][iu + 1], bot_grid[0][iu])).material_index = 2
        bm.faces.new((top_grid[N_p][iu + 1], top_grid[N_p][iu], bot_grid[N_p][iu], bot_grid[N_p][iu + 1])).material_index = 2
    for iv in range(N_p):
        bm.faces.new((top_grid[iv + 1][0], top_grid[iv][0], bot_grid[iv][0], bot_grid[iv + 1][0])).material_index = 2
        bm.faces.new((top_grid[iv][N_p], top_grid[iv + 1][N_p], bot_grid[iv + 1][N_p], bot_grid[iv][N_p])).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Uterus_Pelvic_Wall")
    bm.to_mesh(mesh)
    bm.free()

    def uterus_vcol(co, nrm, mi):
        if mi == 3:
            # Rich rosy secretory endometrial lining shading deeper in cavity recess
            depth = clamp((co.z + 0.28) / 0.24, 0.0, 1.0)
            return (lerp(0.84, 0.99, depth), lerp(0.56, 0.74, depth), lerp(0.54, 0.70, depth))
        if mi == 4:
            return (0.95, 0.92, 0.90)
        if mi == 2:
            # Soft warm ivory peritoneal fold gradient
            v = clamp(0.88 + 0.09 * smoothstep(-1.3, -0.5, co.y), 0.80, 1.0)
            return (v, v * 0.96, v * 0.91)
        grain = 0.032 * math.sin(co.y * 22.0 + co.x * 15.0)
        v = clamp(0.95 + grain, 0.86, 1.0)
        return (v, v * 0.93, v * 0.89)

    apply_vertex_color_fn(mesh, uterus_vcol)

    obj = bpy.data.objects.new("Uterus_Pelvic_Wall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_uterus)
    obj.data.materials.append(mat_ligament)
    obj.data.materials.append(mat_peritoneum)
    obj.data.materials.append(mat_endometrium)
    obj.data.materials.append(mat_artery)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Fallopian_Tube_Fimbria (Graceful Tube + 11 Soft Ruffled Petal Fimbriae)
# =============================================================================

def build_fallopian_tube(mat_tube, mat_fimbria):
    """
    Smoothly flaring fallopian tube (isthmus -> ampulla -> open funnel infundibulum)
    crowned with 11 thin, wavy, petal-like fringed mucosal fimbriae gently embracing the ovary
    (completely replacing the old stiff claw/finger tubes!).
    """
    bm = bmesh.new()

    ctrl = [
        (-0.62,  0.68, -0.14),  # seamlessly emerges from right uterine cornu
        (-0.24,  0.92, -0.10),  # slender isthmus
        ( 0.28,  1.06, -0.06),  # graceful ampulla arch above ovary
        ( 0.88,  1.00, -0.04),  # widening ampulla curving downward
        ( 1.28,  0.76, -0.01),  # infundibulum neck turning softly toward lateral ovary
        ( 1.42,  0.54,  0.03),  # flared infundibulum rim opening toward ovary
    ]
    n_tube = 46
    pts = sample_curve(ctrl, n_tube)
    radii = []
    for i in range(n_tube):
        u = i / (n_tube - 1)
        # Organic subtle ampulla fullness + graceful funnel flare at infundibulum mouth
        r = lerp(0.066, 0.132, smoothstep(0.10, 0.78, u)) + 0.055 * smoothstep(0.76, 1.0, u) ** 1.5
        radii.append(r)

    # Leave the infundibulum mouth open slightly recessed so petals emerge organically around the funnel!
    add_tube_to_bmesh(bm, pts, radii, ring_steps=20, mat_idx=0, cap_start=True, cap_end=False)

    # Close infundibulum inner funnel gracefully into an invaginated ostium
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))
    c_end = pts[-1]
    t_end = tangents[-1]
    n_end = normals[-1]
    b_end = binormals[-1]
    r_end = radii[-1]

    # Build funnel mouth rim ring + recessed ostium ring
    ring_steps = 20
    mouth_outer = [
        bm.verts.new(c_end + (n_end * math.cos(j / ring_steps * math.tau) + b_end * math.sin(j / ring_steps * math.tau)) * r_end)
        for j in range(ring_steps)
    ]
    mouth_in = [
        bm.verts.new(
            c_end - t_end * 0.09 + (n_end * math.cos(j / ring_steps * math.tau) + b_end * math.sin(j / ring_steps * math.tau)) * (r_end * 0.35)
        )
        for j in range(ring_steps)
    ]
    ostium_center = bm.verts.new(c_end - t_end * 0.14)
    for j in range(ring_steps):
        jn = (j + 1) % ring_steps
        bm.faces.new((mouth_outer[j], mouth_outer[jn], mouth_in[jn], mouth_in[j])).material_index = 1
        bm.faces.new((mouth_in[j], mouth_in[jn], ostium_center)).material_index = 1

    # --- 12 Soft, Thin, Flowing Silk-Petal Fimbriae Seamless from Infundibulum Rim ---
    n_petals = 12
    for k in range(n_petals):
        ang = (k / n_petals) * math.tau + 0.12
        rad_dir = (n_end * math.cos(ang) + b_end * math.sin(ang)).normalized()
        tan_dir = t_end.cross(rad_dir).normalized()

        # Longer, softly draping ovarian fimbriae reaching gently around the right-upper rim of the ovary
        toward_ovary = clamp(-rad_dir.x * 0.65 - rad_dir.y * 0.45, 0.0, 1.0)
        p_len = 0.28 + 0.16 * toward_ovary + 0.04 * math.sin(k * 2.3)
        p_width = 0.072 + 0.018 * math.cos(k * 1.7)
        flare_amt = 0.065 + 0.04 * math.sin(k * 3.1)

        l_segs = 10
        petal_top = []
        petal_bot = []
        for il in range(l_segs + 1):
            f = il / l_segs
            # Start tucked seamlessly (-0.05 along t_end) inside the infundibulum rim so there is ZERO dark seam!
            t_prog = lerp(-0.055, p_len, f)
            curl = math.sin(f * math.pi * 0.9) * flare_amt - (f * f) * (0.09 * toward_ovary)
            ripple = 0.020 * math.sin(f * 5.0 + k * 1.5) * f
            center = (
                c_end
                + rad_dir * (r_end * 0.94 + curl)
                + t_end * t_prog
                + Vector((-0.09 * toward_ovary * f * f, -0.05 * f * f, ripple))
            )
            w_f = p_width * math.sin(lerp(0.28, 0.95, f) * math.pi)
            thick_f = lerp(0.015, 0.0045, f)

            row_t = []
            row_b = []
            for sw in (-1.0, 0.0, 1.0):
                cup = (1.0 - sw * sw) * 0.012 * math.sin(f * math.pi)
                ruffle = 0.014 * sw * math.sin(f * 5.6 + k * 2.1) * f
                pt = center + tan_dir * (sw * w_f) + rad_dir * (cup + ruffle)
                row_t.append(bm.verts.new(pt + rad_dir * (thick_f * 0.5)))
                row_b.append(bm.verts.new(pt - rad_dir * (thick_f * 0.5)))
            petal_top.append(row_t)
            petal_bot.append(row_b)

        for il in range(l_segs):
            for iw in range(2):
                bm.faces.new((petal_top[il][iw], petal_top[il][iw + 1], petal_top[il + 1][iw + 1], petal_top[il + 1][iw])).material_index = 1
                bm.faces.new((petal_bot[il][iw + 1], petal_bot[il][iw], petal_bot[il + 1][iw], petal_bot[il + 1][iw + 1])).material_index = 1
            bm.faces.new((petal_top[il][0], petal_top[il + 1][0], petal_bot[il + 1][0], petal_bot[il][0])).material_index = 1
            bm.faces.new((petal_top[il + 1][2], petal_top[il][2], petal_bot[il][2], petal_bot[il + 1][2])).material_index = 1
        for iw in range(2):
            bm.faces.new((petal_top[l_segs][iw], petal_top[l_segs][iw + 1], petal_bot[l_segs][iw + 1], petal_bot[l_segs][iw])).material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Fallopian_Tube_Fimbria")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Fallopian_Tube_Fimbria", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_tube)
    obj.data.materials.append(mat_fimbria)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Ovary_Cortex_Cutaway (Clean Quad-Grid Almond Ovary Cutaway, Zero Pinch)
# =============================================================================

def build_ovary_cortex_cutaway(mat_tunica, mat_cortex, mat_follicle):
    """
    Almond-shaped ovary centered at (0.58, 0.14, 0.0):
      - Clean 24x24 quad-grid anterior stroma cutaway (zero center triangle pinch!)
      - Crisp pearlescent tunica albuginea bevel rim & sculpted posterior almond dome
      - 4 resting translucent follicles on medial-left cortex
    """
    origin = Vector((0.58, 0.14, 0.0))
    bm = bmesh.new()

    rx, ry, rz = 0.84, 0.54, 0.42
    z_cut = 0.14
    wall_frac = 0.885

    # --- A. High-Res Quad-Grid Anterior Stroma Face (mat 1, 36x36 quads) ---
    N = 36
    grid = []
    for iy in range(N + 1):
        v = lerp(-1.0, 1.0, iy / N)
        row = []
        for ix in range(N + 1):
            u = lerp(-1.0, 1.0, ix / N)
            dx, dy = square_to_unit_disc(u, v)
            bulge = 1.0 + 0.06 * max(0.0, dx)
            x = dx * rx * wall_frac
            y = dy * ry * wall_frac * bulge
            d_lut = math.hypot(x - 0.10, y - 0.02)
            niche = -0.028 * math.exp(-((d_lut) / 0.36) ** 2)
            # Subtle organic ovarian stromal collagen swirl micro-relief
            stroma_relief = 0.008 * math.sin(x * 16.0 + y * 12.0) * math.cos(y * 14.0 - x * 9.0) * (1.0 - min(1.0, dx * dx + dy * dy))
            z = z_cut + 0.020 + niche + stroma_relief
            row.append(bm.verts.new(Vector((x, y, z))))
        grid.append(row)

    for iy in range(N):
        for ix in range(N):
            bm.faces.new((grid[iy][ix], grid[iy][ix + 1], grid[iy + 1][ix + 1], grid[iy + 1][ix])).material_index = 1

    rim_in = []
    for ix in range(N):
        rim_in.append(grid[0][ix])
    for iy in range(N):
        rim_in.append(grid[iy][N])
    for ix in range(N, 0, -1):
        rim_in.append(grid[N][ix])
    for iy in range(N, 0, -1):
        rim_in.append(grid[iy][0])
    u_steps = len(rim_in)

    perim_outer = [(v_in.co.x / wall_frac, v_in.co.y / wall_frac) for v_in in rim_in]

    # --- B. Beveled Pearlescent Tunica Rim (mat 0) ---
    rim_front = [bm.verts.new(Vector((px * 0.96, py * 0.96, z_cut + 0.036))) for px, py in perim_outer]
    rim_outer = [bm.verts.new(Vector((px, py, z_cut))) for px, py in perim_outer]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((rim_in[iu], rim_front[iu], rim_front[iun], rim_in[iun])).material_index = 0
        bm.faces.new((rim_front[iu], rim_outer[iu], rim_outer[iun], rim_front[iun])).material_index = 0

    # --- C. Posterior Almond Dome (mat 0) ---
    d_steps = 16
    dome_rings = [rim_outer]
    for idp in range(1, d_steps):
        frac = idp / d_steps
        phi = frac * 0.5 * math.pi
        sc = math.cos(phi) ** 0.90
        z = z_cut - (rz + z_cut) * (math.sin(phi) ** 0.96)
        dome_rings.append([bm.verts.new(Vector((px * sc, py * sc, z))) for px, py in perim_outer])
    pole_v = bm.verts.new(Vector((0.0, 0.0, -rz)))

    for idp in range(len(dome_rings) - 1):
        rA, rB = dome_rings[idp], dome_rings[idp + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rB[iu], rB[iun], rA[iun])).material_index = 0
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((dome_rings[-1][iu], pole_v, dome_rings[-1][iun])).material_index = 0

    # --- D. Multi-Stage Developing Follicles + Pearlescent Corpus Albicans on Medial Stroma ---
    follicles = [
        (-0.48,  0.10, z_cut + 0.024, 0.105, 2),  # Secondary antral follicle
        (-0.36, -0.20, z_cut + 0.022, 0.072, 2),  # Growing follicle
        (-0.58, -0.10, z_cut + 0.020, 0.052, 2),  # Primary follicle
        (-0.38,  0.27, z_cut + 0.022, 0.058, 2),  # Cortical follicle
        (-0.62,  0.14, z_cut + 0.020, 0.036, 2),  # Primordial follicle
        (-0.22, -0.32, z_cut + 0.024, 0.064, 0),  # Fibrous white Corpus Albicans scar
    ]
    for fx, fy, fz, fr, fmat in follicles:
        ret = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=fr)
        for v in ret["verts"]:
            if fmat == 0:
                # Scalloped irregular white corpus albicans fold
                ang = math.atan2(v.co.y, v.co.x)
                sc = 1.0 + 0.16 * math.sin(ang * 5.0)
                v.co.x *= sc
                v.co.y *= sc
            v.co.z *= 0.44
            v.co += Vector((fx, fy, fz))
            for f in v.link_faces:
                f.material_index = fmat

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Ovary_Cortex_Cutaway")
    bm.to_mesh(mesh)
    bm.free()

    def ovary_vcol(co, nrm, mi):
        if mi == 0:
            v = lerp(0.92, 1.0, smoothstep(-0.54, 0.54, co.y))
            return (v, v * 0.98, v * 0.95)
        if mi == 2:
            return (0.86, 0.95, 0.97)
        grain = 0.036 * math.sin(co.x * 34.0 + co.y * 28.0) * math.cos(co.y * 38.0 - co.x * 22.0)
        return (
            clamp(0.95 + grain, 0.84, 1.0),
            clamp(0.81 + grain * 0.8, 0.70, 0.94),
            clamp(0.77 + grain * 0.7, 0.66, 0.92),
        )

    apply_vertex_color_fn(mesh, ovary_vcol)

    obj = bpy.data.objects.new("Ovary_Cortex_Cutaway", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_tunica)
    obj.data.materials.append(mat_cortex)
    obj.data.materials.append(mat_follicle)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Corpus_Luteum_Body (Asymmetric Organic Biological Folded Thick-Walled Gland)
# =============================================================================

def build_corpus_luteum(mat_luteum, mat_cavity):
    """
    Irregular, asymmetric, organically folded mature corpus luteum (NO symmetrical gear donut!).
    Rich non-harmonic granulosa lutein folds + slightly irregular recessed central fibrin cavity.
    """
    origin = Vector((0.68, 0.16, 0.16))
    bm = bmesh.new()

    u_steps = 104
    v_steps = 24
    rings = []

    for iu in range(u_steps):
        u = (iu / u_steps) * math.tau
        r_maj, r_wall = eval_luteum_radius(u)
        cx = r_maj * math.cos(u)
        cy = r_maj * math.sin(u) * 0.90
        rad_dir = Vector((math.cos(u), math.sin(u), 0.0)).normalized()

        ring = []
        for iv in range(v_steps):
            v = (iv / v_steps) * math.tau
            # Subtle organic cross-section rippling so folds look soft & biological
            sub_fold = 1.0 + 0.08 * math.sin(u * 17.0 + v * 2.0) * math.cos(v)
            local_r = r_wall * sub_fold
            z_ripple = 0.012 * math.sin(u * 7.0 - 0.8) + 0.006 * math.cos(u * 13.0 + 1.2)
            p = (
                Vector((cx, cy, 0.022 + z_ripple))
                + rad_dir * (local_r * math.cos(v))
                + Vector((0.0, 0.0, local_r * 0.58 * math.sin(v)))
            )
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        rA, rB = rings[iu], rings[iun]
        for iv in range(v_steps):
            ivn = (iv + 1) % v_steps
            bm.faces.new((rA[iv], rB[iv], rB[ivn], rA[ivn])).material_index = 0

    # Organic irregular central cavity cushion (mat 1) conforming to inner luteal wall
    N_c = 16
    c_grid = []
    for iy in range(N_c + 1):
        vf = lerp(-1.0, 1.0, iy / N_c)
        row = []
        for ix in range(N_c + 1):
            uf = lerp(-1.0, 1.0, ix / N_c)
            dx, dy = square_to_unit_disc(uf, vf)
            r_n = math.hypot(dx, dy)
            ang = math.atan2(dy, dx)
            r_maj, r_wall = eval_luteum_radius(ang)
            r_inner = max(0.11, r_maj - r_wall * 0.65)
            x = dx * r_inner
            y = dy * r_inner * 0.90
            # Soft gently recessed serous/fibrin core
            z = 0.036 - 0.016 * (1.0 - r_n * r_n) + 0.004 * math.sin(ang * 5.0) * r_n
            row.append(bm.verts.new(Vector((x, y, z))))
        c_grid.append(row)
    for iy in range(N_c):
        for ix in range(N_c):
            bm.faces.new((c_grid[iy][ix], c_grid[iy][ix + 1], c_grid[iy + 1][ix + 1], c_grid[iy + 1][ix])).material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Corpus_Luteum_Body")
    bm.to_mesh(mesh)
    bm.free()

    def luteum_vcol(co, nrm, mi):
        if mi == 1:
            r = math.hypot(co.x, co.y)
            v = lerp(0.86, 0.98, clamp(r / 0.22, 0.0, 1.0))
            return (v, v * 0.88, v * 0.84)
        # Warm golden-ochre highlight on fold crests, slightly deeper amber-terracotta in crevices!
        crest = clamp((co.z - 0.01) / 0.095, 0.0, 1.0)
        mottle = 0.04 * math.sin(co.x * 32.0 + co.y * 27.0)
        return (
            clamp(lerp(0.86, 1.00, crest) + mottle, 0.74, 1.0),
            clamp(lerp(0.76, 0.96, crest) + mottle * 0.8, 0.64, 1.0),
            clamp(lerp(0.62, 0.86, crest), 0.50, 0.95),
        )

    apply_vertex_color_fn(mesh, luteum_vcol)

    obj = bpy.data.objects.new("Corpus_Luteum_Body", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_luteum)
    obj.data.materials.append(mat_cavity)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Luteal_Capillary_Ring (Ultra-Fine Tapered Conforming Microvascular Network)
# =============================================================================

def eval_luteum_surface_pt(u: float, radial_frac: float, z_offset: float = 0.005) -> Vector:
    """
    Computes a point directly clinging to the organic Corpus_Luteum_Body anterior surface!
    radial_frac = 0.0 -> outer luteal rim; 0.5 -> fold crest; 1.0 -> inner cavity margin.
    """
    r_maj, r_wall = eval_luteum_radius(u)
    v_ang = lerp(0.0, math.pi, radial_frac)  # sweeps over the front (+Z) of the thick wall
    z_ripple = 0.012 * math.sin(u * 7.0 - 0.8) + 0.006 * math.cos(u * 13.0 + 1.2)
    r_pt = r_maj + r_wall * math.cos(v_ang)
    x = r_pt * math.cos(u)
    y = r_pt * math.sin(u) * 0.90
    z = 0.022 + z_ripple + r_wall * 0.58 * math.sin(v_ang) + z_offset
    return Vector((x, y, z))


def build_luteal_capillary_ring(mat_capillary):
    """
    Delicate, finely tapered neo-angiogenic capillary arcade & branching micro-twigs
    tightly clinging to the corpus luteum folds.
    (Removed the intersecting posterior red feeder rod completely!)
    """
    origin = Vector((0.68, 0.16, 0.16))
    bm = bmesh.new()

    # 1. Slender peri-luteal arteriole wreath hugging the outer scalloped perimeter tightly
    n_ring = 96
    ring_pts = []
    ring_rads = []
    for i in range(n_ring + 1):
        u = (i / n_ring) * math.tau
        # Hug just inside the outer slope of the luteal wall (radial_frac ≈ 0.08)
        pt = eval_luteum_surface_pt(u, 0.08, z_offset=0.004)
        ring_pts.append(pt)
        # Ultra-fine vessel caliber (0.011 tapering gently to 0.0075 — NO thick rubber tubes!)
        ring_rads.append(0.0095 + 0.0022 * math.sin(u * 3.0 + 0.6))
    add_tube_to_bmesh(bm, ring_pts, ring_rads, ring_steps=10, mat_idx=0, cap_start=False, cap_end=False)

    # 2. 14 hierarchical tapering micro-capillary branches bifurcating smoothly across the luteal folds
    n_branches = 14
    for k in range(n_branches):
        u_base = (k / n_branches) * math.tau + 0.14 * math.sin(k * 2.1)
        # Main fine twig climbing up over the fold crest toward the inner cavity
        twig_pts = []
        twig_rads = []
        steps = 10
        for s in range(steps):
            f = s / (steps - 1)
            u_s = u_base + 0.11 * math.sin(f * 3.4 + k * 1.7) * f
            rf = lerp(0.08, 0.86, f)
            twig_pts.append(eval_luteum_surface_pt(u_s, rf, z_offset=0.003))
            twig_rads.append(lerp(0.0082, 0.0028, f))
        add_tube_to_bmesh(bm, twig_pts, twig_rads, ring_steps=8, mat_idx=0)

        # Delicate secondary bifurcation sub-branch on every alternating twig
        if k % 2 == 0:
            sub_pts = []
            sub_rads = []
            u_fork = u_base + 0.05 * math.sin(1.4 + k * 1.7)
            for s in range(7):
                f = s / 6.0
                u_s = u_fork + lerp(0.0, 0.22 * (1.0 if k % 4 == 0 else -1.0), f)
                rf = lerp(0.36, 0.72, f)
                sub_pts.append(eval_luteum_surface_pt(u_s, rf, z_offset=0.0025))
                sub_rads.append(lerp(0.0052, 0.0022, f))
            add_tube_to_bmesh(bm, sub_pts, sub_rads, ring_steps=8, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Luteal_Capillary_Ring")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Luteal_Capillary_Ring", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_capillary)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6 & 7. Parameter-Driven Pathology Meshes (Hidden in Normal Resting State!)
# =============================================================================

def build_rupture_fissure(mat_clot):
    """Parameter-driven rupture fissure mesh (hidden in normal state; scaled in Three.js on rupture)."""
    origin = Vector((1.04, -0.08, 0.24))
    bm = bmesh.new()
    ret = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=0.14)
    for v in ret["verts"]:
        ang = math.atan2(v.co.y, v.co.x)
        jag = 1.0 + 0.14 * math.sin(ang * 5.0)
        v.co.x *= 0.80 * jag
        v.co.y *= 1.15 * jag
        v.co.z *= 0.45
    drip = sample_curve([(0.01, -0.06, 0.02), (0.02, -0.22, 0.01), (0.0, -0.36, 0.0)], 12)
    add_tube_to_bmesh(bm, drip, [lerp(0.048, 0.016, i / 11.0) for i in range(12)], ring_steps=10, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Rupture_Fissure_Clot")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Rupture_Fissure_Clot", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_clot)
    smooth_mesh(obj)
    return obj


def build_douglas_pouch_blood(mat_blood_pool):
    """Parameter-driven hemoperitoneum meniscus conforming cleanly to the translucent Pouch of Douglas."""
    origin = Vector((0.0, -1.12, -0.14))
    bm = bmesh.new()
    rx, rz = 0.92, 0.40
    height = 0.24
    u_steps = 40
    rings = []
    for ir in range(4):
        frac = (ir + 1) / 4.0
        rt, rb = [], []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            x = rx * frac * math.cos(ang)
            z = rz * frac * math.sin(ang)
            y_bot = -0.10 + 0.14 * (frac * frac)
            y_top = height * 0.5
            rt.append(bm.verts.new(Vector((x, y_top, z))))
            rb.append(bm.verts.new(Vector((x, min(y_top - 0.02, y_bot), z))))
        rings.append((rt, rb))
    tc = bm.verts.new(Vector((0.0, height * 0.5, 0.0)))
    bc = bm.verts.new(Vector((0.0, -0.10, 0.0)))
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((tc, rings[0][0][iu], rings[0][0][iun])).material_index = 0
        bm.faces.new((bc, rings[0][1][iun], rings[0][1][iu])).material_index = 0
    for ir in range(len(rings) - 1):
        tA, bA = rings[ir]
        tB, bB = rings[ir + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((tA[iu], tB[iu], tB[iun], tA[iun])).material_index = 0
            bm.faces.new((bA[iu], bA[iun], bB[iun], bB[iu])).material_index = 0
    tO, bO = rings[-1]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((tO[iu], bO[iu], bO[iun], tO[iun])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Douglas_Pouch_Hemoperitoneum")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Douglas_Pouch_Hemoperitoneum", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_blood_pool)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Main Assembly, Export & Pure Normal-Anatomy Studio Preview Render
# =============================================================================

def build_pelvis_female(output_path: str, preview_path: str | None = None):
    clear_scene()

    mat_uterus = make_material("Uterus_Wall_Mat", hex_rgb("#CFA094"), roughness=0.44, coat=0.16, use_vertex_color=True)
    mat_ligament = make_material("Ovarian_Ligament_Mat", hex_rgb("#DCB5A8"), roughness=0.42, coat=0.14, use_vertex_color=True)
    mat_peritoneum = make_material("Pelvic_Peritoneum_Mat", hex_rgb("#E8DFD2"), roughness=0.36, alpha=0.58, coat=0.20, use_vertex_color=True)
    mat_endometrium = make_material("Endometrium_Mat", hex_rgb("#C96D68"), roughness=0.34, coat=0.28, use_vertex_color=True)
    mat_uterine_artery = make_material("Uterine_Artery_Mat", hex_rgb("#B84A39"), roughness=0.30, coat=0.28, use_vertex_color=True)
    mat_tube = make_material("Fallopian_Tube_Mat", hex_rgb("#DC9F8F"), roughness=0.42, coat=0.18)
    mat_fimbria = make_material("Fallopian_Fimbria_Mat", hex_rgb("#E3A496"), roughness=0.38, coat=0.22)
    mat_tunica = make_material("Ovary_Tunica_Mat", hex_rgb("#F2ECE2"), roughness=0.34, coat=0.26, use_vertex_color=True)
    mat_cortex = make_material("Ovary_Cortex_Mat", hex_rgb("#E7A899"), roughness=0.42, coat=0.16, use_vertex_color=True)
    mat_follicle = make_material("Resting_Follicle_Mat", hex_rgb("#A9D2DB"), roughness=0.24, alpha=0.84, coat=0.32, use_vertex_color=True)
    mat_luteum = make_material("Corpus_Luteum_Mat", hex_rgb("#D89A2E"), roughness=0.38, coat=0.22, use_vertex_color=True)
    mat_cavity = make_material("Luteal_Cavity_Mat", hex_rgb("#CC755C"), roughness=0.30, coat=0.28, use_vertex_color=True)
    mat_capillary = make_material("Luteal_Capillary_Mat", hex_rgb("#B84232"), roughness=0.30, coat=0.28)
    mat_clot = make_material("Rupture_Clot_Mat", hex_rgb("#A8261E"), roughness=0.24, coat=0.45)
    mat_blood_pool = make_material("Douglas_Blood_Mat", hex_rgb("#9E251D"), roughness=0.18, alpha=0.76, coat=0.55)

    build_uterus_pelvic_wall(mat_uterus, mat_ligament, mat_peritoneum, mat_endometrium, mat_uterine_artery)
    build_fallopian_tube(mat_tube, mat_fimbria)
    build_ovary_cortex_cutaway(mat_tunica, mat_cortex, mat_follicle)
    build_corpus_luteum(mat_luteum, mat_cavity)
    build_luteal_capillary_ring(mat_capillary)
    clot_obj = build_rupture_fissure(mat_clot)
    pool_obj = build_douglas_pouch_blood(mat_blood_pool)

    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in mesh_objs)
    print(f"[NH MNK] PelvisFemale Refactored Mesh Count = {len(mesh_objs)} | total_tris={total_tris}")
    for o in mesh_objs:
        print(f"  Mesh: {o.name:28s} | verts={len(o.data.vertices):5d} | origin=({o.location.x:.2f},{o.location.y:.2f},{o.location.z:.2f})")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format="GLB",
        export_yup=False,
        export_materials="EXPORT",
        export_normals=True,
        export_apply=True,
    )
    size_kb = os.path.getsize(output_path) / 1024.0
    print(f"[NH MNK] Exported PelvisFemale GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        # Hide parameter-driven pathology meshes for pure normal-anatomy base inspection!
        clot_obj.hide_render = True
        pool_obj.hide_render = True
        render_preview(preview_path)


def look_at_y_up(cam_pos: Vector, target: Vector) -> Matrix:
    forward = (target - cam_pos).normalized()
    world_up = Vector((0.0, 1.0, 0.0))
    right = forward.cross(world_up).normalized()
    up = right.cross(forward).normalized()
    return Matrix((
        (right.x, up.x, -forward.x, cam_pos.x),
        (right.y, up.y, -forward.y, cam_pos.y),
        (right.z, up.z, -forward.z, cam_pos.z),
        (0.0, 0.0, 0.0, 1.0),
    ))


def render_preview(preview_path: str):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 920
    scene.render.resolution_y = 760
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.80

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))

    add_area_light("KeyLight",  ( 4.4,  3.6,  5.6), (0.05, -0.02, 0.0), 320.0, 4.2, "#FFF6EB")
    add_area_light("FillLight", (-4.8, -0.4,  4.8), (0.05, -0.02, 0.0), 165.0, 5.2, "#E4F0F6")
    add_area_light("RimLight",  ( 0.2,  4.2, -5.0), (0.05, -0.02, 0.0), 210.0, 4.0, "#FCE9D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    base, ext = os.path.splitext(preview_path)
    cam_obj.matrix_world = look_at_y_up(Vector((0.06, 0.10, 6.75)), Vector((0.06, 0.02, 0.0)))
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)

    oblique_path = f"{base}_oblique{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((2.95, 0.95, 5.85)), Vector((0.12, 0.02, 0.0)))
    scene.render.filepath = oblique_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered PelvisFemale Previews -> {preview_path} & {oblique_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "pelvis_female.glb")
    )
    preview = None
    if "--" in argv:
        extra = argv[argv.index("--") + 1:]
        i = 0
        while i < len(extra):
            if extra[i] == "--preview" and i + 1 < len(extra):
                preview = extra[i + 1]
                i += 2
            else:
                out = extra[i]
                i += 1
    build_pelvis_female(out, preview_path=preview)
