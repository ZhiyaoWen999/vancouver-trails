// Offline camera, map and hull checks, independent of the WebGL smoke test.
// Run from the repository root with node check-experiences.cjs.
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const {hypot,min,max,abs,floor,ceil,sin,cos}=Math;
const source=name=>fs.readFileSync('dist/'+name+'.js','utf8').replace('export const ','const ');
const read=(list,expr)=>new Function(list.map(source).join('\n')+'\nreturn '+expr)();
const places=read(['places'],'places');
const map=read(['steveston-map','village'],'stevestonLayout()');
const {lakeNavigation,strokePose}=read(['canoe'],'{lakeNavigation,strokePose}');
const lakes=read(['alouette'],'alouetteRings');
const {wharf,cafe,tea}=map;
const site=id=>places.find(p=>p.id===id);
const steve=site('steveston'),park=site('golden');
assert.equal(places.length,28);
assert.equal(steve.sz,625);
assert.equal(Object.keys(map.map.shops).length,18);
assert.equal(map.stops.length,19);
assert.equal(map.exhibits.length,12);
// Walking into Nikaido is along local -Z. Protect the relative order of
// the counter run and aisle, irrespective of the building's world rotation.
const {checkout,pens,vitrines,cards,tools,tea:leaf,ceramics}=map.fittings;
const [entranceX,entranceZ]=tea.local(map.door.x,map.door.z);
assert(checkout.x+checkout.w/2<entranceX&&vitrines.x-vitrines.w/2>entranceX);
assert(entranceZ>checkout.z&&entranceZ-checkout.z<2);
assert.equal(checkout.x,pens.x);
assert(checkout.z>pens.z&&pens.z>leaf.z&&leaf.x<entranceX);
assert(vitrines.z>cards.z&&cards.z>tools.z&&tools.z>ceramics.z&&ceramics.x>entranceX);
const sections=new Set([...map.exhibits,map.displayCase].map(s=>s.id));
for(const id of Object.values(map.sectionFor))assert(sections.has(id),id+' has no destination');
for(const [f,[x,z]] of [[pens,map.notebook],[tools,map.stamps]]){
 assert(abs(f.x-x)<f.w/2&&abs(f.z-z)<f.d/2,'Counter activity is outside the case')
}
assert.equal(new Set(map.stops.map(x=>x.id)).size,map.stops.length);
const xy=s=>[s.x,s.z];
function walk(points){
 let prev=null;
 for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],n=max(1,ceil(hypot(X-x,Z-z)/.045));
   for(let j=0;j<=n;j++){
     const p=[x+(X-x)*j/n,z+(Z-z)*j/n];
     const y=map.level(...p);
     assert.ok(map.contains(...p),'Blocked on '+p.join(', '));
     assert.ok(y>steve.water&&y<4.19);
     if(prev!==null)assert.ok(abs(y-prev)<.031,'Abrupt change at '+p.join(', '));
     prev=y
   }
 }
}
for(const s of [...map.stops,...map.exhibits,...map.dogAngles,map.sample,map.door]){
 assert(map.contains(...xy(s)),s.id+' inaccessible');
 assert(map.level(...xy(s))>steve.water);
 if(map.map.shops[s.id]){
   const [x,z,id]=map.map.shops[s.id];
   assert.ok(id>0&&hypot(x-s.x,z-s.z)<13,s.id+' is too far from the mapped shop')
 }
}
for(let f of [wharf,cafe,tea,map.ice,map.seafood,...map.storefronts.map(s=>s.frame)]){
 const [x,z]=f.local(...f.world(1.903,-8.173));
 assert(hypot(x-1.903,z+8.173)<1e-8)
}
walk(steve.points.map(([x,n])=>[x,-n]));
const from=xy(map.stops[0]);
assert(map.atShopFront(...from));
for(const metres of [2,9.9,10.5,17,18.5]){
 const x=map.door.x,z=tea.z-metres;
 assert(map.contains(x,z)&&map.atShopFront(x,z),'Missing Nikaido prompt across Moncton Street at '+metres+' m');
}
assert(!map.atShopFront(...xy(map.stops.find(s=>s.id==='splash'))));
assert(!map.atShopFront(...xy(map.stops.find(s=>s.id==='wharf'))));
walk([from,xy(map.door),tea.world(-.418,-8.87),tea.world(-2.111,-8.87),
  tea.world(-2.111,-10.843),tea.world(-2.111,-8.87),tea.world(.016,-8.87),tea.world(.016,-2.32),tea.world(-.425,-2.32),xy(map.door),from]);
