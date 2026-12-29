"""
NH MNK - Procedural 3D Gallbladder, Biliary Tree, Cholesterol Stones & Sphincter of Oddi (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas longitudinal cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Inferior border of right hepatic lobe & left/right hepatic ducts
  - -Y = Inferior (Down): Dependent gallbladder fundus (-X) & descending duodenum with Sphincter of Oddi (+X)
  - -X = Viewer's LEFT (Anatomical Right Hypochondrium): Pear-shaped gallbladder fundus & body cutaway
  - +X = Viewer's RIGHT (Midline): Cystic duct with spiral valves of Heister -> Common Bile Duct -> Duodenum
  - +Z = Anterior (Front): Beveled longitudinal cutaway facing the camera

Exact 8 Named Meshes:
  1. Liver_Inferior_Bed        (origin [ 0.00,  0.00, 0.00]) - Sculpted inferior liver margin & cystic fossa cradle
  2. Gallbladder_Wall_Cutaway  (origin [-0.38, -0.22, 0.10]) - Pear-shaped longitudinal cutaway with beveled wall & honeycomb mucosal rugae
  3. Bile_Lumen_Pool           (origin [-0.38, -0.22, 0.10]) - Translucent concentrated bile reservoir inside gallbladder cavity
  4. Biliary_Tree_Ducts        (origin [ 0.00,  0.00, 0.00]) - Hepatic ducts, cutaway cystic duct w/ spiral valves of Heister & common bile duct
  5. Duodenum_Oddi_Window      (origin [ 0.96, -0.82, 0.06]) - Cutaway descending duodenum with Sphincter of Oddi muscular papilla
  6. Gallstones_Fundus_Cluster (origin [-0.64, -0.60, 0.14]) - 7 faceted cholesterol stones resting in dependent fundus/body
  7. Impacted_Neck_Stone       (origin [ 0.16,  0.24, 0.13]) - Prominent faceted stone poised at Hartmann's pouch / cystic duct neck
  8. Cystic_Vascular_Arcade    (origin [ 0.00,  0.00, 0.00]) - Cystic artery (#B84A39) & vein (#3A6B7C) with clean clearance

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Liver Hilum / Hepatic Duct:  [ 0.56,  0.80,  0.04]
  - Gallbladder Body Center:     [-0.38, -0.22,  0.10]
  - Fundus Stone Pool:           [-0.64, -0.60,  0.14]
  - Cystic Neck / Hartmann Pouch:[ 0.16,  0.24,  0.13]
  - Impaction Target in Neck:    [ 0.34,  0.34,  0.11]
  - Sphincter of Oddi / Duodenum:[ 0.94, -0.82,  0.08]
  - Hepatic Bile Inflow Curve:   [(0.52, 1.02, 0.02), (0.58, 0.68, 0.06), (0.60, 0.38, 0.08), (0.34, 0.33, 0.11), (0.04, 0.14, 0.13), (-0.36, -0.24, 0.14)]
  - Bile Emptying Outflow Curve: [(-0.46, -0.34, 0.15), (-0.08, 0.06, 0.14), (0.24, 0.29, 0.12), (0.60, 0.36, 0.08), (0.76, -0.18, 0.07), (0.86, -0.78, 0.08), (1.06, -0.92, 0.10)]
  - CCK Hormonal Feedback Curve: [(1.12, -0.64, 0.16), (1.16, -0.12, 0.24), (0.84, 0.42, 0.28), (0.22, 0.48, 0.28), (-0.34, 0.22, 0.26)]

5-Step Camera Presets (Three.js):
  - Step 01 (Concentration & Mucosa):    pos (-0.52, -0.18, 4.35), target (-0.34, -0.22, 0.10)
  - Step 02 (Fat Meal & CCK Emptying):   pos ( 0.48, -0.34, 4.65), target ( 0.36, -0.28, 0.08)
  - Step 03 (Fasting CSI & Stones):      pos (-0.82, -0.52, 3.45), target (-0.56, -0.50, 0.14)
  - Step 04 (Neck Impaction & Colic):    pos ( 0.28,  0.22, 3.25), target ( 0.24,  0.22, 0.12)
  - Step 05 (Global Synthesis Overview): pos ( 0.12, -0.05, 5.45), target ( 0.05, -0.08, 0.08)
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
    ring_steps: int = 18,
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


def add_cutaway_tube_to_bmesh(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    outer_radii: list[float],
    wall_thickness: list[float],
    arc_steps: int = 22,
    mat_outer: int = 0,
    mat_inner: int = 1,
    mat_rim: int = 2,
    theta_start: float = -0.35 * math.pi,
    theta_end: float = 1.35 * math.pi,
    spiral_ridge_amp: float = 0.0,
    spiral_freq: float = 5.0,
    cap_ends: bool = False,
):
    """
    Constructs a thick-walled open cutaway tubular duct with rounded beveled cut edges.
    Uses camera-facing +Z reference so the open window always faces anteriorly (+Z).
    """
    n = len(pts)
    tangents, _, _ = compute_parallel_transport_frames(pts, init_up=Vector((0.0, 0.0, 1.0)))

    # Build orthonormal frame at each spine sample where local_front points maximally toward +Z
    frames = []
    for i in range(n):
        t = tangents[i]
        z_ref = Vector((0.0, 0.0, 1.0))
        front = z_ref - t * z_ref.dot(t)
        if front.length < 1e-4:
            front = Vector((0.0, 1.0, 0.0))
        front.normalize()
        side = t.cross(front).normalized()
        frames.append((t, side, front))

    # Cross-section angles: ang = 0 -> +side, ang = pi/2 -> -front (posterior), ang = pi -> -side
    # So keeping posterior arc from theta_start to theta_end opens the anterior (+front / +Z) window!
    outer_rows = []
    inner_rows = []
    bevel_a_rows = []
    bevel_b_rows = []

    for i in range(n):
        frac = i / max(1, n - 1)
        c = pts[i]
        _, side, front = frames[i]
        r_out = outer_radii[i]
        wt = wall_thickness[i]
        r_in_base = max(0.015, r_out - wt)

        # Spiral valves of Heister internal mucosal ridges
        o_row = []
        i_row = []
        for j in range(arc_steps + 1):
            fj = j / arc_steps
            ang = lerp(theta_start, theta_end, fj)
            # dir_vec: cos(ang)*side - sin(ang)*front => at ang=pi/2, dir=-front (-Z posterior wall!)
            d = side * math.cos(ang) - front * math.sin(ang)

            ridge = 0.0
            if spiral_ridge_amp > 0.0:
                envelope = math.sin(frac * math.pi) ** 0.7
                wave = math.sin(frac * spiral_freq * math.tau + ang * 1.4)
                ridge = spiral_ridge_amp * envelope * (0.5 + 0.5 * wave)

            r_in = max(0.014, r_in_base - ridge)
            o_row.append(bm.verts.new(c + d * r_out))
            i_row.append(bm.verts.new(c + d * r_in))

        # Rounded bevel midpoint along both anterior cut edges (j=0 and j=arc_steps)
        d0 = side * math.cos(theta_start) - front * math.sin(theta_start)
        t_edge0 = -side * math.sin(theta_start) - front * math.cos(theta_start)
        mid_r0 = 0.5 * (r_out + r_in_base)
        bev0 = bm.verts.new(c + d0 * mid_r0 - t_edge0 * (wt * 0.22))

        d1 = side * math.cos(theta_end) - front * math.sin(theta_end)
        t_edge1 = side * math.sin(theta_end) + front * math.cos(theta_end)
        bev1 = bm.verts.new(c + d1 * mid_r0 - t_edge1 * (wt * 0.22))

        outer_rows.append(o_row)
        inner_rows.append(i_row)
        bevel_a_rows.append(bev0)
        bevel_b_rows.append(bev1)

    for i in range(n - 1):
        for j in range(arc_steps):
            bm.faces.new((outer_rows[i][j], outer_rows[i + 1][j], outer_rows[i + 1][j + 1], outer_rows[i][j + 1])).material_index = mat_outer
            bm.faces.new((inner_rows[i][j + 1], inner_rows[i + 1][j + 1], inner_rows[i + 1][j], inner_rows[i][j])).material_index = mat_inner

        # Beveled longitudinal cut rims (start & end edges of the C-arc)
        bm.faces.new((outer_rows[i][0], bevel_a_rows[i], bevel_a_rows[i + 1], outer_rows[i + 1][0])).material_index = mat_rim
        bm.faces.new((bevel_a_rows[i], inner_rows[i][0], inner_rows[i + 1][0], bevel_a_rows[i + 1])).material_index = mat_rim

        bm.faces.new((outer_rows[i][-1], outer_rows[i + 1][-1], bevel_b_rows[i + 1], bevel_b_rows[i])).material_index = mat_rim
        bm.faces.new((bevel_b_rows[i], bevel_b_rows[i + 1], inner_rows[i + 1][-1], inner_rows[i][-1])).material_index = mat_rim

    if cap_ends:
        for j in range(arc_steps):
            bm.faces.new((outer_rows[0][j + 1], inner_rows[0][j + 1], inner_rows[0][j], outer_rows[0][j])).material_index = mat_rim
            bm.faces.new((outer_rows[-1][j], inner_rows[-1][j], inner_rows[-1][j + 1], outer_rows[-1][j + 1])).material_index = mat_rim


def add_faceted_stone_to_bmesh(
    bm: bmesh.types.BMesh,
    center: Vector,
    radius: float,
    seed: float = 0.0,
    mat_idx: int = 0,
    subdiv: int = 2,
):
    """
    Creates an organic, multi-faceted cholesterol gallstone (rounded polyhedral crystal facets,
    not a sterile plastic sphere).
    """
    ret = bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    verts = ret["verts"]
    # Random-looking deterministic facet planes
    planes = [
        Vector((math.sin(seed * 3.1 + k * 2.3), math.cos(seed * 2.7 + k * 1.9), math.sin(seed * 1.7 + k * 3.7))).normalized()
        for k in range(6)
    ]
    for v in verts:
        p = v.co.copy()
        n = p.normalized()
        # Subtle organic flattening along 6 facet normals + micro-crystalline bump
        scale = 1.0
        for idx, pl in enumerate(planes):
            d = n.dot(pl)
            if d > 0.52:
                scale -= (d - 0.52) * (0.28 + 0.05 * (idx % 2))
        bump = 0.045 * math.sin(n.x * 7.0 + seed) * math.cos(n.y * 6.5 - seed)
        # Slight ovoid asymmetry
        p.x *= (scale + bump) * 1.08
        p.y *= (scale + bump) * 0.94
        p.z *= (scale + bump) * 0.96
        v.co = center + p

    vert_set = set(verts)
    for f in bm.faces:
        if all(v in vert_set for v in f.verts):
            f.material_index = mat_idx


# =============================================================================
# Shared Anatomical Coordinates (Blender XYZ == Three.js XYZ)
# =============================================================================

GB_ORIGIN = Vector((-0.38, -0.22, 0.10))
FUNDUS_STONES_ORIGIN = Vector((-0.64, -0.60, 0.14))
NECK_STONE_ORIGIN = Vector((0.16, 0.24, 0.13))
DUODENUM_ORIGIN = Vector((0.96, -0.82, 0.06))


def eval_gb_spine_and_radius(s: float):
    """
    Gallbladder longitudinal centerline from Fundus (s=0.0) -> Body (s=0.45) ->
    Hartmann's Pouch (s=0.78) -> Narrow Neck (s=1.0).
    Returns (pos_world, outer_radius, wall_thickness).
    """
    ctrl = [
        (-0.84, -0.84, 0.14),  # Rounded pear fundus (dependent lower-left)
        (-0.56, -0.44, 0.12),  # Lower body
        (-0.24, -0.06, 0.11),  # Upper body
        ( 0.06,  0.19, 0.12),  # Infundibulum / Hartmann's pouch bulge
        ( 0.24,  0.30, 0.12),  # Narrow gallbladder neck entering cystic duct
    ]
    pos = catmull_rom_sample(ctrl, s)

    # Classic pear profile: lush smooth hemispherical fundus dome tapering toward Hartmann's pouch & narrow neck
    if s < 0.22:
        t_dome = s / 0.22
        r = 0.455 * math.sqrt(max(0.015, 1.0 - (1.0 - t_dome) ** 2))
    elif s < 0.72:
        t = (s - 0.22) / 0.50
        r = lerp(0.455, 0.285, t ** 1.10)
    else:
        t = (s - 0.72) / 0.28
        pouch = 0.030 * math.exp(-((s - 0.76) / 0.065) ** 2)
        r = lerp(0.285, 0.105, smoothstep(0.0, 1.0, t)) + pouch

    wt = lerp(0.086, 0.048, s)
    return pos, r, wt


# =============================================================================
# 1. Liver_Inferior_Bed (Sculpted Inferior Hepatic Margin & Cystic Fossa Cradle)
# =============================================================================

def build_liver_inferior_bed(mat_liver_outer, mat_liver_cut, mat_capsule):
    bm = bmesh.new()

    # Sculpted inferior crescent of the right & quadrate hepatic lobes cradling the gallbladder from above & behind (-Z, +Y)
    nu = 60
    nv = 32
    rings = []
    liver_ctrl = [
        (-1.48, -0.08, -0.30),
        (-1.08,  0.54, -0.32),
        (-0.36,  0.96, -0.34),
        ( 0.34,  1.04, -0.32),
        ( 0.90,  0.88, -0.26),
    ]
    spine = sample_curve(liver_ctrl, steps=nu)
    tangents, normals, binormals = compute_parallel_transport_frames(spine, init_up=Vector((0.0, 0.0, 1.0)))

    for iu in range(nu + 1):
        fu = iu / nu
        c = spine[iu]
        ni = normals[iu]
        bi = binormals[iu]
        # Smooth rounded ovoid envelope with gentle dome tips (no sudden pole pinch)
        env = math.sin(fu * math.pi) ** 0.44
        # Slight quadrate-to-right lobe fissure indentation near fu ~ 0.68
        lobe_notch = 1.0 - 0.12 * math.exp(-((fu - 0.68) / 0.065) ** 2)
        rx = (0.40 * env + 0.055) * lobe_notch
        ry = (0.48 * env + 0.055) * lobe_notch

        ring = []
        for iv in range(nv):
            ang = (iv / nv) * math.tau
            ca = math.cos(ang)
            sa = math.sin(ang)
            fossa = smoothstep(0.18, 0.65, fu) * (1.0 - smoothstep(0.65, 0.92, fu))
            z_push = -0.15 * fossa * max(0.0, ca)
            # Multi-scale organic hepatic Glisson capsule undulation (eliminates smooth plastic bean look)
            undul = (
                0.022 * math.sin(fu * 16.0 + ang * 3.0)
                + 0.011 * math.cos(fu * 29.0 - ang * 5.0)
            ) * env
            p = c + ni * ((rx + undul) * ca + z_push) + bi * ((ry + undul) * sa)
            if p.y < 0.56 and p.x < 0.40:
                p.z = min(p.z, -0.14)
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iu in range(nu):
        rA, rB = rings[iu], rings[iu + 1]
        for iv in range(nv):
            ivn = (iv + 1) % nv
            bm.faces.new((rA[iv], rA[ivn], rB[ivn], rB[iv])).material_index = 0

    # Smooth flush dome caps derived directly from end ring vertices (zero nipple/pinch)
    for is_start in (True, False):
        idx = 0 if is_start else -1
        t_end = -tangents[idx] if is_start else tangents[idx]
        prev = rings[idx]
        c_ring = sum((v.co for v in prev), Vector((0.0, 0.0, 0.0))) / len(prev)
        avg_r = sum((v.co - c_ring).length for v in prev) / len(prev)
        cap_depth = min(avg_r * 0.65, 0.036)
        for k in (1, 2):
            phi = (k / 3.0) * (0.5 * math.pi)
            sc = math.cos(phi)
            cz = cap_depth * math.sin(phi)
            nxt = [
                bm.verts.new(c_ring + (v.co - c_ring) * sc + t_end * cz)
                for v in prev
            ]
            for iv in range(nv):
                ivn = (iv + 1) % nv
                if is_start:
                    bm.faces.new((prev[ivn], prev[iv], nxt[iv], nxt[ivn])).material_index = 0
                else:
                    bm.faces.new((prev[iv], prev[ivn], nxt[ivn], nxt[iv])).material_index = 0
            prev = nxt
        tip = bm.verts.new(c_ring + t_end * cap_depth)
        for iv in range(nv):
            ivn = (iv + 1) % nv
            if is_start:
                bm.faces.new((prev[ivn], prev[iv], tip)).material_index = 0
            else:
                bm.faces.new((prev[iv], prev[ivn], tip)).material_index = 0

    # Falciform & round ligament (ligamentum teres) fibrous anchor + cystic-bed peritoneal cuff
    lig_pts = sample_curve([
        (0.15, 1.24, -0.14),
        (0.18, 1.04, -0.02),
        (0.24, 0.80, -0.05),
        (0.28, 0.60, -0.10),
    ], steps=18)
    add_tube_to_bmesh(bm, lig_pts, [lerp(0.032, 0.020, i / 18) for i in range(19)], ring_steps=12, mat_idx=2)

    # Cystic fossa connective fibrous cradle rim bridging liver bed to gallbladder posterior wall
    bed_pts = sample_curve([
        (-0.88, -0.02, -0.16),
        (-0.56,  0.26, -0.17),
        (-0.18,  0.46, -0.16),
        ( 0.16,  0.54, -0.14),
    ], steps=20)
    add_tube_to_bmesh(bm, bed_pts, [lerp(0.032, 0.044, math.sin((i / 20) * math.pi)) for i in range(21)], ring_steps=12, mat_idx=2)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Liver_Inferior_Bed")
    bm.to_mesh(mesh)
    bm.free()

    def liver_vcol(co, nrm, mi):
        if mi == 0:
            grain = 0.045 * math.sin(co.x * 11.0 + co.y * 9.0) * math.cos(co.z * 12.0)
            lift = smoothstep(-0.2, 1.2, co.y)
            v = clamp(0.84 + 0.15 * lift + grain, 0.72, 1.0)
            return (v, v * 0.86, v * 0.83)
        return (0.96, 0.92, 0.86)

    apply_vertex_color_fn(mesh, liver_vcol)
    obj = bpy.data.objects.new("Liver_Inferior_Bed", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_liver_outer)
    obj.data.materials.append(mat_liver_cut)
    obj.data.materials.append(mat_capsule)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Gallbladder_Wall_Cutaway (Pear-Shaped Longitudinal Cutaway + Rugae Mucosa)
# =============================================================================

def build_gallbladder_wall_cutaway(mat_serosa, mat_mucosa, mat_wall_cut):
    bm = bmesh.new()

    ns = 68
    n_arc = 42
    spine_pts = []
    outer_rs = []
    wall_ts = []
    for i in range(ns + 1):
        s = lerp(0.02, 1.0, i / ns)
        p, r, wt = eval_gb_spine_and_radius(s)
        spine_pts.append(p - GB_ORIGIN)
        outer_rs.append(r)
        wall_ts.append(wt)

    tangents, _, _ = compute_parallel_transport_frames(spine_pts, init_up=Vector((0.0, 0.0, 1.0)))
    frames = []
    for i in range(len(spine_pts)):
        t = tangents[i]
        z_ref = Vector((0.0, 0.0, 1.0))
        front = z_ref - t * z_ref.dot(t)
        if front.length < 1e-4:
            front = Vector((0.0, 1.0, 0.0))
        front.normalize()
        side = t.cross(front).normalized()
        frames.append((t, side, front))

    # Open the anterior (+Z) face cleanly: keep posterior 225-degree bowl (-0.12*pi .. +1.12*pi)
    theta_start = -0.14 * math.pi
    theta_end = 1.14 * math.pi

    outer_rows = []
    inner_rows = []
    bev0_rows = []
    bev1_rows = []

    for i in range(len(spine_pts)):
        s = i / ns
        c = spine_pts[i]
        _, side, front = frames[i]
        r_out = outer_rs[i]
        wt = wall_ts[i]
        r_in_base = max(0.032, r_out - wt)

        o_row = []
        i_row = []
        for j in range(n_arc + 1):
            fj = j / n_arc
            ang = lerp(theta_start, theta_end, fj)
            d = side * math.cos(ang) - front * math.sin(ang)

            # Organic serosal muscularis undulation on outer pear wall
            serosa_bump = (
                0.011 * math.sin(s * 18.0 + ang * 4.0)
                + 0.005 * math.cos(s * 31.0 - ang * 6.0)
            ) * math.sin(s * math.pi)
            # Prominent 3D honeycomb mucosal rugae ridges lining the interior cavity!
            honeycomb = (
                0.026 * (
                    math.sin(s * 30.0 + ang * 8.0)
                    * math.cos(s * 24.0 - ang * 9.0)
                )
                + 0.013 * math.sin(s * 48.0 + ang * 12.0)
            ) * smoothstep(0.05, 0.20, s) * (1.0 - 0.50 * smoothstep(0.76, 1.0, s))

            # Distinct spiral mucosal folds entering Hartmann's pouch & cystic neck
            neck_fold = 0.020 * smoothstep(0.74, 0.98, s) * (0.5 + 0.5 * math.sin(s * 38.0 + ang * 2.2))

            o_row.append(bm.verts.new(c + d * (r_out + serosa_bump)))
            i_row.append(bm.verts.new(c + d * max(0.025, r_in_base - honeycomb - neck_fold)))

        # Smooth rounded beveled rim along both cutaway lips
        d0 = side * math.cos(theta_start) - front * math.sin(theta_start)
        t0 = -side * math.sin(theta_start) - front * math.cos(theta_start)
        bev0 = bm.verts.new(c + d0 * (r_out - wt * 0.48) - t0 * (wt * 0.26))

        d1 = side * math.cos(theta_end) - front * math.sin(theta_end)
        t1 = side * math.sin(theta_end) + front * math.cos(theta_end)
        bev1 = bm.verts.new(c + d1 * (r_out - wt * 0.48) - t1 * (wt * 0.26))

        outer_rows.append(o_row)
        inner_rows.append(i_row)
        bev0_rows.append(bev0)
        bev1_rows.append(bev1)

    for i in range(ns):
        for j in range(n_arc):
            bm.faces.new((outer_rows[i][j], outer_rows[i + 1][j], outer_rows[i + 1][j + 1], outer_rows[i][j + 1])).material_index = 0
            bm.faces.new((inner_rows[i][j + 1], inner_rows[i + 1][j + 1], inner_rows[i + 1][j], inner_rows[i][j])).material_index = 1
        # Rounded cut-edge bevels
        bm.faces.new((outer_rows[i][0], bev0_rows[i], bev0_rows[i + 1], outer_rows[i + 1][0])).material_index = 2
        bm.faces.new((bev0_rows[i], inner_rows[i][0], inner_rows[i + 1][0], bev0_rows[i + 1])).material_index = 2

        bm.faces.new((outer_rows[i][-1], outer_rows[i + 1][-1], bev1_rows[i + 1], bev1_rows[i])).material_index = 2
        bm.faces.new((bev1_rows[i], bev1_rows[i + 1], inner_rows[i + 1][-1], inner_rows[i][-1])).material_index = 2

    # Rounded flush fundus tip closing the very bottom of the pear cleanly (zero pointy pinch)
    t_fun = tangents[0]
    p_fun_out = spine_pts[0] - t_fun * 0.022
    p_fun_in = spine_pts[0] + t_fun * 0.018
    v_fun_o = bm.verts.new(p_fun_out)
    v_fun_i = bm.verts.new(p_fun_in)
    v_fun_b = bm.verts.new(0.5 * (p_fun_out + p_fun_in) + frames[0][2] * 0.016)
    for j in range(n_arc):
        bm.faces.new((outer_rows[0][j + 1], outer_rows[0][j], v_fun_o)).material_index = 0
        bm.faces.new((inner_rows[0][j], inner_rows[0][j + 1], v_fun_i)).material_index = 1
    bm.faces.new((outer_rows[0][0], v_fun_o, v_fun_b, bev0_rows[0])).material_index = 2
    bm.faces.new((bev0_rows[0], v_fun_b, v_fun_i, inner_rows[0][0])).material_index = 2
    bm.faces.new((outer_rows[0][-1], bev1_rows[0], v_fun_b, v_fun_o)).material_index = 2
    bm.faces.new((bev1_rows[0], inner_rows[0][-1], v_fun_i, v_fun_b)).material_index = 2

    # Cap neck rim cleanly at i = ns where it meets Biliary_Tree_Ducts
    for j in range(n_arc):
        bm.faces.new((outer_rows[-1][j], inner_rows[-1][j], inner_rows[-1][j + 1], outer_rows[-1][j + 1])).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Gallbladder_Wall_Cutaway")
    bm.to_mesh(mesh)
    bm.free()

    def gb_vcol(co, nrm, mi):
        if mi == 0:
            # Rich organic emerald-olive serosa gradient (slightly brighter at upper curvature)
            mottle = 0.055 * math.sin(co.x * 13.0 + co.y * 11.0) * math.cos(co.z * 14.0)
            lift = smoothstep(-0.75, 0.55, co.y)
            v = clamp(0.86 + 0.14 * lift + mottle, 0.74, 1.0)
            return (v * 0.90, v, v * 0.92)
        elif mi == 1:
            # Honeycomb mucosal ridges highlighted slightly warmer
            ridge_hi = 0.09 * math.sin(co.x * 26.0 + co.y * 24.0) * math.cos(co.y * 22.0 - co.x * 19.0)
            v = clamp(0.90 + ridge_hi, 0.78, 1.0)
            return (v, v * 0.97, v * 0.82)
        else:
            # Muscularis + fibrous cut rim
            return (0.98, 0.93, 0.84)

    apply_vertex_color_fn(mesh, gb_vcol)
    obj = bpy.data.objects.new("Gallbladder_Wall_Cutaway", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = GB_ORIGIN
    obj.data.materials.append(mat_serosa)
    obj.data.materials.append(mat_mucosa)
    obj.data.materials.append(mat_wall_cut)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Bile_Lumen_Pool (Translucent Concentrated Bile Filling Recessed Cavity)
# =============================================================================

def build_bile_lumen_pool(mat_bile):
    bm = bmesh.new()

    ns = 32
    n_arc = 22
    spine_pts = []
    inner_rs = []
    for i in range(ns + 1):
        s = lerp(0.05, 0.84, i / ns)
        p, r, wt = eval_gb_spine_and_radius(s)
        spine_pts.append(p - GB_ORIGIN)
        inner_rs.append(max(0.025, r - wt - 0.024))

    tangents, _, _ = compute_parallel_transport_frames(spine_pts, init_up=Vector((0.0, 0.0, 1.0)))
    frames = []
    for i in range(len(spine_pts)):
        t = tangents[i]
        z_ref = Vector((0.0, 0.0, 1.0))
        front = z_ref - t * z_ref.dot(t)
        if front.length < 1e-4:
            front = Vector((0.0, 1.0, 0.0))
        front.normalize()
        side = t.cross(front).normalized()
        frames.append((t, side, front))

    # Recessed liquid meniscus sitting cleanly inside the posterior cutaway cavity
    theta_start = 0.06 * math.pi
    theta_end = 0.94 * math.pi
    rows = []
    front_mid_verts = []
    for i in range(len(spine_pts)):
        c = spine_pts[i]
        _, side, front = frames[i]
        r = inner_rs[i]
        row = []
        for j in range(n_arc + 1):
            ang = lerp(theta_start, theta_end, j / n_arc)
            d = side * math.cos(ang) - front * math.sin(ang)
            row.append(bm.verts.new(c + d * r))
        rows.append(row)
        # Gentle concave liquid front surface slightly recessed behind the cut plane
        p0 = row[0].co
        p1 = row[-1].co
        mid = 0.5 * (p0 + p1) - front * (r * 0.14)
        front_mid_verts.append(bm.verts.new(mid))

    for i in range(ns):
        for j in range(n_arc):
            bm.faces.new((rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1])).material_index = 0
        # Translucent front surface of the bile pool
        bm.faces.new((rows[i][0], front_mid_verts[i], front_mid_verts[i + 1], rows[i + 1][0])).material_index = 0
        bm.faces.new((front_mid_verts[i], rows[i][-1], rows[i + 1][-1], front_mid_verts[i + 1])).material_index = 0

    # End caps
    c_bot = bm.verts.new(spine_pts[0] - tangents[0] * 0.04)
    c_top = bm.verts.new(spine_pts[-1] + tangents[-1] * 0.03)
    for j in range(n_arc):
        bm.faces.new((rows[0][j + 1], rows[0][j], c_bot)).material_index = 0
        bm.faces.new((rows[-1][j], rows[-1][j + 1], c_top)).material_index = 0
    bm.faces.new((rows[0][0], c_bot, front_mid_verts[0])).material_index = 0
    bm.faces.new((front_mid_verts[0], c_bot, rows[0][-1])).material_index = 0
    bm.faces.new((rows[-1][0], front_mid_verts[-1], c_top)).material_index = 0
    bm.faces.new((front_mid_verts[-1], rows[-1][-1], c_top)).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Bile_Lumen_Pool")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Bile_Lumen_Pool", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = GB_ORIGIN
    obj.data.materials.append(mat_bile)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Biliary_Tree_Ducts (Hepatic Ducts + Cutaway Cystic Duct w/ Heister Valves + CBD)
# =============================================================================

def build_biliary_tree_ducts(mat_duct_outer, mat_duct_inner, mat_duct_rim):
    bm = bmesh.new()

    # A. Cystic Duct (High-res open cutaway revealing crisp 3D Spiral Valves of Heister!)
    cystic_pts = sample_curve([
        (0.22, 0.29, 0.12),
        (0.35, 0.36, 0.11),
        (0.48, 0.38, 0.10),
        (0.60, 0.35, 0.08),
    ], steps=36)
    cystic_r = [
        lerp(0.114, 0.094, i / 36) + 0.008 * math.sin((i / 36) * math.tau * 5.0)
        for i in range(37)
    ]
    cystic_wt = [0.032] * 37
    add_cutaway_tube_to_bmesh(
        bm,
        cystic_pts,
        cystic_r,
        cystic_wt,
        arc_steps=26,
        mat_outer=0,
        mat_inner=1,
        mat_rim=2,
        theta_start=-0.12 * math.pi,
        theta_end=1.12 * math.pi,
        spiral_ridge_amp=0.034,
        spiral_freq=5.5,
        cap_ends=False,
    )

    # B. Right & Left Hepatic Ducts + secondary intrahepatic radicles emerging from liver hilum
    r_hep_pts = sample_curve([
        (0.22, 1.06, -0.02),
        (0.42, 0.90,  0.03),
        (0.56, 0.74,  0.05),
    ], steps=20)
    add_tube_to_bmesh(bm, r_hep_pts, [lerp(0.058, 0.078, i / 20) for i in range(21)], ring_steps=20, mat_idx=0)

    r_sub_pts = sample_curve([
        (0.04, 1.14, -0.06),
        (0.20, 1.04, -0.02),
        (0.34, 0.95,  0.01),
    ], steps=14)
    add_tube_to_bmesh(bm, r_sub_pts, [lerp(0.032, 0.050, i / 14) for i in range(15)], ring_steps=14, mat_idx=0)

    l_hep_pts = sample_curve([
        (0.86, 1.04, -0.02),
        (0.70, 0.88,  0.03),
        (0.56, 0.74,  0.05),
    ], steps=20)
    add_tube_to_bmesh(bm, l_hep_pts, [lerp(0.056, 0.078, i / 20) for i in range(21)], ring_steps=20, mat_idx=0)

    # C. Common Hepatic Duct -> Common Bile Duct (CBD) with subtle organic ring undulations
    chd_pts = sample_curve([
        (0.56,  0.74, 0.05),
        (0.59,  0.54, 0.07),
        (0.61,  0.35, 0.08),
    ], steps=16)
    add_tube_to_bmesh(bm, chd_pts, [lerp(0.090, 0.102, i / 16) for i in range(17)], ring_steps=22, mat_idx=0, cap_end=False)

    cbd_pts = sample_curve([
        (0.61,  0.35, 0.08),
        (0.68,  0.04, 0.08),
        (0.76, -0.32, 0.07),
        (0.82, -0.64, 0.07),
        (0.88, -0.82, 0.07),
    ], steps=40)
    cbd_r = [
        lerp(0.104, 0.088, i / 40) + 0.0045 * math.sin((i / 40) * math.tau * 7.0)
        for i in range(41)
    ]
    cbd_wt = [0.030] * 41
    add_cutaway_tube_to_bmesh(
        bm,
        cbd_pts,
        cbd_r,
        cbd_wt,
        arc_steps=24,
        mat_outer=0,
        mat_inner=1,
        mat_rim=2,
        theta_start=-0.10 * math.pi,
        theta_end=1.10 * math.pi,
        spiral_ridge_amp=0.008,
        spiral_freq=3.5,
        cap_ends=False,
    )

    # Subtle pancreatic duct joining near Ampulla of Vater (adds authentic anatomical realism!)
    panc_pts = sample_curve([
        (0.44, -0.94, 0.02),
        (0.64, -0.90, 0.05),
        (0.84, -0.84, 0.07),
    ], steps=12)
    add_tube_to_bmesh(bm, panc_pts, [lerp(0.042, 0.048, i / 12) for i in range(13)], ring_steps=14, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Biliary_Tree_Ducts")
    bm.to_mesh(mesh)
    bm.free()

    def duct_vcol(co, nrm, mi):
        if mi == 0:
            v = clamp(0.90 + 0.08 * smoothstep(-0.9, 1.0, co.y), 0.80, 1.0)
            return (v * 0.92, v, v * 0.88)
        elif mi == 1:
            return (0.95, 0.92, 0.78)
        return (0.98, 0.93, 0.84)

    apply_vertex_color_fn(mesh, duct_vcol)
    obj = bpy.data.objects.new("Biliary_Tree_Ducts", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_duct_outer)
    obj.data.materials.append(mat_duct_inner)
    obj.data.materials.append(mat_duct_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Duodenum_Oddi_Window (Descending Duodenum Cutaway + Sphincter of Oddi Papilla)
# =============================================================================

def build_duodenum_oddi_window(mat_duo_outer, mat_duo_mucosa, mat_duo_rim, mat_oddi):
    bm = bmesh.new()

    # Thick-walled sculpted descending C-segment of duodenum with prominent circular Kerckring folds (plicae)
    duo_pts = sample_curve([
        (1.06, -0.30, 0.04),
        (1.14, -0.64, 0.05),
        (1.09, -1.00, 0.05),
        (0.88, -1.28, 0.04),
    ], steps=40)
    duo_local = [p - DUODENUM_ORIGIN for p in duo_pts]
    duo_r = [
        0.33 + 0.026 * math.sin((i / 40) * math.pi) + 0.012 * math.sin((i / 40) * math.tau * 8.0)
        for i in range(41)
    ]
    duo_wt = [0.068] * 41
    add_cutaway_tube_to_bmesh(
        bm,
        duo_local,
        duo_r,
        duo_wt,
        arc_steps=32,
        mat_outer=0,
        mat_inner=1,
        mat_rim=2,
        theta_start=-0.26 * math.pi,
        theta_end=1.12 * math.pi,
        spiral_ridge_amp=0.032,
        spiral_freq=8.0,
        cap_ends=True,
    )

    # Prominent muscular Sphincter of Oddi / Major Duodenal Papilla ring + longitudinal fold
    papilla_center = Vector((0.94, -0.82, 0.11)) - DUODENUM_ORIGIN
    n_u = 28
    n_v = 18
    torus_R = 0.084
    torus_r = 0.038
    rings = []
    for iu in range(n_u):
        u = (iu / n_u) * math.tau
        ring = []
        for iv in range(n_v):
            v = (iv / n_v) * math.tau
            rr = torus_R + torus_r * math.cos(v)
            px = torus_r * math.sin(v) * 1.18
            py = rr * math.cos(u)
            pz = rr * math.sin(u)
            ring.append(bm.verts.new(papilla_center + Vector((px, py, pz))))
        rings.append(ring)
    for iu in range(n_u):
        iun = (iu + 1) % n_u
        for iv in range(n_v):
            ivn = (iv + 1) % n_v
            bm.faces.new((rings[iu][iv], rings[iun][iv], rings[iun][ivn], rings[iu][ivn])).material_index = 3

    # Hooding mucosal fold (plica longitudinalis duodeni) above & below the papilla
    hood_pts = sample_curve([
        papilla_center + Vector((0.02,  0.14, -0.02)),
        papilla_center + Vector((0.05,  0.09,  0.04)),
        papilla_center + Vector((0.04, -0.14, -0.02)),
    ], steps=14)
    add_tube_to_bmesh(bm, hood_pts, [0.022] * 15, ring_steps=10, mat_idx=3)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Duodenum_Oddi_Window")
    bm.to_mesh(mesh)
    bm.free()

    def duo_vcol(co, nrm, mi):
        if mi == 0:
            v = clamp(0.88 + 0.08 * smoothstep(-0.5, 0.5, co.y), 0.78, 1.0)
            return (v, v * 0.90, v * 0.84)
        elif mi == 1:
            fold = 0.07 * math.sin(co.y * 30.0)
            v = clamp(0.92 + fold, 0.80, 1.0)
            return (v, v * 0.88, v * 0.82)
        elif mi == 3:
            return (0.98, 0.86, 0.72)
        return (0.98, 0.93, 0.88)

    apply_vertex_color_fn(mesh, duo_vcol)
    obj = bpy.data.objects.new("Duodenum_Oddi_Window", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = DUODENUM_ORIGIN
    obj.data.materials.append(mat_duo_outer)
    obj.data.materials.append(mat_duo_mucosa)
    obj.data.materials.append(mat_duo_rim)
    obj.data.materials.append(mat_oddi)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6 & 7. Gallstones_Fundus_Cluster & Impacted_Neck_Stone (Faceted Cholesterol Stones)
# =============================================================================

def build_fundus_gallstones(mat_stone_amber, mat_stone_dark):
    bm = bmesh.new()
    # 7 faceted cholesterol stones nestled inside the dependent fundus & lower body cavity
    stone_specs = [
        (Vector((-0.74, -0.74, 0.14)), 0.105, 1.1, 0),
        (Vector((-0.58, -0.66, 0.17)), 0.095, 2.4, 1),
        (Vector((-0.78, -0.56, 0.12)), 0.086, 3.7, 0),
        (Vector((-0.52, -0.49, 0.14)), 0.092, 4.9, 0),
        (Vector((-0.66, -0.44, 0.11)), 0.076, 6.2, 1),
        (Vector((-0.44, -0.34, 0.13)), 0.072, 7.5, 0),
        (Vector((-0.64, -0.78, 0.08)), 0.068, 8.8, 1),
    ]
    for pos, rad, seed, mi in stone_specs:
        add_faceted_stone_to_bmesh(bm, pos - FUNDUS_STONES_ORIGIN, rad, seed=seed, mat_idx=mi, subdiv=3)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Gallstones_Fundus_Cluster")
    bm.to_mesh(mesh)
    bm.free()

    def stone_vcol(co, nrm, mi):
        facet = 0.10 * math.sin(co.x * 28.0 + co.y * 22.0) * math.cos(co.z * 26.0)
        v = clamp(0.92 + facet, 0.78, 1.0)
        return (v, v * 0.90, v * 0.68)

    apply_vertex_color_fn(mesh, stone_vcol)
    obj = bpy.data.objects.new("Gallstones_Fundus_Cluster", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = FUNDUS_STONES_ORIGIN
    obj.data.materials.append(mat_stone_amber)
    obj.data.materials.append(mat_stone_dark)
    smooth_mesh(obj)
    return obj


def build_impacted_neck_stone(mat_stone_amber):
    bm = bmesh.new()
    # Prominent faceted cholesterol stone poised right at Hartmann's pouch / cystic duct neck
    add_faceted_stone_to_bmesh(bm, Vector((0.0, 0.0, 0.0)), 0.092, seed=5.3, mat_idx=0, subdiv=3)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Impacted_Neck_Stone")
    bm.to_mesh(mesh)
    bm.free()

    def neck_stone_vcol(co, nrm, mi):
        facet = 0.11 * math.sin(co.x * 32.0 - co.y * 28.0) * math.cos(co.z * 30.0)
        v = clamp(0.94 + facet, 0.80, 1.0)
        return (v, v * 0.89, v * 0.64)

    apply_vertex_color_fn(mesh, neck_stone_vcol)
    obj = bpy.data.objects.new("Impacted_Neck_Stone", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = NECK_STONE_ORIGIN
    obj.data.materials.append(mat_stone_amber)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Cystic_Vascular_Arcade (Cystic Artery #B84A39 & Vein #3A6B7C, Clean Clearance)
# =============================================================================

def build_cystic_vascular_arcade(mat_artery, mat_vein):
    bm = bmesh.new()

    # Cystic artery coursing cleanly along the SUPERIOR EXTERIOR serosal rim (never crossing the open cutaway!)
    art_main = sample_curve([
        ( 0.42,  0.64,  0.04),
        ( 0.24,  0.52,  0.08),
        (-0.04,  0.42,  0.06),
        (-0.36,  0.22,  0.02),
        (-0.72, -0.06, -0.02),
    ], steps=22)
    add_tube_to_bmesh(bm, art_main, [lerp(0.034, 0.016, i / 22) for i in range(23)], ring_steps=12, mat_idx=0)

    art_branch = sample_curve([
        ( 0.02,  0.44,  0.06),
        (-0.22,  0.34, -0.10),
        (-0.54,  0.14, -0.20),
    ], steps=14)
    add_tube_to_bmesh(bm, art_branch, [lerp(0.022, 0.012, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)

    # Cystic vein draining superiorly alongside Calot's triangle toward liver bed
    vein_main = sample_curve([
        (-0.46, -0.14, -0.26),
        (-0.14,  0.14, -0.24),
        ( 0.16,  0.42, -0.14),
        ( 0.40,  0.66, -0.06),
    ], steps=18)
    add_tube_to_bmesh(bm, vein_main, [lerp(0.016, 0.034, i / 18) for i in range(19)], ring_steps=12, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Cystic_Vascular_Arcade")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Cystic_Vascular_Arcade", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Build, Diagnostics, Export & Headless Preview Renderer
# =============================================================================

def build_gallbladder(output_path: str, preview_front: str | None = None, preview_oblique: str | None = None):
    clear_scene()

    # Style A Anatomical Atlas Palette Materials
    mat_liver_outer = make_material("Liver_Outer", hex_rgb("#93493B"), roughness=0.40, coat=0.28, use_vertex_color=True)
    mat_liver_cut = make_material("Liver_Cut", hex_rgb("#AD5E4D"), roughness=0.48, coat=0.14, use_vertex_color=True)
    mat_capsule = make_material("Liver_Capsule", hex_rgb("#DFD5C3"), roughness=0.46, coat=0.18, use_vertex_color=True)

    mat_gb_serosa = make_material("GB_Serosa", hex_rgb("#2F6652"), roughness=0.36, coat=0.32, use_vertex_color=True)
    mat_gb_mucosa = make_material("GB_Mucosa", hex_rgb("#8AA665"), roughness=0.46, coat=0.18, use_vertex_color=True)
    mat_gb_rim = make_material("GB_Cut_Rim", hex_rgb("#CDBB9E"), roughness=0.42, coat=0.16, use_vertex_color=True)

    mat_bile = make_material(
        "Bile_Fluid",
        hex_rgb("#88A83A"),
        roughness=0.14,
        alpha=0.58,
        emission=hex_rgb("#7A982E"),
        emission_strength=0.18,
        coat=0.48,
    )

    mat_duct_outer = make_material("Biliary_Duct_Outer", hex_rgb("#487C64"), roughness=0.38, coat=0.26, use_vertex_color=True)
    mat_duct_inner = make_material("Biliary_Duct_Inner", hex_rgb("#A6B87A"), roughness=0.44, coat=0.16, use_vertex_color=True)
    mat_duct_rim = make_material("Biliary_Duct_Rim", hex_rgb("#D6C7AE"), roughness=0.42, coat=0.16, use_vertex_color=True)

    mat_duo_outer = make_material("Duodenum_Outer", hex_rgb("#D49678"), roughness=0.44, coat=0.20, use_vertex_color=True)
    mat_duo_mucosa = make_material("Duodenum_Mucosa", hex_rgb("#E3A68A"), roughness=0.48, coat=0.14, use_vertex_color=True)
    mat_duo_rim = make_material("Duodenum_Rim", hex_rgb("#EBD3C2"), roughness=0.44, coat=0.12, use_vertex_color=True)
    mat_oddi = make_material("Sphincter_Oddi", hex_rgb("#C9755A"), roughness=0.38, coat=0.24, use_vertex_color=True)

    mat_stone_amber = make_material("Cholesterol_Stone_Amber", hex_rgb("#D99E36"), roughness=0.32, coat=0.34, use_vertex_color=True)
    mat_stone_dark = make_material("Cholesterol_Stone_Dark", hex_rgb("#B37622"), roughness=0.36, coat=0.28, use_vertex_color=True)

    mat_artery = make_material("Cystic_Artery", hex_rgb("#B84A39"), roughness=0.34, coat=0.28)
    mat_vein = make_material("Cystic_Vein", hex_rgb("#3A6B7C"), roughness=0.36, coat=0.26)

    build_liver_inferior_bed(mat_liver_outer, mat_liver_cut, mat_capsule)
    build_gallbladder_wall_cutaway(mat_gb_serosa, mat_gb_mucosa, mat_gb_rim)
    build_bile_lumen_pool(mat_bile)
    build_biliary_tree_ducts(mat_duct_outer, mat_duct_inner, mat_duct_rim)
    build_duodenum_oddi_window(mat_duo_outer, mat_duo_mucosa, mat_duo_rim, mat_oddi)
    build_fundus_gallstones(mat_stone_amber, mat_stone_dark)
    build_impacted_neck_stone(mat_stone_amber)
    build_cystic_vascular_arcade(mat_artery, mat_vein)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Gallbladder Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Gallbladder BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Gallbladder GLB -> {output_path} ({size_kb:.1f} KB)")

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

    cam_target = Vector((0.02, -0.06, 0.06))
    add_area_light("KeyLight",  ( 4.0,  3.4,  5.6), cam_target, 320.0, 4.0, "#FFF7EC")
    add_area_light("FillLight", (-4.6, -0.6,  4.4), cam_target, 165.0, 5.0, "#E6F1F5")
    add_area_light("RimLight",  ( 0.4,  4.0, -4.8), cam_target, 210.0, 4.2, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 52.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    if preview_front:
        cam_obj.matrix_world = look_at_y_up(Vector((0.06, -0.04, 5.85)), cam_target)
        os.makedirs(os.path.dirname(preview_front), exist_ok=True)
        scene.render.filepath = preview_front
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Gallbladder Front Preview -> {preview_front}")

    if preview_oblique:
        cam_obj.matrix_world = look_at_y_up(Vector((3.25, 0.58, 4.75)), cam_target)
        os.makedirs(os.path.dirname(preview_oblique), exist_ok=True)
        scene.render.filepath = preview_oblique
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Gallbladder Oblique Preview -> {preview_oblique}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "gallbladder.glb")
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
    build_gallbladder(out, preview_front=prev_front, preview_oblique=prev_oblique)
