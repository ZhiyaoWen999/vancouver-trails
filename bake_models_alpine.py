"""Headless Blender 3.6 asset baker for Alpine & Canyon scenes (lynn, joffre, lake).
Engine coordinates: +X East/right, +Y Up (m), +Z South/aft (-Z North/forward)."""
import bpy, bmesh, math, struct, zlib, base64, os, json
from math import pi, sin, cos, sqrt, exp
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

PAL = {
    'timber':     '6b4a33', 'timber_dk':  '4a3323', 'timber_lt':  '856042',
    'steel':      '6e787d', 'steel_dk':   '394246', 'steel_lt':   '9ba4a8',
    'iron':       '2b3033', 'bronze':     '9b7843', 'conc':       '908d85',
    'conc_dk':    '6a6861', 'drift':      'bfb199', 'drift_dk':   '8d7e67',
    'drift_lt':   'd6cbb6', 'bark':       '6f5f4d', 'ice_deep':   '6ea4c4',
    'ice_mid':    '9bc7de', 'ice_pale':   'cbe4f0', 'snow':       'eef4f8',
    'snow_sh':    'd2e0ea', 'tent_w':     'ffffff', 'tent_seam':  'e6e2dc',
    'tent_pole':  'dde2e6', 'tent_floor': '2c2e30', 'tent_door':  '1c1b19',
    'tent_guy':   'c7c2b8', 'cedar':      '8d5e3a', 'cedar_end':  'c19b72',
    'pack_red':   'a63b2a', 'pack_dk':    '3c3632', 'pack_olive': '4e5b46',
    'pack_pad':   '4f7185', 'brass':      'c99c42', 'glass_amb':  'e5be69',
    'stove_al':   'b6bec2', 'stove_bl':   '2a5a78',
}

groups = {}
cur_model = 'bridge_portal'

def add_face(verts, mat='timber', smooth=False, bevel=0.0):
    key = (cur_model, mat, smooth, round(bevel, 4))
    v, f = groups.setdefault(key, ([], []))
    i = len(v)
    v.extend([(p[0], -p[2], p[1]) for p in verts])
    f.append(tuple(range(i, len(v))))

def cap_fan(ring, rev, mat, smooth=False, bevel=0.0):
    n = len(ring)
    cx = sum(p[0] for p in ring) / n
    cy = sum(p[1] for p in ring) / n
    cz = sum(p[2] for p in ring) / n
    c = (cx, cy, cz)
    for i in range(n):
        a, b = ring[i - 1], ring[i]
        add_face([c, b, a] if rev else [c, a, b], mat, smooth, bevel)

def loft(rings, mat='timber', smooth=False, bevel=0.0, caps=True):
    if caps:
        cap_fan(rings[0], True, mat, smooth, bevel)
        cap_fan(rings[-1], False, mat, smooth, bevel)
    for P, Q in zip(rings, rings[1:]):
        for i in range(len(P)):
            add_face([P[i - 1], P[i], Q[i], Q[i - 1]], mat, smooth, bevel)

def box(cx, y0, cz, wx, hy, dz, mat='timber', bevel=0.0, smooth=False, tx=1.0, tz=1.0, sx=0.0, sz=0.0):
    hx, hz = wx * 0.5, dz * 0.5
    p = [(cx - hx, y0, cz - hz), (cx + hx, y0, cz - hz), (cx + hx, y0, cz + hz), (cx - hx, y0, cz + hz)]
    q = [(cx + sx - hx * tx, y0 + hy, cz + sz - hz * tz), (cx + sx + hx * tx, y0 + hy, cz + sz - hz * tz),
         (cx + sx + hx * tx, y0 + hy, cz + sz + hz * tz), (cx + sx - hx * tx, y0 + hy, cz + sz + hz * tz)]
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
    P = [tuple(a + r * (cos(2 * pi * i / n) * l + sin(2 * pi * i / n) * u)) for i in range(n)]
    Q = [tuple(b + rb * (cos(2 * pi * i / n) * l + sin(2 * pi * i / n) * u)) for i in range(n)]
    loft([P, Q], mat, smooth, bevel, caps=True)

