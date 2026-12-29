"""
NH MNK - Procedural 3D Lower-Limb Deep Vein Valve & Calf Muscle Pump Cutaway Generator (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas longitudinal front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior Longitudinal Cutaway View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Proximal (Upward toward Popliteal -> Femoral Vein -> IVC -> Right Heart -> Pulmonary Artery)
  - -Y = Distal (Downward from foot & deep calf venous plexus)
  - -X = Left Calf Muscle Belly (Soleus / Gastrocnemius medial head + deep crural fascia)
  - +X = Right Calf Muscle Belly (Soleus / Gastrocnemius lateral head + deep crural fascia)
  - +Z = Anterior (Front): Crisp beveled 3-layer longitudinal cutaway window facing camera

Exact 9 Named Meshes (for Three.js real-time physiological animation in OrganViewport.tsx):
  1. Deep_Vein_Wall         (origin [ 0.00,  0.00,  0.00]) - 3-layer beveled venous trunk w/ 2 ampullary valve sinuses & tributaries
  2. Calf_Muscle_Left       (origin [-1.22,  0.00,  0.00]) - Sculpted pennate soleus/gastrocnemius muscle belly + fascia sheath
  3. Calf_Muscle_Right      (origin [+1.22,  0.00,  0.00]) - Symmetrical right calf muscle pump belly + fascia sheath
  4. Valve_Lower_Left       (origin [-0.47, -0.82, -0.02]) - Lower semilunar bicuspid valve left leaflet (hinged at wall)
  5. Valve_Lower_Right      (origin [+0.47, -0.82, -0.02]) - Lower semilunar bicuspid valve right leaflet (hinged at wall)
  6. Valve_Upper_Left       (origin [-0.47, +0.38, -0.02]) - Upper semilunar bicuspid valve left leaflet (hinged at wall)
  7. Valve_Upper_Right      (origin [+0.47, +0.38, -0.02]) - Upper semilunar bicuspid valve right leaflet (hinged at wall)
  8. DVT_Thrombus_Core      (origin [-0.26, -0.54, -0.04]) - Stratified red fibrin-RBC thrombus growing from lower valve sinus pocket
  9. Embolus_Detached_Clot  (origin [ 0.02,  0.86,  0.02]) - Detached mobile thromboembolus shooting toward +Y pulmonary artery

Three.js 3D Anchors (matching exact mesh coordinates):
  - muscle:   [-1.22,  0.05, 0.36]  (Calf Muscle Pump / Soleus Belly)
  - valve:    [ 0.44, -0.56, 0.22]  (Bicuspid Venous Valve & Sinus Pocket)
  - thrombus: [-0.24, -0.46, 0.26]  (Valve Sinus Stasis & DVT Thrombus)
  - embolus:  [ 0.04,  1.10, 0.26]  (Proximal Outflow -> Pulmonary Embolism Pathway)
  - wall:     [ 0.62,  0.65, 0.24]  (Deep Vein Wall & Hydrostatic Column)

Three.js Flow Curves:
  - Main upward venous return stream:
    (0.0, -1.68, 0.06) -> (0.0, -0.95, 0.08) -> (0.0, -0.35, 0.08) -> (0.0, 0.25, 0.08) -> (0.0, 0.95, 0.08) -> (0.0, 1.72, 0.06)
  - Lower sinus stasis vortex loop (left pocket):
    (-0.18, -0.34, 0.04) -> (-0.42, -0.46, 0.02) -> (-0.46, -0.66, -0.02) -> (-0.30, -0.74, 0.02) -> (-0.16, -0.56, 0.06)

Recommended 5-Step Camera Presets (position, target):
  - Step 0 (Calf Muscle Pump & One-Way Valves):  pos [ 0.25,  0.05, 6.20], target [ 0.00,  0.00, 0.00]
  - Step 1 (Sitting Stasis & Sinus Vortex):      pos [-0.55, -0.42, 4.35], target [-0.14, -0.50, 0.00]
  - Step 2 (DVT Clot Growth & Calf Swelling):    pos [ 0.48, -0.25, 4.75], target [-0.08, -0.32, 0.00]
  - Step 3 (Massage/Heat -> Embolus to Lung):    pos [-0.30,  0.55, 4.65], target [ 0.00,  0.52, 0.00]
  - Step 4 (Global Clinical Overview):           pos [ 0.72,  0.18, 6.55], target [ 0.00,  0.00, 0.00]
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
    ring_steps: int = 16,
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


# =============================================================================
# Shared Parametric Deep Vein & Valve Sinus Profile
# =============================================================================

VEIN_Y_MIN = -1.82
VEIN_Y_MAX = +1.82
Z_CUT = 0.06  # Front cutaway plane (+Z open)

LOWER_VALVE_Y = -0.82
UPPER_VALVE_Y = +0.38


def vein_center_x(y: float) -> float:
    """Gentle natural physiological S-curve so the vein feels organic, never a stiff pipe."""
    return 0.032 * math.sin(y * 1.15)


def vein_inner_radius(y: float) -> float:
    """
    Base lumen radius ~0.455 with two pronounced ampullary valve sinuses (venous pockets)
    just downstream (+Y) of each valve attachment line!
    """
    base = 0.455 + 0.022 * smoothstep(-1.8, 1.8, y)
    sinus_lower = 0.155 * math.exp(-((y - (LOWER_VALVE_Y + 0.24)) / 0.23) ** 2)
    sinus_upper = 0.145 * math.exp(-((y - (UPPER_VALVE_Y + 0.24)) / 0.23) ** 2)
    # Subtle constriction right at valve ring attachment
    ring_lower = -0.024 * math.exp(-((y - LOWER_VALVE_Y) / 0.085) ** 2)
    ring_upper = -0.024 * math.exp(-((y - UPPER_VALVE_Y) / 0.085) ** 2)
    return base + sinus_lower + sinus_upper + ring_lower + ring_upper


def vein_wall_thickness(y: float) -> float:
    """Venous tunica thickness (~0.125) subtly thinner over valve sinus ampulla."""
    base = 0.130
    thin_l = -0.018 * math.exp(-((y - (LOWER_VALVE_Y + 0.24)) / 0.24) ** 2)
    thin_u = -0.016 * math.exp(-((y - (UPPER_VALVE_Y + 0.24)) / 0.24) ** 2)
    return base + thin_l + thin_u


def eval_vein_point(y: float, theta: float, outer: bool = True) -> Vector:
    """
    theta in [-pi/2, +pi/2]:
      theta = -pi/2 -> Left cutaway edge (-X, z = Z_CUT)
      theta = 0     -> Posterior wall center (0, z = Z_CUT - Rz)
      theta = +pi/2 -> Right cutaway edge (+X, z = Z_CUT)
    """
    cx = vein_center_x(y)
    r_in = vein_inner_radius(y)
    thick = vein_wall_thickness(y)
    r = (r_in + thick) if outer else r_in
    # Slight elliptical flattening front-to-back (natural venous cross-section)
    rx = r * 1.03
    rz = r * 0.94
    if outer:
        # Subtle organic exterior adventitia surface ripple
        ripple = 0.008 * math.sin(y * 7.5 + theta * 3.0) + 0.005 * math.cos(y * 13.0 - theta * 5.0)
        rx += ripple
        rz += ripple * 0.8
    x = cx + rx * math.sin(theta)
    z = Z_CUT - rz * math.cos(theta)
    return Vector((x, y, z))


# =============================================================================
# 1. Deep_Vein_Wall (3-Layer Beveled Longitudinal Cutaway + Valve Sinuses + Tributaries)
# =============================================================================

def build_deep_vein_wall(mat_adventitia, mat_media_cut, mat_intima):
    y_steps = 92
    t_steps = 54
    rim_steps = 5  # seg0=outer adventitia, seg1..3=tunica media cut, seg4=intima lip

    bm = bmesh.new()
    rings = []

    n_out = t_steps + 1
    n_rim = rim_steps - 1
    in_off = n_out + n_rim
    total_loop = 2 * n_out + 2 * n_rim

    seg_mat = []
    for j in range(total_loop):
        if j < t_steps:
            seg_mat.append(0)  # Outer adventitia
        elif j == t_steps:
            seg_mat.append(0)  # Right cutaway outer bevel
        elif j < t_steps + rim_steps - 1:
            seg_mat.append(1)  # Right cutaway tunica media
        elif j == t_steps + rim_steps - 1:
            seg_mat.append(2)  # Right cutaway intima inner bevel
        elif j < in_off + t_steps:
            seg_mat.append(2)  # Inner endothelium lumen
        elif j == in_off + t_steps:
            seg_mat.append(2)  # Left cutaway intima inner bevel
        elif j < total_loop - 1:
            seg_mat.append(1)  # Left cutaway tunica media
        else:
            seg_mat.append(0)  # Left cutaway outer bevel

    rim_u_vals = [0.20, 0.42, 0.58, 0.80]

    for iy in range(y_steps + 1):
        fy = iy / y_steps
        y = lerp(VEIN_Y_MIN, VEIN_Y_MAX, fy)
        ring = []

        # 1. Outer adventitia wall (-pi/2 -> +pi/2)
        for it in range(t_steps + 1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            ring.append(bm.verts.new(eval_vein_point(y, theta, outer=True)))

        # 2. Right (+X) 3-layer rounded beveled cutaway edge
        p_out_r = eval_vein_point(y, 0.5 * math.pi, outer=True)
        p_in_r = eval_vein_point(y, 0.5 * math.pi, outer=False)
        bevel_r = 0.028
        for ir, u in enumerate(rim_u_vals):
            z_off = bevel_r * (1.05 if ir in (1, 2) else 0.72)
            ring.append(bm.verts.new(p_out_r.lerp(p_in_r, u) + Vector((0.0, 0.0, z_off))))

        # 3. Inner endothelial lumen wall (+pi/2 -> -pi/2)
        for it in range(t_steps, -1, -1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            ring.append(bm.verts.new(eval_vein_point(y, theta, outer=False)))

        # 4. Left (-X) 3-layer rounded beveled cutaway edge
        p_in_l = eval_vein_point(y, -0.5 * math.pi, outer=False)
        p_out_l = eval_vein_point(y, -0.5 * math.pi, outer=True)
        bevel_l = 0.028
        for ir, u in enumerate(rim_u_vals):
            z_off = bevel_l * (1.05 if ir in (1, 2) else 0.72)
            ring.append(bm.verts.new(p_in_l.lerp(p_out_l, u) + Vector((0.0, 0.0, z_off))))

        rings.append(ring)

    # Connect longitudinal bands
    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = seg_mat[j]

    # Rounded anatomical end-lips at distal (-Y) and proximal (+Y) open ends
    for end_idx, y_dir in ((0, -1.0), (-1, +1.0)):
        r_end = rings[end_idx]
        lip = []
        for it in range(t_steps + 1):
            v_o = r_end[it]
            v_i = r_end[in_off + (t_steps - it)]
            mid = 0.5 * (v_o.co + v_i.co) + Vector((0.0, y_dir * 0.026, 0.0))
            lip.append(bm.verts.new(mid))
        for it in range(t_steps):
            o0, o1 = r_end[it], r_end[it + 1]
            m0, m1 = lip[it], lip[it + 1]
            i0, i1 = r_end[in_off + (t_steps - it)], r_end[in_off + (t_steps - it - 1)]
            if y_dir < 0:
                bm.faces.new((o0, m0, m1, o1)).material_index = 0
                bm.faces.new((m0, i0, i1, m1)).material_index = 2
            else:
                bm.faces.new((o1, m1, m0, o0)).material_index = 0
                bm.faces.new((m1, i1, i0, m0)).material_index = 2
        # Close cutaway corners smoothly
        r_cap = [r_end[t_steps]] + [r_end[t_steps + ir] for ir in range(1, rim_steps)] + [r_end[in_off], lip[t_steps]]
        l_cap = [r_end[in_off + t_steps]] + [r_end[in_off + n_out + ir - 1] for ir in range(1, rim_steps)] + [r_end[0], lip[0]]
        if y_dir > 0:
            r_cap.reverse()
            l_cap.reverse()
        bm.faces.new(r_cap).material_index = 1
        bm.faces.new(l_cap).material_index = 1

    # Add two subtle anatomical venous tributaries emerging cleanly from posterior-lateral outer wall
    # (Anchored outside outer wall so zero interior protrusion or black AO overlap!)
    trib_l = [
        Vector((-0.46, -1.32, -0.34)),
        Vector((-0.68, -1.42, -0.46)),
        Vector((-0.90, -1.56, -0.56)),
        Vector((-1.08, -1.68, -0.60)),
    ]
    add_tube_to_bmesh(bm, trib_l, [0.105, 0.092, 0.078, 0.064], ring_steps=14, mat_idx=0, cap_start=True, cap_end=True)

    trib_r = [
        Vector((0.46, 1.02, -0.34)),
        Vector((0.70, 0.90, -0.46)),
        Vector((0.92, 0.78, -0.54)),
        Vector((1.08, 0.68, -0.56)),
    ]
    add_tube_to_bmesh(bm, trib_r, [0.098, 0.086, 0.074, 0.060], ring_steps=14, mat_idx=0, cap_start=True, cap_end=True)

    # Subtle endothelial valve-ring ridges along inner wall where leaflets attach
    for vy in (LOWER_VALVE_Y, UPPER_VALVE_Y):
        cx = vein_center_x(vy)
        r_in = vein_inner_radius(vy)
        ridge_pts = []
        for k in range(21):
            th = lerp(-0.48 * math.pi, 0.48 * math.pi, k / 20.0)
            # Semilunar U-shaped commissure line dipping slightly down at posterior midline
            y_dip = vy - 0.055 * (1.0 - abs(math.sin(th)))
            px = cx + (r_in * 1.015) * math.sin(th)
            pz = Z_CUT - (r_in * 0.925) * math.cos(th)
            ridge_pts.append(Vector((px, y_dip, pz)))
        add_tube_to_bmesh(bm, ridge_pts, [0.022] * len(ridge_pts), ring_steps=8, mat_idx=2, cap_start=True, cap_end=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Deep_Vein_Wall")
    bm.to_mesh(mesh)
    bm.free()

    def vein_vcol(co, nrm, mi):
        if mi == 2:
            # Soft warm-lit endothelial lumen shading: deeper back pocket subtly shaded, bright toward cutaway
            depth = smoothstep(-0.62, 0.12, co.z)
            # Subtle longitudinal intimal striations
            stri = 0.028 * math.sin(co.x * 26.0 + co.y * 4.0)
            v = clamp(lerp(0.84, 1.00, depth) + stri, 0.78, 1.0)
            return (v * 0.96, v * 0.99, v)
        elif mi == 1:
            # Smooth muscle media cross-section with gentle concentric fiber grain
            grain = 0.045 * math.sin(co.y * 28.0 + co.x * 16.0)
            v = clamp(0.94 + grain, 0.85, 1.0)
            return (v, v * 0.96, v * 0.94)
        else:
            # Adventitia exterior: slight sinus highlight & vertical gradient
            sinus_glow = 0.06 * (
                math.exp(-((co.y - (LOWER_VALVE_Y + 0.24)) / 0.25) ** 2)
                + math.exp(-((co.y - (UPPER_VALVE_Y + 0.24)) / 0.25) ** 2)
            )
            v = clamp(0.88 + 0.08 * smoothstep(-1.8, 1.8, co.y) + sinus_glow, 0.80, 1.0)
            return (v * 0.95, v * 0.98, v)

    apply_vertex_color_fn(mesh, vein_vcol)

    obj = bpy.data.objects.new("Deep_Vein_Wall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_adventitia)
    obj.data.materials.append(mat_media_cut)
    obj.data.materials.append(mat_intima)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2 & 3. Calf_Muscle_Left / Calf_Muscle_Right (Sculpted Pennate Soleus/Gastrocnemius Pump)
# =============================================================================

def build_calf_muscle(side: int, mat_muscle, mat_fascia, mat_artery):
    """
    side = -1 -> Calf_Muscle_Left  (origin [-1.22, 0, 0])
    side = +1 -> Calf_Muscle_Right (origin [+1.22, 0, 0])

    Built in LOCAL coordinates around origin so Three.js can slide/squeeze along X cleanly!
    Maintains a guaranteed >= 0.075 clearance outside Deep_Vein_Wall outer wall (zero clipping!).
    """
    name = "Calf_Muscle_Left" if side < 0 else "Calf_Muscle_Right"
    origin = Vector((side * 1.22, 0.0, 0.0))

    bm = bmesh.new()
    y_steps = 64
    u_steps = 52

    # Fusiform anatomical soleus/gastrocnemius muscle belly cross-section around local origin
    # Sculpted with dual-head gastrocnemius-soleus cleft + deep oblique pennate fascicle relief!
    rings = []
    for iy in range(y_steps + 1):
        fy = iy / y_steps
        y = lerp(-1.72, 1.72, fy)
        # Spindle envelope: plump mid-calf belly tapering into Achilles/proximal aponeurosis
        env = math.sin(fy * math.pi) ** 0.54
        env = max(0.15, env)
        # Distinct gastrocnemius upper fullness + deeper soleus mid-lower bulge
        upper_full = 1.0 + 0.16 * math.exp(-((fy - 0.65) / 0.20) ** 2) + 0.07 * math.exp(-((fy - 0.34) / 0.18) ** 2)

        # Vein outer x on this side at height y -> compute safe medial wall x in local space
        vein_outer_x = vein_center_x(y) + side * (vein_inner_radius(y) + vein_wall_thickness(y)) * 1.03
        # Keep safe visual clearance (0.095 units) between vein adventitia and muscle fascia!
        safe_medial_world_x = vein_outer_x + side * (0.098 + 0.06 * (1.0 - env))
        medial_local_x = safe_medial_world_x - origin.x

        # Outer lateral boundary of muscle belly in local space
        lateral_local_x = side * (0.60 * env * upper_full + 0.06)
        cx_local = 0.5 * (medial_local_x + lateral_local_x)
        rx_local = max(0.10, abs(lateral_local_x - medial_local_x) * 0.5)
        rz_local = (0.50 * env * upper_full + 0.05)

        ring = []
        for iu in range(u_steps):
            ang = (iu / u_steps) * math.tau  # 0=+X, pi/2=+Z, pi=-X, 3pi/2=-Z
            ca = math.cos(ang)
            sa = math.sin(ang)

            # Sculpted anterior anatomical contour with subtle rounded edge (no flat soap-bar slap)
            z_raw = sa * rz_local - 0.11
            z_front_cap = 0.19 * env + 0.045
            if z_raw > z_front_cap:
                z_raw = z_front_cap + (z_raw - z_front_cap) * 0.32

            # Multi-scale pennate muscle fascicle ridges & intermuscular gastrocnemius-soleus furrow
            belly_w = smoothstep(0.12, 0.28, fy) * (1.0 - smoothstep(0.74, 0.90, fy))
            pennate_phase = ang * 11.0 + y * 5.2 * side
            fascicle = (
                0.028 * math.sin(pennate_phase)
                + 0.011 * math.sin(pennate_phase * 2.0 + 0.8)
            ) * env * (0.35 + 0.65 * belly_w)
            # Anatomical longitudinal cleft separating superficial gastrocnemius & deep soleus bellies
            cleft = -0.042 * math.exp(-((sa - 0.15) / 0.24) ** 2) * max(0.0, ca * side) * env * belly_w

            # Concave cradle facing the vein (where ca * side < 0)
            toward_vein = max(0.0, -ca * side)
            cradle_indent = 0.048 * (toward_vein ** 1.6) * env

            lx = cx_local + ca * (rx_local + fascicle + cleft) + side * cradle_indent
            lz = z_raw + fascicle * 0.65
            ring.append(bm.verts.new(Vector((lx, y, lz))))
        rings.append(ring)

    for iy in range(y_steps):
        rA, rB = rings[iy], rings[iy + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            f = bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu]))
            # Use single seamless vertex-colored muscle-to-aponeurosis shader so there is ZERO hard band seam!
            f.material_index = 0

    # Smooth rounded caps on bottom and top tendon tips
    for end_idx, y_off, rev in ((0, -0.06, True), (-1, 0.06, False)):
        r_cap = rings[end_idx]
        center_co = sum((v.co for v in r_cap), Vector((0, 0, 0))) / len(r_cap)
        center_co.y += y_off
        tip = bm.verts.new(center_co)
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            verts = (r_cap[iun], r_cap[iu], tip) if rev else (r_cap[iu], r_cap[iun], tip)
            bm.faces.new(verts).material_index = 0

    # Sculpted silvery-ivory Achilles/crural aponeurosis tendon cord along lateral fascia border
    apo_pts = []
    apo_rs = []
    for k in range(24):
        fk = k / 23.0
        yy = lerp(-1.66, 1.66, fk)
        env_k = max(0.18, math.sin(fk * math.pi) ** 0.54)
        upper_k = 1.0 + 0.16 * math.exp(-((fk - 0.65) / 0.20) ** 2)
        xx = side * (0.58 * env_k * upper_k + 0.055)
        zz = 0.08 * env_k - 0.02
        apo_pts.append(Vector((xx, yy, zz)))
        # Thickens toward distal Achilles & proximal tendon origin
        tendon_r = 0.036 + 0.026 * (1.0 - math.sin(fk * math.pi))
        apo_rs.append(tendon_r)
    add_tube_to_bmesh(bm, apo_pts, apo_rs, ring_steps=12, mat_idx=1, cap_start=True, cap_end=True)

    # Add a slender organic companion Posterior Tibial Artery gently hugging the outer-posterior fascia
    if side > 0:
        art_pts = []
        art_radii = []
        for k in range(24):
            fk = k / 23.0
            yy = lerp(-1.52, 1.52, fk)
            env_k = max(0.22, math.sin(fk * math.pi) ** 0.54)
            upper_k = 1.0 + 0.16 * math.exp(-((fk - 0.65) / 0.20) ** 2)
            # Track muscle outer contour cleanly with 0.065 clearance
            xx = 0.60 * env_k * upper_k + 0.145 + 0.025 * math.sin(yy * 2.8)
            zz = -0.10 - 0.08 * math.sin(fk * math.pi)
            art_pts.append(Vector((xx, yy, zz)))
            art_radii.append(lerp(0.044, 0.052, fk))
        add_tube_to_bmesh(bm, art_pts, art_radii, ring_steps=14, mat_idx=2, cap_start=True, cap_end=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    def muscle_vcol(co, nrm, mi):
        if mi == 2:
            # Companion artery
            return (1.0, 0.94, 0.92)
        # Smooth anatomical transition from crimson-terracotta pennate muscle belly into silvery-ivory aponeurosis tendon!
        fy_n = clamp((co.y + 1.72) / 3.44, 0.0, 1.0)
        # V-shaped aponeurosis feathering toward tendon tips & thin outer fascia rim
        feather = 0.055 * math.sin(co.x * 9.0) + 0.045 * (-side * co.x)
        tendon_top = smoothstep(0.74 + feather, 0.92 + feather, fy_n)
        tendon_bot = 1.0 - smoothstep(0.08 + feather, 0.26 + feather, fy_n)
        outer_rim = smoothstep(0.42, 0.72, side * nrm.x) * 0.55
        fascia_w = clamp(max(tendon_top, tendon_bot, outer_rim), 0.0, 1.0)

        # Pennate chevron muscle fibers + subtle silvery perimysium septa
        # (Multiplied against warm ivory #EAE1D3 mat_muscle base -> rich crimson belly + silvery-ivory aponeurosis!)
        diag = co.y * 20.0 - side * co.x * 24.0
        fiber = 0.09 * math.sin(diag) + 0.04 * math.sin(diag * 2.3 + co.z * 12.0)
        septum = smoothstep(0.76, 0.95, math.sin(diag * 0.42)) * 0.16
        m_r = clamp(0.76 + fiber + septum * 0.25, 0.62, 0.95)
        m_g = clamp(0.36 + fiber * 0.55 + septum * 0.42, 0.26, 0.72)
        m_b = clamp(0.33 + fiber * 0.50 + septum * 0.44, 0.23, 0.70)

        f_r, f_g, f_b = 0.98, 0.96, 0.93
        return (
            lerp(m_r, f_r, fascia_w),
            lerp(m_g, f_g, fascia_w),
            lerp(m_b, f_b, fascia_w),
        )

    apply_vertex_color_fn(mesh, muscle_vcol)

    obj = bpy.data.objects.new(name, mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_muscle)
    obj.data.materials.append(mat_fascia)
    obj.data.materials.append(mat_artery)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4-7. Bicuspid Semilunar Venous Valve Leaflets (4 Independently Hinged Cusps)
# =============================================================================

def build_valve_leaflet(name: str, side: int, y_hinge: float, mat_valve):
    """
    Build a smooth, thick, translucent 3D semilunar pocket cusp hinged at the inner vein wall.
    - side = -1: Left leaflet hinged on -X inner wall, curving upward (+Y) and inward (+X)
    - side = +1: Right leaflet hinged on +X inner wall, curving upward (+Y) and inward (-X)
    Origin is placed right at the wall hinge so Three.js rotation.z opens & closes cleanly!
    """
    cx = vein_center_x(y_hinge)
    r_wall = vein_inner_radius(y_hinge) * 0.95
    hinge_world = Vector((cx + side * r_wall, y_hinge, -0.02))

    bm = bmesh.new()
    u_steps = 28  # along cusp arc from hinge (u=0) to free upper lip (u=1)
    v_steps = 24  # depth arc from posterior wall (v=0) toward front cutaway (v=1)

    inward = -side
    cusp_height = 0.55
    cusp_reach = r_wall * 0.74  # leaves a graceful physiological funnel aperture in neutral pose

    front_grid = []
    back_grid = []

    for iu in range(u_steps + 1):
        u = iu / u_steps
        row_f = []
        row_b = []
        for iv in range(v_steps + 1):
            v = iv / v_steps  # 0 = deep posterior commissure, 1 = anterior cutaway margin
            arc_v = math.sin(v * math.pi)
            # Authentic deeply-cupped swallow-nest semilunar valve profile:
            reach_curve = (math.sin(u * 0.5 * math.pi) ** 1.12) * (0.80 + 0.20 * arc_v)
            pocket_cup = -0.070 * math.sin(u * math.pi) * (0.45 + 0.55 * arc_v)
            # Delicate radial collagenous fiber fluting along the translucent cusp
            flute = 0.0045 * math.sin(v * 5.0 * math.pi) * math.sin(u * math.pi)

            # Follow the inner cylindrical vein lumen safely INSIDE the inner wall (zero exterior poke-through!)
            theta_span = lerp(0.18 * math.pi, 0.47 * math.pi, v)
            cyl_inset = (1.0 - math.sin(theta_span)) * r_wall * (1.0 - u * 0.78)
            lx = inward * (cusp_reach * reach_curve + pocket_cup + cyl_inset * 0.52 + flute)

            # Semilunar scalloped upper lip
            ly = cusp_height * (u ** 0.92) - 0.035 * (1.0 - u) * (1.0 - v) + 0.052 * u * arc_v
            # Keep strictly inside posterior inner wall curvature!
            z_back = -r_wall * 0.80 * math.cos(theta_span)
            z_span = lerp(z_back, 0.048, v)

            # Slightly beaded free marginal lip (nodulus) for crisp anatomical silhouette
            free_bead = 0.006 * smoothstep(0.86, 1.0, u)
            half_thick = lerp(0.020, 0.012, u) + free_bead
            n_off = Vector((inward * 0.86, -0.40, 0.16)).normalized() * half_thick

            p_mid = Vector((lx, ly, z_span))
            row_f.append(bm.verts.new(p_mid + n_off))
            row_b.append(bm.verts.new(p_mid - n_off))
        front_grid.append(row_f)
        back_grid.append(row_b)

    # Front (luminal) & back (sinus) surfaces
    for iu in range(u_steps):
        for iv in range(v_steps):
            bm.faces.new((
                front_grid[iu][iv],
                front_grid[iu + 1][iv],
                front_grid[iu + 1][iv + 1],
                front_grid[iu][iv + 1],
            )).material_index = 0
            bm.faces.new((
                back_grid[iu][iv],
                back_grid[iu][iv + 1],
                back_grid[iu + 1][iv + 1],
                back_grid[iu + 1][iv],
            )).material_index = 0

    # Stitch all 4 perimeter rims cleanly (watertight manifold)
    for iv in range(v_steps):
        bm.faces.new((front_grid[0][iv], front_grid[0][iv + 1], back_grid[0][iv + 1], back_grid[0][iv])).material_index = 0
        bm.faces.new((front_grid[u_steps][iv], back_grid[u_steps][iv], back_grid[u_steps][iv + 1], front_grid[u_steps][iv + 1])).material_index = 0
    for iu in range(u_steps):
        bm.faces.new((front_grid[iu][0], back_grid[iu][0], back_grid[iu + 1][0], front_grid[iu + 1][0])).material_index = 0
        bm.faces.new((front_grid[iu][v_steps], front_grid[iu + 1][v_steps], back_grid[iu + 1][v_steps], back_grid[iu][v_steps])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    def valve_vcol(co, nrm, mi):
        # Delicate pearl translucency gradient: brighter near thin free edge (+Y)
        tip = smoothstep(0.0, cusp_height, co.y)
        v = lerp(0.88, 1.00, tip)
        return (v * 0.96, v * 0.99, v)

    apply_vertex_color_fn(mesh, valve_vcol)

    obj = bpy.data.objects.new(name, mesh)
    obj.location = hinge_world
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_valve)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. DVT_Thrombus_Core (Stratified Red Fibrin-RBC Thrombus in Lower Valve Sinus)
# =============================================================================

def build_dvt_thrombus_core(mat_thrombus, mat_fibrin):
    """
    Organic multi-lobed deep venous red thrombus originating inside the left lower valve sinus
    stasis pocket (-0.26, -0.54, -0.04) and propagating proximally (+Y) into the venous lumen.
    Built with high-res sculpted lobes + fine fibrin strand mesh wrapping the clot surface.
    """
    origin = Vector((-0.26, -0.54, -0.04))
    bm = bmesh.new()

    # Main propagating clot body: organic multi-nodular erythrocyte-platelet aggregate
    # (kept safely clear of right valve leaflet so ZERO clipping ever occurs!)
    lobe_specs = [
        # (local_center, rx, ry, rz, seed)
        (Vector((-0.02, -0.02, -0.06)), 0.18, 0.21, 0.16, 1.1),  # Deep sinus pocket anchor head
        (Vector(( 0.07,  0.19, -0.04)), 0.21, 0.24, 0.18, 2.3),  # Mid bulging red clot body
        (Vector(( 0.16,  0.44, -0.03)), 0.19, 0.23, 0.16, 3.7),  # Propagating luminal tail
        (Vector(( 0.21,  0.67, -0.01)), 0.13, 0.17, 0.12, 5.1),  # Friable proximal tip
        (Vector(( 0.19,  0.12, -0.07)), 0.12, 0.14, 0.11, 6.4),  # Secondary central lobule
        (Vector((-0.08,  0.14,  0.03)), 0.10, 0.12, 0.09, 7.8),  # Anterior-left RBC grape cluster
        (Vector(( 0.12,  0.32,  0.06)), 0.10, 0.11, 0.08, 9.2),  # Anterior-mid adherent platelet-RBC nodule
        (Vector(( 0.03,  0.40, -0.09)), 0.11, 0.13, 0.10, 10.6), # Deep posterior lobule
        (Vector(( 0.22,  0.54,  0.04)), 0.09, 0.11, 0.08, 12.0), # Distal friable bud
    ]

    for center, rx, ry, rz, seed in lobe_specs:
        ret = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        for v in ret["verts"]:
            d = v.co.normalized()
            n1 = 0.13 * math.sin(d.x * 5.6 + seed) * math.cos(d.y * 5.2 - seed)
            n2 = 0.07 * math.sin(d.z * 9.2 + d.x * 7.4 + seed * 1.7)
            n3 = 0.035 * math.cos(d.y * 14.0 - d.z * 12.0 + seed)
            s = 1.0 + n1 + n2 + n3
            v.co = Vector((
                center.x + d.x * rx * s,
                center.y + d.y * ry * s,
                center.z + d.z * rz * s,
            ))

    # Rich interlacing pale-pink fibrin mesh web wrapping the sculpted clot contours!
    strand_paths = [
        [Vector((-0.11, -0.08, 0.07)), Vector((-0.03, 0.06, 0.13)), Vector((0.08, 0.24, 0.15)), Vector((0.16, 0.44, 0.13)), Vector((0.20, 0.62, 0.10))],
        [Vector((-0.04, -0.14, 0.06)), Vector((0.08, 0.02, 0.14)), Vector((0.18, 0.20, 0.15)), Vector((0.24, 0.38, 0.13)), Vector((0.25, 0.56, 0.09))],
        [Vector((-0.12,  0.08, 0.09)), Vector((0.02, 0.18, 0.15)), Vector((0.15, 0.22, 0.14)), Vector((0.24, 0.16, 0.08))],
        [Vector((-0.06,  0.22, 0.12)), Vector((0.08, 0.32, 0.16)), Vector((0.21, 0.30, 0.13))],
        [Vector(( 0.03,  0.36, 0.13)), Vector((0.14, 0.46, 0.15)), Vector((0.25, 0.45, 0.11))],
        [Vector(( 0.10,  0.52, 0.11)), Vector((0.18, 0.60, 0.12)), Vector((0.26, 0.64, 0.08))],
    ]
    for path in strand_paths:
        add_tube_to_bmesh(bm, path, [0.008] * len(path), ring_steps=8, mat_idx=1, cap_start=True, cap_end=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("DVT_Thrombus_Core")
    bm.to_mesh(mesh)
    bm.free()

    def clot_vcol(co, nrm, mi):
        if mi == 1:
            return (1.0, 0.93, 0.90)
        # Stratified Lines of Zahn (alternating dark ruby RBC bands & pale fibrin bands)
        zahn = 0.14 * math.sin(co.y * 20.0 + co.x * 11.0 + math.sin(co.z * 14.0) * 1.4)
        v = clamp(0.84 + zahn, 0.66, 1.0)
        return (v, v * 0.78, v * 0.78)

    apply_vertex_color_fn(mesh, clot_vcol)

    obj = bpy.data.objects.new("DVT_Thrombus_Core", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_thrombus)
    obj.data.materials.append(mat_fibrin)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 9. Embolus_Detached_Clot (Mobile Thromboembolus Traveling to Pulmonary Artery)
# =============================================================================

def build_embolus_detached_clot(mat_thrombus, mat_fibrin):
    """
    Friable detached red clot fragment positioned in the upper proximal outflow channel
    (0.02, 0.86, 0.02). Hidden at normal/pure DVT; detaches & shoots upward toward +Y
    when improper calf massage or hot compress is applied!
    """
    origin = Vector((0.02, 1.24, -0.04))
    bm = bmesh.new()

    lobe_specs = [
        (Vector(( 0.00,  0.00,  0.00)), 0.14, 0.21, 0.13, 2.2),
        (Vector((-0.05, -0.13,  0.02)), 0.10, 0.12, 0.09, 4.5),
        (Vector(( 0.04,  0.14, -0.01)), 0.10, 0.12, 0.09, 6.1),
        (Vector(( 0.07, -0.04,  0.04)), 0.08, 0.10, 0.07, 8.3),
        (Vector((-0.06,  0.08,  0.03)), 0.08, 0.09, 0.07, 10.1),
    ]
    for center, rx, ry, rz, seed in lobe_specs:
        ret = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        for v in ret["verts"]:
            d = v.co.normalized()
            s = (
                1.0
                + 0.13 * math.sin(d.x * 6.0 + seed) * math.cos(d.y * 5.4 - seed)
                + 0.06 * math.cos(d.z * 9.5 + seed)
            )
            v.co = Vector((
                center.x + d.x * rx * s,
                center.y + d.y * ry * s,
                center.z + d.z * rz * s,
            ))

    for strand in [
        [Vector((-0.09, -0.14, 0.08)), Vector((0.01, 0.00, 0.13)), Vector((0.06, 0.14, 0.08))],
        [Vector(( 0.07, -0.10, 0.09)), Vector((0.00, 0.04, 0.13)), Vector((-0.07, 0.10, 0.08))],
    ]:
        add_tube_to_bmesh(bm, strand, [0.0075, 0.0085, 0.007], ring_steps=8, mat_idx=1, cap_start=True, cap_end=True)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Embolus_Detached_Clot")
    bm.to_mesh(mesh)
    bm.free()

    def emb_vcol(co, nrm, mi):
        if mi == 1:
            return (1.0, 0.92, 0.88)
        zahn = 0.13 * math.sin(co.y * 22.0 - co.x * 12.0)
        v = clamp(0.86 + zahn, 0.68, 1.0)
        return (v, v * 0.76, v * 0.76)

    apply_vertex_color_fn(mesh, emb_vcol)

    obj = bpy.data.objects.new("Embolus_Detached_Clot", mesh)
    obj.location = origin
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_thrombus)
    obj.data.materials.append(mat_fibrin)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Main Assembly, Export & Dual-Angle Headless Preview Render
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
    """Single-pass headless Cycles studio preview: Front view + 35-deg Oblique view."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 920
    scene.render.resolution_y = 860
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.74

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight",  ( 4.2,  3.4,  5.8), (0.0, 0.0, 0.0), 340.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-4.8, -0.4,  4.8), (0.0, 0.0, 0.0), 170.0, 5.2, "#E4F1F7")
    add_area_light("RimLight",  ( 0.0,  4.2, -5.0), (0.0, 0.0, 0.0), 210.0, 4.0, "#FCEBD8")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    cam_target = Vector((0.0, 0.0, 0.0))
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)

    # 1. Front cutaway inspection render
    cam_obj.matrix_world = look_at_y_up(Vector((0.0, 0.05, 6.85)), cam_target)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Vein Front Preview -> {preview_path}")

    # 2. 35-deg oblique cutaway inspection render
    base, ext = os.path.splitext(preview_path)
    oblique_path = f"{base}_oblique{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((3.75, 0.55, 5.65)), cam_target)
    scene.render.filepath = oblique_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Vein Oblique Preview -> {oblique_path}")


