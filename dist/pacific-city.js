// False Creek, English Bay's south shore and Little Mountain.
// Coordinates are local UTM metres in the same Vancouver region.
function bcCurve(points,spacing=2.4){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>v(x,0,z)));
 const p=curve.getSpacedPoints(Math.ceil(curve.getLength()/spacing));
 return bcWalkLine(p.map(o=>[o.x,o.z]))
}
function bcPost(g,x,y,z,h=4.58){
 g.use('alloy').rod([x,y,z],[x,y+h,z],.078,0x415357,.052,6);
 g.use().rod([x,y,z],[x,y+.272,z],.193,0x253235,.116,6,true);
 g.use('lamp',.21).rod([x,y+h-.48,z],[x,y+h,z],.171,0xffdc93,.238,9,true);
 g.use().rod([x,y+h,z],[x,y+h+.172,z],.319,0x1b2427,.043,9,true)
}
function bcArcade(g,x,y,z,r,high,n,skin,trim,lo=0,hi=TAU){
 const P=(i,h,rad=r)=>[x+rad*cos(mix(lo,hi,i/n)),y+h,z+rad*sin(mix(lo,hi,i/n))];
 for(let i=0;i<n;i++){
   bcWindows(g,P(i,0),P(i+1,0),high,Math.ceil(high/3.7),3,skin,hash(i,n));
   g.use('alloy').rod(P(i,0),P(i,high+.15),.146,trim,.136,4);
   g.use().rod(P(i,high),P(i+1,high),.295,trim,.295,4);
   g.tri([x,y+high,z],P(i,high),P(i+1,high),0x9ea4a6)
 }
}
function bcSeawall(S,g,route,y,sidewalk){
 const points=route.points.map(([x,z])=>[x,y,z]);
 bcRibbon(g.use('stone',.83),points,12.15,0xbcbbad,y+1.4);
 // Separate lane markings leave the pedestrian lookout clear.
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],ang=atan2(b[2]-a[2],b[0]-a[0]);
   const P=bcFrame(a[0],a[2],ang),l=Math.hypot(a[0]-b[0],a[2]-b[2]);
   g.use('asphalt').box(...P(l*.5,y-.005,2.3),l,.065,4.75,0x62666a,ang);
   g.use().box(...P(l*.5,y+.033,.044),l,.01,.136,0xe6dbb7,ang);
   for(let j=0;j<l;j+=4.7)g.box(...P(j+1.02,y+.037,2.32),1.67,.011,.125,0xefad48,ang);
   g.use('stone').rod(P(0,y-.25,-5.32),P(l,y-.25,-5.32),.31,0x908d80,.31,4);
   for(let j=3.4;j<l;j+=14.44){
     if(i%2===0)bcPost(g,...P(j,y,5.07));
     if(i>2&&i<14&&j>l*.4){
       bcBench(S,g,...P(j,y,-4.134),ang);
       g.use('stone').box(...P(j+2,y+.285,-4.19),1.21,.599,1.17,0x91867b,ang);
       S.crown(...P(j+2,y+.76,-4.19),1.54,1.02,0x457234)
     }
   }
   if(sidewalk&&i<7)bcFence(g,P(0,y,-5.35),P(l,y,-5.35),1.07,2.86,0xc2c8c5,4)
 }
 g.use()
}
function scienceComplex(S,g){
 const pale=0xe6e6de,red=0xc9272d,x=-10,z=0;
 for(let j=0;j<44;j++){
   const a=TAU*j/44,X=x+39*cos(a),Z=39*sin(a);
   g.use().rod([X,-2.2,Z],[X,4,Z],.66,0x665d56,.59,6,true);
   g.rod([X,.33,Z],[X,1.533,Z],.72,0x1b3034,.76,6)
 }
 g.rod([x,2.92,z],[x,4.07,z],43.5,0xb3af9f,43.9,72,true);
 g.rod([x,4.071,z],[x,4.27,z],43.96,pale,43.87,72,true);
 bcArcade(g,x,4.23,z,33.42,8.26,44,0x517483,0xe3eef4);
 for(let j=0;j<49;j++){
   const a=TAU*j/49,P=(r,y)=>[x+r*cos(a),y,r*sin(a)],b=TAU*(j+1)/49;
   if(j%4===0){
     g.use().rod(P(36,4.29),P(35.1,13.86),.383,red,.383,7);
     g.use('alloy').rod(P(35.1,13.86),P(24,15.4),.152,pale,.152,4)
   }
   g.use('lamp',.06).rod(P(33.51,9.522),[x+33.51*cos(b),9.522,33.51*sin(b)],.112,0xff9241,.109,4);
   g.use().rod(P(42.19,4.27),P(42.19,5.49),.091,0xf8f9fa,.075,4);
   g.rod(P(42.19,5.49),[x+42.19*cos(b),5.49,42.19*sin(b)],.079,0xebece6,.075,4);
   if(j%4<2&&j>12){
     g.use('stone').box(...P(30,13.02),6.33,1.23,3.6,0xb8b7b2,a-PI/2);
     S.crown(...P(30,14.23),5.6,3.09,0x4a803a)
   }
 }
 g.use().rod([x,12.6,z],[x,13.12,z],32.82,0xe4e3dd,32.82,52,true);
 g.rod([x,13.14,z],[x,17.63,z],17.68,0x714345,18.9,66,true);
 g.use('lamp').rod([x,13.46,z],[x,14.57,z],18.65,0xff2b1b,18.93,54);
 // An inner tiled sphere and a slightly offset aluminum geodesic shell.
 bcDome(g,x,32.7,z,23.46,23.46,16.36,6,0xd1dbde,0xbec9d1,true);
 g.use().box(42.81,9.41,3.98,50.3,10.19,50.12,0xc2bdb4);
 g.box(43.38,14.62,4.13,51.4,.59,51.8,pale);
 g.box(49.23,10.17,-24.8,32.44,11.22,6.9,0xadb7b6);
 g.use('glass').box(64.9,9.04,3.4,6.54,8.9,41.5,0x486171);
 for(let j=0;j<18;j++){
   const u=j/17;
   g.use('alloy').box(68.27,9.321,-18.5+u*43.9,.141,9.45,.25,pale);
   g.use().box(22.04+u*44,10.16,29.414,.236,8.76,.715,red)
 }
 bcWindows(g,[20,6,29.24],[67,6,29.24],7.1,2,24);
 for(const a of [-1,1]){
   g.use().box(69,8.33,12*a,2.59,9.03,3.18,red);
   g.box(65,12.52,12*a,15.37,1.53,3.18,red)
 }
 S.sign(g,'SCIENCE   WORLD',68.46,10.31,1.66,20.66,2.52,-PI/2,'#18202e','#f1f3ea',.94);
 const P=bcFrame(x,0,.5);
 S.sign(g,'SCIENCE  WORLD',...P(0,11.16,33.59),16.72,1.846,.5,'#b1132b','#f9f8f3',1.2);
 for(let j=0;j<31;j++){
   const X=51+j*.81;
   g.use('stone').box(X,3.84+.075,2.7,.854,.359,29+8.6*sin(j*.1),0x8c8c86)
 }
 // Pontoons and tide markers on the former Expo waterfront.
 g.box(-49,.447,79,56,.537,4.539,0x95836d,.032);
 bcRibbon(g.use('alloy'),[[-20,3.95,134],[-23,.72,79]],3.3,0xbdc7c4,.28);
 for(let j=0;j<6;j++){
   const u=-75+10.28*j;
   g.use('cedar').rod([u,-1,78],[u,3.68,78],.226,0x604c3d,.189,6,true);
   g.use('lamp').rod([u,3.56,78],[u,3.838,78],.197,0xffde8f,.19,6,true)
 }
 g.use()
}
function bcAquabus(S){
 const ferry=S.group(),g=S.batch(),cream=0xf4f2e4,scarlet=0xdf3931;
 const stripes=[0xe02820,0xf57120,0xffc523,0x64b438,0x25a265,0x279bd0,0x4a51ac,0x813785];
 for(let s of [-1,1]){
   const col=s>0?0xb52821:0xc22f25;
   g.use().rod([1.513*s,.091,3.86],[1.513*s,.091,-4.32],.465,0x273235,.476,14,true);
   g.ell(1.512*s,.105,-4.36,.462,.471,.612,0x283437,12,6);
   g.box(1.889*s,.638,0,.145,.715,8.21,col);
   for(let j=0;j<8;j++){
     const z=3.5-j;
     g.box(s*1.961,1.1,z,.081,.712,.991,stripes[j]);
     if(j!==3&&j!==4)g.use('glass').box(s*1.886,1.988,z,.079,1.23,.962,0x486e79);
     if(j!==4)g.use('alloy').rod([s*1.967,.58,z+.519],[s*1.967,2.68,z+.519],.04,cream,.038,4);
     g.use()
   }
   for(let y of [.44,1.421,2.62])g.box(s*1.953,y,0,.105,.115,8.352,cream);
   // The centre side-door is open between grab rails. Leave the sightline
   // clear for a seated passenger and keep the bench out of the gangway.
   for(const end of [-1,1]){
     for(let i=0;i<4;i++)g.use('cedar').box((1.244+i*.13)*s,.859,end*2.29,.119,.091,2.455,0xa77b51);
     for(let z of [1.31,3.218])g.use('alloy').rod([1.452*s,.61,end*z],[1.452*s,.821,end*z],.051,0x5b6563);
     g.use().rod([s*1.79,.68,end*1.059],[s*1.79,2.66,end*1.059],.026,0xe8c441,.03,9)
   }
   for(let i=0;i<4;i++)g.use('cedar').box(1.934*s,1.088+i*.083,.019,.14,.078,2.07,0x845038);
   g.use('alloy').rod([1.833*s,2.513,-3.017],[1.833*s,2.513,3.017],.027,0xb8b5ad,.027,7);
   for(let j=-1;j<=1;j++){
     g.use().box(1.453*s,2.597,j*2,.148,.078,1.237,0x374b51);
     g.use('lamp',.42).box(1.453*s,2.55,j*2,.101,.041,1.08,0xffedc8)
   }
   g.use('lamp',.31).ell(s*1.969,2.665,-3.95,.096,.107,.117,s>0?0x43e46f:0xff4933,8,5);
   for(let z of [-3.81,-3.19,3.31]){
     g.use().rod([s*2.096,.15,z],[s*2.096,.906,z],.138,cream,.15,7,true);
     g.rod([s*2.096,.343,z],[s*2.096,.408,z],.142,0x123b6b,.15,7)
   }
 }
 g.use('cedar').box(0,.459,0,3.83,.329,8.47,0x9e7756);
 g.use().box(0,2.73,0,4.141,.22,8.534,cream);
 g.use().box(0,2.916,.855,4.177,.277,6.96,0x137b7d);
 g.box(0,1.768,-3.324,2.76,2.44,1.34,cream);
 for(let z of [-4.015,-2.624]){
   g.use('glass').box(0,2.271,z,2.62,1.09,.052,0x254654);
   g.use().box(0,2.271,z-.037,.094,1.09,.087,cream)
 }
 g.use().box(0,3.195,-3.29,3.16,.318,2.07,scarlet);
 g.rod([.2,3.25,-3.15],[.2,4.477,-3.15],.041,0x4a5150,.037,4);
 g.use('lamp',.35).ell(.2,4.475,-3.15,.138,.159,.113,0xffeab2,10,6);
 S.sign(g,'FALSE  CREEK',0,1.16,4.078,3.03,.636,0,'#137577','#f6efcd',1.09);
 S.mount(g,ferry,true);return ferry
}
function bcCreekRoute(S){
 const taxi=bcAquabus(S);
 const line=S.creek;
 const at=(m,k)=>line.at(m,k);
 const align=(s,k,inbound=false)=>{
   const d=inbound?-1:1,m=inbound?line.length-s:s;
   const [x,z]=at(m,d*k),[u,w]=at(m+3*d,d*k),[a,b]=at(m-d*3,d*k);
   return [x,z,atan2(u-a,b-w)]
 };
 const show=(s,k,t,move,inbound=false)=>{
   const [x,z,a]=align(s,k,inbound);
   taxi.position.set(x,.033+.062*sin(t*1.67),z);
   taxi.rotation.set(cos(t*1.7)*.017,-a,.026*sin(2*t),'YXZ');
   S.wake={x,z,a,wake:clamp(abs(move)/9),length:4.34,width:1.55}
 };
 S.animations.push((t,st)=>{if(st.ride?.id!=='taxi')show(12+(1+sin(t*.14))*28,0,t,1.8)});
 S.actions.taxi={
   views:3,
   locate:r=>bcAtlasTrack(S.origin,(s,k)=>at(r.inbound?line.length-s:s,r.inbound?-k:k),line.length,r.s,r.lane),
   enter(r,st){Object.assign(r,{s:0,speed:0,lane:0,inbound:false});st.hr=16.95},
   press(r,key){if(key==='ReturnFerry')r.inbound=true},
   step(r,h,u){
     r.speed=mix(r.speed,u.gas>0?24.8:u.gas<0?-5.5:0,1-exp(-1.14*h));
     r.lane=clamp(r.lane+u.right*h*4.4,-8.31,8.31);
     r.s=clamp(r.s+h*r.speed,0,line.length);
     if(r.s===line.length||!r.s)r.speed=0;
     r.next=r.s>line.length-88?(r.inbound?'lab':'market'):null
   },
   visual(r){show(r.s,r.lane,r.t,r.speed,r.inbound)},
   camera(r){
     const [x,z,a]=align(r.s,r.lane,r.inbound),P=bcFrame(x,z,a);
     if(r.view===1)return bcLook(P(-.636,1.931,.019),P(-23,3.26,.29),1.19);
     if(r.view===2)return bcLook(P(-24,5.04,-4.6),P(0,2.29,0),1.51);
     if(!r.inbound&&r.s<126){
       const t=ease(41,126,r.s);
       return bcLook(P(-21*(1-t),4.47+4.57*t,9.18+10.82*t),P(-1,5.17-1.97*t,-3.068),1.21)
     }
     return bcLook(P(0,9.04,20),P(-1,3.2,-4.48),1.21)
   },
   hud(r,tr){return [r.inbound?tr('开往科学世界','To Science World'):r.next?tr('抵达固兰湖岛','Granville Island'):tr('福溪水上巴士','False Creek'),Math.round(r.s)+' / '+Math.round(line.length)+' m',
     tr('W 前进 · S 倒车 · A / D 靠舷 · C 观景','W cruise · S reverse · A / D steer · C for the cabin')]}
 }
}