def tube(pts, r, mat='steel', n=8, smooth=True):
    for a, b in zip(pts, pts[1:]):
        rod(a, b, r, mat, n, smooth=smooth)

def oval(cx, cy, cz, rx, ry, rz, mat='timber', n=14, m=8, smooth=True):
    rings = []
    for j in range(m + 1):
        a = pi * (j / m - 0.5)
        ca, sa = max(0.002, cos(a)), sin(a)
        rings.append([(cx + ca * rx * cos(2 * pi * i / n), cy + sa * ry, cz + ca * rz * sin(2 * pi * i / n)) for i in range(n)])
    loft(rings, mat, smooth=smooth, caps=False)

def torus_xy(cx, cy, cz, R, r, mat='iron', n=18, m=8, axis='x'):
    for i in range(n):
        a0, a1 = 2 * pi * i / n, 2 * pi * (i + 1) / n
        rings = []
        for a in (a0, a1):
            ring = []
            for j in range(m):
                b = 2 * pi * j / m
                rc, rs = R + r * cos(b), r * sin(b)
                if axis == 'x':
                    ring.append((cx + rs, cy + rc * sin(a), cz + rc * cos(a)))
                elif axis == 'y':
                    ring.append((cx + rc * cos(a), cy + rs, cz + rc * sin(a)))
                else:
                    ring.append((cx + rc * cos(a), cy + rc * sin(a), cz + rs))
            rings.append(ring)
        loft(rings, mat, smooth=True, caps=False)

# ==============================================================================
# 1. BRIDGE_PORTAL (Lynn Canyon suspension bridge tower portal, Y=-4.2..+4.95)
# ==============================================================================
cur_model = 'bridge_portal'
for s in (-1, 1):
    cx = s * 1.15
    # Stepped concrete rock-anchor foundation plinth (Y=-4.2..-2.45)
    box(cx, -4.20, 0.0, 0.86, 1.10, 0.70, 'conc_dk', bevel=0.02, tx=0.84, tz=0.88)
    box(cx, -3.10, 0.0, 0.70, 0.52, 0.62, 'conc', bevel=0.02, tx=0.86, tz=0.90)
    box(cx, -2.58, 0.0, 0.62, 0.13, 0.56, 'conc_dk', bevel=0.015)
    # Galvanized steel base shoe plate & anchor bolts
    box(cx, -2.45, 0.0, 0.44, 0.05, 0.54, 'steel_dk', bevel=0.008)
    for bx in (-0.16, 0.16):
        for bz in (-0.21, 0.21):
            box(cx + bx, -2.40, bz, 0.055, 0.055, 0.055, 'steel_lt')
    # Twin vertical heavy timber portal legs straddling Z=±0.16 (Y=-2.42..+4.58)
    for sz in (-0.155, 0.155):
        box(cx, -2.42, sz, 0.24, 7.00, 0.21, 'timber', bevel=0.014)
        # Inner core dark chamfered backing strip along upper face
        box(cx, -2.42, sz * 0.42, 0.16, 7.00, 0.07, 'timber_dk')
    # Steel collar straps, gusset spacer blocks & hex bolt heads
    for yc in (-1.20, -0.18, 1.18, 2.72, 3.55, 4.18):
        box(cx, yc - 0.06, 0.0, 0.31, 0.12, 0.56, 'steel_dk', bevel=0.006)
        for zb in (-0.295, 0.295):
            rod((cx - 0.08, yc, zb - 0.01), (cx - 0.08, yc, zb + 0.02), 0.022, 'steel_lt', 6, smooth=False)
            rod((cx + 0.08, yc, zb - 0.01), (cx + 0.08, yc, zb + 0.02), 0.022, 'steel_lt', 6, smooth=False)
    # Bolted steel portal gusset plates at upper knee junction
    for sz in (-0.28, 0.28):
        add_face([(cx - s * 0.14, 4.46, sz), (cx - s * 0.56, 4.46, sz),
                  (cx - s * 0.14, 3.92, sz)], 'steel_dk')
        box(cx - s * 0.22, 4.24, sz, 0.18, 0.18, 0.03, 'steel')
    # Twin upper angled timber knee-braces (clear of X=±0.8 walkway)
    for sz in (-0.11, 0.11):
        rod((cx - s * 0.04, 3.52, sz), (cx - s * 0.56, 4.48, sz), 0.085, 'timber_lt', 4, smooth=False)
    # Twin lower angled side buttress struts anchored to concrete plinth
    for sz in (-0.14, 0.14):
        rod((cx + s * 0.26, -2.42, sz), (cx + s * 0.04, -0.22, sz), 0.095, 'timber_dk', 6, smooth=False)
    # Tie bracket inward toward existing bridge post collar at X=±0.92
    box(s * 1.00, 4.22, 0.0, 0.24, 0.12, 0.42, 'steel_dk')
    # Cast-iron main-cable saddle roller housing at X=±0.92, Y=4.82 m
    rx = s * 0.92
    box(rx, 4.74, 0.0, 0.34, 0.05, 0.46, 'iron', bevel=0.008)
    for cz_s in (-0.15, 0.15):
        box(rx, 4.79, cz_s, 0.28, 0.14, 0.055, 'steel_dk', bevel=0.006)
    rod((rx, 4.82, -0.22), (rx, 4.82, 0.22), 0.036, 'bronze', 10)
    torus_xy(rx, 4.82, 0.0, 0.085, 0.042, 'iron', 16, 8, 'z')
    box(rx, 4.91, 0.0, 0.26, 0.04, 0.28, 'steel_dk', bevel=0.005)
    # Timber cap finials on portal leg tops
    box(cx, 4.78, 0.0, 0.34, 0.11, 0.60, 'timber_lt', bevel=0.015, tx=0.78, tz=0.82)

