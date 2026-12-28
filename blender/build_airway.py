"""
NH MNK - Procedural 3D Upper Airway, Epiglottis, Lungs & Heimlich Diaphragm Cutaway (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas mid-sagittal front-cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Mid-Sagittal Cutaway View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - +Y = Superior (Up): Oral/oropharynx cavity, tongue base, soft palate arch, epiglottis hinge
  - -Y = Inferior (Down): Tracheobronchial tree, sculpted thoracic lung bellows, arched diaphragm dome
  - -X = Anterior (Viewer's LEFT): Mandible/hyoid front, thyroid cartilage, C-ringed TRACHEA, anterior chest
  - +X = Posterior (Viewer's RIGHT): Pharyngeal wall, muscular ESOPHAGUS, ivory cervical/thoracic spine
  - +Z = Cutaway Window (Facing Camera): Crisp beveled sagittal cross-section exposing lumen & folds

Exact 8 Named Meshes (and exact pivot origins for Three.js animation):
  1. Pharynx_Spine_Frame      (origin [ 0.00,  0.00, 0.00]) - Sculpted tongue, smooth palate arch, pharynx & clean ivory spine
  2. Trachea_Cartilage_Wall   (origin [ 0.00,  0.00, 0.00]) - Anterior larynx, vocal folds, thyroid/cricoid & 8 C-shaped hyaline rings
  3. Esophagus_Tube           (origin [ 0.00,  0.00, 0.00]) - Posterior muscular esophagus cutaway w/ longitudinal mucosal rugae
  4. Epiglottis_Flap          (origin [-0.26,  0.66, 0.02]) - Sculpted leaf-shaped elastic cartilage flap hinged at root (rot.z: 0 -> -1.12 rad)
  5. Food_Bolus_Object        (origin [-0.14,  0.34, 0.04]) - Organic chewed bolus/foreign body (repositioned by Three.js along paths)
  6. Lung_Bellows_Chamber     (origin [-0.12, -0.78, 0.00]) - Conical cutaway spongy lung bellows + smooth bronchi (scales Y under thrust)
  7. Diaphragm_Dome           (origin [-0.12, -1.62, 0.00]) - Arched musculo-tendinous diaphragm dome (lifts +Y on abdominal thrust)
  8. Abdominal_Thrust_Cue     (origin [-0.66, -1.84, 0.08]) - Refined epigastric force-anchor ring (pulses on Heimlich)

Three.js Reference Anchors (World Space):
  - epiglottis : [-0.26,  0.94, 0.22]
  - trachea    : [-0.46, -0.02, 0.22]
  - esophagus  : [ 0.56,  0.14, 0.22]
  - glottis    : [-0.14,  0.36, 0.24]
  - lungBellows: [-0.62, -1.16, 0.26]
  - diaphragm  : [ 0.26, -1.64, 0.24]

5-Step Camera Presets:
  - Step 01 (Epiglottis Crossroads): pos=[0.08, 0.66, 5.45], target=[-0.02, 0.62, 0.04]
  - Step 02 (Choking & Water Trap) : pos=[-0.10, 0.30, 4.65], target=[-0.10, 0.24, 0.04]
  - Step 03 (Cough vs Silent)      : pos=[0.16, -0.06, 5.85], target=[-0.04, -0.08, 0.04]
  - Step 04 (Heimlich Air-Cannon)  : pos=[0.12, -0.82, 6.20], target=[-0.08, -0.84, 0.04]
  - Step 05 (Full Overview)        : pos=[0.16, -0.14, 7.85], target=[-0.02, -0.16, 0.0]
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


def add_beveled_half_tube(
    bm: bmesh.types.BMesh,
    centerline: list[Vector],
    rx_in: list[float],
    rz_in: list[float],
    wall_thick: list[float],
    z_cut_off: float = 0.0,
    arc_steps: int = 24,
    mat_outer: int = 0,
    mat_inner: int = 1,
    mat_rim: int = 2,
    ridge_fn=None,
    inner_rugae_amp: float = 0.0,
    inner_rugae_freq: float = 10.0,
    cap_ends: bool = True,
):
    """
    Build a watertight, thick-walled, round-beveled half-tube cutaway open toward +Z.
    Uses continuous XY tangent-perpendicular framing without sign-flips.
    """
    n = len(centerline)
    normals_x = []
    for i in range(n):
        if i == 0:
            t = centerline[1] - centerline[0]
        elif i == n - 1:
            t = centerline[-1] - centerline[-2]
        else:
            t = centerline[i + 1] - centerline[i - 1]
        t_xy = Vector((t.x, t.y, 0.0))
        if t_xy.length < 1e-6:
            t_xy = Vector((0.0, -1.0, 0.0))
        t_xy.normalize()
        # Consistent 90-deg CCW rotation of downward tangent (0,-1) -> (+1, 0)
        nx = Vector((-t_xy.y, t_xy.x, 0.0))
        if normals_x and nx.dot(normals_x[-1]) < 0.0:
            nx = -nx
        normals_x.append(nx)

    n_out = arc_steps + 1
    total = 2 * n_out + 4

    seg_mats = []
    for j in range(total):
        if j < arc_steps:
            seg_mats.append(mat_outer)
        elif j < arc_steps + 3:
            seg_mats.append(mat_rim)
        elif j < n_out + 2 + arc_steps:
            seg_mats.append(mat_inner)
        else:
            seg_mats.append(mat_rim)

    rings = []
    for i in range(n):
        c = centerline[i]
        nx = normals_x[i]
        rxi = rx_in[i]
        rzi = rz_in[i]
        wt = wall_thick[i]
        rxo = rxi + wt
        rzo = rzi + wt
        frac = i / max(1, n - 1)

        ring = []
        for k in range(n_out):
            th = lerp(-0.5 * math.pi, 0.5 * math.pi, k / arc_steps)
            extra = ridge_fn(frac, th) if ridge_fn else 0.0
            px = (rxo + extra) * math.sin(th)
            pz = -(rzo + extra) * math.cos(th) + z_cut_off
            ring.append(bm.verts.new(c + nx * px + Vector((0.0, 0.0, pz))))

        extra_r = ridge_fn(frac, 0.5 * math.pi) if ridge_fn else 0.0
        bev = min(0.024, wt * 0.36)
        p_out_r = c + nx * (rxo + extra_r) + Vector((0.0, 0.0, z_cut_off))
        p_in_r = c + nx * rxi + Vector((0.0, 0.0, z_cut_off))
        ring.append(bm.verts.new(p_out_r.lerp(p_in_r, 0.30) + Vector((0.0, 0.0, bev))))
        ring.append(bm.verts.new(p_out_r.lerp(p_in_r, 0.72) + Vector((0.0, 0.0, bev))))

        for k in range(arc_steps, -1, -1):
            th = lerp(-0.5 * math.pi, 0.5 * math.pi, k / arc_steps)
            rugae = inner_rugae_amp * math.sin(th * inner_rugae_freq) * math.cos(th)
            px = (rxi - rugae) * math.sin(th)
            pz = -(rzi - rugae) * math.cos(th) + z_cut_off
            ring.append(bm.verts.new(c + nx * px + Vector((0.0, 0.0, pz))))

        extra_l = ridge_fn(frac, -0.5 * math.pi) if ridge_fn else 0.0
        p_in_l = c + nx * (-rxi) + Vector((0.0, 0.0, z_cut_off))
        p_out_l = c + nx * (-(rxo + extra_l)) + Vector((0.0, 0.0, z_cut_off))
        ring.append(bm.verts.new(p_in_l.lerp(p_out_l, 0.28) + Vector((0.0, 0.0, bev))))
        ring.append(bm.verts.new(p_in_l.lerp(p_out_l, 0.70) + Vector((0.0, 0.0, bev))))

        rings.append(ring)

    for i in range(n - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(total):
            jn = (j + 1) % total
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = seg_mats[j]

    if cap_ends:
        for end_idx, flip in ((0, True), (-1, False)):
            r = rings[end_idx]
            in_off = n_out + 2
            for k in range(arc_steps):
                o0 = r[k]
                o1 = r[k + 1]
                i0 = r[in_off + (arc_steps - k)]
                i1 = r[in_off + (arc_steps - k - 1)]
                verts_f = (o0, i0, i1, o1) if flip else (o0, o1, i1, i0)
                bm.faces.new(verts_f).material_index = mat_rim
            r_cap = [r[arc_steps], r[arc_steps + 1], r[arc_steps + 2], r[in_off]]
            l_cap = [r[in_off + arc_steps], r[total - 2], r[total - 1], r[0]]
            if flip:
                r_cap.reverse()
                l_cap.reverse()
            bm.faces.new(r_cap).material_index = mat_rim
            bm.faces.new(l_cap).material_index = mat_rim


def add_sculpted_ellipsoid_cutaway(
    bm: bmesh.types.BMesh,
    center: Vector,
    radii: Vector,
    z_cut_plane: float,
    u_steps: int = 36,
    v_steps: int = 24,
    mat_outer: int = 0,
    mat_cut: int = 1,
    disp_fn=None,
):
    """Build a smooth solid rounded body sliced cleanly at z = z_cut_plane (beveled flat cut facing +Z)."""
    rings = []
    for iv in range(1, v_steps):
        phi = lerp(-0.5 * math.pi, 0.5 * math.pi, iv / v_steps)
        cp, sp = math.cos(phi), math.sin(phi)
        ring = []
        for iu in range(u_steps):
            th = (iu / u_steps) * math.tau
            dx = cp * math.cos(th)
            dy = sp
            dz = cp * math.sin(th)
            p = Vector((
                center.x + dx * radii.x,
                center.y + dy * radii.y,
                center.z + dz * radii.z,
            ))
            if disp_fn:
                p = disp_fn(p, Vector((dx, dy, dz)))
            if p.z > z_cut_plane:
                excess = p.z - z_cut_plane
                p.z = z_cut_plane + 0.015 * math.tanh(excess * 5.0)
            ring.append(bm.verts.new(p))
        rings.append(ring)

    p_bot = Vector((center.x, center.y - radii.y, center.z))
    p_top = Vector((center.x, center.y + radii.y, center.z))
    if disp_fn:
        p_bot = disp_fn(p_bot, Vector((0, -1, 0)))
        p_top = disp_fn(p_top, Vector((0, 1, 0)))
    v_bot = bm.verts.new(p_bot)
    v_top = bm.verts.new(p_top)

    def face_mat(vs):
        avg_z = sum(v.co.z for v in vs) / len(vs)
        return mat_cut if avg_z >= z_cut_plane - 0.012 else mat_outer

    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        vs_b = (v_bot, rings[0][iun], rings[0][iu])
        bm.faces.new(vs_b).material_index = face_mat(vs_b)
        vs_t = (v_top, rings[-1][iu], rings[-1][iun])
        bm.faces.new(vs_t).material_index = face_mat(vs_t)

    for iv in range(len(rings) - 1):
        rA, rB = rings[iv], rings[iv + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            vs = (rA[iu], rA[iun], rB[iun], rB[iu])
            bm.faces.new(vs).material_index = face_mat(vs)


def add_rounded_box(
    bm: bmesh.types.BMesh,
    center: Vector,
    half_ext: Vector,
    mat_idx: int = 0,
    tilt_z: float = 0.0,
    segments: int = 3,
):
    """Create a smoothly beveled rounded box WITHOUT ever touching existing faces' materials!"""
    existing_faces = set(bm.faces)
    res = bmesh.ops.create_cube(bm, size=2.0)
    verts = res["verts"]
    rot = Matrix.Rotation(tilt_z, 3, "Z")
    for v in verts:
        p = Vector((v.co.x * half_ext.x, v.co.y * half_ext.y, v.co.z * half_ext.z))
        v.co = center + (rot @ p)
    edges = list({e for v in verts for e in v.link_edges})
    bevel_w = min(half_ext.x, half_ext.y, half_ext.z) * 0.36
    bmesh.ops.bevel(
        bm,
        geom=edges,
        offset=bevel_w,
        segments=segments,
        profile=0.55,
        affect="EDGES",
        clamp_overlap=True,
    )
    for f in bm.faces:
        if f not in existing_faces:
            f.material_index = mat_idx


