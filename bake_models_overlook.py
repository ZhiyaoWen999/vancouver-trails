"""Headless Blender 3.6 asset baker for Overlook scenes (Light, Grouse, Cypress).
Engine coordinates: +X East/right, +Y Up (m), +Z South/aft (-Z North/forward)."""
import bpy, bmesh, math, struct, zlib, base64, os, json
from math import pi, sin, cos, sqrt
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

PAL = {
    'lh_white':   'f1ede2', 'lh_cream':   'e3dcd0', 'lh_plinth':  '8c867c',
    'lh_granite': '69655d', 'lh_red':     'a62824', 'lh_red_dk':  '7c201c',
    'lh_iron':    '2c3338', 'lh_steel':   '4f5960', 'lh_door':    '8a2722',
    'lh_brass':   'cf9e46', 'lh_glass':   '234761', 'lh_fresnel': 'ffd675',
    'lh_fres_dk': 'd99636',
    'cab_red':    'b82722', 'cab_red_lt': 'cf382d', 'cab_ivory':  'e5dfc9',
    'cab_skirt':  '2b3135', 'cab_steel':  '596268', 'cab_dk':     '343b40',
    'cab_glass':  '203d4f', 'cab_int':    '252a2e', 'cab_alum':   'a6aeb3',
    'tw_galv':    '8e989e', 'tw_galv_dk': '667076', 'tw_conc':    '959187',
    'tw_iron':    '3c454a', 'tw_yellow':  'c99d2d',
    'car_body':   'f4f4f2', 'car_trim':   '44484d', 'car_tire':   '292b2d',
    'car_rim':    'e0e4e6', 'car_glass':  '3a444d', 'car_head':   'fff6dc',
    'car_tail':   'c7453a', 'car_box':    '52585e', 'car_rail':   'b8bec2',
    'sc_iron':    '384147', 'sc_alum':    '9ba3a8', 'sc_alum_dk': '626b70',
    'sc_chrome':  'cfd5d8', 'sc_rubber':  '24282b', 'sc_lens':    '2a5572',
    'sc_coin':    'b58b3a',
}

groups = {}
cur_model = 'lighthouse_tower'

def add_face(verts, mat='lh_white', smooth=False, bevel=0.0):
    key = (cur_model, mat, smooth, round(bevel, 4))
    v, f = groups.setdefault(key, ([], []))
    i = len(v)
    v.extend([(p[0], -p[2], p[1]) for p in verts])
    f.append(tuple(range(i, len(v))))

def cap_fan(ring, rev, mat, smooth=False, bevel=0.0):
    n = len(ring)
    c = (sum(p[0] for p in ring) / n, sum(p[1] for p in ring) / n, sum(p[2] for p in ring) / n)
    for i in range(n):
        a, b = ring[i - 1], ring[i]
        add_face([c, b, a] if rev else [c, a, b], mat, smooth, bevel)

def loft(rings, mat='lh_white', smooth=False, bevel=0.0, caps=True):
    if caps:
        cap_fan(rings[0], True, mat, smooth, bevel)
        cap_fan(rings[-1], False, mat, smooth, bevel)
    for P, Q in zip(rings, rings[1:]):
        for i in range(len(P)):
            add_face([P[i - 1], P[i], Q[i], Q[i - 1]], mat, smooth, bevel)

def poly_ring(y, r, n=6, phase=0.0, cx=0.0, cz=0.0):
    return [(cx + r * cos(phase + 2 * pi * i / n), y, cz + r * sin(phase + 2 * pi * i / n)) for i in range(n)]

def box(cx, y0, cz, wx, hy, dz, mat='lh_white', bevel=0.0, smooth=False, tx=1.0, tz=1.0, sx=0.0, sz=0.0):
    hx, hz = wx * 0.5, dz * 0.5
    p = [(cx - hx, y0, cz - hz), (cx + hx, y0, cz - hz), (cx + hx, y0, cz + hz), (cx - hx, y0, cz + hz)]
    q = [(cx + sx - hx * tx, y0 + hy, cz + sz - hz * tz), (cx + sx + hx * tx, y0 + hy, cz + sz - hz * tz),
         (cx + sx + hx * tx, y0 + hy, cz + sz + hz * tz), (cx + sx - hx * tx, y0 + hy, cz + sz + hz * tz)]
    add_face(p[::-1], mat, smooth, bevel)
    add_face(q, mat, smooth, bevel)
    for i in range(4):
        add_face([p[i - 1], p[i], q[i], q[i - 1]], mat, smooth, bevel)

def rod(a, b, r, mat='lh_steel', n=10, r2=None, smooth=True, bevel=0.0):
    a, b = Vector(a), Vector(b)
    if (b - a).length < 1e-4:
        return
    d = (b - a).normalized()
    l = d.orthogonal().normalized()
    u = d.cross(l)
    rb = r if r2 is None else r2
    P = [tuple(a + r * (cos(2 * pi * i / n) * l + sin(2 * pi * i / n) * u)) for i in range(n)]
    Q = [tuple(b + rb * (cos(2 * pi * i / n) * l + sin(2 * pi * i / n) * u)) for i in range(n)]
    loft([P, Q], mat, smooth, bevel, caps=True)

