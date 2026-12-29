// First Narrows, in local metres. Use the same survey for the ground and the
// tide. Riprap is illustrative: clusters of jointed blocks with weathered rims.
function granite(g,x,y,z,w,h,d,col,moss=false){
 const a=R(-.47,.47),ca=cos(a),sa=sin(a), tilt=R(-.24,.24), dip=R(-.23,.23);
 const count=w>.28?9:5, exponent=R(.48,.84),off=R(0,.4),skew=R(-.23,.23);
 const bevel=u=>Math.sign(u)*pow(abs(u),exponent);
 const outline=Array.from({length:count},(_,i)=>{
   const b=TAU*i/count+off+R(-.093,.093);
   return [bevel(cos(b))*R(.85,1.07),bevel(sin(b))*R(.89,1.06),R(-.095,.095)];
 });
 const rings=w>.26?[[-1.88,.79],[-.25,1],[.59,.94],[.83,.76],[.96,.46]]:[[-1,.81],[.46,.93],[.93,.52]];
 const key=rand(),top=g.point([x+w*skew,y+h,z],shade(col,1.04),moss?1:0,key);

 for(let j=0;j<rings.length;j++){
   const [v,k]=rings[j],start=g.vertices.length/3;
   for(const [a,b,c] of outline){
     const e=k*R(.94,1.06),u=a*e+skew*v,l=b*e;
     const dx=w*(u*ca-l*sa),dz=d*(u*sa+l*ca);
     const py=y+h*(v+tilt*u+dip*l+c*(1.07-v*.54));
     const c0=shade(col,(.67+.345*ease(-.84,.69,v))*R(.95,1.035));
     g.point([x+dx,py,z+dz],c0,moss?ease(-.38,.95,v):0,key)
   }
   for(let i=0;i<count;i++){
     const q=start+i,r=start+(i+1)%count;
     if(j){g.ix.push(q-count,q,r, q-count,r,r-count)}else if(i>0&&i<count-1)g.ix.push(start,q,r);
     if(j===rings.length-1)g.ix.push(q,top,r)
   }
 }
}
function rockClusters(g){
 seed=840052;
 for(let t=-15;t<192;t++){
   const dx=R(4.77,6.42),x=outer(t)-dx,y=bankFloor(x,t);
   if(t%5!==0&&y>deck(t)-.06){
     const w=min((dx-4.14)*.75,R(.42,1.55)), h=R(.38,1.21),d=R(.54,1.48);
     const col=pick([0x70695e,0x726f60,0x736a5d,0x827666,0x656458]);
     granite(g,x,y-.29,-t,w,h,d,col,rand()>.24);
     if(t%2==0)granite(g,x+.1,y-.29*h,-t+.41*d,.94*w,.69*h,d*.75,shade(col,.96),true);
   }
   for(let k=0;k<13;k++){
     const s=t+rand(),e=k<7?R(1.9,5.4):R(1.58,4.1),X=outer(s)+e,Y=stand(X,s);
     if(!Number.isFinite(Y)||Y<sea-.77||Y>deck(s)+.3)continue;
     const size=k<7?R(.34,.94):R(.06,.27);
     const a=min((e-1.53)*.74,size),b=min(size*1.22,(e-1.53)*.91);
     const h=size*R(.55,1.06),base=min(Y-h*.14,deck(s)-h-.025);
     granite(g,X,base,-s,a,h,b,pick([0x686562,0x575455,0x736961,0x847969,0x706d65,0x968777,0x686457,0x494b47]));
   }
   for(let k=0;k<4;k++){
     const s=t+rand(),e=R(3.69,4.03),a=R(.011,.065);
     granite(g,outer(s)-e,deck(s)+.012,-s,a,a*.42,a*.93,pick([0x736851,0x746f5d,0x4c493e]));
   }
 }
}
// Periodic height field used as a normal/vein/roughness texture. Generate
// once, preserving mip filtering for the glancing angles along the seawall.
function mineralMap(){
 const n=256,buf=new Uint8Array(n*n*4),height=new Float32Array(n*n);
 function field(x,y,wrap){
   let i=Math.floor(x),j=Math.floor(y),s=ease(0,1,x-i),t=ease(0,1,y-j);
   const H=(u,v)=>hash((u+wrap)%wrap,(v+wrap)%wrap);
   return mix(mix(H(i,j),H(i+1,j),s),mix(H(i,j+1),H(i+1,j+1),s),t)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let k=j*n+i,x=i/n,y=j/n,h=0;
   for(let f=4;f<=128;f*=2)h+=field(x*f,y*f,f)*pow(4/f,.86);
   let grain=hash(i,j),q=field(x*10+h,y*10+.5*h,10);
   const joint=1.-ease(.002,.039,abs(q-.56)),vein=1.-ease(.002,.024,abs(q-.35));
   height[k]=h*1.14-.045*joint+.017*vein+.023*grain;
   buf[k*4+2]=255*clamp(.55+h*.58-.55-.32*joint+.15*vein+.34*(grain-.5));
   buf[k*4+3]=255*clamp(.78*q+.22*grain);
 }
 for(let k=0;k<n*n;k++){
   const ix=k%256;
   buf[k*4]=255*clamp(.5+3.65*(height[k-ix+(ix+255)%256]-height[k-ix+(ix+1)%256]));
   buf[k*4+1]=255*clamp(.5+3.65*(height[(k+n*n-n)%(n*n)]-height[(k+n)%(n*n)]))
 }
 const m=new T.DataTexture(buf,n,n);
 m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;return m
}
// Two one-time orthographic renders. The first records direct-light
// occlusion, including the cut-outs in the foliage. The second records
// local height for ambient contact shade, without the high canopy.
function bakeCoast(gl,world,U){
 const look=new T.OrthographicCamera(-32,32,116,-116,.1,125);
 look.position.set(3,108,-80);look.up.set(0,0,-1);look.lookAt(3,0,-80);look.updateMatrixWorld();
 const base=new T.Scene(),sprays=new T.Scene();
 let atlas;
 world.traverse(m=>{
   if(!m.isMesh||!m.material.depthWrite||!m.frustumCulled||(m.material.defines?.METAL||m.material.defines?.GROVE))return;
   const cut=m.userData.shadowLeaf,clone=new T.Mesh(m.geometry,m.material);
   clone.frustumCulled=false;
   if(cut)atlas=m.material.uniforms.forestAtlas;
   (cut?sprays:base).add(clone)
 });
 const common={slope:{value:new T.Vector2(-.275,-.37)},forestAtlas:atlas};
 function writer(cut){return new T.ShaderMaterial({
   uniforms:common,side:T.DoubleSide,colorWrite:false,
   vertexShader:`uniform vec2 slope;varying vec2 maskUv;
   void main(){vec3 P=position;P.xz-=P.y*slope;maskUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
   fragmentShader:`varying vec2 maskUv;uniform sampler2D forestAtlas;void main(){
   `+(cut?`float tile=floor(maskUv.x);
     vec2 co=.5*vec2(mod(tile,2.),floor(tile*.5))+.5*vec2(fract(maskUv.x),.016+.968*maskUv.y);
     if(texture2D(forestAtlas,co).a<.285)discard;`:'')+`
     gl_FragColor=vec4(1.);}`
 })}
 base.overrideMaterial=writer(false);sprays.overrideMaterial=writer(true);
 const last=gl.getRenderTarget(),clear=gl.autoClear;
 function capture(w,h,full){
   let depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
   const rt=new T.WebGLRenderTarget(w,h,{depthTexture,format:T.RedFormat,generateMipmaps:false});
   gl.setRenderTarget(rt);gl.autoClear=false;gl.clear();gl.render(base,look);
   if(full)gl.render(sprays,look);
   gl.setRenderTarget(last);return rt
 }
 const long=gl.capabilities.maxTextureSize>=6144;
 const direct=capture(long?1536:544,long?5120:1920,true);
 common.slope.value.set(0,0);
 const local=capture(1280,4096,false);
 U.coastSun.value=direct.depthTexture;U.coastLocal.value=local.depthTexture;
 gl.autoClear=clear;
 base.overrideMaterial.dispose();sprays.overrideMaterial.dispose();
 return [direct,local]
}
const coastalLight=`
uniform sampler2D coastSun;
uniform sampler2D coastLocal;
uniform sampler2D mineral;
vec2 bankUV(vec2 xz){return (xz-vec2(3.,-80.))/vec2(64.,-232.)+.5;}
float bankY(sampler2D map,vec2 st){return 107.9-124.9*texture2D(map,st).r;}
float sunlight(vec3 w){
 vec2 uv=bankUV(w.xz+w.y*vec2(.275,.37));
 vec2 border=min(uv,1.-uv);
 float fade=smoothstep(.0,.044,min(border.x,border.y));
 vec2 px=1./vec2(textureSize(coastSun,0));
 vec2 cell=uv/px-.5,base=(floor(cell)+.5)*px,t=fract(cell);
 vec4 h=vec4(bankY(coastSun,base),bankY(coastSun,base+vec2(px.x,0.)),bankY(coastSun,base+vec2(0.,px.y)),bankY(coastSun,base+px));
 vec4 m=smoothstep(vec4(.024),vec4(.096),h-w.y);
 float occl=mix(mix(m.x,m.y,t.x),mix(m.z,m.w,t.x),t.y);
 return 1.-occl*fade;
}
float occlude(vec3 w,vec2 d,float r){
 float h=bankY(coastLocal,bankUV(w.xz+d*r))-w.y;
 return smoothstep(.025,.045+.77*r,h)*(1.-smoothstep(.58,1.9,h));
}
float contacts(vec3 w){
 float near=occlude(w,vec2(1.,0.),.14)+occlude(w,vec2(-1.,0.),.14)+occlude(w,vec2(0.,1.),.14)+occlude(w,vec2(0.,-1.),.14);
 float far=occlude(w,vec2(.71,.71),.44)+occlude(w,vec2(-.71,-.71),.44)+occlude(w,vec2(.71,-.71),.44)+occlude(w,vec2(-.71,.71),.44);
 return clamp(1.-.112*near-.082*far,.41,1.);
}
vec3 coastalShade(vec3 w,float d,vec3 albedo){
 if(d>88.)return albedo;
 float light=sunlight(w);
 float ao=1.;
 if(d<34.)ao=mix(contacts(w),1.,smoothstep(21.,34.,d));
 float beam=(1.-.9*haze)*(1.-night)*(1.-lightMix*.49);
 vec3 tint=mix(vec3(.51,.627,.74),vec3(1.128,1.073,.99),light);
 tint=mix(vec3(.877,.915,.961),tint,beam);
 return albedo*mix(tint*ao,vec3(1.),smoothstep(42.,88.,d));
}
`;
const pavingGLSL=`
 vec2 co=wp.xz+wp.y*vec2(.67,.45);
 vec3 asphalt=atlas(co*.18,vec2(0.,.5));
 float walk=step(-1.245,coord.x);
 float aggregate=texture2D(mineral,co*.77).b;
 color*=.528+asphalt*.69+.116*N(co*.48);
 
 float grains=N(co*183.)*.57+N(co*74.)*.43;
 float age=fnoise(co*vec2(1.04,.77));
 color*=.79+aggregate*.215;
 color*=mix(vec3(.68,.729,.775),vec3(.919,.932,.942),walk);
 color*=(1.+(grains-.5)*.55+.19*(age-.47));
 float fiss=abs(fnoise(co*vec2(1.,.7)+.15*N(co*19.))-.446);
 color*=1.-.22*(1.-smoothstep(.0003,.002+min(.012,fwidth(fiss)),fiss))*smoothstep(.50,.67,N(co*.65))*(1.-smoothstep(5.,9.,d));
 float wear=smoothstep(.44,.75,age+.22*(N(co*22.)-.5));
 vec3 view=normalize(cameraPosition-wp);
 float glint=pow(1.-clamp(view.y,0.,1.),4.);
 color+=vec3(.083,.112,.14)*glint*(.48+wear);
 color*=.86+.14*smoothstep(.0,.18,min(abs(coord.x+4.06),abs(coord.x-1.24)));
 
 float silt=exp(-max(0.,coord.x+4.05)*4.)+.67*exp(-max(0.,1.25-coord.x)*6.);
 color*=1.-silt*(.23+.29*N(co*6.));
 float joint=abs(fract((-wp.z+2.7)*.246)-.5)*4.06;
 float seam=1.-smoothstep(.005,.011+min(.14,fwidth(joint)),joint);
 color*=1.-walk*.315*seam*(1.-smoothstep(12.,37.,d));
 color*=1.-.115*smoothstep(.52,.78,fnoise(co*.55));
 color=mix(color,color*vec3(.82,.894,.944),.46*haze);
 if(rain>.01){
   color*=mix(1.,.52,rain);
   float puddle=smoothstep(.44,.70,fnoise(co*.29))*rain;
   color*=mix(1.,.80,puddle);
   vec2 rGrad=vec2(0.);float rRing=0.;
   vec2 rUV=wp.xz*1.12;
   for(int i=0;i<2;i++){
     vec2 g=rUV*(i==0?1.:1.47)+float(i)*vec2(7.3,13.7);
     vec2 cid=floor(g),f=fract(g)-.5;
     float rnd=N(cid*vec2(17.1,31.7)+float(i)*19.3);
     float rnd2=N(cid*vec2(41.3,11.9)+float(i)*5.7);
     float ph=fract(timeWind*.9+rnd*6.17);
     vec2 dv=f-(vec2(rnd,rnd2)-.5)*.42;
     float dl=max(length(dv),.001),rad=ph*.43;
     float env=(1.-ph)*(1.-ph)*smoothstep(0.,.05,ph);
     rRing+=(1.-smoothstep(0.,.042,abs(dl-rad)))*env;
     rGrad+=(dv/dl)*sin((dl-rad)*38.)*exp(-abs(dl-rad)*14.)*env;
   }
   float rFade=puddle*(1.-smoothstep(18.,60.,d));
   rRing*=rFade;rGrad*=rFade;
   vec3 V=normalize(cameraPosition-wp);
   vec3 cr=cross(dFdx(wp),dFdy(wp));
   vec3 wn=dot(cr,cr)>1e-8?normalize(cr):vec3(0.,1.,0.);
   if(wn.y<0.)wn=-wn;
   float micro=(aggregate-.5)*.08*(1.-puddle);
   vec3 rn=normalize(wn+vec3(rGrad.x*.22+micro,0.,rGrad.y*.22+micro));
   float fres=pow(1.-clamp(dot(V,rn),0.,1.),3.5);
   vec3 skyTint=mix(mix(vec3(.50,.63,.76),vec3(.62,.54,.68),lightMix*.45),vec3(.18,.28,.44),night);
   color=mix(color,skyTint,clamp(fres*mix(.24,1.,puddle)*rain*.72,0.,.78));
   color+=skyTint*rRing*.11*rain;
   float lg=lightMix*.65+night*.95;
   if(lg>.01){
     float spZ=abs(fract(wp.z/18.+.5)-.5)*18.;
     float spX=abs(coord.x+.5);
     float pool=exp(-spX*spX*.08)*exp(-spZ*spZ*.035);
     vec2 vDir=normalize(V.xz+vec2(.0001));
     vec2 vSide=vec2(-vDir.y,vDir.x);
     float along=dot(wp.xz,vDir),across=dot(wp.xz,vSide);
     float band=smoothstep(.45,.83,N(vec2(along*.18,across*2.8+rGrad.x*1.8)));
     float broad=smoothstep(.36,.76,fnoise(vec2(along*.06,across*.55)));
     float aniso=pow(clamp(1.-V.y,0.,1.),2.3)*band*broad;
     float ripMod=clamp(1.+.9*dot(rGrad,vDir),.35,1.75);
     color+=vec3(1.,.68,.32)*lg*mix(vec3(1.),vec3(2.4,1.35,.72),night)*mix(.20,1.,puddle)*rain*(pool*.52+aniso*.65)*ripMod;
   }
 }
`;
const stoneGLSL=`
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 weight=n*n;weight*=weight;
 weight/=max(.001,weight.x+weight.y+weight.z);
 vec3 pt=wp;
 #ifdef RIPRAP
   pt+=coord.y*vec3(.62,1.24,1.63);
 #endif
 vec2 tile=vec2(.5,.5);
 vec3 gr=weight.x*atlas(pt.zy*.32,tile)+weight.y*atlas(pt.xz*.32,tile)+weight.z*atlas(pt.xy*.32,tile);
 vec3 local=vec3(0.);
 float flecks=.51,lichen=.5;
 if(d<46.){
   vec4 X=texture2D(mineral,pt.zy*.691);
   vec4 Y=texture2D(mineral,pt.xz*.691);
   vec4 Z=texture2D(mineral,pt.xy*.691);
   vec4 map=weight.x*X+weight.y*Y+weight.z*Z;
   flecks=map.b;lichen=map.a;
   local=vec3(0.,X.g-.5,X.r-.5)*weight.x+vec3(Y.r-.5,0.,Y.g-.5)*weight.y+vec3(Z.r-.5,Z.g-.5,0.)*weight.z;
 }
 vec3 bump=normalize(n+local*.84);
 vec3 source=normalize(mix(vec3(.78,.83,-.43),vec3(solarDir.x,.23,solarDir.y),lightMix));
 float ndl=max(0.,dot(bump,source));
 float moist=N(pt.xz*1.8+pt.y*.7);
 float moss=smoothstep(.22,.57,hue.g-hue.r+.39)*smoothstep(.02,.092,hue.g-hue.r);
 #ifdef RIPRAP
   moss=max(moss,coord.x*.94);
 #endif
 moss=smoothstep(.41,.73,moss*.72+.22*moist+.29*lichen)*smoothstep(-1.,-.35,wp.y);
 vec3 green=atlas(pt.xz*.31+pt.y*.179,vec2(.5,0.));
 color*=.526+gr*1.1;
 color*=.68+.55*flecks;
 vec2 qStone=vec2(pt.x+pt.z*.79,pt.y+pt.z*.22);
 float gran=N(qStone*110.)-.5;
 float strata=fnoise(qStone*vec2(1.22,6.5)+.35*N(qStone*5.));
 color*=.91+.21*strata+.32*gran;
 color*=vec3(.864,.927,.998);
 color*=1.-.32*(1.-smoothstep(.003,.034,abs(strata-.42)))*(1.-smoothstep(5.,14.,d));
 color=mix(color,vec3(.183,.249,.083)+green*vec3(.38,.43,.21)+vec3(.09,.11,.04)*flecks,moss);
 color*=.74+.35*ndl+.089*bump.y;
 float wet=1.-smoothstep(-1.63,-.97,wp.y+.21*moist);
 color*=mix(vec3(1.),vec3(.51,.62,.64),wet);
 vec3 eye=normalize(cameraPosition-wp);
 float grazing=pow(1.-max(dot(eye,bump),0.),3.);
 color+=wet*(vec3(.047,.095,.119)*grazing+vec3(.57,.52,.38)*pow(max(0.,dot(reflect(-eye,bump),source)),28.));
 color=mix(color,vec3(.937,.945,.921),ice*smoothstep(.39,.94,bump.y)*.84*(1.-wet));
`;

