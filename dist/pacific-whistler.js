
// Whistler Village. Coordinates in this file are metres in UTM 10N, relative
// to the Mountain Square survey. The cable fits use mapped pylons and an
// illustrative sag. They are not lift engineering or ski navigation data.
async function bcWhistler(S){
 const ski=bcTrack(villageRuns.ski,28),bike=bcTrack(villageRuns.bikepark,12);
 const lifts=[bcWalkLine([...bcRopeways[0].slice(0,-1),...bcRopeways[1]]),bcWalkLine(bcRopeways[2])];
 const raw=S.base;
 S.earth=(x,z)=>{
   let y=raw(x,z);
   if(z<39||z>1662||x>229||x< -538)return y;
   const a=ski.project(x,z),b=bike.project(x,z);
   if(a)y=mix(y,a.y,(1-ease(9,25,a.d))*.92);
   if(b)y=mix(y,b.y,(1-ease(2.61,9,b.d))*.89);
   return y
 };
 // A common mask keeps tree shade, the groomed run and the bike trail
 // registered from a rider's eye level all the way up to the summit.
 const canvas=document.createElement('canvas');
 canvas.width=1536;canvas.height=3072;
 const c=canvas.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,1536,3072);
 c.scale(1.5,1.5);c.translate(608,124);c.globalCompositeOperation='lighter';
 c.lineJoin=c.lineCap='round';
 function trace(line,style,width){
   c.beginPath();for(const [x,y,z] of line.points)c.lineTo(x,z);
   c.strokeStyle=style;c.lineWidth=width;c.stroke()
 }
 for(let k=0;k<6;k++){
   trace(ski,'rgb(42,0,0)',24.8+k*2.92);trace(bike,'rgb(0,42,0)',4.52+k*.32)
 }
 // Broken shadows stretch away from each conifer. These additional
 // marks use a private seed so tree locations stay fixed between builds.
 const rng=habitatRandom(29166),shadowSeed=habitatRandom(6676);
 function plant(x,z,h,edge=false){
   if((abs(x+24)<154&&z<139&&z> -158)||h<2)return;
   if(z>0&&z<1800){
     if((ski.project(x,z)?.d??88)<18+h*.09||(bike.project(x,z)?.d??88)<4.97+h*.113)return
   }
   if(x> -95&&lifts[0].project(x,z).d<12.4)return;
   const y=S.earth(x,z);
   if(y>1930||y>1710&&rng()<(y-1710)/238)return;
   const H=h*(1-.43*ease(1580,1920,y));
   S.fir(x,y-H*.039,z,H,undefined,edge);
   if(x> -581&&x<394&&z<1870&&z> -95){
     const r=H*.36;
     const gx=c.createRadialGradient(x,z,0,x,z,r);
     gx.addColorStop(0,'rgb(0,0,97)');gx.addColorStop(1,'rgb(0,0,0)');
     c.fillStyle=gx;c.fillRect(x-r,z-r,r*2,r*2);
     if(Math.min(ski.project(x,z)?.d??100,bike.project(x,z)?.d??100)<23){
       c.fillStyle='rgb(0,0,19)';
       for(let j=0;j<=6;j++){
         const d=(j+2.74)/9.16;
         c.beginPath();c.ellipse(x-H*.608*d,z-H*.422*d,
           H*(.035+.147*(1.-d))*shadowSeed(.84,1.37),H*.151,-.98+shadowSeed(-.212,.226),0,2*PI);
         c.fill()
       }
     }
   }
 }
 for(const [track,gap] of [[ski,19.33],[bike,6.501]]){
   for(const side of [-1,1])for(let m=17;m<track.length;m+=rng(3.4,7.9)){
     const [x,,z]=track.at(m,side*(gap+rng(-.87,7.4)));
     plant(x,z,rng(6.3,19),!S.compact&&m%83<4)
   }
 }
 for(let k=0;k<(S.compact?4080:8270);k++){
   const x=rng(-810,508),z=rng(-68,2058);
   if(x>68&&z<205||rng()<.172+.222*sin(x*.044)*sin(.041*z))continue;
   plant(x,z,rng(6,21))
 }
 for(let k=0;k<(S.compact?3350:7321);k++){
   const rope=lifts[k%2];
   const [x,z]=rope.at(rng(0,rope.length),rng(-283,259));
   if(z<1284)continue;
   plant(x,z,rng(10,23))
 }
 for(let k=0;k<1553;k++){
   const x=rng(-432,448),z=rng(-346,171);
   if(abs(x+57)>142&&rng()>.4)plant(x,z,rng(7,20))
 }
 const mask=S.keep(new T.CanvasTexture(canvas));mask.anisotropy=6;S.slopeMask=mask;
 S.grit=bcTrailGrit(S);
 bcVillageSquare(S);
 for(let j=0;j<2;j++)bcRopeway(S,lifts[j],j===1);
 await bcDownhill(S,ski,false);
 await bcDownhill(S,bike,true)
}

