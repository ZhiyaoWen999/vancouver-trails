"""Headless Blender 3.6 baker for Stawamus Chief & Whistler Train Wreck models."""
import bmesh, bpy, math, os, random, struct, zlib, base64, json
from math import sqrt, sin, cos, pi, tau
from mathutils import Vector, Matrix

bpy.ops.wm.read_factory_settings(use_empty=True)

def hex_rgb(h):
    return ((h >> 16) & 255, (h >> 8) & 255, h & 255)

def tint(rgb, f):
    return tuple(max(0, min(255, round(c * f))) for c in rgb)

def lerp_rgb(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def add_bm_faces(bm, out, color_fn):
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    for f in bm.faces:
        vs = [tuple(v.co) for v in f.verts]
        n = tuple(f.normal)
        c = tuple(f.calc_center_median())
        out.append((vs, color_fn(c, n), n))
    bm.free()

def add_box(out, cx, cy, cz, sx, sy, sz, rgb, rot=None):
    bm = bmesh.new()
    m = Matrix.Diagonal((sx, sy, sz, 1.0))
    if rot is not None:
        m = rot @ m
    m = Matrix.Translation((cx, cy, cz)) @ m
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    def cf(c, n):
        return tint(rgb, 0.78 + 0.18 * max(0.0, n[1]) + 0.08 * max(0.0, -n[2]))
    add_bm_faces(bm, out, cf)

def add_cyl(out, p0, p1, r0, r1, segs, rgb):
    a, b = Vector(p0), Vector(p1)
    d = b - a
    length = d.length
    if length < 1e-4:
        return
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=True, segments=segs,
                          radius1=r0, radius2=r1, depth=length)
    z_axis = Vector((0, 0, 1))
    q = z_axis.rotation_difference(d.normalized())
    m = Matrix.Translation((a + b) * 0.5) @ q.to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
    add_bm_faces(bm, out, lambda c, n: tint(rgb, 0.80 + 0.22 * max(0.0, n[1])))

def add_quad(out, p0, p1, p2, p3, rgb, flip=False):
    v0, v1, v2, v3 = Vector(p0), Vector(p1), Vector(p2), Vector(p3)
    tris = [(v0, v1, v2), (v0, v2, v3)] if not flip else [(v0, v2, v1), (v0, v3, v2)]
    for a, b, c in tris:
        n = (b - a).cross(c - a)
        if n.length > 1e-6:
            n.normalize()
        else:
            n = Vector((0, 1, 0))
        out.append(([tuple(a), tuple(b), tuple(c)], rgb, tuple(n)))

def add_tri(out, p0, p1, p2, rgb):
    a, b, c = Vector(p0), Vector(p1), Vector(p2)
    n = (b - a).cross(c - a)
    n = n.normalized() if n.length > 1e-6 else Vector((0, 1, 0))
    out.append(([tuple(a), tuple(b), tuple(c)], rgb, tuple(n)))

