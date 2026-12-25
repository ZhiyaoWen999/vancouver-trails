"""Headless Blender 3.6 baker for Vancouver urban landmarks & Mobi bike assets."""
import bmesh, bpy, math, os, random, struct, zlib, base64, json
from math import cos, sin, sqrt, tau, pi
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

def shade_rgb(col, f):
    return tuple(max(0, min(255, round(c * f))) for c in col)

def add_box(out, cx, cy, cz, sx, sy, sz, color, rx=0.0, ry=0.0, rz=0.0, shade_amt=0.14):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    M = (Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(ry, 4, 'Y')
         @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')
         @ Matrix.Diagonal((sx, sy, sz, 1)))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    emit_bm(bm, out, lambda f: shade_rgb(color, 1.0 - shade_amt * 0.7 + shade_amt * max(-0.5, f.normal.y)))

def add_rod(out, p0, p1, r0, r1, segs, color, cap=True, shade_amt=0.14):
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
    emit_bm(bm, out, lambda f: shade_rgb(color, 1.0 - shade_amt * 0.65 + shade_amt * max(-0.4, f.normal.y)))

def add_tri(out, p0, p1, p2, color, normal=None):
    a, b, c = Vector(p0), Vector(p1), Vector(p2)
    n = Vector(normal) if normal is not None else (b - a).cross(c - a)
    if n.length < 1e-6: return
    n.normalize()
    out.append(([tuple(a), tuple(b), tuple(c)], color, tuple(n)))

def add_quad(out, p0, p1, p2, p3, color, normal=None):
    add_tri(out, p0, p1, p2, color, normal)
    add_tri(out, p0, p2, p3, color, normal)

