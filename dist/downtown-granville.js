// The modern retail block has deep window reveals. Display modules sit in
// front of the back wall and behind the glazing, rather than on a flat sign.
function shopWindow(spec,F,w,shop,style=0,canopy=true){
 const {atlas,pool}=spec;
 const {box,quad,print,pane}=F;
 const tone=[0x191f24,0x103e47,0x823327,0xe5ddce,0x22211e,0x234576,0x573622,0x15483a][style%8];
 const frame=style%8===3?0x26272b:0x151e22;
 const name=shop.split('|')[0],sub=shop.split('|')[1];
 const [x,y,z]=F.P(0,0,1);
 pool(x,z,style%3?0xffaa62:0xffd3a1,5.7,.26,w*.72);
 const stone=style%3?0x9b8b76:0xaeab9e;
 const door=style%2?-w*.23:w*.22;
 box(0,1.68,-.027,w,4.7,.11,0x312a24);
 box(0,.024,.124,w,.23,.388,0x505050,2);
 pane(0,1.68,.064,w-.18,3.32,0x273236,max(2,Math.round(w/1.93)),1,4);
 // Architectural frame, projecting entrance, clear transoms and handles.
 for(let side of [-1,1]){
   box(side*(w*.5-.127),1.61,.18,.23,4.42,.395,stone,2);
   box(door+side*.805,1.204,.225,.081,2.568,.177,frame);
   box(door+side*.045,1.16,.21,.062,2.42,.128,frame);
   box(door+side*.115,1.21,.373,.037,.59,.032,0xbdbaa6,5);
   for(const h of [.95,1.47])box(door+side*.115,h,.301,.038,.031,.145,0xaaa58e,5)
 }
 pane(door,1.18,.151,1.565,2.47,0x22292f,2,1,4);
 box(door,2.47,.232,1.78,.099,.166,frame);
 box(0,2.82,.174,w-.21,.084,.113,frame);
 const count=max(2,Math.round(w/1.86));
 for(let j=1;j<count;j++){
   const a=(w-.32)*(j/count-.5);
   if(abs(a-door)<1.03)continue;
   box(a,1.431,.114,.056,3.81,.121,frame);
   box(a-.032,1.431,.172,.011,3.81,.015,0xabb4b6,5)
 }
 box(0,3.535,.28,w-.12,.91,.382,tone);
 box(0,3.025,.331,w-.14,.057,.345,0x11181e);
 box(0,4.034,.218,w-.086,.094,.622,0x32302a,5);
 const fancy=style%4===2,wide=shop.length>12;
 const ink=style===3?'#211e1a':style===4?'#f2c278':'#fff4d9';
 print(0,3.538,.482,min(w*.906,.451*name.length+.827),.514,atlas.label(name,ink,fancy?'bold serif':'bold sans-serif',fancy?8:4),style===3?0:.81);
 if(sub)print(door,2.65,.211,1.68,.15,atlas.label(sub,'#ffefbc','bold sans-serif',6,'',256,48),.78);
 // Soft interior light, book stacks, hanging clothes or cafe shelves.
 const span=(w-2.57)*.64,mid=door>0?-w*.175:w*.175;
 if(span>1.3){
   const vinyl=atlas.paint('display-'+style%8,512,256,(g,W,H)=>{
     const r=habitatRandom(8273+style%8);
     const sky=g.createLinearGradient(0,0,0,H);
     sky.addColorStop(0,'#705846');sky.addColorStop(.24,'#b49167');sky.addColorStop(1,'#231c1c');
     g.fillStyle=sky;g.fillRect(0,0,W,H);
     for(let k=0;k<4;k++){
       const q=72+126*k;
       const glow=g.createRadialGradient(q,17,3,q,17,104);
       glow.addColorStop(0,'#ffd68bfa');glow.addColorStop(1,'#ffa45100');g.fillStyle=glow;g.fillRect(q-112,0,224,H);
       g.fillStyle='#fff8bc';g.fillRect(q-17,15,34,4)
     }
     const colors=['#ce9567','#373d4a','#998068','#293649','#9b4539','#d2be9f','#594845','#717c70','#e1ceb5'];
     const dye=()=>colors[Math.floor(r()*colors.length)];
     if(style%3===0){
       for(let j=0;j<4;j++){
         const a=101+j*36;
         for(let i=0;i<41;i++){
           g.fillStyle=dye();g.fillRect(i*13,a-15-r()*11,10+r()*3,24)
         }
         g.fillStyle='#302528';g.fillRect(0,a+2,W,7);
         g.fillStyle='#e9b06d';g.fillRect(0,a+9,W,2)
       }
     }else{
       for(let i=0;i<14;i++){
         const at=i*37+7;
         g.fillStyle=dye();g.beginPath();g.moveTo(at,83);g.lineTo(at+26,98);g.lineTo(at+24,209);g.lineTo(at-19,211);g.lineTo(at-16,97);g.fill();
         g.fillStyle='#20191456';g.fillRect(at+11,102,8,108);
         g.fillStyle='#f3d9b249';g.fillRect(at-8,107,8,97)
       }
       g.fillStyle='#211916';g.fillRect(0,77,W,4)
     }
     const glass=g.createLinearGradient(0,H,W,0);
     glass.addColorStop(0,'#10243365');glass.addColorStop(.4,'#4b6f8c80');glass.addColorStop(.401,'#aec4ce42');glass.addColorStop(.77,'#23364659');glass.addColorStop(1,'#151e28ab');
     g.fillStyle=glass;g.fillRect(0,0,W,H)
   });
   print(mid,1.441,.084,span,2.54,vinyl,.425,0xc4cbd2);
   box(mid,.25,.139,span,.189,.14,frame);
   box(mid,2.669,.156,span,.03,.022,0xffe2a7,0,0,.86)
 }
 if(canopy){
   const depth=1.15+.39*(style%2);
   box(0,4.195,depth*.53,w-.06,.12,depth,tone,5);
   box(0,4.102,depth,w,.167,.11,frame);
   for(const s of [-1,1]){
     const a=s*(w*.5-.653);
     F.tube([a,4.24,depth-.075],[a,5.13,.16],.022,0x30393b);
     box(a,4.113,.844,.282,.026,.166,0xffdfa1,0,0,1.02)
   }
 }
}