def tube(pts, r, mat='lh_steel', n=8, smooth=True):
    for a, b in zip(pts, pts[1:]):
        rod(a, b, r, mat, n, smooth=smooth)

def oval(cx, cy, cz, rx, ry, rz, mat='lh_red', n=14, m=8, smooth=True):
    rings = []
    for j in range(m + 1):
        a = pi * (j / m - 0.5)
        ca, sa = max(0.002, cos(a)), sin(a)
        rings.append([(cx + ca * rx * cos(2 * pi * i / n), cy + sa * ry, cz + ca * rz * sin(2 * pi * i / n)) for i in range(n)])
    loft(rings, mat, smooth=smooth, caps=False)

def torus_y(cx, cy, cz, R, r, mat='lh_iron', n=24, m=6):
    for i in range(n):
        a0, a1 = 2 * pi * i / n, 2 * pi * (i + 1) / n
        rings = [[(cx + (R + r * cos(2 * pi * j / m)) * cos(a), cy + r * sin(2 * pi * j / m),
                   cz + (R + r * cos(2 * pi * j / m)) * sin(a)) for j in range(m)] for a in (a0, a1)]
        loft(rings, mat, smooth=True, caps=False)

# ==============================================================================
# 1. LIGHTHOUSE_TOWER (Point Atkinson hexagonal buttressed concrete tower)
# ==============================================================================
cur_model = 'lighthouse_tower'
def lh_r(y):
    return 2.65 + (1.95 - 2.65) * max(0.0, min(1.0, y / 12.6))

def lh_ap(y):
    return lh_r(y) * cos(pi / 6)

# Stepped hexagonal granite & concrete plinth (-1.8 .. +0.42 m)
loft([poly_ring(-1.80, 3.92, 6, pi / 6), poly_ring(-0.08, 3.72, 6, pi / 6)], 'lh_granite', False, 0.03)
loft([poly_ring(-0.08, 3.68, 6, pi / 6), poly_ring(0.28, 3.48, 6, pi / 6),
      poly_ring(0.42, 3.18, 6, pi / 6)], 'lh_plinth', False, 0.03)

# Tapered whitewashed hexagonal tower shaft (0.0 .. 12.6 m; flat faces at +-X)
loft([poly_ring(0.0, 2.65, 6, pi / 6), poly_ring(12.6, 1.95, 6, pi / 6)], 'lh_white', False, 0.03)
for yb, rh in [(2.8, 0.07), (6.0, 0.07), (9.2, 0.07), (11.65, 0.14)]:
    rb = lh_r(yb) + rh
    loft([poly_ring(yb - 0.10, rb - 0.02, 6, pi / 6), poly_ring(yb, rb + 0.04, 6, pi / 6),
          poly_ring(yb + 0.12, rb - 0.03, 6, pi / 6)], 'lh_cream', False, 0.01)

# 6 signature flared concrete exterior buttresses at hex vertices (30, 90, 150, 210, 270, 330 deg)
bt_stations = [(-1.60, 3.82, 0.34), (-0.10, 3.70, 0.33), (0.50, 3.62, 0.31),
               (2.00, 3.24, 0.29), (4.00, 2.86, 0.26), (6.20, 2.55, 0.23),
               (8.40, 2.31, 0.20), (10.30, 2.13, 0.18), (11.80, 1.99, 0.16)]
for bi in range(6):
    ang = pi / 6 + bi * pi / 3
    ca, sa, tx, tz = cos(ang), sin(ang), -sin(ang), cos(ang)
    rings = []
    for ys, r_out, hw in bt_stations:
        r_in = lh_r(ys) - 0.28
        ro_cap = r_out - 0.06
        rings.append([
            (r_in * ca - hw * tx, ys, r_in * sa - hw * tz),
            (ro_cap * ca - hw * 0.88 * tx, ys, ro_cap * sa - hw * 0.88 * tz),
            (r_out * ca - hw * 0.42 * tx, ys, r_out * sa - hw * 0.42 * tz),
            (r_out * ca + hw * 0.42 * tx, ys, r_out * sa + hw * 0.42 * tz),
            (ro_cap * ca + hw * 0.88 * tx, ys, ro_cap * sa + hw * 0.88 * tz),
            (r_in * ca + hw * tx, ys, r_in * sa + hw * tz),
        ])
    loft(rings, 'lh_white', False, 0.025)
    # Red painted buttress nose weather-cap at top & chamfered plinth collar
    yt, rt, hwt = bt_stations[-1]
    box(rt * ca, yt - 0.05, rt * sa, 0.28, 0.18, 0.28, 'lh_cream', 0.02)

