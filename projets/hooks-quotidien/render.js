// usage: node render.js v1 out.mp4 [fromSec toSec step]  (step => stills mode)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [v, out, a, b, step] = process.argv.slice(2);
  const data = Object.assign({}, JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'))), JSON.parse(fs.existsSync(path.join(__dirname, 'data2.json')) ? fs.readFileSync(path.join(__dirname, 'data2.json')) : '{}'), JSON.parse(fs.existsSync(path.join(__dirname, 'data3.json')) ? fs.readFileSync(path.join(__dirname, 'data3.json')) : '{}'), JSON.parse(fs.existsSync(path.join(__dirname, 'data4.json')) ? fs.readFileSync(path.join(__dirname, 'data4.json')) : '{}'), JSON.parse(fs.existsSync(path.join(__dirname, 'data5.json')) ? fs.readFileSync(path.join(__dirname, 'data5.json')) : '{}'))[v];
  const FPS = 30;
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.evaluate(() => document.fonts.load('900 50px "Inter Display"'));
  await page.evaluate(() => Promise.all(['800', '700', '500'].map(w => document.fonts.load(w + ' 50px "Inter Display"'))));
  const info = await page.evaluate(({ v, data }) => {
    ENG.setup();
    const N10 = +v.slice(1) >= 10; const pads = data.durs.map((_, i) => i === 0 ? .15 : (N10 ? .45 : .3));
    return ENG.buildTimeline({ scenes: SCENES[v], durs: data.durs, words: data.words, pads, voOffset: .05, tail: N10 ? 2.2 : 1.6, lead: N10 ? .12 : ((+v.slice(1) >= 4) ? .55 : 0) });
  }, { v, data });
  fs.writeFileSync(out + '.timeline.json', JSON.stringify(info));
  const total = info.total;
  if (step) {
    let i = 0;
    for (let t = +a; t <= +b; t += +step) {
      const url = await page.evaluate(f => { ENG.renderFrame(f, 30); return document.getElementById('c').toDataURL('image/jpeg', .85); }, Math.round(t * FPS));
      fs.writeFileSync(`${out}_${String(i++).padStart(3, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    }
    await browser.close(); return;
  }
  const N = Math.ceil(total * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
  for (let f = 0; f < N; f++) {
    const url = await page.evaluate(f => { ENG.renderFrame(f, 30); return document.getElementById('c').toDataURL('image/jpeg', .93); }, f);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(v, f, '/', N);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done', out, total);
})();
