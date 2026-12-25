// In-place Blender 3.6 + architectural upgrades for Overlook scenes (light, grouse, cypress).
// Concatenated into 'trail-engine' by build.cjs — plain top-level functions, no import/export.

async function upgradeLight(ctx) {
  const { decor, U, ground, solids, logs, animations, beacon, hut, hold, capsule, T, mat, Batch, getSeed, setSeed, R } = ctx;
  const ov = await loadOverlookModels(T);
  const archBatch = new Batch();
  const x = -3.6, z = 0.2, base = ground(x, z);

  // Blender 3.6 Point Atkinson hexagonal buttressed lighthouse tower (casts real shadow)
  archBatch.addGeometry(ov.lighthouse_tower, x, base, z, 0, 1, 1, 1);

  // Exact rotating beam & lantern glow at focal center y = base + 14.7
  const glow = beacon(x - 2.1, base + 14.7, z, 0.63, 0xffefa9);
  const beam = new T.Mesh(
    new T.ConeGeometry(4.8, 103, 32, 1, true),
    new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'varying float f;void main(){f=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float f;void main(){gl_FragColor=vec4(1.,.86,.48,f*f*.21);}'
    })
  );
  const pivot = new T.Group();
  beam.rotation.z = -Math.PI / 2;
  beam.position.x = -51.5;
  pivot.add(beam);
  pivot.position.set(x, base + 14.7, z);
  decor.add(pivot);
  animations.push((t, s) => {
    pivot.rotation.y = t * 0.72;
    pivot.visible = s.night > 0.02 || s.sun > 0.1;
    glow.scale.setScalar(0.76 + 0.42 * Math.cos(t * 3));
  });

  // Exact keeper cottages (PRNG untouched)
  hut(11, -12, 9, 15, 5, 0x9a332b, 0xe3dbca);
  hut(-13, -11, 6, 9, 4, 0xa83f30, 0xe3dbce);

  const savedSeed = getSeed();
  // Covered verandas & granite chimneys for both keeper cottages
  const c1y = ground(11, -12);
  hold(5.55, c1y + 0.12, -12, 2.0, 0.46, 11.2, 0x7c7468);
  hold(5.55, c1y + 0.36, -12, 2.06, 0.10, 11.3, 0x8f7a62);
  solids.quad([4.42, c1y + 2.68, -17.8], [4.42, c1y + 2.68, -6.2], [6.58, c1y + 3.56, -6.2], [6.58, c1y + 3.56, -17.8], 0x983129);
  for (let k = -2; k <= 2; k++) {
    const pz = -12 + k * 2.75, py = ground(4.72, pz);
    capsule(solids, 4.72, Math.min(py, c1y) - 0.3, pz, 0.095, c1y + 2.72 - (Math.min(py, c1y) - 0.3), 0xebe4d4, 6);
    solids.rod([4.72, c1y + 2.22, pz], [5.15, c1y + 2.86, pz], 0.048, 0xe3dcca, 0.048, 5);
  }
  solids.rod([4.72, c1y + 1.22, -17.5], [4.72, c1y + 1.22, -6.5], 0.045, 0xebe4d4, 0.045, 5);
  solids.rod([4.72, c1y + 0.78, -17.5], [4.72, c1y + 0.78, -6.5], 0.032, 0xe3dcca, 0.032, 4);
  // Granite stone chimney on north end of cottage 1
  hold(10.8, c1y + 3.9, -18.6, 1.08, 7.6, 1.02, 0x767268);
  hold(10.8, c1y + 7.75, -18.6, 1.26, 0.24, 1.20, 0x5c5850);

  const c2y = ground(-13, -11);
  hold(-13, c2y + 0.12, -5.65, 5.8, 0.44, 1.85, 0x7a7368);
  solids.quad([-16.05, c2y + 2.46, -4.62], [-9.95, c2y + 2.46, -4.62], [-9.95, c2y + 3.18, -6.52], [-16.05, c2y + 3.18, -6.52], 0xa43b2d);
  for (const px of [-15.75, -13.9, -12.1, -10.25]) {
    const py = ground(px, -4.92);
    capsule(solids, px, Math.min(py, c2y) - 0.3, -4.92, 0.088, c2y + 2.50 - (Math.min(py, c2y) - 0.3), 0xebe4d4, 6);
  }
  solids.rod([-15.75, c2y + 1.12, -4.92], [-10.25, c2y + 1.12, -4.92], 0.042, 0xebe4d4, 0.042, 5);
  hold(-13.2, c2y + 3.1, -14.8, 0.96, 6.2, 0.92, 0x767268);
  hold(-13.2, c2y + 6.25, -14.8, 1.12, 0.22, 1.08, 0x5c5850);

  // White coastal safety pipe-railings along rocky headland rim (south/west arc)
  const rPts = [];
  for (let i = 0; i <= 14; i++) {
    const a = 0.58 + (i / 14) * 2.15;
    const rx = x + Math.cos(a) * 9.8, rz = z + Math.sin(a) * 9.2;
    rPts.push([rx, ground(rx, rz), rz]);
  }
  for (let i = 0; i < rPts.length; i++) {
    const [px, py, pz] = rPts[i];
    capsule(solids, px, py - 0.32, pz, 0.055, 1.38, 0xefeae0, 6);
    capsule(solids, px, py - 0.04, pz, 0.11, 0.10, 0x746f66, 6);
    if (i > 0) {
      const [ax, ay, az] = rPts[i - 1];
      solids.rod([ax, ay + 1.02, az], [px, py + 1.02, pz], 0.038, 0xf2eee4, 0.038, 6);
      solids.rod([ax, ay + 0.56, az], [px, py + 0.56, pz], 0.028, 0xe3dfd4, 0.028, 5);
    }
  }

  // Weathered granite steps linking vestibule (+X) toward keeper cottage path
  for (let s = 0; s < 10; s++) {
    const sx = 2.1 + s * 0.58, sz = 0.15 - s * 0.42, sy = ground(sx, sz);
    hold(sx, sy + 0.02, sz, 1.32, 0.34, 0.62, s % 2 ? 0x878177 : 0x7b756b, 0.62);
  }

  archBatch.bake(decor, mat(U, 'OBJECT', true));
  setSeed(savedSeed);
}

