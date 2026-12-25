"""Headless Blender 3.6 baker for Porteau Cove & Wedgemount Lake camp props."""
import bmesh, bpy, math, os, random, struct, zlib, base64, json
from math import cos, sin, sqrt, tau
from mathutils import Vector, Matrix

bpy.ops.wm.read_factory_settings(use_empty=True)

def rgb_hex(h, j=0, rng=None):
    if rng and j: j = rng.randint(-j, j)
    return (max(0, min(255, ((h >> 16) & 255) + j)),
            max(0, min(255, ((h >> 8) & 255) + j)),
            max(0, min(255, (h & 255) + j)))

def emit_bm(bm, out, col_fn, triangulate=True):
    if triangulate:
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    for f in bm.faces:
        out.append(([tuple(v.co) for v in f.verts], col_fn(f), tuple(f.normal)))
    bm.free()

def add_box(out, cx, cy, cz, sx, sy, sz, color, rx=0.0, ry=0.0, rz=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    M = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((sx, sy, sz, 1))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    emit_bm(bm, out, lambda f: tuple(max(0, min(255, round(c * (0.88 + 0.14 * max(-0.5, f.normal.y))))) for c in color))

def add_rod(out, p0, p1, r0, r1, segs, color, cap=True):
    a, b = Vector(p0), Vector(p1)
    d = b - a; length = d.length
    if length < 1e-4: return
    z_ax = d / length
    up = Vector((0, 1, 0)) if abs(z_ax.y) < 0.92 else Vector((1, 0, 0))
    x_ax = up.cross(z_ax).normalized(); y_ax = z_ax.cross(x_ax).normalized()
    bm = bmesh.new()
    ring0 = [bm.verts.new(a + (x_ax * cos(i * tau / segs) + y_ax * sin(i * tau / segs)) * r0) for i in range(segs)]
    ring1 = [bm.verts.new(b + (x_ax * cos(i * tau / segs) + y_ax * sin(i * tau / segs)) * r1) for i in range(segs)]
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i]))
    if cap:
        bm.faces.new(list(reversed(ring0))); bm.faces.new(ring1)
    emit_bm(bm, out, lambda f: tuple(max(0, min(255, round(c * (0.86 + 0.16 * max(-0.4, f.normal.y))))) for c in color))

def build_pier():
    out, rng = [], random.Random(1201)
    planks = 32; length = 14.0; step = length / planks
    for i in range(planks):
        x = -(i + 0.5) * step
        c = rgb_hex(rng.choice([0x836d57, 0x8d765f, 0x957e66, 0x9b856d]), 8, rng)
        add_box(out, x, -0.055, 0.0, step - 0.045, 0.11, 3.4, c)
    for z in (-1.35, 0.0, 1.35):
        add_box(out, -7.0, -0.22, z, 14.0, 0.22, 0.18, rgb_hex(0x5b4634))
    for z in (-1.62, 1.62):
        add_box(out, -7.0, 0.06, z, 14.0, 0.12, 0.14, rgb_hex(0x745e49))
    for bx in (-1.4, -4.5, -7.5, -10.5, -13.5):
        add_box(out, bx, -0.42, 0.0, 0.26, 0.22, 3.62, rgb_hex(0x4c3c2e))
        for z in (-1.42, 1.42):
            add_rod(out, (bx, -5.5, z), (bx, 0.0, z), 0.19, 0.17, 8, rgb_hex(0x3e322a, 6, rng))
            add_box(out, bx, 0.525, z * 1.11, 0.12, 1.05, 0.12, rgb_hex(0x6e5946))
        add_rod(out, (bx, -0.4, -1.42), (bx, -3.2, 1.42), 0.085, 0.085, 6, rgb_hex(0x4a3b2e))
        add_rod(out, (bx, -0.4, 1.42), (bx, -3.2, -1.42), 0.085, 0.085, 6, rgb_hex(0x4a3b2e))
    for s in (-1, 1):
        z = s * 1.58
        add_box(out, -7.0, 1.05, z, 14.1, 0.09, 0.15, rgb_hex(0x8a725a))
        add_box(out, -7.0, 0.56, z, 14.0, 0.07, 0.08, rgb_hex(0x77624c))
    for bx in (-4.8, -12.8):
        for s in (-1, 1):
            z = s * 1.40; col = rgb_hex(0x34383d)
            add_box(out, bx, 0.03, z, 0.36, 0.06, 0.36, col)
            add_rod(out, (bx, 0.05, z), (bx, 0.42, z), 0.11, 0.095, 8, col)
            add_rod(out, (bx, 0.40, z), (bx, 0.50, z), 0.145, 0.13, 8, rgb_hex(0x42474d))
    return out

