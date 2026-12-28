"""
NH MNK - Procedural 3D Human Eyeball Anterior Chamber & Aqueous Humor Cutaway (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas sagittal front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Sagittal/Horizontal Cutaway, export_yup=False -> Blender XYZ = Three.js XYZ):
  - -X = Anterior (Viewer's LEFT): Cornea Dome, Anterior Chamber, Iris Curtains, Trabecular Angle, Lens
  - +X = Posterior (Viewer's RIGHT): Vitreous Cavity, Triple-Layer Wall, Optic Nerve Head & Sheath
  - +Y = Superior (Up) / -Y = Inferior (Down)
  - +Z = Cutaway Front Opening facing the viewer (cut plane cleanly at z = 0.0)

Exact 7 Named Meshes:
  1. Sclera_Choroid_Cutaway  (origin [ 0.00,  0.00, 0.00]) - Triple-layer beveled eyeball wall (ivory sclera,
                               terracotta choroid, golden-peach retina + retinal vessels), corrugated Ciliary
                               Body ring, extraocular rectus muscle insertions, and posterior optic nerve sheath
  2. Cornea_Dome             (origin [ 0.00,  0.00, 0.00]) - Crisp glossy translucent ice-blue dome (alpha=0.28)
                               curving toward -X with seamless frosted beveled cutaway arch rim
  3. Iris_Upper              (origin [-0.86,  0.78, 0.00]) - Sculpted upper warm hazel-amber/pine iris curtain
                               rooted at upper ciliary junction (retractable & bunchable on pupil dilation)
  4. Iris_Lower              (origin [-0.86, -0.78, 0.00]) - Sculpted lower warm hazel-amber/pine iris curtain
                               rooted at lower ciliary junction (retractable & bunchable on pupil dilation)
  5. Crystalline_Lens        (origin [-0.58,  0.00, 0.00]) - Seamless smooth biconvex translucent warm-pearl lens +
                               delicate radial ciliary zonules connecting to the corrugated Ciliary Body
  6. Trabecular_Angle_Canal  (origin [-0.92,  0.80, 0.00]) - Pine-teal Schlemm's canal & porous trabecular
                               meshwork tucked at the upper & lower iridocorneal drainage angles
  7. Optic_Nerve_Disc        (origin [ 1.68, -0.05, 0.00]) - Sculpted optic disc & physiological cup +
                               exiting optic nerve axon bundle & central retinal vessels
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


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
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


def create_mesh_object(name: str, bm: bmesh.types.BMesh, materials: list, origin: Vector = Vector((0.0, 0.0, 0.0))):
    """Finalize BMesh into a Blender object shifted so its world origin sits strictly at `origin`."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    if origin.length > 1e-7:
        for v in bm.verts:
            v.co -= origin

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    for mat in materials:
        mesh.materials.append(mat)
    smooth_mesh(obj)
    return obj


def apply_vertex_color_fn(obj, color_fn):
    """Populate 'Col' ByteColor attribute using world-space position & normal."""
    mesh = obj.data
    vcol = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")
    verts = mesh.vertices
    origin = obj.location
    for poly in mesh.polygons:
        mat_idx = poly.material_index
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            v = verts[vi]
            world_co = v.co + origin
            r, g, b = color_fn(world_co, v.normal, mat_idx)
            vcol.data[li].color = (r, g, b, 1.0)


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
        cos_a = max(-1.0, min(1.0, t_prev.dot(t_curr)))
        if sin_a > 1e-6:
            axis.normalize()
            rot = Matrix.Rotation(math.atan2(sin_a, cos_a), 3, axis)
            ni = (rot @ normals[-1]).normalized()
        else:
            ni = normals[-1].copy()
        ni = (ni - t_curr * ni.dot(t_curr)).normalized()
        bi = t_curr.cross(ni).normalized()
        normals.append(ni)
        binormals.append(bi)
    return tangents, normals, binormals


# =============================================================================
# Core Clean Geometry Primitives (ZERO Concave Fan Artifacts!)
# =============================================================================

def add_revolved_strip_shell(
    bm: bmesh.types.BMesh,
    outer_pts: list[tuple[float, float]],
    inner_pts: list[tuple[float, float]],
    n_phi: int = 72,
    phi_start: float = 0.0,
    phi_end: float = math.pi,
    mat_outer: int = 0,
    mat_inner: int = 0,
    mat_cap: int = 0,
    mat_start_edge: int | None = None,
    mat_end_edge: int | None = None,
    center_y: float = 0.0,
    pole_start: bool = False,
    pole_end: bool = False,
    mod_fn=None,
    cap_start: bool = True,
    cap_end: bool = True,
    cap_bevel_z: float = 0.0,
):
    """
    Revolve a matched pair of (x, r) curves `outer_pts[0..N]` and `inner_pts[0..N]` around
    the optical axis (y=center_y, z=0) over phi in [phi_start, phi_end], where:
        y = center_y + r * cos(phi),  z = -r * sin(phi)   (strictly z <= 0!)
    Caps the sagittal cutaway ends with a 100% quad-strip mesh (ZERO concave triangle fans!).
    Supports exact shared apex poles when `pole_start=True` (e.g. Cornea_Dome apex at r=0).
    """
    n_s = len(outer_pts)
    assert len(inner_pts) == n_s and n_s >= 2
    m_se = mat_outer if mat_start_edge is None else mat_start_edge
    m_ee = mat_outer if mat_end_edge is None else mat_end_edge

    # Shared pole vertices if start/end sits on the optical axis (r == 0)
    v_pole_out_0 = bm.verts.new((outer_pts[0][0], center_y, 0.0)) if pole_start else None
    v_pole_in_0 = bm.verts.new((inner_pts[0][0], center_y, 0.0)) if pole_start else None
    v_pole_out_1 = bm.verts.new((outer_pts[-1][0], center_y, 0.0)) if pole_end else None
    v_pole_in_1 = bm.verts.new((inner_pts[-1][0], center_y, 0.0)) if pole_end else None

    out_grid = []
    in_grid = []
    for i in range(n_phi + 1):
        phi = lerp(phi_start, phi_end, i / n_phi)
        c = math.cos(phi)
        s = math.sin(phi)
        o_row = []
        i_row = []
        for k in range(n_s):
            if pole_start and k == 0:
                o_row.append(v_pole_out_0)
                i_row.append(v_pole_in_0)
                continue
            if pole_end and k == n_s - 1:
                o_row.append(v_pole_out_1)
                i_row.append(v_pole_in_1)
                continue
            ox, orad = outer_pts[k]
            ix, irad = inner_pts[k]
            if mod_fn is not None:
                dox, dor, dix, dir_ = mod_fn(k, n_s, phi, ox, orad, ix, irad)
                ox += dox
                orad = max(0.001, orad + dor)
                ix += dix
                irad = max(0.001, irad + dir_)
            o_row.append(bm.verts.new((ox, center_y + orad * c, -orad * s)))
            i_row.append(bm.verts.new((ix, center_y + irad * c, -irad * s)))
        out_grid.append(o_row)
        in_grid.append(i_row)

    # 1. Outer & Inner revolved walls
    for i in range(n_phi):
        for k in range(n_s - 1):
            # Outer face
            vo00, vo01 = out_grid[i][k], out_grid[i][k + 1]
            vo11, vo10 = out_grid[i + 1][k + 1], out_grid[i + 1][k]
            if vo00 == vo10:
                verts_o = (vo00, vo01, vo11)
            elif vo01 == vo11:
                verts_o = (vo00, vo01, vo10)
            else:
                verts_o = (vo00, vo01, vo11, vo10)
            try:
                f = bm.faces.new(verts_o)
                f.material_index = mat_outer
            except ValueError:
                pass

            # Inner face (reversed winding so normal points into interior lumen)
            vi00, vi01 = in_grid[i][k], in_grid[i][k + 1]
            vi11, vi10 = in_grid[i + 1][k + 1], in_grid[i + 1][k]
            if vi00 == vi10:
                verts_i = (vi00, vi11, vi01)
            elif vi01 == vi11:
                verts_i = (vi00, vi10, vi01)
            else:
                verts_i = (vi00, vi10, vi11, vi01)
            try:
                f = bm.faces.new(verts_i)
                f.material_index = mat_inner
            except ValueError:
                pass

    # 2. Start-edge & End-edge annular walls (when not collapsed to a pole)
    if not pole_start:
        for i in range(n_phi):
            try:
                f = bm.faces.new((out_grid[i][0], out_grid[i + 1][0], in_grid[i + 1][0], in_grid[i][0]))
                f.material_index = m_se
            except ValueError:
                pass
    if not pole_end:
        for i in range(n_phi):
            try:
                f = bm.faces.new((out_grid[i][-1], in_grid[i][-1], in_grid[i + 1][-1], out_grid[i + 1][-1]))
                f.material_index = m_ee
            except ValueError:
                pass

    # 3. Clean Quad-Strip Cutaway Caps at phi_start and phi_end (with optional crisp micro-bevel!)
    def add_quad_cap(o_row, i_row, flip_winding: bool):
        if cap_bevel_z > 1e-5:
            # Build a subtle 0.008-unit rounded cutaway lip projecting slightly toward +Z
            o_mid = []
            i_mid = []
            for k in range(n_s):
                po = o_row[k].co
                pi = i_row[k].co
                d = pi - po
                # Shrink strip slightly inward by 10% and lift +cap_bevel_z for crisp sculptural edge highlight
                o_mid.append(bm.verts.new(po + d * 0.12 + Vector((0.0, 0.0, cap_bevel_z))))
                i_mid.append(bm.verts.new(pi - d * 0.12 + Vector((0.0, 0.0, cap_bevel_z))))
            strips = [
                (o_row, o_mid),
                (o_mid, i_mid),
                (i_mid, i_row),
            ]
            for row_a, row_b in strips:
                for k in range(n_s - 1):
                    q = (
                        (row_a[k], row_b[k], row_b[k + 1], row_a[k + 1])
                        if flip_winding else
                        (row_a[k], row_a[k + 1], row_b[k + 1], row_b[k])
                    )
                    try:
                        f = bm.faces.new(q)
                        f.material_index = mat_cap
                    except ValueError:
                        pass
            # Close start & end micro-triangles if not pole
            if not pole_start:
                for q in [
                    (o_row[0], o_mid[0], i_mid[0], i_row[0]) if not flip_winding else (o_row[0], i_row[0], i_mid[0], o_mid[0])
                ]:
                    try:
                        f = bm.faces.new(q)
                        f.material_index = mat_cap
                    except ValueError:
                        pass
            if not pole_end:
                for q in [
                    (o_row[-1], i_row[-1], i_mid[-1], o_mid[-1]) if not flip_winding else (o_row[-1], o_mid[-1], i_mid[-1], i_row[-1])
                ]:
                    try:
                        f = bm.faces.new(q)
                        f.material_index = mat_cap
                    except ValueError:
                        pass
        else:
            for k in range(n_s - 1):
                q = (
                    (o_row[k], i_row[k], i_row[k + 1], o_row[k + 1])
                    if flip_winding else
                    (o_row[k], o_row[k + 1], i_row[k + 1], i_row[k])
                )
                try:
                    f = bm.faces.new(q)
                    f.material_index = mat_cap
                except ValueError:
                    pass

    if cap_start:
        add_quad_cap(out_grid[0], in_grid[0], flip_winding=False)
    if cap_end:
        add_quad_cap(out_grid[-1], in_grid[-1], flip_winding=True)

    return out_grid, in_grid


