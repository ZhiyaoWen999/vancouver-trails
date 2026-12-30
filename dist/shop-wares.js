function shopDisplays(tools,village,decor){
 const {batch,b,frame,glass,oak,gold,lit,ink,black,ivory,cream,brass,walnut,print,tag,turn,tube,rng}=tools;
 const drawer={object:new T.Group(),open:false};decor.add(drawer.object);
 const art=stevestonPrints(tools),glaze=batch('GLAZE'),sphere=new T.SphereGeometry(1,12,9);
 const palette=[0x983b32,0x263c4c,0x594244,0xd3ae68,0x305654,0x31332e,0x738476,0xb37349,0x7c2b46,0xe7d89f,0xc78775,0x496580];
 const color=i=>palette[(i+palette.length)%palette.length];
 const chest=0x895435,paper=0xf2e8ce,night=0x1c292e,blue=0x254d7d;
 function bench(x,y,z,a=0){
   const cs=cos(a),sn=sin(a);
   const pt=(X,Y,Z)=>[x+X*cs+Z*sn,y+Y,z-X*sn+Z*cs];
   const box=(m,X,Y,Z,w,h,d,c)=>m.box(...pt(X,Y,Z),w,h,d,c,-a);
   const label=(f,X,Y,Z,w,h,angle=0)=>f(...pt(X,Y,Z),w,h,a,angle);
   const spin=(g,X,Y,Z,profile,c,n=16)=>turn(g,...pt(X,Y,Z),profile,c,n);
   const ball=(g,X,Y,Z,w,h,d,c)=>g.addGeometry(sphere,...pt(X,Y,Z),a,w,h,d,c);
   const path=(g,p,r,k,n)=>tube(g,p.map(q=>pt(...q)),r,k,n);
   const wire=(g,p,q,r,k,n=4)=>g.rod(pt(...p),pt(...q),r,k,r,n);
   const on=(u,v,w,angle=0)=>bench(...pt(u,v,w),a+angle);
   return {pt,box,label,spin,ball,path,wire,on}
 }
 function mount(o,f,x,y,z,w,h,c=walnut){
   o.box(oak,x,y,z,w,h,.037,c);o.box(gold,x,y,z+.019,w-.018,h-.018,.008,brass);
   o.box(b,x,y,z+.024,w-.029,h-.029,.007,ivory);o.label(f,x,y,z+.03,w-.053,h-.053)
 }
 function tin(o,x,y,z,i,s=1){
   const c=i%3===1?0x343733:0x20201f;
   o.box(glaze,x,y+.084*s,z,.105*s,.164*s,.095*s,c);
   o.box(glaze,x,y+.161*s,z,.11*s,.021*s,.099*s,0x202223);
   o.box(gold,x,y+.15*s,z,.106*s,.003*s,.098*s,brass);
   o.label(art.tea[i%8],x,y+.089*s,z+.0487*s,.073*s,.117*s)
 }
 function journal(o,x,y,z,w,h,i){
   const c=color(i);
   o.box(b,x,y+h*.5,z,w,h,.042,c);o.box(b,x,y+h*.508,z-.003,w-.009,h-.014,.032,paper);
   o.box(b,x,y+h*.5,z+.019,w,h,.006,c);
   o.box(b,x+w*.371,y+h*.5,z+.024,.006,h+.003,.006,shade(c,.61));
   o.box(gold,x-w*.439,y+h*.284,z+.024,.004,.035,.004,brass);
   if(i%2===0)o.label(tag('NOTEBOOK','D O T T E D','#efe7d6','#30302c'),x-w*.035,y+h*.265,z+.026,w*.85,h*.191)
 }
 function folio(o,x,y,z,i,count){
   for(let j=0;j<count;j++){
     const d=o.on(x,y+j*.032,z,rng(-.046,.04));
     d.box(b,0,.016,0,.194,.032,.251,color(i+j));
     d.box(b,.011,.016,0,.18,.021,.244,paper);
     d.box(b,.057,.023,0,.007,.021,.254,0x433328);
     d.box(b,-.073,.016,.127,.011,.011,.042,color(i+3))
   }
 }
 function fountain(o,x,y,z,s,c,dx=0,dz=0,nib=false){
   // Each barrel, converter band, rolled clip and split nib is separate.
   const p=t=>[x+t*dx*s,y+t*Math.sqrt(max(0,1-dx*dx-dz*dz))*s,z+t*dz*s];
   const line=(g,p1,p2,r,k,end=r)=>g.rod(o.pt(...p(p1)),o.pt(...p(p2)),r*s,k,end*s,14,true);
   line(glaze,0,.017,.004,c,.007);
   line(glaze,.017,.083,.007,c,.008);
   line(gold,.022,.024,.0074,brass);line(gold,.076,.081,.0087,brass);
   if(nib){
     line(glaze,.081,.109,.007,0x202027,.0057);
     line(gold,.106,.109,.0066,brass);
     line(gold,.109,.115,.0048,brass,.0068);line(gold,.115,.131,.0068,brass,.00068);
     const cut=t=>{const a=p(t);a[2]+=(.132-t)*.423*s;return a};
     o.wire(b,cut(.115),cut(.13),.00047*s,ink);
     return
   }
   line(glaze,.081,.142,.009,c,.0071);
   line(gold,.141,.143,.0075,brass);
   const q=(t,h)=>{const m=p(t);m[2]+=h*s;return m};
   o.path(gold,[q(.14,.006),q(.138,.011),q(.099,.013),q(.095,.0097)],.00127*s,brass,5)
 }
 function bottle(o,x,y,z,i,s=1){
   const c=color(i);
   o.box(glaze,x,y+.031*s,z,.066*s,.057*s,.054*s,shade(c,.46));
   o.spin(glaze,x,y+.056*s,z,[[0,.025*s],[.009*s,.019*s],[.018*s,.019*s],[.0181*s,0]],night,12);
   o.box(glaze,x,y+.004*s,z,.069*s,.009*s,.057*s,0x554f4a);
   o.spin(gold,x,y+.069*s,z,[[0,.021*s],[.005*s,.021*s],[.006*s,0]],brass,12);
   o.label(tag('INK', '', '#f4eddd','#2f2924'),x,y+.032*s,z+.0277*s,.053*s,.028*s);
   o.box(b,x,y+.014*s,z+.0278*s,.053*s,.006*s,.002,c)
 }
 function tray(o,x,y,z,i,w=.466){
   o.box(oak,x,y+.017,z,w,.036,.254,walnut);
   o.box(b,x,y+.035,z,w-.014,.006,.236,0x262422);
   for(let j=0;j<10;j++){
     const a=x+(j-4.5)*(w-.03)/10;
     o.box(b,a-.018,y+.041,z,.007,.009,.228,0x4c4741);
     fountain(o,a,y+.045,z+.089,1.32,color(i+j),0,-.9985,j%3===0)
   }
 }
 function penCup(o,x,y,z,i){
   o.spin(glaze,x,y,z,[[0,.044],[.02,.051],[.106,.05],[.109,.047],[.103,.042],[.074,.039],[.072,0]],color(i),16);
   o.spin(gold,x,y,z,[[.098,.051],[.103,.051]],brass);
   for(let j=0;j<8;j++){
     const a=j*2.4;
     o.wire(glaze,[x,y+.055,z],[x+.056*cos(a),y+rng(.153,.218),z+.056*sin(a)],.0041,color(i+j),4)
   }
 }
 function cardRack(o,x,y,z,start,n=6,rows=3){
   const w=n*.159+.016;
   for(let j=0;j<rows;j++){
     const h=y+.131*j,d=z-.098*j;
     o.box(oak,x,h+.017,d,w,.034,.118,chest);
     o.box(oak,x,h+.096,d-.044,w,.162,.016,walnut);
     for(let i=0;i<n;i++){
       const u=x+.159*(i-(n-1)*.5);
       o.box(b,u,h+.123,d-.003,.14,.187,.046,paper);
       o.label(art.cards[(start+i+3*j)%8],u,h+.126,d+.021,.138,.187)
     }
     o.box(gold,x,h+.055,d+.048,w,.007,.009,brass)
   }
 }
 function pot(o,x,y,z,k,s=1){
   const c=[0x284b6a,0x202120,0xf8efdd,0x68948d,0x352e2c,0xb96637][k%6],japan=k%2===1;
   const profile=(g,p,col,n=26)=>o.spin(g,x,y,z,p.map(([h,r])=>[h*s,r*s]),col,n);
   const vessel=batch(japan?'IRONWARE':'PORCELAIN');
   vessel.pot={k:k%6,s};
   profile(vessel,[[0,.052],[.01,.058],[.013,.069],[.027,.092],[.044,.106],[.066,.116],[.089,.118],[.107,.112],[.121,.103],[.136,.088],[.15,.051],[.152,0]],c,s>1?48:24);
   profile(glaze,[[.146,.068],[.153,.068],[.162,.054],[.168,.034],[.169,0]],c);
   profile(gold,[[.151,.066],[.154,.067]],brass);
   o.ball(glaze,x,y+.18*s,z,.016*s,.013*s,.016*s,c);
   if(japan){
     profile(glaze,[[.031,.096],[.036,.102],[.04,.104]],shade(c,1.22));
     const loop=[];
     for(let j=0;j<=16;j++)loop.push([x-.099*s*cos(PI*j/16),y+.115*s+.16*s*sin(PI*j/16),z]);
     o.path(glaze,loop,.007*s,0x282523,8)
   }else{
     const loop=[];
     for(let j=0;j<=18;j++){
       const a=PI*j/18;
       loop.push([x-s*(.076+.084*sin(a)-.015*cos(a)),y+s*(.091+.05*cos(a)),z])
     }
     o.path(glaze,loop,.0104*s,c,9);
     profile(gold,[[.027,.094],[.03,.097]],brass,24);
     profile(gold,[[.116,.108],[.119,.107]],brass,32);
   }
   const curve=[[.09,.068],[.112,.081],[.133,.094],[.15,.125],[.166,.15],[.188,.162]];
   o.path(glaze,curve.map(([u,v])=>[x+s*u,y+s*v,z]),[.034,.03,.025,.019,.015,.018].map(w=>s*w),c,14);
   o.ball(b,x+s*.188,y+s*.162,z,.009*s,.012*s,.014*s,night)
 }
 function cup(o,x,y,z,c,s=1,tea=false){
   const profile=(g,p,col)=>o.spin(g,x,y,z,p.map(([h,r])=>[h*s,r*s]),col,19);
   profile(glaze,[[0,.055],[.005,.074],[.012,.083],[.016,.080],[.011,.051],[.01,0]],c);
   profile(glaze,[[.009,.033],[.024,.041],[.072,.054],[.089,.053],[.089,.049],[.075,.048],[.024,.033],[.02,0]],c);
   profile(gold,[[.084,.0538],[.087,.0538]],brass);
   profile(glaze,[[.060,.052],[.064,.053]],c===night?brass:blue);
   if(tea)profile(glaze,[[.073,0],[.073,.049]],0x873f18);
   const loop=[];
   for(let j=0;j<=9;j++)loop.push([x+s*(.046+.035*sin(PI*j/9)),y+s*(.055+.025*cos(PI*j/9)),z]);
   o.path(glaze,loop,.0054*s,c)
 }
 function arrangement(o,x,y,z,h=1){
   o.spin(glaze,x,y,z,[[0,.049],[.071,.084],[.134,.081],[.193,.039],[.213,.037]],0x845b3f);
   for(let k=0;k<15;k++){
     const a=2.4*k,d=rng(.067,.219),dx=d*cos(a),dz=d*sin(a),H=rng(.338,.62)*h;
     const t=[x+dx,y+H,z+dz];
     o.path(b,[[x,y+.151,z],[x+dx*.45,y+H*.78,z+dz*.36],t],.0027,0x536341,4);
     o.ball(b,...t,.031,.029,.031,k%3===0?0xd89a21:0xffc242);
     o.ball(b,x+dx*.59,y+H*.773,z+dz*.39,.03,.006,.012,0x5b653f)
   }
 }
 // The left pen display follows the angled bay. The red interurban print,
 // ruby lantern, tea tins and globe light occupy the opposite return.
 const l=bench(-2.604,.911,-.891,.276);
 l.box(oak,0,-.053,0,2.742,.13,.753,0xceaa7b);
 l.box(b,.105,.506,-.239,1.339,1.007,.063,0x141a20);
 l.label(tag('I N K   &   P A P E R','F O U N T A I N   P E N S','#141a20','#f3dcc0'),.105,.806,-.201,1.21,.36);
 for(let k=0;k<10;k++){
   const x=-.407+k*.116;
   l.box(b,x,.185,.05,.112,.353,.106,color(k+2));
   fountain(l,x,.239,.103,2.93,color(k*3+2))
 }
 for(let i=0;i<4;i++)bottle(l,-.81+i*.142,.015,.307,2+i,1.9);
 for(const s of [-1,1]){
   const x=s*1.06;
   l.box(b,x,.069,.041,.358,.138,.39,ink);
   fountain(l,x,.127,.056,s<0?10.64:9.12,s<0?0xad7761:0x827365,0,0,s>0)
 }
 const r=bench(2.577,.944,-.544);
 r.box(oak,0,-.093,-.107,2.835,.188,1.017,0xb88954);
 r.box(oak,0,.525,-.568,2.834,1.102,.082,0xb88747);
 const backOfWindow=bench(2.566,1.41,-1.176,PI);
 for(let i=0;i<4;i++)mount(backOfWindow,art.cards[i+1],(i-1.5)*.58,.031,.0,.381,.517,walnut);
 for(let i of [-1,1]){
   r.box(oak,i*1.328,-.559,-.50,.088,.793,.098,chest);
   l.box(oak,i*1.302,-.556,-.244,.089,.807,.102,chest)
 }
 r.box(oak,0,.078,-.066,.648,.153,.296,ink);
 mount(r,art.tram,0,.647,-.077,1.308,.997,black);
 r.spin(glaze,-.977,.013,.13,[[0,.134],[.052,.146],[.226,.147],[.289,.113],[.329,.05]],0xb72c22,28);
 r.spin(gold,-.977,.013,.13,[[.314,.068],[.372,.069],[.382,.051]],brass);
 r.spin(lit,-.977,.013,.13,[[.385,.048],[.468,.078],[.61,.059],[.641,.048]],0xffcf74);
 r.spin(glaze,-.977,.013,.13,[[.627,.061],[.663,.089],[.719,.048],[.725,0]],ink);
 r.label(tag('1220','','#aa3327','#f9e0bb'),-.977,.157,.278,.192,.078);
 r.box(b,1.013,.173,.081,.539,.338,.356,ink);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)tin(r,.846+i*.159,.345+j*.219,.18-j*.052,j*3+i,1.43);
 const returnBay=bench(.739,.902,-1.041);
 returnBay.box(oak,0,-.06,0,.79,.12,.44,chest);
 for(let i=0;i<4;i++)journal(returnBay,-.272+.187*i,0,0,.172,.224,i+2);

 // Floor-level details seen from the low view at the front of the shop.
 // Dark cotton handles loop over the open tops of the folded kraft bags.
 for(let i=0;i<3;i++){
   const o=bench(1.825+i*.341,.014,-.841-.195*(i%2),-.182+i*.224);
   const c=[0x305550,0xb18a58,0x334654][i],h=[.374,.293,.409][i],w=.276;
   o.box(b,0,.009,0,w,.016,.129,walnut);
   for(const s of [-1,1]){
     o.box(b,s*(w*.5-.004),h*.501,0,.006,h-.006,.135,shade(c,.758));
     o.box(b,0,h*.5,s*.066,w,h,.004,c);
     o.box(b,0,h-.012,s*.063,w-.004,.021,.006,shade(c,.846));
     const handles=Array.from({length:17},(_,j)=>{
       const a=PI*j/16;
       return [.065*cos(a),h-.023+.126*sin(a),s*(.07-.013*sin(a))]
     });
     o.path(b,handles,.0044,0x342c26,6);
     for(const k of [-1,1])o.ball(gold,k*.065,h-.023,s*.069,.007,.007,.003,0xc7924e)
   }
   const mark=tag('N I K A I D O','S T E V E S T O N',['#305550','#b18a58','#334654'][i],'#f4d7a3');
   mark(...o.pt(0,h*.546,-.069),w*.742,.075,PI-.182+i*.224)
 }
 // The water bowl sits beyond the end of the mat, clear of the paws.
 const bowl=bench(1.117,.015,-1.804);
 bowl.spin(gold,0,0,0,[[0,.095],[.009,.096],[.054,.084],[.059,.084],[.06,.078],[.015,.07]],0xb6b0a1,36);
 bowl.spin(b,0,0,0,[[0,.097],[.009,.097]],0x3e4344,30);
 bowl.spin(glaze,0,0,0,[[.043,.076],[.043,0]],0x719291,36);
 for(let s of [-1,1]){
   frontTrim(s<0?-2.637:2.71,s<0?-.425:-.119,s<0?.276:0,s<0?2.843:2.341)
 }
 function frontTrim(x,z,a,w){
   const o=bench(x,0,z,a);
   for(let j=0;j<3;j++)o.box(frame,0,[.086,.17,.202][j],-.135,w,[.157,.021,.032][j],.046,[0xd8cbb4,0xbeaf91,0xe6dbc6][j])
 }
 frontTrim(.717,-.833,0,.771);
 // Aisles and display islands use the same bounds as the walk controller.
 // View from the aisle is along the short dimension of the glass cases.
 function island(kind){
   const {x,z,w,d}=village.fittings[kind],a=x>0?-PI/2:PI/2;
   // The card spinner occupies the first 71 cm of the paper fixture.
   const end=kind==='cards'?.71:0;
   const o=bench(x,0,z-end/2,a),W=d-end,D=w,top=.899;
   for(const X of [-1,1])for(const Z of [-1,1]){
     const u=(W*.5-.083)*X,v=(D*.5-.077)*Z;
     o.box(oak,u,.427,v,.112,.835,.114,walnut);
     o.box(gold,u,.089,v,.117,.136,.118,0xb18858)
   }
   o.box(oak,0,.208,0,W-.05,.103,D-.04,walnut);
   o.box(oak,0,top-.062,0,W,.084,D,0x99603c);
   o.box(oak,0,top-.016,0,W+.035,.036,D+.028,0xab734a);
   o.box(gold,0,top-.033,D*.5+.011,W+.021,.006,.014,brass);
   {
     // Lower open shelf, neat stocks of paper and gift boxes.
     for(let j=0;j<4;j++){
       const u=(j-1.5)*W*.21;
       for(let k=0;k<2+(j%2);k++){
         o.box(b,u,.321+k*.114,.017,min(.39,W*.197),.109,D*.565,k%2?0xbf986d:0x463628);
         o.box(b,u,.351+k*.114,.017,min(.404,W*.202),.032,D*.58,k%2?0xe8c698:0x382b1f);
         o.box(b,u,.305+k*.114,D*.29+.016,.108,.027,.009,ivory)
       }
     }
   }
   return o.on(0,top,0)
 }
 const journals=island('cards'),pens=island('pens'),pots=island('ceramics'),tins=island('tea');
 stationeryCases({...tools,glaze},island('tools'));
 // Journals, greeting cards, small paper goods.
 cardRack(journals,-.401,0,.052,0,5,4);
 for(let j=0;j<3;j++)folio(journals,-.697+j*.235,.005,.372,j*2+4,3+j%3);
 // Upright, overlapping notebooks and refills in shallow pockets. Clear
 // lips and steel dividers leave the backs and the title bands visible.
 for(let j=0;j<3;j++){
   const t=journals.on(.421,j*.139,.126-j*.19);
   t.box(b,0,.053,-.055,.763,.104,.194,0xded8cc);
   t.box(b,0,.245,-.144,.763,.299,.017,ivory);
   t.box(glass,0,.151,.052,.76,.098,.004,ivory);
   t.box(gold,0,.2,.054,.766,.003,.006,0x97a7a8);
   for(let i=0;i<4;i++){
     const x=(i-1.5)*.183;
     for(let k=0;k<2;k++)journal(t,x,.104,-.066+k*.071,.17,.212+.032*(i%3)+.033*j-.019*k,i+5*j+k);
     t.box(b,x,.134,.058,.113,.035,.006,ivory);
     if(i<3)t.box(glass,x+.091,.167,-.032,.005,.149,.176,cream)
   }
 }
 journals.label(tag('JOURNALS','P A P E R   G O O D S'),.387,-.019,.608,.361,.115);
 for(let j=0;j<3;j++)folio(journals,.146+j*.265,.006,.378,11-j*3,j+2);
 // Open sample book and nib test sheet next to velvet-lined pen trays.
 pens.box(b,.571,.014,.258,.601,.017,.441,0x393e33);
 pens.box(b,.571,.031,.264,.491,.031,.34,paper);
 pens.label(art.writing,.571,.0473,.264,.492,.343,-PI/2);
 fountain(pens,.741,.06,.428,1.78,night,.241,-.97);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)tray(pens,-.92+i*.508,.01,.443-j*.267,4+i*3+j);
 for(let j=0;j<2;j++)penCup(pens,1.124-j*.176,.0,.357,3+j);
 for(let j=0;j<3;j++){
   const u=.847-j*.914;
   pens.box(oak,u,.105,-.26,.799,.21,.373,chest);
   pens.box(b,u,.19,-.255,.812,.022,.384,night);
   pens.label(tag(['BOTTLED INK','FOUNTAIN PENS','WRITING TOOLS'][j],['P I L O T','L A M Y','P E N C I L S'][j]),u,.114,-.069,.299,.107);
   for(let k=0;k<6;k++){
     if(j!==1){
       bottle(pens,u-.305+k*.122,.218,-.184,k+2*j,1.36);
       bottle(pens,u-.306+k*.122,.218,-.335,k+2*j+4,1.48)
     }else{
       const a=u-.304+k*.121;
       pens.box(b,a,.243,-.256,.093,.07,.145,ink);
       fountain(pens,a,.268,-.232,2.148,color(4+k),0,-.32,k%2===0)
     }
   }
 }
 pens.label(tag('PENS  &  INK','T R Y   A   N I B'),0,-.028,.611,.327,.106);
 // Tea and ceramics; different profiles distinguish cast iron and porcelain.
 for(let j=0;j<3;j++){
   const x=(j-1)*.69;
   pots.box(oak,x,.066,-.205,.627,.132,.531,walnut);
   pots.box(oak,x,.156,-.205,.566,.051,.502,0xc19562);
   pot(pots,x,.182,-.188,j,1.61);
   pot(pots,x-.045,.01,.273,j+3,1.119);
   cup(pots,x+.191,.008,.425,j===1?night:cream,1.144,true);
   cup(pots,x-.233,.009,.455,j===0?blue:ivory,.986)
 }
 pots.label(tag('TEAWARE','C A S T   I R O N   /   P O R C E L A I N'),.047,-.02,.653,.406,.137);
 for(let j=0;j<3;j++){
   tins.box(oak,-.282,.066+.09*j,-.065-.158*j,1.448,.136+j*.182,.159,shade(chest,.865+j*.085));
   for(let k=0;k<8;k++)tin(tins,-.911+k*.18,.143+j*.183,-.056-j*.158,k+j,1.472)
 }
 for(let i=0;i<4;i++)tin(tins,-.974+i*.187,.009,.265,2*i,1.43);
 pot(tins,.087,.015,.337,1,1.54);cup(tins,.441,.015,.374,paper,1.296,true);
 arrangement(tins,.754,.015,-.29,1.19);
 for(let i=0;i<3;i++)cup(tins,.84,.015,.032+i*.216,i%2?night:0x769a9a);
 tins.label(tag('LOOSE  LEAF','N I K A I D O'),.04,-.027,.631,.369,.121);
 // Tall shallow bookcases on both walls, recessed shelves and linen backs.
 function shelving(side,z,kind){
   const o=bench(side*3.719,0,z,-side*PI/2);
   const W=2.234,D=.394;
   o.box(oak,0,1.17,-.181,W,2.34,.048,0x5c3d2e);
   o.box(oak,0,.342,0,W,.642,D,0x75412a);
   o.box(oak,0,.57,.036,W+.068,.081,D+.106,0x9b5f3b);
   for(let k of [-1,1]){
     o.box(oak,k*W/2,1.166,0,.076,2.33,D+.021,0xa36b40);
     o.box(oak,k*.562,.311,.21,1.065,.417,.044,0x915836);
     o.box(oak,k*.562,.311,.238,.94,.323,.032,0x784328);
     o.box(gold,k*.138,.365,.263,.064,.02,.038,brass)
   }
   for(let j=0;j<=4;j++){
     const y=.621+j*.435;
     o.box(oak,0,y-.033,.029,W+.129,.064,D+.057,0x996440);
     if(j===4)break;
     o.box(lit,0,y+.392,.141,W-.106,.012,.019,0xffde94);
     if(kind===0){
       let t=-1.072;
       while(t<1.027){
         const w=min(1.07-t,rng(.038,.097)),h=rng(.178,.354);
         const c=color(Math.floor(rng(0,palette.length)));
         o.box(b,t+w/2,y+h/2,.021,w-.002,h,.253,c);
         if(rng(0,1)>.18){
           o.box(b,t+w/2,y+.065,.151,w*.92,.047,.009,paper);
           o.box(gold,t+w/2,y+h-.061,.151,w*.54,.008,.009,brass)
         }
         t+=w
       }
     }else if(kind===1){
       for(let k=0;k<11;k++)journal(o,-.971+k*.193,y,.075,.178,.245+.042*(k%3),k+j*3)
     }else if(kind===2){
       for(let k=0;k<11;k++)tin(o,-.967+k*.192,y,.083,j+2*k,1.43)
     }else if(kind===4&&j<3){
       // Discrete bins make it easy to find a colour from the aisle.
       const nibs=['GRAPHITE','BRUSH PENS','FINE LINERS','GEL PENS','MARKERS','COLOURS'];
       for(let k=0;k<6;k++){
         const x=(k-2.5)*.355;
         o.box(oak,x,y+.052,0,.332,.1,.325,0x98603b);
         o.box(b,x,y+.105,0,.305,.011,.295,ink);
         for(let n=0;n<11;n++){
           const a=x-.129+n*.026;
           const top=[a+.021*sin(n*4+k),y+.272+.047*cos(n*5+k*.7),.052+.021*cos(n*7+j)];
           const p=[a,y+.11,.019],t=p.map((m,r)=>.216*m+.784*top[r]);
           o.wire(glaze,p,t,.0092,k===0?0xbb824f:k===3?cream:0x293237,6);
           o.wire(glaze,t,top,.0106,color(j*3+n+k),7);
           o.ball(b,...top,.0106,.0036,.0106,color(j*3+n+k))
         }
         o.label(tag(nibs[(k+j*2)%6]),x,y+.055,.166,.241,.065)
       }
     }else{
       for(let k=0;k<7;k++){
         const c=color(j+k);
         o.box(b,-.927+k*.303,y+.121,.021,.265,.24,.217,c);
         o.box(b,-.927+k*.303,y+.119,.134,.255,.076,.011,ivory);
         o.label(tag('N I K A I D O'),-.927+k*.303,y+.118,.142,.178,.049)
       }
     }
   }
 }
 shelving(-1,-5.339,4);shelving(1,-2.879,1);
 shelving(1,-5.339,0);
 shelving(-1,-7.757,2);shelving(1,-7.757,4);
 // One visitor-accessible sample drawer, inside the wooden index cabinet.
 const teas=['Sencha','Assam','Darjeeling','Jasmine','Earl Grey','Hōjicha','Oolong','Genmaicha',
   'White tea','Black tea','Keemun','Chamomile','Mint','Rooibos','Orange pekoe','Pu-erh',
   'Chai','Ceylon','Yunnan','Lavender','Gyokuro','Green tea','Bancha','Rose','Lapsang',
   'Matcha','Silver needle','Bergamot','Spring tea','Kukicha','Hibiscus','Gunpowder'];
 function teaSampler(o,x,y,w,h){
   const parent=drawer.object;
   const pos=o.pt(x,y,.191);parent.position.set(...pos);
   const boards=batch('TIMBER',parent),handle=batch('GOLD',parent),goods=batch('PLAIN',parent);
   boards.box(0,0,0,w-.006,h-.007,.075,0xa26331);
   boards.box(0,0,.04,w-.024,h-.023,.027,0xa86835);
   boards.box(0,-.078,-.209,.277,.018,.347,walnut);
   for(let s of [-1,1])boards.box(s*.131,-.019,-.207,.012,.126,.348,0xb57644);
   boards.box(0,-.02,-.376,.261,.122,.012,chest);
   for(let j=0;j<3;j++)for(let s of [-1,1]){
     const Z=-.086-j*.095,X=s*.064;
     goods.box(X,.006,Z,.108,.155,.046,0x272822);
     goods.box(X,.077,Z,.109,.011,.049,0x121816);
     art.tea[j*2+(s>0?1:0)](X,.023,Z+.024,.081,.11,0,0,parent)
   }
   handle.box(0,.019,.06,.175,.085,.019,brass);
   tag('Sencha','S A M P L E S','#ffefcf','#472d1e')(0,.019,.071,.159,.073,0,0,parent);
   handle.box(0,-.042,.076,.123,.036,.035,brass);
   goods.box(0,-.048,.095,.083,.012,.005,0x332112);
   for(let k of [-1,1])handle.box(k*.102,.019,.063,.011,.011,.018,brass)
 }
 function cabinet(o,columns,rows,w=.302,h=.205){
   const W=w*columns,H=h*rows;
   o.box(oak,0,.115+H/2,-.032,W+.11,H+.112,.394,0x412717);
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
     const x=w*(i-(columns-1)*.5),y=.116+h*(j+.5);
     if(columns===9&&i===4&&j===4){teaSampler(o,x,y,w,h);continue}
     o.box(oak,x,y,.191,w-.006,h-.007,.075,shade(0x8c542d,rng(.82,1.16)));
     o.box(oak,x,y,.231,w-.024,h-.023,.027,shade(0x9e6135,rng(.83,1.071)));
     o.box(gold,x,y+.019,.251,.162,.082,.019,0x785330);
     o.box(b,x,y+.02,.262,.138,.066,.006,0xfff7e9);
     o.label(tag(teas[(i+9*j+columns)%teas.length]),x,y+.021,.266,.132,.045);
     o.box(gold,x,y-.045,.265,.103,.034,.031,0xb18b51);
     o.box(b,x,y-.047,.281,.075,.01,.005,0x372017);
     for(let k of [-1,1])o.box(gold,x+k*.096,y+.019,.255,.009,.009,.018,brass);
   }
   for(let s of [-1,1])o.box(oak,s*(W/2+.026),.124+H/2,.226,.053,H+.14,.117,chest);
   o.box(oak,0,.158+H,.021,W+.206,.094,.639,walnut);
   o.box(oak,0,.219+H,.021,W+.162,.046,.61,chest);
   o.box(oak,0,.072,.021,W+.15,.127,.536,walnut)
 }
 const archive=bench(-2.164,.017,-12.216);
 cabinet(archive,9,10);
 // The small drawers seen behind the staff at the entrance, and
 // open shelves with dark caddies and individually labelled teas.
 const frontDrawers=bench(-3.715,.012,-2.84,PI/2);
 cabinet(frontDrawers,7,9);
 for(let j=0;j<3;j++)pot(frontDrawers,(j-1)*.646,2.107,.012,j+1,.966);
 const sideDrawers=bench(-3.721,.016,-10.171,PI/2);
 cabinet(sideDrawers,7,7);
 mount(sideDrawers,art.typewriter,.04,2.188,-.156,.818,.937,brass);
 for(let j=0;j<3;j++)pot(sideDrawers,(j-1)*.636,1.691,.012,j+1,.977);
 // Pale melamine shelves with exposed timber edges. A row of round
 // infuser pots sits at eye level above saucers and boxed cup sets.
 function infuser(o,x,y,z,c,s,angle){
   const r=o.on(x,y,z,angle);
   const body=batch('STONEWARE');
   body.pot={s,k:0};
   const profile=(obj,arr,paint)=>r.spin(obj,0,0,0,arr.map(([h,w])=>[h*s,w*s]),paint,28);
   profile(body,[[0,.057],[.007,.061],[.016,.076],[.043,.097],[.073,.108],[.109,.109],
     [.14,.099],[.163,.084],[.174,.068],[.173,.061],[.155,.062]],c);
   const loop=[];
   for(let j=0;j<=17;j++){
     const a=PI*j/17;
     loop.push([s*(.081+.079*sin(a)-.007*cos(a)),s*(.105+.061*cos(a)),0])
   }
   r.path(glaze,loop,.0092*s,c,9);
   const spout=[[.079,.073],[.109,.089],[.119,.119],[.132,.148],[.153,.158]];
   r.path(glaze,spout.map(([u,v])=>[-s*u,s*v,0]),[.041,.033,.022,.017,.019].map(t=>t*s),c,14);
   r.ball(b,-.153*s,.158*s,0,.009*s,.012*s,.0144*s,ink);
   // A hinged stainless lid and thumb press.
   profile(gold,[[.168,.052],[.177,.069],[.181,.067],[.19,.043],[.193,0]],0xb2babf);
   r.wire(gold,[.061*s,.183*s,-.018*s],[.061*s,.183*s,.018*s],.008*s,0xe3e5e5,9);
   r.box(gold,.082*s,.194*s,0,.052*s,.008*s,.028*s,0x969c9f)
 }
 function teaShelves(){
   const o=bench(3.721,0,-10.197,-PI/2),w=2.278;
   const side=0xe6e4de;
   o.box(b,0,1.153,-.163,w,2.28,.049,side);
   for(let k of [-1,1]){
     o.box(b,k*w/2,1.156,.043,.035,2.304,.457,ivory);
     o.box(oak,k*w/2,1.156,.276,.037,2.302,.022,0xb48557)
   }
   const colours=[0xb6ac99,0x4d615e,0x2f587e,0x764e37,0xf2eee7,0x324446];
   for(let j=0;j<5;j++){
     const y=.185+.409*j;
     o.box(b,0,y-.024,.051,w,.047,.442,0xf1efe9);
     o.box(oak,0,y-.022,.282,w,.049,.024,0xc49459);
     if(j)o.box(lit,0,y-.056,.205,w-.08,.011,.014,0xf2ddb9);
     if(j===3){
       for(let i=0;i<6;i++)infuser(o,-.938+i*.371,y,.111-.028*cos(i),colours[i],1.083+.028*sin(5*i),.281+.421*sin(i*1.92));
       continue
     }
     if(j===4){
       for(let i=0;i<11;i++){
         const x=-1.01+i*.201,c=colours[(i*5+4)%6],h=.287+.059*cos(i*.51);
         o.spin(glaze,x,y,.037,[[0,.061],[.014,.067],[h,.067],[h+.021,.056]],c,16);
         o.spin(gold,x,y,.037,[[h+.021,.056],[h+.038,.055],[h+.04,.057]],0xbac0bd,16);
         o.spin(glaze,x,y,.037,[[h+.038,.057],[h+.075,.057],[h+.081,0]],i%3?night:c,16)
       }
       continue
     }
     for(let i=0;i<8;i++){
       const x=-.97+i*.276,c=colours[(i+j*3)%6];
       // Cartons, some bearing an unboxed cup. Vary the height of each stack.
       const h=.145-.034*sin(2.16*i+1.25*j);
       for(let k=0;k<(j===0?2:1);k++){
         o.box(b,x,y+h*(k+.5),-.007,.259,h-.012,.253,i%4?0xe6e1d7:0xc09a6b);
         o.box(b,x,y+h*(k+1)-.014,-.007,.263,.024,.256,i%4?ivory:0xd1ac7b)
       }
       if(!j)continue;
       if(j===1||i%3===1){
         for(let k=0;k<2+i%4;k++)o.spin(glaze,x,y+.01+k*.02,.178,[[0,.061],[.013,.091],[.02,.088],[.006,.059],[.007,0]],c);
       }else cup(o,x,y+h,.074,i%3?paper:0xb3bbb3,1.096);
       if(j===1||i%3===1)cup(o,x,y+h,.018,i%2?ivory:c,.993)
     }
   }
   for(const i of [-1,0,1]){
     o.label(tag(['MUGS','INFUSERS','TEA FOR ONE'][i+1]),i*.684,1.389,.297,.196,.063)
   }
 }
 teaShelves();
 const teaLetter=tag('N I K A I D O   T E A','L O O S E   L E A F','#ede4cf','#3d3429');
 teaLetter(-3.611,2.537,-7.757,1.28,.342,PI/2);
 const back=bench(.136,0,-12.34);
 mount(back,art.typewriter,.151,2.003,0,1.144,1.387,brass);
 mount(back,art.cards[5],1.405,2.228,0,.672,.817);
 mount(back,art.cards[0],1.379,1.453,0,.401,.522);
 back.box(oak,.603,.535,.184,2.861,1.07,.424,chest);
 back.box(oak,.603,1.077,.19,2.995,.056,.45,walnut);
 arrangement(back,-.532,1.11,.157,1.414);pot(back,.172,1.11,.195,4,1.301);
 for(let i=0;i<6;i++)tin(back,.749+i*.196,1.11,.2,i+2,1.319);
 // Service door and a low tea presentation shelf on the back wall.
 back.box(oak,2.938,1.141,.025,1.343,2.282,.144,walnut);
 back.box(oak,2.938,1.085,.105,1.16,2.17,.062,chest);
 back.box(b,2.938,1.537,.151,1.027,1.077,.058,0x424639);
 back.label(tag('PRIVATE','','#2f2b24','#f8ebcc'),2.938,1.54,.184,.34,.127);
 back.box(gold,3.399,1.008,.193,.116,.03,.105,brass);
 // Facing into the store, the first case on the left is a glass
 // checkout with writing instruments below the counter. A second
 // counter on the same side holds the open notebook and the ink trays.
 function register(){
   const {x,z,w,d}=village.fittings.checkout,F=bench(x,0,z,PI/2);
   const a=d*.5,f=w*.5,counter=0xf0eada,edge=0xd0b079,caseBlack=0x242625;
   F.box(b,0,.077,0,d-.082,.119,w-.09,caseBlack);
   F.box(frame,0,.308,0,d,.367,w,counter);
   F.box(b,0,.297,f,.02+d,.021,.012,brass);
   F.box(b,0,.26,f+.008,d-.048,.151,.018,0xd3c8ac);
   F.box(frame,0,.256,f+.02,d-.071,.134,.022,counter);
   F.box(b,0,.736,-.503,d-.036,.485,.15,caseBlack);
   for(const side of [-1,1]){
     F.box(glass,side*(a-.007),.753,.036,.012,.508,w-.096,0xd7f4fc);
     for(const D of [-1,1])F.box(gold,side*(a-.015),.745,(f-.014)*D,.023,.517,.021,edge);
   }
   F.box(glass,0,.753,f-.012,d-.04,.495,.009,0xd2e4e1);
   for(let i=0;i<3;i++){
     const h=.497+.164*i;
     F.box(b,0,h,.062,d-.029,.022,w-.17,0x202322);
     F.box(gold,0,h+.011,f-.014,d-.042,.006,.013,edge);
     // Five velvet folios of boxed pens and two stepped sample trays.
     for(let j=0;j<4;j++){
       const u=(j-1.5)*.416;
       F.box(b,u,h+.049,.318,.394,.082,.411,(i+j)%2?0x20262a:0x333230);
       F.box(b,u,h+.083,.32,.401,.021,.419,0x1d1c1a);
       F.box(gold,u,h+.054,.525,.079,.014,.006,brass);
     }
     if(i===2)for(let j=-1;j<2;j++)tray(F,j*.526,h+.097,.405,j+2)
   }
   F.box(lit,0,.969,.479,d-.053,.008,.024,0xffe5af);
   F.box(glass,0,.998,.0,d,.028,w,ivory);
   F.box(frame,0,.99,-.204,d,.031,w-.41,counter);
   for(const s of [-1,1])F.box(gold,0,1.003,s*(f-.007),d,.021,.015,edge);
   // Screen, swivel mount, thermal printer, rolled receipt and card pad.
   const top=F.on(0,1.016,0);
   top.box(b,-.048,.015,-.201,.313,.034,.286,0x313434);
   top.box(b,-.048,.144,-.208,.062,.252,.048,ink);
   top.box(b,-.048,.319,-.218,.43,.286,.045,0x202325);
   top.box(b,-.048,.319,-.244,.406,.256,.009,0x485453);
   top.label(tag('N I K A I D O','S T E V E S T O N','#202325','#f2cf89'),-.048,.336,-.193,.349,.133);
   top.box(b,-.396,.066,-.221,.156,.133,.195,0x373b3b);
   top.box(b,-.396,.135,-.225,.127,.008,.009,0x161719);
   top.box(b,-.398,.177,-.222,.089,.086,.003,paper);
   top.box(b,.165,.021,.148,.117,.042,.187,0x292927);
   top.box(glaze,.165,.045,.109,.098,.005,.073,0x77a09a);
   for(let i=-1;i<2;i++)for(let j=0;j<4;j++)
     top.box(b,.165+.031*i,.045,.158+.021*j,.024,.004,.015,j===3?[0xbb5348,0xd2b54e,0x51875e][i+1]:0xbbbeb9);
   for(let j=0;j<4;j++)penCup(top,.428+j*.113,.0,.225,j+2);
   for(let j=0;j<3;j++)bottle(top,.41+j*.142,.013,-.128,j+1,1.27);
   top.box(oak,-.404,.011,.236,.262,.021,.087,chest);
   top.label(tag('CHECKOUT','N I K A I D O','#203530','#ffe4a6'),-.404,.081,.242,.241,.113,-.26);
   top.spin(gold,-.696,.0,-.12,[[0,.081],[.012,.08],[.036,.033],[.127,.019]],brass);
   top.ball(lit,-.696,.215,-.12,.095,.104,.095,0xffe8be);
 }
 register();
 // Three dark metal vitrines, glass sides and a narrow rotating card stand
 // beside the structural post. Keep the front of the mat clear for Billy.
 function cases(){
   const {x,z,d}=village.fittings.vitrines,o=bench(x,0,z,-PI/2);
   const c=0x414748;
   for(let k=-1;k<=1;k++){
     const r=o.on(k*d/3,0,0),w=d/3-.034;
     r.box(b,0,.944,-.243,w,1.47,.027,0x494641);
     r.box(b,0,1.721,.0,w,.054,.513,c);
     r.box(lit,0,1.685,.181,w-.028,.009,.031,0xf7eac1);
     for(let j=0;j<6;j++){
       const y=.221+.249*j;
       r.box(j?glass:b,0,y,0,w-.025,.017,.483,c);
       r.box(b,0,y,.249,w,.013,.016,c);
       if((j+4+k)%3===0){
         for(let i=-2;i<=2;i++){
           bottle(r,.121*i,y+.01,.116,i+4+2*j+k,1.376);
           bottle(r,.121*i,y+.01,-.039,i+6+2*j+k,1.577)
         }
         continue
       }
       for(let i=-1;i<=1;i++){
         const u=.201*i;
         if(k===1&&j<4)tin(r,u,y+.009,.1,i+2+j,1.04);
         else if(k===0&&(j===3||j===4)){
           journal(r,u,y+.009,.062,.151,.187,j*2+i)
         }else if(k===-1&&(j===2||j===3)){
           r.box(b,u,y+.029,.031,.161,.037,.287,ink);
           for(let s=-1;s<2;s++)fountain(r,u+.036*s,y+.059,.146,1.4,color(i+s+5),0,-1,true)
         }
         else{
           r.box(b,u,y+.034+j*.006,.054,.168,.049+.012*j,.244,shade(color(i+j+1+4*k),.67));
           r.box(b,u,y+.062+j*.012,.054,.173,.011,.251,color(i+j+1+4*k));
           if(j%2)r.box(b,u,y+.036,.179,.116,.023,.003,ivory)
         }
       }
     }
     for(let i of [-1,1]){
       r.box(glass,i*w/2,.946,0,.006,1.498,.478,0xc0d8d4);
       for(let j of [-1,1])r.box(b,i*(w/2-.009),.867,j*.24,.022,1.718,.032,c)
     }
     r.box(glass,0,.962,.247,w-.031,1.445,.004,0xb9d2d1);
     r.box(b,0,.956,.254,.016,1.465,.016,ink);
     r.box(gold,-.047,1.041,.27,.018,.145,.016,brass);
     for(let side of [-1,1]){
       r.box(b,side*.297,.141,0,.023,.021,.448,c);
       r.box(gold,side*.297,.024,.19,.037,.031,.039,0x7e7c6e);
       for(let j=0;j<6;j++)r.box(gold,side*.286,.221+.249*j+.022,.25,.046,.047,.006,0xc4aa78)
     }
   }
   o.box(b,.245,1.988,-.148,.588,.502,.045,0x22292c);
   o.label(tag('PAPER','&    D E S I G N','#22292c','#f1efe4'),.245,2.03,-.121,.471,.219);
   // Card pockets and hanging pens on the return of the white pillar,
   // like the view towards the street. Keep a gap at the entrance.
   const tower=bench(1.674,0,-4.446,-PI/2);
   tower.box(b,0,1.02,0,.667,1.99,.167,0x1f2221);
   for(let j=0;j<8;j++){
     const y=.228+j*.218;
     for(let i=-1;i<2;i++){
       tower.box(b,i*.201,y,.112,.177,.19,.051,paper);
       tower.label(art.cards[(9+2*j+i)%8],i*.201,y,.139,.161,.177);
       tower.box(b,i*.201,y-.062,.159,.176,.049,.008,shade(color(i+j+4),1.04))
     }
     tower.box(gold,0,y-.084,.165,.623,.008,.008,brass)
   }
   const hang=bench(1.964,0,-3.957,-PI/2);
   for(let j=0;j<5;j++){
     const y=1.226+.183*j;
     hang.box(b,0,y,.025,.18,.062,.033,0x626258);
     for(let i=-3;i<=3;i++)fountain(hang,.022*i,y-.081,.062,.924,color(i+4+2*j),0,.016,i%3===1)
   }
   const windowRack=bench(1.238,0,-1.412,PI-.065);
   windowRack.box(b,0,.173,0,.911,.33,.293,ink);
   for(let j=0;j<6;j++)cardRack(windowRack,0,.342+.197*j,.113-.049*j,3*j,5,1);
   // A fresh row of steel nibs facing the till, mounted in open boxes.
   for(let side of [-1,1])windowRack.box(gold,side*.43,.876,-.012,.023,1.352,.22,0xae8553)
 }
 cases();
 sphere.dispose();
 return {notebook:art.writing,drawer}
}