function bcVillageSquare(S){
 const g=S.batch(),winter=S.batch(),r=habitatRandom(589),road=S.walk,ground=S.base;
 const lumber=0x553629,offwhite=0xe9d4b6,lamp=0xffc679,roof=0x30383a;
 const light=(p,w=.047)=>g.use('lamp',.429).ell(...p,w,w*1.24,w,0xffc571,6,4);
 // Raised cap of pavers. Follow the unaltered village survey, including
 // the low steps on the descent into Mountain Square.
 const paved=(x,z)=>ground(x,z)+.172;
 S.ground=paved;
 S.gaze=(s,x,y,z)=>{
   const [u,w]=road.at(s+13);
   const a=bcAngle(atan2(u-x,z-w),atan2(-37.43-x,z-91.23),ease(159,212,s));
   return [a,.106+.082*ease(142,187,s)+.144*ease(217,236,s),1.12-.165*ease(211,236,s)]
 };
 S.allows=(x,z)=>road.project(x,z).d<4.49&&!(z>78.45&&abs(x+37)<12);
 const shopFronts=Array.from({length:4},(_,style)=>S.signs.paint('snowfront'+style,592,386,(c,w,h)=>{
   const warm=['#ffe5ab','#efd19b','#fac989','#e8c380'][style],dark=['#353337','#2c3438','#332522','#32202a'][style];
   const bg=c.createLinearGradient(0,0,0,h);
   bg.addColorStop(0,'#564a3e');bg.addColorStop(.18,'#958068');bg.addColorStop(.73,'#b78e5b');bg.addColorStop(1,'#47392e');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   for(let i=0;i<4;i++){
     const x=74+i*148;
     c.fillStyle=dark;c.fillRect(x-1,0,3,54);
     c.fillStyle=warm;c.beginPath();c.ellipse(x,53,17,10,0,0,TAU);c.fill();
     const glow=c.createRadialGradient(x,54,4,x,54,71);glow.addColorStop(0,'#ffde93dd');glow.addColorStop(1,'#ffedaa00');
     c.fillStyle=glow;c.fillRect(x-75,0,150,139)
   }
   const palette=['#2d4a53','#394e65','#513932','#881f1f','#cd6731','#dad1bb','#6e5446','#345766','#673644'];
   if(style===0||style===2){
     for(let j=0;j<4;j++){
       const y=145+j*59;c.fillStyle=dark;c.fillRect(0,y,w,11);
       for(let x=5;x<w;x+=39){
         c.fillStyle=palette[Math.floor(r(0,9))];c.fillRect(x,y-31,34,31);c.fillStyle=warm;c.fillRect(x+9,y-22,16,6)
       }
     }
   }else{
     for(let x=-4;x<w;x+=39){
       const y=r(53,116);
       c.fillStyle=palette[Math.floor(r(0,9))];c.save();c.translate(x,y);c.rotate(-.119);
       c.fillRect(7,16,24,h);c.beginPath();c.arc(19,16,12,0,TAU);c.fill();
       c.fillStyle='#f3d6b1';c.fillRect(8,49,22,9);c.fillStyle='#2b3b48';c.fillRect(7,68,24,13);c.fillRect(6,161,26,64);c.restore()
     }
   }
   c.fillStyle=dark;c.fillRect(0,h-41,w,41);
   const ref=c.createLinearGradient(0,0,208,386);
   ref.addColorStop(0,'#edf9ff89');ref.addColorStop(.39,'#56839c61');ref.addColorStop(.4,'#1634416b');ref.addColorStop(1,'#13515a3d');
   c.fillStyle=ref;c.fillRect(0,0,w,h)
 }));
 function windowBox(P,h,C,w,style){
   const o=(u,t)=>P(C+u*w*.419,h+t,.508);
   g.use('print',.67).tile(o(-1,.398),o(1,.398),o(1,2.302),o(-1,2.302),0xddd9cd,shopFronts[style]);
   g.use()
 }
 const width=m=>5.22+3.37*ease(123,182,m)+2.55*(1-ease(0,28,m));
 for(let m=-2;m<road.length+2;m+=.72){
   const a=clamp(m,0,road.length),b=min(road.length,m+.72);
   if(a>=b)continue;
   const slab=(s,t,h=0)=>{
     const [x,z]=road.at(s,width(s)*t);
     return [x,paved(x,z)+h,z]
   };
   for(let j=0;j<8;j++){
     const f=j*.25-1;
     g.use('stone',2.4).quad(slab(a,f),slab(b,f),slab(b,f+.25),slab(a,f+.25),j===0||j===7?0x847876:0x9a8a80)
   }
   for(const k of [-1,1]){
     winter.use('snow').quad(slab(a,k*.779,.015),slab(b,k*.779,.015),slab(b,k*1.039,.149),slab(a,k*1.039,.149),0xb4bdc3,0xf4f6f2);
     if(r()<.5)winter.ell(...slab(a,k*.981,.052),r(.41,1.178),r(.1,.398),r(.49,1.02),0xe8f0f3,9,5)
   }
 }
 function lodge(x,z,a,w,levels,tone,name){
   const y=ground(x,z),P=bcFrame(x,z,a);
   const box=(u,h,v,X,H,Z,C,m='paint',f=0)=>g.use(m,f).box(...P(u,y+h,v),X,H,Z,C,a);
   const beam=(u,h,v,X,H,Z,k=.096,color=lumber)=>g.use('cedar').rod(P(u,y+h,v),P(X,y+H,Z),k,color,k,4);
   const e=3.87+levels*3.29,depth=14.13,span=w*.5,cc=pick([0x3a5247,0x7e4636,0x233e42,0x47605b]);
   box(0,e*.5-.85,-depth*.5,w,e+1.7,depth,tone,'stone');
   box(0,1.42,-depth*.5+.17,w+.2,4.05,depth+.252,0x897762,'stone',1.85);
   box(0,3.65,.083,w+.38,.23,.39,lumber,'cedar');
   const bays=Math.round(w/4.21),dx=w/bays;
   for(let j=0;j<bays;j++){
     const C=-span+dx*(j+.5);
     box(C,1.464,.348,dx-.6,2.675,.148,0x253439,'cedar');
     box(C,1.551,.453,dx-.84,2.32,.09,0x3a524d,'cabin',r());
     windowBox(P,y,C,dx,(j+levels)%4);
     box(C,2.433,.528,dx-.77,.115,.143,cc);
     box(C,1.371,.515,.114,2.5,.114,lumber,'cedar');
     box(C,2.565,1.072,dx-.22,.135,1.241,cc);
     for(const k of [-1,1]){
       const u=C+.5*k*dx;
       box(u,1.53,.339,.296,3.658,.59,lumber,'cedar');
       box(u,.435,.452,.496,1.31,.66,0x8e8072,'stone',3.12);
       beam(u,2.05,.321,u,2.59,1.624,.051);
       light(P(u,y+2.26,.772),.098)
     }
     for(let k=0;k<levels;k++){
       const t=4.12+3.29*k,rail=(k+j)%3!==1;
       box(C,t+1.109,.036,dx*.74,1.971,.26,cc,'cedar');
       box(C,t+1.116,.193,dx*.661,1.764,.096,0x405062,'cabin',r());
       box(C,t+1.116,.259,.113,1.77,.101,lumber,'cedar');
       box(C,t+1.691,.267,dx*.681,.094,.11,lumber,'cedar');
       box(C,t+2.185,.233,dx*.806,.164,.78,0x423631,'cedar');
       if(rail){
         box(C,t,.437,dx*.933,.18,1.29,0x523a2c,'cedar');
         box(C,t+.968,1.027,dx*.943,.146,.143,lumber,'cedar');
         for(let n=-6;n<=6;n++)box(C+dx*.071*n,t+.53,1.03,.057,.855,.063,0x473326);
         winter.use('snow').box(...P(C,y+t+1.073,1.032),dx*.94,.09,.161,0xf0f6fb,a)
       }
     }
   }
   for(const s of [-1,1]){
     // Lodges turn a corner onto the square. Give those end walls real
     // bays, ground-level displays and the same timber trim as the front.
     const u=(span+.17)*s;
     for(let i=0;i<3;i++){
       const v=-2.48-i*4.505;
       box(u,1.48,v,.209,2.67,3.772,0x57392a,'cedar');
       box(u+s*.134,1.54,v,.14,2.35,3.489,0x38565f,'cabin',r());
       box(u+s*.223,1.51,v,.067,2.33,.12,cc);
       box(u+s*.322,2.955,v,1.339,.182,4.374,cc);
       for(let k=0;k<levels;k++){
         const h=4.152+3.29*k;
         box(u-s*.16,h+1.211,v,.21,1.911,2.174,cc,'cedar');
         box(u,h+1.211,v,.158,1.694,1.97,0x365467,'cabin',r());
         box(u+s*.09,h+1.211,v,.074,1.713,.111,cc,'cedar');
         box(u+s*.084,h+1.69,v,.071,.095,1.974,cc);
         box(u,h+.231,v,.597,.157,2.49,0x584538,'cedar')
       }
     }
     for(let j=0;j<4;j++)box(s*(span+.08),e*.5,-.226-j*4.422,.262,e+.117,.342,lumber,'cedar')
   }
   const A=(u,h,v)=>P(u,y+h,v),peak=3.22+span*.047;
   for(const s of [-1,1]){
     const f=(i,v,off)=>A(s*i*(span+1.06),e+(1-i)*peak+off,v);
     g.use('cedar').quad(f(0,.21,0),f(1,.21,0),A(s*span,e-.14,.21),A(0,e-.14,.21),tone);
     for(const k of [-14.72,1.271])beam(0,e+peak,k,s*(span+1.06),e,k,.199);
     for(const u of [.22,.47,.68,.873]){
       const i=s*u*span;
       beam(i,e-.012,.28,i,e+peak*(1-u),.28,.103)
     }
     for(const [mesh,key,h,c] of [[g,'alloy',.089,roof],[winter,'snow',.275,0xeaf1f7]]){
       mesh.use(key).quad(f(0,-14.88,h),f(1,-14.88,h),f(1,1.41,h),f(0,1.41,h),c);
       mesh.quad(f(0,1.416,h-.22),f(1,1.416,h-.22),f(1,1.416,h),f(0,1.416,h),c);
       mesh.quad(f(1,-14.88,h-.22),f(1,1.416,h-.22),f(1,1.416,h),f(1,-14.88,h),c)
     }
     for(let i=.016;i<1;i+=.466/span)light(f(i,1.47,-.07),.07);
     box(s*span*.915,e*.5,.096,.308,e,.557,0x77553c,'cedar')
   }
   box(.36*span,e+1.87,-4.26,1.32,5.59,1.18,0x786e65,'stone',1.72);
   box(.36*span,e+4.762,-4.26,1.55,.221,1.396,0x36454a);
   for(let i=-span;i<span;i+=.451)light(A(i,2.462,1.698));
   box(0,3.13,.694,min(8.91,w*.801),.919,.273,0x3d3023,'cedar');
   S.sign(g,name,...A(0,3.13,.848),min(8.7,w*.74),.77,a,'#273939','#ffe8ba',1.37)
 }
 for(const a of [
   [-60,-105,1.538,20,3,offwhite,'VILLAGE CENTRE'],[-60,-84,1.497,19,4,0xb69572,'MOUNTAIN LODGE'],
   [-62,-65,1.169,15.8,2,0x995745,'BAKERY  &  CAFE'],[-53,-49,.785,17,3,0xd4b68c,'VILLAGE SPORTS'],
   [-41,-32,1.413,16,3,0xebd4af,'SUSHI VILLAGE'],[-40,-10,1.638,24,4,0x986049,'GUEST SERVICES'],
   [-38,11,1.442,16,3,0xcebb97,'CARLETON LODGE'],[-22,24,2.177,19,2,0xa3613b,'LONGHORN SALOON'],
   [3,33,2.45,22,4,0xdfc9a7,'MOUNTAIN SQUARE'],[28,44,2.83,19,3,0x776758,'PAN PACIFIC'],
   [-90,-106,-1.443,23,2,0xc1936c,'ALPINE OUTFITTERS'],[-90,-83,-1.657,20,3,0xb4493d,'VILLAGE STROLL'],
   [-84,-59,-2.021,23,4,0xe8d7bc,'SKI  &  BOARD'],[-68,-30,-1.66,26,2,0xd89f7c,'BISTRO'],
   [-62,-3,-1.59,22,2,0x865746,'SPORTS RENTALS'],[-61,22,-1.743,22,3,0xca9877,'SKI SCHOOL'],
   [-55,49,-2.34,19,3,0xb6714b,'SUMMIT SHOP'],[-64,72,-1.29,21,2,0xe5d6bf,'LIFT COFFEE CO.']
 ])lodge(...a);
 // Warm strings above the path, ski racks, trail wayfinders and hotel trees.
 function spruce(x,z,H){
   const y=ground(x,z);
   S.fir(x,y,z,H,0x2a4636,true);
   winter.use('snow').ell(x,y+.016,z,.241*H,.051*H,.214*H,0xe6f4fa,13,7);
   for(let i=0;i<153;i++){
     const u=i/153,a=u*73,k=H*(.218-.221*u);
     light([x+k*cos(a),y+H*(.187+.789*u),z+k*sin(a)],.043+.014*sin(i))
   }
 }
 for(const [m,k] of [[9,-1],[24,1],[45,-1],[71,1],[97,-1],[121,1],[144,-1],[164,1],[201,-1],[219,1]]){
   const [x,z]=road.at(m,k*width(m)*1.11);
   spruce(x,z,m===45?13.74:r(5.03,9.95))
 }
 spruce(-28,56,12.8);spruce(-93,33,16.6);spruce(-72,3,11.48);
 for(let m=5;m<211;m+=17){
   const [X,Z]=road.at(m),[u,w]=road.at(m+1),a=atan2(u-X,Z-w),P=bcFrame(X,Z,a);
   const d=.831*width(m);
   const high=ground(X,Z)+4.553;
   for(let k of [-1,1]){
     const [x,,z]=P(k*d,0,0),y=paved(x,z);
     g.use('alloy').rod([x,y-.4,z],[x,high+.18,z],.087,0x162e33,.057,7);
     g.rod([x,y-.4,z],[x,y+.624,z],.154,0x213739,.114,8);
     g.use('lamp',.413).rod([x,high-.032,z],[x,high+.443,z],.135,0xffde97,.19,8,true);
     g.use().rod([x,high+.446,z],[x,high+.65,z],.27,0x183334,.04,8,true);
     if(k===1)bcBench(S,g,...P(k*d,paved(x,z),-2.3),a-PI*.5)
   }
   const drop=u=>P(u,high-.761*(1-(u/d)**2),0);
   for(let k=-d;k<d;k+=.414){
     g.use().rod(drop(k),drop(k+.414),.015,0x302921,.015,4);light(drop(k),.055)
   }
   if(m%3===2)S.sign(g,'GONDOLA   ↑',...P(-d+.83,high-.938,.12),1.96,.49,a,'#174659','#fff4e2')
 }
 for(let n=0;n<4;n++){
   const [X,Z]=road.at(43+n*53,3.19),y=paved(X,Z),P=bcFrame(X,Z,n===3?-.82:.21);
   for(let j=0;j<8;j++){
     const u=(j-3.5)*.268;
     const c=pick([0x183c47,0xeba035,0xf85725,0x0f7993,0x213042]);
     for(const side of [-1,1]){
       const pt=(f,w=0)=>P(f*.183+side*.15+w,y+f,u);
       g.use('paint',.5).rod(pt(0),pt(1.51),.055,c,.069,4);
       g.rod(pt(1.51),pt(1.65,.033),.069,c,.045,4,true);
       g.rod(pt(.593),pt(.756),.067,0x233341,.079,5)
     }
   }
   for(let k of [-1,1])g.use('alloy').rod(P(k*.25,y+.887,-1.168),P(k*.25,y+.887,1.168),.038,0x3a4144,.038,7)
 }
 bcFlag(S,g,-22.5,ground(-22.5,71),71,.24,8.94,2.07);
 S.mount(g);
 const snow=S.mount(winter,S.decor,true);
 S.animations.push((t,st)=>{snow.visible=st.season===3});
 S.people=(add,still,speed)=>{
   bcPromenade(S,road,25,0,road.length-6,1.55)(add,still,speed);
   for(let i=0;i<6;i++)still(8+i%5,-46+i*2.89,74.38+r(-.61,.6),i%3===0?.316:2.83)
 }
}


