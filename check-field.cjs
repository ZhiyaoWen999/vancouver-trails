const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:process.env.TRAIL_CHROME||undefined,headless:true});
try{
 const page=await b.newPage();
 page.on('pageerror',e=>console.error(e.message.slice(0,310)));
 await page.addScriptTag({content:fs.readFileSync('dist/soundscape.js','utf8').replace('export function','function')});
 await page.addScriptTag({content:require('./render-sound.cjs').toString()});
 const count=require('./places.json').length;
 let [data,bytes]=await page.evaluate(async count=>{
 const rate=48000,secs=5,end=count*secs,total=end+8;
 let ac=new OfflineAudioContext(2,total*rate,rate),scene=createSoundscape(ac,ac.destination);
 const log=[];
 const a=await renderSound(ac,total*24,24,(i,t)=>{
   let site=t<end?Math.floor(t/secs):3,dt=t%secs,active=t<end+6;
   const ride=t>=end||dt<2.5?undefined:[
     {id:'flight',power:(dt-2.5)/2.5}, {id:'ship',walking:true,lounge:dt>=3.7},
     {id:'taxi',speed:6.2},null,null,{id:'whales',speed:7.6},{id:'drive',speed:22.8},{id:'crossing',speed:7.5}
   ][site-20];
   scene.update({site,ride,s:dt*20,length:100,yaw:Math.sin(.5*t),special:dt>=2.5&&t<end,season:t>=end+3?3:1,weather:t>=end+3?3:t>=end?2:0,
    trolley:site===19?{speed:dt<3?6:0,door:dt>3.4?1:0,near:.73,pan:Math.sin(t)}:null,
    hr:14,night:0,motion:dt<2.5||t>end,active,pace:1,volume:1,eventTime:dt-2.5},t);
   if((i+1)%120===0||[(end+2)*24,(end+5)*24].includes(i))log.push(scene.stats)
 });
 let l=a.getChannelData(0),r=a.getChannelData(1),bars=[],peak=0,diff=0;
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
 },count);
 console.log(JSON.stringify(data));fs.writeFileSync('levels.json',JSON.stringify(data));fs.writeFileSync('listening-test.pcm',Buffer.from(bytes,'base64'));
 if(count>=28 && (data.log[21].kind!=='carpet'||data.log[21].steps-data.log[20].steps<6))throw Error('Missing deck or lounge footsteps');
 if(data.peak>=.99||data.diff<.0005||data.log[2].strokes===0||data.bars.slice(0,5*count+5).some(v=>v==null||v< -58)||data.bars.at(-1)>-80)throw Error('Unexpected audio level or no paddle');
}finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
