/* Keeps a copy of the game on the device, so it opens with no internet.
   It only looks after the game's own files. Progress and papers are kept somewhere else, and nothing here can reach them.
   The list below is written by: node tests/app-files.js   (run it before every release) */
const FILES = {
  'index.html': '775b80afa4d14b9a',
  'manifest.webmanifest': 'e0bd992bc85ff983',
  'icons/icon-180.png': '04952b8142ca49c0',
  'css/fonts.css': 'bb1aa69a095a93cd',
  'css/game.css': '95611963fc90af08',
  'css/exam.css': 'c20f8f54d008800b',
  'js/maths.js': '7a1ba728aa874517',
  'js/art.js': '231aba5a366eb403',
  'js/art2.js': '842be0126cb619dd',
  'js/art3.js': 'd7e09bbaaf3310e6',
  'js/art4.js': '245f35986fe81628',
  'js/art5.js': '01067af849d2e07a',
  'js/art6.js': 'ff9d98fb150c8820',
  'js/core.js': 'aad5954d0ea4d649',
  'js/sound.js': 'c1fb2365f0f3da76',
  'js/world.js': 'd1c0df60dc885e3d',
  'js/widgets.js': '3f0988fe77f8e2dc',
  'js/charts.js': '342350c5089b5592',
  'js/games.js': '072319ddd2aa8b93',
  'js/games2.js': 'cf3c65de8ec3a763',
  'js/games3.js': 'fdcb323b63b78ed8',
  'js/games4.js': 'eb5e4e4cca6b3f4f',
  'js/games5.js': 'dc77be09ee924f0f',
  'js/games6.js': '5e2d5128c5ca53ea',
  'js/casestudy.js': '264d92b0c1b0dc71',
  'js/calcs.js': '29c8b33b5022d234',
  'js/short.js': '67a3c745fba9bee2',
  'js/answer.js': '326dcfba8d126726',
  'js/graphs.js': 'b0eae6d9eef7d388',
  'js/reader.js': 'adcdf7d993c2d249',
  'js/book.js': '1acc760aa50b5df5',
  'js/ink.js': '5c5a62f3f098a346',
  'content/topics.js': '075532aee86bde70',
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
  'js/papers.js': 'e0f2a95b0f59e882',
  'js/practice.js': '5d1b258614ca53ee',
  'js/exam.js': '5965ba6ea2fc458f',
  'js/flow.js': '4387ed62d5b96d11',
  'js/app.js': 'b2a4551c719c10cd',
  'lib/pdf.min.js': '978fd1b2d134a98e',
  'lib/pdf.worker.min.js': '38cde5311957b86b',
  'icons/icon-192.png': '1cfa46971818b7a4',
  'icons/icon-512.png': '18b59fd4a4c96c64'
};
const VERSION = '5376f83baa';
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
