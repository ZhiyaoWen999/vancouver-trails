// Small fittings and moving details shared across the coastal stops.
function bcBench(S,g,x,y,z,a=0){
 const frame=bcFrame(x,z,a),P=(u,h,v)=>frame(u,y+h,v);
 for(const s of [-1,1]){
   g.use('alloy').rod(P(s*.827,.019,-.215),P(s*.827,.931,.185),.034,0x203a39,.035,5);
   g.rod(P(s*.827,.013,.24),P(s*.827,.51,-.231),.032,0x1b393b,.032,5)
 }
 for(let j=0;j<5;j++){
   g.use('cedar').box(...P(0,.457,.106*j-.215),2.034,.053,.095,0x8a603b,a);
   if(j<3)g.box(...P(0,.635+j*.11,.16+j*.029),2.044,.094,.036,0x186056,a)
 }
 g.use()
}
function bcFlag(S,g,x,y,z,a,h,w){
 const P=bcFrame(x,z,a);
 g.use('alloy').rod(P(0,y,0),P(0,y+h,0),.062,0xd9dcd6,.042,7,true);
 g.use().ell(...P(0,y+h,0),.09,.093,.09,0xdfb359,8,5);
 const uv=S.signs.paint('canada-ensign',344,172,(c,W,H)=>{
   c.fillStyle='#f7f5ea';c.fillRect(0,0,W,H);c.fillStyle='#d32734';c.fillRect(0,0,W*.25,H);c.fillRect(W*.75,0,W*.25,H);
   c.translate(W*.5,H*.5);c.beginPath();
   const path=[[0,-74],[15,-45],[29,-51],[22,-9],[38,-28],[44,-17],[67,-22],[60,1],[71,6],[34,35],[40,48],[4,42],[3,72]];
   for(let i=0;i<2;i++)for(const [x,y] of i?[...path].reverse():path)c.lineTo((i?-1:1)*x,y);
   c.closePath();c.fill()
 });
 const f=S.batch(),n=16;
 for(let j=0;j<n;j++){
   const q=j/n,t=(j+1)/n;
   const pt=(s,d)=>P(.04+w*s,y+h-.27-w*.5*(1-d)-s*w*.044,0);
   f.use('print',.14).tile(pt(q,0),pt(t,0),pt(t,1),pt(q,1),0xffffff,[mix(uv[0],uv[2],q),uv[1],mix(uv[0],uv[2],t),uv[3]])
 }
 const flag=S.mount(f,S.decor,true),attr=flag.geometry.attributes.position,orig=attr.array.slice();
 S.animations.push(t=>{
   for(let j=0;j<attr.count;j++){
     const u=(Math.floor(j/4)+Number(j%4===1||j%4===2))/n;
     const k=sin(u*9.4-5.23*t+x*.26)+.42*cos(u*15.-6.97*t);
     attr.setXYZ(j,orig[3*j]-u*k*w*.105*sin(a),orig[3*j+1]+.04*w*u*k,orig[3*j+2]+u*k*w*.105*cos(a))
   }
   attr.needsUpdate=true
 })
}
function bcYacht(g,x,y,z,a,size,style=0){
 const P=bcFrame(x,z,a),l=size;
 const f=(u,h,w)=>P(u*l,y+h*l,w*l);
 const stripe=[0x1d4555,0x6a292b,0x13496b,0xe9ebe6][style%4];
 for(const s of [-1,1])for(let i=0;i<10;i++){
   const pt=(t,k)=>f(s*(.151-.024*(1-k))*(1-.88*(1-t)**4),k*.134-.026+.065*(1-t)**3,t-.5);
   const q=i*.1,w=q+.1;
   g.use().quad(pt(q,0),pt(w,0),pt(w,.91),pt(q,.91),stripe,0xf9f5eb);
   g.quad(pt(q,.91),pt(w,.91),pt(w,1),pt(q,1),stripe);
   if(s===1)g.quad(pt(q,1),pt(w,1),f(0,.115,w-.5),f(0,.115,q-.5),0xd8c8a6)
 }
 const box=(u,h,t,w,r,d,c)=>g.box(...f(u,h,t),w*l,r*l,d*l,c,a);
 box(0,.09,.489,.284,.078,.028,0xf9f3e6);
 box(0,.149,.025,.221,.095,.398,0xe4e3d8);
 g.use('glass');box(0,.19,.028,.226,.047,.339,0x223e4f);g.use();
 box(0,.219,.043,.24,.022,.377,0xf3f1e9);
 if(style%3!==0){
   g.rod(f(0,.141,-.077),f(0,1.26,-.077),.052,0xf4f1e7,.034,4);
   for(let s of [-1,1]){
     g.rod(f(0,1.245,-.077),f(0,.128,.45*s),.009,0xafae9f,.009,3);
     g.rod(f(0,.879,-.077),f(.13*s,.13,-.037),.007,0xc0beb7,.007,3)
   }
   g.rod(f(0,.32,-.076),f(0,.342,.351),.11,0x153558,.078,5)
 }else{
   box(0,.265,.07,.16,.082,.19,0xdddcd5);
   g.use('glass');box(0,.286,.066,.169,.04,.202,0x223447);g.use();
   box(0,.319,.073,.21,.016,.25,0xeae8e1)
 }
}
function bcVessels(S,g){
 if(!S.port)return;
 const ships=[[-1124,-1274,.33,174,0x365761],[-639,-1684,.231,158,0x823629],
   [-1344,-2112,.294,165,0x293d49],[1652,-1306,-.15,157,0x284358],
   [2180,-1735,-.21,136,0x784338],[715,-1766,-.272,151,0x934233]];
 S.anchorages=[];
 for(const [x,z,a,len,c] of ships){
   if(S.base(x,z)>0)continue;
   bcMerchandise(g,[x,0,z],a,len,c);
   S.anchorages.push([x,z,cos(a),sin(a),len])
 }
}
function bcPromenade(S,route,count,lo=0,hi=route.length,side=1.28){
 return (add,still,speed)=>{
   for(let j=0;j<count;j++){
     const i=j%8,back=j%2,offset=((j*.618033)%1)*(hi-lo);
     add(i,t=>{
       const s=lo+(offset+t*speed(i))%(hi-lo);
       const a=back?hi-(s-lo):s,k=(back?-1:1)*side;
       const [x,z]=route.at(a,k),[u,w]=route.at(a+.21,k);
       return [x,z,atan2(u-x,w-z)+(back?PI:0)]
     })
   }
 }
}

