// Load only the adults present at this waterfront. The four heads share a
// topology and UV layout. The zipped region and expressions are in metres.
async function loadHarbourPortraits(roles){
 const {uv,faces,heads}=harbourHeads;
 const [tex,tri]=await Promise.all([unpack(uv),unpack(faces)]);
 const indices=Array.from(tri),coords=Float32Array.from(tex,q=>q/30000);
 const loader=new T.TextureLoader(),people={};
 await Promise.all(roles.map(async j=>{
   const {position,blink,smile,albedo,eyes}=heads[j];
   const [p,b,s,map]=await Promise.all([unpack(position),unpack(blink),unpack(smile),loader.loadAsync(albedo)]);
   map.anisotropy=8;
   const geometry=new Life.Shape();
   geometry.position=Float32Array.from(p,q=>q/150000);
   geometry.tex=coords;geometry.indices=indices;
   geometry.delta=Float32Array.from(b,q=>q/300000);
   geometry.smile=Float32Array.from(s,q=>q/300000);
   geometry.rig=new Float32Array(p.length);
   const tint=[0xfff0e6,0xffefe5,0xfff1eb,0xfff2e7][j];
   for(let k=0;k<p.length;k+=3){
     const y=p[k+1]/150000,z=p[k+2]/150000;
     const shadeHat=1-.23*ease(.002,.053,y);
     const shadow=shadeHat*(.67+.33*ease(-.092,.012,y+.52*z));
     geometry.paint.push(...shade(tint,shadow),Life.face)
   }
   people[j]={geometry,map,eyes}
 }));
 people.dispose=()=>roles.forEach(j=>people[j].map.dispose());
 return people
}
function harbourPortrait(root,U,people,role,variant){
 const {Shape,bend,eye,wet,matte,knit,canvas,skin}=Life;
 const {geometry,map,eyes:[x,z]}=people[role];
 const lipY=[69,58,69,74][role];
 const face=geometry.build(root,U,{map,distance:8.1,tint:[1.06,1.03,1.07,1.33][role],features:new T.Vector4(x,z,role,lipY)}),detail=new Shape();
 const gazeJoints=[];
 for(const s of [-1,1]){
   const socket=[s*x,0,z],joint=detail.bone();detail.use(joint);
   gazeJoints.push([joint,socket]);
   const R=.0139;
   detail.grid(46,42,(u,t)=>{
     const a=u*TAU,h=PI*t,r=R*sin(h),y=R*cos(h);
     const iris=blend(0x39271f,role===0?0x728882:0x824f2d,.3+.33*sin(81*a)+.24*sin(93*a));
     let c=blend(0x151417,iris,ease(.0018,.0026,r)*(1-ease(.0048,.0056,r)));
     c=blend(c,0xd1c6b9,y<0?1:ease(.0056,.0061,r));
     return {p:[socket[0]+r*cos(a),socket[1]+r*sin(a),socket[2]+y+.0012],c:shade(c,.82-.19*sin(a))}
   },0xb9ada4,eye)
 }
 detail.use(0);
 const lips=[.110,.089,.102,.116][role];
 detail.ell([0,-lipY*.001,lips-.019],[.025,.011,.006],0x341e1a,matte,18,10);
 detail.ell([0,-lipY*.001+.003,lips-.010],[.018,.0051,.0034],0xb8a59a,matte,16,9);
 if(variant>8)marketHair(detail,role,variant);
 else harbourHat(detail,role,variant);
 detail.build(root,U,{cloth:true,distance:9,bounds:new T.Sphere(v(0,-.03,0),.28)});
 const uni=face.material.uniforms;
 return (t,smile,focus)=>{
   const phase=t+variant*1.475;
   uni.wink.value=pow(max(0,cos(1.94*phase-1.25)),112);
   uni.smile.value=smile;
   for(const [j,center] of gazeJoints){
     bend(detail.set(j),center,[focus,.097*sin(phase*1.34),0])
   }
 }
}

