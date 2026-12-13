// node render.js out.mp4            -> vidéo muette 1080×1920 30 i/s (H.264)
// node render.js out.mp4 a b        -> extrait de a à b secondes
// node render.js prefix a b step    -> images fixes (vérification)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [out, a, b, step] = process.argv.slice(2);
  const cues = JSON.parse(fs.readFileSync(path.join(__dirname, 'cues.json')));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.addInitScript(c => { window.CUES = c; }, cues);
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.evaluate(() => Promise.all(['900', '800', '700', '600', '500'].map(w => document.fonts.load(w + ' 50px "Inter Display"'))));
  await page.evaluate(() => ENG.setup());
  const FPS = cues.fps, grab = async f => {
    const url = await page.evaluate(f => { ENG.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', .94); }, f);
    return Buffer.from(url.split(',')[1], 'base64');
  };
  if (step) {
    let i = 0;
    for (let t = +a; t <= +b + 1e-6; t += +step) fs.writeFileSync(`${out}_${String(i++).padStart(3, '0')}_${t.toFixed(2)}.jpg`, await grab(Math.round(t * FPS)));
    await browser.close(); return;
  }
  const f0 = a ? Math.round(+a * FPS) : 0, f1 = b ? Math.round(+b * FPS) : Math.round(cues.total * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out]);
  for (let f = f0; f < f1; f++) {
    const buf = await grab(f);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log('image', f, '/', f1);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); console.log('ok', out);
})();
