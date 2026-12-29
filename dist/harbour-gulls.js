
// Glaucous-winged gull. The pale grey primaries, pink feet and red gonys
// spot are characteristic of the adult gulls around the lower Fraser.
function quaysideGull(decor,U,animations,anchor,yaw,index,airborne=false){
 const {Shape,matte,wet,eye,skin,add,bend,spline}=Life;
 const bird=new Shape(),head=bird.bone(),jaw=bird.bone(),wings=[];
 const plumage=13,white=0xe5e6e2,light=0xdadddb,slate=0x8899a6,wing=0x718491,pink=0xc68469;
 const nape=[0,.279,.123],beak=[0,.341,.2],phase=index*2.127;
 const profile=[
   [-.239,.001,.231,.004],[-.209,.041,.224,.029],[-.16,.068,.209,.057],
   [-.084,.092,.199,.084],[.011,.106,.197,.105],[.097,.093,.213,.099],
   [.148,.071,.24,.084],[.177,.045,.258,.06],[.188,.001,.266,.002]
 ];
 bird.grid(34,34,(u,t)=>{
   const [z,w,h,b]=spline(profile,t),a=u*TAU,n=cos(a);
   return {p:[w*sin(a),h+b*n,z],c:blend(white,slate,ease(.15,.7,n)*(1-ease(.033,.119,z)))}
 },white,plumage);
 // The neck pivots inside the breast, progressively joining the turning head.
 const neck=[[.191,.077,.044,.061],[.24,.095,.075,.079],[.275,.107,.068,.074],[.315,.128,.056,.063],[.353,.141,.035,.048]];
 bird.grid(28,19,(u,t)=>{
   const [h,z,w,b]=spline(neck,t),a=u*TAU;
   return {p:[w*sin(a),h,z+b*cos(a)],c:shade(white,.92+.075*cos(a)),bones:[0,head,ease(.155,.784,t)]}
 },white,plumage);
 bird.use(head);
 bird.grid(34,23,(u,t)=>{
   const a=TAU*u,h=(t-.5)*PI,r=pow(max(.0001,cos(h)),.84);
   const z=.155+.082*r*cos(a);
   return {p:[.062*r*sin(a),.35+.057*sin(h)-.07*(z-.155),z],c:shade(white,.9+.1*ease(.289,.356,.35+.058*sin(h)))}
 },white,plumage);
 for(const s of [-1,1]){
   const p=[s*.0575,.36,.178];
   bird.ell(p,[.005,.0094,.0098],0x98654c,skin,13,8);
   bird.ell(add(p,[s*.002,0,.001]),[.0057,.0078,.0078],0x38342e,eye,14,10);
   bird.ell(add(p,[s*.005,0,.0016]),[.0036,.0053,.0054],0x131515,eye,11,7);
   bird.tube([[s*.055,.37,.175],[s*.054,.37,.188],[s*.046,.371,.202]],.0028,light,matte,5,7)
 }
 const bill=[[.205,.352,.023,.016],[.226,.349,.019,.013],[.258,.347,.014,.009],[.282,.345,.012,.009],[.296,.34,.009,.009],[.304,.332,.002,.003]];
 bird.grid(18,21,(u,t)=>{
   const [z,y,w,h]=spline(bill,t),a=u*TAU;
   return {p:[w*sin(a),y+h*cos(a),z],c:blend(0xc77b25,0xffce4a,.52+.34*cos(a))}
 },0xe1a62a,skin);
 for(const s of [-1,1])bird.ell([s*.015,.352,.246],[.0016,.0023,.0064],0x715126,matte,9,6,[.11,s*-.2,0]);
 bird.use(jaw);
 bird.ell([0,.333,.252],[.014,.0086,.044],0xdda330,skin,17,9,[-.009,0,0]);
 bird.ell([0,.332,.277],[.013,.009,.016],0xd65529,skin,14,8);
 bird.use(0);
 for(let i=-5;i<=5;i++){
   bird.ell([i*.012,.236-.00063*i*i,-.213],[.016,.006,.107-.0021*abs(i)],shade(white,.86+.017*(i+5)),matte,8,6,[.109,-i*.045,0])
 }
 for(const s of [-1,1]){
   if(airborne){
     bird.tube([[s*.045,.139,-.041],[s*.055,.153,-.147],[s*.062,.182,-.238]],.0054,pink,skin,6);
     const inner=bird.bone(),outer=bird.bone();
     const shoulder=[s*.071,.246,-.014],elbow=[s*.412,.278,.017];
     wings.push({s,inner,outer,shoulder,elbow});
     const profile=[[.053,.236,.003,.081],[.174,.263,-.005,.126],[.303,.264,.007,.11],
       [.412,.277,.016,.105],[.527,.267,.0,.088],[.654,.229,-.052,.06],[.73,.205,-.094,.009]];
     bird.grid(20,39,(u,t)=>{
       const [x,y,z,w]=spline(profile,t),a=TAU*u,h=sin(a);
       const tint=blend(white,ease(.79,1,t)>.89?light:slate,ease(-.47,.3,h));
       return {p:[s*x,y+.021*h*(1-.86*t),z+w*cos(a)],c:tint,bones:[inner,outer,ease(.37,.65,t)]}
     },light,plumage);
     for(let i=0;i<17;i++){
       const primary=i>=9,j=primary?i-9:i;
       const root=primary?[s*(.401+.019*j),.272-.0048*j,-.021+.009*j]:[s*(.108+.031*i),.25,-.012];
       const tip=primary?[s*(.458+.042*j),.236-.0077*j,-.144+.009*j]:[s*(.11+.04*i),.246,-.175+.0034*i];
       bird.use(primary?outer:inner);
       bird.tube([root,Life.lerp(root,tip,.47),tip],t=>[.028*(1-t**4)+.001,.003],(u,t)=>blend(primary?wing:slate,white,ease(.82,.94,t)),matte,7,7,Life.Y)
     }
     bird.use(0)
   }else{
     // Layered coverts lead into the folded, white-tipped primaries.
     const wingSurface=[[.111,.068,.246,.005,.008],[.067,.086,.237,.021,.047],[-.006,.087,.227,.026,.068],[-.092,.072,.23,.028,.066],[-.168,.058,.228,.019,.039],[-.236,.042,.228,.01,.021],[-.302,.023,.235,.001,.004]];
     bird.grid(21,28,(u,t)=>{
       const [z,x,y,w,h]=spline(wingSurface,t),a=u*TAU;
       return {p:[s*(x+w*sin(a)),y+h*cos(a),z],c:shade(slate,.89+.12*cos(a))}
     },slate,plumage);
     for(let i=0;i<9;i++){
       const f=i/8;
       const start=[s*(.081+.023*sin(3*f)),.16+.115*f,.032-.021*f];
       const end=[s*(.057-.029*f),.21+.038*f,-.194-.147*f];
       const mid=add(Life.lerp(start,end,.48),[.016*s,.001,0]);
       bird.tube([start,mid,end],t=>[.006*(1-t*.67),.014*(1-t**4)+.001],(u,t)=>blend(shade(wing,1.01+.082*sin(i)+.059*sin(TAU*u)),light,ease(.84,.93,t)),plumage,9,12)
     }
     for(let i=0;i<7;i++){
       const a=.52+i*.36;
       bird.ell([s*(.087+.021*sin(a)),.225+.061*cos(a),-.016-.024*cos(a)],[.006,.017,.083],shade(slate,.97+.041*cos(i)),plumage,10,6,[.051,.11*s,0])
     }
     const ankle=[s*.046,.013,.015],heel=[s*.048,.073,-.003];
     bird.tube([[s*.051,.137,.017],heel,ankle],t=>.0067-.0021*t,pink,skin,8,9);
     bird.ell(heel,[.0078,.009,.009],0xc7856d,skin);
     for(let i=-1;i<=1;i++){
       const toe=add(ankle,[i*.024,-.009,.055-.008*abs(i)]);
       bird.tube([ankle,add(ankle,[.009*i,-.006,.024]),toe],t=>.0042-.0025*t,pink,skin,6,6);
       bird.ell(toe,[.0019,.0017,.004],0x54453d,matte,7,4);
       if(i<1)bird.grid(5,4,(u,t)=>add(ankle,[(i+u)*.023*t,-.009*t,.048*t-.008*sin(PI*u)*t]),0xca826b,skin,false)
     }
   }
 }
 const root=new T.Group();decor.add(root);
 bird.build(root,U,{feathers:true,distance:11,minSize:.022,bounds:new T.Sphere(v(0,.23,0),airborne?.87:.49)});
 root.position.set(...anchor);root.rotation.y=yaw;
 function motion(t){
   const q=t+phase,u=(q%11.4),preen=airborne?0:ease(6.48,7.53,u)*(1-ease(8.9,9.96,u));
   const watch=.44*Math.tanh(sin(q*1.13)*2.76)+.195*sin(1.68*q);
   const nod=.055*sin(q*2.72)+.139*pow(max(0,sin(q*1.2)),6);
   const call=pow(max(0,cos(q*1.72)),28)*(1-preen);
   bend(bird.set(head),nape,[nod+preen*(.79+.17*sin(13*q))-.18*call,airborne?.22*watch:mix(watch,2.28*(index%2?-1:1),preen),.095*sin(q*1.6)]);
   bend(bird.set(jaw),beak,[.26*call,0,0]).premultiply(bird.set(head));
   if(!airborne)return;
   const beat=q*15.2,effort=ease(-.32,.26,cos(q*1.68));
   for(const {s,inner,outer,shoulder,elbow} of wings){
     const stroke=.155+.53*effort*sin(beat);
     bend(bird.set(inner),shoulder,[.08*effort*cos(beat),0,s*stroke]);
     bend(bird.set(outer),elbow,[.06*effort,s*.081*effort,-s*(.21+.32*effort*cos(beat-.31))]).premultiply(bird.set(inner))
   }
   const a=t*(.351+.012*index)+yaw;
   const x=anchor[0]+8.7*cos(a),y=anchor[1]+.97*cos(a*2)+.087*sin(q*2.89),z=anchor[2]+14.8*sin(a);
   root.position.set(x,y,z);
   root.rotation.set(.094*sin(2*a),atan2(-8.7*sin(a),14.8*cos(a)),.174+.075*cos(a),'YXZ')
 }
 motion(0);animations.push(motion);
 return root
}