# Top crosshead double timber beam (centered Y=4.62 m) + galvanized chord & rain cap
for sz in (-0.155, 0.155):
    box(0.0, 4.44, sz, 3.16, 0.30, 0.19, 'timber_lt', bevel=0.016)
box(0.0, 4.41, 0.0, 3.04, 0.05, 0.56, 'steel_dk', bevel=0.005)
box(0.0, 4.74, 0.0, 3.24, 0.06, 0.56, 'timber_dk', bevel=0.012, tz=0.76)
box(0.0, 4.80, 0.0, 3.08, 0.09, 0.34, 'steel', bevel=0.010, tz=0.52)
# Central vertical tie-bar & brass nameplate plaque facing walkway
box(0.0, 4.48, 0.0, 0.68, 0.22, 0.58, 'steel_dk', bevel=0.008)
box(0.0, 4.52, 0.295, 0.52, 0.13, 0.025, 'bronze', bevel=0.004)
box(0.0, 4.52, -0.295, 0.52, 0.13, 0.025, 'bronze', bevel=0.004)
# Under-deck structural steel transom cross-beam (below Y=0 walkway)
box(0.0, -0.34, 0.0, 2.66, 0.20, 0.28, 'steel_dk', bevel=0.008)
for kx in (-0.82, 0.0, 0.82):
    box(kx, -0.36, 0.0, 0.12, 0.24, 0.34, 'steel_lt')
# Lower canyon-side sway X-braces below deck (Y=-2.35..-0.35)
rod((-1.15, -2.35, -0.02), (1.15, -0.35, -0.02), 0.055, 'steel_dk', 6, smooth=False)
rod((1.15, -2.35, 0.02), (-1.15, -0.35, 0.02), 0.055, 'steel_dk', 6, smooth=False)
box(0.0, -1.42, 0.0, 0.22, 0.20, 0.12, 'steel_lt', bevel=0.006)

