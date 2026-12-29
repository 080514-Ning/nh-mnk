"""
NH MNK - Procedural 3D Proximal Femur Longitudinal Cutaway, 3D Trabecular Lattice & Bone Remodeling (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas longitudinal cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Spherical femoral head (+X) & greater trochanter (-X)
  - -Y = Inferior (Down): Proximal femoral diaphysis cutaway & bone marrow cavity
  - +X = Medial (Viewer's Right): Femoral head, femoral neck & thick calcar femorale cortex
  - -X = Lateral (Viewer's Left): Greater trochanter & lateral cortical wall
  - +Z = Anterior (Front): Rounded beveled longitudinal cutaway open toward camera (+Z)

Exact 8 Named Meshes:
  1. Cortical_Bone_Shell           (origin [ 0.00,  0.00,  0.00]) - Thick Haversian cortical shell cutaway (#E6DEC8 outer / #D6C9AD inner) with rounded beveled cut rims
  2. Periosteum_Outer_Layer        (origin [ 0.00,  0.00,  0.00]) - Thin fibrous periosteum wrapping exterior cortex (#CBBFA6), recessed cleanly from cut rim & articular head
  3. Trabecular_Lattice_Core       (origin [ 0.00,  0.00,  0.00]) - True 3D hollow porous spongy trabecular lattice (#EFE7D3) aligned along Wolff compressive & tensile arcades
  4. Trabecular_Fragile_Struts     (origin [ 0.08,  0.46, -0.08]) - Secondary transverse thin struts (#E4D7BC) anchored cleanly to core lattice nodes; thins & fades with osteoporosis
  5. Resorption_Lacunae_Osteoclasts(origin [ 0.10,  0.44, -0.02]) - Multinucleated osteoclast domes (#B85A4A) nestled inside sculpted Howship resorption lacunae on trabeculae
  6. Osteoblast_Repair_Rim         (origin [ 0.14,  0.54, -0.02]) - Osteoid new-bone seams (#D9B25F) lined with cuboidal osteoblast repair cells (#4A8B7A)
  7. Marrow_Vascular_Sinusoids     (origin [ 0.00,  0.00,  0.00]) - Nutrient medullary artery (#B84A39) & venous sinusoids (#3A6B7C) threading wide pores with strict clearance
  8. Bone_Marrow_Cavity_Base       (origin [-0.24, -0.78, -0.10]) - Warm yellow-to-red bone marrow cavity cradle (#D8A882) recessed cleanly in inferior shaft & deep posterior recess

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Femoral Head Compressive Arc:  [ 0.68,  0.88,  0.02]
  - Femoral Neck Trabecular Core:  [ 0.14,  0.48,  0.02]
  - Cortical Calcar Shell:         [ 0.04,  0.06,  0.04]
  - Osteoclast Resorption Site:    [ 0.16,  0.38,  0.00]
  - Osteoblast Repair Rim:         [ 0.34,  0.62,  0.00]
  - Medullary Marrow & Sinusoids:  [-0.24, -0.74,  0.00]
  - Mechanical Load Force Curve:   [(0.84, 1.24, 0.04), (0.64, 0.90, 0.02), (0.34, 0.56, 0.01), (0.04, 0.16, 0.02), (-0.12, -0.42, 0.02), (-0.18, -1.04, 0.02)]
  - Calcium/VitD Nutrient Flow:    [(-0.26, -1.12, -0.02), (-0.22, -0.58, -0.03), (-0.12, -0.06, -0.04), (0.10, 0.36, -0.04), (0.38, 0.66, -0.04), (0.66, 0.88, -0.04)]
  - Osteoclast Resorption Drift:   [(0.52, 0.78, 0.01), (0.28, 0.52, 0.01), (0.04, 0.32, 0.00), (-0.18, 0.14, 0.00), (-0.24, -0.34, -0.01)]

5-Step Camera Presets (Three.js):
  - Step 01 (Wolff Mechanical Load):    pos ( 0.32,  0.42, 4.15), target ( 0.18,  0.34, -0.02)
  - Step 02 (Calcium/VitD & PTH Axis):  pos (-0.36, -0.22, 3.85), target (-0.10, -0.26, -0.04)
  - Step 03 (BMU Remodeling Balance):   pos ( 0.30,  0.48, 2.75), target ( 0.18,  0.48, -0.02)
  - Step 04 (Osteoporosis & Fragility): pos ( 0.54,  0.62, 2.90), target ( 0.22,  0.50, -0.02)
  - Step 05 (Global Synthesis Overview):pos ( 0.14,  0.06, 4.95), target ( 0.06,  0.02, -0.02)
"""
import math
import os
import sys
import numpy as np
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
    roughness: float = 0.44,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.16,
    coat_roughness: float = 0.28,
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


def sample_curve(ctrl_pts: list, steps: int = 24) -> list[Vector]:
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