// A playable pendulum wave, inspired by the interactive floor rather than
// a claim about the current exhibit roster. Each bob has a distinct length.
function bcPendulums(S){
 // Fit below the geodesic shell's floor and above the water-side slab.
 const floor=4.317,room=S.group(-10,floor,0),g=S.batch();
 const spot=(x,y,z)=>[x-10,floor+y,z];
 const ink=0x1c2530,yellow=0xf8bc36;
 g.use('asphalt').box(0,-.11,0,23,.21,20,0x333943);
 g.use().box(0,6,-8,23,12,.4,ink);
 for(const s of [-1,1]){
   g.box(s*11,5.9,0,.2,12,18,0x243248);
   g.box(s*5.494,3.84,-5.21,2.24,7.617,1.236,0x162031);
   for(let j=0;j<8;j++){
     const c=[0xf5793d,0xffcf42,0x60c4e7,0x396581][j%4];
     g.use('lamp',.13).rod([s*7,.57+j*.68,-6.62],[s*10,1.76+j*.695,-6.62],.048,c,.04,5)
   }
   g.use('alloy').rod([s*4.42,.42,0],[s*4.42,4.7,0],.094,0xa7afae,.13,7,true);
   g.use('alloy').box(0,4.73,s*.29,8.989,.21,.08,0x9a9a98)
 }
 g.use().box(0,.24,0,10.01,.53,4.57,0x17202a);
 g.use('cedar').box(0,.533,0,10.31,.122,4.72,0x785738);
 g.use('lamp',.7).box(0,.493,2.345,10,.045,.06,yellow);
 for(let j=0;j<5;j++){
   g.use().box(0,5.286+j*.426,-5.58,11.24,.309,.3,0x2a3342);
   g.use('lamp',.42).box(0,7.99,j*2-5,13.4,.16,.189,0xffe5b1)
 }
 g.use().box(0,8.192,0,24,.158,21,0x242d35);
 g.box(0,4.15,9.977,23,8.25,.27,ink);
 // Acrylic light pipes trace the two frequencies on the side walls.
 // A small strip on the table follows each bob in real time.
 const dots=[];
 for(const s of [-1,1]){
   for(let k=0;k<=14;k++){
     g.use().box(10.85*s,4.08,-7+k*1.132,.153,8.15,.114,0x131f35);
     g.use('lamp',.42).box(10.75*s,.856,-7+k*1.132,.033,.79,.046,0xffcf79)
   }
   for(let j=0;j<2;j++){
     const path=u=>[s*10.613,3.674+1.697*sin((j+2)*u*TAU+s),-7+16*u];
     for(let k=1;k<=96;k++)g.use('lamp',.58).rod(path((k-1)/96),path(k/96),.039,j?0xff8e49:0x58cbdc,.039,4)
   }
   for(let j=0;j<9;j++){
     const z=-6.48+j*1.722;
     g.use('alloy').rod([s*7.67,7.934,z],[s*7.67,7.504,z],.077,0x333a4f,.17,8,true);
     g.use('lamp',.82).rod([s*7.67,7.483,z],[s*7.67,7.505,z],.151,0xffefdf,.15,8,true)
   }
 }
 for(let j=0;j<27;j++)g.use().box(-4.21+j*.323,2.753,-5.368,.134,5.376,.15,0x111a2d);
 g.use().box(0,6.609,-4.743,7.478,1.386,.641,0x131a2a);
 g.use('lamp',.88).box(0,5.929,-4.393,7.495,.042,.041,0xffc45b);
 S.sign(g,'W A V E    L A B',0,6.621,-4.35,6.821,.76,0,'#171f2c','#ffcf54',1.21);
 S.sign(g,'01    /    PERIOD',-5.48,3.69,-4.578,1.934,.512,0,'#172030','#79dbda',1.31);
 S.sign(g,'02    /    PHASE',5.48,3.69,-4.578,1.934,.512,0,'#172030','#ffbd60',1.24);
 const pend=[];
 for(let j=0;j<17;j++){
   const u=j/16,x=mix(-3.956,3.956,u);
   // Choose lengths so the bobs come back into phase after 62 seconds.
   const length=9.81*(62/((17+j)*TAU))**2;
   const arm=S.group(x,4.71,0,0,room),p=S.batch();
   for(let s of [-1,1])p.use('alloy').rod([0,0,s*.29],[0,-length,0],.008,0xaeb6b8,.011,4);
   const col=u<.5?blend(0x2db1b5,0x8ae6df,u*2):blend(0xffdb56,0xf06139,2*u-1);
   p.use('lamp',.271).ell(0,-length,0,.207,.207,.207,col,28,17);
   p.use('alloy').ell(-.059,-length+.094,.143,.041,.034,.019,0xfdf8eb,8,5);
   g.use('lamp',.623).box(x,.611,0,.022,.014,4.31,col);
   const mark=S.group(x,.631,0,0,room),m=S.batch();
   m.use('lamp',1.236).ell(0,0,0,.097,.016,.097,col,12,5);
   S.mount(m,mark,true);dots.push(mark);
   for(let k=0;k<8;k++)g.use('lamp',.35).box(x,.609,-1.75+.5*k,k%2?.108:.077,.024,.015,col);
   S.mount(p,arm,true);pend.push([arm,length])
 }
 S.mount(g,room,true);room.visible=false;
 S.animations.push((t,st)=>room.visible=st.ride?.id==='lab');
 S.actions.lab={
   views:3,enter(r,st){Object.assign(r,{time:6.04,amp:.52});st.hr=16.5},
   step(r,dt,u){r.amp=clamp(r.amp+u.right*.31*dt,.08,.72);r.time+=dt},
   press(r,code){if(code==='Space'){r.time=0;r.score++}},
   visual(r){
     for(const [i,[o,length]] of pend.entries()){
       o.rotation.x=r.amp*cos(r.time*Math.sqrt(9.81/length));
       dots[i].position.z=-length*sin(o.rotation.x)
     }
   },
   camera(r){
     if(r.view===1)return bcLook(spot(-5.946,2.437,3.552),spot(.366,3.13,.207),1.125);
     if(r.view===2)return bcLook(spot(5.09,6.874,4.306),spot(.561,2.397,0),1.082);
     return bcLook(spot(0,2.446,8.89),spot(0,2.908,0),1.167)
   },
   hud(r,tr){return [tr('摆球波','Pendulum wave'),Math.round(r.amp*180/PI)+'°  ·  '+(r.time%62).toFixed(1)+' / 62 s',
    tr('A / D 改变摆角 · 空格同时释放 · 62 秒后再次同步','A / D set amplitude · Space releases all 17 bobs · Watch them sync at 62 s')]}
 }
}
function buildScience(S){
 const g=S.batch(),route=S.walk;
 const level=4.067;
 scienceComplex(S,g);
 bcSeawall(S,g,route,level,true);
 for(let j=0;j<19;j++){
   const [x,z]=route.at(5+j*28.7,8.658);
   S.tree(x,S.base(x,z),z,R(6.6,11.6));
   if(j%3!==0)S.crown(x,4.48,z,R(4,7),R(1.2,2.45),0x326436)
 }
 // The south and north seawalls, then Expo/Canada Line guideway and pylons.
 for(const [a,b] of [[-243,-1],[126,1]]){
   for(let j=0;j<30;j++){
     const x=-393+j*14;
     g.use('stone').box(x,1.58,a,14.06,4.53,3.46,0x838b84);
     if(x> -113&&b<0||x> -158&&b>0)continue;
     if(j%2)bcPost(g,x,3.85,a,4.31);
     else S.tree(x,3.713,a+b*5,R(7,11))
   }
 }
 for(let j=0;j<18;j++){
   const z=-288+j*33.3;
   g.use().box(168,9.58,z,1.84,16.47,3.16,0xa0a29b);
   g.box(168,17.08,z,9.778,2.68,33.76,0xbabcb6);
   g.use('lamp',.19).box(163.14,17.29,z,.063,.18,32.81,0xffbd63)
 }
 for(let j=0;j<17;j++){
   const X=R(-366,-126),Z=R(-182,-39);
   bcYacht(g,X,0,Z,R(-.49,.58),R(6,14),j)
 }
 for(let i=0;i<30;i++){
   const x=-344-57*i,z=73+Math.sin(i*.4)*109+min(314,19*i);
   if(S.base(x,z)<.25&&i%4===0&&S.creek.project(x,z).d>64)bcYacht(g,x,0,z,R(0,2.1),R(9,22),i)
 }
 // Granville Island landing. The full public market is a linked existing scene.
 g.use('cedar').box(-2273,1.24,29.1,85,2.76,17,0x937254,-.255);
 for(let j=0;j<7;j++){
   const x=-2315+14*j,z=61-3.512*j;
   g.use().box(x,7.71,z,13.85,10,22,pick([0xb54e31,0xe2cc91,0x506c74]));
   for(let s of [-1,1]){
     g.quad([x,16,z-11],[x+s*7.24,12.45,z-11],[x+s*7.24,12.45,z+11],[x,16,z+11],0x526271);
     g.tri([x,16,z-11],[x+s*7.24,12.45,z-11],[x,12.45,z-11],0xc6c3ae)
   }
   bcWindows(g,[x-5.5,4.71,z-11.13],[x+5.5,4.71,z-11.13],6.139,2,5);
   g.use('cedar').rod([x,-1,z-27],[x,4.08,z-27],.32,0x58473b,.31,7,true)
 }
 for(let j=0;j<49;j++){
   const x=R(-2050,-451),z=R(-30,516);
   if(S.base(x,z)<-.04&&S.creek.project(x,z).d>65)bcYacht(g,x,0,z,R(-.96,1.34),R(8,16),j)
 }
 S.mount(g);bcCreekSide(S);bcCreekRoute(S);bcPendulums(S);
 S.ground=()=>level+.042;
 S.allows=(x,z)=>route.project(x,z).d<4.89;
 S.gaze=(m,x,h,z)=>{
   const [u,w]=route.at(m+8),a=atan2(u-x,z-w);
   const face=atan2(-10-x,z);
   return [bcAngle(face,a,.083*ease(54,140,m)*(1-ease(461,531,m))),.099+.141*ease(81,198,m)*(1-ease(341,521,m)),1.72-.57*ease(134,211,m)+.54*ease(398,536,m)]
 };
 S.people=bcPromenade(S,route,29,14,route.length-3.5,2.98)
}
async function buildCityPark(S){
 if(S.d.id==='science')buildScience(S);
 if(S.d.id==='kits')await buildKits(S);
 if(S.d.id==='queen')await buildQueen(S);
}


