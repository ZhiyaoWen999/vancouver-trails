// Urban English Bay upgrades: Mobi dock, Beach Ave trolley corridor, evening cars,
// and staggered HDR fireworks barge. Concatenated into 'trail-engine' — no ES import/export.
async function upgradeUrbanBay(ctx) {
  if (typeof location !== 'undefined' && location.search.includes('base=1')) return;
  const { decor, U, ground, waterY, animations, T, mat, Batch, getSeed, setSeed } = ctx;
  const savedSeed = getSeed ? getSeed() : null;
  const fh = (a, b) => { const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };
  const addGlow = (g, q, r, col) => {
    const j = g.point(q, col, 0, 0); g.point(q, col, 1, 0); g.point(q, col, 1, 1); g.point(q, col, 0, 1);
    for (let k = j; k <= j + 3; k++) g.uv[2 * k + 1] += (r * 10 | 0) * 2;
    g.ix.push(j, j + 1, j + 2, j, j + 2, j + 3);
  };
  const lampMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: U,
    vertexShader: `attribute vec3 tint;varying vec3 vC;varying vec2 vQ;void main(){
      vec4 loc=modelViewMatrix*vec4(position,1.);float r=floor(uv.y*.5);
      vQ=vec2(uv.x,uv.y-2.*r)*2.-1.;loc.xy+=vQ*max(.1*r,-loc.z*.0032);vC=tint;gl_Position=projectionMatrix*loc;}`,
    fragmentShader: `varying vec3 vC;varying vec2 vQ;uniform float haze,night,lightMix;void main(){
      float rr=dot(vQ,vQ),core=exp(-rr*28.)+.58*exp(-rr*4.2);
      gl_FragColor=vec4(vC*1.9,core*(.18+.62*lightMix+.95*night)*(1.-.65*haze));}`
  });
  const cars = [], items = [], LAUNCH = 0.72, PERIOD = 3.6, fwRoot = new T.Group();
  fwRoot.userData.noBake = true;
  let barge = null;
  try {
    const objMat = mat(U, 'OBJECT', true), arch = new Batch(), poles = new Batch(), poleGlow = new Batch();
    if (typeof loadUrbanModels === 'function') {
      const um = await loadUrbanModels(T), my = ground(37.5, -46);
      if (um && um.mobi_dock && Number.isFinite(my)) arch.addGeometry(um.mobi_dock, 37.5, my, -46, -PI * 0.5, 1, 1, 1);
    }
    // Beach Ave trolley corridor (x=46.5, z=-125..24): poles every ~21m, twin wires & warm lamp pools
    const poleZ = [-125, -104, -82, -61, -40, -19, 3, 24], px = 46.5, wx = [49.15, 49.85];
    const poleY = poleZ.map(z => ground(px, z)), wireY = poleZ.map(z => ground(49.5, z));
    const poolMat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: U,
      vertexShader: `varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vU;uniform float night,lightMix,haze;void main(){
        float r2=dot(vU,vU);if(r2>1.)discard;
        float k=exp(-r2*3.4)*(.08+.52*lightMix+.95*night)*(1.-.55*haze);
        gl_FragColor=vec4(vec3(1.15,.72,.28)*k,k);}`
    });
    for (let i = 0; i < poleZ.length; i++) {
      const z = poleZ[i], y = poleY[i], wy = wireY[i];
      if (!Number.isFinite(y) || !Number.isFinite(wy)) continue;
      const armY = Math.max(y + 7.2, wy + 6.95);
      poles.box(px, y + 0.28, z, 0.48, 0.62, 0.48, 0x6f7276);
      poles.rod([px, y + 0.5, z], [px, armY + 0.68, z], 0.145, 0x353c42, 0.085, 8, true);
      poles.rod([px, armY, z], [50.6, armY, z], 0.065, 0x424a50, 0.052, 6, true);
      poles.rod([px, armY - 0.85, z], [48.8, armY, z], 0.038, 0x4a5258, 0.034, 5);
      poles.rod([px, armY + 0.48, z], [48.7, armY + 0.72, z], 0.05, 0x4f565c, 0.038, 6);
      poles.box(48.85, armY + 0.70, z, 0.58, 0.14, 0.24, 0x9aa2a8);
      addGlow(poleGlow, [48.85, armY + 0.52, z], 2.9, 0xffc86e);
      const pool = new T.Mesh(new T.CircleGeometry(6.4, 20), poolMat);
      pool.rotation.x = -PI * 0.5; pool.position.set(48.85, wy + 0.18, z); pool.renderOrder = 14; decor.add(pool);
      for (const xw of wx) poles.rod([xw, armY, z], [xw, wy + 6.72, z], 0.032, 0xd8d2c2, 0.025, 5);
      if (i > 0 && Number.isFinite(wireY[i - 1])) {
        const z0 = poleZ[i - 1], y0 = wireY[i - 1], seg = 4;
        for (const xw of wx) for (let k = 0; k < seg; k++) {
          const u0 = k / seg, u1 = (k + 1) / seg;
          const za = z0 + (z - z0) * u0, zb = z0 + (z - z0) * u1;
          const ya = y0 + (wy - y0) * u0 + 6.72 - 0.16 * 4 * u0 * (1 - u0);
          const yb = y0 + (wy - y0) * u1 + 6.72 - 0.16 * 4 * u1 * (1 - u1);
          poles.rod([xw, ya, za], [xw, yb, zb], 0.022, 0x463d34, 0.022, 5);
        }
      }
    }
    arch.bake(decor, objMat);
    poles.bake(decor, objMat);
    const pg = poleGlow.bake(decor, lampMat); if (pg) pg.renderOrder = 21;
    // 5 animated evening cars along x=49.5 (heading -Z with headlights & taillights)
    const paints = [0xbac0c6, 0x2b455e, 0x7d292d, 0x3b3f45, 0xded9cf];
    for (let i = 0; i < 5; i++) {
      const grp = new T.Group(); grp.userData.noBake = true;
      const b = new Batch(), l = new Batch(), col = paints[i];
      b.box(0, 0.62, 0, 1.76, 0.72, 4.36, col);
      b.box(0, 1.16, 0.24, 1.56, 0.50, 2.42, 0x1d313d);
      b.box(0, 1.44, 0.24, 1.58, 0.08, 2.38, col);
      for (const sx of [-0.78, 0.78]) for (const sz of [-1.32, 1.32])
        b.rod([sx - 0.13, 0.34, sz], [sx + 0.13, 0.34, sz], 0.33, 0x1c1f22, 0.33, 8, true);
      for (const sx of [-0.62, 0.62]) {
        addGlow(l, [sx, 0.66, -2.22], 1.55, 0xfff3cf);
        addGlow(l, [sx, 0.68, 2.22], 1.35, 0xff2b1c);
      }
      const bm = b.bake(grp, objMat); if (bm) bm.userData.noBake = true;
      const lm = l.bake(grp, lampMat); if (lm) { lm.userData.noBake = true; lm.renderOrder = 22; }
      decor.add(grp);
      cars.push({ grp, off: i * 26.0 + fh(i, 3) * 8.0, spd: 8.2 + i * 1.15 });
    }
    // Moored fireworks barge at (-190, waterY, 38)
    barge = new T.Group(); barge.position.set(-190, waterY, 38); barge.userData.noBake = true;
    const bg = new Batch(), bl = new Batch();
    bg.box(0, 0.7, 0, 28, 2.3, 11, 0x262f37);
    bg.box(0, 0.42, 0, 28.25, 0.46, 11.25, 0xa83829);
    bg.box(0, 1.92, 0, 27.6, 0.16, 10.6, 0x5c646b);
    for (const rx of [-7.5, 0, 7.5]) {
      bg.box(rx, 2.45, 0, 4.2, 0.9, 6.2, 0x3b4248);
      for (let k = -2; k <= 2; k++) bg.rod([rx + k * 0.7, 2.0, -1.6], [rx + k * 0.7, 3.65, -1.6], 0.19, 0x1c2228, 0.17, 6, true);
      for (let k = -2; k <= 2; k++) bg.rod([rx + k * 0.7, 2.0, 1.6], [rx + k * 0.7, 3.65, 1.6], 0.19, 0x1c2228, 0.17, 6, true);
    }
    for (const sx of [-13.2, 13.2]) for (const sz of [-4.8, 4.8]) {
      bg.rod([sx, 2.0, sz], [sx, 3.15, sz], 0.18, 0xdca030, 0.16, 6, true);
      addGlow(bl, [sx, 3.3, sz], 2.1, sx < 0 ? 0xff4028 : 0xffb838);
    }
    const bMesh = bg.bake(barge, objMat); if (bMesh) bMesh.userData.noBake = true;
    const bBeacon = bl.bake(barge, lampMat); if (bBeacon) { bBeacon.userData.noBake = true; bBeacon.renderOrder = 20; }
    decor.add(barge);
    // 3-shell HDR fireworks (Gold Willow, Magenta-Cyan Chrysanthemum, Emerald-Coral Peony)
    const PTS = 220;
    const shells = [
      { off: 0.0, ox: 0, oz: -20, y: 66, grav: 8.8, drag: 0.58, spd: 32, trail: 0.36, discR: 54, cA: [5.2, 3.35, 1.05], cB: [4.0, 1.75, 0.36], disc: [1.35, 0.90, 0.30], inner: false },
      { off: 1.2, ox: 0, oz: 2, y: 80, grav: 4.4, drag: 0.55, spd: 33, trail: 0.24, discR: 58, cA: [4.2, 0.55, 3.1], cB: [0.52, 3.45, 4.25], disc: [0.95, 0.42, 1.25], inner: true },
      { off: 2.4, ox: 0, oz: 22, y: 72, grav: 5.2, drag: 0.62, spd: 30, trail: 0.23, discR: 48, cA: [0.68, 5.1, 2.05], cB: [5.2, 1.72, 1.08], disc: [0.48, 1.35, 0.78], inner: true },
    ];
    const starVS = `attribute vec3 aCol;attribute vec2 aSeed;uniform float uAge,uLaunch,uGrav,uDrag,uTrail,uVis;
      varying vec3 vC;varying float vA;void main(){
      float b=uAge-uLaunch;if(b<0.||b>2.88||uVis<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
      float bs=max(0.,b-aSeed.y*uTrail);
      vec3 disp=position*((1.-exp(-uDrag*bs))/uDrag)+vec3(0.,-.5*uGrav*bs*bs,0.);
      vec4 mv=modelViewMatrix*vec4(disp,1.);gl_Position=projectionMatrix*mv;
      float tw=.74+.26*sin(uAge*22.+aSeed.x*62.83);
      float fade=smoothstep(2.88,.85,b)*(1.-.94*aSeed.y)*tw*uVis;
      gl_PointSize=clamp((3.1+2.1*aSeed.x)*(1.-.32*b/2.88)*720./max(12.,-mv.z),2.2,38.);
      vC=mix(aCol,aCol*vec3(1.12,.72,.46),smoothstep(.75,2.45,b));vA=fade;}`;
    const starFS = `varying vec3 vC;varying float vA;void main(){
      if(vA<=.002)discard;vec2 q=gl_PointCoord*2.-1.;float r2=dot(q,q);if(r2>1.)discard;
      float core=exp(-r2*14.)+.55*exp(-r2*3.4);gl_FragColor=vec4(vC*core*vA,core*vA);}`;
    const cometVS = `attribute vec2 aIdx;uniform float uAge,uLaunch,uH,uVis;varying float vA;void main(){
      float t=aIdx.x,lag=t*0.036,u=(uAge-lag)/uLaunch;
      if(u<0.||u>1.||uAge>uLaunch+.08||uVis<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
      float e=1.-pow(1.-u,1.65);vec3 p=vec3(sin(u*5.5)*1.1*u,e*uH,cos(u*4.1)*.6*u);
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((t<.05?4.6:2.6*(1.-t*.65))*680./max(12.,-mv.z),2.,28.);
      vA=(t<.05?1.4:(1.-t)*.82)*uVis;}`;
    const cometFS = `varying float vA;void main(){
      if(vA<=.002)discard;vec2 q=gl_PointCoord*2.-1.;float r2=dot(q,q);if(r2>1.)discard;
      float g=exp(-r2*10.)+.45*exp(-r2*2.8);gl_FragColor=vec4(vec3(3.8,2.6,1.25)*g*vA,g*vA);}`;
    const flashVS = `uniform float uAge,uLaunch,uVis;varying float vA;void main(){
      float b=uAge-uLaunch;if(b<0.||b>.45||uVis<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
      vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((22.+b*42.)*640./max(18.,-mv.z),6.,120.);vA=(1.-b/.45)*uVis;}`;
    const flashFS = `uniform vec3 uCol;varying float vA;void main(){
      if(vA<=.002)discard;vec2 q=gl_PointCoord*2.-1.;float r2=dot(q,q);if(r2>1.)discard;
      float g=exp(-r2*6.5);gl_FragColor=vec4(mix(uCol,vec3(3.5,3.2,2.8),.55)*g*vA,g*vA);}`;
    const discVS = `varying vec2 vUv;varying vec3 vWp;void main(){vUv=uv*2.-1.;vec4 wp=modelMatrix*vec4(position,1.);vWp=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
    const discFS = `uniform vec3 uCol;uniform float uTime,uGlow;varying vec2 vUv;varying vec3 vWp;void main(){
      if(uGlow<=.002)discard;float r=length(vUv);if(r>1.)discard;
      float rad=exp(-r*r*2.4);float w1=sin(vWp.z*.55+uTime*2.4+sin(vWp.x*.21)*.9);
      float w2=sin(vWp.x*.42-uTime*1.7+vWp.z*.29);
      float glints=.58+.42*smoothstep(-.25,.85,w1*.65+w2*.35);
      vec3 c=uCol*rad*glints*uGlow*1.85;gl_FragColor=vec4(c,rad*uGlow);}`;
    const ga = PI * (3 - Math.sqrt(5));
    for (let sIdx = 0; sIdx < shells.length; sIdx++) {
      const sh = shells[sIdx], baseX = -190 + sh.ox, baseZ = 38 + sh.oz, burstY = sh.y;
      const sPos = new Float32Array(PTS * 3), sCol = new Float32Array(PTS * 3), sSeed = new Float32Array(PTS * 2);
      const lPos = new Float32Array(PTS * 6), lCol = new Float32Array(PTS * 6), lSeed = new Float32Array(PTS * 4);
      for (let i = 0; i < PTS; i++) {
        const y0 = 1 - (i / (PTS - 1)) * 2, rr = Math.sqrt(Math.max(0, 1 - y0 * y0));
        const th = ga * i + fh(i, sIdx * 17) * 0.25, inner = sh.inner && i % 3 === 0;
        const vMag = sh.spd * (inner ? 0.56 : 0.88 + fh(i, sIdx * 31) * 0.24);
        const vx = Math.cos(th) * rr * vMag, vy = y0 * vMag, vz = Math.sin(th) * rr * vMag;
        const col = inner ? sh.cB : (sIdx === 0 && i % 4 === 0 ? sh.cB : sh.cA);
        const sd = fh(i, sIdx * 53 + 7);
        sPos[i * 3] = vx; sPos[i * 3 + 1] = vy; sPos[i * 3 + 2] = vz;
        sCol[i * 3] = col[0]; sCol[i * 3 + 1] = col[1]; sCol[i * 3 + 2] = col[2];
        sSeed[i * 2] = sd; sSeed[i * 2 + 1] = 0;
        for (let k = 0; k < 2; k++) {
          const o6 = i * 6 + k * 3, o4 = i * 4 + k * 2;
          lPos[o6] = vx; lPos[o6 + 1] = vy; lPos[o6 + 2] = vz;
          lCol[o6] = col[0]; lCol[o6 + 1] = col[1]; lCol[o6 + 2] = col[2];
          lSeed[o4] = sd; lSeed[o4 + 1] = k;
        }
      }
      const lineFS = `varying vec3 vC;varying float vA;void main(){if(vA<=.002)discard;gl_FragColor=vec4(vC*vA*.62,vA*.62);}`;
      const su = {
        uAge: { value: 0 }, uLaunch: { value: LAUNCH }, uGrav: { value: sh.grav },
        uDrag: { value: sh.drag }, uTrail: { value: sh.trail }, uVis: { value: 0 },
      };
      const blendAdd = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
      const sGeo = new T.BufferGeometry();
      sGeo.setAttribute('position', new T.Float32BufferAttribute(sPos, 3));
      sGeo.setAttribute('aCol', new T.Float32BufferAttribute(sCol, 3));
      sGeo.setAttribute('aSeed', new T.Float32BufferAttribute(sSeed, 2));
      const stars = new T.Points(sGeo, new T.ShaderMaterial({ ...blendAdd, uniforms: su, vertexShader: starVS, fragmentShader: starFS }));
      stars.position.set(baseX, burstY, baseZ); stars.frustumCulled = false; stars.renderOrder = 24; stars.userData.noBake = true;
      const lGeo = new T.BufferGeometry();
      lGeo.setAttribute('position', new T.Float32BufferAttribute(lPos, 3));
      lGeo.setAttribute('aCol', new T.Float32BufferAttribute(lCol, 3));
      lGeo.setAttribute('aSeed', new T.Float32BufferAttribute(lSeed, 2));
      const lines = new T.LineSegments(lGeo, new T.ShaderMaterial({ ...blendAdd, uniforms: su, vertexShader: starVS, fragmentShader: lineFS }));
      lines.position.set(baseX, burstY, baseZ); lines.frustumCulled = false; lines.renderOrder = 23; lines.userData.noBake = true;
      const cIdx = new Float32Array(28 * 2); for (let i = 0; i < 28; i++) cIdx[i * 2] = i / 27;
      const cGeo = new T.BufferGeometry();
      cGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(28 * 3), 3));
      cGeo.setAttribute('aIdx', new T.Float32BufferAttribute(cIdx, 2));
      const cu = { uAge: { value: 0 }, uLaunch: { value: LAUNCH }, uH: { value: burstY - (waterY + 2.6) }, uVis: { value: 0 } };
      const comet = new T.Points(cGeo, new T.ShaderMaterial({ ...blendAdd, uniforms: cu, vertexShader: cometVS, fragmentShader: cometFS }));
      comet.position.set(baseX, waterY + 2.6, baseZ); comet.frustumCulled = false; comet.renderOrder = 24; comet.userData.noBake = true;
      const fGeo = new T.BufferGeometry();
      fGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3));
      const fu = { uAge: { value: 0 }, uLaunch: { value: LAUNCH }, uVis: { value: 0 }, uCol: { value: new T.Color(...sh.cA.map(v => v * 0.45)) } };
      const flash = new T.Points(fGeo, new T.ShaderMaterial({ ...blendAdd, uniforms: fu, vertexShader: flashVS, fragmentShader: flashFS }));
      flash.position.set(baseX, burstY, baseZ); flash.frustumCulled = false; flash.renderOrder = 25; flash.userData.noBake = true;
      const du = { uCol: { value: new T.Color(...sh.disc) }, uTime: { value: 0 }, uGlow: { value: 0 } };
      const disc = new T.Mesh(new T.CircleGeometry(sh.discR, 36), new T.ShaderMaterial({ ...blendAdd, side: T.DoubleSide, uniforms: du, vertexShader: discVS, fragmentShader: discFS }));
      disc.rotation.x = -PI * 0.5; disc.position.set(baseX, waterY + 0.08, baseZ); disc.renderOrder = 15; disc.userData.noBake = true;
      fwRoot.add(disc, comet, lines, stars, flash);
      items.push({ sh, su, cu, fu, du });
    }
    decor.add(fwRoot);
  } finally {
    if (setSeed && savedSeed !== null) setSeed(savedSeed);
  }
  animations.push((t) => {
    for (const c of cars) {
      const z = 24 - (((t * c.spd + c.off) % 149) + 149) % 149;
      const y = ground(49.5, z), hF = ground(49.5, z - 0.8), hB = ground(49.5, z + 0.8);
      if (Number.isFinite(y)) {
        c.grp.position.set(49.5, y + 0.02, z);
        if (Number.isFinite(hF) && Number.isFinite(hB)) c.grp.rotation.x = atan2(hF - hB, 1.6);
      }
    }
    if (barge) {
      barge.position.y = waterY + 0.05 * sin(t * 1.1);
      barge.rotation.z = 0.014 * sin(t * 0.85);
    }
    const nv = U.night.value, vis = nv > 0.22;
    fwRoot.visible = vis;
    if (!vis) return;
    const uVis = clamp((nv - 0.22) / 0.33, 0, 1);
    for (const it of items) {
      const age = ((t + it.sh.off) % PERIOD + PERIOD) % PERIOD;
      const b = age - LAUNCH;
      it.su.uAge.value = age; it.su.uVis.value = uVis;
      it.cu.uAge.value = age; it.cu.uVis.value = uVis;
      it.fu.uAge.value = age; it.fu.uVis.value = uVis;
      const bGlow = b >= 0 && b < 2.88 ? Math.exp(-b * 0.56) * Math.min(1, b / 0.12) : (age < LAUNCH ? 0.22 * (age / LAUNCH) : 0);
      it.du.uTime.value = t; it.du.uGlow.value = bGlow * uVis;
    }
  });
}
