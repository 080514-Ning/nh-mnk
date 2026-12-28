"""
NH MNK - High-Craft Anatomical Atlas 3D Skin Microcirculation & Thermoregulation Generator (Blender 5.3 bpy)
Generates a museum-grade Style A Anatomical Atlas cutaway histology block (.glb) for WebGL.

Anatomical Orientation (export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Epidermis surface, sculpted sweat pore & emerging hair shaft)
  - -Y = Inferior (Subcutaneous adipose lobules / hypodermis)
  - +Z = Anterior (Refined beveled histological cutaway face toward camera)
  - -X = Left zone (Cutaway hair follicle bulb, root sheath, hair shaft, sebaceous gland & arrector pili)
  -  0 = Center zone (Undulating subpapillary vascular plexus & 5 organic dermal papillary capillary loops)
  - +X = Right zone (Tightly coiled eccrine sweat gland glomerulus, sinuous duct & visible spiral pore)

Exact 6 Exported Meshes:
  1. Epidermis_Layer        (origin (0, 0, 0))
  2. Dermis_Layer           (origin (0, 0, 0))
  3. Subcutaneous_Fat       (origin (0, 0, 0))
  4. Dermal_Capillary_Loops (origin centered on mid-dermal vascular plexus)
  5. Sweat_Gland_Coil       (origin (0, 0, 0))
  6. Arrector_Pili_Hair     (origin centered at hair follicle bulb root for piloerection tilt)
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix


# =============================================================================
# Color, Math & Organic Procedural Noise Helpers
# =============================================================================

def srgb_to_linear_channel(c: float) -> float:
    c = max(0.0, min(1.0, c))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear(hex_str: str) -> tuple[float, float, float]:
    h = hex_str.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (
        srgb_to_linear_channel(r),
        srgb_to_linear_channel(g),
        srgb_to_linear_channel(b),
    )


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def lerp_rgb(
    a: tuple[float, float, float],
    b: tuple[float, float, float],
    t: float,
) -> tuple[float, float, float]:
    t = max(0.0, min(1.0, t))
    return (
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    )


def scale_rgb(c: tuple[float, float, float], s: float) -> tuple[float, float, float]:
    return (
        max(0.0, min(1.0, c[0] * s)),
        max(0.0, min(1.0, c[1] * s)),
        max(0.0, min(1.0, c[2] * s)),
    )


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def organic_noise(p: Vector, freq: float = 1.0) -> float:
    x = p.x * freq
    y = p.y * freq
    z = p.z * freq
    v1 = math.sin(x * 1.73 + math.cos(y * 1.91 + z * 1.37))
    v2 = math.cos(y * 2.29 - math.sin(z * 2.11 + x * 1.53))
    v3 = math.sin(z * 2.83 + math.cos(x * 2.67 - y * 1.81))
    return v1 * 0.45 + v2 * 0.35 + v3 * 0.20


def organic_fbm(p: Vector, base_freq: float = 3.5) -> float:
    return (
        0.58 * organic_noise(p, base_freq)
        + 0.28 * organic_noise(p, base_freq * 2.13)
        + 0.14 * organic_noise(p, base_freq * 4.31)
    )


def hash_01(i: int, j: int, k: int = 0) -> float:
    n = math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453123
    return n - math.floor(n)


# =============================================================================
# Scene & Material Utilities
# =============================================================================

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_vertex_color_material(
    name: str,
    roughness: float = 0.56,
    metallic: float = 0.0,
    alpha: float = 1.0,
    coat: float = 0.08,
    coat_roughness: float = 0.34,
    specular: float = 0.36,
    emission: tuple[float, float, float] | None = None,
    emission_strength: float = 0.0,
    use_vertex_color: bool = True,
    fallback_base_color: tuple[float, float, float] = (1.0, 1.0, 1.0),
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
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = specular

        if use_vertex_color:
            vcol_node = nt.nodes.new(type="ShaderNodeVertexColor")
            vcol_node.layer_name = "Color"
            vcol_node.location = (-320, 260)
            nt.links.new(vcol_node.outputs["Color"], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = (*fallback_base_color, 1.0)

        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength

    if alpha < 0.99 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def apply_vertex_colors(mesh, vert_colors: list[tuple[float, float, float]]):
    while len(mesh.color_attributes) > 0:
        mesh.color_attributes.remove(mesh.color_attributes[0])
    cattr = mesh.color_attributes.new(name="Color", type="BYTE_COLOR", domain="POINT")
    n = min(len(cattr.data), len(vert_colors))
    for i in range(n):
        c = vert_colors[i]
        cattr.data[i].color = (c[0], c[1], c[2], 1.0)


def smooth_mesh(obj):
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        for poly in mesh.polygons:
            poly.use_smooth = True


def set_origin_preserve_world(obj, new_origin: Vector):
    """Shifts object's local origin to new_origin while keeping all vertices fixed in world space."""
    mesh = obj.data
    for v in mesh.vertices:
        v.co -= new_origin
    mesh.update()
    obj.location = new_origin.copy()


# =============================================================================
# Shared Anatomical Coordinates & Stratification Field
# =============================================================================

BLOCK_HX = 2.24        # Total block width ~ 4.56
BLOCK_Z_BACK = -1.06   # Posterior tissue face
EPI_Z_FRONT = 0.86     # Epidermis front cutaway plane
DERM_Z_FRONT = 0.62    # Recessed dermal cutaway plane -> vessels, sweat gland & follicle stand out cleanly!
FAT_Z_FRONT = 0.78     # Hypodermis bed front (clustered golden fat lobules project to ~0.94)
FAT_Y_BOT = -1.60      # Bottom of subcutaneous tissue block

# 5 dermal papillae / capillary loop X centers in central stage
LOOP_XS = [-0.60, -0.26, 0.08, 0.42, 0.74]

# Hero sweat gland & epidermal sweat pore (right zone, positioned cleanly near cutaway so spiral duct is visible!)
SWEAT_COIL_CENTER = Vector((1.34, -0.34, 0.74))
PORE_POS_XZ = (1.30, 0.76)

# Hero hair follicle bulb root & epidermal exit (left zone)
HAIR_BULB_ROOT = Vector((-1.46, -0.54, 0.68))
HAIR_EXIT_XZ = (-1.12, 0.72)

# Mid-dermal vascular plexus pivot (origin for Dermal_Capillary_Loops)
PLEXUS_ORIGIN = Vector((0.06, 0.14, 0.74))

# Secondary cosmetic micro-pores on the upper epidermal surface
MICRO_PORES_XZ = [
    (-1.66, -0.14),
    (-0.56, -0.36),
    (0.18, -0.06),
    (0.76, -0.42),
    (1.74, -0.02),
    (-0.14, 0.30),
    (0.62, 0.34),
]


def rounded_rect_xz(u: float, v: float, hx: float, z_min: float, z_max: float, corner_r: float) -> tuple[float, float]:
    zc = 0.5 * (z_min + z_max)
    hz = 0.5 * (z_max - z_min)
    x = u * hx
    z = v * hz

    ix = max(0.0, hx - corner_r)
    iz = max(0.0, hz - corner_r)
    dx = max(0.0, abs(x) - ix)
    dz = max(0.0, abs(z) - iz)
    d = math.hypot(dx, dz)
    if d > 1e-6 and corner_r > 1e-5 and dx > 0.0 and dz > 0.0:
        ang = math.atan2(dz, dx)
        sq_r = corner_r / max(math.cos(ang), math.sin(ang))
        frac = min(1.0, d / max(1e-5, sq_r))
        rad = frac * corner_r
        x = math.copysign(ix + rad * math.cos(ang), x)
        z = math.copysign(iz + rad * math.sin(ang), z)

    return x, zc + z


def epidermis_top_y(x: float, z: float) -> float:
    """Gently undulating epidermal surface with subtle skin furrows, sweat pore funnel & hair ostium."""
    broad = 1.24 + 0.032 * math.cos(x * 0.62) + 0.020 * math.cos((z + 0.10) * 1.15)
    # Fine natural rhomboidal skin micro-furrows (sulci cutis)
    furrow1 = 0.0085 * math.sin(x * 5.8 + z * 4.0 + 0.35 * math.sin(x * 2.2))
    furrow2 = 0.0065 * math.sin(x * 4.4 - z * 5.4 + 0.30 * math.cos(z * 2.5))
    micro = 0.0055 * organic_noise(Vector((x, 1.2, z)), 3.0)

    # Sculpted eccrine sweat pore funnel at PORE_POS_XZ
    dp = math.hypot(x - PORE_POS_XZ[0], z - PORE_POS_XZ[1])
    pore_dip = -0.115 * math.exp(-(dp / 0.095) ** 2) + 0.015 * math.exp(-((dp - 0.13) / 0.055) ** 2)

    # Sculpted hair follicle ostium (infundibulum dimple) at HAIR_EXIT_XZ
    dh = math.hypot((x - HAIR_EXIT_XZ[0]) * 0.92, (z - HAIR_EXIT_XZ[1]) * 1.05)
    hair_dip = -0.105 * math.exp(-(dh / 0.115) ** 2) + 0.014 * math.exp(-((dh - 0.155) / 0.065) ** 2)

    # Subtle secondary cosmetic micro-pores across top surface
    sec_dip = 0.0
    for px, pz in MICRO_PORES_XZ:
        d = math.hypot(x - px, z - pz)
        sec_dip -= 0.034 * math.exp(-(d / 0.075) ** 2)

    return broad + furrow1 + furrow2 + micro + pore_dip + hair_dip + sec_dip


def epidermal_dermal_y(x: float, z: float) -> float:
    """
    Soft, organically rounded scalloped dermal-epidermal junction (rounded rete ridges &
    plump dermal papillae arches — ZERO spiky sawtooth corners!).
    """
    base = 0.86 + 0.016 * math.cos(x * 0.68)

    # Smooth broad undulating papillae across the block
    wave = (
        0.040 * math.cos((x - 0.08) * (2.0 * math.pi / 0.34)) * (0.76 + 0.24 * math.cos((z - 0.68) * 3.5))
        + 0.016 * math.sin(x * 3.8 + z * 3.2)
    )

    # Softly rounded hero dermal papilla arches centered over our 5 capillary loops
    front_env = smoothstep(0.18, 0.66, z)
    hero_papillae = 0.0
    for idx, lx in enumerate(LOOP_XS):
        # Slightly varied natural heights
        h_var = [0.068, 0.082, 0.088, 0.080, 0.066][idx]
        d = math.hypot((x - lx) / 0.135, (z - 0.72) / 0.34)
        hero_papillae += h_var * math.exp(-(d * d))

    # Soft rounded rete pegs dipping gently between loops
    rete_dips = 0.0
    for k in range(len(LOOP_XS) - 1):
        mx = 0.5 * (LOOP_XS[k] + LOOP_XS[k + 1])
        d = math.hypot((x - mx) / 0.115, (z - 0.72) / 0.32)
        rete_dips -= 0.048 * math.exp(-(d * d))

    return base + wave * 0.55 + front_env * (hero_papillae + rete_dips)


