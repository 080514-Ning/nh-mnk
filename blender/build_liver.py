"""
NH MNK - High-Craft Procedural 3D Hepatic Lobule Cutaway Generator (Blender 5.3 bpy)
Generates a museum-grade Anatomical Atlas .glb for WebGL (Style A: Warm Archival Paper & Organic Tissue).

Coordinate Convention (export_yup=False -> Blender XYZ maps 1:1 to Three.js XYZ):
  - +Y = Up (viewer vertical)
  - +X = Viewer's Right
  - +Z = Anterior (toward camera)
  - Lobule prism tilted forward (+26 deg around X) and slightly turned (+12 deg around Y)
    so the iconic hexagonal top face AND the open front-right 120-deg cutaway wedge face the viewer.

Exact 6 Required Named Meshes (all origin [0, 0, 0]):
  1. Lobule_Hepatocyte_Plates  - Outer Zone 1/2 sculpted hexagonal prism cutaway + radiating cords + cream capsule rim
  2. Portal_Triad_Vessels      - 3 outer corner portal triads (Portal Vein, Hepatic Artery, Bile Duct) + periportal arcades
  3. Sinusoid_Channels         - Radial capillary sinusoids coursing from portal corners across floor/walls/top to central vein
  4. Central_Vein_Column       - Open cutaway central venous column with fenestrated sinusoidal entry pores
  5. Zone3_Centrilobular_Core  - Distinct inner pericentral (Zone 3) hepatocyte ring (clean warm rose-terracotta for necrosis tinting)
  6. Enzyme_GSH_Shield         - Translucent pale pine-emerald antioxidant halo/membrane lining Zone 3 rim
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix


# =============================================================================
# Core Geometry & Orientation Constants
# =============================================================================

TILT_X = math.radians(22.0)
YAW_Y = math.radians(10.0)
LOBULE_MAT = Matrix.Rotation(TILT_X, 4, "X") @ Matrix.Rotation(YAW_Y, 4, "Y")
LOBULE_ROT = LOBULE_MAT.to_3x3()

# Local lobule prism coordinates (prior to LOBULE_MAT)
R_HEX_VERTEX = 1.92        # Outer hexagonal corner circumradius
R_HEX_APOTHEM = R_HEX_VERTEX * math.cos(math.pi / 6.0)  # ~1.6628
R_CV_INNER = 0.205         # Central vein inner lumen radius
R_CV_OUTER = 0.278         # Central vein outer wall radius
R_ZONE3_BASE = 0.740       # Zone 3 pericentral outer boundary radius
ZONE_GAP = 0.010           # Clean anatomical separation groove between Zone 3 and Zone 1/2

Y_BOT = -0.96              # Bottom plane of lobule prism
Y_FLOOR = -0.32            # Stepped cutaway terrace floor plane inside the open 120° wedge
Y_TOP = 0.96               # Top hexagonal surface of lobule prism

# Open front-right 120° wedge in local XZ plane (theta = atan2(lz, lx))
CUT_START = math.radians(30.0)    # Right cutaway face (local front-right corner)
CUT_END = math.radians(150.0)     # Left cutaway face (local front-left corner)

# Three alternating outer hexagonal corners for Portal Triads (all 3 clearly visible!)
TRIAD_ANGLES_DEG = [30.0, 150.0, 270.0]


# =============================================================================
# Math, Color & Organic Relief Utilities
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


def to_world(lx: float, ly: float, lz: float) -> Vector:
    return LOBULE_MAT @ Vector((lx, ly, lz))


def to_world_vec(v: Vector) -> Vector:
    return LOBULE_MAT @ v


def hex_radius(theta: float, scale: float = 1.0, sharpness: float = 20.0) -> float:
    """Smoothly rounded hexagonal radius with corners at 30, 90, 150, 210, 270, 330 deg."""
    ux = math.cos(theta)
    uz = math.sin(theta)
    # 6 outward face normals at 0, 60, 120, 180, 240, 300 deg
    dots = [
        ux * math.cos(k * math.pi / 3.0) + uz * math.sin(k * math.pi / 3.0)
        for k in range(6)
    ]
    m = max(dots)
    s = sum(math.exp(sharpness * (d - m)) for d in dots)
    smax = m + math.log(s) / sharpness
    # Normalize so face midpoint stays near apothem
    norm = 1.0 + math.log(1.0 + 2.0 * math.exp(-0.5 * sharpness)) / sharpness
    r = (R_HEX_APOTHEM * scale) * (norm / max(smax, 1e-5))
    return r


def zone3_boundary_r(theta: float) -> float:
    """Softly scalloped organic radial boundary between Zone 3 and Zone 2."""
    return (
        R_ZONE3_BASE
        + 0.026 * math.cos(6.0 * theta)
        + 0.014 * math.sin(12.0 * theta + 0.4)
    )


def organic_noise(x: float, y: float, z: float, freq: float = 4.0) -> float:
    px, py, pz = x * freq, y * freq, z * freq
    v1 = math.sin(px * 1.17 + py * 0.73 + 0.4) * math.cos(py * 1.31 - pz * 0.83 + 1.0)
    v2 = math.sin(pz * 1.53 + px * 0.89 - 0.7) * math.cos(px * 0.69 + pz * 1.41 + 0.5)
    v3 = math.sin((px - py + pz) * 2.11 + 0.2) * 0.32
    return clamp((v1 + v2 + v3) * 0.45, -1.0, 1.0)


def hepatocyte_cord_relief(r: float, theta: float, y: float, is_horizontal_face: bool = True) -> tuple[float, float]:
    """
    Compute radiating hepatocyte plate cord height + polygonal cellular relief.
    Returns (displacement, crest_01) where crest_01 in [0, 1] drives warm anatomical vertex shading.
    """
    # 24 primary radiating hepatocyte plates with subtle organic meandering
    meander = 0.075 * math.sin(r * 5.2 + 0.4) + 0.042 * math.cos(r * 9.3 - theta * 2.0)
    plate_wave = math.cos(24.0 * (theta + meander * 0.28))
    # Broad plump hepatocyte plate top, narrower recessed sinusoid groove
    plate_shape = smoothstep(-0.78, 0.38, plate_wave)

    # Polygonal cellular lobulation (individual cuboidal hepatocytes along each cord)
    cell_along = 0.5 + 0.5 * math.cos(r * 21.0 + 0.9 * math.sin(24.0 * theta))
    cell_cross = 0.5 + 0.5 * math.cos(48.0 * theta + 1.2 * math.sin(r * 7.0))
    cell_bump = (0.62 * cell_along + 0.38 * cell_cross) * plate_shape

    if is_horizontal_face:
        disp = 0.036 * plate_shape + 0.015 * cell_bump
    else:
        # Vertical cutaway wall: stacked horizontal fenestrated hepatocyte muralium plates
        layer_meander = 0.06 * math.sin(r * 6.5 + 0.3)
        layer_wave = math.cos((y + layer_meander) * 18.5)
        layer_plate = smoothstep(-0.72, 0.40, layer_wave)
        wall_cell = (0.5 + 0.5 * math.cos(r * 20.0 + y * 5.0)) * layer_plate
        disp = 0.026 * layer_plate + 0.012 * wall_cell
        plate_shape = layer_plate
        cell_bump = wall_cell

    crest = clamp(0.72 * plate_shape + 0.28 * cell_bump, 0.0, 1.0)
    return disp, crest


def catmull_rom(points: list[Vector], t_global: float) -> Vector:
    n = len(points)
    if n == 1:
        return points[0].copy()
    if t_global <= 0.0:
        return points[0].copy()
    if t_global >= 1.0:
        return points[-1].copy()
    scaled = t_global * (n - 1)
    i = min(int(scaled), n - 2)
    t = scaled - i
    p0 = points[max(0, i - 1)]
    p1 = points[i]
    p2 = points[i + 1]
    p3 = points[min(n - 1, i + 2)]
    t2 = t * t
    t3 = t2 * t
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * t
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
    )


def sample_curve_frames(points: list[Vector], total_steps: int) -> tuple[list[Vector], list[Vector], list[Vector], list[Vector]]:
    """Parallel-transport frames along a Catmull-Rom curve for twist-free tubular meshes."""
    pts = [catmull_rom(points, i / total_steps) for i in range(total_steps + 1)]
    tans = []
    for i in range(total_steps + 1):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == total_steps:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        tans.append(t.normalized() if t.length > 1e-7 else Vector((0, 1, 0)))

    ref = Vector((0.0, 1.0, 0.0))
    if abs(tans[0].dot(ref)) > 0.92:
        ref = Vector((1.0, 0.0, 0.0))
    n0 = (ref - tans[0] * tans[0].dot(ref)).normalized()
    b0 = tans[0].cross(n0).normalized()

    norms = [n0]
    binorms = [b0]
    for i in range(1, total_steps + 1):
        prev_t = tans[i - 1]
        curr_t = tans[i]
        axis = prev_t.cross(curr_t)
        if axis.length > 1e-7:
            angle = math.acos(clamp(prev_t.dot(curr_t), -1.0, 1.0))
            rot = Matrix.Rotation(angle, 3, axis.normalized())
            n_i = (rot @ norms[-1]).normalized()
        else:
            n_i = norms[-1].copy()
        n_i = (n_i - curr_t * curr_t.dot(n_i)).normalized()
        b_i = curr_t.cross(n_i).normalized()
        norms.append(n_i)
        binorms.append(b_i)
    return pts, tans, norms, binorms


# =============================================================================
# Blender Material & Mesh Helpers
# =============================================================================

def make_material(
    name: str,
    base_color: tuple | None = None,
    roughness: float = 0.46,
    metallic: float = 0.0,
    alpha: float = 1.0,
    coat: float = 0.14,
    coat_roughness: float = 0.30,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    use_vertex_color: bool = True,
):
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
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

        if use_vertex_color:
            vcol = nt.nodes.new("ShaderNodeVertexColor")
            vcol.layer_name = "Col"
            if base_color is not None:
                mix = nt.nodes.new("ShaderNodeMix")
                mix.data_type = "RGBA"
                mix.blend_type = "MULTIPLY"
                mix.inputs["Factor"].default_value = 1.0
                mix.inputs[6].default_value = (*base_color, 1.0)
                nt.links.new(vcol.outputs["Color"], mix.inputs[7])
                nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
            else:
                nt.links.new(vcol.outputs["Color"], bsdf.inputs["Base Color"])
        elif base_color is not None:
            bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)

    if alpha < 0.99 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def finalize_bmesh_object(name: str, bm: bmesh.types.BMesh, materials: list, vert_colors: dict | None = None):
    """Convert bmesh to Blender mesh object at origin (0,0,0), smooth shaded, optional vertex colors."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    if vert_colors is not None:
        ca = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
        default_col = (1.0, 1.0, 1.0)
        for i, lp in enumerate(mesh.loops):
            r, g, b = vert_colors.get(lp.vertex_index, default_col)
            ca.data[i].color = (clamp(r), clamp(g), clamp(b), 1.0)

    for poly in mesh.polygons:
        poly.use_smooth = True
    mesh.validate(verbose=False)

    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, 0.0)
    bpy.context.collection.objects.link(obj)
    return obj


