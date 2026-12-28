"""
NH MNK - Procedural 3D Thyroid Gland, Magnified Follicle Colloid & HPT Pituitary Feedback Axis (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Laryngeal thyroid cartilage & superior Hypothalamus-Pituitary HPT command hub
  - -Y = Inferior (Down): Tracheal C-shaped hyaline cartilage rings descending into thorax
  - -X = Viewer's LEFT (Anatomical Right Lobe): Intact sculpted reddish-brown thyroid lobe + arterial/venous arcade
  - +X = Viewer's RIGHT (Anatomical Left Lobe): Beveled anterior cutaway revealing magnified follicular epithelium & amber colloid
  - +Z = Anterior (Front): Open cutaway facing the camera

Exact 7 Named Meshes:
  1. Trachea_Larynx_Framework   (origin [0, 0, 0])          - Laryngeal thyroid/cricoid cartilage + 8 sculpted tracheal rings
  2. Thyroid_Gland_Butterfly    (origin [0, -0.18, 0.28])   - Sculpted butterfly gland: intact left-side lobe + beveled cutaway right-side lobe + isthmus
  3. Thyroid_Vascular_Bed       (origin [0, 0, 0])          - Superior/inferior thyroid arteries (#B84A39) & venous plexus (#3A6B7C) with clean clearance
  4. Follicle_Epithelium_Ring   (origin [0.84, -0.16, 0.56])- Magnified cutaway follicle (18 sculpted cuboidal cells + nuclei) + 6 satellite follicles
  5. Follicle_Colloid_Core      (origin [0.84, -0.16, 0.56])- Translucent amber-gold thyroglobulin colloid filling main & satellite lumens
  6. Pituitary_Hypothalamus_Hub (origin [0.0, 1.56, 0.10])  - Hypothalamic eminence, infundibular stalk, anterior/posterior pituitary & subtle frame ring
  7. Feedback_Axis_Conduits     (origin [0, 0, 0])          - Delicate translucent glass-like HPT guide arcs (TSH descending -X, T3/T4 negative feedback +X)

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Pituitary Hub Center:       [ 0.00,  1.56,  0.10]
  - Thyroid Isthmus Center:     [ 0.00, -0.22,  0.54]
  - Intact Lobe (-X) Center:    [-0.84, -0.12,  0.26]
  - Magnified Follicle (+X):    [ 0.84, -0.16,  0.56]
  - TSH Descending Curve (-X):  [(-0.18, 1.44, 0.16), (-0.98, 1.05, 0.28), (-1.28, 0.42, 0.36), (-0.96, -0.06, 0.44)]
  - T3/T4 Feedback Curve (+X):  [( 0.96, 0.14, 0.56), ( 1.32, 0.62, 0.40), ( 1.02, 1.18, 0.26), ( 0.20, 1.46, 0.16)]
  - Systemic T3/T4 Outflow:     [( 0.84,-0.42, 0.56), ( 1.24,-0.88, 0.48), ( 1.42,-1.32, 0.36)]

5-Step Camera Presets (Three.js):
  - Step 01 (Butterfly & Follicle Factory): pos ( 1.20, -0.05, 4.90), target ( 0.32, -0.14, 0.28)
  - Step 02 (T3/T4 Metabolic Throttle):     pos ( 1.85, -0.28, 3.30), target ( 0.78, -0.18, 0.52)
  - Step 03 (Pituitary TSH Negative Loop):  pos (-0.35,  0.65, 5.55), target ( 0.00,  0.55, 0.18)
  - Step 04 (Storm & Lab Panel Crisis):     pos ( 0.85,  0.32, 5.45), target ( 0.08,  0.26, 0.20)
  - Step 05 (Global Synthesis Overview):    pos ( 0.30,  0.28, 6.20), target ( 0.00,  0.22, 0.16)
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
    u_steps: int = 24,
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

    # Top cap
    r0 = rings[0]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_top, r0[iun], r0[iu])).material_index = mat_idx

    # Middle quads
    for ir in range(len(rings) - 1):
        rA, rB = rings[ir], rings[ir + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = mat_idx

    # Bottom cap
    rL = rings[-1]
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((rL[iu], rL[iun], v_bot)).material_index = mat_idx


# =============================================================================
# Shared Constants
# =============================================================================

GLAND_ORIGIN = Vector((0.0, -0.18, 0.28))
FOLLICLE_ORIGIN = Vector((0.84, -0.16, 0.56))
PITUITARY_ORIGIN = Vector((0.0, 1.56, 0.10))


# =============================================================================
# 1. Trachea_Larynx_Framework (Thyroid Cartilage + Cricoid + 8 Sculpted C-Rings)
# =============================================================================

def build_trachea_larynx_framework(mat_cartilage, mat_ligament, mat_lumen):
    bm = bmesh.new()

    # --- A. Tracheal inner fibrous tube & annular ligaments (y from -1.42 to +0.58) ---
    y_bot, y_top = -1.42, 0.56
    ny = 56
    nt = 44
    outer_rings = []
    inner_rings = []
    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(y_bot, y_top, fy)
        # Subtle anatomical taper & gentle C-ring rib modulation
        r_base = 0.405 + 0.015 * smoothstep(0.5, 1.0, fy)
        # 8 distinct C-shaped cartilage rings below y = 0.34
        ring_wave = 0.0
        if y < 0.34:
            phase = ((y - y_bot) / 0.205) * math.tau
            ring_wave = max(0.0, math.sin(phase)) ** 1.35 * 0.048
        # Cricoid cartilage prominent anterior-posterior signet ring around y = 0.42
        cricoid = 0.072 * math.exp(-((y - 0.42) / 0.085) ** 2)

        o_ring = []
        i_ring = []
        for it in range(nt):
            ang = (it / nt) * math.tau
            # Front is +Z (sin(ang) = +1 when ang = pi/2), Back is -Z (flattened trachealis muscle!)
            cx = math.cos(ang)
            sz = math.sin(ang)
            # Flatten posterior membranous wall (sz < -0.35)
            post_flat = smoothstep(-0.25, -0.92, sz)
            c_ring_mask = 1.0 - 0.88 * post_flat
            rx = r_base + (ring_wave * c_ring_mask + cricoid * (1.0 - 0.35 * post_flat))
            rz = r_base * (1.0 - 0.20 * post_flat) + (ring_wave * c_ring_mask + cricoid)
            o_ring.append(bm.verts.new(Vector((rx * cx, y, rz * sz - 0.06))))
            ri = r_base - 0.075
            i_ring.append(bm.verts.new(Vector((ri * cx, y, ri * (1.0 - 0.18 * post_flat) * sz - 0.06))))
        outer_rings.append((y, ring_wave + cricoid, o_ring))
        inner_rings.append(i_ring)

    for iy in range(ny):
        yA, rwA, rA = outer_rings[iy]
        yB, rwB, rB = outer_rings[iy + 1]
        is_cart = (0.5 * (rwA + rwB)) > 0.022
        for it in range(nt):
            itn = (it + 1) % nt
            ang = ((it + 0.5) / nt) * math.tau
            post_wall = math.sin(ang) < -0.58
            mi = 0 if (is_cart and not post_wall) else 1
            bm.faces.new((rA[it], rA[itn], rB[itn], rB[it])).material_index = mi

    for iy in range(ny):
        rA, rB = inner_rings[iy], inner_rings[iy + 1]
        for it in range(nt):
            itn = (it + 1) % nt
            bm.faces.new((rA[itn], rA[it], rB[it], rB[itn])).material_index = 2

    # Smooth beveled top & bottom caps connecting outer & inner walls
    for end_idx, flip in ((0, True), (ny, False)):
        ro = outer_rings[end_idx][2]
        ri = inner_rings[end_idx]
        for it in range(nt):
            itn = (it + 1) % nt
            if flip:
                bm.faces.new((ro[itn], ro[it], ri[it], ri[itn])).material_index = 1
            else:
                bm.faces.new((ro[it], ro[itn], ri[itn], ri[it])).material_index = 1

    # --- B. Thyroid Cartilage (Shield-shaped Adam's apple lamina above y = 0.54..1.04) ---
    tc_ny = 20
    tc_nu = 36
    tc_out = []
    tc_in = []
    for iy in range(tc_ny + 1):
        fy = iy / tc_ny
        y_base = lerp(0.55, 1.00, fy)
        row_o = []
        row_i = []
        for iu in range(tc_nu + 1):
            fu = iu / tc_nu
            # Angle wrapping anteriorly around front (+Z) from left-posterior (-120 deg) to right-posterior (+120 deg)
            ang = lerp(-0.68 * math.pi, 0.68 * math.pi, fu)
            # Superior thyroid notch right at anterior midline (ang ~ 0)
            mid_notch = math.exp(-(ang / 0.24) ** 2)
            # Prominent laryngeal prominence (Adam's apple) crest at front-upper midline
            prow = 0.135 * math.exp(-(ang / 0.42) ** 2) * smoothstep(0.15, 0.85, fy)
            y_cur = y_base - 0.105 * mid_notch * smoothstep(0.45, 1.0, fy)
            # Flare slightly outward toward upper wings
            rad = 0.485 + 0.085 * fy + prow
            x = rad * math.sin(ang)
            z = rad * math.cos(ang) * 0.90 - 0.02
            thick = 0.068 * (0.85 + 0.30 * math.sin(fy * math.pi))
            nx = math.sin(ang)
            nz = math.cos(ang)
            row_o.append(bm.verts.new(Vector((x, y_cur, z))))
            row_i.append(bm.verts.new(Vector((x - nx * thick, y_cur, z - nz * thick))))
        tc_out.append(row_o)
        tc_in.append(row_i)

    for iy in range(tc_ny):
        for iu in range(tc_nu):
            bm.faces.new((tc_out[iy][iu], tc_out[iy][iu + 1], tc_out[iy + 1][iu + 1], tc_out[iy + 1][iu])).material_index = 0
            bm.faces.new((tc_in[iy][iu + 1], tc_in[iy][iu], tc_in[iy + 1][iu], tc_in[iy + 1][iu + 1])).material_index = 0
    # Close all 4 borders of thyroid cartilage lamina cleanly
    for iu in range(tc_nu):
        bm.faces.new((tc_out[0][iu + 1], tc_out[0][iu], tc_in[0][iu], tc_in[0][iu + 1])).material_index = 0
        bm.faces.new((tc_out[-1][iu], tc_out[-1][iu + 1], tc_in[-1][iu + 1], tc_in[-1][iu])).material_index = 0
    for iy in range(tc_ny):
        bm.faces.new((tc_out[iy][0], tc_out[iy + 1][0], tc_in[iy + 1][0], tc_in[iy][0])).material_index = 0
        bm.faces.new((tc_out[iy][-1], tc_in[iy][-1], tc_in[iy + 1][-1], tc_out[iy + 1][-1])).material_index = 0

    # --- C. Hyoid Bone Subtle Arch (y ~ 1.12, giving authentic upper neck framing) ---
    hyoid_pts = []
    for i in range(25):
        ang = lerp(-0.62 * math.pi, 0.62 * math.pi, i / 24)
        hyoid_pts.append(Vector((0.56 * math.sin(ang), 1.12 + 0.04 * (1.0 - math.cos(ang)), 0.44 * math.cos(ang) - 0.04)))
    hyoid_r = [0.036 + 0.014 * math.cos(lerp(-0.62 * math.pi, 0.62 * math.pi, i / 24)) for i in range(25)]
    add_tube_to_bmesh(bm, hyoid_pts, hyoid_r, ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Trachea_Larynx_Framework")
    bm.to_mesh(mesh)
    bm.free()

    def trachea_vcol(co, nrm, mi):
        if mi == 0:
            v = lerp(0.90, 1.00, smoothstep(-1.4, 1.1, co.y))
            return (v, v * 0.99, v * 0.97)
        elif mi == 1:
            return (0.93, 0.90, 0.86)
        else:
            return (0.68, 0.62, 0.60)

    apply_vertex_color_fn(mesh, trachea_vcol)
    obj = bpy.data.objects.new("Trachea_Larynx_Framework", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cartilage)
    obj.data.materials.append(mat_ligament)
    obj.data.materials.append(mat_lumen)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Thyroid_Gland_Butterfly (Intact -X Lobe + Isthmus + Cutaway +X Lobe)
# =============================================================================

def eval_lobe_point(side: int, theta: float, phi: float) -> Vector:
    """
    Parametric anatomical thyroid lobe wrapping snugly around the anterior-lateral trachea:
      - Tapered conical superior pole rising up alongside thyroid cartilage
      - Plump rounded inferior pole resting beside 4th-5th tracheal ring
      - Organic lobular surface relief
    side = -1 (Viewer's Left / Intact), +1 (Viewer's Right / Cutaway)
    """
    # phi in [0, pi]: 0 = superior pole, pi = inferior pole
    sp = math.sin(phi)
    cp = math.cos(phi)

    # Vertical height spans ~1.46 units, slightly curved medially at bottom
    y = 0.72 * cp - 0.14
    # Superior pole tapers cleanly; inferior pole is fuller and plumper
    taper = lerp(0.58, 1.14, smoothstep(0.05, 0.72, phi / math.pi))
    rx = 0.46 * taper
    rz = 0.44 * taper

    # Subtle natural lobulation bumps (avoiding flat plastic look)
    lobule = (
        0.022 * math.sin(theta * 5.0 + phi * 4.0)
        + 0.015 * math.cos(theta * 7.0 - phi * 6.0)
    ) * (sp ** 1.2)

    lx = (rx + lobule) * sp * math.cos(theta)
    lz = (rz + lobule) * sp * math.sin(theta)

    # Center hugs trachea laterally at |x| ~ 0.78, curving posteriorly as |x| grows
    cx = side * (0.76 - 0.10 * cp * cp + 0.06 * smoothstep(0.6, 1.0, phi / math.pi))
    cz = 0.24 - 0.12 * (1.0 - abs(cp))

    # Gentle medial concavity facing trachea (so gland wraps around trachea with zero clipping!)
    medial_side = -side * math.cos(theta)
    concav = max(0.0, medial_side) * 0.11 * sp
    x = cx + lx + side * concav
    z = cz + lz
    return Vector((x, y, z))


def build_thyroid_gland_butterfly(mat_gland_outer, mat_gland_cut, mat_capsule_rim):
    bm = bmesh.new()

    # --- A. Viewer's LEFT Lobe (-X): Complete Intact Sculpted Lobe ---
    u_steps = 44
    v_steps = 30
    rings = []
    v_top = bm.verts.new(eval_lobe_point(-1, 0.0, 0.0) - GLAND_ORIGIN)
    v_bot = bm.verts.new(eval_lobe_point(-1, 0.0, math.pi) - GLAND_ORIGIN)
    for iv in range(1, v_steps):
        phi = (iv / v_steps) * math.pi
        ring = []
        for iu in range(u_steps):
            theta = (iu / u_steps) * math.tau
            p = eval_lobe_point(-1, theta, phi) - GLAND_ORIGIN
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_top, rings[0][iun], rings[0][iu])).material_index = 0
        bm.faces.new((rings[-1][iu], rings[-1][iun], v_bot)).material_index = 0
    for ir in range(len(rings) - 1):
        rA, rB = rings[ir], rings[ir + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = 0

    # --- B. Thyroid Isthmus (Smoothly bridging -X and +X lobes across anterior trachea) ---
    isth_nu = 24
    isth_nv = 22
    isth_rings = []
    for iu in range(isth_nu + 1):
        fu = iu / isth_nu
        ang = lerp(-0.46 * math.pi, 0.46 * math.pi, fu)
        # Bridge hugs anterior trachea cleanly at r ~ 0.50 (trachea outer is ~0.45)
        cx = 0.56 * math.sin(ang)
        cz = 0.50 * math.cos(ang) - 0.01
        # Slightly pinched in center, flares smoothly into both lobes
        flare = 1.0 + 0.36 * (abs(fu - 0.5) * 2.0) ** 1.6
        ry = 0.25 * flare
        rt = 0.145 * flare
        cy = -0.24 + 0.04 * math.cos(ang * 2.0)
        n_rad = Vector((math.sin(ang), 0.0, math.cos(ang)))
        ring = []
        for iv in range(isth_nv):
            a2 = (iv / isth_nv) * math.tau
            p = Vector((cx, cy, cz)) + Vector((0.0, ry * math.sin(a2), 0.0)) + n_rad * (rt * math.cos(a2))
            ring.append(bm.verts.new(p - GLAND_ORIGIN))
        isth_rings.append(ring)

    for iu in range(isth_nu):
        rA, rB = isth_rings[iu], isth_rings[iu + 1]
        for iv in range(isth_nv):
            ivn = (iv + 1) % isth_nv
            bm.faces.new((rA[iv], rA[ivn], rB[ivn], rB[iv])).material_index = 0
    # Cap isthmus ends tucked inside the two lobes
    c_l = bm.verts.new(Vector((-0.56, -0.24, 0.22)) - GLAND_ORIGIN)
    c_r = bm.verts.new(Vector((0.56, -0.24, 0.22)) - GLAND_ORIGIN)
    for iv in range(isth_nv):
        ivn = (iv + 1) % isth_nv
        bm.faces.new((isth_rings[0][ivn], isth_rings[0][iv], c_l)).material_index = 0
        bm.faces.new((isth_rings[-1][iv], isth_rings[-1][ivn], c_r)).material_index = 0

    # --- C. Viewer's RIGHT Lobe (+X): Precision Anterior Cutaway Window with Rounded Bevel Rim ---
    # We construct the right lobe as a crisp thick-walled shell open on the front (+Z)
    # with a recessed parenchyma chamber cradling the magnified follicular unit!
    cut_z_world = 0.44
    u_c = 52
    v_c = 28

    # Build the outer posterior/lateral shell + beveled front rim + recessed inner cut face
    perim_pts = []
    center_cut = Vector((0.80, -0.14, cut_z_world))
    for iu in range(u_c):
        ang = (iu / u_c) * math.tau
        # Organic pear-shaped cutaway silhouette matching the intact left lobe
        y_n = math.sin(ang)
        x_n = math.cos(ang)
        taper = lerp(0.62, 1.12, smoothstep(0.85, -0.75, y_n))
        rx = 0.47 * taper
        ry = 0.72
        # Subtle medial tuck so it sits cleanly next to trachea
        px = 0.80 + rx * x_n + (0.04 if x_n < 0 else 0.0)
        py = -0.14 + ry * y_n
        perim_pts.append(Vector((px, py, cut_z_world)))

    # Posterior 3D dome wrapping behind the cut plane (z from cut_z_world back to -0.28)
    dome_rings = []
    d_steps = 16
    for idp in range(d_steps):
        frac = idp / d_steps
        ang = frac * 0.5 * math.pi
        scale = math.cos(ang) ** 0.88
        z_cur = cut_z_world - 0.68 * (math.sin(ang) ** 0.92)
        ring = []
        for iu in range(u_c):
            p = perim_pts[iu]
            lob = 0.018 * math.sin(iu * 0.65 + frac * 5.0) * math.sin(frac * math.pi)
            dir_xy = Vector((p.x - center_cut.x, p.y - center_cut.y, 0.0))
            q = Vector((
                center_cut.x + dir_xy.x * scale + (dir_xy.normalized().x * lob if dir_xy.length > 1e-4 else 0.0),
                center_cut.y + dir_xy.y * scale + (dir_xy.normalized().y * lob if dir_xy.length > 1e-4 else 0.0),
                z_cur,
            ))
            ring.append(bm.verts.new(q - GLAND_ORIGIN))
        dome_rings.append(ring)
    dome_pole = bm.verts.new(Vector((0.76, -0.14, cut_z_world - 0.70)) - GLAND_ORIGIN)

    for idp in range(d_steps - 1):
        rA, rB = dome_rings[idp], dome_rings[idp + 1]
        for iu in range(u_c):
            iun = (iu + 1) % u_c
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = 0
    for iu in range(u_c):
        iun = (iu + 1) % u_c
        bm.faces.new((dome_rings[-1][iu], dome_rings[-1][iun], dome_pole)).material_index = 0

    # Rounded beveled fibrous capsule collar (2-step smooth bevel transitioning into the cutaway parenchyma face)
    bevel_r1 = []
    bevel_r2 = []
    face_mid = []
    for iu in range(u_c):
        p = perim_pts[iu]
        inward = Vector((center_cut.x - p.x, center_cut.y - p.y, 0.0))
        b1 = Vector((p.x + inward.x * 0.06, p.y + inward.y * 0.06, cut_z_world + 0.022))
        b2 = Vector((p.x + inward.x * 0.14, p.y + inward.y * 0.14, cut_z_world + 0.014))
        fm = Vector((p.x + inward.x * 0.56, p.y + inward.y * 0.56, cut_z_world - 0.032))
        bevel_r1.append(bm.verts.new(b1 - GLAND_ORIGIN))
        bevel_r2.append(bm.verts.new(b2 - GLAND_ORIGIN))
        face_mid.append(bm.verts.new(fm - GLAND_ORIGIN))
    face_ctr = bm.verts.new(Vector((center_cut.x, center_cut.y, cut_z_world - 0.048)) - GLAND_ORIGIN)

    r_edge = dome_rings[0]
    for iu in range(u_c):
        iun = (iu + 1) % u_c
        bm.faces.new((r_edge[iun], r_edge[iu], bevel_r1[iu], bevel_r1[iun])).material_index = 2
        bm.faces.new((bevel_r1[iun], bevel_r1[iu], bevel_r2[iu], bevel_r2[iun])).material_index = 2
        bm.faces.new((bevel_r2[iun], bevel_r2[iu], face_mid[iu], face_mid[iun])).material_index = 1
        bm.faces.new((face_mid[iun], face_mid[iu], face_ctr)).material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Thyroid_Gland_Butterfly")
    bm.to_mesh(mesh)
    bm.free()

    def gland_vcol(co, nrm, mi):
        if mi == 0:
            # Subtle rich lobular micro-shading across outer gland capsule
            grain = 0.055 * math.sin(co.x * 16.0 + co.y * 14.0) * math.cos(co.z * 15.0 - co.y * 11.0)
            top_lift = smoothstep(-0.8, 0.7, co.y)
            v = clamp(0.90 + 0.10 * top_lift + grain, 0.80, 1.0)
            return (v, v * 0.94, v * 0.91)
        elif mi == 1:
            # Cut parenchyma face: subtle honeycomb follicular mottling
            cell = 0.06 * math.sin(co.x * 26.0) * math.cos(co.y * 26.0)
            v = clamp(0.92 + cell, 0.82, 1.0)
            return (v, v * 0.92, v * 0.88)
        else:
            # Crisp thin fibrous capsule rim
            return (0.98, 0.93, 0.89)

    apply_vertex_color_fn(mesh, gland_vcol)
    obj = bpy.data.objects.new("Thyroid_Gland_Butterfly", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = GLAND_ORIGIN
    obj.data.materials.append(mat_gland_outer)
    obj.data.materials.append(mat_gland_cut)
    obj.data.materials.append(mat_capsule_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Thyroid_Vascular_Bed (Superior/Inferior Arteries + Venous Plexus, Clean Clearance)
# =============================================================================

def build_thyroid_vascular_bed(mat_artery, mat_vein):
    bm = bmesh.new()

    # Superior Thyroid Artery (Left side -X, graceful curved trunk + anterior/lateral branches)
    sup_art_l = sample_curve([
        (-1.12,  1.06,  0.04),
        (-1.02,  0.76,  0.22),
        (-0.88,  0.48,  0.42),
        (-0.82,  0.20,  0.60),
        (-0.62, -0.02,  0.66),
    ], steps=24)
    add_tube_to_bmesh(bm, sup_art_l, [lerp(0.052, 0.024, i / 24) for i in range(25)], ring_steps=14, mat_idx=0)

    sup_art_l_br = sample_curve([
        (-0.88,  0.44,  0.44),
        (-1.08,  0.18,  0.54),
        (-1.22, -0.22,  0.56),
        (-1.12, -0.58,  0.52),
    ], steps=20)
    add_tube_to_bmesh(bm, sup_art_l_br, [lerp(0.032, 0.017, i / 20) for i in range(21)], ring_steps=12, mat_idx=0)

    # Superior Thyroid Artery (Right side +X, arching cleanly along upper capsule without blocking follicle)
    sup_art_r = sample_curve([
        ( 1.12,  1.06,  0.04),
        ( 1.00,  0.76,  0.24),
        ( 0.82,  0.54,  0.44),
        ( 0.56,  0.34,  0.50),
    ], steps=20)
    add_tube_to_bmesh(bm, sup_art_r, [lerp(0.050, 0.022, i / 20) for i in range(21)], ring_steps=14, mat_idx=0)

    # Inferior Thyroid Artery branches & Perifollicular Capillary Arc on right cutaway
    inf_art_r = sample_curve([
        ( 1.24, -1.16,  0.14),
        ( 1.26, -0.78,  0.36),
        ( 1.16, -0.46,  0.52),
    ], steps=18)
    add_tube_to_bmesh(bm, inf_art_r, [lerp(0.044, 0.020, i / 18) for i in range(19)], ring_steps=12, mat_idx=0)

    # Inferior Thyroid Venous Plexus (descending along inferior border & anterior trachea)
    inf_vein_l = sample_curve([
        (-0.62, -0.68,  0.52),
        (-0.46, -0.96,  0.50),
        (-0.38, -1.36,  0.46),
    ], steps=18)
    add_tube_to_bmesh(bm, inf_vein_l, [lerp(0.034, 0.048, i / 18) for i in range(19)], ring_steps=12, mat_idx=1)

    inf_vein_r = sample_curve([
        ( 0.52, -0.74,  0.50),
        ( 0.36, -1.02,  0.49),
        ( 0.30, -1.36,  0.46),
    ], steps=18)
    add_tube_to_bmesh(bm, inf_vein_r, [lerp(0.032, 0.046, i / 18) for i in range(19)], ring_steps=12, mat_idx=1)

    mid_vein_l = sample_curve([
        (-1.14, -0.06,  0.48),
        (-1.30, -0.28,  0.32),
        (-1.38, -0.58,  0.14),
    ], steps=16)
    add_tube_to_bmesh(bm, mid_vein_l, [lerp(0.026, 0.040, i / 16) for i in range(17)], ring_steps=12, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Thyroid_Vascular_Bed")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Thyroid_Vascular_Bed", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Follicle_Epithelium_Ring (Magnified Follicle: 18 Cuboidal Cells + Nuclei + Satellites)
# =============================================================================

def build_follicle_epithelium_ring(mat_epithelium, mat_nucleus, mat_basement):
    """
    Signature histological centerpiece embedded cleanly into the +X cutaway lobe:
      - 1 Hero Magnified Cutaway Follicle (center = FOLLICLE_ORIGIN, radius ~0.34):
          * Delicate outer basement membrane cup behind the cells
          * 18 individually sculpted plump cuboidal-columnar thyrocytes arranged in a clean ring
          * Each thyrocyte features a crisp rounded rose-violet cell nucleus dome on the front cut face
      - 6 smaller satellite follicles clustered organically above & below in the cutaway bed
    """
    bm = bmesh.new()

    # --- A. Hero Magnified Follicle Basement Membrane Cup (posterior hemisphere) ---
    cup_r = 0.405
    u_cup = 40
    v_cup = 14
    cup_rings = []
    for iv in range(v_cup):
        frac = iv / (v_cup - 1)
        phi = lerp(0.50 * math.pi, 0.96 * math.pi, frac)
        ring = []
        for iu in range(u_cup):
            theta = (iu / u_cup) * math.tau
            r_xy = cup_r * math.sin(phi)
            z = cup_r * 0.72 * math.cos(phi) - 0.02
            ring.append(bm.verts.new(Vector((r_xy * math.cos(theta), r_xy * math.sin(theta), z))))
        cup_rings.append(ring)
    cup_pole = bm.verts.new(Vector((0.0, 0.0, -cup_r * 0.74 - 0.02)))

    for iv in range(v_cup - 1):
        rA, rB = cup_rings[iv], cup_rings[iv + 1]
        for iu in range(u_cup):
            iun = (iu + 1) % u_cup
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = 2
    for iu in range(u_cup):
        iun = (iu + 1) % u_cup
        bm.faces.new((cup_rings[-1][iu], cup_rings[-1][iun], cup_pole)).material_index = 2

    # --- B. 18 Sculpted Cuboidal Thyrocyte Epithelial Cells Forming the Hero Ring ---
    n_cells = 18
    ring_radius = 0.335
    for i in range(n_cells):
        ang = (i / n_cells) * math.tau
        ca, sa = math.cos(ang), math.sin(ang)
        cell_center = Vector((ring_radius * ca, ring_radius * sa, 0.01))
        rot = Matrix.Rotation(ang, 3, "Z")

        # Plump rounded cuboidal/wedge thyrocyte (superellipsoid softness)
        def cell_deform(p: Vector, th: float, ph: float) -> Vector:
            # Slightly square off edges so neighboring cells hug snugly like true cuboidal epithelium
            sx = math.copysign(abs(p.x) ** 0.82, p.x) * (0.068 ** 0.18)
            sy = math.copysign(abs(p.y) ** 0.82, p.y) * (0.062 ** 0.18)
            return Vector((sx, sy, p.z))

        add_ellipsoid_to_bmesh(
            bm,
            center=cell_center,
            rx=0.068,
            ry=0.062,
            rz=0.095,
            u_steps=16,
            v_steps=12,
            mat_idx=0,
            deform_fn=cell_deform,
            rot_mat=rot,
        )

        # Distinct dark plum-rose spherical nucleus visible on the anterior sectioned face of each cell
        nuc_center = Vector(((ring_radius + 0.008) * ca, (ring_radius + 0.008) * sa, 0.082))
        add_ellipsoid_to_bmesh(
            bm,
            center=nuc_center,
            rx=0.028,
            ry=0.026,
            rz=0.024,
            u_steps=12,
            v_steps=8,
            mat_idx=1,
            rot_mat=rot,
        )

    # --- C. 6 Organic Satellite Follicle Rings around the Hero Cutaway ---
    satellites = [
        # (dx, dy, dz, outer_r, n_cells)
        (-0.18,  0.48, -0.08, 0.135, 10),
        ( 0.14,  0.46, -0.09, 0.120,  9),
        (-0.22, -0.45, -0.07, 0.145, 10),
        ( 0.12, -0.47, -0.08, 0.130, 10),
        ( 0.31,  0.25, -0.10, 0.105,  8),
        ( 0.28, -0.26, -0.10, 0.110,  8),
    ]
    for sx, sy, sz, sr, nc in satellites:
        sc = Vector((sx, sy, sz))
        cell_r = sr * 0.28
        for k in range(nc):
            ang = (k / nc) * math.tau
            cc = sc + Vector((sr * math.cos(ang), sr * math.sin(ang), 0.0))
            add_ellipsoid_to_bmesh(
                bm,
                center=cc,
                rx=cell_r * 1.05,
                ry=cell_r * 0.95,
                rz=cell_r * 1.15,
                u_steps=10,
                v_steps=8,
                mat_idx=0,
                rot_mat=Matrix.Rotation(ang, 3, "Z"),
            )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Follicle_Epithelium_Ring")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Follicle_Epithelium_Ring", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = FOLLICLE_ORIGIN
    obj.data.materials.append(mat_epithelium)
    obj.data.materials.append(mat_nucleus)
    obj.data.materials.append(mat_basement)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Follicle_Colloid_Core (Luminous Translucent Amber Thyroglobulin Colloid)
# =============================================================================

def build_follicle_colloid_core(mat_colloid, mat_colloid_inner):
    bm = bmesh.new()

    # Hero Colloid Globule filling the inner lumen of the 18-cell ring (r ~ 0.268)
    # with subtle scalloped peripheral resorption lacunae (classic histology detail!)
    def colloid_deform(p: Vector, th: float, ph: float) -> Vector:
        # Flatten front (+Z) slightly into a plump glossy dome facing the viewer
        z_mod = p.z * 0.72 if p.z > 0 else p.z * 0.95
        edge_w = smoothstep(0.35, 0.95, math.sin(ph))
        scallop = -0.012 * (0.5 + 0.5 * math.cos(th * 12.0)) * edge_w
        r_xy = math.hypot(p.x, p.y)
        if r_xy > 1e-4:
            scale = (r_xy + scallop) / r_xy
            return Vector((p.x * scale, p.y * scale, z_mod))
        return Vector((p.x, p.y, z_mod))

    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.0, 0.0, 0.015)),
        rx=0.268,
        ry=0.268,
        rz=0.145,
        u_steps=36,
        v_steps=20,
        mat_idx=0,
        deform_fn=colloid_deform,
    )

    # Inner glowing thyroglobulin droplet core for crisp visual depth
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.0, 0.0, 0.01)),
        rx=0.145,
        ry=0.145,
        rz=0.075,
        u_steps=20,
        v_steps=12,
        mat_idx=1,
    )

    # Matching amber colloid pearls inside the 6 satellite follicles
    satellites = [
        (-0.18,  0.48, -0.07, 0.102),
        ( 0.14,  0.46, -0.08, 0.090),
        (-0.22, -0.45, -0.06, 0.110),
        ( 0.12, -0.47, -0.07, 0.098),
        ( 0.31,  0.25, -0.09, 0.078),
        ( 0.28, -0.26, -0.09, 0.082),
    ]
    for sx, sy, sz, cr in satellites:
        add_ellipsoid_to_bmesh(
            bm,
            center=Vector((sx, sy, sz)),
            rx=cr,
            ry=cr,
            rz=cr * 0.65,
            u_steps=16,
            v_steps=10,
            mat_idx=0,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Follicle_Colloid_Core")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Follicle_Colloid_Core", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = FOLLICLE_ORIGIN
    obj.data.materials.append(mat_colloid)
    obj.data.materials.append(mat_colloid_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Pituitary_Hypothalamus_Hub (Command Center Above Larynx)
# =============================================================================

def build_pituitary_hypothalamus_hub(mat_hypo, mat_anterior_pit, mat_posterior_pit, mat_halo):
    """
    Sculpted neuroendocrine command hub suspended cleanly above the larynx:
      - Hypothalamic floor arch (soft blush neural tissue)
      - Delicate infundibular pituitary stalk
      - Anterior pituitary (Adenohypophysis, TSH-secreting front/left lobe)
      - Posterior pituitary (Neurohypophysis, warm ivory-peach back/right lobe)
      - Subtle architectural pine-gold atlas medallion ring framing the HPT hub
    """
    bm = bmesh.new()

    # 1. Hypothalamic eminence dome (superior cap)
    def hypo_deform(p: Vector, th: float, ph: float) -> Vector:
        # Gently arch underside to funnel into the infundibular stalk
        if p.y < 0:
            funnel = 0.07 * math.exp(-((p.x / 0.16) ** 2 + (p.z / 0.16) ** 2))
            return Vector((p.x, p.y - funnel, p.z))
        return p

    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.0, 0.27, 0.0)),
        rx=0.40,
        ry=0.145,
        rz=0.24,
        u_steps=28,
        v_steps=16,
        mat_idx=0,
        deform_fn=hypo_deform,
    )

    # 2. Infundibular stalk connecting hypothalamus down to pituitary lobes
    stalk_pts = [
        Vector((0.0,  0.17,  0.00)),
        Vector((0.0,  0.08,  0.02)),
        Vector((0.0, -0.03,  0.02)),
    ]
    add_tube_to_bmesh(bm, stalk_pts, [0.068, 0.044, 0.056], ring_steps=16, mat_idx=0)

    # 3. Anterior Pituitary (Adenohypophysis — larger warm coral-rose gland secreting TSH!)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((-0.095, -0.09, 0.055)),
        rx=0.165,
        ry=0.135,
        rz=0.145,
        u_steps=26,
        v_steps=18,
        mat_idx=1,
    )

    # 4. Posterior Pituitary (Neurohypophysis — sleeker cream-amber lobe behind/right)
    add_ellipsoid_to_bmesh(
        bm,
        center=Vector((0.115, -0.085, -0.015)),
        rx=0.125,
        ry=0.115,
        rz=0.115,
        u_steps=22,
        v_steps=14,
        mat_idx=2,
    )

    # 5. Subtle Botanical/Anatomical Atlas Medallion Halo Ring (delicate 0.016 thickness)
    halo_pts = []
    n_halo = 48
    for i in range(n_halo + 1):
        ang = (i / n_halo) * math.tau
        halo_pts.append(Vector((0.52 * math.cos(ang), 0.07 + 0.36 * math.sin(ang), -0.02)))
    add_tube_to_bmesh(bm, halo_pts, [0.014] * (n_halo + 1), ring_steps=10, mat_idx=3, cap_start=False, cap_end=False)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Pituitary_Hypothalamus_Hub")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Pituitary_Hypothalamus_Hub", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = PITUITARY_ORIGIN
    obj.data.materials.append(mat_hypo)
    obj.data.materials.append(mat_anterior_pit)
    obj.data.materials.append(mat_posterior_pit)
    obj.data.materials.append(mat_halo)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Feedback_Axis_Conduits (Delicate HPT Signal Guide Rails)
# =============================================================================

def build_feedback_axis_conduits(mat_tsh_rail, mat_t4_rail):
    bm = bmesh.new()

    # Left (-X) Descending TSH Command Rail: Anterior Pituitary -> Thyroid Gland
    tsh_ctrl = [
        (-0.22,  1.45, 0.16),
        (-0.96,  1.06, 0.28),
        (-1.26,  0.42, 0.36),
        (-1.02, -0.04, 0.44),
    ]
    tsh_pts = sample_curve(tsh_ctrl, steps=28)
    add_tube_to_bmesh(bm, tsh_pts, [0.020] * len(tsh_pts), ring_steps=12, mat_idx=0)

    # Right (+X) Ascending T3/T4 Negative-Feedback Rail: Magnified Follicle -> Pituitary
    t4_ctrl = [
        ( 1.00,  0.16, 0.56),
        ( 1.32,  0.62, 0.40),
        ( 1.02,  1.18, 0.26),
        ( 0.24,  1.47, 0.16),
    ]
    t4_pts = sample_curve(t4_ctrl, steps=28)
    add_tube_to_bmesh(bm, t4_pts, [0.020] * len(t4_pts), ring_steps=12, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Feedback_Axis_Conduits")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Feedback_Axis_Conduits", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_tsh_rail)
    obj.data.materials.append(mat_t4_rail)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Assembly, Diagnostics, GLB Export & Dual-Angle Preview Rendering
# =============================================================================

def build_thyroid(output_path: str, preview_front: str | None = None, preview_oblique: str | None = None):
    clear_scene()

    # Style A Biological Atlas Palette (Warm Ivory Cartilage + Cinnamon Coral Gland + Amber Colloid + Pine/Amber HPT)
    mat_cartilage = make_material("Thyroid_Cartilage", hex_rgb("#E5E1D6"), roughness=0.38, coat=0.25, use_vertex_color=True)
    mat_ligament = make_material("Trachea_Ligament", hex_rgb("#C9BEB3"), roughness=0.52, coat=0.08, use_vertex_color=True)
    mat_lumen = make_material("Trachea_Lumen", hex_rgb("#8F7C75"), roughness=0.65, coat=0.05, use_vertex_color=True)

    mat_gland_outer = make_material("Thyroid_Outer_Gland", hex_rgb("#C46350"), roughness=0.36, coat=0.32, coat_roughness=0.18, use_vertex_color=True)
    mat_gland_cut = make_material("Thyroid_Cut_Parenchyma", hex_rgb("#D88570"), roughness=0.44, coat=0.18, use_vertex_color=True)
    mat_capsule_rim = make_material("Thyroid_Capsule_Rim", hex_rgb("#EED5C8"), roughness=0.34, coat=0.22, use_vertex_color=True)

    mat_artery = make_material("Thyroid_Artery", hex_rgb("#B84A39"), roughness=0.32, coat=0.36)
    mat_vein = make_material("Thyroid_Vein", hex_rgb("#3A6B7C"), roughness=0.34, coat=0.32)

    mat_epithelium = make_material("Follicle_Thyrocyte", hex_rgb("#E8A794"), roughness=0.34, coat=0.28)
    mat_nucleus = make_material("Follicle_Nucleus", hex_rgb("#7A455A"), roughness=0.30, coat=0.34)
    mat_basement = make_material("Follicle_Basement", hex_rgb("#CFA696"), roughness=0.48, coat=0.10)

    mat_colloid = make_material(
        "Follicle_Colloid",
        hex_rgb("#E5AB3B"),
        roughness=0.18,
        alpha=0.88,
        emission=hex_rgb("#D68F22"),
        emission_strength=0.18,
        coat=0.60,
        coat_roughness=0.10,
    )
    mat_colloid_inner = make_material(
        "Follicle_Colloid_Core",
        hex_rgb("#F5C860"),
        roughness=0.22,
        emission=hex_rgb("#E5A32E"),
        emission_strength=0.35,
        coat=0.35,
    )

    mat_hypo = make_material("Hypothalamus_Tissue", hex_rgb("#DFB8A8"), roughness=0.40, coat=0.20)
    mat_anterior_pit = make_material(
        "Pituitary_Anterior",
        hex_rgb("#D97A64"),
        roughness=0.32,
        emission=hex_rgb("#C95C44"),
        emission_strength=0.12,
        coat=0.35,
    )
    mat_posterior_pit = make_material("Pituitary_Posterior", hex_rgb("#E7CBB5"), roughness=0.38, coat=0.22)
    mat_halo = make_material("HPT_Atlas_Halo", hex_rgb("#B88220"), roughness=0.32, metallic=0.35, coat=0.25)

    mat_tsh_rail = make_material(
        "TSH_Signal_Rail",
        hex_rgb("#2F6E60"),
        roughness=0.25,
        alpha=0.48,
        emission=hex_rgb("#2F6E60"),
        emission_strength=0.28,
        coat=0.40,
    )
    mat_t4_rail = make_material(
        "T4_Feedback_Rail",
        hex_rgb("#C9832B"),
        roughness=0.25,
        alpha=0.48,
        emission=hex_rgb("#C9832B"),
        emission_strength=0.28,
        coat=0.40,
    )

    build_trachea_larynx_framework(mat_cartilage, mat_ligament, mat_lumen)
    build_thyroid_gland_butterfly(mat_gland_outer, mat_gland_cut, mat_capsule_rim)
    build_thyroid_vascular_bed(mat_artery, mat_vein)
    build_follicle_epithelium_ring(mat_epithelium, mat_nucleus, mat_basement)
    build_follicle_colloid_core(mat_colloid, mat_colloid_inner)
    build_pituitary_hypothalamus_hub(mat_hypo, mat_anterior_pit, mat_posterior_pit, mat_halo)
    build_feedback_axis_conduits(mat_tsh_rail, mat_t4_rail)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Thyroid Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Thyroid BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Thyroid GLB -> {output_path} ({size_kb:.1f} KB)")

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
        bg.inputs["Strength"].default_value = 0.78

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight",  ( 4.2,  3.6,  5.8), (0.0, 0.20, 0.15), 320.0, 4.0, "#FFF7EC")
    add_area_light("FillLight", (-4.8, -0.4,  4.6), (0.0, 0.20, 0.15), 160.0, 5.0, "#E6F1F5")
    add_area_light("RimLight",  ( 0.4,  4.2, -5.0), (0.0, 0.20, 0.15), 210.0, 4.2, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 52.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    cam_target = Vector((0.0, 0.20, 0.15))

    if preview_front:
        cam_obj.matrix_world = look_at_y_up(Vector((0.08, 0.26, 6.40)), cam_target)
        os.makedirs(os.path.dirname(preview_front), exist_ok=True)
        scene.render.filepath = preview_front
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Thyroid Front Preview -> {preview_front}")

    if preview_oblique:
        cam_obj.matrix_world = look_at_y_up(Vector((3.55, 0.72, 5.20)), cam_target)
        os.makedirs(os.path.dirname(preview_oblique), exist_ok=True)
        scene.render.filepath = preview_oblique
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Thyroid Oblique Preview -> {preview_oblique}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "thyroid.glb")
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
    build_thyroid(out, preview_front=prev_front, preview_oblique=prev_oblique)