def add_prism(out, pts, y0, y1, color, cap_top=True, cap_bot=False):
    bm = bmesh.new()
    b0 = [bm.verts.new((x, y0, z)) for x, z in pts]
    b1 = [bm.verts.new((x, y1, z)) for x, z in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((b0[i], b0[j], b1[j], b1[i]))
    if cap_top: bm.faces.new(b1)
    if cap_bot: bm.faces.new(list(reversed(b0)))
    emit_bm(bm, out, lambda f: shade_rgb(color, 0.90 + 0.14 * max(-0.3, f.normal.y)))

def build_science_world():
    out, rng = [], random.Random(301)
    conc, conc_dk = rgb_hex(0xb8bcc0), rgb_hex(0x7c8288)
    red, red_dk = rgb_hex(0xc2332a), rgb_hex(0x9a241d)
    glass_hi, glass_lo = rgb_hex(0x7fa3b8), rgb_hex(0x526b7c)
    glass_warm = rgb_hex(0xb47b70)
    steel = rgb_hex(0xdce2e7)
    # Concrete pilings rising from waterbed to pier slab
    for r, cnt in ((25.5, 16), (17.5, 10)):
        for i in range(cnt):
            a = i * tau / cnt + (0.15 if r < 20 else 0)
            px, pz = cos(a) * r, sin(a) * r
            add_rod(out, (px, -3.8, pz), (px, 1.15, pz), 0.72, 0.68, 6, conc_dk)
    # Circular concrete pier deck & perimeter safety rail
    deck_pts = [(cos(i * tau / 16) * 28.5, sin(i * tau / 16) * 28.5) for i in range(16)]
    add_prism(out, deck_pts, 1.0, 1.85, conc, True, True)
    add_box(out, 0.0, 1.42, 22.0, 32.0, 0.86, 16.0, conc)
    for i in range(16):
        a0, a1 = i * tau / 16, (i + 1) * tau / 16
        p0 = (cos(a0) * 27.6, 2.85, sin(a0) * 27.6)
        p1 = (cos(a1) * 27.6, 2.85, sin(a1) * 27.6)
        add_rod(out, p0, p1, 0.14, 0.14, 4, steel, False)
        add_rod(out, (p0[0], 1.85, p0[2]), p0, 0.12, 0.12, 4, conc_dk, False)
    # Two-level grey/glass drum + red Expo '86 collar & wing blocks
    drum_pts = [(cos(i * tau / 16) * 22.8, sin(i * tau / 16) * 22.8) for i in range(16)]
    add_prism(out, drum_pts, 1.85, 9.5, conc, True, False)
    for i in range(16):
        a0, a1 = i * tau / 16, (i + 1) * tau / 16
        am = (a0 + a1) * 0.5
        c_win = glass_hi if i % 3 else glass_warm
        r0, r1 = 23.0, 23.0
        p0, p1 = (cos(a0) * r0, 2.6, sin(a0) * r0), (cos(a1) * r1, 2.6, sin(a1) * r1)
        p2, p3 = (cos(a1) * r1, 8.7, sin(a1) * r1), (cos(a0) * r0, 8.7, sin(a0) * r0)
        add_quad(out, p0, p1, p2, p3, c_win, (cos(am), 0.0, sin(am)))
        px, pz = cos(a0) * 23.25, sin(a0) * 23.25
        add_box(out, px, 5.65, pz, 0.9, 7.6, 0.9, conc if i % 4 else red, ry=-a0)
    # Red wing accent pavilion & exterior white triangular steel truss ramp
    add_box(out, 19.5, 6.2, 6.0, 14.0, 8.7, 13.0, red)
    add_box(out, 27.5, 5.6, 1.5, 9.5, 7.5, 11.5, conc)
    add_box(out, -17.5, 5.6, 9.0, 10.5, 7.5, 12.0, red_dk)
    for px, pz, top_y in ((20.5, -13.0, 14.5), (26.5, -6.5, 13.2), (17.5, -3.5, 15.8)):
        add_rod(out, (px, 1.85, pz), (px, top_y, pz), 0.34, 0.30, 5, steel)
    add_rod(out, (17.5, 15.8, -3.5), (26.5, 13.2, -6.5), 0.30, 0.30, 5, steel)
    add_rod(out, (20.5, 14.5, -13.0), (17.5, 15.8, -3.5), 0.30, 0.30, 5, steel)
    add_rod(out, (20.5, 14.5, -13.0), (26.5, 13.2, -6.5), 0.28, 0.28, 5, steel)
    # Iconic red collar ring directly below geodesic sphere
    collar = [(cos(i * tau / 16) * 19.4, sin(i * tau / 16) * 19.4) for i in range(16)]
    add_prism(out, collar, 9.3, 11.5, red, True, False)
    # ~42m geodesic dome: inset glass triangles + raised white/silver lattice ribs
    cy, rad = 29.2, 21.2
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rad)
    bm.normal_update()
    for f in bm.faces:
        vs = [Vector((v.co.x, v.co.y + cy, v.co.z)) for v in f.verts]
        cen = (vs[0] + vs[1] + vs[2]) / 3.0
        if cen.y < 10.6: continue
        out_n = (cen - Vector((0, cy, 0))).normalized()
        outer = [Vector((0, cy, 0)) + (p - Vector((0, cy, 0))) * 1.012 for p in vs]
        inner = [Vector((0, cy, 0)) + ((p * 0.87 + cen * 0.13) - Vector((0, cy, 0))) * 0.986 for p in vs]
        if cen.y < 23.0:
            gc = rng.choice([glass_warm, rgb_hex(0xc98b68), glass_lo, rgb_hex(0x9b5a58)])
        else:
            gc = rng.choice([glass_hi, rgb_hex(0x97b4c6), rgb_hex(0x6b8da3), rgb_hex(0xb8cbd6)])
        add_tri(out, inner[0], inner[1], inner[2], shade_rgb(gc, 0.92 + 0.14 * out_n.y), out_n)
        for k in range(3):
            nk = (k + 1) % 3
            add_quad(out, outer[k], outer[nk], inner[nk], inner[k], steel, out_n)
    bm.free()
    return out
