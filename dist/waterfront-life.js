// Small articulated meshes for the two waterfronts. All coordinates are metres.
// One draw per moving assembly, with rigid or two-joint skinning. The texture
// coordinates for fur, shell grain and fabric follow the bind pose.
const Life = (()=>{
 const {sin,cos,abs,max,min,sqrt,PI}=Math,TAU=2*PI;
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>mul(a,1/(Math.hypot(...a)||1));
 const lerp=(a,b,s)=>a.map((q,i)=>q+(b[i]-q)*s);
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],zero=[0,0,0];
 function spline(points,t){
   const u=clamp(t)*(points.length-1),i=min(points.length-2,Math.floor(u)),f=u-i;
   const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)];
   return b.map((q,j)=>q+.5*f*((c[j]-a[j])+f*(2*a[j]-5*q+4*c[j]-d[j]+f*(3*(q-c[j])+d[j]-a[j]))))
 }
 function bend(M,anchor,angles,origin=anchor,scale=null){
   M.makeRotationFromEuler(new T.Euler(...angles,'YXZ'));
   if(scale)M.scale(v(...scale));
   const d=v(...origin).applyMatrix4(M);
   return M.setPosition(anchor[0]-d.x,anchor[1]-d.y,anchor[2]-d.z)
 }
 // A local +Z bone with an optional anatomical axis for its cross-section.
 function span(M,a,b,len=1,axis=Y){
   const z=sub(b,a),l=Math.hypot(...z)||1,w=mul(z,1/l),x=unit(cross(axis,w)),y=cross(w,x);
   return M.set(x[0],y[0],z[0]/len,a[0],x[1],y[1],z[1]/len,a[1],x[2],y[2],z[2]/len,a[2],0,0,0,1)
 }
 const matte=0,wet=1,chitin=2,pelt=3,eye=4,canvas=5,metal=6,skin=7,knit=8,face=9,rubber=10,scale=11;
 class Shape{
   constructor(){
     this.patches=[];this.position=[];this.paint=[];this.rig=[];this.tex=[];this.indices=[];
     this.joints=[new T.Matrix4()];this.joint=0;this.delta=null
   }
   bone(){this.joints.push(new T.Matrix4());return this.joints.length-1}
   use(j){this.joint=j;return this.joints[j]}
   set(j){return this.joints[j]}
   vertex(p,c,finish,uv=[0,0],bones=this.joint){
     const i=this.position.length/3;
     this.position.push(...p);
     this.paint.push(...rgb(c),finish);
     this.tex.push(...uv);
     if(typeof bones==='number')this.rig.push(bones,0,0);
     else this.rig.push(...bones);
     return i
   }
   grid(steps,rows,fn,color,finish=matte,loop=true){
     const stride=loop?steps:steps+1,start=this.position.length/3;
     this.patches.push({start,stride,steps,rows,loop});
     for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
       const u=i/steps,t=j/rows,k=fn(u,t);
       if(k.p)this.vertex(k.p,k.c??color,finish,k.uv??[u,t],k.bones);
       else this.vertex(k,color,finish,[u,t]);
       if(j&&i<steps){
         const a=start+(j-1)*stride+i,b=start+(j-1)*stride+(i+1)%stride;
         this.indices.push(a,b,b+stride,a,b+stride,a+stride)
       }
     }
   }
   ell(p,r,c,finish=matte,n=12,m=8,rot=null){
     const matrix=rot?new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)):null;
     this.grid(n,m,(u,t)=>{
       const a=u*TAU,h=(t-.5)*PI,k=max(.00001,cos(h));
       const q=[k*r[0]*cos(a),r[1]*sin(h),k*r[2]*sin(a)];
       return add(p,matrix?v(...q).applyMatrix4(matrix).toArray():q)
     },c,finish)
   }
   // Rotation-minimising frame along a changing radius centreline.
   tube(points,r,c,finish=matte,n=7,steps=points.length-1,axis=null){
     let x;
     const rows=[];
     for(let j=0;j<=steps;j++){
       const t=j/steps,p=spline(points,t),z=unit(sub(spline(points,t+.0005),spline(points,t-.0005)));
       let perp=cross(x||axis||(abs(z[1])>.94?X:Y),z);
       if(Math.hypot(...perp)<1e-5)perp=cross(abs(z[1])>.94?X:Y,z);
       x=x?unit(cross(z,perp)):unit(perp);
       const size=typeof r==='function'?r(t):r;
       rows.push([p,x,cross(z,x),typeof size==='number'?[size,size]:size])
     }
     this.grid(n,steps,(u,t)=>{
       const [p,x,y,k]=rows[Math.round(t*steps)];
       const q=add(p,add(mul(x,cos(u*TAU)*k[0]),mul(y,sin(u*TAU)*k[1])));
       return typeof c==='function'?{p:q,c:c(u,t)}:q
     },c,finish)
   }
   // Keep the same joints, UVs and animation at distance. Each original
   // surface can use a sparser index buffer without duplicating vertex data.
   distantIndices(minSize=.029){
     if(this.delta){
       const coarse=[];
       // Each original facial quad is four subdivided quads (8 triangles).
       for(let i=0;i<this.indices.length;i+=24){
         const p=this.indices;
         coarse.push(p[i],p[i+6],p[i+12],p[i+12],p[i+18],p[i])
       }
       return coarse
     }
     const coarse=[];
     for(const {start,stride,steps,rows,loop} of this.patches){
       const end=start+stride*(rows+1);
       let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,n=Infinity,f=-Infinity;
       for(let i=start*3;i<end*3;i+=3){
         const x=this.position[i],y=this.position[i+1],z=this.position[i+2];
         l=min(l,x);r=max(r,x);b=min(b,y);t=max(t,y);n=min(n,z);f=max(f,z)
       }
       const extent=max(r-l,t-b,f-n);
       if(extent<minSize)continue;
       const w=min(steps,max(loop?4:2,Math.round(steps*.18)));
       const h=min(rows,max(2,Math.round(rows*.235)));
       const index=(x,y)=>start+Math.round(y*rows/h)*stride+Math.round(x*steps/w)%stride;
       for(let j=0;j<h;j++)for(let i=0;i<w;i++){
         const a=index(i,j),b=index(i+1,j),c=index(i+1,j+1),d=index(i,j+1);
         coarse.push(a,b,c,a,c,d)
       }
     }
     return coarse
   }
   build(parent,U,options={}){
     const geo=new T.BufferGeometry(),attr=(k,a,w)=>geo.setAttribute(k,new T.Float32BufferAttribute(a,w));
     attr('position',this.position,3);attr('pigment',this.paint,4);attr('rig',this.rig,3);attr('uv',this.tex,2);
     if(this.delta){attr('closure',this.delta,3);attr('smileDelta',this.smile,3)}
     geo.setIndex(this.indices);geo.computeVertexNormals();
     // Smooth the seams of a UV-unwrapped face without welding its UVs.
     if(options.normals)attr('normal',options.normals,3);
     const mat=new T.ShaderMaterial({
       side:T.DoubleSide,
       uniforms:{...U,poseMatrix:uniform(this.joints),wink:uniform(0),smile:uniform(0),complexion:uniform(options.map||null),
         features:uniform(options.features||null),
         occlusion:uniform(options.shade??1),waterline:uniform(options.level??-100),ivory:uniform(options.tint??1)},
       defines:{BONE_COUNT:this.joints.length,...(U.deckCentre?{VOYAGER:1}:{}),...(U.bayGlow?{FESTIVAL:1}:{}),...(U.siteId?.value==='whiterock'?{PIER:1}:{}),...(U.lightPlan?{GRANVILLE:1}:{}),...(options.cedar?{CEDAR:1}:{}),...(this.delta?{HAS_BLINK:1}:{}),...(options.map?{FACE_UV:1}:{}),
         ...(options.wild?{TRAIL_FUR:1}:{}),...(options.feathers?{PLUMAGE:1}:{}),...(options.shellfish?{PRAWN:1}:{}),...(options.pelt?{SEAL_FUR:1}:{}),...(options.crab?{CARAPACE:1}:{}),...(options.cloth?{WORKWEAR:1}:{})},
       vertexShader:vertex,fragmentShader:GLSL+fragment
     });
     const mesh=new T.Mesh(geo,mat);
     mesh.userData.noBake=true;
     if(options.bounds)geo.boundingSphere=options.bounds;
     else if(this.joints.length>1)mesh.frustumCulled=false;
     if(options.distance){
       const geoFar=new T.BufferGeometry();
       for(const [name,attr] of Object.entries(geo.attributes))geoFar.setAttribute(name,attr);
       geoFar.setIndex(this.distantIndices(options.minSize));
       geoFar.boundingSphere=geo.boundingSphere;
       const far=new T.Mesh(geoFar,mat),lod=new T.LOD();
       far.userData.noBake=true;far.frustumCulled=mesh.frustumCulled;
       lod.addLevel(mesh,0);lod.addLevel(far,options.distance,.12);parent.add(lod)
     }else parent.add(mesh);
     // Animation callbacks retain the matrices, not the temporary JS arrays.
     if(!this.delta)this.position=this.tex=this.paint=this.rig=this.indices=this.patches=null;
     return mesh
   }
 }
 const vertex=`
   attribute vec4 pigment;
   attribute vec3 rig;
   uniform mat4 poseMatrix[BONE_COUNT];
   #ifdef HAS_BLINK
     attribute vec3 closure,smileDelta;
     uniform float wink,smile;
   #endif
   varying vec4 dye;
   varying vec3 worldP, worldN, localP;
   varying vec2 uvLife;
   void main(){
     mat4 skin=poseMatrix[int(rig.x)];
     if(rig.z>.0001)skin=skin*(1.-rig.z)+poseMatrix[int(rig.y)]*rig.z;
     vec3 p=position;
     #ifdef HAS_BLINK
       p+=wink*closure+smile*smileDelta;
     #endif
     #ifdef USE_INSTANCING
       skin=instanceMatrix*skin;
     #endif
     vec4 w=modelMatrix*skin*vec4(p,1.);
     worldN=normalize(transpose(inverse(mat3(modelMatrix*skin)))*normal);
     worldP=w.xyz;localP=position;dye=pigment;uvLife=uv;
     gl_Position=projectionMatrix*viewMatrix*w;
   }`;
 const fragment=`
   #ifdef FESTIVAL
     uniform vec4 bayGlow[6];
     uniform vec3 bayLamps[4];
   #endif
   #ifdef VOYAGER
     uniform vec3 deckCentre;
   #endif
   #ifdef GRANVILLE
     uniform sampler2D lightPlan;
   #endif
   varying vec3 worldP,worldN,localP;
   varying vec4 dye;
   varying vec2 uvLife;
   uniform float occlusion, waterline, ivory;
   #ifdef FACE_UV
     uniform sampler2D complexion;
     uniform vec4 features;
   #endif
   float grain3(vec3 v){
     return .45*N(v.xy+v.z*.24)+.55*N(v.zx+v.y*.39);
   }
   void main(){
     float d=distance(cameraPosition,worldP);
     vec3 V=normalize(cameraPosition-worldP),n=normalize(worldN);
     if(dot(V,n)<0.)n=-n;
     vec3 L=normalize(mix(vec3(.38,.79,.5),vec3(solarDir.x,.35,solarDir.y),lightMix*.86));
     vec3 albedo=dye.rgb;
     int mode=int(dye.a+.5);
     vec3 q=localP;
     float noiseFine=grain3(q*485.),noiseMid=grain3(q*86.);
     float spec=.054, gloss=23.,rim=.03,scatter=.0;
     if(mode==1){spec=.34;gloss=106.;rim=.10;}
     #ifdef CEDAR
      if(mode==14){
        // Thin strips follow the length of the hull or the paddle's shaft.
        float band=uvLife.y*17.;
        float grain=uvLife.y*267.+.15*sin(q.z*12.+band)+.22*noiseMid;
        float stripe=min(fract(band),1.-fract(band));
        float edge=1.-smoothstep(.006,.034+fwidth(band),stripe);
        float tone=.854+.174*N(vec2(floor(band),2.46))+.126*noiseFine;
        tone+=.059*cos(6.28*grain)*(1.-smoothstep(.08,.76,fwidth(grain)));
        albedo*=tone*(1.-.32*edge);
        spec=.14;gloss=58.;rim=.037;
      }
     #endif
     if(mode==4){spec=.68;gloss=145.;rim=.18;}
     if(mode==6){spec=.48;gloss=127.;rim=.22;}
     if(mode==7){spec=.099;gloss=37.;scatter=.32;albedo*=.9+.13*noiseFine+.08*noiseMid;}
     if(mode==10){spec=.18;gloss=51.;rim=.063;albedo*=.94+.12*noiseFine;}
     #ifdef FACE_UV
       albedo*=texture2D(complexion,uvLife).rgb*ivory;
       // Eyebrows and stubble follow the neutral surface through expressions.
       vec3 f=vec3(abs(q.x),q.y,q.z)*1000.;
       float h=features.y*1000.;
       float role=features.z;
       float antialias=smoothstep(.5,1.65,length(fwidth(f)));
       float strands=grain3(vec3(1.57*(f.x-.37*f.y),.37*f.y,f.z*.4));
       float pore=mix(grain3(f*1.64),.5,antialias);
       float ridgeY=role==1.?19.:15.;
       float u=clamp((f.x-10.)/44.,0.,1.);
       float b=ridgeY+5.*sin(3.32*u)-7.*pow(u,4.)+.42*sin(q.x*94.)+1.57*(strands-.5);
       float tail=(role==1.?3.4:4.65)*(.4+1.09*sqrt(max(.0,1.-u)));
       float taper=smoothstep(8.,16.,f.x)*(1.-smoothstep(43.,54.,f.x));
       float mask=smoothstep(h-18.,h+2.,f.z);
       float brow=(1.-smoothstep(tail*.22,tail,abs(f.y-b)))*mask*taper;
       float occlude=smoothstep(0.,12.,abs(f.y-b));
       albedo*=1.-.18*(1.-occlude)*mask*taper;
       vec3 hair=role==2.?vec3(.28,.24,.20):role==0.?vec3(.158,.094,.062):vec3(.074,.047,.037);
       albedo=mix(albedo,hair,brow*clamp(.398+.71*strands,.0,.97));
       vec2 eye=(f.xy-vec2(features.x*1000.,0.))/vec2(17.,6.7);
       albedo*=1.-.27*mask*(1.-smoothstep(.69,1.69,length(eye)));
       float lid=abs(eye.y-.62+.76*eye.x*eye.x);
       float lashes=(1.-smoothstep(.05,.33,lid))*(1.-smoothstep(.64,1.,abs(eye.x)));
       albedo*=1.-.49*mask*lashes;
       float lips=f.y+features.w;
       float chin=f.y+109.-.73*f.x;
       float beard=(1.-smoothstep(17.,46.,chin))*(1.-smoothstep(54.,74.,f.x));
       beard=max(beard,(1.-smoothstep(3.,8.,abs(lips-9.+.016*f.x*f.x)))*(1.-smoothstep(19.,32.,f.x)));
       beard*=smoothstep(6.,12.,abs(lips)+.001*f.x*f.x*f.x)*smoothstep(12.,54.,f.z);
       beard*=role==0.?.65:role==3.?.55:role==2.?.26:.0;
       albedo=mix(albedo,hair,beard*(.33+.7*strands+.26*(pore-.5)));
       float crease=0.;
       for(int i=0;i<3;i++){
         float fold=f.y-(27.+float(i)*6.)+1.49*cos(f.x*.13)+.55*noiseFine;
         crease+=exp(-fold*fold*1.9);
       }
       albedo*=1.-crease*mask*(1.-smoothstep(20.,49.,f.x))*(role==2.?.13:.043);
       albedo*=.884+.115*noiseFine+.117*pore;
       n=normalize(n+vec3(pore-.5,noiseFine-.5,strands-.5)*(.088+.23*beard));
       spec=.07;gloss=48.;rim=.025;scatter=.42;
     #endif
     #ifdef WORKWEAR
       if(mode==11){
         // Stagger the tiny overlapping flank scales and fade them before
         // the rows become sub-pixel at normal walking distance.
         vec2 row=q.xy*vec2(341.,366.);
         row.x+=.5*mod(floor(row.y),2.);
         float scallop=length(fract(row)-.5);
         float size=length(fwidth(row));
         float steel=(.5+.5*cos(74.*q.y+noiseMid));
         albedo*=.862+.164*noiseFine+.104*steel+.10*(1.-smoothstep(.21,.52,size))*(.27-smoothstep(.29,.43,scallop));
         n=normalize(n+.06*vec3(noiseFine-.5,noiseMid-.5,steel-.5));
         rim=.23;spec=.39;gloss=96.;
       }
       if(mode==5||mode==8){
         vec2 stitch=vec2(q.x+.57*q.z,q.y-.23*q.z);
         float pattern=mode==5?(.5+.5*sin(stitch.x*1630.)*sin(stitch.y*1240.)):
           pow(abs(sin(uvLife.x*3.141593*68.+.08*sin(q.y*342.))),.43);
         float width=length(fwidth(q));
         albedo*=(.82+.17*noiseFine+.17*noiseMid)*mix(.85+.23*pattern,1.,smoothstep(.0006,.003,width));
         spec=mode==8?.018:.089;rim=.042;gloss=mode==8?17.:33.;
       }
     #endif
     #ifdef PLUMAGE
       if(mode==13){
         vec3 barb=vec3(q.xy+vec2(.17,.26)*q.z,q.z);
         float fibre=grain3(barb*vec3(1180.,996.,93.));
         float marks=grain3(q*53.);
         albedo*=.79+.134*marks+.157*fibre+.104*noiseFine;
         albedo*=.88+.12*smoothstep(.218,.365,q.y);
         n=normalize(n+.087*vec3(noiseFine-.5,fibre-.5,noiseMid-.5));
         spec=.036;rim=.077;scatter=.13;
       }
     #endif
     #ifdef PRAWN
       if(mode==12){
         float dotting=grain3(1350.*q);
         float feathery=grain3(q*vec3(126.,376.,314.));
         float speck=smoothstep(.71,.81,dotting*.54+.46*feathery);
         albedo*=.661+.28*noiseFine+.24*feathery+.19*dotting;
         albedo=mix(albedo,vec3(1.,.86,.68),.4*speck);
         n=normalize(n+.073*vec3(dotting-.5,noiseFine-.5,feathery-.5));
         spec=.46;gloss=117.;rim=.163;scatter=.26;
       }
     #endif
     #ifdef CARAPACE
       if(mode==2){
         float mottled=grain3(q*61.)*.43+grain3(q*167.)*.57;
         float bumps=grain3(q*1485.);
         float pale=smoothstep(.64,.821,mottled*.54+noiseFine*.46);
         float speck=smoothstep(.76,.89,noiseFine);
         albedo*=.69+.38*mottled+.24*bumps;
         albedo=mix(albedo,vec3(.95,.807,.614),clamp(.85*pale+.48*speck,0.,1.));
         if(q.y>.051&&abs(q.x)<.118){
           float stain=grain3(q*23.);
           albedo=mix(albedo,albedo*vec3(.69,.73,.87),stain);
           albedo+=vec3(.056,.043,.069)*smoothstep(.51,.84,stain);
         }
         n=normalize(n+.152*vec3(bumps-.5,noiseFine-.5,grain3(q*820.+3.)-.5));
         rim=.133;spec=.34;gloss=122.;scatter=.074;
       }
     #endif
     #ifdef TRAIL_FUR
       if(mode==3){
         // Individual guard hairs in bind space, on a softer two-tone coat.
         // Retain the underfur as fine strands drop below a pixel.
         vec3 hair=vec3(q.x+.25*q.z,q.y-.29*q.z,q.z);
         float locks=grain3(61.*hair+noiseMid*.16);
         float strand=grain3(hair*vec3(1180.,1560.,145.)+locks*.52);
         float lod=1.-smoothstep(.001,.005,length(fwidth(q)));
         float tone=.68+.28*locks+.19*noiseMid+.17*noiseFine;
         albedo*=tone+(.485*strand-.235)*lod;
         n=normalize(n+vec3(.19*(strand-.5),.11*(noiseFine-.5),.08*(locks-.5))*lod);
         spec=.026;gloss=9.;rim=.085;scatter=.16;
       }
     #endif
     #ifdef SEAL_FUR
       if(mode==3){
         // Spots and short wet guard hairs vary in size along the spine.
         float large=grain3(q*28.+1.33);
         float grainP=grain3(q*151.);
         float band=smoothstep(-.22,.13,q.z);
         float flecks=mix(grain3(q*35.+grainP*.063),grain3(q*62.+grainP*.042),band);
         float spot=smoothstep(.58,.737,flecks*.72+large*.28+.106*(grainP-.5));
         float salt=smoothstep(.625,.79,.45*noiseMid+.55*grainP);
         vec3 fur=vec3(q.x+.36*q.y+.15*q.z,q.y+.097*q.z,q.z);
         float hair=grain3(fur*vec3(1260.,1388.,248.)+noiseFine*.094);
         float lightEnds=smoothstep(.048,.134,q.z);
         albedo=mix(albedo,albedo*vec3(.38,.42,.47),spot*(1.-.68*lightEnds));
         albedo=mix(albedo,vec3(.83,.765,.663),(.16*salt+.13*large)*(1.-lightEnds));
         albedo*=.49+.22*large+.32*hair+.21*noiseFine+.17*grainP;
         float muzzle=smoothstep(.114,.157,q.z);
         float lip=.083-.016*pow(clamp(abs(q.x)/.063,0.,1.),.71);
         float seam=(1.-smoothstep(.0004,.0036,abs(q.y-lip)))*(1.-smoothstep(.047,.062,abs(q.x)));
         float split=(1.-smoothstep(.0,.0027,abs(q.x)))*smoothstep(.080,.085,q.y)*(1.-smoothstep(.105,.111,q.y));
         albedo*=1.-muzzle*(.62*max(seam,split)+.27*(1.-smoothstep(.003,.019,abs(q.y-lip))));
         albedo*=1.-.28*smoothstep(.121,.165,q.z)*(1.-smoothstep(.0,.055,abs(q.x)))*smoothstep(.098,.118,q.y);
         albedo*=.63+.37*smoothstep(-.043,.055,worldP.y-waterline);
         n=normalize(n+.14*vec3(noiseFine-.5,hair-.5,grainP-.5));
         spec=.12+.26*hair;gloss=114.;rim=.128;scatter=.14;
       }
     #endif
     float diffuse=dot(n,L),edge=pow(1.-max(0.,dot(n,V)),3.);
     vec3 H=normalize(V+L);
     float highlight=pow(max(0.,dot(n,H)),gloss);
     vec3 bounce=mix(vec3(.405,.442,.48),vec3(.70,.776,.83),n.y*.5+.5);
     float soft=max(0.,(diffuse+scatter)/(1.+scatter));
     float direct=(1.-.7*haze)*(1.-.48*lightMix);
     vec3 c=albedo*(bounce+vec3(.452,.391,.324)*soft*direct+.048);
     c+=mix(vec3(.52,.73,.85),albedo,.15)*rim*edge;
     c+=spec*highlight*vec3(1.,.935,.84)*direct;
     if(mode==4){
       vec3 ref=reflect(-V,n);
       c+=vec3(.18,.233,.265)*(.16+.84*edge)*smoothstep(-.13,.47,ref.y);
       c+=vec3(.65,.73,.76)*smoothstep(.981,.995,dot(ref,normalize(vec3(-.62,.78,.39))));
     }
     c*=occlusion;
     vec3 result=grade(c,d,worldP.y);
     #ifdef PIER
       vec3 pierKey=pierLampVector(worldP);
       float wrap=.25+.75*max(.0,dot(n,normalize(pierKey)));
       float energy=smoothstep(.055,.59,night)*max(0.,normalize(pierKey).y);
       result+=vec3(1.05,.621,.316)*energy*(.055+albedo)*wrap/(.55+.061*dot(pierKey,pierKey));
     #endif
     #ifdef FESTIVAL
       vec3 spill=vec3(0.);
       for(int j=0;j<4;j++){
         vec3 dir=bayLamps[j]-worldP;
         float lambert=.17+.83*max(.0,dot(n,normalize(dir)));
         spill+=lambert*vec3(1.26,.628,.256)/(.51+.764*dot(dir,dir));
       }
       vec3 bounceLight=vec3(0.);
       for(int j=0;j<6;j++)bounceLight+=bayGlow[j].rgb;
       float key=max(.0,dot(n,normalize(vec3(-.82,.48,.17))));
       result+=night*(albedo*spill+min(vec3(.66),bounceLight)*(.36*edge+.27*key)*(.25+albedo));
     #endif
     #ifdef VOYAGER
       // Deck 12 lights travel with the liner. Only passengers in its
       // observation lounge receive the warm ceiling and pendant light.
       vec3 p=worldP-deckCentre;
       vec2 localXZ=vec2(dot(p.xz,vec2(.8819,-.4714)),dot(p.xz,vec2(.4714,.8819)));
       if(abs(localXZ.x)<10.51&&abs(localXZ.y)<6.66&&p.y>-.1&&p.y<3.35){
         vec3 key=vec3(-.4714*(localXZ.y-3.61),2.84-p.y,-.8819*(localXZ.y-3.61));
         float side=.47+.53*max(.0,dot(n,normalize(key)));
         float warmth=(.52+.29*exp(-.255*(localXZ.y-3.6)*(localXZ.y-3.6)))*side;
         result+=(.111+.9*night)*vec3(1.,.746,.514)*warmth*(albedo+.094*edge+.035)*occlusion;
       }
     #endif
     #ifdef GRANVILLE
       // Sidewalk and marquee spill follows the actor past each lamp.
       vec2 st=(worldP.xz-vec2(-82.,0.))/vec2(440.,740.)+.5;
       vec3 pool=texture2D(lightPlan,vec2(st.x,1.-st.y)).rgb;
       float falloff=.52+.48*max(0.,dot(n,normalize(vec3(-.48*sign(worldP.x),.798,.24))));
       result+=night*(albedo*(vec3(.117,.068,.043)+.92*pool*falloff)+.075*pool*edge)*occlusion;
     #endif
     gl_FragColor=vec4(result,1.);
   }`;
 return {Shape,add,sub,mul,cross,unit,lerp,spline,bend,span,X,Y,Z,zero,matte,wet,chitin,pelt,eye,canvas,metal,skin,knit,face,rubber,scale}
})();