def epidermis_front_z_relief(x: float, y: float) -> float:
    """
    Sculpts two delicate anatomical cutaway notches on the front edge of the epidermis:
      1) Right at the sweat pore (x=1.30): gentle U-shaped vertical window revealing the
         spiraling intraepidermal sweat duct (acrosyringium) ascending right into the pore!
      2) Right at the hair exit (x=-1.12): subtle follicular ostium bevel revealing the
         hair shaft emerging smoothly from the infundibulum!
    """
    z_base = EPI_Z_FRONT

    # Sweat duct cutaway window: gently recedes the epidermal face by -0.14 around x=1.30
    d_pore = abs(x - PORE_POS_XZ[0])
    pore_notch = -0.145 * math.exp(-((d_pore / 0.115) ** 2))

    # Hair shaft exit bevel window: gently recedes by -0.145 around x=-1.12
    d_hair = abs(x - HAIR_EXIT_XZ[0])
    hair_notch = -0.155 * math.exp(-((d_hair / 0.125) ** 2))

    # Subtle organic undulation along the stratified cutaway edge
    und = 0.008 * math.sin(x * 3.8 + 0.5)

    return z_base + pore_notch + hair_notch + und


def dermis_fat_y(x: float, z: float) -> float:
    """Shared gently undulating reticular dermis <-> subcutaneous hypodermis interface."""
    base = -0.60 + 0.052 * math.sin(x * 1.45 + 0.4) * math.cos(z * 1.55)
    lob = 0.032 * math.cos(x * 3.4 - z * 2.6) + 0.020 * organic_noise(Vector((x, -0.60, z)), 2.2)
    return base + lob


def dermis_front_z_relief(x: float, y: float) -> float:
    """
    Sculpted histological micro-relief on the recessed dermal cutaway front face:
    soft woven collagen contours + gentle concave pockets cradling the sweat gland coil,
    hair follicle, and subpapillary plexus!
    """
    z_base = DERM_Z_FRONT
    # Delicate woven dermal collagen bundle relief
    collagen = 0.013 * math.sin(x * 5.2 + y * 4.8 + 0.55 * math.sin(y * 3.4))
    collagen += 0.009 * math.cos(x * 3.9 - y * 6.0)
    collagen += 0.007 * organic_noise(Vector((x, y, z_base)), 3.2)

    # Concave dissected nest behind sweat gland glomerulus
    d_sg = math.hypot((x - SWEAT_COIL_CENTER.x) / 0.38, (y - SWEAT_COIL_CENTER.y) / 0.34)
    sg_pocket = -0.080 * math.exp(-(d_sg * d_sg))

    # Soft oblique follicular cradle behind hair follicle
    t_h = max(0.0, min(1.0, (y - HAIR_BULB_ROOT.y) / (1.22 - HAIR_BULB_ROOT.y)))
    hx_line = lerp(HAIR_BULB_ROOT.x, HAIR_EXIT_XZ[0], t_h)
    d_hair = abs(x - hx_line)
    hair_trough = -0.058 * math.exp(-((d_hair / 0.16) ** 2)) * smoothstep(-0.68, -0.32, y)

    # Subtle horizontal vascular shelf indentation
    d_plex = math.hypot((x - 0.06) / 1.15, (y - (-0.12)) / 0.25)
    plex_pocket = -0.022 * math.exp(-(d_plex * d_plex))

    return z_base + collagen + sg_pocket + hair_trough + plex_pocket


# =============================================================================
# Generic Sculpted Rounded Stratified Slab Builder (Watertight & Beveled!)
# =============================================================================

def build_stratified_slab_bmesh(
    nx: int,
    nz: int,
    ny_side: int,
    hx: float,
    z_min: float,
    z_max: float,
    corner_r: float,
    y_top_fn,
    y_bot_fn,
    front_z_offset_fn,
    bevel_top: float,
    bevel_bot: float,
    color_fn,
) -> tuple[bmesh.types.BMesh, list[tuple[float, float, float]]]:
    bm = bmesh.new()
    vert_colors: list[tuple[float, float, float]] = []

    def eval_xz(u: float, v: float) -> tuple[float, float]:
        return rounded_rect_xz(u, v, hx, z_min, z_max, corner_r)

    perim_uv: list[tuple[float, float]] = []
    for ix in range(nx):
        perim_uv.append((-1.0 + 2.0 * (ix / nx), 1.0))
    for iz in range(nz):
        perim_uv.append((1.0, 1.0 - 2.0 * (iz / nz)))
    for ix in range(nx):
        perim_uv.append((1.0 - 2.0 * (ix / nx), -1.0))
    for iz in range(nz):
        perim_uv.append((-1.0, -1.0 + 2.0 * (iz / nz)))

    n_perim = len(perim_uv)

    def map_point_on_slab(x: float, z: float, s_y: float, is_front_weight: float, inset_frac: float) -> Vector:
        yt = y_top_fn(x, z)
        yb = y_bot_fn(x, z)
        y = yb + s_y * (yt - yb)
        z_adj = z
        if front_z_offset_fn is not None and is_front_weight > 0.0:
            z_adj = z + is_front_weight * (front_z_offset_fn(x, y) - z_max)
        if inset_frac > 0.0:
            cz_in = 0.5 * (z_min + z_max)
            dx = x
            dz = z_adj - cz_in
            d_len = math.hypot(dx, dz)
            if d_len > 1e-5:
                x -= (dx / d_len) * inset_frac
                z_adj -= (dz / d_len) * inset_frac
        return Vector((x, y, z_adj))

    top_grid: list[list] = []
    bot_grid: list[list] = []

    for ix in range(nx + 1):
        u = -1.0 + 2.0 * (ix / nx)
        row_t = []
        row_b = []
        for iz in range(nz + 1):
            v = -1.0 + 2.0 * (iz / nz)
            x, z = eval_xz(u, v)
            is_front = smoothstep(0.60, 1.0, v)

            edge_dist = min(1.0 - abs(u), 1.0 - abs(v))
            edge_blend = 1.0 - smoothstep(0.0, 0.08, edge_dist)

            pt_t = map_point_on_slab(x, z, 1.0, is_front, bevel_top * edge_blend)
            pt_b = map_point_on_slab(x, z, 0.0, is_front, bevel_bot * edge_blend)

            vt = bm.verts.new(pt_t)
            vb = bm.verts.new(pt_b)
            row_t.append(vt)
            row_b.append(vb)
            vert_colors.append(color_fn(pt_t, "top", 1.0, is_front))
            vert_colors.append(color_fn(pt_b, "bottom", 0.0, is_front))
        top_grid.append(row_t)
        bot_grid.append(row_b)

    for ix in range(nx):
        for iz in range(nz):
            bm.faces.new((
                top_grid[ix][iz],
                top_grid[ix][iz + 1],
                top_grid[ix + 1][iz + 1],
                top_grid[ix + 1][iz],
            ))
            bm.faces.new((
                bot_grid[ix][iz],
                bot_grid[ix + 1][iz],
                bot_grid[ix + 1][iz + 1],
                bot_grid[ix][iz + 1],
            ))

    def grid_ring(grid):
        ring = []
        for ix in range(nx):
            ring.append(grid[ix][nz])
        for iz in range(nz):
            ring.append(grid[nx][nz - iz])
        for ix in range(nx):
            ring.append(grid[nx - ix][0])
        for iz in range(nz):
            ring.append(grid[0][iz])
        return ring

    top_ring = grid_ring(top_grid)
    bot_ring = grid_ring(bot_grid)

    side_rings: list[list] = [bot_ring]
    for k in range(1, ny_side):
        s_y = k / ny_side
        inset = 0.0
        if s_y < 0.16 and bevel_bot > 0.0:
            t_b = s_y / 0.16
            inset = bevel_bot * (1.0 - math.sin(t_b * math.pi * 0.5))
        elif s_y > 0.84 and bevel_top > 0.0:
            t_t = (1.0 - s_y) / 0.16
            inset = bevel_top * (1.0 - math.sin(t_t * math.pi * 0.5))

        ring = []
        for (u, v) in perim_uv:
            x, z = eval_xz(u, v)
            is_front = smoothstep(0.60, 1.0, v)
            pt = map_point_on_slab(x, z, s_y, is_front, inset)
            ring.append(bm.verts.new(pt))
            zone = "front" if v > 0.85 else ("side" if abs(u) > 0.85 else "back")
            vert_colors.append(color_fn(pt, zone, s_y, is_front))
        side_rings.append(ring)
    side_rings.append(top_ring)

    for k in range(len(side_rings) - 1):
        rA = side_rings[k]
        rB = side_rings[k + 1]
        for j in range(n_perim):
            jn = (j + 1) % n_perim
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm, vert_colors


# =============================================================================
# 1. Epidermis_Layer (Stratified Soft Peach-Sandstone + Pores + Rete Ridges)
# =============================================================================

