/* Looks at whatever is on screen and lists anything that breaks the clarity rules. Runs inside the page. */
(function () {
  const G = window.G, $ = G.$, $$ = G.$$;
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const words = s => (s.replace(/[“”"().,!?:;…]/g, ' ').match(/[A-Za-z0-9£%’'−-]+/g) || []).filter(w => /[A-Za-z0-9]/.test(w)).length;
  /* text a player reads, without the header, buttons row, keypad or chart axes */
  const readable = root => {
    let t = '';
    const walk = n => {
      if (n.nodeType === 3) { t += n.data + ' '; return; }
      if (n.nodeType !== 1) return;
      if (n.closest('svg') || n.classList.contains('pad') || n.classList.contains('foot') || n.classList.contains('csb')) return;
      if (!vis(n) && n !== root) return;
      n.childNodes.forEach(walk);
    };
    walk(root); return t.replace(/\s+/g, ' ').trim();
  };
  G.readable = readable; G.countWords = words;
  /* nothing to read or tap may sit under the notch, the round corners or the bar at the bottom. G.SAFE: [top, right, bottom, left] */
  G.edges = function () {
    if (!G.SAFE) return []; const [t, r, b, l] = G.SAFE, W = innerWidth, H = innerHeight, out = [];
    $$('button,input,textarea,p,b,span,h1,h2,h3,li,label,small,td,th,i', document.body).forEach(x => {
      if (x.closest('svg,[hidden],.flyc,.stage,.sr') || x.classList.contains('veil') || (x.tagName !== 'BUTTON' && !x.innerText)) return;
      const c = x.getBoundingClientRect(); if (c.width < 3 || c.height < 3) return; let q = { t: c.top, b: c.bottom, l: c.left, r: c.right };
      for (let p = x.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p); if (o.opacity === '0' || o.visibility === 'hidden') return;
        if (o.overflowY !== 'visible' || o.overflowX !== 'visible') { const z = p.getBoundingClientRect(); q = { t: Math.max(q.t, z.top), b: Math.min(q.b, z.bottom), l: Math.max(q.l, z.left), r: Math.min(q.r, z.right) }; }
      }
      if (q.b - q.t < 3 || q.r - q.l < 3) return;
      const e = q.t < t - 1 ? 'top' : q.b > H - b + 1 && x.closest('button,input,textarea') ? 'bottom' : q.l < l - 1 ? 'left' : q.r > W - r + 1 ? 'right' : ''; if (!e) return;
      /* covered by a page on top of it? then it does not matter */
      const m = document.elementFromPoint((q.l + q.r) / 2, (q.t + q.b) / 2); if (m && !x.contains(m) && !m.contains(x)) return;
      out.push(`${e}: ${x.tagName}.${x.className} “${(x.innerText || '').slice(0, 24)}” ${Math.round(q.t)}-${Math.round(q.b)}, ${Math.round(q.l)}-${Math.round(q.r)}`);
    }); return out;
  };
  const rgb = v => (v.match(/[\d.]+/g) || []).map(Number);
  const lum = v => { const [r, g, b] = v.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  G.audit = function (tag) {
    document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { a.cancel(); } });
    const out = [], c = G.S.cur, e = c && c.q[c.at];
    const id = c ? `${c.n}/${e ? e.k || e.q || e.v || (e.w && 'way ' + e.w.join('#')) : ''}${e && e.q ? ':' + (e.why || '') : ''}` : 'home';
    const add = (kind, msg, n) => out.push({ kind, id, tag, msg, n: n || 0 });
    const st = $('.stage'), inn = $('.in'), pan = $('.panel'), w = innerWidth, h = innerHeight; if (!pan) return out;
    const isRead = !!$('.read', inn) || inn.classList.contains('bkt'), fb = $$('.fb', inn).map(readable).join(' '), panel = readable(inn), stage = st ? readable(st) : '';
    const n = words(panel) + words(stage) - words(fb), nf = words(fb);
    G.edges().forEach(m => add('edge', m));
    /* words nearly the same colour as what is behind them */
    $$('*', pan).forEach(x => {
      if (x.closest('svg,.sr') || !Array.from(x.childNodes).some(t => t.nodeType === 3 && t.data.trim()) || !vis(x)) return;
      let q = x, k = null;
      while (q && !k) { const y = getComputedStyle(q), v = rgb(y.backgroundColor); if (y.backgroundImage !== 'none') return; if (v.length === 3 || v[3] > .9) k = v.slice(0, 3); q = q.parentElement; }
      if (!k) return; const a = lum(rgb(getComputedStyle(x).color).slice(0, 3)), b = lum(k);
      if ((Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 2) add('faint', `${x.tagName}.${x.className} “${x.textContent.trim().slice(0, 40)}”`);
    });
    const ct = $('.hud .ct'), sd = $('.hud .ib[data-a=snd]');
    if (ct && sd && ct.textContent) { const g = document.createRange(); g.selectNodeContents(ct); if (g.getBoundingClientRect().right > sd.getBoundingClientRect().left + 1) add('covered', `the count is behind a button: ${ct.textContent}`); }
    if (!isRead) { if (n > 34) add('words', `${n} words: ${stage} || ${panel}`, n); if (nf > 34) add('feedback', `${nf} words: ${fb}`, nf); }
    const m = document.body.innerText.match(/undefined|NaN|\[object|\{[a-z]:|\[\[|\]\]|\*\*|Infinity|null/); if (m) add('junk', `“${m[0]}” in ${panel.slice(0, 120)}`);
    $$('.kw').forEach(k => { if (!G.word(k.dataset.w)) add('meaning', `no meaning for “${k.dataset.w}”`); });
    if (!inn.classList.contains('bkt') && inn.scrollHeight - inn.clientHeight > 6) /* a case study page is meant to scroll */ add('scroll', `${inn.scrollHeight - inn.clientHeight}px hidden`, inn.scrollHeight - inn.clientHeight);
    const fit = (sel, root) => $$(sel, root).filter(vis).forEach(x => {
      const r = x.getBoundingClientRect();
      if (r.left < -1 || r.right > w + 1) add('offside', `${sel} “${x.textContent.trim().slice(0, 30)}” ${Math.round(r.left)}..${Math.round(r.right)} of ${w}`);
      if (x.scrollWidth > x.clientWidth + 3 && x.clientWidth > 0 && getComputedStyle(x).display !== 'inline') add('squash', `${sel} “${x.textContent.trim().slice(0, 40)}” is wider than its box`);
    });
    ['.bub', '.cap', '.stagechip', '.opt', '.card', '.bin', '.slot', '.btn', '.slate', '.n', '.bin span', '.opt span'].forEach(q => fit(q, $('#app')));
    /* every button that can be seen can really be pressed: nothing may lie on top of it */
    if (!document.querySelector('#pop:not([hidden]),section.bk:not([hidden]),.zoomv')) { const box = inn.getBoundingClientRect(), blank = {}; $$('.panel button, .foot button, .hud button', $('#app')).filter(vis).forEach(x => { const r = x.getBoundingClientRect(), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; const nr = x.closest('.nrow'), nb = nr && nr.getBoundingClientRect(); if (nb && (cx < nb.left || cx > nb.right)) return; /* further along the row of numbers */ if (cx < 1 || cy < 1 || cx > w - 1 || cy > h - 1 || (inn.contains(x) && (cy < box.top + 2 || cy > box.bottom - 2))) return; const m = document.elementFromPoint(cx, cy); if (m && !x.contains(m) && !m.contains(x)) { const k = m.className || m.tagName; if (!blank[k]) { blank[k] = 1; add('covered', `“${x.textContent.trim().slice(0, 24)}” is under ${m.tagName}.${k} “${(m.textContent || '').trim().slice(0, 20)}”`); } } }); }
    const hud = $('.hud'), hb = hud ? hud.getBoundingClientRect().bottom : 0;
    $$('.bub,.cap.up,.stagechip', st).filter(vis).forEach(b => { const r = b.getBoundingClientRect(); if (r.top < hb - 3) add('hidden', `“${b.textContent.trim().slice(0, 30)}” is under the header by ${Math.round(hb - r.top)}px`); });
    const sr = st.getBoundingClientRect(); if ($('.sp,.chartbox', st) && sr.height < 120) add('small', `picture is only ${Math.round(sr.height)}px tall`, 200 - sr.height);
    const hit = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 5 && y > 5; };
    const lab = $$('.bub,.cap,.stagechip', st).filter(vis);
    for (let i = 0; i < lab.length; i++) for (let j = i + 1; j < lab.length; j++) if (hit(lab[i].getBoundingClientRect(), lab[j].getBoundingClientRect())) add('overlap', `“${lab[i].textContent.trim().slice(0, 24)}” and “${lab[j].textContent.trim().slice(0, 24)}”`);
    const btn = $('.foot .btn.main'); if (btn && vis(btn)) { const r = btn.getBoundingClientRect(); if (r.bottom > h + 1) add('offside', `main button is below the screen by ${Math.round(r.bottom - h)}px`); }
    /* numbers in a sum that have no label */
    const bare = [];
    const scan = x => x.childNodes.forEach(y => { if (y.nodeType === 3) { if (/\d/.test(y.data)) bare.push(y.data.trim()); } else if (y.nodeType === 1 && !y.classList.contains('n') && !y.closest('svg')) scan(y); });
    $$('.slate.sum', inn).forEach(scan);
    bare.forEach(t => { const t2 = t.replace(/× 100\b/g, '').replace(/\d[\d.,]* (towards rent|umbrellas?|sales)/g, ''); if (/\d/.test(t2)) add('bare', `in a sum: “${t}”`); });
    /* tap targets */
    $$('.opt,.card,.btn,.bin,.slot,.pad button,.ib', $('#app')).filter(vis).forEach(x => { const r = x.getBoundingClientRect(); if (r.height < 38 || r.width < 34) add('tiny', `${x.className} “${x.textContent.trim().slice(0, 20)}” ${Math.round(r.width)}×${Math.round(r.height)}`); });
    return out;
  };
})();