// Closed-section loft with radiused corners. The player's cabin and the
// passing cabins share the same geometry and windows. Interior view keeps
// benches and handrails, with the near glazing removed.
function bcLiftCabin(S,cross){
 const g=S.batch(),inside=S.batch(),width=cross?3.53:2.441,len=cross?4.236:2.54,h=cross?2.406:2.243;
 const red=cross?0xc91f28:0x1b485a,trim=0x1b2833;
 const profile=[
   [.0,.81,trim],[.099,.956,red],[.43,1,red],[.503,1,0x132331],[.654,1.012,0x28424c],
   [h-.43,.957,0x486878],[h-.26,.934,0x2b4751],[h-.164,.91,trim],[h-.079,.834,red],[h,.713,0xe0dcd3]
 ];
 const pt=(a,k,d=0)=>{
   const [y,q]=profile[k],round=t=>Math.sign(t)*pow(abs(t),.555);
   return [(width*.5*q+d)*round(cos(a)),y,(len*.5*q+d)*round(sin(a))]
 };
 for(let i=0;i<40;i++)for(let j=1;j<profile.length;j++){
   const a=i*TAU/40,b=(i+1)*TAU/40;
   const glass=j===5||j===6;
   g.use(glass?'glass':'paint',.29).quad(pt(a,j-1),pt(b,j-1),pt(b,j),pt(a,j),profile[j][2]);
   if(i%5===1||i%5===4||i%10===0)g.use().rod(pt(a,3,.004),pt(a,6,.012),.041,trim,.043,5);
   if(j===1||j===9){
     const k=j===1?0:j;
     g.use().quad(pt(a,k),pt(b,k),[0,profile[k][0],0],[0,profile[k][0],0],profile[k][2])
   }
 }
 const metal=0xb2b3aa;
 for(const k of [-1,1]){
   inside.use('cedar').box(k*width*.364,.434,0,.537,.196,len*.61,0x61463b);
   const w=width*.433*k;
   inside.use().box(w,.78,0,.102,.65,len*.601,trim);
   inside.use('alloy').rod([w,1.133,-.35*len],[w,1.133,.35*len],.034,metal,.034,8);
   for(let j of [-1,1]){
     const p=[k*width*.387,0,j*len*.372];
     inside.use().rod(p,[p[0]*.91,h,p[2]*.91],.047,trim,.051,7);
     inside.use('alloy').rod([0,1.095,len*.428*k],[width*.383*j,1.095,len*.363*k],.034,metal,.034,7)
   }
   const f=width*.5*k;
   S.sign(g,cross?'PEAK 2 PEAK':'WHISTLER',f,.263,0,len*.527,.217,k*PI*-.5,cross?'#bb1822':'#1b485a','#ffffff',.32);
   g.use('alloy').rod([k*.83,h-.034,0],[0,h+.42,0],.102,metal,.095,7);
   g.rod([0,h+.287,k*.144],[0,3.47,k*.31],.057,metal,.057,7)
 }
 inside.use().box(0,.064,0,.83*width,.134,.78*len,trim);inside.box(0,h-.069,0,width*.793,.09,len*.768,trim);
 g.use().box(0,h,.023,1.327,.181,1.354,0x373f45);
 const gap=cross?6.1:4.365,k=cross?.239:.075;
 g.use('alloy').rod([0,h,0],[0,gap-.135,0],.138,0xa9b3b2,.109,7);
 g.use().box(0,gap-.058,0,k*2+.177,.171,cross?2.719:1.291,trim);
 for(const s of [-1,1])for(let j=0;j<(cross?6:3);j++){
   const z=cross?j*.45-1.125:(j-1)*.437;
   g.use('alloy').rod([k*s-.169,gap+.105,z],[k*s+.169,gap+.105,z],.165,0x505659,.165,9,true)
 }
 return {cab:S.mount(g,S.decor,true),inner:S.mount(inside,S.decor,true),gap,width}
}
function bcRopeway(S,line,cross){
 const g=S.batch(),name=cross?'crossing':'gondola',offset=cross?5.047:2.827;
 const {points,distance,length}=line,last=points.length-1,mid=bcRopeways[0].length-1;
 const dock=i=>i===0||i===last||(!cross&&i===mid);
 const levels=points.map(([x,z],i)=>S.base(x,z)+
   (cross?[13,43,69,85,49,13][i]:dock(i)?10.81:i===mid+8||i===mid+9?27.47:21.376));
 const bend=j=>cross&&j===2?317:min(29,(distance[j+1]-distance[j])*.021);
 function sample(s,u=0,v=0){
   s=clamp(s,0,length);
   let j=0;while(j+1<last&&distance[j+1]<s)j++;
   const t=(s-distance[j])/(distance[j+1]-distance[j]);
   const [x,z]=line.at(s,u),y=mix(levels[j],levels[j+1],t)-4*bend(j)*t*(1-t)+v;
   return [x,y,z]
 }
 const heading=s=>bcFace(sample(s-3),sample(s+3));
 const steel=0x68777e;
 for(let i=0;i<=last;i++){
   const [x,y,z]=sample(distance[i]),foot=S.base(x,z);
   const a=heading(distance[i]),P=bcFrame(x,z,a);
   const w=offset+2.38;
   const box=(u,Y,v,W,H,D,col,finish='paint')=>g.use(finish).box(...P(u,Y,v),W,H,D,col,a);
   if(dock(i)){
     const village=!cross&&i===0,panel=cross?'PEAK 2 PEAK':village?'WHISTLER VILLAGE GONDOLA':i===mid?'OLYMPIC STATION':'ROUNDHOUSE';
     const top=y+1.429,landing=y-(cross?6.1:4.365)-.135;
     box(0,(landing+foot)/2-1.5,0,w*2.5,landing-foot+2.9,19,0x767576,'stone');
     box(0,landing-.14,0,w*2.734,.281,19.72,0x434e53,'alloy');
     box(0,top,0,w*2.92,.802,21.116,cross?0xcb2632:0x2b474b);
     box(0,top+.46,0,w*2.954,.142,21.181,0xc8d6d7,'alloy');
     for(const k of [-1,1]){
       box(k*(w*1.25-.2),top-3.617,0,.182,6.59,18.41,0x255260,'cabin');
       for(let b=-9;b<=9;b+=3)box(k*w*1.25,top-3.411,b,.197,6.516,.261,steel,'alloy');
       box(0,top-.636,k*9.854,2.7*w,1.51,.475,0x222b2d);
       S.sign(g,panel,...P(0,top-.593,k*10.166),2.34*w,.974,k>0?a:a+PI,'#132f3a','#f4f9ec',.92);
       for(let j of [-1,1])box(j*w*1.22,top-1,k*9.489,.125,1.31,.773,0x273e40)
     }
     if(village){
       const side=1;
       const rise=landing-foot;
       for(let n=0;n<32;n++)box(w*1.27+side*2,y-10.86+rise*(n+1)/64,6.8-n*.375,3.89,rise*(n+1)/32,.391,0x969795,'stone');
       for(const k of [-1,1]){
         const u=w*1.27+2+k*1.838;
         g.use('alloy').rod(P(u,foot+1.21,6.8),P(u,landing+1.03,-4.86),.055,0xd4d6c8,.055,7)
       }
       box(0,foot+5.378,10.42,w*2.894,.37,3.31,0x303b41,'cedar');
       box(0,foot+5.672,10.42,w*2.949,.27,3.56,0xdae3dd,'alloy');
       box(0,foot+4.379,9.655,w*2.53,1.028,.21,0x1b3546);
       S.sign(g,'TICKETS     /     LIFTS   →',...P(0,foot+4.378,10.281),8.1,.853,a,'#18364a','#ffffff',1.161);
       for(let j=-2;j<=2;j++){
         const c=j*2.485;
         box(c,foot+2.548,9.694,2.193,2.146,.252,0x172530);
         box(c,foot+2.578,9.868,1.994,1.8,.107,0x246679,'cabin');
         box(c,foot+1.728,10.058,2.258,.157,.86,0x926d44,'cedar');
         box(c,foot+3.74,9.941,1.696,.084,.133,0xfcd084,'lamp');
         S.sign(g,j<0?'LIFT PASSES':j?'PICKUP':'INFO',...P(c,foot+3.141,9.978),1.079,.276,a,'#285772','#ffffff');
         for(const s of [-1,1]){
           const u=c+1.194*s;
           box(u,foot+2.419,9.97,.229,5.42,.527,0x654e3b,'cedar')
         }
       }
       for(const s of [-1,1]){
         const u=s*6.203;
         bcFlag(S,g,...P(u,foot,12.91),a+.253,9.241,2.259);
         for(let j=0;j<4;j++){
           const v=j*3.41-5;
           box(s*6.591,foot+2.76,v,.258,2.165,3.116,0x366171,'glass');
           box(s*6.683,foot+4.377,v,.661,.173,3.504,0xd2662d)
         }
       }
       for(let j=0;j<3;j++){
         for(const s of [-1,1]){
           g.use('alloy').rod(P(s*(2.32+j*.171),landing+.053,2),P(s*(2.32+j*.171),landing+2.102,2),.069,0x9ba9a7,.07,8)
         }
       }
       for(let j=-2;j<=2;j++)box(j*2.534,landing+.331,-6,2.313,1.031,.39,0xe1842e,'paint')
     }
   }else{
     const span=cross?5.41:1.39;
     if(cross){
       for(const k of [-1,1])for(let j of [-1,1]){
         const pole=(u,k1=k,j1=j)=>P((span-u*2.23)*k1,mix(foot-6,y-.351,u),(4.5-u*2.03)*j1);
         g.use('alloy').rod(pole(0),pole(1),.74,steel,.462,9);
         for(let b=0;b<7;b++){
           const t=b/7,d=(b+1)/7;
           g.rod(pole(t),pole(d,-k,j),.149,steel,.146,5);g.rod(pole(t),pole(d,k,-j),.15,steel,.159,5)
         }
       }
     }else{
       g.use('alloy').rod(P(0,foot-3,0),P(0,y-.114,0),.68,steel,.434,11);
       g.rod(P(0,foot-.868,0),P(0,foot+1.81,0),.978,0xe3742b,.744,7);
       for(const k of [-1,1])g.rod(P(0,y-2.15,0),P(k*offset,y-.387,0),.133,steel,.176,6)
     }
     box(0,y-.422,0,2*offset+2.109,.652,cross?1.884:.756,steel,'alloy');
     for(const k of [-1,1]){
       box(offset*k,y-.361,0,1.102,.304,3.3,steel,'alloy');
       for(let n=-2;n<=2;n++){
         g.use().rod(P(offset*k-.459,y-.211,.656*n),P(offset*k+.459,y-.211,.656*n),.23,0x232f31,.23,8,true)
       }
     }
   }
   if(i===0)continue;
   const sub=max(3,Math.ceil((distance[i]-distance[i-1])/(cross?24:16)));
   for(let j=0;j<sub;j++){
     const d=f=>mix(distance[i-1],distance[i],f/sub);
     for(const k of [-offset,offset])for(const u of cross?[-.249,0,.249]:[0]){
       const w=cross?.061:.046;
       g.use().rod(sample(d(j),k+u),sample(d(j+1),k+u),w,0x222d33,w,4)
     }
   }
 }
 S.mount(g);
 const {cab,inner,gap}=bcLiftCabin(S,cross);
 const put=(o,s,u)=>{
   o.position.set(...sample(s,u,-gap));o.rotation.set(0,-heading(s),.014*sin(.063*s),'YXZ')
 };
 const cars=[];
 for(let i=0;i<(cross?19:36);i++){
   const m=cab.clone();m.userData.noBake=true;S.decor.add(m);cars.push(m)
 }
 const first=cross?1471:163;
 S.animations.push((t,st)=>{
   const ride=st.ride?.id===name?st.ride:null;
   const inCabin=ride&&(ride.view===1||ride.view===2);
   cab.visible=!!ride&&!inCabin;inner.visible=!!inCabin;
   const m=ride?ride.t:t;
   for(let i=0;i<cars.length;i++){
     const k=i%2?1:-1,s=(length*2*i/cars.length+length+k*(m*(cross?7.5:5.32)+53.43))%length;
     const car=cars[i];car.visible=!(ride&&k===1&&abs(s-ride.s)<86);
     if(car.visible)put(car,s,offset*k)
   }
 });
 const end=length-14;
 S.actions[name]={
   views:4,
   locate:r=>bcAtlasTrack(S.origin,line.at,length,r.s),
   enter(r,st){Object.assign(r,{s:first,direction:1,speed:cross?7.5:5.1,hold:false});st.hr=14.83},
   press(r,key){if(key==='Space')r.hold=!r.hold},
   step(r,dt,u){
     if(u.gas){r.direction=u.gas;r.hold=false}
     const current=r.direction*(u.gas?(cross?83:78):(cross?7.5:5.1));
     r.speed=mix(r.speed,r.hold?0:current,1-exp(-dt*3.472));
     r.s=clamp(r.s+r.speed*dt,14,end);
     if((r.s===end&&r.direction>0)||(r.s===14&&r.direction<0)){r.speed=0;r.hold=true}
     r.next=(!cross&&abs(r.s-distance[mid])<194)?'ski':(r.s>end-136?cross?'ski':'crossing':null)
   },
   visual(r){
     put(cab,r.s,offset);put(inner,r.s,offset);
     const p=sample(r.s,offset,-gap);
     r.height=p[1];r.clearance=max(0,p[1]-S.hillAt(p[0],p[2]))
   },
   camera(r){
     const s=r.s,[x,h,z]=sample(s,offset,-gap),a=heading(s),P=bcFrame(x,z,a);
     if(r.view===0&&!cross)return bcLook(P(5.29,h+2.691,-10.487),P(.59,h+.817,4.271),1.472);
     if(r.view===1)return bcLook(P(.15,h+1.641,-.25),P(-2,h-(cross?5:1),-28),1.051);
     if(r.view===2)return bcLook(P(0,h+1.634,.98),P(.74,h-.6,28),1.063);
     if(r.view===3)return bcLook(P(17,h+6,-14.2),P(0,h+1.58,0),1.606);
     return bcLook(P(cross?10.631:7.06,h+(cross?2.252:3.226),cross?12.18:8.23),
       P(cross?-2.437:-1.93,h+(cross?.543:.867),-2.677),1.562)
   },
   hud(r,tr){
     const forward=cross?'Whistler  →  Blackcomb':r.s<distance[mid]?'Village  →  Olympic':'Olympic  →  Roundhouse';
     const display=r.direction<0?forward.split('  →  ').reverse().join('  →  '):forward;
     return [r.hold?tr('暂停观景','Paused'):display,Math.round(r.height||sample(r.s)[1]-gap)+' m  ·  '+(r.s*.001).toFixed(2)+' / '+(length*.001).toFixed(2)+' km',
       tr('按住 W 快进 · S 反向 · 空格暂停 · C 换视角','Hold W to fast-forward · S reverse · Space pause · C change view')]
   }
 }
}


