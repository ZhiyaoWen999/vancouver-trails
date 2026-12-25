"""Headless Blender 3.6 asset baker for Scene 7 (Granville Island / False Creek).
Engine coordinates: +X East/right, +Y Up (m), +Z South/aft (-Z North/forward)."""
import bpy, bmesh, math, struct, zlib, base64, os, json
from math import pi, sin, cos, sqrt
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

PAL = {
    'navy':      '1b3556', 'navy_dk':   '11233b', 'crimson':   'b82927', 'white':     'f2efe9',
    'cream':     'e6dfd3', 'teak':      '8d552e', 'teak_lt':   'ad7142', 'rubber':    '232629',
    'glass':     '214869', 'glass_lt':  '2d5c82', 'brass':     'cfa14a', 'steel':     '8d969c',
    'steel_dk':  '3d454a', 'orange':    'e45721', 'sail':      'f5f1e6', 'sail_seam': 'e4decb',
    'alum':      'b7bfc4', 'arch_st':   '465955', 'arch_dk':   '344340', 'conc':      '9a958b',
    'conc_dk':   '757168', 'asphalt':   '34373b', 'walk':      'aba79e', 'lamp':      '5b6466',
    'ochre':     'c98535', 'ochre_dk':  'ad6e27', 'terra':     'a6492f', 'fgreen':    '214735',
    'fgreen_dk': '173326', 'roof_mt':   '3b4743', 'sign_red':  'c42823', 'crane_yl':  'e0ae24',
    'crane_dk':  'b88914', 'iron':      '2d3134', 'creosote':  '2f2923', 'timber':    '6f5a45',
    'timber_lt': '87715b', 'cable':     '7b8286',
}

groups = {}
cur_model = 'aquabus'

def add_face(verts, mat='white', smooth=False, bevel=0.0):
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

def loft(rings, mat='white', smooth=False, bevel=0.0, caps=True):
    if caps:
        cap_fan(rings[0], True, mat, smooth, bevel)
        cap_fan(rings[-1], False, mat, smooth, bevel)
    for P, Q in zip(rings, rings[1:]):
        for i in range(len(P)):
            add_face([P[i - 1], P[i], Q[i], Q[i - 1]], mat, smooth, bevel)

def box(cx, y0, cz, wx, hy, dz, mat='white', bevel=0.0, smooth=False, tx=1.0, tz=1.0, sx=0.0, sz=0.0):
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

def oval(cx, cy, cz, rx, ry, rz, mat='white', n=14, m=8, smooth=True):
    rings = []
    for j in range(m + 1):
        a = pi * (j / m - 0.5)
        ca, sa = max(0.002, cos(a)), sin(a)
        rings.append([(cx + ca * rx * cos(2 * pi * i / n), cy + sa * ry, cz + ca * rz * sin(2 * pi * i / n)) for i in range(n)])
    loft(rings, mat, smooth=smooth, caps=False)

def torus_xy(cx, cy, cz, R, r, mat='orange', n=20, m=8, axis='x', seg_fn=None):
    for i in range(n):
        a0, a1 = 2 * pi * i / n, 2 * pi * (i + 1) / n
        m_use = seg_fn(i) if seg_fn else mat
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
        loft(rings, m_use, smooth=True, caps=False)

# ==============================================================================
# 1. AQUABUS (~7.4m long x 2.75m wide, waterline y=0, -Z forward)
# ==============================================================================
cur_model = 'aquabus'
def aq_beam(z):
    u = min(1.0, abs(z) / 3.70)
    return 1.36 * (1.0 - 0.58 * (u ** 3.2))

def aq_sheer(z):
    u = abs(z) / 3.70
    return 0.72 + 0.17 * (u ** 2.4) + (0.04 if z < 0 else 0.0)