# =============================================================================
# Parametric Beveled Annular Sector Solid Builder (For Hepatocyte Plates & Zone 3)
# =============================================================================

def add_sculpted_sector_solid(
    bm: bmesh.types.BMesh,
    color_layer,
    theta_start: float,
    theta_end: float,
    y_bot: float,
    y_top: float,
    r_in_fn,
    r_out_fn,
    n_theta: int,
    n_rad: int,
    n_y: int,
    bevel_r: float,
    col_outer_wall: tuple,
    col_capsule_rim: tuple,
    col_crest: tuple,
    col_valley: tuple,
    col_cut_rim: tuple,
    col_inner_wall: tuple,
    add_top_relief: bool = True,
    add_outer_capsule_rim: bool = True,
    add_cut_caps: bool = True,
    mat_index: int = 0,
    relief_scale: float = 1.0,
    top_dome: float = 0.0,
):
    """
    Constructs a cleanly closed, smoothly beveled annular sector solid in local lobule space,
    mapped directly into world space via LOBULE_MAT, with real sculpted hepatocyte cord relief
    and rich warm anatomical vertex colors (no dark/muddy artifacts).
    """
    # Build closed cross-section loop in (u_r in [0,1], u_y in [0,1]) around the perimeter
    # Order (CCW in r-y plane so normals point outward):
    #   Bottom (u_r: 0 -> 1, u_y = 0)
    #   Outer wall (u_r = 1, u_y: 0 -> 1)
    #   Top face (u_r: 1 -> 0, u_y = 1)
    #   Inner wall (u_r = 0, u_y: 1 -> 0)
    profile = []  # list of (u_r, u_y, face_tag)

    # Bottom edge
    for j in range(n_rad):
        profile.append((j / n_rad, 0.0, "bot"))
    # Outer wall
    for j in range(n_y):
        profile.append((1.0, j / n_y, "out"))
    # Top face
    for j in range(n_rad):
        profile.append((1.0 - j / n_rad, 1.0, "top"))
    # Inner wall
    for j in range(n_y):
        profile.append((0.0, 1.0 - j / n_y, "in"))

    m_prof = len(profile)
    height = y_top - y_bot
    rings = []  # [i_theta][j_prof] -> (BMVert, rgb)

    def eval_point_and_color(theta: float, u_r: float, u_y: float, tag: str, cap_pull: float = 0.0):
        ri = r_in_fn(theta)
        ro = r_out_fn(theta)
        span_r = max(ro - ri, 0.05)

        r = ri + u_r * span_r
        y = y_bot + u_y * height

        # Soft rounded edge bevels along the 4 (r, y) corners
        d_in = r - ri
        d_out = ro - r
        d_bot = y - y_bot
        d_top = y_top - y
        br = min(bevel_r, 0.28 * span_r, 0.26 * height)

        # Round top-outer, top-inner, bot-outer, bot-inner corners smoothly
        bevel_factor = 0.0
        for dr, dy, s_r, s_y in [
            (d_out, d_top, -1.0, -1.0),
            (d_in, d_top, 1.0, -1.0),
            (d_out, d_bot, -1.0, 1.0),
            (d_in, d_bot, 1.0, 1.0),
        ]:
            if dr < br and dy < br:
                nr = (br - dr) / br
                ny = (br - dy) / br
                dist = math.hypot(nr, ny)
                if dist > 1.0:
                    push = (dist - 1.0) / dist
                    r += s_r * push * br * 0.72
                    y += s_y * push * br * 0.72
                    bevel_factor = max(bevel_factor, clamp(dist - 0.65, 0.0, 1.0))

        # Slight gentle cushion dome on top surface (helpful for Zone 3 pride & organic silhouette)
        if u_y > 0.92 and top_dome != 0.0:
            dome_env = math.sin(clamp(u_r, 0.0, 1.0) * math.pi)
            y += top_dome * dome_env

        # Subtle organic tissue undulation
        lx0 = r * math.cos(theta)
        lz0 = r * math.sin(theta)
        n_org = organic_noise(lx0, y, lz0, freq=3.4)

        # Sculpted hepatocyte cord relief on top face
        disp_y = 0.0
        crest = 0.55
        if add_top_relief and u_y > 0.95:
            # Fade relief cleanly near inner & outer edges so rims stay smooth and beveled
            edge_fade = smoothstep(0.04, 0.14, u_r) * smoothstep(0.96, 0.84, u_r)
            if add_cut_caps:
                t_frac = (theta - theta_start) / max(theta_end - theta_start, 1e-5)
                ang_fade = smoothstep(0.0, 0.05, t_frac) * smoothstep(1.0, 0.95, t_frac)
            else:
                ang_fade = 1.0
            d_rel, crest = hepatocyte_cord_relief(r, theta, y, is_horizontal_face=True)
            disp_y = d_rel * edge_fade * ang_fade * relief_scale
            y += disp_y
        elif tag == "out":
            # Subtle organic parenchymal lobulation on outer capsule
            r += 0.016 * n_org * smoothstep(0.06, 0.22, u_y) * smoothstep(0.94, 0.78, u_y)
        elif tag == "in":
            r += 0.006 * n_org

        # Pull inward slightly on cap bevel rings
        if cap_pull > 0.0:
            # Move slightly toward cross-section center to create a smooth rounded cutaway rim!
            r = lerp(r, ri + 0.5 * span_r, cap_pull * 0.065)
            y = lerp(y, y_bot + 0.5 * height, cap_pull * 0.055)

        wpt = to_world(r * math.cos(theta), y, r * math.sin(theta))

        # Vertex coloring (warm archival anatomical palette, ZERO black stains!)
        if tag == "top":
            rgb = lerp_rgb(col_valley, col_crest, crest)
            # Subtle warm cream capsule bevel along outer edge of top face
            if add_outer_capsule_rim and u_r > 0.87:
                rim_t = smoothstep(0.87, 0.985, u_r)
                rgb = lerp_rgb(rgb, col_capsule_rim, rim_t * 0.92)
            elif u_r < 0.08:
                rgb = lerp_rgb(rgb, col_cut_rim, smoothstep(0.08, 0.0, u_r) * 0.35)
        elif tag == "out":
            # Outer Glisson's capsule: warm terracotta with subtle cream upper/lower capsule rims
            tone = 0.5 + 0.5 * n_org
            rgb = lerp_rgb(col_valley, col_outer_wall, 0.55 + 0.35 * tone)
            if add_outer_capsule_rim:
                cap_band = max(smoothstep(0.86, 0.99, u_y), smoothstep(0.14, 0.01, u_y))
                rgb = lerp_rgb(rgb, col_capsule_rim, cap_band * 0.85)
        elif tag == "in":
            rgb = lerp_rgb(col_valley, col_inner_wall, 0.65 + 0.25 * n_org)
        else:
            # Bottom surface
            rgb = lerp_rgb(col_valley, col_outer_wall, 0.45 + 0.20 * u_r)

        if cap_pull > 0.0:
            rgb = lerp_rgb(rgb, col_cut_rim, clamp(cap_pull * 0.72, 0.0, 0.75))

        return wpt, rgb

    # Build theta rings with extra beveled edge rings at theta_start and theta_end when open
    theta_samples = []  # (theta, cap_pull)
    if add_cut_caps:
        edge_eps = 0.022
        theta_samples.append((theta_start, 0.85))
        theta_samples.append((theta_start + edge_eps * 0.55, 0.35))
        theta_samples.append((theta_start + edge_eps * 1.35, 0.0))
        for i in range(1, n_theta):
            t = i / n_theta
            th = lerp(theta_start + edge_eps * 1.35, theta_end - edge_eps * 1.35, t)
            theta_samples.append((th, 0.0))
        theta_samples.append((theta_end - edge_eps * 1.35, 0.0))
        theta_samples.append((theta_end - edge_eps * 0.55, 0.35))
        theta_samples.append((theta_end, 0.85))
    else:
        for i in range(n_theta):
            th = lerp(theta_start, theta_end, i / n_theta)
            theta_samples.append((th, 0.0))

    for th, pull in theta_samples:
        ring = []
        for u_r, u_y, tag in profile:
            wpt, rgb = eval_point_and_color(th, u_r, u_y, tag, cap_pull=pull)
            v = bm.verts.new(wpt)
            ring.append((v, rgb))
        rings.append(ring)

    # Connect adjacent theta rings
    num_rings = len(rings)
    loop_count = num_rings - 1 if add_cut_caps else num_rings
    for i in range(loop_count):
        r0 = rings[i]
        r1 = rings[(i + 1) % num_rings]
        for j in range(m_prof):
            jn = (j + 1) % m_prof
            v00, c00 = r0[j]
            v01, c01 = r0[jn]
            v11, c11 = r1[jn]
            v10, c10 = r1[j]
            try:
                f = bm.faces.new((v00, v01, v11, v10))
                f.material_index = mat_index
                for lp, col in zip(f.loops, (c00, c01, c11, c10)):
                    lp[color_layer] = (*col, 1.0)
            except ValueError:
                pass

    # Build richly sculpted vertical cutaway end-caps at theta_start and theta_end!
    if add_cut_caps:
        for is_end, (th_cap, ring_cap) in [(False, (theta_start, rings[0])), (True, (theta_end, rings[-1]))]:
            # Re-grid the interior of the vertical cutaway wall (n_rad x n_y) so it has real 3D
            # layered hepatocyte muralium plates & sinusoidal niches!
            # Ring perimeter indices:
            #   bottom: 0 .. n_rad
            #   outer : n_rad .. n_rad + n_y
            #   top   : n_rad + n_y .. 2*n_rad + n_y (u_r decreasing)
            #   inner : 2*n_rad + n_y .. 2*n_rad + 2*n_y - 1 (u_y decreasing)
            grid = [[None] * (n_y + 1) for _ in range(n_rad + 1)]

            # Populate boundary directly from ring_cap vertices (100% watertight!)
            for ir in range(n_rad + 1):
                grid[ir][0] = ring_cap[ir % m_prof]
            for iy in range(1, n_y + 1):
                grid[n_rad][iy] = ring_cap[(n_rad + iy) % m_prof]
            for ir in range(n_rad):
                grid[n_rad - 1 - ir][n_y] = ring_cap[(n_rad + n_y + 1 + ir) % m_prof]
            for iy in range(1, n_y):
                grid[0][n_y - iy] = ring_cap[(2 * n_rad + n_y + iy) % m_prof]

            # Populate interior vertices with real horizontal hepatocyte plate cord relief!
            ri = r_in_fn(th_cap)
            ro = r_out_fn(th_cap)
            span_r = max(ro - ri, 0.05)
            # Outward tangent normal of the cutaway face in local XZ plane
            # At theta_start (30°), solid lies at >30°, so outward normal points toward -theta: (sin(th), 0, -cos(th))
            # At theta_end (150°), solid lies at <150°, so outward normal points toward +theta: (-sin(th), 0, cos(th))
            sign_n = 1.0 if is_end else -1.0
            nx_loc = -math.sin(th_cap) * sign_n
            nz_loc = math.cos(th_cap) * sign_n

            for ir in range(1, n_rad):
                u_r = ir / n_rad
                r = ri + u_r * span_r
                for iy in range(1, n_y):
                    u_y = iy / n_y
                    y = y_bot + u_y * height
                    edge_env = (
                        smoothstep(0.0, 0.14, u_r)
                        * smoothstep(1.0, 0.86, u_r)
                        * smoothstep(0.0, 0.14, u_y)
                        * smoothstep(1.0, 0.86, u_y)
                    )
                    disp, crest = hepatocyte_cord_relief(r, th_cap, y, is_horizontal_face=False)
                    d_out = disp * edge_env * relief_scale
                    lx = r * math.cos(th_cap) + nx_loc * d_out
                    lz = r * math.sin(th_cap) + nz_loc * d_out
                    wpt = to_world(lx, y, lz)

                    rgb = lerp_rgb(col_valley, col_crest, crest)
                    if add_outer_capsule_rim and u_r > 0.86:
                        rgb = lerp_rgb(rgb, col_capsule_rim, smoothstep(0.86, 0.98, u_r) * 0.78)
                    v = bm.verts.new(wpt)
                    grid[ir][iy] = (v, rgb)

            # Create cap faces with consistent outward winding
            for ir in range(n_rad):
                for iy in range(n_y):
                    v00, c00 = grid[ir][iy]
                    v10, c10 = grid[ir + 1][iy]
                    v11, c11 = grid[ir + 1][iy + 1]
                    v01, c01 = grid[ir][iy + 1]
                    verts_quad = (v00, v10, v11, v01) if is_end else (v00, v01, v11, v10)
                    cols_quad = (c00, c10, c11, c01) if is_end else (c00, c01, c11, c10)
                    try:
                        f = bm.faces.new(verts_quad)
                        f.material_index = mat_index
                        for lp, col in zip(f.loops, cols_quad):
                            lp[color_layer] = (*col, 1.0)
                    except ValueError:
                        pass


