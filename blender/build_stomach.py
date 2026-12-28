"""
NH MNK - Procedural 3D Stomach Mucosa Barrier & Lower Esophageal Sphincter (LES) Generator (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Standard Anterior View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Lower Esophagus & LES descending from top
  - +X = Patient's Left (Viewer's RIGHT): Gastric Fundus dome & Greater Curvature
  - -X = Patient's Right (Viewer's LEFT): Lesser Curvature, Pylorus & Duodenal C-curve
  - +Z = Anterior (Front): Clean beveled cutaway opening facing the camera
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix


# =============================================================================
# Scene, Color & Material Helpers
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


def make_material(
    name: str,
    base_color: tuple,
    roughness: float = 0.48,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.16,
    coat_roughness: float = 0.25,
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


def catmull_rom_sample(points: list, t_global: float) -> Vector:
    """Evaluate a Catmull-Rom spline at t_global in [0, 1]."""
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


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


# =============================================================================
# Parametric J-Shaped Stomach Anatomical Coordinate Field
# =============================================================================

# Greater Curvature: Smooth horizontal crown -> right lateral body -> bottom belly -> ascending antrum -> pylorus bottom
GREATER_PTS = [
    (1.18, 1.50),   # 0.00 Fundus apex (smooth horizontal tangent)
    (1.62, 1.44),   # 0.12 Rounded upper-right fundus dome
    (2.04, 0.86),   # 0.25 Lateral fundus / upper corpus
    (1.98, 0.02),   # 0.37 Mid corpus outer curve
    (1.56, -0.80),  # 0.50 Lower corpus sweep
    (0.86, -1.36),  # 0.62 Lower greater curvature
    (0.04, -1.52),  # 0.75 Bottom belly of antrum (dependent acid pool basin)
    (-0.66, -1.20), # 0.87 Ascending pyloric antrum floor
    (-1.14, -0.68), # 1.00 Lower border of pylorus (center y=-0.46, half-width=0.22)
]

# Lesser Curvature: Smooth horizontal crown -> medial fundus -> Angle of His -> left cardia -> lesser curve -> angular incisure -> pylorus top
LESSER_PTS = [
    (1.18, 1.50),   # 0.00 Fundus apex (smooth horizontal tangent matching GREATER_PTS[0])
    (0.72, 1.44),   # 0.12 Rounded upper-left fundus dome
    (0.28, 0.96),   # 0.25 Angle of His (cardiac notch)
    (-0.18, 0.72),  # 0.37 Smooth continuation of left esophageal wall into lesser curvature
    (-0.26, 0.18),  # 0.50 Upper-mid lesser curvature
    (-0.34, -0.24), # 0.62 Incisura angularis (J-hook bend)
    (-0.62, -0.38), # 0.75 Upper antrum
    (-0.92, -0.34), # 0.87 Pre-pyloric lesser curve
    (-1.14, -0.24), # 1.00 Upper border of pylorus (center y=-0.46, half-width=0.22)
]

# Esophagus centerline aligned directly with the cardiac doorway between Angle of His (+0.28) and left wall (-0.22)
ESOPHAGUS_PTS = [
    (-0.08, 2.08, -0.03),
    (-0.03, 1.66, -0.03),
    (0.01, 1.32, -0.02),
    (0.04, 1.08, -0.02),  # LES sphincter center
    (0.08, 0.76, -0.02),  # Cardia flare opening cleanly into stomach lumen
]

LES_CENTER = Vector((0.04, 1.08, -0.02))

# Pylorus & Duodenum C-curve starting seamlessly at (-1.14, -0.46)
DUODENUM_PTS = [
    (-1.12, -0.46, -0.02),  # Seamless match with stomach pyloric junction (-1.14, -0.46)
    (-1.40, -0.43, -0.02),  # Thickened pyloric sphincter constriction
    (-1.72, -0.42, -0.02),  # Duodenal bulb (ampulla)
    (-2.02, -0.64, -0.03),  # Superior duodenal flexure
    (-2.14, -1.08, -0.05),  # Descending duodenum (plicae circulares)
    (-2.02, -1.54, -0.07),  # Lower duodenal C-curve sweep
    (-1.74, -1.80, -0.08),  # Inferior duodenal bend
]


def stomach_station(u: float):
    """
    Returns (M, W, depth_z, z_cut) at longitudinal parameter u in [0, 1].
    """
    g2 = catmull_rom_sample([(p[0], p[1], 0.0) for p in GREATER_PTS], u)
    l2 = catmull_rom_sample([(p[0], p[1], 0.0) for p in LESSER_PTS], u)
    M = 0.5 * (g2 + l2)
    W = 0.5 * (g2 - l2)
    w_len = W.length

    if w_len < 1e-4:
        depth_z = 0.0
    else:
        # Plump, sculptural 3D anatomical depth (circular at pylorus, fuller dome in body/fundus)
        ratio = 0.98 - 0.14 * smoothstep(0.24, 1.00, w_len)
        depth_z = min(w_len * ratio, 0.96)

    z_cut = -0.02 + 0.05 * math.sin(u * math.pi)
    return M, W, depth_z, z_cut


def stomach_surface_point(u: float, phi: float, radial_offset: float = 0.0, rugae_disp: float = 0.0) -> Vector:
    """
    Evaluate 3D point on the stomach cutaway shell.
    phi = 0 -> Greater curvature equator, phi = pi/2 -> Deepest posterior (-Z) wall, phi = pi -> Lesser curvature.
    """
    M, W, depth_z, z_cut = stomach_station(u)
    w_len = W.length

    if w_len < 1e-4:
        return Vector((M.x, M.y + radial_offset * 0.85, z_cut))

    w_dir = W / w_len
    c = math.cos(phi)
    s = math.sin(phi)

    nx = depth_z * c
    nz = -w_len * s
    n_len = math.hypot(nx, nz)
    if n_len > 1e-6:
        nx /= n_len
        nz /= n_len
    else:
        nx, nz = c, -s

    dome_blend = 1.0 - smoothstep(0.0, 0.10, u)
    off = radial_offset - rugae_disp

    px = M.x + w_dir.x * (w_len * c + off * nx)
    py = M.y + w_dir.y * (w_len * c + off * nx) + dome_blend * (off * 0.58)
    pz = z_cut - depth_z * s + off * nz
    return Vector((px, py, pz))


def evaluate_rugae_height(u: float, phi: float) -> tuple[float, float]:
    """
    Compute rich, plump, organically meandering longitudinal gastric rugae (mucosal folds).
    Returns (displacement, ridge_factor_01) where ridge_factor_01 drives anatomical AO/crest vertex shading.
    """
    env_u = smoothstep(0.03, 0.14, u) * (1.0 - 0.50 * smoothstep(0.76, 0.99, u))
    env_phi = smoothstep(0.00, 0.15 * math.pi, phi) * smoothstep(1.00 * math.pi, 0.85 * math.pi, phi)

    # Lesser curvature (magenstrasse) has smoother, straighter channels; body & fundus have bold tortuous folds
    magenstrasse_damp = 1.0 - 0.36 * smoothstep(0.70 * math.pi, 0.94 * math.pi, phi)

    # Organic anastomosing meander waves
    warp1 = 0.65 * math.sin(u * 14.0 + 0.5) + 0.34 * math.cos(u * 24.0 - 1.2)
    warp2 = 0.42 * math.sin(u * 19.5 - 0.7 + phi * 1.6)

    # Bold plump primary folds (~7 meandering longitudinal folds across posterior wall)
    p1 = math.sin(phi * 14.5 + warp1)
    # Interwoven branching secondary folds
    p2 = 0.42 * math.sin(phi * 23.0 - warp2 + u * 5.5)
    # Soft pillowy longitudinal lobulation along each fold crest
    crest_mod = 0.82 + 0.18 * math.sin(u * 21.0 + phi * 3.5)

    raw = p1 * crest_mod + p2
    # Normalize smoothly into [0, 1] and shape into plump rounded ridges with tucked valleys
    norm = max(0.0, min(1.0, 0.5 * (raw / 1.38 + 1.0)))
    plump = norm ** 0.72

    amp = 0.092 * env_u * env_phi * magenstrasse_damp
    return amp * plump, plump


# =============================================================================
# 1. Stomach_OuterWall (Watertight, Zero-Pinch Fundus Crown, Beveled Cut Rim)
# =============================================================================

def build_stomach_outer_wall(mat_outer, mat_rim, mat_inner_back):
    """
    Construct a smooth, watertight, front-cutaway J-shaped stomach shell
    with seamless zero-pinch fundus dome cap and rounded beveled cutaway lips.
    """
    u_steps = 72
    phi_steps = 36  # MUST be even so fundus crown cap pairs cleanly across midline!
    rim_steps = 4

    phi_lip = 0.11 * math.pi
    phi_start = -phi_lip
    phi_end = math.pi + phi_lip
    wall_t = 0.092

    bm = bmesh.new()
    rings = []

    n_outer = phi_steps + 1
    n_rim1 = rim_steps - 1
    n_inner = phi_steps + 1
    n_rim2 = rim_steps - 1
    total_loop = n_outer + n_rim1 + n_inner + n_rim2

    seg_mat_ids = []
    for j in range(total_loop):
        if j < phi_steps:
            seg_mat_ids.append(0)  # Outer serosa
        elif j < phi_steps + rim_steps:
            seg_mat_ids.append(1)  # Lesser cutaway rim
        elif j < phi_steps + rim_steps + phi_steps:
            seg_mat_ids.append(2)  # Inner cavity backing
        else:
            seg_mat_ids.append(1)  # Greater cutaway rim

    for iu in range(1, u_steps + 1):
        frac = iu / u_steps
        # Start slightly off apex (u_min = 0.022) so outer/inner walls maintain full thickness over dome top!
        u_raw = 0.5 * (1.0 - math.cos(frac * math.pi * 0.5)) * 0.32 + frac * 0.68
        u = 0.022 + u_raw * (1.0 - 0.022)
        if iu == u_steps:
            u = 1.0

        ring = []

        # 1. Outer surface: phi_start -> phi_end
        for ip in range(phi_steps + 1):
            phi = phi_start + (ip / phi_steps) * (phi_end - phi_start)
            muscle_bump = 0.008 * math.sin(u * 14.0 + phi * 3.0) * math.sin(u * math.pi)
            p = stomach_surface_point(u, phi, radial_offset=wall_t * 0.55 + muscle_bump)
            ring.append(bm.verts.new(p))

        # 2. Rounded bevel rim at phi_end (lesser curvature lip)
        p_out_e = stomach_surface_point(u, phi_end, radial_offset=wall_t * 0.55)
        p_in_e = stomach_surface_point(u, phi_end, radial_offset=-wall_t * 0.45)
        mid_e = 0.5 * (p_out_e + p_in_e)
        half_e = 0.5 * (p_out_e - p_in_e)
        rim_fwd_e = Vector((0.0, 0.0, 1.0)) * (wall_t * 0.40)
        for ir in range(1, rim_steps):
            ang = (ir / rim_steps) * math.pi
            pt = mid_e + half_e * math.cos(ang) + rim_fwd_e * math.sin(ang)
            ring.append(bm.verts.new(pt))

        # 3. Inner surface: phi_end -> phi_start
        for ip in range(phi_steps, -1, -1):
            phi = phi_start + (ip / phi_steps) * (phi_end - phi_start)
            p = stomach_surface_point(u, phi, radial_offset=-wall_t * 0.45)
            ring.append(bm.verts.new(p))

        # 4. Rounded bevel rim at phi_start (greater curvature lip)
        p_in_s = stomach_surface_point(u, phi_start, radial_offset=-wall_t * 0.45)
        p_out_s = stomach_surface_point(u, phi_start, radial_offset=wall_t * 0.55)
        mid_s = 0.5 * (p_out_s + p_in_s)
        half_s = 0.5 * (p_in_s - p_out_s)
        rim_fwd_s = Vector((0.0, 0.0, 1.0)) * (wall_t * 0.40)
        for ir in range(1, rim_steps):
            ang = (ir / rim_steps) * math.pi
            pt = mid_s + half_s * math.cos(ang) + rim_fwd_s * math.sin(ang)
            ring.append(bm.verts.new(pt))

        rings.append(ring)

    # Connect adjacent rings
    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = seg_mat_ids[j]

    # Seamless ZERO-PINCH Fundus Crown Cap on rings[0]!
    # Pairs outer-left with outer-right, rim1 with rim2, and inner-left with inner-right across the dome arch!
    r0 = rings[0]
    half_phi = phi_steps // 2

    # Build a gently arched mid-ridge over the crown so the dome top looks lushly rounded
    crown_outer = []
    for k in range(half_phi + 1):
        vL = r0[k]
        vR = r0[phi_steps - k]
        mid = 0.5 * (vL.co + vR.co)
        mid.y += 0.012 * math.cos((k / half_phi) * math.pi * 0.5)
        crown_outer.append(bm.verts.new(mid) if k < half_phi else vL)

    crown_inner = []
    in_off = n_outer + n_rim1
    for k in range(half_phi + 1):
        vL = r0[in_off + k]
        vR = r0[in_off + phi_steps - k]
        mid = 0.5 * (vL.co + vR.co)
        mid.y += 0.008 * math.cos((k / half_phi) * math.pi * 0.5)
        crown_inner.append(bm.verts.new(mid) if k < half_phi else vL)

    # Outer dome quads (mat 0)
    for k in range(half_phi):
        if k < half_phi - 1:
            f1 = bm.faces.new((r0[k], r0[k + 1], crown_outer[k + 1], crown_outer[k]))
            f2 = bm.faces.new((crown_outer[k], crown_outer[k + 1], r0[phi_steps - k - 1], r0[phi_steps - k]))
        else:
            f1 = bm.faces.new((r0[k], r0[k + 1], crown_outer[k]))
            f2 = bm.faces.new((crown_outer[k], r0[k + 1], r0[phi_steps - k]))
        f1.material_index = 0
        f2.material_index = 0

    # Inner dome quads (mat 2)
    for k in range(half_phi):
        if k < half_phi - 1:
            f1 = bm.faces.new((r0[in_off + k], r0[in_off + k + 1], crown_inner[k + 1], crown_inner[k]))
            f2 = bm.faces.new((crown_inner[k], crown_inner[k + 1], r0[in_off + phi_steps - k - 1], r0[in_off + phi_steps - k]))
        else:
            f1 = bm.faces.new((r0[in_off + k], r0[in_off + k + 1], crown_inner[k]))
            f2 = bm.faces.new((crown_inner[k], r0[in_off + k + 1], r0[in_off + phi_steps - k]))
        f1.material_index = 2
        f2.material_index = 2

    # Continuous Beveled Cutaway Rim sweeping seamlessly right over the fundus crown (mat 1)!
    # Rim1 (lesser lip at phi_end) runs r0[phi_steps] -> r0[phi_steps+1..rim_steps-1] -> r0[in_off]
    # Rim2 (greater lip at phi_start) runs r0[in_off+phi_steps] -> r0[in_off+n_inner..total_loop-1] -> r0[0]
    rim1_seq = [r0[phi_steps]] + [r0[phi_steps + ir] for ir in range(1, rim_steps)] + [r0[in_off]]
    rim2_seq = [r0[0]] + [r0[total_loop - ir] for ir in range(1, rim_steps)] + [r0[in_off + phi_steps]]
    crown_rim = [crown_outer[0]]
    for ir in range(1, rim_steps):
        mid = 0.5 * (rim1_seq[ir].co + rim2_seq[ir].co)
        mid.y += 0.010
        crown_rim.append(bm.verts.new(mid))
    crown_rim.append(crown_inner[0])

    for ir in range(rim_steps):
        fA = bm.faces.new((rim1_seq[ir], rim1_seq[ir + 1], crown_rim[ir + 1], crown_rim[ir]))
        fB = bm.faces.new((crown_rim[ir], crown_rim[ir + 1], rim2_seq[ir + 1], rim2_seq[ir]))
        fA.material_index = 1
        fB.material_index = 1

    # Cap pyloric end ring (strictly manifold solid for clean Boolean)
    last_ring = rings[-1]
    for ip in range(phi_steps):
        o0 = last_ring[ip]
        o1 = last_ring[ip + 1]
        i0 = last_ring[in_off + (phi_steps - ip)]
        i1 = last_ring[in_off + (phi_steps - ip - 1)]
        f = bm.faces.new((o0, i0, i1, o1))
        f.material_index = 1

    e_rim_verts = [last_ring[phi_steps]] + [last_ring[phi_steps + ir] for ir in range(1, rim_steps)] + [last_ring[in_off]]
    f_re = bm.faces.new(e_rim_verts)
    f_re.material_index = 1

    s_rim_verts = [last_ring[in_off + phi_steps]] + [last_ring[in_off + n_inner + ir - 1] for ir in range(1, rim_steps)] + [last_ring[0]]
    f_rs = bm.faces.new(s_rim_verts)
    f_rs.material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Stomach_OuterWall")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Stomach_OuterWall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_rim)
    obj.data.materials.append(mat_inner_back)
    smooth_mesh(obj)
    return obj


def build_cardiac_lumen_cutter():
    """
    Create a clean U-shaped front-opening slot cutter along the esophageal lumen
    extending all the way forward to +Z = +0.90 so the cutaway doorway from
    Esophagus_Lower -> LES_Sphincter -> Stomach cavity is 100% open & unobstructed!
    """
    pts = [
        (-0.04, 1.85, -0.02),
        (0.02, 1.30, -0.02),
        (0.055, 0.96, -0.02),
        (0.11, 0.72, -0.01),
        (0.17, 0.56, 0.02),
    ]
    radii = [0.215, 0.215, 0.225, 0.245, 0.26]

    bm = bmesh.new()
    rings = []
    steps = 30
    back_segs = 18  # smooth semicircle on -Z back wall, extended straight forward to +Z=+0.85

    for i in range(steps + 1):
        t = i / steps
        c = catmull_rom_sample(pts, t)
        t_next = min(1.0, t + 0.02)
        t_prev = max(0.0, t - 0.02)
        tang = (catmull_rom_sample(pts, t_next) - catmull_rom_sample(pts, t_prev)).normalized()
        u_ax = Vector((0.0, 0.0, 1.0))
        u_ax = (u_ax - tang * u_ax.dot(tang)).normalized()
        v_ax = tang.cross(u_ax).normalized()

        r_idx = t * (len(radii) - 1)
        ri = min(int(r_idx), len(radii) - 2)
        rf = r_idx - ri
        r = radii[ri] * (1.0 - rf) + radii[ri + 1] * rf

        ring = []
        # Back semicircle from angle 0.5*pi -> 1.5*pi (all -Z)
        for j in range(back_segs + 1):
            ang = 0.5 * math.pi + (j / back_segs) * math.pi
            pt = c + (u_ax * math.cos(ang) + v_ax * math.sin(ang)) * r
            ring.append(bm.verts.new(pt))
        # Extend straight forward past +Z cutaway rim so zero rim remains across the cardiac doorway!
        ring.append(bm.verts.new(c + u_ax * 0.95 - v_ax * r))
        ring.append(bm.verts.new(c + u_ax * 0.95 + v_ax * r))
        rings.append(ring)

    n_ring = len(rings[0])
    for i in range(len(rings) - 1):
        for j in range(n_ring):
            jn = (j + 1) % n_ring
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))

    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("_Cardiac_Cutter_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("_Cardiac_Cutter", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def apply_boolean(target_obj, cutter_obj, operation: str = "DIFFERENCE", solver: str = "EXACT"):
    mod = target_obj.modifiers.new(name="BoolOp", type="BOOLEAN")
    mod.operation = operation
    mod.object = cutter_obj
    if hasattr(mod, "solver"):
        mod.solver = solver
    bpy.context.view_layer.objects.active = target_obj
    bpy.ops.object.select_all(action="DESELECT")
    target_obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    smooth_mesh(target_obj)


# =============================================================================
# 2. Stomach_Rugae_Inner (Sculptural Mucosal Folds + Anatomical Vertex AO)
# =============================================================================

def build_stomach_rugae_inner(mat_rugae):
    """
    Build sculptural, plump, organically meandering gastric mucosal folds (rugae)
    with baked anatomical crest/valley vertex colors for rich Atlas-grade depth.
    """
    u_steps = 80
    phi_steps = 74
    phi_start = -0.02 * math.pi
    phi_end = 1.02 * math.pi
    base_inset = -0.040

    bm = bmesh.new()
    color_layer = bm.loops.layers.color.new("Col")

    rings_front = []
    rings_back = []
    ridge_vals = []

    for iu in range(1, u_steps + 1):
        frac = iu / u_steps
        u = 0.024 + frac * 0.956
        r_front = []
        r_back = []
        r_vals = []
        for ip in range(phi_steps + 1):
            phi = phi_start + (ip / phi_steps) * (phi_end - phi_start)
            h_rugae, ridge01 = evaluate_rugae_height(u, phi)
            p_in = stomach_surface_point(u, phi, radial_offset=base_inset, rugae_disp=h_rugae)
            p_bk = stomach_surface_point(u, phi, radial_offset=base_inset + 0.024, rugae_disp=0.0)
            r_front.append(bm.verts.new(p_in))
            r_back.append(bm.verts.new(p_bk))
            # Subtle cavity AO: deeper posterior wall (phi near pi/2) + fold valleys slightly richer/darker
            depth_ao = 0.88 + 0.12 * abs(math.cos(phi))
            r_vals.append((ridge01, depth_ao))
        rings_front.append(r_front)
        rings_back.append(r_back)
        ridge_vals.append(r_vals)

    # Color palette for vertex shading (multiplied onto mat_rugae white/neutral base)
    # Valley: warm deep rosy terracotta; Crest: luminous warm coral-peach
    col_valley = hex_rgb("#A84B3E")
    col_crest = hex_rgb("#EB9A84")

    def vert_rgba(ridge01: float, depth_ao: float):
        r = lerp(col_valley[0], col_crest[0], ridge01) * depth_ao
        g = lerp(col_valley[1], col_crest[1], ridge01) * depth_ao
        b = lerp(col_valley[2], col_crest[2], ridge01) * depth_ao
        return (r, g, b, 1.0)

    # Front mucosa faces with anatomical valley/crest vertex shading
    for i in range(len(rings_front) - 1):
        for j in range(phi_steps):
            f = bm.faces.new((rings_front[i][j], rings_front[i + 1][j], rings_front[i + 1][j + 1], rings_front[i][j + 1]))
            c_list = [
                vert_rgba(*ridge_vals[i][j]),
                vert_rgba(*ridge_vals[i + 1][j]),
                vert_rgba(*ridge_vals[i + 1][j + 1]),
                vert_rgba(*ridge_vals[i][j + 1]),
            ]
            for loop, rgba in zip(f.loops, c_list):
                loop[color_layer] = rgba

    # Back shell faces & closed side rims
    mid_rgba = (*hex_rgb("#B86256"), 1.0)
    for i in range(len(rings_back) - 1):
        for j in range(phi_steps):
            f = bm.faces.new((rings_back[i][j], rings_back[i][j + 1], rings_back[i + 1][j + 1], rings_back[i + 1][j]))
            for loop in f.loops:
                loop[color_layer] = mid_rgba

    for i in range(len(rings_front) - 1):
        f1 = bm.faces.new((rings_front[i][0], rings_back[i][0], rings_back[i + 1][0], rings_front[i + 1][0]))
        f2 = bm.faces.new((rings_front[i][-1], rings_front[i + 1][-1], rings_back[i + 1][-1], rings_back[i][-1]))
        for f in (f1, f2):
            for loop in f.loops:
                loop[color_layer] = mid_rgba

    for j in range(phi_steps):
        f1 = bm.faces.new((rings_front[0][j], rings_front[0][j + 1], rings_back[0][j + 1], rings_back[0][j]))
        f2 = bm.faces.new((rings_front[-1][j], rings_back[-1][j], rings_back[-1][j + 1], rings_front[-1][j + 1]))
        for f in (f1, f2):
            for loop in f.loops:
                loop[color_layer] = mid_rgba

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Stomach_Rugae_Inner")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Stomach_Rugae_Inner", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_rugae)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Mucus_Barrier_Layer (Single-Layer Crystal-Clear Translucent Gel Film!)
# =============================================================================

def build_mucus_barrier_layer(mat_mucus):
    """
    Build a delicate, single-sheet translucent pale pine-ivory mucus-bicarbonate gel film
    draped cleanly over the inner rugae folds so the coral rugae stay richly visible underneath!
    """
    u_steps = 60
    phi_steps = 52
    phi_start = 0.07 * math.pi
    phi_end = 0.93 * math.pi
    base_inset = -0.040
    gel_lift = 0.026

    bm = bmesh.new()
    rings = []
    for iu in range(1, u_steps + 1):
        frac = iu / u_steps
        u = 0.05 + frac * 0.89
        ring = []
        for ip in range(phi_steps + 1):
            phi = phi_start + (ip / phi_steps) * (phi_end - phi_start)
            h_rugae, _ = evaluate_rugae_height(u, phi)
            # Smoothly follows the rugae waves with a glossy protective film drape
            p = stomach_surface_point(u, phi, radial_offset=base_inset, rugae_disp=h_rugae * 0.82 + gel_lift)
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(len(rings) - 1):
        for j in range(phi_steps):
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Mucus_Barrier_Layer")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Mucus_Barrier_Layer", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucus)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Gastric_Acid_Pool (Natural Meniscus Feathered Against Antrum Floor)
# =============================================================================

def build_gastric_acid_pool(mat_acid):
    """
    Build a watertight, semi-translucent amber-gold gastric fluid pool resting
    naturally in the dependent stomach belly (y <= -0.66) so it feathers cleanly
    to zero depth against the ascending antrum floor before the pylorus!
    """
    u_steps = 60
    phi_steps = 38
    phi_start = 0.02 * math.pi
    phi_end = 0.98 * math.pi
    cavity_inset = -0.105

    bm_cav = bmesh.new()
    rings = []
    for iu in range(1, u_steps + 1):
        u = 0.04 + (iu / u_steps) * 0.93
        ring = []
        for ip in range(phi_steps + 1):
            phi = phi_start + (ip / phi_steps) * (phi_end - phi_start)
            p = stomach_surface_point(u, phi, radial_offset=cavity_inset)
            ring.append(bm_cav.verts.new(p))
        rings.append(ring)

    for i in range(len(rings) - 1):
        for j in range(phi_steps):
            bm_cav.faces.new((rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j]))
    for i in range(len(rings) - 1):
        bm_cav.faces.new((rings[i][0], rings[i + 1][0], rings[i + 1][-1], rings[i][-1]))
    bm_cav.faces.new(rings[0])
    bm_cav.faces.new(list(reversed(rings[-1])))
    bmesh.ops.recalc_face_normals(bm_cav, faces=bm_cav.faces)

    mesh_cav = bpy.data.meshes.new("Gastric_Acid_Pool")
    bm_cav.to_mesh(mesh_cav)
    bm_cav.free()

    acid_obj = bpy.data.objects.new("Gastric_Acid_Pool", mesh_cav)
    bpy.context.collection.objects.link(acid_obj)
    acid_obj.data.materials.append(mat_acid)

    # Sculpted liquid meniscus box (y <= -0.66 so fluid naturally feathers to zero along the rising antrum floor!)
    bm_box = bmesh.new()
    nx, nz = 34, 22
    x_min, x_max = -1.60, 2.20
    z_min, z_max = -1.30, 0.55
    y_bot = -2.10
    y_level = -0.66

    top_grid = []
    bot_grid = []
    for ix in range(nx + 1):
        x = x_min + (ix / nx) * (x_max - x_min)
        row_t = []
        row_b = []
        for iz in range(nz + 1):
            z = z_min + (iz / nz) * (z_max - z_min)
            ripple = (
                0.014 * math.sin(x * 4.5 + 0.3) * math.cos(z * 5.2)
                + 0.007 * math.cos(x * 8.0 - z * 4.2)
            )
            meniscus_lift = 0.022 * ((x - 0.32) / 1.45) ** 2 + 0.016 * ((z + 0.36) / 0.65) ** 2
            y_top = y_level + ripple + min(0.045, meniscus_lift)
            row_t.append(bm_box.verts.new((x, y_top, z)))
            row_b.append(bm_box.verts.new((x, y_bot, z)))
        top_grid.append(row_t)
        bot_grid.append(row_b)

    for ix in range(nx):
        for iz in range(nz):
            bm_box.faces.new((top_grid[ix][iz], top_grid[ix + 1][iz], top_grid[ix + 1][iz + 1], top_grid[ix][iz + 1]))
            bm_box.faces.new((bot_grid[ix][iz], bot_grid[ix][iz + 1], bot_grid[ix + 1][iz + 1], bot_grid[ix + 1][iz]))

    for ix in range(nx):
        bm_box.faces.new((top_grid[ix][0], bot_grid[ix][0], bot_grid[ix + 1][0], top_grid[ix + 1][0]))
        bm_box.faces.new((top_grid[ix][-1], top_grid[ix + 1][-1], bot_grid[ix + 1][-1], bot_grid[ix][-1]))
    for iz in range(nz):
        bm_box.faces.new((top_grid[0][iz], top_grid[0][iz + 1], bot_grid[0][iz + 1], bot_grid[0][iz]))
        bm_box.faces.new((top_grid[-1][iz], bot_grid[-1][iz], bot_grid[-1][iz + 1], top_grid[-1][iz + 1]))

    bmesh.ops.recalc_face_normals(bm_box, faces=bm_box.faces)
    mesh_box = bpy.data.meshes.new("_Acid_Box_Mesh")
    bm_box.to_mesh(mesh_box)
    bm_box.free()
    box_obj = bpy.data.objects.new("_Acid_Box", mesh_box)
    bpy.context.collection.objects.link(box_obj)

    apply_boolean(acid_obj, box_obj, operation="INTERSECT", solver="EXACT")

    bpy.data.objects.remove(box_obj, do_unlink=True)
    bpy.data.meshes.remove(mesh_box, do_unlink=True)

    # Center origin at lower-body pool centroid so Three.js tilt & level scaling animate naturally
    bpy.context.scene.cursor.location = Vector((0.36, -0.96, -0.18))
    bpy.ops.object.select_all(action="DESELECT")
    acid_obj.select_set(True)
    bpy.context.view_layer.objects.active = acid_obj
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

    smooth_mesh(acid_obj)
    return acid_obj


# =============================================================================
# 5, 6, 7. Cutaway Double-Walled Tube Builder (Esophagus, LES, Pylorus/Duodenum)
# =============================================================================

def build_cutaway_double_tube(
    name: str,
    points: list,
    inner_radii: list,
    wall_thicknesses: list,
    mat_outer,
    mat_rim,
    mat_inner,
    samples_per_seg: int = 12,
    arc_steps: int = 26,
    rim_steps: int = 4,
    arc_start: float = 0.38 * math.pi,
    arc_end: float = 1.62 * math.pi,
    inner_fold_fn=None,
    outer_bump_fn=None,
    origin_override: Vector | None = None,
    cap_start: bool = True,
    cap_end: bool = True,
):
    n = len(points)
    dense_pts = []
    dense_ri = []
    dense_wt = []
    dense_t = []

    total_samples = (n - 1) * samples_per_seg
    for s in range(total_samples + 1):
        tg = s / total_samples
        dense_pts.append(catmull_rom_sample(points, tg))
        seg_f = tg * (n - 1)
        idx = min(int(seg_f), n - 2)
        lf = seg_f - idx
        dense_ri.append(inner_radii[idx] * (1.0 - lf) + inner_radii[idx + 1] * lf)
        dense_wt.append(wall_thicknesses[idx] * (1.0 - lf) + wall_thicknesses[idx + 1] * lf)
        dense_t.append(tg)

    bm = bmesh.new()
    rings = []

    n_outer = arc_steps + 1
    n_rim1 = rim_steps - 1
    n_inner = arc_steps + 1
    n_rim2 = rim_steps - 1
    total_loop = n_outer + n_rim1 + n_inner + n_rim2

    seg_mat_ids = []
    for j in range(total_loop):
        if j < arc_steps:
            seg_mat_ids.append(0)
        elif j < arc_steps + rim_steps:
            seg_mat_ids.append(1)
        elif j < arc_steps + rim_steps + arc_steps:
            seg_mat_ids.append(2)
        else:
            seg_mat_ids.append(1)

    ref_front = Vector((0.0, 0.0, 1.0))

    for idx, center in enumerate(dense_pts):
        if idx == 0:
            tangent = (dense_pts[1] - dense_pts[0]).normalized()
        elif idx == len(dense_pts) - 1:
            tangent = (dense_pts[-1] - dense_pts[-2]).normalized()
        else:
            tangent = (dense_pts[idx + 1] - dense_pts[idx - 1]).normalized()

        u_axis = ref_front - tangent * ref_front.dot(tangent)
        if u_axis.length < 1e-4:
            u_axis = Vector((1.0, 0.0, 0.0)) - tangent * tangent.x
        u_axis.normalize()
        v_axis = tangent.cross(u_axis).normalized()

        ri = dense_ri[idx]
        wt = dense_wt[idx]
        ro = ri + wt
        tg = dense_t[idx]

        def pt_at(ang, rad):
            return center + (u_axis * math.cos(ang) + v_axis * math.sin(ang)) * rad

        ring = []
        # 1. Outer arc
        for j in range(arc_steps + 1):
            frac = j / arc_steps
            ang = arc_start + frac * (arc_end - arc_start)
            ob = outer_bump_fn(tg, frac, ang) if outer_bump_fn else 0.0
            ring.append(bm.verts.new(pt_at(ang, ro + ob)))

        # 2. Bevel rim 1
        p_o_e = pt_at(arc_end, ro)
        p_i_e = pt_at(arc_end, ri)
        mid_e = 0.5 * (p_o_e + p_i_e)
        half_e = 0.5 * (p_o_e - p_i_e)
        tan_e = (-u_axis * math.sin(arc_end) + v_axis * math.cos(arc_end)).normalized()
        for ir in range(1, rim_steps):
            a = (ir / rim_steps) * math.pi
            pt = mid_e + half_e * math.cos(a) + tan_e * (wt * 0.40 * math.sin(a))
            ring.append(bm.verts.new(pt))

        # 3. Inner mucosa arc
        for j in range(arc_steps, -1, -1):
            frac = j / arc_steps
            ang = arc_start + frac * (arc_end - arc_start)
            fold = inner_fold_fn(tg, frac, ang) if inner_fold_fn else 0.0
            ring.append(bm.verts.new(pt_at(ang, ri - fold)))

        # 4. Bevel rim 2
        p_i_s = pt_at(arc_start, ri)
        p_o_s = pt_at(arc_start, ro)
        mid_s = 0.5 * (p_o_s + p_i_s)
        half_s = 0.5 * (p_i_s - p_o_s)
        tan_s = (u_axis * math.sin(arc_start) - v_axis * math.cos(arc_start)).normalized()
        for ir in range(1, rim_steps):
            a = (ir / rim_steps) * math.pi
            pt = mid_s + half_s * math.cos(a) + tan_s * (wt * 0.40 * math.sin(a))
            ring.append(bm.verts.new(pt))

        rings.append(ring)

    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = seg_mat_ids[j]

    cap_pairs = []
    if cap_start:
        cap_pairs.append((0, False))
    if cap_end:
        cap_pairs.append((-1, True))
    for end_idx, rev in cap_pairs:
        rE = rings[end_idx]
        for j in range(arc_steps):
            o0 = rE[j]
            o1 = rE[j + 1]
            i0 = rE[n_outer + n_rim1 + (arc_steps - j)]
            i1 = rE[n_outer + n_rim1 + (arc_steps - j - 1)]
            verts = (o0, o1, i1, i0) if rev else (o0, i0, i1, o1)
            f = bm.faces.new(verts)
            f.material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_rim)
    obj.data.materials.append(mat_inner)

    if origin_override is not None:
        bpy.context.scene.cursor.location = origin_override
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

    smooth_mesh(obj)
    return obj


# =============================================================================
# Subtle Style A Serosal Vessels along Exterior Gastric Curvatures
# =============================================================================

def build_simple_vessel(name: str, points: list, radii: list, mat, ring_steps: int = 12):
    n = len(points)
    samples = (n - 1) * 10
    dense_pts = []
    dense_r = []
    for s in range(samples + 1):
        tg = s / samples
        dense_pts.append(catmull_rom_sample(points, tg))
        sf = tg * (n - 1)
        idx = min(int(sf), n - 2)
        lf = sf - idx
        dense_r.append(radii[idx] * (1.0 - lf) + radii[idx + 1] * lf)

    bm = bmesh.new()
    rings = []
    ref = Vector((0.0, 0.0, 1.0))
    for i, c in enumerate(dense_pts):
        if i == 0:
            t = (dense_pts[1] - dense_pts[0]).normalized()
        elif i == len(dense_pts) - 1:
            t = (dense_pts[-1] - dense_pts[-2]).normalized()
        else:
            t = (dense_pts[i + 1] - dense_pts[i - 1]).normalized()
        u = ref - t * ref.dot(t)
        if u.length < 1e-4:
            u = Vector((1.0, 0.0, 0.0)) - t * t.x
        u.normalize()
        v = t.cross(u).normalized()
        r = dense_r[i]
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            ring.append(bm.verts.new(c + (u * math.cos(ang) + v * math.sin(ang)) * r))
        rings.append(ring)

    for i in range(len(rings) - 1):
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Builder
# =============================================================================

def build_stomach(output_path: str, preview_path: str | None = None):
    clear_scene()

    # Style A Anatomical Atlas Material Palette
    mat_outer_wall = make_material(
        "Mat_Stomach_OuterWall",
        base_color=hex_rgb("#D6957D"),  # Warm muted terracotta-peach serosa
        roughness=0.50,
        coat=0.14,
        coat_roughness=0.35,
    )
    mat_cut_rim = make_material(
        "Mat_Stomach_CutRim",
        base_color=hex_rgb("#E8C4B0"),  # Warm refined peach-parchment cutaway rim (not chalky white!)
        roughness=0.45,
        coat=0.12,
    )
    mat_inner_backing = make_material(
        "Mat_Stomach_Submucosa",
        base_color=hex_rgb("#B26053"),  # Deeper warm terracotta backing
        roughness=0.52,
        coat=0.16,
    )
    # Vertex-colored rugae: base is white so exact baked valley/crest vertex colors shine cleanly!
    mat_rugae = make_material(
        "Mat_Stomach_Rugae",
        base_color=(1.0, 1.0, 1.0),
        roughness=0.40,
        coat=0.26,
        coat_roughness=0.26,
        use_vertex_color=True,
    )
    # Single-sheet luminous translucent pale pine-ivory protective mucus gel
    mat_mucus = make_material(
        "Mat_Mucus_Barrier",
        base_color=hex_rgb("#E5F2DD"),
        roughness=0.14,
        alpha=0.24,
        emission=hex_rgb("#D5E8CE"),
        emission_strength=0.10,
        coat=0.72,
        coat_roughness=0.12,
    )
    # Translucent amber-gold gastric acid pool
    mat_acid = make_material(
        "Mat_Gastric_Acid",
        base_color=hex_rgb("#E09622"),
        roughness=0.12,
        alpha=0.66,
        emission=hex_rgb("#D47E14"),
        emission_strength=0.14,
        coat=0.75,
        coat_roughness=0.10,
    )
    mat_esophagus_outer = make_material(
        "Mat_Esophagus_Outer",
        base_color=hex_rgb("#D2937E"),
        roughness=0.48,
        coat=0.14,
    )
    mat_esophagus_inner = make_material(
        "Mat_Esophagus_Mucosa",
        base_color=hex_rgb("#C97B6D"),
        roughness=0.42,
        coat=0.22,
    )
    mat_les = make_material(
        "Mat_LES_Sphincter",
        base_color=hex_rgb("#AD5045"),  # Distinct muscular cinnabar-terracotta sphincter collar
        roughness=0.38,
        coat=0.24,
        coat_roughness=0.24,
    )
    mat_pylorus_outer = make_material(
        "Mat_Pylorus_Outer",
        base_color=hex_rgb("#D59981"),
        roughness=0.48,
        coat=0.14,
    )
    mat_pylorus_inner = make_material(
        "Mat_Duodenum_Mucosa",
        base_color=hex_rgb("#C17364"),
        roughness=0.42,
        coat=0.22,
    )
    mat_artery = make_material(
        "Mat_Gastric_Artery",
        base_color=hex_rgb("#B84A39"),  # Style A muted arterial cinnabar
        roughness=0.36,
        coat=0.24,
    )
    mat_vein = make_material(
        "Mat_Gastric_Vein",
        base_color=hex_rgb("#3A6B7C"),  # Style A muted venous slate-teal
        roughness=0.38,
        coat=0.22,
    )

    # -------------------------------------------------------------------------
    # 1. Stomach_OuterWall + Unobstructed Front-Open Cardiac Doorway
    # -------------------------------------------------------------------------
    stomach_wall = build_stomach_outer_wall(mat_outer_wall, mat_cut_rim, mat_inner_backing)
    cutter = build_cardiac_lumen_cutter()
    apply_boolean(stomach_wall, cutter, operation="DIFFERENCE", solver="EXACT")

    # -------------------------------------------------------------------------
    # 2. Stomach_Rugae_Inner (Plump Wavy Mucosal Folds with Valley/Crest AO)
    # -------------------------------------------------------------------------
    rugae_obj = build_stomach_rugae_inner(mat_rugae)
    apply_boolean(rugae_obj, cutter, operation="DIFFERENCE", solver="EXACT")

    # -------------------------------------------------------------------------
    # 3. Mucus_Barrier_Layer (Delicate Translucent Pine-Ivory Gel Film)
    # -------------------------------------------------------------------------
    mucus_obj = build_mucus_barrier_layer(mat_mucus)
    apply_boolean(mucus_obj, cutter, operation="DIFFERENCE", solver="EXACT")

    cutter_mesh = cutter.data
    bpy.data.objects.remove(cutter, do_unlink=True)
    bpy.data.meshes.remove(cutter_mesh, do_unlink=True)

    # -------------------------------------------------------------------------
    # 4. Gastric_Acid_Pool (Translucent Amber Meniscus in Dependent Belly)
    # -------------------------------------------------------------------------
    build_gastric_acid_pool(mat_acid)

    # -------------------------------------------------------------------------
    # 5. Esophagus_Lower (Seamless Cutaway Muscular Tube into Cardia)
    # -------------------------------------------------------------------------
    def eso_folds(tg, frac, ang):
        env = smoothstep(0.03, 0.18, frac) * smoothstep(0.97, 0.82, frac)
        return 0.022 * env * (0.5 + 0.5 * math.sin(frac * 5.0 * 2.0 * math.pi))

    build_cutaway_double_tube(
        name="Esophagus_Lower",
        points=ESOPHAGUS_PTS,
        inner_radii=[0.21, 0.20, 0.195, 0.19, 0.245],
        wall_thicknesses=[0.088, 0.088, 0.090, 0.092, 0.092],
        mat_outer=mat_esophagus_outer,
        mat_rim=mat_cut_rim,
        mat_inner=mat_esophagus_inner,
        samples_per_seg=12,
        arc_steps=28,
        rim_steps=4,
        arc_start=0.39 * math.pi,
        arc_end=1.61 * math.pi,
        inner_fold_fn=eso_folds,
        cap_start=True,
        cap_end=False,
    )

    # -------------------------------------------------------------------------
    # 6. LES_Sphincter (Thickened Muscular Collar Centered at LES_CENTER!)
    # -------------------------------------------------------------------------
    les_pts = [
        (0.015, 1.25, -0.022),
        (0.028, 1.16, -0.021),
        (0.040, 1.08, -0.020),  # Exact LES_CENTER
        (0.055, 0.99, -0.020),
        (0.072, 0.90, -0.020),
    ]

    def les_outer_bands(tg, frac, ang):
        envelope = math.sin(tg * math.pi)
        bands = 0.013 * math.sin(tg * 3.0 * 2.0 * math.pi) * envelope
        return 0.036 * envelope + bands

    def les_inner_cushion(tg, frac, ang):
        envelope = math.sin(tg * math.pi)
        return 0.042 * envelope

    build_cutaway_double_tube(
        name="LES_Sphincter",
        points=les_pts,
        inner_radii=[0.205, 0.172, 0.158, 0.174, 0.215],
        wall_thicknesses=[0.095, 0.145, 0.162, 0.145, 0.095],
        mat_outer=mat_les,
        mat_rim=mat_cut_rim,
        mat_inner=mat_les,
        samples_per_seg=10,
        arc_steps=28,
        rim_steps=4,
        arc_start=0.37 * math.pi,
        arc_end=1.63 * math.pi,
        inner_fold_fn=les_inner_cushion,
        outer_bump_fn=les_outer_bands,
        origin_override=LES_CENTER,
        cap_start=False,
        cap_end=False,
    )

    # -------------------------------------------------------------------------
    # 7. Pylorus_Duodenum (Seamless Pyloric Sphincter + Duodenal C-Curve)
    # -------------------------------------------------------------------------
    def duodenum_plicae(tg, frac, ang):
        env_t = smoothstep(0.24, 0.40, tg) * (1.0 - 0.30 * smoothstep(0.92, 1.0, tg))
        env_a = smoothstep(0.04, 0.16, frac) * smoothstep(0.96, 0.84, frac)
        return 0.030 * env_t * env_a * (0.5 + 0.5 * math.sin(tg * 12.0 * 2.0 * math.pi))

    def pylorus_collar_bump(tg, frac, ang):
        dist = (tg - 0.16) / 0.11
        return 0.046 * math.exp(-dist * dist)

    # At u=1.0, stomach_station has w_len = 0.22, inner_r ≈ 0.178, wall_t = 0.092, phi_lip = 0.11*pi -> arc 0.39*pi..1.61*pi!
    build_cutaway_double_tube(
        name="Pylorus_Duodenum",
        points=DUODENUM_PTS,
        inner_radii=[0.178, 0.125, 0.205, 0.198, 0.190, 0.185, 0.180],
        wall_thicknesses=[0.092, 0.132, 0.082, 0.078, 0.076, 0.075, 0.075],
        mat_outer=mat_pylorus_outer,
        mat_rim=mat_cut_rim,
        mat_inner=mat_pylorus_inner,
        samples_per_seg=12,
        arc_steps=28,
        rim_steps=4,
        arc_start=0.39 * math.pi,
        arc_end=1.61 * math.pi,
        inner_fold_fn=duodenum_plicae,
        outer_bump_fn=pylorus_collar_bump,
        cap_start=False,
        cap_end=True,
    )

    # -------------------------------------------------------------------------
    # 8. Delicate Style A Gastroepiploic & Left Gastric Serosal Vessels
    #    (Joined cleanly onto Stomach_OuterWall so exact 7 named meshes remain!)
    # -------------------------------------------------------------------------
    g_art_pts = []
    g_vein_pts = []
    for k in range(14):
        u = 0.18 + (k / 13.0) * 0.72
        p_a = stomach_surface_point(u, 0.02 * math.pi, radial_offset=0.074)
        p_a.z -= 0.02
        g_art_pts.append(p_a)

        p_v = stomach_surface_point(u, 0.09 * math.pi, radial_offset=0.074)
        p_v.z -= 0.06
        g_vein_pts.append(p_v)

    l_art_pts = []
    l_vein_pts = []
    for k in range(10):
        u = 0.42 + (k / 9.0) * 0.48
        p_la = stomach_surface_point(u, 0.98 * math.pi, radial_offset=0.072)
        p_la.z -= 0.03
        l_art_pts.append(p_la)

        p_lv = stomach_surface_point(u, 0.91 * math.pi, radial_offset=0.072)
        p_lv.z -= 0.07
        l_vein_pts.append(p_lv)

    vessels = [
        build_simple_vessel(
            "_V_GA",
            g_art_pts,
            [0.008 + 0.028 * math.sin((k / 13.0) * math.pi) for k in range(14)],
            mat_artery,
            ring_steps=10,
        ),
        build_simple_vessel(
            "_V_GV",
            g_vein_pts,
            [0.007 + 0.025 * math.sin((k / 13.0) * math.pi) for k in range(14)],
            mat_vein,
            ring_steps=10,
        ),
        build_simple_vessel(
            "_V_LA",
            l_art_pts,
            [0.007 + 0.022 * math.sin((k / 9.0) * math.pi) for k in range(10)],
            mat_artery,
            ring_steps=10,
        ),
        build_simple_vessel(
            "_V_LV",
            l_vein_pts,
            [0.006 + 0.020 * math.sin((k / 9.0) * math.pi) for k in range(10)],
            mat_vein,
            ring_steps=10,
        ),
    ]

    bpy.ops.object.select_all(action="DESELECT")
    stomach_wall.select_set(True)
    for v_obj in vessels:
        v_obj.select_set(True)
    bpy.context.view_layer.objects.active = stomach_wall
    bpy.ops.object.join()

    # -------------------------------------------------------------------------
    # Bounding Box & Mesh Diagnostics
    # -------------------------------------------------------------------------
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            for corner in obj.bound_box:
                wc = obj.matrix_world @ Vector(corner)
                min_v.x = min(min_v.x, wc.x)
                min_v.y = min(min_v.y, wc.y)
                min_v.z = min(min_v.z, wc.z)
                max_v.x = max(max_v.x, wc.x)
                max_v.y = max(max_v.y, wc.y)
                max_v.z = max(max_v.z, wc.z)
            print(
                f"  Mesh: {obj.name:22s} | verts={len(obj.data.vertices):5d} | "
                f"polys={len(obj.data.polygons):5d} | origin=({obj.location.x:.3f}, {obj.location.y:.3f}, {obj.location.z:.3f})"
            )
    dims = max_v - min_v
    print(f"[NH MNK] Stomach BBox: min=({min_v.x:.2f},{min_v.y:.2f},{min_v.z:.2f}) max=({max_v.x:.2f},{max_v.y:.2f},{max_v.z:.2f}) dims=({dims.x:.2f} x {dims.y:.2f} x {dims.z:.2f})")

    # -------------------------------------------------------------------------
    # Export Clean GLB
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
    print(f"[NH MNK] Exported Stomach GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_preview(preview_path)


def look_at_y_up(cam_pos: Vector, target: Vector) -> Matrix:
    """Build a right-handed camera matrix with +Y strictly UP (matching Three.js)."""
    forward = (target - cam_pos).normalized()
    world_up = Vector((0.0, 1.0, 0.0))
    right = forward.cross(world_up).normalized()
    up = right.cross(forward).normalized()
    # Blender camera looks down local -Z, with local +X right and local +Y up
    rot = Matrix((
        (right.x, up.x, -forward.x, cam_pos.x),
        (right.y, up.y, -forward.y, cam_pos.y),
        (right.z, up.z, -forward.z, cam_pos.z),
        (0.0, 0.0, 0.0, 1.0),
    ))
    return rot


def render_preview(preview_path: str):
    """Render crisp studio front + 3/4 previews on #F6F5F0 warm paper."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.88

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight", (4.2, 4.5, 6.2), (0.0, 0.0, 0.0), 420.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-5.0, -1.2, 5.2), (0.0, 0.0, 0.0), 190.0, 5.5, "#E8F1F4")
    add_area_light("RimLight", (0.5, 4.8, -5.5), (0.0, 0.0, 0.0), 220.0, 4.0, "#FCE7D2")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.0

    # Render 1: Front Anatomical Atlas view (+Y strictly UP)
    cam_target = Vector((0.0, 0.05, 0.0))
    cam_obj.matrix_world = look_at_y_up(Vector((0.0, 0.05, 6.9)), cam_target)
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Front Preview -> {preview_path}")

    # Render 2: Right-3/4 Perspective view (+Y strictly UP)
    base, ext = os.path.splitext(preview_path)
    angle_path = f"{base}_angle{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((-2.6, 0.75, 6.2)), cam_target)
    scene.render.filepath = angle_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered 3/4 Preview -> {angle_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "stomach.glb")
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
    build_stomach(out, preview_path=preview)
