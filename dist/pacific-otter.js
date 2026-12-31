// Single-engine high-wing floatplane. Local nose is -Z, waterline Y=0.
// The profile follows a turbine Otter. Fictional livery and registration.
function bcFloatplane(S,detailed=true){
 const root=S.group(),body=S.group(0,0,0,0,root),g=S.batch();
 const navy=0x112c50,blue=0x174870,gold=0xf4b739,white=0xf5f5eb,grey=0x9faeb0;
 const shell=[
  [-6.06,.24,2.183,.23],[-5.92,.43,2.174,.405],[-5.5,.535,2.12,.527],[-4.42,.598,2.058,.608],
  [-3.95,.655,2.035,.662],[-3.19,.754,2.244,.934],[-2.74,.79,2.274,.998],
  [-2.25,.812,2.284,.995],[.72,.807,2.273,.991],[1.96,.766,2.328,.91],
  [2.25,.732,2.363,.838],[3.55,.528,2.6,.586],[5.75,.26,2.888,.256],[6.62,.104,2.943,.148],[6.84,.029,2.97,.042]
 ];
 const at=z=>{
   let i=1;while(i<shell.length-1&&shell[i][0]<z)i++;
   let a=(i-1),b=i;
   for(let j=0;j<9;j++){
     const w=(a+b)*.5;
     if(Life.spline(shell,w/(shell.length-1))[0]<z)a=w;else b=w
   }
   return Life.spline(shell,(a+b)*.5/(shell.length-1))
 };
 const outside=(s,y,z,offset=0)=>{
   const [,w,h,r]=at(z);
   return [s*(w*Math.sqrt(max(.008,1-((y-h)/r)**2))+offset),y,z]
 };
 g.use('paint',.28);
 for(const [t0,t1,c] of [[0,9.5,white],[9.5,10.02,gold],[10.02,14,navy]]){
   g.patch(detailed?40:20,Math.ceil((t1-t0)*3),(u,t)=>{
     const [z,w,y,h]=Life.spline(shell,mix(t0,t1,t)/14),a=TAU*u;
     const col=shade(c,.93+.08*cos(a));
     return [[sin(a)*w,y+cos(a)*h,z],col]
   },c,true)
 }
 // Engine inspection seams, exhausts, intakes and hinged cabin doors.
 for(const z of [-5.89,-5.34,-4.48,-3.95,1.82,2.28,3.84,5.4]){
   const [,w,y,h]=at(z);
   if(detailed)g.patch(36,1,(u,t)=>[(w+.006)*sin(u*TAU),y+(h+.006)*cos(u*TAU),z+.012*t],z>2.28?blue:grey,true)
 }
 g.use('alloy').rod([0,2.18,-5.94],[0,2.18,-6.157],.343,0x7a8f9a,.27,26,true);
 g.use().ell(0,1.84,-5.82,.281,.125,.19,0x1b2930);
 for(const s of [-1,1]){
   g.use('alloy').rod([s*.407,2.05,-5.43],[s*.76,2,-4.92],.102,0x706f65,.137,13,true);
   g.use().rod([s*.749,2,-4.94],[s*.775,1.998,-4.895],.125,0x151d21,.112,14,true);
   const along=(a,b,z,Z,c,offset=.012)=>{
     const steps=max(2,Math.ceil(Math.hypot(z-Z,a-b)*8));
     for(let k=0;k<steps;k++){
       const p=t=>outside(s,mix(a,b,t),mix(z,Z,t),offset);
       g.rod(p(k/steps),p((k+1)/steps),.007,c,.007,3)
     }
   };
   if(detailed)for(const [u,w] of [[-3.61,-2.54],[-.19,1.61]]){
     along(1.68,1.68,u,w,0x637782);along(3.03,3.03,u,w,grey);
     for(const z of [u,w])along(1.68,3.03,z,z,0x71818a);
     g.use('alloy').rod(outside(s,2.17,w-.23,.043),outside(s,2.17,w-.088,.043),.023,0x435366,.024,6)
   }
   for(const [z,width,h] of [[-3.059,.834,.62],[-2.084,.522,.494],[-1.274,.523,.494],[-.47,.526,.492],[.368,.532,.49],[1.19,.53,.493]]){
     // Rounded windows hug the compound curve of the fuselage.
     for(const border of [true,false]){
       const rim=border?.028:0;
       g.use(border?'paint':'glass').patch(detailed?10:4,detailed?8:3,(u,t)=>{
         const q=(t-.5)*(h+2*rim);
         const radius=.094;
         const pinch=radius-Math.sqrt(max(0,radius**2-max(0,abs(q)-h*.5-rim+radius)**2));
         const delta=(u-.5)*(width+2*rim-2*pinch);
         return outside(s,2.586+q,z+delta+(z<-3?.21*q:0),border?.015:.027)
       },border?0x162738:0x214458)
     }
   }
   for(const [y,Y,z,Z,w,c] of [[2.15,2.08,-4.,1.91,.038,navy],[2.086,2.012,-3.87,1.98,.019,gold],[1.977,2.99,.64,3.31,.139,navy]]){
     g.use().patch(24,1,(t,f)=>outside(s,mix(y,Y,t)+w*(f-.5),mix(z,Z,t),.031),c)
   }
   if(detailed){
     const uv=S.signs.label('C•FVTQ','#f9f7e6','bold sans-serif',6,'',464,94);
     const row=[outside(s,2.429,2.76,.04),outside(s,2.602,4.18,.044),outside(s,2.878,4.18,.043),outside(s,2.724,2.76,.043)];
     if(s>0)g.use('print').tile(row[1],row[0],row[3],row[2],0xffffff,uv);
     else g.use('print').tile(...row,0xffffff,uv)
   }
   // Windshield panes between the cowling and the wing root.
   const pane=(u,t)=>{
     const a=.022+u*.53,z=-3.98+t*.85+u*u*.171;
     const [,w,y,r]=at(z);
     return [s*a,y+r*Math.sqrt(max(0,1-(a/w)**2))+.014,z]
   };
   g.use('glass').patch(10,10,pane,0x183043);
   g.use('alloy');
   for(let j=0;j<10;j++)for(let k of [0,1]){
     g.rod(pane(k,j/10),pane(k,(j+1)/10),.017,grey,.017,4);
     g.rod(pane(j/10,k),pane((j+1)/10,k),.017,grey,.017,4)
   }
   // High wing with a rounded leading edge, cambered top and aileron cutout.
   function foil(u,t){
     const z=-cos(u*TAU),chord=2.38-.36*t-.19*ease(.94,1,t);
     return [s*(.29+8.69*t),3.19+.203*t+.111*sin(u*TAU)*(1.-.49*z)+.051*(1.-z*z),-1.536+.21*t+z*.5*chord]
   }
   for(const [a,b,c] of [[0,.926,white],[.926,.948,gold],[.948,1.,navy]]){
     g.use('paint',.22).patch(22,a>0?4:10,(u,t)=>foil(u,mix(a,b,t)),c,true)
   }
   for(let j=0;j<22;j++)g.tri(foil(j/22,1),foil((j+1)/22,1),[s*8.998,3.401,-1.31],navy);
   g.rod(foil(0,.067),foil(0,.94),.042,navy,.028,6);
   for(const t of [.112,.346,.625,.893]){
     if(!detailed)break;
     for(let i=0;i<18;i++)g.rod(foil(i/18,t),foil((i+1)/18,t),.009,0x9ba5a8,.008,3)
   }
   // The struts meet the load-bearing spars on each side.
   for(const z of [-1.99,-.9])g.rod([s*.57,1.57,-1.574],[s*4.61,3.225,z],.062,0x889896,.047,6);
   g.rod([s*2.8,2.485,-1.742],[s*2.8,3.151,-1.51],.022,grey,.02,4);
   g.use('lamp',.7).ell(s*8.986,3.401,-1.73,.085,.061,.123,s>0?0x28eb9e:0xff3626,10,6);
   // Water rudders and stepped aluminium floats, not a wheel undercarriage.
   const line=[[-5.17,.006,.464,.021],[-4.913,.137,.387,.119],[-4.21,.328,.263,.259],[-3.25,.411,.144,.369],[-.297,.44,.076,.429],
     [.137,.435,.065,.454],[.157,.427,.136,.321],[1.52,.379,.167,.272],[2.98,.301,.233,.217],[3.79,.198,.299,.128],[3.889,.092,.301,.109]];
   const shape=(u,f)=>{
     const [z,w,y,h]=Life.spline(line,f),a=TAU*u;
     const pow1=x=>Math.sign(x)*pow(abs(x),.585);
     return [s*1.613+w*pow1(sin(a)),y+h*pow1(cos(a)),z]
   };
   g.use('alloy').patch(20,34,(u,t)=>[shape(u,t),cos(u*TAU)>.43?0xe5e9e2:0xabbdc2],grey,true);
   for(const u of [.25,.75])for(let j=0;j<26;j++)g.use().rod(shape(u,j/26),shape(u,(j+1)/26),.034,navy,.034,4);
   g.use().box(s*1.61,.116,3.933,.061,.647,.418,navy);
   for(let k of [-2.716,.47]){
     g.rod([s*1.618,.393,k],[s*.553,1.696,k-.097],.085,0xc9d0d1,.049,7);
     g.rod([s*1.618,.377,k],[-s*.42,1.669,k+.14],.016,0x4e5c5e,.013,4)
   }
   g.rod([s*1.618,.475,-2.59],[s*.53,1.696,.319],.041,0x586e79,.045,6);
   g.box(s*1.612,.511,-1.17,.53,.071,3.4,0x35424b);
   for(let j=0;j<3;j++){
     g.box(s*(1.485-.243*j),.736+.322*j,-.64,.305,.045,1.08,0x667683);
     for(let z of [-1.116,-.164])g.rod([s*1.626,.449,z],[s*.73,1.695,z],.029,grey,.025,4)
   }
   // Tailplane and floatplane ventral fins.
   g.use().patch(18,7,(u,t)=>[s*2.85*t,3.033+.051*sin(TAU*u),5.841+.31*t-.85*cos(TAU*u)*(1.-t*.44)],navy,true);
   g.rod([s*.08,2.678,4.69],[s*2.29,3.04,5.93],.023,grey,.021,5)
 }
 for(const z of [-2.716,.47])g.use('alloy').rod([-1.642,.444,z],[1.642,.444,z],.065,grey,.065,6);
 const fin=[[4.018,2.83],[5.312,3.87],[5.782,5.086],[5.966,5.283],[6.464,5.232],[6.61,5.021],[6.9,3.039],[6.68,2.792]];
 for(const s of [-1,1]){
   const pt=([z,y])=>[s*.08,y,z];
   for(let i=0;i<fin.length;i++){
     const a=pt(fin[i]),b=pt(fin[(i+1)%fin.length]);
     g.use().tri(a,b,[s*.092,3.474,5.832],navy);
     if(s===1)g.quad(a,b,[-.08,b[1],b[2]],[-.08,a[1],a[2]],navy)
   }
   // A pair of gold mountain peaks on a navy fin.
   const q=(z,y)=>[s*.109,y,z];
   for(const [z,y,w,h] of [[5.758,4.014,.555,.717],[6.174,4.014,.48,.553]]){
     g.tri(q(z-w*.56,y),q(z+.077,y+h),q(z+w*.66,y),gold);
     g.tri([s*.112,y,z-w*.26],[s*.112,y+h*.48,z+.063],[s*.112,y,z+w*.42],navy)
   }
   g.quad(q(4.86,3.439),q(6.749,3.681),q(6.729,3.796),q(5.002,3.577),gold)
 }
 g.use('beacon').ell(0,5.281,6.119,.071,.081,.134,0xff3118,9,6);
 g.use('alloy').rod([0,3.224,.36],[0,3.743,.619],.028,0x212a28,.015,4);
 g.rod([0,3.74,.612],[0,5.221,6.17],.008,0x6f7e88,.006,3);
 S.mount(g,body,true);
 const prop=S.group(0,2.181,-6.143,0,body),blades=S.batch();
 blades.use('alloy').ell(0,0,-.192,.246,.246,.415,0xc7cccf,20,12);
 for(let i=0;i<3;i++){
   const a=i*TAU/3,blade=(d,o=0)=>[d*cos(a)+o*sin(a),d*sin(a)-o*cos(a),-.056+o*.44];
   for(const [lo,hi,c] of [[.162,1.399,0x17202b],[1.399,1.458,0xf0edef],[1.458,1.547,0xf0c240]]){
     blades.use().patch(9,5,(u,t)=>{
       const d=mix(lo,hi,t),p=blade(d,(.05+.052*sin(d*2))*sin(u*TAU));p[2]+=.016*cos(u*TAU);return p
     },c,true)
   }
 }
 const spinning=S.mount(blades,prop,true);
 // At flight RPM a finite exposure draws an arc, not a frozen propeller.
 const disc=new T.Mesh(new T.PlaneGeometry(3.1,3.1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`varying vec2 plane;void main(){plane=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 plane;void main(){
     float r=length(plane);if(r>1.)discard;
     float arc=sin(3.*atan(plane.y,plane.x)+.48*r);
     float a=(.043+.056*arc*arc+.036*arc)*(1.-smoothstep(.945,1.,r));
     vec3 c=mix(vec3(.094,.14,.172),vec3(.865,.741,.438),smoothstep(.894,.93,r));
     gl_FragColor=vec4(c,a+.093*(1.-smoothstep(.2,.56,r)));
   }`
 }));
 disc.visible=false;disc.position.set(0,2.181,-6.203);
 disc.userData.noBake=true;root.add(disc);
 const hub=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0xb4bcc6}));
 hub.scale.set(.246,.246,.415);hub.position.set(0,2.181,-6.335);hub.visible=false;hub.userData.noBake=true;root.add(hub);
 const blur=on=>{disc.visible=hub.visible=on;spinning.visible=!on;disc.rotation.z=prop.rotation.z*.38};
 const cabin=S.group(0,0,0,0,root);
 if(detailed)bcCockpit(S,cabin);
 cabin.visible=false;
 return {root,body,prop,cabin,blur}
}
function bcCockpit(S,node){
 const g=S.batch(),dusk=0x222d33;
 // Recessed pilot panel in metres. The six instruments and torque gauge
 // follow the same simulation as the outside view, even during a bank.
 for(const s of [-1,1]){
   g.rod([s*.695,2.003,-3.954],[s*.62,3.32,-3.659],.037,dusk,.042,8);
   g.rod([s*.725,2.116,-2.39],[s*.64,3.32,-2.25],.049,dusk,.055,8);
   g.box(s*.739,1.844,-3.076,.111,1.213,2.008,0x29353b);
   g.box(s*.727,2.443,-3.14,.148,.073,1.91,0x16242a);
   g.box(s*.692,2.335,-3.75,.137,.186,.142,0x1a2831);
   g.rod([s*.714,2.429,-3.88],[s*.648,3.17,-3.681],.009,0x88938f,.011,6)
 }
 g.rod([.196,2.103,-4.047],[.163,3.401,-3.525],.013,dusk,.021,5);
 g.rod([.201,2.31,-4.034],[.171,3.258,-3.607],.006,0x7c8983,.005,6);
 g.box(0,3.225,-3.134,1.496,.123,1.579,dusk);
 g.box(0,2.198,-3.909,1.445,.487,.322,0x141e23);
 g.rod([-.706,2.448,-3.826],[.706,2.448,-3.826],.032,dusk,.032,12);
 g.ell(0,2.353,-4.583,.626,.134,.858,0x353d44,30,12);
 g.ell(0,2.248,-5.351,.504,.182,.693,0x96a7a9);
 for(const side of [-1,1]){
   g.rod([side*.58,2.415,-3.984],[side*.33,2.477,-4.033],.008,0x19272b,.008,6);
   g.rod([side*.49,2.478,-4.03],[side*.16,2.496,-4.03],.012,0x17242a,.008,5)
 }
 const y=2.334,step=.192;
 for(let i=0;i<7;i++){
   const x=(i-3)*step;
   g.use('alloy').rod([x,y,-3.755],[x,y,-3.714],.092,0x4c575f,.091,28,true);
   g.use().rod([x,y,-3.713],[x,y,-3.703],.085,0x0d141c,.084,32,true);
   for(const sign of [-1,1])for(const s of [-1,1])g.use('alloy').rod([x+sign*.079,y+.077*s,-3.752],[x+sign*.079,y+.077*s,-3.731],.006,0x838784,.004,5,true)
 }
 const instruments=document.createElement('canvas');instruments.width=1792;instruments.height=256;
 const cx=instruments.getContext('2d'),face=S.keep(new T.CanvasTexture(instruments));
 face.generateMipmaps=false;face.minFilter=T.LinearFilter;face.anisotropy=2;
 const material=S.keep(new T.MeshBasicMaterial({map:face,transparent:false,alphaTest:.5,toneMapped:false}));
 face.colorSpace=T.SRGBColorSpace;
 const glass=new T.Mesh(new T.PlaneGeometry(7*step,step),material);
 glass.position.set(0,y,-3.698);glass.userData.noBake=true;node.add(glass);
 const dial=(i,r)=>{
   const paper='#e9e7d6',amber='#ffad47';
   const arc=(rad,a,b,c,w)=>{cx.beginPath();cx.arc(0,0,rad,a-PI/2,b-PI/2);cx.lineWidth=w;cx.strokeStyle=c;cx.stroke()};
   const line=(x,y,a,b,c,w)=>{cx.beginPath();cx.moveTo(x,y);cx.lineTo(a,b);cx.strokeStyle=c;cx.lineWidth=w;cx.stroke()};
   const text=(t,x,y,size,c)=>{cx.fillStyle=c;cx.font='bold '+size+'px sans-serif';cx.fillText(t,x,y)};
   cx.save();cx.translate((i+.5)*256,128);
   cx.textAlign='center';cx.textBaseline='middle';
   cx.beginPath();cx.arc(0,0,105,0,TAU);cx.clip();
   cx.fillStyle='#111c23';cx.fillRect(-129,-129,258,258);
   if(i===2){
     cx.save();cx.rotate(r.bank);cx.translate(0,r.pitch*254);
     cx.fillStyle='#3684bd';cx.fillRect(-156,-370,312,370);
     cx.fillStyle='#956243';cx.fillRect(-156,0,312,370);
     line(-154,0,154,0,paper,4);
     for(let j=-4;j<=4;j++)if(j)line(j%2?-12:-24,j*21,j%2?12:24,j*21,paper,2);
     cx.restore();
     arc(95,0,TAU,'#131e27',19);
     for(let j=-6;j<=6;j++){
       const a=j*PI/12;line(84*sin(a),-84*cos(a),96*sin(a),-96*cos(a),paper,3)
     }
     for(const s of [-1,1]){
       line(s*83,0,s*27,0,amber,8);line(s*27,0,s*27,11,amber,7)
     }
     line(-5,0,5,0,amber,8);
   }else{
     const d=[['VSI',r.vy*196.85/3000,6,'1000 FPM'],['KNOTS',r.speed*1.94384/120,6,'IAS'],[],
       ['FEET',r.y*3.28084/1000,10,'ALT'],['HDG',r.a/TAU,12,'MAG'],['POWER',r.power,5,'PCT'],['RPM',.26+.72*r.power,6,'x 1000']][i];
     const [title,ratio,num,unit]=d,full=i===3||i===4,start=full?0:-2.38,range=full?TAU:4.76;
     if(i===1){arc(99,start+42/120*range,start+105/120*range,'#4cdb9c',8);arc(99,start+105/120*range,2.38,amber,8)}
     if(i===5){arc(99,-1.18,1.96,'#62d597',7);arc(99,2.18,2.38,'#f54b40',8)}
     text(title,0,-28,16,paper);text(unit,0,30,12,'#aabcd0');
     for(let j=0;j<=num*5-(full?1:0);j++){
       const a=start+range*j/num/5,b=j%5?86:78;
       line(b*sin(a),-b*cos(a),94*sin(a),-94*cos(a),paper,j%5?2:4);
       if(j%5===0)text([j/5-3,j*4,'',j/5,['N',3,6,'E',12,15,'S',21,24,'W',30,33][j/5],j*4,j/5][i],65*sin(a),-65*cos(a),15,paper)
     }
     const needle=(a,len,c)=>{cx.save();cx.rotate(a);line(0,15,0,-len,c,5);line(0,-len,0,-len+12,c,8);cx.restore()};
     if(i===3)needle(TAU*ratio/10,39,amber);
     needle(start+range*(i===0?.5+.5*ratio:ratio),81,i===4?'#ff8969':paper);
     arc(7,0,TAU,'#7e8b92',10)
   }
   cx.restore()
 };
 let prev;
 S.animations.push((t,st)=>{
   const r=st.ride;if(r?.id!=='flight'||r.view!==1)return;
   const now=[r.id,r.t,r.heading,r.speed,r.y,r.bank,r.pitch,r.power,r.vy].join('/');
   if(now===prev)return;prev=now;
   cx.clearRect(0,0,1792,256);for(let i=0;i<7;i++)dial(i,r);face.needsUpdate=true
 });
 for(let k=0;k<15;k++){
   const x=-.599+.055*k;
   g.use('alloy').rod([x,2.182,-3.75],[x,2.182,-3.713],.012,0x9ca6a8,.011,6,true);
   g.use().rod([x,2.182,-3.711],[x,2.189+.015*(k%2),-3.682],.008,k<3?0xeb654c:0xcedecc,.008,5,true)
 }
 g.use().box(.45,2.172,-3.732,.411,.081,.064,0x040f16);
 S.sign(g,'COM  118.700    •    NAV  115.90',.45,2.173,-3.693,.39,.039,0,'#142635','#9df7da',1);
 S.mount(g,node,true)
}

