// Red Skyride seen from Grouse Mountain. The carrier and hangers are in
// local metres with the haul rope at y = 0. Keep the cabin plumb as the
// bogie follows the changing cable angle. Reference: grousemountain.com/skyride.
function skyrideCorridor(x,z){
  // The camera follows the uphill side several metres out from the rope.
  const u=x+z+14;
  return u> -13&&u<33&&z> -16&&z<153&&x> -171;
}
function redSkyride({decor,U,ground,animations,solids,setMoving},tower){
 const group=new T.Group(),car=new T.Group(),truck=new T.Group();
 group.add(car,truck);group.userData.noBake=true;decor.add(group);setMoving(group);
 const run=Math.hypot(108,109),az=atan2(-108,109),cs=cos(az),sn=sin(az);
 group.rotation.y=az;
 const cable=u=>[-19-108*u,1106-60*u+5*sin(PI*u)-2*sin(TAU*u),5+109*u];
 const line=(u,shift,h=0)=>{
   const [x,y,z]=cable(u);return [x+cs*shift,y+h,z-sn*shift]
 };
 const ink=0x18212a,steel=0x56626b,alloy=0xa4adb0,ivory=0xe6e5db,red=0xc62822;
 for(let i=0;i<60;i++){
   for(const k of [-.87,.87])solids.rod(line(i/60,k),line((i+1)/60,k),.046,0x292e34,.046,5);
   solids.rod(line(i/60,0,.025),line((i+1)/60,0,.025),.025,0x34363a,.025,4);
 }
 // Towers stand to the outside of the moving car. Outriggers carry the
 // sheaves from above, leaving a clear corridor through the support.
 for(const u of [0,.62,1]){
   const [x,y,z]=line(u,-5.45),base=ground(x,z);
   solids.addGeometry(tower,x,base,z,-az,1,(y+1.04-base)/12,1);
   for(const offset of [-1.06,1.06]){
     const a=u+offset/run;
     solids.rod(line(a,-6.28,1.17),line(a,1.69,1.17),.131,steel,.131,4);
     solids.rod(line(a,-5.31,-2.16),line(a,-1.78,1.17),.126,steel,.126,4);
     for(const k of [-.87,.87]){
       solids.rod(line(a,k,1.17),line(a,k,.237),.083,steel,.083,4);
       solids.rod(line(a,k-.124,.235),line(a,k+.124,.235),.19,ink,.19,9,true);
     }
   }
 }
 const train=new Batch(),body=new Batch(),panes=new Batch(),print=new Batch();
 const plate=(...a)=>body.box(...a);
 const pin=(a,b,r,c)=>body.rod(a,b,r,c,r,6,true);
 train.box(0,-.18,0,2.26,.14,.46,steel);
 for(const s of [-1,1]){
   const x=s*.87;
   train.box(x,-.16,0,.19,.22,3.29,steel);
   for(const z of [-1.39,-1.02,-.65,-.28,.28,.65,1.02,1.39]){
     train.rod([x-.104,.18,z],[x+.104,.18,z],.147,ink,.147,9,true);
     train.rod([x-.12,.18,z],[x+.12,.18,z],.088,alloy,.088,8,true);
     train.box(x,-.018,z,.24,.442,.075,steel);
   }
   for(const t of [-1,1])train.rod([0,-.12,t*.23],[x,-.16,t*1.44],.083,alloy,.083,4);
 }
 // Slightly curved, box-section hangers. Metal rungs and a maintenance
 // cage give the suspension its silhouette against the trees.
 for(const sign of [-1,1]){
   const side=sign*.32,arm=[[0,-.13],[.06,-1.33],[.234,-2.11],[.58,-2.82],[.98,-3.27]];
   for(let k=1;k<arm.length;k++){
     const [p,h]=arm[k-1],[q,y]=arm[k];
     const f=(dx,dz,l)=>[side+dx,h+(y-h)*l,p+(q-p)*l+dz];
     for(const s of [-1,1]){
       body.quad(f(s*.069,-.23,0),f(s*.069,.23,0),f(s*.069,.23,1),f(s*.069,-.23,1),ivory);
       body.quad(f(-.069,s*.23,0),f(.069,s*.23,0),f(.069,s*.23,1),f(-.069,s*.23,1),alloy);
     }
     pin(f(0,-.235,0),f(0,-.235,1),.02,steel);
   }
 }
 for(let i=0;i<9;i++)pin([-.31,-.43-i*.295,.43],[.31,-.43-i*.295,.43],.021,alloy);
 plate(0,-3.28,.73,1.27,.21,1.28,steel);
 for(const s of [-1,1]){
   const x=s*.54;
   pin([x,-3.4,-.26],[x,-3.4,1.54],.09,ink);
   for(const k of [-1,1])pin([x,-3.38,k*.28+.75],[x,-3.31,k*.69+.75],.047,alloy);
   for(let j=0;j<7;j++){
     const y=-.44-j*.402,z=.313+.032*j+.018*j*j;
     pin([x-.11,y,z],[x+.11,y,z],.022,steel);
   }
 }
 pin([-.77,-.349,0],[.77,-.349,0],.142,steel);
 for(const s of [-1,1])pin([s*.761,-.348,0],[s*.78,-.348,0],.093,ivory);
 const floor=-6.54,roof=-3.62,lo=-5.86,hi=-3.986,bx=2.02,bz=2.89;
 plate(0,floor+.041,0,4.01,.2,5.77,red);
 plate(0,floor+.263,0,4.04,.316,5.78,0xba1d19);
 plate(0,floor+.542,0,4.05,.29,5.793,ink);
 plate(0,roof-.188,0,4.041,.327,5.78,ink);
 plate(0,roof-.022,0,4.13,.115,5.86,red);
 plate(0,roof+.063,0,4.045,.106,5.77,0xd12f21);
 plate(0,roof+.137,.4,2.93,.102,3.9,0x792e28);
 plate(0,roof-.38,0,3.93,.064,5.76,0x9e9a87);
 plate(0,lo-.015,0,3.94,.07,5.77,0x545054);
 for(let k=-4;k<=4;k++)plate(0,roof+.196,k*.402,2.54,.074,.033,steel);
 for(const s of [-1,1]){
   plate(s*1.68,roof+.136,0,.035,.067,5.34,alloy);
   for(const z of [-2.45,2.45])plate(s*1.57,roof+.15,z,.48,.12,.26,0x444a4c);
   for(let k=-1;k<=1;k++)plate(s*1.146,hi-.064,k*1.48,.07,.062,1.214,0xe8dfb0);
   // Four waist rails inside the cabin, behind the reflective windows.
   pin([s*1.85,-4.96,-2.73],[s*1.85,-4.96,2.73],.034,alloy);
   pin([-1.83,-4.96,s*2.73],[1.83,-4.96,s*2.73],.034,alloy);
   for(const z of [-1.34,1.34])pin([s*1.3,lo,z],[s*1.3,hi,z],.036,alloy);
   for(const z of [-2.815,2.815]){
     plate(s*1.953,(lo+hi)/2,z,.137,hi-lo+.13,.15,ink);
     pin([s*2.029,lo,z],[s*2.029,hi,z],.026,alloy);
   }
   for(let k=-4;k<=4;k++){
     const v=k*.705,x=s*bx,w=abs(k)===4?.078:k===0?.069:.046;
     plate(x,-4.93,v,.051,1.976,w,ink);
     if(abs(k)===1)plate(x,-5.17,v,.096,2.404,.024,steel);
     if(k===4)break;
     panes.quad([x,lo,v],[x,lo,v+.705],[x,hi,v+.705],[x,hi,v],0x374553);
   }
   for(let k=-2;k<=2;k++){
     plate(k*.975,-4.93,s*bz,.082,1.97,.059,ink);
     if(k===2)break;
     panes.quad([k*.975,lo,s*bz],[(k+1)*.975,lo,s*bz],[(k+1)*.975,hi,s*bz],[k*.975,hi,s*bz],0x415465);
   }
   for(const h of [lo-.012,hi+.025,-4.339]){
     plate(s*bx,h,0,.074,.043,bz*2,ink);
     plate(0,h,s*bz,bx*2,.043,.064,ink);
   }
   for(let k=0;k<7;k++)plate(s*2.028,-6.37,(k-3)*.805,.026,.11,.028,0x772123);
   for(const k of [-1,1])plate(k*1.7,-6.247,s*2.918,.196,.069,.045,0xf1d1a5);
 }
 // Passengers occupy separate depths behind the glass. Keep dark profiles
 // against the opposite windows and catch light on shoulders and hair.
 const oval=new T.SphereGeometry(1,9,7);
 const ball=(x,y,z,w,h,d,c)=>body.addGeometry(oval,x,y,z,0,w,h,d,c);
 const r=habitatRandom(22003);
 for(let i=0;i<21;i++){
   const x=(i%3-1)*1.25+r(-.18,.18),z=(Math.floor(i/3)-3)*.764+r(-.079,.079);
   const top=lo+r(1.42,1.79),jacket=[0x243640,0x29414a,0x9f4939,0xafa47a,0x495353][i%5];
   const skin=[0xa17658,0xcca787,0xb79775,0xb27c55][i%4];
   ball(x,top-.71,z,.204,.49,.274,jacket);
   for(const s of [-1,1])pin([x,lo,z+s*.109],[x,top-.92,z+s*.109],.094,ink);
   ball(x,top-.38,z,.154,.118,.225,jacket);
   pin([x,top-.406,z],[x,top-.2,z],.079,skin);
   ball(x,top-.16,z,.108,.139,.102,skin);
   ball(x-.021,top-.078,z,.116,.096,.112,i%3===0?0x594337:0x292422);
   for(const k of [-1,1])pin([x,top-.407,z+k*.19],[x+.07,top-.84,z+k*.26],.073,jacket);
 }
 oval.dispose();
 const black=0x101820,letterY=-6.013;
 // One atlas for the destination plates and the Canadian flag below.
 const board=document.createElement('canvas');board.width=1536;board.height=896;
 const c=board.getContext('2d');
 c.fillStyle='#101820';c.fillRect(0,0,1536,896);c.fillStyle='#fcf9ee';
 c.font='bold 83px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
 const name='GROUSE MOUNTAIN';
 for(let i=0;i<name.length;i++)c.fillText(name[i],105+i*95,60);
 c.fillStyle='#ac1b18';c.fillRect(0,128,1536,768);c.fillStyle='#eae6dc';c.fillRect(384,128,768,768);
 c.translate(768,512);c.fillStyle='#be201d';c.beginPath();
 const leaf=[[0,-341],[62,-219],[130,-252],[94,-62],[177,-146],[189,-91],[305,-115],[270,-19],[317,-2],[155,140],[169,198],[13,176],[17,314]];
 for(const [x,y] of leaf)c.lineTo(x,y);
 for(let k=leaf.length-1;k>=0;k--)c.lineTo(-leaf[k][0],leaf[k][1]);
 c.fill();
 const decals=new T.CanvasTexture(board);decals.anisotropy=8;
 function sign(f,v0,v1){
   const k=print.point(f(-1,-1),black,0,v0);
   print.point(f(1,-1),black,1,v0);print.point(f(1,1),black,1,v1);print.point(f(-1,1),black,0,v1);
   print.ix.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(let s of [-1,1]){
   sign((x,y)=>[s*x*1.707,letterY+y*.137,s*2.91],.861,.998);
   sign((x,y)=>[s*2.034,letterY+y*.134,-s*x*2.02],.861,.998);
 }
 sign((x,z)=>[z*1.9,floor-.067,x*2.73],.004,.853);

 const letterMaterial=new T.ShaderMaterial({
   vertexShader:worldVert,side:T.DoubleSide,uniforms:{...U,signSheet:uniform(decals)},
   fragmentShader:GLSL+`
     varying vec2 coord;varying vec3 wp;
     uniform sampler2D signSheet;
     void main(){
       vec3 c=texture2D(signSheet,coord).rgb;
       float lettering=step(.86,coord.y);
       vec3 color=grade(c*mix(.84,1.,lettering),length(cameraPosition-wp),wp.y);
       color+=lettering*c*vec3(.79,.75,.63)*night;
       gl_FragColor=vec4(color,1.);
     }`
 });
 letterMaterial.addEventListener('dispose',()=>decals.dispose());
 print.bake(car,letterMaterial);
 body.bake(car,mat(U,'OBJECT',true));train.bake(truck,mat(U,'OBJECT',true));
 // Reflect the panorama and cloud deck separately, leaving a view through
 // the opposite glazing. Highlights intensify at a glancing angle.
 const glass=new T.ShaderMaterial({uniforms:U,vertexShader:worldVert,side:T.DoubleSide,
   transparent:true,forceSinglePass:true,depthWrite:false,fragmentShader:GLSL+`
    uniform sampler2D horizon,cloudDeck;
    varying vec2 coord;varying vec3 wp;
    void main(){
      vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
      vec3 V=normalize(cameraPosition-wp),D=reflect(-V,n);
      float u=atan(-D.x,D.z)/6.2831853+.5;
      vec3 cloud=texture2D(cloudDeck,vec2(u+.58,clamp(D.y*.662,.014,.946))).rgb;
      vec3 hill=texture2D(horizon,vec2(1.-abs(fract(u+.125)*2.-1.),clamp(.182+.891*D.y,.022,.912))).rgb;
      vec3 env=mix(hill*.608,cloud,smoothstep(.02,.255,D.y));
      float edge=min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y));
      float fres=pow(1.-clamp(dot(n,V),0.,1.),3.);
      float pane=.5+.5*cos(1.51+coord.x*6.28);
      vec3 c=mix(vec3(.029,.072,.112),env*vec3(.72,.89,1.02),.3+.46*fres+.084*pane);
      c+=vec3(.08,.116,.15)*pow(max(0.,coord.y),2.);
      c*=.72+.28*smoothstep(.0,.018,edge);
      c=grade(c,length(cameraPosition-wp),wp.y);
      c+=vec3(.475,.346,.191)*smoothstep(.35,1.,coord.y)*night;
      gl_FragColor=vec4(c,.64+.26*fres);
    }`});
 panes.bake(car,glass).renderOrder=6;
 group.traverse(o=>o.userData.noBake=true);
 animations.push((t,st)=>{
   const u=st.special?.02+.87*(.5-.5*cos(st.eventTime*.27)):.22+.18*sin(.24*t);
   group.position.set(...cable(u));
   truck.rotation.x=atan2(60-5*PI*cos(PI*u)+2*TAU*cos(TAU*u),run);
   car.rotation.z=.009*sin(1.27*t)+.004*sin(.77*t);
   car.rotation.x=.005*cos(t*.862)
 });
}