def build_vein(output_path: str, preview_path: str | None = None):
    clear_scene()

    # Style A Precision Biological Atlas Materials (soft archival palette, zero plastic glare)
    mat_adventitia = make_material(
        "Mat_Vein_Adventitia",
        hex_rgb("#487385"),
        roughness=0.40, coat=0.26, coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_media_cut = make_material(
        "Mat_Vein_MediaCut",
        hex_rgb("#88A7B5"),
        roughness=0.38, coat=0.24, coat_roughness=0.20,
        use_vertex_color=True,
    )
    mat_intima = make_material(
        "Mat_Vein_Endothelium",
        hex_rgb("#A8C5D1"),
        roughness=0.28, coat=0.38, coat_roughness=0.14,
        use_vertex_color=True,
    )
    mat_valve = make_material(
        "Mat_Vein_ValveLeaflet",
        hex_rgb("#E4EFF3"),
        roughness=0.22, alpha=0.86, coat=0.52, coat_roughness=0.12,
        use_vertex_color=True,
    )
    mat_muscle = make_material(
        "Mat_Calf_MuscleBelly",
        hex_rgb("#EDE4D6"),
        roughness=0.45, coat=0.18, coat_roughness=0.26,
        use_vertex_color=True,
    )
    mat_fascia = make_material(
        "Mat_Calf_DeepFascia",
        hex_rgb("#EAE1D3"),
        roughness=0.44, coat=0.16, coat_roughness=0.28,
        use_vertex_color=True,
    )
    mat_artery = make_material(
        "Mat_Companion_Artery",
        hex_rgb("#B84A39"),
        roughness=0.28, coat=0.42, coat_roughness=0.16,
        use_vertex_color=True,
    )
    mat_thrombus = make_material(
        "Mat_DVT_RedThrombus",
        hex_rgb("#962328"),
        roughness=0.24, coat=0.58, coat_roughness=0.14,
        emission=hex_rgb("#A82C30"), emission_strength=0.05,
        use_vertex_color=True,
    )
    mat_fibrin = make_material(
        "Mat_DVT_FibrinStrand",
        hex_rgb("#D6A29B"),
        roughness=0.38, coat=0.20,
        use_vertex_color=True,
    )

    # Build Exact 9 Named Meshes
    build_deep_vein_wall(mat_adventitia, mat_media_cut, mat_intima)
    build_calf_muscle(-1, mat_muscle, mat_fascia, mat_artery)
    build_calf_muscle(+1, mat_muscle, mat_fascia, mat_artery)

    build_valve_leaflet("Valve_Lower_Left",  -1, LOWER_VALVE_Y, mat_valve)
    build_valve_leaflet("Valve_Lower_Right", +1, LOWER_VALVE_Y, mat_valve)
    build_valve_leaflet("Valve_Upper_Left",  -1, UPPER_VALVE_Y, mat_valve)
    build_valve_leaflet("Valve_Upper_Right", +1, UPPER_VALVE_Y, mat_valve)

    build_dvt_thrombus_core(mat_thrombus, mat_fibrin)
    build_embolus_detached_clot(mat_thrombus, mat_fibrin)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Vein Mesh Count = {len(mesh_objs)}")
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
            f"  Mesh: {obj.name:24s} | verts={len(obj.data.vertices):5d} | "
            f"tris={tris:5d} | origin=({obj.location.x:.3f}, {obj.location.y:.3f}, {obj.location.z:.3f})"
        )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Vein BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f}) "
        f"total_tris={total_tris}"
    )

    # Export GLB (export_yup=False -> Blender XYZ = Three.js XYZ)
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
    print(f"[NH MNK] Exported Vein GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_preview(preview_path)


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "vein.glb")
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
    build_vein(out, preview_path=preview)