// Shared posed adult. Match the hiker's proportions and use two-bone IK
// so hands stay on handlebars/volleyball and boots on the skis or pedals.
async function bcAthlete(S,role,hue,sport,parent=S.decor){
 S.athleteHeads??=loadHarbourPortraits([0,1,2,3]).then(x=>S.keep(x));
 const heads=await S.athleteHeads;
 const actor=S.group(0,0,0,0,parent),head=S.group(0,0,0,0,actor);
 const face=harbourPortrait(head,S.U,heads,role,2+role);
 const court=sport==='volley',gear=sport==='ski'||sport==='bike';
 const {m,torso,pelvis,limbs}=visitorOutfit(role*2,role,6+role,hue,court?'sport':'walk',gear,false);
 m.build(actor,S.U,{cloth:true,bounds:new T.Sphere(v(0,.91,0),1.44)});
 actor.traverse(o=>o.userData.noBake=true);
 const g=S.batch();
 if(gear){
   g.use('paint',.6).ell(0,.061,0,.121,.112,.146,0x162630,17,10);
   for(let i=-1;i<=1;i++)g.use().ell(i*.062,.131,.009,.021,.03,.085,hue,11,7);
   g.use('glass').ell(0,-.007,.084,.115,.047,.069,sport==='ski'?0xd38728:0x143a41,17,8);
   g.use('alloy').ell(-.027,.01,.152,.043,.004,.004,0xffd5ac,8,4);
 }else{
   g.use().ell(0,.071,-.018,.104,.094,.127,0x322622,16,10);
   g.ell(0,.064,.035,.108,.064,.113,hue,16,8);
   g.ell(0,.051,.114,.106,.011,.098,hue,14,6)
 }
 S.mount(g,head,true);
 const {bend,span,X,zero}=Life,tx=transformJoint;
 function pose(t,{hips=[0,.811,0],lean=.11,turn=0,tilt=0,arms,feet,footPitch=0,look=.06,seated=false}){
   const breath=.008*sin(t*2.3);
   const back=bend(m.set(torso),hips,[lean+breath,turn,tilt],[0,.831,0]);
   const seat=bend(m.set(pelvis),hips,[.048,turn*.3,tilt*.36],[0,.831,0]);
   head.position.set(...tx([0,1.584,.044],back));
   head.rotation.set(look+breath,turn+.069*sin(t*1.46),tilt*.63,'YXZ');
   face(t,.041,.07);
   for(const {s,thigh,shin,boot,upper,lower,hand} of limbs){
     const ankle=feet(s),hip=tx([s*.092,.844,0],seat);
     const knee=limbJoint(hip,ankle,.398,.379,seated?[s*.109,.97,.383]:[s*.127,0,1]);
     span(m.set(thigh),hip,knee,.398,X);span(m.set(shin),knee,ankle,.379,X);
     bend(m.set(boot),ankle,[footPitch,s*.035,0],zero);
     const wrist=arms(s),shoulder=tx([s*.189,1.337,.014],back);
     const elbow=limbJoint(shoulder,wrist,.302,.261,[s*.71,-1,-.59]);
     span(m.set(upper),shoulder,elbow,.302,X);span(m.set(lower),elbow,wrist,.26,X);
     bend(m.set(hand),wrist,[court?-1.34:-.3,0,-.1*s],zero)
   }
 }
 return {actor,pose}
}