# ==============================================================================
# 2. DRIFTWOOD_LOG (~10.5m along X, r=0.25..0.44m, Joffre Lakes photo log)
# ==============================================================================
cur_model = 'driftwood_log'
nx_dw, na_dw = 22, 14
dw_rings = []
for i in range(nx_dw + 1):
    u = i / nx_dw
    x = -5.25 + 10.50 * u
    # Gentle organic arch and serpentine curve
    cy = 0.04 + 0.11 * sin(pi * u) + 0.04 * sin(2.4 * pi * u)
    cz = 0.16 * sin(pi * u) - 0.07 * sin(2.0 * pi * u + 0.5)
    # Flared root-ball taper on -X end to weathered tapered crown on +X
    r_base = 0.25 + 0.15 * (1.0 - u) + 0.24 * exp(-((u * 9.2) ** 2))
    twist = 1.65 * u
    ring = []
    for j in range(na_dw):
        a = 2 * pi * j / na_dw
        flute = 1.0 + 0.09 * cos(5 * a + twist) + 0.06 * sin(3 * a - 1.4 * u * pi)
        if u < 0.18:
            flute += 0.24 * (1.0 - u / 0.18) * max(0.0, cos(4 * a + 0.4))
        rr = r_base * flute
        ring.append((x, cy + rr * sin(a) * 0.90, cz + rr * cos(a)))
    dw_rings.append(ring)
loft(dw_rings, 'drift', smooth=True, caps=True)
# Longitudinal weathered bark-crack ridges
for rk in range(4):
    a0 = 2 * pi * rk / 4 + 0.35
    pts = []
    for i in range(1, nx_dw - 1):
        u = i / nx_dw
        x = -5.25 + 10.50 * u
        cy = 0.04 + 0.11 * sin(pi * u) + 0.04 * sin(2.4 * pi * u)
        cz = 0.16 * sin(pi * u) - 0.07 * sin(2.0 * pi * u + 0.5)
        r_b = (0.24 + 0.14 * (1.0 - u)) * 1.04
        aa = a0 + 1.65 * u
        pts.append((x, cy + r_b * sin(aa) * 0.88, cz + r_b * cos(aa)))
    tube(pts, 0.032, 'drift_dk', 5, smooth=True)
# Flared organic root-ball buttress prongs on -X end
for ang, rad_out, y_off, len_r in [
    (0.3, 0.85, -0.18, 1.35), (1.7, 0.62, 0.46, 1.08),
    (3.2, 0.92, -0.05, 1.42), (4.6, 0.68, -0.34, 1.15), (5.5, 0.72, 0.28, 0.98)
]:
    p0 = (-4.55, 0.06, 0.0)
    p1 = (-5.05, 0.06 + y_off * 0.45, rad_out * 0.48 * cos(ang))
    p2 = (-4.55 - len_r * 0.95, y_off, rad_out * cos(ang) + 0.28 * sin(ang))
    rod(p0, p1, 0.17, 'drift_dk', 7, r2=0.11, smooth=True)
    rod(p1, p2, 0.11, 'drift_lt', 6, r2=0.045, smooth=True)
# 3 weathered stub branches along trunk
for u_b, dy_b, dz_b, dx_b, rb0, rb1 in [
    (0.34, 0.58, 0.42, 0.62, 0.115, 0.042),
    (0.58, 0.46, -0.48, 0.50, 0.095, 0.035),
    (0.79, 0.34, 0.36, 0.56, 0.078, 0.028),
]:
    xb = -5.25 + 10.50 * u_b
    yb = 0.04 + 0.11 * sin(pi * u_b)
    zb = 0.16 * sin(pi * u_b)
    rod((xb, yb + 0.10, zb), (xb + dx_b, yb + dy_b, zb + dz_b), rb0, 'drift_dk', 7, r2=rb1, smooth=True)
    rod((xb + dx_b * 0.85, yb + dy_b * 0.85, zb + dz_b * 0.85),
        (xb + dx_b * 1.12, yb + dy_b * 1.06, zb + dz_b * 1.06), rb1 * 1.05, 'drift_lt', 6, r2=rb1 * 0.55)

