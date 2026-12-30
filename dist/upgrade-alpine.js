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
    // A fallen cedar reaches from the rocky margin into the shallows.
    for(const [x,z,yaw,len] of [[8,-126,-1.25,1.2],[-10,-131,-.31,.63],[-12,-129,.68,.63]]){
      logs.addGeometry(alp.driftwood_log,x,Math.max(1212.31,ground(x,z)+.06),z,yaw,len,.76,.81);
    }
    // Low split cedar boardwalk. The same local frame drives the free walk.
    const { waterY, decor, U, Batch, mat, leaves } = ctx;
    const boards=new Batch(),angle=.29,cs=Math.cos(angle),sn=Math.sin(angle);
    const x0=2.5,z0=-141.5,pitch=.32,count=55,length=pitch*count;
    const deck=Math.max(ground(x0,z0)+.09,waterY+.43);
    const pt=(u,s,h)=>[x0+u*cs-s*sn,deck+h,z0+u*sn+s*cs];
    for(const side of [-1,1]){
      const u=side*.67;
      logs.box(...pt(u,length/2,-.18),.16,.21,length,0x705038,angle);
      for(let i=0;i<=8;i++){
        const s=.18+i*(length-.36)/8,[x,,z]=pt(u,s,0);
        const bottom=Math.min(ground(x,z)-.42,waterY-.27);
        logs.rod([x,bottom,z],pt(u,s,-.18),.119,0x47392a,.113,8);
        logs.rod([x,bottom,z],[x,waterY+.12,z],.123,0x33372a,.122,8);
        if(side===1)logs.box(...pt(0,s,-.285),1.58,.15,.15,0x584331,angle);
      }
    }
    for(let j=0;j<count;j++){
      const s=(j+.5)*pitch,w=R(.868,.904),t=R(-.005,.005);
      const tint=shade(0xb0926f,R(.75,1.09));
      logs.box(...pt(0,s,t-.049),w*2,.09,pitch-.014,0x75543b,angle);
      const top=(u,k)=>pt(u*w,s+k*(pitch-.014)/2,t);
      boards.quad(top(-1,1),top(1,1),top(1,-1),top(-1,-1),tint,shade(tint,.92));
    }
    // Keep the view over the low deck open. Short mooring piles sit
    // outside the walking surface. Their wet ends stop at the waterline.
    for(const side of [-1,1]){
      for(const s of [6.45,11.17,15.2,17.3]){
        const u=side*.969,[x,,z]=pt(u,s,0);
        const h=R(.22,.32),r=R(.084,.108),foot=Math.min(waterY-.38,ground(x,z)-.38);
        logs.rod([x,foot,z],pt(u,s,h),r,0x877460,r*.91,12,true);
        logs.rod([x,foot,z],[x,waterY+.073,z],r*1.019,0x373d2f,r*1.01,12);
        const band=0x454540;
        solids.rod(pt(u,s,h-.096),pt(u,s,h-.058),r*.961,band,r*.956,12);
        solids.rod(pt(u,s,h),pt(u,s,h+.004),r*.89,0xbca389,r*.879,12,true);
        logs.box(...pt(0,s,-.196),2.015,.142,.147,0x645042,angle);
        solids.rod(pt(u*.94,s,-.18),pt(u*1.127,s,-.18),.026,band,.026,8,true);
      }
    }
    // Shore sedges fringe the shallows in small irregular colonies.
    for(const [u,s,size] of [[-6,8,1.2],[-3.2,12.8,.76],[4.1,7,1.35],[5.,14.4,1.12],[7.5,12.9,.87],[10.,9.7,.9]]){
      for(let j=0;j<66;j++){
        const [x,,z]=pt(u+R(-1.78,1.78)*size,s+R(-1.47,1.47)*size,0);
        const y=ground(x,z);
        if(y>waterY+.455||y<waterY-.18)continue;
        const scale=R(.55,1.27)*size;
        const tint=shade(R(0,1)<.32?0x938543:0x697633,R(.76,1.26));
        for(let k=0;k<11;k++){
          const a=R(0,TAU),dx=Math.cos(a),dz=Math.sin(a),h=R(.12,.46)*scale;
          const p=R(.015,.057),b=R(.047,.251)*scale,w=R(.0045,.012);
          const root=[x+dx*p,y-.065,z+dz*p];
          const left=[root[0]-w*dz,y+.013,root[2]+w*dx],right=[root[0]+w*dz,y+.013,root[2]-w*dx];
          const tip=[x+b*dx,y+h,z+b*dz];
          leaves.tri(left,right,tip,shade(tint,.49),tint,shade(tint,1.4));
          leaves.tri(left,root,right,tint);
        }
      }
    }
    boards.bake(decor,mat(U,'PLANKS',true));
    return (x,z)=>{
      const u=(x-x0)*cs+(z-z0)*sn,s=(z-z0)*cs-(x-x0)*sn;
      return Math.abs(u)<.87&&s>=0&&s<=length?deck+.09:null;
    };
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

