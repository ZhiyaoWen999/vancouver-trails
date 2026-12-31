// End-to-end input and rendering checks for the eight Pacific stops.
// node check-pacific.cjs index.html [optional-screenshot-directory]
// TRAIL_CHROME=/usr/bin/chromium TRAIL_SOFTWARE=1 for Linux Mesa.
// TRAIL_GRAPHICS=balanced or smooth exercises lower-cost rendering on trips.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const gallery=process.argv[3];
const SW=process.env.TRAIL_SOFTWARE==='1';
const preset=process.env.TRAIL_GRAPHICS;
if(preset)assert(['auto','detail','balanced','smooth'].includes(preset),'Unknown graphics setting');
const input=fs.readFileSync(process.argv[2]||'index.html','utf8');
const marker='requestAnimationFrame(tick);\n\n}';
assert(input.includes(marker));
const qa=`
 // Freeze only wall-clock time. Use the actual event listeners, DOM,
 // simulation and renderer and drive the clock from the browser test.
 const heldArea=viewer.area;
 window.pacific={
  graphics(){return graphics.mode},
  locate(){return viewer.area?.journey?.locate(st)},
  state(n=0,draw=false){
    const ticks=Math.ceil(n*24);
    for(let j=0;j<ticks&&!loading;j++)advanceSimulation(n/ticks);
    let gl=0;
    if(draw&&!loading){viewer.render(st);gl=viewer.gl.getContext().getError()}
    return {place:here().id,onBoard:!!st.ride,ride:st.ride,s:st.s,hr:st.hr,bike:st.bike,
      season:st.season,mode:st.mode,same:heldArea===viewer.area,gl,
      trailStop:st.trailStop,special:!!st.special,canoe:!!st.canoe,
      keys:[...keys],lang:document.documentElement.lang,site,ready:started&&!loading}
  },
  connected(){
    const ids=places.map(d=>d.id);
    return Object.values(tripTransfers).flat().every(leg=>{
      const [to,action]=leg.split('-');return ids.includes(to)&&(tripPlans[to].rides?.includes(action)||
         ['visit','ride','wildlife','canoe','shop','cycle','inbound'].includes(action))
    })&&ids.every(id=>{
      const seen=new Set([id]);
      for(const from of seen)for(const to of tripPlans[from].links)seen.add(to);
      return ids.every(i=>seen.has(i))&&seen.size===ids.length
    })
  }
 };
`;
const source=input.replace(marker,()=>qa+'\n}');
const url='http://localhost/';
if(gallery)fs.mkdirSync(gallery,{recursive:true});
const launch={
 executablePath:process.env.TRAIL_CHROME||undefined,headless:true,
 args:['--no-first-run','--disable-background-timer-throttling','--disable-dev-shm-usage',...(SW?
 ['--use-gl=angle','--use-angle=gl-egl','--ozone-platform=headless','--enable-gpu','--ignore-gpu-blocklist']:[])],
 env:SW?{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'3'}:process.env
};
async function run(){
 const browser=await chromium.launch(launch),errors=[];
 try{
   const p=await browser.newPage({viewport:{width:994,height:568},deviceScaleFactor:1,acceptDownloads:true,hasTouch:true,offline:true});
   p.setDefaultTimeout(SW?360000:180000);
   if(preset)await p.addInitScript(mode=>localStorage.setItem('vancouver-trails.graphics',mode),preset);
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
   p.on('pageerror',e=>errors.push(e.message.slice(0,500)));
   p.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)errors.push('External request '+r.url().slice(0,130))});
   // Serve the single-file build from memory, with all network access off.
   await p.route(url,r=>r.fulfill({contentType:'text/html',body:source}));
   const snap=async file=>{if(gallery)await p.screenshot({path:path.join(gallery,file+'.jpg'),quality:94})};
   const key=k=>p.keyboard.press(k);
   const click=q=>p.locator(q).click();
   const tick=async(n=0,draw=false)=>{
     const s=await p.evaluate(([n,draw])=>window.pacific.state(n,draw),[n,draw]);
     assert.equal(s.gl,0,'GL error at '+s.place);
     assert.deepEqual(errors,[]);
     return s
   };
   const move=async(keys,n,draw=false)=>{
     for(const k of keys)await p.keyboard.down(k);
     const s=await tick(n,draw);
     for(const k of keys)await p.keyboard.up(k);
     return s
   };
   const seek=v=>p.locator('#path').evaluate((b,v)=>{b.value=+b.max*v;b.dispatchEvent(new Event('input',{bubbles:true}))},v);
   const activity=async id=>{
     await key('n');await click('[data-activity="'+id+'"]');
     const s=await tick(.05,true);assert.equal(s.ride?.id,id);
     assert.equal(new URL(p.url()).hash,'#'+s.place+'-'+id);
     assert(await p.isVisible('#tripRead'));assert(await p.isVisible('#tripEnd'));return s.ride
   };
   const arrive=async(id,ride='')=>{
     await p.waitForFunction(([id,ride])=>{
       const s=window.pacific?.state();return s?.ready&&s.place===id&&(s.ride?.id||'')===ride
     },[id,ride]);
     if(preset)assert.equal(await p.evaluate(()=>window.pacific.graphics()),preset);
     assert.deepEqual(errors,[])
   };
   const goto=async (id,ride='')=>{
     await p.goto(url+'#'+id+(ride?'-'+ride:''));await arrive(id,ride)
   };
   const layout=async sel=>{
     const clip=await p.evaluate(sel=>{
       const all=[...document.querySelectorAll(sel)].filter(el=>el.offsetWidth&&el.offsetHeight);
       return all.filter(el=>{
         const r=el.getBoundingClientRect(),p=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
         return r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
            r.width<29||r.height<31||!el.contains(p)||el.scrollWidth>el.clientWidth+2
       }).map(el=>[el.id||el.dataset.hold,el.textContent,el.getBoundingClientRect().toJSON()])
     },sel);
     assert.deepEqual(clip,[],'Hidden, clipped or covered controls '+JSON.stringify(clip))
   };
   const trace=async (name,interact=false)=>{
     const q=await p.evaluate(()=>window.pacific.locate());
     assert(q,'Missing position for '+name);
     assert(Number.isFinite(q.a)&&q.fraction>=0&&q.fraction<=1,'Invalid course or progress '+name);
     assert(q.line.length||!q.length,'Missing track for '+name);
     for(const pt of [q,...q.line])assert(pt.lon<-122&&pt.lon>-124&&pt.lat>48&&pt.lat<51,'Not on map '+name+' '+JSON.stringify([pt.lon,pt.lat]));
     if(interact){
       await key('m');await p.waitForSelector('#travelMap');
       await p.waitForFunction(()=>document.querySelector('#travelMap')?.width>305);
       await p.mouse.move(3,3);await snap(name+'-atlas');
       await click('#where');await snap(name+'-here');
       await key('m');assert(!await p.isVisible('#panel'));
       const after=await p.evaluate(()=>window.pacific.locate());assert.deepEqual(q,after)
     }
     return q
   };
   async function resumeCheck(start,stop){
     const before=await tick();
     assert.equal(before.place,start);
     const r=before.ride;assert(r.air);
     if(r.next===stop)await key('t');
     else{
       await key('m');await p.waitForSelector('#travelMap');
       const index=require('./places.json').findIndex(a=>a[0]===stop);
       await click('[data-go="'+index+'"]')
     }
     await arrive(stop);await key('n');await snap('pause-'+stop);
     await click('[data-resume-flight]');await arrive(start,'flight');
     const after=await tick(0,true);
     assert.equal(before.hr,after.hr);
     for(const k of ['x','y','z','a','bank','speed','pitch','vy','power','distance','t','view']){
       assert.equal(r[k],after.ride[k],'Lost flight field '+k)
     }
     if(r.service){
       assert.equal(r.service.remaining,after.ride.service.remaining);
       assert.equal(r.service.assist,after.ride.service.assist);
       assert.equal(after.ride.service.rate,1);
       for(let i=0;i<3;i++)await key('j')
     }
     console.log(start+' detour to '+stop+' retained aircraft position, speed, attitude and course.')
   }
   async function flightLink(from,to){
     await p.goto(url+'#'+from+'-'+to);await arrive(from,'flight');
     assert((await tick()).ride.service);
     if(from==='coal'){
       await snap('service');
       for(const [width,height] of [[320,568],[568,320],[390,844],[1280,720]]){
         await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f))));
         await tick(0,true);await snap('service-'+width);
         await layout('#tripPilot,#tripRate,#tripDash button,#trips,#tripShot');
       }
     }
     await click('#tripPilot');
     assert((await tick()).ride.service.assist);
     assert(!(await move(['w'],.19)).ride.service.assist);
     await key('g');await click('#tripRate');await key('j');await key('j');
     assert.equal((await tick()).ride.service.rate,96);
     let frame=0;
     for(const t of [12,7,4.47,2.93,1.95,2.73,5.11,5.91,7.41,11,17,19]){
       const s=await tick(t,true);
       assert(!s.ride.delay&&s.ride.service,'Flight interrupted near '+s.ride.closest);
       if(!s.ready)await arrive(to,'flight');
       if(frame===3||frame===8)await trace(from+'-flight'+frame,true);
       if(frame===2&&from==='coal'&&s.ready&&s.place===from)await resumeCheck(from,'stanley');
       await snap(from+'-leg'+frame++);
       if(s.ride.service.arrived)break
     }
     const end=await tick(20,true);
     assert.equal(end.place,to);
     assert(end.ride.service.arrived&&end.ride.landed);
     assert(end.ride.distance>112000&&end.ride.distance<118000);
     assert.equal(end.ride.next,to==='victoria'?'whales':'ship');
     console.log(from+' to '+to+': airborne handoff and water landing passed at '+Math.round(end.ride.distance)+' m.');
     await key('t');assert.equal((await tick()).ride.id,to==='victoria'?'whales':'ship');
     await key('Escape');assert.equal((await tick()).place,to)
   }
   if(process.env.TRAIL_LINKS){
     const open=async (name,ride='')=>{
       await p.goto(url+'#'+name);
       const [id,slug]=name.split('-');
       await p.waitForFunction(([id,slug,ride])=>{
         const s=window.pacific?.state();
         if(!s?.ready||s.place!==id)return false;
         if(ride)return s.ride?.id===ride&&(slug==='cockpit'?s.ride.view===1:slug==='landing'?s.ride.approach:true);
         return slug==='canoe'?s.canoe:s.trailStop===slug
       },[id,slug,ride]);
       const state=await tick(.07,true);
       assert.equal(new URL(p.url()).hash,'#'+name);
       console.log('Link',name,state.s.toFixed(2),state.hr);
       await snap('start-'+name);
       return state
     };
     assert((await open('golden-canoe')).canoe);
     await key('c');assert(!(await tick()).canoe);
     assert.equal(new URL(p.url()).hash,'#golden');
     assert((await open('cove-visit')).special);
     await key('e');assert(!(await tick()).special);
     await key('e');assert((await tick()).special);
     await key('Escape');assert(!(await tick()).special);
     const bay=await open('bay-fireworks');
     assert(bay.hr>22&&bay.s>53&&bay.s<57&&bay.season===1);
     await key('n');await click('[data-cross="science-cycle"]');
     await arrive('science');const cycle=await tick(.3,true);
     assert(cycle.bike&&cycle.hr>=19.5&&cycle.s>100);
     assert.equal(new URL(p.url()).hash,'#science-cycle');
     await snap('night-cycle');
     // Measure both modes against identical simulation time. This remains
     // accurate even when software WebGL takes seconds to present a frame.
     const ridden=await move(['w'],.8,true);
     await key('b');const foot=await tick();
     assert(!foot.bike&&foot.s===ridden.s);
     const walked=await move(['w'],.8);
     const walkingMetres=walked.s-foot.s;
     assert(walkingMetres>0&&Math.abs((ridden.s-cycle.s)/walkingMetres-3.3)<1e-5);
     await key('b');assert((await tick()).bike);
     await key('n');await click('[data-near="0"]');
     assert(!(await tick()).bike);assert.equal(new URL(p.url()).hash,'#science-blue');
     assert((await open('science-cycle')).bike);
     const rose=await open('queen-overlook');assert(rose.s>300&&rose.season===0);
     const nightSails=await open('canada-lights');
     assert(nightSails.hr>21&&nightSails.s<5,'The lamp near metre 21 blocks the sails.');
     await key('n');await click('[data-near="0"]');
     assert.equal((await tick()).hr,14);assert.equal(new URL(p.url()).hash,'#canada-sails');
     const pilot=await open('coal-cockpit','flight');assert(!pilot.ride.air&&pilot.ride.view===1);
     const approach=await open('coal-landing','flight');assert(approach.ride.air&&approach.ride.y>60);
     await key('Escape');await arrive('coal');
     assert.equal(new URL(p.url()).hash,'#coal');
     assert.equal((await open('whistler-summer')).season,1);
     assert.equal((await open('whistler-lights')).season,3);
     assert.deepEqual(errors,[]);
     console.log('PASS. Film links, launch from rest, cockpit and approach, night cycle, seasonal stops, direct links into original scenes.');return
   }
   if(process.env.TRAIL_ROAD){
     await p.goto(url+'#highway-road');await arrive('highway','drive');
     let s=await tick(.12,true);
     assert(s.ride.tour&&!s.ride.assist&&s.ride.s===16);
     await snap('drive');
     for(const [width,height] of [[320,568],[568,320],[390,844],[1280,720]]){
       await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f))));
       await tick(0,true);await snap('drive-'+width);
       await layout('#tripPilot,#tripRate,#tripDash button,#trips,#tripShot')
     }
     await click('#tripPilot');assert((await tick()).ride.assist);
     s=await move(['w','a'],.985,true);assert(!s.ride.assist&&s.ride.speed>3);
     await key('c');await tick(1,true);await snap('driver');
     await key('r');assert.equal((await tick()).ride.s,16);
     await click('#tripRate');await key('j');await key('j');
     assert.equal((await tick()).ride.rate,20);
     s=await tick(11.87,true);assert(s.ride.s>2400&&s.ride.s<4850);
     await snap('through');const position=await trace('road',true);
     assert(Math.abs(position.length-120876)<3&&Math.abs(position.fraction-s.ride.s/position.length)<.001);
     await key('r');await key('Space');
     s=await tick(.1,true);assert(s.ride.out&&s.ride.next==='stanley');
     await key('t');await arrive('stanley');
     await key('n');await click('[data-road="resume"]');await arrive('highway','drive');
     s=await tick(0,true);assert.equal(s.ride.s,2756);assert(s.ride.tour);
     console.log('Stanley Park visit and road re-entry passed.');
     await key('n');await click('[data-road="camper"]');
     await arrive('highway','rv');s=await tick(0,true);assert(s.ride.tour&&s.ride.s===16);
     for(const id of ['stanley','cypress','light','highway']){
       await key('Space');s=await tick(.5,id==='highway');assert.equal(s.ride.next,id)
     }
     await key('t');await arrive('highway');await tick(0,true);await snap('lions');
     await key('n');await click('[data-road="resume"]');await arrive('highway','rv');
     assert.equal((await tick()).ride.s,31796);
     await key('j');await key('j');await key('j');
     s=await tick(286,true);
     assert.equal(s.ride.next,'whistler');assert.equal(s.ride.s,s.ride.finish);assert.equal(s.ride.speed,0);
     await snap('arrival');await key('t');await arrive('whistler');
     await key('e');assert.equal((await tick(0,true)).ride.id,'gondola');
     await key('Escape');await arrive('whistler');
     console.log('Camper, Lions Bay, full road to Whistler and gondola transfer passed.');
     await p.goto(url+'#highway-camper');await arrive('highway','rv');
     assert((await tick(0,true)).ride.tour);await key('Escape');await arrive('highway');
     await key('e');assert(!(await tick(.2,true)).ride.tour);
     await snap('local');
     console.log('Camper deep link and original short drive passed.');return
   }
   if(process.env.TRAIL_ISLAND){
     await flightLink('coal','victoria');await flightLink('victoria','coal');return
   }
   if(process.env.TRAIL_SHIP){
     await p.goto(url+'#canada-lounge');await arrive('canada','ship');
     assert((await tick()).ride.lounge);
     for(const [width,height] of [[320,568],[568,320],[390,844],[1280,720]]){
       await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f))));
       await tick(.15,true);await snap('lounge-'+width);
       await layout('#tripDash button,#trips,#tripShot');
       await click('#language');await layout('#tripDash button,#trips,#tripShot');await click('#language')
     }
     for(let i=0;i<4;i++){
       await key('c');const current=await tick(.25,true);assert.equal(current.ride.view,(i+1)%4);
       await snap('room-'+current.ride.view)
     }
     const fore=await move(['w','a'],12,true);
     assert(fore.ride.cabinX>71&&fore.ride.cabinZ< -3);
     await key('r');assert((await tick(.1,true)).ride.lounge);
     await p.locator('#tripButtons [data-hold="Space"]').tap();
     assert(!(await tick(.1,true)).ride.lounge);
     assert.equal(new URL(p.url()).hash,'#canada-ship');
     await key('c');await move(['w'],.67,true);await snap('deck-pool');
     await key('Space');assert((await tick(.03,true)).ride.lounge);
     await key('Escape');await arrive('canada');
     await key('n');await click('[data-lounge]');assert((await tick(.16,true)).ride.lounge);
     assert.deepEqual(errors,[]);
     console.log('PASS. Lounge deep link, four views, movement limits, touch, both languages and deck access.');
     // Steveston delegates E to the stationery shop, even from the street.
     await key('Escape');await goto('steveston');
     await key('e');await p.waitForFunction(()=>location.hash==='#nikaido');
     await tick(.23,true);await snap('nikaido-entrance');
     await key('e');await p.waitForFunction(()=>location.hash==='#steveston');
     await tick(.02,true);assert.deepEqual(errors,[]);
     console.log('PASS. Steveston keeps its dedicated E shortcut in both directions.');return
   }
   await goto('coal');
   assert.equal((await tick()).lang,'en');assert(await p.evaluate(()=>pacific.connected()));
   assert.equal(await p.locator('#trips').isVisible(),true);
   await click('#travel');await p.waitForFunction(()=>document.querySelectorAll('[data-pin]').length===28);
   await p.evaluate(()=>Promise.all([...document.querySelectorAll('.choice img')].map(img=>img.decode())));
   await snap('atlas');await click('#close');
   await key('n');await snap('desktop-guide');await layout('[data-activity]');await key('n');assert(!await p.isVisible('#panel'));
   await seek(.999);let s=await move(['w'],1,true);
   assert.equal(s.place,'canada');assert(s.same&&s.s>0&&s.s<1.2);
   s=await move(['s'],1);assert(s.same&&s.place==='coal'&&s.s>360);
   await click('#reset');await key('e');
   assert.equal((await tick()).ride.id,'flight');
   await move(['w'],7);s=await move(['ArrowUp'],5,true);
   assert(s.ride.air&&s.ride.y>30&&s.ride.speed>=30);
   await snap('lift');
   s=await move(['ArrowUp','d'],8);assert(s.ride.heading>61&&s.ride.bank<-.5);
   s=await move(['d'],10,true);assert(s.ride.air&&s.ride.next==='canada'&&s.ride.over.includes('Canada Place'));
   await snap('turn');await trace('turn',true);await resumeCheck('coal','canada');
   for(let i=1;i<=4;i++){
     await key('c');assert.equal((await tick(0,true)).ride.view,i%4)
   }
   await key('l');assert((await tick()).ride.approach);
   await move(['ArrowDown'],7);await tick(3);await move(['s'],.51);
   s=await tick(6,true);
   assert(s.ride.landed&&!s.ride.air&&s.ride.next==='victoria');
   await snap('landed');
   console.log('Waterfront walk, takeoff, turn, four camera positions and water landing passed.');
   await key('r');
   for(const [width,height] of [[320,568],[390,844],[568,320],[824,390],[1280,720]]){
     await p.setViewportSize({width,height});
     await p.evaluate(()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(f))));
     await tick(.03,true);await snap('hud-'+width);
     const actions='#tripDash button, #trips,#tripShot';
     await layout(actions);
     await click('#language');await layout(actions);
     assert.equal((await tick()).lang,'zh-CN');await click('#language');
     if(width===390){
       const gas=p.locator('[data-hold=KeyW]'),box=await gas.boundingBox();
       await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await p.mouse.down();
       assert((await tick(.5)).ride.power>.22);
       await p.mouse.move(1,1);await p.mouse.up();assert(!(await tick(.08)).keys.length);
       await p.locator('#tripView').tap();assert.equal((await tick()).ride.view,1);
       await p.locator('#trips').tap();await snap('mobile-guide');
       assert(await p.evaluate(()=>document.querySelector('.tripPlan').scrollWidth<=innerWidth));await click('#close')
     }
   }
   await click('#tripEnd');assert(!(await tick()).ride);
   await click('#trips');await snap('trips');await click('[data-link="canada"]');await arrive('canada');
   assert((await tick()).same);await key('e');s=await move(['w'],4,true);
   assert(s.ride.s>70&&s.ride.id==='ship');
   const deckMetres=s.ride.s;
   await key('c');await tick(.12,true);await snap('cruise-pool');
   await p.locator('#tripButtons [data-hold="Space"]').tap();
   s=await tick(.01,true);
   assert(s.ride.lounge&&s.ride.view===0);
   assert.equal(new URL(p.url()).hash,'#canada-lounge');
   assert.equal(await p.locator('#tripButtons [data-hold="Space"] span').textContent(),'Deck');
   const room=await move(['w','a'],1.14,true);await snap('cruise-lounge');
   assert(room.ride.cabinX>s.ride.cabinX+2&&room.ride.cabinZ<s.ride.cabinZ);
   assert.equal(room.ride.s,deckMetres);
   await key('c');await tick(.28,true);await snap('cruise-sails');
   await key('c');s=await tick(.35,true);assert.equal(s.ride.view,2);
   await key('Space');s=await tick(.12,true);
   assert(!s.ride.lounge&&s.ride.view===1&&s.ride.s===deckMetres);
   assert.equal(new URL(p.url()).hash,'#canada-ship');
   await key('n');await click('[data-lounge]');assert((await tick(.01,true)).ride.lounge);
   await key('Escape');assert(!(await tick()).ride);
   await goto('science','lab');
   await key('Space');s=await move(['d'],.42,true);assert(s.ride.amp>.54&&s.ride.score===1);
   await key('Escape');await key('b');assert((await tick()).bike);
   await activity('taxi');await move(['w'],43);await trace('taxi',true);s=await move(['w'],82,true);assert.equal(s.ride.next,'market');
   await click('#tripNext');await arrive('market');
   await key('n');await snap('return');await click('[data-cross="science-inbound"]');await arrive('science','taxi');
   assert((await tick()).ride.inbound);await key('r');assert((await tick()).ride.inbound);
   s=await move(['w'],125,true);await trace('inbound');assert.equal(s.ride.next,'lab');await snap('inbound');
   await click('#tripNext');assert.equal((await tick()).ride.id,'lab');
   await key('Escape');await key('b');await seek(.999);
   await move(['w'],1);await arrive('stanley');assert((await tick()).bike);
   await key('n');await click('[data-cross="coal-flight"]');await arrive('coal','flight');
   await key('n');await click('[data-cross="downtown-ride"]');await arrive('downtown');
   assert.equal(new URL(p.url()).hash,'#downtown-ride');
   console.log('Touch layout, both languages, boarding, night ride, pendulums and ferry transfer passed.');
   await goto('kits','volley');
   await key('Space');assert.notEqual((await tick(.2)).ride.phase,'serve');
   s=await tick(9,true);assert(s.ride.matches>0);
   await activity('swim');s=await move(['w'],101,true);assert(s.ride.score>=1&&s.ride.strokes>=100);
   await activity('rest');s=await move(['d'],2,true);assert(s.hr>18.5);
   await key('Escape');await seek(.87);await key('e');assert.equal((await tick()).ride.id,'swim');
   await goto('queen','dome');for(let i=0;i<5;i++)await key('Space');
   s=await tick(.7,true);assert.deepEqual(s.ride.found,[0,1,2,3]);
   const [bird]=await Promise.all([p.waitForEvent('download'),key('p')]);
   assert(fs.statSync(await bird.path()).size>50000);
   assert.deepEqual((await tick()).ride.photos,[0]);
   await activity('fountain');await key('Space');s=await move(['w','d'],2,true);
   assert.equal(s.ride.pattern,1);assert(s.ride.angle>1&&s.ride.range<13.2);
   await key('c');await key('Space');assert.equal((await tick(.21,true)).ride.pattern,2);
   await goto('victoria','whales');assert.equal((await tick()).ride.s,0);
   for(let i=0;i<3;i++){
     await key('Space');s=await tick(.05,true);assert(s.ride.near&&s.ride.nearest===i)
   }
   assert.equal(s.ride.found.length,3);await trace('whales',true);
   const [photo]=await Promise.all([p.waitForEvent('download'),key('p')]);
   const img=fs.readFileSync(await photo.path());
   assert(img.length>100000&&img.readUInt16BE(0)===0xffd8);
   assert.deepEqual((await tick()).ride.photos,[2]);
   await activity('flight');s=await move(['w','ArrowUp'],15,true);assert(s.ride.air&&s.ride.y>41);
   console.log('Beach activities, conservatory, wildlife search and photography, Victoria flight passed.');
   await goto('highway','drive');s=await move(['w'],10);assert(s.ride.s>191&&s.ride.speed>20);await trace('drive');
   s=await move(['s'],5,true);assert.equal(s.ride.speed,0);
   await activity('rv');
   for(let j=0;j<3;j++){
     await key('Space');s=await tick(.88,true);assert(s.ride.out&&s.ride.stops.length===j+1);
     await key('Space');assert(!(await tick()).ride.out)
   }
   s=await move(['w'],62);assert.equal(s.ride.next,'porteau');
   await goto('whistler','gondola');await key('Space');await tick(5);
   await trace('lift');const paused=await tick(1);s=await tick(1);assert(Math.abs(paused.ride.s-s.ride.s)<.01);
   s=await move(['w'],71,true);assert.equal(s.ride.next,'crossing');
   await click('#tripNext');assert.equal((await tick()).ride.id,'crossing');
   s=await move(['w'],8,true);assert(s.ride.clearance>270&&s.ride.clearance<495);await trace('crossing',true);
   await key('c');await tick(0,true);await key('c');await tick(0,true);
   s=await move(['w'],51);assert.equal(s.ride.next,'ski');
   for(const id of ['ski','bikepark']){
     await activity(id);s=await move(['w'],5.7);assert(s.ride.points&&s.ride.speed>7);
     await key('Space');s=await move(['w','a'],.22,true);assert(s.ride.jump>.25&&s.ride.lane<0);await trace(id);
     s=await move(['w'],184,true);assert.equal(s.ride.next,'gondola');
     assert(s.ride.gates>=30&&s.ride.speed===0)
   }
   assert.equal(s.season,1);await key('Escape');assert.equal((await tick()).season,3);
   assert.deepEqual(errors,[]);console.log('PASS. Highway, camper van, all three pullouts, both ropeways and both descents. No external requests.')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack?.slice(0,1400));process.exitCode=1});

