"""Headless Blender 3.6 baker for Brandywine Falls gorge assets (dist/models-gorge.js)."""
import bmesh, bpy, math, os, random, struct, zlib, base64, json
from math import sqrt, cos, sin, tau
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

def clamp_rgb(r, g, b):
    return (max(0, min(255, round(r))), max(0, min(255, round(g))), max(0, min(255, round(b))))

def face_normal(p0, p1, p2):
    ax, ay, az = p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]
    bx, by, bz = p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]
    nx, ny, nz = ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx
    nl = max(1e-6, sqrt(nx * nx + ny * ny + nz * nz))
    return (nx / nl, ny / nl, nz / nl)

def add_tri(out, p0, p1, p2, rgb):
    out.append(([p0, p1, p2], rgb, face_normal(p0, p1, p2)))

def add_quad(out, p0, p1, p2, p3, rgb):
    add_tri(out, p0, p1, p2, rgb)
    add_tri(out, p0, p2, p3, rgb)

def add_box(out, cx, cy, cz, sx, sy, sz, rgb, top_rgb=None):
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    c = [(cx + dx, cy + dy, cz + dz) for dz in (-hz, hz) for dy in (-hy, hy) for dx in (-hx, hx)]
    tr = top_rgb or clamp_rgb(rgb[0] * 1.08, rgb[1] * 1.08, rgb[2] * 1.06)
    dr = clamp_rgb(rgb[0] * 0.80, rgb[1] * 0.80, rgb[2] * 0.80)
    add_quad(out, c[4], c[5], c[7], c[6], rgb)       # +Z front
    add_quad(out, c[1], c[0], c[2], c[3], dr)        # -Z back
    add_quad(out, c[5], c[1], c[3], c[7], rgb)       # +X right
    add_quad(out, c[0], c[4], c[6], c[2], dr)        # -X left
    add_quad(out, c[6], c[7], c[3], c[2], tr)        # +Y top
    add_quad(out, c[0], c[1], c[5], c[4], dr)        # -Y bot

def add_rod(out, a, b, rad, rgb, sides=6):
    va, vb = Vector(a), Vector(b)
    axis = vb - va
    if axis.length < 1e-4:
        return
    z = axis.normalized()
    up = Vector((0, 1, 0)) if abs(z.y) < 0.92 else Vector((1, 0, 0))
    u = up.cross(z).normalized()
    v = z.cross(u).normalized()
    ring_a = [tuple(va + (u * cos(i * tau / sides) + v * sin(i * tau / sides)) * rad) for i in range(sides)]
    ring_b = [tuple(vb + (u * cos(i * tau / sides) + v * sin(i * tau / sides)) * rad) for i in range(sides)]
    for i in range(sides):
        j = (i + 1) % sides
        sh = 0.82 + 0.24 * max(0.0, sin(i * tau / sides))
        col = clamp_rgb(rgb[0] * sh, rgb[1] * sh, rgb[2] * sh)
        add_quad(out, ring_a[i], ring_a[j], ring_b[j], ring_b[i], col)

def add_hex_col(out, cx, cz, y0, y1, r, base_rgb, rng):
    ang0 = rng.uniform(-0.22, 0.22)
    pts0, pts1 = [], []
    for k in range(6):
        a = ang0 + k * tau / 6
        rr = r * rng.uniform(0.90, 1.08)
        pts0.append((cx + cos(a) * rr, y0, cz + sin(a) * rr))
        pts1.append((cx + cos(a) * rr * rng.uniform(0.95, 1.03), y1, cz + sin(a) * rr * rng.uniform(0.95, 1.03)))
    for k in range(6):
        j = (k + 1) % 6
        # Only emit front-facing and side faces (+Z visible side + crevices)
        fn = face_normal(pts0[k], pts1[k], pts1[j])
        if fn[2] < -0.35:
            continue
        sh = (0.72 + 0.36 * max(0.0, fn[2]) + 0.14 * fn[0]) * rng.uniform(0.90, 1.08)
        add_quad(out, pts0[k], pts1[k], pts1[j], pts0[j], clamp_rgb(*(c * sh for c in base_rgb)))
    tc = (cx, y1 + rng.uniform(0.05, 0.28), cz)
    trgb = clamp_rgb(base_rgb[0] * 1.18 + 8, base_rgb[1] * 1.15 + 6, base_rgb[2] * 1.08)
    for k in range(6):
        j = (k + 1) % 6
        add_tri(out, pts1[k], tc, pts1[j], trgb)

