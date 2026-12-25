"""Headless Blender 3.6 asset baker for Marine scenes (bay, cove, stanley).
Engine coords: +X East/right, +Y Up (m), +Z South/aft (-Z North/forward)."""
import bpy, bmesh, math, struct, zlib, base64, os, json
from math import pi, sin, cos, sqrt
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

PAL = {
    'cream_w':   'f4f0e4', 'white':     'f2efe9', 'amber':     'f0b230',
    'amber_dk':  'c98a18', 'crimson':   'b82c26', 'crimson_dk':'8c1f1a',
    'navy':      '1b3556', 'navy_dk':   '12243c', 'glass':     '1e4464',
    'glass_lt':  '2f6286', 'alum':      'c3c9cc', 'alum_dk':   '8d969c',
    'steel':     '6d777d', 'steel_dk':  '363e42', 'iron':      '262b2e',
    'rubber':    '212527', 'green_nav': '2aa853', 'red_nav':   'd9342b',
    'mango_0':   'ffb622', 'mango_1':   'f79a1c', 'mango_2':   'ec7f1b',
    'mango_3':   'de671a', 'mango_4':   'c94e18', 'charcoal':  '262b2d',
    'seat_dk':   '2e3436', 'orange_p':  'e56322', 'granite_a': '7e7870',
    'granite_b': '948f85', 'granite_c': '69645f', 'granite_dk':'524e49',
    'lichen':    '7f8875', 'lichen_lt': '969b86',
}

groups = {}
cur_model = 'beaver_plane'

def add_face(verts, mat='white', smooth=False, bevel=0.0):
    key = (cur_model, mat, smooth, round(bevel, 4))
    v, f = groups.setdefault(key, ([], []))
    i = len(v)
    v.extend([(p[0], -p[2], p[1]) for p in verts])
    f.append(tuple(range(i, len(v))))

def cap_fan(ring, rev, mat, smooth=False, bevel=0.0):
    n = len(ring)
    c = (sum(p[0] for p in ring)/n, sum(p[1] for p in ring)/n, sum(p[2] for p in ring)/n)
    for i in range(n):
        a, b = ring[i - 1], ring[i]
        add_face([c, b, a] if rev else [c, a, b], mat, smooth, bevel)

def loft(rings, mat='white', smooth=False, bevel=0.0, caps=True):
    if caps:
        cap_fan(rings[0], True, mat, smooth, bevel)
        cap_fan(rings[-1], False, mat, smooth, bevel)
    for P, Q in zip(rings, rings[1:]):
        for i in range(len(P)):
            add_face([P[i - 1], P[i], Q[i], Q[i - 1]], mat, smooth, bevel)

def box(cx, y0, cz, wx, hy, dz, mat='white', bevel=0.0, smooth=False, tx=1.0, tz=1.0, sx=0.0, sz=0.0):
    hx, hz = wx * 0.5, dz * 0.5
    p = [(cx - hx, y0, cz - hz), (cx + hx, y0, cz - hz),
         (cx + hx, y0, cz + hz), (cx - hx, y0, cz + hz)]
    q = [(cx + sx - hx*tx, y0 + hy, cz + sz - hz*tz), (cx + sx + hx*tx, y0 + hy, cz + sz - hz*tz),
         (cx + sx + hx*tx, y0 + hy, cz + sz + hz*tz), (cx + sx - hx*tx, y0 + hy, cz + sz + hz*tz)]
    add_face(p[::-1], mat, smooth, bevel)
    add_face(q, mat, smooth, bevel)
    for i in range(4):
        add_face([p[i - 1], p[i], q[i], q[i - 1]], mat, smooth, bevel)

def rod(a, b, r, mat='steel', n=10, r2=None, smooth=True, bevel=0.0):
    a, b = Vector(a), Vector(b)
    if (b - a).length < 1e-4:
        return
    d = (b - a).normalized()
    l = d.orthogonal().normalized()
    u = d.cross(l)
    rb = r if r2 is None else r2
    P = [tuple(a + r*(cos(2*pi*i/n)*l + sin(2*pi*i/n)*u)) for i in range(n)]
    Q = [tuple(b + rb*(cos(2*pi*i/n)*l + sin(2*pi*i/n)*u)) for i in range(n)]
    loft([P, Q], mat, smooth, bevel, caps=True)

