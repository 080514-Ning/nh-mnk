"""
NH MNK - Procedural 3D Fishbone Foreign Body, Chewed Food Bolus & Esophageal Wall Danger Zone (Blender 5.3 bpy)
Generates an ultra-lightweight (< 100 KB), organic, Style A Anatomical Atlas prop pack (.glb)
designed to attach directly into the same parent/world space as `public/models/airway.glb` (`export_yup=False`).

Coordinate Space (identical to `blender/build_airway.py`, Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Oropharynx / hypopharynx
  - -Y = Inferior (Down): Upper cervical & thoracic esophagus
  - -X = Anterior (Viewer's LEFT): Epiglottis, larynx, trachea
  - +X = Posterior (Viewer's RIGHT): Posterior pharyngeal wall, muscular esophagus, spine
  - +Z = Cutaway Window (Facing Camera): Mid-sagittal cutaway facing viewer

3 Independent Named Meshes (each with object origin at its own geometric center for clean Three.js rotation/translation):
  1. Prop_Fishbone   - Slender curved ivory fishbone (#EDE9DC) with subtle proximal fork & fine barbule ribs,
                       initially lodged superficially at the hypopharynx / upper esophageal inlet.
  2. Prop_FoodBolus  - Soft semi-translucent warm-beige chewed rice bolus (#E2D4B0, alpha ~0.82) positioned
                       superior to Prop_Fishbone in the pharyngeal entrance ready to push downward.
  3. Prop_DangerZone - Restrained low-saturation translucent amber-terracotta band (#C86E3C / #B85A42, alpha ~0.30)
                       contoured cleanly along the deeper posterior esophageal muscular wall danger zone.
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler


# =============================================================================
# Scene, Color & Math Helpers (matched to build_airway.py)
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


def make_material(
    name: str,
    base_color: tuple,
    roughness: float = 0.40,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.16,
    coat_roughness: float = 0.24,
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


# Exact esophagus centerline from blender/build_airway.py (read-only reference)
ESO_CTRL = [
    (0.28,  0.74, -0.02),
    (0.38,  0.40, -0.02),
    (0.44,  0.02, -0.02),
    (0.49, -0.44, -0.02),
    (0.55, -0.96, -0.02),
    (0.58, -1.48, -0.02),
    (0.54, -1.86, -0.02),
]


def add_tapered_tube(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii_y: list[float],
    radii_z: list[float],
    n_sides: int = 10,
    mat_idx: int = 0,
    cap_start_round: bool = True,
    cap_end_round: bool = True,
):
    """Build a smooth, watertight, rounded-tip organic tube along a 3D curve."""
    n = len(pts)
    rings = []
    tangents = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        if t.length < 1e-6:
            t = Vector((1.0, 0.0, 0.0))
        t.normalize()
        tangents.append(t)

    for i, c in enumerate(pts):
        t = tangents[i]
        ref_z = Vector((0.0, 0.0, 1.0))
        if abs(t.dot(ref_z)) > 0.92:
            ref_z = Vector((0.0, 1.0, 0.0))
        n_y = ref_z.cross(t).normalized()
        n_z = t.cross(n_y).normalized()
        ry = radii_y[i]
        rz = radii_z[i]
        ring = []
        for k in range(n_sides):
            ang = (k / n_sides) * math.tau
            p = c + n_y * (math.cos(ang) * ry) + n_z * (math.sin(ang) * rz)
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(n - 1):
        rA, rB = rings[i], rings[i + 1]
        for k in range(n_sides):
            kn = (k + 1) % n_sides
            bm.faces.new((rA[k], rA[kn], rB[kn], rB[k])).material_index = mat_idx

    if cap_start_round:
        r_cap = 0.5 * (radii_y[0] + radii_z[0])
        v_s = bm.verts.new(pts[0] - tangents[0] * (r_cap * 0.85))
        for k in range(n_sides):
            kn = (k + 1) % n_sides
            bm.faces.new((v_s, rings[0][kn], rings[0][k])).material_index = mat_idx
    else:
        bm.faces.new(rings[0][::-1]).material_index = mat_idx

    if cap_end_round:
        r_cap = 0.5 * (radii_y[-1] + radii_z[-1])
        v_e = bm.verts.new(pts[-1] + tangents[-1] * (r_cap * 1.15))
        for k in range(n_sides):
            kn = (k + 1) % n_sides
            bm.faces.new((v_e, rings[-1][k], rings[-1][kn])).material_index = mat_idx
    else:
        bm.faces.new(rings[-1]).material_index = mat_idx


# =============================================================================
# 1. Prop_Fishbone (Slender Curved Ivory Fishbone with Proximal Fork & Barbules)
# =============================================================================

# Superficial lodgment seated cleanly inside the hypopharynx / upper esophageal inlet cutaway trough
FISHBONE_REST_POS = Vector((0.295, 0.690, -0.026))
FISHBONE_REST_ROT = Euler((0.0, 0.0, -0.30), "XYZ")  # ~ -17.2 deg toward posterior inlet mucosa


def build_fishbone_mesh(mat_bone):
    """
    Built in LOCAL coordinates centered at (0,0,0):
      - Local -X (-0.165) = rounded proximal rib head with subtle organic Y-spur
      - Local +X (+0.165) = gently curved tapered acute tip (smoothly rounded micro-bevel)
      - 3 delicate lateral barbule spines along the shaft for unmistakable fishbone silhouette
    """
    bm = bmesh.new()

    shaft_ctrl = [
        (-0.165,  0.014, -0.004),
        (-0.082,  0.022,  0.003),
        ( 0.005,  0.012,  0.005),
        ( 0.092, -0.005,  0.002),
        ( 0.165, -0.018, -0.003),
    ]
    n_shaft = 18
    shaft_pts = [catmull_rom_sample(shaft_ctrl, i / (n_shaft - 1)) for i in range(n_shaft)]
    radii_y = []
    radii_z = []
    for i in range(n_shaft):
        u = i / (n_shaft - 1)
        head_swell = 0.0050 * math.exp(-((u - 0.06) / 0.10) ** 2)
        base_r = lerp(0.0170, 0.0040, u ** 0.80) + head_swell
        radii_y.append(base_r * 1.16)
        radii_z.append(base_r * 0.86)

    add_tapered_tube(bm, shaft_pts, radii_y, radii_z, n_sides=10, mat_idx=0)

    # Subtle proximal Y-fork spur (classic fish pin-bone silhouette)
    fork_ctrl = [
        (-0.112,  0.020,  0.002),
        (-0.146, -0.018,  0.005),
        (-0.178, -0.056,  0.003),
    ]
    n_fork = 7
    fork_pts = [catmull_rom_sample(fork_ctrl, i / (n_fork - 1)) for i in range(n_fork)]
    fork_ry = [lerp(0.0102, 0.0036, i / (n_fork - 1)) for i in range(n_fork)]
    fork_rz = [r * 0.84 for r in fork_ry]
    add_tapered_tube(bm, fork_pts, fork_ry, fork_rz, n_sides=8, mat_idx=0)

    # 3 delicate fine lateral barbule ribs angled gracefully along the upper side of the shaft
    barb_specs = [
        (0.28, 0.058,  0.66,  0.006, 0.0062),
        (0.47, 0.049,  0.60, -0.005, 0.0054),
        (0.66, 0.039,  0.54,  0.005, 0.0045),
    ]
    for u_att, b_len, ang, zt, br in barb_specs:
        p0 = catmull_rom_sample(shaft_ctrl, u_att)
        p1 = p0 + Vector((-math.cos(ang) * b_len * 0.52, math.sin(ang) * b_len * 0.52, zt * 0.6))
        p2 = p0 + Vector((-math.cos(ang) * b_len, math.sin(ang) * b_len * 0.92, zt))
        b_pts = [catmull_rom_sample([p0, p1, p2], j / 4.0) for j in range(5)]
        b_ry = [lerp(br, 0.0020, j / 4.0) for j in range(5)]
        b_rz = [r * 0.85 for r in b_ry]
        add_tapered_tube(bm, b_pts, b_ry, b_rz, n_sides=6, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Prop_Fishbone")
    bm.to_mesh(mesh)
    bm.free()

    # Subtle warm ivory bone gradient (slightly warmer cream near base, crisp ivory toward tip)
    def bone_vcol(co, nrm, mi):
        t = smoothstep(-0.17, 0.17, co.x)
        r = lerp(0.95, 1.00, t)
        g = lerp(0.93, 0.99, t)
        b = lerp(0.88, 0.96, t)
        return (r, g, b)

    apply_vertex_color_fn(mesh, bone_vcol)

    obj = bpy.data.objects.new("Prop_Fishbone", mesh)
    obj.location = FISHBONE_REST_POS.copy()
    obj.rotation_euler = FISHBONE_REST_ROT.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bone)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Prop_FoodBolus (Soft Translucent Warm-Beige Chewed Rice/Food Bolus)
# =============================================================================

# Positioned superior to Prop_Fishbone, seated cleanly inside the hypopharynx cutaway (zero +Z protrusion)
BOLUS_REST_POS = Vector((0.20, 0.96, -0.042))
BOLUS_REST_ROT = Euler((0.0, 0.0, 0.0), "XYZ")


def build_prop_food_bolus(mat_bolus):
    """
    Smooth organic chewed rice / steamed-bun food bolus centered at local (0,0,0).
    Uses Blender 5.3 icosphere subdivisions=4 (642 verts, 1280 tris) for a buttery smooth,
    lumpy organic silhouette while keeping total GLB well under 100 KB.
    """
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=0.098)

    # Clustered soft rice-grain lobes (organic multi-harmonic smooth undulations)
    lobe_centers = [
        Vector(( 0.052,  0.046,  0.028)),
        Vector((-0.050,  0.040,  0.022)),
        Vector(( 0.022, -0.054,  0.032)),
        Vector((-0.042, -0.042, -0.024)),
        Vector(( 0.054, -0.014, -0.030)),
        Vector((-0.014,  0.050, -0.036)),
        Vector(( 0.008,  0.005,  0.058)),
    ]
    for v in bm.verts:
        p = v.co
        d = p.normalized()
        n_broad = 0.075 * math.sin(d.x * 3.6 + d.y * 2.8) * math.cos(d.z * 3.2)
        n_grain = 0.038 * math.cos(d.x * 7.8 - d.y * 7.2 + d.z * 6.4)
        lobe_bump = 0.0
        for lc in lobe_centers:
            dist2 = (p - lc).length_squared
            lobe_bump += 0.0125 * math.exp(-dist2 / 0.0026)
        s = 1.0 + n_broad + n_grain
        v.co = Vector((
            p.x * 1.08 * s + d.x * lobe_bump,
            p.y * 0.96 * s + d.y * lobe_bump,
            p.z * 0.78 * s + d.z * lobe_bump,
        ))

    centroid = sum((v.co for v in bm.verts), Vector((0.0, 0.0, 0.0))) / len(bm.verts)
    for v in bm.verts:
        v.co -= centroid

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Prop_FoodBolus")
    bm.to_mesh(mesh)
    bm.free()

    # Soft warm-beige chewed rice mottling (ZERO dark stains)
    def bolus_vcol(co, nrm, mi):
        m = 0.5 + 0.5 * math.sin(co.x * 40.0 + co.y * 34.0) * math.cos(co.z * 36.0)
        return (
            lerp(0.93, 1.00, m),
            lerp(0.91, 0.99, m),
            lerp(0.85, 0.96, m),
        )

    apply_vertex_color_fn(mesh, bolus_vcol)

    obj = bpy.data.objects.new("Prop_FoodBolus", mesh)
    obj.location = BOLUS_REST_POS.copy()
    obj.rotation_euler = BOLUS_REST_ROT.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bolus)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Prop_DangerZone (Contoured Translucent Posterior Esophageal Wall Warning Band)
# =============================================================================

def build_prop_danger_zone(mat_danger):
    """
    Restrained, sculpted translucent amber-terracotta warning band contoured directly along
    the deeper posterior muscular wall of Esophagus_Tube (t in [0.11, 0.30], y ~ 0.52 -> 0.09).
    Wraps cleanly over the posterior cutaway wall rim AND lines the adjacent inner mucosa & outer
    muscular wall (+0.008 proud of the cutaway bevel to prevent z-fighting while staying clearly
    visible from front, 35-deg, side, and top views, cleanly clear of the spine at x ~ 0.72).
    """
    bm = bmesh.new()

    t_start = 0.11  # y ~ 0.52
    t_end = 0.30    # y ~ 0.09
    n_u = 18
    n_v = 14

    centers = [catmull_rom_sample(ESO_CTRL, lerp(t_start, t_end, i / (n_u - 1))) for i in range(n_u)]
    normals_x = []
    for i in range(n_u):
        if i == 0:
            t = centers[1] - centers[0]
        elif i == n_u - 1:
            t = centers[-1] - centers[-2]
        else:
            t = centers[i + 1] - centers[i - 1]
        t_xy = Vector((t.x, t.y, 0.0)).normalized()
        nx = Vector((-t_xy.y, t_xy.x, 0.0))
        if nx.x < 0:
            nx = -nx
        normals_x.append(nx)

    # In build_airway.py, Esophagus_Tube posterior wall rim sits at:
    #   x_local in [0.125, 0.180], z_local (relative to c.z=-0.02) in [-0.09 .. +0.069] (world z in [-0.11 .. +0.049]).
    # Build a smooth pillowed C-sleeve wrapping that posterior wall rim & adjacent inner mucosal curve:
    #   px in [c.x + 0.088 .. c.x + 0.212] (inner lumen edge to outer wall halo, clear of spine x~0.72)
    #   pz (relative to c.z=-0.02) in [-0.075 .. +0.078] (world z in [-0.095 .. +0.058], flush-proud over rim)
    rings = []
    for i in range(n_u):
        u = i / (n_u - 1)
        env = math.sin(u * math.pi) ** 0.50
        c = centers[i]
        nx = normals_x[i]

        # Elliptical-pillowed cross-section wrapping the posterior wall edge in (px, pz_rel)
        px_mid = 0.158
        px_half = 0.062 * (0.42 + 0.58 * env)
        pz_mid = 0.010
        pz_half = 0.078 * (0.48 + 0.52 * env)

        ring = []
        for k in range(n_v):
            phi = (k / n_v) * math.tau
            cp, sp = math.cos(phi), math.sin(phi)
            # Subtle C-curve indentation on the inner-lumen side so it hugs the esophageal wall organically
            px = px_mid + px_half * cp - 0.012 * (sp ** 2) * env
            pz = pz_mid + pz_half * sp
            p = c + nx * px + Vector((0.0, 0.0, pz))
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(n_u - 1):
        rA, rB = rings[i], rings[i + 1]
        for k in range(n_v):
            kn = (k + 1) % n_v
            bm.faces.new((rA[k], rA[kn], rB[kn], rB[k])).material_index = 0

    c_start = sum((v.co for v in rings[0]), Vector((0, 0, 0))) / n_v + Vector((0.0, 0.014, 0.0))
    v_start = bm.verts.new(c_start)
    for k in range(n_v):
        kn = (k + 1) % n_v
        bm.faces.new((v_start, rings[0][kn], rings[0][k])).material_index = 0

    c_end = sum((v.co for v in rings[-1]), Vector((0, 0, 0))) / n_v + Vector((0.0, -0.014, 0.0))
    v_end = bm.verts.new(c_end)
    for k in range(n_v):
        kn = (k + 1) % n_v
        bm.faces.new((v_end, rings[-1][k], rings[-1][kn])).material_index = 0

    world_center = sum((v.co for v in bm.verts), Vector((0.0, 0.0, 0.0))) / len(bm.verts)
    for v in bm.verts:
        v.co -= world_center

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Prop_DangerZone")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Prop_DangerZone", mesh)
    obj.location = world_center.copy()
    obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_danger)
    smooth_mesh(obj)
    return obj, world_center


# =============================================================================
# Master Builder & GLB Export
# =============================================================================

def build_prop_fishbone(output_path: str):
    clear_scene()

    # Plan A low-saturation organic medical-atlas palette (zero dark-red AO stains, zero neon)
    mat_fishbone = make_material(
        "Mat_Prop_FishboneIvory",
        hex_rgb("#EDE9DC"),
        roughness=0.35,
        metallic=0.0,
        alpha=1.0,
        coat=0.28,
        coat_roughness=0.20,
        use_vertex_color=True,
    )

    mat_food_bolus = make_material(
        "Mat_Prop_FoodBolusRice",
        hex_rgb("#E2D4B0"),
        roughness=0.52,
        metallic=0.0,
        alpha=0.82,
        coat=0.14,
        coat_roughness=0.34,
        use_vertex_color=True,
    )

    mat_danger_zone = make_material(
        "Mat_Prop_DangerZoneAmber",
        hex_rgb("#C97438"),
        roughness=0.45,
        metallic=0.0,
        alpha=0.30,
        emission=hex_rgb("#C46336"),
        emission_strength=0.36,
        coat=0.10,
        coat_roughness=0.38,
        use_vertex_color=False,
    )

    obj_bone = build_fishbone_mesh(mat_fishbone)
    obj_bolus = build_prop_food_bolus(mat_food_bolus)
    obj_danger, danger_center = build_prop_danger_zone(mat_danger_zone)

    mesh_objs = [obj_bone, obj_bolus, obj_danger]
    total_verts = 0
    total_tris = 0
    print(f"[NH MNK] Fishbone Prop Pack Mesh Count = {len(mesh_objs)}")
    for obj in mesh_objs:
        nv = len(obj.data.vertices)
        nt = sum(len(p.vertices) - 2 for p in obj.data.polygons)
        total_verts += nv
        total_tris += nt
        min_w = Vector((1e9, 1e9, 1e9))
        max_w = Vector((-1e9, -1e9, -1e9))
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_w.x = min(min_w.x, wc.x); min_w.y = min(min_w.y, wc.y); min_w.z = min(min_w.z, wc.z)
            max_w.x = max(max_w.x, wc.x); max_w.y = max(max_w.y, wc.y); max_w.z = max(max_w.z, wc.z)
        print(
            f"  Mesh: {obj.name:18s} | verts={nv:4d} | tris={nt:4d} | "
            f"origin=({obj.location.x:+.4f}, {obj.location.y:+.4f}, {obj.location.z:+.4f}) | "
            f"rot=({obj.rotation_euler.x:+.3f}, {obj.rotation_euler.y:+.3f}, {obj.rotation_euler.z:+.3f}) | "
            f"bbox=[({min_w.x:+.3f},{min_w.y:+.3f},{min_w.z:+.3f})..({max_w.x:+.3f},{max_w.y:+.3f},{max_w.z:+.3f})]"
        )

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format="GLB",
        export_yup=False,
        export_materials="EXPORT",
        export_normals=True,
        export_apply=False,
    )
    size_bytes = os.path.getsize(output_path)
    with open(output_path, "rb") as f:
        magic = f.read(4)
    print(
        f"[NH MNK] Exported {output_path} | size={size_bytes} bytes ({size_bytes / 1024.0:.2f} KB) | "
        f"magic={magic!r} | total_verts={total_verts} | total_tris={total_tris}"
    )
    assert magic == b"glTF", f"Invalid GLB magic: {magic!r}"
    assert size_bytes < 102400, f"GLB exceeds 100 KB budget: {size_bytes} bytes"


if __name__ == "__main__":
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "props", "fishbone_bolus.glb")
    )
    if "--" in sys.argv:
        extra = sys.argv[sys.argv.index("--") + 1:]
        if extra:
            out = os.path.abspath(extra[0])
    build_prop_fishbone(out)
