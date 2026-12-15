// Shot-based, resumable renderer.  node tse/render_shots.js <bake.json> [--res 1080x1920] [--workers 4] [--shots 3,4] [--frames 0-59] [--q 0.93] [--out video.mp4] [--keep-going]
// Frames -> <bake dir>/frames_<res>/NNNNN.jpg (saved as soon as drawn). manifest.json keeps a hash per shot (= camera cut): if the shot's frames,
// extras or engine files change only that shot is re-rendered; unchanged shots are skipped (resume after any interruption).
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : (A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true); };
const BAKE = path.resolve(A[0]), RES = arg('res', '1080x1920'), [W, H] = RES.split('x').map(Number), WORKERS = +arg('workers', 4), Q = +arg('q', 0.93);
const TSE = __dirname, REPO = path.dirname(TSE), dir = path.join(path.dirname(BAKE), 'frames_' + RES); fs.mkdirSync(dir, { recursive: true });
const bake = JSON.parse(fs.readFileSync(BAKE)), N = bake.frames.length, FPS = bake.fps;
const ENG = ['rig.js', 'sets.js', 'engine.js'].map(f => fs.readFileSync(path.join(TSE, 'web', f))).join('');
const shots = []; bake.frames.forEach((f, i) => { if (!shots.length || shots[shots.length - 1].cut !== f.cut) shots.push({ cut: f.cut, a: i, b: i + 1 }); else shots[shots.length - 1].b = i + 1; });
const hashOf = (s) => crypto.createHash('sha1').update(ENG).update(JSON.stringify(bake.extras || {})).update(JSON.stringify(bake.frames.slice(s.a, s.b))).update(JSON.stringify(bake.actors)).update(RES + Q).digest('hex').slice(0, 12);
const mf = path.join(dir, 'manifest.json'), man = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {};
const file = (i) => path.join(dir, String(i).padStart(5, '0') + '.jpg');
let want = shots.map((s, k) => ({ ...s, k, h: hashOf(s) }));
const only = arg('shots', null); if (only && only !== true) { const set = new Set(only.split(',').map(Number)); want = want.filter(s => set.has(s.k)); }
let todo = [];
for (const s of want) { const same = man[s.k] && man[s.k].h === s.h; for (let i = s.a; i < s.b; i++) { if (!same && fs.existsSync(file(i))) fs.unlinkSync(file(i)); if (!fs.existsSync(file(i))) todo.push(i); } }
const pick = arg('pick', null); if (pick && pick !== true) { const P = new Set(pick.split(',').map(Number)); todo = Array.from(P).filter(i => i < N && !fs.existsSync(file(i))); }
const fr = arg('frames', null); if (fr && fr !== true) { const [a, b] = fr.split('-').map(Number); todo = todo.filter(i => i >= a && i <= b); }
console.log(`shots=${shots.length} frames=${N} to render=${todo.length} (res ${RES}, ${WORKERS} browsers)`);

const ROOTS = { '/web/': path.join(TSE, 'web/'), '/work/': path.join(TSE, 'work/'), '/assets/': path.join(REPO, 'assets/') };
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const srv = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); let f = null; if (u === '/player.html') f = path.join(TSE, 'web/player.html'); for (const k in ROOTS) if (u.startsWith(k)) f = path.join(ROOTS[k], u.slice(k.length));
  if (u === '/bake.json') f = BAKE; if (!f || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); }).listen(0);
const port = () => srv.address().port;

async function launch() { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('pageerror:', e.message)); p.on('console', m => m.type() === 'error' && console.log('page:', m.text().slice(0, 200)));
  await p.goto(`http://127.0.0.1:${port()}/player.html?w=${W}&h=${H}`); await p.evaluate((u) => window.init(u), '/bake.json'); return { b, p }; }

(async () => {
  const t0 = Date.now(); let done = 0, fails = 0; const times = [];
  if (todo.length) {
    const q = todo.slice();
    await Promise.all(Array.from({ length: Math.min(WORKERS, q.length) }, async () => {
      let w = await launch();
      while (q.length) {
        const i = q.shift(); let ok = false;
        for (let a = 0; a < 3 && !ok; a++) { try { const r = await w.p.evaluate(([i, q]) => window.renderFrame(i, q), [i, Q]); fs.writeFileSync(file(i), Buffer.from(r.data, 'base64')); times.push(r.ms); ok = true; }
          catch (e) { console.log('frame', i, 'retry', a + 1, String(e).slice(0, 120)); try { await w.b.close(); } catch (_) { } w = await launch(); } }
        if (!ok) { fails++; q.push(i); if (fails > 30) throw new Error('too many failures'); }
        else if (++done % 100 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${todo.length} frames, ${(el / done * 1000).toFixed(0)} ms/frame wall, eta ${((todo.length - done) * el / done / 60).toFixed(1)} min`); }
      }
      await w.b.close();
    }));
  }
  for (const s of want) if (Array.from({ length: s.b - s.a }, (_, j) => fs.existsSync(file(s.a + j))).every(Boolean)) man[s.k] = { h: s.h, a: s.a, b: s.b };
  fs.writeFileSync(mf, JSON.stringify(man));
  const el = (Date.now() - t0) / 1000;
  console.log(JSON.stringify({ rendered: done, wall_s: el, wall_ms_per_frame: done ? +(el / done * 1000).toFixed(1) : 0, gl_ms_avg: times.length ? +(times.reduce((a, b) => a + b, 0) / times.length).toFixed(0) : 0 }));
  const out = arg('out', null);
  if (out && out !== true) { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], { stdio: 'inherit' }); console.log('ffmpeg exit', r.status, out); }
  srv.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