// Generic upper storeys with inset glass, limestone sills and brick piers.
function upperBays(F,w,base,height,col,trim,style=0){
 const {box,pane}=F;
 if(height-base<.91)return;
 const bays=max(2,Math.round(w/(style===2?3.32:2.66))),dx=w/bays;
 const levels=max(1,Math.round((height-base)/3.361)),dh=(height-base)/levels;
 const wall=style===0?1:style===1?2:0;
 box(0,base+(height-base)*.5,-.2,w,height-base,.49,col,wall);
 for(let j=0;j<levels;j++){
   const y=base+dh*(j+.5);
   const width=dx*(style===2?.89:.664),h=dh*(style===1?.718:.646);
   for(let k=0;k<bays;k++){
     const i=(k+.5-bays*.5)*dx;
     box(i,y,.067,width+.129,h+.183,.119,shade(col,.47));
     pane(i,y,.13,width,h,0x252526,style===2?2:1,1,4);
     box(i,y-h*.5-.087,.18,width+.28,.145,.362,trim,2);
     box(i,y+h*.5+.067,.154,width+.155,.123,.212,shade(trim,.83),wall);
     if(style===1)box(i,y,.174,.061,h,.116,trim)
   }
   if(style!==0)box(0,base+j*dh+.061,.123,w,.16,.34,trim,2);
 }
 for(let j=0;j<=bays;j+=style===2?1:2){
   const i=(j-bays*.5)*(w-.282)/bays;
   box(i,(base+height)*.5,.158,.312,height-base,.29,col,wall)
 }
 box(0,height-.292,.163,w,.083,.29,trim);
 box(0,height-.126,.204,w,.27,.451,col,wall);
 box(0,height+.101,.219,w+.046,.182,.67,trim,2)
}