async function upgradeGrouse(ctx) {
  const { decor, U, ground, solids, logs, animations, setMoving, hut, skyline, hold, T, mat, Batch, getSeed, setSeed, R, PI, sin, max } = ctx;
  const ov = await loadOverlookModels(T);
  const archBatch = new Batch();

  // Exact summit chalet, dual track cables, and PRNG-locked skyline
  hut(0, 2, 25, 16, 8.8, 0x4f5a54, 0x80553e, 1093.7);
  const pt = t => [-19 - 108 * t, 1106 - 60 * t + 5 * sin(PI * t) - 2 * sin(PI * t * 2), 5 + 109 * t];
  for (let i = 0; i < 40; i++) {
    for (const k of [-0.87, 0.87]) {
      const a = pt(i / 40), b = pt((i + 1) / 40);
      a[0] += k; b[0] += k;
      solids.rod(a, b, 0.095, 0x303437);
    }
  }

  // Replace the 3 solid-box pylons with Blender 3.6 tapered X-braced lattice towers
  for (const f of [0, 0.62, 1]) {
    const [x, h, z] = pt(f);
    const gy = ground(x, z);
    const sy = max(1, h - gy) / 12.0;
    archBatch.addGeometry(ov.skyride_tower, x, gy, z, 0, 1.0, sy, 1.0);
    hold(x, h - 0.12, z, 6.22, 0.34, 1.24, 0x353d3d);
  }

  // Blender 3.6 beveled Skyride gondola cabin on exact cable path (landmarks.js adds glass & lamps)
  const mv = new T.Mesh(ov.skyride_cabin, mat(U, 'OBJECT', true));
  mv.userData.noBake = true;
  mv.rotation.y = -0.785;
  decor.add(mv);
  setMoving(mv);
  animations.push((t, s) => {
    const u = s.special ? 0.02 + 0.87 * (0.5 - 0.5 * Math.cos(s.eventTime * 0.27)) : 0.22 + 0.18 * sin(0.24 * t);
    mv.position.set(...pt(u));
  });

  skyline(421, 1770, 1150, 2, 110);

  // Save PRNG seed: enrich summit chalet with heavy timber truss porch & observation deck
  const savedSeed = getSeed();
  const baseY = 1093.7, deckY = baseY + 0.52;
  hold(-15.0, deckY - 0.16, 2.0, 5.2, 0.32, 15.6, 0x6f5138);
  hold(-15.0, deckY + 0.02, 2.0, 5.26, 0.08, 15.66, 0x8a694c);
  for (const pz of [-5.2, -0.4, 4.4, 9.2]) {
    const gy = ground(-17.2, pz);
    logs.rod([-17.2, Math.min(gy, baseY - 2.0) - 0.6, pz], [-17.2, deckY + 1.18, pz], 0.14, 0x5c412d, 0.13, 6);
    logs.rod([-14.8, Math.min(ground(-14.8, pz), baseY - 2.0) - 0.6, pz], [-14.8, deckY + 4.32, pz], 0.19, 0x6b4b32, 0.17, 6);
    logs.rod([-14.8, deckY + 3.15, pz], [-12.55, deckY + 4.35, pz], 0.11, 0x5a3f2a, 0.11, 5);
    logs.rod([-14.8, deckY + 3.25, pz], [-14.8, deckY + 4.25, pz + (pz > 4 ? -1.1 : 1.1)], 0.095, 0x5a3f2a, 0.095, 5);
  }
  // Timber truss porch shed roof & glulam eaves beam along west facade
  hold(-14.8, deckY + 4.38, 2.0, 0.32, 0.42, 15.2, 0x5b3f2b);
  solids.quad([-15.95, deckY + 4.38, -5.8], [-15.95, deckY + 4.38, 9.8], [-12.45, deckY + 5.75, 9.8], [-12.45, deckY + 5.75, -5.8], 0x4b5650);
  // Observation deck timber top rail & stainless tension cables
  for (const ry of [deckY + 1.14, deckY + 0.72, deckY + 0.38]) {
    const rad = ry > deckY + 1.0 ? 0.062 : 0.022, col = ry > deckY + 1.0 ? 0x7d5d40 : 0x626b70;
    solids.rod([-17.2, ry, -5.2], [-17.2, ry, 9.2], rad, col, rad, 5);
    solids.rod([-17.2, ry, -5.2], [-12.55, ry, -5.2], rad, col, rad, 5);
    solids.rod([-17.2, ry, 9.2], [-12.55, ry, 9.2], rad, col, rad, 5);
  }

  archBatch.bake(decor, mat(U, 'OBJECT', true));
  setSeed(savedSeed);
}

