// Centreline profile sampled from the 2023 DSM. The bare-earth DEM stays separate.
function pierHeight(z){return 4.01-.14*ease(-84,28,z)+.03*ease(48,84,z)}
function buildWhiteRock({decor,U,portraits,boards,logs,animations,waterY}){
 const r=habitatRandom(194),b=new Batch(),box=b.box.bind(b),rod=(a,d,w,c)=>b.rod(a,d,w,c,w,4);
 const iron=0x213840,blue=0x126591,wood=0x856345,cream=0xffe7b4;
 const lanterns=new Batch(),flares=new Batch();
 const cast=0x28363a,collar=0x56676a,cap=0x283b40;
 const sphere=new T.SphereGeometry(1,18,12);
 const oval=(B,x,y,z,w,h,d,c,a=0)=>B.addGeometry(sphere,x,y,z,a,w,h,d,c);
 for(let z=-190;z<89;z+=.25){
   const y=pierHeight(z),Y=pierHeight(z+.25),width=z>=52&&z<86?5.5:2.68;
   for(let x=-width;x<width;x+=width){
     const c=shade(0xb19a7e,r(.84,1.09));
     boards.quad([x,y,z],[x+width,y,z],[x+width,Y,z+.25],[x,Y,z+.25],c,shade(c,.92))
   }
 }
 function fence(x,z,X,Z){
   const n=Math.ceil(Math.hypot(X-x,Z-z)/2.42);
   for(let j=0;j<n;j++){
     const a=mix(x,X,j/n),t=mix(z,Z,j/n),c=mix(x,X,(j+1)/n),d=mix(z,Z,(j+1)/n);
     const y=pierHeight(t),h=pierHeight(d);
     box(a,y+.51,t,.173,1.13,.173,wood);
     for(const k of [.19,.53,.86,1.08])rod([a,y+k,t],[c,h+k,d],k>1?.106:.058,k>1?0xc19f70:0x896447);
     box(a,y+1.155,t,.209,.045,.209,iron);
     if(abs(a)===abs(c)){
       const side=Math.sign(a);
       for(const h of [.315,.701,.981]){
         const x=a-.09*side;
         b.rod([x,y+h,t],[x-.016*side,y+h,t],.023,0x6c6b60,.019,6,true);
       }
       box(a,y+.063,t,.196,.127,.196,0x5c615a)
     }
     if(j%2===0)logs.rod([a,-2,t],[a,y,t],.185,wood,.175,6,true)
   }
 }
 function lamp(x,z){
   const y=pierHeight(z),k=y+4.23;
   b.rod([x,y,z],[x,k,z],.082,cast,.055,10);
   b.rod([x,y+.16,z],[x,y+.86,z],.14,cast,.101,9);
   for(const [h,w] of [[0,.18],[.14,.154],[.823,.124],[.917,.103],[3.73,.087],[4.06,.116],[4.194,.157]])
     b.rod([x,y+h,z],[x,y+h+.071,z],w,cast,w,8,true);
   for(const h of [.23,.81,3.793,4.135])
     b.rod([x,y+h,z],[x,y+h+.016,z],h<1?.143:.125,collar,h<1?.143:.125,8,true);
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     rod([x+.133*cos(a),y+.236,z+.133*sin(a)],[x+.098*cos(a),y+.811,z+.098*sin(a)],.009,collar)
   }
   // Six panes taper towards the casting. The glowing diffuser occupies
   // the actual lantern, leaving the black ribs visible after dark.
   const glass=(i,top)=>{
     const a=i*PI/3,w=top?.235:.156;
     return [x+w*cos(a),k+(top?.576:.049),z+w*sin(a)]
   };
   for(let j=0;j<6;j++){
     const a=j*PI/3;
     rod([x+.16*cos(a),k,z+.16*sin(a)],[x+.242*cos(a),k+.59,z+.242*sin(a)],.017,cast);
     lanterns.quad(glass(j,false),glass(j+1,false),glass(j+1,true),glass(j,true),0x867a5e,0xfff1d6)
   }
   b.rod([x,k+.564,z],[x,k+.611,z],.275,cap,.29,9,true);
   b.rod([x,k+.611,z],[x,k+.763,z],.304,cap,.102,9,true);
   oval(b,x,k+.783,z,.117,.092,.117,cast);
   b.rod([x,k+.81,z],[x,k+.964,z],.057,cap,.018,8,true);
   const pos=[x,k+.331,z];flares.quad(pos,pos,pos,pos,cream);
 }
 // Paired columns and iron scrolls repeat along the narrow deck. There
 // is no entrance sign here: the playable stretch is the seaward end.
 function arch(z){
   const base=pierHeight(z)+3.979;
   const arc=x=>[x,base+.575*(1.-(x/2.44)**2),z];
   for(let j=0;j<32;j++){
     const x=4.88*(j/32-.5),a=arc(x),c=arc(x+4.88/32);
     rod(a,c,.053,cast);
     rod([a[0],a[1]+.047,z],[c[0],c[1]+.047,z],.016,collar)
   }
   function curl(x,y,rad,turn,sign,depth){
     const n=22;
     const tip=t=>{
        const a=turn+TAU*t*(depth?1.27:1.),w=rad*(1-depth*t);
        return [x+sign*w*cos(a),y+w*sin(a),z]
     };
     for(let k=0;k<n;k++)rod(tip(k/n),tip((k+1)/n),.015,cast)
   }
   const crown=base+.617;
   curl(0,crown+.164,.167,-PI/2,1,0);
   for(let s of [-1,1]){
     curl(.272*s,crown+.112,.13,-1.63,s,.61);
     curl(.483*s,crown+.048,.09,-1.58,s,.61);
     curl(.167*s,crown+.316,.074,-1.53,-s,.61);
     curl(2.253*s,base-.089,.155,.962,s,.68);
     curl(2.361*s,base-.334,.085,1.81,s,.66);
     rod([2.434*s,base-.4,z],[2.008*s,base+.168,z],.019,cast)
   }
 }
 for(const s of [-1,1]){
   fence(s*2.54,-190,s*2.54,52);fence(s*2.54,52,s*5.34,52);
   fence(s*5.34,52,s*5.34,86);fence(s*5.34,86,s*2.56,86);
   for(let z=-176;z<=82;z+=16)lamp(s*(z>=52?5.19:2.44),z);
   for(let z=-77;z<48;z+=32){
     const y=pierHeight(z);
     for(let j=0;j<5;j++)box(s*(1.71+j*.11),y+.48,z,.096,.075,2.17,wood);
     for(let j=0;j<3;j++)box(s*2.16,y+.69+.127*j,z,.083,.107,2.17,wood);
     for(const k of [-.82,.82])box(s*1.92,y+.23,z+k,.39,.47,.092,iron)
   }
 }
 fence(-2.56,86,2.56,86);
 for(let z=-176;z<=48;z+=16)arch(z);
 const glass=lanterns.bake(decor,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:worldVert,fragmentShader:GLSL+`
   varying vec2 coord;
   varying vec3 hue,wp;
   void main(){
     float d=length(wp-cameraPosition);
     float beam=exp(-8.*dot(coord-.5,coord-.5));
     float amp=smoothstep(.09,.49,night);
     vec3 day=grade(hue*(.73+.28*beam),d,wp.y);
     vec3 glow=mix(vec3(1.12,.631,.265),vec3(1.69,1.33,.795),beam);
     gl_FragColor=vec4(mix(day,glow,amp*exp(-d*haze*.004)),1.);
   }`}));
 glass.userData.noBake=true;
 harbourLightHalo(flares,decor,U,1.86,.33);
 // Orange life rings hang from the inside face of the railing.
 for(const [side,z] of [[-1,-63],[1,-31],[-1,11.8],[1,37],[-1,55]]){
   const x=side*(z>52?5.15:2.36),y=pierHeight(z)+.671;
   const ring=(i,rope=false)=>{
     const a=i*TAU/40,rad=rope?.416-.03*abs(sin(4*a)):.324;
     return [x-(rope?.05*side:0),y+rad*cos(a),z+rad*sin(a)]
   };
   for(let k=0;k<40;k++){
     const c=(k+6)%10<2?0xffefc4:0xe45018;
     b.rod(ring(k),ring(k+1),.072,c,.072,6);
     rod(ring(k,true),ring(k+1,true),.014,cream)
   }
   for(let s of [-1,1])box(x,y+.337,z+s*.171,.144,.139,.046,iron)
 }
 // Breakwater bends west of the pier end, matching the scanned rock crest.
 const rock=new Batch(),lump=new T.DodecahedronGeometry(1,0);
 const idx=Array.from({length:lump.attributes.position.count},(_,i)=>i);lump.setIndex(idx);
 for(let i=0;i<1850;i++){
   const x=r(-154,124),z=101+(x< -15?(x+15)*.665:-.112*(x+15))+r(-4.9,4.9);
   rock.addGeometry(lump,x,r(.28,1.61),z,r(0,TAU),r(.59,1.76),r(.77,1.64),r(.64,1.33),shade(0x736e63,r(.61,1.42)))
 }
 rock.bake(decor,mat(U,'STONE',true));lump.dispose();
 // Overlapping headlands with a continuous ridgeline and a low tree fringe.
 const waterfront=new Batch(),pickLight=habitatRandom(743221);
 for(let layer=0;layer<3;layer++){
   const span=layer===0?1500:layer===1?1120:835;
   const edge=i=>{
     const x=i*3,z=span+63*sin(i*.007)+44*sin(i*.014+layer);
     const y=layer===0?109:layer===1?64:34;
     const h=y*(.15+.82*noise(i*.007,layer+12)+.28*noise(i*.023,31+layer))+
       noise(i*.142,layer*4)*6+hash(i,layer)*4;
     return [x,h,z]
   };
   for(let i=-1020;i<1020;i++){
     const p=edge(i),q=edge(i+1),a=[p[0],-3,p[2]-96],c=[q[0],-3,q[2]-96];
     const tint=blend(0x173c36,0x556e60,noise(i*.018,12+layer)*.67);
     b.quad(a,c,q,p,shade(tint,.76),tint);
     if(layer===2){
       b.tri(p,[p[0]+1,p[1]+r(1,6),p[2]],q,tint);
       const f=pickLight(.18,.7),u=p[0]+pickLight(-1.4,1.4),h=mix(-3,p[1],f);
       if(h<.8||pickLight(.1,.98)>noise(i*.051,56))continue;
       const light=[u,h,p[2]-101+96*f];
       const body=pickLight()<.74?0xffba65:0xc8e4ff;
       const c=shade(body,pickLight(.42,1.5));
       waterfront.quad(light,light,light,light,c);
     }
   }
 }
 // A faint, discontinuous line of windows follows the opposite shore.
 const pixels=waterfront.bake(decor,new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:U,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`attribute vec3 tint;varying vec3 c;varying vec2 q;void main(){
      vec4 p=viewMatrix*vec4(position,1.);
      q=uv*2.-1.;p.xy+=q*4.21;
      c=tint;gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`uniform float night,haze;varying vec3 c;varying vec2 q;void main(){
      float a=dot(q,q);
      float f=.155*exp(-6.*a)+1.05*exp(-44.*a);
      gl_FragColor=vec4(c,smoothstep(.09,.6,night)*f*exp(-1.93*haze));
   }`}));
 pixels.renderOrder=21;pixels.userData.noBake=true;
 // Anglers at the rail, with rods, line, tackle boxes and bait pails.
 for(const [id,[s,z,coat]] of [[-1,-69,0x973e23],[1,-57,0x394b68],[-1,-36,0xe3a039],[1,-8,0x196260],[-1,24,0x733d37],[1,47,0xc29b47]].entries()){
   const y=pierHeight(z),x=2.03*s;
   const P=(u,h,d)=>[x+u*s,y+h,z+d];
   dockWorker(decor,U,animations,portraits,{id,role:[3,0,1,2,0,1][id],angler:true,coat,
     origin:[x,y,z],yaw:s*PI/2,aboveWater:y-waterY});
   b.rod(P(-.05,.01,.71),P(-.05,.38,.71),.136,cream,.18,7,true);
   box(...P(-.077,.136,-.67),.32,.27,.55,0x26516b);box(...P(-.077,.29,-.67),.36,.082,.59,cream)
 }
 const perches=[[1,-77],[-1,-62],[1,-47],[-1,11],[1,35],[-1,83]];
 perches.forEach(([s,z],j)=>{
   quaysideGull(decor,U,animations,[s*(z>52?5.34:2.54),pierHeight(z)+1.185,z],j===0?-.68:r(-2,2),j)
 });
 for(let i=0;i<4;i++)quaysideGull(decor,U,animations,[14+i*3,6.71+.49*i,65.8+2.6*i],2.1*i,i,true);
 for(let i=0;i<10;i++){
   const x=(i%2?1:-1)*r(12,66),z=r(48,83);
   b.rod([x,.38,z-3],[x,.38,z+3],.77,cream,.52,8,true);
   box(x,1.26,z,1.19,.49,2.69,0xe7e3cf);box(x,1.54,z,1.1,.25,1.72,iron);
   rod([x,1,z],[x,9.6,z],.043,cream);
   for(const s of [-1,1])rod([x,9.55,z],[x,1.06,z+s*2.76],.012,iron)
 }
 // Blue roofed landing, navigation mast and a trap winch.
 for(const x of [-4.72,-1.42])for(const z of [61,70])box(x,5.47,z,.21,3.21,.21,blue);
 for(const s of [-1,1]){
   const x=-3.07+s*2.03;
   b.quad([-3.07,7.92,60],[-3.07,7.92,71],[x,6.99,71],[x,6.99,60],0x85acbf);
   rod([-3.07,7.92,60],[x,6.99,60],.08,cream)
 }
 rod([5.1,3.9,79],[5.1,6.66,79],.078,blue);
 rod([5.1,6.66,79],[6.71,6.66,79],.076,blue);
 rod([5.1,5.4,79],[6.29,6.66,79],.053,iron);
 oval(b,6.52,6.55,79,.1,.114,.094,iron);
 b.bake(decor,mat(U,'OBJECT',true));
 harbourSeal(decor,U,animations,waterY,7.8,75.72,0);
 const trap=crabPot(decor,U,animations);
 sphere.dispose();
 return {view:trap,contains:(x,z)=>z>=-186&&z<=85.45&&abs(x)<(z>52.4?4.97:1.5)&&!(x< -1.14&&z>60.7&&z<70.3),dispose(){}}
}
// The player inspects the crab through the open top while the trap is suspended.
function crabPot(decor,U,animations){
 const frame=new Batch(),wire=0x234b48,rope=0xae763b;
 const point=(j,h)=>[.44*cos(j*PI/24),h,.44*sin(j*PI/24)];
 for(let i=0;i<48;i++){
   for(let k=0;k<=5;k++){
     const w=k%5?.0026:.011;
     frame.rod(point(i,k*.055),point(i+1,k*.055),w,k%5?wire:0x16363a,w,4)
   }
   frame.rod(point(i,0),point(i,.275),.003,wire,.003,4);
   if(i%12===6){
     const at=point(i,.275);
     frame.rod(at,[0,.81,0],.006,rope,.006,8);
     for(let k=0;k<5;k++){
       const a=Life.lerp(at,[0,.81,0],.006+.012*k),b=Life.lerp(at,[0,.81,0],.016+.012*k);
       frame.rod(a,b,.011,shade(rope,.83+.23*(k%2)),.011,7)
     }
   }
   if(i%3===0)frame.rod(point(i,.006),point(i,.017),.0071,0xbb783f,.0071,7)
 }
 for(let k=-12;k<=12;k++){
   const q=k*.035,w=Math.sqrt(.44**2-q*q);
   frame.rod([-w,0,q],[w,0,q],.0028,wire,.0028,4);
   frame.rod([q,0,-w],[q,0,w],.0028,wire,.0028,4)
 }
 // Occlude only the actual wires under the crab, never the water below.
 const netMaterial=mat(U,'POT',true);
 netMaterial.uniforms={...U,crabCentre:uniform(v()),contacts:uniform(Array.from({length:8},()=>v()))};
 const pot=frame.bake(decor,netMaterial);pot.userData.noBake=true;
 const cord=new Batch();cord.rod([0,0,0],[0,1,0],.009,rope);
 const hoist=cord.bake(decor,mat(U,'OBJECT',true));hoist.userData.noBake=true;
 const moveCrab=dungenessCrab(pot,U);
 function pose(time){
   const t=time%15,lift=ease(.1,5,t)*(1-ease(10,14.6,t));
   return {t,lift,y:mix(-.32,4.65,lift)}
 }
 animations.push((_,st)=>{
   const {y,t}=pose(st.special?st.eventTime:0);
   pot.position.set(6.52,y,79);pot.rotation.y=.077*sin(t*1.51);
   hoist.position.set(6.52,y+.81,79);hoist.scale.y=6.55-y-.81;
   moveCrab(t);
 });
 return time=>{
   const {y,t}=pose(time),k=ease(3.8,6.4,t)*(1-ease(9,11,t));
   return {eye:[mix(5.76,6.52,k),mix(5.75,y+.54,k),79+mix(1.53,.31,k)],target:[6.52,y+.084,79]}
 }
}
