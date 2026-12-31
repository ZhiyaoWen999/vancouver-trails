// The guarded beach, pool chairs, and players near the public courts.
// Relative to the Kitsilano cutout in metres. Positive local Z points inland.
function bcLifeguard(S,g,x,y,z,a,pool=false){
 const P=bcFrame(x,z,a),at=(u,h,w)=>P(u,y+h,w),red=0xd84330,white=0xf4f0da;
 const box=(u,h,v,w,l,d,c,k='paint')=>g.use(k).box(...at(u,h,v),w,l,d,c,a);
 const post=(u,h,v,b,k,j,r,c=white)=>g.use().rod(at(u,h,v),at(b,k,j),r,c,r,7);
 const top=pool?1.368:1.926;
 for(let s of [-1,1]){
   post(.855*s,-.22,.674,.498*s,top+.741,.42,.053);
   post(.855*s,-.22,-.939,.498*s,top+.633,-.641,.049);
   post(.788*s,.116,-.868,.511*s,top,.398,.035);
   post(.824*s,.224,.579,.555*s,top,-.669,.041);
   post(.498*s,top+.714,-.628,.498*s,top+.718,.402,.038,red);
   post(.367*s,top,.195,.377*s,top+.984,.351,.035);
   post(.478*s,0,1.24,.433*s,top,.413,.053);
   box(.438*s,top+.183,-.034,.057,.349,.728,white);
   for(let j=0;j<3;j++)box(.427*s,top+.505+.108*j,-.058,.041,.082,.933,red);
 }
 const n=pool?4:6;
 for(let j=0;j<n;j++){
   const u=(j+1)/n;
   box(0,u*top,1.24-.827*u,.997,.071,.183,white)
 }
 for(let j=0;j<9;j++)box(0,top,-.683+.15*j,1.353,.087,.139,white);
 for(let j=0;j<4;j++)box(0,top+.639+j*.106,.315,.812,.076,.062,white);
 box(0,top+.42,-.111,.891,.091,.583,red);
 const label=pool?'POOL  GUARD':'LIFEGUARD';
 for(let s of [-1,1]){
   box(0,top-.164,s*.695,1.39,.332,.081,red);
   S.sign(g,label,...at(0,top-.164,s*.739),1.239,.241,a+(s===1?0:PI),'#b82925','#fff7e9',1.09)
 }
 post(-.587,top-.237,.202,-.587,top+2.424,.202,.024);
 for(let i=0;i<14;i++){
   const edge=(t,d)=>at(-.587+1.243*cos(t)*d,top+2.381-.412*d**1.859,.202+1.243*sin(t)*d);
   const t=i*TAU/14,T=t+TAU/14;
   const c=i%2?white:red;
   for(let k=0;k<4;k++)g.use().quad(edge(t,k/4),edge(t,(k+1)/4),edge(T,(k+1)/4),edge(T,k/4),c);
   g.use('alloy').rod(edge(t,0),edge(t,1),.01,0x3c4753,.011,4)
 }
 // Cork rescue tube and crossed straps on the seaward rail.
 post(-.418,top+.36,-.728,.418,top+.36,-.728,.082,red);
 for(let j=0;j<24;j++){
   const pt=i=>at(.717,.824+.339*cos(i*PI/12),-.125+.339*sin(i*PI/12));
   g.use().rod(pt(j),pt(j+1),.077,j%6<2?white:0xe95229,.078,9)
 }
 if(!pool){
   const c=0xf9ca41;
   // Tapered rescue paddleboard with rails, traction pads and handles.
   const B=bcFrame(x-1.71,z+.839,a+.781),f=(u,h,v)=>B(u,y+h,v);
   g.use('paint',.47).patch(14,28,(u,v)=>{
     const b=.136+.864*sin(v*PI)**.427;
     return f(.391*b*sin(u*TAU),.112+.087*b*cos(u*TAU)+.14*v**9,4.424*(v-.5))
   },c,true);
   for(const s of [-1,1]){
     g.use().rod(f(.128*s,.205,-1.209),f(.128*s,.198,.96),.071,red,.073,9,true);
     for(let k of [-1,1])g.rod(f(s*.314,.168,k*.76),f(s*.326,.168,k*.95),.023,0x292d33,.023,6)
   }
   post(.54,0,-1.582,.54,3.951,-1.582,.029);
   g.use().quad(at(.54,3.217,-1.582),at(.52,3.955,-1.582),at(1.694,3.813,-1.774),at(1.641,3.119,-1.881),0xeaa62c,0xffbc41);
   g.use().quad(at(.54,3.571,-1.587),at(.52,3.957,-1.587),at(1.694,3.816,-1.779),at(1.668,3.477,-1.878),red)
 }
 return [x,y+top+.44,z,a]
}

