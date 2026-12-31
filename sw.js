/* Keeps a copy of the game on the device, so it opens with no internet.
   It only looks after the game's own files. Progress and papers are kept somewhere else, and nothing here can reach them.
   The list below is written by: node tests/app-files.js   (run it before every release) */
const FILES = {
  'index.html': 'cb5864d3ff22c04c',
  'manifest.webmanifest': '6173e1881fb1bb40',
  'icons/icon-180.png': '693ed14958ea923b',
  'css/fonts.css': 'bb1aa69a095a93cd',
  'css/theme.css': 'f7225bc221365621',
  'css/game.css': 'ff48c4d6d974d82f',
  'css/exam.css': 'ac787a8c274064d5',
  'css/town.css': '0199dbc877836ad5',
  'js/maths.js': '7a1ba728aa874517',
  'js/art.js': 'da2a36e861c458fc',
  'js/art2.js': '842be0126cb619dd',
  'js/art3.js': 'd7e09bbaaf3310e6',
  'js/art4.js': '245f35986fe81628',
  'js/art5.js': '01067af849d2e07a',
  'js/art6.js': 'ff9d98fb150c8820',
  'js/art7.js': '1f1769ec7781da1d',
  'js/core.js': 'a9757c7f8f75c679',
  'js/look.js': '11c241f3590f8c7b',
  'js/sound.js': '357e0bb020bc20b5',
  'js/world.js': '5d1f8eb8dea1bf2d',
  'js/widgets.js': '703184cc0c3e62aa',
  'js/charts.js': 'd68c58c6350967c2',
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
  'js/book.js': '1f3f4b1bc26482c1',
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
  'content/places.js': '7f838218911c873a',
  'js/town.js': '351f5ee99437bb3a',
  'js/quest.js': '8c45f482075459d7',
  'js/live.js': 'ce94c4be189af72a',
  'js/myshop.js': 'c5af77102475738c',
  'content/quests-coin.js': 'ff02732767816964',
  'content/quests-market.js': 'f1b1956eea214e31',
  'js/papers.js': '9f06a3182337a8c0',
  'js/practice.js': 'f82223111aab75a4',
  'js/exam.js': '73540ae49e0ee729',
  'js/flow.js': 'c99f2d99edbbb7d0',
  'js/app.js': 'b2a4551c719c10cd',
  'lib/pdf.min.js': '978fd1b2d134a98e',
  'lib/pdf.worker.min.js': '38cde5311957b86b',
  'icons/icon-192.png': '477b1dd5f390798e',
  'icons/icon-512.png': 'b2915e979c6a2662'
};
const VERSION = 'a65e92f639';
/* the old name of the game stays here, so an update still finds and clears the old copy */
const PRE = 'rainy-day-money-', NAME = PRE + VERSION, HERE = self.registration.scope;

const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
const right = async (r, want) => r && r.ok && hex(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())) === want;

/* The page itself is asked for as "./". Cloudflare sends index.html on to "./", and a browser refuses to open a saved page that was sent on. */
const at = f => new URL(f === 'index.html' ? './' : f, HERE).href;
const plain = async r => r.redirected ? new Response(await r.blob(), { status: r.status, headers: r.headers }) : r;

/* fetch every file, reusing any that has not changed. If one is missing or wrong, the old version simply carries on. */
async function fill() {
  const c = await caches.open(NAME);
  await Promise.all(Object.keys(FILES).map(async f => {
    const url = new URL(f, HERE).href, want = FILES[f]; let r = await caches.match(url);
    if (!(await right(r, want))) { r = await plain(await fetch(at(f) + '?v=' + want, { cache: 'no-store' })); if (!(await right(r, want))) throw new Error('not ready: ' + f); }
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