def add_revolved_convex_loop(
    bm: bmesh.types.BMesh,
    profile_xr: list[tuple[float, float]],
    n_phi: int = 64,
    phi_start: float = 0.0,
    phi_end: float = math.pi,
    mat_outer: int = 0,
    mat_cap_start: int = 0,
    mat_cap_end: int = 0,
    center_y: float = 0.0,
    radial_mod_fn=None,
    profile_mat_fn=None,
):
    """Revolve a strictly CONVEX/star-shaped closed cross-section (e.g. Ciliary Body, Trabecular wedge, Iris)."""
    m = len(profile_xr)
    rings = []
    for i in range(n_phi + 1):
        phi = lerp(phi_start, phi_end, i / n_phi)
        c = math.cos(phi)
        s = math.sin(phi)
        ring = []
        for j, (px, pr) in enumerate(profile_xr):
            x_eff, r_eff = px, pr
            if radial_mod_fn is not None:
                dx, dr = radial_mod_fn(j, m, phi, px, pr)
                x_eff += dx
                r_eff = max(0.002, r_eff + dr)
            ring.append(bm.verts.new((x_eff, center_y + r_eff * c, -r_eff * s)))
        rings.append(ring)

    for i in range(n_phi):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(m):
            jn = (j + 1) % m
            try:
                f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
                f.material_index = profile_mat_fn(j, m) if profile_mat_fn else mat_outer
            except ValueError:
                pass

    for cap_ring, mat_c, flip in ((rings[0], mat_cap_start, False), (rings[-1], mat_cap_end, True)):
        cx = sum(v.co.x for v in cap_ring) / m
        cy = sum(v.co.y for v in cap_ring) / m
        cz = sum(v.co.z for v in cap_ring) / m
        v_ctr = bm.verts.new((cx, cy, cz))
        for j in range(m):
            jn = (j + 1) % m
            tri = (v_ctr, cap_ring[jn], cap_ring[j]) if flip else (v_ctr, cap_ring[j], cap_ring[jn])
            try:
                f = bm.faces.new(tri)
                f.material_index = mat_c
            except ValueError:
                pass
    return rings


def add_tube_along_curve(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii: list[float],
    n_sides: int = 10,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
):
    if len(pts) < 2:
        return
    _, normals, binormals = compute_parallel_transport_frames(pts)
    rings = []
    for i, p in enumerate(pts):
        r = radii[i]
        n = normals[i]
        b = binormals[i]
        ring = []
        for k in range(n_sides):
            ang = 2.0 * math.pi * k / n_sides
            off = n * (r * math.cos(ang)) + b * (r * math.sin(ang))
            ring.append(bm.verts.new(p + off))
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for k in range(n_sides):
            kn = (k + 1) % n_sides
            try:
                f = bm.faces.new((r0[k], r0[kn], r1[kn], r1[k]))
                f.material_index = mat_idx
            except ValueError:
                pass

    if cap_start:
        try:
            f = bm.faces.new(list(reversed(rings[0])))
            f.material_index = mat_idx
        except ValueError:
            pass
    if cap_end:
        try:
            f = bm.faces.new(rings[-1])
            f.material_index = mat_idx
        except ValueError:
            pass


# =============================================================================
# Master Anatomical Constants (Exact Calibration to Required Origins)
# =============================================================================

GLOBE_CX = 0.24
R_RETINA_IN = 1.44    # Posterior inner pole: 0.24 + 1.44 = 1.68 (matches Optic_Nerve_Disc!)
R_RETINA_OUT = 1.50   # Retina thickness: 0.06
R_CHOROID_OUT = 1.60  # Choroid thickness: 0.10
R_SCLERA_OUT = 1.76   # Sclera thickness: 0.16 (total triple-layer wall = 0.32!)

# Limbus polar angle from -X axis around (GLOBE_CX, 0, 0):
#   Inner wall (R=1.44): (-0.920, 0.853) -> cradles Trabecular_Angle_Canal [-0.92, 0.80, 0.0]!
#   Outer wall (R=1.76): (-1.178, 1.042) -> smooth corneal limbus junction!
ALPHA_LIMBUS = math.radians(36.33)
ALPHA_ORA_SERRATA = math.radians(66.0)
ALPHA_OPTIC_EXIT = math.radians(170.2)

# Exact required origins from specification
ORIGIN_IRIS_UPPER = Vector((-0.86, 0.78, 0.0))
ORIGIN_IRIS_LOWER = Vector((-0.86, -0.78, 0.0))
ORIGIN_LENS = Vector((-0.58, 0.0, 0.0))
ORIGIN_TRABECULAR = Vector((-0.92, 0.80, 0.0))
ORIGIN_OPTIC_DISC = Vector((1.68, -0.05, 0.0))


