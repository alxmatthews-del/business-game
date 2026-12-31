/* Drags the things on Dot's calendar with a real finger and a real mouse, then checks that tapping still works.
   node tests/drag.js */
const { chromium } = require('playwright'), path = require('path');

(async () => {
  const b = await chromium.launch(); let bad = 0;

  const go = async (name, size, touch) => {
    const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: touch }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push('CRASH ' + e.message));
    await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await p.evaluate(() => { G.S.started = true; G.S.set.calm = true; G.S.town.seen = { map: 1, film: 1 }; G.S.town.q.cash = { n: 'move', seed: 5, v: { k: 0, at: { tyres: 1, rent: 2, parts: 4, hotel: 5 } }, slips: 0 }; G.quest.open('cash'); });
    /* one bill is on the screen at a time */
    const show = m => p.evaluate(m => { const q = G.S.town.q.cash; q.n = 'move'; q.v.k = ['tyres', 'parts', 'hotel', 'rent'].indexOf(m); G.quest.open('cash'); }, m);
    const cdp = await c.newCDPSession(p);
    const at = () => p.evaluate(() => JSON.parse(JSON.stringify(G.S.town.q.cash.v.at)));
    /* the days a thing may go to, as the game lights them up when it is tapped */
    const days = m => p.evaluate(m => { return G.$$('.calr.can').map(e => +e.dataset.d); }, m);
    const send = async (kind, x, y) => {
      if (touch) return cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[kind], touchPoints: kind === 'up' ? [] : [{ x, y }] });
      if (kind === 'up') return p.mouse.up();
      await p.mouse.move(x, y); if (kind === 'down') await p.mouse.down();
    };
    const mid = async s => { const r = await p.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const drag = async (m, day) => {
      await p.locator('.calq').evaluate(e => e.scrollIntoView({ block: 'center' }));
      await p.locator(`[data-m="${m}"]`).first().evaluate(e => e.scrollIntoView({ block: 'center' }));
      const from = await mid(`[data-m="${m}"]`), aim = async () => (day === null ? [from[0], 3] : mid(`.calr[data-d="${day}"]`)), edge = await p.evaluate(() => { const r = G.$('.panel>.in').getBoundingClientRect(); return [r.top + 14, Math.min(r.bottom, innerHeight) - 14]; }); let to = await aim();
      await send('down', ...from);
      /* the day is off the screen: hold it at the edge until the list has moved */
      if (day !== null) for (let i = 0; i < 60 && (to[1] < edge[0] + 32 || to[1] > edge[1] - 32); i++) { const y = to[1] < edge[0] + 32 ? edge[0] : edge[1], was = to[1]; await send('move', from[0] + 20 + i % 2, y); await p.waitForTimeout(50); to = await aim(); if (i > 6 && to[1] === was) break; }
      for (let i = 1; i <= 8; i++) await send('move', from[0] + (to[0] - from[0]) * i / 8, from[1] + (to[1] - from[1]) * i / 8);
      await send('up', ...to); await p.waitForTimeout(40);
    };

    let n = 0; const things = Object.keys(await at() || {}).length ? Object.keys(await at()) : [];
    if (!things.length) errs.push('nothing to drag');
    for (const m of things) for (const d of [1, 2, 3, 4, 5]) {
      if (d === 1) await show(m);
      const was = (await at())[m], can = await days(m); await drag(m, d); n++;
      const now = (await at())[m], want = can.includes(d) ? d : was;
      if (now !== want) errs.push(`${m} to day ${d}: it is on ${now}, not ${want}`);
      if (await p.locator('.evc.drag').count()) errs.push('something still hangs in the air');
    }
    if (things.length) {
      await show(things[0]); const was = JSON.stringify(await at()); await drag(things[0], null);
      if (JSON.stringify(await at()) !== was) errs.push('letting go outside moved something');
      await p.locator(`[data-m="${things[0]}"]`).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(100); const q = await mid(`[data-m="${things[0]}"]`); if (touch) await p.touchscreen.tap(...q); else await p.mouse.click(...q);
      const d2 = await p.evaluate(() => +G.$('.calr.can').dataset.d), q2 = await p.locator(`.calr[data-d="${d2}"]`).evaluate(e => e.scrollIntoView({ block: 'center' })).then(() => mid(`.calr[data-d="${d2}"]`)); if (touch) await p.touchscreen.tap(...q2); else await p.mouse.click(...q2);
      await p.waitForTimeout(200); if ((await at())[things[0]] !== d2) errs.push('tapping does not work any more: ' + await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.className + ' ' + (e.dataset.m || '') : 'nothing there'; }, q));
    }
    if (errs.length) bad++;
    console.log(`${errs.length ? 'PROBLEM' : 'ok'} ${name}: ${n} drags`); errs.slice(0, 8).forEach(e => console.log('    ' + e)); await c.close();
  };

  await Promise.all([
    go('finger on a phone', [390, 664], true), go('finger on a small phone', [375, 553], true), go('finger on an iPad', [820, 1106], true),
    go('mouse on a laptop', [1440, 789], false), go('finger, phone sideways', [750, 342], true)
  ]);
  await b.close(); process.exit(bad ? 1 : 0);
})();
