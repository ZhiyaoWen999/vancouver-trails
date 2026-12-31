// Simulate both island flights using the same map, inputs and dynamics as
// the renderer. No GPU is needed. The separate browser test checks switching
// scenes, controls, additional harbour geometry and the water touchdown.
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const source=['pacific-channel','pacific-surveys','pacific-materials','pacific-crossing','pacific-otter'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const unpack=b64=>{const b=zlib.inflateSync(Buffer.from(b64,'base64'));return new Int16Array(b.buffer,b.byteOffset,b.length/2)};
const make=new Function('Batch','unpack',source+`
const {PI,abs,max,min,sin,cos,atan2,exp}=Math;
const clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
bcSpray=()=>{};
return async(home)=>{
 const harbour=home==='coal',region=harbour?'vancouver':'victoria',origin=bcFlightEnds[home];
 const raw=pacificSurveys[region],h=unpack(raw.h),A=raw.axis,w=A.length,detail=raw.detail?unpack(raw.detail):null;
 function index(q){
   let i=0,j=A.length-1;
   while(i+1<j){let m=(i+j)>>1;if(A[m]>q)j=m;else i=m}
   return i+clamp((q-A[i])/(A[j]-A[i]))
 }
 function base(x,z){
   if(harbour&&z< -128&&z> -780&&x> -770&&x<1380)return -3;
   if(!harbour&&x<106&&x> -467&&z< -173&&z> -501)return -3;
   if(detail){
     const u=(x-raw.x0)/raw.stride,v=(z-raw.z0)/raw.stride,m=raw.width;
     if(u>=0&&u<m-1&&v>=0&&v<raw.height-1){
       const i=Math.floor(u),j=Math.floor(v),k=i+j*m;
       return .1*mix(mix(detail[k],detail[k+1],u-i),mix(detail[k+m],detail[k+m+1],u-i),v-j)
     }
   }
   let u=index(x),v=index(z),i=min(w-2,Math.floor(u)),j=min(w-2,Math.floor(v)),k=i+j*w;
   return .1*mix(mix(h[k],h[k+1],u-i),mix(h[k+w],h[k+w+1],u-i),v-j)
 }
 const S={origin,region,base,shadow(){},group(){},actions:{},animations:[]};
 await bcPassage(S);
 bcFlying(S,{},harbour?[17.3,-232,.045]:[-33,-265,-1.351],harbour);
 return {a:S.actions.flight,S}
}`)(class{},unpack);
const idle={lift:0,right:0,gas:0,brake:false};
const snapshots=[];
async function run(from,verbose){
 let here=from,r={view:0},id,switches=0,worst=Infinity,step=0;
 let {a,S}=await make(here);
 a.enter(r);a.press(r,'IslandFlight');
 const total=r.service.total;
 assert(!r.service.assist&&total>98000);
 // Manual flight has priority over guidance.
 a.press(r,'KeyG');a.step(r,1/90,{...idle,gas:1});assert(!r.service.assist);
 a.press(r,'KeyG');for(let j=0;j<3;j++)a.press(r,'KeyJ');
 assert.equal(r.service.rate,96);
 for(;step<90*300;step++){
   a.step(r,1/90,idle);
   const f=r.service;
   assert(f,'Flight reset without landing');
   const ground=S.flightHeight(r.x,r.z);
   if(ground>0)worst=Math.min(worst,r.y-ground);
   if(verbose&&(id!==f.label||r.delay||step%900===0))console.log(from,Math.round(step/90),f.label,
       ...[f.remaining,r.x,r.z,r.y,r.speed,r.vy,ground,r.heading,f.bearing].map(v=>+v.toFixed(1)),r.warning);
   if(id!==f.label||step%450===0){
     snapshots.push({step,from,here,point:f.label,x:r.x,z:r.z,y:r.y,a:r.a,remaining:f.remaining,r:JSON.parse(JSON.stringify(r))});
     id=f.label
   }
   assert(!r.delay,'Contact at '+r.x+', '+r.z+' near '+f.label+' / '+r.warning);
   if(f.cross){
     assert.equal(switches,0);switches++;
     const prev=S.origin;here=f.cross;f.cross=null;({a,S}=await make(here));
     r.x+=prev[0]-S.origin[0];r.z+=S.origin[1]-prev[1];
     assert(Math.abs(ground-S.flightHeight(r.x,r.z))<.01)
   }
   if(f.arrived)break;
 }
 assert(r.service.arrived&&r.landed&&r.y===0&&!r.air&&switches===1&&r.service.to===here);
 assert(worst>10,'Insufficient ground clearance '+worst);
 assert.equal(r.next,from==='coal'?'whales':'ship');
 console.log(from,'to',here,Math.round(total),'m planned,',Math.round(r.distance),'m flown,',Math.round(step/90),'s with 96× cruise, touchdown',Math.round(r.range),'m from dock. Minimum land clearance',Math.round(worst),'m')
}
(async()=>{
 for(let id of ['coal','victoria'])await run(id,process.argv.includes('--verbose'));
 if(process.env.TRAIL_FLIGHT_TRACE)fs.writeFileSync(process.env.TRAIL_FLIGHT_TRACE,JSON.stringify(snapshots))
})().catch(err=>{console.error(err);process.exitCode=1})