# =============================================================================
# Tubular Vessel & Sinusoid Builders (Organic, Twist-Free, Open-Mouth Ready)
# =============================================================================

def add_tube_to_bmesh(
    bm: bmesh.types.BMesh,
    color_layer,
    points: list[Vector],
    radii: list[float],
    color_fn,
    n_len: int = 24,
    n_ring: int = 12,
    mat_index: int = 0,
    cap_start: str = "closed",   # "closed", "open_hollow", "none"
    cap_end: str = "closed",
    wall_ratio: float = 0.26,
    lumen_color: tuple | None = None,
    rim_color: tuple | None = None,
    bump_amp: float = 0.0,
    bump_freq: float = 12.0,
):
    """Add a smooth organic tubular vessel (with optional thick-walled open bevel mouth) to bmesh."""
    pts, tans, norms, binorms = sample_curve_frames(points, n_len)

    def eval_radius(t: float) -> float:
        if len(radii) == 1:
            return radii[0]
        scaled = clamp(t, 0.0, 1.0) * (len(radii) - 1)
        i = min(int(scaled), len(radii) - 2)
        f = scaled - i
        return lerp(radii[i], radii[i + 1], f)

    rings = []
    for i in range(n_len + 1):
        t = i / n_len
        r_base = eval_radius(t)
        p = pts[i]
        n = norms[i]
        b = binorms[i]
        c_t = color_fn(t, p)
        ring = []
        for j in range(n_ring):
            ang = 2.0 * math.pi * j / n_ring
            r_j = r_base
            if bump_amp > 0.0:
                r_j += bump_amp * r_base * math.sin(t * bump_freq * math.pi) * math.cos(ang * 2.0 + t * 5.0)
            offset = (n * math.cos(ang) + b * math.sin(ang)) * r_j
            v = bm.verts.new(p + offset)
            ring.append((v, c_t))
        rings.append(ring)

    # Outer skin
    for i in range(n_len):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(n_ring):
            jn = (j + 1) % n_ring
            v00, c00 = r0[j]
            v01, c01 = r0[jn]
            v11, c11 = r1[jn]
            v10, c10 = r1[j]
            try:
                f = bm.faces.new((v00, v10, v11, v01))
                f.material_index = mat_index
                for lp, col in zip(f.loops, (c00, c10, c11, c01)):
                    lp[color_layer] = (*col, 1.0)
            except ValueError:
                pass

    # End caps (closed rounded dome OR anatomical open beveled vessel mouth!)
    for is_end, mode in [(False, cap_start), (True, cap_end)]:
        if mode == "none":
            continue
        idx = n_len if is_end else 0
        p = pts[idx]
        t_dir = tans[idx] if is_end else -tans[idx]
        n = norms[idx]
        b = binorms[idx]
        r_ext = eval_radius(1.0 if is_end else 0.0)
        ring_ext = rings[idx]
        c_ext = color_fn(1.0 if is_end else 0.0, p)

        if mode == "closed":
            v_ctr = bm.verts.new(p + t_dir * (r_ext * 0.42))
            for j in range(n_ring):
                jn = (j + 1) % n_ring
                v0, c0 = ring_ext[j]
                v1, c1 = ring_ext[jn]
                verts = (v0, v1, v_ctr) if is_end else (v1, v0, v_ctr)
                cols = (c0, c1, c_ext) if is_end else (c1, c0, c_ext)
                try:
                    f = bm.faces.new(verts)
                    f.material_index = mat_index
                    for lp, col in zip(f.loops, cols):
                        lp[color_layer] = (*col, 1.0)
                except ValueError:
                    pass
        elif mode == "open_hollow":
            c_rim = rim_color if rim_color is not None else lerp_rgb(c_ext, (0.94, 0.90, 0.84), 0.36)
            c_lum = lumen_color if lumen_color is not None else (c_ext[0] * 0.42, c_ext[1] * 0.42, c_ext[2] * 0.42)
            r_mid = r_ext * (1.0 - wall_ratio * 0.45)
            r_in = r_ext * (1.0 - wall_ratio)

            ring_lip = []
            ring_in = []
            ring_deep = []
            for j in range(n_ring):
                ang = 2.0 * math.pi * j / n_ring
                rad_vec = n * math.cos(ang) + b * math.sin(ang)
                v_lip = bm.verts.new(p + rad_vec * r_mid + t_dir * (r_ext * 0.08))
                v_in = bm.verts.new(p + rad_vec * r_in + t_dir * (r_ext * 0.02))
                v_dp = bm.verts.new(p + rad_vec * (r_in * 0.88) - t_dir * (r_ext * 0.85))
                ring_lip.append((v_lip, c_rim))
                ring_in.append((v_in, c_rim))
                ring_deep.append((v_dp, c_lum))

            v_bottom = bm.verts.new(p - t_dir * (r_ext * 0.95))

            for ra, rb in [(ring_ext, ring_lip), (ring_lip, ring_in), (ring_in, ring_deep)]:
                for j in range(n_ring):
                    jn = (j + 1) % n_ring
                    va0, ca0 = ra[j]
                    va1, ca1 = ra[jn]
                    vb1, cb1 = rb[jn]
                    vb0, cb0 = rb[j]
                    verts = (va0, va1, vb1, vb0) if is_end else (va1, va0, vb0, vb1)
                    cols = (ca0, ca1, cb1, cb0) if is_end else (ca1, ca0, cb0, cb1)
                    try:
                        f = bm.faces.new(verts)
                        f.material_index = mat_index
                        for lp, col in zip(f.loops, cols):
                            lp[color_layer] = (*col, 1.0)
                    except ValueError:
                        pass

            for j in range(n_ring):
                jn = (j + 1) % n_ring
                v0, c0 = ring_deep[j]
                v1, c1 = ring_deep[jn]
                verts = (v0, v1, v_bottom) if is_end else (v1, v0, v_bottom)
                try:
                    f = bm.faces.new(verts)
                    f.material_index = mat_index
                    for lp in f.loops:
                        lp[color_layer] = (*c_lum, 1.0)
                except ValueError:
                    pass


