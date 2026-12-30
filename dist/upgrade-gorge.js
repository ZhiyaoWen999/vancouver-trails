// Brandywine Falls: an interpretive local mesh, heights in metres.
// Height reference: https://bcparks.ca/brandywine-falls-park/
// Rim and ledges: https://www.whistlernaturalists.ca/single-post/2002/08/16/brandywine-falls-a-hangover-from-the-ice-age
// All coordinates are local and illustrative. Preserve the raw DEM and the other visits.
async function upgradeBrandywine(ctx){
 const {decor,U,ground,pos,L,waterY:Y,stone,lakeWater,T,mat,Batch}=ctx;
 const [lx,ly,lz]=pos(L,0);
 const view=()=>({eye:[lx,ly+2.05,lz+3.1],at:[4,Y+47,104]});
 if(typeof location!=='undefined'&&location.search.includes('base=1'))return {view};
 const old=await loadGorgeModels(T),deck=new Batch();
 deck.addGeometry(old.gorge_lookout,lx,ly,lz,0,1,1,1);
 deck.bake(decor,mat(U,'OBJECT',true));
 let key=75431;
 const rnd=()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296);
 const rand=(a,b)=>a+(b-a)*rnd();
 const hash=(i,j)=>{let h=Math.imul(i,1597334677)^Math.imul(j,3812015801);h=Math.imul(h^(h>>>16),2246822519);return ((h^(h>>>13))>>>0)/4294967296};
 function val(x,y){
   const i=Math.floor(x),j=Math.floor(y),t=ease(0,1,x-i),k=ease(0,1,y-j);
   return mix(mix(hash(i,j),hash(i+1,j),t),mix(hash(i,j+1),hash(i+1,j+1),t),k)-.5;
 }
 const A=2.10,CX=5,CZ=64,r0=53;
 const polar=(s,r,h)=>[CX+r*cos(A+s/r0),Y+h,CZ+r*sin(A+s/r0)];
 const radial=(x,z)=>Math.hypot(x-CX,z-CZ);
 const cut=(x,z)=>ease(2.35,8,z)*(1-ease(64,83,Math.hypot(x-CX,Math.max(0,z-CZ))));
 const earth=decor.parent.children.find(m=>m.isMesh&&m.material?.defines?.EARTH);
 if(earth){
  const g=earth.geometry,p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),k=cut(x,z);
   if(k>0)p.setY(i,mix(p.getY(i),Y-5,k));
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
 }
 for(let i=0;i<stone.vertices.length;i+=3){
  let a=stone.vertices;
  a[i+1]-=96*cut(a[i],a[i+2]);
 }
 const shader=(fragment,extra={})=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:worldVert,
   fragmentShader:GLSL+`varying vec3 wp,hue,vNormal;varying vec2 coord;
   uniform float phase;
   const float pool=${Y.toFixed(3)};
   `+fragment,...extra});
 // Each band has a different erosion profile. The softer intervals cut
 // behind the face, leaving a projecting cap and broad vegetated benches.
 const cap=s=>70+ease(5.9,14.2,abs(s))*(7+sin(.082*s)*1.86+val(s*.12,12)*3.9+val(s*.55,80)*1.7);
 const atLip=s=>1-ease(5.8,13,abs(s));
 const profile=[
  [-5, -5],[2,-4],[8,-2],[13,-.3],[21,1],[27,2.2],[32,2.6],[36,1.3],
  [38.2,-1],[39,-2.7],[40.1,1.6],[41,3.4],[46,4],[50,3.2],[51,-.7],
  [53,-1.6],[54,2.6],[57,4.2],[59,3.4],[60,1.1],[62,-.8],[68,-.6],[70,0]
 ];
 const wallPoint=(s,h,offset=0)=>{
   let j=1;while(j<profile.length-1&&h>profile[j][0])j++;
   const [y0,d0]=profile[j-1],[y1,d1]=profile[j],u=clamp((h-y0)/(y1-y0));
   let y=h+(cap(s)-70)*ease(20,70,h);
   const channel=atLip(s)*ease(53,70,h);
   y+=(1-channel)*sin(clamp(h/70)*PI)*(2.75*sin(.09*s+.035*h)+3.3*val(s*.057,h*.023)+2.18*val(.25*s,h*.16)+.6*val(.94*s,.46*h));
   const drift=4.6*sin(.052*s+.2)+2.5*sin(.155*s)+5.6*val(.057*s,1)+2.85*val(s*.21,h*.062);
   const flutes=1.37*val(s*.41+.067*h,.134*h)+.54*val(s*1.37-h*.25,h*.36)+.39*val(2.93*s,1.71*h);
   let r=r0+mix(d0,d1,u)*(1+.24*sin(.115*s))+(drift+flutes)*(1-channel);
   r+=atLip(s)*(1-ease(58,70,h))*6.7;
   const close=1-ease(-.1,.85,sin(A+s/r0));
   r-=close*ease(45,70,h)*3;
   r+=2.65*val(s*.141,19)*ease(25,40,h)*(1-ease(48,57,h));
   return polar(s,r+offset,y);
 };
 const rock=new Batch(),green=new Batch(),rubble=new Batch();
 const layers=profile.flatMap(([h],k)=>{if(!k)return [h];const a=profile[k-1][0],n=Math.ceil((h-a)/.75);return Array.from({length:n},(_,i)=>mix(a,h,(i+1)/n))});
 const left=-146,right=123;
 const addCell=(b,a,c,d,e,color)=>{b.tri(a,c,d,color);b.tri(a,d,e,color)};
 const rim=(s,t)=>{
  const p=wallPoint(s,70),rr=radial(p[0],p[2]),r=mix(rr,85,t);
  const q=polar(s,r,0),y=mix(p[1],mix(Y+80+2*sin(s*.1),ground(q[0],q[2])+.2,ease(.64,1,t)),ease(0,.69,t));
  q[1]=y+(2.6*val(.29*s,t*11)+1.1*val(s,t*25))*sin(PI*t);
  if(abs(s)<9)q[1]-=1.6*(1-ease(4.8,8,abs(s)))*(1-t);
  return q;
 };
 let prev;
 for(let i=0;i<=568;i++){
  const s=mix(left,right,i/568),row=layers.map((h,j)=>wallPoint(s+(j===layers.length-1?0:val(i,j)*.23),h));
  for(let k=1;k<=12;k++)row.push(rim(s,k/12));
  if(i)for(let j=1;j<row.length;j++){
    const base=j>=layers.length?0x3a4e26:0x888079;
    addCell(rock,prev[j-1],row[j-1],row[j],prev[j],shade(base,.94+.12*rnd()));
  }
  prev=row;
 }
 // Fractured column heads and slate talus. Each block has independent
 // tapered, tilted end faces; deliberately avoid a repeating column asset.
 function block(b,p,w,h,d,c,angle){
   const n=4+Math.floor(rnd()*3),a=[],e=[],cs=cos(angle),sn=sin(angle),tilt=rand(-.36,.36);
   for(let k=0;k<n;k++){
     let f=TAU*(k+rand(-.15,.15))/n,dx=w*cos(f),dz=d*sin(f),x=cs*dx-sn*dz,z=sn*dx+cs*dz;
     a.push([p[0]+x,p[1]-h*rand(.54,1.03),p[2]+z]);
     e.push([p[0]+x*.86,p[1]+h*(rand(.46,.86)+tilt*cos(f)),p[2]+z*.86]);
   }
   for(let k=0;k<n;k++){
     const l=(k+1)%n;b.quad(a[k],a[l],e[l],e[k],shade(c,.79),c);
     if(k>0&&l>0){b.tri(e[0],e[k],e[l],shade(c,1.2));b.tri(a[0],a[k],a[l],shade(c,.58))}
   }
 }
 // Flows vary from ledge to ledge. Fracture the edges with fragments
 // sampled from individual boulders instead of a wall of repeated prisms.
 const scans=await scannedRocks();
 for(let j=0;j<97;j++){
   const center=rand(left,right),h0=[15,28,37.9,49.5,51.64,61,65,69.8][j%8];
   for(let k=0;k<8;k++){
     const s=center+rand(-4,4),h=h0+rand(-1.48,1.14);
     if(abs(s)<8&&h>56)continue;
     const w=rand(.58,3.15),point=wallPoint(s,h,.057);
     const hRock=w*rand(.54,1.6);
     rock.addGeometry(scans[[1,3,5,7,9,13,17,17][Math.floor(rnd()*8)]],...point,-A-s/r0+1.57+rand(-.36,.36),w,hRock,w*rand(.48,1.22),shade(0x858585,rand(.78,1.08)))
   }
 }
 const rockMat=shader(rangeStone+`
  void main(){
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   if(dot(n,cameraPosition-wp)<0.)n=-n;
   float h=wp.y-pool;
   float d=length(cameraPosition-wp);
   vec3 axis=rockAxis(n);
   vec2 q=vec2(wp.x+wp.z*.77,wp.y+.071*wp.x);
   float weather=fnoise(wp.xz*.19+wp.y*.095);
   float pits=fnoise(q*vec2(1.06,.38)+weather);
   vec3 shifted=wp+vec3(.92,.47,.78)*(pits-.5)+.91*(weather-.5);
   vec3 coarse=rockSample(shifted*vec3(.076,.11,.089),axis,vec2(1,1));
   vec3 fine=rockSample(shifted*vec3(.32,.19,.236),axis,vec2(0,1));
   float tone=brightness(coarse),detail=brightness(fine);
   float bed=fnoise(q*vec2(.18,.97)+2.*tone+1.61*weather);
   float lichen=fnoise(shifted.xz*.84+wp.y*.53+1.6*detail);
   float crack=smoothstep(.23,.43,.47*detail+.25*tone+.28*pits);
   float sun=max(0.,dot(n,normalize(vec3(.56,.78,-.45))));
   // Leaf shadows break up the exposed rim. Water darkens the joints
   // and the downwind face of the amphitheatre, not the entire base.
   float drips=fnoise(vec2(q.x*.38,wp.y*.071)+.51*weather);
   float breakUp=fnoise(wp.xz*.065+vec2(wp.y*.029,-wp.y*.037));
   float heightShade=smoothstep(8.,78.,h+wp.x*.19+17.*(breakUp-.38)+8.*weather);
   float wet=1.-smoothstep(1.,39.,h+19.*(pits-.5)+21.*(breakUp-.5));
   float ledge=smoothstep(-.21,.71,n.y);
   float pale=smoothstep(40.,77.,h+13.*weather-7.*bed+13.*(drips-.5));
   vec3 ash=mix(vec3(.249,.259,.292),vec3(.573,.559,.526),.31*tone+.44*pale+.45*detail);
   ash*=.29+.54*tone+.72*detail+.47*bed+.21*pits;
   ash*=.68+.32*crack;
   ash*=hue.r*1.91;
   float seep=smoothstep(.39,.73,.61*drips+.22*bed+.17*lichen);
   float crevice=1.-smoothstep(.03,.39,n.y);
   float fracture=1.-smoothstep(.012,.063,abs(drips+.27*tone-.622));
   ash*=1.-(.24*seep+.29*fracture)*crevice;
   ash+=vec3(.084,.053,.023)*pale*(.26+bed);
   float moss=smoothstep(.43,.653,.33*lichen+.16*weather+.212*ledge+.18*drips+.265*breakUp-.16*detail);
   moss*=smoothstep(3.,27.,h+8.*weather);
   vec3 foliage=mix(vec3(.047,.113,.062),vec3(.315,.435,.161),lichen*bed+tone*.47);
   foliage*=.68+.66*lichen+.31*seep;
   vec3 c=mix(ash,foliage,moss*.9);
   if(hue.g>hue.r)c=hue*(.48+1.14*lichen+.37*detail);
   float ao=.52+.48*smoothstep(-.56,.44,n.y+.22*weather);
   c*=mix(vec3(.53,.594,.673),vec3(1.122,1.08,.967),heightShade)*ao;
   float clear=smoothstep(.27,.62,.71*breakUp+.29*weather);
   float keyLight=heightShade*(.34+.66*clear)*(1.-haze);
   c*=.78+.22*clear;
   c+=vec3(.97,.862,.719)*ash*sun*keyLight*.483*(1.-.78*moss);
   c*=mix(vec3(1.),vec3(.59,.62,.68),wet);
   c+=vec3(.054,.058,.061)*(1.-heightShade);
   // The fan of damp talus is paler than the vertical basalt above.
   float scree=ledge*(1.-smoothstep(3.,18.,h+4.*weather));
   c=mix(c,c*vec3(1.32,1.21,1.03)+vec3(.153,.12,.098)*(.67+detail),scree*.87);
   float rockDamp=1.-smoothstep(.27,1.72,h+.4*weather);
   c*=1.-rockDamp*.36;
   c+=vec3(.027,.044,.042)*seep*(wet+rain*.7)*smoothstep(.54,.91,lichen);
   gl_FragColor=vec4(grade(c,d,wp.y),1.);
  }`);
 rock.bake(decor,rockMat);
 // Greenery grows in pockets on the shelves rather than in a uniform rim.
 function bush([x,y,z],size){
   const col=shade(rnd()<.44?0x477129:0x2b4c1c,rand(.65,1.26));
   for(let k=0;k<23;k++){
    const a=k*2.4,w=size*rand(.16,.45),r=size*rnd(),dx=cos(a),dz=sin(a),
      X=x+r*dx,Z=z+r*dz,Y0=y+size*(rnd()-.32);
    const t=shade(col,rand(.52,1.17));
    green.tri([X-w*dz,Y0-.28*size,Z+w*dx],[X+w*dz,Y0-.28*size,Z-w*dx],
      [X+.29*size*dx,Y0+rand(.23,.51)*size,Z+.29*size*dz],shade(t,.52),t,shade(t,1.21));
   }
 }
 function pine([x,y,z],h){
   // The common atlas supplies actual branch, trunk and tip geometry
   // in the two shadow passes as well as in the colour pass.
   const d=Math.hypot(x-lx,z-lz);
   if(d>36)ctx.firTree(x,y,z,h,'rim');
   else if(d>21)ctx.firTree(x,y-.3,z,Math.min(5,h*.42),'rim')
 }
 for(let j=0;j<628;j++){
   const s=rand(left,right),t=rand(.07,.74);if(abs(s)<8&&t<.25)continue;
   const p=rim(s,t);p[1]-=.46;pine(p,rand(9.5,28)*(t<.23?.75:1));
 }
 // Smaller saplings where the lookout is closest to the west wall.
 for(let i=0;i<201;i++){
   const p=rim(rand(93,123),rand(.019,.58));
   if(Math.hypot(p[0]-lx,p[2]-lz)>16)ctx.firTree(p[0],p[1]-.19,p[2],rand(1.06,3.8),'rim')
 }
 // Colonies of ferns and shrubs trail down the wet joints below a
 // bench. Keep the central channel and the fresh rock faces exposed.
 for(let i=0;i<406;i++){
   const s=rand(left,right),h=[38.8,53.3,61.02,69.9,69.7,29.8,50.2][i%7]+rand(-1.65,1.15);
   if(abs(s)<9&&h>57||val(s*.074,h*.133)<-.19)continue;
   const p=wallPoint(s,h,-.61);
   if(Math.hypot(p[0]-lx,p[2]-lz)<17)continue;
   const size=rand(.73,2.05),droop=rand(.32,4.38);
   for(let j=0;j<8;j++){
     const t=j/8,offset=rand(-1,1)*size;
     const q=wallPoint(s+offset,h+rand(-.52,.48)-t*t*droop,-.52);
     bush(q,size*rand(.54,1.11)*(1.-.57*t));
   }
   if(i%9===0&&abs(s)>14&&h>36)pine(p,rand(2.1,7.5));
 }
 // Saplings lean over the lip from the near wall. Leave the opening
 // through the two railings unobstructed for both cameras.
 for(const [s,h,w] of [[121,69,8],[118,69,13],[113,68,19],[109,69,11],[106,70,16],[-125,69,19],[-120,69,24],[-116,68,18],[-104,64,12]]){
   const [x,y,z]=wallPoint(s,h,-.32);
   ctx.firTree(x,y-1.3,z,w,'rimEdge');
 }
 const plantMat=shader(`
   void main(){
     float cover=smoothstep(20.,72.,wp.y-pool);
     float cluster=fnoise(wp.xz*.188+wp.y*.135);
     float leaf=N(wp.xz*6.1+wp.y*3.67),tuft=fnoise(wp.xz*2.2+wp.y*.74);
     if(leaf*.47+tuft*.53<.29)discard;
     vec3 c=hue*(.19+.34*cover+.64*leaf+.41*tuft)*vec3(.98,1.,.92)*(.69+.73*cluster);
     c+=vec3(.04,.077,.101)*(1.-cover);
     c=mix(c,vec3(.9,.945,.969),ice*.5*cover);
     gl_FragColor=vec4(grade(c,length(cameraPosition-wp),wp.y),1.);
   }`);
 green.bake(decor,plantMat);
 // Uneven banks with a hollow under the jet, then an outlet toward the lookout.
 const foot=polar(0,43,0);
 function bank(s,t){
   const reach=mix(16,32,ease(13,43,abs(s)))+3.5*sin(.12*s);
   const r=mix(reach,62,t);
   const lobe=ease(12,43,abs(s));
   const h=-4.45+(6.9+18*lobe+2.6*sin(.17*s))*t**1.29+2.18*val(s*.27,r*.15)+1.37*val(s*.86,r*.61);
   // The plunge pool is scoured below the jet. Keep this hollow in
   // the same mesh used to calculate shoreline foam and refraction.
   return polar(s,r,h-4.7*(1-ease(6,14,Math.hypot(r-43,s*.85))));
 }
 let last;
 for(let i=0;i<=268;i++){
   const s=mix(left,right,i/268),row=[];
   for(let k=0;k<=26;k++){
     row.push(bank(s,k/26));
     if(i&&k)addCell(rubble,last[k-1],row[k-1],row[k],last[k],shade(0x5c5654,rand(.65,1.21)));
   }
   last=row;
 }
 for(let i=0;i<2100;i++){
   const s=rand(left,right),t=rnd()*.74,p=bank(s,t);
   if(Math.hypot(p[0]-foot[0],p[2]-foot[2])<14||p[1]<Y-1.1)continue;
   const w=.24+rnd()**3.2*2.12;
   const tint=shade(0x857d6f,rand(.58,1.17)),angle=rand(0,TAU);
   if(w>1.02)rubble.addGeometry(scans[[1,3,5,7,9,13,17][i%7]],p[0],p[1]-.14,p[2],angle,w*1.64,w*1.21,w*1.83,tint);
   else block(rubble,p,w,w*.83,w*1.24,tint,angle);
 }
 for(const [s,t,h] of [[-118,.61,28],[-110,.69,39],[-102,.55,36],[-99,.68,27],[-94,.53,23],[-91,.72,29]]){
   const [x,y,z]=bank(s,t);
   ctx.firTree(x,y-.9,z,h,'rimEdge');
 }
 rubble.bake(decor,rockMat);
 const wetShader=`
   const vec2 hit=vec2(${foot[0].toFixed(3)},${foot[2].toFixed(3)});
   const vec2 outflow=vec2(${(-cos(A)).toFixed(5)},${(-sin(A)).toFixed(5)});
 `;
 // Project the actual scree and boulders onto a 25 cm grid once at load.
 // The uppermost triangle sets the waterline, including isolated rocks.
 function poolBanks({vertices:v,ix}){
   const n=384,extent=96,scale=n/extent;
   const bed=new Float32Array(n*n).fill(Y-8);
   const px=i=>(v[i]-foot[0])*scale+n/2-.5;
   const pz=i=>(v[i+2]-foot[2])*scale+n/2-.5;
   for(let i=0;i<ix.length;i+=3){
     const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
     const x=px(a),z=pz(a),u=px(b)-x,w=pz(b)-z,p=px(c)-x,q=pz(c)-z;
     const det=u*q-w*p;
     if(abs(det)<1e-6)continue;
     const x0=Math.max(0,Math.ceil(x+Math.min(0,u,p))),x1=Math.min(n-1,x+Math.max(0,u,p));
     const z0=Math.max(0,Math.ceil(z+Math.min(0,w,q))),z1=Math.min(n-1,z+Math.max(0,w,q));
     for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){
       const f=((k-x)*q-(j-z)*p)/det,g=((j-z)*u-(k-x)*w)/det;
       if(f<0||g<0||f+g>1)continue;
       const h=(1-f-g)*v[a+1]+f*v[b+1]+g*v[c+1];
       bed[j*n+k]=Math.max(bed[j*n+k],h);
     }
   }
   return shoreDistance((x,z)=>bed[Math.floor(z*scale+n/2)*n+Math.floor(x*scale+n/2)],Y,extent,n);
 }
 const poolBank=poolBanks(rubble),disposeWater=lakeWater.userData.dispose;
 lakeWater.userData.dispose=()=>{poolBank.dispose();disposeWater()};
 // Keep the site's water mesh so the mirror camera excludes the surface itself.
 lakeWater.material.dispose();
 lakeWater.material=shader(wetShader+`
   varying vec3 projectedSea;
   uniform sampler2D poolBank,mirrorTex;
   void main(){
     vec2 p=wp.xz-hit;
     vec2 q=vec2(dot(p,vec2(-outflow.y,outflow.x)),dot(p,outflow));
     float t=phase,r=length(q),d=length(q*vec2(.78,1.));
     vec2 bank=texture2D(poolBank,.5+p/96.).rg;
     float shore=mix(bank.r*56.,56.,smoothstep(41.,48.,max(abs(p.x),abs(p.y))));
     float edge=exp(-.84*shore);
     // Foam spreads across the impact fan and is carried down the outlet.
     vec2 dir=mix(q/max(r,.01),vec2(0.,1.),smoothstep(4.,26.,q.y));
     // Blend two staggered samples so filaments travel outward without stretching indefinitely.
     vec2 age=fract(t*.34+vec2(0.,.5));
     float blend=abs(2.*age.x-1.);
     float swell=fnoise(q*.24+vec2(.15,-.39)*t);
     vec2 drift=dir*(3.8+2.1*swell);
     vec2 flowA=q-drift*age.x,flowB=q-drift*age.y+37.;
     float boil=mix(fnoise(flowA*.88+3.2*swell),fnoise(flowB*.88+3.2*swell),blend);
     float lace=mix(N(flowA*vec2(3.7,2.1)+4.1*boil),N(flowB*vec2(3.7,2.1)+4.1*boil),blend);
     float wave=d*2.85-t*5.4+8.*swell+3.6*boil+1.3*sin(q.x*.72+q.y*.32-t);
     float crest=pow(.5+.5*cos(wave),5.)*(.45+.66*boil);
     float ripple=N(wp.xz*vec2(1.9,6.4)+vec2(.51,-1.42)*t);
     float jetCloud=1.-smoothstep(3.,14.,d+6.*(.5-swell)+5.*(.5-boil));
     float plume=exp(-.046*abs(q.y)-.009*pow(abs(q.x+4.*sin(.21*q.y)+5.*swell-2.5),2.))*smoothstep(0.,10.,q.y);
     float foamNoise=.47*boil+.31*lace+.22*swell;
     float foam=jetCloud*(.41+.56*boil+.15*lace);
     foam+=smoothstep(.53,.78,foamNoise+.145*crest)*(.82*plume+.67*jetCloud+.32*edge);
     foam+=edge*(.09+.4*crest)*smoothstep(.28,.63,boil);
     float energy=exp(-.065*r);
     float aeration=clamp(energy*(.63+swell)+plume*(.22+.68*boil),0.,1.);
     vec3 c=mix(vec3(.023,.153,.185),vec3(.074,.514,.484),aeration);
     c=mix(c,vec3(.086,.327,.294),.58*(1.-bank.g)*edge);
     c*=.76+.42*swell+.24*ripple-.34*edge;
     c+=vec3(.44,.74,.76)*(crest*(.028+.22*energy)*ripple+.15*smoothstep(.74,.98,ripple));
     c=mix(c,vec3(.77,.914,.932),clamp(foam,0.,1.));
     vec2 uv=.5+.5*projectedSea.xy/max(.001,projectedSea.z);
     vec2 border=min(uv,1.-uv);
     vec2 offset=vec2(boil-.5+.17*sin(wave),ripple-.5+.24*cos(wave));
     offset*=vec2(.042,.123)*(.76+energy+.46*rain);
     vec3 refl=texture2D(mirrorTex,clamp(uv+offset*smoothstep(vec2(0.),vec2(.1),border),.001,.999)).rgb;
     float grazing=1.-abs(normalize(cameraPosition-wp).y);
     float bounce=(.18+.42*grazing*grazing+.13*edge)*(1.-smoothstep(.08,.66,foam));
     gl_FragColor=vec4(mix(grade(c,length(cameraPosition-wp),wp.y),refl,bounce),1.);
   }`,{uniforms:{...U,poolBank:{value:poolBank}},vertexShader:wetShader+`
   uniform float phase;
   varying vec3 wp,projectedSea;
   void main(){
     vec2 p=position.xz;
     float r=length(p);
     float h=.15*exp(-.073*r)*sin(2.85*r-5.4*phase+.6*sin(p.x));
     wp=vec3(p.x+hit.x,modelMatrix[3].y+h,p.y+hit.y);
     vec4 clip=projectionMatrix*viewMatrix*vec4(wp,1.);
     vec4 mirrored=clip-2.*h*(projectionMatrix*viewMatrix[1]);
     projectedSea=vec3(mirrored.x,-mirrored.y,mirrored.w);
     gl_Position=clip;
   }`});
 // At the lip the creek runs forward. After separation the drop follows
 // y = 1/2 g t², with slightly different initial speeds across the crest.
 const jet=(u,q,layer)=>{
   // The core stays coherent under gravity. Thin veils peel off the
   // sides and shear downwind with a wider cone of entrained air.
   const release=q*q*(.42+.58*q);
   const spread=1-.09*q+(.51+.61*layer)*release;
   const s=u*6.5*spread+.28*sin(u*27+q*8)*q+.52*release*sin(21*u)+release*(.67+.69*layer);
   const drop=70*q*q;
   const throwOut=10*q+(.86*sin(13*u)+.53*cos(31*u))*q+layer*q*(.93+1.23*q);
   return polar(s,53-throwOut-.22-layer*.13,70.11-drop+.13*sin(u*7+q*6));
 };
 const feed=new Batch();
 for(let k=0;k<36;k++){
   const a=k/18-1,b=(k+1)/18-1;
   feed.quad(jet(a,0,0),jet(b,0,0),polar(6.5*b,68,70.06),polar(6.5*a,68,70.06),0x9fb9bf);
 }
 feed.bake(decor,shader(wetShader+`void main(){float n=fnoise(wp.xz*2.-outflow*phase*2.);
    gl_FragColor=vec4(grade(vec3(.14,.27,.29)+n*.4,length(wp-cameraPosition),wp.y),1.);}`));
 for(let layer=0;layer<3;layer++){
   let b=new Batch();
   for(let j=0;j<=58;j++)for(let i=0;i<=76;i++){
     const q=j/58*1.008,u=i/38-1,pt=jet(u,q,layer);
     const k=b.point(pt,0xffffff,u,q);if(i&&j)b.ix.push(k-78,k-1,k,k-78,k,k-77);
   }
   const m=b.bake(decor,shader(`
    void main(){
      float layer=${layer}.0;
      float x=coord.x,q=coord.y;
      float flight=q*3.778-phase+layer*4.;
      vec2 flow=vec2(x*14.2,flight*3.2);
      float a=fnoise(flow+vec2(.61*fnoise(flow*.37),0.));
      float b=fnoise(flow*vec2(3.7,3.2)+vec2(a*.9,1.));
      float split=fnoise(vec2(x*17.+q*.37,4.26+phase*.19));
      float stripe=fnoise(vec2(x*56.+a*1.2,flight*1.8));
      float churn=fnoise(vec2(x*8.3+2.18*a,flight*5.5+split*3.4));
      float breakaway=smoothstep(.22,.97,q);
      float bubbles=.37*b+.26*churn+.23*a+.14*stripe;
      float wind=.178*(a-.5)+breakaway*(.672*(b-.5)+.45*(churn-.5));
      float wide=abs(x)+wind;
      float edge=1.-smoothstep(.91-.37*breakaway,1.,wide);
      float foam=smoothstep(.26,.70,bubbles+.075*q);
      float density=smoothstep(.14,.83,split*.47+.33*stripe+.2*b);
      float alpha=edge*(.83+.139*foam)*mix(1.,.719,breakaway);
      float rope=smoothstep(.26,.73,.698*split+.302*bubbles);
      if(layer>.5){
        alpha*=smoothstep(.28,.72,.64*bubbles+.36*split)*(.54+.26*breakaway);
        if(layer>1.5)alpha*=breakaway*.84;
      }
      // The opaque core is white in full sun. Light through the
      // lip and the outer fringes picks up glacial blue and cliff shade.
      float aerated=.33+.21*rope+.17*density+.29*foam+.051*breakaway;
      vec3 c=mix(vec3(.234,.425,.494),vec3(1.125,1.143,1.124),aerated);
      c*=.823+.113*stripe+.135*churn+.082*breakaway;
      c+=.121*(1.-smoothstep(.0,.079,q))*foam;
      c*=1.-.092*haze-.081*lightMix;
      gl_FragColor=vec4(grade(c,length(wp-cameraPosition),wp.y),alpha);
    }`,{transparent:true,depthWrite:false}));
   m.renderOrder=11+layer;
 }
 // Fine independently falling spray at the margins and a rising plume at the base.
 const droplets=new Batch();
 for(let j=0;j<3300;j++){
   const q=rnd(),u=rand(-1.25,1.25);
   droplets.point(jet(u,q,1),0xffffff,u,q);
 }
 const points=new T.BufferGeometry();
 points.setAttribute('position',new T.Float32BufferAttribute(droplets.vertices,3));
 points.setAttribute('uv',new T.Float32BufferAttribute(droplets.uv,2));
 const mistPts=new T.Points(points,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
  vertexShader:wetShader+`
    uniform float phase;varying float alpha;
    void main(){
     float q=fract(uv.y+phase/3.78);
     vec2 side=vec2(-outflow.y,outflow.x);
     float seed=fract(uv.y*84.7);
     vec2 p=hit+10.*(q-1.)*outflow+uv.x*side*(6.4+8.8*q*q*q)+outflow*q*(seed-.3)*7.;
     vec3 w=vec3(p.x,${(Y+70).toFixed(3)}-70.*q*q,p.y);
     alpha=smoothstep(.09,.65,q)*(.068+.213*seed);
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_PointSize=1.+seed*1.12;
    }`,
  fragmentShader:`uniform float night;varying float alpha;
    void main(){gl_FragColor=vec4(vec3(.86,.96,1.)*(1.-.68*night),alpha*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5))));}`}));
 mistPts.renderOrder=15;decor.add(mistPts);
 const vapor=new Batch();
 for(let i=0;i<68;i++){
   let a=rand(0,TAU),r=rand(1,19);
   const p=[foot[0]+r*cos(a)+2.7,Y+rand(1.,23.7)*(1.-.019*r),foot[2]+r*sin(a)-4],color=[rnd(),rand(.28,1),rnd()];
   const j=vapor.point(p,color,-1,-1);vapor.point(p,color,1,-1);vapor.point(p,color,1,1);vapor.point(p,color,-1,1);
   vapor.ix.push(j,j+1,j+2,j,j+2,j+3);
 }
 const cloud=vapor.bake(decor,shader(`
  void main(){
    float n=fnoise(2.9*coord+vec2(phase*-.22,-phase*.42)+hue.x*32.);
    float a=1.-smoothstep(.04,.97,length(coord)+.71*(n-.49));
    gl_FragColor=vec4(grade(vec3(.746,.813,.857)+.111*hue.y,100.,wp.y),a*(.062+.123*hue.z));
  }`,{transparent:true,depthWrite:false,vertexShader:`
   attribute vec3 tint;uniform float phase;
   varying vec3 wp,hue;varying vec2 coord;
   void main(){
    coord=uv;wp=position;hue=tint;
    vec4 p=modelViewMatrix*vec4(position,1.);
    p.xy+=vec2(1.8*sin(phase*.69+tint.x*22.),1.8*cos(phase*.43+tint.z*20.));
    p.xy+=uv*vec2(15.,13.)*tint.y;gl_Position=projectionMatrix*p;
   }`}));
 cloud.renderOrder=17;cloud.frustumCulled=false;
 return {view};
}