def build_canada_place():
    out = []
    white, sail_w, sail_sh = rgb_hex(0xebeef0), rgb_hex(0xf5f7f8), rgb_hex(0xd4dce2)
    conc, conc_dk = rgb_hex(0xb5babf), rgb_hex(0x6e757c)
    glass, steel = rgb_hex(0x4b6a7d), rgb_hex(0xcfd6dc)
    wood = rgb_hex(0x8e6b4f)
    # Pier concrete pilings & apron deck (~165m along local X, 44m wide)
    for x in range(-78, 82, 16):
        for z in (-19.0, -7.0, 7.0, 19.0):
            add_rod(out, (x, -4.5, z), (x, 2.2, z), 0.9, 0.85, 6, conc_dk, False)
    add_box(out, 0.0, 2.8, 0.0, 165.0, 2.2, 44.0, conc)
    add_box(out, -84.0, 2.6, 0.0, 6.0, 1.8, 30.0, conc)
    # Stepped prow deck + terminal building + glazed strips
    add_box(out, -4.0, 8.2, 0.0, 148.0, 8.8, 36.0, white)
    add_box(out, -68.0, 7.6, 0.0, 20.0, 6.8, 28.0, white)
    for s in (-1, 1):
        add_box(out, -4.0, 9.0, s * 18.2, 144.0, 3.8, 0.45, glass)
        add_box(out, -4.0, 12.9, s * 18.4, 148.0, 0.65, 0.9, steel)
        add_box(out, -4.0, 13.7, s * 17.6, 146.0, 0.85, 0.6, wood)
        add_box(out, -4.0, 4.3, s * 21.8, 164.0, 0.9, 0.65, white)
    # Landward convention/hotel wing (+X end): horizontal glass bands, mullions & promenade steps
    add_box(out, 69.0, 19.5, -2.0, 24.0, 17.5, 34.0, white)
    glass_dk, mull = rgb_hex(0x2d4558), rgb_hex(0xdce2e7)
    for row_y in (13.4, 16.8, 20.2, 23.6, 26.5):
        for s in (-1, 1):
            add_box(out, 69.0, row_y, -2.0 + s * 17.16, 22.8, 2.3, 0.35, glass_dk)
            add_box(out, 69.0, row_y + 1.35, -2.0 + s * 17.28, 23.6, 0.42, 0.48, white)
        add_box(out, 56.86, row_y, -2.0, 0.35, 2.3, 32.0, glass_dk)
        add_box(out, 56.74, row_y + 1.35, -2.0, 0.48, 0.42, 33.2, white)
    for mx_w in (59.5, 63.3, 67.1, 70.9, 74.7, 78.5):
        for s in (-1, 1):
            add_box(out, mx_w, 19.9, -2.0 + s * 17.32, 0.34, 15.6, 0.24, mull)
    for mz_w in (-15.0, -9.8, -4.6, 0.6, 5.8, 11.0):
        add_box(out, 56.70, 19.9, mz_w, 0.24, 15.6, 0.34, mull)
    # Stepped promenade stairs flanking the convention block seaward/south edge
    for st_i in range(6):
        sy = 4.0 + st_i * 1.35
        add_box(out, 53.5 + st_i * 1.1, sy, 18.8, 4.8, 0.85, 5.6, conc)
        add_box(out, 53.5 + st_i * 1.1, sy, -20.2, 4.8, 0.85, 4.2, conc)
    add_box(out, 69.0, 28.6, -2.0, 24.8, 0.55, 34.8, mull)
    # 5 iconic white peaked tensile sails, tapered masts & stay cables
    mast_xs = [-52.0, -29.0, -6.0, 17.0, 40.0]
    for idx, mx in enumerate(mast_xs):
        peak_y = 43.0 - idx * 2.2
        base_y = 12.6
        # Twin canted side sails sweeping steeply from mast peak down to edge anchors
        apex = (mx, peak_y, 0.0)
        add_rod(out, (mx, base_y, 0.0), apex, 0.68, 0.24, 6, white)
        add_rod(out, (mx, peak_y - 0.5, 0.0), (mx, peak_y + 1.8, 0.0), 0.22, 0.10, 5, steel)
        for s in (-1, 1):
            a_front = Vector((mx - 11.2, base_y + 1.1, s * 17.5))
            a_back = Vector((mx + 12.6, base_y + 1.1, s * 17.5))
            a_mid = Vector((mx + 0.5, base_y + 0.9, s * 19.4))
            for q0, q1, col in ((a_front, a_mid, sail_w), (a_mid, a_back, sail_sh)):
                segs = 4
                prev_row = None
                for r in range(segs + 1):
                    v = r / segs
                    row = []
                    for c in range(segs + 1):
                        u = c / segs
                        base = q0.lerp(q1, u)
                        p = Vector(apex).lerp(base, v)
                        sag = 3.2 * v * (1.0 - v) * (0.4 + 0.6 * (1.0 - abs(u - 0.5) * 2.0))
                        p.y -= sag
                        p.z *= (1.0 - 0.08 * v * (1.0 - v))
                        row.append(p)
                    if prev_row is not None:
                        for c in range(segs):
                            add_quad(out, prev_row[c], prev_row[c+1], row[c+1], row[c], col)
                    prev_row = row
            # Stay cables from mast top down to pier edge anchors
            for tx in (mx - 12.0, mx + 12.0):
                add_rod(out, (mx, peak_y - 0.8, 0.0), (tx, base_y + 0.8, s * 20.8), 0.09, 0.09, 4, steel, False)
        # Forward diagonal ridge sail connecting toward next peak
        if idx < len(mast_xs) - 1:
            nx = mast_xs[idx + 1]
            ny = 43.0 - (idx + 1) * 2.2
            add_rod(out, apex, (nx, ny, 0.0), 0.14, 0.14, 4, steel, False)
            add_rod(out, (mx, peak_y - 0.6, 0.0), (nx - 3.0, base_y + 1.5, 0.0), 0.11, 0.11, 4, steel, False)
            for s in (-1, 1):
                c0 = Vector((mx, peak_y - 1.2, 0.0))
                c1 = Vector(((mx + nx) * 0.5, base_y + 2.8, s * 9.5))
                c2 = Vector((nx, base_y + 6.5, s * 2.0))
                add_tri(out, c0, c1, c2, sail_w if s > 0 else sail_sh)
    return out