def sphere_xr(r_sphere: float, alpha_rad: float) -> tuple[float, float]:
    return (GLOBE_CX - r_sphere * math.cos(alpha_rad), r_sphere * math.sin(alpha_rad))


# =============================================================================
# Mesh 1: Sclera_Choroid_Cutaway (origin [0, 0, 0])
# =============================================================================

def build_sclera_choroid_cutaway(
    mat_sclera_outer,
    mat_sclera_cut,
    mat_choroid,
    mat_choroid_cut,
    mat_retina_inner,
    mat_retina_cut,
    mat_ciliary,
    mat_vessels_art,
    mat_vessels_vein,
    mat_muscle,
    mat_tendon,
    mat_iris_backing,
):
    bm = bmesh.new()

    # -------------------------------------------------------------------------
    # A. Outer Sclera Shell (R = 1.60 .. 1.76) — 100% clean quad-strip cutaway!
    # -------------------------------------------------------------------------
    n_s = 52
    sclera_outer_pts = []
    sclera_inner_pts = []
    for i in range(n_s + 1):
        a = lerp(ALPHA_LIMBUS, math.radians(169.5), i / n_s)
        sclera_outer_pts.append(sphere_xr(R_SCLERA_OUT, a))
        sclera_inner_pts.append(sphere_xr(R_CHOROID_OUT, a))

    add_revolved_strip_shell(
        bm,
        sclera_outer_pts,
        sclera_inner_pts,
        n_phi=72,
        mat_outer=0,
        mat_inner=0,
        mat_cap=1,
        mat_start_edge=1,
        mat_end_edge=1,
        cap_bevel_z=0.008,
    )

    # A2. Posterior Optic Nerve Dural Sheath (centered cleanly on y = -0.05!)
    #     Seamless cylindrical collar exiting +X around the Optic Nerve trunk!
    sheath_outer = [
        (1.73, 0.46),
        (1.88, 0.385),
        (2.04, 0.362),
        (2.32, 0.355),
        (2.60, 0.350),
        (2.64, 0.325),
    ]
    sheath_inner = [
        (1.73, 0.255),
        (1.88, 0.238),
        (2.04, 0.230),
        (2.32, 0.226),
        (2.60, 0.225),
        (2.64, 0.235),
    ]
    add_revolved_strip_shell(
        bm,
        sheath_outer,
        sheath_inner,
        n_phi=56,
        mat_outer=0,
        mat_inner=1,
        mat_cap=1,
        mat_start_edge=0,
        mat_end_edge=1,
        center_y=ORIGIN_OPTIC_DISC.y,
        cap_bevel_z=0.006,
    )

    # -------------------------------------------------------------------------
    # B. Middle Vascular Choroid Tunic (R = 1.50 .. 1.60) — rich terracotta cutaway band!
    # -------------------------------------------------------------------------
    n_c = 48
    choroid_outer = []
    choroid_inner = []
    for i in range(n_c + 1):
        a = lerp(ALPHA_LIMBUS + math.radians(1.5), ALPHA_OPTIC_EXIT, i / n_c)
        choroid_outer.append(sphere_xr(R_CHOROID_OUT - 0.003, a))
        choroid_inner.append(sphere_xr(R_RETINA_OUT + 0.003, a))

    add_revolved_strip_shell(
        bm,
        choroid_outer,
        choroid_inner,
        n_phi=72,
        mat_outer=2,
        mat_inner=2,
        mat_cap=3,
        mat_start_edge=3,
        mat_end_edge=3,
        cap_bevel_z=0.006,
    )

    # -------------------------------------------------------------------------
    # C. Inner Golden-Peach Retina Lining (R = 1.44 .. 1.50, ora serrata -> optic disc)
    # -------------------------------------------------------------------------
    n_r = 46
    retina_outer = []
    retina_inner = []
    for i in range(n_r + 1):
        a = lerp(ALPHA_ORA_SERRATA, ALPHA_OPTIC_EXIT - math.radians(0.8), i / n_r)
        retina_outer.append(sphere_xr(R_RETINA_OUT - 0.002, a))
        retina_inner.append(sphere_xr(R_RETINA_IN, a))

    def retina_ora_mod(k, n_s, phi, ox, orad, ix, irad):
        if k <= 5:
            t_ora = 1.0 - (k / 5.0)
            wave = 0.020 * math.sin(phi * 18.0) * t_ora
            return (wave, 0.0, wave, 0.0)
        return (0.0, 0.0, 0.0, 0.0)

    add_revolved_strip_shell(
        bm,
        retina_outer,
        retina_inner,
        n_phi=72,
        mat_outer=4,
        mat_inner=4,
        mat_cap=5,
        mat_start_edge=5,
        mat_end_edge=5,
        mod_fn=retina_ora_mod,
        cap_bevel_z=0.005,
    )

    # -------------------------------------------------------------------------
    # D. Sculpted Corrugated Ciliary Body Ring (Pars Plana + Pars Plicata)
    #    Convex triangular uveal cushion sitting cleanly between ora serrata & iris root
    # -------------------------------------------------------------------------
    ciliary_prof = [
        sphere_xr(R_RETINA_OUT + 0.004, math.radians(65.5)),   # 0: Posterior ora serrata outer
        sphere_xr(R_RETINA_OUT + 0.004, math.radians(55.0)),   # 1: Mid pars plana outer
        sphere_xr(R_RETINA_OUT + 0.004, math.radians(45.5)),   # 2: Anterior ciliary muscle outer
        sphere_xr(R_RETINA_OUT + 0.004, math.radians(38.0)),   # 3: Scleral spur attachment
        (-0.875, 0.815),                                       # 4: Anterior ciliary face behind trabecular angle
        (-0.840, 0.765),                                       # 5: Iris root seating shelf (-0.86, 0.78!)
        (-0.770, 0.722),                                       # 6: Anterior ciliary process crest
        (-0.675, 0.710),                                       # 7: Peak of corrugated ciliary process!
        (-0.565, 0.765),                                       # 8: Posterior slope of pars plicata
        (-0.465, 0.925),                                       # 9: Pars plana inner slope
        (-0.375, 1.135),                                       # 10: Approaching ora serrata inner
        sphere_xr(R_RETINA_IN + 0.004, math.radians(65.5)),    # 11: Seamless merge with retina inner
    ]

    def ciliary_corrugation(j, m, phi, px, pr):
        if 5 <= j <= 9:
            weight = 1.0 if j in (6, 7) else (0.62 if j in (5, 8) else 0.28)
            end_env = smoothstep(0.0, 0.08, phi) * smoothstep(math.pi, math.pi - 0.08, phi)
            ridge = 0.044 * (0.5 + 0.5 * math.cos(phi * 28.0)) * weight * (0.35 + 0.65 * end_env)
            return (-0.012 * ridge, -ridge)
        return (0.0, 0.0)

    add_revolved_convex_loop(
        bm,
        ciliary_prof,
        n_phi=108,
        mat_outer=6,
        mat_cap_start=6,
        mat_cap_end=6,
        radial_mod_fn=ciliary_corrugation,
    )

    # -------------------------------------------------------------------------
    # E. Delicate Retinal Vascular Arcades (Arterioles & Venules radiating from Optic Disc)
    # -------------------------------------------------------------------------
    def project_to_retina(theta_lat: float, phi_az: float, inset: float = 0.007) -> Vector:
        r = R_RETINA_IN - inset
        x = GLOBE_CX + r * math.cos(theta_lat)
        rad = r * math.sin(theta_lat)
        y = rad * math.cos(phi_az) - 0.05 * math.cos(theta_lat) ** 2
        z = -rad * math.sin(phi_az)
        return Vector((x, y, z))

    vessel_specs = [
        # Superior & inferior retinal arterioles (warm cinnabar)
        (True,  [(5, 36), (18, 24), (34, 20), (52, 26), (70, 34), (86, 38)], 0.016, 0.0055),
        (True,  [(34, 20), (48, 44), (66, 56), (82, 62)], 0.010, 0.0045),
        (True,  [(5, 144), (18, 155), (35, 158), (54, 150), (72, 142), (88, 136)], 0.016, 0.0055),
        (True,  [(35, 158), (50, 134), (68, 122), (84, 116)], 0.010, 0.0045),
        (True,  [(6, 82), (24, 72), (44, 68), (64, 74), (82, 78)], 0.013, 0.0045),
        # Superior & inferior retinal venules (calm slate-blue)
        (False, [(6, 44), (20, 32), (38, 28), (56, 35), (74, 44), (88, 50)], 0.020, 0.0065),
        (False, [(6, 136), (20, 146), (38, 148), (56, 140), (74, 130), (88, 124)], 0.020, 0.0065),
        (False, [(7, 102), (25, 108), (46, 104), (66, 98), (82, 95)], 0.016, 0.0055),
    ]

    for is_art, raw_angles, r0, r1 in vessel_specs:
        raw_pts = [project_to_retina(math.radians(th), math.radians(ph)) for th, ph in raw_angles]
        n_samp = 26
        pts = [catmull_rom_sample(raw_pts, i / (n_samp - 1)) for i in range(n_samp)]
        snapped = []
        for p in pts:
            d = p - Vector((GLOBE_CX, 0.0, 0.0))
            if d.length > 1e-4:
                d = d.normalized() * (R_RETINA_IN - 0.007)
            v_pos = Vector((GLOBE_CX, 0.0, 0.0)) + d
            v_pos.z = min(v_pos.z, -0.014)
            snapped.append(v_pos)
        radii = [lerp(r0, r1, (i / (n_samp - 1)) ** 0.85) for i in range(n_samp)]
        add_tube_along_curve(bm, snapped, radii, n_sides=8, mat_idx=7 if is_art else 8)

    # -------------------------------------------------------------------------
    # F. Sculpted Superior & Inferior Rectus Extraocular Muscle Insertions
    # -------------------------------------------------------------------------
    for sign_y in (1.0, -1.0):
        n_u = 28
        n_v = 16
        a_start = math.radians(56.0)
        a_end = math.radians(126.0)

        top_grid = []
        bot_grid = []
        for iu in range(n_u + 1):
            tu = iu / n_u
            a = lerp(a_start, a_end, tu)
            env_u = smoothstep(0.0, 0.14, tu) * (1.0 - 0.35 * smoothstep(0.84, 1.0, tu))
            base_thick = lerp(0.055, 0.145, smoothstep(0.18, 0.62, tu)) * env_u
            phi_span = math.radians(lerp(20.0, 26.0, smoothstep(0.10, 0.55, tu)))

            row_top = []
            row_bot = []
            for iv in range(n_v + 1):
                tv = iv / n_v
                phi = tv * phi_span if sign_y > 0 else math.pi - tv * phi_span
                edge_taper = 1.0 - 0.82 * (tv ** 2.4)
                striation = 0.007 * math.sin(tv * 22.0) * smoothstep(0.22, 0.45, tu)
                thick = max(0.006, base_thick * edge_taper + striation)

                xb, rb = sphere_xr(R_SCLERA_OUT - 0.012, a)
                xt, rt = sphere_xr(R_SCLERA_OUT + thick, a)

                cb, sb = math.cos(phi), math.sin(phi)
                row_bot.append(bm.verts.new((xb, rb * cb, -rb * sb)))
                row_top.append(bm.verts.new((xt, rt * cb, -rt * sb)))
            top_grid.append(row_top)
            bot_grid.append(row_bot)

        for iu in range(n_u):
            tu_mid = (iu + 0.5) / n_u
            mat_m = 10 if tu_mid < 0.24 else 9
            for iv in range(n_v):
                try:
                    q_top = (
                        (top_grid[iu][iv], top_grid[iu + 1][iv], top_grid[iu + 1][iv + 1], top_grid[iu][iv + 1])
                        if sign_y > 0 else
                        (top_grid[iu][iv], top_grid[iu][iv + 1], top_grid[iu + 1][iv + 1], top_grid[iu + 1][iv])
                    )
                    f = bm.faces.new(q_top)
                    f.material_index = mat_m
                except ValueError:
                    pass
                try:
                    q_bot = (
                        (bot_grid[iu][iv], bot_grid[iu][iv + 1], bot_grid[iu + 1][iv + 1], bot_grid[iu + 1][iv])
                        if sign_y > 0 else
                        (bot_grid[iu][iv], bot_grid[iu + 1][iv], bot_grid[iu + 1][iv + 1], bot_grid[iu][iv + 1])
                    )
                    f = bm.faces.new(q_bot)
                    f.material_index = mat_m
                except ValueError:
                    pass

        for iu in range(n_u):
            tu_mid = (iu + 0.5) / n_u
            mat_m = 10 if tu_mid < 0.24 else 9
            for iv_edge, flip in ((0, sign_y < 0), (n_v, sign_y > 0)):
                q = (
                    (bot_grid[iu][iv_edge], bot_grid[iu + 1][iv_edge], top_grid[iu + 1][iv_edge], top_grid[iu][iv_edge])
                    if not flip else
                    (bot_grid[iu][iv_edge], top_grid[iu][iv_edge], top_grid[iu + 1][iv_edge], bot_grid[iu + 1][iv_edge])
                )
                try:
                    f = bm.faces.new(q)
                    f.material_index = mat_m
                except ValueError:
                    pass
        for iv in range(n_v):
            for iu_edge, mat_e, flip in ((0, 10, sign_y > 0), (n_u, 9, sign_y < 0)):
                q = (
                    (bot_grid[iu_edge][iv], bot_grid[iu_edge][iv + 1], top_grid[iu_edge][iv + 1], top_grid[iu_edge][iv])
                    if not flip else
                    (bot_grid[iu_edge][iv], top_grid[iu_edge][iv], top_grid[iu_edge][iv + 1], bot_grid[iu_edge][iv + 1])
                )
                try:
                    f = bm.faces.new(q)
                    f.material_index = mat_e
                except ValueError:
                    pass

    # -------------------------------------------------------------------------
    # G. Recessed Deep-Z Peripheral Iris Backing Collar (keeps deep -Z sealed on dilation!)
    # -------------------------------------------------------------------------
    backing_prof = [
        (-0.822, 0.785),
        (-0.852, 0.785),
        (-0.872, 0.560),
        (-0.832, 0.560),
    ]
    add_revolved_convex_loop(
        bm,
        backing_prof,
        n_phi=24,
        phi_start=math.radians(54.0),
        phi_end=math.radians(126.0),
        mat_outer=11,
        mat_cap_start=11,
        mat_cap_end=11,
    )

    mats = [
        mat_sclera_outer,
        mat_sclera_cut,
        mat_choroid,
        mat_choroid_cut,
        mat_retina_inner,
        mat_retina_cut,
        mat_ciliary,
        mat_vessels_art,
        mat_vessels_vein,
        mat_muscle,
        mat_tendon,
        mat_iris_backing,
    ]
    obj = create_mesh_object("Sclera_Choroid_Cutaway", bm, mats, origin=Vector((0.0, 0.0, 0.0)))

    # Warm museum vertex-color shading (ZERO dark/muddy patches!)
    def eye_shell_vcol(wco: Vector, wn: Vector, mat_idx: int):
        if mat_idx == 4:
            # Retina interior: gentle warm golden-apricot macula highlight near (1.62, 0.14, -0.26)
            d_mac = (wco - Vector((1.62, 0.14, -0.26))).length
            mac_glow = 1.0 - smoothstep(0.0, 0.45, d_mac)
            depth_ao = lerp(0.92, 1.02, smoothstep(-1.45, 0.0, wco.z))
            return (
                min(1.0, depth_ao * lerp(1.0, 0.97, mac_glow)),
                min(1.0, depth_ao * lerp(1.0, 0.89, mac_glow)),
                min(1.0, depth_ao * lerp(1.0, 0.76, mac_glow)),
            )
        elif mat_idx == 6:
            # Corrugated ciliary processes: lighter warm peach-cream on inner crests!
            rad = math.hypot(wco.y, wco.z)
            crest = 1.0 - smoothstep(0.68, 0.88, rad)
            return (
                lerp(0.90, 1.04, crest),
                lerp(0.86, 1.02, crest),
                lerp(0.84, 0.99, crest),
            )
        elif mat_idx == 0:
            grad = lerp(0.94, 1.02, smoothstep(-1.76, 0.4, wco.z))
            return (grad, grad * 0.995, grad * 0.988)
        elif mat_idx == 9:
            grad = lerp(0.92, 1.02, smoothstep(-0.9, 0.0, wco.z))
            return (grad, grad * 0.96, grad * 0.94)
        return (1.0, 1.0, 1.0)

    apply_vertex_color_fn(obj, eye_shell_vcol)
    return obj