# ==============================================================================
# 3. GLACIER_SERAC (~28m x 11m x 14m, hanging glacier cliff facing -Z)
# ==============================================================================
cur_model = 'glacier_serac'
def serac_slab(cx, z_front, z_back, y0, y1, wx, mat_face, mat_top, skew_x=0.0, notch=0.0):
    hw = wx * 0.5
    p_bot = [(cx - hw, y0, z_front), (cx + hw, y0, z_front + notch),
             (cx + hw * 1.06, y0 - 1.4, z_back), (cx - hw * 1.06, y0 - 1.4, z_back)]
    p_top = [(cx - hw * 0.94 + skew_x, y1, z_front + 0.65),
             (cx + hw * 0.92 + skew_x, y1 - 0.55, z_front + 0.45 + notch),
             (cx + hw * 1.04, y1 + 1.15, z_back), (cx - hw * 1.04, y1 + 1.35, z_back)]
    add_face(p_bot[::-1], 'ice_deep')
    add_face(p_top, mat_top)
    add_face([p_bot[0], p_bot[1], p_top[1], p_top[0]], mat_face)
    add_face([p_bot[1], p_bot[2], p_top[2], p_top[1]], 'ice_mid')
    add_face([p_bot[2], p_bot[3], p_top[3], p_top[2]], 'snow_sh')
    add_face([p_bot[3], p_bot[0], p_top[0], p_top[3]], 'ice_mid')

# Rear anchor glacier bed mass tucked into cirque cliff
box(0.0, -1.8, 2.2, 28.0, 12.2, 6.8, 'snow_sh', tx=0.96, tz=0.88)
# 6 staggered faceted icefall serac towers forming blue crevasse wall facing -Z
for cx, zf, y0, y1, wx, mf, sk, nt in [
    (-11.2, -3.9, 0.2, 10.6, 5.6, 'ice_pale', -0.4,  0.6),
    ( -6.4, -5.2, -0.4, 12.4, 5.4, 'ice_mid',  0.5, -0.5),
    ( -1.6, -5.6, -0.6, 13.8, 5.2, 'ice_deep', -0.3, 0.4),
    (  3.1, -4.9,  0.0, 12.9, 5.5, 'ice_pale',  0.6, -0.6),
    (  7.8, -4.4, -0.2, 11.4, 5.2, 'ice_mid',  -0.4, 0.5),
    ( 11.8, -3.5,  0.4,  9.8, 4.8, 'ice_deep',  0.3, -0.3),
]:
    serac_slab(cx, zf, 2.8, y0, y1, wx, mf, 'snow', sk, nt)
# Overhanging snow cornice lip & faceted basal icefall chunks
for cx, y_lip, w_lip, d_lip, zf in [
    (-8.8, 11.4, 9.8, 4.4, -4.8), (0.6, 13.0, 10.6, 4.8, -5.4), (8.6, 10.6, 9.2, 4.0, -4.2)
]:
    box(cx, y_lip, zf + d_lip * 0.42, w_lip, 1.35, d_lip, 'snow', tx=0.90, tz=1.18, sz=-0.65)
for cx, cz, wx, hy, dz, mt in [
    (-9.2, -4.9, 2.8, 3.2, 2.4, 'ice_pale'), (-4.1, -5.8, 3.4, 4.1, 2.6, 'ice_mid'),
    ( 1.2, -5.5, 2.9, 3.6, 2.5, 'ice_deep'), ( 6.0, -4.8, 3.1, 3.0, 2.2, 'ice_pale'),
    (10.2, -4.0, 2.5, 2.6, 2.0, 'ice_mid'),
]:
    box(cx, -1.2, cz, wx, hy, dz, mt, tx=0.62, tz=0.58, sx=0.35)

