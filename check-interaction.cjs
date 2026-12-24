// Local browser checks for live sound unlock, movement cues, muting and responsive layout.
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const name='trail-sound-test.html';
const source=fs.readFileSync('Vancouver-Explorer.html','utf8').replace('if(!field)field=createSoundscape(audioCtx,audioCtx.destination)',`if(!field){
 const meter=audioCtx.createAnalyser();meter.fftSize=2048;meter.connect(audioCtx.destination);
 field=createSoundscape(audioCtx,meter);
 window.inspectSound=()=>{
   const v=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(v);
   return {...field.stats,volume,soundOn,ctx:audioCtx.state,t:audioCtx.currentTime,rms:Math.sqrt(v.reduce((s,x)=>s+x*x,0)/v.length)}
 }
}`);
assert.ok(source.includes('window.inspectSound='));
fs.writeFileSync(name,source);
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-timer-throttling']});
try{
 const page=await b.newPage({viewport:{width:1240,height:720},deviceScaleFactor:1});
 const errors=[];page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
 page.on('pageerror',e=>errors.push(e.message.slice(0,172)));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network')});
 const click=s=>page.locator(s).click(),pause=ms=>page.waitForTimeout(ms),info=()=>page.evaluate(()=>window.inspectSound?.()||null),
   attr=(s,k)=>page.locator(s).getAttribute(k),shot=n=>page.screenshot({path:n+'.jpg',quality:90});
 page.setDefaultTimeout(25000);
 await page.goto(pathToFileURL(path.resolve(name)).href);
 await page.waitForSelector('#loading',{state:'hidden'});
 assert.equal(await info(),null);
 await click('#sound');await page.waitForFunction(()=>window.inspectSound?.().rms>.001);
 console.log('running',await info());assert.equal(await attr('#sound','aria-pressed'),'true');
 await page.locator('#sound').hover();await shot('audio-desktop');await page.locator('#volume').evaluate(el=>{el.value='41';el.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.equal((await info()).volume,.41);
 await click('#language');assert.equal(await attr('#sound','aria-label'),'Mute sound');assert.equal(await attr('#volume','aria-label'),'Volume');
 let problems=[];
 for(let w of [1366,1261,1140,1081,1024,920,880,875,825,760,741,740,676,510,486,450,390,360,320]){
   await page.setViewportSize({width:w,height:w===825?390:w<510?844:702});await pause(64);
   let problem=await page.evaluate(()=>{
     const items=[...document.querySelectorAll('header .modes button,.tools button,.brand')].map(e=>[e.id||e.dataset.mode||'brand',e.getBoundingClientRect()]).filter(([id,b])=>b.width>0);
     return items.map(([id,a])=>{
       let b=items.find(([k,r])=>id!==k&&Math.min(a.right,r.right)>Math.max(a.left,r.left)+.5&&Math.min(a.bottom,r.bottom)>Math.max(a.top,r.top)+.5);
       if(a.left<0||a.right>innerWidth)return [id,'outside']; if(b)return [id,b[0]]
     }).filter(Boolean)
   });
   if(problem.length)problems.push([w,problem]);
   if(w===390)await shot('audio-mobile');
 }
 console.log('layout',JSON.stringify(problems));
 await page.setViewportSize({width:894,height:580});await click('#language');
 await click('#play');await page.waitForFunction(()=>window.inspectSound().steps>=2);await click('#play');
 await pause(270);const stop=(await info()).steps;await pause(850);assert.equal((await info()).steps,stop);
 await page.keyboard.press('v');await page.waitForFunction(()=>window.inspectSound().ctx==='suspended');
 assert.equal(await attr('#sound','aria-pressed'),'false');await click('#play');await pause(360);await click('#play');assert.equal((await info()).ctx,'suspended');
 await page.keyboard.press('v');await page.waitForFunction(()=>window.inspectSound().ctx==='running'&&window.inspectSound().rms>.001);
 for(let i of [1,2,7,3]){
   await click('#travel');await click('[data-pin="'+i+'"]');await page.waitForSelector('#loading',{state:'hidden'});
   await page.waitForFunction(i=>window.inspectSound().site===i,i);
   await click('#play');await page.waitForFunction(n=>window.inspectSound().steps>n,stop);await pause(480);await click('#play');
   if(i===1)assert.equal((await info()).kind,'wood');
   await click('#experience');if(i===2)await page.waitForFunction(()=>window.inspectSound().strokes>=2);
   await pause(270);console.log('action',i,await info());await click('#experience');
 }
 await click('#sun');await click('[data-name=weather][data-set="3"]');await click('#resume');await click('#play');await page.waitForFunction(()=>window.inspectSound().kind==='snow');
 await click('#play');await click('#sound');await page.reload();await page.waitForSelector('#loading',{state:'hidden'});await click('#play');await pause(600);
 assert.equal(await info(),null);await click('#sound');await page.waitForFunction(()=>window.inspectSound?.().rms>.001);
 assert.equal((await info()).volume,.41);assert.equal(await attr('#sound','aria-pressed'),'true');
 console.log('preferences',await info());assert.deepEqual(errors,[]);assert.deepEqual(problems,[]);console.log('PASS sound');
}finally{await b.close();fs.unlinkSync(name)}
})().catch(e=>{console.log(e.message?.slice(0,700),e.stack?.split('\n').slice(-2));process.exitCode=1})