def tube(pts, r, mat='steel', n=8, smooth=True):
    for a, b in zip(pts, pts[1:]):
        rod(a, b, r, mat, n, smooth=smooth)

def oval(cx, cy, cz, rx, ry, rz, mat='white', n=12, m=6, smooth=True):
    rings = []
    for j in range(m + 1):
        a = pi * (j / m - 0.5)
        ca, sa = max(0.002, cos(a)), sin(a)
        rings.append([(cx + ca*rx*cos(2*pi*i/n), cy + sa*ry, cz + ca*rz*sin(2*pi*i/n)) for i in range(n)])
    loft(rings, mat, smooth=smooth, caps=False)

def super_ring(cx, cy, cz, rx, ry, p=2.2, n=20):
    ring = []
    for i in range(n):
        a = 2 * pi * i / n
        ca, sa = cos(a), sin(a)
        x = (1 if ca >= 0 else -1) * (abs(ca) ** (2.0 / p)) * rx
        y = (1 if sa >= 0 else -1) * (abs(sa) ** (2.0 / p)) * ry
        ring.append((cx + x, cy + y, cz))
    return ring

# ==============================================================================
# 1. DHC-2 BEAVER FLOATPLANE (engine scale pre-1.5x, -Z forward, prop @ -4.057)
# ==============================================================================
cur_model = 'beaver_plane'

def bv_sec(z):
    # Returns (rx, y_bot, y_top, p_exp)
    if z <= -2.0:
        t = (z + 3.55) / 1.55
        rx = 0.65 + 0.19 * (t ** 0.75)
        yb = -0.56 + 0.21 * (t ** 0.85)
        yt = 0.56 + 0.08 * t
        return rx, yb, yt, 2.0 + 1.4 * (t ** 1.3)
    if z <= 0.80:
        t = (z + 2.0) / 2.80
        yt = 0.64 + (0.18 if t > 0.18 else 0.18 * (t / 0.18))
        return 0.84, -0.35, yt, 3.8
    t = (z - 0.80) / 2.55
    rx = 0.84 * (1.0 - 0.83 * (t ** 1.12))
    yb = -0.35 + 0.49 * (t ** 0.92)
    yt = 0.82 - 0.24 * (t ** 1.08)
    return rx, yb, yt, 3.6 - 1.2 * t

def bv_ring(z, n=24):
    rx, yb, yt, p = bv_sec(z)
    cy, ry = 0.5 * (yb + yt), 0.5 * (yt - yb)
    ring = []
    for i in range(n):
        a = 2 * pi * i / n
        ca, sa = cos(a), sin(a)
        x = (1 if ca >= 0 else -1) * (abs(ca) ** (2.0 / p)) * rx
        y = cy + (1 if sa >= 0 else -1) * (abs(sa) ** (2.0 / p)) * ry
        ring.append((x, y, z))
    return ring

z_bv = [-3.55,-3.3,-2.95,-2.5,-2.0,-1.65,-1.25,-0.5,0.2,0.8,1.35,1.9,2.45,2.95,3.35]
rings_bv = [bv_ring(z, 24) for z in z_bv]
cap_fan(rings_bv[0], True, 'navy_dk', smooth=True)
cap_fan(rings_bv[-1], False, 'crimson', smooth=True)
for z0, z1, P, Q in zip(z_bv, z_bv[1:], rings_bv, rings_bv[1:]):
    zm = 0.5 * (z0 + z1)
    for i in range(len(P)):
        ym = 0.25 * (P[i-1][1] + P[i][1] + Q[i][1] + Q[i-1][1])
        if zm > 2.38:
            mk = 'crimson'
        elif ym < -0.05:
            mk = 'navy' if ym > -0.26 else 'navy_dk'
        elif ym < 0.03:
            mk = 'crimson'
        elif ym < 0.17:
            mk = 'amber'
        else:
            mk = 'cream_w'
        add_face([P[i-1], P[i], Q[i], Q[i-1]], mk, smooth=True)

# Radial Wasp Jr. cowling lip + recessed 9-cylinder baffle + exhaust stack
cowl = []
for z, r in [(-3.50, 0.68), (-3.64, 0.66), (-3.75, 0.60), (-3.76, 0.52), (-3.56, 0.50)]:
    cowl.append([(r*cos(2*pi*i/20), r*sin(2*pi*i/20), z) for i in range(20)])