# Recessed west-facing (-X) casement windows with red sills/lintels (y = 3.6, 7.5, 10.2)
for wy, wh, ww in [(3.6, 1.48, 0.86), (7.5, 1.44, 0.84), (10.2, 1.32, 0.80)]:
    ax = -lh_ap(wy)
    box(ax - 0.04, wy - wh * 0.5, 0.0, 0.24, wh, ww + 0.16, 'lh_cream', 0.015)
    box(ax - 0.13, wy - wh * 0.44, 0.0, 0.08, wh * 0.88, ww * 0.84, 'lh_glass')
    box(ax - 0.17, wy - 0.025, 0.0, 0.04, 0.05, ww * 0.88, 'lh_white')
    box(ax - 0.17, wy - wh * 0.44, 0.0, 0.04, wh * 0.88, 0.05, 'lh_white')
    box(ax - 0.14, wy - wh * 0.5 - 0.12, 0.0, 0.36, 0.13, ww + 0.30, 'lh_red', 0.015)
    box(ax - 0.13, wy + wh * 0.5 - 0.01, 0.0, 0.34, 0.14, ww + 0.32, 'lh_red', 0.015)

# Secondary upper slit windows on NW & SW flat faces (+-120 deg) for 360-degree authenticity
for wy in (5.6, 9.0):
    ap = lh_ap(wy)
    for ang in (2 * pi / 3, 4 * pi / 3):
        ca, sa = cos(ang), sin(ang)
        rod((ap * ca, wy - 0.52, ap * sa), (ap * ca, wy + 0.52, ap * sa), 0.26, 'lh_glass', 4, smooth=False)
        rod(((ap + 0.06) * ca, wy - 0.58, (ap + 0.06) * sa), ((ap + 0.06) * ca, wy - 0.48, (ap + 0.06) * sa), 0.32, 'lh_red', 4, smooth=False)
        rod(((ap + 0.06) * ca, wy + 0.48, (ap + 0.06) * sa), ((ap + 0.06) * ca, wy + 0.58, (ap + 0.06) * sa), 0.32, 'lh_red', 4, smooth=False)

# Red-roofed entry vestibule on the landward side (+X)
box(3.25, -1.60, 0.0, 2.65, 1.72, 2.60, 'lh_granite', 0.02)
box(3.15, 0.10, 0.0, 2.55, 2.68, 2.38, 'lh_white', 0.025)
box(3.15, 2.74, 0.0, 2.76, 0.14, 2.62, 'lh_cream', 0.015)
# Gabled crimson standing-seam vestibule roof
vr_p0 = [(1.80, 2.86, -1.42), (4.62, 2.86, -1.42), (4.62, 2.86, 1.42), (1.80, 2.86, 1.42)]
vr_top = [(1.80, 3.74, 0.0), (4.56, 3.74, 0.0)]
add_face([vr_p0[0], vr_p0[1], vr_top[1], vr_top[0]], 'lh_red', False, 0.015)
add_face([vr_p0[2], vr_p0[3], vr_top[0], vr_top[1]], 'lh_red_dk', False, 0.015)
add_face([vr_p0[1], vr_p0[2], vr_top[1]], 'lh_white', False, 0.01)
for rx in (2.25, 2.80, 3.35, 3.90, 4.42):
    rod((rx, 3.75, 0.0), (rx, 2.87, -1.40), 0.026, 'lh_red_dk', 4, smooth=False)
    rod((rx, 3.75, 0.0), (rx, 2.87, 1.40), 0.026, 'lh_red_dk', 4, smooth=False)
# Paneled crimson keeper door (+X face), transom & 2 concrete entry steps
box(4.44, 0.12, 0.0, 0.10, 2.18, 1.16, 'lh_cream', 0.01)
box(4.48, 0.14, 0.0, 0.06, 2.04, 0.96, 'lh_door', 0.01)
box(4.52, 1.62, 0.0, 0.04, 0.36, 0.68, 'lh_glass')
rod((4.54, 1.05, 0.33), (4.59, 1.05, 0.33), 0.032, 'lh_brass', 8)
box(4.78, -0.18, 0.0, 0.72, 0.28, 1.54, 'lh_plinth', 0.02)
box(5.16, -0.45, 0.0, 0.52, 0.30, 1.62, 'lh_granite', 0.02)

# Corbelled gallery deck (y = 12.65..13.45, r = 3.15) & 12 radial corbel brackets
for ci in range(12):
    ang = ci * pi / 6
    ca, sa = cos(ang), sin(ang)
    rod((1.95 * ca, 11.72, 1.95 * sa), (3.00 * ca, 12.68, 3.00 * sa), 0.14, 'lh_cream', 6, 0.17, smooth=False)
    rod((1.98 * ca, 12.16, 1.98 * sa), (2.94 * ca, 12.68, 2.94 * sa), 0.10, 'lh_iron', 6, 0.11, smooth=False)
loft([poly_ring(12.56, 2.02, 20), poly_ring(12.74, 2.92, 20)], 'lh_cream', True)
loft([poly_ring(12.65, 2.98, 20), poly_ring(12.94, 3.12, 20)], 'lh_red', True)
loft([poly_ring(12.94, 3.15, 20), poly_ring(13.22, 3.15, 20)], 'lh_iron', True)
loft([poly_ring(13.22, 3.00, 20), poly_ring(13.45, 2.96, 20)], 'lh_red_dk', True)
# 16 steel gallery stanchions & handrails
for si in range(16):
    ang = si * 2 * pi / 16
    px, pz = 3.04 * cos(ang), 3.04 * sin(ang)
    rod((px, 13.18, pz), (px, 14.34, pz), 0.045, 'lh_iron', 8)
    oval(px, 14.38, pz, 0.068, 0.068, 0.068, 'lh_iron', 8, 6)