def add_hepatocyte_cord_pebble(bm, color_layer, center_loc: Vector, radial_dir: Vector, size_r: float, size_t: float, size_y: float, col_top: tuple, col_side: tuple):
    """Adds a plump faceted organic polygonal hepatocyte cell cushion along cutaway edges."""
    # Local basis along radial_dir, tangential_dir, +y
    r_vec = Vector((radial_dir.x, 0.0, radial_dir.z)).normalized()
    y_vec = Vector((0.0, 1.0, 0.0))
    t_vec = y_vec.cross(r_vec).normalized()

    # 8-sided rounded polyhedral cell (low poly, smooth shaded)
    n_seg = 8
    layers = [
        (-0.45, 0.72, col_side),
        (0.05, 1.00, col_side),
        (0.45, 0.78, col_top),
    ]
    rings = []
    for y_fac, s_fac, col in layers:
        ring = []
        for k in range(n_seg):
            ang = 2.0 * math.pi * k / n_seg + 0.35
            # Slight polygonal organic variation
            poly_mod = 1.0 + 0.08 * math.cos(3.0 * ang)
            lp = (
                center_loc
                + r_vec * (math.cos(ang) * size_r * s_fac * poly_mod)
                + t_vec * (math.sin(ang) * size_t * s_fac * poly_mod)
                + y_vec * (y_fac * size_y)
            )
            ring.append((bm.verts.new(to_world_vec(lp)), col))
        rings.append(ring)

    v_top = bm.verts.new(to_world_vec(center_loc + y_vec * (0.58 * size_y)))
    v_bot = bm.verts.new(to_world_vec(center_loc - y_vec * (0.55 * size_y)))

    for li in range(len(rings) - 1):
        r0 = rings[li]
        r1 = rings[li + 1]
        for k in range(n_seg):
            kn = (k + 1) % n_seg
            v00, c00 = r0[k]
            v01, c01 = r0[kn]
            v11, c11 = r1[kn]
            v10, c10 = r1[k]
            try:
                f = bm.faces.new((v00, v01, v11, v10))
                for lp, col in zip(f.loops, (c00, c01, c11, c10)):
                    lp[color_layer] = (*col, 1.0)
            except ValueError:
                pass

    for k in range(n_seg):
        kn = (k + 1) % n_seg
        try:
            f = bm.faces.new((rings[-1][k][0], rings[-1][kn][0], v_top))
            for lp in f.loops:
                lp[color_layer] = (*col_top, 1.0)
        except ValueError:
            pass
        try:
            f = bm.faces.new((rings[0][kn][0], rings[0][k][0], v_bot))
            for lp in f.loops:
                lp[color_layer] = (*col_side, 1.0)
        except ValueError:
            pass


# =============================================================================
# 1. Build Lobule_Hepatocyte_Plates (Zone 1 & Zone 2 Outer Hexagonal Cutaway)
# =============================================================================

def build_lobule_hepatocyte_plates(mat_parenchyma):
    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    # Warm archival mahogany-terracotta & cream capsule palette (ZERO dark/muddy black!)
    col_outer = hex_rgb("#B2624E")
    col_capsule_rim = hex_rgb("#E7DACA")
    col_crest = hex_rgb("#C97B63")
    col_valley = hex_rgb("#964D3E")
    col_cut_rim = hex_rgb("#DFC5B0")
    col_inner = hex_rgb("#AE5F4D")

    r_in_fn = lambda th: zone3_boundary_r(th) + ZONE_GAP
    r_out_fn = lambda th: hex_radius(th, scale=1.0)

    # A) Main 240° full-height hexagonal body (theta from 150° around back to 390° = 30°)
    add_sculpted_sector_solid(
        bm=bm,
        color_layer=color_layer,
        theta_start=CUT_END,
        theta_end=CUT_START + 2.0 * math.pi,
        y_bot=Y_BOT,
        y_top=Y_TOP,
        r_in_fn=r_in_fn,
        r_out_fn=r_out_fn,
        n_theta=76,
        n_rad=18,
        n_y=16,
        bevel_r=0.065,
        col_outer_wall=col_outer,
        col_capsule_rim=col_capsule_rim,
        col_crest=col_crest,
        col_valley=col_valley,
        col_cut_rim=col_cut_rim,
        col_inner_wall=col_inner,
        add_top_relief=True,
        add_outer_capsule_rim=True,
        add_cut_caps=True,
        relief_scale=1.0,
    )

    # B) Front-right 120° stepped basal cutaway terrace (theta from 30° to 150°, Y_BOT to Y_FLOOR)
    # Slight angular overlap (0.008 rad) ensures zero hairline gap at the step junction
    add_sculpted_sector_solid(
        bm=bm,
        color_layer=color_layer,
        theta_start=CUT_START - 0.008,
        theta_end=CUT_END + 0.008,
        y_bot=Y_BOT,
        y_top=Y_FLOOR,
        r_in_fn=r_in_fn,
        r_out_fn=r_out_fn,
        n_theta=46,
        n_rad=16,
        n_y=8,
        bevel_r=0.052,
        col_outer_wall=col_outer,
        col_capsule_rim=col_capsule_rim,
        col_crest=col_crest,
        col_valley=col_valley,
        col_cut_rim=col_cut_rim,
        col_inner_wall=col_inner,
        add_top_relief=True,
        add_outer_capsule_rim=True,
        add_cut_caps=True,
        relief_scale=1.15,
    )

    # C) Sculpted interlocking polygonal hepatocyte cord plates lining the open cutaway floor
    #    between radial sinusoids (closely-packed histological brick muralium!)
    col_cell_top = hex_rgb("#D08269")
    col_cell_side = hex_rgb("#A65846")
    # Place cords cleanly centered between adjacent floor sinusoid angles
    floor_sin_degs = [33.0, 45.0, 58.0, 72.0, 88.0, 104.0, 118.0, 132.0, 146.0]
    for ci in range(len(floor_sin_degs) - 1):
        th_deg = 0.5 * (floor_sin_degs[ci] + floor_sin_degs[ci + 1])
        th = math.radians(th_deg)
        r_max = hex_radius(th) - 0.13
        r_min = zone3_boundary_r(th) + 0.08
        n_cells = 6
        step_r = (r_max - r_min) / n_cells
        for k in range(n_cells):
            frac = (k + 0.5) / n_cells
            r = lerp(r_min, r_max, frac)
            th_jit = th + 0.008 * math.sin(k * 2.3 + ci * 1.4)
            center = Vector((r * math.cos(th_jit), Y_FLOOR + 0.018, r * math.sin(th_jit)))
            r_dir = Vector((math.cos(th_jit), 0.0, math.sin(th_jit)))
            # Closely-packed radial brick proportions so cords read as continuous cellular plates
            arc_half = r * math.radians(floor_sin_degs[ci + 1] - floor_sin_degs[ci]) * 0.34
            add_hepatocyte_cord_pebble(
                bm,
                color_layer,
                center_loc=center,
                radial_dir=r_dir,
                size_r=step_r * 0.56,
                size_t=clamp(arc_half, 0.050, 0.108),
                size_y=0.044,
                col_top=col_cell_top,
                col_side=col_cell_side,
            )

    return finalize_bmesh_object("Lobule_Hepatocyte_Plates", bm, [mat_parenchyma])


# =============================================================================
# 2. Build Zone3_Centrilobular_Core (Pericentral Vulnerable Hepatocyte Ring)
# =============================================================================

