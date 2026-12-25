// In-place upgrades for Sea-to-Sky scenes: chief (14) and wreck (16).
// Plain top-level functions (concatenated into 'trail-engine' by build.cjs; no import/export).

function addSea2SkyTilted(batch, geo, x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = sx) {
  const pos = geo.getAttribute('position'), nor = geo.getAttribute('normal');
  const col = geo.getAttribute('tint'), uv = geo.getAttribute('uv'), idx = geo.getIndex();
  if (!pos || !idx) return;
  const cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry);
  const cz = Math.cos(rz), szr = Math.sin(rz);
  const isx = sx ? 1 / sx : 1, isy = sy ? 1 / sy : 1, isz = sz ? 1 / sz : 1;
  const rot = (a, b, c) => {
    const x1 = a * cz - b * szr, y1 = a * szr + b * cz, z1 = c;
    const x2 = x1, y2 = y1 * cx - z1 * sxr, z2 = y1 * sxr + z1 * cx;
    return [x2 * cy + z2 * syr, y2, -x2 * syr + z2 * cy];
  };
  const base = batch.vertices.length / 3;
  for (let i = 0; i < pos.count; i++) {
    const p = rot(pos.getX(i) * sx, pos.getY(i) * sy, pos.getZ(i) * sz);
    batch.vertices.push(x + p[0], y + p[1], z + p[2]);
    if (nor) {
      const n = rot(nor.getX(i) * isx, nor.getY(i) * isy, nor.getZ(i) * isz);
      const nl = Math.hypot(n[0], n[1], n[2]) || 1;
      batch.normals.push(n[0] / nl, n[1] / nl, n[2] / nl);
    } else batch.normals.push(0, 1, 0);
    if (col) batch.colors.push(col.getX(i), col.getY(i), col.getZ(i));
    else batch.colors.push(1, 1, 1);
    if (uv) batch.uv.push(uv.getX(i), uv.getY(i)); else batch.uv.push(0, 0);
  }
  for (let k = 0; k < idx.count; k++) batch.ix.push(base + idx.getX(k));
}

function trailYaw(pos, s, L) {
  const a = pos(Math.max(0, s - 1.5), 0), b = pos(Math.min(L, s + 1.5), 0);
  return Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
}

async function upgradeChief(ctx) {
  const { ground, pos, L, solids, T, getSeed, setSeed, R, firTree } = ctx;
  const rawBase = typeof location !== 'undefined' && location.search.includes('base=1');
  const eyeBase = pos(L, 0);
  const view = () => ({ eye: [eyeBase[0], eyeBase[1] + 2.2, eyeBase[2]], at: [-1400, 120, -900] });
  if (rawBase) return { view };
  const mdl = await loadSea2SkyModels(T);
  const saved = getSeed();
  try {
    setSeed(14014);
    // 18 broad glaciated Squamish granite whaleback slabs along the summit & W/NW cliff brow.
    const browSlabs = [
      [-5.5, 4.2, 1.05, 0.72, 1.0, 0.35], [-10.5, 2.5, 1.25, 0.80, 1.12, 0.55],
      [-14.5, -1.5, 1.35, 0.85, 1.18, 0.62], [-9.2, -6.8, 1.22, 0.78, 1.05, 0.48],
      [-3.5, -8.5, 1.08, 0.74, 0.98, 0.42], [-18.5, -8.2, 1.45, 0.88, 1.24, 0.58],
      [-21.0, 4.8, 1.38, 0.82, 1.15, 0.50], [2.5, -12.5, 1.16, 0.76, 1.06, 0.30],
      [-6.0, 10.5, 1.28, 0.84, 1.10, 0.45],
    ];
    for (const [dx, dz, sx, sy, sz, ry] of browSlabs) {
      const wx = eyeBase[0] + dx, wz = eyeBase[2] + dz, gy = ground(wx, wz);
      if (Number.isFinite(gy)) addSea2SkyTilted(solids, mdl.granite_whaleback, wx, gy - 0.4 * sy, wz, -0.05, ry, 0.14, sx, sy, sz);
    }
    for (let i = 0; i < 9; i++) {
      const s = L * (0.28 + i * 0.082), side = i % 2 === 0 ? -1 : 1;
      const off = side * R(5.0, 13.5), [wx, , wz] = pos(s, off), gy = ground(wx, wz);
      if (!Number.isFinite(gy)) continue;
      const sx = R(0.95, 1.42), sy = R(0.68, 0.98), sz = R(0.92, 1.28);
      solids.addGeometry(mdl.granite_whaleback, wx, gy - 0.4 * sy, wz, R(0.25, 0.85), sx, sy, sz);
    }
    // 2 galvanized steel climbing-chain stanchion runs approaching the summit viewpoint.
    for (const [frac, off] of [[0.72, -1.65], [0.88, 1.70]]) {
      const s = L * frac, [cx, , cz] = pos(s, off), gy = ground(cx, cz);
      if (Number.isFinite(gy)) {
        const ry = trailYaw(pos, s, L);
        const a = pos(Math.max(0, s - 2.6), off), b = pos(Math.min(L, s + 2.6), off);
        const pitch = Math.atan2(ground(b[0], b[2]) - ground(a[0], a[2]), 5.2);
        addSea2SkyTilted(solids, mdl.chain_stanchions, cx, gy - 0.04, cz, 0, ry, pitch, 1, 1, 1);
      }
    }
    // 5 wind-sculpted edge pines framing far left & right cliff edges like ref-chief.jpg.
    if (firTree) {
      const pines = [
        [-21, 1, 4.6], [-25, 2, 4.0], [-17, 0, 3.1],
        [-7, -18, 5.0], [-14, -23, 3.5],
      ];
      for (const [dx, dz, h] of pines) {
        const px = eyeBase[0] + dx, pz = eyeBase[2] + dz, gy = ground(px, pz);
        if (Number.isFinite(gy)) firTree(px, gy - 0.15, pz, h, 1);
      }
    }
  } finally {
    setSeed(saved);
  }
  return { view };
}