torus_y(0.0, 14.32, 0.0, 3.04, 0.042, 'lh_iron', 24, 6)
torus_y(0.0, 13.80, 0.0, 3.04, 0.030, 'lh_steel', 24, 6)

# Decagonal red/white lantern house (y = 13.45..15.85, r = 2.08)
loft([poly_ring(13.45, 2.08, 10), poly_ring(13.88, 2.08, 10)], 'lh_red', False, 0.015)
loft([poly_ring(13.88, 2.07, 10), poly_ring(14.02, 2.07, 10)], 'lh_white', False, 0.01)
loft([poly_ring(14.02, 2.13, 10), poly_ring(14.12, 2.13, 10)], 'lh_red_dk', False, 0.01)
# Glazing drum: dark glass top/bottom collars framing ribbed golden Fresnel optic band
loft([poly_ring(14.12, 1.94, 10), poly_ring(14.28, 1.94, 10)], 'lh_glass', False)
loft([poly_ring(15.22, 1.94, 10), poly_ring(15.56, 1.94, 10)], 'lh_glass', False)
# Warm golden ribbed Fresnel lens drum visible cleanly across mid-band (14.26..15.24)
fr_rings = []
for fy, fr in [(14.26, 1.90), (14.34, 1.95), (14.42, 1.91), (14.54, 1.95), (14.66, 1.92),
               (14.75, 1.96), (14.84, 1.92), (14.96, 1.95), (15.08, 1.91), (15.16, 1.95), (15.24, 1.90)]:
    fr_rings.append(poly_ring(fy, fr, 20))
loft(fr_rings, 'lh_fresnel', True)
for fy in (14.42, 14.66, 14.84, 15.08):
    torus_y(0.0, fy, 0.0, 1.94, 0.025, 'lh_fres_dk', 20, 6)
# Decagonal vertical mullions + helical diamond astragal glazing bars
for li in range(10):
    a0 = li * 2 * pi / 10
    a1 = (li + 1) * 2 * pi / 10
    a2 = (li - 1) * 2 * pi / 10
    rod((2.01 * cos(a0), 14.10, 2.01 * sin(a0)), (2.01 * cos(a0), 15.58, 2.01 * sin(a0)), 0.036, 'lh_iron', 6)
    rod((2.02 * cos(a0), 14.10, 2.02 * sin(a0)), (2.02 * cos(a1), 15.56, 2.02 * sin(a1)), 0.030, 'lh_red_dk', 6)
    rod((2.02 * cos(a0), 14.10, 2.02 * sin(a0)), (2.02 * cos(a2), 15.56, 2.02 * sin(a2)), 0.030, 'lh_red_dk', 6)
# Upper cornice eaves (15.56..15.85)
loft([poly_ring(15.54, 2.06, 10), poly_ring(15.66, 2.22, 10), poly_ring(15.85, 2.26, 10)], 'lh_red', False, 0.015)

# Crimson concave-flared pagoda cupola roof, ball vent & weathervane (15.85..18.40 m)
cup_pts = [(15.84, 2.48), (15.98, 2.18), (16.24, 1.72), (16.58, 1.24),
           (16.92, 0.80), (17.20, 0.48), (17.36, 0.34)]
loft([poly_ring(y, r, 10) for y, r in cup_pts], 'lh_red', False, 0.01)
for li in range(10):
    a = li * 2 * pi / 10
    tube([(r * cos(a), y + 0.015, r * sin(a)) for y, r in cup_pts], 0.032, 'lh_red_dk', 5, False)
# Louvered vent neck, ball vent, lightning rod & weathervane cross-arrow
loft([poly_ring(17.32, 0.35, 12), poly_ring(17.64, 0.32, 12)], 'lh_red_dk', True)
oval(0.0, 17.84, 0.0, 0.25, 0.25, 0.25, 'lh_red', 14, 8)
rod((0.0, 18.06, 0.0), (0.0, 18.42, 0.0), 0.035, 'lh_iron', 8, 0.014)
rod((-0.36, 18.24, 0.0), (0.36, 18.24, 0.0), 0.020, 'lh_brass', 6)
rod((0.0, 18.24, -0.26), (0.0, 18.24, 0.26), 0.016, 'lh_brass', 6)
box(0.32, 18.18, 0.0, 0.14, 0.12, 0.02, 'lh_brass')

