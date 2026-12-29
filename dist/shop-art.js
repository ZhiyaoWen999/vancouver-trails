// Small original illustrations. Nothing is fetched at runtime.
function stevestonPrints({print}){
 function brush(g){
   const rect=(c,...pos)=>{g.fillStyle=c;g.fillRect(...pos)};
   const circle=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
   const polygon=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);
     for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
   const line=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);
     for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
   return {rect,circle,polygon,line}
 }
 const tram=print('interurban',832,624,(g,w,h)=>{
   const {rect,circle,polygon,line}=brush(g);
   const red='#af2e24',ink='#2f2c27',cream='#fff6d7';
   rect('#edd8a7',0,0,w,h);
   circle('#f5edce',600,229,182);
   line('#ad976e',3,5,102,832,21);line('#a5875e',2,14,54,794,90);
   polygon('#bea77c',0,475,412,454,w,532,w,624,0,551);
   for(let k=0;k<2;k++)polygon('#615446',0,485-k*12,800,590-k*65,834,590-k*65,0,482-k*12);
   for(let x of [103,164,365,450,643,715]){
     const y=483+x*.074;
     circle(ink,x,y,21+x*.027);circle('#8e7a66',x,y,13+x*.014);circle(ink,x,y,9+x*.007)
   }
   polygon(ink,62,392,765,392,778,528,508,549,66,476);
   polygon('#5a4a3a',59,205,530,74,772,112,766,185,60,245);
   polygon(red,55,249,532,128,530,482,74,435);
   polygon('#d44232',532,128,761,158,771,474,530,482);
   polygon(cream,56,231,532,115,763,143,764,190,532,165,58,263);
   polygon(cream,66,345,533,315,767,326,768,357,534,353,68,371);
   for(let j=0;j<12;j++){
     const t=j/12,u=(j+.896)/12;
     polygon(ink,67+449*t,262-96*t,67+449*u,262-96*u,68+449*u,339-34*u,68+449*t,339-34*t);
     line('#a4917b',2,73+449*t,282-89*t,61+449*u,282-89*u)
   }
   rect(cream,557,173,74,278);rect('#4c4338',562,181,61,256);rect('#262520',567,187,51,116);
   for(let x of [642,703]){rect(cream,x,184,53,131);rect(ink,x+3,189,46,121)}
   g.fillStyle=cream;g.font='bold 24px serif';g.fillText('1220',665,386);
   circle(ink,692,425,27);circle('#d6ac58',692,425,17);circle(cream,692,425,9);
   line(ink,6,424,116,334,31,366,18);
   g.fillStyle=ink;g.font='21px serif';g.fillText('S T E V E S T O N',47,575)
 });
 const typewriter=print('keys',406,491,(g,w,h)=>{
   const {rect,circle,polygon,line}=brush(g),k='#29231f',p='#f9f5e9';
   rect(p,0,0,w,h);rect(k,88,56,229,182);rect(p,94,62,217,166);
   for(let i=0;i<5;i++)line(k,1,114,93+11*i,236+32*sin(i*4),93+11*i);
   polygon(k,71,168,335,168,367,414,41,414);rect(k,27,143,354,24);
   for(let x of [55,351]){circle(k,x,163,28);circle(p,x,163,5)}
   for(let j=0;j<41;j++){
     const a=j*PI/40;
     line(p,1,201+76*cos(a),211+65*sin(a),201+63*cos(a),211+57*sin(a))
   }
   for(let x of [112,294]){circle(p,x,213,24);circle(k,x,213,21);circle(p,x,213,5)}
   rect(k,27,300,351,119);
   for(let j=0;j<4;j++)for(let i=0;i<12;i++){
     const x=54+26*i+(j%2)*7,y=297+j*26;
     circle(p,x,y,9);circle(k,x,y,7);circle(p,x-2,y+1,1.5)
   }
   rect(p,114,393,172,7)
 });
 const writing=print('ink',552,392,(g,w,h)=>{
   const {rect,line,circle}=brush(g);
   rect('#fff4dc',0,0,w,h);rect('#e1cca1',273,0,4,392);
   for(let j=0;j<22;j++)for(let x of [18,298])line('#8ea6b3',.87,x,41+j*15,x+236,41+j*15);
   g.font='italic 27px serif';g.fillStyle='#324c72';g.fillText('Steveston Village',27,72);
   for(let i=0;i<8;i++){
     const k=['#184461','#315f52','#7d2325','#372633','#bc5b30','#63265d','#444e59','#6a8966'][i];
     let x=i%2?410:304,y=64+Math.floor(i/2)*72;
     circle(k,x+12,y,9);
     for(let j=0;j<11;j++)line(k,3,x+12+5*j,y-11+3*sin(j),x+29+5*j,y+10+sin(j))
   }
   for(let j=0;j<6;j++){
     g.strokeStyle='#3b5474';g.lineWidth=1.7;g.beginPath();
     for(let k=0;k<5;k++){const x=35+k*33,y=112+j*33;
       g.lineTo(x,y);g.bezierCurveTo(x-8,y+11,x+17,y-28,x+22,y-8);
       g.bezierCurveTo(x+23,y+9,x+11,y-1,x+31,y)}
     g.stroke()
   }
 });
 const cards=Array.from({length:8},(_,i)=>print('card'+i,171,232,(g,w,h)=>{
   const {rect,line,circle,polygon}=brush(g);
   const c=['#31676a','#e4a249','#b44029','#2f4653','#7c975f','#cf7460','#575b88','#708696'];
   rect(['#f4ead2','#f9e4c4','#dee6d5','#fff0e0'][i%4],0,0,w,h);
   if([2,4,5,7].includes(i)){
     const id=({2:1,4:0,5:2,7:3})[i];
     g.fillStyle=['#b47439','#31564c','#314660','#395669'][id];
     g.beginPath();g.arc(85,106,64,0,TAU);g.fill();
     stampPrint(g,id,85,106,118,'#f6e7ba',id===1?-.21:0);
     for(let j=0;j<8;j++)circle('#b08440',19+19*j,19,2.6)
   }else if(i%2){
     circle(c[i],116,68,27);
     for(let j=0;j<3;j++){
       polygon(c[(j*2+i+2)%8],9,139+j*19,39+9*j,94+j*25,60+7*j,104+j*21,111-j*8,74+j*33,162,135+j*11,162,188,9,188)
     }
     for(let j=0;j<6;j++)line('#ffeacb',2,41+j*11,155+j*5,77+j*10,152+j*5)
   }else{
     for(let j=0;j<7;j++){
       let x=83+47*sin(j*4),y=47+j*16;
       line('#59623c',2,86,185,x,y);
       for(let k=0;k<6;k++)circle(c[(i+j)%8],x+9*cos(k*TAU/6),y+9*sin(k*TAU/6),6.2);
       circle('#eecd85',x,y,7)
     }
   }
   g.font='bold 14px serif';g.textAlign='center';g.fillStyle='#4c493b';
   g.fillText(['THANK YOU','STEVESTON','HELLO','VANCOUVER','FOR YOU','THE COAST','BIRTHDAY','RICHMOND'][i],85,211,142)
 }));
 const tea=['Sencha','Earl Grey','Assam','Hōjicha','Jasmine','Darjeeling','Oolong','Genmaicha'].map((name,i)=>print('tin'+i,152,190,(g,w,h)=>{
   const {rect,line}=brush(g);
   rect('#f6e8c7',0,0,w,151);rect('#b83922',57,140,38,46);
   g.fillStyle='#382416';g.textAlign='center';g.font='bold 20px Georgia,serif';g.fillText(name,76,29,138);
   g.font='10px sans-serif';g.fillText(['GREEN TEA','BLACK TEA','BLACK TEA','ROASTED TEA','GREEN TEA','BLACK TEA','OOLONG','GREEN TEA'][i],76,48);
   for(let j=0;j<7;j++)line('#755137',1.73,17,66+7*j,115+20*cos(j*.75+i),66+7*j);
   g.font='bold 11px serif';g.fillText('N I K A I D O',76,127);
   g.fillStyle='white';g.font='bold 17px serif';g.fillText('NI',76,159);g.fillText('DO',76,177)
 }));
 return {tram,typewriter,cards,tea,writing}
}
