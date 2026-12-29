// In-place Blender 3.6 + architectural upgrades for Overlook scenes (light, grouse, cypress).
// Concatenated into 'trail-engine' by build.cjs — plain top-level functions, no import/export.

function upgradeLight(ctx) {
  // Point Atkinson, seen from the water and west bluff:
  // https://commons.wikimedia.org/wiki/File:Point_Atkinson_Lighthouse_in_2022.jpg
  // https://commons.wikimedia.org/wiki/File:Lighthouse_Lighthouse_Park.JPG
  const { decor, U, ground, solids, stone, leaves, firTree, animations, beacon, hut, hold, T, mat, Batch, getSeed, setSeed, R } = ctx;
  const archBatch = new Batch();
  const x = -3.6, z = 0.2, base = ground(x, z);
  const savedSeed = getSeed();
  setSeed(19427);
  const white = 0xfffdf5, red = 0xb32126, iron = 0x453e39;
  const radial = (a,r,h) => [x+r*Math.cos(a),base+h,z+r*Math.sin(a)];
  function band(h,r,top,end,color,n=6) {
    for(let i=0;i<n;i++){
      const a=(i-.5)*2*Math.PI/n,b=(i+.5)*2*Math.PI/n;
      archBatch.quad(radial(a,r,h),radial(a,end,top),radial(b,end,top),radial(b,r,h),color);
    }
  }
  band(-1.5,2.8,.24,2.64,0x99978b);
  band(.24,2.64,.39,2.31,white);
  band(.39,2.31,11.76,1.65,white);
  band(11.76,1.65,12.63,2.56,white);
  band(12.63,2.56,12.84,2.56,0xeae7de);
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/3;
    archBatch.rod(radial(a,2.34,.28),radial(a,1.66,11.8),.21,white,.105,4);
    archBatch.rod(radial(a,1.66,11.74),radial(a,2.56,12.65),.11,white,.15,4);
    const angle=i*Math.PI/3,h=i%2?10.7:2.25;
    archBatch.box(...radial(angle,(2.31-(h-.39)*.058)*.866,h),.43,1.12,.105,0x263441,angle-Math.PI/2);
  }
  archBatch.box(x+2.03,base+1.45,z,.26,2.2,1.1,iron);
  // Gallery floor, red watch room and glazed lantern.
  const drum=(lo,hi,r,c,end=r)=>archBatch.rod(radial(0,0,lo),radial(0,0,hi),r,c,end,24,true);
  drum(12.83,12.94,2.25,0xe5e0d7);
  drum(12.94,14.03,1.38,red);
  drum(14.03,14.17,1.61,0x842128);
  drum(14.17,15.93,1.23,0x415466);
  drum(15.93,16.12,1.5,red);
  drum(16.12,16.72,1.42,red,.94);
  drum(16.72,17.02,.94,red,.28);
  drum(17.02,17.39,.28,0x872028,.17);
  drum(17.39,18.1,.042,iron);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=a+Math.PI/8;
    for(const [r,lo,hi,c] of [[2.16,12.92,13.9,iron],[1.25,14.15,15.96,0x76232b]]){
      archBatch.rod(radial(a,r,lo),radial(a,r,hi),.036,c,.036,4);
      for(const h of [(lo+hi)/2,hi])archBatch.rod(radial(a,r,h),radial(b,r,h),.025,c,.025,4);
    }
  }
  const glow = beacon(x, base + 15.05, z, .37, 0xffefa9);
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
  pivot.position.set(x, base + 15.05, z);
  decor.add(pivot);
  animations.push((t, s) => {
    pivot.rotation.y = t * 0.72;
    pivot.visible = s.night > 0.02 || s.sun > 0.1;
    glow.visible = pivot.visible;
    glow.position.set(-1.3,0,0).applyQuaternion(pivot.quaternion).add(pivot.position);
  });

  hut(11,-12,9,15,5,0x9a332b,0xe3dbca);
  // Gable faces the west lookout. Piers follow the sloping rock below the deck.
  const hx=-18,hz=-15,floor=ground(hx,hz)+1.55,eave=floor+3.25;
  const pier=(px,pz,y)=>{
    const bottom=ground(px,pz)-.55;
    if(y>bottom)hold(px,(bottom+y)/2,pz,.36,y-bottom,.36,0x68645b);
  };
  for(const dx of [-4,0,4])for(const dz of [-3,0,3])pier(hx+dx,hz+dz,floor);
  for(const side of [-1,1]){
    const px=hx-4,pz=hz+3*side;
    solids.rod([px,ground(px,pz),pz],[px,floor-.28,hz],.11,iron,.11,4);
  }
  hold(hx,floor-.24,hz,8.9,.5,6.6,0x575451);
  archBatch.box(hx,floor+1.62,hz,8.6,3.25,6.3,white);
  for(const side of [-1,1]){
    const end=hx+side*4.31;
    archBatch.tri([end,eave,hz-3.15],[end,eave,hz+3.15],[end,eave+1.83,hz],white);
    const edge=hz+side*3.52;
    archBatch.quad([hx-4.68,eave-.12,edge],[hx+4.68,eave-.12,edge],[hx+4.68,eave+1.86,hz],[hx-4.68,eave+1.86,hz],0xc4473b);
    archBatch.box(hx,eave-.16,edge,9.4,.18,.15,white);
    for(const dz of [-1.47,1.47]){
      archBatch.box(end,floor+1.78,hz+dz,.07,1.62,1.08,0xd9d5c8);
      archBatch.box(end,floor+1.78,hz+dz,.1,1.4,.84,0x213849);
      archBatch.box(end,floor+1.78,hz+dz,.14,.09,.92,white);
    }
    for(const dx of [-2.7,0,2.7])archBatch.box(hx+dx,floor+1.78,hz+side*3.17,.84,1.4,.1,0x263d4a);
    archBatch.box(end,eave+.49,hz,.11,.53,.51,iron);
  }
  // Stepped maintenance access and pipe rails across the exposed ledge.
  const route=[[-17,-11.7,floor],[-17,-7,16],[-17,-4,18],[-15,1,20.8],[-12,3,20.7],[-6,3,20],[-1,3,base+.5], [0,0,base+.45]];
  for(let i=1;i<route.length;i++){
    const [ax,az,ay]=route[i-1],[bx,bz,by]=route[i];
    const len=Math.hypot(bx-ax,bz-az),angle=Math.atan2(bz-az,bx-ax);
    const count=Math.ceil(Math.max(len/.42,Math.abs(by-ay)/.18));
    const pt=(t,d,h)=>[ax+t*(bx-ax)-d*Math.sin(angle),ay+t*(by-ay)+h,az+t*(bz-az)+d*Math.cos(angle)];
    for(let j=0;j<count;j++){
      const [px,py,pz]=pt((j+.5)/count,0,-.09);
      hold(px,py,pz,len/count+.02,.18,1.42,0x944535,angle);
      if(j%5===0)pier(px,pz,py);
    }
    for(const d of [-.65,.65]){
      for(const h of [.5,1])solids.rod(pt(0,d,h),pt(1,d,h),.038,iron,.038,4);
      for(let j=0;j<count;j+=4)solids.rod(pt(j/count,d,-.12),pt(j/count,d,1),.04,iron,.04,4);
    }
  }
  for(let i=0;i<65;i++){
    const px=R(21,91),pz=R(-38,12);
    firTree(px,ground(px,pz)-1,pz,R(14,32));
  }
  for(let i=0;i<155;i++){
    const px=R(-26,-12),pz=R(-8,22),py=ground(px,pz);
    if(py<1.4)continue;
    const size=R(.47,1.48);
    rock(stone,px,py-.4,pz,size,size*.94,size*.88,pick([0x827d78,0x9b9281,0x66635f]),py>9&&R(0,1)<.32);
    if(py<9||px>-16||R(0,1)<.46)continue;
    for(let j=0;j<8;j++){
      const sx=px+R(-2,2),sz=pz+R(-1,1);
      const sy=ground(sx,sz),radius=R(.45,1.05);
      const color=pick([0x475928,0x65732e,0x788737]);
      // Overlapping sprays break up the silhouette of low salal clumps.
      for(let k=0;k<24;k++){
        const a=k*2.4,r=radius*R(.18,1),w=R(.09,.24);
        const u=sx+r*Math.cos(a),v=sz+r*Math.sin(a),h=sy+radius*R(.6,1.4)-r*.38;
        const dx=w*Math.sin(a),dz=-w*Math.cos(a);
        leaves.quad([sx,sy-.25,sz],[u+dx,h-.21,v+dz],[u,h,v],[u-dx,h-.21,v-dz],0x303d1c,color);
      }
    }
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

  rail(0,L,-1,1.68,.92);
  // Preserve the parking and tree layout while replacing the old city props.
  skyline(-35,2210,870,3.08,13);
  for(let i=0;i<2*74*5;i++)R(0,1);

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
  archBatch.bake(decor, mat(U, 'OBJECT', true));
  setSeed(savedSeed);
}
