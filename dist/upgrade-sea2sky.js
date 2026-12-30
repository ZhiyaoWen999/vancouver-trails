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

// The three spits below the First Peak. Positions are estimates from the
// existing 2024 Sentinel-2 tile, in metres relative to the summit. Buildings,
// the berth and the ship are scenery, never part of the walkable survey.
function squamishYard(x,z){
  if(z>0||z< -1430||x< -2030||x> -460)return false;
  return (x< -1480&&x> -2030&&z> -780&&x< -1625-.57*(z+360))
      || (x> -1480&&z< -147&&z> -1170&&abs(x+1308+.62*(z+500))<148)
      || (x> -1130&&x< -500&&z> -953&&abs(x+939+.48*(z+179))<110);
}
function squamishEstuary({decor,U,waterY}){
  const dock=new Batch(),deck=waterY+4.85;
  const frame=(x,z,a)=>{
    const point=(u,h,w)=>[x+cos(a)*u-sin(a)*w,h,z+sin(a)*u+cos(a)*w];
    const box=(u,h,v,b,t,l,c)=>dock.box(...point(u,h,v),b,t,l,c,a);
    return {point,box};
  };
  function apron(corners,c){
    const rim=corners.map(([x,z])=>[x,deck,z]);
    for(let k=0;k<rim.length;k++){
      const a=rim[k],b=rim[(k+1)%rim.length];
      if(k>0&&k+1<rim.length)dock.tri(rim[0],a,b,c);
      dock.quad([a[0],0,a[2]],[b[0],0,b[2]],b,a,0x262e2f,0x6e675e);
    }
  }
  apron([[-1966,-175],[-1830,-756],[-1490,-700],[-1526,-520],[-1740,-151]],0x67635d);
  apron([[-1451,-478],[-1268,-812],[-957,-1105],[-1173,-619],[-1293,-421]],0x81796e);
  apron([[-1424,-368],[-1451,-478],[-1293,-421],[-1286,-316],[-1366,-184]],0x90877b);
  apron([[-1090,-54],[-852,-514],[-735,-547],[-914,-19]],0x785f4c);
  function shed(x,z,w,l,h,a,tone){
    const {point,box}=frame(x,z,a),y=deck+h;
    // Recessed loading bays and short shadows against the concrete pad.
    box(-6,deck+.04,11,w+4,.16,l+14,0x323538);
    box(0,y*.5,0,w,y,l,0x787976);
    box(w*.47,deck+2.1,0,14,4.2,l,0x353b3c);
    const peak=y+w*.056;
    for(const s of [-1,1]){
      const line=s*l*.5;
      dock.tri(point(-w*.5,y,line),point(w*.5,y,line),point(0,peak,line),0xa29f95);
      dock.quad(point(0,peak,-l*.5),point(s*w*.51,y,-l*.5),point(s*w*.51,y,l*.5),point(0,peak,l*.5),shade(tone,s>0?1:.84));
      for(let k=-l*.45;k<l*.48;k+=20)box(s*w*.48,deck+h*.32,k,6,h*.64,11,0x34373a);
    }
    for(let k=-l*.41;k<l*.43;k+=29)box(0,peak,k,9,1.9,6,0x747875);
  }
  shed(-1739,-608,101,188,15,.589,0xf3eee0);
  shed(-1705,-428,76,127,14,.59,0xdedcd5);
  shed(-1802,-284,130,130,14,.23,0x6d6f70);
  shed(-1231,-717,69,108,10,.54,0xdfdad0);
  shed(-1336,-565,43,72,8,.64,0xb7bab5);
  shed(-928,-276,49,121,8,.44,0x918d83);
  // Rail sidings, packaged lumber, small quayside service buildings.
  for(const [x,z,a,n] of [[-1583,-537,.57,5],[-1321,-674,.64,4],[-965,-151,.42,4],[-1174,-892,.63,3]]){
    const {box}=frame(x,z,a);
    box(0,deck+.1,0,13*n,.38,170,0x464443);
    for(let k=0;k<n;k++)for(let j=0;j<7;j++){
      if(hash(k,j)<.17)continue;
      box((k-n*.5)*12+6,deck+2.3,j*22-65,9,4.8,18,shade([0x9c412b,0xaca295,0xdeceaa,0x475964][(k*3+j*7)%4],.65+.38*hash(j,k)));
    }
  }
  // Follow the retaining wall, bridging the small DEM terrace beside
  // the berth. The floated hull is outboard of the platform at every point.
  const {box}=frame(-1921,-406,.224);
  box(0,deck*.51,0,75,deck,215,0x908e84);
  box(-29,deck+.36,0,3,.53,214,0xcebd96);
  for(let k=0;k<12;k++)box(-37,deck*.58,16*k-90,4,deck,5,0x282e32);
  for(const [x,z,a,d] of [[-1846,-527,.224,328],[-1638,-482,.576,350],[-1348,-394,.356,281],[-1268,-748,.578,261]]){
    const r=frame(x,z,a);
    r.box(0,deck+.21,0,17,.52,d,0x434243);
    for(let i=0;i<2;i++)r.box(i*4-2,deck+.61,0,1.3,.37,d,0x8b8176);
    for(let i=0;i<9;i++){
      const k=hash(i,d),v=(i-4)*d/11;
      r.box(-12,deck+1.6,v,5,3.8,13,k<.33?0x434b55:k<.6?0x8e4034:0xa29f96);
      r.box(-13,deck+1.8,v+8,4,4.1,3,0xccc2ae);
    }
  }
  for(const [x,z,a] of [[-1811,-666,.22],[-1861,-399,.27],[-1335,-327,.48],[-1033,-108,.43]]){
    const r=frame(x,z,a);
    for(let i=0;i<6;i++){
      r.box((i%3-1)*9,deck+2,16*Math.floor(i/3),7,4.4,14,i%2?0x9e653d:0xc19c6d);
    }
  }
  // A general cargo carrier fast alongside. Tapered bow, five hatch
  // covers, a white aft bridge and four ochre deck cranes.
  const ship=frame(-1979,-415,.224),{point:q,box:h}=ship;
  const stations=[[-93,8],[-84,15],[59,15],[78,12],[93,4],[97,.7]];
  for(let j=1;j<stations.length;j++){
    const [z0,b0]=stations[j-1],[z1,b1]=stations[j];
    dock.quad(q(-b0,11,z0),q(b0,11,z0),q(b1,11,z1),q(-b1,11,z1),0x794538);
    for(const s of [-1,1]){
      dock.quad(q(s*b0,0,z0),q(s*b1,0,z1),q(s*b1,11,z1),q(s*b0,11,z0),0x783b35,0x1a3040);
    }
  }
  h(0,20,-74,24,21,17,0xe3e1d6);h(0,30,-71,31,4,10,0x3b4a4e);h(0,33,-71,30,2,10,0xfffbef);
  h(0,25,-85,10,26,9,0xa1402d);
  for(let j=0;j<5;j++){
    const v=-48+28*j;
    h(0,12,v,23,2.4,22,0x2d505c);
    if(j===4)break;
    h(0,22,v+14,4,22,4,0xd99433);
    dock.rod(q(0,32,v+14),q(2,23,v+39),1.6,0xe9a545,1.1,4);
    dock.rod(q(0,32,v+14),q(2,23,v+28),.63,0x9b651f,.43,4);
  }
  // Timber booms sit just above the water, outside the navigation channel.
  for(const [x,z,n] of [[-1078,-205,4],[-924,-556,3],[-773,-887,5]]){
    const raft=frame(x,z,.49);
    for(let k=0;k<n;k++)for(let j=0;j<5;j++){
      const hue=shade(0xa4815b,.45+.44*hash(k,j));
      raft.box(k*16,waterY+.13,j*33,14,.47,31,hue);
      for(let m=-1;m<=1;m++)raft.box(k*16+4*m,waterY+.36,j*33,1.6,.43,30,shade(hue,1.38));
    }
  }
  // Yard lights are small emissive faces in the same draw call.
  for(const [x,z] of [[-1935,-221],[-1888,-470],[-1782,-708],[-1716,-235],[-1589,-530],[-1341,-484],[-1266,-774],[-970,-231],[-1100,-948]]){
    dock.box(x,15,z,1.35,26,1.35,0x373a3c);
    dock.box(x,28,z,5,3,5,[2.4,1.6,.74]);
  }
  dock.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,fragmentShader:GLSL+`
    varying vec3 hue,wp;
    void main(){
      float d=length(wp-cameraPosition);
      float lamp=step(1.42,hue.r);
      float dusk=max(night,lightMix*.45);
      vec3 c=hue*(.67+.24*N(wp.xz*.16)+.23*fnoise(wp.xz*.023));
      c=grade(mix(c,vec3(.261,.407,.541),smoothstep(680.,4150.,d)*.53),min(d,690.),wp.y);
      gl_FragColor=vec4(mix(c,vec3(1.,.794,.494)*(.54+.48*dusk),lamp),1.);
    }`}));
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
    squamishEstuary(ctx);
    // Slabs at the trail crest are embedded by the mountain layer.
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
  const { decor, U, ground, pos, L, solids, stone, logs, T, mat, Batch, getSeed, setSeed, R } = ctx;
  const rawBase = typeof location !== 'undefined' && location.search.includes('base=1');
  const view = () => {
    // Look across the footpath at the painted side, keeping the door
    // and ladder in frame instead of looking beyond the car down the trail.
    const [x,,z]=pos(L*.42,-4.4),[ex,,ez]=pos(L*.397,5.82);
    return {eye:[ex,ground(ex,ez)+2.09,ez],at:[x,ground(x,z)+1.41,z]};
  };
  if (rawBase) return { view };
  const mdl = await loadSea2SkyModels(T);
  const saved = getSeed(),cars=paintedWrecks(U,decor);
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
    // Kingfisher on the car to the left of the trail.
    {
      const s = L * 0.42, [ax, , az] = pos(s, -4.4), gy = ground(ax, az);
      const ry = trailYaw(pos, s, L) + 0.24;
      if (Number.isFinite(gy)) cars.mount(mdl.boxcar_mural_a, 0, ax, gy - 0.34, az, 0.16, ry, -0.05, 1, 1, 1);
    }
    // Owl on the opposite side of the trail.
    {
      const s = L * 0.64, [bx, , bz] = pos(s, 4.4), gy = ground(bx, bz);
      const ry = trailYaw(pos, s, L) - 0.42;
      if (Number.isFinite(gy)) cars.mount(mdl.boxcar_mural_b, 1, bx, gy - 0.38, bz, -0.19, ry, 0.06, 1, 1, 1);
    }
    // A partially buried car beyond the bend, crosswise to the other two.
    const [endX,,endZ]=pos(L);
    const carX=endX+12,carZ=endZ-7;
    cars.mount(mdl.boxcar_mural_a,2,carX,ground(carX,carZ)-.72,carZ,
      -.24,1.13,.08,.95,.97,.96);
    for(let i=0;i<22;i++){
      const x=endX+R(4,15),z=endZ-R(1,13),y=ground(x,z);
      if(Math.hypot(x-carX,z-carZ)<3)continue;
      granite(stone,x,y-.11,z,R(.18,.76),R(.18,.57),R(.35,.88),0x686960,true);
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
  return { view, dispose:cars.dispose };
}