# ==============================================================================
# 2. SKYRIDE_CABIN (Grouse Skyride gondola; exact window-band clearance!)
# ==============================================================================
cur_model = 'skyride_cabin'
# Bogie cross-beam, pivot pin & dual sheave rockers at X = +-0.87 (cable level y = 0)
rod((-1.02, -0.18, 0.0), (1.02, -0.18, 0.0), 0.095, 'cab_steel', 8)
box(0.0, -0.26, 0.0, 0.36, 0.50, 0.44, 'cab_dk', 0.02)
rod((0.0, -0.20, 0.0), (0.0, 0.23, 0.0), 0.085, 'cab_steel', 10)
for sx in (-0.87, 0.87):
    box(sx, -0.28, 0.0, 0.22, 0.22, 1.56, 'cab_dk', 0.02)
    for sz in (-0.54, -0.18, 0.18, 0.54):
        rod((sx - 0.07, -0.02, sz), (sx + 0.07, -0.02, sz), 0.17, 'cab_steel', 12)
        rod((sx - 0.09, -0.02, sz), (sx + 0.09, -0.02, sz), 0.06, 'cab_dk', 8)
    rod((sx, -0.24, -0.18), (sx * 0.82, -2.04, -0.78), 0.072, 'cab_steel', 8)
    rod((sx, -0.24, 0.18), (sx * 0.82, -2.04, 0.78), 0.072, 'cab_steel', 8)
    rod((sx * 0.90, -1.16, -0.49), (sx * 0.90, -1.16, 0.49), 0.048, 'cab_dk', 6)
    rod((sx, -0.24, -0.18), (sx * 0.82, -2.04, 0.78), 0.036, 'cab_dk', 6)
rod((-0.82, -1.16, -0.49), (0.82, -1.16, -0.49), 0.044, 'cab_dk', 6)
rod((-0.82, -1.16, 0.49), (0.82, -1.16, 0.49), 0.044, 'cab_dk', 6)
for sz in (-0.78, 0.78):
    box(0.0, -2.14, sz, 1.62, 0.16, 0.24, 'cab_dk', 0.015)

# Gondola cabin hull (3.48 x 4.72 body; window band strictly 3.44 x 4.68!)
box(0.0, -5.42, 0.0, 3.16, 0.24, 4.38, 'cab_skirt', 0.04, tx=3.48 / 3.16, tz=4.72 / 4.38)
box(0.0, -5.18, 0.0, 3.48, 0.38, 4.72, 'cab_red', 0.035)
box(0.0, -4.80, 0.0, 3.48, 0.35, 4.72, 'cab_ivory', 0.025)
# End bumper pads
for sz in (-2.40, 2.40):
    box(0.0, -5.34, sz, 2.86, 0.16, 0.10, 'cab_skirt', 0.02)
# Window band core (-4.45 .. -2.56): STRICTLY +-1.72 x +-2.34 so landmarks.js glass clears!
box(0.0, -4.45, 0.0, 3.30, 1.89, 4.52, 'cab_int')
for sx in (-1.62, 1.62):
    for sz in (-2.24, 2.24):
        box(sx, -4.45, sz, 0.20, 1.89, 0.20, 'cab_red', 0.02)
for sx in (-1.67, 1.67):
    for sz in (-1.68, -0.84, 0.0, 0.84, 1.68):
        box(sx, -4.45, sz, 0.08, 1.89, 0.09, 'cab_dk')
for sz in (-2.29, 2.29):
    box(0.0, -4.45, sz, 0.10, 1.89, 0.08, 'cab_dk')
# Beveled header & sloped aerodynamic roof (-2.56 .. -2.04)
box(0.0, -2.56, 0.0, 3.48, 0.24, 4.72, 'cab_red', 0.03)
box(0.0, -2.32, 0.0, 3.48, 0.28, 4.72, 'cab_red_lt', 0.04, tx=3.18 / 3.48, tz=4.42 / 4.72)
box(0.0, -2.08, 0.0, 2.12, 0.10, 2.74, 'cab_alum', 0.02)
for sz in (-0.90, 0.0, 0.90):
    box(0.0, -2.00, sz, 1.56, 0.05, 0.18, 'cab_dk', 0.01)

# ==============================================================================
# 3. SKYRIDE_TOWER (12m unit-height tapered 4-leg X-braced lattice truss)
# ==============================================================================
cur_model = 'skyride_tower'
# Grounded concrete footing pad & base collar (-0.95 .. +0.65 m)
box(0.0, -0.95, 0.0, 4.10, 1.25, 4.10, 'tw_conc', 0.04)
for sx in (-1.62, 1.62):
    for sz in (-1.62, 1.62):
        box(sx, 0.28, sz, 0.68, 0.36, 0.68, 'tw_conc', 0.025)
def tw_pt(y, sx, sz):
    t = max(0.0, min(1.0, (y - 0.55) / 11.25))
    h = 1.62 + (0.68 - 1.62) * t
    return (sx * h, y, sz * h)
levels = [0.55, 2.40, 4.25, 6.10, 7.95, 9.80, 11.80]
corners = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
for c in corners:
    rod(tw_pt(levels[0], *c), tw_pt(levels[-1], *c), 0.095, 'tw_galv', 6, 0.075, smooth=False)
for k in range(len(levels) - 1):
    y0, y1 = levels[k], levels[k + 1]
    for ci in range(4):
        c0, c1 = corners[ci], corners[(ci + 1) % 4]
        p00, p01 = tw_pt(y0, *c0), tw_pt(y0, *c1)
        p10, p11 = tw_pt(y1, *c0), tw_pt(y1, *c1)
        rod(p10, p11, 0.048, 'tw_galv_dk', 4, smooth=False)
        rod(p00, p11, 0.036, 'tw_galv', 4, smooth=False)
        rod(p01, p10, 0.036, 'tw_galv', 4, smooth=False)