def build_whaleback():
    faces = []
    # 3 broad overlapping glaciated granite sheets carved by angled bisect planes.
    specs = [
        (0.0, 0.0, 0.0, 3.80, 1.05, 2.55, 11, 10),
        (-1.45, -0.05, 0.85, 2.25, 0.72, 1.65, 23, 8),
        (1.65, -0.02, -0.78, 2.15, 0.78, 1.55, 37, 8),
    ]
    lo_col, hi_col, dark_col = hex_rgb(0xa8adb0), hex_rgb(0xc8cccd), hex_rgb(0x4c5156)
    lichen = hex_rgb(0xb8bdb2)
    for cx, y0, cz, rx, ry, rz, seed, cuts in specs:
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        rng = random.Random(seed)
        u = rng.uniform
        for v in bm.verts:
            x, y, z = v.co
            # Smooth glacier-scoured whaleback crest sloping slightly up toward +X.
            arch = max(-0.55, y + 0.14 * x - 0.12 * x * x)
            v.co = (rx * x, ry * (arch + 0.52), rz * z)
        # Flat bedrock bottom cut.
        bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
                               dist=1e-6, plane_co=(0, 0.0, 0), plane_no=(0, -1, 0),
                               clear_outer=True, use_snap_center=False)
        rim = [e for e in bm.edges if e.is_boundary]
        if rim:
            bmesh.ops.holes_fill(bm, edges=rim, sides=0)
        for i in range(cuts):
            ang = (i + u(-0.3, 0.3)) * tau / cuts
            ny = u(0.25, 0.88) if i % 3 != 0 else u(-0.4, 0.25)
            n = Vector((cos(ang), ny, sin(ang))).normalized()
            normal = Vector((n.x / rx, n.y / ry, n.z / rz)).normalized()
            d = max(v.co.dot(normal) for v in bm.verts) * u(0.68, 0.88)
            geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
            bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=normal * d,
                                   plane_no=normal, clear_outer=True, use_snap_center=False)
            rim = [e for e in bm.edges if e.is_boundary]
            if rim:
                bmesh.ops.holes_fill(bm, edges=rim, sides=0)
        lo_y = min(v.co.y for v in bm.verts)
        for v in bm.verts:
            v.co = (v.co.x + cx, v.co.y - lo_y + y0, v.co.z + cz)
        def rock_col(c, n, _rng=rng):
            ny = n[1]
            if ny > 0.35:
                t = max(0.0, min(1.0, (ny - 0.35) / 0.65))
                col = lerp_rgb(lo_col, hi_col, t)
                if _rng.random() < 0.22:
                    col = lerp_rgb(col, lichen, 0.45)
                return tint(col, 0.94 + _rng.uniform(-0.06, 0.06))
            if ny >= -0.1:
                t = (ny + 0.1) / 0.45
                return tint(lerp_rgb(dark_col, lo_col, t), 0.90 + _rng.uniform(-0.06, 0.06))
            return tint(dark_col, 0.78 + 0.2 * max(-1.0, ny))
        add_bm_faces(bm, faces, rock_col)
    return faces

def build_chain_stanchions():
    faces = []
    steel = hex_rgb(0x7c848a)
    base_steel = hex_rgb(0x555c62)
    iron = hex_rgb(0x363b40)
    iron_hi = hex_rgb(0x4e555c)
    xs = [-2.75, -0.92, 0.92, 2.75]
    for x in xs:
        add_box(faces, x, 0.015, 0.0, 0.20, 0.03, 0.20, base_steel)
        for bx in (-0.068, 0.068):
            for bz in (-0.068, 0.068):
                add_box(faces, x + bx, 0.04, bz, 0.025, 0.025, 0.025, iron)
        add_cyl(faces, (x, -0.18, 0.0), (x, 0.96, 0.0), 0.040, 0.034, 8, steel)
        add_box(faces, x, 0.85, 0.0, 0.095, 0.065, 0.095, base_steel)
        add_cyl(faces, (x, 0.96, 0.0), (x, 1.00, 0.0), 0.042, 0.018, 8, steel)
    for k in range(len(xs) - 1):
        x0, x1 = xs[k], xs[k + 1]
        segs = 10
        pts = []
        for i in range(segs + 1):
            t = i / segs
            px = x0 + (x1 - x0) * t
            py = 0.85 - 0.19 * (4.0 * t * (1.0 - t))
            pts.append((px, py, 0.0))
        for i in range(segs):
            add_cyl(faces, pts[i], pts[i + 1], 0.017, 0.017, 5, iron)
            mx = 0.5 * (pts[i][0] + pts[i + 1][0])
            my = 0.5 * (pts[i][1] + pts[i + 1][1])
            if i % 2 == 0:
                add_box(faces, mx, my, 0.0, 0.06, 0.048, 0.022, iron_hi)
            else:
                add_box(faces, mx, my, 0.0, 0.06, 0.022, 0.048, iron_hi)
    return faces

