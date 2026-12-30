// Nikaido, 150–3580 Moncton Street. The north elevation and individual
// displays follow the shop's public photos. Interior dimensions are an
// interpretation within the mapped Hepworth Block, not a surveyed plan.
function paperAndTea({decor,U,village,animations,maps,gl}){
 const kit=shopStudio({decor,U,maps,village,gl});
 const {batch,bake,print,tag,turn,tube,rng}=kit;
 const b=batch(),frame=batch('WALL'),glass=batch('PANE'),oak=batch('TIMBER'),gold=batch('GOLD'),lit=batch('GLOW');
 const ink=0x262529,black=0x171818,ivory=0xf1efe6,cream=0xfff7e6,brass=0xd1a659,walnut=0x71452f;
 const front=(x,y,z,w,h,d,c=ivory)=>frame.box(x,y,z,w,h,d,c);
 const floor=batch('FLOOR');
 frame.box(0,-.133,-6.135,8.26,.24,13.02,0x533a29);
 // The shop's dark flecked floor continues to the door mat.
 floor.box(0,-.007,-6.323,8.105,.042,12.456,0x46464a);
 // Plaster, crown moulding, skirting and the upper part of the street wall.
 for(const k of [-1,1]){
   front(4.017*k,1.688,-6.246,.185,3.58,12.512,0xe7dfd1);
   front(3.904*k,.101,-6.25,.052,.197,12.5);
   front(3.873*k,3.345,-6.25,.112,.157,12.5,cream);
   front(3.89*k,3.24,-6.25,.076,.054,12.5,0xd5ccba);
 }
 front(0,1.741,-12.555,8.22,3.58,.23,0xefeae0);
 front(0,3.512,-6.23,8.254,.169,12.628,0xeeeae3);
 front(0,4.107,-.192,8.265,1.515,.44);
 for(let s of [-1,1]){
   front(0,4.114+s*.618,.055,8.27,.061,.126,0xc8c7c1);
   front(0,4.114+s*.559,.061,8.24,.048,.068,0xeae9e0);
   front(0,4.114+s*.758,.092,8.38,.076,.285);
   front(4.03*s,4.114,.071,.05,1.19,.064,0xdfdcd2)
 }
 // Letterpress brass fascia. The drawn metallic edge remains clean when a
 // player walks right up to the narrow frame without shipping any photos.
 print('fascia',1920,328,(g,w,h)=>{
   g.textAlign='center';g.font='298px "Liberation Serif", Georgia, serif';
   [...'NIKAIDO'].forEach((ch,j)=>{
     const x=w*.5+(j-3)*264;
     g.shadowColor='#44230086';g.shadowBlur=10;g.shadowOffsetY=13;g.shadowOffsetX=3;
     g.fillStyle='#3e230e';g.fillText(ch,x,268);
     g.shadowColor='transparent';
     const metal=g.createLinearGradient(0,43,19,260);
     ['#5b3516','#c68a48','#e4b97b','#7a461e','#9c6333','#e2b069','#492b1b'].forEach((v,i)=>metal.addColorStop(i/6,v));
     g.lineWidth=5.4;g.strokeStyle='#3e2517';g.strokeText(ch,x-2,264);
     g.fillStyle=metal;g.fillText(ch,x-2,264)
   })
 })(0,4.145,.095,4.998,.91);
 // Deep angled bay on the left, a small return on the right and recessed
 // black glazed entrance. Positive local z is the street side.
 function bay(x1,z1,x2,z2){
   const x=(x1+x2)/2,z=(z1+z2)/2,angle=atan2(z2-z1,x2-x1),w=Math.hypot(x2-x1,z2-z1);
   const part=(y,offset,w0,h,d,k=ivory,X=0,geo=frame)=>{
     geo.box(x-sin(angle)*offset+X*cos(angle),y,z+cos(angle)*offset+X*sin(angle),w0,h,d,k,angle)
   };
   part(.438,0,w,.869,.141);
   part(.44,.079,w-.285,.571,.04,0xc3c0b9);
   part(.44,.101,w-.344,.515,.053,0xe8e7e1);
   for(const y of [.046,.845,.894,3.257,3.307])part(y,.023,w+.042,.056,y>.8?.248:.186);
   part(.921,.039,w+.042,.034,.142,0xc6c5c0);
   for(const k of [-1,1]){
     part(2.12,0,.068,2.406,.124,0xdedcd3,k*(w/2-.026));
     part(2.12,.047,.024,2.406,.047,0x878784,k*(w/2-.072))
   }
   part(2.108,0,w-.093,2.35,.008,0xe5f1f2,0,glass)
 }
 bay(-4.03,-.018,-1.174,-.826);
 bay(.303,-.83,1.123,-.83);bay(1.123,-.83,1.123,-.031);bay(1.123,-.031,4.02,-.031);
 for(const x of [-4.019,4.019])front(x,1.671,0,.206,3.389,.31);
 for(const x of [-1.117,.267])front(x,1.686,-.804,.237,3.407,.203);
 front(-.425,2.446,-.8,1.269,.219,.193);
 front(-.425,3.196,-.8,1.263,.224,.194);
 for(let y of [2.36,2.574,3.049])front(-.425,y,-.72,1.261,.045,.104,0xb4afa3);
 glass.box(-.425,2.826,-.775,1.244,.533,.012,cream);
 for(let k of [-1,1])front(-.425+k*.531,1.196,-.763,.089,2.379,.129,ink);
 front(-.425,2.331,-.741,1.12,.073,.139,black);
 tag('150', '', '#292524','#ebca85')(-.425,2.466,-.683,.341,.115);
 front(-.425,.018,-.355,1.335,.033,1.367,0x6a6256);
 for(let j=0;j<34;j++)front(-.425,.038,-.682+j*.029,1.09,.008,.009,0x433e37);
 const hinge=new T.Group();hinge.position.set(.064,.035,-.782);decor.add(hinge);
 const door=batch('WALL',hinge),pane=batch('PANE',hinge),hardware=batch('GOLD',hinge);
 for(let x of [-.93,-.049,-.635,-.341])door.box(x,1.122,0,x===-.93||x===-.049?.086:.033,2.242,.071,ink);
 door.box(-.489,.041,0,.978,.082,.069,ink);
 for(let j=1;j<6;j++)door.box(-.489,.096+.416*j,0,.978,j%5?.035:.187,.069,ink);
 // Lower glazing bead, rubber seal and the brass weather strip.
 for(const side of [-1,1]){
   door.box(-.489,.083,.023*side,.937,.012,.021,0x15171b);
   door.box(-.489,.09,.021*side,.937,.004,.016,0x454747);
   door.box(-.489,.007,.034*side,.963,.005,.006,0x6f604a)
 }
 door.box(-.489,2.204,0,.981,.107,.072,black);
 pane.box(-.489,1.114,0,.902,2.067,.008,0xcff7ff);
 for(let s of [-1,1]){
   hardware.rod([-.93,1.014,0],[-.93,1.014,.097*s],.026,brass,.034,16,true);
   hardware.rod([-.93,1.014,.086*s],[-.785,1.014,.086*s],.018,brass,.014,14,true);
   tag(s>0?'O P E N':'THANK YOU',s>0?'Come on in':'NIKAIDO','#fbf8ef','#27282b')(-.489,1.574,s*.044,.224,.093,s>0?0:PI,0,hinge)
 }
 // The same door swings inwards in response to walking and the accessible
 // entrance shortcut. Once past the jamb, it closes clear of the visitor.
 let previous=-1;
 animations.push((t,st)=>{
   let distance=1e4;
   if(st.free&&!st.dogView){
     const [x,z]=village.tea.local(st.free[0],st.free[2]);
     distance=Math.hypot((x+.426)*1.28,z+.734)
   }
   const wanted=-1.522*(1-ease(1.52,2.81,distance));
   const step=st.dogView||previous<0||t<previous?1:1-exp(-max(0,t-previous)*11);previous=t;
   hinge.rotation.y=mix(hinge.rotation.y,wanted,distance<1.1?1:step)
 });
 // Suspended white track lighting and brass pendants above each island.
 for(const x of [-3.137,-.49,3.079]){
   front(x,3.364,-6.28,.061,.068,12.11,0xcfccc2);
   for(let j=0;j<9;j++){
     const z=-.61-j*1.384;
     b.rod([x,3.335,z],[x,3.222,z],.016,0x857f75);
     const dx=x>0?.044:-.044;
     b.rod([x,3.241,z],[x+dx,3.079,z+.032],.064,cream,.071,14,true);
     lit.rod([x+dx,3.078,z+.032],[x+dx,3.067,z+.032],.059,0xffefd4,.057,16,true)
   }
 }
 // Beam and return post framing the glass cabinets opposite the till.
 front(2.183,1.697,-3.958,.419,3.394,.236,0xebe3d0);
 front(2.183,.078,-3.958,.441,.152,.258,0x343436);
 front(2.181,3.259,-2.155,.421,.424,3.828,cream);
 for(const {x,z} of [village.fittings.pens,village.fittings.cards,village.fittings.tea,village.fittings.ceramics]){
   b.rod([x,3.432,z],[x,2.717,z],.009,ink,.009,4);
   turn(gold,x,2.633,z,[[0,.038],[.099,.038],[.11,.009]],brass);
   turn(oak,x,2.416,z,[[0,.249],[.024,.246],[.15,.14],[.195,.078],[.232,.061],[.239,.043]],0x37332b,32);
   turn(gold,x,2.415,z,[[0,.245],[.019,.25]],brass,32);
   turn(lit,x,2.39,z,[[0,0],[.012,.048],[.025,.229],[.048,.221]],0xffdda4,32)
 }
 const tools={...kit,b,frame,glass,oak,gold,lit,ink,black,ivory,cream,brass,walnut};
 const {notebook,drawer}=shopDisplays(tools,village,decor);
 // The dark mat in Nikaido's portrait of Billy has a tea pot above
 // the shop name. Draw its pile and worn print directly into the atlas.
 print('door-mat',1696,1440,(g,w,h)=>{
   const r=habitatRandom(39852);
   g.fillStyle='#1d2021';g.fillRect(0,0,w,h);
   g.fillStyle='#383b3b';g.fillRect(21,21,w-42,h-42);
   g.strokeStyle='#161818';g.lineWidth=3;g.strokeRect(24,24,w-48,h-48);
   g.save();
   // Readable from the aisle when looking towards the door.
   g.translate(w*.517,h*.543);g.rotate(PI);
   g.fillStyle='#cfb084';g.strokeStyle='#cfb084';
   g.beginPath();
   g.moveTo(-183,38);g.bezierCurveTo(-280,-93,-151,-220,-36,-226);
   g.lineTo(32,-226);g.bezierCurveTo(161,-218,255,-81,185,38);
   g.quadraticCurveTo(154,97,73,109);g.lineTo(80,131);
   g.quadraticCurveTo(0,145,-80,131);g.lineTo(-73,109);
   g.quadraticCurveTo(-156,87,-183,38);g.fill();
   g.beginPath();g.ellipse(0,-219,106,23,0,0,TAU);g.fill();
   g.beginPath();g.ellipse(0,-250,23,27,0,0,TAU);g.fill();
   g.lineWidth=33;
   g.beginPath();g.moveTo(152,-132);g.bezierCurveTo(315,-264,329,-19,174,3);g.stroke();
   g.beginPath();g.moveTo(-166,16);g.bezierCurveTo(-274,-15,-246,-149,-329,-169);
   g.quadraticCurveTo(-313,-183,-263,-183);g.bezierCurveTo(-210,-133,-219,-116,-167,-114);g.fill();
   g.font='bold 153px "Liberation Serif",Georgia,serif';g.textAlign='center';
   [...'Nikaido'].forEach((ch,i)=>g.fillText(ch,104*(i-3),316));
   g.restore();
   const pixels=g.getImageData(g.getTransform().e,g.getTransform().f,w,h);
   const a=pixels.data;
   for(let j=21;j<h-21;j++)for(let i=21;i<w-21;i++){
     const k=4*(w*j+i),v=r(-16,17)+(i%6===1?-7:0)+(j%5===2?3:0);
     // Pale fibres over charcoal, with pinholes in the print.
     const fleck=r(0,1);
     const u=fleck>.96?21:fleck<.07&&a[k]>99?-88:0;
     for(let c=0;c<3;c++)a[k+c]+=u+v
   }
   g.putImageData(pixels,g.getTransform().e,g.getTransform().f)
 })(.003,.0174,-1.914,1.978,1.682,0,-PI/2);
 let previousDrawer=0;
 animations.push((t,st)=>{
   const delta=max(0,t-previousDrawer);previousDrawer=t;
   if(drawer.open&&(!st.free||!village.inside(st.free[0],st.free[2])))drawer.open=false;
   const a=drawer.open?.347:0,o=drawer.object;
   const offset=o.userData.rest??(o.userData.rest=o.position.z);
   o.position.z=mix(o.position.z,offset+a,1-exp(-10.24*delta))
 });
 bake();
 const dog=shopDachshund({decor,U,animations,village});
 let page,pristine;
 return {hinge,drawer,dog,ink:0,stamps:stationeryStamps,mark:stampPrint,inspect:canvas=>inspectFountainPen(gl,canvas),
   get page(){
     if(!page){
       page=notebook.paper();
       // A reset should restore the same swatches and glyphs, independent
       // of the current language, mobile font scaling or device rotation.
       pristine=page.getContext('2d').getImageData(0,0,page.width,page.height)
     }
     return page
   },
   clear(){if(page)page.getContext('2d').putImageData(pristine,0,0)},
   commit(){if(page)notebook.write(page)}
 }
}