def build_skytrain_car():
    out = []
    white, roof_g = rgb_hex(0xf2f4f6), rgb_hex(0xd4d9df)
    blue, gold = rgb_hex(0x0d52a0), rgb_hex(0xf4be1a)
    glass, frame_dk = rgb_hex(0x16222e), rgb_hex(0x282d33)
    head, tail = rgb_hex(0xfff4cf), rgb_hex(0xd92f26)
    # Underframe skirt, bogies & wheels resting at y=0
    add_box(out, 0.0, 0.42, 0.0, 15.8, 0.48, 2.32, frame_dk)
    for bx in (-5.2, 5.2):
        add_box(out, bx, 0.28, 0.0, 2.6, 0.36, 2.1, frame_dk)
        for wx in (-0.85, 0.85):
            for s in (-1, 1):
                add_rod(out, (bx + wx, 0.30, s * 0.88), (bx + wx, 0.30, s * 1.05), 0.30, 0.30, 8, rgb_hex(0x454c54))
    # Main aluminum body & rounded aerodynamic roof crown (~17m long)
    add_box(out, 0.0, 1.82, 0.0, 16.4, 2.38, 2.64, white)
    add_box(out, 0.0, 3.09, 0.0, 16.0, 0.22, 2.34, roof_g)
    add_box(out, 0.0, 3.23, 0.0, 15.2, 0.14, 1.80, white)
    for hx in (-4.4, 4.4):
        add_box(out, hx, 3.31, 0.0, 2.4, 0.16, 1.35, rgb_hex(0xc4cbd2))
    # Sloped nose / tail fairings + dark wrap-around windshields + lamps
    for s in (-1, 1):
        add_box(out, s * 8.38, 1.72, 0.0, 0.46, 2.18, 2.46, white, rz=s * 0.08)
        add_box(out, s * 8.56, 2.15, 0.0, 0.18, 1.24, 1.98, glass, rz=s * 0.11)
        add_box(out, s * 8.61, 2.66, 0.0, 0.12, 0.16, 1.20, rgb_hex(0xffa836))
        add_box(out, s * 8.58, 0.72, 0.0, 0.24, 0.32, 1.72, frame_dk)
        for z in (-0.82, 0.82):
            add_box(out, s * 8.62, 1.05, z, 0.10, 0.20, 0.26, head if s > 0 else tail)
    # Royal blue + gold swooping wave stripes & side windows + doors
    for side in (-1, 1):
        zs = side * 1.335
        # Dark passenger window bays & twin sliding door pairs
        for wx, ww in ((-6.3, 1.5), (-4.0, 1.6), (-1.75, 1.35), (1.75, 1.35), (4.0, 1.6), (6.3, 1.5)):
            add_box(out, wx, 2.22, zs, ww, 0.88, 0.06, glass)
        for dx in (-2.85, 0.0, 2.85):
            add_box(out, dx, 1.88, zs - side * 0.01, 1.12, 1.72, 0.05, rgb_hex(0xe4e8ec))
            add_box(out, dx - 0.26, 2.22, zs + side * 0.01, 0.42, 0.88, 0.05, glass)
            add_box(out, dx + 0.26, 2.22, zs + side * 0.01, 0.42, 0.88, 0.05, glass)
        # Signature Mark II blue & gold wave ribbon along side skirt
        segs = 10
        for i in range(segs):
            x0 = -8.0 + i * (16.0 / segs)
            x1 = x0 + (16.0 / segs)
            u0, u1 = i / segs, (i + 1) / segs
            yb0 = 0.72 + 0.42 * sin(u0 * pi) ** 1.4 + 0.18 * u0
            yb1 = 0.72 + 0.42 * sin(u1 * pi) ** 1.4 + 0.18 * u1
            add_quad(out, (x0, yb0, zs + side * 0.015), (x1, yb1, zs + side * 0.015),
                     (x1, yb1 + 0.40, zs + side * 0.015), (x0, yb0 + 0.40, zs + side * 0.015),
                     blue, (0.0, 0.0, side))
            add_quad(out, (x0, yb0 + 0.40, zs + side * 0.016), (x1, yb1 + 0.40, zs + side * 0.016),
                     (x1, yb1 + 0.54, zs + side * 0.016), (x0, yb0 + 0.54, zs + side * 0.016),
                     gold, (0.0, 0.0, side))
    return out
