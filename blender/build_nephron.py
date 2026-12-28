"""
NH MNK - High-Craft Anatomical Atlas 3D Nephron Generator (Blender 5.3 bpy)
Generates a museum-grade cutaway .glb of the renal corpuscle (Bowman's capsule +
6-loop glomerular capillary tuft with organic podocyte sheaths), afferent/efferent
arterioles, seamless proximal convoluted tubule with brush-border ridges, SGLT2
active reabsorption collar, and branching peritubular venous capillary plexus.

Coordinate convention: Front cutaway faces +Z, centered around origin ~(4.8 x 3.6 x 2.4).
Export flags: export_yup=False, export_materials='EXPORT', export_normals=True, export_apply=True.
"""

import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix


# =============================================================================
# Color & Procedural Noise Helpers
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


def lerp_rgb(a: tuple[float, float, float], b: tuple[float, float, float], t: float) -> tuple[float, float, float]:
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
    """Deterministic smooth 3D organic pseudo-noise in [-1, 1]."""
    x = p.x * freq
    y = p.y * freq
    z = p.z * freq
    v1 = math.sin(x * 1.7 + math.cos(y * 1.9 + z * 1.3))
    v2 = math.cos(y * 2.3 - math.sin(z * 2.1 + x * 1.5))
    v3 = math.sin(z * 2.9 + math.cos(x * 2.7 - y * 1.8))
    return v1 * 0.45 + v2 * 0.35 + v3 * 0.20


def organic_fbm(p: Vector, base_freq: float = 4.0) -> float:
    return (
        0.58 * organic_noise(p, base_freq)
        + 0.28 * organic_noise(p, base_freq * 2.13)
        + 0.14 * organic_noise(p, base_freq * 4.37)
    )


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
    coat_roughness: float = 0.36,
    specular: float = 0.34,
    emission: tuple[float, float, float] | None = None,
    emission_strength: float = 0.0,
    use_vertex_color: bool = True,
    fallback_base_color: tuple[float, float, float] = (1.0, 1.0, 1.0),
):
    """Creates a museum-grade matte-satin anatomical material wired to vertex colors."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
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
    """Writes linear RGBA colors onto a mesh's Color attribute (POINT domain -> glTF COLOR_0)."""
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


# =============================================================================
# Spline, Frame & Clearance Math
# =============================================================================

def sample_catmull(points: list[tuple], radii: list[float], samples_per_seg: int = 14):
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
    """Parallel-transport (Bishop) frames along a 3D curve — zero twist artifacts."""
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


def compute_front_aligned_frames(pts: list[Vector]):
    """Frames where U points toward +Z (ideal for front-facing cutaway channels)."""
    n = len(pts)
    ref_front = Vector((0.0, 0.0, 1.0))
    tangents, u_list, v_list = [], [], []
    for i in range(n):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        u = ref_front - t * ref_front.dot(t)
        if u.length < 1e-4:
            u = Vector((0.0, 1.0, 0.0)) - t * t.y
        u.normalize()
        v = t.cross(u).normalized()
        tangents.append(t)
        u_list.append(u)
        v_list.append(v)
    return tangents, u_list, v_list


def enforce_tubule_clearance(
    pts: list[Vector],
    rads: list[float],
    tubule_samples: list[tuple[Vector, float]],
    margin: float = 0.065,
) -> list[Vector]:
    """
    Guarantees zero peritubular capillary penetration into the Proximal Tubule wall
    by gently pushing any colliding segment backward along -Z behind the tubule back wall.
    """
    cleaned = [p.copy() for p in pts]
    for i, p in enumerate(cleaned):
        r_cap = rads[i]
        for t_pt, t_r_out in tubule_samples:
            min_dist = t_r_out + r_cap + margin
            diff = p - t_pt
            d = diff.length
            if d < min_dist:
                # Push cleanly behind (-Z) while keeping natural XY silhouette
                dx = p.x - t_pt.x
                dy = p.y - t_pt.y
                xy_sq = dx * dx + dy * dy
                if xy_sq < min_dist * min_dist:
                    req_dz = math.sqrt(max(0.0, min_dist * min_dist - xy_sq))
                    target_z = t_pt.z - req_dz
                    if p.z > target_z:
                        p.z = target_z
    # Light Laplacian smoothing pass on Z so the detour behind the tubule is silky smooth
    for _ in range(3):
        smoothed = [p.copy() for p in cleaned]
        for i in range(1, len(cleaned) - 1):
            smoothed[i].z = 0.25 * cleaned[i - 1].z + 0.50 * cleaned[i].z + 0.25 * cleaned[i + 1].z
        cleaned = smoothed
    return cleaned


def cap_c_profile_ring(
    bm: bmesh.types.BMesh,
    vert_colors: list[tuple[float, float, float]],
    ring: list,
    n_outer: int,
    n_bevel: int,
    n_inner: int,
    outward_dir: Vector,
    extrude_dist: float,
    col_cap: tuple[float, float, float],
    flip_winding: bool,
):
    """
    Cleanly caps a closed C-shaped double-walled cutaway cross-section ring by
    bridging the entire ring loop smoothly to an offset medial spine (zero black
    corner artifacts or open gaps).
    """
    # Build a smooth medial spine along the C-arc from ang_start to ang_end
    # Ring layout:
    #   outer:       0 .. n_outer
    #   lower bevel: n_outer+1 .. n_outer+n_bevel-1
    #   inner:       n_outer+n_bevel .. n_outer+n_bevel+n_inner  (reversed: ang_end -> ang_start)
    #   upper bevel: n_outer+n_bevel+n_inner+1 .. len(ring)-1
    inner_start = n_outer + n_bevel
    n_spine = n_outer
    spine = []
    for k in range(n_spine + 1):
        v_o = ring[k]
        k_in = inner_start + int(round((1.0 - k / n_spine) * n_inner))
        v_i = ring[k_in]
        pt = (v_o.co + v_i.co) * 0.5 + outward_dir * extrude_dist
        spine.append(bm.verts.new(pt))
        vert_colors.append(col_cap)

    def add_face(verts):
        if len(set(verts)) < 3:
            return
        try:
            if flip_winding:
                bm.faces.new(tuple(reversed(verts)))
            else:
                bm.faces.new(tuple(verts))
        except ValueError:
            pass

    # Outer side quads
    for k in range(n_spine):
        add_face((ring[k], ring[k + 1], spine[k + 1], spine[k]))

    # Lower bevel fan around spine[-1]
    lb_start = n_outer
    lb_end = inner_start
    for idx in range(lb_start, lb_end):
        add_face((ring[idx], ring[idx + 1], spine[-1]))

    # Inner side quads (walk along inner indices matching spine reversed)
    for k in range(n_spine, 0, -1):
        k_in_a = inner_start + int(round((1.0 - k / n_spine) * n_inner))
        k_in_b = inner_start + int(round((1.0 - (k - 1) / n_spine) * n_inner))
        if k_in_a == k_in_b:
            add_face((ring[k_in_a], spine[k - 1], spine[k]))
        else:
            step = 1 if k_in_b > k_in_a else -1
            curr = k_in_a
            while curr != k_in_b:
                nxt = curr + step
                if nxt == k_in_b:
                    add_face((ring[curr], ring[nxt], spine[k - 1], spine[k]))
                else:
                    add_face((ring[curr], ring[nxt], spine[k]))
                curr = nxt

    # Upper bevel fan around spine[0]
    ub_start = inner_start + n_inner
    ring_len = len(ring)
    for idx in range(ub_start, ring_len):
        nxt = (idx + 1) % ring_len
        add_face((ring[idx], ring[nxt], spine[0]))