def build_driftwood():
    out, rng = [], random.Random(1202)
    def gnarl_tube(pts, rads, segs=8, twist=0.9, base_h=0xb4a896):
        bm = bmesh.new(); rings = []
        for idx, (pt, r) in enumerate(zip(pts, rads)):
            p = Vector(pt)
            tan = (Vector(pts[min(len(pts)-1, idx+1)]) - Vector(pts[max(0, idx-1)])).normalized()
            up = Vector((0, 1, 0)) if abs(tan.y) < 0.9 else Vector((0, 0, 1))
            xa = up.cross(tan).normalized(); ya = tan.cross(xa).normalized()
            ring = []
            for j in range(segs):
                a = j * tau / segs + twist * idx * 0.25
                rr = r * (0.84 + 0.24 * sin(j * 2.3 + idx * 1.1) + rng.uniform(-0.07, 0.09))
                ring.append(bm.verts.new(p + (xa * cos(a) + ya * sin(a)) * rr))
            rings.append(ring)
        for i in range(len(rings) - 1):
            for j in range(segs):
                k = (j + 1) % segs
                bm.faces.new((rings[i][j], rings[i][k], rings[i+1][k], rings[i+1][j]))
        bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
        emit_bm(bm, out, lambda f: tuple(max(0, min(255, round(c * (0.82 + 0.28 * max(-0.4, f.normal.y)))))
                                         for c in rgb_hex(base_h, 14, rng)))
    pts = [(-3.2, .34, -.12), (-2.1, .30, .10), (-.8, .28, .22), (.6, .25, .04), (2.0, .20, -.20), (3.4, .16, -.08)]
    gnarl_tube(pts, [.44, .34, .29, .24, .19, .14], 9, 0.7, 0xb6aa98)
    for dx, dy, dz, r0 in [(-.9, .45, -.68, .17), (-1.1, -.04, .76, .19), (-.8, .72, .12, .14), (-1.0, .24, -.48, .13), (-.95, .04, .38, .15)]:
        gnarl_tube([(-3.05, .32, -.10), (-3.05 + dx*.55, .32 + dy*.55, -.10 + dz*.55), (-3.05 + dx, max(.06, .32 + dy), -.10 + dz)], [r0, r0*.6, .045], 6, 1.0, 0xa89c8b)
    for base, mid, tip, r0 in [((-.5, .38, .20), (.2, .85, .58), (.78, 1.18, .92), .11), ((1.1, .28, -.06), (1.7, .62, .42), (2.35, .86, .66), .095), ((.3, .26, -.02), (-.2, .48, -.68), (-.72, .62, -1.12), .09)]:
        gnarl_tube([base, mid, tip], [r0, r0*.62, .035], 6, 0.8, 0xbeb3a1)
    gnarl_tube([(-1.6, .18, .95), (-.2, .20, .62), (1.3, .16, .48), (2.3, .12, .72)], [.22, .19, .15, .10], 7, 0.6, 0xa59988)
    return out
