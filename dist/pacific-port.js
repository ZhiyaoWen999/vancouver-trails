// West and east complexes in the same local UTM frame. The pier runs
// 61.9 degrees east of north. Deck levels are modeled above surveyed water.
const canadaAxis=-.4909;
function bcPlatform(g,points,lo,hi,c,edge=0x59696b){
 const p=points.map(([x,z])=>new T.Vector2(x,z));
 const pt=(i,h)=>[p[i].x,h,p[i].y];
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(p,[]))g.tri(pt(i,hi),pt(j,hi),pt(k,hi),c);
 for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length;
   g.quad(pt(i,lo),pt(j,lo),pt(j,hi),pt(i,hi),shade(edge,.47),edge)
 }
}
function bcWindows(g,a,b,high,rows,n,shade=0x618698,seed=.3){
 const A=[a[0],a[1]+high,a[2]],B=[b[0],b[1]+high,b[2]];
 g.use('cabin',seed).tile(a,b,B,A,shade,[0,0,n,rows]);g.use()
}
function bcHotel(S,g,P,rot){
 const box=(u,h,w,x,y,z,c)=>g.box(...P(u,h,w),x,y,z,c,rot);
 const floor=(x,z,lo,hi,rx,rz,bevel,rows,tint)=>{
   const corners=[[-rx,-rz+bevel],[-rx+bevel,-rz],[rx-bevel,-rz],[rx,-rz+bevel],[rx,rz-bevel],[rx-bevel,rz],[-rx+bevel,rz],[-rx,rz-bevel]];
   for(let j=0;j<8;j++){
     const [u,v]=corners[j],[a,b]=corners[(j+1)%8],len=Math.hypot(a-u,b-v);
     const A=P(x+u,lo,z+v),B=P(x+a,lo,z+b);
     bcWindows(g,A,B,hi-lo,rows,Math.ceil(len/1.73),tint,hash(x,j));
     for(let k=0;k<=rows;k++){
       const s=mix(lo,hi,k/rows);
       g.rod(P(x+u,s,z+v),P(x+a,s,z+b),.348,0xe2daca,.348,4)
     }
     g.tri(P(x,hi,z),P(x+u,hi,z+v),P(x+a,hi,z+b),0x9d9c8e)
   }
 };
 floor(63,54,12,30,66,48,12,4,0x33505b);
 for(let j=0;j<4;j++)box(63,15+j*4.4,54,132-5*j,1.42,103-4*j,0xe2d8c7);
 box(59,31,48,111,2,68,0x718c66);
 floor(51,71,31,74,53,26,16,14,0xbbc6c8);
 floor(62,29,33,82,21,23,8,14,0x426e81);
 floor(55,76,74,80,34,12,4,2,0x9ea4a6);
 g.use('alloy').ell(...P(63,82,31),11,10,11,0xb2bbc3,30,16);
 box(101,32,29,13,.3,24,0x46aeaf);
 for(let j=0;j<9;j++)box(109,32.34,19+2.6*j,1.41,.43,1.2,0xf9ead8);
 S.sign(g,'PAN   PACIFIC',...P(62,74.6,5.46),27,3.29,rot+PI,'#203647','#f7ead0',.82)
}
function bcFiveSails(S,g){
 const P=bcFrame(294,74,canadaAxis),box=(u,h,w,x,y,z,c)=>g.box(...P(u,h,w),x,y,z,c,canadaAxis);
 const pale=0xf8f6ea,mast=0xe4e8e4;
 // Concrete pier flares out into a narrower triangular northern point.
 const outline=[[0,-6],[312,-6],[367,15],[418,34],[483,57],[496,66],[493,81],[376,94],[8,106],[-11,86]];
 bcPlatform(g.use('stone',.26),outline.map(([u,w])=>{const [x,,z]=P(u,0,w);return [x,z]}),-2,8.08,0xcbc6b7,0xa29379);
 for(let j=0;j<2;j++){
   const side=j?99:-6;
   box(166,5.24,side,328,3.4,1.46,0x263336);
   for(let u=6;u<321;u+=6.37){
     g.rod(P(u,-1.5,side),P(u,7.78,side),.64,0x685f55,.62,6);
     if(Math.floor(u)%2)box(u,2.83,side+(j?.89:-.89),1.05,6.7,.48,0x292e34)
   }
 }
 box(179,8.13,44,363,.36,91,0xd6d1bc);
 box(224,13.81,53,222,10.8,85,0x98a4a5);
 bcWindows(g,P(114,9.31,10.14),P(335,9.31,10.14),8.58,2,118,0x416073);
 bcWindows(g,P(114,9.31,95.66),P(335,9.31,95.66),8.58,2,118);
 box(219,18.9,52,230,1.59,89,pale);
 box(211,22,52,194,5.26,78,0xc6c9c4);
 box(211,24.74,52,194,.83,83,0xf3f2e6);
 // Each membrane spans to the next mast. The scallops, ridge and steep
 // valleys are all geometry, including from the air and the reverse side.
 const left=117.4,step=37.23;
 for(let i=0;i<5;i++){
   const u0=left+i*step;
   function skin(q,t,side){
     const u=u0+q*step;
     const edge=23.1+2.18*pow(abs(2*q-1),2.33);
     const horn=33.17*pow(1-q,3.02)+(i===4?0:33.17*pow(q,6.4));
     const peak=23.88+horn;
     const a=pow(t,1.23);
     return P(u+1.41*sin(q*PI)*sin(t*PI),mix(edge,peak,a)-4.08*sin(t*PI)*sin(PI*q),52+side*(41.72*(1-t)+4.81*sin(PI*q)*(1-t)**2)-4*t)
   }
   for(const side of [-1,1]){
     g.use('sail',i*1.392).patch(28,20,(q,t)=>skin(q,t,side),pale);
     g.use('alloy');
     for(let j=0;j<17;j++){
       g.rod(skin(j/17,0,side),skin((j+1)/17,0,side),.181,mast,.181,4);
       g.rod(skin(0,j/17,side),skin(0,(j+1)/17,side),.137,0x9aabb3,.137,4);
       g.rod(skin(j/17,1,side),skin((j+1)/17,1,side),.125,mast,.126,4)
     }
     const peak=P(u0,59.6,48);
     g.rod(peak,skin(0,0,side),.081,0xb3c1be,.087,4);
     g.rod(peak,P(u0+step,23.43,52+side*43.4),.067,mast,.07,4)
   }
   g.rod(P(u0,19,48),P(u0,60.32,48),.49,mast,.246,10);
   g.use('beacon',i*.064).ell(...P(u0,60.45,48),.151,.177,.151,0xfc6b3f,8,4)
 }
 // Finish the far bay with a low fan of fabric rather than a sixth peak.
 const end=left+5*step;
 g.use('sail',.58).patch(24,17,(q,t)=>P(end+29*q,23.81+(1-q)*(1-q)*1.24*pow(abs(t*2-1),1.26),52+(t*2-1)*(41-q*12)),pale);
 g.use();
 box(351,13.72,50,69,10.48,38,0xbac0bb);
 box(352,19.28,50,72,.9,41,0xe8e8df);
 bcWindows(g,P(317,9.14,30.71),P(386,9.14,30.71),6.77,2,37);
 S.sign(g,'CANADA   PLACE',...P(218,20.98,10),61,4.08,canadaAxis+PI,'#15374a','#fbf6e7',.48);
 bcHotel(S,g,P,canadaAxis);
 // Canadian Trail paving, glass-rail frames, route inlays and flags.
 bcFence(g,P(5,8.15,-5.68),P(309,8.15,-5.68),1.31,3.13,0xd7e5e5,3);
 for(const [a,b] of [[311,360],[360,407],[407,481]]){
   const side=u=>-5+(u-311)*.362;
   bcFence(g,P(a,8.09,side(a)),P(b,8.09,side(b)),1.25,3)
 }
 const ports=['VANCOUVER','VICTORIA','CALGARY','REGINA','WINNIPEG','TORONTO','OTTAWA','MONTRÉAL','QUÉBEC','HALIFAX'];
 for(let i=0;i<20;i++){
   const u=11+i*15.3;
   if(!(i%2)){
     const uv=S.signs.label(ports[i/2],'#f3eed6','600 sans-serif',7,'#266a68',425,82);
     g.use('print').tile(P(u-1.28,8.336,2.38),P(u+1.28,8.336,2.38),P(u+1.28,8.336,1.81),P(u-1.28,8.336,1.81),0xffffff,uv)
   }
   g.use('alloy').rod(P(u,8.09,-3.55),P(u,14.68,-3.55),.073,0xc5d4d2,.058,8);
   g.use('lamp').ell(...P(u,14.54,-3.55),.25,.23,.26,0xffe4ae,9,5);
   if(i%3===0)bcBench(S,g,...P(u+2,8.13,-3.9),canadaAxis);
   if(i%5===1)bcFlag(S,g,...P(u,8.09,-3.56),canadaAxis,10,2.14)
 }
 for(const [a,b] of [[[481,56],[495,66]],[[495,66],[492,81]],[[492,81],[374,93]]]){
    bcFence(g,P(a[0],8.1,a[1]),P(b[0],8.1,b[1]),1.25,3)
 }
 for(let j=0;j<2;j++)bcFlag(S,g,...P(419+14*j,8.16,56),canadaAxis,13,3)
}
function bcConvention(S,g){
 const c=0x9fa298;
 const plaza=[[-90,-123],[4,-138],[47,-175.63],[124,-145],[218,-108],[298,-76],[226,30],[284,89],[177,57],[0,22]];
 bcPlatform(g.use('stone',.65),plaza,-2,7,0xc4bdaa,c);
 const wall=[[51,-35],[142,-119],[267,-66],[197,22],[182,42],[90,6]];
 bcPlatform(g.use(),wall,7,24,0x829c6e,0x60777a);
 for(let i=0;i<wall.length;i++){
   const [x,z]=wall[i],[X,Z]=wall[(i+1)%wall.length],l=Math.hypot(X-x,Z-z),angle=atan2(Z-z,X-x);
   const P=bcFrame(x,z,angle);
   bcWindows(g,P(0,8,-.16),P(l,8,-.16),15.2,5,Math.round(l/2.2),0x487382);
   for(let y of [8.31,14.52,23.52])g.use('alloy').box(...P(l/2,y,-1.17),l+.5,.85,3.57,0xabb3ae,angle);
   for(let j=1;j<l;j+=7.2){
     g.rod(P(j,7,-.819),P(j,23.16,-.819),.226,0xc2bba4,.26,7);
     g.rod(P(j,7,-.83),P(j+6.12,14.16,-.83),.116,0x9ba6a7,.116,4);
     g.use('lamp').box(...P(j,14.02,-1.65),4.4,.112,.3,0xffde98,angle);g.use()
   }
 }
 // Sloping living roof with its characteristic bands of meadow.
 const P=bcFrame(142,-123,.401);
 for(let k=0;k<29;k++){
   const q=k/29,Q=(k+1)/29,f=(t,j,h=0)=>P(137*t-27*j,24.9+8.6*t+4.03*j+h,124*j);
   g.use('meadow',.54).quad(f(q,0),f(Q,0),f(Q,1),f(q,1),pick([0x708256,0x859354,0x607555,0x827e47]));
   for(const j of [0,1])g.use().quad(f(q,j),f(Q,j),f(Q,j,-15),f(q,j,-15),0x586b6c,0x2c4149)
 }
 g.quad(P(0,24.8,0),P(-25,28.8,124),P(-25,21,124),P(0,21,0),0x5d696a);
 bcWindows(g,P(137,23.2,-.2),P(110,23.2,124),10.41,3,28,0x496877);
 for(let k=0;k<5;k++){
   const x=-70+32*k,z=-114+5*k;
   g.use('stone',.4).box(x,7.24,z,6.8,.55,4.67,0xa49c86);
   S.tree(x,7.47,z,R(6.8,9.8));
   bcBench(S,g,x,7.14,z+3.5,PI);
 }
 for(let k=0;k<26;k++){
   const x=-275+19*k,z=-12+x*.083;
   S.tree(x,S.base(x,z)+.15,z,R(7.5,14))
 }
 for(let j=0;j<10;j++){
   const y=7.19,z=52.2+4.33*j,x=205.6+9.18*j;
   g.use('stone').box(x,y,z,5.5,.849,4.49,0xabb5b1,.427);
   S.tree(x,y+.4,z,6.79+j%3)
 }
 S.sign(g,'VANCOUVER  CONVENTION  CENTRE',...P(69,16.86,-2.08),44,2.3,.401+PI,'#2c434a','#e9eeed',.46);
 // Jack Poole Plaza cauldron: four splayed arms and the central shaft.
 const F=bcFrame(43.54,-69.6,.399);
 g.use().box(...F(0,7.12,0),22,.25,22,0x267484,.399);
 for(let j=0;j<4;j++){
   const a=j*PI/2+.25;
   for(let b=-1;b<=1;b++){
     const q=(r,y)=>F(r*cos(a)+b*.34*sin(a),y,r*sin(a)-b*.34*cos(a));
     g.use('glass').rod(q(9.9,7),q(-1.5,15.6),.38,0xb2d2dd,.57,5);
     g.use('alloy').rod(q(9.64,7),q(-1.53,15.83),.052,0x8fa0a6,.058,4)
   }
 }
 g.rod(F(0,7,0),F(0,17.1,0),.97,0xacc7d1,1.18,9);
 g.use('lamp').ell(...F(0,17.2,0),1.21,.174,1.21,0xf08e42,15,5);
 g.use()
}

