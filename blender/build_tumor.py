"""
NH MNK - Procedural 3D Epithelial Carcinogenesis, Basement Membrane Breach & Microenvironment (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas histological cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior Histological Section, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Apical / Luminal Surface (Up): Orderly epithelial sheet + central atypical/CIS mound rising upward
  -  0 = Basement Membrane (Midline): Luminous golden-ochre basal lamina dividing epithelium (+Y) from stroma (-Y)
  - -Y = Basal / Stromal Connective Tissue (Down): Collagenous lamina propria, deep capillary-venule arcade, lymphatic & patrolling CD8+ T cells
  - -X / +X = Lateral flanking normal epithelium (reference comparison on both sides of the central lesion!)
  - +Z = Anterior Cutaway Section facing the camera

Exact 10 Named Meshes:
  1. Stroma_Tissue_Block        (origin [0, 0, 0])          - Rounded beveled connective tissue stroma with collagen ridges & central recess
  2. Basement_Membrane_Intact   (origin [0, 0, 0])          - Flanking golden collagen-IV basal lamina ribbons + posterior continuous sheet
  3. Basement_Membrane_Breach   (origin [0, -0.01, 0.58])   - Central anterior basement membrane bridge (dissolves dynamically under MMP secretion)
  4. Normal_Epithelium_Layer    (origin [0, 0, 0])          - Orderly columnar epithelial cells with uniform basal nuclei flanking the lesion
  5. Tumor_Atypia_Cluster       (origin [0, 0.42, 0.54])    - Central dysplastic / CIS crowded cell nest with enlarged hyperchromatic nuclei
  6. Invasive_Tumor_Tongue      (origin [0, -0.02, 0.58])   - MMP-driven invasive carcinoma cords protruding downward through the breach
  7. Stromal_Capillary_Bed      (origin [0, 0, 0])          - Deep arterial-to-venous capillary arcade (#B84A39 -> #3A6B7C) + stromal lymphatic
  8. Angiogenesis_Sprouts       (origin [0, -0.88, 0.56])   - Tortuous VEGF-hijacked neo-vessels sprouting upward from parent capillary to tumor
  9. Immune_T_Cells             (origin [0, -0.52, 0.72])   - Sculpted patrolling CD8+ cytotoxic T-lymphocytes in the stromal border
 10. PDL1_Shield_Shell          (origin [0, 0.14, 0.58])    - Translucent PD-L1 immune-checkpoint cloak wrapping the invasive margin

Three.js Anchors & Particle Curves (Blender XYZ == Three.js XYZ):
  - Normal Epithelium (-X):     [-1.38,  0.42,  0.64]
  - Central Tumor Nest:         [ 0.00,  0.62,  0.64]
  - Basement Membrane Breach:   [ 0.00, -0.01,  0.94]
  - Invasive Front:             [ 0.00, -0.44,  0.68]
  - Deep Stromal Capillary:     [-1.18, -0.96,  0.64]
  - Angiogenesis Sprouts:       [ 0.36, -0.58,  0.66]
  - Patrolling CD8+ T Cells:    [-0.64, -0.46,  0.76]
  - Metastasis Intravasation:   [(0.02, -0.22, 0.66), (0.14, -0.62, 0.64), (0.48, -0.92, 0.62), (1.28, -0.94, 0.56), (1.92, -0.92, 0.42)]
  - VEGF Chemotaxis Plume:      [(0.00, -0.18, 0.66), (0.18, -0.48, 0.64), (0.04, -0.78, 0.60)]
  - Stromal Blood Flow Curve:   [(-1.98, -0.96, 0.52), (-1.15, -0.92, 0.66), (0.00, -0.95, 0.64), (1.15, -0.93, 0.62), (1.98, -0.96, 0.48)]

5-Step Camera Presets (Three.js):
  - Step 01 (Orderly Epithelium & p53 Brake):   pos (-0.55,  0.58, 5.15), target (-0.18,  0.22, 0.38)
  - Step 02 (Basement Membrane & CIS Boundary): pos ( 0.18,  0.32, 4.45), target ( 0.00,  0.14, 0.55)
  - Step 03 (MMP Breach, VEGF & Metastasis):    pos ( 0.65, -0.22, 4.75), target ( 0.14, -0.28, 0.48)
  - Step 04 (PD-L1 Camouflage & T-Cell Evasion):pos (-0.82, -0.18, 4.65), target (-0.12, -0.18, 0.52)
  - Step 05 (Global Staging & Early Screening): pos ( 0.28,  0.28, 5.85), target ( 0.00, -0.06, 0.28)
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


def sample_curve(ctrl_pts: list, steps: int = 26) -> list[Vector]:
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
    ring_steps: int = 14,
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


def add_sculpted_box(
    bm: bmesh.types.BMesh,
    x0: float,
    x1: float,
    y0: float,
    y1: float,
    z0: float,
    z1: float,
    nx: int,
    ny: int,
    nz: int,
    bevel: float = 0.08,
    mat_front: int = 0,
    mat_other: int = 1,
    deform_fn=None,
):
    """Creates a subdivided rounded-edge histological tissue slab with optional organic relief."""
    cx = 0.5 * (x0 + x1)
    cy = 0.5 * (y0 + y1)
    cz = 0.5 * (z0 + z1)
    hx = 0.5 * (x1 - x0)
    hy = 0.5 * (y1 - y0)
    hz = 0.5 * (z1 - z0)

    def round_pt(p: Vector) -> Vector:
        dx = p.x - cx
        dy = p.y - cy
        dz = p.z - cz
        ix = max(0.0, hx - bevel)
        iy = max(0.0, hy - bevel)
        iz = max(0.0, hz - bevel)
        qx = clamp(dx, -ix, ix)
        qy = clamp(dy, -iy, iy)
        qz = clamp(dz, -iz, iz)
        off = Vector((dx - qx, dy - qy, dz - qz))
        if off.length > 1e-6:
            # Super-ellipsoid blend for crisp architectural bevel without harsh corners
            nx_o = off.x / max(bevel, 1e-4)
            ny_o = off.y / max(bevel, 1e-4)
            nz_o = off.z / max(bevel, 1e-4)
            norm = (abs(nx_o) ** 2.6 + abs(ny_o) ** 2.6 + abs(nz_o) ** 2.6) ** (1.0 / 2.6)
            if norm > 1.0:
                off /= norm
        res = Vector((cx + qx + off.x, cy + qy + off.y, cz + qz + off.z))
        if deform_fn:
            res = deform_fn(res)
        return res

    # Build a clean closed grid using a temporary subdivided cube
    tmp = bmesh.new()
    bmesh.ops.create_cube(tmp, size=1.0)
    # Subdivide via loop cuts along X, Y, Z by sampling an exact 6-face stitched grid
    tmp.free()

    # Exact stitched boundary-vertex lattice (shared vertices on edges -> manifold & smooth)
    vert_cache = {}

    def get_v(ix: int, iy: int, iz: int):
        key = (ix, iy, iz)
        if key not in vert_cache:
            px = lerp(x0, x1, ix / nx)
            py = lerp(y0, y1, iy / ny)
            pz = lerp(z0, z1, iz / nz)
            vert_cache[key] = bm.verts.new(round_pt(Vector((px, py, pz))))
        return vert_cache[key]

    # +Z (Front Cutaway Face)
    for ix in range(nx):
        for iy in range(ny):
            f = bm.faces.new((
                get_v(ix, iy, nz),
                get_v(ix + 1, iy, nz),
                get_v(ix + 1, iy + 1, nz),
                get_v(ix, iy + 1, nz),
            ))
            f.material_index = mat_front

    # -Z (Back Face)
    for ix in range(nx):
        for iy in range(ny):
            f = bm.faces.new((
                get_v(ix + 1, iy, 0),
                get_v(ix, iy, 0),
                get_v(ix, iy + 1, 0),
                get_v(ix + 1, iy + 1, 0),
            ))
            f.material_index = mat_other

    # +Y (Top Face)
    for ix in range(nx):
        for iz in range(nz):
            f = bm.faces.new((
                get_v(ix, ny, iz + 1),
                get_v(ix + 1, ny, iz + 1),
                get_v(ix + 1, ny, iz),
                get_v(ix, ny, iz),
            ))
            f.material_index = mat_other

    # -Y (Bottom Face)
    for ix in range(nx):
        for iz in range(nz):
            f = bm.faces.new((
                get_v(ix, 0, iz),
                get_v(ix + 1, 0, iz),
                get_v(ix + 1, 0, iz + 1),
                get_v(ix, 0, iz + 1),
            ))
            f.material_index = mat_other

    # +X (Right Face)
    for iy in range(ny):
        for iz in range(nz):
            f = bm.faces.new((
                get_v(nx, iy, iz + 1),
                get_v(nx, iy, iz),
                get_v(nx, iy + 1, iz),
                get_v(nx, iy + 1, iz + 1),
            ))
            f.material_index = mat_other

    # -X (Left Face)
    for iy in range(ny):
        for iz in range(nz):
            f = bm.faces.new((
                get_v(0, iy, iz),
                get_v(0, iy, iz + 1),
                get_v(0, iy + 1, iz + 1),
                get_v(0, iy + 1, iz),
            ))
            f.material_index = mat_other


def add_epithelial_columnar_cell(
    bm: bmesh.types.BMesh,
    center: Vector,
    rx: float,
    ry: float,
    rz: float,
    mat_cyto: int,
    mat_nuc: int,
    is_front_cut: bool = False,
    nuc_scale: float = 0.44,
    nuc_y_offset: float = -0.10,
):
    """
    Sculpts an organic columnar/cuboidal epithelial cell with slightly pinched waist,
    gently domed apical cap, and an embedded nucleus visible through a crisp front window on the front row.
    """
    def cyto_deform(p: Vector, theta: float, phi: float) -> Vector:
        # Gently squared-hexagonal packing profile + rounded apical dome
        ang_mod = 1.0 + 0.06 * math.cos(4.0 * theta)
        # Flatten bottom neatly onto basement membrane
        py = p.y
        if py < -ry * 0.65:
            py = lerp(py, -ry * 0.88, 0.45)
        # Subtle apical microvilli cushion
        if py > ry * 0.55:
            py += 0.014 * math.cos(3.0 * theta)
        px = p.x * ang_mod
        pz = p.z * ang_mod
        # On front cutaway row, carve a gentle shallow concave recess on +Z so the embedded nucleus sits proud and legible!
        if is_front_cut and pz > rz * 0.35:
            front_fac = smoothstep(rz * 0.35, rz * 0.98, pz)
            pz -= front_fac * rz * 0.34
        return Vector((px, py, pz))

    add_ellipsoid_to_bmesh(
        bm,
        center,
        rx,
        ry,
        rz,
        u_steps=16,
        v_steps=11,
        mat_idx=mat_cyto,
        deform_fn=cyto_deform,
    )

    # Embedded uniform basal nucleus (visible cleanly in front cutaway cells)
    if is_front_cut:
        nuc_c = center + Vector((0.0, nuc_y_offset, rz * 0.56))
        add_ellipsoid_to_bmesh(
            bm,
            nuc_c,
            rx * nuc_scale * 0.92,
            ry * nuc_scale * 0.72,
            rz * 0.34,
            u_steps=14,
            v_steps=9,
            mat_idx=mat_nuc,
        )


# =============================================================================
# Shared Origins (Must Match OrganViewport.tsx)
# =============================================================================

BREACH_ORIGIN = Vector((0.0, -0.01, 0.58))
TUMOR_CLUSTER_ORIGIN = Vector((0.0, 0.42, 0.56))
INVASION_ORIGIN = Vector((0.0, -0.02, 0.76))
ANGIO_ORIGIN = Vector((0.0, -0.92, 0.84))
TCELL_ORIGIN = Vector((0.0, -0.52, 0.90))
PDL1_ORIGIN = Vector((0.0, 0.16, 0.58))


# =============================================================================
# 1. Stroma_Tissue_Block (Connective Tissue Lamina Propria + Fibrous Relief)
# =============================================================================

def build_stroma_tissue_block(mat_stroma_cut, mat_stroma_outer, mat_collagen_fiber):
    bm = bmesh.new()

    def stroma_deform(p: Vector) -> Vector:
        # Subtle organic collagen wave on the front cutaway (+Z)
        if p.z > 0.45:
            wave = (
                0.018 * math.sin(p.x * 3.8 + p.y * 5.2)
                + 0.012 * math.cos(p.x * 6.5 - p.y * 4.0)
            )
            # Carve a clean shallow histological recess in the central upper stroma (-0.65..+0.65, y>-0.76)
            # AND along the deep vessel channel (y ~ -0.95) so vessels & invasive front sit crisply proud with zero clipping!
            inv_pocket = (
                math.exp(-((p.x / 0.58) ** 2))
                * smoothstep(-0.84, -0.14, p.y)
                * smoothstep(0.45, 0.86, p.z)
            )
            vessel_groove = (
                math.exp(-(((p.y + 0.95) / 0.14) ** 2))
                * smoothstep(0.55, 0.86, p.z)
            )
            p.z += wave - 0.14 * inv_pocket - 0.10 * vessel_groove
        return p

    add_sculpted_box(
        bm,
        x0=-2.05,
        x1=2.05,
        y0=-1.45,
        y1=-0.06,
        z0=-0.95,
        z1=0.82,
        nx=28,
        ny=14,
        nz=10,
        bevel=0.09,
        mat_front=0,
        mat_other=1,
        deform_fn=stroma_deform,
    )

    # Sculpted wavy dermal/stromal collagen bundles embedded along front cutaway face (cleanly clear of T cells!)
    fiber_paths = [
        [(-1.88, -0.26, 0.82), (-1.42, -0.22, 0.83), (-0.98, -0.28, 0.82)],
        [( 0.98, -0.26, 0.82), ( 1.44, -0.22, 0.83), ( 1.88, -0.28, 0.82)],
        [(-1.86, -0.60, 0.82), (-1.40, -0.54, 0.83), (-1.06, -0.60, 0.82)],
        [( 1.06, -0.58, 0.82), ( 1.44, -0.52, 0.83), ( 1.86, -0.60, 0.82)],
        [(-1.78, -1.26, 0.81), (-0.65, -1.22, 0.83), ( 0.65, -1.28, 0.83), ( 1.78, -1.22, 0.81)],
    ]
    for path in fiber_paths:
        pts = sample_curve(path, steps=16)
        rads = [0.018 + 0.006 * math.sin((i / 16) * math.pi) for i in range(17)]
        add_tube_to_bmesh(bm, pts, rads, ring_steps=8, mat_idx=2)

    # A few spindle-shaped stromal fibroblasts sitting calmly in the lateral connective tissue
    fibroblasts = [
        Vector((-1.54, -0.40, 0.82)),
        Vector((-1.36, -0.74, 0.82)),
        Vector(( 1.38, -0.40, 0.82)),
        Vector(( 1.56, -0.74, 0.82)),
        Vector((-1.02, -1.25, 0.81)),
        Vector(( 1.04, -1.26, 0.81)),
    ]
    for idx, pos in enumerate(fibroblasts):
        rot = Matrix.Rotation((0.18 if idx % 2 == 0 else -0.22), 3, "Z")
        add_ellipsoid_to_bmesh(bm, pos, 0.14, 0.036, 0.034, u_steps=12, v_steps=8, mat_idx=2, rot_mat=rot)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Stroma_Tissue_Block")
    bm.to_mesh(mesh)
    bm.free()

    def stroma_vcol(co, nrm, mi):
        if mi == 0:
            striation = 0.055 * math.sin(co.y * 18.0 + co.x * 2.5) + 0.03 * math.cos(co.x * 9.0)
            depth_fade = lerp(0.88, 1.00, smoothstep(-1.45, -0.10, co.y))
            v = clamp(depth_fade + striation, 0.78, 1.0)
            return (v, v * 0.96, v * 0.92)
        elif mi == 1:
            v = lerp(0.84, 0.96, smoothstep(-1.45, -0.06, co.y))
            return (v, v * 0.95, v * 0.90)
        else:
            return (0.98, 0.93, 0.86)

    apply_vertex_color_fn(mesh, stroma_vcol)
    obj = bpy.data.objects.new("Stroma_Tissue_Block", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_stroma_cut)
    obj.data.materials.append(mat_stroma_outer)
    obj.data.materials.append(mat_collagen_fiber)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2 & 3. Basement_Membrane_Intact & Basement_Membrane_Breach (The Dividing Line!)
# =============================================================================

def bm_ripple(p: Vector) -> Vector:
    p.y += 0.012 * math.sin(p.x * 4.8) * math.cos(p.z * 3.6)
    return p


def build_basement_membrane_intact(mat_bm, mat_bm_edge):
    bm = bmesh.new()

    # Left flanking intact basement membrane ribbon (x: -2.07 .. -0.58, full depth)
    add_sculpted_box(
        bm, -2.07, -0.58, -0.075, 0.055, -0.96, 0.91,
        nx=12, ny=3, nz=10, bevel=0.032, mat_front=1, mat_other=0, deform_fn=bm_ripple
    )
    # Right flanking intact basement membrane ribbon (x: +0.58 .. +2.07, full depth)
    add_sculpted_box(
        bm, 0.58, 2.07, -0.075, 0.055, -0.96, 0.91,
        nx=12, ny=3, nz=10, bevel=0.032, mat_front=1, mat_other=0, deform_fn=bm_ripple
    )
    # Central posterior basement membrane backing (x: -0.60 .. +0.60, z: -0.96 .. +0.20)
    add_sculpted_box(
        bm, -0.60, 0.60, -0.075, 0.055, -0.96, 0.22,
        nx=10, ny=3, nz=6, bevel=0.028, mat_front=0, mat_other=0, deform_fn=bm_ripple
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Basement_Membrane_Intact")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Basement_Membrane_Intact", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bm)
    obj.data.materials.append(mat_bm_edge)
    smooth_mesh(obj)
    return obj


def build_basement_membrane_breach(mat_bm_breach):
    """Central anterior basement membrane bridge that dissolves under MMP enzymes."""
    bm = bmesh.new()
    add_sculpted_box(
        bm,
        x0=-0.60,
        x1=0.60,
        y0=-0.075,
        y1=0.055,
        z0=0.20,
        z1=0.92,
        nx=12,
        ny=3,
        nz=6,
        bevel=0.028,
        mat_front=0,
        mat_other=0,
        deform_fn=bm_ripple,
    )
    # Shift vertices into BREACH_ORIGIN local space so Three.js can scale cleanly around center!
    for v in bm.verts:
        v.co -= BREACH_ORIGIN

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Basement_Membrane_Breach")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Basement_Membrane_Breach", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = BREACH_ORIGIN
    obj.data.materials.append(mat_bm_breach)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Normal_Epithelium_Layer (Orderly Polarized Columnar Cells + Uniform Nuclei)
# =============================================================================

def build_normal_epithelium_layer(mat_epi_cyto, mat_epi_nuc):
    bm = bmesh.new()

    # 3 tidy depth rows of uniform, polarized columnar epithelial cells
    # Front cutaway row (z = 0.65) reveals crisp uniform basal nuclei; mid & back rows fill out 3D histological depth
    row_configs = [
        (0.65, True),    # Front cutaway row (nuclei visible)
        (0.10, False),   # Middle row
        (-0.52, False),  # Back row
    ]

    x_cols = [-1.84, -1.48, -1.12, -0.78, 0.78, 1.12, 1.48, 1.84]
    center_back_cols = [-0.42, -0.06, 0.30, 0.62]

    for rz_pos, is_front in row_configs:
        for ix, xc in enumerate(x_cols):
            # Very slight organic height variation (< 3%) so it feels living yet unmistakably orderly
            h = 0.34 + 0.008 * math.sin(ix * 1.7 + rz_pos)
            add_epithelial_columnar_cell(
                bm,
                Vector((xc, 0.06 + h, rz_pos)),
                rx=0.175,
                ry=h,
                rz=0.22,
                mat_cyto=0,
                mat_nuc=1,
                is_front_cut=is_front,
                nuc_scale=0.45,
                nuc_y_offset=-0.10,
            )

    # Fill the back row behind the central lesion so the tissue block looks lush & complete from oblique angles
    for ix, xc in enumerate([-0.42, -0.14, 0.14, 0.42]):
        add_epithelial_columnar_cell(
            bm,
            Vector((xc, 0.40, -0.52)),
            rx=0.165,
            ry=0.34,
            rz=0.22,
            mat_cyto=0,
            mat_nuc=1,
            is_front_cut=False,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Normal_Epithelium_Layer")
    bm.to_mesh(mesh)
    bm.free()

    def epi_vcol(co, nrm, mi):
        if mi == 0:
            apical = smoothstep(0.05, 0.78, co.y)
            v = lerp(0.88, 1.00, apical)
            return (v, v * 0.95, v * 0.93)
        else:
            return (0.94, 0.90, 0.98)

    apply_vertex_color_fn(mesh, epi_vcol)
    obj = bpy.data.objects.new("Normal_Epithelium_Layer", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_epi_cyto)
    obj.data.materials.append(mat_epi_nuc)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Tumor_Atypia_Cluster (Central Dysplastic / CIS Crowded Nest with Giant Nuclei)
# =============================================================================

def build_tumor_atypia_cluster(mat_tumor_cyto, mat_tumor_nuc):
    bm = bmesh.new()

    # Pleomorphic, unpolarized, crowded tumor cells piling upward above the normal epithelial ceiling (y ~ 0.08..1.24)
    # Format: (x, y, z, rx, ry, rz, rot_z, show_giant_nuc)
    tumor_cells = [
        # Basal crowded tier right atop the central basement membrane
        (-0.46, 0.28, 0.62, 0.18, 0.20, 0.21,  0.22, True),
        (-0.15, 0.26, 0.64, 0.19, 0.21, 0.22, -0.18, True),
        ( 0.17, 0.27, 0.63, 0.19, 0.20, 0.21,  0.28, True),
        ( 0.47, 0.29, 0.61, 0.18, 0.19, 0.21, -0.24, True),
        # Second disordered tier (loss of polarity, overlapping!)
        (-0.50, 0.56, 0.58, 0.19, 0.21, 0.21, -0.32, True),
        (-0.20, 0.58, 0.65, 0.21, 0.22, 0.23,  0.15, True),
        ( 0.14, 0.55, 0.66, 0.22, 0.23, 0.22, -0.26, True),
        ( 0.46, 0.56, 0.59, 0.19, 0.20, 0.21,  0.30, True),
        # Upper CIS mound piling high above normal epithelial height (loss of contact inhibition)
        (-0.34, 0.85, 0.58, 0.20, 0.20, 0.21,  0.40, True),
        ( 0.00, 0.90, 0.63, 0.23, 0.22, 0.22, -0.12, True),
        ( 0.34, 0.84, 0.57, 0.19, 0.19, 0.21,  0.25, True),
        (-0.12, 1.12, 0.54, 0.19, 0.18, 0.20, -0.35, True),
        ( 0.18, 1.10, 0.52, 0.18, 0.17, 0.19,  0.28, True),
        # Back fill depth cells so oblique 3D view looks volumetric & sculpted
        (-0.32, 0.34, 0.24, 0.20, 0.22, 0.22,  0.12, False),
        ( 0.02, 0.36, 0.22, 0.22, 0.24, 0.23, -0.20, False),
        ( 0.34, 0.34, 0.24, 0.20, 0.22, 0.22,  0.18, False),
        (-0.22, 0.68, 0.24, 0.21, 0.22, 0.22, -0.25, False),
        ( 0.16, 0.70, 0.22, 0.22, 0.22, 0.22,  0.22, False),
        ( 0.00, 0.96, 0.24, 0.20, 0.19, 0.20,  0.10, False),
    ]

    for idx, (cx, cy, cz, rx, ry, rz, rot_z, show_nuc) in enumerate(tumor_cells):
        rot = Matrix.Rotation(rot_z, 3, "Z")

        def atypia_deform(p: Vector, theta: float, phi: float, seed=idx, front=show_nuc) -> Vector:
            bump = (
                0.024 * math.sin(theta * 3.0 + phi * 2.0 + seed)
                + 0.016 * math.cos(theta * 5.0 - phi * 3.0 + seed * 1.7)
            )
            q = p * (1.0 + bump)
            # Gently flatten anterior cutaway face so the enlarged hyperchromatic nucleus sits crisp & smooth
            if front and q.z > rz * 0.35:
                ff = smoothstep(rz * 0.35, rz * 0.98, q.z)
                q.z -= ff * rz * 0.30
            return q

        local_c = Vector((cx, cy, cz)) - TUMOR_CLUSTER_ORIGIN
        add_ellipsoid_to_bmesh(
            bm,
            local_c,
            rx,
            ry,
            rz,
            u_steps=16,
            v_steps=11,
            mat_idx=0,
            deform_fn=atypia_deform,
            rot_mat=rot,
        )
        # Enlarged hyperchromatic pleomorphic nucleus (high N:C ratio!) protruding cleanly on anterior cutaway
        if show_nuc:
            nuc_off = Vector((0.015 * math.sin(idx * 2.3), 0.012 * math.cos(idx * 1.9), rz * 0.56))
            add_ellipsoid_to_bmesh(
                bm,
                local_c + nuc_off,
                rx * 0.56,
                ry * 0.54,
                rz * 0.36,
                u_steps=14,
                v_steps=9,
                mat_idx=1,
                rot_mat=rot,
            )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Tumor_Atypia_Cluster")
    bm.to_mesh(mesh)
    bm.free()

    def tumor_vcol(co, nrm, mi):
        if mi == 0:
            v = lerp(0.84, 1.00, smoothstep(-0.35, 0.72, co.y))
            return (v, v * 0.90, v * 0.92)
        else:
            return (0.92, 0.86, 0.98)

    apply_vertex_color_fn(mesh, tumor_vcol)
    obj = bpy.data.objects.new("Tumor_Atypia_Cluster", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = TUMOR_CLUSTER_ORIGIN
    obj.data.materials.append(mat_tumor_cyto)
    obj.data.materials.append(mat_tumor_nuc)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Invasive_Tumor_Tongue (MMP-Driven Carcinoma Cords Piercing into Stroma)
# =============================================================================

def build_invasive_tumor_tongue(mat_inv_cyto, mat_inv_nuc):
    bm = bmesh.new()

    # Main invasive central tongue + two lateral infiltrating pseudopod buds pushing down from y=0.02 to y=-0.72
    cords = [
        # Central dominant infiltrating cord heading straight toward stromal vasculature
        ([(0.00, 0.04, 0.74), (0.04, -0.22, 0.80), (0.08, -0.48, 0.82), (0.12, -0.68, 0.82)], [0.20, 0.18, 0.15, 0.10]),
        # Left infiltrating pseudopod
        ([(-0.24, 0.02, 0.74), (-0.30, -0.22, 0.80), (-0.36, -0.44, 0.82)], [0.15, 0.13, 0.09]),
        # Right infiltrating pseudopod
        ([(0.26, 0.02, 0.74), (0.34, -0.20, 0.80), (0.40, -0.42, 0.82)], [0.14, 0.12, 0.08]),
    ]
    for ctrl, r_ctrl in cords:
        pts = [p - INVASION_ORIGIN for p in sample_curve(ctrl, steps=14)]
        rads = [catmull_rom_sample([(r, 0, 0) for r in r_ctrl], i / 14).x for i in range(15)]
        add_tube_to_bmesh(bm, pts, rads, ring_steps=12, mat_idx=0)

    # Individual invasive budding tumor cells & hyperchromatic giant nuclei along the invasive front
    buds = [
        ( 0.02, -0.20, 0.82, 0.14, 0.14, 0.14),
        (-0.28, -0.26, 0.82, 0.13, 0.13, 0.14),
        ( 0.30, -0.24, 0.82, 0.12, 0.13, 0.14),
        ( 0.07, -0.46, 0.84, 0.14, 0.15, 0.14),
        (-0.36, -0.46, 0.83, 0.11, 0.12, 0.12),
        ( 0.12, -0.66, 0.84, 0.12, 0.12, 0.12),
    ]
    for idx, (bx, by, bz, rx, ry, rz) in enumerate(buds):
        lc = Vector((bx, by, bz)) - INVASION_ORIGIN
        add_ellipsoid_to_bmesh(
            bm, lc, rx, ry, rz, u_steps=14, v_steps=10, mat_idx=0,
        )
        add_ellipsoid_to_bmesh(
            bm, lc + Vector((0.0, 0.0, rz * 0.65)), rx * 0.56, ry * 0.56, rz * 0.38,
            u_steps=12, v_steps=8, mat_idx=1,
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Invasive_Tumor_Tongue")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Invasive_Tumor_Tongue", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = INVASION_ORIGIN
    obj.data.materials.append(mat_inv_cyto)
    obj.data.materials.append(mat_inv_nuc)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Stromal_Capillary_Bed (Parent Arterial-Venous Vessel + Lymphatic Conduit)
# =============================================================================

def build_stromal_capillary_bed(mat_artery, mat_vein, mat_lymph):
    bm = bmesh.new()

    # Left half: Arterial inflow side (-X -> 0) resting cleanly proud along the front cutaway groove
    art_pts = sample_curve([
        (-2.02, -0.95, 0.74),
        (-1.42, -0.94, 0.84),
        (-0.70, -0.95, 0.85),
        ( 0.02, -0.95, 0.85),
    ], steps=22)
    add_tube_to_bmesh(bm, art_pts, [lerp(0.105, 0.095, i / 22) for i in range(23)], ring_steps=16, mat_idx=0)

    # Right half: Venular outflow side (0 -> +X) transitioning smoothly to deep slate-blue (#3A6B7C)
    vein_pts = sample_curve([
        (-0.02, -0.95, 0.85),
        ( 0.68, -0.95, 0.85),
        ( 1.40, -0.94, 0.84),
        ( 2.02, -0.95, 0.74),
    ], steps=22)
    add_tube_to_bmesh(bm, vein_pts, [lerp(0.096, 0.110, i / 22) for i in range(23)], ring_steps=16, mat_idx=1)

    # Secondary gentle stromal feeding branches left & right (cleanly visible on anterior cutaway)
    br_left = sample_curve([
        (-1.52, -0.94, 0.84),
        (-1.60, -0.68, 0.84),
        (-1.72, -0.44, 0.83),
    ], steps=14)
    add_tube_to_bmesh(bm, br_left, [lerp(0.044, 0.022, i / 14) for i in range(15)], ring_steps=10, mat_idx=0)

    br_right = sample_curve([
        ( 1.50, -0.94, 0.84),
        ( 1.62, -0.68, 0.84),
        ( 1.72, -0.42, 0.83),
    ], steps=14)
    add_tube_to_bmesh(bm, br_right, [lerp(0.044, 0.022, i / 14) for i in range(15)], ring_steps=10, mat_idx=1)

    # Delicate green-sage Stromal Lymphatic Vessel running along the lower cutaway border
    lymph_pts = sample_curve([
        (-1.98, -1.16, 0.74),
        (-1.02, -1.14, 0.83),
        ( 0.10, -1.13, 0.84),
        ( 1.08, -1.14, 0.83),
        ( 1.98, -1.16, 0.74),
    ], steps=24)
    lymph_r = [0.046 + 0.010 * abs(math.sin((i / 24) * math.pi * 4.0)) for i in range(25)]
    add_tube_to_bmesh(bm, lymph_pts, lymph_r, ring_steps=12, mat_idx=2)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Stromal_Capillary_Bed")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Stromal_Capillary_Bed", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    obj.data.materials.append(mat_vein)
    obj.data.materials.append(mat_lymph)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Angiogenesis_Sprouts (VEGF-Hijacked Tortuous Neo-Vessels Budding Upward)
# =============================================================================

def build_angiogenesis_sprouts(mat_neo_vessel):
    bm = bmesh.new()

    # Tortuous abnormal neo-angiogenic capillary sprouts budding upward from parent vessel (y=-0.94) to tumor front (y=-0.18)
    sprout_specs = [
        # Right-central tortuous feeding loop
        ([(0.32, -0.94, 0.87), (0.54, -0.74, 0.90), (0.36, -0.52, 0.91), (0.24, -0.32, 0.89), (0.14, -0.18, 0.86)],
         [0.046, 0.038, 0.033, 0.027, 0.020]),
        # Left-central tortuous feeding sprout
        ([(-0.34, -0.94, 0.87), (-0.50, -0.72, 0.90), (-0.30, -0.50, 0.91), (-0.16, -0.26, 0.87)],
         [0.044, 0.036, 0.030, 0.020]),
        # Cross-anastomosis leaky bridge hugging the invasive tip
        ([(-0.28, -0.54, 0.91), (0.04, -0.60, 0.92), (0.34, -0.52, 0.91)],
         [0.025, 0.028, 0.024]),
        # Secondary fine sprout climbing right margin
        ([(0.52, -0.74, 0.90), (0.64, -0.48, 0.89), (0.50, -0.24, 0.86)],
         [0.028, 0.024, 0.017]),
    ]

    for ctrl, r_ctrl in sprout_specs:
        pts = [p - ANGIO_ORIGIN for p in sample_curve(ctrl, steps=18)]
        rads = [catmull_rom_sample([(r, 0, 0) for r in r_ctrl], i / 18).x for i in range(19)]
        add_tube_to_bmesh(bm, pts, rads, ring_steps=12, mat_idx=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Angiogenesis_Sprouts")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Angiogenesis_Sprouts", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = ANGIO_ORIGIN
    obj.data.materials.append(mat_neo_vessel)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 9. Immune_T_Cells (Patrolling CD8+ Cytotoxic T-Lymphocytes in Stroma)
# =============================================================================

def build_immune_t_cells(mat_tcell_body, mat_tcell_receptor):
    bm = bmesh.new()

    # 7 patrolling CD8+ T cells stationed along the stromal patrol belt cleanly proud of collagen fibers
    tcell_positions = [
        Vector((-0.92, -0.38, 0.90)),
        Vector((-0.66, -0.54, 0.91)),
        Vector((-0.98, -0.74, 0.90)),
        Vector(( 0.84, -0.36, 0.90)),
        Vector(( 0.94, -0.68, 0.90)),
        Vector((-0.44, -0.78, 0.91)),
        Vector(( 0.56, -0.78, 0.91)),
    ]

    for idx, world_p in enumerate(tcell_positions):
        lc = world_p - TCELL_ORIGIN
        # Sculpted micro-ruffled T-cell body
        add_ellipsoid_to_bmesh(
            bm, lc, 0.088, 0.088, 0.084, u_steps=16, v_steps=11, mat_idx=0,
            deform_fn=lambda p, t, ph, s=idx: p * (1.0 + 0.075 * math.sin(t * 6.0 + s) * math.sin(ph * 5.0)),
        )
        # 5 crisp TCR surface receptor buds pointing outward/upward (distinct cytotoxic immune silhouette)
        for k in range(5):
            ang = (k / 5.0) * math.tau + idx * 0.45
            dir_v = Vector((math.cos(ang) * 0.78, math.sin(ang) * 0.78, 0.42)).normalized()
            add_ellipsoid_to_bmesh(
                bm, lc + dir_v * 0.094, 0.022, 0.022, 0.022, u_steps=8, v_steps=6, mat_idx=1
            )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Immune_T_Cells")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Immune_T_Cells", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = TCELL_ORIGIN
    obj.data.materials.append(mat_tcell_body)
    obj.data.materials.append(mat_tcell_receptor)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 10. PDL1_Shield_Shell (Translucent Immune-Checkpoint "Exempt" Cloak)
# =============================================================================

def build_pdl1_shield_shell(mat_pdl1_cloak):
    bm = bmesh.new()

    # Smooth full curved translucent PD-L1 immune-checkpoint dome enveloping the central lesion border
    u_steps = 28
    v_steps = 16
    rings = []
    for iv in range(v_steps + 1):
        fv = iv / v_steps
        phi = lerp(0.06 * math.pi, 0.94 * math.pi, fv)
        ring = []
        for iu in range(u_steps + 1):
            fu = iu / u_steps
            theta = lerp(-0.56 * math.pi, 0.56 * math.pi, fu)
            rx = 0.74
            ry = 1.06
            rz = 0.42
            x = rx * math.sin(phi) * math.sin(theta)
            y = ry * math.cos(phi) + 0.18
            z = rz * math.sin(phi) * math.cos(theta) + 0.14
            ring.append(bm.verts.new(Vector((x, y, z))))
        rings.append(ring)

    for iv in range(v_steps):
        for iu in range(u_steps):
            bm.faces.new((
                rings[iv][iu],
                rings[iv][iu + 1],
                rings[iv + 1][iu + 1],
                rings[iv + 1][iu],
            )).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("PDL1_Shield_Shell")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("PDL1_Shield_Shell", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = PDL1_ORIGIN
    obj.data.materials.append(mat_pdl1_cloak)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Main Assembly, Export & Headless Preview Renderer
# =============================================================================

def build_tumor(output_path: str, preview_front: str | None = None, preview_oblique: str | None = None):
    clear_scene()

    # Style A Museum Biological Atlas Palette (Warm Paper Contrast, Pine Ink Green, Cinnabar Arterial, Ochre Gold)
    mat_stroma_cut = make_material("Stroma_Cutaway", hex_rgb("#E4D2BE"), roughness=0.52, coat=0.08, use_vertex_color=True)
    mat_stroma_outer = make_material("Stroma_Outer", hex_rgb("#D5BEAA"), roughness=0.58, coat=0.06, use_vertex_color=True)
    mat_collagen_fiber = make_material("Stromal_Collagen", hex_rgb("#F0E4D4"), roughness=0.45, coat=0.14)

    mat_bm = make_material(
        "Basement_Membrane_Gold",
        hex_rgb("#D49B2A"),
        roughness=0.28,
        metallic=0.08,
        emission=hex_rgb("#B87E18"),
        emission_strength=0.10,
        coat=0.42,
    )
    mat_bm_edge = make_material(
        "Basement_Membrane_Rim",
        hex_rgb("#E4B144"),
        roughness=0.24,
        metallic=0.10,
        emission=hex_rgb("#C98E20"),
        emission_strength=0.16,
        coat=0.48,
    )
    mat_bm_breach = make_material(
        "Basement_Membrane_Breach_Mat",
        hex_rgb("#DFA738"),
        roughness=0.26,
        alpha=0.98,
        emission=hex_rgb("#C48A1E"),
        emission_strength=0.14,
        coat=0.44,
    )

    mat_epi_cyto = make_material("Normal_Epithelium_Cyto", hex_rgb("#E8ABA0"), roughness=0.36, coat=0.26, use_vertex_color=True)
    mat_epi_nuc = make_material("Normal_Epithelium_Nucleus", hex_rgb("#6F4D72"), roughness=0.30, coat=0.34, use_vertex_color=True)

    mat_tumor_cyto = make_material(
        "Tumor_Atypia_Cyto",
        hex_rgb("#BA5650"),
        roughness=0.34,
        emission=hex_rgb("#8C3230"),
        emission_strength=0.08,
        coat=0.32,
        use_vertex_color=True,
    )
    mat_tumor_nuc = make_material(
        "Tumor_Giant_Nucleus",
        hex_rgb("#481F44"),
        roughness=0.26,
        emission=hex_rgb("#351332"),
        emission_strength=0.10,
        coat=0.42,
        use_vertex_color=True,
    )

    mat_inv_cyto = make_material(
        "Invasive_Cord_Cyto",
        hex_rgb("#A83D3B"),
        roughness=0.32,
        emission=hex_rgb("#8C2626"),
        emission_strength=0.14,
        coat=0.36,
    )
    mat_inv_nuc = make_material(
        "Invasive_Cord_Nucleus",
        hex_rgb("#3A1538"),
        roughness=0.25,
        coat=0.44,
    )

    mat_artery = make_material("Stromal_Artery", hex_rgb("#B84A39"), roughness=0.30, coat=0.38)
    mat_vein = make_material("Stromal_Vein", hex_rgb("#3A6B7C"), roughness=0.32, coat=0.34)
    mat_lymph = make_material("Stromal_Lymphatic", hex_rgb("#7BA594"), roughness=0.34, alpha=0.86, coat=0.28)
    mat_neo_vessel = make_material(
        "VEGF_NeoVessel",
        hex_rgb("#C94632"),
        roughness=0.28,
        emission=hex_rgb("#A83020"),
        emission_strength=0.18,
        coat=0.42,
    )

    mat_tcell_body = make_material(
        "CD8_TCell_Body",
        hex_rgb("#266E5E"),
        roughness=0.28,
        emission=hex_rgb("#1E5B4D"),
        emission_strength=0.16,
        coat=0.42,
    )
    mat_tcell_receptor = make_material(
        "CD8_TCR_Receptor",
        hex_rgb("#78C7B4"),
        roughness=0.22,
        emission=hex_rgb("#4BA691"),
        emission_strength=0.24,
        coat=0.36,
    )

    mat_pdl1_cloak = make_material(
        "PDL1_Checkpoint_Cloak",
        hex_rgb("#B88220"),
        roughness=0.18,
        alpha=0.22,
        emission=hex_rgb("#C98E28"),
        emission_strength=0.26,
        coat=0.50,
    )

    build_stroma_tissue_block(mat_stroma_cut, mat_stroma_outer, mat_collagen_fiber)
    build_basement_membrane_intact(mat_bm, mat_bm_edge)
    build_basement_membrane_breach(mat_bm_breach)
    build_normal_epithelium_layer(mat_epi_cyto, mat_epi_nuc)
    build_tumor_atypia_cluster(mat_tumor_cyto, mat_tumor_nuc)
    build_invasive_tumor_tongue(mat_inv_cyto, mat_inv_nuc)
    build_stromal_capillary_bed(mat_artery, mat_vein, mat_lymph)
    build_angiogenesis_sprouts(mat_neo_vessel)
    build_immune_t_cells(mat_tcell_body, mat_tcell_receptor)
    build_pdl1_shield_shell(mat_pdl1_cloak)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Tumor Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Tumor BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Tumor GLB -> {output_path} ({size_kb:.1f} KB)")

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

    add_area_light("KeyLight",  ( 3.8,  3.4,  6.0), (0.0, -0.05, 0.25), 320.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-4.4, -0.4,  4.8), (0.0, -0.05, 0.25), 165.0, 5.2, "#E6F1F5")
    add_area_light("RimLight",  ( 0.4,  3.8, -4.6), (0.0, -0.05, 0.25), 210.0, 4.2, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.08

    cam_target = Vector((0.0, -0.08, 0.28))

    if preview_front:
        cam_obj.matrix_world = look_at_y_up(Vector((0.08, 0.34, 6.20)), cam_target)
        os.makedirs(os.path.dirname(preview_front), exist_ok=True)
        scene.render.filepath = preview_front
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Tumor Front Preview -> {preview_front}")

    if preview_oblique:
        cam_obj.matrix_world = look_at_y_up(Vector((3.30, 1.35, 5.10)), cam_target)
        os.makedirs(os.path.dirname(preview_oblique), exist_ok=True)
        scene.render.filepath = preview_oblique
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Tumor Oblique Preview -> {preview_oblique}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "tumor.glb")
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
    build_tumor(out, preview_front=prev_front, preview_oblique=prev_oblique)