loft(cowl, 'amber', smooth=True, caps=False)
rod((0, 0, -3.52), (0, 0, -3.60), 0.50, 'iron', 18, 0.44)
for k in range(9):
    a = 2 * pi * k / 9
    rod((0.18*cos(a), 0.18*sin(a), -3.60), (0.48*cos(a), 0.48*sin(a), -3.60), 0.085, 'steel_dk', 8, 0.075)
tube([(0.42, -0.45, -3.45), (0.58, -0.52, -3.0), (0.64, -0.48, -2.35)], 0.068, 'steel_dk', 8)
rod((0.28, -0.56, -3.48), (0.28, -0.60, -2.85), 0.055, 'navy_dk', 8)  # oil cooler scoop

# Sloped cockpit windshield with pillars & rounded side cabin windows
for s in (-1, 1):
    # Windshield panes (angled front of cabin)
    p0, p1 = (s*0.04, 0.36, -2.02), (s*0.72, 0.34, -1.94)
    p2, p3 = (s*0.69, 0.78, -1.36), (s*0.04, 0.81, -1.42)
    add_face([p0, p1, p2, p3] if s > 0 else [p1, p0, p3, p2], 'glass_lt', smooth=False)
    rod(p0, p3, 0.032, 'white', 6)
    rod(p1, p2, 0.034, 'white', 6)
    rod(p0, p1, 0.030, 'white', 6)
    # Side cockpit & 2 passenger cabin windows (recessed bezel + glass)
    for wz, ww, wh in [(-1.35, 0.66, 0.42), (-0.42, 0.72, 0.40), (0.38, 0.62, 0.38)]:
        box(s*0.84, 0.25, wz, 0.05, wh + 0.06, ww + 0.07, 'alum_dk', bevel=0.012)
        box(s*0.855, 0.28, wz, 0.03, wh, ww, 'glass', bevel=0.008)
    # Cabin door seam & boarding handle + dorsal antenna
    rod((s*0.845, -0.26, -0.92), (s*0.845, 0.72, -0.92), 0.012, 'steel_dk', 5)
    rod((s*0.845, -0.26, 0.04), (s*0.845, 0.72, 0.04), 0.012, 'steel_dk', 5)
rod((0.0, 0.82, 0.88), (0.0, 1.24, 1.04), 0.016, 'white', 6, 0.01)
box(0.0, 0.74, -0.82, 1.72, 0.16, 1.82, 'amber_dk', bevel=0.03, tx=0.92, tz=0.95)