def build_basalt_cliff():
    # ~18.2m wide x 62m tall concave arc segment (+Z = front face into gorge bowl)
    rng = random.Random(51013)
    faces = []
    # Back solid dark curtain so zero slivers of sky peek between columns
    nx_b, ny_b = 6, 4
    for j in range(ny_b):
        for i in range(nx_b):
            def bpt(ii, jj):
                u = ii / nx_b; x = -9.4 + u * 18.8
                y = jj / ny_b * 56.0
                return (x, y, -0.022 * x * x - 1.35)
            add_quad(faces, bpt(i, j), bpt(i + 1, j), bpt(i + 1, j + 1), bpt(i, j + 1), (34, 37, 41))
    # Two tiers of vertical hexagonal dark basalt columns (y=17..37 and y=35..54.5)
    for tier, (yb, yt, z_bias, col_step) in enumerate(((16.0, 38.0, 0.85, 1.02), (35.5, 54.4, -0.15, 0.96))):
        n_cols = int(18.6 / col_step)
        for i in range(n_cols + 1):
            x = -9.15 + i * (18.3 / n_cols) + rng.uniform(-0.08, 0.08)
            zc = -0.022 * x * x + z_bias + rng.uniform(-0.52, 0.58)
            y0 = yb + rng.uniform(-1.5, 1.8)
            y1 = yt + rng.uniform(-1.4, 1.1)
            r = col_step * rng.uniform(0.56, 0.66)
            base = (rng.randint(39, 63), rng.randint(42, 67), rng.randint(46, 72))
            if tier == 1 and y1 > 51.0:
                # Subtle wet shadow band directly beneath overhanging caprock
                base = clamp_rgb(base[0] * 0.80, base[1] * 0.84, base[2] * 0.86)
            add_hex_col(faces, x, zc, y0, y1, r, base, rng)
    # Fractured horizontal lava-flow ledges dividing upper & lower column bands
    for i in range(9):
        lx = -8.6 + i * 2.15 + rng.uniform(-0.2, 0.2)
        lz = -0.022 * lx * lx + rng.uniform(0.65, 1.45)
        ly = 36.6 + rng.uniform(-1.3, 1.1)
        rgb = (rng.randint(68, 92), rng.randint(66, 88), rng.randint(62, 82))
        add_box(faces, lx, ly, lz, 2.55, rng.uniform(1.6, 2.8), rng.uniform(1.8, 2.9), rgb, (82, 92, 68))
    # Pale weathered ochre-tan caprock rim overhang (y=54..62m) with mossy plateau lip
    for i in range(10):
        cx = -9.0 + (i + 0.5) * 1.8 + rng.uniform(-0.14, 0.14)
        cz = -0.022 * cx * cx + rng.uniform(0.15, 0.85)
        h = rng.uniform(6.4, 8.2)
        ch = 54.0 + h * 0.5 + rng.uniform(-0.5, 0.4)
        front_c = (rng.randint(156, 178), rng.randint(142, 162), rng.randint(120, 138))
        top_c = (rng.randint(76, 98), rng.randint(90, 108), rng.randint(58, 72))
        add_box(faces, cx, ch, cz - 1.35, 2.25, h, 5.2, front_c, top_c)
        # Mossy overhang lip rock accent
        add_box(faces, cx, 53.9 + rng.uniform(-0.3, 0.4), cz + 1.05, 1.95, rng.uniform(0.9, 1.4), 1.45,
                (rng.randint(52, 66), rng.randint(62, 74), rng.randint(46, 56)))
    # Sloped dark volcanic talus scree apron (y=0..22m, flaring forward to z=+15m)
    nx_t, ny_t = 10, 6
    grid = []
    for j in range(ny_t + 1):
        row = []
        v = j / ny_t
        for i in range(nx_t + 1):
            u = i / nx_t
            x = -9.4 + u * 18.8
            y = v * 21.5 + rng.uniform(-0.65, 0.65) * (1.0 - abs(v - 0.5) * 1.8)
            z_base = -0.022 * x * x
            z = z_base + (1.0 - v) ** 1.18 * 15.8 + 1.2 + rng.uniform(-0.75, 0.95) * (1.0 if 0 < j < ny_t else 0.35)
            row.append((x, y, z))
        grid.append(row)
    for j in range(ny_t):
        for i in range(nx_t):
            p00, p10, p11, p01 = grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]
            c1 = (rng.randint(33, 52), rng.randint(36, 55), rng.randint(40, 60))
            c2 = (rng.randint(35, 56), rng.randint(38, 58), rng.randint(42, 62))
            if (i + j) % 2:
                add_tri(faces, p00, p10, p11, c1); add_tri(faces, p00, p11, p01, c2)
            else:
                add_tri(faces, p00, p10, p01, c1); add_tri(faces, p10, p11, p01, c2)
    return faces

