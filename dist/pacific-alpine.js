
// The road and the village descent share a distance-parameterized 3-D
// centreline. Lateral movement is applied in the local road frame.
function bcTrack(points,range=27){
 const path=bcWalkLine(points.map(([x,y,z])=>[x,z])),{distance,length}=path;
 const m=points.length;
 const normal=points.map(([x,y,z],i)=>{
   const [a,,b]=points[max(i-1,0)],[u,,w]=points[min(i+1,m-1)],d=Math.hypot(u-a,w-b)||1;
   return [(b-w)/d,(u-a)/d]
 });
 const cells=new Map(),cell=48;
 const key=(x,z)=>x*12897+z;
 for(let i=1;i<m;i++){
   const [x,,z]=points[i-1],[u,,v]=points[i];
   for(let a=Math.floor((min(x,u)-range)/cell);a<=Math.floor((max(x,u)+range)/cell);a++){
     for(let b=Math.floor((min(z,v)-range)/cell);b<=Math.floor((max(z,v)+range)/cell);b++){
       const code=key(a,b);
       if(!cells.has(code))cells.set(code,[]);
       cells.get(code).push(i)
     }
   }
 }
 const project=(x,z)=>{
   const set=cells.get(key(Math.floor(x/cell),Math.floor(z/cell)));
   if(!set)return null;
   let nearest=range*range,hit=null;
   for(const i of set){
     const [a,y,b]=points[i-1],[u,h,v]=points[i],dx=u-a,dz=v-b,d2=dx*dx+dz*dz||1;
     const s=clamp(((x-a)*dx+(z-b)*dz)/d2);
     const q=(x-a-s*dx)**2+(z-b-s*dz)**2;
     if(q<nearest){
       nearest=q;
       hit={y:mix(y,h,s),s:mix(distance[i-1],distance[i],s),d:Math.sqrt(q),off:((z-b)*dx-(x-a)*dz)/Math.sqrt(d2)}
     }
   }
   return hit
 };
 function at(s,side=0,height=0){
   let l=0,r=m-1;
   while(r-l>1){let i=(l+r)>>1;if(distance[i]<s)l=i;else r=i}
   const u=(s-distance[l])/(distance[r]-distance[l]||1);
   return [mix(points[l][0],points[r][0],u)+side*mix(normal[l][0],normal[r][0],u),
     mix(points[l][1],points[r][1],u)+height,
     mix(points[l][2],points[r][2],u)+side*mix(normal[l][1],normal[r][1],u)]
 }
 const pose=(s,side=0,height=0)=>{
   const [x,y,z]=at(s,side,height);
   const a=at(s-2,side),b=at(s+2,side);
   return [x,y,z,bcFace(a,b),atan2(b[1]-a[1],Math.hypot(b[0]-a[0],b[2]-a[2]))]
 };
 return {points,length,at,pose,project,distance}
}
function bcJersey(g,a,b,high,col){
 const d=[b[0]-a[0],b[2]-a[2]],scale=.269/max(.001,Math.hypot(...d));
 const top=(p,s,h,w=1)=>[p[0]-s*d[1]*w*scale,p[1]+h,p[2]+s*d[0]*w*scale];
 for(let s of [-1,1]){
   g.quad(top(a,s,-.009),top(b,s,-.009),top(b,s,high,.44),top(a,s,high,.44),shade(col,.583),col)
 }
 g.quad(top(a,1,high,.44),top(b,1,high,.44),top(b,-1,high,.44),top(a,-1,high,.44),shade(col,1.16))
}
// SUV and camper. All wheels, door grooves, glazing, controls, and fittings
// are geometry so the same vehicles work in the opposite traffic lane.
function bcMotor(S,van=false,colour=0x23636f,full=true){
 const node=S.group(),body=S.group(0,0,0,0,node),g=S.batch(),black=0x23272a,metal=0x858d94;
 const wide=van?1.112:.986,half=van?3.121:2.279,deck=van?2.671:1.786;
 const q=van?1:0;
 function inset(x,y,z,w,h,d,r,col){
   const cut=[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]];
   bcPlatform(g,cut.map(([u,v])=>[u+x,v+z]),y-h*.5,y+h*.5,col,col)
 }
 g.use().box(0,.359,0,wide*1.706,.313,half*1.86,black);
 g.use('paint',.431);inset(0,.869,0,wide,.808,half,.187,colour);
 if(van){
   inset(0,1.912,.646,wide,1.405,half-.652,.128,colour);
   inset(0,2.648,.719,wide+.029,.147,half-.645,.211,0xf2efe5);
   g.use('glass').box(0,1.754,-2.326,wide*1.977,.782,.779,0x24313c);
   g.use().box(0,2.204,-2.27,wide*2,.135,.974,0xe9dfcc);
   g.use('alloy').box(0,2.766,.86,1.791,.114,2.21,0x586877);
   g.use('glass').box(0,2.845,.86,1.734,.065,2.112,0x143559);
   for(let i=0;i<6;i++)g.use().box(0,2.884,.024+i*.34,1.744,.02,.021,0xbfccce);
   g.use().box(.12,2.808,-1.064,.816,.26,.73,0xd1cdc5)
 }else{
   const corners=[[-.918,1.241,-1.399],[.918,1.241,-1.399],[.941,1.211,1.812],[.759,1.151,2.133],[-.759,1.151,2.133],[-.941,1.211,1.812]];
   const tops=corners.map(([x,y,z])=>[x*.862,1.782,z*.741+.141]);
   for(let i=0;i<6;i++){
     const j=(i+1)%6;
     g.use('glass').quad(corners[i],corners[j],tops[j],tops[i],0x102336);
     g.use().rod(corners[i],tops[i],.053,colour,.054,5)
   }
   g.use('paint',.426);inset(0,1.831,.365,.819,.132,1.319,.154,colour);
   g.use('glass').box(0,1.914,.207,1.303,.037,1.334,0x273340);
   g.use().box(0,1.821,1.803,1.61,.079,.274,black);
   g.use('lamp',.53).box(0,1.806,1.953,.67,.042,.026,0xe22c20)
 }
 const wheels=[];
 for(let s of [-1,1]){
   if(van){
     g.use('glass').box(s*(wide+.014),1.962,.714,.031,.72,3.176,0x213250);
     for(let z of [-.728,1.004,2.114])g.use().box(s*(wide+.036),1.812,z,.035,1.651,.078,colour);
     g.use('paint',.61).box(s*(wide+.019),1.285,.488,.028,.39,5.22,0xb76129);
     g.box(s*(wide+.033),1.007,.488,.034,.108,5.22,0x154049);
     g.use('glass').box(s*.564,1.955,half+.015,.764,.57,.053,0x18354a)
   }else{
     g.use().box(s*.878,1.523,.236,.124,.586,.142,black);
     g.box(s*.885,1.421,1.289,.117,.534,.116,black);
     g.use('alloy').rod([s*.717,1.993,-.596],[s*.717,1.993,1.466],.036,metal,.037,4);
     for(let z of [-.497,1.277])g.use().box(s*.717,1.919,z,.063,.163,.107,black)
   }
   g.use().box(s*(wide+.103),1.414,-half+.947,.297,.148,.25,black);
   g.use('glass').box(s*(wide+.104),1.407,-half+1.082,.234,.116,.02,0x8b9ea4);
   g.use().box(s*wide,.596,0,.091,.13,half*1.27,black);
   for(let z of [-.061,1.126])g.use('alloy').box(s*(wide+.021),1.089,z,.077,.053,.234,metal);
   g.use('lamp',.936).box(s*wide*.672,1.068,-half-.016,.421,.156,.083,0xffebc9);
   g.use('lamp',.54).box(s*wide*.685,1.121,half+.027,.416,.209,.092,0xea2d1b);
   g.use('lamp',.24).box(s*wide*.72,.736,half+.057,.271,.051,.053,0xe8ac4e);
   if(van)g.use().box(s*.076,1.784,half+.04,.017,1.61,.021,metal);
   for(let d of [-1,1]){
     const z=half*d*.629,r=van?.418:.391;
     const hub=S.group(s*(wide-.049),r,z,0,node),p=S.batch();
     p.use().rod([-.144,0,0],[.144,0,0],r,0x18191c,r,full?26:13,true);
     p.use('alloy').rod([s*.141,0,0],[s*.159,0,0],r*.689,metal,r*.678,18,true);
     if(full){
       p.use().rod([s*.159,0,0],[s*.172,0,0],r*.561,black,r*.543,13,true);
       for(let j=0;j<7;j++)p.use('alloy').rod([s*.183,0,0],[s*.182,cos(j*TAU/7)*r*.516,sin(j*TAU/7)*r*.516],.034,0xcbd0d2,.018,5);
       p.rod([s*.182,0,0],[s*.197,0,0],.067,black,.061,8,true)
     }
     S.mount(p,hub,true);wheels.push(hub)
   }
 }
 for(let s of [-1,1]){
   g.use().box(0,.642,s*half,wide*1.87,.218,.149,black);
   g.use('alloy').box(0,.568,s*(half+.057),1.196,.105,.061,metal)
 }
 g.use().box(0,.914,-half-.033,.827,.209,.076,black);
 for(let j=0;j<3;j++)g.use('alloy').box(0,.832+.069*j,-half-.081,.816,.027,.034,metal);
 // Recessed tailgate panel, registration lamps and rear blade. The
 // outer lens, reflector bars and turn lamp have different lighting.
 const end=half+.103;
 if(!van){
   g.use().box(0,1.171,half+.023,1.716,.226,.075,0x172121);
   g.use('alloy').box(0,1.263,end,.994,.027,.028,0x95a4a3);
   g.use('glass').box(0,1.078,end,.604,.041,.019,0x122429);
   g.use().box(0,1.32,half-.225,1.584,.056,.18,0x192029);
   g.rod([.057,1.35,half-.237],[-.234,1.441,half-.296],.019,black,.015,5);
   g.rod([-.558,1.405,half-.289],[-.018,1.458,half-.318],.017,black,.012,5);
   g.use('alloy').ell(0,1.154,end+.023,.069,.045,.015,0xc4c4b7,12,7);
   g.use().ell(0,1.154,end+.041,.042,.024,.006,0x10282c,9,5);
   for(let s of [-1,1]){
     g.use().box(s*.665,1.147,end+.002,.464,.213,.057,0x461a18);
     for(let pass=0;pass<3;pass++)
       g.use('lamp',.509).box(s*.658,1.214-pass*.043,end+.035,.407-pass*.041,.022,.015,pass===2?0xfda184:0xe73523);
     g.use('lamp',.447).box(s*.827,1.147,end+.047,.037,.159,.019,0xff5339);
     g.use('alloy').box(s*.7,1.072,end+.039,.198,.041,.014,0xd4d5ca);
     g.use().box(s*.692,.777,end+.006,.329,.038,.044,0x992721);
     g.use('alloy').rod([s*.592,.426,half-.157],[s*.592,.426,end+.044],.073,0x727971,.076,10,true);
     g.use().rod([s*.592,.426,end+.046],[s*.592,.426,end+.059],.057,0x0c1313,.06,10,true)
   }
   if(full){
     g.use().box(0,1.898,1.267,.137,.094,.294,black);
     g.use().rod([0,1.923,1.177],[0,2.059,1.34],.057,black,.018,5);
     g.use().box(0,.793,end,.538,.022,.027,black);
     for(let k of [-1,1])g.use('lamp',.41).box(k*.147,1.031,end+.017,.081,.016,.026,0xffe0a4);
     for(let i=0;i<5;i++)g.use('alloy').box(-.309+i*.16,.501,half+.101,.049,.093,.037,0x949b9b)
   }
 }else{
   for(let b of [-1,1]){
     const X=b*(wide-.18);
     g.use().box(X,1.311,end,.145,.72,.091,0x342121);
     g.use('lamp',.611).box(X,1.387,end+.053,.103,.391,.019,0xd22f1b);
     g.use('lamp',.469).box(X,1.11,end+.057,.105,.121,.019,0xf49929);
     g.use('alloy').box(b*.763,2.404,end,.068,.117,.072,0xa2acaf);
     g.use('lamp',.262).box(b*.821,2.531,end,.084,.039,.079,0xff691f)
   }
   g.use().box(0,2.429,end,1.478,.047,.058,0x283239);
   g.use('lamp',.653).box(0,2.432,end+.044,.52,.037,.029,0xff4c22);
   if(full){
     for(let x of [.247,.715])g.use('alloy').rod([x,.561,half+.247],[x,2.787,half+.247],.028,metal,.026,7,true);
     for(let i=0;i<8;i++){
       const h=.669+i*.289;
       g.use('alloy').rod([.247,h,half+.247],[.715,h,half+.247],.022,0xb1b9be,.022,7)
     }
     for(let x of [.247,.715])for(let h of [.681,2.541])g.rod([x,h,half+.247],[x,h,half],.026,metal,.026,6)
   }
 }
 if(full){
   g.use().box(0,.898,half+.071,.501,.245,.055,black);
   S.sign(g,van?'BC  624':'SEA  099',0,.901,half+.106,.432,.175,0,'#e9eee1','#173b4e',.216)
 }
 S.mount(g,body,true);
 S.shadow(0,.008,0,wide*1.597,half*1.462,.938,0,node);
 return {node,wheels,body,cab:full?roadCab(S,node,van):null}
}


