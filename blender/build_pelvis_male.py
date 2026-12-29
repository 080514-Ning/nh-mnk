"""
NH MNK - Procedural 3D Spermatic Cord & Testis Anatomical Cutaway Generator (Blender 5.3 bpy)
Refactored museum-grade, Style A Anatomical Atlas normal-anatomy base mesh (export_yup=False).
Clean deformation-ready topology with zero clipping, zero hard cutoffs, and zero center pinch.

Exact 7 Named Meshes (compatible with OrganViewport.tsx parameter-driven torsion):
  1. Tunica_Vaginalis_Sac       (origin [0, 0, 0])        - Continuous seamless cord-to-sac cutaway shell, tightly hugging testis/epididymis w/ rounded U-bottom
  2. Spermatic_Cord_Sheath      (origin [0, 1.35, 0])     - Flush longitudinal/oblique thin cremasteric muscle ribbon bands hugging outer cord fascia
  3. Testicular_Artery          (origin [0, 0.65, 0])     - Smooth continuous cinnabar artery descending cleanly into posterior testis hilum & epididymis head
  4. Pampiniform_Venous_Plexus  (origin [0, 0.65, 0])     - Delicate braided slate-blue venous plexus originating cleanly from posterior testis & epididymis border
  5. Vas_Deferens_Duct          (origin [0, 0, 0])        - Smooth pearlescent muscular duct ascending seamlessly from slender epididymis tail
  6. Testis_Parenchyma          (origin [0, -0.58, 0])    - Quad-grid ovoid cutaway (zero center pinch!) w/ smooth tunica albuginea & subtle radial septula lobules
  7. Epididymis_Head_Tail       (origin [0, -0.58, 0])    - Anatomically tapered caput->corpus->cauda hugging posterior-lateral testis rim snugly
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
    ring_steps: int = 18,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    init_up: Vector = Vector((0.0, 0.0, 1.0)),
    aspect_y: float = 1.0,
):
    """Build a smooth rounded-cap tube along pts into bm (optional elliptical cross-section)."""
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=init_up)
    rings = []
    for i, c in enumerate(pts):
        r = radii[i]
        ni = normals[i]
        bi = binormals[i]
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * math.tau
            p = c + (ni * math.cos(ang) * aspect_y + bi * math.sin(ang)) * r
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
                    c0
                    + t0 * cz
                    + (n0 * math.cos(j / ring_steps * math.tau) * aspect_y + b0 * math.sin(j / ring_steps * math.tau))
                    * cr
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
                    ce
                    + te * cz
                    + (ne * math.cos(j / ring_steps * math.tau) * aspect_y + be * math.sin(j / ring_steps * math.tau))
                    * cr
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


# =============================================================================
# Shared Parametric Profile for Unified Continuous Sheath (Cord -> Tunica Sac)
# =============================================================================
# Notice:
# - Tight, anatomical contour hugging testis (center ~[0, -0.58, 0], rx=0.52, ry=0.74)
#   and epididymis (hugging right-posterior edge up to x=+0.72).
# - Seamless upward transition from sac dome into spermatic cord fascia sheath (y=+0.45..+1.94)
#   with ZERO flat hard cutoff!
# - Bottom pole converges smoothly RIGHT ON the z=Z_CUT_SAC plane with circular tangent so the
#   bottom cutaway silhouette forms a buttery-smooth U-curve with ZERO V-notch!

Z_CUT_SAC = 0.08

def eval_unified_sheath_outer(v: float) -> tuple[float, float, float, float]:
    """
    Returns (cx, rx, y, rz) for v in [0, 1]:
      v = 0.00 -> smooth rounded scrotal bottom pole (rx=0, rz=0, y=-1.56)
      v = 0.35 -> lower-mid testis & epididymis cradle (tightly fitted, subtle +X shift for epididymis)
      v = 0.62 -> smooth tapered bell-clapper neck (y=+0.42)
      v = 1.00 -> upper inguinal cord sheath opening (y=+1.94)
    """
    if v <= 0.22:
        # Exact elliptical bottom dome -> guarantees d(rx)/dy = inf at bottom pole -> ZERO V-crease!
        u = v / 0.22
        ang = u * 0.5 * math.pi  # 0 at bottom pole, pi/2 at equator transition
        cx = 0.06 * math.sin(ang)
        rx = 0.94 * math.sin(ang)
        rz = 0.78 * math.sin(ang)
        y = -1.56 + 0.58 * (1.0 - math.cos(ang))  # -1.56 -> -0.98
        return cx, rx, y, rz

    # Smooth spline from lower equator (v=0.22, y=-0.98) up through sac & cord sheath (v=1.0, y=+1.94)
    # Include a virtual pre-tangent control point matching the exact elliptical dome slope for C2 smoothness!
    t = (v - 0.22) / 0.78
    ctrl_xy = [
        (0.06, 0.94, -0.98),  # 0.00 joins bottom dome with smooth vertical tangent
        (0.07, 0.95, -0.62),  # 0.16 smooth uninterrupted curve around testis & epididymis
        (0.05, 0.87, -0.14),  # 0.32 hugs superior pole & epididymis head
        (0.02, 0.63,  0.34),  # 0.48 smooth organic neck tapering into spermatic cord
        (0.00, 0.43,  0.76),  # 0.64 cord waist (zero flat hard cutoff!)
        (0.00, 0.42,  1.28),  # 0.82 mid spermatic cord sheath
        (0.00, 0.46,  1.94),  # 1.00 gentle superior flare toward inguinal ring
    ]
    ctrl_z = [
        (0.78, 0.0, 0.0),
        (0.79, 0.0, 0.0),
        (0.74, 0.0, 0.0),
        (0.55, 0.0, 0.0),
        (0.41, 0.0, 0.0),
        (0.40, 0.0, 0.0),
        (0.44, 0.0, 0.0),
    ]
    p_xy = catmull_rom_sample(ctrl_xy, t)
    p_z = catmull_rom_sample(ctrl_z, t)
    return p_xy.x, max(0.01, p_xy.y), p_xy.z, max(0.01, p_z.x)


def eval_unified_sheath_inner(v: float) -> tuple[float, float, float, float]:
    """Rich anatomical wall thickness (0.096 in sac, 0.082 in cord) w/ smooth rounded inner dome."""
    wall = lerp(0.096, 0.082, smoothstep(0.35, 0.75, v))
    if v <= 0.22:
        u = v / 0.22
        ang = u * 0.5 * math.pi
        cx = 0.06 * math.sin(ang)
        rx = (0.94 - wall) * math.sin(ang)
        rz = (0.78 - wall) * math.sin(ang)
        y = (-1.56 + wall) + (0.58 - wall) * (1.0 - math.cos(ang))
        return cx, rx, y, rz
    cx, rx, y, rz = eval_unified_sheath_outer(v)
    return cx, max(0.01, rx - wall), y, max(0.01, rz - wall)


# =============================================================================
# 1. Tunica_Vaginalis_Sac (Unified Seamless Cord-to-Scrotal Cutaway Shell)
# =============================================================================

def build_tunica_vaginalis_sac(mat_outer, mat_cut_rim, mat_inner):
    """
    Single watertight, continuous cutaway shell from scrotal floor seamlessly up through the
    spermatic cord fascia sheath — zero flat cutoff, zero V-crease, organic multi-layer beveled rim.
    """
    bm = bmesh.new()
    v_steps = 68
    t_steps = 52  # even for clean bottom pole cap
    rim_steps = 6

    rings = []
    n_out = t_steps + 1
    n_rim = rim_steps - 1
    in_off = n_out + n_rim
    total = 2 * n_out + 2 * n_rim

    # Material index around each ring loop
    seg_mat = []
    for j in range(total):
        if j < t_steps:
            seg_mat.append(0)  # Outer fascia / serous surface
        elif j < in_off:
            seg_mat.append(1)  # Right rounded bevel cut rim
        elif j < in_off + t_steps:
            seg_mat.append(2)  # Inner cavity wall
        else:
            seg_mat.append(1)  # Left rounded bevel cut rim

    for iv in range(v_steps + 1):
        v = lerp(0.026, 1.0, iv / v_steps)
        cx_o, rx_o, y_o, rz_o = eval_unified_sheath_outer(v)
        cx_i, rx_i, y_i, rz_i = eval_unified_sheath_inner(v)
        ring = []

        # 1. Outer posterior wall (-pi/2 -> +pi/2) with subtle organic fascial grain
        for it in range(t_steps + 1):
            th = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            grain = (
                0.007 * math.sin(th * 9.0 + y_o * 3.8)
                + 0.004 * math.cos(y_o * 11.5 - th * 5.0)
            ) * smoothstep(0.08, 0.28, v)
            x = cx_o + (rx_o + grain) * math.sin(th)
            z = Z_CUT_SAC - (rz_o + grain * 0.75) * math.cos(th)
            ring.append(bm.verts.new(Vector((x, y_o, z))))

        # 2. Right rounded beveled cut rim (mat 1)
        p_or = Vector((cx_o + rx_o, y_o, Z_CUT_SAC))
        p_ir = Vector((cx_i + rx_i, y_i, Z_CUT_SAC))
        for ir in range(1, rim_steps):
            u = ir / rim_steps
            bulge = math.sin(u * math.pi) * 0.032
            ring.append(bm.verts.new(p_or.lerp(p_ir, u) + Vector((0.0, 0.0, bulge))))

        # 3. Inner posterior wall (+pi/2 -> -pi/2) with gentle serous plicae
        for it in range(t_steps, -1, -1):
            th = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            inner_rib = 0.0045 * math.sin(th * 12.0 + y_i * 5.0) * smoothstep(0.10, 0.30, v)
            x = cx_i + (rx_i + inner_rib) * math.sin(th)
            z = Z_CUT_SAC - (rz_i + inner_rib * 0.7) * math.cos(th)
            ring.append(bm.verts.new(Vector((x, y_i, z))))

        # 4. Left rounded beveled cut rim (mat 1)
        p_il = Vector((cx_i - rx_i, y_i, Z_CUT_SAC))
        p_ol = Vector((cx_o - rx_o, y_o, Z_CUT_SAC))
        for ir in range(1, rim_steps):
            u = ir / rim_steps
            bulge = math.sin(u * math.pi) * 0.032
            ring.append(bm.verts.new(p_il.lerp(p_ol, u) + Vector((0.0, 0.0, bulge))))

        rings.append(ring)

    # Connect body quads
    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(total):
            jn = (j + 1) % total
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = seg_mat[j]

    # Seamless ZERO-CREASE bottom U-cap (matching build_brain's zero-pinch crown cap!)
    r_bot = rings[0]
    half_t = t_steps // 2
    cx_o0, _, y_o0, _ = eval_unified_sheath_outer(0.0)
    cx_i0, _, y_i0, _ = eval_unified_sheath_inner(0.0)

    cap_out = []
    for k in range(half_t + 1):
        vL, vR = r_bot[k], r_bot[t_steps - k]
        mid = 0.5 * (vL.co + vR.co)
        mid.y = lerp(mid.y, y_o0, math.cos((k / half_t) * 0.5 * math.pi))
        cap_out.append(bm.verts.new(mid) if k < half_t else vL)

    cap_in = []
    for k in range(half_t + 1):
        vL, vR = r_bot[in_off + k], r_bot[in_off + t_steps - k]
        mid = 0.5 * (vL.co + vR.co)
        mid.y = lerp(mid.y, y_i0, math.cos((k / half_t) * 0.5 * math.pi))
        cap_in.append(bm.verts.new(mid) if k < half_t else vL)

    for k in range(half_t):
        if k < half_t - 1:
            bm.faces.new((r_bot[k + 1], r_bot[k], cap_out[k], cap_out[k + 1])).material_index = 0
            bm.faces.new((cap_out[k + 1], cap_out[k], r_bot[t_steps - k], r_bot[t_steps - k - 1])).material_index = 0
            bm.faces.new((r_bot[in_off + k + 1], r_bot[in_off + k], cap_in[k], cap_in[k + 1])).material_index = 2
            bm.faces.new((cap_in[k + 1], cap_in[k], r_bot[in_off + t_steps - k], r_bot[in_off + t_steps - k - 1])).material_index = 2
        else:
            bm.faces.new((r_bot[k + 1], r_bot[k], cap_out[k])).material_index = 0
            bm.faces.new((cap_out[k], r_bot[t_steps - k], r_bot[k + 1])).material_index = 0
            bm.faces.new((r_bot[in_off + k + 1], r_bot[in_off + k], cap_in[k])).material_index = 2
            bm.faces.new((cap_in[k], r_bot[in_off + t_steps - k], r_bot[in_off + k + 1])).material_index = 2

    # Smooth U-rim bridge across bottom center at z = Z_CUT_SAC
    rimR = [r_bot[t_steps]] + [r_bot[t_steps + ir] for ir in range(1, rim_steps)] + [r_bot[in_off]]
    rimL = [r_bot[0]] + [r_bot[total - ir] for ir in range(1, rim_steps)] + [r_bot[in_off + t_steps]]
    cap_rim = [cap_out[0]]
    for ir in range(1, rim_steps):
        u = ir / rim_steps
        p_mid = cap_out[0].co.lerp(cap_in[0].co, u)
        p_mid.z = Z_CUT_SAC + math.sin(u * math.pi) * 0.024
        cap_rim.append(bm.verts.new(p_mid))
    cap_rim.append(cap_in[0])

    for ir in range(rim_steps):
        bm.faces.new((rimR[ir + 1], rimR[ir], cap_rim[ir], cap_rim[ir + 1])).material_index = 1
        bm.faces.new((cap_rim[ir + 1], cap_rim[ir], rimL[ir], rimL[ir + 1])).material_index = 1

    # Smooth rounded superior collar closing the top of the cord fascia cleanly
    rt = rings[-1]
    top_mid = []
    for it in range(t_steps + 1):
        vo = rt[it]
        vi = rt[in_off + (t_steps - it)]
        mid = 0.5 * (vo.co + vi.co) + Vector((0.0, 0.024, 0.0))
        top_mid.append(bm.verts.new(mid))
    for it in range(t_steps):
        bm.faces.new((rt[it], rt[it + 1], top_mid[it + 1], top_mid[it])).material_index = 0
        bm.faces.new((top_mid[it], top_mid[it + 1], rt[in_off + (t_steps - it - 1)], rt[in_off + (t_steps - it)])).material_index = 2
    r_top_cap = [rt[t_steps]] + [rt[t_steps + ir] for ir in range(1, rim_steps)] + [rt[in_off], top_mid[t_steps]]
    bm.faces.new(r_top_cap).material_index = 1
    l_top_cap = [rt[in_off + t_steps]] + [rt[in_off + n_out + ir - 1] for ir in range(1, rim_steps)] + [rt[0], top_mid[0]]
    bm.faces.new(l_top_cap).material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Tunica_Vaginalis_Sac")
    bm.to_mesh(mesh)
    bm.free()

    def sac_vcol(co, nrm, mi):
        # Layered dartos/cremasteric fascia tint along cut rim & warm ivory serous interior
        cord_blend = smoothstep(0.18, 0.85, co.y)
        if mi == 1:
            # Subtle rosy muscular mid-layer stripe across the beveled cut rim
            mid_band = math.sin(clamp((co.z - (Z_CUT_SAC - 0.01)) / 0.045, 0.0, 1.0) * math.pi)
            r = lerp(0.95, 0.99, cord_blend)
            g = lerp(0.89, 0.82, mid_band * 0.55)
            b = lerp(0.81, 0.74, mid_band * 0.6)
            return (r, g, b)
        if mi == 2:
            depth = smoothstep(-0.78, 0.12, co.z)
            v = lerp(0.84, 0.98, depth)
            return (v, v * 0.95, v * 0.89)
        rib = 0.03 * math.sin(co.y * 14.0 + co.x * 8.0)
        v = clamp(lerp(0.92, 0.99, cord_blend) + rib, 0.84, 1.0)
        return (v, v * 0.95, v * 0.89)

    apply_vertex_color_fn(mesh, sac_vcol)

    obj = bpy.data.objects.new("Tunica_Vaginalis_Sac", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_cut_rim)
    obj.data.materials.append(mat_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Spermatic_Cord_Sheath (Flush Thin Longitudinal/Oblique Cremasteric Strips)
# =============================================================================

def build_spermatic_cord_sheath(mat_cremaster):
    """
    Delicate, flat, flush longitudinal/slightly oblique cremasteric muscle fiber strips
    hugging the outer wall of the upper spermatic cord fascia (zero sticking-out spikes!).
    Origin at (0, 1.35, 0) for Three.js compatibility.
    """
    origin = Vector((0.0, 1.35, 0.0))
    bm = bmesh.new()

    # 9 sculpted organic cremasteric muscle fascicle ribbons draping obliquely along outer cord & upper sac
    strip_specs = [
        (-0.48 * math.pi, -0.37 * math.pi, 0.056, 0.24, 0.99),
        (-0.36 * math.pi, -0.25 * math.pi, 0.062, 0.30, 0.99),
        (-0.24 * math.pi, -0.12 * math.pi, 0.060, 0.36, 0.99),
        (-0.11 * math.pi,  0.00 * math.pi, 0.058, 0.40, 0.99),
        ( 0.02 * math.pi,  0.12 * math.pi, 0.058, 0.40, 0.99),
        ( 0.14 * math.pi,  0.25 * math.pi, 0.060, 0.36, 0.99),
        ( 0.26 * math.pi,  0.37 * math.pi, 0.062, 0.30, 0.99),
        ( 0.38 * math.pi,  0.48 * math.pi, 0.056, 0.24, 0.99),
    ]

    n_seg = 30
    for th_bot, th_top, half_ang, v_start, v_end in strip_specs:
        rings = []
        for i in range(n_seg + 1):
            u = i / n_seg
            v = lerp(v_start, v_end, u)
            cx, rx, y, rz = eval_unified_sheath_outer(v)
            th_c = lerp(th_bot, th_top, u) + 0.045 * math.sin(u * math.tau)
            taper = math.sin(u * math.pi) ** 0.38
            w_ang = half_ang * taper
            thick = 0.024 * taper + 0.004

            pts_sec = []
            for s_ang, dr in (
                (th_c - w_ang, 0.002),
                (th_c - w_ang * 0.58, thick),
                (th_c + w_ang * 0.58, thick),
                (th_c + w_ang, 0.002),
            ):
                th_clamped = clamp(s_ang, -0.495 * math.pi, 0.495 * math.pi)
                x = cx + (rx + dr) * math.sin(th_clamped)
                z = Z_CUT_SAC - (rz + dr) * math.cos(th_clamped)
                pts_sec.append(bm.verts.new(Vector((x, y, z)) - origin))
            rings.append(pts_sec)

        for i in range(len(rings) - 1):
            rA, rB = rings[i], rings[i + 1]
            for j in range(4):
                jn = (j + 1) % 4
                bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = 0
        bm.faces.new(tuple(reversed(rings[0]))).material_index = 0
        bm.faces.new(tuple(rings[-1])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Spermatic_Cord_Sheath")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Spermatic_Cord_Sheath", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cremaster)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Testicular_Artery (Smooth Continuous Trunk Entering Posterior Testis Hilum)
# =============================================================================

def build_testicular_artery(mat_artery):
    """
    Pristine, smooth continuous arterial trunk descending inside the cord sheath,
    curving cleanly behind the epididymis head and penetrating the posterior testis border (mediastinum).
    Zero surface beads, zero floating bottom cutoff!
    """
    origin = Vector((0.0, 0.65, 0.0))
    bm = bmesh.new()

    # Main gently tortuous arterial trunk descending into posterior mediastinum hilum
    ctrl_main = [
        (-0.14,  1.94, -0.02),
        (-0.18,  1.52,  0.02),
        (-0.10,  1.10, -0.02),
        (-0.15,  0.68,  0.03),
        (-0.08,  0.34, -0.02),
        (-0.04,  0.06, -0.11),
        ( 0.08, -0.24, -0.22),
        ( 0.12, -0.58, -0.22),
        ( 0.05, -0.94, -0.18),
    ]
    pts_main = sample_curve(ctrl_main, 68)
    radii_main = [lerp(0.058, 0.030, smoothstep(0.15, 1.0, i / 67.0)) for i in range(68)]
    add_tube_to_bmesh(bm, [p - origin for p in pts_main], radii_main, ring_steps=20, mat_idx=0)

    # Smooth epididymal branch entering the caput (head) posteriorly
    ctrl_epi = [
        (-0.05,  0.14, -0.08),
        ( 0.08,  0.12, -0.09),
        ( 0.25,  0.04, -0.09),
        ( 0.39, -0.10, -0.10),
    ]
    pts_epi = sample_curve(ctrl_epi, 24)
    radii_epi = [lerp(0.032, 0.015, i / 23.0) for i in range(24)]
    add_tube_to_bmesh(bm, [p - origin for p in pts_epi], radii_epi, ring_steps=14, mat_idx=0)

    # Capsular arterial twigs curving onto the superior & lateral tunica vasculosa
    capsular_twigs = [
        [(-0.08, 0.32, -0.02), (-0.22, 0.10, 0.02), (-0.34, -0.16, 0.08), (-0.38, -0.44, 0.12)],
        [( 0.06, -0.24, -0.20), (-0.08, -0.32, 0.06), (-0.26, -0.56, 0.15)],
    ]
    for twig in capsular_twigs:
        t_pts = sample_curve(twig, 22)
        t_rad = [lerp(0.024, 0.011, i / 21.0) for i in range(22)]
        add_tube_to_bmesh(bm, [p - origin for p in t_pts], t_rad, ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Testicular_Artery")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Testicular_Artery", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Pampiniform_Venous_Plexus (Deeply Connected Braided Venous Return)
# =============================================================================

def build_pampiniform_venous_plexus(mat_vein):
    """
    3 refined braided venous channels originating seamlessly from the posterior testicular border
    and epididymis medial edge (y=-0.88..-0.40) and ascending smoothly through the cord to y=+1.94.
    """
    origin = Vector((0.0, 0.65, 0.0))
    bm = bmesh.new()

    # 5 braided pampiniform venous channels creating an authentic counter-current heat-exchange plexus
    strand_defs = [
        (
            [
                ( 0.14, -0.86, -0.22),
                ( 0.24, -0.44, -0.19),
                ( 0.20, -0.02, -0.08),
                ( 0.08,  0.42,  0.03),
                ( 0.21,  0.90,  0.05),
                ( 0.07,  1.42, -0.02),
                ( 0.16,  1.94, -0.03),
            ],
            0.037,
        ),
        (
            [
                ( 0.26, -0.64, -0.19),
                ( 0.28, -0.20, -0.15),
                ( 0.10,  0.18, -0.02),
                ( 0.22,  0.64, -0.04),
                ( 0.06,  1.14,  0.04),
                ( 0.19,  1.60, -0.01),
                ( 0.07,  1.94, -0.04),
            ],
            0.033,
        ),
        (
            [
                ( 0.04, -0.70, -0.22),
                ( 0.15, -0.26, -0.17),
                ( 0.24,  0.14, -0.05),
                ( 0.06,  0.58,  0.05),
                ( 0.20,  1.06, -0.04),
                ( 0.09,  1.54,  0.03),
                ( 0.20,  1.94, -0.04),
            ],
            0.030,
        ),
        (
            [
                (-0.04, -0.48, -0.22),
                ( 0.02, -0.06, -0.14),
                (-0.06,  0.34,  0.04),
                ( 0.04,  0.80, -0.04),
                (-0.04,  1.26,  0.04),
                ( 0.03,  1.68, -0.02),
                (-0.02,  1.94, -0.04),
            ],
            0.025,
        ),
        (
            [
                ( 0.30, -0.32, -0.16),
                ( 0.24,  0.06, -0.10),
                ( 0.16,  0.48, -0.08),
                ( 0.24,  0.96, -0.07),
                ( 0.14,  1.44, -0.08),
                ( 0.22,  1.94, -0.06),
            ],
            0.024,
        ),
    ]

    for ctrl, base_r in strand_defs:
        pts = sample_curve(ctrl, 58)
        radii = [
            base_r * lerp(0.74, 1.06, smoothstep(0.0, 0.35, i / 57.0))
            for i in range(58)
        ]
        add_tube_to_bmesh(bm, [p - origin for p in pts], radii, ring_steps=16, mat_idx=0)

    # Smooth venous anastomotic bridges linking the pampiniform net cleanly
    crosses = [
        [( 0.08, 0.42,  0.03), ( 0.15, 0.46, -0.01), ( 0.20, 0.52, -0.04)],
        [(-0.05, 0.34,  0.04), ( 0.02, 0.38,  0.03), ( 0.08, 0.42,  0.03)],
        [( 0.06, 0.88,  0.01), ( 0.13, 0.90,  0.03), ( 0.21, 0.90,  0.05)],
        [(-0.03, 1.24,  0.03), ( 0.02, 1.22,  0.02), ( 0.08, 1.18,  0.03)],
        [( 0.08, 1.46, -0.01), ( 0.14, 1.50, -0.01), ( 0.19, 1.56, -0.01)],
        [( 0.16, 0.12, -0.07), ( 0.20, 0.14, -0.06), ( 0.24, 0.14, -0.05)],
    ]
    for c_pts in crosses:
        s_pts = sample_curve(c_pts, 12)
        add_tube_to_bmesh(bm, [p - origin for p in s_pts], [0.016] * 12, ring_steps=10, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Pampiniform_Venous_Plexus")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Pampiniform_Venous_Plexus", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Vas_Deferens_Duct (Smooth Muscular Duct Emerging Seamlessly from Cauda)
# =============================================================================

def build_vas_deferens_duct(mat_vas):
    bm = bmesh.new()
    ctrl = [
        ( 0.28, -1.24, -0.10),  # joins epididymis tail smoothly
        ( 0.44, -1.04, -0.18),
        ( 0.46, -0.62, -0.24),
        ( 0.36, -0.12, -0.24),
        ( 0.20,  0.34, -0.20),
        ( 0.10,  0.88, -0.18),
        ( 0.06,  1.42, -0.16),
        ( 0.04,  1.94, -0.15),
    ]
    pts = sample_curve(ctrl, 48)
    radii = [lerp(0.036, 0.046, smoothstep(0.0, 0.55, i / 47.0)) for i in range(48)]
    add_tube_to_bmesh(bm, pts, radii, ring_steps=16, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Vas_Deferens_Duct")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Vas_Deferens_Duct", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_vas)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Testis_Parenchyma (Zero-Pinch Quad-Grid Ovoid Cutaway w/ Subtle Septula)
# =============================================================================

def square_to_unit_disc(u: float, v: float) -> tuple[float, float]:
    """Elliptical square-to-disc mapping: converts [-1,1]^2 quad grid cleanly into a smooth unit circle (ZERO center pole!)."""
    x = u * math.sqrt(max(0.0, 1.0 - 0.5 * v * v))
    y = v * math.sqrt(max(0.0, 1.0 - 0.5 * u * u))
    return x, y


def build_testis_parenchyma(mat_albuginea, mat_lobules):
    """
    Museum-grade ovoid testis centered at origin (0, -0.58, 0):
      - Clean quad-grid anterior coronal cutaway face (ZERO center triangle-fan / ZERO bun-fold pinch!)
      - Flat, silky-smooth parenchyma plane with ultra-subtle radial septula bas-relief & crisp vertex-color lobules
        radiating anatomically from the posterior-medial mediastinum hub!
      - Smooth thick pearlescent Tunica Albuginea beveled rim & ovoid posterior capsule.
    """
    origin = Vector((0.0, -0.58, 0.0))
    bm = bmesh.new()

    rx, ry, rz = 0.52, 0.74, 0.44
    z_cut = 0.16
    wall_frac = 0.875  # inner lobule perimeter relative to outer tunica albuginea

    # --- A. High-Res Quad-Grid Anterior Parenchyma Cutaway Face (mat 1, 36x36 quads) ---
    N = 36  # even
    grid = []
    for iy in range(N + 1):
        v = lerp(-1.0, 1.0, iy / N)
        row = []
        for ix in range(N + 1):
            u = lerp(-1.0, 1.0, ix / N)
            dx, dy = square_to_unit_disc(u, v)
            taper = 1.0 + 0.04 * dy
            x = dx * rx * wall_frac * taper
            y = dy * ry * wall_frac
            r2 = dx * dx + dy * dy
            mx, my = x - 0.24, y - 0.04
            m_dist = math.hypot(mx, my)
            m_ang = math.atan2(my, mx)
            # Clear sculpted lobule pillows separated by crisp fibrous septula troughs + elevated mediastinum
            sept_w = smoothstep(0.11, 0.24, m_dist) * (1.0 - smoothstep(0.84, 1.0, math.sqrt(r2)))
            lobule_pillow = 0.020 * (abs(math.sin(m_ang * 4.5)) ** 0.65) * sept_w
            med_ridge = 0.022 * math.exp(-((m_dist) / 0.13) ** 2)
            z = z_cut + 0.016 + 0.008 * (1.0 - r2) + lobule_pillow + med_ridge
            row.append(bm.verts.new(Vector((x, y, z))))
        grid.append(row)

    for iy in range(N):
        for ix in range(N):
            bm.faces.new((grid[iy][ix], grid[iy][ix + 1], grid[iy + 1][ix + 1], grid[iy + 1][ix])).material_index = 1

    # Extract ordered CCW perimeter loop of the quad grid (4 * N vertices!)
    rim_in = []
    for ix in range(N):
        rim_in.append(grid[0][ix])
    for iy in range(N):
        rim_in.append(grid[iy][N])
    for ix in range(N, 0, -1):
        rim_in.append(grid[N][ix])
    for iy in range(N, 0, -1):
        rim_in.append(grid[iy][0])
    u_steps = len(rim_in)  # 96 vertices!

    # Compute exact matching outer tunica albuginea perimeter from rim_in directions
    perim_outer = []
    for v_in in rim_in:
        nx = v_in.co.x / wall_frac
        ny = v_in.co.y / wall_frac
        perim_outer.append((nx, ny))

    # --- B. Beveled Thick White Tunica Albuginea Rim (mat 0) ---
    rim_front = [
        bm.verts.new(Vector((px * 0.96, py * 0.96, z_cut + 0.036)))
        for px, py in perim_outer
    ]
    rim_outer = [
        bm.verts.new(Vector((px, py, z_cut)))
        for px, py in perim_outer
    ]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((rim_in[iu], rim_front[iu], rim_front[iun], rim_in[iun])).material_index = 0
        bm.faces.new((rim_front[iu], rim_outer[iu], rim_outer[iun], rim_front[iun])).material_index = 0

    # --- C. Posterior Sculpted Ovoid Capsule (Tunica Albuginea, mat 0) ---
    d_steps = 16
    dome_rings = [rim_outer]
    for idp in range(1, d_steps):
        frac = idp / d_steps
        phi = frac * 0.5 * math.pi
        sc = math.cos(phi) ** 0.92
        z = z_cut - (rz + z_cut) * (math.sin(phi) ** 0.96)
        ring = [bm.verts.new(Vector((px * sc, py * sc, z))) for px, py in perim_outer]
        dome_rings.append(ring)
    pole_v = bm.verts.new(Vector((0.0, 0.0, -rz)))

    for idp in range(len(dome_rings) - 1):
        rA, rB = dome_rings[idp], dome_rings[idp + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rB[iu], rB[iun], rA[iun])).material_index = 0
    r_last = dome_rings[-1]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((r_last[iu], pole_v, r_last[iun])).material_index = 0

    # --- D. Sculpted 3D Fibrous Septula Ridges, Mediastinum Rete & Coiled Seminiferous Tubules ---
    med_hub = Vector((0.24, 0.04, z_cut + 0.036))
    # 7 radial pale-ivory septula ribs fanning out from mediastinum toward inner tunica albuginea
    sept_angles = [-2.68, -2.26, -1.86, -1.48, 2.74, 2.34, 1.94]
    for ang in sept_angles:
        c_dir = Vector((math.cos(ang), math.sin(ang), 0.0))
        # Find inner ellipse intersection distance from med_hub
        best_d = 0.22
        for step_d in range(10, 78):
            d = step_d * 0.01
            px = med_hub.x + c_dir.x * d
            py = med_hub.y + c_dir.y * d
            ex = px / (rx * wall_frac * 0.94)
            ey = py / (ry * wall_frac * 0.94)
            if ex * ex + ey * ey <= 1.0:
                best_d = d
            else:
                break
        if best_d > 0.24:
            s_pts = [
                Vector((
                    med_hub.x + c_dir.x * lerp(0.08, best_d, k / 9.0),
                    med_hub.y + c_dir.y * lerp(0.08, best_d, k / 9.0),
                    z_cut + 0.032 + 0.008 * math.sin((k / 9.0) * math.pi),
                ))
                for k in range(10)
            ]
            s_rad = [lerp(0.014, 0.009, k / 9.0) for k in range(10)]
            add_tube_to_bmesh(bm, s_pts, s_rad, ring_steps=8, mat_idx=0, cap_start=True, cap_end=True)

    # 8 sculpted convoluted seminiferous tubule loops nestled cleanly inside each testicular lobule
    tubule_angles = [-2.88, -2.47, -2.06, -1.67, 2.94, 2.54, 2.14, 1.72]
    for idx_t, ang in enumerate(tubule_angles):
        c_dir = Vector((math.cos(ang), math.sin(ang), 0.0))
        p_dir = Vector((-math.sin(ang), math.cos(ang), 0.0))
        max_d = 0.24
        for step_d in range(12, 74):
            d = step_d * 0.01
            px = med_hub.x + c_dir.x * d
            py = med_hub.y + c_dir.y * d
            ex = px / (rx * wall_frac * 0.87)
            ey = py / (ry * wall_frac * 0.87)
            if ex * ex + ey * ey <= 1.0:
                max_d = d
            else:
                break
        if max_d > 0.26:
            coil_pts = []
            n_c = 26
            for k in range(n_c):
                u = k / (n_c - 1)
                d = lerp(0.14, max_d, u)
                amp = lerp(0.022, 0.056, u) * math.sin(u * math.pi) ** 0.3
                wiggle = math.sin(u * math.pi * 5.0 + idx_t * 0.9) * amp
                pt = Vector((
                    med_hub.x + c_dir.x * d + p_dir.x * wiggle,
                    med_hub.y + c_dir.y * d + p_dir.y * wiggle,
                    z_cut + 0.036 + 0.010 * math.sin(u * math.pi),
                ))
                coil_pts.append(pt)
            add_tube_to_bmesh(bm, coil_pts, [0.015] * n_c, ring_steps=8, mat_idx=1, cap_start=True, cap_end=True)

    # White fibrous mediastinum testis hub + efferent ductules bridging into epididymis head
    med_pts = [
        Vector((0.20, -0.26, z_cut + 0.030)),
        Vector((0.26, -0.02, z_cut + 0.038)),
        Vector((0.25,  0.24, z_cut + 0.034)),
        Vector((0.22,  0.46, z_cut + 0.020)),
    ]
    med_s = sample_curve(med_pts, 18)
    med_r = [lerp(0.026, 0.044, math.sin((i / 17.0) * math.pi)) for i in range(18)]
    add_tube_to_bmesh(bm, med_s, med_r, ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Testis_Parenchyma")
    bm.to_mesh(mesh)
    bm.free()

    def testis_vcol(co, nrm, mi):
        if mi == 0:
            glow = smoothstep(-0.74, 0.74, co.y)
            v = lerp(0.92, 1.00, glow)
            return (v, v * 0.985, v * 0.96)
        # Smooth anatomical parenchyma w/ clear delicate pale septula hairlines radiating from posterior-right mediastinum
        mx, my = co.x - 0.28, co.y - 0.04
        m_dist = math.hypot(mx, my)
        m_ang = math.atan2(my, mx)
        # Crisp yet soft fibrous septula dividing 8-9 gentle lobules (zero center pinch!)
        septum = (1.0 - smoothstep(0.0, 0.13, abs(math.sin(m_ang * 4.5)))) * smoothstep(0.08, 0.20, m_dist)
        med = math.exp(-((m_dist) / 0.14) ** 2)
        grain = 0.022 * math.sin(co.x * 46.0 + co.y * 34.0) * math.cos(co.y * 42.0 - co.x * 29.0)
        r = clamp(0.95 + grain + 0.05 * septum + 0.05 * med, 0.82, 1.0)
        g = clamp(0.78 + grain * 0.7 + 0.21 * septum + 0.20 * med, 0.66, 0.99)
        b = clamp(0.73 + grain * 0.6 + 0.24 * septum + 0.23 * med, 0.62, 0.98)
        return (r, g, b)

    apply_vertex_color_fn(mesh, testis_vcol)

    obj = bpy.data.objects.new("Testis_Parenchyma", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_albuginea)
    obj.data.materials.append(mat_lobules)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Epididymis_Head_Tail (Anatomically Tapered Caput->Corpus->Cauda Hugging Rim)
# =============================================================================

def build_epididymis(mat_epi):
    """
    True anatomical epididymis tightly hugging the superior & posterior-lateral testis contour:
      - Plump, rounded Caput (head) crowning the superior pole (r ≈ 0.215)
      - Smoothly tapering Corpus (body) pressed snugly along the posterior-lateral edge (r ≈ 0.13 -> 0.095)
      - Slender elongated Cauda (tail) wrapping around the inferior pole (r ≈ 0.085 -> 0.048) into Vas Deferens
    Shares exact origin (0, -0.58, 0) with Testis_Parenchyma for synchronous torsion rotation.
    """
    origin = Vector((0.0, -0.58, 0.0))
    bm = bmesh.new()

    ctrl = [
        (-0.08,  0.74, -0.02),  # medial margin of plump epididymis head (caput)
        ( 0.14,  0.80, -0.02),  # crown of caput resting directly on testis superior pole
        ( 0.42,  0.64, -0.05),  # caput->corpus transition hugging upper-lateral testis shoulder
        ( 0.54,  0.26, -0.09),  # upper corpus pressed snugly against lateral-posterior tunica
        ( 0.56, -0.12, -0.10),  # mid corpus
        ( 0.50, -0.46, -0.10),  # lower corpus tapering smoothly into tail
        ( 0.36, -0.68, -0.10),  # slender cauda curving around inferior pole -> meets Vas Deferens!
        ( 0.24, -0.70, -0.10),  # seamless junction into vas deferens
    ]
    pts = sample_curve(ctrl, 68)
    radii = []
    for i in range(68):
        u = i / 67.0
        head_bulge = 0.130 * math.exp(-((u - 0.14) / 0.15) ** 2)
        base_taper = lerp(0.142, 0.048, smoothstep(0.05, 0.96, u))
        # Subtle lobulated epididymal ductule undulations along the caput & corpus
        lob_wave = 0.014 * math.sin(u * math.tau * 9.5) * (1.0 - smoothstep(0.72, 0.98, u))
        radii.append(base_taper + head_bulge + lob_wave)

    # Gently flatten cross-section slightly (aspect_y=0.86) so corpus hugs the testis snugly
    add_tube_to_bmesh(bm, pts, radii, ring_steps=22, mat_idx=0, aspect_y=0.86)

    # Sculpted coiled epididymal tubule convolutions wrapping the outer face of caput & corpus
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))
    coil_pts = []
    n_coil = 96
    for k in range(n_coil):
        u = lerp(0.04, 0.88, k / (n_coil - 1))
        idx_f = u * (len(pts) - 1)
        idx0 = min(int(idx_f), len(pts) - 2)
        frac = idx_f - idx0
        c = pts[idx0].lerp(pts[idx0 + 1], frac)
        ni = normals[idx0].lerp(normals[idx0 + 1], frac).normalized()
        bi = binormals[idx0].lerp(binormals[idx0 + 1], frac).normalized()
        r_host = lerp(radii[idx0], radii[idx0 + 1], frac)
        ang = math.sin(u * math.tau * 13.0) * 1.05
        # Hug the anterior-lateral visible surface of the epididymis cleanly without floating
        offset = (ni * math.cos(ang) * 0.78 + bi * math.sin(ang)) * (r_host * 0.88)
        coil_pts.append(c + offset)
    coil_r = [lerp(0.024, 0.012, k / (n_coil - 1)) for k in range(n_coil)]
    add_tube_to_bmesh(bm, coil_pts, coil_r, ring_steps=10, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Epididymis_Head_Tail")
    bm.to_mesh(mesh)
    bm.free()

    def epi_vcol(co, nrm, mi):
        # Delicate coiled ductule micro-shading (no lumpy geometry, clean tissue feel)
        coil = 0.032 * math.sin(co.y * 42.0 + co.x * 26.0)
        v = clamp(0.95 + coil, 0.88, 1.0)
        return (v, v * 0.94, v * 0.90)

    apply_vertex_color_fn(mesh, epi_vcol)

    obj = bpy.data.objects.new("Epididymis_Head_Tail", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_epi)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Main Assembly, Export & Studio Preview Render
# =============================================================================

def build_pelvis_male(output_path: str, preview_path: str | None = None):
    clear_scene()

    mat_sac_outer = make_material("Sac_Outer", hex_rgb("#EAE1CC"), roughness=0.40, alpha=0.68, coat=0.18, use_vertex_color=True)
    mat_sac_rim = make_material("Sac_Rim", hex_rgb("#E0D3B8"), roughness=0.44, alpha=0.95, coat=0.14, use_vertex_color=True)
    mat_sac_inner = make_material("Sac_Inner", hex_rgb("#EFE7D6"), roughness=0.42, alpha=0.88, coat=0.14, use_vertex_color=True)
    mat_cremaster = make_material("Cremaster_Muscle", hex_rgb("#C87F70"), roughness=0.46, coat=0.12)
    mat_artery = make_material("Testicular_Artery_Mat", hex_rgb("#C24736"), roughness=0.32, coat=0.28)
    mat_vein = make_material("Pampiniform_Vein_Mat", hex_rgb("#3A6B7C"), roughness=0.34, coat=0.26)
    mat_vas = make_material("Vas_Deferens_Mat", hex_rgb("#EDE2CC"), roughness=0.38, coat=0.20)
    mat_albuginea = make_material("Tunica_Albuginea_Mat", hex_rgb("#F4EFE4"), roughness=0.34, coat=0.28, use_vertex_color=True)
    mat_lobules = make_material("Testis_Lobules_Mat", hex_rgb("#E39E8C"), roughness=0.42, coat=0.16, use_vertex_color=True)
    mat_epi = make_material("Epididymis_Mat", hex_rgb("#D8AB93"), roughness=0.42, coat=0.18, use_vertex_color=True)

    build_tunica_vaginalis_sac(mat_sac_outer, mat_sac_rim, mat_sac_inner)
    build_spermatic_cord_sheath(mat_cremaster)
    build_testicular_artery(mat_artery)
    build_pampiniform_venous_plexus(mat_vein)
    build_vas_deferens_duct(mat_vas)
    build_testis_parenchyma(mat_albuginea, mat_lobules)
    build_epididymis(mat_epi)

    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in mesh_objs)
    print(f"[NH MNK] PelvisMale Refactored Mesh Count = {len(mesh_objs)} | total_tris={total_tris}")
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
    print(f"[NH MNK] Exported PelvisMale GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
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
    scene.render.resolution_y = 820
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

    add_area_light("KeyLight",  ( 4.2,  3.5,  5.6), (0.0, 0.05, 0.0), 310.0, 4.0, "#FFF6EB")
    add_area_light("FillLight", (-4.8, -0.5,  4.8), (0.0, 0.05, 0.0), 165.0, 5.2, "#E4F0F6")
    add_area_light("RimLight",  ( 0.2,  4.2, -5.0), (0.0, 0.05, 0.0), 210.0, 4.0, "#FCE9D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    # Render crisp front view + 35-deg oblique view
    base, ext = os.path.splitext(preview_path)
    cam_obj.matrix_world = look_at_y_up(Vector((0.0, 0.12, 6.85)), Vector((0.02, 0.08, 0.0)))
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)

    oblique_path = f"{base}_oblique{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((3.55, 0.72, 5.75)), Vector((0.02, 0.05, 0.0)))
    scene.render.filepath = oblique_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered PelvisMale Previews -> {preview_path} & {oblique_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "pelvis_male.glb")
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
    build_pelvis_male(out, preview_path=preview)