def build_cheakamus_truss():
    faces = []
    cort = hex_rgb(0x78452b)
    cort_dk = hex_rgb(0x522e1c)
    cort_hi = hex_rgb(0x905636)
    cedar_a = hex_rgb(0x876240)
    cedar_b = hex_rgb(0x7a5738)
    stone = hex_rgb(0x6e716d)
    # Concrete/stone abutment pads at bridge ends (deck surface sits at y = 0.0).
    for sx in (-5.95, 5.95):
        add_box(faces, sx, -0.38, 0.0, 0.55, 0.62, 2.52, stone)
    # Longitudinal under-deck stringers.
    for sz in (-0.88, 0.0, 0.88):
        add_box(faces, 0.0, -0.14, sz, 12.1, 0.16, 0.12, cort_dk)
    # 34 individual cedar deck planks (top at y = +0.02).
    n_planks = 34
    for i in range(n_planks):
        px = -5.78 + i * (11.56 / (n_planks - 1))
        col = cedar_a if (i % 3 != 0) else cedar_b
        add_box(faces, px, -0.015, 0.0, 0.285, 0.065, 2.08, col)
    # Side wheel-guard timber curbs.
    for sz in (-0.98, 0.98):
        add_box(faces, 0.0, 0.06, sz, 11.8, 0.09, 0.12, cedar_b)
    # Pratt truss frames (6 bays x 2.0 m) on both sides (z = +-1.12).
    bays = [-6, -4, -2, 0, 2, 4, 6]
    for side in (-1, 1):
        z = side * 1.12
        # Lower & upper chords + sloped end posts.
        add_box(faces, 0.0, -0.06, z, 12.2, 0.18, 0.15, cort)
        add_box(faces, 0.0, 1.48, z, 8.2, 0.14, 0.15, cort_hi)
        add_cyl(faces, (-6.0, -0.04, z), (-4.0, 1.48, z), 0.085, 0.085, 4, cort)
        add_cyl(faces, (6.0, -0.04, z), (4.0, 1.48, z), 0.085, 0.085, 4, cort)
        add_cyl(faces, (-6.0, 0.72, z), (6.0, 0.72, z), 0.032, 0.032, 4, cort_dk)
        for bx in bays[1:-1]:
            add_box(faces, bx, 0.71, z, 0.12, 1.54, 0.12, cort)
            add_box(faces, bx, 0.04, z, 0.20, 0.22, 0.16, cort_dk)
        for i in range(1, len(bays) - 2):
            xa, xb = bays[i], bays[i + 1]
            # Pratt diagonals sloping down toward bridge center.
            if xa < 0:
                add_cyl(faces, (xa, 1.44, z), (xb, 0.02, z), 0.048, 0.048, 4, cort_hi)
            else:
                add_cyl(faces, (xa, 0.02, z), (xb, 1.44, z), 0.048, 0.048, 4, cort_hi)
        # Vertical slim balusters for safety railing feel.
        for x in [p * 0.67 for p in range(-8, 9)]:
            if abs(x) <= 5.5 and all(abs(x - bx) > 0.22 for bx in bays):
                add_box(faces, x, 0.36, z, 0.032, 0.72, 0.032, cort_dk)
    # Transverse floor beams & under-deck X-bracing.
    for i, bx in enumerate(bays):
        add_box(faces, bx, -0.22, 0.0, 0.14, 0.18, 2.38, cort_dk)
        if i < len(bays) - 1:
            xb = bays[i + 1]
            add_cyl(faces, (bx, -0.24, -1.04), (xb, -0.24, 1.04), 0.028, 0.028, 4, cort_dk)
            add_cyl(faces, (bx, -0.24, 1.04), (xb, -0.24, -1.04), 0.028, 0.028, 4, cort_dk)
    return faces