async function upgradeCypress(ctx) {
  const { decor, U, ground, pos, rail, roadDistance, L, solids, hold, capsule, skyline, T, mat, Batch, getSeed, setSeed, R, pick, PI, sin } = ctx;
  const ov = await loadOverlookModels(T);
  const archBatch = new Batch();

  // Exact railing, skyline, Lions Gate bridge & foreshore loops (100% PRNG-locked)
  rail(0, L, -1, 1.68, 0.92);
  skyline(-35, 2210, 870, 3.08, 13);
  const pathPts = t => [t * 1940 - 870, 112 - 76 * sin(t * PI), 1740 + 240 * t];
  for (let j = 0; j < 68; j++) {
    const P = pathPts(j / 68), Q = pathPts((j + 1) / 68);
    solids.rod(P, Q, 6, 0x638482);
    if (j % 17 === 0) solids.rod([P[0], -2, P[2]], [P[0], P[1] + 74, P[2]], 8, 0x55786e);
  }
  for (let j = 0; j < 2; j++) {
    const span = j ? 1580 : 1010, z = j ? 2080 : 1410;
    hold(-195, -8, z, span * 2, 30, 340, 0x304942);
    for (let i = 0; i < 74; i++) {
      const x = R(-span, span), h = R(10, 48);
      hold(x, h * 0.43, z + R(-145, 145), R(25, 65), h, 40, pick([0x42503e, 0x586953, 0x394e42]));
    }
  }

  // Blender 3.6 dual-barrel observation scopes facing south over Burrard Inlet (ry = PI)
  for (let s = 10; s < L; s += 22) {
    const [x, y, z] = pos(s, -1.05);
    archBatch.addGeometry(ov.overlook_scope, x, y, z, PI, 1, 1, 1);
  }

  // Blender 3.6 beveled crossover SUVs tinted with exact PRNG-locked metallic paint colors
  for (let j = 0; j < 36; j++) {
    const x = R(-80, 120), z = R(-24, -11);
    if (roadDistance(x, z) < 9) continue;
    const col = pick([0x3e5e72, 0xb5b8a7, 0x8b4036, 0x293438]);
    archBatch.addGeometry(ov.overlook_car, x, ground(x, z), z, j % 3 === 0 ? PI : 0, 1, 1, 1, col);
  }

  // Save PRNG seed: cedar overlook knee-braces, stone retaining coping & distant freighters
  const savedSeed = getSeed();
  for (let s = 2; s < L - 1; s += 4.8) {
    const topP = pos(s, -1.66, -0.08), inP = pos(s, -0.65, -0.18);
    const botY = ground(topP[0], topP[2]) - 0.85;
    solids.rod([topP[0], botY, topP[2]], [topP[0], topP[1], topP[2]], 0.14, 0x62452f, 0.12, 6);
    solids.rod([inP[0], botY + 0.55, inP[2]], [topP[0], topP[1] - 0.14, topP[2]], 0.105, 0x765339, 0.095, 5);
  }
  for (let s = 0; s < L - 2.4; s += 2.4) {
    const a = pos(s, -1.80, -0.12), b = pos(Math.min(L, s + 2.4), -1.80, -0.12);
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5, mz = (a[2] + b[2]) * 0.5;
    const ang = -Math.atan2(b[0] - a[0], b[2] - a[2]);
    const seg = Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.12;
    hold(mx, my - 0.38, mz, 0.52, 0.92, seg, 0x6f6c64, ang);
    hold(mx, my + 0.10, mz, 0.64, 0.16, seg + 0.06, 0x918c81, ang);
  }
  // Subtle distant Burrard Inlet freighter silhouettes (bulk carriers anchored in English Bay)
  const ships = [[-540, 920, 158, 0.16], [180, 860, 178, -0.10], [640, 980, 146, 0.08]];
  for (const [sx, sz, sl, ry] of ships) {
    const c = Math.cos(ry), sn = Math.sin(ry);
    const shipPt = (lx, ly, lz) => [sx + lx * c + lz * sn, ly, sz - lx * sn + lz * c];
    hold(...shipPt(0, 6.0, 0), sl, 12, 24, 0x2c363b, -ry);
    hold(...shipPt(0, 2.2, 0), sl * 0.96, 4.4, 24.4, 0x7b3b30, -ry);
    hold(...shipPt(-sl * 0.34, 19, 0), 22, 16, 18, 0xd9d4c6, -ry);
    hold(...shipPt(-sl * 0.36, 29, 0), 10, 8, 8, 0x455861, -ry);
    for (let h = -1; h <= 2; h++) {
      hold(...shipPt(h * sl * 0.14 + 14, 14, 0), 18, 4.8, 17, h % 2 ? 0x5c6d73 : 0x8b4d3e, -ry);
    }
  }

  archBatch.bake(decor, mat(U, 'OBJECT', true));
  setSeed(savedSeed);
}