function harbourHat(m,role,id){
 const {spline,matte,canvas,knit}=Life,r=habitatRandom(984+id);
 const baseball=id===0||id===3||id===6;
 const col=[0x1d3745,0x9e3027,0x304958,0x1f3838,0xac6039,0xe9ab49,0x682b25,0x385350,0x355470][id];
 const hair=[0x3e2d20,0x1b1514,0x726c63,0x231e1a][role];
 const w=[.085,.078,.082,.085][role],d=[.107,.09,.105,.108][role],z=[.008,.004,.001,.005][role];
 const bulk=role===1?.91:1;
 const profile=baseball?
   [[.011,.986],[.015,1.022],[.041,1.016],[.073,.93],[.101,.72],[.117,.419],[.121,.174],[.122,.001]]:
   [[.002,1.01],[.01,1.057],[.052,1.066],[.072,1.023],[.106,.879],[.127,.639],[.133,.322],[.134,.001]];
 function shape(a,t,k=1){
   const [h,width]=spline(profile,t);
   const panel=1-.035*(1-abs(sin(3*a)))*sin(PI*t);
   const forward=cos(a);
   const drape=baseball?0:.034*t*t;
   return [w*sin(a)*width*panel*k-.41*drape,bulk*h+forward*(.028+(baseball?.003:0))*(1-t)+.0016*cos(2*a),z+d*forward*width*panel*k-drape]
 }
 const fabric=baseball?canvas:knit;
 m.grid(96,30,(u,t)=>({p:shape(u*TAU,t),c:shade(col,(.71+.31*ease(.01,.31,t))*(.94+.055*cos(6*TAU*u)))}),col,fabric);
 for(let k=0;k<6;k++){
   const a=k*PI/3;
   m.tube(Array.from({length:17},(_,i)=>shape(a,i/16,1.006)),.00096,shade(col,1.37),fabric,4)
 }
 if(baseball){
   m.ell(shape(0,1),[.007,.004,.007],shade(col,.85),canvas);
   // Crown, bill with a curved edge, shadowed underside and rows of stitching.
   const visor=(i,t,y)=>{
     const a=(i-.5)*2,f=1-a*a;
     return [.086*a,.03*bulk+.018*f-.006*t-.0025*a*a+y,z+d*(.195+.74*f)+t*(.056+.032*f)*Math.pow(max(0,f),.38)]
   };
   for(const h of [0,-.004]){
     m.grid(40,9,(u,t)=>visor(u,t,h),shade(col,h?.53:.98),canvas,false)
   }
   m.tube(Array.from({length:39},(_,i)=>visor(i/38,1,-.002)),.00236,shade(col,1.48),canvas,6);
   for(const v of [.84,.91])m.tube(Array.from({length:35},(_,i)=>visor(.018+.964*i/34,v,.00029)),.00037,shade(col,1.33),matte,4);
   for(const s of [-1,1]){
     m.ell(shape(.66*s,.36,1.01),[.002,.002,.002],0x151c1f);
     m.ell(shape(1.55*s,.36,1.01),[.002,.002,.002],0x151c1f)
   }
 }else{
   m.grid(136,12,(u,t)=>{
     const a=u*TAU,g=.066*sin(PI*t)**.42-.011+.006*cos(68*a);
     const height=.012+.048*t+.021*cos(a);
     return {p:[w*sin(a)*(1.058+g),height*bulk,z+d*cos(a)*(1.051+g)],c:shade(col,.75+.4*sin(PI*t)**.38)}
   },col,knit);
 }
 // Embroidered two-peak mountain patch above the brim.
 const marker=shape(0,baseball?.39:.15,baseball?1.024:1.084);
 marker[1]=baseball?.077:.063;
 m.ell(marker,[.026,.017,.0032],0xe5d3a1,canvas,32,9);
 const patch=(x,y)=>[x*.001,marker[1]+y*.001,marker[2]+.0034-.00045*abs(x)/19];
 m.tube([patch(-17,-5),patch(-7,6),patch(1,-2),patch(7,3),patch(16,-6)],.0016,col,canvas,6);
 m.tube([patch(-12,-7),patch(-1,-6),patch(12,-7)],.00091,col,matte,4);
 // Tapered hairline along the nape, short at the temples, clear of the ears.
 const hairline=(a,t,k=1)=>{
   const depth=cos(a),nape=ease(.26,-.94,depth),h=.032*(1-t)+.022*t-t*(.050+.055*nape-.067*exp(-((depth-.195)**2)/.032));
   return [(w-.005)*sin(a)*k*(1-.15*t*t*nape),h+.0025*sin(6*a),z+(d-.003)*depth*k*(1-.23*t*t)-.004*t*nape]
 };
 m.grid(66,15,(u,t)=>hairline(1.055+u*(TAU-2.11),t),hair,matte,false);
 for(let j=0;j<145;j++){
   const a=r(1.05,TAU-1.05),k=r(.93,1.08);
   m.tube([hairline(a,0),hairline(a+.04,.61,1.02),hairline(a+.08,k,1.01)],t=>.0027*(1-.982*t),shade(hair,r(.57,1.46)),matte,4,4)
 }
 if(role===1){
   m.ell([0,-.046,-.079],[.035,.036,.032],hair,matte,22,17);
   m.tube([[0,-.037,-.095],[.013,-.063,-.119],[.03,-.112,-.133],[.039,-.18,-.116],[.027,-.224,-.098]],t=>.023*(1.1-.61*t),hair,matte,16,18);
   m.ell([.004,-.045,-.105],[.024,.025,.012],0x2d4349,canvas);
 }
}


