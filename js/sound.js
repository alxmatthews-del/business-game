/* Small sounds made in code. Off until you turn them on. */
(function () {
  const G = window.G; let ac = null, rain = null;
  const ctx = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, t, d, type, v, to) {
    const a = ac, o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v || .12, s + .012); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g); g.connect(a.destination); o.start(s); o.stop(s + d + .03);
  }
  function puff(t, d, v, f) {
    const a = ac, n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; q.type = 'bandpass'; q.frequency.value = f || 900; g.gain.value = v || .2; s.connect(q); q.connect(g); g.connect(a.destination); s.start(a.currentTime + t);
  }
  const S = {
    tick: () => tone(620, 0, .06, 'triangle', .07),
    ok: () => { tone(523, 0, .16, 'triangle', .13); tone(659, .08, .16, 'triangle', .13); tone(784, .16, .3, 'triangle', .13); },
    no: () => { tone(300, 0, .16, 'sine', .13, 240); tone(240, .13, .22, 'sine', .11, 205); },
    coin: () => { tone(1180, 0, .09, 'square', .035); tone(1570, .07, .22, 'square', .035); },
    pop: () => { puff(0, .16, .32, 700); tone(260, 0, .12, 'sine', .14, 520); },
    drop: () => tone(760, 0, .13, 'sine', .11, 1300),
    pour: () => { tone(420, 0, .16, 'sine', .11, 700); tone(560, .06, .14, 'sine', .07, 900); },
    splash: () => { puff(0, .3, .3, 1500); tone(500, 0, .2, 'sine', .08, 180); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .34, 'triangle', .12))
  };
  G.snd = n => { if (G.quiet || !G.S || !G.S.set.sound || !ctx()) return; try { S[n] && S[n](); } catch (e) {} };
  G.rain = on => {
    if (rain) { try { rain.stop(); } catch (e) {} rain = null; }
    if (!on || !ctx()) return;
    const a = ac, n = a.sampleRate * 3, b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = .96 * l + .04 * w; c[i] = l * 2.2 + (Math.random() < .0006 ? w * .5 : 0); }
    rain = a.createBufferSource(); const g = a.createGain(); rain.buffer = b; rain.loop = true; g.gain.value = .075; rain.connect(g); g.connect(a.destination); rain.start();
  };
  /* no sound at all while you sit an exam paper */
  G.hush = on => { if (!!G.quiet === on) return; G.quiet = on; if (on) G.rain(false); };
  G.setSound = on => { G.S.set.sound = on; G.save(); G.rain(on); if (on) G.snd('ok'); };
  document.addEventListener('pointerdown', () => { if (G.S && G.S.set.sound && !rain && !G.quiet) G.rain(true); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.rain(false); });
})();
