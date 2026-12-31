const fs=require('fs'), {chromium}=require('playwright');
(async()=>{
const software=process.env.TRAIL_SOFTWARE==='1';
const loadTimeout=software?360000:180000;
const smoke=process.env.TRAIL_SMOKE==='1';
const args=['--no-first-run','--disable-background-timer-throttling','--disable-dev-shm-usage'];
if(software)args.push('--use-gl=angle','--use-angle=gl-egl','--ozone-platform=headless','--enable-gpu','--ignore-gpu-blocklist');
const b=await chromium.launch({
  executablePath:process.env.TRAIL_CHROME||undefined,headless:true,args,
  env:software?{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'2'}:process.env
});
try{
const pg=await b.newPage({viewport:{width:1320,height:776},deviceScaleFactor:1});
const errors=[],offline='http://localhost/';
pg.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text().slice(0,590));console.error(errors.at(-1))}});
pg.on('pageerror',err=>{errors.push(err.message.slice(0,590));console.error(errors.at(-1))});
pg.on("request",r=>{if(/^https?:/.test(r.url())&&r.url()!==offline)errors.push("External request: "+r.url().slice(0,80))});
pg.on('requestfailed',rq=>errors.push(rq.url().slice(0,100)));
let html=fs.readFileSync(process.argv[2]||'index.html','utf8');
// Only the smoke test advances frames on demand. This keeps the full scene
// and UI active on software renderers without continuously drawing idle frames.
if(smoke){
 const marker='requestAnimationFrame(tick);\n\n}';
 if(!html.includes(marker))throw Error('Cannot find the animation loop');
 const resize=/viewer\.resize\(w,h,px(?:,graphics\.level)?\)/;
 if(!resize.test(html))throw Error('Cannot find live canvas sizing for smoke test');
 html=html.replace(resize,'viewer.resize(512,288,1,graphics.level)').replace(marker,`
  window.simulateForTest=seconds=>{
    const samples=Math.ceil(seconds*30);
    for(let k=0;k<samples;k++)advanceSimulation(seconds/samples);
    const h=(viewer.area?.scene||viewer.bank.b.world).getObjectByName('Trail hiker');
    return {hiker:!!h?.visible,kind:st.watch?.kind,shot:st.watch?.state,inside:villageUI.indoor(),drawer:!!viewer.area?.shop?.drawer.open,free:st.free,
      dog:!!st.dogView,angle:st.dogAngle,pet:viewer.area?.shop?.dog.root.position.x,
      chase:!!st.canoe?.chase,auto:!!st.canoe?.auto,distance:st.canoe?.distance,strokes:st.canoe?.strokes}
  };
  window.checkMarket=()=>{
    const walker={free:[-58,4.13,-36.34],face:Math.PI,yaw:0};
    const positions=[];
    for(const v of [5,10,-10]){
      viewer.area.move(walker,v,0);
      positions.push(walker.free.slice());
    }
    return positions;
  };
  window.checkPorteau=()=>{
    const area=viewer.area;
    const walker={free:[-2,area.at(-2,-10),-10],face:-Math.PI/2,yaw:0};
    const positions=[];
    for(const [along,across] of [[30,0],[55,0],[0,8],[0,-16],[-66,0]]){
      area.move(walker,along,across);
      positions.push(walker.free.slice());
    }
    return positions;
  };
  window.streetClearance=()=>{
    const {layout}=viewer.area;
    const issues=[];
    for(const [id,,,,,x,z] of cityStops){
      if(!layout.allows(x,z)||!Number.isFinite(layout.ground(x,z)))issues.push(id);
    }
    for(let s=0;s<=length;s+=.25){
      for(const off of [-.65,0,.65]){
        if(!layout.allows(...layout.along(s,off)))issues.push([s,off]);
      }
    }
    return issues
  };
  window.renderTestFrame=()=>{
   timeStep(0);weather();viewer.render(st);observer.tick();
   const gl=viewer.gl.getContext();gl.finish();
   return [site,st.s,st.hr,Boolean(st.special),gl.getError(),gl.isContextLost()];
  };
 }`);
}
// Supply the standalone document in memory. No server or network is needed.
await pg.route(offline,r=>r.fulfill({contentType:'text/html',body:html}));
pg.setDefaultTimeout(loadTimeout);
await pg.addInitScript(()=>{
  // Simulate a returning visitor who used Chinese on a previous build.
  localStorage.setItem('vancouver-trails.language','zh');
  window.transitions=[];
  new MutationObserver(records=>{
    for(const r of records)if(r.target.id==='loading'&&!r.target.hidden)
      window.transitions.push(r.target.textContent.trim());
  }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
});await pg.goto(offline,{timeout:loadTimeout});await pg.waitForSelector('#loading',{state:'hidden',timeout:loadTimeout});
const p=pg;p.setDefaultTimeout(software?loadTimeout:30000); const wait=ms=>p.waitForTimeout(ms);
const shot=async id=>{const saving=p.waitForEvent('download');await p.click('#shot');await(await saving).saveAs(id+'.jpg')};
async function jump(i){await p.click('#travel');await p.click('[data-go="'+i+'"]');await p.waitForSelector('#loading',{state:'hidden'});await wait(130);console.log(i,await p.textContent('#sceneTitle'),await p.textContent('#high'),await p.textContent('#idx'))}
async function go(s){await p.locator('#path').evaluate((el,s)=>{el.value=+el.max*s;el.dispatchEvent(new Event('input',{bubbles:true}))},s);await wait(90)}

const assert=require('node:assert/strict');
// Stanley Park's original survey stores surface samples separately. The
// other fourteen DSM layers include the six new low-elevation waterfront,
// garden and harbour surveys. Check the locations, not just the count.
const surfaceSites=new Set(['stanley','lynn','cove','light','bay','market','whiterock','golden','downtown',
 'coal','canada','science','kits','queen','victoria']);
const walks=JSON.parse(fs.readFileSync(__dirname+'/places.json','utf8'));
// Compare to the source polylines. Stanley Park uses a straight 160 m baseline.
const metres=walks.map(([id,,,,,,points])=>id==='stanley'?160:
 Number(points.slice(1).reduce((d,[x,z],k)=>d+Math.hypot(x-points[k][0],z-points[k][1]),0).toFixed(3)));
assert.equal(metres.length,28);
const total=metres.reduce((sum,m)=>sum+m,0);
async function checkSurface(i){
 const visible=await p.isVisible('#tops');
 assert.equal(visible,surfaceSites.has(walks[i][0]),walks[i][0]+' surface toggle');
 return visible;
}
const uiShots=process.env.TRAIL_UI_QA==='yes',snap=async n=>{if(uiShots)await p.screenshot({path:n+'.jpg',quality:90})};
const modal=async id=>{await p.click('#'+id);await p.waitForSelector('dialog[open]')};
const mode=async m=>{await p.click('[data-mode="'+m+'"]');await wait(140)};
const clickSetting=(n,v)=>p.click('[data-name="'+n+'"][data-set="'+v+'"]');
await wait(400);
await snap('landing');
await modal('travel');assert.equal(await p.locator('.choice img').count(),28);await wait(280);
 const checkMap=async()=>{
    // A ResizeObserver runs after layout and can lag a viewport rotation.
    await p.waitForFunction(()=>{
      const map=document.querySelector('#mapCard'),cv=document.querySelector('#travelMap');
      return !!map&&!!cv&&cv.width===Math.round(map.clientWidth*Math.min(2,devicePixelRatio))&&cv.height===Math.round(map.clientHeight*Math.min(2,devicePixelRatio));
    });
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
    assert.equal(await p.locator('[data-pin]:visible').count(),28);
    const centers=await p.locator('[data-pin]').evaluateAll(a=>a.map(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-pin]')===b}));
    assert.ok(centers.every(Boolean),'Inaccessible pin '+JSON.stringify(centers))
 };
 await checkMap();await snap('menu2');
 if(smoke){
  const click=sel=>p.evaluate(s=>document.querySelector(s).click(),sel);
  const frame=async i=>{
    const state=await p.evaluate(()=>window.renderTestFrame());
    assert.equal(state[0],i);assert.deepEqual(state.slice(4),[0,false]);
    return state;
  };
  assert.equal(await p.getAttribute('html','lang'),'en');
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('.choice img')].map(el=>el.decode())));
  for(const [width,height] of [[390,844],[824,390],[1320,776]]){
    await p.setViewportSize({width,height});await wait(280);await checkMap();
    await click('#atlasLanguage');await wait(120);await checkMap();await click('#atlasLanguage');
  }
  const step=seconds=>p.evaluate(n=>window.simulateForTest(n),seconds);
  const press=key=>p.keyboard.press(key);
  let layers=0,distance=0,sightings=0;
  for(let i=0;i<metres.length;i++){
   if(i===0)await click('#close');
   else{
    await click('#travel');await click('[data-pin="'+i+'"]');
    await p.waitForFunction(()=>document.querySelector('#loading').hidden);
    assert.deepEqual(errors,[]);
   }
   assert.equal(await p.textContent('#idx'),String(i+1).padStart(2,'0')+' / 28');
   // Each location must expose the same settings and keep the current
   // camera when the sample count and reflection buffer change.
   await click('#perf');
   assert.equal(await p.locator('#panel[open] [data-graphics]').count(),4);
   const selected=()=>p.getAttribute('[data-graphics][aria-pressed=true]','data-graphics');
   assert.equal(await selected(),'auto');
   if(walks[i][0]==='cove'){
     const before=await frame(i);
     for(const setting of ['balanced','smooth','detail','auto']){
       await click('[data-graphics="'+setting+'"]');
       assert.equal(await selected(),setting);
       assert.deepEqual(await frame(i),before)
     }
   }
   await click('#close');
   const meters=Number(await p.getAttribute('#path','max'));
   assert.equal(meters,metres[i],walks[i][0]+' walking distance');
   distance+=meters;
   assert.equal(await p.isVisible('#canoe'),i===18);
   assert.equal(await p.isVisible('#shopMap'),i===16);
   if(i===16){
    const hash=()=>new URL(p.url()).hash;
    assert.equal(hash(),'#steveston');
    assert(await p.isVisible('#enterShop'));
    await press('e');assert((await step(0)).inside);assert.equal(hash(),'#nikaido');
    await press('e');assert(!(await step(0)).inside);assert.equal(hash(),'#steveston');
    await click('#reset');
    await click('#free');await p.keyboard.down('w');assert((await step(5.9)).inside);await p.keyboard.up('w');
    assert.equal(hash(),'#nikaido');
    await p.keyboard.down('s');assert(!(await step(5.9)).inside);await p.keyboard.up('s');
    assert.equal(hash(),'#steveston');
    await click('#reset');await frame(i);
    await press('g');assert.equal(await p.locator('[data-store]').count(),19);
    await click('[data-store="pajo"]');assert.match(await p.textContent('#sceneTitle'),/Pajo/);
    // E works if only Shops is visible, including at a remote directory stop.
    assert(!await p.isVisible('#enterShop'));
    await press('e');assert((await step(0)).inside);assert.equal(hash(),'#nikaido');
    await press('Escape');assert.equal(hash(),'#steveston');
    await click('#shopMap');await click('#insideNikaido');assert((await step(.3)).inside);
    assert(!await p.isVisible('#thirdView'));
    await press('l');
    assert.equal(await p.locator('[data-section]').count(),8);
    await click('[data-section="till"]');
    assert.match(await p.textContent('#part'),/Checkout/);
    await click('#shopPlan');await click('[data-aisle="glass"]');
    assert.match(await p.textContent('#part'),/Glass/);
    await press('l');await click('[data-aisle="pots"]');
    await press('n');assert.equal(await p.textContent('#part'),'Infuser pots');
    await click('#writeInk');assert.equal(await p.textContent('#part'),'Teapots & cups');
    await press('l');await click('[data-aisle="inside"]');
    await press('q');assert.equal(await p.textContent('#part'),'Fountain pens');
    await click('#language');assert.equal(await p.textContent('#part'),'钢笔与墨水');
    await click('#language');await click('#writeInk');
    await click('#inspectPen');
    const sample=p.locator('#penSample');
    assert.equal(await p.isVisible('#saveInk'),false);
    await p.waitForFunction(()=>document.querySelector('#penSample')?.width>300);
    const shape=()=>sample.evaluate(c=>c.toDataURL());
    const whole=await shape();
    await click('#penDetail');
    const drawn=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    await drawn();const nib=await shape();assert.notEqual(whole,nib);
    await sample.focus();await press('ArrowLeft');await drawn();assert.notEqual(nib,await shape());
    await click('#inspectPen');
    const paper=p.locator('#tryPage canvas'),start=await paper.evaluate(c=>c.toDataURL());
    assert.deepEqual(await paper.evaluate(c=>[c.width,c.height]),[1656,1176]);
    assert(await p.isVisible('#saveInk'));
    const rect=await paper.boundingBox();
    await click('[data-ink="1"]');
    await p.mouse.move(rect.x+rect.width*.12,rect.y+rect.height*.79);
    await p.mouse.down();await p.mouse.move(rect.x+rect.width*.31,rect.y+rect.height*.88,{steps:8});await p.mouse.up();
    const marked=await paper.evaluate(c=>c.toDataURL());
    assert.ok(marked!==start);
    const [inkFile]=await Promise.all([p.waitForEvent('download'),click('#saveInk')]);
    assert.equal(inkFile.suggestedFilename(),'Steveston-Ink.png');
    assert.ok(fs.readFileSync(await inkFile.path()).toString('base64')===marked.split(',')[1]);
    await click('#doneInk');await frame(i);await click('#writeInk');
    assert.equal(await p.getAttribute('[data-ink="1"]','aria-pressed'),'true');
    assert.ok((await paper.evaluate(c=>c.toDataURL()))===marked);
    await click('#eraseInk');assert.ok((await paper.evaluate(c=>c.toDataURL()))===start);
    await click('#doneInk');await press('t');assert((await step(.5)).drawer);
    await frame(i);await click('#writeInk');assert.equal((await step(.5)).drawer,false);
    await press('j');
    assert.equal(await p.inputValue('#inkTool'),'1');
    assert.equal(await p.locator('#inkTool option').count(),5);
    const stampRect=await paper.boundingBox();
    for(let j=0;j<4;j++){
      const oldPage=await paper.evaluate(c=>c.toDataURL());
      await p.selectOption('#inkTool',String(j));
      await p.mouse.click(stampRect.x+stampRect.width*(.21+j*.185),stampRect.y+stampRect.height*.392);
      assert.notEqual(await paper.evaluate(c=>c.toDataURL()),oldPage);
    }
    await click('#doneInk');await press('h');await frame(i);
    const seated=await step(0);
    assert(seated.dog&&seated.angle===0&&seated.pet>.1);
    await press('n');assert.equal((await step(.5)).angle,1);await frame(i);
    await click('#writeInk');assert.equal((await step(.5)).angle,2);await frame(i);
    // Capture at camera resolution, not at the smoke test's tiny viewport.
    // Restoring the old drawing buffer must leave the scene interactive.
    const bufferSize=()=>p.locator('#game').evaluate(g=>[g.width,g.height]);
    const baseSize=await bufferSize();
    const [photo]=await Promise.all([p.waitForEvent('download'),click('#shot')]);
    assert.equal(photo.suggestedFilename(),'Billy-Nikaido-portrait.png');
    const png=fs.readFileSync(await photo.path());
    assert.equal(png.toString('ascii',1,4),'PNG');
    const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
    assert(w>=2048&&Math.abs(w/h-baseSize[0]/baseSize[1])<.004);
    assert.deepEqual(await bufferSize(),baseSize);await frame(i);
    await click('#meetDog');await step(3.52);await frame(i);
    const greeted=await step(0);
    assert(greeted.dog&&greeted.angle===0&&greeted.pet<-.3);
    await step(6.1);await frame(i);
    assert(Math.abs((await step(0)).pet-seated.pet)<.0001);
    await press('q');assert.equal((await step(.1)).dog,false);
    await press('Escape');assert(!(await step(.2)).inside);await click('#free');await click('#reset')
   }
   await go(.53);
   const start=await frame(i);
   assert.ok(Math.abs(start[1]-meters*.53)<.1);
   await press('x');
   await p.waitForFunction(()=>document.querySelector('#thirdView').getAttribute('aria-pressed')==='true',null,{timeout:30000});
   await frame(i);
   assert((await step(0)).hiker,'No hiker at '+i);
   await press('x');assert.equal(await p.getAttribute('#thirdView','aria-pressed'),'false');
   const wildlife={11:['raccoon','heron'],14:['marmot','pika'],18:['doe','jay']}[i];
   assert.equal(await p.isVisible('#wildlife'),!!wildlife);
   if(wildlife){
     const placeHash=new URL(p.url()).hash;
     for(const [slot,kind] of wildlife.entries()){
       await press(slot?'q':'g');
       assert.equal(new URL(p.url()).hash,placeHash+'-wildlife');
       assert.equal((await step(0)).kind,kind);
       await press('z');await frame(i);
       await step(2.24);await frame(i);
       assert.equal((await step(0)).shot,'action',kind);
       assert(await p.locator('#snapAnimal.armed').count(),kind);
       await press('p');sightings++;
     }
     await press('j');
     assert.equal(await p.locator('.sighting img').count(),sightings);
     assert.equal(await p.locator('.sighting .earned').count(),sightings);
     if(i===18){
       const [card]=await Promise.all([p.waitForEvent('download'),click('#saveCard')]);
       assert.equal(card.suggestedFilename(),'Vancouver-Trails-Wildlife.jpg');
       const bytes=fs.readFileSync(await card.path());
       assert(bytes.length>70000&&bytes.readUInt16BE(0)===0xffd8);
     }
     await press('Escape');
     // Native dialog dismissal can finish after keyboard.press resolves.
     // The next Escape belongs to the wildlife camera, not the journal.
     await p.waitForFunction(()=>!document.querySelector('#panel').open,null,{timeout:30000});
     if(i===18){
       await press('e');await step(.48);await frame(i);
       assert.equal((await step(0)).shot,'alert');
       await p.keyboard.down('w');await step(4.1);await p.keyboard.up('w');await frame(i);
       assert.equal((await step(0)).shot,'flee');
       await press('b');await click('#watchWalker');await step(.16);await frame(i);
       assert((await step(0)).hiker);await press('x')
     }
     await press('Escape');
     await p.waitForFunction(hash=>!window.simulateForTest(0).kind&&location.hash===hash,placeHash,{timeout:30000});
     assert.equal(new URL(p.url()).hash,placeHash);
     assert.deepEqual(await frame(i),start);
   }
   if(i===7){
    const [slope,door,back]=await p.evaluate(()=>window.checkMarket());
    assert(slope[1]>3.85&&slope[1]<4.1&&Math.abs(slope[2]+31.34)<.01);
    assert(door[2]>-26.16&&door[2]<-25.78);
    assert(back[2]<-35.78&&Math.abs(back[1]-4.13)<.005);
    // On a short landscape viewport the Mobi label used to overflow
    // into the neighbouring ferry action. Check visible content, not
    // just the button rectangles.
    for(const [width,height] of [[320,568],[390,844],[568,320],[912,513],[1024,768],[1320,776]]){
      await p.setViewportSize({width,height});
      for(const lang of ['en','zh-CN']){
        assert.equal(await p.getAttribute('html','lang'),lang);
        assert.match(await p.getAttribute('#bike','aria-label'),/Mobi/);
        const clipped=await p.evaluate(()=>{
          const outside=b=>{const r=b.getBoundingClientRect();
            if(r.left<0||r.right>innerWidth||r.width<34||r.height<33)return true;
            return Array.from(b.querySelectorAll('span,svg')).some(el=>{
              const s=el.getBoundingClientRect();
              return s.width>0&&(s.left<r.left-1||s.right>r.right+1||s.top<r.top-1||s.bottom>r.bottom+1)
            })};
          return Array.from(document.querySelectorAll('#info .quick button:not([hidden])')).filter(outside).map(e=>e.id)
        });
        assert.deepEqual(clipped,[],'Clipped actions at '+width+' × '+height+' '+lang);
        await click('#language');
      }
    }
    await press('b');assert.equal(await p.getAttribute('#bike','aria-pressed'),'true');
    await press('b');assert.equal(await p.getAttribute('#bike','aria-pressed'),'false');
   }
   if(i===11){
    // The transfer bridge connects to shore. Both rails and the end gate
    // should catch a walker even on a long frame.
    const [ramp,gate,right,left,shore]=await p.evaluate(()=>window.checkPorteau());
    assert(Math.abs(ramp[0]+32)<.02&&ramp[1]>2.5&&ramp[1]<3.0);
    assert(gate[0]<-67.38&&gate[0]>-67.78&&gate[1]>2.4&&gate[1]<2.54);
    assert(right[2]<-12.8&&right[2]>-13.18&&left[2]>-7.2&&left[2]<-6.82);
    assert(shore[0]>-2&&shore[1]>4);
   }
   if(i===10){
    // A trail photo should survive a small viewport without changing the
    // live resolution, current position or view mode.
    const buffer=()=>p.locator('#game').evaluate(g=>[g.width,g.height]);
    const size=await buffer();
    const [capture]=await Promise.all([p.waitForEvent('download'),press('p')]);
    assert.match(capture.suggestedFilename(),/^Vancouver-panorama-walk-\d+m\.jpg$/);
    const data=fs.readFileSync(await capture.path());
    assert.equal(data.readUInt16BE(0),0xffd8);
    const [w,h]=await p.evaluate(async src=>{
      const bytes=Uint8Array.from(atob(src),c=>c.charCodeAt(0));
      const image=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
      const wh=[image.width,image.height];image.close();return wh;
    },data.toString('base64'));
    assert(w>=2048&&Math.abs(w/h-size[0]/size[1])<.004);
    assert.deepEqual(await buffer(),size);
    assert.deepEqual((await frame(i)).slice(0,2),start.slice(0,2));
   }
   await click('#experience');
   if(i===18){
    for(const [en,zh] of [['Pitch tent','搭帐篷'],['Light lantern','点亮营灯'],['Secure food','收好食物'],['Dawn at the lake','去湖边看日出']]){
      assert.equal(await p.textContent('#experience span'),en);
      await click('#language');assert.equal(await p.textContent('#experience span'),zh);
      await click('#language');await click('#experience');
      const state=await frame(i);assert.equal(state[3],true);
      if(en==='Dawn at the lake'){assert.equal(state[1],meters);assert.equal(state[2],5.81)}
    }
    await press('c');assert(await p.isVisible('#helm'));
    await p.keyboard.down('w');const paddled=await step(3);await p.keyboard.up('w');
    assert(paddled.distance>1.8&&paddled.strokes>=2);await frame(i);
    await press('q');assert((await step(.2)).chase);await frame(i);
    await click('#pilot');assert((await step(1)).auto);
    await press('a');assert.equal((await step(.5)).auto,false);
    await press('Escape');assert(!await p.isVisible('#helm'));
   }else if(i===19){
    assert.equal(await p.locator('[data-city]').count(),8);
    assert.deepEqual(await p.evaluate(()=>window.streetClearance()),[]);
    for(const [width,height] of [[320,568],[390,844],[844,390],[1320,776]]){
      await p.setViewportSize({width,height});
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      const clipped=await p.locator('[data-city]').evaluateAll(btns=>btns.filter(el=>{
        const b=el.getBoundingClientRect();
        return el.scrollWidth>el.clientWidth+1||b.width<44||b.height<44||b.left<0||b.right>innerWidth
      }).map(el=>el.dataset.city));
      assert.deepEqual(clipped,[],'Clipped controls at '+width+': '+clipped)
    }
    for(const stop of ['station','clock','robson','theatres','vogue']){
       await click('[data-city="'+stop+'"]');
       assert.equal(new URL(p.url()).hash,'#downtown-'+stop);
       assert.ok((await step(.25)).free.every(Number.isFinite));
       await press('g')
    }
    await click('[data-city="gallery"]');
    assert.equal(new URL(p.url()).hash,'#downtown-gallery');assert((await step(.1)).free);
    await frame(i);await press('g');await click('[data-city="neon"]');
    const night=await frame(i);assert.equal(night[2],21.25);
    await press('g');await click('[data-city="day"]');
    assert.equal((await frame(i))[2],14);
    assert.equal(new URL(p.url()).hash,'#downtown-theatres');
    await press('g');await click('[data-city="ride"]');
    await step(19);const ride=await frame(i);
    assert(ride[3]&&ride[1]>65&&ride[1]<163);
    await press('Escape');assert.equal(new URL(p.url()).hash,'#downtown');
    await press('g');await click('[data-city="ride"]');await step(70);
    const end=await frame(i);
    assert(!end[3]);assert.equal(end[1],meters);
    await press('g');await click('[data-city="ride"]');
   }else if(i===11||i===14){
    for(let j=0;j<4;j++)await click('#experience');
   }
   assert.equal(await p.textContent('#experience span'),'Back to trail');await click(i>=20?'#tripEnd':'#experience');
   if(i===18)assert.deepEqual(await frame(i),start);
   await click('[data-mode=map]');
   if(await checkSurface(i)){await click('#tops');layers++}
   await frame(i);await click('[data-mode=b]');
   assert.doesNotMatch(await p.textContent('#high'),/NaN|undefined/);
   console.log(i+1,await p.textContent('#sceneTitle'),meters);
  }
  assert.equal(new URL(p.url()).hash,'#whistler');
  await p.goto(offline+'#downtown-station');
  await p.waitForFunction(()=>document.querySelector('#free').getAttribute('aria-pressed')==='true');
  assert((await step(0)).free);await frame(19);
  await p.goto(offline+'#golden');await p.waitForFunction(()=>document.querySelector('#sceneTitle').textContent==='Golden Ears');
  await p.reload({timeout:loadTimeout});await p.waitForSelector('#loading',{state:'hidden'});
  assert.equal(await p.textContent('#sceneTitle'),'Golden Ears');
  assert.equal(await p.getAttribute('html','lang'),'en');
  await p.goto(offline+'#nikaido');
  await p.waitForSelector('#lookCloser',{state:'visible'});
  assert.equal(await p.textContent('#sceneTitle'),'Nikaido');
  await p.reload({timeout:loadTimeout});await p.waitForSelector('#loading',{state:'hidden'});
  assert.equal(await p.textContent('#sceneTitle'),'Nikaido');
  assert.equal(await p.textContent('#idx'),'17 / 28');
  await press('e');assert.equal(new URL(p.url()).hash,'#steveston');
  assert.equal(sightings,6);
  await p.goto(offline+'#golden-wildlife');
  await p.waitForSelector('#observe',{state:'visible'});
  assert.equal((await step(0)).kind,'doe');
  await press('j');assert.equal(await p.locator('.sighting img').count(),6);
  await click('[data-visit="heron"]');
  await p.waitForFunction(()=>window.simulateForTest(0).kind==='heron');
  await frame(11);
  assert.equal(layers,surfaceSites.size);assert.equal(distance.toFixed(3),total.toFixed(3));assert.deepEqual(errors,[]);
  console.log('PASS',distance.toFixed(3),'m',layers,'surface layers');return;
 }
 assert.equal(await p.getAttribute('html','lang'),'en');assert.equal(await p.title(),'Vancouver Trails');await p.click('[data-extent="1"]');
 assert.equal(await p.getAttribute('html','lang'),'en');assert.equal(await p.getAttribute('[data-extent="1"]','aria-pressed'),'true');
 await snap('atlas-english');await p.click('[data-extent="2"]');await p.click('[data-pin="8"]');await p.waitForSelector('#loading',{state:'hidden'});
 assert.equal(await p.textContent('#sceneTitle'),'Joffre Lakes');await go(.42);const startAt=await p.textContent('#meters');
 await p.click('#language');assert.equal(await p.textContent('#meters'),startAt);await p.click('#language');await p.reload();
 await p.waitForSelector('#loading',{state:'hidden'});assert.equal(await p.getAttribute('html','lang'),'en');
 assert.equal(await p.textContent('#sceneTitle'),'Joffre Lakes');await jump(0);await snap('english');
 await modal('tips');assert.doesNotMatch(await p.innerText('#dialogBody'),/[\u4e00-\u9fff]/);await p.click('#close');
 await modal('sun');assert.doesNotMatch(await p.innerText('#dialogBody'),/[\u4e00-\u9fff]/);await p.click('#resume');
 await p.click('#language');await p.keyboard.press('m');await p.waitForSelector('dialog[open]');await p.click('#plus');await p.click('#minus');await p.click('#where');await p.click('[data-extent="0"]');await checkMap();await p.keyboard.press('m');await p.waitForSelector('#panel',{state:'hidden'});
 