def build_zone3_centrilobular_core(mat_zone3):
    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    # Clean high-value warm neutral-rose vertex shading (multiplied by mat_zone3 base_color!)
    # Kept clean & bright so Three.js can smoothly tint mat_zone3 from healthy rose-terracotta
    # to toxic ochre-slate during NAPQI centrilobular necrosis without muddy blackening!
    col_crest = (1.00, 0.96, 0.94)
    col_valley = (0.82, 0.72, 0.68)
    col_outer = (0.92, 0.84, 0.80)
    col_rim = (1.00, 0.95, 0.90)
    col_inner = (0.86, 0.76, 0.72)

    r_in_fn = lambda th: R_CV_OUTER + 0.008
    r_out_fn = lambda th: zone3_boundary_r(th)

    # A) Main 240° Zone 3 pericentral collar
    add_sculpted_sector_solid(
        bm=bm,
        color_layer=color_layer,
        theta_start=CUT_END,
        theta_end=CUT_START + 2.0 * math.pi,
        y_bot=Y_BOT + 0.01,
        y_top=Y_TOP + 0.018,   # Subtle anatomical cushion proud of Zone 2
        r_in_fn=r_in_fn,
        r_out_fn=r_out_fn,
        n_theta=56,
        n_rad=10,
        n_y=14,
        bevel_r=0.044,
        col_outer_wall=col_outer,
        col_capsule_rim=col_rim,
        col_crest=col_crest,
        col_valley=col_valley,
        col_cut_rim=col_rim,
        col_inner_wall=col_inner,
        add_top_relief=True,
        add_outer_capsule_rim=False,
        add_cut_caps=True,
        relief_scale=0.88,
        top_dome=0.018,
    )

    # B) Front 120° Zone 3 stepped cutaway floor ring
    add_sculpted_sector_solid(
        bm=bm,
        color_layer=color_layer,
        theta_start=CUT_START - 0.010,
        theta_end=CUT_END + 0.010,
        y_bot=Y_BOT + 0.01,
        y_top=Y_FLOOR + 0.012,
        r_in_fn=r_in_fn,
        r_out_fn=r_out_fn,
        n_theta=36,
        n_rad=9,
        n_y=7,
        bevel_r=0.036,
        col_outer_wall=col_outer,
        col_capsule_rim=col_rim,
        col_crest=col_crest,
        col_valley=col_valley,
        col_cut_rim=col_rim,
        col_inner_wall=col_inner,
        add_top_relief=True,
        add_outer_capsule_rim=False,
        add_cut_caps=True,
        relief_scale=0.95,
        top_dome=0.010,
    )

    # C) Plump pericentral hepatocyte cushions right around the Central Vein floor collar
    for ci in range(6):
        th_deg = 42.0 + ci * (96.0 / 5.0)
        th = math.radians(th_deg)
        for r_cell in (0.42, 0.61):
            center = Vector((r_cell * math.cos(th), Y_FLOOR + 0.030, r_cell * math.sin(th)))
            r_dir = Vector((math.cos(th), 0.0, math.sin(th)))
            add_hepatocyte_cord_pebble(
                bm,
                color_layer,
                center_loc=center,
                radial_dir=r_dir,
                size_r=0.072,
                size_t=0.056,
                size_y=0.048,
                col_top=col_crest,
                col_side=col_outer,
            )

    return finalize_bmesh_object("Zone3_Centrilobular_Core", bm, [mat_zone3])


# =============================================================================
# 3. Build Central_Vein_Column (Open Cutaway Venous Channel + Sinusoidal Pores)
# =============================================================================

def build_central_vein_column(mat_vein):
    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    # Calm luminous venous slate-teal palette (#3A6B7C base, bright endothelial rim, rich teal pores — ZERO muddy black!)
    col_outer = hex_rgb("#3D7082")
    col_inner = hex_rgb("#3A6D7F")
    col_rim = hex_rgb("#79ABBA")
    col_pore_deep = hex_rgb("#214757")
    col_pore_collar = hex_rgb("#6EA3B4")

    # A) Upper open cutaway venous column (theta from 148° around back to 392° = 32°, Y_FLOOR-0.05 to Y_TOP+0.09)
    y_cv_top = Y_TOP + 0.09
    y_cv_mid = Y_FLOOR - 0.04
    y_cv_bot = Y_BOT - 0.24

    cv_arc_start = math.radians(146.0)
    cv_arc_end = math.radians(394.0)  # 248 deg intact back/side venous wall, 112 deg open front window!

    n_th = 48
    n_y = 26

    # Define fenestrated sinusoidal entry pores on the concave inner endothelial wall!
    pores = []
    for row_i, py in enumerate([
        Y_FLOOR + 0.10,
        Y_FLOOR + 0.30,
        Y_FLOOR + 0.50,
        Y_FLOOR + 0.72,
        Y_FLOOR + 0.94,
        Y_FLOOR + 1.14,
    ]):
        n_row_pores = 5 if row_i % 2 == 0 else 4
        for pi in range(n_row_pores):
            frac = (pi + 0.5) / n_row_pores
            pth = lerp(cv_arc_start + 0.26, cv_arc_end - 0.26, frac)
            pores.append((pth, py, 0.044))

    # Build thick-walled cutaway cylinder profile around cross-section:
    # outer arc -> right cut lip -> inner arc (with fenestrated pores!) -> left cut lip
    def build_cv_ring(y: float, is_top_lip: bool = False):
        ring = []
        # Slight organic flare right at the top endothelial mouth
        flare = 0.022 * smoothstep(y_cv_top - 0.14, y_cv_top, y)
        r_out = R_CV_OUTER + flare
        r_in = R_CV_INNER + flare * 0.8

        # 1. Outer arc (cv_arc_start -> cv_arc_end)
        for i in range(n_th + 1):
            th = lerp(cv_arc_start, cv_arc_end, i / n_th)
            wpt = to_world(r_out * math.cos(th), y, r_out * math.sin(th))
            col = col_rim if is_top_lip else col_outer
            ring.append((bm.verts.new(wpt), col))

        # 2. Right rounded cut lip (at cv_arc_end)
        r_mid = 0.5 * (r_out + r_in)
        th_e = cv_arc_end + 0.032
        ring.append((bm.verts.new(to_world(r_mid * math.cos(th_e), y, r_mid * math.sin(th_e))), col_rim))

        # 3. Inner concave endothelial arc (cv_arc_end -> cv_arc_start) with fenestrated pores!
        for i in range(n_th + 1):
            th = lerp(cv_arc_end, cv_arc_start, i / n_th)
            # Check proximity to sinusoidal entry pores
            r_eff = r_in
            col = col_rim if is_top_lip else col_inner
            if not is_top_lip:
                for pth, py, prad in pores:
                    d_arc = (th - pth) * r_in
                    d_y = y - py
                    dist = math.hypot(d_arc, d_y)
                    if dist < prad * 1.45:
                        if dist < prad:
                            # Recessed sinusoidal ostium pore pushing outward into wall
                            depth = math.cos((dist / prad) * (math.pi * 0.5))
                            r_eff = max(r_eff, r_in + 0.048 * depth)
                            col = lerp_rgb(col, col_pore_deep, clamp(depth * 1.15, 0.0, 1.0))
                        else:
                            # Subtle raised endothelial collar ring around pore
                            collar = math.sin(((dist - prad) / (0.45 * prad)) * math.pi)
                            r_eff -= 0.008 * collar
                            col = lerp_rgb(col, col_pore_collar, 0.55 * collar)
            wpt = to_world(r_eff * math.cos(th), y, r_eff * math.sin(th))
            ring.append((bm.verts.new(wpt), col))

        # 4. Left rounded cut lip (at cv_arc_start)
        th_s = cv_arc_start - 0.032
        ring.append((bm.verts.new(to_world(r_mid * math.cos(th_s), y, r_mid * math.sin(th_s))), col_rim))
        return ring

    cv_rings = []
    for iy in range(n_y + 1):
        y = lerp(y_cv_mid, y_cv_top, iy / n_y)
        cv_rings.append(build_cv_ring(y, is_top_lip=(iy == n_y)))

    # Add a rounded top bevel ring slightly inward/upward to cap the top edge cleanly
    top_cap_ring = []
    y_cap = y_cv_top + 0.022
    r_cap = 0.5 * (R_CV_OUTER + R_CV_INNER) + 0.020
    # Match exact vertex count of cv_rings
    m_cv = len(cv_rings[0])
    for k in range(m_cv):
        v_prev = cv_rings[-1][k][0].co
        # Pull gently toward mid-radius ring
        # Easier: connect outer arc to inner arc directly across the top lip!
        pass

    # Stitch vertical cutaway wall rings
    for iy in range(n_y):
        r0 = cv_rings[iy]
        r1 = cv_rings[iy + 1]
        for j in range(m_cv):
            jn = (j + 1) % m_cv
            v00, c00 = r0[j]
            v01, c01 = r0[jn]
            v11, c11 = r1[jn]
            v10, c10 = r1[j]
            try:
                f = bm.faces.new((v00, v01, v11, v10))
                for lp, col in zip(f.loops, (c00, c01, c11, c10)):
                    lp[color_layer] = (*col, 1.0)
            except ValueError:
                pass

    # Cap top & bottom of the C-shaped cutaway wall cleanly (outer i <-> inner n_th - i)
    for is_top, ring in [(True, cv_rings[-1]), (False, cv_rings[0])]:
        # Outer indices: 0..n_th, Right lip: n_th+1, Inner indices: n_th+2..2*n_th+2 (reversed), Left lip: 2*n_th+3
        for i in range(n_th):
            vo0 = ring[i][0]
            vo1 = ring[i + 1][0]
            vi1 = ring[2 * n_th + 2 - (i + 1)][0]
            vi0 = ring[2 * n_th + 2 - i][0]
            verts = (vo0, vo1, vi1, vi0) if is_top else (vo1, vo0, vi0, vi1)
            try:
                f = bm.faces.new(verts)
                for lp in f.loops:
                    lp[color_layer] = (*col_rim, 1.0)
            except ValueError:
                pass
        # Cap tiny triangles at right & left cut lips
        for tri in [
            (ring[n_th][0], ring[n_th + 1][0], ring[n_th + 2][0]),
            (ring[0][0], ring[2 * n_th + 2][0], ring[2 * n_th + 3][0]),
        ]:
            verts = tri if is_top else (tri[0], tri[2], tri[1])
            try:
                f = bm.faces.new(verts)
                for lp in f.loops:
                    lp[color_layer] = (*col_rim, 1.0)
            except ValueError:
                pass

    # B) Lower full-360° Central Vein trunk descending from Y_FLOOR through base into Sublobular Vein
    trunk_pts = [
        to_world(0.0, y_cv_mid + 0.04, 0.0),
        to_world(0.0, Y_BOT + 0.15, 0.0),
        to_world(-0.04, Y_BOT - 0.14, -0.02),
        to_world(-0.18, y_cv_bot, -0.06),
    ]
    add_tube_to_bmesh(
        bm=bm,
        color_layer=color_layer,
        points=trunk_pts,
        radii=[R_CV_OUTER, R_CV_OUTER * 1.02, R_CV_OUTER * 1.08, R_CV_OUTER * 1.18],
        color_fn=lambda t, p: lerp_rgb(col_outer, col_inner, 0.25 * t),
        n_len=16,
        n_ring=22,
        cap_start="open_hollow",
        cap_end="open_hollow",
        wall_ratio=0.28,
        lumen_color=col_pore_deep,
        rim_color=col_rim,
    )

    return finalize_bmesh_object("Central_Vein_Column", bm, [mat_vein])