# ==============================================================================
# 4. DOME_TENT (Geodesic 2-person dome, white tintable canopy, +X vestibule)
# ==============================================================================
cur_model = 'dome_tent'
def dome_pt(a, t, r_pad=0.0):
    # Rounded superellipse base tapering via catenary-curved geodesic dome profile
    ca, sa = cos(a), sin(a)
    denom = (abs(ca) ** 2.6 + abs(sa) ** 2.6) ** (1.0 / 2.6)
    hx, hz = 1.71 + r_pad, 1.51 + r_pad
    # Slight inward catenary pull between diagonal corner poles
    cat = 1.0 - 0.045 * sin(2 * a) ** 2 * (1.0 - t)
    s_r = ((max(0.0, 1.0 - (t ** 1.92))) ** 0.54) * cat
    if t > 0.995:
        s_r = 0.02
    x = hx * (ca / denom) * s_r
    z = hz * (sa / denom) * s_r
    y = 0.14 + 1.74 * sin(t * pi * 0.5) ** 0.90
    return (x, y, z)

# Dark charcoal bathtub floor & foundation skirt (extends below y=0 for sloped pads)
fl_bot, fl_top = [], []
for i in range(20):
    a = 2 * pi * i / 20
    ca, sa = cos(a), sin(a)
    dn = (abs(ca) ** 2.8 + abs(sa) ** 2.8) ** (1.0 / 2.8)
    fl_bot.append((1.72 * ca / dn, -0.35, 1.52 * sa / dn))
    fl_top.append((1.72 * ca / dn,  0.16, 1.52 * sa / dn))
loft([fl_bot, fl_top], 'tent_floor', smooth=True, caps=True)

# Catenary geodesic canopy shell (pure white tintable fabric + seam accents)
nt_seg, nt_h = 20, 10
dome_rings = [[dome_pt(2 * pi * i / nt_seg, j / nt_h) for i in range(nt_seg)] for j in range(nt_h + 1)]
for j in range(nt_h):
    P, Q = dome_rings[j], dome_rings[j + 1]
    for i in range(nt_seg):
        m_c = 'tent_seam' if (j == 0 or j == nt_h - 1 or i % 5 == 0) else 'tent_w'
        add_face([P[i - 1], P[i], Q[i], Q[i - 1]], m_c, smooth=True)
cap_fan(dome_rings[-1], False, 'tent_seam', smooth=True)

# External crossed diagonal aluminum pole sleeves over apex
for sx, sz in ((1, 1), (1, -1)):
    pts = []
    for k in range(19):
        u = -1.0 + 2.0 * k / 18.0
        a = math.atan2(sz * u, sx * u) if abs(u) > 0.01 else math.atan2(sz, sx)
        if u < 0:
            a += 0.0
        t = 1.0 - abs(u)
        px, py, pz = dome_pt(math.atan2(sz, sx) + (pi if u < 0 else 0.0), t, 0.032)
        pts.append((px, py + 0.025, pz))
    tube(pts, 0.034, 'tent_pole', 7, smooth=True)

# Front vestibule doorway arch & dark recessed opening on +X side (x ~ 1.72)
door_pts = []
for k in range(11):
    th = -0.5 * pi + pi * k / 10.0
    z_d = 0.68 * sin(th)
    y_d = 0.16 + 1.12 * cos(th)
    s_r = max(0.08, 1.0 - (max(0.0, y_d - 0.14) / 1.74) ** 1.92) ** 0.54
    x_d = 1.71 * s_r + 0.055 * (1.0 - 0.35 * sin(th) ** 2)
    door_pts.append((x_d, y_d, z_d))
for a_p, b_p in zip(door_pts, door_pts[1:]):
    add_face([(1.74, 0.16, 0.0), a_p, b_p], 'tent_door')