def add_smooth_ribbon_arch(
    bm: bmesh.types.BMesh,
    ctrl_pts: list,
    thickness: list[float],
    z_back: float,
    z_front: float,
    n_steps: int = 28,
    mat_idx: int = 0,
):
    """
    Build a smooth, zero-twist, rounded-profile anatomical arch (like the hard/soft palate & uvula)
    along a 2D XY spline, extruded smoothly across [z_back, z_front] with rounded Z edges.
    """
    pts = [catmull_rom_sample(ctrl_pts, i / (n_steps - 1)) for i in range(n_steps)]
    rads = [lerp(thickness[0], thickness[-1], i / (n_steps - 1)) for i in range(n_steps)]
    z_mid = 0.5 * (z_back + z_front)
    z_half = 0.5 * (z_front - z_back)

    # Rounded stadium cross-section in (perp_xy, z)
    prof_steps = 16
    rings = []
    for i, c in enumerate(pts):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n_steps - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        t_xy = Vector((t.x, t.y, 0.0)).normalized()
        n_xy = Vector((-t_xy.y, t_xy.x, 0.0))
        r = rads[i]
        # Taper end cleanly into rounded uvula tip
        end_taper = 1.0 - 0.35 * smoothstep(0.82, 1.0, i / (n_steps - 1))
        zh = z_half * (1.0 - 0.30 * smoothstep(0.78, 1.0, i / (n_steps - 1)))
        ring = []
        for k in range(prof_steps):
            a = (k / prof_steps) * math.tau
            ca, sa = math.cos(a), math.sin(a)
            # Superellipse for crisp flat cutaway front & rounded back
            lz = math.copysign(abs(sa) ** 0.65, sa) * zh
            ln = ca * r * end_taper
            ring.append(bm.verts.new(Vector((c.x + n_xy.x * ln, c.y + n_xy.y * ln, z_mid + lz))))
        rings.append(ring)

    for i in range(n_steps - 1):
        rA, rB = rings[i], rings[i + 1]
        for k in range(prof_steps):
            kn = (k + 1) % prof_steps
            bm.faces.new((rA[k], rA[kn], rB[kn], rB[k])).material_index = mat_idx

    bm.faces.new(rings[0][::-1]).material_index = mat_idx
    bm.faces.new(rings[-1]).material_index = mat_idx