// Shoreline deposits near the two trail ends. All positions are relative
// to the existing paths. Stay clear of the full Joffre boardwalk, including
// the approach to the first plank.
async function alpineShore({id,U,decor,ground,waterY,pos,L,roadDistance,firTree,heather,logs:wood}){
  const joffre=id==='joffre',scans=await scannedRocks(),stones=new Batch();
  const [cx,,cz]=pos(L),a=joffre?2.98:1.65,cs=cos(a),sn=sin(a);
  const r=habitatRandom(joffre?180933:180941);
  const pt=(u,s)=>[cx+u*cs+s*sn,cz+u*sn-s*cs];
  const board=(x,z)=>{
    if(!joffre)return false;
    const u=(x-2.5)*.9582+(z+141.5)*.286;
    return abs(u)<1.52&&z> -148&&z< -122;
  };
  const palette=[0x625c58,0x757677,0x8d8980,0x806f66,0x575a59,0x969188];
  const pick=list=>list[Math.floor(r(0,list.length))];
  function stone(x,z,w){
    const y=ground(x,z);
    if(y<waterY-.26*w||roadDistance(x,z)<w*.68+.97||board(x,z))return;
    const h=w*r(.34,.77),tone=shade(pick(palette),r(.84,1.23));
    stones.addGeometry(scans[pick([1,3,5,7,9,13,17])],x,y+h*.12,z,r(0,TAU),w,h,w*r(.47,1.02),tone);
  }
  function spit(u,s,scale){
    const [x,z]=pt(u,s);
    stone(x,z,scale);
    for(let j=0;j<19;j++){
      const rad=scale*r(.34,1.33),b=j*2.4;
      stone(x+rad*sin(b),z+rad*cos(b)*.57,scale*(.057+r(0,1)**3*.43));
    }
  }
  const bars=joffre?[[-4.91,5.83,1.19],[-5.89,4.97,1.49],[-3.8,6,1.36],[-5.26,8.24,1.92],
    [3.47,5.44,1.04],[4.72,5.6,1.63],[6.18,6.6,1.34],[6.36,9.1,1.96],[-7.8,13,1.58],[4.7,15,1.83]]:
    [[-3.78,4.09,.98],[-4.65,4.57,1.56],[-6.14,6.39,2.36],[-5.8,7.21,1.4],
      [4.48,5.66,1.92],[5.67,5.72,1.62],[4.4,7.24,1.12],[6,8.4,1.38],[11.9,4.3,2.2],[2.4,12.9,.88]];
  for(const args of bars)spit(...args);
  // A wet line of dark gravel with gaps left by wave action.
  for(let j=0;j<87;j++){
    const u=r(-16,16),s=r(3,22),[x,z]=pt(u,s);
    const h=ground(x,z)-waterY;
    if(h<-.15||h>.88||abs(u)<1.7)continue;
    const k=noise(.31*x,.39*z);
    if(k>.35)spit(u,s,r(.19,.7)*(.59+k));
  }
  // Bleached wood, with taper, exposed roots and short broken branches.
  // Both ends touch the beach, rather than following a flat water plane.
  function snag(u,s,angle,len,radius){
    const [x,z]=pt(u,s),[xe,ze]=pt(u+cos(angle)*len,s+sin(angle)*len);
    const a=[x,ground(x,z)+radius*.67,z],b=[xe,ground(xe,ze)+radius*.37,ze];
    const mx=(t,c=0,h=0)=>[mix(x,xe,t)-(ze-z)*c/len,mix(a[1],b[1],t)+h,mix(z,ze,t)+(xe-x)*c/len];
    let p=a;
    for(let j=0;j<6;j++){
      const t=(j+1)/6,end=mx(t,sin(3.14*t)*.095,radius*.47*sin(4*t));
      wood.rod(p,end,radius*(1.-.086*j),0xb99d78,radius*(.914-.086*j),7,j===0||j===5);
      p=end;
    }
    for(let j=0;j<12;j++){
      const t=r(.03,.88),dir=j%2?-1:1,limb=r(.12,.58),end=mx(t+.037,dir*limb,r(.06,.53));
      wood.rod(mx(t,.03,.06),end,radius*r(.21,.49),0x9a8264,.022,4);
      if(j%3===0)wood.rod(end,mx(t+.11,dir*(limb+.18),.36),.025,0x907455,.007,4);
    }
    for(let j=0;j<15;j++){
      const across=r(-.62,.62),top=mx(-r(.025,.14),across,r(.05,.87));
      wood.rod(a,top,radius*r(.23,.54),0x85694b,.026,4);
      wood.rod(top,[top[0]+across*.45,top[1]+r(-.28,.23),top[2]+r(-.25,.22)],.026,0x69553d,.005,3);
    }
  }
  if(joffre){
    snag(-4.66,8.28,2.36,4.8,.19);
    snag(8.75,12.2,2.86,4.28,.146);
  }else{
    snag(-4.83,6.17,2.07,4.6,.21);
    snag(3.29,9.34,.22,4.6,.155);
  }
  // Low sedge and firs frame the view without hiding the glacier.
  for(const [u,s,h] of (joffre?[[-6.2,4.87,7.9],[-5.9,5.89,3.8],[6.7,4.8,8.3],[7.7,7.4,5.2],[11.8,10.5,2.6]]:
      [[-6.9,5.93,8.3],[-7.34,7.08,6.37],[-8.9,9.7,4.7],[5.7,3.84,6.1],[7.4,5.4,2.94]])){
    const [x,z]=pt(u,s);
    if(ground(x,z)>waterY+.35)firTree(x,ground(x,z)-.14,z,h,'rimEdge');
  }
  for(let i=0;i<50;i++){
    const side=i%2?-1:1,u=r(3.1,12)*side,s=r(3.1,13.8);
    const col=pick([0x56652e,0x627130,0x87943d,0x6d7334,0x35552b]);
    for(let j=0;j<19;j++){
      const [x,z]=pt(u+r(-1.13,1.13),s+r(-.71,.71)),y=ground(x,z);
      if(y<waterY-.045||y>waterY+1.57||roadDistance(x,z)<1.4||board(x,z))continue;
      const h=r(.19,.54)*(.71+.62*noise(x*.37,z*.48));
      heather.push([x,y-.051,z,h,shade(col,r(.75,1.26)),0]);
    }
  }
  stones.bake(decor,boulderSurface(U,true,false,true));
}