# =============================================================================
# 1. Sculpted Double-Layered Bowman's Capsule (Seamless Funnel to Urinary Pole)
# =============================================================================

def build_bowman_capsule_sculpted(
    name: str,
    cup_center: Vector,
    urinary_exit: Vector,
    exit_r_in: float,
    exit_r_out: float,
    mat,
):
    """
    Constructs a single watertight, double-walled, smoothly beveled open-front
    Bowman's capsule cup in warm museum-grade peach-parchment tones, opening cleanly
    at the vascular pole (zero ribbon clipping across the arterioles!) and funneling
    seamlessly into the proximal tubule urinary pole on +X.
    """
    # Warm Anatomical Atlas palette (aligned with reference illustration)
    col_outer_hi = hex_to_linear("#F3E1CE")     # Sunlit warm peach-parchment
    col_outer_mid = hex_to_linear("#E4C1A5")    # Soft organic terracotta-blush parchment
    col_outer_shd = hex_to_linear("#C19175")    # Warm rose-terracotta underside shade
    col_tub_outer_mid = hex_to_linear("#DDA988")  # Exact proximal tubule outer color for seamless neck blend
    col_rim_cream = hex_to_linear("#F6E9D8")    # Sculpted rounded cutaway cross-section
    col_rim_seam = hex_to_linear("#C79175")     # Subtle parietal basement membrane double-layer seam
    col_inner_mid = hex_to_linear("#CA9378")    # Luminous dusty peach-sienna inner parietal wall
    col_inner_deep = hex_to_linear("#9C6750")   # Warm recessed Bowman's space behind glomerulus

    bm = bmesh.new()
    vert_colors: list[tuple[float, float, float]] = []

    n_long = 74
    n_outer = 34
    n_inner = 32
    n_bevel = 6

    rings = []

    for i in range(n_long + 1):
        s = i / n_long

        if s < 0.72:
            u_dome = s / 0.72
            # Start at phi = 0.14*pi (~25 deg) so vascular hilum frames afferent/efferent cleanly
            # without wrapping a thin ribbon across the front of the wide afferent arteriole!
            phi = math.pi * (0.145 + 0.685 * u_dome)
            x = cup_center.x - math.cos(phi) * 1.03
            base_r_out = math.sin(phi) * 1.00
            wall_t = 0.112 + 0.014 * math.sin(phi)
            base_r_in = max(0.24, base_r_out - wall_t)
            y_scale = 0.96
            z_scale = 0.90
            cy = cup_center.y + 0.018 * math.sin(phi * 2.0)
            cz = cup_center.z
            # Keep front cutaway cleanly open across vascular pole (ang_start=0.45*pi near pole -> 0.36*pi across belly)
            pole_open = 1.0 - smoothstep(0.0, 0.24, u_dome)
            ang_start = (0.36 + 0.11 * pole_open) * math.pi
            ang_end = (1.64 - 0.11 * pole_open) * math.pi
        else:
            u_neck = (s - 0.72) / 0.28
            sm = smoothstep(0.0, 1.0, u_neck)
            phi_join = math.pi * 0.83
            x_join = cup_center.x - math.cos(phi_join) * 1.03
            r_out_join = math.sin(phi_join) * 1.00
            wall_join = 0.112 + 0.014 * math.sin(phi_join)
            r_in_join = r_out_join - wall_join

            x = x_join + (urinary_exit.x - x_join) * u_neck
            funnel_t = sm * 0.80 + (u_neck ** 0.78) * 0.20
            base_r_out = r_out_join * (1.0 - funnel_t) + exit_r_out * funnel_t
            base_r_in = r_in_join * (1.0 - funnel_t) + exit_r_in * funnel_t
            y_scale = 0.96 * (1.0 - sm) + 1.0 * sm
            z_scale = 0.90 * (1.0 - sm) + 1.0 * sm
            cy = (cup_center.y + 0.018 * math.sin(phi_join * 2.0)) * (1.0 - sm) + urinary_exit.y * sm
            cz = cup_center.z * (1.0 - sm) + urinary_exit.z * sm
            ang_start = (0.36 * (1.0 - sm) + 0.34 * sm) * math.pi
            ang_end = (1.64 * (1.0 - sm) + 1.66 * sm) * math.pi

        def slice_point(ang: float, r_val: float, is_outer: bool, is_inner: bool) -> Vector:
            pz = cz + math.cos(ang) * r_val * z_scale
            py = cy + math.sin(ang) * r_val * y_scale
            pt = Vector((x, py, pz))

            join_fade = 1.0 - smoothstep(0.84, 1.0, s)
            pole_fade = smoothstep(0.0, 0.12, s)
            env = join_fade * pole_fade
            if is_outer:
                # Subtle soft lobular/parietal tissue relief matching reference atlas feel
                disp = (0.015 * organic_fbm(pt, 3.0) + 0.006 * math.sin(ang * 9.0 + s * 12.0)) * env
                pt += Vector((0.0, math.sin(ang), math.cos(ang))) * disp
            elif is_inner:
                disp = 0.006 * organic_fbm(pt, 4.4) * env
                pt += Vector((0.0, math.sin(ang), math.cos(ang))) * disp
            return pt

        ring_verts = []
        r_mid = 0.5 * (base_r_out + base_r_in)
        r_half_w = 0.5 * (base_r_out - base_r_in)
        neck_color_blend = smoothstep(0.75, 1.0, s)

        # 1) Outer parietal wall
        for j in range(n_outer + 1):
            frac = j / n_outer
            ang = ang_start + frac * (ang_end - ang_start)
            pt = slice_point(ang, base_r_out, True, False)
            ring_verts.append(bm.verts.new(pt))

            light_dot = 0.52 * math.sin(ang) + 0.44 * math.cos(ang) + 0.22 * (1.0 - abs(s - 0.45))
            t_lit = max(0.0, min(1.0, 0.56 + 0.40 * light_dot))
            mid_c = lerp_rgb(col_outer_mid, col_tub_outer_mid, neck_color_blend)
            base_c = lerp_rgb(col_outer_shd, mid_c, min(1.0, t_lit * 1.18))
            base_c = lerp_rgb(base_c, col_outer_hi, smoothstep(0.56, 1.0, t_lit) * 0.68)
            mottle = 1.0 + 0.048 * organic_fbm(pt, 5.2)
            hilum_ao = 0.90 + 0.10 * smoothstep(0.0, 0.14, s)
            vert_colors.append(scale_rgb(base_c, mottle * hilum_ao))

        # 2) Lower-front rounded semicircular cutaway rim
        for j in range(1, n_bevel):
            bf = j / n_bevel
            phi_b = bf * math.pi
            r_b = r_mid + r_half_w * math.cos(phi_b)
            ang_bulge = ang_end + (r_half_w / max(0.22, r_mid)) * math.sin(phi_b) * 0.88
            seam_indent = math.exp(-((bf - 0.5) / 0.17) ** 2) * 0.007
            pt = slice_point(ang_bulge, r_b, False, False)
            pt.z -= seam_indent
            ring_verts.append(bm.verts.new(pt))

            seam_mix = math.exp(-((bf - 0.5) / 0.19) ** 2) * 0.50
            vert_colors.append(lerp_rgb(col_rim_cream, col_rim_seam, seam_mix))

        # 3) Inner Bowman's space parietal lining
        for j in range(n_inner + 1):
            frac = j / n_inner
            ang = ang_end - frac * (ang_end - ang_start)
            pt = slice_point(ang, base_r_in, False, True)
            ring_verts.append(bm.verts.new(pt))

            depth_back = max(0.0, -math.cos(ang))
            tuft_shadow = math.exp(-((pt.x - cup_center.x) / 0.68) ** 2 - ((pt.y - cup_center.y) / 0.60) ** 2)
            shd_t = max(0.0, min(1.0, depth_back * 0.58 + tuft_shadow * depth_back * 0.38))
            c_in_cup = lerp_rgb(col_inner_mid, col_inner_deep, shd_t)
            # Match Proximal_Tubule's exact inner lumen tone smoothly across the urinary neck (s in 0.72..1.0)
            c_in_tub = lerp_rgb(hex_to_linear("#CE9B7D"), hex_to_linear("#9B674E"), depth_back * 0.72)
            c_in = lerp_rgb(c_in_cup, c_in_tub, smoothstep(0.70, 0.98, s))
            mottle = 1.0 + 0.042 * organic_fbm(pt, 5.8) * (1.0 - smoothstep(0.84, 1.0, s))
            vert_colors.append(scale_rgb(c_in, mottle))

        # 4) Upper-front rounded semicircular cutaway rim
        for j in range(1, n_bevel):
            bf = j / n_bevel
            phi_b = math.pi * (1.0 - bf)
            r_b = r_mid + r_half_w * math.cos(phi_b)
            ang_bulge = ang_start - (r_half_w / max(0.22, r_mid)) * math.sin(phi_b) * 0.88
            seam_indent = math.exp(-((bf - 0.5) / 0.17) ** 2) * 0.007
            pt = slice_point(ang_bulge, r_b, False, False)
            pt.z -= seam_indent
            ring_verts.append(bm.verts.new(pt))

            seam_mix = math.exp(-((bf - 0.5) / 0.19) ** 2) * 0.50
            vert_colors.append(lerp_rgb(col_rim_cream, col_rim_seam, seam_mix))

        rings.append(ring_verts)

    # Connect quad strips
    ring_len = len(rings[0])
    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(ring_len):
            jn = (j + 1) % ring_len
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    # Cleanly cap the vascular pole lip (ring 0)
    cap_c_profile_ring(
        bm,
        vert_colors,
        rings[0],
        n_outer=n_outer,
        n_bevel=n_bevel,
        n_inner=n_inner,
        outward_dir=Vector((-1.0, 0.0, 0.0)),
        extrude_dist=0.028,
        col_cap=col_outer_mid,
        flip_winding=True,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    apply_vertex_colors(mesh, vert_colors)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Sculpted Cutaway Proximal Tubule (with Brush Border & Cuboidal Rim)
# =============================================================================

def build_proximal_tubule_sculpted(
    name: str,
    points: list[tuple],
    inner_radii: list[float],
    wall_thickness: float,
    mat,
):
    """
    Constructs a manifold double-walled cutaway proximal convoluted tubule emerging
    seamlessly from Bowman's urinary pole, with soft cuboidal epithelial outer
    lobules, rounded beveled cutaway rim, brush-border inner microvilli ridges,
    and a clean capped distal exit lip.
    """
    col_outer_hi = hex_to_linear("#EED3B9")     # Warm sunlit peach-ochre highlight
    col_outer_mid = hex_to_linear("#DDA988")    # Soft organic apricot-parchment renal tubule
    col_outer_shd = hex_to_linear("#B88164")    # Warm terracotta underside shadow
    col_rim_cream = hex_to_linear("#F5E7D5")    # Clean sculpted cutaway cuboidal epithelium
    col_rim_cell = hex_to_linear("#CE9679")     # Subtle cuboidal cell boundary line
    col_inner_ridge = hex_to_linear("#CE9B7D")  # Warm brush-border microvilli ridge crests
    col_inner_deep = hex_to_linear("#9B674E")   # Warm luminous terracotta-sienna lumen trough

    dense_pts, dense_rin, dense_u = sample_catmull(points, inner_radii, samples_per_seg=22)
    tangents, u_list, v_list = compute_front_aligned_frames(dense_pts)

    bm = bmesh.new()
    vert_colors: list[tuple[float, float, float]] = []

    n_outer = 26
    n_inner = 28
    n_bevel = 5
    ang_start = 0.34 * math.pi
    ang_end = 1.66 * math.pi

    rings = []
    n_stations = len(dense_pts)

    for idx in range(n_stations):
        center = dense_pts[idx]
        u_ax = u_list[idx]
        v_ax = v_list[idx]
        s = dense_u[idx]

        r_in = dense_rin[idx]
        w_t = wall_thickness * (1.0 - 0.10 * s)
        r_out = r_in + w_t
        r_mid = 0.5 * (r_out + r_in)
        r_half_w = 0.5 * w_t

        start_blend = smoothstep(0.0, 0.09, s)
        end_blend = 1.0 - smoothstep(0.95, 1.0, s)
        env = start_blend * end_blend

        ring_verts = []

        # 1) Outer epithelial wall
        for j in range(n_outer + 1):
            frac = j / n_outer
            ang = ang_start + frac * (ang_end - ang_start)
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            pt_base = center + rad_dir * r_out
            ridge = 0.009 * math.sin(s * 50.0 + math.sin(ang * 2.0) * 0.5)
            pillow = 0.007 * organic_fbm(pt_base, 5.8)
            pt = center + rad_dir * (r_out + (ridge + pillow) * env)
            ring_verts.append(bm.verts.new(pt))

            lit = max(0.0, min(1.0, 0.54 + 0.34 * rad_dir.y + 0.28 * rad_dir.z))
            c = lerp_rgb(col_outer_shd, col_outer_mid, min(1.0, lit * 1.22))
            c = lerp_rgb(c, col_outer_hi, smoothstep(0.56, 1.0, lit) * 0.65)
            ao = 1.0 + 0.06 * (ridge / 0.009) * env + 0.04 * organic_fbm(pt, 6.5)
            vert_colors.append(scale_rgb(c, ao))

        # 2) Lower-front rounded cutaway rim
        for j in range(1, n_bevel):
            bf = j / n_bevel
            phi_b = bf * math.pi
            r_b = r_mid + r_half_w * math.cos(phi_b)
            ang_b = ang_end + (r_half_w / max(0.18, r_mid)) * math.sin(phi_b) * 0.90
            rad_dir = u_ax * math.cos(ang_b) + v_ax * math.sin(ang_b)
            ring_verts.append(bm.verts.new(center + rad_dir * r_b))

            cell_tick = 0.5 + 0.5 * math.sin(s * 68.0)
            seam_mix = (0.30 * (1.0 - abs(bf - 0.5) * 2.0)) * (0.55 + 0.45 * cell_tick)
            vert_colors.append(lerp_rgb(col_rim_cream, col_rim_cell, seam_mix))

        # 3) Inner brush-border lumen lining
        for j in range(n_inner + 1):
            frac = j / n_inner
            ang = ang_end - frac * (ang_end - ang_start)
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            flute = 0.009 * math.cos((ang - math.pi) * 14.0 + math.sin(s * 20.0) * 0.7)
            transverse = 0.006 * math.sin(s * 46.0)
            pt = center + rad_dir * (r_in + (flute + transverse) * env)
            ring_verts.append(bm.verts.new(pt))

            depth_back = max(0.0, -math.cos(ang))
            groove_ao = 0.5 + 0.5 * (flute / 0.009)
            shd = max(0.0, min(1.0, depth_back * 0.72 + (1.0 - groove_ao) * 0.22))
            vert_colors.append(lerp_rgb(col_inner_ridge, col_inner_deep, shd))

        # 4) Upper-front rounded cutaway rim
        for j in range(1, n_bevel):
            bf = j / n_bevel
            phi_b = math.pi * (1.0 - bf)
            r_b = r_mid + r_half_w * math.cos(phi_b)
            ang_b = ang_start - (r_half_w / max(0.18, r_mid)) * math.sin(phi_b) * 0.90
            rad_dir = u_ax * math.cos(ang_b) + v_ax * math.sin(ang_b)
            ring_verts.append(bm.verts.new(center + rad_dir * r_b))

            cell_tick = 0.5 + 0.5 * math.sin(s * 68.0 + 1.5)
            seam_mix = (0.30 * (1.0 - abs(bf - 0.5) * 2.0)) * (0.55 + 0.45 * cell_tick)
            vert_colors.append(lerp_rgb(col_rim_cream, col_rim_cell, seam_mix))

        rings.append(ring_verts)

    ring_len = len(rings[0])
    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(ring_len):
            jn = (j + 1) % ring_len
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    # Cleanly cap distal exit lip with zero corner artifacts
    cap_c_profile_ring(
        bm,
        vert_colors,
        rings[-1],
        n_outer=n_outer,
        n_bevel=n_bevel,
        n_inner=n_inner,
        outward_dir=tangents[-1],
        extrude_dist=0.024,
        col_cap=col_rim_cream,
        flip_winding=False,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    apply_vertex_colors(mesh, vert_colors)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)

    # Return sampled (center, outer_radius) pairs so peritubular vessels can stay cleanly clear
    clearance_samples = [
        (dense_pts[i], dense_rin[i] + wall_thickness * (1.0 - 0.10 * dense_u[i]))
        for i in range(0, len(dense_pts), 2)
    ]
    return obj, clearance_samples


# =============================================================================
# 3. Sleek Organically Contoured SGLT2 Reabsorption Collar
# =============================================================================

def build_sglt2_zone_sculpted(
    name: str,
    tubule_points: list[tuple],
    tubule_inner_radii: list[float],
    tubule_wall_thickness: float,
    mat,
):
    """
    Constructs a sleek, organically contoured translucent collar hugging the early
    proximal convoluted tubule (S1-S2 segment) with subtle feathered ends and
    delicate fluted cotransporter domain ridges along the wall.
    Clean single-color material (no vertex hue tinting) so Three.js shifts it
    vibrantly from pine green (#1d5e4b) -> amber (#d69224) -> alert red (#c94333).
    """
    dense_pts, dense_rin, dense_u = sample_catmull(tubule_points, tubule_inner_radii, samples_per_seg=22)
    tangents, u_list, v_list = compute_front_aligned_frames(dense_pts)

    seg_indices = [i for i, u in enumerate(dense_u) if 0.05 <= u <= 0.56]
    n_seg = len(seg_indices)

    bm = bmesh.new()
    n_outer = 24
    n_inner = 20
    n_bevel = 4
    ang_start = 0.30 * math.pi
    ang_end = 1.70 * math.pi

    rings = []
    for k, idx in enumerate(seg_indices):
        s_local = k / max(1, n_seg - 1)
        center = dense_pts[idx]
        u_ax = u_list[idx]
        v_ax = v_list[idx]
        u_global = dense_u[idx]

        taper = math.sin(s_local * math.pi) ** 0.62
        tub_r_out = dense_rin[idx] + tubule_wall_thickness * (1.0 - 0.10 * u_global)
        # Generous clearance (+0.024) above max tubule ridge+pillow amplitude (0.016) -> ZERO poke-through!
        r_inner_cuff = tub_r_out + 0.024
        cuff_thick = 0.010 + 0.036 * taper
        r_outer_cuff = r_inner_cuff + cuff_thick
        r_mid = 0.5 * (r_outer_cuff + r_inner_cuff)
        r_hw = 0.5 * cuff_thick

        # Subtle biological transporter rib contour (sleek, never noisy)
        rib = 0.007 * taper * (0.5 + 0.5 * math.sin(s_local * math.pi * 8.0))

        ring_verts = []
        # 1) Outer contour
        for j in range(n_outer + 1):
            frac = j / n_outer
            ang = ang_start + frac * (ang_end - ang_start)
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            # Gentle emphasis near the front cutaway lips where SGLT2 transport is read most clearly
            lip_accent = 1.0 + 0.35 * (abs(frac - 0.5) * 2.0) ** 2
            pt = center + rad_dir * (r_outer_cuff + rib * lip_accent)
            ring_verts.append(bm.verts.new(pt))

        # 2) Lower bevel
        for j in range(1, n_bevel):
            bf = j / n_bevel
            phi_b = bf * math.pi
            r_b = r_mid + r_hw * math.cos(phi_b)
            ang_b = ang_end + (r_hw / max(0.2, r_mid)) * math.sin(phi_b) * 0.9
            rad_dir = u_ax * math.cos(ang_b) + v_ax * math.sin(ang_b)
            ring_verts.append(bm.verts.new(center + rad_dir * r_b))

        # 3) Inner conforming surface
        for j in range(n_inner + 1):
            frac = j / n_inner
            ang = ang_end - frac * (ang_end - ang_start)
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            ring_verts.append(bm.verts.new(center + rad_dir * r_inner_cuff))

        # 4) Upper bevel
        for j in range(1, n_bevel):
            bf = j / n_bevel
            phi_b = math.pi * (1.0 - bf)
            r_b = r_mid + r_hw * math.cos(phi_b)
            ang_b = ang_start - (r_hw / max(0.2, r_mid)) * math.sin(phi_b) * 0.9
            rad_dir = u_ax * math.cos(ang_b) + v_ax * math.sin(ang_b)
            ring_verts.append(bm.verts.new(center + rad_dir * r_b))

        rings.append(ring_verts)

    ring_len = len(rings[0])
    for i in range(len(rings) - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(ring_len):
            jn = (j + 1) % ring_len
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    # Smoothly close start & end rings
    dummy_vc: list[tuple[float, float, float]] = []
    cap_c_profile_ring(
        bm, dummy_vc, rings[0], n_outer, n_bevel, n_inner,
        outward_dir=-tangents[seg_indices[0]], extrude_dist=0.008,
        col_cap=(1.0, 1.0, 1.0), flip_winding=True,
    )
    cap_c_profile_ring(
        bm, dummy_vc, rings[-1], n_outer, n_bevel, n_inner,
        outward_dir=tangents[seg_indices[-1]], extrude_dist=0.008,
        col_cap=(1.0, 1.0, 1.0), flip_winding=False,
    )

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
# 4. Sculpted Organic Vascular Tubes (Arterioles, Glomerulus, Peritubular)
# =============================================================================

def append_organic_vessel_to_bmesh(
    bm: bmesh.types.BMesh,
    vert_colors: list[tuple[float, float, float]],
    points: list[tuple],
    radii: list[float],
    col_start_hi: tuple[float, float, float],
    col_start_mid: tuple[float, float, float],
    col_start_shd: tuple[float, float, float],
    col_end_hi: tuple[float, float, float] | None = None,
    col_end_mid: tuple[float, float, float] | None = None,
    col_end_shd: tuple[float, float, float] | None = None,
    col_lumen: tuple[float, float, float] | None = None,
    ring_steps: int = 20,
    samples_per_seg: int = 12,
    muscle_rings: float = 0.0,
    muscle_freq: float = 28.0,
    organic_amp: float = 0.005,
    organic_freq: float = 6.5,
    open_mouth_start: bool = False,
    open_mouth_end: bool = False,
    cap_start: bool = False,
    cap_end: bool = False,
    wall_ratio: float = 0.25,
    clearance_tubule: list[tuple[Vector, float]] | None = None,
    clearance_margin: float = 0.07,
    color_grad_end_u: float = 1.0,
    podocyte_bands: list[tuple[float, float]] | None = None,
    col_podocyte_hi: tuple[float, float, float] | None = None,
    col_podocyte_shd: tuple[float, float, float] | None = None,
):
    """Appends an organically sculpted vessel with optional tubule clearance & podocyte sheath bands."""
    if col_end_hi is None:
        col_end_hi = col_start_hi
    if col_end_mid is None:
        col_end_mid = col_start_mid
    if col_end_shd is None:
        col_end_shd = col_start_shd
    if col_lumen is None:
        col_lumen = scale_rgb(col_start_shd, 0.50)

    dense_pts, dense_r, dense_u = sample_catmull(points, radii, samples_per_seg=samples_per_seg)
    if clearance_tubule is not None:
        dense_pts = enforce_tubule_clearance(dense_pts, dense_r, clearance_tubule, margin=clearance_margin)

    tangents, u_list, v_list = compute_bishop_frames(dense_pts)

    rings = []
    n_st = len(dense_pts)

    for idx in range(n_st):
        center = dense_pts[idx]
        u_ax = u_list[idx]
        v_ax = v_list[idx]
        s = dense_u[idx]
        r_base = dense_r[idx]

        env_ends = smoothstep(0.0, 0.08, s) * (1.0 - smoothstep(0.92, 1.0, s))
        ring_mod = 1.0 + muscle_rings * env_ends * math.sin(s * muscle_freq)

        # Optional subtle podocyte foot-process sheath band wrapping a segment of glomerular capillary
        pod_weight = 0.0
        if podocyte_bands:
            for b0, b1 in podocyte_bands:
                if b0 <= s <= b1:
                    local_t = (s - b0) / max(1e-4, b1 - b0)
                    pod_weight = max(pod_weight, math.sin(local_t * math.pi) ** 0.75)

        c_t = smoothstep(0.0, max(0.05, color_grad_end_u), s)
        c_hi = lerp_rgb(col_start_hi, col_end_hi, c_t)
        c_mid = lerp_rgb(col_start_mid, col_end_mid, c_t)
        c_shd = lerp_rgb(col_start_shd, col_end_shd, c_t)

        ring_verts = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            pt_ref = center + rad_dir * r_base
            n_val = organic_fbm(pt_ref, organic_freq)

            # Delicate podocyte pedicel ridges when inside a podocyte sheath band
            pod_ridge = 0.0
            pod_color_mix = 0.0
            if pod_weight > 0.01:
                pedicel = 0.5 + 0.5 * math.sin(ang * 5.0 + s * 42.0)
                pod_ridge = 0.011 * pod_weight * (0.55 + 0.45 * pedicel)
                pod_color_mix = pod_weight * (0.42 + 0.30 * pedicel)

            r_eff = r_base * ring_mod + organic_amp * n_val * (0.4 + 0.6 * env_ends) + pod_ridge
            pt = center + rad_dir * r_eff
            ring_verts.append(bm.verts.new(pt))

            lit = max(0.0, min(1.0, 0.52 + 0.36 * rad_dir.y + 0.32 * rad_dir.z - 0.12 * rad_dir.x))
            c = lerp_rgb(c_shd, c_mid, min(1.0, lit * 1.24))
            c = lerp_rgb(c, c_hi, smoothstep(0.56, 1.0, lit) * 0.72)

            if pod_color_mix > 0.01 and col_podocyte_hi is not None and col_podocyte_shd is not None:
                c_pod = lerp_rgb(col_podocyte_shd, col_podocyte_hi, lit)
                c = lerp_rgb(c, c_pod, min(0.76, pod_color_mix))

            mod = 1.0 + 0.05 * n_val + 0.03 * (ring_mod - 1.0) / max(0.01, abs(muscle_rings) + 0.01)
            vert_colors.append(scale_rgb(c, mod))
        rings.append(ring_verts)

    for i in range(n_st - 1):
        rA = rings[i]
        rB = rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))

    def add_open_mouth(end_ring, center, tangent, u_ax, v_ax, r_base, flip_dir: bool, c_rim, c_lum):
        sign = -1.0 if flip_dir else 1.0
        r_in = r_base * (1.0 - wall_ratio)
        r_mid = r_base * (1.0 - wall_ratio * 0.5)
        lip_ring, inner_ring, deep_ring = [], [], []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            lip_ring.append(bm.verts.new(center + tangent * (sign * r_base * 0.14) + rad_dir * r_mid))
            vert_colors.append(c_rim)
            inner_ring.append(bm.verts.new(center + tangent * (sign * -r_base * 0.04) + rad_dir * r_in))
            vert_colors.append(lerp_rgb(c_rim, c_lum, 0.55))
            deep_ring.append(bm.verts.new(center + tangent * (sign * -r_base * 0.45) + rad_dir * (r_in * 0.84)))
            vert_colors.append(c_lum)

        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            if flip_dir:
                bm.faces.new((lip_ring[j], lip_ring[jn], end_ring[jn], end_ring[j]))
                bm.faces.new((inner_ring[j], inner_ring[jn], lip_ring[jn], lip_ring[j]))
                bm.faces.new((deep_ring[j], deep_ring[jn], inner_ring[jn], inner_ring[j]))
            else:
                bm.faces.new((end_ring[j], end_ring[jn], lip_ring[jn], lip_ring[j]))
                bm.faces.new((lip_ring[j], lip_ring[jn], inner_ring[jn], inner_ring[j]))
                bm.faces.new((inner_ring[j], inner_ring[jn], deep_ring[jn], deep_ring[j]))

        v_ctr = bm.verts.new(center + tangent * (sign * -r_base * 0.54))
        vert_colors.append(scale_rgb(c_lum, 0.55))
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            if flip_dir:
                bm.faces.new((v_ctr, deep_ring[jn], deep_ring[j]))
            else:
                bm.faces.new((v_ctr, deep_ring[j], deep_ring[jn]))

    def add_round_cap(end_ring, center, tangent, u_ax, v_ax, r_base, flip_dir: bool, c_cap):
        sign = -1.0 if flip_dir else 1.0
        mid_ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * 2.0 * math.pi
            rad_dir = u_ax * math.cos(ang) + v_ax * math.sin(ang)
            mid_ring.append(bm.verts.new(center + tangent * (sign * r_base * 0.44) + rad_dir * (r_base * 0.66)))
            vert_colors.append(c_cap)
        tip = bm.verts.new(center + tangent * (sign * r_base * 0.70))
        vert_colors.append(c_cap)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            if flip_dir:
                bm.faces.new((mid_ring[j], mid_ring[jn], end_ring[jn], end_ring[j]))
                bm.faces.new((tip, mid_ring[jn], mid_ring[j]))
            else:
                bm.faces.new((end_ring[j], end_ring[jn], mid_ring[jn], mid_ring[j]))
                bm.faces.new((tip, mid_ring[j], mid_ring[jn]))

    if open_mouth_start:
        c_rim = lerp_rgb(col_start_hi, hex_to_linear("#F3DFD2"), 0.36)
        add_open_mouth(rings[0], dense_pts[0], tangents[0], u_list[0], v_list[0], dense_r[0], True, c_rim, col_lumen)
    elif cap_start:
        add_round_cap(rings[0], dense_pts[0], tangents[0], u_list[0], v_list[0], dense_r[0], True, col_start_mid)

    if open_mouth_end:
        c_rim = lerp_rgb(col_end_hi, hex_to_linear("#E4EEEF"), 0.34)
        add_open_mouth(rings[-1], dense_pts[-1], tangents[-1], u_list[-1], v_list[-1], dense_r[-1], False, c_rim, col_lumen)
    elif cap_end:
        add_round_cap(rings[-1], dense_pts[-1], tangents[-1], u_list[-1], v_list[-1], dense_r[-1], False, col_end_mid)


