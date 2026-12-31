// Drive both vehicles over the entire offline survey without rendering.
// TRAIL_ROAD=1 node check-pacific.cjs index.html tests the DOM and renderer.
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const source=['pacific-materials','roadtrip-grid','roadtrip-grounds','roadtrip-scenery','roadtrip']
 .map(k=>fs.readFileSync('dist/'+k+'.js','utf8').replace('export const roadStops','const roadStops')).join('\n');
function unpack(s){
 const bytes=zlib.inflateSync(Buffer.from(s,'base64'));
 return new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
}
const make=new Function('Batch','unpack',source+`
const {PI,abs,min,max,atan2,cos,sin,exp}=Math,clamp=(x,l=0,h=1)=>max(l,min(x,h));
const mix=(a,b,u)=>a+(b-a)*u;
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
return {northboundCruise,decodeRoadSurvey,roadStops,roadLanes}`)(class{},unpack);
async function test(){
 const {northboundCruise,decodeRoadSurvey,roadStops,roadLanes}=make;
 const map=await decodeRoadSurvey();
 assert.equal(map.length,120876);
 assert(Math.abs(map.at(4472)[1]-61.5)<.3);
 let clearance=Infinity,worst,grade=0;
 for(let m=0;m<=map.length;m+=4){
   const [x,h,z,a,p]=map.pose(m);
   assert([x,h,z,a,p].every(Number.isFinite));
   assert(h>0&&h<890);
   grade=Math.max(grade,Math.abs(Math.tan(p)));
   for(const k of [-3.5,0,2,roadLanes(m).width-1.489]){
     const [X,,Z]=map.at(m,k);
     const q=h+.344-map.baseHeight(X,Z);
     if(q<clearance){clearance=q;worst=m}
   }
 }
 console.log('Centreline',map.length,'m, peak grade',grade.toFixed(3),'minimum clearance',clearance.toFixed(2),'m at',worst);
 assert(grade<.3);assert(clearance>.2);
 const idle={gas:0,right:0,brake:false},st={};
 for(const van of [false,true]){
   const api=northboundCruise(map,van),r={};
   api.begin(r);assert.equal(r.s,16);
   for(let i=1;i<=90;i++)api.step(r,1/90,{...idle,gas:1},st);
   assert(r.s>17&&r.speed>2);
   api.press(r,'KeyJ',st);assert(r.assist&&r.rate===3);
   api.step(r,1/90,{...idle,right:-1},st);assert(!r.assist&&r.rate===1);
   for(let i=1;i<roadStops.length;i++){
     const [s,id]=roadStops[i];
     api.press(r,'Space',st);assert.equal(r.s,s);assert(r.out&&r.next===id);
     assert.equal(r.stops.length,i);
     assert.equal(api.hud(r,(_,en)=>en)[0],roadStops[i][2]);
     api.step(r,1/90,{...idle,gas:1},st);assert(!r.out&&r.s>s)
   }
   api.begin(r);api.press(r,'KeyG',st);assert(r.assist);
   for(let n=0;n<3;n++)api.press(r,'KeyJ',st);
   const seen=new Set();let sec=0;
   while(r.s<r.finish&&sec<600*90){
     const prev=r.s;
     assert(r.rate===20&&r.assist);
     api.step(r,1/90,idle,st);
     if(r.next)seen.add(r.next);
     assert(r.s>=prev&&r.s<prev+6.34);
     assert(r.lane>=1&&r.lane<roadLanes(r.s).edge-1);
     sec++
   }
   assert.equal(r.s,r.finish);assert.equal(r.speed,0);assert.equal(r.next,'whistler');
   assert.deepEqual([...seen],roadStops.slice(1).map(([s,id])=>id));
   console.log(van?'Camper':'Car',Math.round(sec/90),'s at 20×, stops',seen.size,'arrival',r.next)
 }
}
test().catch(e=>{console.error(e);process.exitCode=1});

