
// Additional scene data is decoded once per visit. Distances are in horizontal metres.
// East is +X, north is -Z. The vertical coordinate in this module is the source height.
const unpack=async b64=>{
 if(!b64)return null;
 const a=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
 const stream=new Blob([a]).stream().pipeThrough(new DecompressionStream("deflate"));
 return new Int16Array(await new Response(stream).arrayBuffer())
};
async function visit(d,U,gl){
 const [bare,top]=await Promise.all([unpack(d.dem),unpack(d.top)]);
 const {sz,sx,sy,ux,uy,len:L,coarse,id}=d;
 const has=k=>id===k,one=(...k)=>k.includes(id);
 const waterY=d.water??(has('lynn')?87:0);
 const forest=one('lynn','cove','light','joffre','lake','grouse','cypress');
 const glacier=one('lake','joffre');
 const town=one('bay','market'), alpine=one('grouse','cypress');
 const texName=has('market')?'TOWN':'PATH';
 const scene=new T.Scene(), animations=[],decor=new T.Group();scene.add(decor);
 const solids=new Batch(),stone=new Batch(),logs=new Batch(),leaves=new Batch(),fronds=new Batch(),trail=new Batch();
 const toVert=(x,y,z)=>[x,y,z];
 function at(x,z,source=bare){
  if(!source)return NaN;
  let a=x/sx+ux,b=z/sy+uy,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j;
  if(i<0||j<0||i>=sz-1||j>=sz-1)return NaN;
  let sum=0,w=0;
  for(let row=0;row<=1;row++)for(let col=0;col<=1;col++){
    let k=source[(j+row)*sz+i+col],m=(row?g:1-g)*(col?f:1-f);
    if(k!==-32768){sum+=m*k;w+=m}
  }
  return w>.025?d.offset+sum/(d.quant*w):NaN
 }
 const ground=(x,z)=>{
  const h=at(x,z);
  if(Number.isFinite(h))return h;
  if(has('market')&&z> -38&&x>-123&&x<45)return 3.66;
  return waterY-2
 };
 const knots=d.points.map(([x,n])=>[x,-n]),dist=[0];
 for(let i=1;i<knots.length;i++)dist.push(dist[i-1]+Math.hypot(knots[i][0]-knots[i-1][0],knots[i][1]-knots[i-1][1]));
 const plan=s=>{
   s=clamp(s,0,L);let k=1;while(k<dist.length-1&&dist[k]<s)k++;
   const u=clamp((s-dist[k-1])/(dist[k]-dist[k-1]));
   return [mix(knots[k-1][0],knots[k][0],u),mix(knots[k-1][1],knots[k][1],u)]
 };
 const head=(s,w=5)=>{let a=plan(s-w),b=plan(s+w);return atan2(b[0]-a[0],a[1]-b[1])};
 const spanStart=dist[1],spanEnd=dist[2],sag=a=>mix(151.95,143.67,a)-4.25*sin(PI*a);
 function height(s){
   if(has('lynn')){
    if(s>=spanStart&&s<=spanEnd)return sag((s-spanStart)/(spanEnd-spanStart));
    if(s<spanStart)return mix(151.67,151.95,s/spanStart);
    return mix(143.67,145.51,(s-spanEnd)/(L-spanEnd));
   }
   if(has('market'))return 4.13;
   const [x,z]=plan(s);return ground(x,z)+.09
 }
 function pos(s,off=0,extra=0){
    const [x,z]=plan(s),h=head(s,2);return [x+off*cos(h),height(s)+extra,z+sin(h)*off]
 }
 function width(s){
   if(has('lynn'))return s<spanStart||s>spanEnd?1.18:.8;
   return has('market')?2.3:has('bay')?1.8:has('cypress')?1.44:has('cove')?.72:.93
 }
 function roadDistance(x,z){
  let best=1e7;
  for(let i=1;i<knots.length;i++){
    let a=knots[i-1],b=knots[i],dx=b[0]-a[0],dz=b[1]-a[1];
    let s=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
    best=min(best,(x-a[0]-dx*s)**2+(z-a[1]-dz*s)**2)
  }
  return Math.sqrt(best)
 }
 const viewCenter=pos(L*.5);
 siteSetup(U,d,waterY,knots,viewCenter[1]);
 const landscape=new Batch(),boards=new Batch();
 const append=(x,z,y,far)=>{
   const h=ground(x+.95,z)-ground(x-.95,z),k=ground(x,z+.95)-ground(x,z-.95);
   const slope=1/Math.sqrt(1+.25*(h*h+k*k));
   let shadeN=clamp(.84+slope*.19+.19*(k-h*.74)*slope,.44,1.36)*(.88+.22*noise(x*.11,z*.11));
   let color=blend(0x425b33,0x859652,noise(x*.032,z*.032));
   if(has('cove')&&x<15&&x>-34&&z>-39&&z<42)color=blend(0x746a5d,0xac9b77,noise(x*.08,z*.08));
   if(has('light')&&y<20)color=blend(0x72736a,0xaf976f,noise(x*.09,z*.09));
   if(town)color=has('bay')?(x<42&&z<62?blend(0xae9470,0xe7c993,noise(x*.051,z*.041)):0x849353):0xae9a7b;
   if(has('cypress')&&y>=423&&y<=431&&z>-26&&z<68&&roadDistance(x,z)<6.5)color=0x78776c;
   if(glacier&&y-waterY<2.8)color=0x968772;
   if(has('lynn')&&y<113)color=0x57645b;
   if(slope<.72)color=blend(color,0x716d61,clamp((.77-slope)*2.6));
   if(far&&coarse){
     const a=glacier?1570:1330;
     color=blend(0x274b42,0x6d837d,ease(a-270,a+260,y));
     color=blend(color,0x73777a,ease(a,a+280,y));
     color=blend(color,0xeffaff,ease(a+290,a+520,y+(slope-.6)*235+noise(x*.01,z*.01)*94))
   }
   return landscape.point([x,y,z],shade(color,shadeN))
 };
 const range=coarse?184:199,step=coarse?2:1;
 let rowLen=range*2/step+1;
 function addGrid(x0,x1,z0,z1,k,far){
   const stride=(x1-x0)/k+1;
   for(let j=z0;j<=z1;j+=k)for(let i=x0;i<=x1;i+=k){
    const y=ground(i,j),ii=append(i,j,y,far);
    if(i===x0||j===z0)continue;
    if(far&&abs(i-k/2)<180&&abs(j-k/2)<180)continue;
    const a=ii-stride-1,b=a+1,c=ii-1;
    if(max(y,landscape.vertices[a*3+1],landscape.vertices[b*3+1],landscape.vertices[c*3+1])>=waterY-.48)
      landscape.ix.push(a,c,b,c,ii,b)
   }
 }
 seed=19871+d.zh.length*307;
 addGrid(-range,range,-range,range,step,false);
 if(coarse)addGrid(-2700,2700,-3900,3900,30,true);
 const geom=landscape.bake(scene,mat(U,'EARTH',true));
 geom.geometry.computeVertexNormals();
 const groundMat=geom.material;
 const skybox=sky(U,!has('lynn')&&!has('cypress'));skybox.frustumCulled=false;skybox.renderOrder=-100;scene.add(skybox);
 const lakeWater=createSiteWater(U,waterY,{d,ground});lakeWater.renderOrder=10;scene.add(lakeWater);
 if(has('lynn'))lakeWater.visible=false;
 const trailColor=has('cypress')?0xada899:has('bay')?0xbfb299:has('cove')?0xab9070:0xc09e72;
 const board=one('market','lynn');
 // Place the visible path just above the measured mesh. The map continues to use the original surface.
 const pathPoints=[];
 for(let s=0;s<L+.49;s+=.5)pathPoints.push(pos(min(L,s)));
 const basePath=(s,w,dy=0)=>{
   let p=pos(s,w,dy);
   if(!board)p[1]=max(p[1],ground(p[0],p[2])+.055+dy);
   return p
 };
 for(let s=0;s<L;s+=.5){
   let q=min(L,s+.5),w=width(s),w2=width(q);
   if(board){
    let a=pos(s),b=pos(q),c=shade(has('market')?0xaa7950:0x916444,R(.83,1.22));
    const g=(s,w,y=0)=>pos(s,w,y),k=q-.009;
    boards.quad(g(s,-w),g(s,w),g(k,w2),g(k,-w2),c,shade(c,.92));
    solids.quad(g(s,-w),g(s,w),g(s,w,-.13),g(s,-w,-.13),0x4b3224);
    for(let r of [-1,1])solids.quad(g(s,r*w),g(q,r*w2),g(q,r*w2,-.17),g(s,r*w,-.17),0x5f4735);
    if(has('market')&&s%3===0)for(const r of [-1,1])logs.rod(g(s,r*(w-.16),-4.2),g(s,r*(w-.16),.12),.19,0x564637,.17,7,true);
   }else{
    for(let k=-2;k<2;k++){
      let a=k*.5,b=(k+1)*.5;
      let color=shade(trailColor,.967+.053*noise(s*.24,a));
      const fx=(s,x,w)=>basePath(s,x*w*(one('bay','cypress')?1:.887+.213*noise(s*.92,x*2)));
      const i=trail.point(fx(s,a,w),color,a,s);
      trail.point(fx(s,b,w),color,b,s);trail.point(fx(q,b,w2),color,b,q);trail.point(fx(q,a,w2),color,a,q);
      trail.ix.push(i,i+1,i+2,i,i+2,i+3);
      if(!one('bay','cypress')&&(k===-2||k===1)){
        const edge=k===-2?-1:1,P=fx(s,edge,w),Q=fx(q,edge,w2);
        const foot=(s,w)=>{let r=pos(s,w*edge*1.17);r[1]=min(r[1]-.12,ground(r[0],r[2])-.11);return r};
        const n=trail.point(P,color,edge,s);trail.point(Q,color,edge,q);
        trail.point(foot(q,w2),shade(color,.53),edge,q);trail.point(foot(s,w),shade(color,.53),edge,s);
        trail.ix.push(n,n+1,n+2,n,n+2,n+3)
      }
    }
    if(has('bay')||has('cypress'))for(let r of [-1,1])solids.quad(basePath(s,r*w,.02),basePath(q,r*w2,.02),basePath(q,r*(w2-.08),.02),basePath(s,r*(w-.08),.02),0xe9d7ba)
   }
 }
 const rail=(a,b,side,w,high,bridge=false)=>{
  const p=(s,h)=>pos(s,w*side,h);
  for(let s=a;s<b-.01;s+=1.6){
    let q=min(b,s+1.6),color=bridge?0x334349:0x715139;
    logs.rod(p(s,-.1),p(s,high),bridge?.045:.072,color,bridge?.042:.074,6);
    logs.rod(p(s,high),p(q,high),bridge?.063:.073,bridge?0x70452b:0x946d43);
    if(bridge){
     let cable=t=>high+.12+3.4*(2*(t-a)/(b-a)-1)**2;
     solids.rod(p(s,cable(s)),p(q,cable(q)),.059,0x4a5251);
     solids.rod(p(s,0),p(s,cable(s)),.017,0x404d50,.014,4);
     for(let f=1;f<6;f++)solids.rod(p(s,.17*f),p(q,.17*f),.009,0x67706a,.009,3);
     for(let j=1;j<6;j++){const k=mix(s,q,j/6);solids.rod(p(k,0),p(k,high),.0095,0x65665a,.0095,3)}
     solids.rod(p(s,-.12),p(q,-.12),.084,0x26383a);
    }else logs.rod(p(s,.49),p(q,.49),.042,0x695139)
  }
 };

 
 const capsule=(g,x,y,z,r,h,color,n=10)=>g.rod([x,y,z],[x,y+h,z],r,color,r,n,true);
 const hold=(x,y,z,w,h,l,col,angle=0)=>solids.box(x,y,z,w,h,l,col,angle);
 const outlierTrees=[];
 function firTree(x,y,z,h,detail){outlierTrees.push([x,y,z,h,detail])}
 const treeOK=(x,z,y)=>{
  if(town||!Number.isFinite(y)||y<=waterY+1.35||roadDistance(x,z)<3.9)return false;
  if(has('lynn')&&(y<110||roadDistance(x,z)<6.1))return false;
  if(has('cove')&&(roadDistance(x,z)<5.4||(z> -34&&abs(x)<18)||(z>12&&abs(x)<38)))return false;
  if(has('light')&&(y<9||z> -47&&x<14||z> -21))return false;
  if(has('grouse')&&(Math.abs(x+z+14)<15&&z>0||Math.hypot(x,z)<31))return false;
  if(has('cypress')&&z>Math.max(-10,x*.6+10)&&x>-94&&x<97)return false;
  if(glacier&&y<waterY+2.35)return false;
  if(has('joffre')&&z< -100&&x<45&&x> -90)return false;
  if(has('lake')&&x> -87&&z<48&&z> -66)return false;
  return true
 };
 siteRocks({stone,d,ground,pos,roadDistance,width,waterY,L,glacier,has,one});
 const towers=[],lodges=[],sailboats=[];
 function hut(x,z,w,l,h,tile=0x763d31,wall=0xb28a61,base=null){
  const y=base??ground(x,z),e=y+h;lodges.push({x,z,w,l,h,e});
  hold(x,y+(h-1)*.5,z,w,h+1,l,wall);
  for(let a of [-1,1]){
    solids.quad([x+a*(w*.5+.6),e-.3,z-l*.55],[x+a*(w*.5+.6),e-.3,z+l*.55],[x,e+w*.24,z+l*.55],[x,e+w*.24,z-l*.55],shade(tile,a>0?1.21:.78));
    solids.tri([x-w*.5,e,z+a*l*.5],[x+w*.5,e,z+a*l*.5],[x,e+w*.24,z+a*l*.5],wall)
    for(let j=0;j<4;j++)hold(x+(j-1.5)*w*.22,e-h*.44,z+a*(l*.5+.04),w*.17,h*.5,.12,0x264557)
    for(let j=0;j<5;j++)hold(x+a*(w*.5+.04),e-h*.44,z+(j-2)*l*.18,.12,h*.53,l*.13,0x385668)
  }
  hold(x,e-.22,z,w+.5,.33,l+.5,0xe1dbc4);
 }
 function skyline(cx,cz,w,scale,y0=1){
  for(let i=0;i<187;i++){
   const x=cx+R(-w,w),z=cz+R(-.38,.38)*w;
   const h=R(11,85)*scale,b=R(8,26)*scale,color=pick([0x6e8899,0x536d78,0x7c9289,0xb1afa4,0x94aab0,0x788388]);
   towers.push({x,z,h,b,scale,y0,color});hold(x,y0+h*.5,z,b,h,b*.8,color);
   for(let a=2;a<h/scale;a+=5)hold(x,y0+a*scale,z,b+.15*scale,scale*.94,b*.8+.1*scale,0xbcd4d2)
  }
 }
 function beacon(x,y,z,size,color){
   const mesh=new T.Mesh(new T.SphereGeometry(size,12,8),new T.MeshBasicMaterial({color}));
   mesh.position.set(x,y,z);decor.add(mesh);return mesh
 }
 const atWater=has('cove')?172:0;
 if(has('lynn')){
  for(let side of [-1,1]){
    rail(spanStart,spanEnd,side,.77,1.15,true);
    for(let s of [spanStart,spanEnd])logs.rod(pos(s,side*.92,-4.4),pos(s,side*.92,4.83),.18,0x65442e,.15,8,true);
    rail(0,spanStart,side,1.12,1.02);rail(spanEnd,L,side,1.12,1.02)
  }
  for(let s of [spanStart,spanEnd])logs.rod(pos(s,-1.25,4.58),pos(s,1.25,4.58),.19,0x855d3f,.19,8,true);
  // Stream ribbon through the low points of the surveyed gorge.
  const path=[[-110,-89,109],[-95,-52,105],[-47,-25,100],[-20,-22,99.6],[-11,-16,95.7],[-5,-7,91.8],[1,0,91.75],[5,17,91.55],[18,30,90.36],[38,36,89.97],[68,51,88.71],[80,87,85.3]];
  decor.add(canyonRiver(U,path,ground));
 }
 if(has('light')){
  const x=-3.6,z=.2,base=ground(x,z);
  solids.rod([x,base-2,z],[x,base+12.8,z],3.38,0xf4f1e4,2.24,10,true);
  capsule(solids,x,base+12.7,z,3.16,.7,0x3c3631,18);
  capsule(solids,x,base+13.4,z,2.0,2.52,0x9f3431,14);
  capsule(solids,x,base+13.95,z,2.04,1.5,0xffdc85,12);
  solids.rod([x,base+15.83,z],[x,base+17.6,z],2.47,0xb32520,.16,16,true);
  for(let i=0;i<16;i++){
    let a=i*TAU/16;capsule(solids,x+2.97*cos(a),base+13,z+2.97*sin(a),.056,1.19,0x232c33,4)
  }
  for(let y of [3.6,7.5,10.2])hold(x-2.85+(y-4)*.069,base+y,z,.29,1.38,.82,0x224556);
  const glow=beacon(x-2.1,base+14.7,z,.63,0xffefa9);
  const beam=new T.Mesh(new T.ConeGeometry(4.8,103,32,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying float f;void main(){f=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float f;void main(){gl_FragColor=vec4(1.,.86,.48,f*f*.21);}'}));
  const pivot=new T.Group();beam.rotation.z=-PI/2;beam.position.x=-51.5;pivot.add(beam);pivot.position.set(x,base+14.7,z);decor.add(pivot);
  animations.push((t,s)=>{pivot.rotation.y=t*.72;pivot.visible=s.night>.02||s.sun>.1;glow.scale.setScalar(.76+.42*cos(t*3))});
  hut(11,-12,9,15,5,0x9a332b,0xe3dbca);hut(-13,-11,6,9,4,0xa83f30,0xe3dbce);
 }


 let moving=null;
 function mount(batch){
   return batch.bake(decor,mat(U,'OBJECT',true))
 }
 function ferry(){
   const b=new Batch();
   b.rod([0,0,-3.6],[0,0,3.6],.85,0x203952,.85,8,true);
   b.box(0,.42,0,2.65,.66,6.95,0xc62121);b.box(0,.93,0,2.56,.38,6.62,0xf3cf72);
   b.box(0,1.85,0,2.46,1.6,6.25,0x214e61);
   for(let j=-3;j<=3;j++)b.box(0,1.85,j,2.51,1.7,.135,0xecc06b)
   b.box(0,2.71,0,2.77,.25,6.98,0x166575);
   for(let j=0;j<6;j++)b.box(0,.63,(j-2.5)*1.16,2.68,.48,1.15,[0x1065a0,0x3ea198,0xeac149,0xec772a,0xc23328,0x724577][j]);
   return mount(b)
 }
 function sail(x,z,r){
    const b=new Batch();b.box(0,.55,0,2.15,.91,7.6,0xf2f2df);b.box(0,.8,0,2.23,.14,7.7,0x733e36);
    b.rod([0,0,0],[0,11,0],.055,0x564e41);
    b.tri([0,10.92,.2],[0,1.66,.2],[0,1.57,3.3],0xfff4da,0xd1d4c3,0xfff6e8);b.tri([0,9.31,-.12],[0,1.3,-.24],[0,.98,-3.46],0xffffff,0xd1d4c3,0xdbd9cb);
    b.tri([0,8.31,-.1],[0,7.1,-1.02],[0,7.1,-.12],0xcc5840);
    const a=mount(b);sailboats.push(a);a.position.set(x,waterY,z);a.rotation.y=r;animations.push(t=>a.rotation.z=.05*sin(t+r))
 }
 if(has('market')){
   for(let j=0;j<4;j++)hut(-80+j*22,-14+j*1.5,19,25,7.75,pick([0x516e63,0x2a655a,0x3c6762]),0xa14d34,3.6);
   for(let j=0;j<7;j++){
    let x=-83+j*10,z=-29;
    const c=pick([0xde663c,0xe2a633,0xdae0d3,0x31856d]);
    hold(x,4.8,z,5,1.5,1.5,0x875439);
    for(let k=-1;k<=1;k+=2)capsule(logs,x+k*2.24,4,z,.08,3.1,0x755138);
    for(let k=0;k<12;k++)hold(x-2.7+k*.49,7.1,z,.5,.21,3.6,k%2?c:0xf7e7be);
    for(let k=0;k<30;k++)hold(x+R(-2,2),5.74,z+R(-.51,.5),.26,.27,.26,pick([0xdd5628,0xc9d34c,0xf1b02a]))
   }
   for(let j=-5;j<6;j++){
    let x=j*19,z=-173;hut(x,z,18,28,R(8,15),0x59696f,0xddd4c2,1.47)
   }
   skyline(-20,-410,390,1.43);
   for(let j=0;j<7;j++){
     hold(141,15,-206+72*j,9,32,10,0x8c8b80);hold(141,32,-206+72*j,22,3.25,72,0x59635f)
   }
   moving=ferry();animations.push((t,s)=>{moving.position.set(-6+48*sin(t*.084),waterY+.07*sin(2*t),-88-12*cos(t*.084));moving.rotation.y=PI/2-.18*sin(t*.084)});
   for(let j=0;j<7;j++)sail(67+j*5,-116+R(-6,6),.3)
 }
 if(has('bay')){
   skyline(315,-131,228,1.59,4);skyline(195,400,255,.86,1);
   for(let i=0;i<14;i++)sail(R(-318,-86),R(-214,174),R(-2.5,2.5));
   // A stone figure and the driftwood line on the promontory.
   const y=ground(0,0);
   const slate=(cx,cy,cz,w,h,d,col)=>{
     const p=[],r=[];for(let i=0;i<8;i++){
      let a=PI*(i+.5)/4; const X=cx+clamp(cos(a)*1.45,-1,1)*w*.5,Z=cz+clamp(sin(a)*1.4,-1,1)*d*.5;
      p.push([X+R(-.05,.07),cy-h*.5+R(-.04,.04),Z+R(-.1,.1)]);r.push([X+R(-.11,.09),cy+h*.5+R(-.072,.072),Z+R(-.09,.09)])
     }
     for(let i=0;i<8;i++){const k=(i+1)%8;stone.quad(p[i],p[k],r[k],r[i],shade(col,.78+.2*cos(i*.79)),shade(col,1.13+.24*cos(i*.79)));stone.tri(p[i],p[k],[cx,cy-h*.5,cz],shade(col,.61));stone.tri(r[i],r[k],[cx,cy+h*.5,cz],col)}
   }
   for(let d of [-1,1]){slate(.12,y+1,d*.98,1.26,2.14,1.06,0x756f68);slate(0,y+2.45,d*.88,1.08,.82,2.04,0x908c84)}
   slate(0,y+3.5,0,1.23,1.47,2.41,0x686461);
   slate(0,y+4.55,.17,1.07,.86,6.46,0x8f9186);slate(0,y+5.60,-.14,1.22,1.39,1.4,0x625e58);
   for(let i=0;i<34;i++){
     let z=R(-176,-18),x=R(12,29),y=ground(x,z);
     logs.rod([x,y+.29,z],[x+.33,y+.21,z+R(2,5)],.24,0xb39975,.33,9,true)
   }
   for(let i=0;i<15;i++)firTree(57+R(-3,7),ground(56,i*10-135),i*10-135,R(9,17),false);
   const plane=new Batch();
   plane.rod([0,0,-3.5],[0,0,3.2],.88,0xf7f0e1,.44,10,true);
   plane.box(0,.78,0,12.7,.21,1.69,0xffbe37);plane.box(0,.16,-1.54,1.66,.72,2.1,0x263f52);
   plane.box(0,1,3.14,.23,2.04,1.34,0xc4422f);plane.box(0,.57,3.07,3,.19,.83,0xe6bd48);
   for(let i of [-1,1]){
    plane.box(i*1.17,-1.53,-.6,.59,.42,6.11,0xddd9ca);
    plane.rod([i*.6,.6,-.4],[i*1.17,-1.52,-.53],.075,0x4c5559)
   }
   moving=mount(plane);moving.scale.setScalar(1.5);
   animations.push((t,s)=>{const q=(s.special?s.eventTime:t+7)%24;moving.position.set(-76-8*sin(q*.32),3.4+23*(1-ease(1,10,q))+35*ease(16,24,q),-91+q*9.6);moving.rotation.y=PI;moving.rotation.z=.06*sin(t*2)})
 }
 if(has('cove')){
   for(let j=0;j<11;j++)sail(R(-223,248),R(175,349),R(-2.5,2.5));
   // Scenic forest beyond the measured Quarry Rock patch. Extend the
   // headlands to rounded, submerged tips. Tree bases share the bank surface.
   const hills=new Batch();
   for(const side of [-1,1]){
     const bank=(s,k)=>{
       const a=side*(.133+s*.0127+.026*sin(k*.022+1.8*side)*exp(-s*.064));
       const u=ease(0,23,s+min(9,.03*k)*ease(0,12,s));
       const r=412+51*sin(6*a)+29*cos(5*a)+k+27*noise(s*.069,side*6+.003*k);
       const shoulder=(.57+.24*sin(s*.083+side)+.31*noise(s*.042,k*.006))*(side>0?1:.77);
       const profile=(1.-exp(-k*.0058))*185*(1.-.81*ease(225,447,k));
       const relief=(noise(s*.096,k*.024)-.46)*min(k*.27,25.);
       const y=-6.4+(k>0?5.4*ease(0,5,k):0)+(profile*shoulder+relief)*u;
       return [r*sin(a),y,r*cos(a)]
     };
     const bands=[0,5,10,16,24,33,45,60,77,94,113,134,156,181,209,238,270,305,345,392,451];
     for(let i=0;i<136;i++){
       for(let k=1;k<bands.length;k++){
         const l=bands[k-1],h=bands[k],a=bank(i,l),b=bank(i+1,l),c=bank(i+1,h),e=bank(i,h);
         const leaf=blend(0x1d3529,0x435232,noise(i*.24,k*.4));
         hills.quad(a,b,c,e,shade(leaf,.89),leaf)
       }
       // Scatter crowns across the entire ridge, including its waterline
       // and tapered ends. Sample mesh triangles so roots follow the slope.
       for(let j=0;j<(i<52?69:37);j++){
         const k0=5+((j+rand())/(i<52?69:37))**1.27*363;
         const band=bands.findIndex(b=>b>k0),lo=bands[band-1],hi=bands[band];
         const u=rand(),q=(k0-lo)/(hi-lo),A=bank(i,lo),C=bank(i+1,hi),B=q>u?bank(i,hi):bank(i+1,lo);
         const [x,y,z]=A.map((a,n)=>a*(1-max(u,q))+B[n]*abs(u-q)+C[n]*min(u,q));
         if(y>.64){
           const crown=.52+.51*ease(.24,.67,noise(x*.042,z*.042));
           firTree(x,y-1.32,z,R(11,22)*crown*(.52+.48*ease(.6,8,y)),false)
         }
       }
       if(i>21&&i<121&&(i%9===0||i%19===0)){
         let [x,y,z]=bank(i,10);
         const w=R(7,13),depth=R(7,10),a=atan2(z,x);
         hut(x,z,w,depth,R(3.9,5.8),pick([0x513934,0x6c6160,0x4b504e]),pick([0xceb9a0,0xc9c4ae,0xa2b29d]),1.47);
         hold(x,.79,z,w+2,.72,depth+2,0x665544);
         for(let u of [-1,1])for(let v of [-1,1])hold(x+u*w*.47,-.12,z+v*depth*.46,.35,2.4,.35,0x403a30);
         const l=R(10,19);
         hold(x-l*.5*cos(a),.57,z-l*.5*sin(a),l,.34,1.69,0x8c7354,a);
         hold(x-l*cos(a),.52,z-l*sin(a),2.36,.45,6.2,0x6c6556,a);
         for(let n=4;n<l;n+=3.1)hold(x-n*cos(a),.22,z-n*sin(a),.32,2.2,.32,0x4a4438)
       }
     }
   }
   hills.bake(decor,mat(U,'UPLAND',true));
   const kayak=new Batch();
   kayak.rod([0,.01,-2.55],[0,.03,-.08],.03,0xffb119,.38,10,true);
   kayak.rod([0,.03,-.08],[0,.02,2.4],.38,0xdf731f,.02,10,true);
   kayak.box(0,.35,0,.53,.094,1.43,0x292e2b);
   moving=mount(kayak);
   const paddle=new Batch();
   paddle.rod([-1,0,0],[1,0,0],.017,0x262d30,.017,10,true);
   for(let k of [-1,1]){
     paddle.rod([.285*k,0,0],[.407*k,0,0],.022,0x161e1d,.022,9,true);
     paddle.rod([.644*k,0,0],[.661*k,0,0],.041,0x2f393b,.041,12,true);
     const shape=[[.746,.023],[.81,.055],[.976,.087],[1.142,.09],[1.205,.065],[1.232,.025]];
     for(let i=1;i<shape.length;i++){
       let [a,l]=shape[i-1],[b,r]=shape[i];
       for(let f of [-1,1]){
        const pt=(x,y,z)=>[k*x,y,k*z];
        paddle.quad(pt(a,.022,0),pt(b,.022,0),pt(b,0,r*f),pt(a,0,l*f),i===4?0xf9bc51:0xc2672b,0x934124)
       }
     }
   }
   const bar=mount(paddle);
   // Small ballistic spray arcs near the blade. Each entry shares one clock with
   // the paddle, water shader and spatial splash sound.
   const drops=new T.BufferGeometry(),scatter=new Float32Array(38*3);
   drops.setAttribute('position',new T.BufferAttribute(scatter,3).setUsage(T.DynamicDrawUsage));
   const spray=new T.Points(drops,new T.PointsMaterial({size:.009,color:0xd2f4fa,transparent:true,opacity:.74,depthWrite:false}));
   spray.frustumCulled=false;spray.renderOrder=19;spray.userData.noBake=true;decor.add(spray);
   animations.push((t,s)=>{
    const tm=s.eventTime,th=.16*tm,phase=2.9*tm,stroke=Math.floor(phase/PI-.5),age=(phase-PI*(stroke+.5))/2.9;
    moving.position.set(12+18*(1-cos(th)),waterY+.037*sin(3*t),230+18*sin(th));
    moving.rotation.order='YXZ';moving.rotation.y=PI+th;moving.rotation.x=.012*sin(t*1.87);
    moving.rotation.z=.021*sin(phase-.29)+.013*sin(t*2.1);
    const reach=.23+.07*cos(phase*2);
    bar.position.copy(moving.position);bar.position.y+=.55;bar.position.x+=reach*sin(th);bar.position.z+=reach*cos(th);
    bar.rotation.order='YXZ';bar.rotation.y=moving.rotation.y-.32*cos(phase);bar.rotation.z=.63*sin(phase);bar.visible=!!s.special;
    spray.visible=!!s.special&&stroke>=0&&age<.6;
    if(!spray.visible)return;
    const h=.16*(tm-age),sg=stroke%2===0?-1:1;
    for(let j=0;j<38;j++){
      const u=age-hash(j,301)*.11,r=sg*(.935+hash(j,2)*.092+u*hash(j,89)*.92);
      const advance=.16-u*(.3+hash(j,1)*1.01);
      scatter[j*3]=12+18*(1-cos(h))-r*cos(h)+advance*sin(h);
      scatter[j*3+1]=waterY+u*(.65+hash(j,41)*1.51)-4.905*u*u;
      scatter[j*3+2]=230+18*sin(h)+r*sin(h)+advance*cos(h)
    }
    drops.attributes.position.needsUpdate=true
   })
 }
 if(has('grouse')){
   hut(0,2,25,16,8.8,0x4f5a54,0x80553e,1093.7);
   const pt=t=>[-19-108*t,1106-60*t+5*sin(PI*t)-2*sin(PI*t*2),5+109*t];
   for(let i=0;i<40;i++)for(let k of [-.87,.87]){
    let a=pt(i/40),b=pt((i+1)/40);a[0]+=k;b[0]+=k;solids.rod(a,b,.095,0x303437)
   }
   for(let f of [0,.62,1]){
     let [x,h,z]=pt(f);hold(x,(ground(x,z)+h)*.5,z,1.15,max(1,h-ground(x,z)),1.15,0x4a5752);
     hold(x,h,z,6,.52,1.2,0x353d3d)
   }
   let cabin=new Batch();cabin.box(0,-4.92,0,3.55,.96,4.8,0xae221b);cabin.box(0,-3.46,0,3.49,2.07,4.71,0x264757);
   for(let i=-1;i<=1;i++)cabin.box(0,-3.46,i*1.68,3.54,2.29,.14,0xd8d1ac);
   cabin.box(0,-2.32,0,3.63,.46,4.91,0xea422d);cabin.rod([0,-2.27,0],[0,.23,0],.17,0x5b5751);
   moving=mount(cabin);moving.rotation.y=-.785;
   animations.push((t,s)=>moving.position.set(...pt(s.special?.02+.87*(.5-.5*cos(s.eventTime*.27)):.22+.18*sin(.24*t))));
   skyline(421,1770,1150,2,110);
 }
 if(has('cypress')){
   rail(0,L,-1,1.68,.92);skyline(-35,2210,870,3.08,13);
   const pathPts=t=>[t*1940-870,112-76*sin(t*PI),1740+240*t];
   for(let j=0;j<68;j++){
     const P=pathPts(j/68),Q=pathPts((j+1)/68);solids.rod(P,Q,6,0x638482);
     if(j%17===0)solids.rod([P[0],-2,P[2]],[P[0],P[1]+74,P[2]],8,0x55786e);
   }
   for(let j=0;j<2;j++){
     const span=j?1580:1010,z=j?2080:1410;
     hold(-195,-8,z,span*2,30,340,0x304942);
     for(let i=0;i<74;i++){
       const x=R(-span,span),h=R(10,48);
       hold(x,h*.43,z+R(-145,145),R(25,65),h,40,pick([0x42503e,0x586953,0x394e42]))
     }
   }
   for(let s=10;s<L;s+=22){
     const [x,y,z]=pos(s,-1.05);
     capsule(solids,x,y,z,.105,1.33,0x45505b);
     solids.rod([x,y+1.41,z-.24],[x,y+1.29,z+.28],.112,0x6b9392,.17,10,true);
     for(let k of [-1,1])solids.rod([x+k*.061,y+1.426,z-.31],[x+k*.061,y+1.41,z-.2],.041,0x233335,.054,7,true)
   }
   for(let j=0;j<36;j++){
    const x=R(-80,120),z=R(-24,-11);if(roadDistance(x,z)<9)continue;
    hold(x,ground(x,z)+.71,z,2.1,1.28,4.29,pick([0x3e5e72,0xb5b8a7,0x8b4036,0x293438]));
    hold(x,ground(x,z)+1.36,z,1.94,.73,2.2,0x334451)
   }
 }
 if(glacier){
   if(has('joffre')){
     for(let i=0;i<5;i++)logs.rod([-17+i*6,1212.37,-117+i*.7],[-7+i*6,1212.47,-113+i*2.4],.22,0xb89b70,.16,7,true)
   }else{
     for(let [x,z,color] of [[-53,-9,0xe88628],[-71,-35,0xe3c456],[-47,-31,0xb14721]]){
       const y=ground(x,z)+.17;
       for(let j of [-1,1]){
        solids.quad([x-1.7,y,z+j*1.5],[x+1.7,y,z+j*1.5],[x+1.7,y+1.86,z],[x-1.7,y+1.86,z],shade(color,.77),color);
        solids.tri([x+j*1.7,y,z-1.5],[x+j*1.7,y,z+1.5],[x+j*1.7,y+1.86,z],color)
       }
       solids.tri([x+1.72,y,z-.9],[x+1.72,y,z+.9],[x+1.72,y+1.53,z],0x3b2c26);
       beacon(x+1.95,y+.29,z+1.2,.21,0xffdb84)
     }
   }
 }


 const habitat=plantHabitat({d,decor,U,ground,at,top,roadDistance,treeOK,pos,width,waterY,L,has,one,forest,glacier,town,alpine,outlierTrees});
 const releaseDetails=siteDetails({towers,lodges,sailboats,d,decor,U,ground,roadDistance,pos,width,waterY,L,has,one,forest,glacier,town,alpine,solids,logs,animations,moving,beacon,hold,capsule});
 boards.bake(decor,mat(U,'PLANKS',true));
 solids.bake(decor,mat(U,'PLACE',true));stone.bake(decor,mat(U,'STONE',true));logs.bake(decor,mat(U,'BARK',true));
 leaves.bake(decor,mat(U,'LEAVES',true));fronds.bake(decor,mat(U,'FOLIAGE',true));trail.bake(decor,mat(U,texName,true));
 const releaseMaps=siteBake(gl,scene,U);
 let basicMap=null;
 const mkmap=()=>{
  const mscene=new T.Scene(),mc=new T.OrthographicCamera(-145,145,95,-95,.1,3800);msceno();
  function msceno(){mscene.background=new T.Color(0x113644)}
  const center=v(...viewCenter);
  const vert=geom.geometry.getAttribute('position'),range=glacier?80:has('lynn')?78:has('cove')?120:has('grouse')?140:has('cypress')?105:has('light')?32:20;
  const mGround=new T.Mesh(geom.geometry,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{zmin:{value:has('lynn')?81:alpine?center.y-92:waterY},amp:{value:range}},
    vertexShader:'varying vec3 w; varying vec3 n; void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}',
    fragmentShader:`uniform float zmin;uniform float amp;varying vec3 w;varying vec3 n;
    void main(){
     float k=clamp((w.y-zmin)/amp,0.,1.);
     vec3 c=mix(vec3(.87,.82,.62),vec3(.36,.65,.48),smoothstep(.01,.4,k));
     c=mix(c,vec3(.08,.30,.31),smoothstep(.35,1.,k));
     float g=dot(normalize(n),normalize(vec3(.35,.72,-.55)));
     c*=.84+.39*g;
     float stepH=5.;
     float fw=max(.01,fwidth(w.y));
     float band=(1.-smoothstep(.01,.91*fw,abs(fract(w.y/stepH+.5)-.5)*stepH))*(1.-smoothstep(.68,2.8,fw));
     gl_FragColor=vec4(mix(c,vec3(.93,.96,.79),band*.52),1.);
    }`}));
  mscene.add(mGround);
  if(!has('lynn')){
    const W=new T.Mesh(new T.PlaneGeometry(2700,2700),new T.MeshBasicMaterial({color:0x105262}));W.rotation.x=-PI/2;W.position.y=waterY;mscene.add(W)
  }
  function dot(o,color,i){
    const a=new T.Mesh(o,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false}));a.renderOrder=i;mscene.add(a);return a
  }
  const curve=new T.CatmullRomCurve3(pathPoints.map(p=>v(...p)));
  dot(new T.TubeGeometry(curve,176,1.19,6,false),0x112f2a,2);dot(new T.TubeGeometry(curve,176,.74,6,false),0xffcc59,3);
  for(let t of [0,L])dot(new T.SphereGeometry(1.73,12,8),0xfff7ec,4).position.set(...pos(t));
  let marker=[dot(new T.SphereGeometry(2.5,16,12),0xffffff,5),dot(new T.SphereGeometry(1.82,16,12),0xf26727,6)];
  let cloud;
  if(top){
    let xyz=[],rgb=[];
    for(let i=0;i<top.length;i++){
      if(top[i]===-32768)continue;
      let h=bare[i]===-32768?5:(top[i]-bare[i])*.01;
      if(h<2.8)continue;
      xyz.push(i%sz-ux,top[i]*.01+d.offset,Math.floor(i/sz)-uy);rgb.push(...blend(town?0xecd49c:0x0e3929,town?0xcc583a:0x9bce6e,clamp(h/37)))
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    cloud=new T.Points(g,new T.PointsMaterial({size:2.1,vertexColors:true,sizeAttenuation:false}));mscene.add(cloud)
  }
  return {mscene,render(gl,state,ratio){
   const w=max(181,ratio*118)/state.scale;
   mc.left=-w*.5;mc.right=w*.5;mc.top=w*.5/ratio;mc.bottom=-mc.top;
   const pt=state.free?v(...state.free):v(...pos(state.s)),look=center.clone().lerp(pt,.95*ease(1,2.55,state.scale));
   const el=state.tilt,ang=.15+state.orbit;
   mc.position.copy(look).add(v(sin(ang)*cos(el),sin(el),cos(ang)*cos(el)).multiplyScalar(1200));mc.lookAt(look);mc.updateProjectionMatrix();
   if(cloud)cloud.visible=state.tops;
   for(let m of marker){m.position.copy(pt);m.scale.setScalar(max(.55,w/240))}
   gl.setScissorTest(false);gl.render(mscene,mc)
  }}
 };
 function orient(s){
  let a=head(s,9),u=s/L;
  const steer=(b,k)=>{a+=atan2(sin(b-a),cos(b-a))*k};
  if(has('lynn'))steer(head(L*.5),.83*(1-ease(.87,1,u)));
  if(has('cove'))steer(-2.83,.45+.54*ease(.39,.96,u));
  if(has('grouse'))steer(-2.06,.44+.41*ease(.67,.97,u));
  if(has('cypress'))steer(PI,.69+.27*ease(.62,1,u));
  if(has('light')){let q=pos(s);steer(atan2(-3.6-q[0],q[2]-.2),.32+.68*ease(.35,.86,u))}
  if(has('bay'))steer(-2.03,.68*(1-ease(.59,.92,u)));
  if(has('market'))steer(.34,.45+.51*ease(.57,1,u));
  if(has('lake'))steer(1.65,.71+.29*ease(.45,1,u));
  if(has('joffre'))steer(2.98,.49+.49*ease(.42,.97,u));
  return a
 }
 function camera(st){
  const s=st.s,u=s/L,t=st.eventTime;
  const [x,y,z]=st.free||pos(s,st.side);
  let eye=v(x,y+1.67+st.pace,z),yaw=st.free?st.face:orient(s);
  let pitch=d.pitch+(has('cove')?-.25*ease(.61,1,u):0)+(has('lynn')?-.14*(1-ease(.1,.4,u))+.13*ease(.28,.82,u):0);
  if(has('light'))pitch+=.22*ease(.3,.94,u);
  if(has('bay'))pitch+=.138*ease(.69,.99,u);
  if(has('grouse'))pitch-=.14*ease(.7,1,u);
  if(has('lynn')&&s>spanStart&&s<spanEnd)eye.x+=.046*sin(st.t*2.18);
  const look=(a,b,c)=>{let dx=a-eye.x,dz=c-eye.z;yaw=atan2(dx,-dz);pitch=atan2(b-eye.y,Math.hypot(dx,dz))};
  if(st.special){
   if(has('lynn')){eye.set(...pos(L*.5,-1.03,1.93));look(-20,96,-22);pitch+=.068+.086*sin(t*.4)}
   if(has('cove')){eye.copy(moving.position).add(v(0,1.06,0));yaw=-moving.rotation.y;pitch=-.25}
   if(has('grouse')){eye.copy(moving.position).add(v(7.5,1.3,10));look(moving.position.x,moving.position.y-2.0,moving.position.z)}
   if(has('cypress')){eye.set(...pos(L*.76,-1.4,3));look(-28,167,2240)}
   if(has('light')){eye.set(...pos(L,0,1.73));look(-3,28,0)}
   if(has('bay')){eye.set(...pos(L*.71,0,1.68));look(...moving.position.toArray())}
   if(has('market')){eye.copy(moving.position).add(v(0,3.9,1.4));look(5,10,-6)}
   if(has('joffre')){const a=.46+.31*sin(t*.14);eye.set(68*Math.sin(a),1233+4*sin(t*.15),-82*cos(a));look(-20,1212,53)}
   if(has('lake')){eye.set(...pos(L*.745,0,1.47));yaw=-.92;pitch=.235}
  }
  const a=yaw+st.yaw;
  return [eye,a,clamp(pitch+st.pitch-.041,-1.4,1.36),(st.special?(has('bay')?2.05:has('cypress')?2.65:has('light')?1.3:1):1)]
 }
 function move(st,forward,right){
   if(!st.free){st.free=pos(st.s,st.side);st.face=orient(st.s)}
   let h=st.face+st.yaw;
   const dist=Math.hypot(forward,right),steps=Math.max(1,Math.ceil(dist/.36));
   for(let i=0;i<steps;i++){
    let [x,y,z]=st.free;
    let X=x+(sin(h)*forward+cos(h)*right)/steps,Z=z+(-cos(h)*forward+sin(h)*right)/steps;
    let H=ground(X,Z)+.09;
    if(has('lynn')||has('market')){
      let best=1e5,hh=H;
      for(let q=0;q<=L;q+=.5){
       let p=pos(q);let a=(p[0]-X)**2+(p[2]-Z)**2;
       if(a<best){best=a;hh=p[1]}
      }
      if(best<(has('lynn')?.76:2.27)**2)H=hh
    }
    if(H<waterY+.04||abs(H-y)>.94||max(abs(X),abs(Z))>(coarse?330:192))break;
    st.free=[X,H,Z]
   }
 }
 return {d,U,scene,at,height,pos,move,animate(st){for(let f of animations)f(st.t,st);lakeWater.userData.animate(st,moving)},camera,lakeWater,waterY,renderMap(gl,state,ratio){if(!basicMap)basicMap=mkmap();basicMap.render(gl,state,ratio)},dispose(){
   releaseMaps();habitat.dispose();releaseDetails?.();lakeWater.userData.dispose();
   for(let g of [scene,basicMap?.mscene])g?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }}
}