def mural_a(u, v):
    turq, amber, coral = hex_rgb(0x1bb4b8), hex_rgb(0xe89c30), hex_rgb(0xd85c48)
    indigo, cream = hex_rgb(0x2e4268), hex_rgb(0xe8dcc2)
    # Bold geometric coastal mountains, sun disc, chevrons & diagonal wave bands.
    if hypot_uv(u - 0.72, (v - 0.62) * 0.72) < 0.18:
        return amber if v > 0.56 else coral
    peak1 = 0.60 - abs(u - 0.22) * 1.35
    peak2 = 0.66 - abs(u - 0.88) * 1.45
    if v < 0.22 + 0.06 * sin(u * tau * 2.0):
        return turq if (int(u * 10 + v * 6) % 2 == 0) else indigo
    if v < peak1:
        return cream if u > 0.22 else indigo
    if v < peak2:
        return coral if (u + v) > 1.05 else amber
    if abs((u * 1.15 + v * 0.85) - 1.08) < 0.12:
        return coral
    if abs((u * 1.15 + v * 0.85) - 1.24) < 0.09:
        return cream
    return turq if u < 0.58 else amber

def mural_b(u, v):
    em, mag, gold = hex_rgb(0x269e6a), hex_rgb(0xc64878), hex_rgb(0xe5b832)
    slate, rust = hex_rgb(0x344258), hex_rgb(0x7c3c28)
    # Forest emerald geometric triangles, magenta-berry ribbon & gold sunburst facets.
    if v < 0.14:
        return rust
    band = 0.44 + 0.22 * (u - 0.5)
    if abs(v - band) < 0.14:
        return mag if ((u * 4.5 + v * 2.5) % 1.0 < 0.72) else gold
    pine1 = 0.82 - abs(u - 0.20) * 2.2
    pine2 = 0.78 - abs(u - 0.80) * 2.2
    if v < pine1:
        return em if v > 0.22 else rust
    if v < pine2:
        return gold if abs(u - 0.80) < 0.08 else em
    if hypot_uv(u - 0.52, (v - 0.78) * 0.8) < 0.22:
        return gold if u > 0.52 else mag
    return slate if u > 0.35 else em

def hypot_uv(a, b):
    return sqrt(a * a + b * b)

