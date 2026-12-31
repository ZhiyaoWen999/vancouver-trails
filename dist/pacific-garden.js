// Queen Elizabeth Park. The fountain is a short side trip on the reservoir
// plaza east of the conservatory. The show is an original simulation.
function bcFountain(S,g){
 const x=32.36,z=53.021,y=126.68,P=bcFrame(x,z,-.348);
 const top=(u,w,h=0)=>P(u,y+h,w);
 const deck=[[ -23,-17],[10,-19.74],[26,-9],[23,16],[8,22],[-19,18],[-25,8]];
 bcPlatform(g.use('stone',.4),deck.map(([u,w])=>{const [X,,Z]=top(u,w);return [X,Z]}),y-1.55,y,0xb5b1a7);
 const marks=[];
 // The paving continues right through the jets. Low fixtures sit flush
 // with the stone rather than protruding into the walkable part of the plaza.
 for(let j=-5;j<=5;j++){
   const q=j*1.628;
   const n=10-2*Math.floor(abs(j)*.8);
   const h=2.266*n*.535;
   const col=j%2?0x778280:0x9a9f98;
   g.use('wet',j*.43).box(...top(0,q,-.006),h*2,.06,1.628,col,-.348);
   for(let i=0;i<n;i++){
     const w=2.244*(i-(n-1)/2),[X,Y,Z]=top(w,q,.075),key=marks.length;
     g.use('alloy').rod([X,Y-.098,Z],[X,Y,Z],.263,0x415255,.261,11,true);
     g.use('lamp',.136).rod([X,Y,Z],[X,Y+.019,Z],.159,0xacdfde,.14,7,true);
     marks.push([X,Y+.015,Z,Math.hypot(w,q),atan2(w,q),hash(key,721)]);
     if((j+i)%4===0)S.halo(X,Y+.204,Z,2.842,0x78eeff)
   }
 }
 for(const side of [-1,1])for(let j=-2;j<=2;j++){
   const u=8.611*j,[X,Y,Z]=top(u,side*14.347,.013);
   if(side===1&&j>0||side===-1&&j===-1)continue;
   g.use('stone').box(X,Y+.207,Z,5.34,.462,1.77,0x847c71,-.348);
   g.use('cedar').box(X,Y+.477,Z,5.524,.126,1.886,0x9b7358,-.348);
   for(let k=0;k<4;k++)g.use('alloy').box(...top(u,side*14.347+.44*k-.672,.567),5.526,.027,.047,0x443d32,-.348)
 }
 for(let j=0;j<17;j++){
   const a=(j+.197)*TAU/17;
   if(cos(a)<-.17&&sin(a)<.66)continue;
   const [u,,w]=top(24*cos(a),19*sin(a)),h=S.base(u,w);
   S.tree(u,min(h,y)-.157,w,5.516+2.974*hash(j,578),j%3===0);
   S.crown(u,y+.752,w,4.87,1.887,0x496132,false,true)
 }
 // The pedestrian spur links the dome entrance and the north edge of the pad.
 const spur=S.jetTrail;
 bcGardenWalk(g,spur,(u,v)=>S.ground(u,v)+.042,2.19,0xb6ad9a);
 for(let i=0;i<6;i++){
   const [u,v]=spur.at(6.6+3.984*i,i%2?-3.436:3.721);
   const h=S.ground(u,v);
   g.use('alloy').rod([u,h-.134,v],[u,h+.91,v],.119,0x25323d,.121,10,true);
   g.use('lamp',.141).rod([u,h+.637,v],[u,h+.787,v],.123,0xffe6a1,.124,9);
   S.halo(u,h+.71,v,1.32,0xfddb87)
 }
 const count=S.compact?99:176,base=[],wave=[],spare=[];
 for(const [x,y,z,r,a,s] of marks){
   for(let i=0;i<count;i++){
     base.push(x,y,z);wave.push(r,a,s);spare.push((i+.5)/count,hash(i,s*165),hash(i+s*39,5432))
   }
 }
 const geom=new T.BufferGeometry();
 for(const [key,d] of [['position',base],['wave',wave],['spray',spare]])geom.setAttribute(key,new T.Float32BufferAttribute(d,3));
 const show=uniform(new T.Vector4(0,0,0,0)),viewport=uniform(680);
 // Each thin stream rises from its nozzle before breaking into drops.
 // Sample the same launch time for the column and the free-falling spray.
 const head=`
   uniform vec4 show;uniform float night;attribute vec3 wave,spray;
   varying vec4 tint;
   float jetPressure(float t,float r,float a){
      float phase=show.y<.5?sin(r*.87-3.17*t):show.y<1.5?sin(a*3.+t*3.27):cos(a)*sin(t*3.41)+cos(t*4.19+r*.6);
      float h=clamp(.46+(.54+.48*phase)*(6.7-.477*r),.44,8.4);
      if(show.y>1.5)h+=.446*cos(t*7.-a*4.);
      return h+show.z*3.86*exp(-r*.107);
   }
   vec3 jetColour(float a,float t){
      return mix(vec3(.965,.992,1.),mix(vec3(.12,.79,1.),vec3(.973,.272,.401),.5+.5*sin(a+2.4*t)),night);
   }`;
 const streams=new T.BufferGeometry(),columns=[],intensity=[],axis=[],triangles=[];
 const n=S.compact?11:20;
 for(const [x,y,z,r,a,s] of marks)for(let j=0;j<=n;j++){
   const k=columns.length/3;
   for(let d of [-1,1]){columns.push(x,y,z);axis.push(r,a,s);intensity.push(j/n,d,s)}
   if(j)triangles.push(k-2,k-1,k,k-1,k+1,k)
 }
 for(const [name,data] of [['position',columns],['wave',axis],['spray',intensity]])streams.setAttribute(name,new T.Float32BufferAttribute(data,3));
 streams.setIndex(triangles);
 const pillars=new T.Mesh(streams,new T.ShaderMaterial({
   uniforms:{...S.U,show},side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false,
   vertexShader:head+`void main(){
     float age=spray.x*.539,t=show.x-age,a=wave.y;
     float v0=sqrt(19.62*max(.11,jetPressure(t,wave.x,a)));
     float h=max(0.,age*(v0-4.905*age));
     float f=clamp(h/3.+age,.0,1.);
     vec4 p=modelViewMatrix*vec4(position+vec3(age*.069,h,-.108*age),1.);
     p.x+=spray.y*(.027+.03*f+.013*sin(wave.z+show.x*34.+11.*age));
     gl_Position=projectionMatrix*p;
     tint=vec4(jetColour(a,t)*1.05,(.942-.22*f)*(1.-smoothstep(.19,.538,age)));
   }`,
   fragmentShader:`varying vec4 tint;void main(){gl_FragColor=tint;}`
 }));
 pillars.renderOrder=13;pillars.frustumCulled=false;pillars.userData.noBake=true;S.decor.add(pillars);
 const mist=new T.Points(geom,new T.ShaderMaterial({
   uniforms:{...S.U,show,viewport},transparent:true,depthWrite:false,
   vertexShader:head+`uniform float viewport;
    void main(){
      float age=2.96*fract(spray.x+show.x/2.96+wave.z*.415);
      float t=show.x-age,r=wave.x,a=wave.y;
      float h=jetPressure(t,r,a);
      // Free fall with g=9.81 m/s². Vary individual drop heights within
      // each plume and broaden the base as the particles fall back down.
      float v0=sqrt(19.62*max(.11,h)*(.84+.238*spray.y));
      float angle=spray.z*6.283185;
      float spin=angle+age*(1.7+spray.z);
      float Y=age*(v0-4.905*age);
      float drift=(.024+age*.235+.009*h)*spray.y;
      vec3 p=position+vec3(cos(spin)*drift+age*.069,Y,sin(spin)*drift-.108*age);
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;gl_PointSize=clamp(viewport*(.061+.084*spray.z)/max(.21,-q.z),1.,36.);
      vec3 colour=jetColour(a,t);
      tint=vec4(colour,(.686+.236*spray.y)*smoothstep(.0,.093,age)*step(.0,Y));
    }`,
   fragmentShader:`varying vec4 tint;void main(){vec2 p=gl_PointCoord*2.-1.;float f=max(0.,1.-dot(p,p));gl_FragColor=tint*vec4(1.,1.,1.,f*f);}`
 }));
 mist.frustumCulled=false;mist.renderOrder=14;S.decor.add(mist);
 mist.onBeforeRender=(gl,scene,cam)=>{viewport.value=gl.domElement.height*cam.projectionMatrix.elements[5]*.5};
 S.animations.push((t,st)=>{
   const r=st.ride;
   if(r?.id==='fountain')show.value.set(r.t,r.pattern,exp(-r.surge*1.377),0);
   else show.value.set(t,0,0,0)
 });
 S.actions.fountain={
   views:3,enter(r,st){Object.assign(r,{angle:.243,range:17.86,pattern:0,surge:7});st.hr=15.66},
   press(r,key){if(key==='Space'){r.pattern=(r.pattern+1)%3;r.surge=0;r.score++}},
   step(r,h,u){
     r.angle+=h*.455*u.right;
     r.range=clamp(r.range-3.91*h*u.gas,11.61,21.876);
     r.surge+=h
   },
   camera(r){
     const a=r.angle,range=r.range;
     if(r.view===1)return bcLook(top(16.7,8.24,1.74),top(1.49,-12.41,2.62),1.4);
     if(r.view===2)return bcLook(top(-4.33,-9.54,.498),top(-6.14,3.15,3.21),1.179);
     return bcLook([x+range*sin(a),y+1.715,z+range*cos(a)],[x,130.126,z-2.17],1.153)
   },
   hud(r,tr){return [tr('律动喷泉','Dancing Waters'),tr(['涟漪','旋转','交错'],['Ripples','Spin','Crossing'])[r.pattern]+'  ·  '+marks.length+tr(' 个喷口',' jets'),
     tr('A / D 绕行 · W / S 远近 · 空格切换水舞','A / D circle · W / S distance · Space changes the pattern')]}
 }
}