# =============================================================================
# 1. Pharynx_Spine_Frame (Tongue, Smooth Palate Arch, Pharyngeal Wall & Spine)
# =============================================================================

def build_pharynx_spine_frame(mat_mucosa, mat_muscle_cut, mat_bone, mat_disc, mat_palate):
    bm = bmesh.new()

    # A. Oropharynx & Hypopharynx posterior/lateral semi-cylindrical cavity shell (cleanly clear of spine!)
    pharynx_ctrl = [
        (0.08,  1.66, -0.02),
        (0.14,  1.38, -0.02),
        (0.16,  1.10, -0.02),
        (0.14,  0.84, -0.02),
        (0.12,  0.60, -0.02),
    ]
    n_ph = 24
    ph_pts = [catmull_rom_sample(pharynx_ctrl, i / (n_ph - 1)) for i in range(n_ph)]
    ph_rx = [lerp(0.42, 0.36, i / (n_ph - 1)) for i in range(n_ph)]
    ph_rz = [lerp(0.38, 0.34, i / (n_ph - 1)) for i in range(n_ph)]
    ph_wt = [0.090 for _ in range(n_ph)]
    add_beveled_half_tube(
        bm, ph_pts, ph_rx, ph_rz, ph_wt,
        z_cut_off=0.05, arc_steps=26,
        mat_outer=1, mat_inner=0, mat_rim=1,
        inner_rugae_amp=0.010, inner_rugae_freq=8.0,
    )

    # B. Sculpted Tongue Body & Base (anterior-superior -X, +Y) with beveled sagittal face
    def tongue_disp(p: Vector, d: Vector) -> Vector:
        q = p.copy()
        if d.x < 0:
            q.y += 0.055 * math.sin((d.x + 1.0) * math.pi)
        if q.z > 0.0:
            q.y += 0.014 * math.sin(q.x * 16.0)
        return q

    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((-0.78, 1.18, -0.04)),
        radii=Vector((0.50, 0.33, 0.33)),
        z_cut_plane=0.09,
        u_steps=38,
        v_steps=24,
        mat_outer=0,
        mat_cut=1,
        disp_fn=tongue_disp,
    )

    # Tongue Root / Hyoid base muscle bridge
    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((-0.56, 0.86, -0.05)),
        radii=Vector((0.25, 0.21, 0.27)),
        z_cut_plane=0.08,
        u_steps=28,
        v_steps=18,
        mat_outer=0,
        mat_cut=1,
    )

    # C. Smooth Hard/Soft Palate Arch & Uvula (zero twist, smooth rounded arch!)
    palate_ctrl = [
        (-1.22,  1.62, 0.0),
        (-0.84,  1.70, 0.0),
        (-0.46,  1.65, 0.0),
        (-0.18,  1.48, 0.0),
        (-0.08,  1.28, 0.0),  # Uvula tip hanging gently over oropharynx
    ]
    add_smooth_ribbon_arch(
        bm,
        palate_ctrl,
        thickness=[0.092, 0.056],
        z_back=-0.22,
        z_front=0.08,
        n_steps=30,
        mat_idx=4,
    )

    # D. Anterior Hyoid Bone Cross-Section (pearl-ivory oval anterior to epiglottis root)
    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((-0.46, 0.64, -0.02)),
        radii=Vector((0.082, 0.054, 0.15)),
        z_cut_plane=0.10,
        u_steps=20,
        v_steps=14,
        mat_outer=2,
        mat_cut=2,
    )

    # E. Cervical & Upper Thoracic Vertebral Column (cleanly spaced posterior +X, zero material bleed!)
    spine_ctrl = [
        (0.86,  1.56, -0.06),
        (0.84,  0.96, -0.06),
        (0.88,  0.28, -0.06),
        (0.95, -0.45, -0.06),
        (1.00, -1.22, -0.06),
        (0.98, -1.78, -0.06),
    ]
    n_vert = 9
    for iv in range(n_vert):
        t = iv / (n_vert - 1)
        pos = catmull_rom_sample(spine_ctrl, t)
        pos_next = catmull_rom_sample(spine_ctrl, min(1.0, t + 0.05))
        tangent = pos_next - pos
        tilt = math.atan2(tangent.x, -tangent.y) * 0.45
        # Ivory Vertebral Body (mat_idx=2)
        add_rounded_box(
            bm,
            center=pos,
            half_ext=Vector((0.150, 0.132, 0.165)),
            mat_idx=2,
            tilt_z=tilt,
            segments=3,
        )
        # Posterior Spinous Process (mat_idx=2)
        add_rounded_box(
            bm,
            center=pos + Vector((0.21, -0.05, -0.03)),
            half_ext=Vector((0.105, 0.048, 0.080)),
            mat_idx=2,
            tilt_z=tilt - 0.35,
            segments=2,
        )
        # Intervertebral Fibrocartilage Disc (mat_idx=3)
        if iv < n_vert - 1:
            t_mid = (iv + 0.5) / (n_vert - 1)
            dpos = catmull_rom_sample(spine_ctrl, t_mid)
            add_rounded_box(
                bm,
                center=dpos,
                half_ext=Vector((0.142, 0.040, 0.156)),
                mat_idx=3,
                tilt_z=tilt,
                segments=2,
            )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Pharynx_Spine_Frame")
    bm.to_mesh(mesh)
    bm.free()

    def frame_vcol(co, nrm, mi):
        if mi == 2:
            w = 0.94 + 0.04 * math.sin(co.y * 24.0 + co.x * 19.0)
            return (w, w * 0.98, w * 0.94)
        elif mi == 1:
            striation = 0.05 * math.sin(co.x * 18.0 + co.y * 26.0)
            return (clamp(0.95 + striation, 0.82, 1.0), clamp(0.88 + striation, 0.74, 1.0), clamp(0.86 + striation, 0.72, 1.0))
        else:
            depth = smoothstep(-0.45, 0.12, co.z)
            v = lerp(0.84, 1.0, depth)
            return (v, v * 0.96, v * 0.95)

    apply_vertex_color_fn(mesh, frame_vcol)

    obj = bpy.data.objects.new("Pharynx_Spine_Frame", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_mucosa)
    obj.data.materials.append(mat_muscle_cut)
    obj.data.materials.append(mat_bone)
    obj.data.materials.append(mat_disc)
    obj.data.materials.append(mat_palate)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 2. Trachea_Cartilage_Wall (Anterior Larynx, Vocal Folds & C-Shaped Rings)