# Vestibule brow pole hoop & rainfly overhang awning
brow = [(p[0] + 0.04, p[1] + 0.06, p[2] * 1.10) for p in door_pts]
tube(brow, 0.028, 'tent_pole', 6, smooth=True)
add_face([(1.06, 1.74, -0.45), (1.06, 1.74, 0.45), (1.80, 1.24, 0.58), (1.80, 1.24, -0.58)], 'tent_w', smooth=True)
# Rear air-vent hood on -X crown
box(-0.72, 1.56, 0.0, 0.42, 0.14, 0.54, 'tent_seam', tx=0.72, tz=0.82, sx=-0.16)
# 8 guyline anchor loops & corner stake tabs
for i in range(8):
    a = 2 * pi * i / 8 + 0.39
    x0, y0, z0 = dome_pt(a, 0.36, 0.02)
    x1, y1, z1 = dome_pt(a, 0.0, 0.14)
    rod((x0, y0, z0), (x1, y1, z1), 0.011, 'tent_guy', 4)
    box(x1, 0.0, z1, 0.09, 0.08, 0.09, 'tent_floor')

# ==============================================================================
# 5. CAMP_PACK (Cedar cut-log seat + alpine backpack + stove + brass lantern)
# ==============================================================================
cur_model = 'camp_pack'
# Split/round cut cedar log bench seat (base y=0)
rod((-0.52, 0.19, -0.08), (0.48, 0.19, -0.08), 0.195, 'cedar', 12, r2=0.185, smooth=True)
rod((-0.535, 0.19, -0.08), (-0.515, 0.19, -0.08), 0.185, 'cedar_end', 12, smooth=False)
rod((0.475, 0.19, -0.08), (0.495, 0.19, -0.08), 0.175, 'cedar_end', 12, smooth=False)
# Two low cradle chocks beneath cedar log
for lx in (-0.34, 0.30):
    box(lx, 0.0, -0.08, 0.14, 0.09, 0.34, 'timber_dk', bevel=0.01)

# Alpine expedition backpack leaning against cedar log (+Z side)
box(-0.18, 0.0, 0.21, 0.36, 0.62, 0.24, 'pack_red', bevel=0.03, smooth=True, tx=0.88, tz=0.82, sz=-0.10)
# Top floating lid brain pocket & front crampon/zipper panel
box(-0.18, 0.56, 0.11, 0.34, 0.14, 0.27, 'pack_dk', bevel=0.025, smooth=True, tx=0.92, tz=0.88)
box(-0.18, 0.14, 0.30, 0.24, 0.32, 0.07, 'pack_olive', bevel=0.015, sz=-0.06)
# Side bellows pockets & rolled closed-cell sleeping pad strapped at base
for px_s in (-0.38, 0.02):
    box(px_s, 0.12, 0.19, 0.08, 0.34, 0.15, 'pack_olive', bevel=0.015, sz=-0.05)
rod((-0.38, 0.66, 0.22), (0.02, 0.66, 0.22), 0.085, 'pack_pad', 10, smooth=True)
# Webbing compression straps & shoulder strap loops
for xs in (-0.28, -0.08):
    rod((xs, 0.65, 0.01), (xs, 0.38, -0.03), 0.022, 'pack_dk', 6)
    rod((xs, 0.38, -0.03), (xs, 0.08, 0.08), 0.022, 'pack_dk', 6)
    box(xs, 0.44, 0.24, 0.035, 0.22, 0.025, 'pack_dk')

# Compact pocket camp stove & fuel canister on cedar seat / ground
rod((0.28, 0.38, -0.08), (0.28, 0.48, -0.08), 0.062, 'stove_bl', 12, r2=0.058)
rod((0.28, 0.48, -0.08), (0.28, 0.53, -0.08), 0.018, 'stove_al', 8)
for i in range(3):
    a = 2 * pi * i / 3 + 0.2
    rod((0.28, 0.525, -0.08), (0.28 + 0.072 * cos(a), 0.545, -0.08 + 0.072 * sin(a)), 0.008, 'steel_lt', 5)
# Camp enamel mug beside stove
rod((0.12, 0.38, -0.06), (0.12, 0.47, -0.06), 0.044, 'steel_lt', 10, r2=0.044)
rod((0.12, 0.468, -0.06), (0.12, 0.474, -0.06), 0.038, 'pack_dk', 10)

