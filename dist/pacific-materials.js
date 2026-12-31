// A single draw per static sector. UVs remain available for decals or
// architectural units. Finish and a per-panel variation travel separately.
const finishBC={paint:0,glass:1,alloy:2,lamp:3,print:4,water:5,stone:6,
  beacon:7,leaf:8,sail:9,cabin:10,cedar:11,snow:12,skin:13,asphalt:14,sand:15,block:16,meadow:17,deck:18,wet:19,plumage:20,orca:21,pelt:22,baleen:23};
class PacificBatch extends Batch{
 constructor(){super();this.finish=[];this.use()}
 use(k='paint',f=0){this.kind=finishBC[k]??k;this.factor=f;return this}
 point(...args){this.finish.push(this.kind,this.factor);return super.point(...args)}
 // Indexed loft, with tangent normals on both sides of the seam. A section
 // function can return either one point or [point, colour] for painted bands.
 patch(nx,ny,fn,tint,wrap=false){
   const start=this.vertices.length/3;
   const rows=[];
   for(let j=0;j<=ny;j++){
     const row=[];
     for(let i=0;i<=nx;i++){
       const q=fn(i/nx,j/ny,i,j);
       row.push(Array.isArray(q[0])?q:[q,tint])
     }
     rows.push(row)
   }
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     const k=start+i+j*(nx+1),[p,c]=rows[j][i],a=rows[j][i?i-1:wrap?nx-1:0][0];
     const b=rows[j][i===nx?wrap?1:nx:i+1][0],d=rows[max(0,j-1)][i][0],e=rows[min(ny,j+1)][i][0];
     const n=this.faceN([0,0,0],[b[0]-a[0],b[1]-a[1],b[2]-a[2]],[e[0]-d[0],e[1]-d[1],e[2]-d[2]]);
     this.point(p,c||tint,i/nx,j/ny,n);
     if(i&&j)this.ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
   }
   return this
 }
 ell(x,y,z,rx,ry,rz,c,n=14,m=9,a=0){
   const ca=cos(a),sa=sin(a);
   return this.patch(n,m,(u,t)=>{
     const phi=PI*(t-.5)*.99996,X=cos(phi)*rx*cos(TAU*u),Z=cos(phi)*rz*sin(TAU*u);
     return [x+ca*X-sa*Z,y+ry*sin(phi),z+ca*Z+sa*X]
   },c,true)
 }
 tile(a,b,c,d,col,uv=[0,0,1,1],top=col){
   const [s,t,S,T]=uv,n=this.faceN(a,b,c),i=this.point(a,col,s,t,n);
   this.point(b,col,S,t,n);this.point(c,top,S,T,n);this.point(d,top,s,T,n);
   this.ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 bake(parent,material){
   const m=super.bake(parent,material);
   if(m)m.geometry.setAttribute('finish',new T.Float32BufferAttribute(this.finish,2));
   return m
 }
}
function pacificPaint(S){
 const {U,keep}=S;
 const signs=streetPrints(keep,true);
 S.signs=signs;
 const vertex=worldVert.replace('void main(){','attribute vec2 finish; varying vec2 surface; void main(){surface=finish;');
 const fragment=GLSL+siteLight+`
 varying vec3 wp,hue,vNormal;varying vec2 coord,surface;
 uniform sampler2D ink;
 float hashF(vec2 p){return fract(43.23*fract(.1031*p.x+.5247*p.y)*fract(.1137*p.y-.532*p.x+13.112));}
 float seam(vec2 p,float w){
   vec2 d=abs(fract(p+.5)-.5);
   vec2 t=fwidth(p)+.0002;
   vec2 close=1.-smoothstep(vec2(w)-t*.51,vec2(w)+t*.51,d);
   close*=1.-smoothstep(vec2(.12),vec2(.7),t);
   return max(close.x,close.y);
 }
 void main(){
   float k=floor(surface.x+.5),f=surface.y,range=distance(cameraPosition,wp);
   vec3 Nw=normalize(vNormal+.000001),V=normalize(cameraPosition-wp);
   if(dot(Nw,V)<0.)Nw=-Nw;
   vec3 L=normalize(vec3(siteBeam.x,1.,siteBeam.y)),r=reflect(-V,Nw);
   float fx=max(0.,dot(L,Nw)),back=max(0.,-dot(L,Nw)),sky=Nw.y*.5+.5;
   vec2 p=wp.xz+wp.y*vec2(.83,1.25);
   float fres=pow(1.-clamp(dot(Nw,V),0.,1.),4.);
   float glossy=0.,lit=siteSun(wp+Nw*.052),ao=siteAO(wp,range);
   float dark=smoothstep(.056,.75,night+.17*lightMix);
   vec3 base=hue,glow=vec3(0.);
   vec3 air=mix(vec3(.794,.881,.924),vec3(.21,.49,.739),smoothstep(.035,.86,r.y));
   air=mix(vec3(.095,.198,.222),air,smoothstep(-.163,.145,r.y));
   float sunGain=1.-haze*.65;
   if(k==0.){
     glossy=.20+f;
     base*=.985+.032*N(p*44.);
   }else if(k==1.||k==10.){
     vec2 a=coord;
     float blind=hashF(floor(a)+floor(f*72.));
     float stack=smoothstep(-.05,.09,r.y-.082-.075*sin(r.x*12.));
     float smudge=.72+N(83.*r.xz+wp.y*.017)*.37;
     vec3 mirror=mix(vec3(.126,.217,.247)*smudge,air,stack);
     mirror+=vec3(.25,.245,.217)*smoothstep(.51,.64,fnoise(r.xz*66.+r.y*28.))*stack;
     base=mix(base,mirror,clamp(.36+.6*fres,0.,.965));
     if(k==10.){
       vec2 cell=fract(a);
       float room=1.-seam(a,.06);
       float curtain=.5+.5*smoothstep(.14,.25,abs(cell.x-.5));
       base*=.64+.38*blind;
       base=mix(vec3(.145,.172,.195),base,room);
       glow+=mix(vec3(.64,.838,1.),vec3(1.,.704,.368),fract(blind*21.))*
          (.32+.97*blind)*curtain*room*step(.48,blind)*dark*(.73+.27*cell.y);
     }
     glossy=.78;
   }else if(k==2.){
     base=mix(base,air,.293+.31*fres);
     glossy=.84;
   }else if(k==3.||k==7.){
     glow=base*(.04+dark*1.74+f)*(k==7.?.2+1.94*pow(max(0.,cos(5.09*timeWind+f)),24.):1.);
   }else if(k==4.){
     vec4 g=texture2D(ink,coord);
     if(g.a<.39)discard;
     base*=g.rgb;glow+=base*f*(.085+.89*dark);
   }else if(k==5.){
     float r1=N(p*1.85+timeWind*vec2(.51,.17));
     float r2=N(p*vec2(3.,5.)-timeWind*.59);
     base*=.94+.25*(r1+r2-.85);
     base=mix(base,air,.13+.61*fres);
     base+=.29*smoothstep(.938,1.,1.-abs(r1-r2))*(.1+r1);
     glossy=.35;
   }else if(k==6.||k==14.||k==15.){
     float grain=N(p*83.4)-.5;
     base*=.97+.128*grain+.125*(N(p*12.3)-.45)+.112*(fnoise(p*.43)-.51);
     if(k==6.&&f>0.){
       vec2 xy=p*vec2(.84,1.53)*f;
       xy.x+=.5*mod(floor(xy.y),2.);
       base*=.895+.147*hashF(floor(xy));
       base*=1.-.24*seam(xy,.009);
     }
     if(k==15.){
       float swash=.41+.59*smoothstep(1.08,2.39,wp.y);
       base*=swash+.053*sin(p.y*38.+5.*sin(p.x*2.)+N(p*.7)*6.);
       glossy=.6*(1.-swash);
     }else glossy=.03+rain*.61;
   }else if(k==8.){
     base*=.88+.24*N(p*6.);
     base=mix(base,base*vec3(1.58,.676,.291),autumn*.73*(1.-f));
     base=mix(base,vec3(.836,.882,.915),ice*.6*max(0.,Nw.y+.06));
     fx+=back*.66;
   }else if(k==9.){
     vec2 a=coord;
     float pleat=.99+.024*sin(a.x*57.+2.*a.y);
     base*=pleat*(1.-.132*seam(a*vec2(6.,2.),.006));
     base*=.884+.132*sqrt(clamp(a.y,0.,1.));
     fx+=.53*back;
     glow+=dark*mix(vec3(.089,.408,1.),vec3(.99,.096,.181),
       .5+.5*sin(f+timeWind*.356))*(.55+.72*(1.-a.y));
   }else if(k==11.){
     float wood=N(vec2(p.x+p.y*.19,p.y*22.)*1.9);
     base*=.882+.21*wood+.066*N(p*32.);
   }else if(k==12.){
     base*=.961+.079*N(p*19.);
     glossy=.135;
   }else if(k==16.){
     vec2 offset=abs(fract(coord)-.5);
     vec2 edge=fwidth(coord)+.001;
     vec2 amount=1.-smoothstep(vec2(.319)-edge*.51,vec2(.316)+edge*.54,offset);
     float dice=hashF(floor(coord)+floor(f*418.));
     float win=amount.x*amount.y;
     base=mix(base,air*(.171+.51*dice),win);
     base*=.871+.118*N(p*4.);
     glow=vec3(1.,.732,.431)*win*dark*step(.481,dice)*(.28+.82*dice);
   }else if(k==17.){
     float tufts=fnoise(p*.69)+.35*N(p*4.);
     base=mix(vec3(.206,.31,.146),base,smoothstep(.27,1.0,tufts));
     base*=.74+.44*N(p*13.);
     base=mix(base,vec3(.86,.911,.97),ice*.71);
   }else if(k==18.){
     vec2 plank=vec2(.8819*wp.x-.4714*wp.z,.4714*wp.x+.8819*wp.z);
     float row=floor(plank.y*6.5);
     float tone=hashF(vec2(row,5.17));
     float grain=N(vec2(plank.x*1.523,plank.y*106.172));
     base*=.838+.167*tone+.161*grain;
     // Use a physical joint width on both axes. Planks are much longer
     // than wide, so one normalized UV width would leave dark end blocks.
     vec2 unit=vec2(.147,6.5),uv=(plank+vec2(8.*tone,0.))*unit;
     vec2 ds=abs(fract(uv+.5)-.5)/unit;
     vec2 df=max(vec2(.0001),fwidth(plank));
     vec2 joint=(1.-smoothstep(vec2(.0032)-df*.5,vec2(.0032)+df*.5,ds))*min(vec2(1.),vec2(.009)/df);
     base*=1.-.42*max(joint.x,joint.y);
   }else if(k==19.){
     vec2 q=vec2(.94*wp.x-.341*wp.z,.341*wp.x+.94*wp.z);
     vec2 puddle=q*vec2(.91,1.27);
     vec2 pos=fract(puddle)-.5;
     float drop=fract(.68*timeWind+hashF(floor(puddle)));
     float rings=cos((length(pos)-.49*drop)*73.)*(1.-drop)*(1.-smoothstep(.02,.5,abs(length(pos)-.475*drop)));
     float wet=clamp(.26+.64*N(q*.86)+.07*rings,0.,1.);
     base*=.89+.083*N(q*54.)-.44*wet;
     base*=1.-.51*seam(q*vec2(.57,.83),.009);
     base=mix(base,air,(.54*fres+.18)*wet);
     vec3 tint=mix(vec3(.082,.601,.882),vec3(.93,.192,.353),.5+.48*sin(f*5.+timeWind*1.22));
     glow+=tint*(.141+.136*rings+.148*fres)*wet*dark;
     glossy=.29+.47*wet;
   }else if(k==20.){
     // Fine radiating barbs, softened by derivatives at a distance.
     vec2 uv=coord;
     float shaft=abs(uv.x-.5);
     float barb=uv.y*31.-shaft*9.21;
     float visible=1.-smoothstep(.22,.68,fwidth(barb));
     base*=.98+.124*cos(6.283*barb)*visible+.113*(1.-smoothstep(.008,.058,shaft));
     base*=1.+.031*N(coord*85.)+.156*fres;
     fx+=back*.167;
     glossy=.072;
   }else if(k==22.){
     // Two layers of directional guard hairs over the clumped undercoat.
     // Body UVs move with the animal, including its head and ear flaps.
     vec2 uv=coord*vec2(1.,1.33);
     float fur=N(uv*vec2(172.,34.))*.657+N(uv*vec2(362.,48.))*.343;
     float clump=fnoise(uv*vec2(24.,17.));
     float sheen=clamp(fres*.57+.21*sky,0.,1.);
     base*=.624+.476*clump+.312*fur;
     base+=vec3(.31,.238,.176)*sheen*(.3+fur);
     fx+=back*.113;
     glossy=.078+.44*f;
   }else if(k==13.||k==21.||k==23.){
     if(k==21.){
       // Both white eye patches, lower jaw and saddle share the same
       // interpolated body coordinates. Avoid painted steps at mesh edges.
       float t=coord.y,q=sin(6.2831853*coord.x);
       float x=(t-.3271)/.0368;
       float eye=length(vec2(x,(q-.229-.081*x)/.218));
       float saddle=length(vec2((t-.563+.041*(q-.81))/.064,(q-.888)/.427));
       float band=smoothstep(.537,.555,t-.065*(1.-q));
       float chin=q+.156+.523*smoothstep(.115,.319,t)-.495*exp(-pow(abs(t-.579)*22.,2.));
       float c=fwidth(chin)*.83+.004,e=fwidth(eye)*.81+.006;
       float white=max(1.-smoothstep(-c,c,chin),1.-smoothstep(1.-e,1.+e,eye));
       base=mix(base,vec3(.557,.633,.664),band*(1.-smoothstep(.77,1.079,saddle))*.879);
       base=mix(base,vec3(.984,.979,.933),white);
     }
     if(k==23.){
       float q=sin(6.2831853*coord.x),t=coord.y;
       float ventral=smoothstep(.238,.86,-q)*(1.-smoothstep(.35,.603,t));
       float fold=cos(201.06*coord.x+t*1.36);
       vec2 uv=coord*vec2(94.,138.);
       float spots=smoothstep(.61,.79,fnoise(uv)+N(uv*4.)*.086);
       base*=1.+ventral*(.19*fold-.179);
       base=mix(base,vec3(.819,.873,.849),.46*spots*(.75+.25*ventral));
     }
     float shine=clamp(.025+fres*.76,0.,.91);
     base=mix(base,air,shine);
     base+=.028*(N(coord*134.)-.5);
     glossy=.91;
   }
   float glint=pow(max(0.,dot(L,r)),57.);
   vec3 ambient=vec3(.405,.486,.615)*(.8+.53*sky);
   vec3 sun=vec3(.596,.538,.453)*(.074+.996*fx)*lit;
   vec3 color=base*(ambient+sun*sunGain+vec3(.123,.097,.075)*(1.-sky))*ao;
   color+=vec3(1.,.913,.757)*glint*lit*glossy*sunGain;
   color=mix(color,air*base*.38+color*.79,glossy*fres);
   color=grade(color,range,wp.y);
   color+=glow*exp(-range*(density*.71+.00164*haze));
   gl_FragColor=vec4(color,1.);
 }`;
 S.paint=keep(new T.ShaderMaterial({userData:{localBounds:true},uniforms:{...U,ink:uniform(signs.map)},side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment}));
 S.batch=()=>new PacificBatch();
 // Place coloured light halos at the actual luminaires. Depth testing
 // keeps a lamp hidden when a walk takes the camera around a corner.
 const beads=[],tints=[];
 S.halo=(x,y,z,r=.7,color=0xffbf6f)=>{beads.push(x,y,z);tints.push(...rgb(color),r)};
 S.flushLights=()=>{
   if(!beads.length)return;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(beads,3));
   geo.setAttribute('emitter',new T.Float32BufferAttribute(tints,4));
   const viewport=uniform(1400),shader=new T.ShaderMaterial({uniforms:{...U,viewport},
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`uniform float night,lightMix,viewport;attribute vec4 emitter;varying vec4 light;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         float d=max(.2,-p.z);
         float size=viewport*emitter.w/d;
         light=vec4(emitter.rgb,clamp(.012+.32*lightMix+1.12*night,0.,1.)*smoothstep(.45,5.1,size));
         gl_Position=projectionMatrix*vec4(p.xy,p.z+.126,1.);
         gl_PointSize=clamp(size,2.,204.);
       }`,
     fragmentShader:`varying vec4 light;void main(){
       vec2 q=gl_PointCoord-.5;
       float r=dot(q,q);
       float glint=(.418*exp(-23.*r)+.749*exp(-143.*r));
       gl_FragColor=vec4(light.rgb,glint*light.a);
     }`
   });
   const m=new T.Points(geo,shader);m.renderOrder=26;S.decor.add(m);
   m.onBeforeRender=(gl,scene,cam)=>{viewport.value=gl.domElement.height*cam.projectionMatrix.elements[5]*.5}
 };
 S.group=(x=0,y=0,z=0,yaw=0,parent=S.decor)=>{
   const group=new T.Group();group.position.set(x,y,z);group.rotation.y=-yaw;parent.add(group);return group
 };
 S.mount=(batch,parent=S.decor,dynamic=false)=>{
   const m=batch.bake(parent,S.paint);
   if(m&&dynamic)m.userData.noBake=true;
   return m
 };
 S.sign=(g,text,x,y,z,w,h,yaw=0,background='#15455a',ink='#faf5e4',glow=.69)=>{
   const rect=signs.label(text,ink,'bold sans-serif',4,background,Math.ceil(clamp(148*w/h,224,911)),132);
   const pt=bcFrame(x,z,yaw);
   g.use('print',glow).tile(pt(-w/2,y-h/2,0),pt(w/2,y-h/2,0),pt(w/2,y+h/2,0),pt(-w/2,y+h/2,0),0xffffff,rect);
   g.use()
 };
 // Soft ellipses on the actual supporting surface, independent of sun direction.
 const shadow=keep(new T.ShaderMaterial({depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:worldVert,fragmentShader:`varying vec3 hue;varying vec2 coord;void main(){
     vec2 p=coord*2.-1.;float a=max(0.,1.-dot(p,p));gl_FragColor=vec4(.016,.028,.041,a*a*hue.r);}`}));
 // Combine small moving contact shadows into a single draw for each parent.
 S.contactSheet=parent=>{
   const g=new Batch();
   function place(x,y,z,w,h,alpha=.35,angle=0){
     const P=bcFrame(x,z,angle);
     g.quad(P(-w,y,-h),P(w,y,-h),P(w,y,h),P(-w,y,h),[alpha,0,0])
   }
   place.finish=()=>{const obj=g.bake(parent,shadow);if(obj)obj.userData.noBake=true};
   return place
 };
 S.shadow=(x,y,z,w,h,a=.34,angle=0,parent=S.decor)=>{
   const batch=new Batch(),P=bcFrame(x,z,angle);
   batch.quad(P(-w,y+.016,-h),P(w,y+.016,-h),P(w,y+.016,h),P(-w,y+.016,h),[a,0,0]);
   return batch.bake(parent,shadow)
 }
}
function bcFrame(x,z,a=0){
 const c=cos(a),s=sin(a);
 return (u,h,w)=>[x+c*u-s*w,h,z+s*u+c*w]
}
function bcFace(a,b){return atan2(b[0]-a[0],a[2]-b[2])}
function bcLook(eye,aim,k=1){
 return [v(...eye),bcFace(eye,aim),atan2(aim[1]-eye[1],Math.hypot(aim[0]-eye[0],aim[2]-eye[2])),k]
}
function bcAngle(a,b,t){return a+atan2(sin(b-a),cos(b-a))*t}
function bcRibbon(g,points,w,c,thickness=0){
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],u=b[0]-a[0],v=b[2]-a[2],d=Math.hypot(u,v);
   if(d<.001)continue;
   const pt=(p,s,y=0)=>[p[0]-v*w*.5*s/d,p[1]+y,p[2]+u*w*.5*s/d];
   g.quad(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),c);
   if(thickness)for(const s of [-1,1])g.quad(pt(a,s,-thickness),pt(b,s,-thickness),pt(b,s),pt(a,s),shade(c,.425),shade(c,.846))
 }
}
function bcFence(g,a,b,h=1.13,pitch=2.6,col=0xaebcc0,rails=3){
 const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/pitch));
 const pt=(i,y)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)+y,mix(a[2],b[2],i/n)];
 g.use('alloy');
 for(let i=0;i<=n;i++)g.rod(pt(i,0),pt(i,h),.036,col,.032,4);
 for(let j=1;j<=rails;j++)g.rod(pt(0,h*j/rails),pt(n,h*j/rails),j===rails?.043:.014,col,j===rails?.043:.014,4);
 g.use()
}
function bcWalkLine(points){
 const distance=[0];
 for(let i=1;i<points.length;i++)distance.push(distance[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const length=distance.at(-1);
 // Join the left/right edges continuously at sharp corners.
 const normals=points.map(([x,z],i)=>{
   const [a,b]=points[max(0,i-1)],[u,v]=points[min(points.length-1,i+1)];
   const p=Math.hypot(x-a,z-b)||1,q=Math.hypot(u-x,v-z)||1;
   const dx=(x-a)/p+(u-x)/q,dz=(z-b)/p+(v-z)/q;
   const k=1/max(.001,Math.hypot(dx,dz));return [-dz*k,dx*k]
 });
 function at(m,side=0){
   m=clamp(m,0,length);let i=1;
   while(i<distance.length-1&&m>distance[i])i++;
   const [x,z]=points[i-1],[X,Z]=points[i],d=distance[i]-distance[i-1]||1,t=(m-distance[i-1])/d;
   const l=normals[i-1],r=normals[i];
   return [mix(x,X,t)+mix(l[0],r[0],t)*side,mix(z,Z,t)+mix(l[1],r[1],t)*side]
 }
 function project(x,z){
   let best=1e9,s=0,off=0;
   for(let i=1;i<points.length;i++){
     const [X,Z]=points[i-1],u=x-X,v=z-Z,a=points[i][0]-X,b=points[i][1]-Z,den=a*a+b*b||1;
     const f=clamp((u*a+v*b)/den);
     const dd=(u-f*a)**2+(v-f*b)**2;
     if(dd<best){best=dd;s=mix(distance[i-1],distance[i],f);off=(v*a-u*b)/Math.sqrt(den)}
   }
   return {s,off,d:Math.sqrt(best)}
 }
 return {at,length,project,distance,points}
}