// Kitsilano. Follow the surveyed outline, including the curved indentation
// in the south deck. A separate water material keeps the lanes above sea level.
function bcKitsPool(S,g){
 const edge=[[-257,-35],[-219,-43],[-199,-45],[-176,-46],[-156,-44],[-137,-42],[-121,-38],[-121,-5],
   [-142,-1],[-174,0],[-180,-8],[-183,-11],[-185,-13],[-193,-16],[-202,-16],[-209,-14],[-218,-6],[-257,-16]];
 const deck=3.34,surface=3.142,base=2.78;
 bcPlatform(g.use('stone',.94),[[-267,-37],[-232,-45],[-194,-50],[-148,-49],[-115,-42],[-111,17],[-267,17]],-2,base,0xb6aa90,0x71614c);
 const pool=new T.Shape(edge.map(([x,z])=>new T.Vector2(x,-z)));
 const geo=new T.ShapeGeometry(pool);geo.rotateX(-PI*.5);geo.translate(0,surface,0);
 // Local ripples, aerated water and the submerged part of each swimmer.
 const strokes=uniform(Array.from({length:5},()=>new T.Vector4()));
 const mat=S.keep(new T.ShaderMaterial({uniforms:{...S.U,strokes},side:T.DoubleSide,vertexShader:worldVert,fragmentShader:GLSL+`
 uniform vec4 strokes[5];
 varying vec3 wp;
 void main(){
   vec2 p=wp.xz;
   float u=timeWind*.669;
   vec2 dn=vec2(fnoise(p*2.9+u),fnoise(p.yx*2.4-u))-.5;
   float white=0.,shadow=0.;
   for(int i=0;i<5;i++){
     vec4 s=strokes[i];
     vec2 d=p-s.xy;
     if(abs(d.y)>2.6||abs(d.x)>6.) continue;
     vec2 dir=vec2(cos(s.z),sin(s.z));
     vec2 q=vec2(-dot(d,dir),dot(d,vec2(-dir.y,dir.x)))+dn*.131;
     float along=q.x,side=abs(q.y);
     float lengthwise=1.-smoothstep(.55,.897,abs(along-.27));
     float limb=abs(side-.107-.03*sin(timeWind*9.+12.*along));
     shadow=max(shadow,max((1.-smoothstep(.087,.236,side))*lengthwise,
           (1.-smoothstep(.023,.101,limb))*(1.-smoothstep(.34,.52,abs(along-.94)))));
     float trail=smoothstep(-.68,.09,along)*(1.-smoothstep(.6,5.54,along));
     float front=side-.233-.216*along;
     float ripple=sin(front*31.-3.32*timeWind+dn.x*3.);
     float crest=(1.-smoothstep(.008,.423,abs(front)))*trail;
     dn+=s.w*crest*(vec2(-.18,sign(q.y))*ripple*.71+dn*.49);
     float foot=1.-smoothstep(.04,.53,length(vec2((along-1.24)*.61,q.y)));
     float churn=(1.-smoothstep(.027,.21+.121*max(0.,along),side))*trail;
     white+=s.w*(.53*crest*(.21+.79*max(0.,ripple))+.892*foot+.43*churn);
   }
   vec3 Nw=normalize(vec3(dn.x*.488,1.,dn.y*.33));
   vec3 V=normalize(cameraPosition-wp);
   float f=1.-clamp(dot(Nw,V),0.,1.);
   vec3 R=reflect(-V,Nw);
   vec2 xy=p+dn*.294;
   float seam=smoothstep(.021,.056,min(fract(xy.x*3.),fract(xy.y*3.)));
   vec3 ink=mix(vec3(.064,.558,.603),vec3(.219,.845,.8),seam*.23+.85*N(xy*.14));
   float lane=step(.39,xy.x+254.)*step(xy.x,-123.)*step(-34.,xy.y)*step(xy.y,-18.)*smoothstep(.44,.48,abs(fract((xy.y+32.)/3.5)-.5));
   ink=mix(ink,vec3(.043,.136,.231),lane*.73);
   ink*=.894+.24*pow(1.-abs(sin(xy.y*13.+u+9.*dn.x)*cos(xy.x*12.+dn.y*5.-u)),4.);
   vec3 sky=mix(vec3(.228,.364,.44),vec3(.769,.916,.979),smoothstep(-.17,.295,R.y));
   ink=mix(ink,vec3(.022,.184,.217),shadow*.743);
   ink=mix(ink,sky,.098+.82*pow(f,3.));
   ink+=vec3(1.,.926,.681)*pow(max(0.,dot(R,normalize(vec3(-.817,.433,-.131)))),504.);
   if(white>.007){
     float foam=fnoise(p*17.+vec2(timeWind*1.63,0.))+N(p*57.+dn*2.1)*.48;
     ink=mix(ink,vec3(.931,1.,1.),min(.94,white*(.14+1.39*smoothstep(.36,1.07,foam))));
   }
   gl_FragColor=vec4(grade(ink,distance(cameraPosition,wp),wp.y),1.);
 }`}));
 S.decor.add(new T.Mesh(geo,mat));
 const rim=bcWalkLine([...edge,edge[0]]);
 const poolWalk=(x,z)=>x< -107&&x> -266&&z> -42&&z<19;
 for(let i=0;i<edge.length;i++){
   const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length],a=atan2(v-z,u-x),P=bcFrame(x,z,a);
   const len=Math.hypot(u-x,v-z);
   g.use().box(...P(len/2,3.053,0),len+.17,.68,.42,0xeeece0,a);
   g.use().box(...P(len/2,3.162,.223),len+.02,.087,.046,0x3884ae,a);
   g.use('stone',1.2).box(...P(len/2,3.05,-1.64),len+.73,.555,3.18,0xddd3bd,a);
   if(i<=5)bcFence(g,P(0,3.34,-2.41),P(len,3.34,-2.41),1.1,2.21,0x798788,4);
   if(i===6||i===17){
     for(let j=0;j<4;j++){
       const s=4.31+3.45*j;
       g.use().box(...P(s,3.48,-.585),.43,.342,.47,0xf6f3e3,a);
       g.box(...P(s,3.69,-.538),.67,.153,.739,0x326e99,a)
     }
   }
 }
 for(let j=0;j<5;j++){
   const z=-33.75+j*3.5;
   g.use().rod([-256.89,3.165,z],[-121.23,3.165,z],.041,0xdbe4e9,.043,4);
   for(let i=0;i<167;i++){
     const x=-255.78+i*.8;
     const color=i<12||i>154?0xdf4b2e:i%4===0?0xf5f5ec:0x197cb2;
     g.rod([x-.32,3.171,z],[x+.32,3.171,z],.065,color,.065,8,true)
   }
 }
 for(let i=0;i<8;i++){
   const [x,z]=rim.at(183+12.9*i,-1.38);
   for(const s of [-1,1])g.use('alloy').rod([x+s*.4,3.19,z],[x+s*.4,4.19,z],.042,0xd9dad7,.042,6);
   if(i%2===0)bcBench(S,g,x,3.33,z+2.61,PI)
 }
 for(let i=0;i<18;i++){
   const x=-255+7.52*i;
   g.use().rod([x,2.475,2],[x,4.63,2],.041,0x40545c,.039,4);
   if(i<17){
     for(let j=0;j<8;j++)g.rod([x,3.58+.15*j,2],[x+7.52,3.58+.15*j,2],.012,0x496772,.012,3)
   }
 }
 S.sign(g,'KITSILANO   POOL',-153,4.76,2.076,8.402,.931,0,'#24596d','#fff9e6',.42);
 S.sign(g,'SALT WATER     /     137 m',-153,3.95,2.093,5.486,.561,0,'#1f6a7a','#ede4ba');
 g.use().box(-153,4.762,2.045,8.454,.99,.05,0xe9e2c5);
 g.box(-153,3.95,2.048,5.534,.616,.056,0xd9d5b8);
 S.sign(g,'KITSILANO   POOL',-153,4.76,2.016,8.402,.931,PI,'#24596d','#fff9e6',.42);
 S.sign(g,'SALT WATER     /     137 m',-153,3.95,2.016,5.486,.561,PI,'#1f6a7a','#ede4ba');
 const bodies=[];
 for(let j=0;j<5;j++){
   const root=S.group(),p=S.batch(),skin=0xc39173,cap=[0xffab25,0xeb4121,0x183357,0x246eac,0xecebe1][j];
   p.use('skin').ell(.348,.039,0,.138,.122,.108,skin,15,10);
   p.ell(.339,.092,0,.132,.075,.106,cap,16,11);
   for(const s of [-1,1]){
     p.use('glass').ell(.431,.021,s*.063,.032,.026,.037,0x183849,11,8);
     p.use().rod([.433,.036,s*.068],[.365,.05,s*.11],.011,0x101a25,.009,5);
     p.rod([.365,.05,s*.11],[.284,.034,s*.096],.009,0x101a25,.009,5)
   }
   p.rod([.446,.018,-.047],[.446,.018,.047],.007,0x33394c,.007,5);
   p.use('skin').ell(.091,-.018,0,.22,.136,.195,j%2?0x24406f:0x173748,16,9);
   p.ell(.193,.029,0,.105,.081,.252,skin,16,8);
   p.ell(.254,.014,0,.127,.085,.09,skin,14,8);
   p.ell(-.14,-.052,0,.236,.119,.15,0x173555,16,8);
   p.ell(-.405,-.061,0,.184,.117,.146,0x1b3143,16,8);
   p.use('paint',.67).ell(-.118,.051,.015,.171,.015,.044,0x74c1cb,14,6);
   S.mount(p,root,true);
   const arms=[],legs=[],splash=bcSpray(S,j===0?226:57),kick=bcSpray(S,j===0?145:41);
   for(const s of [-1,1]){
     const arm=S.group(.159,0,s*.187,0,root),part=S.batch();
     // Shoulder through wrist as a single curved surface, so neither joint
     // opens as the arm clears the water. Smoothly taper into the palm.
     const armLine=[[-.052,.011,0,.034,.039],[.024,.012,.014,.073,.071],
       [.114,.067,.04,.061,.056],[.191,.131,.058,.05,.048],
       [.233,.137,.059,.046,.045],[.299,.104,.058,.051,.042],
       [.399,.042,.056,.038,.031],[.461,-.007,.055,.027,.027],
       [.507,-.037,.06,.024,.041],[.559,-.077,.059,.016,.038],[.609,-.108,.062,.003,.004]];
     part.use('skin').patch(15,42,(u,t)=>{
       const [x,y,z,w,b]=Life.spline(armLine,t);
       const theta=.592-1.21*ease(.256,.48,t);
       return [x-w*sin(theta)*sin(u*TAU),y+w*cos(theta)*sin(u*TAU),s*z+b*cos(u*TAU)]
     },skin,true);
     part.ell(.501,-.064,s*.027,.041,.017,.014,skin,9,7);
     S.mount(part,arm,true);arms.push(arm);
     const leg=S.group(-.441,-.087,s*.092,0,root),lower=S.batch();
     const legLine=[[.014,.012,.079,.091],[-.159,.026,.094,.076],[-.329,.016,.077,.064],
       [-.405,.012,.057,.055],[-.516,.042,.069,.061],[-.628,.05,.053,.047],
       [-.768,.047,.034,.031],[-.827,.067,.043,.039],[-.948,.041,.024,.041],[-.99,.039,.001,.002]];
     lower.use('skin').patch(12,27,(u,t)=>{
       const [x,y,r,b]=Life.spline(legLine,t);
       return [x,y+r*sin(u*TAU),b*cos(u*TAU)]
     },skin,true);
     S.mount(lower,leg,true);legs.push(leg)
   }
   bodies.push((x,z,a,t,q)=>{
     const phase=1.31*t;
     strokes.value[j].set(x,z,a,q);
     root.position.set(x,surface+.013+.016*sin(phase*2),z);
     root.rotation.set(.249*cos(phase),-a,0,'YXZ');
     arms.forEach((p,k)=>p.rotation.z=PI*k-phase);
     legs.forEach((p,k)=>p.rotation.z=.133*sin(phase*3+k*PI)*q-.019);
     splash(x,z,a+PI*.5,q*(.338+.573*(1-abs(sin(phase)))),.554,-1.19,3.43,surface,.412);
     kick(x,z,a+PI*.5,q*(.556+.249*sin(phase*6)),.139,4.31,2.39,surface,.265)
   })
 }
 function locate(r){
   const u=r.s%268,x=u<=134?-256+u:-122-(u-134);
   const turn=min(u,268-u)<1.18&&r.s>2?PI*(1+ease(-1.18,1.18,u<134?u:u-268)):PI*ease(132.82,135.18,u);
   return [x,-24.984+r.lane,turn]
 }
 S.animations.push((t,st)=>{
   for(let i=0;i<5;i++){
     if(i===0&&st.ride?.id==='swim')continue;
     const [x,z,a]=locate({s:19+i*52+t*(1.11+.069*i),lane:[0,-7.01,-3.5,3.5,7.1][i]});
     bodies[i](x,z,a,t+i*.907,.58)
   }
 });
 S.actions.swim={
   views:3,enter(r,st){r.s=r.lane=r.speed=r.strokes=0;st.hr=14.12},
   step(r,h,u){
     r.lane=clamp(r.lane+u.right*h*1.43*cos(locate(r)[2]),-1.14,1.14);
     r.speed=mix(r.speed,3.29*u.gas,1-exp(-2.697*h));
     r.s=max(0,r.s+h*r.speed);r.strokes+=abs(h*r.speed)*1.2;r.score=Math.floor(r.s/134)
   },
   visual(r){bodies[0](...locate(r),r.strokes,min(1,abs(r.speed)*.371))},
   camera(r){
     const [x,z,a]=locate(r),P=bcFrame(x,z,a);
     if(r.view===1)return bcLook(P(.521,3.39+.039*sin(3*r.strokes),0),P(11,3.9,0),1.11);
     if(r.view===2)return bcLook(P(2.17,3.824,-2.566),[x,3.222,z],1.34);
     return bcLook(P(-3.28,4.57,-.78),P(.66,3.27,0),1.21)
   },
   hud(r,tr){return [tr('海水泳池','Saltwater pool'),Math.round(r.s)+' m  ·  '+r.score+tr(' 趟',' lengths'),tr('W 游泳 · 靠近池边自动转身 · C 水面视角','W swim · Auto turn at each end · C for water level')]}
 };
 return poolWalk
}
function bcParasol(S,g,x,y,z,r,c){
 g.use('alloy').rod([x,y-.24,z],[x,y+2.383,z],.028,0xe9e3c9,.021,6);
 for(let j=0;j<12;j++){
   const a=j*TAU/12,b=a+TAU/12;
   const P=(t,q)=>[x+r*q*cos(t),y+2.39-.35*q**1.44,z+r*q*sin(t)];
   const col=j%2?0xf8efd4:c;
   for(let k=0;k<3;k++){
     const q=k/3,p=q+1/3;
     g.use().quad(P(a,q),P(b,q),P(b,p),P(a,p),col)
   }
   g.rod(P(a,0),P(a,1),.008,0xd9d9d0,.008,3);
   const t=P(a,1),u=P(b,1);
   g.quad(t,u,[u[0],u[1]-.112,u[2]],[t[0],t[1]-.116,t[2]],shade(col,.84))
 }
}


