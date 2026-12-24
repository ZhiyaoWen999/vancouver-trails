const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),sharp=require('sharp');
const prefix=process.argv[2]||'new',W=+(process.argv[3]||1280),H=Math.round(W*9/16);
const which=(process.argv[4]||'0123456789').split('').map(Number);
const shots=(process.argv[5]||'0mae').split('');
const harness=`window.frame9=async(i,view)=>{
 if(site!==i)await travel(i);
 if(site!==i)throw Error('Unable to load site '+i);
 if(st.special)leaveExtra();
 Object.assign(st,pose(),{s:length*(view==='m'?.52:view==='e'?1:view==='b'?.78:0),weather:0,season:1,t:5,hr:14,clockSpeed:0,eventTime:3,sun:0,night:0,free:null,special:false});
 if(view==='a')experience.click();
 if(view==='b')st.hr=18.4;
 if(view==='w'){st.season=3;st.weather=3;st.s=length*.31;}
 st.t=5;st.eventTime=3;timeStep(0);
 const faces=viewer.render(st);
 let report=[i,view,Math.round(st.s),st.hr,faces,viewer.gl.info.memory.textures,viewer.gl.info.memory.geometries,viewer.gl.getContext().getError()];
 return [canvas.toDataURL('image/jpeg',.965).split(',')[1],report];
};`;
(async()=>{
 const html=fs.readFileSync(prefix==='old'?'v2-Lions.html':'Vancouver-Explorer.html','utf8');
 const test='nine-'+prefix+'-temp.html';
 const qa=html.replace('requestAnimationFrame(tick);\n\n}',harness+'\n\n}');
 if(!qa.includes('window.frame9='))throw Error('QA hook not installed');
 fs.writeFileSync(test,qa);
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-timer-throttling']});
 try{
 const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1}),errors=[];
 pg.on('pageerror',e=>{console.log(e.message?.slice(0,450));errors.push(e.message?.slice(0,90))});pg.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,1700));errors.push(m.text().slice(0,100))}});
 pg.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Online')});
 await pg.goto(pathToFileURL(path.resolve(test)).href);await pg.waitForSelector('#loading',{state:'hidden',timeout:40000});
 let logs=[],screens=[];
 for(const i of which){
  for(const view of shots){
   const [img,report]=await pg.evaluate(([n,v])=>window.frame9(n,v),[i,view]);
   const buffer=Buffer.from(img,'base64');
   if(report.at(-1)!==0)errors.push(report);
   fs.writeFileSync(prefix+i+view+'.jpg',buffer);
   logs.push(report);
   if(i>0)screens.push({input:await sharp(buffer).resize(390,219).png().toBuffer(),left:shots.indexOf(view)*390,top:(which.filter(n=>n>0).indexOf(i))*219});
  }
  console.log('site',i,JSON.stringify(logs.at(-1)));
 }
 if(screens.length)await sharp({create:{width:390*shots.length,height:219*which.filter(n=>n>0).length,channels:3,background:'#132929'}}).composite(screens).jpeg({quality:91}).toFile(prefix+'-grid.jpg');
 fs.writeFileSync(prefix+'-qa.json',JSON.stringify(logs));
 console.log('errors',JSON.stringify(errors.slice(0,4)));if(errors.length)process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,600));process.exitCode=1})
