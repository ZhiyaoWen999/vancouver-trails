import * as T from './vendor/three.module.min.js';
import survey from './survey.js';
const {sin,cos,abs,pow,max,min,PI,exp,atan2}=Math,TAU=PI*2;
export const clamp=(x,l=0,h=1)=>min(h,max(l,x));
const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const p=(x,y,z)=>[x,y,z],mix=(a,b,t)=>a+(b-a)*t;
let seed;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const R=(a,b)=>mix(a,b,rand()),pick=a=>a[Math.floor(rand()*a.length)];
const rgb=n=>typeof n=='number'?[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]:n;
const shade=(col,k)=>{let c=rgb(col);return [c[0]*k,c[1]*k,c[2]*k]};
const blend=(a,b,t)=>{a=rgb(a);b=rgb(b);return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]};
function hash(a,b){let i=Math.imul(a,1597334677)^Math.imul(b,3812015801);i=Math.imul(i^(i>>>16),2246822519);return ((i^(i>>>13))>>>0)/4294967296}
function noise(x,y){let a=Math.floor(x),b=Math.floor(y),u=ease(0,1,x-a),w=ease(0,1,y-b);
return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),w)}
function tex(size,fn){const el=document.createElement('canvas');el.width=el.height=size;fn(el.getContext('2d'),size);const t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const GLSL=`
uniform float night;uniform float haze;uniform float autumn;uniform float ice;uniform float bloom;uniform float arctic;uniform float rain;
uniform float lightMix;
uniform float timeWind;uniform vec2 solarDir;
uniform vec3 mist;
uniform float density;
uniform sampler2D grain;
float N(vec2 p){return texture2D(grain,p/256.).r;}
#ifdef PIER
vec3 pierLampVector(vec3 point){
 float lane=clamp(floor(point.z/16.+.5)*16.,-176.,80.);
 float offset=lane>52.?5.19:2.44;
 return vec3(point.x<0.?-offset:offset,8.46,lane)-point;
}
#endif
float fnoise(vec2 p){return N(p)*.54+N(2.16*p)*.27+N(p*4.55)*.13+N(9.26*p)*.06;}
vec3 grade(vec3 c,float dist, float y){
 float luma=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,vec3(luma)*vec3(.9,.96,1.03),haze*.37);
 vec3 dusk=c*vec3(1.085,.832,.716)+vec3(.056,.028,.047);
 vec3 fog=mix(mist,vec3(1.,.692,.53),lightMix);
 float a=1.-exp(-max(0.,dist-12.)*density);
 vec3 toned=mix(mix(c,dusk,lightMix),fog,a*(.86-.33*smoothstep(20.,500.,y)));
 float vapour=1.-exp(-max(0.,dist)*haze*.0062);
 toned=mix(toned,vec3(.65,.729,.74),vapour*.86);
 return mix(toned,toned*vec3(.17,.27,.42)+vec3(.014,.034,.069),night);
}`;
const worldVert=`
varying vec3 wp;
varying vec3 hue;
varying vec2 coord;
varying vec3 vNormal;
attribute vec3 tint;
#ifdef POT
 varying vec3 trapP;
#endif
void main(){
 #ifdef POT
   trapP=position;
 #endif
 wp=(modelMatrix*vec4(position,1.)).xyz;
 vNormal=mat3(modelMatrix)*normal;
 hue=tint;
 coord=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
function mat(uniforms,style,real){
if(uniforms.siteId)return siteSurface(uniforms,style);
const coastPass=!!uniforms.coastSun;
const fragmentShader=GLSL+(coastPass?coastalLight:'')+`
varying vec3 hue;
varying vec3 wp;
varying vec2 coord;
uniform sampler2D branch;
uniform sampler2D sheet;
vec3 atlas(vec2 q,vec2 tile){vec2 w=q+.58*vec2(fnoise(q*.41+3.7),fnoise(q*.41+19.1));return texture2D(sheet,tile+vec2(.006)+.488*abs(fract(.5*w)*2.-1.)).rgb;}
void main(){
 float d=length(wp-cameraPosition);
 vec3 color=hue;
 #ifdef FOLIAGE
  vec4 col=texture2D(branch,coord);
  if(col.a < .39)discard;
  color*=.67+.5*col.r;
 #endif
 #ifdef LAND
   ${pavingGLSL}
 #endif
 #ifdef STANLEY
 #if defined(STONE)||defined(RIPRAP)
   ${stoneGLSL}
 #endif
 #else
 #ifdef STONE
   #ifdef DETAIL
     vec3 normal=abs(normalize(cross(dFdx(wp),dFdy(wp))));
     normal*=normal; normal*=normal;
     normal/=max(.001,normal.x+normal.y+normal.z);
     vec2 tile=hue.g>1.04*hue.r?vec2(.5,0.):vec2(.5,.5);
     vec3 gr=normal.x*atlas(wp.zy*.35,tile)+normal.y*atlas(wp.xz*.35,tile)+normal.z*atlas(wp.xy*.35,tile);
     color*=.28+1.62*gr;
     color*=.8+.31*N(wp.xz+wp.y*.77);
   #endif
   color=mix(color*.55,color,smoothstep(-1.87,-1.27,wp.y));
 #endif
 #endif
 #ifdef BARK
   vec3 bark=atlas(vec2(wp.x*.8+wp.z*.54,wp.y*.55),vec2(0.,0.));
   color*=.54+bark*1.73;
 #endif
 #ifdef METAL
   color*=.89+.15*N(wp.xz*4.+wp.y*3.);
 #endif
 #ifdef EARTH
  vec3 nor=normalize(cross(dFdx(wp),dFdy(wp)));
  float soil=N(wp.xz*1.1);
  vec3 dry=atlas(wp.xz*.141+vec2(wp.y*.07),vec2(.5,.5));
  vec3 veg=atlas(wp.xz*.176,vec2(.5,0.));
  float fertile=step(hue.r*1.1,hue.g);
  color*=mix(vec3(.94),.45+1.08*mix(dry,veg,fertile)+.08*soil,1.-smoothstep(52.,230.,d));
  color*=mix(1.,.76+.38*smoothstep(.27,.68,fnoise(wp.xz*.53)),fertile*(1.-smoothstep(26.,110.,d)));
  color*=mix(1.,.79+.35*fnoise(wp.xz*.19)+.19*N(wp.xz*.42),smoothstep(120.,370.,d));
  color=mix(color,vec3(.92,.946,.934)*(.85+.18*soil),ice*smoothstep(.23,.97,abs(nor.y))*.95);
 #endif
 #ifdef PLACE
 float surf=dot(abs(normalize(cross(dFdx(wp),dFdy(wp)))),vec3(.21,.68,.38));
 color*=.82+.31*surf;
 if(d<120.){
   vec2 a=vec2(wp.x+wp.z,wp.y);
   color*=.81+.31*N(a*.83)+.12*N(a*6.);
   if(hue.r>hue.g*1.14&&hue.b<.42)color*=.66+atlas(vec2(.09*(wp.x+wp.z),wp.y*.5),vec2(0.,0.)).r;
 }
 #endif
 #ifdef PATH
 color*=.69+atlas(.19*wp.xz,vec2(.5,.5))*.78;
 color*=.79+.24*smoothstep(.32,.59,fnoise(wp.xz*.45));color=mix(color,vec3(.77,.81,.84),.65*ice);
 #endif
 #ifdef TOWN
 color*=.5+atlas(.19*wp.xz,vec2(0.,.5));
 #endif
 #ifdef RIVER
 color+=vec3(.23)*smoothstep(.5,.66,N(wp.xz*3.+vec2(timeWind*1.7,0.)));
 #endif
 #if defined(LEAVES)||defined(FOLIAGE)
 float sunlit=N(wp.xz*.28+wp.y*.28);
 color=mix(color,vec3(.81,.386,.084)*(.7+sunlit*.5),autumn*.62*smoothstep(.36,.86,sunlit));
 color=mix(color,vec3(.75,.91,.514),bloom*.22*sunlit);
 color=mix(color,vec3(.82,.89,.9),ice*.82*smoothstep(.28,.75,sunlit));
 #endif
 #ifdef LAND
 color=mix(color,vec3(.86,.9,.91),ice*.52);
 #endif
 #ifdef STANLEY
   #ifdef GROVE
     float needles=N(wp.xz*.47+wp.y*.81);float profile=(.82-.48*coord.y)*(1.-smoothstep(.61,1.,coord.y))+.54*(needles-.41);
     if(abs(coord.x-.5)*2.>profile)discard;
     color*=.62+.49*needles+.27*coord.x;color=mix(color,vec3(.08,.15,.111),.36);
   #endif
   #if defined(RIPRAP)||defined(STONE)||defined(LAND)||defined(BLOCK)||defined(BENCH)
    color=coastalShade(wp,d,color);
   #endif
   #ifdef METAL
     vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
     float lambert=max(0.,dot(n,normalize(vec3(solarDir.x,.86,solarDir.y))));
     vec3 eye=normalize(cameraPosition-wp);
     float edge=pow(1.-clamp(dot(eye,n),0.,1.),4.);
     vec2 plane=vec2(dot(wp.xz,vec2(.814,.581)),wp.y+1.8);
     float runoff=fnoise(plane*vec2(1.4,.157));
     color*=.81+.31*lambert+.13*max(n.y,0.);
     if(plane.y<13.1){
       float waterMark=plane.y+.27*(runoff-.5)+.09*N(plane*7.);
       float coat=1.-smoothstep(.13,1.57,waterMark);
       color*=.87+.19*runoff+.16*N(plane*3.);
       color=mix(color,vec3(.082,.127,.107)*(.46+runoff),coat*.72);
       color+=.06*vec3(.93,.83,.69)*(1.-smoothstep(.02,.14,abs(waterMark-.97)));
       color*=.81+.19*smoothstep(-.17,.36,plane.y);
     }else{
       color=mix(color,color*vec3(.85,.81,.76),smoothstep(.56,.78,runoff));
       color+=vec3(.052,.073,.082)*edge*(.4+.6*lambert);
     }
   #endif
   #if defined(RIPRAP)||defined(STONE)||defined(LAND)||defined(BLOCK)||defined(BENCH)
    {
    vec3 nr=normalize(cross(dFdx(wp),dFdy(wp)));
    float shower=1.-smoothstep(.025,.106,abs(haze-.62));
    float wet=shower*mix(.43,1.,smoothstep(.28,.53,fnoise(wp.xz*.82)));
    float grazing=pow(1.-clamp(dot(nr,normalize(cameraPosition-wp)),0.,1.),3.);
    color=color*(1.-.264*wet)+wet*grazing*vec3(.122,.158,.167)*max(.12,nr.y);
    }
   #endif
 #endif
 
 #if defined(RACK)||defined(TIMBER)||defined(HERB)||defined(LITTER)
 vec3 norm=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 eyeR=normalize(cameraPosition-wp);
 vec3 sunR=normalize(vec3(-.275,1.,-.37));
 float litR=max(dot(norm,sunR),0.);
 float skyR=norm.y*.5+.5;
 float edgeR=pow(1.-max(0.,dot(norm,eyeR)),3.);
 #ifdef RACK
  float metallic=smoothstep(.19,.4,max(hue.b,hue.r));
  color*=.56+.22*skyR+.34*litR;
  color+=mix(vec3(.035,.051,.046),vec3(.17,.24,.32),skyR)*(.15+.89*edgeR)*(.4+metallic);
  color+=vec3(1.,.965,.87)*pow(max(0.,dot(norm,normalize(sunR+eyeR))),47.)*(.21+.56*metallic);
 #endif
 #ifdef TIMBER
  vec2 st=vec2((wp.x+wp.y)*42.,wp.z*.93);
  float rings=fnoise(st+vec2(2.3*N(st*.18),0.));
  float lines=N(st*vec2(4.,2.)+rings*3.);
  color*=.59+.42*rings+lines*.25+.22*litR;
  color+=vec3(.14,.12,.095)*edgeR;
 #endif
 #ifdef HERB
  color*=.72+.39*litR+.24*N(wp.xz*3.);color+=vec3(.082,.064,.018)*skyR;
 #endif
 color=coastalShade(wp,d,color);
 #endif
 #ifdef BLOCK
 color*=.82+.22*N(wp.xz*61.);
 #endif
 color=grade(color,d,wp.y);
 #ifdef PLACE
 if(hue.b>hue.r&&d>90.&&wp.y>7.){
   vec2 cells=vec2(wp.x+wp.z,wp.y)/(d>950.?10.:3.2);
   float win=fract(sin(dot(floor(cells),vec2(1.48,32.16)))*1417.34);
   float on=step(.61,win)*step(.42,fract(cells.y))*step(.29,fract(cells.x));
   color+=night*on*.83*mix(vec3(1.,.69,.31),vec3(.81,.94,1.),step(.84,win));
 }
 #endif
 gl_FragColor=vec4(color,1.);
}`;
return new T.ShaderMaterial({vertexShader:worldVert,fragmentShader,uniforms,defines:{[style]:1,...(coastPass?{STANLEY:1}:{}),...(real?{DETAIL:1}:{})},side:T.DoubleSide})}
class Batch{
 constructor(){this.vertices=[];this.colors=[];this.uv=[];this.normals=[];this.ix=[]}
 point(a,col,u=0,w=0,n=null){let i=this.vertices.length/3;this.vertices.push(...a);this.colors.push(...rgb(col));this.uv.push(u,w);if(n)this.normals.push(n[0],n[1],n[2]);else this.normals.push(0,0,0);return i}
 faceN(a,b,c){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
  return [nx/l,ny/l,nz/l];
 }
 tri(a,b,c,col,co2=col,co3=col,n=null){const fn=n||this.faceN(a,b,c);this.ix.push(this.point(a,col,0,0,fn),this.point(b,co2,0,0,fn),this.point(c,co3,0,0,fn))}
 quad(a,b,c,d,col,k=col,n=null){const fn=n||this.faceN(a,b,c);let i=this.point(a,col,0,0,fn);this.point(b,col,1,0,fn);this.point(c,k,1,1,fn);this.point(d,k,0,1,fn);this.ix.push(i,i+1,i+2,i,i+2,i+3)}
 box(x,y,z,w,h,b,col,rot=0){
  const si=sin(rot),cs=cos(rot),a=w*.5,e=b*.5;
  const f=(i,j,k)=>[x+i*a*cs-k*e*si,y+j*h*.5,z+k*e*cs+i*a*si];
  const bl=f(-1,-1,1),br=f(1,-1,1),fl=f(-1,-1,-1),fr=f(1,-1,-1),tl=f(-1,1,1),tr=f(1,1,1),xl=f(-1,1,-1),xr=f(1,1,-1);
  this.quad(bl,br,tr,tl,shade(col,.92));this.quad(fl,fr,xr,xl,shade(col,.82));this.quad(bl,fl,xl,tl,shade(col,.68));this.quad(br,fr,xr,tr,col);this.quad(tl,tr,xr,xl,shade(col,1.14));this.quad(bl,br,fr,fl,shade(col,.54))
 }
 rod(a,b,r,col,r2=r,n=6,cap=false){
  const smooth=n>=5;
  if(smooth)n=Math.max(n,14);
  const diff=v(...b).sub(v(...a)),len=diff.length()||1,axis=diff.multiplyScalar(1/len),u=v(0,1,0);
  if(abs(axis.y)>.97)u.set(1,0,0);
  u.cross(axis).normalize();const w=axis.clone().cross(u);
  const slope=smooth?(r-r2)/len:0,capTop=[axis.x,axis.y,axis.z],capBot=[-axis.x,-axis.y,-axis.z];
  let pr,pq,prN;
  for(let i=0;i<=n;i++){
   let angle=TAU*i/n,dx=cos(angle)*u.x+sin(angle)*w.x,dy=cos(angle)*u.y+sin(angle)*w.y,dz=cos(angle)*u.z+sin(angle)*w.z;
   let m=[a[0]+r*dx,a[1]+r*dy,a[2]+r*dz],q=[b[0]+r2*dx,b[1]+r2*dy,b[2]+r2*dz];
   let rn=null;
   if(smooth){
    const rnx=dx+slope*axis.x,rny=dy+slope*axis.y,rnz=dz+slope*axis.z,rl=Math.hypot(rnx,rny,rnz)||1;
    rn=[rnx/rl,rny/rl,rnz/rl];
   }
   if(i){
    let h=shade(col,.87+.23*dx+.15*dy+.065*dz);
    if(smooth){
     let k=this.point(pr,h,0,0,prN);this.point(m,h,1,0,rn);this.point(q,h,1,1,rn);this.point(pq,h,0,1,prN);
     this.ix.push(k,k+1,k+2,k,k+2,k+3);
    }else this.quad(pr,m,q,pq,h);
    if(cap){this.tri(pq,q,b,col,col,col,capTop);this.tri(pr,m,a,shade(col,.56),shade(col,.56),shade(col,.56),capBot)}
   }
   pr=m;pq=q;prN=rn
  }
 }
 addGeometry(geo,x=0,y=0,z=0,ry=0,sx=1,sy=1,sz=sx,tintMul=null){
  const pos=geo.getAttribute('position'),nor=geo.getAttribute('normal'),col=geo.getAttribute('tint'),uv=geo.getAttribute('uv'),idx=geo.getIndex();
  if(!pos||!idx)return;
  const base=this.vertices.length/3,cs=cos(ry),si=sin(ry),tm=tintMul?rgb(tintMul):null;
  const isx=sx?1/sx:1,isy=sy?1/sy:1,isz=sz?1/sz:1;
  for(let i=0;i<pos.count;i++){
   const lx=pos.getX(i)*sx,ly=pos.getY(i)*sy,lz=pos.getZ(i)*sz;
   this.vertices.push(x+lx*cs+lz*si,y+ly,z-lx*si+lz*cs);
   if(nor){
    const lnx=nor.getX(i)*isx,lny=nor.getY(i)*isy,lnz=nor.getZ(i)*isz;
    const wnx=lnx*cs+lnz*si,wny=lny,wnz=-lnx*si+lnz*cs,nl=Math.hypot(wnx,wny,wnz)||1;
    this.normals.push(wnx/nl,wny/nl,wnz/nl);
   }else this.normals.push(0,0,0);
   if(col){
    const cr=col.getX(i),cg=col.getY(i),cb=col.getZ(i);
    if(tm)this.colors.push(cr*tm[0],cg*tm[1],cb*tm[2]);else this.colors.push(cr,cg,cb);
   }else if(tm)this.colors.push(tm[0],tm[1],tm[2]);else this.colors.push(1,1,1);
   if(uv)this.uv.push(uv.getX(i),uv.getY(i));else this.uv.push(0,0);
  }
  for(let k=0;k<idx.count;k++)this.ix.push(base+idx.getX(k));
 }
 bake(parent,material){
  if(!this.ix.length)return;
  const geo=new T.BufferGeometry();geo.setIndex(this.ix);
  geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3));geo.setAttribute('tint',new T.Float32BufferAttribute(this.colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
  geo.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));
  const m=new T.Mesh(geo,material);parent.add(m);return m;
 }
}
// Branches grow from the main spine. Cards are distributed in 3D whorls around each trunk.
function bough(c,width){
 c.lineCap='round';c.lineJoin='round';
 function limb(x,y,l,ang,d){
 let ex=x+cos(ang)*l,ey=y+sin(ang)*l;
 const tone=Math.round(R(115,255));
 c.strokeStyle='rgb('+tone+','+tone+','+tone+')';c.lineWidth=[1.34,2.2,4.1,8][d];
 c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
 if(!d)return;
 const count=[0,6,10,16][d];
 for(let i=1;i<=count;i++){
  let t=i/count;
  for(let j of [-1,1])limb(mix(x,ex,t),mix(y,ey,t),l*(d===3?.46:.34)*R(.64,1.03)*(1-.72*t),ang+j*R(.54,1.38),d-1);
 }
 }
 limb(width*.5,width-5,width*.93,-PI*.5,3)
}
function sky(uniforms,real){
 const dome=new T.Mesh(new T.SphereGeometry(31000,48,24),new T.ShaderMaterial({uniforms,depthWrite:false,side:T.BackSide,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
 defines: {...(['panorama','chief','brandywine','wedge','porteau','cypress','joffre','lake','cove','golden','downtown','steveston','whiterock','lynn',...pacificStops].includes(uniforms.siteId?.value)?{PACIFIC:1}:{}),...(uniforms.siteId?.value==='downtown'?{DOWNTOWN:1}:{}),...(['panorama','chief','wedge','joffre','lake','porteau'].includes(uniforms.siteId?.value)?{PEAK_SKY:1}:{}),...(['lynn','cove','whiterock','steveston'].includes(uniforms.siteId?.value)?{COASTAL_SKY:1}:{}),...(uniforms.siteId?.value==='cypress'?{LOOKOUT:1}:{}),...(uniforms.siteId?.value==='bay'?{ENGLISH_BAY:1}:{}),...(uniforms.siteId?.value==='whiterock'?{PIER:1}:{}),...(real?{DETAIL:1}:{}),...(uniforms.coastSun?{NARROWS:1}:uniforms.siteId?{HIGHLANDS:1}:{})},fragmentShader:GLSL+`
 uniform sampler2D horizon,cloudDeck;uniform float sunAlt;
 #ifdef LOOKOUT
   uniform float deepNight;
 #endif
 #ifdef ENGLISH_BAY
   uniform vec4 bayGlow[6];
 #endif
 varying vec3 dir;
 uniform float phase;
 void main(){
  vec3 d=normalize(dir);float h=max(d.y,0.);
  vec3 sunDir=normalize(vec3(.84,mix(.64,.185,lightMix),-.73));
  float angle=distance(d,sunDir);
  vec3 horiz=mix(vec3(.93,.944,.862),vec3(1.,.715,.495),lightMix);
  vec3 top=mix(vec3(.145,.548,.789),vec3(.262,.384,.593),lightMix);
  vec3 col=mix(horiz,top,pow(smoothstep(-.028,.67,h),.37));
  vec2 co=d.xz/(max(0.,h)+.095)*1.67+vec2(1.2+phase*.0019,5.);
  float cloud=fnoise(co);
  float puff=clamp((cloud-.47)*4.4,0.,1.)*smoothstep(-.025,.09,h);
  vec3 cloudCol=mix(vec3(.85,.89,.9),vec3(1.,.995,.946),smoothstep(.48,.64,cloud+.075*N(co*1.46+vec2(.5,1.))));
  col=mix(col,cloudCol*mix(vec3(1.),vec3(1.,.82,.706),lightMix),puff*.92);
  float halo=.064/(.13+pow(angle,1.48))+.38*exp(-14.*angle);
  col+=vec3(1.,.86,.64)*(halo+smoothstep(.027,.023,angle)*.88);
  #ifdef DETAIL
    float angleUV=atan(d.x,-d.z)/6.283185+0.105;
    float vy=.113+asin(clamp(d.y,-1.,1.))/.785;
    float alpineCamera=step(550.,cameraPosition.y);
    vy+=.104*alpineCamera;
    vec3 scenery=texture2D(horizon,vec2(1.0-abs(fract(angleUV)*2.-1.),clamp(vy,.015,.997))).rgb;
    vec2 valleyUV=d.xz/max(.04,-d.y);
    vec3 valley=mix(vec3(.165,.28,.278),vec3(.48,.62,.69),.76+.25*fnoise(valleyUV*6.));
    scenery=mix(scenery,mix(valley,scenery,smoothstep(.14,.245,vy)),alpineCamera);
    scenery=mix(scenery,vec3(.68,.81,.894),.092*(1.-smoothstep(.06,.57,h)));scenery=mix(scenery,scenery*vec3(1.113,.811,.723)+vec3(.106,.044,.059),lightMix);
    col=mix(scenery,col,smoothstep(.83,1.04,vy));
  #else
    col=mix(col,mix(vec3(.255,.675,.87),vec3(.965,.82,.651),lightMix),.115);
  #endif
  #ifdef NARROWS
    float solar=distance(d,normalize(vec3(solarDir.x,.245,solarDir.y)));
    col+=vec3(.091,.064,.028)*exp(-4.9*solar);
  #elif defined(HIGHLANDS)
    float solar=distance(d,normalize(vec3(solarDir.x,sunAlt,solarDir.y)));
    col+=vec3(.105,.076,.037)*exp(-5.1*solar);
  #else
    float solar=distance(d,normalize(vec3(solarDir.x,.10,solarDir.y)));
  #endif
  col+=lightMix*vec3(1.,.45,.18)*(.52*exp(-solar*6.)+1.35*(1.-smoothstep(.022,.026,solar)));
  #ifdef PACIFIC
    float rot=atan(-d.x,d.z)/6.2831853+.5;
    float el=asin(clamp(d.y,-1.,1.))*.63661977;
    vec2 texSky=vec2(rot+.58+phase*.000071,clamp(el,.007,.998));
    // Differentiate the direction, not a longitude with a ±π cut.
    vec2 da=vec2(-d.z,d.x)/max(.0001,6.2831853*dot(d.xz,d.xz));
    vec2 dx=vec2(dot(da,dFdx(d.xz)),dFdx(texSky.y));
    vec2 dy=vec2(dot(da,dFdy(d.xz)),dFdy(texSky.y));
    // Some ANGLE backends still apply anisotropy across the cut. Use
    // the footprint of the continuous direction at that meridian.
    vec2 side=vec2(textureSize(cloudDeck,0));
    float mip=log2(max(1.,max(length(dx*side),length(dy*side))));
    vec3 veil=(d.z<0.&&abs(d.x)<.023?textureLod(cloudDeck,texSky,mip):textureGrad(cloudDeck,texSky,dx,dy)).rgb;
    vec3 blue=veil*vec3(.88,1.043,1.124)+vec3(-.046,.013,.016);
    float vapour=smoothstep(-.006,.092,el);
    blue=mix(vec3(.756,.837,.917),blue,.12+.88*vapour);
    #ifdef COASTAL_SKY
      // Cool marine air scatters light close to the horizon. The
      // lit cloud tops retain a warm, nearly neutral white.
      float cirrus=smoothstep(.34,.73,veil.r);
      blue+=cirrus*vec3(.146,.071,.016);
      blue=mix(vec3(.759,.832,.887),blue,smoothstep(-.032,.173,el));
    #endif
    #ifdef PEAK_SKY
      float cirrus=smoothstep(.31,.86,veil.r);
      vec3 clearBlue=mix(vec3(.682,.808,.925),vec3(.119,.316,.603),smoothstep(-.04,.39,el));
      blue=mix(clearBlue,blue,.44+.54*cirrus);
      blue+=vec3(.178,.123,.066)*cirrus;
      blue+=vec3(.113,.094,.058)*(1.-smoothstep(-.038,.079,el));
    #endif
    vec3 setting=mix(vec3(.994,.656,.42),blue*vec3(1.02,.83,.88),smoothstep(-.058,.32,el));
    setting+=.23*max(vec3(0.),veil-vec3(.6))*vec3(1.,.69,.38);
    col=mix(blue,setting,lightMix);
    float disc=smoothstep(.21,.84,lightMix)*(1.-smoothstep(.011,.016,solar));
    col+=vec3(1.,.61,.29)*(.54*lightMix*exp(-solar*7.)+1.48*disc);
  #endif
  float bank=fnoise(.48*co+vec2(-phase*.007,3.1))-.5;
  float storm=1.-smoothstep(.02,.122,abs(haze-.62));
  vec3 cover=vec3(.7,.772,.797)*(1.-.24*h+bank*.16);
  cover*=1.-storm*(.085+.23*smoothstep(.12,.57,h)-bank*.24);
  col=mix(col,cover,smoothstep(.0,1.1,haze)*.9+storm*.105);
  vec2 sf=vec2(atan(d.x,d.z),asin(d.y))*168.;
  vec2 cell=floor(sf);
  float flick=fract(sin(dot(cell,vec2(21.235,73.912)))*7145.);
  float star=step(.959,flick)*(1.-smoothstep(.045,.31,length(fract(sf)-.5)))*smoothstep(.025,.28,h)*(1.-haze*.88);
  star*=.64+.29*sin(phase*1.68+cell.x);
  vec3 nocturne=mix(vec3(.065,.132,.206),vec3(.008,.016,.062),sqrt(h));
  nocturne+=vec3(star)+vec3(.21,.24,.39)*cloud*exp(-pow(abs(h-.57+.24*sin(d.x*3.65))*6.,2.));
  #ifdef ENGLISH_BAY
    vec3 moonDir=normalize(vec3(-.352,.434,.855));
    float moon=distance(d,moonDir);
  #else
    float moon=distance(d,normalize(vec3(-solarDir.x,.48,solarDir.y)));
  #endif
  nocturne+=vec3(.94,.93,.78)*(.24*exp(-moon*14.)+1.-smoothstep(.025,.029,moon));
  nocturne=mix(nocturne,vec3(.089,.124,.161)*(.97+bank*.19),haze*.93);
  #ifdef DETAIL
    float ridgeMask=smoothstep(.08,.245+alpineCamera*.023,h);
    nocturne=mix(scenery*vec3(.163,.242,.34)+vec3(.008,.017,.034),nocturne,ridgeMask);
  #endif
  #ifdef ENGLISH_BAY
    float city=exp(-11.*abs(h-.016))*(.51+.49*cloud);
    // A soft marine layer scatters the light of the city and the active
    // shells. Keep the clear areas dark, with a few brighter stars.
    vec2 drift=vec2(phase*.0038,-phase*.0011);
    vec2 direction=d.xz/(.149+h);
    float veil=fnoise(direction*vec2(1.82,2.34)+drift);
    float curl=fnoise(direction*vec2(3.,8.)+drift+2.1*veil);
    float stratus=smoothstep(.417,.77,.72*veil+.28*curl)*exp(-1.97*h);
    vec3 coastal=mix(vec3(.113,.191,.32),vec3(.009,.019,.072),smoothstep(-.032,.49,h));
    coastal+=vec3(.138,.142,.176)*stratus+.39*star*(1.-stratus);
    coastal+=vec3(.067,.064,.13)*exp(-moon*4.1);
    coastal+=vec3(.296,.122,.057)*city+vec3(.013,.029,.069)*exp(-h*2.);
    float windows=N(vec2(floor(angleUV*2600.),floor(h*510.)));
    coastal+=vec3(.94,.66,.35)*smoothstep(.81,.99,windows)*smoothstep(.004,.018,h)*(1.-smoothstep(.018,.045,h));
    for(int j=0;j<6;j++){
      vec4 shell=bayGlow[j];
      vec3 loc=normalize(vec3(-190.,72.,shell.w)-cameraPosition);
      float radius=length(loc-d);
      coastal+=min(shell.rgb,vec3(.68))*(.32+.79*stratus)*exp(-radius*6.9);
    }
    // A small lunar disc with a warm centre, silver aureole and an
    // unobstructed dark surround, composited after the coastal haze.
    float maria=fnoise((d.xy-moonDir.xy)*142.+.27);
    float disk=1.-smoothstep(.0117,.0139,moon);
    coastal+=vec3(.35,.482,.704)*(.44*exp(-moon*20.)+.61*exp(-moon*57.));
    coastal=mix(coastal,vec3(1.38,1.31,1.15)*(.58+.71*maria),disk);
    nocturne=mix(coastal,vec3(.096,.133,.186)*(.939+.21*veil),haze*.96);
  #endif
  #ifdef PIER
    // Thin marine haze scatters light from the south shore. Leave
    // open sky above the pier, with a band of lower broken cloud.
    float marineMist=exp(-7.6*h);
    vec2 marineUV=d.xz/(.176+h)+vec2(phase*.0022,6.8);
    float fogBank=smoothstep(.436,.836,fnoise(marineUV*vec2(1.71,3.38)));
    vec3 horizonGlow=mix(vec3(.114,.156,.249),vec3(.369,.192,.115),exp(-23.*h));
    nocturne+=horizonGlow*marineMist*(.68+.32*fogBank);
    nocturne+=vec3(.061,.089,.113)*fogBank*(1.-.63*haze);
  #endif
  #ifdef DOWNTOWN
    // City skyglow is strongest close to the roof line. Only a few
    // of the brightest stars are visible above this street canyon.
    float vapourGlow=smoothstep(.21,.72,bank+.43);
    vec3 downtownSky=mix(vec3(.107,.173,.295),vec3(.015,.036,.093),smoothstep(.0,.83,h));
    downtownSky+=vec3(.156,.091,.067)*(.31+.98*vapourGlow+.62*rain)*exp(-3.13*h);
    downtownSky+=vec3(.076,.067,.079)*vapourGlow*(.44+.81*rain);
    nocturne=mix(downtownSky,nocturne,.086*(1.-rain));
    nocturne+=vec3(.428,.528,.686)*exp(-moon*19.)*(1.-haze);
    col=mix(col,nocturne,smoothstep(.0,.95,night)*.44);
  #endif
  #ifdef LOOKOUT
    // From the high lookout the last warm light is a thin strip. The
    // base of a bank of high cloud also picks up light from the city.
    float horizonD=abs(d.y+.009);
    vec2 wisps=d.xz/(.172+h)+vec2(.0032*phase,2.01);
    float striae=fnoise(wisps*vec2(2.67,4.96));
    float ridgeWisps=fnoise(wisps*vec2(6.32,9.19)+1.5*striae);
    float wisp=smoothstep(.397,.736,.72*striae+.28*ridgeWisps);
    vec3 nightSky=mix(vec3(.162,.284,.495),vec3(.026,.061,.164),smoothstep(-.039,.165,h));
    nightSky=mix(nightSky,vec3(.008,.021,.059),smoothstep(.092,.54,h));
    float west=.63+.37*d.x;
    float afterglow=exp(-horizonD*33.)*(.63+.46*west);
    nightSky+=vec3(.617,.228,.057)*afterglow*(.73+.27*wisp);
    nightSky+=vec3(.214,.126,.113)*exp(-horizonD*7.1)*wisp;
    nightSky+=vec3(.108,.118,.17)*(.43+.7*ridgeWisps)*wisp+star*(.62-.43*wisp);
    nightSky=mix(nightSky,vec3(.127,.148,.209)+afterglow*vec3(.15,.113,.078),.81*haze);
    nightSky=mix(nightSky,nightSky*vec3(.36,.48,.65)+vec3(.012,.017,.042),deepNight);
    col=mix(col,nightSky,smoothstep(.015,.69,night));
    nocturne=nightSky;
  #endif
  gl_FragColor=vec4(mix(col,nocturne,night),1.0);
 }`}));
 // Shade clouds and stars only in the parts of the sky that remain visible
 // behind opaque terrain, buildings and water. Transparent effects follow.
 dome.frustumCulled=false;dome.renderOrder=1000;return dome
}
function ocean(uniforms,y,real){
const m=new T.Mesh(new T.PlaneGeometry(6400,6400),new T.ShaderMaterial({uniforms,defines:real?{DETAIL:1}:{},side:T.DoubleSide,
vertexShader:`varying vec3 wp;varying vec4 clip;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(wp,1.);gl_Position=clip;}`,
fragmentShader:GLSL+`
uniform sampler2D mirrorTex;uniform float phase;varying vec3 wp;varying vec4 clip;
void main(){
 vec3 ray=wp-cameraPosition;
 float d=length(ray);
 vec3 dir=ray/d;
 vec2 uv=clip.xy/clip.w*.5+.5;
 vec2 st=wp.xz;float t=phase;
 float k=1./(1.+.018*d);
 vec2 a=st*vec2(1.,5.2);
 float w=N(a*.7+vec2(t*.42,t))+.6*N(a*1.9+vec2(-t*.39,t*.78))+.34*N(a*4.-t*.45);
 #ifdef DETAIL
 w+=.24*(N(2.6*a+vec2(t*1.2,t*1.8))-.5)+.21*(N(st*vec2(7.,21.)-t*.7)-.5);
 #else
 w=floor(w*6.)/6.;
 #endif
 vec2 off=vec2(N(st*vec2(1.4,4.)+t*.67)-.5,w-.97);
 vec3 refl=texture2D(mirrorTex,vec2(uv.x,1.-uv.y)+off*vec2(.018,.046)*(.31+.98*k)).rgb;
 float band=N(st*vec2(.04,.2)+.06*t);
 vec3 base=mix(vec3(.052,.338,.442),vec3(.14,.703,.696),clamp(k*1.15-.33+band*.22,0.,1.));
 base=mix(base,vec3(.188,.413,.52),lightMix*.68);
 float sky=pow(clamp(1.+dir.y,0.,1.),3.);
 vec3 col=mix(base,refl,.12+.49*sky);
 col+=vec3(.074,.115,.118)*(w-1.)+vec3(.05,.09,.09)*(band-.44);
 float speck=smoothstep(1.425,1.54,w);
 float glint=pow(max(0.,dot(normalize(dir.xz),normalize(vec2(.84,-.73)))),12.);
 col+=vec3(1.,.96,.78)*speck*(.35+glint*1.22);
 #ifdef DETAIL
   float spec=smoothstep(1.31,1.55,w);
   col=mix(col,vec3(.076,.31,.41),.16)+.09*(w-1.)+vec3(.37,.37,.34)*spec;
 #else
   col=col*vec3(.81,1.061,1.035)+vec3(.012,.011,.013);
 #endif
 col=mix(col,vec3(.7,.81,.83),smoothstep(350.,2200.,d)*.58);
 col=mix(col,col*vec3(.44,1.21,1.18)+vec3(.025,.175,.11),arctic*.76);
 col=mix(col,vec3(.43,.55,.56),haze*.45);
 col=mix(col,col*vec3(.15,.24,.37),night);
 gl_FragColor=vec4(col,1.);
}`}));
m.rotation.x=-PI*.5;m.position.y=y;return m
}
export const length=160, sea=-1.8;
// LidarBC ground (DEM) and surface (DSM), transformed into metres in the local frame.
const samples = new Int16Array(trailBytes(survey.grid).buffer);
const {x0,s0,nx,ns,road:line}=survey;
const lerpAt=(xs,t)=>{t=clamp(t,0,xs.length-1);let j=Math.floor(t);return mix(xs[j],xs[min(xs.length-1,j+1)],t-j)};
const H0=3, outer=t=>lerpAt(line.side,t-line.start), deck=t=>lerpAt(line.z,t-line.start)-H0, track=s=>lerpAt(line.station,s);
const routePoint=(t,dx=0,h=0)=>[outer(t)+dx,deck(t)+h,-t];
function grid(x,t,top=false){
 const i=x-x0,j=t-s0;
 if(i<0||i>=nx||j<0||j>=ns)return NaN;
 const a=samples[(j+(top?ns:0))*nx+i];return a===-32768?NaN:a*.01;
}
function terrain(x,t,top=false){
 const a=Math.floor(x),b=Math.floor(t),fx=x-a,ft=t-b;
 let z=0,w=0;
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
  const h=grid(a+i,b+j,top),weight=(i?fx:1-fx)*(j?ft:1-ft);
  if(Number.isFinite(h)&&weight>0){z+=h*weight;w+=weight}
 }
 return w>0?z/w:NaN
}
export function surveyAt(s){
 const t=track(s),x=outer(t),z=deck(t)+H0,h30=terrain(x-30,t);
 return {x,t,z,h30,e:489926+x*Math.sqrt(.75)-(t+24)*.5,n:5462100+x*.5+(t+24)*Math.sqrt(.75),line};
}
function stand(x,t){return terrain(x,t)-H0}
function bankFloor(x,t){
 const dist=outer(t)-x;
 if(dist>=-1.54&&dist<3.99)return deck(t)-.065;
 const h=stand(x,t);
 if(!Number.isFinite(h))return -4.3;
 if(dist>=3.99&&dist<4.86)return mix(deck(t)-.07,h,ease(3.99,4.86,dist));
 if(dist< -1.54&&dist>-2.55)return min(deck(t)-.2,h);
 return h
}
function surveyedCoast(land,stone,solid){
 // Keep the 1 m DEM on the wooded bank and the intertidal fringe.
 // Only the narrow strip occupied by the modelled pavement is graded.
 let last;
 for(let t=-157;t<=370;t++){
  const row=[];
  for(let x=-225;x<=59;x++){
    const y=bankFloor(x,t),dx=outer(t)-x,coast=y<.3;
    const slope=(bankFloor(x-1,t)-bankFloor(x+1,t))*.5;
    const shadeN=clamp(.73+(.19*noise(x*.54,t*.41))+.17*slope,.46,1.15);
    let color=coast?blend(0x837c69,0x464638,noise(.197*x,.2*t)):blend(0x3d5233,0x7c8663,noise(.09*x,.10*t));
    if(abs(slope)>.68&&!coast)color=blend(color,0x807559,.61);
    if(dx<4.05&&dx>-1.5)color=0x605e56;
    const i=stone.point([x,y,-t],shade(color,shadeN));
    row.push(i);
    if(x> -225&&last){
      let a=last[row.length-2],b=last[row.length-1];
      if(y>sea-.8||stone.vertices[a*3+1]>sea-.8||stone.vertices[b*3+1]>sea-.8||stone.vertices[(i-1)*3+1]>sea-.8)
        stone.ix.push(a,b,i,a,i,i-1)
    }
  }
  last=row
 }
 function strip(batch,t,l,r,y,c,b=c,Y=y){
  const q=(v,d,z)=>routePoint(v,d,z);
  const i=batch.point(q(t,l,y),c,l,0);batch.point(q(t,r,Y),b,r,0);batch.point(q(t+1,r,Y),b,r,1);batch.point(q(t+1,l,y),c,l,1);
  batch.ix.push(i,i+1,i+2,i,i+2,i+3);
 }
 for(let t=-125;t<299;t++){
  seed=(t+157)*1249;
  let slope=outer(t+1)-outer(t),rot=Math.atan(slope),mid=routePoint(t+.5),x=mid[0],z=mid[2],y=mid[1];
  strip(land,t,-4.08,-1.24,.011,0x666862,0x8d8d86);
  strip(land,t,-1.24,1.24,.011,0xa8a295,0xc2bdb0);
  strip(solid,t,-1.30,-1.18,.023,0xd9d1b8);
  if((t+129)%3===1)strip(solid,t,-2.71,-2.64,.02,0xdabb73);
  strip(stone,t,-4.26,-4.04,.17,0x7d806a);
  strip(stone,t,-4.04,-4.04,.17,0x626956,0x48483a,-.19);
  strip(stone,t,-4.26,-4.26,.17,0x797761,0x605e52,-.15);
  strip(stone,t,1.23,1.53,.13,shade(0xc7beae,R(.89,1.05)));
  strip(stone,t,1.23,1.23,.13,0xaaa396,0x6e695e,-.16);
  strip(stone,t,1.53,1.53,.13,0xada89d,0x433e38,-3.61);
  if(t%3===0)stone.box(x+1.38,y+.132,z,.31,.009,.042,0x4f4c40,rot);

 }
}

// Independent terrain viewer. Triangles crossing no-data cells are omitted.
function makeSurveyScene(){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-150,150,90,-90,.01,1800);
 scene.background=new T.Color(0x123746);
 const pos=[],indices=[],dsm=[],tint=[],n=nx*ns;
 for(let i=0;i<n;i++){
   const x=i%nx+x0,t=Math.floor(i/nx)+s0,z=samples[i],y=z*.01;
   pos.push(x,z===-32768?-9:y,-t);
   if(i>=nx&&i%nx>0){
     const a=i-nx-1,b=i-nx,c=i-1;
     if(z!==-32768&&samples[a]!==-32768){
      if(samples[b]!==-32768)indices.push(a,b,i);
      if(samples[c]!==-32768)indices.push(a,i,c)
     }
   }
   const h=samples[n+i]*.01;
   if(h>2&&(h-y>2.5||z===-32768)){
    dsm.push(x,h,-t);
    const bridge=abs((x-survey.anchor[0])*sin(survey.anchor[2])-(t-survey.anchor[1])*cos(survey.anchor[2]))<12&&h>44;
    const color=bridge?blend(0x9adadc,0xfffbdf,clamp(h/115)):blend(0x266853,0xd0e993,clamp((h-y)/49+noise(x,t)*.24));
    tint.push(...color);
   }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();
 const material=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:`varying vec3 w;varying vec3 norm; void main(){w=position;norm=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 w;varying vec3 norm;
  float band(float z,float k){
    float fw=max(fwidth(z),.004);
    return (1.-smoothstep(.0,.86*fw,k*abs(fract(z/k+.5)-.5)))*(1.-smoothstep(k*.15,k*.64,fw));
  }
  void main(){
    vec3 n=normalize(norm);
    float lit=dot(n,normalize(vec3(.36,.72,-.59)));
    float z=w.y;
    vec3 c=mix(vec3(.87,.82,.65),vec3(.49,.70,.53),smoothstep(.5,11.,z));
    c=mix(c,vec3(.17,.47,.39),smoothstep(9.,28.,z));
    c=mix(c,vec3(.065,.26,.28),smoothstep(26.,60.,z));
    c*=.70+.50*lit;
    c=mix(c,vec3(.93,.99,.79),.30*band(w.y,5.)+.24*band(w.y,20.));
    c=mix(c,vec3(.12,.31,.32),.13*band(w.y,1.));
    gl_FragColor=vec4(c,1.);
  }`});
 scene.add(new T.Mesh(geo,material));
 const water=new T.Mesh(new T.PlaneGeometry(2600,2600),new T.ShaderMaterial({
  vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w;void main(){
    vec2 line=abs(fract(w.xz/25.+.5)-.5)*25.;
    vec3 c=mix(vec3(.06,.21,.264),vec3(.082,.33,.37),exp(-abs(w.x)*.016));
    c+=.042*(1.-smoothstep(.04,.24,min(line.x,line.y)));
    gl_FragColor=vec4(c,1.);
  }`}));
 water.rotation.x=-PI/2;water.position.y=1.2;scene.add(water);
 const obs=new T.BufferGeometry();obs.setAttribute('position',new T.Float32BufferAttribute(dsm,3));obs.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 const pts=new T.Points(obs,new T.ShaderMaterial({vertexColors:true,uniforms:{size:{value:3}},vertexShader:`uniform float size;varying vec3 co;void main(){co=color;gl_PointSize=size;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 co;void main(){if(distance(gl_PointCoord,vec2(.5))>.48)discard;gl_FragColor=vec4(co,1.);}`}));
 scene.add(pts);
 const path=[];for(let s=0;s<=160;s++){let {x,z,t}=surveyAt(s);path.push(v(x,z+.40,-t))}
 const trackGeometry=new T.CatmullRomCurve3(path);
 function way(mesh,col,order){
  const o=new T.Mesh(mesh,new T.MeshBasicMaterial({color:col,depthTest:false,depthWrite:false,transparent:true}));o.renderOrder=order;scene.add(o);return o
 }
 way(new T.TubeGeometry(trackGeometry,192,1.18,6,false),0x173a37,3);
 way(new T.TubeGeometry(trackGeometry,192,.73,6,false),0xffb72e,4);
 for(let i of [0,40,80,120,160]){
  const h=i%160===0?2.1:1.12;
  way(new T.SphereGeometry(h,14,10),0x193d34,5).position.copy(path[i]);
  way(new T.SphereGeometry(h*.69,14,10),0xffe8a9,6).position.copy(path[i])
 }
 const marker=[way(new T.SphereGeometry(3.2,28,16),0x193e3d,7),way(new T.SphereGeometry(2.64,28,16),0xffffff,8),way(new T.SphereGeometry(1.88,26,16),0xee6232,9)];
 const tick=way(new T.BoxGeometry(30,.38,.38),0xfff7bb,10);
 const inland=way(new T.SphereGeometry(1.37,16,12),0xfff7bb,11);
 function render(gl,state,ratio,w){
   const q=surveyAt(state.s),angle=.29+state.orbit,elev=state.tilt;
   const span=max(238,ratio*158)/state.scale;
   cam.left=-span/2;cam.right=-cam.left;cam.top=span/(2*ratio);cam.bottom=-cam.top;
   const target=v(-13,4,-84);
   const follow=ease(1,2.75,state.scale);
   target.lerp(v(q.x-6,q.z,-q.t),follow*.94);
   cam.position.copy(target).add(v(cos(elev)*cos(angle),sin(elev),cos(elev)*sin(angle)).multiplyScalar(600));
   cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   pts.visible=state.tops;pts.material.uniforms.size.value=clamp(w/span*.83,1.,7.7);
   const dh=q.h30-q.z;
   tick.position.set(q.x-15,(q.z+q.h30)*.5+.6,-q.t);tick.rotation.z=-Math.atan2(dh,30);tick.scale.x=Math.hypot(dh,30)/30;
   inland.position.set(q.x-30,q.h30+.6,-q.t);
   for(let item of marker){item.position.set(q.x,q.z+.78,-q.t);item.scale.setScalar(max(.44,span/302))}
   gl.setScissorTest(false);gl.render(scene,cam);
 }
 return {render}
}

