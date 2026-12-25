// Captures 270x166 thumbnails (thumbs.json) and 480x270 frames -> 1920x1080 4x4 overview cover for all 16 scenes.
const { chromium } = require('playwright');
const { pathToFileURL } = require('url'), path = require('path'), fs = require('fs');
const OUT_REPO = path.resolve('Vancouver-Trails.jpg');
const OUT_ART = 'C:\\Users\\XCHARGE-2024Q2-LT01\\.gemini\\antigravity\\brain\\a215f5e6-729e-4fc1-8dde-869b94f6b80e\\All-16-Scenes-Overview.jpg';
const EN = ['Lions Gate Bridge', 'Lynn Canyon', 'Deep Cove', 'Grouse Mountain', 'Cypress Mountain', 'Lighthouse Park',
  'English Bay', 'Granville Island', 'Joffre Lakes', 'Garibaldi Lake', 'Panorama Ridge', 'Porteau Cove',
  'Brandywine Falls', 'Stawamus Chief', 'Wedgemount Lake', 'Train Wreck'];
// [idx, sFracOrNegAbs, hr, weather, yaw, clicks, waitMs]  (clicks: 0 normal, 1 spec, 3 camp2, 5 camp4)
const SPECS = [
  [0, -12, 14.5, 0, 0.05, 0, 1100], [1, 0.03, 14.0, 0, -0.02, 0, 900],
  [2, 0.90, 13.7, 0, 0.00, 1, 1200], [3, 0.65, 15.2, 0, 0.00, 1, 1400],
  [4, 0.72, 18.9, 0, 0.03, 0, 900],  [5, 0.72, 18.4, 0, 0.02, 0, 900],
  [6, -55, 22.8, 0, 0.08, 0, 3200], [7, -38, 18.5, 2, 0.55, 0, 1100],
  [8, 0.90, 13.4, 0, 0.00, 0, 900],  [9, 0.83, 23.5, 0, -0.03, 1, 1200],
  [10, 1.0, 14.6, 0, 0.00, 1, 900],  [11, 0.78, 19.9, 0, 0.00, 3, 1100],
  [12, 1.0, 14.2, 0, 0.00, 1, 900],  [13, 1.0, 15.1, 0, 0.00, 1, 900],
  [14, 0.82, 5.65, 0, 0.00, 5, 1100],[15, 0.48, 13.8, 0, 0.00, 1, 900],
];

async function dragYaw(p, yaw) {
  if (!yaw) return;
  await p.mouse.move(960, 540); await p.mouse.down();
  await p.mouse.move(960 - yaw / 0.0036, 540, { steps: 6 }); await p.mouse.up();
}

(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--no-first-run', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve('Vancouver-Explorer.html')).href);
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
  const thumbs = new Array(16), frames = new Array(16);
  for (const [i, sv, hr, w, yaw, clicks, waitMs] of SPECS) {
    if (i !== 0) {
      await p.click('#travel'); await p.click(`[data-go="${i}"]`);
      await p.waitForSelector('#loading', { state: 'hidden', timeout: 90000 });
    }
    await p.locator('#path').evaluate((el, v) => {
      el.value = v < 0 ? Math.min(+el.max, -v) : +el.max * v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, sv);
    for (let c = 0; c < clicks; c++) { await p.click('#experience'); await p.waitForTimeout(220); }
    await p.click('#sun'); await p.waitForSelector('#clock', { state: 'attached' });
    await p.locator('#clock').evaluate((el, h) => { el.value = h; el.dispatchEvent(new Event('input', { bubbles: true })); }, hr);
    await p.click(`[data-name="weather"][data-set="${w}"]`);
    await p.click('#resume');
    await dragYaw(p, yaw);
    await p.addStyleTag({ content: 'body *{visibility:hidden!important} #game,#precip{visibility:visible!important}' });
    await p.waitForTimeout(waitMs);
    const shot = await p.screenshot({ type: 'jpeg', quality: 95 });
    const res = await p.evaluate(async b64 => {
      const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode();
      const mk = (tw, th, sx, sy, sw, sh, q) => {
        const c = document.createElement('canvas'); c.width = tw; c.height = th;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        g.drawImage(im, sx, sy, sw, sh, 0, 0, tw, th); return c.toDataURL('image/jpeg', q);
      };
      return [mk(270, 166, 82, 0, 1756, 1080, 0.86), mk(480, 270, 0, 0, 1920, 1080, 0.92)];
    }, shot.toString('base64'));
    thumbs[i] = res[0]; frames[i] = res[1];
    await p.evaluate(() => document.querySelectorAll('style').forEach(x => { if (x.textContent.includes('visibility:hidden!important')) x.remove(); }));
    console.log('scene', String(i).padStart(2, '0'), EN[i], 'thumb', res[0].length);
  }
  fs.writeFileSync('thumbs.json', JSON.stringify(thumbs));
  const grid = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const cells = frames.map((src, i) => `<div style="position:relative;width:480px;height:270px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)"><img src="${src}" style="width:480px;height:270px;display:block"><div style="position:absolute;inset:auto 0 0 0;height:68px;background:linear-gradient(transparent,rgba(4,12,18,.84));display:flex;align-items:flex-end;padding:0 12px 10px;box-sizing:border-box;gap:8px;font-family:'Segoe UI',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.9)"><b style="color:#ffdc90;font-size:16px;letter-spacing:.5px">${String(i + 1).padStart(2, '0')}</b><span style="color:#94a3b8;font-size:15px">·</span><span style="color:#f8fafc;font-size:15px;font-weight:600;letter-spacing:.2px">${EN[i]}</span></div></div>`).join('');
  await grid.setContent(`<!doctype html><html><body style="margin:0;background:#081016;display:grid;grid-template-columns:repeat(4,480px);grid-template-rows:repeat(4,270px);width:1920px;height:1080px;overflow:hidden">${cells}</body></html>`);
  await grid.waitForTimeout(300);
  const jpg = await grid.screenshot({ type: 'jpeg', quality: 92 });
  fs.writeFileSync(OUT_REPO, jpg); fs.writeFileSync(OUT_ART, jpg);
  console.log('SAVED 4x4', jpg.length, 'bytes | errs:', JSON.stringify(errs));
  await b.close();
})().catch(e => { console.error('FAIL:', e); process.exitCode = 1; });