# Internal access ladder + safety hoops on +X side
for sz in (-0.20, 0.20):
    rod((1.10, 0.55, sz), (0.58, 11.70, sz), 0.024, 'tw_yellow', 5)
for rk in range(18):
    ry = 0.90 + rk * 0.60
    rx = 1.10 + (0.58 - 1.10) * (ry - 0.55) / 11.15
    rod((rx, ry, -0.20), (rx, ry, 0.20), 0.016, 'tw_yellow', 4)
# Upper cross-arm maintenance catwalk head (y = 11.68..12.00 m)
box(0.0, 11.62, 0.0, 6.20, 0.34, 1.32, 'tw_iron', 0.02)
box(0.0, 11.94, 0.0, 6.32, 0.08, 1.46, 'tw_galv_dk', 0.01)
for sx in (-1.0, 1.0):
    rod((sx * 0.68, 10.10, 0.0), (sx * 2.55, 11.64, 0.0), 0.068, 'tw_galv', 6, smooth=False)
    for sz in (-0.64, 0.64):
        rod((sx * 3.05, 11.98, sz), (sx * 3.05, 12.66, sz), 0.028, 'tw_yellow', 5)
for sz in (-0.64, 0.64):
    rod((-3.05, 12.64, sz), (3.05, 12.64, sz), 0.026, 'tw_yellow', 5)
    rod((-3.05, 12.32, sz), (3.05, 12.32, sz), 0.020, 'tw_galv', 4)

# ==============================================================================
# 4. OVERLOOK_CAR (Beveled crossover SUV, 2.1 x 4.3m, base y=0, neutral tint)
# ==============================================================================
cur_model = 'overlook_car'
# Lower dark cladding & bumpers (z = -2.14 front .. +2.14 rear)
box(0.0, 0.24, 0.0, 1.88, 0.22, 4.28, 'car_trim', 0.04)
# Main sculpted lower body beltline (0.44 .. 0.96 m)
box(0.0, 0.44, 0.02, 1.86, 0.52, 4.24, 'car_body', 0.06, tx=0.96, tz=0.98)
# Front hood taper & grille
box(0.0, 0.72, -1.42, 1.78, 0.26, 1.24, 'car_body', 0.05, tx=0.92, tz=0.86, sz=0.06)
box(0.0, 0.48, -2.06, 1.12, 0.28, 0.14, 'car_trim', 0.02)
for sx in (-0.70, 0.70):
    box(sx, 0.62, -2.08, 0.34, 0.14, 0.08, 'car_head', 0.015)
    box(sx, 0.76, 2.09, 0.36, 0.13, 0.08, 'car_tail', 0.015)
box(0.0, 0.46, 2.10, 1.48, 0.16, 0.10, 'car_trim', 0.02)
# Cabin greenhouse (raked windshield & rear hatch)
cab_b = [(-0.84, 0.94, -1.06), (0.84, 0.94, -1.06), (0.84, 0.94, 1.78), (-0.84, 0.94, 1.78)]
cab_t = [(-0.68, 1.54, -0.46), (0.68, 1.54, -0.46), (0.68, 1.54, 1.38), (-0.68, 1.54, 1.38)]
loft([cab_b, cab_t], 'car_glass', False, 0.03)
# Body-color roof cap, A/B/C pillars & rear spoiler
box(0.0, 1.52, 0.46, 1.42, 0.10, 1.94, 'car_body', 0.03, tx=0.95, tz=0.96)
box(0.0, 1.55, 1.48, 1.34, 0.06, 0.22, 'car_body', 0.015)
for sx in (-0.76, 0.76):
    rod((sx, 0.94, -1.02), (sx * 0.87, 1.53, -0.44), 0.055, 'car_body', 6, smooth=False)
    rod((sx, 0.94, 0.22), (sx * 0.88, 1.53, 0.24), 0.050, 'car_trim', 6, smooth=False)
    rod((sx, 0.94, 1.70), (sx * 0.87, 1.53, 1.36), 0.075, 'car_body', 6, smooth=False)
    # Wing mirrors (bringing max width to 2.10 m)
    box(sx * 1.24, 0.94, -0.68, 0.22, 0.12, 0.16, 'car_body', 0.02)
    # Wheel arches, rubber tires (bottom y = 0.0) & alloy rims
    for sz in (-1.32, 1.30):
        ax = -0.84 if sx < 0 else 0.84
        rod((ax - 0.13, 0.36, sz), (ax + 0.13, 0.36, sz), 0.36, 'car_tire', 14)
        rod((ax - 0.145, 0.36, sz), (ax + 0.145, 0.36, sz), 0.21, 'car_rim', 10)
        rod((ax - 0.155, 0.36, sz), (ax + 0.155, 0.36, sz), 0.06, 'car_trim', 8)
