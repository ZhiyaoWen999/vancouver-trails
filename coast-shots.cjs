const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-timer-throttling']});
 try{
  const errors=[],ver=process.argv[2]||'plus',W=Number(process.argv[3])||1520;
  const p=await b.newPage({viewport:{width:W,height:Math.round(W*.59)},deviceScaleFactor:1});
  p.on('pageerror',e=>{console.log('error',e.message.slice(0,660));errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,1650));errors.push(m.text().slice(0,250))}});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external')});
  p.setDefaultTimeout(35000);
  await p.goto(pathToFileURL(path.resolve(ver==='prev'?'v1-lions.html':'Vancouver-Explorer.html')).href);
  await p.waitForSelector('#loading',{state:'hidden'});await p.waitForTimeout(240);
  let pts=[[0,0],[80,80],[160,160],['wood',8,198,-16],['tide',32,-205,-92],['bay',0,-119,-45],['sun',0,-78,-2,18.4],['dusk',74,0,0,18.4],['stars',35,0,0,23]];
  for(const [name,metres,x,y,h] of pts){
   if(process.argv[4]&&!process.argv[4].split(',').includes(''+name))continue;
   const save=p.waitForEvent('download');
   const details=await p.evaluate(([s,x,y,h])=>{
     const q=x=>document.querySelector(x);
     if(h){q('#sun').click();q('[data-name=hr][data-set="'+h+'"]').click();q('#resume').click()}
     q('#reset').click();
     let el=q('#path');el.value=s;el.dispatchEvent(new Event('input',{bubbles:true}));
     if(x||y){let c=q('#game');c.onpointerdown({clientX:200,clientY:200,pointerId:1});c.onpointermove({clientX:200+x,clientY:200+y,pointerId:1});c.onpointerup({pointerId:1})}
     q('#shot').click();
     return [q('#meters').textContent,q('#high').textContent,q('#game').width,q('#game').height];
   },[metres,x,y,h]);
   assert.equal(+details[0],metres);
   await (await save).saveAs(ver+name+'.jpg');console.log(ver,name,...details);
  }
  console.log('errors',errors.length);assert.equal(errors.length,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e.message?.slice(0,700));process.exitCode=1});
