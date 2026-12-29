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

// Lynn Creek. Keep the survey heights and the path sampler unchanged.
// The cliff fragments, damp ledges and vegetation are local visual detail.
function lynnWalls({U,geom,decor,ground,roadDistance,Batch,T}){
  let state=83071;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rnd();
  const shell=new Batch(),growth=new Batch();
  const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:worldVert,
    fragmentShader:GLSL+siteLight+`
      varying vec3 wp,hue,vNormal;
      void main(){
        vec3 w=wp;
        vec3 n=normalize(cross(dFdx(w),dFdy(w)));
        vec3 eye=normalize(cameraPosition-w);
        if(dot(n,eye)<0.)n=-n;
        float up=max(0.,n.y);
        float d=length(cameraPosition-w);
        float rim=smoothstep(102.,156.,w.y);
        vec2 q=vec2(.66*w.x-.76*w.z+.23*w.y,.93*w.y+.21*w.x+.36*w.z);
        float mass=fnoise(q*.38+.16*w.xz);
        float chip=fnoise(q*vec2(1.34,2.4)+w.z*.34+mass*1.76);
        float fleck=N(q*11.1+w.xz*2.47);
        float grit=N(w.xz*28.+q*38.);
        vec2 crust=vec2(.88*w.x-.46*w.z-.27*w.y,.82*w.y+.47*w.z+.33*w.x);
        float variation=fnoise(crust*.173+mass*.26);
        float gritField=fnoise(crust*vec2(3.1,1.64)+2.6*mass+.55*chip);
        float split=abs(gritField*.33+chip*.43+mass*.24-.47);
        float fissure=mix(1.,smoothstep(.004,.083,split),smoothstep(.18,.67,variation));
        float wet=(1.-smoothstep(92.,103.,w.y+mass*3.-max(0.,-w.z-8.)*.32))*.9;
        float trailRock=1.-smoothstep(131.,153.,w.y);
        float lichen=fnoise(w.xz*1.86+q*1.3+chip*.78);
        float matMix=mass*.42+chip*.22+lichen*.36;
        vec3 stone=mix(vec3(.148,.164,.176),vec3(.59,.56,.495),smoothstep(.13,.92,.6*chip+.4*mass));
        stone*=.61+.39*fissure;
        stone*=mix(vec3(1.),vec3(.51,.61,.68),wet);
        stone+=vec3(.124,.131,.12)*smoothstep(.64,.84,matMix+.13*fleck);
        float moss=smoothstep(.41,.64,matMix+.16*up+.105*rim-.20*wet-.081*trailRock+.67*(variation-.5));
        vec3 fern=mix(vec3(.087,.139,.079),vec3(.437,.482,.163),smoothstep(.3,.82,.58*lichen+.21*chip+.21*fleck));
        vec3 c=mix(stone,fern,moss);
        float sun=siteSun(w+.065*n);
        float faces=max(0.,dot(n,normalize(vec3(-.34,1.,.31))));
        float occlusion=(.58+.42*smoothstep(-.46,.79,n.y))*(.62+.71*variation);
        vec3 sky=mix(vec3(.58,.672,.749),vec3(.825,.893,.856),rim);
        c*=sky*(.27+.34*grit+.36*fleck+.20*chip+.38*gritField)*occlusion;
        c+=sun*faces*(1.-haze)*vec3(.98,.888,.58)*mix(stone,fern,moss)*(.59+.29*rim);
        c+=vec3(.018,.029,.041)+vec3(.064,.093,.113)*wet*pow(1.-max(0.,dot(n,eye)),3.);
        c=mix(c,vec3(.773,.859,.93),ice*rim*smoothstep(.3,.86,up));
        gl_FragColor=vec4(grade(c,d,w.y),1.);
      }`});
  // Small normal displacements break up interpolation bands on steep faces.
  // Keep the streambed and deck approaches constrained to the original surface.
  const positions=geom.geometry.attributes.position,normals=geom.geometry.attributes.normal;
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    if(y<93||y>151||Math.hypot(x,z)>110||normals.getY(i)>.76)continue;
    const shift=ease(93,100,y)*(1-ease(138,151,y))*(1-ease(.38,.76,normals.getY(i)));
    const r=shift*(.85*(rnd()-.5)+.32*sin(.7*x+.36*y-.31*z)+.28*sin(.77*y+z));
    positions.setXYZ(i,x+normals.getX(i)*r,y,z+normals.getZ(i)*r)
  }
  positions.needsUpdate=true;
  geom.material.dispose();geom.material=material;
  // Form small groups of fractured rock using the local downhill vector.
  // Each block intersects the hill behind it. Broken crowns carry moss.
  function outcrop(x,y,z,dx,dz,w,h,b){
    const n=5+Math.floor(rnd()*3),a=range(-.48,.48);
    const shift=range(-.31,.4),slope=range(-.33,.24),bottom=[],mid=[],crown=[];
    const at=(u,v,t)=>[x+dz*u*w+dx*v*b,y+h*(t+slope*u),z-dx*u*w+dz*v*b];
    for(let i=0;i<n;i++){
      const angle=a+TAU*(i+range(-.15,.15))/n;
      const u=cos(angle)*range(.77,1.22),v=sin(angle)*range(.84,1.24);
      bottom.push(at(u*.87+shift*.55,v*.6-.53,-range(.94,1.85)));
      mid.push(at(u,v,range(-.53,.08)));
      crown.push(at(u*.74+shift,v*range(.42,.88)-.09,range(.38,.78)));
    }
    const center=at(shift,-.06,.72);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      shell.quad(bottom[i],bottom[j],mid[j],mid[i],0x65645f);
      shell.quad(mid[i],mid[j],crown[j],crown[i],0x7f786d);
      shell.tri(crown[i],crown[j],center,0x817b69)
    }
    return center;
  }
  function clump([x,y,z],w,dx,dz){
    const tint=rnd()>.36?0x668b37:0x426b33;
    for(let j=0;j<13;j++){
      const a=j*2.4,len=w*range(.49,1.37),u=cos(a),v=sin(a);
      const up=range(.19,.75),drop=range(.28,1.16);
      const col=shade(tint,range(.64,1.35));
      const pt=(f,s)=>[x+len*(f*(u+.2*dx)+v*s),y+.015+len*(f*up-f*f*drop+.17*abs(s)),z+len*(f*(v+.2*dz)-u*s)];
      growth.tri([x,y-.09,z],pt(.5,.128),pt(.52,-.125),shade(col,.36),col,col);
      growth.tri(pt(.5,.128),pt(.52,-.125),pt(1,0),col,col,shade(col,1.22))
    }
  }
  for(let i=0;i<6550;i++){
    const x=range(-57,49),z=range(-46,49),y=ground(x,z);
    if(y<90.9||y>149||y>135&&roadDistance(x,z)<4.4)continue;
    const gx=ground(x-.64,z)-ground(x+.64,z),gz=ground(x,z-.64)-ground(x,z+.64);
    const m=Math.hypot(gx,gz);
    if(m<.61||rnd()>Math.min(1,.148*m))continue;
    const dx=gx/m,dz=gz/m;
    const w=range(.46,2.17)*(y<99?.61:1),h=w*range(.72,2.2),b=w*range(.34,.9);
    const crown=outcrop(x,y,z,dx,dz,w,h,b);
    if(y>94&&rnd()<.72){
      clump(crown,range(.4,1.28),dx,dz);
      if(rnd()<.61){
        // Trailing vines emerge from the downhill edge of a damp shelf.
        const length=range(.65,3.26);
        const root=[x+dx*b*.58,y+h*.34,z+dz*b*.58];
        for(let k=-3;k<=3;k++){
          let last=crown;
          const curl=range(.23,.69),drop=length*range(.4,1.14),off=k*.115;
          const tone=rnd()<.53?0x597a31:0x466534;
          for(let j=1;j<=6;j++){
            const f=j/6,side=off+.098*sin(8*f+off*1.2),reach=curl+b*.39+f*.16;
            const X=root[0]+reach*dx+side*dz,Y=root[1]-f*drop,Z=root[2]+reach*dz-side*dx;
            const next=[X,Y,Z],d=range(.12,.29)*(j%2?1:-1);
            growth.tri(last,next,[X+dz*d+dx*.12,Y-.11,Z-dx*d+dz*.12],shade(tone,.65),tone,shade(tone,1.45));
            last=next
          }
        }
      }
    }
    if(w>.68){
      const k=range(.24,.68),u=range(-.96,.96)*w;
      const top=outcrop(x+dz*u+dx*b*.34,y+h*range(-.65,.23),z-dx*u+dz*b*.34,dx,dz,w*k,h*k,b*k);
      if(y>96&&rnd()<.13)clump(top,range(.23,.76),dx,dz)
    }
  }
  // Pick up the folded walls farther downriver in the 21 m cross-bridge view.
  for(let i=0;i<2800;i++){
    const x=range(19,92),z=range(2,86),y=ground(x,z);
    if(y<89.4||y>143)continue;
    const gx=ground(x-.64,z)-ground(x+.64,z),gz=ground(x,z-.64)-ground(x,z+.64),m=Math.hypot(gx,gz);
    if(m<.18||y>94&&m<1.8)continue;
    const dx=gx/m,dz=gz/m;
    const w=range(.44,2.48)*(y<94?.51:1);
    const tip=outcrop(x,y,z,dx,dz,w,w*range(.72,1.8),w*range(.44,1.05));
    if(y>93&&rnd()<.47)clump(tip,w*.83,dx,dz)
  }
  shell.bake(decor,material);
  growth.bake(decor,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:worldVert,
    fragmentShader:GLSL+siteLight+`
       varying vec3 wp,hue;
       void main(){
         float cut=N(wp.xz*12.+wp.y*14.);
         if(cut<.34)discard;
         float sun=siteSun(wp+vec3(0.,.15,0.));
         vec3 c=hue*(.33+.39*cut+.31*smoothstep(100.,146.,wp.y)+.39*sun)*vec3(.92,.94,.81);
         c+=vec3(.012,.023,.032);
         gl_FragColor=vec4(grade(c,length(wp-cameraPosition),wp.y),1.);
       }`}));
}

