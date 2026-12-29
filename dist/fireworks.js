// English Bay street frontage. Dimensions in metres, illustrative rather than surveyed.
function buildBayFrontage({decor,U,ground,T,Batch,mat}){
  const architecture=new Batch(),glass=new Batch(),street=new Batch(),curb=new Batch();
  const finish=mat(U,'OBJECT',true);
  const blocks=[
    // centre X, Z, depth, frontage, storeys, glass, perimeter trim
    [95,-193,27,29,11,0x62888f,0xe0d9c7],
    [108,-155,27,32,19,0x60859a,0x565957],
    [89,-118,24,27,13,0x497484,0xdbd8c9],
    [102,-79,29,32,17,0x779ba1,0x3c4f56],
    [88,-42,24,24,9,0x596e79,0xb19a86],
    [100,-7,26,30,16,0x688b94,0xd7d4be],
    [94,31,24,23,12,0x5a798a,0x394c53]
  ];
  function facade(cx,cz,w,d,y,n,h,tint,trim,style){
    const top=y+n*h;
    architecture.box(cx,y+n*h/2,cz,w-.25,n*h,d-.25,0x273642);
    for(const axis of [0,1])for(const side of [-1,1]){
      const span=axis?w:d,half=(axis?d:w)*.5;
      const cols=Math.round(span/(style===1?1.52:1.85));
      const pt=(u,v,out=0)=>axis?[cx+u,v,cz+side*(half+out)]:[cx+side*(half+out),v,cz+u];
      const N=axis?[0,0,side]:[side,0,0];
      const j=glass.point(pt(-span/2,y),tint,0,0,N);
      glass.point(pt(span/2,y),tint,cols,0,N);
      glass.point(pt(span/2,top),tint,cols,n,N);
      glass.point(pt(-span/2,top),tint,0,n,N);
      glass.ix.push(j,j+1,j+2,j,j+2,j+3);
      const beam=(u,v,width,height,depth,color)=>architecture.box(...pt(u,v,depth*.39),axis?width:depth,height,axis?depth:width,color);
      for(let c=0;c<=cols;c++){
        const end=c===0||c===cols,major=end||c%[4,3,2][style]===0;
        const deep=major&&style!==2;
        beam((c/cols-.5)*span,(top+y)*.5,end?.34:deep?.19:.064,top-y+.14,deep?.47:.12,major?trim:0x455761);
      }
      for(let k=0;k<=n;k++){
        const ledge=style===2||k===n||k===0;
        beam(0,y+k*h,span+.3,ledge?.235:.102,ledge?.52:.14,ledge?trim:0x343e46);
        if(k<n&&style===2)beam(0,y+k*h+.17,span+.21,.064,.41,0x252e33);
      }
    }
    architecture.box(cx,top+.14,cz,w+.7,.29,d+.7,trim);
    return top;
  }
  blocks.forEach(([x,z,w,d,n,tint,trim],i)=>{
    const y=ground(x-w*.5-3,z)+.2;
    architecture.box(x,y-2.2,z,w+5,4.4,d+3,0x716b61);
    const sill=facade(x,z,w+3,d+2,y,1,4.7,0x304858,0x817464,1);
    const roof=facade(x,z,w,d,sill,n,3.35,tint,trim,i%3);
    architecture.box(x,roof+1.8,z,w*.49,3.4,d*.41,0x616864);
    architecture.box(x,roof+3.55,z,w*.5,.2,d*.43,0x333d40);
    architecture.box(x-w/2-2.6,y+3.65,z,4.8,.27,d*.59,0x283942);
    architecture.box(x-w/2-5,y+3.62,z,.15,.15,d*.59,0xc3965b);
    // A raised entry terrace and stone planters tie the lobby to the slope.
    architecture.box(x-w/2-3,y-.2,z,6.6,.4,d+2,0xaea599);
    for(let k=0;k<5;k++)architecture.box(x-w/2-6.4-k*.41,y-.15-k*.154,z,.46,.29,5.1,0xafa999);
    for(const sign of [-1,1]){
      const edge=z+sign*(d*.25+1.55);
      architecture.box(x-w/2-5.38,y+.28,edge,1.65,.59,d*.5-3,0x918376);
      architecture.box(x-w/2-5.38,y+.57,edge,1.8,.1,d*.5-2.88,0xc4bcb0);
      for(let k=0;k<12;k++){
        const r=.61+.16*sin(k*18.1+i);
        architecture.rod([x-w/2-5.3,y+.55,edge+(k-5.5)*(d*.5-3.7)/12],
                         [x-w/2-5.3,y+1.23+.16*cos(k*1.4),edge+(k-5.5)*(d*.5-3.7)/12],
                         r,k%2?0x415835:0x586837,r*.72,6,true);
      }
      architecture.box(x-w/2-4.2,y+1.75,z+sign*d*.24,.31,3.7,.31,0x454c50);
      architecture.box(x-w/2-2,y+1.5,z+sign*1.22,.18,3.1,.16,0xc8bfaa);
    }
  });
  architecture.bake(decor,finish);
  // Reflections track the view direction. Vary blinds and occupancy independently
  // per bay and floor, with derivative filtering at oblique viewing angles.
  glass.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
    fragmentShader:GLSL+`
    varying vec3 wp,vNormal,hue;
    varying vec2 coord;
    void main(){
      vec3 V=normalize(cameraPosition-wp),R=reflect(-V,vNormal);
      vec2 cell=floor(coord),uv=fract(coord),aa=min(vec2(.4),fwidth(coord)*.65);
      float room=N(cell+floor(hue.rb*153.)+.5),row=N(vec2(.5,cell.y+.5));
      float angle=atan(R.z,R.x)+.003*(room-.5);
      float hill=.112+.047*cos(12.*angle)+.147*fnoise(vec2(angle*7.,9.));
      vec3 sky=mix(vec3(.87,.88,.83),vec3(.17,.41,.69),smoothstep(0.,.7,R.y));
      sky+=.25*smoothstep(.43,.71,fnoise(R.xz*4./max(.16,R.y+.08)));
      vec3 reflection=mix(vec3(.17,.26,.32),sky,smoothstep(hill-.014,hill+.01,R.y));
      float tree=.082+.14*fnoise(vec2(angle*23.,R.y*6.));
      reflection=mix(vec3(.085,.16,.155)+.06*row,reflection,smoothstep(tree-.018,tree+.005,R.y));
      float grazing=pow(1.-abs(dot(V,vNormal)),3.);
      vec3 c=mix(hue*(.19+.34*row+.31*room),reflection*vec3(.68,.86,.94),.39+.34*grazing);
      float blinds=smoothstep(.63,.79,room)*smoothstep(1.-.82*row-aa.y,1.-.82*row+aa.y,uv.y);
      c=mix(c,vec3(.61,.62,.55),blinds*.64);
      float panel=1.-smoothstep(.167-aa.y,.167+aa.y,uv.y);
      float edge=min(uv.x,1.-uv.x);
      c*=.79+.21*smoothstep(.0,.115+aa.x,edge);
      c*=.68+.32*smoothstep(0.,.21+aa.y,1.-uv.y);
      c=mix(c,hue*.44,panel*.86);
      float lamp=step(.715,room)*(.4+.6*row)*(1.-panel)*(.52+.48*smoothstep(.72,.94,uv.y));
      c=grade(c,length(cameraPosition-wp),wp.y);
      c+=lamp*(night+.31*lightMix)*mix(vec3(1.,.69,.36),vec3(.62,.83,1.),step(.91,room));
      gl_FragColor=vec4(c,1.);
    }`}));
  // Both tire tracks, the asphalt and the kerbs follow the same road profile.
  const laneY=z=>ground(50,z)+.048;
  for(let z=-170;z<48;z++){
    const strip=(batch,x1,x2,y1,y2,col)=>{
      batch.quad([x1,laneY(z)+y1,z],[x1,laneY(z+1)+y1,z+1],
                 [x2,laneY(z+1)+y2,z+1],[x2,laneY(z)+y2,z],col);
    };
    strip(street,47.2,54.4,0,0,0x494c4e);
    if((z+200)%8<3)strip(curb,50.743,50.857,.014,.014,0xe8b452);
    for(let side of [-1,1]){
      const x=50.8+side*3.6;
      strip(curb,x-side*.35,x-side*.24,.014,.014,0xede4cd);
      strip(curb,x,x,0,.143,0x817d71);
      strip(curb,x,x+side*.24,.143,.143,0xc2bbaa);
      strip(curb,x+side*.24,x+side*1.55,.132,.118,z%3?0x9f9d93:0xa6a299);
      strip(curb,x+side*1.55,x+side*1.55,-.18,.118,0x88877c);
    }
  }
  curb.bake(decor,finish);
  street.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
    fragmentShader:GLSL+siteLight+`
    varying vec3 wp,hue;
    void main(){
      float d=length(wp-cameraPosition);
      float grainy=.85+.21*N(wp.xz*87.)+.13*fnoise(wp.xz*.88);
      float rut=abs(abs(abs(wp.x-50.8)-1.8)-.78);
      vec3 c=hue*grainy*(.85+.15*smoothstep(.0,.43,rut));
      c=mix(c,vec3(.33,.39,.44),rain*.46);
      gl_FragColor=vec4(grade(siteShade(wp,d,c),d,wp.y),1.);
    }`}));
  return laneY;
}