// The work clothes are separate from the head. The coat bends about the hips
// and the feet stay planted on the boat / pier even when both hands reach out.
function harbourClothes(body,chest,{role,id,angler,coat,bib,gloves}){
 const {knit,canvas,metal,rubber,skin,matte,spline}=Life;
 const trim=0x24343b,brass=0xc9af74,thread=0xefe3c1;
 const neck=[0xa16d56,0xb98562,0xac7049,0x664131][role];
 const fabric=angler&&id%2===1?0x283842:bib;
 const ring=(height,w,d,z,color)=>{
   body.tube(Array.from({length:29},(_,i)=>[w*sin(TAU*i/28),height,z+d*cos(TAU*i/28)]),.0036,color,canvas)
 };
 for(const s of [-1,1]){
   const x=.145*s,d=s*.056;
   body.grid(24,28,(u,t)=>{
     const a=u*TAU,mid=sin(PI*t),h=.128+t*.749;
     const w=.076+.032*t+.012*mid-.041*ease(.849,1,t)+.0043*sin(39*t+1.52*cos(a))+.005*sin(t*62+sin(a)*2);
     return {p:[s*(.145-.048*t)+w*sin(a),h,d*(1-t)+.031*mid+w*1.09*cos(a)],c:shade(fabric,.83+.16*sin(a)*s+.05*cos(38*t+sin(a)*2))}
   },fabric,canvas);
   // Moulded heel, tread, high shank and a contrasting welt on the rubber boots.
   const shoe=angler?0x362f29:0x202c30,welt=angler?0x88735b:0xa7854a;
   body.ell([x,.062,d+.038],[.087,.061,.151],shoe,rubber,18,10,[0,s*.148,0]);
   body.ell([x,.033,d+.04],[.089,.027,.155],0x1c1b19,matte,18);
   body.ell([x,.042,d+.042],[.09,.013,.156],welt,matte,18);
   body.grid(16,10,(u,t)=>{
     const a=TAU*u,y=.072+t*(angler?.126:.262);
     const w=.083+.014*t+.004*cos(6*t)+.0023*sin(30*t+cos(a)*2);
     return {p:[x+w*sin(a),y,d+.018+.978*w*cos(a)],c:t>.85?welt:shade(shoe,.89+.18*t)}
   },shoe,rubber);
   for(let j=0;j<9;j++)body.ell([x,.012,d-.075+.028*j],[.069,.012,.011],0x191f22,matte,9,4)
 }
 body.use(chest);
 const profile=[[.787,.207,.154,.0],[.819,.22,.166,.0],[.89,.213,.165,.0],
   [.925,.2,.153,.0],[.971,.189,.145,.001],[1.05,.185,.146,.01],[1.16,.207,.148,.011],
   [1.267,.223,.155,.014],[1.338,.236,.142,.01],[1.388,.216,.121,.009],[1.42,.168,.102,.006],[1.447,.091,.082,.016]];
 const torso=(a,t,delta=0)=>{
   const [h,w,d,z]=spline(profile,t);
   const tuck=.009*sin(4*a+3*t)+.005*sin(8*a+8*t)+.0044*sin(37*t+3*sin(a));
   const k=delta+tuck*(.55+.32*cos(a+2));
   return [(w+k)*sin(a),h+.006*sin(2*a+2*t),z+(d+k)*cos(a)]
 };
 body.grid(54,48,(u,t)=>{
   const a=TAU*u,q=torso(a,t),h=q[1],armShadow=ease(.159,.218,abs(q[0]))*ease(1.45,1.3,h);
   const c=shade(coat,(.79+.17*ease(.82,.926,h)+.06*cos(29*t+sin(a)))*(1-.23*armShadow)*(1-.42*ease(1.33,1.46,h)));
   return {p:q,c}
 },coat,canvas);
 body.tube([[0,1.355,.018],[0,1.436,.031],[0,1.51,.045],[0,1.587,.041]],t=>.078-.021*t,neck,skin,23,12);
 // Folded waterproof hood, storm collar and elastic drawcord stops.
 const hood=shade(coat,.73);
 body.grid(45,27,(u,t)=>{
   const a=u*TAU,w=(.175-.044*cos(a))*Math.pow(max(.0001,sin(t*PI)),.411);
   const y=1.086+.324*t+.04*cos(a)*sin(PI*t);
   const fold=.017*sin(5*a+4*t)+.007*sin(12*a-3*t);
   return {p:[w*sin(a),y,-.132+.44*w*cos(a)+fold-.029*t],c:shade(hood,.8+.16*sin(PI*t)+.098*cos(5*a+4*t))}
 },hood,canvas);
 for(let j=0;j<3;j++){
   const points=Array.from({length:33},(_,i)=>{
     const a=.36+((TAU-.72)*i/32),back=ease(.07,-.94,cos(a));
     return [(.13+.008*j)*sin(a),1.374+.038*j-.087*back+.025*sin(a)**2,.01+(.128+.061*back)*cos(a)]
   });
   body.tube(points,t=>(.019+.012*sin(PI*t)),shade(coat,.75+.085*j),canvas,12,42);
   for(const pt of [points[0],points.at(-1)])body.ell(pt,[.02,.018,.019],shade(coat,.77+.083*j),canvas,10,7);
   if(j===2)body.tube(points.map(([x,y,z])=>[x,y+.026,z]),.0058,shade(hood,.62),canvas,7,38)
 }
 body.ell([0,1.42,.017],[.103,.059,.108],trim,knit,22);
 const zip=Array.from({length:24},(_,i)=>torso(0,.14+.83*i/23,.008));
 body.tube(zip,.009,shade(coat,.59),canvas);
 body.tube(zip.map(([x,y,z])=>[x,y,z+.008]),.0037,trim,metal);
 for(let j=0;j<24;j+=2){
   const [x,y,z]=zip[j];
   body.ell([x,y,z+.011],[.0051,.0028,.0024],0x9a9588,metal,6,4)
 }
 body.tube([[0,1.359,.172],[.003,1.331,.18],[.004,1.318,.18]],.0056,brass,metal);
 for(const s of [-1,1]){
   body.tube([[s*.072,1.438,.118],[s*.065,1.4,.149],[s*.068,1.386,.161]],.0036,thread,canvas);
   body.ell([s*.068,1.388,.161],[.008,.009,.007],trim,rubber);
 }
 if(!angler){
   // The bib curves with the torso. Webbing winds over the shoulders and
   // meets a pair of side-release buckles just above a chest pocket.
   body.grid(52,26,(u,t)=>{
     const a=(u-.5)*TAU,h=(.815+.473*t)-.316*ease(.68,1.8,abs(a))*t;
     const w=.222-.003*t-.011*sin(PI*t)+.0037*cos(11*a+4*t);
     return {p:[w*sin(a),h,.011+(.173+.018*t+.003*cos(9*a))*cos(a)],c:shade(bib,.79+.12*t+.08*sin(4*a))}
   },bib,rubber);
   ring(.869,.222,.177,.01,shade(bib,1.22));
   for(const s of [-1,1]){
     const strap=[[s*.112,1.25,.184],[s*.121,1.345,.163],[s*.144,1.418,.091],[s*.147,1.446,.003],[s*.164,1.371,-.112],[s*.152,1.195,-.147],[s*.14,.962,-.129]];
     body.tube(strap,[.023,.007],0x20292c,canvas,10,26);
     const buckle=[[.089,1.278],[.133,1.278],[.133,1.32],[.092,1.32],[.089,1.278]];
     body.tube(buckle.map(([x,y])=>[s*x,y,.186-.39*(y-1.278)]),.0053,brass,metal,8,10);
     body.ell([s*.111,1.284,.185],[.021,.015,.007],0x141c1b,rubber);
     body.ell([s*.113,1.257,.186],[.006,.006,.004],brass,metal)
   }
   const pocket=(x,y,k=0)=>[x,y,.209-1.8*x*x+.003*sin(41*x+7*y)+k];
   body.grid(15,10,(u,t)=>pocket((u-.5)*.22,1.06+.155*t),shade(bib,1.13),canvas,false);
   const lines=[[-.111,1.213],[-.103,1.075],[0,1.055],[.103,1.075],[.111,1.213]];
   body.tube(lines.map(([x,y])=>pocket(x,y,.003)),.0027,shade(bib,1.6),canvas,6,19);
   body.tube([pocket(-.112,1.213),pocket(0,1.213),pocket(.112,1.213)],.0084,shade(bib,.68),canvas,9,12);
   body.ell([.05,1.19,.213],[.029,.014,.004],0xd09c5e,canvas);
 }else{
   // Side-entry rain pockets, reinforced shoulder yoke and storm flap.
   for(const s of [-1,1]){
     const seam=Array.from({length:14},(_,k)=>torso(s*.89,.09+.87*k/13,.003));
     body.tube(seam,.0043,shade(coat,.74),canvas);
     const opening=Array.from({length:7},(_,k)=>torso(s*(.46+.077*k),.484-.04*k,.009));
     body.tube(opening,.009,shade(coat,.67),canvas);
     body.tube(opening.map(([x,y,z])=>[x,y,z+.006]),.0037,trim,rubber)
   }
   body.tube(Array.from({length:21},(_,j)=>torso(1.08+j*.209,.849,.006)),.006,shade(coat,.68),canvas,8);
   ring(.809,.224,.165,0,shade(coat,.59))
 }
}


