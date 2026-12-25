// In-place upgrades for Vancouver urban landmarks & first-person Mobi bike overlay.
// Concatenated into 'trail-engine' by build.cjs — plain top-level functions, no ES import/export.

const _urbanOff = () => typeof location !== 'undefined' && location.search.includes('base=1');

function _makeGlowPoints(T, U, positions, colors, sizes, dim = 0.08, pulse = 0.0) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('aColor', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new T.Float32BufferAttribute(sizes, 1));
  const matP = new T.ShaderMaterial({
    uniforms: { night: U.night, lightMix: U.lightMix, timeWind: U.timeWind, dim: { value: dim }, pulse: { value: pulse } },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 aColor; attribute float aSize; varying vec3 vCol; varying float vIdx;
      uniform float timeWind, pulse;
      void main() {
        vCol = aColor; vIdx = position.x * 0.13 + position.y * 0.21 + position.z * 0.09;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float w = 1.0 + pulse * sin(timeWind * 1.4 + vIdx);
        gl_PointSize = clamp(aSize * w * 320.0 / max(1.0, -mv.z), 1.5, 42.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vCol; varying float vIdx;
      uniform float night, lightMix, dim;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float glow = exp(-d * d * 4.2) * 0.85 + exp(-d * d * 16.0) * 0.55;
        float power = max(dim, max(night * 1.05, lightMix * 0.68));
        gl_FragColor = vec4(vCol * glow * power, glow * power);
      }`
  });
  const pts = new T.Points(geo, matP);
  pts.renderOrder = 36;
  pts.userData.noBake = true;
  return pts;
}

function upgradeUrbanStanley({ world, U, sea, mat, Batch, T, urbanModels, routePoint, track }) {
  if (_urbanOff() || !urbanModels) return;
  const objMat = mat(U, 'OBJECT', true);
  // 1) Canada Place cruise terminal pier at (485, sea, -145), yaw -2.2
  if (urbanModels.canada_place) {
    const cx = 485, cz = -145, yaw = -2.2;
    const cp = new T.Mesh(urbanModels.canada_place, objMat);
    cp.position.set(cx, sea, cz);
    cp.rotation.y = yaw;
    cp.userData.noBake = true;
    world.add(cp);
    // Warm night pier promenade lamps & soft sail uplight glow
    const cs = Math.cos(yaw), si = Math.sin(yaw);
    const addPt = (lx, ly, lz, r, g, b, sz) => {
      pos.push(cx + lx * cs + lz * si, sea + ly, cz - lx * si + lz * cs);
      col.push(r, g, b);
      sizes.push(sz);
    };
    const pos = [], col = [], sizes = [];
    for (let lx = -72; lx <= 72; lx += 12) {
      for (const lz of [-20.8, 20.8]) addPt(lx, 5.4, lz, 1.0, 0.78, 0.44, 14.0);
      addPt(lx, 12.6, 0, 1.0, 0.85, 0.60, 12.0);
    }
    for (const mx of [-52, -29, -6, 17, 40]) {
      const py = 43.0 - ((mx + 52) / 23) * 2.2;
      addPt(mx, py * 0.55, 0, 0.96, 0.92, 0.84, 24.0);
      addPt(mx, py + 0.6, 0, 1.0, 0.95, 0.82, 11.0);
    }
    world.add(_makeGlowPoints(T, U, pos, col, sizes, 0.0, 0.08));
  }
  // 2) Two Mobi bike-share docks along the Stanley Park seawall walk
  if (urbanModels.mobi_dock && routePoint && track) {
    for (const [s, dx] of [[3, -2.5], [15, -2.6]]) {
      const p = routePoint(track(s), dx);
      const p0 = routePoint(track(Math.max(0, s - 2)), dx);
      const p1 = routePoint(track(s + 2), dx);
      const tang = Math.atan2(p1[0] - p0[0], -(p1[2] - p0[2]));
      const dock = new T.Mesh(urbanModels.mobi_dock, objMat);
      dock.position.set(p[0], p[1], p[2]);
      dock.rotation.y = Math.PI * 0.5 - tang;
      dock.userData.noBake = true;
      world.add(dock);
    }
  }
}
async function upgradeUrbanMarket({ decor, U, waterY, solids, animations, T, mat, Batch, getSeed, setSeed }) {
  if (_urbanOff() || typeof loadUrbanModels !== 'function') return;
  const saved = getSeed ? getSeed() : 0;
  try {
    if (setSeed) setSeed(94001);
    const um = await loadUrbanModels(T);
    const objMat = mat(U, 'OBJECT', true);
    // 1) Science World geodesic dome at (265, waterY, -134) + 90 additive LED Points
    if (um.science_world) {
      const sx = 265, sz = -134, sy = waterY;
      const sw = new T.Mesh(um.science_world, objMat);
      sw.position.set(sx, sy, sz);
      sw.userData.noBake = true;
      decor.add(sw);
      const pos = [], col = [], sizes = [], N = 90, ga = Math.PI * (3 - Math.sqrt(5));
      const pal = [[0.24, 0.90, 1.0], [1.0, 0.30, 0.78], [0.28, 1.0, 0.66], [1.0, 0.82, 0.34], [0.32, 0.56, 1.0]];
      for (let i = 0; i < N; i++) {
        const yU = 1 - (i / (N - 1)) * 1.72; // covers upper ~86% down to collar
        const rXZ = Math.sqrt(Math.max(0, 1 - yU * yU)), th = ga * i;
        const py = sy + 29.2 + yU * 21.45;
        pos.push(sx + Math.cos(th) * rXZ * 21.45, py, sz + Math.sin(th) * rXZ * 21.45);
        const c = pal[i % pal.length];
        col.push(c[0], c[1], c[2]);
        sizes.push(9.5 + (i % 3) * 2.2);
      }
      decor.add(_makeGlowPoints(T, U, pos, col, sizes, 0.02, 0.28));
    }
    // 2) Elevated SkyTrain guideway (z=-146, x=152..380, y=19.5) visible across Granville Bridge arch
    const gw = new Batch(), gz = -146, gy = 19.5, gMid = 266, gLen = 228;
    gw.box(gMid, gy - 0.65, gz, gLen, 1.3, 4.6, 0xa8aeb2);
    for (const s of [-1, 1]) {
      gw.box(gMid, gy + 0.42, gz + s * 2.15, gLen, 0.84, 0.32, 0xc2c7cb);
      gw.box(gMid, gy + 0.06, gz + s * 0.72, gLen, 0.12, 0.14, 0x3b4046);
    }
    gw.box(gMid, gy + 0.05, gz, gLen, 0.10, 0.38, 0x4f555c);
    for (let px = 152; px <= 380.5; px += 28.5) {
      gw.box(px, gy - 1.55, gz, 2.2, 0.9, 5.2, 0x9aa0a6);
      const ph = gy - 2.0 - (waterY - 2.0);
      for (const s of [-1, 1]) gw.box(px, waterY - 2.0 + ph * 0.5, gz + s * 1.45, 1.3, ph, 1.2, 0x8a9096);
    }
    const gwMesh = gw.bake(decor, objMat);
    if (gwMesh) gwMesh.userData.noBake = true;
    if (um.skytrain_car) {
      const train = new T.Group();
      const lp = [], lc = [], ls = [];
      for (const ox of [-8.95, 8.95]) {
        const car = new T.Mesh(um.skytrain_car, objMat);
        car.position.x = ox;
        car.userData.noBake = true;
        train.add(car);
        for (const wx of [-6.3, -4.0, -1.75, 1.75, 4.0, 6.3]) {
          for (const sd of [-1, 1]) {
            lp.push(ox + wx, 2.22, sd * 1.44);
            lc.push(1.0, 0.88, 0.62);
            ls.push(5.2);
          }
        }
      }
      lp.push(17.7, 1.05, -0.75, 17.7, 1.05, 0.75, -17.7, 1.05, -0.75, -17.7, 1.05, 0.75);
      lc.push(1.0, 0.95, 0.78, 1.0, 0.95, 0.78, 1.0, 0.22, 0.16, 1.0, 0.22, 0.16);
      ls.push(4.6, 4.6, 4.6, 4.6);
      train.add(_makeGlowPoints(T, U, lp, lc, ls, 0.18, 0.0));
      const gap = new T.Mesh(new T.BoxGeometry(0.95, 2.1, 2.1), new T.MeshBasicMaterial({ color: 0x262b31 }));
      gap.position.y = 1.65; gap.userData.noBake = true; train.add(gap);
      train.position.set(205, gy + 0.08, gz);
      decor.add(train);
      animations.push(t => {
        const ph = (t * 0.045 + 0.22) % 2.0;
        const u = ph < 1.0 ? ph : 2.0 - ph;
        train.position.x = 160 + u * 205;
        train.rotation.y = ph < 1.0 ? 0 : Math.PI;
      });
    }
    // 3) Granville Bridge (x=141, y=33.8) trolley poles, overhead wires & 6 moving cars
    const gb = new Batch(), bx = 141, by = 33.8;
    for (let pz = -222; pz <= 210; pz += 36) {
      for (const s of [-1, 1]) {
        gb.rod([bx + s * 10.6, by - 0.2, pz], [bx + s * 10.6, by + 7.4, pz], 0.16, 0x454e52, 0.11, 5);
        gb.rod([bx + s * 10.6, by + 6.3, pz], [bx + s * 3.2, by + 6.2, pz], 0.09, 0x3b4448, 0.07, 4);
      }
    }
    for (const wx of [bx - 4.4, bx - 3.5, bx + 3.5, bx + 4.4]) {
      gb.rod([wx, by + 6.08, -222], [wx, by + 6.08, 210], 0.042, 0x23282c, 0.042, 4, false);
    }
    const gbMesh = gb.bake(decor, objMat);
    if (gbMesh) gbMesh.userData.noBake = true;
    const carCols = [0xe8eaed, 0x3a5673, 0xa83834, 0xc8ccd0, 0x2f363c, 0x5c7268];
    const cars = carCols.map((hc, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const cb = new Batch();
      cb.box(0, 0.62, 0, 1.88, 0.72, 4.35, hc);
      cb.box(0, 1.24, dir * -0.18, 1.62, 0.62, 2.3, 0x1d2b36);
      for (const lx of [-0.65, 0.65]) {
        cb.box(lx, 0.62, dir * 2.19, 0.34, 0.20, 0.08, 0xfff3c4);
        cb.box(lx, 0.62, dir * -2.19, 0.36, 0.18, 0.08, 0xff2b22);
      }
      const cm = cb.bake(decor, objMat);
      cm.userData.noBake = true;
      return { cm, dir, laneX: bx + (dir > 0 ? 3.9 : -3.9), off: Math.floor(i / 2) / 3, spd: 0.042 + (i % 3) * 0.008 };
    });
    animations.push(t => cars.forEach(c => {
      const u = ((t * c.spd + c.off) % 1 + 1) % 1;
      c.cm.position.set(c.laneX, by, c.dir > 0 ? -220 + u * 430 : 210 - u * 430);
    }));
    // 4) Mobi bike-share dock beside Granville Island seawall promenade
    if (um.mobi_dock) {
      const dock = new T.Mesh(um.mobi_dock, objMat);
      dock.position.set(-18, 4.13, -34.5);
      decor.add(dock);
    }
  } finally {
    if (setSeed) setSeed(saved);
  }
}
function createBikeOverlay(T, U, mat, urbanModels) {
  if (_urbanOff() || !urbanModels || !urbanModels.bike_handlebar) return null;
  const bikeScene = new T.Scene();
  const bikeCam = new T.PerspectiveCamera(50, 1, 0.05, 5);
  const pivot = new T.Group();
  pivot.position.set(0, -0.375, -0.66);
  pivot.scale.setScalar(0.78);
  bikeScene.add(pivot);
  const bU = { uNight: { value: 0 }, uSun: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 } };
  const bikeMat = new T.ShaderMaterial({
    uniforms: bU, side: T.DoubleSide,
    vertexShader: `attribute vec3 tint; varying vec3 vCol, vNrm, vPos;
      void main() {
        vCol = tint;
        vNrm = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `varying vec3 vCol, vNrm, vPos;
      uniform float uNight, uSun, uRain;
      void main() {
        vec3 n = normalize(vNrm);
        vec3 eye = normalize(-vPos);
        vec3 sunDir = normalize(vec3(0.45, 0.78, 0.42));
        float ndl = max(0.0, dot(n, sunDir));
        vec3 h = normalize(sunDir + eye);
        float spec = pow(max(0.0, dot(n, h)), 36.0);
        float rim = pow(1.0 - max(0.0, dot(n, eye)), 3.0);
        vec3 skyTint = mix(vec3(0.95, 0.98, 1.0), vec3(1.0, 0.74, 0.50), uSun * 0.75);
        vec3 amb = mix(vec3(0.56, 0.62, 0.68), vec3(0.20, 0.24, 0.34), uNight);
        float lightPow = mix(1.0, 0.42, uNight);
        vec3 col = vCol * (amb + skyTint * ndl * 0.68 * lightPow)
                 + skyTint * spec * (0.34 + 0.26 * uRain) * mix(1.0, 0.35, uNight)
                 + vec3(0.46, 0.64, 0.80) * rim * 0.16;
        // Backlit Mobi teal keypad glow at dusk/night
        float isTeal = step(vCol.r * 1.45, vCol.g) * step(vCol.r * 1.45, vCol.b) * step(0.45, vCol.b);
        col += vCol * isTeal * max(uNight * 0.55, uSun * 0.22);
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const mesh = new T.Mesh(urbanModels.bike_handlebar, bikeMat);
  pivot.add(mesh);
  let prevYaw = null, bank = 0;
  return {
    update(st, ratio) {
      if (ratio && bikeCam.aspect !== ratio) {
        bikeCam.aspect = ratio;
        bikeCam.updateProjectionMatrix();
      }
      const yaw = st && typeof st.yaw === 'number' ? st.yaw : 0;
      const dy = prevYaw === null ? 0 : yaw - prevYaw;
      prevYaw = yaw;
      const clamped = Math.abs(dy) < 0.35 ? Math.max(-0.14, Math.min(0.14, dy * 4.8)) : 0;
      bank += (clamped - bank) * 0.18;
      const pace = (st && st.pace) || 0;
      const t = (st && st.t) || 0;
      pivot.position.set(Math.sin(t * 3.4) * Math.abs(pace) * 0.28, -0.375 + pace * 0.72, -0.66);
      pivot.rotation.set(0.08 + pace * 0.35, bank * 0.55, -bank);
      bU.uNight.value = (st && st.night) || 0;
      bU.uSun.value = (st && st.sun) || 0;
      bU.uRain.value = st && st.weather === 2 ? 1 : 0;
      bU.uTime.value = t;
    },
    render(gl) {
      const prevAuto = gl.autoClear;
      gl.autoClear = false;
      gl.clearDepth();
      gl.render(bikeScene, bikeCam);
      gl.autoClear = prevAuto;
    }
  };
}