function bcLiner(S,berth=null){
 const H=bcFrame(294,74,canadaAxis),q=H(240,0,124);
 const ship=S.group(...q,canadaAxis),g=S.batch(),navy=0x142d43,ivory=0xf6f4e8;
 const half=u=>16.95*(1-.803*ease(89,137,u)**2-.115*ease(-105,-136,u));
 const deck=45.36;
 // Bow overhang, bilge, boot top, stern and the long balcony galleries.
 for(const [lo,high,c] of [[-4,1.05,0xbb4030],[1.05,11.6,navy],[11.6,12.18,0xe2b46e],[12.18,16.1,navy]]){
   const surf=(u,t)=>{
     const h=mix(lo,high,t),X=mix(-134,130,u)+6.2*tanhHull(h)*u**6;
     return [X,h+3.25*ease(96,138,X)*ease(4,16,h),half(X)*(.89+.119*ease(-4,8,h))]
   };
   const tanhHull=h=>Math.tanh((h-6)*.111);
   for(const side of [-1,1]){
     g.use('paint',.22).patch(64,4,(u,t)=>{const p=surf(u,t);p[2]*=side;return p},c);
     for(const end of [0,1]){
       const a=surf(end,0),b=surf(end,1);
       g.quad(a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]],c)
     }
   }
 }
 for(let i=0;i<54;i++){
   const u=i*5-134;
   const pt=(t,s)=>[t,16.09+3.3*ease(96,138,t),s*half(t)];
   g.quad(pt(u,1),pt(u+5,1),pt(u+5,-1),pt(u,-1),0xb09060)
 }
 for(let j=0;j<9;j++){
   const lo=-127+max(0,j-4)*3.4,hi=105-j*2.31,h=16.15+j*3.21,w=15.92-.152*j;
   g.use().box((lo+hi)*.5,h,0,hi-lo,.64,w*2,ivory);
   g.box((lo+hi)*.5,h+1.53,0,hi-lo-1,2.99,w*2-2.2,0xd9d9d1);
   for(const s of [-1,1]){
     bcWindows(g,[lo+.54,h+.2,(w-1.06)*s],[hi-.51,h+.2,(w-1.06)*s],2.7,1,Math.round((hi-lo)/2.69),0x244254,j*.37);
     g.use('glass').box((lo+hi)*.5,h+.677,s*(w-.025),hi-lo,.966,.066,0x7e999b);
     g.use('alloy').box((lo+hi)*.5,h+1.18,s*w,hi-lo,.056,.077,0xd1ccbe);
     if(j>1)for(let u=lo;u<hi;u+=5.07)g.use().box(u,h+1.27,s*(w-.568),.071,2.56,1.19,ivory)
   }
   bcWindows(g,[hi-.415,h+.11,-w+1.32],[hi-.415,h+.11,w-1.32],2.84,1,14);
   bcWindows(g,[lo+.416,h+.11,-w+1.32],[lo+.416,h+.11,w-1.32],2.84,1,14)
 }
 for(const side of [-1,1]){
   S.sign(g,'PACIFIC    VOYAGER',96,10.89,side*16.78,31.66,2.55,side<0?PI:0,'#152d44','#eceadc',.34);
   for(let j=0;j<12;j++){
     const x=-103+j*15.728;
     g.use().ell(x,18.136,side*16.692,6.11,1.432,1.395,0xeb5621,12,7);
     g.ell(x,18.879,side*16.742,5.61,.951,1.323,ivory,12,6);
     g.use('glass').box(x,19.05,side*17.931,6.699,.442,.15,0x1a3243);
     for(let p of [-1,1])g.use().rod([x+p*4.6,17,side*17],[x+p*5.68,21.6,side*15.6],.141,ivory,.134,4)
   }
   for(let j=0;j<73;j++)g.use('lamp').box(-116+3.06*j,9.74,side*17.136,1.17,1.226,.026,0xe0b879)
 }
 g.use().box(-12,44.943,0,194,.82,29.48,0xb9a277);
 g.use('deck').box(-11,45.342,0,192,.045,28.28,0xcaa470);
 for(let s of [-1,1]){
   const l=s*14.51;
   bcFence(g,[-108,deck,l],[84,deck,l],1.19,2.62,ivory,4);
 }
 const sunshades=Array.from({length:12},()=>pick([0xe2b448,0xd48148,0x49719a]));
 if(!berth)bcSunDeck(S,ship,g,deck,sunshades);
 for(let x of [-27,20]){
   g.use().box(x,deck+.14,0,24,.27,9,ivory);
   g.use('water').box(x,deck+.287,0,23.04,.075,8.17,0x2eafbf);
   if(berth)for(let s of [-1,1])g.use('cedar').box(x,deck+.293,s*4.294,23.99,.093,.373,0x9e6338)
 }
 for(const x of [-79,62]){
   if(x===62&&!berth)bcObservationLounge(S,ship,g,deck,ivory);
   else{
     g.use().box(x,deck+3,0,21,6,14,ivory);
     for(const s of [-1,1])bcWindows(g,[x-10,deck+1,s*7.01],[x+10,deck+1,s*7.01],3.78,1,11)
   }
   g.use();
   // The radome sits on the roof. Omit the unused bottom cap above the
   // lounge so it cannot extend through the ceiling.
   g.patch(24,14,(u,t)=>{
     const f=-.408+t*1.9786,r=4.14*cos(f);
     return [x+r*cos(u*TAU),deck+7+4.14*sin(f),r*sin(u*TAU)]
   },ivory,true);
   for(let side of [-1,1])g.ell(x+7,deck+6.68,side*4.92,1.86,1.86,1.86,ivory)
 }
 g.box(-56,deck+6,0,11,13.5,8,navy);
 g.box(-56,deck+11.02,0,11.08,.91,8.04,0xd6ba69);
 for(let j=0;j<3;j++)g.rod([-60+j*3.32,deck+12.3,0],[-60+j*3.32,deck+14.7,0],1.424,0x191d26,1.42,14,true);
 g.box(83,45.141,0,13,4.13,37.1,ivory);
 bcWindows(g,[89.56,44.13,-18.4],[89.56,44.13,18.4],2.14,1,17,0x172a36);
 g.rod([78,46,0],[78,59.855,0],.345,ivory,.186,6);
 for(let j=0;j<3;j++)g.box(78,50+j*3.04,0,.53,.44,14-2*j,ivory);
 for(const k of [-1,1]){
   for(let x=-94;x<=70;x+=8.59){
     g.use('alloy').rod([x,deck,k*14.32],[x,deck+.834,k*14.32],.038,0x909d9c,.04,5);
     g.use('lamp').rod([x,deck+.823,k*14.32],[x,deck+.986,k*14.32],.069,0xffdc8b,.069,6,true)
   }
   for(let x=-88;x<71;x+=27){
     const a=PI/14,p=t=>[x+.295*cos(t),deck+.648+.295*sin(t),14.39*k];
     for(let i=0;i<28;i++)g.use('paint',.361).rod(p(i*a),p((i+1)*a),.063,i%7<2?ivory:0xe85822,.063,7);
     g.use().box(x,deck+.881,k*14.433,.124,.681,.026,ivory)
   }
   for(let x of [-79,62]){
     const l=x+10.64;
     g.use().box(l,deck+1.552,k*3.811,.315,3.09,2.76,ivory);
     g.use('glass').box(l+.181,deck+1.448,k*3.811,.041,2.684,2.352,0x1b4e55);
     g.use().box(l+.222,deck+1.448,k*3.811,.087,2.774,.135,ivory)
   }
   for(let j=0;j<13;j++){
     const x=-44+j*7.397;
     g.use('paint',.22).box(x,deck+.464,5.6*k,.65,.113,.658,0xe4e2d7);
     g.use('alloy').rod([x,deck,5.6*k],[x,deck+.469,5.6*k],.048,0xc2c2bf,.046,7);
     if(!berth&&j%3)bcDrink(g,x,deck+.521,5.6*k,j)
   }
 }
 for(const [j,x] of [[0,-79],[1,62]]){
   S.sign(g,j?'FORWARD    /    LOUNGE':'SUN DECK    ·    12',x,deck+4.963,-7.047,8.18,.744,PI,'#244052','#fbf3dc')
 }
 S.mount(g,ship,!berth);
 if(berth){
   ship.position.set(berth.x,0,berth.z);ship.rotation.y=-berth.a;
   ship.scale.setScalar(berth.scale);
   return ship
 }
 const deckPos=(u,h,w)=>{
   const p=H(240+u,h,124+w);
   return [p[0]+ship.position.x-q[0],p[1]+ship.position.y,p[2]+ship.position.z-q[2]]
 };
 S.deckVisitors=add=>{
   for(const [i,u,w,f] of [[8,-63,-13.811,-1.3],[11,9.337,6.103,1.13],[12,10.93,6.218,4.34],[9,-13.23,-13.724,-1.48],[8,35.718,-13.021,-2.29],[13,-32,13.18,1.679],[9,-23.746,10.14,1.667]]){
     add(i,()=>{
       const [x,h,z]=deckPos(u,deck,w);return [x,z,PI/2-f-canadaAxis,h]
     })
   }
   // Guests by the windows and an attendant behind the counter.
   for(const [i,u,w,f] of [[12,60.357,4.722,-1.62],[13,60.91,-5.72,-1.76],[8,53.537,1.821,.794],[11,63.061,2.042,.954],[9,63.758,1.963,1.93]]){
     add(i,()=>{
       const [x,h,z]=deckPos(u,deck+.026,w);return [x,z,PI/2-f-canadaAxis,h]
     })
   }
   for(let k=0;k<5;k++)add(k+1,t=>{
     const reverse=k%2;
     const u=((k*22.86+t*1.13)%123.4-61.7)*(reverse?-1:1);
     const [x,h,z]=deckPos(u,deck,reverse?-10.39:11.16);
     return [x,z,(reverse?-PI/2:PI/2)-canadaAxis,h]
   })
 };
 S.U.deckCentre=uniform(new T.Vector3());
 // Slow final metres alongside. Boarding switches to the berthed state.
 S.animations.push((t,st)=>{
   const move=st.ride?.id==='ship'?0:1-ease(0,38,t);
   ship.position.set(...H(240+move*34,.072*sin(t*.49),124+move*27));
   S.U.deckCentre.value.set(...deckPos(62,deck,0))
 });
 S.actions.ship={
   views:4,
   enter(r){r.s=55;r.lane=-1.794;r.lounge=false;r.cabinX=54.61;r.cabinZ=-1.43},
   press(r,key,st){
     if(key!=='Space')return;
     r.lounge=!r.lounge;
     if(r.lounge){r.deckView=r.view;r.view=0}else r.view=r.deckView??0;
     st.yaw=0;st.pitch=.041;st.zoom=1
   },
   step(r,h,u){
     const x0=r.lounge?r.cabinX:r.s,z0=r.lounge?r.cabinZ:r.lane;
     if(r.lounge){
       // Side seats and service counter are separated by a clear central aisle.
       r.cabinX=clamp(r.cabinX+u.gas*h*2.41,52.741,71.188);
       r.cabinZ=clamp(r.cabinZ+u.right*h*1.76,-3.062,1.069)
     }else{
       r.s=clamp(r.s+h*5.8*u.gas,0,153);
       r.lane=clamp(r.lane+u.right*h*3.7,-1.89,1.794)
     }
     r.walking=r.lounge?(r.cabinX!==x0||r.cabinZ!==z0):(r.s!==x0||r.lane!==z0)
   },
   camera(r){
     if(r.lounge){
       const x=r.cabinX,w=r.cabinZ;
       const eye=deckPos(x,deck+1.631,w);
       if(r.view===1){
         // Keep a constant offset from the sloped glass as the player moves.
         const px=x+.377;
         return bcLook(deckPos(px,deck+1.687,-5.968),deckPos(px-54,deck-6.62,-64),1.229)
       }
       if(r.view===2)return bcLook(eye,deckPos(62.089,deck+1.453,4.02),1.04);
       if(r.view===3)return bcLook(eye,deckPos(x-8,deck+1.293,w-3.538),.98);
       return bcLook(eye,deckPos(x+8.4,deck+1.31,w-1.52),.917)
     }
     const u=r.s-84,z=-12.19+r.lane;
     if(r.view===1)return bcLook(deckPos(u,deck+1.77,z),deckPos(u+6.369,deck+1.18,1.77),1.107);
     if(r.view===2)return bcLook(deckPos(194,94,147),deckPos(-3,19,-45),1.059);
     if(r.view===3)return bcLook(deckPos(89.781,deck+1.232,-11.88),deckPos(144,deck-13,-34),1.019);
     return bcLook(deckPos(u,deck+1.708,z),deckPos(u+.42*(43-u),deck-4.147,-84),1.221)
   }
 }
}
const bcGangway=[.703,.703,.708,.882,3.61,7.06,7.06];
function bcAirTerminal(S,g){
 const pale=0xe0ddd1;
 // Dark buoyant pontoons, edge bumpers, textured nonslip decking and cleats.
 function finger(x,z,X,Z,w){
   const a=atan2(Z-z,X-x),l=Math.hypot(X-x,Z-z),P=bcFrame(x,z,a);
   g.use().box(...P(l/2,.141,0),l,.829,w,0x24393c,a);
   for(let s of [-1,1]){
     g.use().box(...P(l/2,.47,w*.484*s),l,.36,.166,0x172728,a);
     g.use('alloy').box(...P(l/2,.654,w*.484*s),l,.073,.164,0x8e9ea1,a);
     g.use().box(...P(l/2,.703,(w*.47-.125)*s),l,.022,.069,0xdfa52a,a)
   }
   const n=Math.ceil(l/2.39);
   for(let i=0;i<n;i++){
     const p=l*(i+.5)/n;
     g.use('stone').box(...P(p,.593,0),l/n-.015,.193,w-.148,shade(0x97a6a7,.912+hash(i,33)*.15),a);
     if(i%3===0)for(const s of [-1,1]){
       const t=s*(w*.5-.213);
       for(const f of [-.096,.096])g.use('alloy').rod(P(p+f,.703,t),P(p+f,.802,t),.027,0xa2afb1,.024,6);
       g.rod(P(p-.22,.807,t),P(p+.22,.807,t),.037,0xcfd8d9,.036,6)
     }
   }
   for(let j=6;j<l;j+=18){
     if(x===6&&(j===24||j===42||j===60))continue;
     const t=w/2-.28;
     g.rod(P(j,-2.327,t),P(j,3.331,t),.165,0x334245,.166,9);
     g.use().rod(P(j,3.303,t),P(j,3.616,t),.181,pale,.012,9,true);
     g.use('lamp').rod(P(j,2.861,t),P(j,3.036,t),.177,0xffe1a6,.176,9)
   }
 }
 finger(-25,-206,146,-179,6.7);
 for(let x of [6,69,130]){
   const start=-206+(x+25)*.158;
   finger(x,start,x,start-78,4.26);
   for(let j=0;j<3;j++){
     const z=start-19-j*23;
     // The player's mooring faces the departure lane. Keep both floats
     // clear of the service fingers even before the plane starts to lift.
     if(!(x===6&&j===0))finger(x-11,z,x+(x===6?7.16:11),z,1.9)
   }
 }
 const dock=S.routes.coal.route;
 const walkway=dock.points.slice(0,7).map(([x,z],i)=>[x,bcGangway[i],z]);
 bcRibbon(g.use('stone',.53),walkway,4.17,0xb4bdba,.373);
 for(let j=2;j<walkway.length-1;j++){
   const a=walkway[j],b=walkway[j+1],angle=atan2(b[2]-a[2],b[0]-a[0]);
   for(const side of [-1,1]){
     const shift=([x,y,z])=>[x-1.96*side*sin(angle),y,z+1.96*side*cos(angle)];
     bcFence(g,shift(a),shift(b),1.06,1.97,0xe3e4dd)
   }
 }
 const route=dock.points.slice(5).map(([x,z])=>[x,7.06,z]);
 route[0]=[51.23,7.06,-176.51];
 const edge=S.routes.canada.route;
 route.push(...edge.points.slice(1,8).map(([x,z])=>[x,7.06,z]));
 route.push([284,7.06,81],[294,8.313,75.7]);
 bcRibbon(g.use('stone',1),route,10.6,0xb6b8b2,7.661);
 for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],ang=atan2(b[2]-a[2],b[0]-a[0]);
   const rail=([x,y,z])=>[x+4.6*sin(ang),y,z-4.6*cos(ang)];
   bcFence(g,rail(a),rail(b),1.18,2.9,0xc6d1d2,4)
 }
 const X=-5.39;
 g.use().box(X,1.596,-201,7.615,2.19,4.01,0x28485b,.157);
 g.box(X,2.795,-201,8,.293,4.48,0xffe6ad,.157);
 S.sign(g,'VANCOUVER   /   YHC',X+.51,2.138,-203.19,6.25,.724,PI+.157,'#162c43','#fff7df',.54);
 S.sign(g,'FLIGHT  CENTRE',X+.51,1.254,-203.23,4.234,.47,PI+.157,'#162c43','#e9b742',.54);
 for(let j=0;j<5;j++){
   const p=bcFrame(-8,-205,.179),x=j*1.56;
   g.box(...p(x,1.277,0),1.135,.907,.94,j%2?0x374b5e:0xe1a952,.179);
   g.box(...p(x,1.77,0),1.163,.082,.965,0xeee0ba,.179)
 }
 // Other berths, small sailing boats in the western marinas, and a tug.
 const template=bcFloatplane(S,false);
 template.root.removeFromParent();
 const planes=[[-5,-239,.113],[56,-215,PI-.051],[82,-242,.118],[56,-261,PI-.21],[142,-218,.291],[118,-251,.19]];
 for(let i=0;i<planes.length;i++){
   const [x,z,a]=planes[i],plane=template.root.clone();S.decor.add(plane);
   plane.scale.setScalar(i%3===0?.817:1);
   S.animations.push(t=>{plane.position.set(x,.061*sin(t*1.63+i),z);plane.rotation.set(.02*cos(2*t+i),-a,.026*sin(1.6*t-i),'YXZ')})
 }
 // Traffic taking off on the outer water lane.
 const flight=template.root.clone();S.decor.add(flight);
 S.animations.push(t=>{
   const u=(t+5)%73;
   flight.position.set(592-u*31.3,max(.072,3.58*(u-11)),-612-2.14*u);
   flight.rotation.set(ease(7,12,u)*.114,-atan2(-31.3,2.14),0,'YXZ');
   flight.children[0].children[1].rotation.z=t*72
 });
 for(let k=0;k<5;k++)for(let i=0;i<9;i++){
   const x=-347-k*84-i*2.88,z=-189-i*18-47*k;
   bcYacht(g,x,0,z,1.47,10+hash(i,k)*11,i+k)
 }
 g.use().box(-531,.39,-299,3.828,1,287,0x939086,.123);
 bcVessels(S,g)
}
async function buildWaterfront(S){
 const g=S.batch(),{animations,decor,U,routes}=S;
 const dock=routes.coal.route,deck=routes.canada.route;
 bcConvention(S,g);bcFiveSails(S,g);bcCanadianTrail(S,g);bcAirTerminal(S,g);bcWestSeawall(S,g);
 S.mount(g);bcLiner(S);bcShipping(S);
 bcFlying(S,bcFloatplane(S),[17.3,-232,.045]);
 harbourSeal(decor,U,animations,0,28,-245,0);
 quaysideGull(decor,U,animations,[4.27,.712,-217],-.33,1);
 quaysideGull(decor,U,animations,[65,10,-220],1.77,2,true);
 S.ground=(x,z)=>{
   const a=dock.project(x,z),b=deck.project(x,z);
   if(b.d<a.d)return 7.067+1.257*clamp((b.s-deck.distance[8])/11.36)-.232*ease(512,521,b.s);
   let i=1;
   while(i<bcGangway.length&&dock.distance[i]<a.s)i++;
   return i>=bcGangway.length?7.067:mix(bcGangway[i-1],bcGangway[i],(a.s-dock.distance[i-1])/(dock.distance[i]-dock.distance[i-1]))+.007
 };
 S.onFoot=(x,z,id)=>{
   const a=dock.project(x,z),b=deck.project(x,z);
   return abs(a.d-b.d)<.64?(id==='canada'?'ship':'flight'):b.d<a.d?'ship':'flight'
 };
 S.allows=(x,z)=>{
   const a=dock.project(x,z),b=deck.project(x,z);
   return a.d<(a.s<79?1.794:3.84)||b.d<3.76
 };
 S.gaze=(m,x,h,z,id)=>{
   if(id==='coal'){
     const q=dock.at(m+9);
     let a=atan2(q[0]-x,z-q[1])-.28;
     if(m<25)a=bcAngle(1.11,a,ease(3,25,m));
     if(m>113&&m<355)a=bcAngle(a,atan2(506-x,z-18),.62*ease(113,219,m)*(1-ease(291,355,m)));
     if(m>dock.length-42)a=bcAngle(a,atan2(460-x,z-36),ease(dock.length-42,dock.length-4,m));
     return [a,.027+.037*ease(50,117,m),m<12?1.016:1]
   }
   const q=deck.at(m+12),edge=deck.distance[8];
   let a=atan2(q[0]-x,z-q[1]);
   if(m<edge+314)a=bcAngle(a,1.22,.38);
   if(m<edge-4)a=bcAngle(a,atan2(460-x,z-36),1-ease(114,edge-4,m));
   if(m>deck.length-106)a=bcAngle(a,atan2(636-x,z-60),ease(deck.length-106,deck.length-36,m));
   if(m>edge+12&&m<edge+325)a=bcAngle(a,1.02,.41*ease(edge+12,edge+34,m)*(1-ease(edge+273,edge+325,m)));
   return [a,m<edge?.056+.081*ease(99,edge,m):.137-.128*ease(edge+196,edge+332,m)+.22*ease(deck.length-89,deck.length-16,m),mix(1.44,.982,ease(52,edge,m))]
 };
 S.people=(add,still,speed)=>{
   S.deckVisitors(add);
   for(let i=0;i<12;i++){
     const [x,z]=deck.at(209.4+i*42.967,-3.487);
     still(8+i%6,x,z,i%2?2.345:-2.516)
   }
   still(8,7.1,-215,-.963);still(10,4.81,-205,1.11);still(12,19,-195,.241);
   bcPromenade(S,dock,18,83,dock.length-7,1.36)(add,still,speed);
   bcPromenade(S,deck,31,7,deck.length-8,1.79)(add,still,speed)
 }
}