def build_boxcar(variant='a'):
    faces = []
    rust = hex_rgb(0x6b3a28) if variant == 'a' else hex_rgb(0x7c3c28)
    iron = hex_rgb(0x2d3035)
    steel_dk = hex_rgb(0x3d4248)
    cav = hex_rgb(0x181a1f)
    floor_wd = hex_rgb(0x3a2b20)
    roof_col = hex_rgb(0x52463d) if variant == 'a' else hex_rgb(0x463d36)
    mfn = mural_a if variant == 'a' else mural_b
    # Twin bogies & flanged wheelsets (rest at y = 0.0).
    for bx in (-3.65, 3.65):
        for sz in (-0.82, 0.82):
            add_box(faces, bx, 0.42, sz, 2.05, 0.24, 0.18, steel_dk)
            add_box(faces, bx, 0.44, sz, 0.46, 0.34, 0.22, rust)
        add_box(faces, bx, 0.56, 0.0, 0.55, 0.20, 1.80, iron)
        for dx in (-0.72, 0.72):
            add_cyl(faces, (bx + dx, 0.38, -0.84), (bx + dx, 0.38, 0.84), 0.08, 0.08, 6, iron)
            for sz in (-0.72, 0.72):
                add_cyl(faces, (bx + dx, 0.38, sz - 0.07), (bx + dx, 0.38, sz + 0.07), 0.38, 0.38, 12, steel_dk)
                add_cyl(faces, (bx + dx, 0.38, sz - 0.08), (bx + dx, 0.38, sz + 0.08), 0.15, 0.15, 8, iron)
    # Underframe steel chassis sills & coupler knuckles.
    add_box(faces, 0.0, 0.74, 0.0, 11.2, 0.18, 2.86, iron)
    for sx in (-5.78, 5.78):
        add_box(faces, sx, 0.72, 0.0, 0.42, 0.22, 0.36, steel_dk)
    # Dark interior cavity: floor, ceiling & end inner walls (visible through open door!).
    add_quad(faces, (-5.4, 0.84, 1.38), (5.4, 0.84, 1.38), (5.4, 0.84, -1.38), (-5.4, 0.84, -1.38), floor_wd)
    add_quad(faces, (-5.4, 3.24, -1.38), (5.4, 3.24, -1.38), (5.4, 3.24, 1.38), (-5.4, 3.24, 1.38), cav)
    for sx in (-5.42, 5.42):
        add_box(faces, sx, 2.04, 0.0, 0.16, 2.46, 2.84, rust)
        for ry in (1.15, 1.65, 2.15, 2.65, 3.10):
            add_box(faces, sx + (0.09 if sx > 0 else -0.09), ry, 0.0, 0.06, 0.14, 2.74, steel_dk)
        stripe = hex_rgb(0xe89c30) if variant == 'a' else hex_rgb(0x269e6a)
        add_box(faces, sx + (0.10 if sx > 0 else -0.10), 1.90, 0.0, 0.04, 0.45, 2.20, stripe)
    # Painted side walls with open doorway (-1.05..1.05) + diagonal mural triangles.
    x_edges = [-5.5, -4.6, -3.7, -2.8, -1.9, -1.05, 1.05, 1.95, 2.85, 3.7, 4.6, 5.5]
    y_edges = [0.83, 1.30, 1.78, 2.26, 2.74, 3.28]
    for side in (-1, 1):
        z = side * 1.42
        for ix in range(len(x_edges) - 1):
            x0, x1 = x_edges[ix], x_edges[ix + 1]
            if x0 >= -1.06 and x1 <= 1.06:
                continue  # Open sliding doorway cavity!
            for iy in range(len(y_edges) - 1):
                y0, y1 = y_edges[iy], y_edges[iy + 1]
                xm, ym = 0.5 * (x0 + x1), 0.5 * (y0 + y1)
                c1 = tint(mfn((x0 + 0.3*(x1-x0) + 5.5)/11.0, (y0 + 0.7*(y1-y0) - 0.83)/2.45), 0.96 if side > 0 else 0.88)
                c2 = tint(mfn((x0 + 0.7*(x1-x0) + 5.5)/11.0, (y0 + 0.3*(y1-y0) - 0.83)/2.45), 0.92 if side > 0 else 0.84)
                if side > 0:
                    add_tri(faces, (x0, y0, z), (x1, y0, z), (x0, y1, z), c1)
                    add_tri(faces, (x1, y0, z), (x1, y1, z), (x0, y1, z), c2)
                else:
                    add_tri(faces, (x0, y0, z), (x0, y1, z), (x1, y0, z), c1)
                    add_tri(faces, (x1, y0, z), (x0, y1, z), (x1, y1, z), c2)
        # Riveted side ribs, door tracks & rolled-open sliding door.
        for rx in (-5.48, -3.7, -1.9, -1.05, 1.05, 3.7, 5.48):
            add_box(faces, rx, 2.05, z + side * 0.035, 0.09, 2.48, 0.06, steel_dk)
        for ty in (0.86, 3.24):
            add_box(faces, 1.15, ty, z + side * 0.075, 4.9, 0.08, 0.09, iron)
        dx0, dx1 = 1.08, 3.16
        dz = z + side * 0.11
        add_box(faces, 0.5 * (dx0 + dx1), 2.05, dz - side * 0.03, dx1 - dx0, 2.34, 0.05, iron)
        for i in range(4):
            sx0 = dx0 + i * (dx1 - dx0) / 4.0
            sx1 = sx0 + (dx1 - dx0) / 4.0
            for j in range(4):
                sy0 = 0.90 + j * 0.56
                sy1 = sy0 + 0.56
                dc = mfn((0.5*(sx0+sx1) + 5.5)/11.0, (0.5*(sy0+sy1) - 0.83)/2.45)
                if side > 0:
                    add_quad(faces, (sx0, sy0, dz), (sx1, sy0, dz), (sx1, sy1, dz), (sx0, sy1, dz), dc)
                else:
                    add_quad(faces, (sx1, sy0, dz), (sx0, sy0, dz), (sx0, sy1, dz), (sx1, sy1, dz), dc)
    # Slightly arched corrugated steel roof + transverse seam ribs + roof catwalk.
    rx_pts = [-5.55 + i * 1.11 for i in range(11)]
    for i in range(len(rx_pts) - 1):
        xa, xb = rx_pts[i], rx_pts[i + 1]
        rc = tint(roof_col, 0.92 + 0.12 * (i % 2))
        add_quad(faces, (xa, 3.28, 1.46), (xb, 3.28, 1.46), (xb, 3.48, 0.0), (xa, 3.48, 0.0), rc)
        add_quad(faces, (xa, 3.48, 0.0), (xb, 3.48, 0.0), (xb, 3.28, -1.46), (xa, 3.28, -1.46), rc)
        add_box(faces, xb, 3.39, 0.72, 0.05, 0.07, 1.48, steel_dk)
        add_box(faces, xb, 3.39, -0.72, 0.05, 0.07, 1.48, steel_dk)
    add_box(faces, 0.0, 3.53, 0.0, 11.1, 0.06, 0.56, hex_rgb(0x4b4238))
    return faces