def build_epidermis_layer(mat):
    col_surf_hi = hex_to_linear("#F1D8C0")     # Sunlit warm peach-sandstone skin surface
    col_surf_mid = hex_to_linear("#DFB898")    # Museum soft peach-sandstone
    col_surf_furrow = hex_to_linear("#C49678") # Soft skin furrow & pore shading
    col_corneum = hex_to_linear("#EDD2B6")     # Stratum corneum crisp translucent-ochre top band
    col_spinosum = hex_to_linear("#D79C81")    # Living stratum spinosum warm terracotta-peach
    col_basale = hex_to_linear("#B36F5C")      # Stratum basale undulating dermal junction line
    col_side = hex_to_linear("#D2A88B")

    def color_fn(pt: Vector, zone: str, s_y: float, is_front: float):
        n_mottle = 1.0 + 0.036 * organic_fbm(pt, 4.4)
        if zone == "top":
            dp = math.hypot(pt.x - PORE_POS_XZ[0], pt.z - PORE_POS_XZ[1])
            dh = math.hypot(pt.x - HAIR_EXIT_XZ[0], pt.z - HAIR_EXIT_XZ[1])
            pore_shd = 0.56 * math.exp(-(dp / 0.095) ** 2) + 0.44 * math.exp(-(dh / 0.115) ** 2)
            furrow_t = 0.5 + 0.5 * math.sin(pt.x * 5.8 + pt.z * 4.0)
            lit = smoothstep(1.16, 1.30, pt.y)
            c = lerp_rgb(col_surf_mid, col_surf_hi, lit * 0.78)
            c = lerp_rgb(c, col_surf_furrow, (1.0 - furrow_t) * 0.22 + pore_shd * 0.58)
            return scale_rgb(c, n_mottle)
        elif zone == "bottom":
            return scale_rgb(col_basale, n_mottle)
        else:
            # Distinct, museum-grade histological stratification on cutaway cross-section!
            if s_y > 0.74:
                t = smoothstep(0.74, 0.90, s_y)
                c = lerp_rgb(col_spinosum, col_corneum, t)
            elif s_y > 0.18:
                t = (s_y - 0.18) / 0.56
                c = lerp_rgb(lerp_rgb(col_basale, col_spinosum, 0.55), col_spinosum, t)
            else:
                t = s_y / 0.18
                c = lerp_rgb(col_basale, col_spinosum, t * 0.55)
            # Subtle warm shadow inside the cutaway pore & hair channels
            if zone == "front":
                d_p = abs(pt.x - PORE_POS_XZ[0])
                d_h = abs(pt.x - HAIR_EXIT_XZ[0])
                notch_shd = 0.28 * math.exp(-((d_p / 0.11) ** 2)) + 0.26 * math.exp(-((d_h / 0.12) ** 2))
                c = lerp_rgb(c, col_basale, min(0.45, notch_shd))
            else:
                c = lerp_rgb(c, col_side, 0.24)
            return scale_rgb(c, n_mottle)

    bm, vc = build_stratified_slab_bmesh(
        nx=84,
        nz=36,
        ny_side=14,
        hx=BLOCK_HX,
        z_min=BLOCK_Z_BACK,
        z_max=EPI_Z_FRONT,
        corner_r=0.22,
        y_top_fn=epidermis_top_y,
        y_bot_fn=epidermal_dermal_y,
        front_z_offset_fn=epidermis_front_z_relief,
        bevel_top=0.045,
        bevel_bot=0.018,
        color_fn=color_fn,
    )

    mesh = bpy.data.meshes.new("Epidermis_Layer")
    bm.to_mesh(mesh)
    bm.free()
    apply_vertex_colors(mesh, vc)

    obj = bpy.data.objects.new("Epidermis_Layer", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Dermis_Layer (Recessed Cutaway Rose-Peach Papillary & Reticular Dermis)
# =============================================================================

def build_dermis_layer(mat):
    col_papillary_hi = hex_to_linear("#EAB09F")   # Luminous warm rose-peach papillary dermis
    col_reticular_mid = hex_to_linear("#D48A7A")  # Rich museum terracotta-rose reticular dermis
    col_reticular_deep = hex_to_linear("#B86E60") # Warm deeper reticular dermis near fat border
    col_pocket_ao = hex_to_linear("#A65E51")      # Soft warm dissected pocket shading
    col_fiber_hi = hex_to_linear("#E8A897")       # Subtle collagen bundle weave glint
    col_side = hex_to_linear("#C67D6F")

    def color_fn(pt: Vector, zone: str, s_y: float, is_front: float):
        # Cross-woven organic dermal collagen bundles
        w1 = math.sin(pt.x * 7.8 + pt.y * 5.8 + 0.65 * math.sin(pt.y * 3.6))
        w2 = math.cos(pt.x * 5.4 - pt.y * 7.2)
        fiber = 0.5 + 0.30 * w1 + 0.20 * w2
        n_mottle = 1.0 + 0.036 * organic_fbm(pt, 4.5)

        c = lerp_rgb(col_reticular_deep, col_reticular_mid, smoothstep(0.05, 0.56, s_y))
        c = lerp_rgb(c, col_papillary_hi, smoothstep(0.62, 0.96, s_y))
        c = lerp_rgb(c, col_fiber_hi, max(0.0, fiber - 0.55) * 0.34)

        if zone == "front":
            d_sg = math.hypot((pt.x - SWEAT_COIL_CENTER.x) / 0.38, (pt.y - SWEAT_COIL_CENTER.y) / 0.34)
            sg_shd = 0.44 * math.exp(-(d_sg * d_sg))
            t_h = max(0.0, min(1.0, (pt.y - HAIR_BULB_ROOT.y) / (1.22 - HAIR_BULB_ROOT.y)))
            d_h = abs(pt.x - lerp(HAIR_BULB_ROOT.x, HAIR_EXIT_XZ[0], t_h))
            h_shd = 0.34 * math.exp(-((d_h / 0.16) ** 2)) * smoothstep(-0.68, -0.32, pt.y)
            c = lerp_rgb(c, col_pocket_ao, min(0.54, sg_shd + h_shd))
        elif zone == "top":
            c = lerp_rgb(c, col_papillary_hi, 0.55)
        elif zone in ("side", "back"):
            c = lerp_rgb(c, col_side, 0.28)

        return scale_rgb(c, n_mottle)

    def dermis_top_y(x: float, z: float) -> float:
        return epidermal_dermal_y(x, z) + 0.010

    def dermis_bot_y(x: float, z: float) -> float:
        return dermis_fat_y(x, z) - 0.016

    bm, vc = build_stratified_slab_bmesh(
        nx=76,
        nz=30,
        ny_side=24,
        hx=BLOCK_HX - 0.015,
        z_min=BLOCK_Z_BACK + 0.01,
        z_max=DERM_Z_FRONT,
        corner_r=0.20,
        y_top_fn=dermis_top_y,
        y_bot_fn=dermis_bot_y,
        front_z_offset_fn=dermis_front_z_relief,
        bevel_top=0.016,
        bevel_bot=0.018,
        color_fn=color_fn,
    )

    mesh = bpy.data.meshes.new("Dermis_Layer")
    bm.to_mesh(mesh)
    bm.free()
    apply_vertex_colors(mesh, vc)

    obj = bpy.data.objects.new("Dermis_Layer", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Subcutaneous_Fat (Beveled Hypodermis + Rich Golden-Ivory Adipose Lobules)
# =============================================================================

def append_adipose_lobule(
    bm: bmesh.types.BMesh,
    vert_colors: list[tuple[float, float, float]],
    center: Vector,
    radii: tuple[float, float, float],
    seed: int,
    u_segs: int = 12,
    v_segs: int = 8,
):
    """Appends one plump, pillowed golden-ivory adipose lobule with warm honey-ochre crevices."""
    col_hi = hex_to_linear("#F5DF9F")     # Warm creamy-golden specular highlight (never washed white!)
    col_mid = hex_to_linear("#DFB963")    # Rich museum golden-ochre adipose tissue (#E8CA82 harmony)
    col_shd = hex_to_linear("#B18134")    # Warm honey-amber inter-lobular septum crevice

    rx, ry, rz = radii
    phase1 = hash_01(seed, 11) * 6.283
    phase2 = hash_01(seed, 29) * 6.283
    tint = 0.93 + 0.13 * hash_01(seed, 47)

    def deform_dir(d: Vector) -> Vector:
        p = Vector((d.x * rx, d.y * ry, d.z * rz))
        w = (
            1.0
            + 0.090 * math.sin(d.x * 3.1 + phase1) * math.cos(d.y * 2.7 + phase2)
            + 0.055 * math.sin(d.z * 3.8 - phase1)
        )
        return center + p * w

    def shade_dir(d: Vector) -> tuple[float, float, float]:
        lit = max(0.0, min(1.0, 0.46 + 0.34 * d.y + 0.36 * d.z + 0.12 * d.x))
        c = lerp_rgb(col_shd, col_mid, min(1.0, lit * 1.24))
        c = lerp_rgb(c, col_hi, smoothstep(0.64, 1.0, lit) * 0.68)
        return scale_rgb(c, tint)

    top_v = bm.verts.new(deform_dir(Vector((0.0, 1.0, 0.0))))
    vert_colors.append(shade_dir(Vector((0.0, 1.0, 0.0))))

    rings = []
    for iv in range(1, v_segs):
        theta = (iv / v_segs) * math.pi
        st = math.sin(theta)
        ct = math.cos(theta)
        ring = []
        for iu in range(u_segs):
            phi = (iu / u_segs) * 2.0 * math.pi
            d = Vector((st * math.cos(phi), ct, st * math.sin(phi)))
            ring.append(bm.verts.new(deform_dir(d)))
            vert_colors.append(shade_dir(d))
        rings.append(ring)

    bot_v = bm.verts.new(deform_dir(Vector((0.0, -1.0, 0.0))))
    vert_colors.append(shade_dir(Vector((0.0, -1.0, 0.0))))

    for iu in range(u_segs):
        iun = (iu + 1) % u_segs
        bm.faces.new((top_v, rings[0][iun], rings[0][iu]))

    for r_idx in range(len(rings) - 1):
        rA = rings[r_idx]
        rB = rings[r_idx + 1]
        for iu in range(u_segs):
            iun = (iu + 1) % u_segs
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu]))

    last_r = rings[-1]
    for iu in range(u_segs):
        iun = (iu + 1) % u_segs
        bm.faces.new((bot_v, last_r[iu], last_r[iun]))


