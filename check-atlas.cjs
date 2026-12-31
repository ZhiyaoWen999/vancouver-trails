// Run after baking data, without a network connection or graphics driver.
// Check the actual game projection and travel tables rather than a second
// conversion of the survey coordinates or a hand-maintained copy of the map.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = name => fs.readFileSync('dist/' + name + '.js', 'utf8');
const places = JSON.parse(source('places').replace(/^export const places\s*=\s*/, '').replace(/;\s*$/, ''));
const material = source('pacific-materials');
const make = new Function(`
 const {PI,abs,min,max,sin,cos,atan2} = Math;
 const clamp=(v,l=0,h=1)=>min(h,max(l,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 ${material.slice(material.indexOf('function bcWalkLine('))}
 ${source('pacific-crossing')}
 ${source('pacific')}
 ${source('trip-guide')}
 return {pacificStops,tripPlans,tripNames,tripTransfers,tripAddress,bcGeo,bcAtlasTrack,bcAtlasFlight,bcWalkLine,bcFlightEnds,bcStartService};
`);
const {pacificStops,tripPlans,tripNames,tripTransfers,tripAddress,bcGeo,bcAtlasTrack,
       bcAtlasFlight,bcWalkLine,bcFlightEnds,bcStartService} = make();
const ids = places.map(d=>d.id);
const stops = new Set(ids);
assert.equal(stops.size, places.length);
assert.deepEqual(ids.slice(20), pacificStops);
for (const object of [tripPlans,tripTransfers]) {
  assert.deepEqual(Object.keys(object).sort(), [...ids].sort());
}
const actions = new Set();
const addresses = new Set();
const extras = {cycle:['science'], inbound:['science'], ride:['downtown'],
  wildlife:['wedge','golden','porteau'], shop:['steveston'], canoe:['golden']};
for (const id of ids) {
  const plan = tripPlans[id];
  for (const target of plan.links) assert(stops.has(target), id+' → '+target);
  for (const view of plan.at||[]) {
    const [slug,en,zh,fraction,hour,mode] = view;
    const address = id+'-'+slug;
    assert(/^[a-z]+$/.test(slug) && !addresses.has(address) && en && zh);
    assert(fraction>=0 && fraction<=1 && hour>=0 && hour<24);
    assert(!mode || ['bike','summer'].includes(mode));
    assert.deepEqual(tripAddress(address),{key:id,view});
    addresses.add(address);
  }
  for (const ride of plan.rides||[]) {
    assert.deepEqual(tripAddress(id+'-'+ride),{key:id,ride});
    assert(tripNames[ride]?.every(Boolean), 'Missing name for '+ride);
    actions.add(ride);
  }
  for (const transfer of tripTransfers[id]) {
    const [target,mode]=transfer.split('-');
    assert(stops.has(target) && (mode==='visit'||tripPlans[target].rides?.includes(mode)||
      extras[mode]?.includes(target)), 'Invalid transfer '+id+' → '+transfer);
  }
  // A return must be possible using Trips, even without changing travel mode.
  const reachable=new Set([id]);
  for (const at of reachable) for (const next of tripPlans[at].links) reachable.add(next);
  assert.deepEqual(reachable, stops, 'Isolated destination from '+id);
}
assert.deepEqual(actions, new Set(Object.keys(tripNames)));

const departures={
  'coal-flight':['flight'], 'coal-victoria':['flight','IslandFlight'], 'victoria-coal':['flight','IslandFlight'],
  'coal-landing':['flight','KeyL'], 'victoria-cockpit':['flight','KeyC'], 'canada-lounge':['ship','Space'],
  'coal-lounge':['ship','Space'], 'science-inbound':['taxi','ReturnFerry'],
  'highway-road':['drive','RoadTrip'], 'highway-camper':['rv','RoadTrip']
};
for(const [id,[ride,action]] of Object.entries(departures)){
  const result=tripAddress(id),[key]=id.split('-');
  assert(result && result.key===key && result.ride===ride && result.action===action && tripPlans[key].rides.includes(ride));
}
for(const bad of ['unknown','__proto__-landing','downtown-visit','coal-visit','coal-flight-bad',
                   'canada-victoria','whistler-cockpit','highway-lights','science-landing','bay-canoe','queen-coal']){
  assert.equal(tripAddress(bad),undefined,'Invalid activity accepted '+bad)
}
assert(tripAddress('golden-canoe').canoe && tripAddress('cove-visit').walk);
console.log('PASS',addresses.size,'named viewpoints, individual rides, special arrivals, invalid links.');
const same=(actual,expected,context)=>{
  for (const axis of ['lon','lat']) {
    assert(Math.abs(actual[axis]-expected[axis])<1e-6,context+' '+axis+' '+actual[axis]+' vs '+expected[axis]);
  }
};
for (const p of places.filter(p=>pacificStops.includes(p.id))) {
  same(bcGeo(p.E,p.N), p, p.id);
}

// Routes store east/south as either [x,z] or [x,y,z]. A gondola's height
// must not affect its chart position. Check lateral offset on a return trip.
const origin=bcFlightEnds.coal;
const line=bcWalkLine([[0,0],[0,-600],[0,-1000],[1000,-1000]]);
const a=bcAtlasTrack(origin,line.at,line.length,400,3);
same(a,bcGeo(origin[0]+3,origin[1]+400),'Starboard');
assert(Math.abs(a.fraction-.2)<1e-9);
assert(Math.abs(a.a)<.01,'Northbound');
const reverse=(s,k)=>line.at(line.length-s,-k);
const b=bcAtlasTrack(origin,reverse,line.length,1600,-3);
same(a,b,'Return path');
assert(Math.abs(Math.abs(b.a)-Math.PI)<.01,'Southbound');
const lift=bcAtlasTrack(origin,(s,k)=>[s,s*2.1,k],800,800);
same(lift,bcGeo(origin[0]+800,origin[1]),'Cable terminus');
assert(Math.abs(lift.a-Math.PI/2)<.01);
same(lift.line.at(-1),lift,'Cable map line');
assert.equal(lift.fraction,1);

// Swapping airports changes the scene origin but never the geographic
// position, turn direction, progress or waypoint sequence.
for (const from of ['coal','victoria']) {
  const r={x:0,z:0,a:1.42};
  const start=bcFlightEnds[from];
  const local=bcAtlasFlight({origin:start},r);
  assert.equal(local.line.length,0);
  bcStartService(r,from);
  const end=bcFlightEnds[r.service.to];
  r.x=478620-start[0];r.z=start[1]-5411400;
  const initial=bcAtlasFlight({origin:start},r);
  r.x+=start[0]-end[0];r.z+=end[1]-start[1];
  const handed=bcAtlasFlight({origin:end},r);
  assert.deepEqual(handed,initial);
  same(initial.line[0],local,'Departure');
  assert(initial.line.length>10 && initial.line.every(p=>p.lat>48 && p.lat<50 && p.lon>-124 && p.lon<-122));
}
console.log('PASS',stops.size,'connected places,',actions.size,'activities,',pacificStops.length,
  'survey origins, two-way tracks and both island handoffs.');