def build_all():
    return {
        'granite_whaleback': build_whaleback(),
        'chain_stanchions': build_chain_stanchions(),
        'boxcar_mural_a': build_boxcar('a'),
        'boxcar_mural_b': build_boxcar('b'),
        'cheakamus_truss': build_cheakamus_truss(),
    }

buf, meta = bytearray(), {}
for m_name, faces in build_all().items():
    max_coord = max(0.01, max(abs(c) for vs, _, _ in faces for p in vs for c in p))
    scale = max_coord / 32000.0
    V, idx = [], []
    bounds = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for vs, (r, g, b), (nx, ny, nz) in faces:
        nl = max(1e-4, sqrt(nx*nx + ny*ny + nz*nz))
        nx, ny, nz = nx/nl, ny/nl, nz/nl
        for px, py, pz in vs:
            bounds = [min(bounds[0],px), min(bounds[1],py), min(bounds[2],pz),
                      max(bounds[3],px), max(bounds[4],py), max(bounds[5],pz)]
            V.append((max(-32767,min(32767,round(px/scale))),
                      max(-32767,min(32767,round(py/scale))),
                      max(-32767,min(32767,round(pz/scale))),
                      max(-127,min(127,round(nx*127))),
                      max(-127,min(127,round(ny*127))),
                      max(-127,min(127,round(nz*127))), r, g, b))
            idx.append(len(V) - 1)
    v_off = len(buf)
    for vi in V:
        buf.extend(struct.pack('<hhhbbbBBBx', *vi))
    if len(buf) % 4:
        buf.extend(b'\x00' * (4 - len(buf) % 4))
    i_off, use32 = len(buf), len(V) > 65535
    for ii in idx:
        buf.extend(struct.pack('<I' if use32 else '<H', ii))
    if len(buf) % 4:
        buf.extend(b'\x00' * (4 - len(buf) % 4))
    meta[m_name] = {'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx),
                    'scale': round(scale, 8), 'u32': use32,
                    'bounds': [round(x, 2) for x in bounds]}
    print(f"Model {m_name:18s}: verts={len(V):5d}, tris={len(idx)//3:5d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_sea2sky.py
export const sea2skyModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const sea2skyModelsBin = "{comp}";
let _cached = null;
export async function loadSea2SkyModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(sea2skyModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab), out = {{}};
  for (const [name, m] of Object.entries(sea2skyModelsMeta)) {{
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
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-sea2sky.js')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