# =============================================================================
# Mesh 2: Cornea_Dome (origin [0, 0, 0]) — Seamless Crystal-Aqua Meniscus!
# =============================================================================

def build_cornea_dome(mat_cornea_dome, mat_cornea_rim):
    bm = bmesh.new()

    # Exact matched spherical meniscus arcs from shared anterior apex (r=0) to limbus bevel:
    # Inner dome: (-1.59, 0.0) -> (-0.92, 0.855)   [center x_ci=-0.710, R_ci=0.880]
    # Outer dome: (-1.74, 0.0) -> (-1.178, 1.042)  [center x_co=-0.506, R_co=1.234]
    x_ci, r_ci = -0.710, 0.880
    x_co, r_co = -0.506, 1.234
    ang_in_max = math.atan2(0.855, abs(-0.92 - x_ci))
    ang_out_max = math.atan2(1.042, abs(-1.178 - x_co))

    n_arc = 38
    outer_pts = []
    inner_pts = []
    for i in range(n_arc + 1):
        t = i / n_arc
        ao = lerp(0.0, ang_out_max, t)
        ai = lerp(0.0, ang_in_max, t)
        outer_pts.append((x_co - r_co * math.cos(ao), r_co * math.sin(ao)))
        inner_pts.append((x_ci - r_ci * math.cos(ai), r_ci * math.sin(ai)))

    # 100% seamless apex pole + quad-strip frosted cutaway arch rim (ZERO concave fan!)
    add_revolved_strip_shell(
        bm,
        outer_pts,
        inner_pts,
        n_phi=68,
        mat_outer=0,
        mat_inner=0,
        mat_cap=1,
        mat_end_edge=1,
        pole_start=True,
        pole_end=False,
        cap_bevel_z=0.005,
    )

    obj = create_mesh_object("Cornea_Dome", bm, [mat_cornea_dome, mat_cornea_rim], origin=Vector((0.0, 0.0, 0.0)))
    return obj