// Both arms solve towards the prop. Two measured lengths and an outward
// elbow pole keep the wrist attached to the load during a lift or a wind.
function harbourArm(body,s,{coat,gloves,angler,role}){
 const {add,sub,mul,unit,cross,span,canvas,knit,rubber,skin,matte}=Life;
 const upper=body.bone(),lower=body.bone(),hand=body.bone();
 const cuff=angler?0x2c3032:gloves;
 const palm=angler?[0xbf8d6c,0xd19a76,0xb77652,0x714535][role]:shade(gloves,.64);
 const surface=angler?skin:rubber;
 const sleeve=(joint,profile,width,finish)=>{
   body.use(joint);
   body.grid(24,29,(u,t)=>{
     const [h,w]=Life.spline(profile,t),a=u*TAU;
     const fold=sin(33*t+2*cos(a)+s)-.47*cos(t*51+4*sin(a));
     const r=w*(1+.046*fold+.032*sin(5*a+t*3));
     return {p:[r*cos(a),r*width*sin(a),h],c:shade(coat,(.92+.073*fold-.14*ease(.76,1,t))*(.9+.09*cos(a)*s))}
   },coat,finish);
 };
 sleeve(upper,[[-.084,.012],[-.07,.051],[-.022,.087],[.07,.09],[.181,.082],[.271,.084],[.334,.079],[.37,.049],[.375,.005]],1.033,canvas);
 sleeve(lower,[[-.06,.014],[-.041,.061],[.02,.084],[.089,.081],[.137,.061],[.164,.052],[.196,.038],[.243,.028]],1,canvas);
 const h=angler?.184:.098,l=.287-h;
 body.grid(24,15,(u,t)=>{
   const a=u*TAU,k=(angler?.071:.093)-t*(angler?.026:.047)+.0018*sin(32*t+sin(a)*1.83)+.002*sin(a*3);
   return {p:[cos(a)*k,k*sin(a),h+l*t],c:shade(cuff,(.86+.12*cos(32*t))*(.98+.11*sin(a)))}
 },cuff,angler?knit:rubber);
 body.tube(Array.from({length:27},(_,i)=>{
   const r=angler?.07:.093;
   return [r*cos(TAU*i/26),r*sin(TAU*i/26),h+.002]
 }),.0059,shade(cuff,.75),rubber);
 body.ell([0,0,.272],[.041,.036,.041],palm,surface);
 body.use(hand);
 const finger=(arc,r,color=palm)=>{
   body.tube(arc,t=>r*(1-.25*t+.068*cos(t*PI*5))*Math.pow(max(.00001,1-t**12),.32),color,surface,9,13);
   const tip=arc.at(-1),prev=arc.at(-2);
   body.ell(Life.lerp(tip,prev,.16),[r*.71,r*.71,r*.71],color,surface,9,6);
   if(angler){
     const knuckle=arc[1];
     body.ell(knuckle,[r*.94,r*.98,r*.98],shade(color,.98),skin,9,6)
   }
 };
 // Gripping hand. The rod runs on local Z, the crank and scoop along X.
 function grip(shaft){
   const radius=shaft?.016:.012;
   const P=(x,y,z)=>shaft?[s*x,y,z]:[s*z,y,-x];
   body.ell(P(.029,.003,0),shaft?[.022,.043,.051]:[.05,.041,.026],palm,surface,14,10);
   body.tube([P(.033,.003,0),P(.061,-.008,-.011),P(.081,-.016,-.023)],t=>.035-.005*t,palm,surface,10,7);
   for(let j=0;j<4;j++){
     const z=.034-.022*j,k=radius+.009-j*.00067;
     finger([P(.035,.02,z),P(.012,k,z),P(-k*.78,.69*k,z-.002),P(-k,-.28*k,z-.003),P(-.013,-k,z-.002)],.0117-j*.00053)
   }
   finger([P(.037,-.018,.004),P(.027,-.027,.024),P(.009,-.025,.042),P(-.014,-.013,.045),P(-.022,.009,.042)],.0141,shade(palm,1.05));
   return P(.081,-.016,-.023)
 }
 // Upturned palm cradling the fish. Individual fingers wrap around the flank
 // and the opposed thumb stays on the far side of the catch.
 function cradle(depth,rise){
   body.ell([0,-.003,-.029],[.056,.027,.062],palm,surface,19,10,[-.17,0,0]);
   for(let j=0;j<4;j++){
     const x=s*(.035-.0235*j),k=1-.112*abs(j-2);
     finger([[x,0,.0],[x*1.04,.004,depth*.54],[x*1.13,rise*.27,depth*.91],[x*1.18,rise*.64*k,depth+.005],[x*1.27,rise*k,depth-.001]],.0124-.00031*abs(j-2))
   }
   finger([[-.021*s,-.004,-.061],[-.045*s,.019,-.067],[-.06*s,.048,-.056],[-.062*s,.069,-.046]],.0176);
   return [0,-.006,-.078]
 }
 function carry(){
   body.ell([.01*s,-.01,-.016],[.035,.042,.053],palm,surface,15,12,[.32,.08*s,0]);
   for(let i=0;i<4;i++){
     const z=.031-i*.021;
     finger([[s*.021,-.007,z],[s*.006,-.037,z],[s*-.021,-.045,z],[s*-.043,-.034,z],[s*-.048,-.017,z]],.0119-i*.00034)
   }
   finger([[s*.026,.004,-.04],[s*.021,.019,-.023],[-s*.006,.032,.003],[-s*.021,.019,.027]],.0155);
   return [s*.021,-.019,-.059]
 }
 function solve(shoulder,wrist){
   const offset=sub(wrist,shoulder),f=unit(offset),len=Math.hypot(...offset);
   const axis=unit(cross(f,[s*.69,-.73,-.56])),pole=cross(axis,f);
   const half=(len*len+.332**2-.281**2)/(2*len);
   const bend=Math.sqrt(max(.00009,.332**2-half**2));
   const elbow=add(shoulder,add(mul(f,half),mul(pole,bend)));
   span(body.set(upper),shoulder,elbow,.332,Life.Z);
   span(body.set(lower),elbow,wrist,.282,Life.X)
 }
 return {s,grip,cradle,carry,solve,mat:body.set(hand)}
}


