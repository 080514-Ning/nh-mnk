"""
NH MNK - High-Craft Procedural 3D Alveolus & Capillary Cutaway Model Generator (Blender 5.3 bpy)
Generates a museum-grade anatomical atlas .glb for WebGL (Style A: Warm Paper & Organic Tissue).
Coordinate convention: Front cutaway faces +Z so Three.js camera looks straight into the lumen.
Export uses export_yup=False so Blender (X, Y, Z) maps 1:1 to Three.js (X, Y, Z).

Preserved Three.js animation hook object names:
  - Alveolus_OuterWall
  - Alveolus_InnerSepta
  - Alveolar_Duct
  - Alveolus_Cluster_Back
  - Interstitial_Membrane
  - Capillary_Venous_Half
  - Capillary_Arterial_Half
  - Capillary_BackNet
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree


# =============================================================================
# Core Constants, Math & Color Utilities
# =============================================================================

SAC_CENTER = Vector((-0.10, 0.08, 0.0))
DUCT_DIR = Vector((0.54, 0.83, -0.10)).normalized()

# Outer wall outer radius = 1.14, wall thickness = 0.105 => inner wall surface at ~1.035.
# InnerSepta protruding thin elastic-fiber ridges jut inward to ~0.785 while deep polygonal
# alveolar cups recess outward to ~1.012 (~0.23 units real 3D physical relief, strictly < 1.035!).
SAC_OUTER_R = 1.14
SAC_WALL_THICK = 0.105
SAC_INNER_WALL_R = SAC_OUTER_R - SAC_WALL_THICK  # ~1.035
SEPTA_RIDGE_R = 0.778
SEPTA_MAX_FLOOR_R = 0.998

# Exact neck portal plane distance along DUCT_DIR from SAC_CENTER
NECK_PORTAL_DIST = 1.00


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def clamp(x: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return lo if x < lo else (hi if x > hi else x)


def smoothstep(e0: float, e1: float, x: float) -> float:
    if e1 == e0:
        return 0.0
    t = clamp((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def lerp_rgb(c0: tuple, c1: tuple, t: float) -> tuple:
    t = clamp(t, 0.0, 1.0)
    return (
        c0[0] + (c1[0] - c0[0]) * t,
        c0[1] + (c1[1] - c0[1]) * t,
        c0[2] + (c1[2] - c0[2]) * t,
    )


def srgb_ch_to_linear(c: float) -> float:
    c = clamp(c, 0.0, 1.0)
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear(hex_str: str) -> tuple:
    h = hex_str.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (srgb_ch_to_linear(r), srgb_ch_to_linear(g), srgb_ch_to_linear(b))


def organic_noise(p: Vector, freq: float = 4.0) -> float:
    x, y, z = p.x * freq, p.y * freq, p.z * freq
    v1 = math.sin(x * 1.13 + y * 0.71 + 0.3) * math.cos(y * 1.29 - z * 0.87 + 1.1)
    v2 = math.sin(z * 1.61 + x * 0.93 - 0.8) * math.cos(x * 0.67 + z * 1.37 + 0.5)
    v3 = math.sin((x + y - z) * 2.15 + 0.2) * 0.35
    return clamp((v1 + v2 + v3) * 0.45, -1.0, 1.0)


def smooth_mesh(obj):
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        for poly in mesh.polygons:
            poly.use_smooth = True


def apply_modifiers(obj):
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


def make_vc_material(
    name: str,
    base_color_linear: tuple | None = None,
    roughness: float = 0.50,
    metallic: float = 0.0,
    coat: float = 0.12,
    alpha: float = 1.0,
    emission_linear: tuple | None = None,
    emission_strength: float = 0.0,
    use_vertex_color: bool = True,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.30
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if emission_linear is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission_linear, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength

        if use_vertex_color:
            vc = nt.nodes.new("ShaderNodeVertexColor")
            vc.layer_name = "Col"
            if base_color_linear is not None:
                mix = nt.nodes.new("ShaderNodeMix")
                mix.data_type = "RGBA"
                mix.blend_type = "MULTIPLY"
                mix.inputs["Factor"].default_value = 1.0
                mix.inputs[6].default_value = (*base_color_linear, 1.0)
                nt.links.new(vc.outputs["Color"], mix.inputs[7])
                nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
            else:
                nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
        elif base_color_linear is not None:
            bsdf.inputs["Base Color"].default_value = (*base_color_linear, 1.0)

    if alpha < 0.99 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def write_vertex_colors(mesh, vert_colors: list[tuple]):
    if "Col" in mesh.color_attributes:
        mesh.color_attributes.remove(mesh.color_attributes["Col"])
    ca = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
    loops = mesh.loops
    data = ca.data
    for i, lp in enumerate(loops):
        r, g, b = vert_colors[lp.vertex_index]
        data[i].color = (clamp(r), clamp(g), clamp(b), 1.0)


def sample_fibonacci_hemisphere(n: int = 20) -> list[Vector]:
    dirs = []
    golden = math.pi * (3.0 - math.sqrt(5.0))
    for i in range(n):
        z = (i + 0.5) / n
        r = math.sqrt(max(0.0, 1.0 - z * z))
        theta = golden * i
        dirs.append(Vector((math.cos(theta) * r, math.sin(theta) * r, z)).normalized())
    return dirs


HEMI_DIRS_20 = sample_fibonacci_hemisphere(20)


def compute_bvh_ao(
    obj,
    occluder_bvhs: list[BVHTree],
    ray_dist: float = 0.65,
    bias: float = 0.012,
    use_hemi_dirs: list[Vector] = HEMI_DIRS_20,
) -> list[float]:
    mesh = obj.data
    mat_w = obj.matrix_world
    n_rot = mat_w.to_3x3()
    ao_vals = []

    for v in mesh.vertices:
        p = mat_w @ v.co
        n = (n_rot @ v.normal).normalized()
        if n.length < 1e-5:
            ao_vals.append(1.0)
            continue

        ref = Vector((0.0, 0.0, 1.0)) if abs(n.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        t1 = n.cross(ref).normalized()
        t2 = n.cross(t1).normalized()

        origin = p + n * bias
        occ_sum = 0.0
        for hd in use_hemi_dirs:
            d = (t1 * hd.x + t2 * hd.y + n * hd.z).normalized()
            best_hit = ray_dist
            for bvh in occluder_bvhs:
                loc, _nrm, _idx, dist = bvh.ray_cast(origin, d, best_hit)
                if loc is not None and dist < best_hit:
                    best_hit = dist
            if best_hit < ray_dist:
                occ_sum += (1.0 - best_hit / ray_dist) ** 1.35

        ao = 1.0 - clamp((occ_sum / len(use_hemi_dirs)) * 1.55, 0.0, 0.95)
        ao_vals.append(ao)

    return ao_vals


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
        c = lap.dot(v.normal) * 18.0
        concav[v.index] = clamp(c, -1.0, 1.0)
    bm.free()
    return concav


def build_world_bvh(obj) -> BVHTree:
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.transform(bm, matrix=obj.matrix_world, verts=bm.verts)
    bm.faces.ensure_lookup_table()
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    return bvh


# =============================================================================
# Shared Anatomical Contour & Spline Definitions
# =============================================================================

def cutaway_z_surface(local_p: Vector) -> float:
    """Smooth curved front cutaway plane z = f(x, y) in sac-local coordinates."""
    x, y = local_p.x, local_p.y
    base_z = 0.22
    tilt = -0.10 * x - 0.07 * y
    scallop = 0.025 * math.sin(math.atan2(y, x) * 3.0 + 0.5)
    return base_z + tilt + scallop


def sac_shape_radius(u: Vector) -> float:
    """Organic ovoid alveolar sac base radius factor with smooth neck flare toward DUCT_DIR."""
    r = 1.0 + 0.03 * (u.y * u.y - 0.5) - 0.04 * (u.z * u.z)
    d_neck = max(0.0, u.dot(DUCT_DIR))
    neck_pull = 0.16 * (d_neck ** 3.8)
    return r + neck_pull


def catmull_rom_sample(points: list, radii: list, samples_per_seg: int = 12):
    vecs = [Vector(p) for p in points]
    n = len(vecs)
    dense_pts = []
    dense_r = []

    def cm(p0, p1, p2, p3, t):
        t2 = t * t
        t3 = t2 * t
        return 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )

    for i in range(n - 1):
        p0 = vecs[max(0, i - 1)]
        p1 = vecs[i]
        p2 = vecs[i + 1]
        p3 = vecs[min(n - 1, i + 2)]
        r1 = radii[i]
        r2 = radii[i + 1]
        steps = samples_per_seg if i < n - 2 else samples_per_seg + 1
        for s in range(steps):
            t = s / samples_per_seg
            dense_pts.append(cm(p0, p1, p2, p3, t))
            dense_r.append(lerp(r1, r2, t))
    return dense_pts, dense_r


# Master foreground capillary centerline (aligned tightly to OrganViewport.tsx's capillaryCurve!)
CAP_MASTER_PTS = [
    (-1.90, -1.34, 0.22),  # 0: bottom-left venous inlet
    (-1.28, -1.08, 0.35),  # 1: sweeping across lower-left lobules
    (-0.64, -1.16, 0.40),  # 2: cutaway window opens smoothly around x = -0.82
    ( 0.00, -1.15, 0.40),  # 3: seam between Venous_Half and Arterial_Half
    ( 0.62, -0.96, 0.37),  # 4: lower-right exchange curve
    ( 1.15, -0.44, 0.27),  # 5: right flank ascending
    ( 1.48,  0.32, 0.15),  # 6: cutaway window closes smoothly into intact arterial trunk
    ( 1.94,  0.90, 0.07),  # 7: top-right arterial outlet
]
CAP_MASTER_RADII = [0.245, 0.222, 0.220, 0.220, 0.222, 0.226, 0.232, 0.252]

# Master Alveolar Duct centerline starting cleanly right at the upper-right sac neck portal!
# Portal center in world coords: SAC_CENTER + DUCT_DIR * 1.00 = (0.44, 0.91, -0.10)
DUCT_MASTER_PTS = [
    (0.36, 0.80, -0.075),  # 0: flush neck collar nested cleanly into OuterWall neck opening
    (0.56, 1.12, -0.112),  # 1: smooth curving bronchiole throat
    (0.84, 1.54, -0.152),  # 2: upper-right shaft
    (1.12, 1.98, -0.195),  # 3: gracefully flared upper cut mouth
]
DUCT_MASTER_RADII = [0.648, 0.485, 0.405, 0.44]


def compute_spline_frames(dense_pts: list[Vector]):
    ref_front = Vector((0.0, 0.0, 1.0))
    frames = []
    n = len(dense_pts)
    for i, c in enumerate(dense_pts):
        if i == 0:
            tan = (dense_pts[1] - dense_pts[0]).normalized()
        elif i == n - 1:
            tan = (dense_pts[-1] - dense_pts[-2]).normalized()
        else:
            tan = (dense_pts[i + 1] - dense_pts[i - 1]).normalized()
        u = ref_front - tan * ref_front.dot(tan)
        if u.length < 1e-4:
            u = Vector((1.0, 0.0, 0.0)) - tan * tan.x
        u.normalize()
        v = tan.cross(u).normalized()
        frames.append((c, tan, u, v))
    return frames


# =============================================================================
# 1. Main Cutaway Alveolar Sac Outer Wall (with Seamless Neck Portal & Beveled Rim)
# =============================================================================

def build_alveolus_outer_wall():
    """
    Build Alveolus_OuterWall with:
      - Smooth organic outer shell at r ≈ 1.14
      - Clean upper-right neck portal at NECK_PORTAL_DIST = 1.00 matching Alveolar_Duct's base!
      - Razor-smooth curved front cutaway window (Warp -> bisect_plane -> Un-warp)
      - Thick 5-ring softly rounded beveled cutaway rim
    """
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)

    for v in bm.verts:
        u = v.co.normalized()
        r = SAC_OUTER_R * sac_shape_radius(u)
        lob = 0.022 * math.sin(u.x * 5.2 + 0.5) * math.cos(u.y * 4.8 - 0.3)
        lob += 0.014 * math.cos(u.z * 5.5 + u.x * 3.1)
        v.co = u * (r + lob)

    # Cut clean neck portal on upper-right where Alveolar_Duct begins flush!
    bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=DUCT_DIR * NECK_PORTAL_DIST,
        plane_no=DUCT_DIR,
        clear_outer=True,
        clear_inner=False,
    )

    # Warp -> bisect_plane -> Un-warp for a 100% razor-smooth curved front cutaway contour
    for v in bm.verts:
        v.co.z -= cutaway_z_surface(v.co)

    bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=Vector((0.0, 0.0, 0.0)),
        plane_no=Vector((0.0, 0.0, 1.0)),
        clear_outer=True,
        clear_inner=False,
    )

    for v in bm.verts:
        v.co.z += cutaway_z_surface(v.co)

    bm.normal_update()

    region_layer = bm.verts.layers.int.new("region")
    outer_verts = list(bm.verts)
    outer_faces = list(bm.faces)
    outer_normals = {v: v.normal.copy() for v in outer_verts}
    for v in outer_verts:
        v[region_layer] = 0

    boundary_edges = [e for e in bm.edges if e.is_boundary]
    boundary_vert_set = set()
    for e in boundary_edges:
        boundary_vert_set.add(e.verts[0])
        boundary_vert_set.add(e.verts[1])

    # Inner shell at r ≈ 1.035 (strictly outside InnerSepta pocket floors -> zero z-fighting!)
    inner_map = {}
    for v in outer_verts:
        n = outer_normals[v]
        neck_blend = smoothstep(0.74, 0.94, v.co.normalized().dot(DUCT_DIR))
        t_local = lerp(SAC_WALL_THICK, 0.094, neck_blend)
        iv = bm.verts.new(v.co - n * t_local)
        iv[region_layer] = 4
        inner_map[v] = iv

    for f in outer_faces:
        bm.faces.new([inner_map[v] for v in reversed(f.verts)])

    rim_out_dir = {}
    for v in boundary_vert_set:
        edge_sum = Vector((0.0, 0.0, 0.0))
        for f in v.link_faces:
            edge_sum += (v.co - f.calc_center_median())
        n = outer_normals[v]
        t_out = edge_sum - n * edge_sum.dot(n)
        if t_out.length < 1e-5:
            t_out = Vector((0.0, 0.0, 1.0))
        rim_out_dir[v] = t_out.normalized()

    # Only add outward bevel along front cutaway rim; keep neck portal flush for seamless duct merge!
    bevel_profile = [
        (0.16, 0.013, 1),
        (0.50, 0.019, 2),
        (0.84, 0.013, 3),
    ]

    ring_maps = [dict((v, v) for v in boundary_vert_set)]
    for in_frac, out_push, reg_id in bevel_profile:
        rmap = {}
        for v in boundary_vert_set:
            iv = inner_map[v]
            is_neck = smoothstep(NECK_PORTAL_DIST - 0.10, NECK_PORTAL_DIST - 0.01, v.co.dot(DUCT_DIR))
            push = out_push * (1.0 - is_neck)
            p = v.co.lerp(iv.co, in_frac) + rim_out_dir[v] * push
            bv = bm.verts.new(p)
            bv[region_layer] = reg_id
            rmap[v] = bv
        ring_maps.append(rmap)
    ring_maps.append({v: inner_map[v] for v in boundary_vert_set})

    for e in boundary_edges:
        # Leave the flat circular neck-portal junction open (duct continues cleanly from it!)
        e_mid = 0.5 * (e.verts[0].co + e.verts[1].co)
        if e_mid.dot(DUCT_DIR) > NECK_PORTAL_DIST - 0.025:
            continue
        f = e.link_faces[0]
        v0, v1 = e.verts[0], e.verts[1]
        fverts = list(f.verts)
        i0 = fverts.index(v0)
        a, b = (v0, v1) if fverts[(i0 + 1) % len(fverts)] == v1 else (v1, v0)
        for s in range(len(ring_maps) - 1):
            rA, rB = ring_maps[s], ring_maps[s + 1]
            bm.faces.new((rA[b], rA[a], rB[a], rB[b]))

    # Remove unused verts from skipped neck bevel rings
    unused = [v for v in bm.verts if not v.link_faces]
    if unused:
        bmesh.ops.delete(bm, geom=unused, context="VERTS")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.ensure_lookup_table()
    regions = [v[region_layer] for v in bm.verts]

    mesh = bpy.data.meshes.new("Alveolus_OuterWall")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Alveolus_OuterWall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = SAC_CENTER.copy()
    smooth_mesh(obj)

    mat = make_vc_material(
        "Mat_Alveolus_OuterWall",
        roughness=0.52,
        coat=0.10,
        use_vertex_color=True,
    )
    obj.data.materials.append(mat)
    return obj, regions


# =============================================================================
# 2. Deep Sculptural 3D Honeycomb Interior (Alveolus_InnerSepta)
#    True Dual-Polygonal Multi-Ring Extruded Alveolar Cups + Catmull-Clark Subsurf
# =============================================================================

def build_alveolus_inner_septa():
    """
    Build Alveolus_InnerSepta with unmistakable, museum-grade 3D sculptural relief:
      - Dual-geodesic organic polygonal alveolar mesh (42 pentagons/hexagons with biological size jitter)
      - Multi-ring 3D cup extrusion: thin rounded protruding elastic-fiber septum crests (r ~ 0.75)
        dropping steeply (~70°) into deep hemispherical alveolar micro-pockets (r ~ 1.01) — ~3.2x deeper
        physical 3D relief than a shallow displacement!
      - Catmull-Clark Subdivision Surface (level 2) for ultra-silky quad-aligned ridge contours
      - Subtle micro-capillary wall relief & delicate alveolar Pores of Kohn
      - True BVH self-AO + warm sculptural shading (no flat sticker-like dark circles!)
    """
    # Step 1: Create organically jittered geodesic icosphere (42 vertices -> 42 dual polygonal alveoli)
    bm_ico = bmesh.new()
    bmesh.ops.create_icosphere(bm_ico, subdivisions=2, radius=1.0)
    bm_ico.verts.ensure_lookup_table()
    bm_ico.faces.ensure_lookup_table()

    # Deterministic organic tangent-plane jitter so pocket sizes & shapes vary naturally
    for v in bm_ico.verts:
        u = v.co.normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(u.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        t1 = u.cross(ref).normalized()
        t2 = u.cross(t1).normalized()
        idx = v.index
        j1 = math.sin(idx * 4.71 + 0.6) * 0.085
        j2 = math.cos(idx * 3.19 - 0.9) * 0.085
        v.co = (u + t1 * j1 + t2 * j2).normalized()

    # Dual vertices sit at normalized face centroids of bm_ico
    dual_dirs = {}
    for f in bm_ico.faces:
        dual_dirs[f.index] = f.calc_center_median().normalized()

    # Helper: boundary mask = 1.0 deep inside the cavity (full 3D relief), smoothly -> 0.0 right at
    # the front cutaway rim & upper-right duct throat so the collar blends seamlessly into OuterWall & Duct!
    DUCT_JOIN_DIST = 0.878

    def cavity_relief_mask(u: Vector) -> float:
        p_ref = u * (SAC_INNER_WALL_R * sac_shape_radius(u))
        dist_cut = cutaway_z_surface(p_ref) - p_ref.z
        dist_neck = DUCT_JOIN_DIST - p_ref.dot(DUCT_DIR)
        m_cut = smoothstep(0.02, 0.30, dist_cut)
        m_neck = smoothstep(0.02, 0.36, dist_neck)
        return m_cut * m_neck

    def place_point(u: Vector, r_sculpted: float) -> Vector:
        r_shape = sac_shape_radius(u)
        r_flush = (SAC_INNER_WALL_R - 0.016) * r_shape
        mask = cavity_relief_mask(u)
        r = lerp(r_flush, r_sculpted * r_shape, mask)
        # Strict safety clamp so NO pocket floor ever grazes Alveolus_OuterWall!
        r_cap = (SAC_INNER_WALL_R - 0.024) * r_shape
        return u * min(r, r_cap)

    # Step 2: Build true 3D multi-ring extruded alveolar honeycomb cups in a pure-quad bmesh!
    bm = bmesh.new()
    # Shared ridge-spine vertices (ring 0) indexed by bm_ico face index -> 100% watertight manifold!
    ridge_vert_map = {}
    for f_idx, u in dual_dirs.items():
        # Subtle organic undulation along septum ridge heights so ridges feel living, not CAD-flat
        h_var = 0.028 * math.sin(f_idx * 2.73 + 0.4) + 0.014 * organic_noise(u, freq=4.5)
        co = place_point(u, SEPTA_RIDGE_R + h_var)
        ridge_vert_map[f_idx] = bm.verts.new(co)

    # Track pore-of-Kohn candidate sites on deep central septum side walls
    kohn_pore_sites = []

    for iv in bm_ico.verts:
        center_u = iv.co.normalized()
        # Sort linked faces CCW around center_u to form the exact dual polygon ring
        ref = Vector((0.0, 0.0, 1.0)) if abs(center_u.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        t1 = center_u.cross(ref).normalized()
        t2 = center_u.cross(t1).normalized()

        linked_f = list(iv.link_faces)
        linked_f.sort(
            key=lambda f: math.atan2((dual_dirs[f.index] - center_u).dot(t2), (dual_dirs[f.index] - center_u).dot(t1))
        )
        m = len(linked_f)
        if m < 3:
            continue

        # Individual natural depth variation per alveolus pocket
        cell_depth_var = 0.90 + 0.16 * (0.5 + 0.5 * math.sin(iv.index * 3.41 + 0.7))
        floor_r = min(SEPTA_MAX_FLOOR_R, SEPTA_RIDGE_R + 0.222 * cell_depth_var)
        mask_c = cavity_relief_mask(center_u)

        # Ring 0: shared protruding ridge crest spine
        r0_verts = [ridge_vert_map[f.index] for f in linked_f]
        r0_dirs = [dual_dirs[f.index] for f in linked_f]

        # Slender, crisp-yet-softly-rounded polygonal honeycomb septum profile!
        # Tight initial insets (0.045 -> 0.09) keep the elastic-fiber ridges thin & polygonal
        # while the open cups stay wide (~85% area) and deeply recessed (~70° walls)!
        cup_profile = [
            (0.045, 0.05),  # Ring 1: slender rounded elastic-fiber ridge crest shoulder
            (0.095, 0.38),  # Ring 2: steep ~72° thin 3D interalveolar septum wall!
            (0.220, 0.74),  # Ring 3: smoothly curving lower cup wall
            (0.540, 0.94),  # Ring 4: deep broad hemispherical cup floor collar
        ]

        rings = [r0_verts]
        for ring_k, (inset_f, depth_f) in enumerate(cup_profile):
            ring_vs = []
            for j in range(m):
                u_dir = r0_dirs[j].lerp(center_u, inset_f).normalized()
                # Preserve matching organic ridge height blend on upper rings, settling into smooth cup floor
                f_idx = linked_f[j].index
                h_var = (0.028 * math.sin(f_idx * 2.73 + 0.4) + 0.014 * organic_noise(r0_dirs[j], freq=4.5)) * (1.0 - depth_f)
                r_target = lerp(SEPTA_RIDGE_R + h_var, floor_r, depth_f)
                co = place_point(u_dir, r_target)
                ring_vs.append(bm.verts.new(co))

                # Select a few natural Pores of Kohn sites on steep mid-walls of central deep alveoli
                if ring_k == 1 and mask_c > 0.75 and (iv.index + j * 3) % 11 == 0:
                    kohn_pore_sites.append(co.copy())
            rings.append(ring_vs)

        # Stitch Ring 0 -> Ring 1 -> Ring 2 -> Ring 3 -> Ring 4 with clean quads
        # Winding reversed so normals point INWARD toward cavity center (+Z viewer)!
        for k in range(len(rings) - 1):
            rA = rings[k]
            rB = rings[k + 1]
            for j in range(m):
                jn = (j + 1) % m
                bm.faces.new((rA[jn], rA[j], rB[j], rB[jn]))

        # Smooth rounded dome floor closing Ring 4 cleanly via center pole (subsurfs into silky cup!)
        center_co = place_point(center_u, min(SEPTA_MAX_FLOOR_R, floor_r + 0.014))
        c_vert = bm.verts.new(center_co)
        r_last = rings[-1]
        for j in range(m):
            jn = (j + 1) % m
            bm.faces.new((r_last[jn], r_last[j], c_vert))

    bm_ico.free()

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    # Ensure normals point INWARD toward origin (facing viewer inside cavity)
    avg_dot = 0.0
    for f in bm.faces:
        fc = f.calc_center_median()
        if fc.length > 1e-4:
            avg_dot += f.normal.dot(fc.normalized())
    if avg_dot > 0.0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])

    mesh_base = bpy.data.meshes.new("_InnerSepta_Base")
    bm.to_mesh(mesh_base)
    bm.free()

    obj = bpy.data.objects.new("Alveolus_InnerSepta", mesh_base)
    bpy.context.collection.objects.link(obj)
    obj.location = SAC_CENTER.copy()

    # Step 3: Catmull-Clark Subsurf (level 2) -> silky-smooth, organic, quad-aligned 3D septum walls!
    sub = obj.modifiers.new("SmoothSepta", type="SUBSURF")
    sub.levels = 2
    sub.render_levels = 2
    apply_modifiers(obj)

    # Step 4: Add living micro-anatomical relief (subtle capillary bulge veins + delicate Pores of Kohn)
    # and cleanly bisect front cutaway & upper-right duct neck portal!
    bm2 = bmesh.new()
    bm2.from_mesh(obj.data)
    bm2.normal_update()

    for v in bm2.verts:
        p = v.co
        dist = p.length
        if dist < 1e-4:
            continue
        u = p / dist
        mask = cavity_relief_mask(u)

        # Delicate meandering micro-capillary wall relief (subtle living organic surface)
        vein1 = math.sin(p.x * 16.0 + math.sin(p.y * 9.0) * 1.4) * math.cos(p.z * 14.0 + p.y * 8.0)
        vein2 = organic_noise(p, freq=9.5)
        micro_disp = (0.0055 * vein1 + 0.0045 * vein2) * mask
        p_new = p + v.normal * micro_disp

        # Delicate concave Pores of Kohn dimples on select steep interalveolar septum walls
        for kp in kohn_pore_sites:
            d_pore = (p_new - kp).length
            if d_pore < 0.052:
                pf = (1.0 - smoothstep(0.0, 0.052, d_pore)) ** 1.5
                # Push slightly away from cavity center (recessed micro-pore dimple)
                p_new += u * (0.026 * pf * mask)

        # Strict outer-wall safety clamp
        r_max = (SAC_INNER_WALL_R - 0.022) * sac_shape_radius(u)
        if p_new.length > r_max:
            p_new = p_new.normalized() * r_max
        v.co = p_new

    # Cleanly cut upper-right duct throat RIGHT where Alveolar_Duct's smooth inner floor begins
    # (prevents any InnerSepta tabs from overhanging into the duct lumen!)
    bmesh.ops.bisect_plane(
        bm2,
        geom=bm2.verts[:] + bm2.edges[:] + bm2.faces[:],
        plane_co=DUCT_DIR * DUCT_JOIN_DIST,
        plane_no=DUCT_DIR,
        clear_outer=True,
        clear_inner=False,
    )

    # Exact Warp -> bisect_plane -> Un-warp recessed by 0.018 behind OuterWall cut rim
    for v in bm2.verts:
        v.co.z -= (cutaway_z_surface(v.co) - 0.018)

    bmesh.ops.bisect_plane(
        bm2,
        geom=bm2.verts[:] + bm2.edges[:] + bm2.faces[:],
        plane_co=Vector((0.0, 0.0, 0.0)),
        plane_no=Vector((0.0, 0.0, 1.0)),
        clear_outer=True,
        clear_inner=False,
    )

    for v in bm2.verts:
        v.co.z += (cutaway_z_surface(v.co) - 0.018)

    # Light decimate? NO! Keep full silky Catmull-Clark subdivided mesh (~18k-22k tris -> ~450 KB in GLB)
    # so every rounded septum crest catches razor-clean grazing specular & diffuse highlights!
    bm2.normal_update()
    new_mesh = bpy.data.meshes.new("Alveolus_InnerSepta")
    bm2.to_mesh(new_mesh)
    bm2.free()
    new_mesh.validate(verbose=False)

    old_m = obj.data
    obj.data = new_mesh
    if old_m.users == 0:
        bpy.data.meshes.remove(old_m)
    smooth_mesh(obj)

    # Step 5: True 3D Self-AO + Natural Sculptural Shading (NO flat dark sticker paint!)
    # Let real 3D geometry normals + grazing light + gentle self-AO carry the sculptural depth!
    bvh_self = build_world_bvh(obj)
    ao_septa = compute_bvh_ao(obj, [bvh_self], ray_dist=0.52, bias=0.010)

    col_crest = hex_to_linear("#D89E89")      # Luminous warm rose-salmon elastic-fiber ridge crest
    col_wall = hex_to_linear("#BA7B69")       # Warm sculpted terracotta-rose septum wall catching grazing light
    col_pocket = hex_to_linear("#874C43")     # Rich natural warm terracotta inside deep real pockets
    col_pore = hex_to_linear("#643430")       # Subtle depth inside tiny Pores of Kohn

    vcols = []
    for v in obj.data.vertices:
        p = v.co
        dist = p.length
        u = p / dist if dist > 1e-4 else Vector((0.0, 0.0, -1.0))
        r_norm = dist / max(1e-4, sac_shape_radius(u))
        ao = ao_septa[v.index]

        # Height factor: 0.0 at protruding ridge crest (~0.79) -> 1.0 at deep pocket floor (~1.01)
        depth_t = smoothstep(SEPTA_RIDGE_R + 0.01, SEPTA_MAX_FLOOR_R - 0.01, r_norm)
        mask = cavity_relief_mask(u)
        eff_depth = depth_t * mask

        # Natural sculptural gradient letting real 3D normals + grazing light carry the relief!
        c = lerp_rgb(col_crest, col_wall, smoothstep(0.0, 0.42, eff_depth))
        c = lerp_rgb(c, col_pocket, smoothstep(0.30, 0.95, eff_depth) * 0.76)

        # True geometric 3D self-AO modulates softly (0.66..1.06)
        ao_mult = lerp(0.66, 1.06, smoothstep(0.08, 0.92, ao))
        c = (c[0] * ao_mult, c[1] * ao_mult, c[2] * ao_mult)

        # Subtle darkening inside delicate Pores of Kohn
        for kp in kohn_pore_sites:
            d_pore = (p - kp).length
            if d_pore < 0.044:
                pf = 1.0 - smoothstep(0.0, 0.044, d_pore)
                c = lerp_rgb(c, col_pore, pf * 0.45)

        m = 1.0 + 0.025 * organic_noise(p, freq=6.0)
        vcols.append((c[0] * m, c[1] * m, c[2] * m))

    write_vertex_colors(obj.data, vcols)
    obj.data.materials.append(
        make_vc_material("Mat_Alveolus_InnerSepta", roughness=0.44, coat=0.24, use_vertex_color=True)
    )
    return obj


# =============================================================================
# 3. Alveolar Duct (Flush Neck Join + Exact Cutaway Plane Alignment!)
# =============================================================================

def build_alveolar_duct():
    """
    Build Alveolar_Duct starting FLUSH at Alveolus_OuterWall's upper-right neck portal
    (ZERO overhanging lip into the alveolar cavity!) and sliced along a matching smooth
    front cutaway plane so the sac & duct form ONE continuous museum anatomical specimen!
    """
    dense_pts, dense_r = catmull_rom_sample(DUCT_MASTER_PTS, DUCT_MASTER_RADII, samples_per_seg=12)
    n_rings = len(dense_pts)
    frames = compute_spline_frames(dense_pts)
    wall_thick = 0.095
    ring_steps = 28

    bm = bmesh.new()

    def ring_pt(i: int, ang: float, is_inner: bool) -> Vector:
        c, _tan, u, v = frames[i]
        r_out = dense_r[i]
        if is_inner:
            r = max(0.05, r_out - wall_thick)
            s = i / max(1, n_rings - 1)
            # Subtle longitudinal mucosal folds fading in smoothly above the neck junction
            rib_env = smoothstep(0.05, 0.25, s)
            r += 0.015 * rib_env * math.sin(ang * 7.0 + i * 0.04)
        else:
            r = r_out
        return c + (u * math.cos(ang) + v * math.sin(ang)) * r

    # Compute exact open half-angle at each ring i so the base ring (i=0) matches
    # Alveolus_OuterWall's front cutaway z_surface seamlessly!
    ring_loops = []
    for i in range(n_rings):
        s = i / max(1, n_rings - 1)
        c, _tan, u, v = frames[i]
        # At s=0 (neck portal), cutaway plane z_cut sits slightly forward of duct centerline -> oh ≈ 0.42*pi
        # Tapers gracefully to ~0.35*pi toward upper bronchiole cut end
        oh = lerp(0.425 * math.pi, 0.34 * math.pi, smoothstep(0.0, 0.72, s))
        a_start = oh
        a_end = 2.0 * math.pi - oh
        r_out = dense_r[i]
        r_in = max(0.05, r_out - wall_thick)

        loop = []
        for j in range(ring_steps + 1):
            ang = lerp(a_start, a_end, j / ring_steps)
            loop.append(bm.verts.new(ring_pt(i, ang, False)))

        t_end = (u * math.sin(a_end) - v * math.cos(a_end)).normalized()
        rad_end = u * math.cos(a_end) + v * math.sin(a_end)
        for frac, push in ((0.18, 0.012), (0.50, 0.018), (0.82, 0.012)):
            loop.append(bm.verts.new(c + rad_end * lerp(r_out, r_in, frac) - t_end * push))

        for j in range(ring_steps, -1, -1):
            ang = lerp(a_start, a_end, j / ring_steps)
            loop.append(bm.verts.new(ring_pt(i, ang, True)))

        t_st = (u * math.sin(a_start) - v * math.cos(a_start)).normalized()
        rad_st = u * math.cos(a_start) + v * math.sin(a_start)
        for frac, push in ((0.82, 0.012), (0.50, 0.018), (0.18, 0.012)):
            loop.append(bm.verts.new(c + rad_st * lerp(r_out, r_in, frac) + t_st * push))

        ring_loops.append(loop)

    L = len(ring_loops[0])
    for i in range(n_rings - 1):
        rA, rB = ring_loops[i], ring_loops[i + 1]
        for j in range(L):
            jn = (j + 1) % L
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    # Cap ONLY the top-right end (i = n_rings - 1); leave base open to blend seamlessly into sac!
    lp = ring_loops[-1]
    n_arc = ring_steps + 1
    outer_side = lp[0:n_arc]
    end_bevel = lp[n_arc:n_arc + 3]
    inner_side = list(reversed(lp[n_arc + 3:2 * n_arc + 3]))
    start_bevel = lp[2 * n_arc + 3:]
    for j in range(ring_steps):
        bm.faces.new((outer_side[j], outer_side[j + 1], inner_side[j + 1], inner_side[j]))
    for q in (
        (outer_side[-1], end_bevel[0], end_bevel[1], inner_side[-1]),
        (end_bevel[1], end_bevel[2], inner_side[-1]),
        (inner_side[0], start_bevel[0], start_bevel[1], outer_side[0]),
        (start_bevel[1], start_bevel[2], outer_side[0]),
    ):
        bm.faces.new(q)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    mesh = bpy.data.meshes.new("Alveolar_Duct")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Alveolar_Duct", mesh)
    bpy.context.collection.objects.link(obj)
    smooth_mesh(obj)

    # Rich warm anatomical duct shading matching OuterWall & InnerSepta seamlessly (clean, zero dark rim seam!)
    col_outer = hex_to_linear("#E7C5AE")
    col_outer_shade = hex_to_linear("#C99B84")
    col_rim = hex_to_linear("#F2DAC8")
    col_inner = hex_to_linear("#BC806E")
    col_inner_deep = hex_to_linear("#824C43")

    vcols = []
    for v in mesh.vertices:
        p = v.co
        best_i = 0
        best_d2 = 1e9
        for idx, cp in enumerate(dense_pts):
            d2 = (p - cp).length_squared
            if d2 < best_d2:
                best_d2 = d2
                best_i = idx
        rad = math.sqrt(best_d2)
        r_out = dense_r[best_i]
        r_in = r_out - wall_thick
        s_frac = best_i / max(1, len(dense_pts) - 1)

        if rad > r_out - 0.018:
            shade = smoothstep(0.25, -0.35, v.normal.z)
            c = lerp_rgb(col_outer, col_outer_shade, shade * 0.62)
            c = lerp_rgb(c, col_rim, smoothstep(0.82, 1.0, s_frac) * 0.30)
        elif rad < r_in + 0.024:
            depth_t = smoothstep(0.16, -0.42, p.z - dense_pts[best_i].z)
            rib_t = clamp((r_in - rad) * 32.0 + 0.5, 0.0, 1.0)
            c = lerp_rgb(col_inner, col_inner_deep, clamp(depth_t * 0.62 + (1.0 - rib_t) * 0.28, 0.0, 0.85))
        else:
            c = col_rim
            inner_edge = smoothstep(r_in + 0.045, r_in + 0.015, rad)
            c = lerp_rgb(c, col_inner_deep, inner_edge * 0.30)

        m = 1.0 + 0.03 * organic_noise(p, freq=6.0)
        vcols.append((c[0] * m, c[1] * m, c[2] * m))

    write_vertex_colors(mesh, vcols)
    obj.data.materials.append(
        make_vc_material("Mat_Alveolar_Duct", roughness=0.50, coat=0.12, use_vertex_color=True)
    )
    return obj


# =============================================================================
# 4. Smooth Swept Tube Cutters & Plump Grape-Like Lobular Cluster
# =============================================================================

def build_swept_tube_cutter(pts: list, radii: list, inflate: float, origin_offset: Vector) -> bmesh.types.BMesh:
    dense_pts, dense_r = catmull_rom_sample(pts, radii, samples_per_seg=10)
    frames = compute_spline_frames(dense_pts)
    bm = bmesh.new()
    steps = 16
    rings = []
    for i, (c, _tan, u, v) in enumerate(frames):
        r = dense_r[i] + inflate
        ring = []
        for j in range(steps):
            ang = (j / steps) * 2.0 * math.pi
            ring.append(bm.verts.new((c - origin_offset) + (u * math.cos(ang) + v * math.sin(ang)) * r))
        rings.append(ring)
    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(steps):
            jn = (j + 1) % steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return bm


def build_alveolus_cluster_back():
    """
    Build Alveolus_Cluster_Back: a lush, tightly packed grape-cluster of ~32 plump alveolar
    lobules cleanly carved away from (1) main cavity & front window, (2) Alveolar_Duct lumen,
    and (3) foreground cutaway capillary lumen!
    """
    lobules = [
        # --- Upper-left & top crown (iconic plump scalloped halo framing top-left!) ---
        (-1.14,  0.66,  0.00, 0.44, 0.42, 0.40),
        (-0.88,  1.06, -0.10, 0.44, 0.41, 0.38),
        (-0.40,  1.24, -0.18, 0.44, 0.40, 0.38),
        ( 0.04,  1.18, -0.34, 0.40, 0.38, 0.36),
        (-1.42,  0.34, -0.16, 0.45, 0.42, 0.40),

        # --- Left & mid-left lush grape-cluster pillows ---
        (-1.28,  0.02,  0.08, 0.44, 0.44, 0.40),
        (-1.48, -0.28, -0.18, 0.46, 0.43, 0.40),
        (-1.28, -0.58,  0.06, 0.44, 0.42, 0.39),
        (-1.16, -0.96, -0.18, 0.45, 0.42, 0.40),

        # --- Bottom & lower-left cushion (warmly framing below & behind foreground capillary!) ---
        (-0.80, -1.26, -0.18, 0.46, 0.42, 0.42),
        (-0.32, -1.40, -0.16, 0.48, 0.42, 0.42),
        ( 0.20, -1.34, -0.20, 0.46, 0.41, 0.42),
        ( 0.66, -1.14, -0.26, 0.44, 0.41, 0.40),

        # --- Right & lower-right flank (tucked cleanly BEHIND the arterial cutaway vessel) ---
        ( 1.06, -0.78, -0.28, 0.44, 0.42, 0.40),
        ( 1.26, -0.32, -0.30, 0.44, 0.43, 0.40),
        ( 1.24,  0.16, -0.36, 0.43, 0.42, 0.39),
        ( 1.04,  0.52, -0.52, 0.40, 0.38, 0.36),

        # --- Inner collar pillows hugging snugly right behind left/top-left cutaway rim ---
        (-0.98,  0.42,  0.20, 0.38, 0.38, 0.35),
        (-1.02, -0.24,  0.22, 0.38, 0.37, 0.35),
        (-0.80, -0.78,  0.08, 0.38, 0.36, 0.34),
        (-0.62,  0.88,  0.14, 0.38, 0.36, 0.34),
        (-0.18,  0.98,  0.04, 0.36, 0.36, 0.34),

        # --- Full 360-degree back-dome lobules ---
        (-0.92,  0.66, -0.64, 0.48, 0.46, 0.45),
        (-1.00, -0.18, -0.74, 0.50, 0.48, 0.46),
        (-0.68, -0.86, -0.72, 0.48, 0.46, 0.46),
        (-0.14,  0.84, -0.82, 0.48, 0.46, 0.45),
        ( 0.52,  0.62, -0.82, 0.46, 0.45, 0.44),
        ( 0.80, -0.10, -0.80, 0.48, 0.47, 0.45),
        ( 0.44, -0.84, -0.78, 0.48, 0.46, 0.45),
        (-0.18,  0.04, -1.04, 0.54, 0.52, 0.48),
        ( 0.24, -0.34, -0.98, 0.50, 0.48, 0.46),
    ]

    bm = bmesh.new()
    for idx, (lx, ly, lz, rx, ry, rz) in enumerate(lobules):
        tmp = bmesh.new()
        bmesh.ops.create_icosphere(tmp, subdivisions=3, radius=1.0)
        for v in tmp.verts:
            u = v.co
            wob = 1.0 + 0.040 * organic_noise(u + Vector((idx * 1.3, idx * 0.7, 0.0)), freq=2.8)
            v.co = Vector((
                lx + u.x * rx * wob,
                ly + u.y * ry * wob,
                lz + u.z * rz * wob,
            ))
        vmap = [bm.verts.new(v.co) for v in tmp.verts]
        for f in tmp.faces:
            bm.faces.new([vmap[v.index] for v in f.verts])
        tmp.free()

    mesh = bpy.data.meshes.new("Alveolus_Cluster_Back")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Alveolus_Cluster_Back", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = SAC_CENTER.copy()

    # Step 1: Voxel Remesh + Soft Smooth -> seamless grape cluster with deep rounded sulci
    rem = obj.modifiers.new("VoxelFuse", type="REMESH")
    rem.mode = "VOXEL"
    rem.voxel_size = 0.040
    rem.use_smooth_shade = True

    sm = obj.modifiers.new("SoftSulci", type="SMOOTH")
    sm.factor = 0.48
    sm.iterations = 4

    apply_modifiers(obj)

    # Step 2: Build 3 clean Boolean DIFFERENCE cutters:
    # (A) Main alveolar cavity + front cutaway viewing prism
    bm_cav = bmesh.new()
    bmesh.ops.create_icosphere(bm_cav, subdivisions=3, radius=1.0)
    for v in bm_cav.verts:
        u = v.co.normalized()
        p = u * ((SAC_OUTER_R - 0.03) * sac_shape_radius(u))
        if p.z > 0.10:
            p.z += 1.5
        v.co = p

    # (B) Swept tube cutter along the exact Alveolar_Duct centerline (+0.08 clearance!)
    bm_duct = build_swept_tube_cutter(DUCT_MASTER_PTS, DUCT_MASTER_RADII, inflate=0.075, origin_offset=SAC_CENTER)
    # Also extend front (+Z) of duct cutter so no cluster lobule crosses in front of duct cutaway!
    for v in bm_duct.verts:
        if v.co.z > -0.10:
            v.co.z += 0.9

    # (C) Swept tube cutter along the exact foreground capillary centerline (+0.04 clearance!)
    bm_cap = build_swept_tube_cutter(CAP_MASTER_PTS, CAP_MASTER_RADII, inflate=0.040, origin_offset=SAC_CENTER)

    temp_cutters = []
    for cname, cbm in (("_CavCut", bm_cav), ("_DuctCut", bm_duct), ("_CapCut", bm_cap)):
        cm = bpy.data.meshes.new(cname)
        cbm.to_mesh(cm)
        cbm.free()
        co = bpy.data.objects.new(cname, cm)
        bpy.context.collection.objects.link(co)
        co.location = SAC_CENTER.copy()
        temp_cutters.append((co, cm))
        bmod = obj.modifiers.new("Cut_" + cname, type="BOOLEAN")
        bmod.operation = "DIFFERENCE"
        bmod.solver = "FLOAT"
        bmod.object = co

    dec = obj.modifiers.new("CleanDecimate", type="DECIMATE")
    dec.decimate_type = "COLLAPSE"
    dec.ratio = 0.62

    apply_modifiers(obj)

    for co, cm in temp_cutters:
        bpy.data.objects.remove(co, do_unlink=True)
        bpy.data.meshes.remove(cm)

    obj.data.materials.append(
        make_vc_material("Mat_Alveolus_Cluster", roughness=0.54, coat=0.08, use_vertex_color=True)
    )
    return obj


# =============================================================================
# 5. Interstitial Blood-Gas Barrier (Cleanly Tucked Between Wall & Capillary)
# =============================================================================

def build_interstitial_membrane():
    """
    Sleek translucent flattened anatomical cushion tucked strictly inside the narrow crescent
    interstitial cleft BETWEEN the lower/lower-right alveolar outer wall and the upper/inner
    wall of the foreground capillary — with guaranteed positive clearance from the open capillary
    lumen and RBC path even under bounded Three.js edema scaling (up to 1.45x Y/Z).
    Object origin is placed at its centroid so Three.js edema scaling thickens it IN PLACE!
    """
    # Dense foreground capillary reference for strict lumen clearance enforcement
    cap_pts, cap_r = catmull_rom_sample(CAP_MASTER_PTS, CAP_MASTER_RADII, samples_per_seg=18)

    # Crescent centerline hugging the exact cleft between Alveolus_OuterWall (r ~ 1.05-1.14)
    # and the upper/inner outer wall of the foreground capillary (zero cavity & zero lumen intrusion
    # even under 1.45x Y/Z edema scaling!)
    pts = [
        (-0.38, -0.878, 0.285),
        ( 0.04, -0.886, 0.305),
        ( 0.44, -0.768, 0.295),
        ( 0.74, -0.555, 0.255),
        ( 0.92, -0.335, 0.215),
    ]
    radii = [0.020, 0.033, 0.035, 0.031, 0.019]
    dense_pts, dense_r = catmull_rom_sample(pts, radii, samples_per_seg=10)

    # Ensure every centerline point sits cleanly outside the capillary outer wall toward SAC_CENTER
    safe_pts = []
    for i, c in enumerate(dense_pts):
        best_j = 0
        best_d2 = 1e9
        for j, cp in enumerate(cap_pts):
            d2 = (c - cp).length_squared
            if d2 < best_d2:
                best_d2 = d2
                best_j = j
        cp = cap_pts[best_j]
        rc = cap_r[best_j]
        vec_from_cap = c - cp
        dist = vec_from_cap.length
        # Keep centerline >= r_cap + 0.036 away from capillary axis (toward alveolar wall)
        min_center_dist = rc + 0.036
        if dist < min_center_dist:
            push_dir = (SAC_CENTER - cp).normalized() if dist < 1e-4 else vec_from_cap.normalized()
            c = cp + push_dir * min_center_dist
        safe_pts.append(c)
    dense_pts = safe_pts

    centroid = sum(dense_pts, Vector((0.0, 0.0, 0.0))) / len(dense_pts)

    bm = bmesh.new()
    ring_steps = 16
    rings = []
    frames = compute_spline_frames(dense_pts)

    for i, (c, _tan, u, v) in enumerate(frames):
        s = i / max(1, len(dense_pts) - 1)
        tip_taper = math.sin(clamp(s, 0.02, 0.98) * math.pi) ** 0.38
        # Slender ribbon cross-section: flat in Z (u), narrow across cleft (v)
        r_depth = dense_r[i] * 1.05 * tip_taper
        r_gap = dense_r[i] * 0.52 * tip_taper
        rv = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            wp = c + u * (math.cos(ang) * r_depth) + v * (math.sin(ang) * r_gap)
            # Final per-vertex safety clamp: never enter the capillary wall/lumen (r_in = r_out - 0.050)
            best_k = 0
            best_d2 = 1e9
            for k, cp in enumerate(cap_pts):
                d2 = (wp - cp).length_squared
                if d2 < best_d2:
                    best_d2 = d2
                    best_k = k
            cp = cap_pts[best_k]
            r_outer_cap = cap_r[best_k]
            dv = wp - cp
            d = dv.length
            # Stay strictly outside capillary outer wall (+0.008 buffer -> >0.058 from inner lumen & >0.14 from RBCs!)
            min_v_dist = r_outer_cap + 0.008
            if d < min_v_dist and d > 1e-5:
                wp = cp + (dv / d) * min_v_dist
            rv.append(bm.verts.new(wp - centroid))
        rings.append(rv)

    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    c_start = bm.verts.new(dense_pts[0] - centroid)
    c_end = bm.verts.new(dense_pts[-1] - centroid)
    for j in range(ring_steps):
        jn = (j + 1) % ring_steps
        bm.faces.new((rings[0][jn], rings[0][j], c_start))
        bm.faces.new((rings[-1][j], rings[-1][jn], c_end))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    mesh = bpy.data.meshes.new("Interstitial_Membrane")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Interstitial_Membrane", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = centroid
    smooth_mesh(obj)

    # Diagnostic check: verify clearance from capillary inner lumen at 1.0x and at 1.45x Y/Z edema scale
    min_lumen_clr_1x = 1e9
    min_lumen_clr_edema = 1e9
    for vert in mesh.vertices:
        for scale_yz, is_edema in ((1.0, False), (1.45, True)):
            wp = Vector((
                centroid.x + vert.co.x,
                centroid.y + vert.co.y * scale_yz,
                centroid.z + vert.co.z * scale_yz,
            ))
            best_d = 1e9
            best_r_in = 0.17
            for k, cp in enumerate(cap_pts):
                d = (wp - cp).length
                if d < best_d:
                    best_d = d
                    best_r_in = cap_r[k] - 0.050
            clr = best_d - best_r_in
            if is_edema:
                min_lumen_clr_edema = min(min_lumen_clr_edema, clr)
            else:
                min_lumen_clr_1x = min(min_lumen_clr_1x, clr)
    print(
        f"[NH MNK] Interstitial_Membrane centroid=({centroid.x:.3f}, {centroid.y:.3f}, {centroid.z:.3f}) | "
        f"min lumen clearance @1.0x={min_lumen_clr_1x:+.4f}, @1.45x_edema={min_lumen_clr_edema:+.4f}"
    )

    obj.data.materials.append(
        make_vc_material(
            "Mat_BloodGas_Barrier",
            base_color_linear=hex_to_linear("#ECE5C7"),
            roughness=0.30,
            coat=0.14,
            alpha=0.55,
            emission_linear=hex_to_linear("#E4DBB4"),
            emission_strength=0.08,
            use_vertex_color=False,
        )
    )
    return obj


# =============================================================================
# 6 & 7. Foreground Cutaway Capillary (Seamless Color Blend at x=0 Seam!)
# =============================================================================

def build_smooth_partial_cutaway_vessel(
    name: str,
    dense_pts: list[Vector],
    dense_r: list[float],
    wall_thick: float,
    open_angles: list[float],
    ring_steps: int = 32,
    cap_start: bool = True,
    cap_end: bool = True,
):
    n_rings = len(dense_pts)
    frames = compute_spline_frames(dense_pts)
    bm = bmesh.new()

    N = ring_steps
    ring_loops = []
    closed_flags = [oh <= 1e-4 for oh in open_angles]

    for i in range(n_rings):
        oh = open_angles[i]
        a_start = oh
        a_end = 2.0 * math.pi - oh
        c, _tan, u, v = frames[i]
        r_out = dense_r[i]
        r_in = max(0.04, r_out - wall_thick)

        loop = []
        for j in range(N + 1):
            ang = lerp(a_start, a_end, j / N)
            loop.append(bm.verts.new(c + (u * math.cos(ang) + v * math.sin(ang)) * r_out))

        lip_scale = clamp(oh / 0.14, 0.0, 1.0)
        t_end = (u * math.sin(a_end) - v * math.cos(a_end)).normalized()
        rad_end = u * math.cos(a_end) + v * math.sin(a_end)
        for frac, push in ((0.20, 0.009), (0.50, 0.013), (0.80, 0.009)):
            loop.append(bm.verts.new(c + rad_end * lerp(r_out, r_in, frac) - t_end * (push * lip_scale)))

        for j in range(N, -1, -1):
            ang = lerp(a_start, a_end, j / N)
            loop.append(bm.verts.new(c + (u * math.cos(ang) + v * math.sin(ang)) * r_in))

        t_st = (u * math.sin(a_start) - v * math.cos(a_start)).normalized()
        rad_st = u * math.cos(a_start) + v * math.sin(a_start)
        for frac, push in ((0.80, 0.009), (0.50, 0.013), (0.20, 0.009)):
            loop.append(bm.verts.new(c + rad_st * lerp(r_out, r_in, frac) + t_st * (push * lip_scale)))

        ring_loops.append(loop)

    n_arc = N + 1
    L = len(ring_loops[0])

    for i in range(n_rings - 1):
        rA, rB = ring_loops[i], ring_loops[i + 1]
        both_closed = closed_flags[i] and closed_flags[i + 1]

        for j in range(N):
            bm.faces.new((rA[j], rA[j + 1], rB[j + 1], rB[j]))

        in_off = n_arc + 3
        for j in range(N):
            bm.faces.new((rA[in_off + j], rA[in_off + j + 1], rB[in_off + j + 1], rB[in_off + j]))

        if not both_closed:
            for j in range(N, n_arc + 3):
                bm.faces.new((rA[j], rA[j + 1], rB[j + 1], rB[j]))
            st_off = 2 * n_arc + 2
            for j in range(st_off, L):
                jn = (j + 1) % L
                bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    def cap_ring_annulus(ring_idx: int, flip: bool):
        lp = ring_loops[ring_idx]
        outer_s = lp[0:n_arc]
        inner_s = list(reversed(lp[n_arc + 3:2 * n_arc + 3]))
        for j in range(N):
            q = (outer_s[j], outer_s[j + 1], inner_s[j + 1], inner_s[j])
            bm.faces.new(tuple(reversed(q)) if flip else q)

    if cap_start:
        cap_ring_annulus(0, flip=True)
    if cap_end:
        cap_ring_annulus(n_rings - 1, flip=False)

    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0012)
    unused = [v for v in bm.verts if not v.link_faces]
    if unused:
        bmesh.ops.delete(bm, geom=unused, context="VERTS")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    smooth_mesh(obj)
    return obj


def build_foreground_capillary():
    """
    Build sleek foreground pulmonary capillary with silky-smooth arched cutaway window,
    beveled lips, and an INVISIBLE smooth venous-blue -> arterial-cinnabar gradient across
    the x=0 seam between Capillary_Venous_Half and Capillary_Arterial_Half!
    """
    dense_pts, dense_r = catmull_rom_sample(CAP_MASTER_PTS, CAP_MASTER_RADII, samples_per_seg=18)
    n_total = len(dense_pts)
    split_idx = 54  # exact control point 3 (0.00, -1.15, 0.40)

    def global_open_angle(s: float) -> float:
        s0, s1 = 0.20, 0.29
        s2, s3 = 0.72, 0.81
        if s <= s0 or s >= s3:
            return 0.0
        max_oh = 0.37 * math.pi
        if s < s1:
            t = (s - s0) / (s1 - s0)
            return max_oh * math.sqrt(max(0.0, 1.0 - (1.0 - t) ** 2))
        if s > s2:
            t = (s3 - s) / (s3 - s2)
            return max_oh * math.sqrt(max(0.0, 1.0 - (1.0 - t) ** 2))
        return max_oh

    global_oh = [global_open_angle(i / (n_total - 1)) for i in range(n_total)]

    # Exact arterial base color linear (so Venous_Half matches Arterial_Half seamlessly at split_idx!)
    art_base_lin = hex_to_linear("#C24736")
    art_outer_at_seam = (art_base_lin[0] * 1.00, art_base_lin[1] * 0.95, art_base_lin[2] * 0.93)
    art_rim_at_seam = (art_base_lin[0] * 1.00, art_base_lin[1] * 0.96, art_base_lin[2] * 0.92)
    art_in_at_seam = (art_base_lin[0] * 0.45, art_base_lin[1] * 0.31, art_base_lin[2] * 0.31)

    # --- Venous Half (0 .. split_idx) ---
    v_pts = dense_pts[:split_idx + 1]
    v_r = dense_r[:split_idx + 1]
    v_oh = global_oh[:split_idx + 1]

    venous_obj = build_smooth_partial_cutaway_vessel(
        "Capillary_Venous_Half",
        v_pts,
        v_r,
        wall_thick=0.050,
        open_angles=v_oh,
        ring_steps=32,
        cap_start=True,
        cap_end=False,
    )

    col_v_out = hex_to_linear("#3A6D80")
    col_v_mid = hex_to_linear("#784C5A")
    col_v_rim = hex_to_linear("#82AAB8")
    col_v_in = hex_to_linear("#1A3B48")

    vcols_v = []
    for v in venous_obj.data.vertices:
        p = v.co
        best_i = 0
        best_d2 = 1e9
        for idx, cp in enumerate(v_pts):
            d2 = (p - cp).length_squared
            if d2 < best_d2:
                best_d2 = d2
                best_i = idx
        rad = math.sqrt(best_d2)
        r_out = v_r[best_i]
        r_in = r_out - 0.050
        s_loc = best_i / max(1, len(v_pts) - 1)

        # Smooth physiological oxygenation transition starting right where the cutaway opens (s_loc ~ 0.45)
        # and reaching EXACT arterial color right at s_loc = 1.0 -> ZERO visible seam!
        oxy = smoothstep(0.42, 0.99, s_loc)

        if rad > r_out - 0.011:
            if oxy < 0.45:
                c = lerp_rgb(col_v_out, col_v_mid, oxy / 0.45)
            else:
                c = lerp_rgb(col_v_mid, art_outer_at_seam, (oxy - 0.45) / 0.55)
            shade = smoothstep(0.45, -0.55, v.normal.z)
            c = tuple(ch * lerp(1.0, 0.70, shade) for ch in c)
        elif rad < r_in + 0.013:
            c = lerp_rgb(col_v_in, art_in_at_seam, oxy)
        else:
            c = lerp_rgb(col_v_rim, art_rim_at_seam, oxy)

        m = 1.0 + 0.018 * organic_noise(p, freq=7.0)
        vcols_v.append((clamp(c[0] * m), clamp(c[1] * m), clamp(c[2] * m)))

    write_vertex_colors(venous_obj.data, vcols_v)
    venous_obj.data.materials.append(
        make_vc_material("Mat_Capillary_Venous", roughness=0.34, coat=0.29, use_vertex_color=True)
    )

    # --- Arterial Half (split_idx .. end) ---
    a_pts = dense_pts[split_idx:]
    a_r = dense_r[split_idx:]
    a_oh = global_oh[split_idx:]

    arterial_obj = build_smooth_partial_cutaway_vessel(
        "Capillary_Arterial_Half",
        a_pts,
        a_r,
        wall_thick=0.050,
        open_angles=a_oh,
        ring_steps=32,
        cap_start=False,
        cap_end=True,
    )

    # Secondary arterial fork curving cleanly BEHIND the duct neck (z <= -0.55 so zero duct contact!)
    fork_pts = [
        (1.48, 0.36,  0.06),
        (1.30, 0.70, -0.26),
        (0.98, 0.94, -0.60),
        (0.58, 1.04, -0.78),
    ]
    fork_r = [0.125, 0.106, 0.088, 0.068]
    fd_pts, fd_r = catmull_rom_sample(fork_pts, fork_r, samples_per_seg=8)
    fd_frames = compute_spline_frames(fd_pts)

    bm_art = bmesh.new()
    bm_art.from_mesh(arterial_obj.data)
    fork_rings = []
    f_steps = 16
    for i, (c, _tan, u, v_ax) in enumerate(fd_frames):
        ring = []
        for j in range(f_steps):
            ang = (j / f_steps) * 2.0 * math.pi
            ring.append(bm_art.verts.new(c + (u * math.cos(ang) + v_ax * math.sin(ang)) * fd_r[i]))
        fork_rings.append(ring)
    for i in range(len(fork_rings) - 1):
        rA, rB = fork_rings[i], fork_rings[i + 1]
        for j in range(f_steps):
            jn = (j + 1) % f_steps
            bm_art.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
    bm_art.faces.new(fork_rings[-1])
    bmesh.ops.recalc_face_normals(bm_art, faces=bm_art.faces[:])
    bm_art.to_mesh(arterial_obj.data)
    bm_art.free()
    smooth_mesh(arterial_obj)

    vcols_a = []
    for v in arterial_obj.data.vertices:
        p = v.co
        best_i = 0
        best_d2 = 1e9
        for idx, cp in enumerate(a_pts):
            d2 = (p - cp).length_squared
            if d2 < best_d2:
                best_d2 = d2
                best_i = idx
        rad = math.sqrt(best_d2)
        r_out = a_r[best_i]
        r_in = r_out - 0.050

        if rad > r_out + 0.04:
            shade = smoothstep(0.45, -0.55, v.normal.z)
            lum = lerp(0.95, 0.66, shade)
            c = (lum, lum * 0.94, lum * 0.92)
        elif rad > r_out - 0.011:
            shade = smoothstep(0.45, -0.55, v.normal.z)
            lum = lerp(1.0, 0.70, shade)
            c = (lum, lum * 0.95, lum * 0.93)
        elif rad < r_in + 0.013:
            c = (0.45, 0.31, 0.31)
        else:
            c = (1.0, 0.96, 0.92)

        m = 1.0 + 0.018 * organic_noise(p, freq=7.0)
        vcols_a.append((clamp(c[0] * m), clamp(c[1] * m), clamp(c[2] * m)))

    write_vertex_colors(arterial_obj.data, vcols_a)
    arterial_obj.data.materials.append(
        make_vc_material(
            "Mat_Capillary_Arterial",
            base_color_linear=art_base_lin,
            roughness=0.34,
            coat=0.29,
            use_vertex_color=True,
        )
    )
    return venous_obj, arterial_obj


# =============================================================================
# 8. Delicate Continuously-Visible Interwoven Outer Capillary Plexus
# =============================================================================

def snap_outside_cluster(p: Vector, r_vessel: float, cluster_bvh: BVHTree) -> Vector:
    """
    Guarantee EVERY surface-hugging capillary point rides SNUGLY ON THE EXTERIOR of
    Alveolus_Cluster_Back (never disappearing inside a lobule and never entering the cavity!).
    """
    # Step 1: Project to nearest point on Alveolus_Cluster_Back and push strictly OUTSIDE along outward normal
    loc, nrm, _idx, _dist = cluster_bvh.find_nearest(p)
    if loc is not None and nrm is not None:
        out_n = nrm.normalized()
        # Ensure out_n actually points outward away from SAC_CENTER (not into an interior cutout face!)
        radial = (loc - SAC_CENTER)
        if radial.length > 1e-4 and out_n.dot(radial) < 0.0:
            out_n = radial.normalized()
        # Place centerline cleanly on top of the lobule surface (+0.84 * r so vessel stays 100% unbroken!)
        p = loc + out_n * (r_vessel * 0.84)

    # Step 2: Enforce strict minimum clearance outside Alveolus_OuterWall so NOTHING pokes into cavity!
    rel = p - SAC_CENTER
    dist = rel.length
    if dist > 1e-4:
        u = rel / dist
        min_r = (SAC_OUTER_R + 0.05) * sac_shape_radius(u) + r_vessel * 0.65
        if dist < min_r:
            p = SAC_CENTER + u * min_r
    return p


def build_capillary_backnet(cluster_bvh: BVHTree):
    """
    Build Capillary_BackNet: delicate, continuously visible branching & anastomosing pulmonary
    capillary network weaving gracefully across the left, upper-left, top, bottom, and back lobules!
    Matches the iconic venous-left to arterial-right botanical/anatomical net in the reference plate.
    """
    # Each branch: (points, radii, snap_flags)
    branches = [
        # 1. Iconic mid-left venous feeder trunk -> sweeps right onto left lobules -> down to main venous trunk!
        (
            [(-2.14, -0.24, -0.02), (-1.70, -0.14, 0.14), (-1.48, -0.56, 0.28), (-1.30, -1.06, 0.34)],
            [0.072, 0.076, 0.068, 0.082],
            [False, True, True, False],
        ),
        # 2. Continuous upper-left ascending venous vessel -> arches cleanly over top-left lobules -> top feeder!
        (
            [(-1.70, -0.14, 0.14), (-1.56, 0.36, 0.28), (-1.22, 0.88, 0.30), (-0.76, 1.28, 0.16), (-0.34, 1.84, -0.14)],
            [0.074, 0.064, 0.064, 0.072, 0.070],
            [True, True, True, True, False],
        ),
        # 3. Inner-left collar capillary hugging right outside the left cutaway rim (100% continuous unbroken arc!)
        (
            [(-1.30, -1.04, 0.34), (-1.28, -0.44, 0.42), (-1.26, 0.14, 0.42), (-1.20, 0.48, 0.44), (-1.08, 0.76, 0.36), (-0.72, 1.24, 0.18)],
            [0.066, 0.056, 0.056, 0.056, 0.058, 0.062],
            [False, True, True, True, True, True],
        ),
        # 4. Graceful organic cross-anastomosis bridges across the left lobule valleys (clean junctions, zero nubs!)
        (
            [(-1.54, -0.44, 0.26), (-1.38, -0.36, 0.38), (-1.28, -0.44, 0.42)],
            [0.052, 0.048, 0.050],
            [True, True, True],
        ),
        (
            [(-1.56, 0.28, 0.26), (-1.40, 0.18, 0.40), (-1.26, 0.14, 0.42)],
            [0.052, 0.048, 0.050],
            [True, True, True],
        ),
        (
            [(-1.22, 0.88, 0.32), (-1.08, 0.76, 0.36)],
            [0.054, 0.054],
            [True, True],
        ),
        # 5. Upper-crown capillary weaving across top lobules toward upper-right behind duct
        (
            [(-0.76, 1.28, 0.16), (-0.28, 1.38, 0.02), (0.12, 1.28, -0.26)],
            [0.056, 0.048, 0.048],
            [True, True, True],
        ),
        # 6. Far-left flank loop wrapping smoothly toward back
        (
            [(-1.70, -0.14, 0.14), (-1.66, 0.32, -0.20), (-1.32, 0.86, -0.40), (-0.76, 1.28, -0.26)],
            [0.060, 0.052, 0.048, 0.052],
            [True, True, True, True],
        ),
        # 7. Lower-bottom lobule capillary loop (wrapping cleanly under bottom pillow behind foreground vessel!)
        (
            [(-1.26, -1.06, 0.24), (-0.82, -1.52, -0.16), (-0.10, -1.62, -0.26), (0.62, -1.30, -0.24), (1.16, -0.52, 0.02)],
            [0.062, 0.050, 0.048, 0.052, 0.062],
            [False, True, True, True, False],
        ),
        # 8. Upper-back arterial-venous bridge arching smoothly behind top-back dome & duct
        (
            [(-0.70, 1.26, -0.16), (-0.18, 1.18, -0.78), (0.52, 0.90, -0.88), (1.16, 0.50, -0.38), (1.46, 0.34, 0.06)],
            [0.060, 0.052, 0.052, 0.058, 0.066],
            [True, True, True, True, False],
        ),
        # 9. Mid-back & lower-back capillary plexus (full 360-degree anatomical completeness!)
        (
            [(-1.54, -0.10, -0.46), (-0.94, 0.18, -1.16), (-0.10, 0.12, -1.32), (0.76, -0.06, -1.00), (1.28, -0.36, -0.06)],
            [0.052, 0.046, 0.046, 0.050, 0.058],
            [True, True, True, True, False],
        ),
        (
            [(-1.36, -0.76, -0.46), (-0.66, -0.94, -1.10), (0.14, -0.90, -1.16), (0.88, -0.68, -0.58), (1.18, -0.48, 0.00)],
            [0.052, 0.046, 0.046, 0.052, 0.058],
            [True, True, True, True, False],
        ),
        # 10. Back vertical connectors (strictly on exterior back dome!)
        (
            [(-0.80, 0.72, -0.92), (-0.66, 0.14, -1.28), (-0.50, -0.72, -1.14)],
            [0.044, 0.042, 0.044],
            [True, True, True],
        ),
        (
            [(0.34, 0.70, -1.00), (0.36, -0.06, -1.28), (0.32, -0.78, -1.10)],
            [0.044, 0.042, 0.046],
            [True, True, True],
        ),
        # 11. Right-side fine arterial collateral hugging right-back lobules
        (
            [(1.20, -0.42, 0.00), (1.36, -0.04, -0.28), (1.18, 0.46, -0.38)],
            [0.056, 0.050, 0.052],
            [False, True, True],
        ),
    ]

    bm = bmesh.new()
    ring_steps = 12

    for pts, radii, snap_flags in branches:
        snapped_pts = []
        for p_tup, r_val, do_snap in zip(pts, radii, snap_flags):
            p = Vector(p_tup)
            if do_snap:
                p = snap_outside_cluster(p, r_val, cluster_bvh)
            snapped_pts.append(p)

        dense_pts, dense_r = catmull_rom_sample(snapped_pts, radii, samples_per_seg=9)

        # Ensure EVERY intermediate point along snapped segments rides 100% OUTSIDE cluster lobules!
        n_d = len(dense_pts)
        is_snapped_idx = []
        for i in range(n_d):
            seg_f = (i / max(1, n_d - 1)) * (len(pts) - 1)
            seg_i = min(len(pts) - 2, int(seg_f))
            do_s = snap_flags[seg_i] and snap_flags[seg_i + 1]
            is_snapped_idx.append(do_s)
            if do_s:
                dense_pts[i] = snap_outside_cluster(dense_pts[i], dense_r[i], cluster_bvh)

        # 2 light Laplacian smoothing passes + re-snap outside so curves glide silkily over lobules!
        for _ in range(2):
            smoothed = list(dense_pts)
            for i in range(1, n_d - 1):
                if is_snapped_idx[i]:
                    smoothed[i] = (dense_pts[i - 1] + dense_pts[i] * 2.0 + dense_pts[i + 1]) * 0.25
                    smoothed[i] = snap_outside_cluster(smoothed[i], dense_r[i], cluster_bvh)
            dense_pts = smoothed

        frames = compute_spline_frames(dense_pts)
        rings = []
        for i, (c, _tan, u, v_ax) in enumerate(frames):
            r = dense_r[i]
            rv = []
            for j in range(ring_steps):
                ang = (j / ring_steps) * 2.0 * math.pi
                rv.append(bm.verts.new(c + (u * math.cos(ang) + v_ax * math.sin(ang)) * r))
            rings.append(rv)

        for i in range(len(rings) - 1):
            rA, rB = rings[i], rings[i + 1]
            for j in range(ring_steps):
                jn = (j + 1) % ring_steps
                bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])

    mesh = bpy.data.meshes.new("Capillary_BackNet")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Capillary_BackNet", mesh)
    bpy.context.collection.objects.link(obj)

    rem = obj.modifiers.new("FusePlexus", type="REMESH")
    rem.mode = "VOXEL"
    rem.voxel_size = 0.021
    rem.use_smooth_shade = True

    sm = obj.modifiers.new("SmoothJunctions", type="SMOOTH")
    sm.factor = 0.45
    sm.iterations = 3

    dec = obj.modifiers.new("DecimatePlexus", type="DECIMATE")
    dec.decimate_type = "COLLAPSE"
    dec.ratio = 0.46

    apply_modifiers(obj)

    obj.data.materials.append(
        make_vc_material("Mat_Capillary_BackNet", roughness=0.35, coat=0.26, use_vertex_color=True)
    )
    return obj


# =============================================================================
# 9. Cross-Object Ambient Occlusion & Museum-Grade Anatomical Atlas Painting
# =============================================================================

def paint_anatomical_shading(outer_wall_obj, outer_regions, cluster_obj, backnet_obj, venous_obj, arterial_obj):
    bvh_outer = build_world_bvh(outer_wall_obj)
    bvh_cluster = build_world_bvh(cluster_obj)

    # --- A. Alveolus_Cluster_Back: clean luminous warm peach-ivory exterior with soft apricot creases! ---
    # IMPORTANT: Do NOT include vessels in occluders so capillaries NEVER bake muddy blackish-red
    # contact shadow halos onto the alveolar lobules! Only soft self-occlusion of lobule sulci.
    ao_cluster = compute_bvh_ao(cluster_obj, [bvh_cluster], ray_dist=0.36, bias=0.012)
    concav_cluster = compute_vertex_concavity(cluster_obj.data)

    col_crown = hex_to_linear("#F2D7C4")      # Clean luminous warm peach-ivory lobule crown
    col_mid = hex_to_linear("#E4BFA7")        # Soft warm peach lobule slope
    col_crease = hex_to_linear("#C4947E")     # Gentle warm apricot-terracotta inter-lobular crease (zero mud!)

    vcols_c = []
    for v in cluster_obj.data.vertices:
        ao = ao_cluster[v.index]
        cv = concav_cluster[v.index]
        # Very gentle, clean sulcus shading — never dark umber or blackish-red
        crevice = clamp((1.0 - ao) * 0.72 + max(0.0, cv) * 0.42, 0.0, 1.0)
        crown_t = smoothstep(0.32, 0.90, ao) * (1.0 - max(0.0, cv) * 0.50)

        c = lerp_rgb(col_mid, col_crown, clamp(crown_t, 0.0, 1.0))
        c = lerp_rgb(c, col_crease, smoothstep(0.18, 0.78, crevice) * 0.80)

        n = organic_noise(v.co, freq=4.8)
        c = (c[0] * (1.0 + 0.022 * n), c[1] * (1.0 + 0.018 * n), c[2] * (1.0 + 0.014 * n))
        vcols_c.append(c)

    write_vertex_colors(cluster_obj.data, vcols_c)

    # --- B. Alveolus_OuterWall: clean bright warm peach exterior + crisp pale cream-peach rim! ---
    # No vessel AO occluders so outer rim and duct junction stay spotless and luminous.
    ao_outer = compute_bvh_ao(outer_wall_obj, [bvh_cluster], ray_dist=0.30, bias=0.012)

    col_ow_outer = hex_to_linear("#E8C6AF")
    col_ow_shade = hex_to_linear("#CC9E86")
    col_ow_rim = hex_to_linear("#F2DAC8")
    col_ow_rim_edge = hex_to_linear("#C6937E")
    col_ow_inner = hex_to_linear("#A66F60")

    vcols_ow = []
    for v in outer_wall_obj.data.vertices:
        reg = outer_regions[v.index]
        ao = ao_outer[v.index]
        if reg == 0:
            c = lerp_rgb(col_ow_shade, col_ow_outer, smoothstep(0.15, 0.88, ao))
        elif reg == 1:
            c = lerp_rgb(col_ow_outer, col_ow_rim, 0.74)
        elif reg == 2:
            c = col_ow_rim
        elif reg == 3:
            c = lerp_rgb(col_ow_rim, col_ow_rim_edge, 0.45)
        else:
            c = col_ow_inner

        m = 1.0 + 0.018 * organic_noise(v.co, freq=5.5)
        vcols_ow.append((c[0] * m, c[1] * m, c[2] * m))

    write_vertex_colors(outer_wall_obj.data, vcols_ow)

    # --- C. Capillary_BackNet: clean luminous venous #3A6B7C -> mauve -> arterial #B84A39 ---
    # Very subtle underside grounding (floor 0.86 instead of 0.55) so vessels stay crisp with zero muddy staining!
    ao_net = compute_bvh_ao(backnet_obj, [bvh_cluster, bvh_outer], ray_dist=0.28, bias=0.008)

    col_ven = hex_to_linear("#3A6B7C")
    col_ven_hi = hex_to_linear("#5D93A6")
    col_mid_va = hex_to_linear("#705264")
    col_art = hex_to_linear("#B84A39")
    col_art_hi = hex_to_linear("#D46653")

    vcols_n = []
    for v in backnet_obj.data.vertices:
        p = v.co
        ao = ao_net[v.index]
        flow_x = p.x - p.y * 0.14
        t_va = smoothstep(-0.78, 0.95, flow_x)

        if t_va < 0.5:
            base = lerp_rgb(col_ven, col_mid_va, t_va * 2.0)
            hi = lerp_rgb(col_ven_hi, col_mid_va, t_va * 2.0)
        else:
            base = lerp_rgb(col_mid_va, col_art, (t_va - 0.5) * 2.0)
            hi = lerp_rgb(col_mid_va, col_art_hi, (t_va - 0.5) * 2.0)

        crown = smoothstep(0.35, 0.95, ao) * smoothstep(-0.2, 0.7, v.normal.z)
        c = lerp_rgb(base, hi, crown * 0.38)
        ao_mult = lerp(0.86, 1.04, smoothstep(0.10, 0.90, ao))
        m = 1.0 + 0.018 * organic_noise(p, freq=7.5)
        vcols_n.append((c[0] * ao_mult * m, c[1] * ao_mult * m, c[2] * ao_mult * m))

    write_vertex_colors(backnet_obj.data, vcols_n)


# =============================================================================
# 10. Headless EEVEE Visual Self-Check Renderer (Warm Paper #F6F5F0, +Y Up!)
# =============================================================================

def look_at_yup_matrix(eye: Vector, target: Vector, up: Vector = Vector((0.0, 1.0, 0.0))) -> Matrix:
    z_axis = (eye - target).normalized()
    x_axis = up.cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis).normalized()
    return Matrix((
        (x_axis.x, y_axis.x, z_axis.x, eye.x),
        (x_axis.y, y_axis.y, z_axis.y, eye.y),
        (x_axis.z, y_axis.z, z_axis.z, eye.z),
        (0.0,      0.0,      0.0,      1.0),
    ))


def render_preview_views(preview_prefix: str):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 960
    scene.render.resolution_y = 840
    scene.render.film_transparent = False
    scene.render.image_settings.file_format = "PNG"

    vt_items = [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items]
    scene.view_settings.view_transform = "AgX" if "AgX" in vt_items else "Standard"
    scene.view_settings.exposure = -0.05

    world = bpy.data.worlds.new("WarmPaperWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_to_linear("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.85

    def add_area_light(name, loc, energy, color_hex, size=4.0):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.color = hex_to_linear(color_hex)
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_yup_matrix(Vector(loc), Vector((0.0, 0.05, 0.0)))
        return lo

    add_area_light("KeyArea", (4.5, 5.8, 6.2), 210.0, "#FFF7EC", size=4.8)
    add_area_light("FillArea", (-5.0, -1.5, 4.5), 95.0, "#D4EAF2", size=5.2)
    add_area_light("RimArea", (0.2, 4.0, -5.5), 110.0, "#F5DAC0", size=4.2)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens_unit = "FOV"
    cam_data.angle = math.radians(36.0)
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        ("front", Vector((0.05, 0.10, 7.20)), Vector((0.0, 0.04, 0.0))),
        ("oblique", Vector((-2.65, -0.55, 3.25)), Vector((-0.05, 0.12, -0.35))),
    ]
    os.makedirs(os.path.dirname(preview_prefix), exist_ok=True)
    for tag, pos, target in views:
        cam_obj.matrix_world = look_at_yup_matrix(pos, target)
        out_png = f"{preview_prefix}_{tag}.png"
        scene.render.filepath = out_png
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered preview -> {out_png}")


# =============================================================================
# Main Assembly & Export
# =============================================================================

def build_alveolus(output_path: str, preview_prefix: str | None = None):
    clear_scene()

    # 1. Main cutaway alveolar sac outer wall (thick beveled rim + flush upper-right neck portal)
    outer_wall_obj, outer_regions = build_alveolus_outer_wall()

    # 2. Silky pillowy honeycomb interior pockets
    build_alveolus_inner_septa()

    # 3. Alveolar duct seamlessly continuing from the upper-right neck portal
    build_alveolar_duct()

    # 4. Lush organic grape-like lobular cluster (carved cleanly away from cavity, duct & capillary!)
    cluster_obj = build_alveolus_cluster_back()

    # 5. Translucent interstitial blood-gas barrier (origin at centroid for in-place edema scaling!)
    build_interstitial_membrane()

    # 6 & 7. Sleek foreground cutaway capillary (seamless venous->arterial blend at x=0!)
    venous_obj, arterial_obj = build_foreground_capillary()

    # 8. Continuously visible delicate interwoven outer capillary plexus
    cluster_bvh = build_world_bvh(cluster_obj)
    backnet_obj = build_capillary_backnet(cluster_bvh)

    # 9. Cross-object BVH Ambient Occlusion + Museum-Grade Anatomical Atlas Painting
    paint_anatomical_shading(
        outer_wall_obj,
        outer_regions,
        cluster_obj,
        backnet_obj,
        venous_obj,
        arterial_obj,
    )

    # Diagnostics & Cavity Intrusion Sanity Check
    all_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = sum(sum(max(1, len(p.vertices) - 2) for p in o.data.polygons) for o in all_objs)
    bb_min = Vector((1e9, 1e9, 1e9))
    bb_max = Vector((-1e9, -1e9, -1e9))
    for o in all_objs:
        for v in o.data.vertices:
            wp = o.matrix_world @ v.co
            bb_min.x = min(bb_min.x, wp.x)
            bb_min.y = min(bb_min.y, wp.y)
            bb_min.z = min(bb_min.z, wp.z)
            bb_max.x = max(bb_max.x, wp.x)
            bb_max.y = max(bb_max.y, wp.y)
            bb_max.z = max(bb_max.z, wp.z)
    dims = bb_max - bb_min

    intruding_net = sum(1 for v in backnet_obj.data.vertices if (backnet_obj.matrix_world @ v.co - SAC_CENTER).length < 0.88)
    intruding_clu = sum(1 for v in cluster_obj.data.vertices if (cluster_obj.matrix_world @ v.co - SAC_CENTER).length < 0.88)
    print(f"[NH MNK] Meshes ({len(all_objs)}): {[o.name for o in all_objs]}")
    print(f"[NH MNK] Total triangles: {total_tris:,} | BBox dims: ({dims.x:.2f} x {dims.y:.2f} x {dims.z:.2f})")
    print(f"[NH MNK] Cavity intrusion check -> BackNet: {intruding_net}, Cluster: {intruding_clu}")

    # Export clean GLB (BEFORE any optional preview cameras/lights!)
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
    print(f"[NH MNK] Exported Alveolus GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_prefix:
        render_preview_views(preview_prefix)


if __name__ == "__main__":
    argv = sys.argv
    extra = argv[argv.index("--") + 1:] if "--" in argv else []
    preview_arg = None
    out_arg = None

    i = 0
    while i < len(extra):
        if extra[i] == "--preview" and i + 1 < len(extra):
            preview_arg = extra[i + 1]
            i += 2
        else:
            out_arg = extra[i]
            i += 1

    if out_arg is None:
        out_arg = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "public", "models", "alveolus.glb")
        )

    build_alveolus(out_arg, preview_prefix=preview_arg)
