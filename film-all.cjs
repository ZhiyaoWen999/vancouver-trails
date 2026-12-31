// Film the playable build. Usage after node build.cjs index.html
// node film-all.cjs path/to/work [--stills | --encode-only | --resume]
// --pacific records stops 21–28 at 24 fps. --stop=coal or --stop=coal,canada selects a subset.
// The default tour keeps the original 20 chapters. --all records all 28
// to the work directory without replacing the published 20-stop video.
// --record-only stores independent frames. --encode-only assembles the movie.
// Add --web for a separate, rate-limited copy from the same original frames.
// --cuts-only can encode completed stops before the last one has been captured.
// Requires Playwright, sharp, FFmpeg and a CJK font for the captions.
// TRAIL_CHROME selects a Chromium executable. TRAIL_SOFTWARE=1 uses Mesa EGL.
const fs=require('node:fs'),path=require('node:path'),{spawn,execFileSync}=require('node:child_process');
const {chromium}=require('playwright'),sharp=require('sharp');
const args=process.argv.slice(2);
const work=args.find(x=>!x.startsWith('--'));
if(!work)throw Error('Supply a work directory for frames, sound and intermediate clips.');
const extension=require('./film-pacific.cjs'),pacific=args.includes('--pacific'),complete=args.includes('--all');
const stopOnly=args.find(a=>a.startsWith('--stop='))?.split('=')[1];
const dir=path.resolve(work).replaceAll('\\','/')+'/',fps=pacific?24:20;
const web=args.includes('--web'),output=web?dir+'web/':dir;
const stills=args.includes('--stills'),resume=args.includes('--resume'),downtown=args.includes('--downtown');
const executablePath=process.env.TRAIL_CHROME||undefined;
const software=process.env.TRAIL_SOFTWARE==='1';
const launch=software?{
 executablePath,env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'3'},
 args:['--no-first-run','--use-gl=angle','--use-angle=gl-egl','--ozone-platform=headless','--enable-gpu','--ignore-gpu-blocklist','--disable-dev-shm-usage']
}:{executablePath};
sharp.concurrency(1);
const names=JSON.parse(fs.readFileSync('places.json','utf8')).map(p=>[p[2],p[1]]);
names[0]=['Lions Gate Bridge','狮门大桥'];names[16]=['Steveston Fisherman’s Wharf','史蒂夫斯顿渔人码头'];
const pad=n=>String(n).padStart(2,'0');
const label=i=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#051618" stop-opacity="0"/><stop offset="100%" stop-color="#041716" stop-opacity=".84"/></linearGradient></defs><rect y="534" width="1280" height="186" fill="url(#g)"/><rect x="48" y="625" height="57" width="4" fill="#f4c274" /><text x="68" y="635" fill="#ffda9f" font-family="DejaVu Sans" font-size="15" letter-spacing="2.6" font-weight="bold">VANCOUVER TRAILS　·　${pad(i+1)} / ${pacific||complete||i>=20?names.length:20}</text><text x="66" y="678" fill="#fff7e8" font-size="38" font-family="Liberation Serif" font-weight="bold">${names[i][0]}</text><text x="1232" y="677" text-anchor="end" fill="#fff7e8" font-size="25" font-family="Noto Sans CJK SC">${names[i][1]}</text></svg>`);

const ff=(args)=>new Promise((done,fail)=>{
 const p=spawn('ffmpeg',['-nostdin','-loglevel','error','-y',...args],{stdio:'inherit'});
 p.once('error',fail);
 p.once('exit',code=>code===0?done():fail(Error("encoder "+code)));
});
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const seconds=names.map((_,i)=>extension.duration[i-20]||({4:3.5,6:4.5,14:5,16:24,17:7,18:13,19:15}[i]||3));
const allClips=names.map((name,i)=>{
 const key='tour'+pad(i)+(seconds[i]===3?'':seconds[i]);
 const root=dir+(fps===24?'frames24/':'frames/');
 return {key,root,i,name,frames:seconds[i]*fps,at:sum(seconds.slice(0,i)),clip:output+'share/cut'+pad(i)+'-'+fps+'.mp4',overlay:output+'share/label'+pad(i)+'.png'}
});
const placeNames=JSON.parse(fs.readFileSync('places.json','utf8')).map(d=>d[0]);
const clips=allClips.filter(c=>stopOnly?stopOnly.split(',').includes(placeNames[c.i]):downtown?c.i===19:complete||(pacific?c.i>=20:c.i<20));
if(!clips.length)throw Error('No clips selected');
fs.mkdirSync(output+'share',{recursive:true});

