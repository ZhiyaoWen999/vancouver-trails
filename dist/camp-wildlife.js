// One pair of local species per camping trip. Viewpoints are in scene
// coordinates, not overlays. The same actors are visible from the trail.
const campHabitats={
 golden:[
  {kind:'doe',x:-61.672,z:-48.775,yaw:-.514,look:1.175,range:5.88,frame:1.99,wide:1.72,center:.755,retreat:[2.061,.183],foot:[.319,.66],period:9.2},
  {kind:'jay',x:-68.95,z:-51.48,yaw:1.41,look:-.622,range:3.21,frame:.355,wide:.433,center:.099,retreat:[-1.64,-1.33],foot:[.057,.07],period:5.8}
 ],
 porteau:[
  {kind:'raccoon',x:-3.76,z:15.49,yaw:.281,look:-1.205,range:4.04,frame:.796,wide:1.198,center:.266,retreat:[-1.408,-1.04],foot:[.228,.424],period:7.3},
  {kind:'heron',x:-58.86,z:3.79,yaw:-.534,look:-.679,range:5.91,frame:1.49,wide:1.18,center:.559,retreat:[-1.89,.087],foot:[.146,.303],period:8.27}
 ],
 wedge:[
  {kind:'marmot',x:-39.807,z:206.706,yaw:1.455,look:-2.646,range:3.609,frame:.81,wide:.954,center:.237,retreat:[-.462,1.078],foot:[.203,.331],period:7.61},
  {kind:'pika',x:-41.904,z:208.798,yaw:1.007,look:-2.492,range:2.795,frame:.272,wide:.309,center:.087,retreat:[-.428,.206],foot:[.067,.112],period:6.84}
 ]
};

// Broken cedar bark, split end grain and small shelf fungi. The secondary
// branch is exactly at the end of the jay's short flight.
function cedarPerch(x,y,z,logs,solids,ground){
 const r=habitatRandom(1667),n=82;
 const cyl=(a,t,h)=>[x+t*cos(a),y+h,z+t*sin(a)];
 let before;
 for(const [f,rad,k] of [[-.125,.244,.032],[.092,.224,.024],[.36,.182,.017],[.656,.171,.013],[.768,.164,.01],[.765,.143,.002]]){
   const ring=[];
   for(let j=0;j<n;j++){
     const a=j*TAU/n,w=rad+k*(.841*sin(13*a)+.566*cos(5*a)+r(-.22,.26));
     const end=f>.73?.0069*cos(7*a)+.008*sin(4*a):0;
     ring.push(cyl(a,w,f+end))
   }
   if(before)for(let j=0;j<n;j++){
     const i=(j+1)%n,tone=shade(f===.765?0xaf7950:0x6a4935,r(.68,1.157)+.113*sin(1.59*j));
     logs.quad(before[j],before[i],ring[i],ring[j],shade(tone,.722),tone)
   }
   before=ring
 }
 for(let i=0;i<25;i++){
   const a=r(0,TAU),w=r(.015,.094),h=r(.012,.084);
   const tone=shade(0x825a40,r(.677,1.08));
   logs.tri(cyl(a-w,.165,.655),cyl(a+w,.171,.663),cyl(a,.167,.76+h),tone,shade(tone,.77),0xb18762)
 }
 const center=[x-.022,y+.768,z+.017];
 for(let i=0;i<17;i++){
   const radius=.153-i*.009;
   solids.rod([x-.00131*i,y+.768+i*.00019,z+.001*i],[x-.00131*i,y+.769+i*.00019,z+.001*i],radius,
     shade(i%2?0xb38a60:0xc89b6b,r(.86,1.025)),radius,39,true)
 }
 for(let i=0;i<6;i++){
   const a=r(0,TAU);
   solids.tri(cyl(a-.031,.142,.772),cyl(a+.03,.142,.772),[center[0]+.049*cos(a),y+.772,center[2]+.049*sin(a)],0x48362b)
 }
 for(let j=0;j<5;j++){
   const a=.91+.346*j,w=r(.049,.093),u=.561+j*.034;
   const pt=(f,h,offset)=>cyl(a+.48*f,.174+w*offset*cos(f*1.49),u+h-.01*f);
   for(let i=-6;i<6;i++){
     const f=i/6,k=(i+1)/6;
     solids.quad(pt(f,.017,0),pt(k,.017,0),pt(k,0,.87),pt(f,0,.87),0x996b3d,0xb67d47);
     solids.quad(pt(f,0,.87),pt(k,0,.87),pt(k,-.009,1),pt(f,-.009,1),0xd4aa6b,0xf0d497);
     solids.quad(pt(f,-.009,1),pt(k,-.009,1),pt(k,-.016,0),pt(f,-.016,0),0xbe9c6c,0x64402a)
   }
 }
 const high=ground(x-1.64,z-1.33)+2.444;
 logs.rod([-71.97,high-.289,-53.994],[x-1.774,high,z-1.33],.087,0x654733,.032,12,true);
 logs.rod([x-1.774,high,z-1.33],[x-1.388,high,z-1.328],.031,0x6f5039,.019,11,true);
 logs.rod([x-1.45,high,z-1.332],[x-1.36,high+.094,z-1.397],.014,0x62442a,.006,8,true);
 return .773
}