nz_aq = 24
z_aq = [-3.70 + 7.40 * k / nz_aq for k in range(nz_aq + 1)]
# Solid flared lower hull + boot-top + recessed gunwale bulwarks
for y_lo, y_hi, f0, f1, mat_h in [
    (-0.46, -0.07, 0.52, 0.86, 'navy_dk'),
    (-0.07,  0.06, 0.86, 0.91, 'white'),
    ( 0.06,  0.34, 0.91, 0.96, 'navy'),
]:
    loft([[(-aq_beam(z)*f0, y_lo, z), (aq_beam(z)*f0, y_lo, z),
           (aq_beam(z)*f1, y_hi, z), (-aq_beam(z)*f1, y_hi, z)] for z in z_aq], mat_h, smooth=True)
for side in (-1, 1):
    for y_lo, y_hi, f0, f1, mat_h in [(0.32, 0.51, 0.95, 0.99, 'navy'), (0.51, 0.60, 0.99, 1.00, 'white'), (0.60, 0.74, 1.00, 1.02, 'crimson')]:
        rings = []
        for z in z_aq:
            b, sh = aq_beam(z), aq_sheer(z) - 0.72
            w0, w1 = b * f0, b * f1
            wi0, wi1 = max(0.0, w0 - 0.11), max(0.0, w1 - 0.11)
            p = [(side*wi0, y_lo+sh, z), (side*w0, y_lo+sh, z), (side*w1, y_hi+sh, z), (side*wi1, y_hi+sh, z)]
            rings.append(p if side > 0 else p[::-1])
        loft(rings, mat_h, smooth=True)

# Rub-rail D-fender, teak gunwale cap, planked deck & benches
rub_loop = [(aq_beam(z)*1.04, aq_sheer(z)-0.02, z) for z in z_aq] + [(-aq_beam(z)*1.04, aq_sheer(z)-0.02, z) for z in reversed(z_aq)]
tube(rub_loop + [rub_loop[0]], 0.058, 'rubber', 10)
cap_loop = [(aq_beam(z)*0.97, aq_sheer(z)+0.035, z) for z in z_aq] + [(-aq_beam(z)*0.97, aq_sheer(z)+0.035, z) for z in reversed(z_aq)]
tube(cap_loop + [cap_loop[0]], 0.036, 'teak', 8)
for j in range(-10, 11):
    box(j * 0.11, 0.31, 0.0, 0.098, 0.04, 6.2, 'teak' if j % 2 else 'teak_lt', bevel=0.005)
for s in (-1, 1):
    box(s * 0.88, 0.35, 0.15, 0.34, 0.24, 3.9, 'teak', bevel=0.01)
    for cz_c in (-2.95, 2.95):
        box(s * 0.56, aq_sheer(cz_c) + 0.03, cz_c, 0.10, 0.03, 0.22, 'brass', bevel=0.004)
        rod((s * 0.56, aq_sheer(cz_c) + 0.11, cz_c - 0.13), (s * 0.56, aq_sheer(cz_c) + 0.11, cz_c + 0.13), 0.022, 'brass', 8)
        rod((s * 0.56, aq_sheer(cz_c) + 0.04, cz_c - 0.05), (s * 0.56, aq_sheer(cz_c) + 0.11, cz_c - 0.05), 0.018, 'brass', 8)
        rod((s * 0.56, aq_sheer(cz_c) + 0.04, cz_c + 0.05), (s * 0.56, aq_sheer(cz_c) + 0.11, cz_c + 0.05), 0.018, 'brass', 8)