// Original rock mesh for the other nine destinations.
function rock(batch,x,y,z,w,h,d,col,moss=false){
 const n=6,off=R(0,TAU);let last;
 for(let j=0;j<3;j++){
 let ring=[];
 for(let i=0;i<n;i++){
 let a=i*TAU/n+off+j*.112,b=R(.84,1.14)*[.82,1,.54][j];
 ring.push([x+w*b*cos(a),y+h*([-.66,.25,.83][j]+R(-.16,.16)),z+d*b*sin(a)])
 }
 if(j)for(let i=0;i<n;i++){
 let k=(i+1)%n,t=.81+.21*cos((i+.5)*TAU/n+off)+.08*j;
 let color=moss&&j===2&&rand()>.43?pick([0x658038,0x789540,0x516a38]):col;
 batch.tri(last[i],last[k],ring[i],shade(color,t*.88));batch.tri(ring[i],last[k],ring[k],shade(color,t*1.05));
 if(j===2)batch.tri(ring[i],ring[k],[x,y+h,z],shade(moss?0x92a548:col,R(1.03,1.25)))
 }
 last=ring
 }
}

// The 472m suspension span is kept at metre scale. Alignment is a scenic approximation.
function lionsGate(g,grove){
 const W=472, green=0x38746a,edge=0x91bca0,deep=0x173932;
 const [towerX,towerT,angle]=survey.anchor,rot=-angle,origin=[towerX,sea,-towerT];
 const P=(t,h,d=0)=>[origin[0]+t*cos(rot)-d*sin(rot),h+sea,origin[2]+t*sin(rot)+d*cos(rot)];
 const beam=(a,b,r,c,f=5)=>g.rod(P(...a),P(...b),r,c,r,f);
 const box=(a,b,c,x,y,z,color)=>g.box(...P(a,b,c),x,y,z,color,rot);
 const roadY=t=>61.5-6.2*pow((t-W*.5)/(W*.5+182),2);
 for(const t of [0,W]){
   for(let j=0;j<4;j++)box(t,.45+j*.8,0,21.08,.092,39.1,0x535447);
   box(t,1,0,21,6,39,0x545b5b);box(t,5,0,14,4,33,0xb4b19f);
   for(let side of [-1,1]){
     const base=side*12.3,top=side*8.3;
     box(t,9.5,base,10,7,8.9,0x978e79);
     beam([t,12,base],[t,110,top],3.4,green,8);
     beam([t+2.47,12,base+1.8],[t+2.47,110,top+1.8],.44,edge);
     for(let j=0;j<8;j++)box(t,17+j*12.84,side*(12.2-j*.515),6.9,.77,6.8,deep);
     box(t,110,top,6.7,3,6.7,green);
     box(t,112,top,2.1,.7,2.1,0xef663d);
   }
   for(const [i,k] of [[13,31],[31,50],[50,58],[62,80],[80,96],[96,109]]){
     let a=12.5-i*.04,b=12.5-k*.04;
     box(t,k,0,4,1.52,a*2,green);
     for(let u of [-1,1])beam([t,i,u*a],[t,k,-u*b],1.04,green)
   }
 }
 for(let side of [-1,1]){
   const o=side*8.25, cable=t=> t<0?111+.39*t+.00089*t*t:t>W?111-.52*(t-W)+.00075*(t-W)**2:66.4+44.6*((t-W*.5)/(W*.5))**2;
   for(let i=-23;i<83;i++){
     let a=i*8,b=a+8,ya=roadY(a),yb=roadY(b);
     beam([a,ya,o],[b,yb,o],.76,green);
     beam([a,ya-4,o],[b,yb-4,o],.51,deep);
     beam([a,ya-4,o],[a+4,(ya+yb)*.5,o],.32,green,3);
     beam([b,yb-4,o],[a+4,(ya+yb)*.5,o],.32,green,3);
     if(side===1){
       box(a+4,(ya+yb)*.5-.86,0,8.2,1.85,16.4,deep);
       box(a+4,(ya+yb)*.5+.35,0,8.2,.4,17.1,edge);
     }
     beam([a,cable(a),o],[b,cable(b),o],.56,green);
     if(cable(a)>ya)beam([a,ya,o],[a,cable(a),o],.154,green,3);
     if(i%3===0){
      beam([a,ya,o],[a,ya+3.6,o],.14,green,3);box(a,ya+3.6,o,1.16,.44,.58,0xffedd0)
     }
     beam([a,ya+1.35,o],[b,yb+1.35,o],.135,edge,3)
   }
 }
 for(let t=510;t<690;t+=38)box(t,26,0,5.6,58,12,0x737f73);
 // Broad, wooded north abutment, causeway and viaduct
 // Shoreline silhouettes with varied crowns and a broken tidal edge.
 for(let k=0;k<3;k++){
   let edge=s=>[474+k*19+13*sin(.021*s)+R(-4,4),R(1.4,4.1)+k*2.1,s];
   let a=edge(-318);
   for(let s=-312;s<522;s+=6){
     let b=edge(s),c=shade(0x475745,R(.64,1.07));
     g.quad(P(a[0],-2,a[2]),P(b[0],-2,b[2]),P(...b),P(...a),0x323f3a,c);
     for(let j=0;j<3;j++){
       let t=a[0]+R(0,10),z=a[2]+2*j,H=R(4,11)+1.36*k+(sin(z*.082)+cos(z*.028))*1.97,W=H*R(.32,.6);
       let h=a[1]-.8,shadeN=R(.71,1.23),col=shade(pick([0x3b5334,0x525e33,0x224636,0x193c33,0x2c4a36]),shadeN);
       grove.quad(P(t,h,z-W),P(t,h,z+W),P(t,h+H,z+W),P(t,h+H,z-W),shade(col,.61),shade(col,1.35))
     }
     a=b
   }
 }
 for(let t=674;t<972;t+=16){
  box(t,49-.11*(t-674),0,16.35,4,17,deep);box(t,23-.055*(t-674),0,4,48-.11*(t-674),11,0x798476)
 }
}
// Curved pedestrian strip, raised curb and inland lane.
function coast(world,U){
 const land=new Batch(),stone=new Batch(),solid=new Batch(),blocks=new Batch();
 surveyedCoast(land,stone,solid);
 rockClusters(blocks);
 stanleyForest(world,U,{T,Batch,GLSL:GLSL+coastalLight,worldVert,tex,survey,outer,stand,bankFloor});
 land.bake(world,mat(U,'LAND',true));stone.bake(world,mat(U,'STONE',true));
 blocks.bake(world,mat(U,'RIPRAP',true));solid.bake(world,mat(U,'BLOCK',true));
}