def build_mobi_dock():
    out = []
    silver, silver_dk = rgb_hex(0xc5cbd0), rgb_hex(0x889098)
    teal = rgb_hex(0x00a5b5)
    tire, saddle = rgb_hex(0x1f2226), rgb_hex(0x282b30)
    basket_g = rgb_hex(0x7e858c)
    def add_wheel(cx, cy, cz, r=0.33, segs=10):
        for i in range(segs):
            a0, a1 = i * tau / segs, (i + 1) * tau / segs
            p0 = (cx, cy + sin(a0) * r, cz + cos(a0) * r)
            p1 = (cx, cy + sin(a1) * r, cz + cos(a1) * r)
            add_rod(out, p0, p1, 0.032, 0.032, 4, tire, False)
        add_rod(out, (cx - 0.04, cy, cz), (cx + 0.04, cy, cz), 0.045, 0.045, 5, silver_dk)
        for k in range(3):
            a = k * tau / 3
            add_rod(out, (cx, cy - sin(a) * r, cz - cos(a) * r),
                    (cx, cy + sin(a) * r, cz + cos(a) * r), 0.008, 0.008, 3, silver, False)
    # 7.5m silver docking platform, rear rail & kiosk totem
    add_box(out, 0.0, 0.045, 0.05, 7.5, 0.09, 1.32, silver)
    add_box(out, 0.0, 0.08, -0.52, 7.4, 0.14, 0.18, silver_dk)
    # Kiosk pylon at left end (-3.35, -0.22) facing +Z
    add_box(out, -3.35, 1.08, -0.22, 0.44, 2.08, 0.28, silver)
    add_box(out, -3.35, 1.88, -0.07, 0.40, 0.36, 0.04, teal)
    add_box(out, -3.35, 1.44, -0.07, 0.32, 0.30, 0.03, rgb_hex(0x1a2c33))
    add_box(out, -3.35, 2.15, -0.22, 0.50, 0.06, 0.38, tire)
    # 5 docking bollards + 5 teal/silver Mobi step-through bikes
    for i in range(5):
        bx = -1.9 + i * 1.15
        add_box(out, bx, 0.44, -0.34, 0.18, 0.78, 0.22, silver)
        add_box(out, bx, 0.72, -0.22, 0.12, 0.10, 0.03, teal)
        # Wheels (front docked into bollard at z=-0.06, rear at z=0.98)
        add_wheel(bx, 0.35, -0.06, 0.33, 10)
        add_wheel(bx, 0.35, 0.98, 0.33, 10)
        # Rear grey skirt guard + iconic #00a5b5 circular badge on both sides
        add_box(out, bx, 0.54, 1.00, 0.10, 0.36, 0.62, silver_dk)
        for s in (-1, 1):
            add_rod(out, (bx + s * 0.04, 0.54, 1.02), (bx + s * 0.065, 0.54, 1.02), 0.12, 0.12, 8, teal)
        # Curved step-through silver frame with teal down-tube band & fork
        add_rod(out, (bx, 0.35, -0.06), (bx, 0.92, 0.10), 0.028, 0.030, 5, silver)
        add_rod(out, (bx, 0.92, 0.10), (bx, 1.04, 0.18), 0.026, 0.026, 5, teal)
        add_rod(out, (bx, 0.80, 0.10), (bx, 0.42, 0.44), 0.034, 0.034, 5, teal)
        add_rod(out, (bx, 0.42, 0.44), (bx, 0.35, 0.98), 0.022, 0.020, 4, silver)
        add_rod(out, (bx, 0.42, 0.44), (bx, 0.84, 0.66), 0.028, 0.026, 5, silver)
        add_rod(out, (bx, 0.84, 0.66), (bx, 0.35, 0.98), 0.020, 0.020, 4, silver)
        add_rod(out, (bx, 0.84, 0.66), (bx, 0.98, 0.72), 0.020, 0.020, 4, silver)
        # Padded black saddle + handlebars + grey front basket + teal keypad
        add_box(out, bx, 1.00, 0.73, 0.21, 0.08, 0.27, saddle)
        add_rod(out, (bx - 0.26, 1.06, 0.28), (bx, 1.07, 0.16), 0.020, 0.020, 4, silver)
        add_rod(out, (bx + 0.26, 1.06, 0.28), (bx, 1.07, 0.16), 0.020, 0.020, 4, silver)
        add_rod(out, (bx - 0.28, 1.06, 0.30), (bx - 0.19, 1.06, 0.24), 0.025, 0.025, 4, tire)
        add_rod(out, (bx + 0.28, 1.06, 0.30), (bx + 0.19, 1.06, 0.24), 0.025, 0.025, 4, tire)
        add_box(out, bx, 0.93, -0.09, 0.32, 0.21, 0.26, basket_g)
        add_box(out, bx, 1.08, 0.14, 0.18, 0.05, 0.14, teal, rx=0.45)
    return out