def build_lookout():
    # 6.5m wide x 4.2m deep cantilevered BC Parks cedar & galvanized-steel deck (deck top y=0)
    rng = random.Random(52013)
    faces = []
    steel = (118, 122, 123)
    steel_dark = (84, 88, 90)
    cedar_rail = (146, 108, 72)
    conc = (132, 128, 120)
    # 16 cedar deck planks running along X with subtle plank gaps & grain variation
    n_planks = 16
    plank_d = 4.2 / n_planks
    for i in range(n_planks):
        cz = -2.1 + (i + 0.5) * plank_d
        c = (rng.randint(134, 158), rng.randint(98, 118), rng.randint(66, 84))
        add_box(faces, 0.0, -0.028, cz, 6.42, 0.056, plank_d - 0.022, c)
    # Galvanized steel perimeter edge C-channel beams & interior joists
    add_box(faces, 0.0, -0.16, 2.04, 6.52, 0.24, 0.14, steel)
    add_box(faces, 0.0, -0.16, -2.04, 6.52, 0.24, 0.14, steel)
    for sx in (-3.21, 3.21):
        add_box(faces, sx, -0.16, 0.0, 0.14, 0.24, 4.22, steel)
    for jx in (-1.62, 0.0, 1.62):
        add_box(faces, jx, -0.18, 0.0, 0.11, 0.20, 3.96, steel_dark)
    # Cantilevered angled steel strut supports & rear concrete abutment piers
    for sx in (-2.25, 2.25):
        add_rod(faces, (sx, -2.35, -1.75), (sx, -0.22, 1.82), 0.095, steel, 6)
        add_rod(faces, (sx, -2.45, -1.80), (sx, -0.22, -1.80), 0.105, steel_dark, 6)
        add_rod(faces, (sx, -1.45, -1.78), (sx, -0.22, 0.15), 0.068, steel_dark, 5)
        add_box(faces, sx, -2.55, -1.80, 0.62, 0.42, 0.62, conc)
    # Cross sway bracing between rear support legs
    add_rod(faces, (-2.25, -2.15, -1.80), (2.25, -0.60, -1.80), 0.042, steel_dark, 5)
    add_rod(faces, (2.25, -2.15, -1.80), (-2.25, -0.60, -1.80), 0.042, steel_dark, 5)
    # Perimeter steel railing posts (front +Z and both sides ±X; rear -Z open for trail)
    posts = [(-3.16, 2.02), (-1.58, 2.02), (0.0, 2.02), (1.58, 2.02), (3.16, 2.02),
             (-3.16, 0.0), (-3.16, -1.98), (3.16, 0.0), (3.16, -1.98)]
    for px, pz in posts:
        add_box(faces, px, 0.56, pz, 0.085, 1.12, 0.085, steel)
        add_box(faces, px, 0.02, pz, 0.16, 0.04, 0.16, steel_dark)
    # Wide cedar top handrail on front & sides
    add_box(faces, 0.0, 1.14, 2.02, 6.50, 0.065, 0.17, cedar_rail)
    for sx in (-3.16, 3.16):
        add_box(faces, sx, 1.14, 0.02, 0.17, 0.065, 4.12, cedar_rail)
    # 3 horizontal galvanized-steel tension cables on front & both sides
    for ry in (0.30, 0.57, 0.84):
        add_rod(faces, (-3.16, ry, 2.02), (3.16, ry, 2.02), 0.016, (158, 162, 163), 5)
        add_rod(faces, (-3.16, ry, -1.98), (-3.16, ry, 2.02), 0.016, (158, 162, 163), 5)
        add_rod(faces, (3.16, ry, -1.98), (3.16, ry, 2.02), 0.016, (158, 162, 163), 5)
    return faces

