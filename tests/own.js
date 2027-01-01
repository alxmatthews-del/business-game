/* Goes through "Mark my answer" for 6, 9 and 12 mark questions, inside the page. good: finds everything. Otherwise finds nothing.  p.evaluate(own.go, true) */
exports.go = good => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], go = () => $('.exr [data-a=go]'); let n = 0;
  if (!$('.exr')) return 'not open'; const M = $$('.exr [data-m]').slice(good ? -1 : 0)[0]; if (M) { M.click(); go().click(); }
  while ($('.exr') && n++ < 20) {
    const S = $$('.exr .exs'), V = $$('.exr [data-v]');
    if ($('.exr .three')) $('.exr .three [data-v="0"]').click();
    else if (S.length) { if (good) { const one = /However”|new reason|depends/.test($('.exr .tsay').textContent); (one ? S.slice(-1) : S.slice(0, 9)).forEach((x, i) => $$('.exr .exs')[one ? S.length - 1 : i].click()); } go().click(); }
    else if (V.length) { (good ? V.find(x => x.textContent === 'I can point to it') || V[V.length - 1] : V.find(x => x.dataset.v === '0')).click(); go().click(); }
    else go().click();
  }
  return n < 20 ? 'ok' : 'stuck';
};
/* long enough for every mark */
exports.LONG = 'One point about it. As a result more people come. This leads to higher sales. Therefore revenue goes up. Consequently profit can rise.\n\nHowever it can cost more. As a result there is less cash. This leads to fewer plans. Therefore it may have to wait.\n\nOverall it is the best choice. This is because people here ask for it. This depends on the customers.';
