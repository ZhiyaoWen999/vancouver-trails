// Small print shop shared by street signs, theatre lettering, transit and
// shop windows. All the artwork is drawn at load time. No image requests.
function streetPrints(keep,compact){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 const size=4096,scale=compact?.625:1;
 canvas.width=size*scale;canvas.height=size*scale;
 g.scale(scale,scale);
 const map=keep(new T.CanvasTexture(canvas));
 map.anisotropy=8;
 const bins=[{x:4,y:4,w:size-8,h:size-8}],printed=new Map();
 let bottom=0;
 const paint=(key,width,height,draw)=>{
   if(printed.has(key))return printed.get(key);
   // Four guard texels stop the neighbour's ink bleeding into a mip level.
   const w=Math.ceil(width),h=Math.ceil(height);
   // Maximal rectangles let tall blades share a sheet with short strips
   // without reserving empty full-width rows.
   let row,best=Infinity;
   for(const r of bins){
     if(r.w<w||r.h<h)continue;
     const cost=min(r.w-w,r.h-h)*size+r.y+r.x*.01;
     if(cost<best){row=r;best=cost}
   }
   if(!row)throw Error('Downtown print atlas is full: '+key);
   const {x,y}=row,X=x+w+8,Y=y+h+8;
   for(let j=bins.length-1;j>=0;j--){
     const r=bins[j],right=r.x+r.w,base=r.y+r.h;
     if(x>=right||X<=r.x||y>=base||Y<=r.y)continue;
     bins.splice(j,1);
     if(x>r.x)bins.push({...r,w:x-r.x});
     if(y>r.y)bins.push({...r,h:y-r.y});
     if(right>X)bins.push({...r,x:X,w:right-X});
     if(base>Y)bins.push({...r,y:Y,h:base-Y})
   }
   for(let j=bins.length-1;j>=0;j--){
     const r=bins[j];
     if(r.w<24||r.h<16||bins.some(o=>o!==r&&o.x<=r.x&&o.y<=r.y&&o.x+o.w>=r.x+r.w&&o.y+o.h>=r.y+r.h))bins.splice(j,1)
   }
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
   draw(g,w,h);
   g.restore();
   bottom+=w*h/size;
   const rect=[(x+.6)/size,1-(y+h-.6)/size,(x+w-.6)/size,1-(y+.6)/size];
   printed.set(key,rect);
   return rect
 };
 const type=(g,str,x,y,w,h,ink='#faf4e1',font='bold sans-serif',spacing=0,line=0)=>{
   g.save();g.translate(x,y);
   const k=font.lastIndexOf(' '),f=k<0?'':font.slice(0,k);
   g.font=f+' 100px '+font.slice(k+1);
   g.textAlign='center';g.textBaseline='alphabetic';
   if('letterSpacing' in g)g.letterSpacing=spacing+'px';
   const m=g.measureText(str),rise=m.actualBoundingBoxAscent||72,fall=m.actualBoundingBoxDescent||0;
   const scale=h/(rise+fall);
   g.scale(min(w/max(1,m.width),scale*1.65),scale);
   if(line>0){g.lineWidth=line;g.lineJoin='round';g.strokeStyle=ink;g.strokeText(str,0,(rise-fall)/2)}
   else{g.fillStyle=ink;g.fillText(str,0,(rise-fall)/2)}
   g.restore()
 };
 const label=(str,ink='#f9efe1',font='bold sans-serif',spacing=4,back='',w=512,h=96)=>
   paint([str,ink,font,spacing,back,w,h].join(':'),w,h,(g,a,b)=>{
     if(back){g.fillStyle=back;g.fillRect(0,0,a,b)}
     type(g,str,a*.5,b*.51,a*.943,b*.825,ink,font,spacing)
   });
 return {map,paint,type,label,usage:()=>[printed.size,bottom]}
}