def build_vessel_object(name: str, bm: bmesh.types.BMesh, vert_colors: list, mat, origin: Vector | None = None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    apply_vertex_colors(mesh, vert_colors)

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    smooth_mesh(obj)

    if origin is not None:
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.context.scene.cursor.location = origin
        bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

    return obj


# =============================================================================
# 5. Glomerulus Capillary Knot (6 Intertwined Loops + Harmonized Podocyte Sheaths)
# =============================================================================

def build_glomerulus_tuft(name: str, cup_center: Vector, mat):
    """
    Creates a rich, organically coiled 6-loop anastomosing glomerular capillary
    tuft nestled cleanly inside Bowman's space, with subtle harmonized visceral
    podocyte sheath ridges (no harsh white blobs) and baked crevice AO.
    Origin is placed strictly at `cup_center` for radial systolic pulsing.
    """
    col_art_hi = hex_to_linear("#D96E59")      # Warm sunlit arterial cinnabar highlight
    col_art_mid = hex_to_linear("#B84A39")     # Target muted arterial cinnabar #B84A39
    col_art_shd = hex_to_linear("#7A2B21")     # Deep shaded arterial crevice
    # Soft harmonized rose-peach podocyte epithelial sheen (subtle, anatomical, blends cleanly!)
    col_pod_hi = hex_to_linear("#E8B9A2")
    col_pod_shd = hex_to_linear("#BD7B68")

    # 6 intertwined capillary loops strictly inside Bowman's urinary space around (-0.78, 0.24, 0.0)
    loops = [
        # Loop 1: Upper-front crowning arch
        (
            [
                (-1.26, 0.42, 0.02),
                (-1.02, 0.68, 0.14),
                (-0.62, 0.78, 0.10),
                (-0.28, 0.56, 0.16),
                (-0.22, 0.22, 0.10),
                (-0.52, -0.02, 0.18),
                (-0.92, -0.06, 0.10),
                (-1.24, 0.02, 0.00),
            ],
            [0.095, 0.088, 0.085, 0.088, 0.082, 0.086, 0.082, 0.084],
            [(0.24, 0.40)],
        ),
        # Loop 2: Hero central-front undulating S-coil
        (
            [
                (-1.24, 0.36, 0.06),
                (-0.94, 0.36, 0.28),
                (-0.66, 0.52, 0.26),
                (-0.44, 0.26, 0.30),
                (-0.68, 0.08, 0.28),
                (-0.50, -0.18, 0.18),
                (-0.88, -0.22, 0.14),
                (-1.22, 0.03, 0.02),
            ],
            [0.088, 0.085, 0.088, 0.085, 0.086, 0.082, 0.082, 0.080],
            [(0.34, 0.52), (0.64, 0.78)],
        ),
        # Loop 3: Lower-front sweeping lobule
        (
            [
                (-1.24, 0.32, 0.02),
                (-1.06, 0.08, 0.16),
                (-0.84, -0.28, 0.12),
                (-0.46, -0.32, 0.06),
                (-0.24, -0.06, 0.04),
                (-0.52, 0.18, 0.12),
                (-0.96, 0.14, 0.08),
                (-1.24, 0.01, 0.00),
            ],
            [0.086, 0.082, 0.086, 0.084, 0.080, 0.082, 0.080, 0.082],
            [(0.30, 0.46)],
        ),
        # Loop 4: Upper-deep background arch
        (
            [
                (-1.26, 0.40, -0.04),
                (-0.96, 0.62, -0.22),
                (-0.54, 0.64, -0.26),
                (-0.28, 0.36, -0.18),
                (-0.58, 0.22, -0.28),
                (-0.94, 0.28, -0.20),
                (-1.24, 0.05, -0.04),
            ],
            [0.086, 0.082, 0.085, 0.080, 0.082, 0.080, 0.080],
            None,
        ),
        # Loop 5: Lower-deep background coil
        (
            [
                (-1.24, 0.34, -0.04),
                (-0.88, 0.14, -0.26),
                (-0.46, 0.08, -0.24),
                (-0.34, -0.20, -0.16),
                (-0.74, -0.30, -0.18),
                (-1.06, -0.14, -0.12),
                (-1.24, 0.01, -0.02),
            ],
            [0.084, 0.080, 0.084, 0.082, 0.082, 0.080, 0.080],
            None,
        ),
        # Loop 6: Urinary-pole-facing anastomosing lobule
        (
            [
                (-0.62, 0.72, 0.06),
                (-0.32, 0.54, -0.06),
                (-0.18, 0.26, 0.02),
                (-0.26, -0.04, -0.08),
                (-0.48, -0.24, 0.02),
                (-0.76, -0.16, -0.06),
            ],
            [0.072, 0.078, 0.082, 0.078, 0.074, 0.070],
            [(0.32, 0.54)],
        ),
    ]

    bm = bmesh.new()
    vert_colors: list[tuple[float, float, float]] = []

    for pts, rads, pbands in loops:
        append_organic_vessel_to_bmesh(
            bm,
            vert_colors,
            pts,
            rads,
            col_start_hi=col_art_hi,
            col_start_mid=col_art_mid,
            col_start_shd=col_art_shd,
            ring_steps=16,
            samples_per_seg=10,
            muscle_rings=0.05,
            muscle_freq=34.0,
            organic_amp=0.007,
            organic_freq=9.0,
            cap_start=True,
            cap_end=True,
            podocyte_bands=pbands,
            col_podocyte_hi=col_pod_hi,
            col_podocyte_shd=col_pod_shd,
        )

    # Bake soft crevice AO onto capillary vertices for rich 3D layered depth
    for idx, v in enumerate(bm.verts):
        rel = v.co - cup_center
        r_dist = rel.length
        radial_ao = 0.68 + 0.32 * smoothstep(0.14, 0.56, r_dist)
        z_ao = 0.78 + 0.22 * smoothstep(-0.26, 0.26, rel.z)
        vert_colors[idx] = scale_rgb(vert_colors[idx], radial_ao * z_ao)

    return build_vessel_object(name, bm, vert_colors, mat, origin=cup_center)


# =============================================================================
# 6. Main Nephron Assembly
# =============================================================================

def build_nephron(output_path: str):
    clear_scene()

    # Museum-grade matte-satin Anatomical Atlas materials
    mat_capsule = make_vertex_color_material(
        "Mat_Bowman_Capsule",
        roughness=0.58,
        coat=0.06,
        specular=0.32,
        use_vertex_color=True,
    )
    mat_arteriole_in = make_vertex_color_material(
        "Mat_Afferent_Arteriole",
        roughness=0.45,
        coat=0.14,
        specular=0.38,
        use_vertex_color=True,
    )
    mat_arteriole_out = make_vertex_color_material(
        "Mat_Efferent_Arteriole",
        roughness=0.47,
        coat=0.12,
        specular=0.36,
        use_vertex_color=True,
    )
    mat_glomerulus = make_vertex_color_material(
        "Mat_Glomerulus_Tuft",
        roughness=0.44,
        coat=0.15,
        specular=0.38,
        emission=hex_to_linear("#B84A39"),
        emission_strength=0.035,
        use_vertex_color=True,
    )
    mat_tubule = make_vertex_color_material(
        "Mat_Proximal_Tubule",
        roughness=0.58,
        coat=0.06,
        specular=0.30,
        use_vertex_color=True,
    )
    # SGLT2 zone keeps neutral base material (no vertex hue tinting) for clean
    # dynamic pine green -> amber -> alert red color shifting in Three.js!
    mat_sglt2 = make_vertex_color_material(
        "Mat_SGLT2_Zone",
        roughness=0.32,
        alpha=0.54,
        coat=0.16,
        specular=0.40,
        emission=hex_to_linear("#1E5C49"),
        emission_strength=0.22,
        use_vertex_color=False,
        fallback_base_color=hex_to_linear("#1E3A34"),
    )
    mat_peritubular = make_vertex_color_material(
        "Mat_Peritubular_Capillary",
        roughness=0.48,
        coat=0.12,
        specular=0.38,
        use_vertex_color=True,
    )

    cup_center = Vector((-0.78, 0.24, 0.0))

    # Smooth, generously curved Proximal Tubule lumen centerline:
    # Starts horizontally collinear with Bowman's urinary pole at (0.18, 0.24, 0.00),
    # then sweeps in a graceful S-meander with generous bend radii (zero inner-rim pinch!).
    tubule_pts = [
        (0.18, 0.24, 0.00),
        (0.52, 0.25, 0.02),
        (0.96, 0.22, 0.06),
        (1.44, -0.06, 0.09),
        (1.66, -0.58, 0.04),
        (1.48, -1.12, -0.01),
        (1.76, -1.52, 0.04),
        (2.24, -1.68, 0.08),
    ]
    tubule_inner_radii = [0.275, 0.258, 0.242, 0.230, 0.220, 0.214, 0.208, 0.204]
    tubule_wall_thickness = 0.076

    # -------------------------------------------------------------------------
    # 1. Bowman_Capsule_Outer — Seamless double-layered sculpted cup -> urinary pole neck
    # -------------------------------------------------------------------------
    urinary_join = Vector((0.195, 0.24, 0.00))
    build_bowman_capsule_sculpted(
        "Bowman_Capsule_Outer",
        cup_center=cup_center,
        urinary_exit=urinary_join,
        exit_r_in=tubule_inner_radii[0],
        exit_r_out=tubule_inner_radii[0] + tubule_wall_thickness,
        mat=mat_capsule,
    )

    # -------------------------------------------------------------------------
    # 2. Afferent_Arteriole — Wide inlet with smooth-muscle rings, open mouth & flared hilum
    # -------------------------------------------------------------------------
    col_art_hi = hex_to_linear("#D66A56")
    col_art_mid = hex_to_linear("#B84A39")
    col_art_shd = hex_to_linear("#78281E")
    col_art_lum = hex_to_linear("#4B1510")

    bm_aff = bmesh.new()
    vc_aff: list[tuple[float, float, float]] = []
    afferent_pts = [
        (-2.40, 1.06, 0.28),
        (-1.96, 0.80, 0.14),
        (-1.58, 0.54, 0.06),
        (-1.26, 0.42, 0.02),
    ]
    append_organic_vessel_to_bmesh(
        bm_aff,
        vc_aff,
        afferent_pts,
        [0.205, 0.188, 0.172, 0.194],
        col_start_hi=col_art_hi,
        col_start_mid=col_art_mid,
        col_start_shd=col_art_shd,
        col_lumen=col_art_lum,
        ring_steps=24,
        samples_per_seg=14,
        muscle_rings=0.044,
        muscle_freq=30.0,
        organic_amp=0.0045,
        open_mouth_start=True,
        cap_end=True,
    )
    # Organic hilum bifurcation flare feeding upper and central glomerular lobules
    for stub_end in [(-1.10, 0.54, 0.08), (-1.10, 0.34, -0.04)]:
        append_organic_vessel_to_bmesh(
            bm_aff,
            vc_aff,
            [(-1.30, 0.42, 0.02), stub_end],
            [0.144, 0.092],
            col_start_hi=col_art_hi,
            col_start_mid=col_art_mid,
            col_start_shd=col_art_shd,
            ring_steps=14,
            samples_per_seg=6,
            cap_end=True,
        )
    build_vessel_object("Afferent_Arteriole", bm_aff, vc_aff, mat_arteriole_in)

    # -------------------------------------------------------------------------
    # 3. Efferent_Arteriole — Clearly narrower (~54% caliber) curving smoothly into peritubular trunk
    # -------------------------------------------------------------------------
    col_eff_hi = hex_to_linear("#C0584B")
    col_eff_mid = hex_to_linear("#A24036")
    col_eff_shd = hex_to_linear("#682622")
    col_ven_hi = hex_to_linear("#5B8E9F")
    col_ven_mid = hex_to_linear("#3A6B7C")
    col_ven_shd = hex_to_linear("#234452")
    col_trans_hi = lerp_rgb(col_eff_hi, col_ven_hi, 0.52)
    col_trans_mid = lerp_rgb(col_eff_mid, col_ven_mid, 0.52)
    col_trans_shd = lerp_rgb(col_eff_shd, col_ven_shd, 0.52)

    bm_eff = bmesh.new()
    vc_eff: list[tuple[float, float, float]] = []
    # Smooth, continuous U-curve around lower-left of Bowman's capsule (ZERO sharp corner!)
    efferent_pts = [
        (-1.24, 0.02, 0.00),
        (-1.62, -0.06, -0.06),
        (-2.04, -0.34, -0.16),
        (-2.12, -0.78, -0.24),
        (-1.80, -1.10, -0.28),
    ]
    append_organic_vessel_to_bmesh(
        bm_eff,
        vc_eff,
        efferent_pts,
        [0.130, 0.104, 0.098, 0.096, 0.096],
        col_start_hi=col_eff_hi,
        col_start_mid=col_eff_mid,
        col_start_shd=col_eff_shd,
        col_end_hi=col_trans_hi,
        col_end_mid=col_trans_mid,
        col_end_shd=col_trans_shd,
        ring_steps=20,
        samples_per_seg=14,
        muscle_rings=0.032,
        muscle_freq=26.0,
        organic_amp=0.004,
        cap_start=True,
        cap_end=True,
    )
    build_vessel_object("Efferent_Arteriole", bm_eff, vc_eff, mat_arteriole_out)

    # -------------------------------------------------------------------------
    # 4. Glomerulus_Tuft — 6 intertwined capillary loops + harmonized podocyte sheaths
    # -------------------------------------------------------------------------
    build_glomerulus_tuft("Glomerulus_Tuft", cup_center=cup_center, mat=mat_glomerulus)

    # -------------------------------------------------------------------------
    # 5. Proximal_Tubule — Seamless cutaway tubule with brush border & cuboidal rim
    # -------------------------------------------------------------------------
    _, tubule_clearance = build_proximal_tubule_sculpted(
        "Proximal_Tubule",
        points=tubule_pts,
        inner_radii=tubule_inner_radii,
        wall_thickness=tubule_wall_thickness,
        mat=mat_tubule,
    )

    # -------------------------------------------------------------------------
    # 6. SGLT2_Reabsorption_Zone — Sleek contoured translucent transport collar
    # -------------------------------------------------------------------------
    build_sglt2_zone_sculpted(
        "SGLT2_Reabsorption_Zone",
        tubule_points=tubule_pts,
        tubule_inner_radii=tubule_inner_radii,
        tubule_wall_thickness=tubule_wall_thickness,
        mat=mat_sglt2,
    )

    # -------------------------------------------------------------------------
    # 7. Peritubular_Capillary — Branching venous-slate plexus cleanly embracing (NEVER poking!) tubule
    # -------------------------------------------------------------------------
    bm_peri = bmesh.new()
    vc_peri: list[tuple[float, float, float]] = []
    col_ven_lum = hex_to_linear("#162B35")

    # Main collecting trunk seamlessly continuing tangent from efferent end (-1.80, -1.10, -0.28)
    peri_main = [
        (-1.84, -1.08, -0.28),
        (-1.38, -1.24, -0.30),
        (-0.34, -1.08, -0.28),
        (0.56, -0.52, -0.30),
        (0.96, -0.62, -0.30),
        (0.84, -1.16, -0.26),
        (1.18, -1.74, -0.18),
    ]
    append_organic_vessel_to_bmesh(
        bm_peri,
        vc_peri,
        peri_main,
        [0.096, 0.095, 0.096, 0.095, 0.095, 0.102, 0.118],
        col_start_hi=col_trans_hi,
        col_start_mid=col_trans_mid,
        col_start_shd=col_trans_shd,
        col_end_hi=col_ven_hi,
        col_end_mid=col_ven_mid,
        col_end_shd=col_ven_shd,
        col_lumen=col_ven_lum,
        ring_steps=18,
        samples_per_seg=14,
        organic_amp=0.004,
        cap_start=True,
        open_mouth_end=True,
        clearance_tubule=tubule_clearance,
        clearance_margin=0.075,
        color_grad_end_u=0.28,
    )

    # Branch A: Upper anastomosing arch curving gracefully BEHIND the SGLT2 segment (smooth Y-joins!)
    peri_upper_arch = [
        (0.08, -0.84, -0.30),
        (0.46, -0.20, -0.44),
        (0.78, 0.66, -0.28),
        (1.48, 0.50, -0.22),
        (2.02, -0.08, -0.22),
        (2.08, -0.62, -0.22),
        (1.62, -0.80, -0.44),
        (0.98, -0.64, -0.32),
    ]
    append_organic_vessel_to_bmesh(
        bm_peri,
        vc_peri,
        peri_upper_arch,
        [0.082, 0.068, 0.068, 0.068, 0.068, 0.066, 0.066, 0.080],
        col_start_hi=col_ven_hi,
        col_start_mid=col_ven_mid,
        col_start_shd=col_ven_shd,
        ring_steps=14,
        samples_per_seg=12,
        organic_amp=0.003,
        cap_start=True,
        cap_end=True,
        clearance_tubule=tubule_clearance,
        clearance_margin=0.08,
    )

    # Branch B: Lower lateral capillary loop embracing the lower proximal tubule bend from behind
    peri_lower_loop = [
        (1.98, -0.68, -0.24),
        (2.16, -1.06, -0.20),
        (1.78, -1.32, -0.44),
        (1.02, -1.36, -0.26),
    ]
    append_organic_vessel_to_bmesh(
        bm_peri,
        vc_peri,
        peri_lower_loop,
        [0.074, 0.062, 0.060, 0.078],
        col_start_hi=col_ven_hi,
        col_start_mid=col_ven_mid,
        col_start_shd=col_ven_shd,
        ring_steps=14,
        samples_per_seg=12,
        organic_amp=0.003,
        cap_start=True,
        cap_end=True,
        clearance_tubule=tubule_clearance,
        clearance_margin=0.08,
    )

    # Branch C: Delicate anastomosing venule cross-bridge beneath early tubule
    peri_bridge = [
        (-0.34, -1.08, -0.28),
        (0.24, -1.28, -0.24),
        (0.84, -1.16, -0.26),
    ]
    append_organic_vessel_to_bmesh(
        bm_peri,
        vc_peri,
        peri_bridge,
        [0.074, 0.058, 0.074],
        col_start_hi=col_ven_hi,
        col_start_mid=col_ven_mid,
        col_start_shd=col_ven_shd,
        ring_steps=12,
        samples_per_seg=10,
        organic_amp=0.003,
        cap_start=True,
        cap_end=True,
        clearance_tubule=tubule_clearance,
        clearance_margin=0.08,
    )

    build_vessel_object("Peritubular_Capillary", bm_peri, vc_peri, mat_peritubular)

    # -------------------------------------------------------------------------
    # Export GLB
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
    print(f"[NH MNK] Exported high-craft Nephron GLB -> {output_path} ({size_kb:.1f} KB)")


# =============================================================================
# Optional Headless Preview Renderer (True +Y-Up Front View on #F6F5F0 Paper)
# =============================================================================

def look_at_matrix(cam_pos: Vector, target: Vector, world_up: Vector = Vector((0.0, 1.0, 0.0))) -> Matrix:
    """Builds an exact right-handed camera matrix with true +Y up (matching Three.js!)."""
    forward = (target - cam_pos).normalized()
    right = forward.cross(world_up).normalized()
    up = right.cross(forward).normalized()
    # Blender camera looks down local -Z, local +Y is up, local +X is right
    m = Matrix((
        (right.x, up.x, -forward.x, cam_pos.x),
        (right.y, up.y, -forward.y, cam_pos.y),
        (right.z, up.z, -forward.z, cam_pos.z),
        (0.0,     0.0,  0.0,        1.0),
    ))
    return m


def render_preview(preview_path: str, angle_deg: float = 0.0):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 36
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 768
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"

    # Warm paper #F6F5F0 background (exact Style A color)
    world = bpy.data.worlds.new("AtlasPaperWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_to_linear("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.88

    # Soft museum studio lighting matching Three.js RoomEnvironment + key/fill/rim
    def add_area_light(name, loc, target, energy, size, color_hex):
        ldata = bpy.data.lights.new(name=name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = hex_to_linear(color_hex)
        lobj = bpy.data.objects.new(name=name, object_data=ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.matrix_world = look_at_matrix(Vector(loc), Vector(target))

    add_area_light("KeyLight", (4.2, 5.5, 6.2), (-0.05, -0.22, 0.0), 380.0, 5.5, "#FFF7EC")
    add_area_light("FillLight", (-5.2, -1.5, 4.5), (-0.05, -0.22, 0.0), 175.0, 6.0, "#D9ECF2")
    add_area_light("RimLight", (0.2, 3.8, -5.5), (-0.05, -0.22, 0.0), 160.0, 4.5, "#F7DEC7")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens_unit = "FOV"
    cam_data.angle = math.radians(44.0)
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    rad = math.radians(angle_deg)
    dist = 6.7
    target = Vector((-0.05, -0.22, 0.0))
    cam_pos = Vector((
        target.x + math.sin(rad) * dist,
        target.y + 0.10 + abs(math.sin(rad)) * 0.45,
        target.z + math.cos(rad) * dist,
    ))
    cam_obj.matrix_world = look_at_matrix(cam_pos, target, Vector((0.0, 1.0, 0.0)))
    scene.camera = cam_obj

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered preview -> {preview_path}")


if __name__ == "__main__":
    argv = sys.argv
    user_args = argv[argv.index("--") + 1 :] if "--" in argv else []

    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "nephron.glb")
    )
    preview_front = None
    preview_angle = None

    i = 0
    while i < len(user_args):
        arg = user_args[i]
        if arg == "--preview" and i + 1 < len(user_args):
            preview_front = user_args[i + 1]
            i += 2
        elif arg == "--preview-angle" and i + 1 < len(user_args):
            preview_angle = user_args[i + 1]
            i += 2
        elif not arg.startswith("--"):
            out = arg
            i += 1
        else:
            i += 1

    build_nephron(out)

    if preview_front:
        render_preview(preview_front, angle_deg=0.0)
    if preview_angle:
        render_preview(preview_angle, angle_deg=26.0)