# Classic brass/amber-glass camp lantern housing at (+0.38, 0.0, 0.22)
lx_c, lz_c = 0.36, 0.24
rod((lx_c, 0.0, lz_c), (lx_c, 0.09, lz_c), 0.092, 'brass', 12, r2=0.078)
rod((lx_c, 0.09, lz_c), (lx_c, 0.27, lz_c), 0.064, 'glass_amb', 12, r2=0.064)
rod((lx_c, 0.27, lz_c), (lx_c, 0.34, lz_c), 0.088, 'brass', 12, r2=0.045)
for i in range(4):
    a = pi * 0.5 * i + 0.4
    rod((lx_c + 0.074 * cos(a), 0.09, lz_c + 0.074 * sin(a)),
        (lx_c + 0.074 * cos(a), 0.28, lz_c + 0.074 * sin(a)), 0.007, 'brass', 5)
torus_xy(lx_c, 0.30, lz_c, 0.11, 0.008, 'iron', 12, 5, 'z')

# ==============================================================================
# EVALUATE & EXPORT COMPACT ZLIB+BASE64 BINARY (dist/models-alpine.js)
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
        mod.width, mod.segments, mod.limit_method, mod.angle_limit = bev, 2, 'ANGLE', 0.62
    model_meshes.setdefault(m_name, []).append((ob, tuple(bytes.fromhex(PAL[mat_key]))))

bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
buf, meta = bytearray(), {}
for m_name, parts in model_meshes.items():
    raw_tris, max_coord, bounds = [], 0.01, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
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
    i_off, use32 = len(buf), len(V) > 65535
    fmt_i = '<I' if use32 else '<H'
    for ii in idx:
        buf.extend(struct.pack(fmt_i, ii))
    if len(buf) % 4:
        buf.extend(b'\x00' * (4 - (len(buf) % 4)))
    meta[m_name] = {'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx),
                    'scale': round(scale, 8), 'u32': use32, 'bounds': [round(x, 2) for x in bounds]}
    print(f"Model {m_name:15s}: verts={len(V):6d}, tris={len(idx)//3:6d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models_alpine.py
export const alpineModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const alpineModelsBin = "{comp}";
let _cached = null;
export async function loadAlpineModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(alpineModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab);
  const out = {{}};
  for (const [name, m] of Object.entries(alpineModelsMeta)) {{
    const pos = new Float32Array(m.vCnt * 3), norm = new Float32Array(m.vCnt * 3), tint = new Float32Array(m.vCnt * 3), uv = new Float32Array(m.vCnt * 2);
    for (let i = 0; i < m.vCnt; i++) {{
      const o = m.vOff + i * 13;
      const px = dv.getInt16(o, true) * m.scale, py = dv.getInt16(o + 2, true) * m.scale, pz = dv.getInt16(o + 4, true) * m.scale;
      pos[i*3] = px; pos[i*3+1] = py; pos[i*3+2] = pz;
      norm[i*3] = dv.getInt8(o + 6) / 127; norm[i*3+1] = dv.getInt8(o + 7) / 127; norm[i*3+2] = dv.getInt8(o + 8) / 127;
      tint[i*3] = dv.getUint8(o + 9) / 255; tint[i*3+1] = dv.getUint8(o + 10) / 255; tint[i*3+2] = dv.getUint8(o + 11) / 255;
      uv[i*2] = (px + pz) * 0.25; uv[i*2+1] = py * 0.25;
    }}
    const ix = m.u32 ? new Uint32Array(ab, m.iOff, m.iCnt) : new Uint16Array(ab, m.iOff, m.iCnt);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(norm, 3));
    geo.setAttribute('tint', new T.BufferAttribute(tint, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.setIndex(new T.BufferAttribute(ix.slice(), 1));
    geo.computeBoundingSphere();
    out[name] = geo;
  }}
  _cached = out;
  return out;
}}
"""
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-alpine.js')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")