// A woven mesh with a real sag profile. Filter the fine diamond pattern
// in screen space so the far end reads as a thin veil rather than a grid.
function lynnWire({spanStart,spanEnd,pos,decor,U,T,Batch}){
  const net=new Batch(),rope=new Batch(),clamps=new Batch();
  for(const side of [-1,1]){
    let prev;
    const n=Math.ceil((spanEnd-spanStart)/.39);
    for(let i=0;i<=n;i++){
      const s=mix(spanStart,spanEnd,i/n);
      const j=net.point(pos(s,.77*side,.04),0xffffff,s,.04);
      net.point(pos(s,.77*side,1.143),0xffffff,s,1.143);
      if(i)net.ix.push(j-2,j-1,j,j,j-1,j+1);
      const base=rope.vertices.length/3;
      for(let k=0;k<=14;k++){
        const a=TAU*k/14;
        rope.point(pos(s,side*.77+.034*cos(a),1.15+.034*sin(a)),0x34393a,s,a);
        if(i&&k){const p=base+k;rope.ix.push(p-16,p-1,p,p,p-15,p-16)}
      }
      if(prev!==undefined&&i%4===0)clamps.rod(pos(s-.019,side*.77,1.15),pos(s+.019,side*.77,1.15),.038,0x7a807d,.038,12);
      prev=s;
    }
  }
  clamps.bake(decor,mat(U,'HARDWARE',true));
  const mesh=net.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
    transparent:true,depthWrite:false,fragmentShader:GLSL+`
    varying vec3 wp; varying vec2 coord;
    void main(){
      vec2 p=vec2(coord.x/.087,coord.y/.105);
      vec2 f=vec2(p.x+p.y,p.x-p.y);
      vec2 a=max(vec2(.001),fwidth(f));
      vec2 l=1.-smoothstep(vec2(.032)-a*.54,vec2(.032)+a*.54,abs(fract(f)-.5));
      l=mix(l,vec2(.064),smoothstep(vec2(.09),vec2(.64),a));
      float alpha=1.-(1.-l.x)*(1.-l.y);
      if(alpha<.015)discard;
      vec3 c=mix(vec3(.088,.103,.116),vec3(.346,.374,.358),.5+.5*sin(6.283*(p.x-p.y*.24)));
      gl_FragColor=vec4(grade(c,length(cameraPosition-wp),wp.y),.92*alpha);
    }`}));
  mesh.renderOrder=12;
  rope.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
    fragmentShader:GLSL+siteLight+`
    varying vec3 wp,hue; varying vec2 coord;
    void main(){
      float turn=coord.y*6.-coord.x*104.;
      float braid=.5+.5*cos(turn);
      float wire=.5+.5*cos(turn*5.+sin(turn)*.55);
      float d=length(cameraPosition-wp);
      float sky=.5+.5*sin(coord.y+.27*sin(turn));
      vec3 c=hue*(.33+.55*sky+.34*siteSun(wp+vec3(0.,.08,0.)));
      c*=mix(.68+.39*braid+.185*wire,1.,smoothstep(1.,4.,d));
      c+=vec3(.245,.289,.309)*pow(sky,12.)*(.41+.48*braid);
      gl_FragColor=vec4(grade(c,d,wp.y),1.);
    }`}));
}
