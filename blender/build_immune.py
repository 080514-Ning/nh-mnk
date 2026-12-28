"""
NH MNK - Procedural 3D Larynx, Mast-Cell Degranulation & Anaphylaxis Cutaway Generator (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas anterior coronal cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior Coronal Cutaway View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Leaf-shaped Epiglottis, supraglottic vestibule & hyoid rim
  - -Y = Inferior (Down): Cricoid signet ring, C-shaped tracheal cartilage rings & smooth-muscle airway
  - -X = Viewer's LEFT: Submucosal capillary plexus + foreground Mast Cell cluster with Y-shaped IgE receptors
  - +X = Viewer's RIGHT: Contralateral laryngeal mucosa & vocal-fold cutaway profile
  - +Z = Anterior (Front): Crisp beveled coronal cutaway window facing camera

Exact 8 Named Meshes:
  1. Larynx_Cartilage_Frame   (origin [0, 0, 0])          - Ivory hyaline cartilage shell: epiglottis, thyroid shield, cricoid & 4 tracheal rings
  2. Laryngeal_Mucosa_Wall    (origin [0, 0, 0])          - Sculpted warm rose-coral mucosal lining with beveled cut edges & pyriform folds
  3. Vocal_Cords_Edema_Left   (origin [-0.62, 0.14, 0.06])- Left true vocal cord + ventricular false fold & loose submucosal Reinke cushion
  4. Vocal_Cords_Edema_Right  (origin [ 0.62, 0.14, 0.06])- Right symmetric vocal cord + ventricular false fold (swells medially toward X=0!)
  5. Submucosal_Capillary_Bed (origin [0, 0, 0])          - Branched cinnabar arteriolar-capillary plexus lining left mucosa & mast-cell niche
  6. Mast_Cell_Cluster        (origin [-1.22, -0.28, 0.44])- 3 sculpted mast cells studded with golden Y-shaped IgE receptors & histamine granules
  7. Plasma_Edema_Halo        (origin [0, 0.14, 0.10])    - Translucent amber-rose interstitial plasma transudate cushions around glottis & vessels
  8. Trachea_Smooth_Muscle    (origin [0, -1.16, 0.0])    - Lower tracheal smooth-muscle bands (constrict in bronchospasm, relax with β2 epinephrine)

3D Anchor Coordinates for OrganViewport.tsx:
  - mastCell:    [-1.28, -0.26,  0.66]
  - capillary:   [-0.96,  0.34,  0.38]
  - vocalCords:  [ 0.56,  0.14,  0.42]
  - glottis:     [ 0.00,  0.14,  0.36]
  - epiglottis:  [ 0.06,  1.38,  0.26]
  - smoothMuscle:[ 0.68, -1.18,  0.38]

5-Step Guided Camera Choreography for OrganViewport.tsx:
  - Step 01 (Mast Cell & IgE Crosslink):  pos=[-1.35, -0.18, 4.75], target=[-1.02, -0.22, 0.32]
  - Step 02 (Capillary Dilation & Leak):  pos=[-1.05,  0.25, 5.10], target=[-0.62,  0.12, 0.22]
  - Step 03 (Laryngeal Edema & Glottis):  pos=[ 0.28,  0.22, 4.95], target=[ 0.04,  0.16, 0.14]
  - Step 04 (Epinephrine IM Rescue):      pos=[ 0.35, -0.22, 6.25], target=[-0.12, -0.14, 0.10]
  - Step 05 (Full Overview):              pos=[ 0.20,  0.08, 7.65], target=[-0.08,  0.02, 0.00]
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
    radii: Vector,
    u_steps: int = 24,
    v_steps: int = 16,
    mat_idx: int = 0,
    deform_fn=None,
):
    rings = []
    for iv in range(1, v_steps):
        phi = (iv / v_steps) * math.pi
        sp = math.sin(phi)
        cp = math.cos(phi)
        ring = []
        for iu in range(u_steps):
            theta = (iu / u_steps) * math.tau
            local = Vector((radii.x * sp * math.cos(theta), radii.y * cp, radii.z * sp * math.sin(theta)))
            if deform_fn is not None:
                local = deform_fn(local, theta, phi)
            ring.append(bm.verts.new(center + local))
        rings.append(ring)

    top_loc = Vector((0.0, radii.y, 0.0))
    bot_loc = Vector((0.0, -radii.y, 0.0))
    if deform_fn is not None:
        top_loc = deform_fn(top_loc, 0.0, 0.0)
        bot_loc = deform_fn(bot_loc, 0.0, math.pi)
    v_top = bm.verts.new(center + top_loc)
    v_bot = bm.verts.new(center + bot_loc)

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_top, rings[0][iun], rings[0][iu])).material_index = mat_idx
    for iv in range(len(rings) - 1):
        rA, rB = rings[iv], rings[iv + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = mat_idx
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((rings[-1][iu], rings[-1][iun], v_bot)).material_index = mat_idx


# =============================================================================
# Shared Parametric Larynx Coronal Cutaway Profile
# =============================================================================
# Authentic hourglass laryngeal airway & cartilage silhouette:
#   - y in [+1.05 .. +1.62]: Leaf-like Epiglottis rising behind hyoid arch
#   - y in [+0.40 .. +1.05]: Wide Supraglottic Vestibule inside Thyroid Cartilage shield
#   - y in [-0.15 .. +0.40]: Glottic hourglass waist (Vocal Folds + Ventricular Folds)
#   - y in [-0.62 .. -0.15]: Subglottic cone inside sturdy Cricoid Cartilage ring
#   - y in [-1.62 .. -0.62]: Upper Trachea with 4 rhythmic C-shaped hyaline cartilage rings

Z_CUT = 0.22

# (Rx_lumen, y, Rz_lumen) for the inner airway cavity
MUCOSA_INNER_PROFILE = [
    (0.56, -1.58, 0.52),  # v=0.00 Lower trachea lumen
    (0.57, -1.18, 0.53),  # v=0.14 Mid trachea
    (0.56, -0.78, 0.52),  # v=0.28 Subglottic exit
    (0.58, -0.42, 0.54),  # v=0.40 Cricoid subglottic cone
    (0.64, -0.12, 0.58),  # v=0.50 Below true vocal cord
    (0.68,  0.14, 0.62),  # v=0.60 Glottic pocket (Vocal cords attach at ±0.62!)
    (0.76,  0.44, 0.66),  # v=0.72 Supraglottic vestibule / ventricular recess
    (0.86,  0.76, 0.70),  # v=0.84 Aryepiglottic vestibule flare
    (0.84,  1.04, 0.66),  # v=0.95 Upper laryngeal inlet
    (0.76,  1.16, 0.58),  # v=1.00 Superior rim
]

# Outer wall of the pink laryngeal mucosa (cleanly nested inside cartilage)
MUCOSA_OUTER_PROFILE = [
    (0.72, -1.58, 0.68),
    (0.73, -1.18, 0.69),
    (0.73, -0.78, 0.69),
    (0.76, -0.42, 0.72),
    (0.84, -0.12, 0.78),
    (0.90,  0.14, 0.82),
    (0.96,  0.44, 0.86),
    (1.04,  0.76, 0.88),
    (1.00,  1.04, 0.82),
    (0.90,  1.16, 0.72),
]

# Outer cartilage shell (thyroid shield flare + cricoid collar + tracheal cartilage wall)
CARTILAGE_OUTER_PROFILE = [
    (0.86, -1.58, 0.82),  # Trachea
    (0.87, -1.18, 0.83),
    (0.88, -0.78, 0.84),
    (0.96, -0.44, 0.90),  # Cricoid signet ring bulge
    (1.04, -0.14, 0.96),  # Lower thyroid border
    (1.16,  0.18, 1.04),  # Broad Thyroid Cartilage shield lamina
    (1.22,  0.54, 1.08),  # Superior thyroid ala
    (1.18,  0.86, 1.04),  # Thyroid upper horn / thyrohyoid rim
    (1.06,  1.08, 0.92),  # Hyoid transition rim
    (0.98,  1.16, 0.82),
]


def eval_coronal_shell(profile, v: float, theta: float, z_cut: float = Z_CUT, ring_ripple: float = 0.0) -> Vector:
    p = catmull_rom_sample(profile, v)
    rx, y, rz = max(0.05, p.x), p.y, max(0.05, p.z)
    if ring_ripple > 0.0:
        # Subtle anatomical C-ring ridges on tracheal section (y < -0.68)
        trach_w = smoothstep(-0.56, -0.76, y) * (1.0 - smoothstep(-1.54, -1.62, y))
        ridge = ring_ripple * (0.5 + 0.5 * math.cos((y + 0.72) * math.tau / 0.22)) * trach_w
        rx += ridge
        rz += ridge * 0.92
    x = rx * math.sin(theta)
    z = z_cut - rz * math.cos(theta)
    return Vector((x, y, z))


def build_thick_coronal_shell_bm(
    bm: bmesh.types.BMesh,
    inner_profile,
    outer_profile,
    v_steps: int,
    t_steps: int,
    mat_outer: int,
    mat_cut: int,
    mat_inner: int,
    z_cut: float = Z_CUT,
    bevel_z: float = 0.028,
    ring_ripple: float = 0.0,
    arc_half: float = 0.52 * math.pi,
):
    """Build a watertight thick-walled anterior coronal cutaway shell with rounded beveled cut faces."""
    rim_u = [0.22, 0.50, 0.78]
    n_out = t_steps + 1
    n_rim = len(rim_u)
    in_off = n_out + n_rim
    total_loop = 2 * n_out + 2 * n_rim

    seg_mat = []
    for j in range(total_loop):
        if j < t_steps:
            seg_mat.append(mat_outer)
        elif j < in_off:
            seg_mat.append(mat_cut)
        elif j < in_off + t_steps:
            seg_mat.append(mat_inner)
        else:
            seg_mat.append(mat_cut)

    rings = []
    for iv in range(v_steps + 1):
        v = iv / v_steps
        ring = []
        # 1. Outer wall (-arc_half -> +arc_half)
        for it in range(t_steps + 1):
            theta = lerp(-arc_half, arc_half, it / t_steps)
            ring.append(bm.verts.new(eval_coronal_shell(outer_profile, v, theta, z_cut, ring_ripple)))

        # 2. Right (+X) beveled cut face
        p_out_r = eval_coronal_shell(outer_profile, v, arc_half, z_cut, ring_ripple)
        p_in_r = eval_coronal_shell(inner_profile, v, arc_half, z_cut, 0.0)
        for ir, u in enumerate(rim_u):
            bump = bevel_z * math.sin(u * math.pi)
            ring.append(bm.verts.new(p_out_r.lerp(p_in_r, u) + Vector((0.0, 0.0, bump))))

        # 3. Inner wall (+arc_half -> -arc_half)
        for it in range(t_steps, -1, -1):
            theta = lerp(-arc_half, arc_half, it / t_steps)
            ring.append(bm.verts.new(eval_coronal_shell(inner_profile, v, theta, z_cut, 0.0)))

        # 4. Left (-X) beveled cut face
        p_in_l = eval_coronal_shell(inner_profile, v, -arc_half, z_cut, 0.0)
        p_out_l = eval_coronal_shell(outer_profile, v, -arc_half, z_cut, ring_ripple)
        for ir, u in enumerate(rim_u):
            bump = bevel_z * math.sin(u * math.pi)
            ring.append(bm.verts.new(p_in_l.lerp(p_out_l, u) + Vector((0.0, 0.0, bump))))

        rings.append(ring)

    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = seg_mat[j]

    # Rounded top & bottom end-caps
    for end_idx, y_bump, flip in ((0, -0.025, True), (-1, 0.025, False)):
        rE = rings[end_idx]
        mid_lip = []
        for it in range(t_steps + 1):
            vo = rE[it]
            vi = rE[in_off + (t_steps - it)]
            mid = 0.5 * (vo.co + vi.co) + Vector((0.0, y_bump, 0.0))
            mid_lip.append(bm.verts.new(mid))
        for it in range(t_steps):
            o0, o1 = rE[it], rE[it + 1]
            m0, m1 = mid_lip[it], mid_lip[it + 1]
            i0, i1 = rE[in_off + (t_steps - it)], rE[in_off + (t_steps - it - 1)]
            if flip:
                bm.faces.new((o0, m0, m1, o1)).material_index = mat_cut
                bm.faces.new((m0, i0, i1, m1)).material_index = mat_cut
            else:
                bm.faces.new((o0, o1, m1, m0)).material_index = mat_cut
                bm.faces.new((m0, m1, i1, i0)).material_index = mat_cut
        # Side cap triangles/ngons closing the cut edge corners
        r_side = [rE[t_steps]] + [rE[t_steps + 1 + ir] for ir in range(n_rim)] + [rE[in_off], mid_lip[t_steps]]
        l_side = [rE[in_off + t_steps]] + [rE[in_off + n_out + ir] for ir in range(n_rim)] + [rE[0], mid_lip[0]]
        if flip:
            bm.faces.new(r_side).material_index = mat_cut
            bm.faces.new(l_side).material_index = mat_cut
        else:
            bm.faces.new(list(reversed(r_side))).material_index = mat_cut
            bm.faces.new(list(reversed(l_side))).material_index = mat_cut


# =============================================================================
# 1. Larynx_Cartilage_Frame (Epiglottis + Thyroid Shield + Cricoid + C-Rings)
# =============================================================================

def build_larynx_cartilage_frame(mat_cart_outer, mat_cart_cut, mat_hyoid):
    bm = bmesh.new()

    # Main posterior-coronal cartilage cradle (slightly outside mucosa outer wall with 0.02 gap -> zero z-fighting!)
    cart_inner = [(rx + 0.018, y, rz + 0.018) for (rx, y, rz) in MUCOSA_OUTER_PROFILE]
    build_thick_coronal_shell_bm(
        bm,
        inner_profile=cart_inner,
        outer_profile=CARTILAGE_OUTER_PROFILE,
        v_steps=48,
        t_steps=44,
        mat_outer=0,
        mat_cut=1,
        mat_inner=0,
        z_cut=Z_CUT - 0.02,
        bevel_z=0.032,
        ring_ripple=0.055,
        arc_half=0.51 * math.pi,
    )

    # Leaf-shaped Epiglottis rising cleanly at the superior posterior laryngeal inlet (+Y)
    epi_u = 28
    epi_v = 20
    front_grid = []
    back_grid = []
    for iv in range(epi_v + 1):
        fv = iv / epi_v
        # Leaf width: narrow petiole stalk at y=0.72 -> broad rounded leaf at y=1.34 -> rounded apex at y=1.66
        width = 0.24 + 0.44 * math.sin(fv * math.pi) ** 0.72 * (1.0 - 0.16 * fv)
        if iv == epi_v:
            width = 0.04
        y = lerp(0.76, 1.66, fv)
        z_curve = -0.34 + 0.24 * math.sin(fv * 0.92 * math.pi) + 0.08 * fv * fv
        thick = lerp(0.085, 0.042, fv)
        f_row = []
        b_row = []
        for iu in range(epi_u + 1):
            fu = lerp(-1.0, 1.0, iu / epi_u)
            x = width * fu
            # Cup slightly forward around the laryngeal vestibule
            cup_z = 0.12 * (fu * fu) * (1.0 - 0.35 * fv)
            edge_taper = math.sqrt(max(0.08, 1.0 - fu * fu * 0.88))
            ht = 0.5 * thick * edge_taper
            f_row.append(bm.verts.new(Vector((x, y, z_curve + cup_z + ht))))
            b_row.append(bm.verts.new(Vector((x, y, z_curve + cup_z - ht))))
        front_grid.append(f_row)
        back_grid.append(b_row)

    for iv in range(epi_v):
        for iu in range(epi_u):
            bm.faces.new((front_grid[iv][iu], front_grid[iv][iu + 1], front_grid[iv + 1][iu + 1], front_grid[iv + 1][iu])).material_index = 2
            bm.faces.new((back_grid[iv][iu + 1], back_grid[iv][iu], back_grid[iv + 1][iu], back_grid[iv + 1][iu + 1])).material_index = 2
    for iv in range(epi_v):
        bm.faces.new((front_grid[iv][0], front_grid[iv + 1][0], back_grid[iv + 1][0], back_grid[iv][0])).material_index = 2
        bm.faces.new((front_grid[iv][-1], back_grid[iv][-1], back_grid[iv + 1][-1], front_grid[iv + 1][-1])).material_index = 2
    for iu in range(epi_u):
        bm.faces.new((front_grid[-1][iu], front_grid[-1][iu + 1], back_grid[-1][iu + 1], back_grid[-1][iu])).material_index = 2
        bm.faces.new((front_grid[0][iu + 1], front_grid[0][iu], back_grid[0][iu], back_grid[0][iu + 1])).material_index = 2

    # Subtle U-shaped Hyoid Bone collar hugging top rim of thyroid cartilage
    hyoid_pts = []
    for k in range(25):
        th = lerp(-0.54 * math.pi, 0.54 * math.pi, k / 24)
        hyoid_pts.append(Vector((1.08 * math.sin(th), 1.15 + 0.05 * math.cos(th), Z_CUT - 0.90 * math.cos(th))))
    add_tube_to_bmesh(bm, hyoid_pts, [0.068] * len(hyoid_pts), ring_steps=14, mat_idx=2)

    # Prominent Cricoid Cartilage Collar Ring at y = -0.52 (distinct anatomical landmark)
    cricoid_pts = []
    for k in range(25):
        th = lerp(-0.52 * math.pi, 0.52 * math.pi, k / 24)
        cricoid_pts.append(Vector((0.97 * math.sin(th), -0.50, Z_CUT - 0.90 * math.cos(th))))
    add_tube_to_bmesh(bm, cricoid_pts, [0.062] * len(cricoid_pts), ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Larynx_Cartilage_Frame")
    bm.to_mesh(mesh)
    bm.free()

    def cart_vcol(co, nrm, mi):
        if mi == 1:
            # Cut cartilage cross-section: translucent pearly hyaline sheen
            return (0.94, 0.95, 0.92)
        elif mi == 2:
            # Epiglottis & hyoid: warm ivory-amber highlight toward tip
            h = smoothstep(0.75, 1.65, co.y)
            return (lerp(0.92, 1.0, h), lerp(0.86, 0.95, h), lerp(0.76, 0.86, h))
        else:
            # Cartilage outer shell with gentle depth shading inside posterior groove
            z_glow = smoothstep(-0.95, 0.25, co.z)
            v = lerp(0.84, 1.00, z_glow)
            return (v * 0.98, v * 0.99, v)

    apply_vertex_color_fn(mesh, cart_vcol)

    obj = bpy.data.objects.new("Larynx_Cartilage_Frame", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cart_outer)
    obj.data.materials.append(mat_cart_cut)
    obj.data.materials.append(mat_hyoid)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Laryngeal_Mucosa_Wall (Warm Rose-Coral Airway Lining w/ Beveled Cut Face)
# =============================================================================

def build_laryngeal_mucosa_wall(mat_mucosa_in, mat_mucosa_cut):
    bm = bmesh.new()
    build_thick_coronal_shell_bm(
        bm,
        inner_profile=MUCOSA_INNER_PROFILE,
        outer_profile=MUCOSA_OUTER_PROFILE,
        v_steps=44,
        t_steps=44,
        mat_outer=1,
        mat_cut=1,
        mat_inner=0,
        z_cut=Z_CUT + 0.015,
        bevel_z=0.024,
        ring_ripple=0.0,
        arc_half=0.515 * math.pi,
    )

    # Sculpt subtle posterior arytenoid mucosal cushions (paired rounded mounds above glottis)
    for side in (-1, 1):
        add_ellipsoid_to_bmesh(
            bm,
            center=Vector((side * 0.34, 0.48, -0.34)),
            radii=Vector((0.20, 0.22, 0.16)),
            u_steps=20,
            v_steps=14,
            mat_idx=0,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Laryngeal_Mucosa_Wall")
    bm.to_mesh(mesh)
    bm.free()

    def mucosa_vcol(co, nrm, mi):
        # Soft depth shading into posterior lumen (never harsh dark AO!)
        depth = smoothstep(-0.70, 0.24, co.z)
        fold = 0.04 * math.sin(co.y * 14.0) * math.cos(co.x * 8.0)
        if mi == 1:
            v = clamp(0.92 + fold, 0.84, 1.0)
            return (v, v * 0.88, v * 0.84)
        v = clamp(lerp(0.76, 1.00, depth) + fold, 0.72, 1.0)
        return (v, v * 0.84, v * 0.82)

    apply_vertex_color_fn(mesh, mucosa_vcol)

    obj = bpy.data.objects.new("Laryngeal_Mucosa_Wall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucosa_in)
    obj.data.materials.append(mat_mucosa_cut)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3 & 4. Vocal_Cords_Edema_Left / Right (True Vocal Cord + False Fold + Reinke Cushion)
# =============================================================================

def build_vocal_cord_unit(side: int, name: str, mat_submucosa, mat_cord_ligament):
    """
    Anchored cleanly on the lateral mucosal wall (origin at [side * 0.62, 0.14, 0.06]).
    In Three.js, scaling local X from 1.0 -> 2.15 swells the vocal fold and vestibular fold
    medially across the glottic lumen toward X = 0, visibly narrowing the airway slit!
    """
    origin = Vector((side * 0.62, 0.14, 0.06))
    bm = bmesh.new()
    inward = -side  # +1 for Left unit (points toward +X midline), -1 for Right unit (points toward -X)

    # A. Lower True Vocal Fold (vocalis muscle + Reinke space cushion protruding medially)
    u_steps = 28
    v_steps = 22
    rings = []
    for iv in range(1, v_steps):
        phi = (iv / v_steps) * math.pi
        sp = math.sin(phi)
        cp = math.cos(phi)
        ring = []
        for iu in range(u_steps):
            th = (iu / u_steps) * math.tau
            # Local coordinates centered slightly medial to attachment anchor
            lx = inward * (0.14 + 0.16 * sp * math.cos(th))
            ly = -0.10 + 0.14 * cp
            lz = -0.10 + 0.34 * sp * math.sin(th)
            # Sharpen the medial free glottic edge slightly so normal vocal cords look crisp & aerodynamic
            medial_w = smoothstep(0.16, 0.30, inward * lx)
            ly *= (1.0 - 0.32 * medial_w)
            ring.append(bm.verts.new(Vector((lx, ly, lz))))
        rings.append(ring)

    v_top = bm.verts.new(Vector((inward * 0.14, 0.04, -0.10)))
    v_bot = bm.verts.new(Vector((inward * 0.14, -0.24, -0.10)))
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_top, rings[0][iun], rings[0][iu])).material_index = 0
    for iv in range(len(rings) - 1):
        rA, rB = rings[iv], rings[iv + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            # Highlight medial vocal ligament edge with pearly ivory material 1
            c_mid = 0.25 * (rA[iu].co + rA[iun].co + rB[iun].co + rB[iu].co)
            mi = 1 if (inward * c_mid.x > 0.22 and abs(c_mid.y + 0.10) < 0.085) else 0
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = mi
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((rings[-1][iu], rings[-1][iun], v_bot)).material_index = 0

    # B. Upper Vestibular (False Vocal) Fold — loose supraglottic mucosa notorious for massive angioedema!
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((inward * 0.12, 0.24, -0.09)),
        radii=Vector((0.18, 0.13, 0.32)),
        u_steps=24,
        v_steps=16,
        mat_idx=0,
    )

    # C. Lateral submucosal bridge anchoring flush into Laryngeal_Mucosa_Wall (zero floating gap!)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((inward * -0.02, 0.07, -0.08)),
        radii=Vector((0.12, 0.34, 0.30)),
        u_steps=18,
        v_steps=14,
        mat_idx=0,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    def cord_vcol(co, nrm, mi):
        if mi == 1:
            return (0.99, 0.96, 0.92)
        depth = smoothstep(-0.44, 0.24, co.z)
        v = lerp(0.84, 1.00, depth)
        return (v, v * 0.86, v * 0.85)

    apply_vertex_color_fn(mesh, cord_vcol)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = origin
    obj.data.materials.append(mat_submucosa)
    obj.data.materials.append(mat_cord_ligament)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Submucosal_Capillary_Bed (Branched Arteriolar-Capillary Network, Zero Black AO)
# =============================================================================

def build_submucosal_capillary_bed(mat_artery, mat_venule):
    """
    Cleanly traced submucosal arterial-capillary plexus running along the viewer's left (-X)
    laryngeal wall & feeding directly into the Mast Cell niche and vocal-fold submucosa.
    Positioned slightly proud of the cut face (z ~ 0.24..0.38) so it reads crisply without clipping.
    """
    bm = bmesh.new()

    def build_curved_vessel(ctrl_pts, r_start, r_end, steps=26, ring_steps=14, mat_idx=0):
        pts = [catmull_rom_sample(ctrl_pts, i / steps) for i in range(steps + 1)]
        radii = [lerp(r_start, r_end, i / steps) for i in range(steps + 1)]
        add_tube_to_bmesh(bm, pts, radii, ring_steps=ring_steps, mat_idx=mat_idx)

    # Superior Laryngeal Artery main descending trunk along outer-left beveled margin
    main_trunk = [
        (-1.12,  0.96, 0.22),
        (-1.18,  0.54, 0.28),
        (-1.14,  0.14, 0.31),
        (-1.02, -0.26, 0.34),
        (-0.92, -0.72, 0.30),
        (-0.88, -1.24, 0.26),
    ]
    build_curved_vessel(main_trunk, 0.056, 0.044, steps=30, ring_steps=16, mat_idx=0)

    # Branch 1: Supraglottic mucosal capillary loop curving toward left false vocal fold
    br1 = [
        (-1.16, 0.48, 0.29),
        (-0.96, 0.42, 0.31),
        (-0.78, 0.34, 0.29),
        (-0.66, 0.28, 0.24),
    ]
    build_curved_vessel(br1, 0.036, 0.022, steps=18, ring_steps=12, mat_idx=0)

    # Branch 2: Vocal-fold Reinke-space feeding capillary (swells & leaks plasma into left vocal fold!)
    br2 = [
        (-1.12, 0.12, 0.31),
        (-0.92, 0.09, 0.32),
        (-0.74, 0.06, 0.29),
        (-0.60, 0.04, 0.23),
    ]
    build_curved_vessel(br2, 0.038, 0.024, steps=18, ring_steps=12, mat_idx=0)

    # Branch 3: Direct Mast-Cell Perivascular Capillary Loop (cradling the 3 foreground Mast Cells!)
    br3 = [
        (-1.04, -0.18, 0.34),
        (-1.26, -0.08, 0.44),
        (-1.46, -0.26, 0.46),
        (-1.38, -0.52, 0.42),
        (-1.10, -0.56, 0.34),
    ]
    build_curved_vessel(br3, 0.034, 0.026, steps=24, ring_steps=12, mat_idx=0)

    # Branch 4: Post-capillary venule companion (slate venous blue-teal) draining submucosa
    venule = [
        (-0.98,  0.76, 0.26),
        (-1.04,  0.32, 0.29),
        (-0.95, -0.14, 0.31),
        (-0.86, -0.62, 0.28),
        (-0.80, -1.16, 0.25),
    ]
    build_curved_vessel(venule, 0.034, 0.044, steps=26, ring_steps=12, mat_idx=1)

    # Right-side delicate contralateral laryngeal arterial arcade for anatomical balance
    right_trunk = [
        (1.06,  0.78, 0.24),
        (1.08,  0.34, 0.28),
        (0.98, -0.12, 0.28),
        (0.88, -0.68, 0.26),
    ]
    build_curved_vessel(right_trunk, 0.036, 0.028, steps=22, ring_steps=12, mat_idx=0)
    right_br = [
        (1.06, 0.24, 0.28),
        (0.86, 0.18, 0.27),
        (0.68, 0.14, 0.23),
    ]
    build_curved_vessel(right_br, 0.026, 0.018, steps=14, ring_steps=10, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Submucosal_Capillary_Bed")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Submucosal_Capillary_Bed", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_venule)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Mast_Cell_Cluster (Foreground Sculpted Mast Cells + Y-IgE Receptors + Granules)
# =============================================================================

def add_ige_y_receptor(bm: bmesh.types.BMesh, base: Vector, normal: Vector, scale: float, mat_idx: int):
    """Add a sculpted 3D Y-shaped IgE antibody docked onto the mast-cell FcεRI membrane."""
    n = normal.normalized()
    ref = Vector((0.0, 1.0, 0.0)) if abs(n.y) < 0.85 else Vector((1.0, 0.0, 0.0))
    t1 = (ref - n * ref.dot(n)).normalized()

    p_root = base - n * (0.015 * scale)
    p_fork = base + n * (0.068 * scale)
    p_arm1 = p_fork + (n * 0.72 + t1 * 0.68).normalized() * (0.062 * scale)
    p_arm2 = p_fork + (n * 0.72 - t1 * 0.68).normalized() * (0.062 * scale)

    r_stem = 0.014 * scale
    r_arm = 0.012 * scale
    add_tube_to_bmesh(bm, [p_root, p_fork], [r_stem, r_stem * 0.92], ring_steps=8, mat_idx=mat_idx, cap_start=False, cap_end=True)
    add_tube_to_bmesh(bm, [p_fork, p_arm1], [r_arm, r_arm * 0.88], ring_steps=8, mat_idx=mat_idx, cap_start=False, cap_end=True)
    add_tube_to_bmesh(bm, [p_fork, p_arm2], [r_arm, r_arm * 0.88], ring_steps=8, mat_idx=mat_idx, cap_start=False, cap_end=True)


def build_mast_cell_cluster(mat_cell_body, mat_granule, mat_ige_gold):
    """
    3 sculpted organic mast cells nested beside the perivascular capillary loop at [-1.22, -0.28, 0.44]:
      - 1 Hero Mast Cell (r ≈ 0.24) with subtle ruffled membrane, embedded golden histamine granules
        and 7 prominent Y-shaped IgE antibody receptors facing the viewer (+Z / -X).
      - 2 Satellite Mast Cells (r ≈ 0.145 & 0.13) creating a vivid perivascular sentinel cluster.
    """
    origin = Vector((-1.22, -0.28, 0.44))
    bm = bmesh.new()

    cells = [
        (Vector((0.00,  0.00,  0.06)), 0.235, 7, 14),  # Hero foreground mast cell
        (Vector((-0.26, 0.20, -0.02)), 0.140, 4,  7),  # Upper-left sentinel mast cell
        (Vector(( 0.14, -0.25, -0.02)), 0.132, 4,  7), # Lower sentinel mast cell
    ]

    for c_idx, (c_pos, rad, n_ige, n_gran) in enumerate(cells):
        def cell_ruffle(local: Vector, theta: float, phi: float, r=rad, seed=c_idx * 1.7):
            ripple = 1.0 + 0.065 * math.sin(theta * 5.0 + seed) * math.sin(phi * 4.0) + 0.04 * math.cos(theta * 3.0 - phi * 5.0)
            return local * ripple

        add_ellipsoid_to_bmesh(
            bm,
            center=c_pos,
            radii=Vector((rad, rad * 0.94, rad * 0.90)),
            u_steps=26 if c_idx == 0 else 18,
            v_steps=18 if c_idx == 0 else 14,
            mat_idx=0,
            deform_fn=cell_ruffle,
        )

        # Embedded histamine secretory granules bulging through membrane surface (amber-gold spheres)
        golden_angle = 2.39996323
        for gi in range(n_gran):
            # Distribute mainly on anterior/lateral visible hemisphere (+Z)
            fz = lerp(0.10, 0.96, (gi + 0.5) / n_gran)
            rr = math.sqrt(max(0.0, 1.0 - fz * fz))
            ang = gi * golden_angle + c_idx * 1.1
            dir_v = Vector((rr * math.cos(ang), rr * math.sin(ang), fz)).normalized()
            g_pos = c_pos + Vector((dir_v.x * rad * 0.94, dir_v.y * rad * 0.89, dir_v.z * rad * 0.86))
            g_rad = rad * (0.165 if gi % 3 == 0 else 0.135)
            add_ellipsoid_to_bmesh(bm, g_pos, Vector((g_rad, g_rad, g_rad)), u_steps=10, v_steps=8, mat_idx=1)

        # Sculpted Y-shaped IgE antibody receptors docking around the rim & anterior face
        for ri in range(n_ige):
            ang = (ri / n_ige) * math.tau + 0.35 + c_idx * 0.6
            dir_v = Vector((math.cos(ang) * 0.84, math.sin(ang) * 0.82, 0.44)).normalized()
            base_pt = c_pos + Vector((dir_v.x * rad * 0.96, dir_v.y * rad * 0.90, dir_v.z * rad * 0.86))
            add_ige_y_receptor(bm, base_pt, dir_v, scale=(1.05 if c_idx == 0 else 0.72), mat_idx=2)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Mast_Cell_Cluster")
    bm.to_mesh(mesh)
    bm.free()

    def mast_vcol(co, nrm, mi):
        if mi == 0:
            glow = smoothstep(-0.22, 0.24, co.z)
            v = lerp(0.76, 1.00, glow)
            return (v, v * 0.82, v * 0.94)
        return (1.0, 1.0, 1.0)

    apply_vertex_color_fn(mesh, mast_vcol)

    obj = bpy.data.objects.new("Mast_Cell_Cluster", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = origin
    obj.data.materials.append(mat_cell_body)
    obj.data.materials.append(mat_granule)
    obj.data.materials.append(mat_ige_gold)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Plasma_Edema_Halo (Translucent Interstitial Fluid Transudate Cushions)
# =============================================================================

def build_plasma_edema_halo(mat_edema):
    """
    Paired translucent interstitial edema pillows nestled in the supraglottic & Reinke
    submucosal pockets (origin [0, 0.14, 0.10]). Scales smoothly in Three.js from nearly
    invisible (normal) to prominent glossy edematous pillows during anaphylaxis!
    """
    origin = Vector((0.0, 0.14, 0.10))
    bm = bmesh.new()

    for side in (-1, 1):
        # Upper aryepiglottic / vestibular fluid pillow
        add_ellipsoid_to_bmesh(
            bm,
            center=Vector((side * 0.44, 0.16, -0.04)),
            radii=Vector((0.23, 0.24, 0.30)),
            u_steps=20,
            v_steps=14,
            mat_idx=0,
        )
        # Lower glottic transudate cushion
        add_ellipsoid_to_bmesh(
            bm,
            center=Vector((side * 0.42, -0.10, -0.05)),
            radii=Vector((0.21, 0.16, 0.28)),
            u_steps=20,
            v_steps=14,
            mat_idx=0,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Plasma_Edema_Halo")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Plasma_Edema_Halo", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = origin
    obj.data.materials.append(mat_edema)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Trachea_Smooth_Muscle (Lower Airway Bronchospasm / β2-Relaxation Bands)
# =============================================================================

def build_trachea_smooth_muscle(mat_muscle):
    """
    Three sculpted semicircular smooth-muscle bands wrapping the inner-posterior tracheal lumen
    (origin [0, -1.16, 0.0]). In Three.js, constricts radially during histamine bronchospasm
    and visibly widens upon β2-adrenergic epinephrine rescue.
    """
    origin = Vector((0.0, -1.16, 0.0))
    bm = bmesh.new()

    for dy in (0.28, 0.0, -0.28):
        pts = []
        for k in range(25):
            th = lerp(-0.46 * math.pi, 0.46 * math.pi, k / 24)
            pts.append(Vector((0.54 * math.sin(th), dy, Z_CUT - 0.50 * math.cos(th))))
        add_tube_to_bmesh(bm, pts, [0.054] * len(pts), ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Trachea_Smooth_Muscle")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Trachea_Smooth_Muscle", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = origin
    obj.data.materials.append(mat_muscle)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Builder, Diagnostics, GLB Export & Studio Preview Render
# =============================================================================

def build_immune(output_path: str, preview_path: str | None = None):
    clear_scene()

    # Style A Precision Biological Atlas Materials (warm ivory, coral mucosa, cinnabar vessels, plum mast cells, gold IgE)
    mat_cart_outer = make_material(
        "Mat_Larynx_HyalineCartilage",
        hex_rgb("#E7E4D8"),
        roughness=0.34, coat=0.32, coat_roughness=0.18,
        use_vertex_color=True,
    )
    mat_cart_cut = make_material(
        "Mat_Larynx_CartilageCut",
        hex_rgb("#D8E2DE"),
        roughness=0.30, coat=0.38, coat_roughness=0.16,
        use_vertex_color=True,
    )
    mat_hyoid = make_material(
        "Mat_Epiglottis_ElasticCartilage",
        hex_rgb("#EFE4CB"),
        roughness=0.38, coat=0.22, coat_roughness=0.22,
        use_vertex_color=True,
    )

    mat_mucosa_in = make_material(
        "Mat_Larynx_MucosaInner",
        hex_rgb("#DC8F84"),
        roughness=0.36, coat=0.34, coat_roughness=0.18,
        use_vertex_color=True,
    )
    mat_mucosa_cut = make_material(
        "Mat_Larynx_MucosaCut",
        hex_rgb("#C9756B"),
        roughness=0.40, coat=0.26, coat_roughness=0.22,
        use_vertex_color=True,
    )

    mat_vocal_sub = make_material(
        "Mat_VocalFold_Submucosa",
        hex_rgb("#E39B90"),
        roughness=0.30, coat=0.42, coat_roughness=0.16,
        use_vertex_color=True,
    )
    mat_vocal_lig = make_material(
        "Mat_VocalCord_PearlyLigament",
        hex_rgb("#F4ECE1"),
        roughness=0.26, coat=0.45, coat_roughness=0.14,
        use_vertex_color=True,
    )

    mat_artery = make_material(
        "Mat_Capillary_Cinnabar",
        hex_rgb("#C44234"),
        roughness=0.24, coat=0.52, coat_roughness=0.14,
        emission=hex_rgb("#D14D3D"), emission_strength=0.06,
    )
    mat_venule = make_material(
        "Mat_Venule_SlateBlue",
        hex_rgb("#467587"),
        roughness=0.28, coat=0.42, coat_roughness=0.16,
    )

    mat_mast_body = make_material(
        "Mat_MastCell_PlumRose",
        hex_rgb("#7A456A"),
        roughness=0.34, coat=0.36, coat_roughness=0.18,
        emission=hex_rgb("#8C4E78"), emission_strength=0.05,
        use_vertex_color=True,
    )
    mat_granule = make_material(
        "Mat_Histamine_AmberGranule",
        hex_rgb("#D68F22"),
        roughness=0.22, coat=0.55, coat_roughness=0.12,
        emission=hex_rgb("#E6A335"), emission_strength=0.18,
    )
    mat_ige_gold = make_material(
        "Mat_IgE_ReceptorGold",
        hex_rgb("#C99A3B"),
        roughness=0.28, metallic=0.18, coat=0.40,
    )

    mat_edema = make_material(
        "Mat_Plasma_EdemaTransudate",
        hex_rgb("#E5A45C"),
        roughness=0.14, alpha=0.42, coat=0.72, coat_roughness=0.08,
        emission=hex_rgb("#F0B46E"), emission_strength=0.10,
    )

    mat_muscle = make_material(
        "Mat_Trachea_SmoothMuscle",
        hex_rgb("#B85A56"),
        roughness=0.42, coat=0.24, coat_roughness=0.24,
    )

    # Build Exact 8 Named Meshes
    build_larynx_cartilage_frame(mat_cart_outer, mat_cart_cut, mat_hyoid)
    build_laryngeal_mucosa_wall(mat_mucosa_in, mat_mucosa_cut)
    build_vocal_cord_unit(-1, "Vocal_Cords_Edema_Left", mat_vocal_sub, mat_vocal_lig)
    build_vocal_cord_unit(+1, "Vocal_Cords_Edema_Right", mat_vocal_sub, mat_vocal_lig)
    build_submucosal_capillary_bed(mat_artery, mat_venule)
    build_mast_cell_cluster(mat_mast_body, mat_granule, mat_ige_gold)
    build_plasma_edema_halo(mat_edema)
    build_trachea_smooth_muscle(mat_muscle)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Immune Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Immune BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Immune GLB -> {output_path} ({size_kb:.1f} KB)")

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
    """Single headless Cycles pass rendering both Front and 35-deg Oblique checks on #F6F5F0 warm paper."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 900
    scene.render.resolution_y = 820
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.74

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight",  ( 4.2,  3.6,  5.8), (-0.08, 0.05, 0.0), 340.0, 4.2, "#FFF6EB")
    add_area_light("FillLight", (-4.8, -0.4,  4.8), (-0.08, 0.05, 0.0), 170.0, 5.2, "#E4F0F6")
    add_area_light("RimLight",  ( 0.2,  4.4, -5.0), (-0.08, 0.05, 0.0), 210.0, 4.0, "#FCE9D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.15

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    cam_target = Vector((-0.08, 0.05, -0.05))

    # 1. Front view
    cam_obj.matrix_world = look_at_y_up(Vector((0.08, 0.12, 7.35)), cam_target)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Immune Front Preview -> {preview_path}")

    # 2. 35-deg Oblique view
    base, ext = os.path.splitext(preview_path)
    oblique_path = f"{base}_oblique{ext or '.png'}"
    cam_obj.matrix_world = look_at_y_up(Vector((3.75, 0.72, 6.25)), cam_target)
    scene.render.filepath = oblique_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Immune Oblique Preview -> {oblique_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "immune.glb")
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
    build_immune(out, preview_path=preview)