assert.equal(await p.locator('#divider,#compare,[data-mode=a],[data-mode=both]').count(),0);
await mode('map');
for(const key of ['1','3']){await p.keyboard.press(key);assert.equal(await p.getAttribute('[data-mode=map]','aria-pressed'),'true')}
await p.keyboard.press('2');assert.equal(await p.getAttribute('[data-mode=b]','aria-pressed'),'true');
await modal('tips');assert.doesNotMatch(await p.innerText('#dialogBody'),/原版|对比|两版/);await p.click('#close');
for(const s of [0,40,80,120,160]){await go(s/160);console.log('check',s,await p.textContent('#high'),await p.textContent('#inland'));if(uiShots)await shot('sample'+s)}
await p.click('#reset');await p.click('#speed');await p.click('[data-value="30"]');await p.click('#play');
await p.waitForFunction(()=>document.querySelector('#meters').textContent==='160'&&document.querySelector('#play').getAttribute('aria-label')==='自动行走',null,{timeout:software?loadTimeout:15000});
await p.click('#reset');assert.ok(await p.isVisible('#bike'));
await p.keyboard.press('b');assert.equal(await p.getAttribute('#bike','aria-pressed'),'true');
await p.click('#play');
await p.waitForFunction(()=>Number(document.querySelector('#meters').textContent)>10);
await p.click('#play');
assert.ok(Number(await p.textContent('#meters'))>10,'Seawall ride advances the trail meter');
await p.keyboard.press('b');assert.equal(await p.getAttribute('#bike','aria-pressed'),'false');
await p.click('#reset');await modal('sun');
for(let i=0;i<4;i++){
 await clickSetting('season',i);await clickSetting('weather',i);await clickSetting('hr',[6,12,18.4,23][i]);await wait(100);
}
await clickSetting('clockSpeed',3600);
assert.equal(await p.textContent('#sun span'),'雪 23:00');
await p.click('#resume');
// A clock tick can be delayed while the previous weather frames are drawn.
await p.waitForFunction(()=>document.querySelector('#sun span').textContent!=='雪 23:00');
assert.match(await p.textContent('#sun span'),/^雪 \d\d:\d\d$/);
await modal('sun');await clickSetting('hr',12);await clickSetting('weather',0);await clickSetting('clockSpeed',0);await clickSetting('season',1);await p.click('#resume');
let layers=0;let meters=0;
for(let i=0;i<metres.length;i++){
 if(i){await p.click('#travel');await p.click('[data-pin="'+i+'"]');await p.waitForSelector('#loading',{state:'hidden'});await wait(120);console.log(i, await p.textContent('#sceneTitle'))}
 assert.equal(await p.textContent('#idx'),String(i+1).padStart(2,'0')+' / 28');
 assert.deepEqual(await p.locator('[data-mode]').allTextContents(),['漫步','地形']);
 const length=Number(await p.locator('#path').getAttribute('max'));
 assert.equal(length,metres[i],walks[i][0]+' walking distance');
 meters+=length;
 await p.click('#experience');await wait(130);
 if(i===11){for(const label of ['搭帐篷','生营火','挂熊袋','睡到日出']){assert.equal(await p.textContent('#experience span'),label);await p.click('#experience');await wait(130)}}
 if(i===14){for(const label of ['搭高山帐篷','点高山炉','存食物进木屋','睡到日照金山']){assert.equal(await p.textContent('#experience span'),label);await p.click('#experience');await wait(130)}}
 if(i===18){for(const label of ['搭帐篷','点亮营灯','收好食物','去湖边看日出']){assert.equal(await p.textContent('#experience span'),label);await p.click('#experience');await wait(130)}}
 if(i===19)await p.click('[data-city="ride"]');
 assert.equal(await p.textContent('#experience span'),'返回步道');await p.click(i>=20?'#tripEnd':'#experience');
 await p.click('#free');await p.keyboard.down('w');await wait(165);await p.keyboard.up('w');
 assert.equal(await p.locator('#free').getAttribute('aria-pressed'),'true');
 await p.click('#free');await p.click('#play');
 await p.waitForFunction(()=>Number(document.querySelector('#meters').textContent)>0);
 await p.click('#play');
 assert.ok(Number(await p.textContent('#meters'))>0);
 await go(.53);await mode('map');if(await checkSurface(i)){await p.click('#tops');await wait(90);layers++}
 await mode('b');await go(1);
 if(i===6){await modal('sun');await clickSetting('weather',2);await clickSetting('hr',23);await p.click('#resume');await wait(160);await modal('sun');await clickSetting('weather',0);await clickSetting('hr',12);await p.click('#resume')}
 if(i===9)await snap('lastsite');
 assert.ok(!/NaN|undefined/.test(await p.textContent('#high')));
}
console.log("Route metres, DSM",meters,layers);
assert.equal(layers,surfaceSites.size);assert.equal(meters.toFixed(3),total.toFixed(3));await jump(0);
await p.setViewportSize({width:390,height:844});await wait(260);await snap('mobile');
await p.click('#free');await wait(80);assert.ok(await p.isVisible('#steer'));await snap('mobile-walk');await p.click('#free');
await modal('sun');await snap('mobile-env');await p.click('#resume');
await modal('travel');await checkMap();await snap('mobile-menu');await p.click('#atlasLanguage');await checkMap();await snap('mobile-english');await p.click('#atlasLanguage');await p.click('#close');await jump(7);await snap('mobile-seven');
await p.setViewportSize({width:824,height:390});await wait(160);await snap('landscape');
await p.setViewportSize({width:1366,height:768});await jump(0);
if(process.env.TRAIL_BENCH==='yes'){
 await modal('perf');await p.click('#launch');await p.waitForSelector('#running',{state:'hidden',timeout:55000});await wait(200);
 assert.equal(await p.locator('#dialogBody th').count(),2);assert.match(await p.innerText('#dialogBody table'),/\d+ FPS/);console.log('bench',await p.textContent('#dialogBody table'));
}
const waits=await p.evaluate(()=>window.transitions);
assert.ok(waits.length>=28&&waits.every(s=>s.startsWith('Vancouver TrailsTraveling to ')&&!/[\u4e00-\u9fff]/.test(s)),JSON.stringify(waits));
assert.equal(new Set(waits).size,28);
assert.deepEqual(errors,[]);console.log('PASS');
console.log("errors",errors.slice(0,4));}finally{await b.close()}})().catch(e=>{console.error(e.stack?.slice(0,920));process.exit(1)});

