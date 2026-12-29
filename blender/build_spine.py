"""
NH MNK - Procedural 3D Lumbar L4-L5 Intervertebral Disc & Nerve Root Cutaway Generator (Blender 5.3 bpy)
Generates a museum-grade, Style A Anatomical Atlas sagittal-paramedian cutaway (+Z open) .glb for WebGL.

Anatomical Orientation (Right-Paramedian Sagittal Cutaway View, export_yup=False -> Blender XYZ = Three.js XYZ):
  - -X = Anterior (Belly / Front): Broad kidney-shaped L4 & L5 vertebral bodies + Anterior Longitudinal Ligament (ALL)
  - +X = Posterior (Back): Posterior Longitudinal Ligament (PLL), Spinal Canal, Cauda Equina, Exiting Nerve Root & Spinous Processes
  - +Y = Superior (Up): Upper L4 vertebra (pivots forward around +Z in lumbar flexion!)
  - -Y = Inferior (Down): Lower L5 vertebra (stable base)
  - +Z = Cutaway Face (Viewer): Crisp beveled sagittal-paramedian section revealing trabecular marrow,
         porous hyaline endplates, 6 concentric Annulus Fibrosus lamellae, hydrated Nucleus Pulposus gel,
         posterolateral herniation corridor, and the exiting lumbar nerve root + DRG.

Exact 8 Named Meshes:
  1. Vertebra_L4_Upper          (origin [-0.52,  0.28,  0.00]) - Upper L4 vertebral body cutaway (cortical + trabecular + endplate + posterior arch)
  2. Vertebra_L5_Lower          (origin [-0.52, -0.28,  0.00]) - Lower L5 vertebral body cutaway (cortical + trabecular + endplate + posterior arch)
  3. Ligaments_Longitudinal     (origin [ 0.00,  0.00,  0.00]) - ALL ribbon, narrower PLL band, Ligamentum Flavum & interspinous ligament
  4. Annulus_Fibrosus_Rings     (origin [-0.52,  0.00,  0.00]) - 6 concentric sculpted collagen lamellae wrapping the disc cavity w/ beveled cutaway
  5. Nucleus_Pulposus_Gel       (origin [-0.46,  0.00,  0.00]) - Hydrated translucent aquamarine proteoglycan gel core (sponge-effect cushion)
  6. Herniation_Extrusion_Lobe  (origin [ 0.24,  0.00,  0.16]) - Posterolateral extruded nuclear bulge + inflamed annular tear collar
  7. Spinal_Cord_Dural_Sac      (origin [ 0.74,  0.00, -0.04]) - Cutaway dural sleeve + golden cauda equina rootlets descending in spinal canal
  8. Nerve_Root_Sciatic         (origin [ 0.68,  0.18,  0.10]) - Exiting L4-L5 nerve root + ovoid Dorsal Root Ganglion (DRG) + sciatic branch

Three.js Anchors & 5-Step Camera Framing (for OrganViewport.tsx):
  - Disc center / sponge nutrition hub: [-0.46, 0.00, 0.14]
  - Upper endplate diffusion ports:     [-0.85..-0.15, 0.29, 0.22]
  - Lower endplate diffusion ports:     [-0.85..-0.15, -0.29, 0.22]
  - Herniation vector:                  [ 0.24, 0.00, 0.16] -> [0.62, -0.02, 0.30]
  - Nerve root impingement contact:     [ 0.64, -0.04, 0.31]
  - Sciatic pain trajectory curve:      [0.64, -0.04, 0.31] -> [0.74, -0.34, 0.42] -> [0.88, -0.82, 0.48] -> [1.02, -1.35, 0.54]
  - 5-Step Camera Targets & Positions:
      Step 0 (Sponge / Structure):      pos [-0.55,  0.18, 4.90], target [-0.42,  0.00, 0.05]
      Step 1 (Flexion / Slouch Wedge):  pos [-0.15,  0.35, 5.50], target [-0.08,  0.02, 0.00]
      Step 2 (Posterolateral Bulge):    pos [ 0.55,  0.12, 4.35], target [ 0.30, -0.02, 0.16]
      Step 3 (Nerve Root Impingement):  pos [ 1.15, -0.18, 4.30], target [ 0.68, -0.22, 0.28]
      Step 4 (Global Hip-Hinge View):   pos [ 0.45,  0.22, 6.20], target [ 0.08, -0.02, 0.00]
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


def add_elliptical_tube(
    bm: bmesh.types.BMesh,
    pts: list[Vector],
    radii_n: list[float],
    radii_b: list[float],
    ring_steps: int = 18,
    mat_idx: int = 0,
    cap_start: bool = True,
    cap_end: bool = True,
    init_up: Vector = Vector((0.0, 0.0, 1.0)),
):
    """Build a smooth rounded-cap elliptical organic tube along pts into bm."""
    tangents, normals, binormals = compute_parallel_transport_frames(pts, init_up=init_up)
    rings = []
    for i, c in enumerate(pts):
        rn = radii_n[i]
        rb = radii_b[i]
        ni = normals[i]
        bi = binormals[i]
        ring = []
        for j in range(ring_steps):
            ang = (j / ring_steps) * math.tau
            p = c + ni * (math.cos(ang) * rn) + bi * (math.sin(ang) * rb)
            ring.append(bm.verts.new(p))
        rings.append(ring)

    for i in range(len(rings) - 1):
        rA, rB = rings[i], rings[i + 1]
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            f = bm.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            f.material_index = mat_idx

    if cap_start:
        c0, t0, n0, b0, rn0, rb0 = pts[0], tangents[0], normals[0], binormals[0], radii_n[0], radii_b[0]
        r_cap = 0.5 * (rn0 + rb0)
        prev = rings[0]
        for k in (1, 2):
            phi = (k / 3.0) * (0.5 * math.pi)
            sc = math.cos(phi)
            cz = -r_cap * math.sin(phi)
            nxt = [
                bm.verts.new(
                    c0 + t0 * cz + n0 * (math.cos(j / ring_steps * math.tau) * rn0 * sc)
                    + b0 * (math.sin(j / ring_steps * math.tau) * rb0 * sc)
                )
                for j in range(ring_steps)
            ]
            for j in range(ring_steps):
                jn = (j + 1) % ring_steps
                bm.faces.new((prev[jn], prev[j], nxt[j], nxt[jn])).material_index = mat_idx
            prev = nxt
        tip = bm.verts.new(c0 - t0 * r_cap)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((prev[jn], prev[j], tip)).material_index = mat_idx

    if cap_end:
        ce, te, ne, be, rne, rbe = pts[-1], tangents[-1], normals[-1], binormals[-1], radii_n[-1], radii_b[-1]
        r_cap = 0.5 * (rne + rbe)
        prev = rings[-1]
        for k in (1, 2):
            phi = (k / 3.0) * (0.5 * math.pi)
            sc = math.cos(phi)
            cz = r_cap * math.sin(phi)
            nxt = [
                bm.verts.new(
                    ce + te * cz + ne * (math.cos(j / ring_steps * math.tau) * rne * sc)
                    + be * (math.sin(j / ring_steps * math.tau) * rbe * sc)
                )
                for j in range(ring_steps)
            ]
            for j in range(ring_steps):
                jn = (j + 1) % ring_steps
                bm.faces.new((prev[j], prev[jn], nxt[jn], nxt[j])).material_index = mat_idx
            prev = nxt
        tip = bm.verts.new(ce + te * r_cap)
        for j in range(ring_steps):
            jn = (j + 1) % ring_steps
            bm.faces.new((prev[j], prev[jn], tip)).material_index = mat_idx


# =============================================================================
# Shared Lumbar L4-L5 Parametric Dimensions
# =============================================================================

X_BODY = -0.52       # Center of L4 & L5 vertebral bodies in X (-X anterior, +X posterior)
Z_CUT = 0.24         # Front sagittal-paramedian cutaway plane facing +Z
DISC_HALF_H = 0.275  # Disc spans y in [-0.275, +0.275]


def eval_kidney_xz(theta: float, rx: float, rz: float) -> tuple[float, float]:
    """
    Authentic lumbar kidney-shaped horizontal contour (local to vertebral body center).
    theta = -pi/2 -> posterior (+X), theta = 0 -> far lateral (-Z), theta = +pi/2 -> anterior (-X).
    Wait: let's parameterize cleanly so:
      theta in [-pi, 0] traces the intact back/side shell behind Z_CUT:
        x_local = -rx * cos(theta)   (theta=0 -> -rx anterior; theta=pi -> +rx posterior!)
        z_local = -rz * sin(theta)   (theta in [0, pi] -> z_local <= 0, i.e. into -Z!)
    Let's add the subtle posterior renal-hilum concavity (kidney dimple) near theta ≈ pi!
    """
    ca = math.cos(theta)
    sa = math.sin(theta)
    # Posterior concavity facing the spinal canal (near x_local = +rx, theta = pi)
    post_w = max(0.0, -ca) ** 2.6
    x = -rx * ca - 0.065 * rx * post_w * (1.0 - 0.55 * sa * sa)
    # Subtle anterolateral fullness characteristic of lumbar vertebral bodies
    lat_boost = 1.0 + 0.08 * (sa * sa) * (1.0 - 0.35 * ca)
    z = -rz * sa * lat_boost
    return x, z


def build_cutaway_kidney_solid(
    bm: bmesh.types.BMesh,
    y_bot: float,
    y_top: float,
    rx_base: float,
    rz_base: float,
    z_cut_local: float,
    waist_pinch: float = 0.175,
    mat_outer: int = 0,
    mat_cut_marrow: int = 1,
    mat_endplate_bot: int = 2,
    mat_endplate_top: int = 2,
    ny: int = 32,
    nt: int = 60,
    bevel_cut: float = 0.038,
):
    """
    Build a watertight, zero-pinch cutaway lumbar vertebral body with:
      - Authentic deep hourglass-waisted outer cortical bone + flared epiphyseal ring apophyses
      - Crisp beveled +Z sagittal-paramedian cutaway exposing recessed 3D micro-pitted trabecular marrow
        (mat_cut_marrow) + basivertebral nutrient channel dimple framed by a plump ivory cortical rim
      - Rounded top & bottom hyaline cartilaginous endplate caps!
    Local origin is at (0, 0, 0) (caller shifts into world/mesh space).
    """
    def sample_clipped_arc(scale_r: float, fy: float) -> list[tuple[float, float]]:
        rx = rx_base * scale_r
        rz = rz_base * scale_r
        t_start = -0.34
        t_end = math.pi + 0.34
        raw = []
        steps = 150
        for i in range(steps + 1):
            th = lerp(t_start, t_end, i / steps)
            x, z = eval_kidney_xz(th, rx, rz)
            # Subtle organic cortical periosteal waviness (breaks smooth cylinder look)
            peri = 1.0 + 0.012 * math.sin(th * 5.0 + fy * 7.0) + 0.006 * math.cos(th * 11.0 - fy * 13.0)
            raw.append((x * peri, z * peri))
        clipped = []
        for i in range(len(raw) - 1):
            x0, z0 = raw[i]
            x1, z1 = raw[i + 1]
            in0 = z0 <= z_cut_local
            in1 = z1 <= z_cut_local
            if in0 and not clipped:
                clipped.append((x0, z0))
            elif not in0 and in1:
                u = (z_cut_local - z0) / (z1 - z0 + 1e-9)
                clipped.append((lerp(x0, x1, u), z_cut_local))
            if in1:
                clipped.append((x1, z1))
            elif in0 and not in1:
                u = (z_cut_local - z0) / (z1 - z0 + 1e-9)
                clipped.append((lerp(x0, x1, u), z_cut_local))
                break
        dists = [0.0]
        for i in range(1, len(clipped)):
            dx = clipped[i][0] - clipped[i - 1][0]
            dz = clipped[i][1] - clipped[i - 1][1]
            dists.append(dists[-1] + math.hypot(dx, dz))
        total = dists[-1]
        out = []
        idx = 0
        for k in range(nt + 1):
            target = (k / nt) * total
            while idx < len(dists) - 2 and dists[idx + 1] < target:
                idx += 1
            seg = dists[idx + 1] - dists[idx]
            u = (target - dists[idx]) / (seg + 1e-9)
            x = lerp(clipped[idx][0], clipped[idx + 1][0], u)
            z = lerp(clipped[idx][1], clipped[idx + 1][1], u)
            out.append((x, z))
        return out

    y_vals = []
    r_scales = []
    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(y_bot, y_top, fy)
        # Authentic deep lumbar hourglass waist + subtly flared ring apophysis lips near fy=0.08 / 0.92
        waist = 1.0 - waist_pinch * (math.sin(fy * math.pi) ** 1.05)
        apophysis = 0.036 * (
            math.exp(-((fy - 0.085) / 0.065) ** 2)
            + math.exp(-((fy - 0.915) / 0.065) ** 2)
        )
        # Smooth bevel rounding at very top & bottom epiphyseal rims
        rim_round = 1.0 - 0.062 * (smoothstep(0.90, 1.0, fy) ** 2 + smoothstep(0.10, 0.0, fy) ** 2)
        y_vals.append(y)
        r_scales.append((waist + apophysis) * rim_round)

    outer_rings = []
    for iy in range(ny + 1):
        fy = iy / ny
        arc = sample_clipped_arc(r_scales[iy], fy)
        y = y_vals[iy]
        ring = [bm.verts.new(Vector((x, y, z))) for (x, z) in arc]
        outer_rings.append(ring)

    # Side outer cortical wall faces
    for iy in range(ny):
        rA, rB = outer_rings[iy], outer_rings[iy + 1]
        for j in range(nt):
            bm.faces.new((rA[j], rA[j + 1], rB[j + 1], rB[j])).material_index = mat_outer

    # Build the front +Z beveled cutaway wall with high-res recessed trabecular cancellous bone relief!
    u_cols = [
        0.0, 0.04, 0.085,
        0.14, 0.20, 0.26, 0.32, 0.38, 0.44, 0.50, 0.56, 0.62, 0.68, 0.74, 0.80, 0.86,
        0.915, 0.96, 1.0,
    ]
    nx_c = len(u_cols) - 1
    y_center = 0.5 * (y_bot + y_top)
    front_grid = []
    for iy in range(ny + 1):
        fy = iy / ny
        v_post = outer_rings[iy][nt]   # +X posterior edge at z_cut_local
        v_ant = outer_rings[iy][0]     # -X anterior edge at z_cut_local
        row = []
        for ic, u in enumerate(u_cols):
            if ic == 0:
                row.append(v_post)
            elif ic == nx_c:
                row.append(v_ant)
            else:
                p = v_post.co.lerp(v_ant.co, u)
                in_marrow_x = (3 <= ic <= nx_c - 3)
                in_marrow_y = (3 <= iy <= ny - 3)
                on_inner_lip = (ic in (2, nx_c - 2) or iy in (2, ny - 2)) and (2 <= ic <= nx_c - 2) and (2 <= iy <= ny - 2)
                if in_marrow_x and in_marrow_y:
                    # Distinct 3D spongy trabecular bone micro-pitting + recessed basivertebral vein notch!
                    pore1 = 0.011 * math.sin(p.x * 28.0 + p.y * 23.0) * math.cos(p.y * 31.0 - p.x * 19.0)
                    pore2 = 0.006 * math.cos(p.x * 47.0 - p.y * 41.0)
                    # Anatomical basivertebral venous channel indentation entering from posterior mid-body
                    bvv = -0.022 * math.exp(-(((u - 0.30) / 0.14) ** 2 + ((p.y - y_center) / 0.13) ** 2))
                    p.z = z_cut_local + bevel_cut * 0.36 + pore1 + pore2 + bvv
                elif on_inner_lip:
                    p.z = z_cut_local + bevel_cut * 0.88
                else:
                    # Plump rounded ivory cortical bone wall framing the spongy interior
                    p.z = z_cut_local + bevel_cut * 1.06
                row.append(bm.verts.new(p))
        front_grid.append(row)

    for iy in range(ny):
        for ic in range(nx_c):
            v00 = front_grid[iy][ic]
            v10 = front_grid[iy][ic + 1]
            v11 = front_grid[iy + 1][ic + 1]
            v01 = front_grid[iy + 1][ic]
            is_marrow = (3 <= ic <= nx_c - 4) and (3 <= iy <= ny - 4)
            f = bm.faces.new((v00, v10, v11, v01))
            f.material_index = mat_cut_marrow if is_marrow else mat_outer

    # Cap TOP and BOTTOM faces (Cartilaginous Endplates!) with clean 2-ring fan so there is zero stretching!
    for is_top in (False, True):
        iy_edge = ny if is_top else 0
        ring = outer_rings[iy_edge]
        f_row = front_grid[iy_edge]
        mat_cap = mat_endplate_top if is_top else mat_endplate_bot
        y_cap = y_vals[iy_edge] + (0.022 if is_top else -0.022)
        y_mid = y_vals[iy_edge] + (0.014 if is_top else -0.014)

        # Closed perimeter loop: outer_ring[0..nt] followed by front_grid[1..nx_c-1]
        perim = list(ring) + [f_row[ic] for ic in range(1, nx_c)]
        cx = sum(v.co.x for v in perim) / len(perim)
        cz = sum(v.co.z for v in perim) / len(perim)
        center_pt = Vector((cx, y_cap, cz))

        inner_ring = []
        for v in perim:
            p_in = v.co.lerp(center_pt, 0.55)
            p_in.y = y_mid
            inner_ring.append(bm.verts.new(p_in))
        v_center = bm.verts.new(center_pt)

        n_p = len(perim)
        for k in range(n_p):
            kn = (k + 1) % n_p
            if is_top:
                # Outer ring faces cortical rim; inner ring is smooth pearly cartilaginous endplate!
                bm.faces.new((perim[k], perim[kn], inner_ring[kn], inner_ring[k])).material_index = mat_outer
                bm.faces.new((inner_ring[k], inner_ring[kn], v_center)).material_index = mat_cap
            else:
                bm.faces.new((perim[kn], perim[k], inner_ring[k], inner_ring[kn])).material_index = mat_outer
                bm.faces.new((inner_ring[kn], inner_ring[k], v_center)).material_index = mat_cap


def add_posterior_arch(
    bm: bmesh.types.BMesh,
    y_mid: float,
    is_upper: bool,
    mat_bone: int = 0,
    mat_cart: int = 2,
):
    """
    Sculpted authentic lumbar posterior vertebral arch (Pedicle, Lamina, Transverse Process,
    Articular Facet Processes & Spinous Process) built cleanly on the intact -Z / +X side
    so it frames the spinal canal & neural foramen without obstructing the +Z cutaway view!
    Coordinates are in local vertebral space (origin at [X_BODY, ±DISC_HALF_H, 0]).
    Recall world X = X_BODY + local_x = -0.52 + local_x.
    So posterior wall of vertebral body is at local_x ≈ +0.84 (world x = +0.32).
    Spinal canal center is at local_x ≈ +1.26 (world x = +0.74).
    Posterior lamina roof sits at local_x ≈ +1.64 (world x = +1.12).
    """
    # 1. Far-side (-Z) Pedicle sweeping back from vertebral body into posterior arch
    ped_y = y_mid + (0.08 if is_upper else 0.14)
    ped_pts = [
        Vector((0.70, ped_y, -0.34)),
        Vector((0.96, ped_y, -0.44)),
        Vector((1.24, ped_y - 0.02, -0.46)),
        Vector((1.48, ped_y - 0.05, -0.34)),
    ]
    add_elliptical_tube(
        bm,
        ped_pts,
        radii_n=[0.18, 0.16, 0.17, 0.19],
        radii_b=[0.17, 0.15, 0.16, 0.18],
        ring_steps=16,
        mat_idx=mat_bone,
    )

    # 2. Broad Curved Lamina framing the posterior spinal canal (sweeping from -Z to midline z=+0.05)
    lam_pts = [
        Vector((1.44, ped_y - 0.04, -0.38)),
        Vector((1.62, ped_y - 0.10, -0.22)),
        Vector((1.70, ped_y - 0.15, -0.04)),
        Vector((1.66, ped_y - 0.18,  0.14)),
    ]
    add_elliptical_tube(
        bm,
        lam_pts,
        radii_n=[0.24, 0.28, 0.29, 0.22],
        radii_b=[0.13, 0.14, 0.14, 0.12],
        ring_steps=16,
        mat_idx=mat_bone,
        init_up=Vector((0.0, 1.0, 0.0)),
    )

    # 3. Sculpted Lumbar Hatchet-Shaped Spinous Process extending posteriorly (+X, slightly downward)
    sp_ctrl = [
        Vector((1.62, ped_y - 0.13, -0.02)),
        Vector((1.84, ped_y - 0.19, -0.02)),
        Vector((2.08, ped_y - 0.27, -0.02)),
        Vector((2.24, ped_y - 0.33, -0.02)),
        Vector((2.34, ped_y - 0.36, -0.02)),
    ]
    sp_pts = [catmull_rom_sample(sp_ctrl, i / 12.0) for i in range(13)]
    sp_rn = [lerp(0.24, 0.28, math.sin((i / 12.0) * math.pi)) * lerp(1.0, 0.78, (i / 12.0) ** 3) for i in range(13)]
    sp_rb = [lerp(0.115, 0.095, i / 12.0) + 0.018 * math.exp(-((i / 12.0 - 0.85) / 0.14) ** 2) for i in range(13)]
    add_elliptical_tube(
        bm,
        sp_pts,
        radii_n=sp_rn,
        radii_b=sp_rb,
        ring_steps=20,
        mat_idx=mat_bone,
        init_up=Vector((0.0, 1.0, 0.0)),
    )

    # 4. Far-side Transverse Process projecting laterally into -Z (organic flared root + rounded tip)
    tp_ctrl = [
        Vector((1.20, ped_y, -0.42)),
        Vector((1.26, ped_y + 0.03, -0.68)),
        Vector((1.30, ped_y + 0.02, -0.94)),
        Vector((1.31, ped_y + 0.00, -1.08)),
    ]
    tp_pts = [catmull_rom_sample(tp_ctrl, i / 10.0) for i in range(11)]
    add_elliptical_tube(
        bm,
        tp_pts,
        radii_n=[lerp(0.14, 0.072, i / 10.0) for i in range(11)],
        radii_b=[lerp(0.115, 0.062, i / 10.0) for i in range(11)],
        ring_steps=16,
        mat_idx=mat_bone,
    )

    # 5. Articular Facet Processes forming the authentic L4-L5 Zygapophyseal (Facet) Joint!
    if is_upper:
        # L4 Inferior Articular Process descending cleanly behind the neural foramen
        iap_pts = [
            Vector((1.44, ped_y - 0.10, -0.34)),
            Vector((1.48, -0.02, -0.35)),
            Vector((1.46, -0.26, -0.32)),
        ]
        add_elliptical_tube(
            bm, iap_pts, [0.14, 0.13, 0.11], [0.11, 0.10, 0.09], ring_steps=14, mat_idx=mat_bone
        )
        # Small pearly facet cartilage pad
        add_elliptical_tube(
            bm,
            [Vector((1.45, -0.20, -0.38)), Vector((1.44, -0.30, -0.38))],
            [0.09, 0.08], [0.04, 0.04], ring_steps=12, mat_idx=mat_cart
        )
        # L4 Superior Articular Process rising cleanly at top
        sap_pts = [
            Vector((1.34, ped_y + 0.06, -0.40)),
            Vector((1.38, ped_y + 0.36, -0.44)),
            Vector((1.36, ped_y + 0.56, -0.42)),
        ]
        add_elliptical_tube(
            bm, sap_pts, [0.14, 0.13, 0.10], [0.11, 0.10, 0.08], ring_steps=14, mat_idx=mat_bone
        )
    else:
        # L5 Superior Articular Process cupping L4's inferior articular process from -Z/lateral!
        sap_pts = [
            Vector((1.38, ped_y + 0.06, -0.44)),
            Vector((1.40, 0.04, -0.46)),
            Vector((1.38, 0.24, -0.44)),
        ]
        add_elliptical_tube(
            bm, sap_pts, [0.14, 0.13, 0.11], [0.11, 0.10, 0.09], ring_steps=14, mat_idx=mat_bone
        )
        # L5 Inferior Articular Process
        iap_pts = [
            Vector((1.46, ped_y - 0.14, -0.34)),
            Vector((1.48, ped_y - 0.46, -0.34)),
            Vector((1.46, ped_y - 0.66, -0.32)),
        ]
        add_elliptical_tube(
            bm, iap_pts, [0.14, 0.13, 0.10], [0.11, 0.10, 0.08], ring_steps=14, mat_idx=mat_bone
        )


def make_vertebra_vcol(co, nrm, mi):
    if mi == 1:
        # Spongy cancellous trabecular marrow: crisp porous bone lattice, warm & bright (no dark dirt!)
        t1 = 0.095 * math.sin(co.x * 34.0 + co.y * 28.0) * math.cos(co.y * 36.0 - co.x * 24.0)
        t2 = 0.055 * math.sin(co.x * 58.0 - co.y * 51.0)
        v = clamp(0.89 + t1 + t2, 0.76, 1.0)
        return (v, v * 0.90, v * 0.80)
    elif mi == 2:
        # Pearly porous hyaline endplate with subtle nutrient micro-pore stipple
        p = 0.04 * math.sin(co.x * 42.0) * math.cos(co.z * 42.0)
        v = clamp(0.95 + p, 0.88, 1.0)
        return (v * 0.94, v * 0.98, v)
    else:
        # Cortical bone: subtle warm gradient & gentle periosteal striation
        stripe = 0.025 * math.sin(co.y * 26.0 + co.x * 6.0)
        depth = smoothstep(-1.1, 0.3, co.z)
        v = clamp(lerp(0.87, 1.00, depth) + stripe, 0.82, 1.0)
        return (v, v * 0.98, v * 0.95)


# =============================================================================
# 1 & 2. Vertebra_L4_Upper & Vertebra_L5_Lower
# =============================================================================

def build_vertebra(name: str, is_upper: bool, mat_cortical, mat_marrow, mat_endplate):
    bm = bmesh.new()
    # Local origin sits right at the disc-facing endplate center: (X_BODY, ±DISC_HALF_H, 0)
    if is_upper:
        y_bot, y_top = 0.018, 1.24
        y_mid = 0.62
        m_bot, m_top = 2, 2
    else:
        y_bot, y_top = -1.24, -0.018
        y_mid = -0.62
        m_bot, m_top = 2, 2

    build_cutaway_kidney_solid(
        bm,
        y_bot=y_bot,
        y_top=y_top,
        rx_base=0.84,
        rz_base=0.78,
        z_cut_local=Z_CUT,
        waist_pinch=0.175,
        mat_outer=0,
        mat_cut_marrow=1,
        mat_endplate_bot=m_bot,
        mat_endplate_top=m_top,
        ny=32,
        nt=60,
        bevel_cut=0.038,
    )
    add_posterior_arch(bm, y_mid=y_mid, is_upper=is_upper, mat_bone=0, mat_cart=2)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    apply_vertex_color_fn(mesh, make_vertebra_vcol)

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector((X_BODY, DISC_HALF_H if is_upper else -DISC_HALF_H, 0.0))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_cortical)
    obj.data.materials.append(mat_marrow)
    obj.data.materials.append(mat_endplate)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 3. Ligaments_Longitudinal (ALL, PLL, Ligamentum Flavum & Interspinous)
# =============================================================================

def build_ligaments(mat_ligament, mat_flavum):
    bm = bmesh.new()

    # A. Broad Anterior Longitudinal Ligament (ALL) hugging the -X anterior vertebral wall
    # World x of anterior vertebral rim ≈ X_BODY - 0.84 = -1.36 -> ALL hugs at x ≈ -1.39..-1.43
    ny = 24
    nt = 14
    all_rings = []
    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(-1.46, 1.46, fy)
        # Follow subtle hourglass curve of L4, disc, and L5
        disc_bulge = 0.025 * math.exp(-((y / 0.28) ** 2))
        l4_waist = -0.055 * math.exp(-(((y - 0.90) / 0.34) ** 2))
        l5_waist = -0.055 * math.exp(-(((y + 0.90) / 0.34) ** 2))
        x_front = -1.38 - disc_bulge - l4_waist - l5_waist
        ring_out = []
        ring_in = []
        for it in range(nt + 1):
            ang = lerp(-0.22, 0.56, it / nt)  # from cut plane z=+0.22 around toward -Z
            px = x_front + 0.22 * (1.0 - math.cos(ang))
            pz = -0.70 * math.sin(ang) + 0.06
            if pz > Z_CUT + 0.01:
                pz = Z_CUT + 0.01
            ring_out.append(bm.verts.new(Vector((px - 0.042, y, pz))))
            ring_in.append(bm.verts.new(Vector((px + 0.008, y, pz))))
        all_rings.append((ring_out, ring_in))

    for iy in range(ny):
        oA, iA = all_rings[iy]
        oB, iB = all_rings[iy + 1]
        for it in range(nt):
            bm.faces.new((oA[it], oA[it + 1], oB[it + 1], oB[it])).material_index = 0
            bm.faces.new((iA[it + 1], iA[it], iB[it], iB[it + 1])).material_index = 0
        # Beveled cutaway front & far side edges
        bm.faces.new((iA[0], oA[0], oB[0], iB[0])).material_index = 0
        bm.faces.new((oA[nt], iA[nt], iB[nt], oB[nt])).material_index = 0
    # Top & bottom caps of ALL
    for iy_end, flip in ((0, True), (ny, False)):
        oE, iE = all_rings[iy_end]
        for it in range(nt):
            if flip:
                bm.faces.new((oE[it + 1], oE[it], iE[it], iE[it + 1])).material_index = 0
            else:
                bm.faces.new((oE[it], oE[it + 1], iE[it + 1], iE[it])).material_index = 0

    # B. Narrower Posterior Longitudinal Ligament (PLL) running down midline posterior wall (x ≈ +0.34..+0.39)
    # Intentionally hugs midline z in [-0.26, +0.10] so the posterolateral disc corner (+0.14..+0.26) is visibly weaker!
    pll_pts = [
        Vector((0.36, -1.42, -0.08)),
        Vector((0.35, -0.82, -0.08)),
        Vector((0.36, -0.28, -0.08)),
        Vector((0.37,  0.00, -0.08)),
        Vector((0.36,  0.28, -0.08)),
        Vector((0.35,  0.82, -0.08)),
        Vector((0.36,  1.42, -0.08)),
    ]
    add_elliptical_tube(
        bm,
        pll_pts,
        radii_n=[0.032] * len(pll_pts),
        radii_b=[0.14, 0.11, 0.16, 0.17, 0.16, 0.11, 0.14],
        ring_steps=14,
        mat_idx=0,
        init_up=Vector((1.0, 0.0, 0.0)),
    )

    # C. Ligamentum Flavum (golden-ochre elastic band lining the posterior spinal canal roof between L4 & L5 laminae)
    flav_pts = [
        Vector((1.08,  0.54, -0.14)),
        Vector((1.10,  0.18, -0.16)),
        Vector((1.10, -0.18, -0.16)),
        Vector((1.08, -0.54, -0.14)),
    ]
    add_elliptical_tube(
        bm,
        flav_pts,
        radii_n=[0.065, 0.075, 0.075, 0.065],
        radii_b=[0.18, 0.21, 0.21, 0.18],
        ring_steps=14,
        mat_idx=1,
        init_up=Vector((1.0, 0.0, 0.0)),
    )

    # D. Interspinous Ligament anchored seamlessly between L4 & L5 spinous processes
    isp_pts = [
        Vector((1.44,  0.64, -0.02)),
        Vector((1.47,  0.22, -0.02)),
        Vector((1.48, -0.10, -0.02)),
        Vector((1.45, -0.62, -0.02)),
    ]
    add_elliptical_tube(
        bm,
        isp_pts,
        radii_n=[0.17, 0.19, 0.19, 0.17],
        radii_b=[0.048, 0.052, 0.052, 0.048],
        ring_steps=12,
        mat_idx=0,
        init_up=Vector((1.0, 0.0, 0.0)),
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Ligaments_Longitudinal")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Ligaments_Longitudinal", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_ligament)
    obj.data.materials.append(mat_flavum)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 4. Annulus_Fibrosus_Rings (6 Concentric Sculpted Lamellar Rings Wrapping Nucleus!)
# =============================================================================

def build_annulus_fibrosus(mat_annulus_outer, mat_annulus_inner):
    """
    Museum-grade concentric fibrocartilage Annulus Fibrosus with 6 stepped lamellar collagen bands
    wrapping cleanly around the central Nucleus Pulposus cavity!
    On the +Z cutaway window, each lamella steps subtly in Z so the layered "onion-ring / tire-ply"
    collagen weave reads immediately even at mid-distance.
    """
    bm = bmesh.new()
    rx_outer = 0.85
    rz_outer = 0.79
    half_h = DISC_HALF_H - 0.006  # 0.269 -> kisses upper/lower endplates cleanly without overlap

    # 6 concentric lamellar layers from innermost (around nucleus) to outermost (disc perimeter)
    # Pronounced stepped onion-ring Z relief + alternating +-30deg collagen fiber 3D ridges!
    layers = [
        (0.505, 0.585, 0.000, 1),
        (0.592, 0.668, 0.013, 0),
        (0.675, 0.748, 0.025, 1),
        (0.755, 0.830, 0.037, 0),
        (0.837, 0.914, 0.049, 1),
        (0.920, 1.000, 0.061, 0),
    ]

    nt = 58
    ny = 16

    def sample_lamella_arc(r_frac: float, z_cap: float) -> list[tuple[float, float]]:
        rx = rx_outer * r_frac
        rz = rz_outer * r_frac
        raw = []
        steps = 110
        for i in range(steps + 1):
            th = lerp(-0.36, math.pi + 0.36, i / steps)
            x, z = eval_kidney_xz(th, rx, rz)
            # Subtle posterior annular thinning on +X side (biomechanically authentic!)
            if x > 0.0:
                x *= lerp(1.0, 0.96, (1.0 - r_frac) * 0.5)
            raw.append((x, z))
        clipped = []
        for i in range(len(raw) - 1):
            x0, z0 = raw[i]
            x1, z1 = raw[i + 1]
            in0 = z0 <= z_cap
            in1 = z1 <= z_cap
            if in0 and not clipped:
                clipped.append((x0, z0))
            elif not in0 and in1:
                u = (z_cap - z0) / (z1 - z0 + 1e-9)
                clipped.append((lerp(x0, x1, u), z_cap))
            if in1:
                clipped.append((x1, z1))
            elif in0 and not in1:
                u = (z_cap - z0) / (z1 - z0 + 1e-9)
                clipped.append((lerp(x0, x1, u), z_cap))
                break
        if len(clipped) < 2:
            return []
        dists = [0.0]
        for i in range(1, len(clipped)):
            dists.append(dists[-1] + math.hypot(clipped[i][0] - clipped[i - 1][0], clipped[i][1] - clipped[i - 1][1]))
        total = dists[-1]
        out = []
        idx = 0
        for k in range(nt + 1):
            target = (k / nt) * total
            while idx < len(dists) - 2 and dists[idx + 1] < target:
                idx += 1
            seg = dists[idx + 1] - dists[idx]
            u = (target - dists[idx]) / (seg + 1e-9)
            out.append((lerp(clipped[idx][0], clipped[idx + 1][0], u), lerp(clipped[idx][1], clipped[idx + 1][1], u)))
        return out

    for layer_idx, (r_in, r_out, z_off, mat_i) in enumerate(layers):
        z_plane = Z_CUT - 0.015 + z_off
        arc_out = sample_lamella_arc(r_out, z_plane)
        arc_in = sample_lamella_arc(r_in, z_plane)
        if not arc_out or not arc_in:
            continue

        rings = []
        n_a = nt + 1
        # Closed horizontal loop: outer[0..nt] -> inner[nt..0]
        total_loop = 2 * n_a
        for iy in range(ny + 1):
            fy = iy / ny
            y = lerp(-half_h, half_h, fy)
            # Gentle physiological barrel-bulge of disc annulus at mid-height
            bulge = 1.0 + 0.062 * math.sin(fy * math.pi)
            # Alternating +-30 degree oblique collagen fiber ridges sculpted directly in 3D geometry!
            ply_sign = 1.0 if (layer_idx % 2 == 0) else -1.0
            ring = []
            for k in range(n_a):
                x, z = arc_out[k]
                u_arc = k / nt
                fiber_bump = 0.0085 * math.sin(u_arc * 36.0 + ply_sign * fy * 16.0) * math.sin(fy * math.pi)
                # Slightly round front cutaway edges for soft light catch
                edge_z = 0.006 * math.sin(fy * math.pi) if (k == 0 or k == nt) else 0.0
                ring.append(bm.verts.new(Vector((
                    x * bulge + fiber_bump * (x / (math.hypot(x, z) + 1e-5)),
                    y,
                    z * (1.0 + 0.036 * math.sin(fy * math.pi)) + edge_z + fiber_bump * 0.6,
                ))))
            for k in range(nt, -1, -1):
                x, z = arc_in[k]
                ring.append(bm.verts.new(Vector((x * bulge, y, z * (1.0 + 0.024 * math.sin(fy * math.pi))))))
            rings.append(ring)

        for iy in range(ny):
            rA, rB = rings[iy], rings[iy + 1]
            for j in range(total_loop):
                jn = (j + 1) % total_loop
                bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = mat_i

        # Top & bottom caps for each concentric lamella
        for iy_end, flip in ((0, True), (ny, False)):
            rE = rings[iy_end]
            for k in range(nt):
                o0, o1 = rE[k], rE[k + 1]
                i1, i0 = rE[total_loop - 1 - (k + 1)], rE[total_loop - 1 - k]
                if flip:
                    bm.faces.new((o1, o0, i0, i1)).material_index = mat_i
                else:
                    bm.faces.new((o0, o1, i1, i0)).material_index = mat_i

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Annulus_Fibrosus_Rings")
    bm.to_mesh(mesh)
    bm.free()

    def annulus_vcol(co, nrm, mi):
        # Alternating +-30 degree oblique criss-cross collagen fiber bands on each lamella!
        r = math.hypot(co.x, co.z)
        ang = math.atan2(co.z, co.x)
        sign = 1.0 if mi == 0 else -1.0
        fibers = 0.075 * math.sin(ang * 24.0 + sign * co.y * 44.0)
        rings_grad = smoothstep(0.35, 0.88, r)
        # Subtle warm-coral biomechanical stress hint at the posterolateral (+X, +Z) vulnerable corner
        post_hint = smoothstep(0.45, 0.82, co.x) * smoothstep(-0.05, 0.25, co.z)
        base = clamp(lerp(0.86, 0.99, rings_grad) + fibers, 0.76, 1.0)
        return (
            clamp(base + 0.04 * post_hint, 0.0, 1.0),
            clamp(base * 0.96 - 0.06 * post_hint, 0.0, 1.0),
            clamp(base * 0.90 - 0.09 * post_hint, 0.0, 1.0),
        )

    apply_vertex_color_fn(mesh, annulus_vcol)

    obj = bpy.data.objects.new("Annulus_Fibrosus_Rings", mesh)
    obj.location = Vector((X_BODY, 0.0, 0.0))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_annulus_outer)
    obj.data.materials.append(mat_annulus_inner)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 5. Nucleus_Pulposus_Gel (Hydrated Proteoglycan Sponge Cushion)
# =============================================================================

def build_nucleus_pulposus(mat_nucleus):
    """
    Plump, translucent aquamarine proteoglycan gel cushion nestled inside the innermost
    Annulus Fibrosus ring (world center at [-0.46, 0.0, 0.0], slightly posterior to vertebral center,
    matching true lumbar anatomy!).
    """
    bm = bmesh.new()
    u_steps = 48
    v_steps = 30
    rx, ry, rz = 0.41, 0.235, 0.37

    rings = []
    for iv in range(1, v_steps):
        phi = lerp(-0.5 * math.pi, 0.5 * math.pi, iv / v_steps)
        cp = math.cos(phi)
        sp = math.sin(phi)
        # Slightly pillowed top & bottom so it sits flush against both cartilaginous endplates
        y = ry * math.copysign(abs(sp) ** 0.80, sp)
        ring = []
        for iu in range(u_steps):
            th = (iu / u_steps) * math.tau
            x = rx * cp * math.cos(th)
            z = rz * cp * math.sin(th)
            # Gentle organic gel cushion contour & convex gleaming cutaway meniscus toward +Z
            if z > Z_CUT + 0.02:
                z = Z_CUT + 0.02 + (z - (Z_CUT + 0.02)) * 0.42
            ripple = 1.0 + 0.028 * math.sin(th * 4.0 + phi * 3.0) + 0.012 * math.cos(th * 7.0 - phi * 5.0)
            ring.append(bm.verts.new(Vector((x * ripple, y, z * ripple))))
        rings.append(ring)

    v_bot = bm.verts.new(Vector((0.0, -ry, 0.0)))
    v_top = bm.verts.new(Vector((0.0,  ry, 0.0)))

    for iv in range(len(rings) - 1):
        rA, rB = rings[iv], rings[iv + 1]
        for iu in range(u_steps):
            iun = (iu + 1) % u_steps
            bm.faces.new((rA[iu], rA[iun], rB[iun], rB[iu])).material_index = 0
    for iu in range(u_steps):
        iun = (iu + 1) % u_steps
        bm.faces.new((v_bot, rings[0][iun], rings[0][iu])).material_index = 0
        bm.faces.new((rings[-1][iu], rings[-1][iun], v_top)).material_index = 0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Nucleus_Pulposus_Gel")
    bm.to_mesh(mesh)
    bm.free()

    def gel_vcol(co, nrm, mi):
        # Luminous hydrated core gradient
        r = math.hypot(co.x / rx, co.y / ry)
        glow = clamp(1.0 - 0.18 * r, 0.80, 1.0)
        return (glow * 0.88, glow * 0.98, glow)

    apply_vertex_color_fn(mesh, gel_vcol)

    obj = bpy.data.objects.new("Nucleus_Pulposus_Gel", mesh)
    obj.location = Vector((-0.46, 0.0, 0.0))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_nucleus)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 6. Herniation_Extrusion_Lobe (Posterolateral Nuclear Herniation & Tear Collar)
# =============================================================================

def build_herniation_extrusion(mat_hernia_gel, mat_tear_collar):
    """
    Teardrop / mushroom-shaped posterolateral nuclear herniation lobe anchored right at the
    posterior-lateral annular fissure (origin [0.24, 0.0, 0.16]).
    At full scale (1.0), its plump rounded head reaches world (+0.62, -0.03, +0.29),
    visibly pressing onto the exiting lumbar nerve root!
    In Three.js, normal posture scales it cleanly down to ~0.06 so it's tucked neatly away;
    flexion/slouching expands it smoothly outward along the posterolateral corridor.
    """
    bm = bmesh.new()

    # Path in local space from origin (0,0,0) -> posterolateral head (+0.38, -0.03, +0.13)
    pts = [
        Vector((-0.06,  0.00, -0.02)),
        Vector(( 0.04,  0.00,  0.02)),
        Vector(( 0.14, -0.01,  0.05)),
        Vector(( 0.24, -0.02,  0.09)),
        Vector(( 0.34, -0.03,  0.12)),
    ]
    # Narrow fissure neck expanding into a pressurized herniated dome!
    rn = [0.085, 0.078, 0.105, 0.142, 0.115]
    rb = [0.095, 0.085, 0.115, 0.155, 0.125]
    add_elliptical_tube(bm, pts, rn, rb, ring_steps=20, mat_idx=0, cap_start=True, cap_end=True)

    # Inflamed crimson-coral torn annular fissure collar hugging the exit neck
    collar_pts = [
        Vector((0.02, 0.00, 0.01)),
        Vector((0.08, -0.005, 0.03)),
        Vector((0.12, -0.01, 0.045)),
    ]
    add_elliptical_tube(
        bm, collar_pts, [0.115, 0.122, 0.105], [0.125, 0.132, 0.115],
        ring_steps=18, mat_idx=1, cap_start=True, cap_end=True
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Herniation_Extrusion_Lobe")
    bm.to_mesh(mesh)
    bm.free()

    def hernia_vcol(co, nrm, mi):
        if mi == 1:
            return (0.98, 0.85, 0.80)
        # Transition from hydrated aqua-teal neck toward pressurized amber-coral tip
        t = smoothstep(0.05, 0.36, co.x)
        return (lerp(0.84, 1.00, t), lerp(0.98, 0.82, t), lerp(1.00, 0.74, t))

    apply_vertex_color_fn(mesh, hernia_vcol)

    obj = bpy.data.objects.new("Herniation_Extrusion_Lobe", mesh)
    obj.location = Vector((0.24, 0.0, 0.16))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_hernia_gel)
    obj.data.materials.append(mat_tear_collar)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 7. Spinal_Cord_Dural_Sac (Dural Sleeve + Golden Cauda Equina Rootlets)
# =============================================================================

def build_spinal_cord_dural_sac(mat_dura, mat_cauda_gold):
    """
    Descending lumbar dural sac inside the spinal canal (world center at [0.74, 0.0, -0.04]),
    with an open front window exposing delicately sculpted golden cauda equina nerve bundles!
    """
    bm = bmesh.new()

    # A. Outer Cutaway Dural Sleeve (C-shaped sheath open toward +Z so cauda equina shows inside!)
    ny = 26
    nt = 22
    r_out = 0.225
    r_in = 0.192
    rings = []
    n_a = nt + 1
    total_loop = 2 * n_a

    for iy in range(ny + 1):
        fy = iy / ny
        y = lerp(-1.55, 1.55, fy)
        # Subtle lumbar lordotic S-curve matching the spinal canal
        x_curve = 0.045 * math.cos((y / 1.55) * 0.5 * math.pi)
        ring = []
        # Outer arc: open front window around theta = +pi/2 (+Z) -> cover theta from 0.82*pi to 2.18*pi
        for it in range(n_a):
            th = lerp(0.76 * math.pi, 2.24 * math.pi, it / nt)
            ring.append(bm.verts.new(Vector((x_curve + r_out * math.cos(th), y, r_out * math.sin(th)))))
        for it in range(nt, -1, -1):
            th = lerp(0.76 * math.pi, 2.24 * math.pi, it / nt)
            ring.append(bm.verts.new(Vector((x_curve + r_in * math.cos(th), y, r_in * math.sin(th)))))
        rings.append(ring)

    for iy in range(ny):
        rA, rB = rings[iy], rings[iy + 1]
        for j in range(total_loop):
            jn = (j + 1) % total_loop
            bm.faces.new((rA[j], rA[jn], rB[jn], rB[j])).material_index = 0

    for iy_end, flip in ((0, True), (ny, False)):
        rE = rings[iy_end]
        for k in range(nt):
            o0, o1 = rE[k], rE[k + 1]
            i1, i0 = rE[total_loop - 1 - (k + 1)], rE[total_loop - 1 - k]
            if flip:
                bm.faces.new((o1, o0, i0, i1)).material_index = 0
            else:
                bm.faces.new((o0, o1, i1, i0)).material_index = 0

    # B. Sculpted Cauda Equina Nerve Fiber Strands descending inside the dural sac!
    strand_offsets = [
        (-0.075,  0.045, 0.046),
        ( 0.000,  0.068, 0.048),
        ( 0.075,  0.045, 0.046),
        (-0.045, -0.042, 0.045),
        ( 0.045, -0.042, 0.045),
        ( 0.000,  0.000, 0.052),
    ]
    for s_idx, (ox, oz, rad) in enumerate(strand_offsets):
        pts = []
        for k in range(13):
            fy = k / 12.0
            y = lerp(-1.52, 1.52, fy)
            x_curve = 0.045 * math.cos((y / 1.55) * 0.5 * math.pi)
            sway_x = 0.014 * math.sin(fy * math.tau + s_idx * 1.1)
            sway_z = 0.012 * math.cos(fy * math.tau + s_idx * 0.9)
            pts.append(Vector((x_curve + ox + sway_x, y, oz + sway_z)))
        add_elliptical_tube(bm, pts, [rad] * len(pts), [rad] * len(pts), ring_steps=10, mat_idx=1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Spinal_Cord_Dural_Sac")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Spinal_Cord_Dural_Sac", mesh)
    obj.location = Vector((0.74, 0.0, -0.04))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_dura)
    obj.data.materials.append(mat_cauda_gold)
    smooth_mesh(obj)
    return obj


# =============================================================================
# 8. Nerve_Root_Sciatic (Exiting Lumbar Nerve Root + DRG + Sciatic Branch)
# =============================================================================

def build_nerve_root_sciatic(mat_nerve_root):
    """
    Exiting L4-L5 lumbar spinal nerve root emerging from the anterolateral dural sac
    (origin [0.68, 0.18, 0.10]), passing right across the posterolateral disc impingement zone
    at world (+0.64, -0.04, +0.31), swelling into an authentic ovoid Dorsal Root Ganglion (DRG),
    and branching downward as the sciatic nerve root!
    """
    bm = bmesh.new()

    # Local coordinates relative to origin [0.68, 0.18, 0.10]
    # World contact zone (+0.64, -0.04, +0.31) -> local (-0.04, -0.22, +0.21)
    ctrl_pts = [
        Vector(( 0.02,  0.14, -0.06)),  # Emerges smoothly from dural sac
        Vector((-0.02,  0.00,  0.08)),  # Exiting root sleeve
        Vector((-0.04, -0.22,  0.21)),  # Posterolateral disc impingement contact zone!
        Vector(( 0.04, -0.46,  0.30)),  # Dorsal Root Ganglion (DRG) ovoid swelling
        Vector(( 0.16, -0.78,  0.37)),  # Mixed spinal nerve exiting foramen
        Vector(( 0.28, -1.14,  0.42)),  # Descending sciatic trunk
        Vector(( 0.36, -1.48,  0.46)),  # Lower sciatic continuation
    ]
    pts = [catmull_rom_sample(ctrl_pts, i / 36.0) for i in range(37)]
    radii_n = []
    radii_b = []
    for i in range(37):
        t = i / 36.0
        # Plump ovoid Dorsal Root Ganglion swelling right around t ≈ 0.48 + subtle perineurial sleeve taper
        drg = 0.050 * math.exp(-((t - 0.48) / 0.11) ** 2)
        cuff = 0.016 * math.exp(-((t - 0.08) / 0.07) ** 2)
        base_r = lerp(0.066, 0.056, t) + drg + cuff
        radii_n.append(base_r)
        radii_b.append(base_r * 0.92)

    add_elliptical_tube(bm, pts, radii_n, radii_b, ring_steps=22, mat_idx=0, cap_start=True, cap_end=True)

    # Secondary posterior ramus twig branching cleanly posteriorly below the DRG for atlas realism
    ramus_ctrl = [
        Vector((0.12, -0.66, 0.34)),
        Vector((0.36, -0.80, 0.36)),
        Vector((0.58, -0.96, 0.32)),
    ]
    ramus_pts = [catmull_rom_sample(ramus_ctrl, i / 12.0) for i in range(13)]
    add_elliptical_tube(
        bm, ramus_pts,
        [lerp(0.040, 0.022, i / 12.0) for i in range(13)],
        [lerp(0.038, 0.020, i / 12.0) for i in range(13)],
        ring_steps=12, mat_idx=0, cap_start=True, cap_end=True
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Nerve_Root_Sciatic")
    bm.to_mesh(mesh)
    bm.free()

    def nerve_vcol(co, nrm, mi):
        # Warm neural gold epineurium with subtle longitudinal fascicle sheen
        fasc = 0.04 * math.sin(co.y * 36.0 + co.x * 16.0)
        # Brighter golden highlight over the DRG swelling
        drg_glow = 0.06 * math.exp(-((co.y + 0.46) / 0.22) ** 2)
        v = clamp(0.92 + fasc + drg_glow, 0.84, 1.0)
        return (v, v * 0.94, v * 0.78)

    apply_vertex_color_fn(mesh, nerve_vcol)

    obj = bpy.data.objects.new("Nerve_Root_Sciatic", mesh)
    obj.location = Vector((0.68, 0.18, 0.10))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_nerve_root)
    smooth_mesh(obj)
    return obj


# =============================================================================
# Master Builder + Diagnostics + Studio Preview Render
# =============================================================================

def build_spine(output_path: str, preview_path: str | None = None):
    clear_scene()

    # Style A Anatomical Atlas Materials (Warm Archival Ivory + Sandstone Marrow + Aquamarine Gel + Neural Gold)
    mat_cortical = make_material(
        "Mat_Bone_Cortical",
        hex_rgb("#EFE6D5"),
        roughness=0.40, coat=0.18, coat_roughness=0.26,
        use_vertex_color=True,
    )
    mat_marrow = make_material(
        "Mat_Bone_Trabecular",
        hex_rgb("#DBB89A"),
        roughness=0.58, coat=0.06,
        use_vertex_color=True,
    )
    mat_endplate = make_material(
        "Mat_Cartilage_Endplate",
        hex_rgb("#B3CBD0"),
        roughness=0.26, coat=0.44, coat_roughness=0.16,
        use_vertex_color=True,
    )

    mat_ligament = make_material(
        "Mat_Ligament_Parchment",
        hex_rgb("#EAE0CC"),
        roughness=0.44, coat=0.16,
    )
    mat_flavum = make_material(
        "Mat_Ligament_Flavum",
        hex_rgb("#D5B46A"),
        roughness=0.42, coat=0.18,
    )

    mat_annulus_outer = make_material(
        "Mat_Annulus_Outer",
        hex_rgb("#E7DAC2"),
        roughness=0.38, coat=0.24, coat_roughness=0.22,
        use_vertex_color=True,
    )
    mat_annulus_inner = make_material(
        "Mat_Annulus_Inner",
        hex_rgb("#D8C6A8"),
        roughness=0.42, coat=0.20, coat_roughness=0.24,
        use_vertex_color=True,
    )

    mat_nucleus = make_material(
        "Mat_Nucleus_Gel",
        hex_rgb("#4CA2B6"),
        roughness=0.14, alpha=0.80, coat=0.72, coat_roughness=0.09,
        emission=hex_rgb("#5CB6C9"), emission_strength=0.10,
        use_vertex_color=True,
    )

    mat_hernia_gel = make_material(
        "Mat_Herniation_Gel",
        hex_rgb("#D4684B"),
        roughness=0.18, alpha=0.88, coat=0.64, coat_roughness=0.12,
        emission=hex_rgb("#DC5A3F"), emission_strength=0.12,
        use_vertex_color=True,
    )
    mat_tear_collar = make_material(
        "Mat_Annular_Tear_Collar",
        hex_rgb("#B84A39"),
        roughness=0.34, coat=0.32,
        emission=hex_rgb("#C84E3C"), emission_strength=0.08,
        use_vertex_color=True,
    )

    mat_dura = make_material(
        "Mat_Dura_Sleeve",
        hex_rgb("#EFE5D1"),
        roughness=0.38, coat=0.22,
    )
    mat_cauda_gold = make_material(
        "Mat_Cauda_Gold",
        hex_rgb("#E6C56F"),
        roughness=0.32, coat=0.32,
    )
    mat_nerve_root = make_material(
        "Mat_Nerve_Root_Gold",
        hex_rgb("#E3BE5C"),
        roughness=0.28, coat=0.38, coat_roughness=0.18,
        emission=hex_rgb("#D9A63B"), emission_strength=0.05,
        use_vertex_color=True,
    )

    # Build Exact 8 Named Meshes
    build_vertebra("Vertebra_L4_Upper", True, mat_cortical, mat_marrow, mat_endplate)
    build_vertebra("Vertebra_L5_Lower", False, mat_cortical, mat_marrow, mat_endplate)
    build_ligaments(mat_ligament, mat_flavum)
    build_annulus_fibrosus(mat_annulus_outer, mat_annulus_inner)
    build_nucleus_pulposus(mat_nucleus)
    build_herniation_extrusion(mat_hernia_gel, mat_tear_collar)
    build_spinal_cord_dural_sac(mat_dura, mat_cauda_gold)
    build_nerve_root_sciatic(mat_nerve_root)

    # Diagnostics
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    total_tris = 0
    print(f"[NH MNK] Spine Mesh Count = {len(mesh_objs)}")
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
        f"[NH MNK] Spine BBox: min=({min_v.x:.3f},{min_v.y:.3f},{min_v.z:.3f}) "
        f"max=({max_v.x:.3f},{max_v.y:.3f},{max_v.z:.3f}) "
        f"dims=({dims.x:.3f} x {dims.y:.3f} x {dims.z:.3f}) center=({center.x:.3f},{center.y:.3f},{center.z:.3f}) "
        f"total_tris={total_tris}"
    )

    # Export Clean GLB (export_yup=False -> Blender XYZ = Three.js XYZ)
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
    print(f"[NH MNK] Exported Spine GLB -> {output_path} ({size_kb:.1f} KB)")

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
    """Fast headless Cycles studio preview (front + 35-deg oblique) on #F6F5F0 warm paper."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 880
    scene.render.resolution_y = 760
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

    add_area_light("KeyLight",  ( 3.8,  3.6,  5.8), (0.15, 0.0, 0.0), 340.0, 4.2, "#FFF7EC")
    add_area_light("FillLight", (-4.8, -0.5,  5.0), (0.15, 0.0, 0.0), 170.0, 5.2, "#E4F1F6")
    add_area_light("RimLight",  ( 0.4,  4.4, -4.8), (0.15, 0.0, 0.0), 210.0, 4.2, "#FDEBD6")

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = -0.10

    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
    target = Vector((0.12, -0.02, 0.0))

    # 1. Front cutaway view (+Z)
    cam_obj.matrix_world = look_at_y_up(Vector((0.15, 0.15, 6.8)), target)
    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Spine Front Preview -> {preview_path}")

    # 2. 35-degree oblique view
    root, ext = os.path.splitext(preview_path)
    oblique_path = f"{root}_oblique{ext}"
    cam_obj.matrix_world = look_at_y_up(Vector((3.75, 1.45, 5.65)), target)
    scene.render.filepath = oblique_path
    bpy.ops.render.render(write_still=True)
    print(f"[NH MNK] Rendered Spine Oblique Preview -> {oblique_path}")


if __name__ == "__main__":
    argv = sys.argv
    out = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "public", "models", "spine.glb")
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
    build_spine(out, preview_path=preview)