def build_bike_handlebar():
    out = []
    silver, chrome = rgb_hex(0xcbd1d6), rgb_hex(0xe4e9ed)
    teal, lcd_dk = rgb_hex(0x00a5b5), rgb_hex(0x132b32)
    rubber, metal_dk = rgb_hex(0x1c2024), rgb_hex(0x464c52)
    basket_g, basket_in = rgb_hex(0x828990), rgb_hex(0x555c63)
    btn_w = rgb_hex(0xf4f8f9)
    # Steering stem rising from below viewport center
    add_rod(out, (0.0, -0.05, 0.02), (0.0, 0.145, 0.00), 0.022, 0.024, 12, silver)
    add_box(out, 0.0, 0.128, 0.005, 0.056, 0.036, 0.056, metal_dk)
    # Swept-back curved handlebar tube (left & right symmetric splines)
    for s in (-1, 1):
        pts = [(0.0, 0.145, 0.00), (s * 0.075, 0.156, 0.005), (s * 0.145, 0.172, 0.038),
               (s * 0.205, 0.184, 0.092), (s * 0.268, 0.190, 0.146), (s * 0.305, 0.188, 0.182)]
        for i in range(len(pts) - 1):
            r = 0.0135 if i < 3 else 0.0195
            col = silver if i < 3 else rubber
            add_rod(out, pts[i], pts[i + 1], r, r, 10, col, cap=(i == len(pts) - 2))
        # Twist-shift collar on right & clamp flange on both
        add_rod(out, (s * 0.195, 0.182, 0.082), (s * 0.218, 0.186, 0.104), 0.023, 0.022, 10, metal_dk)
        # Silver brake lever blade tucked forward (-Z) of grip
        add_rod(out, (s * 0.185, 0.172, 0.068), (s * 0.275, 0.168, 0.108), 0.006, 0.004, 6, chrome)
        add_rod(out, (s * 0.275, 0.168, 0.108), (s * 0.285, 0.167, 0.118), 0.007, 0.007, 6, chrome)
        # Curved black brake cable arching cleanly toward headtube
        c_pts = [(s * 0.18, 0.165, 0.062), (s * 0.13, 0.125, 0.015), (s * 0.06, 0.082, -0.028), (0.0, 0.045, -0.032)]
        for i in range(len(c_pts) - 1):
            add_rod(out, c_pts[i], c_pts[i + 1], 0.004, 0.004, 5, rubber, False)
    # Chrome domed bell + black striker lever on left handlebar
    add_rod(out, (-0.168, 0.176, 0.056), (-0.168, 0.200, 0.056), 0.021, 0.017, 12, chrome)
    add_rod(out, (-0.168, 0.200, 0.056), (-0.168, 0.212, 0.056), 0.017, 0.007, 12, chrome)
    add_box(out, -0.145, 0.194, 0.072, 0.022, 0.007, 0.012, rubber, ry=-0.6)
    # Slim angled keypad bezel tilted toward rider (+rx faces +Z/+Y)
    kp_y, kp_z, kp_rx = 0.168, 0.024, 0.68
    add_box(out, 0.0, kp_y, kp_z, 0.132, 0.026, 0.098, metal_dk, rx=kp_rx)
    M = Matrix.Translation((0.0, kp_y, kp_z)) @ Matrix.Rotation(kp_rx, 4, 'X')
    def kp_box(lx, ly, lz, sx, sy, sz, col):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.transform(bm, matrix=M @ Matrix.Translation((lx, ly, lz)) @ Matrix.Diagonal((sx, sy, sz, 1)), verts=bm.verts)
        emit_bm(bm, out, lambda f: shade_rgb(col, 0.94 + 0.08 * max(0.0, f.normal.y)))
    kp_box(0.0, 0.011, 0.0, 0.126, 0.008, 0.092, silver)
    kp_box(0.0, 0.0155, 0.0, 0.114, 0.004, 0.082, teal)
    kp_box(0.0, 0.0185, -0.011, 0.050, 0.0035, 0.017, lcd_dk)
    # 2 rows of 5 raised white digit buttons + X cancel & enter key
    for row, lz in enumerate((0.011, 0.026)):
        for col_i in range(5):
            kp_box(-0.032 + col_i * 0.016, 0.019, lz, 0.0095, 0.0035, 0.0095, btn_w)
    kp_box(-0.038, 0.0188, -0.011, 0.010, 0.0035, 0.010, btn_w)
    kp_box(0.038, 0.0188, -0.011, 0.010, 0.0035, 0.010, rgb_hex(0x0b5f69))
    # Subtle braided grey lock cable loop curving from right console side
    l_pts = [(0.068, 0.165, 0.03), (0.140, 0.145, -0.03), (0.162, 0.095, -0.095), (0.095, 0.055, -0.135)]
    for i in range(len(l_pts) - 1):
        add_rod(out, l_pts[i], l_pts[i + 1], 0.005, 0.005, 5, rgb_hex(0x9aa2a8), False)
    # Refined wire-mesh front basket with tubular rim, horizontal rings & thin ribs
    by0, by1, bz0, bz1 = 0.042, 0.194, -0.335, -0.148
    bw0, bw1, z_f1, z_b1 = 0.142, 0.168, bz0 - 0.022, bz1 + 0.016
    wire_c, rim_c = rgb_hex(0x6d747b), rgb_hex(0x525960)
    add_box(out, 0.0, by0, (bz0 + bz1) * 0.5, bw0 * 2, 0.010, bz1 - bz0, basket_in)
    def b_ring(f):
        y = by0 + (by1 - by0) * f
        w = bw0 + (bw1 - bw0) * f
        zf, zb = bz0 + (z_f1 - bz0) * f, bz1 + (z_b1 - bz1) * f
        return [(-w, y, zf), (w, y, zf), (w, y, zb), (-w, y, zb)]
    for f, r, col in ((0.35, 0.0038, wire_c), (0.70, 0.0038, wire_c), (1.0, 0.0095, rim_c)):
        cs = b_ring(f)
        for k in range(4):
            add_rod(out, cs[k], cs[(k + 1) % 4], r, r, 6 if f == 1.0 else 4, col, False)
    c0, c1 = b_ring(0.0), b_ring(1.0)
    for k in range(4):
        p0, p1, q0, q1 = Vector(c0[k]), Vector(c0[(k + 1) % 4]), Vector(c1[k]), Vector(c1[(k + 1) % 4])
        n_ribs = 7 if k % 2 == 0 else 5
        for i in range(n_ribs + 1):
            u = i / n_ribs
            r = 0.0065 if (i == 0 or i == n_ribs) else 0.0032
            add_rod(out, p0.lerp(p1, u), q0.lerp(q1, u), r, r, 4, rim_c if r > 0.005 else wire_c, False)
    add_box(out, 0.0, 0.120, bz0 + 0.006, 0.18, 0.064, 0.005, teal, rx=-0.14)
    return out