function campPlants(id,actors,ground,solids,logs,stone){
 const r=habitatRandom(id==='golden'?1662:id==='wedge'?515:2721);
 // Sparse stems are modelled to retain their silhouette in the long lens.
 function tuft(x,z,h,leaves,alpine=false){
   const y=ground(x,z);
   for(let i=0;i<leaves;i++){
     const a=2.39996*i+r(-.33,.33),len=h*r(.51,1.26),out=r(.33,1.23);
     const hue=alpine?blend(0x536331,0xaaa04a,r()):blend(0x384c21,0x99a440,r());
     const P=(t,s)=>{
       const w=s*h*(.046+.025*sin(3*t))*(1-pow(t,3));
       const k=(.061+out*pow(t,1.43))*len;
       return [x+k*cos(a)+w*sin(a),y-.009+len*(1.46*t-.657*out*t*t),z+k*sin(a)-w*cos(a)]
     };
     for(let j=0;j<3;j++){
       const a=j/3,b=(j+1)/3;
       solids.quad(P(a,-1),P(a,1),P(b,1),P(b,-1),shade(hue,.61+.389*a),shade(hue,.786+.391*b))
     }
   }
 }
 function gravel(x,z,h){
   const y=ground(x,z)+.017*h,c=shade(r()>.62?0x9a8573:0x645e55,r(.6,1.273));
   const top=[x+h*.15,y+h*.422,z+.05*h],bottom=[x,y-h*.33,z];
   const a=r(0,TAU),len=r(.362,.951),p=t=>[x+h*cos(t+a),y+.065*h*cos(t*3),z+len*h*sin(t+a)];
   for(let i=0;i<7;i++){
     const m=i*TAU/7,n=(i+1)*TAU/7;
     stone.tri(p(n),p(m),top,shade(c,.87),c,shade(c,1.18));
     stone.tri(p(m),p(n),bottom,shade(c,.84))
   }
 }
 for(const {kind,x,z} of actors){
   if(kind==='heron')continue;
   const wide=kind==='doe'?1.84:kind==='jay'?.768:kind==='marmot'?1.253:kind==='pika'?.785:.93;
   const gap=kind==='doe'?.556:kind==='marmot'?.746:kind==='pika'?.359:.25;
   for(let j=0;j<93;j++){
     const a=r(0,TAU),d=r(gap,wide),X=x+d*cos(a),Z=z+d*sin(a);
     if(j%4===1||kind==='raccoon')gravel(X,Z,r(.004,.036));
     else if(j%3||kind==='jay')tuft(X,Z,r(.028,.121),Math.floor(r(5,12)),id==='wedge')
   }
   if(kind==='doe')for(let i=0;i<39;i++)tuft(x+r(-.814,-.097),z+r(.505,1.218),r(.041,.104),9);
   if(kind==='raccoon'){
     for(let i=0;i<22;i++)tuft(x+r(-1.61,-.58),z+r(-1.07,.831),r(.058,.27),13);
     // Sanded drift log. The end rings and splinters are registered on
     // the same axis, including the dark hollow at the broken end.
     const start=[x-.93,ground(x-.93,z+.979)+.171,z+.979];
     const end=[x-4.37,ground(x-4.37,z-1.47)+.089,z-1.47];
     const {sub,add,unit,cross,mul,Y,lerp}=Life;
     const axis=unit(sub(end,start)),u=unit(cross(Y,axis)),v=cross(axis,u);
     const point=(t,a,k=1)=>{
       const p=lerp(start,end,t),w=.174*(1-.52*t)*k;
       p[1]+=.061*sin(6.281*t);
       return add(p,add(mul(u,cos(a)*w),mul(v,sin(a)*w)))
     };
     for(let i=0;i<55;i++){
       const a=i*TAU/55,b=(i+1)*TAU/55,shade0=shade(0xb6a58b,r(.726,1.237));
       for(let j=0;j<10;j++){
         const f=j/10,g=(j+1)/10;
         logs.quad(point(f,a),point(f,b),point(g,b),point(g,a),shade0,shade(shade0,r(.913,1.096)))
       }
       if(i%4===1){
         const k=r(.09,.63);
         logs.rod(point(k,a,.946),point(k-.031,a,1.627),.021,shade0,.01,6,true)
       }
       if(i%3===1)logs.tri(point(0,a,.97),point(0,b,1.033),point(-r(.008,.027),a,1.058),shade0)
     }
     for(let j=0;j<16;j++){
       const f=.169-.0097*j;
       solids.rod(point(-j*.0004,0,0),point(-(j+1)*.0004,0,0),f,shade(j>12?0x634e39:0xc0a488,r(.842,1.025)),f,26,true)
     }
   }
 }
}