def build_subcutaneous_fat(mat):
    col_septum = hex_to_linear("#B88940")     # Warm fibrous hypodermal connective bed
    col_bed_mid = hex_to_linear("#CCA052")
    col_bed_bot = hex_to_linear("#A67A34")

    def color_fn(pt: Vector, zone: str, s_y: float, is_front: float):
        n = 1.0 + 0.04 * organic_fbm(pt, 4.0)
        if zone == "bottom":
            return scale_rgb(col_bed_bot, n)
        c = lerp_rgb(col_bed_bot, col_bed_mid, smoothstep(0.05, 0.78, s_y))
        if zone == "front":
            c = lerp_rgb(c, col_septum, 0.45)
        return scale_rgb(c, n)

    def fat_bot_y(x: float, z: float) -> float:
        return FAT_Y_BOT + 0.018 * math.cos(x * 0.9) + 0.012 * math.cos(z * 1.4)

    # Recessed beveled hypodermal core cushion (tucked back at z=0.66 so golden lobules form the entire lush front!)
    bm, vc = build_stratified_slab_bmesh(
        nx=48,
        nz=22,
        ny_side=10,
        hx=BLOCK_HX - 0.05,
        z_min=BLOCK_Z_BACK + 0.02,
        z_max=0.66,
        corner_r=0.22,
        y_top_fn=dermis_fat_y,
        y_bot_fn=fat_bot_y,
        front_z_offset_fn=None,
        bevel_top=0.024,
        bevel_bot=0.068,
        color_fn=color_fn,
    )

    def is_clear_of_organs(p: Vector, r_max: float) -> bool:
        if (p - SWEAT_COIL_CENTER).length < (0.34 + r_max * 0.65):
            return False
        if (p - HAIR_BULB_ROOT).length < (0.28 + r_max * 0.65):
            return False
        # Tight cylinder clearance around the exiting lower-left arteriole & lower-right venule mouths
        # so golden adipose lobules nestle organically around (never through) the vessel mouths!
        def seg_dist(pt: Vector, a: Vector, b: Vector) -> float:
            ab = b - a
            t = max(0.0, min(1.0, (pt - a).dot(ab) / max(1e-6, ab.length_squared)))
            return (pt - (a + ab * t)).length

        if seg_dist(p, Vector((-2.16, -0.95, 0.78)), Vector((-1.72, -0.70, 0.79))) < (0.085 + r_max * 0.68):
            return False
        if seg_dist(p, Vector((1.58, -0.82, 0.77)), Vector((2.16, -0.99, 0.78))) < (0.090 + r_max * 0.68):
            return False
        return True

    seed = 200
    # Front cutaway face: 4 lush organically staggered rows packed right up to the dermis-fat border!
    row_fracs = [0.13, 0.40, 0.68, 0.94]
    n_cols = 17
    for r_i, rf in enumerate(row_fracs):
        for c_i in range(n_cols):
            seed += 1
            x_base = lerp(-BLOCK_HX + 0.20, BLOCK_HX - 0.20, (c_i + (0.36 if r_i % 2 == 1 else 0.0)) / (n_cols - 0.5))
            x = x_base + (hash_01(seed, 1) - 0.5) * 0.08
            if abs(x) > BLOCK_HX - 0.12:
                continue
            y_top_here = dermis_fat_y(x, FAT_Z_FRONT) - 0.04
            y_bot_here = FAT_Y_BOT + 0.14
            y = lerp(y_bot_here, y_top_here, rf) + (hash_01(seed, 2) - 0.5) * 0.07
            corner_pull = smoothstep(BLOCK_HX - 0.48, BLOCK_HX - 0.12, abs(x)) * 0.18
            # Top row sits snugly right beneath the recessed dermis (~0.70); lower rows puff softly forward (~0.78)
            z_row = lerp(FAT_Z_FRONT, 0.70, smoothstep(0.65, 1.0, rf))
            z = z_row - corner_pull + (hash_01(seed, 3) - 0.5) * 0.07
            rx = 0.155 + 0.045 * hash_01(seed, 4)
            ry = 0.140 + 0.040 * hash_01(seed, 5)
            rz = 0.132 + 0.036 * hash_01(seed, 6)
            pos = Vector((x, y, z))
            if not is_clear_of_organs(pos, max(rx, ry)):
                pos.y -= 0.14
                if pos.y < FAT_Y_BOT + 0.14 or not is_clear_of_organs(pos, max(rx, ry)):
                    continue
            append_adipose_lobule(bm, vc, pos, (rx, ry, rz), seed=seed, u_segs=12, v_segs=8)

    # Secondary smaller filler lobules tucked in crevices for dense botanical/histological richness
    for c_i in range(16):
        for r_i in range(2):
            seed += 1
            x = lerp(-BLOCK_HX + 0.30, BLOCK_HX - 0.30, c_i / 15.0) + (hash_01(seed, 7) - 0.5) * 0.10
            y_top_here = dermis_fat_y(x, FAT_Z_FRONT) - 0.10
            y = lerp(FAT_Y_BOT + 0.22, y_top_here, 0.28 + r_i * 0.42) + (hash_01(seed, 8) - 0.5) * 0.06
            z = FAT_Z_FRONT + 0.02 + (hash_01(seed, 9) - 0.5) * 0.05
            pos = Vector((x, y, z))
            rx = 0.104 + 0.030 * hash_01(seed, 10)
            ry = 0.098 + 0.026 * hash_01(seed, 11)
            rz = 0.092 + 0.022 * hash_01(seed, 12)
            if is_clear_of_organs(pos, rx):
                append_adipose_lobule(bm, vc, pos, (rx, ry, rz), seed=seed, u_segs=10, v_segs=7)

    # Left & Right lateral cutaway faces: plump adipose lobules visible in 35° oblique shots!
    for side_sign in (-1.0, 1.0):
        for r_i, rf in enumerate([0.18, 0.50, 0.84]):
            for z_i in range(7):
                seed += 1
                z = lerp(BLOCK_Z_BACK + 0.24, FAT_Z_FRONT - 0.20, z_i / 6.0) + (hash_01(seed, 13) - 0.5) * 0.08
                x = side_sign * (BLOCK_HX - 0.10 + (hash_01(seed, 14) - 0.5) * 0.04)
                y_top_here = dermis_fat_y(x, z) - 0.06
                y = lerp(FAT_Y_BOT + 0.16, y_top_here, rf) + (hash_01(seed, 15) - 0.5) * 0.07
                rx = 0.125 + 0.030 * hash_01(seed, 16)
                ry = 0.138 + 0.035 * hash_01(seed, 17)
                rz = 0.145 + 0.035 * hash_01(seed, 18)
                append_adipose_lobule(bm, vc, Vector((x, y, z)), (rx, ry, rz), seed=seed, u_segs=10, v_segs=7)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Subcutaneous_Fat")
    bm.to_mesh(mesh)
    bm.free()
    apply_vertex_colors(mesh, vc)

    obj = bpy.data.objects.new("Subcutaneous_Fat", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Smooth 3D Spline & Organic Vessel / Tube Sweep Helpers
# =============================================================================

def sample_catmull(points: list[tuple], radii: list[float], samples_per_seg: int = 12):
    vecs = [Vector(p) for p in points]
    n = len(vecs)
    dense_pts: list[Vector] = []
    dense_r: list[float] = []
    dense_u: list[float] = []

    def catmull(p0, p1, p2, p3, t):
        t2 = t * t
        t3 = t2 * t
        return 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )

    total_segs = n - 1
    for i in range(total_segs):
        p0 = vecs[max(0, i - 1)]
        p1 = vecs[i]
        p2 = vecs[i + 1]
        p3 = vecs[min(n - 1, i + 2)]
        r1 = radii[i]
        r2 = radii[i + 1]
        steps = samples_per_seg if i < total_segs - 1 else samples_per_seg + 1
        for s in range(steps):
            t = s / samples_per_seg
            dense_pts.append(catmull(p0, p1, p2, p3, t))
            dense_r.append(r1 * (1.0 - t) + r2 * t)
            dense_u.append((i + t) / total_segs)
    return dense_pts, dense_r, dense_u


def compute_bishop_frames(pts: list[Vector], ref_hint: Vector = Vector((0.0, 0.0, 1.0))):
    n = len(pts)
    tangents: list[Vector] = []
    for i in range(n):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        tangents.append(t)

    u_list: list[Vector] = []
    v_list: list[Vector] = []
    u0 = ref_hint - tangents[0] * ref_hint.dot(tangents[0])
    if u0.length < 1e-4:
        u0 = Vector((1.0, 0.0, 0.0)) - tangents[0] * tangents[0].x
    u0.normalize()
    v0 = tangents[0].cross(u0).normalized()
    u_list.append(u0)
    v_list.append(v0)

    for i in range(1, n):
        t_prev = tangents[i - 1]
        t_curr = tangents[i]
        axis = t_prev.cross(t_curr)
        if axis.length > 1e-6:
            ang = math.acos(max(-1.0, min(1.0, t_prev.dot(t_curr))))
            rot = Matrix.Rotation(ang, 3, axis.normalized())
            u_curr = (rot @ u_list[-1]).normalized()
        else:
            u_curr = u_list[-1].copy()
        u_curr = (u_curr - t_curr * u_curr.dot(t_curr)).normalized()
        v_curr = t_curr.cross(u_curr).normalized()
        u_list.append(u_curr)
        v_list.append(v_curr)

    return tangents, u_list, v_list


def append_organic_tube(
    bm: bmesh.types.BMesh,
    vert_colors: list[tuple[float, float, float]],
    pts: list[Vector],
    rads: list[float],
    us: list[float],
    color_at_uv_fn,
    ring_steps: int = 14,
    organic_amp: float = 0.0022,
    organic_freq: float = 16.0,
    cap_start: bool = True,
    cap_end: bool = True,
    open_mouth_start: bool = False,
    open_mouth_end: bool = False,
    lumen_color: tuple[float, float, float] | None = None,
):
    tangents, u_list, v_list = compute_bishop_frames(pts)
    rings = []
    n_pts = len(pts)

    for i in range(n_pts):
        c = pts[i]
        r = rads[i]
        s = us[i]
        u_ax = u_list[i]
        v_ax = v_list[i]
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            n_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            bump = organic_amp * math.sin(s * organic_freq + ang * 2.0)
            pt = c + n_dir * (r + bump)
            ring.append(bm.verts.new(pt))
            vert_colors.append(color_at_uv_fn(s, n_dir, pt))
        rings.append(ring)

    for i in range(n_pts - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    def add_open_mouth(end_idx: int, outward_sign: float):
        c = pts[end_idx]
        r = rads[end_idx]
        t_dir = tangents[end_idx] * outward_sign
        u_ax = u_list[end_idx]
        v_ax = v_list[end_idx]
        outer_ring = rings[end_idx]
        lcol = lumen_color or hex_to_linear("#6B2420")

        lip_ring = []
        in_ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            n_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            pt_lip = c + n_dir * (r * 0.84) + t_dir * (r * 0.16)
            pt_in = c + n_dir * (r * 0.64) - t_dir * (r * 0.42)
            lip_ring.append(bm.verts.new(pt_lip))
            vert_colors.append(color_at_uv_fn(us[end_idx], n_dir, pt_lip))
            in_ring.append(bm.verts.new(pt_in))
            vert_colors.append(lcol)

        center_in = bm.verts.new(c - t_dir * (r * 0.50))
        vert_colors.append(scale_rgb(lcol, 0.78))

        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            if outward_sign > 0:
                bm.faces.new((outer_ring[j], outer_ring[jn], lip_ring[jn], lip_ring[j]))
                bm.faces.new((lip_ring[j], lip_ring[jn], in_ring[jn], in_ring[j]))
                bm.faces.new((in_ring[j], in_ring[jn], center_in))
            else:
                bm.faces.new((outer_ring[jn], outer_ring[j], lip_ring[j], lip_ring[jn]))
                bm.faces.new((lip_ring[jn], lip_ring[j], in_ring[j], in_ring[jn]))
                bm.faces.new((in_ring[jn], in_ring[j], center_in))

    if open_mouth_start:
        add_open_mouth(0, -1.0)
    elif cap_start:
        v_cap = bm.verts.new(pts[0] - tangents[0] * (rads[0] * 0.45))
        vert_colors.append(color_at_uv_fn(0.0, -tangents[0], v_cap.co))
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rings[0][jn], rings[0][j], v_cap))

    if open_mouth_end:
        add_open_mouth(-1, 1.0)
    elif cap_end:
        v_cap = bm.verts.new(pts[-1] + tangents[-1] * (rads[-1] * 0.45))
        vert_colors.append(color_at_uv_fn(1.0, tangents[-1], v_cap.co))
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rings[-1][j], rings[-1][jn], v_cap))


