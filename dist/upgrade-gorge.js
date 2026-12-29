// In-place Blender 3.6 + animated waterfall upgrade for Scene 13 (brandywine).
// Plain top-level functions (concatenated into 'trail-engine' by build.cjs; no import/export).

function createWaterfall(T, U, animations, opts) {
  const { x, topY, poolY, z, width: w = 14, facingAngle = 0 } = opts;
  const h = topY - poolY, group = new T.Group(), uniforms = {};
  group.position.set(x, poolY, z);
  group.rotation.y = facingAngle;
  for (const k of ['phase', 'lightMix', 'night', 'haze'])
    uniforms[k] = U[k]?.value !== undefined ? U[k] : { value: U[k] ?? 0 };
  const vertexShader = `
    varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const common = `
    varying vec2 v;
    uniform float phase,lightMix,night,haze;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float fbm(vec2 p){return .56*noise(p)+.28*noise(p*2.13)+.16*noise(p*4.37);}
    vec3 water(){
      vec3 day=mix(vec3(.85,.96,1.),vec3(1.,.74,.58),clamp(lightMix,0.,1.));
      return mix(day,vec3(.48,.65,.87),night);
    }`;
  function mesh(geo, frag, order) {
    const mat = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader: common + frag,
      transparent: true, depthWrite: false, side: T.DoubleSide });
    const m = new T.Mesh(geo, mat);
    m.renderOrder = order;
    group.add(m);
    return m;
  }
  for (let i = 0; i < 2; i++) {
    const geo = new T.PlaneGeometry(w * (1 + i * .16), h, 24, 36);
    const { position: p, uv } = geo.attributes;
    for (let j = 0; j < p.count; j++) {
      const fy = uv.getY(j);
      const flare = 1 + .36 * (1 - fy) ** 1.3;
      p.setX(j, p.getX(j) * flare);
      p.setZ(j, 6.2 * Math.pow(1 - fy, .56) + i * 1.15);
    }
    p.needsUpdate = true;
    const curtain = mesh(geo, `
      void main(){
        float t=phase*${i ? '.24' : '.42'},y=v.y;
        vec2 p=vec2(v.x*19.,y*5.2+t);
        p.x+=.65*fbm(p*.7+vec2(0.,t*.3));
        float n=fbm(p),f=fbm(p*vec2(3.8,1.7)+vec2(0.,t));
        float foam=smoothstep(.38,.78,.55*n+.45*f);
        float lip=smoothstep(.915,1.,y),edge=smoothstep(0.,.115,min(v.x,1.-v.x));
        float bottom=smoothstep(0.,.14,y);
        vec3 col=water()*mix(vec3(.66,.88,.97),vec3(1.16),foam+.18*lip);
        float a=edge*(.75+.25*bottom)*${i ? '.34*smoothstep(.24,.76,n)*(.45+f)' : '(.58+.26*n+.16*foam+.15*lip)'};
        gl_FragColor=vec4(col+lip*.12,clamp(a,0.,1.));
      }`, i + 1);
    curtain.position.y = h / 2;
  }
  const pool = mesh(new T.CircleGeometry(w * 1.35, 80), `
    void main(){
      vec2 p=v*2.-1.;float r=length(p),t=phase;
      float n=fbm(p*6.5+vec2(t*.48,-t*.34));
      float churn=fbm(p*17.+n*3.-t*.75);
      float wave=pow(.5+.5*cos(r*40.-t*3.8+n*5.),4.);
      float core=1.-smoothstep(.08,.56,r);
      float foam=mix(churn,wave,.62*r)+core*.55;
      vec3 teal=mix(vec3(.18,.39,.44),vec3(.24,.30,.36),clamp(lightMix,0.,1.));
      vec3 col=mix(teal,water()*(.86+.34*foam+.14*n),clamp(.32+foam*.72,0.,1.));
      float a=(1.-smoothstep(.66,1.,r))*(.72+.28*clamp(foam,0.,1.));
      gl_FragColor=vec4(col,clamp(a,0.,1.));
    }`, 0);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, .32, 6.4);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c2 = canvas.getContext('2d'), grad = c2.createRadialGradient(64, 64, 0, 64, 64, 64);
  ['1', '.62', '.22', '0'].forEach((a, i) => grad.addColorStop(i / 3, `rgba(255,255,255,${a})`));
  c2.fillStyle = grad; c2.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(canvas);
  const mist = Array.from({ length: 18 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    s.renderOrder = 3; group.add(s); return s;
  });
  const arc = mesh(new T.RingGeometry(.84, 1, 80, 4, .08, Math.PI - .16), `
    void main(){
      float f=(length(v*2.-1.)-.84)/.16;
      vec3 c=.55+.45*cos(6.283*(.72*(1.-f)-vec3(0.,.33,.67)));
      gl_FragColor=vec4(c,.22*pow(max(0.,sin(3.14159*f)),2.)*(1.-night)*(1.-haze));
    }`, 4);
  arc.scale.set(w * .78, w * .56, 1); arc.position.set(0, .9, 11.2);
  function update() {
    for (const k in uniforms) if (typeof U[k] === 'number') uniforms[k].value = U[k];
    const t = uniforms.phase.value, nt = uniforms.night.value, lm = uniforms.lightMix.value;
    mist.forEach((s, i) => {
      const q = (t * (.035 + .004 * (i % 5)) + i / 18) % 1, a = i * 2.4 + t * .27;
      s.position.set(Math.sin(a) * w * (.28 + .28 * q), 28 * q, 7.6 + Math.cos(a) * 3.8 + q * 4.5);
      s.scale.setScalar((7 + i % 6) * (1 + q * .9));
      s.material.opacity = .22 * Math.sin(Math.PI * q) ** 2 * (.76 + .24 * Math.sin(a * 2));
      s.material.color.setRGB(.90 + .08 * lm, .96 - .16 * lm, 1. - .28 * lm).multiplyScalar(1 - .45 * nt);
    });
  }
  group.traverse(o => { o.userData.noBake = true; });
  update(); animations.push(update);
  return group;
}

async function upgradeBrandywine(ctx) {
  const { decor, U, ground, pos, L, waterY, stone, lakeWater, animations, T, mat, Batch, getSeed, setSeed, R, TAU, firTree } = ctx;
  const rawBase = typeof location !== 'undefined' && location.search.includes('base=1');
  const [lx, ly, lz] = pos(L, 0);
  const view = () => ({ eye: [lx, ly + 2.1, lz + 1.7], at: [12, 449, 100] });
  if (rawBase) return { view };

  const gorge = await loadGorgeModels(T);
  const saved = getSeed();
  setSeed(13013);
  try {
    // 1) Carve the smeared coarse SRTM slope inside the horseshoe amphitheatre down to waterY - 0.8
    const sStep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const jh = (i, k) => {
      let h = Math.imul((i + 11) ^ Math.imul(k + 5, 374761393), 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
    };
    const cx = 6, cz = 72, rad = 48;
    const bowlK = (vx, vz) => {
      if (vz < 2.2 || vz > 136 || vx < -58 || vx > 68) return 0;
      const north = sStep(3.0, 15.5, vz);
      const bowl = 1 - sStep(45.5, 55.5, Math.hypot(vx - cx, vz - cz));
      const throat = vz < cz ? (1 - sStep(40, 52, Math.abs(vx - cx))) * sStep(3.0, 13.0, vz) : 0;
      return Math.max(bowl, throat) * north;
    };
    const carvedY = (vx, vz) => {
      const vy = ground(vx, vz), k = bowlK(vx, vz);
      if (k <= 0.001) return vy;
      const targetY = waterY - 0.9 + (1 - Math.max(0, 1 - Math.hypot(vx + 26, vz - 95) / 28)) * 0.4;
      return vy + (targetY - vy) * k;
    };
    const terrain = decor.parent?.children.find(m => m.isMesh && m.material?.defines?.EARTH && m.geometry?.attributes?.position?.count > 1000);
    if (terrain) {
      const pA = terrain.geometry.attributes.position, tA = terrain.geometry.attributes.tint;
      for (let i = 0; i < pA.count; i++) {
        const vx = pA.getX(i), vy = pA.getY(i), vz = pA.getZ(i);
        const k = bowlK(vx, vz);
        if (k > 0.001) {
          const targetY = waterY - 0.9 + (1 - Math.max(0, 1 - Math.hypot(vx + 26, vz - 95) / 28)) * 0.4;
          pA.setY(i, vy + (targetY - vy) * k);
          if (tA && k > 0.18) {
            const d = Math.min(1, (k - 0.18) / 0.55);
            tA.setXYZ(i, tA.getX(i) * (1 - d) + 0.15 * d, tA.getY(i) * (1 - d) + 0.16 * d, tA.getZ(i) * (1 - d) + 0.17 * d);
          }
        }
      }
      pA.needsUpdate = true;
      if (tA) tA.needsUpdate = true;
      terrain.geometry.computeVertexNormals();
    }
    if (stone?.vertices) {
      for (let i = 0; i < stone.vertices.length; i += 3) {
        const vx = stone.vertices[i], vz = stone.vertices[i + 2], k = bowlK(vx, vz);
        if (k > 0.02) stone.vertices[i + 1] += carvedY(vx, vz) - ground(vx, vz);
      }
    }
    if (lakeWater) {
      lakeWater.position.set(cx, waterY, cz);
      lakeWater.scale.set(0.04, 0.04, 1);
    }

    // Tone saturated purple/cyan basalt column stripes toward natural dark wet slate & moss
    const cAttr = gorge.basalt_cliff_seg?.attributes?.tint, pAttr = gorge.basalt_cliff_seg?.attributes?.position;
    if (cAttr && pAttr && !gorge.basalt_cliff_seg.userData?.toned) {
      for (let i = 0; i < cAttr.count; i++) {
        const r = cAttr.getX(i), g = cAttr.getY(i), b = cAttr.getZ(i), y = pAttr.getY(i);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const mixK = g > r && g > b && y < 60 ? 0.42 : y > 58 ? 0.52 : 0.80;
        const cap = y > 58 ? 0.78 : 1.0;
        cAttr.setXYZ(i, (r + (lum * 0.96 - r) * mixK) * cap, (g + (lum * 0.99 - g) * mixK) * cap, (b + (lum * 1.03 - b) * mixK) * cap);
      }
      cAttr.needsUpdate = true;
      gorge.basalt_cliff_seg.userData.toned = true;
    }

    // 2) Cantilevered BC Parks cedar & galvanized-steel lookout deck facing South (+Z)
    const deckBatch = new Batch();
    deckBatch.addGeometry(gorge.gorge_lookout, lx, ly, lz, 0, 1, 1, 1);
    deckBatch.bake(decor, mat(U, 'OBJECT', true));

    // 3) 11-segment basalt amphitheatre (deterministic jitter) + recessed waterfall overhang + smooth scree
    const rockBatch = new Batch();
    for (let i = 0; i < 11; i++) {
      const deg = -36 + i * 24, a = deg * Math.PI / 180;
      const isNotch = deg >= 128 && deg <= 148;
      const rJit = isNotch ? 1.2 + (jh(i, 1) * 0.5 + 0.5) * 2.3 : jh(i, 1) * 3.5;
      const rr = rad + rJit, px = cx + rr * Math.cos(a), pz = cz + rr * Math.sin(a);
      const sy = isNotch ? 1.26 + (jh(i, 2) * 0.5 + 0.5) * 0.04 : 1.26 + (jh(i, 2) * 0.5 + 0.5) * 0.24;
      const sx = 1.30 + (jh(i, 3) * 0.5 + 0.5) * 0.14, sz = 0.96 + (jh(i, 5) * 0.5 + 0.5) * 0.20;
      rockBatch.addGeometry(gorge.basalt_cliff_seg, px, waterY - 1.6, pz, -a - Math.PI / 2 + jh(i, 4) * 0.14, sx, sy, sz);
    }
    // Sweeping dark volcanic scree apron with smooth per-vertex interpolated basalt colors
    const sNX = 8, sNZ = 6, scree = [], sCol = [], sNrm = [], sIdx = [];
    for (let j = 0; j <= sNZ; j++) {
      const row = [], cRow = [], nRow = [], v = j / sNZ;
      for (let i = 0; i <= sNX; i++) {
        const u = i / sNX, sx = -20 + u * 66, sz = 54 + v * 58;
        const rise = Math.max(0, (sx + 10) / 56) ** 1.15 * 44 * (0.35 + 0.65 * v);
        const bank = Math.max(0, (sz - 92) / 24) * 14 * (1 - Math.max(0, -sx - 18) / 14);
        row.push([sx, waterY - 0.5 + rise + bank + jh(i * 13 + j, 6) * 0.9 * (u > 0 && u < 1 ? 1 : 0.2), sz]);
        const wet = sStep(0, 24, rise + bank);
        const lum = 0.088 + wet * 0.092 + jh(i * 7 + j, 9) * 0.018;
        cRow.push([lum * 0.96, lum * 0.99, lum * 1.04]);
        nRow.push([0, 0, 0]);
      }
      scree.push(row); sCol.push(cRow); sNrm.push(nRow);
    }
    const addN = (j0, i0, j1, i1, j2, i2) => {
      const n = rockBatch.faceN(scree[j0][i0], scree[j1][i1], scree[j2][i2]);
      for (const [jj, ii] of [[j0, i0], [j1, i1], [j2, i2]]) {
        sNrm[jj][ii][0] += n[0]; sNrm[jj][ii][1] += n[1]; sNrm[jj][ii][2] += n[2];
      }
    };
    for (let j = 0; j < sNZ; j++) for (let i = 0; i < sNX; i++) {
      addN(j, i, j + 1, i + 1, j, i + 1);
      addN(j, i, j + 1, i, j + 1, i + 1);
    }
    for (let j = 0; j <= sNZ; j++) {
      const idxRow = [];
      for (let i = 0; i <= sNX; i++) {
        const n = sNrm[j][i], l = Math.hypot(n[0], n[1], n[2]) || 1;
        idxRow.push(rockBatch.point(scree[j][i], sCol[j][i], i / sNX, j / sNZ, [n[0] / l, n[1] / l, n[2] / l]));
      }
      sIdx.push(idxRow);
    }
    for (let j = 0; j < sNZ; j++) for (let i = 0; i < sNX; i++)
      rockBatch.ix.push(sIdx[j][i], sIdx[j + 1][i + 1], sIdx[j][i + 1], sIdx[j][i], sIdx[j + 1][i], sIdx[j + 1][i + 1]);
    // Dark recessed basalt overhang & lip sill tucked behind waterfall crest (-29.5, 99.7)
    const wfX = -29.5, wfZ = 99.7, wfTop = 469.5, wfAng = 2.60;
    const fx = Math.sin(wfAng), fz = Math.cos(wfAng), rx = Math.cos(wfAng), rz = -Math.sin(wfAng);
    const wfPt = (r, y, b) => [wfX + r * rx - b * fx, y, wfZ + r * rz - b * fz];
    const oNX = 10, oNY = 8, oPts = [], oIdx = [];
    for (let j = 0; j <= oNY; j++) {
      const pRow = [], iRow = [], v = j / oNY;
      for (let i = 0; i <= oNX; i++) {
        const u = i / oNX, s = u * 2 - 1, right = s * 9.2;
        const recess = 9.4 - 3.6 * Math.abs(s) ** 1.6 + 1.4 * Math.sin(v * Math.PI);
        const lip = sStep(0.80, 0.99, v);
        const back = recess * (1 - lip) + (0.85 + 0.85 * s * s) * lip + jh(i * 11 + j, 7) * 0.42;
        const pt = wfPt(right, waterY - 2.0 + v * (wfTop - 0.65 - (waterY - 2.0)), back);
        pRow.push(pt);
        const shadow = 0.045 + 0.048 * Math.abs(s) ** 1.4 + 0.036 * lip + jh(i * 5 + j, 8) * 0.008;
        iRow.push(rockBatch.point(pt, [shadow * 0.94, shadow * 0.98, shadow * 1.06], u, v, [fx, -0.25 * (1 - lip), fz]));
      }
      oPts.push(pRow); oIdx.push(iRow);
    }
    for (let j = 0; j < oNY; j++) for (let i = 0; i < oNX; i++)
      rockBatch.ix.push(oIdx[j][i], oIdx[j][i + 1], oIdx[j + 1][i + 1], oIdx[j][i], oIdx[j + 1][i + 1], oIdx[j + 1][i]);
    const sillRow = [];
    for (let i = 0; i <= oNX; i++) {
      const u = i / oNX, s = u * 2 - 1;
      sillRow.push(rockBatch.point(wfPt(s * 9.2, wfTop - 1.1, 10.6), [0.10, 0.11, 0.12], u, 1, [0, 1, 0]));
    }
    for (let i = 0; i < oNX; i++)
      rockBatch.ix.push(oIdx[oNY][i], oIdx[oNY][i + 1], sillRow[i + 1], oIdx[oNY][i], sillRow[i + 1], sillRow[i]);
    // Forested plateau rim collar hiding distant lower valley behind canyon crest
    const pRings = [50.2, 57.5, 95, 175], pSegs = 32, pRows = [];
    for (let r = 0; r < pRings.length; r++) {
      const row = [], rr = pRings[r];
      for (let i = 0; i <= pSegs; i++) {
        const deg = -48 + (i / pSegs) * 266, a = deg * Math.PI / 180;
        const notch = deg >= 127 && deg <= 147 ? (r === 0 ? 0 : -5.5) : 0;
        const baseH = r === 0 ? 464.0 : r === 1 ? 480.5 : r === 2 ? 483.5 : 482.0;
        const py = baseH + notch + jh(i * 7 + r, 11) * 1.1;
        const col = notch < 0 && r <= 1 ? [0.10, 0.14, 0.14] : r === 0 ? [0.14, 0.19, 0.11] : [0.09, 0.16, 0.09];
        row.push(rockBatch.point([cx + rr * Math.cos(a), py, cz + rr * Math.sin(a)], col, i / pSegs, r / 3, [0, 1, 0]));
      }
      pRows.push(row);
    }
    for (let r = 0; r < pRings.length - 1; r++) for (let i = 0; i < pSegs; i++)
      rockBatch.ix.push(pRows[r][i], pRows[r + 1][i], pRows[r + 1][i + 1], pRows[r][i], pRows[r + 1][i + 1], pRows[r][i + 1]);
    // 18 wet angular basalt boulders scattered around the plunge pool rim
    for (let i = 0; i < 18; i++) {
      const ang = R(-0.6, Math.PI * 1.45), dist = R(10.5, 27.5);
      const bx = -26.5 + Math.cos(ang) * dist, bz = 94.5 + Math.sin(ang) * dist;
      const sc = R(1.15, 2.85), lift = bx > -8 ? Math.max(0, (bx + 10) / 56) ** 1.15 * 22 : 0;
      rockBatch.addGeometry(gorge.wet_gorge_boulders, bx, waterY - 0.15 + lift * 0.4, bz, R(0, TAU), sc, sc * R(0.75, 1.2), sc);
    }
    // Foreground rim boulders seated strictly on uncarved plateau rim (never overhanging carved bowl)
    for (const [dx, dz, sc, ry] of [[5.8, 2.2, 0.82, 0.4], [7.8, 2.7, 0.98, 2.1],
      [-5.8, 2.3, 0.90, 1.2], [-7.9, 2.8, 1.05, 3.6]]) {
      const bx = lx + dx, bz = lz + dz;
      if (bowlK(bx, bz) > 0.05) continue;
      rockBatch.addGeometry(gorge.wet_gorge_boulders, bx, ground(bx, bz) - 0.42 * sc, bz, ry, sc, sc * 0.88, sc);
    }
    for(let j=0;j<rockBatch.vertices.length;j+=3){
     let x=rockBatch.vertices[j],y=rockBatch.vertices[j+1],z=rockBatch.vertices[j+2];
     const drift=(noise(x*.16,z*.16)-.5)*4.9+(noise(x*.7,z*.7)-.5)*1.6;
     rockBatch.vertices[j+1]+=drift;
     rockBatch.vertices[j]+=(noise(z*.135,y*.09)-.5)*1.16;
     rockBatch.vertices[j+2]+=(noise(x*.12,y*.078)-.5)*1.3;
    }
    rockBatch.bake(decor, mat(U, 'PLACE', true));

    // 4) Animated 78m waterfall plunging down the RIGHT side of the horseshoe wall into the pool
    decor.add(createWaterfall(T, U, animations, { x: wfX, topY: wfTop, poolY: waterY, z: wfZ, width: 15.5, facingAngle: wfAng }));

    // 5) Dense PNW conifer rim crowning plateau + 5 framing conifers/shrubs at lookout edges
    if (firTree) {
      for (let i = 0; i < 56; i++) {
        const deg = -42 + (i / 55) * 252 + R(-3, 3), a = deg * Math.PI / 180;
        const rr = R(51.5, 68.5), tx = cx + rr * Math.cos(a), tz = cz + rr * Math.sin(a);
        const ty = Math.max(476.0, ground(tx, tz) - 0.5);
        firTree(tx, Math.min(481.5, ty), tz, R(16.5, 29.0), i % 3 === 0);
      }
      for (const [dx, dz, h] of [[6.4, 6.2, 4.4], [9.0, 6.8, 10.5], [10.9, 7.2, 14.5], [-7.2, 6.9, 14.5], [-10.4, 7.3, 19.5]]) {
        const tx = lx + dx, tz = lz + dz;
        firTree(tx, carvedY(tx, tz) - 0.45, tz, h, true);
      }
      for (let i = 0; i < 18; i++) {
        const deg = 116 + (i / 17) * 48 + R(-1.5, 1.5), a = deg * Math.PI / 180;
        const rr = R(60, 105), tx = cx + rr * Math.cos(a), tz = cz + rr * Math.sin(a);
        firTree(tx, 476.5 + R(-1.2, 2.5), tz, R(19, 31), false);
      }
    }
    return { view };
  } finally {
    setSeed(saved);
  }
}
