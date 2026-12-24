const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await b.newPage();
 page.on('pageerror',e=>console.error(e.message.slice(0,310)));
 await page.addScriptTag({content:fs.readFileSync('dist/soundscape.js','utf8').replace('export function','function')});
 let [data,bytes]=await page.evaluate(async()=>{
 const rate=48000,secs=5,total=10*secs+8;
 let ac=new OfflineAudioContext(2,total*rate,rate),scene=createSoundscape(ac,ac.destination);
 const log=[];
 for(let i=0;i<total*24;i++){
   let t=i/24,site=t<50?Math.floor(t/secs):3,dt=t%secs,active=t<56;
   scene.update({site,s:dt*20,length:100,yaw:Math.sin(.5*t),special:dt>=2.5&&t<50,season:t>=53?3:1,weather:t>=53?3:t>=50?2:0,
    hr:14,night:0,motion:dt<2.5||t>50,active,pace:1,volume:1,eventTime:dt-2.5},t);
   if((i+1)%120===0||[52*24,55*24].includes(i))log.push(scene.stats)
 }
 let a=await ac.startRendering(),l=a.getChannelData(0),r=a.getChannelData(1),bars=[],peak=0,diff=0;
 for(let i=0;i<a.length;i+=rate){
   let rms=0;
   for(let j=i;j<i+rate;j++){if(!Number.isFinite(l[j]+r[j]))throw Error('Nonfinite sample');peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));rms+=l[j]**2+r[j]**2;diff+=Math.abs(l[j]-r[j])}
   bars.push(+(10*Math.log10(rms/(2*rate))).toFixed(1))
 }
 const read=[];
 for(let j=0;j<a.length;j+=3){
  const v=(l[j]+l[j+1]+l[j+2]+r[j]+r[j+1]+r[j+2])/6;
  read.push(Math.min(32767,Math.max(-32768,Math.round(v*32767))));
 }
 const bytes=new Uint8Array(new Int16Array(read).buffer);
 let str='';for(let i=0;i<bytes.length;i+=4096)str+=String.fromCharCode(...bytes.slice(i,i+4096));
 return [{log,bars,peak,diff:diff/a.length},btoa(str)]
 });
 console.log(JSON.stringify(data));fs.writeFileSync('levels.json',JSON.stringify(data));fs.writeFileSync('listening-test.pcm',Buffer.from(bytes,'base64'));
 if(data.peak>=.99||data.diff<.0005||data.log[2].strokes===0||data.bars.slice(0,55).some(v=>v==null||v< -58)||data.bars.at(-1)>-80)throw Error('Unexpected audio level or no paddle');
}finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
