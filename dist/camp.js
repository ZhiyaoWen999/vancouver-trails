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
        // Summit rocks and moraine use the common scan batch in range.js.
        const [ex, , ez] = pos(L, 3.2);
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
      const surf = (x, z) => gy(x,z);
      // Calm flat rocky shoreline bench overlooking turquoise Wedgemount Lake (S/+Z) & south glacier wall.
      const cx = -44, cz = 205, cy = surf(cx, cz);
      const ex = cx + 5, ez = cz - 8.5, ey = Math.max(surf(ex, ez) + 2.4, cy + 4.3);
      const view = () => ({ eye: [ex, ey, ez], at: [cx - 4.7, cy + .55, cz + 18] });
      if (rawBase) return { stage: () => 0, max: 0, view };
      const campM = await loadCampModels(T);
      const hx = cx - 5.8, hz = cz + 5.2, hy = surf(hx, hz), hRot = 2.30;
      const tx = cx + 0.9, tz = cz + 0.8, ty = surf(tx, tz);
      const sx = cx - 1.6, sz = cz + 1.8, sy = surf(sx, sz);
      const lx = cx - 3.6, lz = cz + 4.0, ly = surf(lx, lz);
      // The hut and the pad are separate from the four interactive camp stages.
      const windowAt=buildWedgemountShelter({decor,U,hx,hy,hz,hRot,tx,ty,tz});
      solids.box(sx, sy - .08, sz, 1.85, .36, 1.45, 0x666a70, .18);
      solids.addGeometry(alp.camp_pack, tx + 1.55, ty + .16, tz + .85, -.7, 1, 1, 1);
      const hutGlow = campGlow(T, new T.Color(2.4, 1.55, .68), 1.77);
      hutGlow.position.set(...windowAt);decor.add(hutGlow);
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
      const alpineGlow = campGlow(T, new T.Color(.54, .29, .12), 2.1); alpineGlow.position.set(cx - 1.8, cy + 3.2, cz + 2.8); dawnG.add(alpineGlow);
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
        hutGlow.material.opacity = (.39 + .04 * Math.sin(t * 4.5)) * U.night.value;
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
    const landing=porteauLanding(ctx);
    for (const [dx, dz, ry, sc] of [[cx - 10.5, cz - 4.5, -.65, 1.15], [-24, 6, .2, 1.35], [-31, -2, -.4, 1.25], [-34, 15, .9, 1.18]])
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
    return { stage: () => stage, set: (n, t) => set(n, t), view, max: 4, spot: [cx, cz],landing };
  } finally { setSeed(saved); }
}

