// First Narrows: additional steel framing, tidal weathering, work lights and
// deck traffic. Construction and traffic are illustrative and not live data.
function bridgeLife(world,U){
 const W=472,[a,b,angle]=survey.anchor,rot=-angle;
 const point=(x,y,z)=>[a+x*cos(rot)-z*sin(rot),sea+y,-b+x*sin(rot)+z*cos(rot)];
 const road=x=>61.5-6.2*pow((x-236)/418,2);
 const cable=x=>x<0?111+.39*x+.00089*x*x:x>W?111-.52*(x-W)+.00075*(x-W)**2:66.4+44.6*((x-236)/236)**2;
 const steel=new Batch(),light=new Batch(),iron=0x23584f,deep=0x153f3a,pale=0x679c89;
 const box=(x,y,z,w,h,d,c)=>steel.box(...point(x,y,z),w,h,d,c,rot);
 const rod=(x,y,r,c)=>steel.rod(point(...x),point(...y),r,c,r,4);
 function glow(g,q,r,color){
   const j=g.point(q,color,0,0);g.point(q,color,1,0);g.point(q,color,1,1);g.point(q,color,0,1);
   for(let k=j;k<=j+3;k++)g.uv[2*k+1]+=(r*10|0)*2;
   g.ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 const lampMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:U,
   vertexShader:`attribute vec3 tint;varying vec3 rgb;varying vec2 co;void main(){
     vec4 loc=modelViewMatrix*vec4(position,1.);
     float r=floor(uv.y*.5);co=vec2(uv.x,uv.y-2.*r)*2.-1.;
     loc.xy+=co*max(.1*r,-loc.z*.0027);rgb=tint;
     gl_Position=projectionMatrix*loc;}`,
   fragmentShader:`varying vec3 rgb;varying vec2 co;uniform float haze,night,lightMix;
   void main(){float rr=dot(co,co);
    float core=exp(-rr*55.)+.57*exp(-rr*5.3);
    gl_FragColor=vec4(rgb,core*(.61*lightMix+night)*(1.-.82*haze));}`});
 for(const t of [0,W]){
   for(const side of [-1,1]){
     for(let s of [-1,1]){
       rod([t+s*2.63,13,side*14.01],[t+s*2.63,110,side*10],.21,pale);
       for(let i=0;i<16;i++){
         const h=13+i*6.08,z=side*(12.32-.041*(h-12));
         box(t+s*3.17,h,z,.32,.32,4.7,iron);
       }
     }
     const edge=side*19.63;
     box(t,3.86,edge,21.2,.35,.34,0x424d43);
     for(let i=-9;i<10;i+=3){
       box(t+i,2.1,edge,.53,3.8,.54,0x3c3933);
       box(t+i,3.75,edge,.58,.26,.58,0xd0b98a)
     }
     for(let j=-9;j<=9;j+=2.25)rod([t+j,3.96,edge],[t+j,4.97,edge],.049,0xa49983);
     rod([t-10.5,4.97,edge],[t+10.5,4.97,edge],.063,0xb9baa4);
     box(t,112.86,side*8.3,.61,.88,.61,0xe27a45);
     glow(light,point(t,113.36,side*8.3),2.65,0xff3118);
   }
   for(const [lo,hi] of [[13,31],[31,50],[62,80],[80,96],[96,109]]){
     for(let i=1;i<4;i++){
       const k=i*.25,y=mix(lo,hi,k),z=abs(k-.5)*2*(12.5-.04*y);
       box(t,y,0,1.94,.33,z*2,iron);
       if(i===2)box(t,y,0,2.13,1.4,1.7,pale)
     }
   }
 }
 for(let i=-21;i<83;i++){
   const x=8*i,h=road(x);
   box(x,h-2.05,0,.23,1.04,16.1,deep);
   if(i%2===0){
     rod([x,h-2,-8],[x+16,road(x+16)-2.,8],.143,iron);
     rod([x,h-2,8],[x+16,road(x+16)-2.,-8],.143,iron)
   }
   for(let side of [-1,1]){
     let z=side*8.25;
     for(let j=0;j<4;j++){
       let t=x+j*2;
       rod([t,road(t),z],[t,road(t)+1.42,z],.069,pale);
     }
     if(i%3===0)glow(light,point(x,h+3.78,z),2.43,0xffca7d);
     if(i%2===0&&cable(x)>h)glow(light,point(x,cable(x)+.45,z),1.48,0xffdf9b);
   }
 }
 steel.bake(world,mat(U,'METAL',true));
 const lights=light.bake(world,lampMat);lights.renderOrder=21;
 const carMat=mat(U,'OBJECT',true),fleet=[];
 for(let j=0;j<19;j++){
   const direction=j%2?1:-1,size=j%7===1?1.64:1,paint=[0x9e3a26,0xc7c7ba,0x27485c,0x535964,0xdedccb][j%5];
   const g=new Batch(),lamps=new Batch();
   g.box(0,.59,0,4.39*size,.81,1.77,paint);g.box(-.21,1.17,0,2.78*size,.54*size,1.65,0x253d46);
   g.box(-.21,1.17+.28*size,0,2.8*size,.10,1.68,paint);
   for(let f of [-1,1]){
     glow(lamps,[2.21*size,.64,.66*f],1.25,0xfff4d1);glow(lamps,[-2.21*size,.6,.69*f],1.16,0xfe412a)
   }
   const group=new T.Group();g.bake(group,carMat);lamps.bake(group,lampMat).renderOrder=22;
   group.rotation.y=-rot+(direction<0?PI:0);
   world.add(group);fleet.push([group,direction,(j*189.56)%856,12.5+3.1*hash(j,62)])
 }
 return time=>{
  for(const [o,f,start,speed] of fleet){
    const x=-183+((start+f*speed*time)%846+846)%846;
    o.position.set(...point(x,road(x)+.546,f*3.2));
    o.rotation.z=f*Math.atan((road(x+.5)-road(x-.5)))
  }
 }
}
function deckDetails(g,kind){
 if(kind==='sail'){
   for(const x of [-3.67,3.9])for(const f of [-1,1])g.rod([.3,11.83,0],[x,.95,.59*f],.018,0x958d80,.014,3);
   g.rod([.3,2,0],[-4.11,2,.6],.074,0x5d5752,.045,4);
   for(let j=0;j<4;j++)g.box(-1.86+.72*j,1.24,0,.51,.225,1.84,0x293c42);
   return
 }
 if(kind!=='freighter')return;
 for(const side of [-1,1]){
  for(let i=0;i<12;i++){
    const x=-37+i*7.6,h=i%5===2?2:3;
    for(let a=0;a<h;a++){
      const y=10.42+a*2.94;
      g.box(x-3.69,y,side*9.04,.14,2.79,.17,0x343937);
      g.box(x,y-1.348,side*9.056,7.32,.107,.14,0x514747);
      for(let k=0;k<3;k++)g.box(x-1.95+1.95*k,y,side*9.033,.095,2.76,.08,0x625952)
    }
  }
  for(let i=-64;i<48;i+=4)g.rod([i,9,side*10.24],[i,10.2,side*10.24],.05,0xd6cbb4,.048,4);
  g.rod([-64,10.2,side*10.24],[48,10.2,side*10.24],.063,0xd6cbb4,.06,4);
  for(let q=0;q<7;q++)g.box(-56.7+q*1.85,22.94,side*8.16,1.42,.96,.21,0x273841);
  g.box(-58,14.7,side*9.3,4.48,1.7,2.38,0xf58e32)
 }
 g.rod([59,9,0],[59,20.2,0],.26,0xf2e8d8,.124,6);
 g.rod([59,18,0],[46,9,0],.063,0x90806b,.04,3)
}