walk([xy(map.door),tea.world(-.4,-8.21),tea.world(2.8,-8.21),xy(map.infusers)]);
for(const s of [...map.exhibits,map.displayCase,...map.dogAngles,map.sample]){
 const [,z]=tea.local(...xy(s));
 assert(map.inside(...xy(s)));
 walk([xy(map.door),tea.world(-.425,max(-8.855,z)),
   [s.x,z<-8.855?tea.world(0,-8.855)[1]:s.z],xy(s)])
}
for(const obj of map.tables)assert(!map.contains(...tea.world(obj.x,obj.z)),'Can walk through a display case');
for(const x of [-3.5,-1.8,1.4,2.8])assert(!map.contains(...tea.world(x,-.75)));
assert(!map.contains(...tea.world(3.38,-5)));
assert(!map.inside(...from));
// Keep the upper walkway, transfer point and both low floats flush. Reaching
// a platform should never require the player to jump a railing or step up.
const {rampX,rampStart}=map,flat=1.55,deck=4.18;
for(let step=-1;step<=41;step++){
  const f=step/40,along=rampStart+(21-rampStart)*f;
  const [x,z]=cafe.world(along,76.4);
  const [a,b]=wharf.local(x,z);
  assert.ok(abs(a-rampX)<1e-7&&abs(b-10.5-(along-rampStart))<1e-7);
  const h=deck+(flat-deck)*max(0,min(1,f));
  for(const offset of [-.965,0,.965]){
    const p=cafe.world(along,76.4+offset);
    assert.ok(map.contains(...p)&&abs(map.level(...p)-h)<1e-7,'Pajo’s access ramp mismatch');
  }
}
const {far:[tipX,tipZ],start,bend}=map.extension;
walk([[18,38],[18,start],[tipX,bend],[tipX,tipZ-.99]].map(q=>wharf.world(...q)));
for(const b of [start,bend,tipZ-1.42]){
 const u=b===start?18:tipX;
 for(const sign of [-1,1]){
   const p=wharf.world(u+sign*1.253,b);
   assert.ok(map.contains(...p)&&abs(map.level(...p)-flat)<1e-7);
   assert(!map.contains(...wharf.world(u+sign*1.68,b)),'Walkable water on the outer float');
 }
}
assert(!map.contains(...wharf.world(tipX,tipZ)));
assert(!map.contains(...wharf.world(26,63)));
assert(!map.contains(...cafe.world(28,72)));
assert(!map.contains(...cafe.world(24.3,61.1)));
walk([[54,-36],[54,-17],[54,13],wharf.world(22,6.94),wharf.world(-138.76,6.94),
  cafe.world(22,76.4),cafe.world(22,67.828),cafe.world(28,67.828),cafe.world(28,61.5)]);
walk([[-56,-132],[-56,-34],[-64,-28],cafe.world(7,76.4),cafe.world(22,76.4)]);
// Reach every street viewpoint on foot from the same intersection.
for(const stop of map.stops){
 const {x,z,id}=stop;
 if(['wharf','pajo'].includes(id))continue;
 if(z<-120){
   const via=id==='village'?165.3:x;
   walk([[54,-132.39],[via,-132.39],[via,z],[x,z]]);
 }else if(id==='sinfully')walk([[54,-132],[275,-132],[275,z],[x,z]]);
 else if(['fish','timothy','lulu','beau','marine','deli'].includes(id))
   walk([[54,-132],[54,-21.8],[54,z],[x,z]]);
 else walk([[54,-132],[54,z],[x,z]])
}
console.log('Steveston — 18 mapped shops, both gangways, the doorway, 12 displays, the glass cases, tea shelf and 3 views of Billy accessible.');