# =============================================================================
# 4. Build Portal_Triad_Vessels (3 Outer Corner Triads + Distributing Arcades)
# =============================================================================

def build_portal_triad_vessels(mat_portal_vein, mat_hepatic_artery, mat_bile_duct):
    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    # Palette from assignment:
    # Portal Vein: #3A6B7C (slate-teal)
    # Hepatic Artery: #B84A39 (cinnabar)
    # Bile Duct: #B8922E (olive-gold)
    col_pv = hex_rgb("#3A6B7C")
    col_pv_rim = hex_rgb("#73A4B3")
    col_pv_lum = hex_rgb("#1A3A47")

    col_ha = hex_rgb("#B84A39")
    col_ha_rim = hex_rgb("#DE8B7A")
    col_ha_lum = hex_rgb("#6B2218")

    col_bd = hex_rgb("#B8922E")
    col_bd_rim = hex_rgb("#E2C675")
    col_bd_lum = hex_rgb("#634B12")

    # Helper to create an organic vertical triad vessel spline around a corner angle
    def build_corner_triad(corner_deg: float):
        th = math.radians(corner_deg)
        r_corner = hex_radius(th)
        r_dir = Vector((math.cos(th), 0.0, math.sin(th)))
        t_dir = Vector((-math.sin(th), 0.0, math.cos(th)))

        # Center of triad bundle sits right outside the rounded hexagonal corner
        base_r = r_corner + 0.16

        # 1) Portal Vein (largest, nestled closest to corner apex)
        pv_pts = []
        for k in range(6):
            frac = k / 5.0
            ly = lerp(Y_BOT - 0.22, Y_TOP + 0.20, frac)
            out_curve = 0.08 * ((frac - 0.5) * 2.0) ** 2
            s_wiggle = 0.022 * math.sin(frac * math.pi * 1.5)
            lp = r_dir * (base_r + out_curve) + t_dir * (-0.06 + s_wiggle) + Vector((0.0, ly, 0.0))
            pv_pts.append(to_world_vec(lp))

        add_tube_to_bmesh(
            bm, color_layer, pv_pts,
            radii=[0.140, 0.130, 0.126, 0.126, 0.128, 0.134],
            color_fn=lambda t, p: lerp_rgb(col_pv, col_pv_rim, 0.12 * math.sin(t * math.pi)),
            n_len=24, n_ring=16, mat_index=0,
            cap_start="open_hollow", cap_end="open_hollow",
            wall_ratio=0.25, lumen_color=col_pv_lum, rim_color=col_pv_rim,
        )

        # 2) Hepatic Artery (slender muscular cinnabar vessel, gently spiralling on the inner-clockwise side)
        ha_pts = []
        for k in range(6):
            frac = k / 5.0
            ly = lerp(Y_BOT - 0.18, Y_TOP + 0.25, frac)
            out_curve = 0.09 * ((frac - 0.5) * 2.0) ** 2
            spiral = 0.045 * math.sin(frac * math.pi * 2.2)
            lp = r_dir * (base_r + 0.06 + out_curve) + t_dir * (0.14 + spiral) + Vector((0.0, ly, 0.0))
            ha_pts.append(to_world_vec(lp))

        add_tube_to_bmesh(
            bm, color_layer, ha_pts,
            radii=[0.072, 0.068, 0.065, 0.065, 0.066, 0.068],
            color_fn=lambda t, p: lerp_rgb(col_ha, col_ha_rim, 0.14 * math.sin(t * math.pi)),
            n_len=24, n_ring=14, mat_index=1,
            cap_start="open_hollow", cap_end="open_hollow",
            wall_ratio=0.32, lumen_color=col_ha_lum, rim_color=col_ha_rim,
        )

        # 3) Bile Duct (olive-gold beaded epithelial duct on the opposite side of the Portal Vein)
        bd_pts = []
        for k in range(6):
            frac = k / 5.0
            ly = lerp(Y_BOT - 0.16, Y_TOP + 0.22, frac)
            out_curve = 0.09 * ((frac - 0.5) * 2.0) ** 2
            spiral = -0.042 * math.cos(frac * math.pi * 2.0)
            lp = r_dir * (base_r + 0.10 + out_curve) + t_dir * (-0.20 + spiral) + Vector((0.0, ly, 0.0))
            bd_pts.append(to_world_vec(lp))

        add_tube_to_bmesh(
            bm, color_layer, bd_pts,
            radii=[0.066, 0.062, 0.060, 0.060, 0.062, 0.064],
            color_fn=lambda t, p: lerp_rgb(col_bd, col_bd_rim, 0.15 * math.sin(t * math.pi)),
            n_len=24, n_ring=12, mat_index=2,
            cap_start="open_hollow", cap_end="open_hollow",
            wall_ratio=0.30, lumen_color=col_bd_lum, rim_color=col_bd_rim,
            bump_amp=0.08, bump_freq=14.0,
        )

        # 4) Periportal Distributing Branches wrapping smoothly around adjacent hexagonal edges
        #    (feeds the sinusoid inlets around the lobule perimeter!)
        for dir_sign in (-1.0, 1.0):
            # Distributing portal venule along the upper-mid rim (avoiding crossing open cutaway air!)
            ang_target = th + dir_sign * math.radians(26.0)
            # Check if branch enters open cutaway wedge (30..150 deg); if so, run it along Y_FLOOR rim!
            mid_ang = (th + ang_target) * 0.5
            mid_deg = math.degrees(mid_ang) % 360.0
            in_wedge = 30.0 < mid_deg < 150.0
            branch_y = (Y_FLOOR - 0.04) if in_wedge else (Y_TOP - 0.14)

            arc_pv = []
            arc_ha = []
            arc_bd = []
            for s in range(5):
                f = s / 4.0
                a = lerp(th, ang_target, f)
                ra = hex_radius(a) + lerp(0.14, 0.04, f)
                arc_pv.append(to_world(ra * math.cos(a), branch_y, ra * math.sin(a)))
                arc_ha.append(to_world((ra + 0.06) * math.cos(a), branch_y + 0.075, (ra + 0.06) * math.sin(a)))
                arc_bd.append(to_world((ra + 0.05) * math.cos(a), branch_y - 0.075, (ra + 0.05) * math.sin(a)))

            add_tube_to_bmesh(
                bm, color_layer, arc_pv, [0.064, 0.052, 0.042, 0.032, 0.022],
                lambda t, p: col_pv, n_len=12, n_ring=10, mat_index=0,
                cap_start="closed", cap_end="closed",
            )
            add_tube_to_bmesh(
                bm, color_layer, arc_ha, [0.036, 0.030, 0.024, 0.018, 0.014],
                lambda t, p: col_ha, n_len=12, n_ring=8, mat_index=1,
                cap_start="closed", cap_end="closed",
            )
            add_tube_to_bmesh(
                bm, color_layer, arc_bd, [0.034, 0.028, 0.022, 0.018, 0.014],
                lambda t, p: col_bd, n_len=12, n_ring=8, mat_index=2,
                cap_start="closed", cap_end="closed",
                bump_amp=0.06, bump_freq=10.0,
            )

    for ang_deg in TRIAD_ANGLES_DEG:
        build_corner_triad(ang_deg)

    return finalize_bmesh_object(
        "Portal_Triad_Vessels",
        bm,
        [mat_portal_vein, mat_hepatic_artery, mat_bile_duct],
    )


# =============================================================================
# 5. Build Sinusoid_Channels (Radial Capillary Plexus -> Central Vein)
# =============================================================================