# =============================================================================
# Meshes 3 & 4: Iris_Upper ([-0.86, 0.78, 0.0]) & Iris_Lower ([-0.86, -0.78, 0.0])
# =============================================================================

def build_iris_curtain(name: str, is_upper: bool, origin: Vector, mat_iris_front, mat_iris_cut, mat_iris_back):
    bm = bmesh.new()

    n_rad = 18
    r_root = 0.78
    r_pupil = 0.22

    front_pts = []
    back_pts = []
    for i in range(n_rad + 1):
        t = i / n_rad  # 0 = peripheral root, 1 = pupillary margin
        r = lerp(r_root, r_pupil, t)
        x_center = lerp(-0.86, -0.975, t ** 0.85)
        collarette = 0.017 * math.exp(-((t - 0.66) / 0.16) ** 2)
        half_th = lerp(0.044, 0.046, math.sin(t * math.pi)) + collarette
        if t < 0.08:
            half_th *= lerp(0.76, 1.0, t / 0.08)
        if t > 0.90:
            half_th *= lerp(1.0, 0.58, (t - 0.90) / 0.10)
        front_pts.append((x_center - half_th, r))
        back_pts.append((x_center + half_th, r))

    # Build cleanly using matched front/back strip so cutaway cap is 100% quad-strip!
    phi_start = 0.0 if is_upper else math.pi * 0.5
    phi_end = math.pi * 0.5 if is_upper else math.pi

    def iris_crypt_mod(k, n_s, phi, ox, orad, ix, irad):
        if 1 <= k < n_s - 1:
            t_r = k / (n_s - 1)
            cut_env = smoothstep(0.0, 0.08, phi) * smoothstep(math.pi, math.pi - 0.08, phi)
            rad_env = smoothstep(0.06, 0.20, t_r) * smoothstep(0.96, 0.80, t_r)
            folds = (
                0.013 * math.sin(phi * 30.0 + 0.4 * math.sin(t_r * 6.0))
                + 0.006 * math.cos(phi * 56.0 - t_r * 3.0)
            ) * cut_env * rad_env
            return (-folds, 0.0, 0.0, 0.0)
        return (0.0, 0.0, 0.0, 0.0)

    add_revolved_strip_shell(
        bm,
        front_pts,
        back_pts,
        n_phi=42,
        phi_start=phi_start,
        phi_end=phi_end,
        mat_outer=0,
        mat_inner=2,
        mat_cap=1,
        mat_start_edge=0,
        mat_end_edge=0,
        mod_fn=iris_crypt_mod,
        cap_start=True,
        cap_end=True,
        cap_bevel_z=0.004 if is_upper else 0.004,
    )

    obj = create_mesh_object(name, bm, [mat_iris_front, mat_iris_cut, mat_iris_back], origin=origin)

    # Rich luminous hazel-amber -> olive-pine anatomical iris vertex coloring!
    def iris_vcol(wco: Vector, wn: Vector, mat_idx: int):
        if mat_idx == 2:
            return (0.98, 0.94, 0.92)
        rad = math.hypot(wco.y, wco.z)
        t_rad = max(0.0, min(1.0, (rad - 0.22) / (0.78 - 0.22)))
        col_ring = math.exp(-((t_rad - 0.34) / 0.18) ** 2)
        angle = math.atan2(-wco.z, wco.y)
        fiber = 0.5 + 0.5 * math.sin(angle * 32.0 + t_rad * 2.5)
        r = lerp(1.06, 0.78, t_rad) + 0.12 * col_ring + 0.05 * fiber
        g = lerp(0.96, 0.88, t_rad) + 0.09 * col_ring + 0.05 * fiber
        b = lerp(0.76, 0.78, t_rad) + 0.02 * col_ring + 0.03 * fiber
        return (min(1.0, r), min(1.0, g), min(1.0, b))

    apply_vertex_color_fn(obj, iris_vcol)
    return obj


# =============================================================================
# Mesh 5: Crystalline_Lens (origin [-0.58, 0.0, 0.0]) + Delicate Ciliary Zonules
# =============================================================================

