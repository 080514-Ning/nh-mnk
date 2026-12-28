"""
NH MNK - Procedural 3D Mandibular Molar Cross-Section (Enamel, Dentin Tubules, Pulp & Proximal Caries)
Blender 5.3 bpy headless builder -> Museum-grade Style A Anatomical Atlas cutaway (+Z open) .glb.

Anatomical Orientation (Anterior Cutaway View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Occlusal / Superior (Up): Four sculpted molar cusps, central fissure & pearlescent enamel cap
  - -Y = Apical / Inferior (Down): Bifurcated mesial (-X) & distal (+X) roots seated in alveolar bone
  - -X = Viewer's LEFT (Healthy Intact Side): Thick pristine enamel, intact gingival collar & healthy dentin
  - +X = Viewer's RIGHT (Proximal Caries Side): Interproximal plaque biofilm, 3D sculpted demineralization pit & exposed dentin tubules
  - +Z = Anterior (Front): Smooth beveled longitudinal cutaway facing the camera

Exact 7 Named Meshes:
  1. Alveolar_Bone_Gingiva  (origin [0, 0, 0])          - Sculpted cutaway alveolar bone & pink gingival cuff hugging CEJ
  2. Enamel_Crown_Shell     (origin [0, 0, 0])          - Pearlescent enamel crown with cusps, beveled cutaway & +X 3D proximal cavity pit
  3. Dentin_Tubule_Layer    (origin [0, 0, 0])          - Warm ivory-gold dentin wall, bifurcated cementum roots & sculpted radiating tubule ridges
  4. Pulp_Chamber_Nerves    (origin [0, 0, 0])          - Crimson pulp chamber, dual pulp horns, root canals, arterioles/venules & trigeminal nerve fibers
  5. Biofilm_Plaque_Caries  (origin [0.76, 0.72, 0.10]) - 3D organic plaque biofilm & dark brown caries lesion core nested in +X proximal pit
  6. Fluoride_Remin_Shield  (origin [0, 0.96, 0.06])    - Translucent jade-mineral fluorapatite remineralization sheen hugging crown & proximal wall
  7. Fluid_Tubule_Guides    (origin [0, 0, 0])          - 5 delicate translucent hydrodynamic dentin tubule channels linking +X lesion to right pulp horn

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Crown Center:               [ 0.00,  0.96,  0.08]
  - Proximal Caries Pit (+X):   [ 0.78,  0.74,  0.14]
  - Right Pulp Horn (+X):       [ 0.28,  0.54,  0.08]
  - Pulp Chamber Center:        [ 0.00,  0.22,  0.08]
  - Acid Attack Curve (+X):     [( 1.24, 0.92, 0.24), ( 0.98, 0.80, 0.18), ( 0.78, 0.74, 0.14), ( 0.56, 0.66, 0.11)]
  - Hydrodynamic Tubule Flow:   [( 0.74, 0.74, 0.12), ( 0.58, 0.67, 0.11), ( 0.43, 0.60, 0.10), ( 0.29, 0.53, 0.09)]
  - Fluoride Remin Flow:        [( 0.98, 1.38, 0.34), ( 0.86, 1.12, 0.24), ( 0.76, 0.86, 0.18), ( 0.45, 1.18, 0.22)]
  - Pulp Nerve Pain Signal:     [( 0.28, 0.52, 0.09), ( 0.14, 0.26, 0.09), ( 0.22,-0.25, 0.08), ( 0.34,-0.88, 0.07)]

5-Step Camera Presets (Three.js):
  - Step 01 (Enamel & Stephan pH 5.5):      pos ( 1.45,  0.85,  3.85), target ( 0.48,  0.74,  0.08)
  - Step 02 (Sipping Sugar Acid Bath):      pos ( 1.85,  0.72,  3.15), target ( 0.64,  0.72,  0.10)
  - Step 03 (Brannstrom Dentin Fluid):      pos ( 1.10,  0.55,  2.75), target ( 0.46,  0.60,  0.10)
  - Step 04 (Floss, Fluoride & Pulpitis):   pos (-0.35,  0.25,  4.45), target ( 0.12,  0.28,  0.06)
  - Step 05 (Global Dental Synthesis):      pos ( 0.28,  0.34,  5.25), target ( 0.02,  0.20,  0.04)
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
    roughness: float = 0.38,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.25,
    coat_roughness: float = 0.18,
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
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = mat_idx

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
    u_steps: int = 22,
    v_steps: int = 14,
    mat_idx: int = 0,
    deform_fn=None,
):
    rings = []
    top_p = Vector((0.0, ry, 0.0))
    bot_p = Vector((0.0, -ry, 0.0))
    if deform_fn:
        top_p = deform_fn(top_p, 0.0, 0.0)
        bot_p = deform_fn(bot_p, 0.0, math.pi)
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
# Molar Anatomical Profile Functions (Shared across Enamel, Dentin & Cutaway)
# =============================================================================

CUT_Z = 0.08  # Longitudinal cutaway plane facing +Z
CARIES_CENTER = Vector((0.76, 0.72, 0.10))
FLUORIDE_ORIGIN = Vector((0.0, 0.96, 0.06))


def eval_crown_outer_xy(u: float, z_norm: float) -> tuple[float, float]:
    """
    C-infinity smooth coronal contour for the mandibular molar enamel shell from left CEJ (u=0)
    over rounded buccal/lingual cusps & central fissure (u=0.5) to right CEJ (u=1).
    Zero piecewise kinks -> zero black crease artifacts!
    """
    # Map u in [0, 1] -> angle a from -pi (left CEJ) over 0 (occlusal center) to +pi (right CEJ)
    # Use smooth superellipse-like polar parametrization centered at (0, 0.56)
    a = lerp(-0.56 * math.pi, 0.56 * math.pi, u)
    sa = math.sin(a)
    ca = math.cos(a)

    # Base rounded molar crown envelope (broader near occlusal third, gently tucked at CEJ)
    base_rx = 0.86
    base_ry = 0.78
    # Gentle squaring of molar crown shoulders (smooth cos^2 modulation, C-infinity)
    shoulder = 1.0 + 0.14 * (math.sin(2.0 * a) ** 2)
    x = base_rx * sa * shoulder
    y = 0.54 + base_ry * ca * shoulder

    # Double molar cusps peaking smoothly near a ≈ ±0.42 rad and central occlusal fissure at a = 0
    cusp_l = math.exp(-((a + 0.44) / 0.30) ** 2)
    cusp_r = math.exp(-((a - 0.44) / 0.30) ** 2)
    fissure = math.exp(-(a / 0.22) ** 2)
    post_cusp = 0.05 * math.sin(z_norm * math.pi) * (cusp_l + cusp_r)
    y += 0.16 * (cusp_l + cusp_r) - 0.15 * fissure + post_cusp

    # Gentle cervical waist taper near u=0 and u=1 (CEJ around y ≈ 0.26)
    cej_mask = smoothstep(0.22, 0.0, u) + smoothstep(0.78, 1.0, u)
    x *= (1.0 - 0.16 * cej_mask)

    # Sculpt 3D Proximal Caries Pit on the +X lateral wall around y ≈ 0.74, strongest near cutaway plane!
    if x > 0.30:
        dy = (y - 0.74) / 0.19
        dz = z_norm / 0.46
        pit_mask = math.exp(-(dy * dy + dz * dz))
        x -= 0.28 * pit_mask
        y -= 0.02 * pit_mask * dy

    return x, y


def eval_dej_xy(u: float, z_norm: float) -> tuple[float, float]:
    """
    Smooth Dentinoenamel Junction (DEJ) inner boundary of enamel / outer boundary of coronal dentin.
    Computed analytically along the same smooth parameter u so wall thickness never folds or self-intersects.
    """
    ox, oy = eval_crown_outer_xy(u, z_norm)
    # Smooth enamel thickness: knife-edge 0.025 at CEJ, thick ~0.23 over cusps, slightly thinner in fissure
    end_taper = math.sin(u * math.pi) ** 0.72
    a = lerp(-0.56 * math.pi, 0.56 * math.pi, u)
    fissure_thin = 0.05 * math.exp(-(a / 0.22) ** 2)
    thick = 0.028 + 0.215 * end_taper - fissure_thin * end_taper

    # Smooth inward radial normal toward coronal dentin center (0, 0.44)
    core = Vector((0.0, 0.44))
    v = Vector((ox, oy)) - core
    vn = v.normalized() if v.length > 1e-4 else Vector((0.0, 1.0))

    dx = ox - vn.x * thick
    dy = oy - vn.y * thick

    # Transmit subtle shallow caries saucer into superficial +X dentin right beneath the enamel pit
    if ox > 0.30:
        pdy = (oy - 0.74) / 0.17
        pdz = z_norm / 0.40
        dent_pit = math.exp(-(pdy * pdy + pdz * pdz))
        dx -= 0.06 * dent_pit
    return dx, dy


def build_layered_cutaway_shell(
    bm: bmesh.types.BMesh,
    outer_fn,
    inner_fn,
    u_steps: int,
    z_steps: int,
    max_depth: float,
    z_front: float,
    mat_outer: int,
    mat_cut: int,
    mat_inner: int,
    back_center_y: float = 0.65,
):
    """
    Builds a watertight 3D half-shell (posterior dome from z_front back to z_front - max_depth)
    with a crisp beveled anterior cutaway wall connecting outer_fn(u, 0) and inner_fn(u, 0).
    """
    outer_grid = []
    inner_grid = []
    for iz in range(z_steps + 1):
        fz = iz / z_steps
        ang = fz * 0.5 * math.pi
        rad_scale = math.cos(ang) ** 0.86
        z_cur = z_front - max_depth * (math.sin(ang) ** 0.90)

        o_row = []
        i_row = []
        for iu in range(u_steps + 1):
            fu = iu / u_steps
            ox, oy = outer_fn(fu, fz)
            ix, iy = inner_fn(fu, fz)
            # Smoothly converge toward posterior crown meridian as fz -> 1
            ox_s = ox * rad_scale
            oy_s = lerp(back_center_y, oy, 0.25 + 0.75 * rad_scale)
            ix_s = ix * rad_scale
            iy_s = lerp(back_center_y - 0.08, iy, 0.25 + 0.75 * rad_scale)
            o_row.append(bm.verts.new(Vector((ox_s, oy_s, z_cur))))
            i_row.append(bm.verts.new(Vector((ix_s, iy_s, z_cur + 0.06 * math.sin(ang)))))
        outer_grid.append(o_row)
        inner_grid.append(i_row)

    # Outer shell faces
    for iz in range(z_steps):
        for iu in range(u_steps):
            bm.faces.new((
                outer_grid[iz][iu],
                outer_grid[iz][iu + 1],
                outer_grid[iz + 1][iu + 1],
                outer_grid[iz + 1][iu],
            )).material_index = mat_outer

    # Inner shell faces (reversed winding)
    for iz in range(z_steps):
        for iu in range(u_steps):
            bm.faces.new((
                inner_grid[iz][iu + 1],
                inner_grid[iz][iu],
                inner_grid[iz + 1][iu],
                inner_grid[iz + 1][iu + 1],
            )).material_index = mat_inner

    # Smooth 2-step beveled anterior cutaway wall at iz = 0 (facing +Z!)
    o0 = outer_grid[0]
    i0 = inner_grid[0]
    b_out = []
    b_in = []
    for iu in range(u_steps + 1):
        po = o0[iu].co
        pi = i0[iu].co
        b_out.append(bm.verts.new(po.lerp(pi, 0.10) + Vector((0.0, 0.0, 0.022))))
        b_in.append(bm.verts.new(po.lerp(pi, 0.90) + Vector((0.0, 0.0, 0.022))))

    for iu in range(u_steps):
        bm.faces.new((o0[iu + 1], o0[iu], b_out[iu], b_out[iu + 1])).material_index = mat_cut
        bm.faces.new((b_out[iu + 1], b_out[iu], b_in[iu], b_in[iu + 1])).material_index = mat_cut
        bm.faces.new((b_in[iu + 1], b_in[iu], i0[iu], i0[iu + 1])).material_index = mat_cut

    # Close left & right CEJ margins (iu = 0 and iu = u_steps)
    for iz in range(z_steps):
        bm.faces.new((outer_grid[iz][0], outer_grid[iz + 1][0], inner_grid[iz + 1][0], inner_grid[iz][0])).material_index = mat_cut
        bm.faces.new((outer_grid[iz + 1][-1], outer_grid[iz][-1], inner_grid[iz][-1], inner_grid[iz + 1][-1])).material_index = mat_cut

    # Close posterior pole seam (iz = z_steps)
    for iu in range(u_steps):
        bm.faces.new((outer_grid[-1][iu], outer_grid[-1][iu + 1], inner_grid[-1][iu + 1], inner_grid[-1][iu])).material_index = mat_outer


# =============================================================================
# 1. Enamel_Crown_Shell (Pearlescent Enamel + Sculpted Cusps + 3D +X Proximal Cavity)
# =============================================================================

def build_enamel_crown_shell(mat_enamel_outer, mat_enamel_cut, mat_caries_rim):
    bm = bmesh.new()
    build_layered_cutaway_shell(
        bm,
        outer_fn=eval_crown_outer_xy,
        inner_fn=eval_dej_xy,
        u_steps=64,
        z_steps=18,
        max_depth=0.72,
        z_front=CUT_Z + 0.015,
        mat_outer=0,
        mat_cut=1,
        mat_inner=1,
        back_center_y=0.76,
    )

    # Mark faces right inside the +X proximal demineralization cavity wall with mat_caries_rim (chalky-brown rim)
    for f in bm.faces:
        c = f.calc_center_median()
        if c.x > 0.44 and 0.50 < c.y < 0.94 and c.z > -0.22:
            d = math.hypot((c.x - 0.68) * 1.1, (c.y - 0.74) * 1.3)
            if d < 0.25:
                f.material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Enamel_Crown_Shell")
    bm.to_mesh(mesh)
    bm.free()

    def enamel_vcol(co, nrm, mi):
        if mi == 2:
            # Demineralized chalky-amber caries margin gradient
            d = math.hypot(co.x - 0.72, co.y - 0.74)
            t = clamp(d / 0.24, 0.0, 1.0)
            return (lerp(0.68, 0.96, t), lerp(0.56, 0.93, t), lerp(0.42, 0.86, t))
        # Subtle pearlescent translucency: slightly warmer cream near CEJ, crisp luminous ivory-white at cusps
        y_t = smoothstep(0.20, 1.42, co.y)
        r = lerp(0.95, 1.00, y_t)
        g = lerp(0.93, 0.99, y_t)
        b = lerp(0.88, 0.98, y_t)
        return (r, g, b)

    apply_vertex_color_fn(mesh, enamel_vcol)
    obj = bpy.data.objects.new("Enamel_Crown_Shell", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_enamel_outer)
    obj.data.materials.append(mat_enamel_cut)
    obj.data.materials.append(mat_caries_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Dentin_Tubule_Layer (Warm Gold Dentin + Bifurcated Roots + Sculpted Tubule Ridges)
# =============================================================================

def eval_pulp_cavity_xy(u: float, z_norm: float) -> tuple[float, float]:
    """C-infinity smooth inner boundary of coronal dentin wrapping the pulp chamber & dual pulp horns."""
    a = lerp(-0.54 * math.pi, 0.54 * math.pi, u)
    sa = math.sin(a)
    ca = math.cos(a)
    shoulder = 1.0 + 0.12 * (math.sin(2.0 * a) ** 2)
    x = 0.33 * sa * shoulder
    y = 0.26 + 0.28 * ca * shoulder
    horn_l = math.exp(-((a + 0.52) / 0.34) ** 2)
    horn_r = math.exp(-((a - 0.52) / 0.34) ** 2)
    dip = math.exp(-(a / 0.26) ** 2)
    y += 0.12 * (horn_l + horn_r) - 0.07 * dip
    return x, y


def build_bifurcated_root_half(
    bm: bmesh.types.BMesh,
    side: int,
    mat_cementum: int,
    mat_dentin_cut: int,
    mat_canal_wall: int,
):
    """
    Sculpts one bifurcated molar root (side=-1 mesial, side=+1 distal) as a 3D cutaway
    running from cervical trunk (y=0.25) down to slightly curved apex (y=-1.04) with central root canal trough.
    """
    ny = 30
    nt = 22
    outer_rows = []
    inner_rows = []

    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(0.26, -1.02, fy)
        # Smooth anatomical root divergence + slight distal apical curvature
        spread = lerp(0.28, 0.44, smoothstep(0.0, 0.70, fy)) - 0.04 * (fy ** 2.2)
        cx = side * spread + 0.06 * (fy ** 2.0)  # subtle distal tilt of both roots
        # Root outer radius tapers cleanly toward apex
        r_out = lerp(0.34, 0.085, smoothstep(0.0, 0.96, fy))
        r_in = lerp(0.105, 0.032, smoothstep(0.0, 0.96, fy))

        o_row = []
        i_row = []
        for it in range(nt + 1):
            # Sweep posterior half-cylinder from ang=0 (+X) through -pi/2 (-Z back) to -pi (-X)
            ang = lerp(0.0, -math.pi, it / nt)
            ox = cx + r_out * math.cos(ang)
            oz = CUT_Z + r_out * 0.92 * math.sin(ang)
            ix = cx + r_in * math.cos(ang)
            iz = CUT_Z + r_in * 0.90 * math.sin(ang)
            o_row.append(bm.verts.new(Vector((ox, y, oz))))
            i_row.append(bm.verts.new(Vector((ix, y, iz))))
        outer_rows.append(o_row)
        inner_rows.append(i_row)

    # Outer cementum wall & inner canal wall
    for iy in range(ny):
        for it in range(nt):
            bm.faces.new((outer_rows[iy][it], outer_rows[iy][it + 1], outer_rows[iy + 1][it + 1], outer_rows[iy + 1][it])).material_index = mat_cementum
            bm.faces.new((inner_rows[iy][it + 1], inner_rows[iy][it], inner_rows[iy + 1][it], inner_rows[iy + 1][it + 1])).material_index = mat_canal_wall

    # Anterior beveled dentin cutaway walls (left and right sides of the root canal at it=0 and it=nt)
    for iy in range(ny):
        # Right cutaway strip (it = 0)
        bm.faces.new((outer_rows[iy + 1][0], outer_rows[iy][0], inner_rows[iy][0], inner_rows[iy + 1][0])).material_index = mat_dentin_cut
        # Left cutaway strip (it = nt)
        bm.faces.new((outer_rows[iy][-1], outer_rows[iy + 1][-1], inner_rows[iy + 1][-1], inner_rows[iy][-1])).material_index = mat_dentin_cut

    # Cap top and apex cleanly
    for it in range(nt):
        bm.faces.new((outer_rows[0][it + 1], outer_rows[0][it], inner_rows[0][it], inner_rows[0][it + 1])).material_index = mat_dentin_cut
        bm.faces.new((outer_rows[-1][it], outer_rows[-1][it + 1], inner_rows[-1][it + 1], inner_rows[-1][it])).material_index = mat_cementum


def build_dentin_tubule_layer(mat_dentin_cut, mat_cementum, mat_tubule_ridge, mat_canal_wall):
    bm = bmesh.new()

    # A. Coronal Dentin Dome + Cutaway Wall (between DEJ and Pulp Roof)
    build_layered_cutaway_shell(
        bm,
        outer_fn=eval_dej_xy,
        inner_fn=eval_pulp_cavity_xy,
        u_steps=56,
        z_steps=16,
        max_depth=0.60,
        z_front=CUT_Z,
        mat_outer=1,
        mat_cut=0,
        mat_inner=3,
        back_center_y=0.62,
    )

    # B. Furcation Floor Bridge (solid dentin saddle between the two root canals under pulp chamber floor)
    furc_pts = [
        Vector((-0.26,  0.16, CUT_Z - 0.14)),
        Vector(( 0.00,  0.04, CUT_Z - 0.14)),
        Vector(( 0.26,  0.16, CUT_Z - 0.14)),
    ]
    add_tube_to_bmesh(bm, sample_curve(furc_pts, 14), [0.16] * 15, ring_steps=14, mat_idx=0)

    # C. Bifurcated Mesial (-X) & Distal (+X) Roots
    build_bifurcated_root_half(bm, -1, mat_cementum=1, mat_dentin_cut=0, mat_canal_wall=3)
    build_bifurcated_root_half(bm, +1, mat_cementum=1, mat_dentin_cut=0, mat_canal_wall=3)

    # D. Sculpted 3D Radiating Dentin Tubules (Subtle S-shaped micro-ridges across anterior dentin face!)
    # Gives unmistakable museum-atlas tactile relief of Brannstrom's micron tubules!
    tubule_pairs = [
        # Healthy left side (-X): gentle radial S-curves from DEJ to left pulp horn
        [(-0.62, 0.96, CUT_Z + 0.020), (-0.48, 0.80, CUT_Z + 0.022), (-0.34, 0.64, CUT_Z + 0.020)],
        [(-0.68, 0.76, CUT_Z + 0.020), (-0.52, 0.66, CUT_Z + 0.022), (-0.35, 0.54, CUT_Z + 0.020)],
        [(-0.66, 0.54, CUT_Z + 0.020), (-0.50, 0.46, CUT_Z + 0.022), (-0.36, 0.38, CUT_Z + 0.020)],
        [(-0.34, 1.12, CUT_Z + 0.020), (-0.28, 0.90, CUT_Z + 0.022), (-0.22, 0.66, CUT_Z + 0.020)],
        [( 0.00, 1.00, CUT_Z + 0.020), ( 0.00, 0.78, CUT_Z + 0.022), ( 0.00, 0.56, CUT_Z + 0.020)],
        [( 0.34, 1.12, CUT_Z + 0.020), ( 0.28, 0.90, CUT_Z + 0.022), ( 0.22, 0.66, CUT_Z + 0.020)],
        # Proximal caries side (+X): prominent exposed tubule bundle directly linking cavity floor to right pulp horn!
        [( 0.60, 0.96, CUT_Z + 0.022), ( 0.46, 0.80, CUT_Z + 0.024), ( 0.32, 0.63, CUT_Z + 0.022)],
        [( 0.58, 0.80, CUT_Z + 0.022), ( 0.45, 0.70, CUT_Z + 0.025), ( 0.32, 0.58, CUT_Z + 0.022)],
        [( 0.56, 0.70, CUT_Z + 0.022), ( 0.44, 0.62, CUT_Z + 0.025), ( 0.32, 0.53, CUT_Z + 0.022)],
        [( 0.58, 0.60, CUT_Z + 0.022), ( 0.46, 0.53, CUT_Z + 0.024), ( 0.33, 0.46, CUT_Z + 0.022)],
        [( 0.62, 0.46, CUT_Z + 0.020), ( 0.48, 0.40, CUT_Z + 0.022), ( 0.35, 0.34, CUT_Z + 0.020)],
    ]
    for ctrl in tubule_pairs:
        pts = sample_curve(ctrl, steps=12)
        radii = [0.0095] * len(pts)
        add_tube_to_bmesh(bm, pts, radii, ring_steps=8, mat_idx=2, cap_start=True, cap_end=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Dentin_Tubule_Layer")
    bm.to_mesh(mesh)
    bm.free()

    def dentin_vcol(co, nrm, mi):
        if mi == 0:
            # Fine radial tubule striation shading on golden-ivory cutaway face
            ang = math.atan2(co.y - 0.35, co.x)
            striation = 0.045 * math.sin(ang * 38.0)
            # Subtle reactive sclerosis darkening near +X proximal caries pit
            d_pit = math.hypot(co.x - 0.60, co.y - 0.72)
            caries_tint = smoothstep(0.32, 0.08, d_pit)
            r = clamp(0.96 + striation - 0.24 * caries_tint, 0.60, 1.0)
            g = clamp(0.91 + striation - 0.30 * caries_tint, 0.48, 1.0)
            b = clamp(0.79 + striation - 0.32 * caries_tint, 0.34, 1.0)
            return (r, g, b)
        elif mi == 1:
            return (0.93, 0.88, 0.76)
        elif mi == 2:
            # Exposed +X tubules slightly warmer amber highlight
            if co.x > 0.25 and 0.44 < co.y < 0.92:
                return (1.00, 0.88, 0.64)
            return (0.94, 0.85, 0.68)
        else:
            return (0.76, 0.65, 0.54)

    apply_vertex_color_fn(mesh, dentin_vcol)
    obj = bpy.data.objects.new("Dentin_Tubule_Layer", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_dentin_cut)
    obj.data.materials.append(mat_cementum)
    obj.data.materials.append(mat_tubule_ridge)
    obj.data.materials.append(mat_canal_wall)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Pulp_Chamber_Nerves (Crimson Pulp Chamber + Dual Horns + Arterioles/Venules + Nerve Fibers)
# =============================================================================

def build_pulp_chamber_nerves(mat_pulp_tissue, mat_artery, mat_vein, mat_nerve):
    bm = bmesh.new()

    # A. Central Pulp Chamber Core (plump soft-tissue chamber with dual coronal pulp horns)
    def pulp_deform(p: Vector, theta: float, phi: float) -> Vector:
        q = p.copy()
        # Slightly flattened front-to-back to sit neatly inside cutaway pulp cavity
        q.z *= 0.68
        # Pull up two organic pulp horns at left (-X) and right (+X)
        if q.y > 0.0:
            horn_boost = math.exp(-((abs(q.x) - 0.22) / 0.14) ** 2) * 0.18 * (q.y / 0.24)
            q.y += horn_boost
        return q

    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.0, 0.34, CUT_Z - 0.04)),
        rx=0.31,
        ry=0.22,
        rz=0.24,
        u_steps=28,
        v_steps=18,
        mat_idx=0,
        deform_fn=pulp_deform,
    )

    # Left & Right Coronal Pulp Horns (reaching right up under dentin tubule tips!)
    add_tube_to_bmesh(
        bm,
        sample_curve([(-0.18, 0.36, CUT_Z - 0.02), (-0.25, 0.49, CUT_Z - 0.01), (-0.28, 0.58, CUT_Z + 0.01)], 10),
        [lerp(0.11, 0.042, i / 10) for i in range(11)],
        ring_steps=12,
        mat_idx=0,
    )
    add_tube_to_bmesh(
        bm,
        sample_curve([( 0.18, 0.36, CUT_Z - 0.02), ( 0.25, 0.49, CUT_Z - 0.01), ( 0.28, 0.58, CUT_Z + 0.01)], 10),
        [lerp(0.11, 0.044, i / 10) for i in range(11)],
        ring_steps=12,
        mat_idx=0,
    )

    # Dual Root Canal Pulp Strands descending down both bifurcated roots to apical foramina
    for side in (-1, +1):
        canal_pts = sample_curve([
            (side * 0.22,  0.22, CUT_Z - 0.02),
            (side * 0.34, -0.14, CUT_Z - 0.02),
            (side * 0.40 + 0.03, -0.58, CUT_Z - 0.02),
            (side * 0.40 + 0.06, -1.04, CUT_Z - 0.02),
        ], steps=22)
        radii = [lerp(0.078, 0.024, i / 22) for i in range(23)]
        add_tube_to_bmesh(bm, canal_pts, radii, ring_steps=12, mat_idx=0)

    # B. Pulpal Micro-Vascular Neurovascular Bundle (cleanly sculpted on anterior cutaway surface +Z!)
    # Arteriole (#B84A39) entering both apices & branching across pulp chamber
    for side in (-1, +1):
        art_pts = sample_curve([
            (side * 0.40 + 0.06, -1.04, CUT_Z + 0.030),
            (side * 0.38 + 0.02, -0.56, CUT_Z + 0.042),
            (side * 0.31, -0.10, CUT_Z + 0.052),
            (side * 0.17,  0.25, CUT_Z + 0.068),
            (side * 0.24,  0.50, CUT_Z + 0.054),
        ], steps=22)
        add_tube_to_bmesh(bm, art_pts, [lerp(0.015, 0.009, i / 22) for i in range(23)], ring_steps=10, mat_idx=1)

        # Venule (#3A6B7C) running parallel with clean lateral separation (no dirty dark AO overlap)
        vein_pts = sample_curve([
            (side * 0.40 + 0.06 - side * 0.032, -1.04, CUT_Z + 0.026),
            (side * 0.38 + 0.02 - side * 0.034, -0.56, CUT_Z + 0.038),
            (side * 0.31 - side * 0.036, -0.10, CUT_Z + 0.048),
            (side * 0.10,  0.26, CUT_Z + 0.062),
            (side * 0.17,  0.46, CUT_Z + 0.050),
        ], steps=22)
        add_tube_to_bmesh(bm, vein_pts, [lerp(0.014, 0.0085, i / 22) for i in range(23)], ring_steps=10, mat_idx=2)

        # Trigeminal A-delta & C-fiber Nerve Trunk (#E8B949) ascending into pulp horns!
        nerve_pts = sample_curve([
            (side * 0.40 + 0.06 + side * 0.024, -1.06, CUT_Z + 0.042),
            (side * 0.38 + 0.02 + side * 0.026, -0.54, CUT_Z + 0.056),
            (side * 0.32 + side * 0.020, -0.06, CUT_Z + 0.066),
            (side * 0.22,  0.30, CUT_Z + 0.082),
            (side * 0.28,  0.56, CUT_Z + 0.066),
        ], steps=22)
        add_tube_to_bmesh(bm, nerve_pts, [lerp(0.013, 0.0075, i / 22) for i in range(23)], ring_steps=10, mat_idx=3)

    # Gently curved inferior alveolar neurovascular trunk nestled cleanly inside the mandibular canal
    trunk_pts = sample_curve([
        (-0.84, -1.06, CUT_Z - 0.02),
        (-0.36, -1.10, CUT_Z + 0.01),
        ( 0.08, -1.12, CUT_Z + 0.02),
        ( 0.46, -1.10, CUT_Z + 0.01),
        ( 0.86, -1.06, CUT_Z - 0.02),
    ], steps=20)
    add_tube_to_bmesh(bm, trunk_pts, [0.017] * 21, ring_steps=10, mat_idx=3)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Pulp_Chamber_Nerves")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Pulp_Chamber_Nerves", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_pulp_tissue)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    obj.data.materials.append(mat_nerve)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Alveolar_Bone_Gingiva (Sculpted Jawbone Socket Cutaway + Pink Gingival Collar)
# =============================================================================

def build_alveolar_bone_gingiva(mat_bone_outer, mat_bone_trabecular, mat_gingiva, mat_gingiva_cut):
    bm = bmesh.new()

    # A. Alveolar Bone Cutaway Block (organic rounded mandibular ridge cradle cradling both roots)
    ny = 26
    nu = 36
    out_rows = []
    in_rows = []
    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(0.10, -1.24, fy)
        # Organic rounded jawbone contour tapering smoothly at base instead of a stiff trapezoid
        bell = math.sin(smoothstep(0.0, 1.0, fy) * 0.72 * math.pi)
        rx = 0.80 + 0.20 * bell - 0.10 * (fy ** 3.0)
        rz = 0.56 + 0.16 * bell - 0.08 * (fy ** 3.0)
        o_row = []
        i_row = []
        for iu in range(nu + 1):
            ang = lerp(0.0, -math.pi, iu / nu)
            bump = 0.012 * math.sin(ang * 4.0 + fy * 6.0)
            ox = (rx + bump) * math.cos(ang)
            oz = CUT_Z - 0.06 + (rz + bump) * math.sin(ang)
            ix = (rx * 0.54) * math.cos(ang)
            iz = CUT_Z - 0.06 + (rz * 0.44) * math.sin(ang)
            o_row.append(bm.verts.new(Vector((ox, y, oz))))
            i_row.append(bm.verts.new(Vector((ix, y, iz))))
        out_rows.append(o_row)
        in_rows.append(i_row)

    for iy in range(ny):
        for iu in range(nu):
            bm.faces.new((out_rows[iy][iu], out_rows[iy][iu + 1], out_rows[iy + 1][iu + 1], out_rows[iy + 1][iu])).material_index = 0
            bm.faces.new((in_rows[iy][iu + 1], in_rows[iy][iu], in_rows[iy + 1][iu], in_rows[iy + 1][iu + 1])).material_index = 1

    # Anterior trabecular cutaway faces on left & right wings of the alveolar socket
    for iy in range(ny):
        bm.faces.new((out_rows[iy + 1][0], out_rows[iy][0], in_rows[iy][0], in_rows[iy + 1][0])).material_index = 1
        bm.faces.new((out_rows[iy][-1], out_rows[iy + 1][-1], in_rows[iy + 1][-1], in_rows[iy][-1])).material_index = 1

    # Top alveolar crest & smooth rounded bottom base
    for iu in range(nu):
        bm.faces.new((out_rows[0][iu + 1], out_rows[0][iu], in_rows[0][iu], in_rows[0][iu + 1])).material_index = 1
    bot_ctr = bm.verts.new(Vector((0.0, -1.26, CUT_Z - 0.36)))
    for iu in range(nu):
        bm.faces.new((out_rows[-1][iu], out_rows[-1][iu + 1], bot_ctr)).material_index = 0
        bm.faces.new((in_rows[-1][iu + 1], in_rows[-1][iu], bot_ctr)).material_index = 1

    # Interradicular bone septum (central spongy bone crest nestled cleanly between the two roots!)
    septum_pts = [
        Vector((0.0, -0.14, CUT_Z - 0.20)),
        Vector((0.0, -0.54, CUT_Z - 0.22)),
        Vector((0.0, -1.00, CUT_Z - 0.24)),
    ]
    add_tube_to_bmesh(bm, sample_curve(septum_pts, 12), [lerp(0.09, 0.16, i / 12) for i in range(13)], ring_steps=12, mat_idx=1)

    # B. Sculpted Coral-Pink Gingival Collar (wraps snugly around CEJ y=0.05..0.34, cutaway at +Z!)
    g_nu = 34
    g_nv = 14
    g_rings = []
    for iu in range(g_nu + 1):
        fu = iu / g_nu
        ang = lerp(0.0, -math.pi, fu)
        # Slight scalloped papilla lift at left & right proximal margins (fu near 0 and 1)
        papilla = 0.065 * (math.cos(ang) ** 2)
        cx = 0.80 * math.cos(ang)
        cz = CUT_Z - 0.02 + 0.62 * math.sin(ang)
        cy = 0.18 + papilla
        rad_dir = Vector((math.cos(ang), 0.0, math.sin(ang)))
        ring = []
        for iv in range(g_nv):
            a2 = (iv / g_nv) * math.tau
            # Teardrop cross-section hugging CEJ tightly on inner top & flowing smoothly over bone crest below
            rx_local = 0.135 + 0.03 * math.sin(a2)
            ry_local = 0.175
            p = Vector((cx, cy, cz)) + rad_dir * (rx_local * math.cos(a2)) + Vector((0.0, ry_local * math.sin(a2), 0.0))
            ring.append(bm.verts.new(p))
        g_rings.append(ring)

    for iu in range(g_nu):
        rA, rB = g_rings[iu], g_rings[iu + 1]
        for iv in range(g_nv):
            ivn = (iv + 1) % g_nv
            bm.faces.new((rA[iv], rA[ivn], rB[ivn], rB[iv])).material_index = 2

    # Crisp cutaway end-caps on the left & right anterior margins of the gingiva
    c_r = bm.verts.new(Vector((0.80, 0.245, CUT_Z + 0.01)))
    c_l = bm.verts.new(Vector((-0.80, 0.245, CUT_Z + 0.01)))
    for iv in range(g_nv):
        ivn = (iv + 1) % g_nv
        bm.faces.new((g_rings[0][ivn], g_rings[0][iv], c_r)).material_index = 3
        bm.faces.new((g_rings[-1][iv], g_rings[-1][ivn], c_l)).material_index = 3

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Alveolar_Bone_Gingiva")
    bm.to_mesh(mesh)
    bm.free()

    def bone_vcol(co, nrm, mi):
        if mi == 1:
            # Fine trabecular cancellous bone porosity shading
            pores = 0.08 * math.sin(co.x * 28.0) * math.cos(co.y * 28.0) * math.sin(co.z * 24.0)
            v = clamp(0.89 + pores, 0.74, 0.98)
            return (v, v * 0.94, v * 0.85)
        elif mi == 0:
            v = lerp(0.86, 0.96, smoothstep(-1.25, 0.10, co.y))
            return (v, v * 0.96, v * 0.90)
        elif mi == 2:
            # Healthy stippled coral-pink gingiva with subtle paler attached mucosa
            stipple = 0.035 * math.sin(co.x * 34.0 + co.y * 34.0)
            return (clamp(0.96 + stipple, 0.86, 1.0), clamp(0.84 + stipple, 0.74, 0.95), clamp(0.84 + stipple, 0.74, 0.95))
        else:
            return (0.94, 0.74, 0.72)

    apply_vertex_color_fn(mesh, bone_vcol)
    obj = bpy.data.objects.new("Alveolar_Bone_Gingiva", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bone_outer)
    obj.data.materials.append(mat_bone_trabecular)
    obj.data.materials.append(mat_gingiva)
    obj.data.materials.append(mat_gingiva_cut)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Biofilm_Plaque_Caries (3D Organic Plaque Biofilm + Softened Caries Core in +X Pit)
# =============================================================================

def build_biofilm_plaque_caries(mat_caries_core, mat_plaque_biofilm):
    bm = bmesh.new()

    # Deepened dark-brown carious dentin/enamel core seated snugly inside the +X proximal pit
    def caries_deform(p: Vector, theta: float, phi: float) -> Vector:
        bump = 0.014 * math.sin(theta * 5.0 + phi * 4.0) + 0.010 * math.cos(theta * 3.0 - phi * 6.0)
        return p * (1.0 + bump * 4.0)

    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((-0.09, 0.01, -0.04)),
        rx=0.125,
        ry=0.125,
        rz=0.105,
        u_steps=20,
        v_steps=14,
        mat_idx=0,
        deform_fn=caries_deform,
    )

    # Outer yellowish-amber acidogenic dental plaque biofilm layer hugging the +X proximal pit
    plaque_blobs = [
        (Vector(( 0.03,  0.02,  0.00)), 0.075, 0.115, 0.078),
        (Vector(( 0.07, -0.09, -0.01)), 0.056, 0.080, 0.062),
        (Vector(( 0.02,  0.12, -0.01)), 0.052, 0.072, 0.058),
    ]
    for c, rx, ry, rz in plaque_blobs:
        add_ellipsoid_to_bmesh(bm, c, rx, ry, rz, u_steps=16, v_steps=12, mat_idx=1, deform_fn=caries_deform)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Biofilm_Plaque_Caries")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Biofilm_Plaque_Caries", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = CARIES_CENTER
    obj.data.materials.append(mat_caries_core)
    obj.data.materials.append(mat_plaque_biofilm)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Fluoride_Remin_Shield (Translucent Fluorapatite Mineralization Sheen)
# =============================================================================

def build_fluoride_remin_shield(mat_fluoride):
    bm = bmesh.new()

    # Delicate luminous mineral veil curving along the occlusal enamel & +X proximal rim
    nu = 44
    nz = 10
    grid = []
    for iz in range(nz + 1):
        fz = iz / nz
        ang = fz * 0.42 * math.pi
        scale = math.cos(ang) ** 0.86
        z_cur = (CUT_Z + 0.032) - 0.56 * (math.sin(ang) ** 0.90)
        row = []
        for iu in range(nu + 1):
            fu = lerp(0.14, 0.92, iu / nu)
            ox, oy = eval_crown_outer_xy(fu, fz)
            # Offset cleanly 0.026 outward from enamel surface so zero Z-fighting!
            v = Vector((ox, oy - 0.65))
            vn = v.normalized() if v.length > 1e-4 else Vector((0.0, 1.0))
            px = (ox + vn.x * 0.028) * scale
            py = lerp(0.76, oy + vn.y * 0.028, 0.28 + 0.72 * scale)
            row.append(bm.verts.new(Vector((px, py, z_cur)) - FLUORIDE_ORIGIN))
        grid.append(row)

    for iz in range(nz):
        for iu in range(nu):
            bm.faces.new((grid[iz][iu], grid[iz][iu + 1], grid[iz + 1][iu + 1], grid[iz + 1][iu])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Fluoride_Remin_Shield")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Fluoride_Remin_Shield", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = FLUORIDE_ORIGIN
    obj.data.materials.append(mat_fluoride)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Fluid_Tubule_Guides (5 Hydrodynamic Brannstrom Fluid Channels on +X Exposed Dentin)
# =============================================================================

def build_fluid_tubule_guides(mat_fluid_guide):
    bm = bmesh.new()

    guide_curves = [
        [(0.60, 0.85, CUT_Z + 0.036), (0.47, 0.74, CUT_Z + 0.040), (0.32, 0.60, CUT_Z + 0.036)],
        [(0.59, 0.78, CUT_Z + 0.038), (0.46, 0.68, CUT_Z + 0.042), (0.31, 0.56, CUT_Z + 0.038)],
        [(0.58, 0.72, CUT_Z + 0.040), (0.45, 0.63, CUT_Z + 0.044), (0.30, 0.53, CUT_Z + 0.040)],
        [(0.59, 0.65, CUT_Z + 0.038), (0.46, 0.57, CUT_Z + 0.042), (0.32, 0.49, CUT_Z + 0.038)],
        [(0.61, 0.57, CUT_Z + 0.036), (0.48, 0.50, CUT_Z + 0.040), (0.34, 0.43, CUT_Z + 0.036)],
    ]
    for ctrl in guide_curves:
        pts = sample_curve(ctrl, steps=14)
        radii = [lerp(0.011, 0.0085, i / 14) for i in range(15)]
        add_tube_to_bmesh(bm, pts, radii, ring_steps=8, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Fluid_Tubule_Guides")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Fluid_Tubule_Guides", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_fluid_guide)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Assembly, GLB Export & Headless Preview Render
# =============================================================================

def build_tooth(output_path: str, preview_front: str | None = None, preview_oblique: str | None = None):
    clear_scene()

    # Precision Style A Bio-Atlas Material Palette
    mat_enamel_outer = make_material(
        "Tooth_Enamel_Pearl",
        hex_rgb("#F4F1E8"),
        roughness=0.14,
        coat=0.75,
        coat_roughness=0.08,
        use_vertex_color=True,
    )
    mat_enamel_cut = make_material(
        "Tooth_Enamel_Section",
        hex_rgb("#EAE4D6"),
        roughness=0.22,
        coat=0.45,
        coat_roughness=0.14,
        use_vertex_color=True,
    )
    mat_caries_rim = make_material(
        "Tooth_Caries_Demin_Rim",
        hex_rgb("#C9A57C"),
        roughness=0.68,
        coat=0.05,
        use_vertex_color=True,
    )

    mat_dentin_cut = make_material(
        "Tooth_Dentin_Gold",
        hex_rgb("#E5C98B"),
        roughness=0.38,
        coat=0.22,
        use_vertex_color=True,
    )
    mat_cementum = make_material(
        "Tooth_Cementum_Root",
        hex_rgb("#D8C39A"),
        roughness=0.46,
        coat=0.14,
        use_vertex_color=True,
    )
    mat_tubule_ridge = make_material(
        "Tooth_Dentin_Tubules",
        hex_rgb("#D0AD68"),
        roughness=0.32,
        coat=0.30,
        use_vertex_color=True,
    )
    mat_canal_wall = make_material(
        "Tooth_Canal_Inner",
        hex_rgb("#B69060"),
        roughness=0.48,
        coat=0.10,
        use_vertex_color=True,
    )

    mat_pulp_tissue = make_material(
        "Tooth_Pulp_Crimson",
        hex_rgb("#C44643"),
        roughness=0.30,
        emission=hex_rgb("#9E2926"),
        emission_strength=0.14,
        coat=0.42,
    )
    mat_artery = make_material("Tooth_Arteriole", hex_rgb("#B84A39"), roughness=0.28, coat=0.40)
    mat_vein = make_material("Tooth_Venule", hex_rgb("#3A6B7C"), roughness=0.30, coat=0.36)
    mat_nerve = make_material(
        "Tooth_Trigeminal_Nerve",
        hex_rgb("#F0C552"),
        roughness=0.26,
        emission=hex_rgb("#D99B26"),
        emission_strength=0.24,
        coat=0.35,
    )

    mat_bone_outer = make_material(
        "Alveolar_Cortical_Bone",
        hex_rgb("#DFD5C3"),
        roughness=0.52,
        coat=0.10,
        use_vertex_color=True,
    )
    mat_bone_trabecular = make_material(
        "Alveolar_Trabecular_Bone",
        hex_rgb("#CEBEA6"),
        roughness=0.62,
        coat=0.05,
        use_vertex_color=True,
    )
    mat_gingiva = make_material(
        "Gingiva_Mucosa_Pink",
        hex_rgb("#D98582"),
        roughness=0.34,
        coat=0.38,
        coat_roughness=0.16,
        use_vertex_color=True,
    )
    mat_gingiva_cut = make_material(
        "Gingiva_Cut_Face",
        hex_rgb("#C46C6A"),
        roughness=0.40,
        coat=0.20,
        use_vertex_color=True,
    )

    mat_caries_core = make_material(
        "Caries_Lesion_Core",
        hex_rgb("#5A3724"),
        roughness=0.72,
        coat=0.04,
    )
    mat_plaque_biofilm = make_material(
        "Plaque_Biofilm_Gel",
        hex_rgb("#C89D42"),
        roughness=0.42,
        alpha=0.90,
        emission=hex_rgb("#9A6E1E"),
        emission_strength=0.10,
        coat=0.30,
    )

    mat_fluoride = make_material(
        "Fluorapatite_Shield",
        hex_rgb("#4BA38E"),
        roughness=0.16,
        alpha=0.28,
        emission=hex_rgb("#3C8D7A"),
        emission_strength=0.22,
        coat=0.70,
        coat_roughness=0.08,
    )

    mat_fluid_guide = make_material(
        "Hydrodynamic_Fluid_Guide",
        hex_rgb("#52A4C4"),
        roughness=0.18,
        alpha=0.58,
        emission=hex_rgb("#3C92B8"),
        emission_strength=0.34,
        coat=0.50,
    )

    build_alveolar_bone_gingiva(mat_bone_outer, mat_bone_trabecular, mat_gingiva, mat_gingiva_cut)
    build_enamel_crown_shell(mat_enamel_outer, mat_enamel_cut, mat_caries_rim)
    build_dentin_tubule_layer(mat_dentin_cut, mat_cementum, mat_tubule_ridge, mat_canal_wall)
    build_pulp_chamber_nerves(mat_pulp_tissue, mat_artery, mat_vein, mat_nerve)
    build_biofilm_plaque_caries(mat_caries_core, mat_plaque_biofilm)
    build_fluoride_remin_shield(mat_fluoride)
    build_fluid_tubule_guides(mat_fluid_guide)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Tooth Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Tooth BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Tooth GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_front or preview_oblique:
        render_previews(preview_front, preview_oblique)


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


def render_previews(preview_front: str | None, preview_oblique: str | None):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 900
    scene.render.resolution_y = 840
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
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
        return lo

    cam_target = Vector((0.02, 0.14, 0.0))
    add_area_light("KeyLight",  ( 4.0,  3.4,  5.5), cam_target, 320.0, 4.0, "#FFF9F0")
    add_area_light("FillLight", (-4.4, -0.2,  4.4), cam_target, 165.0, 4.8, "#E8F2F6")
    add_area_light("RimLight",  ( 0.5,  3.8, -4.8), cam_target, 210.0, 4.0, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 52.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    if preview_front:
        cam_obj.matrix_world = look_at_y_up(Vector((0.08, 0.24, 5.45)), cam_target)
        os.makedirs(os.path.dirname(preview_front), exist_ok=True)
        scene.render.filepath = preview_front
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Tooth Front Preview -> {preview_front}")

    if preview_oblique:
        cam_obj.matrix_world = look_at_y_up(Vector((3.25, 0.72, 4.40)), cam_target)
        os.makedirs(os.path.dirname(preview_oblique), exist_ok=True)
        scene.render.filepath = preview_oblique
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Tooth Oblique Preview -> {preview_oblique}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "tooth.glb")
    )
    prev_front = None
    prev_oblique = None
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
            else:
                out = extra[i]
                i += 1
    build_tooth(out, preview_front=prev_front, preview_oblique=prev_oblique)
