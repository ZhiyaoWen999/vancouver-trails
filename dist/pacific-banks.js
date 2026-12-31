// A hydrographic mask for False Creek, traced along both banks and closed
// beyond the island landing. Keep the original survey available for Terrain.
function bcCreekSurvey(){
 const p=bcCreekMap.shore,slabs=new Map();
 const cell=z=>Math.floor(z/48);
 for(let j=0;j<p.length;j++){
   const a=p[j],b=p[(j+1)%p.length];
   for(let h=cell(min(a[1],b[1])-41);h<=cell(max(a[1],b[1])+41);h++){
     if(!slabs.has(h))slabs.set(h,[]);
     slabs.get(h).push([a,b,j])
   }
 }
 return (x,z,ground)=>{
   if(x> -382||x< -2420||z< -287||z>729)return null;
   let inside=false,dist=45*45;
   for(const [[a,b],[u,w],idx] of slabs.get(cell(z))||[]){
     if((b>z)!==(w>z)&&x<a+(u-a)*(z-b)/(w-b))inside=!inside;
     if(idx===p.length-1||x<min(a,u)-43||x>max(a,u)+43)continue;
     const h=clamp(((x-a)*(u-a)+(z-b)*(w-b))/((a-u)**2+(b-w)**2||1));
     dist=min(dist,(x-mix(a,u,h))**2+(z-mix(b,w,h))**2)
   }
   if(inside)return -4.23;
   if(dist<43*43){
     const d=Math.sqrt(dist);
     return mix(-3.71,3.09,ease(2,8.4,d))+ease(14,43,d)*(max(2.3,ground)-3.09)
   }
   return null
 }
}

function bcCreekSide(S){
 const g=S.batch(),R=habitatRandom(39136),p=bcCreekMap.shore,navy=0x213e4b,brass=0xe8bc6d;
 // Following the ring clockwise, positive local V points towards the inlet.
 for(let j=1;j<p.length;j++){
   const [x,z]=p[j-1],[X,Z]=p[j],l=Math.hypot(x-X,z-Z);
   if(l<.01||x> -376||X> -376)continue;
   const a=atan2(Z-z,X-x),P=bcFrame(x,z,a);
   const b=(w,h,v,len,r,depth,c,finish='stone')=>g.use(finish).box(...P(w,h,v),len,r,depth,c,a);
   b(l/2,.344,-1,l+.462,5.63,2.3,0x6a7471);
   g.use('stone').quad(P(-.32,3.202,.21),P(l+.32,3.202,.21),P(l+.774,3.202,-11.741),P(-.773,3.202,-11.741),0xb3aea1);
   b(l/2,3.23,-.33,l+.161,.341,1.11,0xc4beb1);
   b(l/2,3.259,-6.463,l+.119,.06,3.14,0x515a5a,'asphalt');
   if(l>9){
     for(let q=1.63;q<l;q+=5.395)b(q,3.322,-6.42,2.58,.057,.118,0xdac888,'paint');
     for(let q=0;q<l;q+=5.882){
       b(q,1.047,.177,.319,4.163,.281,0x50443e,'cedar');
       b(q,3.877,-.127,.085,1.13,.085,navy,'alloy')
     }
     b(l/2,4.331,-.127,l,.073,.072,navy,'alloy');
     for(let k=8.183;k<l;k+=23.56){
       const [u,,v]=P(k,0,-10.64),h=R(7.825,14.83);
       const tone=R()<.51?0x688338:0x4f7840;
       g.use('cedar').rod([u,2.43,v],[u,4.15+.53*h,v],.283,0x473d38,.129,4);
       S.crown(u,3.583+.67*h,v,h*.835,h*.81,tone);
       S.crown(u+.72,4.162+.54*h,v-.797,h*.921,h*.572,tone);
       b(k,4.003,-9.47,4.28,.84,1.94,0x555854);
       S.crown(...P(k,4.575,-9.47),4.786,1.446,0x374e2c);
       if(k+8.152<l){
         const q=P(k+7.639,8.667,-3.43);
         g.use('alloy').rod(P(k+7.639,3.223,-3.43),q,.133,navy,.072,4);
         b(k+7.639,8.724,-3.43,1.351,.216,.918,0xffdb98,'lamp');
         S.halo(...q,4.57,0xffce74)
       }
     }
   }
 }
 // Model actual float shapes. Moor boats only where their swept radius
 // clears the entire playable channel including side steering and camera.
 const moored=[];
 for(const [isPolygon,p] of bcCreekMap.piers){
   if(p.length<2||p.some(([x,z])=>x> -388||S.creek.project(x,z).d<20))continue;
   if(isPolygon)bcPlatform(g.use('cedar'),p,-.383,.974,0xafa393,0x485051);
   else bcRibbon(g.use('cedar'),p.map(([x,z])=>[x,.94,z]),2.155,0xb4a899,.81);
   for(let j=1;j<p.length;j++){
     const [x,z]=p[j-1],[X,Z]=p[j],a=atan2(Z-z,X-x),l=Math.hypot(X-x,Z-z);
     if(l<5)continue;
     const P=bcFrame(x,z,a);
     g.use('cedar').rod([x,-1,z],[x,2.88,z],.225,0x4a423f,.164,5,true);
     g.use('lamp',.271).box(x,2.93,z,.29,.222,.293,0xded4b7);
     for(let k=4.67;k<l-2.06;k+=8.74){
       const size=R(8.36,14.77),side=R()<.5?-1:1;
       const [u,,v]=P(k,0,side*(size*.5+2.86));
       if(R()<.32||S.base(u,v)>-1||S.creek.project(u,v).d<41||
         moored.some(([a,b])=>(a-u)**2+(b-v)**2<73))continue;
       moored.push([u,v]);bcYacht(g,u,.02,v,a+(side===1?PI:0),size,j+moored.length)
     }
   }
 }
 const X=-2274,Z=-5;
 g.use('deck').box(X,.697,Z,75,1.331,4.12,0x917754,-.218);
 bcRibbon(g.use('alloy'),[[-2278,1.32,-4],[-2270,2.725,29]],3.63,0xb6c0c1,.41);
 for(const k of [-1,1])bcFence(g,[-2278+1.56*k,1.32,-4],[-2270+1.56*k,2.725,29],1.18,3.3,0xe2e5df,2);
 for(let j=0;j<6;j++){
   const x=X+12.644*j-32,z=Z-(x-X)*.222;
   g.use('cedar').rod([x,-1.2,z],[x,4.29,z],.225,0x55423b,.217,5,true);
   g.use('lamp',.16).ell(x,4.28,z,.272,.175,.272,brass,7,5)
 }
 S.sign(g,'GRANVILLE   ISLAND',-2268,5.482,19.1,14.035,1.63,PI-.224,'#15483f','#ffe0ab',.614);
 for(let s of [-1,1]){
   g.use('alloy').rod([-2268+s*6.694,2,19.1-s*1.51],[-2268+s*6.694,6.36,19.1-s*1.51],.147,0x587169,.148,5)
 }
 S.mount(g)
}