# Cabin house with recessed windows, mullions, doorway, curved roof overhang, lifebuoys & radar mast
cab_w, cab_z0, cab_z1 = 1.08, -2.15, 2.25
for s in (-1, 1):
    box(s * cab_w, 0.70, 0.05, 0.09, 0.54, cab_z1 - cab_z0, 'white', bevel=0.012)
    box(s * (cab_w + 0.01), 0.94, 0.05, 0.095, 0.14, cab_z1 - cab_z0 + 0.02, 'crimson', bevel=0.008)
    box(s * (cab_w - 0.035), 1.22, 0.05, 0.03, 0.92, cab_z1 - cab_z0 - 0.16, 'glass')
    box(s * cab_w, 2.12, 0.05, 0.09, 0.16, cab_z1 - cab_z0, 'white', bevel=0.01)
    for zp in (-2.11, -1.35, -0.58, 0.18, 0.82, 1.52, 2.21):
        box(s * cab_w, 1.22, zp, 0.095, 0.92, 0.085, 'white', bevel=0.008)
    torus_xy(s * (cab_w + 0.075), 1.02, 1.18, 0.24, 0.055, 'orange', 16, 8, 'x', lambda i: 'white' if (i // 2) % 2 == 0 else 'orange')
for zf, sg in ((cab_z0, -1), (cab_z1, 1)):
    box(0.0, 0.70, zf, cab_w * 2.0, 0.54, 0.09, 'white', bevel=0.012)
    box(0.0, 1.22, zf - sg * 0.03, cab_w * 1.88, 0.92, 0.03, 'glass')
    box(0.0, 2.12, zf, cab_w * 2.0, 0.16, 0.09, 'white', bevel=0.01)
    for xp in (-1.04, -0.35, 0.35, 1.04):
        box(xp, 1.22, zf, 0.085, 0.92, 0.095, 'white', bevel=0.008)
box(-0.32, 0.35, -1.72, 0.48, 0.78, 0.42, 'navy', bevel=0.015)  # helm console
# Arched roof overhang + crimson fascia + radar dome & mast
roof_rings = []
for k in range(17):
    xr = -1.26 + 2.52 * k / 16
    yr = 2.25 + 0.16 * (1.0 - (xr / 1.26) ** 2)
    roof_rings.append([(xr, yr, -2.52), (xr, yr, 2.58), (xr, yr + 0.075, 2.58), (xr, yr + 0.075, -2.52)])
loft(roof_rings, 'white', smooth=True)
for s in (-1, 1):
    rod((s * 1.26, 2.27, -2.52), (s * 1.26, 2.27, 2.58), 0.035, 'crimson', 8)
oval(0.0, 2.52, -0.65, 0.28, 0.11, 0.28, 'white', 16, 8)
rod((0.0, 2.45, -0.15), (0.0, 3.16, 0.05), 0.028, 'steel', 8, 0.018)
rod((-0.28, 2.94, -0.02), (0.28, 2.94, -0.02), 0.018, 'steel', 8)
oval(0.0, 3.18, 0.05, 0.045, 0.055, 0.045, 'orange', 10, 6)

# ==============================================================================
# 2. SAILBOAT (~8.6m long, Z=-4.35..+4.25, waterline y=0, 3D cambered sails)
# ==============================================================================
cur_model = 'sailboat'
def sb_beam(z):
    u = (z + 4.35) / 8.60  # 0 at bow (-4.35), 1 at transom (+4.25)
    return 1.38 * (sin(pi * min(1.0, max(0.0, u)) ** 0.63) ** 0.78) * (1.0 - 0.18 * max(0.0, u - 0.65)) + (0.46 if u > 0.96 else 0.0) * 0.0

def sb_hw(z):
    u = max(0.0, min(1.0, (z + 4.35) / 8.60))
    return max(0.02, 1.38 * ((u ** 0.68) * ((1.0 - 0.42 * u) ** 0.75) * 1.62))

def sb_sheer(z):
    u = (z + 4.35) / 8.60
    return 0.94 - 0.22 * sin(pi * u * 0.82) + 0.08 * (1.0 - u)

z_sb = [-4.35 + 8.60 * k / 28 for k in range(29)]
for y_lo, y_hi, f0, f1, mat_s in [
    (-0.48, -0.06, 0.34, 0.82, 'navy_dk'),
    (-0.06,  0.05, 0.82, 0.88, 'crimson'),
    ( 0.05,  0.66, 0.88, 0.98, 'white'),
    ( 0.66,  0.73, 0.98, 0.99, 'navy'),
    ( 0.73,  0.84, 0.99, 1.00, 'white'),
]:
    rings = []
    for z in z_sb:
        b, sh = sb_hw(z), sb_sheer(z) - 0.84
        rake = max(0.0, (-3.6 - z) * 0.45) if y_lo < 0 else 0.0
        ylo, yhi = y_lo + sh * max(0.0, (y_lo + 0.3)) + rake, y_hi + sh * max(0.0, (y_hi + 0.3)) + rake * 0.4
        rings.append([(-b*f0, ylo, z), (b*f0, ylo, z), (b*f1, max(ylo+0.02, yhi), z), (-b*f1, max(ylo+0.02, yhi), z)])
    loft(rings, mat_s, smooth=True)

# Fin keel, rudder, teak toe-rail, recessed cockpit & coaming, coachroof, mast/rigging
box(0.0, -1.25, -0.35, 0.14, 0.85, 1.35, 'navy_dk', bevel=0.02, smooth=True, tx=1.25, tz=1.35, sz=-0.18)
box(0.0, -1.02, 3.65, 0.08, 0.68, 0.48, 'navy_dk', bevel=0.012, smooth=True, tz=1.25)
for s in (-1, 1):
    tube([(s * sb_hw(z) * 0.98, sb_sheer(z) + 0.02, z) for z in z_sb], 0.026, 'teak', 7)
    box(s * 0.74, 0.76, 2.25, 0.11, 0.22, 2.55, 'white', bevel=0.012, sx=-s*0.03)  # cockpit coaming
    box(s * 0.48, 0.56, 2.25, 0.38, 0.18, 2.35, 'teak', bevel=0.008)  # cockpit benches
box(0.0, 0.48, 2.25, 0.96, 0.09, 2.42, 'teak_lt', bevel=0.006)
rod((0.0, 0.55, 3.05), (0.0, 1.12, 3.05), 0.045, 'white', 8)
torus_xy(0.0, 1.10, 2.98, 0.34, 0.018, 'steel', 18, 6, 'z')
# Sleek cabin coachroof + dark portlights + teak handrails
loft([[(-0.56, 0.78, -1.95), (0.56, 0.78, -1.95), (0.44, 1.14, -1.80), (-0.44, 1.14, -1.80)],
      [(-0.84, 0.76, -0.55), (0.84, 0.76, -0.55), (0.72, 1.34, -0.55), (-0.72, 1.34, -0.55)],
      [(-0.80, 0.76,  0.88), (0.80, 0.76,  0.88), (0.68, 1.32,  0.82), (-0.68, 1.32,  0.82)]], 'cream', smooth=True, bevel=0.015)
for s in (-1, 1):
    box(s * 0.74, 0.96, -0.45, 0.05, 0.21, 1.75, 'glass', bevel=0.005, sx=-s*0.03)
    tube([(s * 0.54, 1.35, -1.35), (s * 0.54, 1.39, -0.4), (s * 0.54, 1.36, 0.65)], 0.02, 'teak', 6)
box(0.0, 0.84, -2.65, 0.52, 0.08, 0.52, 'glass_lt', bevel=0.008)
# Mast, boom, spreaders & standing rigging
mz = -0.92
rod((0.0, 1.25, mz), (0.0, 11.25, mz + 0.16), 0.072, 'alum', 12, 0.044)
rod((0.0, 2.02, mz + 0.05), (0.18, 2.06, 3.18), 0.052, 'alum', 10, 0.042)
rod((-0.82, 6.35, mz + 0.08), (0.82, 6.45, mz + 0.08), 0.022, 'alum', 8)
for s in (-1, 1):
    rod((s * 1.06, 0.82, mz + 0.1), (s * 0.80, 6.42, mz + 0.08), 0.011, 'steel', 6)
    rod((s * 0.80, 6.42, mz + 0.08), (0.0, 10.95, mz + 0.15), 0.010, 'steel', 6)
rod((0.0, 0.98, -4.25), (0.0, 10.35, mz + 0.14), 0.011, 'steel', 6)  # forestay
rod((0.0, 0.84, 4.18), (0.0, 11.20, mz + 0.16), 0.011, 'steel', 6)   # backstay

# 3D cambered billowing mainsail & headsail (aerodynamic airfoil grids with smooth normals)
def build_sail(p_tack, p_head, p_clew, roach, belly, twist, trim_mat='crimson'):
    nu, nv = 12, 16
    for j in range(nv):
        v0, v1 = j / nv, (j + 1) / nv
        mat_p = trim_mat if j == 0 else ('sail_seam' if j % 4 == 0 else 'sail')
        rings = []
        for u_i in range(nu + 1):
            u = u_i / nu
            pts = []
            for vv in (v0, v1):
                luff = [p_tack[k] + (p_head[k] - p_tack[k]) * vv for k in range(3)]
                leech_End = [p_clew[k] + (p_head[k] - p_clew[k]) * vv for k in range(3)]
                leech_End[2] += roach * sin(pi * vv)
                P = [luff[k] + (leech_End[k] - luff[k]) * u for k in range(3)]
                cam = belly * (sin(pi * (u ** 0.72)) + 0.14 * sin(2 * pi * u)) * (0.28 + 0.72 * sin(pi * (vv ** 0.82)))
                P[0] += cam + twist * u * vv
                pts.append(P)
            th = 0.011
            rings.append([(pts[0][0]-th, pts[0][1], pts[0][2]), (pts[0][0]+th, pts[0][1], pts[0][2]),
                          (pts[1][0]+th, pts[1][1], pts[1][2]), (pts[1][0]-th, pts[1][1], pts[1][2])])
        loft(rings, mat_p, smooth=True)

build_sail((0.0, 2.10, mz + 0.08), (0.0, 10.75, mz + 0.16), (0.20, 2.14, 3.08), 0.42, 0.44, 0.22, 'navy')
build_sail((0.0, 1.04, -4.18), (0.0, 10.15, mz + 0.12), (0.86, 1.52, -0.15), 0.16, 0.56, 0.18, 'crimson')


# ==============================================================================
# 3. GRANVILLE_ARCH (120m underslung steel arch-truss channel span, y=0 at deck soffit)
# ==============================================================================
cur_model = 'granville_arch'
span_L, half_w = 120.0, 12.6
n_panels = 16
zs_br = [-span_L * 0.5 + span_L * i / n_panels for i in range(n_panels + 1)]
def arch_y(z):
    u = z / (span_L * 0.5)
    return -2.4 - 17.5 * (1.0 - u * u)

# Roadway deck slab, sidewalks, barriers & streetlamps
box(0.0, 0.0, 0.0, half_w * 2.04, 1.35, span_L, 'conc_dk', bevel=0.04)
box(0.0, 1.35, 0.0, half_w * 1.76, 0.22, span_L, 'asphalt')
for s in (-1, 1):
    box(s * (half_w - 0.85), 1.35, 0.0, 1.85, 0.32, span_L, 'walk', bevel=0.02)
    box(s * (half_w + 0.02), 1.65, 0.0, 0.28, 0.95, span_L, 'conc', bevel=0.02)
    rod((s * (half_w + 0.02), 2.82, -span_L * 0.5), (s * (half_w + 0.02), 2.82, span_L * 0.5), 0.06, 'steel', 8)
    for k in range(0, n_panels + 1, 2):
        zl = zs_br[k]
        lx = s * (half_w - 0.15)
        rod((lx, 2.55, zl), (lx, 8.2, zl), 0.11, 'lamp', 8, 0.07)
        rod((lx, 8.15, zl), (lx - s * 2.1, 8.55, zl), 0.065, 'lamp', 8)
        box(lx - s * 2.2, 8.42, zl, 0.55, 0.16, 0.32, 'white', bevel=0.02)

# Twin underslung steel arch ribs + Warren truss verticals, diagonals & lateral sway bracing
for rib_x in (-8.6, 8.6):
    for i in range(n_panels):
        z0, z1 = zs_br[i], zs_br[i + 1]
        y0, y1 = arch_y(z0), arch_y(z1)
        rod((rib_x, y0, z0), (rib_x, y1, z1), 0.52, 'arch_st', 8, bevel=0.02)
        rod((rib_x, -0.35, z0), (rib_x, -0.35, z1), 0.42, 'arch_st', 8)
        rod((rib_x, y0, z0), (rib_x, -0.2, z0), 0.32, 'arch_dk', 8)
        if i % 2 == 0:
            rod((rib_x, y0, z0), (rib_x, -0.35, z1), 0.25, 'arch_dk', 8)
        else:
            rod((rib_x, -0.35, z0), (rib_x, y1, z1), 0.25, 'arch_dk', 8)
    rod((rib_x, arch_y(zs_br[-1]), zs_br[-1]), (rib_x, -0.2, zs_br[-1]), 0.32, 'arch_dk', 8)

for i in range(n_panels + 1):
    zb = zs_br[i]
    yb = arch_y(zb)
    rod((-8.6, yb, zb), (8.6, yb, zb), 0.28, 'arch_dk', 8)
    rod((-12.2, -0.55, zb), (12.2, -0.55, zb), 0.34, 'arch_st', 8)
    if i < n_panels:
        zn = zs_br[i + 1]
        yn = arch_y(zn)
        rod((-8.6, yb, zb), (8.6, yn, zn), 0.18, 'arch_dk', 6)
        rod((8.6, yb, zb), (-8.6, yn, zn), 0.18, 'arch_dk', 6)

# Monumental tapered concrete H-frame channel piers at z = +-52m (reaching down to y=-41m)
for zp in (-52.0, 52.0):
    box(0.0, -41.5, zp, 24.5, 4.2, 7.6, 'conc_dk', bevel=0.15)  # waterline pile cap / fender
    for sx in (-8.6, 8.6):
        box(sx, -37.5, zp, 4.6, 37.6, 5.4, 'conc', bevel=0.12, tx=0.76, tz=0.78)
    box(0.0, -18.5, zp, 18.0, 3.2, 3.8, 'conc_dk', bevel=0.08)
    box(0.0, -3.2, zp, 22.8, 3.2, 4.8, 'conc', bevel=0.08)

# ==============================================================================
# 4. MARKET_SHED (Granville Island Public Market corrugated hall, 26m x 32m, base y=0)
# ==============================================================================
cur_model = 'market_shed'
mw, md, mh = 24.0, 30.0, 6.8
box(0.0, -0.6, 0.0, mw + 0.8, 0.85, md + 0.8, 'conc_dk', bevel=0.03)
box(0.0, 0.25, 0.0, mw, mh, md, 'ochre', bevel=0.04)
# Vertical corrugated industrial pilasters & forest-green architectural wainscot/trim
box(0.0, 0.25, 0.0, mw + 0.16, 1.45, md + 0.16, 'fgreen', bevel=0.02)
for k in range(-5, 6):
    zp = k * 2.7
    for s in (-1, 1):
        box(s * (mw * 0.5 + 0.09), 0.25, zp, 0.22, mh, 0.34, 'fgreen_dk', bevel=0.015)
        if abs(k) < 5:
            box(s * (mw * 0.5 + 0.05), 3.4, zp + 1.35, 0.12, 2.35, 1.85, 'glass', bevel=0.01)
            box(s * (mw * 0.5 + 0.08), 4.55, zp + 1.35, 0.16, 0.08, 1.88, 'white')
# Gabled industrial metal roof + raised clerestory skylight monitor
ridge_y = 0.25 + mh + 2.55
loft([[(-mw*0.5-0.7, 0.25+mh-0.15, -md*0.5-0.6), (0.0, ridge_y, -md*0.5-0.6), (mw*0.5+0.7, 0.25+mh-0.15, -md*0.5-0.6),
       (mw*0.5+0.7, 0.25+mh+0.12, -md*0.5-0.6), (0.0, ridge_y+0.26, -md*0.5-0.6), (-mw*0.5-0.7, 0.25+mh+0.12, -md*0.5-0.6)],
      [(-mw*0.5-0.7, 0.25+mh-0.15,  md*0.5+0.6), (0.0, ridge_y,  md*0.5+0.6), (mw*0.5+0.7, 0.25+mh-0.15,  md*0.5+0.6),
       (mw*0.5+0.7, 0.25+mh+0.12,  md*0.5+0.6), (0.0, ridge_y+0.26,  md*0.5+0.6), (-mw*0.5-0.7, 0.25+mh+0.12,  md*0.5+0.6)]], 'roof_mt')
for zg in (-md * 0.5, md * 0.5):
    add_face([(-mw*0.5, 0.25+mh, zg), (mw*0.5, 0.25+mh, zg), (0.0, ridge_y, zg)] if zg > 0 else [(mw*0.5, 0.25+mh, zg), (-mw*0.5, 0.25+mh, zg), (0.0, ridge_y, zg)], 'terra')
    # Industrial warehouse sliding doors & steel canopy awning on north/south ends
    sz = -1 if zg < 0 else 1
    box(0.0, 0.25, zg + sz * 0.12, 6.4, 4.4, 0.22, 'fgreen_dk', bevel=0.02)
    box(-1.55, 0.45, zg + sz * 0.18, 2.7, 3.9, 0.12, 'glass_lt')
    box( 1.55, 0.45, zg + sz * 0.18, 2.7, 3.9, 0.12, 'glass_lt')
    box(0.0, 4.85, zg + sz * 1.65, 11.5, 0.22, 3.2, 'terra', bevel=0.02)
    for xb in (-4.8, 0.0, 4.8):
        rod((xb, 4.95, zg + sz * 3.1), (xb, 6.45, zg + sz * 0.1), 0.055, 'steel_dk', 6)

# Clerestory monitor + rooftop red PUBLIC MARKET sign frame
box(0.0, ridge_y - 0.35, 0.0, 5.4, 1.55, md * 0.72, 'ochre_dk', bevel=0.02)
box(0.0, ridge_y + 0.15, 0.0, 5.52, 0.78, md * 0.70, 'glass_lt')
box(0.0, ridge_y + 1.18, 0.0, 6.1, 0.22, md * 0.75, 'roof_mt', bevel=0.02)
box(0.0, ridge_y + 1.85, -md * 0.36, 11.2, 1.45, 0.28, 'sign_red', bevel=0.03)
for xs in (-4.6, 0.0, 4.6):
    rod((xs, ridge_y + 0.8, -md * 0.36), (xs, ridge_y + 1.9, -md * 0.36), 0.08, 'steel_dk', 6)
    rod((xs, ridge_y + 1.8, -md * 0.36), (xs, ridge_y + 0.9, -md * 0.36 + 1.3), 0.06, 'steel_dk', 6)

# ==============================================================================
# 5. WHARF_CRANE & DOLPHIN_PILES
# ==============================================================================
cur_model = 'wharf_crane'
box(0.0, 0.0, 0.0, 2.2, 0.55, 2.2, 'conc_dk', bevel=0.03)
for sx in (-0.82, 0.82):
    for sz in (-0.82, 0.82):
        rod((sx, 0.5, sz), (sx * 0.62, 3.6, sz * 0.62), 0.11, 'crane_dk', 8)
box(0.0, 3.55, 0.0, 1.65, 1.45, 2.1, 'crane_yl', bevel=0.04)  # slewing cab
box(0.45, 4.05, -0.55, 0.72, 0.72, 0.85, 'glass')
box(0.0, 3.7, 1.15, 1.45, 0.95, 0.75, 'iron', bevel=0.03)    # counterweight
# Jib lattice boom reaching toward water (-Z)
tip = (0.0, 9.45, -5.6)
for sx in (-0.42, 0.42):
    rod((sx, 4.65, -0.65), (sx * 0.35, tip[1], tip[2]), 0.085, 'crane_yl', 8)
    rod((sx, 4.10, -0.85), (sx * 0.35, tip[1] - 0.35, tip[2]), 0.085, 'crane_dk', 8)
for k in range(7):
    t0, t1 = k / 7, (k + 1) / 7
    p0 = (0.35, 4.65 + (tip[1]-4.65)*t0, -0.65 + (tip[2]+0.65)*t0)
    p1 = (0.35, 4.10 + (tip[1]-4.45)*t1, -0.85 + (tip[2]+0.85)*t1)
    rod(p0, p1, 0.045, 'crane_dk', 6)
    rod((-p0[0], p0[1], p0[2]), (-p1[0], p1[1], p1[2]), 0.045, 'crane_dk', 6)
rod((0.0, 5.1, 0.85), tip, 0.025, 'cable', 6)
rod(tip, (0.0, 5.8, -5.6), 0.022, 'cable', 6)
box(0.0, 5.35, -5.6, 0.34, 0.45, 0.24, 'iron', bevel=0.02)

cur_model = 'dolphin_piles'
for i in range(3):
    a = 2 * pi * i / 3 + 0.3
    rod((0.46 * cos(a), -1.4, 0.46 * sin(a)), (0.24 * cos(a), 3.85, 0.24 * sin(a)), 0.21, 'creosote' if i == 0 else 'timber', 12, 0.19)
    oval(0.24 * cos(a), 3.87, 0.24 * sin(a), 0.19, 0.06, 0.19, 'timber_lt', 12, 4)
for yw in (2.35, 2.52, 3.35, 3.48):
    torus_xy(0.0, yw, 0.0, 0.44, 0.032, 'cable', 18, 6, 'y')

# ==============================================================================
# EVALUATE & EXPORT COMPACT ZLIB+BASE64 BINARY (`dist/models-market.js`)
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
    rgb_bytes = tuple( bytes.fromhex(PAL[mat_key]) )
    model_meshes.setdefault(m_name, []).append((ob, rgb_bytes))

bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()

buf = bytearray()
meta = {}
for m_name, parts in model_meshes.items():
    raw_tris = []
    max_coord = 0.01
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
                co = me.vertices[lp.vertex_index].co
                no = lp.normal
                px, py, pz = co.x, co.z, -co.y
                nx, ny, nz = no.x, no.z, -no.y
                nl = sqrt(nx*nx + ny*ny + nz*nz)
                if nl < 1e-4:
                    nx, ny, nz = 0.0, 1.0, 0.0
                else:
                    nx, ny, nz = nx/nl, ny/nl, nz/nl
                max_coord = max(max_coord, abs(px), abs(py), abs(pz))
                bounds[0], bounds[1], bounds[2] = min(bounds[0], px), min(bounds[1], py), min(bounds[2], pz)
                bounds[3], bounds[4], bounds[5] = max(bounds[3], px), max(bounds[4], py), max(bounds[5], pz)
                tri_v.append((px, py, pz, nx, ny, nz, rgb_b[0], rgb_b[1], rgb_b[2]))
            raw_tris.append(tri_v)
        ev.to_mesh_clear()

    scale = max_coord / 32000.0
    lookup = {}
    V = []
    idx = []
    for tri_v in raw_tris:
        for px, py, pz, nx, ny, nz, r, g, b in tri_v:
            key = (
                max(-32767, min(32767, round(px / scale))),
                max(-32767, min(32767, round(py / scale))),
                max(-32767, min(32767, round(pz / scale))),
                max(-127, min(127, round(nx * 127))),
                max(-127, min(127, round(ny * 127))),
                max(-127, min(127, round(nz * 127))),
                r, g, b
            )
            vi = lookup.get(key)
            if vi is None:
                vi = len(V)
                lookup[key] = vi
                V.append(key)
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
    meta[m_name] = {
        'vOff': v_off, 'vCnt': len(V), 'iOff': i_off, 'iCnt': len(idx),
        'scale': round(scale, 8), 'u32': use32,
        'bounds': [round(x, 2) for x in bounds]
    }
    print(f"Model {m_name:15s}: verts={len(V):6d}, tris={len(idx)//3:6d}, bounds={[round(x,2) for x in bounds]}")

comp = base64.b64encode(zlib.compress(bytes(buf), 9)).decode('ascii')
js = f"""// Auto-generated by Blender 3.6 bake_models.py
export const marketModelsMeta = {json.dumps(meta, separators=(',', ':'))};
const marketModelsBin = "{comp}";
let _cached = null;
export async function loadMarketModels(T) {{
  if (_cached) return _cached;
  const bin = Uint8Array.from(atob(marketModelsBin), c => c.charCodeAt(0));
  const ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();
  const dv = new DataView(ab);
  const out = {{}};
  for (const [name, m] of Object.entries(marketModelsMeta)) {{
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
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist', 'models-market.js')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(js)
print(f"Wrote {out_path}: {len(js):,} bytes (raw={len(buf):,} bytes)")
