"""
NH MNK - Procedural 3D Nasal Cavity, Paranasal Sinuses (Frontal/Ethmoid/Maxillary),
Ostiomeatal Complex (OMC), Nasopharyngeal Eustachian Opening & Magnified Mucociliary Escalator
(Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas anterior-coronal + parasagittal cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Paired arched frontal sinuses, cribriform olfactory roof, upper-right magnified Cilia_Mucus_Inset
  - -Y = Inferior (Down): Hard palate bone shelf, pyramidal maxillary sinus floors, inferior nasal meatus
  - -X = Viewer's LEFT (Anatomical Right): Right maxillary & ethmoid sinuses, right OMC ostium, right turbinate triad
  - +X = Viewer's RIGHT (Anatomical Left): Left maxillary & ethmoid sinuses, left OMC ostium, left turbinate triad, upper-right Cilia_Mucus_Inset
  - +Z = Anterior (Front): Rounded beveled anterior-coronal cutaway plane (z ~ +0.18) cleanly framing recessed sinus cavities & scrolled turbinates

Exact 7 Named Meshes:
  1. Craniofacial_Bone_Cutaway  (origin [0, 0, 0])         - Warm ivory sculpted craniofacial bone block with rounded beveled anterior cutaway exposing paired frontal, ethmoid & maxillary sinus cavities
  2. Nasal_Turbinates_Triad     (origin [0, 0, 0])         - Sculpted 3D scrolled superior, middle & inferior nasal turbinates (conchae) projecting cleanly into the airway
  3. Sinus_Mucosa_Lining        (origin [0, 0, 0])         - Smooth coral-pink respiratory mucosal lining recessed inside sinus walls & narrow ostiomeatal complex (OMC) drainage ostia
  4. Sinus_Mucus_Pool           (origin [0, 0, 0])         - Translucent sculpted fluid/mucus accumulation inside maxillary sinus floor & OMC channel (nearly hidden in normal state, rises & turns amber-opaque on ostium blockage)
  5. Nasal_Vascular_Plexus      (origin [0, 0, 0])         - Kiesselbach arterial plexus (#B84A39) & turbinate venous erectile plexus (#3A6B7C) neatly separated from bone rim (zero dirty AO)
  6. Septum_Eustachian_Guide    (origin [0, 0, 0])         - Sculpted nasal septum posterior margin & nasopharyngeal Eustachian tube opening reference (explaining why forceful bilateral nose-blowing risks middle ear reflux)
  7. Cilia_Mucus_Inset          (origin [1.62, 0.90, 0.24])- Brass atlas magnifier ring on upper-right showing sculpted 3D beating respiratory cilia array & dual-layer mucociliary blanket

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Frontal Sinus Pair:         [ 0.28,  0.90,  0.14]
  - Ethmoid Air Cells:          [-0.45,  0.38,  0.14]
  - Maxillary Sinus Cavity:     [-0.82, -0.24,  0.14]
  - Ostiomeatal Complex (OMC):  [-0.48,  0.04,  0.16]
  - Turbinates Triad:           [ 0.22, -0.26,  0.16]
  - Kiesselbach Vascular Area:  [-0.04, -0.34,  0.14]
  - Eustachian Tube Opening:    [ 0.20, -0.44, -0.36]
  - Cilia Magnifier Inset:      [ 1.62,  0.90,  0.28]
  - Inspired Airway Flow:       [( 0.16, -0.52, 0.20), ( 0.17, -0.18, 0.10), ( 0.17, 0.16, -0.02), ( 0.16, -0.08, -0.30), ( 0.15, -0.48, -0.44)]
  - Maxillary OMC Clearance:    [(-0.82, -0.40, -0.02), (-0.74, -0.16, 0.04), (-0.58, 0.04, 0.08), (-0.40, 0.05, 0.08), (-0.18, -0.18, -0.14), (-0.16, -0.46, -0.38)]
  - Saline Irrigation Rinse:    [( 0.16, -0.50, 0.20), ( 0.16, -0.04, 0.08), ( 0.00, 0.22, -0.22), (-0.16, -0.04, 0.08), (-0.16, -0.50, 0.20)]

5-Step Camera Presets (Three.js):
  - Step 01 (Turbinate Conditioning & Airway):    pos ( 0.18, -0.06, 4.45), target ( 0.04, -0.14, 0.06)
  - Step 02 (Mucociliary Escalator & Cilia):      pos ( 1.84,  0.94, 2.45), target ( 1.56,  0.88, 0.24)
  - Step 03 (OMC r^4 Bottleneck & Blockage):      pos (-0.70,  0.04, 3.30), target (-0.56, -0.06, 0.08)
  - Step 04 (Safe Saline Rinse & Eustachian):     pos ( 0.34, -0.22, 3.80), target ( 0.02, -0.26, -0.06)
  - Step 05 (Global Atlas & Red Flags Overview):  pos ( 0.18,  0.14, 6.15), target ( 0.16,  0.10, 0.02)
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler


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
    if "Col" in mesh.color_attributes:
        mesh.color_attributes.remove(mesh.color_attributes["Col"])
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


def create_temp_shape_obj(name: str, center, rx, ry, rz, rot_euler=(0.0, 0.0, 0.0), deform_fn=None, u=22, v=14):
    bm = bmesh.new()
    rot_m = Euler(rot_euler, "XYZ").to_matrix()
    add_ellipsoid_to_bmesh(
        bm, Vector(center), rx, ry, rz, u_steps=u, v_steps=v, deform_fn=deform_fn, rot_mat=rot_m
    )
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def apply_boolean(target_obj, cutter_obj, op="DIFFERENCE"):
    mod = target_obj.modifiers.new(name=f"Bool_{cutter_obj.name}", type="BOOLEAN")
    mod.operation = op
    mod.solver = "EXACT"
    mod.object = cutter_obj
    bpy.context.view_layer.objects.active = target_obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter_obj, do_unlink=True)


def add_recessed_sinus_lining(
    bm: bmesh.types.BMesh,
    center: Vector,
    rx: float,
    ry: float,
    z_back: float,
    z_front: float,
    wall_thick: float = 0.022,
    u_steps: int = 24,
    v_steps: int = 12,
    mat_idx: int = 0,
    xy_deform_fn=None,
):
    """
    Builds a smooth, watertight 3D hollow mucosal lining neatly recessed INSIDE a carved bone sinus cavity,
    opening flush/slightly recessed at z_front (NEVER protruding past the anterior bone plane!).
    """
    inner_rings = []
    outer_rings = []
    depth = max(0.06, z_front - z_back)

    bp_out = Vector((0.0, 0.0, z_back - center.z))
    bp_in = Vector((0.0, 0.0, z_back + wall_thick - center.z))
    v_out_pole = bm.verts.new(center + bp_out)
    v_in_pole = bm.verts.new(center + bp_in)

    for iv in range(1, v_steps + 1):
        frac = iv / v_steps
        ang_p = frac * (0.5 * math.pi)
        sp = math.sin(ang_p)
        cp = math.cos(ang_p)
        zo = lerp(z_back, z_front, 1.0 - cp) - center.z
        zi = lerp(z_back + wall_thick, z_front, 1.0 - cp) - center.z
        r_in_sc = max(0.08, 1.0 - wall_thick / max(rx, ry))

        r_out = []
        r_in = []
        for iu in range(u_steps):
            theta = (iu / u_steps) * math.tau
            ct, st = math.cos(theta), math.sin(theta)
            po = Vector((rx * sp * ct, ry * sp * st, zo))
            pi = Vector((rx * r_in_sc * sp * ct, ry * r_in_sc * sp * st, zi))
            if xy_deform_fn:
                po = xy_deform_fn(po)
                pi = xy_deform_fn(pi)
            r_out.append(bm.verts.new(center + po))
            r_in.append(bm.verts.new(center + pi))
        outer_rings.append(r_out)
        inner_rings.append(r_in)

    # Smooth rounded anterior lip strictly recessed at z_front + 0.008
    lip_ring = []
    for iu in range(u_steps):
        mid = 0.5 * (outer_rings[-1][iu].co + inner_rings[-1][iu].co) + Vector((0.0, 0.0, wall_thick * 0.42))
        lip_ring.append(bm.verts.new(mid))

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_out_pole, outer_rings[0][iu], outer_rings[0][iun])).material_index = mat_idx
        bm.faces.new((v_in_pole, inner_rings[0][iun], inner_rings[0][iu])).material_index = mat_idx

    for ir in range(len(outer_rings) - 1):
        oA, oB = outer_rings[ir], outer_rings[ir + 1]
        iA, iB = inner_rings[ir], inner_rings[ir + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((oA[iu], oB[iu], oB[iun], oA[iun])).material_index = mat_idx
            bm.faces.new((iA[iun], iB[iun], iB[iu], iA[iu])).material_index = mat_idx

    oL = outer_rings[-1]
    iL = inner_rings[-1]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((oL[iu], lip_ring[iu], lip_ring[iun], oL[iun])).material_index = mat_idx
        bm.faces.new((lip_ring[iu], iL[iu], iL[iun], lip_ring[iun])).material_index = mat_idx


# =============================================================================
# Shared Anatomical Anchors & Deformers
# =============================================================================

CILIA_INSET_ORIGIN = Vector((1.62, 0.90, 0.24))


def maxillary_pyramid_deform(side_sign: float):
    """Shapes maxillary sinus into an authentic inverted anatomical pyramid (flat orbital roof, tapered cheek apex)."""
    def _fn(p: Vector, theta: float = 0.0, phi: float = 0.0) -> Vector:
        x, y, z = p.x, p.y, p.z
        # Slightly flatten orbital roof (top) and gently pull lateral apex outward/upward
        if y > 0.0:
            y = y * 0.86
        # Taper lower lateral corner slightly inward to follow maxillary zygomatic buttress
        if y < -0.05:
            taper = 1.0 - 0.18 * smoothstep(-0.05, -0.34, y)
            x = x * taper
        # Pull medial wall slightly flatter toward nasal cavity
        if side_sign * x < 0:
            x = x * 0.92
        return Vector((x, y, z))
    return _fn


def frontal_wing_deform(side_sign: float):
    """Shapes frontal sinus into an authentic arched butterfly-wing sinus tucked above the medial brow."""
    def _fn(p: Vector, theta: float = 0.0, phi: float = 0.0) -> Vector:
        x, y, z = p.x, p.y, p.z
        # Flat medial wall beside intersinus septum; gently arched outer brow wing
        if side_sign * x < 0:
            x = x * 0.78
        # Slight upward arch laterally matching supraorbital ridge
        y = y + 0.03 * smoothstep(0.0, 0.22, side_sign * x)
        if y < -0.02:
            y = y * 0.80
        return Vector((x, y, z))
    return _fn


# =============================================================================
# 1. Craniofacial_Bone_Cutaway (Sculpted Craniofacial Coronal Block + Beveled Cavities)
# =============================================================================

def build_craniofacial_bone_cutaway(mat_bone):
    """
    Constructs a thick, anatomically contoured warm-ivory craniofacial coronal section:
    - Broad rounded frontal dome (+Y), sculpted zygomatic cheek wings (+/-X), tapered alveolar maxillary base (-Y)
    - Crisp anterior coronal cut plane at z = +0.18 across the ENTIRE width so every sinus sits recessed INSIDE solid bone!
    - Thick solid posterior cranial vault (z down to -0.82) with ZERO breakthrough holes from any angle.
    """
    bm = bmesh.new()

    # Build sculpted outer craniofacial block by lofting 28 coronal cross-section slices from z_back (-0.82) to z_front (+0.20)
    # Using a parametric craniofacial mask outline so cheeks, frontal dome, and palate arch look unmistakably anatomical!
    n_u = 56
    n_z = 18

    def cranio_outline_xy(ang: float) -> tuple[float, float]:
        # ang=0 -> +X (left cheek), ang=pi/2 -> +Y (frontal dome), ang=pi -> -X (right cheek), ang=3pi/2 -> -Y (palate base)
        ca, sa = math.cos(ang), math.sin(ang)
        # Base oval: rx=1.28, ry=1.18 centered at y=+0.12
        # Add zygomatic cheek prominence around ang ~ -12 deg / 192 deg (y ~ -0.15)
        cheek_boost = 0.16 * (abs(ca) ** 2.4) * math.exp(-((sa + 0.15) / 0.45) ** 2)
        # Broaden frontal dome gently for frontal sinuses
        brow_boost = 0.08 * math.exp(-((sa - 0.80) / 0.35) ** 2) * (1.0 - 0.3 * abs(ca))
        # Taper lower maxillary alveolar arch cleanly around bottom (sa < -0.45)
        jaw_narrow = 1.0 - 0.16 * smoothstep(-0.35, -1.0, sa) * (abs(ca) ** 1.4)
        rx = (1.28 + cheek_boost) * jaw_narrow
        ry = 1.16 + brow_boost
        x = rx * ca
        y = 0.12 + ry * sa
        return (x, y)

    rings = []
    # Front cap center (z = +0.20) & back dome center (z = -0.82)
    for iz in range(1, n_z):
        fz = iz / n_z  # 0 = back pole (-0.82), 1 = front coronal cut rim (+0.18)
        # Posterior 70% curves gracefully like a rounded skull dome; anterior 30% stays FULL WIDTH up to z=+0.18!
        if fz < 0.62:
            t_back = fz / 0.62
            scale_xy = math.sin(t_back * 0.5 * math.pi) ** 0.72
            z = lerp(-0.82, -0.14, t_back)
        else:
            t_front = (fz - 0.62) / 0.38
            # Slight organic bevel taper only in the last 8% right at z = +0.18
            scale_xy = 1.0 - 0.025 * smoothstep(0.75, 1.0, t_front)
            z = lerp(-0.14, 0.18, t_front)
        ring = []
        for iu in range(n_u):
            ang = (iu / n_u) * math.tau
            ox, oy = cranio_outline_xy(ang)
            ring.append(bm.verts.new(Vector((ox * scale_xy, 0.12 + (oy - 0.12) * scale_xy, z))))
        rings.append(ring)

    v_back = bm.verts.new(Vector((0.0, 0.12, -0.82)))
    v_front = bm.verts.new(Vector((0.0, 0.12, 0.19)))

    for iu in range(n_u):
        iun = (iu + 1) % n_u
        bm.faces.new((v_back, rings[0][iun], rings[0][iu])).material_index = 0
        bm.faces.new((rings[-1][iu], rings[-1][iun], v_front)).material_index = 0

    for ir in range(len(rings) - 1):
        rA, rB = rings[ir], rings[ir + 1]
        for iu in range(n_u):
            iun = (iu + 1) % n_u
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Craniofacial_Bone_Cutaway")
    bm.to_mesh(mesh)
    bm.free()

    bone_obj = bpy.data.objects.new("Craniofacial_Bone_Cutaway", mesh)
    bpy.context.collection.objects.link(bone_obj)

    # Step B: Carve anatomically positioned cavities cleanly INSIDE the solid coronal bone face (all cutters protrude past z=+0.18 to open cleanly!)
    # 1. Central Nasal Cavity Vault (stops safely at z = -0.50 so posterior bone at z = -0.82 remains thick & 100% solid!)
    nasal_vault = create_temp_shape_obj(
        "Cut_NasalVault", (0.0, -0.05, 0.04), rx=0.37, ry=0.63, rz=0.52, u=28, v=16
    )
    apply_boolean(bone_obj, nasal_vault, "DIFFERENCE")

    # Crisp flat-bottomed inferior nasal meatus above the thick hard palate bone shelf
    nasal_floor = create_temp_shape_obj(
        "Cut_NasalFloor", (0.0, -0.44, 0.04), rx=0.36, ry=0.22, rz=0.50, u=22, v=14
    )
    apply_boolean(bone_obj, nasal_floor, "DIFFERENCE")

    # Posterior nasopharynx recess (stops at z = -0.54, leaving >0.25 solid posterior bone wall!)
    nasopharynx = create_temp_shape_obj(
        "Cut_Nasopharynx", (0.0, -0.40, -0.34), rx=0.35, ry=0.26, rz=0.20, u=20, v=12
    )
    apply_boolean(bone_obj, nasopharynx, "DIFFERENCE")

    for sign, tag in ((-1.0, "R"), (1.0, "L")):
        # 2. Paired Frontal Sinuses (arched butterfly-wing pockets in frontal bone, cleanly recessed)
        f_sinus = create_temp_shape_obj(
            f"Cut_Frontal_{tag}",
            (sign * 0.28, 0.90, 0.14),
            rx=0.24,
            ry=0.19,
            rz=0.38,
            deform_fn=frontal_wing_deform(sign),
            u=22,
            v=14,
        )
        apply_boolean(bone_obj, f_sinus, "DIFFERENCE")

        # Frontal recess drainage channel connecting frontal sinus down toward ethmoid/OMC
        f_duct = create_temp_shape_obj(
            f"Cut_FrontalRecess_{tag}",
            (sign * 0.34, 0.65, 0.12),
            rx=0.068,
            ry=0.14,
            rz=0.30,
            rot_euler=(0.0, 0.0, sign * math.radians(16.0)),
            u=14,
            v=10,
        )
        apply_boolean(bone_obj, f_duct, "DIFFERENCE")

        # 3. Paired Ethmoid Air Cells (upper & lower smooth honeycomb cells)
        eth_upper = create_temp_shape_obj(
            f"Cut_EthUpper_{tag}", (sign * 0.45, 0.46, 0.12), rx=0.125, ry=0.105, rz=0.32, u=16, v=12
        )
        apply_boolean(bone_obj, eth_upper, "DIFFERENCE")
        eth_lower = create_temp_shape_obj(
            f"Cut_EthLower_{tag}", (sign * 0.47, 0.26, 0.12), rx=0.130, ry=0.105, rz=0.32, u=16, v=12
        )
        apply_boolean(bone_obj, eth_lower, "DIFFERENCE")

        # 4. Paired Maxillary Sinuses (pyramidal cheekbone cavities tucked comfortably inside zygomatic bone!)
        max_main = create_temp_shape_obj(
            f"Cut_Maxillary_{tag}",
            (sign * 0.82, -0.24, 0.12),
            rx=0.31,
            ry=0.35,
            rz=0.40,
            deform_fn=maxillary_pyramid_deform(sign),
            u=24,
            v=16,
        )
        apply_boolean(bone_obj, max_main, "DIFFERENCE")

        # High superomedial Ostiomeatal Complex (OMC) natural drainage ostium channel!
        omc_cut = create_temp_shape_obj(
            f"Cut_OMC_{tag}",
            (sign * 0.48, 0.04, 0.12),
            rx=0.155,
            ry=0.075,
            rz=0.28,
            rot_euler=(0.0, 0.0, sign * math.radians(14.0)),
            u=16,
            v=10,
        )
        apply_boolean(bone_obj, omc_cut, "DIFFERENCE")

        # 5. Subtle sculpted shallow Orbital Bowl concavity (upper-lateral above maxillary roof)
        orbit_cup = create_temp_shape_obj(
            f"Cut_Orbit_{tag}",
            (sign * 0.88, 0.44, 0.27),
            rx=0.25,
            ry=0.20,
            rz=0.22,
            u=18,
            v=12,
        )
        apply_boolean(bone_obj, orbit_cup, "DIFFERENCE")

    # Step C: Voxel Remesh + Smooth + Decimate + Validate -> 100% manifold, smooth organic beveled cut rims!
    bpy.context.view_layer.objects.active = bone_obj
    remesh = bone_obj.modifiers.new(name="BoneRemesh", type="REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.025
    remesh.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=remesh.name)

    smooth_mod = bone_obj.modifiers.new(name="BoneSmooth", type="SMOOTH")
    smooth_mod.factor = 0.68
    smooth_mod.iterations = 8
    bpy.ops.object.modifier_apply(modifier=smooth_mod.name)

    dec = bone_obj.modifiers.new(name="BoneDecimate", type="DECIMATE")
    dec.ratio = 0.40
    bpy.ops.object.modifier_apply(modifier=dec.name)

    # Clean up any degenerate faces from decimation so glTF export emits ZERO warnings!
    bm_clean = bmesh.new()
    bm_clean.from_mesh(bone_obj.data)
    bmesh.ops.remove_doubles(bm_clean, verts=bm_clean.verts, dist=0.0004)
    bmesh.ops.dissolve_degenerate(bm_clean, edges=bm_clean.edges, dist=0.0004)
    bmesh.ops.recalc_face_normals(bm_clean, faces=bm_clean.faces)
    bm_clean.to_mesh(bone_obj.data)
    bm_clean.free()
    bone_obj.data.validate(verbose=False)

    # Warm Anatomical Atlas ivory bone vertex colors:
    # - Anterior coronal cut face (+Z facing, z > 0.12): slightly warmer honeyed cancellous bone rim
    # - Orbital bowl recesses: softly shaded warm parchment
    # - Outer curved cortical bone: clean sunlit atlas ivory
    def bone_vcol(co: Vector, nrm: Vector, mi: int):
        is_cut_face = smoothstep(0.11, 0.17, co.z) * smoothstep(0.60, 0.90, nrm.z)
        diplo_grain = 0.026 * math.sin(co.x * 18.0 + co.y * 14.0) * math.cos(co.z * 16.0)
        if is_cut_face > 0.40:
            r = lerp(0.95, 0.89, is_cut_face) + diplo_grain
            g = lerp(0.91, 0.82, is_cut_face) + diplo_grain * 0.8
            b = lerp(0.84, 0.72, is_cut_face) + diplo_grain * 0.6
            return (r, g, b)
        depth_shade = lerp(0.86, 0.98, smoothstep(-0.78, 0.18, co.z))
        return (depth_shade + diplo_grain, depth_shade * 0.95 + diplo_grain, depth_shade * 0.87)

    apply_vertex_color_fn(bone_obj.data, bone_vcol)
    bone_obj.data.materials.append(mat_bone)
    smooth_mesh(bone_obj)
    return bone_obj


# =============================================================================
# 2. Sinus_Mucosa_Lining (Recessed Coral-Pink Sinus Lining & OMC Ostium Cuffs)
# =============================================================================

def build_sinus_mucosa_lining(mat_mucosa, mat_omc_cuff):
    bm = bmesh.new()

    for sign in (-1.0, 1.0):
        # 1. Maxillary Sinus Mucosal Shell (recessed cleanly at z_front=+0.145, well inside z=+0.18 bone plane!)
        add_recessed_sinus_lining(
            bm,
            center=Vector((sign * 0.82, -0.24, 0.0)),
            rx=0.270,
            ry=0.310,
            z_back=-0.24,
            z_front=0.145,
            wall_thick=0.024,
            u_steps=26,
            v_steps=12,
            mat_idx=0,
            xy_deform_fn=maxillary_pyramid_deform(sign),
        )

        # 2. Frontal Sinus Mucosal Pocket (arched wing, recessed flush inside frontal bone)
        add_recessed_sinus_lining(
            bm,
            center=Vector((sign * 0.28, 0.90, 0.0)),
            rx=0.200,
            ry=0.155,
            z_back=-0.20,
            z_front=0.145,
            wall_thick=0.020,
            u_steps=22,
            v_steps=10,
            mat_idx=0,
            xy_deform_fn=frontal_wing_deform(sign),
        )

        # 3. Ethmoid Air Cell Mucosal Pockets (upper & lower cells, neatly recessed)
        add_recessed_sinus_lining(
            bm,
            center=Vector((sign * 0.45, 0.46, 0.0)),
            rx=0.095,
            ry=0.080,
            z_back=-0.16,
            z_front=0.140,
            wall_thick=0.017,
            u_steps=18,
            v_steps=8,
            mat_idx=0,
        )
        add_recessed_sinus_lining(
            bm,
            center=Vector((sign * 0.47, 0.26, 0.0)),
            rx=0.100,
            ry=0.080,
            z_back=-0.16,
            z_front=0.140,
            wall_thick=0.017,
            u_steps=18,
            v_steps=8,
            mat_idx=0,
        )

        # 4. Ostiomeatal Complex (OMC) Natural Drainage Ostium Mucosal Cuffs (recessed at z ~ +0.04..+0.08)
        omc_pts = sample_curve([
            (sign * 0.60,  0.00,  0.02),
            (sign * 0.48,  0.05,  0.06),
            (sign * 0.35,  0.03,  0.03),
        ], steps=14)
        up_pts = [p + Vector((0.0,  0.042, 0.01)) for p in omc_pts]
        dn_pts = [p + Vector((0.0, -0.042, 0.01)) for p in omc_pts]
        add_tube_to_bmesh(bm, up_pts, [0.024] * len(up_pts), ring_steps=12, mat_idx=1)
        add_tube_to_bmesh(bm, dn_pts, [0.024] * len(dn_pts), ring_steps=12, mat_idx=1)

        # Frontal recess mucosal channel lining descending from frontal sinus to ethmoid/OMC
        fr_pts = sample_curve([
            (sign * 0.31, 0.74, 0.04),
            (sign * 0.34, 0.60, 0.04),
            (sign * 0.38, 0.48, 0.03),
        ], steps=10)
        add_tube_to_bmesh(bm, fr_pts, [0.020] * len(fr_pts), ring_steps=10, mat_idx=1)

    # 5. Nasal Cavity Floor Mucosal Pad resting cleanly over the hard palate bone shelf
    floor_pts = sample_curve([
        (-0.30, -0.58, -0.18),
        (-0.15, -0.60, -0.02),
        ( 0.00, -0.60,  0.00),
        ( 0.15, -0.60, -0.02),
        ( 0.30, -0.58, -0.18),
    ], steps=18)
    add_tube_to_bmesh(bm, floor_pts, [0.032] * len(floor_pts), ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Sinus_Mucosa_Lining")
    bm.to_mesh(mesh)
    bm.free()

    def muc_vcol(co, nrm, mi):
        if mi == 1:
            return (0.98, 0.84, 0.80)
        depth_v = lerp(0.84, 1.0, smoothstep(-0.24, 0.15, co.z))
        return (depth_v, depth_v * 0.88, depth_v * 0.85)

    apply_vertex_color_fn(mesh, muc_vcol)
    obj = bpy.data.objects.new("Sinus_Mucosa_Lining", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucosa)
    obj.data.materials.append(mat_omc_cuff)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Nasal_Turbinates_Triad (3D Scrolled Superior, Middle & Inferior Conchae)
# =============================================================================

def add_scrolled_turbinate(
    bm: bmesh.types.BMesh,
    side_sign: float,
    y_center: float,
    z_front: float,
    z_back: float,
    scroll_rx: float,
    scroll_ry: float,
    wall_x: float,
    mat_idx: int = 0,
):
    """
    Sculpted 3D hanging C-scrolled nasal concha anchored to the lateral nasal wall,
    curling gracefully medially and downward over its corresponding meatus.
    """
    n_z = 22
    n_prof = 20
    rings = []

    for iz in range(n_z + 1):
        fz = iz / n_z
        z = lerp(z_back, z_front, fz)
        bulge = (math.sin(clamp(fz, 0.02, 0.98) * math.pi) ** 0.34) * (0.86 + 0.24 * smoothstep(0.35, 0.85, fz))
        y_arch = y_center + 0.026 * math.sin(fz * math.pi)

        ring = []
        for ip in range(n_prof):
            ang = (ip / n_prof) * math.tau
            ca, sa = math.cos(ang), math.sin(ang)
            # Expressive hanging shell/scroll curve with smooth inferolateral meatus arch
            scroll_curl = 0.32 * math.sin(ang - 0.75) if sa < 0 else 0.0
            local_med = (0.5 + 0.5 * ca) * scroll_rx * bulge
            local_y = (sa + scroll_curl) * scroll_ry * bulge
            hang = -0.26 * local_med
            px = wall_x - side_sign * local_med
            py = y_arch + local_y + hang
            ring.append(bm.verts.new(Vector((px, py, z))))
        rings.append(ring)

    for iz in range(n_z):
        rA, rB = rings[iz], rings[iz + 1]
        for ip in range(n_prof):
            ipn = (ip + 1) % n_prof
            bm.faces.new((rA[ip], rA[ipn], rB[ipn], rB[ip])).material_index = mat_idx

    c_back = sum((v.co for v in rings[0]), Vector()) / n_prof + Vector((0.0, 0.0, -0.022))
    c_front = sum((v.co for v in rings[-1]), Vector()) / n_prof + Vector((0.0, 0.0, 0.024))
    vb = bm.verts.new(c_back)
    vf = bm.verts.new(c_front)
    for ip in range(n_prof):
        ipn = (ip + 1) % n_prof
        bm.faces.new((rings[0][ipn], rings[0][ip], vb)).material_index = mat_idx
        bm.faces.new((rings[-1][ip], rings[-1][ipn], vf)).material_index = mat_idx


def build_nasal_turbinates_triad(mat_turbinate):
    bm = bmesh.new()

    for sign in (-1.0, 1.0):
        # Superior Turbinate (compact upper scroll below olfactory cribriform roof)
        add_scrolled_turbinate(
            bm,
            side_sign=sign,
            y_center=0.38,
            z_front=0.02,
            z_back=-0.30,
            scroll_rx=0.145,
            scroll_ry=0.052,
            wall_x=sign * 0.33,
            mat_idx=0,
        )
        # Middle Turbinate (prominent hanging scroll shielding middle meatus & OMC ostium!)
        add_scrolled_turbinate(
            bm,
            side_sign=sign,
            y_center=0.10,
            z_front=0.10,
            z_back=-0.36,
            scroll_rx=0.210,
            scroll_ry=0.075,
            wall_x=sign * 0.34,
            mat_idx=0,
        )
        # Inferior Turbinate (plump vascular scroll above inferior meatus & nasal floor)
        add_scrolled_turbinate(
            bm,
            side_sign=sign,
            y_center=-0.26,
            z_front=0.13,
            z_back=-0.38,
            scroll_rx=0.228,
            scroll_ry=0.095,
            wall_x=sign * 0.35,
            mat_idx=0,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Nasal_Turbinates_Triad")
    bm.to_mesh(mesh)
    bm.free()

    def turb_vcol(co, nrm, mi):
        front_glow = lerp(0.84, 1.0, smoothstep(-0.38, 0.16, co.z))
        inf_rich = smoothstep(0.42, -0.34, co.y)
        return (front_glow, front_glow * lerp(0.92, 0.83, inf_rich), front_glow * lerp(0.89, 0.79, inf_rich))

    apply_vertex_color_fn(mesh, turb_vcol)
    obj = bpy.data.objects.new("Nasal_Turbinates_Triad", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_turbinate)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Sinus_Mucus_Pool (Recessed Fluid Meniscus inside Maxillary Floors & OMC)
# =============================================================================

def build_sinus_mucus_pool(mat_mucus):
    bm = bmesh.new()

    for sign in (-1.0, 1.0):
        # 1. Maxillary Sinus Dependent Mucus Pool (strictly recessed inside maxillary mucosal lining!)
        def pool_deform(p: Vector, theta: float, phi: float, s=sign) -> Vector:
            x, y, z = p.x, p.y, p.z
            if y > 0.0:
                radial_edge = clamp((x * x) / (0.20 * 0.20) + (z * z) / (0.16 * 0.16), 0.0, 1.0)
                meniscus = 0.022 * (radial_edge ** 1.4) - 0.010
                y = y * 0.22 + meniscus
            if z > 0.11:
                z = 0.11 + (z - 0.11) * 0.12
            return Vector((x, y, z))

        add_ellipsoid_to_bmesh(
            bm,
            center=Vector((sign * 0.81, -0.38, -0.04)),
            rx=0.200,
            ry=0.120,
            rz=0.145,
            u_steps=24,
            v_steps=14,
            mat_idx=0,
            deform_fn=pool_deform,
        )

        # 2. Viscous Mucus Plug inside the narrow Ostiomeatal Complex (OMC) ostium slit
        plug_pts = sample_curve([
            (sign * 0.58, 0.00, 0.04),
            (sign * 0.48, 0.05, 0.07),
            (sign * 0.38, 0.03, 0.05),
        ], steps=12)
        add_tube_to_bmesh(bm, plug_pts, [0.023 + 0.005 * math.sin(i / 12 * math.pi) for i in range(13)], ring_steps=12, mat_idx=0)

        # 3. Small dependent mucus crescent in lower frontal sinus (strictly recessed)
        add_ellipsoid_to_bmesh(
            bm,
            center=Vector((sign * 0.28, 0.81, -0.02)),
            rx=0.115,
            ry=0.042,
            rz=0.105,
            u_steps=16,
            v_steps=10,
            mat_idx=0,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Sinus_Mucus_Pool")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Sinus_Mucus_Pool", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucus)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Nasal_Vascular_Plexus (Kiesselbach Arterial Plexus + Turbinate Venous Plexus)
# =============================================================================

def build_nasal_vascular_plexus(mat_artery, mat_vein):
    bm = bmesh.new()

    for sign in (-1.0, 1.0):
        x_off = sign * 0.036
        # A. Kiesselbach Arterial Plexus (#B84A39) cleanly resting on anterior-inferior septum
        art_upper = sample_curve([
            (x_off,  0.30,  0.02),
            (x_off,  0.06,  0.07),
            (x_off, -0.18,  0.10),
            (x_off, -0.34,  0.11),
        ], steps=16)
        add_tube_to_bmesh(bm, art_upper, [lerp(0.010, 0.014, i / 16) for i in range(17)], ring_steps=10, mat_idx=0)

        art_post = sample_curve([
            (x_off, -0.26, -0.24),
            (x_off, -0.33, -0.06),
            (x_off, -0.35,  0.09),
            (x_off, -0.43,  0.12),
        ], steps=16)
        add_tube_to_bmesh(bm, art_post, [lerp(0.011, 0.013, i / 16) for i in range(17)], ring_steps=10, mat_idx=0)

        art_low = sample_curve([
            (x_off, -0.50,  0.06),
            (x_off, -0.41,  0.12),
            (x_off, -0.28,  0.11),
        ], steps=12)
        add_tube_to_bmesh(bm, art_low, [0.010] * 13, ring_steps=10, mat_idx=0)

        # B. Turbinate Venous Erectile Plexus (#3A6B7C) tracing the anterior-medial turbinate bellies
        inf_vein = sample_curve([
            (sign * 0.27, -0.22, -0.16),
            (sign * 0.19, -0.24, -0.02),
            (sign * 0.18, -0.31,  0.10),
            (sign * 0.24, -0.34,  0.13),
            (sign * 0.29, -0.28,  0.08),
        ], steps=20)
        add_tube_to_bmesh(bm, inf_vein, [0.015 + 0.003 * math.sin(i / 20 * math.pi) for i in range(21)], ring_steps=10, mat_idx=1)

        inf_vein2 = sample_curve([
            (sign * 0.23, -0.33, -0.12),
            (sign * 0.19, -0.36,  0.02),
            (sign * 0.23, -0.36,  0.11),
        ], steps=14)
        add_tube_to_bmesh(bm, inf_vein2, [0.012] * 15, ring_steps=10, mat_idx=1)

        mid_vein = sample_curve([
            (sign * 0.27,  0.12, -0.14),
            (sign * 0.21,  0.09,  0.01),
            (sign * 0.22,  0.05,  0.10),
            (sign * 0.28,  0.07,  0.09),
        ], steps=16)
        add_tube_to_bmesh(bm, mid_vein, [0.011] * 17, ring_steps=10, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Nasal_Vascular_Plexus")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Nasal_Vascular_Plexus", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Septum_Eustachian_Guide (Nasal Septum + Posterior Eustachian Tube Ostia)
# =============================================================================

def build_septum_eustachian_guide(mat_septum_mucosa, mat_septum_cartilage, mat_eustachian_cuff):
    bm = bmesh.new()

    # A. Midline Nasal Septum Plate (neatly recessed inside the z=+0.18 cutaway plane)
    n_y = 22
    n_z = 16
    half_t = 0.024

    left_grid = []
    right_grid = []
    for iy in range(n_y + 1):
        fy = iy / n_y
        y = lerp(-0.57, 0.54, fy)
        z_back = -0.38 + 0.06 * ((fy - 0.5) ** 2)
        z_front = 0.13 - 0.12 * math.exp(-((fy - 0.62) / 0.22) ** 2)
        row_l = []
        row_r = []
        for iz in range(n_z + 1):
            fz = iz / n_z
            z = lerp(z_back, z_front, fz)
            edge_t = half_t * (0.65 + 0.35 * math.sin(fz * math.pi) * math.sin(fy * math.pi))
            row_l.append(bm.verts.new(Vector((-edge_t, y, z))))
            row_r.append(bm.verts.new(Vector((+edge_t, y, z))))
        left_grid.append(row_l)
        right_grid.append(row_r)

    for iy in range(n_y):
        for iz in range(n_z):
            bm.faces.new((left_grid[iy][iz], left_grid[iy][iz + 1], left_grid[iy + 1][iz + 1], left_grid[iy + 1][iz])).material_index = 0
            bm.faces.new((right_grid[iy][iz + 1], right_grid[iy][iz], right_grid[iy + 1][iz], right_grid[iy + 1][iz + 1])).material_index = 0

    for iy in range(n_y):
        bm.faces.new((left_grid[iy + 1][0], right_grid[iy + 1][0], right_grid[iy][0], left_grid[iy][0])).material_index = 1
        bm.faces.new((left_grid[iy][-1], right_grid[iy][-1], right_grid[iy + 1][-1], left_grid[iy + 1][-1])).material_index = 1
    for iz in range(n_z):
        bm.faces.new((left_grid[0][iz + 1], left_grid[0][iz], right_grid[0][iz], right_grid[0][iz + 1])).material_index = 1
        bm.faces.new((left_grid[-1][iz], left_grid[-1][iz + 1], right_grid[-1][iz + 1], right_grid[-1][iz])).material_index = 1

    # B. Nasopharyngeal Eustachian Tube Openings (Torus Tubarius & short auditory funnel inside nasopharynx)
    for sign in (-1.0, 1.0):
        torus_pts = []
        for k in range(17):
            ang = lerp(-0.35 * math.pi, 1.35 * math.pi, k / 16)
            tx = sign * (0.20 + 0.048 * math.cos(ang))
            ty = -0.44 + 0.056 * math.sin(ang)
            tz = -0.42 + 0.020 * math.sin(ang)
            torus_pts.append(Vector((tx, ty, tz)))
        add_tube_to_bmesh(bm, torus_pts, [0.021] * len(torus_pts), ring_steps=12, mat_idx=2)

        et_tube = sample_curve([
            (sign * 0.20, -0.44, -0.43),
            (sign * 0.27, -0.41, -0.48),
            (sign * 0.34, -0.38, -0.52),
        ], steps=10)
        add_tube_to_bmesh(bm, et_tube, [lerp(0.026, 0.018, i / 10) for i in range(11)], ring_steps=10, mat_idx=2)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Septum_Eustachian_Guide")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Septum_Eustachian_Guide", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_septum_mucosa)
    obj.data.materials.append(mat_septum_cartilage)
    obj.data.materials.append(mat_eustachian_cuff)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Cilia_Mucus_Inset (Upper-Right Brass Atlas Magnifier: 3D Cilia & Dual Blanket)
# =============================================================================

def build_cilia_mucus_inset(
    mat_brass_ring,
    mat_back_glass,
    mat_epith_cell,
    mat_goblet_cell,
    mat_nucleus,
    mat_cilia,
    mat_sol_layer,
    mat_gel_layer,
    mat_pollen_bead,
):
    bm = bmesh.new()

    # 1. Beveled Brass Atlas Magnifier Ring (R=0.38, r=0.032)
    u_steps = 44
    v_steps = 16
    R_ring = 0.38
    r_ring = 0.032
    torus_rings = []
    for iu in range(u_steps):
        u = (iu / u_steps) * math.tau
        cu, su = math.cos(u), math.sin(u)
        ring = []
        for iv in range(v_steps):
            v = (iv / v_steps) * math.tau
            cv, sv = math.cos(v), math.sin(v)
            p = Vector(((R_ring + r_ring * cv) * cu, (R_ring + r_ring * cv) * su, r_ring * sv * 1.15))
            ring.append(bm.verts.new(p))
        torus_rings.append(ring)
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        rA, rB = torus_rings[iu], torus_rings[iun]
        for iv in range(v_steps):
            ivn = (iv + 1) % v_steps
            bm.faces.new((rA[iv], rB[iv], rB[ivn], rA[ivn])).material_index = 0

    # Brass magnifier callout stem cleanly arching slightly forward (+Z) over the bone cut rim to the right ethmoid mucosa!
    # World target: (+0.56, +0.46, +0.16) -> local offset from CILIA_INSET_ORIGIN (1.62, 0.90, 0.24) = (-1.06, -0.44, -0.08)
    ptr_pts = sample_curve([
        (-0.36, -0.15,  0.00),
        (-0.70, -0.29,  0.02),
        (-1.02, -0.43, -0.04),
    ], steps=14)
    add_tube_to_bmesh(bm, ptr_pts, [lerp(0.015, 0.009, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)
    # Small neat brass anchor ringlet cleanly seated at tip above ethmoid rim
    add_ellipsoid_to_bmesh(bm, Vector((-1.02, -0.43, -0.04)), 0.020, 0.020, 0.020, u_steps=12, v_steps=8, mat_idx=0)

    # 2. Warm Porcelain Backing Disc
    add_ellipsoid_to_bmesh(
        bm,
        Vector((0.0, 0.0, -0.042)),
        rx=0.355,
        ry=0.355,
        rz=0.016,
        u_steps=32,
        v_steps=8,
        mat_idx=1,
    )

    # 3. Sculpted 3D Columnar Respiratory Epithelial Cells & Goblet Cells
    cell_xs = [-0.24, -0.16, -0.08, 0.00, 0.08, 0.16, 0.24]
    for idx, cx in enumerate(cell_xs):
        cy_base = -0.155 + 0.025 * (1.0 - (cx / 0.28) ** 2)
        is_goblet = idx in (1, 5)
        add_ellipsoid_to_bmesh(
            bm,
            Vector((cx, cy_base, 0.018)),
            rx=0.042,
            ry=0.082 if not is_goblet else 0.086,
            rz=0.046,
            u_steps=14,
            v_steps=10,
            mat_idx=3 if is_goblet else 2,
        )
        add_ellipsoid_to_bmesh(
            bm,
            Vector((cx, cy_base - 0.018, 0.052)),
            rx=0.018,
            ry=0.028,
            rz=0.016,
            u_steps=10,
            v_steps=8,
            mat_idx=4,
        )

    # 4. Sculpted 3D Beating Respiratory Cilia Array (metachronal wave sweeping rightward)
    for row in range(2):
        z_row = 0.005 + row * 0.036
        for k in range(16):
            fk = k / 15.0
            cx = lerp(-0.26, 0.26, fk)
            if abs(cx + 0.16) < 0.022 or abs(cx - 0.16) < 0.022:
                continue
            y0 = -0.072 + 0.020 * (1.0 - (cx / 0.28) ** 2)
            wave_bend = 0.048 + 0.022 * math.sin(fk * 2.4 * math.pi + row * 0.7)
            cilia_pts = sample_curve([
                (cx, y0, z_row),
                (cx + wave_bend * 0.35, y0 + 0.058, z_row + 0.006),
                (cx + wave_bend, y0 + 0.118, z_row + 0.004),
            ], steps=8)
            add_tube_to_bmesh(
                bm,
                cilia_pts,
                [lerp(0.0072, 0.0042, i / 8) for i in range(9)],
                ring_steps=8,
                mat_idx=5,
            )

    # 5. Watery Periciliary Sol Layer
    sol_pts = sample_curve([
        (-0.28, -0.025, 0.024),
        (-0.10, -0.008, 0.026),
        ( 0.10, -0.008, 0.026),
        ( 0.28, -0.025, 0.024),
    ], steps=18)
    add_tube_to_bmesh(bm, sol_pts, [0.044] * len(sol_pts), ring_steps=14, mat_idx=6)

    # 6. Upper Viscous Mucus Gel Blanket riding on cilia tips
    gel_pts = sample_curve([
        (-0.29,  0.078, 0.034),
        (-0.14,  0.102, 0.038),
        ( 0.02,  0.094, 0.038),
        ( 0.16,  0.112, 0.036),
        ( 0.29,  0.088, 0.032),
    ], steps=22)
    add_tube_to_bmesh(bm, gel_pts, [0.036 + 0.007 * math.sin(i / 22 * math.tau) for i in range(23)], ring_steps=14, mat_idx=7)

    # 7. Trapped Pollen / Dust Micro-Particles
    pollen_coords = [
        (-0.19, 0.128, 0.060, 0.022),
        (-0.04, 0.132, 0.064, 0.026),
        ( 0.11, 0.146, 0.060, 0.021),
        ( 0.21, 0.128, 0.056, 0.018),
    ]
    for px, py, pz, pr in pollen_coords:
        add_ellipsoid_to_bmesh(bm, Vector((px, py, pz)), pr, pr * 0.92, pr * 0.88, u_steps=10, v_steps=8, mat_idx=8)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Cilia_Mucus_Inset")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Cilia_Mucus_Inset", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = CILIA_INSET_ORIGIN
    obj.data.materials.append(mat_brass_ring)
    obj.data.materials.append(mat_back_glass)
    obj.data.materials.append(mat_epith_cell)
    obj.data.materials.append(mat_goblet_cell)
    obj.data.materials.append(mat_nucleus)
    obj.data.materials.append(mat_cilia)
    obj.data.materials.append(mat_sol_layer)
    obj.data.materials.append(mat_gel_layer)
    obj.data.materials.append(mat_pollen_bead)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Build & 4-View Headless Studio Renderer
# =============================================================================

def build_sinus(
    output_path: str,
    preview_front: str | None = None,
    preview_oblique: str | None = None,
    preview_side: str | None = None,
    preview_back_top: str | None = None,
):
    clear_scene()

    # Style A Anatomical Atlas low-saturation organic PBR palette (#F6F5F0-friendly warm bone!)
    mat_bone = make_material(
        "Craniofacial_Bone_Ivory",
        hex_rgb("#D8C9AE"),
        roughness=0.48,
        coat=0.10,
        use_vertex_color=True,
    )
    mat_mucosa = make_material(
        "Sinus_Mucosa_Coral",
        hex_rgb("#D9897C"),
        roughness=0.38,
        coat=0.30,
        use_vertex_color=True,
    )
    mat_omc_cuff = make_material(
        "OMC_Ostium_Mucosa",
        hex_rgb("#CE7266"),
        roughness=0.34,
        emission=hex_rgb("#A64C40"),
        emission_strength=0.05,
        coat=0.34,
        use_vertex_color=True,
    )
    mat_turbinate = make_material(
        "Turbinate_Concha_Rose",
        hex_rgb("#CA7267"),
        roughness=0.34,
        coat=0.36,
        use_vertex_color=True,
    )
    mat_mucus = make_material(
        "Sinus_Mucus_AmberFluid",
        hex_rgb("#D8B86B"),
        roughness=0.18,
        alpha=0.78,
        emission=hex_rgb("#B88B2E"),
        emission_strength=0.08,
        coat=0.56,
    )
    mat_artery = make_material(
        "Kiesselbach_Artery",
        hex_rgb("#B84A39"),
        roughness=0.30,
        emission=hex_rgb("#96382A"),
        emission_strength=0.06,
        coat=0.38,
    )
    mat_vein = make_material(
        "Turbinate_Venous_Plexus",
        hex_rgb("#3A6B7C"),
        roughness=0.32,
        emission=hex_rgb("#2C5462"),
        emission_strength=0.05,
        coat=0.34,
    )
    mat_septum_mucosa = make_material(
        "Septum_Mucosa_Pink",
        hex_rgb("#DF9F94"),
        roughness=0.40,
        coat=0.24,
    )
    mat_septum_cartilage = make_material(
        "Septum_Cartilage_Rim",
        hex_rgb("#DFD3BC"),
        roughness=0.38,
        coat=0.18,
    )
    mat_eustachian_cuff = make_material(
        "Eustachian_Torus_Coral",
        hex_rgb("#C98974"),
        roughness=0.36,
        emission=hex_rgb("#9E644E"),
        emission_strength=0.05,
        coat=0.28,
    )

    mat_brass_ring = make_material("Cilia_Atlas_BrassRing", hex_rgb("#B88220"), roughness=0.28, metallic=0.42, coat=0.30)
    mat_back_glass = make_material("Cilia_Inset_Backdrop", hex_rgb("#F4EFE3"), roughness=0.22, alpha=0.88, coat=0.32)
    mat_epith_cell = make_material("Respiratory_Epithelium", hex_rgb("#DF9A8C"), roughness=0.36, coat=0.26)
    mat_goblet_cell = make_material("Mucus_Goblet_Cell", hex_rgb("#88B9C2"), roughness=0.26, coat=0.40)
    mat_nucleus = make_material("Epithelial_Nucleus", hex_rgb("#6F475B"), roughness=0.32, coat=0.28)
    mat_cilia = make_material(
        "Beating_Cilia_PineGold",
        hex_rgb("#487A6D"),
        roughness=0.30,
        emission=hex_rgb("#2D594E"),
        emission_strength=0.10,
        coat=0.34,
    )
    mat_sol_layer = make_material("Periciliary_Sol_Aqua", hex_rgb("#8EC0C8"), roughness=0.18, alpha=0.52, coat=0.45)
    mat_gel_layer = make_material(
        "Mucus_Gel_Blanket",
        hex_rgb("#D6B15E"),
        roughness=0.22,
        alpha=0.76,
        emission=hex_rgb("#B88220"),
        emission_strength=0.08,
        coat=0.48,
    )
    mat_pollen_bead = make_material("Trapped_Pollen_Particle", hex_rgb("#B84A39"), roughness=0.34, coat=0.30)

    build_craniofacial_bone_cutaway(mat_bone)
    build_nasal_turbinates_triad(mat_turbinate)
    build_sinus_mucosa_lining(mat_mucosa, mat_omc_cuff)
    build_sinus_mucus_pool(mat_mucus)
    build_nasal_vascular_plexus(mat_artery, mat_vein)
    build_septum_eustachian_guide(mat_septum_mucosa, mat_septum_cartilage, mat_eustachian_cuff)
    build_cilia_mucus_inset(
        mat_brass_ring,
        mat_back_glass,
        mat_epith_cell,
        mat_goblet_cell,
        mat_nucleus,
        mat_cilia,
        mat_sol_layer,
        mat_gel_layer,
        mat_pollen_bead,
    )

    bpy.context.view_layer.update()

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Sinus Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Sinus BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Sinus GLB -> {abs_out} ({size_kb:.1f} KB)")

    if any((preview_front, preview_oblique, preview_side, preview_back_top)):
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
    scene.render.resolution_y = 760
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.72

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    cam_target = Vector((0.22, 0.14, 0.02))
    add_area_light("KeyLight",   ( 3.8,  3.2,  5.6), cam_target, 240.0, 4.2, "#FFF7EC")
    add_area_light("FillLight",  (-4.4,  0.4,  4.8), cam_target, 145.0, 5.2, "#E8F2F6")
    add_area_light("RimLight",   ( 0.2,  3.8, -5.0), cam_target, 195.0, 4.6, "#FCECD8")
    add_area_light("BottomFill", ( 0.0, -3.5,  3.5), cam_target,  75.0, 4.5, "#FFF9F0")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.14

    views = [
        ("Front",   preview_front,    Vector(( 0.22, 0.14,  6.10)), cam_target),
        ("Oblique", preview_oblique,  Vector(( 3.45, 0.72,  4.80)), cam_target),
        ("Side",    preview_side,     Vector(( 6.20, 0.16,  0.04)), Vector((0.08, 0.12, -0.14))),
        ("BackTop", preview_back_top, Vector((-2.40, 3.55, -4.65)), Vector((0.12, 0.10, -0.14))),
    ]
    for label, path, pos, tgt in views:
        if not path:
            continue
        abs_p = os.path.abspath(path)
        os.makedirs(os.path.dirname(abs_p), exist_ok=True)
        cam_obj.matrix_world = look_at_y_up(pos, tgt)
        scene.render.filepath = abs_p
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Sinus {label} Preview -> {abs_p}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "sinus.glb")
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
                prev_front = os.path.abspath(extra[i + 1])
                i += 2
            elif extra[i] == "--preview-oblique" and i + 1 < len(extra):
                prev_oblique = os.path.abspath(extra[i + 1])
                i += 2
            elif extra[i] == "--preview-side" and i + 1 < len(extra):
                prev_side = os.path.abspath(extra[i + 1])
                i += 2
            elif extra[i] == "--preview-back-top" and i + 1 < len(extra):
                prev_back_top = os.path.abspath(extra[i + 1])
                i += 2
            else:
                out = os.path.abspath(extra[i])
                i += 1
    build_sinus(
        out,
        preview_front=prev_front,
        preview_oblique=prev_oblique,
        preview_side=prev_side,
        preview_back_top=prev_back_top,
    )
