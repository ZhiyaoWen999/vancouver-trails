// Pacific Voyager. All fittings below are in the liner's own moving frame.
// Furniture faces the pools, leaving the outer promenades open. No lit
// billboard substitutes for the view from the forward observation room.
function bcSunDeck(S,ship,g,y,shades){
 const cream=0xf4efe0,teak=0x9e6338,steel=0xafc2ca,navy=0x194359;
 const contacts=S.contactSheet(ship);
 const detail=S.group(0,0,0,0,ship),fine=S.batch();
 // The teak floor tops out 4.5 mm above y.
 const shade=(x,z,w,d,a)=>contacts(x,y+.018,z,w,d,a);
 function recliner(x,z,s,i){
   const seat=(u,h,t)=>[x+u,y+h,z+s*t];
   const height=.38+.19*hash(i,8),c=i%4===0?0xd1e3dc:i%2?0x275971:0x337186;
   shade(x,z,.95,1.67,.47);
   // Back, seat and underside of the folded canvas.
   g.use().box(x,y+.366,z-.206*s,.68,.103,1.287,c);
   const P=(u,p,h=0)=>seat(u,.384+p*height+h,.383+.653*p);
   for(const k of [-1,1]){
     g.quad(P(k*.338,0,-.052),P(k*.338,1,-.052),P(k*.338,1,.039),P(k*.338,0,.039),c);
     g.quad(P(-.338,0,k*.045),P(-.338,1,k*.045),P(.338,1,k*.045),P(.338,0,k*.045),c);
     g.use('alloy').rod(seat(k*.355,.313,-.87),seat(k*.355,.313,.87),.028,steel,.028,4);
     g.rod(P(k*.354,0),P(k*.354,1),.033,steel,.033,4);
     g.rod(seat(k*.33,.305,.84),P(k*.33,.517),.026,steel,.026,4);
     for(let t of [-.66,.644])g.rod(seat(k*.313,.006,t*1.11),seat(k*.313,.317,t),.03,steel,.03,4);
     g.use().box(x+k*.34,y+.482,z+s*.13,.052,.049,.64,teak);
     for(let t of [-.15,.41])fine.use('alloy').rod(seat(k*.34,.326,t),seat(k*.34,.481,t),.013,steel,.012,4)
   }
   g.use().quad(P(-.34,1,-.05),P(-.34,1,.041),P(.34,1,.041),P(.34,1,-.05),c);
   for(const t of [-.61,-.41,-.21,-.01,.19])fine.use().box(x,y+.42,z+s*t,.659,.004,.008,navy);
   if(i%3!==1){
     // A rolled towel on a loose folded towel with a woven blue edge.
     fine.use().box(x,y+.449,z-.552*s,.57,.052,.397,cream);
     for(const t of [.395,.426,.679])fine.box(x,y+.478,z-t*s,.574,.006,.012,0x366279);
     fine.rod(seat(-.252,.538,-.507),seat(.252,.538,-.507),.071,cream,.071,12,true);
     for(let h of [-.257,.257])fine.rod(seat(h,.538,-.507),seat(h*1.018,.538,-.507),.019,0xb0a995,.024,7,true)
   }
 }
 function parasol(x,z,c){
   const p=(u,r,h)=>[x+cos(u)*r,y+h,z+sin(u)*r];
   g.use('alloy').rod([x,y,z],[x,y+2.84,z],.044,steel,.034,9,true);
   g.rod([x,y+.005,z],[x,y+.091,z],.336,steel,.241,12,true);
   // Sewn canvas panels, scalloped valance, finial and under-canopy ribs.
   for(let j=0;j<12;j++){
     const a=j*TAU/12,b=a+TAU/12,mid=(a+b)/2,colour=j%2?c:cream;
     for(const [l,h,d,e] of [[a,mid,0,.057],[mid,b,.057,0]]){
       const A=p(l,1.694,2.151+d),B=p(h,1.694,2.151+e);
       g.use('sail').tri([x,y+2.709,z],A,B,colour);
       g.quad(A,B,p(h,1.694,2.037+e),p(l,1.694,2.037+d),colour)
     }
     fine.use('alloy').rod(p(a,.027,2.68),p(a,1.679,2.135),.014,steel,.014,4);
     fine.rod(p(a,.025,1.944),p(a,.86,2.388),.012,steel,.013,4)
   }
   g.use().rod([x,y+2.702,z],[x,y+2.839,z],.126,c,.033,8,true);
   shade(x+.38,z+1.03,2.75,2.55,.39)
 }
 for(const s of [-1,1]){
   g.use('cedar').box(-12,y+1.214,s*14.51,192,.076,.115,teak);
   for(let i=0;i<24;i++){
     const x=-43+i*3.64;
     // Two alternating clusters and one wider access gap outside the cafe.
     if(i===12||i===13)continue;
     for(const l of [-1,1])recliner(x+l*.725,8.22*s,s,i+(l+1)*13);
     if(i%4===1)parasol(x,s*6.86,shades[(s===1?6:0)+Math.floor(i/4)]);
     if(i%3!==0){
       const z=8.31*s;
       fine.use().box(x,y+.485,z,.415,.067,.495,cream);
       for(let k of [-1,1])fine.box(x+k*.162,y+.261,z,.033,.453,.392,cream);
       shade(x,z,.53,.57,.41);
       if(i%3===1)bcDrink(fine,x,y+.523,z,i)
     }
   }
   for(let x of [-27,20]){
     g.use('cedar').box(x,y+.293,s*4.294,23.99,.093,.373,teak);
     g.use().box(x,y+.32,s*4.104,23.43,.088,.073,cream);
     // Lane-edge ceramic mosaic and three stripes on the pool step.
     for(const k of [-1,1])g.box(x+k*11.783,y+.312,0,.33,.061,8.624,cream);
     for(let j=0;j<99;j++)fine.use().box(x-11.31+j*.231,y+.314,s*4.057,.222,.065,.087,j%4===0?0x338b98:0x15537b);
     for(const offset of [-9.82,9.82]){
       const u=x+offset;
       for(let k of [-1,1]){
         const X=u+k*.287,h=y+.681;
         g.use('alloy').rod([X,y+.339,s*4.282],[X,h+.316,s*4.282],.036,steel,.036,6);
         for(let j=0;j<11;j++){
           const p=i=>[X,h+.316+.255*sin(i*PI/11),s*(4.017+.266*cos(i*PI/11))];
           g.rod(p(j),p(j+1),.037,steel,.037,5)
         }
         g.rod([X,h+.316,s*3.752],[X,y+.271,s*3.752],.037,steel,.037,6)
       }
       for(let k=0;k<2;k++)g.use('alloy').rod([u-.284,y+.49+k*.255,s*3.752],[u+.284,y+.49+k*.255,s*3.752],.028,steel,.028,5)
     }
   }
 }
 // Spa pools and radial teak surrounds between the two swimming pools.
 for(const [x,z] of [[-8.174,-1.783],[2.57,1.575]]){
   g.use().rod([x,y,z],[x,y+.79,z],2.65,cream,2.681,36,true);
   g.use('water').rod([x,y+.79,z],[x,y+.878,z],2.488,0x239ca7,2.506,36,true);
   for(let j=0;j<48;j++){
     const p=(u,h,r)=>[x+r*cos(TAU*u/48),y+h,z+r*sin(TAU*u/48)];
     g.use('cedar').quad(p(j,.88,2.482),p(j,.88,2.739),p(j+1,.88,2.739),p(j+1,.88,2.482),j%2?0x976946:0xb17a51);
     g.quad(p(j,.88,2.739),p(j,.756,2.739),p(j+1,.756,2.739),p(j+1,.88,2.739),teak)
   }
   for(const k of [-1,1])g.use('alloy').rod([x+.351*k,y+.803,z+2.59],[x+.351*k,y+1.299,z+2.61],.048,steel,.048,6);
   shade(x,z,4.32,4.17,.48)
 }
 S.mount(fine,detail,true);
 S.animations.push((_,st)=>{detail.visible=st.ride?.id==='ship'&&!st.ride.lounge});
 contacts.finish()
}
function bcDrink(g,x,y,z,i){
 const c=i%2?0xe69832:0xad4254;
 g.use().rod([x,y,z],[x,y+.152,z],.036,c,.055,9,true);
 g.use('alloy').rod([x,y+.151,z],[x,y+.159,z],.057,0xf3ead7,.057,8,true);
 g.use().rod([x+.008,y+.111,z],[x+.057,y+.251,z],.004,0xefcda2,.004,4);
 g.rod([x-.028,y+.144,z-.05],[x-.026,y+.144,z-.041],.033,0xe9bd38,.033,9,true)
}


