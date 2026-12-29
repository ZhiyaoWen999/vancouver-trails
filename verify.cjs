const fs=require('fs'), {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-timer-throttling']});
try{
const pg=await b.newPage({viewport:{width:1320,height:776},deviceScaleFactor:1});
pg.on('console',m=>{if(m.type()!=='debug') console.log(m.text().slice(0,500))});pg.on('pageerror', err=>console.log('ERROR',err.message, err.stack?.slice(0,145)));const {pathToFileURL}=require('url'),path=require('path');let offline=pathToFileURL(path.resolve(process.argv[2] || 'Vancouver-Explorer.html')).href;let errors=[];pg.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,590))});pg.on('pageerror',err=>errors.push(err.message));pg.on("request",r=>{if(/^https?:/.test(r.url()))errors.push("External request: "+r.url().slice(0,80))});pg.on('requestfailed',rq=>errors.push(rq.url().slice(0,100)));await pg.addInitScript(()=>{
  // Simulate a returning visitor who used Chinese on a previous build.
  localStorage.setItem('vancouver-trails.language','zh');
  window.transitions=[];
  new MutationObserver(records=>{
    for(const r of records)if(r.target.id==='loading'&&!r.target.hidden)
      window.transitions.push(r.target.textContent.trim());
  }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
});await pg.goto(offline);await pg.waitForSelector('#loading',{state:'hidden',timeout:18000});
const p=pg;p.setDefaultTimeout(7000); const wait=ms=>p.waitForTimeout(ms);
const shot=async id=>{const saving=p.waitForEvent('download');await p.click('#shot');await(await saving).saveAs(id+'.jpg')};
async function jump(i){await p.click('#travel');await p.click('[data-go="'+i+'"]');await p.waitForSelector('#loading',{state:'hidden'});await wait(130);console.log(i,await p.textContent('#sceneTitle'),await p.textContent('#high'),await p.textContent('#idx'))}
async function go(s){await p.locator('#path').evaluate((el,s)=>{el.value=+el.max*s;el.dispatchEvent(new Event('input',{bubbles:true}))},s);await wait(90)}

const assert=require('node:assert/strict');
const uiShots=process.env.TRAIL_UI_QA==='yes',snap=async n=>{if(uiShots)await p.screenshot({path:n+'.jpg',quality:90})};
const modal=async id=>{await p.click('#'+id);await p.waitForSelector('dialog[open]')};
const mode=async m=>{await p.click('[data-mode="'+m+'"]');await wait(140)};
const clickSetting=(n,v)=>p.click('[data-name="'+n+'"][data-set="'+v+'"]');
await wait(400);
await snap('landing');
await modal('travel');assert.equal(await p.locator('.choice img').count(),16);await wait(280);
 const checkMap=async()=>{
    assert.equal(await p.locator('[data-pin]:visible').count(),16);
    const centers=await p.locator('[data-pin]').evaluateAll(a=>a.map(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-pin]')===b}));
    assert.ok(centers.every(Boolean),'Inaccessible pin '+JSON.stringify(centers))
 };
 await checkMap();await snap('menu2');
 assert.equal(await p.getAttribute('html','lang'),'en');assert.equal(await p.title(),'Vancouver Trails');await p.click('[data-extent="1"]');
 assert.equal(await p.getAttribute('html','lang'),'en');assert.equal(await p.getAttribute('[data-extent="1"]','aria-pressed'),'true');
 await snap('atlas-english');await p.click('[data-extent="2"]');await p.click('[data-pin="8"]');await p.waitForSelector('#loading',{state:'hidden'});
 assert.equal(await p.textContent('#sceneTitle'),'Joffre Lakes');await go(.42);const startAt=await p.textContent('#meters');
 await p.click('#language');assert.equal(await p.textContent('#meters'),startAt);await p.click('#language');await p.reload();
 await p.waitForSelector('#loading',{state:'hidden'});assert.equal(await p.getAttribute('html','lang'),'en');await snap('english');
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
await p.waitForFunction(()=>document.querySelector('#meters').textContent==='160'&&document.querySelector('#play').getAttribute('aria-label')==='自动行走',null,{timeout:15000});
await p.click('#reset');assert.ok(await p.isVisible('#bike'));
await p.keyboard.press('b');assert.equal(await p.getAttribute('#bike','aria-pressed'),'true');
await p.click('#play');await wait(240);await p.click('#play');
assert.ok(Number(await p.textContent('#meters'))>10,'Bike 3.3x speed');
await p.keyboard.press('b');assert.equal(await p.getAttribute('#bike','aria-pressed'),'false');
await p.click('#reset');await modal('sun');
for(let i=0;i<4;i++){
 await clickSetting('season',i);await clickSetting('weather',i);await clickSetting('hr',[6,12,18.4,23][i]);await wait(100);
}
await clickSetting('clockSpeed',3600);await p.click('#resume');await wait(440);
assert.notEqual(await p.textContent('#sun span'),'雪 23:00');
await modal('sun');await clickSetting('hr',12);await clickSetting('weather',0);await clickSetting('clockSpeed',0);await clickSetting('season',1);await p.click('#resume');
let layers=0;let meters=0;
for(let i=0;i<16;i++){
 if(i){await p.click('#travel');await p.click('[data-pin="'+i+'"]');await p.waitForSelector('#loading',{state:'hidden'});await wait(120);console.log(i, await p.textContent('#sceneTitle'))}
 assert.equal(await p.textContent('#idx'),String(i+1).padStart(2,'0')+' / 16');
 assert.deepEqual(await p.locator('[data-mode]').allTextContents(),['漫步','地形']);
 meters+=Number(await p.locator('#path').getAttribute('max'));
 await p.click('#experience');await wait(130);
 if(i===11){for(const label of ['搭帐篷','生营火','挂熊袋','睡到日出']){assert.equal(await p.textContent('#experience span'),label);await p.click('#experience');await wait(130)}}
 if(i===14){for(const label of ['搭高山帐篷','点高山炉','存食物进木屋','睡到日照金山']){assert.equal(await p.textContent('#experience span'),label);await p.click('#experience');await wait(130)}}
 assert.equal(await p.textContent('#experience span'),'返回步道');await p.click('#experience');
 await p.click('#free');await p.keyboard.down('w');await wait(165);await p.keyboard.up('w');
 assert.equal(await p.locator('#free').getAttribute('aria-pressed'),'true');
 await p.click('#free');await p.click('#play');await wait(215);await p.click('#play');
 assert.ok(Number(await p.textContent('#meters'))>0);
 await go(.53);await mode('map');if(await p.isVisible('#tops')){await p.click('#tops');await wait(90);layers++}
 await mode('b');await go(1);
 if(i===6){await modal('sun');await clickSetting('weather',2);await clickSetting('hr',23);await p.click('#resume');await wait(160);await modal('sun');await clickSetting('weather',0);await clickSetting('hr',12);await p.click('#resume')}
 if(i===9)await snap('lastsite');
 assert.ok(!/NaN|undefined/.test(await p.textContent('#high')));
}
console.log("Route metres, DSM",meters,layers);assert.equal(layers,6);await jump(0);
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
assert.ok(waits.length>=16&&waits.every(s=>s.startsWith('Vancouver TrailsTraveling to ')&&!/[\u4e00-\u9fff]/.test(s)),JSON.stringify(waits));
assert.equal(new Set(waits).size,16);
assert.deepEqual(errors,[]);console.log('PASS');
console.log("errors",errors.slice(0,4));}finally{await b.close()}})().catch(e=>{console.error(e.message?.slice(0,640));process.exit(1)});