async function bcBeachMatch(S,g){
 const court=S.group(145.54,2.422,-195.411,.493);
 const F=bcFrame(court.position.x,court.position.z,.493);
 const P=(x,y,z)=>F(x,2.422+y,z);
 const lines=S.batch();
 lines.use('sand').box(0,-.2,0,16.4,.389,22.94,0xe9cc95);
 for(const s of [-1,1]){
   lines.use().box(s*4.01,.018,0,.071,.037,16.11,0x225bb3);
   lines.box(0,.016,s*8.04,8.07,.036,.068,0x225bb3);
   lines.use('alloy').rod([s*4.731,0,0],[s*4.731,2.925,0],.051,0x989da1,.046,7,true);
   lines.use().rod([s*4.731,0,0],[s*4.731,1.9,0],.124,0xdd7417,.126,8,true);
   lines.rod([s*4.11,1.586,0],[s*4.11,3.397,0],.011,0xffffff,.011,4);
   for(let i=0;i<6;i++)lines.rod([s*4.11,2.478+i*.16,0],[s*4.11,2.58+i*.16,0],.015,0xe5482a,.015,4)
 }
 for(let j=0;j<67;j++){
   const x=-4.11+j*8.22/66;
   lines.rod([x,1.384,0],[x,2.396,0],.0054,0x14232a,.0054,3)
 }
 for(let j=0;j<9;j++)lines.rod([-4.12,1.393+j*.124,0],[4.12,1.393+j*.124,0],.0051,0x14232a,.0051,3);
 for(let y of [1.392,2.398])lines.box(0,y,0,9.396,.061,.032,0xffefbd);
 const net=S.mount(lines,court);
 for(let x of [11.889,23.62])for(let z of [-23.5,.21]){
   const m=net.clone();m.position.set(x,.102,z);court.add(m)
 }
 const game=S.group(0,0,0,0,court),ball=S.group(0,0,0,0,game),leather=S.batch();
 for(let i=0;i<9;i++){
   leather.use('paint',.18).patch(4,13,(s,t)=>{
     const q=(i+s)/9*TAU+1.03*sin(t*PI),p=(t-.5)*PI;
     return [.124*cos(p)*sin(q),.124*sin(p),.124*cos(p)*cos(q)]
   },[0xffcb20,0x205092,0xf4f0e7][i%3])
 }
 S.mount(leather,ball,true);
 const spot=S.shadow(0,.017,0,.224,.191,.91,0,game);
 const mark=S.batch(),target=S.group(0,0,0,0,game);
 for(let j=0;j<32;j++){
   const arc=i=>[.58*cos(TAU*i/32),.048,.58*sin(TAU*i/32)];
   mark.use('lamp',.69).rod(arc(j),arc(j+1),.021,0xffd65b,.021,4)
 }
 S.mount(mark,target,true);
 const pair=await Promise.all([bcAthlete(S,1,0x187cb3,'volley',game),bcAthlete(S,2,0xe57729,'volley',game)]);
 const shadows=pair.map(()=>S.shadow(0,.028,0,.7,.47,.57,0,game));
 function ready(r){
   Object.assign(r,{phase:'serve',bx:r.x,by:1.31,bz:5.57,touch:-4,swing:-7,strike:-6,rally:0,buf:0})
 }
 function hit(r,fromPlayer){
   r.phase=fromPlayer?'out':'in';
   r.bx=fromPlayer?r.x:r.foe;r.by=1.48;r.bz=fromPlayer?5.42:-5.38;
   const target=fromPlayer?clamp(r.x*-.76+sin(r.t*3)*2.9,-3.82,3.82):3.39*sin(r.rally*2.51+r.matches+.315);
   r.tx=target;r.tz=-r.bz;
   r.span=fromPlayer?1.63:max(1.31,1.99-r.rally*.04);
   r.fx=r.bx;r.fz=r.bz;r.elapsed=0;
   if(fromPlayer){r.rally++;r.swing=r.t}else{r.strike=r.t}
 }
 function score(r,win){
   r.matches++;if(win)r.score++;else r.other++;
   r.phase=win?'point':'miss';r.touch=r.t
 }
 function shot(r){
   if(r.phase==='serve')hit(r,true);
   else if(r.phase==='in'){r.buf=.271;r.swing=r.t}
   else if((r.phase==='point'||r.phase==='miss')&&r.t-r.touch>.63)ready(r)
 }
 function place(r){
   target.visible=r.phase==='in';target.position.set(r.tx||0,0,5.97);
   ball.position.set(r.bx,r.by,r.bz);spot.position.set(r.bx,0,r.bz);
   spot.scale.setScalar(1+r.by*.119);
   ball.rotation.set(3.2*r.t,0,r.t*1.9);
   for(let j=0;j<2;j++){
     const {actor,pose}=pair[j],d=j?-1:1;
     const x=j?r.foe:r.x,stretch=1-ease(.052,.323,abs(r.t-(j?r.strike:r.swing)));
     const lean=sin(r.t*5.43)*.03;
     actor.position.set(x,0,d*6.13);actor.rotation.y=j?0:PI;
     shadows[j].position.x=x;shadows[j].position.z=d*6.11;
     pose(r.t,{hips:[0,.729+stretch*.081+lean,0],lean:.27-.213*stretch,turn:0,look:-.25,
       arms:s=>[s*(.164-.078*stretch),1.02+.37*stretch+lean,.507+.128*stretch],feet:s=>[s*.242,.107,s*.098]})
   }
 }
 S.animations.push((t,st)=>{
   if(st.ride?.id==='volley')return;
   const b=sin(t*1.54);
   place({t,bx:b,by:1.28+(1-b*b)*2.69,bz:b*5.31,x:1.06,foe:-1.06,swing:-1,strike:-1})
 });
 S.actions.volley={
   views:3,
   enter(r,st){Object.assign(r,{x:0,foe:0,matches:0,other:0});st.hr=16.91;ready(r)},
   press(r,key){if(key==='Space')shot(r)},
   step(r,h,u){
     r.x=clamp(r.x+h*u.right*4.82,-4.3,4.3);
     if(r.phase==='serve'){r.bx=r.x;return}
     if(r.phase==='miss'||r.phase==='point'){
       r.by=.123+.41*abs(sin((r.t-r.touch)*8))*exp(-3*(r.t-r.touch));
       if(r.t-r.touch>1.71)ready(r);return
     }
     r.elapsed+=h;r.buf=max(0,r.buf-h);
     const f=r.elapsed/r.span,going=r.phase==='out';
     r.bx=mix(r.fx,r.tx,f);r.bz=mix(r.fz,r.tz,f);
     r.by=1.486+4.905*r.elapsed*(r.span-r.elapsed);
     if(going){
       const reach=r.rally%4===0?1.16:3.87;
       r.foe+=clamp(r.tx-r.foe,-h*reach,h*reach);
       if(f>=1){
         if(abs(r.foe-r.bx)<.92&&r.rally<6)hit(r,false);
         else if(r.by<.137)score(r,true)
       }
     }else if(f>.88&&f<1.096&&r.buf>0&&abs(r.x-r.bx)<1.04){
       r.buf=0;hit(r,true)
     }else if(r.by<.14)score(r,false)
   },
   visual:place,
   camera(r){
     if(r.view===1)return bcLook(P(r.x,1.87,5.879),P(r.bx*.56,2.79,-2.971),.853);
     if(r.view===2)return bcLook(P(14.03,5.27,.245),P(0,1.94,0),1.01);
     return bcLook(P(.62*r.x,4.24,13.5),P(.31*r.bx,.938+r.by*.091,.48),1.02)
   },
   hud(r,tr){
     const data=tr('你 ','You ')+r.score+'  ·  '+r.other+tr(' 对手',' Rival');
     const msg={serve:tr('按空格发球','Space to serve'),out:tr('准备接球','Get ready'),in:r.elapsed/r.span>.748?tr('现在击球','Hit now'):tr('移到金圈','Move to the ring'),
       miss:tr('对方得分','Rival scores'),point:tr('你得分了','Your point')};
     return [msg[r.phase],data+'  ·  '+tr('回合 ','Rally ')+r.rally,tr('A / D 移动到金圈 · 提示击球时按空格','A / D reach the gold ring · Space on “Hit now”')]
   }
 }
}


