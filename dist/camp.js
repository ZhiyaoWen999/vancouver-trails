// Camping & summit gameplay for the new hiking / camping scenes: panorama (11), porteau (12), wedge (15).
// Camp stages: 0 empty pitch, 1 tent pitched, 2 campfire/stove lit, 3 food secured, 4 slept to sunrise.
function campGlow(T, color, size) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const m = new T.SpriteMaterial({ map: new T.CanvasTexture(c), color, blending: T.AdditiveBlending, transparent: true, depthWrite: false });
  const s = new T.Sprite(m); s.scale.setScalar(size); s.userData.noBake = true; return s;
}
function campGroundGlow(T, color, size) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,.85)'); r.addColorStop(.35, 'rgba(255,255,255,.38)'); r.addColorStop(.7, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const p = new T.Mesh(new T.PlaneGeometry(size, size), m);
  p.rotation.x = -Math.PI / 2; p.userData.noBake = true; return p;
}
async function upgradeCamp(ctx) {
  const { d, decor, U, ground, pos, L, solids, logs, animations, T, mat, Batch, firTree, getSeed, setSeed, R, TAU, has } = ctx;
  const rawBase = typeof location !== 'undefined' && location.search.includes('base=1');
  const alp = await loadAlpineModels(T);
  const saved = getSeed(); setSeed(has('porteau') ? 12012 : has('wedge') ? 15015 : 11011);
  try {
    if (has('panorama')) {
      if (!rawBase) {
        const pano = await loadPanoramaModels(T);
        // Summit dry-stone hiker cairn beside the viewpoint.
        const [cx, cy, cz] = pos(L, 1.85);
        solids.addGeometry(pano.summit_cairn, cx, cy - .08, cz, R(0, TAU), 1.05, 1.05, 1.05);
        // Fractured volcanic/granite outcrops along the cliff brow & trail crest (zero cubes!).
        for (let i = 0; i < 42; i++) {
          const s = R(0, L + 6), side = (i % 3 === 0 ? 1 : -1);
          const off = side * (1.8 + R(0.6, 22.0) ** 1.25), [ox, , oz] = pos(s, off);
          const gy = ground(ox, oz); if (!Number.isFinite(gy)) continue;
          const sc = R(.68, 1.55);
          solids.addGeometry(pano.ridge_outcrop, ox, gy - .32 * sc, oz, R(0, TAU), sc * R(1.05, 1.45), sc * R(.36, .62), sc * R(.95, 1.35));
        }
        // Natural half-buried angular scree clusters lining trail shoulders & rocky chutes.
        for (let i = 0; i < 115; i++) {
          const s = R(-2, L + 8), side = (R(0, 1) < .5 ? -1 : 1);
          const off = side * (1.05 + 32 * R(0, 1) ** 1.55), [tx, , tz] = pos(s, off);
          const gy = ground(tx, tz); if (!Number.isFinite(gy)) continue;
          const sc = R(.58, 1.42);
          solids.addGeometry(pano.talus_cluster, tx, gy - .14 * sc, tz, R(0, TAU), sc, sc * R(.55, .92), sc);
        }
        // Stepped volcanic crags framing the left cliff shoulder (SE/+X+Z side when facing SSW).
        const [ex, , ez] = pos(L, 3.2);
        for (const [dx, dz, sx, sy, sz] of [[7, 13, 2.3, 1.35, 2.1], [11, 20, 2.8, 1.65, 2.4], [5, 24, 2.1, 1.15, 2.0], [16, 28, 3.1, 1.85, 2.7]]) {
          const ox = ex + dx, oz = ez + dz, gy = ground(ox, oz);
          if (Number.isFinite(gy)) solids.addGeometry(pano.ridge_outcrop, ox, gy - .45 * sy, oz, R(0, TAU), sx, sy, sz);
        }
        // Wind-stunted krummholz mountain hemlocks in sheltered pockets & left cliff shoulder.
        if (firTree) for (let i = 0; i < 11; i++) {
          const [kx, , kz] = i < 4 ? [ex + 6 + i * 3.2, 0, ez + 12 + i * 4.5] : pos(R(L * .1, L * .85), (i % 2 ? 1 : -1) * R(7.5, 22));
          const gy = ground(kx, kz); if (Number.isFinite(gy) && gy < 2108) firTree(kx, gy, kz, i < 4 ? R(1.8, 3.4) : R(2.1, 4.1), 1);
        }
      }
      return { stage: () => 0, max: 0, view: () => ({ eye: pos(L, 3.2, 2.3), at: [-1150, 1390, 2950] }) };
    }
    const gy = (x, z) => ground(x, z);
    if (has('wedge')) {
      const triY = (x, z) => {
        const x0 = Math.floor(x / 30) * 30, z0 = Math.floor(z / 30) * 30, fx = (x - x0) / 30, fz = (z - z0) / 30;
        const a = gy(x0, z0), b = gy(x0 + 30, z0), c = gy(x0, z0 + 30), e = gy(x0 + 30, z0 + 30);
        return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : e + (c - e) * (1 - fx) + (b - e) * (1 - fz);
      };
      const surf = (x, z) => Math.max(gy(x, z), triY(x, z));
      // Calm flat rocky shoreline bench overlooking turquoise Wedgemount Lake (S/+Z) & south glacier wall.
      const cx = -90, cz = 210, cy = surf(cx, cz);
      const ex = cx + 6.5, ez = cz - 9.2, ey = Math.max(surf(ex, ez) + 2.4, cy + 4.3);
      const view = () => ({ eye: [ex, ey, ez], at: [cx - 1.5, cy + 1.5, cz + 46] });
      if (rawBase) return { stage: () => 0, max: 0, view };
      const campM = await loadCampModels(T);
      const pano = typeof loadPanoramaModels === 'function' ? await loadPanoramaModels(T) : null;
      const hx = cx - 5.8, hz = cz + 5.2, hy = surf(hx, hz), hRot = 2.30;
      const tx = cx + 0.9, tz = cz + 0.8, ty = surf(tx, tz);
      const sx = cx - 1.6, sz = cz + 1.8, sy = surf(sx, sz);
      const lx = cx - 3.6, lz = cz + 4.0, ly = surf(lx, lz);
      // Timber alpine tent pad & stone skirt (sunk into bench so zero gaps show).
      solids.box(tx, ty - .24, tz, 4.3, .72, 3.9, 0x625d56, 0);
      solids.box(tx, ty + .11, tz, 4.1, .10, 3.7, 0x8a7962, 0);
      for (const [a, b] of [[[-2.1, -1.9], [2.1, -1.9]], [[2.1, -1.9], [2.1, 1.9]], [[2.1, 1.9], [-2.1, 1.9]], [[-2.1, 1.9], [-2.1, -1.9]]])
        logs.rod([tx + a[0], ty + .16, tz + a[1]], [tx + b[0], ty + .16, tz + b[1]], .09, 0x664e38, .09, 5);
      // Flat granite cooking slab for alpine canister stove + pack beside tent.
      solids.box(sx, sy - .08, sz, 1.85, .36, 1.45, 0x666a70, .18);
      solids.addGeometry(alp.camp_pack, tx + 1.55, ty + .16, tz + .85, -.7, 1, 1, 1);
      // BC Parks Wedgemount A-frame warming hut + warm loft window glow sprite.
      solids.addGeometry(campM.wedge_hut, hx, hy, hz, hRot, 1, 1, 1);
      const hutGlow = campGlow(T, new T.Color(2.4, 1.55, .68), 1.9);
      hutGlow.position.set(hx + Math.sin(hRot) * 2.75, hy + 3.16, hz + Math.cos(hRot) * 2.75); decor.add(hutGlow);
      // Crevassed glacier snout seated solidly at the far south lake shoreline.
      for (const [gx, gz, rx, scx, scy, scz] of [[-48, 468, 2.9, 5.2, 4.1, 4.0], [-102, 492, 3.15, 4.8, 3.6, 3.6]])
        solids.addGeometry(campM.glacier_snout, gx, d.water - 1.6, gz, rx, scx, scy, scz);
      // Scattered angular moraine boulders around the rocky lakeshore bench.
      for (let i = 0; i < 24; i++) {
        const a = R(0, TAU), dist = R(5.4, 24), bx = cx + Math.cos(a) * dist, bz = cz + Math.sin(a) * dist;
        if (Math.hypot(bx - ex, bz - ez) < 4 || Math.hypot(bx - hx, bz - hz) < 4.5 || Math.hypot(bx - tx, bz - tz) < 3.5) continue;
        const by = surf(bx, bz), sc = R(.55, 1.45);
        if (pano?.talus_cluster) solids.addGeometry(pano.talus_cluster, bx, by - .18 * sc, bz, R(0, TAU), sc, sc * R(.55, .9), sc);
        else solids.box(bx, by - .05, bz, sc * .8, sc * .45, sc * .65, i % 2 ? 0x5c6066 : 0x70747a, R(0, TAU));
      }
      // Stage groups (all marked noBake; lanternG is sibling of tentG so it never stretches!).
      const tentG = new T.Group(), lanternG = new T.Group(), fireG = new T.Group(), bagG = new T.Group(), dawnG = new T.Group();
      for (const g of [tentG, lanternG, fireG, bagG, dawnG]) { g.visible = false; g.userData.noBake = true; decor.add(g); }
      const tb = new Batch(); tb.addGeometry(alp.dome_tent, 0, 0, 0, .55, 1, 1, 1, 0xd97b24);
      tb.bake(tentG, mat(U, 'PLACE', true)); tentG.position.set(tx - .2, ty + .17, tz - .15);
      const lantern = campGlow(T, new T.Color(2.6, 1.72, .75), 1.15); lantern.position.set(tx + 1.15, ty + .88, tz - 1.1); lanternG.add(lantern);
      const tentPool = campGroundGlow(T, new T.Color(1.25, .68, .25), 5.6); tentPool.position.set(tx + .25, ty + .19, tz - .25); lanternG.add(tentPool);
      const sb = new Batch(); sb.addGeometry(campM.alpine_stove_set, 0, 0, 0, .4, 1, 1, 1);
      sb.bake(fireG, mat(U, 'PLACE', true)); fireG.position.set(sx, sy + .11, sz);
      const sFlame = new T.Mesh(new T.ConeGeometry(.14, .32, 8), new T.MeshBasicMaterial({ color: new T.Color(2.2, 4.4, 7.2), transparent: true, opacity: .88, depthWrite: false, blending: T.AdditiveBlending }));
      sFlame.position.set(0, .51, 0); fireG.add(sFlame);
      const sGlow = campGlow(T, new T.Color(2.9, 1.75, .75), 1.85); sGlow.position.set(0, .54, 0); fireG.add(sGlow);
      const sPool = campGroundGlow(T, new T.Color(1.35, .62, .22), 6.2); sPool.position.set(0, .03, 0); fireG.add(sPool);
      const bb = new Batch(); bb.box(0, .38, 0, 1.15, .76, .72, 0x4b555f, hRot); bb.box(0, .78, 0, 1.22, .08, .78, 0x67727d, hRot);
      bb.bake(bagG, mat(U, 'PLACE', true)); bagG.position.set(lx, ly, lz);
      const alpineGlow = campGlow(T, new T.Color(2.1, .92, .48), 5.2); alpineGlow.position.set(cx - 1.8, cy + 3.2, cz + 2.8); dawnG.add(alpineGlow);
      const dawnPool = campGroundGlow(T, new T.Color(1.05, .44, .24), 10.0); dawnPool.position.set(tx, ty + .22, tz); dawnG.add(dawnPool);
      for (const g of [tentG, lanternG, fireG, bagG, dawnG]) g.traverse(o => { o.userData.noBake = true; });
      let stage = 0, since = 0;
      animations.push((t) => {
        const k = Math.max(0, Math.min(1, (t - since) / 1.1));
        if (stage === 1) tentG.scale.set(1, .05 + .95 * (1 - (1 - k) ** 3), 1);
        if (stage === 3) bagG.position.y = ly - .18 * (1 - k);
        sFlame.scale.y = .8 + .25 * Math.sin(t * 16) + .1 * Math.sin(t * 31);
        sGlow.material.opacity = .8 + .18 * Math.sin(t * 13);
        sPool.material.opacity = .76 + .16 * Math.sin(t * 11);
        hutGlow.material.opacity = .75 + .08 * Math.sin(t * 4.5);
      });
      function set(n, t = 0) {
        stage = n; since = t;
        if (n === 1) tentG.scale.set(1, .05, 1);
        if (n === 3) bagG.position.y = ly - .18;
        tentG.visible = n >= 1; lanternG.visible = n >= 1; fireG.visible = n >= 2 && n < 4; bagG.visible = n >= 3; dawnG.visible = n >= 4;
        if (n >= 1 && n !== 1) tentG.scale.set(1, 1, 1);
        if (n > 3) bagG.position.y = ly;
      }
      return { stage: () => stage, set: (n, t) => set(n, t), view, max: 4, spot: [cx, cz] };
    }
    // Porteau Cove walk-in site: pick the flattest dry spot facing WEST across Howe Sound.
    let best = null;
    for (const off of [-9, -7, 7, 9]) for (const f of [.72, .8, .88]) {
      const [x, , z] = pos(L * f, off), y = ground(x, z);
      const rough = Math.abs(ground(x + 2, z) - y) + Math.abs(ground(x, z + 2) - y);
      if (y > d.water + 1.2 && (!best || rough < best.rough)) best = { x, z, y, rough };
    }
    const { x: cx, z: cz } = best;
    const fx = cx - 4.2, fz = cz + 1.4, fy = gy(fx, fz);
    let stage = 0, since = 0;
    const view = (st) => ({ eye: [cx + 9, gy(cx, cz) + 4.4, cz + 6.5], at: [fx - 2.5, fy + (stage >= 4 ? 1.6 : .2), fz - 1.5] });
    if (rawBase) return { stage: () => 0, max: 0, view };
    const campM = await loadCampModels(T);
    const tentG = new T.Group(), lanternG = new T.Group(), fireG = new T.Group(), bagG = new T.Group(), dawnG = new T.Group();
    for (const g of [tentG, lanternG, fireG, bagG, dawnG]) { g.visible = false; g.userData.noBake = true; decor.add(g); }
    // Coastal Howe Sound timber pier extending west into open fjord + bleached beach driftwood.
    solids.addGeometry(campM.porteau_pier, -42.5, d.water + 1.6, -10.0, 0, 1.65, 1.05, 1.2);
    for (const [dx, dz, ry, sc] of [[cx - 7.8, cz + 4.8, .35, 1.05], [cx - 10.5, cz - 4.5, -.65, 1.15], [-24, 6, .2, 1.35], [-31, -2, -.4, 1.25], [-34, 15, .9, 1.18]])
      solids.addGeometry(campM.bleached_driftwood, dx, gy(dx, dz) - .06, dz, ry, sc, sc, sc);
    // Always-present pitch: gravel tent pad with timber border, picnic table, fire ring and hang pole.
    solids.box(cx, gy(cx, cz) - .02, cz, 4.4, .14, 4, 0x9a8d78, 0);
    for (const [a, b] of [[[-2.2, -2], [2.2, -2]], [[2.2, -2], [2.2, 2]], [[2.2, 2], [-2.2, 2]], [[-2.2, 2], [-2.2, -2]]])
      logs.rod([cx + a[0], gy(cx + a[0], cz + a[1]) + .06, cz + a[1]], [cx + b[0], gy(cx + b[0], cz + b[1]) + .06, cz + b[1]], .09, 0x6b4b32, .09, 5);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; solids.box(fx + Math.cos(a) * .62, fy + .08, fz + Math.sin(a) * .62, .3, .22, .24, i % 2 ? 0x6d6b66 : 0x57554f, a); }
    const tx = cx + .6, tz = cz + 4.2, ty = gy(tx, tz);
    solids.box(tx, ty + .74, tz, 1.9, .07, .8, 0x8b6a45, 0);
    for (const s of [-1, 1]) { solids.box(tx, ty + .44, tz + s * .62, 1.9, .06, .26, 0x7a5c3b, 0); solids.box(tx + s * .7, ty + .36, tz, .08, .72, 1.5, 0x5f472f, 0); }
    for (const [a, b] of [[-.9, -.8], [1.1, .7]]) logs.rod([fx + a, fy + .2, fz + b], [fx + a * 1.5, fy + .2, fz + b * 1.6], .17, 0x6e5238, .17, 7);
    const px = cx + 3.6, pz = cz - 3.2, py = gy(px, pz);
    logs.rod([px, py - .3, pz], [px, py + 4.6, pz], .11, 0x5a4330, .1, 7);
    logs.rod([px, py + 4.4, pz], [px - 1.8, py + 4.4, pz], .06, 0x5a4330, .06, 5);
    solids.addGeometry(alp.camp_pack, cx + 1.9, gy(cx + 1.9, cz + 1.2) - .02, cz + 1.2, -.6, 1, 1, 1);
    // Stage props, baked into their own toggled groups (lanternG is sibling so it never stretches).
    const tb = new Batch(); tb.addGeometry(alp.dome_tent, 0, 0, 0, .4, 1, 1, 1, 0x2f8f6a);
    tb.bake(tentG, mat(U, 'PLACE', true)); tentG.position.set(cx - .3, gy(cx, cz) + .12, cz - .2);
    const lantern = campGlow(T, new T.Color(2.6, 1.7, .8), .95); lantern.position.set(cx + 1.2, gy(cx, cz) + .9, cz + .6); lanternG.add(lantern);
    const tentPool = campGroundGlow(T, new T.Color(1.05, .56, .20), 4.8); tentPool.position.set(cx + 1.1, gy(cx, cz) + .15, cz + .5); lanternG.add(tentPool);
    const wood = new Batch();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; wood.rod([fx + Math.cos(a) * .42, fy + .05, fz + Math.sin(a) * .42], [fx, fy + .5, fz], .055, 0x4a3423, .04, 5); }
    wood.bake(fireG, mat(U, 'BARK', true));
    const flames = [];
    for (let i = 0; i < 4; i++) {
      const f = new T.Mesh(new T.ConeGeometry(.17 - i * .025, .75 - i * .1, 7), new T.MeshBasicMaterial({ color: new T.Color(6, 2.2 + i * .5, .35), transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending }));
      f.position.set(fx + R(-.1, .1), fy + .45, fz + R(-.1, .1)); fireG.add(f); flames.push(f);
    }
    const glow = campGlow(T, new T.Color(3.2, 1.4, .4), 2.5); glow.position.set(fx, fy + .72, fz); fireG.add(glow);
    const firePool = campGroundGlow(T, new T.Color(1.45, .58, .18), 11.5); firePool.position.set(fx, fy + .14, fz); fireG.add(firePool);
    const embers = campGlow(T, new T.Color(2.4, .7, .15), 1.3); embers.position.set(fx, fy + .2, fz); dawnG.add(embers);
    const emberPool = campGroundGlow(T, new T.Color(.95, .30, .08), 5.5); emberPool.position.set(fx, fy + .12, fz); dawnG.add(emberPool);
    const bb = new Batch(); bb.box(0, 0, 0, .42, .55, .38, 0xb5492c, 0); bb.rod([0, .28, 0], [0, 2.2, 0], .012, 0xd8d0b8, .012, 4);
    bb.bake(bagG, mat(U, 'PLACE', true)); bagG.position.set(px - 1.7, py + 1.6, pz);
    for (const g of [tentG, lanternG, fireG, bagG, dawnG]) g.traverse(o => { o.userData.noBake = true; });
    animations.push((t) => {
      const k = Math.max(0, Math.min(1, (t - since) / 1.1));
      if (stage === 1) tentG.scale.set(1, .05 + .95 * (1 - (1 - k) ** 3), 1);
      if (stage === 3) bagG.position.y = py + 1.6 + .9 * k;
      flames.forEach((f, i) => { f.scale.y = .75 + .35 * Math.sin(t * (9 + i * 2.3) + i) + .1 * Math.sin(t * 23 + i); f.rotation.y = t * (1 + i * .4); });
      glow.material.opacity = .78 + .2 * Math.sin(t * 11) * Math.sin(t * 7.3);
      firePool.material.opacity = .74 + .18 * Math.sin(t * 9.3) * Math.sin(t * 6.7);
    });
    function set(n, t = 0) {
      stage = n; since = t;
      if (n === 1) tentG.scale.set(1, .05, 1);
      if (n === 3) bagG.position.y = py + 1.6;
      tentG.visible = n >= 1; lanternG.visible = n >= 1; fireG.visible = n >= 2 && n < 4; bagG.visible = n >= 3; dawnG.visible = n >= 4;
      if (n >= 1 && n !== 1) tentG.scale.set(1, 1, 1);
      if (n > 3) bagG.position.y = py + 2.5;
    }
    return { stage: () => stage, set: (n, t) => set(n, t), view, max: 4, spot: [cx, cz] };
  } finally { setSeed(saved); }
}