// Rocky sides of the old quarry. Attach outcrops and plants to survey
// heights, leaving the cut through the wall and the stairs unobstructed.
async function bcQuarry(S,g,walk,ground,grade){
 const R=habitatRandom(839134),bank=await scannedRocks();
 const boulder=new Batch(),granite=boulderSurface(S.U,true);
 const leaf=[0x33531e,0x759337,0x548131,0x739c37,0x35532d,0x344f26];
 const rock=[0x81796a,0x6a6962,0x77766c,0x676d59,0x888477];
 const choose=a=>a[Math.floor(R(0,a.length))];
 const patch=(x,y,z,sz)=>{
   const a=R(0,PI);
   for(let j=0;j<11;j++){
     const l=sz*R(.68,1.31),t=R(.22,1.34),w=R(.074,.17)*l;
     const P=bcFrame(x,z,a+2.399*j),c=choose(leaf);
     const f=(s,b=0)=>P(l*s,y+l*(t*s-.351*s*s)+w*.43*(1-abs(b))*sin(PI*s),w*b*sin(PI*s)**.713);
     for(let k=0;k<3;k++)for(let s of [-1,1]){
       const u=k/3,v=(k+1)/3;
       g.use('leaf',1).quad(f(u),f(v),f(v,s),f(u,s),shade(c,.493+.301*u),shade(c,1.09+.48*u))
     }
   }
 };
 const sprig=(x,y,z,sz)=>{
   const a=R(0,PI),tone=choose([0xc05067,0xcf4e3f,0xfdac4f,0xd886bb,0xf4c4cf,0xe1dce4,0xc56068]);
   for(let j=0;j<6;j++){
     const X=x+R(-.144,.144)*sz,Z=z+R(-.16,.16)*sz,h=R(.29,.61)*sz;
     g.use('leaf',1).rod([x,y-.026,z],[X,y+h,Z],.008*sz,0x457535,.006*sz,3);
     for(let k=0;k<6;k++){
       const t=a+k*PI/3;
       const p=(s,v)=>[X+sz*(s*cos(t)-v*sin(t)),y+h+.061*s+sz*.51*s*s,Z+sz*(s*sin(t)+v*cos(t))];
       g.use('leaf',1).quad(p(.002,0),p(.029,.021),p(.054,0),p(.029,-.021),shade(tone,.522),shade(tone,1.28))
     }
     g.use('paint',.16).ell(X,y+h+.006,Z,.022*sz,.016*sz,.022*sz,0xe4ae32,6,3)
   }
 };
 const stone=(x,y,z,l,h,w,a,n,c)=>boulder.addGeometry(bank[n],x,y,z,a,l,h,w,c);
 for(let j=0;j<347;j++){
   const a=R(0,TAU),r=R(.73,1.12);
   const x=-81.7+54.61*cos(a)*r,z=-54.723+39.41*sin(a)*r;
   const q=walk.project(x,z),y=ground(x,z);
   if(q.d<4.08)continue;
   const hill=Math.hypot(ground(x-1,z)-ground(x+1,z),ground(x,z+1)-ground(x,z-1));
   const size=min(q.d*.72-1.01,R(1.6,4.51));
   if(hill>.924){
     stone(x,y-.323*size,z,size*1.164,(.764+.196*hill)*size,size*1.14,a,j%3?17:15,choose(rock));
     if(j%3===0)S.crown(x,y+.34*size,z,size*2.1,size*.823,choose(leaf))
   }else{
     const h=R(1.62,4.25);
     S.crown(x,y+.192*h,z,h*1.68,h,choose(leaf));
     if(j%3===0&&q.d>8.2)S.fir(x,y-.267,z,R(5.8,12.35));
     else if(j%10===0)S.tree(x,y-.393,z,R(5,10))
   }
 }
 for(let j=0;j<206;j++){
   const s=R(39,166),off=R(2.42,6.79)*(j%2?1:-1),[x,z]=walk.at(s,off),y=ground(x,z);
   if(walk.project(x,z).d<2.272)continue;
   const r=R(.371,.959);
   if(j%3)S.crown(x,y+.263*r,z,2.872*r,1.489*r,choose(leaf),false,true);
   if(j%4===2)patch(x,y-.046,z,r*.69);
   if(j%3===0)sprig(x,y+.136,z,.931*r);
   if(j%6===2)stone(x,y-.127,z,1.183*r,.794*r,1.24*r,R(0,PI),1+2*(j%8),choose(rock))
 }
 for(let j=0;j<147;j++){
   const s=R(1,172),[x,z]=walk.at(s,(j%2?1:-1)*R(2.013,3.196)),y=ground(x,z);
   if(walk.project(x,z).d<1.957)continue;
   const color=choose(leaf);
   if(j%2===0)patch(x,y,z,R(.29,.596));else sprig(x,y,z,R(.69,1.21));
   if(j%4===0)S.crown(x,y+.19,z,.94,.57,color)
 }
 // Terraced paving and handrails follow the route's smoothed elevation.
 for(const [lo,hi] of [[104,132.5],[190,203.53]]){
   const steps=Math.ceil((grade(hi)-grade(lo))/.159),ds=(hi-lo)/steps;
   const pt=(m,k,y)=>{const [x,z]=walk.at(m,k);return [x,y,z]};
   for(let j=0;j<steps;j++){
     const a=lo+ds*j,b=a+ds,y=grade(b)+.056;
     const p=(s,k,Y=y)=>pt(s,k,Y);
     g.use('stone').quad(p(a,-1.718),p(a,1.718),p(b,1.718),p(b,-1.718),0xb5aa99);
     g.quad(p(a,-1.718,grade(a)+.019),p(a,1.718,grade(a)+.019),p(a,1.718),p(a,-1.718),0x786f61)
   }
   for(let s of [-1,1]){
     for(let j=0;j<steps;j+=5){
       const m=lo+j*ds,M=min(hi,m+ds*5),a=pt(m,s*1.645,grade(m)+1.04),b=pt(M,s*1.645,grade(M)+1.04);
       g.use('alloy').rod(pt(m,s*1.645,grade(m)),a,.035,0x434d4d,.038,5);
       g.use('cedar').rod(a,b,.055,0x91684e,.055,6,true)
     }
   }
 }
 boulder.bake(S.decor,granite);
 // An understory in front of the real city silhouette. Short trees on the
 // north slope let the distant ridge and skyline remain visible.
 for(let j=0;j<1146;j++){
   const x=R(-523,438),z=R(-537,-69),h=S.base(x,z);
   if(h<2||x<-40&&z>-87||abs(x-48)<68&&z>-87)continue;
   const sz=R(5.1,14.71);
   if(j%4===0)S.fir(x,h,z,sz*1.49);else S.crown(x,h+sz*.451,z,sz*1.12,sz,choose(leaf))
 }
}


