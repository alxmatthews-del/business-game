/* The game as an installed app, served from the root of an address the way Cloudflare Workers does it.
   BASE=/business-game/ serves it from a folder instead, the way GitHub Pages does.
   Usage: node tests/app.js [folder of PDFs] [folder holding an older copy of the game, to move a save from] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const [,, pdfs, older] = process.argv, ROOT = path.join(__dirname, '..'), site = fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-site-')), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-app-')), bad = [], say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', png: 'image/png', webmanifest: 'application/manifest+json', txt: 'text/plain' };
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'js', 'css', 'content', 'lib', 'icons', 'tests']) fs.cpSync(path.join(ROOT, f), path.join(site, f), { recursive: true });
const BASE = process.env.BASE || '/', CF = BASE === '/', errsAll = []; let srv, port = 0, hits = 0, broken = null;
const up = () => new Promise(r => { srv = http.createServer((q, s) => { hits++; let u = decodeURIComponent(q.url.split('?')[0]); if (CF && u === '/index.html') { s.writeHead(307, { location: '/' + (q.url.split('?')[1] ? '?' + q.url.split('?')[1] : '') }); return s.end(); } if (!CF && u === BASE.slice(0, -1)) { s.writeHead(301, { location: BASE }); return s.end(); } if (!u.startsWith(BASE)) { s.writeHead(404); return s.end(); } u = u.slice(BASE.length) || 'index.html'; const f = path.join(site, u); if (!fs.existsSync(f)) { s.writeHead(404); return s.end('none'); } s.writeHead(200, { 'content-type': TYPE[u.split('.').pop()] || 'application/octet-stream', 'cache-control': 'max-age=600' }); s.end(u === broken ? 'half a file' : fs.readFileSync(f)); }).listen(port, () => { port = srv.address().port; r(); }); });
const down = () => new Promise(r => { srv.closeAllConnections(); srv.close(r); });
const release = () => execFileSync('node', [path.join(site, 'tests', 'app-files.js')]).toString();
(async () => {
  await up(); const URL = `http://localhost:${port}${BASE}`; let x, p; const errs = [];
  const start = async () => { x = await chromium.launchPersistentContext(prof, { viewport: { width: 393, height: 852 } }); p = x.pages()[0]; p.on('pageerror', e => { errs.push(e.message); errsAll.push(e.message); }); p.setDefaultTimeout(8000); };
  await start(); await p.goto(URL);
  /* is it a proper app? */
  const m = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]').href, j = await (await fetch(l)).json(), size = async u => { const i = new Image(); i.src = new URL(u, l); await i.decode(); return i.naturalWidth; }; return { j, start: new URL(j.start_url, l).href, sizes: await Promise.all(j.icons.map(i => size(i.src))), touch: await size(document.querySelector('link[rel=apple-touch-icon]').href), cap: document.querySelector('meta[name=apple-mobile-web-app-capable]').content, fit: /viewport-fit=cover/.test(document.querySelector('meta[name=viewport]').content) }; });
  say(m.j.name === 'BizQuest' && m.j.short_name === 'BizQuest' && m.j.display === 'standalone' && m.start === URL && m.sizes.join() === '192,512,512' && m.touch === 180 && m.cap === 'yes' && m.fit, 'app name, icons and full screen');
  const cdp = await x.newCDPSession(p), man = await cdp.send('Page.getAppManifest'); say(!man.errors.length && man.url === URL + 'manifest.webmanifest', 'the browser reads the app details with no errors'); const ins = await cdp.send('Page.getInstallabilityErrors'); say(!ins.installabilityErrors.length, 'can be installed ' + ins.installabilityErrors.map(e => e.errorId).join());
  await p.waitForFunction(() => G.app.ready, null, { timeout: 30000 }); say(true, 'everything saved for offline after the first open');
  /* move a save from the older version */
  let was = null;
  if (older) {
    const b = await chromium.launch(), o = await b.newPage(); await o.goto('file://' + path.resolve(older, 'index.html'));
    was = await o.evaluate(() => { const s = G.S; Object.assign(s, { started: true, name: 'Zoë 🐸', jar: 345, coat: '#1463B8', plays: 12, lastVisit: 20817 }); Object.keys(G.nights).slice(0, 14).forEach((k, i) => { s.done[k] = { n: 1 + i % 3, day: 20800 + i }; }); Object.keys(G.skills).slice(0, 90).forEach((k, i) => { s.skills[k] = { r: i, w: i % 3, last: 20800 + i % 9, due: [20810 + i, 20820 + i] }; }); s.set.big = true; s.mock['1.2'] = false; s.exam = { Explain: 3, Discuss: 2 }; s.prac.log = { 'm:m1-1a': { got: 1, max: 1, day: 20811, n: 2 } }; s.prac.hl = { 'c13': [0, 4] }; s.past = { sits: { a: { p: 'm1', sec: 'A', id: 1, at: 2, a: { '1a': 'B' }, w: { '1c': 'My answer’s here: £5 — “ok”' }, pap: {}, flag: {}, used: 40, timer: 0, ph: 'do' } }, log: [], cur: 'a' }; G.start('case-1.3'); s.cur.at = 4; G.save(); G.settings(); return { code: document.querySelector('.code').value, s: JSON.parse(JSON.stringify(G.S)) }; }); await b.close();
    await p.evaluate(() => G.settings()); await p.fill('[data-a=in]', 'My code:\n' + was.code.replace(/(.{76})/g, '$1\n') + '\n'); await p.click('[data-a=load]');
    const now = await p.evaluate(() => JSON.parse(JSON.stringify(G.S))), miss = []; const cmp = (a, b, k) => { if (a && typeof a === 'object') Object.keys(a).forEach(i => cmp(a[i], b && b[i], k + '.' + i)); else if (a !== b) miss.push(k); }; cmp(was.s, now, '');
    say(!miss.length, `the save code brought everything across (${was.code.length} letters)` + (miss.length ? ' missing ' + miss.slice(0, 5) : ''));
    await p.evaluate(() => document.querySelector('[data-a=play]').click()); say(await p.evaluate(() => G.S.cur.n === 'case-1.3' && G.S.cur.at === 4 && !!document.querySelector('.panel')), 'carries on at the same step');
  } else await p.evaluate(() => { G.S.started = true; G.S.jar = 345; G.save(); });
  if (pdfs) { await p.evaluate(() => G.papers.page(G.home)); await p.setInputFiles('input[type=file]', fs.readdirSync(pdfs).filter(f => /\.pdf$/i.test(f)).slice(0, +process.env.N || 8).map(f => path.join(pdfs, f))); await p.waitForSelector('.msg.good', { timeout: 100000 }); }
  const n = await p.evaluate(async () => { await G.papers.load(); return G.papers.count(); });
  const inks = () => p.evaluate(async () => (((await G.ink.load('xT'))[2]) || []).map(s => s.id + s.v.length).join()); await p.evaluate(() => G.ink.put('xT', 2, { id: 'a', t: 'p', c: '#111', v: [1, 2, .5, 3, 4, .5] }));
  /* close it, turn the internet off, open it again */
  await x.close(); await down(); await start(); await p.goto(URL); const off = await p.evaluate(async () => { await G.papers.load(); return { jar: G.S.jar, n: G.papers.count(), fonts: (await document.fonts.load('700 20px Lexend')).length }; });
  say(off.jar === 345 && off.fonts > 0, 'opens with the internet off, progress there'); if (pdfs) { say(off.n === n && n > 0, `${off.n} papers still there with the internet off`); const px = await p.evaluate(async () => { const id = G.papers.order().find(G.papers.has), box = document.createElement('div'); document.body.appendChild(box); await G.book.pages(box, G.book.real(id, 'B'), 1); const c = box.querySelector('canvas'), w = c && c.width; box.remove(); return w || 0; }); say(px > 100, 'a real page can be drawn with the internet off'); }
  await p.evaluate(() => G.ink.put('xT', 2, { id: 'b', t: 'p', c: '#111', v: [1, 2, .5] })); say(await inks() === 'a6,b3', 'handwriting still there with the internet off, and new writing is saved');
  await p.goto(URL + 'index.html?from=icon'); say(await p.evaluate(() => !!G.S.jar), 'opens offline from any link to it');
  await p.evaluate(() => G.start('1.1.1')); say(await p.evaluate(() => !!document.querySelector('.panel')), 'a round plays offline');
  /* a new version, while a round is being played */
  await up(); const f = path.join(site, 'js', 'maths.js'); fs.appendFileSync(f, '\nwindow.G.newOne = 1;\n'); release(); hits = 0;
  await p.evaluate(() => { G.S.cur.at = 2; G.run(); G.save(); }); await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); }); await p.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration()).waiting, null, { timeout: 20000 });
  await p.waitForTimeout(500); say(await p.evaluate(() => !G.newOne && !!document.querySelector('.panel')), 'an update never interrupts a round'); say(hits <= 4, `only what changed is downloaded (${hits} files)`);
  await p.evaluate(() => { G.home(); }).catch(() => 0); await p.waitForFunction(() => window.G && G.newOne && document.querySelector('.scr.home'), null, { timeout: 15000 });
  const af = await p.evaluate(async () => { await G.papers.load(); return { jar: G.S.jar, at: G.S.cur.at, n: G.papers.count(), keys: (await caches.keys()).length }; }); say(af.jar === 345 && af.at === 2 && af.n === n && af.keys === 1, `updated by itself: progress and ${af.n} papers kept`);
  say(await inks() === 'a6,b3', 'handwriting kept after an update');
  /* just opening it is enough, too */
  await x.close(); fs.appendFileSync(f, '\nwindow.G.newOne = 2;\n'); release(); await start(); await p.goto(URL); await p.waitForFunction(() => window.G && G.newOne === 2, null, { timeout: 20000 }); say(true, 'opening the app is enough to update it');
  /* a release that is only half there must not break anything */
  fs.appendFileSync(f, '\nwindow.G.newOne = 3;\n'); release(); broken = 'js/maths.js'; await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update().catch(() => 0); }); await p.waitForTimeout(1500); await p.reload(); say(await p.evaluate(() => G.newOne === 2 && G.S.jar === 345), 'a half-finished update is ignored');
  broken = null; await p.reload(); await p.waitForFunction(() => window.G && G.newOne === 3, null, { timeout: 20000 }).then(() => say(true, 'and it updates properly once it is ready'), () => say(false, 'never recovered from a half-finished update'));
  const names = await p.evaluate(async () => { const c = await caches.open((await caches.keys())[0]); return (await c.keys()).map(r => r.url); }); say(!names.some(u => /\.pdf/i.test(u)), 'no papers in the saved game files');
  say(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | ')); await x.close(); await down(); console.log(bad.length ? bad.length + ' problems' : 'All good'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(errsAll.join(' | ')); console.log('BAD  stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); process.exit(1); });