// Inject only into the in-memory capture copy. Its timeline runs in fixed steps,
// independent of the computer's display speed or rendering performance.
async function direct(key,elapsed,width){
 const dst=Number(key.slice(4,6));
 // Start on the shore and move through camp and dawn to a paddle.
 const f=Math.round(elapsed*20);
 const t=dst===18&&f<123?(f<25?f+98:f-25)/20:elapsed;
 if(site!==dst){await travel(dst);if(site!==dst)throw Error('failed to load '+dst)}
 if(st.special||st.canoe)leaveExtra();
 Object.assign(st,pose(),{weather:0,season:1,hr:14,clockSpeed:0,eventTime:t,sun:0,night:0,t,free:null,special:false,dogView:false});
 const cam=(x,z,ax,az,h,zoom,local)=>{
   const g=viewer.area.village;
   if(g){
     const frame=local||g.wharf;
     [x,z]=frame.world(x,z);[ax,az]=frame.world(ax,az)
   }
   const y=g?g.level(x,z):viewer.area.height(84+z);
   st.free=[x,y,z];st.face=Math.atan2(ax-x,z-az);
   st.pitch=Math.atan2(h-y-1.67,Math.hypot(az-z,ax-x))+(g?.041:.096);
   st.zoom=zoom;st.yaw=0
 };
 {
   const i=site,sec=+(key.slice(6)||3),u=Math.min(1,t/sec),ease=u*u*(3-2*u);
   const feature=[3,4,10,12,15].includes(i)||i===14&&t>=2.85;
   if(feature)experience.click();
   const route=(s,yaw,pitch,hr=14,zoom=1)=>Object.assign(st,{s,yaw,pitch,hr,zoom});
   st.t=4+t;st.eventTime=2.1+t;
   if(i===0){route(1.15+4.33*t,.023+.07*ease,.028,15.2);st.bike=true;st.pace=.007*Math.sin(6.8*t)}
   if(i===1){route(.2+1.44*t,-.06+.119*ease,.042-.028*ease);st.pace=.006*Math.sin(9.3*t)}
   if(i===2)route(length-2.2+2*ease,-.055+.145*ease,.057-.024*ease,14.4,1.014+.044*ease);
   if(i===3)route(length,.049-.135*ease,.057-.045*ease,14.45);
   if(i===4)route(length*.76,.06-.104*ease,.037,19.34+.85*ease,1.012+.047*ease);
   if(i===5)route(length-1.97+1.79*ease,-.088+.162*ease,.047+.024*ease,16.8);
   if(i===6){route(55,.127-.099*ease,.171+.016*ease,22.8);st.t=5.09+t}
   if(i===7)route(length-3.6+3.53*ease,-.097+.23*ease,.059,14.53);
   if(i===8)route(length-1.55+1.49*ease,-.067+.16*ease,.051-.059*ease,13.06);
   if(i===9)route(length-1.91+1.78*ease,-.115+.232*ease,.061-.012*ease,15.97,1+.052*ease);
   if(i===10)route(length,.011+.227*ease,.061-.033*ease,14.6,1.132+.062*ease);
   if(i===11)route(length-2.44+2.34*ease,.112-.218*ease,.037,16.64);
   if(i===12)route(length,.061-.146*ease,.03+.018*ease,14.2,1+.074*ease);
   if(i===13)route(length,-.071+.188*ease,.065-.024*ease,15.1);
   if(i===14){
     if(t<2.85)route(1.04*t,.059-.045*t,.046-.012*ease,15.9);
     else{route(length*.82,.018-.068*(t-2.85)/2.15,.0,17.8+.43*(t-2.85),1+.042*(t-2.85));st.t=3.12+t}
   }
   if(i===15)route(length*.48,-.09+.213*ease,.043+.019*ease,14.8);
   if(i===16){
     const shop=viewer.area.village.tea;
     if(t<1.8){
       cam(-1.24+.354*t,6.152-2.606*t,-.425,-.75,4.134-.199*t,.93+.038*t,shop)
     }else if(t<3.6){
       const dt=t-1.8;
       cam(-.426+.068*dt,-1.347-.464*dt,-1.55,-4.6,2.696,.941+.052*dt,shop)
     }else if(t<4.95){
       const dt=t-3.6;
       cam(-.463-.073*dt,-3.69-.274*dt,-1.87,-4.724,2.812,1.418+.077*dt,shop)
     }else if(t<6.75){
       const dt=t-4.95;
       cam(.355+.093*dt,-7.256+.044*dt,1.93,-7.20,2.729,1.31+.061*dt,shop)
     }else if(t<8.15){
       const dt=t-6.75;
       cam(.801+.068*dt,-7.577+.047*dt,1.618,-7.589,2.791,1.93+.137*dt,shop)
     }else if(t<9.35){
       const dt=t-8.15;
       cam(.116+.112*dt,-9.378-.328*dt,1.838,-9.69,2.855,1.267+.041*dt,shop)
     }else if(t<14.15){
       const {dog}=viewer.area.shop,spot=viewer.area.village.dog;
       st.free=[spot.x,viewer.area.village.level(spot.x,spot.z),spot.z];
       st.dogView=true;st.dogAngle=0;st.zoom=spot.zoom;st.pitch=.041;st.yaw=0;
       dog.hello(13.68)
     }else if(t<16.35){
       const dt=t-14.15;
       cam(18.3-.18*dt,37.94+.85*dt,15.65-.2*dt,46.7+.42*dt,2.74,1.011+.025*dt);
       st.t=2.78+dt
     }else if(t<17.95){
       const dt=t-16.35;
       cam(15.76-.062*dt,47.79+.065*dt,14.71,47.96,2.541,1.63+.18*dt);st.season=0;st.t=1.09+dt
     }else if(t<20.45){
       const dt=t-17.95;
       cam(15.961-.075*dt,41.04+.11*dt,13.55,40.81,2.913+.057*dt,1.73+.056*dt);st.t=.27+dt
     }else if(t<21.85){cam(17.38,50.12-.21*(t-20.45),20.89,49.2,2.82,2.41);st.t=5.98+t-20.45}
     else{cam(15.715,44.47,13.76,44.43,.819,2.55);st.t=.78+t-21.85}
   }
   if(i===18){
     if(t<2.45){
       route(.18+.411*t,.065-.06*t,.076,16.2+t*.69,1.03+.054*t);
     }else if(t<4.9){
       const s=t-2.45,k=Math.min(1,s/1.5);
       experience.click();experience.click();experience.click();
       st.t=8+s;st.eventTime=3+s;
       viewer.area.camp().set(2,8.08);
       route(0,.04-.049*s,.032,18.74+1.23*k,1.05+.038*s);
     }else if(t<6.15){
       const s=t-4.9;
       route(.958*length+2.24*s,.17-.093*s,.091-.041*s,15.34,1+.026*s);
     }else if(t<9){
       const s=t-6.15,k=s/2.85;
       for(let n=0;n<5;n++)experience.click();
       st.t=4.5+s;st.eventTime=9+s;
       route(length,.106-.154*k,-.011+.062*k,5.81+.61*k,1.023+.055*k);
     }else{
       // Reconstruct from a fixed launch time even on a resumed render.
       const s=t-9,nav=viewer.area.camp().canoe;
       route(length,0,.041,6.42);
       const b=st.canoe=nav.launch(6.61);
       nav.advance(b,.4);nav.push(b,1,0);nav.advance(b,.858+s,1);
       st.t=b.clock;st.eventTime=.858+s;
       b.chase=s>=2;
       if(b.chase){st.yaw=-.42-.33*(s-2);st.pitch=.062-.033*(s-2)}
     }
   }
   if(i===19){
     // Camera positions in the Granville frame. Play the real street
     // clock for the traffic, pedestrians, doors and overhead wires.
     const ground=viewer.area.layout.ground;
     const street=(x,z,face,pitch,time,hr=14,weather=0,zoom=1)=>{
       Object.assign(st,{free:[x,ground(x,z),z],s:Math.max(0,Math.min(length,z+164)),
           face,pitch:pitch+.001,t:time,hr,weather,zoom})
     };
     if(t<2.5){
       street(-10.97-.961*t,-166.27+.103*t,3.983+.048*t,.183-.021*t,11.1+t,14.27)
     }else if(t<5.4){
       const s=t-2.5;
       street(-8.193+.229*s,-163.47+.721*s,2.748-.048*s,.344-.056*s,140.37+s,15.23,0,1.015)
     }else if(t<7.55){
       const s=t-5.4;
       street(-5.2+.387*s,-10.373+.858*s,2.237+.069*s,.197-.029*s,24.54+s,16.94)
     }else if(t<9.85){
       const s=t-7.55;
       street(-160.3+1.273*s,-157.87+1.253*s,2.967+.014*s,.191+.017*s,25.45+s,18.28,0,1.04+.012*s)
     }else if(t<12.25){
       const s=t-9.85;
       Object.assign(st,{special:true,t:128.73+s,hr:20.52,weather:2,yaw:-.029-.068*s,pitch:.083+.016*s})
     }else{
       const s=t-12.25;
       street(-4.344-.033*s,158.04-1.201*s,.399+.043*s,.211+.024*s,18.371+s,21.25,2)
     }
   }
   if(i===17){
     if(t<1.25){route(84+1.6*t,-.031+.101*t,.045,14.6);st.t=5+t}
     else if(t<3.5){cam(-1.23-.089*(t-1.25),-71.02,-2.12,-69.01,5.206,1.71);st.t=3.116+t-1.25}
     else{experience.click();st.eventTime=3.56+(t-3.5)*1.185;st.t=t;st.zoom=1+.14*Math.min(1,(t-3.5)/3.5)}
   }
 }

 if(site>=20)pacificFrame(site,elapsed);
 timeStep(0);
 if(canvas.width!==width)viewer.resize(width,Math.round(width*9/16),1);
 const faces=viewer.render(st),mem=viewer.gl.info.memory,gl=viewer.gl.getContext();
 const report=[key,elapsed,site,st.s,faces,mem.textures,mem.geometries,gl.getError(),viewer.gl.info.render.calls,{site,s:st.s,length,night:st.night,season:st.season,weather:st.weather,hr:st.hr,pace:st.bike?3.3:1,special:st.special,bike:st.bike,yaw:st.yaw,t:st.t,eventTime:st.eventTime,
   free:st.free,ride:st.ride?{id:st.ride.id,power:st.ride.power,speed:st.ride.speed,air:st.ride.air,view:st.ride.view,lounge:st.ride.lounge,walking:st.ride.walking}:undefined,indoors:villageUI.indoor(),canoe:st.canoe||undefined,trolley:viewer.area?.transit?.(st)}];
 return [canvas.toDataURL('image/jpeg',.963).split(',')[1],report];
}
async function capture(){
 const root=clips[0].root;
 fs.mkdirSync(root,{recursive:true});
 const log=root+'sounddata.ndjson';
 const marker='requestAnimationFrame(tick);\n\n}';
 const source=fs.readFileSync(process.env.TRAIL_BUILD||'index.html','utf8');
 if(!source.includes(marker))throw Error('Capture entry point missing. Rebuild index.html.');
 const html=source.replace(marker,()=> extension.direct.toString()+'\nwindow.frameForFilm='+direct.toString()+';\n}');
 const b=await chromium.launch(launch);
 try{
  const page=await b.newPage({viewport:{width:640,height:360}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('http://localhost/',route=>route.fulfill({contentType:'text/html',body:html}));
  await page.goto('http://localhost/'+('#'+placeNames[clips[0].i]),{timeout:120000});
  await page.waitForFunction(()=>Boolean(window.frameForFilm),null,{timeout:210000});
  const done=new Set();
  if(!stills){
   if((resume||stopOnly)&&fs.existsSync(log)){
    for(const row of fs.readFileSync(log,'utf8').trim().split('\n').filter(Boolean)){
     const r=JSON.parse(row);
     if(resume&&!r[7])done.add(r[0]+'-'+Math.round(r[1]*fps));
    }
   }else fs.writeFileSync(log,'');
  }
  for(const c of clips){
   const folder=root+c.key+'/';
   if(!stills)fs.mkdirSync(folder,{recursive:true});
   const cover=[1.35,1.1,2,1.44,3,1.25,1.65,1.5,2,1.5,1.7,2.2,1.6,1.8,1.35,1.7,2.7,.9,7.5,13.85,...extension.cover];
   for(let k=0;k<(stills?1:c.frames);k++){
    const file=stills?root+pad(c.i+1)+'.jpg':folder+String(k).padStart(4,'0')+'.jpg';
    if(!stills&&done.has(c.key+'-'+k)&&fs.existsSync(file))continue;
    if(k%fps===0)console.log(c.name[0],k,'/',c.frames);
    const [image,report]=await page.evaluate(x=>window.frameForFilm(...x),[c.key,stills?cover[c.i]:k/fps,stills?1600:1280]);
    if(report[7]||errors.length)throw Error((errors[0]||'WebGL error '+report[7]).slice(0,600));
    fs.writeFileSync(file,Buffer.from(image,'base64'));
    if(!stills)fs.appendFileSync(log,JSON.stringify(report)+'\n');
   }
  }
 }finally{await b.close()}
}

async function encode(c,force=false){
 const folder=c.root+c.key,images=Array.from({length:c.frames},(_,i)=>folder+'/'+String(i).padStart(4,'0')+'.jpg');
 if(!images.every(file=>fs.existsSync(file)))return false;
 // Cuts at the same destination share a filename even if the tour has
 // changed length. Check the actual stream before reusing it on --resume.
 if(!force&&fs.existsSync(c.clip)&&Math.max(...images.map(f=>fs.statSync(f).mtimeMs))<fs.statSync(c.clip).mtimeMs){
   try{
     const info=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0',
       '-show_entries','stream=nb_frames,duration','-of','json',c.clip],{encoding:'utf8'})).streams[0];
     if(+info.nb_frames===c.frames&&Math.abs(+info.duration-c.frames/fps)<.001)return true
   }catch{/* No readable metadata. Rebuild the cut from the saved frames. */}
 }
 console.log('Encode',c.key,'at',c.at,'length',c.frames);
 await sharp(label(c.i)).png().toFile(c.overlay);
 const tmp=c.clip+'.new.mp4';
 await ff(['-filter_complex_threads','2','-framerate',String(fps),'-threads','1','-i',folder+'/%04d.jpg','-i',c.overlay,
  '-filter_complex','[0:v]scale=1280:720:in_range=full:out_range=full,format=rgba[bg];[bg][1:v]overlay=format=rgb,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[v]',
  '-map','[v]','-frames:v',String(c.frames),'-an','-c:v','libx264','-threads','2','-preset','medium','-crf',c.i>=20?'17':c.i===16?'20':'19','-maxrate',web?'5800k':c.i>=20?'11200k':c.i===16?'6900k':'7300k','-bufsize',web?'9200k':'10400k','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',tmp]);
 fs.renameSync(tmp,c.clip);
 return true;
}
async function audio(selected){
 const data=new Map();
 for(const root of new Set(selected.map(c=>c.root))){
  for(const line of fs.readFileSync(root+'sounddata.ndjson','utf8').trim().split('\n')){
   let row=JSON.parse(line);
   if(row[7]||!row[9])throw Error('frame failed '+row[0]);
   data.set(row[0]+'-'+Math.round(row[1]*fps),row[9]);
  }
 }
 const states=selected.flatMap(c=>Array.from({length:c.frames},(_,i)=>{
  const s=data.get(c.key+'-'+i);
  if(!s||s.site!==c.i)throw Error('missing state '+c.key+' '+i);
  return {...s,motion:!s.special&&!s.canoe&&(c.i>=20||[0,1,2,5,7,8,9,11,14,18,19].includes(c.i)||c.i===17&&i<25||c.i===16&&i<72)};
 }));
 const b=await chromium.launch({executablePath,args:['--disable-gpu','--disable-dev-shm-usage']});
 try{
 const pg=await b.newPage();
 await pg.addScriptTag({content:fs.readFileSync('dist/soundscape.js','utf8').replace('export function ','function ')});
 await pg.addScriptTag({content:require('./render-sound.cjs').toString()});
 const sound=await pg.evaluate(async([states,fps])=>{
    const sr=48000,sec=states.length/fps;
    const ac=new OfflineAudioContext(2,sr*sec,sr),sound=createSoundscape(ac,ac.destination);
    const buf=await renderSound(ac,states.length,fps,(n,now)=>{
      sound.update({...states[n],active:true,volume:.81*Math.min(1,now*6,(sec-now)*2.4)},now);
    });
    const left=buf.getChannelData(0),right=buf.getChannelData(1);
    const pcm=new Int16Array(buf.length*2);
    let peak=0;
    for(let i=0;i<left.length;i++){
      peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
      const fade=Math.min(1,(left.length-i-1)/5600);
      pcm[i*2]=Math.round(Math.max(-1,Math.min(1,left[i]*fade))*32767);
      pcm[i*2+1]=Math.round(Math.max(-1,Math.min(1,right[i]*fade))*32767);
    }
    let u8=new Uint8Array(pcm.buffer),s=[];
    for(let p=0;p<u8.length;p+=16384)s.push(String.fromCharCode(...u8.subarray(p,p+16384)));
    return {peak,stats:sound.stats,data:btoa(s.join(''))};
 },[states,fps]);
 console.log('audio',states.length,'frames',sound.peak,sound.stats);
 if(!Number.isFinite(sound.peak)||sound.peak<.001||sound.peak>1)throw Error('invalid audio peak');
 fs.writeFileSync(output+'share/native.pcm',Buffer.from(sound.data,'base64'));
 }finally{await b.close()}
}

