// Place the fishermen's float, food counter, village shops and Pajo's in
// separate metre-scale frames. The market and its occupants stay together.
function buildSteveston({decor:parent,U,portraits,animations,waterY,village,gl}){
 const {wharf,cafe,ice,seafood,tea,street}=village,groups=new Map();
 const animationStart=animations.length;
 let decor,b,logs,boards,box;
 function group(frame,offset=0){
   if(groups.has(frame))return groups.get(frame);
   const o=new T.Group(),[x,z]=frame.world(0,0);
   o.position.set(x,offset,z);o.rotation.y=frame.a;parent.add(o);
   groups.set(frame,o);return o
 }
 function select(frame,offset){
   if(decor){
     if(b.ix.length)b.bake(decor,mat(U,'OBJECT',true));
     if(boards.ix.length)boards.bake(decor,mat(U,'PLANKS',true));
     if(logs.ix.length)logs.bake(decor,mat(U,'BARK',true))
   }
   decor=group(frame,offset);
   b=new Batch();logs=new Batch();boards=new Batch();box=b.box.bind(b)
 }
 select(wharf);
 harbourSeal(decor,U,animations,waterY,13.54,44.46,0);
 harbourSeal(decor,U,animations,waterY,13.35,51.6,6);
 // Float rail, upper lookout and pilings at the entrance to the village.
 const perches=[[20.88,2.651,49.2,-.65],[20.88,2.651,46.8,-1.39],[26.86,5.28,17.97,-2.26],
   [9.14,5.28,15.3,1.06],[21.54,2.651,53.12,3.12],[34.86,2.651,64,-.89]];
 perches.forEach(([x,y,z,a],j)=>quaysideGull(j===5?group(cafe):decor,U,animations,[x,y,z],a,j));
 for(let j=0;j<4;j++){
   quaysideGull(decor,U,animations,[4.6+j*.84,5.29+j*.82,59+j*.73],-1.02+j*1.58,j,true)
 }
 const r=habitatRandom(17),rod=(a,c,w,k)=>b.rod(a,c,w,k,w,4);
 const cream=0xfff1ce,iron=0x26393d,red=0xb43929,gold=0xffbb15,sea=0x127579,wood=0x865334;
 const colors=[red,sea,gold,cream,0x468cac,0xe27749,0x24374f],pick=()=>colors[Math.floor(r(0,7))];
 const maps=[],shrimp=wharfShrimp(U,animations);
 function sign(x,y,z,w,h,title,sub,bg,ink='#fff3d7',angle=0){
   const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);
   const g=c.getContext('2d'),H=c.height;
   g.fillStyle=bg;g.strokeStyle='#e6b768';g.lineWidth=7;
   g.beginPath();g.moveTo(6,H-6);g.lineTo(6,6);
   g.lineTo(1018,6);
   g.lineTo(1018,H-6);g.closePath();g.fill();g.stroke();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
   g.font='bold '+Math.min(H*(sub?.46:.68),164)+'px Georgia,serif';
   g.fillText(title,512,H*(sub?.39:.53),952);
   if(sub){g.font='bold '+Math.min(H*.19,76)+'px sans-serif';g.fillText(sub,512,H*.8,920)}
   return panel(c,x,y,z,w,h,angle)
 }
 function panel(c,x,y,z,w,h,angle){
   const g=c.getContext('2d'),rng=habitatRandom(38);
   g.globalCompositeOperation='source-atop';
   for(let j=0;j<c.width*c.height/115;j++){
     g.fillStyle=j%2?'#efddb01c':'#37291921';
     g.fillRect(rng(0,c.width),rng(0,c.height),rng(1,12),rng(.5,2.3))
   }
   const map=new T.CanvasTexture(c);map.anisotropy=8;maps.push(map);
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.5}));
   m.onBeforeRender=()=>m.material.color.setScalar(1-.68*U.night.value);
   m.position.set(x,y,z);m.rotation.y=angle;m.userData.noBake=true;decor.add(m);return m
 }
 function deck(x,w,start,end){
   for(let z=start;z<end;z+=.25){
     const a=wharfHeight(z),d=wharfHeight(z+.25),l=x-w/2,h=x+w/2;
     for(let L=l;L<h;){
       const R=min(L+(L===l?r(1,4):3.65),h),c=shade(0x998871,r(.84,1.12));
       boards.quad([L,a,z],[R,a,z],[R,d,z+.25],[L,d,z+.25],c,shade(c,.92));L=R;
     }
   }
   for(const s of [-1,1]){
     const X=x+s*(w/2-.12);
     rod([X,wharfHeight(start)-.19,start],[X,wharfHeight(end)-.19,end],.25,wood);
   }
 }
 deck(-38,216,2.5,10.5);deck(18,18,10.5,20);deck(18,4,20,38);deck(18,6,38,79);
 const {rampX,rampStart,rampLevel}=village;
 for(const [l,h] of [[-145.81,rampX-1.487],[rampX+1.487,-92.32],[-89.61,9.066],[26.934,69.73]]){
   const n=Math.ceil((h-l)/3.085);
   for(let j=0;j<=n;j++){
     const x=mix(l,h,j/n);
     logs.rod([x,.3,10.28],[x,5.26,10.28],.152,wood,.147,8,true);
     box(x,5.29,10.28,.35,.09,.35,iron)
   }
   for(const y of [4.53,5.17])box((l+h)*.5,y,10.28,h-l,.09,.12,iron)
 }
 box(-38,3.81,10.43,216,.63,.28,wood);
 for(const x of [16.1,19.9]){
   for(let z=20;z<38;z+=1.5){
     const a=wharfHeight(z),d=wharfHeight(z+1.5);
     for(const h of [.12,.55,1.06])rod([x,a+h,z],[x,d+h,z+1.5],.05,cream);
     rod([x,a,z],[x,a+1.1,z],.06,iron);
     rod([x,a+.1,z],[x,d+1,z+1.5],.03,iron)
   }
   logs.rod([x,.2,17],[x,9.63,17],.24,wood,.21,8,true);
   box(x,9.65,17,.49,.12,.49,iron)
 }

 // Paint letters along a circular arc, with the smaller oval suspended below.
 function gateway(){
   const c=document.createElement('canvas');c.width=2048;c.height=664;
   const g=c.getContext('2d'),cx=1024,cy=2830,R=2560;
   g.translate(cx,cy);
   function band(radius,w,color){
     g.lineWidth=w;g.strokeStyle=color;g.beginPath();
     g.arc(0,0,radius,-PI/2-.378,-PI/2+.378);g.stroke()
   }
   band(R,310,'#251c14');band(R,267,'#bc985a');band(R,243,'#101a26');band(R,212,'#1b3970');
   const title="FISHERMAN’S WHARF";
   g.font='bold 151px Georgia, serif';g.textBaseline='middle';g.textAlign='center';
   g.fillStyle='#fff0cb';g.shadowBlur=6;g.shadowColor='#101523';g.shadowOffsetY=6;
   const widths=Array.from(title,t=>g.measureText(t).width+6),sum=widths.reduce((a,b)=>a+b);
   let a=-.351;
   Array.from(title).forEach((t,j)=>{
     const w=.702*widths[j]/sum;
     g.save();g.rotate(a+w/2);g.fillText(t,0,-R+8);g.restore();a+=w
   });
   g.resetTransform();g.shadowBlur=g.shadowOffsetY=0;
   g.fillStyle='#28221e';g.lineWidth=7;g.strokeStyle='#a58954';g.beginPath();
   g.ellipse(cx,523,564,121,0,0,TAU);g.fill();g.stroke();
   g.fillStyle='#ffe6bc';g.font='bold 98px Georgia,serif';g.fillText('S T E V E S T O N',cx,501);
   g.font='32px sans-serif';g.fillText('B R I T I S H   C O L U M B I A    •    C A N A D A',cx,580);
   panel(c,18,8.51,16.62,5.1,1.654,PI);
 }
 gateway();
 for(const x of [16.1,19.9]){
   for(const h of [4.42,6.57,7.96,8.54,9.27]){
     b.rod([x,h,17],[x,h+.09,17],.25,iron,.25,8,true);
     b.rod([x,h+.045,16.77],[x,h+.045,16.71],.039,0xb1a598,.039,6,true)
   }
   for(let j=0;j<14;j++){
     const h=4.66+j*.048;
     b.rod([x,h,17],[x,h+.044,17],.261,shade(0xbd9560,.79+.17*sin(j)),.263,8)
   }
   box(x,8.2,16.81,.26,.89,.21,wood);
   rod([x,7.6,17],[x,7.91,16.39],.043,iron);
   b.rod([x,7.91,16.39],[x,7.77,16.39],.067,iron,.17,8,true);
   b.rod([x,7.77,16.39],[x,7.73,16.39],.123,cream,.119,8,true)
 }
 const detail=habitatRandom(89);
 function ring(x,y,z,R,vertical=true,life=false){
   const pt=a=>[x+R*cos(a),y+(vertical?R*sin(a):0),z+(vertical?0:R*sin(a))];
   for(let j=0;j<32;j++)rod(pt(j*PI/16),pt((j+1)*PI/16),life?.079:.026,life?(j%8<2?cream:0xd44b1a):0xae8552)
 }
 function line(p,q,sag,thick=.017,col=iron){
   let prev=p;
   for(let j=1;j<=12;j++){
     const t=j/12,n=p.map((v,i)=>mix(v,q[i],t)-(i===1?4*t*(1-t)*sag:0));
     rod(prev,n,thick,col);prev=n
   }
 }
 // Rails and rub strips protect the edges of the upper pier and cafe float.
 function rail(x,z,X,Z,h){
   const n=Math.ceil(Math.hypot(X-x,Z-z)/1.68);
   for(let i=0;i<=n;i++){
     const u=mix(x,X,i/n),v=mix(z,Z,i/n);
     box(u,h+.51,v,.14,1.04,.14,wood);box(u,h+1.06,v,.18,.07,.18,iron);
     for(const k of [.18,.81])box(u,h+k,v-.073,.035,.035,.025,cream)
   }
   for(const k of [.12,.41,.7,1.01])rod([x,h+k,z],[X,h+k,Z],k===1.01?.091:.048,k===1.01?0xb58a56:wood)
 }
 for(const s of [-1,1]){
   const x=18+s*8.86;
   rail(x,12,x,19.86,4.18);rail(x,19.86,18+s*2.12,19.86,4.18);
   rail(18+s*2.12,19.86,18+s*2.12,17.21,4.18);
   line([18+s*2.12,5.18,17.2],[18+s*4.2,5.2,12.4],.41,.048,0xb89665);
   const X=18+s*4.2;
   logs.rod([X,3.8,12.4],[X,5.56,12.4],.16,wood,.16,8,true);
   for(let j=0;j<5;j++)ring(X,5.17+j*.042,12.4,.17,false);
   for(let j=0;j<7;j++)ring(X+s*.44,4.21+.043*j,12.9,.26+.02*sin(j),false);
   line([X,5.3,12.4],[x,5.21,12],.54,.046,0xb89665)
 }
 rail(20.88,38.08,20.88,78.83,1.55);
 rail(15.16,78.83,16.06,78.83,1.55);
 rail(20.88,78.83,19.901,78.83,1.55);
 ring(21.1,4.79,19.71,.34,true,true);
 for(let j=0;j<6;j++){
   const z=39+j*7,x=15.29;
   box(x,1.62,z,.3,.14,.17,iron);box(x,1.74,z,.48,.075,.09,iron);
   if(j>=4)line([x,1.75,z],[13.7,1.87,z+2.3],.28,.028,cream);
   for(let k=0;k<5;k++)ring(x+.23,1.58+k*.039,z+.65,.23+.017*sin(k),false)
 }

 function roof(x,y,z,w,d,c){
   for(const s of [-1,1]){
     const l=x+s*(w/2+.28),a=z-d/2-.55,f=z+d/2+.55;
     b.quad([x,y+2,a],[x,y+2,f],[l,y,f],[l,y,a],c);
     rod([x,y+2,f],[l,y,f],.12,cream);
     b.tri([x,y+2,f-.08],[l,y,f-.08],[x,y,f-.08],shade(c,1.55))
   }
 }
 const shops=[
 null, // Nikaido is the full-depth shop in nikaido.js.
 ['Village Books','BOOKS   &   COFFEE','#643528',0xc07248],
 ['Splash','TOY SHOP','#0b6782',0x88b1ad],
 ['Sinfully the Best','HANDMADE CHOCOLATES','#662738',0xd8a46c],
 ['Juvelisto','JEWELLERY   •   STUDIO','#25444e',0x718c88],
 ['Steveston Fish','WILD PACIFIC SEAFOOD','#992e23',0xb74730],
 ['Timothy’s','GELATO   •   FROZEN YOGURT','#183959',0xe3dbbd]
 ];
 const rounded=new T.SphereGeometry(1,12,8);
 const oval=(p,w,h,d,c,a=0)=>b.addGeometry(rounded,...p,a,w,h,d,c);
 const chips=new T.IcosahedronGeometry(1,0);
 chips.setIndex(Array.from({length:chips.getAttribute('position').count},(_,i)=>i));
 const salmon=new Life.Shape();
 marketSalmon(salmon);
 const sample=salmon.build(decor,U,{cloth:true});
 function fish(x,y,z,kind=0,berth=null){
   const rng=habitatRandom(104+kind);
   box(x,y-.47,z,1.62,.93,.86,wood);
   for(let j=0;j<6;j++)box(x,y-.83+.15*j,z,1.65,.135,.9,shade(wood,rng(.76,1.16)));
   box(x,y,z,1.64,.09,.88,0xc6d8d7);
   for(const s of [-1,1]){
     box(x+s*.79,y+.04,z,.07,.17,.96,0x65737a);
     box(x,y+.04,z+s*.45,1.62,.17,.06,0x869496)
   }
   // Crushed ice, with smaller translucent-looking facets along each rim.
   box(x,y+.056,z,1.51,.051,.82,0xabbdbd);
   for(let j=0;j<582;j++){
     const size=rng(.017,.061),xx=rng(-.736,.736),zz=rng(-.386,.386);
     const edge=max(abs(xx)/.736,abs(zz)/.386);
     const contact=kind===0?(1-ease(.018,.129,abs(xx-Math.round(xx/.29)*.29)))*(1-ease(.18,.38,abs(zz))):0;
     b.addGeometry(chips,x+xx,y+.085+edge**5*.019-.007*contact,z+zz,rng(0,PI),size,rng(.013,.04),size*.86,shade(0xd9e9f0,rng(.8,1.12)*(1-.39*contact)))
   }
   if(kind===1){
     shrimp.display(decor,false);
     return
   }
   if(kind===2){
     // Each mantle has eight tapering arms. Curl their ends back over the ice.
     for(const s of [-1,1]){
       const X=x+s*.355,Y=y+.138,Z=z-.036,skin=s<0?0x953f36:0x803641;
       oval([X,Y+.069,Z-.119],.141,.118,.188,skin,.23*s);
       oval([X,Y+.043,Z+.038],.128,.089,.118,shade(skin,1.16));
       for(let j=0;j<8;j++){
         const a=(j-3.5)*.59+.1*s,hand=j%2?1:-1;
         let p=[X,Y,Z+.03],w=.044;
         for(let k=1;k<=22;k++){
           const t=k/22,angle=a+hand*(.46*sin(5*t)+4.8*t**4);
           const next=[p[0]+.016*sin(angle),Y+.012*sin(7*t+j)+.022*t,p[2]+.016*cos(angle)];
           const radius=.041*(1-t)**.82+.004;
           b.rod(p,next,w,shade(skin,1+.17*sin(j+k*.42)),radius,4);
           if(k%2===0&&k>3){
             for(const d of [-1,1]){
               const cup=[next[0]+d*.46*radius*cos(angle),next[1]+.84*radius,next[2]-d*.46*radius*sin(angle)];
               oval(cup,radius*.31,radius*.18,radius*.31,0xf6c59f)
             }
           }
           p=next;w=radius
         }
       }
     }
     return
   }
   for(let j=-2;j<=2;j++){
     const onBoat=berth!==null,d=j*.29+rng(-.011,.011),tilt=rng(-.138,.138);
     const mesh=onBoat&&j===-2?sample:sample.clone();
     if(mesh!==sample)decor.add(mesh);
     mesh.position.set(...(onBoat?[8.73+z+rng(-.032,.032),y+.139,berth-d]:[x+d,y+.148,z+rng(-.037,.037)]));
     mesh.rotation.set(-1.09+rng(-.21,.13),tilt+(onBoat?0:-PI*.5),rng(-.041,.041),'YXZ');
     mesh.scale.setScalar(rng(.89,1.073))
   }
 }
 shops.forEach((record,i)=>{
   if(!record)return;
   const [name,sub,bg,c]=record;
   const f=i===6?ice:i===5?seafood:village.storefronts.find(o=>o.i===i).frame;
   select(f,street(f.x,f.z)-4.18);
   const x=-42+i*9,h=i===2?9.06:i%3===0?9.93:8.16;
   box(x,(h+3)/2,-5,8.88,h-3,10,c);
   if(i!==2)roof(x,h,-5,8.88,10,iron);
   else {box(x,h,-.031,8.925,.117,.504,iron);box(x,h-.35,.042,8.917,.553,.136,cream)}
   for(let j=0;j<(h-4.18)/.2;j++)box(x,4.18+j*.2,.018,8.86,.028,.048,shade(c,.65));
   if(i===6){
     wharfGelato({decor,U,b,box,rod,oval,panel,sign,x});
     return
   }
   for(const s of [-1,1]){
     box(x+s*4.26,6,.18,.24,3.65,.38,cream);
     const X=x+s*2.46;
     box(X,5.57,.13,3.03,2.25,.19,iron);
     for(let j=0;j<3;j++){
       box(X,4.69+j*.53,.43,3,.075,.55,wood);
       if(i!==1)continue;
       for(let k=0;k<17;k++){
         const u=X-1.3+k*.163,a=4.73+j*.53,t=r(.18,.416);
         box(u,a+t/2,.48,.145,t,.27,pick());box(u,a+t*.72,.62,.1,.024,.01,cream)
       }
     }
     for(let j=-1;j<=1;j++)box(X+j*1.46,5.56,.715,.069,2.26,.07,cream);
     if(h>9&&i!==2){box(X,8.91,.14,1.57,1.36,.16,cream);for(let j of [-1,1])box(X+j*.35,8.91,.24,.65,1.17,.09,iron)}
     if(i===5)fish(X,5.12,1.19)
   }
   box(x,5.44,.2,1.55,2.54,.32,wood);box(x,5.68,.38,1.27,1.63,.05,iron);
   box(x-.59,5.21,.46,.065,.36,.08,gold);
   for(let k=0;k<20;k++){
     const l=x-4.3+k*.43,t=k%2?cream:i===5?red:i%2?0x8d3320:sea;
     b.quad([l,7.13,.19],[l+.43,7.13,.19],[l+.43,6.62,1.78],[l,6.62,1.78],t);
     box(l+.215,6.52,1.78,.43,.21,.04,t)
   }
   for(const dx of [-3.42,-1.54,1.54,3.42]){
     box(x+dx,6.32,.7,.062,.51,.062,cream);
     box(x+dx,4.51,.73,1.5,.09,.31,wood)
   }
   if(i===5||i===1){
     const X=x-1.38;
     for(const k of [-1,1]){
       box(X+k*.41,4.8,1.74,.06,1.24,.09,wood);
       rod([X+k*.41,4.2,1.1],[X+k*.41,5.39,1.74],.045,wood)
     }
     box(X,4.91,1.74,.84,1.02,.1,wood);
     sign(X,4.91,1.81,.77,.94,i===1?'ESPRESSO':'SALMON',i===1?'BOOKS + COFFEE':'FRESH TODAY','#23332f')
   }
   sign(x,7.734,.29,6.6,.78,name,'',bg);
   sign(x,6.497,1.84,3.85,.41,sub,'',bg);
   box(x-3.8,7.35,1.43,.09,.08,2.9,iron);
   for(let s of [-1,1]){
     const m=sign(x-3.8+s*.016,6.779,2.276,1.37,.511,name,'',bg,undefined,s*PI/2);
     m.material.side=T.FrontSide
   }
   if(i===5||i===1){
     const X=x+3.66;
     b.rod([X,4.18,1.27],[X,4.91,1.27],.28,wood,.385,9,true);
     for(let j=0;j<42;j++){
       const a=j*2.4,l=r(.2,.57),p=[X+l*cos(a),r(4.93,5.43),1.27+l*sin(a)];
       rod([X,4.82,1.27],p,.041,0x467238);b.addGeometry(rounded,...p,0,.088,.063,.087,j%2?red:gold)
     }
   }
 });
 select(wharf);
 function boat(x,z,c,selling=false){
   const mast=detail(7.2,11.5),paint=detail()<.53?cream:0xc6c6b1;
   const hull=[[.18,-7],[1.78,-5],[2.22,-2],[2.22,4],[1.98,6]];
   for(const s of [-1,1]){
     const edge=(j,h)=>[x+s*hull[j][0]*(h<1?.78:1),h+(j===0?.56:0),z+hull[j][1]];
     for(let j=1;j<hull.length;j++){
       for(const [h,t,k] of [[.3,1.56,c],[1.56,1.74,cream],[1.74,1.89,iron]])
         b.quad(edge(j-1,h),edge(j,h),edge(j,t),edge(j-1,t),k);
       b.quad(edge(j-1,1.79),edge(j,1.79),[x,1.79,z+hull[j][1]],[x,1.79,z+hull[j-1][1]],wood);
       rod(edge(j-1,1.87),edge(j-1,2.57),.035,cream);
       rod(edge(j-1,2.57),edge(j,2.57),.038,cream)
     }
     for(let j=-2;j<=4;j+=2){
       const X=x+s*2.32;
       rod([X,2.58,z+j],[X,1.59,z+j],.019,iron);
       b.rod([X,1.04,z+j],[X,1.78,z+j],.18,j===2?red:cream,.15,7,true)
     }
     if(!selling)rod([x,mast-.4,z+1],[x+s*2,2,z+5],.024,iron);
     rod([x,mast-.77,z+1],[x+s*1.69,2.45,z-5],.018,iron);
     box(x+s*1.59,3.54,z-.6,.07,.77,2.56,iron)
   }
   box(x,1.18,z+6,3.95,1.36,.09,c);
   box(x,2.96,z-.6,3.15,2.36,3.35,paint);
   box(x,4.27,z-.6,3.64,.25,3.95,c);
   for(let j=-1;j<=1;j++)box(x+j*.95,3.52,z-2.29,.82,.86,.12,iron);
   rod([x,4.3,z+1],[x,mast,z+1],.086,cream);
   box(x,mast-1.86,z+1,2.42,.13,.16,cream);box(x,5,z,.95,.32,.5,iron);
   box(x+.44,mast-.4,z+1,.88,.56,.04,red);
   for(const side of [-1,1]){
     const X=x+side*1.63;
     for(let i=-1;i<=1;i++)box(X,3.54,z-.6+i*.69,.07,.86,.061,paint);
     rod([X,4.39,z+.9],[X,detail(5.3,7.6),z+1.2],.017,iron);
     if(detail()<.64&&(!selling||side<0)){
       const tip=[x+side*2.68,detail(5.3,7.8),z+4.93];
       rod([x+side*1.8,1.82,z+2.7],tip,.064,cream);
       line([x,mast-.32,z+1],tip,.14);
       line(tip,[x+side*1.7,2,z+5.21],.08)
     }
   }
   box(x,4.54,z-1.7,2.6,.07,.05,iron);
   for(let j=-2;j<=2;j++)box(x+j*.55,4.54,z-1.76,.28,.19,.15,cream);
   if(z<83&&x>0&&x<35)ring(x+.88,2.68,z-2.36,.33,true,true);
   if(!selling)for(let j=0;j<3;j++)box(x+.5,2.06+j*.47,z+4,1.54,.45,1.23,j===2?gold:sea)
 }
 // Work in boat coordinates, with the stern along +Z. The completed batch
 // section is turned east so the counter faces the float across the gunwale.
 function salesBoat(j,z){
   const first=b.vertices.length,c=[0x983328,0x10635c,0x1f3958][j];
   boat(0,0,c,true);
   dockWorker(decor,U,animations,portraits,{id:j,role:j,shrimp:j===1?shrimp:null,origin:[13.61,1.79,z-.35+j*.31],yaw:PI/2});
   fish(0,2.32,5.87,j,z);
   // Stainless prep ledge, digital scale, insulated bins and canvas cover.
   box(0,2.198,5.79,3.56,.083,1.02,cream);
   for(const s of [-1,1]){
     box(s*1.26,1.996,5.72,.72,.36,.79,sea);
     for(const k of [3.43,5.82])rod([s*1.78,1.84,k],[s*1.78,4.02,k],.044,cream);
     for(let i=0;i<3;i++){
       const X=s*1.34,Y=1.99+.32*i,c=i===2?0xc5902d:sea;
       box(X,Y,3.98,.65,.29,.73,c);
       box(X,Y+.149,3.98,.688,.024,.771,shade(c,1.17));
       box(X,Y-.13,3.98,.665,.022,.753,shade(c,.66));
       box(X,Y+.083,4.352,.184,.038,.015,iron);
       box(X,Y+.106,4.359,.207,.013,.021,shade(c,1.22));
       for(let k=-3;k<=3;k++)if(k)box(X+.091*k,Y-(abs(k)>1?0:.032),4.351,.015,abs(k)>1?.277:.185,.021,shade(c,.82));
       box(X,Y-.028,4.356,.132,.068,.016,cream);
       for(let k=-4;k<5;k++)box(X+.011*k,Y-.028,4.366,.004+.0014*sin(k*7),.043,.006,iron)
     }
     line([s*1.72,1.88,5.91],[s*2.06,1.74,6.55],.18,.029,cream);
     box(s*1.78,4.04,4.69,.09,.09,3.19,iron)
   }
   box(-1.235,2.35,5.83,.56,.21,.44,iron);
   box(-1.235,2.48,5.83,.62,.055,.49,0xa7b1b3);
   box(-1.235,2.36,6.06,.28,.078,.014,0x66c9a6);
   for(let k=0;k<4;k++)b.rod([1.235,2.26+k*.076,5.81],[1.235,2.41+k*.076,5.81],.185,cream,.225,6,true);
   for(let k=0;k<20;k++){
     const l=-1.98+k*.198,t=k%2?shade(c,1.13):c;
     b.quad([l,4.33,3.11],[l+.198,4.33,3.11],[l+.198,4.04,6.35],[l,4.04,6.35],t)
   }
   box(0,3.832,6.295,3.96,.459,.113,c);
   for(let i=0;i<5;i++){
     rod([i*.7-1.4,4,5.84],[i*.7-1.4,3.71,5.84],.013,iron);
     oval([i*.7-1.4,3.66,5.84],.045,.062,.045,cream)
   }
   for(const data of [b.vertices,b.normals]){
     const origin=data===b.vertices;
     for(let i=first;i<data.length;i+=3){
       const u=data[i];
       data[i]=(origin?8.73:0)+data[i+2];
       data[i+2]=(origin?z:0)-u
     }
   }
   const bg=['#852f22','#075651','#142e53'][j];
   const banner=name=>sign(15.096,3.832,z,3.86,.434,name,'',bg,undefined,PI/2);
   const label=name=>sign(15.055,2.063,z,1.55,.264,name,'',bg,undefined,PI/2);
   if(j===1){
     shrimp.pair(banner('HUMPBACK SHRIMP'),banner('SPOT PRAWNS'));
     shrimp.pair(label('02   •   HUMPBACK SHRIMP'),label('02   •   SPOT PRAWNS'));
   }else{
     banner(j?'PACIFIC OCTOPUS':'SOCKEYE SALMON');
     label(j?'03   •   OCTOPUS':'01   •   WILD SALMON')
   }
 }
 for(let j=0;j<3;j++)salesBoat(j,41+j*7);
 boat(11.72,70,0x285369);
 // Convert the OSM pier polylines into narrow floats with structural
 // cross beams, rub strips and piles. These service berths flank the
 // separate public market float. Leave the seals' channel open.
 const {piers,middle,extension}=village;
 // The second floating building, west of the market, is reached from the
 // upper boardwalk by a short sloping walkway (OSM way 221923616).
 {
   const [A,B]=piers.get(221923616);
   const pt=(i,s,h)=>{
     const u=i/46;
     return [mix(A[0],B[0],u)+s,mix(4.19,1.578,u)+h,mix(10.32,B[1]-2.16,u)]
   };
   for(let j=0;j<46;j++){
     boards.quad(pt(j,-1.04,0),pt(j,1.04,0),pt(j+1,1.04,0),pt(j+1,-1.04,0),j%2?0xa49a86:0xa59884)
   }
   for(const s of [-1,1]){
     for(let i=0;i<=46;i+=2)rod(pt(i,s,0),pt(i,s,1.04),.027,cream);
     for(const h of [-.086,.52,1.042])rod(pt(0,s,h),pt(46,s,h),h>0?.036:.115,h>0?cream:iron)
   }
 }
 function finger(A,B,w=2.63,top=1.44){
   const [x,z]=A,L=Math.hypot(B[0]-x,B[1]-z),a=atan2(B[1]-z,B[0]-x);
   const p=(u,y,v)=>[x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a)];
   const piece=(u,y,v,l,h,d,k)=>boards.box(...p(u,y,v),l,h,d,k,a);
   piece(L/2,top-.237,0,L,.44,w,0x575046);
   const count=Math.ceil(L/.473);
   for(let j=0;j<count;j++)piece((j+.5)*L/count,top-.043,0,L/count-.008,.082,w,shade(0xb09373,.88+.22*detail(0,1)));
   for(const s of [-1,1]){
     piece(L/2,top-.166,s*w*.49,L,.196,.117,0xd0b697);
     piece(L/2,top-.293,s*w*.493,L,.075,.132,iron)
   }
   for(let j=2.1;j<L;j+=11.73){
     const k=(Math.floor(j/11.73)%2?1:-1)*(w*.5+.054),h=detail(2.717,3.934);
     logs.rod(p(j,.086,k),p(j,h,k),.159,0x6e5439,.142,8,true);
     b.rod(p(j,h-.06,k),p(j,h+.066,k),.16,0xb1a48a,.079,8,true);
     piece(j,top-.191,k,.672,.244,.337,iron)
   }
 }
 for(const key of [107134271,107134273,107134275,1290299358,1290299359]){
   const path=piers.get(key);
   for(let j=1;j<path.length;j++)finger(path[j-1],path[j])
 }
 finger(middle(9,10),middle(4,8),4.1,1.354);
 finger(middle(4,8),middle(5,6),3.574);
 finger([-130,91],[-130,47.44]);
 // After the last sales boat the public float narrows and bends gently
 // westward to meet the seaward end of this same mapped finger.
 const {far,start,bend}=extension;
 finger([18,start],[far[0],bend],4.16,1.55);
 finger([far[0],bend-.806],far,4.14,1.54);
 rail(19.901,78.83,far[0]+1.915,bend,1.55);
 rail(far[0]+1.915,bend,far[0]+1.915,far[1]-.471,1.54);
 for(const s of [-1,1]){
   const x=far[0]+s*1.671;
   logs.rod([x,.18,far[1]-.474],[x,2.396,far[1]-.474],.153,wood,.137,7,true);
   box(x,2.39,far[1]-.474,.31,.071,.31,iron)
 }
 for(const h of [1.94,2.26])rod([far[0]-1.71,h,far[1]-.474],[far[0]+1.71,h,far[1]-.474],.034,cream);
 for(let j=0;j<11;j++){
   const x=-133+8.64*j;
   boat(x,57.41+.024*(x+128)+r(-.31,.17),pick())
 }
 for(let j=0;j<8;j++)boat(-118+11.38*j,82.99+j*.213+r(-.26,.34),pick());
 for(let j=0;j<5;j++)boat(-35+7.74*j,43.48+r(-.16,.22),pick());
 for(let j=0;j<4;j++){
   boat(51.52,49.81+j*21.98+r(-1,1),pick());
   boat(60.06,59.72+j*20.36+r(-1,1),pick())
 }
 for(let j=0;j<2;j++)boat(9.42,96.461+j*18.63,pick());
 // A dedicated ramp descends from the western boardwalk. Its upper end
 // meets the break in the railing above, next to Third Avenue.
 select(cafe);
 deck(28,14,53,79);
 rail(21.18,53.12,34.86,53.12,1.55);rail(34.86,53.12,34.86,78.86,1.55);
 rail(34.86,78.86,21.18,78.86,1.55);rail(21.18,53.12,21.18,74.98,1.55);
 for(const x of [24.57,32.8])ring(x,2.18,52.98,.34,true,true);
 for(let i=0;i<56;i++){
   const P=(q,z,h=0)=>{
     const u=mix(rampStart,21,q/56);
     return [u,rampLevel(u)+h,z]
   };
   boards.quad(P(i,75),P(i,77.8),P(i+1,77.8),P(i+1,75),shade(0x998871,r(.84,1.13)));
   if(i%4===0)for(const z of [75.12,77.68]){
     rod(P(i,z),P(i,z,1.08),.044,iron);
     for(const h of [.2,.54,1.06])rod(P(i,z,h),P(i+4,z,h),.045,cream)
   }
 }
 // Floating fish and chips stand. Service window faces down the float.
 box(28,3.46,72,9,3.82,5,0x70bada);
 for(let j=0;j<22;j++)box(28,1.65+j*.167,69.47,9,.022,.09,0x3884a3);
 roof(28,5.39,72,9,5,0x164878);
 for(const s of [-1,1]){
   rod([28,7.39,68.91],[28+s*4.78,5.39,68.91],.109,0xadcadd);
   rod([28,7.29,68.86],[28+s*4.78,5.29,68.86],.067,0x163959)
 }
 for(let j=-22;j<=22;j++){
   const height=1.91-abs(j)*.085;
   box(28+j*.21,5.39+height/2,68.93,.198,height,.11,shade(0x5495b8,detail(.81,1.08)))
 }
 box(28,5.38,68.87,9.52,.16,.18,0x26557a);
 box(28,6.19,68.8,1.34,.79,.11,0xd0d9cc);
 for(let j=0;j<6;j++)box(28,5.91+j*.11,68.71,1.18,.058,.13,0x203d4a);
 for(const x of [24.05,31.95]){
   rod([x,5.28,69.14],[x,5.24,68.34],.046,iron);
   b.rod([x,5.25,68.34],[x,5,68.34],.043,iron,.21,8,true);
   b.addGeometry(rounded,x,4.982,68.34,0,.132,.073,.132,cream)
 }
 box(28,3.12,69.37,6.55,1.79,.2,iron);
 box(28,2.58,69.02,7,.16,.85,cream);
 for(let j=0;j<5;j++)box(25+j*1.49,3.23,69.23,.09,1.43,.1,cream);
 for(let j=0;j<5;j++){
   const x=25.4+j*.37;
   b.rod([x,2.65,69],[x,2.98,69],.085,j%2?red:gold,.066,6,true);
   b.rod([x,2.98,69],[x,3.07,69],.05,cream,.012,6,true)
 }
 for(const x of [28.5,29.2,29.9]){
   b.rod([x,2.65,69],[x,2.92,69],.11,cream,.168,8,true);
   for(let j=0;j<17;j++)rod([x,2.79,69],[x+r(-.15,.15),r(2.97,3.11),69+r(-.15,.15)],.021,gold)
 }
 for(let j=0;j<6;j++){
   const x=25.57+j*.96;
   rod([x,4.27,68.56],[x,3.97,68.56],.016,iron);
   b.rod([x,3.88,68.56],[x,3.99,68.56],.14,cream,.046,8,true)
 }
 // Blue batten trim, sliding sashes, takeaway menu and pickup shelf.
 for(const x of [23.64,24.63,31.37,32.36]){
   box(x,3.35,69.33,.105,3.56,.16,0x315878)
 }
 for(const y of [1.68,2.34,4.07,4.85,5.13])box(28,y,69.33,9.05,.113,.15,0x28567b);
 for(let j=0;j<7;j++){
   const x=25+j;
   box(x,3.84,69.16,.95,.32,.071,0x59727a);
   box(x,3.65,69.12,1,.045,.066,cream);
   box(x-.49,3.83,69.12,.042,.38,.06,cream)
 }
 for(const x of [25.36,30.62]){
   box(x,3.18,69.13,.91,.89,.07,0x274047);
   for(let j=0;j<6;j++)box(x,2.86+j*.127,69.078,.84,.045,.036,0x6b7974)
 }
 for(const x of [27.33,28.66]){
   box(x,2.83,68.9,.36,.34,.29,iron);
   for(let k=0;k<7;k++)box(x+.006*k,3+k*.006,68.9,.316,.013,.25,cream)
 }
 sign(28,3.36,69.08,1.24,.28,'ORDER HERE','','#184372',undefined,PI);
 sign(25.54,3.36,69.05,.89,.28,'PICK UP','','#184372',undefined,PI);
 const menu=document.createElement('canvas');menu.width=720;menu.height=1090;
 const ctx=menu.getContext('2d');
 ctx.fillStyle='#132932';ctx.fillRect(0,0,720,1090);ctx.strokeStyle='#e9c979';ctx.lineWidth=6;
 ctx.strokeRect(20,20,680,1050);ctx.textAlign='center';ctx.fillStyle='#ffd144';
 ctx.font='bold italic 106px Georgia';ctx.fillText('Fish & Chips',360,159,655);
 ['PACIFIC COD','Wild salmon','Halibut','•   •   •','Hand-cut chips','Coleslaw','Tartar sauce','Lemonade'].forEach((s,i)=>{
   ctx.fillStyle=i===3?'#e7b254':'#f6edd4';ctx.font=i===0?'bold 54px sans-serif':'italic 62px Georgia';
   ctx.fillText(s,360,302+i*96)
 });
 box(31.87,3.14,69.21,1.17,1.74,.18,wood);
 panel(menu,31.87,3.14,69.1,1.07,1.62,PI);
 // The real kiosk has a yellow projecting canvas canopy and blue fascia.
 for(let j=0;j<42;j++){
   const x=24.52+j*.166,c=shade(0xf7b81b,.94+.06*cos(j*PI/3));
   b.quad([x,5.22,69.28],[x+.166,5.22,69.28],[x+.166,4.39,68.21],[x,4.39,68.21],c);
   box(x+.083,4.3,68.22,.167,.19,.04,c);
   b.tri([x,4.21,68.21],[x+.166,4.21,68.21],[x+.083,4.164,68.21],c)
 }
 const logo=document.createElement('canvas');logo.width=1536;logo.height=368;
 const ink=logo.getContext('2d');ink.fillStyle='#133569';ink.textAlign='center';
 ink.font='italic bold 254px Georgia';ink.fillText('Pajo’s',768,226);
 ink.font='bold 58px sans-serif';ink.fillText('F I S H   &   C H I P S',768,319);
 const awning=panel(logo,28,4.81,68.706,5.28,1.27,PI);
 awning.rotation.order='YXZ';awning.rotation.x=-.91;
 for(const x of [24.62,31.38]){
   rod([x,3.6,69.25],[x,4.31,68.2],.034,iron);
   rod([x,4.31,68.2],[x,5.2,69.25],.036,iron)
 }
 for(const x of [24.3,31.7])for(const z of [56,61.1,66]){
   box(x,2.3,z,2.36,.14,1.1,wood);
   for(const s of [-1,1]){
     box(x,1.98,z+s*.94,2.36,.14,.4,wood);
     for(const k of [-1,1])box(x+k*.84,1.92,z+s*.51,.14,.75,.14,iron)
   }
   rod([x,1.55,z],[x,4.83,z],.05,iron);
   for(let i=0;i<12;i++){
     const p=(j,h)=>[x+1.95*cos(j*PI/6),h,z+1.95*sin(j*PI/6)],c=i%2?gold:0xffdd38;
     b.tri([x,4.84,z],p(i,4.13),p(i+1,4.13),c);
     b.quad(p(i,4.13),p(i+1,4.13),p(i+1,3.96),p(i,3.96),c)
   }
 }
 select(wharf);
 for(let x=-105;x<9;x+=9){
   box(x,6.17,9,.15,4,.15,iron);
   box(x,8.3,9,.44,.61,.44,cream);box(x,8.65,9,.61,.1,.61,iron);
   for(let j=0;j<10;j++){
     const pt=k=>[x+k*.9,8.1-.8*sin(k*PI/10),9];
     rod(pt(j),pt(j+1),.018,iron);
     box(...pt(j),.13,.21,.13,gold)
   }
   box(x+4,4.64,9.7,3,.12,.66,wood);box(x+4,5,10,3,.51,.11,wood);
   for(const t of [-1,1])box(x+4+t,4.41,9.7,.18,.48,.58,iron)
 }
 marketVisitors({decor,U,animations,portraits,ice:group(ice),cafe:group(cafe)});
 const harbourActions=animations.splice(animationStart);
 const town=village.frame(0,0);
 select(town);
 stevestonStreets({decor,U,village,b,sign,logs,boards,panel,animations,maps});
 const streetCrowd=new T.Group(),streetActions=[];
 decor.add(streetCrowd);
 marketVisitors({decor:streetCrowd,U,animations:streetActions,portraits,street});
 select(tea,street(tea.x,tea.z));
 const shop=paperAndTea({decor,U,village,animations,maps,gl});
 rounded.dispose();chips.dispose();
 const cabinet=group(tea);
 const outdoors=parent.children.filter(o=>o!==cabinet&&o!==group(town));
 // Keep the street outside the windows. While inside, skip the fishermen,
 // swinging birds and water reflection hidden on the other side of the block.
 // Once back on the street, the next animation samples absolute time.
 let lastInside=false;
 animations.push((t,st)=>{
   const inside=!!(st.free&&village.inside(st.free[0],st.free[2]));
   if(inside!==lastInside){
     for(const o of outdoors)o.visible=!inside;
     lastInside=inside
   }
   for(const update of streetActions)update(t,st);
   const close=!inside&&village.harbourInView(st);
   group(wharf).visible=group(cafe).visible=close;
   if(close)for(const update of harbourActions)update(t,st)
 });
 return {contains:village.contains,shop,village,dispose(){maps.forEach(m=>m.dispose())}}
}