# =============================================================================

def build_trachea_cartilage_wall(mat_cartilage, mat_trachea_mucosa, mat_cut_wall, mat_vocal_fold):
    bm = bmesh.new()

    trach_ctrl = [
        (-0.14,  0.64, -0.02),
        (-0.15,  0.34, -0.02),
        (-0.16,  0.10, -0.02),
        (-0.15, -0.22, -0.02),
        (-0.13, -0.56, -0.02),
        (-0.12, -0.84, -0.02),
    ]
    n_tr = 56
    pts = [catmull_rom_sample(trach_ctrl, i / (n_tr - 1)) for i in range(n_tr)]

    rx_in, rz_in, wt = [], [], []
    for i in range(n_tr):
        f = i / (n_tr - 1)
        glottis_pinch = 0.042 * math.exp(-((f - 0.21) / 0.08) ** 2)
        inlet_flare = 0.045 * math.exp(-(f / 0.12) ** 2)
        r_base = 0.215 + inlet_flare - glottis_pinch
        rx_in.append(r_base)
        rz_in.append(r_base * 0.96)
        wt.append(0.068)

    def cartilage_ridge(frac: float, theta: float) -> float:
        ant_mask = smoothstep(0.15, -0.75, math.sin(theta))
        thyroid = 0.055 * math.exp(-((frac - 0.18) / 0.075) ** 2) * ant_mask
        cricoid = 0.036 * math.exp(-((frac - 0.31) / 0.032) ** 2)
        ring_mask = smoothstep(0.35, 0.40, frac) * (1.0 - smoothstep(0.95, 1.0, frac))
        c_arc = smoothstep(0.45, -0.35, math.sin(theta))
        wave = max(0.0, math.sin((frac - 0.37) / 0.60 * 8.0 * math.tau)) ** 1.4
        rings = 0.032 * wave * ring_mask * c_arc
        return thyroid + cricoid + rings

    add_beveled_half_tube(
        bm, pts, rx_in, rz_in, wt,
        z_cut_off=0.06, arc_steps=32,
        mat_outer=0, mat_inner=1, mat_rim=2,
        ridge_fn=cartilage_ridge,
        inner_rugae_amp=0.008, inner_rugae_freq=14.0,
    )

    # 8 Distinct C-ring hyaline cartilage cross-section ovals along anterior wall (-X)
    for ir in range(8):
        f_ring = lerp(0.40, 0.93, ir / 7.0)
        c = catmull_rom_sample(trach_ctrl, f_ring)
        add_sculpted_ellipsoid_cutaway(
            bm,
            center=Vector((c.x - 0.255, c.y, 0.045)),
            radii=Vector((0.042, 0.034, 0.052)),
            z_cut_plane=0.095,
            u_steps=16,
            v_steps=12,
            mat_outer=0,
            mat_cut=0,
        )

    # Anterior Thyroid Cartilage Shield Cutaway ("Adam's apple" landmark)
    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((-0.44, 0.38, 0.03)),
        radii=Vector((0.065, 0.145, 0.09)),
        z_cut_plane=0.105,
        u_steps=20,
        v_steps=16,
        mat_outer=0,
        mat_cut=0,
    )

    # Cricoid Signet Cartilage Landmarks
    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((-0.41, 0.16, 0.03)),
        radii=Vector((0.048, 0.048, 0.075)),
        z_cut_plane=0.10,
        u_steps=16,
        v_steps=12,
        mat_outer=0,
        mat_cut=0,
    )
    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((0.10, 0.19, 0.03)),
        radii=Vector((0.052, 0.095, 0.075)),
        z_cut_plane=0.10,
        u_steps=16,
        v_steps=12,
        mat_outer=0,
        mat_cut=0,
    )

    # True Vocal Fold Shelf (Pearl-Ivory ligamental ridge inside glottis)
    vf_ctrl = [
        (-0.34, 0.35, -0.04),
        (-0.22, 0.34, -0.14),
        (-0.08, 0.34, -0.14),
        ( 0.04, 0.35, -0.04),
    ]
    n_vf = 16
    vf_pts = [catmull_rom_sample(vf_ctrl, i / (n_vf - 1)) for i in range(n_vf)]
    vf_rings = []
    for i, c in enumerate(vf_pts):
        f = i / (n_vf - 1)
        bulge = math.sin(f * math.pi)
        ry = 0.036 * (0.55 + 0.45 * bulge)
        rz = 0.045 * (0.55 + 0.45 * bulge)
        ring = []
        for k in range(14):
            a = (k / 14.0) * math.tau
            ring.append(bm.verts.new(c + Vector((0.0, math.sin(a) * ry, math.cos(a) * rz))))
        vf_rings.append(ring)
    for i in range(n_vf - 1):
        rA, rB = vf_rings[i], vf_rings[i + 1]
        for k in range(14):
            kn = (k + 1) % 14
            bm.faces.new((rA[k], rA[kn], rB[kn], rB[k])).material_index = 3
    bm.faces.new(vf_rings[0][::-1]).material_index = 3
    bm.faces.new(vf_rings[-1]).material_index = 3

    # Ventricular (False) Fold mucosal ridge above true vocal fold
    ff_ctrl = [
        (-0.33, 0.45, -0.05),
        (-0.15, 0.44, -0.15),
        ( 0.03, 0.45, -0.05),
    ]
    n_ff = 12
    ff_pts = [catmull_rom_sample(ff_ctrl, i / (n_ff - 1)) for i in range(n_ff)]
    ff_rings = []
    for i, c in enumerate(ff_pts):
        ring = []
        for k in range(12):
            a = (k / 12.0) * math.tau
            ring.append(bm.verts.new(c + Vector((0.0, math.sin(a) * 0.028, math.cos(a) * 0.032))))
        ff_rings.append(ring)
    for i in range(n_ff - 1):
        rA, rB = ff_rings[i], ff_rings[i + 1]
        for k in range(12):
            kn = (k + 1) % 12
            bm.faces.new((rA[k], rA[kn], rB[kn], rB[k])).material_index = 1
    bm.faces.new(ff_rings[0][::-1]).material_index = 1
    bm.faces.new(ff_rings[-1]).material_index = 1

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Trachea_Cartilage_Wall")
    bm.to_mesh(mesh)
    bm.free()

    def trachea_vcol(co, nrm, mi):
        if mi == 0:
            band = 0.05 * math.sin(co.y * 28.0)
            return (clamp(0.92 + band, 0.80, 1.0), clamp(0.96 + band, 0.85, 1.0), clamp(0.99, 0.90, 1.0))
        elif mi == 1:
            depth = smoothstep(-0.32, 0.08, co.z)
            v = lerp(0.80, 1.0, depth)
            return (v, v * 0.92, v * 0.91)
        elif mi == 3:
            return (1.0, 0.98, 0.95)
        else:
            return (0.95, 0.90, 0.88)

    apply_vertex_color_fn(mesh, trachea_vcol)

    obj = bpy.data.objects.new("Trachea_Cartilage_Wall", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cartilage)
    obj.data.materials.append(mat_trachea_mucosa)
    obj.data.materials.append(mat_cut_wall)
    obj.data.materials.append(mat_vocal_fold)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Esophagus_Tube (Posterior Soft Muscular Food Tube — Clean Clearance!)
