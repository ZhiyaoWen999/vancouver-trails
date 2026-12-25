// 4K-SSAA (3840x2160 -> 1920x1080 @ 30fps) H.264 High Profile CABAC + 192kbps AAC-LC faststart master renderer.
const fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const { writeFaststartMp4 } = require('./mp4-mux.cjs');
const { chromium } = require(require.resolve('playwright', {
  paths: [process.cwd(), 'C:/Users/XCHARGE-2024Q2-LT01/Documents/Codex/2026-12-22/new-chat-6/work/node_modules']
}));
const B = Buffer.from.bind(Buffer);
const GPU_ARGS = ['--no-first-run', '--disable-background-timer-throttling', '--ignore-gpu-blocklist'];
const BITRATE = Number(process.env.TRAIL_BITRATE || 9600000);

(async () => {
  const html = fs.readFileSync('Vancouver-Explorer.html', 'utf8');
  const test = '_tmp_trails_hd.html';
  const qa = html.replace(/requestAnimationFrame\(tick\);\r?\n\r?\n\}/, `let compose,offline;
window.initMix=seconds=>{offline=new OfflineAudioContext(2,48000*seconds,48000);compose=createSoundscape(offline,offline.destination)};
window.listen=async()=>{const a=await offline.startRendering();console.log('sound cues',JSON.stringify(compose.stats));return a};
window.playLocation=async i=>{
 if(i!==site)await travel(i);
 if(site!==i)throw new Error('Could not load location '+i);
 if(st.special)leaveExtra();
 Object.assign(st,pose(),{t:0,hr:14,season:1,night:0,sun:0,clockSpeed:0,eventTime:0,weather:0});
 if([2,3,6,7,9].includes(i))experience.click();
 viewer.resize(1920,1080,2);
 return [places[i].zh,i?places[i].en:"Lions Gate Bridge"];
};
window.recordLocation=(i,x,time,now,duration)=>{
 const u=x*x*(3.-2.*x);
 const start=[.024,.026,.9,.65,.695,.718,.945,.73,.018,.745][i];
 const yaw=[-.032+.107*u,-.069+.145*u,-.074+.15*u,.048-.101*u,-.058+.18*u,.08-.143*u,-.135+.197*u,-.115+.209*u,-.092+.182*u,-.11+.16*u][i];
 const pitch=[.048+.019*u,.057+.019*u,.111-.025*u,.033-.049*u,.06,.017,.047,.063,.051,.047-.059*u][i];
 const hr=[14,14,13.67,15.2,18.19+1.28*u,18.26,17.65,16.6,13,23.5][i];
 const action=st.special,s=action?st.s:Math.min(length,start*length+1.40*time);
 const et=i===3?2.21+time:i===2?1.38+time:i===6?5.7+time:time;
 Object.assign(st,{s,yaw,pitch,t:4.3+time,hr,eventTime:et,pace:action?0:.011*Math.sin(time*9.3)});
 timeStep(0);
 compose.update({...st,site,length,pace:1,motion:!action,active:true,volume:.82*Math.min(1,now*7.6,(duration-now)*2.9)},now);
 viewer.resize(1920,1080,2);viewer.render(st);return canvas;
};\n\n}`);
  if (!qa.includes('window.playLocation=')) throw Error('Renderer hook not found');
  fs.writeFileSync(test, qa);
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: GPU_ARGS });
  try {
    const W = 1920, H = 1080, rate = 30;
    const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const chunks = [], audio = []; let desc = null, aacAsc = null;
    pg.on('pageerror', e => console.log('[ERR]', e.message?.slice(0, 240)));
    pg.on('console', m => { const t = m.text(); if (m.type() === 'error' || /scene |sound cues|Peak|fallback|encoder|render /.test(t)) console.log(t.slice(0, 320)); });
    await pg.exposeFunction('trackPiece', (v, key, data, stamp) => {
      if (v) desc = B(v, 'base64');
      if (chunks.length && stamp <= chunks.at(-1).stamp) console.log('warn non-monotonic ts', stamp, chunks.at(-1).stamp);
      chunks.push({ key, stamp, data: B(data, 'base64') });
    });
    await pg.exposeFunction('audioDone', (asc, list) => { if (asc) aacAsc = B(asc, 'base64'); for (const p of list) audio.push(B(p, 'base64')); });
    await pg.goto(pathToFileURL(path.resolve(test)).href);
    await pg.waitForSelector('#loading', { state: 'hidden', timeout: 45000 });
    const n = await pg.evaluate(async ([w, h, fps, bitrate, quick]) => {
      const b64 = d => { const a = new Uint8Array(d); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
      let cfg = { codec: 'avc1.64002a', width: w, height: h, bitrate, framerate: fps, latencyMode: 'quality', avc: { format: 'avc' }, hardwareAcceleration: 'prefer-hardware' };
      if (!(await VideoEncoder.isConfigSupported(cfg)).supported) { cfg = { ...cfg, latencyMode: 'realtime', hardwareAcceleration: 'no-preference' }; console.log('encoder fallback'); }
      const uploads = [];
      const enc = new VideoEncoder({ output: (pc, meta) => {
        const arr = new Uint8Array(pc.byteLength); pc.copyTo(arr);
        uploads.push(window.trackPiece(meta?.decoderConfig?.description ? b64(meta.decoderConfig.description) : null, pc.type === 'key', b64(arr), pc.timestamp));
      }, error: e => console.log('encoder err', e.message) });
      enc.configure(cfg);
      const ts = i => Math.round(i * 1e6 / fps), cut = quick ? 15 : fps * 3.5, total = 10 * cut;
      window.initMix(total / fps);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { alpha: false }); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const shade = ctx.createLinearGradient(0, h - 208, 0, h); shade.addColorStop(0, 'rgba(1,14,21,0)'); shade.addColorStop(1, 'rgba(1,14,21,.64)');
      let name = [];
      for (let j = 0; j < total; j++) {
        const i = Math.floor(j / cut), t = j % cut, u = t / (cut - 1);
        if (!t) { name = await window.playLocation(i); console.log('scene', i, name[0]); }
        ctx.drawImage(window.recordLocation(i, u, t / fps, j / fps, total / fps), 0, 0, w, h);
        ctx.save(); ctx.fillStyle = shade; ctx.fillRect(0, h - 208, w, 208);
        ctx.textBaseline = 'middle'; ctx.shadowColor = '#152424b8'; ctx.shadowBlur = 8;
        ctx.fillStyle = '#ffdc90'; ctx.font = 'bold 36px "Segoe UI"'; ctx.fillText(String(i + 1).padStart(2, '0'), 52, h - 70);
        ctx.fillStyle = '#f7faf6'; ctx.font = 'bold 43px "Microsoft YaHei"'; ctx.fillText(name[0], 126, h - 73);
        const tw = ctx.measureText(name[0]).width; ctx.font = '33px "Segoe UI"'; ctx.fillStyle = '#f8faf5'; ctx.fillText(name[1], 158 + tw, h - 70);
        ctx.restore();
        const frame = new VideoFrame(cv, { timestamp: ts(j), duration: ts(j + 1) - ts(j) });
        enc.encode(frame, { keyFrame: t === 0 || t === 52 }); frame.close();
        if (enc.encodeQueueSize > 3) await new Promise(r => enc.addEventListener('dequeue', r, { once: true }));
        if (j % 150 === 0) console.log('render', j, '/', total);
      }
      await enc.flush(); enc.close(); await Promise.all(uploads);
      const af = await window.listen(), pkts = []; let asc = null;
      const ae = new AudioEncoder({ output: (ck, meta) => {
        if (meta?.decoderConfig?.description && !asc) asc = b64(meta.decoderConfig.description);
        const arr = new Uint8Array(ck.byteLength); ck.copyTo(arr); pkts.push(b64(arr));
      }, error: e => console.log('audio err', e.message) });
      ae.configure({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 });
      const l = af.getChannelData(0), r = af.getChannelData(1); let peak = 0, pwr = 0;
      for (let k = 0; k < af.length; k += 1024) {
        const take = Math.min(1024, af.length - k), buf = new Float32Array(take * 2);
        buf.set(l.subarray(k, k + take)); buf.set(r.subarray(k, k + take), take);
        for (let v of buf) { peak = Math.max(peak, Math.abs(v)); pwr += v * v; }
        const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: take, numberOfChannels: 2, timestamp: Math.round(k * 1e6 / 48000), data: buf });
        ae.encode(ad); ad.close();
      }
      await ae.flush(); ae.close(); console.log('Peak', peak.toFixed(4), 'RMS', Math.sqrt(pwr / (af.length * 2)).toFixed(4), 'AAC', pkts.length);
      if (peak >= 0.99 || peak < 0.005) throw Error('invalid sound peak ' + peak);
      await window.audioDone(asc, pkts); return total;
    }, [W, H, rate, BITRATE, !!process.env.QUICK_CLIP]);
    if (n !== chunks.length || !desc) throw Error('frame mismatch ' + chunks.length + ' vs ' + n);
    const out = process.env.QUICK_CLIP ? 'test-clip.mp4' : 'Vancouver-Trails.mp4';
    const mux = writeFaststartMp4(desc, chunks, aacAsc, audio, W, H, rate, out);
    console.log('Muxed', out, mux);
    await pg.goto(pathToFileURL(path.resolve(out)).href);
    console.log('playback', await pg.evaluate(async () => {
      const v = document.querySelector('video'); v.muted = true; v.pause();
      if (v.readyState < 1) await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(Error(v.error?.message || 'load')); });
      for (const s of [.02, .12, .22, .32, .42, .52, .62, .72, .82, .96].map(k => v.duration * k))
        await new Promise((res, rej) => { v.onseeked = res; v.onerror = () => rej(Error(v.error?.message || 'seek')); v.currentTime = s; });
      return [v.videoWidth, v.videoHeight, v.duration, v.error];
    }));
    const probe = await b.newPage();
    console.log('sound decoded', await probe.evaluate(async data => {
      const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
      const a = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(bytes.buffer);
      const ch = a.getChannelData(0); let pk = 0; for (let i = 0; i < ch.length; i++) pk = Math.max(pk, Math.abs(ch[i]));
      if (!Number.isFinite(pk) || pk < 0.001 || a.numberOfChannels !== 2) throw Error('bad audio');
      return [a.duration, a.numberOfChannels, pk];
    }, fs.readFileSync(out).toString('base64')));
  } finally { await b.close(); if (fs.existsSync(test)) fs.unlinkSync(test); }
})().catch(e => { console.error('FILM FAIL:', e); process.exitCode = 1; });