function bcTrailBike(S,rider){
 const frame=S.batch(),graphite=0x102531,paint=0xf08929,shock=0xb5b5ad;
 const wheels=[],crank=S.group(0,.352,-.071,0,rider);
 const wire=(g,a,b,w,c,n=7)=>g.use('alloy').rod(a,b,w,c,w,n,true);
 // Spoked wheels, hubs, disc rotors and block tread.
 for(const k of [-1,1]){
   const hub=S.group(0,.356,k*.612,0,rider),g=S.batch();
   const circle=(a,r=.35,x=0)=>[x,r*sin(a),r*cos(a)];
   g.use().patch(42,9,(u,t)=>circle(TAU*u,.319+.039*cos(TAU*t),.041*sin(TAU*t)),0x222426,true);
   for(let i=0;i<36;i++){
     const a=i*TAU/36,b=(i+1)*TAU/36;
     wire(g,circle(a,.068,.051),circle(b,.068,.051),.008,shock,4);
     wire(g,circle(a,.289),circle(b,.289),.011,graphite,4);
     if(i%2)wire(g,circle(a+.14,.064,.023),circle(b,.29,-.011),.0022,shock,4);
     g.use().ell(...circle(a,.356,(i%2?.012:-.012)),.027,.009,.011,0x393933,6,4)
   }
   wire(g,[-.071,0,0],[.071,0,0],.031,graphite);
   S.mount(g,hub,true);wheels.push(hub);
   const d=k*.071;
   wire(frame,[d,.356,-.612],[d,.349,-.071],.017,paint);
   wire(frame,[d,.356,-.612],[d,.678,-.161],.019,paint);
   wire(frame,[d,.356,.612],[d,.693,.51],.029,graphite);
   wire(frame,[d,.695,.511],[d,.841,.474],.019,0xe0a449);
   wire(frame,[d,.841,.474],[0,.894,.456],.024,graphite);
   wire(frame,[0,1.02,.48],[k*.38,1.019,.438],.017,graphite);
   wire(frame,[k*.222,1.02,.444],[k*.385,1.019,.438],.025,0x20232a);
   for(let j=0;j<9;j++){
     const bend=t=>[k*(.311-t*.215),1.02-.27*t,.462+.158*sin(PI*t)+.016*t];
     wire(frame,bend(j/9),bend((j+1)/9),.0055,0x222a2a,4)
   }
   const q=S.batch();
   wire(q,[d,0,0],[k*.078,0,k*.176],.015,graphite);
   q.box(k*.121,0,k*.176,.126,.026,.096,0x303332);S.mount(q,crank,true)
 }
 wire(frame,[0,.35,-.07],[0,.746,-.192],.028,paint);
 wire(frame,[0,.677,-.168],[0,.876,.447],.028,paint);
 wire(frame,[0,.35,-.07],[0,.826,.473],.042,paint);
 wire(frame,[0,.829,.472],[0,1.018,.48],.027,graphite);
 wire(frame,[0,.68,-.163],[0,.567,.17],.034,0xda5a24);
 wire(frame,[0,.64,-.153],[0,.902,-.218],.021,shock);
 frame.use().ell(0,.907,-.208,.1,.034,.18,graphite);
 S.mount(frame,rider,true);
 return (pose,t,r)=>{
   const turn=r.s/.356;
   wheels.forEach(h=>h.rotation.x=turn);
   crank.rotation.x=r.pedal;
   pose(t,{lean:.59+min(.17,r.speed*.013),turn:r.steer*.107,hips:[-.053*r.steer,.957+.033*sin(r.pedal*2)-.058*r.tuck,-.132],
     arms:k=>[k*.321,1.022,.456],feet:k=>[k*.126,.454-k*.176*sin(r.pedal),k*.176*cos(r.pedal)-.133],
     footPitch:.054,look:-.056})
 }
}