// Shop names on Granville are anchored to their mapped storefront/bay.
// Some secondary signs are generic descriptions, not business listings.
const granvilleTrade=[
 [1,9,24.1,0x983e2d,'Lennox Pub|P U B',7],
 [1,24.1,32.1,0x9a805d,'COFFEE BAR',2],
 [1,32.1,40.1,0xc49b69,'CLANCY',4],
 [1,40.1,47.5,0xac8461,'RECORDS',6],
 [1,47.5,70.3,0xd9d2c4,'URBAN OUTFITTERS|WOMEN   /   MEN   /   HOME',0],
 [1,70.3,116.45,0x924a35,'Commodore',2],
 [1,116.45,131.45,0xdedac6,'BRANDY MELVILLE',3],
 [1,131.45,140.6,0xa06a4a,'Orpheum',0],
 [1,140.6,148.3,0xeeeadc,'CAMOUFLAGE',0],
 [1,148.3,154.3,0xe0d6ba,'CORNER',7],
 [1,175.5,190.35,0x8c4f38,'Dublin Calling|EST. 2015',7],
 [1,190.35,197.65,0xcebca6,'PIZZA',0],
 [1,197.65,204.78,0xcfad78,'ROXY BURGER',2],
 [1,204.78,229.25,0xe9d1a6,'Vogue',0],
 [1,229.25,244.3,0x804f3b,'THE ROXY|C A B A R E T',0],
 [1,246.1,265.7,0xc48658,'HOLY SHAKES',3],
 [1,265.7,278.2,0xc48658,'TACO BELL',0],
 [1,278.2,296.8,0xc48658,'PIZZA GARDEN',2],
 [1,296.8,319.6,0xc99b78,'Rikoko',0],
 [-1,8.4,39.55,0xccc5af,'OLD NAVY',5],
 [-1,39.55,47,0xa9a393,'GONG CHA',2],
 [-1,47,55.3,0xaca69a,'TAF’S CAFÉ',6],
 [-1,55.3,62.65,0x9b6852,'Jollibee',2],
 [-1,62.65,77.6,0xc8bfad,'ZUMIEZ',0],
 [-1,77.6,123.1,0x923526,'The Rec Room',0],
 [-1,123.1,138.7,0x403736,'THE PEARL',0],
 [-1,138.7,146.2,0xcb312a,'McDonald’s',0],
 [-1,146.2,154.28,0x41657e,'Popeyes',5],
 [-1,174.6,190.6,0xa4816e,'HOT CHICKEN',2],
 [-1,190.6,197.28,0x6e594c,'CAVO',6],
 [-1,197.28,206,0xd6c9b0,'STUDIO',0],
 [-1,206,221.35,0x9e6041,'SPEAKEASY',7],
 [-1,221.35,260.5,0xd3c4a4,'ARDENE',3],
 [-1,260.5,266.7,0x68534c,'GRANVILLE ROOM',0],
 [-1,266.7,289.6,0x65352b,'Good Co.',1],
 [-1,289.6,301.6,0xb79876,'WAREHOUSE',2],
 [-1,301.6,319,0xae8261,'ROMANO’S',4]
];
function granvilleBlocks(spec,custom){
 const {batch,ground,atlas,pool}=spec;
 const footprints=[];
 for(const [id,y,h,part,q] of downtownBlocks){
   const xx=q.filter((_,i)=>!(i%2)),zz=q.filter((_,i)=>i%2);
   const a=min(...xx),A=max(...xx),b=min(...zz),B=max(...zz);
   if(a>22||A< -22||b<6||B>324)continue;
   custom.add(id);
   footprints.push({id,a,A,b,B,h})
 }
 batch(b=>{
   // The Granville entrance is only the western lobby. Across the alley
   // the Orpheum's large auditorium reaches all the way to Seymour.
   b.box(72.7,38.05,120.6,36.54,27.5,68.28,0xa67455);
   b.use(1).box(51.3,35,136,7.5,12,9.12,0x8c4730);
   b.use().box(73,53.6,119,31.6,4.8,46,0x767267)
 });
 for(const [sign,start,end,col,name,style] of granvilleTrade){
   const m=(start+end)*.5,w=end-start;
   const plot=footprints.find(r=>r.id!==301875556&&r.b<=m&&r.B>=m&&(r.A<0?-1:1)===sign);
   const x=sign*(plot?(sign===1?max(plot.a,11.35):-plot.A):12.35);
   const h=name==='Orpheum'?14.6:plot?.h||11;
   const y=ground(x,m);
   const depth=plot?min(plot.A-plot.a,37.1):36.5;
   const styleWall=col===0xccc5af||name==='CAMOUFLAGE'||style===3?1:style===0&&name!=='THE ROXY|C A B A R E T'?2:0;
   const cream=styleWall===0?0xd5c6a9:0xe1dfd4;
   batch(b=>{
     const f=streetFrame(b,x,y,m,sign*PI*.5);
     f.box(0,h*.5-1,-depth*.5-.29,w-.013,h+2,depth,col,styleWall===0?1:2);
     f.box(0,h,-depth*.5-.25,w-.12,.285,depth,0x827e76);
     f.box(0,h+.57,-depth*.59,w*.48,.93,depth*.18,0x6c6f6e);
     // Return façades at Robson and Smithe.
     if(start===9||start===8.4||start===174.6||start===175.5||name==='CORNER'||name==='Popeyes'){
       const side=(name==='CORNER'||name==='Popeyes'?1:-1)*sign;
       const g=f.sub(side*w*.5,0,-.31-depth*.5,-side*PI*.5);
       upperBays(g,depth,4.4,h,col,cream,styleWall);
       for(let i=0;i<3;i++){
         const q=g.sub((i-1)*depth/3,0,0);
         shopWindow(spec,q,depth/3,name,style,false)
       }
     }
     if(['Orpheum','Commodore','Vogue'].includes(name)){
       theatreFront(spec,f,w,h,name);
       return
     }
     upperBays(f,w,4.08,h,col,cream,styleWall);
     const n=name==='The Rec Room'?4:max(1,Math.round(w/15.8));
     for(let i=0;i<n;i++){
       const u=(i+.5-n*.5)*w/n;
       const offset=ground(x,m+sign*u)-y;
       const sub=f.sub(u,offset,0);
       shopWindow(spec,sub,w/n,name,style,true)
     }
     if(name==='THE PEARL'||name==='The Rec Room'||name.includes('THE ROXY')){
       const txt=name==='THE PEARL'?'PEARL':name==='The Rec Room'?'REC':'ROXY';
       const bright=name==='THE PEARL'?'#9bcaff':name==='The Rec Room'?'#fc5841':'#ff5259';
       bladeSign(spec,f,txt,name==='The Rec Room'?-w*.23:0,5.06,1.375,txt.length*1.48+.91,'#161825',bright,false)
     }
     if(name==='The Rec Room'){
       const sign=atlas.label('THE REC ROOM','#f54d34','bold sans-serif',5,'',768,128);
       f.box(.1,7.6,.58,26,4.23,.844,0x211f21);
       f.print(.1,7.65,1.034,23,2.22,sign,2.65);
       for(let k=0;k<3;k++)f.box(.1,5.66+k*.19,1.057,28,.075,.077,0xff513a,0,0,1.7);
       pool(-10,m,0xff3821,12,.58,17)
     }
     if(name==='OLD NAVY'||name.startsWith('URBAN')){
       const t=name==='OLD NAVY';
       f.box(0,h-3,.37,12.5,2.71,.6,t?0x18365a:0x232425);
       f.print(0,h-3,.731,10.1,1.39,atlas.label(name.split('|')[0],'#faf4e9','bold sans-serif',t?7:4,'',768,128),.82)
     }
   })
 }
}