def build_crystalline_lens(mat_lens_shell, mat_lens_cut, mat_zonules):
    bm = bmesh.new()

    # Seamless half-biconvex ellipsoid on z <= 0 with ZERO horizontal seam at y = 0!
    # Parameterized cleanly around the Z-axis in the XY cutaway plane:
    #   For angle beta in [0, 2*pi] (around lens center cx=-0.58, y=0):
    #     nx = cos(beta), ny = sin(beta)
    #     x_scale = a_ant (0.22) for nx < 0 (anterior -X flatter curve),
    #               a_post (0.27) for nx >= 0 (posterior +X steeper curve)
    #   Latitude psi in [0, pi/2]:
    #     psi = 0 -> smooth cutaway oval boundary at z = 0
    #     psi = pi/2 -> deepest -Z equatorial pole at (cx, 0, -r_eq)
    cx = ORIGIN_LENS.x
    r_eq = 0.50
    a_ant = 0.22
    a_post = 0.27

    def lens_contour_xy(beta: float) -> tuple[float, float]:
        cb = math.cos(beta)
        sb = math.sin(beta)
        # Smooth C2 blend between anterior and posterior radii across cb=0
        a_x = lerp(a_ant, a_post, smoothstep(-0.22, 0.22, cb))
        # Subtle lenticular sharpness at superior/inferior equator
        return (a_x * cb, r_eq * sb)

    n_beta = 64
    n_psi = 24
    # Build dome rings from cutaway boundary (psi=0) back to deep pole (psi=pi/2)
    rings = []
    for ip in range(n_psi):
        psi = (ip / n_psi) * (math.pi * 0.5)
        cp = math.cos(psi)
        sp = math.sin(psi)
        ring = []
        for ib in range(n_beta):
            beta = 2.0 * math.pi * ib / n_beta
            lx, ly = lens_contour_xy(beta)
            ring.append(bm.verts.new((cx + lx * cp, ly * cp, -r_eq * sp)))
        rings.append(ring)

    v_back_pole = bm.verts.new((cx, 0.0, -r_eq))

    # Connect dome rings
    for ip in range(n_psi - 1):
        r0, r1 = rings[ip], rings[ip + 1]
        for ib in range(n_beta):
            ibn = (ib + 1) % n_beta
            try:
                f = bm.faces.new((r0[ib], r0[ibn], r1[ibn], r1[ib]))
                f.material_index = 0
            except ValueError:
                pass
    # Connect last ring to deep -Z pole
    r_last = rings[-1]
    for ib in range(n_beta):
        ibn = (ib + 1) % n_beta
        try:
            f = bm.faces.new((r_last[ib], r_last[ibn], v_back_pole))
            f.material_index = 0
        except ValueError:
            pass

    # Seamless softly-beveled sagittal cutaway face at z = 0 (concentric rings to lens center!)
    n_cap_rings = 5
    cap_rings = [rings[0]]
    for ic in range(1, n_cap_rings):
        frac = 1.0 - (ic / n_cap_rings)
        # Gentle +0.012 crystal lens meniscus sheen toward center
        z_lift = 0.012 * (1.0 - frac * frac)
        c_ring = []
        for ib in range(n_beta):
            beta = 2.0 * math.pi * ib / n_beta
            lx, ly = lens_contour_xy(beta)
            c_ring.append(bm.verts.new((cx + lx * frac, ly * frac, z_lift)))
        cap_rings.append(c_ring)

    v_front_ctr = bm.verts.new((cx, 0.0, 0.014))
    for ic in range(len(cap_rings) - 1):
        r0, r1 = cap_rings[ic], cap_rings[ic + 1]
        for ib in range(n_beta):
            ibn = (ib + 1) % n_beta
            try:
                f = bm.faces.new((r0[ib], r1[ib], r1[ibn], r0[ibn]))
                f.material_index = 1
            except ValueError:
                pass
    r_in = cap_rings[-1]
    for ib in range(n_beta):
        ibn = (ib + 1) % n_beta
        try:
            f = bm.faces.new((r_in[ib], v_front_ctr, r_in[ibn]))
            f.material_index = 1
        except ValueError:
            pass

    # -------------------------------------------------------------------------
    # Delicate Ciliary Zonules (Suspensory Ligaments connecting Lens Equator -> Ciliary Processes)
    # -------------------------------------------------------------------------
    n_fibers = 21
    for i in range(n_fibers):
        phi = lerp(math.radians(2.5), math.radians(177.5), i / (n_fibers - 1))
        c, s = math.cos(phi), math.sin(phi)

        p0_a = Vector((cx - 0.072, 0.468 * c, -0.468 * s))
        p1_a = Vector((-0.71, 0.725 * c, -0.725 * s))
        add_tube_along_curve(bm, [p0_a, p0_a.lerp(p1_a, 0.5), p1_a], [0.0085, 0.0068, 0.0085], n_sides=6, mat_idx=2)

        p0_p = Vector((cx + 0.082, 0.468 * c, -0.468 * s))
        p1_p = Vector((-0.62, 0.735 * c, -0.735 * s))
        add_tube_along_curve(bm, [p0_p, p0_p.lerp(p1_p, 0.5), p1_p], [0.0085, 0.0068, 0.0085], n_sides=6, mat_idx=2)

        if i % 2 == 0:
            p0_m = Vector((cx, 0.492 * c, -0.492 * s))
            p1_m = Vector((-0.67, 0.720 * c, -0.720 * s))
            add_tube_along_curve(bm, [p0_m, p1_m], [0.0072, 0.0072], n_sides=6, mat_idx=2)

    obj = create_mesh_object("Crystalline_Lens", bm, [mat_lens_shell, mat_lens_cut, mat_zonules], origin=ORIGIN_LENS)

    def lens_vcol(wco: Vector, wn: Vector, mat_idx: int):
        if mat_idx == 2:
            return (1.0, 1.0, 1.0)
        d = ((wco.x - cx) / 0.25) ** 2 + (wco.y / 0.50) ** 2 + (wco.z / 0.50) ** 2
        core = 1.0 - smoothstep(0.0, 0.88, math.sqrt(d))
        return (
            lerp(0.95, 1.00, core),
            lerp(0.96, 0.94, core),
            lerp(0.98, 0.85, core),
        )

    apply_vertex_color_fn(obj, lens_vcol)
    return obj


# =============================================================================
# Mesh 6: Trabecular_Angle_Canal (origin [-0.92, 0.80, 0.0])
# =============================================================================

def build_trabecular_angle_canal(mat_trabecular, mat_schlemm):
    bm = bmesh.new()

    # A. Porous Ribbed Trabecular Meshwork Wedge tucked crisply into the iridocorneal angle
    trab_prof = [
        (-0.995, 0.862),  # Anterior tip meeting inner cornea endothelium
        (-0.910, 0.872),  # Outer wall against Schlemm's canal
        (-0.868, 0.822),  # Posterior base against scleral spur
        (-0.888, 0.785),  # Inner corner bordering iridocorneal recess
        (-0.952, 0.812),  # Concave filtration meshwork face facing anterior chamber!
    ]

    def trab_pore_mod(j, m, phi, px, pr):
        if j in (3, 4):
            rib = 0.009 * math.sin(phi * 36.0)
            return (rib * 0.5, -rib)
        return (0.0, 0.0)

    add_revolved_convex_loop(
        bm,
        trab_prof,
        n_phi=68,
        mat_outer=0,
        mat_cap_start=0,
        mat_cap_end=0,
        radial_mod_fn=trab_pore_mod,
    )

    # B. Schlemm's Canal — distinct hollow oval collecting lumen right outside the trabecular meshwork
    n_oval = 16
    schlemm_cx = -0.928
    schlemm_cr = 0.905
    rx_o, rr_o = 0.056, 0.036
    rx_i, rr_i = 0.032, 0.019

    n_phi = 64
    outer_rings = []
    inner_rings = []
    for i in range(n_phi + 1):
        phi = lerp(0.0, math.pi, i / n_phi)
        c, s = math.cos(phi), math.sin(phi)
        o_ring, i_ring = [], []
        for k in range(n_oval):
            ang = 2.0 * math.pi * k / n_oval
            ca, sa = math.cos(ang), math.sin(ang)
            xo = schlemm_cx + rx_o * ca * 0.82 - rr_o * sa * 0.57
            ro = schlemm_cr + rx_o * ca * 0.57 + rr_o * sa * 0.82
            xi = schlemm_cx + rx_i * ca * 0.82 - rr_i * sa * 0.57
            ri = schlemm_cr + rx_i * ca * 0.57 + rr_i * sa * 0.82
            o_ring.append(bm.verts.new((xo, ro * c, -ro * s)))
            i_ring.append(bm.verts.new((xi, ri * c, -ri * s)))
        outer_rings.append(o_ring)
        inner_rings.append(i_ring)

    for i in range(n_phi):
        for k in range(n_oval):
            kn = (k + 1) % n_oval
            try:
                f = bm.faces.new((outer_rings[i][k], outer_rings[i][kn], outer_rings[i + 1][kn], outer_rings[i + 1][k]))
                f.material_index = 1
            except ValueError:
                pass
            try:
                f = bm.faces.new((inner_rings[i][k], inner_rings[i + 1][k], inner_rings[i + 1][kn], inner_rings[i][kn]))
                f.material_index = 1
            except ValueError:
                pass

    for idx_end, flip in ((0, False), (n_phi, True)):
        o_r, i_r = outer_rings[idx_end], inner_rings[idx_end]
        for k in range(n_oval):
            kn = (k + 1) % n_oval
            quad = (o_r[k], i_r[k], i_r[kn], o_r[kn]) if flip else (o_r[k], o_r[kn], i_r[kn], i_r[k])
            try:
                f = bm.faces.new(quad)
                f.material_index = 1
            except ValueError:
                pass

    # C. Episcleral collector outflow twigs draining cleanly from Schlemm's canal into the cutaway sclera edge
    for sign_y in (1.0, -1.0):
        pts_col = [
            Vector((-0.93, sign_y * 0.91, -0.004)),
            Vector((-0.87, sign_y * 1.07, -0.004)),
            Vector((-0.76, sign_y * 1.24, -0.005)),
            Vector((-0.62, sign_y * 1.38, -0.006)),
        ]
        add_tube_along_curve(bm, pts_col, [0.024, 0.020, 0.015, 0.010], n_sides=8, mat_idx=1)

    obj = create_mesh_object("Trabecular_Angle_Canal", bm, [mat_trabecular, mat_schlemm], origin=ORIGIN_TRABECULAR)
    return obj


