"""
NH MNK - Procedural 3D Heart Chambers, Valves & Coronary Artery Cutaway Generator (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Standard Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Aortic Arch, 3 Supra-Aortic Branches, SVC
  - -Y = Inferior (Down): Cardiac Apex tilting downward toward patient's left (+X)
  - +X = Patient's Left (Viewer's RIGHT): Thick Left Ventricle (~3x RV), Left Atrium, Mitral Valve
  - -X = Patient's Right (Viewer's LEFT): Thinner Right Ventricle, Right Atrium
  - +Z = Anterior (Front): Dual-window anatomical chamber cutaway + anterior interventricular LAD cutaway

Exact 7 Three.js Animated Meshes:
  1. Heart_Myocardium_Cutaway  (origin: 0, 0, 0)
  2. Aorta_Arch_Cutaway        (origin: 0, 0, 0)
  3. Aortic_Valve_Leaflets     (origin: AORTIC_VALVE_CENTER)
  4. Mitral_Valve_Leaflets     (origin: MITRAL_VALVE_CENTER)
  5. Coronary_Artery_Main      (origin: 0, 0, 0)
  6. Coronary_Plaque_Core      (origin: PLAQUE_BASE_ORIGIN)
  7. Ischemic_Myocardium_Zone  (origin: 0, 0, 0)
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree


# =============================================================================
# Core Anatomical Landmarks (Exported 1:1 to Three.js via export_yup=False)
# =============================================================================

AORTIC_VALVE_CENTER = Vector((0.06, 0.72, 0.14))
MITRAL_VALVE_CENTER = Vector((1.06, 0.34, -0.06))

# Papillary muscle apices inside LV cavity (for chordae tendineae anchoring)
LV_PAP_POST_TIP = Vector((0.76, -0.52, -0.18))
LV_PAP_ANT_TIP = Vector((1.28, -0.46, -0.10))

# Aortic Root -> Ascending Aorta -> Aortic Arch -> Descending Aorta centerline
AORTA_PTS = [
    (0.14, 0.44, 0.12),   # 0: LVOT / Aortic Annulus entry
    (0.06, 0.72, 0.14),   # 1: Aortic Valve & Sinuses of Valsalva
    (-0.02, 1.08, 0.14),  # 2: Sinotubular junction / Ascending Aorta
    (-0.06, 1.48, 0.08),  # 3: Upper Ascending Aorta (cutaway closes here)
    (0.08, 1.84, -0.04),  # 4: Proximal Arch (Brachiocephalic origin)
    (0.38, 1.96, -0.18),  # 5: Arch Crest (L. Common Carotid / L. Subclavian)
    (0.72, 1.78, -0.38),  # 6: Distal Arch
    (0.86, 1.32, -0.64),  # 7: Upper Descending Thoracic Aorta
    (0.78, 0.52, -0.86),  # 8: Descending Aorta tucked cleanly behind LA
]

# Left Main -> Left Anterior Descending (LAD) Coronary Artery centerline
# Emerging cleanly from lateral +X Left Coronary Ostium STRICTLY ABOVE aortic cusp -> Apex
LAD_PTS_RAW = [
    (0.29, 0.88, 0.10),   # 0: Left Coronary Ostium on lateral +X aortic sinus wall (above cusp!)
    (0.48, 0.68, 0.36),   # 1: Left Main Coronary Artery (LMCA) curving gracefully around root
    (0.40, 0.36, 0.62),   # 2: Proximal LAD / LCx bifurcation
    (0.31, 0.06, 0.72),   # 3: Upper end of longitudinal cutaway window
    (0.28, -0.26, 0.75),  # 4: Mid-LAD Cutaway Plaque Window Center
    (0.33, -0.60, 0.72),  # 5: Lower end of longitudinal cutaway window
    (0.42, -0.96, 0.66),  # 6: Distal LAD entering anterior-apical LV territory
    (0.54, -1.36, 0.58),  # 7: Apical LAD across Ischemic_Myocardium_Zone
    (0.66, -1.78, 0.42),  # 8: Fine tapered terminal apical tip
]

# Short resected Left Circumflex (LCx) proximal stump (never crosses in front of Mitral Valve!)
LCX_STUMP_PTS = [
    (0.42, 0.40, 0.54),
    (0.56, 0.42, 0.44),
    (0.66, 0.40, 0.28),
]

# Short resected Right Coronary Artery (RCA) proximal stump emerging cleanly from Right Coronary Ostium above cusp
RCA_STUMP_PTS = [
    (-0.18, 0.87, 0.08),
    (-0.36, 0.76, 0.18),
    (-0.48, 0.64, 0.22),
]

# Diagonal Branch 1 (D1) fanning onto Ischemic_Myocardium_Zone
DIAG1_PTS_RAW = [
    (0.39, -0.86, 0.68),
    (0.76, -1.04, 0.66),
    (1.14, -1.20, 0.54),
    (1.42, -1.36, 0.34),
]

# Diagonal Branch 2 (D2) fanning across lower apical LV territory
DIAG2_PTS_RAW = [
    (0.50, -1.26, 0.62),
    (0.84, -1.44, 0.54),
    (1.12, -1.60, 0.36),
]

# Exact Cutaway Window & Plaque Parameters on LAD
LAD_CUT_T0 = 0.35
LAD_CUT_T1 = 0.65
LAD_PLAQUE_T = 0.50
LAD_CUT_INNER_R = 0.118
LAD_CUT_WALL_T = 0.044


# =============================================================================
# Scene, Math & Material Utilities
# =============================================================================

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def clamp(x: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if x < lo else (hi if x > hi else x)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def lerp_rgb(c0: tuple, c1: tuple, t: float) -> tuple:
    t = clamp(t, 0.0, 1.0)
    return (
        c0[0] + (c1[0] - c0[0]) * t,
        c0[1] + (c1[1] - c0[1]) * t,
        c0[2] + (c1[2] - c0[2]) * t,
    )


def smoothstep(e0: float, e1: float, x: float) -> float:
    if e1 == e0:
        return 0.0
    t = clamp((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def srgb_to_linear(c: float) -> float:
    c = clamp(c, 0.0, 1.0)
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgb(hex_str: str) -> tuple:
    h = hex_str.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b))


def make_material(
    name: str,
    base_color: tuple,
    roughness: float = 0.48,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.14,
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
            if base_color == (1.0, 1.0, 1.0):
                nt.links.new(vcol.outputs["Color"], bsdf.inputs["Base Color"])
            else:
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


def apply_modifiers(obj):
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    eval_obj = obj.evaluated_get(depsgraph)
    new_mesh = bpy.data.meshes.new_from_object(eval_obj)
    new_mesh.validate(verbose=False)
    old_mesh = obj.data
    obj.modifiers.clear()
    obj.data = new_mesh
    new_mesh.name = obj.name + "_Mesh"
    if old_mesh.users == 0:
        bpy.data.meshes.remove(old_mesh)
    smooth_mesh(obj)


def apply_boolean(target_obj, cutter_obj, operation="DIFFERENCE", solver="EXACT"):
    mod = target_obj.modifiers.new(name="BoolOp", type="BOOLEAN")
    mod.operation = operation
    mod.solver = solver
    mod.object = cutter_obj
    apply_modifiers(target_obj)


def apply_voxel_remesh_and_smooth(obj, voxel_size=0.036, smooth_iters=10, smooth_factor=0.5, decimate_ratio=None):
    rm = obj.modifiers.new(name="VoxelRemesh", type="REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = voxel_size
    rm.adaptivity = 0.0
    rm.use_smooth_shade = True

    if smooth_iters > 0:
        sm = obj.modifiers.new(name="Smooth", type="SMOOTH")
        sm.factor = smooth_factor
        sm.iterations = smooth_iters

    if decimate_ratio is not None and decimate_ratio < 0.99:
        dec = obj.modifiers.new(name="Decimate", type="DECIMATE")
        dec.ratio = decimate_ratio
        dec.use_collapse_triangulate = False

    apply_modifiers(obj)


def write_vertex_colors(mesh, vert_colors: list[tuple]):
    if "Col" in mesh.color_attributes:
        mesh.color_attributes.remove(mesh.color_attributes["Col"])
    ca = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
    loops = mesh.loops
    data = ca.data
    for i, lp in enumerate(loops):
        r, g, b = vert_colors[lp.vertex_index]
        data[i].color = (clamp(r), clamp(g), clamp(b), 1.0)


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


def catmull_rom_tangent(points: list, t_global: float) -> Vector:
    eps = 0.002
    p_a = catmull_rom_sample(points, max(0.0, t_global - eps))
    p_b = catmull_rom_sample(points, min(1.0, t_global + eps))
    d = p_b - p_a
    return d.normalized() if d.length > 1e-6 else Vector((0.0, -1.0, 0.0))


def sample_curve_frames(points: list, n_samples: int, ref_forward: Vector = Vector((0.0, 0.0, 1.0))):
    frames = []
    for k in range(n_samples):
        t = k / (n_samples - 1)
        pos = catmull_rom_sample(points, t)
        tan = catmull_rom_tangent(points, t)
        fwd = ref_forward - tan * ref_forward.dot(tan)
        if fwd.length < 1e-4:
            alt = Vector((1.0, 0.0, 0.0))
            fwd = alt - tan * alt.dot(tan)
        fwd.normalize()
        side = fwd.cross(tan).normalized()
        frames.append((t, pos, tan, fwd, side))
    return frames


def make_ellipsoid_obj(name: str, center: tuple, radii: tuple, rot_euler: tuple = (0.0, 0.0, 0.0), subdiv: int = 3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    rot_m = Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    scale_m = Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    trans_m = Matrix.Translation(Vector(center))
    mat = trans_m @ rot_m @ scale_m
    bmesh.ops.transform(bm, matrix=mat, verts=bm.verts)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def make_tube_obj(
    name: str,
    points: list,
    radii: list,
    n_samples: int = 28,
    ring_steps: int = 16,
    cap_start: bool = True,
    cap_end: bool = True,
    mat=None,
):
    frames = sample_curve_frames(points, n_samples)
    n_r = len(radii)

    def eval_r(t):
        s = t * (n_r - 1)
        i = min(int(s), n_r - 2)
        return lerp(radii[i], radii[i + 1], s - i)

    bm = bmesh.new()
    rings = []
    for t, pos, tan, fwd, side in frames:
        r = eval_r(t)
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            p = pos + (side * math.cos(ang) + fwd * math.sin(ang)) * r
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))

    if cap_start:
        c0 = bm.verts.new(frames[0][1])
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((c0, rings[0][jn], rings[0][j]))
    if cap_end:
        c1 = bm.verts.new(frames[-1][1])
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((c1, rings[-1][j], rings[-1][jn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat is not None:
        obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


def make_hollow_tube(name, points, outer_radii, wall_t=0.05, n_samples=20, ring_steps=20, mat=None, mat_inner=None):
    """Build a smooth double-walled hollow vascular stump with rounded open end bevel."""
    frames = sample_curve_frames(points, n_samples)
    n_r = len(outer_radii)

    def eval_r(t):
        s = t * (n_r - 1)
        i = min(int(s), n_r - 2)
        return lerp(outer_radii[i], outer_radii[i + 1], s - i)

    bm = bmesh.new()
    outer_rings = []
    inner_rings = []
    for t, pos, tan, fwd, side in frames:
        ro = eval_r(t)
        ri = max(0.025, ro - wall_t)
        o_ring = []
        i_ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            d = side * math.cos(ang) + fwd * math.sin(ang)
            o_ring.append(bm.verts.new(pos + d * ro))
            i_ring.append(bm.verts.new(pos + d * ri))
        outer_rings.append(o_ring)
        inner_rings.append(i_ring)

    t_end, pos_end, tan_end, fwd_end, side_end = frames[-1]
    ro_end = eval_r(1.0)
    ri_end = max(0.025, ro_end - wall_t)
    mid_r = 0.5 * (ro_end + ri_end)
    lip_ring = []
    for j in range(ring_steps):
        ang = (j / ring_steps) * 2.0 * math.pi
        d = side_end * math.cos(ang) + fwd_end * math.sin(ang)
        lip_ring.append(bm.verts.new(pos_end + d * mid_r + tan_end * (wall_t * 0.45)))

    inner_mat_idx = 1 if mat_inner is not None else 0

    for i in range(len(frames) - 1):
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            f_out = bm.faces.new((outer_rings[i][j], outer_rings[i][jn], outer_rings[i + 1][jn], outer_rings[i + 1][j]))
            f_out.material_index = 0
            f_in = bm.faces.new((inner_rings[i][jn], inner_rings[i][j], inner_rings[i + 1][j], inner_rings[i + 1][jn]))
            f_in.material_index = inner_mat_idx

    for j in range(ring_steps):
        jn = (j + 1) % ring_steps
        f_l1 = bm.faces.new((outer_rings[-1][j], outer_rings[-1][jn], lip_ring[jn], lip_ring[j]))
        f_l1.material_index = 0
        f_l2 = bm.faces.new((lip_ring[j], lip_ring[jn], inner_rings[-1][jn], inner_rings[-1][j]))
        f_l2.material_index = inner_mat_idx

    for j in range(ring_steps):
        jn = (j + 1) % ring_steps
        f_p = bm.faces.new((outer_rings[0][jn], outer_rings[0][j], inner_rings[0][j], inner_rings[0][jn]))
        f_p.material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat is not None:
        obj.data.materials.append(mat)
    if mat_inner is not None:
        obj.data.materials.append(mat_inner)
    smooth_mesh(obj)
    return obj


def join_objects(target, others: list):
    bpy.ops.object.select_all(action="DESELECT")
    target.select_set(True)
    for o in others:
        o.select_set(True)
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.join()
    bpy.context.view_layer.update()
    return target


def remove_obj(obj):
    mesh = obj.data
    bpy.data.objects.remove(obj, do_unlink=True)
    if mesh and mesh.users == 0:
        bpy.data.meshes.remove(mesh)


def build_bvh(obj) -> BVHTree:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.transform(bm, matrix=obj.matrix_world, verts=bm.verts)
    bm.faces.ensure_lookup_table()
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    return bvh


def compute_vertex_concavity(mesh) -> list[float]:
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    concav = [0.0] * len(bm.verts)
    for v in bm.verts:
        if not v.link_edges:
            continue
        avg = Vector((0.0, 0.0, 0.0))
        for e in v.link_edges:
            avg += e.other_vert(v).co
        avg /= len(v.link_edges)
        lap = avg - v.co
        concav[v.index] = clamp(lap.dot(v.normal) * 16.0, -1.0, 1.0)
    bm.free()
    return concav


def conform_points_to_surface(points: list, radii: list, bvh: BVHTree, keep_first: int = 0, surface_offset_ratio: float = 0.88):
    """Snap epicardial coronary branches cleanly ON TOP of the sculpted myocardium/ischemic zone (never buried!)."""
    out = []
    for i, p in enumerate(points):
        v = Vector(p)
        if i < keep_first:
            out.append(tuple(v))
            continue
        r = radii[min(i, len(radii) - 1)]
        # Raycast from anterior (+Z = 2.5) toward -Z first so anterior branches stay cleanly on the front surface!
        loc, nrm, _idx, dist = bvh.ray_cast(Vector((v.x, v.y, 2.5)), Vector((0.0, 0.0, -1.0)), 4.0)
        if loc is None:
            loc, nrm, _idx, dist = bvh.find_nearest(v)
        if loc is not None:
            if nrm.length < 1e-5:
                nrm = Vector((0.0, 0.0, 1.0))
            n_use = nrm.normalized()
            if n_use.z < -0.25:
                n_use = -n_use
            out.append(tuple(loc + n_use * (r * surface_offset_ratio)))
        else:
            out.append(tuple(v))
    return out


# =============================================================================
# 1. Heart_Myocardium_Cutaway (Sculpted 4-Chamber Dual-Window Cutaway + Trabeculae)
# =============================================================================

def build_heart_outer_body():
    """Sculpt an unmistakable asymmetric anatomical heart outer silhouette (LV apex down-right)."""
    parts = [
        # Left Ventricle conical-ovoid mass (viewer's RIGHT, +X, thick muscular wall!)
        make_ellipsoid_obj("_HO_LV_Upper", (0.94, -0.16, -0.06), (1.08, 1.10, 0.88), (0.04, 0.08, 0.16), 3),
        make_ellipsoid_obj("_HO_LV_Mid", (0.86, -0.84, 0.02), (0.92, 1.00, 0.78), (0.05, 0.06, 0.24), 3),
        make_ellipsoid_obj("_HO_LV_Apex", (0.68, -1.56, 0.08), (0.62, 0.68, 0.56), (0.04, 0.04, 0.22), 3),
        # Right Ventricle crescentic anterior-left mass (viewer's LEFT, -X, stops higher than LV apex)
        make_ellipsoid_obj("_HO_RV_Main", (-0.70, -0.30, 0.02), (1.06, 0.98, 0.78), (-0.04, -0.08, -0.26), 3),
        make_ellipsoid_obj("_HO_RV_Lower", (-0.26, -1.06, 0.06), (0.82, 0.70, 0.66), (0.0, -0.05, -0.20), 3),
        # Anterior Interventricular Septum epicardial bed (supports LAD seamlessly!)
        make_ellipsoid_obj("_HO_Septum_Bridge", (0.26, -0.28, 0.18), (0.54, 1.08, 0.54), (0.0, 0.0, 0.05), 3),
        # Right Atrium (upper-left dome, -X, +Y)
        make_ellipsoid_obj("_HO_RA", (-1.18, 0.82, -0.12), (0.76, 0.70, 0.64), (0.0, 0.10, 0.18), 3),
        make_ellipsoid_obj("_HO_RA_Auricle", (-0.76, 1.14, 0.02), (0.44, 0.34, 0.36), (0.0, 0.0, -0.22), 3),
        # Left Atrium (upper-right posterior dome, +X, +Y)
        make_ellipsoid_obj("_HO_LA", (1.10, 0.90, -0.22), (0.76, 0.62, 0.58), (0.0, -0.08, -0.12), 3),
        make_ellipsoid_obj("_HO_LA_Auricle", (1.46, 0.78, 0.06), (0.38, 0.28, 0.30), (0.0, 0.0, 0.28), 3),
        # Fibrous base / LVOT root junction supporting aortic root posteriorly
        make_ellipsoid_obj("_HO_Base", (0.14, 0.46, -0.22), (0.84, 0.52, 0.50), (0.0, 0.0, 0.0), 3),
    ]
    outer = join_objects(parts[0], parts[1:])
    outer.name = "_HeartOuter"
    apply_voxel_remesh_and_smooth(outer, voxel_size=0.048, smooth_iters=18, smooth_factor=0.55)
    return outer


def build_heart_cavities():
    """
    Build the 4 smooth anatomical internal chambers:
      - LV cavity leaving thick (~0.40-0.44) lateral/apical myocardium + LVOT into Aortic Root
      - RV cavity leaving thin (~0.13-0.15) lateral myocardium (~1/3 of LV!)
      - Interventricular septum (~0.32-0.36) preserved cleanly between RV and LV!
    """
    lv_pts = [
        (1.06, 0.34, -0.06),
        (1.00, -0.14, -0.03),
        (0.92, -0.62, -0.02),
        (0.80, -1.12, 0.01),
        (0.72, -1.38, 0.02),
    ]
    lv_cav = make_tube_obj("_Cav_LV", lv_pts, [0.38, 0.50, 0.46, 0.32, 0.14], n_samples=22, ring_steps=20)

    lvot_pts = [
        (0.80, -0.10, -0.02),
        (0.56, 0.22, 0.05),
        (0.26, 0.50, 0.11),
        (0.08, 0.74, 0.14),
        (0.02, 1.08, 0.14),
    ]
    lvot_cav = make_tube_obj("_Cav_LVOT", lvot_pts, [0.35, 0.31, 0.29, 0.32, 0.34], n_samples=18, ring_steps=18)

    la_cav = make_ellipsoid_obj("_Cav_LA", (1.10, 0.90, -0.20), (0.58, 0.44, 0.40), (0.0, -0.05, -0.10), 3)
    mitral_throat = make_ellipsoid_obj("_Cav_Mitral", (1.06, 0.42, -0.08), (0.36, 0.36, 0.32), (0.0, 0.0, 0.0), 2)

    rv_pts = [
        (-1.00, 0.24, -0.02),
        (-0.96, -0.24, 0.02),
        (-0.74, -0.70, 0.04),
        (-0.40, -1.08, 0.05),
        (-0.16, -1.28, 0.05),
    ]
    rv_cav = make_tube_obj("_Cav_RV", rv_pts, [0.42, 0.62, 0.54, 0.36, 0.16], n_samples=22, ring_steps=20)

    rvot_pts = [
        (-0.68, -0.04, 0.02),
        (-0.54, 0.34, -0.02),
        (-0.40, 0.68, -0.08),
    ]
    rvot_cav = make_tube_obj("_Cav_RVOT", rvot_pts, [0.36, 0.30, 0.22], n_samples=12, ring_steps=16)

    ra_cav = make_ellipsoid_obj("_Cav_RA", (-1.18, 0.84, -0.10), (0.60, 0.54, 0.48), (0.0, 0.08, 0.16), 3)
    tric_throat = make_ellipsoid_obj("_Cav_Tric", (-1.04, 0.38, -0.04), (0.38, 0.32, 0.32), (0.0, 0.0, 0.15), 2)

    cavs = join_objects(lv_cav, [lvot_cav, la_cav, mitral_throat, rv_cav, rvot_cav, ra_cav, tric_throat])
    cavs.name = "_HeartCavities"
    apply_voxel_remesh_and_smooth(cavs, voxel_size=0.044, smooth_iters=10, smooth_factor=0.5)
    return cavs


def build_front_cutaway_cutter():
    """
    Build a sculptural dual-window anterior cutaway cutter:
      - Window 1 (Viewer's LEFT): Opens RA + RV wide back to z = +0.10 (thin RV wall unmistakable!)
      - Window 2 (Viewer's RIGHT): Opens LA + Mitral Valve + Upper/Mid LV wide back to z = +0.10
        with a graceful curved lower-apical sweep preserving the Anterior-Apical LV Mantle!
      - Upper Aortic Root clearance carved deep to z = -0.22 so ZERO myocardium crosses in front of Aortic Root!
    """
    def make_window_prism(name, contour_2d, z_back=0.10, z_front=2.10):
        bm = bmesh.new()
        n = len(contour_2d)
        back_ring = [bm.verts.new(Vector((x, y, z_back))) for (x, y) in contour_2d]
        front_ring = [bm.verts.new(Vector((x, y, z_front))) for (x, y) in contour_2d]
        for i in range(n):
            inext = (i + 1) % n
            bm.faces.new((back_ring[i], back_ring[inext], front_ring[inext], front_ring[i]))
        bm.faces.new(list(reversed(back_ring)))
        bm.faces.new(front_ring)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        return obj

    win_right_heart = [
        (-2.30, 1.62),
        (-0.34, 1.56),
        (-0.08, 0.94),
        (-0.04, 0.34),
        (-0.04, -0.36),
        (0.02, -1.06),
        (0.08, -1.52),
        (-0.50, -1.76),
        (-1.55, -1.40),
        (-2.30, -0.40),
    ]
    p_rv = make_window_prism("_Cut_RV_Win", win_right_heart, z_back=0.10, z_front=2.10)

    # Smooth curved lower rim on LV window (sculpted anatomical contour rather than a flat shelf!)
    win_left_heart = [
        (0.50, 1.56),
        (2.30, 1.56),
        (2.35, 0.10),
        (2.22, -0.58),
        (1.78, -0.82),
        (1.30, -0.90),
        (0.82, -0.86),
        (0.56, -0.70),
        (0.50, -0.18),
        (0.52, 0.36),
        (0.48, 0.94),
    ]
    p_lv = make_window_prism("_Cut_LV_Win", win_left_heart, z_back=0.10, z_front=2.10)

    # Deep, clean Aortic Root clearance (z_back = -0.22!) so Aortic Root + Aortic Valve sit 100% unobstructed!
    win_aortic_root = [
        (-0.36, 1.80),
        (0.48, 1.80),
        (0.44, 0.70),
        (0.30, 0.44),
        (-0.22, 0.44),
        (-0.36, 0.88),
    ]
    p_ao = make_window_prism("_Cut_AO_Win", win_aortic_root, z_back=-0.22, z_front=2.10)

    cutter = join_objects(p_rv, [p_lv, p_ao])
    cutter.name = "_FrontCutawayCutter"
    apply_voxel_remesh_and_smooth(cutter, voxel_size=0.056, smooth_iters=8, smooth_factor=0.5)
    return cutter


def build_trabeculae_and_papillary_muscles():
    """
    Build real 3D sculptural trabeculae carneae ridges (gently nested into posterior inner ventricular walls!)
    and two sculpted conical LV papillary muscles anchoring the Mitral Valve chordae tendineae!
    """
    parts = []

    # 1. Two prominent sculpted LV Papillary Muscles
    pap_post_pts = [
        (0.70, -1.04, -0.40),
        (0.72, -0.84, -0.34),
        (0.74, -0.66, -0.25),
        tuple(LV_PAP_POST_TIP),
    ]
    parts.append(make_tube_obj("_Pap_LV_Post", pap_post_pts, [0.16, 0.135, 0.105, 0.072], n_samples=12, ring_steps=12))

    pap_ant_pts = [
        (1.40, -0.96, -0.30),
        (1.36, -0.78, -0.23),
        (1.32, -0.62, -0.16),
        tuple(LV_PAP_ANT_TIP),
    ]
    parts.append(make_tube_obj("_Pap_LV_Ant", pap_ant_pts, [0.17, 0.14, 0.11, 0.076], n_samples=12, ring_steps=12))

    # 2. LV Inner Trabeculae Carneae (organic meandering muscular relief along posterior LV wall)
    lv_trab_curves = [
        [(0.60, -0.16, -0.39), (0.82, -0.44, -0.47), (1.04, -0.74, -0.45)],
        [(0.76, -0.06, -0.45), (1.02, -0.36, -0.50), (1.24, -0.68, -0.43)],
        [(0.96, -0.02, -0.47), (1.20, -0.28, -0.47), (1.42, -0.56, -0.37)],
        [(1.34, -0.14, -0.39), (1.10, -0.44, -0.49), (0.84, -0.78, -0.47)],
        [(1.22, 0.04, -0.41), (0.94, -0.24, -0.49), (0.68, -0.56, -0.43)],
        [(0.66, -0.58, -0.41), (0.92, -0.80, -0.45), (1.18, -0.96, -0.39)],
    ]
    for idx, pts in enumerate(lv_trab_curves):
        parts.append(make_tube_obj(f"_Trab_LV_{idx}", pts, [0.056, 0.068, 0.052], n_samples=10, ring_steps=8))

    # 3. RV Papillary Muscle + Moderator Band + Soft Organic Trabeculae (nestled smoothly into RV wall!)
    rv_pap_pts = [
        (-0.92, -0.92, -0.40),
        (-0.84, -0.68, -0.31),
        (-0.78, -0.44, -0.24),
    ]
    parts.append(make_tube_obj("_Pap_RV", rv_pap_pts, [0.125, 0.098, 0.062], n_samples=10, ring_steps=10))

    mod_band = [
        (-0.18, -0.62, -0.32),
        (-0.50, -0.74, -0.38),
        (-0.86, -0.78, -0.36),
    ]
    parts.append(make_tube_obj("_RV_ModBand", mod_band, [0.058, 0.050, 0.058], n_samples=10, ring_steps=8))

    # Nested ~0.06 deeper into posterior RV wall so they sculpt as soft organic ridges, never applied sticks!
    rv_trab_curves = [
        [(-1.38, -0.18, -0.37), (-1.12, -0.48, -0.47), (-0.80, -0.80, -0.45)],
        [(-1.22, -0.02, -0.45), (-0.88, -0.34, -0.51), (-0.52, -0.70, -0.47)],
        [(-0.98, -0.14, -0.49), (-0.68, -0.50, -0.49), (-0.36, -0.90, -0.43)],
        [(-0.60, -0.08, -0.45), (-0.84, -0.42, -0.51), (-1.16, -0.68, -0.43)],
        [(-0.36, -0.34, -0.41), (-0.62, -0.68, -0.47), (-0.90, -0.96, -0.39)],
    ]
    for idx, pts in enumerate(rv_trab_curves):
        parts.append(make_tube_obj(f"_Trab_RV_{idx}", pts, [0.048, 0.060, 0.046], n_samples=10, ring_steps=8))

    # Subtle pectinate muscle ridges inside Right Atrium roof
    ra_pect = [
        [(-1.62, 0.74, -0.36), (-1.40, 0.98, -0.48), (-1.12, 1.12, -0.44)],
        [(-1.54, 0.58, -0.42), (-1.28, 0.80, -0.50), (-0.98, 0.98, -0.46)],
    ]
    for idx, pts in enumerate(ra_pect):
        parts.append(make_tube_obj(f"_Pect_RA_{idx}", pts, [0.038, 0.046, 0.036], n_samples=8, ring_steps=8))

    merged = join_objects(parts[0], parts[1:])
    merged.name = "_Trabeculae"
    return merged


def build_context_great_vessels(mat_venous, mat_venous_in, mat_pulm_vein, mat_pulm_in, mat_tricuspid):
    """
    Build clean anatomical great vessel context stubs joined into Heart_Myocardium_Cutaway:
      - Superior Vena Cava (SVC) rising cleanly from the SUPERIOR roof of the RA (never poking inside cavity!)
      - Pulmonary Artery arch tucked STRICTLY BEHIND the aortic arch & ABOVE the LA (never crossing LA window!)
      - Left Pulmonary Vein stubs emerging cleanly from the EXTERIOR posterior-right LA wall (never poking inside LA!)
      - Soft organic Tricuspid Valve cusp hint nestled inside the RA->RV inflow
    """
    parts = []

    # Superior Vena Cava (SVC) starting strictly at the superior RA roof (y = 1.34, zero intrusion into RA cavity!)
    svc_pts = [
        (-1.22, 1.34, -0.24),
        (-1.26, 1.62, -0.26),
        (-1.30, 1.90, -0.26),
        (-1.32, 2.16, -0.26),
    ]
    svc = make_hollow_tube("_Ctx_SVC", svc_pts, [0.34, 0.295, 0.285, 0.29], wall_t=0.050, mat=mat_venous, mat_inner=mat_venous_in)
    parts.append(svc)

    # Pulmonary Artery Left Branch strictly BEHIND aortic arch (z = -0.56) & ABOVE LA cavity (y >= 1.44)!
    pa_pts = [
        (-0.46, 1.24, -0.54),
        (0.02, 1.46, -0.56),
        (0.58, 1.54, -0.54),
        (1.16, 1.48, -0.52),
        (1.60, 1.38, -0.52),
    ]
    pa = make_hollow_tube("_Ctx_PA", pa_pts, [0.28, 0.275, 0.26, 0.245, 0.235], wall_t=0.046, mat=mat_venous, mat_inner=mat_venous_in)
    parts.append(pa)

    # Left Superior & Inferior Pulmonary Vein stubs starting strictly OUTSIDE the LA cavity (x >= 1.62)!
    pv1_pts = [
        (1.62, 1.06, -0.36),
        (1.86, 1.12, -0.40),
        (2.08, 1.14, -0.44),
    ]
    pv2_pts = [
        (1.62, 0.72, -0.38),
        (1.86, 0.72, -0.44),
        (2.04, 0.68, -0.48),
    ]
    parts.append(make_hollow_tube("_Ctx_PV1", pv1_pts, [0.160, 0.145, 0.140], wall_t=0.030, mat=mat_pulm_vein, mat_inner=mat_pulm_in))
    parts.append(make_hollow_tube("_Ctx_PV2", pv2_pts, [0.150, 0.135, 0.130], wall_t=0.028, mat=mat_pulm_vein, mat_inner=mat_pulm_in))

    # Soft, organically curved Tricuspid Valve hint nestled deeper inside RA->RV inflow (-1.04, 0.34, -0.14)
    tric_bm = bmesh.new()
    for ang_s, ang_e, drop in [(0.62 * math.pi, 1.38 * math.pi, 0.28), (-0.38 * math.pi, 0.38 * math.pi, 0.25)]:
        grid_u, grid_v = 12, 8
        verts = []
        for iu in range(grid_u + 1):
            u = iu / grid_u
            ang = lerp(ang_s, ang_e, u)
            s_u = math.sin(u * math.pi)
            row = []
            for iv in range(grid_v + 1):
                v = iv / grid_v
                rx = lerp(0.32, 0.10, (v ** 0.76) * (0.60 + 0.40 * s_u))
                rz = lerp(0.22, 0.10, v ** 0.80)
                billow = 0.035 * math.sin(v * math.pi) * s_u
                x = -1.04 + math.cos(ang) * (rx + billow)
                z = -0.14 + math.sin(ang) * (rz + billow * 0.6)
                y = 0.34 - v * drop * (0.50 + 0.50 * s_u)
                row.append(tric_bm.verts.new(Vector((x, y, z))))
            verts.append(row)
        for iu in range(grid_u):
            for iv in range(grid_v):
                tric_bm.faces.new((verts[iu][iv], verts[iu + 1][iv], verts[iu + 1][iv + 1], verts[iu][iv + 1]))
    bmesh.ops.recalc_face_normals(tric_bm, faces=tric_bm.faces)
    tric_mesh = bpy.data.meshes.new("_Ctx_Tric")
    tric_bm.to_mesh(tric_mesh)
    tric_bm.free()
    tric_obj = bpy.data.objects.new("_Ctx_Tric", tric_mesh)
    bpy.context.collection.objects.link(tric_obj)
    tric_obj.data.materials.append(mat_tricuspid)
    sol = tric_obj.modifiers.new("Solid", "SOLIDIFY")
    sol.thickness = 0.018
    sol.offset = 0.0
    sub = tric_obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    apply_modifiers(tric_obj)
    parts.append(tric_obj)

    return parts


def build_heart_myocardium_cutaway(
    mat_myocardium_vc,
    mat_venous,
    mat_venous_in,
    mat_pulm_vein,
    mat_pulm_in,
    mat_tricuspid,
):
    """
    Assemble the sculpted Heart_Myocardium_Cutaway:
      1. Outer sculpted organic heart silhouette
      2. Subtract 4 anatomical chambers (3:1 LV vs RV wall thickness!)
      3. Subtract dual-window front cutaway
      4. Fuse sculpted 3D trabeculae carneae & papillary muscles cleanly via join + Voxel Remesh + Smooth!
      5. Bake silky-smooth continuous per-vertex anatomical zone colors (ZERO sawtooth triangle seams!
         ZERO muddy AO stains under vessels!):
           - Luminous warm terracotta-peach exterior epicardium
           - Smooth warm cream-ivory / peach-parchment beveled cutaway wall cross-section
           - Rich warm terracotta-rose inner chambers, trabeculae crests & recesses
    """
    outer = build_heart_outer_body()
    outer_bvh = build_bvh(outer)

    cavities = build_heart_cavities()
    cav_bvh = build_bvh(cavities)
    cutter = build_front_cutaway_cutter()
    cut_bvh = build_bvh(cutter)

    apply_boolean(outer, cavities, operation="DIFFERENCE", solver="EXACT")
    apply_boolean(outer, cutter, operation="DIFFERENCE", solver="EXACT")

    trab = build_trabeculae_and_papillary_muscles()
    apply_boolean(trab, cutter, operation="DIFFERENCE", solver="EXACT")
    join_objects(outer, [trab])

    remove_obj(cavities)
    remove_obj(cutter)

    # Fine voxel remesh + gentle smooth -> museum-grade rounded beveled cutaway rims & seamless trabeculae!
    apply_voxel_remesh_and_smooth(
        outer,
        voxel_size=0.029,
        smooth_iters=7,
        smooth_factor=0.46,
        decimate_ratio=0.52,
    )
    outer.name = "Heart_Myocardium_Cutaway"

    mesh = outer.data
    mesh.materials.clear()
    mesh.materials.append(mat_myocardium_vc)  # Unified smooth vertex-colored myocardium -> ZERO jagged material seams!

    concav = compute_vertex_concavity(mesh)

    # Continuous per-vertex anatomical zone blending (airbrushed Netter atlas precision!)
    col_epic_top = hex_rgb("#DC9580")    # Luminous warm sunlit terracotta-peach exterior
    col_epic_bot = hex_rgb("#CE806B")    # Soft warm rose-terracotta lower exterior
    col_rim = hex_rgb("#EED6C4")         # Smooth warm cream-ivory / peach-parchment beveled cutaway wall!
    col_endo_crest = hex_rgb("#DF8F7B")  # Warm terracotta-peach inner trabeculae crests
    col_endo_mid = hex_rgb("#C46E5E")    # Rich warm rose-terracotta mid endocardium
    col_endo_val = hex_rgb("#9B4940")    # Deep warm terracotta inter-trabecular valley (never black!)

    vert_colors = []
    for i, v in enumerate(mesh.vertices):
        p = v.co
        n = v.normal
        _, _, _, d_out = outer_bvh.find_nearest(p)
        _, _, _, d_cav = cav_bvh.find_nearest(p)
        _, _, _, d_cut = cut_bvh.find_nearest(p)

        # 1. Exterior vs Inner Endocardium smooth weight
        # Outer surface has d_out near 0 and strictly < d_cav
        w_ext = smoothstep(0.085, 0.028, d_out) * smoothstep(-0.02, 0.045, d_cav - d_out)

        # 2. Cutaway Bevel Rim smooth weight (strictly on faces carved by front cutaway facing +Z!)
        # Keep intact anterior septum/apical epicardium (d_out < 0.030) cleanly terracotta!
        w_cut_dist = smoothstep(0.072, 0.024, d_cut)
        w_cut_nrm = smoothstep(0.28, 0.62, n.z)
        w_not_intact_ext = smoothstep(0.018, 0.050, d_out)
        w_rim = clamp(w_cut_dist * w_cut_nrm * (0.20 + 0.80 * w_not_intact_ext), 0.0, 1.0)
        # On crisp flat front-facing cutaway lips (n.z > 0.72 and d_cut < 0.045), allow full clean ivory rim
        w_rim = max(w_rim, smoothstep(0.052, 0.018, d_cut) * smoothstep(0.65, 0.84, n.z))

        # Compute exterior color (spotless luminous warm gradient, ZERO dark AO!)
        ty = clamp((p.y + 2.0) / 3.8, 0.0, 1.0)
        c_ext = lerp_rgb(col_epic_bot, col_epic_top, ty)

        # Compute inner endocardium / trabeculae color
        depth_t = clamp((p.z + 0.52) / 0.66, 0.0, 1.0)
        ridge_t = clamp(0.50 - concav[i] * 0.44, 0.0, 1.0)
        mix_t = clamp(0.45 * depth_t + 0.55 * ridge_t, 0.0, 1.0)
        if mix_t < 0.5:
            c_in = lerp_rgb(col_endo_val, col_endo_mid, mix_t * 2.0)
        else:
            c_in = lerp_rgb(col_endo_mid, col_endo_crest, (mix_t - 0.5) * 2.0)

        c_base = lerp_rgb(c_in, c_ext, w_ext)
        c_final = lerp_rgb(c_base, col_rim, w_rim)
        vert_colors.append(c_final)

    write_vertex_colors(mesh, vert_colors)

    # Save BVH of final cutaway heart BEFORE joining great vessels
    final_heart_bvh = build_bvh(outer)

    # Join anatomical great vessel context stubs (SVC, PA arch, PV stubs, Tricuspid hint)
    ctx_parts = build_context_great_vessels(mat_venous, mat_venous_in, mat_pulm_vein, mat_pulm_in, mat_tricuspid)
    for cp in ctx_parts:
        write_vertex_colors(cp.data, [(1.0, 1.0, 1.0)] * len(cp.data.vertices))
    join_objects(outer, ctx_parts)
    outer.location = (0.0, 0.0, 0.0)
    smooth_mesh(outer)

    return outer, final_heart_bvh, outer_bvh


# =============================================================================
# 2. Aorta_Arch_Cutaway (Ascending Aorta Root Cutaway + Arch + 3 Branches)
# =============================================================================

def build_partial_cutaway_tube(
    name: str,
    points: list,
    inner_radii: list,
    wall_thicknesses: list,
    cut_t0: float,
    cut_t1: float,
    cut_half_angle: float,
    mat_outer,
    mat_rim,
    mat_inner,
    n_samples: int = 72,
    ring_steps: int = 34,
    sinus_bulge_t: float | None = None,
):
    frames = sample_curve_frames(points, n_samples, ref_forward=Vector((0.0, 0.0, 1.0)))

    def interp_list(vals, t):
        s = t * (len(vals) - 1)
        i = min(int(s), len(vals) - 2)
        return lerp(vals[i], vals[i + 1], s - i)

    bm = bmesh.new()

    def eval_r(t, ang):
        ri = interp_list(inner_radii, t)
        wt = interp_list(wall_thicknesses, t)
        if sinus_bulge_t is not None:
            dt = (t - sinus_bulge_t) / 0.09
            bulge_env = math.exp(-dt * dt)
            lobe = 0.5 + 0.5 * math.cos(3.0 * ang + math.pi / 2.0)
            ri += 0.045 * bulge_env * (0.55 + 0.45 * lobe)
        return ri, ri + wt

    arc_steps = ring_steps
    rim_steps = 4

    rings_outer = []
    rings_inner = []
    rings_lip_r = []
    rings_lip_l = []
    open_angs = []

    t_mid = 0.5 * (cut_t0 + cut_t1)
    half_w = 0.5 * (cut_t1 - cut_t0)

    for k, (t, pos, tan, fwd, side) in enumerate(frames):
        if cut_t0 <= 0.0:
            if t >= cut_t1:
                env = 0.0
            else:
                u_close = clamp((t - (cut_t1 - 0.075)) / 0.075, 0.0, 1.0)
                env = math.sqrt(max(0.0, 1.0 - u_close * u_close))
        else:
            u_norm = abs(t - t_mid) / max(1e-5, half_w)
            if u_norm >= 1.0:
                env = 0.0
            else:
                env = (max(0.0, 1.0 - (u_norm ** 3.2))) ** (1.0 / 2.2)

        open_ang = cut_half_angle * env
        open_angs.append(open_ang)

        th_start = open_ang
        th_end = 2.0 * math.pi - open_ang

        o_ring = []
        i_ring = []
        for j in range(arc_steps + 1):
            frac = j / arc_steps
            th = lerp(th_start, th_end, frac)
            ri, ro = eval_r(t, th)
            d = fwd * math.cos(th) + side * math.sin(th)
            o_ring.append(bm.verts.new(pos + d * ro))
            i_ring.append(bm.verts.new(pos + d * ri))
        rings_outer.append(o_ring)
        rings_inner.append(i_ring)

        lip_r = []
        lip_l = []
        ri0, ro0 = eval_r(t, th_start)
        rm0 = 0.5 * (ri0 + ro0)
        hr0 = 0.5 * (ro0 - ri0)
        d0 = fwd * math.cos(th_start) + side * math.sin(th_start)
        t0 = -fwd * math.sin(th_start) + side * math.cos(th_start)
        bulge_scale = clamp(open_ang / 0.14, 0.0, 1.0)
        for s in range(1, rim_steps):
            a = (s / rim_steps) * math.pi
            p = pos + d0 * (rm0 + hr0 * math.cos(a)) - t0 * (hr0 * 0.55 * math.sin(a) * bulge_scale)
            lip_r.append(bm.verts.new(p))
        rings_lip_r.append(lip_r)

        ri1, ro1 = eval_r(t, th_end)
        rm1 = 0.5 * (ri1 + ro1)
        hr1 = 0.5 * (ro1 - ri1)
        d1 = fwd * math.cos(th_end) + side * math.sin(th_end)
        t1 = -fwd * math.sin(th_end) + side * math.cos(th_end)
        for s in range(1, rim_steps):
            a = (s / rim_steps) * math.pi
            p = pos + d1 * (rm1 - hr1 * math.cos(a)) + t1 * (hr1 * 0.55 * math.sin(a) * bulge_scale)
            lip_l.append(bm.verts.new(p))
        rings_lip_l.append(lip_l)

    for k in range(len(frames) - 1):
        for j in range(arc_steps):
            f = bm.faces.new((rings_outer[k][j], rings_outer[k + 1][j], rings_outer[k + 1][j + 1], rings_outer[k][j + 1]))
            f.material_index = 0
        for j in range(arc_steps):
            f = bm.faces.new((rings_inner[k][j + 1], rings_inner[k + 1][j + 1], rings_inner[k + 1][j], rings_inner[k][j]))
            f.material_index = 2

        if open_angs[k] > 0.002 or open_angs[k + 1] > 0.002:
            loop_r0 = [rings_outer[k][0]] + rings_lip_r[k] + [rings_inner[k][0]]
            loop_r1 = [rings_outer[k + 1][0]] + rings_lip_r[k + 1] + [rings_inner[k + 1][0]]
            for s in range(len(loop_r0) - 1):
                f = bm.faces.new((loop_r0[s + 1], loop_r1[s + 1], loop_r1[s], loop_r0[s]))
                f.material_index = 1

            loop_l0 = [rings_inner[k][-1]] + rings_lip_l[k] + [rings_outer[k][-1]]
            loop_l1 = [rings_inner[k + 1][-1]] + rings_lip_l[k + 1] + [rings_outer[k + 1][-1]]
            for s in range(len(loop_l0) - 1):
                f = bm.faces.new((loop_l0[s + 1], loop_l1[s + 1], loop_l1[s], loop_l0[s]))
                f.material_index = 1

    for j in range(arc_steps):
        f0 = bm.faces.new((rings_outer[0][j + 1], rings_inner[0][j + 1], rings_inner[0][j], rings_outer[0][j]))
        f0.material_index = 1
        f1 = bm.faces.new((rings_outer[-1][j], rings_inner[-1][j], rings_inner[-1][j + 1], rings_outer[-1][j + 1]))
        f1.material_index = 1

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0015)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)  # 0
    obj.data.materials.append(mat_rim)    # 1
    obj.data.materials.append(mat_inner)  # 2
    smooth_mesh(obj)
    return obj


def build_aorta_arch_cutaway(mat_outer, mat_rim, mat_inner, mat_ostium):
    """
    Build Aorta_Arch_Cutaway:
      - Ascending Aorta & Aortic Root (with 3 Sinuses of Valsalva gentle bulges)
      - Sleek front cutaway window exposing Aortic Valve Leaflets & coronary ostia
      - Graceful arched intact Aortic Arch + 3 upper arch branches
    """
    aorta = build_partial_cutaway_tube(
        name="Aorta_Arch_Cutaway",
        points=AORTA_PTS,
        inner_radii=[0.24, 0.275, 0.240, 0.250, 0.260, 0.255, 0.245, 0.230, 0.215],
        wall_thicknesses=[0.060, 0.058, 0.058, 0.060, 0.060, 0.058, 0.056, 0.054, 0.054],
        cut_t0=0.0,
        cut_t1=0.41,
        cut_half_angle=0.43 * math.pi,
        mat_outer=mat_outer,
        mat_rim=mat_rim,
        mat_inner=mat_inner,
        n_samples=68,
        ring_steps=34,
        sinus_bulge_t=0.14,
    )

    brachio_pts = [
        (0.05, 1.76, -0.04),
        (-0.01, 2.04, -0.06),
        (-0.10, 2.28, -0.08),
    ]
    carotid_pts = [
        (0.30, 1.88, -0.14),
        (0.28, 2.14, -0.16),
        (0.26, 2.34, -0.18),
    ]
    subclavian_pts = [
        (0.58, 1.80, -0.28),
        (0.62, 2.06, -0.30),
        (0.68, 2.26, -0.34),
    ]

    b1 = make_hollow_tube("_Ao_Brachio", brachio_pts, [0.135, 0.122, 0.118], wall_t=0.032, n_samples=14, ring_steps=18, mat=mat_outer, mat_inner=mat_inner)
    b2 = make_hollow_tube("_Ao_Carotid", carotid_pts, [0.100, 0.092, 0.088], wall_t=0.026, n_samples=14, ring_steps=16, mat=mat_outer, mat_inner=mat_inner)
    b3 = make_hollow_tube("_Ao_Subclav", subclavian_pts, [0.110, 0.100, 0.095], wall_t=0.028, n_samples=14, ring_steps=16, mat=mat_outer, mat_inner=mat_inner)

    # Recessed coronary ostia on lateral inner aortic sinus walls (strictly above semilunar valve cusps!)
    ost_left = make_ellipsoid_obj("_Ao_OstL", (0.28, 0.88, 0.10), (0.038, 0.044, 0.036), (0.0, 0.25, 0.0), 2)
    ost_left.data.materials.append(mat_ostium)
    ost_right = make_ellipsoid_obj("_Ao_OstR", (-0.17, 0.87, 0.08), (0.036, 0.042, 0.034), (0.0, -0.25, 0.0), 2)
    ost_right.data.materials.append(mat_ostium)

    join_objects(aorta, [b1, b2, b3, ost_left, ost_right])
    aorta.location = (0.0, 0.0, 0.0)
    smooth_mesh(aorta)
    return aorta


# =============================================================================
# 3. Aortic_Valve_Leaflets (Origin STRICTLY at AORTIC_VALVE_CENTER!)
# =============================================================================

def build_aortic_valve_leaflets(mat_valve):
    """
    Build 3 sculpted semilunar cusps (Posterior/Non-Coronary, Left Coronary, Right Coronary)
    as graceful cupped swallow-nest pockets nestled cleanly inside the aortic sinuses!
    Object origin is STRICTLY at AORTIC_VALVE_CENTER.
    """
    axis_y = catmull_rom_tangent(AORTA_PTS, 0.125).normalized()
    fwd_z = Vector((0.0, 0.0, 1.0))
    fwd_z = (fwd_z - axis_y * fwd_z.dot(axis_y)).normalized()
    right_x = axis_y.cross(fwd_z).normalized()

    bm = bmesh.new()
    r_wall = 0.278
    cusp_h = 0.155
    u_steps = 18
    v_steps = 10

    # Place all 3 cupped semilunar pockets strictly inside the open aortic root cutaway arc
    # (posterior cusp at pi, left cusp at +0.62*pi, right cusp at -0.62*pi -> all 3 cups open cleanly upward!)
    cusp_specs = [
        (math.pi, 0.30 * math.pi),
        (0.58 * math.pi, 0.26 * math.pi),
        (-0.58 * math.pi, 0.26 * math.pi),
    ]

    for c_ang, half_span in cusp_specs:
        grid = []
        for iu in range(u_steps + 1):
            u = iu / u_steps
            s_u = math.sin(u * math.pi)
            ang = c_ang + lerp(-half_span, half_span, u)
            row = []
            for iv in range(v_steps + 1):
                v = iv / v_steps
                # Semilunar U-hinge curving smoothly up to commissures
                y_base = -0.095 * s_u + 0.055 * (1.0 - s_u)
                y_free = cusp_h * (0.55 + 0.45 * (1.0 - 0.15 * s_u))
                # Deep concave upward-facing pocket cup
                y_loc = lerp(y_base, y_free, v ** 0.88) - 0.062 * math.sin(v * math.pi) * s_u

                # Arch smoothly inward toward central triangular orifice (radius ~0.065)
                r_free = lerp(r_wall * 0.94, 0.062, s_u ** 0.80)
                r_loc = lerp(r_wall, r_free, v ** 0.72)
                r_loc += 0.022 * math.sin(v * math.pi) * s_u

                dir_rad = fwd_z * math.cos(ang) + right_x * math.sin(ang)
                p = dir_rad * r_loc + axis_y * y_loc
                row.append(bm.verts.new(p))
            grid.append(row)

        for iu in range(u_steps):
            for iv in range(v_steps):
                bm.faces.new((grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1]))

        # Delicate nodule of Arantius at midpoint of free margin
        mid_dir = fwd_z * math.cos(c_ang) + right_x * math.sin(c_ang)
        nod_pos = mid_dir * 0.068 + axis_y * (cusp_h * 0.92)
        bmesh.ops.create_icosphere(
            bm,
            subdivisions=2,
            radius=0.016,
            matrix=Matrix.Translation(nod_pos),
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Aortic_Valve_Leaflets")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Aortic_Valve_Leaflets", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = AORTIC_VALVE_CENTER.copy()
    obj.data.materials.append(mat_valve)

    sol = obj.modifiers.new("Solid", "SOLIDIFY")
    sol.thickness = 0.016
    sol.offset = 0.0
    sub = obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    apply_modifiers(obj)
    return obj


# =============================================================================
# 4. Mitral_Valve_Leaflets (Origin STRICTLY at MITRAL_VALVE_CENTER!)
# =============================================================================

def build_mitral_valve_leaflets(mat_valve, mat_chordae):
    """
    Build sculpted bicuspid Mitral Valve (organic curved anterior & posterior sails)
    with distinct fan-like 3D chordae tendineae anchoring cleanly into the two LV papillary muscles!
    Object origin is STRICTLY at MITRAL_VALVE_CENTER.
    """
    bm_leaf = bmesh.new()

    def build_leaflet(ang_start, ang_end, drop_len, scallop_amp, r_annulus_x=0.35, r_annulus_z=0.26):
        u_steps = 20
        v_steps = 12
        grid = []
        free_edge_pts = []
        for iu in range(u_steps + 1):
            u = iu / u_steps
            ang = lerp(ang_start, ang_end, u)
            s_u = math.sin(u * math.pi)
            scallop = scallop_amp * math.sin(u * 3.0 * math.pi) * s_u
            row = []
            for iv in range(v_steps + 1):
                v = iv / v_steps
                rx = lerp(r_annulus_x, 0.115, (v ** 0.72) * (0.58 + 0.42 * s_u))
                rz = lerp(r_annulus_z, 0.125, (v ** 0.78) * (0.52 + 0.48 * s_u))
                billow = 0.058 * math.sin(v * math.pi) * s_u
                x = math.cos(ang) * (rx + billow)
                z = math.sin(ang) * (rz + billow * 0.65)
                y = -v * (drop_len * (0.52 + 0.48 * s_u) + scallop)
                p = Vector((x, y, z))
                row.append(bm_leaf.verts.new(p))
                if iv == v_steps:
                    free_edge_pts.append(p)
            grid.append(row)

        for iu in range(u_steps):
            for iv in range(v_steps):
                bm_leaf.faces.new((grid[iu][iv], grid[iu + 1][iv], grid[iu + 1][iv + 1], grid[iu][iv + 1]))
        return free_edge_pts

    ant_edge = build_leaflet(0.56 * math.pi, 1.44 * math.pi, drop_len=0.40, scallop_amp=0.015)
    post_edge = build_leaflet(-0.44 * math.pi, 0.44 * math.pi, drop_len=0.35, scallop_amp=0.026)

    bmesh.ops.remove_doubles(bm_leaf, verts=bm_leaf.verts, dist=0.002)
    bmesh.ops.recalc_face_normals(bm_leaf, faces=bm_leaf.faces)

    leaf_mesh = bpy.data.meshes.new("Mitral_Valve_Leaflets")
    bm_leaf.to_mesh(leaf_mesh)
    bm_leaf.free()

    mitral_obj = bpy.data.objects.new("Mitral_Valve_Leaflets", leaf_mesh)
    bpy.context.collection.objects.link(mitral_obj)
    mitral_obj.location = MITRAL_VALVE_CENTER.copy()
    mitral_obj.data.materials.append(mat_valve)

    sol = mitral_obj.modifiers.new("Solid", "SOLIDIFY")
    sol.thickness = 0.022
    sol.offset = 0.0
    sub = mitral_obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    apply_modifiers(mitral_obj)

    # 10 distinct fan-like 3D Chordae Tendineae fanned clearly across both papillary muscle apices!
    pap_post_loc = (LV_PAP_POST_TIP - MITRAL_VALVE_CENTER) + Vector((-0.02, -0.05, -0.02))
    pap_ant_loc = (LV_PAP_ANT_TIP - MITRAL_VALVE_CENTER) + Vector((0.02, -0.05, -0.02))

    chord_objs = []
    sample_indices = [3, 6, 10, 14, 17]
    for edge_idx, edge_pts in enumerate([ant_edge, post_edge]):
        for k, si in enumerate(sample_indices):
            p_start = edge_pts[si].copy()
            base_target = pap_post_loc if edge_idx == 0 else pap_ant_loc
            # Spread anchor slightly across the rounded apex of each papillary muscle so individual strands read crisply!
            spread_x = (k - 2) * 0.018
            spread_z = (1 if k % 2 == 0 else -1) * 0.016
            target = base_target + Vector((spread_x, 0.0, spread_z))
            fan_off = Vector(((0.032 if edge_idx == 1 else -0.032) * math.sin((k / 4.0) * math.pi), -0.02, spread_z * 0.8))
            p_mid = p_start.lerp(target, 0.50) + fan_off
            c_pts = [
                tuple(p_start + MITRAL_VALVE_CENTER),
                tuple(p_mid + MITRAL_VALVE_CENTER),
                tuple(target + MITRAL_VALVE_CENTER),
            ]
            c_obj = make_tube_obj(
                f"_Chord_{edge_idx}_{k}",
                c_pts,
                [0.012, 0.0085, 0.011],
                n_samples=8,
                ring_steps=6,
                cap_start=True,
                cap_end=True,
                mat=mat_chordae,
            )
            chord_objs.append(c_obj)

    join_objects(mitral_obj, chord_objs)
    mitral_obj.location = MITRAL_VALVE_CENTER.copy()
    smooth_mesh(mitral_obj)
    return mitral_obj


# =============================================================================
# 5. Coronary_Artery_Main (LMCA -> LAD Cutaway + Diagonal Branches on Ischemic Zone)
# =============================================================================

def build_coronary_artery_main(heart_bvh: BVHTree, surface_bvh: BVHTree, mat_outer, mat_rim, mat_inner):
    """
    Build Coronary_Artery_Main:
      - Emerges cleanly from lateral +X Left Aortic Sinus Ostium
      - Courses snugly down the anterior interventricular groove with a crisp stadium-oval
        longitudinal front cutaway window along its mid-segment (t in [0.35, 0.65])!
      - Distal LAD & Diagonal Branches D1/D2 sit cleanly ON TOP of Ischemic_Myocardium_Zone!
      - Short resected LCx & RCA proximal stumps give anatomical completeness without crossing open chamber windows!
    """
    lad_radii = [0.094, 0.120, 0.140, LAD_CUT_INNER_R + LAD_CUT_WALL_T, LAD_CUT_INNER_R + LAD_CUT_WALL_T, LAD_CUT_INNER_R + LAD_CUT_WALL_T, 0.100, 0.068, 0.036]
    lad_pts = list(LAD_PTS_RAW)

    # Conform mid-LAD P2..P5 snugly onto the anterior interventricular septum bridge
    for idx in (2, 3, 4, 5):
        p = Vector(lad_pts[idx])
        loc, nrm, _fi, dist = heart_bvh.ray_cast(Vector((p.x, p.y, 2.2)), Vector((0.0, 0.0, -1.0)), 3.5)
        if loc is not None and loc.z > 0.25:
            target_z = loc.z + lad_radii[idx] * 0.72
            lad_pts[idx] = (p.x, p.y, lerp(p.z, target_z, 0.75))

    # Conform distal LAD P6..P8 proudly ON TOP of the combined heart + ischemic surface so NEVER buried!
    lad_pts[6:] = conform_points_to_surface(LAD_PTS_RAW[6:], lad_radii[6:], surface_bvh, keep_first=0, surface_offset_ratio=0.88)

    lad = build_partial_cutaway_tube(
        name="Coronary_Artery_Main",
        points=lad_pts,
        inner_radii=[0.066, 0.088, 0.102, LAD_CUT_INNER_R, LAD_CUT_INNER_R, LAD_CUT_INNER_R, 0.070, 0.042, 0.010],
        wall_thicknesses=[0.024, 0.032, 0.038, LAD_CUT_WALL_T, LAD_CUT_WALL_T, LAD_CUT_WALL_T, 0.026, 0.016, 0.008],
        cut_t0=LAD_CUT_T0,
        cut_t1=LAD_CUT_T1,
        cut_half_angle=0.45 * math.pi,
        mat_outer=mat_outer,
        mat_rim=mat_rim,
        mat_inner=mat_inner,
        n_samples=84,
        ring_steps=32,
    )

    # Diagonal branches D1 & D2 anchored on distal LAD and sitting cleanly ON TOP of Ischemic_Myocardium_Zone!
    d1_start = catmull_rom_sample(lad_pts, 0.72)
    d1_raw = [tuple(d1_start)] + DIAG1_PTS_RAW[1:]
    d1_r = [0.060, 0.046, 0.030, 0.011]
    d1_pts = conform_points_to_surface(d1_raw, d1_r, surface_bvh, keep_first=1, surface_offset_ratio=0.92)
    d1 = make_tube_obj("_Cor_D1", d1_pts, d1_r, n_samples=20, ring_steps=12, mat=mat_outer)

    d2_start = catmull_rom_sample(lad_pts, 0.85)
    d2_raw = [tuple(d2_start)] + DIAG2_PTS_RAW[1:]
    d2_r = [0.044, 0.028, 0.010]
    d2_pts = conform_points_to_surface(d2_raw, d2_r, surface_bvh, keep_first=1, surface_offset_ratio=0.92)
    d2 = make_tube_obj("_Cor_D2", d2_pts, d2_r, n_samples=16, ring_steps=12, mat=mat_outer)

    # Short resected LCx & RCA proximal stumps (clean hollow bevel ends, NEVER crossing open chamber windows!)
    lcx_start = catmull_rom_sample(lad_pts, 0.22)
    lcx_pts = [tuple(lcx_start), (lcx_start.x + 0.14, lcx_start.y + 0.04, lcx_start.z - 0.12), (lcx_start.x + 0.24, lcx_start.y + 0.02, lcx_start.z - 0.28)]
    lcx = make_hollow_tube("_Cor_LCx_Stump", lcx_pts, [0.082, 0.074, 0.068], wall_t=0.022, n_samples=10, ring_steps=14, mat=mat_outer, mat_inner=mat_inner)

    rca = make_hollow_tube("_Cor_RCA_Stump", RCA_STUMP_PTS, [0.066, 0.062, 0.056], wall_t=0.018, n_samples=10, ring_steps=14, mat=mat_outer, mat_inner=mat_inner)

    join_objects(lad, [d1, d2, lcx, rca])
    lad.location = (0.0, 0.0, 0.0)
    smooth_mesh(lad)
    return lad, lad_pts


# =============================================================================
# 6. Coronary_Plaque_Core (Origin STRICTLY at Plaque Base inside LAD Cutaway!)
# =============================================================================

def build_coronary_plaque_core(lad_pts: list, mat_plaque):
    """
    Build Coronary_Plaque_Core:
      - Organic waxy amber-gold atherosclerotic lipid plaque dome lining the +X inner wall of the
        mid-LAD cutaway lumen.
      - Object origin STRICTLY at PLAQUE_BASE_ORIGIN (flush on +X inner wall), protruding in -X!
    """
    p_center = catmull_rom_sample(lad_pts, LAD_PLAQUE_T)
    tan = catmull_rom_tangent(lad_pts, LAD_PLAQUE_T)
    fwd = Vector((0.0, 0.0, 1.0))
    fwd = (fwd - tan * fwd.dot(tan)).normalized()
    side = fwd.cross(tan).normalized()

    plaque_base_origin = p_center + side * (LAD_CUT_INNER_R + 0.008)

    bm = bmesh.new()
    u_steps = 30
    v_steps = 24

    lumen_r = LAD_CUT_INNER_R
    max_protrusion = lumen_r * 1.68
    t_half_span = 0.112

    col_lipid = hex_rgb("#DDA83B")
    col_deep_lipid = hex_rgb("#C48A22")
    col_fibrous_cap = hex_rgb("#F2DFA8")

    rings = []
    vert_cap_factor = []

    for iu in range(u_steps + 1):
        u = iu / u_steps
        s_u = math.sin(u * math.pi)
        env_u = s_u ** 0.76

        t_curr = LAD_PLAQUE_T + lerp(-t_half_span, t_half_span, u)
        pos_curr = catmull_rom_sample(lad_pts, t_curr)
        tan_curr = catmull_rom_tangent(lad_pts, t_curr)
        fwd_curr = Vector((0.0, 0.0, 1.0))
        fwd_curr = (fwd_curr - tan_curr * fwd_curr.dot(tan_curr)).normalized()
        side_curr = fwd_curr.cross(tan_curr).normalized()

        lobule = 1.0 + 0.065 * math.sin(u * 3.0 * math.pi + 0.4) - 0.04 * math.cos(u * 5.0 * math.pi)

        ring = []
        for iv in range(v_steps):
            v = iv / v_steps
            if v <= 0.5:
                f = v / 0.5
                ang = lerp(0.46 * math.pi, 0.94 * math.pi, f)
                r_wall = lumen_r + 0.004
                ang_mid = 0.68 * math.pi
                ang_eff = lerp(ang_mid, ang, 0.25 + 0.75 * env_u)
                d = fwd_curr * math.cos(ang_eff) + side_curr * math.sin(ang_eff)
                p_world = pos_curr + d * r_wall
                cap_f = 0.0
            else:
                f = (v - 0.5) / 0.5
                s_v = math.sin(f * math.pi)
                ang_back = lerp(0.68 * math.pi, 0.94 * math.pi, 0.25 + 0.75 * env_u)
                ang_front = lerp(0.68 * math.pi, 0.46 * math.pi, 0.25 + 0.75 * env_u)
                p_back = pos_curr + (fwd_curr * math.cos(ang_back) + side_curr * math.sin(ang_back)) * (lumen_r + 0.004)
                p_front = pos_curr + (fwd_curr * math.cos(ang_front) + side_curr * math.sin(ang_front)) * (lumen_r + 0.004)
                p_chord = p_back.lerp(p_front, f)

                protrude = max_protrusion * env_u * (s_v ** 0.72) * lobule
                micro = 0.005 * math.sin(u * 9.0 + f * 6.0) * s_v * env_u
                bulge_dir = (-side_curr * 0.96 + fwd_curr * 0.28).normalized()
                p_world = p_chord + bulge_dir * (protrude + micro)

                rel = p_world - pos_curr
                rel_perp = rel - tan_curr * rel.dot(tan_curr)
                max_r = lumen_r - 0.006
                if rel_perp.length > max_r and 0.08 < f < 0.92:
                    rel_perp = rel_perp.normalized() * max_r
                    p_world = pos_curr + tan_curr * rel.dot(tan_curr) + rel_perp

                cap_f = clamp(s_v * env_u, 0.0, 1.0)

            ring.append(bm.verts.new(p_world - plaque_base_origin))
            vert_cap_factor.append(cap_f)
        rings.append(ring)

    for iu in range(u_steps):
        for iv in range(v_steps):
            ivn = (iv + 1) % v_steps
            bm.faces.new((rings[iu][iv], rings[iu + 1][iv], rings[iu + 1][ivn], rings[iu][ivn]))

    c_top = bm.verts.new(sum((v.co for v in rings[0]), Vector()) / len(rings[0]))
    vert_cap_factor.append(0.15)
    c_bot = bm.verts.new(sum((v.co for v in rings[-1]), Vector()) / len(rings[-1]))
    vert_cap_factor.append(0.15)
    for iv in range(v_steps):
        ivn = (iv + 1) % v_steps
        bm.faces.new((c_top, rings[0][ivn], rings[0][iv]))
        bm.faces.new((c_bot, rings[-1][iv], rings[-1][ivn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Coronary_Plaque_Core")
    bm.to_mesh(mesh)
    bm.free()

    vcols = []
    for cf in vert_cap_factor:
        if cf < 0.55:
            vcols.append(lerp_rgb(col_deep_lipid, col_lipid, cf / 0.55))
        else:
            vcols.append(lerp_rgb(col_lipid, col_fibrous_cap, ((cf - 0.55) / 0.45) * 0.65))
    write_vertex_colors(mesh, vcols)

    obj = bpy.data.objects.new("Coronary_Plaque_Core", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = plaque_base_origin.copy()
    obj.data.materials.append(mat_plaque)
    smooth_mesh(obj)
    return obj, plaque_base_origin, p_center


# =============================================================================
# 7. Ischemic_Myocardium_Zone (Smoothly Contoured Anterior-Apical LV Patch)
# =============================================================================

def build_ischemic_myocardium_zone(heart_bvh: BVHTree, mat_ischemic):
    """
    Build Ischemic_Myocardium_Zone:
      - Smoothly contoured anterior-apical left ventricular wall patch strictly downstream
        of the LAD plaque (directly under distal LAD + D1/D2 diagonal branches!).
      - Clean un-darkened healthy warm rose-terracotta base color so Three.js can smoothly tint it
        toward dusk-violet / pale ischemic slate as oxygen supply < demand!
    """
    bm = bmesh.new()
    n_rad = 18
    n_ang = 52

    center_2d = Vector((0.88, -1.42))
    rings = []

    def project_to_heart(x: float, y: float, offset_n: float) -> Vector:
        origin = Vector((x, y, 2.5))
        direction = Vector((0.0, 0.0, -1.0))
        loc, nrm, _idx, _dist = heart_bvh.ray_cast(origin, direction, 4.0)
        if loc is None:
            loc, nrm, _idx, _dist = heart_bvh.find_nearest(Vector((x, y, 0.35)))
        if nrm.length < 1e-5:
            nrm = Vector((0.0, 0.0, 1.0))
        return loc + nrm.normalized() * offset_n

    v_center = bm.verts.new(project_to_heart(center_2d.x, center_2d.y, 0.016))

    for ir in range(1, n_rad + 1):
        rf = ir / n_rad
        if rf < 0.76:
            off_n = 0.016
        else:
            t_edge = (rf - 0.76) / 0.24
            off_n = lerp(0.016, -0.012, smoothstep(0.0, 1.0, t_edge))

        ring = []
        for ia in range(n_ang):
            ang = (ia / n_ang) * 2.0 * math.pi
            # Organic myocardial territory teardrop spanning anterior-apical LV wall under distal LAD & D1/D2!
            rx = 0.58 + 0.08 * math.cos(ang - 0.35) - 0.04 * math.sin(2.0 * ang)
            ry = 0.50 + 0.07 * math.sin(ang + 0.30) + 0.03 * math.cos(3.0 * ang)
            dx_raw = math.cos(ang) * rx * rf
            dy_raw = math.sin(ang) * ry * rf
            rot = -0.20
            px = min(center_2d.x + dx_raw * math.cos(rot) - dy_raw * math.sin(rot), 1.44)
            py = center_2d.y + dx_raw * math.sin(rot) + dy_raw * math.cos(rot)
            # Keep upper boundary cleanly below the LV cutaway window rim (y <= -0.96) so it stays strictly on epicardium!
            py = min(py, -0.96 - 0.05 * math.cos((px - 0.90) * 1.6))
            ring.append(bm.verts.new(project_to_heart(px, py, off_n)))
        rings.append(ring)

    for ia in range(n_ang):
        ian = (ia + 1) % n_ang
        bm.faces.new((v_center, rings[0][ia], rings[0][ian]))

    for ir in range(len(rings) - 1):
        for ia in range(n_ang):
            ian = (ia + 1) % n_ang
            bm.faces.new((rings[ir][ia], rings[ir + 1][ia], rings[ir + 1][ian], rings[ir][ian]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Ischemic_Myocardium_Zone")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Ischemic_Myocardium_Zone", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.data.materials.append(mat_ischemic)

    sm = obj.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.40
    sm.iterations = 4
    apply_modifiers(obj)
    return obj


# =============================================================================
# Master Builder & Preview Renderer
# =============================================================================

def build_heart(output_path: str, preview_path: str | None = None):
    clear_scene()

    # Style A Anatomical Atlas Material Palette (Museum Illustration, ZERO jagged seams, ZERO muddy shadows!)
    mat_myocardium_vc = make_material(
        "Mat_Heart_Myocardium",
        base_color=(1.0, 1.0, 1.0),      # Smoothly blends Epicardium, Cream-Ivory Cut Rim, and Terracotta Endocardium!
        roughness=0.45,
        coat=0.16,
        coat_roughness=0.30,
        use_vertex_color=True,
    )
    mat_venous = make_material(
        "Mat_Heart_Venous",
        base_color=hex_rgb("#4A7484"),   # Muted Style A venous slate-teal (SVC & Pulmonary Artery)
        roughness=0.42,
        coat=0.18,
    )
    mat_venous_in = make_material(
        "Mat_Heart_Venous_In",
        base_color=hex_rgb("#355664"),
        roughness=0.45,
        coat=0.14,
    )
    mat_pulm_vein = make_material(
        "Mat_Heart_PulmVein",
        base_color=hex_rgb("#C46B5E"),
        roughness=0.44,
        coat=0.16,
    )
    mat_pulm_in = make_material(
        "Mat_Heart_PulmVein_In",
        base_color=hex_rgb("#8F3B34"),
        roughness=0.45,
        coat=0.14,
    )
    mat_aorta_outer = make_material(
        "Mat_Aorta_Outer",
        base_color=hex_rgb("#B84A39"),   # Muted arterial cinnabar (#B84A39)
        roughness=0.38,
        coat=0.22,
        coat_roughness=0.26,
    )
    mat_aorta_rim = make_material(
        "Mat_Aorta_CutRim",
        base_color=hex_rgb("#E5BDA9"),
        roughness=0.42,
        coat=0.14,
    )
    mat_aorta_inner = make_material(
        "Mat_Aorta_Inner",
        base_color=hex_rgb("#96352C"),
        roughness=0.34,
        coat=0.26,
    )
    mat_ostium = make_material(
        "Mat_Coronary_Ostium",
        base_color=hex_rgb("#681E1A"),
        roughness=0.45,
        coat=0.10,
    )
    mat_valve = make_material(
        "Mat_Valve_Leaflets",
        base_color=hex_rgb("#F6ECDA"),   # Translucent pale ivory-cream cusps
        roughness=0.30,
        coat=0.28,
        coat_roughness=0.22,
    )
    mat_chordae = make_material(
        "Mat_Chordae_Tendineae",
        base_color=hex_rgb("#EDE0CA"),
        roughness=0.34,
        coat=0.24,
    )
    mat_coronary_outer = make_material(
        "Mat_Coronary_Outer",
        base_color=hex_rgb("#BC4938"),
        roughness=0.34,
        coat=0.28,
        coat_roughness=0.22,
    )
    mat_coronary_rim = make_material(
        "Mat_Coronary_CutRim",
        base_color=hex_rgb("#E6B5A0"),
        roughness=0.40,
        coat=0.16,
    )
    mat_coronary_inner = make_material(
        "Mat_Coronary_Lumen",
        base_color=hex_rgb("#8F2B25"),
        roughness=0.26,
        coat=0.36,
        coat_roughness=0.18,
    )
    mat_plaque = make_material(
        "Mat_Coronary_Plaque",
        base_color=(1.0, 1.0, 1.0),      # Waxy amber-gold #D9A438 -> fibrous cap vertex colors
        roughness=0.34,
        coat=0.32,
        coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_ischemic = make_material(
        "Mat_Ischemic_Myocardium",
        base_color=hex_rgb("#D98370"),   # Clean un-darkened healthy warm rose-terracotta (Three.js tints to dusk-violet!)
        roughness=0.45,
        coat=0.16,
        coat_roughness=0.30,
    )

    # 1. Heart_Myocardium_Cutaway
    heart_obj, heart_bvh, outer_bvh = build_heart_myocardium_cutaway(
        mat_myocardium_vc,
        mat_venous,
        mat_venous_in,
        mat_pulm_vein,
        mat_pulm_in,
        mat_valve,
    )

    # 2. Aorta_Arch_Cutaway
    build_aorta_arch_cutaway(mat_aorta_outer, mat_aorta_rim, mat_aorta_inner, mat_ostium)

    # 3. Aortic_Valve_Leaflets (origin strictly at AORTIC_VALVE_CENTER)
    build_aortic_valve_leaflets(mat_valve)

    # 4. Mitral_Valve_Leaflets (origin strictly at MITRAL_VALVE_CENTER)
    build_mitral_valve_leaflets(mat_valve, mat_chordae)

    # 7. Build Ischemic_Myocardium_Zone BEFORE distal coronary branches so distal LAD & D1/D2 sit cleanly ON TOP of it!
    ischemic_obj = build_ischemic_myocardium_zone(heart_bvh, mat_ischemic)

    # Build combined BVH of heart + ischemic patch for proud distal vessel conformity
    bm_comb = bmesh.new()
    bm_comb.from_mesh(heart_obj.data)
    bm_comb.from_mesh(ischemic_obj.data)
    bm_comb.faces.ensure_lookup_table()
    surface_bvh = BVHTree.FromBMesh(bm_comb)
    bm_comb.free()

    # 5. Coronary_Artery_Main
    coronary_obj, lad_pts = build_coronary_artery_main(heart_bvh, surface_bvh, mat_coronary_outer, mat_coronary_rim, mat_coronary_inner)

    # 6. Coronary_Plaque_Core (origin strictly at plaque base inside LAD cutaway lumen)
    plaque_obj, plaque_base_origin, plaque_lumen_center = build_coronary_plaque_core(lad_pts, mat_plaque)

    # -------------------------------------------------------------------------
    # Bounding Box & Mesh Diagnostics
    # -------------------------------------------------------------------------
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    print(f"[NH MNK] Total exported meshes: {len(mesh_objs)}")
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
    print(
        f"[NH MNK] Heart BBox: min=({min_v.x:.2f},{min_v.y:.2f},{min_v.z:.2f}) "
        f"max=({max_v.x:.2f},{max_v.y:.2f},{max_v.z:.2f}) "
        f"dims=({dims.x:.2f} x {dims.y:.2f} x {dims.z:.2f})"
    )
    print(
        f"[NH MNK] Plaque Base Origin = ({plaque_base_origin.x:.3f}, {plaque_base_origin.y:.3f}, {plaque_base_origin.z:.3f}) | "
        f"Lumen Center = ({plaque_lumen_center.x:.3f}, {plaque_lumen_center.y:.3f}, {plaque_lumen_center.z:.3f})"
    )
    print("[NH MNK] Conformed LAD Spline Points:")
    for i, pt in enumerate(lad_pts):
        print(f"  LAD[{i}] = ({pt[0]:.3f}, {pt[1]:.3f}, {pt[2]:.3f})")

    # -------------------------------------------------------------------------
    # Export Clean GLB (export_yup=False -> Blender XYZ = Three.js XYZ!)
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
    print(f"[NH MNK] Exported Heart GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_previews(preview_path, plaque_lumen_center)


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


def render_previews(preview_path: str, plaque_center: Vector):
    """Render BOTH Front Overview AND 35-deg Oblique Close-Up on LAD Cutaway + Valves on #F6F5F0 warm paper."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 920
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

    add_area_light("KeyLight", (4.5, 4.8, 6.8), (0.0, 0.0, 0.0), 460.0, 4.5, "#FFF7EC")
    add_area_light("FillLight", (-5.2, -0.8, 5.8), (0.0, 0.0, 0.0), 210.0, 5.8, "#EAEFF4")
    add_area_light("RimLight", (0.5, 4.6, -5.8), (0.0, 0.0, 0.0), 220.0, 4.2, "#FCE8D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.0

    # Render 1: Front Anatomical Atlas Overview (+Y strictly UP)
    cam_target = Vector((0.06, 0.08, 0.0))
    cam_obj.matrix_world = look_at_y_up(Vector((0.06, 0.08, 7.8)), cam_target)
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Front Overview -> {preview_path}")

    # Render 2: 35-degree Oblique Close-Up on LAD Coronary Cutaway Window + Aortic/Mitral Valves!
    base, ext = os.path.splitext(preview_path)
    closeup_path = f"{base}_closeup{ext}"
    cu_target = Vector((0.46, 0.10, 0.34))
    dist = 3.65
    ang_rad = math.radians(35.0)
    cu_pos = cu_target + Vector((-dist * math.sin(ang_rad), 0.36, dist * math.cos(ang_rad)))
    cam_obj.matrix_world = look_at_y_up(cu_pos, cu_target)
    scene.render.filepath = closeup_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered 35-deg Oblique Close-Up -> {closeup_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "heart.glb")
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
    build_heart(out, preview_path=preview)
