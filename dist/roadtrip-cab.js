// The windscreen sits inside the same pitched chassis as the axles.
// Speed, trip meter, next turnout and route trace come from the current drive.
function roadCab(S,parent,van){
 const node=S.group(-.414,van?1.891:1.544,van?-1.636:-.306,0,parent);
 const g=S.batch(),black=0x19212a,trim=van?0x907453:0x50626c,pad=0x2d3137;
 node.visible=false;
 // Dashboard, A pillars, padded door sills and the leading edge of the bonnet.
 g.use().box(.41,-.611,-.966,2.146,.657,.587,black);
 g.box(.438,-.302,-.92,2.097,.078,.68,pad);
 g.box(.438,-.356,-.6,2.097,.068,.051,trim);
 g.use('alloy').box(1.082,-.315,-.576,.794,.009,.019,0xb3baba);
 g.box(-.387,-.315,-.576,.165,.009,.019,0xb3baba);
 g.use('paint',.59).box(.43,-.356,-1.361,1.939,.115,.862,van?0xede8d7:0x277585);
 g.use().box(.39,.498,.24,2.46,.131,1.992,0x464346);
 for(let b of [-1,1]){
   const k=.417+b*(van?1.105:.971);
   g.use().rod([k+b*.071,-.454,-1.021],[k-b*.161,.534,-.397],.054,black,.053,7);
   g.rod([k+.006+b*.071,-.431,-1.002],[k-b*.161+.006,.534,-.374],.036,0x697071,.051,5);
   g.box(k,-.64,.213,.113,.692,2.416,pad);
   g.box(k,-.339,.216,.142,.061,2.422,trim);
   g.box(k,.156,.918,.183,1.421,.149,pad);
   g.box(k+b*.17,-.206,-.664,.283,.21,.134,black);
   g.use('glass').box(k+b*.17,-.206,-.593,.266,.194,.014,0x86b4c8);
   g.use().rod([.412+b*.482,-.258,-1.083],[.239+b*.459,-.211,-1.104],.006,black,.008,7);
   g.rod([.061+b*.432,-.213,-1.104],[.603+b*.432,-.205,-1.138],.009,black,.006,6)
 }
 g.use().box(.416,.294,-.721,.291,.091,.044,0x11191a);
 g.use('glass').box(.416,.294,-.696,.272,.073,.008,0x47616e);
 g.use().rod([.41,.31,-.72],[.41,.611,-.52],.014,black,.019,6);
 g.box(.014,-.371,-.651,.578,.261,.112,black);
 g.box(.014,-.246,-.599,.591,.024,.164,0x2c333a);
 g.use('alloy').box(.014,-.234,-.524,.55,.008,.011,0x737a7c);
 g.use().box(.482,-.377,-.578,.342,.241,.049,0x0f1620);
 g.use('alloy').box(.485,-.267,-.556,.336,.006,.007,0x728589);
 for(let i=0;i<11;i++)for(let k of [-.424,.771]){
   g.use().box(k,-.317-.0091*i,-.568,.146,.006,.074,black);
   if(i===6)g.use('alloy').box(k,-.317-.0091*i,-.522,.047,.009,.022,0x8f9899)
 }
 for(let x of [.317,.653]){
   g.use('alloy').rod([x,-.459,-.571],[x,-.459,-.501],.018,0x8b9297,.018,15,true);
   g.use().rod([x,-.459,-.514],[x,-.459,-.49],.016,pad,.016,14,true)
 }
 S.mount(g,node,true);
 const rim=S.group(0,-.546,-.414,0,node),w=S.batch();
 const onRim=(i,r=.212,z=0)=>[r*sin(i*TAU/54),r*cos(i*TAU/54),z];
 for(let i=0;i<54;i++){
   w.use().rod(onRim(i),onRim(i+1),.0197,i===0?0x707777:black,.0197,9);
   if(i%18===9)w.use('alloy').rod(onRim(i,.063,-.02),onRim(i,.192),.026,0x6d7b83,.024,7)
 }
 w.use().ell(0,0,.006,.123,.088,.046,black,28);
 S.mount(w,rim,true);rim.rotation.order='XZY';rim.rotation.x=-.188;
 function display(x,y,z,w,h){
   const canvas=document.createElement('canvas');canvas.width=Math.round(w*1675);canvas.height=Math.round(h*1675);
   const face=S.keep(new T.CanvasTexture(canvas));face.colorSpace=T.SRGBColorSpace;face.generateMipmaps=false;face.minFilter=T.LinearFilter;
   const material=S.keep(new T.MeshBasicMaterial({map:face,toneMapped:false}));
   const panel=new T.Mesh(new T.PlaneGeometry(w,h),material);
   panel.userData.noBake=true;node.add(panel);panel.position.set(x,y,z);
   const c=canvas.getContext('2d');c.textAlign='center';c.textBaseline='middle';
   return [c,face]
 }
 const [instruments,screen]=display(.014,-.341,-.568,.531,.165);
 const [nav,chart]=display(.485,-.371,-.541,.306,.188);
 const label=(c,text,x,y,sz,color='#f3f5f1')=>{
   c.fillStyle=color;c.font='bold '+sz+'px sans-serif';c.fillText(text,x,y)
 };
 const needle=(c,x,v,caption,amount)=>{
   c.save();c.translate(x,139);
   const polar=(u,r)=>[sin(-2.239+4.478*u)*r,-cos(-2.239+4.478*u)*r];
   for(let i=0;i<=36;i++){
     const t=i/36;
     c.strokeStyle=i>30?'#ff8259':i/36<v?'#65dbd1':'#5e838f';c.lineWidth=i%3?4:7;
     c.beginPath();c.moveTo(...polar(t,i%3?106:96));c.lineTo(...polar(t,117));c.stroke()
   }
   c.strokeStyle='#ffb548';c.lineWidth=6;
   c.beginPath();c.moveTo(...polar(v,93));c.lineTo(...polar(v,111));c.stroke();
   label(c,amount,0,-6,62);label(c,caption,0,47,24,'#afced4');
   c.restore()
 };
 let prev='';
 function draw(r,track){
   const rpm=r.speed<.1?.12:.22+.137*((r.speed*.152)%1)+r.speed*.009;
   const future=track.pose(r.s+12)[3]-track.pose(r.s)[3];
   rim.rotation.z=-r.steer*1.096-clamp(atan2(sin(future),cos(future))*1.763,-.727,.727);
   const d=Math.round(r.speed*3.6),next=roadStops.find(p=>p[0]===r.goal);
   const val=[r.id,r.tour,Math.round(r.s*.49),d,r.assist,r.goal].join('/');
   if(prev===val)return;prev=val;
   const c=instruments;
   c.fillStyle='#0c1a20';c.fillRect(0,0,c.canvas.width,c.canvas.height);
   needle(c,165,d/142,'km/h',d);needle(c,718,rpm,'rpm × 1000',(rpm*7.6).toFixed(1));
   label(c,r.speed>.04?'D':'P',445,53,46,r.speed>.04?'#7cfce3':'#f2cc87');
   label(c,r.assist?'CRUISE':'TRIP',445,119,27,'#8ebac7');
   label(c,(r.s*.001).toFixed(1)+' km',445,173,37);
   screen.needsUpdate=true;
   nav.fillStyle='#15303b';nav.fillRect(0,0,nav.canvas.width,nav.canvas.height);
   const [x,,z,a]=track.pose(r.s);
   function path(w,tint){
     nav.lineWidth=w;nav.lineCap='round';nav.strokeStyle=tint;nav.beginPath();
     for(let i=-36;i<=312;i+=6){
       const [X,,Z]=track.pose(clamp(r.s+i,0,r.tour?r.finish:track.length));
       const l=(X-x)*cos(a)+(Z-z)*sin(a),f=(X-x)*sin(a)-(Z-z)*cos(a);
       nav.lineTo(255+1.91*l,279-1.29*f)
     }
     nav.stroke()
   }
   path(32,'#081d23');path(15,'#6cdad0');
   nav.fillStyle='#eeb645';nav.beginPath();nav.moveTo(255,239);nav.lineTo(278,294);nav.lineTo(255,286);nav.lineTo(232,294);nav.fill();
   nav.fillStyle='#10202b';nav.fillRect(0,0,nav.canvas.width,82);
   label(nav,next?next[2]:'Howe Sound',255,41,39);
   label(nav,'99  N',77,265,34,'#f1ca7c');chart.needsUpdate=true
 }
 function view(r,track,model){
   node.visible=r.view===1;model.body.visible=!node.visible;
   if(!node.visible)return;
   draw(r,track);parent.updateMatrixWorld(true)
 }
 function camera(){
   const q=parent.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),-.143));
   const e=new T.Euler().setFromQuaternion(q,'YXZ');
   return [node.localToWorld(v(.064,.018,.185)),-e.y,e.x,.979]
 }
 return {view,camera}
}