# =============================================================================

def build_esophagus_tube(mat_eso_outer, mat_eso_mucosa, mat_eso_rim):
    bm = bmesh.new()

    # Tucked cleanly between Trachea/Lungs (-X) and Spine (+X) with zero intersection!
    eso_ctrl = [
        (0.28,  0.74, -0.02),
        (0.38,  0.40, -0.02),
        (0.44,  0.02, -0.02),
        (0.49, -0.44, -0.02),
        (0.55, -0.96, -0.02),
        (0.58, -1.48, -0.02),
        (0.54, -1.86, -0.02),
    ]
    n_es = 40
    pts = [catmull_rom_sample(eso_ctrl, i / (n_es - 1)) for i in range(n_es)]
    rx_in = [0.122 + 0.012 * math.sin(i / (n_es - 1) * math.tau * 2.0) for i in range(n_es)]
    rz_in = [0.130 for _ in range(n_es)]
    wt = [0.054 for _ in range(n_es)]

    add_beveled_half_tube(
        bm, pts, rx_in, rz_in, wt,
        z_cut_off=0.05, arc_steps=24,
        mat_outer=0, mat_inner=1, mat_rim=2,
        inner_rugae_amp=0.013, inner_rugae_freq=10.0,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Esophagus_Tube")
    bm.to_mesh(mesh)
    bm.free()

    def eso_vcol(co, nrm, mi):
        if mi == 1:
            depth = smoothstep(-0.22, 0.06, co.z)
            v = lerp(0.82, 1.0, depth)
            return (v, v * 0.90, v * 0.92)
        return (0.95, 0.90, 0.91)

    apply_vertex_color_fn(mesh, eso_vcol)

    obj = bpy.data.objects.new("Esophagus_Tube", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_eso_outer)
    obj.data.materials.append(mat_eso_mucosa)
    obj.data.materials.append(mat_eso_rim)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Epiglottis_Flap (Prominent Sculpted Golden Elastic Cartilage Valve!)
# =============================================================================

EPIGLOTTIS_ORIGIN = Vector((-0.26, 0.66, 0.02))


def build_epiglottis_flap(mat_epiglottis):
    """
    Leaf-shaped elastic cartilage epiglottis built in LOCAL coordinates around its petiole hinge (0,0,0).
    Bold, unmistakable anatomical profile visible clearly from front cutaway & 35-deg angle.
    rot.z = 0 (open breathing) -> rot.z = -1.12 rad (folded down-back sealing laryngeal inlet!).
    """
    bm = bmesh.new()
    u_steps = 28
    v_steps = 18

    rings = []
    for iu in range(u_steps + 1):
        u = iu / u_steps
        # Graceful curved leaf rising upward and slightly posteriorly
        cx = 0.06 * u + 0.09 * (u ** 2.0)
        cy = 0.50 * u
        cz = -0.015 * math.sin(u * math.pi)
        width_z = 0.055 + 0.145 * math.sin(clamp(u, 0.03, 0.98) ** 0.70 * math.pi)
        thick_x = 0.056 * (1.0 - 0.28 * u) * (0.48 + 0.52 * math.sin(clamp(u, 0.05, 0.97) * math.pi))

        tx = 0.06 + 0.18 * u
        ty = 0.50
        t_len = math.hypot(tx, ty)
        nx_x, nx_y = ty / t_len, -tx / t_len

        ring = []
        for iv in range(v_steps):
            ang = (iv / v_steps) * math.tau
            lz = math.sin(ang) * width_z
            lx = math.cos(ang) * thick_x + 0.022 * (math.sin(ang) ** 2) * math.sin(u * math.pi)
            p = Vector((cx + nx_x * lx, cy + nx_y * lx, cz + lz))
            if p.z > 0.095:
                p.z = 0.095
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for iu in range(u_steps):
        rA, rB = rings[iu], rings[iu + 1]
        for iv in range(v_steps):
            ivn = (iv + 1) % v_steps
            bm.faces.new((rA[iv], rA[ivn], rB[ivn], rB[iv])).material_index = 0

    bm.faces.new(rings[0][::-1]).material_index = 0
    bm.faces.new(rings[-1]).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Epiglottis_Flap")
    bm.to_mesh(mesh)
    bm.free()

    def epi_vcol(co, nrm, mi):
        tip_t = smoothstep(0.0, 0.48, co.y)
        r = lerp(0.94, 1.00, tip_t)
        g = lerp(0.84, 0.96, tip_t)
        b = lerp(0.62, 0.80, tip_t)
        return (r, g, b)

    apply_vertex_color_fn(mesh, epi_vcol)

    obj = bpy.data.objects.new("Epiglottis_Flap", mesh)
    obj.location = EPIGLOTTIS_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_epiglottis)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Food_Bolus_Object (Sculpted Organic Food Bolus / Foreign Body)