// Spray is emitted in the local tangent frame. Its ballistic arc shortens
// when the floats stop planing. The long V in the water is a separate shader.
function bcSpray(S,n=246,colour=[.871,.961,1]){
 const {U}=S,q=new Float32Array(n*3);
 for(let i=0;i<n;i++){q[i*3]=hash(i,701);q[i*3+1]=hash(i,451);q[i*3+2]=i%2?1:-1}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(q,3));
 const params=uniform(new T.Vector4());
 const m=new T.Points(geo,new T.ShaderMaterial({uniforms:{...U,jet:params,jetColour:uniform(v(...colour))},depthWrite:false,transparent:true,
  vertexShader:`uniform float phase;uniform vec4 jet; varying float fade;
   void main(){
    float t=fract(phase*(1.2+position.y)+position.x);
    float p=jet.x;
    vec3 q=vec3(position.z*(jet.y+(.19+1.68*t*p)*position.y),.026+3.5*p*t*(1.-t)*position.y,jet.z+t*jet.w*(.34+.73*position.x));
    vec4 v=modelViewMatrix*vec4(q,1.);
    gl_Position=projectionMatrix*v;
    fade=(1.-t)*p;
    gl_PointSize=clamp((55.+71.*position.y)*(.35+t)*p/max(.33,-v.z),.8,18.);
   }`,fragmentShader:`varying float fade;uniform float night;uniform vec3 jetColour;
    void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(jetColour*(1.-night*.71),fade*(1.-smoothstep(.01,.249,dot(p,p))));}`}));
 m.frustumCulled=false;m.visible=false;m.renderOrder=17;S.decor.add(m);
 return (x,z,a,power,width=1.62,start=-1.07,length=18,water=0,s=1)=>{
   m.visible=power>.02;m.position.set(x,water+.022,z);m.scale.setScalar(s);m.rotation.y=-a;params.value.set(power,width,start,length)
 }
}

