// First-person kit for the North Beach cedar canoe. Local -Z faces the
// bow. The spare on the front seat and the painter stay behind on shore.
function outfitCanoe(hull,U){
 const {Shape,add,mul,sub,unit,span,canvas,knit,matte,metal,rubber,wet}=Life;
 const brass=0xc5a263,hemp=0xdfc498,wax=0x322719;
 const root=new T.Group();hull.add(root);
 const fit=new Shape();
 // The ends of the inwales are bolted to a laminated deck. A small coil
 // of painter sits on the spruce seat and a roll bag is lashed below it.
 for(const side of [-1,1]){
   const rail=t=>{
     const z=t*2.16,u=z/2.35;
     return [side*(.463*pow(1-u*u,.82)-.034),.318+.205*u**4,z]
   };
   fit.tube(Array.from({length:37},(_,k)=>rail(k/18-1)),.018,0xa96937,matte,10,58);
   for(let j=-8;j<=8;j++){
     const p=rail(j/9);
     fit.ell(add(p,[0,.017,0]),[.0061,.0024,.0061],brass,metal,10,4);
     fit.tube([add(p,[-.003,.0195,0]),add(p,[.003,.0195,0])],.0008,wax)
   }
   for(const z of [-1.09,-.766,.766,1.09]){
     const p=[side*(z*z>1?.341:.379),.211,z];
     fit.tube([p,add(p,[0,.105,0])],.012,0x8c512a,matte,8);
     fit.tube([p,add(p,[0,.02,0])],.0135,brass,metal,10)
   }
   for(const z of [-.312,-.564]){
     fit.tube([[.067,.12,z],[side*.164+.067,.054,z],[side*.201,-.003,z]],.012,0x203332,canvas,8,10)
   }
 }
 const line=Array.from({length:151},(_,j)=>{
   const u=j/150,a=TAU*u*5.45;
   return [.094+(.104+.022*sin(u*13))*cos(a)+.011*sin(2*a),.254+.065*u+.003*cos(a*4),-.91+.079*sin(a)]
 });
 line.push([-.044,.304,-.932],[-.076,.287,-1.023],[-.109,.239,-1.113],[-.078,.107,-1.167],[-.013,-.021,-1.29]);
 fit.tube(line,.0073,(u,t)=>shade(hemp,.76+.263*abs(cos(551*t+u*TAU))),canvas,8,286);
 fit.ell([0,.472,-2.216],[.016,.012,.016],brass,metal);
 fit.ell([0,.476,-2.216],[.01,.013,.01],wax,matte);
 fit.tube([[-.161,.393,-2.012],[0,.396,-2.013],[.161,.393,-2.012]],.009,0x683a1e,matte,9,7);
 // Knees and boots remain in the canoe when looking down.
 for(const s of [-1,1]){
   fit.ell([s*.112,.334,.9],[.12,.109,.147],0x344349,canvas,18,12);
   fit.tube([[s*.131,.331,.878],[s*.178,.344,.581],[s*.206,.31,.417],[s*.224,.117,.366],[s*.25,.036,.246]],
     t=>.102-.039*t,0x344349,canvas,18,26);
   fit.ell([s*.25,.042,.182],[.071,.072,.147],0x392f22,rubber,16,12);
   for(let j=0;j<3;j++)fit.tube([[s*.195,.064,.172+.029*j],[s*.25,.117,.158+.029*j],[s*.30,.07,.162+.029*j]],.003,hemp,knit,7,9)
 }
 fit.build(root,U,{cloth:true});
 // The same two arms follow the paddle from either camera. A fitted
 // lifejacket, yoke and cap complete the silhouette when orbiting.
 const sleeve=0x21504d,trim=0xf3b752,glove=0x263837,palm=0x182521;
 const body=new Shape(),pfd=0xc2502b,binding=0x323839,face=0xb07750;
 body.ell([0,.046,.016],[.198,.126,.151],0x344349,canvas,19,12);
 body.tube([[0,.044,.018],[0,.19,.013],[0,.415,0],[0,.49,-.019]],
   t=>[.149-.043*t+.043*sin(t*PI),.163+.052*sin(t*PI)],sleeve,canvas,24,22);
 body.ell([0,.47,-.011],[.248,.081,.126],sleeve,canvas,28,13);
 body.tube([[0,.49,-.017],[0,.64,-.014]],.071,face,Life.skin,16);
 for(const h of [-1,1]){
   body.ell([h*.092,.299,-.131],[.104,.193,.071],pfd,canvas,19,16);
   body.tube([[h*.143,.365,-.159],[h*.142,.531,-.079],[h*.138,.523,.066],[h*.128,.361,.166]],
     [.025,.05],pfd,canvas,13,19);
   body.tube([[h*.143,.41,-.151],[h*.142,.463,-.136]],.035,binding,canvas,14);
   body.tube([[h*.191,.118,.101],[h*.17,.311,.131],[h*.14,.45,.117]],.012,binding,canvas,12,9)
 }
 body.tube([[0,.101,.125],[0,.283,.136],[0,.40,.137],[0,.478,.103]],
   t=>[.046+.021*sin(PI*t),.16+.04*sin(PI*t)],pfd,canvas,28,21);
 for(let y of [.147,.222]){
   body.tube([[0,y,-.007],[0,y+.034,-.007]],[.218,.216],binding,knit,40);
   body.ell([0,y+.017,-.218],[.047,.024,.014],0x202929,rubber);
   body.ell([0,y+.017,.203],[.043,.022,.017],0x222928,rubber)
 }
 for(let j=-1;j<=1;j+=2){
   body.ell([.091*j,.362,.192],[.054,.013,.006],0xefca8a,knit,16,8,[0,0,-j*.14])
 }
 body.ell([0,.692,-.03],[.098,.134,.111],face,Life.skin,24,23);
 body.ell([0,.718,-.009],[.105,.117,.107],0x402e21,knit,24,16);
 body.ell([0,.675,-.052],[.092,.114,.101],face,Life.skin,24,16);
 for(const s of [-1,1]){
   body.ell([s*.096,.681,-.018],[.016,.033,.019],face,Life.skin);
   body.ell([s*.045,.699,-.148],[.052,.027,.013],0x1b3030,Life.eye,18,10);
   body.tube([[s*.081,.707,-.143],[s*.098,.708,-.059],[s*.097,.702,-.013]],.005,0x332816,matte,8)
 }
 body.ell([0,.674,-.15],[.015,.028,.021],0xb9815d,Life.skin);
 body.ell([0,.645,-.148],[.018,.0035,.006],0x804f3e);
 body.ell([0,.774,-.031],[.112,.087,.129],0x2c4447,canvas,26,16);
 body.ell([0,.747,-.162],[.101,.012,.088],0x22383a,canvas,26,9,[.083,0,0]);
 body.ell([0,.859,-.034],[.012,.007,.012],0x1a2b2b);
 for(let k=0;k<5;k++){
   const a=k*TAU/5;
   body.tube(Array.from({length:9},(_,j)=>[.112*cos(a)*sin(j*.208),.774+.087*cos(j*.208),-.031+.129*sin(a)*sin(j*.208)]),.0015,0x5d6a64,knit,6)
 }
 const torso=body.build(root,U,{cloth:true});
 const rig=new Shape(),handle=rig.bone(),top=rig.bone(),lower=rig.bone();
 rig.use(handle);
 rig.tube([[0,0,-.012],[0,0,.62],[0,0,1.053]],t=>[.016+.003*t,.0155+.003*t],
   (u,t)=>shade(0xc28746,.82+.085*sin(65*u+2*t)+.16*cos(32*u)),matte,22,41);
 rig.tube([[-.061,0,.009],[-.046,0,0],[0,0,-.005],[.046,0,0],[.061,0,.009]],
   t=>[.013+.012*sin(t*PI),.009+.008*sin(t*PI)],0x804028,wet,14,16);
 for(const k of [.727,.739,.816,.825])rig.tube([[0,0,k],[0,0,k+.007]],.0193,k>.8?0x582414:0xf2c675,matte,16);
 // The laminated blade has a convex power face, a central spine and a
 // thin dark rock guard. Its width tapers into the oval shaft.
 rig.grid(48,42,(u,t)=>{
   const a=u*TAU,x=cos(a),w=.017*(1-t)+.099*pow(sin(PI*pow(t,1.47)),.49);
   const y=sin(a)*(.006+.012*(1-t)*(1-x*x))*(1-t**17);
   const stripe=abs(x);
   const tint=t>.969||stripe>.97?0x572c1c:stripe>.89?0xc07a44:
     stripe>.68?0x76391d:stripe>.565?0xf3c478:stripe<.186?0x8d502a:0xc9853f;
   return {p:[w*x,y,.888+.592*t],c:shade(tint,.969+.056*sin(a*53+t*1.3))}
 },0xb87e38,wet);
 // Both gloves are built around their real contact axes. The top hand
 // cups the T grip. Four fingers wrap around the lower shaft.
 rig.use(top);
 rig.ell([0,.035,.004],[.054,.03,.043],glove,canvas,24,14);
 rig.ell([0,.05,.012],[.045,.018,.036],0x334c47,knit,20,12);
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.022,off=abs(i-1.4)*.003;
   rig.tube([[x,.048,.004],[x,.038,-.019],[x,.014,-.036+off],[x,-.014,-.028+off],[x,-.023,-.004]],
     t=>.0128-.0037*t,glove,knit,11,15);
 }
 rig.tube([[.039,.03,.023],[.047,.006,.031],[.024,-.018,.033],[.008,-.019,.02]],.014,palm,rubber,11,12);
 rig.use(lower);
 rig.ell([0,.029,.493],[.045,.027,.056],glove,canvas,22,12);
 for(let j=0;j<4;j++){
   const z=.46+j*.022;
   rig.tube([[-.007,.039,z],[-.031,.024,z],[-.032,-.007,z],[-.014,-.025,z],[.014,-.023,z]],
     t=>.0127-.003*t,palm,knit,12,16)
 }
 rig.tube([[.017,.031,.509],[.034,.013,.481],[.029,-.008,.453],[.009,-.022,.446]],.013,glove,canvas,10,11);
 for(let j=0;j<3;j++)rig.tube([[-.027,.049,.475+.009*j],[.015,.052,.483+.009*j]],.0017,j===0?trim:palm,knit,6);
 const arms=[];
 for(const s of [-1,1]){
   const upper=rig.bone(),fore=rig.bone();
   rig.use(upper);
   rig.ell([0,0,-.085],[.088,.088,.204],sleeve,canvas,18,12);
   rig.tube([[0,0,-.106],[0,0,1.09]],t=>.089-.024*t+.002*sin(t*18),sleeve,canvas,16,18);
   rig.use(fore);
   rig.ell([0,0,.034],[.069,.069,.151],sleeve,canvas);
   rig.tube([[0,0,0],[0,0,.89]],t=>.067-.018*t+.003*sin(18*t)+.0024*cos(43*t),sleeve,canvas,21,35);
   rig.tube([[0,0,.77],[0,0,.94]],t=>.056-.007*t,0x172b28,knit,20,8);
   rig.tube([[0,0,.925],[0,0,1.032]],.044,glove,knit,18);
   for(const k of [.738,.759,.804])rig.tube([[0,0,k],[0,0,k+.011]],k<.8?.058:.056,k>.8?palm:trim,knit,20);
   arms.push({s,upper,fore})
 }
 rig.build(root,U,{cloth:true});
 root.traverse(o=>o.userData.noBake=true);
 return b=>{
   root.visible=!!b;
   if(!b)return;
   const {grip,dir,wet,transfer}=strokePose(b);
   torso.visible=!!b.chase;
   torso.position.set(.039*b.side*wet,.276,.964-.057*wet);
   torso.rotation.set(-.118*wet,.102*b.side*wet,-.058*b.side*b.force,'YXZ');
   const axis=[0,.406*(1-wet),1];
   const shaft=rig.set(handle);
   span(shaft,grip,add(grip,dir),1,axis);
   rig.set(top).copy(shaft);rig.set(lower).copy(shaft);
   const side=b.side*cos(PI*b.swap*b.swap*(3-2*b.swap));
   for(const {s,upper,fore} of arms){
     const up=s===-1;
     const sign=up?-side:side;
     const wrist=v(0,.058,up?.011:.494).applyMatrix4(shaft).toArray();
     const shoulder=[.202*sign+.048*side*wet+(up?-.16:.16)*transfer,(b.chase?.756:.667)-.054*wet,.971-.132*wet];
     const delta=sub(wrist,shoulder),len=Math.hypot(...delta);
     const normal=unit([sign*.68+(up?-.6:.6)*transfer,-.92,.41]);
     const elbow=add(add(shoulder,mul(delta,.51)),mul(normal,Math.sqrt(max(.002,.346**2-.25*len*len))));
     span(rig.set(upper),shoulder,elbow);
     span(rig.set(fore),elbow,wrist)
   }
 }
}
