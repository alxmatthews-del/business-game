/* Keeps a copy of the game on the device, so it opens with no internet.
   It only looks after the game's own files. Progress and papers are kept somewhere else, and nothing here can reach them.
   The list below is written by: node tests/app-files.js   (run it before every release) */
const FILES = {
  'index.html': '1d81047b44cf2c09',
  'manifest.webmanifest': 'e0bd992bc85ff983',
  'icons/icon-180.png': '04952b8142ca49c0',
  'css/fonts.css': 'bb1aa69a095a93cd',
  'css/theme.css': '5bb3bc9b0514223f',
  'css/game.css': 'bc11b07dbc6387ae',
  'css/exam.css': 'ac787a8c274064d5',
  'js/maths.js': '7a1ba728aa874517',
  'js/art.js': 'da2a36e861c458fc',
  'js/art2.js': '842be0126cb619dd',
  'js/art3.js': 'd7e09bbaaf3310e6',
  'js/art4.js': '245f35986fe81628',
  'js/art5.js': '01067af849d2e07a',
  'js/art6.js': 'ff9d98fb150c8820',
  'js/core.js': 'c63f76029c2c6dd3',
  'js/look.js': '57c59c4a60fc2c6f',
  'js/sound.js': 'c1fb2365f0f3da76',
  'js/world.js': 'd1c0df60dc885e3d',
  'js/widgets.js': '703184cc0c3e62aa',
  'js/charts.js': 'e625cc6ef2edadcf',
  'js/games.js': '163858de605c9c6d',
  'js/games2.js': 'ae1bed89039685c3',
  'js/games3.js': 'fdcb323b63b78ed8',
  'js/games4.js': '0ef9c996f78c7fcd',
  'js/games5.js': '2f5ee909f5d3701a',
  'js/games6.js': '2ca8d6c8aa53d249',
  'js/casestudy.js': '264d92b0c1b0dc71',
  'js/calcs.js': '29c8b33b5022d234',
  'js/short.js': '67a3c745fba9bee2',
  'js/answer.js': '1c2995984c600e05',
  'js/graphs.js': 'da271e6e18326cd6',
  'js/reader.js': 'adcdf7d993c2d249',
  'js/book.js': 'aedd317729130e54',
  'js/ink.js': 'cfdc858941b7f97a',
  'content/topics.js': '5987d981ad2dfedc',
  'content/answers.js': '656ebe764c4f920f',
  'content/topic-1-1.js': 'a41e28465fd6e0e5',
  'content/topic-1-2.js': 'f039815eb955221d',
  'content/topic-1-3.js': 'def80a3b5bbcf4a3',
  'content/topic-1-4.js': 'c2c93d12c5ef5804',
  'content/topic-1-5.js': '9f87819c5a5e5a32',
  'content/theme-1.js': 'bdc28ef7f173b49e',
  'content/topic-2-1.js': '44bd6c4561343514',
  'content/topic-2-2.js': '00855541b7ef23c8',
  'content/topic-2-3.js': 'dadd67f7cb41230e',
  'content/training.js': '2c30819f389cb77a',
  'content/practice.js': 'ac5e26783342118a',
  'content/papers-where.js': 'a29172e7790e474b',
  'content/papers-help.js': 'cf761b8fccacc5d3',
  'content/mock-paper-1.js': '1b0e6bfb2bf1eeea',
  'content/stories.js': 'ee33ca64c5d7310a',
  'js/papers.js': '03804517937c6333',
  'js/practice.js': 'f82223111aab75a4',
  'js/exam.js': '7967ffdd26623420',
  'js/flow.js': '8b5095ababa053e5',
  'js/app.js': 'b2a4551c719c10cd',
  'lib/pdf.min.js': '978fd1b2d134a98e',
  'lib/pdf.worker.min.js': '38cde5311957b86b',
  'icons/icon-192.png': '1cfa46971818b7a4',
  'icons/icon-512.png': '18b59fd4a4c96c64'
};
const VERSION = '75a50d4d34';
const PRE = 'rainy-day-money-', NAME = PRE + VERSION, HERE = self.registration.scope;

const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
const right = async (r, want) => r && r.ok && hex(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())) === want;

/* fetch every file, reusing any that has not changed. If one is missing or wrong, the old version simply carries on. */
async function fill() {
  const c = await caches.open(NAME);
  await Promise.all(Object.keys(FILES).map(async f => {
    const url = new URL(f, HERE).href, want = FILES[f]; let r = await caches.match(url);
    if (!(await right(r, want))) { r = await fetch(url + '?v=' + want, { cache: 'no-store' }); if (!(await right(r, want))) throw new Error('not ready: ' + f); }
    await c.put(url, r);
  }));
}
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('message', e => { if (e.data === 'use the new version') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith(PRE) && n !== NAME) await caches.delete(n); await self.clients.claim(); })()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(HERE)) return;
  let f = u.pathname.slice(new URL(HERE).pathname.length); if (!f) f = 'index.html';
  if (!Object.prototype.hasOwnProperty.call(FILES, f)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(new URL(f, HERE).href)).then(r => r || fetch(q)));
});