# Roof rails, crossbars & sleek cargo box
for sx in (-0.54, 0.54):
    rod((sx, 1.66, -0.34), (sx, 1.66, 1.30), 0.028, 'car_rail', 6)
    for sz in (-0.28, 1.24):
        rod((sx, 1.60, sz), (sx, 1.66, sz), 0.026, 'car_trim', 5)
for sz in (-0.08, 0.98):
    rod((-0.56, 1.68, sz), (0.56, 1.68, sz), 0.024, 'car_trim', 5)
box(0.0, 1.69, 0.46, 0.72, 0.26, 1.72, 'car_box', 0.05, tx=0.80, tz=0.84)

# ==============================================================================
# 5. OVERLOOK_SCOPE (Coin-op dual-barrel observation binoculars, base y=0, ~1.48m)
# ==============================================================================
cur_model = 'overlook_scope'
# Stepped bolted base flange (0.0 .. 0.16 m)
loft([poly_ring(0.0, 0.27, 14), poly_ring(0.07, 0.26, 14),
      poly_ring(0.11, 0.19, 14), poly_ring(0.17, 0.13, 14)], 'sc_iron', True)
for bi in range(4):
    ang = pi / 4 + bi * pi / 2
    rod((0.21 * cos(ang), 0.06, 0.21 * sin(ang)), (0.21 * cos(ang), 0.10, 0.21 * sin(ang)), 0.018, 'sc_chrome', 6)
# Fluted pedestal column & collar rings (0.17 .. 1.08 m)
loft([poly_ring(0.17, 0.115, 12), poly_ring(0.56, 0.098, 12),
      poly_ring(0.96, 0.088, 12), poly_ring(1.08, 0.096, 12)], 'sc_alum', True)
for cy, cr in [(0.20, 0.132), (0.58, 0.114), (0.94, 0.106), (1.07, 0.118)]:
    torus_y(0.0, cy, 0.0, cr, 0.018, 'sc_alum_dk', 16, 6)
# Coin mechanism box on right side & swivel fork yoke (1.08 .. 1.32 m)
box(0.13, 0.78, 0.0, 0.12, 0.24, 0.18, 'sc_iron', 0.015)
box(0.195, 0.88, -0.02, 0.02, 0.08, 0.06, 'sc_coin')
box(0.0, 1.08, 0.0, 0.22, 0.07, 0.18, 'sc_iron', 0.01)
for sx in (-0.11, 0.11):
    rod((sx * 0.65, 1.12, 0.0), (sx * 1.18, 1.31, 0.0), 0.028, 'sc_iron', 8)
rod((-0.16, 1.31, 0.0), (0.16, 1.31, 0.0), 0.028, 'sc_chrome', 8)
# Dual-barrel tapered binocular housing facing -Z (ry=PI points south +Z!)
box(0.0, 1.24, 0.02, 0.20, 0.12, 0.16, 'sc_alum_dk', 0.015)
for sx in (-0.082, 0.082):
    rod((sx, 1.31, 0.22), (sx, 1.34, 0.14), 0.036, 'sc_rubber', 10, 0.044)
    rod((sx, 1.34, 0.14), (sx, 1.37, -0.26), 0.056, 'sc_alum', 12, 0.078)
    rod((sx, 1.37, -0.26), (sx, 1.38, -0.34), 0.084, 'sc_alum_dk', 12, 0.088)
    rod((sx, 1.38, -0.32), (sx, 1.38, -0.35), 0.068, 'sc_lens', 12, 0.066)
    # Grab handles
    rod((sx * 1.75, 1.32, 0.10), (sx * 1.95, 1.26, 0.16), 0.014, 'sc_rubber', 6)
    rod((sx * 1.75, 1.32, -0.04), (sx * 1.95, 1.26, 0.16), 0.014, 'sc_rubber', 6)
# Top rain visor crest (total height ~1.48 m)
box(0.0, 1.44, -0.10, 0.27, 0.04, 0.44, 'sc_alum_dk', 0.01)

# ==============================================================================
# EVALUATE & EXPORT COMPACT ZLIB+BASE64 BINARY (dist/models-overlook.js)
# ==============================================================================
model_meshes = {}
for (m_name, mat_key, smooth, bev), (verts, faces) in groups.items():
    me = bpy.data.meshes.new(f"{m_name}_{mat_key}")
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(f"{m_name}_{mat_key}", me)
    bpy.context.collection.objects.link(ob)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for poly in me.polygons:
            poly.use_smooth = True
        me.use_auto_smooth = True
        me.auto_smooth_angle = 1.08
    if bev > 0:
        mod = ob.modifiers.new('Bevel', 'BEVEL')
        mod.width = bev
        mod.segments = 2
        mod.limit_method = 'ANGLE'
        mod.angle_limit = 0.62
    model_meshes.setdefault(m_name, []).append((ob, tuple(bytes.fromhex(PAL[mat_key]))))

bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
buf, meta = bytearray(), {}
for m_name, parts in model_meshes.items():
    raw_tris, max_coord = [], 0.01
    bounds = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for ob, rgb_b in parts:
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        me.calc_loop_triangles()
        me.calc_normals_split()
        for tr in me.loop_triangles:
            tri_v = []
            for li in tr.loops:
                lp = me.loops[li]
                co, no = me.vertices[lp.vertex_index].co, lp.normal
                px, py, pz = co.x, co.z, -co.y
                nx, ny, nz = no.x, no.z, -no.y
                nl = sqrt(nx * nx + ny * ny + nz * nz)
                nx, ny, nz = (0.0, 1.0, 0.0) if nl < 1e-4 else (nx / nl, ny / nl, nz / nl)
                max_coord = max(max_coord, abs(px), abs(py), abs(pz))
                bounds = [min(bounds[0], px), min(bounds[1], py), min(bounds[2], pz),
                          max(bounds[3], px), max(bounds[4], py), max(bounds[5], pz)]
                tri_v.append((px, py, pz, nx, ny, nz, rgb_b[0], rgb_b[1], rgb_b[2]))
            raw_tris.append(tri_v)
        ev.to_mesh_clear()
    scale = max_coord / 32000.0
    lookup, V, idx = {}, [], []
    for tri_v in raw_tris:
        for px, py, pz, nx, ny, nz, r, g, b in tri_v:
            key = (max(-32767, min(32767, round(px / scale))), max(-32767, min(32767, round(py / scale))),
                   max(-32767, min(32767, round(pz / scale))), max(-127, min(127, round(nx * 127))),
                   max(-127, min(127, round(ny * 127))), max(-127, min(127, round(nz * 127))), r, g, b)
            vi = lookup.get(key)
            if vi is None:
                vi = len(V); lookup[key] = vi; V.append(key)
            idx.append(vi)
    v_off = len(buf)
    for v_item in V:
        buf.extend(struct.pack('<hhhbbbBBBx', *v_item))
    if len(buf) % 4:
        buf.extend(b'\x00' * (4 - (len(buf) % 4)))
    i_off = len(buf)
    use32 = len(V) > 65535
    fmt_i = '<I' if use32 else '<H'
    for ii in idx:
        buf.extend(struct.pack(fmt_i, ii))
    if len(buf) % 4:
        buf.extend(b'\x00' * (4 - (len(buf) % 4)))
    meta[m_name] = {'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx),
                    'scale': round(scale, 8), 'u32': use32, 'bounds': [round(x, 2) for x in bounds]}
    print(f"Model {m_name:18s}: verts={len(V):6d}, tris={len(idx)//3:6d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = (f"// Auto-generated by Blender 3.6 bake_models_overlook.py\n"
      f"export const overlookModelsMeta = {json.dumps(meta, separators=(',', ':'))};\n"
      f"const overlookModelsBin = \"{comp}\";\nlet _ovCached = null;\n"
      f"export async function loadOverlookModels(T) {{\n"
      f"  if (_ovCached) return _ovCached;\n"
      f"  const bin = Uint8Array.from(atob(overlookModelsBin), c => c.charCodeAt(0));\n"
      f"  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();\n"
      f"  const dv = new DataView(ab), out = {{}};\n"
      f"  for (const [name, m] of Object.entries(overlookModelsMeta)) {{\n"
      f"    const pos = new Float32Array(m.vCnt*3), norm = new Float32Array(m.vCnt*3), tint = new Float32Array(m.vCnt*3), uv = new Float32Array(m.vCnt*2);\n"
      f"    for (let i = 0; i < m.vCnt; i++) {{\n"
      f"      const o = m.vOff + i * 13;\n"
      f"      const px = dv.getInt16(o,true)*m.scale, py = dv.getInt16(o+2,true)*m.scale, pz = dv.getInt16(o+4,true)*m.scale;\n"
      f"      pos[i*3]=px; pos[i*3+1]=py; pos[i*3+2]=pz;\n"
      f"      norm[i*3]=dv.getInt8(o+6)/127; norm[i*3+1]=dv.getInt8(o+7)/127; norm[i*3+2]=dv.getInt8(o+8)/127;\n"
      f"      tint[i*3]=dv.getUint8(o+9)/255; tint[i*3+1]=dv.getUint8(o+10)/255; tint[i*3+2]=dv.getUint8(o+11)/255;\n"
      f"      uv[i*2]=(px+pz)*0.25; uv[i*2+1]=py*0.25;\n"
      f"    }}\n"
      f"    const ix = m.u32 ? new Uint32Array(ab, m.iOff, m.iCnt) : new Uint16Array(ab, m.iOff, m.iCnt);\n"
      f"    const geo = new T.BufferGeometry();\n"
      f"    geo.setAttribute('position', new T.BufferAttribute(pos,3)); geo.setAttribute('normal', new T.BufferAttribute(norm,3));\n"
      f"    geo.setAttribute('tint', new T.BufferAttribute(tint,3)); geo.setAttribute('uv', new T.BufferAttribute(uv,2));\n"
      f"    geo.setIndex(new T.BufferAttribute(ix.slice(),1)); geo.computeBoundingSphere();\n"
      f"    out[name] = geo;\n"
      f"  }}\n"
      f"  _ovCached = out; return out;\n}}\n")
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-overlook.js')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