function bcFlying(S,plane,base,harbour=true){
 const {root,body,prop,cabin}=plane;
 const home=harbour?'coal':'victoria';
 const spray=bcSpray(S,420),shadow=S.group();
 S.shadow(0,.141,0,1.67,8.4,.44,0,shadow);
 S.shadow(0,.141,-1.42,12,2.1,.49,0,shadow);
 for(let side of [-1,1])S.shadow(side*1.611,.098,-.07,.683,6.2,.68,0,shadow);
 const zones=harbour?[
   ['Canada Place',505,7],['Stanley Park',-2215,-1346],['Lions Gate',-1314,-3196],
   ['English Bay',-1930,615],['False Creek',-888,1964],['Science World',1043,1700],
   ['Kitsilano',-2719,1704],['North Shore',825,-3296]
 ]:[['Inner Harbour',40,-25],['James Bay',-830,490],['Breakwater',-1510,1002],['Strait',-2400,2780]];
 // Approximate obstacle envelopes use the same local coordinates as the skyline.
 const groundCheck=(x,z)=>{
   let terrain=S.flightHeight?S.flightHeight(x,z):S.base(x,z);
   if(harbour){
     if(x> -157&&x<174&&z< -187&&z> -308)terrain=-2;
     if(x> -64&&x<303&&z>=-185&&z<81)terrain=max(terrain,37);
     const u=.882*(x-294)-.471*(z-74),b=.471*(x-294)+.882*(z-74);
     if(u> -30&&u<511&&b> -14&&b<132)terrain=max(terrain,u<145?94:54);
     if(S.quayHeight)terrain=max(terrain,S.quayHeight(x,z));
     for(const [u,w,c,s,len] of S.anchorages||[]){
       if(abs(c*(x-u)+s*(z-w))<len*.5&&abs(c*(z-w)-s*(x-u))<len*.077)terrain=max(terrain,len*.159)
     }
     if(x> -1950&&x<979&&z>112&&z<1476)terrain=max(terrain,58);
     if(abs(x+1715+.604*(z+2568))<14&&z> -3900&&z< -2568)terrain=max(terrain,68);
     const grid=S.roofs?.get(Math.floor(x/64)+','+Math.floor(z/64));
     if(grid)for(const [u,v,r,h] of grid)if((u-x)**2+(v-z)**2<r*r)terrain=max(terrain,h)
   }else if(x<62&&x> -110&&z< -66&&z> -164)terrain=-2;
   return terrain
 };
 function begin(r){
   delete r.service;
   Object.assign(r,{x:base[0],z:base[1],a:base[2],y:0,power:0,speed:0,pitch:0,vy:0,bank:0,
     rpm:0,air:false,flown:false,splash:0,hold:0,warning:'',delay:0,distance:0,range:0,bearing:0,
     closest:'',over:[],landed:false,loop:0,approach:false,cameraRoll:0})
 }
 function nearest(r){
   r.range=Math.hypot(base[0]-r.x,base[1]-r.z);
   r.bearing=(Math.round(atan2(base[0]-r.x,r.z-base[1])*180/PI)+360)%360;
   let distance=Infinity;
   for(const [name,x,z] of zones){
     const d=Math.hypot(r.x-x,r.z-z);
     if(d<440&&r.y>16&&!r.over.includes(name))r.over.push(name);
     if(d<distance){distance=d;r.closest=name}
   }
   const stop={'Canada Place':'canada','Stanley Park':'stanley','Lions Gate':'stanley','Kitsilano':'kits','False Creek':'market','English Bay':'bay','Science World':'science'};
   r.next=r.landed?(harbour?'victoria':'coal'):r.air&&distance<521?stop[r.closest]:null;
   r.away=distance;r.heading=(Math.round(r.a*180/PI)+360)%360;
   r.returnAngle=atan2(sin(r.bearing*PI/180-r.a),cos(r.bearing*PI/180-r.a));
   if(r.service)bcTrackService(r,home)
 }
 S.actions.flight={
   views:4,locate:r=>bcAtlasFlight(S,r),enter(r){begin(r);nearest(r)},
   press(r,code){
     if(code==='IslandFlight'){
       begin(r);bcStartService(r,home);nearest(r)
     }
     const f=r.service;
     if(f&&!f.arrived){
       if(code==='KeyG')f.assist=!f.assist;
       if(code==='KeyJ')f.rate=({1:8,8:40,40:96,96:1})[f.rate];
       if(code==='KeyL')return
     }
     if(code==='KeyL'){
       // Practice an approach without having to fly a full circuit. The
       // player controls the flare, touchdown and deceleration from here.
       begin(r);
       Object.assign(r,{x:harbour?355:-1730,z:harbour?-1480:-490,a:harbour?PI-.047:1.75,
         y:69,speed:32,power:.39,vy:-1.46,flown:true,air:true,approach:true});nearest(r)
     }
   },
   step(r,h,u){
     const f=r.service;
     if(!f){this.integrate(r,h,u);return}
     if((u.right||u.lift||u.gas||u.brake)&&f.assist)f.assist=false;
     const rate=min(f.rate,f.assist?96:8,r.y>307?96:r.y>77?8:1);
     f.rateNow=rate;
     if(f.cross)return;
     for(let j=0;j<rate;j++){
       const input=f.assist?bcFlightDirector(r):u;
       this.integrate(r,h,input);
       if(f.cross||r.delay||!r.service||f.arrived)break
     }
   },
   integrate(r,h,u){
     if(r.delay>0){
       r.delay-=h;if(r.delay<=0){const v=r.view;begin(r);r.view=v;nearest(r)}return
     }
     r.splash=max(0,r.splash-h*1.33);
     const turn=u.right,thrust=u.gas,lift=u.lift,brake=u.brake;
     r.power=clamp(r.power+(brake?-1.24:thrust*(thrust<0?.64:.49))*h);
     const maxSpeed=r.air?56:32;
     // Quadratic air/planing drag and a much stronger low-speed water drag.
     let dv=r.air?5.65*(r.power-(r.speed/56)**2)-r.pitch*6.4:4.55*(r.power-(r.speed/32)**2)-.36*(1-r.power);
     if(!r.air&&r.power===0)dv-=.32*r.speed;
     if(brake)dv-=r.air?1.37:5.2;
     r.speed=clamp(r.speed+dv*h,0,maxSpeed+3);
     const canFly=ease(15,23,r.speed);
     let pitch=lift>0?.262*lift:-.242*max(0,-lift);
     if(!r.air)pitch=canFly*max(.003,pitch);
     r.pitch=mix(r.pitch,pitch,1-exp(-3.31*h));
     r.bank=mix(r.bank,r.air?-turn*.624:0,1-exp(-2.59*h));
     if(!r.air&&r.speed>21.65&&r.pitch>.074){r.air=r.flown=true;r.landed=false;r.vy=2.27}
     if(r.air){
       const climb=r.speed*sin(r.pitch)*canFly+(r.power-.55)*1.65-6*(1-canFly)-abs(r.bank)*.36-(r.power<.18?1.14:0);
       r.vy=mix(r.vy,clamp(climb,-10.8,12.75),1-exp(-2.07*h));
       r.a-=Math.tan(r.bank)*9.81/max(19,r.speed)*h;
     }else{
       r.a+=turn*mix(.778,.191,ease(2,23,r.speed))*clamp(r.speed*.43)*h;
       r.vy=0
     }
     r.a=atan2(sin(r.a),cos(r.a));
     const advance=r.speed*cos(r.pitch)*h;
     r.x+=sin(r.a)*advance;r.z-=cos(r.a)*advance;r.distance+=advance;
     r.y=min(r.service?1219:624,r.y+r.vy*h);
     const floor=groundCheck(r.x,r.z);
     r.warning='';
     if(floor>.28&&r.y<floor+1.25){
       r.warning='shore';r.delay=2.14;r.y=max(r.y,floor+1.32);r.speed=0
     }else if(r.y<=0&&r.air){
       const rough=r.vy< -5.37||abs(r.bank)>.399||r.speed>40;
       r.y=0;r.air=false;r.splash=1.2;r.bank=0;r.vy=0;
       if(rough){r.warning='rough';r.delay=2.4;r.speed=0}
       else{r.landed=true;r.power=0;r.speed*=.832;r.approach=false}
     }else if(r.air&&r.speed<18)r.warning='stall';
     else if(floor>0&&r.y-floor<22)r.warning='low';
     if(!r.air)r.y=0;
     r.rpm+=h*(8+r.power*98);
     nearest(r);
     if(r.service){
       if(r.service.edge){
         // Keep a lost pilot inside the actual terrain coverage.
         r.a=r.service.course;r.bank=0;r.warning='limit'
       }
       return
     }
     if(r.range>4870&&r.range<=5400)r.warning='limit';
     if(r.range>5400){
       // Do not show a hard seam at the playable boundary.
       r.a=atan2(base[0]-r.x,r.z-base[1]);r.bank=0;r.range=5398;
       r.x=base[0]-sin(r.a)*r.range;r.z=base[1]+cos(r.a)*r.range;r.warning='limit'
     }
   },
   camera(r,st,thin){
     const a=r.a,y=max(r.y,0),x=r.x,z=r.z;
     const P=bcFrame(x,z,a);
     let eye,aim;
     r.cameraRoll=0;
     if(r.view===1){
       const eye=v(-.088,2.694,-2.978).applyMatrix4(root.matrixWorld);
       const q=root.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),-.153));
       const view=new T.Euler().setFromQuaternion(q,'YXZ');
       r.cameraRoll=view.z;
       return [eye,-view.y,view.x,.985]
     }
     if(r.view===2){eye=P(-20-thin*6,y+6.65,10.1);aim=P(0,y+2.43,-1.3);return bcLook(eye,aim,1.32)}
     if(r.view===3){eye=P(12.3,y+5.22,-19);aim=P(0,y+2.2,0);return bcLook(eye,aim,1.25)}
     const dist=23.6+thin*8.8,climb=r.pitch*6;
     eye=P(0,y+8.11+thin*2.4-climb,dist);
     eye[1]=max(eye[1],(S.flightHeight||S.base)(eye[0],eye[2])+3.2);
     aim=P(0,y+3.56+thin,-5.4);
     r.cameraRoll=r.bank*.14;
     return bcLook(eye,aim,1.235)
   },
   visual(r,st){
     const t=st.t,float=!r.air;
     root.position.set(r.x,r.y+(float?.055*sin(2.05*t):0),r.z);
     root.rotation.set(r.pitch+(float?.012*sin(1.86*t):0),-r.a,r.bank+(float?.018*cos(1.75*t):0),'YXZ');
     body.visible=r.view!==1;cabin.visible=!body.visible;
     prop.rotation.z=-r.rpm;plane.blur(r.power>.34||r.air);
     root.updateMatrixWorld(true);
     const power=clamp(max(r.splash,(1-ease(0,2,r.y))*ease(1,23,r.speed)));
     S.wake={...r,wake:power,length:4.8,width:1.9};
     spray(r.x,r.z,r.a,power,1.67,-2.27,7+r.speed*.69);
     shadow.visible=r.y<65&&(S.flightHeight||S.base)(r.x,r.z)<.2;
     shadow.rotation.y=-r.a;shadow.position.set(r.x+r.y*.51,0,r.z+r.y*.58);
     shadow.scale.setScalar(1.-.69*ease(3,66,r.y))
   }
 };
 S.animations.push((t,st)=>{
   if(st.ride?.id==='flight')return;
   shadow.visible=true;shadow.rotation.y=-base[2];shadow.position.set(base[0],0,base[1]);shadow.scale.setScalar(1);
   body.visible=true;cabin.visible=false;spray(0,0,0,0);
   root.position.set(base[0],.049*sin(t*1.84),base[1]);
   root.rotation.set(.009*cos(t*1.651),-base[2],.016*sin(t*1.613),'YXZ');
   prop.rotation.z=.21;plane.blur(false)
 })
}