// Pointed-arch shelter and timber tent platform. Profile based on the
// Wedgemount Lake trail photographs, with an illustrative entrance.
function buildWedgemountShelter({decor,U,hx,hy,hz,hRot,tx,ty,tz}){
 const wood=new Batch(),metal=new Batch(),dark=new Batch();
 const P=(x,y,z)=>[hx+cos(hRot)*x+sin(hRot)*z,hy+y,hz+cos(hRot)*z-sin(hRot)*x];
 const B=(m,x,y,z,w,h,d,c)=>m.box(...P(x,y,z),w,h,d,c,-hRot);
 const pitch=.18;
 for(let j=0;j<21;j++){
   const z=tz+(j-10)*pitch,w=4.09+R(-.023,.034);
   const col=shade(0x997c5a,R(.82,1.16));
   wood.box(tx,ty+.115,z,w,.092,pitch-.007,col);
   for(let k of [-1,1])for(let i of [-1,1]){
      const x=tx+1.923*k;
      metal.rod([x,ty+.158,z+i*.043],[x,ty+.164,z+i*.043],.01,0x52493f,.009,4)
   }
 }
 for(let k of [-1,1]){
   wood.box(tx+2.061*k,ty-.011,tz,.113,.402,3.97,0x725038);
   wood.box(tx,ty-.02,tz+1.92*k,4.16,.382,.123,0x5b4736);
   for(let i of [-1,1]){
     const x=tx+k*1.967,z=tz+i*1.80;
     metal.box(x,ty+.166,z,.137,.008,.081,0x99958a);
     for(let j=0;j<9;j++){
       const peg=n=>[x+.037*cos(n*PI/9),ty+.169+.043*sin(n*PI/9),z];
       metal.rod(peg(j),peg(j+1),.007,0x9f9889,.007,4)
     }
   }
 }
 dark.box(tx,ty-.39,tz,4.06,.79,3.78,0x423328);
 B(dark,0,-.62,0,4.48,1.78,4.93,0x635853);
 // Two arched skins. Slight changes in colour across folded panels,
 // continuous slab below, ridge cap, overhang and metal flashing.
 const curve=(s,t,z,r=0)=>P(s*(2.395*(1-pow(1-t,1.84))+r),4.85-t*4.78+r*.66,z);
 for(const s of [-1,1]){
   for(let j=0;j<24;j++){
     const u=j/24,t=(j+1)/24;
     for(let i=0;i<9;i++){
       let z=-2.76+i*.64,end=z+.64;
       const tone=blend(0x363944,0x777879,u*u);
       const f=shade(tone,.99+.042*sin(i*7.33+j*.11));
       metal.quad(curve(s,u,z),curve(s,t,z),curve(s,t,end),curve(s,u,end),f);
       metal.rod(curve(s,u,z,.014),curve(s,t,z,.014),.015,0x90908d,.015,4);
     }
     for(let f of [-1,1]){
       const edge=f>0?3.014:-2.77;
       wood.quad(curve(s,u,2.47*f,-.071),curve(s,t,2.47*f,-.071),
                 curve(s,t,edge,-.071),curve(s,u,edge,-.071),0x442f27);
       metal.quad(curve(s,u,edge,-.09),curve(s,t,edge,-.09),curve(s,t,edge,.018),
                  curve(s,u,edge,.018),0x8e8c84);
       metal.rod(curve(s,u,edge,.018),curve(s,t,edge,.018),.026,0xbebeb5,.026,4);
     }
   }
   // Fit each vertical cedar board to the barrel.
   const profile=x=>.066+4.775*pow(max(.0,1-abs(x)/2.395),1/1.84);
   for(let j=0;j<16;j++){
     let a=s*j*.149,b=a+s*.149,h1=profile(a)-.08,h2=profile(b)-.08;
     for(let q of [1,-1]){
       let f=q*2.478;
       wood.quad(P(a,.061,f),P(b,.061,f),P(b,h2,f),P(a,h1,f),shade(0x874b32,R(.87,1.11)));
       if(j%4===0)B(wood,a,(h1+.068)/2,f+q*.016,.045,h1-.072,.029,0x5d3828);
     }
   }
 }
 metal.rod(P(0,4.87,-2.82),P(0,4.87,3.056),.086,0xa5a8a0,.083,8,true);
 // Recessed front door, iron latch, threshold and a small split sash.
 B(wood,0,1.34,2.51,1.19,2.13,.092,0x412f24);
 for(let i=0;i<6;i++)B(wood,(i-2.5)*.161,1.319,2.566,.156,1.98,.053,shade(0x976347,R(.86,1.09)));
 B(wood,0,2.42,2.606,1.29,.113,.23,0x744730);
 for(let y of [.58,1.17,2.061]){
   B(metal,-.41,y,2.605,.272,.057,.021,0x282b28);
   B(metal,-.531,y,2.62,.04,.13,.039,0x3a3f3d)
 }
 B(metal,.381,1.26,2.611,.074,.231,.046,0x2a3331);
 B(metal,.344,1.291,2.673,.164,.032,.046,0xa09386);
 for(let i=0;i<3;i++)B(wood,0,.21-i*.125,2.68+i*.28,1.62,.143,.295,shade(0x81654f,1-i*.12));
 for(let s of [-1,1]){
   B(wood,s*.52,3.29,2.565,.086,.94,.16,0x593421);
   B(wood,0,3.29+s*.437,2.57,1.14,.09,.18,0x663b24);
   B(metal,s*.249,3.29,2.532,.446,.754,.039,0x375065);
   metal.quad(P(.017*s,3.63,2.557),P(.473*s,3.63,2.557),P(.472*s,3.37,2.557),P(.018*s,3.22,2.557),0x628395);
 }
 B(wood,0,3.28,2.576,.038,.792,.053,0x5e4335);
 B(wood,0,3.75,2.643,1.21,.079,.364,0x70442e);
 B(wood,0,2.79,2.631,1.25,.066,.363,0x9d765a);
 B(wood,1.21,1.91,2.537,.62,.412,.054,0x322d26);
 B(metal,1.21,1.91,2.568,.54,.347,.02,0xd8c5a1);
 for(let i=0;i<5;i++)B(metal,1.21,1.999-i*.047,2.581,i===0?.39:.293,i===0?.03:.014,.005,0x544a39);
 wood.bake(decor,mat(U,'CEDAR',true));
 metal.bake(decor,mat(U,'HARDWARE',true));dark.bake(decor,mat(U,'PLACE',true));
 return P(0,3.29,2.694)
}