// The greeting follows a physical loop. Sample the same path at a higher
// rate than the screen refresh to catch a discontinuity at a bend or a snap
// back to the rest pose. The distances here are shop-local metres.
const {shopDogWalk}=new Function(source('scene').split('function hash(')[0].split('\n').slice(2).join('\n')
  +'\n'+source('shop-dog')+'\nreturn {shopDogWalk}')();
const rest=shopDogWalk(-1);
assert.equal(map.dogAngles.length,3);
assert.equal(map.dogAngles[0],map.dog);
assert.equal(rest.front+rest.back+rest.distance,0);
let lastDog=rest;
for(let i=0;i<=1200;i++){
 const p=shopDogWalk(i/120),step=p.distance-lastDog.distance;
 assert(Number.isFinite(p.angle)&&Number.isFinite(p.distance));
 assert(step>=-1e-9&&step<.006);
 assert(abs(hypot(lastDog.x-p.x,lastDog.z-p.z)-step)<1e-6);
 assert(abs(p.x)<.5&&p.z> -2.42&&p.z< -1.81);
 assert([p.moving,p.front,p.back,p.listen,p.wag].every(k=>k>=0&&k<=1));
 lastDog=p
}
const hello=shopDogWalk(3.5);
assert(hello.x<-.34&&hello.front===1&&hello.back===1&&hello.listen===1);
assert(hypot(lastDog.x-rest.x,lastDog.z-rest.z)<1e-6&&lastDog.front+lastDog.back===0);
assert(abs(lastDog.angle-rest.angle+2*Math.PI)<1e-6);
console.log('Billy — smooth approach, pause and return to the mat.');

const inflate=grid=>new Int16Array(Uint8Array.from(zlib.inflateSync(Buffer.from(grid,'base64'))).buffer);
const groundData=inflate(park.dem),ring=lakes[0],ringData=inflate(ring.grid);
function sample(u,v,data,n,scale,offset,missing=false,fallback=park.water-2){
 const x=floor(u),z=floor(v);
 let y=0,w=0;
 for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
   const k=data[(z+j)*n+x+i],a=(i?u-x:1-u+x)*(j?v-z:1-v+z);
   if(!missing||k!==-32768){y+=k*a;w+=a}
 }
 return w>.025?offset+y/(w*scale):fallback
}
function readDEM(x,z){return sample(x+park.ux,z+park.uy,groundData,park.sz,park.quant,park.offset,true)}
function readRing(x,z){return sample((x+ring.extent)/ring.step,(z+ring.extent)/ring.step,ringData,ring.count,8,0)}
function lakeFloor(x,z){
 const edge=max(abs(x),abs(z));
 if(edge<=199)return readDEM(x,z);
 if(edge>=200)return readRing(x,z);
 const edgePoint=q=>max(-199,min(199,q));
 return readDEM(edgePoint(x),edgePoint(z))*(200-edge)+readRing(x,z)*(edge-199)
}
const make=()=>lakeNavigation(lakeFloor,park.water);
const nav=make(),b=nav.launch(0);
assert.equal(nav.blocked(b.x,b.z),'');
assert.equal(nav.blocked(157.7,54.4),'shore');
assert.equal(nav.blocked(352,65),'limit');
nav.push(b,1,0);
nav.advance(b,1.289);
assert.equal(b.strokes,1);assert.equal(b.contacts.length,2);
assert.ok(b.contacts[1].catch&&!b.contacts[0].catch);
assert.ok(b.range>.64&&b.speed>.44);
const before=b.a;
nav.advance(b,1.12,1,1);
assert.ok(b.a>before+.187);
nav.advance(b,5,-1,0);
assert.ok(b.speed<0);
nav.pilot(b,true);nav.push(b,0,-1);assert.equal(b.auto,false);
for(const side of [-1,1])for(const stroke of [-1,1])for(let i=0;i<=100;i++){
 const {grip,dir}=strokePose({side,stroke,phase:i/100,swap:0});
 assert.ok(grip.every(Number.isFinite)&&abs(hypot(...dir)-1)<1e-9)
}
// Test the actual meter grids across the seam and the yielding NPC at
// different start phases. Inspect every frame of two complete laps.
for(const clock of [0,39.41,86.3]){
 const n=make(),p=n.launch(clock);n.pilot(p,true);
 let crossed=false,loops=0,closest=Infinity;
 for(let i=0;i<24*360&&loops<2;i++){
   const target=p.target;
   n.advance(p,1/24);
   const q=n.neighbour(p.clock);closest=min(closest,hypot(q.x-p.x,q.z-p.z));
   if(p.target===0&&target>0)loops++;
   crossed||=p.x>210;
   assert(p.auto,'Stopped at '+[clock,i,p.obstacle,p.x,p.z].join(' '));
   assert(!n.blocked(p.x,p.z)&&p.contacts.length<=4);
   assert.ok(p.speed<4.24&&p.range<182)
 }
 assert.ok(crossed&&loops===2&&closest>5.29&&p.strokes>74);
 console.log('Golden Ears — two laps from t='+clock+', '+p.distance.toFixed(1)+' m, closest canoe '+closest.toFixed(2)+' m.')
}
// A held stroke must never push the boat beyond a shoreline or radius.
for(const a of [0,.72,1.38,2.87,-1.89,-.63]){
 const n=make(),p=n.launch(0);p.a=a;
 for(let i=0;i<1800&&!p.obstacle;i++){
   n.advance(p,.1,1,0);
   assert.equal(n.blocked(p.x,p.z),'')
 }
 assert.ok(['shore','limit','traffic'].includes(p.obstacle),'No boundary encountered at '+a)
}
console.log('Controls, contacts, reverse, dynamic obstacles and six boundary approaches passed.');