async function bcHoweRoad(S){
 const track=bcTrack(howeDrive),{at,length}=track,g=S.batch(),rand=habitatRandom(90112);
 const stops=[824,2092,3712];
 const turnout=s=>max(...stops.map(u=>1-ease(33,87,abs(u-s))));
 const shoulder=s=>4.16+turnout(s)*6.74;
 const level=(s,k=0)=>at(s,k,.338);
 const cap=0xb6b5ac;
 // Grade only the road corridor. Use the unmodified GLO/laser returns under
 // bridge decks, including across the steep creeks coming off the range.
 S.earth=(x,z)=>{
   const p=track.project(x,z),h=S.base(x,z);
   if(!p)return h;
   const start=p.off<0?14.7:6.03+6.84*turnout(p.s);
   return mix(min(h,p.y-.549),h,ease(start,start+7,p.d))
 };
 function strip(g,a,b,k0,k1,c,off=.369){
   const ka=typeof k0==='number'?()=>k0:k0,kb=typeof k1==='number'?()=>k1:k1;
   g.quad(at(a,ka(a),off),at(a,kb(a),off),at(b,kb(b),off),at(b,ka(b),off),c)
 }
 const asphalt=S.batch();
 for(let i=0;i<track.points.length-1;i++){
   const a=track.distance[i],b=track.distance[i+1];
   strip(asphalt.use('asphalt'),a,b,-8.78,shoulder,0x535559,.33);
   strip(asphalt.use('stone'),a,b,-9.19,-8.78,cap,.31);
   strip(asphalt,a,b,shoulder,s=>shoulder(s)+.62,0x99938a,.32);
   const edge=(p,s)=>at(p,s===1?shoulder(p)+.47:-8.99,.335);
   for(const sign of [-1,1]){
     const A=edge(a,sign),B=edge(b,sign),h=min(S.base(A[0],A[2]),A[1]-1);
     const drop=p=>[p[0],min(h,S.base(p[0],p[2]))-3.5,p[2]];
     asphalt.use('stone',.115).quad(A,B,drop(B),drop(A),0x9b9990,0x635d50);
     if(sign<0||turnout(a)>.36)bcJersey(asphalt,A,B,.928,cap);
     else{
       const E=(p,y)=>[p[0],p[1]+y,p[2]];
       asphalt.use('alloy').rod(E(A,.679),E(B,.679),.13,0xa6a8a3,.139,4);
       asphalt.rod(A,E(A,.8),.084,0x757e7a,.082,4)
     }
     if(i%3===0)asphalt.use('lamp',.073).box(A[0],A[1]+.756,A[2],.124,.137,.101,sign<0?0xffc83b:0xf5f2d7)
   }
   for(const lane of [-8.155,-4.439,3.456])strip(asphalt.use(),a,b,lane-.065,lane+.065,lane===-4.439?0xf5b32c:0xe5e5d7);
   bcJersey(asphalt,level(a,-4.158),level(b,-4.158),.783,0xaba79f);
   if(i%2===0)strip(asphalt,a,a+3.818,-.589,-.466,0xe8e2ce);
   if(turnout(a)>0)strip(asphalt,a,b,4.32,5.22,0x949384,.359)
 }
 S.mount(asphalt);
 // Elevation labels and destinations are game-wayfinding at three pullouts.
 for(let j=0;j<stops.length;j++){
   const m=stops[j],[x,h,z,a]=track.pose(m-123,5.416),[u,y,v,b]=track.pose(m,9.467);
   for(let k of [-1,1]){
     const P=bcFrame(x,z,a);
     g.use('alloy').rod(P(k*2.417,h-.93,0),P(k*2.417,h+5,0),.079,0x737875,.078,5)
   }
   g.use().box(x,h+4.416,z,6.427,2.785,.211,0xe4e7db,a);
   const P=bcFrame(x,z,a);
   S.sign(g,['LIONS   BAY','HOWE   SOUND','PORTEAU   COVE'][j],...P(0,h+4.933,.119),6.18,1.297,a,'#175539','#fffbee');
   S.sign(g,'VIEWPOINT      100 m      ↗',...P(0,h+3.72,.119),6.174,1.298,a,'#185539','#fffbee');
   bcBench(S,g,u,y+.386,v,b-PI*.5);
   bcPost(g,u+1,y+.12,v,4.16);
   for(let k=-3;k<=3;k++){
     const [X,H,Z,Y]=track.pose(m+4.2*k,7.246);
     g.use().box(X,H+.391,Z,3.23,.027,.083,0xf0ebcf,Y-.267)
   }
 }
 const conifers=S.compact?2864:4926;
 const near=S.batch();
 const bank=await scannedRocks(),stone=boulderSurface(S.U,true),earthworks=new Map();
 const geology=(m,x,y,z,a,w,h,d,scan,shade)=>{
   const key=Math.floor(m/327);
   if(!earthworks.has(key))earthworks.set(key,new Batch());
   earthworks.get(key).addGeometry(bank[scan],x,y,z,-a+rand(-.165,.165),w,h,d,shade)
 };
 for(let i=0;i<conifers;i++){
   const m=rand(-90,length+84),d=rand()>.33?rand(13,403)*rand(.36,1.15):-rand(26,335);
   if(d>0&&d<shoulder(m)+5.72||d<0&&d> -32)continue;
   const [x,,z]=at(m,d),y=S.earth(x,z);
   if(y<1.66)continue;
   if(d<0&&abs(d)<74&&stops.some(a=>abs(a-m)<111))continue;
   S.fir(x,y,z,rand(10,28));
 }
 // Rock cuts, roadside scrub and conifer leaders. The westerly vista is
 // deliberately open, especially from the three stopping places.
 for(let j=0;j<1120;j++){
   const s=rand(0,length),d=rand(8,16)+6.81*turnout(s),[x,y,z,a]=track.pose(s,d);
   const H=S.base(x,z),r=rand(1.49,4.92);
   if(H>y+.9){
     const height=min(21,max(2.01,H-y+rand(.5,3.76))),h=min(S.earth(x,z),y+height*.309);
     const w=min(r,d-shoulder(s)-.78);
     const c=pick([0x716e61,0x858581,0x625f53,0x656866,0x998d76]);
     geology(s,x,h+.176*height,z,a,w*1.14,height*(j%5?.971:1.468),r*rand(1.871,4.3),j%7===0?16:17,c);
     if(j%3===0){
       const [X,,Z]=at(s,d+2.4),level=S.earth(X,Z);
       geology(s,X,level-.163,Z,a+.91,r*1.09,r*1.608,r*2.93,15,0x737a70)
     }
   }
   if(j%3===0)S.crown(x,min(H,y+1.268),z,rand(3,7),rand(2,6),pick([0x4a6927,0x404c27,0x305229]));
   const [X,H1,Z]=at(s,-12.1);
   if(s<1826||s>2414){
     if(j%4===0)S.crown(X,H1+.028,Z,rand(1.76,4.77),rand(.96,2.23),0x405d30);
     if(j%21===0)S.fir(X,H1-2.91,Z,rand(7,13))
   }
 }
 // Broken talus at the toe of the granite wall. Broad patches of
 // fireweed and salal appear in the sunny gaps between shaded rock cuts.
 for(let i=0;i<(S.compact?2028:4054);i++){
   const m=rand(8,length-15),d=shoulder(m)+rand(1.12,4.47),[x,y,z,a]=track.pose(m,d);
   const h=S.earth(x,z);
   if(h<y-1.75)continue;
   const scale=rand(.21,1.539),base=h+.373;
   if(i%2===0)geology(m,x,base,z,a,scale,.717*scale,1.227*scale,1+2*(i%8),pick([0x888473,0x786f61,0x575650,0x686355]));
   if(i%4===0)S.crown(x,base+.641,z,scale*2.351,1.541,pick([0x577832,0x34571f,0x385d39]));
   if(i%3!==0)continue;
   const herb=pick([0x6e852d,0x637934,0x495a2e,0x74814d]),flowers=sin(m*.036)>.681;
   const P=bcFrame(x,z,a);
   for(let k=0;k<7;k++){
     const q=rand(-.481,.491),w=rand(-.6,.728),t=rand(.56,1.552)*scale;
     const X=base+t;
     near.use('leaf').tri(P(-.173,h-.173,w),P(.17,h-.173,w),P(q,X,w+.135),shade(herb,.451),herb,shade(herb,1.32));
     if(flowers&&k%3===0)near.use().ell(...P(q,X,w+.135),.047,.121,.058,0xd976a4,5,4)
   }
 }
 for(const batch of earthworks.values())batch.bake(S.decor,stone);
 earthworks.clear();
 // Protected lookout walk, aligned with the surveyed 500 m trail strip.
 const H=(x,z)=>{const q=track.project(x,z);return q?q.y+.536:S.base(x,z)};
 S.ground=H;S.allows=(x,z)=>S.walk.project(x,z).d<1.049;
 for(let i=0;i<208;i++){
   const A=S.walk.length*i/208,B=S.walk.length*(i+1)/208;
   const F=(u,w,h=0)=>{const [x,z]=S.walk.at(u,w);return [x,H(x,z)+h,z]};
   g.use('stone',.578).quad(F(A,-1.66),F(B,-1.66),F(B,1.66),F(A,1.66),0xae9e88);
   g.quad(F(A,-1.6),F(B,-1.6),F(B,-1.6,-13),F(A,-1.6,-13),0x656560,0x313631);
   g.use('cedar').rod(F(A,-1.438),F(A,-1.438,1.05),.054,0x795334,.057,4);
   g.rod(F(A,-1.438,1.05),F(B,-1.438,1.05),.067,0x94704c,.067,4);
   for(let h of [.275,.559,.807])g.use('alloy').rod(F(A,-1.438,h),F(B,-1.438,h),.014,0xb3b7b3,.014,3)
 }
 S.gaze=m=>[-.942-.32*sin(m*.009),-.081,1.087];
 S.mount(g);S.mount(near);
 for(let j=0;j<9;j++){
   const [x,,z]=track.pose(rand(0,length),-rand(481,1511));
   if(S.base(x,z)<0){const hull=S.batch();bcYacht(hull,x,0,z,2.5*j,rand(13,29),j);S.mount(hull)}
 }
 const cars=[bcMotor(S,false,0x156876),bcMotor(S,true,0xe7e4d0)];
 const fleet=[0xde6c3a,0x31515a,0xbebfc0,0xe8e5d9].map((c,i)=>bcMotor(S,i===3,c,false).node);
 const traffic=[];
 for(let j=0;j<14;j++){
   const src=fleet[j%4],car=j<4?src:src.clone();
   if(j>=4)S.decor.add(car);
   traffic.push({car,s:rand(0,length),drive:rand(13,25)})
 }
 S.animations.push((t,st)=>{
   const ride=st.ride?.id;
   cars[0].node.visible=ride==='drive';cars[1].node.visible=ride==='rv';
   const s=st.ride?.s??2128;
   for(const {car,s:first,drive} of traffic){
     const m=((first-t*drive)%length+length)%length;
     car.visible=abs(s-m)<677;
     if(car.visible){
       const [x,y,z,a,p]=track.pose(m,-6.34,.347);
       car.position.set(x,y,z);car.rotation.set(-p,-a-PI,0,'YXZ')
     }
   }
 });
 for(const [j,name] of ['drive','rv'].entries()){
   const model=cars[j];
   S.actions[name]={
     views:4,
     locate:r=>bcAtlasTrack(S.origin,track.at,length,r.s,r.lane),
     enter(r,st){Object.assign(r,{s:17,speed:0,lane:1.46,steer:0,stops:[],out:false,warning:0});if(st.hr>18.8||st.hr<6.6)st.hr=15.4},
     press(r,k,st){
       if(k!=='Space')return;
       if(r.out){r.out=false;r.lane=1.46;r.view=0;st.yaw=0;st.pitch=.041;return}
       const ix=stops.findIndex((s,i)=>s>=r.s-32&&!r.stops.includes(i));
       if(ix<0){r.speed=0;return}
       r.s=stops[ix];r.out=true;r.speed=0;r.lane=6.91;r.view=2;r.steer=0;
       st.yaw=0;st.pitch=.041;
       if(!r.stops.includes(ix))r.stops.push(ix)
     },
     step(r,dt,u,st){
       if(r.out){
         if(u.gas<=0){r.next='porteau';return}
         r.out=false;r.lane=1.46;r.view=0;r.steer=0;st.yaw=0;st.pitch=.041
       }
       r.speed=clamp(r.speed+dt*(u.brake||u.gas<0?-9.5:u.gas>0?(j?3.19:4.97):-.615),0,j?26.9:34.71);
       r.s=min(length-4,r.s+dt*r.speed);
       r.steer=mix(r.steer,u.right,1-exp(-6.21*dt));
       const upper=shoulder(r.s)-1.38;
       const lane=r.lane+r.steer*dt*min(5.3,r.speed*.54);
       r.lane=clamp(lane,-2.56,upper);r.warning=max(0,r.warning-dt);
       if(r.lane!==lane&&abs(lane-r.lane)>.003){r.speed*=exp(-2.7*dt);r.warning=.96}
       if(r.s>=length-4)r.speed=0;
       if(!u.right&&!r.out)r.lane=mix(r.lane,clamp(r.lane,-2.126,1.84),1-exp(-2.2*dt));
       r.next=r.s>=length-123?'porteau':null;
       if(shoulder(r.s)>9&&r.speed<.75&&r.lane>4.712){
         const ix=stops.findIndex(s=>abs(s-r.s)<54);
         if(ix>=0&&!r.stops.includes(ix))r.stops.push(ix)
       }
     },
     visual(r){
       const [x,y,z,a,p]=track.pose(r.s,r.lane,.349);
       model.node.position.set(x,y,z);model.node.rotation.set(p,-a-r.steer*.086,-.014*r.steer,'YXZ');
       model.body.position.y=.018*sin(r.s*.649);
       model.wheels.forEach(hub=>{hub.rotation.x=-r.s/(j?.418:.391)});
       model.cab.view(r,track,model)
     },
     camera(r){
       const s=r.s,k=r.lane,[x,h,z,a,p]=track.pose(s,k),P=bcFrame(x,z,a);
       if(r.view===1)return model.cab.camera();
       if(r.view===2&&r.out)return bcLook(P(-18.42,h+2.571,2.24),P(-129,h-11.419,-53.02),1.232);
       if(r.view===2)return bcLook(P(4.15,h+3.679,7.67),P(-3.4,h+1.246,-2.48),1.18);
       if(r.view===3)return bcLook(P(-12.141,h+4.041,-8.214),P(.48,h+1.195,0),1.441);
       return bcLook(at(s-(j?12.441:10.983),k-.5,j?5.535:4.332),at(s+11.685,k-.746,.949),1.164)
     },
     hud(r,tr){
       const title=r.out?tr('豪湾观景台','Howe Sound overlook'):r.warning?tr('注意路肩','Watch the shoulder'):r.s>=length-6?tr('路段终点','End of this stretch'):tr('99 号公路 · 北行','Hwy 99 · North');
       return [title,Math.round(r.speed*3.6)+' km/h  ·  '+(r.s*.001).toFixed(2)+' km  ·  '+r.stops.length+'/3',
         r.out?tr('P 拍照 · W 回到车道 · C 换视角','P photo · W rejoin the road · C change view'):
         tr('W 加速 · S 刹车 · A / D 转向 · 空格直达下一观景台','W gas · S brake · A / D steer · Space skips to the next pullout')]
     }
   }
 }
 await bcRoadTrip(S,bank,stone,cars,fleet)
}
async function buildMountains(S){
 if(S.d.id==='highway')await bcHoweRoad(S);
 else await bcWhistler(S)
}

