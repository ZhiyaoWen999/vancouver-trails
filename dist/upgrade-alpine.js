// In-place upgrades for Alpine & Canyon scenes: lynn (02), joffre (09), lake (10).
// Plain top-level functions (concatenated into 'trail-engine' by build.cjs; no import/export).

async function upgradeLynn(ctx) {
  const { pos, head, spanStart, spanEnd, L, ground, solids, logs, T, getSeed, setSeed, mix } = ctx;
  const alp = await loadAlpineModels(T);
  const savedSeed = getSeed();
  try {
    setSeed(72002);
    // Stamp heavy timber-and-steel portal towers aligned to walkway (+Z = -dir, +X = +off).
    for (const s of [spanStart, spanEnd]) {
      const [px, py, pz] = pos(s);
      const h = head(s, 2);
      solids.addGeometry(alp.bridge_portal, px, py, pz, -h, 1, 1, 1);
      // Tie concrete rock anchors into steep canyon rim bedrock where terrain drops away.
      for (const side of [-1, 1]) {
        const [ax, ay, az] = pos(s, side * 1.15, -4.1);
        const gy = ground(ax, az);
        if (gy < ay - 0.1) {
          solids.rod([ax, ay, az], [ax, gy - 0.6, az], 0.36, 0x6a6861, 0.42, 6, true);
        }
      }
    }
    // Under-deck transverse beams, longitudinal stringers, sway X-bracing & wire netting.
    for (let s = spanStart; s < spanEnd - 0.01; s += 1.6) {
      const q = Math.min(spanEnd, s + 1.6);
      solids.rod(pos(s, -0.96, -0.22), pos(s, 0.96, -0.22), 0.068, 0x394246, 0.068, 4);
      logs.rod(pos(s, -0.84, -0.13), pos(s, 0.84, -0.13), 0.052, 0x5c402a, 0.052, 4);
      // Diagonal sway-bracing beneath bridge planks.
      solids.rod(pos(s, -0.74, -0.23), pos(q, 0.74, -0.23), 0.020, 0x545d60, 0.020, 4);
      solids.rod(pos(s, 0.74, -0.23), pos(q, -0.74, -0.23), 0.020, 0x545d60, 0.020, 4);
      for (const side of [-1, 1]) {
        const off = side * 0.77;
        // Longitudinal steel edge stringer + bolted handrail cap clamp at each post.
        solids.rod(pos(s, side * 0.72, -0.21), pos(q, side * 0.72, -0.21), 0.050, 0x303c40, 0.050, 4);
        solids.box(...pos(s, off, 1.115), 0.11, 0.09, 0.11, 0x2f383b, head(s, 2));
        // Fine diamond wire-mesh side safety netting rails (3 diamond bays per 1.6m).
        for (let j = 0; j < 3; j++) {
          const a = mix(s, q, j / 3), b = mix(s, q, (j + 1) / 3);
          solids.rod(pos(a, off, 0.08), pos(b, off, 1.07), 0.008, 0x616a65, 0.008, 3);
          solids.rod(pos(a, off, 1.07), pos(b, off, 0.08), 0.008, 0x616a65, 0.008, 3);
        }
      }
    }
    // End transverse beam at spanEnd.
    solids.rod(pos(spanEnd, -0.96, -0.22), pos(spanEnd, 0.96, -0.22), 0.068, 0x394246, 0.068, 4);
    // Wooden canyon-rim viewing deck brackets beneath approach boardwalks.
    const approachRanges = [[1.6, spanStart - 0.8], [spanEnd + 1.6, L - 0.8]];
    for (const [a0, a1] of approachRanges) {
      for (let s = a0; s <= a1; s += 3.2) {
        logs.rod(pos(s, -1.16, -0.15), pos(s, 1.16, -0.15), 0.082, 0x563c27, 0.082, 6);
        for (const side of [-1, 1]) {
          const topP = pos(s, side * 1.10, -0.18);
          const lowP = pos(s, side * 0.86, -1.12);
          const gLow = ground(lowP[0], lowP[2]);
          const footY = Math.max(topP[1] - 1.55, Math.min(lowP[1], gLow - 0.12));
          logs.rod(topP, [lowP[0], footY, lowP[2]], 0.068, 0x61442d, 0.060, 6);
          const cap = pos(s, side * 1.14, -0.06);
          solids.box(cap[0], cap[1], cap[2], 0.10, 0.16, 0.10, 0x3a4245, head(s, 2));
        }
      }
    }
  } finally {
    setSeed(savedSeed);
  }
}