# High-mounted straight monoplane wing (Y=0.78, span 12.7m, chord 1.72m)
def airfoil_pts(c_len, thk, n=18, yc=0.04):
    pts = []
    for i in range(n):
        th = 2 * pi * i / n
        u = 0.5 * (1.0 - cos(th))  # 0=LE, 1=TE
        yt = 5.0 * thk * (0.2969*sqrt(u) - 0.126*u - 0.3516*u*u + 0.2843*u**3 - 0.1036*u**4)
        cam = yc * sin(pi * u)
        z = -0.5 * c_len + u * c_len
        y = cam + (yt if i <= n // 2 else -yt)
        pts.append((z, y))
    return pts

w_prof = airfoil_pts(1.72, 0.25, 20, 0.055)
def wing_ring(x, scale_c=1.0, dy=0.0):
    return [(x, 0.78 + dy + y * scale_c, z * scale_c) for (z, y) in w_prof]

for x0, x1, mat_w, s0, s1 in [
    (-6.35, -6.10, 'crimson', 0.88, 1.0),
    (-6.10, -4.40, 'amber',   1.0,  1.0),
    (-4.40, -1.60, 'amber',   1.0,  1.0),
    (-1.60,  1.60, 'amber',   1.0,  1.0),
    ( 1.60,  4.40, 'amber',   1.0,  1.0),
    ( 4.40,  6.10, 'amber',   1.0,  1.0),
    ( 6.10,  6.35, 'crimson', 1.0,  0.88),
]:
    loft([wing_ring(x0, s0), wing_ring(x1, s1)], mat_w, smooth=True, caps=(abs(x0) > 6.3 or abs(x1) > 6.3))

# Wingtip nav lights, flap/aileron ribs, diagonal lift struts & landing light
for s in (-1, 1):
    oval(s*6.34, 0.81, -0.52, 0.045, 0.045, 0.09, 'green_nav' if s > 0 else 'red_nav', 8, 5)
    for rx in (1.75, 2.75, 3.85, 4.95, 5.85):
        box(s*rx, 0.80, 0.62, 0.035, 0.06, 0.48, 'amber_dk')
    box(s*3.45, 0.77, 0.84, 4.9, 0.03, 0.06, 'steel_dk')  # flap/aileron gap seam
    rod((s*0.82, -0.28, -0.56), (s*3.85, 0.71, -0.28), 0.052, 'alum', 8, 0.048)
    rod((s*0.82, -0.28, -0.44), (s*3.85, 0.72, 0.42), 0.038, 'alum_dk', 8, 0.034)
    rod((s*2.32, 0.21, -0.42), (s*2.32, 0.72, -0.35), 0.022, 'steel', 6)
    rod((s*2.32, 0.21, -0.01), (s*2.32, 0.72, 0.40), 0.020, 'steel', 6)
box(-3.15, 0.76, -0.84, 0.34, 0.14, 0.08, 'cream_w', bevel=0.01)  # landing light
rod((3.2, 0.68, -0.78), (3.2, 0.60, -1.08), 0.016, 'steel', 6)    # pitot tube

# Twin Edo pontoon floats (X=+-1.17, Y=-1.53, Z=-3.85..+2.95)
def float_ring(fx, z):
    if z < -3.2:
        t = (z + 3.85) / 0.65
        hw, y_keel, y_deck = 0.04 + 0.31*(t**0.72), -1.52 - 0.32*(t**0.8), -1.26 + 0.05*t
    elif z < -0.18:
        hw, y_keel, y_deck = 0.35, -1.86, -1.21
    elif z < 1.85:
        t = (z + 0.18) / 2.03
        hw, y_keel, y_deck = 0.35 - 0.05*t, -1.73 + 0.05*t, -1.22 - 0.02*t
    else:
        t = (z - 1.85) / 1.10
        hw, y_keel, y_deck = 0.30*(1 - 0.85*t), -1.68 + 0.36*t, -1.24 - 0.06*t
    yc = y_keel + 0.40 * (y_deck - y_keel)
    return [(fx, y_keel, z), (fx + hw*0.92, yc, z), (fx + hw, y_deck - 0.05, z),
            (fx + hw*0.58, y_deck + 0.03, z), (fx - hw*0.58, y_deck + 0.03, z),
            (fx - hw, y_deck - 0.05, z), (fx - hw*0.92, yc, z)]

z_fl = [-3.85,-3.65,-3.2,-2.2,-1.1,-0.22,-0.14,0.8,1.85,2.45,2.95]
for s in (-1, 1):
    fx = s * 1.17
    f_rings = [float_ring(fx, z) for z in z_fl]
    cap_fan(f_rings[0], True, 'rubber', smooth=False)
    cap_fan(f_rings[-1], False, 'alum_dk', smooth=False)
    for P, Q in zip(f_rings, f_rings[1:]):
        for i in range(len(P)):
            mk = 'navy_dk' if i in (0, 6) else ('alum_dk' if i in (1, 5) else 'alum')
            add_face([P[i-1], P[i], Q[i], Q[i-1]], mk, smooth=(i not in (0, 6)))
    box(fx, -1.80, 3.06, 0.05, 0.44, 0.34, 'alum_dk', bevel=0.008, tz=0.65)  # water rudder
    rod((fx - s*0.36, -1.36, -3.2), (fx - s*0.36, -1.36, 1.5), 0.024, 'alum_dk', 6)  # spray rail
    box(fx, -1.20, -2.55, 0.28, 0.035, 0.28, 'steel_dk', bevel=0.006)
    box(fx, -1.20,  0.45, 0.28, 0.035, 0.28, 'steel_dk', bevel=0.006)
    # Float N-struts to fuselage
    rod((fx, -1.22, -1.90), (s*0.68, -0.34, -1.85), 0.048, 'alum_dk', 8)
    rod((fx, -1.22, -1.90), (s*0.68, -0.34, -0.60), 0.036, 'steel', 6)
    rod((fx, -1.22,  0.88), (s*0.68, -0.30,  0.70), 0.046, 'alum_dk', 8)
    rod((fx, -1.22,  0.88), (s*0.68, -0.34, -0.58), 0.032, 'steel', 6)
    rod((s*0.92, -0.78, -1.88), (s*0.92, -0.78, -1.55), 0.032, 'steel_dk', 6)
for sz in (-1.90, 0.88):
    rod((-1.17, -1.26, sz), (1.17, -1.26, sz), 0.055, 'alum', 8)
rod((-1.17, -1.26, -1.90), (1.17, -1.26, 0.88), 0.020, 'steel', 6)
rod(( 1.17, -1.26, -1.90), (-1.17, -1.26, 0.88), 0.020, 'steel', 6)

# DHC-2 crimson vertical tailfin/rudder & amber horizontal tailplane
fin_r = [
    [(0.08*sin(pi*k/8), 0.22, 1.85 + 1.50*k/8) for k in range(9)] +
    [(-0.08*sin(pi*(8-k)/8), 0.22, 1.85 + 1.50*(8-k)/8) for k in range(1, 8)],
    [(0.065*sin(pi*k/8), 1.55, 2.28 + 1.10*k/8) for k in range(9)] +
    [(-0.065*sin(pi*(8-k)/8), 1.55, 2.28 + 1.10*(8-k)/8) for k in range(1, 8)],
    [(0.045*sin(pi*k/8), 2.02, 2.58 + 0.72*k/8) for k in range(9)] +
    [(-0.045*sin(pi*(8-k)/8), 2.02, 2.58 + 0.72*(8-k)/8) for k in range(1, 8)],
]
loft(fin_r, 'crimson', smooth=True, caps=True)
box(0.0, 1.18, 2.86, 0.16, 0.18, 0.88, 'cream_w')
oval(0.0, 2.07, 2.88, 0.055, 0.065, 0.055, 'red_nav', 8, 5)
tp_prof = airfoil_pts(0.62, 0.085, 14, 0.0)
for x0, x1, mt in [(-1.65, -1.42, 'crimson'), (-1.42, 1.42, 'amber'), (1.42, 1.65, 'crimson')]:
    r0 = [(x0, 0.57 + y, 3.04 + z) for (z, y) in tp_prof]
    r1 = [(x1, 0.57 + y, 3.04 + z) for (z, y) in tp_prof]
    loft([r0, r1], mt, smooth=True, caps=(abs(x0) > 1.6 or abs(x1) > 1.6))
for s in (-1, 1):
    rod((s*0.18, 0.18, 2.95), (s*1.02, 0.55, 3.02), 0.022, 'alum_dk', 6)

# ==============================================================================
# 2. TOURING SEA KAYAK (bow Z=-2.55, stern Z=+2.42, beam +-0.39, waterline Y=0)
# ==============================================================================
cur_model = 'sea_kayak'

def ky_sec(z):
    u = (z + 2.55) / 4.97
    if z <= -0.08:
        f = max(0.0, (z + 2.55) / 2.47)
        hw = 0.025 + 0.365 * (f ** 0.90)
        yd = 0.048 + 0.312 * (f ** 0.82)
        yc = 0.010 + 0.026 * f
    else:
        g = max(0.0, min(1.0, (z + 0.08) / 2.50))
        hw = 0.39 * (1.0 - 0.91 * (g ** 1.55))
        yd = 0.360 - 0.275 * (g ** 1.35) + 0.035 * (g ** 4.0)
        yc = 0.036 - 0.010 * g + 0.040 * (g ** 4.0)
    yk = -0.14 * (sin(pi * max(0.0, min(1.0, u))) ** 0.55) + 0.05 * (abs(2*u - 1) ** 4.0)
    return hw, yk, yc, yd

def ky_ring(z, n_side=6):
    hw, yk, yc, yd = ky_sec(z)
    # Cross-section: keel -> stbd bilge -> stbd chine -> stbd deck -> crown -> port deck -> port chine -> port bilge
    return [
        (0.0, yk, z),
        (hw*0.58, yk*0.62 + yc*0.38, z),
        (hw*0.97, yc - 0.018, z),
        (hw, yc + 0.012, z),
        (hw*0.86, yc + (yd - yc)*0.48, z),
        (hw*0.48, yc + (yd - yc)*0.86, z),
        (0.0, yd, z),
        (-hw*0.48, yc + (yd - yc)*0.86, z),
        (-hw*0.86, yc + (yd - yc)*0.48, z),
        (-hw, yc + 0.012, z),
        (-hw*0.97, yc - 0.018, z),
        (-hw*0.58, yk*0.62 + yc*0.38, z),
    ]

z_ky = [-2.55 + 4.97 * k / 28 for k in range(29)]
ky_rings = [ky_ring(z) for z in z_ky]
cap_fan(ky_rings[0], True, 'rubber', smooth=True)
cap_fan(ky_rings[-1], False, 'rubber', smooth=True)
for k, (z0, z1, P, Q) in enumerate(zip(z_ky, z_ky[1:], ky_rings, ky_rings[1:])):
    u = (0.5 * (z0 + z1) + 2.55) / 4.97
    m_top = f'mango_{max(0, min(4, int(u * 5)))}'
    for i in range(len(P)):
        # Lower hull indices: 0->1, 1->2, 10->11, 11->0; rub-seam: 2->3, 9->10; deck: rest
        if i in (1, 2, 11, 0):
            mk = 'charcoal'
        elif i in (3, 10):
            mk = 'white'
        else:
            mk = m_top
        add_face([P[i-1], P[i], Q[i], Q[i-1]], mk, smooth=(i not in (3, 10)))

# Recessed cockpit coaming rim, interior seat well & padded backrest (Z=-0.25..+0.55)
ck_out, ck_in, ck_bot = [], [], []
for i in range(24):
    a = 2 * pi * i / 24
    cz = 0.15 + 0.40 * sin(a)
    cx = 0.255 * cos(a)
    hw, _, yc, yd = ky_sec(cz)
    y_rim = 0.345 + 0.030 * max(0.0, -sin(a))
    ck_out.append((cx * 1.12, y_rim - 0.035, cz))
    ck_in.append((cx * 0.94, y_rim + 0.022, cz))
    ck_bot.append((cx * 0.88, 0.04, cz))
loft([ck_out, ck_in], 'rubber', smooth=True, caps=False)
loft([ck_in, ck_bot], 'seat_dk', smooth=True, caps=False)
cap_fan(ck_bot, True, 'charcoal', smooth=False)
box(0.0, 0.06, 0.18, 0.36, 0.07, 0.34, 'seat_dk', bevel=0.02, smooth=True)
box(0.0, 0.13, 0.34, 0.34, 0.18, 0.08, 'orange_p', bevel=0.02, smooth=True, sz=0.03)
# Oval aft rubber hatches, deck toggles, perimeter rub-bead & stern skeg rudder
for hz, rx, rz in [(1.15, 0.14, 0.14), (1.68, 0.16, 0.24)]:
    _, _, _, yd = ky_sec(hz)
    oval(0.0, yd - 0.004, hz, rx, 0.026, rz, 'rubber', 14, 4)
    oval(0.0, yd + 0.012, hz, rx*0.80, 0.014, rz*0.80, 'seat_dk', 12, 3)
oval(0.0, 0.055, -2.53, 0.032, 0.032, 0.045, 'rubber', 8, 4)
oval(0.0, 0.095,  2.40, 0.034, 0.032, 0.045, 'rubber', 8, 4)
box(0.0, -0.10, 2.02, 0.018, 0.12, 0.28, 'steel_dk', tz=0.65)
box(0.0, -0.09, 2.48, 0.022, 0.24, 0.22, 'orange_p', bevel=0.005, sz=0.07, tz=0.65)
rod((0.0, 0.09, 2.38), (0.0, -0.04, 2.44), 0.016, 'steel_dk', 6)
for s in (-1, 1):
    tube([(s*ky_sec(z)[0]*0.66, ky_sec(z)[3] - 0.015, z) for z in (0.65, 1.0, 1.45, 2.05)], 0.007, 'steel_dk', 5)

# ==============================================================================
# 3. INUKSHUK MONUMENT (English Bay stacked coastal granite, ~6.2m tall x 6.4m span)
# ==============================================================================
cur_model = 'inukshuk_monument'

def granite_slab(cx, y0, cz, wx, hy, dz, seed_i, mat='granite_a', bevel=0.045, n=14, strata=4, lean_z=0.0, lichen_cap=False):
    rings = []
    for k in range(strata + 1):
        v = k / strata
        pinch = 0.88 + 0.14 * sin(pi * v)
        ring = []
        for i in range(n):
            a = 2 * pi * i / n
            ca, sa = cos(a), sin(a)
            # Squared-off natural cleaved boulder profile
            sq_x = (1 if ca >= 0 else -1) * (abs(ca) ** 0.62)
            sq_z = (1 if sa >= 0 else -1) * (abs(sa) ** 0.62)
            jit = 1.0 + 0.11*sin(3*a + seed_i*1.7 + v*2.2) + 0.06*cos(5*a - seed_i*2.3 + v*3.1)
            lx = sq_x * wx * 0.5 * pinch * jit
            lz = sq_z * dz * 0.5 * pinch * jit + lean_z * (v - 0.5)
            ly = y0 + hy * v + (0.04*sin(2*a + seed_i) if 0 < k < strata else 0.018*cos(3*a + seed_i*1.9))
            ring.append((cx + lx, ly, cz + lz))
        rings.append(ring)
    cap_fan(rings[0], True, 'granite_dk', smooth=False, bevel=bevel)
    cap_fan(rings[-1], False, 'lichen' if lichen_cap else mat, smooth=False, bevel=bevel)
    for k, (P, Q) in enumerate(zip(rings, rings[1:])):
        for i in range(len(P)):
            h_f = (i * 7 + k * 13 + seed_i * 5) % 11
            if lichen_cap and k == strata - 1 and h_f < 4:
                mk = 'lichen_lt' if h_f < 2 else 'lichen'
            elif k == 0 and h_f < 5:
                mk = 'granite_dk'
            else:
                mk = mat
            add_face([P[i-1], P[i], Q[i], Q[i-1]], mk, smooth=False, bevel=bevel)

# Stepped natural granite boulder plinth seated below grade (y=-0.38..+0.30)
granite_slab(0.0, -0.38, 0.0, 2.55, 0.50, 4.45, 1, 'granite_dk', bevel=0.055, n=16, strata=2, lichen_cap=True)
granite_slab(0.18, -0.25, -1.65, 1.45, 0.48, 1.55, 2, 'granite_c', bevel=0.05, n=12, strata=2)
granite_slab(-0.22, -0.28, 1.72, 1.38, 0.46, 1.42, 3, 'granite_c', bevel=0.05, n=12, strata=2)
# Wedged leveling stone shims under legs
granite_slab(0.08, 0.05, -0.98, 0.85, 0.16, 0.82, 4, 'granite_dk', bevel=0.025, n=10, strata=1)
granite_slab(0.06, 0.06,  0.96, 0.90, 0.15, 0.85, 5, 'granite_dk', bevel=0.025, n=10, strata=1)
# Twin upright coastal granite legs (height ~2.05m)
granite_slab(0.09, 0.08, -0.98, 1.24, 2.02, 1.08, 7, 'granite_a', bevel=0.05, n=14, strata=4, lean_z=0.14)
granite_slab(0.08, 0.08,  0.98, 1.26, 2.04, 1.12, 11, 'granite_c', bevel=0.05, n=14, strata=4, lean_z=-0.12)
# Hip/thigh horizontal tie slabs bridging the legs
granite_slab(0.0, 2.02, -0.84, 1.16, 0.80, 1.96, 13, 'granite_b', bevel=0.045, n=14, strata=3, lichen_cap=True)
granite_slab(0.03, 2.05,  0.86, 1.12, 0.78, 1.92, 17, 'granite_a', bevel=0.045, n=14, strata=3, lichen_cap=True)
# Torso monolith + subtle recessed dark bedding wedge
granite_slab(0.0, 2.74, 0.0, 1.12, 0.16, 1.95, 19, 'granite_dk', bevel=0.02, n=12, strata=1)
granite_slab(0.0, 2.84, 0.0, 1.24, 1.38, 2.38, 23, 'granite_c', bevel=0.05, n=16, strata=4)
# Iconic wide outstretched arms slab (span ~6.4m along Z, X=+-0.58)
granite_slab(0.0, 4.10, 0.06, 1.08, 0.15, 2.25, 27, 'granite_dk', bevel=0.02, n=12, strata=1)
granite_slab(0.0, 4.18, 0.12, 1.12, 0.84, 6.42, 29, 'granite_b', bevel=0.048, n=18, strata=3, lichen_cap=True)
# Shoulder balancing cairn stone & sculpted crown head boulder (top ~6.25m)
granite_slab(-0.02, 4.94, -0.10, 0.96, 0.16, 1.24, 31, 'granite_dk', bevel=0.02, n=10, strata=1)
granite_slab(0.0, 5.02, -0.12, 1.22, 1.24, 1.44, 37, 'granite_a', bevel=0.05, n=14, strata=4, lichen_cap=True)

# ==============================================================================
# EVALUATE & EXPORT COMPACT ZLIB+BASE64 BINARY (`dist/models-marine.js`)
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
                nl = sqrt(nx*nx + ny*ny + nz*nz)
                nx, ny, nz = (0.0, 1.0, 0.0) if nl < 1e-4 else (nx/nl, ny/nl, nz/nl)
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
            key = (max(-32767, min(32767, round(px/scale))), max(-32767, min(32767, round(py/scale))),
                   max(-32767, min(32767, round(pz/scale))), max(-127, min(127, round(nx*127))),
                   max(-127, min(127, round(ny*127))), max(-127, min(127, round(nz*127))), r, g, b)
            vi = lookup.get(key)
            if vi is None:
                vi = len(V); lookup[key] = vi; V.append(key)
            idx.append(vi)
    v_off = len(buf)
    for v_item in V:
        buf.extend(struct.pack('<hhhbbbBBBx', *v_item))
    if len(buf) % 4: buf.extend(b'\x00' * (4 - (len(buf) % 4)))
    i_off, use32 = len(buf), len(V) > 65535
    fmt_i = '<I' if use32 else '<H'
    for ii in idx: buf.extend(struct.pack(fmt_i, ii))
    if len(buf) % 4: buf.extend(b'\x00' * (4 - (len(buf) % 4)))
    meta[m_name] = {'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx),
                    'scale': round(scale, 8), 'u32': use32, 'bounds': [round(x, 2) for x in bounds]}
    print(f"Model {m_name:18s}: verts={len(V):6d}, tris={len(idx)//3:6d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_marine.py
export const marineModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const marineModelsBin = "{comp}";
let _cached = null;
export async function loadMarineModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(marineModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab);
  const out = {{}};
  for (const [name, m] of Object.entries(marineModelsMeta)) {{
    const pos = new Float32Array(m.vCnt*3), norm = new Float32Array(m.vCnt*3), tint = new Float32Array(m.vCnt*3), uv = new Float32Array(m.vCnt*2);
    for (let i = 0; i < m.vCnt; i++) {{
      const o = m.vOff + i * 13;
      const px = dv.getInt16(o,true)*m.scale, py = dv.getInt16(o+2,true)*m.scale, pz = dv.getInt16(o+4,true)*m.scale;
      pos[i*3]=px; pos[i*3+1]=py; pos[i*3+2]=pz;
      norm[i*3]=dv.getInt8(o+6)/127; norm[i*3+1]=dv.getInt8(o+7)/127; norm[i*3+2]=dv.getInt8(o+8)/127;
      tint[i*3]=dv.getUint8(o+9)/255; tint[i*3+1]=dv.getUint8(o+10)/255; tint[i*3+2]=dv.getUint8(o+11)/255;
      uv[i*2]=(px+pz)*0.25; uv[i*2+1]=py*0.25;
    }}
    const ix = m.u32 ? new Uint32Array(ab, m.iOff, m.iCnt) : new Uint16Array(ab, m.iOff, m.iCnt);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(norm, 3));
    geo.setAttribute('tint', new T.BufferAttribute(tint, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setIndex(new T.BufferAttribute(ix.slice(), 1));
    geo.computeBoundingSphere(); out[name] = geo;
  }}
  _cached = out; return out;
}}
"""
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-marine.js')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
