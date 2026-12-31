// Shadow-space coordinates are fitted to the route, not the DEM tile.
// All sites share the same two passes. No shadow pass runs per frame.
function siteSetup(U,d,waterY,knots,y){
 const X=knots.map(p=>p[0]),Z=knots.map(p=>p[1]);
 const cx=(max(...X)+min(...X))*.5,cz=(max(...Z)+min(...Z))*.5;
 const pad=d.id==='market'?136:d.id==='cove'?104:82;
 const sizeX=max(...X)-min(...X)+pad,sizeZ=max(...Z)-min(...Z)+pad;
 const slopes={golden:[.64,-.48],whiterock:[.62,-.37],steveston:[.65,-.42],lynn:[-.34,.31],light:[.75,.48],cove:[-.48,-.56],market:[.48,-.58],bay:[-.83,.46],grouse:[-.45,-.39],lake:[.69,.39],joffre:[-.47,-.51],cypress:[-.16,.68],panorama:[.69,.39],porteau:[.75,.48],brandywine:[.56,.44],chief:[.68,-.36],wedge:[-.54,.48],wreck:[.42,-.52]};
 U.siteId=uniform(d.id);
 U.siteMid=uniform(v(cx,y,cz));
 U.siteSize=uniform(new T.Vector2(sizeX,sizeZ));
 U.siteBeam=uniform(new T.Vector2(...(slopes[d.id]||[-.63,-.455])));
 U.siteDirect=uniform(null);U.siteContact=uniform(null);U.siteLevel=uniform(waterY);
 if(d.id==='cypress')U.deepNight=uniform(0);
 if(d.id==='golden')U.campLight=uniform(new T.Vector4());
 U.sunAlt=uniform(d.id==='cypress'||d.id==='lynn'?.10:.255);
}
function siteBake(gl,scene,U,limit=3072){
 const {x:w,y:h}=U.siteSize.value,C=U.siteMid.value;
 const cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,300.1);
 cam.position.set(C.x,C.y+150.1,C.z);cam.up.set(0,0,-1);cam.lookAt(C);cam.updateMatrixWorld();
 const opaque=new T.Scene(),leafy=new T.Scene();
 const shared={tilt:{value:U.siteBeam.value.clone()},originY:{value:C.y},forestAtlas:{value:null}};
 scene.updateMatrixWorld(true);
 scene.traverse(m=>{
   if(!m.isMesh||m.userData.noBake||!m.material.depthWrite||m.material.transparent||!m.geometry.getAttribute('tint'))return;
   const cut=m.userData.shadowLeaf,clone=new T.Mesh(m.geometry,m.material);
   clone.matrixAutoUpdate=false;clone.matrix.copy(m.matrixWorld);clone.frustumCulled=false;
   if(cut)shared.forestAtlas=m.material.uniforms.forestAtlas;
   (cut?leafy:opaque).add(clone)
 });
 const depth=cut=>new T.ShaderMaterial({uniforms:shared,colorWrite:false,side:T.DoubleSide,
 vertexShader:`uniform float originY;uniform vec2 tilt;varying vec2 addr;
 void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;p.xz-=(p.y-originY)*tilt;addr=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D forestAtlas;varying vec2 addr;void main(){
 `+(cut?'if(texture2D(forestAtlas,addr).a<.32)discard;':'')+`
 gl_FragColor=vec4(1.);}`});
 opaque.overrideMaterial=depth(false);leafy.overrideMaterial=depth(true);
 const last=gl.getRenderTarget(),auto=gl.autoClear;
 const targets=[];
 function raster(scale,full){
    const X=min(limit,gl.capabilities.maxTextureSize,Math.ceil(w*scale)),Y=min(limit,gl.capabilities.maxTextureSize,Math.ceil(h*scale));
    const dt=new T.DepthTexture(X,Y,T.UnsignedIntType);
    const rt=new T.WebGLRenderTarget(X,Y,{depthTexture:dt,format:T.RedFormat,generateMipmaps:false});
    targets.push(rt);gl.setRenderTarget(rt);gl.autoClear=false;gl.clear();
    gl.render(opaque,cam);if(full&&leafy.children.length)gl.render(leafy,cam);
    return dt;
 }
 try{
   U.siteDirect.value=raster(21,true);shared.tilt.value.set(0,0);
   U.siteContact.value=raster(16,false)
 }finally{
   gl.setRenderTarget(last);gl.autoClear=auto;
   opaque.overrideMaterial.dispose();leafy.overrideMaterial.dispose()
 }
 return ()=>targets.forEach(t=>t.dispose());
}
const siteLight=`
uniform vec3 siteMid;
uniform vec2 siteSize,siteBeam;
uniform float siteLevel;
uniform sampler2D siteDirect,siteContact;
vec2 siteUv(vec2 p){return vec2(.5)+(p-siteMid.xz)*vec2(1.,-1.)/siteSize;}
float siteInside(vec2 uv){
 vec2 border=min(uv,1.-uv);
 return smoothstep(0.,.08,min(border.x,border.y));
}
float siteSun(vec3 w){
 vec2 uv=siteUv(w.xz-(w.y-siteMid.y)*siteBeam);
 float amount=siteInside(uv);
 if(amount<.005)return 1.;
 vec2 px=1./vec2(textureSize(siteDirect,0));
 vec2 cell=uv/px-.5,base=(floor(cell)+.5)*px,t=fract(cell);
 vec4 h=vec4(texture2D(siteDirect,base).r,texture2D(siteDirect,base+vec2(px.x,0.)).r,
      texture2D(siteDirect,base+vec2(0.,px.y)).r,texture2D(siteDirect,base+px).r);
 vec4 m=smoothstep(vec4(.071),vec4(.183),150.-300.*h+siteMid.y-w.y);
 return 1.-mix(mix(m.x,m.y,t.x),mix(m.z,m.w,t.x),t.y)*amount;
}
float siteOcclusion(vec3 p,vec2 delta,vec2 slope,float r){
 vec2 uv=siteUv(p.xz+delta*r);
 float h=150.-300.*texture2D(siteContact,uv).r+siteMid.y-p.y;
 // A sloping lawn should not shadow itself. Compare each sample against
 // the local tangent plane at the centre of the actual depth texel.
 vec2 cells=vec2(textureSize(siteContact,0));
 vec2 diff=((floor(uv*cells)+.5)/cells-siteUv(p.xz))*siteSize*vec2(1.,-1.);
 h-=dot(diff,slope);
 return smoothstep(.013,.047+.59*r,h)*(1.-smoothstep(.75,2.65,h));
}
float siteAO(vec3 p,float d){
 float a=siteInside(siteUv(p.xz))*(1.-smoothstep(21.,42.,d));
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 vec2 slope=-n.xz*smoothstep(.39,.76,n.y)/max(n.y,.5);
 if(a<.001)return 1.;
 float s=siteOcclusion(p,vec2(1.,0.),slope,.139)+siteOcclusion(p,vec2(-1.,0.),slope,.139)
        +siteOcclusion(p,vec2(0.,1.),slope,.139)+siteOcclusion(p,vec2(0.,-1.),slope,.139);
 float l=siteOcclusion(p,vec2(.71,.71),slope,.43)+siteOcclusion(p,vec2(-.71,-.71),slope,.43)
        +siteOcclusion(p,vec2(.71,-.71),slope,.43)+siteOcclusion(p,vec2(-.71,.71),slope,.43);
 return 1.-a*(.116*s+.068*l);
}
vec3 siteShade(vec3 p,float d,vec3 c){
 float lit=siteSun(p);
 vec3 tint=mix(vec3(.54,.666,.797),vec3(1.115,1.059,.97),lit);
 vec3 fill=mix(vec3(.875,.902,.93),tint,(1.-.84*haze)*(1.-.46*lightMix)*(1.-night));
 vec3 indirect=vec3(.025,.035,.044)*(1.-lit)*(1.-night);
 return (c*fill+indirect)*siteAO(p,d);
}
`;
// Shared foundation for granite, beach sand, cedar boards and alpine scree.
// Sampling in local metres keeps the material scale stable off the route.
function siteSurface(U,type){
 const id=U.siteId.value;
 const defines={[type]:1};
 if(type==='POT')defines.HARDWARE=1;
 if(id==='wreck')defines.BOXCARS=1;
 if(id==='steveston'||id==='whiterock')defines.STEVESTON=1;
 if(id==='cove')defines.QUARRY=1;
 if(id==='golden'){defines.GOLDEN=1;defines.GORGE=1;}
 if(id==='chief'||id==='porteau')defines.FJORD=1;
 if(id==='wedge')defines.MORAINE=1;
 if(id==='panorama')defines.RIDGE=1;
 if(id==='brandywine')defines.BASALT=1;
 if(['chief','panorama','wedge'].includes(id))defines.SUMMIT=1;
 if(id==='joffre')defines.JOFFRE=1;
 if(id==='joffre'||id==='lake'||id==='panorama'||id==='wedge')defines.GLACIAL=1;
 if(id==='grouse')defines.SKYRIDE=1;
 if(id==='market')defines.WHARF=1;
 if(id==='lynn'||id==='brandywine'||id==='wreck')defines.GORGE=1;
 if(id==='bay')defines.BEACH=1;
 if(id==='whiterock')defines.PIER=1;
 if(id==='porteau')defines.PORTEAU=1;
 if(id==='cypress')defines.PAVED=1;
 if(id==='cove'||id==='light'||id==='porteau'||id==='chief')defines.HEADLAND=1;
 if((id==='panorama'||id==='wedge')&&!(typeof location!=='undefined'&&location.search.includes('base=1')))defines.PHOTO_PEAKS=1;
 if(['porteau','brandywine','chief'].includes(id)&&!(typeof location!=='undefined'&&location.search.includes('base=1')))defines.OUTER_RELIEF=1;
 if(type==='STONE'&&id!=='bay')defines.RIPRAP=1;
 const ripple=stoneGLSL.replace('smoothstep(-1.,-.35,wp.y)','smoothstep(.18,1.18,wp.y-siteLevel)')
 .replace('smoothstep(-1.63,-.97,wp.y+.21*moist)','smoothstep(.09,.79,wp.y-siteLevel+.21*moist)')
 .replace('vec3(.78,.83,-.43)','vec3(siteBeam.x,1.,siteBeam.y)')
 .replace('pow(1.-max(dot(eye,bump),0.),3.)','pow(1.-clamp(dot(eye,bump),0.,1.),3.)');
 const vertexShader=worldVert;
 const fragmentShader=GLSL+siteLight+`
 varying vec3 hue,wp,vNormal;
 #ifdef POT
   varying vec3 trapP;
   uniform vec3 crabCentre;
   uniform vec3 contacts[8];
 #endif
 varying vec2 coord;
 uniform sampler2D sheet,mineral,rangeAtlas;
 #ifdef GOLDEN
   uniform vec4 campLight;
   uniform sampler2D trailPrint;
 #endif
 #ifdef UPLAND
   uniform sampler2D highlands;
 #endif
 #ifdef BEACH
   uniform vec4 bayGlow[6];
   uniform vec3 bayLamps[4];
   uniform sampler2D shorePrints;
 #endif
 vec3 atlas(vec2 q,vec2 tile){vec2 w=q+.58*vec2(fnoise(q*.41+3.7),fnoise(q*.41+19.1));return texture2D(sheet,tile+vec2(.006)+.488*abs(fract(.5*w)*2.-1.)).rgb;}
 float seams(float v,float thickness){
   float edge=abs(fract(v+.5)-.5);
   return (1.-smoothstep(thickness,thickness+min(.2,fwidth(v)),edge))*(1.-smoothstep(.13,.34,fwidth(v)));
 }
 // Project outcrop detail along all three axes to avoid vertical smears on cliffs.
 float stoneNoise(vec3 p,vec3 w){
   return dot(w,vec3(N(p.zy+vec2(54.,9.)),N(p.xz),N(p.xy+vec2(13.,61.))));
 }
 vec3 escarpment(vec3 p,vec3 n){
   // Coarse relief is from the DEM. Fine strata, meadow and seasonal snow are illustrative.
   float face=clamp(n.y,0.,1.);
   vec3 axis=n*n;
   float crag=stoneNoise(p*.009,axis);
   vec3 t=p+vec3(19.,-11.,23.)*(crag-.5);
   float vein=stoneNoise(t*.027,axis);
   float spurs=stoneNoise(t*.066+vein*.57,axis);
   float gravel=stoneNoise(t*.189+.71*spurs,axis);
   float broken=.41*vein+.36*spurs+.23*gravel;
   float treeline=smoothstep(59.,253.,p.y-siteLevel+198.*(crag-.5)+121.*(broken-.5));
   float altitude=p.y-siteLevel+285.*(face-.72)+314.*(broken-.5)+124.*(crag-.5)+ice*139.;
   float snow=smoothstep(341.,486.,altitude)*smoothstep(.28,.61,face+.52*(broken-.5));
   #ifdef FJORD
     // Coastal conifers reach well above the water. Snow belongs on summits.
     treeline=smoothstep(720.,1240.,altitude);
     snow=smoothstep(1420.,1820.,altitude)*smoothstep(.32,.8,face);
   #endif
   #ifdef MORAINE
     treeline=1.;
     snow=smoothstep(335.,545.,altitude)*smoothstep(.62,.93,face+.32*(broken-.5));
   #endif
   vec3 bedrock=mix(vec3(.204,.231,.261),vec3(.574,.563,.527),smoothstep(.14,.85,broken));
   float valley=smoothstep(.57,.79,face+(broken-.5)*.29);
   float forestMask=smoothstep(.25,.75,crag*.4+broken*.6);
   vec3 slope=mix(vec3(.079,.161,.147),vec3(.249,.342,.226),forestMask)*(.61+.34*vein+.42*gravel);
   vec3 shoulder=mix(bedrock,slope,mix(.12,.974,valley)*(1.-treeline*.96));
   vec3 high=mix(shoulder,vec3(.894,.928,.974)*(.87+.212*spurs),snow);
   vec3 light=normalize(vec3(siteBeam.x,1.,siteBeam.y));
   high*=mix(vec3(.47,.595,.743),vec3(1.096,1.084,1.031),smoothstep(-.31,.91,dot(n,light)+.41*(crag-.5)+.26*(broken-.5)));
   return high*(.763+.258*vein+.173*gravel);
 }
 vec3 wetPave(vec3 col,vec3 p,vec3 n,float d,float puddle,float glareX,float glareZ){
   if(n.y<0.)n=-n;
   float flatP=puddle*smoothstep(.55,.88,n.y);
   col*=mix(1.,.52,rain)*mix(1.,.80,flatP);
   vec2 rGrad=vec2(0.);float rRing=0.;
   vec2 rUV=p.xz*1.12;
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
   float rFade=flatP*(1.-smoothstep(18.,60.,d));
   rRing*=rFade;rGrad*=rFade;
   vec3 V=normalize(cameraPosition-p);
   vec3 rn=normalize(n+vec3(rGrad.x*.22,0.,rGrad.y*.22));
   float fres=pow(1.-clamp(dot(V,rn),0.,1.),3.4);
   vec3 skyTint=mix(mix(vec3(.50,.63,.76),vec3(.62,.54,.68),lightMix*.45),vec3(.18,.28,.44),night);
   col=mix(col,skyTint,clamp(fres*mix(.22,1.,flatP)*rain*.72,0.,.78));
   col+=skyTint*rRing*.11*rain;
   float lg=lightMix*.65+night*.95;
   if(lg>.01){
     vec2 vDir=normalize(V.xz+vec2(.0001));
     vec2 vSide=vec2(-vDir.y,vDir.x);
     float along=dot(p.xz,vDir),across=dot(p.xz,vSide);
     float band=smoothstep(.45,.83,N(vec2(along*.18,across*2.8+rGrad.x*1.8)));
     float broad=smoothstep(.36,.76,fnoise(vec2(along*.06,across*.55)));
     float aniso=pow(clamp(1.-V.y,0.,1.),2.3)*band*broad;
     float sp=exp(-(glareX*glareX+glareZ*glareZ)*.028);
     float ripMod=clamp(1.+.9*dot(rGrad,vDir),.35,1.75);
     col+=vec3(1.,.68,.32)*lg*mix(vec3(1.),vec3(2.4,1.35,.72),night)*mix(.20,1.,flatP)*rain*(sp*.55+aniso*.65)*ripMod;
   }
   return col;
 }
 void main(){
  vec3 color=hue;
  float d=length(wp-cameraPosition);
  vec3 faceN=normalize(cross(dFdx(wp),dFdy(wp)));
  vec3 norm=faceN;
  if(dot(vNormal,vNormal)>.01){
    vec3 vn=normalize(vNormal);
    norm=dot(vn,faceN)<0.?-vn:vn;
  }
  float above=wp.y-siteLevel;
  vec2 q=wp.xz+wp.y*vec2(.37,.67);
  vec3 light=normalize(vec3(siteBeam.x,1.,siteBeam.y));
  float direct=max(0.,dot(norm,light));
  #ifdef STONE
    `+ripple+`
  #endif
  #ifdef EARTH
   // At kilometre ranges the 20 cm gap between DEM lake flats and
   // water is below depth-buffer precision. Omit only submerged fragments.
   #ifdef RIDGE
     if(above<-.02 && wp.z>=200. && wp.z<=6400. && wp.x>=-3850. && wp.x<=3800.
        && !(wp.x< -2900. && wp.z>3900.))discard;
   #endif
   #ifdef FJORD
     if(above<-.02 && d>220.)discard;
   #endif
   vec3 terrainNormal=dot(vNormal,vNormal)>.01?normalize(vNormal):faceN;
   norm=normalize(mix(faceN,terrainNormal,.63+.34*smoothstep(11.,125.,d)));
   direct=max(0.,dot(norm,light));
   float up=clamp(norm.y,0.,1.);
   float speck=fnoise(q*.69);
   float fertile=smoothstep(.004,.044,hue.g-hue.r);
   vec3 axis=norm*norm;axis*=axis;axis/=max(.0001,dot(axis,vec3(1.)));
   float mottling=stoneNoise(wp*.289,axis);
   vec3 pt=wp+vec3(.48,.23,-.34)*(mottling-.5);
   vec3 rock=atlas(pt.xz*.246,vec2(.5,.5))*axis.y+atlas(pt.zy*.246,vec2(.5,.5))*axis.x+atlas(pt.xy*.246,vec2(.5,.5))*axis.z;
   vec3 plants=atlas(wp.xz*.216+.25*mottling,vec2(.5,0.));
   vec4 m=texture2D(mineral,wp.xz*.761)*axis.y+texture2D(mineral,wp.xy*.761)*axis.z+texture2D(mineral,wp.zy*.761)*axis.x;
   float detail=(1.-smoothstep(54.,147.,d));
   vec3 turf=hue*(vec3(.42)+plants*1.29);
   float soil=smoothstep(.58,.78,.41*speck+.34*mottling+.25*m.a);
   turf=mix(turf,vec3(.313,.243,.154)*(.62+.65*rock+.48*m.b),soil*.81);
   turf=mix(turf,turf*vec3(1.49,1.02,.71),autumn*.7);
   turf*=.63+.39*speck+.27*mottling;
   vec3 bank=mix(hue,vec3(.394,.372,.34),.31)*(.39+1.44*rock)*(.77+.4*m.b);
   color=mix(bank,turf,fertile*smoothstep(.31,.77,up+.27*(speck-.5)+.24*(m.a-.5)));
   #ifdef SKYRIDE
     float clump=fnoise(wp.xz*.026+.017*wp.y);
     float fern=smoothstep(.27,.67,clump+.41*(speck-.5));
     vec3 soilBed=mix(vec3(.182,.132,.093),vec3(.151,.213,.081),fern)*(.47+.48*plants+.49*speck+.39*m.b);
     vec3 greenwood=mix(vec3(.029,.094,.079),vec3(.133,.232,.138),clump);
     greenwood*=.47+.64*speck+.36*N(wp.xz*.23+.017*wp.y)+.21*mottling;
     color=mix(color*.77,soilBed,.64);
     color=mix(color,greenwood,smoothstep(66.,295.,d));
   #endif
   #ifdef QUARRY
     float litterMask=smoothstep(.34,.76,mottling*.44+speck*.19+fnoise(q*.23)*.37);
     vec3 litter=vec3(.32,.238,.156)*(.48+.84*rock.g+.44*m.b);
     color=mix(color*vec3(.76,.82,.88),litter,litterMask*fertile*.75);
   #endif
   #ifdef WHARF
    vec2 blocks=wp.xz*vec2(.843,1.72);
    blocks.x+=.5*mod(floor(blocks.y),2.);
    vec3 brick=mix(vec3(.384,.304,.241),vec3(.687,.607,.51),N(floor(blocks)));
    float joint=max(seams(blocks.x,.007),seams(blocks.y,.012));
    float wharfMask=smoothstep(.44,.79,up)*smoothstep(1.,2.3,above);
    vec3 wc=brick*(.88+.23*m.b)*(1.-joint*.39);
    if(rain>.01){
      float puddle=smoothstep(.42,.68,fnoise(wp.xz*.28)+joint*.22)*rain;
      float gx=abs(fract(wp.x/16.+.5)-.5)*16.;
      float gz=abs(fract(wp.z/16.+.5)-.5)*16.;
      wc=wetPave(wc,wp,norm,d,puddle,gx,gz);
    }
    color=mix(bank,wc,wharfMask);
   #endif
   #ifdef BEACH
    float dune=fnoise(wp.xz*.141);
    vec2 strand=wp.xz*.182+vec2(.091,-.036)*dune;
    vec3 pebble=texture2D(rangeAtlas,vec2(.506,.006)+.488*abs(fract(strand*.5)*2.-1.)).rgb;
    float swash=above+.33*(dune-.5)+.14*(speck-.5)+.046*(m.a-.5);
    float wet=1.-smoothstep(.13,.88,swash);
    float wrack=1.-smoothstep(.012,.164,abs(swash-.73));
    float grit=N(wp.xz*82.);
    vec3 sand=mix(vec3(.658,.534,.411),vec3(.935,.819,.646),dune);
    sand*=.47+.78*pebble+.136*grit+.20*speck;
    sand*=1.-.28*wrack;
    sand*=texture2D(shorePrints,clamp(wp.xz*vec2(1./52.,-1./184.),.001,.999)).r;
    sand*=1.-.34*wrack*smoothstep(.37,.72,m.a+.31*(speck-.5));
    sand+=vec3(.17,.16,.137)*smoothstep(.77,.94,grit)*detail;
    vec3 perturbed=normalize(norm+vec3(m.r-.5,0.,m.g-.5)*.22);
    float fresnel=pow(1.-clamp(dot(perturbed,normalize(cameraPosition-wp)),0.,1.),3.);
    sand=mix(sand,sand*vec3(.615,.665,.712)+vec3(.126,.172,.213)*fresnel,wet);
    color=mix(sand,turf,fertile*.9);
    color=mix(color,bank,smoothstep(.17,.25,1.-up)*.86);
   #endif
   #ifdef GORGE
    float layer=stoneNoise(pt*vec3(.214,.83,.273)+.18*speck,axis);
    float fissure=1.-smoothstep(.006,.046,abs(layer+.072*(m.b-.5)-.47));
    vec3 cliff=mix(vec3(.167,.185,.18),vec3(.464,.424,.363),.24*layer+.29*mottling+.47*rock.g);
    cliff*=(.67+.62*m.b)*(1.-.27*fissure*detail);
    float moss=smoothstep(.43,.71,.22*up+.31*m.a+.38*speck+.23*mottling)*smoothstep(2.,9.,above);
    cliff=mix(cliff,vec3(.132,.188,.071)+plants*vec3(.28,.29,.15),moss);
    color=mix(cliff,mix(color,turf,moss),smoothstep(.35,.83,up+.19*moss));
   #endif
   #ifdef GOLDEN
    float terrace=length((wp.xz-vec2(-63.,-52.))*vec2(.156,.192));
    float gravelMask=1.-smoothstep(.84,1.17,terrace+.12*(speck-.5));
    float beach=(1.-smoothstep(5.8,8.83,above+1.94*(mottling-.5)+.56*(speck-.5)))*(1.-smoothstep(4.7,6.9,above)*(1.-smoothstep(111.,144.,wp.x)));
    vec2 shingleUV=wp.xz*.36+vec2(.034,-.045)*mottling;
    vec3 shingle=texture2D(rangeAtlas,vec2(.006,.006)+.488*abs(fract(shingleUV*.5)*2.-1.)).rgb;
    float sandG=dot(shingle,vec3(.33,.55,.12));
    vec3 pebbles=mix(vec3(.27,.252,.231),vec3(.791,.767,.679),smoothstep(.072,.719,sandG));
    pebbles*=.38+.71*rock+.55*m.b+.18*speck;
    pebbles*=mix(vec3(.62,.668,.72),vec3(1.),smoothstep(.04,.78,above+.69*(speck-.5)));
    float worn=texture2D(trailPrint,(wp.xz+vec2(88.,82.))/vec2(256.,176.)).r;
    worn=smoothstep(.15,.82,worn+.46*(speck-.5)+.22*(mottling-.5)+.29*(sandG-.38));
    pebbles*=mix(vec3(.78,.67,.59),vec3(.79,.81,.841),beach);
    vec3 earth=mix(pebbles,pebbles*vec3(.95,.89,.79),worn);
    color=mix(color*vec3(.887,.898,.891),earth,max(worn,max(gravelMask,beach)));
    float padShade=1.-smoothstep(.87,1.37,length((wp.xz-vec2(-64.97,-53.4))/vec2(1.63,1.83)));
    color*=1.-padShade*.36;
   #endif
   #ifdef HEADLAND
    float seam=stoneNoise(pt*vec3(.48,.83,.15)+.16*speck,axis)+.026*(m.a-.5);
    float quartz=1.-smoothstep(.004,.029,abs(seam-.46));
    float fracture=1.-smoothstep(.004,.021,abs(seam-.59));
    color=mix(color,color*(.79+.31*m.b+.13*mottling-.31*fracture)+vec3(.146,.14,.121)*quartz,(1.-fertile)*detail);
   #endif
   #ifdef GLACIAL
    float shore=smoothstep(.55,3.52,above+1.74*(speck-.5)+1.16*(mottling-.5));
    vec3 shingle=mix(vec3(.433,.443,.425),vec3(.698,.635,.521),mottling);
    color=mix(shingle*(.31+.86*rock+.48*m.b+.102*m.a),color,shore);
    #ifdef PHOTO_PEAKS
      color=mix(color,mix(escarpment(wp,norm),hue*(.66+.56*rock.g),.66),smoothstep(105.,220.,d)*smoothstep(.37,4.6,above));
    #else
      color=mix(color,escarpment(wp,norm),smoothstep(105.,205.,d)*smoothstep(.37,4.6,above));
    #endif
   #endif
   #ifdef OUTER_RELIEF
    color=mix(color,mix(escarpment(wp,norm),color,.42),smoothstep(145.,260.,d)*smoothstep(2.,18.,above));
   #endif
   #if defined(RIDGE)||defined(MORAINE)||defined(FJORD)
     // Break up broad DEM faces with directional gullies and exposed strata.
     float gully=fnoise(vec2(wp.x+.43*wp.z,wp.y*.56)*.021+2.8*speck);
     float layer=stoneNoise(wp*vec3(.026,.104,.019)+gully,axis);
     float alpine=smoothstep(120.,390.,d);
     #ifdef FJORD
       color=mix(color,escarpment(wp,norm),alpine*.78);
     #else
       color=mix(color,escarpment(wp,norm),alpine*.52);
     #endif
     color*=mix(1.,.54+.57*gully+.32*layer,alpine);
     #ifdef MORAINE
       // Snow and blue ice follow the surveyed valley surface. A ragged
       // margin and cross-flow crevasses replace the isolated ice blocks.
       float drift=wp.x+74.-.24*(wp.z-460.)+22.*sin(wp.z*.018);
       float creases=fnoise(vec2(wp.x*.045,wp.z*.118)+vec2(gully,layer)*.84);
       float widthIce=35.+.127*(wp.z-460.)+61.*(gully-.5)+32.*(creases-.5);
       float tongue=smoothstep(454.,491.,wp.z+26.*(layer-.5))*
                    (1.-smoothstep(widthIce-21.,widthIce+9.,abs(drift)));
       float crack=abs(creases+.25*layer-.48);
       float brokenIce=smoothstep(.0,.19+fwidth(crack),crack);
       vec3 blueIce=mix(vec3(.18,.36,.48),vec3(.82,.91,.97),.32*brokenIce+.42*layer+.26*gully);
       color=mix(color,blueIce*(.64+.38*direct),tongue*smoothstep(1.,6.,above));
     #endif
   #endif
   #ifdef PORTEAU
     // A coarse strip of gravel between the woods and the Sound.
     float grit=stoneNoise(wp*vec3(2.29,1.41,2.58),axis);
     vec3 shingle=mix(vec3(.36,.346,.314),vec3(.546,.498,.409),speck);
     shingle*=.34+.74*grit+.25*rock+.34*m.b;
     vec3 wrack=vec3(.171,.153,.077)*(.76+.59*grit);
     float weed=(1.-smoothstep(.22,.84,abs(above-.58+.465*(mottling-.47))))*smoothstep(.34,.63,m.a);
     shingle=mix(shingle,wrack,weed);
     shingle*=.56+.47*smoothstep(.74,2.31,above+.62*speck);
     color=mix(color,shingle,(1.-smoothstep(3.4,5.98,above+1.55*(mottling-.43)))*detail);
   #endif
   #if !defined(BEACH)
    color*=mix(vec3(.49,.571,.584),vec3(1.),smoothstep(.03,.95,above+speck*.29));
   #endif
   color*=mix(1.,.778+.248*direct+.123*m.b,detail);
   color=mix(color,vec3(.915,.946,.962)*(.78+.28*speck),ice*smoothstep(.39,.87,up)*.94);
  #endif
  #ifdef PATH
    vec4 m=texture2D(mineral,wp.xz*.782);
    float speck=fnoise(wp.xz*.92);
    float track=N(vec2(coord.x*2.42,coord.y*.34)+speck*.37);
    float verge=abs(coord.x)+.41*(m.a-.5)+.38*(speck-.5)+.29*(track-.5);
    float wear=smoothstep(.36,.93,verge);
    float closeUp=1.-smoothstep(9.,33.,d);
    float gravel=N(wp.xz*43.7);
    #if defined(BEACH) || defined(PAVED)
      color=(.52+.483*m.b+.18*speck+.254*gravel)*vec3(.524,.511,.489);
      color*=1.-.19*seams(coord.y*.35,.002)-.09*wear;
      color=mix(color,hue*vec3(.76,.71,.6),smoothstep(.82,1.22,verge)*m.a);
    #else
      vec3 dry=atlas(wp.xz*.251+.12*speck,vec2(.5,.5));
      vec3 loam=mix(vec3(.353,.269,.17),vec3(.234,.264,.136),smoothstep(.36,.69,speck+.28*(m.a-.5)));
      float muddy=smoothstep(.47,.78,.39*track+.39*speck+.22*m.a);
      color=mix(hue*vec3(.941,.909,.861),loam,wear*.86);
      color*=.245+.621*dry+.417*m.b+.182*speck+.25*gravel+.151*track-.21*muddy;
      // A scattering of angular gravel and tiny shadows along the trail margins.
      vec2 cell=wp.xz*9.87;
      vec2 key=floor(cell)+.5;
      float a=textureLod(grain,key/256.,0.).r;
      float b=textureLod(grain,(key+vec2(23.,47.))/256.,0.).r;
      vec2 delta=fract(cell)-.5-.49*(vec2(a,b)-.5);
      vec2 pebble=mat2(a,.67,-.67,a)*delta;
      pebble.y*=1.18+.77*b;
      float radius=.086+.113*a;
      float soften=.024+min(.142,length(fwidth(cell))*.46);
      float stoneMask=1.-smoothstep(radius-soften,radius+soften,length(pebble));
      float shadow=1.-smoothstep(.04,.13+radius,length(pebble+vec2(.037,-.063)));
      float presence=closeUp*smoothstep(.44,.79,b+.28*wear+.21*(track-.5));
      vec3 chip=mix(vec3(.286,.257,.217),vec3(.727,.678,.578),a)*(.76+.36*m.b+.37*pebble.y);
      color=mix(color*(1.-shadow*.44*presence),chip,stoneMask*presence);
      color*=.87+.13*direct;
    #endif
    if(rain>.01){
      #if defined(BEACH) || defined(PAVED)
        float puddle=smoothstep(.44,.70,fnoise(wp.xz*.29))*rain;
      #else
        float puddle=smoothstep(.44,.72,fnoise(wp.xz*.31)-wear*.08)*rain;
      #endif
      float gz=abs(fract(coord.y/18.+.5)-.5)*18.;
      color=wetPave(color,wp,norm,d,puddle,abs(coord.x)*1.4,gz);
    }
    color*=1.-.16*haze;
    color=mix(color,vec3(.881,.902,.925),ice*(.56+.33*wear));
  #endif
  #ifdef UPLAND
    vec2 xy=wp.xz*.13+wp.y*.036;
    float leafy=fnoise(xy*1.37);
    float mixed=fnoise(vec2(wp.x*.094+wp.z*.132,wp.y*.078));
    vec3 land=mix(vec3(.078,.188,.138),vec3(.283,.348,.182),smoothstep(.21,.81,.63*leafy+.37*mixed));
    color=land*(.49+.51*direct+.33*leafy);
    vec2 crown=vec2((wp.x*.76+wp.z*.68)*.78,wp.y*.26);
    float needle=N(crown+.91*leafy);
    color*=.67+.28*N(xy*3.73)+.33*needle;
    // Keep the LiDAR relief, colour forest and residential clearings from
    // the September Sentinel-2 tile in world space, including in reflections.
    vec2 bankUV=vec2(.5)+(vec2(wp.x,1350.-wp.z)+vec2(mixed-.5,leafy-.5)*12.)/17840.;
    vec2 margin=min(bankUV,1.-bankUV);
    float mapWeight=smoothstep(.001,.05,min(margin.x,margin.y));
    vec3 tc=texture2D(highlands,bankUV,-.31).rgb;
    vec3 bankRGB=mapWeight>0.?max(tc,vec3(.001)):vec3(.001);
    float lum=dot(bankRGB,vec3(.24,.64,.12));
    float landMask=smoothstep(.012,.076,lum)*(1.-smoothstep(.035,.12,bankRGB.b-bankRGB.r));
    vec3 shadeTree=vec3(.018,.045,.041)+pow(mix(bankRGB,vec3(lum),.16),vec3(.86))*vec3(.84,.93,.84);
    shadeTree*=.52+.27*leafy+.28*direct+.24*needle+.18*N(crown*2.15);
    color=mix(color,shadeTree, .84*mapWeight*landMask*smoothstep(8.,45.,above));
    // Resolve tree clusters before the fine needles fall below one
    // pixel. Broad valleys read cooler than the sun-facing shoulders.
    vec2 ridge=vec2(.89*wp.x-.46*wp.z,wp.y+.14*wp.z);
    float canopy=fnoise(ridge*vec2(.082,.039)+.72*mixed);
    float ravine=fnoise(wp.xz*.0043+wp.y*.008);
    float clusters=smoothstep(.28,.69,.55*canopy+.45*ravine);
    float sidelight=smoothstep(-.15,.65,dot(norm,normalize(vec3(-.71,.13,-.54))));
    color*=.46+.51*clusters+.26*sidelight;
    color+=vec3(.005,.013,.024)*(1.-sidelight);
    float air=1.-exp(-max(0.,d-1180.)*.00011);
    color=mix(color,vec3(.124,.216,.345),.81*air);
    color*=vec3(.92,.83,.957);
    float patches=fnoise(wp.xz*.019+wp.y*.051);
    color*=.79+.36*patches;
    color=mix(color,vec3(.69,.762,.773)*(.7+.27*direct+.2*needle),ice*smoothstep(.27,.68,leafy));
    color=mix(color,vec3(.224,.254,.231),1.-smoothstep(-.22,3.2,above));
  #endif
  #if defined(STEVESTON) && defined(PLANKS)
    // Plank coordinates run across each board. Filter seams and nail heads
    // with the pixel footprint, especially at grazing angles along the dock.
    vec2 uvD=coord*vec2(3.65,.25);
    float boardSeed=floor(wp.z*4.)*.53;
    float warpD=fnoise(vec2(wp.x*.6,boardSeed));
    vec2 fibresD=vec2(wp.x,wp.z+warpD*.016);
    float cutD=fnoise(fibresD*vec2(2.1,98.));
    float broadD=fnoise(fibresD*vec2(.59,22.));
    color=hue*(.61+.53*cutD+.37*broadD);
    color=mix(color,vec3(.52,.5,.45),smoothstep(.45,.81,fnoise(wp.xz*.77))*.62);
    vec2 borderD=min(coord,1.-coord)*vec2(3.65,.25);
    float gapD=min(borderD.x,borderD.y);
    float pxD=length(fwidth(wp.xz));
    color*=.34+.66*smoothstep(.002,.008+pxD*.12,gapD+pxD*.09);
    float screwD=length(borderD-vec2(.065,.049));
    color*=.31+.69*smoothstep(.007,.013+pxD*.19,screwD+pxD*.16);
    color*=.81+.19*smoothstep(.0,.028,borderD.x);
    color*=1.-.18*smoothstep(.54,.79,fnoise(wp.xz*1.5));
  #elif defined(JOFFRE) && defined(PLANKS)
    // Weathered cedar. The shader follows the board rather than world Z.
    vec2 uvC=coord*vec2(1.78,.306);
    float index=floor(dot(wp.xz-vec2(2.5,-141.5),vec2(-.285952,.958244))/.32);
    float phaseC=N(vec2(index,.7));
    float knotC=step(.414,fract(phaseC*21.78))+length((uvC-vec2(1.41*phaseC+.17,.065+.176*fract(phaseC*14.)))*vec2(.44,1.));
    vec2 warped=vec2(uvC.x,uvC.y+phaseC*6.+.013*fnoise(uvC*4.)+.044*(1.-smoothstep(.0,.12,knotC)));
    float sharp=1.-smoothstep(.006,.041,length(fwidth(uvC)));
    float fibres=mix(.53,N(warped*vec2(3.1,244.)),sharp);
    float whorl=fnoise(warped*vec2(1.63,31.));
    vec2 edge=min(uvC,vec2(1.78,.306)-uvC);
    float screw=length(edge-vec2(.221,.071));
    float edgeAA=length(fwidth(uvC));
    float nail=1.-smoothstep(.004,.011+edgeAA*.39,screw+edgeAA*.15);
    float endgrain=smoothstep(.0,.12,edge.x);
    float crack=1.-smoothstep(.003,.017+edgeAA,abs(whorl-.41));
    vec3 cedar=mix(hue,vec3(.544,.495,.441),.49+.22*phaseC);
    color=cedar*(.51+.31*whorl+.43*fibres+.154*phaseC-.18*crack*sharp*(1.-endgrain));
    color*=.77+.23*endgrain;
    color*=.71+.29*smoothstep(.001,.007+edgeAA*.82,edge.y+.31*edgeAA);
    color*=1.-.334*(1.-smoothstep(.009,.051,knotC));
    color=mix(color,vec3(.152,.142,.121),nail);
    color*=1.-rain*.29;
    color=mix(color,vec3(.795,.869,.904),ice*.63);
  #elif defined(PLANKS)
    // Remove the existing end-to-end colour gradient to get one seed per board.
    float key=fract(hue.r/(1.-.08*coord.y)*107.7);
    vec2 wood=coord+vec2(67.,34.)*key;
    vec2 offset=(coord-vec2(key,.19+.62*fract(key*7.71)))*vec2(4.5,1.);
    float ring=length(offset);
    float knot=1.-smoothstep(.017,.14,ring);
    float curl=.046*N(wood*vec2(3.,5.))+.077*knot;
    float fibres=N((wood+vec2(0.,curl))*vec2(4.,73.));
    float coarse=N((wood+vec2(0.,curl))*vec2(1.64,19.));
    float age=smoothstep(.41,.78,N(wp.xz*.81)+.29*(coarse-.5));
    float bolt=1.-smoothstep(.008,.018+fwidth(coord.x),length(vec2((abs(coord.x-.5)-.41)*2.,(coord.y-.5)*.42)));
    color=mix(color,vec3(.514,.455,.394),age*.52);
    color*=.688+.413*fibres+.247*coarse-.36*bolt-.26*seams(coord.y,.014);
    color*=1.-.32*knot-.16*smoothstep(.37,.5,abs(coord.x-.5))*age;
    color*=.784+.23*direct;
    color=mix(color,vec3(.75,.812,.837),ice*.58);
  #endif
  #ifdef MASONRY
    vec2 wallUV=vec2(wp.x+wp.z,wp.y);
    float frequency=1.-smoothstep(18.,73.,d);
    vec2 brick=wallUV/vec2(.219,.078);
    brick.x+=mod(floor(brick.y),2.)*.5;
    vec2 rib=min(fract(brick),1.-fract(brick))*vec2(.219,.078);
    float joint=1.-smoothstep(.002,.008,min(rib.x,rib.y));
    color*=.785+.128*direct+.215*N(floor(brick))+.111*N(wallUV*78.);
    color=mix(color,vec3(.645,.587,.529)*(.78+.19*direct),frequency*.72*joint);
    color*=.9+.2*fnoise(wallUV*.837);
  #endif
  #ifdef FOOTWAY
    float crack=fnoise(wp.xz*2.43);
    float dust=.771+.168*crack+.161*N(wp.xz*132.)+.103*N(wp.xz*28.);
    color*=dust*(.887+.12*direct);
    color*=.817+.321*min(1.,1.2*N(wp.xz*.25));
    if(hue.r>.45&&hue.r<.93&&norm.y>.7){
      vec2 p=fract(wp.xz/1.432);
      vec2 edge=min(p,1.-p);
      float seam=1.-smoothstep(.001,.006+min(.01,d*.00018),min(edge.x,edge.y));
      color*=1.-.37*seam*(1.-smoothstep(13.,49.,d));
    }
    color=mix(color,vec3(.94,.94,.91),.51*ice);
    color=mix(color,color*.734+vec3(.067,.105,.115)*pow(1.-abs(dot(norm,normalize(cameraPosition-wp))),3.),rain);
  #endif
  #ifdef BARK
    vec2 ax=abs(norm.xz);ax/=max(.01,ax.x+ax.y);
    vec2 uv=vec2(dot(ax,wp.zx)+wp.y*.58,wp.y*.61+dot(wp.xz,vec2(.223,.197)));
    vec3 bark=atlas(uv*vec2(.35,.66),vec2(0.));
    color*=(.61+1.15*bark)*(.785+.272*direct);
  #endif
  #if defined(PLACE) || defined(OBJECT)
    color*=.791+.232*direct+.088*norm.y;
    float glass=step(hue.r*1.106,hue.b)*step(.178,hue.b);
    vec2 face=vec2(wp.x+wp.z,wp.y);
    if(glass>.5){
      float gleam=pow(1.-abs(clamp(dot(norm,normalize(cameraPosition-wp)),-1.,1.)),2.);
      color=mix(color,vec3(.524,.786,.891),.091+.294*gleam);
      color*=.84+.225*N(floor(face/vec2(2.8,3.7)));
    }
    #ifdef PLACE
      if(d<126.){
        color*=.864+.178*N(face*.519)+.097*N(q*5.51);
        if(hue.r>hue.g*1.17&&hue.b<.42)color*=.79+atlas(vec2(.091*(wp.x+wp.z),wp.y*.46),vec2(0.,0.)).r*.71;
      }
    #endif
    vec3 V=normalize(cameraPosition-wp);
    vec3 H=normalize(light+V);
    float nh=max(0.,dot(norm,H));
    float fres=pow(1.-clamp(abs(dot(norm,V)),0.,1.),3.);
    color+=vec3(1.,.95,.86)*pow(nh,glass>.5?96.:28.)*(glass>.5?.32:.085)*direct*(1.-.75*haze)*(1.-night)
          +vec3(.45,.64,.78)*fres*(glass>.5?.13:.038)*(1.-night);
  #endif
    #if defined(PATH) || defined(EARTH) || defined(STONE) || defined(GRAVEL)
  {
    float closeK=1.-smoothstep(10.,48.,d);
    vec2 grainUV=wp.xz+wp.y*vec2(.61,.37);
    float coarseK=fnoise(grainUV*.83);
    float grainK=(N(grainUV*138.)-.5)*.63+(N(grainUV*48.)-.5)*.37;
    float slopeK=smoothstep(.36,.99,norm.y);
    #ifdef PATH
      float bed=fnoise(vec2(coord.x*2.42,coord.y*.61)+coarseK);
      float wash=smoothstep(.39,.72,bed+.15*grainK);
      float fringe=smoothstep(.52,1.,abs(coord.x)+.36*(coarseK-.49));
      #if defined(BEACH)||defined(PAVED)
        color*=vec3(.79,.84,.88)*(1.+.51*grainK);
        color+=vec3(.064,.091,.109)*pow(1.-clamp(dot(normalize(cameraPosition-wp),norm),0.,1.),3.)*wash;
      #else
        vec3 colW=mix(vec3(.69,.61,.495),vec3(.39,.36,.29),wash);
        #if defined(SUMMIT)
          colW=mix(vec3(.45,.436,.428),vec3(.62,.573,.51),wash);
          color=mix(color,colW*(.69+.5*coarseK+.25*grainK),.65);
        #else
          color=mix(color*vec3(.87,.915,.965),colW*.6,fringe*.39);
        #endif
        color*=1.+.41*grainK*closeK-.115*fringe;
      #endif
      color=mix(color,color*vec3(.53,.61,.66)+.058*vec3(.67,.88,1.)*slopeK,rain*wash*.9);
      color=mix(color,vec3(.78,.84,.88)*(.86+.18*grainK+.12*coarseK),ice*(.44+.46*fringe));
    #endif
    #ifdef EARTH
      #ifdef BEACH
        float wav=fnoise(wp.xz*2.39+3.2*coarseK)-.5;
        float wetK=1.-smoothstep(.02,1.48,above+.26*coarseK);
        color*=mix(vec3(1.),vec3(.685,.725,.75),wetK);
        color*=.91+.11*wav*closeK+.26*grainK;
      #endif
      #if defined(HEADLAND)||defined(GLACIAL)||defined(GORGE)
        vec3 seedPt=wp*vec3(.82,.72,.62);
        float ridgeK=stoneNoise(seedPt,abs(norm)*abs(norm));
        float quartz=smoothstep(.63,.74,ridgeK+.085*grainK);
        float fault=abs(fract(wp.y*1.52+.18*wp.x-.214*wp.z+.38*ridgeK+.28*coarseK)-.5);
        color*=1.+closeK*(grainK*.24+.14*quartz-.20*(1.-smoothstep(.0,.045+fwidth(fault),fault)));
        #ifdef GLACIAL
          color=mix(color,vec3(.36,.417,.445)*(.85+.4*ridgeK),smoothstep(70.,320.,d)*.23*(1.-ice));
        #endif
      #endif
      #ifdef SUMMIT
        color*=mix(vec3(.86,.91,.98),vec3(1.04,1.01,.958),coarseK);
      #endif
    #endif
    #ifdef GRAVEL
      color*=(.62+.41*direct+.18*norm.y+.28*grainK);
      color=mix(color,vec3(.85,.886,.907),ice*.8*slopeK);
    #endif
  }
  #endif
  #if (defined(PLANKS)&&!defined(STEVESTON)&&!defined(JOFFRE))||defined(BARK)||defined(CEDAR)
  {
    vec2 uvW=vec2(wp.x+wp.z,.74*wp.y+.13*wp.x);
    #ifdef PLANKS
     uvW=vec2(coord.x*4.,coord.y*.43+floor(wp.z*.11)*2.);
     float inset=abs(fract(coord.y*2.)-.5);
     color*=1.-.31*(1.-smoothstep(.002,.008+fwidth(inset),inset))*(1.-smoothstep(7.,20.,d));
    #endif
    #if defined(CEDAR) && defined(MORAINE)
      // Separate timber planks, oriented along their long axis.
      if(wp.x> -45.28 && wp.x< -40.94 && wp.z>203.72 && wp.z<207.86){
        float piece=floor((wp.z-203.91)/.18);
        uvW=vec2(wp.x+piece*13.7,wp.z+piece*.761);
        color=mix(color,vec3(.433,.376,.321),.32);
      }else uvW=vec2(wp.y*.72,dot(wp.xz,vec2(-.675,-.738)));
    #endif
    float knotW=N(uvW*vec2(.9,8.));
    float fineW=N(vec2(uvW.x*4.,uvW.y*172.+knotW*5.));
    float ringW=sin(uvW.y*162.+knotW*4.+.8*N(uvW*12.))*.5+.5;
    color*=mix(vec3(1.),vec3(.97,.949,.923)*(.76+.286*fineW+.156*ringW),1.-smoothstep(12.,43.,d));
    color*=1.-.22*rain;
    #ifdef CEDAR
      color*=.78+.31*direct+.08*norm.y;
    #endif
  }
  #endif
  #ifdef BOTANIC
  {
    float lightLeaf=.62+.32*abs(dot(norm,light))+.27*N(wp.xz*3.);
    color*=lightLeaf;
    color=mix(color,color*vec3(1.54,.91,.62),autumn*.63);
    color=mix(color,vec3(.734,.799,.814),ice*.82);
  }
  #endif
  #if defined(PLACE)||defined(OBJECT)||defined(HARDWARE)
  {
   vec3 Vd=normalize(cameraPosition-wp);
   float gloss=pow(max(0.,dot(normalize(light+Vd),norm)),58.);
   float edgeG=pow(1.-clamp(dot(Vd,norm),0.,1.),3.);
   vec2 coordG=vec2(wp.x+.72*wp.z,wp.y+.14*wp.z);
   float mottled=fnoise(coordG*vec2(3.8,.71));
   #ifdef HARDWARE
    color*=.56+.42*direct+.14*norm.y;
    color+=vec3(.98,.903,.79)*gloss*.62+vec3(.14,.218,.273)*edgeG;
   #else
    float sheen=step(hue.r+.018,hue.b)+.16;
    color+=sheen*(vec3(.18,.213,.23)*edgeG+vec3(.85,.804,.72)*gloss)*.38;
    color*=1.+(.18*(mottled-.48)+.106*(N(coordG*86.)-.5))*(1.-smoothstep(15.,82.,d));
    #ifdef STEVESTON
      vec2 siding=vec2(wp.x+wp.z,wp.y+wp.z*abs(norm.y));
      float worn=fnoise(siding*vec2(8.,1.2));
      color*=.85+.19*worn+.13*N(siding*57.);
      color=mix(color,vec3(.21,.135,.072),.37*smoothstep(.64,.78,worn)*(1.-smoothstep(.0,1.7,above)));
      if(hue.r<.18 && hue.b>.174 && hue.b<.279 && abs(norm.y)<.13 && wp.y>2.32){
        vec3 ray=reflect(-Vd,norm);
        float skyline=smoothstep(-.13,.05,ray.y+.062*fnoise(ray.xz*22.));
        vec3 reflected=mix(vec3(.09,.16,.16),vec3(.5,.68,.78),skyline);
        color=mix(color,reflected,.26+.43*edgeG);
        color+=vec3(.21,.19,.14)*smoothstep(.59,.82,fnoise(ray.xz*13.))*skyline;
      }
    #endif
    #ifdef BOXCARS
      float rust=smoothstep(.59,.725,.70*mottled+.30*N(coordG*vec2(15.,3.4)));
      color=mix(color,vec3(.365,.19,.095)*(.65+.54*mottled),rust*.83);
      color*=.91+.079*sin(63.*wp.y+.27*wp.x);
    #endif
    #ifdef BASALT
      if(wp.z>16.&&wp.y<siteLevel+99.){
        float grainR=N(coordG*3.9);
        float striation=fnoise(vec2(wp.x+wp.z,.073*wp.y)*1.93);
        float joint=abs(fract(wp.y*.22+striation*.28+.14*mottled+.016*wp.x)-.5);
        float mossR=smoothstep(.52,.765,.45*striation+.34*grainR+.21*mottled);
        vec3 stoneR=vec3(.27,.303,.321)*(.48+.58*striation+.52*grainR);
        stoneR=mix(stoneR,vec3(.24,.318,.132)*(.54+.79*mottled),mossR);
        color=mix(color,stoneR*(.65+.48*direct),.61);
        color*=1.-.32*(1.-smoothstep(.003,.054+fwidth(joint),joint));
      }
    #endif
   #endif
  }
  #endif


 #ifdef STEVESTON
  // Diffuse fill under the shaded stern canopies.
  vec2 dWharf=wp.xz-vec2(46.24,26.06);
  vec2 localWharf=vec2(18.,17.)+mat2(.978239,-.207482,.207482,.978239)*dWharf;
  float bounce=localWharf.x>12.8&&localWharf.x<14.5&&localWharf.y>38.&&localWharf.y<58.&&wp.y>2.1&&wp.y<3.61?.53:0.;
 #else
  float bounce=0.;
 #endif
 if(d<175.)color=mix(siteShade(wp,d,color),color,max(bounce,smoothstep(83.,175.,d)));
  #ifdef BEACH
   vec3 albedo=color;
  #endif
  color=grade(color,d,wp.y);
  #ifdef PIER
    // Light from the nearest pair of lanterns, every 16 m. Their
    // positions change on the wider landing at the end of the pier.
    if(night>.01 && abs(wp.x)<9. && wp.z<90.){
      vec3 toLamp=pierLampVector(wp);
      float cone=max(.0,normalize(toLamp).y);
      float lobe=pow(cone,3.)/(1.+.018*dot(toLamp,toLamp));
      float diffuse=.25+.75*abs(dot(normalize(toLamp),norm));
      float localLamp=smoothstep(.06,.62,night);
      vec3 reflected=vec3(.989,.563,.216)*(.066+.72*hue)*lobe*diffuse;
      #ifdef PLANKS
        float oil=.43+.57*N(wp.xz*vec2(2.,33.));
        reflected+=vec3(.239,.142,.068)*lobe*oil*(.31+.73*rain);
        color=mix(color,color*vec3(.75,.91,1.14),night);
      #endif
      color+=reflected*localLamp*exp(-haze*d*.005);
    }
  #endif
  #ifdef GOLDEN
    // The same warm source reaches the tent, the table and the gravel.
    vec3 lamp=campLight.xyz-wp;
    float lambert=.28+.72*max(.0,dot(normalize(lamp),norm));
    float pool=campLight.w*lambert/(.47+.63*dot(lamp,lamp));
    color+=pool*vec3(1.,.513,.159)*(.07+.81*hue+.28*color)*.88;
  #endif
  #if defined(PAVED)&&defined(EARTH)
    color=mix(color,color*vec3(.272,.336,.555),night*smoothstep(38.,113.,d));
  #endif
  #ifdef BEACH
   if(night>.0){
    float lampZ=mod(wp.z+129.,21.)-10.5;
    vec3 key=vec3(34.1-wp.x,5.-above,lampZ);
    float spill=exp(-.067*length(key))*(.24+.76*max(0.,dot(norm,normalize(key))));
    float monument=exp(-.168*length(wp.xz))*(.24+.76*max(0.,dot(norm,normalize(vec3(1.,.38,-.31)))));
    vec3 flashes=vec3(0.);
    for(int i=0;i<6;i++)flashes+=bayGlow[i].rgb;
    float rim=dot(norm,normalize(vec3(-.87,.59,.36)))*.5+.5;
    float shadeCast=siteAO(wp,d);
    vec3 tungsten=vec3(.884,.467,.203)*(spill*.58+monument*1.24);
    vec3 blue=vec3(.071,.142,.257)*(.64+.62*norm.y);
    // Local lights fall away with distance, leaving dark pockets behind
    // the driftwood. Their position is shared with the actor shader.
    for(int j=0;j<4;j++){
      vec3 toLamp=bayLamps[j]-wp;
      float wrap=.29+.71*max(0.,dot(norm,normalize(toLamp)));
      tungsten+=vec3(1.37,.713,.264)*wrap/(.66+.723*dot(toLamp,toLamp));
    }
    vec3 bursts=min(vec3(.242),flashes*.31)*(.24+.68*rim);
    vec3 glow=clamp(albedo,vec3(0.),vec3(.823))*(tungsten+blue+bursts)*shadeCast;
    #ifdef EARTH
      glow*=texture2D(shorePrints,clamp(wp.xz*vec2(1./52.,-1./184.),.001,.999)).r;
      float wetFlash=1.-smoothstep(.07,1.12,above+.21*speck);
      glow+=flashes*.48*wetFlash+vec3(.02,.043,.088)*wetFlash;
      // The wind leaves patchy ripples in fine sand. Break them up
      // around footprints, rough grit and grass along the promenade.
      float drift=fnoise(wp.xz*1.34);
      float ripple=sin(21.*wp.x+2.9*wp.z+13.*drift+3.*speck);
      float ridges=smoothstep(.32,.61,drift)*(1.-smoothstep(11.,29.,d));
      glow*=.76+.038*ridges*ripple+.26*fnoise(wp.xz*3.2)+.19*N(wp.xz*45.);
      glow*=.68+.31*siteAO(wp,d);
    #endif
    color=mix(color,color*.225+glow+vec3(.008,.015,.034),night*(1.-smoothstep(95.,244.,d)));
   }
  #endif
  #if defined(PLACE) && !defined(BEACH) && !defined(PAVED) && !defined(WHARF)
    if(hue.b>hue.r&&d>75.&&wp.y>7.&&abs(norm.y)<.26){
      vec2 cells=vec2(wp.x+wp.z,wp.y)/(d>950.?9.2:3.2);
      float win=fract(sin(dot(floor(cells),vec2(1.48,32.16)))*1417.34);
      float on=step(.61,win)*step(.44,fract(cells.y))*step(.29,fract(cells.x));
      color+=night*on*.82*mix(vec3(1.,.69,.31),vec3(.81,.94,1.),step(.84,win));
    }
  #endif
  #ifdef POT
   if(trapP.y<.012){
     float ao=1.-.66*(1.-smoothstep(.065,.173,length(trapP.xz-crabCentre.xz)));
     for(int i=0;i<8;i++)ao*=1.-.69*exp(-66.*length(trapP-contacts[i]));
     color*=ao;
   }
  #endif
  gl_FragColor=vec4(color,1.);
 }`;
 return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:U,defines,side:T.DoubleSide});
}