# =============================================================================
# Mesh 7: Optic_Nerve_Disc (origin [1.68, -0.05, 0.0])
# =============================================================================

def build_optic_nerve_disc(mat_disc, mat_nerve_bundle, mat_central_art, mat_central_vein):
    bm = bmesh.new()

    # Built via clean revolved strip (outer nerve trunk -> papilla rim -> recessed physiological cup!)
    # Centered strictly at y = -0.05 so it seats symmetrically inside the sclera dural sheath!
    # Outer surface: optic papilla rim crest -> exiting nerve trunk -> distal bevel
    # Inner surface: optical axis core (r=0) -> physiological cup floor!
    outer_pts = [
        (1.742, 0.000),  # 0: Lamina cribrosa physiological cup center pole!
        (1.738, 0.078),  # 1: Cup floor margin
        (1.696, 0.125),  # 2: Physiological cup wall
        (1.638, 0.175),  # 3: Raised neuroretinal papilla rim crest!
        (1.640, 0.232),  # 4: Outer papilla crown
        (1.685, 0.270),  # 5: Retinal junction collar
        (1.800, 0.228),  # 6: Exiting nerve trunk root
        (2.040, 0.224),  # 7: Mid nerve trunk
        (2.340, 0.222),  # 8: Distal nerve trunk
        (2.640, 0.220),  # 9: Distal nerve rim
        (2.665, 0.195),  # 10: Subtle distal bevel
        (2.665, 0.000),  # 11: Distal center pole!
    ]
    # Centerline axis points paired 1-to-1 so cutaway cap at z=0 is a 100% clean quad-strip!
    inner_pts = [
        (1.742, 0.000),
        (1.765, 0.000),
        (1.790, 0.000),
        (1.825, 0.000),
        (1.860, 0.000),
        (1.910, 0.000),
        (1.980, 0.000),
        (2.120, 0.000),
        (2.340, 0.000),
        (2.540, 0.000),
        (2.630, 0.000),
        (2.665, 0.000),
    ]

    # Build cleanly by revolving outer_pts around y=-0.05 and capping z=0 cleanly with quad strips to the axis!
    n_phi = 56
    n_s = len(outer_pts)
    v_pole_0 = bm.verts.new((outer_pts[0][0], ORIGIN_OPTIC_DISC.y, 0.0))
    v_pole_1 = bm.verts.new((outer_pts[-1][0], ORIGIN_OPTIC_DISC.y, 0.0))

    rings = []
    for i in range(n_phi + 1):
        phi = lerp(0.0, math.pi, i / n_phi)
        c, s = math.cos(phi), math.sin(phi)
        row = []
        for k, (px, pr) in enumerate(outer_pts):
            if k == 0:
                row.append(v_pole_0)
            elif k == n_s - 1:
                row.append(v_pole_1)
            else:
                groove = 0.007 * math.sin(phi * 16.0) if 6 <= k <= 9 else 0.0
                r_eff = max(0.002, pr + groove)
                row.append(bm.verts.new((px, ORIGIN_OPTIC_DISC.y + r_eff * c, -r_eff * s)))
        rings.append(row)

    for i in range(n_phi):
        for k in range(n_s - 1):
            v00, v01 = rings[i][k], rings[i][k + 1]
            v11, v10 = rings[i + 1][k + 1], rings[i + 1][k]
            mat_k = 0 if k < 5 else 1
            verts_f = (v00, v01, v11) if v00 == v10 else ((v00, v01, v10) if v01 == v11 else (v00, v01, v11, v10))
            try:
                f = bm.faces.new(verts_f)
                f.material_index = mat_k
            except ValueError:
                pass

    # Seamless single z=0 sagittal cutaway cap connecting upper edge (rings[0]) directly to lower edge (rings[-1])!
    # Every row k connects upper (y = -0.05 + r) cleanly down to lower (y = -0.05 - r) — ZERO seam!
    top_r = rings[0]
    bot_r = rings[-1]
    for k in range(n_s - 1):
        mat_k = 0 if k < 5 else 1
        t0, t1 = top_r[k], top_r[k + 1]
        b0, b1 = bot_r[k], bot_r[k + 1]
        if t0 == b0:
            verts_c = (t0, b1, t1)
        elif t1 == b1:
            verts_c = (t0, b0, t1)
        else:
            verts_c = (t0, b0, b1, t1)
        try:
            f = bm.faces.new(verts_c)
            f.material_index = mat_k
        except ValueError:
            pass

    # Central Retinal Artery & Vein coursing cleanly right down the sagittal cutaway core!
    art_pts = [
        Vector((2.66, -0.025, 0.002)),
        Vector((2.32, -0.026, 0.002)),
        Vector((1.98, -0.028, 0.002)),
        Vector((1.74, -0.028, 0.000)),
        Vector((1.66, -0.012, -0.018)),
    ]
    vein_pts = [
        Vector((2.66, -0.072, 0.002)),
        Vector((2.32, -0.072, 0.002)),
        Vector((1.98, -0.070, 0.002)),
        Vector((1.74, -0.070, 0.000)),
        Vector((1.66, -0.086, -0.018)),
    ]
    add_tube_along_curve(bm, art_pts, [0.018, 0.018, 0.017, 0.016, 0.013], n_sides=8, mat_idx=2)
    add_tube_along_curve(bm, vein_pts, [0.022, 0.021, 0.020, 0.019, 0.015], n_sides=8, mat_idx=3)

    obj = create_mesh_object(
        "Optic_Nerve_Disc",
        bm,
        [mat_disc, mat_nerve_bundle, mat_central_art, mat_central_vein],
        origin=ORIGIN_OPTIC_DISC,
    )
    return obj


# =============================================================================
# Master Assembly, Diagnostics, Export & Headless Preview Render
# =============================================================================

