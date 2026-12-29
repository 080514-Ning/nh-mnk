"""
NH MNK - Procedural 3D Human Knee Joint Cutaway: Meniscus, Cruciate Ligaments & Gout MSU Crystals
(Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas sagittal-anterior cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View of Anatomical Right Knee, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Distal femur shaft, femoral trochlea & medial/lateral condyles
  - -Y = Inferior (Down): Proximal tibial plateau, tibial tuberosity, tibial shaft & posterolateral fibular head
  - -X = Viewer's LEFT (Anatomical Lateral): Lateral condyle, lateral O/C-shaped meniscus, LCL, fibular head & retracted patella/tendon frame
  - +X = Viewer's RIGHT (Anatomical Medial): Medial condyle, medial C-shaped meniscus & broad MCL ribbon
  - +Z = Anterior (Front): Wide sagittal-anterior cutaway with rounded organic beveled synovial capsule rims exposing the entire tibiofemoral joint

Exact 8 Named Meshes:
  1. Femur_Distal_Condyles        (origin [ 0.00,  0.68,  0.00]) - Seamless distal femur shaft, medial/lateral condyles, intercondylar notch & smooth oval cancellous cutaway
  2. Tibia_Plateau_Shaft          (origin [ 0.00, -0.78,  0.00]) - Smooth proximal tibial plateau, intercondylar eminence, oval shaft cutaway & posterolateral fibular head
  3. Articular_Cartilage_Caps     (origin [ 0.00,  0.00,  0.00]) - Unified translucent-sheen pale blue-ivory hyaline cartilage coating trochlea, condyles & tibial plateau
  4. Meniscus_C_Rings             (origin [ 0.00, -0.06,  0.00]) - Sculpted 3D wedge-profile medial C-shaped & lateral O/C-shaped fibrocartilage menisci
  5. Cruciate_Collateral_Ligaments(origin [ 0.00,  0.00,  0.00]) - Sculpted multi-bundle ACL & PCL criss-crossing in intercondylar notch + flush-seated MCL & LCL
  6. Synovial_Capsule_Cutaway     (origin [ 0.00,  0.00,  0.00]) - Anatomical form-fitting outer fibrous capsule & inner pink-coral synovium with continuous rounded beveled opening toward +Z
  7. Patella_Tendon_Ref           (origin [-1.00,  0.54,  0.18]) - Retracted lateral-superior patella (with hyaline facet) & flat ribbon quadriceps/patellar tendon frame leaving +Z open
  8. Urate_Crystal_Tophi          (origin [ 0.00,  0.00,  0.00]) - Sculpted needle-like chalky-white & pale-gold MSU crystal clusters along synovial & cartilage margins

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Femoral Condyle Center:       [ 0.00,  0.34,  0.08]
  - Tibial Plateau Center:        [ 0.00, -0.18,  0.10]
  - Medial Meniscus Rim:          [ 0.52, -0.06,  0.22]
  - Lateral Meniscus Rim:         [-0.50, -0.06,  0.22]
  - Cruciate Notch (ACL/PCL):     [ 0.00,  0.08,  0.06]
  - Synovial Margin / Effusion:   [ 0.72,  0.22,  0.18]
  - Urate Crystal Tophus Anchor:  [ 0.60,  0.10,  0.26]
  - Patella Retracted Reference:  [-1.00,  0.54,  0.18]
  - Synovial Fluid Lubrication Loop:
      [(-0.56, 0.24, 0.22), (-0.36, -0.02, 0.28), (0.00, -0.06, 0.24), (0.38, -0.02, 0.28), (0.58, 0.24, 0.22), (0.28, 0.56, 0.24), (-0.28, 0.56, 0.24)]
  - Load Transmission Vector (Medial):
      [( 0.38,  0.86, 0.14), ( 0.40,  0.38, 0.14), ( 0.42, -0.05, 0.14), ( 0.36, -0.44, 0.12), ( 0.24, -0.96, 0.08)]
  - Urate Precipitation Drift (Synovial -> Margin):
      [( 0.72,  0.48, 0.16), ( 0.66,  0.28, 0.24), ( 0.60,  0.10, 0.28), ( 0.48, -0.06, 0.32)]

5-Step Camera Presets (Three.js):
  - Step 01 (Cushioning Architecture: Cartilage & Meniscus): pos ( 0.14,  0.12, 5.45), target (-0.06,  0.04, 0.08)
  - Step 02 (Mechanical Overload & Meniscus Shear):          pos ( 0.92,  0.06, 3.65), target ( 0.26, -0.04, 0.14)
  - Step 03 (Serum Uric Acid >420 & MSU Crystal Rain):       pos ( 1.08,  0.28, 3.45), target ( 0.46,  0.12, 0.20)
  - Step 04 (Acute Synovitis Effusion & Rehab Shield):       pos (-0.52,  0.26, 4.35), target (-0.04,  0.08, 0.12)
  - Step 05 (Global Knee Atlas & ER Red Flags):              pos ( 0.04,  0.08, 6.25), target (-0.08,  0.02, 0.06)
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


def sample_curve(ctrl_pts: list, steps: int = 28) -> list[Vector]:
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


def add_elliptic_tube_to_bmesh(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii_n: list[float],
    radii_b: list[float],
    ring_steps: int = 16,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    init_up: Vector = Vector((0.0, 0.0, 1.0)),
    twist_total: float = 0.0,
    rib_amp: float = 0.0,
    rib_freq: float = 4.0,
):
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=init_up)
    rings = []
    n_pts = len(pts)
    for i, c in enumerate(pts):
        ft = i / max(1, n_pts - 1)
        rn = radii_n[i]
        rb = radii_b[i]
        tw = twist_total * ft
        ctw, stw = math.cos(tw), math.sin(tw)
        ni = normals[i] * ctw + binormals[i] * stw
        bi = -normals[i] * stw + binormals[i] * ctw
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * math.tau
            rib = 1.0 + rib_amp * math.sin(ang * rib_freq)
            p = c + (ni * math.cos(ang) * rn + bi * math.sin(ang) * rb) * rib
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(n_pts - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = mat_idx

    if cap_start:
        c0 = pts[0]
        t0 = tangents[0]
        r0 = 0.5 * (radii_n[0] + radii_b[0])
        tip = bm.verts.new(c0 - t0 * r0 * 0.42)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rings[0][jn], rings[0][j], tip)).material_index = mat_idx

    if cap_end:
        ce = pts[-1]
        te = tangents[-1]
        re = 0.5 * (radii_n[-1] + radii_b[-1])
        tip = bm.verts.new(ce + te * re * 0.42)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rings[-1][j], rings[-1][jn], tip)).material_index = mat_idx


def add_ellipsoid_to_bmesh(
    bm: bmesh.types.BMesh,
    center: Vector,
    rx: float,
    ry: float,
    rz: float,
    u_steps: int = 22,
    v_steps: int = 16,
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
# Shared Anatomical Origins (Blender XYZ == Three.js XYZ)
# =============================================================================

FEMUR_ORIGIN = Vector((0.0, 0.68, 0.0))
TIBIA_ORIGIN = Vector((0.0, -0.78, 0.0))
MENISCUS_ORIGIN = Vector((0.0, -0.06, 0.0))
PATELLA_ORIGIN = Vector((-1.00, 0.54, 0.18))


# =============================================================================
# Helper: Smooth Oval-Window Cortical Bone Shaft (ZERO stair-stepping!)
# =============================================================================

def eval_oval_cut_recess(y: float, ang: float, y_center: float, y_half: float, ang_half: float) -> float:
    """
    Returns smooth recess depth fraction in [0, 1] for an elliptical anterior (+Z, ang=pi/2)
    cortical cutaway window. Because it uses a radial elliptic distance + smooth vertex colors,
    there is ZERO jagged quad stair-stepping!
    """
    d_ang = math.atan2(math.sin(ang - 0.5 * math.pi), math.cos(ang - 0.5 * math.pi))
    dy = (y - y_center) / max(y_half, 1e-4)
    da = d_ang / max(ang_half, 1e-4)
    # Super-ellipse (rounded capsule oval, power 2.4) for museum-grade anatomical window silhouette
    r_oval = ((abs(dy) ** 2.4) + (abs(da) ** 2.4)) ** (1.0 / 2.4)
    return 1.0 - smoothstep(0.66, 1.05, r_oval)


def add_smooth_cutaway_bone_shaft(
    bm: bmesh.types.BMesh,
    y_levels: list[float],
    profile_fn,
    oval_spec: tuple[float, float, float],  # (y_center, y_half, ang_half)
    origin_offset: Vector,
    u_steps: int = 56,
    mat_cortical: int = 0,
    mat_end_rim: int = 1,
    mat_end_marrow: int = 2,
    cap_top: bool = True,
    cap_bottom: bool = True,
):
    """
    Builds a single smooth continuous bone shaft with an organic rounded-oval recessed
    anterior cortical window. Uses mat_cortical (0) with smooth per-vertex color transition
    from ivory cortical -> cream bevel rim -> honey-tan spongy cancellous trabeculae
    so the oval border is 100% razor-smooth with ZERO jagged quad-grid edges!
    """
    yc, yh, ah = oval_spec
    rings = []
    for y in y_levels:
        ring = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            x, z = profile_fn(y, ang)
            recess = eval_oval_cut_recess(y, ang, yc, yh, ah)
            if recess > 0.001:
                trab = 0.006 * math.sin(y * 34.0 + ang * 13.0) * math.cos(y * 24.0 - ang * 9.0)
                depth = 0.135 * recess
                z_new = z - depth + trab * smoothstep(0.55, 0.92, recess)
                x_new = x * (1.0 - 0.03 * recess)
                p = Vector((x_new, y, z_new)) - origin_offset
            else:
                p = Vector((x, y, z)) - origin_offset
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iy in range(len(rings) - 1):
        rA, rB = rings[iy], rings[iy + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rB[iu], rB[iun], rA[iun])).material_index = mat_cortical

    # Clean beveled anatomical cut-end caps (top of femur shaft / bottom of tibia shaft)
    if cap_top:
        y_top = y_levels[-1]
        r_top = rings[-1]
        inner_r = []
        core_r = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            x, z = profile_fn(y_top, ang)
            inner_r.append(bm.verts.new(Vector((x * 0.72, y_top + 0.016, z * 0.72)) - origin_offset))
            core_r.append(bm.verts.new(Vector((x * 0.46, y_top - 0.012, z * 0.46)) - origin_offset))
        c_top = bm.verts.new(Vector((0.0, y_top - 0.020, 0.0)) - origin_offset)
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((r_top[iu], inner_r[iu], inner_r[iun], r_top[iun])).material_index = mat_end_rim
            bm.faces.new((inner_r[iu], core_r[iu], core_r[iun], inner_r[iun])).material_index = mat_end_marrow
            bm.faces.new((core_r[iu], c_top, core_r[iun])).material_index = mat_end_marrow

    if cap_bottom:
        y_bot = y_levels[0]
        r_bot = rings[0]
        inner_r = []
        core_r = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            x, z = profile_fn(y_bot, ang)
            inner_r.append(bm.verts.new(Vector((x * 0.72, y_bot - 0.016, z * 0.72)) - origin_offset))
            core_r.append(bm.verts.new(Vector((x * 0.46, y_bot + 0.012, z * 0.46)) - origin_offset))
        c_bot = bm.verts.new(Vector((0.0, y_bot + 0.020, 0.0)) - origin_offset)
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((r_bot[iun], inner_r[iun], inner_r[iu], r_bot[iu])).material_index = mat_end_rim
            bm.faces.new((inner_r[iun], core_r[iun], core_r[iu], inner_r[iu])).material_index = mat_end_marrow
            bm.faces.new((core_r[iun], c_bot, core_r[iu])).material_index = mat_end_marrow

    return rings


# =============================================================================
# 1. Femur_Distal_Condyles (Seamless Shaft -> Metaphysis -> Condyles)
# =============================================================================

FEMUR_OVAL_SPEC = (1.30, 0.30, 0.32 * math.pi)


def femur_profile(y: float, ang: float) -> tuple[float, float]:
    """Smooth continuous cross-section of distal femur from shaft (1.76) down into condylar flare (0.48)."""
    flare = smoothstep(1.22, 0.48, y)
    rx = lerp(0.275, 0.695, flare ** 1.32)
    rz = lerp(0.265, 0.415, flare ** 1.22)

    ca, sa = math.cos(ang), math.sin(ang)
    # Smooth anterior trochlear sulcus dipping softly in center as we approach y=0.50
    trochlea_indent = 0.075 * flare * max(0.0, sa) ** 3 * math.exp(-((ca / 0.42) ** 2))
    # Posterior intercondylar recess beginning smoothly below y=0.76
    post_notch = 0.14 * smoothstep(0.76, 0.46, y) * max(0.0, -sa) ** 3 * math.exp(-((ca / 0.45) ** 2))
    # Gentle epicondylar swell on medial (+X) & lateral (-X) flanks
    epi_bump = 0.048 * math.exp(-((y - 0.54) / 0.18) ** 2) * (abs(ca) ** 4)
    x_shift = lerp(0.0, -0.03, smoothstep(0.68, 1.76, y))

    x = x_shift + (rx + epi_bump) * ca
    z = (rz - trochlea_indent - post_notch) * sa - 0.035 * flare
    return (x, z)


def build_femur_distal_condyles(mat_cortical, mat_cut_rim, mat_cancellous):
    bm = bmesh.new()

    # A. Distal femoral shaft + flaring metaphysis (y = 0.48 .. 1.76) with smooth oval cancellous cutaway
    y_levels = [lerp(0.48, 1.76, i / 46) for i in range(47)]
    rings = add_smooth_cutaway_bone_shaft(
        bm,
        y_levels=y_levels,
        profile_fn=femur_profile,
        oval_spec=FEMUR_OVAL_SPEC,
        origin_offset=FEMUR_ORIGIN,
        u_steps=56,
        mat_cortical=0,
        mat_end_rim=1,
        mat_end_marrow=2,
        cap_top=True,
        cap_bottom=False,
    )

    # Smoothly roll the inferior metaphysis rim (y=0.48) inward into the condylar saddle & intercondylar roof
    # (NO flat shelf or sharp crease!)
    u_steps = 56
    prev_ring = rings[0]
    for s, dy, z_pull in ((0.88, -0.055, -0.015), (0.64, -0.105, -0.035), (0.34, -0.125, -0.055)):
        nxt = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            x, z = femur_profile(0.48, ang)
            nxt.append(bm.verts.new(Vector((x * s, 0.48 + dy, z * s + z_pull)) - FEMUR_ORIGIN))
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((prev_ring[iun], nxt[iun], nxt[iu], prev_ring[iu])).material_index = 0
        prev_ring = nxt

    roof_mid = bm.verts.new(Vector((0.0, 0.35, -0.06)) - FEMUR_ORIGIN)
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((prev_ring[iun], roof_mid, prev_ring[iu])).material_index = 0

    # B. Sculpted Medial (+X) & Lateral (-X) Condyles rising smoothly up into the metaphysis (overlapping seamlessly up to y=0.68)
    def condyle_deform(side_sign: float):
        def _def(p: Vector, theta: float, phi: float) -> Vector:
            inward = -side_sign * p.x
            if inward > 0.0:
                p.x += side_sign * inward * 0.24
            if p.z < 0.0:
                p.y += (-p.z) * 0.14
                p.z *= 1.16
            if p.y < -0.18:
                p.y = -0.18 + (p.y + 0.18) * 0.72
            return p
        return _def

    # Medial condyle (+X)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.39, 0.39, -0.02)) - FEMUR_ORIGIN,
        rx=0.305,
        ry=0.335,
        rz=0.385,
        u_steps=30,
        v_steps=22,
        mat_idx=0,
        deform_fn=condyle_deform(+1.0),
    )
    # Lateral condyle (-X)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((-0.39, 0.40, -0.02)) - FEMUR_ORIGIN,
        rx=0.295,
        ry=0.325,
        rz=0.380,
        u_steps=30,
        v_steps=22,
        mat_idx=0,
        deform_fn=condyle_deform(-1.0),
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Femur_Distal_Condyles")
    bm.to_mesh(mesh)
    bm.free()

    yc, yh, ah = FEMUR_OVAL_SPEC

    def femur_vcol(co, nrm, mi):
        world_p = co + FEMUR_ORIGIN
        if mi == 0:
            # Smoothly blend cortical ivory -> bright cream bevel -> warm honey cancellous inside oval window
            ang = math.atan2(world_p.z + 0.03, world_p.x)
            recess = eval_oval_cut_recess(world_p.y, ang, yc, yh, ah)
            # Base ivory cortical bone
            v = lerp(0.92, 1.0, smoothstep(0.25, 1.65, world_p.y))
            grain = 0.02 * math.sin(world_p.y * 18.0 + world_p.x * 10.0)
            c_cort = (clamp(v + grain, 0.85, 1.0), clamp(v * 0.96 + grain, 0.81, 0.98), clamp(v * 0.90, 0.75, 0.94))
            if recess > 0.01 and world_p.z > 0.0:
                # Warm spongy trabecular cancellous bone (NO dark red/black stains!)
                trab = 0.06 * math.sin(world_p.y * 42.0 + world_p.x * 38.0) * math.cos(world_p.z * 32.0 - world_p.y * 28.0)
                c_marrow = (clamp(0.84 + trab, 0.72, 0.94), clamp(0.62 + trab * 0.75, 0.50, 0.72), clamp(0.45 + trab * 0.55, 0.36, 0.56))
                c_bevel = (1.0, 0.98, 0.92)
                if recess < 0.45:
                    t = smoothstep(0.05, 0.45, recess)
                    return (lerp(c_cort[0], c_bevel[0], t), lerp(c_cort[1], c_bevel[1], t), lerp(c_cort[2], c_bevel[2], t))
                else:
                    t = smoothstep(0.45, 0.78, recess)
                    return (lerp(c_bevel[0], c_marrow[0], t), lerp(c_bevel[1], c_marrow[1], t), lerp(c_bevel[2], c_marrow[2], t))
            return c_cort
        elif mi == 1:
            return (0.99, 0.96, 0.90)
        else:
            trab = 0.06 * math.sin(world_p.y * 42.0 + world_p.x * 36.0)
            return (clamp(0.86 + trab, 0.74, 0.96), clamp(0.65 + trab * 0.7, 0.54, 0.76), clamp(0.49 + trab * 0.5, 0.39, 0.60))

    apply_vertex_color_fn(mesh, femur_vcol)
    obj = bpy.data.objects.new("Femur_Distal_Condyles", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = FEMUR_ORIGIN
    obj.data.materials.append(mat_cortical)
    obj.data.materials.append(mat_cut_rim)
    obj.data.materials.append(mat_cancellous)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Tibia_Plateau_Shaft (+ Posterolateral Fibular Head Landmark)
# =============================================================================

TIBIA_OVAL_SPEC = (-1.28, 0.30, 0.32 * math.pi)


def tibia_profile(y: float, ang: float) -> tuple[float, float]:
    """Smooth proximal tibial shaft flaring organically into rounded tibial plateau."""
    flare = smoothstep(-0.90, -0.22, y)
    # Slightly round off the top plateau edge (-0.25 -> -0.20) so there is zero sharp shelf shadow
    top_roll = 1.0 - 0.045 * smoothstep(-0.26, -0.20, y)
    rx = lerp(0.245, 0.72, flare ** 1.28) * top_roll
    rz = lerp(0.255, 0.425, flare ** 1.20) * top_roll

    ca, sa = math.cos(ang), math.sin(ang)
    tuberosity = 0.082 * math.exp(-((y + 0.66) / 0.18) ** 2) * max(0.0, sa) ** 3 * math.exp(-((ca / 0.45) ** 2))
    shin_crest = 0.030 * (1.0 - flare) * max(0.0, sa) ** 4
    post_groove = 0.045 * flare * max(0.0, -sa) ** 3 * math.exp(-((ca / 0.42) ** 2))

    x = rx * ca
    z = (rz + tuberosity + shin_crest - post_groove) * sa - 0.045 * flare
    return (x, z)


def build_tibia_plateau_shaft(mat_cortical, mat_cut_rim, mat_cancellous):
    bm = bmesh.new()

    y_levels = [lerp(-1.76, -0.20, i / 46) for i in range(47)]
    rings = add_smooth_cutaway_bone_shaft(
        bm,
        y_levels=y_levels,
        profile_fn=tibia_profile,
        oval_spec=TIBIA_OVAL_SPEC,
        origin_offset=TIBIA_ORIGIN,
        u_steps=56,
        mat_cortical=0,
        mat_end_rim=1,
        mat_end_marrow=2,
        cap_top=False,
        cap_bottom=True,
    )

    # Smoothly rounded tibial plateau top stitched directly to rings[-1] (ZERO gap / ZERO dark hairline!)
    u_steps = 56
    y_rim = -0.20
    rad_fracs = [0.95, 0.84, 0.64, 0.42, 0.20]
    prev_ring = rings[-1]
    for s in rad_fracs:
        ring = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            xo, zo = tibia_profile(y_rim, ang)
            x = xo * s
            z = zo * s
            # Gentle rounded rim rise then slight concave glenoid beds + central tibial spine
            lip = 0.020 * math.exp(-((s - 0.90) / 0.12) ** 2)
            dish_m = -0.026 * math.exp(-(((x - 0.38) / 0.24) ** 2 + ((z + 0.04) / 0.24) ** 2))
            dish_l = -0.024 * math.exp(-(((x + 0.38) / 0.22) ** 2 + ((z + 0.04) / 0.22) ** 2))
            spine = 0.062 * math.exp(-((x / 0.13) ** 2 + ((z + 0.04) / 0.14) ** 2))
            y_val = y_rim + lip + dish_m + dish_l + spine
            ring.append(bm.verts.new(Vector((x, y_val, z)) - TIBIA_ORIGIN))
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((prev_ring[iu], ring[iu], ring[iun], prev_ring[iun])).material_index = 0
        prev_ring = ring

    c_spine = bm.verts.new(Vector((0.0, y_rim + 0.066, -0.04)) - TIBIA_ORIGIN)
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((prev_ring[iu], c_spine, prev_ring[iun])).material_index = 0

    # Posterolateral Fibular Head & Proximal Shaft (anchors LCL cleanly on viewer-left -X)
    fib_pts = sample_curve([
        (-0.73, -0.46, -0.22),
        (-0.70, -0.78, -0.22),
        (-0.62, -1.24, -0.20),
        (-0.56, -1.72, -0.18),
    ], steps=22)
    fib_pts_local = [p - TIBIA_ORIGIN for p in fib_pts]
    fib_rn = [lerp(0.140, 0.086, smoothstep(0.0, 0.35, i / 22)) for i in range(23)]
    fib_rb = [lerp(0.130, 0.080, smoothstep(0.0, 0.35, i / 22)) for i in range(23)]
    add_elliptic_tube_to_bmesh(bm, fib_pts_local, fib_rn, fib_rb, ring_steps=16, mat_idx=0)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((-0.73, -0.46, -0.22)) - TIBIA_ORIGIN,
        rx=0.155,
        ry=0.165,
        rz=0.145,
        u_steps=18,
        v_steps=12,
        mat_idx=0,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Tibia_Plateau_Shaft")
    bm.to_mesh(mesh)
    bm.free()

    yc, yh, ah = TIBIA_OVAL_SPEC

    def tibia_vcol(co, nrm, mi):
        world_p = co + TIBIA_ORIGIN
        if mi == 0:
            ang = math.atan2(world_p.z + 0.03, world_p.x)
            recess = eval_oval_cut_recess(world_p.y, ang, yc, yh, ah)
            v = lerp(0.92, 1.0, smoothstep(-1.75, -0.22, world_p.y))
            grain = 0.02 * math.sin(world_p.y * 18.0 - world_p.x * 10.0)
            c_cort = (clamp(v + grain, 0.85, 1.0), clamp(v * 0.96 + grain, 0.81, 0.98), clamp(v * 0.90, 0.75, 0.94))
            if recess > 0.01 and world_p.z > 0.0:
                trab = 0.06 * math.sin(world_p.y * 42.0 - world_p.x * 36.0) * math.cos(world_p.z * 32.0 + world_p.y * 28.0)
                c_marrow = (clamp(0.84 + trab, 0.72, 0.94), clamp(0.62 + trab * 0.75, 0.50, 0.72), clamp(0.45 + trab * 0.55, 0.36, 0.56))
                c_bevel = (1.0, 0.98, 0.92)
                if recess < 0.45:
                    t = smoothstep(0.05, 0.45, recess)
                    return (lerp(c_cort[0], c_bevel[0], t), lerp(c_cort[1], c_bevel[1], t), lerp(c_cort[2], c_bevel[2], t))
                else:
                    t = smoothstep(0.45, 0.78, recess)
                    return (lerp(c_bevel[0], c_marrow[0], t), lerp(c_bevel[1], c_marrow[1], t), lerp(c_bevel[2], c_marrow[2], t))
            return c_cort
        elif mi == 1:
            return (0.99, 0.96, 0.90)
        else:
            trab = 0.06 * math.sin(world_p.y * 42.0 - world_p.x * 34.0)
            return (clamp(0.86 + trab, 0.74, 0.96), clamp(0.65 + trab * 0.7, 0.54, 0.76), clamp(0.49 + trab * 0.5, 0.39, 0.60))

    apply_vertex_color_fn(mesh, tibia_vcol)
    obj = bpy.data.objects.new("Tibia_Plateau_Shaft", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = TIBIA_ORIGIN
    obj.data.materials.append(mat_cortical)
    obj.data.materials.append(mat_cut_rim)
    obj.data.materials.append(mat_cancellous)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Articular_Cartilage_Caps (Smooth Pale Blue-Ivory Hyaline Cartilage)
# =============================================================================

def add_condyle_cartilage_cap(bm: bmesh.types.BMesh, side_sign: float, center: Vector, rx: float, ry: float, rz: float):
    """
    Thick sculpted 3D hyaline cartilage shell coating inferior, anterior-trochlear,
    and posterior weight-bearing surfaces of a femoral condyle (seamless organic taper).
    """
    u_steps = 30
    v_steps = 18
    outer_rows = []
    inner_rows = []
    thick = 0.042

    def shape_pt(theta: float, phi: float, pad: float) -> Vector:
        sp = math.sin(phi)
        cp = math.cos(phi)
        p = Vector((
            (rx + pad) * sp * math.cos(theta),
            (ry + pad) * cp,
            (rz + pad) * sp * math.sin(theta),
        ))
        inward = -side_sign * p.x
        if inward > 0.0:
            p.x += side_sign * inward * 0.24
        if p.z < 0.0:
            p.y += (-p.z) * 0.14
            p.z *= 1.16
        if p.y < -0.18:
            p.y = -0.18 + (p.y + 0.18) * 0.72
        return center + p

    for iv in range(v_steps + 1):
        fv = iv / v_steps
        # Reach slightly higher on the anterior (+Z) face for patellofemoral trochlear sweep!
        o_row = []
        i_row = []
        for iu in range(u_steps):
            theta = (iu / u_steps) * math.tau
            front_lift = 0.13 * math.pi * max(0.0, math.sin(theta)) ** 2
            phi_start = 0.48 * math.pi - front_lift
            phi = lerp(phi_start, 0.96 * math.pi, fv)
            edge_t = smoothstep(0.0, 0.26, fv)
            p_out = shape_pt(theta, phi, 0.010 + thick * edge_t)
            p_in = shape_pt(theta, phi, 0.002)
            o_row.append(bm.verts.new(p_out))
            i_row.append(bm.verts.new(p_in))
        outer_rows.append(o_row)
        inner_rows.append(i_row)

    for iv in range(v_steps):
        oA, oB = outer_rows[iv], outer_rows[iv + 1]
        iA, iB = inner_rows[iv], inner_rows[iv + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((oA[iu], oA[iun], oB[iun], oB[iu])).material_index = 0
            bm.faces.new((iA[iun], iA[iu], iB[iu], iB[iun])).material_index = 0

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((outer_rows[0][iun], outer_rows[0][iu], inner_rows[0][iu], inner_rows[0][iun])).material_index = 0

    v_bot_out = bm.verts.new(shape_pt(0.0, math.pi, 0.010 + thick))
    v_bot_in = bm.verts.new(shape_pt(0.0, math.pi, 0.002))
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((outer_rows[-1][iu], outer_rows[-1][iun], v_bot_out)).material_index = 0
        bm.faces.new((inner_rows[-1][iun], inner_rows[-1][iu], v_bot_in)).material_index = 0


def add_tibial_cartilage_pad(bm: bmesh.types.BMesh, center_x: float, rx: float, rz: float):
    """Smooth ovoid 3D hyaline cartilage pad resting cleanly atop medial/lateral tibial plateau."""
    u_steps = 30
    rings_spec = [
        (1.00, -0.194),
        (0.98, -0.162),
        (0.84, -0.146),
        (0.55, -0.154),
        (0.25, -0.160),
    ]
    top_rings = []
    for s, yv in rings_spec:
        ring = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau
            x = center_x + rx * s * math.cos(ang)
            z = -0.04 + rz * s * math.sin(ang)
            ring.append(bm.verts.new(Vector((x, yv, z))))
        top_rings.append(ring)

    for ir in range(len(top_rings) - 1):
        rA, rB = top_rings[ir], top_rings[ir + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rB[iu], rB[iun], rA[iun])).material_index = 0

    c_top = bm.verts.new(Vector((center_x, -0.162, -0.04)))
    c_bot = bm.verts.new(Vector((center_x, -0.198, -0.04)))
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((top_rings[-1][iu], c_top, top_rings[-1][iun])).material_index = 0
        bm.faces.new((top_rings[0][iun], c_bot, top_rings[0][iu])).material_index = 0


def build_articular_cartilage_caps(mat_cartilage):
    bm = bmesh.new()

    # Femoral Medial (+X) & Lateral (-X) hyaline cartilage shells with natural anterior trochlear sweep
    add_condyle_cartilage_cap(bm, +1.0, Vector((0.39, 0.39, -0.02)), 0.305, 0.335, 0.385)
    add_condyle_cartilage_cap(bm, -1.0, Vector((-0.39, 0.40, -0.02)), 0.295, 0.325, 0.380)

    # Smooth butterfly trochlear hyaline saddle gently linking the medial & lateral anterior cartilage
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.0, 0.50, 0.23)),
        rx=0.36,
        ry=0.145,
        rz=0.145,
        u_steps=26,
        v_steps=16,
        mat_idx=0,
        deform_fn=lambda p, th, ph: Vector((
            p.x,
            p.y + 0.03 * (abs(p.x) / 0.36) ** 2,
            p.z - 0.055 * math.exp(-((p.x / 0.14) ** 2)) * max(0.0, p.z / 0.145),
        )),
    )

    # Tibial plateau medial & lateral hyaline pads
    add_tibial_cartilage_pad(bm, +0.39, rx=0.285, rz=0.31)
    add_tibial_cartilage_pad(bm, -0.39, rx=0.270, rz=0.295)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Articular_Cartilage_Caps")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Articular_Cartilage_Caps", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cartilage)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Meniscus_C_Rings (Sculpted 3D Wedge-Profile Medial C & Lateral O/C Menisci)
# =============================================================================

def add_wedge_meniscus(
    bm: bmesh.types.BMesh,
    center: Vector,
    rx_mid: float,
    rz_mid: float,
    ang_start: float,
    ang_end: float,
    width: float,
    outer_height: float,
    inner_height: float,
    arc_steps: int = 38,
    mat_idx: int = 0,
):
    prof_base = [
        ( 0.50,  0.00),
        ( 0.56,  0.28),
        ( 0.54,  0.74),
        ( 0.42,  1.00),
        ( 0.14,  0.66),
        (-0.18,  0.34),
        (-0.46,  0.16),
        (-0.50,  0.05),
        (-0.22, -0.02),
        ( 0.20, -0.02),
    ]
    n_p = len(prof_base)
    rings = []

    for i in range(arc_steps + 1):
        ft = i / arc_steps
        ang = lerp(ang_start, ang_end, ft)
        ca, sa = math.cos(ang), math.sin(ang)

        horn_taper = smoothstep(0.0, 0.16, ft) * (1.0 - smoothstep(0.84, 1.0, ft))
        w_loc = width * lerp(0.42, 1.0, horn_taper)
        h_loc = outer_height * lerp(0.48, 1.0, horn_taper)

        mx = center.x + rx_mid * ca
        mz = center.z + rz_mid * sa
        rad_dir = Vector((ca / max(rx_mid, 1e-4), 0.0, sa / max(rz_mid, 1e-4))).normalized()

        ring = []
        for u_rad, v_h in prof_base:
            r_off = u_rad * w_loc
            y_off = v_h * h_loc
            if u_rad < -0.35:
                y_off = min(y_off, inner_height)
            p = Vector((mx, center.y + y_off, mz)) + rad_dir * r_off - MENISCUS_ORIGIN
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(arc_steps):
        rA, rB = rings[i], rings[i + 1]
        for j in range(n_p):
            jn = (j + 1) % n_p
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = mat_idx

    for end_idx, flip in ((0, True), (arc_steps, False)):
        rE = rings[end_idx]
        c_end = sum((v.co for v in rE), Vector()) / len(rE)
        ang = ang_start if end_idx == 0 else ang_end
        tang = Vector((-math.sin(ang), -0.08, math.cos(ang))).normalized()
        tip = bm.verts.new(c_end + (tang * (-0.045) if flip else tang * 0.045))
        for j in range(n_p):
            jn = (j + 1) % n_p
            if flip:
                bm.faces.new((rE[jn], rE[j], tip)).material_index = mat_idx
            else:
                bm.faces.new((rE[j], rE[jn], tip)).material_index = mat_idx


def build_meniscus_c_rings(mat_meniscus):
    bm = bmesh.new()

    add_wedge_meniscus(
        bm,
        center=Vector((0.39, -0.142, -0.03)),
        rx_mid=0.225,
        rz_mid=0.255,
        ang_start=-0.66 * math.pi,
        ang_end=0.66 * math.pi,
        width=0.165,
        outer_height=0.128,
        inner_height=0.025,
        arc_steps=38,
        mat_idx=0,
    )

    add_wedge_meniscus(
        bm,
        center=Vector((-0.39, -0.142, -0.03)),
        rx_mid=0.205,
        rz_mid=0.235,
        ang_start=0.28 * math.pi,
        ang_end=1.72 * math.pi,
        width=0.165,
        outer_height=0.125,
        inner_height=0.025,
        arc_steps=38,
        mat_idx=0,
    )

    trans_pts = sample_curve([
        ( 0.28, -0.112, 0.21),
        ( 0.00, -0.118, 0.25),
        (-0.27, -0.112, 0.21),
    ], steps=14)
    trans_local = [p - MENISCUS_ORIGIN for p in trans_pts]
    add_elliptic_tube_to_bmesh(
        bm,
        trans_local,
        [0.022] * len(trans_local),
        [0.017] * len(trans_local),
        ring_steps=10,
        mat_idx=0,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Meniscus_C_Rings")
    bm.to_mesh(mesh)
    bm.free()

    def meniscus_vcol(co, nrm, mi):
        dist_from_center = min(
            (Vector((co.x - 0.39, 0.0, co.z + 0.03))).length,
            (Vector((co.x + 0.39, 0.0, co.z + 0.03))).length,
        )
        rim = smoothstep(0.16, 0.34, dist_from_center)
        return (lerp(0.98, 0.95, rim), lerp(0.96, 0.87, rim), lerp(0.91, 0.80, rim))

    apply_vertex_color_fn(mesh, meniscus_vcol)
    obj = bpy.data.objects.new("Meniscus_C_Rings", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = MENISCUS_ORIGIN
    obj.data.materials.append(mat_meniscus)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Cruciate_Collateral_Ligaments (ACL, PCL, Flush-Seated MCL, LCL)
# =============================================================================

def build_cruciate_collateral_ligaments(mat_cruciate, mat_collateral):
    bm = bmesh.new()

    # 1. ACL (Anterior Cruciate Ligament)
    acl_pts = sample_curve([
        ( 0.05, -0.16,  0.14),
        ( 0.00,  0.02,  0.07),
        (-0.08,  0.20, -0.02),
        (-0.17,  0.34, -0.10),
    ], steps=24)
    acl_rn = [lerp(0.054, 0.044, math.sin(i / 24 * math.pi)) for i in range(25)]
    acl_rb = [lerp(0.038, 0.034, math.sin(i / 24 * math.pi)) for i in range(25)]
    add_elliptic_tube_to_bmesh(
        bm, acl_pts, acl_rn, acl_rb, ring_steps=16, mat_idx=0, twist_total=0.85, rib_amp=0.07, rib_freq=5.0
    )

    # 2. PCL (Posterior Cruciate Ligament)
    pcl_pts = sample_curve([
        (-0.04, -0.18, -0.22),
        ( 0.02,  0.00, -0.16),
        ( 0.10,  0.18, -0.08),
        ( 0.18,  0.32,  0.00),
    ], steps=24)
    pcl_rn = [lerp(0.062, 0.050, math.sin(i / 24 * math.pi)) for i in range(25)]
    pcl_rb = [lerp(0.042, 0.036, math.sin(i / 24 * math.pi)) for i in range(25)]
    add_elliptic_tube_to_bmesh(
        bm, pcl_pts, pcl_rn, pcl_rb, ring_steps=16, mat_idx=0, twist_total=-0.65, rib_amp=0.06, rib_freq=5.0
    )

    # 3. MCL (Medial Collateral Ligament): flush-hugging ribbon from medial epicondyle down into medial tibial shaft!
    # Check tibia_profile x at y=-0.22 (~0.70), y=-0.45 (~0.51), y=-0.68 (~0.32), y=-0.86 (~0.25) -> 100% flush seated!
    mcl_pts = sample_curve([
        ( 0.63,  0.48, -0.04),
        ( 0.72,  0.16, -0.03),
        ( 0.71, -0.14, -0.03),
        ( 0.51, -0.44, -0.02),
        ( 0.24, -0.72,  0.00),
    ], steps=28)
    mcl_rn = [lerp(0.112, 0.076, abs(i / 28 - 0.42) * 1.4) for i in range(29)]
    mcl_rb = [0.028] * 29
    add_elliptic_tube_to_bmesh(
        bm, mcl_pts, mcl_rn, mcl_rb, ring_steps=16, mat_idx=1, init_up=Vector((0.0, 0.0, 1.0)), rib_amp=0.04, rib_freq=6.0
    )

    # 4. LCL (Lateral Collateral Ligament): from lateral femoral epicondyle cleanly into posterolateral fibular head!
    lcl_pts = sample_curve([
        (-0.64,  0.50, -0.10),
        (-0.74,  0.18, -0.14),
        (-0.75, -0.14, -0.18),
        (-0.73, -0.44, -0.22),
    ], steps=24)
    lcl_rn = [0.045] * 25
    lcl_rb = [0.034] * 25
    add_elliptic_tube_to_bmesh(
        bm, lcl_pts, lcl_rn, lcl_rb, ring_steps=14, mat_idx=1, init_up=Vector((0.0, 0.0, 1.0)), rib_amp=0.06, rib_freq=5.0
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Cruciate_Collateral_Ligaments")
    bm.to_mesh(mesh)
    bm.free()

    def lig_vcol(co, nrm, mi):
        fib = 0.055 * math.sin(co.x * 46.0 + co.z * 38.0)
        if mi == 0:
            return (clamp(0.97 + fib, 0.86, 1.0), clamp(0.93 + fib, 0.82, 0.98), clamp(0.84 + fib, 0.72, 0.92))
        else:
            return (clamp(0.95 + fib, 0.85, 1.0), clamp(0.92 + fib, 0.82, 0.98), clamp(0.86 + fib, 0.76, 0.94))

    apply_vertex_color_fn(mesh, lig_vcol)
    obj = bpy.data.objects.new("Cruciate_Collateral_Ligaments", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cruciate)
    obj.data.materials.append(mat_collateral)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Synovial_Capsule_Cutaway (Form-Fitting Capsule + Continuous Beveled Rim!)
# =============================================================================

def build_synovial_capsule_cutaway(mat_fibrous, mat_synovium, mat_bevel_rim):
    bm = bmesh.new()

    # Anatomical form-fitting joint capsule wrapping femur metaphysis (y=+0.86) around posterior & flanks
    # down to tibial plateau attachment (y=-0.32), cleanly opened toward +Z with a rounded organic arch!
    # Notice: instead of a rigid rectangle with sharp corner pinches, we round the open angle smoothly at top & bottom
    # AND cap the entire cutaway boundary with a smooth continuous rounded rim — ZERO dark miter artifacts!
    ny = 38
    nu = 40

    outer_rows = []
    inner_rows = []
    z_center = -0.07
    wall_t = 0.054

    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(-0.32, 0.86, fy)

        # Single smooth C2-continuous organic envelope (zero horizontal creases in side profile!)
        bell = math.sin(fy * math.pi)
        bulge = bell ** 0.75
        rx_out = lerp(0.64, 0.90, bulge) + 0.03 * (1.0 - fy)
        rz_out = lerp(0.41, 0.60, bulge) + 0.02 * (1.0 - fy)

        # Smooth arch opening facing +Z: wide open across joint center, softly curving inward at top & bottom
        arch_pinch = 0.14 * math.pi * ((1.0 - bell) ** 1.8)
        ang_start = 0.94 * math.pi + arch_pinch
        ang_end = 2.06 * math.pi - arch_pinch

        o_row = []
        i_row = []
        for iu in range(nu + 1):
            fu = iu / nu
            ang = lerp(ang_start, ang_end, fu)
            ca, sa = math.cos(ang), math.sin(ang)

            fold = 0.012 * math.sin(fu * 10.0 * math.pi) * math.sin(fy * 5.0 * math.pi) * bell
            po = Vector((rx_out * ca, y, z_center + rz_out * sa))
            pi = Vector(((rx_out - wall_t + fold) * ca, y, z_center + (rz_out - wall_t + fold) * sa))
            o_row.append(bm.verts.new(po))
            i_row.append(bm.verts.new(pi))
        outer_rows.append(o_row)
        inner_rows.append(i_row)

    # Outer fibrous shell (mat 0) & inner pink-coral synovial lining (mat 1)
    for iy in range(ny):
        oA, oB = outer_rows[iy], outer_rows[iy + 1]
        iA, iB = inner_rows[iy], inner_rows[iy + 1]
        for iu in range(nu):
            bm.faces.new((oA[iu], oA[iu + 1], oB[iu + 1], oB[iu])).material_index = 0
            bm.faces.new((iA[iu + 1], iA[iu], iB[iu], iB[iu + 1])).material_index = 1

    # Build ONE continuous closed boundary loop around the entire cutaway perimeter
    # (lateral rim up -> top rim across -> medial rim down -> bottom rim across)
    # so corners smoothly share vertices with ZERO pinch/miter black triangles!
    outer_loop = []
    inner_loop = []
    # 1. Lateral anterior edge (iu=0, iy: 0 -> ny-1)
    for iy in range(ny):
        outer_loop.append(outer_rows[iy][0])
        inner_loop.append(inner_rows[iy][0])
    # 2. Top superior edge (iy=ny, iu: 0 -> nu-1)
    for iu in range(nu):
        outer_loop.append(outer_rows[ny][iu])
        inner_loop.append(inner_rows[ny][iu])
    # 3. Medial anterior edge (iu=nu, iy: ny -> 1)
    for iy in range(ny, 0, -1):
        outer_loop.append(outer_rows[iy][nu])
        inner_loop.append(inner_rows[iy][nu])
    # 4. Bottom inferior edge (iy=0, iu: nu -> 1)
    for iu in range(nu, 0, -1):
        outer_loop.append(outer_rows[0][iu])
        inner_loop.append(inner_rows[0][iu])

    n_loop = len(outer_loop)
    # Compute smooth rounded mid-bevel ring pushed gently outward perpendicular to the rim
    mid_loop = []
    for k in range(n_loop):
        po = outer_loop[k].co
        pi = inner_loop[k].co
        p_prev = 0.5 * (outer_loop[(k - 1) % n_loop].co + inner_loop[(k - 1) % n_loop].co)
        p_next = 0.5 * (outer_loop[(k + 1) % n_loop].co + inner_loop[(k + 1) % n_loop].co)
        tang = (p_next - p_prev).normalized()
        wall_vec = (po - pi).normalized()
        push = wall_vec.cross(tang).normalized()
        mid_loop.append(bm.verts.new(0.5 * (po + pi) + push * 0.022))

    for k in range(n_loop):
        kn = (k + 1) % n_loop
        bm.faces.new((outer_loop[kn], outer_loop[k], mid_loop[k], mid_loop[kn])).material_index = 2
        bm.faces.new((mid_loop[kn], mid_loop[k], inner_loop[k], inner_loop[kn])).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Synovial_Capsule_Cutaway")
    bm.to_mesh(mesh)
    bm.free()

    def cap_vcol(co, nrm, mi):
        if mi == 0:
            v = lerp(0.91, 1.0, smoothstep(-0.35, 0.85, co.y))
            return (v, v * 0.96, v * 0.91)
        elif mi == 1:
            villi = 0.045 * math.sin(co.x * 16.0 + co.y * 14.0)
            return (clamp(0.98 + villi, 0.89, 1.0), clamp(0.84 + villi, 0.74, 0.94), clamp(0.82 + villi, 0.72, 0.92))
        else:
            return (0.99, 0.95, 0.91)

    apply_vertex_color_fn(mesh, cap_vcol)
    obj = bpy.data.objects.new("Synovial_Capsule_Cutaway", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_fibrous)
    obj.data.materials.append(mat_synovium)
    obj.data.materials.append(mat_bevel_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Patella_Tendon_Ref (Retracted Lateral-Superior Patella & Broad Flat Tendons)
# =============================================================================

def build_patella_tendon_ref(mat_bone, mat_cartilage, mat_tendon):
    bm = bmesh.new()

    pat_rot = Matrix.Rotation(math.radians(-46.0), 3, 'Y') @ Matrix.Rotation(math.radians(6.0), 3, 'Z')

    def patella_shape(p: Vector, theta: float, phi: float) -> Vector:
        if p.y < 0.0:
            t = clamp(-p.y / 0.25, 0.0, 1.0)
            p.x *= (1.0 - 0.42 * t)
        if p.z < 0.0:
            p.z *= 0.75
        return p

    # Patella sesamoid bone (mat 0)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.0, 0.0, 0.0)),
        rx=0.225,
        ry=0.255,
        rz=0.115,
        u_steps=26,
        v_steps=18,
        mat_idx=0,
        deform_fn=patella_shape,
        rot_mat=pat_rot,
    )

    # Smooth retro-patellar hyaline cartilage facet (mat 1)
    add_ellipsoid_to_bmesh(
        bm,
        center=pat_rot @ Vector((0.0, 0.01, -0.068)),
        rx=0.185,
        ry=0.200,
        rz=0.052,
        u_steps=20,
        v_steps=14,
        mat_idx=1,
        deform_fn=patella_shape,
        rot_mat=pat_rot,
    )

    # Broad sculpted flat Quadriceps Tendon ribbon inserting into distal anterior femur
    quad_pts = sample_curve([
        (-1.00,  0.74,  0.16),
        (-0.90,  1.04,  0.22),
        (-0.56,  1.24,  0.24),
        (-0.20,  1.32,  0.18),
    ], steps=22)
    quad_local = [p - PATELLA_ORIGIN for p in quad_pts]
    # Broad flat ribbon (wide along Z/binormal, thin along X/normal -> authentic tendon flap)
    quad_rn = [0.028] * 23
    quad_rb = [lerp(0.145, 0.115, i / 22) for i in range(23)]
    add_elliptic_tube_to_bmesh(
        bm, quad_local, quad_rn, quad_rb, ring_steps=16, mat_idx=2, init_up=Vector((1.0, 0.0, 0.0)), rib_amp=0.06, rib_freq=6.0
    )

    # Broad sculpted flat Patellar Ligament/Tendon curving below plateau into anterior tibial tuberosity
    pten_pts = sample_curve([
        (-1.00,  0.34,  0.18),
        (-1.05, -0.04,  0.24),
        (-0.94, -0.44,  0.30),
        (-0.52, -0.64,  0.35),
        (-0.04, -0.66,  0.31),
    ], steps=28)
    pten_local = [p - PATELLA_ORIGIN for p in pten_pts]
    pten_rn = [0.028] * 29
    pten_rb = [lerp(0.125, 0.095, math.sin(i / 28 * math.pi)) for i in range(29)]
    add_elliptic_tube_to_bmesh(
        bm, pten_local, pten_rn, pten_rb, ring_steps=16, mat_idx=2, init_up=Vector((1.0, 0.0, 0.0)), rib_amp=0.06, rib_freq=6.0
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Patella_Tendon_Ref")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Patella_Tendon_Ref", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = PATELLA_ORIGIN
    obj.data.materials.append(mat_bone)
    obj.data.materials.append(mat_cartilage)
    obj.data.materials.append(mat_tendon)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Urate_Crystal_Tophi (Sculpted Needle-Like MSU Crystal Clusters)
# =============================================================================

def add_msu_needle(bm: bmesh.types.BMesh, base: Vector, direction: Vector, length: float, radius: float, mat_idx: int):
    d = direction.normalized()
    ref = Vector((0.0, 0.0, 1.0)) if abs(d.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    u = (ref - d * ref.dot(d)).normalized()
    v = d.cross(u).normalized()

    sides = 6
    base_ring = []
    mid_ring = []
    for k in range(sides):
        ang = (k / sides) * math.tau
        rad_v = u * math.cos(ang) + v * math.sin(ang)
        base_ring.append(bm.verts.new(base + rad_v * (radius * 0.72)))
        mid_ring.append(bm.verts.new(base + d * (length * 0.62) + rad_v * radius))
    tip_v = bm.verts.new(base + d * length)
    bot_v = bm.verts.new(base - d * (length * 0.14))

    for k in range(sides):
        kn = (k + 1) % sides
        bm.faces.new((base_ring[k], base_ring[kn], mid_ring[kn], mid_ring[k])).material_index = mat_idx
        bm.faces.new((mid_ring[k], mid_ring[kn], tip_v)).material_index = mat_idx
        bm.faces.new((base_ring[kn], base_ring[k], bot_v)).material_index = mat_idx


def add_tophus_cluster(bm: bmesh.types.BMesh, center: Vector, outward_normal: Vector, scale: float, seed: int):
    nrm = outward_normal.normalized()
    add_ellipsoid_to_bmesh(
        bm,
        center=center,
        rx=0.052 * scale,
        ry=0.044 * scale,
        rz=0.042 * scale,
        u_steps=12,
        v_steps=8,
        mat_idx=0,
    )
    ref = Vector((0.0, 1.0, 0.0)) if abs(nrm.y) < 0.85 else Vector((1.0, 0.0, 0.0))
    t1 = (ref - nrm * ref.dot(nrm)).normalized()
    t2 = nrm.cross(t1).normalized()

    for k in range(13):
        phi = lerp(0.12, 1.05, ((k * 7 + seed * 3) % 13) / 12.0)
        az = (k / 13.0) * math.tau + seed * 0.7
        dir_v = (nrm * math.cos(phi) + (t1 * math.cos(az) + t2 * math.sin(az)) * math.sin(phi)).normalized()
        n_len = (0.092 + 0.052 * ((k * 5 + seed) % 4) / 3.0) * scale
        n_rad = (0.011 + 0.005 * ((k + seed) % 3) / 2.0) * scale
        n_base = center + dir_v * (0.018 * scale)
        mat_i = 1 if (k % 2 == 0) else 0
        add_msu_needle(bm, n_base, dir_v, n_len, n_rad, mat_idx=mat_i)


def build_urate_crystal_tophi(mat_urate_chalk, mat_urate_gold):
    bm = bmesh.new()

    clusters = [
        # Medial synovial margin & meniscal-condylar rim (primary gout flare showcase)
        (Vector(( 0.64,  0.14,  0.22)), Vector(( 0.30,  0.10,  0.94)), 1.20, 1),
        (Vector(( 0.56, -0.05,  0.26)), Vector(( 0.25,  0.22,  0.94)), 1.04, 2),
        (Vector(( 0.66,  0.34,  0.14)), Vector((-0.18,  0.12,  0.97)), 0.92, 3),
        # Medial-superior synovial recess
        (Vector(( 0.56,  0.56,  0.14)), Vector((-0.15,  0.10,  0.98)), 0.86, 4),
        # Lateral synovial & cartilage rim cluster
        (Vector((-0.62,  0.16,  0.21)), Vector((-0.28,  0.10,  0.95)), 1.00, 5),
        (Vector((-0.54, -0.05,  0.25)), Vector((-0.22,  0.22,  0.95)), 0.88, 6),
        # Anterior meniscal rim dusting
        (Vector(( 0.24, -0.09,  0.27)), Vector(( 0.10,  0.28,  0.95)), 0.78, 7),
    ]
    for pos, normal, sc, seed in clusters:
        add_tophus_cluster(bm, pos, normal, sc, seed)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Urate_Crystal_Tophi")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Urate_Crystal_Tophi", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_urate_chalk)
    obj.data.materials.append(mat_urate_gold)
    for poly in obj.data.polygons:
        poly.use_smooth = (poly.material_index == 0 and len(poly.vertices) == 4)
    return obj


# =============================================================================
# Master Scene Builder & Export
# =============================================================================

def build_knee(
    output_path: str,
    preview_front: str | None = None,
    preview_oblique: str | None = None,
    preview_side: str | None = None,
    preview_back_top: str | None = None,
):
    clear_scene()

    # Style A Anatomical Atlas low-saturation organic PBR materials (#F6F5F0-friendly)
    mat_bone_cortical = make_material(
        "Bone_Cortical_Ivory",
        hex_rgb("#EDE4D0"),
        roughness=0.40,
        coat=0.20,
        coat_roughness=0.26,
        use_vertex_color=True,
    )
    mat_bone_cut_rim = make_material(
        "Bone_Cut_Bevel_Rim",
        hex_rgb("#F4EFE0"),
        roughness=0.36,
        coat=0.18,
        use_vertex_color=True,
    )
    mat_bone_cancellous = make_material(
        "Bone_Cancellous_Marrow",
        hex_rgb("#D49E7C"),
        roughness=0.64,
        coat=0.06,
        use_vertex_color=True,
    )
    mat_cartilage = make_material(
        "Hyaline_Cartilage_BlueIvory",
        hex_rgb("#C9E0EB"),
        roughness=0.23,
        coat=0.52,
        coat_roughness=0.18,
    )
    mat_meniscus = make_material(
        "Meniscus_Fibrocartilage",
        hex_rgb("#E5DAC5"),
        roughness=0.32,
        coat=0.36,
        coat_roughness=0.20,
        use_vertex_color=True,
    )
    mat_cruciate = make_material(
        "Cruciate_Ligament_Collagen",
        hex_rgb("#E0D1B6"),
        roughness=0.38,
        coat=0.22,
        use_vertex_color=True,
    )
    mat_collateral = make_material(
        "Collateral_Ligament_Ribbon",
        hex_rgb("#DACFB9"),
        roughness=0.42,
        coat=0.18,
        use_vertex_color=True,
    )
    mat_capsule_fibrous = make_material(
        "Capsule_Fibrous_Outer",
        hex_rgb("#D8CCBC"),
        roughness=0.52,
        coat=0.12,
        use_vertex_color=True,
    )
    mat_capsule_synovium = make_material(
        "Capsule_Synovium_Coral",
        hex_rgb("#DC8F88"),
        roughness=0.32,
        coat=0.42,
        coat_roughness=0.20,
        use_vertex_color=True,
    )
    mat_capsule_rim = make_material(
        "Capsule_Bevel_Rim",
        hex_rgb("#E8DCD0"),
        roughness=0.38,
        coat=0.22,
        use_vertex_color=True,
    )
    mat_patella_bone = make_material(
        "Patella_Cortical_Ivory",
        hex_rgb("#ECE3D0"),
        roughness=0.40,
        coat=0.20,
    )
    mat_tendon = make_material(
        "Patellar_Tendon_Ivory",
        hex_rgb("#E3D8C3"),
        roughness=0.36,
        coat=0.26,
    )
    mat_urate_chalk = make_material(
        "MSU_Urate_ChalkWhite",
        hex_rgb("#F7F3E6"),
        roughness=0.26,
        coat=0.45,
        emission=hex_rgb("#E8D6A4"),
        emission_strength=0.10,
    )
    mat_urate_gold = make_material(
        "MSU_Urate_PaleGold",
        hex_rgb("#DFB760"),
        roughness=0.22,
        metallic=0.06,
        coat=0.52,
        emission=hex_rgb("#C99632"),
        emission_strength=0.16,
    )

    build_femur_distal_condyles(mat_bone_cortical, mat_bone_cut_rim, mat_bone_cancellous)
    build_tibia_plateau_shaft(mat_bone_cortical, mat_bone_cut_rim, mat_bone_cancellous)
    build_articular_cartilage_caps(mat_cartilage)
    build_meniscus_c_rings(mat_meniscus)
    build_cruciate_collateral_ligaments(mat_cruciate, mat_collateral)
    build_synovial_capsule_cutaway(mat_capsule_fibrous, mat_capsule_synovium, mat_capsule_rim)
    build_patella_tendon_ref(mat_patella_bone, mat_cartilage, mat_tendon)
    build_urate_crystal_tophi(mat_urate_chalk, mat_urate_gold)

    # Diagnostics
    bpy.context.view_layer.update()
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Knee Mesh Count = {len(mesh_objs)}")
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
            f"  Mesh: {obj.name:30s} | verts={len(obj.data.vertices):5d} | "
            f"tris={tris:5d} | origin=({obj.location.x:.3f}, {obj.location.y:.3f}, {obj.location.z:.3f})"
        )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Knee BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Knee GLB -> {abs_out} ({size_kb:.1f} KB)")

    if any((preview_front, preview_oblique, preview_side, preview_back_top)):
        render_previews(preview_front, preview_oblique, preview_side, preview_back_top)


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


def render_previews(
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
    scene.render.resolution_y = 900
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

    cam_target = Vector((-0.08, 0.02, 0.04))
    add_area_light("KeyLight",  ( 4.2,  3.8,  5.8), cam_target, 320.0, 4.5, "#FFF8EE")
    add_area_light("FillLight", (-4.8,  0.4,  4.6), cam_target, 180.0, 5.2, "#E8F2F6")
    add_area_light("RimLight",  ( 0.6,  4.2, -5.0), cam_target, 210.0, 4.5, "#FDEEE0")
    add_area_light("LowBounce", ( 0.0, -4.5,  3.2), cam_target, 105.0, 5.0, "#F6F0E6")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.14

    views = [
        (preview_front,    Vector((-0.06,  0.06,  6.10)), "Front"),
        (preview_oblique,  Vector(( 3.45,  0.82,  4.95)), "Oblique"),
        (preview_side,     Vector(( 5.85,  0.10,  0.60)), "Side"),
        (preview_back_top, Vector((-2.40,  3.85, -4.85)), "Back-Top"),
    ]
    for path, pos, label in views:
        if path:
            abs_path = os.path.abspath(path)
            cam_obj.matrix_world = look_at_y_up(pos, cam_target)
            os.makedirs(os.path.dirname(abs_path), exist_ok=True)
            scene.render.filepath = abs_path
            bpy.ops.render.render(write_still=True)
            print(f"[NH MNK] Rendered Knee {label} Preview -> {abs_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "knee.glb")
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
    build_knee(
        out,
        preview_front=prev_front,
        preview_oblique=prev_oblique,
        preview_side=prev_side,
        preview_back_top=prev_back_top,
    )
