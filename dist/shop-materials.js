// The cabinet lights stay on when the sun goes down outside. The room and
// all of the merchandise share materials and a small set of print atlases.
function shopStudio({decor,U,maps,village,gl}){
 const layers=new Map(),sheets=[],prints=new Map(),rng=habitatRandom(143);
 const shadow=document.createElement('canvas');shadow.width=512;shadow.height=832;
 const pen=shadow.getContext('2d');
 pen.fillStyle='white';pen.fillRect(0,0,512,832);pen.translate(256,815);pen.scale(64,64);
 function contact(x,z,w,d,opacity,blur){
   pen.shadowColor='rgba(0,0,0,'+opacity+')';pen.shadowBlur=blur*64;
   pen.shadowOffsetX=-1024;pen.fillRect(x-w*.5+16,z-d*.5,w,d)
 }
 for(const {x,z,w,d} of village.tables){
   contact(x,z,w,d,.64,.54);contact(x,z,w*.94,d*.93,.44,.135);
   for(let k of [-1,1])for(let j of [-1,1])contact(x+k*(w*.5-.08),z+j*(d*.5-.09),.14,.14,.63,.1)
 }
 for(const s of [-1,1])contact(3.93*s,-6.26,.89,12.5,.94,.38);
 contact(0,-12.35,8,.95,.76,.48);
 contact(-2.6,-.42,3,1.3,.64,.31);contact(2.1,-.42,3.7,1.23,.64,.31);
 const shadeMap=new T.CanvasTexture(shadow);maps.push(shadeMap);
 // The harbour-wide shadow atlas resolves metres. Bake two close cabinet
 // views in shop coordinates so a pen, teacup or shelf casts on the item
 // immediately below it. No per-frame shadow render or remote asset.
 const key={value:null},fill={value:null};
 function contactAtlas(parts){
   const big=gl.capabilities.maxTextureSize>=2048&&navigator.deviceMemory>4;
   const w=big?1344:896,h=big?2048:1408;
   const projection=new T.ShaderMaterial({uniforms:{direction:uniform(new T.Vector2())},side:T.DoubleSide,colorWrite:false,
     vertexShader:`uniform vec2 direction;
      void main(){
       vec2 at=position.xz+vec2(0.,6.18)-direction*position.y;
       gl_Position=vec4(at/vec2(5.33,8.292),.91-position.y*.66667,1.);
      }`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
   const scene=new T.Scene(),camera=new T.Camera();
   for(const mesh of parts){
     const item=new T.Mesh(mesh.geometry,projection);item.frustumCulled=false;scene.add(item)
   }
   const previous=gl.getRenderTarget(),auto=gl.autoClear;
   try{
     gl.autoClear=false;
     for(const [u,x,z] of [[key,-.385,.347],[fill,.303,-.263]]){
       const dt=new T.DepthTexture(w,h,T.UnsignedIntType);
       const target=new T.WebGLRenderTarget(w,h,{depthTexture:dt,format:T.RedFormat,generateMipmaps:false});
       maps.push(target);u.value=dt;
       gl.setRenderTarget(target);gl.clear();
       projection.uniforms.direction.value.set(x,z);projection.uniformsNeedUpdate=true;
       gl.render(scene,camera)
     }
   }finally{
     gl.setRenderTarget(previous);gl.autoClear=auto;projection.dispose();scene.clear()
   }
 }
 const vertexShader=`
   varying vec3 q,wp,vn,colour;
   varying vec2 uvPrint;
   attribute vec3 tint;
   void main(){
     wp=(modelMatrix*vec4(position,1.)).xyz;
     q=vec3(${village.tea.x.toFixed(4)}-wp.x,wp.y-${village.street(village.tea.x,village.tea.z).toFixed(4)},${village.tea.z.toFixed(4)}-wp.z);
     vn=mat3(modelMatrix)*normal;
     colour=tint; uvPrint=uv;
     gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`;
 const fragmentShader=GLSL+`
   varying vec3 q,wp,vn,colour;
   varying vec2 uvPrint;
   uniform sampler2D printSheet,floorMap,shopKey,shopFill;
   float contactLight(sampler2D src,vec3 pos,vec2 dir){
     vec2 e=vec2(10.66,16.584);
     vec2 base=.5+(pos.xz+vec2(0.,6.18)-pos.y*dir)/e;
     float sep=(.955-texture2D(src,base).r)*3.-pos.y;
     float radius=.011+.28*clamp(sep,.0,.166);
     vec2 offset=vec2(1.,0.);
     float shadow=0.;
     for(int i=0;i<9;i++){
       float r=radius*sqrt(float(i)*.125);
       float y=(.955-texture2D(src,base+offset*r/e).r)*3.-pos.y;
       shadow+=smoothstep(.004,.019,y)*(1.-smoothstep(.19,.874,y)*.74);
       offset=mat2(-.737,.675,-.675,-.737)*offset;
     }
     return shadow/9.;
   }
   void main(){
     float d=length(wp-cameraPosition);
     vec3 V=normalize(cameraPosition-wp),n=normalize(vn);
     if(dot(V,n)<0.)n=-n;
     vec3 c=colour;
     float amber=0.;
     #ifdef PRINT
       vec4 ink=texture2D(printSheet,uvPrint);
       if(ink.a<.48)discard;
       c=ink.rgb;
     #endif
     #ifdef PANE
       vec3 refl=reflect(-V,n);
       float height=refl.y,base=pow(1.-abs(dot(n,V)),3.);
       vec2 sky=refl.xy/max(.08,abs(refl.z));
       vec3 light=mix(vec3(.56,.62,.65),vec3(.61,.78,.92),smoothstep(-.15,.34,height));
       float buildings=1.-smoothstep(.101,.113,height-.038*floor(sin(sky.x*4.7)+.25));
       light*=1.-.61*buildings;
       float wire=abs(.24+.079*sky.x*sky.x-.032*sky.x-sky.y);
       light*=.74+.26*smoothstep(.0,.0038+fwidth(wire),wire);
       light*=1.-night*.74;
       float lookingIn=smoothstep(.0,.46,-V.z);
       float alpha=(.053+.158*lookingIn+.23*base);
       if(q.z< -1.32){
         // The cases pick up the bay window, its mullions and the track
         // lights. Ray intersections move with the viewing angle.
         vec3 r=vec3(-refl.x,refl.y,-refl.z);
         vec2 store=q.xy+(-.36-q.z)*r.xy/max(.002,r.z);
         float w=1.-smoothstep(3.53,3.82,abs(store.x));
         w*=smoothstep(.85,1.,store.y)*(1.-smoothstep(3.16,3.34,store.y))*step(.0,r.z);
         w*=.32+.68*smoothstep(.016,.036,abs(fract(store.x*.686)-.5));
         vec2 ceiling=q.xz+(3.25-q.y)*r.xz/max(.01,r.y);
         float rail=1.-smoothstep(.041,.111,abs(abs(ceiling.x)-3.1));
         float track=rail*(1.-smoothstep(.017,.09,abs(fract((ceiling.y+.61)/1.384+.5)-.5)))*step(.0,r.y);
         light=mix(vec3(.333,.36,.347),vec3(.97,1.,1.12),w*(1.-.91*night));
         light+=vec3(.89,.755,.551)*track;
         alpha=.058+.168*base+.115*w+.121*track;
       }
       gl_FragColor=vec4(light+vec3(.04,.047,.043),alpha);
       return;
     #endif
     #ifdef GLOW
       gl_FragColor=vec4(c*1.48,1.);return;
     #endif
     float globalDay=(1.-night*.87)*(1.-haze*.16);
     float storefront=smoothstep(-1.04,.05,q.z);
     vec3 localN=vec3(-n.x,n.y,-n.z);
     float edge=1.-smoothstep(3.5,4.,abs(q.x));
     float sun=exp(min(q.z,0.)*.533)*globalDay;
     float outside=smoothstep(-.51,.005,q.z+max(0.,q.y-3.14));
     float open=1.-smoothstep(-3.3,-.55,q.z);
     vec2 p=vec2(abs(q.x)-1.64,mod(q.z+2.985,2.7)-1.35);
     float spot=exp(-dot(p,p)*.96);
     float downlight=.81+.166*spot+.07*cos(q.z*2.6);
     float wallSpot=.21*(1.-edge)*(.45+.55*cos(q.z*2.35-1.5))*smoothstep(.17,2.21,q.y);
     float key=dot(localN,normalize(vec3(1.6*sign(q.x)-q.x+.11,3.61-q.y,.8-p.y)));
     float top=clamp(localN.y*.5+.5,0.,1.);
     float facing=.78+.22*max(key,0.)+.095*top;
     vec3 lit=vec3(1.038,.956,.852)*(downlight+wallSpot+.10)*facing;
     lit+=vec3(.21,.229,.244)*sun*(.73+.27*max(localN.z,0.));
     lit*=.91+.09*edge;
     lit*=.79+.21*smoothstep(0.,.36,q.y);
     // Small pools of light in the window bays and the brass till.
     float display=exp(-1.8*pow(abs(q.z+.63),2.))*smoothstep(.33,1.,abs(q.x));
     lit+=vec3(.28,.208,.112)*display;
     lit+=vec3(.118,.104,.063)*exp(-abs(q.z+10.)-abs(q.x-.83));
     lit+=vec3(.153,.122,.059)*exp(-1.4*abs(q.z+2.45)-1.35*abs(q.x+1.95));
     lit+=vec3(.116,.182,.224)*globalDay*exp(min(0.,q.z+.923)*.34)*(.52+.48*max(0.,localN.z));
     vec3 daylight=mix(vec3(.37,.322,.263),vec3(.96,.981,1.),globalDay);
     daylight*=.831+.192*max(0.,dot(localN,normalize(vec3(-.69,.71,.7))));
     daylight+=vec3(.34,.233,.096)*(1.-globalDay)*exp(-abs(q.y-3.81)*1.7);
     lit=mix(lit,daylight,outside);
     #ifdef TIMBER
       vec2 plank=abs(n.z)>.68?q.xy:q.zy;
       if(abs(n.y)>.64)plank=q.xz;
       plank.y+=.009*(N(plank*3.)-.5)+.006*sin(plank.x*6.2+4.*plank.y);
       float streak=fnoise(plank*vec2(3.8,112.));
       c*=.793+.385*streak+.071*N(plank*323.);
       c+=vec3(.032,.021,.009)*smoothstep(.68,.82,streak);
     #endif
     #ifdef FLOOR
         vec2 g=q.xz*237.;
         float fleck=N(g),atten=1.-smoothstep(.38,1.84,length(fwidth(g)));
         c*=.91+.139*N(q.xz*93.)+.101*N(q.xz*11.);
         c+=vec3(.22,.207,.19)*atten*smoothstep(.796,.935,fleck);
         float occ=texture2D(floorMap,vec2(.5+q.x*.125,.02043-q.z/13.)).r;
         lit*=.64+.36*occ;
         lit*=.927+.102*spot;
         c+=vec3(.091,.084,.069)*pow(1.-abs(V.y),2.)*occ;
         c+=vec3(.124,.149,.173)*occ*sun*(.56+.61*N(q.xz*5.));
         vec2 pane=q.xy-.92*q.z*vec2(V.x/max(.21,V.z),-.164);
         float reflected=pow(max(0.,-V.z),4.)*exp(min(0.,q.z+1.3)*.23);
         c+=vec3(.083,.105,.123)*globalDay*reflected*occ*(.75+.25*cos(2.26*pane.x));
     #endif
     #ifdef GOLD
       vec3 R=reflect(-V,n);
       float refl=smoothstep(-.12,.246,R.y);
       float lobe=pow(max(0.,dot(R,normalize(vec3(.46,.78,-.34)))),23.);
       c*=.77+.62*refl+.26*sin(7.*R.x+4.*R.z);
       c+=vec3(.59,.5,.39)*lobe+vec3(.21,.176,.124)*pow(1.-dot(n,V),3.);
     #endif
     #if defined(PORCELAIN) || defined(IRONWARE)
       float a=atan(localN.z,localN.x)*.1591549431;
       float y=uvPrint.x;
       float fade=1.-smoothstep(1.6,4.7,d);
       #ifdef PORCELAIN
         vec3 paint=uvPrint.y==2.?vec3(.107,.258,.456):vec3(.943,.854,.661);
         float wave=.077+.009*sin(a*62.832);
         float vine=1.-smoothstep(.00065,.00165,abs(y-wave));
         vec2 bud=vec2((fract(a*20.+.5)-.5)*.0366,y-wave);
         float theta=atan(bud.y,bud.x);
         float petalEdge=.0072+.00246*cos(5.*theta);
         float flower=(1.-smoothstep(petalEdge-.00076,petalEdge+.00076,length(bud)));
         float border=abs(abs(y-.077)-.025);
         float band=1.-smoothstep(.00055,.00141,border);
         float lace=1.-smoothstep(.0006,.00167,abs(border-.005-.0017*sin(377.*a)));
         float mask=max(max(vine*.86,flower),max(band,lace*.73));
         c=mix(c,paint,fade*mask*.92);
         c=mix(c,vec3(.93,.69,.34),fade*(1.-smoothstep(.0011,.0027,length(bud))));
         c*=.985+.039*N(q.xz*571.+q.y*483.);
       #else
         float row=floor(y*111.);
         vec2 scale=vec2(fract(a*72.+mod(row,2.)*.5),fract(y*111.))-.5;
         float relief=(1.-smoothstep(.2,.392,length(scale)))*smoothstep(.033,.041,y)*(1.-smoothstep(.111,.123,y));
         c*=.966+.095*N(q.xz*469.+q.y*361.);
         c+=vec3(.212,.176,.129)*(-scale.y-scale.x*.45)*relief*fade;
       #endif
     #endif
     #ifdef STONEWARE
       float flow=N(q.xz*38.+q.y*3.);
       float rimY=uvPrint.x+.014*(flow-.5);
       vec3 edgeColour=mix(vec3(.96,.915,.81),vec3(.7,.788,.81),step(.01,c.b-c.r));
       c=mix(c,edgeColour,.75*(1.-smoothstep(.017,.062,rimY)));
       c*=.941+.072*flow+.082*N(q.xz*637.+q.y*494.);
       vec3 R0=reflect(-V,n);
       vec2 strip=abs(fract(vec2(4.2*atan(R0.x,R0.z),2.4*R0.y))-.5);
       float lights=(1.-smoothstep(.018,.082,strip.x))*(1.-smoothstep(.113,.239,strip.y));
       c+=lights*.177*smoothstep(.01,.613,R0.y);
     #endif
     #if defined(GLAZE) || defined(PORCELAIN) || defined(IRONWARE) || defined(STONEWARE)
       vec3 R=reflect(-V,n);
       float rim=pow(1.-abs(dot(n,V)),3.);
       vec3 shine=vec3(.45,.402,.33)*pow(max(0.,dot(R,normalize(vec3(.4,.861,-.18)))),44.)
         +vec3(.33,.35,.36)*sun*pow(max(0.,-R.z),18.);
       #ifdef IRONWARE
          shine*=.38;
       #endif
       c+=shine+vec3(.113,.132,.138)*rim;
     #endif
     #ifdef WALL
       c*=.956+.077*N(q.xz*91.+q.y*87.);
       lit*=.852+.148*smoothstep(0.,.49,3.45-q.y);
     #endif
     #ifdef PRINT
       lit=mix(lit,vec3(1.),.21);
     #endif
     if(d<18.&&q.y<2.41&&q.z<-.059){
       vec3 offset=q+localN*.0068;
       float keyCast=contactLight(shopKey,offset,vec2(-.385,.347));
       float fillCast=contactLight(shopFill,offset,vec2(.303,-.263));
       float ao=.294*keyCast+.179*fillCast;
       lit*=1.-ao*(1.-smoothstep(10.,18.,d))*(1.-smoothstep(2.28,2.41,q.y));
     }
     c*=lit;
     c=mix(c,grade(c,d,wp.y),smoothstep(16.,55.,d));
     gl_FragColor=vec4(c,1.);
   }`;
 function material(type,sheet){
   const pane=type==='PANE';
   return new T.ShaderMaterial({userData:{localBounds:true},uniforms:{...U,shopKey:key,shopFill:fill,printSheet:{value:sheet||null},floorMap:{value:shadeMap}},
     defines:{[type]:1},vertexShader,fragmentShader,side:T.DoubleSide,transparent:pane,depthWrite:!pane,
     forceSinglePass:true})
 }
 function batch(type='PLAIN',parent=decor){
   if(!layers.has(parent))layers.set(parent,new Map());
   const row=layers.get(parent);
   if(!row.has(type))row.set(type,new Batch());
   return row.get(type)
 }
 function bake(){
   const parts=[];
   for(const [parent,types] of layers)for(const [key,g] of types){
     if(!g.ix.length)continue;
     const index=key.startsWith('PRINT')?Number(key.slice(5)):-1;
     const mesh=g.bake(parent,material(index>=0?'PRINT':key,sheets[index]?.tex));
     mesh.userData.noBake=parent!==decor||!['WALL','FLOOR'].includes(key);
     if(key==='PANE')mesh.renderOrder=4;
     if(parent===decor&&['PLAIN','TIMBER','GOLD','GLAZE','IRONWARE','PORCELAIN','STONEWARE'].includes(key))parts.push(mesh)
   }
   contactAtlas(parts);layers.clear()
 }
 // An atlas keeps pocket labels readable at arm's length without making
 // every book spine or tea tin a draw call. Leave a gutter for mipmaps.
 function print(key,w,h,paint){
   if(prints.has(key))return prints.get(key);
   const size=2048,border=6;
   let s=sheets.at(-1);
   if(s&&s.u+w+border>size){s.v+=s.rh+2*border;s.u=border;s.rh=0}
   if(!s||s.v+h+border>size){
     const c=document.createElement('canvas');c.width=c.height=size;
     const tex=new T.CanvasTexture(c);tex.anisotropy=8;
     maps.push(tex);
     sheets.push(s={tex,u:border,v:border,rh:0,ctx:c.getContext('2d'),i:sheets.length})
   }
   const {ctx:g,u,v,i}=s;
   g.save();g.translate(u,v);g.beginPath();g.rect(0,0,w,h);g.clip();
   paint(g,w,h);g.restore();
   s.u+=w+border*2;s.rh=max(s.rh,h);
   const stamp=(x,y,z,width,height,angle=0,tip=0,parent=decor)=>{
     const geo=batch('PRINT'+i,parent);
     const A=[cos(angle),0,-sin(angle)],B=[sin(tip)*sin(angle),cos(tip),sin(tip)*cos(angle)];
     const pos=(j,k)=>[x,y,z].map((p,n)=>p+.5*(A[n]*width*j+B[n]*height*k));
     const pts=[pos(-1,-1),pos(1,-1),pos(1,1),pos(-1,1)];
     const norm=geo.faceN(...pts),col=[1,1,1];
     const first=geo.point(pts[0],col,(u+.5)/size,1-(v+h-.5)/size,norm);
     geo.point(pts[1],col,(u+w-.5)/size,1-(v+h-.5)/size,norm);
     geo.point(pts[2],col,(u+w-.5)/size,1-(v+.5)/size,norm);
     geo.point(pts[3],col,(u+.5)/size,1-(v+.5)/size,norm);
     geo.ix.push(first,first+1,first+2,first,first+2,first+3)
   };
   // One continuous print around the outside of a tape roll. The
   // duplicated seam vertices keep all UVs inside this atlas rectangle.
   stamp.band=(at,width,radius,steps=36)=>{
     const geo=batch('PRINT'+i);
     for(let j=0;j<=steps;j++){
       const a=j*TAU/steps,y=sin(a),z=cos(a);
       const p=at(0,0,0),n=at(0,y,z).map((x,k)=>x-p[k]);
       const start=geo.point(at(-width*.5,radius*y,radius*z),[1,1,1],
         (u+.5+(w-1)*j/steps)/size,1-(v+.5)/size,n);
       geo.point(at(width*.5,radius*y,radius*z),[1,1,1],
         (u+.5+(w-1)*j/steps)/size,1-(v+h-.5)/size,n);
       if(j)geo.ix.push(start-2,start-1,start,start,start-1,start+1)
     }
   };
   if(key==='ink'){
     // Repaint the vector artwork at print resolution on first use. Only the
     // small in-world copy needs space in the 2048px texture atlas.
     stamp.paper=(page=document.createElement('canvas'))=>{
       const scale=3;
       page.width=w*scale;page.height=h*scale;
       const ctx=page.getContext('2d');
       ctx.scale(scale,scale);ctx.save();paint(ctx,w,h);ctx.restore();
       return page
     };
     stamp.write=page=>{
       g.save();g.imageSmoothingQuality='high';g.drawImage(page,u,v,w,h);g.restore();
       s.tex.needsUpdate=true
     }
   }
   prints.set(key,stamp);return stamp
 }
 function tag(title,line='',paper='#f2ead8',ink='#352519',font='Georgia,serif'){
   return print('t'+title+line+paper+ink,384,129,(g,w,h)=>{
     g.fillStyle=paper;g.fillRect(0,0,w,h);g.fillStyle=ink;g.textAlign='center';
     g.font='bold '+(line?46:61)+'px '+font;g.fillText(title,192,line?61:87,350);
     if(line){g.font='27px Arial,sans-serif';g.fillText(line,192,105,350)}
   })
 }
 // Shared lathe for turned timber, bottles, cups and ironware. Profile
 // pairs are [height, radius] from base to rim and down the inner wall.
 function turn(g,x,y,z,profile,col,n=20){
   let base=g.vertices.length/3;
   for(let j=0;j<profile.length;j++){
     const [h,r]=profile[j],a=profile[max(0,j-1)],b=profile[min(profile.length-1,j+1)];
     const ny=a[1]-b[1],out=b[0]-a[0],len=Math.hypot(ny,out)||1;
     for(let k=0;k<n;k++){
       const t=k*TAU/n,C=cos(t),S=sin(t),i=base+j*n+k;
       g.point([x+r*C,y+h,z+r*S],shade(col,.889+.09*C+.056*S),h/(g.pot?.s||1),g.pot?.k||0,[out*C/len,ny/len,out*S/len]);
       if(j){const u=k<n-1?i+1:i+1-n;g.ix.push(i-n,i,u,i-n,u,u-n)}
     }
   }
 }
 function tube(g,pts,r,c,n=7){
   const radii=Array.isArray(r)?r:pts.map(()=>r);
   for(let i=0;i<pts.length;i++){
     const dir=v(...pts[min(pts.length-1,i+1)]).sub(v(...pts[max(0,i-1)])).normalize();
     const a=abs(dir.z)>.94?v(0,1,0):v(0,0,1);
     const u=a.cross(dir).normalize(),w=dir.clone().cross(u);
     for(let k=0;k<n;k++){
       const t=k*TAU/n,N=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t));
       const j=g.point(pts[i].map((e,l)=>e+radii[i]*N.getComponent(l)),c,0,0,N.toArray());
       if(i){const next=k<n-1?j+1:j-n+1;g.ix.push(j-n,j,next,j-n,next,next-n)}
     }
   }
 }
 return {batch,bake,print,tag,turn,tube,rng}
}
