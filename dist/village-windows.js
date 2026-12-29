// Architectural displays. Each item sits in the window recess of its own
// shop. Objects, printed art and the glass share three village-wide meshes.
function villageWindows({decor,U,maps,village}){
 const goods=new Batch(),prints=new Batch(),panes=new Batch(),r=habitatRandom(5110);
 const ball=new T.SphereGeometry(1,10,7),donut=new T.TorusGeometry(.713,.292,7,14),ring=new T.TorusGeometry(.87,.131,7,22);
 const brass=0xecbd69,wood=0x86543a,paper=0xf1e6c8,black=0x202526,navy=0x173543,cream=0xffecd4;
 const colours=[0x904532,0x38a19b,0xf5b141,0xe88357,0x363f61,0xc63a3d,0xecd9a7,0x436d43,0x486796];
 const palette=i=>colours[i%colours.length];
 const art=document.createElement('canvas');art.width=1536;art.height=1024;
 const g=art.getContext('2d'),designs=[
   ['MINI DONUTS','CINNAMON  /  SUGAR','#b45134','donut'],
   ['ICE CREAM','WAFFLE CONES','#c66368','cone'],
   ['WHALE WATCH','SALISH SEA','#205574','orca'],
   ['STEVESTON','BRITISH COLUMBIA','#276873','lighthouse'],
   ['FISH & CHIPS','PACIFIC COD','#214251','fish'],
   ['PIZZERIA','STONE BAKED','#992c32','pizza'],
   ['PIERSIDE','SANDWICHES','#297573','bread'],
   ['LOCAL ART','COASTAL PRINTS','#98543c','mountains'],
   ['THRIFT','VINTAGE GOODS','#8e6145','vase'],
   ['COFFEE','FRESHLY ROASTED','#5a3432','coffee'],
   ['JEWELLERY','THE STUDIO','#275552','ring'],
   ['CHOCOLATE','HANDMADE','#6e3132','choc'],
   ['BOUTIQUE','NEW ARRIVALS','#844853','vase'],
   ['BOOKS','LOCAL AUTHORS','#3c5262','mountains'],
   ['IN BLOOM','FRESH FLOWERS','#426358','flower'],
   ['STEVESTON','FISHING VILLAGE','#28567a','fish'],
   ['MONCTON ST','RICHMOND, BC','#475e60','lighthouse'],
   ['OPEN','WELCOME','#173d3a','open']
 ];
 function shape(c,...p){
   g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()
 }
 function oval(c,x,y,w,h=w){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
 }
 for(let i=0;i<designs.length;i++){
   const [title,sub,base,motif]=designs[i];
   g.save();g.translate(256*(i%6),340*Math.floor(i/6));g.fillStyle=base;g.fillRect(0,0,256,340);
   const bg='#faedc9',navy='#152d39',ochre='#f8ad45',rust='#be4a32',teal='#42848a',dark='#59301c';
   g.strokeStyle=bg;g.lineWidth=3;g.strokeRect(12,12,232,316);
   g.fillStyle=bg;g.textAlign='center';g.font='bold 31px Georgia,serif';g.fillText(title,128,66,209);
   g.font='bold 16px sans-serif';g.fillText(sub,128,291,203);
   g.fillRect(79,306,98,2);oval(bg,128,168,88);
   if(motif==='open'){
     g.fillStyle=base;g.fillRect(14,14,228,312);g.fillStyle=bg;
     g.font='bold 80px Georgia,serif';g.fillText('OPEN',128,187,205);
     g.font='bold 24px sans-serif';g.fillText('STEVESTON',128,255,208);
     g.fillRect(51,92,154,8);g.fillRect(67,110,123,3)
   }else if(motif==='donut'){
     for(let [x,y] of [[128,130],[92,183],[155,192]]){
       oval('#8d3c1a',x,y,37);oval(ochre,x,y-4,34,32);oval(rust,x,y-3,12);oval(bg,x,y+1,8);
       for(let j=0;j<24;j++)oval(bg,x+24*sin(j*2.272),y-4+24*cos(j*2.272),2.1,1.28)
     }
   }else if(motif==='cone'){
     shape(ochre,83,158,172,158,128,243);
     for(let j=0;j<5;j++)shape('#cb783a',92+j*7,174+j*13,163-j*7,173+j*13,162-j*7,177+j*13);
     oval(dark,128,134,38);oval('#fa9a97',104,153,27);oval(teal,154,147,27);oval(rust,132,100,11)
   }else if(motif==='orca'){
     oval(ochre,160,129,34);oval(teal,128,210,77,21);
     g.fillStyle=navy;g.beginPath();g.moveTo(52,121);
     g.bezierCurveTo(92,112,115,126,128,143);g.bezierCurveTo(148,125,169,112,205,120);
     g.bezierCurveTo(185,172,136,145,140,212);g.lineTo(114,212);g.bezierCurveTo(119,151,74,178,52,121);g.fill();
     for(let j=0;j<6;j++){g.fillStyle=bg;g.fillRect(68+16*(j%2),200+4*j,91-j*7,2)}
   }else if(motif==='mountains'||motif==='lighthouse'){
     oval(ochre,159,129,36);
     shape(teal,49,193,98,119,142,182,179,159,207,191,182,216,78,217);
     shape(navy,48,202,90,172,120,197,155,157,204,203,172,227,78,223);
     if(motif==='lighthouse'){
       shape(bg,107,205,118,130,139,130,147,205);shape(rust,106,132,127,109,150,132);
       g.fillStyle=rust;g.fillRect(114,151,28,14);g.fillStyle=navy;g.fillRect(124,183,8,19)
     }
   }else if(motif==='pizza'){
     oval('#c38943',128,166,74);oval('#e16234',128,166,65);oval('#fad98c',128,166,55);
     for(let j=0;j<8;j++)oval(rust,128+43*sin(j*.785),166+43*cos(j*.785),10)
   }else if(motif==='fish'){
     shape(teal,180,162,205,135,201,196,180,176);oval(teal,120,169,66,31);oval(navy,75,160,6);
     for(let j=0;j<6;j++)shape(navy,105+12*j,149,97+12*j,168,106+12*j,186,102+12*j,168)
   }else if(motif==='ring'||motif==='coffee'){
     oval(ochre,129,177,54);oval(bg,129,177,45);
     if(motif==='ring')shape(teal,91,124,111,99,147,99,164,124,128,160);
     else{oval(dark,129,177,39);oval(bg,141,168,13,6);g.fillStyle=ochre;g.fillRect(181,170,18,14)}
   }else if(motif==='choc'||motif==='bread'){
     for(let j=0;j<4;j++){
       const y=126+j*27;
       oval(j%2?dark:'#874623',128,y,65,18);oval(motif==='bread'?ochre:rust,128,y-4,60,12)
     }
   }else{
     for(let j=0;j<7;j++)oval(j%2?ochre:rust,128+44*sin(4*j),129+23*cos(4*j),16);
     oval(teal,128,191,41,39);g.fillStyle=teal;g.fillRect(101,145,54,49)
   }
   g.restore()
 }
 const atlas=new T.CanvasTexture(art);atlas.anisotropy=8;maps.push(atlas);
 function space(pt,angle){
   const part=(x,y,z,w,h,d,c)=>goods.box(...pt(x,y,z),w,h,d,c,-angle);
   const rod=(a,b,r,c,end=r,n=4)=>goods.rod(pt(...a),pt(...b),r,c,end,n,true);
   const oval=(x,y,z,w,h,d,c,geom=ball)=>goods.addGeometry(geom,...pt(x,y,z),angle,w,h,d,c);
   const print=(x,y,z,w,h,i)=>{
     const u=(256*(i%6)+2)/1536,t=1-(340*Math.floor(i/6)+2)/1024;
     const q=(a,b)=>prints.point(pt(x+(a-.5)*w,y+(.5-b)*h,z),paper,u+a*252/1536,t-b*336/1024);
     const j=q(0,1);q(1,1);q(1,0);q(0,0);
     prints.ix.push(j,j+1,j+2,j,j+2,j+3)
   };
   function frame(x,y,z,w,h,i){
     part(x,y,z,w+.045,h+.045,.024,wood);
     part(x,y,z+.014,w,h,.008,cream);
     print(x,y,z+.019,w-.039,h-.039,i)
   }
   function glass(w,h,z,y){
     const p=(x,k)=>pt(x*w*.5,y+k*h*.5,z);
     panes.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),paper)
   }
   function gift(x,y,z,w,h,c){
     part(x,y+h/2,z,w,h,.136,c);part(x,y+h*.91,z,w+.007,.033,.145,shade(c,1.16));
     part(x,y+h/2,z+.006,.022,h+.008,.144,brass);
     for(const s of [-1,1])oval(x+s*.024,y+h+.012,z,.028,.014,.019,brass,ring)
   }
   function vase(x,y,z,w,c){
     rod([x,y,z],[x,y+w*.167,z],w*.27,c,w*.436,7);
     oval(x,y+w*.388,z,w*.48,w*.47,w*.48,c);
     rod([x,y+w*.63,z],[x,y+w,z],w*.245,c,w*.18,7)
   }
   function lamp(x,y,z,d){
     part(x,y-d*.5,z,.009,d,.009,black);oval(x,y-d-.081,z,.075,.075,.063,0xffdf9c);
     rod([x,y-d-.083,z],[x,y-d,z],.132,brass,.048,7)
   }
   return {part,rod,oval,print,frame,glass,gift,vase,lamp}
 }
 const themes={'Outpost Mini Donuts':0,'Sally’s':1,'B&P Ice Cream Coffee':1,'Vancouver Whale Watch':2,
   'Dave’s Fish & Chips':4,'Moncton Pizzeria':5,'Pierside Deli':6,'Marine Arts':7,'Steveston Thrift Shop':8,
   'Lulu Island Designs':12,'Beau Monde':12,'Floria':14,'HEPWORTH  BLOCK':16};
 function entrance(pt,a,width,colour){
   const {part,rod,glass,print}=space(pt,a),w=min(width-.08,1.092);
   const jamb=shade(colour,.65);
   part(0,1.461,.003,width,1.896,.021,jamb);
   part(0,1.476,.023,w-.122,1.696,.026,0x1e3033);
   for(const s of [-1,1]){
     part(s*(w*.5-.044),1.482,.055,.064,1.818,.053,colour);
     part(s*(w*.5-.091),1.482,.051,.017,1.762,.039,0xbba585);
     part(0,1.478+s*.868,.058,w-.07,.045,.054,colour)
   }
   const W=w-.209;
   // Glimpses of lit shelving past the framed glass.
   for(let j=0;j<4;j++){
     const y=.793+j*.291;
     part(.188*W,y,.043,.53*W,.032,.017,0x68442e);
     for(let k=0;k<4;k++){
       const h=r(.087,.193);
       part((.011+.118*k)*W,y+h*.5+.016,.046,.096*W,h,.013,shade(palette(j+k),.398))
     }
   }
   part(0,.856,.069,w-.195,.042,.029,colour);
   part(0,2.022,.069,w-.195,.051,.031,colour);
   part(0,2.199,.067,.283,.032,.014,0xffdaa1);
   part(0,1.476,.063,.026,1.637,.025,colour);
   part(0,1.664,.092,.335,.233,.02,wood);
   for(const s of [-1,1])rod([s*.132,1.768,.095],[0,1.943,.086],.005,paper);
   print(0,1.664,.106,.318,.216,17);
   glass(w-.187,1.692,.111,1.48);
   for(let s of [-1,1]){
     part(-w*.321,1.163+s*.151,.138,.061,.05,.063,brass);
     part(0,.317+s*.186,.066,w-.181,.034,.031,colour)
   }
   part(0,.314,.042,w-.193,.383,.022,jamb);
   part(-w*.321,1.166,.181,.034,.34,.027,brass);
   for(let s of [-1,1])part(s*(w*.5-.104),.322,.072,.034,.384,.027,colour)
 }
 function small(title,j,n,pt,a,width){
   const {part,rod,oval,frame,glass,vase,lamp,gift}=space(pt,a);
   const theme=themes[title]??(title==='Ora Sushi'?4:8);
   const W=width-.141;
   const background=[0x584231,0x394644,0x394f59,0x34484f,0x4b352e,0x573b2c,0x544534,0x435256,0x524339];
   const wall=background[theme]||0x41483c;
   part(0,1.47,.004,W,1.72,.013,wall);
   for(let k=0;k<6;k++)part((k-2.5)*W/6,1.47,.014,W/6-.005,1.72,.008,shade(wall,r(.83,1.19)));
   part(0,.655,.135,W+.015,.092,.302,wood);
   part(0,.616,.274,W+.021,.032,.013,brass);
   glass(W,1.719,.276,1.48);
   const hero=j===0||n>6&&j===n-1;
   if(hero||theme===7||theme===16||theme===2){
     const i=hero?theme:[7,15,3,16][j%4],w=min(W*.641,.569);
     frame(0,1.693,.04,w,w*1.302,i);
     if(W>1.08)lamp(.374*W,2.327,.083,.216)
   }else if(theme===12||theme===8){
     rod([-.46*W,2.09,.144],[.46*W,2.09,.144],.019,brass);
     for(let k=0;k<2;k++){
       const x=(k-.5)*W*.47,c=palette(3*j+k);
       rod([x,2.091,.144],[x,1.944,.144],.008,brass);
       for(let s of [-1,1]){
         rod([x,1.954,.144],[x+s*.191,1.834,.144],.018,wood);
         rod([x+s*.116,1.821,.144],[x+s*.171,1.463,.144],.062,c,.049)
       }
       part(x,1.589,.144,.243,.541,.095,c);
       part(x,1.576,.199,.015,.53,.012,shade(c,1.26));
       for(let l=0;l<4;l++)part(x,1.771-l*.115,.213,.018,.019,.011,paper)
     }
   }else{
     lamp(-.28*W,2.297,.128,.348);lamp(.28*W,2.293,.128,.229);
     frame(0,1.414,.037,.379,.503,theme)
   }
   if([0,1,4,5,6].includes(theme)){
     if(theme===5){
       for(let j=0;j<2;j++){
         const x=W*(j-.5)*.431;
         oval(x,.927,.114,.207,.205,.049,0xaf5b21);oval(x,.927,.143,.185,.186,.037,0xe79c39);
         for(let q=0;q<14;q++){
           const k=2.431*q,d=.039*Math.sqrt(q);
           oval(x+d*cos(k),.927+d*sin(k),.177,.029,.027,.007,q%3===0?0x55702f:q%2?0xc54628:paper)
         }
       }
     }else if(!theme||[4,6].includes(theme)){
       for(let j=0;j<2;j++){
         const y=.733+j*.237;
         part(0,y,.139,W*.94,.035,.244,0xbcae91);
         for(let k=0;k<5;k++){
           const x=W*.177*(k-2);
           if(theme===0){
             oval(x,y+.108,.134,.091,.091,.042,0xca7835,donut);
             oval(x,y+.111,.151,.084,.084,.042,j?0xe59a57:k%2?cream:0x653021,donut)
           }else{
             const c=theme===4?0xe9a254:theme===5?0xbe4a22:0x944829;
             oval(x,y+.077,.134,.091,.06,.081,c);oval(x+.009,y+.101,.152,.089,.049,.075,0xf1ac56);
             part(x,y+.13,.223,.044,.009,.009,cream)
           }
         }
       }
     }else for(let j=0;j<5;j++){
       const x=(j-2)*.164;
       rod([x,.709,.142],[x,.911,.142],.013,0xd89b50,.071,7);
       oval(x,.925,.142,.077,.072,.078,[0xf5999f,cream,0x775744,0xb5d69e,0xffc65e][j]);
       if(j%2===0)oval(x+.009,1.019,.144,.072,.062,.071,j?0xfaaf84:paper)
     }
     part(0,1.166,.21,W,.036,.133,brass);
     for(let s of [-1,1])part(s*W*.463,.929,.23,.029,.48,.025,brass)
   }else if(theme===2&&j%2){
     for(const s of [-1,1]){
       const x=s*.246;
       oval(x,.749,.139,.154,.026,.139,wood);oval(x,.819,.127,.101,.093,.093,0xeec678);
       oval(x,.911,.133,.144,.069,.136,s>0?navy:0xce5e24);oval(x,.897,.219,.142,.017,.073,black)
     }
   }else if(theme===2){
     oval(0,.993,.128,.24,.24,.086,0xeb6b31,ring);
     for(let s of [-1,1]){
       part(0,.993+s*.209,.131,.071,.069,.047,cream);
       part(s*.211,.993,.131,.066,.071,.048,cream)
     }
   }else if(theme===12||theme===7){
     for(let i=0;i<4;i++)gift((i-1.5)*.208,.701,.118,.177,r(.091,.233),palette(j*5+i))
   }else{
     for(let i=0;i<5;i++){
       const x=(i-2)*min(.219,W/5.4);
       vase(x,.701,.136,r(.141,.237),palette(i+2*j));
       if(i%2===0)for(let s of [-1,1]){
         rod([x,.858,.136],[x+s*.049,1.018,.113],.006,0x668248);
         oval(x+s*.049,1.023,.115,.043,.037,.043,palette(3+i+j))
       }
     }
   }
 }
 // Three shelves in each of the recessed bays at the larger shops.
 function bay(f,store,x,side){
   const base=village.street(f.x,f.z)-4.18;
   const pt=(u,h,w)=>{const [X,Z]=f.world(x+u,w);return [X,h+base,Z]};
   const {part,rod,oval,frame,glass,lamp,gift}=space(pt,f.a);
   const brown=0xae6237,slate=0x313b40;
   part(0,5.55,.235,2.864,2.17,.017,store===3?0x452a24:store===4?0x433e39:0x364044);
   glass(2.904,1.889,.737,5.573);
   lamp(1.058,6.517,.486,.139);lamp(-1.057,6.517,.486,.139);
   if(store===1||store===5){
     if(store===1){
       part(-.925,5.956,.511,.831,.36,.396,0x28312e);
       frame(-.924,5.996,.716,.827,.411,13)
     }else for(let j=-1;j<=1;j++)frame(j*.813,5.838,.271,.373,.45,j?4:15);
     return
   }
   function bear(x,y,z,s){
     for(let q of [-1,1]){
       oval(x+s*q*.102,y+s*.169,z,s*.048,s*.04,s*.044,brown);
       oval(x+s*q*.074,y+s*.33,z,s*.044,s*.043,s*.037,brown);
       oval(x+s*q*.073,y+s*.048,z+s*.064,s*.064,s*.049,s*.061,0xdbc198)
     }
     oval(x,y+s*.149,z,.121*s,.123*s,.089*s,brown);
     oval(x,y+s*.277,z,.124*s,.105*s,.098*s,0xd49058);
     oval(x,y+s*.257,z+s*.076,.071*s,.048*s,.044*s,cream);
     oval(x,y+s*.275,z+s*.117,.022*s,.018*s,.013*s,black);
     for(let q of [-1,1]){
       oval(x+s*q*.049,y+s*.302,z+s*.091,.012*s,.014*s,.009*s,black);
       oval(x+s*q*.028,y+s*.193,z+s*.103,.036*s,.022*s,.016*s,navy)
     }
   }
   function truck(x,y,c){
     part(x,y+.117,.498,.387,.107,.199,c);part(x+.092,y+.207,.5,.178,.128,.191,c);
     part(x+.092,y+.221,.598,.119,.071,.013,0xa9e1df);
     part(x,y+.08,.611,.423,.027,.037,paper);
     for(const s of [-1,1]){
       oval(x+s*.129,y+.058,.624,.064,.064,.033,black);
       oval(x+s*.129,y+.058,.654,.031,.031,.007,paper)
     }
   }
   function gem(x,y,k){
     const pad=k%3?0x222525:0xebe0bd;
     part(x,y+.029,.496,.328,.058,.278,pad);
     oval(x,y+.133,.48,.168,.129,.099,pad);
     rod([x,y+.259,.478],[x,y+.343,.478],.075,pad,.088,7);
     for(const s of [-1,1]){
       let p=[x,y+.114,.59];
       for(let j=1;j<=7;j++){
         const a=j/7,q=[x+s*(.071*a+.045*sin(a*PI)),y+.114+.168*a,.588-.047*a];
         rod(p,q,.0057,brass);p=q
       }
     }
     oval(x,y+.115,.601,.031,.036,.012,brass);
     oval(x,y+.116,.61,.022,.027,.014,[0x3b9e8a,0x992838,0x79c3e2][k%3])
   }
   for(let j=0;j<3;j++){
     const h=4.731+j*.53;
     if(store===2){
       for(let i=0;i<5;i++){
         const x=(i-2)*.545,c=palette(i+j+1);
         if((i+j+side+2)%3===1)bear(x,h,.493,1.04);
         else if((i+j+side+2)%3===0)truck(x,h,c);
         else{
           for(let k=0;k<3;k++){
             const X=x+(k===2?0:k===1?.093:-.093),y=h+.09+(k===2?.184:0);
             part(X,y,.48,.179,.179,.181,palette(3*i+k));
             part(X,y,.572,.121,.124,.01,paper);
             oval(X,y,.583,.047,.049,.011,c)
           }
         }
       }
     }else if(store===4){
       for(let i=0;i<6;i++){
         const x=(i-2.5)*.454;
         if((i+j)%3)gem(x,h,i+j);
         else{
           part(x,h+.029,.497,.334,.057,.277,slate);
           rod([x,h+.044,.499],[x,h+.31,.499],.014,brass);
           rod([x-.141,h+.312,.499],[x+.141,h+.312,.499],.012,brass);
           for(let s of [-1,1])oval(x+.083*s,h+.249,.511,.047,.065,.022,brass,ring)
         }
       }
     }else if(store===3){
       for(let i=0;i<5;i++){
         const x=(i-2)*.538;
         if((j+i)%2===0){
           part(x,h+.039,.508,.457,.078,.307,0x68232d);
           part(x,h+.076,.508,.439,.025,.28,0xffc779);
           for(let a=0;a<4;a++)for(let k=0;k<2;k++){
             const X=x+(a-1.5)*.105,t=.44+k*.141;
             oval(X,h+.122,t,.047,.045,.046,[0x4d261b,0x945327,0x3f2324,0xd59356][(i+j+a+k)%4]);
             part(X,h+.145,t+.034,.036,.007,.021,paper)
           }
           part(x,h+.227,.298,.454,.32,.035,0x742b33);
           part(x,h+.227,.32,.394,.259,.015,0xb98956);
           frame(x,h+.231,.348,.212,.266,11)
         }else for(let k=0;k<3;k++)gift(x,h+.112*k,.489,.441-.049*k,.112,k%2?0xe7c392:0x5b232c)
       }
     }
   }
 }
 function bake(){
   ball.dispose();donut.dispose();ring.dispose();
   // Lamps are behind the awning. These small items don't receive the
   // outdoor shadow a second time, and keep a warmer fill at dusk.
   const stock=goods.bake(decor,new T.ShaderMaterial({
     uniforms:{night:U.night},side:T.DoubleSide,
     vertexShader:`attribute vec3 tint;varying vec3 col,n,p;
       void main(){
         col=tint;n=normal;p=position;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
     fragmentShader:`varying vec3 col,n,p;uniform float night;
       void main(){
         vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),v=normalize(cameraPosition-p);
         vec3 lamp=normalize(vec3(.28,1.,.34)+v*.66);
         float band=.5+.5*cos((p.x+p.z)*5.1+p.y*1.77);
         float light=.57+.48*max(0.,dot(N,lamp))+.21*max(0.,N.y)+.083*band;
         float metal=smoothstep(.52,.84,col.r)*smoothstep(.14,.48,col.r-col.b)*clamp(2.*col.g,0.,1.);
         vec3 c=col*light*vec3(1.11,1.01,.912)+vec3(.012,.018,.023);
         c+=vec3(1.,.925,.76)*(.075+.48*metal)*pow(max(0.,dot(N,normalize(lamp+v))),23.);
         c*=mix(vec3(1.),vec3(.72,.591,.467),night);
         gl_FragColor=vec4(mix(c,vec3(.42,.534,.593)*(1.-.77*night),smoothstep(38.,192.,length(cameraPosition-p))),1.);
       }`
   }));
   stock.userData.noBake=true;
   const printed=prints.bake(decor,new T.ShaderMaterial({
     uniforms:{night:U.night,sheet:uniform(atlas)},side:T.DoubleSide,
     vertexShader:`varying vec2 v;
       void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform sampler2D sheet;uniform float night;varying vec2 v;
       void main(){gl_FragColor=vec4(texture2D(sheet,v).rgb*mix(.926,.415,night),1.);}`
   }));
   printed.userData.noBake=true;
   const glass=panes.bake(decor,new T.ShaderMaterial({
     transparent:true,depthWrite:false,uniforms:{night:U.night},side:T.FrontSide,
     vertexShader:`varying vec3 p,n;varying vec2 v;
       void main(){p=position;n=normal;v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec3 p,n;varying vec2 v;uniform float night;
       void main(){
         vec3 a=normalize(p-cameraPosition),b=reflect(a,normalize(n));
         float q=(b.x+b.z)*8.+(p.x+p.z)*.14;
         float roof=.13+.08*sin(floor(q*.66)*46.13);
         float skyline=smoothstep(roof-.012,roof+.016,b.y);
         float f=pow(1.-abs(dot(a,n)),4.);
         float edge=smoothstep(.41,.49,abs(v.x-.5));
         float bar=1.-smoothstep(.04,.09,abs(.5-fract(q+v.y*.07)));
         vec3 c=mix(vec3(.24,.33,.389)+.26*bar,vec3(.63,.793,.876),skyline);
         gl_FragColor=vec4(c*mix(1.,.27,night),.083+.25*f+.043*skyline+.059*edge);
       }`
   }));
   glass.userData.noBake=true
 }
 return {bake,small,bay,entrance}
}
