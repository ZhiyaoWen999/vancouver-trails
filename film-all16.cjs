// 51.2s 1920x1080@30fps (4K SSAA) hardware WebCodecs showcase: all 16 scenes (0..15).
const fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const { writeFaststartMp4 } = require('./mp4-mux.cjs');
const { chromium } = require('playwright');
const B = Buffer.from.bind(Buffer);
const OUT = process.argv[2] || 'C:\\Users\\XCHARGE-2024Q2-LT01\\.gemini\\antigravity\\brain\\a215f5e6-729e-4fc1-8dde-869b94f6b80e\\Vancouver-Trails-All-16-Scenes.mp4';
const COPY_OUT = path.resolve('Vancouver-Trails.mp4');
const GPU_ARGS = ['--no-first-run', '--disable-background-timer-throttling', '--ignore-gpu-blocklist'];
const LIST = Array.from({ length: 16 }, (_, i) => i);
const TAGS = [
  'Vancouver · Seawall Bike · 3 m', 'North Vancouver · Suspension Bridge', 'North Vancouver · Sea Kayak · Indian Arm',
  'North Vancouver · Skyride Gondola · 1,100 m', 'West Vancouver · Sunset Overlook · City Lights', 'West Vancouver · Point Atkinson Beacon · Dusk',
  'Vancouver · Celebration of Light Fireworks', 'Vancouver · Wet Bricks · SkyTrain · Science World', 'Pemberton East · Glacial Lakes · 1,212 m',
  'Garibaldi Park · Camp & Stars · 1,465 m', 'Garibaldi Park · Alpine Summit · 2,104 m', 'Howe Sound · Waterfront Campfire · Dusk',
  'South of Whistler · 70 m Basalt Waterfall', 'Squamish · 551 m Granite Dome · Howe Sound', 'Garibaldi North · Glacier Camp · 1,859 m Alpenglow',
  'Whistler · Cheakamus Forest · Mural Boxcars'
];
const HOOK = `let compose,offline;
window.initMix=sec=>{offline=new OfflineAudioContext(2,48000*sec,48000);compose=createSoundscape(offline,offline.destination)};
window.listen=async()=>offline.startRendering();
window.playAll=async i=>{
 if(i!==site)await travel(i);
 if(site!==i)throw Error('Could not load scene '+i);
 if(st.special)leaveExtra();
 Object.assign(st,pose(),{t:0,hr:14,season:1,night:0,sun:0,clockSpeed:0,eventTime:0,weather:0,bike:i===0});
 if([2,3,9,10,11,12,13,14,15].includes(i))experience.click();
 if(i===0){st.s=6;st.hr=15.2;st.weather=0;st.yaw=0.04;st.bike=true;}
 if(i===6){st.s=55;st.hr=22.8;st.weather=0;st.yaw=0.08;}
 if(i===7){st.s=38;st.hr=18.5;st.weather=2;st.yaw=0.55;}
 if(i===11){viewer.area?.camp()?.set?.(2,0);st.hr=19.9;}
 if(i===14){viewer.area?.camp()?.set?.(4,0);st.hr=5.65;}
 timeStep(0);viewer.resize(1920,1080,2);
 return i===0?'Lions Gate Bridge':places[i].en;
};
window.recAll=(i,u,time,now,dur)=>{
 const e=u*u*(3.-2.*u),walk=![2,3,6,9,10,11,12,13,14,15].includes(i);
 let s=st.s,yaw=0,pitch=0.04,hr=14,t=4.3+time,et=time;
 if(i===0){s=6+26*e;yaw=0.04+0.12*e;pitch=0.05;hr=15.2;t=time;}
 else if(i===1){s=Math.min(length,.026*length+1.4*time);yaw=-.069+.145*e;pitch=.057+.019*e;hr=14;}
 else if(i===2){yaw=-.074+.15*e;pitch=.111-.025*e;hr=13.67;et=1.38+time;}
 else if(i===3){yaw=.048-.101*e;pitch=.033-.049*e;hr=15.2;et=2.21+time;}
 else if(i===4){s=Math.min(length,.695*length+1.4*time);yaw=-.058+.18*e;pitch=.06;hr=18.19+1.28*e;}
 else if(i===5){s=Math.min(length,.718*length+1.4*time);yaw=.08-.143*e;pitch=.017;hr=18.26;}
 else if(i===6){yaw=.08-.06*e;pitch=.04+.03*e;hr=22.8;t=1.8+time;}
 else if(i===7){s=38+16*e;yaw=.55+.12*e;pitch=.04;hr=18.5;t=1.5+time;}
 else if(i===8){s=Math.min(length,.018*length+1.4*time);yaw=-.092+.182*e;pitch=.051;hr=13;}
 else if(i===9){yaw=-.11+.16*e;pitch=.047-.059*e;hr=23.5;}
 else if(i===10){yaw=-.16+.30*e;pitch=.02+.03*e;hr=14.6;}
 else if(i===11){yaw=-.08+.18*e;pitch=.04;hr=19.9;}
 else if(i===12){yaw=-.06+.14*e;pitch=.02+.02*e;hr=14.2;t=3+time;}
 else if(i===13){yaw=-.18+.36*e;pitch=.02;hr=15.1;}
 else if(i===14){yaw=-.10+.20*e;pitch=.04+.02*e;hr=5.65;}
 else if(i===15){yaw=-.07+.15*e;pitch=.03;hr=13.8;}
 Object.assign(st,{s,yaw,pitch,t,hr,eventTime:et,pace:i===0?Math.sin(time*6.8)*.019:walk?.011*Math.sin(time*9.3):0});
 timeStep(0);
 compose.update({...st,site,length,pace:i===0?3.3:1,motion:walk,active:true,volume:.82*Math.min(1,now*7,(dur-now)*2.5)},now);
 viewer.resize(1920,1080,2);viewer.render(st);
 return {canvas,weather:st.weather,t:st.t};
};\n\n}`;
(async () => {
  const html = fs.readFileSync('Vancouver-Explorer.html', 'utf8'), test = '_tmp_all16_hd.html';
  const qa = html.replace(/requestAnimationFrame\(tick\);\r?\n\r?\n\}/, HOOK);
  if (!qa.includes('window.playAll=')) throw Error('hook missing');
  fs.writeFileSync(test, qa);
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: GPU_ARGS });
  try {
    const W = 1920, H = 1080, fps = 30, cut = 96, bitrate = 8200000;
    const pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const chunks = [], audio = []; let desc = null, aacAsc = null;
    pg.on('pageerror', e => console.log('[ERR]', e.message));
    pg.on('console', m => { const t = m.text(); if (m.type() === 'error' || /scene |Peak |enc |render /.test(t)) console.log(t.slice(0, 260)); });
    await pg.exposeFunction('trackPiece', (v, key, data) => { if (v) desc = B(v, 'base64'); chunks.push({ key, data: B(data, 'base64') }); });
    await pg.exposeFunction('audioDone', (asc, list) => { if (asc) aacAsc = B(asc, 'base64'); list.forEach(p => audio.push(B(p, 'base64'))); });
    await pg.goto(pathToFileURL(path.resolve(test)).href);
    await pg.waitForSelector('#loading', { state: 'hidden', timeout: 60000 });
    const stats = await pg.evaluate(async ([w, h, fps, cut, bitrate, list, tags]) => {
      const total = list.length * cut, b64 = d => { const a = new Uint8Array(d); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
      let cfg = { codec: 'avc1.64002a', width: w, height: h, bitrate, framerate: fps, latencyMode: 'quality', avc: { format: 'avc' }, hardwareAcceleration: 'prefer-hardware' };
      if (!(await VideoEncoder.isConfigSupported(cfg)).supported) cfg = { ...cfg, latencyMode: 'realtime', hardwareAcceleration: 'no-preference' };
      const up = [], enc = new VideoEncoder({ output: (pc, m) => { const arr = new Uint8Array(pc.byteLength); pc.copyTo(arr); up.push(window.trackPiece(m?.decoderConfig?.description ? b64(m.decoderConfig.description) : null, pc.type === 'key', b64(arr))); }, error: e => console.log('enc err', e.message) });
      enc.configure(cfg); window.initMix(total / fps);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { alpha: false }); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const sh = ctx.createLinearGradient(0, h - 220, 0, h); sh.addColorStop(0, 'rgba(1,14,21,0)'); sh.addColorStop(1, 'rgba(1,14,21,.72)');
      let title = '';
      for (let j = 0; j < total; j++) {
        const k = Math.floor(j / cut), t = j % cut, idx = list[k], u = t / (cut - 1);
        if (!t) { title = await window.playAll(idx); console.log('scene', idx, title); }
        const fr = window.recAll(idx, u, t / fps, j / fps, total / fps); ctx.drawImage(fr.canvas, 0, 0, w, h);
        if (fr.weather === 2) {
          ctx.save(); ctx.strokeStyle = 'rgba(215,234,246,.34)'; ctx.lineWidth = 1.4; ctx.beginPath();
          for (let q = 1; q <= 420; q++) { const r = .45 + .7 * ((q * 39.617) % 1), x = ((q * 48.2 + Math.sin(fr.t * .8 + q) * 18 + fr.t * 145) % (w + 60)) - 30, y = (q * 61.73 + fr.t * 820 * r) % (h + 30) - 21; ctx.moveTo(x, y); ctx.lineTo(x + 2 * r, y + 14 * r); }
          ctx.stroke(); ctx.restore();
        }
        ctx.save(); ctx.fillStyle = sh; ctx.fillRect(0, h - 220, w, 220); ctx.textBaseline = 'middle'; ctx.shadowColor = '#08141ac0'; ctx.shadowBlur = 9;
        ctx.fillStyle = '#ffdc90'; ctx.font = 'bold 38px "Segoe UI"'; ctx.fillText(String(k + 1).padStart(2, '0'), 54, h - 86);
        ctx.fillStyle = '#f8faf8'; ctx.font = 'bold 42px "Segoe UI"'; ctx.fillText(title, 120, h - 88);
        ctx.font = '24px "Segoe UI"'; ctx.fillStyle = '#cbd5e1'; ctx.fillText(tags[idx], 120, h - 46);
        if (j <= 54) {
          const al = j < 40 ? 1 : Math.max(0, (55 - j) / 15), txt = 'Vancouver Trails · 16 Real-Terrain Locations across Vancouver & BC';
          ctx.globalAlpha = al; ctx.shadowBlur = 0; ctx.font = '600 24px "Segoe UI"'; const bw = ctx.measureText(txt).width + 44;
          ctx.fillStyle = 'rgba(7,20,28,.72)'; ctx.fillRect(46, 38, bw, 52); ctx.fillStyle = '#ffdc90'; ctx.fillRect(46, 38, 5, 52);
          ctx.fillStyle = '#f8fafc'; ctx.fillText(txt, 70, 64);
        }
        ctx.restore();
        const vf = new VideoFrame(cv, { timestamp: Math.round(j * 1e6 / fps), duration: Math.round(1e6 / fps) });
        enc.encode(vf, { keyFrame: t === 0 || t === 48 }); vf.close();
        if (enc.encodeQueueSize > 3) await new Promise(r => enc.addEventListener('dequeue', r, { once: true }));
        if (j % 240 === 0) console.log('render', j, '/', total);
      }
      await enc.flush(); enc.close(); await Promise.all(up);
      const af = await window.listen(), pkts = []; let asc = null;
      const ae = new AudioEncoder({ output: (ck, m) => { if (m?.decoderConfig?.description && !asc) asc = b64(m.decoderConfig.description); const arr = new Uint8Array(ck.byteLength); ck.copyTo(arr); pkts.push(b64(arr)); }, error: e => console.log('aerr', e.message) });
      ae.configure({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 });
      const l = af.getChannelData(0), r = af.getChannelData(1); let peak = 0, pwr = 0;
      for (let k = 0; k < af.length; k += 1024) {
        const take = Math.min(1024, af.length - k), buf = new Float32Array(take * 2); buf.set(l.subarray(k, k + take)); buf.set(r.subarray(k, k + take), take);
        for (const v of buf) { peak = Math.max(peak, Math.abs(v)); pwr += v * v; }
        const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: take, numberOfChannels: 2, timestamp: Math.round(k * 1e6 / 48000), data: buf }); ae.encode(ad); ad.close();
      }
      await ae.flush(); ae.close(); const rms = Math.sqrt(pwr / (af.length * 2));
      console.log('Peak', peak.toFixed(4), 'RMS', rms.toFixed(4), 'AAC', pkts.length);
      if (peak >= 0.99 || peak < 0.005) throw Error('invalid sound peak ' + peak);
      await window.audioDone(asc, pkts); return { total, peak: +peak.toFixed(4), rms: +rms.toFixed(4), aac: pkts.length };
    }, [W, H, fps, cut, bitrate, LIST, TAGS]);
    if (stats.total !== chunks.length || !desc) throw Error('frame mismatch ' + chunks.length + ' vs ' + stats.total);
    const mux = writeFaststartMp4(desc, chunks, aacAsc, audio, W, H, fps, OUT);
    fs.copyFileSync(OUT, COPY_OUT);
    console.log('Muxed', OUT, mux, 'audio', stats, 'copied', COPY_OUT);
    await pg.goto(pathToFileURL(path.resolve(OUT)).href);
    console.log('playback', await pg.evaluate(async () => {
      const v = document.querySelector('video'); v.muted = true; v.pause();
      if (v.readyState < 1) await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(Error('load')); });
      for (const s of [.02, .12, .24, .36, .48, .60, .72, .84, .96].map(k => v.duration * k)) await new Promise((res, rej) => { v.onseeked = res; v.onerror = () => rej(Error('seek')); v.currentTime = s; });
      return [v.videoWidth, v.videoHeight, v.duration, v.error];
    }));
  } finally { await b.close(); if (fs.existsSync(test)) fs.unlinkSync(test); }
})().catch(e => { console.error('FAIL:', e); process.exitCode = 1; });