// An original public lounge, inspired by the raked panoramic windows on
// Alaska cruise ships. The ship moves, so all windows, tables and contacts
// use deck coordinates. Only the occupied room needs its small fittings.
function bcObservationLounge(S,ship,g,y,ivory){
 const glass=S.batch(),room=S.group(0,0,0,0,ship),b=S.batch();
 const shadow=S.contactSheet(room),brass=0xc39556,wood=0x79462a,cream=0xf4dfb8;
 const trim=0x23383f,night=0x123743,forest=0x22636a;
 // The sloping windows hold the same mullions seen from the quayside.
 g.use().box(62,y+5.096,0,21,1.808,14,ivory);

 for(const side of [-1,1]){
   g.use().box(62,y+.204,side*6.556,21,.408,.89,ivory);
   const outward=(u,h)=>[u,y+h,side*(6.253+.747*clamp((h-.4)/3.83))];
   for(let i=0;i<11;i++){
     const a=51.5+21*i/11,c=a+21/11;
     glass.use('glass',i*.37).quad(outward(a,.39),outward(c,.39),outward(c,4.23),outward(a,4.23),0x214353);
     g.use().rod(outward(a,.37),outward(a,4.29),.085,ivory,.092,4);
     g.use('alloy').rod(outward(a,1.201),outward(c,1.201),.021,0x968979,.021,4)
   }
   g.use().rod(outward(72.5,.37),outward(72.5,4.29),.097,ivory,.098,4);
   g.use('cedar').box(62,y+.47,side*6.357,20.86,.154,.827,wood);
   g.use().box(62,y+.449,side*6.809,20.86,.041,.157,cream);
   g.box(62,y+4.035,side*6.74,21,.334,.532,0xae8160);
   g.use('lamp',.21).box(62,y+3.94,side*6.384,20.85,.067,.063,0xffcd88)
 }
 // The forward doors remain closed. The room looks over the water on
 // either side, and the forward end has a mural of the North Shore.
 for(const x of [51.51,72.49]){
   g.use().box(x,y+2.148,0,.119,4.29,13.96,0xc7aa84);
   const offset=x<62?-.068:.068;
   bcWindows(g,[x+offset,y+.464,-6.03],[x+offset,y+.464,6.03],3.6,1,7,0x223f50,.16)
 }
 const panes=S.mount(glass,ship,true);
 const carpet=S.signs.paint('voyager-rug',448,448,(ctx,w,h)=>{
   ctx.fillStyle='#a58265';ctx.fillRect(0,0,w,h);
   for(let n=0;n<4;n++)for(let m=0;m<4;m++){
     ctx.save();ctx.translate((n+.5)*112,(m+.5)*112);ctx.rotate(((n+m)%2)*PI*.5);
     const hues=['#97795b','#596968','#9e674b','#b29875','#566c70','#c4a475'];
     for(const s of [-1,1])for(let j=0;j<5;j++){
       ctx.strokeStyle=hues[(m+n+j)%6];ctx.lineWidth=j%2?11:5;
       ctx.beginPath();ctx.moveTo(-43,s*(54-j*10));ctx.lineTo(10,s*(16-j*2));ctx.lineTo(47,s*(53-j*10));ctx.stroke()
     }
     ctx.fillStyle='#716858';ctx.fillRect(-55,-56,2,112);
     ctx.restore()
   }
 });
 b.use('print',.098);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const x=51.549+i*3.488,z=-6.15+j*3.075;
   b.tile([x,y+.024,z],[x+3.49,y+.024,z],[x+3.49,y+.024,z+3.076],[x,y+.024,z+3.076],0xddd5c9,carpet)
 }
 // Inset the aisle with a woven border and two brass-coloured threads.
 for(const z of [-3.341,1.673]){
   b.use().box(62,y+.027,z,20.82,.002,.109,0x344e4b);
   for(let k of [-1,1])b.box(62,y+.027,z+.071*k,20.82,.002,.019,0xcba567)
 }
 function shade(x,z,w,d,a=.51,angle=0){shadow(x,y+.037,z,w,d,a,angle)}
 function disc(x,h,z,r,d,c,m='paint',n=14){
   b.use(m).rod([x,y+h,z],[x,y+h+d,z],r,c,r,n,true)
 }
 // Slats, cove lights and hand-finished window piers.
 b.use().box(62,y+4.063,0,20.947,.206,13.44,0x564332);
 for(let j=0;j<86;j++)b.use('cedar').box(51.746+j*.238,y+3.93,0,.186,.114,13.087,0xb38a5e);
 for(const s of [-1,1]){
   b.use('cedar').box(62,y+3.86,s*5.937,20.81,.182,.938,0x875331);
   b.use('lamp',.594).box(62,y+3.796,s*5.462,20.81,.062,.072,0xffc686);
   b.use().box(62,y+.286,s*6.123,20.88,.467,.28,0x916246);
   for(const x of [53.07,57.12,61.02,65.16,69.31]){
     disc(x,3.819,2.16*s,.149,.043,brass,'alloy');
     b.use('lamp',.593).ell(x,y+3.821,2.16*s,.108,.057,.108,0xffdd94,10,5)
   }
   for(const x of [54.03,69.738]){
     const z=s*3.92;
     disc(x,.04,z,.178,3.805,ivory);
     for(const [h,d] of [[.074,.208],[3.512,.202]])disc(x,h,z,.192,d,brass,'alloy');
     shade(x,z,.465,.49)
   }
 }
 // Low oval seats with separate cushions, welt piping, back and arms.
 function chair(x,z,rot,cloth,rim){
   const P=bcFrame(x,z,rot);
   shade(x,z,.88,.862,.66,rot);
   for(const k of [-1,1])for(const n of [-1,1])b.use('cedar').rod(P(k*.286,y+.033,n*.293),P(k*.243,y+.384,n*.26),.032,trim,.048,4);
   b.use().ell(x,y+.383,z,.419,.146,.406,cloth,16,7,rot);
   const shell=(u,t,d)=>{
     const a=(u-.5)*3.67,h=.41+t*(.571-.231*Math.abs(2*u-1)**3);
     return P((.396+d+t*.046)*sin(a),y+h,(.336+d+t*.11)*cos(a))
   };
   b.patch(15,5,(u,t)=>shell(u,t,.036),rim);
   b.patch(15,5,(u,t)=>shell(u,t,-.029),cloth);
   b.patch(15,2,(u,t)=>shell(u,1,.036-t*.065),rim);
   for(let j of [0,1])b.quad(shell(j,0,-.029),shell(j,1,-.029),shell(j,1,.036),shell(j,0,.036),rim);
   for(let j=0;j<15;j++)b.rod(shell(j/15,1,.008),shell((j+1)/15,1,.008),.011,cream,.011,4)
 }
 function coffee(x,h,z){
   disc(x,h,z,.097,.008,ivory);
   b.use().rod([x,y+h+.01,z],[x,y+h+.092,z],.039,ivory,.052,11,true);
   disc(x,h+.092,z,.044,.002,0x623c29);
   const p=i=>[x+.047+.029*sin(i*PI/8),y+h+.053+.028*cos(i*PI/8),z];
   for(let i=0;i<8;i++)b.rod(p(i),p(i+1),.006,ivory,.006,4)
 }
 function table(x,z,j){
   shade(x,z,.68,.63);
   disc(x,.04,z,.216,.042,trim);
   disc(x,.069,z,.041,.496,brass,'alloy');
   disc(x,.532,z,.346,.066,wood,'cedar',24);
   disc(x,.599,z,.351,.018,cream,'paint',24);
   if(j%2)coffee(x-.116,.618,z+.041);else bcDrink(b,x,y+.617,z,j+1);
   b.use().box(x+.121,y+.631,z-.071,.147,.026,.231,night,.19);
   b.box(x+.15,y+.648,z-.065,.026,.005,.162,0xe7b05b,.19)
 }
 for(let j=0;j<5;j++){
   const x=55.14+j*3.458,z=-4.98;
   table(x,z,j);
   const cloth=j%2?0xf3d7ad:0x326677,rim=j%2?wood:0x0d374c;
   chair(x-.723,z+.238,.928,cloth,rim);chair(x+.723,z+.281,-1.028,cloth,rim)
 }
 for(const x of [54.651,69.254]){
   table(x,5.116,2);
   chair(x-.821,5.241,2.056,0xdba77c,wood);
   chair(x+.821,5.23,-2.056,0xdba77c,wood)
 }
 // Wraparound timber espresso bar, brass foot rail and a backlit bottle wall.
 const barX=62.13;
 b.use('cedar').box(barX,y+.576,3.668,8.51,1.129,.91,wood);
 b.use().box(barX,y+1.158,3.668,8.91,.091,1.294,cream);
 b.use('lamp',.19).box(barX,y+1.077,3.166,8.38,.032,.086,0xffbc62);
 for(let j=0;j<45;j++)b.use('cedar').box(58.018+j*.187,y+.586,3.202,.139,.926,.105,j%4?0x93572c:0x935d39);
 b.use('alloy').rod([57.958,y+.213,3.04],[66.29,y+.213,3.04],.034,brass,.034,6);
 shade(barX,3.41,7.213,1.335,.781);
 b.use('cedar').box(barX,y+1.619,5.864,7.95,3.218,.54,0x61402c);
 for(let h of [.931,1.563,2.215]){
   b.box(barX,y+h,5.453,8.094,.084,.596,wood);
   b.use('lamp',.426).box(barX,y+h+.056,5.517,7.931,.035,.058,0xfebe68);
   for(let i=0;i<28;i++){
     if(hash(i,h)<.183)continue;
     const x=58.427+i*.272,t=.228+.102*hash(i+15,h);
     const c=[0x1e6252,0x8b4724,0x37252b,0x587f84,0x976031][i%5];
     b.use('paint',.66).rod([x,y+h+.047,5.367],[x,y+h+t,5.367],.071,c,.061,6);
     b.rod([x,y+h+t,5.367],[x,y+h+t+.106,5.367],.044,c,.025,6,true);
     b.use().box(x,y+h+.148,5.296,.087,.091,.016,i%2?0xf2d395:0xe6e9d5)
   }
 }
 for(let i=0;i<7;i++){
   const x=58.618+i*1.172;
   disc(x,.043,2.528,.231,.047,trim);
   disc(x,.071,2.528,.044,.627,brass,'alloy');
   disc(x,.666,2.528,.238,.104,forest);shade(x,2.53,.57,.54);
   if(i===1||i===6)coffee(x,1.204,3.459);
   if(i===2||i===5)bcDrink(b,x,y+1.204,3.331,i)
 }
 // Chrome group heads, espresso cups, a bean hopper and a pastry case.
 const machine=63.128;
 b.use('alloy').box(machine,y+1.273,3.761,1.138,.112,.549,0x95adb1);
 b.box(machine,y+1.452,3.949,1.121,.433,.187,0x56686d);
 b.use().box(machine,y+1.731,3.758,1.142,.232,.539,0x12515a);
 b.use('alloy').box(machine,y+1.639,3.723,1.154,.046,.59,0xabb7b6);
 for(let i=0;i<3;i++){
   const u=machine+(i-1)*.308;
   disc(u,1.494,3.664,.063,.128,0xc1cbcb,'alloy');
   b.use().rod([u,y+1.541,3.635],[u-.133,y+1.542,3.466],.015,trim,.027,5);
   coffee(u,1.332,3.668);
   for(let k=0;k<2;k++)coffee(u,1.846+k*.096,3.76);
   b.use('lamp',.358).box(u,y+1.762,3.484,.085,.025,.017,0xfbe6ae)
 }
 for(let u of [62.278,63.939]){
   disc(u,1.207,3.729,.108,.319,trim);
   b.use('alloy').rod([u,y+1.514,3.729],[u,y+1.746,3.729],.069,0x79553a,.108,9,true);
   disc(u,1.745,3.729,.113,.023,trim)
 }
 for(let i=0;i<2;i++){
   const h=1.245+i*.188;
   b.use('alloy').box(58.874,y+h,3.648,1.267,.028,.556,brass);
   for(let k=0;k<5;k++){
     const u=58.382+k*.236;
     b.use().ell(u,y+h+.062,3.607,.096,.061,.066,i?0xc9974b:0x955029,9,5,-.26);
     for(let j=-1;j<2;j++)b.ell(u+.036*j,y+h+.097,3.609,.009,.024,.055,0xedc084,7,4,-.32)
   }
 }
 for(const u of [58.256,59.492])for(const z of [3.39,3.898])disc(u,1.202,z,.012,.369,brass,'alloy',4);
 b.use('cedar').box(58.87,y+1.582,3.645,1.296,.048,.599,wood);
 for(let x of [58.473,60.283,62.141,64.186,65.956]){
   disc(x,2.64,3.605,.016,1.181,trim);
   disc(x,2.55,3.605,.075,.132,brass,'alloy');
   b.use('lamp',.537).ell(x,y+2.389,3.605,.179,.214,.179,0xffd996)
 }
 S.sign(b,'P A C I F I C     •     V O Y A G E R',barX,y+3.05,5.517,6.58,.454,PI,'#183740','#f8da94',.71);
 // End panels, reading lamps, a framed panorama and potted kentia palms.
 const mural=S.signs.paint('north-shore-panorama',792,266,(c,w,h)=>{
   const sky=c.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,'#315263');sky.addColorStop(.61,'#e8c194');sky.addColorStop(.99,'#356075');
   c.fillStyle=sky;c.fillRect(0,0,w,h);c.beginPath();c.arc(292,103,63,0,TAU);c.fillStyle='#f4d593';c.fill();
   for(let i=0;i<4;i++){
     c.beginPath();c.moveTo(0,h);
     for(let t=0;t<=w;t+=4)c.lineTo(t,h*.33+37*i+25*sin(t*.018+i)+19*cos(t*.041+i*4.21)+8*hash(t,i));
     c.lineTo(w,h);c.fillStyle=['#8a8170','#b1784b','#42626a','#1b3640'][i];c.fill()
   }
 });
 for(let s of [-1,1]){
   const x=s*10.36+62;
   b.use('cedar').box(x,y+2.06,0,.067,2.07,5.83,wood);
   b.use('alloy').box(x-.041*s,y+2.06,0,.022,1.927,5.69,brass);
   const p=(u,h)=>[x-.066*s,y+h,u];
   b.use('print',.164).tile(p(-2.768,1.17),p(2.768,1.17),p(2.768,2.953),p(-2.768,2.953),0xeeeadd,mural);
   for(const k of [-1,1]){
     const px=x-s*.789,z=3.642*k;
     shade(px,z,.68,.657);
     b.use().rod([px,y+.031,z],[px,y+.656,z],.21,0xd4b077,.318,16,true);
     disc(px,.659,z,.299,.022,0x4a3928);
     for(let j=0;j<24;j++){
       const a=j*2.4,H=1.156+.952*hash(j,49),l=.316+.35*hash(13,j);
       b.use('leaf').patch(2,8,(u,t)=>{
         const d=l*t,w=sin(t*PI)*.092*(2*u-1);
         return [px+d*cos(a)+w*sin(a),y+.684+H*(1.821*t-1.047*t*t)-abs(w)*.35,z+d*sin(a)-w*cos(a)]
       },j%2?0x286942:0x648541)
     }
   }
 }
 // Only the one cabin batch needs interior lighting. Use deck-space
 // coordinates so pools of light move with the liner, even after dark.
 const furniture=S.mount(b,room,true);
 const interior=`
   vec3 local=cabinP-vec3(62.,45.36,0.);
   float spotX=mod(local.x+2.985,4.04)-2.02;
   float spotZ=abs(local.z)-2.16;
   float spots=exp(-.412*(spotX*spotX+spotZ*spotZ));
   float cove=exp(-.97*abs(abs(local.z)-5.85))*.28;
   vec2 barLight=vec2(max(abs(local.x)-4.07,0.),local.z-3.6);
   float bar=exp(-.334*dot(barLight,barLight));
   float lamp=.131+.32*spots+cove+.29*bar;
   vec3 warm=vec3(1.,.756,.49)*lamp;
   color=mix(color,color*.56+base*(warm+.144),dark);
   color+=base*warm*.217*(1.-dark);
 `;
 furniture.material=S.keep(new T.ShaderMaterial({side:T.DoubleSide,uniforms:S.paint.uniforms,
   vertexShader:'varying vec3 cabinP;\n'+S.paint.vertexShader.replace('void main(){','void main(){cabinP=position;'),
   fragmentShader:'varying vec3 cabinP;\n'+S.paint.fragmentShader.replace('color=grade(color,range,wp.y);',
     'color=grade(color,range,wp.y);'+interior)
 }));
 shadow.finish();room.visible=false;
 S.animations.push((_,st)=>{
   room.visible=st.ride?.id==='ship'&&!!st.ride.lounge;
   panes.visible=!room.visible
 })
}