# =============================================================================
# 4. Dermal_Capillary_Loops (Organic Branching Plexus & Meandering Loops!)
# =============================================================================

def build_dermal_capillary_loops(mat):
    """
    Constructs a truly organic, branching museum-grade dermal microcirculation bed:
      - Undulating ascending cutaneous arteriole -> meandering subpapillary arterial arcade (#B84A39)
      - Undulating subpapillary venous collecting plexus -> descending cutaneous venule (#3A6B7C)
        routed CLEANLY beneath the sweat gland coil (ZERO vessel-gland piercing!)
      - 5 organically meandering, subtly varied papillary capillary hairpin loops rising gracefully
        into the scalloped dermal papillae with soft Y-branch roots and arterial -> venous gradient
      - Delicate arteriovenous anastomotic shunts + fine periglandular & perifollicular loops!
    Origin centered at PLEXUS_ORIGIN for balanced Three.js vasodilation/vasoconstriction animation.
    """
    col_art_hi = hex_to_linear("#DB6B55")    # Sunlit warm cinnabar arterial ridge
    col_art_mid = hex_to_linear("#B84A39")   # Signature muted arterial cinnabar
    col_art_shd = hex_to_linear("#873023")
    col_art_lum = hex_to_linear("#6B2017")

    col_mid_hi = hex_to_linear("#9C6874")    # Silky transitional capillary crown
    col_mid_mid = hex_to_linear("#794F5E")
    col_mid_shd = hex_to_linear("#563744")

    col_ven_hi = hex_to_linear("#5B91A4")    # Sunlit venous slate-teal ridge
    col_ven_mid = hex_to_linear("#3A6B7C")   # Signature venous slate-teal
    col_ven_shd = hex_to_linear("#254A57")
    col_ven_lum = hex_to_linear("#1C3943")

    def vessel_color(t_venous: float, n_dir: Vector, pt: Vector) -> tuple[float, float, float]:
        if t_venous < 0.5:
            f = t_venous * 2.0
            c_hi = lerp_rgb(col_art_hi, col_mid_hi, f)
            c_mid = lerp_rgb(col_art_mid, col_mid_mid, f)
            c_shd = lerp_rgb(col_art_shd, col_mid_shd, f)
        else:
            f = (t_venous - 0.5) * 2.0
            c_hi = lerp_rgb(col_mid_hi, col_ven_hi, f)
            c_mid = lerp_rgb(col_mid_mid, col_ven_mid, f)
            c_shd = lerp_rgb(col_mid_shd, col_ven_shd, f)

        lit = max(0.0, min(1.0, 0.50 + 0.34 * n_dir.y + 0.36 * n_dir.z))
        c = lerp_rgb(c_shd, c_mid, min(1.0, lit * 1.24))
        c = lerp_rgb(c, c_hi, smoothstep(0.58, 1.0, lit) * 0.72)
        mottle = 1.0 + 0.032 * organic_fbm(pt, 5.4)
        return scale_rgb(c, mottle)

    bm = bmesh.new()
    vc: list[tuple[float, float, float]] = []

    def sample_curve_at_x(curve_pts: list[Vector], target_x: float) -> Vector:
        """Interpolates the exact 3D point along a monotone-in-X vessel centerline for flush Y-joins."""
        best_p = curve_pts[0]
        best_dx = abs(curve_pts[0].x - target_x)
        for idx in range(len(curve_pts) - 1):
            a, b = curve_pts[idx], curve_pts[idx + 1]
            if (a.x <= target_x <= b.x) or (b.x <= target_x <= a.x):
                denom = b.x - a.x
                f = 0.0 if abs(denom) < 1e-6 else (target_x - a.x) / denom
                return a.lerp(b, max(0.0, min(1.0, f)))
            dx = abs(a.x - target_x)
            if dx < best_dx:
                best_dx = dx
                best_p = a
        return best_p.copy()

    def sample_curve_at_y(curve_pts: list[Vector], target_y: float, first_half: bool) -> Vector:
        """Finds exact 3D point along ascending (first_half=True) or descending limb of a loop."""
        half = len(curve_pts) // 2
        sub = curve_pts[: half + 1] if first_half else curve_pts[half:]
        best_p = sub[0]
        best_dy = abs(sub[0].y - target_y)
        for idx in range(len(sub) - 1):
            a, b = sub[idx], sub[idx + 1]
            if (a.y <= target_y <= b.y) or (b.y <= target_y <= a.y):
                denom = b.y - a.y
                f = 0.0 if abs(denom) < 1e-6 else (target_y - a.y) / denom
                return a.lerp(b, max(0.0, min(1.0, f)))
            dy = abs(a.y - target_y)
            if dy < best_dy:
                best_dy = dy
                best_p = a
        return best_p.copy()

    # 1) Undulating Ascending Dermal Arteriole -> Meandering Subpapillary Arterial Arcade
    #    continues seamlessly into a delicate periglandular capillary wrapping behind/around the sweat coil!
    art_trunk_pts = [
        (-2.14, -0.94, 0.78),   # Open arterial mouth entering lower-left subcutis
        (-1.82, -0.76, 0.80),
        (-1.46, -0.36, 0.76),
        (-1.02, -0.10, 0.75),
        (-0.62, -0.02, 0.76),   # Beneath loop 0
        (-0.28,  0.04, 0.77),   # Beneath loop 1
        (0.06,  -0.01, 0.77),   # Beneath loop 2
        (0.40,   0.03, 0.76),   # Beneath loop 3
        (0.74,  -0.04, 0.75),   # Beneath loop 4
        (1.04,  -0.15, 0.70),   # Smoothly continues toward sweat gland coil (zero kink!)
        (1.38,  -0.16, 0.64),   # Fine periglandular capillary behind upper coil
        (1.56,  -0.38, 0.65),   # Curves gently around right rim of sweat coil
        (1.42,  -0.68, 0.72),   # Joins venous collecting trunk cleanly beneath coil
    ]
    art_trunk_rads = [0.064, 0.056, 0.050, 0.045, 0.042, 0.040, 0.039, 0.037, 0.032, 0.022, 0.016, 0.015, 0.018]
    art_dense, art_rads, art_us = sample_catmull(art_trunk_pts, art_trunk_rads, samples_per_seg=12)
    append_organic_tube(
        bm, vc, art_dense, art_rads, art_us,
        color_at_uv_fn=lambda s, n, p: vessel_color(0.02 + 0.88 * smoothstep(0.76, 1.0, s), n, p),
        ring_steps=16,
        organic_amp=0.0020,
        cap_start=False,
        open_mouth_start=True,
        cap_end=True,
        lumen_color=col_art_lum,
    )

    # 2) Undulating Subpapillary Venous Collecting Plexus -> Curves CLEANLY BELOW Sweat Gland Coil!
    ven_trunk_pts = [
        (-0.88, -0.26, 0.71),   # Left venous tributary near hair follicle
        (-0.50, -0.20, 0.72),   # Collects loop 0
        (-0.14, -0.16, 0.73),   # Collects loop 1
        (0.20,  -0.21, 0.73),   # Collects loop 2
        (0.54,  -0.18, 0.73),   # Collects loop 3
        (0.86,  -0.26, 0.72),   # Collects loop 4
        (1.04,  -0.52, 0.72),   # Curves smoothly downward-left of sweat coil (ZERO collision!)
        (1.36,  -0.76, 0.75),   # Sweeps cleanly underneath sweat gland glomerulus!
        (1.78,  -0.88, 0.78),   # Draining subcutaneous venule
        (2.14,  -0.98, 0.78),   # Open venous exit mouth on lower-right
    ]
    ven_trunk_rads = [0.026, 0.038, 0.042, 0.045, 0.047, 0.050, 0.052, 0.056, 0.062, 0.068]
    ven_dense, ven_rads, ven_us = sample_catmull(ven_trunk_pts, ven_trunk_rads, samples_per_seg=12)
    append_organic_tube(
        bm, vc, ven_dense, ven_rads, ven_us,
        color_at_uv_fn=lambda s, n, p: vessel_color(0.90 + 0.10 * s, n, p),
        ring_steps=16,
        organic_amp=0.0022,
        cap_start=True,
        cap_end=False,
        open_mouth_end=True,
        lumen_color=col_ven_lum,
    )

    # 3) 5 Graceful Organically Swaying Papillary Capillary Hairpin Loops!
    # Both limbs sway coherently like organic vascular arches, with generous rounded U-apices
    # and EXACT flush attachment onto art_dense & ven_dense (ZERO poking nubs!).
    loop_specs = [
        # (lx, h_top, zf, sway_amp, w_half)
        (-0.60, 0.79, 0.76,  0.026, 0.064),
        (-0.26, 0.86, 0.78, -0.024, 0.068),
        (0.08,  0.89, 0.79,  0.022, 0.066),
        (0.42,  0.85, 0.78, -0.026, 0.068),
        (0.74,  0.79, 0.76,  0.024, 0.064),
    ]

    generated_loops: list[list[Vector]] = []
    for idx, (lx, h_top, zf, sway, wh) in enumerate(loop_specs):
        p_art_root = sample_curve_at_x(art_dense, lx - wh * 1.18)
        p_ven_root = sample_curve_at_x(ven_dense, lx + wh * 1.24)

        # Coherent gentle S-sway shared across ascending & descending limbs -> lush rounded hairpin!
        loop_pts = [
            (p_art_root.x,                  p_art_root.y,         p_art_root.z),
            (lx - wh * 1.02 + sway * 0.25,  p_art_root.y + 0.16,  zf - 0.006),
            (lx - wh * 0.94 + sway * 0.90,  0.34,                 zf + 0.006),
            (lx - wh * 0.88 + sway * 0.40,  0.60,                 zf + 0.015),
            (lx - wh * 0.72 + sway * 0.12,  h_top - 0.055,        zf + 0.020),
            # Generous rounded semicircular papillary hairpin crown (never pinched or spear-tipped!)
            (lx - wh * 0.36,                h_top + 0.010,        zf + 0.024),
            (lx,                            h_top + 0.026,        zf + 0.026),
            (lx + wh * 0.36,                h_top + 0.010,        zf + 0.022),
            (lx + wh * 0.74 + sway * 0.12,  h_top - 0.060,        zf + 0.015),
            (lx + wh * 0.92 + sway * 0.45,  0.56,                 zf + 0.008),
            (lx + wh * 0.98 + sway * 0.90,  0.28,                 zf - 0.004),
            (lx + wh * 1.06 + sway * 0.25,  p_ven_root.y + 0.15,  p_ven_root.z + 0.006),
            (p_ven_root.x,                  p_ven_root.y,         p_ven_root.z),
        ]
        loop_rads = [0.028, 0.024, 0.021, 0.019, 0.019, 0.019, 0.020, 0.019, 0.020, 0.021, 0.024, 0.027, 0.030]
        pts, rads, us = sample_catmull(loop_pts, loop_rads, samples_per_seg=10)
        generated_loops.append(pts)
        append_organic_tube(
            bm, vc, pts, rads, us,
            color_at_uv_fn=lambda s, n, p: vessel_color(smoothstep(0.26, 0.74, s), n, p),
            ring_steps=12,
            organic_amp=0.0013,
            organic_freq=22.0,
            cap_start=True,
            cap_end=True,
        )

    # 4) EXACT Flush Inter-Loop Subpapillary Capillary Anastomoses (sampled directly on loop centerlines!)
    bridge_ys = [0.35, 0.44, 0.31, 0.38]
    for k, by in enumerate(bridge_ys):
        p_left = sample_curve_at_y(generated_loops[k], by, first_half=False)      # venous limb of loop k
        p_right = sample_curve_at_y(generated_loops[k + 1], by + 0.02, first_half=True)  # arterial limb of loop k+1
        p_mid = p_left.lerp(p_right, 0.5)
        p_mid.y += 0.032 * (1.0 if k % 2 == 0 else -1.0)
        p_mid.z -= 0.018
        cb_pts = [
            (p_left.x,  p_left.y,  p_left.z),
            (p_mid.x,   p_mid.y,   p_mid.z),
            (p_right.x, p_right.y, p_right.z),
        ]
        pts, rads, us = sample_catmull(cb_pts, [0.014, 0.012, 0.014], samples_per_seg=8)
        append_organic_tube(
            bm, vc, pts, rads, us,
            color_at_uv_fn=lambda s, n, p: vessel_color(lerp(0.72, 0.24, s), n, p),
            ring_steps=9,
            organic_amp=0.0007,
            cap_start=True,
            cap_end=True,
        )

    # 5) Arteriovenous Anastomoses (Thermoregulatory Shunt Vessels snapped flush to arterial & venous arcades!)
    for sx_a, sx_v in [(-0.44, -0.24), (0.24, 0.44)]:
        pa = sample_curve_at_x(art_dense, sx_a)
        pv = sample_curve_at_x(ven_dense, sx_v)
        pm = pa.lerp(pv, 0.5)
        pm.z -= 0.045
        pts, rads, us = sample_catmull(
            [(pa.x, pa.y, pa.z), (pm.x, pm.y, pm.z), (pv.x, pv.y, pv.z)],
            [0.022, 0.018, 0.023],
            samples_per_seg=8,
        )
        append_organic_tube(
            bm, vc, pts, rads, us,
            color_at_uv_fn=lambda s, n, p: vessel_color(smoothstep(0.16, 0.84, s), n, p),
            ring_steps=10,
            organic_amp=0.0010,
            cap_start=True,
            cap_end=True,
        )

    # 6) Delicate Perifollicular Vascular Loop cradling the hair follicle bulb on the left
    p_fol_a = sample_curve_at_x(art_dense, -1.66)
    p_fol_v = sample_curve_at_x(ven_dense, -0.84)
    follicle_cap_pts = [
        (p_fol_a.x, p_fol_a.y, p_fol_a.z),
        (-1.52, -0.44, 0.78),
        (-1.26, -0.34, 0.75),
        (-1.02, -0.28, 0.72),
        (p_fol_v.x, p_fol_v.y, p_fol_v.z),
    ]
    pts, rads, us = sample_catmull(follicle_cap_pts, [0.024, 0.018, 0.017, 0.019, 0.024], samples_per_seg=10)
    append_organic_tube(
        bm, vc, pts, rads, us,
        color_at_uv_fn=lambda s, n, p: vessel_color(smoothstep(0.18, 0.82, s), n, p),
        ring_steps=10,
        organic_amp=0.0010,
        cap_start=True,
        cap_end=True,
    )

    # 7) Deep Subcutaneous Connecting Vascular Arcade beneath the dermis-fat border
    p_deep_a = sample_curve_at_x(art_dense, -1.78)
    p_deep_v = sample_curve_at_x(ven_dense, 1.56)
    deep_arcade_pts = [
        (p_deep_a.x, p_deep_a.y, p_deep_a.z),
        (-1.06, -0.92, 0.80),
        (-0.22, -0.86, 0.78),
        (0.62,  -0.90, 0.78),
        (p_deep_v.x, p_deep_v.y, p_deep_v.z),
    ]
    pts, rads, us = sample_catmull(deep_arcade_pts, [0.030, 0.022, 0.020, 0.022, 0.030], samples_per_seg=10)
    append_organic_tube(
        bm, vc, pts, rads, us,
        color_at_uv_fn=lambda s, n, p: vessel_color(smoothstep(0.22, 0.78, s), n, p),
        ring_steps=12,
        organic_amp=0.0014,
        cap_start=True,
        cap_end=True,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Dermal_Capillary_Loops")
    bm.to_mesh(mesh)
    bm.free()
    apply_vertex_colors(mesh, vc)

    obj = bpy.data.objects.new("Dermal_Capillary_Loops", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)

    set_origin_preserve_world(obj, PLEXUS_ORIGIN)
    return obj


# =============================================================================
# 5. Sweat_Gland_Coil (Dense Eccrine Glomerulus + Sinuous Duct + Visible Spiral Pore!)
# =============================================================================

def build_sweat_gland_coil(mat):
    """
    Constructs a lush, museum-grade continuous eccrine sweat gland in translucent
    pale pine-teal (#3B7A6C):
      - Compact, tightly folded multi-loop secretory glomerulus nestled cleanly in its
        dissected dermal-subcutis alcove (ZERO overlap with venous trunk!)
      - Graceful sinuous ascending dermal duct weaving up the front of the dermis
      - Crisp 3-turn spiral intraepidermal acrosyringium visible right inside the sculpted
        epidermal cutaway notch and opening cleanly at the sweat pore funnel on top!
    Origin: (0, 0, 0).
    """
    col_hi = hex_to_linear("#7AC0AC")      # Luminous wet-satin pale pine-teal ridge
    col_mid = hex_to_linear("#3B7A6C")     # Signature translucent pale pine-teal
    col_shd = hex_to_linear("#214D43")     # Deep pine-ink coil crevice depth
    col_duct_hi = hex_to_linear("#9AD7C5") # Crystalline pale jade-teal intraepidermal spiral
    col_lumen = hex_to_linear("#183A33")

    def gland_color(s: float, n_dir: Vector, pt: Vector) -> tuple[float, float, float]:
        lit = max(0.0, min(1.0, 0.48 + 0.34 * n_dir.y + 0.38 * n_dir.z))
        duct_t = smoothstep(0.68, 0.96, s)
        hi_c = lerp_rgb(col_hi, col_duct_hi, duct_t)
        mid_c = lerp_rgb(col_mid, col_hi, duct_t * 0.42)
        c = lerp_rgb(col_shd, mid_c, min(1.0, lit * 1.24))
        c = lerp_rgb(c, hi_c, smoothstep(0.56, 1.0, lit) * 0.72)
        mottle = 1.0 + 0.036 * organic_fbm(pt, 6.4)
        return scale_rgb(c, mottle)

    cx, cy, cz = SWEAT_COIL_CENTER.x, SWEAT_COIL_CENTER.y, SWEAT_COIL_CENTER.z
    px, pz = PORE_POS_XZ

    coil_pts: list[Vector] = []
    coil_rads: list[float] = []

    # Part A: Compact, tightly folded 6-wrap histological eccrine secretory glomerulus!
    # Stays gracefully nested inside its dermal-subcutis alcove (zero stray loop poking into fat!)
    n_coil = 210
    for i in range(n_coil):
        t = i / (n_coil - 1)
        ang = t * 6.0 * 2.0 * math.pi
        env = math.sin(t * math.pi * 0.90 + 0.12) ** 0.82
        r_maj = 0.132 * (0.45 + 0.60 * env)
        r_sub = 0.056 * (0.62 + 0.38 * math.cos(ang * 0.55 + 0.7))

        x = cx + r_maj * math.cos(ang * 0.64) + r_sub * math.cos(ang * 1.72 + 0.8)
        y = cy - 0.15 + t * 0.34 + 0.082 * math.sin(ang * 0.88) + 0.040 * math.cos(ang * 1.92)
        z = cz + 0.02 + 0.075 * math.sin(ang * 0.64) + 0.036 * math.sin(ang * 1.72)

        exit_b = smoothstep(0.86, 1.0, t)
        x = lerp(x, cx - 0.02, exit_b)
        y = lerp(y, cy + 0.22, exit_b)
        z = lerp(z, cz + 0.04, exit_b)

        coil_pts.append(Vector((x, y, z)))
        coil_rads.append(lerp(0.031, 0.024, smoothstep(0.76, 1.0, t)))

    # Part B: Sinuous ascending dermal duct weaving gracefully in front of the recessed dermis
    n_duct = 52
    p_start = coil_pts[-1]
    y_epi_base = 0.83
    for i in range(1, n_duct + 1):
        t = i / n_duct
        y = lerp(p_start.y, y_epi_base, t)
        meander_x = 0.062 * math.sin(t * math.pi * 2.35) * math.sin(t * math.pi)
        meander_z = 0.026 * math.cos(t * math.pi * 2.0) * math.sin(t * math.pi)
        x = lerp(p_start.x, px, smoothstep(0.0, 1.0, t)) + meander_x
        z = lerp(p_start.z, pz + 0.03, smoothstep(0.0, 1.0, t)) + meander_z
        coil_pts.append(Vector((x, y, z)))
        coil_rads.append(lerp(0.024, 0.021, t))

    # Part C: Visible 3-turn corkscrew intraepidermal spiral duct (acrosyringium) opening at the sweat pore!
    n_spiral = 54
    y_pore_rim = epidermis_top_y(px, pz) + 0.028
    for i in range(1, n_spiral + 1):
        t = i / n_spiral
        y = lerp(y_epi_base, y_pore_rim, t)
        ang = t * 3.0 * 2.0 * math.pi
        r_sp = 0.040 * (math.sin(t * math.pi) ** 0.65)
        x = px + r_sp * math.cos(ang)
        # Keep spiral cleanly proud in front of the sculpted epidermal cutaway notch!
        z = pz + 0.025 * (1.0 - smoothstep(0.75, 1.0, t)) + r_sp * math.sin(ang) * 0.85
        coil_pts.append(Vector((x, y, z)))
        # Delicate funnel flare right at the epidermal sweat pore opening
        r_tube = lerp(0.021, 0.018, smoothstep(0.0, 0.82, t)) + 0.018 * smoothstep(0.84, 1.0, t)
        coil_rads.append(r_tube)

    # Smooth transitions at A->B and B->C
    for _ in range(2):
        sm = [p.copy() for p in coil_pts]
        for idx in range(1, len(coil_pts) - 1):
            if abs(idx - n_coil) < 8 or abs(idx - (n_coil + n_duct)) < 6:
                sm[idx] = 0.25 * coil_pts[idx - 1] + 0.50 * coil_pts[idx] + 0.25 * coil_pts[idx + 1]
        coil_pts = sm

    total_n = len(coil_pts)
    us = [i / (total_n - 1) for i in range(total_n)]

    bm = bmesh.new()
    vc: list[tuple[float, float, float]] = []

    append_organic_tube(
        bm, vc, coil_pts, coil_rads, us,
        color_at_uv_fn=gland_color,
        ring_steps=14,
        organic_amp=0.0020,
        organic_freq=64.0,
        cap_start=True,
        cap_end=False,
        open_mouth_end=True,
        lumen_color=col_lumen,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Sweat_Gland_Coil")
    bm.to_mesh(mesh)
    bm.free()
    apply_vertex_colors(mesh, vc)

    obj = bpy.data.objects.new("Sweat_Gland_Coil", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Arrector_Pili_Hair (Cutaway Follicle + Shaft + Sebaceous Gland + Muscle)
# =============================================================================

def build_arrector_pili_hair(mat):
    """
    Constructs a refined cutaway hair follicle unit:
      - Open front-cutaway teardrop hair follicle bulb & outer root sheath so the dark
        hair root and papilla are genuinely visible inside the sheath!
      - Graceful tapered espresso-umber hair shaft emerging cleanly through the epidermis
      - Clustered cream-ivory sebaceous gland lobules tucked beside the upper follicle
      - Fusiform striated rosy-cinnabar arrector pili smooth muscle band!
    Origin placed EXACTLY at HAIR_BULB_ROOT so Three.js tilts it smoothly upright on chills.
    """
    col_sheath_hi = hex_to_linear("#E8BCA9")
    col_sheath_mid = hex_to_linear("#CA8F7D")
    col_sheath_shd = hex_to_linear("#9B6355")
    col_sheath_rim = hex_to_linear("#F2D8C8")  # Crisp sculpted cutaway sheath rim!

    col_hair_hi = hex_to_linear("#735C4D")     # Sunlit warm espresso sheen
    col_hair_mid = hex_to_linear("#45352B")
    col_hair_shd = hex_to_linear("#291E18")

    col_muscle_hi = hex_to_linear("#DE8175")   # Striated warm rose-cinnabar arrector pili
    col_muscle_mid = hex_to_linear("#B85349")
    col_muscle_shd = hex_to_linear("#89362E")

    col_sebum_hi = hex_to_linear("#FBF0D9")
    col_sebum_mid = hex_to_linear("#E8CF9F")
    col_sebum_shd = hex_to_linear("#C2A06E")

    bm = bmesh.new()
    vc: list[tuple[float, float, float]] = []

    root = HAIR_BULB_ROOT
    exit_pt = Vector((HAIR_EXIT_XZ[0], epidermis_top_y(HAIR_EXIT_XZ[0], HAIR_EXIT_XZ[1]) + 0.01, HAIR_EXIT_XZ[1]))
    axis_dir = (exit_pt - root).normalized()
    total_intradermal = (exit_pt - root).length

    # 1) Sculpted Front-Cutaway Outer Root Sheath & Follicular Bulb (C-profile revealing hair core!)
    n_sh = 38
    sheath_pts: list[Vector] = []
    sheath_r_out: list[float] = []
    sheath_r_in: list[float] = []
    for i in range(n_sh):
        t = i / (n_sh - 1)
        p = root + axis_dir * (t * total_intradermal * 0.96)
        p.z += 0.030 * math.sin(t * math.pi)
        bulb = 0.072 * math.exp(-((t - 0.10) / 0.11) ** 2)
        bulge = 0.018 * math.exp(-((t - 0.44) / 0.09) ** 2)
        r_o = lerp(0.064, 0.056, t) + bulb + bulge
        if t < 0.04:
            r_o *= 0.62 + 0.38 * (t / 0.04)
        r_i = max(0.028, r_o - 0.024)
        sheath_pts.append(p)
        sheath_r_out.append(r_o)
        sheath_r_in.append(r_i)

    # Build C-section cutaway sheath open toward +Z so dark hair root gleams inside!
    n_arc = 14
    ang_s = 0.28 * math.pi
    ang_e = 1.72 * math.pi
    tangents, u_list, v_list = compute_bishop_frames(sheath_pts, Vector((0.0, 0.0, 1.0)))
    c_rings = []
    for i in range(n_sh):
        c = sheath_pts[i]
        # Force U toward +Z so cutaway always faces camera cleanly
        t_dir = tangents[i]
        u_ax = (Vector((0.0, 0.0, 1.0)) - t_dir * t_dir.z).normalized()
        v_ax = t_dir.cross(u_ax).normalized()
        ro = sheath_r_out[i]
        ri = sheath_r_in[i]

        ring = []
        # Outer C-wall
        for j in range(n_arc + 1):
            ang = ang_s + (j / n_arc) * (ang_e - ang_s)
            nd = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            pt = c + nd * ro
            ring.append(bm.verts.new(pt))
            lit = max(0.0, min(1.0, 0.48 + 0.32 * nd.y + 0.36 * nd.z))
            col = lerp_rgb(col_sheath_shd, col_sheath_mid, min(1.0, lit * 1.24))
            col = lerp_rgb(col, col_sheath_hi, smoothstep(0.58, 1.0, lit) * 0.70)
            vc.append(col)
        # Inner C-wall (reversed)
        for j in range(n_arc, -1, -1):
            ang = ang_s + (j / n_arc) * (ang_e - ang_s)
            nd = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            pt = c + nd * ri
            ring.append(bm.verts.new(pt))
            is_lip = (j == 0 or j == n_arc)
            vc.append(col_sheath_rim if is_lip else col_sheath_shd)
        c_rings.append(ring)

    rlen = len(c_rings[0])
    for i in range(n_sh - 1):
        rA = c_rings[i]
        rB = c_rings[i + 1]
        for j in range(rlen):
            jn = (j + 1) % rlen
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    # Rounded base bulb cap closing the bottom of the follicle neatly
    v_bulb_bot = bm.verts.new(sheath_pts[0] - tangents[0] * 0.048)
    vc.append(col_sheath_mid)
    for j in range(rlen):
        jn = (j + 1) % rlen
        bm.faces.new((c_rings[0][jn], c_rings[0][j], v_bulb_bot))

    # 2) Glossy Tapered Hair Shaft emerging from deep bulb papilla smoothly above the epidermis!
    # Height carefully capped around Y ≈ +1.82 so overall model stays compact (~3.45 tall, zero cropping!)
    n_shaft = 44
    shaft_pts: list[Vector] = []
    shaft_rads: list[float] = []
    for i in range(n_shaft):
        t = i / (n_shaft - 1)
        if t <= 0.68:
            f = t / 0.68
            p = root + axis_dir * (f * total_intradermal)
            p.z += 0.032 * math.sin(f * math.pi) + 0.012
            # Slight rounded root base inside follicle bulb
            bulb_core = 0.022 * math.exp(-((f - 0.08) / 0.09) ** 2)
            r = lerp(0.030, 0.026, f) + bulb_core
        else:
            f = (t - 0.68) / 0.32
            p = exit_pt + axis_dir * (f * 0.56)
            p.x += 0.075 * (f ** 1.65)
            p.z += 0.012 + 0.020 * math.sin(f * math.pi * 0.6)
            r = 0.026 * (1.0 - 0.84 * (f ** 1.30))
        shaft_pts.append(p)
        shaft_rads.append(max(0.0042, r))

    def hair_color(s: float, n_dir: Vector, pt: Vector):
        lit = max(0.0, min(1.0, 0.48 + 0.34 * n_dir.y + 0.38 * n_dir.z))
        c = lerp_rgb(col_hair_shd, col_hair_mid, min(1.0, lit * 1.24))
        c = lerp_rgb(c, col_hair_hi, smoothstep(0.58, 1.0, lit) * 0.80)
        return c

    append_organic_tube(
        bm, vc, shaft_pts, shaft_rads, [i / (n_shaft - 1) for i in range(n_shaft)],
        color_at_uv_fn=hair_color,
        ring_steps=14,
        organic_amp=0.0005,
        cap_start=True,
        cap_end=True,
    )

    # 3) Fusiform Striated Arrector Pili Smooth Muscle Band (bulge -> papillary dermis under epidermis)
    bulge_attach = root + axis_dir * (total_intradermal * 0.42) + Vector((0.038, 0.0, 0.032))
    muscle_ctrl = [
        (bulge_attach.x,        bulge_attach.y,        bulge_attach.z),
        (bulge_attach.x + 0.14, bulge_attach.y + 0.22, bulge_attach.z + 0.045),
        (bulge_attach.x + 0.29, bulge_attach.y + 0.47, bulge_attach.z + 0.042),
        (bulge_attach.x + 0.41, bulge_attach.y + 0.68, bulge_attach.z + 0.012),
    ]
    muscle_rads = [0.026, 0.044, 0.039, 0.022]
    m_pts, m_rads, m_us = sample_catmull(muscle_ctrl, muscle_rads, samples_per_seg=10)

    def muscle_color(s: float, n_dir: Vector, pt: Vector):
        lit = max(0.0, min(1.0, 0.48 + 0.32 * n_dir.y + 0.38 * n_dir.z))
        fascicle = 0.5 + 0.5 * math.sin(pt.x * 30.0 - pt.y * 22.0)
        c = lerp_rgb(col_muscle_shd, col_muscle_mid, min(1.0, lit * 1.24))
        c = lerp_rgb(c, col_muscle_hi, smoothstep(0.56, 1.0, lit) * 0.72)
        return scale_rgb(c, 0.93 + 0.12 * fascicle)

    append_organic_tube(
        bm, vc, m_pts, m_rads, m_us,
        color_at_uv_fn=muscle_color,
        ring_steps=12,
        organic_amp=0.0026,
        organic_freq=30.0,
        cap_start=True,
        cap_end=True,
    )

    # 4) Sculpted Sebaceous Gland Acinar Cluster tucked cleanly ABOVE the arrector pili (zero muscle clipping!)
    seb_base = root + axis_dir * (total_intradermal * 0.72) + Vector((0.088, 0.035, 0.042))
    seb_lobes = [
        (Vector((0.000,  0.000,  0.000)), (0.072, 0.064, 0.056)),
        (Vector((0.062,  0.044,  0.014)), (0.066, 0.058, 0.052)),
        (Vector((0.072, -0.020,  0.008)), (0.054, 0.048, 0.044)),
        (Vector((0.026,  0.078,  0.004)), (0.056, 0.050, 0.045)),
        (Vector((0.114,  0.026, -0.004)), (0.048, 0.044, 0.040)),
    ]
    for s_idx, (off, rads) in enumerate(seb_lobes):
        c_pos = seb_base + off
        rx, ry, rz = rads
        u_segs, v_segs = 10, 7

        def seb_shade(d: Vector):
            lit = max(0.0, min(1.0, 0.48 + 0.34 * d.y + 0.36 * d.z))
            col = lerp_rgb(col_sebum_shd, col_sebum_mid, min(1.0, lit * 1.24))
            return lerp_rgb(col, col_sebum_hi, smoothstep(0.60, 1.0, lit) * 0.72)

        def seb_deform(d: Vector):
            w = 1.0 + 0.07 * math.sin(d.x * 3.2 + s_idx) * math.cos(d.y * 2.9)
            return c_pos + Vector((d.x * rx, d.y * ry, d.z * rz)) * w

        top_v = bm.verts.new(seb_deform(Vector((0.0, 1.0, 0.0))))
        vc.append(seb_shade(Vector((0.0, 1.0, 0.0))))
        s_rings = []
        for iv in range(1, v_segs):
            th = (iv / v_segs) * math.pi
            st, ct = math.sin(th), math.cos(th)
            ring = []
            for iu in range(u_segs):
                ph = (iu / u_segs) * 2.0 * math.pi
                d = Vector((st * math.cos(ph), ct, st * math.sin(ph)))
                ring.append(bm.verts.new(seb_deform(d)))
                vc.append(seb_shade(d))
            s_rings.append(ring)
        bot_v = bm.verts.new(seb_deform(Vector((0.0, -1.0, 0.0))))
        vc.append(seb_shade(Vector((0.0, -1.0, 0.0))))
        for iu in range(u_segs):
            iun = (iu + 1) % u_segs
            bm.faces.new((top_v, s_rings[0][iun], s_rings[0][iu]))
        for r_i in range(len(s_rings) - 1):
            for iu in range(u_segs):
                iun = (iu + 1) % u_segs
                bm.faces.new((s_rings[r_i][iu], s_rings[r_i][iun], s_rings[r_i + 1][iun], s_rings[r_i + 1][iu]))
        for iu in range(u_segs):
            iun = (iu + 1) % u_segs
            bm.faces.new((bot_v, s_rings[-1][iu], s_rings[-1][iun]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Arrector_Pili_Hair")
    bm.to_mesh(mesh)
    bm.free()
    apply_vertex_colors(mesh, vc)

    obj = bpy.data.objects.new("Arrector_Pili_Hair", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)

    set_origin_preserve_world(obj, HAIR_BULB_ROOT)
    return obj


# =============================================================================
# Master Scene Assembly & GLB Export
# =============================================================================

def build_skin(output_path: str):
    clear_scene()

    mat_epidermis = make_vertex_color_material(
        "Mat_Epidermis_Sandstone",
        roughness=0.58,
        coat=0.06,
        coat_roughness=0.42,
        specular=0.30,
    )
    mat_dermis = make_vertex_color_material(
        "Mat_Dermis_RosePeach",
        roughness=0.52,
        coat=0.14,
        coat_roughness=0.32,
        specular=0.38,
    )
    mat_fat = make_vertex_color_material(
        "Mat_Subcutaneous_Adipose",
        roughness=0.44,
        coat=0.22,
        coat_roughness=0.26,
        specular=0.42,
    )
    mat_capillary = make_vertex_color_material(
        "Mat_Dermal_Capillaries",
        roughness=0.36,
        coat=0.28,
        coat_roughness=0.20,
        specular=0.46,
    )
    mat_sweat = make_vertex_color_material(
        "Mat_Sweat_Gland_Teal",
        roughness=0.32,
        alpha=0.92,
        coat=0.34,
        coat_roughness=0.18,
        specular=0.48,
    )
    mat_hair = make_vertex_color_material(
        "Mat_Arrector_Pili_Hair",
        roughness=0.44,
        coat=0.20,
        coat_roughness=0.28,
        specular=0.42,
    )

    objs = [
        build_epidermis_layer(mat_epidermis),
        build_dermis_layer(mat_dermis),
        build_subcutaneous_fat(mat_fat),
        build_dermal_capillary_loops(mat_capillary),
        build_sweat_gland_coil(mat_sweat),
        build_arrector_pili_hair(mat_hair),
    ]

    min_co = Vector((1e9, 1e9, 1e9))
    max_co = Vector((-1e9, -1e9, -1e9))
    total_verts = 0
    for o in objs:
        total_verts += len(o.data.vertices)
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            min_co.x = min(min_co.x, wc.x)
            min_co.y = min(min_co.y, wc.y)
            min_co.z = min(min_co.z, wc.z)
            max_co.x = max(max_co.x, wc.x)
            max_co.y = max(max_co.y, wc.y)
            max_co.z = max(max_co.z, wc.z)
        print(
            f"  Mesh {o.name:24s} | verts={len(o.data.vertices):6d} | "
            f"origin=({o.location.x:+.2f}, {o.location.y:+.2f}, {o.location.z:+.2f})"
        )

    dims = max_co - min_co
    print(
        f"[NH MNK] Skin Block Bounds: X=[{min_co.x:+.2f}, {max_co.x:+.2f}] "
        f"Y=[{min_co.y:+.2f}, {max_co.y:+.2f}] Z=[{min_co.z:+.2f}, {max_co.z:+.2f}] "
        f"-> size=({dims.x:.2f} x {dims.y:.2f} x {dims.z:.2f}), total_verts={total_verts}"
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
    print(f"[NH MNK] Exported high-craft Skin GLB -> {output_path} ({size_kb:.1f} KB)")


# =============================================================================
# Headless Preview Renderer (Front Overview + 35° Oblique Close-up on #F6F5F0)
# =============================================================================

def look_at_matrix(cam_pos: Vector, target: Vector, world_up: Vector = Vector((0.0, 1.0, 0.0))) -> Matrix:
    forward = (target - cam_pos).normalized()
    right = forward.cross(world_up).normalized()
    up = right.cross(forward).normalized()
    return Matrix((
        (right.x, up.x, -forward.x, cam_pos.x),
        (right.y, up.y, -forward.y, cam_pos.y),
        (right.z, up.z, -forward.z, cam_pos.z),
        (0.0,     0.0,  0.0,        1.0),
    ))


def setup_preview_studio():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 36
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 768
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"

    world = bpy.data.worlds.new("AtlasPaperWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_to_linear("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.86

    def add_area_light(name, loc, target, energy, size, color_hex):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = hex_to_linear(color_hex)
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.matrix_world = look_at_matrix(Vector(loc), Vector(target))

    add_area_light("KeyLight", (4.6, 5.4, 5.8), (0.0, 0.0, 0.2), 340.0, 5.5, "#FFF7EC")
    add_area_light("FillLight", (-5.2, -1.0, 4.4), (0.0, 0.0, 0.2), 175.0, 6.2, "#D9ECF2")
    add_area_light("RimLight", (0.2, 4.4, -5.2), (0.0, 0.0, 0.2), 165.0, 4.5, "#F7DEC7")


def render_preview(preview_path: str, cam_pos: tuple, target: tuple, fov_deg: float = 40.0):
    scene = bpy.context.scene
    if scene.world is None:
        setup_preview_studio()

    cam_obj = bpy.data.objects.get("PreviewCam")
    if cam_obj is None:
        cam_data = bpy.data.cameras.new("PreviewCam")
        cam_data.lens_unit = "FOV"
        cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
        bpy.context.collection.objects.link(cam_obj)
        scene.camera = cam_obj

    cam_obj.data.angle = math.radians(fov_deg)
    cam_obj.matrix_world = look_at_matrix(Vector(cam_pos), Vector(target), Vector((0.0, 1.0, 0.0)))

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered preview -> {preview_path}")


if __name__ == "__main__":
    argv = sys.argv
    user_args = argv[argv.index("--") + 1 :] if "--" in argv else []

    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "skin.glb")
    )
    preview_front = None
    preview_closeup = None

    i = 0
    while i < len(user_args):
        arg = user_args[i]
        if arg == "--preview" and i + 1 < len(user_args):
            preview_front = user_args[i + 1]
            i += 2
        elif arg == "--preview-closeup" and i + 1 < len(user_args):
            preview_closeup = user_args[i + 1]
            i += 2
        elif not arg.startswith("--"):
            out = arg
            i += 1
        else:
            i += 1

    build_skin(out)

    if preview_front:
        # Balanced front-elevated museum overview showing epidermal surface + full cutaway with generous margins
        render_preview(preview_front, cam_pos=(0.0, 1.85, 7.65), target=(0.0, 0.05, 0.0), fov_deg=38.0)
    if preview_closeup:
        # 35° oblique close-up on the dermal capillary loops, sweat gland coil & spiral sweat pore!
        render_preview(preview_closeup, cam_pos=(3.15, 1.55, 4.15), target=(0.56, 0.24, 0.56), fov_deg=37.0)
