"""
NH MNK - Procedural 3D Colon (Ascending -> Transverse -> Descending -> Sigmoid Cutaway),
Mesenteric Vascular Arcade, Dual Mucus-Microbiota Barrier, Luminal Bolus, Adenomatous Polyps,
and Magnified Crypts of Lieberkuhn Inset (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Transverse colon festoon arch, hepatic/splenic flexures, Crypt Magnifier Inset (upper-right)
  - -Y = Inferior (Down): Cecum with vermiform appendix (-X), sigmoid colon & upper rectum curving to midline
  - -X = Viewer's LEFT (Anatomical Right): Cecum & ascending colon (hydrated chyme entry)
  - +X = Viewer's RIGHT (Anatomical Left): Splenic flexure, descending colon (water-reabsorbed stool & adenoma zone)
  - +Z = Anterior (Front): Wide organic beveled cutaway exposing semilunar mucosal plicae, mucus-microbiota layer,
    luminal bolus segments, and pedunculated/sessile adenomatous polyps

Exact 7 Named Meshes:
  1. Colon_Muscular_Haustra     (origin [0.00, 0.00, 0.00]) - Sculpted haustrated colonic wall, longitudinal taenia coli ribbons,
                                                              cecal appendix stub, and rounded organic beveled anterior window
  2. Colon_Mucosa_Folds         (origin [0.00, 0.00, 0.00]) - Warm pink-salmon internal mucosal lining with 3D semilunar plicae folds
  3. Mesenteric_Vascular_Arcade (origin [0.00, 0.00, 0.00]) - Marginal arterial arcade (#B84A39) & venous tributaries (#3A6B7C)
                                                              spaced cleanly behind/along the inner mesenteric arch (zero AO stains)
  4. Mucus_Microbiota_Layer     (origin [0.00, 0.00, 0.00]) - Translucent protective mucin gel layer & 3D probiotic/SCFA micro-colonies
  5. Luminal_Bolus_Content      (origin [0.00, 0.00, 0.00]) - Sculpted intraluminal stool/bolus column segments shifting from hydrated
                                                              ascending chyme to firmer descending/sigmoid bolus
  6. Polyp_Adenoma_Cluster      (origin [1.08, -0.06, 0.05])- Sculpted 3D pedunculated & sessile adenomatous polyps protruding cleanly
                                                              from the open descending colon inner mucosal fold (scales from base)
  7. Crypt_Magnifier_Inset      (origin [0.98, 1.06, 0.36]) - Brass atlas magnifier ring on upper-right showing 3 sculpted colonic
                                                              crypts of Lieberkuhn, goblet cells, dual mucus barrier & butyrate/probiotics

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Cecum / Ascending Entry:    [-1.04, -0.82,  0.04]
  - Transverse Mid-Lumen:       [ 0.02,  0.44,  0.18]
  - Descending Polyp Site:      [ 1.08, -0.06,  0.05]
  - Sigmoid Exit:               [ 0.02, -1.04,  0.02]
  - Crypt Magnifier Center:     [ 0.98,  1.06,  0.36]
  - Luminal Transit Flow Curve: [(-1.08, -0.58, 0.08), (-1.10, 0.02, 0.10), (-0.82, 0.42, 0.14),
                                 (-0.22, 0.46, 0.18), (0.38, 0.48, 0.16), (0.94, 0.34, 0.10),
                                 (1.08, -0.26, 0.08), (0.82, -0.82, 0.06), (0.16, -0.94, 0.04)]
  - Water Absorption Outflow:   [(-0.96, 0.10, 0.02), (-0.64, 0.04, -0.10), (-0.28, -0.06, -0.18), (0.00, -0.22, -0.22)]
  - SCFA Butyrate Nourish Arc:  [(0.24, 0.46, 0.22), (0.56, 0.64, 0.28), (0.82, 0.86, 0.36), (0.98, 1.06, 0.42)]

5-Step Camera Presets (Three.js):
  - Step 01 (Water & Electrolyte Reabsorption): pos (-0.42,  0.10, 4.95), target (-0.18,  0.04, 0.08)
  - Step 02 (Fiber -> Microbiota & SCFA Crypt): pos ( 0.84,  0.88, 2.75), target ( 0.72,  0.82, 0.30)
  - Step 03 (Transit Speed: Constip vs Diarrh): pos (-0.10, -0.22, 5.10), target ( 0.00, -0.16, 0.08)
  - Step 04 (Adenoma Polyp & Screening Window): pos ( 1.24, -0.02, 2.65), target ( 0.98, -0.06, 0.08)
  - Step 05 (Global Colon Atlas & Red Flags):   pos ( 0.04,  0.06, 5.85), target ( 0.04,  0.04, 0.08)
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
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.20,
    coat_roughness: float = 0.22,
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
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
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


def sample_curve(ctrl_pts: list, steps: int = 32) -> list[Vector]:
    return [catmull_rom_sample(ctrl_pts, i / steps) for i in range(steps + 1)]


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


def compute_anterior_frame(t_dir: Vector) -> tuple[Vector, Vector]:
    """Build local orthogonal basis (fwd, side) where fwd always faces cleanly toward +Z."""
    z_ref = Vector((0.0, 0.0, 1.0))
    fwd = z_ref - t_dir * z_ref.dot(t_dir)
    if fwd.length < 1e-4:
        fwd = Vector((0.0, 1.0, 0.0))
    fwd.normalize()
    side = t_dir.cross(fwd).normalized()
    return fwd, side


def add_tube_to_bmesh(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii: list[float],
    ring_steps: int = 14,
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


def add_ellipsoid_to_bmesh(
    bm: bmesh.types.BMesh,
    center: Vector,
    rx: float,
    ry: float,
    rz: float,
    u_steps: int = 18,
    v_steps: int = 12,
    mat_idx: int = 0,
    deform_fn=None,
    rot_mat: Matrix | None = None,
):
    rings = []
    top_p = Vector((0.0, ry, 0.0))
    bot_p = Vector((0.0, -ry, 0.0))
    if deform_fn:
        top_p = deform_fn(top_p, 0.0, 0.0)
        bot_p = deform_fn(bot_p, 0.0, math.pi)
    if rot_mat:
        top_p = rot_mat @ top_p
        bot_p = rot_mat @ bot_p
    v_top = bm.verts.new(center + top_p)
    v_bot = bm.verts.new(center + bot_p)

    for iv in range(1, v_steps):
        phi = (iv / v_steps) * math.pi
        sp = math.sin(phi)
        cp = math.cos(phi)
        ring = []
        for iu in range(u_steps):
            theta = (iu / u_steps) * math.tau
            p = Vector((rx * sp * math.cos(theta), ry * cp, rz * sp * math.sin(theta)))
            if deform_fn:
                p = deform_fn(p, theta, phi)
            if rot_mat:
                p = rot_mat @ p
            ring.append(bm.verts.new(center + p))
        rings.append(ring)

    r0 = rings[0]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_top, r0[iun], r0[iu])).material_index = mat_idx
    for ir in range(len(rings) - 1):
        rA, rB = rings[ir], rings[ir + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = mat_idx
    rL = rings[-1]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((rL[iu], rL[iun], v_bot)).material_index = mat_idx


# =============================================================================
# Shared Colon Arch Geometry Parameters (Ensures Zero Clipping Across All Meshes)
# =============================================================================

COLON_CTRL_PTS = [
    (-1.04, -0.92,  0.02),  # 0.00: Cecum base (anatomical right = viewer's LEFT)
    (-1.12, -0.44,  0.05),  # 0.12: Ascending colon mid
    (-1.06,  0.18,  0.08),  # 0.24: Upper ascending -> hepatic flexure
    (-0.76,  0.48,  0.12),  # 0.36: Right transverse
    (-0.18,  0.44,  0.16),  # 0.48: Mid transverse gentle festoon dip
    ( 0.44,  0.50,  0.14),  # 0.60: Left transverse
    ( 0.98,  0.42,  0.08),  # 0.71: Splenic flexure
    ( 1.10, -0.14,  0.05),  # 0.81: Descending colon (adenoma polyp zone)
    ( 0.92, -0.74,  0.04),  # 0.90: Lower descending -> sigmoid turn
    ( 0.46, -0.96,  0.06),  # 0.95: Sigmoid loop
    ( 0.06, -0.90,  0.04),  # 0.98: Rectosigmoid junction
    (-0.02, -1.18,  0.00),  # 1.00: Upper rectum
]

NUM_HAUSTRA = 17.0
COLON_N_SEG = 136
POLYP_ORIGIN = Vector((1.08, -0.06, 0.05))
CRYPT_ORIGIN = Vector((0.98, 1.06, 0.36))


def colon_base_radius(ft: float) -> float:
    """Anatomical colonic caliber: widest at cecum, uniform haustra across arch, narrower at sigmoid/rectum."""
    cecum_flare = 0.055 * math.exp(-((ft - 0.03) / 0.07) ** 2)
    distal_taper = 1.0 - 0.24 * smoothstep(0.76, 1.0, ft)
    return (0.285 + cecum_flare) * distal_taper


def haustra_wave(ft: float) -> float:
    """Smooth periodic haustration sacculation factor in [-1, 1] (zero near extreme ends)."""
    env = smoothstep(0.03, 0.10, ft) * (1.0 - smoothstep(0.90, 0.98, ft))
    s = math.sin(ft * NUM_HAUSTRA * math.tau)
    return env * (0.72 * s + 0.28 * math.cos(ft * NUM_HAUSTRA * 2.0 * math.tau - 0.5 * math.pi))


def cutaway_open_mask(ft: float) -> float:
    """Smooth anterior (+Z) window open from lower ascending (0.10) through descending (0.80)."""
    return smoothstep(0.09, 0.16, ft) * (1.0 - smoothstep(0.76, 0.83, ft))


def colon_radii_at(ft: float, ang: float) -> tuple[float, float]:
    """
    Returns (r_outer_muscular, r_inner_muscular) at curve fraction ft and cross-section angle ang.
    ang=0 faces +Z (anterior cutaway center); ang=pi faces -Z (posterior wall).
    """
    r0 = colon_base_radius(ft)
    h = haustra_wave(ft)
    taenia_cinch = 0.012 * (math.cos(ang * 3.0))
    r_out = r0 + 0.038 * h - taenia_cinch
    wall_t = 0.048
    r_in = r_out - wall_t - 0.010 * max(0.0, -h)
    return r_out, r_in


def colon_mucosa_inner_radius(ft: float, ang: float) -> float:
    """
    Inner mucosal surface radius (nested cleanly inside r_inner_muscular).
    Prominent 3D semilunar plicae folds project inward right at inter-haustral sulci (where h < 0)!
    """
    _, r_musc_in = colon_radii_at(ft, ang)
    h = haustra_wave(ft)
    sulcus_strength = clamp((-h + 0.20) / 1.20, 0.0, 1.0) ** 2.1
    plica_ridge = 0.046 * sulcus_strength * (0.65 + 0.35 * math.cos(ang - math.pi))
    micro = 0.004 * math.sin(ft * NUM_HAUSTRA * 3.0 * math.tau)
    return r_musc_in - 0.018 - plica_ridge + micro


# =============================================================================
# 1. Colon_Muscular_Haustra (Seamless Closed Ends + Rounded Beveled Cutaway + Taenia Coli)
# =============================================================================

def build_colon_muscular_haustra(mat_serosa, mat_cut_rim, mat_taenia):
    bm = bmesh.new()
    pts = sample_curve(COLON_CTRL_PTS, steps=COLON_N_SEG)
    tangents, _, _ = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))

    arc_steps = 28
    bevel_angles = [0.25 * math.pi, 0.50 * math.pi, 0.75 * math.pi]

    # Build seamless closed-tube segments on proximal cecum (mask == 0) and distal sigmoid/rectum (mask == 0),
    # and clean rounded-bevel open trough across the cutaway span (mask > 0), welding the closed seams
    # cleanly so there is ZERO dark slit line on cecum or sigmoid!
    ring_loops = []
    outer_rings_ref = []
    inner_rings_ref = []
    closed_seam_verts = []

    for i in range(COLON_N_SEG + 1):
        ft = i / COLON_N_SEG
        c = pts[i]
        fwd, side = compute_anterior_frame(tangents[i])

        mask = cutaway_open_mask(ft)
        is_closed_ring = mask < 0.004
        cut_half = 0.0 if is_closed_ring else lerp(0.018, 0.43 * math.pi, mask)
        ang_start = cut_half
        ang_end = math.tau - cut_half

        o_verts = []
        i_verts = []
        for j in range(arc_steps + 1):
            fj = j / arc_steps
            ang = lerp(ang_start, ang_end, fj)
            r_out, r_in = colon_radii_at(ft, ang)
            if ft < 0.04:
                cecum_dome = 0.55 + 0.45 * math.sin((ft / 0.04) * 0.5 * math.pi)
                r_out *= cecum_dome
                r_in *= cecum_dome
            radial = fwd * math.cos(ang) + side * math.sin(ang)
            o_verts.append(bm.verts.new(c + radial * r_out))
            i_verts.append(bm.verts.new(c + radial * r_in))

        outer_rings_ref.append(o_verts)
        inner_rings_ref.append(i_verts)

        if is_closed_ring:
            # Collapse lip vertices smoothly onto the closed seam so outer and inner rings weld cleanly!
            closed_seam_verts.extend([o_verts[0], o_verts[-1], i_verts[0], i_verts[-1]])
            lip_end_verts = [
                bm.verts.new(o_verts[-1].co.lerp(i_verts[-1].co, f))
                for f in (0.25, 0.50, 0.75)
            ]
            lip_start_verts = [
                bm.verts.new(i_verts[0].co.lerp(o_verts[0].co, f))
                for f in (0.25, 0.50, 0.75)
            ]
            closed_seam_verts.extend(lip_end_verts)
            closed_seam_verts.extend(lip_start_verts)
        else:
            r_out_e, r_in_e = colon_radii_at(ft, ang_end)
            rad_e = fwd * math.cos(ang_end) + side * math.sin(ang_end)
            tan_e = -fwd * math.sin(ang_end) + side * math.cos(ang_end)
            r_mid_e = 0.5 * (r_out_e + r_in_e)
            r_lip_e = 0.5 * (r_out_e - r_in_e)
            lip_end_verts = [
                bm.verts.new(c + rad_e * (r_mid_e + r_lip_e * math.cos(ba)) + tan_e * (r_lip_e * 0.92 * math.sin(ba) * mask))
                for ba in bevel_angles
            ]

            r_out_s, r_in_s = colon_radii_at(ft, ang_start)
            rad_s = fwd * math.cos(ang_start) + side * math.sin(ang_start)
            tan_s = fwd * math.sin(ang_start) - side * math.cos(ang_start)
            r_mid_s = 0.5 * (r_out_s + r_in_s)
            r_lip_s = 0.5 * (r_out_s - r_in_s)
            lip_start_verts = [
                bm.verts.new(c + rad_s * (r_mid_s + r_lip_s * math.cos(ba)) + tan_s * (r_lip_s * 0.92 * math.sin(ba) * mask))
                for ba in reversed(bevel_angles)
            ]

        loop = o_verts + lip_end_verts + list(reversed(i_verts)) + lip_start_verts
        ring_loops.append((is_closed_ring, loop))

    n_loop = len(ring_loops[0][1])
    for i in range(COLON_N_SEG):
        c0, L0 = ring_loops[i]
        c1, L1 = ring_loops[i + 1]
        both_closed = c0 and c1
        for k in range(n_loop):
            kn = (k + 1) % n_loop
            if both_closed:
                # Only emit true outer & inner cylinder faces on closed segments — skip internal collapsed lip quads!
                if k < arc_steps:
                    bm.faces.new((L0[k], L0[kn], L1[kn], L1[k])).material_index = 0
                elif (arc_steps + 4) <= k < (2 * arc_steps + 4):
                    bm.faces.new((L0[k], L0[kn], L1[kn], L1[k])).material_index = 1
            else:
                if k < arc_steps:
                    mi = 0
                elif k < arc_steps + 4:
                    mi = 1
                elif k < 2 * arc_steps + 4:
                    mi = 1
                else:
                    mi = 1
                bm.faces.new((L0[k], L0[kn], L1[kn], L1[k])).material_index = mi

    # Close proximal cecum end (i=0) into a smooth rounded blind pouch
    c_start = pts[0] - tangents[0] * 0.14
    v_cecum_tip = bm.verts.new(c_start)
    o0 = outer_rings_ref[0]
    i0 = inner_rings_ref[0]
    for j in range(arc_steps):
        bm.faces.new((o0[j + 1], o0[j], v_cecum_tip)).material_index = 0
        bm.faces.new((i0[j], i0[j + 1], v_cecum_tip)).material_index = 1

    # Clean beveled annular cap at distal upper rectum (i=COLON_N_SEG)
    oE = outer_rings_ref[-1]
    iE = inner_rings_ref[-1]
    for j in range(arc_steps):
        bm.faces.new((oE[j], oE[j + 1], iE[j + 1], iE[j])).material_index = 1
    c_rect = pts[-1] - tangents[-1] * 0.02
    v_rect_c = bm.verts.new(c_rect)
    for j in range(arc_steps):
        bm.faces.new((iE[j], iE[j + 1], v_rect_c)).material_index = 1

    # Weld closed seam vertices so cecum & sigmoid have 100% seamless organic smooth normals (zero seam line!)
    bmesh.ops.remove_doubles(bm, verts=list(set(closed_seam_verts)), dist=0.002)

    # --- Sculpted Vermiform Appendix curling gracefully off the posteromedial cecum ---
    app_pts = sample_curve([
        (-0.96, -0.96, -0.02),
        (-0.78, -1.08, -0.04),
        (-0.66, -1.02, -0.01),
        (-0.70, -0.90,  0.02),
    ], steps=18)
    app_r = [lerp(0.056, 0.032, i / 18) for i in range(19)]
    add_tube_to_bmesh(bm, app_pts, app_r, ring_steps=12, mat_idx=0)

    # --- Sculpted Longitudinal Taenia Coli Smooth-Muscle Ribbons ---
    for taenia_ang in (0.64 * math.pi, 1.38 * math.pi):
        ribbon_pts = []
        ribbon_r = []
        n_t = 92
        for i in range(n_t + 1):
            ft = lerp(0.05, 0.94, i / n_t)
            c = catmull_rom_sample(COLON_CTRL_PTS, ft)
            c_prev = catmull_rom_sample(COLON_CTRL_PTS, max(0.0, ft - 0.008))
            c_next = catmull_rom_sample(COLON_CTRL_PTS, min(1.0, ft + 0.008))
            t_dir = (c_next - c_prev).normalized()
            fwd, side = compute_anterior_frame(t_dir)
            r_out, _ = colon_radii_at(ft, taenia_ang)
            radial = fwd * math.cos(taenia_ang) + side * math.sin(taenia_ang)
            ribbon_pts.append(c + radial * (r_out + 0.006))
            ribbon_r.append(0.028 * (1.0 - 0.20 * smoothstep(0.75, 0.95, ft)))
        add_tube_to_bmesh(bm, ribbon_pts, ribbon_r, ring_steps=10, mat_idx=2)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Colon_Muscular_Haustra")
    bm.to_mesh(mesh)
    bm.free()

    def musc_vcol(co, nrm, mi):
        if mi == 0:
            shade = 0.055 * math.sin(co.x * 12.0 + co.y * 12.0)
            v = clamp(0.93 + shade, 0.86, 1.0)
            return (v, v * 0.94, v * 0.89)
        elif mi == 1:
            return (0.99, 0.94, 0.88)
        else:
            return (0.98, 0.95, 0.89)

    apply_vertex_color_fn(mesh, musc_vcol)
    obj = bpy.data.objects.new("Colon_Muscular_Haustra", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_serosa)
    obj.data.materials.append(mat_cut_rim)
    obj.data.materials.append(mat_taenia)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Colon_Mucosa_Folds (Warm Pink-Salmon Inner Lining & 3D Semilunar Plicae)
# =============================================================================

def build_colon_mucosa_folds(mat_mucosa):
    bm = bmesh.new()
    pts = sample_curve(COLON_CTRL_PTS, steps=COLON_N_SEG)
    tangents, _, _ = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))

    i_start = int(0.07 * COLON_N_SEG)
    i_end = int(0.85 * COLON_N_SEG)
    arc_steps = 26

    front_rows = []
    back_rows = []

    for i in range(i_start, i_end + 1):
        ft = i / COLON_N_SEG
        c = pts[i]
        fwd, side = compute_anterior_frame(tangents[i])

        mask = cutaway_open_mask(ft)
        cut_half = lerp(0.05, 0.45 * math.pi, mask)
        ang_start = cut_half
        ang_end = math.tau - cut_half

        f_row = []
        b_row = []
        for j in range(arc_steps + 1):
            fj = j / arc_steps
            ang = lerp(ang_start, ang_end, fj)
            radial = fwd * math.cos(ang) + side * math.sin(ang)
            _, r_musc_in = colon_radii_at(ft, ang)
            r_muc_in = colon_mucosa_inner_radius(ft, ang)
            edge_fade = smoothstep(0.0, 0.14, fj) * (1.0 - smoothstep(0.86, 1.0, fj))
            r_inner = lerp(r_musc_in - 0.012, r_muc_in, edge_fade)
            r_back = r_musc_in - 0.004
            f_row.append(bm.verts.new(c + radial * r_inner))
            b_row.append(bm.verts.new(c + radial * r_back))
        front_rows.append(f_row)
        back_rows.append(b_row)

    n_rows = len(front_rows) - 1
    for i in range(n_rows):
        fA, fB = front_rows[i], front_rows[i + 1]
        bA, bB = back_rows[i], back_rows[i + 1]
        for j in range(arc_steps):
            bm.faces.new((fA[j + 1], fA[j], fB[j], fB[j + 1])).material_index = 0
            bm.faces.new((bA[j], bA[j + 1], bB[j + 1], bB[j])).material_index = 0
        bm.faces.new((fA[0], bA[0], bB[0], fB[0])).material_index = 0
        bm.faces.new((bA[-1], fA[-1], fB[-1], bB[-1])).material_index = 0

    for end_idx, flip in ((0, True), (n_rows, False)):
        fR = front_rows[end_idx]
        bR = back_rows[end_idx]
        for j in range(arc_steps):
            if flip:
                bm.faces.new((fR[j], fR[j + 1], bR[j + 1], bR[j])).material_index = 0
            else:
                bm.faces.new((fR[j + 1], fR[j], bR[j], bR[j + 1])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Colon_Mucosa_Folds")
    bm.to_mesh(mesh)
    bm.free()

    def mucosa_vcol(co, nrm, mi):
        fold_wave = 0.09 * math.sin(co.x * 16.0 + co.y * 14.0)
        stipple = 0.03 * math.cos(co.x * 42.0) * math.sin(co.y * 42.0)
        v = clamp(0.93 + fold_wave + stipple, 0.82, 1.0)
        return (v, v * 0.89, v * 0.86)

    apply_vertex_color_fn(mesh, mucosa_vcol)
    obj = bpy.data.objects.new("Colon_Mucosa_Folds", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucosa)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Mesenteric_Vascular_Arcade (Organic Tree-Like Marginal Artery & Venous Arcade)
# =============================================================================

def build_mesenteric_vascular_arcade(mat_artery, mat_vein):
    bm = bmesh.new()

    # Pre-sample colon centerline for perpendicular vasa recta attachment
    colon_samples = [catmull_rom_sample(COLON_CTRL_PTS, k / 200.0) for k in range(201)]

    def closest_colon_pt(p: Vector) -> Vector:
        best = colon_samples[0]
        best_d = 1e9
        for cp in colon_samples:
            d = (cp.x - p.x) ** 2 + (cp.y - p.y) ** 2
            if d < best_d:
                best_d = d
                best = cp
        return best

    # 1. Organic Superior Mesenteric Artery (SMA) stem descending smoothly from upper midline
    #    and curving gracefully down-left toward ileocolic junction (zero blunt floating bottom stick!)
    sma_trunk = sample_curve([
        (-0.08,  0.14, -0.22),
        (-0.06, -0.10, -0.22),
        (-0.14, -0.34, -0.22),
        (-0.44, -0.52, -0.19),
        (-0.79, -0.62, -0.17),
    ], steps=24)
    add_tube_to_bmesh(bm, sma_trunk, [lerp(0.048, 0.024, i / 24) for i in range(25)], ring_steps=14, mat_idx=0)

    # 2. Organic Superior Mesenteric Vein (SMV) running cleanly offset (+X, deeper -Z) behind SMA
    smv_trunk = sample_curve([
        ( 0.04,  0.14, -0.27),
        ( 0.05, -0.12, -0.27),
        (-0.02, -0.36, -0.27),
        (-0.34, -0.52, -0.25),
        (-0.72, -0.60, -0.23),
    ], steps=24)
    add_tube_to_bmesh(bm, smv_trunk, [lerp(0.052, 0.026, i / 24) for i in range(25)], ring_steps=14, mat_idx=1)

    # 3. Graceful rounded Marginal Artery of Drummond arcing cleanly inside the colon frame,
    #    with both ends tucking organically behind the cecum (-X) and sigmoid (+X)!
    marg_art_ctrl = [
        (-0.82, -0.76, -0.18),  # Tucks cleanly behind cecum
        (-0.76, -0.28, -0.16),
        (-0.64,  0.10, -0.14),
        (-0.10,  0.10, -0.13),
        ( 0.48,  0.14, -0.14),
        ( 0.74, -0.16, -0.16),
        ( 0.68, -0.62, -0.18),
        ( 0.42, -0.78, -0.19),  # Tucks cleanly behind sigmoid loop
    ]
    marg_art_pts = sample_curve(marg_art_ctrl, steps=48)
    add_tube_to_bmesh(bm, marg_art_pts, [0.024] * 49, ring_steps=12, mat_idx=0)

    # 4. Graceful Marginal Venous Arcade running neatly parallel & slightly deeper (-Z)
    marg_vein_ctrl = [
        (-0.76, -0.72, -0.24),
        (-0.68, -0.26, -0.22),
        (-0.56,  0.04, -0.21),
        (-0.08,  0.03, -0.20),
        ( 0.44,  0.07, -0.21),
        ( 0.66, -0.18, -0.22),
        ( 0.60, -0.58, -0.24),
        ( 0.36, -0.74, -0.25),
    ]
    marg_vein_pts = sample_curve(marg_vein_ctrl, steps=48)
    add_tube_to_bmesh(bm, marg_vein_pts, [0.026] * 49, ring_steps=12, mat_idx=1)

    # 5. Organic curved colic branch trees (Middle Colic, Right Colic, Left Colic, Sigmoid)
    #    No harsh horizontal crossbars — gentle anatomical upward/outward botanical arcs!
    art_branches = [
        # Middle colic arching up-left & up-right to transverse marginal arcade
        [(-0.07, -0.06, -0.22), (-0.18,  0.04, -0.17), (-0.36,  0.11, -0.14)],
        [(-0.06, -0.06, -0.22), ( 0.12,  0.05, -0.17), ( 0.34,  0.13, -0.14)],
        # Right colic curving softly to ascending marginal arcade
        [(-0.10, -0.22, -0.22), (-0.42, -0.18, -0.19), (-0.74, -0.22, -0.16)],
        # Left colic & Sigmoid fan branching gracefully from lower stem to descending/sigmoid arcade
        [(-0.08, -0.22, -0.22), ( 0.24, -0.16, -0.19), ( 0.72, -0.16, -0.16)],
        [(-0.12, -0.34, -0.22), ( 0.26, -0.44, -0.20), ( 0.66, -0.58, -0.18)],
    ]
    for br in art_branches:
        pts = sample_curve(br, steps=14)
        add_tube_to_bmesh(bm, pts, [lerp(0.028, 0.020, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)

    vein_branches = [
        [( 0.05, -0.06, -0.27), (-0.10,  0.00, -0.24), (-0.30,  0.04, -0.21)],
        [( 0.05, -0.06, -0.27), ( 0.20,  0.02, -0.24), ( 0.36,  0.07, -0.21)],
        [( 0.02, -0.24, -0.27), (-0.34, -0.22, -0.25), (-0.66, -0.24, -0.22)],
        [( 0.04, -0.24, -0.27), ( 0.32, -0.20, -0.25), ( 0.64, -0.18, -0.22)],
        [( 0.00, -0.36, -0.27), ( 0.30, -0.44, -0.25), ( 0.58, -0.54, -0.24)],
    ]
    for br in vein_branches:
        pts = sample_curve(br, steps=14)
        add_tube_to_bmesh(bm, pts, [lerp(0.030, 0.022, i / 14) for i in range(15)], ring_steps=10, mat_idx=1)

    # 6. Perpendicular Vasa Recta arterial twigs reaching straight to nearest posterior colonic serosa
    for k in range(10):
        fk = lerp(0.08, 0.90, k / 9)
        p_arc = catmull_rom_sample(marg_art_ctrl, fk)
        p_col = closest_colon_pt(p_arc)
        d = Vector((p_col.x - p_arc.x, p_col.y - p_arc.y, 0.0))
        dist = d.length
        if dist > 0.22:
            d.normalize()
            # Stop cleanly at posterior serosa contact (0.24 from centerline, z=-0.14) -> zero lumen penetration!
            p_tip = Vector((p_col.x - d.x * 0.24, p_col.y - d.y * 0.24, -0.14))
            vr_pts = sample_curve([p_arc, p_arc.lerp(p_tip, 0.55), p_tip], steps=8)
            add_tube_to_bmesh(bm, vr_pts, [lerp(0.015, 0.011, i / 8) for i in range(9)], ring_steps=8, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Mesenteric_Vascular_Arcade")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Mesenteric_Vascular_Arcade", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Mucus_Microbiota_Layer (Delicate Translucent Mucin Sheen + 3D Probiotic/SCFA Colonies)
# =============================================================================

def build_mucus_microbiota_layer(mat_mucin, mat_probiotic, mat_scfa):
    bm = bmesh.new()
    pts = sample_curve(COLON_CTRL_PTS, steps=COLON_N_SEG)
    tangents, _, _ = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))

    # 1. Delicate translucent protective mucin gel ribbon hugging the posterior-inner mucosal trough
    #    (narrower & translucent so the warm pink-salmon semilunar plicae remain unmistakably visible!)
    i_start = int(0.15 * COLON_N_SEG)
    i_end = int(0.70 * COLON_N_SEG)
    arc_steps = 14
    front_rows = []
    back_rows = []

    for i in range(i_start, i_end + 1):
        ft = i / COLON_N_SEG
        c = pts[i]
        fwd, side = compute_anterior_frame(tangents[i])
        ang_start = 0.72 * math.pi
        ang_end = 1.28 * math.pi
        f_row = []
        b_row = []
        for j in range(arc_steps + 1):
            fj = j / arc_steps
            ang = lerp(ang_start, ang_end, fj)
            radial = fwd * math.cos(ang) + side * math.sin(ang)
            r_muc = colon_mucosa_inner_radius(ft, ang)
            thick = 0.016 * math.sin(fj * math.pi) ** 0.60
            r_back = r_muc - 0.006
            r_front = r_back - thick
            f_row.append(bm.verts.new(c + radial * r_front))
            b_row.append(bm.verts.new(c + radial * r_back))
        front_rows.append(f_row)
        back_rows.append(b_row)

    n_rows = len(front_rows) - 1
    for i in range(n_rows):
        fA, fB = front_rows[i], front_rows[i + 1]
        bA, bB = back_rows[i], back_rows[i + 1]
        for j in range(arc_steps):
            bm.faces.new((fA[j + 1], fA[j], fB[j], fB[j + 1])).material_index = 0
            bm.faces.new((bA[j], bA[j + 1], bB[j + 1], bB[j])).material_index = 0
        bm.faces.new((fA[0], bA[0], bB[0], fB[0])).material_index = 0
        bm.faces.new((bA[-1], fA[-1], fB[-1], bB[-1])).material_index = 0
    for end_idx, flip in ((0, True), (n_rows, False)):
        fR, bR = front_rows[end_idx], back_rows[end_idx]
        for j in range(arc_steps):
            if flip:
                bm.faces.new((fR[j], fR[j + 1], bR[j + 1], bR[j])).material_index = 0
            else:
                bm.faces.new((fR[j + 1], fR[j], bR[j], bR[j + 1])).material_index = 0

    # 2. Sculpted 3D Probiotic Micro-Colony Bacilli & Golden SCFA/Butyrate Micro-Droplets
    for k in range(38):
        ft = lerp(0.16, 0.69, k / 37)
        idx = int(round(ft * COLON_N_SEG))
        c = pts[idx]
        t_dir = tangents[idx]
        fwd, side = compute_anterior_frame(t_dir)
        wall_ang = (0.60 + 0.12 * math.sin(k * 1.9)) * math.pi if (k % 2 == 0) else (1.40 - 0.12 * math.cos(k * 1.7)) * math.pi
        radial = fwd * math.cos(wall_ang) + side * math.sin(wall_ang)
        r_muc = colon_mucosa_inner_radius(ft, wall_ang)
        pos = c + radial * (r_muc - 0.022)

        if k % 3 == 0:
            add_ellipsoid_to_bmesh(
                bm, pos, rx=0.018, ry=0.018, rz=0.018, u_steps=10, v_steps=8, mat_idx=2
            )
        else:
            rot = Matrix.Rotation(k * 0.75, 3, 'Z') @ Matrix.Rotation(0.45 * math.sin(k), 3, 'Y')
            add_ellipsoid_to_bmesh(
                bm, pos, rx=0.028, ry=0.013, rz=0.013, u_steps=12, v_steps=8, mat_idx=1, rot_mat=rot
            )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Mucus_Microbiota_Layer")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Mucus_Microbiota_Layer", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucin)
    obj.data.materials.append(mat_probiotic)
    obj.data.materials.append(mat_scfa)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Luminal_Bolus_Content (Sculpted Rounded Organic Bolus Column Segments)
# =============================================================================

def build_luminal_bolus_content(mat_bolus_hydrated, mat_bolus_formed):
    bm = bmesh.new()

    # 6 rounded-blunt organic bolus segments (Bristol 4 soft-formed profile, zero pointy spindle ends!)
    # Leaves a wide clean colonoscopy window around ft in [0.69, 0.80] for Polyp_Adenoma_Cluster!
    segments = [
        (0.15, 0.22, 0.088, 0),  # Ascending: hydrated soft chyme-bolus
        (0.25, 0.33, 0.086, 0),  # Hepatic flexure / right transverse: hydrated bolus
        (0.36, 0.44, 0.085, 0),  # Mid transverse: thickening bolus
        (0.47, 0.54, 0.082, 1),  # Left transverse / splenic flexure (cleanly above polyps!)
        (0.69, 0.76, 0.076, 1),  # Lower descending colon (cleanly below polyp cluster!)
    ]

    for ft0, ft1, r_base, mi in segments:
        n_s = 18
        seg_pts = []
        seg_r = []
        for i in range(n_s + 1):
            u = i / n_s
            ft = lerp(ft0, ft1, u)
            c = catmull_rom_sample(COLON_CTRL_PTS, ft)
            c_shift = Vector((c.x, c.y, c.z - 0.022))
            # Soft rounded-blunt bolster profile (exponent 0.14 keeps ends plump & hemispherical, not pointy!)
            end_round = math.sin(clamp(u, 0.03, 0.97) * math.pi) ** 0.14
            # Gentle haustra-molded waist contours
            haustra_mold = 1.0 - 0.11 * math.sin(u * 2.0 * math.pi) ** 2
            seg_pts.append(c_shift)
            seg_r.append(r_base * end_round * haustra_mold)
        add_tube_to_bmesh(bm, seg_pts, seg_r, ring_steps=16, mat_idx=mi, cap_start=True, cap_end=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Luminal_Bolus_Content")
    bm.to_mesh(mesh)
    bm.free()

    def bolus_vcol(co, nrm, mi):
        tex = 0.055 * math.sin(co.x * 26.0 + co.y * 22.0) * math.cos(co.z * 20.0)
        v = clamp(0.92 + tex, 0.83, 1.0)
        return (v, v * 0.93, v * 0.86)

    apply_vertex_color_fn(mesh, bolus_vcol)
    obj = bpy.data.objects.new("Luminal_Bolus_Content", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bolus_hydrated)
    obj.data.materials.append(mat_bolus_formed)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Polyp_Adenoma_Cluster (Seated Cleanly INSIDE Open Descending Colon Lumen!)
# =============================================================================

def build_polyp_adenoma_cluster(mat_stalk, mat_adenoma_head, mat_sessile):
    bm = bmesh.new()

    # Local origin = POLYP_ORIGIN (1.08, -0.06, 0.05) — dead center of the open descending colon cutaway lumen!
    # Colon centerline at ft=0.75 is ~(1.08, -0.06, 0.05), inner mucosal posterior floor is around z=-0.16 local,
    # lateral inner wall is around x=+0.16 local. All 3 polyps sit strictly INSIDE the open cutaway lumen
    # (never overhanging the front cut rim!), protruding cleanly forward toward +Z for textbook visibility!

    def mulberry_deform(p: Vector, theta: float, phi: float) -> Vector:
        lobe = 1.0 + 0.13 * math.sin(theta * 5.0) * math.sin(phi * 4.0) + 0.07 * math.cos(theta * 7.0 + phi * 3.0)
        return p * lobe

    # 1. Primary Pedunculated Adenomatous Polyp rooted on posterior-lateral mucosal fold, projecting into lumen center
    stalk_pts = sample_curve([
        ( 0.10,  0.00, -0.14),  # Firmly rooted inside posterior-lateral mucosal wall
        ( 0.05,  0.01, -0.07),
        ( 0.00,  0.02, -0.01),
    ], steps=12)
    stalk_r = [lerp(0.036, 0.024, i / 12) for i in range(13)]
    add_tube_to_bmesh(bm, stalk_pts, stalk_r, ring_steps=14, mat_idx=0)

    # Lobulated raspberry-like adenoma head seated right in the open lumen center (z=+0.03 local = 0.08 world, inside rim!)
    add_ellipsoid_to_bmesh(
        bm,
        Vector((-0.02, 0.02, 0.03)),
        rx=0.068,
        ry=0.064,
        rz=0.060,
        u_steps=22,
        v_steps=16,
        mat_idx=1,
        deform_fn=mulberry_deform,
    )

    # 2. Broad-Based Sessile Adenoma seated cleanly on the posterior-medial fold just superiorly
    add_ellipsoid_to_bmesh(
        bm,
        Vector((0.03, 0.15, -0.09)),
        rx=0.064,
        ry=0.058,
        rz=0.048,
        u_steps=20,
        v_steps=14,
        mat_idx=2,
        deform_fn=mulberry_deform,
    )

    # 3. Emerging Small Adenomatous Bud on posterior mucosal fold inferiorly
    add_ellipsoid_to_bmesh(
        bm,
        Vector((0.04, -0.13, -0.10)),
        rx=0.044,
        ry=0.042,
        rz=0.038,
        u_steps=16,
        v_steps=12,
        mat_idx=2,
        deform_fn=mulberry_deform,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Polyp_Adenoma_Cluster")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Polyp_Adenoma_Cluster", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = POLYP_ORIGIN
    obj.data.materials.append(mat_stalk)
    obj.data.materials.append(mat_adenoma_head)
    obj.data.materials.append(mat_sessile)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Crypt_Magnifier_Inset (Flush Brass Bezel + 3D Crypts of Lieberkuhn & Dual Mucus)
# =============================================================================

def build_crypt_magnifier_inset(
    mat_brass_ring,
    mat_backing,
    mat_lamina,
    mat_colonocyte,
    mat_goblet,
    mat_nucleus,
    mat_dual_mucus,
    mat_microbe,
    mat_scfa,
):
    bm = bmesh.new()

    # Local origin = CRYPT_ORIGIN (0.98, 1.06, 0.36) in upper-right quadrant
    # 1. Precision Brass Museum Atlas Ring
    u_r, v_r = 48, 14
    R_ring = 0.36
    r_tube = 0.024
    rings = []
    for iu in range(u_r):
        u = (iu / u_r) * math.tau
        cu, su = math.cos(u), math.sin(u)
        ring = []
        for iv in range(v_r):
            v = (iv / v_r) * math.tau
            p = Vector(((R_ring + r_tube * math.cos(v)) * cu, (R_ring + r_tube * math.cos(v)) * su, r_tube * math.sin(v)))
            ring.append(bm.verts.new(p))
        rings.append(ring)
    for iu in range(u_r):
        iun = (iu + 1) % u_r
        for iv in range(v_r):
            ivn = (iv + 1) % v_r
            bm.faces.new((rings[iu][iv], rings[iun][iv], rings[iun][ivn], rings[iu][ivn])).material_index = 0

    # Delicate brass callout pointer stem connecting ring bottom-left cleanly to upper transverse mucosal wall
    # Target world ~ (0.68, 0.62, 0.16) => local (-0.30, -0.44, -0.20) (lands cleanly on pink mucosa/cut rim!)
    stem_pts = sample_curve([
        (-0.18, -0.31, -0.01),
        (-0.24, -0.38, -0.10),
        (-0.30, -0.44, -0.20),
    ], steps=12)
    add_tube_to_bmesh(bm, stem_pts, [lerp(0.014, 0.008, i / 12) for i in range(13)], ring_steps=10, mat_idx=0)

    # Flush warm paper-ivory backing disc seated seamlessly INSIDE the brass bezel (zero air gap in side view!)
    add_ellipsoid_to_bmesh(
        bm, Vector((0.0, 0.0, -0.014)), rx=0.355, ry=0.355, rz=0.016, u_steps=36, v_steps=10, mat_idx=1
    )

    # 2. Lamina Propria / Submucosa Cushion at the bottom third of the inset
    add_ellipsoid_to_bmesh(
        bm, Vector((0.0, -0.19, 0.006)), rx=0.25, ry=0.082, rz=0.030, u_steps=20, v_steps=12, mat_idx=2
    )

    # 3. Three Sculpted 3D Colonic Crypts of Lieberkuhn (U-shaped invaginated tubular glands)
    crypt_xs = (-0.165, 0.0, 0.165)
    for cx in crypt_xs:
        u_pts = sample_curve([
            (cx - 0.056,  0.06, 0.026),
            (cx - 0.052, -0.06, 0.024),
            (cx - 0.036, -0.16, 0.022),
            (cx,         -0.19, 0.022),
            (cx + 0.036, -0.16, 0.022),
            (cx + 0.052, -0.06, 0.024),
            (cx + 0.056,  0.06, 0.026),
        ], steps=22)
        add_tube_to_bmesh(bm, u_pts, [0.024] * 23, ring_steps=12, mat_idx=3)

        # Basal crypt stem-cell nuclei nestled at crypt floor
        for dx in (-0.022, 0.0, 0.022):
            add_ellipsoid_to_bmesh(
                bm, Vector((cx + dx, -0.175, 0.044)), rx=0.011, ry=0.011, rz=0.009, u_steps=10, v_steps=8, mat_idx=5
            )

        # Plump mucin-filled Goblet Cells lining both crypt walls
        for side_s in (-1.0, 1.0):
            for gy in (-0.10, -0.03, 0.035):
                add_ellipsoid_to_bmesh(
                    bm,
                    Vector((cx + side_s * 0.040, gy, 0.044)),
                    rx=0.017,
                    ry=0.021,
                    rz=0.015,
                    u_steps=12,
                    v_steps=8,
                    mat_idx=4,
                )

    for bx in (-0.082, 0.082):
        add_ellipsoid_to_bmesh(
            bm, Vector((bx, 0.062, 0.028)), rx=0.040, ry=0.024, rz=0.022, u_steps=12, v_steps=10, mat_idx=3
        )

    # 4. Dual Mucus Barrier crowning crypt tops
    muc_bar = sample_curve([
        (-0.24, 0.115, 0.042),
        (-0.10, 0.128, 0.046),
        ( 0.00, 0.122, 0.048),
        ( 0.10, 0.128, 0.046),
        ( 0.24, 0.115, 0.042),
    ], steps=18)
    add_tube_to_bmesh(bm, muc_bar, [0.030] * 19, ring_steps=12, mat_idx=6)

    # 5. Symbiotic Probiotic Rods & Golden SCFA (Butyrate) Spheres in outer mucus zone
    probiotic_specs = [
        (-0.17, 0.195, 0.046,  0.35),
        (-0.07, 0.215, 0.048, -0.40),
        ( 0.04, 0.205, 0.048,  0.22),
        ( 0.15, 0.190, 0.046, -0.52),
        (-0.12, 0.245, 0.042,  0.70),
        ( 0.10, 0.242, 0.042, -0.20),
    ]
    for px, py, pz, ang in probiotic_specs:
        rot = Matrix.Rotation(ang, 3, 'Z')
        add_ellipsoid_to_bmesh(
            bm, Vector((px, py, pz)), rx=0.028, ry=0.012, rz=0.012, u_steps=12, v_steps=8, mat_idx=7, rot_mat=rot
        )

    scfa_specs = [
        (-0.16, 0.145, 0.060),
        (-0.03, 0.165, 0.064),
        ( 0.09, 0.150, 0.060),
        ( 0.00, 0.088, 0.056),
        ( 0.16, 0.092, 0.054),
    ]
    for sx, sy, sz in scfa_specs:
        add_ellipsoid_to_bmesh(
            bm, Vector((sx, sy, sz)), rx=0.014, ry=0.014, rz=0.014, u_steps=10, v_steps=8, mat_idx=8
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Crypt_Magnifier_Inset")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Crypt_Magnifier_Inset", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = CRYPT_ORIGIN
    obj.data.materials.append(mat_brass_ring)
    obj.data.materials.append(mat_backing)
    obj.data.materials.append(mat_lamina)
    obj.data.materials.append(mat_colonocyte)
    obj.data.materials.append(mat_goblet)
    obj.data.materials.append(mat_nucleus)
    obj.data.materials.append(mat_dual_mucus)
    obj.data.materials.append(mat_microbe)
    obj.data.materials.append(mat_scfa)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Build & Four-View Headless Studio Preview Renderer
# =============================================================================

def build_colon(
    output_path: str,
    preview_front: str | None = None,
    preview_oblique: str | None = None,
    preview_side: str | None = None,
    preview_back_top: str | None = None,
):
    clear_scene()

    # Style A Anatomical Atlas Palette (warm paper #F6F5F0 friendly, low-saturation organic PBR)
    mat_serosa = make_material("Colon_Serosa_Haustra", hex_rgb("#D8AF99"), roughness=0.40, coat=0.22, use_vertex_color=True)
    mat_cut_rim = make_material("Colon_Bevel_CutRim", hex_rgb("#EED8C6"), roughness=0.42, coat=0.16, use_vertex_color=True)
    mat_taenia = make_material("Colon_Taenia_Coli", hex_rgb("#E5CBB4"), roughness=0.38, coat=0.20, use_vertex_color=True)

    mat_mucosa = make_material("Colon_Mucosa_Plicae", hex_rgb("#D9887C"), roughness=0.44, coat=0.24, use_vertex_color=True)

    mat_artery = make_material("Mesenteric_Artery", hex_rgb("#B84A39"), roughness=0.32, coat=0.34)
    mat_vein = make_material("Mesenteric_Vein", hex_rgb("#3A6B7C"), roughness=0.34, coat=0.30)

    # Translucent glossy mucin gel sheen (lets warm coral mucosa folds read cleanly underneath!)
    mat_mucin = make_material(
        "Mucin_Gel_Layer",
        hex_rgb("#A4D5C7"),
        roughness=0.20,
        alpha=0.36,
        emission=hex_rgb("#68A898"),
        emission_strength=0.05,
        coat=0.52,
    )
    mat_probiotic = make_material(
        "Probiotic_Micro_Colony",
        hex_rgb("#357F68"),
        roughness=0.30,
        emission=hex_rgb("#266753"),
        emission_strength=0.10,
        coat=0.36,
    )
    mat_scfa = make_material(
        "SCFA_Butyrate_Globule",
        hex_rgb("#E2AB3A"),
        roughness=0.26,
        emission=hex_rgb("#C98B20"),
        emission_strength=0.16,
        coat=0.42,
    )

    mat_bolus_hydrated = make_material("Bolus_Hydrated_Chyme", hex_rgb("#B5895C"), roughness=0.48, coat=0.22, use_vertex_color=True)
    mat_bolus_formed = make_material("Bolus_Formed_Stool", hex_rgb("#8C623D"), roughness=0.56, coat=0.12, use_vertex_color=True)

    mat_polyp_stalk = make_material("Polyp_Mucosal_Stalk", hex_rgb("#CE7567"), roughness=0.38, coat=0.24)
    mat_adenoma_head = make_material(
        "Polyp_Adenoma_Head",
        hex_rgb("#C24E3E"),
        roughness=0.34,
        emission=hex_rgb("#A6392B"),
        emission_strength=0.08,
        coat=0.34,
    )
    mat_sessile = make_material("Polyp_Sessile_Dome", hex_rgb("#BA5647"), roughness=0.36, coat=0.30)

    mat_brass_ring = make_material("Crypt_Brass_Ring", hex_rgb("#B88220"), roughness=0.28, metallic=0.44, coat=0.32)
    mat_backing = make_material("Crypt_Atlas_Back", hex_rgb("#F4EFE3"), roughness=0.28, alpha=0.96, coat=0.20)
    mat_lamina = make_material("Crypt_Lamina_Propria", hex_rgb("#E7C6B4"), roughness=0.46, coat=0.14)
    mat_colonocyte = make_material("Crypt_Colonocyte_Wall", hex_rgb("#DE9384"), roughness=0.38, coat=0.24)
    mat_goblet = make_material(
        "Crypt_Goblet_Cell",
        hex_rgb("#73BCB0"),
        roughness=0.24,
        emission=hex_rgb("#4B9488"),
        emission_strength=0.10,
        coat=0.44,
    )
    mat_nucleus = make_material("Crypt_Stem_Nucleus", hex_rgb("#6F4258"), roughness=0.32, coat=0.30)
    mat_dual_mucus = make_material(
        "Crypt_Dual_Mucus",
        hex_rgb("#8CC6B8"),
        roughness=0.22,
        alpha=0.64,
        coat=0.46,
    )

    # Build Exact 7 Named Meshes
    build_colon_muscular_haustra(mat_serosa, mat_cut_rim, mat_taenia)
    build_colon_mucosa_folds(mat_mucosa)
    build_mesenteric_vascular_arcade(mat_artery, mat_vein)
    build_mucus_microbiota_layer(mat_mucin, mat_probiotic, mat_scfa)
    build_luminal_bolus_content(mat_bolus_hydrated, mat_bolus_formed)
    build_polyp_adenoma_cluster(mat_polyp_stalk, mat_adenoma_head, mat_sessile)
    build_crypt_magnifier_inset(
        mat_brass_ring,
        mat_backing,
        mat_lamina,
        mat_colonocyte,
        mat_goblet,
        mat_nucleus,
        mat_dual_mucus,
        mat_probiotic,
        mat_scfa,
    )

    # Ensure world matrices are updated before diagnostics
    bpy.context.view_layer.update()

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Colon Mesh Count = {len(mesh_objs)}")
    for obj in mesh_objs:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)
        tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
        total_tris += tris
        print(
            f"  Mesh: {obj.name:28s} | verts={len(obj.data.vertices):5d} | "
            f"tris={tris:5d} | origin=({obj.location.x:.3f}, {obj.location.y:.3f}, {obj.location.z:.3f})"
        )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Colon BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f}) "
        f"total_tris={total_tris}"
    )

    abs_out = os.path.abspath(output_path)
    os.makedirs(os.path.dirname(abs_out), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=abs_out,
        export_format="GLB",
        export_yup=False,
        export_materials="EXPORT",
        export_normals=True,
        export_apply=True,
    )
    size_kb = os.path.getsize(abs_out) / 1024.0
    print(f"[NH MNK] Exported Colon GLB -> {abs_out} ({size_kb:.1f} KB)")

    if any([preview_front, preview_oblique, preview_side, preview_back_top]):
        render_four_views(preview_front, preview_oblique, preview_side, preview_back_top)


def look_at_y_up(cam_pos: Vector, target: Vector) -> Matrix:
    forward = (target - cam_pos).normalized()
    world_up = Vector((0.0, 1.0, 0.0))
    if abs(forward.dot(world_up)) > 0.98:
        world_up = Vector((0.0, 0.0, -1.0))
    right = forward.cross(world_up).normalized()
    up = right.cross(forward).normalized()
    return Matrix((
        (right.x, up.x, -forward.x, cam_pos.x),
        (right.y, up.y, -forward.y, cam_pos.y),
        (right.z, up.z, -forward.z, cam_pos.z),
        (0.0, 0.0, 0.0, 1.0),
    ))


def render_four_views(
    preview_front: str | None,
    preview_oblique: str | None,
    preview_side: str | None,
    preview_back_top: str | None,
):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 900
    scene.render.resolution_y = 780
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.85

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    cam_target = Vector((0.04, 0.06, 0.06))
    add_area_light("KeyLight",      ( 3.8,  3.6,  5.8), cam_target, 320.0, 4.4, "#FFF8EE")
    add_area_light("FillLight",     (-4.6, -0.2,  4.6), cam_target, 185.0, 5.2, "#EAF3F6")
    add_area_light("BackTopLight",  ( 0.6,  4.4, -4.8), cam_target, 260.0, 4.8, "#FBF0E2")
    add_area_light("SideRimLight",  ( 5.0,  0.6, -1.2), cam_target, 160.0, 4.0, "#F5EFE6")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    views = [
        (preview_front,    Vector((0.04, 0.08, 6.20)),   "Front (+Z)"),
        (preview_oblique,  Vector((3.55, 0.95, 5.15)),   "Oblique (35 deg)"),
        (preview_side,     Vector((6.10, 0.12, 0.35)),   "Side (+X)"),
        (preview_back_top, Vector((-1.60, 3.85, -4.85)), "Back-Top"),
    ]
    for path, pos, label in views:
        if path:
            abs_path = os.path.abspath(path)
            cam_obj.matrix_world = look_at_y_up(pos, cam_target)
            os.makedirs(os.path.dirname(abs_path), exist_ok=True)
            scene.render.filepath = abs_path
            bpy.ops.render.render(write_still=True)
            print(f"[NH MNK] Rendered Colon {label} Preview -> {abs_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "colon.glb")
    )
    prev_front = None
    prev_oblique = None
    prev_side = None
    prev_back_top = None
    if "--" in argv:
        extra = argv[argv.index("--") + 1:]
        i = 0
        while i < len(extra):
            if extra[i] == "--preview-front" and i + 1 < len(extra):
                prev_front = extra[i + 1]
                i += 2
            elif extra[i] == "--preview-oblique" and i + 1 < len(extra):
                prev_oblique = extra[i + 1]
                i += 2
            elif extra[i] == "--preview-side" and i + 1 < len(extra):
                prev_side = extra[i + 1]
                i += 2
            elif extra[i] == "--preview-back-top" and i + 1 < len(extra):
                prev_back_top = extra[i + 1]
                i += 2
            else:
                out = extra[i]
                i += 1
    build_colon(
        out,
        preview_front=prev_front,
        preview_oblique=prev_oblique,
        preview_side=prev_side,
        preview_back_top=prev_back_top,
    )
