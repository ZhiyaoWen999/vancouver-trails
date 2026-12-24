const fs=require('fs'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1104,height:1550}});
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'Vancouver-Trails.mp4')).href);
 const jpg=await p.evaluate(async()=>{
   const vid=document.querySelector('video');vid.muted=true;vid.pause();
   if(vid.readyState<1)await new Promise((ok,bad)=>{vid.onloadedmetadata=ok;vid.onerror=bad});
   let c=document.createElement('canvas');c.width=1104;c.height=1550;let ctx=c.getContext('2d');
   for(let i=0;i<10;i++){
    const s=1.54+3.5*i;
    await new Promise((ok,bad)=>{vid.onseeked=ok;vid.onerror=bad;vid.currentTime=s});
    ctx.drawImage(vid,552*(i%2),310*Math.floor(i/2),551,309)
   }
   document.body.replaceChildren(c);c.style.cssText="display:block;position:fixed;left:0;top:0;"
 });
 await p.screenshot({path:'clip-audit.jpg',quality:92});
}finally{await b.close()}})()