// The front wing of the Vancouver Block is narrower than the lot. Its
// stepped top and four dials are visible, at different angles, from both ends.
function granvilleClock(spec){
 const {batch,atlas,ground,pool,animations,U,decor}=spec;
 const y=ground(11.12,-104.26);
 const face=atlas.paint('Vancouver Block clock',512,512,(g,w,h)=>{
   g.translate(w/2,h/2);
   for(const [r,color] of [[255,'#1e1e22'],[249,'#863224'],[243,'#efab61'],[239,'#2f1919'],[232,'#efcd95'],[149,'#633d2f'],[144,'#e2c39b']]){
     g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()
   }
   for(let i=0;i<60;i++){
     g.save();g.rotate(TAU*i/60);g.fillStyle='#281a19';
     g.fillRect(-1.8,-232,3.6,i%5?10:21);g.restore()
   }
   for(let i=0;i<12;i++){
     const text=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i];
     g.save();g.rotate(TAU*i/12);
     g.fillStyle='#5e2919';g.fillRect(-2,-224,4,73);
     g.rotate(0);
     g.fillStyle='#302120';g.font='bold 62px serif';g.textAlign='center';g.fillText(text,0,-162,76);
     g.rotate(PI/12);g.fillRect(-1,-150,2,145);
     g.restore()
   }
   g.beginPath();g.arc(0,0,18,0,TAU);g.fillStyle='#341814';g.fill()
 });
 U.clockUV=uniform(new T.Vector4(...face));
 const cream=0xe4d6ba,stone=0xc6bda8,copper=0x534335;
 batch(b=>{
   const f=streetFrame(b,11.18,y,-104.25,PI*.5);
   f.box(0,25.4,-18.93,23.35,53.98,37.53,stone,2);
   const fronts=[f,f.sub(-11.68,0,-19,PI*.5),f.sub(11.68,0,-19,-PI*.5)];
   for(let j=0;j<fronts.length;j++){
     const g=fronts[j],w=j?37.67:23.32;
     upperBays(g,w,5.86,51.28,stone,cream,1);
     for(let k of [5.66,12.9,40.91,48.48,50.17,52.18]){
       g.box(0,k,.307,w+.082,.196,.519,cream,2);
       g.box(0,k+.19,.361,w+.153,.13,.686,shade(cream,.921),2)
     }
     g.box(0,52.96,.276,w+.271,.421,.922,cream,2);
     const n=Math.round(w/2.76);
     for(let k=0;k<=n;k++){
       const i=(k-n*.5)*(w-.55)/n;
       g.box(i,46.45,.392,.417,8.64,.521,cream,2);
       g.box(i,50.565,.58,.81,.618,.867,stone,2);
       g.box(i,51.23,.602,.895,.28,.964,cream,2);
       g.box(i,52.63,.381,.576,.544,.661,stone,2);
       g.box(i,41.3,.406,.65,.378,.59,cream,2)
     }
   }
   for(const [name,i,style] of [['OTTICO',-1,3],['VANCOUVER BLOCK',0,4],['TREES COFFEE',1,7]]){
     shopWindow(spec,f.sub(i*7.75,0,.111),7.76,name,style)
   }
   f.box(0,55.211,-10.185,15.32,5.881,15.412,stone,2);
   for(const [h,w,t] of [[53.33,16.8,.74],[57.568,15.66,.31],[58.204,16.5,.587],[58.81,16.83,.426]]){
     f.box(0,h,-10.185,w,t,w,cream,2)
   }
   const g=streetFrame(b,20.48,y,-104.28);
   g.box(0,64.616,0,9.204,11.836,9.204,cream,2);
   for(const [h,w,t] of [[59.42,9.71,.41],[69.31,9.431,.39],[69.721,9.774,.441],[70.232,10.18,.514],[70.74,10.554,.353],[71.05,10.774,.248]]){
     g.box(0,h,0,w,t,w,cream,2)
   }
   for(let k=0;k<4;k++){
     const side=g.sub(0,0,0,k*PI/2);
     side.quad(0,64.283,4.627,8.652,8.652,0xffffff,7,0,1.14,face);
     for(let j=-2;j<=2;j++){
       side.pane(j*2.384,55.48,8.007,1.75,2.482,0x514841,1,1,4);
       side.box(j*2.041,71.39,4.65,.221,.859,.328,copper,5)
     }
     for(const s of [-1,1])side.box(s*4.537,64.111,4.607,.286,10.13,.247,stone,2)
   }
   g.tube([0,70.8,0],[0,78.44,0],.068,copper,.045,5)
 });
 const flagFrame=new T.Group();flagFrame.position.set(20.48,y+77.28,-104.28);decor.add(flagFrame);
 batch(b=>{
   for(let i=0;i<16;i++){
     const r=i/16;
     const p=(u,h)=>[2.48*u,h-.196*u+.092*sin(u*6.9),.201*sin(9*u)];
     b.use().quad(p(r,0),p(r+.0625,0),p(r+.0625,1.117),p(r,1.117),i<4||i>11?0xc1392d:0xf1e6d1)
   }
 },flagFrame);
 animations.push(t=>flagFrame.rotation.y=.19*sin(t*1.98));
 pool(10.5,-104.25,0xffb764,12,.42,15)
}