def build_sinusoid_channels(mat_sinusoid):
    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    # Oxygenation gradient from outer Portal Triad (Zone 1) -> Midzonal (Zone 2) -> Central Vein (Zone 3):
    # Warm mixed oxygenated plum-cinnabar -> violet-plum -> calm venous slate-teal!
    col_zone1 = hex_rgb("#A64C4A")
    col_zone2 = hex_rgb("#7A5368")
    col_zone3 = hex_rgb("#426E80")

    def sinusoid_color(t: float, _p: Vector) -> tuple:
        if t < 0.5:
            return lerp_rgb(col_zone1, col_zone2, t * 2.0)
        return lerp_rgb(col_zone2, col_zone3, (t - 0.5) * 2.0)

    # A) Hero Cutaway Floor Radial Sinusoids (9 organic meandering radial channels across 30°..150°!)
    floor_angles_deg = [33.0, 45.0, 58.0, 72.0, 88.0, 104.0, 118.0, 132.0, 146.0]
    floor_splines_local = []

    for idx, deg in enumerate(floor_angles_deg):
        th0 = math.radians(deg)
        r_start = hex_radius(th0) + (0.04 if idx in (0, len(floor_angles_deg) - 1) else -0.05)
        r_end = R_CV_INNER + 0.035

        pts_loc = []
        pts_world = []
        n_ctrl = 7
        phase = idx * 1.37
        for k in range(n_ctrl):
            frac = k / (n_ctrl - 1)
            r = lerp(r_start, r_end, frac)
            # Gentle organic sinusoidal meander between hepatocyte cords (dies off cleanly at endpoints)
            wiggle = 0.042 * math.sin(frac * math.pi * 2.3 + phase) * math.sin(frac * math.pi)
            th = th0 + wiggle
            # Hug cleanly on top of cutaway floor terrace, dipping slightly into Zone 3 / Central Vein ostium
            y_lift = 0.026 + 0.012 * smoothstep(0.55, 0.85, frac) - 0.018 * smoothstep(0.86, 1.0, frac)
            lp = Vector((r * math.cos(th), Y_FLOOR + y_lift, r * math.sin(th)))
            pts_loc.append(lp)
            pts_world.append(to_world_vec(lp))

        floor_splines_local.append(pts_loc)
        add_tube_to_bmesh(
            bm, color_layer, pts_world,
            radii=[0.036, 0.032, 0.029, 0.028, 0.028, 0.030, 0.034],
            color_fn=sinusoid_color,
            n_len=20, n_ring=10,
            cap_start="closed", cap_end="closed",
            bump_amp=0.05, bump_freq=10.0,
        )

    # Transverse anastomotic cross-bridges linking adjacent floor sinusoids (authentic liver sinusoid network!)
    for idx in range(len(floor_splines_local) - 1):
        s_a = floor_splines_local[idx]
        s_b = floor_splines_local[idx + 1]
        bridge_k = 2 if (idx % 2 == 0) else 4
        p_a = s_a[bridge_k]
        p_b = s_b[bridge_k]
        p_mid = 0.5 * (p_a + p_b) + Vector((0.0, 0.014, 0.0))
        add_tube_to_bmesh(
            bm, color_layer,
            [to_world_vec(p_a), to_world_vec(p_mid), to_world_vec(p_b)],
            radii=[0.020, 0.017, 0.020],
            color_fn=lambda t, p, bk=bridge_k: sinusoid_color(bk / 6.0, p),
            n_len=8, n_ring=8,
            cap_start="closed", cap_end="closed",
        )

    # B) Top Hexagonal Surface Radial Sinusoids (12 delicate channels nestled inside the top plate grooves)
    for idx in range(12):
        deg = lerp(160.0, 380.0, idx / 11.0)
        th0 = math.radians(deg)
        r_start = hex_radius(th0) - 0.12
        r_end = R_CV_INNER + 0.04
        pts_world = []
        for k in range(6):
            frac = k / 5.0
            r = lerp(r_start, r_end, frac)
            wiggle = 0.032 * math.sin(frac * math.pi * 2.0 + idx * 1.1) * math.sin(frac * math.pi)
            th = th0 + wiggle
            y_surf = Y_TOP + 0.022 + 0.016 * smoothstep(0.60, 0.88, frac)
            pts_world.append(to_world(r * math.cos(th), y_surf, r * math.sin(th)))

        add_tube_to_bmesh(
            bm, color_layer, pts_world,
            radii=[0.026, 0.024, 0.023, 0.022, 0.023, 0.026],
            color_fn=sinusoid_color,
            n_len=18, n_ring=8,
            cap_start="closed", cap_end="closed",
        )

    # C) Exposed Cutaway Wall Horizontal Sinusoids (4 vertical tiers on BOTH 30° and 150° cutaway faces!)
    #    Open cutaway wedge lies in (30°..150°), so:
    #      - At 30°, outward into open wedge is +theta: (-sin(th), +cos(th)) -> sign_n = +1.0!
    #      - At 150°, outward into open wedge is -theta: (+sin(th), -cos(th)) -> sign_n = -1.0!
    for th_deg, sign_n in [(30.0, 1.0), (150.0, -1.0)]:
        th = math.radians(th_deg)
        nx_loc = -math.sin(th) * sign_n
        nz_loc = math.cos(th) * sign_n
        r_start = hex_radius(th) + 0.09
        r_end = R_CV_INNER + 0.03

        for ti, y_lvl in enumerate([Y_FLOOR + 0.22, Y_FLOOR + 0.50, Y_FLOOR + 0.78, Y_FLOOR + 1.06]):
            pts_world = []
            for k in range(7):
                frac = k / 6.0
                r = lerp(r_start, r_end, frac)
                y_wiggle = 0.030 * math.sin(frac * math.pi * 2.4 + ti * 1.5) * math.sin(frac * math.pi)
                # Course visibly right along the open cutaway wall surface into the Central Vein ostia!
                wall_off = 0.036 * math.sin(clamp(frac * 1.08, 0.0, 1.0) * math.pi * 0.90) + 0.016
                lx = r * math.cos(th) + nx_loc * wall_off
                lz = r * math.sin(th) + nz_loc * wall_off
                pts_world.append(to_world(lx, y_lvl + y_wiggle, lz))

            add_tube_to_bmesh(
                bm, color_layer, pts_world,
                radii=[0.032, 0.027, 0.025, 0.024, 0.024, 0.026, 0.028],
                color_fn=sinusoid_color,
                n_len=18, n_ring=8,
                cap_start="closed", cap_end="closed",
            )

    return finalize_bmesh_object("Sinusoid_Channels", bm, [mat_sinusoid])


# =============================================================================
# 6. Build Enzyme_GSH_Shield (Translucent Pale Pine-Emerald Antioxidant Halo)
# =============================================================================

def build_enzyme_gsh_shield(mat_gsh):
    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    # Clean luminous pale pine-emerald tint (multiplied cleanly with mat_gsh base_color)
    col_bright = (1.0, 1.0, 1.0)
    col_soft = (0.88, 0.98, 0.92)

    # A) Gossamer translucent pericentral membrane shroud hovering smoothly over the Zone 3 rim
    #    1) Top 240° pericentral halo cap (cleanly clears Zone 3 hepatocyte ridges -> zero poke-through!)
    n_th_top = 48
    n_rad_top = 8
    top_grid = []
    for i in range(n_th_top + 1):
        th = lerp(CUT_END - 0.02, CUT_START + 2.0 * math.pi + 0.02, i / n_th_top)
        ri = R_CV_OUTER + 0.016
        ro = zone3_boundary_r(th) + 0.044
        row = []
        for j in range(n_rad_top + 1):
            u = j / n_rad_top
            r = lerp(ri, ro, u)
            # Clean arched translucent antioxidant membrane clearing all hepatocyte crests
            arch = 0.056 * math.sin(u * math.pi)
            y = Y_TOP + 0.078 + arch
            row.append(bm.verts.new(to_world(r * math.cos(th), y, r * math.sin(th))))
        top_grid.append(row)

    for i in range(n_th_top):
        for j in range(n_rad_top):
            try:
                f = bm.faces.new((
                    top_grid[i][j],
                    top_grid[i + 1][j],
                    top_grid[i + 1][j + 1],
                    top_grid[i][j + 1],
                ))
                for lp in f.loops:
                    lp[color_layer] = (*col_soft, 1.0)
            except ValueError:
                pass

    #    2) Open cutaway floor 120° pericentral antioxidant halo blanket (cleanly clears Zone 3 floor cushions!)
    n_th_fl = 32
    fl_grid = []
    for i in range(n_th_fl + 1):
        th = lerp(CUT_START - 0.02, CUT_END + 0.02, i / n_th_fl)
        ri = R_CV_OUTER + 0.016
        ro = zone3_boundary_r(th) + 0.044
        row = []
        for j in range(n_rad_top + 1):
            u = j / n_rad_top
            r = lerp(ri, ro, u)
            arch = 0.052 * math.sin(u * math.pi)
            y = Y_FLOOR + 0.092 + arch
            row.append(bm.verts.new(to_world(r * math.cos(th), y, r * math.sin(th))))
        fl_grid.append(row)

    for i in range(n_th_fl):
        for j in range(n_rad_top):
            try:
                f = bm.faces.new((
                    fl_grid[i][j],
                    fl_grid[i + 1][j],
                    fl_grid[i + 1][j + 1],
                    fl_grid[i][j + 1],
                ))
                for lp in f.loops:
                    lp[color_layer] = (*col_soft, 1.0)
            except ValueError:
                pass

    #    3) Translucent vertical cutaway curtain wrapping the front of Zone 3 on BOTH cutaway walls!
    #       (sign_n: +1.0 at 30°, -1.0 at 150° -> faces cleanly OUTWARD into the open 120° cutaway!)
    for th_deg, sign_n in [(30.0, 1.0), (150.0, -1.0)]:
        th = math.radians(th_deg)
        nx_loc = -math.sin(th) * sign_n
        nz_loc = math.cos(th) * sign_n
        ri = R_CV_OUTER + 0.018
        ro = zone3_boundary_r(th) + 0.040

        wall_grid = []
        for ir in range(6):
            u_r = ir / 5.0
            r = lerp(ri, ro, u_r)
            col_verts = []
            for iy in range(10):
                u_y = iy / 9.0
                y = lerp(Y_FLOOR + 0.088, Y_TOP + 0.078, u_y)
                bulge = 0.055 + 0.022 * math.sin(u_r * math.pi) * math.sin(u_y * math.pi)
                lx = r * math.cos(th) + nx_loc * bulge
                lz = r * math.sin(th) + nz_loc * bulge
                col_verts.append(bm.verts.new(to_world(lx, y, lz)))
            wall_grid.append(col_verts)

        for ir in range(5):
            for iy in range(9):
                v00 = wall_grid[ir][iy]
                v10 = wall_grid[ir + 1][iy]
                v11 = wall_grid[ir + 1][iy + 1]
                v01 = wall_grid[ir][iy + 1]
                verts = (v00, v10, v11, v01) if sign_n > 0 else (v00, v01, v11, v10)
                try:
                    f = bm.faces.new(verts)
                    for lp in f.loops:
                        lp[color_layer] = (*col_soft, 1.0)
                except ValueError:
                    pass

    # B) Delicate luminous antioxidant halo rings framing the Zone 3 perimeter rim
    #    1) Top 240° rim ring
    top_rim_pts = [
        to_world(
            (zone3_boundary_r(th) + 0.042) * math.cos(th),
            Y_TOP + 0.080,
            (zone3_boundary_r(th) + 0.042) * math.sin(th),
        )
        for th in [lerp(CUT_END, CUT_START + 2.0 * math.pi, k / 40.0) for k in range(41)]
    ]
    add_tube_to_bmesh(
        bm, color_layer, top_rim_pts, [0.022],
        lambda t, p: col_bright, n_len=40, n_ring=10,
        cap_start="closed", cap_end="closed",
    )

    #    2) Floor 120° rim ring
    floor_rim_pts = [
        to_world(
            (zone3_boundary_r(th) + 0.042) * math.cos(th),
            Y_FLOOR + 0.094,
            (zone3_boundary_r(th) + 0.042) * math.sin(th),
        )
        for th in [lerp(CUT_START, CUT_END, k / 24.0) for k in range(25)]
    ]
    add_tube_to_bmesh(
        bm, color_layer, floor_rim_pts, [0.022],
        lambda t, p: col_bright, n_len=24, n_ring=10,
        cap_start="closed", cap_end="closed",
    )

    #    3) Two vertical cutaway edge pillars joining top halo ring to floor halo ring (on open side!)
    for th_deg, sign_n in [(30.0, 1.0), (150.0, -1.0)]:
        th = math.radians(th_deg)
        r = zone3_boundary_r(th) + 0.042
        nx_loc = -math.sin(th) * sign_n
        nz_loc = math.cos(th) * sign_n
        pillar_pts = [
            to_world(r * math.cos(th) + nx_loc * 0.052, lerp(Y_FLOOR + 0.094, Y_TOP + 0.080, k / 6.0), r * math.sin(th) + nz_loc * 0.052)
            for k in range(7)
        ]
        add_tube_to_bmesh(
            bm, color_layer, pillar_pts, [0.020],
            lambda t, p: col_bright, n_len=14, n_ring=8,
            cap_start="closed", cap_end="closed",
        )

    return finalize_bmesh_object("Enzyme_GSH_Shield", bm, [mat_gsh])


