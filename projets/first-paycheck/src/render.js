// usage: node render.js <audioDir> <outDir> [--stills t1,t2,...] [--from F --to F]
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const [audioDir, outDir] = args;
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const { frame, setLines } = require(path.resolve(opt('--scene') || path.join(__dirname, 'scene.js')));
const TL = JSON.parse(fs.readFileSync(opt('--tl') || path.join(__dirname, 'timeline.json'), 'utf8'));
const DUR = +(opt('--dur') || TL.duration);
setLines(JSON.parse(fs.readFileSync(path.join(audioDir, 'lines.json'), 'utf8')), TL.fps);
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;background:#000"><div id="r"></div></body></html>`);
  const shoot = async (t, file) => {
    await page.evaluate(s => { document.getElementById('r').innerHTML = s; }, frame(t, TL));
    await page.screenshot({ path: file, type: 'jpeg', quality: 90 });
  };
  const stills = opt('--stills');
  if (stills) {
    for (const t of stills.split(',').map(Number)) await shoot(t, path.join(outDir, `still_${t.toFixed(2)}.jpg`));
  } else {
    const total = Math.round(DUR * TL.fps);
    const from = +(opt('--from') ?? 0), to = Math.min(+(opt('--to') ?? total), total);
    for (let f = from; f < to; f++) await shoot(f / TL.fps, path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`));
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
