"""
NH MNK - Procedural 3D Rigid Cranial Vault & Monro-Kellie ICP Cutaway Generator (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas coronal front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Anterior Coronal Cutaway View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Cranial vault vertex & superior interhemispheric fissure
  - -Y = Inferior (Down): Rigid skull base with middle/posterior fossae, clear Foramen Magnum ring tunnel & brainstem
  - -X = Viewer's LEFT: Temporal skull wall, slender branching Middle Meningeal Artery & biconvex Epidural Hematoma
  - +X = Viewer's RIGHT: Contralateral hemisphere (midline shifts toward +X as hematoma expands)
  - +Z = Anterior (Front): Crisp beveled coronal cutaway window facing camera

Exact 7 Named Meshes (100% preserved names & origins for Three.js animations):
  1. Skull_Rigid_Vault          (origin [0, 0, 0])          - Sculpted ivory cranium cutaway w/ 3-layer diploe, fossae & Foramen Magnum tunnel
  2. Dura_Mater_Lining          (origin [0, 0, 0])          - Thin parchment-cream meningeal lining + delicate Falx Cerebri
  3. Brain_Hemispheres          (origin [0, 0, 0])          - Organic asymmetric sulci/gyri, natural Sylvian transition & 3D bas-relief white matter
  4. CSF_Ventricles_Space       (origin [0, 0, 0])          - Thin subarachnoid fluid film + interhemispheric cistern slit + sharp butterfly/slit ventricles
  5. Middle_Meningeal_Artery    (origin [0, 0, 0])          - Slender branching cinnabar arterial tree entering via skull-base foramen spinosum
  6. Epidural_Hematoma_Lens     (origin [-1.42, 0.55, 0.15])- Biconvex crimson-ruby epidural clot + peeled dura collar anchored at skull wall
  7. Brainstem_Herniation_Zone  (origin [0, -1.25, 0.0])    - Segmented midbrain, bulbous pons, tapered medulla & cord exiting Foramen Magnum cleanly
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
    roughness: float = 0.44,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple | None = None,
    emission_strength: float = 0.0,
    coat: float = 0.18,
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
    """Populate a 'Col' ByteColor attribute on mesh loops using color_fn(co, normal, mat_idx)."""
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
    """Build a smooth rounded-cap tube along pts into bm."""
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
                f = bm.faces.new((prev[jn], prev[j], nxt[j], nxt[jn]))
                f.material_index = mat_idx
            prev = nxt
        tip = bm.verts.new(c0 - t0 * r0)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            f = bm.faces.new((prev[jn], prev[j], tip))
            f.material_index = mat_idx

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
                f = bm.faces.new((prev[j], prev[jn], nxt[jn], nxt[j]))
                f.material_index = mat_idx
            prev = nxt
        tip = bm.verts.new(ce + te * re)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            f = bm.faces.new((prev[j], prev[jn], tip))
            f.material_index = mat_idx


# =============================================================================
# Shared Parametric Cranial Vault Geometry Field (Anatomical Cranium + Fossae + Foramen Magnum)
# =============================================================================
Z_CUT = 0.24
HEMATOMA_ORIGIN = Vector((-1.42, 0.55, 0.15))
BRAINSTEM_ORIGIN = Vector((0.0, -1.25, 0.0))

# Inner cranial cavity profile (Rx_in, y_in, Rz_in) for v in [0, 1]
# Note: v in [0.00..0.14] forms the distinct vertical/beveled Foramen Magnum bony channel!
INNER_VAULT_PROFILE = [
    (0.35, -1.46, 0.36),  # v=0.00 Foramen Magnum lower bony exit rim (clear ring tunnel!)
    (0.36, -1.32, 0.38),  # v=0.08 Foramen Magnum mid bony canal wall
    (0.47, -1.20, 0.52),  # v=0.16 Foramen Magnum internal clivus/occipital bevel
    (1.04, -1.04, 1.08),  # v=0.25 Posterior & middle cranial fossa floor
    (1.42, -0.76, 1.44),  # v=0.35 Temporal fossa lower curve
    (1.60, -0.26, 1.62),  # v=0.45 Lower temporal wall
    (1.66,  0.22, 1.70),  # v=0.55 Widest parietal-temporal equator
    (1.55,  0.62, 1.66),  # v=0.65 Upper temporal / parietal wall (aligns w/ [-1.42, 0.55, 0.15])
    (1.30,  1.10, 1.45),  # v=0.75 High parietal boss dome
    (0.88,  1.47, 1.10),  # v=0.85 Upper cranial arch
    (0.38,  1.65, 0.56),  # v=0.93 Near vertex
    (0.00,  1.69, 0.00),  # v=1.00 Inner cranial vertex
]

# Outer cranium profile (Rx_out, y_out, Rz_out) — varied anatomical wall thickness!
# Thicker at occipital condyles/base & parietal vault; naturally slightly thinner at temporal squama/pterion!
OUTER_VAULT_PROFILE = [
    (0.58, -1.52, 0.60),  # v=0.00 Thick sturdy occipital condyle & Foramen Magnum outer collar
    (0.68, -1.41, 0.72),  # v=0.08 Thick bony canal wall around Foramen Magnum
    (0.92, -1.30, 0.96),  # v=0.16 Occipital base thickening
    (1.36, -1.16, 1.38),  # v=0.25 Rigid skull base
    (1.68, -0.84, 1.70),  # v=0.35 Compact mastoid / temporal base
    (1.83, -0.28, 1.87),  # v=0.45 Temporal squama (naturally thinner bone at pterion!)
    (1.90,  0.22, 1.96),  # v=0.55 Parietal-temporal wall
    (1.84,  0.68, 1.94),  # v=0.65 Thickening into parietal boss dome
    (1.60,  1.21, 1.75),  # v=0.75 Thick parietal diploe vault
    (1.15,  1.65, 1.36),  # v=0.85 Thick upper frontal/parietal dome
    (0.56,  1.89, 0.75),  # v=0.93 Near outer vertex
    (0.00,  1.96, 0.00),  # v=1.00 Outer cranial vertex
]


def eval_vault_inner(v: float, theta: float) -> Vector:
    p = catmull_rom_sample(INNER_VAULT_PROFILE, v)
    rx, y, rz = max(0.0, p.x), p.y, max(0.0, p.z)
    sin_t = math.sin(theta)
    cos_t = math.cos(theta)

    # Subtle cranial base undulations: Middle Cranial Fossa lateral dip + Petrous Ridge + Posterior Fossa bowl
    # Keeps Foramen Magnum ring (v < 0.12) cleanly circular for brainstem clearance!
    base_env = smoothstep(0.13, 0.23, v) * (1.0 - smoothstep(0.36, 0.48, v))
    mid_fossa_dip = -0.055 * base_env * (abs(sin_t) ** 1.8) * math.exp(-((v - 0.28) / 0.075) ** 2)
    petrous_ridge = 0.036 * base_env * math.exp(-((abs(sin_t) - 0.62) / 0.20) ** 2) * math.exp(-((v - 0.21) / 0.055) ** 2)
    post_fossa_bowl = -0.032 * base_env * (max(0.0, cos_t) ** 1.6) * math.exp(-((v - 0.23) / 0.065) ** 2)

    # Clear foramen spinosum bony notch on left middle cranial fossa floor for MMA root entry
    foramen_spin = (
        -0.036
        * math.exp(-((v - 0.235) / 0.020) ** 2)
        * math.exp(-((theta - math.radians(-84.0)) / 0.11) ** 2)
    )

    y_mod = (
        y
        + mid_fossa_dip
        + petrous_ridge
        + post_fossa_bowl
        + foramen_spin
        + 0.024 * cos_t * smoothstep(0.18, 0.50, v) * (1.0 - smoothstep(0.68, 0.98, v))
    )

    # Foramen Magnum center sits around z ≈ 0.02 so the bony ring fully wraps around brainstem (-0.34..+0.24)
    # smoothly transitioning from Z_CUT plane above to centered ring canal at base!
    fm_center_blend = 1.0 - smoothstep(0.05, 0.22, v)
    z_anchor = lerp(Z_CUT, 0.14, fm_center_blend)
    x = rx * sin_t
    z = z_anchor - rz * cos_t
    return Vector((x, y_mod, z))


def eval_vault_outer(v: float, theta: float) -> Vector:
    p = catmull_rom_sample(OUTER_VAULT_PROFILE, v)
    rx, y, rz = max(0.0, p.x), p.y, max(0.0, p.z)
    sin_t = math.sin(theta)
    cos_t = math.cos(theta)

    # Anatomical parietal eminence, mastoid/occipital base contours & mild sagittal suture dip
    parietal_boss = 0.070 * math.exp(-((v - 0.64) / 0.14) ** 2) * (abs(sin_t) ** 1.5)
    mastoid_ridge = 0.048 * math.exp(-((v - 0.33) / 0.075) ** 2) * (abs(sin_t) ** 2.0)
    occip_prom = 0.095 * math.exp(-((v - 0.48) / 0.18) ** 2) * (max(0.0, cos_t) ** 2.0)
    # Subtle external base fossa contour echoing middle/posterior skull base
    base_contour = -0.040 * math.exp(-((v - 0.28) / 0.08) ** 2) * (abs(sin_t) ** 1.6)
    suture_dip = -0.011 * smoothstep(0.66, 0.96, v) * math.exp(-(theta / 0.15) ** 2)

    rx_f = rx + parietal_boss + mastoid_ridge
    rz_f = rz + occip_prom
    y_mod = y + base_contour + suture_dip + 0.024 * cos_t * smoothstep(0.18, 0.50, v) * (1.0 - smoothstep(0.68, 0.98, v))

    fm_center_blend = 1.0 - smoothstep(0.05, 0.22, v)
    z_anchor = lerp(Z_CUT, 0.14, fm_center_blend)
    x = rx_f * sin_t
    z = z_anchor - rz_f * cos_t
    return Vector((x, y_mod, z))


def eval_inner_normal_inward(v: float, theta: float) -> Vector:
    dv = 0.01
    dt = 0.02
    v0, v1 = clamp(v - dv, 0.0, 0.99), clamp(v + dv, 0.0, 0.99)
    t0, t1 = theta - dt, theta + dt
    tv = eval_vault_inner(v1, theta) - eval_vault_inner(v0, theta)
    tt = eval_vault_inner(v, t1) - eval_vault_inner(v, t0)
    n = tt.cross(tv)
    if n.length < 1e-6:
        return Vector((0.0, -1.0, 0.0))
    n.normalize()
    p = eval_vault_inner(v, theta)
    to_center = Vector((0.0, 0.12, -0.42)) - p
    if n.dot(to_center) < 0.0:
        n = -n
    return n


# =============================================================================
# 1. Skull_Rigid_Vault (3-Layer Cortical/Diploe Section + Fossae + Foramen Magnum Ring Tunnel)
# =============================================================================

def build_skull_rigid_vault(mat_outer, mat_diploe, mat_inner):
    """
    Watertight, zero-pinch coronal cutaway cranium dome with:
      - Unmistakable 3-layer bone cutaway (Outer Ivory Table -> Recessed Porous Diploe -> Inner Ivory Table)
      - Subtle Middle & Posterior Cranial Fossa base relief
      - Explicit thick-walled Foramen Magnum bony ring tunnel at the base (zero brainstem clipping!)
    """
    v_steps = 58
    t_steps = 56  # even for zero-pinch crown cap
    # 7-step cross-section rim:
    # seg 0,1 = Outer Cortical Table (mat 0, proud)
    # seg 2,3,4 = Spongy Diploe Marrow Core (mat 1, subtly recessed for crisp 3-layer relief!)
    # seg 5,6 = Inner Cortical Table (mat 2, proud)
    rim_u_vals = [0.11, 0.21, 0.36, 0.50, 0.64, 0.80, 0.90]
    rim_steps = len(rim_u_vals) + 1  # 8 segments across cut wall

    bm = bmesh.new()
    rings = []

    n_out = t_steps + 1
    n_rim = len(rim_u_vals)
    in_off = n_out + n_rim
    total_loop = 2 * n_out + 2 * n_rim

    # Material index per edge around the closed cutaway cross-section loop
    seg_mat = []
    for j in range(total_loop):
        if j < t_steps:
            seg_mat.append(0)  # Outer cortical surface
        elif j < t_steps + 2:
            seg_mat.append(0)  # Right cutaway: Outer cortical table
        elif j < t_steps + rim_steps - 2:
            seg_mat.append(1)  # Right cutaway: Recessed spongy diploe core
        elif j < t_steps + rim_steps:
            seg_mat.append(2)  # Right cutaway: Inner cortical table
        elif j < in_off + t_steps:
            seg_mat.append(2)  # Inner cranial surface
        elif j < in_off + t_steps + 2:
            seg_mat.append(2)  # Left cutaway: Inner cortical table
        elif j < total_loop - 2:
            seg_mat.append(1)  # Left cutaway: Recessed spongy diploe core
        else:
            seg_mat.append(0)  # Left cutaway: Outer cortical table

    # Sculpted profile Z offsets along the cut face to give tactile 3-layer bone plate relief
    # [0.11, 0.21, 0.36, 0.50, 0.64, 0.80, 0.90]
    rim_z_prof = [1.05, 0.92, 0.42, 0.34, 0.42, 0.88, 0.98]

    for iv in range(v_steps + 1):
        # Non-uniform v sampling to pack extra smoothness into Foramen Magnum canal & skull base
        s = iv / v_steps
        v = (s ** 1.06) * 0.964
        ring = []

        # 1. Outer surface (-pi/2 -> +pi/2)
        for it in range(t_steps + 1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            ring.append(bm.verts.new(eval_vault_outer(v, theta)))

        # 2. Right (+X) 3-layer cutaway wall
        p_out_r = eval_vault_outer(v, 0.5 * math.pi)
        p_in_r = eval_vault_inner(v, 0.5 * math.pi)
        thick_r = (p_out_r - p_in_r).length
        bevel_r = min(0.036, thick_r * 0.145)
        for ir, u in enumerate(rim_u_vals):
            z_off = bevel_r * rim_z_prof[ir]
            ring.append(bm.verts.new(p_out_r.lerp(p_in_r, u) + Vector((0.0, 0.0, z_off))))

        # 3. Inner surface (+pi/2 -> -pi/2)
        for it in range(t_steps, -1, -1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            ring.append(bm.verts.new(eval_vault_inner(v, theta)))

        # 4. Left (-X) 3-layer cutaway wall (reversed from inner -> outer)
        p_in_l = eval_vault_inner(v, -0.5 * math.pi)
        p_out_l = eval_vault_outer(v, -0.5 * math.pi)
        thick_l = (p_out_l - p_in_l).length
        bevel_l = min(0.036, thick_l * 0.145)
        for ir, u in enumerate(rim_u_vals):
            # Mirror profile so inner table is at ir=0,1 and outer table at ir=5,6
            z_off = bevel_l * rim_z_prof[len(rim_u_vals) - 1 - ir]
            ring.append(bm.verts.new(p_in_l.lerp(p_out_l, u) + Vector((0.0, 0.0, z_off))))

        rings.append(ring)

    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = seg_mat[j]

    # Bottom Foramen Magnum thick beveled bony exit rim (clearly reveals bony ring channel thickness!)
    r_bot = rings[0]
    fm_lip_o = []
    fm_lip_m = []
    fm_lip_i = []
    for it in range(t_steps + 1):
        v_o = r_bot[it].co
        v_i = r_bot[in_off + (t_steps - it)].co
        fm_lip_o.append(bm.verts.new(v_o.lerp(v_i, 0.24) + Vector((0.0, -0.038, 0.0))))
        fm_lip_m.append(bm.verts.new(v_o.lerp(v_i, 0.52) + Vector((0.0, -0.032, 0.0))))
        fm_lip_i.append(bm.verts.new(v_o.lerp(v_i, 0.78) + Vector((0.0, -0.036, 0.0))))

    for it in range(t_steps):
        o0, o1 = r_bot[it], r_bot[it + 1]
        lo0, lo1 = fm_lip_o[it], fm_lip_o[it + 1]
        lm0, lm1 = fm_lip_m[it], fm_lip_m[it + 1]
        li0, li1 = fm_lip_i[it], fm_lip_i[it + 1]
        i0, i1 = r_bot[in_off + (t_steps - it)], r_bot[in_off + (t_steps - it - 1)]
        bm.faces.new((o0, lo0, lo1, o1)).material_index = 0
        bm.faces.new((lo0, lm0, lm1, lo1)).material_index = 1
        bm.faces.new((lm0, li0, li1, lm1)).material_index = 1
        bm.faces.new((li0, i0, i1, li1)).material_index = 2

    # Close front-right & front-left bottom ends of the Foramen Magnum bony collar cleanly
    r_end = [r_bot[t_steps]] + [r_bot[t_steps + ir] for ir in range(1, rim_steps)] + [r_bot[in_off], fm_lip_i[t_steps], fm_lip_m[t_steps], fm_lip_o[t_steps]]
    bm.faces.new(r_end).material_index = 1
    l_end = [r_bot[in_off + t_steps]] + [r_bot[in_off + n_out + ir - 1] for ir in range(1, rim_steps)] + [r_bot[0], fm_lip_o[0], fm_lip_m[0], fm_lip_i[0]]
    bm.faces.new(l_end).material_index = 1

    # Add a subtle anterior bony arch lip at the lower-most rim of Foramen Magnum (-Y)
    # curving gently forward on both sides (occipital condyle collars) WITHOUT obstructing the brainstem view!
    # The front cutaway opens cleanly down the midline so the viewer sees the brainstem emerging through
    # the thick-walled bony canal directly!

    # Seamless ZERO-PINCH Vertex Crown Cap preserving 3-layer diploe cross-section across the top!
    r_top = rings[-1]
    half_t = t_steps // 2

    crown_out = []
    for k in range(half_t + 1):
        vL, vR = r_top[k], r_top[t_steps - k]
        mid = 0.5 * (vL.co + vR.co)
        mid.y += 0.022 * math.cos((k / half_t) * 0.5 * math.pi)
        crown_out.append(bm.verts.new(mid) if k < half_t else vL)

    crown_in = []
    for k in range(half_t + 1):
        vL, vR = r_top[in_off + k], r_top[in_off + t_steps - k]
        mid = 0.5 * (vL.co + vR.co)
        mid.y += 0.016 * math.cos((k / half_t) * 0.5 * math.pi)
        crown_in.append(bm.verts.new(mid) if k < half_t else vL)

    for k in range(half_t):
        if k < half_t - 1:
            bm.faces.new((r_top[k], r_top[k + 1], crown_out[k + 1], crown_out[k])).material_index = 0
            bm.faces.new((crown_out[k], crown_out[k + 1], r_top[t_steps - k - 1], r_top[t_steps - k])).material_index = 0
            bm.faces.new((r_top[in_off + k], r_top[in_off + k + 1], crown_in[k + 1], crown_in[k])).material_index = 2
            bm.faces.new((crown_in[k], crown_in[k + 1], r_top[in_off + t_steps - k - 1], r_top[in_off + t_steps - k])).material_index = 2
        else:
            bm.faces.new((r_top[k], r_top[k + 1], crown_out[k])).material_index = 0
            bm.faces.new((crown_out[k], r_top[k + 1], r_top[t_steps - k])).material_index = 0
            bm.faces.new((r_top[in_off + k], r_top[in_off + k + 1], crown_in[k])).material_index = 2
            bm.faces.new((crown_in[k], r_top[in_off + k + 1], r_top[in_off + t_steps - k])).material_index = 2

    rimR = [r_top[t_steps]] + [r_top[t_steps + ir] for ir in range(1, rim_steps)] + [r_top[in_off]]
    rimL = [r_top[0]] + [r_top[total_loop - ir] for ir in range(1, rim_steps)] + [r_top[in_off + t_steps]]
    crown_rim = [crown_out[0]]
    for ir in range(1, rim_steps):
        mid = 0.5 * (rimR[ir].co + rimL[ir].co)
        mid.y += 0.019
        crown_rim.append(bm.verts.new(mid))
    crown_rim.append(crown_in[0])

    crown_rim_mats = [0, 0, 1, 1, 1, 1, 2, 2]
    for ir in range(rim_steps):
        m_id = crown_rim_mats[ir]
        bm.faces.new((rimR[ir], rimR[ir + 1], crown_rim[ir + 1], crown_rim[ir])).material_index = m_id
        bm.faces.new((crown_rim[ir], crown_rim[ir + 1], rimL[ir + 1], rimL[ir])).material_index = m_id

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Skull_Rigid_Vault")
    bm.to_mesh(mesh)
    bm.free()

    def skull_vcol(co, nrm, mi):
        if mi == 1:
            # Spongy diploe trabecular marrow texture: distinct warm porous contrast vs outer/inner cortical tables!
            trab1 = 0.11 * math.sin(co.x * 36.0 + co.y * 25.0) * math.cos(co.y * 41.0 - co.x * 31.0)
            trab2 = 0.065 * math.sin(co.x * 67.0 - co.y * 59.0 + co.z * 23.0)
            w = clamp(0.84 + trab1 + trab2, 0.68, 0.98)
            return (w, w * 0.89, w * 0.77)
        elif mi == 2:
            # Inner cranial table: gentle warm depth cue + slight darkening in Foramen Magnum canal & foramen spinosum
            depth = smoothstep(-1.72, 0.28, co.z)
            fm_ao = lerp(0.84, 1.0, smoothstep(-1.48, -1.16, co.y))
            v = lerp(0.80, 1.00, depth) * fm_ao
            return (v, v * 0.975, v * 0.94)
        else:
            # Outer cortical table: luminous bone ivory with subtle vault top-to-base graduation
            top_glow = smoothstep(-1.50, 1.92, co.y)
            v = lerp(0.88, 1.00, top_glow)
            return (v, v * 0.985, v * 0.955)

    apply_vertex_color_fn(mesh, skull_vcol)

    obj = bpy.data.objects.new("Skull_Rigid_Vault", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_outer)
    obj.data.materials.append(mat_diploe)
    obj.data.materials.append(mat_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Dura_Mater_Lining (Delicate Parchment Meningeal Lining + Thin Falx Cerebri, NO Blue Droplet!)
# =============================================================================

def eval_dura_point(v: float, theta: float, inner_side: bool = False) -> Vector:
    p_bone = eval_vault_inner(v, theta)
    n_in = eval_inner_normal_inward(v, theta)
    # Subtle epidural groove on left temporal/parietal wall giving slender MMA & branches clean visibility
    pocket_y = math.exp(-((p_bone.y - 0.55) / 0.44) ** 2)
    pocket_x = smoothstep(-0.85, -1.35, p_bone.x)
    pocket_z = smoothstep(-0.76, 0.18, p_bone.z)
    peel = 0.048 * pocket_y * pocket_x * pocket_z
    left_mma_clearance = 0.024 * smoothstep(-0.55, -1.10, p_bone.x) * smoothstep(0.18, 0.30, v) * (1.0 - smoothstep(0.86, 0.96, v))

    base_gap = 0.014 + peel + left_mma_clearance
    thick = 0.018 if inner_side else 0.0
    pt = p_bone + n_in * (base_gap + thick)
    front_blend = smoothstep(0.36 * math.pi, 0.50 * math.pi, abs(theta))
    pt.z += 0.014 * front_blend
    return pt


def build_dura_mater_lining(mat_dura):
    v_steps = 40
    t_steps = 46  # even
    bm = bmesh.new()

    rings = []
    n_out = t_steps + 1
    in_off = n_out
    total_loop = 2 * n_out

    for iv in range(v_steps + 1):
        # Starts cleanly inside Foramen Magnum wall (v=0.04) leaving the central bony ring totally open!
        v = 0.04 + (iv / v_steps) * 0.920
        ring = []
        for it in range(t_steps + 1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            ring.append(bm.verts.new(eval_dura_point(v, theta, inner_side=False)))
        for it in range(t_steps, -1, -1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            ring.append(bm.verts.new(eval_dura_point(v, theta, inner_side=True)))
        rings.append(ring)

    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = 0

    r0 = rings[0]
    for it in range(t_steps):
        bm.faces.new((r0[it], r0[in_off + (t_steps - it)], r0[in_off + (t_steps - it - 1)], r0[it + 1])).material_index = 0

    r_top = rings[-1]
    half_t = t_steps // 2
    for k in range(half_t):
        if k < half_t - 1:
            bm.faces.new((r_top[k], r_top[k + 1], r_top[t_steps - k - 1], r_top[t_steps - k])).material_index = 0
            bm.faces.new((r_top[in_off + k], r_top[in_off + k + 1], r_top[in_off + t_steps - k - 1], r_top[in_off + t_steps - k])).material_index = 0
        else:
            bm.faces.new((r_top[k], r_top[k + 1], r_top[t_steps - k])).material_index = 0
            bm.faces.new((r_top[in_off + k], r_top[in_off + k + 1], r_top[in_off + t_steps - k])).material_index = 0
    bm.faces.new((r_top[t_steps], r_top[in_off], r_top[in_off + t_steps], r_top[0])).material_index = 0

    # --- Slender Falx Cerebri (Crisp Thin Parchment Septum; NO bulky blue droplet at apex!) ---
    falx_ny = 12
    falx_nz = 14
    falx_verts = []
    for iz in range(falx_nz + 1):
        fz = iz / falx_nz
        z = lerp(-1.26, Z_CUT + 0.032, fz)
        z_norm = clamp((Z_CUT - z) / 1.62, 0.0, 0.98)
        y_top = 1.64 * math.sqrt(max(0.05, 1.0 - 0.62 * z_norm * z_norm))
        y_bot = lerp(0.54, 0.68, smoothstep(0.0, 0.85, fz))
        col = []
        for iy in range(falx_ny + 1):
            fy = iy / falx_ny
            y = lerp(y_bot, y_top, fy)
            # Razor-slender dural leaf thickening gently only where it merges into vault roof
            hw = 0.009 + 0.016 * (smoothstep(0.86, 1.0, fy) ** 1.6)
            col.append((bm.verts.new(Vector((-hw, y, z))), bm.verts.new(Vector((+hw, y, z)))))
        falx_verts.append(col)

    for iz in range(falx_nz):
        for iy in range(falx_ny):
            l00, r00 = falx_verts[iz][iy]
            l01, r01 = falx_verts[iz][iy + 1]
            l10, r10 = falx_verts[iz + 1][iy]
            l11, r11 = falx_verts[iz + 1][iy + 1]
            bm.faces.new((l00, l10, l11, l01)).material_index = 0
            bm.faces.new((r00, r01, r11, r10)).material_index = 0
    for iy in range(falx_ny):
        l0, r0 = falx_verts[-1][iy]
        l1, r1 = falx_verts[-1][iy + 1]
        bm.faces.new((l0, r0, r1, l1)).material_index = 0
        lb0, rb0 = falx_verts[0][iy]
        lb1, rb1 = falx_verts[0][iy + 1]
        bm.faces.new((rb0, lb0, lb1, rb1)).material_index = 0
    for iz in range(falx_nz):
        l0, r0 = falx_verts[iz][0]
        l1, r1 = falx_verts[iz + 1][0]
        bm.faces.new((l0, r0, r1, l1)).material_index = 0
        lt0, rt0 = falx_verts[iz][-1]
        lt1, rt1 = falx_verts[iz + 1][-1]
        bm.faces.new((rt0, lt0, lt1, rt1)).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Dura_Mater_Lining")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Dura_Mater_Lining", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_dura)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Brain_Hemispheres (Organic Irregular Sulci/Gyri + Natural Sylvian Fissure + 3D Bas-Relief)
# =============================================================================

# Anatomically placed, irregular coronal sulci (u_center, half_width, depth) per hemisphere
# Rounded broad gyri separated by narrow, varied-depth organic sulci (no cookie-cutter scallops, no sharp spikes!)
SULCI_LEFT = [
    (0.072, 0.017, 0.058),  # Cingulate sulcus (medial)
    (0.158, 0.021, 0.102),  # Superior frontal sulcus
    (0.232, 0.019, 0.078),  # Superior fronto-parietal sulcus
    (0.306, 0.023, 0.128),  # Deep central / fronto-parietal sulcus
    (0.382, 0.018, 0.072),  # Middle frontal gyral furrow
    (0.452, 0.021, 0.098),  # Inferior frontal sulcus
    (0.534, 0.025, 0.136),  # Natural Sylvian (Lateral) Fissure smooth transition
    (0.620, 0.020, 0.104),  # Superior temporal sulcus
    (0.696, 0.018, 0.076),  # Inferior temporal sulcus
    (0.772, 0.020, 0.088),  # Occipitotemporal sulcus
    (0.842, 0.016, 0.058),  # Collateral sulcus
]

SULCI_RIGHT = [
    (0.068, 0.016, 0.054),  # Cingulate sulcus
    (0.145, 0.020, 0.094),  # Superior frontal sulcus
    (0.220, 0.022, 0.118),  # Deep superior parietal sulcus
    (0.296, 0.018, 0.070),  # Secondary parietal dimple
    (0.368, 0.022, 0.122),  # Deep lateral fronto-parietal sulcus
    (0.446, 0.019, 0.086),  # Opercular sulcus
    (0.526, 0.025, 0.128),  # Natural Sylvian Fissure (slightly asymmetric vs left)
    (0.614, 0.021, 0.112),  # Superior temporal sulcus
    (0.692, 0.018, 0.072),  # Inferior temporal sulcus
    (0.768, 0.020, 0.092),  # Occipitotemporal sulcus
    (0.840, 0.016, 0.054),  # Collateral sulcus
]


def eval_coronal_sulcus_field(side: int, u_wrap: float) -> tuple[float, float]:
    """
    Returns (inward_disp, sulcus_factor) along perimeter u in [0, 1].
    Smooth bell-shaped narrow grooves (Gaussian^2) so gyral crowns stay pillowy-rounded, NEVER jagged spikes!
    """
    sulci = SULCI_LEFT if side < 0 else SULCI_RIGHT
    total_dip = 0.0
    max_s = 0.0
    for uc, hw, depth in sulci:
        du = (u_wrap - uc + 0.5) % 1.0 - 0.5
        # Smooth Gaussian furrow: crisp tucked sulcus with rounded gyral shoulders!
        val = math.exp(-((du / hw) ** 2.0))
        total_dip += depth * val
        if val > max_s:
            max_s = val

    ph = 0.45 if side < 0 else -0.62
    crest_puff = (
        0.014 * math.sin(u_wrap * 6.0 * math.tau + ph)
        + 0.009 * math.cos(u_wrap * 10.0 * math.tau - ph * 1.6)
    )
    disp = crest_puff * (1.0 - 0.75 * max_s) - total_dip
    return disp, clamp(max_s, 0.0, 1.0)


def eval_cortex_gyri_3d(side: int, theta_lat: float, phi_dep: float) -> float:
    """Organic irregular 3D cerebral gyri/sulci undulations on the posterior/lateral dome."""
    ph = 0.35 if side < 0 else -0.48
    w1 = 0.65 * math.sin(theta_lat * 2.9 + phi_dep * 3.8 + ph)
    w2 = 0.44 * math.cos(theta_lat * 4.7 - phi_dep * 3.1 - ph * 1.3)
    w3 = 0.28 * math.sin(theta_lat * 7.3 + phi_dep * 5.2 + ph * 0.7)
    g1 = abs(math.sin(theta_lat * 4.8 + w1 + phi_dep * 1.7))
    g2 = abs(math.sin(phi_dep * 4.6 - w2 + theta_lat * 1.5 + w3 * 0.5))
    raw = 0.60 * (g1 ** 0.55) + 0.40 * (g2 ** 0.60)
    return clamp(raw, 0.0, 1.0)


def eval_hemisphere_contour(side: int, u_arc: float) -> tuple[float, float, float]:
    """
    2D Coronal silhouette of one cerebral hemisphere (side = -1 Left, +1 Right)
    snugly filling the cranial vault (leaving only a delicate physiological subarachnoid film!),
    with NO artificial deep round lateral pits — just a natural gentle Sylvian transition.
    """
    pts_right = [
        (0.052,  0.55),   # 0.00 Cingulate gyrus lip directly above corpus callosum
        (0.052,  1.26),   # 0.07 Superior medial wall hugging narrow interhemispheric cistern
        (0.24,   1.56),   # 0.14 Superior medial crown (snug under cranial vault!)
        (0.78,   1.55),   # 0.22 Superior parietal-frontal dome
        (1.26,   1.25),   # 0.30 Upper lateral convexity
        (1.52,   0.76),   # 0.38 Mid-upper lateral fronto-parietal cortex
        (1.60,   0.22),   # 0.46 Fronto-parietal operculum (snug to thin CSF film!)
        (1.52,  -0.06),   # 0.53 Gentle Sylvian Fissure exterior lip (NO deep round gray pit!)
        (1.56,  -0.30),   # 0.60 Superior temporal gyrus
        (1.42,  -0.70),   # 0.68 Lateral-inferior temporal lobe belly resting in middle fossa
        (1.02,  -0.93),   # 0.76 Inferior temporal floor snug to skull base
        (0.54,  -0.88),   # 0.84 Parahippocampal / uncus medial temporal lobe
        (0.24,  -0.54),   # 0.90 Medial temporal cleft hugging midbrain peduncle
        (0.11,  -0.12),   # 0.95 Medial thalamic wall hugging slit-like 3rd ventricle!
        (0.08,   0.22),   # 0.98 Lateral ventricle septum/medial wall
        (0.052,  0.55),   # 1.00 Close back to cingulate lip
    ]
    n = len(pts_right) - 1
    u_wrap = u_arc % 1.0
    scaled = u_wrap * n
    i = int(scaled)
    t = scaled - i
    p0 = Vector((*pts_right[(i - 1) % n], 0.0))
    p1 = Vector((*pts_right[i % n], 0.0))
    p2 = Vector((*pts_right[(i + 1) % n], 0.0))
    p3 = Vector((*pts_right[(i + 2) % n], 0.0))
    t2, t3 = t * t, t * t * t
    pos = 0.5 * (
        2.0 * p1
        + (-p0 + p2) * t
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
    )
    # Full sulcal modulation across outer convexity & medial cingulate, tapering cleanly near midline core
    sulcal_w = smoothstep(0.03, 0.11, u_wrap) * (1.0 - smoothstep(0.84, 0.92, u_wrap))
    return side * pos.x, pos.y, sulcal_w


def eval_coronal_bas_relief_z(x: float, y: float) -> float:
    """
    Soft 3D bas-relief elevation on the coronal white-matter section to eliminate flat plastic look:
      - Recessed cavity bed matching the butterfly lateral ventricles & slit 3rd ventricle
      - Gently sculpted raised bas-relief for Corpus Callosum, Thalamus, Caudate Head & Lentiform Nucleus
      - Subtle radiating corona radiata fiber micro-relief
    """
    ax = abs(x)
    dz = 0.0

    # 1. Gentle overall organic dome across the cut parenchyma (never dead flat)
    r_hemi = math.hypot(ax - 0.74, y - 0.20)
    dz += 0.011 * math.exp(-((r_hemi / 0.85) ** 2))

    # 2. Recessed ventricular cavity bed so butterfly ventricles & slit 3rd ventricle nest cleanly inside!
    # Butterfly wing cavity arch (x ≈ 0.05..0.46, y ≈ 0.14..0.42)
    t_wing = clamp((ax - 0.03) / 0.43, 0.0, 1.0)
    y_wing_c = lerp(0.18, 0.39, t_wing ** 0.78)
    hw_wing = lerp(0.11, 0.038, t_wing)
    d_wing = abs(y - y_wing_c) / max(0.025, hw_wing)
    w_lat_vent = (1.0 - smoothstep(0.65, 1.25, d_wing)) * smoothstep(0.01, 0.06, ax) * (1.0 - smoothstep(0.42, 0.50, ax))
    # Slit 3rd ventricle recess along midline (|x| < 0.06, y in -0.26..+0.10)
    w_3rd_vent = (1.0 - smoothstep(0.02, 0.075, ax)) * smoothstep(-0.29, -0.22, y) * (1.0 - smoothstep(0.08, 0.16, y))
    dz -= 0.020 * max(w_lat_vent, w_3rd_vent)

    # 3. Thalamus: smooth ovoid raised bas-relief flanking 3rd ventricle
    d_thal = math.hypot((ax - 0.24) / 0.17, (y + 0.08) / 0.22)
    w_thal = 1.0 - smoothstep(0.25, 1.02, d_thal)
    dz += 0.026 * (w_thal ** 1.15)

    # 4. Caudate Nucleus Head: subtle teardrop ridge tucked along inferolateral lateral ventricle
    d_caud = math.hypot((ax - 0.37) / 0.11, (y - 0.21) / 0.10)
    w_caud = 1.0 - smoothstep(0.22, 1.02, d_caud)
    dz += 0.020 * (w_caud ** 1.15)

    # 5. Lentiform Nucleus (Putamen + Globus Pallidus): triangular-wedge bas-relief lateral to internal capsule
    lx = (ax - 0.73) * 0.96 + (y + 0.02) * 0.28
    ly = -(ax - 0.73) * 0.28 + (y + 0.02) * 0.96
    d_lent = math.hypot(lx / 0.20, ly / 0.23)
    w_lent = 1.0 - smoothstep(0.25, 1.02, d_lent)
    dz += 0.024 * (w_lent ** 1.15)

    # 6. Internal Capsule white-matter band gently rising between thalamus/caudate & lentiform nucleus
    x_ic = 0.50 + 0.26 * (y - 0.05)
    d_ic = abs(ax - x_ic)
    w_ic = (1.0 - smoothstep(0.02, 0.10, d_ic)) * smoothstep(-0.36, -0.18, y) * (1.0 - smoothstep(0.32, 0.56, y))
    dz += 0.015 * w_ic

    # 7. Subtle Corpus Callosum lateral wing continuity blending into white matter
    d_cc_wing = math.hypot((ax - 0.36) / 0.42, (y - 0.49) / 0.11)
    w_cc = 1.0 - smoothstep(0.30, 1.05, d_cc_wing)
    dz += 0.018 * w_cc

    # 8. Extremely soft low-frequency white-matter curvature (NO radial umbrella spokes!)
    dz += 0.004 * math.sin(ax * 4.5 + y * 3.8) * math.exp(-((r_hemi / 0.95) ** 2))

    return dz


def build_brain_hemispheres(mat_cortex, mat_gray_cut, mat_white_cut):
    """
    Anatomically refined coronal cutaway cerebral hemispheres:
      - Organic irregular sulci & gyri (non-uniform spacing/depth, breaking cookie-cutter waves)
      - Smooth natural Sylvian Fissure transition (no dark gray symmetrical circular pits!)
      - Dense 3D bas-relief coronal white-matter section sculpting Corpus Callosum, Thalamus,
        Caudate Nucleus, Lentiform Nucleus (Putamen/Globus Pallidus) & Internal Capsule!
    """
    bm = bmesh.new()
    u_steps = 128  # Smooth crisp sulci folds & cortical ribbon
    d_steps = 18
    z_cut_brain = 0.305

    for side in (-1, 1):
        c_x = side * 0.72
        c_y = 0.20
        center_2d = Vector((c_x, c_y, z_cut_brain))

        perim_pts = []
        for iu in range(u_steps):
            u = iu / u_steps
            bx, by, sw = eval_hemisphere_contour(side, u)
            out_dir = Vector((bx - c_x, by - c_y, 0.0))
            if out_dir.length > 1e-4:
                out_dir.normalize()
            s_disp, s_fac = eval_coronal_sulcus_field(side, u)
            # Irregular inward sulcal folds & gently billowing organic gyri!
            disp = s_disp * sw
            perim_pts.append((bx + out_dir.x * disp, by + out_dir.y * disp, sw, out_dir, s_fac, bx, by))

        # --- A. Posterior 3D Sculpted Hemispheric Dome ---
        dome_rings = []
        for idp in range(d_steps + 1):
            frac = idp / d_steps
            ang = frac * 0.5 * math.pi
            scale_xy = math.cos(ang) ** 0.86
            z_depth = z_cut_brain - 1.56 * (math.sin(ang) ** 0.94)
            pole_x = side * lerp(0.72, 0.44, frac * frac)
            pole_y = lerp(0.20, 0.12, frac * frac)

            if idp < d_steps:
                ring = []
                for iu in range(u_steps):
                    u = iu / u_steps
                    px, py, sw, out_dir, s_fac, _, _ = perim_pts[iu]
                    gyr3d = eval_cortex_gyri_3d(side, u * math.tau, frac * 3.2)
                    extra = (gyr3d - 0.54) * 0.068 * sw * smoothstep(0.0, 0.22, frac) * (1.0 - smoothstep(0.76, 1.0, frac))
                    rx = pole_x + (px - c_x) * scale_xy + out_dir.x * extra
                    ry = pole_y + (py - c_y) * scale_xy + out_dir.y * extra
                    rz = z_depth + (gyr3d - 0.54) * 0.032 * sw * math.sin(frac * math.pi)
                    ring.append(bm.verts.new(Vector((rx, ry, rz))))
                dome_rings.append(ring)
            else:
                pole_v = bm.verts.new(Vector((pole_x, pole_y, z_cut_brain - 1.58)))

        for idp in range(len(dome_rings) - 1):
            rA, rB = dome_rings[idp], dome_rings[idp + 1]
            for iu in range(u_steps):
                iun = (iu + 1) % u_steps
                verts = (rA[iu], rA[iun], rB[iun], rB[iu]) if side > 0 else (rA[iun], rA[iu], rB[iu], rB[iun])
                bm.faces.new(verts).material_index = 0

        last_r = dome_rings[-1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            verts = (last_r[iu], last_r[iun], pole_v) if side > 0 else (last_r[iun], last_r[iu], pole_v)
            bm.faces.new(verts).material_index = 0

        # --- B. Dense Coronal Cutaway Face (Folded Gray-Matter Ribbon + Smooth 3D Bas-Relief White Matter) ---
        # Gray matter ribbon follows sulci tightly (ir=0,1), then gyr_keeps drops rapidly to 0
        # so the white-matter interior is silky-smooth with ZERO radial umbrella-spoke creases!
        r_fracs =   [0.968, 0.908, 0.840, 0.760, 0.675, 0.585, 0.495, 0.405, 0.315, 0.230, 0.150, 0.075]
        gyr_keeps = [1.00,  0.94,  0.52,  0.14,  0.02,  0.00,  0.00,  0.00,  0.00,  0.00,  0.00,  0.00]
        z_bevels =  [0.018, 0.025, 0.024, 0.023, 0.023, 0.023, 0.023, 0.023, 0.023, 0.023, 0.023, 0.023]

        cut_rings = [dome_rings[0]]
        for ir, rf in enumerate(r_fracs):
            gk = gyr_keeps[ir]
            ring = []
            for iu in range(u_steps):
                p_outer = dome_rings[0][iu].co
                _, _, sw, _, s_fac, bx, by = perim_pts[iu]
                target_outer = Vector((lerp(bx, p_outer.x, gk), lerp(by, p_outer.y, gk), z_cut_brain))
                pt = center_2d.lerp(target_outer, rf)

                # Subtle organic crease strictly on the outer gray-matter ribbon (never streaking across white matter!)
                sulc_dip = -0.008 * s_fac * sw * smoothstep(0.86, 0.97, rf)
                # 3D bas-relief elevation across white matter interior (fades gently at outer bevel)
                relief_w = 1.0 - smoothstep(0.84, 0.96, rf)
                relief_z = eval_coronal_bas_relief_z(pt.x, pt.y) * relief_w

                pt.z = z_cut_brain + z_bevels[ir] + sulc_dip + relief_z
                ring.append(bm.verts.new(pt))
            cut_rings.append(ring)

        for ir in range(len(cut_rings) - 1):
            rA, rB = cut_rings[ir], cut_rings[ir + 1]
            # ir=0,1: outer bevel + folded Gray Matter cortical ribbon (mat 1); ir>=2: White Matter (mat 2)
            m_idx = 1 if ir <= 1 else 2
            for iu in range(u_steps):
                iun = (iu + 1) % u_steps
                verts = (rA[iun], rA[iu], rB[iu], rB[iun]) if side > 0 else (rA[iu], rA[iun], rB[iun], rB[iu])
                bm.faces.new(verts).material_index = m_idx

        c_z = z_cut_brain + 0.023 + eval_coronal_bas_relief_z(c_x, c_y)
        c_vert = bm.verts.new(Vector((c_x, c_y, c_z)))
        inner_r = cut_rings[-1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            verts = (inner_r[iun], inner_r[iu], c_vert) if side > 0 else (inner_r[iu], inner_r[iun], c_vert)
            bm.faces.new(verts).material_index = 2

    # --- C. Corpus Callosum (Wide Seamless Commissural Arch Bridging Hemispheres Above Ventricles) ---
    # Deeply anchors laterally into both hemispheres (tucked cleanly beneath the coronal plane at ends!)
    cc_pts = [
        Vector((-0.68, 0.43, 0.16)),
        Vector((-0.38, 0.49, 0.26)),
        Vector(( 0.00, 0.51, 0.28)),
        Vector(( 0.38, 0.49, 0.26)),
        Vector(( 0.68, 0.43, 0.16)),
    ]
    cc_dense = [catmull_rom_sample(cc_pts, k / 24.0) for k in range(25)]
    cc_rads = [0.072 + 0.032 * math.sin((k / 24.0) * math.pi) for k in range(25)]
    cc_bm = bmesh.new()
    add_tube_to_bmesh(cc_bm, cc_dense, cc_rads, ring_steps=18, mat_idx=2, init_up=Vector((0.0, 1.0, 0.0)))
    for v in cc_bm.verts:
        # Smooth flush crown at midline (z ≈ 0.342), smoothly dipping below white-matter plane toward |x| > 0.48
        # so lateral ends vanish seamlessly into the hemisphere white matter with ZERO capsule bumps!
        if v.co.z < 0.23:
            v.co.z = 0.23 - (0.23 - v.co.z) * 4.0
        else:
            taper_edge = math.exp(-((abs(v.co.x) / 0.44) ** 2.4))
            z_cap = z_cut_brain + 0.016 + 0.025 * taper_edge
            v.co.z = min(v.co.z, z_cap)
    v_map = {v: bm.verts.new(v.co) for v in cc_bm.verts}
    for f in cc_bm.faces:
        bm.faces.new([v_map[v] for v in f.verts]).material_index = 2
    cc_bm.free()

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Brain_Hemispheres")
    bm.to_mesh(mesh)
    bm.free()

    # Warm, refined neuroanatomical shading (NO dark gray pits; subtle chromatic bas-relief!)
    def brain_vcol(co, nrm, mi):
        if mi == 0:
            side = -1 if co.x < 0.0 else 1
            ang = math.atan2(co.y - 0.20, abs(co.x) - 0.72)
            dep = clamp((z_cut_brain - co.z) / 1.56, 0.0, 1.0)
            gyr = eval_cortex_gyri_3d(side, ang, dep * 3.2)
            # Keep sulcal crevices warm blush-terracotta (never muddy dark gray!)
            r = lerp(0.82, 1.00, gyr)
            g = lerp(0.66, 0.96, gyr)
            b = lerp(0.62, 0.94, gyr)
            ao = lerp(0.86, 1.00, smoothstep(-1.35, 0.34, co.z))
            return (r * ao, g * ao, b * ao)
        elif mi == 1:
            # Gray-matter cortical ribbon: warm rosy tint gently deeper inside sulcal folds (no gray spots!)
            depth_dip = clamp((co.z - (z_cut_brain + 0.012)) / 0.016, 0.0, 1.0)
            r = lerp(0.87, 1.00, depth_dip)
            g = lerp(0.75, 0.96, depth_dip)
            b = lerp(0.72, 0.95, depth_dip)
            return (r, g, b)
        else:
            # Coronal White Matter with subtle, authentic archival chromatic differentiation:
            ax = abs(co.x)
            # 1. Thalamus (warm rosy-taupe ovoid flanking 3rd ventricle)
            d_thal = math.hypot((ax - 0.25) / 0.17, (co.y + 0.08) / 0.21)
            w_thal = 1.0 - smoothstep(0.48, 1.02, d_thal)
            # 2. Caudate Nucleus head
            d_caud = math.hypot((ax - 0.37) / 0.11, (co.y - 0.21) / 0.10)
            w_caud = 1.0 - smoothstep(0.45, 1.02, d_caud)
            # 3. Lentiform Nucleus: outer Putamen (slightly warmer rose) + inner Globus Pallidus (paler)
            lx = (ax - 0.72) * 0.96 + (co.y + 0.02) * 0.28
            ly = -(ax - 0.72) * 0.28 + (co.y + 0.02) * 0.96
            d_lent = math.hypot(lx / 0.19, ly / 0.22)
            w_lent = 1.0 - smoothstep(0.46, 1.02, d_lent)
            putamen_grad = smoothstep(-0.10, 0.12, lx)  # lateral = darker Putamen, medial = paler Globus Pallidus
            w_lent_eff = w_lent * lerp(0.68, 1.0, putamen_grad)
            # 4. Corpus Callosum & Internal Capsule: slightly brighter luminous creamy white fibers
            d_cc = math.hypot(ax / 0.58, (co.y - 0.50) / 0.095)
            w_cc = 1.0 - smoothstep(0.45, 1.05, d_cc)
            x_ic = 0.50 + 0.26 * (co.y - 0.05)
            w_ic = (1.0 - smoothstep(0.02, 0.09, abs(ax - x_ic))) * smoothstep(-0.34, -0.18, co.y) * (1.0 - smoothstep(0.32, 0.54, co.y))
            tract_bright = max(w_cc, 0.75 * w_ic)

            # 5. Soft anatomical chromatic contrast (distinct yet refined, no radial stripes!)
            nuclei = max(w_thal * 0.96, w_caud * 0.90, w_lent_eff * 0.96)
            base_r = lerp(0.968, 1.00, tract_bright * 0.72)
            base_g = lerp(0.938, 0.988, tract_bright * 0.72)
            base_b = lerp(0.900, 0.962, tract_bright * 0.72)

            r = lerp(base_r, 0.85, nuclei)
            g = lerp(base_g, 0.67, nuclei)
            b = lerp(base_b, 0.63, nuclei)
            return (r, g, b)

    apply_vertex_color_fn(mesh, brain_vcol)

    obj = bpy.data.objects.new("Brain_Hemispheres", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cortex)
    obj.data.materials.append(mat_gray_cut)
    obj.data.materials.append(mat_white_cut)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. CSF_Ventricles_Space (Thin Subarachnoid Film + Interhemispheric Slit + Sharp Butterfly Ventricles)
# =============================================================================

def add_lofted_slit_cavity(bm: bmesh.types.BMesh, slices: list[list[Vector]], mat_idx: int = 0):
    """
    Loft a sequence of closed 2D/3D cross-section rings (from front cutaway to posterior tail)
    with a slightly recessed crisp front fluid face and pinched closed posterior tip.
    """
    bm_rings = [[bm.verts.new(p) for p in ring] for ring in slices]
    n_pts = len(slices[0])

    # Side walls connecting slices
    for i in range(len(bm_rings) - 1):
        rA, rB = bm_rings[i], bm_rings[i + 1]
        for j in range(n_pts):
            jn = (j + 1) % n_pts
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = mat_idx

    # Crisp slightly concave front coronal cut face (liquid meniscus feel, NOT inflated balloon!)
    r_front = bm_rings[0]
    c_front = Vector((0.0, 0.0, 0.0))
    for v in r_front:
        c_front += v.co
    c_front /= n_pts
    c_front.z -= 0.008  # Subtle concave meniscus inside the cut ventricular cavity
    v_fc = bm.verts.new(c_front)
    for j in range(n_pts):
        jn = (j + 1) % n_pts
        bm.faces.new((r_front[jn], r_front[j], v_fc)).material_index = mat_idx

    # Closed posterior tip
    r_back = bm_rings[-1]
    c_back = Vector((0.0, 0.0, 0.0))
    for v in r_back:
        c_back += v.co
    c_back /= n_pts
    c_back.z -= 0.015
    v_bc = bm.verts.new(c_back)
    for j in range(n_pts):
        jn = (j + 1) % n_pts
        bm.faces.new((r_back[j], r_back[jn], v_bc)).material_index = mat_idx


def build_csf_ventricles_space(mat_csf):
    """
    Translucent sky-teal CSF compartment:
      1. Crisp butterfly-shaped bilateral Lateral Ventricles (sharp superolateral tips, concave medial-inferior curve
         snugly seated in the parenchyma cavity — NO inflated balloon/branch look!)
      2. Slit-like narrow midline 3rd Ventricle -> slender Cerebral Aqueduct -> diamond 4th Ventricle -> spinal CSF canal
      3. Ultra-thin Subarachnoid CSF Film hugging the outer cortex inside the dura + seamlessly connected
         narrow Interhemispheric Cistern Slit at the top midline (replacing the abrupt isolated blue droplet!)
    """
    bm = bmesh.new()

    # --- 1. Crisp Butterfly Bilateral Lateral Ventricles (Sharp-Edge Coronal Cavity Loft!) ---
    # 16-point anatomical butterfly-wing coronal outline (for right side; mirrored for left):
    # Flat-arched roof under corpus callosum -> sharp superolateral horn tip -> concave caudate/thalamus bed -> narrow medial septum!
    wing_outline_2d = [
        (0.022, 0.145),   # 0  Foramen of Monro inferior medial corner
        (0.020, 0.255),   # 1  Medial septum pellucidum wall mid
        (0.024, 0.365),   # 2  Medial roof corner under corpus callosum
        (0.085, 0.405),   # 3  Roof inner arch
        (0.185, 0.432),   # 4  Roof mid arch
        (0.305, 0.440),   # 5  Roof outer arch
        (0.415, 0.432),   # 6  Approaching sharp superolateral wing tip
        (0.478, 0.416),   # 7  SHARP butterfly superolateral corner!
        (0.442, 0.382),   # 8  Lower lip of sharp wing tip
        (0.365, 0.344),   # 9  Concave curve hugging caudate nucleus head
        (0.285, 0.308),   # 10 Mid concave floor
        (0.205, 0.272),   # 11 Inner concave floor over thalamus
        (0.135, 0.232),   # 12 Taper toward foramen of Monro
        (0.082, 0.185),   # 13 Funnel into foramen of Monro
        (0.048, 0.142),   # 14 Lower Monro lip
        (0.028, 0.125),   # 15 Bottom medial vertex
    ]

    for side in (-1, 1):
        slices = []
        depth_steps = 8
        for idp in range(depth_steps + 1):
            frac = idp / depth_steps
            # Crisp beveled front edge sitting cleanly in the parenchyma recess (z ≈ 0.338), receding smoothly into -Z
            if idp == 0:
                z = 0.350
                sc = 0.94  # Subtle crisp edge chamfer
            elif idp == 1:
                z = 0.340
                sc = 1.00
            else:
                f2 = (idp - 1) / (depth_steps - 1)
                z = lerp(0.340, -0.34, f2 ** 1.05)
                sc = lerp(1.00, 0.24, f2 ** 1.35)

            cx_ref = 0.18
            cy_ref = 0.30
            ring = []
            for px, py in wing_outline_2d:
                qx = lerp(cx_ref, px, sc)
                qy = lerp(cy_ref, py, sc) - 0.04 * (frac ** 1.4)
                ring.append(Vector((side * qx, qy, z)))
            if side < 0:
                ring.reverse()
            slices.append(ring)
        add_lofted_slit_cavity(bm, slices, mat_idx=0)

    # --- 2. Narrow Slit-Like Midline Third Ventricle (Lofted Slit Cavity!) ---
    third_outline_2d = [
        ( 0.000,  0.145),  # Top confluence with Foramen of Monro
        ( 0.030,  0.105),  # Upper right shoulder
        ( 0.032,  0.025),  # Upper-mid narrow slit wall (between thalami)
        ( 0.028, -0.065),  # Mid narrow slit wall
        ( 0.022, -0.155),  # Lower taper
        ( 0.012, -0.235),  # Infundibular/aqueduct funnel
        ( 0.000, -0.275),  # Bottom tip entering cerebral aqueduct
        (-0.012, -0.235),
        (-0.022, -0.155),
        (-0.028, -0.065),
        (-0.032,  0.025),
        (-0.030,  0.105),
    ]
    third_slices = []
    for idp in range(7):
        if idp == 0:
            z = 0.344
            sc_x, sc_y = 0.88, 0.96
        elif idp == 1:
            z = 0.332
            sc_x, sc_y = 1.00, 1.00
        else:
            f2 = (idp - 1) / 5.0
            z = lerp(0.332, -0.08, f2)
            sc_x = lerp(1.00, 0.38, f2 ** 1.2)
            sc_y = lerp(1.00, 0.65, f2 ** 1.1)
        cy_3 = -0.06
        ring = [Vector((px * sc_x, lerp(cy_3, py, sc_y), z)) for px, py in third_outline_2d]
        third_slices.append(ring)
    add_lofted_slit_cavity(bm, third_slices, mat_idx=0)

    # --- 3. Slender Cerebral Aqueduct -> 4th Ventricle (Posterior to Pons, NO front poke-through!) -> Spinal CSF Canal ---
    aq_raw = [
        (0.0, -0.24, 0.26),   # Lower 3rd ventricle exit
        (0.0, -0.44, 0.16),   # Midbrain aqueduct descending centrally
        (0.0, -0.66, 0.04),   # Midbrain aqueduct transitioning behind pons
        (0.0, -0.84, -0.02),  # Upper 4th ventricle tent (dorsal to pons!)
        (0.0, -0.98, -0.04),  # 4th ventricle mid diamond (dorsal to pons/medulla)
        (0.0, -1.16, -0.04),  # Obex
        (0.0, -1.36, -0.03),  # Passing cleanly inside Foramen Magnum
        (0.0, -1.64, -0.02),  # Upper cervical spinal CSF canal
        (0.0, -1.92, -0.02),  # Lower cervical spinal CSF drainage
    ]
    aq_pts = [catmull_rom_sample(aq_raw, k / 28.0) for k in range(29)]
    aq_rads = []
    for k in range(29):
        t = k / 28.0
        r4 = 0.022 * math.exp(-((t - 0.45) / 0.085) ** 2)
        aq_rads.append(lerp(0.015, 0.011, t) + r4)
    add_tube_to_bmesh(bm, aq_pts, aq_rads, ring_steps=12, mat_idx=0)

    # --- 4. Ultra-Thin Subarachnoid CSF Liquid Film (Narrow Delicate Rim Hugging Cortex!) ---
    # Reduced to a razor-delicate ~0.018 liquid film & restricted to upper-lateral cortical arch
    # (stops cleanly at v=0.28 so it never looks like a thick solid blue tray beneath the brain!)
    v_steps = 30
    t_steps = 40
    out_grid = []
    in_grid = []
    for iv in range(v_steps + 1):
        v = lerp(0.28, 0.945, iv / v_steps)
        ro, ri = [], []
        for it in range(t_steps + 1):
            theta = lerp(-0.5 * math.pi, 0.5 * math.pi, it / t_steps)
            p_in_bone = eval_vault_inner(v, theta)
            n_in = eval_inner_normal_inward(v, theta)
            hem_d = (p_in_bone - HEMATOMA_ORIGIN).length
            hem_indent = 0.038 * math.exp(-(hem_d / 0.50) ** 2)

            # Delicate ~0.018 liquid film hugging inner dura / outer cortex!
            p_outer = p_in_bone + n_in * (0.040 + hem_indent)
            p_inner = p_in_bone + n_in * (0.058 + hem_indent)
            front_w = smoothstep(0.40 * math.pi, 0.50 * math.pi, abs(theta))
            p_outer.z += 0.026 * front_w
            p_inner.z += 0.026 * front_w
            ro.append(bm.verts.new(p_outer))
            ri.append(bm.verts.new(p_inner))
        out_grid.append(ro)
        in_grid.append(ri)

    for iv in range(v_steps):
        for it in range(t_steps):
            bm.faces.new((out_grid[iv][it], out_grid[iv][it + 1], out_grid[iv + 1][it + 1], out_grid[iv + 1][it])).material_index = 0
            bm.faces.new((in_grid[iv][it + 1], in_grid[iv][it], in_grid[iv + 1][it], in_grid[iv + 1][it + 1])).material_index = 0
    for iv in range(v_steps):
        bm.faces.new((out_grid[iv][0], out_grid[iv + 1][0], in_grid[iv + 1][0], in_grid[iv][0])).material_index = 0
        bm.faces.new((out_grid[iv][-1], in_grid[iv][-1], in_grid[iv + 1][-1], out_grid[iv + 1][-1])).material_index = 0
    for it in range(t_steps):
        bm.faces.new((out_grid[0][it + 1], out_grid[0][it], in_grid[0][it], in_grid[0][it + 1])).material_index = 0
        bm.faces.new((out_grid[-1][it], out_grid[-1][it + 1], in_grid[-1][it + 1], in_grid[-1][it])).material_index = 0

    # --- 5. Naturally Connected Interhemispheric Cistern Slit (Replaces Abrupt Apex Blue Droplet!) ---
    # A razor-thin vertical fluid cleft seamlessly descending from the top subarachnoid film
    # between the two medial frontal hemispheres down toward the corpus callosum!
    slit_ny = 12
    slit_nz = 10
    slit_verts = []
    for iz in range(slit_nz + 1):
        fz = iz / slit_nz
        z = lerp(-0.98, 0.308, fz)
        z_norm = clamp((Z_CUT - z) / 1.50, 0.0, 0.96)
        # Top merges directly into the superior subarachnoid film arch!
        y_top = 1.615 * math.sqrt(max(0.08, 1.0 - 0.56 * z_norm * z_norm))
        y_bot = lerp(0.56, 0.62, smoothstep(0.0, 0.85, fz))
        col = []
        for iy in range(slit_ny + 1):
            fy = iy / slit_ny
            y = lerp(y_bot, y_top, fy)
            # Slender fluid cleft (~0.022 half-width, flaring smoothly only at the very top where it joins the film!)
            hw = 0.017 + 0.028 * (smoothstep(0.84, 1.0, fy) ** 1.8)
            col.append((bm.verts.new(Vector((-hw, y, z))), bm.verts.new(Vector((+hw, y, z)))))
        slit_verts.append(col)

    for iz in range(slit_nz):
        for iy in range(slit_ny):
            l00, r00 = slit_verts[iz][iy]
            l01, r01 = slit_verts[iz][iy + 1]
            l10, r10 = slit_verts[iz + 1][iy]
            l11, r11 = slit_verts[iz + 1][iy + 1]
            bm.faces.new((l00, l10, l11, l01)).material_index = 0
            bm.faces.new((r00, r01, r11, r10)).material_index = 0
    for iy in range(slit_ny):
        l0, r0 = slit_verts[-1][iy]
        l1, r1 = slit_verts[-1][iy + 1]
        bm.faces.new((l0, r0, r1, l1)).material_index = 0
        lb0, rb0 = slit_verts[0][iy]
        lb1, rb1 = slit_verts[0][iy + 1]
        bm.faces.new((rb0, lb0, lb1, rb1)).material_index = 0
    for iz in range(slit_nz):
        l0, r0 = slit_verts[iz][0]
        l1, r1 = slit_verts[iz + 1][0]
        bm.faces.new((l0, r0, r1, l1)).material_index = 0
        lt0, rt0 = slit_verts[iz][-1]
        lt1, rt1 = slit_verts[iz + 1][-1]
        bm.faces.new((rt0, lt0, lt1, rt1)).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("CSF_Ventricles_Space")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("CSF_Ventricles_Space", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_csf)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Middle_Meningeal_Artery (Slender Branching Tree Entering via Skull-Base Foramen Spinosum!)
# =============================================================================

def eval_mma_inner_wall(v: float, theta_deg: float, offset_in: float = 0.020, z_push: float = 0.0) -> Vector:
    """Place slender arterial branches hugging the inner left cranial bone table smoothly."""
    th = math.radians(theta_deg)
    p = eval_vault_inner(v, th)
    n = eval_inner_normal_inward(v, th)
    return p + n * offset_in + Vector((0.0, 0.0, z_push))


def build_middle_meningeal_artery(mat_artery):
    """
    Refined slender cinnabar Middle Meningeal Artery:
      - Bottom root cleanly enters INTO the left skull-base bony foramen spinosum — ZERO abrupt float!
      - Thinner physiological trunk caliber (~0.024 -> 0.0045 fine tapered apex tips!)
      - 3 clearly visible fine tree-like branches hugging the inner left cranial wall (visible above & below clot!)
    """
    bm = bmesh.new()

    # Foramen spinosum bony root anchored cleanly INSIDE the left skull-base inner cortical table!
    p_foramen_deep = eval_vault_inner(0.235, math.radians(-84.0)) + Vector((-0.02, -0.095, 0.02))
    p_foramen_exit = eval_mma_inner_wall(0.242, -85.5, 0.015, 0.042)

    # 1. Main Trunk -> Superior Frontal Division climbing inner left temporal/parietal wall
    trunk_anterior_raw = [
        p_foramen_deep,                                    # Root cleanly seated inside skull-base foramen spinosum!
        p_foramen_exit,                                    # Emerging cleanly from skull base bone pore
        eval_mma_inner_wall(0.31, -88.5, 0.018, 0.068),    # Lower left temporal corner (clearly visible!)
        eval_mma_inner_wall(0.42, -89.5, 0.018, 0.095),    # Ascending temporal wall into pterion
        eval_mma_inner_wall(0.55, -89.5, 0.020, 0.125),    # Pterion rupture zone (hugging outer rim of hematoma!)
        eval_mma_inner_wall(0.68, -89.5, 0.016, 0.120),    # Emerging cleanly above hematoma upper suture!
        eval_mma_inner_wall(0.77, -89.0, 0.015, 0.110),    # Upper fronto-parietal cranial groove (clearly visible!)
        eval_mma_inner_wall(0.85, -87.5, 0.014, 0.092),    # Tapering superior frontal twig
        eval_mma_inner_wall(0.92, -84.0, 0.012, 0.068),    # Fine tapered tip merging cleanly near vault apex
    ]
    pts_ant = [catmull_rom_sample(trunk_anterior_raw, k / 38.0) for k in range(39)]
    rads_ant = [lerp(0.024, 0.0042, (k / 38.0) ** 0.90) for k in range(39)]
    add_tube_to_bmesh(bm, pts_ant, rads_ant, ring_steps=12, mat_idx=0, cap_start=True, cap_end=True)

    # 2. Upper-Anterior Parietal Branch (clearly visible branching along upper-left cranial inner wall!)
    upper_br1_raw = [
        eval_mma_inner_wall(0.71, -89.5, 0.016, 0.115),
        eval_mma_inner_wall(0.76, -84.0, 0.015, 0.088),
        eval_mma_inner_wall(0.81, -76.0, 0.014, 0.064),
        eval_mma_inner_wall(0.86, -65.0, 0.013, 0.042),
        eval_mma_inner_wall(0.90, -54.0, 0.011, 0.024),
    ]
    pts_ub1 = [catmull_rom_sample(upper_br1_raw, k / 18.0) for k in range(19)]
    rads_ub1 = [lerp(0.014, 0.0038, (k / 18.0) ** 0.85) for k in range(19)]
    add_tube_to_bmesh(bm, pts_ub1, rads_ub1, ring_steps=10, mat_idx=0)

    # Secondary fine twig forking upward off Upper-Anterior Parietal Branch
    upper_sub_raw = [
        eval_mma_inner_wall(0.78, -81.0, 0.015, 0.078),
        eval_mma_inner_wall(0.83, -78.0, 0.014, 0.068),
        eval_mma_inner_wall(0.88, -73.0, 0.012, 0.052),
    ]
    pts_usub = [catmull_rom_sample(upper_sub_raw, k / 12.0) for k in range(13)]
    rads_usub = [lerp(0.010, 0.0035, k / 12.0) for k in range(13)]
    add_tube_to_bmesh(bm, pts_usub, rads_usub, ring_steps=8, mat_idx=0)

    # 3. Mid-Posterior Parietal Branch sweeping gracefully back-upward along inner temporal-parietal bone
    post_branch_raw = [
        eval_mma_inner_wall(0.41, -89.5, 0.018, 0.092),
        eval_mma_inner_wall(0.49, -79.0, 0.017, 0.048),
        eval_mma_inner_wall(0.60, -66.0, 0.016, 0.020),
        eval_mma_inner_wall(0.72, -52.0, 0.015, 0.008),
        eval_mma_inner_wall(0.82, -38.0, 0.013, 0.002),
    ]
    pts_post = [catmull_rom_sample(post_branch_raw, k / 20.0) for k in range(21)]
    rads_post = [lerp(0.015, 0.0038, (k / 20.0) ** 0.85) for k in range(21)]
    add_tube_to_bmesh(bm, pts_post, rads_post, ring_steps=10, mat_idx=0)

    # 4. Lower Temporal-Fossa Branch visibly branching off lower trunk above foramen spinosum
    lower_twig_raw = [
        eval_mma_inner_wall(0.30, -88.0, 0.018, 0.065),
        eval_mma_inner_wall(0.35, -80.0, 0.016, 0.042),
        eval_mma_inner_wall(0.41, -71.0, 0.015, 0.022),
        eval_mma_inner_wall(0.48, -62.0, 0.013, 0.008),
    ]
    pts_low = [catmull_rom_sample(lower_twig_raw, k / 14.0) for k in range(15)]
    rads_low = [lerp(0.012, 0.0036, k / 14.0) for k in range(15)]
    add_tube_to_bmesh(bm, pts_low, rads_low, ring_steps=8, mat_idx=0)

    # Delicate rupture point at pterion arterial tear site
    tear_pt = eval_mma_inner_wall(0.55, -89.5, 0.024, 0.145)
    bmesh.ops.create_icosphere(
        bm, subdivisions=2, radius=0.024,
        matrix=Matrix.Translation(tear_pt) @ Matrix.Scale(1.15, 4, (0.0, 1.0, 0.0)),
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Middle_Meningeal_Artery")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Middle_Meningeal_Artery", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_artery)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Epidural_Hematoma_Lens (Biconvex Crimson-Ruby Clot Anchored at [-1.42, 0.55, 0.15])
# =============================================================================

def build_epidural_hematoma_lens(mat_clot, mat_dura_peel):
    """
    Classic BICONVEX (lentiform) crimson-ruby epidural hematoma tucked STRICTLY inside
    the left inner temporal skull wall with a crisp parchment peeled-dura collar!
    Origin STRICTLY anchored at HEMATOMA_ORIGIN = [-1.42, 0.55, 0.15].
    """
    bm = bmesh.new()

    v_lo = 0.445
    v_hi = 0.715
    t_front = -0.50 * math.pi
    t_back = -0.26 * math.pi

    def lens_surfaces(u_frac: float, w_frac: float):
        du = 2.0 * u_frac - 1.0
        dw = w_frac
        r2 = du * du + (dw * dw) * 0.92
        envelope = max(0.0, 1.0 - r2)
        lens_bulge = 0.60 * (envelope ** 0.72)

        v = lerp(v_lo, v_hi, u_frac)
        theta = lerp(t_front, t_back, w_frac)
        p_bone = eval_vault_inner(v, theta)
        n_in = eval_inner_normal_inward(v, theta)
        n_medial = Vector((0.95, -0.24, 0.16 * w_frac)).normalized()

        front_lift = 0.160 * ((1.0 - w_frac) ** 1.35) * (envelope ** 0.22)

        p_out = p_bone + n_in * 0.030 + Vector((0.0, 0.0, front_lift))
        p_in = p_bone + n_in * 0.036 + n_medial * lens_bulge + Vector((0.0, 0.0, front_lift))
        return p_out, p_in, n_medial, envelope

    n_u = 34
    n_w = 14
    front_out = []
    front_in = []
    back_out = []
    back_in = []

    for iu in range(n_u + 1):
        u_frac = iu / n_u
        du = 2.0 * u_frac - 1.0
        w_max = math.sqrt(max(0.0, 1.0 - du * du))
        row_o = []
        row_i = []
        for iw in range(n_w + 1):
            wf = (iw / n_w) * w_max
            po, pi, nin, env = lens_surfaces(u_frac, wf)
            if iw == n_w:
                v_rim = bm.verts.new(0.5 * (po + pi))
                row_o.append(v_rim)
                row_i.append(v_rim)
            elif iu == 0 or iu == n_u:
                if iw == 0:
                    v_tip = bm.verts.new(0.5 * (po + pi))
                row_o.append(v_tip)
                row_i.append(v_tip)
            else:
                row_o.append(bm.verts.new(po))
                row_i.append(bm.verts.new(pi))
        back_out.append(row_o)
        back_in.append(row_i)
        front_out.append(row_o[0])
        front_in.append(row_i[0])

    for iu in range(n_u):
        for iw in range(n_w):
            o00, o01 = back_out[iu][iw], back_out[iu][iw + 1]
            o10, o11 = back_out[iu + 1][iw], back_out[iu + 1][iw + 1]
            verts_o = []
            for v in (o00, o10, o11, o01):
                if v not in verts_o:
                    verts_o.append(v)
            if len(verts_o) >= 3:
                try:
                    bm.faces.new(verts_o).material_index = 0
                except ValueError:
                    pass

            i00, i01 = back_in[iu][iw], back_in[iu][iw + 1]
            i10, i11 = back_in[iu + 1][iw], back_in[iu + 1][iw + 1]
            verts_i = []
            for v in (i00, i01, i11, i10):
                if v not in verts_i:
                    verts_i.append(v)
            if len(verts_i) >= 3:
                try:
                    bm.faces.new(verts_i).material_index = 0
                except ValueError:
                    pass

    n_across = 8
    cut_rows = []
    for iu in range(n_u + 1):
        if iu == 0 or iu == n_u:
            cut_rows.append([front_out[iu]] * (n_across + 1))
            continue
        vo = front_out[iu]
        vi = front_in[iu]
        row = [vo]
        for ia in range(1, n_across):
            frac = ia / n_across
            z_pill = 0.030 * (math.sin(frac * math.pi) ** 0.55)
            ripple = 0.005 * math.sin(iu * 0.85 + ia * 1.1) * math.sin(frac * math.pi)
            pt = vo.co.lerp(vi.co, frac) + Vector((0.0, 0.0, z_pill + ripple))
            row.append(bm.verts.new(pt))
        row.append(vi)
        cut_rows.append(row)

    for iu in range(n_u):
        for ia in range(n_across):
            c00, c01 = cut_rows[iu][ia], cut_rows[iu][ia + 1]
            c10, c11 = cut_rows[iu + 1][ia], cut_rows[iu + 1][ia + 1]
            verts_c = []
            for v in (c00, c01, c11, c10):
                if v not in verts_c:
                    verts_c.append(v)
            if len(verts_c) >= 3:
                try:
                    bm.faces.new(verts_c).material_index = 0
                except ValueError:
                    pass

    dura_strip_pts = []
    for iu in range(1, n_u):
        u_frac = iu / n_u
        _, pi, nin, _ = lens_surfaces(u_frac, 0.0)
        dura_strip_pts.append(pi + nin * 0.016 + Vector((0.0, 0.0, 0.022)))
    dura_rads = [0.020 * (math.sin(((k + 0.5) / len(dura_strip_pts)) * math.pi) ** 0.42) + 0.007 for k in range(len(dura_strip_pts))]
    add_tube_to_bmesh(bm, dura_strip_pts, dura_rads, ring_steps=10, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    for v in bm.verts:
        v.co -= HEMATOMA_ORIGIN

    mesh = bpy.data.meshes.new("Epidural_Hematoma_Lens")
    bm.to_mesh(mesh)
    bm.free()

    def clot_vcol(co, nrm, mi):
        if mi == 1:
            return (1.0, 0.99, 0.96)
        r = math.hypot(co.x - 0.24, co.y * 0.82)
        core = 1.0 - smoothstep(0.06, 0.56, r)
        swirl = 0.06 * math.sin(co.y * 13.0 + co.x * 10.0)
        red = clamp(lerp(0.76, 1.02, core) + swirl, 0.68, 1.0)
        grn = clamp(lerp(0.56, 0.88, core), 0.50, 1.0)
        blu = clamp(lerp(0.58, 0.86, core), 0.52, 1.0)
        return (red, grn, blu)

    apply_vertex_color_fn(mesh, clot_vcol)

    obj = bpy.data.objects.new("Epidural_Hematoma_Lens", mesh)
    obj.location = HEMATOMA_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_clot)
    obj.data.materials.append(mat_dura_peel)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Brainstem_Herniation_Zone (Segmented Midbrain -> Bulbous Pons -> Tapered Medulla + Clean Exit)
# =============================================================================

def build_brainstem_herniation_zone(mat_stem):
    """
    Anatomically segmented Brainstem seamlessly blending upward into deep cerebrum:
      - Midbrain with bilateral cerebral peduncles flaring smoothly into diencephalon/thalamus
      - Distinct Superior Pontine Sulcus indentation -> plump striated ventral Pons bulge
      - Crisp Pontomedullary Junction waist -> tapered Medulla w/ pyramids & olives
      - Slender Cervical Spinal Cord exiting cleanly through the center of Foramen Magnum bony tunnel!
      - Laminated Cerebellar Hemispheres & Tonsils safely inside posterior fossa (ZERO skull clipping!)
    Origin STRICTLY at BRAINSTEM_ORIGIN = [0, -1.25, 0.0].
    """
    bm = bmesh.new()

    ny = 60
    nt = 36
    y_top = -0.02   # Blends deeply and seamlessly into bilateral thalami/diencephalon (NO dark gap!)
    y_bot = -1.96

    rings = []
    for iy in range(ny + 1):
        frac = iy / ny
        y = lerp(y_top, y_bot, frac)

        # Smooth anatomical sagittal curve (midbrain tucked into deep cerebrum -> gentle ventral pons pillow -> centered cord)
        z_c = (
            -0.02 * smoothstep(-0.40, -0.02, y)            # Top blends seamlessly into diencephalon depth
            + 0.04 * math.exp(-((y + 0.42) / 0.24) ** 2)   # Midbrain axis
            + 0.075 * math.exp(-((y + 0.78) / 0.22) ** 2)  # Gentle rounded ventral Pons arch
            - 0.02 * smoothstep(-1.12, -1.55, y)           # Centers cleanly inside Foramen Magnum!
        )

        # Soft, anatomically organic segment transitions (NO sharp diamond/spinning-top bulge!)
        peduncle_w = smoothstep(-0.56, -0.10, y)                        # Broad cerebral peduncles merging into brain!
        sup_sulcus = math.exp(-((y + 0.56) / 0.075) ** 2)               # Gentle superior pontine sulcus transition
        # Rounded pillow-like Pons (broader vertical span, softer rounded lateral convexity!)
        pons_raw = math.exp(-((y + 0.78) / 0.21) ** 2)
        pons_w = pons_raw ** 0.75
        inf_sulcus = math.exp(-((y + 1.04) / 0.075) ** 2)               # Smooth pontomedullary junction transition
        med_upper = math.exp(-((y + 1.18) / 0.18) ** 2)                 # Smooth upper medulla taper
        med_lower = smoothstep(-1.60, -1.10, y)                         # Graceful downward taper into cervical cord

        # Base spinal cord radius ~0.122 (leaves wide >=0.18 clearance inside Foramen Magnum r=0.35!)
        rx = (
            0.120
            + 0.024 * med_lower
            + 0.058 * med_upper
            + 0.132 * pons_w
            + 0.185 * peduncle_w
            - 0.018 * sup_sulcus
            - 0.016 * inf_sulcus
        )
        rz = (
            0.106
            + 0.018 * med_lower
            + 0.048 * med_upper
            + 0.118 * pons_w
            + 0.110 * peduncle_w
            - 0.014 * sup_sulcus
            - 0.012 * inf_sulcus
        )

        ring = []
        for it in range(nt):
            ang = (it / nt) * math.tau
            ca, sa = math.cos(ang), math.sin(ang)

            # Ventral midline grooves: interpeduncular fossa (midbrain), subtle basilar sulcus (pons), anterior median fissure (medulla)
            front_mid = math.exp(-((ang - 0.5 * math.pi) / 0.24) ** 2)
            groove = -(0.048 * peduncle_w + 0.018 * pons_w + 0.015 * med_upper + 0.008 * (1.0 - pons_w)) * front_mid

            # Bilateral cerebral peduncle rounded columns flaring seamlessly into deep hemispheres
            ped_lobe = 0.036 * peduncle_w * (
                math.exp(-((ang - 0.30 * math.pi) / 0.22) ** 2)
                + math.exp(-((ang - 0.70 * math.pi) / 0.22) ** 2)
            )

            # Paired medullary pyramids & subtle lateral olives
            pyr = 0.018 * med_upper * (
                math.exp(-((ang - 0.38 * math.pi) / 0.15) ** 2)
                + math.exp(-((ang - 0.62 * math.pi) / 0.15) ** 2)
            )
            olive = 0.012 * med_upper * (
                math.exp(-((ang - 0.24 * math.pi) / 0.14) ** 2)
                + math.exp(-((ang - 0.76 * math.pi) / 0.14) ** 2)
            )

            # Gentle rounded ventral pontine bulge + fine transverse pontine fiber texture
            ventral_pons_push = 0.032 * pons_w * max(0.0, sa) ** 1.3
            pontine_rib = 0.005 * pons_w * math.sin(y * 58.0) * max(0.0, sa)

            r_x = rx + ped_lobe + olive + pontine_rib * 0.5
            r_z = rz + groove + ped_lobe * 0.5 + pyr + ventral_pons_push + pontine_rib
            ring.append(bm.verts.new(Vector((r_x * ca, y, z_c + r_z * sa))))
        rings.append(ring)

    for iy in range(ny):
        rA, rB = rings[iy], rings[iy + 1]
        for it in range(nt):
            itn = (it + 1) % nt
            bm.faces.new((rA[it], rB[it], rB[itn], rA[itn])).material_index = 0

    top_c = bm.verts.new(Vector((0.0, y_top + 0.04, -0.02)))
    bot_c = bm.verts.new(Vector((0.0, y_bot - 0.010, -0.02)))
    for it in range(nt):
        itn = (it + 1) % nt
        bm.faces.new((rings[0][it], rings[0][itn], top_c)).material_index = 0
        bm.faces.new((rings[-1][itn], rings[-1][it], bot_c)).material_index = 0

    # Paired Laminated Cerebellar Hemispheres & Cerebellar Tonsils tucked safely inside posterior cranial fossa
    for side in (-1, 1):
        c_bm = bmesh.new()
        bmesh.ops.create_uvsphere(c_bm, u_segments=26, v_segments=18, radius=1.0)
        for v in c_bm.verts:
            ux, uy, uz = v.co.x, v.co.y, v.co.z
            folia = 1.0 + 0.042 * math.sin(uy * 30.0 + uz * 4.0)
            px = side * (0.44 + ux * 0.39 * folia)
            py = -0.88 + uy * 0.27 * folia - 0.04 * max(0.0, -ux * side)
            pz = -0.34 + uz * 0.30 * folia
            v.co = Vector((px, py, pz))
        v_map = {v: bm.verts.new(v.co) for v in c_bm.verts}
        for f in c_bm.faces:
            bm.faces.new([v_map[v] for v in f.verts]).material_index = 0
        c_bm.free()

        t_bm = bmesh.new()
        bmesh.ops.create_icosphere(t_bm, subdivisions=2, radius=1.0)
        for v in t_bm.verts:
            v.co = Vector((
                side * (0.19 + v.co.x * 0.105),
                -1.08 + v.co.y * 0.120,
                -0.18 + v.co.z * 0.105,
            ))
        v_map = {v: bm.verts.new(v.co) for v in t_bm.verts}
        for f in t_bm.faces:
            bm.faces.new([v_map[v] for v in f.verts]).material_index = 0
        t_bm.free()

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    for v in bm.verts:
        v.co -= BRAINSTEM_ORIGIN

    mesh = bpy.data.meshes.new("Brainstem_Herniation_Zone")
    bm.to_mesh(mesh)
    bm.free()

    def stem_vcol(co, nrm, mi):
        wy = co.y + BRAINSTEM_ORIGIN.y
        wz = co.z + BRAINSTEM_ORIGIN.z
        wx = abs(co.x + BRAINSTEM_ORIGIN.x)
        is_cereb = smoothstep(0.22, 0.36, wx) * smoothstep(-0.06, -0.22, wz)
        folia_band = 0.5 + 0.5 * math.sin(wy * 58.0)

        # Subtle shading in superior pontine sulcus, pontomedullary sulcus & ventral midline groove
        sup_shade = 0.075 * math.exp(-((wy + 0.56) / 0.05) ** 2)
        inf_shade = 0.085 * math.exp(-((wy + 1.00) / 0.05) ** 2)
        mid_groove = 0.075 * math.exp(-(wx / 0.042) ** 2) * smoothstep(-0.02, 0.18, wz)
        pons_highlight = 0.045 * math.exp(-((wy + 0.78) / 0.14) ** 2) * smoothstep(0.05, 0.24, wz)

        stem_r = 0.95 + pons_highlight - sup_shade - inf_shade - mid_groove
        stem_g = 0.89 + pons_highlight * 0.8 - sup_shade - inf_shade - mid_groove
        stem_b = 0.86 + pons_highlight * 0.6 - sup_shade - inf_shade - mid_groove

        r = lerp(stem_r, lerp(0.80, 0.94, folia_band), is_cereb)
        g = lerp(stem_g, lerp(0.67, 0.83, folia_band), is_cereb)
        b = lerp(stem_b, lerp(0.64, 0.79, folia_band), is_cereb)
        return (clamp(r, 0.0, 1.0), clamp(g, 0.0, 1.0), clamp(b, 0.0, 1.0))

    apply_vertex_color_fn(mesh, stem_vcol)

    obj = bpy.data.objects.new("Brainstem_Herniation_Zone", mesh)
    obj.location = BRAINSTEM_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_stem)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Builder, Diagnostics, GLB Export & Self-Check Render
# =============================================================================

def build_brain(output_path: str, preview_path: str | None = None, closeup_path: str | None = None):
    clear_scene()

    # -------------------------------------------------------------------------
    # Curated Anatomical Atlas Palette (Matching #F6F5F0 Warm Archival Paper)
    # -------------------------------------------------------------------------
    mat_skull_outer = make_material(
        "Mat_Skull_IvoryOuter",
        hex_rgb("#F1E8D7"),
        roughness=0.42, coat=0.18, coat_roughness=0.24,
        use_vertex_color=True,
    )
    mat_skull_diploe = make_material(
        "Mat_Skull_DiploeCut",
        hex_rgb("#BFA178"),
        roughness=0.68, coat=0.03,
        use_vertex_color=True,
    )
    mat_skull_inner = make_material(
        "Mat_Skull_InnerTable",
        hex_rgb("#EBE1CD"),
        roughness=0.45, coat=0.14,
        use_vertex_color=True,
    )

    mat_dura = make_material(
        "Mat_Dura_Parchment",
        hex_rgb("#F4ECDC"),
        roughness=0.38, coat=0.20, coat_roughness=0.22,
    )

    mat_brain_cortex = make_material(
        "Mat_Brain_BlushCortex",
        hex_rgb("#E3A698"),
        roughness=0.40, coat=0.22, coat_roughness=0.24,
        use_vertex_color=True,
    )
    mat_brain_gray = make_material(
        "Mat_Brain_GrayRibbon",
        hex_rgb("#DA9688"),
        roughness=0.44, coat=0.16,
        use_vertex_color=True,
    )
    mat_brain_white = make_material(
        "Mat_Brain_WhiteMatter",
        hex_rgb("#EBDCD0"),
        roughness=0.42, coat=0.18,
        use_vertex_color=True,
    )

    # Lighter, clearer hydro-film CSF material (less heavy/opaque than before!)
    mat_csf = make_material(
        "Mat_CSF_SkyTeal",
        hex_rgb("#5AA0B6"),
        roughness=0.14, alpha=0.58, coat=0.72, coat_roughness=0.08,
        emission=hex_rgb("#6BB5CA"), emission_strength=0.07,
    )

    mat_artery = make_material(
        "Mat_Artery_Cinnabar",
        hex_rgb("#C93E33"),
        roughness=0.24, coat=0.50, coat_roughness=0.14,
        emission=hex_rgb("#D64B3E"), emission_strength=0.07,
    )

    mat_hematoma = make_material(
        "Mat_Hematoma_CrimsonClot",
        hex_rgb("#B22B28"),
        roughness=0.20, coat=0.68, coat_roughness=0.12,
        emission=hex_rgb("#C43632"), emission_strength=0.07,
        use_vertex_color=True,
    )

    mat_brainstem = make_material(
        "Mat_Brainstem_NeuralIvory",
        hex_rgb("#E1BCAA"),
        roughness=0.39, coat=0.18, coat_roughness=0.24,
        use_vertex_color=True,
    )

    # -------------------------------------------------------------------------
    # Build Exact 7 Named Meshes (Names & Origins 100% Preserved)
    # -------------------------------------------------------------------------
    build_skull_rigid_vault(mat_skull_outer, mat_skull_diploe, mat_skull_inner)
    build_dura_mater_lining(mat_dura)
    build_brain_hemispheres(mat_brain_cortex, mat_brain_gray, mat_brain_white)
    build_csf_ventricles_space(mat_csf)
    build_middle_meningeal_artery(mat_artery)
    build_epidural_hematoma_lens(mat_hematoma, mat_dura)
    build_brainstem_herniation_zone(mat_brainstem)

    # -------------------------------------------------------------------------
    # Diagnostics: Bounding Box, Mesh Table & File Size Check
    # -------------------------------------------------------------------------
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Brain Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Brain BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f}) "
        f"total_tris={total_tris}"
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
    print(f"[NH MNK] Exported Brain GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path or closeup_path:
        render_preview(preview_path, closeup_path)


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


def render_preview(preview_path: str | None, closeup_path: str | None = None):
    """Fast headless Cycles studio preview + problem-area close-up on #F6F5F0 warm paper."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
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
        bg.inputs["Strength"].default_value = 0.72

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    # Balanced gallery lighting with clean directional relief to reveal 3D bas-relief & bone plates
    add_area_light("KeyLight",  ( 4.8,  3.6,  5.2), (0.0, 0.00, 0.0), 340.0, 3.6, "#FFF6EB")
    add_area_light("FillLight", (-5.0, -0.6,  4.8), (0.0, 0.00, 0.0), 145.0, 5.0, "#E4F0F6")
    add_area_light("RimLight",  ( 0.2,  4.6, -5.2), (0.0, 0.00, 0.0), 210.0, 4.2, "#FCE9D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.15

    # 1. Full anatomical overview (slightly angled to inspect depth, sulci, MMA & Foramen Magnum)
    if preview_path:
        cam_obj.matrix_world = look_at_y_up(Vector((0.72, 0.24, 7.25)), Vector((0.0, -0.02, -0.05)))
        os.makedirs(os.path.dirname(preview_path), exist_ok=True)
        scene.render.filepath = preview_path
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Brain Overview -> {preview_path}")

    # 2. Close-up inspecting ventricles, white-matter bas-relief, MMA root/branches & Foramen Magnum exit
    # Render a clean left-oblique close-up so MMA tree branches & Foramen Magnum are clearly visible!
    if closeup_path:
        cam_obj.matrix_world = look_at_y_up(Vector((0.65, -0.25, 4.60)), Vector((-0.25, -0.15, 0.12)))
        os.makedirs(os.path.dirname(closeup_path), exist_ok=True)
        scene.render.filepath = closeup_path
        bpy.ops.render.render(write_still=True)
        print(f"[NH MNK] Rendered Brain Close-Up -> {closeup_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "brain.glb")
    )
    preview = None
    closeup = None
    if "--" in argv:
        extra = argv[argv.index("--") + 1:]
        i = 0
        while i < len(extra):
            if extra[i] == "--preview" and i + 1 < len(extra):
                preview = extra[i + 1]
                i += 2
            elif extra[i] == "--closeup" and i + 1 < len(extra):
                closeup = extra[i + 1]
                i += 2
            else:
                out = extra[i]
                i += 1
    build_brain(out, preview_path=preview, closeup_path=closeup)
