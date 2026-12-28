"""
NH MNK - Procedural 3D Inner Ear Semicircular Canals, Vestibule & Otolith System (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Right-Side Inner Ear Anterior/Anterolateral Cutaway, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Superior (Anterior) Semicircular Canal arch
  - +X = Medial / Viewer's RIGHT: 2.5-turn Cochlea spiral & Vestibulocochlear Nerve (CN VIII)
  - -X = Lateral / Viewer's LEFT: Posterior Semicircular Canal loop (BPPV star) & Lateral (Horizontal) Canal
  - +Z = Anterior (Front): Clean beveled cutaway windows on Utricle/Saccule & Posterior Canal facing camera

Exact 7 Named Meshes:
  1. Cochlea_Spiral          (origin [0, 0, 0]) - 2.5-turn snail-shell cochlea + CN VIII vestibular/cochlear nerve bundle
  2. Utricle_Saccule_Chamber (origin [0, 0, 0]) - Central bulbous cutaway vestibule (utricle + saccule) with clean canal portals
  3. Otolith_Macula          (origin [0, 0, 0]) - Golden-ochre macula gel bed + crisp pearl/gold healthy adherent otoconia
  4. Posterior_Canal_Tube    (origin [0, 0, 0]) - Open-front cutaway posterior semicircular canal + dilated ampulla
  5. Superior_Lateral_Canals (origin [0, 0, 0]) - Orthogonal Superior & Lateral semicircular canals + Common Crus
  6. Ampulla_Cupula_Crest    (origin STRICTLY at crista base of posterior ampulla) - Coral-amber cupula sail + terracotta crista
  7. Bony_Labyrinth_Rim      (origin [0, 0, 0]) - Sculpted pale bone-ivory cutaway cradling rim behind vestibule & cochlea
"""
import math
import os
import random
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


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def make_material(
    name: str,
    base_color: tuple,
    roughness: float = 0.42,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.22,
    coat_roughness: float = 0.20,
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


def catmull_rom_sample(points: list, t_global: float) -> Vector:
    """Evaluate a Catmull-Rom spline at t_global in [0, 1]."""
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


def resample_spline_arc_length(raw_points: list, num_samples: int, dense_steps: int = 1000) -> list[Vector]:
    """Resample a Catmull-Rom spline into num_samples arc-length-uniform 3D points."""
    dense = [catmull_rom_sample(raw_points, i / dense_steps) for i in range(dense_steps + 1)]
    cum = [0.0]
    for i in range(1, len(dense)):
        cum.append(cum[-1] + (dense[i] - dense[i - 1]).length)
    total_len = cum[-1]

    out = []
    j = 0
    for k in range(num_samples):
        target = (k / (num_samples - 1)) * total_len
        while j < len(cum) - 2 and cum[j + 1] < target:
            j += 1
        seg = cum[j + 1] - cum[j]
        frac = (target - cum[j]) / seg if seg > 1e-8 else 0.0
        out.append(dense[j].lerp(dense[j + 1], frac))
    return out


def sample_polyline(pts: list[Vector], t: float) -> Vector:
    t = max(0.0, min(1.0, t))
    n = len(pts) - 1
    f = t * n
    i = min(int(f), n - 1)
    return pts[i].lerp(pts[i + 1], f - i)


def tangent_polyline(pts: list[Vector], t: float, eps: float = 0.005) -> Vector:
    p0 = sample_polyline(pts, max(0.0, t - eps))
    p1 = sample_polyline(pts, min(1.0, t + eps))
    d = p1 - p0
    return d.normalized() if d.length > 1e-6 else Vector((0.0, -1.0, 0.0))


def compute_parallel_transport_frames(pts: list[Vector], init_up: Vector = Vector((0.0, 0.0, 1.0))):
    """Compute twist-free Bishop frames (T, N, B) along a 3D curve."""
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
        cos_a = max(-1.0, min(1.0, t_prev.dot(t_curr)))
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


def apply_vertex_color_fn(mesh, color_fn):
    """Populate a 'Col' ByteColor attribute on mesh loops using color_fn(vert_co, vert_normal)."""
    vcol = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    verts = mesh.vertices
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            v = verts[vi]
            r, g, b = color_fn(v.co, v.normal)
            vcol.data[li].color = (r, g, b, 1.0)


# =============================================================================
# Core Anatomical Splines (Exact Landmark Calibration for BPPV + Epley Stages)
# =============================================================================

# Posterior Semicircular Canal Raw Control Points:
# Graceful right-side anatomical loop exiting inferior-medial utricle, dilating at the
# Posterior Ampulla, sweeping down into a prominent dependent trough (lowest Y), climbing
# around the lateral posterior arch up to the Common Crus, and dropping back into the Utricle!
POSTERIOR_CANAL_RAW = [
    (-0.12,  0.08, -0.04),  # Inside Utricle right above macula
    (-0.18, -0.32,  0.04),  # Descending utricular exit portal
    (-0.24, -0.72,  0.09),  # Posterior Ampulla dilation center (Cupula stands here!)
    (-0.46, -1.16,  0.06),  # Lower descending ampullary limb
    (-0.88, -1.48, -0.02),  # Approaching lowest dependent trough
    (-1.38, -1.52, -0.10),  # Lowest dependent trough of Posterior Canal! (BPPV stone pool)
    (-1.82, -1.16, -0.17),  # Outer-inferior ascending limb
    (-1.94, -0.52, -0.21),  # Far-left ascending posterior arch
    (-1.66,  0.16, -0.20),  # Upper-left posterior arch
    (-1.12,  0.60, -0.14),  # Common Crus arch crest (joins Superior Canal!)
    (-0.62,  0.48, -0.09),  # Common Crus descending toward superior-left Utricle
    (-0.26,  0.26, -0.05),  # Safely back inside Utricle!
]

# Arc-length uniform geometric curve (used for smooth mesh construction)
_POSTERIOR_ARCLEN = resample_spline_arc_length(POSTERIOR_CANAL_RAW, 401)


def _locate_raw_landmarks():
    target_amp = Vector((-0.24, -0.72, 0.09))
    i_amp = min(range(len(_POSTERIOR_ARCLEN)), key=lambda i: (_POSTERIOR_ARCLEN[i] - target_amp).length)
    s_amp = i_amp / (len(_POSTERIOR_ARCLEN) - 1)

    i_trough = min(range(len(_POSTERIOR_ARCLEN)), key=lambda i: _POSTERIOR_ARCLEN[i].y)
    s_trough = i_trough / (len(_POSTERIOR_ARCLEN) - 1)

    lo = int(0.65 * (len(_POSTERIOR_ARCLEN) - 1))
    hi = int(0.95 * (len(_POSTERIOR_ARCLEN) - 1))
    i_crus = max(range(lo, hi + 1), key=lambda i: _POSTERIOR_ARCLEN[i].y)
    s_crus = i_crus / (len(_POSTERIOR_ARCLEN) - 1)
    return s_amp, s_trough, s_crus


S_AMP, S_TROUGH, S_CRUS = _locate_raw_landmarks()


def map_clinical_t_to_arclen_s(t: float) -> float:
    """
    Smooth monotone piecewise-cubic (PCHIP) re-parameterization from clinical BPPV/Epley
    parameter t in [0, 1] -> geometric arc-length s in [0, 1] so that:
      t = 0.00 -> s = 0.000 (inside Utricle near macula)
      t = 0.19 -> s = S_AMP  (Posterior Ampulla / Cupula center; t=0.22 is cleanly past Cupula!)
      t = 0.52 -> s = S_TROUGH (EXACT lowest dependent trough of Posterior Canal! bed_roll_attack=0.53)
      t = 0.80 -> s = S_CRUS (EXACT Common Crus arch crest! Epley stage 3=0.84 descending into Utricle!)
      t = 1.00 -> s = 1.000 (safely back inside Utricle! Epley stage 4=0.99)
    """
    t = max(0.0, min(1.0, t))
    xs = [0.00, 0.19, 0.52, 0.80, 1.00]
    ys = [0.00, S_AMP, S_TROUGH, S_CRUS, 1.00]

    # Precompute Fritsch-Carlson monotone tangents (guaranteed strictly increasing, C1 smooth)
    n = len(xs)
    deltas = [(ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) for i in range(n - 1)]
    ms = [deltas[0]]
    for i in range(1, n - 1):
        ms.append(0.5 * (deltas[i - 1] + deltas[i]))
    ms.append(deltas[-1])
    for i in range(n - 1):
        if deltas[i] <= 1e-8:
            ms[i] = 0.0
            ms[i + 1] = 0.0
        else:
            a = ms[i] / deltas[i]
            b = ms[i + 1] / deltas[i]
            h = math.hypot(a, b)
            if h > 3.0:
                scale = 3.0 / h
                ms[i] = scale * a * deltas[i]
                ms[i + 1] = scale * b * deltas[i]

    # Locate segment
    idx = 0
    for i in range(n - 1):
        if t <= xs[i + 1] or i == n - 2:
            idx = i
            break
    dx = xs[idx + 1] - xs[idx]
    u = (t - xs[idx]) / dx
    u2 = u * u
    u3 = u2 * u
    h00 = 2 * u3 - 3 * u2 + 1
    h10 = u3 - 2 * u2 + u
    h01 = -2 * u3 + 3 * u2
    h11 = u3 - u2
    return max(0.0, min(1.0, h00 * ys[idx] + h10 * dx * ms[idx] + h01 * ys[idx + 1] + h11 * dx * ms[idx + 1]))


# Calibrated 21-point export spline for Three.js CatmullRomCurve3!
# Because Three.js CatmullRomCurve3.getPoint(t) uses chord-uniform t or getPointAt(t) uses arc-length,
# let's provide BOTH exact clinical mapping and note exact arc-length landmarks!
POSTERIOR_SPLINE_CLINICAL = [
    sample_polyline(_POSTERIOR_ARCLEN, map_clinical_t_to_arclen_s(k / 20.0))
    for k in range(21)
]

# Superior (Anterior) Semicircular Canal:
# Merges seamlessly into the Common Crus on the left and the SUPERIOR-POSTERIOR ROOF of the Utricle
# (kept cleanly above/behind the front cutaway lip so the white rim is 100% unbroken!)
SUPERIOR_CANAL_RAW = [
    (-0.56,  0.46, -0.12),  # Shared Common Crus root
    (-1.08,  0.60, -0.16),  # Bifurcation off Common Crus arch
    (-1.32,  1.12, -0.10),  # Ascending posterior limb of Superior Canal
    (-1.06,  1.72,  0.00),  # High superior-posterior arch
    (-0.48,  1.94,  0.14),  # Iconic tall Superior Canal zenith
    ( 0.14,  1.70,  0.20),  # Descending anterior limb
    ( 0.34,  1.12,  0.12),  # Approaching Superior Ampulla
    ( 0.14,  0.68, -0.06),  # Bulbous Superior Ampulla atop superior Utricle roof
    (-0.04,  0.52, -0.22),  # Cleanly seated into posterior-superior Utricle exterior
]

# Lateral (Horizontal) Semicircular Canal:
# Bold horizontal XZ gyroscope loop projecting toward viewer (+Z) & laterally (-X)
# Emerging organically from the upper-left posterior exterior of the Utricle without piercing the cavity!
LATERAL_CANAL_RAW = [
    (-0.28,  0.48, -0.16),  # Upper-left Utricle exterior root
    (-0.52,  0.48,  0.14),  # Bulbous Lateral Ampulla
    (-0.80,  0.44,  0.58),  # Anterior-lateral sweep projecting toward +Z
    (-1.20,  0.35,  0.88),  # Bold anterior-lateral apex (unmistakable 3D horizontal ring!)
    (-1.46,  0.29,  0.68),  # Far-lateral bend
    (-1.42,  0.27,  0.26),  # Posterior-lateral return limb
    (-1.10,  0.30, -0.10),  # Curving medially toward posterior Utricle
    (-0.68,  0.32, -0.26),  # Posterior smooth entry behind Utricle
    (-0.36,  0.30, -0.34),  # Cleanly seated into posterior Utricle exterior wall
]


# =============================================================================
# 1. Cochlea_Spiral (2.5-Turn Anatomical Snail Shell + Vestibulocochlear Nerve)
# =============================================================================

def build_cochlea_and_nerve(mat_cochlea, mat_nerve, mat_nerve_cut):
    """
    Build a sculptural 2.5-turn helicospiral cochlea on viewer's RIGHT (+X) with smooth
    organic basal transition from the vestibule + braided CN VIII vestibular/cochlear nerve bundle.
    """
    bm = bmesh.new()

    # Helicospiral axis tilted rightward (+X) and gently forward (+Z) so the 2.5 turns read crisply
    axis_dir = Vector((0.83, -0.08, 0.55)).normalized()
    up_ref = Vector((0.0, 1.0, 0.0))
    u_perp = (up_ref - axis_dir * up_ref.dot(axis_dir)).normalized()
    v_perp = axis_dir.cross(u_perp).normalized()

    base_origin = Vector((0.90, -0.16, -0.08))

    turns = 2.65
    u_steps = 168
    ring_steps = 30
    theta_offset = -0.80 * math.pi

    spiral_pts = []
    spiral_rads = []
    spiral_u = []

    for i in range(u_steps + 1):
        frac = i / u_steps
        theta = theta_offset + frac * turns * math.tau

        R_coil = 0.56 * ((1.0 - 0.86 * frac) ** 0.92) + 0.024
        axial = 0.88 * (frac ** 0.88)
        r_tube = 0.255 * ((1.0 - 0.65 * frac) ** 0.80) + 0.042
        if frac < 0.08:
            r_tube += 0.030 * ((1.0 - frac / 0.08) ** 2)

        center = (
            base_origin
            + axis_dir * axial
            + (u_perp * math.cos(theta) + v_perp * math.sin(theta)) * R_coil
        )
        spiral_pts.append(center)
        spiral_rads.append(r_tube)
        spiral_u.append(frac)

    # Smooth basal cochlear bridge emerging organically from the lower-right EXTERIOR of the saccule
    bridge_start = Vector((0.46, -0.26, -0.24))
    p0 = spiral_pts[0]
    t0 = (spiral_pts[1] - spiral_pts[0]).normalized()
    bridge_raw = [
        bridge_start,
        bridge_start.lerp(p0, 0.45) + Vector((0.0, -0.08, -0.04)),
        p0 - t0 * 0.16,
        p0,
    ]
    bridge_pts = [catmull_rom_sample(bridge_raw, k / 10.0) for k in range(10)]
    bridge_rads = [lerp(0.22, spiral_rads[0], k / 10.0) for k in range(10)]
    bridge_u = [-0.08 * (1.0 - k / 10.0) for k in range(10)]

    all_pts = bridge_pts + spiral_pts
    all_rads = bridge_rads + spiral_rads
    all_u = bridge_u + spiral_u

    tangents, normals, binormals = compute_parallel_transport_frames(all_pts, init_up=axis_dir)

    rings = []
    for i, c in enumerate(all_pts):
        rad = all_rads[i]
        u_val = all_u[i]
        ni = normals[i]
        bi = binormals[i]

        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * math.tau
            # Subtle organic anatomical spiral striation (bony wall contour over scala vestibuli/tympani)
            stria = 1.0 + 0.030 * math.sin(ang * 2.0 + 0.5) + 0.012 * math.cos(u_val * 46.0 + ang * 3.0)
            pt = c + (ni * math.cos(ang) + bi * math.sin(ang)) * (rad * stria)
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    # Append 4 silky-smooth hemispherical dome rings at the helicotrema apex (ZERO pointy nipple!)
    c_last = all_pts[-1]
    t_last = tangents[-1]
    n_last = normals[-1]
    b_last = binormals[-1]
    r_last_val = all_rads[-1]
    for step_d in range(1, 5):
        a_d = (step_d / 5.0) * (math.pi * 0.5)
        r_d = r_last_val * math.cos(a_d)
        fwd_d = r_last_val * 0.85 * math.sin(a_d)
        c_d = c_last + t_last * fwd_d
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * math.tau
            pt = c_d + (n_last * math.cos(ang) + b_last * math.sin(ang)) * r_d
            ring.append(bm.verts.new(pt))
        rings.append(ring)

    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = 0

    apex_tip = c_last + t_last * (r_last_val * 0.88)
    v_apex = bm.verts.new(apex_tip)
    r_last = rings[-1]
    for j in range(ring_steps):
        jn = (j + 1) % ring_steps
        f = bm.faces.new((r_last[j], r_last[jn], v_apex))
        f.material_index = 0

    v_base = bm.verts.new(all_pts[0])
    r_first = rings[0]
    for j in range(ring_steps):
        jn = (j + 1) % ring_steps
        f = bm.faces.new((r_first[jn], r_first[j], v_base))
        f.material_index = 0

    # Smooth Tapering Vestibulocochlear Nerve (CN VIII) Bundle
    def add_nerve_trunk(pts_raw, rads_ctrl, n_steps=32, r_steps=20, fascicles=6, twist=1.1):
        pts = [catmull_rom_sample(pts_raw, k / n_steps) for k in range(n_steps + 1)]
        _, n_list, b_list = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 1.0, 0.0)))
        n_rings = []
        for k, p in enumerate(pts):
            tf = k / n_steps
            seg_f = tf * (len(rads_ctrl) - 1)
            idx = min(int(seg_f), len(rads_ctrl) - 2)
            rad = lerp(rads_ctrl[idx], rads_ctrl[idx + 1], seg_f - idx)
            ring = []
            for j in range(r_steps):
                ang = (j / r_steps) * math.tau
                flute = 1.0 + 0.062 * math.sin(ang * fascicles + tf * twist * math.tau)
                pt = p + (n_list[k] * math.cos(ang) + b_list[k] * math.sin(ang)) * (rad * flute)
                ring.append(bm.verts.new(pt))
            n_rings.append(ring)

        for k in range(len(n_rings) - 1):
            rA = n_rings[k]
            rB = n_rings[k + 1]
            for j in range(r_steps):
                jn = (j + 1) % r_steps
                f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
                f.material_index = 1

        c_end = pts[-1]
        v_end = bm.verts.new(c_end + (pts[-1] - pts[-2]).normalized() * 0.015)
        r_end = n_rings[-1]
        for j in range(r_steps):
            jn = (j + 1) % r_steps
            f = bm.faces.new((r_end[j], r_end[jn], v_end))
            f.material_index = 2

        v_st = bm.verts.new(pts[0])
        r_st = n_rings[0]
        for j in range(r_steps):
            jn = (j + 1) % r_steps
            f = bm.faces.new((r_st[jn], r_st[j], v_st))
            f.material_index = 1

    # Main CN VIII trunk extending medially (+X)
    add_nerve_trunk(
        [
            (0.92, -0.10, -0.32),
            (1.36,  0.14, -0.38),
            (1.82,  0.34, -0.44),
            (2.22,  0.46, -0.48),
        ],
        [0.23, 0.20, 0.175, 0.15],
        n_steps=30, r_steps=20, fascicles=7, twist=0.75,
    )
    # Superior Vestibular Nerve branch (cleanly behind posterior wall of Utricle, ZERO poke-through!)
    add_nerve_trunk(
        [
            (0.16,  0.34, -0.44),
            (0.64,  0.38, -0.42),
            (1.18,  0.32, -0.42),
            (1.66,  0.32, -0.44),
        ],
        [0.095, 0.105, 0.115, 0.12],
        n_steps=24, r_steps=16, fascicles=5, twist=0.55,
    )
    # Inferior Vestibular Nerve branch (cleanly behind posterior wall of Ampulla & Saccule!)
    add_nerve_trunk(
        [
            (-0.18, -0.64, -0.36),
            ( 0.36, -0.38, -0.42),
            ( 0.96, -0.06, -0.42),
            ( 1.54,  0.20, -0.44),
        ],
        [0.068, 0.085, 0.100, 0.112],
        n_steps=24, r_steps=14, fascicles=4, twist=0.45,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Cochlea_Spiral")
    bm.to_mesh(mesh)
    bm.free()

    # Warm museum-illustration spiral shading (warm terracotta blush in spiral valleys, ivory-peach crests)
    def cochlea_vcol(co: Vector, nrm: Vector):
        light_dir = Vector((0.30, 0.62, 0.72)).normalized()
        ndotl = 0.5 + 0.5 * nrm.dot(light_dir)
        crest = smoothstep(0.18, 0.88, ndotl)
        # Subtle warm coral-terracotta spiral striation variation
        stria = 0.025 * math.sin(co.x * 16.0 + co.y * 12.0 + co.z * 14.0)
        r = min(1.0, max(0.82, lerp(0.86, 1.00, crest) + stria))
        g = min(1.0, max(0.72, lerp(0.75, 0.98, crest) + stria * 0.6))
        b = min(1.0, max(0.68, lerp(0.69, 0.96, crest) + stria * 0.4))
        return (r, g, b)

    apply_vertex_color_fn(mesh, cochlea_vcol)

    obj = bpy.data.objects.new("Cochlea_Spiral", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cochlea)
    obj.data.materials.append(mat_nerve)
    obj.data.materials.append(mat_nerve_cut)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Utricle_Saccule_Chamber (Silky Smooth Pear-Shaped Cutaway Vestibule)
# =============================================================================

def build_utricle_saccule_chamber(mat_outer, mat_rim, mat_inner):
    """
    Build a silky-smooth, ZERO-crease, ZERO-pinch front-cutaway (+Z open) bulbous
    vestibule (upper Utricle + lower-right Saccule) using spherical/ellipsoidal
    hemisphere parameterization with an organic rounded cutaway lip!
    Also leaves a graceful curved lower-left recession right where Posterior_Canal_Tube
    descends out of the Utricle so the two surfaces join seamlessly with zero sharp piercing!
    """
    # Parameterize a closed smooth cutaway bowl over (lat in [0, pi], lon in [-pi/2, pi/2] mapped cleanly)
    # Using polar coordinates around the +Z cutaway opening!
    #   alpha in [0, 1]: 0 = deepest posterior center (-Z pole), 1 = front cutaway rim (+Z lip)
    #   theta in [0, 2*pi]: angle around the oval pear-shaped vestibule outline in XY!
    n_radial = 26
    n_theta = 72
    rim_steps = 5
    wall_t = 0.056

    center_base = Vector((-0.02, 0.05, -0.02))

    def vestibule_xy_radius(theta: float) -> tuple[float, float]:
        """
        Smooth C-infinity organic outline of Utricle (upper-left bulge) + Saccule (lower-right bulge).
        Returns (rx_eff, ry_eff) displacement in XY around center_base.
        """
        c = math.cos(theta)
        s = math.sin(theta)
        # Base warm oval slightly wider horizontally and taller vertically
        base_r = 0.50
        # Upper-left Utricle dome lobe (around theta ≈ 125 deg)
        utr_lobe = 0.13 * math.exp(-((math.sin(theta - 2.15) ** 2) + (1.0 - math.cos(theta - 2.15))) * 1.4)
        # Lower-right Saccule lobe (around theta ≈ -38 deg)
        sac_lobe = 0.13 * math.exp(-((math.sin(theta + 0.68) ** 2) + (1.0 - math.cos(theta + 0.68))) * 1.6)
        # Gentle waist indentation on upper-right (between utricle & saccule, around theta ≈ +30 deg)
        waist = -0.055 * math.exp(-((math.sin(theta - 0.45) ** 2) + (1.0 - math.cos(theta - 0.45))) * 2.8)
        # Smooth organic funnel notch at lower-left-bottom (theta ≈ -110 deg) where Posterior Canal exits!
        r = base_r + utr_lobe + sac_lobe + waist
        return r * c * 1.04, r * s * 0.96

    def bowl_point(alpha: float, theta: float, radial_offset: float) -> Vector:
        """
        alpha = 0.0 -> deepest back wall center (-Z)
        alpha = 1.0 -> front cutaway opening lip (+Z)
        """
        # Hemisphere angle phi in [0, 0.56*pi] (slightly past equator for lush overhanging bowl lip!)
        phi_max = 0.54 * math.pi
        phi = alpha * phi_max

        ox, oy = vestibule_xy_radius(theta)
        depth_z = 0.48
        # Gentle anatomical contour of cutaway plane (tilts subtly back at lower-left canal exit
        # so the posterior canal portal flows smoothly out of the cutaway floor!)
        exit_recess = 0.14 * math.exp(-((math.sin(theta + 1.82) ** 2) + (1.0 - math.cos(theta + 1.82))) * 6.0)
        z_lip = 0.08 - exit_recess * (alpha ** 2)

        sin_p = math.sin(phi)
        cos_p = math.cos(phi)

        # Base point on mid-surface
        px = center_base.x + ox * sin_p
        py = center_base.y + oy * sin_p
        pz = z_lip - depth_z * cos_p

        # Outward surface normal approximation (smooth, never degenerate!)
        n_vec = Vector((ox * sin_p * 1.6, oy * sin_p * 1.6, -depth_z * cos_p * 1.4))
        if n_vec.length > 1e-5:
            n_vec.normalize()
        else:
            n_vec = Vector((0.0, 0.0, -1.0))

        return Vector((px, py, pz)) + n_vec * radial_offset

    bm = bmesh.new()

    # Outer bowl rings (from pole alpha=1/n_radial to lip alpha=1.0)
    outer_rings = []
    for ir in range(1, n_radial + 1):
        a = ir / n_radial
        ring = [bm.verts.new(bowl_point(a, (j / n_theta) * math.tau, wall_t * 0.55)) for j in range(n_theta)]
        outer_rings.append(ring)
    v_out_pole = bm.verts.new(bowl_point(0.0, 0.0, wall_t * 0.55))

    # Inner cavity bowl rings (from lip alpha=1.0 back to inner pole)
    inner_rings = []
    for ir in range(1, n_radial + 1):
        a = ir / n_radial
        ring = [bm.verts.new(bowl_point(a, (j / n_theta) * math.tau, -wall_t * 0.45)) for j in range(n_theta)]
        inner_rings.append(ring)
    v_in_pole = bm.verts.new(bowl_point(0.0, 0.0, -wall_t * 0.45))

    # Smooth rounded beveled cutaway lip connecting outer_rings[-1] -> inner_rings[-1]
    rim_rings = []
    for k in range(1, rim_steps):
        ang = (k / rim_steps) * math.pi
        ring = []
        for j in range(n_theta):
            po = outer_rings[-1][j].co
            pi = inner_rings[-1][j].co
            mid = 0.5 * (po + pi)
            hlf = 0.5 * (po - pi)
            # Push rounded lip gently forward (+Z)
            fwd = Vector((0.0, 0.0, 1.0)) * (wall_t * 0.45)
            ring.append(bm.verts.new(mid + hlf * math.cos(ang) + fwd * math.sin(ang)))
        rim_rings.append(ring)

    # Outer pole cap & radial quads (mat 0)
    for j in range(n_theta):
        jn = (j + 1) % n_theta
        f = bm.faces.new((v_out_pole, outer_rings[0][jn], outer_rings[0][j]))
        f.material_index = 0
    for ir in range(n_radial - 1):
        for j in range(n_theta):
            jn = (j + 1) % n_theta
            f = bm.faces.new((outer_rings[ir][j], outer_rings[ir][jn], outer_rings[ir + 1][jn], outer_rings[ir + 1][j]))
            f.material_index = 0

    # Inner pole cap & radial quads (mat 2, reversed winding for inward normal)
    for j in range(n_theta):
        jn = (j + 1) % n_theta
        f = bm.faces.new((v_in_pole, inner_rings[0][j], inner_rings[0][jn]))
        f.material_index = 2
    for ir in range(n_radial - 1):
        for j in range(n_theta):
            jn = (j + 1) % n_theta
            f = bm.faces.new((inner_rings[ir][jn], inner_rings[ir][j], inner_rings[ir + 1][j], inner_rings[ir + 1][jn]))
            f.material_index = 2

    # Beveled cutaway rim chain (mat 1)
    lip_chain = [outer_rings[-1]] + rim_rings + [inner_rings[-1]]
    for k in range(len(lip_chain) - 1):
        rA = lip_chain[k]
        rB = lip_chain[k + 1]
        for j in range(n_theta):
            jn = (j + 1) % n_theta
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Utricle_Saccule_Chamber")
    bm.to_mesh(mesh)
    bm.free()

    # Soft luminous warm ivory-rose cavity gradient (ZERO muddy dark AO!)
    def vest_vcol(co: Vector, nrm: Vector):
        z_fac = smoothstep(-0.52, 0.14, co.z)
        r = lerp(0.91, 1.00, z_fac)
        g = lerp(0.85, 0.99, z_fac)
        b = lerp(0.83, 0.98, z_fac)
        return (r, g, b)

    apply_vertex_color_fn(mesh, vest_vcol)

    obj = bpy.data.objects.new("Utricle_Saccule_Chamber", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_rim)
    obj.data.materials.append(mat_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Otolith_Macula (Golden-Ochre Macula Gel Bed + Pearl/Gold Adherent Otoconia)
# =============================================================================

def build_otolith_macula(mat_pad, mat_gel, mat_otolith_pearl, mat_otolith_gold):
    """
    Build the delicate golden-ochre sensory macula gel bed resting cleanly on the
    floor of the open cutaway utricle, topped with crisp pearl-white & warm-gold
    faceted calcium carbonate otoconia crystals (+ subtle secondary saccular macula).
    """
    bm = bmesh.new()

    def add_macula_bed(center: Vector, axis_x: Vector, axis_y: Vector, axis_z: Vector,
                       rx: float, ry: float, pad_h: float, gel_h: float, seed: int, num_crystals: int):
        u_rings = 10
        v_segs = 30
        for layer_idx, (z_bot, z_top, scale_xy, mat_id) in enumerate([
            (-pad_h * 0.45, pad_h * 0.55, 1.00, 0),
            (pad_h * 0.35,  pad_h * 0.55 + gel_h, 0.94, 1),
        ]):
            top_rings = []
            bot_rings = []
            for ir in range(1, u_rings + 1):
                rf = ir / u_rings
                t_ring = []
                b_ring = []
                for j in range(v_segs):
                    ang = (j / v_segs) * math.tau
                    kidney = 1.0 + 0.08 * math.sin(ang * 2.0 + 0.6) - 0.05 * math.cos(ang * 3.0)
                    lx = rx * scale_xy * rf * math.cos(ang) * kidney
                    ly = ry * scale_xy * rf * math.sin(ang) * kidney
                    dome = math.sqrt(max(0.0, 1.0 - (rf * 0.94) ** 2))
                    ripple = 0.007 * math.sin(lx * 24.0 + ly * 18.0) if layer_idx == 1 else 0.0
                    zt = z_bot + (z_top - z_bot) * (0.28 + 0.72 * dome) + ripple
                    zb = z_bot + (z_top - z_bot) * 0.12 * (1.0 - dome)
                    t_ring.append(bm.verts.new(center + axis_x * lx + axis_y * ly + axis_z * zt))
                    b_ring.append(bm.verts.new(center + axis_x * lx + axis_y * ly + axis_z * zb))
                top_rings.append(t_ring)
                bot_rings.append(b_ring)

            vt_c = bm.verts.new(center + axis_z * (z_top + (0.005 if layer_idx == 1 else 0.0)))
            vb_c = bm.verts.new(center + axis_z * z_bot)

            for j in range(v_segs):
                jn = (j + 1) % v_segs
                f1 = bm.faces.new((vt_c, top_rings[0][j], top_rings[0][jn]))
                f2 = bm.faces.new((vb_c, bot_rings[0][jn], bot_rings[0][j]))
                f1.material_index = mat_id
                f2.material_index = mat_id

            for ir in range(u_rings - 1):
                for j in range(v_segs):
                    jn = (j + 1) % v_segs
                    ft = bm.faces.new((top_rings[ir][j], top_rings[ir + 1][j], top_rings[ir + 1][jn], top_rings[ir][jn]))
                    fb = bm.faces.new((bot_rings[ir][jn], bot_rings[ir + 1][jn], bot_rings[ir + 1][j], bot_rings[ir][j]))
                    ft.material_index = mat_id
                    fb.material_index = mat_id

            for j in range(v_segs):
                jn = (j + 1) % v_segs
                fr = bm.faces.new((top_rings[-1][j], bot_rings[-1][j], bot_rings[-1][jn], top_rings[-1][jn]))
                fr.material_index = mat_id

        # Crisp faceted hexagonal calcite otoconia crystals
        rng = random.Random(seed)
        for k in range(num_crystals):
            frac = (k + 0.5) / num_crystals
            r_sc = 0.80 * math.sqrt(frac)
            theta = k * 2.3999632 + rng.uniform(-0.18, 0.18)
            lx = rx * 0.88 * r_sc * math.cos(theta)
            ly = ry * 0.84 * r_sc * math.sin(theta)
            dome = math.sqrt(max(0.0, 1.0 - (r_sc * 0.90) ** 2))
            lz = pad_h * 0.55 + gel_h * (0.28 + 0.72 * dome) + 0.010

            c_pos = center + axis_x * lx + axis_y * ly + axis_z * lz

            rad_c = rng.uniform(0.022, 0.036)
            len_c = rad_c * rng.uniform(1.35, 1.85)
            rot_m = (
                Matrix.Rotation(rng.uniform(0, math.tau), 3, "Z")
                @ Matrix.Rotation(rng.uniform(-0.75, 0.75), 3, "X")
                @ Matrix.Rotation(rng.uniform(-0.75, 0.75), 3, "Y")
            )
            basis = Matrix((
                (axis_x.x, axis_y.x, axis_z.x),
                (axis_x.y, axis_y.y, axis_z.y),
                (axis_x.z, axis_y.z, axis_z.z),
            ))
            xform = basis @ rot_m

            n_sides = 6
            r_top = []
            r_bot = []
            for s in range(n_sides):
                a = (s / n_sides) * math.tau
                vx = rad_c * math.cos(a)
                vy = rad_c * math.sin(a)
                r_top.append(bm.verts.new(c_pos + xform @ Vector((vx, vy,  len_c * 0.34))))
                r_bot.append(bm.verts.new(c_pos + xform @ Vector((vx, vy, -len_c * 0.34))))
            vt = bm.verts.new(c_pos + xform @ Vector((0.0, 0.0,  len_c * 0.62)))
            vb = bm.verts.new(c_pos + xform @ Vector((0.0, 0.0, -len_c * 0.62)))

            mat_c = 2 if (k % 3 != 0) else 3
            for s in range(n_sides):
                sn = (s + 1) % n_sides
                f_side = bm.faces.new((r_bot[s], r_bot[sn], r_top[sn], r_top[s]))
                f_top = bm.faces.new((r_top[s], r_top[sn], vt))
                f_bot = bm.faces.new((r_bot[sn], r_bot[s], vb))
                f_side.material_index = mat_c
                f_top.material_index = mat_c
                f_bot.material_index = mat_c

    # Main Utricular Macula: prominently centered on the sunlit floor of the cutaway Utricle!
    u_z = Vector((0.10, 0.76, 0.64)).normalized()
    u_x = Vector((0.96, -0.14, 0.14)).normalized()
    u_y = u_z.cross(u_x).normalized()
    u_x = u_y.cross(u_z).normalized()

    add_macula_bed(
        center=Vector((-0.08, 0.10, -0.22)),
        axis_x=u_x, axis_y=u_y, axis_z=u_z,
        rx=0.26, ry=0.17, pad_h=0.042, gel_h=0.042,
        seed=42, num_crystals=38,
    )

    # Secondary smaller Saccular Macula (vertically oriented on the lower-right saccule wall!)
    s_z = Vector((-0.24, 0.22, 0.94)).normalized()
    s_x = Vector((0.88, 0.45, 0.12)).normalized()
    s_y = s_z.cross(s_x).normalized()
    s_x = s_y.cross(s_z).normalized()

    add_macula_bed(
        center=Vector((0.26, -0.22, -0.20)),
        axis_x=s_x, axis_y=s_y, axis_z=s_z,
        rx=0.13, ry=0.10, pad_h=0.026, gel_h=0.026,
        seed=108, num_crystals=16,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Otolith_Macula")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Otolith_Macula", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_pad)
    obj.data.materials.append(mat_gel)
    obj.data.materials.append(mat_otolith_pearl)
    obj.data.materials.append(mat_otolith_gold)

    for poly in mesh.polygons:
        poly.use_smooth = poly.material_index in (0, 1)
    return obj


# =============================================================================
# 4. Posterior_Canal_Tube (Open-Front Cutaway Glass-Teal Canal + Dilated Ampulla)
# =============================================================================

def posterior_canal_radius_at_s(s: float) -> tuple[float, float]:
    """
    Return (inner_radius, wall_thickness) along geometric arc-length s in [0, 1].
    Includes a prominent bulbous Posterior Ampulla dilation centered at S_AMP.
    """
    base_ri = 0.122
    base_wt = 0.044

    # Prominent bulbous Posterior Ampulla dilation
    amp_bump = 0.112 * math.exp(-((s - S_AMP) / 0.068) ** 2)

    # Smooth organic funnel flare into the Utricle at both ends
    start_flare = 0.032 * math.exp(-((s - 0.08) / 0.06) ** 2)
    end_flare = 0.038 * math.exp(-((0.92 - s) / 0.08) ** 2)
    crus_swell = 0.022 * math.exp(-((s - 0.84) / 0.08) ** 2)

    ri = base_ri + amp_bump + start_flare + end_flare + crus_swell
    wt = base_wt + 0.008 * math.exp(-((s - S_AMP) / 0.08) ** 2)
    return ri, wt


def build_posterior_canal_tube(mat_outer, mat_rim, mat_inner):
    """
    Build `Posterior_Canal_Tube` as a clean, museum-grade double-walled cutaway C-channel
    with a wide +Z front viewing window along its entire main loop & dilated ampulla!
    Starts cleanly flush at the lower-left portal of the Utricle (s=0.075) and ends cleanly
    inside the upper-left Common Crus entry of the Utricle (s=0.935) so ZERO flat slab pokes
    awkwardly through the Utricle floor!
    """
    s_start = 0.092  # Cleanly seated flush against the lower-left exterior of Utricle (zero sliver poke-through!)
    s_end = 0.925    # Cleanly seated into the upper-left posterior Utricle wall
    n_steps = 144
    arc_steps = 30
    rim_steps = 4

    # Wide 144-degree front (+Z) cutaway viewing window: shell covers [0.40*pi, 1.60*pi]
    arc_start = 0.40 * math.pi
    arc_end = 1.60 * math.pi

    bm = bmesh.new()
    rings = []

    n_outer = arc_steps + 1
    n_rim1 = rim_steps - 1
    n_inner = arc_steps + 1
    n_rim2 = rim_steps - 1
    total_loop = n_outer + n_rim1 + n_inner + n_rim2

    seg_mat_ids = []
    for j in range(total_loop):
        if j < arc_steps:
            seg_mat_ids.append(0)  # Translucent-sheen pale slate-teal outer wall (#6FA6B5)
        elif j < arc_steps + rim_steps:
            seg_mat_ids.append(1)  # Frosted ivory-teal beveled cutaway rim
        elif j < arc_steps + rim_steps + arc_steps:
            seg_mat_ids.append(2)  # Luminous warm mist-aqua inner lumen channel
        else:
            seg_mat_ids.append(1)

    ref_front = Vector((0.0, 0.0, 1.0))

    for idx_s in range(n_steps + 1):
        s = lerp(s_start, s_end, idx_s / n_steps)
        center = sample_polyline(_POSTERIOR_ARCLEN, s)
        tangent = tangent_polyline(_POSTERIOR_ARCLEN, s)

        u_axis = ref_front - tangent * ref_front.dot(tangent)
        if u_axis.length < 1e-4:
            u_axis = Vector((1.0, 0.0, 0.0)) - tangent * tangent.x
        u_axis.normalize()
        v_axis = tangent.cross(u_axis).normalized()

        ri, wt = posterior_canal_radius_at_s(s)
        ro = ri + wt

        # Gently widen cutaway window across Ampulla to showcase the Cupula sail
        amp_open = 0.05 * math.pi * math.exp(-((s - S_AMP) / 0.075) ** 2)
        # Gently taper the cutaway rim backward right at the Utricle entry (s near s_start)
        # so the canal seamlessly meets the curved floor of Utricle_Saccule_Chamber!
        entry_blend = 0.14 * math.pi * (1.0 - smoothstep(s_start, s_start + 0.045, s))
        a0 = arc_start + amp_open + entry_blend
        a1 = arc_end - amp_open - entry_blend

        def pt_at(ang, rad):
            return center + (u_axis * math.cos(ang) + v_axis * math.sin(ang)) * rad

        ring = []
        # 1. Outer membranous wall
        for j in range(arc_steps + 1):
            ang = lerp(a0, a1, j / arc_steps)
            micro = 0.002 * math.sin(s * 26.0 + ang * 2.0)
            ring.append(bm.verts.new(pt_at(ang, ro + micro)))

        # 2. Rounded bevel rim 1
        p_oe = pt_at(a1, ro)
        p_ie = pt_at(a1, ri)
        mid_e = 0.5 * (p_oe + p_ie)
        half_e = 0.5 * (p_oe - p_ie)
        tan_e = (-u_axis * math.sin(a1) + v_axis * math.cos(a1)).normalized()
        for ir in range(1, rim_steps):
            a = (ir / rim_steps) * math.pi
            ring.append(bm.verts.new(mid_e + half_e * math.cos(a) + tan_e * (wt * 0.42 * math.sin(a))))

        # 3. Inner lumen channel
        for j in range(arc_steps, -1, -1):
            ang = lerp(a0, a1, j / arc_steps)
            ring.append(bm.verts.new(pt_at(ang, ri)))

        # 4. Rounded bevel rim 2
        p_is = pt_at(a0, ri)
        p_os = pt_at(a0, ro)
        mid_s = 0.5 * (p_os + p_is)
        half_s = 0.5 * (p_is - p_os)
        tan_s = (u_axis * math.sin(a0) - v_axis * math.cos(a0)).normalized()
        for ir in range(1, rim_steps):
            a = (ir / rim_steps) * math.pi
            ring.append(bm.verts.new(mid_s + half_s * math.cos(a) + tan_s * (wt * 0.42 * math.sin(a))))

        rings.append(ring)

    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = seg_mat_ids[j]

    for end_idx, rev in [(0, False), (-1, True)]:
        rE = rings[end_idx]
        for j in range(arc_steps):
            o0 = rE[j]
            o1 = rE[j + 1]
            i0 = rE[n_outer + n_rim1 + (arc_steps - j)]
            i1 = rE[n_outer + n_rim1 + (arc_steps - j - 1)]
            verts = (o0, o1, i1, i0) if rev else (o0, i0, i1, o1)
            f = bm.faces.new(verts)
            f.material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Posterior_Canal_Tube")
    bm.to_mesh(mesh)
    bm.free()

    def canal_vcol(co: Vector, nrm: Vector):
        z_fac = smoothstep(-0.46, 0.26, co.z)
        r = lerp(0.90, 1.00, z_fac)
        g = lerp(0.93, 1.00, z_fac)
        b = lerp(0.95, 1.00, z_fac)
        return (r, g, b)

    apply_vertex_color_fn(mesh, canal_vcol)

    obj = bpy.data.objects.new("Posterior_Canal_Tube", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_rim)
    obj.data.materials.append(mat_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Superior_Lateral_Canals (Orthogonal Superior + Lateral Semicircular Canals)
# =============================================================================

def build_superior_lateral_canals(mat_canal_body):
    """
    Build the other two orthogonal semicircular canals (`Superior_Lateral_Canals`, origin [0, 0, 0]):
      - Superior (Anterior) Semicircular Canal arching tall upward (+Y) from Common Crus to Superior Ampulla
      - Lateral (Horizontal) Semicircular Canal looping horizontally outward (+Z / -X) in the XZ plane
    Smooth continuous organic material with subtle vertex-color warmth at the bulbous ampullae (no harsh stripes!).
    """
    bm = bmesh.new()

    def add_organic_canal(raw_pts, base_r: float, amp_t: float, amp_extra: float,
                          n_steps: int = 88, r_steps: int = 26, init_up: Vector = Vector((0.0, 0.0, 1.0))):
        pts = resample_spline_arc_length(raw_pts, n_steps + 1)
        _, normals, binormals = compute_parallel_transport_frames(pts, init_up=init_up)

        rings = []
        for k, p in enumerate(pts):
            t = k / n_steps
            amp_env = math.exp(-((t - amp_t) / 0.078) ** 2)
            end_flare = 0.024 * (math.exp(-(t / 0.07) ** 2) + math.exp(-((1.0 - t) / 0.07) ** 2))
            rad = base_r + amp_extra * amp_env + end_flare

            ni = normals[k]
            bi = binormals[k]
            ring = []
            for j in range(r_steps):
                ang = (j / r_steps) * math.tau
                flute = 1.0 + 0.016 * math.sin(ang * 2.0 + t * 8.0)
                pt = p + (ni * math.cos(ang) + bi * math.sin(ang)) * (rad * flute)
                ring.append(bm.verts.new(pt))
            rings.append(ring)

        for k in range(len(rings) - 1):
            rA = rings[k]
            rB = rings[k + 1]
            for j in range(r_steps):
                jn = (j + 1) % r_steps
                f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
                f.material_index = 0

        for r_end, p_end, rev in [(rings[0], pts[0], True), (rings[-1], pts[-1], False)]:
            vc = bm.verts.new(p_end)
            for j in range(r_steps):
                jn = (j + 1) % r_steps
                verts = (r_end[jn], r_end[j], vc) if rev else (r_end[j], r_end[jn], vc)
                f = bm.faces.new(verts)
                f.material_index = 0

    # Superior (Anterior) Canal
    add_organic_canal(
        SUPERIOR_CANAL_RAW,
        base_r=0.122,
        amp_t=0.88,
        amp_extra=0.072,
        n_steps=90,
        r_steps=26,
        init_up=Vector((0.0, 0.0, 1.0)),
    )

    # Lateral (Horizontal) Canal
    add_organic_canal(
        LATERAL_CANAL_RAW,
        base_r=0.104,
        amp_t=0.11,
        amp_extra=0.058,
        n_steps=82,
        r_steps=24,
        init_up=Vector((0.0, 1.0, 0.0)),
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Superior_Lateral_Canals")
    bm.to_mesh(mesh)
    bm.free()

    # Smooth warm ivory-peach near vestibule & ampullae -> refined pale slate-teal along outer gyroscope arches!
    sup_amp_pos = Vector((0.14, 0.68, -0.06))
    lat_amp_pos = Vector((-0.52, 0.48, 0.14))

    def ortho_vcol(co: Vector, nrm: Vector):
        dist_utricle = (co - Vector((-0.10, 0.34, 0.0))).length
        cool_fac = smoothstep(0.32, 1.45, dist_utricle)
        # Subtle warm coral-ivory blush right on the Superior & Lateral ampulla swellings!
        amp_blush = max(
            math.exp(-((co - sup_amp_pos).length / 0.26) ** 2),
            math.exp(-((co - lat_amp_pos).length / 0.24) ** 2),
        ) * 0.26
        r = min(1.0, lerp(1.00, 0.87, cool_fac) + amp_blush * 0.14)
        g = min(1.0, lerp(0.95, 0.96, cool_fac) - amp_blush * 0.04)
        b = min(1.0, lerp(0.90, 1.00, cool_fac) - amp_blush * 0.10)
        return (r, g, b)

    apply_vertex_color_fn(mesh, ortho_vcol)

    obj = bpy.data.objects.new("Superior_Lateral_Canals", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_canal_body)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Ampulla_Cupula_Crest (Origin STRICTLY at Base/Crista of Posterior Ampulla!)
# =============================================================================

def build_ampulla_cupula_crest(mat_crista, mat_cupula):
    """
    Build `Ampulla_Cupula_Crest` with its object origin STRICTLY at the base/crista
    of the posterior canal ampulla, seated cleanly INSIDE the inner ampullary lumen
    (zero poke-through!) so Three.js `rotation.z` (±0.42 rad) bends the translucent
    coral-amber cupula sail smoothly along endolymph flow!
    """
    amp_center = sample_polyline(_POSTERIOR_ARCLEN, S_AMP)
    tangent = tangent_polyline(_POSTERIOR_ARCLEN, S_AMP)

    ref_front = Vector((0.0, 0.0, 1.0))
    u_axis = (ref_front - tangent * ref_front.dot(tangent)).normalized()  # ~ +Z
    v_axis = tangent.cross(u_axis).normalized()  # Across lumen in XY plane (left-upward)

    ri, _ = posterior_canal_radius_at_s(S_AMP)

    # Seat origin cleanly INSIDE the curved medial ampullary lumen wall (zero rim grazing!)
    origin_world = amp_center - v_axis * (ri * 0.78) - u_axis * 0.085

    dir_h = v_axis.normalized()
    dir_t = tangent.normalized()
    dir_z = u_axis.normalized()

    bm = bmesh.new()

    # 1. Muted Terracotta Sensory Crista Ampullaris Saddle Pad (mat 0)
    u_seg = 12
    v_seg = 24
    crista_rings = []
    for iu in range(1, u_seg + 1):
        hf = iu / u_seg
        ring = []
        profile = math.sin(hf * math.pi * 0.86) ** 0.72
        h_val = -0.014 + hf * 0.088
        rt = 0.074 * profile + 0.012
        rz = 0.112 * profile + 0.014
        for j in range(v_seg):
            ang = (j / v_seg) * math.tau
            pt = dir_h * h_val + dir_t * (rt * math.cos(ang)) + dir_z * (rz * math.sin(ang))
            ring.append(bm.verts.new(pt))
        crista_rings.append(ring)

    v_c_bot = bm.verts.new(dir_h * -0.016)
    v_c_top = bm.verts.new(dir_h * 0.078)
    for j in range(v_seg):
        jn = (j + 1) % v_seg
        f0 = bm.faces.new((v_c_bot, crista_rings[0][jn], crista_rings[0][j]))
        f1 = bm.faces.new((crista_rings[-1][j], crista_rings[-1][jn], v_c_top))
        f0.material_index = 0
        f1.material_index = 0
    for iu in range(len(crista_rings) - 1):
        for j in range(v_seg):
            jn = (j + 1) % v_seg
            f = bm.faces.new((crista_rings[iu][j], crista_rings[iu][jn], crista_rings[iu + 1][jn], crista_rings[iu + 1][j]))
            f.material_index = 0

    # 2. Translucent Coral-Amber Gelatinous Cupula Sail (mat 1)
    # Full, luminous dome-fin sail rising across the entire ampullary lumen!
    sail_h_min = 0.050
    sail_h_max = ri * 1.72
    h_steps = 24
    c_steps = 30

    sail_rings = []
    for ih in range(h_steps + 1):
        hf = ih / h_steps
        h_val = lerp(sail_h_min, sail_h_max, hf)

        # Rounded translucent gelatinous dome-sail cross-section (not a sharp cone!)
        dome_env = math.sqrt(max(0.03, 1.0 - (max(0.0, (hf - 0.18) / 0.85) ** 2.4)))
        half_t = 0.058 * dome_env * (1.0 - 0.35 * hf) + 0.010
        half_z = 0.145 * math.sin(0.28 * math.pi + hf * 0.68 * math.pi) * (0.45 + 0.55 * dome_env)
        half_z = max(0.016, half_z)

        lean_t = 0.014 * math.sin(hf * math.pi)

        ring = []
        for j in range(c_steps):
            ang = (j / c_steps) * math.tau
            pleat = 1.0 + 0.028 * math.sin(ang * 6.0) * math.sin(hf * math.pi)
            pt = (
                dir_h * h_val
                + dir_t * (lean_t + half_t * math.cos(ang) * pleat)
                + dir_z * (half_z * math.sin(ang) * pleat)
            )
            ring.append(bm.verts.new(pt))
        sail_rings.append(ring)

    for ih in range(len(sail_rings) - 1):
        for j in range(c_steps):
            jn = (j + 1) % c_steps
            f = bm.faces.new((sail_rings[ih][j], sail_rings[ih][jn], sail_rings[ih + 1][jn], sail_rings[ih + 1][j]))
            f.material_index = 1

    v_s_tip = bm.verts.new(dir_h * (sail_h_max + 0.014) + dir_t * 0.005)
    v_s_bot = bm.verts.new(dir_h * (sail_h_min - 0.008))
    for j in range(c_steps):
        jn = (j + 1) % c_steps
        ft = bm.faces.new((sail_rings[-1][j], sail_rings[-1][jn], v_s_tip))
        fb = bm.faces.new((sail_rings[0][jn], sail_rings[0][j], v_s_bot))
        ft.material_index = 1
        fb.material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Ampulla_Cupula_Crest")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Ampulla_Cupula_Crest", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = origin_world
    obj.data.materials.append(mat_crista)
    obj.data.materials.append(mat_cupula)
    smooth_mesh(obj)
    return obj, origin_world, dir_t, dir_h


# =============================================================================
# 7. Bony_Labyrinth_Rim (Sculpted Pale Bone-Ivory Cutaway Cradling Rim)
# =============================================================================

def build_bony_labyrinth_rim(mat_bone_outer, mat_bone_cut, mat_bone_inner):
    """
    Sculpt a refined pale bone-ivory petrous cutaway cradling rim framing ONLY the
    back and lower contour of the vestibule & basal cochlea (museum-grade anatomical
    depth with zero dark crevice shadows and zero obstruction of any semicircular canal arc!).
    """
    bm = bmesh.new()

    u_steps = 48
    v_steps = 24
    rim_steps = 4

    # Sweeps gracefully behind the vestibule and beneath the basal cochlea turn
    cradle_spine = [
        (-0.56,  0.48, -0.46),  # Upper-left petrous crest behind Common Crus
        (-0.14,  0.14, -0.52),  # Behind central Utricle
        ( 0.28, -0.24, -0.50),  # Behind Saccule / vestibular floor
        ( 0.84, -0.34, -0.48),  # Cradling lower-back Cochlea base
        ( 1.38, -0.14, -0.40),  # Tapered right-medial petrous lip
    ]

    def cradle_pt(u: float, phi: float, offset_n: float) -> Vector:
        c = catmull_rom_sample(cradle_spine, u)
        c0 = catmull_rom_sample(cradle_spine, max(0.0, u - 0.015))
        c1 = catmull_rom_sample(cradle_spine, min(1.0, u + 0.015))
        t_dir = (c1 - c0).normalized()
        w_dir = Vector((-t_dir.y, t_dir.x, 0.0))
        if w_dir.length < 1e-4:
            w_dir = Vector((0.0, 1.0, 0.0))
        w_dir.normalize()

        env = math.sin(u * math.pi) ** 0.62
        half_w = 0.62 * env + 0.08
        cup_depth = 0.34 * env + 0.05

        co = math.cos(phi)
        si = math.sin(phi)
        undul = 0.016 * math.sin(u * 13.0 + phi * 2.5) * env

        nx = cup_depth * co
        nz = -half_w * si
        nl = math.hypot(nx, nz)
        if nl > 1e-5:
            nx /= nl
            nz /= nl
        else:
            nx, nz = co, -si

        return Vector((
            c.x + w_dir.x * (half_w * co + (offset_n + undul) * nx),
            c.y + w_dir.y * (half_w * co + (offset_n + undul) * nx),
            c.z - cup_depth * si + (offset_n + undul) * nz,
        ))

    phi_start = 0.10 * math.pi
    phi_end = 0.90 * math.pi
    bone_t = 0.105

    rings = []
    n_out = v_steps + 1
    n_r1 = rim_steps - 1
    n_in = v_steps + 1
    n_r2 = rim_steps - 1
    total_loop = n_out + n_r1 + n_in + n_r2

    seg_mats = []
    for j in range(total_loop):
        if j < v_steps:
            seg_mats.append(0)
        elif j < v_steps + rim_steps:
            seg_mats.append(1)
        elif j < v_steps + rim_steps + v_steps:
            seg_mats.append(2)
        else:
            seg_mats.append(1)

    for iu in range(u_steps + 1):
        u = lerp(0.03, 0.97, iu / u_steps)
        t_eff = bone_t * (0.55 + 0.45 * math.sin(u * math.pi))
        ring = []

        for iv in range(v_steps + 1):
            phi = lerp(phi_start, phi_end, iv / v_steps)
            ring.append(bm.verts.new(cradle_pt(u, phi, t_eff * 0.6)))

        po = cradle_pt(u, phi_end, t_eff * 0.6)
        pi = cradle_pt(u, phi_end, -t_eff * 0.4)
        mid = 0.5 * (po + pi)
        hlf = 0.5 * (po - pi)
        fwd = Vector((0.0, 0.0, 1.0)) * (t_eff * 0.36)
        for ir in range(1, rim_steps):
            a = (ir / rim_steps) * math.pi
            ring.append(bm.verts.new(mid + hlf * math.cos(a) + fwd * math.sin(a)))

        for iv in range(v_steps, -1, -1):
            phi = lerp(phi_start, phi_end, iv / v_steps)
            ring.append(bm.verts.new(cradle_pt(u, phi, -t_eff * 0.4)))

        pi2 = cradle_pt(u, phi_start, -t_eff * 0.4)
        po2 = cradle_pt(u, phi_start, t_eff * 0.6)
        mid2 = 0.5 * (po2 + pi2)
        hlf2 = 0.5 * (pi2 - po2)
        for ir in range(1, rim_steps):
            a = (ir / rim_steps) * math.pi
            ring.append(bm.verts.new(mid2 + hlf2 * math.cos(a) + fwd * math.sin(a)))

        rings.append(ring)

    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = seg_mats[j]

    for end_idx, rev in [(0, False), (-1, True)]:
        rE = rings[end_idx]
        for j in range(v_steps):
            o0 = rE[j]
            o1 = rE[j + 1]
            i0 = rE[n_out + n_r1 + (v_steps - j)]
            i1 = rE[n_out + n_r1 + (v_steps - j - 1)]
            verts = (o0, o1, i1, i0) if rev else (o0, i0, i1, o1)
            f = bm.faces.new(verts)
            f.material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Bony_Labyrinth_Rim")
    bm.to_mesh(mesh)
    bm.free()

    def bone_vcol(co: Vector, nrm: Vector):
        z_fac = smoothstep(-0.92, -0.22, co.z)
        grain = 0.022 * math.sin(co.x * 16.0 + co.y * 14.0) * math.cos(co.z * 18.0)
        r = min(1.0, max(0.86, lerp(0.90, 1.00, z_fac) + grain))
        g = min(1.0, max(0.84, lerp(0.88, 0.99, z_fac) + grain * 0.8))
        b = min(1.0, max(0.81, lerp(0.85, 0.97, z_fac) + grain * 0.6))
        return (r, g, b)

    apply_vertex_color_fn(mesh, bone_vcol)

    obj = bpy.data.objects.new("Bony_Labyrinth_Rim", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bone_outer)
    obj.data.materials.append(mat_bone_cut)
    obj.data.materials.append(mat_bone_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Main Assembly, Diagnostics, Export & Studio Preview Renderer
# =============================================================================

def build_ear(output_path: str, preview_path: str | None = None):
    clear_scene()

    # -------------------------------------------------------------------------
    # Locked Museum-Grade Anatomical Atlas Palette (Harmonized with #F6F5F0)
    # -------------------------------------------------------------------------
    mat_cochlea = make_material(
        "Mat_Cochlea_IvoryPeach",
        hex_rgb("#E8C0A4"),
        roughness=0.38, coat=0.22, coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_nerve = make_material(
        "Mat_Vestibular_Nerve",
        hex_rgb("#EADBB9"),
        roughness=0.46, coat=0.14, coat_roughness=0.28,
        use_vertex_color=True,
    )
    mat_nerve_cut = make_material(
        "Mat_Nerve_CutFace",
        hex_rgb("#F3E8D0"),
        roughness=0.52, coat=0.08,
        use_vertex_color=True,
    )

    mat_vest_outer = make_material(
        "Mat_Vestibule_IvoryRose",
        hex_rgb("#DFB4A3"),
        roughness=0.36, coat=0.26, coat_roughness=0.20,
        use_vertex_color=True,
    )
    mat_vest_rim = make_material(
        "Mat_Vestibule_CutRim",
        hex_rgb("#F5ECE4"),
        roughness=0.38, coat=0.18,
        use_vertex_color=True,
    )
    mat_vest_inner = make_material(
        "Mat_Vestibule_InnerCavity",
        hex_rgb("#EED0C4"),
        roughness=0.42, coat=0.20,
        use_vertex_color=True,
    )

    mat_macula_pad = make_material(
        "Mat_Macula_SensoryPad",
        hex_rgb("#C97F56"),
        roughness=0.46, coat=0.15,
    )
    mat_macula_gel = make_material(
        "Mat_Macula_GoldenGel",
        hex_rgb("#E7B65A"),
        roughness=0.22, alpha=0.86, coat=0.52, coat_roughness=0.14,
        emission=hex_rgb("#ECBF68"), emission_strength=0.06,
    )
    mat_otolith_pearl = make_material(
        "Mat_Otolith_Pearl",
        hex_rgb("#FCF7E9"),
        roughness=0.18, coat=0.58, coat_roughness=0.12,
    )
    mat_otolith_gold = make_material(
        "Mat_Otolith_WarmGold",
        hex_rgb("#F0CF82"),
        roughness=0.20, coat=0.58, coat_roughness=0.12,
    )

    mat_post_outer = make_material(
        "Mat_PosteriorCanal_SlateTeal",
        hex_rgb("#6FA6B5"),
        roughness=0.22, coat=0.56, coat_roughness=0.13,
        use_vertex_color=True,
    )
    mat_post_rim = make_material(
        "Mat_PosteriorCanal_FrostedRim",
        hex_rgb("#D9ECF1"),
        roughness=0.28, coat=0.36,
        use_vertex_color=True,
    )
    mat_post_inner = make_material(
        "Mat_PosteriorCanal_InnerLumen",
        hex_rgb("#E3EFEF"),
        roughness=0.30, coat=0.28,
        use_vertex_color=True,
    )

    mat_ortho_canals = make_material(
        "Mat_OrthoCanals_IvoryTeal",
        hex_rgb("#9BC1CA"),
        roughness=0.26, coat=0.46, coat_roughness=0.15,
        use_vertex_color=True,
    )

    mat_crista = make_material(
        "Mat_Crista_Terracotta",
        hex_rgb("#C46B53"),
        roughness=0.44, coat=0.16,
    )
    mat_cupula = make_material(
        "Mat_Cupula_CoralAmber",
        hex_rgb("#EF8B55"),
        roughness=0.18, alpha=0.82, coat=0.56, coat_roughness=0.12,
        emission=hex_rgb("#F29560"), emission_strength=0.12,
    )

    mat_bone_outer = make_material(
        "Mat_BonyRim_IvoryOuter",
        hex_rgb("#EEE5D6"),
        roughness=0.50, coat=0.10,
        use_vertex_color=True,
    )
    mat_bone_cut = make_material(
        "Mat_BonyRim_CutMargin",
        hex_rgb("#E1D5C0"),
        roughness=0.56, coat=0.06,
        use_vertex_color=True,
    )
    mat_bone_inner = make_material(
        "Mat_BonyRim_Perilymph",
        hex_rgb("#DBCEB8"),
        roughness=0.52, coat=0.08,
        use_vertex_color=True,
    )

    # -------------------------------------------------------------------------
    # Build All 7 Exact Named Meshes
    # -------------------------------------------------------------------------
    build_cochlea_and_nerve(mat_cochlea, mat_nerve, mat_nerve_cut)
    build_utricle_saccule_chamber(mat_vest_outer, mat_vest_rim, mat_vest_inner)
    build_otolith_macula(mat_macula_pad, mat_macula_gel, mat_otolith_pearl, mat_otolith_gold)
    build_posterior_canal_tube(mat_post_outer, mat_post_rim, mat_post_inner)
    build_superior_lateral_canals(mat_ortho_canals)
    _, cupula_origin, cupula_tan, cupula_up = build_ampulla_cupula_crest(mat_crista, mat_cupula)
    build_bony_labyrinth_rim(mat_bone_outer, mat_bone_cut, mat_bone_inner)

    # -------------------------------------------------------------------------
    # Diagnostics: Bounding Box, Mesh Table & Exact Three.js Coordinates
    # -------------------------------------------------------------------------
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    print(f"[NH MNK] Inner Ear Mesh Count = {len(mesh_objs)}")
    for obj in mesh_objs:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)
        print(
            f"  Mesh: {obj.name:26s} | verts={len(obj.data.vertices):5d} | "
            f"polys={len(obj.data.polygons):5d} | origin=({obj.location.x:.3f}, {obj.location.y:.3f}, {obj.location.z:.3f})"
        )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Ear BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f})"
    )

    print(f"[NH MNK] Geometric ArcLen Landmarks: S_AMP={S_AMP:.3f}, S_TROUGH={S_TROUGH:.3f}, S_CRUS={S_CRUS:.3f}")
    print(f"[NH MNK] Ampulla_Cupula_Crest origin=({cupula_origin.x:.3f}, {cupula_origin.y:.3f}, {cupula_origin.z:.3f}) "
          f"tan=({cupula_tan.x:.3f}, {cupula_tan.y:.3f}, {cupula_tan.z:.3f}) "
          f"sailUp=({cupula_up.x:.3f}, {cupula_up.y:.3f}, {cupula_up.z:.3f})")

    print("[NH MNK] posteriorCanalSpline (21 calibrated points for Three.js CatmullRomCurve3.getPoint(t)):")
    for idx, pt in enumerate(POSTERIOR_SPLINE_CLINICAL):
        t_val = idx / (len(POSTERIOR_SPLINE_CLINICAL) - 1)
        print(f"  [{pt.x:7.3f}, {pt.y:7.3f}, {pt.z:7.3f}],  // t={t_val:.2f}")

    # -------------------------------------------------------------------------
    # Export Clean GLB (export_yup=False -> Blender XYZ = Three.js XYZ)
    # -------------------------------------------------------------------------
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
    print(f"[NH MNK] Exported Ear GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_preview(preview_path)


def look_at_y_up(cam_pos: Vector, target: Vector) -> Matrix:
    """Build a right-handed camera matrix with +Y strictly UP (matching Three.js)."""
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
    """
    Render BOTH:
      1. Front Anatomical Atlas Overview on #F6F5F0 warm paper
      2. 35-degree Oblique Close-Up on Posterior Canal + Ampulla Cupula + Utricle Cutaway
    """
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.90

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight",  ( 4.0,  4.4,  6.2), (0.0, 0.1, 0.0), 420.0, 4.4, "#FFF8EE")
    add_area_light("FillLight", (-5.0, -0.8,  5.2), (0.0, 0.0, 0.0), 210.0, 5.5, "#E8F2F6")
    add_area_light("RimLight",  ( 0.4,  4.6, -5.4), (0.0, 0.1, 0.0), 230.0, 4.2, "#FCE9D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.0

    # Render 1: Front Overview (+Y UP)
    cam_target = Vector((0.05, 0.12, 0.0))
    cam_obj.matrix_world = look_at_y_up(Vector((0.05, 0.14, 7.2)), cam_target)
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Front Overview -> {preview_path}")

    # Render 2: 35-degree Oblique Close-Up on Posterior Canal + Ampulla Cupula + Utricle Cutaway
    base, ext = os.path.splitext(preview_path)
    closeup_path = f"{base}_closeup{ext}"
    focus = Vector((-0.78, -0.44, -0.02))
    dist = 4.05
    yaw = math.radians(35.0)
    pitch = math.radians(14.0)
    cam_pos = focus + Vector((
        dist * math.cos(pitch) * math.sin(yaw),
        dist * math.sin(pitch),
        dist * math.cos(pitch) * math.cos(yaw),
    ))
    cam_obj.matrix_world = look_at_y_up(cam_pos, focus)
    scene.render.filepath = closeup_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered 35-deg Oblique Close-Up -> {closeup_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "ear.glb")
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
    build_ear(out, preview_path=preview)