async function upgradeWreck(ctx) {
  const { decor, U, ground, pos, L, solids, logs, T, mat, Batch, getSeed, setSeed } = ctx;
  const rawBase = typeof location !== 'undefined' && location.search.includes('base=1');
  const view = () => {
    const [px, py, pz] = pos(L * 0.48, 0);
    return { eye: [px - 10.5, py + 2.5, pz + 12.5], at: [px + 1.5, py + 1.5, pz - 1.5] };
  };
  if (rawBase) return { view };
  const mdl = await loadSea2SkyModels(T);
  const saved = getSeed();
  try {
    setSeed(16016);
    const obj = new Batch();
    // Weathering-steel Pratt truss bridge spanning the low forest draw at s = L * 0.18.
    {
      const s = L * 0.18, [bx, , bz] = pos(s, 0), gy = ground(bx, bz);
      const a = pos(Math.max(0, s - 5.6), 0), b = pos(Math.min(L, s + 5.6), 0);
      const ry = trailYaw(pos, s, L);
      const pitch = Math.atan2(ground(b[0], b[2]) - ground(a[0], a[2]), 11.2);
      if (Number.isFinite(gy)) addSea2SkyTilted(obj, mdl.cheakamus_truss, bx, gy + 0.06, bz, 0, ry, pitch, 1, 1, 1);
    }
    // Boxcar A (turquoise / amber / coral) resting tilted left of the trail at s = L * 0.42.
    {
      const s = L * 0.42, [ax, , az] = pos(s, -4.4), gy = ground(ax, az);
      const ry = trailYaw(pos, s, L) + 0.24;
      if (Number.isFinite(gy)) addSea2SkyTilted(obj, mdl.boxcar_mural_a, ax, gy - 0.34, az, 0.16, ry, -0.05, 1, 1, 1);
    }
    // Boxcar B (emerald / magenta / gold) resting tilted right of the trail at s = L * 0.64.
    {
      const s = L * 0.64, [bx, , bz] = pos(s, 4.4), gy = ground(bx, bz);
      const ry = trailYaw(pos, s, L) - 0.42;
      if (Number.isFinite(gy)) addSea2SkyTilted(obj, mdl.boxcar_mural_b, bx, gy - 0.38, bz, -0.19, ry, 0.06, 1, 1, 1);
    }
    obj.bake(decor, mat(U, 'OBJECT', true));
    // Wooden forest trail sign (s = L * 0.53, left) & mossy fallen cedar log (s = L * 0.56, right).
    {
      const s = L * 0.53, [sx, , sz] = pos(s, -2.1), gy = ground(sx, sz), ry = trailYaw(pos, s, L);
      const cs = Math.cos(ry), sn = Math.sin(ry);
      for (const d of [-0.46, 0.46]) {
        const px = sx + d * cs, pz = sz - d * sn;
        logs.rod([px, gy - 0.25, pz], [px, gy + 1.28, pz], 0.065, 0x5c412b, 0.06, 6);
      }
      logs.box(sx, gy + 1.12, sz, 1.28, 0.58, 0.09, 0x6f4e34, ry + 0.06);
      solids.box(sx, gy + 1.26, sz, 1.10, 0.11, 0.11, 0xe4dcc8, ry + 0.06);
    }
    {
      const s = L * 0.56, [lx, , lz] = pos(s, 2.7), gy = ground(lx, lz);
      logs.rod([lx - 2.6, gy + 0.12, lz - 1.4], [lx + 2.4, gy + 0.22, lz + 1.6], 0.28, 0x514732, 0.21, 7);
      logs.rod([lx - 2.2, gy + 0.28, lz - 1.1], [lx + 1.9, gy + 0.36, lz + 1.3], 0.14, 0x4b6a38, 0.10, 6);
    }
  } finally {
    setSeed(saved);
  }
  return { view };
}