// A coastal transfer bridge seen end-on from the Porteau beach.
// Reference: BC Parks, Porteau Cove gallery (RS_2679, RS_2678). Model
// dimensions are illustrative. Only this deck changes the walking surface.
function porteauLanding({d,ground,decor,U,logs,solids}){
  const steel=0x485659,rail=0x8e9490,black=0x2a3030,timber=0x796550,cream=0xe7e1c6;
  const r=habitatRandom(13032),floor=d.water+2.23,z0=-10;
  const deck=(u,v=0)=>mix(ground(-u,z0+v)+.066,floor,ease(16,34,u))-.47*ease(57,69,u);
  const at=(u,v,h=0)=>[-u,deck(u,v)+h,z0+v];
  const pipe=(a,b,w,c,q=w)=>solids.rod(a,b,w,c,q,4);
  const half=3.68;
  // Short apron follows the slope of the bank before it meets the
  // level span. Split the concrete to match expansion joints.
  for(let k=0;k<53;k++){
    const a=16+k,b=a+1;
    for(let j=-4;j<4;j++){
      const x=half*j/4,y=half*(j+1)/4;
      solids.quad(at(a,x),at(b,x),at(b,y),at(a,y),shade(0x948b79,.968+.048*noise(k*.23,j*.17)));
    }
    for(const sign of [-1,1]){
      const h=half*sign;
      solids.quad(at(a,h),at(a,h,-.52),at(b,h,-.52),at(b,h),0x544d43);
      solids.quad(at(a,h*.774,.012),at(b,h*.774,.012),at(b,h*.747,.012),at(a,h*.747,.012),0xecc473);
      if(k%3===0&&k<50){
        const v=sign*3.52;
        const p=at(a,v);
        pipe([p[0],Math.min(ground(p[0],p[2])-.4,d.water-.34),p[2]],at(a,v,.081),.207,0x565550);
        pipe(at(a,v,-.014),at(a,v,1.12),.104,timber);
        for(const y of [.25,.656,1.067])pipe(at(a,v,y),at(a+3,v,y),y>1?.086:.054,y>1?timber:rail);
        pipe(at(a,v,-1.89),at(a+3,v,-.26),.106,steel)
      }
    }
    if(k%6===1)pipe(at(a,-half,.003),at(a,half,.003),.024,0x45413c);
    if(k>39&&k%2)pipe(at(a,-3.46,.021),at(a,3.46,.021),.061,steel);
  }
  // Bolted end frames, overhead sheaves, catwalk, diagonals, push knees.
  const head=55.5,H=10.31,q=(u,v,h)=>[-head-u,floor+h,z0+v];
  for(const sign of [-1,1]){
    const a=sign*3.77;
    for(const u of [-1.57,1.57]){
      const P=h=>q(u*(1.34-.07*h),a+.034*sign*(H-h),h);
      pipe(P(-3.82),P(H),.218,steel,.141);
      for(let j=0;j<5;j++){
        const h=2*j,A=P(h),B=P(h+2),C=q(-u*(1.34-.07*(h+2)),a+.034*sign*(H-h-2),h+2);
        pipe(A,C,.059,steel);
        pipe(C,B,.085,rail)
      }
      pipe(P(H-.27),P(H+.265),.248,black);
      // Upper stay cables down to the timber dolphins.
      pipe(P(H),q(6.3*Math.sign(u),a,.15),.036,black);
      pipe(P(H-.21),q(6.3*Math.sign(u),a+sign*.22,.14),.032,steel)
    }
    for(const u of [-.69,.21,.86]){
      for(const offset of [-.22,.22]){
        const axis=a+offset;
        solids.rod(q(u,axis-.095,H+.21),q(u,axis+.095,H+.21),.374,black,.374,12,true);
        solids.rod(q(u,axis-.125,H+.21),q(u,axis+.125,H+.21),.227,rail,.227,12,true);
      }
      pipe(q(u,a,H+.21),q(4.8+.13*u,a,.29),.039,black)
    }
    for(let j=0;j<=27;j++)pipe(q(-1.31,a-.22,H*j/28),q(-1.31,a+.22,H*j/28),.026,rail);
    for(const u of [49.1,60,65.6,68.24]){
      const z=z0+sign*4.06;
      logs.rod([-u,d.water-1.75,z],[-u,floor+1.4,z],.28,0x534637,.253,9,true);
      solids.rod([-u,floor+1.11,z],[-u,floor+1.42,z],.27,cream,.26,10,true);
      pipe([-u,d.water+.32,z],[-u,floor-.18,z],.392,black)
    }
    const x=-31,base=deck(31,sign*3.47),z=z0+sign*3.56;
    for(const u of [-.79,.79]){
      const top=[x+u,base+4.22,z];
      solids.rod([x+u,base-.08,z],top,.196,black,.176,8,true);
      for(let j=0;j<3;j++)solids.rod([x+u,base+3.01+.24*j,z],[x+u,base+3.107+.24*j,z],.193,cream,.193,8);
      pipe(top,[x,base+5.77,z],.071,rail)
    }
    pipe([x,base+5.46,z],[x,base+7.91,z],.048,steel,.023);
    for(let j=0;j<5;j++)solids.box(x,base+5.61+j*.148,z,.45,.078,.32,steel)
  }
  for(const h of [H,H-.52,H+1.24]){
    for(const u of [-.87,.87])pipe(q(u,-4.3,h),q(u,4.3,h),h===H?.209:h>H?.036:.128,h>H?rail:steel)
  }
  for(let i=-6;i<=6;i++){
    const v=.68*i;
    for(const u of [-.87,.87])pipe(q(u,v,H),q(u,v,H+1.24),.032,rail);
    if(i<6)pipe(q(-.87,v,H-.52),q(-.87,v+.68,H),.048,steel)
  }
  for(let i=-5;i<=5;i++)pipe(at(68.14,i*.6,0),at(68.14,i*.6,1.19),.035,rail);
  for(const h of [.49,1.18])pipe(at(68.14,-3.46,h),at(68.14,3.46,h),.056,rail);
  // Shingle, salt-bleached wrack and eroded rock outcrops on the two
  // sides. A separate random stream keeps camp and trail details stable.
  const pebble=new Batch();
  for(let k=0;k<1832;k++){
    const x=r(-47,-2.4),z=r(-47,12),y=ground(x,z);
    if(y<d.water-.18||y>d.water+5.41||x< -14.5&&abs(z-z0)<4.44||noise(.27*x,.42*z)<r(.19,.61))continue;
    const w=r(.028,.12)+.14*pow(r(),4),c=blend(0x3e4142,0xaca18b,r(.03,.98)),h=w*r(.26,.68);
    const edge=(i,t)=>[x+w*cos(i*TAU/5)*t,y+(t===1?-.51:.57)*h,z+w*.78*sin(i*TAU/5)*t];
    for(let j=0;j<5;j++){
      pebble.quad(edge(j,1),edge(j+1,1),edge(j+1,.71),edge(j,.71),shade(c,.46),c);
      pebble.tri(edge(j,.71),edge(j+1,.71),[x,y+h,z],c,shade(c,.82),shade(c,1.11))
    }
  }
  pebble.bake(decor,mat(U,'STONE',true));
  for(const [x,z,size,a] of [[-11.5,-17,.86,-.2],[-17,-4,1.15,.35],[-29,-21,1.03,-.5],[-9.2,-7,.66,-1.14],[-41,3,1.06,.28]]){
    const length=size*r(3.41,5.2),radius=size*r(.14,.22);
    const p=(j,dx=0,dz=0,h=0)=>{
      const X=x+length*j*sin(a),Z=z+length*j*cos(a);
      return [X+dx,ground(X,Z)+radius*.676+h,Z+dz]
    };
    for(let i=0;i<6;i++)logs.rod(p(i/6),p((i+1)/6),radius*(1.2-.086*i),shade(0xb3a18c,r(.87,1.04)),radius*(1.114-.086*i),9,true);
    for(let i=0;i<12;i++){
      const b=2.4*i,h=size*r(.2,.77),end=p(0,-h*cos(b),-h*.61,h*sin(b));
      logs.rod(p(0),end,radius*.5,0x9f8669,radius*.13,5,true)
    }
  }
  return {
    height(x,z){if(x<=-16&&x>=-69&&abs(z-z0)<3.72)return deck(-x,z-z0)+.071},
    allows(x,z,X,Z){
      const on=(a,b)=>a<=-16&&a>=-69&&abs(b-z0)<3.72;
      if(!on(x,z)&&!on(X,Z))return true;
      if(X>-16)return true;
      // Allow entry at the beach end and keep the ironwork solid.
      return abs(Z-z0)<3.17&&X> -67.77&&on(X,Z)
    }
  }
}