def build_eye(output_path: str, preview_path: str | None = None):
    clear_scene()

    # -------------------------------------------------------------------------
    # Museum-Grade Anatomical Atlas Material Palette (Matching #F6F5F0 paper)
    # -------------------------------------------------------------------------
    mat_sclera_outer = make_material(
        "Eye_Sclera_Outer", hex_rgb("#EDE6DA"), roughness=0.38, coat=0.26, coat_roughness=0.22, use_vertex_color=True
    )
    mat_sclera_cut = make_material(
        "Eye_Sclera_CutRim", hex_rgb("#F5F0E7"), roughness=0.42, coat=0.14, coat_roughness=0.28
    )
    mat_choroid = make_material(
        "Eye_Choroid_Wall", hex_rgb("#A84E41"), roughness=0.45, coat=0.24, coat_roughness=0.24
    )
    mat_choroid_cut = make_material(
        "Eye_Choroid_CutRim", hex_rgb("#BC5B4D"), roughness=0.38, coat=0.22, coat_roughness=0.24
    )
    mat_retina_inner = make_material(
        "Eye_Retina_Inner", hex_rgb("#EDCBA0"), roughness=0.42, coat=0.26, coat_roughness=0.22, use_vertex_color=True
    )
    mat_retina_cut = make_material(
        "Eye_Retina_CutRim", hex_rgb("#F4D9B6"), roughness=0.40, coat=0.18, coat_roughness=0.26
    )
    mat_ciliary = make_material(
        "Eye_Ciliary_Body", hex_rgb("#BC6152"), roughness=0.42, coat=0.26, coat_roughness=0.22, use_vertex_color=True
    )
    mat_vessels_art = make_material(
        "Eye_Retinal_Arteriole", hex_rgb("#C44B3D"), roughness=0.34, coat=0.38, coat_roughness=0.18
    )
    mat_vessels_vein = make_material(
        "Eye_Retinal_Venule", hex_rgb("#5A6882"), roughness=0.36, coat=0.34, coat_roughness=0.20
    )
    mat_muscle = make_material(
        "Eye_Rectus_Muscle", hex_rgb("#BA685C"), roughness=0.46, coat=0.16, coat_roughness=0.28, use_vertex_color=True
    )
    mat_tendon = make_material(
        "Eye_Rectus_Tendon", hex_rgb("#EAE1D4"), roughness=0.36, coat=0.24, coat_roughness=0.22
    )
    mat_iris_backing = make_material(
        "Eye_Iris_Backing", hex_rgb("#7A6949"), roughness=0.44, coat=0.18, coat_roughness=0.28
    )

    # Glossy translucent ice-blue Cornea dome (alpha=0.28) + frosted crystal-aqua cutaway arch rim
    mat_cornea_dome = make_material(
        "Eye_Cornea_Glass", hex_rgb("#C4E2F0"), roughness=0.06, alpha=0.28, coat=1.0, coat_roughness=0.04
    )
    mat_cornea_rim = make_material(
        "Eye_Cornea_CutRim", hex_rgb("#A9D5EB"), roughness=0.14, alpha=0.62, coat=0.90, coat_roughness=0.08
    )

    # Sculpted warm hazel-amber / olive-pine Iris curtains
    mat_iris_front = make_material(
        "Eye_Iris_Stroma", hex_rgb("#967A4B"), roughness=0.38, coat=0.32, coat_roughness=0.20, use_vertex_color=True
    )
    mat_iris_cut = make_material(
        "Eye_Iris_CutRim", hex_rgb("#AD8B58"), roughness=0.40, coat=0.24, coat_roughness=0.24, use_vertex_color=True
    )
    mat_iris_back = make_material(
        "Eye_Iris_Pigment", hex_rgb("#6D5141"), roughness=0.48, coat=0.16, coat_roughness=0.28, use_vertex_color=True
    )

    # Seamless translucent warm-pearl Crystalline Lens + silky ivory Zonules
    mat_lens_shell = make_material(
        "Eye_Lens_Pearl", hex_rgb("#F5ECDE"), roughness=0.09, alpha=0.74, coat=0.95, coat_roughness=0.06, use_vertex_color=True
    )
    mat_lens_cut = make_material(
        "Eye_Lens_CutFace", hex_rgb("#F9F3E8"), roughness=0.14, alpha=0.84, coat=0.85, coat_roughness=0.08, use_vertex_color=True
    )
    mat_zonules = make_material(
        "Eye_Ciliary_Zonules", hex_rgb("#EFE7D8"), roughness=0.26, alpha=0.88, coat=0.45, coat_roughness=0.16
    )

    # Distinct pine-teal Trabecular Meshwork & Schlemm's Canal (ready for Three.js pine -> crimson shift!)
    mat_trabecular = make_material(
        "Eye_Trabecular_Meshwork", hex_rgb("#2C8674"), roughness=0.34, coat=0.36, coat_roughness=0.18
    )
    mat_schlemm = make_material(
        "Eye_Schlemms_Canal", hex_rgb("#24746A"), roughness=0.26, coat=0.50, coat_roughness=0.14
    )

    # Optic Nerve Disc & exiting bundle (ready for Three.js pale/stressed crimson shift on high IOP!)
    mat_disc = make_material(
        "Eye_Optic_Disc", hex_rgb("#EFC698"), roughness=0.36, coat=0.28, coat_roughness=0.20
    )
    mat_nerve_bundle = make_material(
        "Eye_Optic_Nerve_Bundle", hex_rgb("#ECD5AA"), roughness=0.42, coat=0.18, coat_roughness=0.26
    )

    # -------------------------------------------------------------------------
    # Build All 7 Exact Named Meshes
    # -------------------------------------------------------------------------
    build_sclera_choroid_cutaway(
        mat_sclera_outer,
        mat_sclera_cut,
        mat_choroid,
        mat_choroid_cut,
        mat_retina_inner,
        mat_retina_cut,
        mat_ciliary,
        mat_vessels_art,
        mat_vessels_vein,
        mat_muscle,
        mat_tendon,
        mat_iris_backing,
    )
    build_cornea_dome(mat_cornea_dome, mat_cornea_rim)
    build_iris_curtain("Iris_Upper", True, ORIGIN_IRIS_UPPER, mat_iris_front, mat_iris_cut, mat_iris_back)
    build_iris_curtain("Iris_Lower", False, ORIGIN_IRIS_LOWER, mat_iris_front, mat_iris_cut, mat_iris_back)
    build_crystalline_lens(mat_lens_shell, mat_lens_cut, mat_zonules)
    build_trabecular_angle_canal(mat_trabecular, mat_schlemm)
    build_optic_nerve_disc(mat_disc, mat_nerve_bundle, mat_vessels_art, mat_vessels_vein)

    # -------------------------------------------------------------------------
    # Diagnostics: Mesh Table, Origins, Per-Mesh & Total Bounding Box
    # -------------------------------------------------------------------------
    bpy.context.view_layer.update()
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    print(f"[NH MNK] Eyeball Mesh Count = {len(mesh_objs)}")
    for obj in mesh_objs:
        omin = Vector((1e9, 1e9, 1e9))
        omax = Vector((-1e9, -1e9, -1e9))
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            for idx in range(3):
                omin[idx] = min(omin[idx], wc[idx])
                omax[idx] = max(omax[idx], wc[idx])
                min_v[idx] = min(min_v[idx], wc[idx])
                max_v[idx] = max(max_v[idx], wc[idx])
        print(
            f"  Mesh: {obj.name:24s} | verts={len(obj.data.vertices):5d} | "
            f"polys={len(obj.data.polygons):5d} | origin=({obj.location.x:6.3f}, {obj.location.y:6.3f}, {obj.location.z:6.3f}) "
            f"| y=[{omin.y:6.3f},{omax.y:6.3f}]"
        )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Eye BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f})"
    )

    # -------------------------------------------------------------------------
    # Export Clean GLB (export_yup=False -> Blender XYZ = Three.js XYZ)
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
    print(f"[NH MNK] Exported Eye GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_preview(preview_path)


def look_at_y_up(cam_pos: Vector, target: Vector) -> Matrix:
    """Right-handed camera matrix with +Y strictly UP (matching Three.js)."""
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
    """Fast headless Cycles preview: Front Sagittal Overview + 32-deg Anterior Chamber Close-Up."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 36
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 860
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.92

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight",  ( 3.2,  4.2,  6.4), (0.2, 0.0, 0.0), 420.0, 4.6, "#FFF9F0")
    add_area_light("FillLight", (-5.2, -1.0,  5.0), (-0.4, 0.0, 0.0), 220.0, 5.4, "#E6F3F8")
    add_area_light("RimLight",  ( 0.8,  4.5, -5.2), (0.2, 0.0, 0.0), 210.0, 4.0, "#FCEAD6")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.0

    # 1. Front Sagittal Overview (+Y UP)
    cam_target = Vector((0.35, 0.0, -0.15))
    cam_obj.matrix_world = look_at_y_up(Vector((0.35, 0.12, 7.2)), cam_target)
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Front Overview -> {preview_path}")

    # 2. 32-degree Oblique Close-Up on Anterior Chamber, Iris, Lens, Ciliary Body & Trabecular Angle
    base, ext = os.path.splitext(preview_path)
    closeup_path = f"{base}_closeup{ext}"
    focus = Vector((-0.86, 0.12, -0.10))
    dist = 3.85
    yaw = math.radians(32.0)
    pitch = math.radians(12.0)
    cam_pos = focus + Vector((
        dist * math.cos(pitch) * math.sin(yaw),
        dist * math.sin(pitch),
        dist * math.cos(pitch) * math.cos(yaw),
    ))
    cam_obj.matrix_world = look_at_y_up(cam_pos, focus)
    scene.render.filepath = closeup_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Anterior Chamber Close-Up -> {closeup_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "eye.glb")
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
    build_eye(out, preview_path=preview)