def build_wedge_hut():
    out, rng = [], random.Random(1501)
    add_box(out, 0.0, -0.21, 0.0, 4.4, 1.18, 5.4, rgb_hex(0x5b5f65))
    for i in range(14):
        sx = rng.uniform(-2.1, 2.1); sz = rng.choice([-2.68, 2.68]) if i % 2 else rng.uniform(-2.5, 2.5)
        sx = rng.choice([-2.18, 2.18]) if not (i % 2) else sx
        add_box(out, sx, rng.uniform(-0.1, 0.24), sz, rng.uniform(0.35, 0.65), rng.uniform(0.24, 0.34), rng.uniform(0.25, 0.45), rgb_hex(rng.choice([0x50545a, 0x676b70, 0x727477])))
    hw, hd, y0, yp = 2.1, 2.6, 0.38, 4.4
    slope_len = sqrt((hw + 0.38) ** 2 + (yp - y0 + 0.14) ** 2)
    ang = math.atan2(yp - y0, hw)
    for s in (-1, 1):
        cx = s * (hw * 0.5 + 0.12); cy = (y0 + yp) * 0.5 - 0.08
        add_box(out, cx, cy, 0.0, slope_len, 0.14, 5.9, rgb_hex(0x8f3226), rz=-s * ang)
        for k in range(11):
            z = -2.75 + k * 0.55
            add_box(out, cx + s * 0.07, cy + 0.06, z, slope_len + 0.02, 0.07, 0.11, rgb_hex(0x9e3b2e if k % 2 else 0x7e291f), rz=-s * ang)
    add_box(out, 0.0, yp + 0.12, 0.0, 0.28, 0.18, 6.0, rgb_hex(0x494d52))
    for s in (-1, 1):
        zf = s * hd
        bm = bmesh.new()
        v0 = bm.verts.new((-hw, y0, zf - s * 0.12)); v1 = bm.verts.new((hw, y0, zf - s * 0.12)); v2 = bm.verts.new((0, yp - 0.04, zf - s * 0.12))
        v3 = bm.verts.new((-hw, y0, zf)); v4 = bm.verts.new((hw, y0, zf)); v5 = bm.verts.new((0, yp - 0.04, zf))
        bm.faces.new((v0, v1, v2) if s < 0 else (v2, v1, v0))
        bm.faces.new((v3, v4, v5) if s > 0 else (v5, v4, v3))
        for a, b, c, d in ((v0, v1, v4, v3), (v1, v2, v5, v4), (v2, v0, v3, v5)): bm.faces.new((a, b, c, d))
        emit_bm(bm, out, lambda f: rgb_hex(0x8c6543, 8, rng))
        for i in range(-4, 5):
            bx = i * 0.44; bh = (yp - 0.08 - y0) * max(0.05, 1.0 - abs(bx) / hw)
            add_box(out, bx, y0 + bh * 0.5, zf + s * 0.02, 0.055, bh, 0.05, rgb_hex(0x755234))
    # Front (+Z) recessed timber door, porch awning, step & glowing loft window
    add_box(out, 0.0, 0.26, hd + 0.42, 1.75, 0.24, 0.85, rgb_hex(0x5c5f63))
    add_box(out, 0.0, 1.38, hd - 0.02, 1.12, 2.12, 0.14, rgb_hex(0x4a3322))
    add_box(out, 0.0, 1.35, hd + 0.03, 0.90, 1.98, 0.08, rgb_hex(0x6d4b31))
    add_box(out, 0.31, 1.32, hd + 0.09, 0.06, 0.18, 0.06, rgb_hex(0x2d3034))
    add_box(out, 0.0, 2.50, hd + 0.34, 1.60, 0.10, 0.72, rgb_hex(0x7a2b21), rx=0.22)
    add_box(out, 0.0, 3.16, hd + 0.04, 0.96, 0.92, 0.10, rgb_hex(0x4b3523))
    add_box(out, 0.0, 3.16, hd + 0.07, 0.78, 0.74, 0.06, rgb_hex(0xe8c47a))
    add_box(out, 0.0, 3.16, hd + 0.11, 0.82, 0.06, 0.05, rgb_hex(0x4b3523))
    add_box(out, 0.0, 3.16, hd + 0.11, 0.06, 0.78, 0.05, rgb_hex(0x4b3523))
    # Rear small window + stove pipe chimney
    add_box(out, 0.0, 2.55, -hd - 0.05, 0.82, 0.72, 0.08, rgb_hex(0x463222))
    add_box(out, 0.0, 2.55, -hd - 0.08, 0.66, 0.56, 0.05, rgb_hex(0x526b7a))
    add_rod(out, (0.95, 2.6, -1.1), (0.95, 5.05, -1.1), 0.12, 0.12, 8, rgb_hex(0x3a3e44))
    add_rod(out, (0.95, 5.08, -1.1), (0.95, 5.25, -1.1), 0.22, 0.06, 8, rgb_hex(0x4a4f56))
    return out

