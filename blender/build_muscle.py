"""
NH MNK - Procedural 3D Skeletal Muscle Telescoping Anatomical Cutaway (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas telescoping cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - -X = Proximal (Viewer's LEFT): Sleek dense collagenous tendon flaring seamlessly via myotendinous aponeurosis into muscle belly
  - +X = Distal (Viewer's RIGHT): Telescoping extraction from fascicle bundle -> single myofibril -> sculpted 3D sarcomeres (A-band, I-band, Z-lines) & packed myofilament cross-section
  - +Y = Superior (Up): Myelinated alpha-motor neuron axon (w/ Nodes of Ranvier) descending to arborizing Motor Endplates (NMJ)
  - -Y = Inferior (Down): Interstitial edema zone & microvascular arteriole/venule capillary arcade hugging fascicle grooves
  - +Z = Anterior (Front): Beveled longitudinal epimysium cutaway window & Z-line microtear streaming zone facing camera

Exact 8 Named Meshes:
  1. Epimysium_Fascia_Sheath     (origin [-0.26,  0.00, 0.00]) - Pearlescent silver-ivory (#E5DFD2) beveled cutaway outer sheath & sleek fusiform muscle envelope
  2. Muscle_Fascicle_Bundle      (origin [-0.14,  0.00, 0.00]) - 13 tightly packed polygonal-rounded anatomical muscle fascicles (#B85A4D) w/ fine perimysium bevel rims
  3. Extracted_Myofibril_Core    (origin [ 0.90, -0.02, 0.12]) - Magnified telescoped myofibril (#C96D5E) w/ sculpted 3D A-band/I-band/H-zone sarcomeres, peeled sarcolemma cuff & 9-bundle myofilament end-face
  4. Sarcomere_ZLine_Bands       (origin [ 0.90, -0.02, 0.12]) - 5 sculpted 3D Z-disc rings (#E2CFA0 intact & #D49E3A zigzag eccentric microtear streaming zone)
  5. Microtear_Edema_Zone        (origin [ 0.56, -0.14, 0.16]) - Translucent warm amber-red (#C85A48, alpha=0.45) interstitial exudate cushion & inferior hyperemic swelling halo
  6. Capillary_Microvascular_Net (origin [ 0.00,  0.00, 0.00]) - Wavy arteriole (#B84A39) & venule (#3A6B7C) capillary arcade intimately hugging fascicle & myofibril grooves (zero floating, zero AO blotches)
  7. Motor_Nerve_NMJ             (origin [ 0.56,  0.28, 0.20]) - Myelinated alpha-motor axon w/ Nodes of Ranvier & 3D arborescent Motor Endplates (NMJ, #D9AE4E) seated flush on sarcolemma
  8. Tendon_Attachment_End       (origin [-1.18,  0.00, 0.00]) - Dense warm porcelain-white (#EAE3D5) fibrous collagen tendon seamlessly fanning into epimysial aponeurosis

Three.js Anchors & Particle Paths (Blender XYZ == Three.js XYZ):
  - Tendon Attachment (Myotendinous Junction): [-1.14,  0.00,  0.14]
  - Epimysium & Fascicle Belly Cutaway:        [-0.22,  0.04,  0.34]
  - Extracted Myofibril & Sarcomere Core:      [ 0.92, -0.02,  0.26]
  - Z-Line Microtear Streaming Zone:           [ 1.07, -0.02,  0.29]
  - Interstitial Edema & Exudate Zone:         [ 0.52, -0.22,  0.26]
  - Motor Nerve & NMJ Endplate:                [ 0.72,  0.18,  0.24]
  - Capillary Microvascular Arcade:            [ 0.12, -0.26,  0.34]
  - Neural Action Potential Path (NMJ Firing): [(0.34, 0.84, 0.10), (0.44, 0.60, 0.16), (0.54, 0.40, 0.21), (0.64, 0.23, 0.22), (0.72, 0.14, 0.20)]
  - Microvascular Perfusion & Exudate Path:    [(-0.74, -0.26, 0.26), (-0.32, -0.32, 0.34), (0.14, -0.28, 0.32), (0.58, -0.18, 0.22), (1.06, -0.17, 0.18)]
  - Eccentric Shear & Z-Line Remodeling Path:  [(0.54, -0.02, 0.27), (0.77, -0.02, 0.28), (0.97, -0.02, 0.29), (1.16, -0.02, 0.28), (1.35, -0.02, 0.26)]

5-Step Camera Presets (Three.js):
  - Step 01 (Hierarchical Architecture & Sliding Filament): pos ( 0.04,  0.06, 4.70), target ( 0.00,  0.00, 0.08)
  - Step 02 (Eccentric Load & Z-Line Microtear DOMS):       pos ( 0.96,  0.06, 2.55), target ( 0.96, -0.02, 0.14)
  - Step 03 (Hydration Deficit & NMJ Cramp Firing):         pos ( 0.54,  0.46, 2.65), target ( 0.54,  0.22, 0.18)
  - Step 04 (Acute Edema & PEACE & LOVE vs. Wrong Heat):    pos ( 0.48, -0.22, 2.95), target ( 0.52, -0.10, 0.16)
  - Step 05 (Global Synthesis Overview):                    pos ( 0.06,  0.10, 4.95), target ( 0.00,  0.02, 0.08)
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
        alt = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.8 else Vector((1.0, 0.0, 0.0))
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
# Shared Anatomical Coordinates & Sleek Fusiform Belly Profile
# =============================================================================

TENDON_ORIGIN = Vector((-1.18, 0.00, 0.00))
EPIMYSIUM_ORIGIN = Vector((-0.26, 0.00, 0.00))
FASCICLE_ORIGIN = Vector((-0.14, 0.00, 0.00))
MYOFIBRIL_ORIGIN = Vector((0.90, -0.02, 0.12))
EDEMA_ORIGIN = Vector((0.56, -0.14, 0.16))
NMJ_ORIGIN = Vector((0.56, 0.28, 0.20))

# Extracted myofibril centerline: y = -0.02, z = +0.12, x from 0.46 to 1.38
MYOFIBRIL_Y = -0.02
MYOFIBRIL_Z = 0.12
MYOFIBRIL_X_START = 0.46
MYOFIBRIL_X_END = 1.38

# 5 Z-line axial positions (4 crisp sarcomeres of period 0.192 along exposed myofibril)
ZLINE_XS = [0.585, 0.777, 0.969, 1.161, 1.353]


def muscle_belly_outer_radius(x: float) -> float:
    """
    Sleek athletic fusiform skeletal muscle belly radius from myotendinous transition (x=-0.94)
    to cutaway exit (x=+0.22). Flows smoothly from r=0.28 at tendon aponeurosis up to r=0.525 at belly mid.
    """
    u = clamp((x - (-0.94)) / (0.22 - (-0.94)), 0.0, 1.0)
    # Smooth bell-fusiform swell (no chunky bulbous step at proximal end!)
    rise = smoothstep(0.0, 0.54, u)
    taper = 1.0 - 0.09 * smoothstep(0.54, 1.0, u)
    return lerp(0.275, 0.525, rise) * taper


# =============================================================================
# 1. Tendon_Attachment_End (Seamless Collagenous Tendon + Aponeurosis Transition)
# =============================================================================

def build_tendon_attachment_end(mat_tendon, mat_tendon_cut):
    bm = bmesh.new()

    nx = 42
    nt = 32
    x_start = -1.46
    x_end = -0.78

    rings = []
    for ix in range(nx + 1):
        fu = ix / nx
        x = lerp(x_start, x_end, fu)

        # Sleek continuous profile: gentle proximal bony collar -> slender fibrous waist -> silky aponeurosis matching belly curve!
        if fu < 0.22:
            t = fu / 0.22
            base_r = lerp(0.205, 0.168, smoothstep(0.0, 1.0, t))
        elif fu < 0.56:
            t = (fu - 0.22) / 0.34
            base_r = lerp(0.168, 0.225, smoothstep(0.0, 1.0, t))
        else:
            t = (fu - 0.56) / 0.44
            # Seamlessly matches muscle_belly_outer_radius(x) right under the feathered epimysium transition!
            target_r = muscle_belly_outer_radius(x) - 0.005
            base_r = lerp(0.225, target_r, smoothstep(0.0, 1.0, t))

        cy = 0.010 * math.sin(fu * math.pi)
        cz = -0.008 * (1.0 - fu)

        ring = []
        for it in range(nt):
            ang = (it / nt) * math.tau
            twist = ang + fu * 0.50
            flute = (0.009 * math.cos(twist * 6.0) + 0.004 * math.cos(twist * 12.0)) * (1.0 - 0.55 * smoothstep(0.60, 1.0, fu))
            ry = (base_r + flute) * 1.03
            rz = (base_r + flute) * 0.95
            p = Vector((x, cy + ry * math.sin(ang), cz + rz * math.cos(ang))) - TENDON_ORIGIN
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for ix in range(nx):
        rA, rB = rings[ix], rings[ix + 1]
        for it in range(nt):
            itn = (it + 1) % nt
            bm.faces.new((rA[it], rB[it], rB[itn], rA[itn])).material_index = 0

    # Smooth beveled proximal cut face at x = -1.46
    c0 = Vector((x_start, 0.0, -0.008)) - TENDON_ORIGIN
    prev = rings[0]
    for scale_r, dx in ((0.88, -0.020), (0.60, -0.032)):
        nxt = []
        for it in range(nt):
            v0 = rings[0][it].co
            p = Vector((c0.x + dx, lerp(c0.y, v0.y, scale_r), lerp(c0.z, v0.z, scale_r)))
            nxt.append(bm.verts.new(p))
        for it in range(nt):
            itn = (it + 1) % nt
            bm.faces.new((prev[itn], nxt[itn], nxt[it], prev[it])).material_index = 1
        prev = nxt
    v_center_l = bm.verts.new(Vector((c0.x - 0.035, c0.y, c0.z)))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((prev[itn], v_center_l, prev[it])).material_index = 1

    # Watertight inner cap inside the epimysium
    v_center_r = bm.verts.new(Vector((x_end - 0.02, 0.0, 0.0)) - TENDON_ORIGIN)
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((rings[-1][it], v_center_r, rings[-1][itn])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Tendon_Attachment_End")
    bm.to_mesh(mesh)
    bm.free()

    def tendon_vcol(co, nrm, mi):
        wx = co.x + TENDON_ORIGIN.x
        ang = math.atan2(co.y, co.z)
        striation = 0.055 * math.cos(ang * 12.0 + wx * 4.0) + 0.025 * math.sin(wx * 22.0)
        lift = smoothstep(-0.22, 0.28, co.y + co.z * 0.4)
        v = clamp(0.86 + 0.10 * lift + striation, 0.74, 0.98)
        if mi == 1:
            return (v * 0.94, v * 0.90, v * 0.84)
        return (v, v * 0.98, v * 0.94)

    apply_vertex_color_fn(mesh, tendon_vcol)
    obj = bpy.data.objects.new("Tendon_Attachment_End", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = TENDON_ORIGIN
    obj.data.materials.append(mat_tendon)
    obj.data.materials.append(mat_tendon_cut)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Epimysium_Fascia_Sheath (Sleek Feathered Cutaway Fascia Sheath + Bevel)
# =============================================================================

def build_epimysium_fascia_sheath(mat_epi_outer, mat_epi_inner, mat_epi_rim):
    bm = bmesh.new()

    nx = 48
    n_arc = 36
    x_start = -0.94
    x_end = 0.22

    outer_rows = []
    inner_rows = []
    bev_top_rows = []
    bev_bot_rows = []

    for ix in range(nx + 1):
        fu = ix / nx
        x = lerp(x_start, x_end, fu)
        r_out_base = muscle_belly_outer_radius(x)
        # Wall thickness feathers gently from 0.016 at tendon junction to 0.036 along main belly!
        wt = lerp(0.016, 0.036, smoothstep(0.0, 0.28, fu))
        r_in_base = r_out_base - wt

        # Smooth anatomical window sweep: clean U-shaped opening near tendon -> wide +Z cutaway over belly
        open_t = smoothstep(0.08, 0.44, fu)
        half_open = lerp(0.18 * math.pi, 0.38 * math.pi, open_t)
        theta_a = half_open
        theta_b = math.tau - half_open

        o_row = []
        i_row = []
        for j in range(n_arc + 1):
            fj = j / n_arc
            ang = lerp(theta_a, theta_b, fj)
            # Subtle organic fascicle-bundle contour undulations on posterior/lateral fascia surface
            undul = (0.008 * math.sin(ang * 10.0) + 0.004 * math.cos(fu * 8.0 + ang * 4.0)) * math.sin(fu * math.pi)
            ro = r_out_base + undul
            ri = r_in_base + undul * 0.4

            yo = ro * 1.03 * math.sin(ang)
            zo = ro * 0.95 * math.cos(ang)
            yi = ri * 1.03 * math.sin(ang)
            zi = ri * 0.95 * math.cos(ang)

            o_row.append(bm.verts.new(Vector((x, yo, zo)) - EPIMYSIUM_ORIGIN))
            i_row.append(bm.verts.new(Vector((x, yi, zi)) - EPIMYSIUM_ORIGIN))

        rm = 0.5 * (r_out_base + r_in_base)
        ang_ba = theta_a - 0.026
        bev_a = bm.verts.new(Vector((x, rm * 1.03 * math.sin(ang_ba), rm * 0.95 * math.cos(ang_ba))) - EPIMYSIUM_ORIGIN)
        ang_bb = theta_b + 0.026
        bev_b = bm.verts.new(Vector((x, rm * 1.03 * math.sin(ang_bb), rm * 0.95 * math.cos(ang_bb))) - EPIMYSIUM_ORIGIN)

        outer_rows.append(o_row)
        inner_rows.append(i_row)
        bev_top_rows.append(bev_a)
        bev_bot_rows.append(bev_b)

    for ix in range(nx):
        for j in range(n_arc):
            bm.faces.new((outer_rows[ix][j], outer_rows[ix + 1][j], outer_rows[ix + 1][j + 1], outer_rows[ix][j + 1])).material_index = 0
            bm.faces.new((inner_rows[ix][j + 1], inner_rows[ix + 1][j + 1], inner_rows[ix + 1][j], inner_rows[ix][j])).material_index = 1

        bm.faces.new((outer_rows[ix][0], bev_top_rows[ix], bev_top_rows[ix + 1], outer_rows[ix + 1][0])).material_index = 2
        bm.faces.new((bev_top_rows[ix], inner_rows[ix][0], inner_rows[ix + 1][0], bev_top_rows[ix + 1])).material_index = 2

        bm.faces.new((outer_rows[ix][-1], outer_rows[ix + 1][-1], bev_bot_rows[ix + 1], bev_bot_rows[ix])).material_index = 2
        bm.faces.new((bev_bot_rows[ix], bev_bot_rows[ix + 1], inner_rows[ix + 1][-1], inner_rows[ix][-1])).material_index = 2

    # Rounded beveled distal rim (x = +0.22)
    bev_end_row = []
    for j in range(n_arc + 1):
        p_mid = 0.5 * (outer_rows[-1][j].co + inner_rows[-1][j].co) + Vector((0.014, 0.0, 0.0))
        bev_end_row.append(bm.verts.new(p_mid))
    for j in range(n_arc):
        bm.faces.new((outer_rows[-1][j], bev_end_row[j], bev_end_row[j + 1], outer_rows[-1][j + 1])).material_index = 2
        bm.faces.new((bev_end_row[j], inner_rows[-1][j], inner_rows[-1][j + 1], bev_end_row[j + 1])).material_index = 2
    bm.faces.new((outer_rows[-1][0], bev_top_rows[-1], bev_end_row[0])).material_index = 2
    bm.faces.new((bev_top_rows[-1], inner_rows[-1][0], bev_end_row[0])).material_index = 2
    bm.faces.new((outer_rows[-1][-1], bev_end_row[-1], bev_bot_rows[-1])).material_index = 2
    bm.faces.new((bev_bot_rows[-1], bev_end_row[-1], inner_rows[-1][-1])).material_index = 2

    # Feathered proximal rim (x = -0.94) blending cleanly onto tendon aponeurosis
    bev_start_row = []
    for j in range(n_arc + 1):
        p_mid = 0.5 * (outer_rows[0][j].co + inner_rows[0][j].co) + Vector((-0.010, 0.0, 0.0))
        bev_start_row.append(bm.verts.new(p_mid))
    for j in range(n_arc):
        bm.faces.new((outer_rows[0][j + 1], bev_start_row[j + 1], bev_start_row[j], outer_rows[0][j])).material_index = 2
        bm.faces.new((bev_start_row[j + 1], inner_rows[0][j + 1], inner_rows[0][j], bev_start_row[j])).material_index = 2
    bm.faces.new((outer_rows[0][0], bev_start_row[0], bev_top_rows[0])).material_index = 2
    bm.faces.new((bev_top_rows[0], bev_start_row[0], inner_rows[0][0])).material_index = 2
    bm.faces.new((outer_rows[0][-1], bev_bot_rows[0], bev_start_row[-1])).material_index = 2
    bm.faces.new((bev_bot_rows[0], inner_rows[0][-1], bev_start_row[-1])).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Epimysium_Fascia_Sheath")
    bm.to_mesh(mesh)
    bm.free()

    def epi_vcol(co, nrm, mi):
        wx = co.x + EPIMYSIUM_ORIGIN.x
        ang = math.atan2(co.y, co.z)
        # Subtle fibrous longitudinal collagen grain on back/sides so back view has rich anatomical texture
        grain = 0.050 * math.sin(ang * 14.0 + wx * 3.0) + 0.025 * math.cos(wx * 20.0 - ang * 5.0)
        if mi == 0:
            lift = smoothstep(-0.45, 0.45, co.y)
            v = clamp(0.84 + 0.10 * lift + grain, 0.72, 0.96)
            return (v, v * 0.975, v * 0.935)
        elif mi == 1:
            return (0.86, 0.82, 0.76)
        return (0.95, 0.93, 0.88)

    apply_vertex_color_fn(mesh, epi_vcol)
    obj = bpy.data.objects.new("Epimysium_Fascia_Sheath", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = EPIMYSIUM_ORIGIN
    obj.data.materials.append(mat_epi_outer)
    obj.data.materials.append(mat_epi_inner)
    obj.data.materials.append(mat_epi_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Muscle_Fascicle_Bundle (13 Packed Organic Fascicles + Fine Perimysium Rim)
# =============================================================================

def add_single_fascicle_to_bmesh(
    bm: bmesh.types.BMesh,
    y_norm: float,
    z_norm: float,
    rad_scale: float,
    x_start: float,
    x_end: float,
    seed: float,
    is_hero: bool = False,
):
    nx = 24
    nt = 18
    rings = []

    for ix in range(nx + 1):
        fu = ix / nx
        x = lerp(x_start, x_end, fu)
        if x <= 0.22:
            r_belly = muscle_belly_outer_radius(x) - 0.056
        else:
            r_belly = muscle_belly_outer_radius(0.22) - 0.056

        if is_hero:
            blend = smoothstep(0.35, 0.94, fu)
            cy = lerp(y_norm * r_belly, MYOFIBRIL_Y, blend)
            cz = lerp(z_norm * r_belly, MYOFIBRIL_Z, blend)
            r_base = lerp(rad_scale * r_belly, 0.156, blend)
        else:
            cy = y_norm * r_belly
            cz = z_norm * r_belly
            prox_taper = lerp(0.84, 1.0, smoothstep(0.0, 0.26, fu))
            r_base = rad_scale * r_belly * prox_taper

        ring = []
        for it in range(nt):
            ang = (it / nt) * math.tau
            poly_mod = 1.0 + 0.050 * math.cos(5.0 * ang + seed) + 0.022 * math.cos(3.0 * ang - seed * 1.4)
            striation = 0.015 * math.sin(ang * 10.0 + seed) * math.sin(fu * math.pi)
            rr = r_base * (poly_mod + striation)
            p = Vector((x, cy + rr * math.sin(ang), cz + rr * math.cos(ang))) - FASCICLE_ORIGIN
            ring.append(bm.verts.new(p))
        rings.append(ring)

    # Full rich muscle-red longitudinal wall (no overly thick white sleeve!)
    for ix in range(nx):
        rA, rB = rings[ix], rings[ix + 1]
        for it in range(nt):
            itn = (it + 1) % nt
            bm.faces.new((rA[it], rB[it], rB[itn], rA[itn])).material_index = 0

    # Proximal cap inside tendon
    c_start = sum((v.co for v in rings[0]), Vector((0, 0, 0))) / nt
    v_cs = bm.verts.new(c_start + Vector((-0.02, 0.0, 0.0)))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((rings[0][itn], v_cs, rings[0][it])).material_index = 0

    # Delicate crisp pale-ivory perimysium beveled rim framing the cross-section cut face
    c_end = sum((v.co for v in rings[-1]), Vector((0, 0, 0))) / nt
    bevel_ring = []
    for it in range(nt):
        v_rim = rings[-1][it].co
        p_bev = Vector((c_end.x + 0.012, lerp(c_end.y, v_rim.y, 0.89), lerp(c_end.z, v_rim.z, 0.89)))
        bevel_ring.append(bm.verts.new(p_bev))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((rings[-1][it], bevel_ring[it], bevel_ring[itn], rings[-1][itn])).material_index = 1

    # Inner cross-section face with subtle anatomical myofiber cluster relief
    inner_ring = []
    for it in range(nt):
        v_rim = rings[-1][it].co
        ang = (it / nt) * math.tau
        micro = 0.005 * math.sin(ang * 6.0 + seed)
        dx_face = 0.010 if is_hero else (0.018 + micro)
        p_in = Vector((c_end.x + dx_face, lerp(c_end.y, v_rim.y, 0.54), lerp(c_end.z, v_rim.z, 0.54)))
        inner_ring.append(bm.verts.new(p_in))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((bevel_ring[it], inner_ring[it], inner_ring[itn], bevel_ring[itn])).material_index = 2

    v_ce = bm.verts.new(c_end + Vector((-0.010 if is_hero else 0.016, 0.0, 0.0)))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((inner_ring[it], v_ce, inner_ring[itn])).material_index = 2


def build_muscle_fascicle_bundle(mat_muscle, mat_perimysium, mat_cut_face):
    bm = bmesh.new()

    # 13 cleanly packed fascicles inside the sleek belly (hero fascicle aligns to MYOFIBRIL_Y, MYOFIBRIL_Z)
    fascicle_specs = [
        # Hero anterior-right fascicle (extends to x=+0.52, myofibril telescopes seamlessly out!)
        (-0.04,  0.29, 0.29, 0.52, 0.4, True),

        # Anterior/mid visible fascicles (staggered telescoping steps x = 0.34 .. 0.42)
        ( 0.49,  0.34, 0.25, 0.39, 1.3, False),
        (-0.53,  0.27, 0.25, 0.41, 2.5, False),
        ( 0.28, -0.22, 0.26, 0.34, 3.7, False),
        (-0.30, -0.28, 0.26, 0.33, 4.9, False),

        # Posterior/superior/inferior outer ring fascicles cradling inside epimysium
        ( 0.71, -0.08, 0.22, 0.28, 6.1, False),
        (-0.71, -0.14, 0.22, 0.29, 7.2, False),
        ( 0.44, -0.60, 0.22, 0.25, 8.4, False),
        (-0.42, -0.64, 0.22, 0.26, 9.6, False),
        ( 0.00, -0.71, 0.22, 0.24, 10.8, False),
        ( 0.04,  0.70, 0.21, 0.30, 11.9, False),
        (-0.04, -0.20, 0.23, 0.36, 13.1, False),
        ( 0.28,  0.63, 0.19, 0.32, 14.3, False),
    ]

    for yn, zn, rs, x_end, seed, is_hero in fascicle_specs:
        add_single_fascicle_to_bmesh(
            bm,
            y_norm=yn,
            z_norm=zn,
            rad_scale=rs,
            x_start=-0.86,
            x_end=x_end,
            seed=seed,
            is_hero=is_hero,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Muscle_Fascicle_Bundle")
    bm.to_mesh(mesh)
    bm.free()

    def fascicle_vcol(co, nrm, mi):
        wx = co.x + FASCICLE_ORIGIN.x
        fiber_grain = 0.070 * math.sin(co.y * 46.0 + co.z * 42.0) + 0.025 * math.sin(wx * 52.0)
        if mi == 0:
            lift = smoothstep(-0.42, 0.48, co.y + co.z * 0.4)
            v = clamp(0.86 + 0.12 * lift + fiber_grain, 0.72, 1.0)
            return (v, v * 0.89, v * 0.86)
        elif mi == 1:
            return (0.94, 0.90, 0.85)
        else:
            mosaic = 0.12 * math.sin(co.y * 72.0) * math.cos(co.z * 72.0)
            v = clamp(0.86 + mosaic, 0.70, 1.0)
            return (v, v * 0.82, v * 0.78)

    apply_vertex_color_fn(mesh, fascicle_vcol)
    obj = bpy.data.objects.new("Muscle_Fascicle_Bundle", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = FASCICLE_ORIGIN
    obj.data.materials.append(mat_muscle)
    obj.data.materials.append(mat_perimysium)
    obj.data.materials.append(mat_cut_face)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Extracted_Myofibril_Core (Telescoped Single Fiber w/ 3D Sarcomeres & Packed End-Face)
# =============================================================================

def eval_sarcomere_profile(x: float):
    period = 0.192
    z0 = ZLINE_XS[0]  # 0.585
    phase = ((x - z0) % period) / period

    dist_from_z = min(phase, 1.0 - phase)
    a_mask = smoothstep(0.18, 0.25, dist_from_z)

    h_dip = math.exp(-((phase - 0.50) / 0.065) ** 2) * 0.007
    m_crest = math.exp(-((phase - 0.50) / 0.018) ** 2) * 0.005

    r_i = 0.122
    r_a = 0.143
    r = lerp(r_i, r_a, a_mask) - h_dip + m_crest

    if dist_from_z < 0.215:
        band_kind = 1
    elif abs(phase - 0.50) < 0.065:
        band_kind = 2
    else:
        band_kind = 0
    return r, band_kind


def build_extracted_myofibril_core(mat_a_band, mat_i_band, mat_h_zone, mat_sarcolemma):
    bm = bmesh.new()

    nx = 128
    nt = 36
    x_start = MYOFIBRIL_X_START
    x_end = MYOFIBRIL_X_END

    rings = []
    ring_band_kinds = []

    for ix in range(nx + 1):
        fu = ix / nx
        x = lerp(x_start, x_end, fu)
        r_sarc, band_kind = eval_sarcomere_profile(x)

        if x < 0.55:
            t = smoothstep(0.46, 0.55, x)
            r = lerp(0.126, r_sarc, t)
            band_kind = 1
        elif x > 1.355:
            t = smoothstep(1.355, x_end, x)
            r = lerp(r_sarc, 0.118, t)
            band_kind = 1
        else:
            r = r_sarc

        ring = []
        for it in range(nt):
            ang = (it / nt) * math.tau
            fil_flute = 0.0024 * math.cos(ang * 18.0) if band_kind == 0 else 0.0010 * math.cos(ang * 18.0)
            rr = r + fil_flute
            p = Vector((x, MYOFIBRIL_Y + rr * math.sin(ang), MYOFIBRIL_Z + rr * math.cos(ang))) - MYOFIBRIL_ORIGIN
            ring.append(bm.verts.new(p))
        rings.append(ring)
        ring_band_kinds.append(band_kind)

    for ix in range(nx):
        rA, rB = rings[ix], rings[ix + 1]
        mi = ring_band_kinds[ix]
        for it in range(nt):
            itn = (it + 1) % nt
            bm.faces.new((rA[it], rB[it], rB[itn], rA[itn])).material_index = mi

    # Left cap tucked deeply inside hero fascicle
    v_cl = bm.verts.new(Vector((x_start - 0.02, MYOFIBRIL_Y, MYOFIBRIL_Z)) - MYOFIBRIL_ORIGIN)
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((rings[0][itn], v_cl, rings[0][it])).material_index = 1

    # Distal (+X) anatomical cross-section face: clean beveled sarcolemma rim + recessed matrix + 7 packed 3D sub-myofibril rods!
    c_end = Vector((x_end, MYOFIBRIL_Y, MYOFIBRIL_Z)) - MYOFIBRIL_ORIGIN
    bev_r = []
    for it in range(nt):
        v0 = rings[-1][it].co
        bev_r.append(bm.verts.new(Vector((c_end.x + 0.010, lerp(c_end.y, v0.y, 0.89), lerp(c_end.z, v0.z, 0.89)))))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((rings[-1][it], bev_r[it], bev_r[itn], rings[-1][itn])).material_index = 3
    v_cr = bm.verts.new(c_end + Vector((0.008, 0.0, 0.0)))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((bev_r[it], v_cr, bev_r[itn])).material_index = 2

    # 7 sculpted low-relief packed sub-myofibril bundles protruding slightly on the distal cross-section face!
    sub_offsets = [(0.0, 0.0, 0.030, 0.026)]
    for k in range(6):
        ang = (k / 6.0) * math.tau + 0.25
        sub_offsets.append((0.068 * math.sin(ang), 0.068 * math.cos(ang), 0.028, 0.020 + 0.006 * (k % 2)))
    for dy, dz, sr, slen in sub_offsets:
        p0 = c_end + Vector((0.004, dy, dz))
        p1 = c_end + Vector((0.004 + slen, dy, dz))
        add_tube_to_bmesh(bm, [p0, p1], [sr, sr * 0.94], ring_steps=12, mat_idx=0, cap_start=False, cap_end=True)

    # Sculpted partially peeled-back Sarcolemma sheath cuff (x = 0.50 .. 0.625)
    ns_sarc = 12
    na_sarc = 22
    s_outer = []
    s_inner = []
    for ix in range(ns_sarc + 1):
        fu = ix / ns_sarc
        x = lerp(0.50, 0.625, fu)
        flare = 0.012 * smoothstep(0.5, 1.0, fu) ** 1.5
        r_in_s = 0.148 + flare
        r_out_s = r_in_s + 0.012
        half_gap = lerp(0.20 * math.pi, 0.60 * math.pi, smoothstep(0.1, 1.0, fu))
        ta = half_gap
        tb = math.tau - half_gap
        orow = []
        irow = []
        for j in range(na_sarc + 1):
            ang = lerp(ta, tb, j / na_sarc)
            orow.append(bm.verts.new(Vector((x, MYOFIBRIL_Y + r_out_s * math.sin(ang), MYOFIBRIL_Z + r_out_s * math.cos(ang))) - MYOFIBRIL_ORIGIN))
            irow.append(bm.verts.new(Vector((x, MYOFIBRIL_Y + r_in_s * math.sin(ang), MYOFIBRIL_Z + r_in_s * math.cos(ang))) - MYOFIBRIL_ORIGIN))
        s_outer.append(orow)
        s_inner.append(irow)

    for ix in range(ns_sarc):
        for j in range(na_sarc):
            bm.faces.new((s_outer[ix][j], s_outer[ix + 1][j], s_outer[ix + 1][j + 1], s_outer[ix][j + 1])).material_index = 3
            bm.faces.new((s_inner[ix][j + 1], s_inner[ix + 1][j + 1], s_inner[ix + 1][j], s_inner[ix][j])).material_index = 3
        bm.faces.new((s_outer[ix][0], s_inner[ix][0], s_inner[ix + 1][0], s_outer[ix + 1][0])).material_index = 3
        bm.faces.new((s_outer[ix][-1], s_outer[ix + 1][-1], s_inner[ix + 1][-1], s_inner[ix][-1])).material_index = 3
    for j in range(na_sarc):
        bm.faces.new((s_outer[-1][j], s_inner[-1][j], s_inner[-1][j + 1], s_outer[-1][j + 1])).material_index = 3
        bm.faces.new((s_outer[0][j + 1], s_inner[0][j + 1], s_inner[0][j], s_outer[0][j])).material_index = 3

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Extracted_Myofibril_Core")
    bm.to_mesh(mesh)
    bm.free()

    def myofibril_vcol(co, nrm, mi):
        ang = math.atan2(co.y, co.z)
        fine = 0.045 * math.cos(ang * 18.0)
        if mi == 0:
            v = clamp(0.88 + fine, 0.76, 1.0)
            return (v, v * 0.88, v * 0.84)
        elif mi == 1:
            v = clamp(0.95 + fine * 0.6, 0.85, 1.0)
            return (v, v * 0.93, v * 0.89)
        elif mi == 2:
            return (0.80, 0.72, 0.70)
        else:
            return (0.95, 0.93, 0.89)

    apply_vertex_color_fn(mesh, myofibril_vcol)
    obj = bpy.data.objects.new("Extracted_Myofibril_Core", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = MYOFIBRIL_ORIGIN
    obj.data.materials.append(mat_a_band)
    obj.data.materials.append(mat_i_band)
    obj.data.materials.append(mat_h_zone)
    obj.data.materials.append(mat_sarcolemma)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Sarcomere_ZLine_Bands (3D Z-Disc Rings + Unobstructed Zigzag Microtear Zone)
# =============================================================================

def add_zline_ring_to_bmesh(
    bm: bmesh.types.BMesh,
    x_center: float,
    is_microtear: bool,
    mat_idx: int,
    seed: float = 0.0,
):
    n_u = 48
    n_v = 10
    r_inner = 0.119
    r_outer = 0.153 if is_microtear else 0.149
    half_w = 0.012 if is_microtear else 0.010

    rings = []
    for iu in range(n_u):
        ang = (iu / n_u) * math.tau
        ant_w = smoothstep(0.15, 0.85, math.cos(ang))

        if is_microtear:
            zigzag = 0.022 * math.sin(ang * 10.0 + seed) * ant_w
            rad_swell = 0.005 * abs(math.sin(ang * 5.0 + seed)) * ant_w
            w_local = half_w * (1.0 + 0.32 * ant_w)
        else:
            zigzag = 0.002 * math.sin(ang * 12.0 + seed)
            rad_swell = 0.0
            w_local = half_w

        r_mid = 0.5 * (r_inner + r_outer + rad_swell)
        r_amp = 0.5 * ((r_outer + rad_swell) - r_inner)

        ring = []
        for iv in range(n_v):
            phi = (iv / n_v) * math.tau
            cp = math.cos(phi)
            sp = math.sin(phi)
            rr = r_mid + r_amp * (math.copysign(abs(cp) ** 0.72, cp))
            xx = x_center + zigzag + w_local * (math.copysign(abs(sp) ** 0.72, sp))
            p = Vector((xx, MYOFIBRIL_Y + rr * math.sin(ang), MYOFIBRIL_Z + rr * math.cos(ang))) - MYOFIBRIL_ORIGIN
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iu in range(n_u):
        iun = (iu + 1) % n_u
        for iv in range(n_v):
            ivn = (iv + 1) % n_v
            bm.faces.new((rings[iu][iv], rings[iun][iv], rings[iun][ivn], rings[iu][ivn])).material_index = mat_idx

    if is_microtear:
        for k in range(5):
            ang = lerp(-0.55, 0.55, k / 4.0)
            r_t = 0.150
            y_t = MYOFIBRIL_Y + r_t * math.sin(ang)
            z_t = MYOFIBRIL_Z + r_t * math.cos(ang)
            pts = [
                Vector((x_center - 0.034, y_t, z_t)) - MYOFIBRIL_ORIGIN,
                Vector((x_center, y_t + 0.008 * math.sin(k * 2.1 + seed), z_t + 0.006)) - MYOFIBRIL_ORIGIN,
                Vector((x_center + 0.034, y_t, z_t)) - MYOFIBRIL_ORIGIN,
            ]
            add_tube_to_bmesh(bm, pts, [0.0042, 0.0056, 0.0042], ring_steps=8, mat_idx=mat_idx)


def build_sarcomere_zline_bands(mat_z_normal, mat_z_microtear):
    bm = bmesh.new()

    for idx, zx in enumerate(ZLINE_XS):
        is_tear = idx in (2, 3)
        add_zline_ring_to_bmesh(
            bm,
            x_center=zx,
            is_microtear=is_tear,
            mat_idx=1 if is_tear else 0,
            seed=idx * 1.7 + 0.5,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Sarcomere_ZLine_Bands")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Sarcomere_ZLine_Bands", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = MYOFIBRIL_ORIGIN
    obj.data.materials.append(mat_z_normal)
    obj.data.materials.append(mat_z_microtear)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Microtear_Edema_Zone (Clean Interstitial Exudate & Inferior Swelling Halo)
# =============================================================================

def add_organic_edema_pillow(
    bm: bmesh.types.BMesh,
    center_world: Vector,
    radii: tuple[float, float, float],
    seed: float = 0.0,
    mat_idx: int = 0,
):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    verts = ret["verts"]
    rx, ry, rz = radii
    for v in verts:
        n = v.co.normalized()
        wobble = 1.0 + 0.07 * math.sin(n.x * 4.2 + seed) * math.cos(n.y * 4.0 - seed) + 0.04 * math.sin(n.z * 4.8 + seed)
        p = Vector((n.x * rx * wobble, n.y * ry * wobble, n.z * rz * wobble))
        v.co = (center_world - EDEMA_ORIGIN) + p
    vert_set = set(verts)
    for f in bm.faces:
        if all(v in vert_set for v in f.verts):
            f.material_index = mat_idx


def build_microtear_edema_zone(mat_edema):
    bm = bmesh.new()

    # 1) Cohesive interstitial exudate crescent nestled cleanly in the inter-fascicular cleft
    #    underneath the emerging hero myofibril (x = 0.34 .. 0.68), zero clipping or awkward protrusion!
    add_organic_edema_pillow(bm, Vector((0.50, -0.18, 0.21)), (0.19, 0.095, 0.088), seed=1.2, mat_idx=0)
    add_organic_edema_pillow(bm, Vector((0.36, -0.22, 0.25)), (0.12, 0.075, 0.068), seed=2.4, mat_idx=0)

    # 2) Refined translucent hyperemic exudate halo hugging strictly the INFERIOR flank beneath the
    #    microtear Z-lines (ang from -0.78*pi to -0.18*pi -> leaves the +Z front golden zigzag Z-lines 100% crisp & clear!)
    nx = 20
    na = 18
    x0, x1 = 0.86, 1.24
    r_in = 0.168
    r_out = 0.205
    ang_a = -0.82 * math.pi
    ang_b = -0.16 * math.pi

    outer_rows = []
    inner_rows = []
    for ix in range(nx + 1):
        fu = ix / nx
        x = lerp(x0, x1, fu)
        env_x = math.sin(fu * math.pi) ** 0.55
        orow = []
        irow = []
        for j in range(na + 1):
            fj = j / na
            ang = lerp(ang_a, ang_b, fj)
            env_a = math.sin(fj * math.pi) ** 0.55
            thick = (r_out - r_in) * env_x * env_a
            ro = r_in + thick
            ri = r_in + 0.002 * (1.0 - env_x * env_a)
            orow.append(bm.verts.new(Vector((x, MYOFIBRIL_Y + ro * math.sin(ang), MYOFIBRIL_Z + ro * math.cos(ang))) - EDEMA_ORIGIN))
            irow.append(bm.verts.new(Vector((x, MYOFIBRIL_Y + ri * math.sin(ang), MYOFIBRIL_Z + ri * math.cos(ang))) - EDEMA_ORIGIN))
        outer_rows.append(orow)
        inner_rows.append(irow)

    for ix in range(nx):
        for j in range(na):
            bm.faces.new((outer_rows[ix][j], outer_rows[ix + 1][j], outer_rows[ix + 1][j + 1], outer_rows[ix][j + 1])).material_index = 0
            bm.faces.new((inner_rows[ix][j + 1], inner_rows[ix + 1][j + 1], inner_rows[ix + 1][j], inner_rows[ix][j])).material_index = 0
        bm.faces.new((outer_rows[ix][0], inner_rows[ix][0], inner_rows[ix + 1][0], outer_rows[ix + 1][0])).material_index = 0
        bm.faces.new((outer_rows[ix][-1], outer_rows[ix + 1][-1], inner_rows[ix + 1][-1], inner_rows[ix][-1])).material_index = 0
    for j in range(na):
        bm.faces.new((outer_rows[0][j + 1], inner_rows[0][j + 1], inner_rows[0][j], outer_rows[0][j])).material_index = 0
        bm.faces.new((outer_rows[-1][j], inner_rows[-1][j], inner_rows[-1][j + 1], outer_rows[-1][j + 1])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Microtear_Edema_Zone")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Microtear_Edema_Zone", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = EDEMA_ORIGIN
    obj.data.materials.append(mat_edema)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Capillary_Microvascular_Net (Snug Contour-Hugging Arteriole & Venule Arcade)
# =============================================================================

def belly_anterior_pt(x: float, ang_deg: float, clearance: float = 0.018) -> Vector:
    """
    Places a vessel control point snugly at `clearance` outside the exact packed anterior fascicle envelope:
    front-most fascicle (ang~0 deg) reaches ~0.91*r_belly, upper/lower anterior fascicles (±45 deg) reach ~0.85*r_belly.
    Guarantees zero clipping AND zero floating gap from all 4 views!
    """
    ang = math.radians(ang_deg)
    r_belly = muscle_belly_outer_radius(min(x, 0.22)) - 0.056
    env_scale = lerp(0.935, 0.855, clamp(abs(ang_deg) / 48.0, 0.0, 1.0))
    r = r_belly * env_scale + clearance
    return Vector((x, r * math.sin(ang), r * math.cos(ang)))


def build_capillary_microvascular_net(mat_artery, mat_vein):
    bm = bmesh.new()

    # A. Main Nutrient Arteriole (#B84A39) hugging the inferior-anterior perimysial cleft -> myofibril lower-anterior flank
    art_main_ctrl = [
        belly_anterior_pt(-0.74, -46.0, 0.024),
        belly_anterior_pt(-0.46, -42.0, 0.022),
        belly_anterior_pt(-0.14, -38.0, 0.022),
        belly_anterior_pt( 0.16, -34.0, 0.024),
        Vector((0.46, -0.18, 0.25)),
        Vector((0.74, -0.15, 0.21)),
        Vector((1.02, -0.16, 0.19)),
        Vector((1.26, -0.15, 0.18)),
    ]
    art_main_pts = sample_curve(art_main_ctrl, steps=42)
    art_main_r = [lerp(0.020, 0.0085, i / 42) for i in range(43)]
    add_tube_to_bmesh(bm, art_main_pts, art_main_r, ring_steps=12, mat_idx=0)

    # B. Wavy Anterior Fascicle Groove Arteriole Branch weaving naturally between middle & upper anterior fascicles
    art_mid_ctrl = [
        belly_anterior_pt(-0.46, -42.0, 0.022),
        belly_anterior_pt(-0.34, -14.0, 0.022),
        belly_anterior_pt(-0.18,  14.0, 0.024),
        belly_anterior_pt( 0.04,  24.0, 0.022),
        belly_anterior_pt( 0.26,  18.0, 0.024),
        Vector((0.46,  0.09, 0.26)),
    ]
    art_mid_pts = sample_curve(art_mid_ctrl, steps=28)
    art_mid_r = [lerp(0.014, 0.0075, i / 28) for i in range(29)]
    add_tube_to_bmesh(bm, art_mid_pts, art_mid_r, ring_steps=10, mat_idx=0)

    # C. Delicate Anastomosing Capillary Loops wrapping intimately around the myofibril (at x=0.66 and x=1.26,
    #    keeping the NMJ at x=0.72..0.88 and zigzag Z-lines at x=0.97..1.16 100% clean & unobstructed!)
    cap_loop_1 = sample_curve([
        Vector((0.64, -0.15, 0.22)),
        Vector((0.66, -0.05, 0.285)),
        Vector((0.65,  0.07, 0.265)),
        Vector((0.62,  0.14, 0.16)),
    ], steps=14)
    add_tube_to_bmesh(bm, cap_loop_1, [0.0068] * 15, ring_steps=8, mat_idx=0)

    cap_loop_2 = sample_curve([
        Vector((1.26, -0.15, 0.18)),
        Vector((1.28, -0.04, 0.275)),
        Vector((1.27,  0.07, 0.255)),
        Vector((1.24,  0.13, 0.15)),
    ], steps=14)
    add_tube_to_bmesh(bm, cap_loop_2, [0.0065] * 15, ring_steps=8, mat_idx=1)

    # D. Paired Venule Arcade (#3A6B7C) running cleanly along the SUPERIOR-POSTERIOR flank of the myofibril
    #    (z ~ 0.14..0.16, y ~ +0.14..+0.15 -> ZERO collision with the NMJ sitting on the anterior-superior face!),
    #    then hugging the upper-anterior fascicle groove back toward the proximal tendon!
    vein_main_ctrl = [
        Vector((1.24,  0.13, 0.15)),
        Vector((1.02,  0.14, 0.12)),
        Vector((0.80,  0.14, 0.10)),
        Vector((0.62,  0.14, 0.16)),
        Vector((0.40,  0.18, 0.28)),
        belly_anterior_pt( 0.14,  38.0, 0.022),
        belly_anterior_pt(-0.18,  42.0, 0.022),
        belly_anterior_pt(-0.48,  44.0, 0.022),
        belly_anterior_pt(-0.74,  48.0, 0.024),
    ]
    vein_main_pts = sample_curve(vein_main_ctrl, steps=44)
    vein_main_r = [lerp(0.0085, 0.021, i / 44) for i in range(45)]
    add_tube_to_bmesh(bm, vein_main_pts, vein_main_r, ring_steps=12, mat_idx=1)

    # E. Inferior Companion Venule hugging right beside the main arteriole (zero overlap, snug to belly)
    vein_inf_ctrl = [
        Vector((0.44, -0.23, 0.24)),
        belly_anterior_pt( 0.14, -44.0, 0.022),
        belly_anterior_pt(-0.18, -48.0, 0.022),
        belly_anterior_pt(-0.50, -51.0, 0.022),
        belly_anterior_pt(-0.76, -54.0, 0.024),
    ]
    vein_inf_pts = sample_curve(vein_inf_ctrl, steps=26)
    vein_inf_r = [lerp(0.009, 0.018, i / 26) for i in range(27)]
    add_tube_to_bmesh(bm, vein_inf_pts, vein_inf_r, ring_steps=10, mat_idx=1)

    # F. Subtle Sinusoidal Inter-Fascicular Venule Anastomosis hugging the anterior fascicle valley (zero straight cage!)
    vein_wave_ctrl = [
        belly_anterior_pt(-0.18,  42.0, 0.022),
        belly_anterior_pt(-0.10,  16.0, 0.020),
        belly_anterior_pt(-0.02, -14.0, 0.020),
        belly_anterior_pt( 0.14, -44.0, 0.022),
    ]
    vein_wave_pts = sample_curve(vein_wave_ctrl, steps=20)
    add_tube_to_bmesh(bm, vein_wave_pts, [0.0075] * 21, ring_steps=8, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Capillary_Microvascular_Net")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Capillary_Microvascular_Net", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Motor_Nerve_NMJ (Alpha-Motor Neuron Axon + Flush 3D Arborescent Endplates)
# =============================================================================

def add_synaptic_bouton(bm: bmesh.types.BMesh, pos_local: Vector, radius: float, mat_idx: int):
    ret = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=radius)
    for v in ret["verts"]:
        v.co = pos_local + Vector((v.co.x * 1.18, v.co.y * 0.76, v.co.z * 1.05))
    vert_set = set(ret["verts"])
    for f in bm.faces:
        if all(v in vert_set for v in f.verts):
            f.material_index = mat_idx


def build_motor_nerve_nmj(mat_axon, mat_bouton, mat_endplate_pad):
    bm = bmesh.new()

    # A. Main Descending Myelinated Alpha-Motor Axon with 3 crisp Nodes of Ranvier
    axon_ctrl = [
        (0.32, 0.86, 0.10),
        (0.41, 0.68, 0.15),
        (0.49, 0.50, 0.20),
        (0.56, 0.35, 0.23),
    ]
    axon_pts = [p - NMJ_ORIGIN for p in sample_curve(axon_ctrl, steps=30)]
    axon_r = []
    for i in range(31):
        fu = i / 30
        base_r = lerp(0.034, 0.023, fu)
        node_pinch = 1.0 - 0.24 * (
            math.exp(-((fu - 0.22) / 0.035) ** 2)
            + math.exp(-((fu - 0.54) / 0.035) ** 2)
            + math.exp(-((fu - 0.83) / 0.035) ** 2)
        )
        axon_r.append(base_r * node_pinch)
    add_tube_to_bmesh(bm, axon_pts, axon_r, ring_steps=14, mat_idx=0)

    # B. Primary Hero NMJ centered over Sarcomere #2 (x = 0.70 .. 0.86) — completely clear of the golden zigzag Z-lines (x=0.97, 1.16)
    #    and completely clear of the superior-posterior venule!
    branch1_ctrl = [
        (0.56, 0.35, 0.23),
        (0.65, 0.24, 0.25),
        (0.73, 0.16, 0.23),
        (0.78, 0.125, 0.21),
    ]
    b1_pts = [p - NMJ_ORIGIN for p in sample_curve(branch1_ctrl, steps=18)]
    b1_r = [lerp(0.020, 0.012, i / 18) for i in range(19)]
    add_tube_to_bmesh(bm, b1_pts, b1_r, ring_steps=12, mat_idx=0)

    # Motor endplate sole-plate cushion flush on upper-anterior myofibril surface (r ~ 0.145, ang ~ 52 deg)
    sole_ang = math.radians(52.0)
    sole_r = 0.144
    sole_center = Vector((0.78, MYOFIBRIL_Y + sole_r * math.sin(sole_ang), MYOFIBRIL_Z + sole_r * math.cos(sole_ang))) - NMJ_ORIGIN
    ret_sole = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    for v in ret_sole["verts"]:
        v.co = sole_center + Vector((v.co.x * 0.095, v.co.y * 0.016, v.co.z * 0.056))
    sole_set = set(ret_sole["verts"])
    for f in bm.faces:
        if all(v in sole_set for v in f.verts):
            f.material_index = 2

    # 6 sculpted synaptic boutons directly seated on the upper-anterior myofibril sarcolemma
    hub1 = Vector((0.78, 0.125, 0.21))
    bouton_angles_1 = [
        (0.70, 56.0, 0.017),
        (0.74, 42.0, 0.018),
        (0.78, 34.0, 0.019),
        (0.83, 44.0, 0.018),
        (0.86, 58.0, 0.017),
        (0.78, 66.0, 0.016),
    ]
    for bx, b_deg, br in bouton_angles_1:
        ba = math.radians(b_deg)
        r_surf = 0.147
        end_w = Vector((bx, MYOFIBRIL_Y + r_surf * math.sin(ba), MYOFIBRIL_Z + r_surf * math.cos(ba)))
        mid_w = 0.5 * (hub1 + end_w) + Vector((0.0, 0.012, 0.010))
        twig_pts = [p - NMJ_ORIGIN for p in sample_curve([hub1, mid_w, end_w], steps=8)]
        add_tube_to_bmesh(bm, twig_pts, [lerp(0.010, 0.0065, i / 8) for i in range(9)], ring_steps=8, mat_idx=1)
        add_synaptic_bouton(bm, end_w - NMJ_ORIGIN, br, mat_idx=1)

    # C. Secondary Motor Branch seated FLUSH on the upper-anterior muscle fascicle (x ~ 0.26, y_norm=0.49, z_norm=0.34 -> center y=0.22, z=0.15, r~0.115)
    #    Top-front surface of that upper-anterior fascicle at x=0.26 is near (0.26, 0.28, 0.24)
    hub2 = Vector((0.28, 0.30, 0.26))
    branch2_ctrl = [
        (0.56, 0.35, 0.23),
        (0.45, 0.35, 0.27),
        (0.35, 0.33, 0.28),
        hub2,
    ]
    b2_pts = [p - NMJ_ORIGIN for p in sample_curve(branch2_ctrl, steps=16)]
    b2_r = [lerp(0.016, 0.010, i / 16) for i in range(17)]
    add_tube_to_bmesh(bm, b2_pts, b2_r, ring_steps=10, mat_idx=0)

    # 4 synaptic boutons seated directly onto the upper-anterior fascicle surface (zero floating!)
    bouton_targets_2 = [
        (0.22, 0.26, 0.26, 0.015),
        (0.26, 0.23, 0.27, 0.016),
        (0.31, 0.24, 0.26, 0.015),
        (0.29, 0.29, 0.23, 0.014),
    ]
    for bx, by, bz, br in bouton_targets_2:
        end_w = Vector((bx, by, bz))
        mid_w = 0.5 * (hub2 + end_w) + Vector((0.0, 0.008, 0.008))
        twig_pts = [p - NMJ_ORIGIN for p in sample_curve([hub2, mid_w, end_w], steps=6)]
        add_tube_to_bmesh(bm, twig_pts, [lerp(0.0085, 0.0055, i / 6) for i in range(7)], ring_steps=8, mat_idx=1)
        add_synaptic_bouton(bm, end_w - NMJ_ORIGIN, br, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Motor_Nerve_NMJ")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Motor_Nerve_NMJ", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = NMJ_ORIGIN
    obj.data.materials.append(mat_axon)
    obj.data.materials.append(mat_bouton)
    obj.data.materials.append(mat_endplate_pad)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Build, Diagnostics, Export & 4-View Headless Cycles Preview Renderer
# =============================================================================

def build_muscle(
    output_path: str,
    preview_front: str | None = None,
    preview_oblique: str | None = None,
    preview_side: str | None = None,
    preview_back: str | None = None,
):
    clear_scene()

    # Style A Precision Biological Atlas Low-Saturation Organic Palette
    mat_tendon = make_material("Tendon_Collagen", hex_rgb("#EAE3D5"), roughness=0.40, coat=0.24, use_vertex_color=True)
    mat_tendon_cut = make_material("Tendon_Cut", hex_rgb("#DFD5C3"), roughness=0.46, coat=0.14, use_vertex_color=True)

    mat_epi_outer = make_material("Epimysium_Outer", hex_rgb("#E5DFD2"), roughness=0.44, coat=0.22, use_vertex_color=True)
    mat_epi_inner = make_material("Epimysium_Inner", hex_rgb("#D8CFC0"), roughness=0.48, coat=0.14, use_vertex_color=True)
    mat_epi_rim = make_material("Epimysium_Bevel_Rim", hex_rgb("#EFEAE0"), roughness=0.40, coat=0.18, use_vertex_color=True)

    mat_muscle = make_material("Muscle_Fascicle", hex_rgb("#B85A4D"), roughness=0.42, coat=0.24, use_vertex_color=True)
    mat_perimysium = make_material("Perimysium_Rim", hex_rgb("#DFD5C8"), roughness=0.44, coat=0.16, use_vertex_color=True)
    mat_cut_face = make_material("Fascicle_Cross_Section", hex_rgb("#C96B5D"), roughness=0.46, coat=0.18, use_vertex_color=True)

    mat_a_band = make_material("Sarcomere_A_Band", hex_rgb("#A6483E"), roughness=0.38, coat=0.26, use_vertex_color=True)
    mat_i_band = make_material("Sarcomere_I_Band", hex_rgb("#D68675"), roughness=0.44, coat=0.18, use_vertex_color=True)
    mat_h_zone = make_material("Sarcomere_H_Zone", hex_rgb("#8C3D35"), roughness=0.42, coat=0.20, use_vertex_color=True)
    mat_sarcolemma = make_material("Sarcolemma_Cuff", hex_rgb("#E8E1D4"), roughness=0.38, coat=0.28, use_vertex_color=True)

    mat_z_normal = make_material("ZLine_Normal", hex_rgb("#E2CFA0"), roughness=0.34, coat=0.28)
    mat_z_microtear = make_material(
        "ZLine_Microtear",
        hex_rgb("#D49E3A"),
        roughness=0.28,
        coat=0.36,
        emission=hex_rgb("#C98E28"),
        emission_strength=0.18,
    )

    mat_edema = make_material(
        "Microtear_Edema",
        hex_rgb("#C85A48"),
        roughness=0.18,
        alpha=0.45,
        emission=hex_rgb("#B84A39"),
        emission_strength=0.10,
        coat=0.42,
    )

    mat_artery = make_material("Capillary_Arteriole", hex_rgb("#B84A39"), roughness=0.34, coat=0.28)
    mat_vein = make_material("Capillary_Venule", hex_rgb("#3A6B7C"), roughness=0.36, coat=0.26)

    mat_axon = make_material("Motor_Axon", hex_rgb("#D9AE4E"), roughness=0.34, coat=0.30)
    mat_bouton = make_material(
        "NMJ_Boutons",
        hex_rgb("#DFB654"),
        roughness=0.28,
        coat=0.36,
        emission=hex_rgb("#C89830"),
        emission_strength=0.14,
    )
    mat_endplate_pad = make_material("NMJ_Soleplate", hex_rgb("#D9B8A6"), roughness=0.44, coat=0.18)

    # Build all 8 named anatomical meshes
    build_epimysium_fascia_sheath(mat_epi_outer, mat_epi_inner, mat_epi_rim)
    build_muscle_fascicle_bundle(mat_muscle, mat_perimysium, mat_cut_face)
    build_extracted_myofibril_core(mat_a_band, mat_i_band, mat_h_zone, mat_sarcolemma)
    build_sarcomere_zline_bands(mat_z_normal, mat_z_microtear)
    build_microtear_edema_zone(mat_edema)
    build_capillary_microvascular_net(mat_artery, mat_vein)
    build_motor_nerve_nmj(mat_axon, mat_bouton, mat_endplate_pad)
    build_tendon_attachment_end(mat_tendon, mat_tendon_cut)

    # Ensure world matrices are fully updated before computing BBox diagnostics
    bpy.context.view_layer.update()

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Muscle Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Muscle BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Muscle GLB -> {output_path} ({size_kb:.1f} KB)")

    if any((preview_front, preview_oblique, preview_side, preview_back)):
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

    cam_target = Vector((-0.02, 0.06, 0.05))
    add_area_light("KeyLight",  ( 3.8,  3.2,  5.4), cam_target, 300.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-4.4, -0.8,  4.2), cam_target, 165.0, 5.2, "#E8F1F5")
    add_area_light("RimLight",  ( 0.4,  3.6, -5.0), cam_target, 185.0, 4.8, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 52.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    views = [
        (preview_front,   Vector((-0.02,  0.08,  4.85)), "Front"),
        (preview_oblique, Vector(( 2.75,  0.90,  3.85)), "Oblique"),
        (preview_side,    Vector(( 4.55,  0.22,  0.85)), "Side"),
        (preview_back,    Vector((-0.30,  3.25, -3.65)), "BackTop"),
    ]
    for path, pos, label in views:
        if path:
            cam_obj.matrix_world = look_at_y_up(pos, cam_target)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            scene.render.filepath = path
            bpy.ops.render.render(write_still=True)
            print(f"[NH MNK] Rendered Muscle {label} Preview -> {path}")


if __name__ == "__main__":
    argv = sys.argv
    default_out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "muscle.glb")
    )
    env_out = os.environ.get("NH_MNK_MODEL_OUT", "").strip()
    out = env_out if env_out else default_out
    positional_out = None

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
                positional_out = extra[i]
                i += 1

    if positional_out:
        out = positional_out

    build_muscle(
        out,
        preview_front=prev_front,
        preview_oblique=prev_oblique,
        preview_side=prev_side,
        preview_back=prev_back,
    )