// A pair of fractured landing stones. Use the same lichen and mineral
// detail as the surrounding moraine, with a known top for planted feet.
// Use two of the scree scans already decoded for Wedgemount. Shape
// only the crown on a copy, leaving a landing for each pair of paws.
function lookoutStone(scan,x,y,z,w,h,d,U,decor){
 const rock=scan.clone(),p=rock.getAttribute('position'),b=new Batch();
 for(let i=0;i<p.count;i++){
   const a=p.getX(i),c=p.getZ(i),v=p.getY(i);
   const flat=(1-ease(.225,.446,Math.hypot(.961*a,.812*c)))*ease(.039,.201,v);
   const top=.49+.007*sin(18*a+4*c)+.004*cos(13*c);
   p.setY(i,mix(v,top,flat))
 }
 rock.computeVertexNormals();
 b.addGeometry(rock,x,y+.254*h,z,w>.5?.041:-.273,2.047*w,1.517*h,2.163*d,0xa49e95);
 rock.dispose();
 b.bake(decor,boulderSurface(U,false));return h
}

function campWildlife({id,ground,U,decor,waterY,animations,pos,logs,solids,stone,scans}){
 const actors=campHabitats[id].map(spec=>{
   const {kind,x,z,frame}=spec,y=ground(x,z);
   const perch=kind==='jay'?cedarPerch(x,y,z,logs,solids,ground):
     kind==='marmot'?lookoutStone(scans[8],x,y,z,.796,.418,.563,U,decor):
     kind==='pika'?lookoutStone(scans[2],x,y,z,.374,.25,.264,U,decor):0;
   const root=new T.Group();decor.add(root);
   const rig=wildlifeFigure(kind,root,U);
   const patch=contactPatch(decor,max(.16,frame*.987));
   return {...spec,perch,root,rig,patch,focus:v(),head:v(),noise:-80,scared:-80,last:0}
 });
 campPlants(id,actors,ground,solids,logs,stone);
 const floor=(x,z)=>ground(x,z)+.018;
 function open(i,t){
   const q=actors[i];
   return {i,kind:q.kind,start:t,lens:true,crouch:false,distance:1,walking:0,steady:0,turn:0}
 }
 function enterMotion(q,t,run){
   q.noise=t;
   if(run)q.scared=t
 }
 function animate(t,st){
   const w=st.watch;
   const [px,,pz]=st.free||pos(st.s,st.side);
   for(const [index,q] of actors.entries()){
     const {kind,root,period,rig,perch,patch}=q,active=w?.i===index;
     if(q.last>t){q.noise=q.scared=-80}
     q.last=t;
     const near=Math.hypot(px-q.x,pz-q.z);
     // Keep the pair animated around the campsite. Distant figures
     // occupy only a few pixels, so leave their complex joints at rest.
     if(!active&&near>54&&!st.special&&!w&&q.ready&&!q.escape&&t-q.noise>6)continue;
     q.ready=true;
     const close=active?w.distance<(w.crouch?.482:.657):!w&&!st.special&&!st.canoe&&near<min(2.117,.447*q.range);
     if(close){
       if(t-q.scared>3.1)enterMotion(q,t,true);
       else if(t-q.scared>2.61)q.scared=t-2.61
     }
     const flight=t-q.scared,rest=t-q.noise;
     const retreat=ease(0,.88,flight)*(1-ease(3.14,5.48,flight));
     const run=ease(0,.21,flight)*(1-ease(.745,1.02,flight))+.43*ease(3.08,3.33,flight)*(1-ease(5.15,5.55,flight));
     q.escape=retreat;
     const alert=max(ease(0,.169,rest)*(1-ease(.94,2.18,rest)),.864*retreat);
     const clock=active?t-w.start:t+index*2.42;
     const phase=((clock+.17)%period+period)%period;
     let act=ease(.84,2.11,phase)*(1-ease(period*.57,period*.702,phase))*(1-alert);
     if(kind==='heron'){
       const strike=ease(1.95,2.332,phase)*(1-ease(2.52,3.48,phase));
       act*=.623+.377*strike
     }
     const heading=atan2(...q.retreat),yaw=q.yaw;
     let face=yaw+atan2(sin(heading-yaw),cos(heading-yaw))*ease(.03,.56,flight)*(1-ease(2.6,3.23,flight));
     const returnAngle=atan2(sin(heading+PI-yaw),cos(heading+PI-yaw));
     face+=returnAngle*ease(2.61,3.144,flight)*(1-ease(5.16,5.697,flight));
     const pacing=kind==='doe'||kind==='raccoon';
     const stroll=pacing?sin(clock*.74+.57)*q.frame*.123:0;
     const step=max(run,pacing?.456*pow(abs(cos(clock*.74+.57)),2):0);
     const stride=clock*2.94+retreat*PI*4.26;
     const x=q.x+retreat*q.retreat[0]+sin(yaw)*stroll;
     const z=q.z+retreat*q.retreat[1]+cos(yaw)*stroll;
     const localFloor=ground(x,z),h=kind==='jay'?perch+1.689*retreat+.34*run:perch*(1-ease(.375,.905,retreat));
     const leap=kind==='marmot'||kind==='pika'?sin(PI*retreat)*perch*.436:0;
     const y=localFloor+h+.003+leap;
     root.position.set(x,y,z);root.rotation.y=face;
     const level=(a,b)=>{
       if(h>.015)return 0;
       return clamp(ground(x+a*cos(face)+b*sin(face),z-a*sin(face)+b*cos(face))-localFloor,-.112,.112)
     };
     const toward=active?PI-q.look-w.turn:atan2(px-x,pz-z);
     const diff=atan2(sin(toward-face),cos(toward-face));
     const look=mix(active?w.turn*.42:.37*sin(.641*t),clamp(diff,-1,1),alert);
     const spot=rig.frame({t,act,alert,run,stride,step,turn:clamp(look,-1,1),level});
     if(kind==='heron'){
       const wake=U.billWake.value,bill=v(...rig.bill()).applyAxisAngle(v(0,1,0),face).add(root.position);
       if(bill.y<=waterY+.026&&(t-wake.z>.896||t<wake.z))wake.set(bill.x,bill.z,t,1)
     }
     q.head.set(...spot).applyAxisAngle(v(0,1,0),face).add(root.position);
     q.focus.set(x,y+q.center,z);
     if(kind!=='doe')q.focus.lerp(q.head,kind==='heron'?.115:.172);
     patch.mesh.visible=leap<.015&&kind!=='heron'&&!(kind==='jay'&&retreat>.018);
     if(patch.mesh.visible)patch.update(x,y,z,face,h>.015?()=>y:ground,U,...q.foot,1-run*.716);
     q.state=retreat>.027||close?'flee':alert>.14||rest<.87?'alert':act>(kind==='heron'?.569:.683)?'action':'calm';
     if(active){
       w.state=q.state;w.close=close;w.range=q.range*w.distance;
       w.action=act;w.relaxed=q.state==='action'||q.state==='calm'
     }
   }
 }
 animations.push(animate);
 function view(st,aspect){
   const w=st.watch,q=actors[w.i],lens=w.lens,range=q.range*w.distance;
   const a=q.look+w.turn,x=q.x-sin(a)*range,z=q.z+cos(a)*range;
   const y=floor(x,z)+mix(1.564,.797,w.squat??Number(w.crouch));
   const eye=v(x,y,z),at=q.focus;
   const center=v(q.x,ground(q.x,q.z)+q.perch+q.center,q.z).lerp(at,.57+.351*q.escape);
   const dist=eye.distanceTo(center),mult=lens?min(1,q.frame/dist):1;
   const aim=atan2(center.x-x,z-center.z)+st.yaw*mult;
   const pitch=atan2(center.y-y,Math.hypot(center.x-x,z-center.z))+(st.pitch-.041)*mult;
   // Ease the binoculars out to follow a retreating animal. In
   // particular the jay can gain several body lengths in one flap.
   const retreat=1+q.escape*(q.kind==='jay'?2.67:1.15);
   const h=max(q.frame,q.wide/max(.32,aspect))*(aspect<.83?1.42:1.24)*retreat;
   const fov=aspect<.8?69:60;
   const scale=lens?fov/(360/PI*atan2(.5*h,Math.hypot(q.range,y-center.y))):1;
   return [eye,aim,clamp(pitch,-1.42,1.37),scale]
 }
 function project(cam,st){
   const w=st.watch;
   for(const [i,q] of actors.entries()){
     const point=q.focus.clone().project(cam);
     const dist=cam.position.distanceTo(q.focus);
     const half=q.frame/(4*dist*Math.tan(cam.fov*PI/360));
     q.projected={x:point.x,y:point.y,half,dist,visible:point.z>=-1&&point.z<1};
     if(w?.i===i){
       const head=q.head.clone().project(cam);
       w.framed=point.z<1&&point.z>=-1&&abs(point.x)<.52&&abs(point.y)<.46&&
         abs(head.x)<.935&&abs(head.y)<.897;
       w.focusX=point.x;w.focusY=point.y
     }
   }
 }
 function hit(x,y,aspect,index=null){
   for(const [i,q] of actors.entries()){
     if(index!=null&&index!==i)continue;
     const p=q.projected;
     if(p?.visible&&p.dist<34&&Math.hypot((p.x-x)*aspect,p.y-y)<max(.081,p.half*.97))return i
   }
   return -1
 }
 return {actors,open,view,floor,project,hit,notice(i,t){enterMotion(actors[i],t,false)}}
}