# =============================================================================

BOLUS_ORIGIN = Vector((-0.14, 0.34, 0.04))


def build_food_bolus(mat_bolus):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.142)
    for v in bm.verts:
        p = v.co
        n1 = 0.14 * math.sin(p.x * 26.0 + p.y * 19.0) * math.cos(p.z * 22.0)
        n2 = 0.08 * math.cos(p.y * 34.0 - p.z * 29.0)
        scale = 1.0 + n1 + n2
        v.co = Vector((p.x * 1.08 * scale, p.y * 0.94 * scale, p.z * 0.86 * scale))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Food_Bolus_Object")
    bm.to_mesh(mesh)
    bm.free()

    def bolus_vcol(co, nrm, mi):
        m = 0.5 + 0.5 * math.sin(co.x * 38.0 + co.y * 32.0) * math.cos(co.z * 36.0)
        return (lerp(0.84, 1.0, m), lerp(0.74, 0.94, m), lerp(0.58, 0.82, m))

    apply_vertex_color_fn(mesh, bolus_vcol)

    obj = bpy.data.objects.new("Food_Bolus_Object", mesh)
    obj.location = BOLUS_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_bolus)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Lung_Bellows_Chamber (Conical Cutaway Lung Bellows + Refined Bronchi Tree)
# =============================================================================

LUNG_ORIGIN = Vector((-0.12, -0.78, 0.0))