def fractured_basalt(cx, y0, cz, rx, ry, rz, seed, cuts=8):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    rng = random.Random(seed)
    u = rng.uniform
    lean, skew = u(-0.28, 0.28), u(-0.18, 0.18)
    for v in bm.verts:
        x, y, z = v.co
        v.co = (rx * (x + lean * y), ry * y, rz * (z + skew * y))
    for i in range(cuts):
        a = (i + u(-0.3, 0.3)) * tau / max(1, cuts - 2)
        n = Vector((0, 1 if i == 0 else -1, 0)) if i < 2 else Vector((cos(a), u(-0.8, 0.8), sin(a))).normalized()
        normal = Vector((n.x / rx, n.y / ry, n.z / rz)).normalized()
        d = max(v.co.dot(normal) for v in bm.verts) * u(0.62, 0.84)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=normal * d,
                               plane_no=normal, clear_outer=True, use_snap_center=False)
        rim = [e for e in bm.edges if e.is_boundary]
        if rim:
            bmesh.ops.holes_fill(bm, edges=rim, sides=0)
    lo = [min(v.co[k] for v in bm.verts) for k in range(3)]
    hi = [max(v.co[k] for v in bm.verts) for k in range(3)]
    for v in bm.verts:
        x, y, z = [(v.co[k] - lo[k]) / max(1e-5, hi[k] - lo[k]) for k in range(3)]
        v.co = (cx + rx * (2 * x - 1), y0 + 2 * ry * y, cz + rz * (2 * z - 1))
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    faces = []
    for f in bm.faces:
        ny = f.normal.y
        base = (rng.randint(35, 58), rng.randint(39, 63), rng.randint(43, 68))
        if ny > 0.56 and rng.random() < 0.65:
            m = (ny - 0.56) * 1.4
            rgb = clamp_rgb(base[0] * (1 - m) + 64 * m, base[1] * (1 - m) + 84 * m, base[2] * (1 - m) + 52 * m)
        else:
            ao = 1.0 + 0.38 * min(0.0, ny) + 0.14 * max(0.0, ny)
            rgb = clamp_rgb(base[0] * ao, base[1] * ao, base[2] * ao)
        faces.append(([tuple(v.co) for v in f.verts], rgb, tuple(f.normal)))
    bm.free()
    return faces

def build_boulders():
    out = []
    for i, p in enumerate([(-0.35, -0.18, 0.10, 0.95, 0.68, 0.80), (0.85, -0.16, -0.25, 0.68, 0.48, 0.58),
                           (-1.12, -0.14, -0.45, 0.54, 0.42, 0.48), (0.28, -0.12, 0.82, 0.46, 0.34, 0.40),
                           (-0.20, -0.10, -0.92, 0.38, 0.28, 0.34)]):
        out.extend(fractured_basalt(*p, 610 + i, cuts=8))
    return out