// Downtown street grades are a display profile. Check them against the
// unmodified 1 m returns, and test the trolley timetable without WebGL.
{
 const d=site('downtown'),dem=inflate(d.dem);
 assert.equal(d.sz,761);assert.equal(d.res,'1 m');
 const {layout,bus,blocks}=new Function('d','at',`
  const {PI,sin,cos,abs,min,max}=Math;
  const clamp=(p,a=0,b=1)=>min(b,max(a,p)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const lerpAt=(xs,t)=>{t=clamp(t,0,xs.length-1);let j=Math.floor(t);return mix(xs[j],xs[min(xs.length-1,j+1)],t-j)};
  ${source('downtown-map')}
  ${source('downtown')}
  ${source('downtown-life')}
  return {layout:downtownLayout(d,at),bus:cityBusPosition,blocks:downtownBlocks}
 `)(d,(x,z)=>sample(x+d.ux,z+d.uy,dem,d.sz,d.quant,d.offset,true,NaN));
 assert.ok(blocks.length>500);
 assert.ok(blocks.some(([id])=>id===362303292));
 assert.ok(blocks.every(([id,y,h,part,pts])=>Number.isFinite(y+h)&&h>0&&pts.length>=6&&!(pts.length%2)));
 const {ground,world,along,dem:survey,allows}=layout;
 const point=s=>ground(...along(s));
 assert.ok(point(0)-point(d.len)>5.9);
 for(let m=0;m<=d.len;m+=.25){
   const [x,z]=along(m);
   assert.ok(allows(x,z));
   const raw=survey(x,z);
   assert.ok(abs(ground(x,z)-raw)<.63,'Profile beyond surveyed street at '+m);
   if(m>0)assert.ok(abs(point(m)-point(m-.25))<.18);
   const [e,s]=world(x,z);
   assert.ok(abs(e)<d.ux&&abs(s)<d.uy)
 }
 assert(!allows(-148,-87));assert(allows(-151,-146));
 for(const direction of [0,1]){
   const seen=new Set();
   let prev=bus(56,direction);
   for(let j=1;j<144*20;j++){
     const t=56+j/20,q=bus(t,direction);
     const delta=(q.z-prev.z)*q.sign;
     assert.ok(delta>=-1e-7&&delta<.78,'Trolley jump '+delta);
     if(q.doors>.01){
       assert.ok(abs(delta)<1e-6);
       seen.add(q.z)
     }
     for(const [z,phase] of [[-176.8,19],[0,20],[165.3,0],[329.8,18]]){
       if((prev.z-z)*(q.z-z)<=0)assert.ok((t+88-phase)%36<15.6,'Signal conflict at '+z)
     }
     prev=q
   }
   assert.ok(seen.size>=2);
 }
 console.log('Downtown — 410 m of street grades, '+blocks.length+' footprints, both trolley directions, stops and signals.')
}
