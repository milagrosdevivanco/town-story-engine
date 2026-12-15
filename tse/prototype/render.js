// node render.js out.mp4 [seconds=5] [fps=30] [workers=1] [extra query]
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const [OUT = 'out.mp4', SEC = '5', FPS = '30', WORKERS = '1', Q = ''] = process.argv.slice(2);
const N = Math.round(+SEC * +FPS), fps = +FPS, workers = +WORKERS;
const ROOTS = { '/three/': path.join(__dirname, '../web/vendor/three/'), '/assets/': path.join(__dirname, '../../assets/') };
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let f = u === '/' ? path.join(__dirname, 'scene.html') : null;
  for (const k in ROOTS) if (u.startsWith(k)) f = path.join(ROOTS[k], u.slice(k.length));
  if (!f || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);

(async () => {
  const port = srv.address().port;
  const T0 = Date.now();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pages = []; const browsers=[browser];
  for (let w = 0; w < workers; w++) {
    const bb = w ? await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] }) : browser; if (w) browsers.push(bb); const p = await bb.newPage();
    p.on('console', m => m.type() === 'error' && console.log('page:', m.text()));
    p.on('pageerror', e => console.log('pageerror:', e.message));
    await p.goto(`http://127.0.0.1:${port}/?${Q}`); await p.evaluate(() => window.ready); pages.push(p);
  }
  const tLoad = Date.now() - T0;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = new Array(N); let next = 0, written = 0; const stats = [];
  const flush = () => { while (frames[written]) { ff.stdin.write(frames[written]); frames[written] = 1; written++; } };
  const T1 = Date.now();
  await Promise.all(pages.map(async p => {
    while (next < N) {
      const i = next++;
      const r = await p.evaluate(([i, fps]) => window.renderFrame(i, fps, 0.95), [i, fps]);
      stats.push(r.render, r.encode); frames[i] = Buffer.from(r.data, 'base64'); flush();
    }
  }));
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  const tFrames = Date.now() - T1;
  const rend = stats.filter((_, k) => k % 2 === 0), enc = stats.filter((_, k) => k % 2 === 1);
  const avg = a => (a.reduce((s, x) => s + x, 0) / a.length).toFixed(1);
  console.log(JSON.stringify({ out: OUT, frames: N, workers, query: Q, load_s: tLoad / 1000, frames_and_encode_s: tFrames / 1000,
    wall_ms_per_frame: (tFrames / N).toFixed(1), gl_render_ms_avg: avg(rend), gl_render_ms_max: Math.max(...rend).toFixed(1), jpeg_ms_avg: avg(enc),
    total_s: (Date.now() - T0) / 1000 }));
  for (const b of browsers) await b.close(); srv.close();
})();