async function buildKits(S){
 const g=S.batch(),walk=S.walk;
 S.U.siteSize.value.set(568,389);S.U.siteMid.value.set(-52,6,-102);
 const onDeck=bcKitsPool(S,g);
 await bcBeachMatch(S,g);
 const shore=(x,z)=>onDeck(x,z)?3.37:S.base(x,z)+.064;
 S.ground=shore;
 S.earth=(x,z)=>onDeck(x,z)?min(2.73,S.base(x,z)):S.base(x,z);
 S.allows=(x,z)=>walk.project(x,z).d<4.54||x> -97&&x<183&&z<19&&z> -213&&shore(x,z)>.28;
 S.onFoot=(x,z)=>x<-113?'swim':z<-14&&x<91?'rest':'volley';
 // A level link from the bicycle path to the southern edge of the pool.
 const ground=S.ground;
 S.ground=(x,z)=>x< -81&&z> -24&&z<19?mix(ground(x,z),3.43,ease(-81,-108,x)):ground(x,z);
 S.earth=(x,z)=>onDeck(x,z)?min(2.73,S.base(x,z)):x< -81&&z>=-4?min(S.ground(x,z)-.032,S.base(x,z)):S.base(x,z);
 const path=new Array(Math.ceil(walk.length/1.25)+1).fill(0).map((e,i)=>{
   const [x,z]=walk.at(i*1.25);
   return [x,S.ground(x,z),z]
 });
 bcRibbon(g.use('asphalt'),path,4.72,0x727672,.38);
 for(let i=0;i<path.length;i+=2){
   const [x,y,z]=path[i],k=walk.at(i*1.25+1);
   g.use().box(x,y+.017,z,.741,.016,.087,0xe4b443,atan2(k[1]-z,k[0]-x))
 }
 for(let i=0;i<28;i++){
   const x=R(-254,123),z=R(24,94);
   S.tree(x,S.base(x,z),z,R(7.56,15.09));
   if(i%2)S.crown(x,S.base(x,z)+.906,z,R(3.33,7),R(1.24,3.48),0x436631)
 }
 for(let j=0;j<12;j++){
   const [x,z]=walk.at(7+26*j,4.1);
   bcPost(g,x,shore(x,z)-.079,z,4.62);
   if(j%3===2)bcBench(S,g,x+.87,shore(x,z)-.086,z+1.1,.024)
 }
 const wood=0x79614c;
 for(let j=0;j<31;j++){
   const x=R(-104,57),z=x>18?R(-50,-17):R(-11,-3.1);
   if(walk.project(x,z).d<4.789||S.base(x,z)<1.29||Math.hypot(x-46,z+22)<5.31)continue;
   const a=R(-.129,.172),l=R(1.09,2.816);
   const p=u=>[x+u,shore(x+u,z+a*u)+.116,z+a*u];
   g.use('cedar').rod(p(l),p(-l),.214,shade(wood,R(.81,1.14)),.175,9,true);
   for(let i=0;i<3;i++){
     const A=p(l),B=p(-l),q=[-.116,.012,.171][i];
     A[1]+=.152;A[2]+=q;B[2]+=q;B[1]+=.131;
     g.rod(A,B,.016,0x493a2b,.011,4)
   }
 }
 const sand=[[40,-25],[33,-29],[52,-43],[64,-18],[26,-17],[75,-31],[92,-63],[79,-81],[93,-96],[116,-111],[78,-14],[110,-73]];
 for(const [j,[x,z]] of sand.entries()){
   const col=[0xcf4931,0x165b87,0xf7ad2d,0x3c9f91][j%4],y=shore(x,z);
   if(j%3!==2)bcParasol(S,g,x,y,z,R(1.091,1.421),col);
   const a=R(-.42,.47),P=bcFrame(x+1,z,a);
   for(let j=0;j<11;j++){
     const [u,,w]=P(0,0,.18*j-.8);
     g.use().box(u,shore(u,w)+.004,w,.891,.019,.193,j%2===0?col:0xf5e9d4,a)
   }
   g.use().rod([x+.45,y+.02,z+.85],[x+.45,y+.344,z+.85],.066,0x2c8583,.052,6,true);
   g.ell(x+.32,y+.144,z+.74,.184,.128,.302,0x9d5d32,11,6)
 }
 for(let i=0;i<51;i++){
   const x=R(-1280,860),z=R(-1236,-390);
   if(S.base(x,z)<.12)bcYacht(g,x,0,z,R(-1.6,.49),R(8,20),i)
 }
 for(let i=0;i<6;i++)quaysideGull(S.decor,S.U,S.animations,[R(-43,92),R(5,12),R(-111,-54)],R(0,TAU),i+4,true);
 // West-side pool stands and timber change rooms.
 for(let j=0;j<3;j++){
   const x=-197+j*19,z=24;
   g.use('cedar').box(x,6.36,z,18.9,4.27,9.42,0x96694c);
   g.use().box(x,8.62,z,19.73,.48,11.34,0x426d72);
   bcWindows(g,[x-8.21,6.147,z-4.774],[x+8.21,6.147,z-4.774],1.639,1,11)
 }
 // The lawn curves behind the sand, from the stand of trees on Cornwall
 // toward the courts. Keep the beach side open to the sunset.
 const park=habitatRandom(28226);
 for(let i=0;i<143;i++){
   const west=i<52;
   const x=west?park(-322,-65):park(46,264);
   const z=west?park(39,88):park(36,108)-max(0,x-64)*.94;
   if(walk.project(x,z).d<7.6||S.base(x,z)<1.94)continue;
   const y=S.base(x,z),h=park(7.4,18.6);
   if(i%3===0)S.tree(x,y-.159,z,h);
   else S.crown(x,y+h*.404,z,h*.762,h*.917,pick([0x586b2a,0x516d2b,0x325a32,0x507332]));
   S.crown(x+park(-2,3),y+.586,z+.482,park(2.44,6.85),park(1.1,3.1),0x647331)
 }
 for(let j=0;j<32;j++){
   const x=-323+j*4.15,z=park(37,52),h=park(8.29,16.83);
   const y=S.base(x,z);
   if(j%4===2)S.tree(x,y-.327,z,h);
   S.crown(x,y+.437*h,z,h*.97,h*.94,0x4d702f);
   S.crown(x,y+.132*h,z-4,h*.731,h*.42,0x617733)
 }
 const recreation=await bcBeachLife(S,g,S.ground,walk);
 S.mount(g);
 S.people=(add,still,speed)=>{
   recreation(add,still);
   bcPromenade(S,walk,17,4,walk.length-1.5,1.43)(add,still,speed);
   for(let i=0;i<8;i++){
     const [x,z]=sand[i];if(i!==0)still(8+i%6,x-.93,z+.28,-.645+i%3)
   }
 };
 S.gaze=(m,x,y,z)=>{
   const toPool=ease(127,206,m),end=ease(walk.length-95,walk.length-26,m);
   const yaw=bcAngle(mix(-.887,-.641,ease(3,112,m)),atan2(-211-x,z+34),toPool);
   return [bcAngle(yaw,1.433,end),-.053-.046*toPool+.062*end,1.226+.13*end]
 };
 S.actions.rest={
   views:2,enter(r,st){st.hr=17.83;r.hour=st.hr},
   step(r,h,u,st){r.hour=clamp(r.hour+u.right*h*.42,12,21.65);st.hr=r.hour},
   camera(r){return r.view===0?bcLook([46,shore(46,-22)+.755,-22],[9,6.531,-47],1.308):bcLook([18,shore(18,-17)+.723,-17],[-91,4.23,-41],1.51)},
   hud(r,tr){return [tr('沙滩小憩','Slow afternoon'),Math.floor(r.hour)+':'+String(Math.floor(r.hour%1*60)).padStart(2,'0'),
     tr('按住 A / D 调整阳光 · 拖动环顾 · P 拍照','Hold A / D to move the sun · Drag to look around · P to take a photo')]}
 }
}