// Granville & Georgia. The street entrance is a glass stair enclosure
// facing West Georgia, separate from the retail podium and the TD tower.
function cityCentre(spec){
 const {batch,ground,atlas,block,pool}=spec;
 const deck=ground(-21.5,-159.18);
 block(-21.54,-150.69,7.42,17.15);
 pool(-21.5,-161.1,0xffdb9a,7,.664);
 const metal=0xbfc6c5,white=0xf8f4e6,post=0x8b8b85,black=0x161e26;
 batch(b=>{
   const f=streetFrame(b,-21.55,deck,-159.2,PI);
   const {box,pane,print}=f;
   box(0,.068,-8.44,7.68,.294,17.352,0x77817e,2);
   box(0,5.092,-8.41,7.212,.336,17.49,post,5);
   box(0,4.83,-9.16,7.12,.165,16.25,0x65412c,3);
   // Cantilevered wood soffit slopes up over the entrance.
   const high=(d)=>4.885+.064*d;
   for(let j=0;j<23;j++){
      const d=-1.38+j*.204;
      box(0,high(d),d,7.143,.172,.207,j%2?0x957054:0x866247,3)
   }
   box(0,5.16,3.226,7.442,.217,.162,metal,5);
   box(0,5.087,3.235,7.375,.032,.165,white);
   for(const u of [-3.58,0,3.58])f.tube([u,4.712,-1.42],[u,5.018,3.32],.082,metal,.079,5,0,4);
   for(const side of [-1,1]){
      const x=side*3.444;
      box(x,2.616,-.455,.454,5.442,.913,0xc5c1b3,2);
      box(x,5.38,-8.39,.37,.33,16.86,0xcac5b7,2);
      box(x,3.775,-8.593,.288,.838,16.1,post,5);
      const g=f.sub(x,0,-8.724,-side*PI*.5);
      g.pane(0,2.002,.089,15.53,3.46,0x8b999b,9,1,4);
      for(let i=-4;i<=4;i++)g.box(i*1.714,2.137,.132,.059,4.19,.078,metal,5);
      for(const h of [.329,3.215,4.18])g.box(0,h,.135,15.831,.055,.107,metal,5);
      for(let i=0;i<4;i++){
        box(x,1.31,-4.73*(i+1)+2.192,.39,3.066,.396,post,5);
        box(x*.76,4.673,-2.02-i*3.8,.092,.056,2.036,0xffe7bd,0,0,1.491)
      }
      const back=f.sub(side*3.17,0,-1.021);
      back.box(0,1.6,0,.221,3.21,.184,0xa49d83);
      back.box(0,1.832,.195,.362,.914,.058,0x24507d,5);
      back.print(0,1.902,.231,.29,.216,atlas.label('↓','#f5f4ea','bold sans-serif',0,'',128,96),.47)
   }
   box(0,3.92,-.079,6.571,.987,.182,0x1e292e);
   box(0,3.839,.027,6.44,.77,.071,0x142740);
   print(.332,3.818,.09,5.207,.365,atlas.label('Vancouver City Centre Station','#f9f6ec','bold sans-serif',0,'',1024,96),1.12);
   const Tmark=atlas.label('T','#f9feff','900 sans-serif',0,'#163565',192,192);
   print(-2.814,3.856,.097,.511,.542,Tmark,1.25);
   box(-4.013,4.105,-.357,.916,.92,.168,0x1d385d);
   print(-4.013,4.106,-.265,.895,.87,Tmark,1.45);
   // Two readable faces on the projecting sign, with an unlettered
   // narrow edge toward Granville, as seen from the east of the entrance.
   const back=f.sub(-4.013,4.106,-.451,PI);
   back.print(0,0,0,.895,.87,Tmark,1.18);
   // Deep shaded threshold, reader gates, map and hand rails.
   box(0,1.733,-7.05,6.58,3.513,.146,0x141e1f);
   for(let j=-2;j<=2;j++){
     const i=j*1.073;
     box(i,.67,-2.867,.277,.952,1.519,0x757e7e,5);
     box(i,1.168,-2.867,.289,.114,1.595,black,5);
     box(i,1.212,-2.282,.173,.072,.211,0xffd04a,0,0,.74);
     box(i,.926,-2.093,.114,.076,.026,0x16ff94,0,0,1.618);
     if(j!==2)box(i+.433,.786,-2.734,.49,.819,.038,0x3a5d63,5)
   }
   for(let j of [-1,1])f.tube([3.06*j,1.325,-1.75],[3.06*j,.47,-6.36],.067,metal,.067,5);
   box(.08,.232,-1.48,6.072,.035,.409,0xe0b84d);
   for(let i=0;i<21;i++)box(-2.686+i*.272,.245,-1.49,.031,.024,.346,0xd3a241);
   for(const z of [-2.3,-5.6]){
     box(0,3.234,z,5.931,.136,.17,black);
     box(0,3.156,z,5.315,.04,.067,0xffe9b6,0,0,1.56)
   }
 });
}

