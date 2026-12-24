// Render nine location shots with the exact production WebGL scene and camera.
// Native H.264 via WebCodecs, one track, no sound.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path');
const B=Buffer.from.bind(Buffer);
function u32(x){let a=Buffer.alloc(4);a.writeUInt32BE(x>>>0);return a}
function u16(x){let a=Buffer.alloc(2);a.writeUInt16BE(x);return a}
const cat=(...args)=>Buffer.concat(args), zeros=Buffer.alloc.bind(Buffer), box=(key,...args)=>{const b=cat(...args);return cat(u32(b.length+8),B(key),b)}, full=(key,flags,...args)=>box(key,u32(flags),...args);
function writeTrack(avcc,frames,w,h,rate,out){
 const scale=rate*1000,t=frames.length*1000;
 const ftyp=box('ftyp',B('isom'),u32(512),B('isomiso2avc1mp41'));
 const mdat=box('mdat',...frames.map(f=>f.data));
 const mat=cat(u32(65536),zeros(12),u32(65536),zeros(12),u32(0x40000000));
 const mvhd=full('mvhd',0,zeros(8),u32(scale),u32(t),u32(65536),u16(256),zeros(10),mat,zeros(24),u32(2));
 const tkhd=full('tkhd',7,zeros(8),u32(1),zeros(4),u32(t),zeros(16),mat,u32(w*65536),u32(h*65536));
 const mdhd=full('mdhd',0,zeros(8),u32(scale),u32(t),u16(0x55c4),zeros(2));
 const hdlr=full('hdlr',0,zeros(4),B('vide'),zeros(12),B('Vancouver landscapes\0'));
 const vmhd=full('vmhd',1,zeros(8)),dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
 const avc1=box('avc1',zeros(6),u16(1),zeros(16),u16(w),u16(h),u32(72*65536),u32(72*65536),zeros(4),u16(1),zeros(32),u16(24),u16(65535),box('avcC',avcc));
 const keys=frames.flatMap((f,i)=>f.key?[u32(i+1)]:[]);
 const sampleTable=box('stbl',full('stsd',0,u32(1),avc1),full('stts',0,u32(1),u32(frames.length),u32(1000)),
    full('stss',0,u32(keys.length),...keys),full('stsc',0,u32(1),u32(1),u32(frames.length),u32(1)),
    full('stsz',0,zeros(4),u32(frames.length),...frames.map(f=>u32(f.data.length))),full('stco',0,u32(1),u32(ftyp.length+8)));
 const moov=box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,sampleTable))));
 fs.writeFileSync(out,cat(ftyp,mdat,moov));console.log('video',frames.length,w,h,mdat.length);
}
(async()=>{
 const html=fs.readFileSync('Vancouver-Explorer.html','utf8');
 const test='vancouver-preview-only.html';
 const qa=html.replace('requestAnimationFrame(tick);\n\n}',`window.playLocation=async i=>{
 if(i!==site)await travel(i);
 if(site!==i)throw new Error('Could not load location '+i);
 if(st.special)leaveExtra();
 Object.assign(st,pose(),{t:0,hr:14,season:1,night:0,sun:0,clockSpeed:0,eventTime:0,weather:0});
 if([2,3,9].includes(i))experience.click();
 return [places[i].zh,places[i].en];
};
window.recordLocation=(i,x,time)=>{
 const u=x*x*(3.-2.*x);
 const start=[0,.026,.9,.65,.695,.718,.945,.73,.018,.745][i];
 const yaw=[0,-.069+.145*u,-.074+.15*u,.048-.101*u,-.058+.18*u,.08-.143*u,-.135+.197*u,-.115+.209*u,-.092+.182*u,-.11+.16*u][i];
 const pitch=[0,.057+.019*u,.111-.025*u,.033-.049*u,.06,.017,.047,.063,.051,.047-.059*u][i];
 const hr=[14,14,13.67,15.2,18.19+1.28*u,18.45,15.75,18.22,13,23.5][i];
 const action=st.special;
 const s=action?st.s:Math.min(length,start*length+1.40*time);
 const et=i===3?2.21+time:i===2?1.02+time:time;
 Object.assign(st,{s,yaw,pitch,t:4.3+time,hr,eventTime:et,pace:action?0:.011*Math.sin(time*9.3)});
 timeStep(0);viewer.render(st);return canvas;
};\n\n}`);
 if(!qa.includes('window.playLocation='))throw Error('Renderer hook not found');
 fs.writeFileSync(test,qa);
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-timer-throttling']});
 try{
 const W=1280,H=720,rate=24;
 const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
 const chunks=[];let desc;
 pg.on('pageerror',e=>console.log(e.message?.slice(0,200)));pg.on('console',m=>console.log(m.text().slice(0,420)));
 await pg.exposeFunction('trackPiece',(v,key,data,stamp)=>{
  if(v)desc=B(v,'base64');
  if(chunks.length&&stamp<=chunks.at(-1).stamp)throw Error('frames out of order');
  chunks.push({key,stamp,data:B(data,'base64')});
 });
 await pg.goto(pathToFileURL(path.resolve(test)).href);
 await pg.waitForSelector('#loading',{state:'hidden',timeout:40000});
 const n=await pg.evaluate(async([width,height,rate])=>{
  const base64=d=>{const a=new Uint8Array(d);let bin='';for(let i=0;i<a.length;i+=8192)bin+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(bin)};
  const uploads=[];
  const config={codec:'avc1.420028',width,height,bitrate:6400000,framerate:rate,latencyMode:'realtime',avc:{format:'avc'},hardwareAcceleration:'prefer-software'};
  if(!(await VideoEncoder.isConfigSupported(config)).supported)config.hardwareAcceleration='no-preference';
  const enc=new VideoEncoder({output:(piece,meta)=>{
   const arr=new Uint8Array(piece.byteLength);piece.copyTo(arr);
   uploads.push(window.trackPiece(meta?.decoderConfig?.description?base64(meta.decoderConfig.description):null,piece.type==='key',base64(arr),piece.timestamp))
  },error:e=>console.log('encoder',e.message)});
  enc.configure(config);
  const ts=i=>Math.round(i*1e6/rate),cut=rate*3.5,total=9*cut;
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false}),shade=ctx.createLinearGradient(0,height-139,0,height);
  shade.addColorStop(0,'rgba(1,14,21,0)');shade.addColorStop(1,'rgba(1,14,21,.62)');
  let name=[];
  for(let j=0;j<total;j++){
   const i=1+Math.floor(j/cut),t=j%cut,u=t/(cut-1);
   if(!t){name=await window.playLocation(i);console.log('scene',i,name[0])}
   const src=window.recordLocation(i,u,t/rate);
   ctx.drawImage(src,0,0);
   ctx.save();ctx.fillStyle=shade;ctx.fillRect(0,height-139,width,139);
   ctx.textBaseline='middle';ctx.shadowColor='#152424b8';ctx.shadowBlur=5;
   ctx.fillStyle='#ffdc90';ctx.font='bold 24px "Segoe UI"';ctx.fillText('0'+i,35,height-47);
   ctx.fillStyle='#f7faf6';ctx.font='bold 29px "Microsoft YaHei"';ctx.fillText(name[0],85,height-49);
   let w=ctx.measureText(name[0]).width;
   ctx.font='22px "Segoe UI"';ctx.fillStyle='#f8faf5';ctx.fillText(name[1],106+w,height-47);
   ctx.restore();
   const frame=new VideoFrame(canvas,{timestamp:ts(j),duration:ts(j+1)-ts(j)});
   enc.encode(frame,{keyFrame:j%cut===0||j%cut===42});frame.close();
   if(enc.encodeQueueSize>3)await new Promise(resolve=>enc.addEventListener('dequeue',resolve,{once:true}));
   if(j%90===0)console.log('render',j)
  }
  await enc.flush();enc.close();await Promise.all(uploads);return total;
 },[W,H,rate]);
 if(n!==chunks.length||!desc)throw Error('frame count mismatch '+chunks.length+' vs '+n);
 const out='Vancouver-Nine.mp4';writeTrack(desc,chunks,W,H,rate,out);
 await pg.goto(pathToFileURL(path.resolve(out)).href);
 console.log(await pg.evaluate(async()=>{
   const vid=document.querySelector('video');vid.pause();
   for(const second of [1,4,8,12,15,18,22,26,30.9]){
     await new Promise((res,rej)=>{vid.onseeked=()=>res();vid.onerror=()=>rej(Error(vid.error.message));vid.currentTime=second})
   }
   return [vid.videoWidth,vid.videoHeight,vid.duration,vid.error]
 }));
 }finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,500));process.exitCode=1})
