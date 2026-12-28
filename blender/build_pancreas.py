"""
NH MNK - Procedural 3D Pancreas (Head/Neck/Body/Tail Cutaway), Duodenum & Ampulla of Vater,
and Magnified Islet of Langerhans Beta-Cell Cluster (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Common bile duct descending from liver, splenic artery crest, magnified Islet window
  - -Y = Inferior (Down): Duodenal horizontal loop & uncinate process
  - -X = Viewer's LEFT (Anatomical Right): C-shaped duodenum cutaway, Ampulla of Vater / Sphincter of Oddi, pancreatic head
  - +X = Viewer's RIGHT (Anatomical Left): Lobulated pancreatic body & tapering tail + magnified Islet of Langerhans beta-cell cluster
  - +Z = Anterior (Front): Precision beveled cutaway exposing the Main Pancreatic Duct (Wirsung) & biliary common channel

Exact 8 Named Meshes:
  1. Duodenum_C_Loop            (origin [0, 0, 0])          - Sculpted C-loop duodenum with beveled anterior window & mucosal plicae
  2. Biliary_Duct_Tree          (origin [0, 0, 0])          - Pine-green common bile duct + cystic duct stub converging into ampulla
  3. Pancreas_Parenchyma_Shell  (origin [0.06, 0.02, 0.00]) - Lobulated head/neck/body/tail parenchyma shell + rounded beveled cut face
  4. Main_Pancreatic_Duct       (origin [0, 0, 0])          - Full-length Wirsung main duct + 14 herringbone interlobular branches + Santorini duct
  5. Vater_Ampulla_Sphincter    (origin [-0.84, -0.26, 0.28])- Major duodenal papilla & muscular Sphincter of Oddi collar
  6. Gallstone_Impaction_Plug   (origin [-0.84, -0.26, 0.30])- Faceted cholesterol/pigment gallstone & biliary sludge plug at ampulla mouth
  7. Pancreatic_Vascular_Bed    (origin [0, 0, 0])          - Tortuous splenic artery (#B84A39) & splenic/portal venous arcade (#3A6B7C)
  8. Islet_Beta_Cluster         (origin [0.84, 0.66, 0.44]) - Magnified Islet of Langerhans: brass atlas ring, 22 beta cells, 8 alpha cells & micro-capillary

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Pancreatic Tail Tip:        [ 1.38,  0.34,  0.16]
  - Pancreatic Head Center:     [-0.56, -0.26,  0.22]
  - Vater Ampulla / Oddi:       [-0.84, -0.26,  0.28]
  - Magnified Islet Center:     [ 0.84,  0.66,  0.44]
  - Exocrine Wirsung Duct Flow: [( 1.34, 0.32, 0.24), ( 0.72, 0.22, 0.28), ( 0.10, 0.08, 0.30), (-0.44, -0.14, 0.30), (-0.80, -0.26, 0.30), (-1.12, -0.34, 0.24)]
  - Bile Duct Inflow Curve:     [(-0.74, 1.06, -0.10), (-0.68, 0.56, 0.02), (-0.64, 0.06, 0.14), (-0.80, -0.26, 0.28)]
  - Endocrine Insulin Outflow:  [( 0.84, 0.66, 0.52), ( 0.46, 0.88, 0.34), (-0.08, 0.82, 0.20), (-0.54, 0.88, 0.16)]

5-Step Camera Presets (Three.js):
  - Step 01 (Dual Gland & Islet Beta Factory): pos ( 0.78,  0.42, 4.95), target ( 0.28,  0.22, 0.20)
  - Step 02 (Glucose Spike & Insulin Resist):  pos ( 1.48,  0.88, 2.75), target ( 0.82,  0.64, 0.44)
  - Step 03 (Exocrine Safety & Vater Ampulla): pos (-0.86, -0.12, 3.35), target (-0.54, -0.18, 0.24)
  - Step 04 (Binge Self-Digestion Crisis):     pos (-0.52, -0.05, 3.70), target (-0.28, -0.14, 0.24)
  - Step 05 (Global Atlas & ER Red Flags):     pos ( 0.12,  0.18, 5.75), target ( 0.04,  0.10, 0.16)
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


def add_ellipsoid_to_bmesh(
    bm: bmesh.types.BMesh,
    center: Vector,
    rx: float,
    ry: float,
    rz: float,
    u_steps: int = 20,
    v_steps: int = 14,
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
# Shared Anatomical Anchors
# =============================================================================

PANCREAS_ORIGIN = Vector((0.06, 0.02, 0.00))
VATER_ORIGIN = Vector((-0.84, -0.26, 0.28))
STONE_ORIGIN = Vector((-0.84, -0.26, 0.30))
ISLET_ORIGIN = Vector((0.86, 0.78, 0.44))


# =============================================================================
# 1. Duodenum_C_Loop (Sculpted C-Shaped Duodenum with Anterior Cutaway Window)
# =============================================================================

def build_duodenum_c_loop(mat_serosa, mat_mucosa, mat_cut_wall):
    bm = bmesh.new()

    # C-loop descending around the pancreatic head on viewer's LEFT (-X)
    duo_ctrl = [
        (-0.56,  0.54,  0.04),
        (-1.02,  0.48,  0.08),
        (-1.26,  0.08,  0.14),
        (-1.24, -0.44,  0.16),
        (-0.96, -0.84,  0.14),
        (-0.44, -0.94,  0.10),
        ( 0.04, -0.88,  0.04),
    ]
    n_seg = 64
    pts = sample_curve(duo_ctrl, steps=n_seg)
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))

    # Cutaway window opens anterior (+Z) wall along the descending & lower segments (t in [0.18, 0.78])
    # so the interior mucosal folds (plicae circulares) and Ampulla of Vater are crystal clear!
    arc_steps = 28
    outer_rows = []
    inner_rows = []

    for i, c in enumerate(pts):
        ft = i / n_seg
        # Smooth opening angle: closed tube at ends, wide anterior cutaway in middle descending loop
        open_mask = smoothstep(0.14, 0.28, ft) * (1.0 - smoothstep(0.66, 0.80, ft))
        # Open half-angle around +Z (from 0 -> 0.44*pi open)
        cut_half = 0.43 * math.pi * open_mask

        r_out = 0.295 + 0.025 * math.sin(ft * math.pi)
        wall_t = 0.056
        # Circular mucosal folds (plicae circulares) ripple on interior wall
        plica_wave = 0.018 * math.sin(ft * 26.0 * math.pi)

        # Build local frame where 'fwd' always aligns cleanly toward +Z (viewer)
        t_dir = tangents[i]
        z_ref = Vector((0.0, 0.0, 1.0))
        fwd = z_ref - t_dir * z_ref.dot(t_dir)
        if fwd.length < 1e-4:
            fwd = normals[i]
        fwd.normalize()
        side = t_dir.cross(fwd).normalized()

        o_row = []
        i_row = []
        # Sweep from +cut_half around the back to (2*pi - cut_half)
        ang_start = cut_half
        ang_end = math.tau - cut_half
        for j in range(arc_steps + 1):
            fj = j / arc_steps
            ang = lerp(ang_start, ang_end, fj)
            radial = fwd * math.cos(ang) + side * math.sin(ang)
            # Subtle outer haustration / smooth muscular wall
            ro = r_out + 0.008 * math.sin(ft * 14.0 * math.pi + ang * 2.0)
            ri = r_out - wall_t - plica_wave * (0.65 + 0.35 * math.sin(fj * math.pi))
            o_row.append(bm.verts.new(c + radial * ro))
            i_row.append(bm.verts.new(c + radial * ri))
        outer_rows.append((open_mask, o_row))
        inner_rows.append(i_row)

    for i in range(n_seg):
        _, oA = outer_rows[i]
        _, oB = outer_rows[i + 1]
        iA = inner_rows[i]
        iB = inner_rows[i + 1]
        for j in range(arc_steps):
            bm.faces.new((oA[j], oA[j + 1], oB[j + 1], oB[j])).material_index = 0
            bm.faces.new((iA[j + 1], iA[j], iB[j], iB[j + 1])).material_index = 1

        # Rounded cut-edge bridge along the anterior cutaway rim (j=0 and j=arc_steps)
        bm.faces.new((oA[0], oB[0], iB[0], iA[0])).material_index = 2
        bm.faces.new((oA[-1], iA[-1], iB[-1], oB[-1])).material_index = 2

    # Clean beveled end caps at proximal (duodenal bulb) and distal (jejunum junction) ends
    for end_i, flip in ((0, True), (n_seg, False)):
        _, oR = outer_rows[end_i]
        iR = inner_rows[end_i]
        for j in range(arc_steps):
            if flip:
                bm.faces.new((oR[j + 1], oR[j], iR[j], iR[j + 1])).material_index = 2
            else:
                bm.faces.new((oR[j], oR[j + 1], iR[j + 1], iR[j])).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Duodenum_C_Loop")
    bm.to_mesh(mesh)
    bm.free()

    def duo_vcol(co, nrm, mi):
        if mi == 0:
            v = lerp(0.88, 1.0, smoothstep(-1.0, 0.6, co.y))
            return (v, v * 0.94, v * 0.90)
        elif mi == 1:
            rib = 0.08 * math.sin(co.y * 28.0 + co.x * 16.0)
            v = clamp(0.88 + rib, 0.76, 0.98)
            return (v, v * 0.86, v * 0.82)
        else:
            return (0.98, 0.91, 0.85)

    apply_vertex_color_fn(mesh, duo_vcol)
    obj = bpy.data.objects.new("Duodenum_C_Loop", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_serosa)
    obj.data.materials.append(mat_mucosa)
    obj.data.materials.append(mat_cut_wall)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Biliary_Duct_Tree (Common Bile Duct + Cystic Neck Descending to Ampulla)
# =============================================================================

def build_biliary_duct_tree(mat_bile_duct):
    bm = bmesh.new()

    # Common Hepatic -> Common Bile Duct descending cleanly POSTERIOR (-Z) behind upper duodenum & pancreatic head to Vater Ampulla
    cbd_pts = sample_curve([
        (-0.68,  1.12, -0.34),
        (-0.68,  0.76, -0.32),
        (-0.66,  0.34, -0.26),
        (-0.68, -0.04, -0.04),
        (-0.80, -0.25,  0.22),
    ], steps=32)
    cbd_r = [lerp(0.064, 0.046, i / 32) for i in range(33)]
    add_tube_to_bmesh(bm, cbd_pts, cbd_r, ring_steps=16, mat_idx=0)

    # Short anatomical Cystic Duct & Gallbladder Neck stub branching cleanly posterior-superiorly (-X, +Y)
    cystic_pts = sample_curve([
        (-0.68,  0.70, -0.30),
        (-0.94,  0.78, -0.22),
        (-1.16,  0.90, -0.14),
    ], steps=18)
    cystic_r = [lerp(0.044, 0.062, i / 18) for i in range(19)]
    add_tube_to_bmesh(bm, cystic_pts, cystic_r, ring_steps=14, mat_idx=0)

    # Graceful small pear-shaped gallbladder fundus hint tucked upper-left behind duodenal bulb
    gb_rot = Matrix.Rotation(math.radians(-32.0), 3, 'Z')
    add_ellipsoid_to_bmesh(
        bm,
        Vector((-1.30, 0.98, -0.12)),
        rx=0.145,
        ry=0.22,
        rz=0.135,
        u_steps=22,
        v_steps=16,
        mat_idx=0,
        rot_mat=gb_rot,
    )

    # Left/Right hepatic duct Y-fork at superior tip
    lhd_pts = sample_curve([(-0.68, 1.06, -0.34), (-0.50, 1.24, -0.36)], steps=10)
    add_tube_to_bmesh(bm, lhd_pts, [lerp(0.052, 0.038, i / 10) for i in range(11)], ring_steps=12, mat_idx=0)
    rhd_pts = sample_curve([(-0.68, 1.06, -0.34), (-0.86, 1.22, -0.36)], steps=10)
    add_tube_to_bmesh(bm, rhd_pts, [lerp(0.052, 0.038, i / 10) for i in range(11)], ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Biliary_Duct_Tree")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Biliary_Duct_Tree", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bile_duct)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Pancreas_Parenchyma_Shell (Lobulated Head-Neck-Body-Tail + Beveled Cutaway)
# =============================================================================

def pancreas_spine_center(ft: float) -> Vector:
    """Centerline from Pancreatic Head (ft=0, -X lower) through Neck/Body to Tail (ft=1, +X upper)."""
    ctrl = [
        (-0.66, -0.34,  0.14),  # Head / Uncinate nestled inside duodenum C-loop
        (-0.32, -0.12,  0.16),  # Neck
        ( 0.24,  0.08,  0.14),  # Body
        ( 0.88,  0.24,  0.10),  # Distal Body
        ( 1.46,  0.34,  0.04),  # Tapering Tail toward spleen hilum
    ]
    return catmull_rom_sample(ctrl, ft)


def pancreas_profile_radii(ft: float) -> tuple[float, float]:
    """Returns (ry_vertical_halfheight, rz_thickness) along Head -> Tail."""
    # Head is tall & broad (ry ~ 0.44); neck narrows gently (0.31); body ~ 0.30; tail tapers cleanly to 0.11
    head_bulge = 0.16 * math.exp(-((ft - 0.06) / 0.14) ** 2)
    tail_taper = 1.0 - 0.68 * smoothstep(0.58, 1.0, ft)
    ry = (0.315 + head_bulge) * tail_taper
    rz = (0.245 + 0.06 * head_bulge) * (1.0 - 0.52 * smoothstep(0.65, 1.0, ft))
    return (ry, rz)


def build_pancreas_parenchyma_shell(mat_outer, mat_cut_face, mat_capsule_rim, mat_acini_nodule):
    bm = bmesh.new()

    # Build a thick, organically lobulated 3D pancreas with a recessed anterior (+Z) cutaway trough
    # so the entire Main Pancreatic Duct & acinar lobules sit clearly visible inside a sculpted recess!
    n_u = 64
    # Cross-section angles: posterior shell sweeps around -Z from top edge (+pi/2) -> back (pi) -> bottom (-pi/2),
    # and the front (+Z) is sculpted into a crisp beveled rim + recessed parenchyma cut-face!
    pts = [pancreas_spine_center(i / n_u) for i in range(n_u + 1)]
    tangents, _, _ = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))

    # 1. Construct the continuous 3D cross-sectional rings along head -> tail
    # Each ring has:
    #   - 18 posterior/top/bottom outer capsule vertices (from ang = 0.24*pi over top/back/bottom to 1.76*pi)
    #   - 2 beveled lip vertices on top edge & 2 on bottom edge
    #   - 5 recessed cut-face vertices spanning anterior parenchyma behind the main duct
    n_back = 20
    back_rings = []
    cut_rows = []  # 9 vertices across front face from top outer edge -> bevel -> recessed center -> bevel -> bottom outer edge

    for i in range(n_u + 1):
        ft = i / n_u
        c = pts[i]
        ry, rz = pancreas_profile_radii(ft)
        # Round off the extreme head (ft=0) and tail (ft=1) ends smoothly into organic poles
        end_cap = math.sin(clamp(ft, 0.001, 0.999) * math.pi) ** 0.24
        ry *= end_cap
        rz *= end_cap

        # Local orthogonal frame with up ~ +Y, fwd ~ +Z
        t_dir = tangents[i]
        fwd = Vector((0.0, 0.0, 1.0)) - t_dir * t_dir.z
        fwd.normalize()
        up = fwd.cross(t_dir).normalized()
        if up.y < 0:
            up = -up

        # Posterior-outer capsule arc: ang from +0.26*pi (upper-front) through pi (-Z back) to 1.74*pi (lower-front)
        b_ring = []
        for j in range(n_back + 1):
            ang = lerp(0.26 * math.pi, 1.74 * math.pi, j / n_back)
            # Organic soft pancreatic lobule undulations (gentle rounded lobes, zero sawtooth!)
            lob = (
                0.014 * math.sin(ft * 12.0 * math.pi + ang * 2.0)
                + 0.008 * math.cos(ft * 19.0 * math.pi - ang * 3.0)
            ) * smoothstep(0.05, 0.16, ft) * (1.0 - smoothstep(0.86, 0.98, ft))
            p = c + up * ((ry + lob) * math.sin(ang)) + fwd * ((rz + lob * 0.8) * math.cos(ang))
            b_ring.append(bm.verts.new(p - PANCREAS_ORIGIN))
        back_rings.append(b_ring)

        # Front beveled cutaway profile connecting b_ring[0] (top rim) -> recessed parenchyma -> b_ring[-1] (bottom rim)
        top_edge = c + up * (ry * math.sin(0.26 * math.pi)) + fwd * (rz * math.cos(0.26 * math.pi))
        bot_edge = c + up * (ry * math.sin(1.74 * math.pi)) + fwd * (rz * math.cos(1.74 * math.pi))
        # Cutaway window opens over ft in [0.06, 0.93]; closes softly into rounded cap at extreme tips
        cut_depth = 0.105 * smoothstep(0.05, 0.16, ft) * (1.0 - smoothstep(0.84, 0.95, ft))
        bevel_lift = 0.024 * smoothstep(0.05, 0.16, ft) * (1.0 - smoothstep(0.84, 0.95, ft))

        c_row = [b_ring[0]]
        profile_specs = [
            (0.08,  bevel_lift),
            (0.18,  bevel_lift * 0.35),
            (0.36, -cut_depth * 0.72),
            (0.50, -cut_depth),
            (0.64, -cut_depth * 0.72),
            (0.82,  bevel_lift * 0.35),
            (0.92,  bevel_lift),
        ]
        for s_frac, z_off in profile_specs:
            base_p = top_edge.lerp(bot_edge, s_frac)
            # Slight anterior bulge at closed tips so ends are naturally rounded
            tip_bulge = 0.06 * math.sin(s_frac * math.pi) * (1.0 - smoothstep(0.06, 0.18, ft) * (1.0 - smoothstep(0.82, 0.94, ft)))
            p = base_p + fwd * (z_off + tip_bulge)
            c_row.append(bm.verts.new(p - PANCREAS_ORIGIN))
        c_row.append(b_ring[-1])
        cut_rows.append(c_row)

    # Connect posterior capsule quads
    for i in range(n_u):
        rA, rB = back_rings[i], back_rings[i + 1]
        for j in range(n_back):
            bm.faces.new((rA[j], rA[j + 1], rB[j + 1], rB[j])).material_index = 0

    # Connect front beveled rim & recessed cut parenchyma face
    for i in range(n_u):
        cA, cB = cut_rows[i], cut_rows[i + 1]
        for j in range(len(cA) - 1):
            # j=0,1 and j=6,7 are crisp beveled fibrous rim; middle 2..5 are recessed acinar parenchyma
            mi = 2 if (j <= 1 or j >= len(cA) - 3) else 1
            bm.faces.new((cA[j + 1], cA[j], cB[j], cB[j + 1])).material_index = mi

    # Close head pole (i=0) and tail pole (i=n_u) cleanly
    p_head = bm.verts.new(pts[0] - tangents[0] * 0.07 - PANCREAS_ORIGIN)
    p_tail = bm.verts.new(pts[-1] + tangents[-1] * 0.06 - PANCREAS_ORIGIN)
    for j in range(n_back):
        bm.faces.new((back_rings[0][j + 1], back_rings[0][j], p_head)).material_index = 0
        bm.faces.new((back_rings[-1][j], back_rings[-1][j + 1], p_tail)).material_index = 0
    for j in range(len(cut_rows[0]) - 1):
        bm.faces.new((cut_rows[0][j], cut_rows[0][j + 1], p_head)).material_index = 0
        bm.faces.new((cut_rows[-1][j + 1], cut_rows[-1][j], p_tail)).material_index = 0

    # 2. Sculpted 3D Exocrine Acinar Lobule Clusters along the upper/lower cut parenchyma borders
    # (Gives authentic grape-like acinar micro-anatomy instead of a flat painted surface!)
    for idx in range(18):
        ft = lerp(0.12, 0.86, idx / 17)
        c = pancreas_spine_center(ft)
        ry, rz = pancreas_profile_radii(ft)
        side_sign = 1.0 if (idx % 2 == 0) else -1.0
        y_off = side_sign * ry * (0.48 + 0.14 * math.sin(idx * 2.1))
        z_off = rz * 0.42
        nodule_center = Vector((c.x, c.y + y_off, c.z + z_off)) - PANCREAS_ORIGIN
        r_nod = lerp(0.065, 0.036, smoothstep(0.5, 0.9, ft))
        add_ellipsoid_to_bmesh(
            bm,
            nodule_center,
            rx=r_nod * 1.15,
            ry=r_nod * 0.92,
            rz=r_nod * 0.65,
            u_steps=14,
            v_steps=10,
            mat_idx=3,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Pancreas_Parenchyma_Shell")
    bm.to_mesh(mesh)
    bm.free()

    def panc_vcol(co, nrm, mi):
        if mi == 0:
            lob_shade = 0.075 * math.sin(co.x * 22.0 + co.y * 18.0) * math.cos(co.z * 16.0 - co.y * 14.0)
            v = clamp(0.92 + lob_shade, 0.80, 1.0)
            return (v, v * 0.94, v * 0.86)
        elif mi == 1:
            # Fine granular acinar cut face shading
            acini = 0.07 * math.sin(co.x * 34.0) * math.cos(co.y * 34.0)
            v = clamp(0.93 + acini, 0.82, 1.0)
            return (v, v * 0.91, v * 0.84)
        elif mi == 2:
            return (0.99, 0.95, 0.88)
        else:
            # Raised golden-peach acinar clusters
            return (0.98, 0.90, 0.78)

    apply_vertex_color_fn(mesh, panc_vcol)
    obj = bpy.data.objects.new("Pancreas_Parenchyma_Shell", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = PANCREAS_ORIGIN
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_cut_face)
    obj.data.materials.append(mat_capsule_rim)
    obj.data.materials.append(mat_acini_nodule)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Main_Pancreatic_Duct (Wirsung Main Duct + 14 Herringbone Branches + Santorini)
# =============================================================================

def build_main_pancreatic_duct(mat_duct):
    bm = bmesh.new()

    # Main Pancreatic Duct (Wirsung): runs prominently inside the anterior cutaway trough
    # from tail (+X) -> body -> neck -> curves down through head -> joins Ampulla of Vater (-0.84, -0.26, 0.28)
    wirsung_ctrl = [
        ( 1.36,  0.33,  0.20),
        ( 0.86,  0.24,  0.26),
        ( 0.28,  0.09,  0.29),
        (-0.22, -0.06,  0.29),
        (-0.56, -0.22,  0.28),
        (-0.82, -0.26,  0.28),
    ]
    n_m = 44
    m_pts = sample_curve(wirsung_ctrl, steps=n_m)
    m_r = [lerp(0.022, 0.056, smoothstep(0.0, 0.85, i / n_m)) for i in range(n_m + 1)]
    add_tube_to_bmesh(bm, m_pts, m_r, ring_steps=16, mat_idx=0)

    # 14 Herringbone Interlobular Side Branches draining acinar lobules into Wirsung duct
    for k in range(14):
        fk = lerp(0.10, 0.82, k / 13)
        base_p = catmull_rom_sample(wirsung_ctrl, fk)
        side = 1.0 if (k % 2 == 0) else -1.0
        # Branch lengths follow gland vertical thickness
        ry, _ = pancreas_profile_radii(1.0 - fk)
        branch_len = clamp(ry * 0.56, 0.09, 0.22)
        mid_p = base_p + Vector((0.05, side * branch_len * 0.55, 0.01))
        tip_p = base_p + Vector((0.10, side * branch_len, -0.02))
        b_pts = sample_curve([base_p, mid_p, tip_p], steps=10)
        b_r = [lerp(0.022, 0.009, i / 10) for i in range(11)]
        add_tube_to_bmesh(bm, b_pts, b_r, ring_steps=10, mat_idx=0)

    # Accessory Pancreatic Duct of Santorini branching superiorly inside the pancreatic head
    santorini_pts = sample_curve([
        (-0.30, -0.09, 0.28),
        (-0.52, -0.04, 0.27),
        (-0.70,  0.00, 0.25),
    ], steps=14)
    add_tube_to_bmesh(bm, santorini_pts, [lerp(0.024, 0.015, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Main_Pancreatic_Duct")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Main_Pancreatic_Duct", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_duct)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Vater_Ampulla_Sphincter (Major Duodenal Papilla & Sphincter of Oddi)
# =============================================================================

def build_vater_ampulla_sphincter(mat_sphincter, mat_orifice):
    bm = bmesh.new()

    # Sculpted muscular Sphincter of Oddi torus collar protruding medially into duodenal lumen
    # Local origin = VATER_ORIGIN (-0.84, -0.26, 0.28), facing slightly toward -X/+Z
    u_steps = 28
    v_steps = 16
    R_maj = 0.092
    r_min = 0.044
    tilt = Matrix.Rotation(math.radians(38.0), 3, 'Y')

    rings = []
    for iu in range(u_steps):
        u = (iu / u_steps) * math.tau
        cu, su = math.cos(u), math.sin(u)
        ring = []
        for iv in range(v_steps):
            v = (iv / v_steps) * math.tau
            cv, sv = math.cos(v), math.sin(v)
            # Muscular ridge detail around the sphincter ring
            ridge = 0.005 * math.sin(u * 8.0)
            p_local = Vector((
                (R_maj + (r_min + ridge) * cv) * cu,
                (R_maj + (r_min + ridge) * cv) * su,
                (r_min + ridge) * sv * 1.25,
            ))
            ring.append(bm.verts.new(tilt @ p_local))
        rings.append(ring)

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        rA, rB = rings[iu], rings[iun]
        for iv in range(v_steps):
            ivn = (iv + 1) % v_steps
            bm.faces.new((rA[iv], rB[iv], rB[ivn], rA[ivn])).material_index = 0

    # Inner ampullary lumen backing disc so sphincter looks like a true deep orifice, not a floating ring
    add_ellipsoid_to_bmesh(
        bm,
        tilt @ Vector((0.0, 0.0, -0.028)),
        rx=0.072,
        ry=0.072,
        rz=0.025,
        u_steps=18,
        v_steps=10,
        mat_idx=1,
        rot_mat=tilt,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Vater_Ampulla_Sphincter")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Vater_Ampulla_Sphincter", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = VATER_ORIGIN
    obj.data.materials.append(mat_sphincter)
    obj.data.materials.append(mat_orifice)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Gallstone_Impaction_Plug (Faceted Gallstone + Sludge Obstructing Ampulla)
# =============================================================================

def build_gallstone_impaction_plug(mat_stone):
    bm = bmesh.new()

    # Main faceted cholesterol-pigment gallstone wedged squarely at the Ampulla of Vater mouth
    def stone_deform(p: Vector, theta: float, phi: float) -> Vector:
        # Organic faceted mulberry-stone irregularity
        facet = 1.0 + 0.14 * math.sin(theta * 3.0 + phi * 2.0) + 0.08 * math.cos(theta * 5.0 - phi * 4.0)
        return p * facet

    add_ellipsoid_to_bmesh(
        bm,
        Vector((-0.02, 0.00, 0.02)),
        rx=0.076,
        ry=0.068,
        rz=0.068,
        u_steps=20,
        v_steps=14,
        mat_idx=0,
        deform_fn=stone_deform,
    )
    # Two smaller biliary sludge grit satellites behind the main stone
    add_ellipsoid_to_bmesh(
        bm,
        Vector((0.06, 0.03, -0.01)),
        rx=0.036,
        ry=0.032,
        rz=0.030,
        u_steps=14,
        v_steps=10,
        mat_idx=0,
        deform_fn=stone_deform,
    )
    add_ellipsoid_to_bmesh(
        bm,
        Vector((0.05, -0.04, 0.01)),
        rx=0.030,
        ry=0.028,
        rz=0.026,
        u_steps=14,
        v_steps=10,
        mat_idx=0,
        deform_fn=stone_deform,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Gallstone_Impaction_Plug")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Gallstone_Impaction_Plug", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = STONE_ORIGIN
    obj.data.materials.append(mat_stone)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Pancreatic_Vascular_Bed (Tortuous Splenic Artery + Venous Arcade, Clean Clearance)
# =============================================================================

def build_pancreatic_vascular_bed(mat_artery, mat_vein):
    bm = bmesh.new()

    # Signature Tortuous Splenic Artery undulating cleanly ABOVE the pancreatic body superior border (zero clipping!)
    splenic_art = sample_curve([
        (-0.22,  0.56, -0.14),  # Celiac trunk origin
        ( 0.06,  0.52, -0.04),
        ( 0.34,  0.60,  0.04),
        ( 0.64,  0.48,  0.02),
        ( 0.98,  0.58, -0.02),
        ( 1.32,  0.54, -0.06),
        ( 1.58,  0.62, -0.08),
    ], steps=36)
    add_tube_to_bmesh(bm, splenic_art, [lerp(0.056, 0.036, i / 36) for i in range(37)], ring_steps=14, mat_idx=0)

    # Celiac / Common Hepatic Artery branch arcing toward superior-left
    hepatic_art = sample_curve([
        (-0.22,  0.56, -0.14),
        (-0.42,  0.74, -0.14),
        (-0.56,  0.96, -0.16),
    ], steps=14)
    add_tube_to_bmesh(bm, hepatic_art, [lerp(0.052, 0.040, i / 14) for i in range(15)], ring_steps=12, mat_idx=0)

    # Superior Mesenteric Artery emerging cleanly POSTERIOR (-Z) behind pancreas & duodenum (zero lumen clipping!)
    sma_art = sample_curve([
        (-0.18, -0.34, -0.26),
        (-0.15, -0.74, -0.28),
        (-0.12, -1.10, -0.26),
    ], steps=14)
    add_tube_to_bmesh(bm, sma_art, [lerp(0.054, 0.044, i / 14) for i in range(15)], ring_steps=12, mat_idx=0)

    # Portal Vein / Superior Mesenteric Vein vertical trunk running cleanly posterior (-Z) to neck & duodenum
    smv_portal = sample_curve([
        (-0.34, -1.10, -0.28),
        (-0.32, -0.62, -0.28),
        (-0.30,  0.04, -0.26),
        (-0.36,  0.68, -0.28),
        (-0.44,  1.10, -0.28),
    ], steps=26)
    add_tube_to_bmesh(bm, smv_portal, [lerp(0.066, 0.078, i / 26) for i in range(27)], ring_steps=14, mat_idx=1)

    # Splenic Vein joining Portal Vein posteriorly across body & tail
    splenic_vein = sample_curve([
        (-0.30,  0.14, -0.24),
        ( 0.24,  0.22, -0.22),
        ( 0.88,  0.34, -0.20),
        ( 1.54,  0.42, -0.18),
    ], steps=24)
    add_tube_to_bmesh(bm, splenic_vein, [lerp(0.058, 0.038, i / 24) for i in range(25)], ring_steps=14, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Pancreatic_Vascular_Bed")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Pancreatic_Vascular_Bed", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Islet_Beta_Cluster (Magnified Islet of Langerhans Callout Above Tail/Body)
# =============================================================================

def build_islet_beta_cluster(
    mat_atlas_ring,
    mat_beta_cell,
    mat_alpha_cell,
    mat_nucleus,
    mat_micro_cap,
    mat_islet_glass,
):
    bm = bmesh.new()

    # 1. Precision Brass/Gold Museum Callout Ring framing the magnified Islet of Langerhans
    # Local origin = ISLET_ORIGIN (0.84, 0.66, 0.44)
    u_r, v_r = 48, 14
    R_ring = 0.415
    r_tube = 0.022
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

    # Delicate brass callout stem linking magnified Islet ring down to a real microscopic islet spot on pancreatic tail
    stem_pts = sample_curve([
        ( 0.00, -0.41, -0.01),
        ( 0.04, -0.52, -0.12),
        ( 0.08, -0.56, -0.24),
    ], steps=12)
    add_tube_to_bmesh(bm, stem_pts, [lerp(0.014, 0.008, i / 12) for i in range(13)], ring_steps=10, mat_idx=0)

    # Subtle recessed translucent connective capsule backing disc (gives clean contrast behind beta cells)
    add_ellipsoid_to_bmesh(
        bm,
        Vector((0.0, 0.0, -0.055)),
        rx=0.39,
        ry=0.39,
        rz=0.032,
        u_steps=32,
        v_steps=10,
        mat_idx=5,
    )

    # 2. Central Cluster of 22 Sculpted Endocrine Beta Cells (70% of Islet mass, secreting Insulin!)
    # Deterministic golden-angle spiral packing in 3D dome for rich organic depth
    golden_ang = math.pi * (3.0 - math.sqrt(5.0))
    for i in range(22):
        rad = 0.255 * math.sqrt((i + 0.5) / 22.0)
        ang = i * golden_ang
        cx = rad * math.cos(ang)
        cy = rad * math.sin(ang)
        cz = 0.055 * (1.0 - (rad / 0.29) ** 2) + 0.018 * math.sin(i * 1.9)
        cell_r = 0.058 + 0.010 * math.cos(i * 1.7)
        add_ellipsoid_to_bmesh(
            bm,
            Vector((cx, cy, cz)),
            rx=cell_r,
            ry=cell_r * 0.94,
            rz=cell_r * 0.86,
            u_steps=14,
            v_steps=10,
            mat_idx=1,
        )
        # Prominent dark-plum nucleus peeking on the anterior aspect of every third beta cell
        if i % 2 == 0:
            add_ellipsoid_to_bmesh(
                bm,
                Vector((cx + 0.008, cy + 0.006, cz + cell_r * 0.55)),
                rx=cell_r * 0.36,
                ry=cell_r * 0.34,
                rz=cell_r * 0.26,
                u_steps=10,
                v_steps=8,
                mat_idx=3,
            )

    # 3. Peripheral Mantle of 8 Alpha Cells (Glucagon-secreting rim cells, warm coral-terracotta)
    for k in range(8):
        ang = (k / 8.0) * math.tau + 0.22
        cx = 0.315 * math.cos(ang)
        cy = 0.315 * math.sin(ang)
        cz = 0.012 * math.sin(k * 2.3)
        add_ellipsoid_to_bmesh(
            bm,
            Vector((cx, cy, cz)),
            rx=0.054,
            ry=0.050,
            rz=0.046,
            u_steps=12,
            v_steps=10,
            mat_idx=2,
        )

    # 4. Graceful organic fenestrated islet capillary arcs weaving around beta cells (no harsh X cross)
    cap1 = sample_curve([
        (-0.33,  0.12,  0.05),
        (-0.14,  0.22,  0.09),
        ( 0.08,  0.16,  0.10),
        ( 0.28,  0.02,  0.08),
        ( 0.34, -0.12,  0.04),
    ], steps=22)
    add_tube_to_bmesh(bm, cap1, [0.013] * 23, ring_steps=10, mat_idx=4)

    cap2 = sample_curve([
        (-0.28, -0.16,  0.05),
        (-0.08, -0.22,  0.09),
        ( 0.12, -0.14,  0.09),
        ( 0.24, -0.02,  0.08),
    ], steps=18)
    add_tube_to_bmesh(bm, cap2, [0.011] * 19, ring_steps=10, mat_idx=4)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Islet_Beta_Cluster")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Islet_Beta_Cluster", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = ISLET_ORIGIN
    obj.data.materials.append(mat_atlas_ring)
    obj.data.materials.append(mat_beta_cell)
    obj.data.materials.append(mat_alpha_cell)
    obj.data.materials.append(mat_nucleus)
    obj.data.materials.append(mat_micro_cap)
    obj.data.materials.append(mat_islet_glass)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Build & Headless Preview Renderer
# =============================================================================

def build_pancreas(output_path: str, preview_front: str | None = None, preview_oblique: str | None = None):
    clear_scene()

    # Style A Anatomical Atlas Palette (warm paper studio, pine green, cinnabar, golden amber)
    mat_duo_serosa = make_material("Duodenum_Serosa", hex_rgb("#D8A18D"), roughness=0.38, coat=0.26, use_vertex_color=True)
    mat_duo_mucosa = make_material("Duodenum_Mucosa", hex_rgb("#C97D6E"), roughness=0.46, coat=0.20, use_vertex_color=True)
    mat_duo_cut = make_material("Duodenum_CutWall", hex_rgb("#E8C4B4"), roughness=0.44, coat=0.14, use_vertex_color=True)

    mat_bile_duct = make_material("Biliary_Duct_Pine", hex_rgb("#2F6E5D"), roughness=0.32, coat=0.34)

    mat_panc_outer = make_material("Pancreas_Lobular_Outer", hex_rgb("#E4B678"), roughness=0.40, coat=0.22, use_vertex_color=True)
    mat_panc_cut = make_material("Pancreas_Acinar_CutFace", hex_rgb("#ECC594"), roughness=0.44, coat=0.16, use_vertex_color=True)
    mat_panc_rim = make_material("Pancreas_Capsule_Rim", hex_rgb("#F2D9B8"), roughness=0.38, coat=0.18, use_vertex_color=True)
    mat_panc_acini = make_material("Pancreas_Acinar_Nodule", hex_rgb("#DFA464"), roughness=0.36, coat=0.26, use_vertex_color=True)

    mat_wirsung_duct = make_material(
        "Wirsung_Duct_Porcelain",
        hex_rgb("#88BCC2"),
        roughness=0.26,
        emission=hex_rgb("#5A99A1"),
        emission_strength=0.10,
        coat=0.42,
    )

    mat_sphincter = make_material(
        "Vater_Oddi_Sphincter",
        hex_rgb("#C86D5B"),
        roughness=0.34,
        emission=hex_rgb("#9E4132"),
        emission_strength=0.06,
        coat=0.32,
    )
    mat_orifice = make_material("Vater_Orifice_Dark", hex_rgb("#6E3228"), roughness=0.55, coat=0.08)

    mat_stone = make_material(
        "Gallstone_Impaction",
        hex_rgb("#8E5B1E"),
        roughness=0.28,
        metallic=0.10,
        emission=hex_rgb("#B87922"),
        emission_strength=0.12,
        coat=0.45,
    )

    mat_artery = make_material("Splenic_Artery", hex_rgb("#B84A39"), roughness=0.32, coat=0.36)
    mat_vein = make_material("Portal_Splenic_Vein", hex_rgb("#3A6B7C"), roughness=0.34, coat=0.32)

    mat_atlas_ring = make_material("Islet_Atlas_Ring", hex_rgb("#B88220"), roughness=0.28, metallic=0.42, coat=0.30)
    mat_beta_cell = make_material(
        "Islet_Beta_Cell",
        hex_rgb("#E5AB3B"),
        roughness=0.28,
        emission=hex_rgb("#D68F22"),
        emission_strength=0.20,
        coat=0.40,
    )
    mat_alpha_cell = make_material("Islet_Alpha_Cell", hex_rgb("#D97A64"), roughness=0.34, coat=0.28)
    mat_nucleus = make_material("Islet_Cell_Nucleus", hex_rgb("#6F4258"), roughness=0.30, coat=0.32)
    mat_micro_cap = make_material("Islet_Micro_Capillary", hex_rgb("#C44E3D"), roughness=0.28, coat=0.40)
    mat_islet_glass = make_material(
        "Islet_Capsule_Back",
        hex_rgb("#F4EFE3"),
        roughness=0.22,
        alpha=0.82,
        coat=0.35,
    )

    build_duodenum_c_loop(mat_duo_serosa, mat_duo_mucosa, mat_duo_cut)
    build_biliary_duct_tree(mat_bile_duct)
    build_pancreas_parenchyma_shell(mat_panc_outer, mat_panc_cut, mat_panc_rim, mat_panc_acini)
    build_main_pancreatic_duct(mat_wirsung_duct)
    build_vater_ampulla_sphincter(mat_sphincter, mat_orifice)
    build_gallstone_impaction_plug(mat_stone)
    build_pancreatic_vascular_bed(mat_artery, mat_vein)
    build_islet_beta_cluster(
        mat_atlas_ring,
        mat_beta_cell,
        mat_alpha_cell,
        mat_nucleus,
        mat_micro_cap,
        mat_islet_glass,
    )

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Pancreas Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Pancreas BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Pancreas GLB -> {output_path} ({size_kb:.1f} KB)")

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
    scene.cycles.samples = 28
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

    cam_target = Vector((0.05, 0.12, 0.12))
    add_area_light("KeyLight",  ( 4.0,  3.8,  5.6), cam_target, 320.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-4.8, -0.4,  4.4), cam_target, 165.0, 5.0, "#E6F1F5")
    add_area_light("RimLight",  ( 0.4,  4.0, -4.8), cam_target, 210.0, 4.2, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    if preview_front:
        cam_obj.matrix_world = look_at_y_up(Vector((0.06, 0.18, 5.80)), cam_target)
        os.makedirs(os.path.dirname(preview_front), exist_ok=True)
        scene.render.filepath = preview_front
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Pancreas Front Preview -> {preview_front}")

    if preview_oblique:
        cam_obj.matrix_world = look_at_y_up(Vector((3.25, 0.65, 4.80)), cam_target)
        os.makedirs(os.path.dirname(preview_oblique), exist_ok=True)
        scene.render.filepath = preview_oblique
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Pancreas Oblique Preview -> {preview_oblique}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "pancreas.glb")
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
    build_pancreas(out, preview_front=prev_front, preview_oblique=prev_oblique)