function bcSlalomGear(S,rider){
 const g=S.batch(),poles=[];
 for(const s of [-1,1]){
   const x=s*.184,a=s*.012;
   const tip=t=>.051+.184*pow(max(0,t-.797)/.203,2.64)+.034*pow(max(0,.108-t)/.108,2.3);
   for(let i=0;i<27;i++){
     const pt=(j,k,h)=>{
       const t=j/27,w=(.052+.014*abs(t*2-1))*(1-ease(.965,1,t)*.83);
       return [x+w*k,tip(t)+h,(t-.43)*1.737]
     };
     const c=i<4||i>=23?0xe34722:i<11?0x143747:0x178d96;
     g.use('paint',.56).quad(pt(i,-1,0),pt(i+1,-1,0),pt(i+1,1,0),pt(i,1,0),c);
     for(const k of [-1,1])g.use().quad(pt(i,k,0),pt(i+1,k,0),pt(i+1,k,-.027),pt(i,k,-.027),0x141c21)
   }
   g.use().box(x,.071,.033,.106,.08,.521,0x152231,a);
   g.use().box(x,.148,.069,.123,.136,.275,0x9d3017);
   g.use().box(x,.213,.019,.127,.144,.165,0x1c2b34);
   const pole=S.group(0,0,0,0,rider),q=S.batch();
   q.use('alloy').rod([0,.05,0],[s*.192,-.911,-.894],.014,0x9bafb6,.011,9);
   q.use().rod([0,.125,.041],[s*.017,-.105,-.089],.028,0x20242b,.025,9,true);
   q.use().ell(s*.18,-.857,-.839,.065,.014,.064,0xd13416,9,5);
   S.mount(q,pole,true);poles.push(pole)
 }
 S.mount(g,rider,true);
 return (pose,t,r)=>{
   const lean=r.steer*.179,load=clamp(r.speed*.052+.192*r.tuck);
   const arms=s=>[s*(.364-.074*load)-lean,.99-.11*load+.069*s*r.steer,.322+.162*load+s*.138*sin(3.08*t)*(.31+.69*abs(r.steer))];
   pose(t,{hips:[-lean,.854-load*.107+.019*sin(.61*r.s),-.051-.168*load],turn:r.steer*.111,tilt:lean,
     lean:.344+.41*load,arms,feet:s=>[s*.184,.196,-.01],look:-.087});
   for(const [i,k] of [-1,1].entries()){
     poles[i].position.set(...arms(k));poles[i].rotation.x=-.148*load+.044*k*r.steer
   }
 }
}