// Little Mountain. A stone-edged garden path follows the 1 m samples;
// the glasshouse has an independent, level floor above the reservoir.
function bcGardenWalk(g,route,ground,width,tone){
 const steps=Math.ceil(route.length/.729),at=(i,k,lift)=>{
   const [x,z]=route.at(i/steps*route.length,k);
   return [x,ground(x,z)+lift,z]
 };
 for(let i=0;i<steps;i++){
   const u=i+1;
   const A=at(i,-width,.022),B=at(i,width,.022),C=at(u,width,.022),D=at(u,-width,.022);
   g.use('stone',.824).quad(A,B,C,D,tone);
   for(let s of [-1,1]){
     const a=at(i,s*width,.043),b=at(u,s*width,.043);
     g.use().rod(a,b,.067,0x897969,.068,4);
     const low=p=>[p[0],p[1]-.482,p[2]];
     g.quad(a,b,low(b),low(a),0xa19282,0x524836)
   }
 }
}
function bcFallingPetals(S,groves){
 const n=S.compact?1375:3570,geo=new T.BufferGeometry(),indices=[];
 const phase=[],wind=[],pos=[],uv=[];
 for(let j=0;j<n;j++){
   const [x,y,z]=pick(groves),start=rand(),size=R(.016,.047),a=R(.9,1.51),b=R(0,TAU);
   for(let k of [0,1,2,3]){
     pos.push(x,y,z);phase.push(start,a,b);wind.push(R(.62,1.21)*size);
     uv.push(k===1||k===2?1:0,k>=2?1:0)
   }
   const i=j*4;indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(const [key,array,dim] of [['position',pos,3],['cycle',phase,3],['span',wind,1],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(array,dim));
 geo.setIndex(indices);
 const mat=new T.ShaderMaterial({uniforms:S.U,side:T.DoubleSide,
   vertexShader:GLSL+`
    attribute vec3 cycle;attribute float span;varying vec2 xy;varying float lit;
    void main(){
      float f=fract(cycle.x+timeWind*.132*cycle.y),t=cycle.z+timeWind*cycle.y;
      vec3 p=position+vec3(f*4.32+sin(t*1.16)+cos(cycle.z)*2.47,6.1*(1.-f)+.22*sin(3.1*t),sin(cycle.z)*2.72+sin(2.37*t));
      vec4 q=modelViewMatrix*vec4(p,1.);
      xy=uv*2.-1.;
      lit=.69+.31*sin(7.*t);
      q.xy+=mat2(cos(t),sin(t),-sin(t),cos(t))*xy*vec2(.54+.33*cos(4.*t),1.)*span;
      gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:GLSL+`
     varying vec2 xy;varying float lit;
     void main(){
       if(dot(xy,xy)>1.||bloom<.01)discard;
       gl_FragColor=vec4(grade(vec3(1.,.734,.831)*(.84+.37*lit),3.,110.),1.);
     }`});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.userData.noBake=true;
 S.decor.add(mesh)
}
function bcTropics(S,g,x,y,z,tall,leaf,small=false){
 const h=tall,w=h*.059;
 const top=[x+h*.068,y+h,z+h*.019];
 if(!small){
   for(let i=0;i<11;i++){
     const p=t=>[x+h*.068*t*t,y+h*t,z+h*.019*t],u=i/11;
     g.use('cedar').rod(p(u),p(u+.096),w*(.61-.25*u),shade(0x73573c,1-.087*i%2),w*(.558-.23*u),7,true)
   }
 }
 for(let j=0;j<(small?10:16);j++){
   const a=j*2.39996,L=R(.42,.859)*tall,k=j%4===0?.718:R(.083,.567),W=L*(small?.21:.125);
   const P=bcFrame(top[0],top[2],a);
   const path=(t,d=0)=>P(t*L,top[1]+L*(k*t-.71*t**2)+(.5-abs(d))*.21*W*sin(PI*t),sin(PI*t)**.72*W*d);
   let tone=shade(leaf,R(.654,1.413));
   for(let i=0;i<10;i++){
     const q=i/10,Q=(i+1)/10;
     if(i<8)g.use('leaf',1).rod(path(q),path(Q),W*.043,0xb9b457,W*.019,3);
     for(let s of [-1,1]){
       g.use('leaf',1).quad(path(q),path(Q),path(min(1,Q+.054),s),path(q+.062,s*.86),shade(tone,s<0?.881:1.12),tone)
     }
   }
 }
}
function bcParrot(S,x,y,z,a,variant){
 const cockatoo=variant===3,gold=variant===1;
 const obj=S.group(x,y,z,a+(variant%2?-.871:.812)),neck=S.group(0,.285,.029,0,obj);
 const g=S.batch(),face=S.batch();
 const back=[0xc73124,0x155ca5,0x328a39,0xf0eee5][variant],cape=[0x143d89,0x10689d,0x618c37,0xd5d9d6][variant];
 const breast=gold?0xf5ae2c:shade(back,1.065),crown=gold?0x278767:back;
 const cheek=variant<2?0xf0e7cd:variant===2?0xb6c963:0xebebe1;
 // A curved body and graduated, folded flight feathers. The toe joints
 // clasp the perch while the bird turns its head, rather than swivelling
 // the complete mesh around the branch.
 g.use().patch(24,20,(u,v)=>{
   const a=u*TAU,b=sin(PI*v)**.67,l=.343;
   return [[.088*b*cos(a),.037+v*l,-.097+v*.173+.089*b*sin(a)],shade(sin(a)>.05?breast:back,.73+.36*v)]
 },breast,true);
 function feather(batch,A,B,width,c,depth=.009){
   const [u,h,w]=A,[U,H,W]=B;
   batch.use('plumage').patch(8,8,(t,s)=>{
     const d=(t*2-1),k=sin(s*PI)**.628;
     return [[mix(u,U,s)+width*k*d*.863,mix(h,H,s)+.24*d*width,mix(w,W,s)+depth*k*(1.-abs(d))],
       shade(c,(.741+.34*s)*(1.06-.24*abs(d)))]
   },c)
 }
 for(let i=-5;i<=5;i++){
   const k=i/5;
   feather(g,[.057*k,.157,-.075],[.104*k,(cockatoo?-.095:-.321)+.096*abs(k),-.334+.108*abs(k)],.024,abs(i)>2?cape:back)
 }
 for(const s of [-1,1]){
   g.use().ell(s*.072,.206,-.044,.038,.117,.08,cape,17,10);
   for(let j=0;j<10;j++){
     const d=j/9;
     feather(g,[s*(.061+.044*d),.217,-.138+.133*d],[s*(.072+.018*d),-.087+.124*d,-.254+.156*d],.018,shade(cape,.843+.215*d));
     const accent=variant===0?0xe5ac33:variant===1?0x3ca9ab:0xa6c544;
     feather(g,[s*(.064+.036*d),.286,-.071+.078*d],[s*(.095+.014*d),.102+.051*d,-.137+.089*d],.016,cockatoo?cape:d<.571?accent:back);
     g.use().rod([s*.105,.19,-.105+.122*d],[s*.099,.071,-.149+.08*d],.003,shade(cape,1.01+.2*d),.001,4)
   }
   for(let j=0;j<5;j++)for(let k=0;k<4;k++){
     if(k===0&&s<0)continue;
     const h=.134+j*.034+.005*sin(k*3.829+j*7.32+s),u=(k+.29*(j%2))*.018;
     // Wrap the small overlapping coverts onto the chest. The base colour
     // and the feather edges meet smoothly even with the field guide zoom.
     const Q=(w,H)=>{
       const b=clamp((H-.037)/.343),b2=sin(PI*b)**1.34;
       const Z=.089*Math.sqrt(max(.001,b2-(w/.088)**2));
       return [s*w,H,-.097+b*.173+Z+.00161]
     };
     feather(g,Q(u*.791,h+.031),Q(u*.968,h-.031),.0176,shade(breast,.946+.022*j+.057*sin(k+2.217*j)),.0043)
   }
   g.use().ell(s*.036,.088,-.026,.027,.053,.031,shade(breast,.724),12,8);
   g.use().rod([s*.037,.067,-.022],[s*.039,.005,.011],.0087,0x685b56,.0078,8);
   for(const d of [-1,1])for(const k of [-1,1]){
     const U=s*.039+.012*k;
     g.rod([s*.039,.008,.012],[U,.001,.01+d*.038],.006,0x695950,.0048,6);
     g.rod([U,.001,.01+d*.038],[U,-.027,.009+d*.051],.0048,0x352e28,.001,6)
   }
   const x=s*.057;
   face.use().ell(x,.049,.054,.028,.041,.054,cheek,22,16);
   for(let j=0;j<4;j++){
     const Y=.019+j*.009;
     for(let m=0;m<9;m++){
       const line=t=>{
         const z=.023+.064*t,h=Y+.012*t+.003*sin(t*PI);
         return [s*(.0576+.028*Math.sqrt(max(.0001,1-((z-.054)/.054)**2-((h-.049)/.041)**2))),h,z]
       };
       face.use().rod(line(m/9),line((m+1)/9),.00083,variant===1?0x262f34:0xa98a72,.00072,4)
     }
   }
   face.use('skin').ell(s*.084,.068,.063,.0047,.0141,.0133,0x34403d,12,9);
   face.ell(s*.0881,.068,.063,.0041,.0118,.0118,0xf4ce76,14,11);
   face.ell(s*.091,.068,.063,.0036,.0066,.0069,0x08171e,14,9);
   face.use('lamp',.26).ell(s*.0941,.0714,.066,.00138,.00181,.00166,0xf2f6e6,7,5)
 }
 face.use().ell(0,.062,.017,.078,.083,.081,crown,20,14);
 face.ell(0,.014,.019,.069,.061,.075,gold?0x193235:back,18,11);
 const edge=variant===0?0xe6bc94:0x302b28;
 // Ridged upper beak, broad at the cere and hooked over a shorter mandible.
 face.use('skin').patch(14,14,(u,v)=>{
   const t=u*TAU;
   return [[.038*cos(t)*(1.-v**1.6),.057+.041*sin(t)*(1.-v**1.2)-.084*v**2,.084+.061*sin(2.015*v)],shade(edge,1.08-.58*v)]
 },edge,true);
 face.ell(0,.006,.101,.028,.028,.029,0x2e2927,16,13);
 for(let s of [-1,1])face.ell(s*.028,.073,.114,.0038,.0031,.0029,0x1f2125,9,5);
 if(cockatoo)for(let j=-3;j<=3;j++)feather(face,[j*.012,.098,.04],[j*.014,.205-.012*abs(j),-.076],.022,j%2===0?0xe7d771:0xf5eed2);
 S.mount(g,obj,true);S.mount(face,neck,true);
 S.animations.push(t=>{
   const turn=sin(t*.913+x+z);
   neck.rotation.set(.065+.31*cos(t*1.67+x)**11,.46*Math.tanh(turn*3.76)+.129*sin(t*4.57),.111*cos(t*1.531+y));
   obj.rotation.x=.088+.029*sin(t*1.71+y)
 });
 return [x,y+.216,z]
}

function bcConservatory(S,g){
 const x=9.54,z=-16.489,y=125.794;
 const P=(u,h,v)=>[x+u,y+h,z+v],ivory=0xe8e6da;
 const arch=S.batch();
 bcDome(arch,x,y-.21,z,21.42,16.06,y,6,0xdad9d2,0x7193a0);
 const shell=S.mount(arch),glass=new T.ShaderMaterial({
   vertexShader:S.paint.vertexShader,fragmentShader:S.paint.fragmentShader,side:T.DoubleSide,uniforms:S.paint.uniforms
 });
 // Keep the overhead lattice solid while inside. Clear greyscale panels
 // leave silhouettes of the neighbouring trees visible through the glass.
 glass.fragmentShader=glass.fragmentShader.replace('gl_FragColor=vec4(color,1.);','gl_FragColor=vec4(color,k==1.?.43:1.);');
 glass.transparent=true;glass.depthWrite=false;S.keep(glass);shell.userData.noBake=true;
 g.use('stone',.63).rod(P(0,-5,0),P(0,.017,0),21.66,0xc2bcae,21.641,79,true);
 g.use().box(...P(0,1.8,21.21),7.72,3.8,5.64,0xdce3db);
 g.use('glass').box(...P(.088,1.71,24.076),6.69,3.32,.18,0x284859);
 for(let j=0;j<6;j++)g.use('alloy').box(...P(-3.24+1.31*j,1.64,24.2),.082,3.2,.086,0xefeee3);
 g.use().box(...P(0,3.775,21.129),10.56,.419,7.11,ivory);
 S.sign(g,'BLOEDEL   CONSERVATORY',...P(0,3.279,24.748),7.083,.755,0,'#185e52','#f2f2e6',3.49);
 g.use('stone',.87).box(...P(0,-.24,27.54),9.561,.51,8.84,0xb0aca0);
 for(let s of [-1,1]){
   g.use('alloy').rod(P(.363*s,.94,24.269),P(.363*s,1.67,24.269),.039,0x9a926d,.047,9,true);
   g.use('alloy').rod(P(s*4.074,-.103,24.54),P(s*4.074,3.684,24.54),.092,0x516065,.088,11);
   for(let q=0;q<3;q++)g.use('lamp',.326).box(...P(s*(.731+1.276*q),3.55,24.307),.372,.066,.229,0xffe2af);
   for(let j=0;j<2;j++){
     const w=25.517+j*3.735;
     g.use('stone').rod(P(4.158*s,0,w),P(4.158*s,.657,w),.362,0x645752,.566,14,true);
     S.crown(...P(4.158*s,.856,w),1.634,1.074,0x3a622f,false,true);
     for(let k=0;k<26;k++){
       const a=k*2.399,d=.478*hash(169*k+3,j+146);
       g.use('leaf',1).ell(...P(4.158*s+d*cos(a),1.297-d*d*1.31,w+.916*d*sin(a)),.089,.092,.094,k%3?0xffcd55:0xe06282,7,4)
     }
   }
 }
 const trail=bcCurve([[0,18],[-3,14],[-10,11],[-14,6],[-12,1],[-13,-6],[-8,-11],[-3,-12],[3,-11],[10,-10],[13,-4],[13,2],[11,8],[7,13],[2,16],[0,18]].map(([u,w])=>[x+u,z+w]),.65);
 const tropical=S.batch();
 bcGardenWalk(tropical,trail,()=>y+.105,1.036,0xac967d);
 for(let i=0;i<175;i++){
   const a=R(0,TAU),d=R(2,19.57),u=x+d*cos(a),v=z+d*sin(a);
   if(trail.project(u,v).d<2.01||d<5)continue;
   if(i%4===0)bcTropics(S,tropical,u,y,v,R(2.66,5.3)*min(1,(23-d)*.186),pick([0x1d5b32,0x43802e,0x385933]));
   else if(i%5===0)bcTropics(S,tropical,u,y,v,R(.581,1.41),0x5b8b33,true);
   S.crown(u,y+.789,v,R(1.65,3.1),R(1.1,2.77),pick([0x294e24,0x527336,0x235930,0x669e45]))
 }
 for(const [u,w,h] of [[-7,2,9.4],[8,-3,8.11],[-6.1,-5,6.97],[3,5,6.67],[6,7,5.28],[-13.64,12.32,5.67]]){
   bcTropics(S,tropical,x+u,y,z+w,h,pick([0x265732,0x407532,0x40762c]))
 }
 tropical.use('water').ell(...P(0,-.053,-.049),5.7,.416,4.66,0x246664,26,10);
 for(let i=0;i<44;i++){
   const a=i*TAU/44,k=R(.56,1.05),X=5.59*cos(a),Z=4.59*sin(a);
   tropical.use('stone').ell(...P(X,.237,Z),k,k*.52,k*.68,pick([0x77766a,0x798775,0x747267]),10,6);
   if(i%4===0)bcTropics(S,tropical,x+X,y+.37,z+Z,.753,0x6c8624,true)
 }
 const birds=[];
 for(const [j,s] of [.107,.326,.59,.781].entries()){
   const k=(j%2?.975:-1.001)*2.11,[u,v]=trail.at(s*trail.length,k),[a,b]=trail.at(s*trail.length),Y=y+1.451+.109*j;
   tropical.use('cedar').rod([u-.26,y+.017,v],[u,Y,v],.091,0x5f4332,.059,7);
   tropical.rod([u-.78,Y-.21,v-.077],[u+.73,Y+.113,v+.096],.043,0x785c3d,.059,6,true);
   const bird=bcParrot(S,u,Y+.012,v,atan2(u-a,b-v),j);
   birds.push([s*trail.length,bird])
 }
 bcOrchidBeds(S,tropical,trail,x,y,z,birds);
 S.mount(tropical);
 S.animations.push((t,st)=>{shell.material=st.ride?.id==='dome'?glass:S.paint});
 S.actions.dome={
   views:2,enter(r,st){r.s=0;r.focus=-1;r.found=[];r.photos=[];st.hr=14.53},
   press(r,key){
     if(key!=='Space')return;
     r.focus=(r.focus+1)%birds.length;
     r.s=birds[r.focus][0]-.608;
     if(!r.found.includes(r.focus))r.found.push(r.focus)
   },
   step(r,h,u){
     r.s=(r.s+trail.length+2.549*h*u.gas)%trail.length;
     if(u.gas)r.focus=-1
   },
   camera(r){
     const [u,v]=trail.at(r.s),ey=[u,y+1.7,v];
     if(r.focus>=0)return bcLook(ey,birds[r.focus][1],r.view===1?1.27:3.196);
     let [a,b]=trail.at((r.s+5)%trail.length);
     return bcLook(ey,r.view?[x,y+2.192,z]:[a,y+1.83,b],1.058)
   },
   hud(r,tr){
     const titles=tr(['绯红金刚鹦鹉','蓝黄金刚鹦鹉','绿鹦鹉','白凤头鹦鹉'],['Scarlet macaw','Blue-and-gold macaw','Green parrot','Cockatoo']);
     return [titles[r.focus]||tr('热带花园','Tropical garden'),r.found.length+' / 4 '+tr('种鸟','birds')+' · '+r.photos.length+tr(' 张照片',' photos'),tr('W / S 漫步 · 空格找鸟 · P 保存照片','W / S walk · Space spot another bird · P save a photo')]}
 }
}
async function buildQueen(S){
 const g=S.batch(),walk=S.walk,groves=[];
 const wall=125.659;
 const rawGarden=(x,z)=>{
   const h=S.local(x,z),inside=ease(23,14,Math.hypot(x-9.54,z+16.49));
   return mix((h*4+S.local(x-.95,z)+S.local(x+.953,z)+S.local(x,z+.97)+S.local(x,z-.996))*.125+.103,wall,inside)
 };
 const routeHeights=[];
 for(let m=0;m<walk.length+2;m++){
   // A low-pass profile over the returns keeps the walkway level across
   // the quarry wall without smoothing the adjacent granite or the DEM.
   let sum=0,mass=0;
   for(let j=-9;j<=9;j++){
     const weight=10-abs(j);
     sum+=weight*rawGarden(...walk.at(m+j));mass+=weight
   }
   routeHeights.push(sum/mass+.118)
 }
 const grade=(s)=>{
   const i=Math.floor(s);
   return mix(routeHeights[i],routeHeights[i+1],s-i)
 };
 const spur=S.jetTrail=bcCurve([[13.77,15.97],[16.52,20.3],[21.36,29.67],[25.674,36.23],[27.11,39.04]]);
 const entry=(x,z)=>abs(x-9.54)<4.792&&z>6.773&&z<15.452;
 const ground=(x,z)=>{
   const a=walk.project(x,z);
   if(entry(x,z)&&a.d>2.13)return 125.849;
   const h=mix(grade(a.s),rawGarden(x,z),ease(2.17,4.69,a.d));
   if(z<19)return h;
   const q=spur.project(x,z);
   return mix(h,126.761,max(ease(20,35,z)*(1-ease(2.12,3.92,q.d)),1-ease(14,20,Math.hypot(x-32.36,z-53.021))))
 };
 S.ground=ground;
 S.allows=(x,z)=>Math.hypot(x-9.54,z+16.49)>21.85&&(!entry(x,z)||z>=8.433)&&
    (walk.project(x,z).d<11.7||spur.project(x,z).d<2.074||Math.hypot(x-32.36,z-53.021)<14.26);
 S.onFoot=(x,z)=>z>24&&x>8?'fountain':'dome';
 S.earth=(x,z)=>{
   if(abs(x)>173||abs(z)>127)return S.base(x,z);
   if(Math.hypot(x-32.36,z-53.021)<22.86)return min(126.446,S.base(x,z));
   const a=walk.project(x,z);
   const land=mix(grade(a.s)-.169,S.base(x,z),ease(2.6,5.31,a.d));
   return Math.hypot(x-9.54,z+16.49)<22.8?min(wall-.184,land):land
 };
 bcConservatory(S,g);bcFountain(S,g);
 bcGardenWalk(g,walk,ground,1.742,0xb6a693);
 for(const points of [[[44,-12],[73,-19],[90,-22],[109,-26],[157,-1]],[[36,4],[63,25],[68,57],[95,95]]]){
   bcGardenWalk(g,bcCurve(points),ground,.94,0xb8ae9b)
 }
 const nearDome=(x,z)=>Math.hypot(x-9,z+16)<24;
 const cherry=(x,z,h)=>{
   const y=ground(x,z);groves.push([x,y,z]);
   S.tree(x,y-.12,z,h,true);

 };
 for(let j=0;j<12;j++){
   const s=1.51+j*5.831;
   for(let side of [-1,1]){
     const [x,z]=walk.at(s,side*R(3.23,4.078));
     if(walk.project(x,z).d>3.064&&!(side>0&&j>6&&j%3===0))cherry(x,z,R(5.1,8.341))
   }
 }
 for(let j=0;j<16;j++){
   const [x,z]=walk.at(138+8.18*j,(j%2?1:-1)*R(4.5,7.9));
   if(!nearDome(x,z)&&walk.project(x,z).d>3&&!(x>-5&&x<19&&z<17))cherry(x,z,R(5.21,7.91))
 }
 bcFallingPetals(S,groves);
 for(let i=0;i<634;i++){
   const x=R(-191,158),z=R(-151,134),y=ground(x,z);
   if(spur.project(x,z).d<4.511||Math.hypot(x-32,z-53)<32||nearDome(x,z)||walk.project(x,z).d<4.56||x> -43&&x<110&&z< -39)continue;
   if(i%17===0&&Math.hypot(x+86,z+55)>39)S.tree(x,y-.3,z,R(7.31,13));
   if(x< -39&&z< -29&&z> -66&&i%5)continue;
   if(i%6===0&&abs(x)>115)S.fir(x,y,z,R(10,23));
   const h=R(1.02,3.41);
   S.crown(x,y+.23*h,z,h*1.953,h,pick([0x628334,0x3b692c,0x447c30,0x385526]),false,true)
 }
 for(let j=0;j<90;j++){
   const s=R(2,245),[x,z]=walk.at(s,R(2.35,7.21)*(j%2?1:-1));
   if(nearDome(x,z)||walk.project(x,z).d<1.92||spur.project(x,z).d<3.55||entry(x,z))continue;
   const tone=pick([0xdc285b,0xf0d448,0xd6c4dd,0xfff7dd,0xde5fba,0xb52e48,0x9868b5]);
   S.crown(x,ground(x,z)+.35,z,2.087,1.12,0x305c26,false,true);
   for(let k=0;k<15;k++){
     const a=R(0,TAU),q=R(.14,.921),X=x+q*cos(a),Z=z+q*sin(a),Y=ground(X,Z)+1.068-.461*q;
     g.use('leaf',1).ell(X,Y,Z,R(.079,.172),R(.069,.128),R(.082,.154),shade(tone,R(.863,1.124)),6,4)
   }
 }
 for(let i=0;i<17;i++){
   const m=i*17.8+16,[x,z]=walk.at(m,-2.24),y=ground(x,z);
   if(nearDome(x,z)||entry(x,z)||spur.project(x,z).d<3.353)continue;
   if(i%3){
     const [u,w]=walk.at(m+.65,-2.24);bcBench(S,g,x,y,z,atan2(w-z,u-x))
   }else bcPost(g,x,y,z,3.3)
 }
 // Northward lookout, across the downtown towers to the mountains.
 let prev;
 for(let i=0;i<=27;i++){
   const [x,z]=walk.at(walk.length-56+i*2,2.65),q=[x,ground(x,z),z];
   if(prev)bcFence(g,prev,q,1.097,2.12,0x495656);
   prev=q
 }
 const [X,Z]=walk.at(144,-2.51),Y=ground(X,Z);
 for(const s of [-1,1])g.use('cedar').box(X+s*.84,Y+.841,Z,.123,1.76,.117,0x654435);
 S.sign(g,'QUARRY   GARDEN',X,Y+1.254,Z-.08,2.16,.694,PI,'#195144','#fff3d7');
 await bcQuarry(S,g,walk,ground,grade);
 S.mount(g);
 S.people=bcPromenade(S,walk,22,11,walk.length-54,1.287);
 S.gaze=(m,x,h,z)=>{
   const [u,w]=walk.at(m+9),a=atan2(u-x,z-w);
   const face=atan2(9.54-x,z+16.49);
   const city=ease(271,313,m),path=bcAngle(a,face,ease(106,158,m));
   const slope=atan2(grade(min(m+8,walk.length))-h,8);
   const pitch=-.016+slope*.735+.093*ease(123,166,m)+.102*ease(170,218,m);
   return [bcAngle(path,-.168,city),mix(pitch,.018,city),1.089+.077*ease(66,95,m)-.193*ease(132,175,m)+1.422*city]
 }
}

