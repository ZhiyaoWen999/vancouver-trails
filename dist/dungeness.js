// Dungeness crab (Metacarcinus magister). The broad rear arc, nine teeth
// on each anterolateral margin and ivory dactyls distinguish it from a rock crab.
function dungenessCrab(parent,U){
 const {Shape,add,sub,mul,unit,cross,lerp,bend,span,Y,Z,chitin,wet,eye}=Life;
 const body=new Shape(),r=habitatRandom(84201),shell=0x694438,ochre=0x986240,
   ivory=0xe2c995,pearl=0xf7ebcb,shadow=0x402722,hinge=0x704133;
 const limbs=[],chelae=[],stalks=[];
 const sq=x=>x*x;
 function dorsal(x,z){
   const u=abs(x),f=clamp(u/.103);
   const bowl=1.-.46*sq(f)-.5*sq((z+.006)/.085);
   // Gastric and cardiac lobes separated by shallow cervical sutures.
   const y=.044+.041*bowl+.0011*noise(x*117,z*118)
     +.0031*exp(-sq(x/.031)-sq((z-.016)/.03))+.003*exp(-sq((u-.058)/.024)-sq((z+.01)/.034))
     -.0027*exp(-sq((u-.018-.55*abs(z-.004))/.0035))*exp(-sq(z/.041))
     -.0016*exp(-sq((z+.016-.42*u)/.003))*exp(-sq(u/.048));
   return y
 }
 // Perimeter is traversed from rostrum, past the eyes to the widest
 // lateral spine, then through the gently flattened posterior edge.
 function outline(f){
   const a=abs(2*f-1);
   if(a<.128){
     const s=a/.128;
     return [.035*s,.074-.0095*exp(-sq((s-.69)/.2))+.002*cos(s*4.2*PI)-.007*s]
   }
   if(a<.512){
     const t=(a-.128)/.384,k=9*t,j=k-Math.floor(k);
     const tooth=(.0027+.003*t)*pow(j,1.9);
     return [.035+.068*sin(t*1.43)+tooth,.0665-.054*pow(t,1.41)+tooth*.45]
   }
   const t=(a-.512)/.488;
   return [.1024*pow(max(0,1-t),.76),.0125-.091*(1-pow(1-t,2.06))]
 }
 const side=u=>u<.5?-1:1;
 body.grid(384,47,(u,t)=>{
   const [a,b]=outline(u),k=t**.72,x=side(u)*a*k,z=b*k;
   const rim=ease(.964,1,k),bright=ease(.64,1,k),m=noise(45*x+2,39*z+3);
   let col=blend(0x392a2c,0x764f3d,.06+.54*m+.28*bright);
   col=blend(col,0xba8659,bright*.25+rim*.49);
   const band=exp(-sq((abs(x)-.025-.53*abs(z))/.002))*exp(-sq(z/.036));
   return {p:[x,dorsal(x,z)-.0022*rim,z],c:shade(col,(1.04-.28*band)*(.93+.17*noise(185*x,174*z)))}
 },shell,chitin);
 body.grid(384,6,(u,t)=>{
   const [a,b]=outline(u),k=1-.18*t*t,x=a*side(u);
   return {p:[x*k,dorsal(x,b)-.0022-t*.023,b*k],c:blend(0x97624a,0x392221,ease(0,.85,t))}
 },shell,chitin);
 body.ell([0,.039,-.004],[.093,.032,.071],0x62432c,chitin,34,15);
 // Fine encrustations, worn spots and paired mouth plates.
 for(let i=0;i<49;i++){
   const angle=r(0,TAU),k=r(.37,.86),x=.094*sin(angle)*k,z=.071*cos(angle)*k;
   if(i%6===0)body.ell([x,dorsal(x,z),z],[.0011,.00035,.0018],0xceb892,chitin,7,4)
 }
 for(const s of [-1,1]){
   body.ell([.012*s,.045,.066],[.014,.013,.006],0xc39065,chitin,16,8,[0,s*.4,-s*.28]);
   const joint=body.bone();body.use(joint);stalks.push([joint,s]);
   body.tube([[s*.017,.051,.063],[s*.022,.061,.071],[s*.025,.064,.073]],.0041,0x976749,chitin,10);
   body.ell([s*.025,.064,.073],[.0042,.0041,.0048],0x21171a,eye,16,9);
   for(let k=0;k<2;k++)body.tube([[s*.009,.049,.069],[s*.014,.054,.079],[s*(.021+.007*k),.058,.086+.009*k]],u=>.00088*(1-.81*u),0xd6b490,wet,5,7);
 }
 // Convex, flattened limb segments with paler edges, joint caps, and
 // ridges running along the carpus. Bones are placed from end to end.
 function segment(length,w,h,base,edge,form,thorn=false){
   const id=body.bone();body.use(id);
   body.grid(14,14,(u,t)=>{
     const a=TAU*u,y=sin(a),x=cos(a),curve=sin(PI*t);
     const width=form==='hook'?pow(1-t,.65)*.9+.025:.64+.36*curve;
     const crest=pow(abs(x),9)*(.13+.09*sin(41*t)),lift=form==='hook'?.003:.0017;
     return {p:[w*width*x*(1+crest),h*width*y+lift*curve,t*length],
       c:shade(blend(base,edge,clamp(.17-.43*y+.9*crest+.57*ease(.86,1,t))),.74+.26*ease(0,.15,t))}
   },base,chitin);
   body.ell([0,0,.0006],[w*.75,h*.77,w*.54],hinge,chitin,10,6);
   if(thorn)for(let j=1;j<=4;j++){
     const t=.17*j;
     body.tube([[w*.73,.001,t*length],[w*1.32,.002,t*length+.004]],q=>.00195*(1-q)+.00013,0xb58151,chitin,5);
   }
   return {id,length}
 }
 for(const s of [-1,1]){
   for(let j=0;j<4;j++){
     const width=1-.086*j;
     limbs.push({s,j,
       a:segment(.079,.0138*width,.0114*width,0x532f2a,0xc2986a,'normal',true),
       b:segment(.046,.011*width,.0092*width,0x785341,ivory,'normal'),
       c:segment(.042,.0087*width,.0068*width,0x915e48,pearl,'normal'),
       d:segment(.056,.0058*width,.005*width,0xbd8b60,pearl,'hook')});
   }
   const upper=segment(.079,.018,.013,0x674132,ivory,'normal',true);
   const carpus=segment(.039,.019,.015,0x734238,0xd1a37c,'normal',true);
   const hand=body.bone(),thumb=body.bone();body.use(hand);
   // Both pincers point inwards along their local Z axes.
   body.grid(32,30,(u,t)=>{
     const a=u*TAU,h=sin(a),w=cos(a),d=.038*t;
     const k=.44+.6*pow(max(.0001,sin(PI*(.92*t+.055))),.64);
     const rib=.15*pow(.5+.5*cos(6*a),6);
     const hue=blend(0x8a5140,0xeed8ad,clamp(.39-.59*h+.55*t));
     return {p:[.019*k*w*(1+rib),.019*h*k+.002*sin(PI*t),d],
       c:shade(hue,.98+.12*noise(u*41,t*18))}
   },ivory,chitin);
   body.ell([0,0,0],[.012,.012,.009],0x86513c,chitin);
   for(const move of [false,true]){
     body.use(move?thumb:hand);
     const dir=move?1:-1;
     body.grid(20,17,(u,t)=>{
       const a=u*TAU,k=.045+.96*pow(1-t,.77);
       return {p:[.0104*k*cos(a),dir*(.0082+.0078*k*sin(a)+.0018*sin(PI*t)-.0074*t**3),.032+.035*t],
         c:blend(0xc89a72,pearl,.38+.62*ease(.05,.62,t))}
     },ivory,chitin);
     for(let j=0;j<5;j++){
       const t=.044+.0041*j;
       body.ell([0,dir*(.0029+.00042*j),t],[.0024,.0023,.0021],0xe5ceac,chitin,8,5)
     }
   }
   chelae.push({s,upper,carpus,hand,thumb})
 }
 body.use(0);
 for(const s of [-1,1])for(let i=0;i<4;i++){
   body.ell([s*[.08,.083,.08,.066][i],.033,.032-i*.025],[.009,.011,.011],0x664332,chitin,10,6)
 }
 const model=body.build(parent,U,{crab:true,bounds:new T.Sphere(v(0,.045,0),.36)});
 const shadowCentre=parent.material.uniforms.crabCentre.value;
 const contacts=parent.material.uniforms.contacts.value;
 function place(part,a,b){span(body.set(part.id),a,b,part.length,Y)}
 // Toe contact points are held in pot space during stance. Adjacent pairs
 // alternate their steps. The knee is the intersection of the two link arcs.
 const steps=[[.87,-.019],[2.65,-.034],[4.84,.016],[5.88,.044],[7.37,.009],[8.51,-.034],[10.28,-.052],[12.07,-.011],[13.53,0]];
 function walk(t){
   let x=0;
   for(const [start,end] of steps)x=mix(x,end,ease(start,start+.68,t));
   return x
 }
 return function updateCrab(t){
   const x=walk(t),yaw=.135*sin(1.64*t)+.13*sin(.53*t);
   const up=.004*sin(4.1*t)+.003*sin(7*t);
   model.position.set(x,.005+up,-.004+.007*sin(2.47*t));
   model.rotation.set(.034*sin(3.8*t),yaw,.038*cos(3*t));
   shadowCentre.copy(model.position);
   const inverse=model.quaternion.clone().invert();
   let leg=0;
   for(const [id,s] of stalks)bend(body.set(id),[.017*s,.051,.063],[.13*sin(6*t+s),.26*sin(3.5*t+s),0]);
   for(const {s,j,a,b,c,d} of limbs){
     const phase=(j%2===0)===(s===1)?-.024:.328;
     let footX=0,lift=0;
     for(const [start,end] of steps){
       const k=ease(start+phase,start+phase+.372,t);
       lift+=.018*sin(PI*k);
       footX=mix(footX,end,k)
     }
     // Each toe lands on an actual 35 mm wire, not over an open square.
     const start=[s*[.081,.085,.081,.064][j],.031,.032-j*.025];
     const foot=v(footX+s*(.224-.011*j),.003+lift,.07-j*.07).sub(model.position).applyQuaternion(inverse).toArray();
     contacts[leg++].copy(v(...foot).applyQuaternion(model.quaternion).add(model.position));
     const z=.035-.033*j;
     const ankle=add(foot,mul(unit([-s*.024,.037,-z*.69]),d.length));
     const axis=unit(sub(ankle,start)),dist=Math.hypot(...sub(ankle,start));
     const h=clamp((a.length**2-(b.length+c.length)**2+dist**2)/(2*dist),.01,a.length-.001);
     const normal=unit(cross(axis,cross(Y,axis)));
     const knee=add(lerp(start,ankle,h/dist),mul(normal,Math.sqrt(max(.00001,a.length**2-h*h))));
     const elbow=add(lerp(knee,ankle,.53),[s*.005,.004,z*.17]);
     place(a,start,knee);place(b,knee,elbow);place(c,elbow,ankle);place(d,ankle,foot)
   }
   for(const {s,upper,carpus,hand,thumb} of chelae){
     const k=(s<0?ease(4.23,6.24,t)*(1-ease(7.22,8.25,t)):ease(7.24,8.2,t)*(1-ease(8.92,10,t)));
     const e=.006*sin(2.74*t+s);
     const shoulder=[.061*s,.031,.046],elbow=[s*(.123+.018*k),.042+.029*k+e,.091+e];
     const wrist=[s*(.104+.024*k),.048+.049*k+e,.126+e];
     place(upper,shoulder,elbow);place(carpus,elbow,wrist);
     bend(body.set(hand),wrist,[-.05-.12*k,-s*(1.30-.07*k+.07*sin(3*t)),s*(1.02-.19*k)],Life.zero);
     const gape=.17+.09*sin(4.2*t+s)+k*(.42+.31*cos(t*7.4));
     bend(body.set(thumb),[0,.006,.031],[-gape,0,0]).premultiply(body.set(hand))
   }
 }
}
