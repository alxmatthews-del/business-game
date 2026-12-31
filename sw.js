/* Keeps a copy of the game on the device, so it opens with no internet.
   It only looks after the game's own files. Progress and papers are kept somewhere else, and nothing here can reach them.
   The list below is written by: node tests/app-files.js   (run it before every release) */
const FILES = {
  'index.html': '5d46972f8847047a',
  'manifest.webmanifest': '6173e1881fb1bb40',
  'icons/icon-180.png': '693ed14958ea923b',
  'css/fonts.css': '68f8e478b218bd0d',
  'css/theme.css': 'ee46f823408a1204',
  'css/game.css': 'ff48c4d6d974d82f',
  'css/exam.css': 'ac787a8c274064d5',
  'css/town.css': 'efca4a9d36e28dd4',
  'css/room.css': 'a6d8027c8b25342f',
  'css/teach.css': '398c3578a247a3c6',
  'css/again.css': '6000b7628423530b',
  'css/formula.css': 'b34d5f8fbdf154b6',
  'css/added.css': 'dcb7800a54601abd',
  'js/maths.js': '7a1ba728aa874517',
  'js/art.js': 'da2a36e861c458fc',
  'js/art2.js': '842be0126cb619dd',
  'js/art3.js': 'd7e09bbaaf3310e6',
  'js/art4.js': '245f35986fe81628',
  'js/art5.js': '01067af849d2e07a',
  'js/art6.js': 'ff9d98fb150c8820',
  'js/art7.js': '1f1769ec7781da1d',
  'js/art8.js': 'c831e6d790577a21',
  'js/core.js': 'a12e33c06b66aa7c',
  'js/look.js': '11c241f3590f8c7b',
  'js/sound.js': '357e0bb020bc20b5',
  'js/world.js': '5d1f8eb8dea1bf2d',
  'js/widgets.js': '3fab5bf3eba4336e',
  'js/charts.js': 'd68c58c6350967c2',
  'js/games.js': '163858de605c9c6d',
  'js/games2.js': 'da20b372ec065350',
  'js/games3.js': 'fdcb323b63b78ed8',
  'js/games4.js': '0ef9c996f78c7fcd',
  'js/games5.js': '2f5ee909f5d3701a',
  'js/games6.js': '2ca8d6c8aa53d249',
  'js/games7.js': '79df32b5f534f989',
  'js/casestudy.js': '264d92b0c1b0dc71',
  'js/calcs.js': '29c8b33b5022d234',
  'js/short.js': '67a3c745fba9bee2',
  'js/answer.js': 'd4c8b35a32085993',
  'js/graphs.js': '7d1ecb682d4796e3',
  'js/reader.js': 'adcdf7d993c2d249',
  'js/sorter.js': 'fc55d7697b20ab36',
  'js/book.js': 'a80c6dcca87f2273',
  'js/ink.js': 'cfdc858941b7f97a',
  'js/sums.js': 'd63ff845fdb2615e',
  'js/teach.js': 'cd31f353d247aea7',
  'content/topics.js': 'd203acf671f6316d',
  'content/answers.js': '9fabbc1475582846',
  'content/topic-1-1.js': 'a41e28465fd6e0e5',
  'content/topic-1-2.js': 'f039815eb955221d',
  'content/topic-1-3.js': 'def80a3b5bbcf4a3',
  'content/topic-1-4.js': 'c2c93d12c5ef5804',
  'content/topic-1-5.js': '9f87819c5a5e5a32',
  'content/theme-1.js': 'bdc28ef7f173b49e',
  'content/topic-2-1.js': 'ab3e8be973f00919',
  'content/topic-2-2.js': '00855541b7ef23c8',
  'content/topic-2-3.js': '2d4457b45d95acec',
  'content/topic-2-4.js': 'e244c6a66a08da7d',
  'content/topic-2-5.js': 'eac17b8c822dca37',
  'content/theme-2.js': '864428dc6b193967',
  'content/training.js': '2c30819f389cb77a',
  'content/practice.js': 'af4a5f1503bbeef3',
  'content/practice-asks.js': 'fd0dedcec1e24ec9',
  'content/papers-where.js': 'a29172e7790e474b',
  'content/papers-help.js': '154f727af87f412d',
  'content/mock-paper-1.js': '426a3477d7ec9dd4',
  'content/why.js': '1133278fc8204c4f',
  'content/hard.js': 'a468ddfc31c9f521',
  'content/stories.js': 'da991a29851a1a9d',
  'content/places.js': '7f838218911c873a',
  'js/town.js': '351f5ee99437bb3a',
  'js/quest.js': 'ffe8dbb178a8f012',
  'js/live.js': '0ad6f41f3a0f04fd',
  'js/myshop.js': 'c6c18b4bafa4f7e4',
  'js/roomart.js': '3e2bdd2982d3a669',
  'js/room.js': '6612cc2dd35449d5',
  'content/quests-coin.js': 'a12fc4774b536f0a',
  'content/quests-market.js': 'e1ee2c4fb6c5fe51',
  'js/papers.js': 'e7756b80724359da',
  'js/added.js': '788752406051514c',
  'content/teach-1-1.js': '22f069f973660965',
  'content/teach-1-2.js': '65aea07a56211ba3',
  'content/teach-1-3.js': '267d472ba14ceb77',
  'content/teach-1-4.js': '3ad793ef5d45056b',
  'content/teach-1-5.js': 'a0b3ece8cee8dbc4',
  'content/teach-2-1.js': '19611aaee121402a',
  'content/teach-2-2.js': 'e76d55d140c53aa7',
  'content/teach-2-3.js': '99d801a2def56a1b',
  'content/teach-2-4.js': 'cda83b538454fe58',
  'content/teach-25.js': '716cdd5fc5f2b215',
  'js/again.js': 'ebd4fed1d15639d9',
  'js/formula.js': 'ac29fe305cc15984',
  'js/practice.js': '730f4fa0d760c6e6',
  'js/exam.js': '42d6132dd1dca4be',
  'js/flow.js': 'e5cbc294a00aabc4',
  'js/app.js': 'b2a4551c719c10cd',
  'lib/pdf.min.js': '978fd1b2d134a98e',
  'lib/pdf.worker.min.js': '38cde5311957b86b',
  'icons/icon-192.png': '477b1dd5f390798e',
  'icons/icon-512.png': 'b2915e979c6a2662'
};
const VERSION = '33ad1c0a16';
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
