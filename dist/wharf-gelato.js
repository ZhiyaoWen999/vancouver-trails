
// A compact interpretation of the wharf's gelato counter, based on the
// flavour board photographed by Tourism Richmond. All lettering is local.
function wharfGelato({decor,U,b,box,rod,oval,panel,sign,x}){
 const cream=0xf7efd9,red=0xb72a32,navy=0x173553,steel=0xa3b2b3,dark=0x1a2830;
 const r=habitatRandom(1978),sweets=new Life.Shape();
 const flavours=[
   ['COCONUT',0xfff3d7],['GREEN TEA',0xa8bc6c],['CHOCOLATE',0x653e2d],['RUM RAISIN',0xe7cb98],
   ['DURIAN',0xffde89],['STRAWBERRY',0xeb9295],['VANILLA',0xffefbc],['MANGO',0xffb641],
   ['SALTED CARAMEL',0xcb8854],['BLOOD ORANGE',0xdc5139],['LEMON SORBET',0xedeb9a],['WATERMELON',0xfc7879]
 ];
 const paint=(X,y,z,w,h,fn,angle=0)=>{
   const c=document.createElement('canvas');c.width=w>3?2048:864;c.height=Math.round(c.width*h/w);
   const g=c.getContext('2d');g.scale(c.width/1000,c.width/1000);fn(g,1000*h/w);
   return panel(c,X,y,z,w,h,angle)
 };
 const write=(g,txt,y,size,tone,serif=false)=>{
   g.fillStyle=tone;g.textAlign='center';g.font=`bold ${size}px ${serif?'Georgia, serif':'Arial, sans-serif'}`;
   g.fillText(txt,500,y,927)
 };
 // White storefront, double-hung windows and the blue glazed entrance.
 box(x,5.526,.133,8.68,2.74,.216,cream);
 for(const side of [-1,1]){
   const X=x+side*2.46;
   box(X,5.555,.269,3.18,2.106,.175,navy);
   box(X,5.58,.365,3.012,1.969,.063,dark);
   for(let j=-2;j<=2;j++)box(X+j*.72,6.257,.408,.04,.5,.028,cream);
   for(const h of [6.011,6.51])box(X,h,.421,3.02,.045,.045,cream);
   for(const s of [-1,1])box(X+s*1.55,5.526,.367,.083,2.24,.12,cream);
   for(let j=0;j<3;j++){
     const v=X+(j-1)*.83;
     b.rod([v,6.41,.604],[v,6.205,.604],.009,navy,.009,6);
     b.rod([v,6.208,.604],[v,6.121,.604],.05,0xb28146,.149,16,true);
     oval([v,6.112,.604],.107,.038,.107,0xffe3aa)
   }
 }
 for(const u of [-4.21,-.81,.81,4.21]){
   box(x+u,5.48,.323,.17,2.6,.37,cream);box(x+u,4.43,.329,.2,.491,.41,navy)
 }
 box(x,5.434,.32,1.455,2.51,.305,navy);
 box(x,5.66,.493,1.2,1.747,.04,0x2f4853);
 for(const k of [-.585,0,.585])box(x+k,5.651,.52,.047,1.74,.032,cream);
 for(let k=0;k<4;k++)box(x,4.834+k*.552,.52,1.23,.043,.034,cream);
 rod([x-.501,5.14,.601],[x-.501,5.491,.601],.023,0xc6a278);
 sign(x,5.683,.563,.62,.224,'OPEN','','#b7262d');
 box(x,7.53,.219,6.04,.91,.31,navy);
 paint(x,7.53,.38,5.962,.85,(g,h)=>{
   g.fillStyle='#fcf2d7';g.fillRect(0,0,1000,h);
   g.strokeStyle='#a8222f';g.lineWidth=3;g.strokeRect(6,6,988,h-12);
   write(g,'TIMOTHY’S',105,116,'#19355b',true);
   for(const s of [-1,1]){
     g.fillStyle='#a12e37';g.beginPath();g.arc(500+s*407,67,10,0,TAU);g.fill();
     g.fillRect(500+s*422-(s<0?50:0),65,50,4)
   }
   write(g,'S T E V E S T O N     •     F I S H E R M A N ’ S   W H A R F',131,15,'#a12e37')
 });
 for(let j=0;j<24;j++){
   const w=.363,X=x-w*12+j*w,c=j%2?cream:red;
   b.quad([X,7.05,.23],[X+w,7.05,.23],[X+w,6.62,1.883],[X,6.62,1.883],c);
   box(X+w/2,6.558,1.879,w,.146,.044,c);
   for(let i=0;i<9;i++){
     const P=(k,h)=>[X+w*k/9,6.494-h*sin(PI*k/9),1.897];
     b.quad(P(i,0),P(i+1,0),P(i+1,.097),P(i,.097),c)
   }
 }
 sign(x,6.568,1.929,3.64,.291,'GELATO   •   FROZEN YOGURT','','#133456');
 // The flavour card behind the counter stays readable through the glass.
 paint(x-2.46,5.837,.441,2.643,.316,(g,h)=>{
   g.fillStyle='#193552';g.fillRect(0,0,1000,h);
   write(g,'CONE    •    CUP    •    WAFFLE BOWL',h*.51,54,'#faedd7',true);
   write(g,'ONE SCOOP         TWO SCOOPS         THREE SCOOPS',h*.84,26,'#f9bc84')
 });
 for(const side of [-1,1]){
   for(let j=-1;j<=1;j++){
     const X=x+2.46*side+j*.781;
     box(X,6.342,.468,.57,.009,.012,0x718085);
     for(let k=0;k<3;k++)box(X+.133*k-.14,6.265,.472,.083,.054,.012,0x775a39)
   }
 }
 // Metal pans with folded, hand-scooped ridges. A sloping glass screen
 // leaves the colours visible both at eye level and from above.
 const left=x-2.46,right=x+2.46;
 for(const X of [left,right]){
   box(X,4.61,1.066,2.948,.838,1.231,navy);
   for(let k=-9;k<=9;k++)box(X+k*.15,4.628,1.683,.124,.682,.021,shade(navy,k%2?1.19:1.08));
   box(X,5.045,1.058,3.043,.096,1.314,steel);
   box(X,4.29,1.68,2.978,.094,.064,steel);
   box(X,4.978,1.697,3.032,.055,.066,cream);
   for(const s of [-1,1])box(X+s*1.482,4.603,1.684,.061,.83,.063,steel)
 }
 const glass=new T.Mesh(new T.PlaneGeometry(2.928,.701),new T.MeshBasicMaterial({color:0xb7e4ef,
   transparent:true,opacity:.104,depthWrite:false,side:T.DoubleSide}));
 glass.userData.noBake=true;glass.rotation.x=-.475;glass.position.set(left,5.401,1.546);decor.add(glass);
 for(const j of [-1,0,1]){
   const X=left+j*1.464;
   rod([X,5.09,1.716],[X,5.721,1.384],.018,steel);
   rod([X,5.721,1.384],[X,5.721,.569],.016,steel);
   rod([X,5.72,.569],[X,5.09,.569],.021,steel)
 }
 for(const z of [.579,1.389])box(left,5.721,z,2.969,.038,.039,steel);
 for(let i=0;i<12;i++){
   const col=i%6,row=Math.floor(i/6),X=left+(col-2.5)*.464,Z=.815+row*.524;
   const [name,tone]=flavours[i];
   const y=5.141+.128*(1-row);
   box(X,y-.116,Z,.451,.204,.5,steel);
   box(X,y-.013,Z,.444,.032,.491,0x39494e);
   sweets.grid(31,22,(u,t)=>{
     const a=TAU*u,w=Math.pow(max(.0001,sin(t*PI/2)),.54),px=Math.sign(sin(a))*abs(sin(a))**.53,pz=Math.sign(cos(a))*abs(cos(a))**.53;
     const ridge=.024*sin(11.8*px*w+2*sin(pz*3*w)+i)+.008*cos(29*pz*w+7*px*w);
     const h=.128*(1-t*t)+ridge*(1-t**7)+.004*r(-1,1);
     return {p:[X+w*px*.212,y+h,Z+w*pz*.232],c:shade(tone,.78+.17*(1-t)+.16*sin(8.33*px*w+i))}
   },tone,Life.matte);
   if(i===3||i===2||i===8)for(let k=0;k<17;k++){
     const a=r(0,TAU),w=r(.3,.85);
     oval([X+.193*sin(a)*w,y+.131-.063*w*w,Z+.21*cos(a)*w],.017,.008,.014,i===2?0x41291f:0x8e4736)
   }
   const tag=paint(X,y+.052,Z+.233,.364,.083,(g,h)=>{
     g.fillStyle='#fff6da';g.fillRect(0,0,1000,h);
     write(g,name,h*.723,117,'#1d3544')
   });
   tag.rotation.x=-.32;
 }
 sign(left,4.665,1.743,2.223,.298,'GELATO   •   SORBETTO','','#88333c');
 sign(right,4.665,1.743,2.37,.298,'HOUSE-MADE WAFFLE CONES','','#88333c');
 // Waffle diamonds wrap the cones. The display samples sit in steel rings.
 function cone(X,Y,Z,size,tint,second,swirl=false){
   const at=(x,y,z)=>[X+x*size,Y+y*size,Z+z*size];
   const wall=(a,t)=>at((.003+.072*t)*sin(a),.217*t,(.003+.072*t)*cos(a));
   sweets.grid(27,10,(u,t)=>wall(TAU*u,t),0xc28039,Life.matte);
   for(const s of [-1,1])for(let j=0;j<11;j++){
     const pts=Array.from({length:14},(_,i)=>{
       const t=.15+.85*i/13;return wall(TAU*j/11+s*t*2.14,t)
     });
     sweets.tube(pts,.00156*size,0xf1bc66,Life.matte,4)
   }
   const scoop=(cx,y,tone)=>{
     sweets.grid(30,17,(u,t)=>{
       const a=u*TAU,h=(t-.5)*PI;
       const ripple=.004*sin(6*a+3*t)+.0025*cos(11*a+7*t)+.0018*sin(37*a+4*t);
       const d=(.08+ripple+.008*exp(-(((t-.33)/.062)**2)))*cos(h);
       const p=at(cx+d*sin(a),y+.069*sin(h)+.002*cos(a*8)*cos(h),d*cos(a));
       return {p,c:shade(tone,(.86+.13*t+.051*cos(2*a+33*t)+r(-.038,.036)))}
     },tone,Life.matte);
     for(let j=0;j<18;j++){
       const a=r(0,TAU),k=r(.012,.066);
       sweets.ell(at(cx+sin(a)*k,y+.068*Math.sqrt(1-(k/.078)**2),cos(a)*k),[.0031*size,.0027*size,.006*size],shade(tone,r(.5,.87)),Life.matte,6,4,[.1,a,.14])
     }
   };
   scoop(0,.245,tint);
   if(swirl){
     const pts=Array.from({length:54},(_,i)=>{
       const t=i/53,a=TAU*3.5*t,w=.058*(1-t);
       return at(w*sin(a),.238+.158*t,w*cos(a))
     });
     sweets.tube(pts,t=>size*(.034-.012*t)*(1-t**8)+.00011,0xffeed1,Life.matte,9)
   }else{
     scoop(.009,.344,second);
     for(let j=0;j<8;j++){
       const a=r(0,TAU),k=r(.003,.011)*size;
       sweets.ell(at(.068*sin(a),.315,.069*cos(a)),[k,.7*k,k],shade(second,r(.84,1.07)),Life.matte,8,5)
     }
   }
 }
 for(let i=0;i<4;i++){
   const X=right-.934+i*.31,z=1.391;
   b.rod([X,5.09,z],[X,5.119,z],.102,steel,.097,16,true);
   rod([X,5.111,z-.081],[X,5.31,z-.081],.009,steel);
   const pts=Array.from({length:17},(_,j)=>[X+.065*sin(TAU*j/16),5.278,z+.065*cos(TAU*j/16)]);
   sweets.tube(pts,.0044,steel,Life.metal,7);
   cone(X,5.114,z,1.15,[0x784130,0xb4cd71,0xd78267,0xf5dab2][i],[0xe5b574,0xffc063,0xeaa5aa,cream][i],i===3)
 }
 // Twin soft-serve machines, taps, cup dispensers and napkins.
 for(let j=0;j<2;j++){
   const X=right-.773+j*1.103;
   box(X,5.552,.71,.875,.94,.514,steel);
   box(X,5.521,.986,.772,.754,.054,dark);
   box(X,5.221,1.015,.807,.052,.366,steel);
   for(const s of [-1,0,1]){
     const u=X+s*.21;
     box(u,5.667,1.037,.138,.196,.139,cream);
     rod([u,5.657,1.121],[u,5.871,1.198],.023,dark);
     oval([u,5.87,1.198],.041,.044,.041,0x282621);
     b.rod([u,5.559,1.071],[u,5.466,1.071],.044,steel,.022,10,true)
   }
 }
 for(let j=0;j<3;j++)for(let i=0;i<9;i+=j===2?2:1){
   const X=right+.651+.24*j,h=5.101+.028*i;
   b.rod([X,h,1.417],[X,h+.108,1.417],.057,cream,.074,12,true);
   b.rod([X,h+.062,1.417],[X,h+.079,1.417],.069,j===1?red:navy,.072,12)
 }
 // Freestanding flavour board, with the short flavours on individual lines.
 const X=x+.79;
 box(X,4.923,1.717,.993,1.405,.063,cream);
 for(const s of [-1,1]){
   box(X+s*.463,4.94,1.715,.059,1.514,.071,cream);
   rod([X+s*.461,5.638,1.686],[X+s*.461,4.19,1.044],.037,cream)
 }
 paint(X,4.94,1.76,.914,1.297,(g,h)=>{
   g.fillStyle='#fdf8ed';g.fillRect(0,0,1000,h);
   g.fillStyle='#233f6c';g.fillRect(36,40,928,178);
   write(g,'TIMOTHY’S',172,132,'#fff6d8',true);write(g,'GELATO FLAVOURS',334,94,'#173d62');
   g.fillStyle='#a6343b';g.fillRect(53,361,895,10);
   flavours.forEach(([name],i)=>{
     g.fillStyle=i%2?'#a6343b':'#173d62';g.font='bold 56px Arial,sans-serif';g.textAlign='left';
     g.fillText('•  '+name,72,451+79*i)
   })
 });
 // A hanging cone and bracket mark the gelato window.
 rod([x-3.89,6.61,.37],[x-3.89,6.61,1.283],.025,navy);
 rod([x-3.89,6.593,1.274],[x-3.89,6.292,1.274],.009,steel);
 cone(x-3.89,5.546,1.274,1.94,0xeaa464,0xe497a7);
 for(let j=0;j<sweets.position.length;j+=3){
   sweets.position[j]-=x;sweets.position[j+1]-=5.3;sweets.position[j+2]-=1
 }
 const display=new T.Group();decor.add(display);display.position.set(x,5.3,1);
 sweets.build(display,U,{distance:12,minSize:.023})
}