# =============================================================================
# Diagnostics, Anchor / Spline Reporting & Studio Preview Renderer
# =============================================================================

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
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 36
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 960
    scene.render.resolution_y = 840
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

    add_area_light("KeyLight", (4.5, 4.8, 6.5), (0.0, 0.0, 0.0), 430.0, 4.4, "#FFF7EC")
    add_area_light("FillLight", (-5.2, -0.8, 5.4), (0.0, 0.0, 0.0), 210.0, 5.6, "#E8F1F4")
    add_area_light("RimLight", (0.2, 5.0, -5.6), (0.0, 0.0, 0.0), 240.0, 4.2, "#FCE8D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.0

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)

    # Render 1: Primary Front Anatomical Atlas view (+Y strictly UP)
    cam_obj.matrix_world = look_at_y_up(Vector((0.25, 0.65, 8.1)), Vector((0.0, -0.05, 0.0)))
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Front Preview -> {preview_path}")

    # Render 2: Oblique 3/4 view showing cutaway floor + Zone 3 + Portal Triads
    base, ext = os.path.splitext(preview_path)
    angle_path = f"{base}_angle{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((3.2, 1.85, 7.1)), Vector((0.0, -0.05, 0.0)))
    scene.render.filepath = angle_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered 3/4 Preview -> {angle_path}")


def print_atlas_coordinates():
    """Print exact world-space callout anchors & radial portal-to-central sinusoid splines."""
    def fmt(v: Vector) -> str:
        return f"[{v.x:.2f}, {v.y:.2f}, {v.z:.2f}]"

    # Callout anchors positioned cleanly on visible surfaces without overlap
    a_portal = to_world(
        (hex_radius(math.radians(150.0)) + 0.24) * math.cos(math.radians(150.0)),
        Y_TOP - 0.05,
        (hex_radius(math.radians(150.0)) + 0.24) * math.sin(math.radians(150.0)),
    )
    a_sinusoid = to_world(
        1.28 * math.cos(math.radians(78.0)),
        Y_FLOOR + 0.08,
        1.28 * math.sin(math.radians(78.0)),
    )
    a_hepato = to_world(
        1.42 * math.cos(math.radians(340.0)),
        Y_TOP + 0.08,
        1.42 * math.sin(math.radians(340.0)),
    )
    a_central = to_world(0.0, Y_FLOOR + 0.68, 0.08)
    a_zone3 = to_world(
        0.54 * math.cos(math.radians(122.0)),
        Y_FLOOR + 0.14,
        0.54 * math.sin(math.radians(122.0)),
    )
    a_gsh = to_world(
        0.78 * math.cos(math.radians(215.0)),
        Y_TOP + 0.12,
        0.78 * math.sin(math.radians(215.0)),
    )

    print("\n[NH MNK] LIVER CALLOUT ANCHORS (Three.js XYZ):")
    print(f"  portalTriad : {fmt(a_portal)}")
    print(f"  sinusoid    : {fmt(a_sinusoid)}")
    print(f"  hepatocytes : {fmt(a_hepato)}")
    print(f"  centralVein : {fmt(a_central)}")
    print(f"  zone3       : {fmt(a_zone3)}")
    print(f"  gshShield   : {fmt(a_gsh)}")

    # 3 primary radial portal-to-central blood/toxin particle splines
    print("\n[NH MNK] RADIAL PORTAL->CENTRAL PARTICLE SPLINES (Three.js XYZ):")
    spline_defs = [
        ("floorRight_45deg", 45.0, Y_FLOOR + 0.05),
        ("floorCenter_88deg", 88.0, Y_FLOOR + 0.05),
        ("floorLeft_132deg", 132.0, Y_FLOOR + 0.05),
        ("wallRight_30deg", 30.0, Y_FLOOR + 0.56),
        ("wallLeft_150deg", 150.0, Y_FLOOR + 0.56),
    ]
    for sname, deg, y_lvl in spline_defs:
        th = math.radians(deg)
        r0 = hex_radius(th) + 0.02
        pts = []
        for frac in (0.0, 0.35, 0.70, 1.0):
            r = lerp(r0, 0.14, frac)
            pts.append(fmt(to_world(r * math.cos(th), y_lvl, r * math.sin(th))))
        print(f"  {sname:18s}: [{', '.join(pts)}]")


def build_liver(output_path: str, preview_path: str | None = None):
    clear_scene()

    # Materials (Museum-Grade Style A Anatomical Atlas Palette)
    mat_parenchyma = make_material(
        "Mat_Hepatocyte_Plates",
        base_color=None,  # Full rich warm palette baked in vertex colors
        roughness=0.46,
        coat=0.14,
        coat_roughness=0.32,
        use_vertex_color=True,
    )
    mat_zone3 = make_material(
        "Mat_Zone3_Centrilobular",
        base_color=hex_rgb("#CF7B66"),  # Clean warm rose-terracotta base for smooth Three.js necrosis tinting!
        roughness=0.44,
        coat=0.16,
        coat_roughness=0.28,
        use_vertex_color=True,
    )
    mat_central_vein = make_material(
        "Mat_Central_Vein",
        base_color=None,
        roughness=0.36,
        coat=0.26,
        coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_portal_vein = make_material(
        "Mat_Portal_Vein",
        base_color=None,
        roughness=0.38,
        coat=0.24,
        coat_roughness=0.24,
        use_vertex_color=True,
    )
    mat_hepatic_artery = make_material(
        "Mat_Hepatic_Artery",
        base_color=None,
        roughness=0.36,
        coat=0.26,
        coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_bile_duct = make_material(
        "Mat_Bile_Duct",
        base_color=None,
        roughness=0.42,
        coat=0.20,
        coat_roughness=0.26,
        use_vertex_color=True,
    )
    mat_sinusoid = make_material(
        "Mat_Sinusoid_Channels",
        base_color=None,
        roughness=0.34,
        coat=0.28,
        coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_gsh = make_material(
        "Mat_Enzyme_GSH_Shield",
        base_color=hex_rgb("#52B38B"),
        roughness=0.20,
        alpha=0.30,
        coat=0.38,
        coat_roughness=0.16,
        emission=hex_rgb("#5EC99B"),
        emission_strength=0.20,
        use_vertex_color=True,
    )

    # Build exact 6 required named meshes (all origin [0, 0, 0])
    build_lobule_hepatocyte_plates(mat_parenchyma)
    build_portal_triad_vessels(mat_portal_vein, mat_hepatic_artery, mat_bile_duct)
    build_sinusoid_channels(mat_sinusoid)
    build_central_vein_column(mat_central_vein)
    build_zone3_centrilobular_core(mat_zone3)
    build_enzyme_gsh_shield(mat_gsh)

    # Diagnostics & Bounding Box
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    total_verts = 0
    total_polys = 0
    print("\n[NH MNK] Hepatic Lobule Mesh Summary:")
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            total_verts += len(obj.data.vertices)
            total_polys += len(obj.data.polygons)
            for corner in obj.bound_box:
                wc = obj.matrix_world @ Vector(corner)
                min_v.x = min(min_v.x, wc.x)
                min_v.y = min(min_v.y, wc.y)
                min_v.z = min(min_v.z, wc.z)
                max_v.x = max(max_v.x, wc.x)
                max_v.y = max(max_v.y, wc.y)
                max_v.z = max(max_v.z, wc.z)
            print(
                f"  Mesh: {obj.name:28s} | verts={len(obj.data.vertices):5d} | "
                f"polys={len(obj.data.polygons):5d} | origin=({obj.location.x:.2f},{obj.location.y:.2f},{obj.location.z:.2f})"
            )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Total: {total_verts} verts, {total_polys} polys | "
        f"BBox min=({min_v.x:.2f},{min_v.y:.2f},{min_v.z:.2f}) max=({max_v.x:.2f},{max_v.y:.2f},{max_v.z:.2f}) | "
        f"dims=({dims.x:.2f} W x {dims.y:.2f} H x {dims.z:.2f} D) | center=({center.x:.2f},{center.y:.2f},{center.z:.2f})"
    )

    print_atlas_coordinates()

    # Export clean GLB (export_yup=False -> Blender XYZ = Three.js XYZ)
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
    print(f"\n[NH MNK] Exported Liver GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_preview(preview_path)


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "liver.glb")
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
    build_liver(out, preview_path=preview)