// The west promenade has a glazed canopy, green benches, hanging baskets
// and low provincial markers. Leave an unobstructed centre lane throughout.
function bcCanadianTrail(S,g){
 const a=canadaAxis,P=bcFrame(294,74,a);
 const box=(u,y,z,w,h,d,c,m='paint',f=0)=>g.use(m,f).box(...P(u,y,z),w,h,d,c,a);
 const bone=0xe2e5dd,metal=0xb6c4c5,teal=0x277679;
 const basket=(u,y,z,scale=1)=>{
   const c=pick([0xec4684,0xe1454b,0xd43262]);
   const pt=(x,h,w)=>P(u+scale*x,y+scale*h,z+scale*w);
   g.use().rod(pt(0,-.324,0),pt(0,0,0),.19*scale,0x174841,.387*scale,9,true);
   for(let i=0;i<13;i++){
     const theta=2.4*i,x=.319*cos(theta),w=.319*sin(theta),b=R(.026,.253);
     const [X,Y,Z]=pt(x,b,w);
     g.use('leaf').ell(X,Y,Z,.211*scale,.152*scale,.21*scale,pick([0x607026,0x3e5628,0x879431]),6,4);
     g.use().ell(...pt(x*1.31,b+.098,w*1.31),.081*scale,.074*scale,.086*scale,i%5?c:0xffecba,6,4)
   }
 };
 for(let u=6;u<305;u+=3.827){
   box(u,8.33,3.92,.219,.012,10.435,0x858688,'stone');
   box(u+.239,8.333,3.92,.042,.011,10.433,0xe1dbc8,'stone');
   const ledge=u<120?5.95:9.97;
   const roof=u<120?15.1:14.19;
   box(u,11.03,ledge,.376,6.017,.434,bone,'alloy');
   box(u,8.687,ledge,.583,.79,.58,0x929f97,'stone');
   for(let s of [-1,1])g.use('alloy').rod(P(u,12.123,ledge),P(u+1.356*s,roof-1.22,ledge-.03),.07,metal,.11,6);
   box(u+1.944,11.128,ledge+.206,3.623,5.53,.242,0x225567,'glass',.11);
   box(u+1.921,12.194,ledge-.004,3.61,.113,.164,0xded8be);
   box(u+1.919,9.873,ledge-.018,.143,3.079,.164,bone);
   box(u+1.911,13.219,ledge-.554,3.73,.104,.137,0xffdb91,'lamp',.221);
   if(u<279){
     // Each quadrant is a section of the barrel vault, with radial ribs.
     const l=u<120?1.864:2.657;
     const arch=(x,t)=>P(x,12.042+1.896*cos(t*1.475),ledge-.11-l*sin(t*1.475));
     for(let j=0;j<6;j++){
       const A=j/6,B=(j+1)/6;
       g.use('glass').quad(arch(u,A),arch(u+3.827,A),arch(u+3.827,B),arch(u,B),j%3===0?0x398e91:teal);
       g.use('alloy').rod(arch(u,A),arch(u,B),.087,bone,.081,6);
       if(j===5)g.rod(arch(u,B),arch(u+3.827,B),.091,bone,.081,6)
     }
   }
 }
 // Square buttresses framing the separate white sail bays.
 for(let j=0;j<6;j++){
   const u=117.4+j*37.23;
   box(u,15.131,8.779,1.773,13.562,2.313,0xd8ded8,'stone',.418);
   box(u,18.59,8.263,2.292,.323,1.794,metal,'alloy');
   for(const k of [-1,1]){
     box(u+k*.55,21.167,7.34,.071,8.46,.087,metal,'alloy');
     S.halo(...P(u+k*.515,20.196,7.297),3.1,0x92cdee)
   }
   if(j<5){
     box(u+18.652,15.734,9.741,35.36,.687,.634,bone);
     for(let k=0;k<4;k++){
       const t=u+6.8+k*7.247;
       box(t,16.341,9.082,4.98,.69,1.758,0xaaa599,'stone');
       S.crown(...P(t,17.009,8.746),5.16,1.868,pick([0x557636,0x6b902e,0x447249]))
     }
   }
 }
 for(let j=0;j<19;j++){
   const u=11+15.3*j;
   if(j%2===1){
     for(let s of [-1,1])g.use('alloy').rod(P(u,13.057,-3.55),P(u+s*.596,13.611,-3.55),.038,bone,.043,6);
     basket(u,12.813,-3.58,.965);
     for(const s of [-1,1])g.use().rod(P(u,13.695,-3.55),P(u+s*.281,12.811,-3.55),.015,0x354642,.015,4)
   }
   S.halo(...P(u,14.543,-3.55),3.6,0xffde90);
   if(j%2===0){
     box(u+7.65,8.492,-2.381,1.842,.631,1.241,0xbcb5aa,'stone');
     box(u+7.65,8.822,-2.381,1.606,.061,1.134,0x563e27);
     basket(u+7.65,9.013,-2.38,1.41);
     bcBench(S,g,...P(u+4.24,8.15,-2.041),a+PI);
     box(u+4.24,8.528,-2.419,2.181,.143,.058,0x285d52)
   }
 }
 for(const [u,txt] of [[18,'THE CANADIAN TRAIL'],[167,'CANADA PLACE'],[267,'PORT OF VANCOUVER']]){
   box(u,10.189,4.392,2.817,2.964,.322,0x16384a);
   S.sign(g,txt,...P(u,11.215,4.192),2.636,.393,a+PI,'#16384a','#f4f7e9');
   const xy=S.signs.paint('inlet',517,321,(c,w,h)=>{
     c.fillStyle='#497986';c.fillRect(0,0,w,h);
     c.fillStyle='#b1bba0';
     c.beginPath();for(let j=0;j<44;j++)c.lineTo(j*12.2,97+9*sin(j*2.45)+28*cos(j));c.lineTo(w,0);c.lineTo(0,0);c.closePath();c.fill();
     c.fillRect(0,220,w,105);c.fillRect(215,168,146,61);c.fillRect(143,186,37,68);
     for(let j=0;j<29;j++){c.fillStyle='#e4dfbe';c.fillRect(j*18,220,1,87)}
     c.fillStyle='#e9652d';c.beginPath();c.arc(247,179,9,0,TAU);c.fill();
     c.fillStyle='#fff6df';c.font='bold 17px sans-serif';c.fillText('BURRARD INLET',131,134);c.fillStyle='#1c4754';c.fillText('VANCOUVER',301,261)
   });
   g.use('print',.254).tile(P(u+1.221,9.19,4.189),P(u-1.221,9.19,4.189),P(u-1.221,10.83,4.189),P(u+1.221,10.83,4.189),0xffffff,xy)
 }
 for(let i=0;i<11;i++){
   const u=335+i*4.661;
   box(u,13.211,69.14,4.612,8.822,.267,0x365d6f,'cabin',i*.131);
   box(u,13.719,69.446,.286,10.831,.461,bone);
   box(u+2.327,11.822,69.56,4.67,.158,.34,bone);
   S.halo(...P(u,17.54,69.593),2.33)
 }
 for(let j=0;j<3;j++){
   const u=392+j*17.1;
   box(u,8.389,66.092,9.377,.681,2.642,0xc8baa2,'stone');
   for(let i=0;i<6;i++)basket(u+i*1.39-3.37,8.984,66.18,1.384);
   bcBench(S,g,...P(u-1.54,8.154,68.12),a+PI);
   bcBench(S,g,...P(u+1.54,8.154,68.12),a+PI)
 }
 for(const u of [327,342,357]){
   const q=u===327?'NORTH SHORE':u===342?'LOOKOUT':'CRUISE TERMINAL';
   S.sign(g,q,...P(u,15.393,30.66),9.6,1.262,a+PI,'#153849','#f7f3da')
 }
 for(let j=0;j<5;j++){
   const u=382+21*j;
   const w=-4.98+(u-311)*.362;
   g.use('alloy').rod(P(u,8.08,w+1.72),P(u,12.831,w+1.72),.092,metal,.061,8);
   g.use('lamp').ell(...P(u,12.866,w+1.72),.25,.21,.25,0xffe095,12,6);
   S.halo(...P(u,12.879,w+1.72),3.814);
   bcBench(S,g,...P(u+4,8.132,w+3.34),a+.363);
   if(j%2===1)bcPortScope(S,g,P(u+8,8.078,w+4.22),a+.579)
 }
 // Cruise-facing east doors and glass lets the ship occupy the whole
 // view at the end of the promenade, without a blank service wall.
 for(let i=0;i<10;i++){
   const u=385.744,w=32.47+i*3.84;
   box(u,13.08,w,.182,8.764,3.69,0x456170,'cabin',i*.342);
   box(u+.127,13.012,w-1.872,.271,9.476,.171,bone);
   box(u+.135,12.188,w,.482,.325,4.01,bone)
 }
 S.sign(g,'CANADA   PLACE',...P(386.17,16.181,50),25,2.569,a-PI/2,'#1f4757','#f4f2df');
 g.use()
}
function bcPortScope(S,g,[x,y,z],a){
 const P=bcFrame(x,z,a);
 g.use('alloy').rod(P(0,y,0),P(0,y+.113,0),.39,0x263a43,.286,11,true);
 g.rod(P(0,y+.092,0),P(0,y+1.331,0),.076,0x53676a,.065,9,true);
 g.use().ell(...P(0,y+1.397,0),.207,.172,.253,0x326479,15,7);
 for(const k of [-1,1]){
   g.use('alloy').rod(P(k*.094,y+1.421,-.282),P(k*.094,y+1.409,.232),.086,0xcad0cb,.05,9,true);
   g.use('glass').rod(P(k*.094,y+1.432,-.291),P(k*.094,y+1.431,-.277),.071,0x112034,.076,11,true);
   g.use().rod(P(k*.051,y+1.41,.233),P(k*.051,y+1.41,.262),.041,0x102020,.043,7,true)
 }
}