function boats(world,U) {
 const material=mat(U,'OBJECT',true),fleet=[];
 function vessel(kind,loc,bearing,size){
  const g=new Batch(),white=0xfff9de,ink=0x243c4d,red=0xd64529;
  function hull(l,b,h,c){
   const p=(d,u,i)=>[d*l,i*h,u*b];
   const steps=[[-.49,.76],[-.28,1],[.31,.97],[.5,.026]];
   for(let j=1;j<steps.length;j++){
    let [a,w]=steps[j-1],[s,k]=steps[j];
    for(let u of [1,-1]){
     g.quad(p(a,w*u*.73,-.39),p(s,k*u*.73,-.39),p(s,k*u,.28),p(a,w*u,.28),ink,red);
     g.quad(p(a,w*u,.28),p(s,k*u,.28),p(s,k*u,1),p(a,w*u,1),c,shade(c,1.12))
    }
    g.quad(p(a,w,1),p(s,k,1),p(s,-k,1),p(a,-w,1),shade(c,1.22))
   }
   g.quad(p(-.49,-.55,-.22),p(-.49,.55,-.22),p(-.49,.76,1),p(-.49,-.76,1),c)
  }
  if(kind==='sail'){
   hull(9,1.3,.95,0xe2e2da);
   g.box(-.6,1.23,0,3.8,.6,1.74,0xe9dcc1);g.box(-.78,1.29,0,2.4,.26,1.82,ink);
   g.rod([.32,.8,0],[.32,13,0],.072,0xb5b4a0,.046);
   g.tri([.14,12.55,0],[-4,2,.59],[.14,2,.0],white,0xe2dbbd,0xf8f4db);
   g.tri([.58,11.67,0],[.64,1.84,.127],[4.11,1.84,.1],0xfffbf1,0xd0d6ce,0xfff9eb);
   g.quad([.12,4,.018],[-3.21,4,.48],[-3.52,3.28,.53],[.12,3.28,.021],0xcc533a);
   g.tri([.28,12.92,0],[-.97,12.55,0],[.28,12.3,0],red)
  }else if(kind==='freighter'){
   hull(139,11,9,0x344554);
   for(let i=0;i<12;i++)for(let k=0;k<3;k++)for(let j=0;j<(i%5===2?2:3);j++){
    g.box(-37+i*7.6,10.42+j*2.94,(k-1)*6.14,7.36,2.78,6,pick([0xa03921,0xb4582d,0x395168,0x904830,0x497879,0xe1dbbc,0x8d291e]))
   }
   for(let deck=0;deck<4;deck++){
    g.box(-51,12.3+3.29*deck,0,13.8,.42,14.7,0xe6ddd2);
    for(let w=0;w<4;w++)g.box(-55.4+w*2.83,11.34+3.29*deck,0,1.84,.88,14.14,0x314e52);
   }
   g.box(-51,17,0,13,16,14,0xf8f0da);g.box(-51,24.1,0,14,2,18,0x52646b);g.box(-51,25.58,0,14.7,.9,18.6,white);
   g.box(-58,22,0,3.6,10,8,0xce4d2d);g.box(-58,26.1,0,3.76,2.2,8,ink);
   g.rod([-51,25,0],[-51,34,0],.28,white);
   for(let a of [-.8,0,.8])g.box(-51,29+a*3,0,.4,.4,6,white);
   // Preserve the remaining vessel and bird seeds after replacing the old wake.
   for(let i=0;i<240;i++)rand();
  }else{
   g.rod([0,-.45,0],[0,.61,0],.63,red,.59,12,true);g.rod([0,.61,0],[0,.85,0],.53,white,.46,12,true);g.rod([0,.85,0],[0,1.8,0],.4,red,.19,10,true);
   g.rod([0,1.8,0],[0,2.24,0],.069,ink);g.box(0,2.21,0,.26,.31,.24,red)
  }
  deckDetails(g,kind);
  const mesh=g.bake(world,material);mesh.scale.setScalar(size);mesh.rotation.y=bearing;
  fleet.push({mesh,loc,bearing,kind})
 }
 vessel('sail',[35,-26],-.15,.61);vessel('sail',[142,-163],.3,1.07);
 vessel('sail',[133,-51],-.34,1.06);vessel('sail',[96,-267],.051,.9);
 vessel('freighter',[224,-278],PI/2+survey.anchor[2],.87);
 for(let i=0;i<4;i++)vessel('buoy',[outer(18+i*49)+17,-18-i*49],.05,.57);
 const birds=[];
 for(let j=0;j<8;j++){
   const bird=new T.Group();const wings=[];
   for(let q of [-1,1]){
    const g=new Batch();
    g.quad([0,0,.22],[0,0,-.18],[.61*q,.26,-.13],[.61*q,.26,.14],0x90a7ad,0xfdf2df);
    g.tri([.61*q,.26,-.13],[.61*q,.26,.14],[1.12*q,.12,.21],0xfdf2df,0xb2c4cf,0x233648);
    wings.push(g.bake(bird,material))
   }
   const g=new Batch();g.rod([0,0,-.29],[0,0,.44],.126,whiteBird(),.039,6,true);
   g.rod([0,.044,-.265],[0,.025,-.461],.056,0xf7ac50,.01,5,true);g.bake(bird,material);
   birds.push({bird,wings});world.add(bird)
 }
 function whiteBird(){return 0xf7f5ec}
 return {animate:t=>{
  fleet.forEach(({mesh,loc,bearing,kind},i)=>{
    let f=kind==='freighter'?((t+68)%365-68)*2.06:kind==='sail'?5*sin(.038*t+i):0;
    mesh.position.set(loc[0]+cos(bearing)*f,sea+.062*sin(t*1.66+i),loc[1]-sin(bearing)*f);
    if(kind==='freighter')U.tideShip.value.set(mesh.position.x,mesh.position.z,cos(bearing),-sin(bearing));
    mesh.rotation.x=.028*sin(t*1.2+i)
  });
  birds.forEach(({bird,wings},j)=>{
   const q=t*.171+j*.58;
   bird.position.set(25+16*sin(q),7+sin(.64*q+j)*3+j*.72,-27-j*18+16*cos(q));
   bird.rotation.y=q-PI/2;
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.11+.38*sin(5.36*t+j*.86)*pow(max(0,cos(t+j)),2)))
  })
 },fleet}
}
function detailBank(world,U){
const rack=new Batch(),petal=new Batch(),timber=new Batch(),plants=new Batch();
seed=776122;
const black=0x242a2c,alloy=0xadb7b8,blue=0x0096a9,steel=0x455256;
for(const s of [3,15]){
 const t=track(s),dx=-2.49;
 const P=(u,h,w)=>routePoint(t+w,dx+u,h+.014);
 const rod=(p,q,r,c,k=8)=>rack.rod(P(...p),P(...q),r,c,r,k,true);
 const band=(x,y,z,r,w,b,co,from=0,span=TAU,n=40)=>{
 for(let j=0;j<n;j++){
  const q=(i,e,h)=>{let a=from+(j+i)*span/n;return P(x+cos(a)*(r+h),y+sin(a)*(r+h),z+e)};
  let f=.82+.19*sin(from+(j+.5)*span/n);
  rack.quad(q(0,-w,b),q(1,-w,b),q(1,w,b),q(0,w,b),shade(co,f));
  for(let h of [-w,w])rack.quad(q(0,h,b),q(1,h,b),q(1,h,-b),q(0,h,-b),shade(co,f*.83));
 }};
 const box=(x,y,z,w,h,l,c)=>{let p=P(x,y,z);rack.box(...p,w,h,l,c,-Math.atan((outer(t+z+.4)-outer(t+z-.4))/.8))};
 for(let j=-3;j<=3;j++){
  let z=j*.88+(s===15?(j<0?-2.15:.64):0);
  box(-.58,.034,z,.53,.06,.884,steel);box(-.58,.32,z,.155,.57,.139,steel);
  box(-.58,.608,z,.195,.113,.153,0x19292c);box(-.48,.618,z,.008,.024,.077,0x75c898);
  if(j===(s===3?1:-3))continue;
  const C=(x,y,k=0)=>[x,y,z+k],bar=(p,q,r,c=blue)=>rod(p,q,r,c);
  let H=.338;
  for(let x of [-.448,.59]){
   band(x,H,z,.315,.026,.026,0x1d2021);
   band(x,H,z,.281,.015,.009,alloy);
   band(x,H,z,.306,.0268,.003,0xc1bbab);
   for(let i=0;i<22;i++){
    let a=i*TAU/22;
    rack.rod(P(...C(x,H,i%2?.026:-.026)),P(...C(x+.285*cos(a),H+.285*sin(a))),.00165,0x99a2a0,.00165,3);
   }
   bar(C(x,H,-.066),C(x,H,.066),.033,alloy);
   band(x,H,z,.361,.034,.009,steel,x<0?.12:.01,x<0?1.75:2.75,22);
   for(let k of [-.046,.046])bar(C(x,H,k),x<0?C(-.33,.735,k*.32):C(.12,.354,k),.016,x<0?alloy:steel);
  }
  bar(C(.59,H),C(.205,.746),.021,alloy);bar(C(.125,.333),C(.219,.762),.032,blue);
  bar(C(.115,.35),C(-.03,.4),.048);bar(C(-.03,.4),C(-.339,.721),.045);
  bar(C(.14,.52),C(-.165,.58),.023,alloy);bar(C(-.357,.647),C(-.272,.93),.038);
  const y=R(.85,.98);
  bar(C(.213,.742),C(.23,y),.019,alloy);
  rod(C(.278,y),C(.114,y+.018),.041,black);box(.269,y+.009,z,.115,.074,.168,black);
  bar(C(-.27,.92),C(-.232,1.034),.018,alloy);
  for(let k of [-1,1]){
   bar(C(-.232,1.034),C(-.166,1.065,k*.178),.014,alloy);bar(C(-.166,1.065,k*.178),C(-.103,1.06,k*.275),.022,black);
   bar(C(-.151,1.055,k*.159),C(-.176,1.025,k*.248),.008,steel);
   bar(C(.12,.333,k*.069),C(.22,.238,k*.082),.014,steel);box(.22,.237,z+k*.124,.085,.023,.092,black);
  }
  band(.125,.333,z-.061,.096,.012,.012,steel,0,TAU,24);
  bar(C(.127,.33,-.084),C(.038,.46,-.091),.014,alloy);box(.038,.46,z-.123,.085,.021,.086,black);
  box(.362,.377,z-.069,.51,.098,.038,0x364449);
  for(let k of [-1,1]){
   box(.58,.574,z+k*.048,.408,.202,.017,0x146373);
   box(.58,.59,z+k*.058,.37,.015,.003,0xbadcd8);
   bar(C(.77,.711,k*.07),C(.373,.711,k*.07),.012,alloy);
   bar(C(.766,.711,k*.07),C(.59,.356,k*.04),.01,steel);
  }
  for(let i=0;i<8;i++){
   let u=-.665+i*.043;
   for(let k of [-1,1])bar(C(u,.767,.125*k),C(u-.017,.932,.151*k),.004,steel)
  }
  for(let i=0;i<=4;i++){
   let y=.757+i*.045,w=.126+i*.007;
   for(let k of [-1,1])bar(C(-.68,y,w*k),C(-.345,y,w*k),.005,steel);
   bar(C(-.68,y,-w),C(-.68,y,w),.005,steel)
  }
  box(-.511,.759,z,.33,.018,.26,black);box(-.696,.85,z,.03,.081,.119,alloy);
 }
}
for(let s of [14,63,110,156]){
 let [x,y,z]=routePoint(track(s),-3.63,.017);
 const P=(u,v,w)=>[x+u,y+v,z+w];
 for(let a of [-.69,.69]){
  rack.box(...P(0,.024,a),.52,.045,.132,black);
  for(let k of [-.19,.19]){
    rack.rod(P(k,.04,a),P(k*.72,.428,a),.031,steel,.038,10);
    rack.rod(P(k,.045,a),P(k,.058,a),.016,alloy,.015,6,true);
  }
  rack.box(...P(0,.415,a),.51,.055,.068,black);
  rack.rod(P(-.208,.39,a),P(-.319,1.006,a),.027,black,.03,10);
  rack.rod(P(-.24,.692,a),P(.167,.692,a),.023,steel,.023,12);
  rack.rod(P(.167,.692,a),P(.191,.49,a),.023,steel,.023,12)
 }
 for(let j=0;j<9;j++){
  const back=j>3,h=back?.592+.099*(j-4):.468,u=back?-.209-(j-4)*.018:-.17+.123*j;
  const plank=pick([0x94512e,0xb66d3f,0x985733,0xbd7749,0xa3653e]);
  timber.box(...P(u,h,0),back?.048:.114,back?.09:.053,1.98,plank);
  for(let k of [-.69,.69])rack.rod(P(u,h,k),P(u+(back?.029:0),h+(back?0:.031),k),.01,alloy,.009,10,true);
 }
 rack.box(...P(-.216,.790,0),.013,.071,.338,0xb49862);
 for(let k of [-.151,.151])rack.rod(P(-.211,.79,k),P(-.207,.79,k),.006,black,.006,6,true)
}
for(let j=0;j<440;j++){
 const s=R(-2,172),x=outer(s)-4.12,y=deck(s)+.17;
 if([14,63,110,156].some(d=>abs(s-track(d))<1.2))continue;
 const size=R(.2,.76), c=pick([0x51682e,0x77923e,0x6d8f4e,0x768038]);
 for(let j=0;j<5;j++){
  const a=R(-1.5,1.5),dx=cos(a),dz=sin(a),h=size*R(.52,1.43);
  const p=(f,l)=>[x+h*(f*f*.41*dx-l*dz),y+h*(1.72*f-1.15*f*f+.36*abs(l)),-s+h*(f*f*.73*dz+l*dx)];
  for(let i=1;i<11;i++){
   const q=i/11,w=.134*pow(1.-q,.67);
   plants.quad(p(q,-.006),p(q,.006),p(q+.09,.006),p(q+.09,-.006),shade(c,.78+q*.47));
   for(const k of [-1,1])plants.tri(p(q,0),p(q+.07,0),p(q+.139,w*k),shade(c,.42+q*.56),shade(c,.83+q*.26),shade(c,1.14+q*.31));
  }
 }
}
for(let j=0;j<2450;j++){
 let s=R(-4,173),dx=R(4.02,4.39),x=outer(s)-dx,y=max(deck(s)+.108,bankFloor(x,s)-.03);
 let size=R(.11,.59)*(.54+.91*noise(s*.91,dx*2));
 for(let k=0;k<8;k++){
 let a=R(0,TAU),h=size*R(.45,1.15),w=R(.008,.021),X=cos(a)*h,Z=sin(a)*h;
 let Q=(t,i)=>[x+X*t*t*.67+w*i*sin(a),y+h*t*(1.48-.62*t),-s+Z*t*t*.67-w*i*cos(a)];
 let col=pick([0x88a44c,0x768a42,0x668442,0x8e9347,0x4e7735]);
 plants.quad(Q(0,-1),Q(0,1),Q(.61,.68),Q(.61,-.68),0x273719,shade(col,.87));plants.tri(Q(.61,-.68),Q(.61,.68),Q(1,0),shade(col,.87),shade(col,.87),shade(col,1.32));
 }
}
for(let j=0;j<4400;j++){
 let s=R(-5,175),dx=rand()<.85?-4.024+pow(rand(),3)*1.29:1.198-pow(rand(),3)*.59;
 const a=R(0,TAU),size=R(.016,.065),col=pick([0xbb7535,0xe1ab51,0x754b2b,0xcc943e,0x5e5525]);
 const p=(r,h,y)=>routePoint(s+size*(cos(a)*h-sin(a)*r),dx+size*(sin(a)*h+cos(a)*r),.014+y);
 for(let k of [-1,1])petal.quad(p(0,-.87,.001),p(.42*k,.04,.002),p(0,.98,.008),p(0,0,.008),shade(col,.57),shade(col,1.04));
}
rack.bake(world,mat(U,'RACK',true));plants.bake(world,mat(U,'HERB',true));timber.bake(world,mat(U,'TIMBER',true));petal.bake(world,mat(U,'LITTER',true));
}
function makeGrain(){
 let bytes=new Uint8Array(256*256);
 for(let i=0;i<bytes.length;i++)bytes[i]=rand()*255;
 const t=new T.DataTexture(bytes,256,256,T.RedFormat);
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
}
export const loadImage=async src=>{const tx=await new T.TextureLoader().loadAsync(src);tx.anisotropy=16;return tx};
const uniform=value=>({value});
export function makeViewer(canvas){
 const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 gl.info.autoReset=false;
 gl.setClearColor(0x79bfda);
 const cam=new T.PerspectiveCamera(54,1,.08,34000),refl=cam.clone();
 const target=new T.WebGLRenderTarget(640,360,{depthBuffer:true,stencilBuffer:false});
 const ctx=gl.getContext(), postSize=new T.Vector2();
 const supportsSamples=(fmt,n)=>{
   const s=ctx.getInternalformatParameter?.(ctx.RENDERBUFFER,fmt,ctx.SAMPLES);
   return s?Array.from(s).includes(n):false;
 };
 const msaa=[4,2].find(n=>supportsSamples(ctx.RGBA16F,n)&&supportsSamples(ctx.DEPTH_COMPONENT24,n))||0;
 const hdrRT=new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,samples:msaa,depthBuffer:true,stencilBuffer:false
 });
 const bloom=Array.from({length:5},()=>new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,
   magFilter:T.LinearFilter,generateMipmaps:false
 }));
 const postScene=new T.Scene(), postCam=new T.Camera();
 const postMat=fragmentShader=>new T.ShaderMaterial({
   depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending,
   uniforms:{src:{value:null},px:{value:new T.Vector2()},first:{value:false},edgeAA:{value:false},
     nearGlow:{value:bloom[2].texture},wideGlow:{value:bloom[4].texture},grade:{value:0}},
   vertexShader:`varying vec2 v;
     void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 v; uniform sampler2D src;
     uniform vec2 px;
     vec3 tap(vec2 p){return texture2D(src,v+p*px).rgb;}
     ${fragmentShader}`
 });
 const down=postMat(`
   uniform bool first;
   vec3 bright(vec3 c){
     // Bound isolated HDR highlights before they spread over five bloom levels.
     c=clamp(c,0.,6.);
     float m=max(c.r,max(c.g,c.b));
     float k=clamp(m-.80,0.,.40);
     return c*(max(m-1.,k*k/.80)/max(m,.0001));
   }
   void main(){
     vec3 c=vec3(0.);
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
       vec3 s=tap(vec2(float(i),float(j))*.85);
       float w=(i==0?2.:1.)*(j==0?2.:1.);
       c+=(first?bright(s):s)*w;
     }
     gl_FragColor=vec4(c/16.,1.);
   }`);
 const finish=postMat(`
   uniform sampler2D nearGlow,wideGlow;
   uniform float grade;
   uniform bool edgeAA;
   // Reuse the sharpening taps to find high contrast edges. Filter along
   // diagonals rather than across the outlines of trees and railings.
   float trailLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
   vec3 smoothEdge(vec3 c,vec3 sharp,vec3 e,vec3 w,vec3 n,vec3 s){
     vec4 l=vec4(trailLuma(e),trailLuma(w),trailLuma(n),trailLuma(s));
     float high=max(max(l.x,l.y),max(l.z,l.w));
     float low=min(min(l.x,l.y),min(l.z,l.w));
     float delta=high-low;
     if(delta<max(.05,.15*high))return sharp;
     vec2 along=vec2(l.w-l.z,l.x-l.y);
     float span=max(abs(along.x),abs(along.y));
     if(span<.04)return sharp;
     vec2 dir=along/(span+.006);
     float corner=min(abs(dir.x),abs(dir.y));
     vec3 pair=.5*(tap(dir*.55)+tap(-dir*.55));
     vec3 soft=mix(c,pair,.32+.46*corner);
     float thin=smoothstep(.51,.84,abs(trailLuma(c)-dot(l,vec4(.25)))/delta);
     return mix(sharp,soft,(1.-.82*thin)*smoothstep(.05,.19,delta));
   }
   #ifdef SUBJECT_PORTRAIT
     uniform sampler2D portraitDepth;
     uniform vec3 lens;  // near, far, distance to subject
     float distanceAt(vec2 p){
       float z=texture2D(portraitDepth,p).r;
       return 1./mix(1./lens.x,1./lens.y,z);
     }
     // Keep the entire animal in focus. Reject nearby silhouette and
     // whisker samples when softening the distant background.
     vec3 background(vec3 original){
       float focus=lens.z;
       float z=distanceAt(v);
       float radius=min(21.,.015*max(0.,1.-focus/z)/px.y);
       if(radius<.55)return original;
       vec2 dir=vec2(.0,1.);
       vec3 sum=original;
       float weights=1.;
       for(int i=0;i<24;i++){
         vec2 at=v+px*dir*radius*sqrt((float(i)+.5)/24.);
         float weight=smoothstep(focus,focus+.093,distanceAt(at));
         sum+=weight*texture2D(src,at).rgb;
         weights+=weight;
         dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
       }
       return mix(original,sum/weights,smoothstep(.52,1.57,radius));
     }
   #endif
   // Natural-look grade: calmer saturation, olive greens, firmer midtone contrast,
   // cool shadows / warm highlights and a soft vignette that holds the eye on the subject.
   vec3 naturalGrade(vec3 c){
     float l=dot(c,vec3(.2126,.7152,.0722));
     float green=clamp((c.g-max(c.r,c.b))*3.,0.,1.);
     c=mix(c,vec3(l)+(c-l)*vec3(1.04,.82,.86),green*.6);
     c=mix(vec3(l),c,.86);
     vec3 x=clamp(c,0.,1.);
     c=mix(c,x*x*(3.-2.*x),.22);
     float t=smoothstep(.05,.75,l);
     c+=mix(vec3(-.012,.0,.022),vec3(.03,.012,-.02),t)*(.6+.4*grade);
     vec2 q=v-.5;c*=1.-.14*dot(q,q);
     return c;
   }
   void main(){
     vec3 c=tap(vec2(0.));
     vec3 e=tap(vec2(1,0)),w=tap(vec2(-1,0)),n=tap(vec2(0,1)),s=tap(vec2(0,-1));
     vec3 avg=.25*(e+w+n+s);
     #ifdef SUBJECT_PORTRAIT
       vec3 sharp=c+.41*clamp(c-avg,vec3(-.071),vec3(.071));
       c=background(edgeAA?smoothEdge(c,sharp,e,w,n,s):sharp);
     #else
       vec3 sharp=c+.25*clamp(c-avg,vec3(-.10),vec3(.10));
       c=edgeAA?smoothEdge(c,sharp,e,w,n,s):sharp;
     #endif
     vec3 x=clamp(c/.85,0.,1.);
     c+=.065*x*(1.-x)*(2.*x-1.);
     float l=dot(c,vec3(.2126,.7152,.0722));
     float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
     c+=.045*(c-l)*(1.-clamp(sat,0.,1.));
     c+=.065*texture2D(nearGlow,v).rgb+.055*texture2D(wideGlow,v).rgb;
     vec3 h=max(c-.90,0.);
     c=min(c,.90)+.10*h/(h+.10);
     if(grade>0.)c=mix(c,naturalGrade(c),grade);
     gl_FragColor=vec4(max(c,0.),1.);
   }`);
 // Only portraits need a readable depth texture for the background blur.
 const portraitFinish=new T.ShaderMaterial({
   vertexShader:finish.vertexShader,fragmentShader:finish.fragmentShader,
   depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped:false,
   defines:{SUBJECT_PORTRAIT:1},uniforms:{...finish.uniforms,
     portraitDepth:uniform(null),lens:uniform(v())}
 });
 const postQuad=new T.Mesh(new T.PlaneGeometry(2,2),down);
 postQuad.frustumCulled=false;
 postScene.add(postQuad);
 let bikeOverlay=null;
 function renderPost(targetScene,targetCam,st){
   gl.getDrawingBufferSize(postSize);
   const {x:pw,y:ph}=postSize;
   if(!pw||!ph)return;
   hdrRT.setSize(pw,ph);
   const subject=st?.watch?.lens&&current?.wild?.actors[st.watch.i];
   const portrait=subject||st?.dogView&&current?.shop?.dog;
   hdrRT.resolveDepthBuffer=!!portrait;
   if(portrait){
     // Reuse the HDR colour buffer. Request a readable depth layer only
     // through the wildlife lens or when visiting Billy.
     if(!hdrRT.depthTexture){
       hdrRT.dispose();
       hdrRT.depthTexture=new T.DepthTexture(pw,ph,T.UnsignedIntType)
     }
     let distance;
     if(subject)distance=targetCam.position.distanceTo(subject.focus)+subject.frame*.223;
     else{
       const [u,h,w]=portrait.target,[a,c]=current.village.tea.world(u,w);
       distance=targetCam.position.distanceTo(v(a,current.village.street(a,c)+h,c))+.234
     }
     portraitFinish.uniforms.lens.value.set(targetCam.near,targetCam.far,distance);
     portraitFinish.uniforms.portraitDepth.value=hdrRT.depthTexture
   }
   finish.uniforms.grade.value=(['panorama','porteau','brandywine','chief','wedge','wreck','joffre','lake'].includes(current?.d?.id)&&!(typeof location!=='undefined'&&location.search.includes('base=1')))?.72:0;
   gl.setRenderTarget(hdrRT);
   gl.render(targetScene,targetCam);
   if(bikeOverlay&&st?.bike&&!st.special&&st.mode!=='map'){bikeOverlay.update(st,ratio);bikeOverlay.render(gl)}
   let src=hdrRT;
   for(let i=0;i<=bloom.length;i++){
     const dst=bloom[i]??null;
     dst?.setSize(Math.max(1,pw>>(i+1)),Math.max(1,ph>>(i+1)));
     const passSrc=dst?src:hdrRT;
     postQuad.material=dst?down:portrait?portraitFinish:finish;
     const u=postQuad.material.uniforms;
     u.src.value=passSrc.texture;
     u.px.value.set(1/passSrc.width,1/passSrc.height);
     u.first.value=i===0;
     gl.setRenderTarget(dst);
     gl.render(postScene,postCam);
     src=dst;
   }
 }
 let ratio=1,ww=0,hh=0;
 const bank={};
 const resize=(w,h,px=1,level=0)=>{
   ww=Math.round(w*px);hh=Math.round(h*px);ratio=w/h;
   if(canvas.width!==ww||canvas.height!==hh)gl.setSize(ww,hh,false);
   const samples=level===0?msaa:0;
   if(hdrRT.samples!==samples){hdrRT.dispose();hdrRT.samples=samples}
   finish.uniforms.edgeAA.value=level!==0;
   const mirrorScale=Math.min([.88,.72,.55][level],Math.sqrt([2400000,1750000,860000][level]/(ww*hh)));
   target.setSize(Math.max(1,Math.round(ww*mirrorScale)),Math.max(1,Math.round(hh*mirrorScale)));
 };
 let terrainScene,landcover,pacificColors,pacificReliefMaps,passage;
 const create=async(urls={},startAtBridge=true)=>{
   pacificColors=urls.pacific||{};pacificReliefMaps=urls.relief||{};passage=urls.chart;
   landcover=urls.landcover||{};
   const outside=await Promise.all([loadImage(urls.bg||'./bg.webp'),loadImage(urls.tiles||'./tiles.webp'),
     loadImage(urls.atmosphere||'./pacific-sky.webp'),loadImage(urls.outcrop||'./coast-range.webp')]);
   outside[2].wrapS=T.RepeatWrapping;outside[2].anisotropy=4;outside[3].anisotropy=6;
   seed=12782;
   const U={night:uniform(0),ice:uniform(0),autumn:uniform(0),bloom:uniform(0),arctic:uniform(0),rain:uniform(0),haze:uniform(0),timeWind:uniform(0),solarDir:uniform(new T.Vector2(.8,-.6)),phase:uniform(0),lightMix:uniform(0),mist:uniform(v(.674,.802,.845)),density:uniform(.000795),
    grain:uniform(makeGrain()),branch:uniform(tex(512,bough)),
    mirrorTex:uniform(target.texture),horizon:uniform(outside[0]||null),sheet:uniform(outside[1]||null),cloudDeck:uniform(outside[2]),rangeAtlas:uniform(outside[3])};
   U.coastSun=uniform(null);U.coastLocal=uniform(null);U.mineral=uniform(mineralMap());
   // A link can start in any of the 28 places. Only shared materials and
   // survey textures belong on the critical path for every destination.
   bank.b={U};
   if(startAtBridge)await buildBridge();
   return bank.b
 };
 async function prepareBike(){
   if(!bikeOverlay&&typeof createBikeOverlay==='function'&&typeof loadUrbanModels==='function'){
     bikeOverlay=createBikeOverlay(T,bank.b.U,mat,await loadUrbanModels(T))
   }
 }
 async function buildBridge(){
   const {U}=bank.b,world=new T.Scene();
   world.add(sky(U,true));
   const water=tidalWater(U,sea);water.renderOrder=12;world.add(water);
   seed=1971;coast(world,U);
   const bridge=new Batch(),grove=new Batch();lionsGate(bridge,grove);
   grove.bake(world,mat(U,'GROVE',true));bridge.bake(world,mat(U,'METAL',true));
   detailBank(world,U);const lightMaps=bakeCoast(gl,world,U);
   seed=98;const mktModels=await loadMarketModels(T),afloat=boats(world,U),cars=bridgeLife(world,U);
   upgradeStanley({world,U,fleet:afloat.fleet,sea,survey,mat,Batch,T,mktModels});
   const urbanModels=typeof loadUrbanModels==='function'?await loadUrbanModels(T):null;
   if(typeof upgradeUrbanStanley==='function')upgradeUrbanStanley({world,U,sea,survey,mat,Batch,T,urbanModels,routePoint,track});
   await prepareBike();
   const animate=t=>{afloat.animate(t);cars(t)};
   let faces=0;world.traverse(o=>{if(o.isMesh)faces+=o.geometry.index.count/3});
   Object.assign(bank.b,{world,animate,water,faces,lightMaps,clip:trailVisibility(world)})
 }
 let current,hiker,pendingHiker;
 const prepareHiker=()=>pendingHiker??=makeTrailHiker(bank.b.U).then(actor=>{hiker=actor}).catch(error=>{
   pendingHiker=null;throw error
 });
 function followWalker(st,base,g){
   if(!hiker)return base;
   const watch=st.watch,indoor=st.free&&g?.village?.inside(st.free[0],st.free[2]);
   if(!st.third||st.canoe||st.bike||(!watch&&st.special)||watch?.lens||indoor){
     hiker.hide();return base
   }
   const parent=g?.scene||bank.b.world;
   if(hiker.root.parent!==parent)parent.add(hiker.root);
   hiker.root.visible=true;
   if(g)climate(bank.b.U,st,g.d.id);
   const floor=watch?g.wild.floor:g?.layout?.ground||(
     g?(x,z)=>g.footHeight(x,z,st):(x,z)=>bankFloor(x,-z)+.065);
   const [x,,z]=watch?base[0].toArray():st.free||(g?g.pos(st.s,st.side):routePoint(track(st.s),st.side));
   const anchor=[x,floor(x,z),z];
   return hiker.frame(st,ratio,base,floor,g?.layout?.allows||g?.village?.contains,anchor,!!watch)
 }
 function climate(U,st,k='stanley'){
   if(U.deepNight)U.deepNight.value=ease(8.25,9.88,abs(st.hr-12));
   U.phase.value=st.t;U.timeWind.value=st.t;U.lightMix.value=st.sun||0;
   U.night.value=st.night||0;U.ice.value=st.season===3?1:0;U.autumn.value=st.season===2?1:0;U.bloom.value=st.season===0?1:0;
   U.haze.value=[0,.97,.62,.46][st.weather||0];U.arctic.value=['joffre','lake','panorama','wedge'].includes(k)?1:0;
   U.rain.value=(st.weather===2&&!(typeof location!=='undefined'&&location.search.includes('base=1')))?1:0;
   U.solarDir.value.set(...(k==='golden'?(st.hr<12?[.71,-.704]:[-.86,.51]):k==='bay'?[-.92,.39]:k==='light'?[.71,.70]:k==='cypress'?[-.2,.98]:k==='panorama'?[.78,-.62]:k==='porteau'?[-.86,.42]:k==='brandywine'?[.66,-.74]:k==='chief'?[-.82,-.46]:k==='wedge'?[.72,.58]:k==='wreck'?[.45,-.84]:[.86,-.52]))
 }
 async function switchTo(i){
   if(hiker){hiker.hide();hiker.root.removeFromParent()}
   if(hdrRT.depthTexture){
     hdrRT.dispose();
     hdrRT.depthTexture=null;
     portraitFinish.uniforms.portraitDepth.value=null
   }
   if(!i){
     if(!bank.b.world)await buildBridge();
     current?.dispose();current=null;return
   }
   const B=bank.b.U,U={};for(const [key,o] of Object.entries(B))if(!/^(coast|tide|mineral)/.test(key))U[key]=uniform(o.value);
   U.density.value=places[i].id==='golden'?.000131:places[i].id==='cove'?.000144:places[i].id==='cypress'?.000126:['panorama','chief','wedge','brandywine'].includes(places[i].id)?.00018:places[i].coarse?.00042:.00082;
   U.mineral=B.mineral;
   // Texture decoding, decompression of both survey layers and loading the
   // bicycle are independent. Finish all of them before the first shadow pass.
   const d=places[i],cycle=['market','bay','kits','science'].includes(d.id);
   const [bare,top]=await Promise.all([
     unpack(d.dem),unpack(d.top),prepareMaps(d.id,U),cycle&&prepareBike()
   ]);
   const entry=await visit(d,U,gl,bare,top);
   await entry.initSurvey?.();
   entry.clip=trailVisibility(entry.scene);
   current?.dispose();current=entry;
 }
 async function prepareMaps(id,U){
   // Only the currently visited mountain needs a decoded colour survey.
   if(mountainSites.includes(id)||id==='cove'||id==='golden'){
     const tile=id==='lake'?'panorama':id;
     U.highlands=uniform(await loadImage(landcover[tile]||'./terrain-'+tile+'.webp'));
     U.highlands.value.anisotropy=4;
   }
   if(isPacific(id)){
     const area=pacificRegion(id);
     const chart=bcHarbour(id)||id==='victoria'?passage||'./strait-flight.webp':
       id==='highway'?pacificColors.roadtrip||'./roadtrip.webp':null;
     const [colour,normal,route]=await Promise.all([
       loadImage(pacificColors[area]||'./pacific-'+area+'.webp'),
       loadImage(pacificReliefMaps[area]||'./relief-'+area+'.webp'),
       chart&&loadImage(chart)]);
     U.cover=uniform(colour);U.rangeAtlas=uniform(normal);
     colour.anisotropy=8;normal.anisotropy=4;
     if(route)U.chart=uniform(route);
   }
 }
 function renderNext(st){
   let g=current;
   if(st.mode==='map'){g.clip();g.renderMap(gl,st,ratio);return}
   climate(g.U,st,g.d.id);g.animate(st);
   const [p,a,pitch,k]=followWalker(st,g.camera(st,ratio),g);
   // At a high lookout, sub-metre depth precision matters more at the
   // distant waterline than inside arm's reach. Reset the near plane as
   // the player descends and for all low-level and in-vehicle cameras.
   const lookout=g.d.id==='chief'||g.d.id==='panorama';
   cam.near=g.near?.(st,p)??(lookout?mix(.08,.42,ease(68,460,p.y-g.waterY)):.08);
   cam.fov=(ratio<.8?69:60)/st.zoom/k;cam.aspect=ratio;cam.far=34000;cam.updateProjectionMatrix();cam.position.copy(p);
   const roll=g.roll?.(st)||0;
   cam.rotation.set(pitch,-a,roll,'YXZ');cam.updateMatrixWorld();
   gl.setScissorTest(false);
   g.wild?.project(cam,st);
   const streetClipped=g.streetPass?.(gl,cam,st,g.clip);
   if(g.lakeWater.visible){
     refl.copy(cam);refl.position.y=g.waterY*2-cam.position.y;refl.rotation.set(-pitch,-a,-roll,'YXZ');refl.updateMatrixWorld();
     clipWater(g.waterY);
     g.clip(cam,refl);
     g.lakeWater.visible=false;gl.setRenderTarget(target);gl.render(g.scene,refl);gl.setRenderTarget(null);g.lakeWater.visible=true
   }else if(!streetClipped)g.clip(cam);
   renderPost(g.scene,cam,st)
 }
 function movePlayer(st,f,r){
   if(current){current.move(st,f,r);return}
   if(!st.free){st.free=routePoint(track(st.s),st.side);st.face=.257}
   let a=st.face+st.yaw,n=Math.ceil(Math.hypot(f,r)*3);
   for(let i=0;i<n;i++){
    let [x,y,z]=st.free,X=x+(sin(a)*f+cos(a)*r)/n,Z=z+(-cos(a)*f+sin(a)*r)/n,Y=bankFloor(X,-Z)+.07;
    if(X>outer(-Z)+1.16||Y<sea||abs(Y-y)>1.16||Z>105||Z< -243||X< -115)break;
    st.free=[X,Y,Z]
   }
 }
 function camera(state){
  const {s,yaw,zoom,side,pace}=state;
  const t=track(s),tangent=atan2(outer(t+6)-outer(t-3),9);
  let pitch=state.pitch+(.061+.11*ease(49,160,s));
  let aim=(.257+tangent*.42)+yaw-(1.-ease(.47,1.14,ratio))*.074;
  cam.near=.08;cam.fov=(ratio<.86?66:54)/zoom;cam.aspect=ratio;cam.updateProjectionMatrix();
  cam.position.set(...routePoint(t,side,1.71+pace));
  if(state.free){cam.position.set(...state.free);cam.position.y+=1.71;aim=state.face+state.yaw}
  if(hiker){
    let k;[,aim,pitch,k]=followWalker(state,[cam.position,aim,pitch,1],null);
    if(hiker.root.visible){
      cam.fov=(ratio<.8?69:60)/zoom/k;cam.updateProjectionMatrix()
    }
  }
  cam.rotation.set(pitch,-aim,0,'YXZ');
  cam.updateMatrixWorld();
  refl.copy(cam);
  refl.position.y=2*sea-cam.position.y;
  refl.rotation.set(-pitch,-aim,0,'YXZ');
  refl.updateMatrixWorld();
  clipWater(sea);
 }
 function clipWater(level){
  // Oblique clip plane through the mean tide, in mirror-camera space.
  // Keeps the underside of the surveyed bank out of the water reflection.
  const plane=new T.Plane(v(0,1,0),-level+.045).applyMatrix4(refl.matrixWorldInverse);
  const c=new T.Vector4(...plane.normal.toArray(),plane.constant),m=refl.projectionMatrix.elements;
  const q=new T.Vector4(Math.sign(c.x)/m[0],Math.sign(c.y)/m[5],-1,(1+m[10])/m[14]);
  const denom=c.dot(q);
  if(denom>.02){
   c.multiplyScalar(2/denom);
   m[2]=c.x;m[6]=c.y;m[10]=c.z+1.;m[14]=c.w;
   refl.projectionMatrixInverse.copy(refl.projectionMatrix).invert()
  }
 }
 function draw(state){
  camera(state);
  const {world,water,U,animate}=bank.b;
  climate(U,state);
  animate(state.t);
  bank.b.clip(cam,refl);
  gl.setScissorTest(false);
  water.visible=false;gl.setRenderTarget(target);gl.render(world,refl);
  gl.setRenderTarget(null);water.visible=true;
  renderPost(world,cam,state)
 }
 function render(state){
  gl.info.reset();
  if(current){renderNext(state);return gl.info.render.triangles}
  if(state.mode==='map'){
   if(!terrainScene)terrainScene=makeSurveyScene();
   terrainScene.render(gl,state,ratio,ww);return gl.info.render.triangles
  }
  draw(state);
  return gl.info.render.triangles
 }
 const boatRay=new T.Raycaster();boatRay.far=24;
 function hitCanoe(x,y){
  const hull=current?.camp()?.launchBoat;
  if(!hull||cam.position.distanceToSquared(hull.position)>26*26)return false;
  boatRay.setFromCamera({x,y},cam);
  return boatRay.intersectObjects(hull.children.filter(o=>o.visible),false).length>0
 }
 function hitShop(x,y){
  const room=current?.village;
  if(!room)return '';
  boatRay.setFromCamera({x,y},cam);
  const {origin:o,direction:q}=boatRay.ray;
  const [u,w]=room.tea.local(o.x,o.z);
  const [i,j]=room.tea.local(o.x+q.x,o.z+q.z);
  const y0=room.street(o.x,o.z),v=o.y-y0;
  // A dog in front of the glass must win the hit test over the door.
  const inside=room.inside(o.x,o.z),dog=current.shop.dog;
  if(inside&&dog?.root.visible){
    const [x0,y0,z0]=dog.target;
    const k=(x0-u)*(i-u)+(y0-v)*q.y+(z0-w)*(j-w);
    if(k>0&&k<4.46&&Math.hypot(u+(i-u)*k-x0,1.36*(v+q.y*k-y0),w+(j-w)*k-z0)<.361)return 'dog'
  }
  const t=(-.777-w)/(j-w);
  if(t>0&&(inside||room.atShopFront(o.x,o.z))&&Math.abs(u+t*(i-u)+.425)<.664&&v+t*q.y>.016&&v+t*q.y<2.446)return 'door';
  if(!inside)return '';
  const zDrawer=current.shop.drawer.open?-11.61:-11.964;
  const k=(zDrawer-w)/(j-w);
  if(k>0&&k<3.66&&Math.abs(u+k*(i-u)+2.164)<.183&&Math.abs(v+k*q.y-1.055)<.144)return 'drawer';
  const stamps=(1.003-v)/q.y;
  if(stamps>0&&stamps<2.63){
    const dx=u+stamps*(i-u)-room.stamps[0],dz=w+stamps*(j-w)-room.stamps[1];
    if(abs(dx)<.122&&abs(dz)<.19)return 'stamp-'+clamp(Math.floor(dz/.091+2),0,3)
  }
  const a=(.946-v)/q.y;
  if(a>0&&a<2.63&&Math.abs(u+a*(i-u)-room.notebook[0])<.25&&Math.abs(w+a*(j-w)-room.notebook[1])<.31)return 'paper';
  // The velvet trays and the row of raised pens behind them.
  const {pens:tray,checkout:till}=room.fittings,b=(1.222-v)/q.y;
  // Tapping the pens in the glass case opens the same inspector as
  // the writing table. Do not claim a click through the back panel.
  const face=(till.x+till.w*.5-u)/(i-u);
  if(face>0&&face<3&&abs(w+face*(j-w)-till.z)<.85&&v+q.y*face>.46&&v+q.y*face<1.044)return 'pen';
  if(a>0&&a<2.63&&Math.abs(u+a*(i-u)-tray.x-.312)<.292&&Math.abs(w+a*(j-w)-tray.z-.671)<.534||
    b>0&&b<2.63&&Math.abs(u+b*(i-u)-tray.x+.241)<.257&&Math.abs(w+b*(j-w)-tray.z-.067)<.394)return 'pen';
  // Intersect the nearest visible display. The table, plan button and
  // collision box all refer to the same fitting in local shop space.
  let nearest=4.86,section='';
  for(const [key,{x,z,w:width,d:depth}] of Object.entries(room.fittings)){
    const top=key==='vitrines'?1.735:key==='cards'?1.55:key==='checkout'?1.418:1.35;
    let near=.011,far=nearest;
    for(const [origin,delta,lo,hi] of [[u,i-u,x-width/2,x+width/2],[v,q.y,.197,top],[w,j-w,z-depth/2,z+depth/2]]){
      if(abs(delta)<1e-7){if(origin<lo||origin>hi)far=-1;continue}
      const a=(lo-origin)/delta,b=(hi-origin)/delta;
      near=max(near,min(a,b));far=min(far,max(a,b))
    }
    if(near<far){nearest=near;section='case-'+room.sectionFor[key]}
  }
  return section
 }
 return {gl,bank,create,resize,render,switchTo,prepareHiker,movePlayer,hitCanoe,hitShop,coastDistance:q=>outer(-q[2])-q[0],get area(){return current},get size(){return [ww,hh]}}
}