// Clustered scree, cliff outcrops and tide-worn blocks. Their form and
// distribution are scenic, but each group is anchored to this site's heights.
function siteRocks({stone,d,ground,pos,roadDistance,width,waterY,L,glacier,has,one}){
 const prev=seed;
 seed=400137+d.id.charCodeAt(1)*631;
 const beach=has('bay'),market=has('market'),lynn=has('lynn'),light=has('light');
 const graniteColors=glacier?[0x828484,0x7b7977,0x9f9488,0x6c6e70,0x808386,0x767777]:
  lynn?[0x474843,0x545048,0x6b665f,0x686258,0x66665f]:[0x7b776d,0x756d61,0x8b8275,0x65615b,0x998b78,0x635e57];
 // The rendered triangles and bilinear DEM can differ considerably at cliffs.
 // Interpolate on the same diagonal as addGrid, including the coarse LOD.
 function surfaceAt(x,z){
   const k=d.coarse?(max(abs(x),abs(z))>(has("wedge")?240:184)?30:2):1;
   const i=Math.floor(x/k)*k,j=Math.floor(z/k)*k,u=(x-i)/k,v=(z-j)/k;
   const b=ground(i+k,j),c=ground(i,j+k);
   return u+v<=1?ground(i,j)*(1-u-v)+b*u+c*v:
                   ground(i+k,j+k)*(u+v-1)+b*(1-v)+c*(1-u);
 }
 function embedded(x,y,z,r,h,depth,col,covered){
   const start=stone.vertices.length+3,count=r>.28?9:5;
   granite(stone,x,y-h*.32,z,r,h,depth,col,covered);
   // Tuck the bottom ring into the bank, leaving the weathered crown intact.
   for(let i=start;i<start+3*count;i+=3){
     const base=surfaceAt(stone.vertices[i],stone.vertices[i+2]);
     stone.vertices[i+1]=min(stone.vertices[i+1],max(y-2.65*r,base-.045));
   }
 }
 function group(x,z,r,dy,limit,shore=false){
  const y=surfaceAt(x,z);
  if(!Number.isFinite(y)||y<waterY-r*.31||glacier&&y<waterY+.10)return;
  let room=roadDistance(x,z)-limit;
  r=min(room*.611,r);
  if(r<.046)return;
  const step=max(.35,r*.69);
  const slope=max(abs(surfaceAt(x+step,z)-surfaceAt(x-step,z)),abs(surfaceAt(x,z+step)-surfaceAt(x,z-step)))/(2*step);
  if(slope>(lynn?1.55:1.89))return;
  const h=r*dy*R(.72,1.04), col=pick(graniteColors);
  const covered=(!glacier&&!beach&&!market&&y-waterY>(lynn?12.:1.4)&&rand()<(lynn?.79:.47));
  embedded(x,y,z,r,h,r*R(.58,1.08),col,covered);
  if(r>.31){
    const k=R(0,TAU),count=shore?4:2;
    for(let j=0;j<count;j++){
      let a=k+j*2.32,e=r*R(.71,1.42),u=x+cos(a)*e,v=z+sin(a)*e,base=surfaceAt(u,v);
      const size=min(r*R(.147,.47),.6*(roadDistance(u,v)-limit));
      if(size>.048&&base>waterY-size*.28&&abs(base-y)<1.4*r)
        embedded(u,base,v,size,size*R(.41,.77),size*.79,shade(col,R(.76,1.14)),covered&&j<2)
    }
  }
 }
 if(!market){
   for(let i=0;i<(beach?172:364);i++){
     const s=rand()*L,side=(i%2?1:-1),k=width(s);
     if(lynn&&s>8&&s<L-9&&i%2)continue;
     let off=k+R(.15,14.6),[x,,z]=pos(s,side*off);
     if(beach&&x>3&&z< -7)continue;
     if(has('cypress')&&(off<2.1||z< -6))continue;
     if(has('grouse')&&abs(x)<16&&abs(z)<12)continue;
     const radius=lynn?1.63:light?1.43:beach?.46:glacier?.91:1.04;
     const r=mix(.083,radius,pow(rand(),1.49))*ease(k-.47,k+1.91,off);
     group(x,z,r,lynn?1.12:glacier?.64:light?.67:.79,k+.12)
   }
 }
 if(!one('grouse','cypress','market','lynn')){
    const n=glacier?940:1240;
    for(let i=0;i<n;i++){
      const x=R(-168,159),z=R(-190,104),y=ground(x,z);
      const cap=beach?.83:light?4.5:2.52;
      if(y>waterY+cap||y<waterY-.399)continue;
      if(glacier&&(y<waterY+.048||max(ground(x+3,z),ground(x-3,z),ground(x,z+3),ground(x,z-3))<waterY+.21))continue;
      if(beach&&z< -16&&i%5)continue;
      group(x,z,R(.14,beach?.54:light?2.17:1.47),R(.37,.85),beach?2.25:1.22,true)
    }
 }
 // Broken bands of wet shingle on the shallow benches. Place stones
 // on rendered triangles and leave the route and camping pads clear.
 if(one('joffre','lake','porteau','wedge')){
   const [cx,cz,rx,rz]=has('joffre')?[4,-138,22,11]:has('lake')?[-15,18,13,27]:
     has('porteau')?[-30,-13,22,17]:[-42,224,44,16];
   for(let i=0;i<1600;i++){
     const x=cx+R(-rx,rx),z=cz+R(-rz,rz),y=surfaceAt(x,z);
     if(y<waterY-.09||y>waterY+2.1||roadDistance(x,z)<1.1)continue;
     if(has('joffre')&&abs((x-2.5)*.958+(z+141.5)*.286)<1.56)continue;
     const patch=noise(x*.23,z*.31);
     if(patch<.37||has('porteau')&&abs(z+10)<2.7)continue;
     const r=.045+pow(rand(),4)*(.14+.94*patch);
     if(r>.32)group(x,z,r,.57,1.1,true);
     else embedded(x,y,z,r,r*.62,r*.74,pick(graniteColors),false);
   }
 }
 if(has('wedge')){
   // Low scree breaks up the straight edges of the 30 m source grid.
   for(let j=0;j<1150;j++){
     const x=R(-118,34),z=R(213,238),y=surfaceAt(x,z);
     if(y<waterY-.16||y>waterY+1.6)continue;
     const r=R(.21,1.37);
     embedded(x,y,z,r,r*.73,r*.72,pick(graniteColors),false);
   }
 }
 if(lynn){
  for(let j=0;j<260;j++){
    let x=R(-60,44),z=R(-44,41),y=ground(x,z);
    if(y<90||y>101)continue;
    group(x,z,R(.2,1.23),R(.41,.87),0,true)
  }
 }
 if(!market&&!lynn&&!beach&&!has('cypress')){
  for(let i=0;i<400;i++){
    const s=rand()*L,side=i%2?-1:1;
    if(i%3===0){
      const [x,,z]=pos(s,side*(width(s)+R(.04,.44)));
      group(x,z,R(.047,.156),R(.37,.68),width(s)*.86);
      continue;
    }
    // Sample the top of a path triangle directly. Heights can differ from
    // bare soil by several centimetres even on an otherwise level trail.
    const strip=side>0?.5:-1,start=Math.floor(s*2)*.5,end=min(L,start+.5);
    const along=(s-start)/max(.00001,end-start),across=R(.093,.91);
    const corner=(t,k)=>{
      const p=pos(t,k*width(t)*(.887+.213*noise(t*.92,k*2)));
      p[1]=max(p[1],ground(p[0],p[2])+.055);
      return p;
    };
    const A=corner(start,strip),C=corner(end,strip+.5);
    const B=along<=across?corner(start,strip+.5):corner(end,strip);
    const [x,y,z]=A.map((p,j)=>p*(1-max(across,along))+B[j]*abs(across-along)+C[j]*min(across,along));
    const a=R(.014,.064),h=a*R(.27,.57);
    granite(stone,x,y-h*.24,z,a,h,a*R(.48,.89),pick(graniteColors));
  }
 }
 seed=prev;
}