// Street furniture on the flight-centre ramp and the Convention Centre walk.
function bcWestSeawall(S,g){
 const {coal,canada}=S.routes;
 const gear=0xb2b9b7,light=0xffd387,oak=0x986837;
 for(const [route,from,to] of [[coal.route,86,325],[canada.route,5,103]]){
   for(let m=from;m<to;m+=14.7){
     const [x,z]=route.at(m),[X,Z]=route.at(m+1),a=atan2(X-x,z-Z),R=bcFrame(x,z,a);
     const P=(d,h,f)=>R(d,7.06+h,-f);
     const lamp=-3.532;
     const box=(u,h,v,w,t,d,c,k='paint',f=0)=>g.use(k,f).box(...P(u,h,v),w,t,d,c,a);
     box(lamp,.321,0,.556,.665,.492,0x566062,'alloy');
     for(const side of [-1,1]){
       box(lamp+side*.115,2.622,0,.084,5.439,.151,gear,'alloy');
       box(lamp+side*.063,3.387,0,.051,2.991,.075,light,'lamp',.142)
     }
     box(lamp,5.313,0,.447,.182,.381,0x42464d);
     S.halo(...P(lamp,3.941,0),4.623,light);
     if(m%3.4>1){
       bcBench(S,g,...P(-3.456,.017,3.306),a+PI*.5);
       box(-3.561,.266,5.86,.928,.58,1.988,0xa29890,'stone',.93);
       for(let j=0;j<5;j++){
         const [x,y,z]=P(-3.51,.697,5.17+j*.355);
         S.crown(x,y,z,.876,.877,j%2?0x527438:0x738238)
       }
     }
     if(route!==coal.route||m<183)continue;
     box(4.22,3.137,0,.201,6.327,.181,gear,'alloy');
     g.use('alloy').rod(P(4.14,2.591,0),P(5.13,6.41,0),.083,gear,.085,7);
     box(4.822,6.543,0,2.839,.166,15.08,0xab9d8c,'alloy');
     for(let j=0;j<11;j++)box(3.66+j*.234,6.376,0,.115,.156,15.131,oak,'cedar');
     for(let j=-2;j<=2;j++){
       box(3.696,6.19,j*2.896,.166,.093,2.631,0xffd691,'lamp',.147);
       S.halo(...P(3.726,6.101,j*2.91),4.26,0xf9ae5d)
     }
     box(4.211,.557,1.27,.761,1.187,.789,0x576467,'alloy');
     box(4.211,1.239,1.27,.806,.167,.816,0x344447);
     S.sign(g,'SEAWALL  /  EAST',...P(4.151,2.901,0),1.612,.317,a+1.571,'#275757','#e8ede0')
   }
 }
 for(let k=0;k<21;k++){
   const x=-127+14.99*k,z=-34+.36*x;
   if(x>31&&z< -5)continue;
   const y=S.base(x,z);
   if(y>.32)S.tree(x,max(y,7.26),z,R(5.98,10.29))
 }
 // Corrosion-resistant dock fittings and rescue rings.
 for(const x of [6,69,130]){
   const offset=-206+(x+25)*.158;
   for(let j=0;j<3;j++){
     const z=offset-7.63-j*19.61,k=j%2?1:-1;
     if(x===6&&j===1)continue;
     const X=x+1.724*k;
     g.use('alloy').box(X,1.225,z,.201,1.064,.536,gear);
     g.use().box(X,1.714,z,.325,.209,.567,0xf5f1e8);
     const p=t=>[X-k*.172,1.357+.316*sin(t),z+.316*cos(t)];
     for(let i=0;i<24;i++)g.use('paint',.48).rod(p(i*PI/12),p((i+1)*PI/12),.071,i%6<2?0xf6f4ee:0xfd5428,.071,7);
     g.use('lamp').box(X,1.835,z,.308,.066,.551,0xffdf9a);
     S.halo(X,1.962,z,1.479)
   }
 }

}