async function bcDownhill(S,track,bike){
 const id=bike?'bikepark':'ski',body=S.group(),stand=S.group(),rider=S.group(0,0,0,PI,body);
 const {actor,pose}=await bcAthlete(S,bike?3:2,bike?0xe69521:0xea3927,bike?'bike':'ski',rider);
 const update=bike?bcTrailBike(S,rider):bcSlalomGear(S,rider);
 S.shadow(0,0,0,.784,1.79,.57,0,stand);
 const spray=bike?bcSpray(S,111,[.74,.548,.37]):bcSpray(S,183);
 const {at,length}=track,finish=length-6;
 const lock=bike?1.77:9.3;
 const gates=[],flank=bike?1.386:3.412;
 for(let s=31;s<finish-22;s+=bike?56:64){
   let lane=bike?.96*sin(gates.length*2.81):5.239*sin(gates.length*2.31);
   gates.push({s,lane})
 }
 const panels=S.group(),anchor=S.anchorPosts;
 S.anchorPosts=()=>{
   anchor?.();
   const g=S.batch(),p=S.batch();
   for(const [i,{s,lane}] of gates.entries()){
     const c=i%2?0x005f9f:0xd02d1a;
     for(const k of [-1,1]){
       const u=lane+k*flank,[x,,z,a]=track.pose(s,u),y=S.hillAt(x,z);
       const P=bcFrame(x,z,a),height=bike?1.106:1.88;
       const q=(d,t)=>P(d,y+t,0);
       g.use().rod(q(0,-.39),q(0,height),.047,c,.029,7,true);
       g.use().rod(q(0,.436),q(0,.581),.053,0xf2f4ef,.051,7,true);
       const w=k*(bike?.44:1.16);
       g.use('paint',.27).quad(q(0,height),q(w,height-.04),q(w,height-.54),q(0,height-.499),c);
       g.use().quad(q(w*.18,height-.102),q(w*.799,height-.272),q(w*.19,height-.413),q(w*.36,height-.266),0xfff8ea);
       if(!bike)g.use().rod(q(w,-.43),q(w,height),.034,c,.03,6)
     }
   }
   const arch=(s,label)=>{
     const [x,,z,a]=track.pose(s),P=bcFrame(x,z,a),y=S.hillAt(x,z),w=bike?3.31:10.818;
     for(const k of [-w,w]){
       p.use('paint',.213).rod(P(k,y-4,0),P(k,y+4.142,0),.218,0xc12827,.267,9,true);
       p.rod(P(k,y+2.456,0),P(k*.851,y+4.131,0),.143,0xa22a23,.121,7)
     }
     p.use().box(x,y+4,z,w*2+.216,1.223,.42,0x152837,a);
     S.sign(p,label,...P(0,y+4,.236),min(w*1.69,7.54),.975,a,'#152837','#fffefa',.61)
   };
   arch(15,bike?'A-LINE   ↓':'LOWER OLYMPIC');arch(finish-9,'FINISH');
   for(let m=10;m<length-16;m+=bike?14:15.15){
     for(const k of [-1,1]){
       const [x,,z]=at(m,k*(bike?3.35:13.59)),y=S.hillAt(x,z);
       if(bike){
         if((m*7)%5<2)p.use('stone').ell(x,y-.013,z,.384,.383,.477,0x685d4d,7,5)
       }else{
         p.use().rod([x,y-.312,z],[x,y+1.552,z],.044,0xe03a24,.038,6);
         p.rod([x,y+.634,z],[x,y+.981,z],.05,0xf5e7cb,.049,6)
       }
     }
   }
   if(bike)bcTrailVerge(S,track,panels);
   S.mount(g,panels,true);S.mount(p,panels,true)
 };
 const viewAt=(s,d=0,h=0)=>{
   const [x,,z]=at(clamp(s,0,length),d);
   return [x,S.hillAt(x,z)+h,z]
 };
 // A shallow pair of ski cuts or a tyre track actually follows the
 // most recent steering, breaking across jumps and fading in the distance.
 const trail=new T.BufferGeometry(),ticks=66,bands=bike?1:2;
 const xyz=new T.BufferAttribute(new Float32Array(ticks*2*bands*3),3);
 const geom=[];
 for(let b=0;b<bands;b++)for(let j=0;j<ticks-1;j++){
   const k=(b*ticks+j)*2;geom.push(k,k+1,k+3,k,k+3,k+2)
 }
 trail.setAttribute('position',xyz);trail.setIndex(geom);
 const cut=new T.Mesh(trail,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   color:bike?0x291604:0x5b7d97,opacity:bike?.31:.29}));
 cut.frustumCulled=false;cut.renderOrder=2;S.decor.add(cut);
 const marks=[];
 S.animations.push((t,st)=>{
   const show=st.ride?.id===id;
   body.visible=stand.visible=show;
   panels.visible=show;
   cut.visible=!!show
   if(!show)spray?.(0,0,0,0)
 });
 S.actions[id]={
   views:3,
   locate:r=>bcAtlasTrack(S.origin,track.at,length,r.s,r.lane),
   enter(r,st){
     Object.assign(r,{s:4,lane:0,pedal:.98,steer:0,speed:0,vy:0,jump:0,tuck:0,gates:0,points:0,win:0,time:0});
     marks.length=0;st.season=bike?1:3;st.hr=bike?15.34:14.03
   },
   press(r,k){
     if(k==='Space'&&r.jump<=0&&r.speed>=2.6&&r.s<finish-8){r.vy=bike?3.39:4.354;r.jump=.014}
   },
   step(r,dt,u){
     if(r.s>=finish){r.speed=0;return}
     r.win=max(0,r.win-dt);
     const p=track.pose(r.s,0)[4];
     const gain=u.gas>0?(bike?4.45:3.58):u.gas<0||u.brake?-12.4:r.speed>.1?.713:0;
     const accel=gain+(r.speed>.02?-sin(p)*8.415-.015*r.speed*r.speed-.47:0);
     r.speed=clamp(r.speed+dt*accel,0,bike?16.91:24.41);
     if(r.speed>.01)r.time+=dt;
     r.steer=mix(r.steer,u.right,1-exp(-dt*6.867));
     r.lane=clamp(r.lane+dt*r.steer*min((bike?.327:.591)*r.speed,bike?2.812:6.383),-lock,lock);
     if(abs(r.lane)===lock&&u.right*r.lane>0)r.speed*=exp(-dt*.945);
     if(u.gas>0)r.pedal+=dt*r.speed*.8;
     r.vy-=dt*9.81;r.jump=max(0,r.jump+r.vy*dt);
     if(r.jump<=0)r.vy=0;
     r.tuck=mix(r.tuck,r.jump>.03?1:0,1-exp(-dt*7.31));
     r.s=min(finish,r.s+r.speed*dt);
     if(!marks.length||r.s>marks[0][0]+.391){
       marks.unshift([r.s,r.lane,r.jump>.085]);
       if(marks.length>ticks)marks.pop()
     }
     const gate=gates[r.gates];
     if(gate&&r.s>=gate.s){
       r.gates++;
       const made=abs(r.lane-gate.lane)<flank;
       if(made){r.points++;r.win=1.13}else r.speed*=.89
     }
     if(r.s===finish){r.speed=r.jump=r.vy=0;r.next='gondola'}
   },
   visual(r){
     const s=r.s,d=r.lane,[x,y,z]=viewAt(s,d,.019);
     const before=viewAt(s-.744,d),after=viewAt(s+.743,d);
     const a=bcFace(before,after),p=atan2(after[1]-before[1],Math.hypot(after[0]-before[0],after[2]-before[2]));
     const left=viewAt(s,d-.425),right=viewAt(s,d+.425);
     const roll=clamp(atan2(right[1]-left[1],.85),-.27,.27);
     body.position.set(x,y+r.jump,z);body.rotation.set(p+.069*r.tuck,-a-r.steer*.13,roll-r.steer*(bike?.197:.14),'YXZ');
     body.visible=r.view!==1;actor.visible=body.visible;
     stand.position.set(x,y+.044,z);stand.rotation.set(p,-a,roll,'YXZ');
     stand.visible=r.jump<.869;
     const intensity=r.jump>.04?0:(.422+.26*abs(r.steer))*ease(3,16,r.speed);
     if(bike)spray(x,z,a,intensity*.69,.017,.83,4.351,y+.117,.531);
     else spray(x,z,a,intensity,.15,.187,4.4,y+.069,.667);
     for(let b=0;b<bands;b++)for(let j=0;j<marks.length;j++){
       const [m,k,air]=marks[j],side=bike?0:(b-.5)*.368;
       const w=(air?0:bike?.035:.043)*(1-j/ticks)**.66;
       for(let i=0;i<2;i++)xyz.setXYZ(2*(b*ticks+j)+i,...viewAt(m,k+side+w*(i?1:-1),.026))
     }
     xyz.needsUpdate=true;cut.visible=marks.length>1;
     if(marks.length<ticks)for(let b=0;b<bands;b++)for(let j=marks.length;j<ticks;j++){
       const i=2*(b*ticks+j),a=2*(b*ticks+max(0,marks.length-1));
       xyz.copyAt(i,xyz,a);xyz.copyAt(i+1,xyz,a)
     }
     update(pose,r.t,r)
   },
   camera(r){
     const s=r.s,d=r.lane;
     const [x,y,z]=viewAt(s,d,.019),a=bcFace(viewAt(s-2.49),viewAt(s+3.078));
     const P=bcFrame(x,z,a);
     const pos=(u,v,w)=>{
       const p=P(u,y+v,w);p[1]=max(p[1],S.hillAt(p[0],p[2])+1.01);return p
     };
     if(r.view===1)return bcLook(pos(0,1.44+r.jump,-.108),viewAt(s+10.52,d*.65,1.072),1.08);
     if(r.view===2)return bcLook(pos(bike?1.351:2.995,1.633,-4.32),P(0,y+.77+r.jump,0),1.34);
     const eye=pos(bike?.413:.819,(bike?2.068:2.355)+.575*r.jump+max(0,viewAt(s-4,d)[1]-y),bike?4.337:4.949);
     const aim=viewAt(s+3.122,d*.778,1.124+r.jump*.777);
     return bcLook(eye,aim,bike?1.19:1.268)
   },
   hud(r,tr){
     const next=gates[r.gates],m=next?Math.round(next.s-r.s):0;
     const help=!next?tr('终点','Finish'):abs(next.lane-r.lane)<flank?'↑':next.lane>r.lane?'→':'←';
     const title=r.s>=finish?tr('到达终点','Finished'):r.win>0?tr('成功过旗','Gate cleared'):(bike?'Lower A-Line':'Lower Olympic');
     return [title,Math.round(r.speed*3.6)+' km/h  ·  '+r.points+'/'+gates.length+'  ·  '+(next?help+' '+m+' m':r.time.toFixed(1)+' s'),
       tr('W 加速 · S 刹车 · A / D 穿过旗门 · 空格跳跃','W push · S brake · A / D through gates · Space jump')]
   }
 }
}