def cleaved_block(out, cx, y0, cz, rx, ry, rz, seed, cuts, col_fn):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    rng = random.Random(seed); u = rng.uniform
    lean, skew = u(-.35, .35), u(-.22, .22)
    for v in bm.verts:
        v.co = (rx * (v.co.x + lean * v.co.y), ry * v.co.y, rz * (v.co.z + skew * v.co.y))
    for i in range(cuts):
        a = (i + u(-.3, .3)) * tau / max(1, cuts - 2)
        n = Vector((0, 1 if i == 0 else -1, 0)) if i < 2 else Vector((cos(a), u(-.7, .85), sin(a))).normalized()
        no = Vector((n.x / rx, n.y / ry, n.z / rz)).normalized()
        d = max(v.co.dot(no) for v in bm.verts) * u(.58, .85)
        bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), dist=1e-6, plane_co=no * d, plane_no=no, clear_outer=True, use_snap_center=False)
        rim = [e for e in bm.edges if e.is_boundary]
        if rim: bmesh.ops.holes_fill(bm, edges=rim, sides=0)
    lo = [min(v.co[k] for v in bm.verts) for k in range(3)]
    hi = [max(v.co[k] for v in bm.verts) for k in range(3)]
    for v in bm.verts:
        t = [(v.co[k] - lo[k]) / max(1e-5, hi[k] - lo[k]) for k in range(3)]
        v.co = (cx + rx * (2 * t[0] - 1), y0 + 2 * ry * t[1], cz + rz * (2 * t[2] - 1))
    emit_bm(bm, out, col_fn)

def build_glacier_snout():
    out = []
    def ice_col(f):
        up = max(0.0, f.normal.y)
        front = max(0.0, f.normal.z)
        h_frac = max(0.0, min(1.0, (f.calc_center_median().y + 0.5) / 8.2))
        t = max(0.0, min(1.0, 0.52 * up + 0.36 * h_frac - 0.22 * front + 0.14))
        c0 = (90, 160, 196); c1 = (240, 246, 251)
        return tuple(max(0, min(255, round(a + (b - a) * t))) for a, b in zip(c0, c1))
    def moraine_col(f):
        t = max(0.0, min(1.0, 0.5 + 0.5 * f.normal.y))
        return tuple(round(70 + 28 * t) for _ in range(3))
    seracs = [
        (-5.6, -.6, -2.0, 4.2, 3.6, 4.0), (0.0, -.4, -2.6, 5.4, 4.2, 4.6), (5.5, -.6, -1.8, 4.1, 3.5, 3.8),
        (-3.2, -.5,  1.2, 3.4, 2.7, 3.2), (2.4, -.5,  1.4, 3.8, 2.9, 3.3), (-6.8, -.8,  1.6, 2.6, 2.1, 2.5),
        (6.8, -.8,  1.4, 2.7, 2.2, 2.4), (-1.2, -.6,  3.2, 3.0, 1.8, 2.4), (3.8, -.6,  3.1, 2.6, 1.7, 2.2),
    ]
    for i, s in enumerate(seracs): cleaved_block(out, *s, 1520 + i, 9, ice_col)
    for i in range(11):
        bx = -8.6 + i * 1.72 + (i % 2) * 0.3; bz = 3.8 + (i % 3) * 0.75
        cleaved_block(out, bx, -1.8, bz, 1.1 + (i % 3) * 0.35, 0.75 + (i % 2) * 0.42, 0.95 + (i % 3) * 0.25, 1600 + i, 7, moraine_col)
    return out