// Ocean-phase sockeye have a dark blue-green back and a silver, unspotted
// flank. The fish is horizontal in the same local frame as both palms.
function marketSalmon(m){
 const {scale,wet,eye,metal,spline}=Life;
 const side=0xb6c6c4,back=0x213f4a,belly=0xe3ddcb;
 const profile=[
   [-.257,.012,.006,.014],[-.231,.024,.005,.015],[-.198,.028,.004,.017],
   [-.153,.038,.002,.023],[-.086,.057,.002,.035],[.002,.073,.002,.046],
   [.077,.078,.003,.052],[.146,.073,.008,.047],[.202,.062,.009,.041],
   [.236,.053,.01,.037],[.277,.039,.008,.029],[.313,.021,.006,.018],
   [.334,.009,.003,.01],[.338,.0004,.003,.001]
 ];
 m.grid(58,72,(u,t)=>{
   const [x,h,y,w]=spline(profile,t),a=TAU*u,n=sin(a),c=cos(a);
   let col=blend(belly,side,ease(-.84,.16,n));
   col=blend(col,back,ease(.07,.86,n));
   col=blend(col,0x4c666b,.55*ease(.206,.29,x));
   col=shade(col,(.82+.18*ease(-.174,-.065,x))*(1-.19*exp(-(((x-.205)/.012)**2))));
   const gill=1+.054*exp(-(((x-.224)/.019)**2));
   return {p:[x,y+n*h,c*w*gill+.01*sin(8*x)],c:col}
 },side,scale);
 for(const s of [-1,1]){
   const P=(x,y,z)=>[x,y,s*z+.01*sin(8*x)];
   const gill=[P(.235,.042,.032),P(.21,.019,.044),P(.214,-.016,.039),P(.234,-.031,.026),P(.253,-.029,.022)];
   m.tube(gill,.0026,0x34494a,wet,6,18);
   m.tube(gill.map(([x,y,z])=>[x+.003,y,z+.001*s]),.0018,0xcbd0bb,metal,5,18);
   m.ell(P(.275,.022,.029),[.0128,.012,.0065],0x24383a,wet,16,10);
   m.ell(P(.275,.022,.031),[.0104,.0102,.006],0xdbbf7f,metal,18,12);
   m.ell(P(.276,.022,.034),[.0072,.0074,.0053],0x111919,eye,16,10);
   m.tube([P(.334,.003,.008),P(.315,-.002,.019),P(.29,-.003,.028),P(.266,-.007,.033),P(.248,.001,.036)],.00186,0x363937,wet,5,16);
   m.tube([P(.334,0,.007),P(.311,-.007,.018),P(.287,-.009,.027),P(.264,-.012,.031)],.002,0xe3cdaf,scale,6,13);
   m.ell(P(.307,.017,.018),[.0032,.0018,.003],0x344549,wet);
   const lateral=profile.slice(1,9).map(([x,h,y,w])=>P(x,y-.05*h,w*1.009));
   m.tube(lateral,.00082,0x638082,wet,4,20);
   // Translucent-looking fins with thin rays running out from the base.
   const fin=(f,c)=>{
     m.grid(16,7,(u,t)=>{
       const q=f(u,t);
       return {p:q,c:shade(c,(.78+.23*t)*(.94+.12*cos(TAU*u*8)))}
     },c,wet,false);
     for(let i=0;i<8;i++)m.tube([f(i/8,0),f(i/8,.53),f(i/8,1)],t=>.0012-.0009*t,shade(c,1.23),wet,4,4)
   };
   fin((u,t)=>P(.208-.025*u-t*(.062+.023*u),-.014-.018*u-(.002+.019*u)*t,.039+.013*t),0x536465);
   fin((u,t)=>P(-.044-u*.027-.035*t,-.044-.009*u-.021*t,.014+.015*t),0x786f62);
   fin((u,t)=>P(-.211-.03*u-.09*t-.009*sin(t*PI),.006+s*(.018*u+t*(.007+.045*u**2)),.003*(1-t)),0x3a535b)
 }
 m.grid(22,6,(u,t)=>{
   const x=.049-u*.084-.036*t;
   return {p:[x,.061+.018*(1-u)+t*(.037-.026*u),.009*sin(8*x)],c:shade(0x365664,.78+.22*cos(PI*22*u))}
 },back,wet,false);
 m.ell([-.151,.042,-.01],[.018,.008,.005],0x334444,wet,9,6,[0,0,-.258]);
}
// Shallow enamel trays with a rolled edge, carrying a different catch at
// each boat. The tray, its load and the two hands share one transform.
function seafoodTray(m,octopus){
 const {wet,metal,eye,matte}=Life;
 const pt=(a,h,w)=>[.216*w*sin(a),h,.159*w*cos(a)];
 m.grid(56,6,(u,t)=>pt(u*TAU,-.066+t*.066,.76+.24*t),0xb1c1be,metal);
 m.ell([0,-.062,0],[.168,.011,.125],0xccd7ce,metal,28,8);
 m.tube(Array.from({length:49},(_,i)=>pt(TAU*i/48,0,1)),.0078,0xe5dace,metal,9);
 m.ell([0,-.031,0],[.193,.034,.138],0xcdddda,matte,26,7);
 if(octopus){
   const wine=0x85393c,peach=0xf8ceb2;
   m.ell([.019,.055,-.015],[.099,.076,.105],wine,wet,26,18,[.04,.46,-.56]);
   m.ell([-.058,.047,.042],[.059,.051,.069],0xa6493c,wet,20,12);
   for(const s of [-1,1]){
     m.ell([-.071,.068,.045+s*.052],[.021,.018,.013],0xbc6049,wet);
     m.ell([-.071,.07,.045+s*.059],[.012,.007,.008],0x3d231e,eye)
   }
   for(let j=0;j<8;j++){
     const a=j*TAU/8,arc=[[-.04,.035,.035]];
     let x=-.048,z=.03;
     for(let k=0;k<24;k++){
       const t=k/24,dir=a+.33*sin(5*t)+4.81*t**2;
       x+=.0088*cos(dir);z+=.0079*sin(dir);
       const y=.019+.015*cos(8*t+j)+.005*t;
       arc.push([x,y,z]);
       if(k%2===0&&k>=5)m.ell([x,y+.013*(1-t)+.003,z+.007],[.004,.004,.005],peach,wet,6,4)
     }
     m.tube(arc,t=>.0175*(1-t)**.74+.0023,shade(wine,1.07+.17*cos(j)),wet,9,25)
   }
 }
}
// The rod flexes through the last two sections. The grip is fixed to its
// cork handle and the other hand follows the rotating reel knob.
function pierTackle(body,arms,aboveWater){
 const {bend,span,metal,rubber,matte,canvas,add}=Life;
 const rod=body.bone(),tip=body.bone(),crank=body.bone(),line=body.bone();
 const seats=arms.map(arm=>{body.use(body.joints.indexOf(arm.mat));return arm.grip(arm.s===-1)});
 const length=3.34,carbon=0x122e30,silver=0xd2dbd9,alloy=0x797c6e,brass=0xbe8848;
 body.use(rod);
 const coord=z=>[0,-.225*(max(0,z)/length)**2,z];
 const begin=body.position.length/3;
 body.tube(Array.from({length:31},(_,j)=>coord(length*j/30)),t=>.012-.0096*t,carbon,metal,12,48);
 body.tube([[0,0,-.284],[0,0,-.26],[0,0,-.2],[0,0,-.02],[0,0,.085],[0,0,.13]],t=>.017+.004*cos(9*t),0xb18e5e,canvas,14,20);
 body.ell([0,0,-.277],[.023,.023,.022],carbon,rubber);
 for(const k of [-.079,-.055,.049,.121,.142,.16]){
   body.tube([[0,0,k],[0,0,k+.009]],k<.14?.0206:.014,brass,metal,12)
 }
 for(let i=0;i<8;i++){
   const z=length*(1-(1-(i+1)/8)**1.31),p=coord(z),a=.012*(1-z/length)+.004;
   body.tube([coord(z-.035),coord(z-.012)],a,0xb07546,metal,8);
   const center=add(p,[0,-.034+.021*z/length,0]);
   body.tube([p,center],.0021,alloy,metal,6);
   const w=.012-.008*z/length;
   body.tube(Array.from({length:13},(_,i)=>add(center,[w*cos(TAU*i/12),w*sin(TAU*i/12),.001])),.0014,silver,metal,5)
 }
 const last=body.position.length/3;
 for(let i=begin;i<last;i++){
   body.rig[i*3+1]=tip;body.rig[i*3+2]=ease(1.16,length,body.position[i*3+2])
 }
 const C=[0,-.103,.042],K=[.103,-.15,.042];
 body.tube([[0,-.009,.033],[0,-.051,.021],[0,-.104,.025]],.011,alloy,metal,10,7);
 body.ell(C,[.039,.043,.069],carbon,metal,17,12);
 body.tube([[0,-.108,.078],[0,-.108,.123]],.036,0x567779,metal,20);
 for(let j=0;j<=7;j++){
   const z=.084+.006*j;
   body.tube([[0,-.108,z],[0,-.108,z+.0029]],j%7?.036:.04,j%7?0xbbb596:brass,metal,18)
 }
 body.tube([[0,-.068,.077],[-.032,-.071,.121],[-.045,-.112,.147],[-.024,-.151,.12],[0,-.15,.077]],.0022,silver,metal,7,16);
 body.tube([[0,-.108,.129],[0,-.069,.47],add(coord(1.05),[0,-.03,0]),add(coord(2.18),[0,-.012,0])],.00089,0xc6c2a5,matte,4,16);
 body.use(crank);
 body.tube([C,[.053,-.103,.042],[.07,-.15,.042],K],.0068,silver,metal,10,9);
 body.ell(K,[.034,.014,.014],0x2d3131,rubber,13,8);
 body.use(line);body.tube([[0,0,0],[0,0,1]],.00153,0xbec4b5,matte,5);
 return (t,reach,turn)=>{
   const h=1.247+.012*sin(1.9*t)+.056*reach;
   const transform=bend(body.set(rod),[-.024+.023*sin(turn),h,.421+.015*cos(turn)],[-.333-.29*reach-.018*sin(3*t), .18+.036*sin(turn),-.056],Life.zero);
   const end=bend(body.set(tip),coord(1.12),[.021+.076*reach+.013*sin(5.1*t),0,0]).premultiply(transform);
   const spin=bend(body.set(crank),C,[turn,0,0]).premultiply(transform);
   const reel=v(...K).applyMatrix4(spin);
   const tipPosition=v(...coord(length)).applyMatrix4(end).toArray();
   span(body.set(line),tipPosition,[.87,-aboveWater,3.97],1,Life.X);
   arms[0].mat.copy(transform);
   arms[1].mat.copy(transform).setPosition(reel);
   return seats
 }
}
function dockWorker(decor,U,animations,people,{id,role,angler=false,origin,yaw,coat,aboveWater=4,shrimp}){
 const {Shape,bend,add,zero}=Life;
 const actor=new T.Group(),portrait=new T.Group();
 actor.position.set(...origin);actor.rotation.y=yaw;
 actor.add(portrait);decor.add(actor);
 const portraitScale=[1.013,1.102,1.01,1][role];
 portrait.scale.setScalar(portraitScale);
 const animateFace=harbourPortrait(portrait,U,people,role,angler?(3+id):id);
 const body=new Shape(),chest=body.bone();
 const dress={role,id,angler,coat:coat??[0xe79e28,0x1f8883,0xbb4d2e,0x863e27][role],
   bib:[0x233945,0x243e43,0x222d3a,0x34424a][role],gloves:[0x238976,0x197c68,0x25799b,0x248368][role]};
 harbourClothes(body,chest,dress);
 const arms=[-1,1].map(s=>harbourArm(body,s,dress));
 const tackle=angler?pierTackle(body,arms,aboveWater):null;
 const load=body.bone();body.use(load);
 const trayShrimp=shrimp?.display(actor,true);
 if(trayShrimp)trayShrimp.matrixAutoUpdate=false;
 if(!angler){
   if(id===0)marketSalmon(body);
   else seafoodTray(body,id===2)
 }
 const grip=arms.map((arm,j)=>{
   if(angler)return null;
   body.use(body.joints.indexOf(arm.mat));
   return id===0?arm.cradle(j?.047:.029,j?.082:.053):arm.carry()
 });
 body.build(actor,U,{cloth:true,shade:angler?1:.944,distance:10,
   bounds:new T.Sphere(v(0,angler?.23:.9,angler?1.87:.22),angler?5.94:1.23)});
 const clockOffset=angler?id*2.75:id*1.19;
 const tx=(p,m)=>v(...p).applyMatrix4(m).toArray();
 const frame=(t,state)=>{
   const time=t+clockOffset,pulse=sin(time*1.73),shift=sin(.874*time+.35);
   let reach,look,lean,smile,yaw,roll,focus,pitch,wrists;
   if(angler){
     const u=time%8.75;
     const tug=ease(.49,1.631,u)*(1-ease(2.18,4.07,u));
     look=ease(3.62,4.55,u)*(1-ease(5.65,6.94,u));
     const turn=TAU*(ease(.932,2.48,u)+ease(2.42,3.63,u)+ease(3.6,4.97,u));
     reach=tug;
     lean=.151-.087*tug+.015*pulse;
     const check=ease(1.93,2.73,u)*(1-ease(3.37,3.98,u));
     yaw=.127-.146*shift+(id%2?.82:-1.11)*look;
     pitch=.19+.343*check-.118*tug-.183*look+.035*pulse;
     roll=.02*shift+.074*look;
     focus=.041+.068*check;
     smile=.16*look;
     wrists=tackle(time,reach,sin(turn)*.18+.018*shift+turn)
   }else{
     const u=time%7.9;
     reach=ease(.27,1.95,u)*(1-ease(4.34,6.47,u));
     look=ease(.94,2.26,u)*(1-ease(3.81,5.29,u));
     lean=.331-.235*reach+.015*pulse;
     yaw=(id===1?-.23:.094)+.141*shift-.31*(1-reach)*sin(time*1.32);
     pitch=.553-.483*look-.045*reach+.023*sin(3.01*time+.6);
     roll=.034*sin(1.22*time)-.047*look;
     focus=.149*(1-look)+.019*look;
     smile=.044+.19*look+.043*sin(time*2);
     const twist=.053*shift+.12*reach*sin(2.07*time);
     const ang=.026*pulse+(id?-.038:.082)*reach;
     const pos=[.056*shift,.871+.338*reach+.012*pulse-(id?.057:0),.505-.022*reach+.043*cos(time*1.736)];
     const tray=bend(body.set(load),pos,[id?.106+.132*reach:.13+.05*pulse,twist,ang],zero);
     if(trayShrimp){trayShrimp.matrix.copy(tray);trayShrimp.matrixWorldNeedsUpdate=true}
     wrists=grip;
     for(const arm of arms){
       const s=arm.s,seat=id?[s*.221,-.018,0]:s<0?[-.168,-.048,-.008]:[.157,-.071,.019];
       arm.mat.copy(tray).setPosition(v(...seat).applyMatrix4(tray))
     }
   }
   const torso=bend(body.set(chest),[.012*shift,.855+.003*pulse,0],[lean,.064*shift-.033*reach,.018*sin(1.18*time)],[0,.855,0]);
   const eyeBase=tx([0,(role===1?1.561:1.586)+.004*pulse,.05],torso);
   if(!angler&&state?.free){
     // A brief glance towards a nearby visitor, then back to the tray.
     const [x,y,z]=state.free,along=x-origin[0],across=origin[2]-z;
     const distance=Math.hypot(along,across),attention=look*(1-ease(2.7,5.6,distance));
     const glance=clamp(atan2(across,along),-.79,.79);
     yaw=mix(yaw,glance+.035*shift,.91*attention);
     pitch=mix(pitch,atan2(eyeBase[1]+origin[1]-y-1.67,distance),.82*attention)
   }
   portrait.position.set(...eyeBase);portrait.rotation.set(pitch,yaw,roll,'YXZ');
   animateFace(time,smile,focus);
   for(let i=0;i<2;i++){
     const arm=arms[i];
     arm.solve(tx([arm.s*.206,1.337,.029],torso),tx(wrists[i],arm.mat))
   }
 };
 frame(0);animations.push(frame)
}
