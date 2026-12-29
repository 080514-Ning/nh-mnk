"""
NH MNK - Procedural 3D Urinary Bladder, Trigone, Ureteral Orifices, Sphincters & Oxalate Calculi (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas anterior longitudinal cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Smooth rounded bladder dome & bilateral ureters descending from posterior-superior
  - -Y = Inferior (Down): Funnel bladder neck, internal urethral orifice, internal/external sphincters & proximal urethra
  - -X = Viewer's LEFT (Anatomical Right side of bladder)
  - +X = Viewer's RIGHT (Anatomical Left side of bladder)
  - +Z = Anterior (Front): Smooth continuous rounded beveled longitudinal cutaway facing the camera

Exact 8 Named Meshes:
  1. Bladder_Detrusor_Wall       (origin [ 0.00,  0.08,  0.00]) - Ovoid-pear hollow cutaway with interlaced outer detrusor muscle fibers, continuous rounded beveled rim & deeply sculpted 3D mucosal rugae
  2. Bladder_Trigone_Plate       (origin [ 0.00, -0.30, -0.46]) - Smooth porcelain-pink inverted triangular Trigone on posterior-inferior inner wall with interureteric crest
  3. Ureters_Bilateral           (origin [ 0.00,  0.00,  0.00]) - Bilateral ureters descending posterior-laterally & piercing the detrusor obliquely (anti-reflux intramural tunnel) into raised ureteral papillae
  4. Internal_Urethral_Sphincter (origin [ 0.00, -0.96,  0.00]) - Seamless funnel bladder neck & proximal urethra cutaway wrapped tightly by 3D circular internal (smooth) & external (skeletal) sphincter rings
  5. Urine_Fluid_Pool            (origin [ 0.00, -0.66,  0.00]) - Translucent clear-amber urine pool with concave meniscus inside lower cavity (origin at pool floor for clean Y-scaling)
  6. Calcium_Oxalate_Crystals    (origin [ 0.00, -0.50, -0.10]) - 9 faceted polyhedral calcium oxalate micro-crystals scattered cleanly across the dependent bladder floor
  7. Impacted_Neck_Calculus      (origin [ 0.00, -0.55, -0.04]) - Prominent faceted spiculated mulberry calcium oxalate calculus poised above the internal urethral orifice
  8. Vesical_Vascular_Plexus     (origin [ 0.00,  0.00,  0.00]) - Bilateral superior/inferior vesical arteries (#B84A39) & perivesical venous plexus (#3A6B7C) hugging exterior wall with clean clearance

Three.js Anchors & Particle Paths (Blender XYZ == Three.js XYZ):
  - Bladder Dome / Rugae:        [ 0.00,  0.54, -0.50]
  - Right Ureteral Orifice (-X): [-0.36, -0.02, -0.56]
  - Left Ureteral Orifice (+X):  [ 0.36, -0.02, -0.56]
  - Trigone Center:              [ 0.00, -0.26, -0.54]
  - Urine Pool Meniscus:         [ 0.00, -0.22, -0.06]
  - Oxalate Crystal Floor:       [-0.22, -0.48, -0.14]
  - Bladder Neck / Calculus:     [ 0.00, -0.55, -0.04]
  - Impaction Target in Neck:    [ 0.00, -0.78, -0.02]
  - Internal Sphincter Ring:     [ 0.00, -0.84,  0.02]
  - External Sphincter Ring:     [ 0.00, -1.10,  0.02]
  - Right Ureter Inflow Curve:   [(-0.62, 1.16, -0.48), (-0.64, 0.72, -0.60), (-0.62, 0.30, -0.68), (-0.48, 0.08, -0.66), (-0.36, -0.02, -0.54), (-0.20, -0.28, -0.32)]
  - Left Ureter Inflow Curve:    [( 0.62, 1.16, -0.48), ( 0.64, 0.72, -0.60), ( 0.62, 0.30, -0.68), ( 0.48, 0.08, -0.66), ( 0.36, -0.02, -0.54), ( 0.20, -0.28, -0.32)]
  - Urethral Voiding Outflow:    [( 0.00, -0.22, -0.14), ( 0.00, -0.48, -0.08), ( 0.00, -0.76, -0.02), ( 0.00, -1.00,  0.00), ( 0.00, -1.26,  0.00)]
  - Ascending Bacterial Path:    [( 0.00, -1.24,  0.02), ( 0.00, -0.96,  0.00), ( 0.00, -0.66, -0.16), ( 0.16, -0.32, -0.46), ( 0.36, -0.02, -0.54), ( 0.54,  0.42, -0.66)]

5-Step Camera Presets (Three.js):
  - Step 01 (Compliance & Rugae):        pos ( 0.00,  0.14,  4.45), target ( 0.00,  0.04, -0.12)
  - Step 02 (Urine Concentration & Sat): pos (-0.42, -0.18,  3.75), target (-0.08, -0.32, -0.14)
  - Step 03 (Trigone & Ascending UTI):   pos ( 0.66, -0.16,  3.50), target ( 0.04, -0.24, -0.34)
  - Step 04 (Neck Calculus & Sphincter): pos ( 0.36, -0.68,  3.10), target ( 0.00, -0.74, -0.02)
  - Step 05 (Global Synthesis Overview): pos ( 0.14, -0.06,  5.15), target ( 0.00, -0.06, -0.08)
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


# =============================================================================
# Shared Parametric Bladder Anatomy (Blender XYZ == Three.js XYZ)
# =============================================================================

BLADDER_ORIGIN = Vector((0.00, 0.08, 0.00))
TRIGONE_ORIGIN = Vector((0.00, -0.30, -0.46))
SPHINCTER_ORIGIN = Vector((0.00, -0.96, 0.00))
URINE_ORIGIN = Vector((0.00, -0.66, 0.00))
CRYSTALS_ORIGIN = Vector((0.00, -0.50, -0.10))
NECK_CALCULUS_ORIGIN = Vector((0.00, -0.55, -0.04))


def bladder_profile(s: float):
    """
    Smooth rounded ovoid-pear urinary bladder profile from bladder neck (s=0.0)
    up to lush spherical superior dome (s=1.0).
    Returns (y_world, rx_outer, rz_outer, wall_thickness).
    """
    # Use polar angle theta from lower neck (0.14*pi) to smooth spherical top (pi)
    # so the superior dome is truly round and plump (zero peach-tip pointiness!)
    theta = lerp(0.15 * math.pi, math.pi, s)
    # Y: smooth spherical rise from -0.71 at neck to +0.86 at dome
    y_sphere = 0.075 - 0.785 * math.cos(theta)
    # Gentle downward elongation at the very bottom funnel (s < 0.16)
    neck_pull = -0.08 * (1.0 - smoothstep(0.0, 0.22, s)) ** 2
    y = y_sphere + neck_pull

    # Radius: spherical dome above s=0.20, smoothly tapering funnel into bladder neck at s=0
    r_sphere = 0.855 * math.sin(theta)
    # Slightly fuller mid-lower body
    pear_mod = 1.0 + 0.065 * math.sin(s * math.pi) * (1.0 - 0.35 * s)
    r_body = r_sphere * pear_mod
    # At s=0, ensure clean neck outer radius ~ 0.215 that matches Internal_Urethral_Sphincter
    neck_blend = 1.0 - smoothstep(0.0, 0.20, s)
    r_base = lerp(r_body, 0.215, neck_blend * 0.62)

    rx = r_base * 1.05
    rz = r_base * 0.88
    wt = lerp(0.114, 0.102, smoothstep(0.0, 0.75, s))
    return y, rx, rz, wt


def bladder_surface_point(s: float, phi: float, is_inner: bool = False, extra_radial: float = 0.0) -> Vector:
    """
    Evaluates a point on the outer or inner bladder surface in WORLD coordinates.
    phi convention:
      phi = 0       -> +X (viewer's right / anatomical left)
      phi = pi/2    -> -Z (posterior wall!)
      phi = pi      -> -X (viewer's left / anatomical right)
      phi = 3*pi/2  -> +Z (anterior cutaway side!)
    Note: cos(pi/2 - sign * delta) = sign * sin(delta), so:
      - sign = +1 (+X side): phi = pi/2 - delta
      - sign = -1 (-X side): phi = pi/2 + delta
    """
    y, rx, rz, wt = bladder_profile(s)
    if is_inner:
        r_x = max(0.014, rx - wt + extra_radial)
        r_z = max(0.014, rz - wt + extra_radial)
    else:
        r_x = max(0.0, rx + extra_radial)
        r_z = max(0.0, rz + extra_radial)
    x = r_x * math.cos(phi)
    z = -r_z * math.sin(phi)
    return Vector((x, y, z))


def trigone_mask(s: float, phi: float) -> float:
    """
    Smooth 0..1 mask on the posterior-inferior inner wall covering the classic inverted triangle
    of the bladder trigone:
      - Superior base (interureteric crest) at s ~ 0.44 (y ~ -0.02, clearly above the urine pool!)
      - Inferior apex at s ~ 0.03 (internal urethral orifice)
      - Centered around posterior midline phi = pi/2
    """
    if s < 0.015 or s > 0.51:
        return 0.0
    v_tri = clamp((s - 0.025) / 0.425, 0.0, 1.0)
    half_phi = lerp(0.11, 0.56, v_tri ** 0.90)
    d_phi = abs(phi - 0.5 * math.pi)
    m_side = 1.0 - smoothstep(half_phi * 0.72, half_phi * 1.08, d_phi)
    m_bot = smoothstep(0.015, 0.055, s)
    m_top = 1.0 - smoothstep(0.415, 0.485, s)
    return m_side * m_bot * m_top


# =============================================================================
# 1. Bladder_Detrusor_Wall (Hollow +Z Cutaway, Interlaced Outer Muscle, 3D Rugae, Beveled Rim)
# =============================================================================

def build_bladder_detrusor_wall(mat_outer, mat_mucosa, mat_rim):
    bm = bmesh.new()

    ns = 60
    n_phi = 52

    outer_rows = []
    inner_rows = []
    bev_l1, bev_lm, bev_l2 = [], [], []
    bev_r1, bev_rm, bev_r2 = [], [], []

    # Cut open anteriorly (+Z) with a completely uniform meridional slice plane phi in [-0.08*pi, 1.08*pi]
    # so the cut edge forms a crisp, museum-grade continuous rounded arch over the dome with zero pinch!
    phi_start = -0.08 * math.pi
    phi_end = 1.08 * math.pi

    for i in range(ns):
        s = lerp(0.0, 0.942, i / (ns - 1))
        y, rx, rz, wt = bladder_profile(s)
        o_row = []
        i_row = []

        for j in range(n_phi + 1):
            fj = j / n_phi
            phi = lerp(phi_start, phi_end, fj)

            # Outer interlaced detrusor smooth muscle bundles (longitudinal + oblique + circular micro-relief)
            detrusor_env = smoothstep(0.04, 0.16, s) * (1.0 - smoothstep(0.88, 0.97, s))
            detrusor_relief = (
                0.0085 * math.sin(s * 28.0 + phi * 5.0) * math.cos(s * 18.0 - phi * 6.0)
                + 0.0055 * math.sin(phi * 14.0 + s * 9.0)
            ) * detrusor_env

            # Deeply sculpted 3D mucosal rugae (tortuous interlaced folds), cleanly silenced in the Trigone!
            t_mask = trigone_mask(s, phi)
            rugae_env = (
                smoothstep(0.06, 0.20, s)
                * (1.0 - smoothstep(0.86, 0.96, s))
                * (1.0 - t_mask)
                * smoothstep(0.0, 0.07, fj)
                * smoothstep(0.0, 0.07, 1.0 - fj)
            )
            # Multi-frequency organic winding mucosal folds (high visual depth!)
            warp = 0.65 * math.sin(phi * 3.5 + s * 6.0)
            rugae = (
                0.024 * math.sin(s * 28.0 + phi * 6.5 + warp)
                + 0.017 * math.cos(s * 38.0 - phi * 7.5 + warp * 0.8)
                + 0.011 * math.sin(s * 18.0 + phi * 12.0)
            ) * rugae_env
            trigone_bed_recess = 0.008 * t_mask

            po = bladder_surface_point(s, phi, is_inner=False, extra_radial=detrusor_relief)
            pi_pt = bladder_surface_point(s, phi, is_inner=True, extra_radial=trigone_bed_recess - rugae)

            o_row.append(bm.verts.new(po - BLADDER_ORIGIN))
            i_row.append(bm.verts.new(pi_pt - BLADDER_ORIGIN))

        # Smooth 3-segment rounded organic bevel along both left & right cutaway lips
        for is_left in (True, False):
            phi_e = phi_start if is_left else phi_end
            p_out = o_row[0].co if is_left else o_row[-1].co
            p_in = i_row[0].co if is_left else i_row[-1].co
            mid = 0.5 * (p_out + p_in)
            p_probe = bladder_surface_point(s, phi_e + (-0.05 if is_left else 0.05), is_inner=False) - BLADDER_ORIGIN
            lip_out = p_probe - p_out
            if lip_out.length > 1e-5:
                lip_out.normalize()
            else:
                lip_out = Vector((0.0, 0.0, 1.0))
            # Taper bevel forward bulge gently near the top pole so the dome arch joins smoothly
            pole_fade = 1.0 - 0.35 * smoothstep(0.82, 0.942, s)
            b_rad = wt * 0.30 * pole_fade
            v1 = bm.verts.new(p_out.lerp(p_in, 0.22) + lip_out * (b_rad * 0.76))
            vm = bm.verts.new(mid + lip_out * b_rad)
            v2 = bm.verts.new(p_out.lerp(p_in, 0.78) + lip_out * (b_rad * 0.76))
            if is_left:
                bev_l1.append(v1)
                bev_lm.append(vm)
                bev_l2.append(v2)
            else:
                bev_r1.append(v1)
                bev_rm.append(vm)
                bev_r2.append(v2)

        outer_rows.append(o_row)
        inner_rows.append(i_row)

    for i in range(ns - 1):
        for j in range(n_phi):
            bm.faces.new((outer_rows[i][j], outer_rows[i + 1][j], outer_rows[i + 1][j + 1], outer_rows[i][j + 1])).material_index = 0
            bm.faces.new((inner_rows[i][j + 1], inner_rows[i + 1][j + 1], inner_rows[i + 1][j], inner_rows[i][j])).material_index = 1

        bm.faces.new((outer_rows[i][0], bev_l1[i], bev_l1[i + 1], outer_rows[i + 1][0])).material_index = 2
        bm.faces.new((bev_l1[i], bev_lm[i], bev_lm[i + 1], bev_l1[i + 1])).material_index = 2
        bm.faces.new((bev_lm[i], bev_l2[i], bev_l2[i + 1], bev_lm[i + 1])).material_index = 2
        bm.faces.new((bev_l2[i], inner_rows[i][0], inner_rows[i + 1][0], bev_l2[i + 1])).material_index = 2

        bm.faces.new((outer_rows[i][-1], outer_rows[i + 1][-1], bev_r1[i + 1], bev_r1[i])).material_index = 2
        bm.faces.new((bev_r1[i], bev_r1[i + 1], bev_rm[i + 1], bev_rm[i])).material_index = 2
        bm.faces.new((bev_rm[i], bev_rm[i + 1], bev_r2[i + 1], bev_r2[i])).material_index = 2
        bm.faces.new((bev_r2[i], bev_r2[i + 1], inner_rows[i + 1][-1], inner_rows[i][-1])).material_index = 2

    # Smooth spherical apex closure with seamless arched bevel bridge (zero V-notch!)
    y_top, _, _, wt_top = bladder_profile(1.0)
    p_l_o, p_r_o = outer_rows[-1][0].co, outer_rows[-1][-1].co
    p_l_i, p_r_i = inner_rows[-1][0].co, inner_rows[-1][-1].co
    p_mid_o = 0.5 * (p_l_o + p_r_o)
    p_mid_i = 0.5 * (p_l_i + p_r_i)
    # Lift arch apex smoothly along +Y so the bevel rim continues in a flawless rounded dome curve
    p_apex_out = Vector((0.0, max(y_top - BLADDER_ORIGIN.y, p_mid_o.y + 0.022), p_mid_o.z - 0.018))
    p_apex_in = Vector((0.0, max(y_top - wt_top - BLADDER_ORIGIN.y, p_mid_i.y + 0.018), p_mid_i.z - 0.016))
    v_ao = bm.verts.new(p_apex_out)
    v_ai = bm.verts.new(p_apex_in)
    v_ab1 = bm.verts.new(0.5 * (bev_l1[-1].co + bev_r1[-1].co) + Vector((0.0, 0.022, 0.004)))
    v_abm = bm.verts.new(0.5 * (bev_lm[-1].co + bev_rm[-1].co) + Vector((0.0, 0.020, 0.006)))
    v_ab2 = bm.verts.new(0.5 * (bev_l2[-1].co + bev_r2[-1].co) + Vector((0.0, 0.018, 0.004)))

    for j in range(n_phi):
        bm.faces.new((outer_rows[-1][j], v_ao, outer_rows[-1][j + 1])).material_index = 0
        bm.faces.new((inner_rows[-1][j + 1], v_ai, inner_rows[-1][j])).material_index = 1

    bm.faces.new((outer_rows[-1][0], v_ao, v_ab1, bev_l1[-1])).material_index = 2
    bm.faces.new((bev_l1[-1], v_ab1, v_abm, bev_lm[-1])).material_index = 2
    bm.faces.new((bev_lm[-1], v_abm, v_ab2, bev_l2[-1])).material_index = 2
    bm.faces.new((bev_l2[-1], v_ab2, v_ai, inner_rows[-1][0])).material_index = 2

    bm.faces.new((outer_rows[-1][-1], bev_r1[-1], v_ab1, v_ao)).material_index = 2
    bm.faces.new((bev_r1[-1], bev_rm[-1], v_abm, v_ab1)).material_index = 2
    bm.faces.new((bev_rm[-1], bev_r2[-1], v_ab2, v_abm)).material_index = 2
    bm.faces.new((bev_r2[-1], inner_rows[-1][-1], v_ai, v_ab2)).material_index = 2

    # Clean bottom rim cap at s=0 (sits seamlessly flush with Internal_Urethral_Sphincter)
    for j in range(n_phi):
        bm.faces.new((outer_rows[0][j + 1], inner_rows[0][j + 1], inner_rows[0][j], outer_rows[0][j])).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Bladder_Detrusor_Wall")
    bm.to_mesh(mesh)
    bm.free()

    def wall_vcol(co, nrm, mi):
        if mi == 0:
            fiber = (
                0.065 * math.sin(co.y * 22.0 + co.x * 16.0)
                + 0.045 * math.cos(co.y * 15.0 - co.z * 18.0)
            )
            lift = smoothstep(-0.75, 0.85, co.y)
            v = clamp(0.86 + 0.12 * lift + fiber, 0.74, 1.0)
            return (v, v * 0.92, v * 0.89)
        elif mi == 1:
            # Stronger ridge/valley tonal sculpting so 3D mucosal rugae pop cleanly in WebGL & Cycles!
            r_xy = math.hypot(co.x, co.z)
            fold = (
                0.11 * math.sin(co.y * 30.0 + co.x * 16.0)
                + 0.07 * math.cos(co.x * 20.0 - co.y * 24.0)
            )
            v = clamp(0.90 + fold + 0.05 * smoothstep(0.2, 0.8, r_xy), 0.74, 1.0)
            return (v, v * 0.91, v * 0.87)
        else:
            # Cutaway muscularis rim showing warm pale beige-cream cross-section
            depth = smoothstep(-0.65, 0.75, co.y)
            v = clamp(0.94 + 0.05 * depth, 0.88, 1.0)
            return (v, v * 0.96, v * 0.91)

    apply_vertex_color_fn(mesh, wall_vcol)
    obj = bpy.data.objects.new("Bladder_Detrusor_Wall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = BLADDER_ORIGIN
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_mucosa)
    obj.data.materials.append(mat_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Bladder_Trigone_Plate (Smooth Inverted Triangle on Posterior-Inferior Wall)
# =============================================================================

def build_bladder_trigone_plate(mat_trigone):
    """
    Constructs the classic smooth, wrinkle-free triangular Bladder Trigone conforming exactly
    to the posterior-inferior inner bladder wall, with a prominent Interureteric Crest (Mercier bar)
    at s=0.44 clearly visible ABOVE the urine meniscus, tapering down to the internal urethral orifice.
    """
    bm = bmesh.new()

    nu = 28
    nv = 28

    front_grid = []
    back_grid = []

    for iv in range(nv + 1):
        v = iv / nv  # 0 = urethral orifice apex, 1 = superior interureteric crest
        s = lerp(0.035, 0.445, v)
        half_phi = lerp(0.095, 0.515, v ** 0.92)

        f_row = []
        b_row = []
        for iu in range(nu + 1):
            u = lerp(-1.0, 1.0, iu / nu)
            # Classic gentle upward-concave dip along the superior interureteric crest
            s_curved = s - 0.022 * (1.0 - u * u) * smoothstep(0.50, 1.0, v)
            phi = 0.5 * math.pi - u * half_phi

            edge_u = 1.0 - smoothstep(0.76, 1.0, abs(u))
            edge_v = smoothstep(0.0, 0.14, v) * (1.0 - smoothstep(0.86, 1.0, v))
            # Prominent smooth Interureteric Crest connecting the two ureteral orifices
            crest = 0.020 * math.exp(-((v - 0.88) / 0.10) ** 2) * (1.0 - 0.18 * u * u)
            # Subtle Bell's muscle lateral border ridges converging to bladder neck
            bell_ridge = 0.010 * math.exp(-((abs(u) - 0.82) / 0.16) ** 2) * smoothstep(0.08, 0.88, v)

            thickness = 0.015 + 0.024 * edge_u * edge_v + crest + bell_ridge

            p_back = bladder_surface_point(s_curved, phi, is_inner=True, extra_radial=0.005)
            p_front = bladder_surface_point(s_curved, phi, is_inner=True, extra_radial=-thickness)

            f_row.append(bm.verts.new(p_front - TRIGONE_ORIGIN))
            b_row.append(bm.verts.new(p_back - TRIGONE_ORIGIN))

        front_grid.append(f_row)
        back_grid.append(b_row)

    for iv in range(nv):
        for iu in range(nu):
            bm.faces.new((front_grid[iv][iu], front_grid[iv + 1][iu], front_grid[iv + 1][iu + 1], front_grid[iv][iu + 1])).material_index = 0
            bm.faces.new((back_grid[iv][iu + 1], back_grid[iv + 1][iu + 1], back_grid[iv + 1][iu], back_grid[iv][iu])).material_index = 0

    # Watertight organic edges
    for iu in range(nu):
        bm.faces.new((front_grid[0][iu], front_grid[0][iu + 1], back_grid[0][iu + 1], back_grid[0][iu])).material_index = 0
        bm.faces.new((front_grid[nv][iu + 1], front_grid[nv][iu], back_grid[nv][iu], back_grid[nv][iu + 1])).material_index = 0
    for iv in range(nv):
        bm.faces.new((front_grid[iv + 1][0], front_grid[iv][0], back_grid[iv][0], back_grid[iv + 1][0])).material_index = 0
        bm.faces.new((front_grid[iv][nu], front_grid[iv + 1][nu], back_grid[iv + 1][nu], back_grid[iv][nu])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Bladder_Trigone_Plate")
    bm.to_mesh(mesh)
    bm.free()

    def trigone_vcol(co, nrm, mi):
        # Clean porcelain-pink silky glow, slightly brighter along interureteric crest to stand out from rugae
        lift = smoothstep(-0.32, 0.34, co.y)
        v = clamp(0.93 + 0.07 * lift, 0.88, 1.0)
        return (v, v * 0.95, v * 0.91)

    apply_vertex_color_fn(mesh, trigone_vcol)
    obj = bpy.data.objects.new("Bladder_Trigone_Plate", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = TRIGONE_ORIGIN
    obj.data.materials.append(mat_trigone)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Ureters_Bilateral (Oblique Intramural Anti-Reflux Ureters + Orifice Papillae)
# =============================================================================

def build_ureters_bilateral(mat_ureter, mat_orifice):
    bm = bmesh.new()

    # Exact target coordinates of the two upper corners of the Trigone (y ~ -0.02, ABOVE urine pool!)
    # CRITICAL: phi = 0.5*pi - sign * phi_offset so cos(phi) = sign * sin(phi_offset) matches sign (+X / -X)!
    s_orifice = 0.435
    phi_offset = 0.480

    for sign in (-1.0, 1.0):
        phi_or = 0.5 * math.pi - sign * phi_offset
        p_orifice_in = bladder_surface_point(s_orifice, phi_or, is_inner=True, extra_radial=-0.028)
        # Oblique anti-reflux intramural course with strictly monotonic descending Y (zero hook!)
        p_intramural = bladder_surface_point(s_orifice + 0.055, phi_or - sign * 0.09, is_inner=False, extra_radial=-0.032)
        p_entry_outer = bladder_surface_point(s_orifice + 0.115, phi_or - sign * 0.16, is_inner=False, extra_radial=0.052)

        ureter_ctrl = [
            (sign * 0.56,  1.16, -0.62),                              # Superior pelvic ureter descending smoothly from kidney
            (sign * 0.58,  0.80, -0.74),                              # Smooth posterior-lateral sweep behind upper wall
            (sign * 0.58,  p_entry_outer.y + 0.28, -0.78),            # Monotonic descent approaching posterior wall
            (p_entry_outer.x, p_entry_outer.y, p_entry_outer.z),      # Oblique entry into posterior-lateral detrusor
            (p_intramural.x,  p_intramural.y,  p_intramural.z),       # Anti-reflux intramural tunnel inside muscle wall
            (p_orifice_in.x,  p_orifice_in.y,  p_orifice_in.z),       # Opens cleanly at upper corner of Trigone
        ]
        u_pts = sample_curve(ureter_ctrl, steps=34)
        u_rads = [lerp(0.064, 0.038, smoothstep(0.60, 1.0, i / 34)) for i in range(35)]
        add_tube_to_bmesh(bm, u_pts, u_rads, ring_steps=16, mat_idx=0, cap_start=True, cap_end=True)

        # Sculpted ureteral orifice papilla mound sitting cleanly at the upper trigone corner
        inward = (Vector((0.0, -0.05, 0.20)) - p_orifice_in).normalized()
        up_vec = Vector((0.0, 1.0, 0.0))
        right_vec = inward.cross(up_vec).normalized()
        up_vec = right_vec.cross(inward).normalized()

        # Subtle oblique tilt (anatomically ureteral slits angle inferomedially)
        tilt = -sign * 0.35
        r_tilt = (right_vec * math.cos(tilt) + up_vec * math.sin(tilt)).normalized()
        u_tilt = (-right_vec * math.sin(tilt) + up_vec * math.cos(tilt)).normalized()

        n_u = 20
        n_v = 12
        R_maj = 0.044
        r_min = 0.020
        rings = []
        for iu in range(n_u):
            u_ang = (iu / n_u) * math.tau
            ring = []
            for iv in range(n_v):
                v_ang = (iv / n_v) * math.tau
                rr = R_maj + r_min * math.cos(v_ang)
                lx = rr * math.cos(u_ang) * 1.22
                ly = rr * math.sin(u_ang) * 0.78
                lz = r_min * math.sin(v_ang) * 0.90
                pt = p_orifice_in + r_tilt * lx + u_tilt * ly + inward * (lz + 0.008)
                ring.append(bm.verts.new(pt))
            rings.append(ring)
        for iu in range(n_u):
            iun = (iu + 1) % n_u
            for iv in range(n_v):
                ivn = (iv + 1) % n_v
                bm.faces.new((rings[iu][iv], rings[iun][iv], rings[iun][ivn], rings[iu][ivn])).material_index = 1

        # Recessed dark slit inside the papilla
        slit_center = bm.verts.new(p_orifice_in - inward * 0.012)
        slit_ring = []
        for iu in range(n_u):
            u_ang = (iu / n_u) * math.tau
            pt = p_orifice_in + r_tilt * (0.028 * math.cos(u_ang)) + u_tilt * (0.016 * math.sin(u_ang)) + inward * 0.003
            slit_ring.append(bm.verts.new(pt))
        for iu in range(n_u):
            iun = (iu + 1) % n_u
            bm.faces.new((slit_ring[iun], slit_ring[iu], slit_center)).material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Ureters_Bilateral")
    bm.to_mesh(mesh)
    bm.free()

    def ureter_vcol(co, nrm, mi):
        if mi == 0:
            v = clamp(0.90 + 0.08 * smoothstep(-0.2, 1.1, co.y), 0.82, 1.0)
            return (v, v * 0.93, v * 0.86)
        return (0.90, 0.74, 0.68)

    apply_vertex_color_fn(mesh, ureter_vcol)
    obj = bpy.data.objects.new("Ureters_Bilateral", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_ureter)
    obj.data.materials.append(mat_orifice)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Internal_Urethral_Sphincter (Seamless Funnel Neck + Tightly Wrapped Sphincter Rings)
# =============================================================================

def build_internal_urethral_sphincter(mat_outer, mat_mucosa, mat_rim, mat_int_sph, mat_ext_sph):
    bm = bmesh.new()

    # Exact neck radii from bladder_profile(0.0) so junction is 100% seamless!
    y0, rx0, rz0, wt0 = bladder_profile(0.0)

    ns = 28
    n_phi = 32
    phi_start = -0.08 * math.pi
    phi_end = 1.08 * math.pi

    outer_rows, inner_rows = [], []
    bev_l1, bev_lm, bev_l2 = [], [], []
    bev_r1, bev_rm, bev_r2 = [], [], []

    for i in range(ns + 1):
        t = i / ns
        y = lerp(y0 + 0.008, -1.28, t)
        rx_out = lerp(rx0, 0.132, smoothstep(0.0, 0.56, t))
        rz_out = lerp(rz0, 0.118, smoothstep(0.0, 0.56, t))
        wt = lerp(wt0, 0.056, smoothstep(0.0, 0.62, t))
        rx_in = max(0.052, rx_out - wt)
        rz_in = max(0.048, rz_out - wt)

        o_row, i_row = [], []
        for j in range(n_phi + 1):
            phi = lerp(phi_start, phi_end, j / n_phi)
            u_fold = 0.006 * math.sin(phi * 10.0) * smoothstep(0.12, 0.85, t)
            po = Vector((rx_out * math.cos(phi), y, -rz_out * math.sin(phi))) - SPHINCTER_ORIGIN
            pi = Vector(((rx_in - u_fold) * math.cos(phi), y, -(rz_in - u_fold) * math.sin(phi))) - SPHINCTER_ORIGIN
            o_row.append(bm.verts.new(po))
            i_row.append(bm.verts.new(pi))

        # Matching 3-segment rounded bevel lips
        b_rad = wt * 0.28
        for is_left in (True, False):
            p_out = o_row[0].co if is_left else o_row[-1].co
            p_in = i_row[0].co if is_left else i_row[-1].co
            mid = 0.5 * (p_out + p_in)
            lip_out = Vector((0.0, 0.0, 1.0))
            v1 = bm.verts.new(p_out.lerp(p_in, 0.22) + lip_out * (b_rad * 0.76))
            vm = bm.verts.new(mid + lip_out * b_rad)
            v2 = bm.verts.new(p_out.lerp(p_in, 0.78) + lip_out * (b_rad * 0.76))
            if is_left:
                bev_l1.append(v1)
                bev_lm.append(vm)
                bev_l2.append(v2)
            else:
                bev_r1.append(v1)
                bev_rm.append(vm)
                bev_r2.append(v2)

        outer_rows.append(o_row)
        inner_rows.append(i_row)

    for i in range(ns):
        for j in range(n_phi):
            bm.faces.new((outer_rows[i][j], outer_rows[i + 1][j], outer_rows[i + 1][j + 1], outer_rows[i][j + 1])).material_index = 0
            bm.faces.new((inner_rows[i][j + 1], inner_rows[i + 1][j + 1], inner_rows[i + 1][j], inner_rows[i][j])).material_index = 1
        bm.faces.new((outer_rows[i][0], bev_l1[i], bev_l1[i + 1], outer_rows[i + 1][0])).material_index = 2
        bm.faces.new((bev_l1[i], bev_lm[i], bev_lm[i + 1], bev_l1[i + 1])).material_index = 2
        bm.faces.new((bev_lm[i], bev_l2[i], bev_l2[i + 1], bev_lm[i + 1])).material_index = 2
        bm.faces.new((bev_l2[i], inner_rows[i][0], inner_rows[i + 1][0], bev_l2[i + 1])).material_index = 2

        bm.faces.new((outer_rows[i][-1], outer_rows[i + 1][-1], bev_r1[i + 1], bev_r1[i])).material_index = 2
        bm.faces.new((bev_r1[i], bev_r1[i + 1], bev_rm[i + 1], bev_rm[i])).material_index = 2
        bm.faces.new((bev_rm[i], bev_rm[i + 1], bev_r2[i + 1], bev_r2[i])).material_index = 2
        bm.faces.new((bev_r2[i], bev_r2[i + 1], inner_rows[i + 1][-1], inner_rows[i][-1])).material_index = 2

    for j in range(n_phi):
        bm.faces.new((outer_rows[-1][j], inner_rows[-1][j], inner_rows[-1][j + 1], outer_rows[-1][j + 1])).material_index = 2

    # B. Tightly integrated muscular cuffs: Internal Urethral Sphincter (smooth muscle) & External Sphincter (skeletal)
    def add_sphincter_cuff(y_center: float, half_h: float, r_inner_x: float, r_inner_z: float, cuff_thick: float, mat_idx: int):
        n_arc = 30
        n_v = 14
        a0 = -0.07 * math.pi
        a1 = 1.07 * math.pi
        rings = []
        for ia in range(n_arc + 1):
            ang = lerp(a0, a1, ia / n_arc)
            ca, sa = math.cos(ang), math.sin(ang)
            rad_dir = Vector((ca, 0.0, -sa)).normalized()
            ring = []
            for iv in range(n_v):
                v_ang = (iv / n_v) * math.tau
                # D-shaped muscular cuff: flat inner side hugging the urethral wall, plump convex outer muscular belly!
                cv = math.cos(v_ang)
                sv = math.sin(v_ang)
                # Offset center slightly outward from urethra wall so cuff wraps tightly around it
                out_bulge = cuff_thick * (0.50 + 0.50 * cv)
                # Subtle horizontal circular muscle bundle striations
                striation = 0.005 * math.sin(sv * 8.0)
                base_p = Vector((r_inner_x * ca, y_center, -r_inner_z * sa))
                pt = base_p + rad_dir * (out_bulge + striation - 0.012) + Vector((0.0, half_h * sv, 0.0))
                ring.append(bm.verts.new(pt - SPHINCTER_ORIGIN))
            rings.append(ring)

        for ia in range(n_arc):
            rA, rB = rings[ia], rings[ia + 1]
            for iv in range(n_v):
                ivn = (iv + 1) % n_v
                bm.faces.new((rA[iv], rB[iv], rB[ivn], rA[ivn])).material_index = mat_idx

        # Smooth slightly domed anatomical cut-face caps showing muscular collar cross-section
        for is_start in (True, False):
            ang = a0 if is_start else a1
            ca, sa = math.cos(ang), math.sin(ang)
            rad_dir = Vector((ca, 0.0, -sa)).normalized()
            tan_dir = Vector((sa, 0.0, ca)).normalized()
            if not is_start:
                tan_dir = -tan_dir
            c_cap = Vector((r_inner_x * ca, y_center, -r_inner_z * sa)) + rad_dir * (cuff_thick * 0.48) + tan_dir * 0.014
            v_cap = bm.verts.new(c_cap - SPHINCTER_ORIGIN)
            r_end = rings[0] if is_start else rings[-1]
            for iv in range(n_v):
                ivn = (iv + 1) % n_v
                if is_start:
                    bm.faces.new((r_end[ivn], r_end[iv], v_cap)).material_index = mat_idx
                else:
                    bm.faces.new((r_end[iv], r_end[ivn], v_cap)).material_index = mat_idx

    # Internal Urethral Sphincter (broad smooth muscle collar hugging bladder neck y = -0.84)
    add_sphincter_cuff(y_center=-0.845, half_h=0.095, r_inner_x=0.176, r_inner_z=0.156, cuff_thick=0.088, mat_idx=3)
    # External Urethral Sphincter (voluntary striated muscle band hugging proximal urethra y = -1.10)
    add_sphincter_cuff(y_center=-1.105, half_h=0.072, r_inner_x=0.132, r_inner_z=0.118, cuff_thick=0.078, mat_idx=4)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Internal_Urethral_Sphincter")
    bm.to_mesh(mesh)
    bm.free()

    def sph_vcol(co, nrm, mi):
        if mi in (3, 4):
            band = 0.09 * math.sin(co.y * 60.0)
            v = clamp(0.90 + band, 0.78, 1.0)
            return (v, v * 0.87, v * 0.84)
        elif mi == 1:
            return (0.95, 0.89, 0.86)
        elif mi == 2:
            return (0.97, 0.93, 0.88)
        return (0.92, 0.86, 0.83)

    apply_vertex_color_fn(mesh, sph_vcol)
    obj = bpy.data.objects.new("Internal_Urethral_Sphincter", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = SPHINCTER_ORIGIN
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_mucosa)
    obj.data.materials.append(mat_rim)
    obj.data.materials.append(mat_int_sph)
    obj.data.materials.append(mat_ext_sph)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Urine_Fluid_Pool (Clear Translucent Amber Urine Volume with Concave Meniscus)
# =============================================================================

def build_urine_fluid_pool(mat_urine):
    """
    Constructs a crystal-clear translucent pale-amber urine volume filling the lower cavity
    (world Y from -0.66 up to -0.22), sitting cleanly BELOW the interureteric crest & ureteral
    orifices so the Trigone and orifices are 100% unobstructed, while enveloping the crystals
    with a crisp concave liquid meniscus and generous inner-wall clearance.
    """
    bm = bmesh.new()

    ns = 20
    n_phi = 30
    s_min = 0.045
    s_max = 0.315  # y ~ -0.22 (leaves entire upper trigone & bilateral ureteral orifices crystal clear!)
    phi_start = 0.03 * math.pi
    phi_end = 0.97 * math.pi

    wall_rows = []
    front_rows = []
    n_front = 8  # Smooth multi-column front cutaway surface so zero vertical shading crease appears!

    for i in range(ns + 1):
        t = i / ns
        s = lerp(s_min, s_max, t)
        row = []
        for j in range(n_phi + 1):
            phi = lerp(phi_start, phi_end, j / n_phi)
            t_m = trigone_mask(s, phi)
            clearance = 0.056 + 0.028 * t_m
            pt = bladder_surface_point(s, phi, is_inner=True, extra_radial=-clearance)
            if i == ns:
                pt.y = bladder_profile(s_max)[0]
            row.append(bm.verts.new(pt - URINE_ORIGIN))
        wall_rows.append(row)

        p0 = row[0].co
        p1 = row[-1].co
        f_row = [row[0]]
        for k in range(1, n_front):
            fk = k / n_front
            # Smooth gentle concave curve across the front liquid section
            pf = p0.lerp(p1, fk) + Vector((0.0, 0.0, -0.018 * math.sin(fk * math.pi)))
            f_row.append(bm.verts.new(pf))
        f_row.append(row[-1])
        front_rows.append(f_row)

    for i in range(ns):
        for j in range(n_phi):
            bm.faces.new((wall_rows[i][j], wall_rows[i + 1][j], wall_rows[i + 1][j + 1], wall_rows[i][j + 1])).material_index = 0
        for k in range(n_front):
            bm.faces.new((front_rows[i][k], front_rows[i][k + 1], front_rows[i + 1][k + 1], front_rows[i + 1][k])).material_index = 0

    p_bot_c = Vector((0.0, bladder_profile(s_min)[0] - 0.008, -0.08)) - URINE_ORIGIN
    v_bot = bm.verts.new(p_bot_c)
    for j in range(n_phi):
        bm.faces.new((wall_rows[0][j + 1], wall_rows[0][j], v_bot)).material_index = 0
    for k in range(n_front):
        bm.faces.new((front_rows[0][k], v_bot, front_rows[0][k + 1])).material_index = 0

    # Top concave liquid meniscus using unified perimeter ring (wall + front)
    top_perim = list(wall_rows[-1]) + list(reversed(front_rows[-1][1:-1]))
    n_p = len(top_perim)
    y_top = top_perim[0].co.y
    center_meniscus = Vector((0.0, y_top - 0.026, -0.22))
    v_top_c = bm.verts.new(center_meniscus)
    inner_top_ring = []
    for v_edge in top_perim:
        p_mid = v_edge.co.lerp(center_meniscus, 0.52)
        p_mid.y = y_top - 0.018
        inner_top_ring.append(bm.verts.new(p_mid))

    for k in range(n_p):
        kn = (k + 1) % n_p
        bm.faces.new((top_perim[k], inner_top_ring[k], inner_top_ring[kn], top_perim[kn])).material_index = 0
        bm.faces.new((inner_top_ring[k], v_top_c, inner_top_ring[kn])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Urine_Fluid_Pool")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Urine_Fluid_Pool", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = URINE_ORIGIN
    obj.data.materials.append(mat_urine)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6 & 7. Calcium_Oxalate_Crystals & Impacted_Neck_Calculus (Crisp Polyhedral Crystals)
# =============================================================================

def add_oxalate_crystal_to_bmesh(
    bm: bmesh.types.BMesh,
    center: Vector,
    radius: float,
    seed: float = 0.0,
    mat_idx: int = 0,
    spiculated: bool = False,
):
    """
    Creates crisp faceted polyhedral calcium oxalate dihydrate crystals (envelope/bipyramidal
    facets) or a larger spiculated mulberry calcium oxalate calculus.
    """
    subdiv = 2 if spiculated else 1
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    verts = ret["verts"]

    n_planes = 10 if spiculated else 6
    planes = [
        Vector((
            math.sin(seed * 3.7 + k * 2.13),
            math.cos(seed * 2.9 + k * 1.77),
            math.sin(seed * 1.9 + k * 3.41),
        )).normalized()
        for k in range(n_planes)
    ]

    for v in verts:
        p = v.co.copy()
        n = p.normalized()
        scale = 1.0
        if spiculated:
            # Distinct sharp crystalline mulberry spikes & planar facets
            spike = 0.0
            for idx, pl in enumerate(planes):
                d = n.dot(pl)
                if d > 0.58:
                    spike += ((d - 0.58) / 0.42) ** 1.35 * (0.34 + 0.08 * (idx % 3))
                elif d > 0.34:
                    scale -= (d - 0.34) * 0.16
            scale = scale + spike
        else:
            # Sharp bipyramidal/octahedral crystal habit
            for idx, pl in enumerate(planes):
                d = abs(n.dot(pl))
                if d > 0.52:
                    scale -= (d - 0.52) * (0.38 + 0.06 * (idx % 2))

        p.x *= scale * (1.10 + 0.08 * math.sin(seed))
        p.y *= scale * (0.88 + 0.07 * math.cos(seed * 1.4))
        p.z *= scale * (0.96 + 0.06 * math.sin(seed * 2.1))
        v.co = center + p

    vert_set = set(verts)
    for f in bm.faces:
        if all(v in vert_set for v in f.verts):
            f.material_index = mat_idx


def build_calcium_oxalate_crystals(mat_amber, mat_dark):
    bm = bmesh.new()
    # 9 prominent faceted polyhedral calcium oxalate micro-crystals on the lower cavity floor
    crystal_specs = [
        (Vector((-0.28, -0.44, -0.14)), 0.064, 1.3, 0),
        (Vector((-0.17, -0.51, -0.16)), 0.058, 2.7, 1),
        (Vector(( 0.20, -0.48, -0.15)), 0.066, 4.1, 0),
        (Vector(( 0.31, -0.40, -0.13)), 0.056, 5.5, 1),
        (Vector((-0.37, -0.35, -0.18)), 0.052, 6.8, 0),
        (Vector(( 0.36, -0.33, -0.18)), 0.054, 8.2, 0),
        (Vector((-0.11, -0.42, -0.24)), 0.050, 9.6, 1),
        (Vector(( 0.13, -0.40, -0.26)), 0.052, 11.0, 0),
        (Vector((-0.24, -0.54, -0.09)), 0.048, 12.4, 1),
    ]
    for pos, rad, seed, mi in crystal_specs:
        add_oxalate_crystal_to_bmesh(bm, pos - CRYSTALS_ORIGIN, rad, seed=seed, mat_idx=mi, spiculated=False)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Calcium_Oxalate_Crystals")
    bm.to_mesh(mesh)
    bm.free()

    def crys_vcol(co, nrm, mi):
        facet = 0.14 * math.sin(co.x * 38.0 + co.y * 32.0) * math.cos(co.z * 34.0)
        v = clamp(0.92 + facet, 0.74, 1.0)
        return (v, v * 0.88, v * 0.62)

    apply_vertex_color_fn(mesh, crys_vcol)
    obj = bpy.data.objects.new("Calcium_Oxalate_Crystals", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = CRYSTALS_ORIGIN
    obj.data.materials.append(mat_amber)
    obj.data.materials.append(mat_dark)
    # Crisp flat crystal facets (zero rubbery smoothing)
    for poly in mesh.polygons:
        poly.use_smooth = False
    return obj


def build_impacted_neck_calculus(mat_calculus):
    bm = bmesh.new()
    # Prominent faceted spiculated mulberry calcium oxalate calculus poised above bladder neck
    add_oxalate_crystal_to_bmesh(bm, Vector((0.0, 0.0, 0.0)), 0.095, seed=7.4, mat_idx=0, spiculated=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Impacted_Neck_Calculus")
    bm.to_mesh(mesh)
    bm.free()

    def calc_vcol(co, nrm, mi):
        r = co.length
        tip = smoothstep(0.072, 0.125, r)
        v = clamp(0.76 + 0.24 * tip, 0.70, 1.0)
        return (v, v * 0.86, v * 0.58)

    apply_vertex_color_fn(mesh, calc_vcol)
    obj = bpy.data.objects.new("Impacted_Neck_Calculus", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = NECK_CALCULUS_ORIGIN
    obj.data.materials.append(mat_calculus)
    # Crisp crystalline facets so it unmistakably reads as a stony mineral calculus!
    for poly in mesh.polygons:
        poly.use_smooth = False
    return obj


# =============================================================================
# 8. Vesical_Vascular_Plexus (Hugging Lateral Wall with Clean Clearance, Zero Floating)
# =============================================================================

def build_vesical_vascular_plexus(mat_artery, mat_vein):
    """
    Constructs bilateral superior/inferior vesical arteries (#B84A39) and perivesical venous
    plexus (#3A6B7C) curving gracefully along the exterior lateral & posterior-lateral detrusor
    wall with clean 0.028-0.038 clearance (zero wall penetration, zero floating hanging tails,
    and clearly separated arterial vs. venous tracks so there are zero dark AO smudges).
    """
    bm = bmesh.new()

    def wall_offset_curve(spec_list, steps=22):
        ctrl = [bladder_surface_point(s, phi, is_inner=False, extra_radial=clr) for (s, phi, clr) in spec_list]
        return sample_curve(ctrl, steps=steps)

    for sign in (-1.0, 1.0):
        # phi = delta for +X side (sign=+1), phi = pi - delta for -X side (sign=-1)
        # Positive delta moves posteriorly (-Z), safely behind the cutaway rim!
        def lat_phi(delta: float) -> float:
            return delta if sign > 0 else (math.pi - delta)

        # A. Superior Vesical Artery hugging lateral-anterior exterior (delta ~ 0.14..0.28)
        art_sup = wall_offset_curve([
            (0.06, lat_phi(0.18), 0.030),
            (0.22, lat_phi(0.14), 0.034),
            (0.42, lat_phi(0.12), 0.036),
            (0.62, lat_phi(0.16), 0.034),
            (0.78, lat_phi(0.26), 0.032),
            (0.88, lat_phi(0.42), 0.030),
        ], steps=26)
        add_tube_to_bmesh(bm, art_sup, [lerp(0.028, 0.012, i / 26) for i in range(27)], ring_steps=12, mat_idx=0)

        # B. Posterior-superior arterial twig branching cleanly over upper dome (never crossing vein!)
        art_twig = wall_offset_curve([
            (0.56, lat_phi(0.14), 0.034),
            (0.68, lat_phi(0.26), 0.032),
            (0.77, lat_phi(0.44), 0.030),
        ], steps=14)
        add_tube_to_bmesh(bm, art_twig, [lerp(0.018, 0.010, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)

        # C. Inferior Vesical Artery hugging lower bladder base tightly into bladder neck
        art_inf = wall_offset_curve([
            (0.26, lat_phi(0.15), 0.034),
            (0.14, lat_phi(0.16), 0.032),
            (0.04, lat_phi(0.17), 0.028),
        ], steps=14)
        add_tube_to_bmesh(bm, art_inf, [lerp(0.024, 0.014, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)

        # D. Vesical Venous Plexus running strictly posterior to the artery (delta ~ 0.34..0.44, zero overlap!)
        vein_main = wall_offset_curve([
            (0.80, lat_phi(0.46), 0.032),
            (0.64, lat_phi(0.38), 0.034),
            (0.44, lat_phi(0.34), 0.036),
            (0.24, lat_phi(0.32), 0.036),
            (0.10, lat_phi(0.28), 0.032),
            (0.02, lat_phi(0.24), 0.028),
        ], steps=26)
        add_tube_to_bmesh(bm, vein_main, [lerp(0.013, 0.030, i / 26) for i in range(27)], ring_steps=12, mat_idx=1)

        # E. Perivesical lower venous tributary curving gently along posterior-inferior base
        vein_trib = wall_offset_curve([
            (0.32, lat_phi(0.54), 0.034),
            (0.20, lat_phi(0.44), 0.035),
            (0.12, lat_phi(0.30), 0.033),
        ], steps=14)
        add_tube_to_bmesh(bm, vein_trib, [lerp(0.014, 0.024, i / 14) for i in range(15)], ring_steps=10, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Vesical_Vascular_Plexus")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Vesical_Vascular_Plexus", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Build, Diagnostics, Export & 4-Angle Headless Cycles Renderer
# =============================================================================

def build_bladder(
    output_path: str,
    preview_front: str | None = None,
    preview_oblique: str | None = None,
    preview_side: str | None = None,
    preview_back: str | None = None,
):
    clear_scene()

    # Style A Anatomical Atlas Low-Saturation Organic Palette
    mat_detrusor_outer = make_material("Detrusor_Outer", hex_rgb("#C2766A"), roughness=0.40, coat=0.24, use_vertex_color=True)
    mat_mucosa_rugae = make_material("Mucosa_Rugae", hex_rgb("#DC9B8C"), roughness=0.45, coat=0.22, use_vertex_color=True)
    mat_wall_rim = make_material("Wall_Bevel_Rim", hex_rgb("#E8D5C4"), roughness=0.42, coat=0.14, use_vertex_color=True)

    mat_trigone = make_material("Trigone_Plate", hex_rgb("#E6B09E"), roughness=0.36, coat=0.26, use_vertex_color=True)

    mat_ureter = make_material("Ureter_Tube", hex_rgb("#D4A58E"), roughness=0.40, coat=0.22, use_vertex_color=True)
    mat_orifice = make_material("Ureter_Orifice", hex_rgb("#C98272"), roughness=0.40, coat=0.24, use_vertex_color=True)

    mat_int_sphincter = make_material("Internal_Sphincter_Muscle", hex_rgb("#AD5E52"), roughness=0.38, coat=0.24, use_vertex_color=True)
    mat_ext_sphincter = make_material("External_Sphincter_Muscle", hex_rgb("#9A4E43"), roughness=0.40, coat=0.20, use_vertex_color=True)

    mat_urine = make_material(
        "Urine_Fluid",
        hex_rgb("#D9B85B"),
        roughness=0.07,
        alpha=0.44,
        emission=hex_rgb("#CCA848"),
        emission_strength=0.10,
        coat=0.56,
        coat_roughness=0.06,
    )

    mat_oxalate_amber = make_material("Oxalate_Crystal_Amber", hex_rgb("#C48A2E"), roughness=0.24, coat=0.42, use_vertex_color=True)
    mat_oxalate_dark = make_material("Oxalate_Crystal_Dark", hex_rgb("#9E6920"), roughness=0.28, coat=0.36, use_vertex_color=True)
    mat_neck_calculus = make_material("Neck_Oxalate_Calculus", hex_rgb("#B87A24"), roughness=0.26, coat=0.40, use_vertex_color=True)

    mat_artery = make_material("Vesical_Artery", hex_rgb("#B84A39"), roughness=0.34, coat=0.26)
    mat_vein = make_material("Vesical_Vein", hex_rgb("#3A6B7C"), roughness=0.36, coat=0.24)

    build_bladder_detrusor_wall(mat_detrusor_outer, mat_mucosa_rugae, mat_wall_rim)
    build_bladder_trigone_plate(mat_trigone)
    build_ureters_bilateral(mat_ureter, mat_orifice)
    build_internal_urethral_sphincter(
        mat_detrusor_outer, mat_mucosa_rugae, mat_wall_rim, mat_int_sphincter, mat_ext_sphincter
    )
    build_urine_fluid_pool(mat_urine)
    build_calcium_oxalate_crystals(mat_oxalate_amber, mat_oxalate_dark)
    build_impacted_neck_calculus(mat_neck_calculus)
    build_vesical_vascular_plexus(mat_artery, mat_vein)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Bladder Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Bladder BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Bladder GLB -> {output_path} ({size_kb:.1f} KB)")

    if any([preview_front, preview_oblique, preview_side, preview_back]):
        render_previews(preview_front, preview_oblique, preview_side, preview_back)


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
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    cam_target = Vector((0.0, -0.06, -0.08))
    add_area_light("KeyLight",  ( 3.8,  3.2,  5.2), cam_target, 300.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-4.4, -0.4,  4.2), cam_target, 165.0, 5.0, "#E8F2F6")
    add_area_light("RimLight",  ( 0.6,  3.8, -4.8), cam_target, 220.0, 4.4, "#FCECD8")
    add_area_light("BackFill",  (-3.2,  0.8, -4.4), cam_target, 140.0, 4.6, "#F3F6FA")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.08

    views = [
        (preview_front,   Vector(( 0.00, -0.04,  5.20)), "Front"),
        (preview_oblique, Vector(( 2.95,  0.52,  4.25)), "Oblique"),
        (preview_side,    Vector(( 5.15, -0.02,  0.18)), "Side"),
        (preview_back,    Vector((-1.95,  2.45, -4.35)), "BackTop"),
    ]
    for path, pos, label in views:
        if path:
            cam_obj.matrix_world = look_at_y_up(pos, cam_target)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            scene.render.filepath = path
            bpy.ops.render.render(write_still=True)
            print(f"[NH MNK] Rendered Bladder {label} Preview -> {path}")


if __name__ == "__main__":
    argv = sys.argv
    default_out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "bladder.glb")
    )
    env_out = os.environ.get("NH_MNK_MODEL_OUT", "").strip()
    out = env_out if env_out else default_out
    prev_front = None
    prev_oblique = None
    prev_side = None
    prev_back = None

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
                out = extra[i]
                i += 1

    build_bladder(
        out,
        preview_front=prev_front,
        preview_oblique=prev_oblique,
        preview_side=prev_side,
        preview_back=prev_back,
    )