(async()=>{
 if(!args.includes('--encode-only'))await capture();
 if(stills||args.includes('--record-only'))return;
 const selected=clips;
 for(const c of clips)if(!await encode(c,!resume))throw Error('Missing game frames for '+c.name[0]);
  if(args.includes('--cuts-only'))return;
  await audio(selected);
  const project=output+'share/';
  let at=0;
  fs.writeFileSync(project+'join.txt',selected.map(c=>"file '"+path.basename(c.clip)+"'").join('\n')+'\n');
  fs.writeFileSync(project+'chapters.ff',';FFMETADATA1\ntitle=Vancouver Trails   /   British Columbia\nartist=Vancouver Trails\n'+selected.map(c=>{
    const start=at; at+=1000*c.frames/fps;
    return `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${start}\nEND=${at}\ntitle=${c.name.join("   ·   ")}\n`
  }).join(''));
  await ff(['-f','concat','-safe','0','-i',project+'join.txt','-f','s16le','-ar','48000','-ac','2','-i',project+'native.pcm','-i',project+'chapters.ff',
    '-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2','-c:v','copy','-af','volume=4dB,alimiter=limit=0.87:level=false:latency=1','-c:a','aac','-b:a','160k','-movflags','+faststart',
    stopOnly?output+stopOnly+'.mp4':downtown?output+'Downtown.mp4':complete?output+'Vancouver-Trails-28.mp4':pacific?output+'Pacific.mp4':web?output+'Vancouver-Trails.mp4':'Vancouver-Trails.mp4']);
})().catch(e=>{console.error(e);process.exitCode=1});