models = {
    'science_world': build_science_world(),
    'canada_place': build_canada_place(),
    'skytrain_car': build_skytrain_car(),
    'mobi_dock': build_mobi_dock(),
    'bike_handlebar': build_bike_handlebar(),
}

buf, meta = bytearray(), {}
for m_name, faces in models.items():
    max_coord = max(0.01, max(abs(c) for vs, _, _ in faces for p in vs for c in p))
    scale = max_coord / 32000.0
    V, idx, vmap = [], [], {}
    bounds = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for vs, (r, g, b), (nx, ny, nz) in faces:
        nl = max(1e-4, sqrt(nx * nx + ny * ny + nz * nz))
        qx, qy, qz = max(-127, min(127, round(nx / nl * 127))), max(-127, min(127, round(ny / nl * 127))), max(-127, min(127, round(nz / nl * 127)))
        for px, py, pz in vs:
            bounds = [min(bounds[0], px), min(bounds[1], py), min(bounds[2], pz),
                      max(bounds[3], px), max(bounds[4], py), max(bounds[5], pz)]
            key = (max(-32767, min(32767, round(px / scale))),
                   max(-32767, min(32767, round(py / scale))),
                   max(-32767, min(32767, round(pz / scale))),
                   qx, qy, qz, r, g, b)
            vi = vmap.get(key)
            if vi is None:
                vi = len(V)
                vmap[key] = vi
                V.append(key)
            idx.append(vi)
    v_off = len(buf)
    for vi in V: buf.extend(struct.pack('<hhhbbbBBBx', *vi))
    if len(buf) % 4: buf.extend(b'\x00' * (4 - len(buf) % 4))
    i_off, use32 = len(buf), len(V) > 65535
    for ii in idx: buf.extend(struct.pack('<I' if use32 else '<H', ii))
    if len(buf) % 4: buf.extend(b'\x00' * (4 - len(buf) % 4))
    meta[m_name] = {'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx),
                    'scale': round(scale, 8), 'u32': use32, 'bounds': [round(x, 2) for x in bounds]}
    print(f"Model {m_name:16s}: verts={len(V):5d}, tris={len(idx)//3:5d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_urban.py
const urbanModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const urbanModelsBin = "{comp}";
let _cached = null;
async function loadUrbanModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(urbanModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab), out = {{}};
  for (const [name, m] of Object.entries(urbanModelsMeta)) {{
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
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-urban.js')
with open(out_path, 'w', encoding='utf-8') as f: f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