models = {'basalt_cliff_seg': build_basalt_cliff(), 'gorge_lookout': build_lookout(), 'wet_gorge_boulders': build_boulders()}
buf, meta = bytearray(), {}
for m_name, faces in models.items():
    max_coord = max(0.01, max(abs(c) for vs, _, _ in faces for p in vs for c in p))
    scale = max_coord / 32000.0
    V, idx, bounds = [], [], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for vs, (r, g, b), (nx, ny, nz) in faces:
        nl = max(1e-4, sqrt(nx * nx + ny * ny + nz * nz)); nx, ny, nz = nx / nl, ny / nl, nz / nl
        for px, py, pz in vs:
            bounds = [min(bounds[0], px), min(bounds[1], py), min(bounds[2], pz), max(bounds[3], px), max(bounds[4], py), max(bounds[5], pz)]
            V.append((max(-32767, min(32767, round(px / scale))), max(-32767, min(32767, round(py / scale))),
                      max(-32767, min(32767, round(pz / scale))), max(-127, min(127, round(nx * 127))),
                      max(-127, min(127, round(ny * 127))), max(-127, min(127, round(nz * 127))), r, g, b))
            idx.append(len(V) - 1)
    v_off = len(buf)
    for vi in V: buf.extend(struct.pack('<hhhbbbBBBx', *vi))
    if len(buf) % 4: buf.extend(b'\x00' * (4 - len(buf) % 4))
    i_off, use32 = len(buf), len(V) > 65535
    for ii in idx: buf.extend(struct.pack('<I' if use32 else '<H', ii))
    if len(buf) % 4: buf.extend(b'\x00' * (4 - len(buf) % 4))
    meta[m_name] = {'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx), 'scale': round(scale, 8), 'u32': use32, 'bounds': [round(x, 2) for x in bounds]}
    print(f"Model {m_name:20s}: verts={len(V):5d}, tris={len(idx)//3:5d}, bounds={[round(x, 2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_gorge.py
export const gorgeModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const gorgeModelsBin = "{comp}";
let _cached = null;
export async function loadGorgeModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(gorgeModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab), out = {{}};
  for (const [name, m] of Object.entries(gorgeModelsMeta)) {{
    const pos = new Float32Array(m.vCnt*3), norm = new Float32Array(m.vCnt*3), tint = new Float32Array(m.vCnt*3), uv = new Float32Array(m.vCnt*2);
    for (let i = 0; i < m.vCnt; i++) {{
      const o = m.vOff + i * 13;
      const px = dv.getInt16(o,true)*m.scale, py = dv.getInt16(o+2,true)*m.scale, pz = dv.getInt16(o+4,true)*m.scale;
      pos[i*3]=px; pos[i*3+1]=py; pos[i*3+2]=pz;
      norm[i*3]=dv.getInt8(o+6)/127; norm[i*3+1]=dv.getInt8(o+7)/127; norm[i*3+2]=dv.getInt8(o+8)/127;
      tint[i*3]=dv.getUint8(o+9)/255; tint[i*3+1]=dv.getUint8(o+10)/255; tint[i*3+2]=dv.getUint8(o+11)/255;
      uv[i*2]=(px+pz)*0.4; uv[i*2+1]=py*0.4;
    }}
    const ix = m.u32 ? new Uint32Array(ab,m.iOff,m.iCnt) : new Uint16Array(ab,m.iOff,m.iCnt);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos,3)); geo.setAttribute('normal', new T.BufferAttribute(norm,3));
    geo.setAttribute('tint', new T.BufferAttribute(tint,3)); geo.setAttribute('uv', new T.BufferAttribute(uv,2));
    geo.setIndex(new T.BufferAttribute(ix.slice(),1)); geo.computeBoundingSphere(); out[name] = geo;
  }}
  _cached = out; return out;
}}
"""
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-gorge.js')
with open(out_path, 'w', encoding='utf-8') as f: f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