async function upgradeJoffre(ctx) {
  const { ground, solids, logs, T, getSeed, setSeed, R, TAU } = ctx;
  const alp = await loadAlpineModels(T);
  const savedSeed = getSeed();
  try {
    setSeed(73009);
    // 5 sculpted bleached-cedar driftwood photo logs along the turquoise shoreline.
    for (let i = 0; i < 5; i++) {
      const dx = 10, dz = 4 + i * 1.7;
      const mx = -12 + i * 6, my = 1212.42, mz = -115 + i * 1.55;
      const ry = Math.atan2(-dz, dx);
      const sx = Math.hypot(dx, dz) / 10.5;
      const sy = 0.92 + (i % 3) * 0.08, sz = 0.94 + (i % 2) * 0.10;
      logs.addGeometry(alp.driftwood_log, mx, my, mz, ry, sx, sy, sz);
    }
    // Split-log cedar shoreline puncheon walkway boards just behind the driftwood edge.
    for (let k = 0; k < 18; k++) {
      const x = -21 + k * 2.15;
      const z = -122.4 + Math.sin(k * 0.31) * 1.3 + k * 0.14;
      const y = Math.max(1212.46, ground(x, z) + 0.06);
      logs.box(x, y, z, 1.92, 0.10, 0.78, k % 2 ? 0x866547 : 0x7a5a3f, 0.08 + R(-0.04, 0.04));
      logs.rod([x - 0.72, y - 0.09, z - 0.30], [x - 0.72, y - 0.09, z + 0.30], 0.075, 0x523b28, 0.075, 4);
      logs.rod([x + 0.72, y - 0.09, z - 0.30], [x + 0.72, y - 0.09, z + 0.30], 0.075, 0x523b28, 0.075, 4);
    }
    // Glacial granite edge boulders seated along the lakeshore.
    for (let b = 0; b < 24; b++) {
      const bx = -24 + b * 2.0 + R(-0.7, 0.7);
      const bz = -119.8 + (b % 3) * 2.2 + R(-1.0, 1.0);
      const gy = Math.max(1212.10, ground(bx, bz));
      const bw = R(0.45, 1.18), bh = R(0.28, 0.68), bl = R(0.42, 1.05);
      solids.box(bx, gy + bh * 0.22, bz, bw, bh, bl, b % 3 ? 0x8c8d87 : 0x727470, R(0, TAU));
    }
    // Hanging-glacier serac blocks omitted at 700 m range so the natural Matier snowpack reads cleanly.
  } finally {
    setSeed(savedSeed);
  }
}

async function upgradeLake(ctx) {
  const { ground, solids, logs, beacon, T, getSeed, setSeed } = ctx;
  const alp = await loadAlpineModels(T);
  const savedSeed = getSeed();
  try {
    setSeed(81010);
    const sites = [
      [-53,  -9, 0xe88628],
      [-71, -35, 0xe3c456],
      [-47, -31, 0xb14721],
    ];
    for (const [x, z, color] of sites) {
      const y = ground(x, z) + 0.17;
      // Smooth catenary geodesic dome tent with exact per-site fabric tint.
      solids.addGeometry(alp.dome_tent, x, y, z, 0, 1, 1, 1, color);
      // Split-timber tent pad border cribbing matched to terrain corners.
      const padX = 2.15, padZ = 1.92;
      const edges = [
        [x - padX, z - padZ, x + padX, z - padZ],
        [x + padX, z - padZ, x + padX, z + padZ],
        [x + padX, z + padZ, x - padX, z + padZ],
        [x - padX, z + padZ, x - padX, z - padZ],
      ];
      for (const [ax, az, bx, bz] of edges) {
        const ya = Math.max(ground(ax, az) + 0.05, y - 0.30);
        const yb = Math.max(ground(bx, bz) + 0.05, y - 0.30);
        logs.rod([ax, ya, az], [bx, yb, bz], 0.095, 0x6b4b32, 0.095, 4);
        logs.rod([ax, ya - 0.14, az], [bx, yb - 0.14, bz], 0.088, 0x4a3423, 0.088, 4);
      }
      // Cedar log seat, expedition backpack, camp stove & brass lantern beside lantern post.
      const px = x + 2.34, pz = z + 0.96;
      solids.addGeometry(alp.camp_pack, px, ground(px, pz) - 0.02, pz, -0.58, 1, 1, 1);
      // Keep exact lantern warm glow beacon at original coordinates.
      beacon(x + 1.95, y + 0.29, z + 1.2, 0.21, 0xffdb84);
    }
  } finally {
    setSeed(savedSeed);
  }
}