// A small set of animated figures gathered around the sand courts.
// Detail actors share cloth, faces and joint constraints with the players.
async function bcBeachLife(S,g,ground,walk){
 const actors=[],r=habitatRandom(132596),colours=[0xcb4739,0x246c96,0xf6b841,0x157f82,0x8e3b52];
 const local=bcFrame(145.54,-195.411,.493);
 const foot=(u,v)=>{const [x,,z]=local(u,0,v);return [x,ground(x,z),z]};
 const addPerson=async(x,y,z,a,i,shirt,high=false)=>{
   const {actor,pose}=await bcAthlete(S,i%4,shirt,'volley');
   actor.position.set(x,y,z);actor.rotation.y=a;
   actor.userData.noBake=true;
   S.shadow(0,high?-.37:.001,.21,.531,.763,.47,0,actor);
   actors.push({actor,pose,high,i})
 };
 const guard=bcLifeguard(S,g,30.66,ground(30.66,-45.918),-45.918,.391);
 const watch=bcLifeguard(S,g,-222.59,3.345,-10.59,-.463,true);
 await addPerson(...guard.slice(0,3),PI-guard[3],2,0xcd3432,true);
 await addPerson(...watch.slice(0,3),PI-watch[3],3,0xd14929,true);
 const groups=[[21,-24,.43],[16,-21.23,.72],[50,-34.34,.25],[56,-35.8,.62],[84,-91.3,.71],[92,-119.52,.53],
   [-22,-13.48,.47],[-34,-12,.36],[-58,-9.4,.53],[-71,-13.1,1.22],[-78,-12.91,1.79]];
 for(const [j,[x,z,a]] of groups.entries()){
   const P=bcFrame(x,z,a),cloth=colours[j%5];
   const coords=(u,w,h=0)=>{const [X,,Z]=P(u,0,w);return [X,ground(X,Z)+.021+h,Z]};
   for(let row=0;row<18;row++){
     const w=-.911+row*.124;
     g.use().quad(coords(-.932,w),coords(.932,w),coords(.932,w+.124),coords(-.932,w+.124),row%9===1||row%9===7?0xf3f0d8:cloth)
   }
   for(let s of [-1,1]){
     const [X,Y,Z]=coords(.832*s,.801);
     g.use().rod([X,Y,Z],[X,Y+.25,Z],.049,s<0?0xe1e8e4:0x24556c,.054,7,true);
     g.rod([X,Y+.25,Z],[X,Y+.293,Z],.048,0xccac72,.048,7,true);
     if(s<0&&j%3===2)g.use().ell(...coords(-.797,-.3,.131),.219,.166,.256,shade(cloth,.74),12,6,a)
   }
   if(j===0||j===1||j===5||j===6||j===9){
     const [X,Y,Z]=coords(-.128,.052);
     await addPerson(X,Y,Z,PI-a,j,colours[(j+2)%5])
   }
   if([1,3,5,6,9].includes(j)){
     const [X,Y,Z]=coords(.909,.5);
     bcParasol(S,g,X,Y,Z,1.271,colours[(j+4)%5])
   }
 }
 // The pale, gently sloping sand is broken up by clumps of beach grass
 // on the inland side. Keep the accessible path and sight lines clear.
 for(let j=0;j<91;j++){
   const x=r(-87,164),z=r(4,21);
   if(walk.project(x,z).d<4.83||ground(x,z)<1.21)continue;
   for(let b=0;b<11;b++){
     const a=b*2.4,P=bcFrame(x+r(-.337,.336),z+r(-.37,.38),a);
     const [X,,Z]=P(0,0,0),h=ground(X,Z),length=r(.184,.721),u=r(.073,.362);
     g.use('leaf',1).tri(P(-.032,h-.065,0),P(.032,h-.065,0),P(u,h+length,.031),b%2?0x6e762b:0x919745)
   }
 }
 const people=[];
 const gather=(u,v,i,a)=>{
   const [x,y,z]=foot(u,v);
   people.push([i,x,z,a,y+.014])
 };
 // The net on the playable court is unobstructed from all three cameras.
 for(let j=0;j<18;j++){
   const u=j<6?-7.53-r(.71,2.83):j<13?r(1,23):r(31.75,41.31);
   const w=j<6?-1.41*j+1.339:j<13?11.77+r(1.36,4.78):r(-12,12);
   gather(u,w,j%6+8,atan2(-u,-w)-.493);
   if(j%2===1)gather(u+.873,w+.638,8+(j+3)%6,atan2(-u,-w)-.683)
 }
 for(let i=0;i<6;i++){
   const u=8.4+i*7.47,w=16.64+r(-.13,4);
   const [x,y,z]=foot(u,w);
   bcParasol(S,g,x,y,z,1.54,colours[i%5]);
   for(let j=0;j<2;j++){
     const [a,b,c]=foot(u-.611+j*1.26,w+1.63);
     g.use('cedar').box(a,b+.119,c,.517,.232,.748,0x5d5843,.48);
     g.use().box(a,b+.271,c,.508,.063,.738,j?0xeac566:0x3e8a85,.48)
   }
 }
 for(let i=0;i<4;i++){
   const [x,y,z]=foot(28.348+i*4.362,-10.51);
   g.use('alloy').rod([x,y-.266,z],[x,y+4.61,z],.036,0x888e81,.032,6);
   g.use().quad([x,y+1.45,z],[x+1.59,y+1.774,z+.341],[x+1.196,y+4.43,z+.331],[x,y+4.554,z],colours[i])
 }
 const plays=[];
 for(const [j,[u,w]] of [[11.889,.21],[23.62,-23.5],[23.62,.21],[11.889,-23.5]].entries()){
   const peg=S.group(),p=S.batch();p.use().ell(0,0,0,.126,.126,.126,j%2?0xffcf50:0xfdf9ec,9,6);S.mount(p,peg,true);
   plays.push([peg,u,w,j])
 }
 // High-contrast buoy line following the bathing area, out in the water.
 let prev;
 for(let i=0;i<25;i++){
   const x=-64+i*7.53,z=x<-21?-75+.429*x:-76-1.38*(x+20);
   const q=[x,.045,z];
   if(prev)g.use().rod(prev,q,.022,0xe9eee4,.022,4);
   g.use().ell(...q,.155,.163,.146,i%4?0xf3e5be:0xdc472d,9,7);
   prev=q
 }
 for(let j=0;j<9;j++){
   const x=r(-164,84),z=r(-431,-302);
   if(S.base(x,z)>0)continue;
   bcYacht(g,x,0,z,r(-1.31,1.09),r(7,12),j)
 }
 S.animations.push(t=>{
   for(const {actor:o,pose,high,i} of actors){
     const time=t+3.041*i,lean=high?.101:-.146;
     pose(time,{hips:[0,high?.061:.136,0],lean,look:.176+.097*cos(.547*time),turn:sin(time*.811)*.239,footPitch:high?0:-.949,
       feet:s=>[s*.148,high?-.313:.114,high?.451:.682],seated:true,
       arms:s=>high?[s*.166,.192,.365]:[s*.218,.243,(s<0?.379:.324)+.032*sin(t)]
     })
   }
   for(const [peg,u,w,j] of plays){
     const b=(t*.295+j*.103)%1,d=2*b%1;
     peg.position.set(...local(u+.811*sin(j+3.19*t),3.857+2.427*4*d*(1-d),w+5.2*(b<.5?1:-1)*(2*d-1)))
   }
 });
 S.willDraw.push(cam=>{
   for(const {actor:o} of actors)o.visible=o.position.distanceToSquared(cam.position)<69**2
 });
 return (add,still)=>{
   for(const [i,x,z,a,h] of people)add(i,()=>[x,z,a,h]);
   for(const [i,[x,z]] of [[36,-48],[47,-61],[58,-85],[67,-112],[77,-109],[89,-142],[103,-165],[-85,-15.21],[-89,-14.61],[-62.51,-12.42],[-45,-18.15]].entries()){
     still(8+i%6,x,z,i*.719+2.516)
   }
   for(const [peg,u,w,j] of plays)for(let k=0;k<4;k++){
     const m=(k<2?-1:1),q=k%2?1:-1;
     add(8+(j+k)%6,t=>{
       const [x,,z]=local(u+m*(1.613+.851*cos(t*1.6+k)),0,w+4.831*q);
       return [x,z,(q>0?PI:0)-.493+.136*sin(t+k),2.533]
     })
   }
 }
}