// Low beds and aerial roots make a continuous indoor garden below the lattice.
// Shade cloth and dark soil surround the pale walk and the oval koi pond.
function bcOrchidBeds(S,g,trail,x,y,z,birds){
 const r=habitatRandom(128815),leaf=[0x367630,0x4e841e,0x28784b,0x716b26,0x325020,0x6f9d3b];
 const pick=xs=>xs[Math.floor(r(0,xs.length))];
 g.use('meadow').rod([x,y+.014,z],[x,y+.051,z],21.4,0x31301d,21.409,64,true);
 const orchid=[0xf9c2cd,0xe73167,0xfbb121,0xf8e5c2,0xed6967,0xd979b5,0xf9a13c];
 const flower=(X,H,Z,t)=>{
   const h=r(.34,.72);
   g.use('leaf',1).rod([X,H,Z],[X+.079,H+h,Z+.053],.0068,0x567932,.0051,3);
   for(let j=0;j<4;j++){
     const a=j*2.399,d=.07,Y=H+h-j*.062,P=bcFrame(X+.079,Z+.054,a);
     g.use('leaf',1).rod(P(0,Y,0),P(d,Y+.043,.013),.0046,0x80a235,.0041,3);
     for(let k=0;k<5;k++){
       const q=k*TAU/5;
       const pt=(s,v)=>P(d+.031*s,Y+.041+v*sin(q)+s*.077*cos(q),.017+v*cos(q)-s*.077*sin(q));
       g.use('leaf',1).quad(pt(0,0),pt(.46,.046),pt(1,.007),pt(.46,-.046),shade(t,.74),shade(t,1.253))
     }
     g.use().ell(...P(d+.017,Y+.043,.023),.019,.019,.017,0xf8bb45,6,4)
   }
 };
 for(let j=0;j<500;j++){
   const a=r(0,TAU),d=r(5.7,20.4),u=x+d*cos(a),w=z+d*sin(a);
   const q=trail.project(u,w);
   if(q.d<1.482||birds.some(([,f])=>(f[0]-u)**2+(f[2]-w)**2<1.429))continue;
   const h=r(.49,1.31)*min(1,q.d*.393);
   S.crown(u,y+.362*h,w,h*1.94,h*1.17,pick(leaf),false,true);
   if(j%3===0&&q.d<4.84)flower(u,y+h*.38,w,pick(orchid));
   if(j%4===0||q.d<2.049){
     for(let i=0;i<6;i++){
       const F=bcFrame(u,w,a+2.4*i),k=r(.722,1.45)*h,L=r(.68,1.04)*h;
       const p=(s,t)=>F(L*s,y+.081+k*(1.92*s-1.21*s*s)-abs(t)*.27*h*sin(PI*s),.27*t*h*sin(PI*s));
       const c=pick(leaf);
       for(let d=0;d<4;d++)for(let sign of [-1,1]){
         const u=d/4,v=(d+1)/4;
         g.use('leaf',1).quad(p(u,0),p(v,0),p(v,sign),p(u,sign),shade(c,.6+.35*u),shade(c,1.061+.16*v))
       }
     }
   }
   if(j%6===0&&q.d>3.184&&d<17.631){
     const h=r(3.54,6.6);
     g.use('cedar').rod([u,y,w],[u+.315,y+h,w-.32],.162,0x61533e,.078,6);
     for(let k=0;k<13;k++){
       const a=k*2.398,d=r(.646,2.319),X=u+.315+cos(a)*d,Z=w-.32+sin(a)*d,H=y+h+r(-.42,.94);
       g.use('cedar').rod([u+.212,y+h-1.458,w-.244],[X,H,Z],.074,0x725d46,.017,4);
       S.crown(X,H,Z,3.89,2.38,pick(leaf),false,true);
       if(k%3===0){
         const l=r(1.35,2.95);
         g.use('leaf',1).rod([X,H,Z],[X-.137,H-l,Z],.011,0x728142,.008,4);
         for(let q=0;q<10;q++){
           const y1=H-l*q/10;
           g.tri([X-.013*q,y1,Z],[X-.014*q-.211,y1-.211,Z+.17],[X-.017*q,y1-.292,Z],0x468447);
           g.tri([X-.015*q,y1-.106,Z],[X-.011*q+.183,y1-.26,Z-.08],[X-.011*q,y1-.34,Z],0x386632)
         }
       }
     }
   }
 }
 // Keep the lily pads seated on the curved surface of the pond.
 for(let j=0;j<24;j++){
   const t=r(0,TAU),d=r(1.2,4.1),P=bcFrame(x+d*cos(t),z+.836*d*sin(t),t);
   const Y=y-.044+.417*Math.sqrt(1-(d/5.61)**2);
   g.use('leaf',1).ell(...P(0,Y,0),.203,.016,.169,0x577f30,11,4);
   if(j%5===0)for(let i=0;i<6;i++)g.use().ell(...P(.06*cos(i),Y+.046,.06*sin(i)),.051,.057,.043,0xf5b5c9,7,4)
 }
 for(let j=0;j<11;j++){
   const u=r(0,TAU),d=r(6.7,8.73),h=r(5.5,8.8),X=x+d*cos(u),Z=z+d*sin(u);
   for(let i=0;i<3;i++)g.use('alloy').rod([X,y+h,Z],[X+.34*cos(i*2.094),y+h-1.987,Z+.34*sin(i*2.094)],.008,0x36453b,.007,4);
   g.use('cedar').rod([X,y+h-2.34,Z],[X,y+h-1.982,Z],.25,0xb46946,.38,12,true);
   S.crown(X,y+h-1.877,Z,1.35,.951,0x5b8c31);
   for(let i=0;i<4;i++)flower(X+.17*sin(i),y+h-1.99,Z+.17*cos(i),pick(orchid))
 }
}