// A material index and two parameters per vertex let an entire block
// (including the lit lettering) share one draw call.
class StreetBatch extends Batch{
 constructor(){super();this.spec=[];this.use()}
 use(kind=0,param=0,lux=0){this.kind=kind;this.param=param;this.lux=lux;return this}
 point(...p){this.spec.push(this.kind,this.param,this.lux);return super.point(...p)}
 tile(a,b,c,d,col,rect=[0,0,1,1],top=col,n=null){
   const [u,w,U,W]=rect,fn=n||this.faceN(a,b,c);
   const i=this.point(a,col,u,w,fn);
   this.point(b,col,U,w,fn);this.point(c,top,U,W,fn);this.point(d,top,u,W,fn);
   this.ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 // The street furniture needs straight edges and neutral face colours.
 // Day/night shading and contact shadows are evaluated per pixel.
 box(x,y,z,w,h,d,col,rot=0){
   const i=w*.5,j=h*.5,k=d*.5,c=cos(rot),s=sin(rot);
   const corner=(r,t,b)=>[x+c*i*r-s*k*b,y+t*j,z+s*i*r+c*k*b];
   const A=corner(-1,-1,1),B=corner(1,-1,1),C=corner(1,1,1),D=corner(-1,1,1);
   const E=corner(-1,-1,-1),F=corner(1,-1,-1),G=corner(1,1,-1),H=corner(-1,1,-1);
   this.quad(A,B,C,D,col);this.quad(F,E,H,G,col);this.quad(E,A,D,H,col);this.quad(B,F,G,C,col);
   this.quad(D,C,G,H,col);this.quad(E,F,B,A,col)
 }
 bake(root,material){
   const mesh=super.bake(root,material);
   if(mesh)mesh.geometry.setAttribute('spec',new T.Float32BufferAttribute(this.spec,3));
   return mesh
 }
}
// Front is +Z, right is +X in a storefront frame. Re-use the same
// joinery on the two sides of the street and on the return elevations.
function streetFrame(b,x=0,y=0,z=0,angle=0){
 const c=cos(angle),s=sin(angle);
 const P=(i,j,k)=>[x+i*c-k*s,y+j,z+i*s+k*c];
 const sub=(i,j,k,turn=0)=>streetFrame(b,...P(i,j,k),angle+turn);
 const box=(i,j,k,w,h,d,col,m=0,p=0,l=0)=>b.use(m,p,l).box(...P(i,j,k),w,h,d,col,angle);
 const quad=(i,j,k,w,h,col,m=0,p=0,l=0,uv)=>{
   const Q=(u,v)=>P(i+u*w*.5,j+v*h*.5,k);
   b.use(m,p,l).tile(Q(-1,-1),Q(1,-1),Q(1,1),Q(-1,1),col,uv)
 };
 const print=(i,j,k,w,h,rect,glow=0,tint=0xffffff)=>quad(i,j,k,w,h,tint,6,0,glow,rect);
 const pane=(i,j,k,w,h,shade,across,up,style=0)=>quad(i,j,k,w,h,shade,4,style,0,[0,0,across,up]);
 const tube=(a,d,r,col,q=r,m=0,l=0,n=6)=>b.use(m,0,l).rod(P(...a),P(...d),r,col,q,n,true);
 return {P,sub,box,quad,print,pane,tube,b,angle}
}

const streetVert=`
 attribute vec3 spec;
 varying vec3 finish;
 `+worldVert.replace('hue=tint;','hue=tint;finish=spec;');
const streetGLSL=GLSL+siteLight+`
 varying vec3 wp,hue,vNormal,finish;
 varying vec2 coord;
 uniform sampler2D printMap,lightPlan,cloudDeck;
 uniform float lightTime;
 float sat(float q){return clamp(q,0.,1.);}
 float lineAA(float q,float w){
    float f=max(.0001,fwidth(q)*.62);
    return 1.-smoothstep(w-f,w+f,abs(q));
 }
 float strips(float p,float w){
    float f=max(.00001,fwidth(p));
    return (1.-smoothstep(w-f*.47,w+f*.47,abs(fract(p+.5)-.5)))*(1.-smoothstep(.31,.93,f));
 }
 float randCell(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
 }
 vec3 lightAt(vec3 p){
   vec2 st=(p.xz-vec2(-82.,0.))/vec2(440.,740.)+.5;
   return texture2D(lightPlan,vec2(st.x,1.-st.y)).rgb;
 }
 float damp(){return max(rain,night*.39);}
 vec3 fogCity(vec3 c,float d){
   float f=1.-exp(-max(d-4.,0.)*(.00112+haze*haze*.010*mix(1.,.54,night)));
   vec3 air=mix(vec3(.655,.786,.887),vec3(.957,.654,.485),lightMix);
   air=mix(air,vec3(.112,.183,.296)+.075*haze,night);
   return mix(c,air,f*.94);
 }
 vec3 sunStreet(){return normalize(vec3(siteBeam.x,1.,siteBeam.y));}
 vec3 streetLight(vec3 albedo,vec3 n,float d,float vis,vec3 lamps){
   vec3 l=sunStreet();
   float occlusion=mix(.79,1.,smoothstep(-.75,.3,n.y));
   float dotL=max(0.,dot(n,l));
   float sky=.5+.5*n.y;
   float openness=.84+.16*smoothstep(32.,67.,wp.y);
   vec3 ambient=mix(vec3(.35,.38,.442),vec3(.715,.827,.946),sky)*openness;
   ambient+=vec3(.08,.056,.046)*max(0.,-n.x);
   vec3 sun=vec3(1.,.917,.77)*(.082+.748*dotL)*vis;
   vec3 day=mix(ambient+sun,vec3(.745,.787,.819)*(.84+.24*sky),sat(haze*1.46));
   vec3 evening=ambient*vec3(.791,.742,.817)+sun*vec3(1.38,.756,.403);
   vec3 dark=(vec3(.079,.123,.201)+vec3(.076,.085,.111)*sky)*openness+lamps*1.02;
   return albedo*mix(mix(day,evening,lightMix),dark,night)*occlusion;
 }
 vec3 skyTint(vec3 d){
   float u=atan(-d.x,d.z)/6.283185+.5;
   float t=asin(clamp(d.y,0.,.9999))*.63662;
   vec2 uv=vec2(u+.58,clamp(t,.007,.998));
   vec3 cl=textureLod(cloudDeck,uv,1.44).rgb;
   cl=mix(vec3(.73,.824,.915),cl*vec3(.9,1.046,1.10),smoothstep(-.02,.106,t));
   cl=mix(cl,vec3(.77,.809,.84)*(.95-.27*d.y),haze);
   cl=mix(cl,mix(vec3(1.05,.619,.31),cl*vec3(1.,.87,.85),smoothstep(.0,.35,t)),lightMix);
   cl+=vec3(.98,.831,.57)*pow(max(0.,dot(d,sunStreet())),158.)*1.48*(1.-haze);
   return mix(cl,mix(vec3(.157,.23,.322),vec3(.028,.061,.118),smoothstep(.0,.42,t)),night);
 }
`;

const streetSurfaces=streetGLSL+`
 uniform sampler2D oppositeDay,oppositeNight;
 uniform vec4 clockUV;
 uniform float capturePass;
 vec3 reflectCity(vec3 w,vec3 ray){
   vec3 sky=skyTint(ray);
   float a=atan(ray.x,ray.z);
   vec2 key=vec2(a*11.+.024*w.x+.039*w.z,ray.y*4.+w.y*.012);
   float height=.245+randCell(vec2(floor(key.x),4.))*.73;
   float fade=smoothstep(height-.025,height+.015,key.y);
   vec2 grid=vec2(fract(key.x)*9.,key.y*17.);
   float j=randCell(floor(grid)+floor(key.x)*12.);
   vec3 other=mix(vec3(.12,.166,.19),vec3(.33,.405,.488),j);
   other+=vec3(.72,.564,.33)*step(.85,j)*night;
   other*=.69+.31*smoothstep(.035,.131,fract(grid.x));
   other=mix(other,sky,fade);
   // Trace the reflection to the opposing row of buildings. The two
   // orthographic strips are rendered from this model once on entry.
   if(abs(ray.x)>.075&&abs(w.x)<25.&&abs(w.z)<302.&&capturePass<.5){
      float at=(sign(ray.x)*12.45-w.x)/ray.x;
      vec3 hit=w+ray*at;
      float h=(hit.y-22.)/125.;
      vec2 uv=vec2((.5+sign(ray.x)*hit.z/640.),(.5*h+step(.0,ray.x)*.5));
      vec4 tex=mix(texture2D(oppositeDay,uv),texture2D(oppositeNight,uv),night);
      float k=smoothstep(0.,2.,at)*(1.-smoothstep(304.,319.,abs(hit.z)))*smoothstep(0.,.05,h)*(1.-smoothstep(.87,1.,h));
      other=mix(other,tex.rgb+sky*(1.-tex.a),k);
   }
   return other;
 }
 vec3 glass(vec3 n,vec3 eye,float d,float vis,vec3 lamp,float style){
   vec2 id=floor(coord),f=fract(coord);
   vec2 pad=min(f,1.-f);
   float wind=randCell(id+floor(wp.xz*.038)*7.+.77);
   float office=randCell(floor(id*vec2(.38,1.))+5.73+floor(vec2(wp.x+wp.z,wp.y)*.212));
   float lit=smoothstep(.617,.69,.57*office+.43*wind);
   float slice=randCell(vec2(id.y+5.,0.));
   float store=step(3.5,style)*(1.-step(4.5,style));
   float historic=step(2.5,style)*(1.-step(3.5,style));
   float balcony=step(1.5,style)*(1.-step(2.5,style));
   float sheer=step(4.5,style)*(1.-step(5.5,style));
   float wall=1.-store;
   vec3 side=normalize(cross(vec3(0.,1.,0.),n));
   float face=max(.065,dot(eye,n));
   vec2 behind=f-vec2(dot(eye,side),eye.y)/face*vec2(.37,.26);
   // Parallax shifts the sill, side wall, ceiling and the warm rear wall
   // relative to the actual mullions, especially on long oblique views.
   float ceiling=smoothstep(.986,1.013,behind.y);
   float inside=step(abs(behind.x-.5),.49)*(1.-ceiling)*step(.02,behind.y);
   float bars=1.-smoothstep(.052,.07,abs(fract(behind.x*1.54+id.x*.375)-.5));
   vec3 room=mix(vec3(.111,.148,.167),vec3(.28,.254,.213),office);
   room*=.65+.32*inside+.43*ceiling;
   room-=.041*bars*(1.-ceiling);
   float lightstrip=lineAA(behind.y-1.128,.012)*step(.23,fract(behind.x+.11))*step(fract(behind.x+.11),.77);
   float blind=(1.-smoothstep(.2,.55,wind))*step(.82-.6*office,f.y);
   room+=vec3(.156,.162,.149)*blind*(.85-.36*strips(f.y*20.,.136));
   vec3 lampTone=mix(vec3(1.19,.778,.426),vec3(.803,.921,1.07),smoothstep(.51,.82,slice+wind*.17));
   vec3 lamps=lampTone*lit*(.17+.22*wind+.25*inside+.22*ceiling+lightstrip*1.56);
   room=mix(room,room*.18+lamps,night);
   vec3 ray=reflect(-eye,n);
   ray.y+=(wind-.5)*.009+.003*sin(coord.x*5.41);
   ray.xz+=.004*sin(coord.y*5.5+wind*11.);
   vec3 reflected=reflectCity(wp,ray);
   float fresnel=.3+.63*pow(1.-face,2.);
   fresnel+=.23*sheer;
   vec3 blue=mix(vec3(.633,.787,.856),vec3(.886,.85,.819),sat(hue.r-hue.b+.21));
   vec3 panel=room*(.67-.31*sheer)+reflected*blue*(fresnel+.206+.082*wind)+hue*vec3(.081,.146,.167)*(.21+.79*(1.-night));
   panel+=lamp*(.085+.27*night);
   float spine=strips(coord.x,.015+.019*balcony+.015*historic);
   float sill=strips(coord.y,.012+.022*balcony+.022*historic);
   float divider=strips(coord.y+.245,.006)*wall;
   float mid=strips(coord.x*2.,.019)*(.82-.71*sheer);
   float beam=max(max(spine,sill),max(mid,divider));
   float slabs=(1.-step(.5,style)+balcony)*smoothstep(.777,.785,f.y)*(1.-smoothstep(.974,.992,f.y));
   float stone=max(strips(coord.x,.128),strips(coord.y,.144))*historic;
   float frameShade=.78+.20*smoothstep(.039,.067,pad.x)+.07*smoothstep(.05,.11,pad.y);
   vec3 edge=streetLight(hue,n,d,vis,lamp);

   vec3 rail=edge*mix(.698,1.079,balcony)+reflected*.092;
   panel=mix(panel,panel*.45+edge*.594,slabs);
   panel*=frameShade;
   panel=mix(panel,rail,beam);
   panel=mix(panel,edge*(.84+.16*step(.031,pad.y)),stone);
   panel+=edge*lineAA(f.y-.853,.012)*historic*.48;
   if(style>5.5){
     // Deep punched openings and pale limestone on the chateau. The
     // projecting sill and lintel throw a small shadow inside each reveal.
     vec2 opening=abs(f-.5)-vec2(.22,.297);
     float v=max(opening.x,opening.y),aa=clamp(fwidth(v)*.62,.004,.101);
     float stoneMask=smoothstep(-aa,aa,v);
     float trim=smoothstep(-aa,aa,v+.017)*(1.-smoothstep(.049-aa,.049+aa,v));
     float joint=max(strips(coord.x*2.,.007),strips(coord.y*6.,.024));
     float shade=.9+.108*randCell(floor(coord*vec2(2.,6.)))+.084*N(wp.xy*1.4);
     vec3 faceColor=edge*shade*(1.092-.16*joint);
     vec3 sash=room*.89+reflected*.146;
     float curtain=smoothstep(.116,.221,opening.x+.221)*(.31+.64*office);
     sash=mix(sash,edge*.593+lamps*.56,curtain);
     sash=mix(sash,edge*.63,max(lineAA(f.x-.5,.012),lineAA(f.y-.579,.009)));
     sash*=1.-.51*smoothstep(.719,.811,f.y);
     panel=mix(sash,faceColor,stoneMask);
     panel=mix(panel,edge*(.72+.44*step(.61,f.y)),trim*.86);
     panel+=edge*lineAA(f.y-.156,.019)*(1.-smoothstep(.245,.289,abs(f.x-.5)))*.43;
   }
   panel*=.896+.104*smoothstep(.0,.12,1.-f.y);
   return panel;
 }
 void main(){
   vec3 n=normalize(vNormal),dp=cameraPosition-wp;
   float d=length(dp),kind=finish.x,param=finish.y,glow=finish.z;
   vec3 eye=dp/max(.001,d);
   if(dot(n,eye)<0.)n=-n;
   float visible=siteSun(wp+n*.16);
   vec3 lamps=lightAt(wp)*(.3+.7*(1.-smoothstep(34.,64.,wp.y)));
   vec2 p=vec2(abs(n.x)>.66?wp.z:wp.x,abs(n.y)>.56?wp.z:wp.y);
   vec3 c=hue;
   float occ=1.;
   if(kind>5.5&&kind<7.5){
     vec4 art=texture2D(printMap,coord);
     if(art.a<.27)discard;
     c*=art.rgb;
     if(kind>6.5){
       vec2 q=(coord-clockUV.xy)/(clockUV.zw-clockUV.xy)-.5;
       vec2 a=fract(lightTime*vec2(1./12.,1.))*6.283185;
       vec2 u=vec2(sin(a.x),cos(a.x)),v=vec2(sin(a.y),cos(a.y));
       float hand=min(length(q-clamp(dot(q,u),-.048,.207)*u),length(q-clamp(dot(q,v),-.072,.331)*v));
       c=mix(vec3(.063,.021,.016),c,smoothstep(.019,.028,hand));
     }
   }else if(kind>.5&&kind<2.5){
     bool brick=kind<1.5;
     vec2 stepSize=brick?vec2(.237,.086):vec2(1.1,.492);
     vec2 b=p/stepSize;
     b.x+=.5*mod(floor(b.y),2.);
     vec2 cell=floor(b);
     float grain=.72*N(p*48.)+.28*N(p*142.);
     float k=mix(randCell(cell),.5,smoothstep(.47,1.75,fwidth(b).y));
     c*=1.+(grain-.5)*.225+(k-.5)*(brick?.31:.074);
     float mortar=max(strips(b.x,brick?.021:.005),strips(b.y,brick?.046:.009));
     c=mix(c,brick?vec3(.64,.564,.498):c*.65,mortar*.83);
     occ=.889+.075*fnoise(p*2.2)+.051*N(p*.613);
   }else if(kind>2.5&&kind<3.5){
     vec2 board=p*vec2(.985,10.3);
     c*=.67+.4*N(board)+.14*N(board*vec2(9.,9.))+.12*randCell(floor(board.yx));
     c*=1.-.37*strips(board.y,.035);
   }else if(kind<.5){
     c*=.956+.057*N(p*2.)+.043*N(p*68.);
   }
   vec3 color;
   if(kind>3.5&&kind<4.5)color=glass(n,eye,d,visible,lamps,param);
   else{
     color=streetLight(c,n,d,visible,lamps)*occ;
     if(kind>4.5&&kind<5.5){
        vec3 bounce=skyTint(reflect(-eye,n));
        color=mix(color,bounce*(.55+.45*hue),.095+.49*pow(1.-abs(dot(n,eye)),2.7));
     }
     if(kind>7.5){
       float phase=mod(timeWind+88.-param,36.);
       bool go=phase<15.5;
       bool amber=phase>=15.5&&phase<17.5;
       bool on=glow<.5?(!go&&!amber):glow<1.5?amber:go;
       color=on?c*(1.34+.87*night):c*.115;
       glow=0.;
     }
     if(glow>0.){
       vec3 ink=c*mix(vec3(.07),max(c,.025),.93);
       color+=ink*glow*(.292+.21*lightMix+1.26*night);
     }
   }
   color*=1.-.043*max(0.,N(p*1.751)-.55);
   gl_FragColor=vec4(fogCity(color,d),1.);
 }
`;


// One unshadowed pool of coloured light per lamp, shop window or sign.
// Rasterise once, with additive overlap and smooth falloff on the street.
function streetLighting(keep){
 const plan=document.createElement('canvas'),p=plan.getContext('2d');
 plan.width=1024;plan.height=2048;
 p.fillStyle='#000';p.fillRect(0,0,1024,2048);
 p.translate(512,1024);p.scale(1024/440,2048/740);p.translate(82,0);p.globalCompositeOperation='lighter';
 function pool(x,z,col,r=6,power=.38,len=r){
   const [R,G,B]=rgb(col).map(c=>Math.round(c*255));
   const dye=a=>'rgba('+[R,G,B,a].join(',')+')';
   p.save();p.translate(x,z);p.scale(r,len);
   const g=p.createRadialGradient(0,0,0,0,0,1);
   for(const [k,v] of [[0,1],[.21,.781],[.57,.32],[.77,.086],[1,0]])g.addColorStop(k,dye(v*power));
   p.fillStyle=g;p.fillRect(-1,-1,2,2);
   p.restore()
 }
 return {pool,texture:keep(new T.CanvasTexture(plan))}
}

function cityMaterials(spec){
 const {scene,U,gl,keep,decor}=spec;
 const atlas=streetPrints(keep,spec.compact),lamps=streetLighting(keep);
 const nil=keep(new T.DataTexture(new Uint8Array([7,10,11,255]),1,1));
 nil.needsUpdate=true;
 Object.assign(U,{
   printMap:uniform(atlas.map),lightPlan:uniform(lamps.texture),lightTime:uniform(14),
   siteMid:uniform(v(-83,41,0)),siteSize:uniform(new T.Vector2(343,633)),
   siteBeam:uniform(new T.Vector2(-.507,.418)),
   siteDirect:uniform(null),siteContact:uniform(null),siteLevel:uniform(0),
   capturePass:uniform(0),oppositeDay:uniform(nil),oppositeNight:uniform(nil),
   puddles:uniform(nil),toMirror:uniform(new T.Matrix4()),wetSize:uniform(new T.Vector2()),
   busBounds:uniform(new T.Vector4(0,2000,0,2000))
 });
 const material=fragmentShader=>keep(new T.ShaderMaterial({
    userData:{localBounds:true},uniforms:U,side:T.DoubleSide,vertexShader:streetVert,fragmentShader
 }));
 const walls=material(streetSurfaces);
 // Split geometry by block, so the camera can cull whole side streets.
 function batch(builder,root=decor,mat=walls){
   const b=new StreetBatch();
   builder(b,streetFrame(b));
   return b.bake(root,mat)
 }
 Object.assign(spec,{atlas,pool:lamps.pool,material,walls,batch,nil});
}

// Capture the actual facing buildings, once by daylight and once with
// their lights on. Windows then sample these strips at the reflected ray.
function captureFronts({gl,scene,U,keep,compact}){
 const wide=compact?1792:3328,high=compact?700:1300;
 const cam=new T.OrthographicCamera(-320,320,62.5,-62.5,.1,360);
 const prev=gl.getRenderTarget(),auto=gl.autoClear;
 const oldClear=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha();
 function render(k){
   const rt=keep(new T.WebGLRenderTarget(wide,high,{depthBuffer:true,generateMipmaps:false}));
   gl.setRenderTarget(rt);gl.clear();
   U.night.value=k;
   for(const side of [-1,1]){
     const y=side<0?0:high*.5;
     cam.position.set(0,84.5,0);cam.lookAt(side,84.5,0);cam.updateMatrixWorld();
     gl.setViewport(0,y,wide,high*.5);gl.setScissor(0,y,wide,high*.5);gl.setScissorTest(true);
     gl.render(scene,cam)
   }
   gl.setScissorTest(false);
   return rt
 }
 const viewport=gl.getViewport(new T.Vector4()),scissor=gl.getScissor(new T.Vector4());
 const scissorTest=gl.getScissorTest();
 try{
   gl.autoClear=false;gl.setClearColor(0x000000,0);
   U.capturePass.value=1;
   const day=render(0),night=render(1);
   U.oppositeDay.value=day.texture;U.oppositeNight.value=night.texture;
   // Subsequent frames only need colour.
   for(const t of [day,night])t.texture.anisotropy=2;
 }finally{
   gl.setRenderTarget(prev);gl.setViewport(viewport);gl.setScissor(scissor);gl.setScissorTest(scissorTest);
   gl.setClearColor(oldClear,alpha);gl.autoClear=auto;U.capturePass.value=0;U.night.value=0
 }
}

function cityReflection({scene,U,street,keep,road,nil}){
 const camera=new T.PerspectiveCamera(),target=keep(new T.WebGLRenderTarget(1,1,{
   depthBuffer:true,stencilBuffer:false,generateMipmaps:false
 }));
 const point=v(),look=v(),normal=v(),tmp=v();
 return (gl,cam,st,clip)=>{
   // Restrict the extra pass to wet pavement, and hide the receiving
   // ground to avoid sampling from the active framebuffer.
   const wet=st.night>.04||U.rain.value;
   if(!wet||cam.position.y>70){U.puddles.value=nil;U.wetSize.value.set(0,0);return}
   const w=gl.domElement.width,h=gl.domElement.height;
   const f=min(.62,1060/w,772/h);
   target.setSize(max(1,Math.round(w*f)),max(1,Math.round(h*f)));
   camera.copy(cam);
   const {x,z}=cam.position;
   const sx=(street(x+5,z)-street(x-5,z))*.1;
   const sz=(street(x,z+7.5)-street(x,z-7.5))/15;
   point.set(x,street(x,z)+.052,z);
   normal.set(-sx,1,-sz).normalize();
   camera.position.sub(point).reflect(normal).add(point);
   cam.getWorldDirection(look);look.reflect(normal).add(camera.position);
   camera.up.copy(tmp.set(0,1,0).applyQuaternion(cam.quaternion)).reflect(normal).negate();
   camera.lookAt(look);camera.updateMatrixWorld();
   clip(cam,camera);
   U.toMirror.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   const prev=gl.getRenderTarget();
   road.visible=false;U.puddles.value=nil;U.wetSize.value.set(0,0);
   try{
     gl.setRenderTarget(target);gl.render(scene,camera)
   }finally{
     gl.setRenderTarget(prev);road.visible=true;
   }
   U.puddles.value=target.texture;U.wetSize.value.set(target.width,target.height)
   return true
 }
}