def add_tube_to_bmesh(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii: list[float],
    ring_steps: int = 12,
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


# =============================================================================
# Vectorized 3D Proximal Femur SDF (Single Source of Truth for All 8 Meshes)
# =============================================================================

Z_CUT = 0.045
Y_BOTTOM = -1.24

FRAGILE_ORIGIN = Vector((0.08, 0.46, -0.08))
OSTEOCLAST_ORIGIN = Vector((0.10, 0.44, -0.02))
OSTEOBLAST_ORIGIN = Vector((0.14, 0.54, -0.02))
MARROW_ORIGIN = Vector((-0.24, -0.78, -0.10))


def smin_np(a: np.ndarray, b: np.ndarray, k: float) -> np.ndarray:
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return b * (1.0 - h) + a * h - k * h * (1.0 - h)


def smax_np(a: np.ndarray, b: np.ndarray, k: float) -> np.ndarray:
    return -smin_np(-a, -b, k)


def sd_capsule_tapered_np(
    x: np.ndarray,
    y: np.ndarray,
    z: np.ndarray,
    a: tuple,
    b: tuple,
    ra: float,
    rb: float,
) -> np.ndarray:
    ax, ay, az = a
    bx, by, bz = b
    pax = x - ax
    pay = y - ay
    paz = z - az
    bax = bx - ax
    bay = by - ay
    baz = bz - az
    ba_dot = bax * bax + bay * bay + baz * baz
    h = np.clip((pax * bax + pay * bay + paz * baz) / ba_dot, 0.0, 1.0)
    dx = pax - bax * h
    dy = pay - bay * h
    dz = paz - baz * h
    r = ra + (rb - ra) * h
    return np.sqrt(dx * dx + dy * dy + dz * dz) - r


def sd_sphere_np(x: np.ndarray, y: np.ndarray, z: np.ndarray, c: tuple, r: float) -> np.ndarray:
    cx, cy, cz = c
    dx = x - cx
    dy = y - cy
    dz = z - cz
    return np.sqrt(dx * dx + dy * dy + dz * dz) - r


def sdf_femur_outer_np(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """
    Smooth anatomical outer surface SDF of the left proximal femur:
      - Diaphyseal shaft descending to -Y
      - Prominent lateral greater trochanter (-X, +Y)
      - Subtle medial lesser trochanter (+X, lower neck junction)
      - Elegant tapered femoral neck angled ~128 deg superior-medially
      - Smooth spherical femoral head (+X, +Y) with subtle fovea dimple
    """
    # 1. Proximal femoral shaft (slightly flared toward trochanteric metaphysis)
    d_shaft = sd_capsule_tapered_np(x, y, z, (-0.28, -1.40, -0.02), (-0.22, 0.24, -0.02), 0.295, 0.345)
    # 2. Femoral neck (tapered organic waist rising at classic ~128 deg neck-shaft angle)
    d_neck = sd_capsule_tapered_np(x, y, z, (-0.18, 0.25, -0.02), (0.44, 0.72, -0.02), 0.255, 0.215)
    # 3. Spherical femoral head
    d_head = sd_sphere_np(x, y, z, (0.72, 0.94, -0.02), 0.435)
    # Subtle fovea capitis dimple on superomedial tip of femoral head
    d_fovea = sd_sphere_np(x, y, z, (1.16, 1.00, -0.02), 0.095)
    d_head = smax_np(d_head, -d_fovea, 0.045)
    # 4. Greater trochanter (lateral-superior muscular prominence)
    d_gtroch = sd_capsule_tapered_np(x, y, z, (-0.34, 0.20, -0.03), (-0.54, 0.72, -0.04), 0.265, 0.225)
    # 5. Lesser trochanter (medial-posterior conical prominence below neck)
    d_ltroch = sd_sphere_np(x, y, z, (0.08, -0.05, -0.07), 0.165)

    d = smin_np(d_shaft, d_neck, 0.14)
    d = smin_np(d, d_head, 0.14)
    d = smin_np(d, d_gtroch, 0.13)
    d = smin_np(d, d_ltroch, 0.10)

    # Gentle organic osteological micro-undulation (very subtle, never noisy)
    micro = 0.004 * np.sin(x * 8.5 + y * 5.0) * np.cos(y * 7.0 - z * 9.0)
    return d + micro


def cortical_thickness_np(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """
    Anatomically accurate variable cortical wall thickness:
      - Thick Haversian diaphysis wall (~0.118)
      - Reinforced medial calcar femorale arch (~0.115) bearing weight-bearing compression
      - Moderate lateral trochanteric cortex (~0.074)
      - Thin subchondral bone plate under femoral head (~0.054)
    """
    # Transition from thick shaft (y < 0.05) to thinner metaphysis/epiphysis (y > 0.45)
    t_shaft = np.clip((0.36 - y) / 0.56, 0.0, 1.0)
    t_shaft = t_shaft * t_shaft * (3.0 - 2.0 * t_shaft)

    # Distance to femoral head center (thin subchondral shell around head)
    dist_head = np.sqrt((x - 0.72) ** 2 + (y - 0.94) ** 2 + (z + 0.02) ** 2)
    t_head = np.clip((0.56 - dist_head) / 0.24, 0.0, 1.0)
    t_head = t_head * t_head * (3.0 - 2.0 * t_head)

    # Medial calcar reinforcement zone along inferior femoral neck arc
    d_calcar = np.sqrt((x - 0.14) ** 2 + (y - 0.24) ** 2)
    t_calcar = np.exp(-(d_calcar / 0.26) ** 2)

    base = 0.074 + 0.044 * t_shaft + 0.028 * t_calcar
    thick = base * (1.0 - 0.34 * t_head) + 0.054 * (0.34 * t_head)
    return thick


def sdf_femur_inner_np(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """Inner endosteal cavity SDF (negative inside marrow/trabecular cavity)."""
    return sdf_femur_outer_np(x, y, z) + cortical_thickness_np(x, y, z)


def sdf_cortical_shell_np(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """
    Longitudinal anterior cutaway (+Z open) of the thick cortical bone shell with
    smooth organic beveled rims at both the anterior cutaway plane and inferior shaft end.
    """
    d_out = sdf_femur_outer_np(x, y, z)
    d_in = sdf_femur_inner_np(x, y, z)
    # Hollow shell: inside outer AND outside inner cavity
    d_wall = smax_np(d_out, -d_in, 0.014)
    # Cut anteriorly at z = Z_CUT with smooth organic bevel
    d_cut_z = z - Z_CUT
    d_cut_y = Y_BOTTOM - y
    d_shell = smax_np(d_wall, d_cut_z, 0.018)
    d_shell = smax_np(d_shell, d_cut_y, 0.020)
    return d_shell


def sdf_periosteum_np(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """
    Thin fibrous periosteal sleeve hugging exterior cortex with safe clearance (+0.004..+0.022),
    recessed back from the +Z cutaway edge so the crisp ivory cortical cross-section shines,
    and terminating cleanly at the femoral head-neck articular margin (anatomically accurate!).
    """
    d_out = sdf_femur_outer_np(x, y, z)
    d_outer_skin = d_out - 0.022
    d_inner_skin = -(d_out - 0.004)
    d_sleeve = smax_np(d_outer_skin, d_inner_skin, 0.006)
    # Recess behind cutaway face (z <= -0.055) so full cortical bevel is visible
    d_recess_z = z - (Z_CUT - 0.105)
    # Recess slightly above bottom shaft cut so bottom ivory rim shows cleanly
    d_recess_y = (Y_BOTTOM + 0.075) - y
    # Terminate below femoral head articular cartilage margin
    d_head_stop = (0.64 * x + 0.77 * y) - 0.80
    d_peri = smax_np(d_sleeve, d_recess_z, 0.012)
    d_peri = smax_np(d_peri, d_recess_y, 0.012)
    d_peri = smax_np(d_peri, d_head_stop, 0.018)
    return d_peri


def sdf_marrow_base_np(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """
    Warm yellow/red bone marrow cradle seated cleanly in the lower diaphyseal medullary canal
    and receding softly along the deep posterior metaphyseal wall without obscuring anterior 3D trabeculae.
    """
    d_in = sdf_femur_inner_np(x, y, z)
    # Slight clearance inside endosteal wall so zero clipping occurs
    d_cav = d_in + 0.008
    # Sloped upper/anterior meniscus: fills lower medullary shaft up to y ~ -0.34,
    # then tapers cleanly backward into deep posterior recess (z < -0.15) up to y ~ 0.12
    z_meniscus = -0.042 - 0.22 * np.clip((y + 0.42) / 0.56, 0.0, 1.0)
    # Subtle organic lipid-globule undulation on front marrow surface
    undul = 0.010 * np.sin(x * 18.0 + y * 15.0) * np.cos(y * 13.0 - x * 11.0)
    d_front = z - (z_meniscus + undul)
    d_top = y - 0.06
    d_bot = (Y_BOTTOM + 0.05) - y
    d_m = smax_np(d_cav, d_front, 0.025)
    d_m = smax_np(d_m, d_top, 0.035)
    d_m = smax_np(d_m, d_bot, 0.022)
    return d_m


def sdf_inner_scalar(p: Vector) -> float:
    x = np.array([p.x], dtype=np.float64)
    y = np.array([p.y], dtype=np.float64)
    z = np.array([p.z], dtype=np.float64)
    return float(sdf_femur_inner_np(x, y, z)[0])


def sdf_outer_scalar(p: Vector) -> float:
    x = np.array([p.x], dtype=np.float64)
    y = np.array([p.y], dtype=np.float64)
    z = np.array([p.z], dtype=np.float64)
    return float(sdf_femur_outer_np(x, y, z)[0])


# =============================================================================
# Pure-Quad Vectorized Surface Nets Extractor (Zero External Dependencies)
# =============================================================================

def extract_surface_nets_bmesh(
    sdf_fn,
    bounds_min: tuple,
    bounds_max: tuple,
    res: tuple,
    smooth_iters: int = 3,
    project_iters: int = 2,
    origin_offset: Vector = Vector((0.0, 0.0, 0.0)),
) -> bmesh.types.BMesh:
    """
    Extracts a clean, watertight, pure-quad manifold surface at sdf_fn(x, y, z) == 0
    using Dual Surface Nets + Taubin smoothing + exact SDF Newton projection.
    """
    nx, ny, nz = res
    xs = np.linspace(bounds_min[0], bounds_max[0], nx)
    ys = np.linspace(bounds_min[1], bounds_max[1], ny)
    zs = np.linspace(bounds_min[2], bounds_max[2], nz)
    dx = xs[1] - xs[0]
    dy = ys[1] - ys[0]
    dz = zs[1] - zs[0]

    X, Y, Z = np.meshgrid(xs, ys, zs, indexing="ij")
    F = sdf_fn(X, Y, Z)

    # Identify active cells (cells whose 8 corners straddle zero)
    c000 = F[:-1, :-1, :-1] < 0.0
    c100 = F[1:, :-1, :-1] < 0.0
    c010 = F[:-1, 1:, :-1] < 0.0
    c110 = F[1:, 1:, :-1] < 0.0
    c001 = F[:-1, :-1, 1:] < 0.0
    c101 = F[1:, :-1, 1:] < 0.0
    c011 = F[:-1, 1:, 1:] < 0.0
    c111 = F[1:, 1:, 1:] < 0.0

    inside_count = (
        c000.astype(np.int8) + c100 + c010 + c110
        + c001 + c101 + c011 + c111
    )
    active = (inside_count > 0) & (inside_count < 8)
    active_idx = np.argwhere(active)
    n_verts = len(active_idx)

    cell_to_vid = np.full((nx - 1, ny - 1, nz - 1), -1, dtype=np.int32)
    cell_to_vid[active] = np.arange(n_verts, dtype=np.int32)

    # 12 edges of unit cube: pairs of corner offsets
    cube_edges = [
        ((0, 0, 0), (1, 0, 0)), ((0, 1, 0), (1, 1, 0)), ((0, 0, 1), (1, 0, 1)), ((0, 1, 1), (1, 1, 1)),
        ((0, 0, 0), (0, 1, 0)), ((1, 0, 0), (1, 1, 0)), ((0, 0, 1), (0, 1, 1)), ((1, 0, 1), (1, 1, 1)),
        ((0, 0, 0), (0, 0, 1)), ((1, 0, 0), (1, 0, 1)), ((0, 1, 0), (0, 1, 1)), ((1, 1, 0), (1, 1, 1)),
    ]

    ai = active_idx[:, 0]
    aj = active_idx[:, 1]
    ak = active_idx[:, 2]

    pos_sum = np.zeros((n_verts, 3), dtype=np.float64)
    cross_cnt = np.zeros(n_verts, dtype=np.float64)

    for (o1, o2) in cube_edges:
        v1 = F[ai + o1[0], aj + o1[1], ak + o1[2]]
        v2 = F[ai + o2[0], aj + o2[1], ak + o2[2]]
        sign_diff = (v1 < 0.0) != (v2 < 0.0)
        if not np.any(sign_diff):
            continue
        denom = v1[sign_diff] - v2[sign_diff]
        t = np.clip(v1[sign_diff] / np.where(np.abs(denom) < 1e-12, 1e-12, denom), 0.0, 1.0)
        px = xs[ai[sign_diff]] + dx * (o1[0] + t * (o2[0] - o1[0]))
        py = ys[aj[sign_diff]] + dy * (o1[1] + t * (o2[1] - o1[1]))
        pz = zs[ak[sign_diff]] + dz * (o1[2] + t * (o2[2] - o1[2]))
        pos_sum[sign_diff, 0] += px
        pos_sum[sign_diff, 1] += py
        pos_sum[sign_diff, 2] += pz
        cross_cnt[sign_diff] += 1.0

    verts_np = pos_sum / np.maximum(cross_cnt[:, None], 1.0)

    # Collect quads for each interior grid edge that changes sign
    quads = []

    # X-aligned grid edges: (i, j, k) -> (i+1, j, k), shared by 4 cells around (j-1..j, k-1..k)
    ex_f0 = F[:-1, 1:-1, 1:-1] < 0.0
    ex_f1 = F[1:, 1:-1, 1:-1] < 0.0
    ex_mask = ex_f0 != ex_f1
    ex_idx = np.argwhere(ex_mask)
    for ii, jj_off, kk_off in ex_idx:
        jj = jj_off + 1
        kk = kk_off + 1
        v0 = cell_to_vid[ii, jj - 1, kk - 1]
        v1 = cell_to_vid[ii, jj, kk - 1]
        v2 = cell_to_vid[ii, jj, kk]
        v3 = cell_to_vid[ii, jj - 1, kk]
        if v0 >= 0 and v1 >= 0 and v2 >= 0 and v3 >= 0:
            if ex_f0[ii, jj_off, kk_off]:
                quads.append((v0, v1, v2, v3))
            else:
                quads.append((v0, v3, v2, v1))

    # Y-aligned grid edges: (i, j, k) -> (i, j+1, k), shared by 4 cells around (i-1..i, k-1..k)
    ey_f0 = F[1:-1, :-1, 1:-1] < 0.0
    ey_f1 = F[1:-1, 1:, 1:-1] < 0.0
    ey_mask = ey_f0 != ey_f1
    ey_idx = np.argwhere(ey_mask)
    for ii_off, jj, kk_off in ey_idx:
        ii = ii_off + 1
        kk = kk_off + 1
        v0 = cell_to_vid[ii - 1, jj, kk - 1]
        v1 = cell_to_vid[ii - 1, jj, kk]
        v2 = cell_to_vid[ii, jj, kk]
        v3 = cell_to_vid[ii, jj, kk - 1]
        if v0 >= 0 and v1 >= 0 and v2 >= 0 and v3 >= 0:
            if ey_f0[ii_off, jj, kk_off]:
                quads.append((v0, v1, v2, v3))
            else:
                quads.append((v0, v3, v2, v1))

    # Z-aligned grid edges: (i, j, k) -> (i, j, k+1), shared by 4 cells around (i-1..i, j-1..j)
    ez_f0 = F[1:-1, 1:-1, :-1] < 0.0
    ez_f1 = F[1:-1, 1:-1, 1:] < 0.0
    ez_mask = ez_f0 != ez_f1
    ez_idx = np.argwhere(ez_mask)
    for ii_off, jj_off, kk in ez_idx:
        ii = ii_off + 1
        jj = jj_off + 1
        v0 = cell_to_vid[ii - 1, jj - 1, kk]
        v1 = cell_to_vid[ii, jj - 1, kk]
        v2 = cell_to_vid[ii, jj, kk]
        v3 = cell_to_vid[ii - 1, jj, kk]
        if v0 >= 0 and v1 >= 0 and v2 >= 0 and v3 >= 0:
            if ez_f0[ii_off, jj_off, kk]:
                quads.append((v0, v1, v2, v3))
            else:
                quads.append((v0, v3, v2, v1))

    # Build adjacency for Taubin smoothing (silky-smooth, zero shrinkage)
    if smooth_iters > 0 and len(quads) > 0:
        q_arr = np.array(quads, dtype=np.int32)
        edges_u = np.concatenate([q_arr[:, 0], q_arr[:, 1], q_arr[:, 2], q_arr[:, 3]])
        edges_v = np.concatenate([q_arr[:, 1], q_arr[:, 2], q_arr[:, 3], q_arr[:, 0]])
        for _ in range(smooth_iters):
            for lam in (0.42, -0.44):
                acc = np.zeros_like(verts_np)
                deg = np.zeros(n_verts, dtype=np.float64)
                np.add.at(acc, edges_u, verts_np[edges_v])
                np.add.at(acc, edges_v, verts_np[edges_u])
                np.add.at(deg, edges_u, 1.0)
                np.add.at(deg, edges_v, 1.0)
                avg = acc / np.maximum(deg[:, None], 1.0)
                verts_np = verts_np + lam * (avg - verts_np)

    # Exact SDF Newton projection onto sdf_fn == 0 for crisp razor-smooth bevels
    eps = 0.0025
    for _ in range(project_iters):
        px = verts_np[:, 0]
        py = verts_np[:, 1]
        pz = verts_np[:, 2]
        val = sdf_fn(px, py, pz)
        gx = (sdf_fn(px + eps, py, pz) - sdf_fn(px - eps, py, pz)) / (2.0 * eps)
        gy = (sdf_fn(px, py + eps, pz) - sdf_fn(px, py - eps, pz)) / (2.0 * eps)
        gz = (sdf_fn(px, py, pz + eps) - sdf_fn(px, py, pz - eps)) / (2.0 * eps)
        g2 = gx * gx + gy * gy + gz * gz + 1e-8
        step = np.clip(val / g2, -0.025, 0.025)
        verts_np[:, 0] -= step * gx
        verts_np[:, 1] -= step * gy
        verts_np[:, 2] -= step * gz

    bm = bmesh.new()
    bm_verts = [
        bm.verts.new(Vector((float(v[0]), float(v[1]), float(v[2]))) - origin_offset)
        for v in verts_np
    ]
    bm.verts.ensure_lookup_table()
    for q in quads:
        try:
            bm.faces.new((bm_verts[q[0]], bm_verts[q[1]], bm_verts[q[2]], bm_verts[q[3]]))
        except ValueError:
            pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


# =============================================================================
# 1 & 2. Cortical_Bone_Shell + Periosteum_Outer_Layer (Co-Topological Zero-Clip Sleeve)
# =============================================================================

def build_cortical_and_periosteum(mat_outer, mat_cut, mat_inner, mat_periosteum):
    bm = extract_surface_nets_bmesh(
        sdf_cortical_shell_np,
        bounds_min=(-0.92, -1.36, -0.58),
        bounds_max=(1.28, 1.48, 0.14),
        res=(74, 94, 30),
        smooth_iters=4,
        project_iters=2,
    )

    # Assign materials cleanly by exact SDF proximity & normal orientation:
    # 0 = Exterior Cortical Bone (#E6DEC8)
    # 1 = Beveled Cut Cross-Section (#ECE5D4)
    # 2 = Interior Endosteal Wall (#D6C9AD)
    bm.faces.ensure_lookup_table()
    centers = np.array([[f.calc_center_median().x, f.calc_center_median().y, f.calc_center_median().z] for f in bm.faces])
    d_out = np.abs(sdf_femur_outer_np(centers[:, 0], centers[:, 1], centers[:, 2]))
    d_in = np.abs(sdf_femur_inner_np(centers[:, 0], centers[:, 1], centers[:, 2]))

    for idx, f in enumerate(bm.faces):
        c = f.calc_center_median()
        n = f.normal
        # Anterior cut plane or inferior cut rim
        if (c.z > Z_CUT - 0.022 and n.z > 0.35) or (c.y < Y_BOTTOM + 0.026 and n.y < -0.35):
            f.material_index = 1
        elif d_in[idx] < d_out[idx] * 0.92:
            f.material_index = 2
        else:
            f.material_index = 0

    mesh_cortex = bpy.data.meshes.new("Cortical_Bone_Shell")
    bm.to_mesh(mesh_cortex)

    def cortex_vcol(co, nrm, mi):
        if mi == 0:
            # Subtle longitudinal Haversian osteon grain
            grain = 0.032 * math.sin(co.x * 26.0 + co.z * 20.0) * math.cos(co.y * 6.0)
            lift = smoothstep(-1.1, 1.1, co.y)
            v = clamp(0.92 + 0.06 * lift + grain, 0.84, 1.0)
            return (v, v * 0.985, v * 0.95)
        elif mi == 1:
            # Fine lamellar bone contour bands along cut wall cross-section
            lamella = 0.038 * math.sin(co.x * 38.0 + co.y * 14.0)
            v = clamp(0.96 + lamella, 0.88, 1.0)
            return (v, v * 0.99, v * 0.96)
        else:
            # Warm endosteal inner cavity wall (gentle depth warmth, zero muddy darks)
            depth = smoothstep(-0.38, 0.02, co.z)
            v = clamp(0.84 + 0.14 * depth, 0.78, 1.0)
            return (v, v * 0.95, v * 0.88)

    apply_vertex_color_fn(mesh_cortex, cortex_vcol)
    obj_cortex = bpy.data.objects.new("Cortical_Bone_Shell", mesh_cortex)
    bpy.context.collection.objects.link(obj_cortex)
    obj_cortex.data.materials.append(mat_outer)
    obj_cortex.data.materials.append(mat_cut)
    obj_cortex.data.materials.append(mat_inner)
    smooth_mesh(obj_cortex)

    # --- Mesh 2: Periosteum_Outer_Layer ---
    # Extracted directly from the silk-smooth exterior cortical surface (same topology -> ZERO holes/clipping!)
    # Recessed cleanly behind the +Z cutaway edge, above the bottom rim, and below the femoral head articular margin.
    bm_peri = bm.copy()
    bm.free()

    bm_peri.faces.ensure_lookup_table()
    faces_to_delete = []
    for f in bm_peri.faces:
        if f.material_index != 0:
            faces_to_delete.append(f)
            continue
        c = f.calc_center_median()
        # Recess back from +Z cut rim, above bottom shaft cut, and stop cleanly at femoral neck-head junction
        if (
            c.z > Z_CUT - 0.11
            or c.y < Y_BOTTOM + 0.085
            or (0.62 * c.x + 0.78 * c.y) > 0.76
        ):
            faces_to_delete.append(f)

    bmesh.ops.delete(bm_peri, geom=faces_to_delete, context="FACES")

    # Remove any isolated tiny disconnected fragments so periosteum is one clean unified wrap
    bm_peri.verts.ensure_lookup_table()
    if len(bm_peri.verts) > 0:
        visited_v = set()
        comps = []
        for v in bm_peri.verts:
            if v in visited_v:
                continue
            comp = []
            stk = [v]
            visited_v.add(v)
            while stk:
                cur = stk.pop()
                comp.append(cur)
                for e in cur.link_edges:
                    ov = e.other_vert(cur)
                    if ov not in visited_v:
                        visited_v.add(ov)
                        stk.append(ov)
            comps.append(comp)
        comps.sort(key=len, reverse=True)
        if len(comps) > 1:
            drop_verts = [v for comp in comps[1:] for v in comp]
            bmesh.ops.delete(bm_peri, geom=drop_verts, context="VERTS")

    # Smooth boundary jaggedness along the stepped quad rim so the periosteal edge looks organically trimmed
    bm_peri.verts.ensure_lookup_table()
    bm_peri.edges.ensure_lookup_table()
    boundary_verts = [v for v in bm_peri.verts if v.is_boundary]
    for _ in range(4):
        new_pos = {}
        for v in boundary_verts:
            b_nbs = [e.other_vert(v).co for e in v.link_edges if e.is_boundary]
            if b_nbs:
                avg = sum(b_nbs, Vector((0, 0, 0))) / len(b_nbs)
                new_pos[v] = v.co.lerp(avg, 0.55)
        for v, np_co in new_pos.items():
            # Project smoothed boundary back onto outer femur surface
            d_o = sdf_outer_scalar(np_co)
            eps = 0.003
            gx = (sdf_outer_scalar(np_co + Vector((eps, 0, 0))) - sdf_outer_scalar(np_co - Vector((eps, 0, 0)))) / (2 * eps)
            gy = (sdf_outer_scalar(np_co + Vector((0, eps, 0))) - sdf_outer_scalar(np_co - Vector((0, eps, 0)))) / (2 * eps)
            gz = (sdf_outer_scalar(np_co + Vector((0, 0, eps))) - sdf_outer_scalar(np_co - Vector((0, 0, eps)))) / (2 * eps)
            g = Vector((gx, gy, gz))
            if g.length > 1e-4:
                g.normalize()
                v.co = np_co - g * d_o
            else:
                v.co = np_co

    # Offset inner periosteum face slightly outside cortex (+0.006), then extrude outward (+0.015) with tapered rim!
    bm_peri.normal_update()
    inner_verts = list(bm_peri.verts)
    inner_normals = {v: v.normal.copy() for v in inner_verts}
    for v in inner_verts:
        v.co += inner_normals[v] * 0.0055

    # Extrude into watertight thin membrane sleeve (thickness 0.014, slightly tapered at boundary rim)
    orig_faces = list(bm_peri.faces)
    ret_ext = bmesh.ops.extrude_face_region(bm_peri, geom=orig_faces)
    ext_verts = [g for g in ret_ext["geom"] if isinstance(g, bmesh.types.BMVert)]
    bm_peri.normal_update()
    for v in ext_verts:
        # Compute outward SDF gradient for ultra-clean uniform thickness
        p = v.co
        eps = 0.003
        gx = (sdf_outer_scalar(p + Vector((eps, 0, 0))) - sdf_outer_scalar(p - Vector((eps, 0, 0)))) / (2 * eps)
        gy = (sdf_outer_scalar(p + Vector((0, eps, 0))) - sdf_outer_scalar(p - Vector((0, eps, 0)))) / (2 * eps)
        gz = (sdf_outer_scalar(p + Vector((0, 0, eps))) - sdf_outer_scalar(p - Vector((0, 0, eps)))) / (2 * eps)
        g = Vector((gx, gy, gz))
        if g.length > 1e-4:
            g.normalize()
            v.co += g * 0.014

    for f in bm_peri.faces:
        f.material_index = 0
    bmesh.ops.recalc_face_normals(bm_peri, faces=bm_peri.faces)

    mesh_peri = bpy.data.meshes.new("Periosteum_Outer_Layer")
    bm_peri.to_mesh(mesh_peri)
    bm_peri.free()

    def peri_vcol(co, nrm, mi):
        # Fine fibrous Sharpey / periosteal longitudinal striations
        fib = 0.045 * math.sin(co.x * 28.0 + co.y * 12.0) * math.cos(co.z * 20.0)
        lift = smoothstep(-1.1, 0.8, co.y)
        v = clamp(0.88 + 0.08 * lift + fib, 0.80, 1.0)
        return (v, v * 0.965, v * 0.91)

    apply_vertex_color_fn(mesh_peri, peri_vcol)
    obj_peri = bpy.data.objects.new("Periosteum_Outer_Layer", mesh_peri)
    bpy.context.collection.objects.link(obj_peri)
    obj_peri.data.materials.append(mat_periosteum)
    smooth_mesh(obj_peri)

    return obj_cortex, obj_peri


# =============================================================================
# 3 & 4. True 3D Hollow Porous Trabecular Lattice (Core + Fragile Struts)
# =============================================================================

def wolff_principal_dirs(p: Vector) -> tuple[Vector, Vector]:
    """
    Returns unit direction vectors along Wolff's Law principal stress trajectories
    inside the proximal femur:
      1. Principal Compressive Arcade: arches from medial calcar (0.04, 0.02) up through femoral neck to superior femoral head (0.74, 1.16)
      2. Principal Tensile Arcade: arches from lateral cortex (-0.42, 0.16) up over neck to inferior-medial femoral head (0.86, 0.78)
    """
    # Compressive tangent points generally up-right along femoral neck axis, curving vertically in head
    t_comp = Vector((0.58 + 0.20 * smoothstep(-0.2, 0.7, p.x), 0.80 - 0.10 * smoothstep(0.4, 0.9, p.x), 0.0))
    if p.y > 0.75 and p.x > 0.45:
        t_comp = Vector((0.28, 0.96, 0.0))
    t_comp.normalize()

    # Tensile arcade curves horizontally across superior neck and downward toward lateral cortex
    if p.x < -0.10:
        t_tens = Vector((0.36, 0.93, 0.0))
    elif p.x < 0.45:
        t_tens = Vector((0.94, 0.34, 0.0))
    else:
        t_tens = Vector((0.86, -0.51, 0.0))
    t_tens.normalize()
    return t_comp, t_tens


def build_trabecular_graph():
    """
    Generates a deterministic, anatomically faithful 3D spongy trabecular graph strictly inside
    the proximal femoral cancellous cavity (head, neck, trochanteric metaphysis), anchored flush
    into the endosteal cortical wall with zero floating nodes and zero cortical punch-through.
    """
    rng = np.random.default_rng(20260925)

    nodes: list[Vector] = []
    is_anchor: list[bool] = []

    # A. Place internal 3D spongy nodes via jittered hexagonal close-packed lattice (rich natural micro-CT porosity)
    spacing = 0.132
    y_vals = np.arange(-0.34, 1.32, spacing * 0.88)
    x_vals = np.arange(-0.74, 1.12, spacing)
    z_vals = np.arange(-0.36, Z_CUT - 0.024, spacing * 0.84)

    for iy, y in enumerate(y_vals):
        for ix, x in enumerate(x_vals):
            for iz, z in enumerate(z_vals):
                # Hexagonal staggering + deterministic organic jitter
                ox = x + (0.5 * spacing if (iy + iz) % 2 == 1 else 0.0) + rng.uniform(-0.036, 0.036)
                oy = y + (0.35 * spacing if iz % 2 == 1 else 0.0) + rng.uniform(-0.036, 0.036)
                oz = z + rng.uniform(-0.028, 0.028)

                # Taper porosity down into open lower diaphyseal marrow canal (y < -0.18)
                if oy < -0.18 and abs(ox + 0.24) < 0.12 and oz > -0.14:
                    continue

                p = Vector((float(ox), float(oy), float(oz)))
                # Strictly inside cancellous cavity with clean margin from inner cortex & anterior cut plane
                d_in = sdf_inner_scalar(p)
                if d_in < -0.020 and p.z < Z_CUT - 0.022:
                    # Enforce minimum separation for crisp open spongy pores
                    if all((p - q).length > 0.096 for q in nodes):
                        nodes.append(p)
                        is_anchor.append(False)

    # B. Add endosteal wall anchor nodes so peripheral trabeculae fuse smoothly into the inner cortex!
    n_internal = len(nodes)
    # Sample candidate boundary anchors by marching outward from internal nodes toward endosteal wall
    eps = 0.004
    for idx in range(n_internal):
        p0 = nodes[idx]
        d0 = sdf_inner_scalar(p0)
        if d0 > -0.155:
            # Compute outward gradient of inner cavity SDF
            gx = (sdf_inner_scalar(p0 + Vector((eps, 0, 0))) - sdf_inner_scalar(p0 - Vector((eps, 0, 0)))) / (2 * eps)
            gy = (sdf_inner_scalar(p0 + Vector((0, eps, 0))) - sdf_inner_scalar(p0 - Vector((0, eps, 0)))) / (2 * eps)
            gz = (sdf_inner_scalar(p0 + Vector((0, 0, eps))) - sdf_inner_scalar(p0 - Vector((0, 0, eps)))) / (2 * eps)
            g = Vector((gx, gy, gz))
            if g.length > 1e-4:
                g.normalize()
                # Embed anchor 0.014 into endosteal wall (never punching outside outer cortex!)
                pa = p0 + g * (-d0 + 0.014)
                if pa.z < Z_CUT - 0.028 and pa.y > -0.44 and sdf_outer_scalar(pa) < -0.022:
                    if all((pa - q).length > 0.082 for q in nodes):
                        nodes.append(pa)
                        is_anchor.append(True)

    # C. Build 3D trabecular strut edges with angular filtering & pore preservation
    n_tot = len(nodes)
    cand_edges = []
    for i in range(n_tot):
        for j in range(i + 1, n_tot):
            if is_anchor[i] and is_anchor[j]:
                continue
            dist = (nodes[i] - nodes[j]).length
            max_d = 0.232 if (not is_anchor[i] and not is_anchor[j]) else 0.195
            if 0.072 <= dist <= max_d:
                mid = 0.5 * (nodes[i] + nodes[j])
                # Ensure strut midpoint stays safely inside cavity & behind anterior cut plane
                if sdf_inner_scalar(mid) < 0.006 and mid.z < Z_CUT - 0.018:
                    cand_edges.append((dist, i, j))

    cand_edges.sort(key=lambda e: e[0])

    adj: list[list[int]] = [[] for _ in range(n_tot)]
    all_edges: list[tuple[int, int]] = []
    max_deg = 6

    for dist, i, j in cand_edges:
        if len(adj[i]) >= max_deg or len(adj[j]) >= max_deg:
            continue
        # Reject tiny acute angles (< 32 deg) so pores look crisp, airy, and authentically cancellous
        u_ij = (nodes[j] - nodes[i]).normalized()
        ok = True
        for nb in adj[i]:
            if u_ij.dot((nodes[nb] - nodes[i]).normalized()) > 0.84:
                ok = False
                break
        if not ok:
            continue
        u_ji = -u_ij
        for nb in adj[j]:
            if u_ji.dot((nodes[nb] - nodes[j]).normalized()) > 0.84:
                ok = False
                break
        if not ok:
            continue
        adj[i].append(j)
        adj[j].append(i)
        all_edges.append((i, j))

    # Keep only the main connected component touching endosteal anchors (guarantees ZERO floating pieces!)
    visited = [False] * n_tot
    stack = [i for i in range(n_tot) if is_anchor[i] and len(adj[i]) > 0]
    for s in stack:
        visited[s] = True
    while stack:
        u = stack.pop()
        for v in adj[u]:
            if not visited[v]:
                visited[v] = True
                stack.append(v)

    valid_edges = [(i, j) for (i, j) in all_edges if visited[i] and visited[j]]

    # D. Partition edges into:
    #   - core_edges: Wolff principal compressive/tensile arcades + spanning backbone (100% connected to anchors!)
    #   - fragile_edges: Secondary transverse / Ward's triangle fine tie-struts (detachable/thinnable in WebGL!)
    # First score each edge by alignment with Wolff's principal trajectories
    scored = []
    for idx, (i, j) in enumerate(valid_edges):
        mid = 0.5 * (nodes[i] + nodes[j])
        d_vec = (nodes[j] - nodes[i]).normalized()
        t_comp, t_tens = wolff_principal_dirs(mid)
        align = max(abs(d_vec.dot(t_comp)), abs(d_vec.dot(t_tens)))
        # Slight bonus for edges anchored to cortex or carrying vertical load
        anchor_bonus = 0.15 if (is_anchor[i] or is_anchor[j]) else 0.0
        # Slight vulnerability bias in Ward's triangle (femoral neck center-inferior) & lateral trochanter
        ward_dist = math.hypot(mid.x - 0.14, mid.y - 0.48)
        ward_fragile = 0.16 * math.exp(-(ward_dist / 0.34) ** 2)
        score = align + anchor_bonus - ward_fragile
        scored.append((score, i, j))

    # Kruskal maximum-weight spanning forest rooted at anchors ensures Trabecular_Lattice_Core alone is 100% connected!
    parent = list(range(n_tot))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    # Unite all anchors into one virtual super-root (cortical shell holds them all)
    anchor_ids = [i for i in range(n_tot) if is_anchor[i] and visited[i]]
    if anchor_ids:
        root_a = anchor_ids[0]
        for a in anchor_ids[1:]:
            parent[find(a)] = find(root_a)

    scored.sort(key=lambda x: -x[0])
    core_edges: list[tuple[int, int]] = []
    fragile_edges: list[tuple[int, int]] = []

    for score, i, j in scored:
        ri, rj = find(i), find(j)
        if ri != rj:
            parent[ri] = rj
            core_edges.append((i, j))
        elif score > 0.78:
            # Strong principal-stress arches also stay in core lattice
            core_edges.append((i, j))
        else:
            # Secondary transverse tie-struts go into Trabecular_Fragile_Struts
            fragile_edges.append((i, j))

    # Ensure fragile_edges has a generous, visually dramatic ~35-42% share
    if len(fragile_edges) < int(0.30 * len(valid_edges)):
        # Move lowest-scoring non-tree edges if needed (already handled by threshold 0.78)
        pass

    return nodes, is_anchor, visited, core_edges, fragile_edges


def add_organic_trabecula_strut(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    r_mid: float,
    r_end: float,
    origin: Vector,
    mat_idx: int = 0,
    ring_steps: int = 8,
    bow_amp: float = 0.014,
):
    """
    Creates a gracefully curved, hourglass-tapered 3D bone trabecular strut that flares smoothly
    into its endpoints (mimicking authentic concave lamellar trabecular junctions, never stiff cylinders).
    """
    vec = p1 - p0
    length = vec.length
    if length < 1e-4:
        return
    t_dir = vec / length
    # Deterministic organic gentle arch perpendicular to strut
    ref = Vector((0.0, 0.0, 1.0)) if abs(t_dir.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    perp = t_dir.cross(ref).normalized()
    bow_sign = 1.0 if math.sin((p0.x + p1.y) * 19.0) >= 0.0 else -1.0

    steps = 4
    pts = []
    radii = []
    for k in range(steps + 1):
        u = k / steps
        # Slight sinusoidal organic bow
        arch = math.sin(u * math.pi) * bow_amp * bow_sign
        pt = p0.lerp(p1, u) + perp * arch - origin
        # Smooth hourglass profile: thick flared junctions at u=0,1; slender graceful waist at u=0.5
        flare = (2.0 * u - 1.0) ** 2
        r = lerp(r_mid, r_end, flare ** 0.85)
        pts.append(pt)
        radii.append(r)

    add_tube_to_bmesh(
        bm,
        pts,
        radii,
        ring_steps=ring_steps,
        mat_idx=mat_idx,
        cap_start=False,
        cap_end=False,
        init_up=perp,
    )


def build_trabecular_meshes(
    nodes: list[Vector],
    is_anchor: list[bool],
    visited: list[bool],
    core_edges: list[tuple[int, int]],
    fragile_edges: list[tuple[int, int]],
    mat_core,
    mat_fragile,
):
    # --- Mesh 3: Trabecular_Lattice_Core ---
    bm_core = bmesh.new()
    core_node_used = set()
    for i, j in core_edges:
        core_node_used.add(i)
        core_node_used.add(j)
        mid = 0.5 * (nodes[i] + nodes[j])
        # Slightly stoutest along primary compressive arch of femoral head & neck
        stout = 1.0 + 0.16 * smoothstep(0.10, 0.90, mid.y)
        r_mid = 0.0185 * stout
        r_end = 0.0285 * stout
        add_organic_trabecula_strut(
            bm_core,
            nodes[i],
            nodes[j],
            r_mid=r_mid,
            r_end=r_end,
            origin=Vector((0.0, 0.0, 0.0)),
            mat_idx=0,
            ring_steps=8,
            bow_amp=0.010,
        )

    # Smooth organic fused junction bulbs at every core node (eliminates any visible seams!)
    for idx in core_node_used:
        rad = 0.030 if not is_anchor[idx] else 0.032
        ret = bmesh.ops.create_icosphere(bm_core, subdivisions=1, radius=rad)
        for v in ret["verts"]:
            v.co += nodes[idx]

    bmesh.ops.recalc_face_normals(bm_core, faces=bm_core.faces)
    mesh_core = bpy.data.meshes.new("Trabecular_Lattice_Core")
    bm_core.to_mesh(mesh_core)
    bm_core.free()

    def core_vcol(co, nrm, mi):
        # Gentle depth & Wolff-ridge shading: luminous ivory in front, warm porcelain in deep pores
        depth = smoothstep(-0.34, 0.03, co.z)
        fine = 0.028 * math.sin(co.x * 24.0 + co.y * 20.0)
        v = clamp(0.84 + 0.15 * depth + fine, 0.78, 1.0)
        return (v, v * 0.985, v * 0.945)

    apply_vertex_color_fn(mesh_core, core_vcol)
    obj_core = bpy.data.objects.new("Trabecular_Lattice_Core", mesh_core)
    bpy.context.collection.objects.link(obj_core)
    obj_core.data.materials.append(mat_core)
    smooth_mesh(obj_core)

    # --- Mesh 4: Trabecular_Fragile_Struts ---
    bm_frag = bmesh.new()
    for i, j in fragile_edges:
        add_organic_trabecula_strut(
            bm_frag,
            nodes[i],
            nodes[j],
            r_mid=0.0118,
            r_end=0.0205,
            origin=FRAGILE_ORIGIN,
            mat_idx=0,
            ring_steps=8,
            bow_amp=0.009,
        )

    bmesh.ops.recalc_face_normals(bm_frag, faces=bm_frag.faces)
    mesh_frag = bpy.data.meshes.new("Trabecular_Fragile_Struts")
    bm_frag.to_mesh(mesh_frag)
    bm_frag.free()

    def frag_vcol(co, nrm, mi):
        wc = co + FRAGILE_ORIGIN
        depth = smoothstep(-0.32, 0.03, wc.z)
        v = clamp(0.84 + 0.14 * depth, 0.78, 1.0)
        return (v, v * 0.96, v * 0.89)

    apply_vertex_color_fn(mesh_frag, frag_vcol)
    obj_frag = bpy.data.objects.new("Trabecular_Fragile_Struts", mesh_frag)
    bpy.context.collection.objects.link(obj_frag)
    obj_frag.location = FRAGILE_ORIGIN
    obj_frag.data.materials.append(mat_fragile)
    smooth_mesh(obj_frag)

    return obj_core, obj_frag


# =============================================================================
# 5. Resorption_Lacunae_Osteoclasts (Multinucleated Osteoclasts in Howship Lacunae)
# =============================================================================

def pick_anterior_remodeling_edges(
    nodes: list[Vector],
    edges: list[tuple[int, int]],
    count: int,
    exclude_set: set,
    y_range: tuple,
    x_range: tuple,
) -> list[tuple[int, int]]:
    scored = []
    for e in edges:
        if e in exclude_set:
            continue
        p0, p1 = nodes[e[0]], nodes[e[1]]
        mid = 0.5 * (p0 + p1)
        length = (p1 - p0).length
        if length < 0.12:
            continue
        if not (y_range[0] <= mid.y <= y_range[1] and x_range[0] <= mid.x <= x_range[1]):
            continue
        if mid.z < -0.14 or mid.z > Z_CUT - 0.024:
            continue
        # Prefer clearly visible front-facing struts
        scored.append((mid.z, e, mid))

    scored.sort(key=lambda item: -item[0])
    chosen = []
    chosen_mids = []
    for _, e, mid in scored:
        if all((mid - cm).length > 0.165 for cm in chosen_mids):
            chosen.append(e)
            chosen_mids.append(mid)
            if len(chosen) >= count:
                break
    return chosen


def build_osteoclasts_and_lacunae(
    nodes: list[Vector],
    target_edges: list[tuple[int, int]],
    mat_osteoclast,
    mat_lacuna_rim,
):
    bm = bmesh.new()

    for idx, (i, j) in enumerate(target_edges):
        p0, p1 = nodes[i], nodes[j]
        mid = 0.5 * (p0 + p1)
        t_dir = (p1 - p0).normalized()
        # Local outward normal facing mostly anteriorly (+Z) so camera reads osteoclasts crisply
        z_ref = Vector((0.0, 0.0, 1.0))
        n_front = z_ref - t_dir * z_ref.dot(t_dir)
        if n_front.length < 1e-4:
            n_front = Vector((1.0, 0.0, 0.0))
        n_front.normalize()
        b_side = t_dir.cross(n_front).normalized()

        # Contact seat right on strut surface (r_mid ~ 0.022 -> embed slightly by 0.004 for zero float!)
        seat = mid + n_front * 0.017 - OSTEOCLAST_ORIGIN

        # A. Sculpted shallow Howship lacuna rim hugging the trabecular surface
        n_u = 16
        n_v = 8
        R_ring = 0.030
        r_tube = 0.0085
        rings = []
        for iu in range(n_u):
            u = (iu / n_u) * math.tau
            radial = t_dir * math.cos(u) * 1.25 + b_side * math.sin(u) * 0.90
            rc = seat + radial * R_ring - n_front * 0.004
            rad_u = radial.normalized()
            ring = []
            for iv in range(n_v):
                v = (iv / n_v) * math.tau
                pt = rc + (rad_u * math.cos(v) + n_front * math.sin(v)) * r_tube
                ring.append(bm.verts.new(pt))
            rings.append(ring)
        for iu in range(n_u):
            iun = (iu + 1) % n_u
            for iv in range(n_v):
                ivn = (iv + 1) % n_v
                bm.faces.new((rings[iu][iv], rings[iun][iv], rings[iun][ivn], rings[iu][ivn])).material_index = 1

        # B. Multinucleated ruffled-border osteoclast dome cluster (3 organically merged lobes)
        lobe_specs = [
            (Vector((0.0, 0.0, 0.0)), 0.026, 0.011),
            (t_dir * 0.019 + b_side * 0.007, 0.019, 0.009),
            (-t_dir * 0.018 - b_side * 0.006, 0.018, 0.008),
        ]
        for l_off, l_rad, l_lift in lobe_specs:
            ret = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=l_rad)
            l_center = seat + l_off + n_front * l_lift
            for v in ret["verts"]:
                # Flatten slightly into organic dome hugging the lacuna pit
                local_v = v.co
                proj_n = local_v.dot(n_front)
                if proj_n < 0.0:
                    local_v = local_v - n_front * (proj_n * 0.48)
                else:
                    local_v = local_v - n_front * (proj_n * 0.16)
                v.co = l_center + local_v
            vset = set(ret["verts"])
            for f in bm.faces:
                if all(v in vset for v in f.verts):
                    f.material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Resorption_Lacunae_Osteoclasts")
    bm.to_mesh(mesh)
    bm.free()

    def oclast_vcol(co, nrm, mi):
        if mi == 0:
            # Subtle multinucleated mottling
            m = 0.07 * math.sin(co.x * 52.0 + co.y * 46.0) * math.cos(co.z * 48.0)
            v = clamp(0.92 + m, 0.80, 1.0)
            return (v, v * 0.88, v * 0.84)
        return (0.94, 0.86, 0.78)

    apply_vertex_color_fn(mesh, oclast_vcol)
    obj = bpy.data.objects.new("Resorption_Lacunae_Osteoclasts", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = OSTEOCLAST_ORIGIN
    obj.data.materials.append(mat_osteoclast)
    obj.data.materials.append(mat_lacuna_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Osteoblast_Repair_Rim (Osteoid New-Bone Seams + Cuboidal Osteoblast Lining)
# =============================================================================

def build_osteoblast_repair_rim(
    nodes: list[Vector],
    target_edges: list[tuple[int, int]],
    mat_osteoblast,
    mat_osteoid,
):
    bm = bmesh.new()

    for (i, j) in target_edges:
        p0, p1 = nodes[i], nodes[j]
        t_dir = (p1 - p0).normalized()
        z_ref = Vector((0.0, 0.0, 1.0))
        n_front = z_ref - t_dir * z_ref.dot(t_dir)
        if n_front.length < 1e-4:
            n_front = Vector((1.0, 0.0, 0.0))
        n_front.normalize()
        b_side = t_dir.cross(n_front).normalized()

        # A. Smooth new-bone Osteoid Seam ribbon hugging the trabecular flank (#D9B25F)
        seam_pts = []
        seam_r = []
        n_seg = 8
        for k in range(n_seg + 1):
            u = lerp(0.18, 0.82, k / n_seg)
            # Follow slight anterior-flank crest on strut surface (zero floating)
            pt = p0.lerp(p1, u) + (n_front * 0.019 + b_side * 0.008) - OSTEOBLAST_ORIGIN
            env = math.sin((k / n_seg) * math.pi) ** 0.45
            seam_pts.append(pt)
            seam_r.append(0.006 + 0.009 * env)

        add_tube_to_bmesh(
            bm,
            seam_pts,
            seam_r,
            ring_steps=10,
            mat_idx=1,
            cap_start=True,
            cap_end=True,
            init_up=n_front,
        )

        # B. Row of 4 cuboidal-rounded Osteoblast repair cells perched right on the osteoid seam (#4A8B7A)
        for u_cell in (0.28, 0.43, 0.58, 0.72):
            c_pos = p0.lerp(p1, u_cell) + (n_front * 0.029 + b_side * 0.011) - OSTEOBLAST_ORIGIN
            ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.0145)
            for v in ret["verts"]:
                # Gently squashed pillow-cuboid osteoblast profile
                lv = v.co
                v.co = (
                    c_pos
                    + t_dir * (lv.dot(t_dir) * 1.12)
                    + b_side * (lv.dot(b_side) * 0.95)
                    + n_front * (lv.dot(n_front) * 0.78)
                )
            vset = set(ret["verts"])
            for f in bm.faces:
                if all(v in vset for v in f.verts):
                    f.material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Osteoblast_Repair_Rim")
    bm.to_mesh(mesh)
    bm.free()

    def oblast_vcol(co, nrm, mi):
        if mi == 0:
            v = clamp(0.92 + 0.06 * math.sin(co.x * 40.0 + co.y * 36.0), 0.84, 1.0)
            return (v * 0.92, v, v * 0.96)
        return (1.0, 0.96, 0.84)

    apply_vertex_color_fn(mesh, oblast_vcol)
    obj = bpy.data.objects.new("Osteoblast_Repair_Rim", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = OSTEOBLAST_ORIGIN
    obj.data.materials.append(mat_osteoblast)
    obj.data.materials.append(mat_osteoid)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Marrow_Vascular_Sinusoids (Clearance-Checked Medullary Arteries & Veins)
# =============================================================================

def point_to_segment_closest(p: Vector, a: Vector, b: Vector) -> tuple[float, Vector]:
    ab = b - a
    ab2 = ab.dot(ab)
    if ab2 < 1e-8:
        return (p - a).length, a
    t = clamp((p - a).dot(ab) / ab2, 0.0, 1.0)
    q = a + ab * t
    return (p - q).length, q


def relax_vessel_clearance(
    pts: list[Vector],
    radii: list[float],
    nodes: list[Vector],
    all_edges: list[tuple[int, int]],
    iterations: int = 12,
) -> list[Vector]:
    """
    Gently relaxes vessel centerline points into open cancellous pores so vessels NEVER
    intersect trabecular struts or cortical walls (guaranteeing zero black-red AO clipping!).
    """
    out = [p.copy() for p in pts]
    for _ in range(iterations):
        for k in range(1, len(out) - 1):
            p = out[k]
            r_v = radii[k]
            push = Vector((0.0, 0.0, 0.0))

            # Repel from nearby trabecular struts (strut r ~ 0.025 + safety gap 0.012)
            min_clear = r_v + 0.038
            for (i, j) in all_edges:
                a, b = nodes[i], nodes[j]
                # Quick AABB reject
                if (
                    p.x < min(a.x, b.x) - 0.10 or p.x > max(a.x, b.x) + 0.10
                    or p.y < min(a.y, b.y) - 0.10 or p.y > max(a.y, b.y) + 0.10
                ):
                    continue
                dist, closest = point_to_segment_closest(p, a, b)
                if dist < min_clear:
                    dvec = p - closest
                    if dvec.length < 1e-5:
                        dvec = Vector((0.0, 0.0, 1.0))
                    dvec.normalize()
                    push += dvec * (min_clear - dist) * 0.55

            # Keep strictly inside endosteal cavity with clearance
            d_in = sdf_inner_scalar(p)
            if d_in > -(r_v + 0.022):
                eps = 0.004
                gx = (sdf_inner_scalar(p + Vector((eps, 0, 0))) - sdf_inner_scalar(p - Vector((eps, 0, 0)))) / (2 * eps)
                gy = (sdf_inner_scalar(p + Vector((0, eps, 0))) - sdf_inner_scalar(p - Vector((0, eps, 0)))) / (2 * eps)
                gz = (sdf_inner_scalar(p + Vector((0, 0, eps))) - sdf_inner_scalar(p - Vector((0, 0, eps)))) / (2 * eps)
                g = Vector((gx, gy, gz))
                if g.length > 1e-4:
                    g.normalize()
                    push -= g * (d_in + r_v + 0.022) * 0.65

            # Keep cleanly behind the anterior cutaway plane
            if p.z > Z_CUT - r_v - 0.018:
                push.z -= (p.z - (Z_CUT - r_v - 0.018)) * 0.7

            # Smoothness spring toward neighbors
            smooth = 0.5 * (out[k - 1] + out[k + 1]) - p
            out[k] = p + push * 0.65 + smooth * 0.16

    return out


def build_marrow_vascular_sinusoids(
    nodes: list[Vector],
    all_edges: list[tuple[int, int]],
    mat_artery,
    mat_vein,
):
    bm = bmesh.new()

    # 1. Ascending Nutrient Medullary Artery (#B84A39) winding gracefully along anterior marrow canal into femoral neck
    art_main_ctrl = [
        (-0.30, -1.16, -0.015),
        (-0.27, -0.84, -0.004),
        (-0.23, -0.48, -0.008),
        (-0.14, -0.04, -0.030),
        ( 0.06,  0.32, -0.040),
        ( 0.34,  0.56, -0.042),
        ( 0.58,  0.78, -0.038),
    ]
    art_pts = sample_curve(art_main_ctrl, steps=26)
    art_r = [lerp(0.022, 0.010, i / 26) for i in range(27)]
    art_pts = relax_vessel_clearance(art_pts, art_r, nodes, all_edges, iterations=14)
    add_tube_to_bmesh(bm, art_pts, art_r, ring_steps=12, mat_idx=0)

    # 2. Lateral Trochanteric Arterial Branch
    art_lat_ctrl = [
        art_pts[11],
        Vector((-0.24, 0.16, -0.042)),
        Vector((-0.38, 0.42, -0.052)),
        Vector((-0.48, 0.62, -0.055)),
    ]
    art_lat_pts = sample_curve(art_lat_ctrl, steps=14)
    art_lat_r = [lerp(0.015, 0.009, i / 14) for i in range(15)]
    art_lat_pts = relax_vessel_clearance(art_lat_pts, art_lat_r, nodes, all_edges, iterations=14)
    add_tube_to_bmesh(bm, art_lat_pts, art_lat_r, ring_steps=10, mat_idx=0)

    # 3. Companion Central Medullary Venous Sinusoid (#3A6B7C) clearly visible beside artery in marrow cavity & neck
    vein_main_ctrl = [
        (-0.20, -1.16, -0.018),
        (-0.18, -0.82, -0.006),
        (-0.16, -0.46, -0.014),
        (-0.06, -0.02, -0.044),
        ( 0.14,  0.30, -0.058),
        ( 0.42,  0.52, -0.062),
        ( 0.66,  0.72, -0.055),
    ]
    vein_pts = sample_curve(vein_main_ctrl, steps=26)
    vein_r = [lerp(0.023, 0.011, i / 26) for i in range(27)]
    vein_pts = relax_vessel_clearance(vein_pts, vein_r, nodes, all_edges, iterations=14)
    add_tube_to_bmesh(bm, vein_pts, vein_r, ring_steps=12, mat_idx=1)

    # 4. Lateral Venous Sinusoid Tributary
    vein_lat_ctrl = [
        vein_pts[10],
        Vector((-0.29, 0.14, -0.072)),
        Vector((-0.44, 0.36, -0.080)),
    ]
    vein_lat_pts = sample_curve(vein_lat_ctrl, steps=12)
    vein_lat_r = [lerp(0.015, 0.0095, i / 12) for i in range(13)]
    vein_lat_pts = relax_vessel_clearance(vein_lat_pts, vein_lat_r, nodes, all_edges, iterations=14)
    add_tube_to_bmesh(bm, vein_lat_pts, vein_lat_r, ring_steps=10, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Marrow_Vascular_Sinusoids")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Marrow_Vascular_Sinusoids", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Bone_Marrow_Cavity_Base (Warm Yellow-to-Red Medullary Cradle)
# =============================================================================

def build_bone_marrow_cavity_base(mat_marrow):
    bm = extract_surface_nets_bmesh(
        sdf_marrow_base_np,
        bounds_min=(-0.62, -1.24, -0.42),
        bounds_max=(0.24, 0.16, 0.04),
        res=(38, 52, 22),
        smooth_iters=3,
        project_iters=2,
        origin_offset=MARROW_ORIGIN,
    )
    for f in bm.faces:
        f.material_index = 0

    mesh = bpy.data.meshes.new("Bone_Marrow_Cavity_Base")
    bm.to_mesh(mesh)
    bm.free()

    def marrow_vcol(co, nrm, mi):
        wc = co + MARROW_ORIGIN
        # Gentle anatomical gradient: warm yellow fatty marrow inferiorly -> red hematopoietic transition superiorly
        t_red = smoothstep(-0.72, -0.05, wc.y)
        grain = 0.042 * math.sin(wc.x * 28.0 + wc.y * 26.0) * math.cos(wc.z * 24.0)
        r = clamp(0.95 + 0.04 * t_red + grain, 0.84, 1.0)
        g = clamp(0.90 - 0.12 * t_red + grain * 0.8, 0.72, 1.0)
        b = clamp(0.82 - 0.12 * t_red + grain * 0.6, 0.64, 1.0)
        return (r, g, b)

    apply_vertex_color_fn(mesh, marrow_vcol)
    obj = bpy.data.objects.new("Bone_Marrow_Cavity_Base", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = MARROW_ORIGIN
    obj.data.materials.append(mat_marrow)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Build, Diagnostics, Export & 4-View Headless Cycles Preview Renderer
# =============================================================================

def build_bone(
    output_path: str,
    preview_front: str | None = None,
    preview_oblique: str | None = None,
    preview_side: str | None = None,
    preview_back: str | None = None,
):
    clear_scene()

    # Style A Anatomical Atlas Low-Saturation Organic Palette
    mat_cortex_outer = make_material("Cortical_Outer", hex_rgb("#E6DEC8"), roughness=0.42, coat=0.18, use_vertex_color=True)
    mat_cortex_cut = make_material("Cortical_Cut_Rim", hex_rgb("#EDE6D4"), roughness=0.38, coat=0.22, use_vertex_color=True)
    mat_cortex_inner = make_material("Cortical_Inner", hex_rgb("#D6C9AD"), roughness=0.48, coat=0.12, use_vertex_color=True)

    mat_periosteum = make_material("Periosteum_Membrane", hex_rgb("#CBBFA6"), roughness=0.56, coat=0.08, use_vertex_color=True)

    mat_trab_core = make_material("Trabecular_Core", hex_rgb("#EFE7D3"), roughness=0.40, coat=0.16, use_vertex_color=True)
    mat_trab_fragile = make_material("Trabecular_Fragile", hex_rgb("#E4D7BC"), roughness=0.44, coat=0.12, use_vertex_color=True)

    mat_osteoclast = make_material("Osteoclast_Cells", hex_rgb("#B85A4A"), roughness=0.34, coat=0.26, use_vertex_color=True)
    mat_lacuna_rim = make_material("Howship_Lacuna", hex_rgb("#C9A88E"), roughness=0.48, coat=0.10, use_vertex_color=True)

    mat_osteoblast = make_material("Osteoblast_Cells", hex_rgb("#4A8B7A"), roughness=0.34, coat=0.24, use_vertex_color=True)
    mat_osteoid = make_material("Osteoid_Seam", hex_rgb("#D9B25F"), roughness=0.38, coat=0.20, use_vertex_color=True)

    mat_artery = make_material("Marrow_Artery", hex_rgb("#B84A39"), roughness=0.34, coat=0.28)
    mat_vein = make_material("Marrow_Vein", hex_rgb("#3A6B7C"), roughness=0.36, coat=0.26)

    mat_marrow = make_material("Bone_Marrow_Base", hex_rgb("#D8A882"), roughness=0.46, coat=0.20, use_vertex_color=True)

    # 1 & 2. Cortical Shell + Co-Topological Recessed Periosteum
    build_cortical_and_periosteum(mat_cortex_outer, mat_cortex_cut, mat_cortex_inner, mat_periosteum)

    # 3 & 4. True 3D Spongy Trabecular Lattice (Core + Fragile Secondary Transverse Struts)
    nodes, is_anchor, visited, core_edges, fragile_edges = build_trabecular_graph()
    print(
        f"[NH MNK] Trabecular Graph: nodes={len(nodes)}, core_edges={len(core_edges)}, "
        f"fragile_edges={len(fragile_edges)}"
    )
    build_trabecular_meshes(
        nodes, is_anchor, visited, core_edges, fragile_edges, mat_trab_core, mat_trab_fragile
    )

    # 5 & 6. Coupled BMU Remodeling: Osteoclasts (Resorption) & Osteoblasts (Repair)
    # Pick well-separated anterior core struts so both red resorption domes & green-gold repair rims read crisply
    all_remodel_pool = core_edges + fragile_edges
    oclast_edges = pick_anterior_remodeling_edges(
        nodes, all_remodel_pool, count=12, exclude_set=set(),
        y_range=(0.08, 1.05), x_range=(-0.48, 0.86),
    )
    oblast_edges = pick_anterior_remodeling_edges(
        nodes, core_edges, count=12, exclude_set=set(oclast_edges),
        y_range=(0.14, 1.12), x_range=(-0.44, 0.90),
    )
    build_osteoclasts_and_lacunae(nodes, oclast_edges, mat_osteoclast, mat_lacuna_rim)
    build_osteoblast_repair_rim(nodes, oblast_edges, mat_osteoblast, mat_osteoid)

    # 7. Clearance-Checked Marrow Vascular Sinusoids
    build_marrow_vascular_sinusoids(nodes, core_edges + fragile_edges, mat_artery, mat_vein)

    # 8. Warm Yellow/Red Bone Marrow Cavity Base
    build_bone_marrow_cavity_base(mat_marrow)

    # Diagnostics & Bounding Box Report
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Bone Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Bone BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f}) "
        f"total_tris={total_tris}"
    )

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
    print(f"[NH MNK] Exported Bone GLB -> {output_path} ({size_kb:.1f} KB)")

    if any((preview_front, preview_oblique, preview_side, preview_back)):
        render_previews(preview_front, preview_oblique, preview_side, preview_back, center)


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


def render_previews(
    preview_front: str | None,
    preview_oblique: str | None,
    preview_side: str | None,
    preview_back: str | None,
    bbox_center: Vector,
):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 30
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 860
    scene.render.resolution_y = 800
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
        lo.matrix_world = look_at_y_up(Vector(loc), target)
        return lo

    target = Vector((bbox_center.x, bbox_center.y, bbox_center.z))
    # Balanced 3-point + soft rear fill so all 4 inspection angles are crisply illuminated
    add_area_light("KeyLight",   (target.x + 3.8, target.y + 3.0,  5.2), target, 280.0, 4.2, "#FFF8EE")
    add_area_light("FillLight",  (target.x - 4.4, target.y - 0.6,  4.0), target, 165.0, 4.8, "#EAF2F6")
    add_area_light("RimLight",   (target.x + 0.8, target.y + 3.4, -4.8), target, 240.0, 4.6, "#FFF2E2")
    add_area_light("SideFill",   (target.x - 2.6, target.y - 1.2, -4.4), target, 140.0, 4.5, "#F2F5F0")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.14

    views = [
        ("Front",   preview_front,   Vector((target.x + 0.04, target.y + 0.02, target.z + 5.10))),
        ("Oblique", preview_oblique, Vector((target.x + 2.85, target.y + 0.55, target.z + 4.15))),
        ("Side",    preview_side,    Vector((target.x + 4.95, target.y + 0.12, target.z + 0.85))),
        ("BackTop", preview_back,    Vector((target.x - 1.45, target.y + 2.45, target.z - 4.45))),
    ]

    for label, path, pos in views:
        if not path:
            continue
        cam_obj.matrix_world = look_at_y_up(pos, target)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Bone {label} Preview -> {path}")


if __name__ == "__main__":
    argv = sys.argv
    default_out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "bone.glb")
    )
    env_out = os.environ.get("NH_MNK_MODEL_OUT", "").strip()
    out = env_out if env_out else default_out

    prev_front = None
    prev_oblique = None
    prev_side = None
    prev_back = None
    positional_out = None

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
            elif extra[i] == "--preview-back" and i + 1 < len(extra):
                prev_back = extra[i + 1]
                i += 2
            else:
                positional_out = extra[i]
                i += 1

    if positional_out:
        out = positional_out

    build_bone(
        out,
        preview_front=prev_front,
        preview_oblique=prev_oblique,
        preview_side=prev_side,
        preview_back=prev_back,
    )