// A ten metre material sample, with highlights and occlusion drawn on
// opposite sides of each piece of gravel. Repeat in world coordinates so
// grains stay put when the rider turns or the camera changes sides.
function bcTrailGrit(S){
 const r=habitatRandom(520926);
 const grit=tex(1024,(c,n)=>{
   const a=c.createImageData(n,n);
   for(let i=0;i<a.data.length;i+=4){
     const k=r(92,167);
     a.data[i]=k;a.data[i+1]=r(97,158);a.data[i+2]=k;a.data[i+3]=255
   }
   c.putImageData(a,0,0);
   for(let j=0;j<15441;j++){
     const x=r(0,n),y=r(0,n),d=.36+4.52*r()**4,h=r(.41,1)*d,q=r(0,PI);
     c.fillStyle='rgba(38,60,38,.67)';
     c.beginPath();c.ellipse(x-.42*d,y+.29*d,d*1.54,h*1.29,q,0,PI*2);c.fill();
     c.fillStyle=j%3?'rgba(181,166,174,.92)':'rgba(221,186,220,.9)';
     c.beginPath();c.ellipse(x+.22*d,y-.26*d,d,h,q,0,PI*2);c.fill()
   }
   for(let i=0;i<3400;i++){
     const x=r(0,n),y=r(0,n),q=r(0,PI*2),d=r(2.73,14.25);
     c.strokeStyle=i%2?'#6a9555':'#734a3d';
     c.lineWidth=r(.42,1.362);c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q)*d,y+sin(q)*d);c.stroke()
   }
 });
 grit.anisotropy=8;return S.keep(grit)
}
// The understorey uses three intersecting clumps, each drawn from a
// different set of bent stems. The mask is shared by the entire descent.
function bcBracken(S){
 const r=habitatRandom(218536);
 const map=S.keep(tex(1024,(c,n)=>{
   c.scale(n/1024,n/1024);
   for(let i=0;i<4;i++){
     c.save();c.translate(256+(i%2)*512,503-Math.floor(i/2)*-512);
     c.beginPath();c.rect(-252,-494,504,501);c.clip();
     const grass=i>1;
     for(let j=0;j<(grass?96:18);j++){
       const a=r(-1,1),h=(1-.36*abs(a))*r(187,496),u=a*r(143,254),v=r(-27,27);
       const point=t=>[v+u*(1.41*t-.41*t*t),-(h*t-.67*h*a*a*t*t)];
       const colour=r(133,246);
       c.strokeStyle='rgb('+colour+','+colour+','+colour+')';c.fillStyle=c.strokeStyle;
       c.lineWidth=grass?r(2,5):3.46;c.beginPath();c.moveTo(v,0);
       for(let k=1;k<=24;k++)c.lineTo(...point(k/24));
       c.stroke();
       if(grass)continue;
       const size=r(22,52);
       for(let k=5;k<25;k++)for(const b of [-1,1]){
         const t=(k+b*.19)/25,[x,y]=point(t),[X,Y]=point(t+.04);
         const q=size*Math.pow(max(0,sin((t-.03)*PI)),.618);
         c.save();c.translate(x,y);c.rotate(atan2(Y-y,X-x)+b*r(.761,1.24));
         c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(q*.42,-q*.32,q,.09*q);
         c.quadraticCurveTo(q*.31,q*.178,0,0);c.fill();c.restore()
       }
     }
     c.restore()
   }
 }));
 map.anisotropy=4;
 return S.keep(new T.ShaderMaterial({
   uniforms:{...S.U,leaves:uniform(map)},side:T.DoubleSide,vertexShader:worldVert,
   fragmentShader:GLSL+`
     varying vec2 coord;varying vec3 wp,hue;uniform sampler2D leaves;
     void main(){
       vec4 leaf=texture2D(leaves,coord);
       float d=distance(cameraPosition,wp);
       if(leaf.a<.39-.224*smoothstep(7.,45.,d))discard;
       vec3 c=hue*(.392+.798*leaf.r);
       gl_FragColor=vec4(grade(c,d,wp.y),1.);
     }`
 }))
}
function bcTrailVerge(S,line,parent){
 const material=bcBracken(S);
 const r=habitatRandom(98776),green=[0x3a5c2a,0x618330,0x93a643,0x394d16];
 const at=(s,k,h=0)=>{
   const [x,,z]=line.at(s,k);return [x,S.hillAt(x,z)+h,z]
 };
 // Short batches can be culled as the track winds back on itself.
 for(let i=0;i<line.length;i+=68){
   const g=S.batch(),brush=new Batch();
   for(let b of [-1,1])for(let m=i+.16;m<min(line.length-1,i+68);m+=r(.275,.749)){
     const k=b*r(2.73,5.64),[x,y,z]=at(m,k);
     if(r()<.193){
       const radius=.074+.462*r()**2;
       g.use('stone').ell(x,y-.082,z,radius,radius*r(.49,1.12),radius*r(.76,1.42),r()<.4?0x5f5a4b:0x776554,7,4)
     }
     if(r()<.052){
       const end=at(min(m+r(1.42,4.27),line.length-1),k+b*.3,.123);
       g.use('cedar').rod([x,y+.113,z],end,.16,0x52361f,.122,7,true)
     }
     const f=r(.226,.731),alpha=r(0,PI);
     for(let j=0;j<(S.compact?2:3);j++){
       const a=alpha+j*PI/3,w=r(.602,1.112)*f,h=f*r(.79,1.26);
       const tint=green[Math.floor(r(0,green.length))],tile=Math.floor(r(0,4));
       const u=(tile%2)*.5+.004,v=Math.floor(tile/2)*.5+.005;
       const p=(q,t)=>[x+q*w*cos(a),y-.074+h*t,z+q*w*sin(a)];
       const base=shade(tint,.45),top=shade(tint,1.278);
       const vtx=brush.point(p(-1,0),base,u,v);
       brush.point(p(1,0),base,u+.491,v);brush.point(p(1,1),top,u+.491,v+.49);
       brush.point(p(-1,1),top,u,v+.49);brush.ix.push(vtx,vtx+1,vtx+2,vtx,vtx+2,vtx+3)
     }
     for(let e=0;e<3;e++){
       const radius=r(.014,.077);
       g.use('stone').ell(...at(m+e*.19,b*r(1.81,3.15),-.013),radius,radius*.596,radius*r(1.13,1.76),r()<.5?0x614429:0x947656,5,3)
     }
   }
   S.mount(g,parent,true);
   const leaves=brush.bake(parent,material);if(leaves)leaves.userData.noBake=true
 }
}