// A continuous glass curtain wall wraps each podium corner. Deep mullions
// and structural fins silhouette against the sky rather than relying on UVs.
function glazedBlock(b,x,y,z,w,h,d,col,style=5,pitch=1.67){
 const f=streetFrame(b,x,y,z);
 f.box(0,h*.5,0,w-.121,h,d-.123,0x344048);
 for(let j=0;j<4;j++){
   const wide=j%2?d:w,depth=j%2?w:d;
   const g=f.sub(0,0,0,j*PI*.5).sub(0,0,depth*.5);
   const n=max(1,Math.round(wide/pitch)),floors=max(1,Math.round(h/3.84));
   g.pane(0,h*.5,.002,wide,h,col,n,floors,style);
   for(let k=0;k<=n;k+=2)g.box(wide*(k/n-.5),h*.5,.036,.072,h+.086,.188,col,5);
   for(let i=0;i<=floors;i++)g.box(0,h*i/floors,.042,wide,.094,.101,col,5)
 }
 f.box(0,h-.074,0,w+.28,.27,d+.28,col,5);
 f.box(0,h+.437,0,w*.57,.859,d*.53,0x616463,5)
}

function pacificCentre(spec,custom){
 const {batch,ground,pool,atlas}=spec;
 for(const k of [359025302,1492023711,1492023709,1492023710,51185396,362303292,359898184,
                  359898185,362303293,197598618,359024657,197598624,114505107,1373537715,
                  51185381,138641314,359247704,359247769,361502508,361502509,51185380])custom.add(k);
 granvilleClock(spec);
 cityCentre(spec);
 const dark=0x1b292e,steel=0x747e80,cream=0xe1d5bd,bronze=0x8d694a;
 // The former Bay department store, now represented by its heritage shell.
 batch(b=>{
   const y=ground(13,-193);
   const f=streetFrame(b,12.51,y,-191.93);
   f.box(39.489,13.6,-53.85,78.898,38.133,107.13,cream,2);
   for(const [q,w] of [[f.sub(39.46,0,0),78.92],[f.sub(0,0,-53.61,PI*.5),107.22],[f.sub(78.92,0,-53.61,-PI*.5),107.22]]){
     const n=Math.round(w/5.15);
     q.pane(0,17.45,.101,w,26.54,0xe4d6bb,n*2,6,3);
     q.pane(0,.625,.077,w,8.889,0x4a4842,n*3,1,4);
     for(let j=0;j<=n;j++){
       const v=(j/n-.5)*(w-.747);
       q.box(v,14.21,.236,.856,32.99,.868,cream,2);
       q.box(v,6.356,.449,1.199,.57,1.04,cream,2);
       q.box(v,28.22,.421,1.238,.723,1.127,cream,2)
     }
     for(const y of [3.861,5.779,28.848,31.472,32.167])q.box(0,y,.339,w+.298,.354,1.276,cream,2);
     q.box(0,4.118,1.09,w,.156,2.77,dark,5);
     q.box(0,4.092,2.49,w,.279,.139,bronze,5);
     for(let j=0;j<n;j++)q.tube([(j/n-.454)*w,5.786,.509],[(j/n-.454)*w,4.188,2.371],.031,steel,.031,0,0,4)
   }
 });
 batch(b=>{
   glazedBlock(b,-67.58,30.83,-145.05,46.087,126.058,35.516,0x161e22,1);
   glazedBlock(b,69.4,31.82,-140.6,41.45,136.1,42.51,0x3c3534,1);
   glazedBlock(b,-30.6,42.05,-209.95,35.48,65.02,37.32,0x322b2a,1);
   glazedBlock(b,-30.1,40.13,-319.9,34.77,86.68,35.43,0x36312f,1);
   // Low glass rotunda and broad masonry retail base of the mall.
   const f=streetFrame(b,-51.94,32.51,-191.02);
   f.box(0,4.409,-77,78.42,22.19,153.248,0x807975,2);
   glazedBlock(b,-51.65,29.4,-222.1,78.64,13.492,61.14,dark,5,2.116);
   f.box(15.411,9.861,.121,41.24,.62,7.18,bronze,3);
   f.box(15.41,5.016,.153,33.81,9.546,1.283,0x192a35,5);
   f.print(15.732,5.862,.889,15.462,1.553,atlas.label('PACIFIC CENTRE','#fff7e3','sans-serif',7,'',768,96),.92);
   const g=f.sub(39.58,0,-28.64,-PI*.5);
   g.print(5.23,5.727,.487,14.5,2.411,atlas.label('ARITZIA','#f4eee3','sans-serif',5),.79);
   for(let j=0;j<7;j++)f.box(-4.158+j*6.403,.28,j*.532,6.39,.153+j*.036,.533,0x92908c,2)
 });
 // Vancouver Centre, Vancouver Centre II behind it and the stone tower.
 batch(b=>{
   const y=ground(11.52,-136);
   const f=streetFrame(b,11.47,y,-139.53,PI*.5);
   f.box(0,5.8,-18.39,46.625,15.231,36.77,0xb3a99b,2);
   f.box(0,9.11,.22,46.59,6.643,.236,0xc4bba6,2);
   f.pane(0,8.41,.37,45.8,4.418,dark,18,1,5);
   for(let k=0;k<5;k++){
     const u=(k-2)*9.316;
     const q=f.sub(u,0,.145);
     shopWindow(spec,q,9.296,['SCOTIABANK','VANCOUVER CENTRE','FLOWERS','COFFEE','TOM LEE MUSIC'][k],[2,0,3,7,4][k]);
     f.box(u,5.18,.519,9.29,.301,1.43,cream,2)
   }
   const n=f.sub(-23.34,0,-18.28,PI*.5);
   n.pane(0,4.527,.144,36.611,10.444,0x75604a,17,3,0);
   n.box(0,11.49,.292,36.959,2.39,.562,0xb12d27,5);
   n.print(-.82,11.6,.614,22.2,1.431,atlas.label('Scotiabank','#fff6e4','bold sans-serif',2),1.03);
   f.box(0,13.462,.021,46.921,.403,.888,cream,2);
   pool(10.83,-136,0xffab74,10,.357,23)
 });
 const east=[
   [-92.5,-72.63,0xdacbb6,'KANDY KORNER',2],
   [-72.63,-54.13,0xe6dbc5,'Sleep Country',5],
   [-54.13,-32.475,0xc6bdb2,'BEST BUY',5],
   [-32.475,-11,0xdbd4c4,'LONDON DRUGS',5]
 ];
 for(const [a,e,col,name,k] of east){
   const z=(a+e)*.5,w=e-a,y=ground(11.4,z);
   batch(b=>{
     const f=streetFrame(b,11.32,y,z,PI*.5);
     f.box(0,9.572,-18.87,w-.024,23.35,37.352,col,2);
     f.box(0,12.469,-.086,w-.016,16.748,.361,col,2);
     f.pane(0,7.577,.133,w-.255,3.636,0x2a3a46,Math.round(w/1.832),1,1);
     for(const h of [5.643,9.514,20.687])f.box(0,h,.261,w,.233,.45,0x918978,5);
     for(let j=0;j<6;j++)f.box(w*(j/6-.5)+.22,14.968,.118,.129,10.475,.094,cream,2);
     shopWindow(spec,f,w,name,k);
     if(name==='BEST BUY'){
       f.box(.3,13.111,.587,12.87,5.216,1.161,0x1c4072);
       f.print(0,13.25,1.215,11.2,1.862,atlas.label(name,'#fff4d7','900 sans-serif',1),1.029)
     }
     if(name==='LONDON DRUGS'){
       const g=f.sub(w*.5,0,-18.691,-PI*.5);
       g.pane(0,6.714,.204,37.742,12.36,0x273645,19,3,5);
       g.box(0,7.378,.294,37.694,2.44,.418,0x213d73);
       g.print(5,7.427,.544,18.721,1.381,atlas.label('LONDON DRUGS','#ebf4ff','bold sans-serif',1),1.22);
       bladeSign(spec,f,'DRUGS',6.68,5.08,1.759,10.163,'#102642','#418bff',false)
     }
   })
 }

 // Southwest side of Georgia down to Robson. The office levels overhang
 // the double-height shops, with an exposed buff panel band between them.
 batch(b=>{
   const f=streetFrame(b,-12.45,31,-67.28,-PI*.5);
   f.box(0,14.4,-37.48,106.68,31.53,74.42,0x948472,2);
   glazedBlock(b,-49.13,47.841,-67.47,73.137,24.17,106.758,0x37444b,5,1.62);
   glazedBlock(b,-55.83,68.283,-74.28,49.562,6.493,74.921,0x424d53,1,1.718);
   for(const [g,w] of [[f,106.684],[f.sub(-53.343,0,-37.29,PI*.5),74.3],[f.sub(53.343,0,-37.29,-PI*.5),74.32]]){
      g.box(0,13.074,-.131,w,7.835,.711,0xd8cbb6,2);
      g.box(0,17.048,.047,w,.149,.671,steel,5);
      g.pane(0,4.34,.014,w,10.098,dark,Math.round(w/2.12),2,5);
      for(let i=0;i<=Math.floor(w/2.116);i++){
        const u=(i/Math.floor(w/2.116)-.5)*w;
        g.box(u,4.229,.119,.092,11.191,.243,dark,5);
        g.box(u,13.175,.25,.053,7.231,.064,0xaea599,5)
      }
      g.box(0,4.517,.68,w,.189,1.932,dark,5);
      g.box(0,9.483,.239,w,.312,.625,dark,5);
      for(const side of [-1,1]){
         g.box(side*(w*.5-.772),10.04,.299,.287,19.96,.343,steel,5);
         g.box(side*(w*.5-.749),12.291,.529,.108,11.394,.096,0xffdfac,0,0,1.437)
      }
   }
   for(let i=0;i<10;i++){
      const u=10.66*(i-4.5),h=ground(-12,-67.28-u)-31;
      const g=f.sub(u,h,.211);
      g.box(0,.216,.121,10.627,.41,.35,0x393634);
      for(let j of [-1,0,1]){
        const tint=i%2?0xffdda3:0xfffcdd;
        g.box(j*3.391,3.57,.131,2.65,.077,.144,tint,0,0,.875);
        g.pane(j*3.391,1.941,.09,3.35,3.109,0x24262a,2,1,4)
      }
      for(const j of [-1,1])g.box(j*5.259,2.1,.131,.189,4.649,.373,0x373536,5);
      pool(-11.8,-67.28-u,0xffcc83,6,.246,9)
   }
   const address=atlas.label('PACIFIC CENTRE','#ffefd1','sans-serif',9,'',768,96);
   f.print(-40.02,10.616,.342,22.826,1.697,address,1.53);
   f.sub(-53.382,0,-16.09,PI*.5).print(0,11.397,.26,22.6,1.86,address,1.42);
   const t=f.sub(53.542,0,-18.152,-PI*.5);
   t.print(-6.71,35.851,.461,15.831,2.026,atlas.label('Microsoft','#fffee8','sans-serif',0),.658)
 });
}