def build_stove_set():
    out = []
    # Scaled 2.4x so expedition stove + pot + teal mug read cleanly from camp camera
    sc = 2.4
    def r(p0, p1, r0, r1, segs, h): add_rod(out, tuple(c*sc for c in p0), tuple(c*sc for c in p1), r0*sc, r1*sc, segs, rgb_hex(h))
    def bx(cx, cy, cz, sx, sy, sz, h, ry=0.0): add_box(out, cx*sc, cy*sc, cz*sc, sx*sc, sy*sc, sz*sc, rgb_hex(h), ry=ry)
    # Fuel canister (teal-blue steel + brass valve collar)
    r((0, 0, 0), (0, .095, 0), .062, .062, 10, 0x2f6978)
    r((0, .093, 0), (0, .112, 0), .062, .032, 10, 0x3b7b8c)
    r((0, .112, 0), (0, .135, 0), .022, .022, 8, 0xb8964e)
    # Burner stem, head & 3 pot-support spider arms
    r((0, .135, 0), (0, .178, 0), .015, .018, 8, 0x9aa2a8)
    r((0, .175, 0), (0, .190, 0), .036, .038, 10, 0x80878d)
    for k in range(3):
        a = k * tau / 3 + 0.3
        bx(cos(a) * .058, .195, sin(a) * .058, .095, .010, .012, 0xb2bac0, ry=-a)
        bx(cos(a) * .095, .178, sin(a) * .095, .010, .040, .012, 0x98a0a6, ry=-a)
    # Dark anodized cooking pot + ajar domed lid + folding handle
    r((0, .200, 0), (0, .335, 0), .088, .092, 12, 0x2e3338)
    r((0, .330, 0), (0, .342, 0), .094, .094, 12, 0x8d959c)
    r((.018, .342, -.01), (.018, .362, -.01), .091, .068, 12, 0x3c4147)
    r((.018, .362, -.01), (.018, .382, -.01), .014, .014, 6, 0x222529)
    bx(.125, .265, 0, .072, .012, .036, 0xd46a2c)
    # Teal enamel camping mug resting beside stove
    mx, mz = .195, .085
    r((mx, 0, mz), (mx, .092, mz), .046, .048, 10, 0x2d9299)
    r((mx, .090, mz), (mx, .100, mz), .050, .050, 10, 0xe8ecee)
    r((mx, .082, mz), (mx, .094, mz), .040, .040, 10, 0xd8d2c6)
    bx(mx + .056, .050, mz, .030, .055, .014, 0x2a868c)
    return out

models = {
    'porteau_pier': build_pier(),
    'bleached_driftwood': build_driftwood(),
    'wedge_hut': build_wedge_hut(),
    'glacier_snout': build_glacier_snout(),
    'alpine_stove_set': build_stove_set(),
}

buf, meta = bytearray(), {}
for m_name, faces in models.items():
    max_coord = max(0.01, max(abs(c) for vs, _, _ in faces for p in vs for c in p))
    scale = max_coord / 32000.0
    V, idx = [], []
    bounds = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for vs, (r, g, b), (nx, ny, nz) in faces:
        nl = max(1e-4, sqrt(nx*nx+ny*ny+nz*nz)); nx, ny, nz = nx/nl, ny/nl, nz/nl
        for px, py, pz in vs:
            bounds = [min(bounds[0],px),min(bounds[1],py),min(bounds[2],pz),max(bounds[3],px),max(bounds[4],py),max(bounds[5],pz)]
            V.append((max(-32767,min(32767,round(px/scale))), max(-32767,min(32767,round(py/scale))),
                      max(-32767,min(32767,round(pz/scale))), max(-127,min(127,round(nx*127))),
                      max(-127,min(127,round(ny*127))), max(-127,min(127,round(nz*127))), r, g, b))
            idx.append(len(V)-1)
    v_off = len(buf)
    for vi in V: buf.extend(struct.pack('<hhhbbbBBBx', *vi))
    if len(buf)%4: buf.extend(b'\x00'*(4-len(buf)%4))
    i_off, use32 = len(buf), len(V) > 65535
    for ii in idx: buf.extend(struct.pack('<I' if use32 else '<H', ii))
    if len(buf)%4: buf.extend(b'\x00'*(4-len(buf)%4))
    meta[m_name] = {'vOff':v_off,'vCnt':len(V),'iOff':i_off,'iCnt':len(idx),'scale':round(scale,8),'u32':use32,'bounds':[round(x,2) for x in bounds]}
    print(f"Model {m_name:19s}: verts={len(V):5d}, tris={len(idx)//3:5d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_camps.py
export const campModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const campModelsBin = "{comp}";
let _cached = null;
export async function loadCampModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(campModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab), out = {{}};
  for (const [name, m] of Object.entries(campModelsMeta)) {{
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
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-camps.js')
with open(out_path, 'w', encoding='utf-8') as f: f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
