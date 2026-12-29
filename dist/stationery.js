// Small display opposite the pen cases. The ink-pad samples, card designs,
// stamp blocks and actual impressions share the same four original drawings.
const stationeryStamps=[
 ['枫叶','Maple leaf'],['爪印','Paw print'],['海岸山脉','Mountains'],['渔船','Fishing boat']
];
function stampPrint(ctx,id,x,y,diameter,colour,turn=0){
 const g=ctx;
 g.save();g.translate(x,y);g.rotate(turn);g.scale(diameter/100,diameter/100);
 g.fillStyle=colour;g.strokeStyle=colour;g.lineCap='round';g.lineJoin='round';
 const path=(s,w=0)=>{const p=new Path2D(s);if(w){g.lineWidth=w;g.stroke(p)}else g.fill(p)};
 if(id===0){
   path('M0 -45 8 -29 17 -34 14 -10 23 -20 26 -14 42 -16 38 -2 44 1 22 18 25 25 2 22 2 40 -2 40 -2 22 -25 25 -22 18 -44 1 -38 -2 -42 -16 -26 -14 -23 -20 -14 -10 -17 -34 -8 -29 Z')
 }else if(id===1){
   for(let j=0;j<4;j++){
     const a=(j-1.5)*.502;
     g.beginPath();g.ellipse(44*sin(a),10-41*cos(a),8.12,12.7,a*.8,0,TAU);g.fill()
   }
   path('M0 -8 C-10 -8 -11 -1 -21 10 C-31 19 -31 33 -18 35 C-12 36 -4 31 0 31 C6 31 11 36 18 35 C30 33 31 20 21 10 C12 -1 11 -8 0 -8 Z')
 }else if(id===2){
   path('M-42 15 -14 -24 -4 -12 9 -32 43 15 Z M-29 -4 -19 -3 -14 -9 -7 -3 3 -8 9 -16 18 -9 24 -12 M-33 24 H28 M-21 32 H12',4.1)
 }else{
   path('M-42 5 Q1 11 44 1 L30 20 -28 20 Z');
   path('M-20 6 -20 -5 -14 -6 -12 -19 14 -19 17 -7 23 -6 23 4 M-4 -18 -4 -33 M-11 -27 4 -27 M31 2 18 -36 6 -25 M-36 28 Q-28 34 -20 28 T-4 28 T12 28 T28 28 T44 28',3.4);
   path('M-9 -15h8v7h-8z M3 -15h8v7H3z')
 }
 g.restore()
}
function stationeryCases(tools,desk){
 const {b,oak,gold,glaze,ink,black,brass,walnut,cream,print,tag}=tools;
 const navy=0x1b3c46,green=0x326257,paper=0xf4e8ce,cedar=0xdbaa6e;
 const metal=0xc7bda6,lacquer=0xbd3831;
 const palette=[0x532529,0x9b2337,0xd13a32,0xe46329,0xf69c2f,0xf7c14f,0xeaca5a,0xbfc244,
   0x81ab48,0x4a864e,0x265844,0x308c72,0x4aa3a5,0x4484b2,0x395684,0x132f5d,0x514378,0x854372,
   0xbb4a70,0xda788d,0xe5a484,0xa57249,0x5f3e29,0x282933];
 const top=(o,f,x,y,z,w,d)=>o.label(f,x,y,z,w,d,-PI/2);
 const face=(name,sub,c='#f6e8cb',letter='#223638')=>tag(name,sub,c,letter);
 const line=(o,m,p,q,r,c,n=7)=>o.wire(m,p,q,r,c,n);
 const pencil=(o,A,B,r,colour,i=-1)=>{
   const pt=t=>A.map((v,j)=>v+(B[j]-v)*t);
   line(o,b,pt(.065),pt(.887),r,colour,6);
   o.path(oak,[pt(.886),pt(.969)],[r,.315*r],i%3?0xe9c891:0xc89459,6);
   o.path(b,[pt(.968),B],[.328*r,r*.03],i<0?0x343534:colour,7);
   if(i<0){
     line(o,gold,pt(.017),pt(.106),r*1.04,brass,10);
     for(const j of [.038,.055,.085])line(o,gold,pt(j),pt(j+.006),r*1.128,0x84633a,10);
     line(o,b,A,pt(.027),r*.96,0xe49d85,8)
   }else{
     line(o,b,A,pt(.07),r*1.02,colour,6);line(o,gold,pt(.086),pt(.101),r*1.025,brass,6)
   }
 };
 function tray(o,x,z,w,d,felt){
   o.box(oak,x,.012,z,w,.02,d,0xb67c49);
   for(const sign of [-1,1]){
     o.box(oak,x+sign*(w/2-.005),.024,z,.01,.04,d,walnut);
     o.box(oak,x,.024,z+sign*(d/2-.005),w,.04,.01,0x97613d)
   }
   o.box(b,x,.023,z,w-.018,.004,d-.018,felt)
 }
 // The pencil chest has two velvet-lined compartments and a hinged lid.
 const o=desk;
 tray(o,-.397,.318,.438,.369,0x29322c);
 o.box(oak,-.274,.033,.318,.009,.025,.35,0xbb8651);
 for(let j=0;j<24;j++){
   const x=-.598+j*.0136;
   const end=.476-(j%3)*.003;
   pencil(o,[x,.032,.161],[x,.032,end],.00639,palette[j],j);
   o.box(gold,x,.038,.219,.0017,.00074,.047,brass)
 }
 for(let j=0;j<5;j++){
   const x=-.255+.014*j;
   pencil(o,[x,.032,.161],[x,.032,.459],.00612,[ink,0x283748,0x3b3235,0x7f472f,0xc59960][j])
 }
 const pencilTitle=print('pencilCover',674,179,(g,w,h)=>{
   g.fillStyle='#263e40';g.fillRect(0,0,w,h);
   g.strokeStyle='#ddb974';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18);
   g.textAlign='center';g.fillStyle='#f4ce88';g.font='bold 58px Georgia,serif';g.fillText('COLOUR  PENCILS',w*.5,84,w-42);
   g.font='28px sans-serif';g.fillText('24   /   C E D A R   •   G R A P H I T E',w*.5,136,w-50)
 });
 o.box(oak,-.397,.095,.13,.44,.179,.019,0x966336);
 o.box(b,-.397,.09,.141,.41,.13,.005,navy);
 o.label(pencilTitle,-.397,.09,.145,.394,.109);
 for(let j of [-.56,-.238])o.box(gold,j,.036,.144,.052,.036,.014,brass);
 // Cylinders with tips at several heights, next to a stack of sketch pads.
 for(let i=0;i<3;i++){
   const x=-.528+i*.161,z=-.021;
   o.spin(glaze,x,0,z,[[0,.049],[.003,.054],[.137,.057],[.143,.056],[.143,.051],[.009,.049]],i===0?navy:i===1?0x9f4128:green,26);
   o.spin(gold,x,0,z,[[.131,.057],[.136,.057]],brass,26);
   for(let j=0;j<11;j++){
     const a=j*2.402+.54*i;
     const e=.056+.021*sin(17*j+i);
     pencil(o,[x+.019*cos(a),.015,z+.019*sin(a)],[x+e*cos(a),.234+.061*sin(j*8.79+i),z+e*sin(a)],.006,
       i===2?(j%2?0xcc9737:ink):palette[i*11+j],i===2?-1:j)
   }
 }
 for(let i=0;i<4;i++){
   const n=o.on(-.371,i*.026,-.305,.023*sin(i*4));
   n.box(b,0,.013,0,.436,.024,.292,0xe9d7aa);
   n.box(b,0,.024,0,.441,.004,.297,[navy,green,lacquer,0xebd8b7][i]);
   n.box(b,0,.016,-.142,.442,.027,.018,0x28292b);
   for(let j=0;j<17;j++)n.path(gold,[[-.202+j*.025,.023,-.134],[-.202+j*.025,.034,-.143],[-.202+j*.025,.018,-.162]],.0018,brass,5)
 }
 top(o,face('SKETCH','H E A V Y   P A P E R','#e9d9bc'),-.37,.107,-.315,.258,.094);
 // Centre of the desk. A measured cutting mat, steel blades, open handle
 // loops and a pivot screw. The ruler graduations are drawn in millimetres.
 const grid=print('gridmat',448,648,(g,w,h)=>{
   g.fillStyle='#22574d';g.fillRect(0,0,w,h);
   for(let i=0;i<65;i++){
     g.fillStyle=i%5?'#3c7061':'#8caa8e';g.fillRect(0,i*10,w,1);g.fillRect(i*10,0,1,h)
   }
   g.strokeStyle='#a8bba0';g.lineWidth=1;g.beginPath();g.moveTo(0,450);g.lineTo(448,1);g.stroke()
 });
 o.box(b,.011,.011,.274,.344,.015,.495,green);top(o,grid,.011,.019,.274,.343,.492);
 const ruler=print('ruler',780,93,(g,w,h)=>{
   g.fillStyle='#d8b97e';g.fillRect(0,0,w,h);g.fillStyle='#3f3528';
   g.textAlign='center';g.font='bold 19px sans-serif';
   for(let i=0;i<=300;i++){
     const x=15+2.5*i;g.fillRect(x,0,i%5===0?1.7:1,i%10===0?31:i%5===0?19:11);
     if(i%10===0)g.fillText(i/10,x,53);
     g.fillRect(x,h,i%5===0?1.4:.8,i%10===0?-13:-7)
   }
   g.fillStyle='#776346';g.fillRect(8,61,w-16,4)
 });
 const stick=o.on(-.099,.02,.309,1.72);
 stick.box(oak,0,.003,0,.311,.006,.037,cedar);top(stick,ruler,0,.0068,0,.311,.037);
 const cut=o.on(.027,.025,.318,-.31);
 for(const s of [-1,1]){
   const m=cut.on(0,s*.0021,0,-s*.276);
   m.box(gold,0,.004,.055,.013,.004,.117,metal);
   m.path(gold,[[0,.004,.093],[0,.004,.15]],[.0068,.00036],metal,7);
   line(m,gold,[.001,.004,.014],[.001,.004,-.057],.0066,brass);
   const oval=Array.from({length:25},(_,k)=>[.026*cos(k*PI/12),.004,-.087+.033*sin(k*PI/12)]);
   m.path(gold,oval,.0053,brass,8)
 }
 cut.spin(gold,0,.009,0,[[0,.011],[.007,.011],[.008,0]],0xaa7236,16);
 cut.box(b,0,.017,0,.015,.001,.002,ink);

 // Brass paper clips, binder clips, and a shallow tray of sleeve erasers.
 for(let j=0;j<6;j++){
   const p=o.on(.11+.018*sin(j*4.237),.021+j*.002,.112+.016*j,.35+j*1.382);
   let points=[];
   for(let i=0;i<=54;i++){
     const k=i/54,t=k*PI*3.73,r=.0044+.0058*k;
     points.push([r*cos(t),0,.017*sin(t)+.001*k])
   }
   p.path(gold,points,.0011,j%2?brass:metal,5)
 }
 for(let j=0;j<3;j++){
   const p=o.on(-.048+j*.058,.020,.089,-.16+.3*j);
   p.box(b,0,.012,0,.042,.022,.016,j===2?lacquer:ink);
   for(const s of [-1,1]){
     const q=.011*s;
     p.path(gold,[[-.019,.006,q],[-.008,.016,q*1.15],[-.009,.039,q*1.75],[0,.043,q*1.75],
       [.009,.039,q*1.75],[.008,.016,q*1.15],[.019,.006,q]],.0016,0xe7d6ac,6)
   }
 }
 tray(o,.019,-.077,.274,.16,0xccaa79);
 for(let j=0;j<6;j++){
   const e=o.on(-.063+(j%3)*.082,.026,-.107+Math.floor(j/3)*.061);
   e.box(b,0,.015,0,.076,.03,.041,cream);
   e.box(b,-.006,.016,0,.054,.031,.042,j%2?navy:green);
   top(e,face('ERASER','',j%2?'#1b3c46':'#326257','#fff2d2'),-.006,.0323,0,.044,.02)
 }
 // Printed tapes sit on actual spindles. Match the bands on the product
 // wrapping to the sample lengths pasted onto the small swatch card.
 const rose=['#194e52','#c86251','#d6912f','#5c7c63','#334767','#e5cf9a','#814559','#7e96a2'];
 function motif(g,i,w,h){
   g.fillStyle=rose[i];g.fillRect(0,0,w,h);
   g.save();g.scale(w/512,h/72);
   const c=i===5?'#255d56':'#ffeaad';g.strokeStyle=c;g.fillStyle=c;
   for(let k=0;k<8;k++){
     const x=k*64+32;
     if(i===0||i===3){
       for(let j=0;j<3;j++){
         g.beginPath();g.arc(x,61,12+j*8,PI,TAU);g.strokeStyle=c;g.lineWidth=3.8;g.stroke()
       }
       g.beginPath();g.arc(x,14,4,0,TAU);g.fill()
     }else if(i===1||i===6){
       for(let l=0;l<6;l++){g.beginPath();g.arc(x+16*cos(l*TAU/6),36+16*sin(l*TAU/6),8.4,0,TAU);g.fill()}
     }else if(i===2||i===7){
       stampPrint(g,1,x,36,49,c,k%2?.22:-.22)
     }else stampPrint(g,i===4?2:0,x,36,61,c)
   }
   g.restore()
 }
 const tape=rose.map((_,i)=>print('tape-'+i,512,72,(g,w,h)=>motif(g,i,w,h)));
 const rack=o.on(.398,0,-.254);
 rack.box(oak,0,.027,0,.411,.048,.335,walnut);
 for(const s of [-1,1]){
   rack.box(oak,.187*s,.16,-.028,.023,.299,.145,0x91603a);
   rack.box(gold,.187*s,.237,.048,.011,.07,.015,brass)
 }
 for(let j=0;j<2;j++){
   const y=.129+.127*j,z=-j*.038;
   line(rack,gold,[-.21,y,z],[.21,y,z],.008,brass,14);
   for(let i=0;i<8;i++){
     const p=rack.on((i-3.5)*.041,y,z),k=(i+5*j)%8;
     const rolled=(x,r,y,z,n=27)=>line(p,b,[x-r*.5,0,0],[x+r*.5,0,0],y,z,n);
     rolled(0,.035,.044,0xe3ceab);
     for(let s of [-1,1]){
       rolled(s*.018,.0017,.027,0x926a47);
       rolled(s*.019,.0015,.017,0x503820)
     }
     tape[k].band(p.pt,.034,.0448,34)
   }
 }
 rack.label(face('WASHI  TAPE','S T E V E S T O N'),0,.055,.174,.274,.079);
 const strip=print('tapeStrip',398,516,(g,w,h)=>{
   g.fillStyle='#fff2d0';g.fillRect(0,0,w,h);
   g.font='bold 23px serif';g.textAlign='center';g.fillStyle='#354d46';g.fillText('TAPE SAMPLES',w/2,39);
   for(let i=0;i<8;i++){
     g.save();g.translate(28+11*sin(i*17),56+i*56);g.rotate(.027*sin(i*71));
     motif(g,i,w-62,40);g.restore()
   }
 });
 const swatches=o.on(.008,.008,-.291,.071);
 swatches.box(b,0,.011,0,.214,.022,.254,0xbca17f);
 top(swatches,strip,0,.023,0,.209,.249);
 // Rubber stamp set, red felt ink pad, illustrated test sheet and brass
 // knobs. A player can press any of these motifs into the sample book.
 const stampBase=o.on(.397,0,.177);
 stampBase.box(oak,0,.026,0,.388,.047,.114,0x905d37);
 const thumbs=stationeryStamps.map((item,i)=>print('woodStamp'+i,138,138,(g,w,h)=>{
   g.fillStyle='#e4c092';g.fillRect(0,0,w,h);
   stampPrint(g,i,w*.5,h*.5,115,'#3c2918')
 }));
 for(let i=0;i<4;i++){
   const m=stampBase.on((i-1.5)*.091,.05,0,.037*sin(i*5));
   m.box(b,0,.004,0,.075,.009,.07,0xad4429);
   m.box(oak,0,.025,0,.079,.037,.073,0xd09c60);
   m.spin(gold,0,0,0,[[.042,.024],[.049,.024],[.052,.014]],brass,24);
   m.spin(oak,0,0,0,[[.051,.013],[.065,.013],[.082,.023],[.095,.024],[.11,.016],[.113,0]],i%2?0x814927:0x50301c,20);
   m.label(thumbs[i],0,.025,.037,.036,.035)
 }
 const printed=print('stampTest',365,350,(g,w,h)=>{
   g.fillStyle='#fff1d2';g.fillRect(0,0,w,h);
   g.font='bold 24px Georgia,serif';g.textAlign='center';g.fillStyle='#67432c';g.fillText('S T E V E S T O N',w*.5,45);
   for(let j=0;j<4;j++)stampPrint(g,j,97+(j%2)*166,121+Math.floor(j/2)*137,136,['#ac3929','#8c3d29','#294d51','#315279'][j],.108*cos(4*j))
 });
 const note=o.on(.349,.006,.377,-.06);
 note.box(b,0,.004,0,.239,.008,.249,0xdebd7c);
 top(note,printed,0,.0088,0,.237,.245);
 for(let j=0;j<2;j++){
   const box=o.on(.551,.005,.309+j*.137,.041);
   box.box(b,0,.014,0,.096,.024,.114,0x242220);
   box.box(gold,0,.028,0,.089,.006,.11,brass);
   box.box(b,0,.034,0,.082,.006,.102,j===0?0x992623:0x17384a)
 }
 o.label(face('TOOLS','C U T   /   D R A W'),-.296,-.041,.572,.228,.077);
 o.label(face('STAMPS','I N K   P A D S'),.372,-.041,.572,.211,.077)
}