// Low draw-call traffic. Body sections are lofted from bumper to bumper.
// The local -Z axis points forward. All dimensions are in metres.
function bayTraffic(ctx,lampMat,addGlow,laneY){
  const {T,U,Batch,decor}=ctx;
  const windowMat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
    fragmentShader:GLSL+`
    varying vec3 wp,vNormal,hue;
    varying vec2 coord;
    void main(){
      vec3 V=normalize(cameraPosition-wp),n=normalize(vNormal);
      vec3 R=reflect(-V,n);
      float ridge=.19+.14*fnoise(R.xz*12.);
      float branches=fnoise(R.xz*15.+wp.xz*.017);
      vec3 reflected=mix(vec3(.063,.136,.18),vec3(.41,.61,.72),smoothstep(ridge-.02,ridge+.14,R.y));
      reflected*=.46+.68*smoothstep(.29,.63,branches);
      vec3 c=mix(hue*.47,reflected,.37+.47*pow(1.-abs(dot(n,V)),1.4));
      c*=mix(.54,1.,smoothstep(.0,.12,coord.y));
      gl_FragColor=vec4(grade(c,length(cameraPosition-wp),wp.y),1.);
    }`});
  const paintMat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,
    fragmentShader:GLSL+siteLight+`
    varying vec3 wp,vNormal,hue;
    varying vec2 coord;
    void main(){
      vec3 V=normalize(cameraPosition-wp),n=normalize(vNormal);
      if(dot(V,n)<0.)n=-n;
      vec3 r=reflect(-V,n);
      float d=length(cameraPosition-wp);
      float rim=pow(1.-abs(dot(n,V)),3.);
      vec3 sky=mix(vec3(.045,.076,.086),vec3(.72,.84,.96),smoothstep(.02,.21,r.y));
      sky*=.75+.28*fnoise(6.*r.xz);
      float sun=pow(max(0.,dot(r,normalize(vec3(-.8,.75,.37)))),32.);
      vec3 c=hue*(.62+.3*n.y+.26*abs(n.x))+(sky*(.078+.34*rim)+sun*.7)*smoothstep(.105,.27,length(hue));
      c*=mix(.69,1.,siteSun(wp));
      c*=.97+.13*sin(2.9*n.y);
      gl_FragColor=vec4(grade(c,d,wp.y),1.);
    }`});
  const shadowMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:worldVert,
    fragmentShader:`varying vec2 coord;void main(){
      vec2 q=abs(coord*2.-1.);
      float a=1.-smoothstep(.63,1.,max(q.x,q.y));
      gl_FragColor=vec4(.009,.012,.02,.78*a);
    }`});
  const cars=[];
  const colors=[0xd6d8d2,0x205268,0x965141,0x384457,0xebe7df,0x54736b,0x883026,0x81888a];
  colors.forEach((col,i)=>{
    const wagon=i%3===1, tall=wagon?.17:0,grp=new T.Group(),body=new Batch(),windows=new Batch(),lights=new Batch(),wheels=[];
    grp.userData.noBake=true;
    const black=0x141b20,chrome=0xbac1c1,glass=0x1e3745;
    const profile=[[-2.26,.69,.72],[-2.17,.835,.79],[-1.9,.90,.86],[-1.31,.936,.928],[-.78,.93,.97],
      [.24,.93,.985],[1.39,.935,1.035],[1.94,.89,1.01],[2.17,.83,.976],[2.233,.72,.89]];
    const cross=([z,w,h])=>[[-w*.92,.215,z],[-w,.37,z],[-w,h-.12,z],[-w*.95,h-.038,z],[-w*.81,h,z],
      [w*.81,h,z],[w*.95,h-.038,z],[w,h-.12,z],[w,.37,z],[w*.92,.215,z]];
    const rings=profile.map(cross);
    for(let k=1;k<rings.length;k++)for(let j=0;j<9;j++)
      body.quad(rings[k-1][j],rings[k][j],rings[k][j+1],rings[k-1][j+1],j===0||j===8?shade(col,.55):col);
    for(let k of [0,rings.length-1])for(let j=1;j<9;j++)body.tri(rings[k][0],rings[k][j],rings[k][j+1],col);
    const roofY=1.45+tall,back=wagon?1.48:1.01,tail=wagon?1.92:1.73;
    for(const sign of [-1,1]){
      const a=[sign*.831,.933,-1.0],b=[sign*.656,roofY,-.29],c=[sign*.65,roofY-.02,back],d=[sign*.823,1.001,tail];
      windows.quad(a,d,c,b,glass,0x335167);
      body.rod(a,b,.043,col,.052,6);body.rod(b,c,.046,col,.046,6);
      body.rod(c,d,.079,col,.118,6);body.rod(a,d,.024,chrome,.022,6);
      body.rod([sign*.835,.966,.355],[sign*.663,roofY,.355],.05,black,.052,5);
      body.box(sign*.977,.993,-.685,.208,.109,.177,black);
      body.box(sign*.994,1.03,-.69,.194,.065,.17,col);
      for(const z of [.18,1.19])body.box(sign*.941,.798,z,.024,.04,.176,chrome);
      body.box(sign*.937,.59,.34,.012,.574,.012,shade(col,.45));
      body.box(sign*.922,.23,.01,.07,.106,1.97,black);
      for(const z of [-1.36,1.36]){
        const axle=(x,r,color,w,sides)=>body.rod([sign*(x-w),.332,z],[sign*x,.332,z],r,color,r,sides,true);
        axle(.962,.346,0x0b1015,.237,24);
        axle(.974,.231,chrome,.02,20);
        axle(.98,.194,0x333941,.015,20);
        axle(.993,.068,0xc1c7c6,.024,10);
        const spokes=new Batch();
        for(let j=0;j<6;j++){
          const f=j*TAU/6;
          spokes.rod([sign*.988,.048*sin(f),.048*cos(f)],[sign*.988,.205*sin(f+.12),.205*cos(f+.12)],.028,chrome,.014,4);
        }
        const rim=spokes.bake(grp,paintMat);
        rim.position.set(0,.332,z);rim.userData.noBake=true;wheels.push(rim);
        for(let j=0;j<10;j++){
          const arch=k=>[sign*.952,.33+.371*sin(k*PI/10),z+.371*cos(k*PI/10)];
          body.rod(arch(j),arch(j+1),.029,black,.029,4);
        }
      }
      const sx=sign*.595;
      body.box(sx,.634,-2.253,.326,.133,.058,0xdbe6ee);
      body.box(sx,.674,-2.29,.322,.033,.036,0xfff7e2);
      body.box(sx,.734,2.228,.327,.151,.075,0xb91d18);
      body.box(sx,.754,2.27,.286,.028,.018,0xff6952);
      addGlow(lights,[sx,.66,-2.3],.63,0xfff3cf);
      addGlow(lights,[sx,.745,2.29],.5,0xff3013);
    }
    windows.quad([-.821,.92,-1.015],[.821,.92,-1.015],[.66,roofY,-.29],[-.66,roofY,-.29],glass,0x527282);
    windows.quad([-.817,.998,tail],[.817,.998,tail],[.65,roofY-.02,back],[-.65,roofY-.02,back],glass,0x3e5968);
    body.quad([-.679,roofY,-.3],[.679,roofY,-.3],[.674,roofY-.02,back],[-.674,roofY-.02,back],col);
    body.box(0,.555,-2.27,.812,.26,.065,black);
    for(let k=0;k<3;k++)body.box(0,.47+k*.077,-2.307,.79,.016,.013,0x798183);
    for(let s of [-1,1]){
      body.box(0,.318,s*2.225,1.43,.137,.097,black);
      body.box(0,.507,s*2.327,.373,.143,.028,0xe9e7d5);
    }
    windows.bake(grp,windowMat).userData.noBake=true;
    const b=body.bake(grp,paintMat);b.userData.noBake=true;
    const lightsMesh=lights.bake(grp,lampMat);lightsMesh.userData.noBake=true;lightsMesh.renderOrder=22;
    const shadePlane=new Batch();
    shadePlane.quad([-1.36,.031,-2.68],[1.36,.031,-2.68],[1.36,.031,2.68],[-1.36,.031,2.68],0);
    const sh=shadePlane.bake(grp,shadowMat);sh.userData.noBake=true;
    decor.add(grp);
    // Equal speeds within each lane prevent faster cars passing through slower ones.
    const dir=i%2?1:-1, lane=dir===1?49:52.6;
    grp.rotation.order='YXZ';grp.rotation.y=dir===1?PI:0;
    cars.push(t=>{
      const travel=t*(dir===1?8.6:9.2);
      for(const rim of wheels)rim.rotation.x=-travel/.346;
      const z=-156+((dir*travel+Math.floor(i/2)*48+(dir===1?88:65))%192+192)%192;
      const front=laneY(z+dir*1.36),rear=laneY(z-dir*1.36);
      grp.position.set(lane,(front+rear)*.5,z);
      grp.rotation.x=atan2(front-rear,2.72);
      lightsMesh.visible=U.night.value>.04||U.lightMix.value>.25;
    });
  });
  return t=>{for(const animate of cars)animate(t)};
}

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
  // Anchor lights follow the original hull's roll. Each cabin has a
  // warm window at the companionway and a single small masthead light.
  const cabins=[];
  for(const sb of decor.children.filter(n=>n.userData.sailingLight)){
    const glow=new Batch();
    addGlow(glow,[0,11.26,0],.62,0xdff4ff);
    for(let s of [-1,1])addGlow(glow,[s*.927,1.42,1.11],.71,0xffbd60);
    addGlow(glow,[0,1.13,-3.72],.36,0xffebce);
    const lit=glow.bake(sb,lampMat);
    lit.userData.noBake=true;lit.renderOrder=22;cabins.push(lit)
  }
  animations.push(()=>{for(const light of cabins)light.visible=U.night.value>.095||U.lightMix.value>.73});
  let updateTraffic;
  const items = [], LAUNCH = 0.72, PERIOD = 9.6, fwRoot = new T.Group();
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
    const roadHeight=buildBayFrontage(ctx);
    updateTraffic=bayTraffic(ctx,lampMat,addGlow,roadHeight);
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
    // Fan from the barge, then paired rings and a cascading finale.
    const PTS=192;
    const gold=[4.6,2.7,.64],jade=[.38,3.8,2.35],rose=[4.5,.5,1.35],
          sky=[.54,2.32,4.9],violet=[2.15,.84,4.2],pearl=[3.9,3.6,2.8];
    const shells=[
      // cue, lateral spread, altitude, speed, primary, heart, shape
      [0,0,77,33,gold,pearl,'willow'],
      [.67,64,58,22,sky,pearl,'ring'],[1.04,-61,59,22,rose,gold,'ring'],
      [1.93,17,92,31,violet,sky],[2.55,93,52,18,jade,gold],
      [3.05,-48,64,27,sky,pearl,'willow'],[3.42,60,71,26,rose,gold],
      [4.06,6,94,30,gold,pearl,'ring'],[4.92,94,51,19,sky,rose],
      [5.52,-60,49,19,jade,gold],[6.08,6,84,35,rose,sky,'willow'],
      [6.64,100,61,21,violet,pearl],[6.81,-68,65,24,rose,pearl],
      [7.18,51,81,27,gold,pearl,'willow'],[7.52,-13,92,30,sky,gold,'ring'],
      [8.31,25,54,18,jade,pearl]
    ].map(([cue,oz,y,spd,cA,cB,shape])=>({
      cue,oz,y,spd,cA,cB,shape,inner:shape!=='ring',grav:shape==='willow'?9.4:5.2,
      drag:.56,trail:shape==='willow'?.56:.28,discR:spd*1.48,disc:cA.map(v=>v*.24)
    }));
    const starVS = `attribute vec3 aCol;attribute vec2 aSeed;uniform float uAge,uLaunch,uGrav,uDrag,uTrail,uVis;
      varying vec3 vC;varying float vA;void main(){
      float b=uAge-uLaunch;if(b<0.||b>2.88||uVis<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
      float bs=max(0.,b-aSeed.y*uTrail);
      vec3 disp=position*((1.-exp(-uDrag*bs))/uDrag)+vec3(0.,-.5*uGrav*bs*bs,0.);
      vec4 mv=modelViewMatrix*vec4(disp,1.);gl_Position=projectionMatrix*mv;
      float tw=.74+.26*sin(uAge*22.+aSeed.x*62.83);
      float fade=(1.-smoothstep(.85,2.88,b))*(1.-.94*aSeed.y)*tw*uVis;
      gl_PointSize=clamp((2.4+1.6*aSeed.x)*(1.-.32*b/2.88)*720./max(12.,-mv.z),2.2,38.);
      vC=mix(aCol,aCol*vec3(1.12,.72,.46),smoothstep(.75,2.45,b));vA=fade;}`;
    const starFS = `varying vec3 vC;varying float vA;void main(){
      if(vA<=.002)discard;vec2 q=gl_PointCoord*2.-1.;float r2=dot(q,q);if(r2>1.)discard;
      float core=exp(-r2*14.)+.55*exp(-r2*3.4);gl_FragColor=vec4(vC*core*vA,core*vA);}`;
    const cometVS = `attribute vec2 aIdx;uniform float uAge,uLaunch,uH,uVis,uOffset;varying float vA;void main(){
      float t=aIdx.x,lag=t*0.036,u=(uAge-lag)/uLaunch;
      if(u<0.||u>1.||uAge>uLaunch+.08||uVis<=0.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
      float e=1.-pow(1.-u,1.65);vec3 p=vec3(sin(u*5.5)*1.1*u,e*uH,cos(u*4.1)*.6*u+uOffset*u);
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
      const sh = shells[sIdx], baseX = -190, baseZ = 38 + sh.oz, burstY = sh.y;
      const sPos = new Float32Array(PTS * 3), sCol = new Float32Array(PTS * 3), sSeed = new Float32Array(PTS * 2);
      const lPos = new Float32Array(PTS * 6), lCol = new Float32Array(PTS * 6), lSeed = new Float32Array(PTS * 4);
      for (let i = 0; i < PTS; i++) {
        const y0 = 1 - (i / (PTS - 1)) * 2, rr = Math.sqrt(Math.max(0, 1 - y0 * y0));
        const th = ga * i + fh(i, sIdx * 17) * 0.25, inner = sh.inner && i % 3 === 0;
        const vMag = sh.spd * (inner ? 0.56 : 0.88 + fh(i, sIdx * 31) * 0.24);
        let vx = Math.cos(th) * rr * vMag, vy = y0 * vMag, vz = Math.sin(th) * rr * vMag;
        if(sh.shape==='ring'){
          const radius=sh.spd*(i%3===0?.64:1)*(.96+.08*fh(i,7));
          vx=.18*radius*Math.sin(th);vy=radius*Math.cos(th);vz=radius*Math.sin(th);
        }
        const col = inner ? sh.cB : (i % 5 === 0 ? sh.cB : sh.cA);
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
      const cu = { uOffset:{value:sh.oz}, uAge: { value: 0 }, uLaunch: { value: LAUNCH }, uH: { value: burstY - (waterY + 2.6) }, uVis: { value: 0 } };
      const comet = new T.Points(cGeo, new T.ShaderMaterial({ ...blendAdd, uniforms: cu, vertexShader: cometVS, fragmentShader: cometFS }));
      comet.position.set(baseX, waterY + 2.6, 38); comet.frustumCulled = false; comet.renderOrder = 24; comet.userData.noBake = true;
      const fGeo = new T.BufferGeometry();
      fGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3));
      const fu = { uAge: { value: 0 }, uLaunch: { value: LAUNCH }, uVis: { value: 0 }, uCol: { value: new T.Color(...sh.cA.map(v => v * 0.45)) } };
      const flash = new T.Points(fGeo, new T.ShaderMaterial({ ...blendAdd, uniforms: fu, vertexShader: flashVS, fragmentShader: flashFS }));
      flash.position.set(baseX, burstY, baseZ); flash.frustumCulled = false; flash.renderOrder = 25; flash.userData.noBake = true;
      const du = { uCol: { value: new T.Color(...sh.disc) }, uTime: { value: 0 }, uGlow: { value: 0 } };
      const disc = new T.Mesh(new T.CircleGeometry(sh.discR, 36), new T.ShaderMaterial({ ...blendAdd, side: T.DoubleSide, uniforms: du, vertexShader: discVS, fragmentShader: discFS }));
      disc.rotation.x = -PI * 0.5; disc.position.set(baseX, waterY + 0.08, baseZ); disc.renderOrder = 15; disc.userData.noBake = true;
      fwRoot.add(disc, comet, lines, stars, flash);
      items.push({ sh, su, cu, fu, du, stars, lines, comet, flash, disc });
    }
    decor.add(fwRoot);
  } finally {
    if (setSeed && savedSeed !== null) setSeed(savedSeed);
  }
  animations.push((t) => {
    updateTraffic(t);
    if (barge) {
      barge.position.y = waterY + 0.05 * sin(t * 1.1);
      barge.rotation.z = 0.014 * sin(t * 0.85);
    }
    const nv = U.night.value, vis = nv > 0.22;
    fwRoot.visible = vis;
    const glow=U.bayGlow.value;
    glow.forEach(v=>v.set(0,0,0,0));
    if (!vis) return;
    let slot=0;
    const uVis = clamp((nv - 0.22) / 0.33, 0, 1);
    for (const it of items) {
      const age = ((t - it.sh.cue) % PERIOD + PERIOD) % PERIOD;
      const b = age - LAUNCH;
      it.comet.visible=b<.08;
      it.flash.visible=b>=0&&b<=.45;
      it.lines.visible=it.stars.visible=b>=0&&b<2.88;
      it.disc.visible=b<2.88;
      if(b>=2.88)continue;
      it.su.uAge.value = age; it.su.uVis.value = uVis;
      it.cu.uAge.value = age; it.cu.uVis.value = uVis;
      it.fu.uAge.value = age; it.fu.uVis.value = uVis;
      const bGlow = b >= 0 && b < 2.88 ? Math.exp(-b * 0.56) * Math.min(1, b / 0.12) : (age < LAUNCH ? 0.22 * (age / LAUNCH) : 0);
      if(b>=0&&b<2.2&&slot<glow.length){
        const strength=.17*bGlow*uVis;
        const [r,g,b0]=it.sh.cA;
        glow[slot++].set(r*strength,g*strength,b0*strength,38+it.sh.oz);
      }
      it.du.uTime.value = t; it.du.uGlow.value = bGlow * uVis;
    }
  });
}