def build_lung_bellows_chamber(mat_pleura, mat_spongy_cut, mat_bronchi):
    """
    Authentic conical cutaway thoracic lung dome anchored at carina (-0.12, -0.78, 0.0).
    Clear of posterior esophagus (+X <= +0.34 in world space -> local x <= +0.46)!
    Extends down to local y = -0.82 (world y = -1.60), resting cleanly above Diaphragm_Dome.
    """
    bm = bmesh.new()

    def conical_lung_disp(p: Vector, d: Vector) -> Vector:
        q = p.copy()
        # Conical thoracic lung taper: narrower apex near carina (y ~ 0), wider concave base near diaphragm (y ~ -0.80)
        v_frac = clamp((0.08 - q.y) / 0.92, 0.0, 1.0)
        flare = lerp(0.68, 1.18, smoothstep(0.0, 0.88, v_frac))
        q.x = -0.14 + (q.x + 0.14) * flare
        # Keep posterior (+X) edge strictly inside local x <= 0.41 so zero overlap with Esophagus!
        if q.x > 0.36:
            q.x = 0.36 + 0.05 * math.tanh((q.x - 0.36) * 6.0)
        # Concave diaphragmatic dome imprint on the lung base
        if q.y < -0.64:
            arch = 0.13 * max(0.0, 1.0 - ((q.x + 0.14) / 0.65) ** 2)
            target_y = -0.80 + arch
            q.y = lerp(q.y, target_y, smoothstep(-0.64, -0.86, q.y))
        # Delicate spongy alveolar cut micro-relief
        if q.z > 0.01:
            q.z += 0.010 * math.sin(q.x * 34.0) * math.cos(q.y * 34.0)
        return q

    add_sculpted_ellipsoid_cutaway(
        bm,
        center=Vector((-0.14, -0.40, -0.14)),
        radii=Vector((0.52, 0.45, 0.34)),
        z_cut_plane=0.04,
        u_steps=48,
        v_steps=30,
        mat_outer=0,
        mat_cut=1,
        disp_fn=conical_lung_disp,
    )

    # Graceful tapered bronchial tree embedded smoothly into the cutaway spongy parenchyma
    branches = [
        # Anterior/left main bronchus & lobar branches
        ([Vector((0.0, 0.02, -0.02)), Vector((-0.18, -0.16, 0.01)), Vector((-0.38, -0.34, 0.025)), Vector((-0.54, -0.54, 0.032))], [0.088, 0.062, 0.042, 0.024]),
        ([Vector((-0.20, -0.18, 0.015)), Vector((-0.36, -0.18, 0.028)), Vector((-0.48, -0.22, 0.032))], [0.044, 0.030, 0.018]),
        ([Vector((-0.32, -0.30, 0.022)), Vector((-0.26, -0.48, 0.030)), Vector((-0.28, -0.60, 0.032))], [0.040, 0.028, 0.016]),
        # Posterior/right main bronchus & lobar branches (strictly within local x <= 0.30!)
        ([Vector((0.0, 0.02, -0.02)), Vector((0.10, -0.18, 0.01)), Vector((0.18, -0.38, 0.025)), Vector((0.20, -0.56, 0.032))], [0.078, 0.056, 0.038, 0.022]),
        ([Vector((0.12, -0.22, 0.018)), Vector((0.22, -0.24, 0.028)), Vector((0.29, -0.32, 0.032))], [0.038, 0.026, 0.016]),
    ]

    for ctrl, rads in branches:
        n_b = 14
        pts = [catmull_rom_sample(ctrl, i / (n_b - 1)) for i in range(n_b)]
        rs = [lerp(rads[0], rads[-1], i / (n_b - 1)) for i in range(n_b)]
        rings = []
        for i, c in enumerate(pts):
            t = (pts[min(n_b - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            n1 = Vector((0, 0, 1)) - t * t.z
            if n1.length < 1e-4:
                n1 = Vector((1, 0, 0))
            n1.normalize()
            n2 = t.cross(n1).normalized()
            ring = []
            for k in range(12):
                a = (k / 12.0) * math.tau
                p = c + (n1 * math.cos(a) + n2 * math.sin(a)) * rs[i]
                ring.append(bm.verts.new(p))
            rings.append(ring)
        for i in range(n_b - 1):
            rA, rB = rings[i], rings[i + 1]
            for k in range(12):
                kn = (k + 1) % 12
                bm.faces.new((rA[k], rA[kn], rB[kn], rB[k])).material_index = 2
        bm.faces.new(rings[0][::-1]).material_index = 2
        bm.faces.new(rings[-1]).material_index = 2

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Lung_Bellows_Chamber")
    bm.to_mesh(mesh)
    bm.free()

    def lung_vcol(co, nrm, mi):
        if mi == 1:
            sp = 0.08 * math.sin(co.x * 38.0 + co.y * 29.0) * math.cos(co.y * 41.0 - co.x * 23.0)
            return (clamp(0.92 + sp, 0.80, 1.0), clamp(0.88 + sp, 0.74, 1.0), clamp(0.90 + sp, 0.78, 1.0))
        elif mi == 2:
            return (0.94, 0.96, 0.99)
        else:
            grad = smoothstep(-0.80, 0.04, co.y)
            v = lerp(0.86, 1.0, grad)
            return (v, v * 0.97, v * 0.98)

    apply_vertex_color_fn(mesh, lung_vcol)

    obj = bpy.data.objects.new("Lung_Bellows_Chamber", mesh)
    obj.location = LUNG_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_pleura)
    obj.data.materials.append(mat_spongy_cut)
    obj.data.materials.append(mat_bronchi)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Diaphragm_Dome (Arched Musculo-Tendinous Piston Beneath the Lungs!)
# =============================================================================

DIAPHRAGM_ORIGIN = Vector((-0.12, -1.62, 0.0))


def build_diaphragm_dome(mat_muscle, mat_tendon):
    bm = bmesh.new()
    nx_steps = 36
    nz_steps = 14
    thick = 0.092

    def eval_dome(u: float, v: float, bottom: bool = False) -> Vector:
        # Spans neatly beneath lungs from anterior (-0.82) to just in front of esophagus hiatus (+0.52)
        x = lerp(-0.82, 0.52, 0.5 * (u + 1.0))
        z = lerp(-0.42, 0.10, v)
        z_norm = clamp((z - 0.10) / (-0.52), 0.0, 1.0)
        arch_x = 1.0 - (u * 0.94) ** 2
        arch_z = 1.0 - 0.50 * (z_norm ** 2)
        y_top = 0.25 * max(0.0, arch_x) * arch_z - 0.12 * (u ** 2)
        y_val = y_top - thick * (0.78 + 0.22 * abs(u)) if bottom else y_top
        return Vector((x, y_val, z))

    top_grid, bot_grid = [], []
    for iz in range(nz_steps + 1):
        v = iz / nz_steps
        t_row, b_row = [], []
        for ix in range(nx_steps + 1):
            u = lerp(-1.0, 1.0, ix / nx_steps)
            t_row.append(bm.verts.new(eval_dome(u, v, bottom=False)))
            b_row.append(bm.verts.new(eval_dome(u, v, bottom=True)))
        top_grid.append(t_row)
        bot_grid.append(b_row)

    def dome_mat(ix: int) -> int:
        u = lerp(-1.0, 1.0, (ix + 0.5) / nx_steps)
        return 1 if abs(u) < 0.34 else 0

    for iz in range(nz_steps):
        for ix in range(nx_steps):
            mi = dome_mat(ix)
            bm.faces.new((top_grid[iz][ix], top_grid[iz][ix + 1], top_grid[iz + 1][ix + 1], top_grid[iz + 1][ix])).material_index = mi
            bm.faces.new((bot_grid[iz][ix], bot_grid[iz + 1][ix], bot_grid[iz + 1][ix + 1], bot_grid[iz][ix + 1])).material_index = 0

    for ix in range(nx_steps):
        mi = dome_mat(ix)
        bm.faces.new((top_grid[-1][ix], top_grid[-1][ix + 1], bot_grid[-1][ix + 1], bot_grid[-1][ix])).material_index = mi
        bm.faces.new((top_grid[0][ix + 1], top_grid[0][ix], bot_grid[0][ix], bot_grid[0][ix + 1])).material_index = 0

    for iz in range(nz_steps):
        bm.faces.new((top_grid[iz][0], top_grid[iz + 1][0], bot_grid[iz + 1][0], bot_grid[iz][0])).material_index = 0
        bm.faces.new((top_grid[iz + 1][-1], top_grid[iz][-1], bot_grid[iz][-1], bot_grid[iz + 1][-1])).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Diaphragm_Dome")
    bm.to_mesh(mesh)
    bm.free()

    def dia_vcol(co, nrm, mi):
        if mi == 1:
            return (0.98, 0.96, 0.92)
        fiber = 0.06 * math.sin(co.x * 34.0 + co.z * 18.0)
        return (clamp(0.94 + fiber, 0.80, 1.0), clamp(0.84 + fiber, 0.70, 1.0), clamp(0.80 + fiber, 0.66, 1.0))

    apply_vertex_color_fn(mesh, dia_vcol)

    obj = bpy.data.objects.new("Diaphragm_Dome", mesh)
    obj.location = DIAPHRAGM_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_muscle)
    obj.data.materials.append(mat_tendon)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Abdominal_Thrust_Cue (Refined Epigastric Force-Anchor Ring + Pad)
# =============================================================================

THRUST_CUE_ORIGIN = Vector((-0.64, -1.86, 0.08))


def build_abdominal_thrust_cue(mat_cue):
    bm = bmesh.new()
    n_major = 28
    n_minor = 12
    R = 0.165
    r = 0.030
    rot = Matrix.Rotation(-0.62, 3, "Z")

    rings = []
    for i in range(n_major):
        phi = (i / n_major) * math.tau
        c = Vector((math.cos(phi) * R, 0.0, math.sin(phi) * R))
        rad = Vector((math.cos(phi), 0.0, math.sin(phi)))
        up = Vector((0.0, 1.0, 0.0))
        ring = []
        for j in range(n_minor):
            th = (j / n_minor) * math.tau
            p = c + (rad * math.cos(th) + up * math.sin(th)) * r
            ring.append(bm.verts.new(rot @ p))
        rings.append(ring)

    for i in range(n_major):
        rA, rB = rings[i], rings[(i + 1) % n_major]
        for j in range(n_minor):
            jn = (j + 1) % n_minor
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = 0

    res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.075)
    for v in res["verts"]:
        v.co = rot @ Vector((v.co.x, v.co.y * 0.55, v.co.z))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Abdominal_Thrust_Cue")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Abdominal_Thrust_Cue", mesh)
    obj.location = THRUST_CUE_ORIGIN.copy()
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cue)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Builder, GLB Export & Single Dual-Angle Headless Render Check
# =============================================================================

def build_airway(output_path: str, preview_path: str | None = None):
    clear_scene()

    mat_pharynx_mucosa = make_material(
        "Mat_Airway_PharynxMucosa",
        hex_rgb("#D98A82"),
        roughness=0.34, coat=0.32, coat_roughness=0.18,
        use_vertex_color=True,
    )
    mat_muscle_cut = make_material(
        "Mat_Airway_MuscleCut",
        hex_rgb("#C9756B"),
        roughness=0.46, coat=0.14,
        use_vertex_color=True,
    )
    mat_bone_ivory = make_material(
        "Mat_Airway_VertebraIvory",
        hex_rgb("#ECE2CF"),
        roughness=0.48, coat=0.12,
        use_vertex_color=True,
    )
    mat_disc_cartilage = make_material(
        "Mat_Airway_DiscCartilage",
        hex_rgb("#B9C8CD"),
        roughness=0.38, coat=0.22,
    )
    mat_palate = make_material(
        "Mat_Airway_SoftPalate",
        hex_rgb("#DF9A92"),
        roughness=0.36, coat=0.26,
    )

    mat_trachea_cart = make_material(
        "Mat_Airway_HyalineCartilage",
        hex_rgb("#C8DDE3"),
        roughness=0.30, coat=0.34, coat_roughness=0.16,
        use_vertex_color=True,
    )
    mat_trachea_mucosa = make_material(
        "Mat_Airway_TracheaMucosa",
        hex_rgb("#E29A92"),
        roughness=0.30, coat=0.38, coat_roughness=0.16,
        use_vertex_color=True,
    )
    mat_trachea_rim = make_material(
        "Mat_Airway_TracheaRim",
        hex_rgb("#D6B6AE"),
        roughness=0.42, coat=0.18,
        use_vertex_color=True,
    )
    mat_vocal_fold = make_material(
        "Mat_Airway_VocalFoldPearl",
        hex_rgb("#F7EFE4"),
        roughness=0.26, coat=0.42,
        use_vertex_color=True,
    )

    mat_eso_outer = make_material(
        "Mat_Airway_EsophagusOuter",
        hex_rgb("#B86E74"),
        roughness=0.44, coat=0.16,
        use_vertex_color=True,
    )
    mat_eso_mucosa = make_material(
        "Mat_Airway_EsophagusMucosa",
        hex_rgb("#CA7E84"),
        roughness=0.34, coat=0.30,
        use_vertex_color=True,
    )
    mat_eso_rim = make_material(
        "Mat_Airway_EsophagusRim",
        hex_rgb("#C0767B"),
        roughness=0.42, coat=0.18,
        use_vertex_color=True,
    )

    mat_epiglottis = make_material(
        "Mat_Airway_EpiglottisElastic",
        hex_rgb("#E5B552"),
        roughness=0.28, coat=0.38, coat_roughness=0.16,
        emission=hex_rgb("#D8A448"), emission_strength=0.06,
        use_vertex_color=True,
    )

    mat_bolus = make_material(
        "Mat_Airway_FoodBolus",
        hex_rgb("#B87333"),
        roughness=0.52, coat=0.14,
        use_vertex_color=True,
    )

    mat_lung_pleura = make_material(
        "Mat_Airway_LungPleura",
        hex_rgb("#88A9B4"),
        roughness=0.36, coat=0.26,
        use_vertex_color=True,
    )
    mat_lung_spongy = make_material(
        "Mat_Airway_LungSpongyCut",
        hex_rgb("#CFAEB0"),
        roughness=0.52, coat=0.10,
        use_vertex_color=True,
    )
    mat_bronchi = make_material(
        "Mat_Airway_BronchiTree",
        hex_rgb("#C8DCE3"),
        roughness=0.34, coat=0.28,
        use_vertex_color=True,
    )

    mat_dia_muscle = make_material(
        "Mat_Airway_DiaphragmMuscle",
        hex_rgb("#B55A50"),
        roughness=0.44, coat=0.18,
        use_vertex_color=True,
    )
    mat_dia_tendon = make_material(
        "Mat_Airway_DiaphragmTendon",
        hex_rgb("#ECE6DC"),
        roughness=0.32, coat=0.30,
        use_vertex_color=True,
    )

    mat_thrust_cue = make_material(
        "Mat_Airway_ThrustCuePine",
        hex_rgb("#26594E"),
        roughness=0.26, metallic=0.16, coat=0.48,
        emission=hex_rgb("#357D6D"), emission_strength=0.16,
    )

    build_pharynx_spine_frame(
        mat_pharynx_mucosa, mat_muscle_cut, mat_bone_ivory, mat_disc_cartilage, mat_palate
    )
    build_trachea_cartilage_wall(
        mat_trachea_cart, mat_trachea_mucosa, mat_trachea_rim, mat_vocal_fold
    )
    build_esophagus_tube(mat_eso_outer, mat_eso_mucosa, mat_eso_rim)
    build_epiglottis_flap(mat_epiglottis)
    build_food_bolus(mat_bolus)
    build_lung_bellows_chamber(mat_lung_pleura, mat_lung_spongy, mat_bronchi)
    build_diaphragm_dome(mat_dia_muscle, mat_dia_tendon)
    build_abdominal_thrust_cue(mat_thrust_cue)

    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Airway Mesh Count = {len(mesh_objs)}")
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
            f"  Mesh: {obj.name:26s} | verts={len(obj.data.vertices):5d} | "
            f"tris={tris:5d} | origin=({obj.location.x:.3f}, {obj.location.y:.3f}, {obj.location.z:.3f})"
        )
    dims = max_v - min_v
    center = 0.5 * (min_v + max_v)
    print(
        f"[NH MNK] Airway BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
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
    print(f"[NH MNK] Exported Airway GLB -> {output_path} ({size_kb:.1f} KB)")

    if preview_path:
        render_preview(preview_path)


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
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 840
    scene.render.resolution_y = 920
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("AtlasWorld")
    scene.world = world
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (*hex_rgb("#F6F5F0"), 1.0)
        bg.inputs["Strength"].default_value = 0.78

    def add_area_light(name, loc, target, energy, size, color_hex):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = hex_rgb(color_hex)
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.collection.objects.link(lo)
        lo.matrix_world = look_at_y_up(Vector(loc), Vector(target))
        return lo

    add_area_light("KeyLight",  ( 4.2,  3.2,  5.8), (0.0, -0.15, 0.0), 340.0, 4.2, "#FFF6EB")
    add_area_light("FillLight", (-4.8, -0.6,  5.0), (0.0, -0.15, 0.0), 170.0, 5.2, "#E4F0F6")
    add_area_light("RimLight",  ( 0.2,  4.0, -5.0), (0.0, -0.15, 0.0), 210.0, 4.0, "#FCE9D5")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.12

    cam_target = Vector((-0.02, -0.12, -0.02))
    os.makedirs(os.path.dirname(preview_path), exist_ok=True)

    cam_obj.matrix_world = look_at_y_up(Vector((0.08, -0.05, 7.60)), cam_target)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Airway Front Preview -> {preview_path}")

    base, ext = os.path.splitext(preview_path)
    oblique_path = f"{base}_oblique{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((3.85, 0.42, 6.25)), cam_target)
    scene.render.filepath = oblique_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Airway Oblique Preview -> {oblique_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "airway.glb")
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
    build_airway(out, preview_path=preview)
