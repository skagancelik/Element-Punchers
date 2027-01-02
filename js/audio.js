// Müzik ve efekt sesleri. Kayıtlar ses/ klasöründe, alt vuruşlar ve boşluğu dolduran katmanlar kodla üretilir.
(function (g) {
  const EP = (g.EP = g.EP || {});
  const WAV = ['yumruk1', 'yumruk2', 'yumruk3', 'yumruk4', 'agir', 'blok', 'savur1', 'savur2', 'yere'], MP3 = ['alev', 'atis', 'dalga', 'gaz', 'kirik', 'ors', 'patlama', 'simsek', 'super'];
  const SRC = {}; for (const n of WAV) SRC[n] = `ses/${n}.wav`; for (const n of MP3) SRC[n] = `ses/${n}.mp3`;
  // Dövüşçü sesleri: her dövüşçünün tek kaydı var, bölümler [başlangıç, süre] saniye. a saldırı, b ağır saldırı, c savaş narası, h acı, k yıkılış
  const VOX = {
    H: {a: [[0.05, 0.758], [0.898, 0.409], [1.397, 0.399], [1.886, 0.321], [2.297, 0.312]], b: [[2.698, 1.13], [3.918, 0.729]], c: [[4.737, 1.224]], h: [[6.052, 0.379], [6.521, 0.418], [7.029, 0.418], [7.538, 0.263]], k: [[7.891, 0.855]]},
    O: {a: [[0.05, 0.5], [0.64, 0.4], [1.13, 0.32], [1.54, 0.3], [1.93, 0.29]], b: [[2.31, 0.3], [2.7, 0.29]], c: [[3.08, 1.73]], h: [[4.9, 0.44], [5.43, 0.31], [5.83, 0.45], [6.37, 0.26]], k: [[6.72, 1.22]]},
    He: {a: [[0.05, 0.411], [0.551, 0.35], [0.991, 0.298], [1.379, 0.288], [1.757, 0.226]], b: [[2.073, 1.13], [3.292, 0.473]], c: [[3.856, 1.73]], h: [[5.676, 0.38], [6.146, 0.36], [6.596, 0.422], [7.108, 0.453]], k: [[7.651, 1.93]]},
    Ne: {a: [[0.05, 0.464], [0.604, 0.333], [1.027, 0.272], [1.39, 0.293], [1.772, 0.404]], b: [[2.266, 0.565]], c: [[2.921, 0.969]], h: [[3.981, 0.333], [4.404, 0.474], [4.968, 0.252], [5.31, 0.222]], k: [[5.622, 1.282]]},
    C: {a: [[0.05, 0.483], [0.623, 0.346], [1.058, 0.314], [1.463, 0.293], [1.846, 0.283]], b: [[2.218, 0.735], [3.044, 0.588]], c: [[3.721, 1.198]], h: [[5.01, 0.398], [5.498, 0.398], [5.987, 0.388], [6.465, 0.419]], k: [[6.974, 1.619]]},
    Na: {a: [[0.05, 0.363], [0.503, 0.288], [0.881, 0.277], [1.249, 0.277], [1.616, 0.224]], b: [[1.929, 1.03], [3.049, 0.449]], c: [[3.589, 1.73]], h: [[5.409, 0.32], [5.819, 0.202], [6.111, 0.783], [6.984, 0.879]], k: [[7.953, 1.75]]},
    Fe: {a: [[0.05, 0.625], [0.765, 0.53], [1.385, 0.423], [1.898, 0.351], [2.339, 0.351]], b: [[2.781, 0.351], [3.222, 0.351]], c: [[3.664, 1.73]], h: [[5.484, 0.423], [5.996, 0.363], [6.45, 0.53], [7.07, 0.328]], k: [[7.487, 1.93]]},
    Cl: {a: [[0.05, 0.263], [0.403, 0.63], [1.123, 0.352], [1.565, 0.274], [1.93, 0.263]], b: [[2.283, 0.808], [3.181, 0.608]], c: [[3.879, 1.174]], h: [[5.143, 0.319], [5.552, 0.374], [6.016, 0.319], [6.425, 0.541]], k: [[7.056, 1.397]]}
  };
  for (const id in VOX) SRC['v' + id] = `ses/dovuscu-${id}.mp3`;
  // Kıyafetin hareket sesi: m zırh şıkırtısı, k kumaş ve deri hışırtısı, a adım ağırlığı, t zırhın tınısı (Hz)
  const GEAR = { C: { m: 0.25, k: 0.8, a: 1, t: 2600 }, H: { m: 0.35, k: 0.5, a: 0.55, t: 3900 }, O: { m: 0.45, k: 0.9, a: 0.75, t: 3300 }, Cl: { m: 0.2, k: 1.2, a: 1.05, t: 2300 }, Na: { m: 0.7, k: 0.5, a: 1.15, t: 1900 }, Fe: { m: 1.2, k: 0.5, a: 1.7, t: 1350 }, He: { m: 0.4, k: 1.2, a: 0.45, t: 4300 }, Ne: { m: 0.55, k: 0.4, a: 0.85, t: 3000 } };
  const SONGS = { menu: 'ses/menu.mp3', 0: 'ses/lab.mp3', 1: 'ses/neon.mp3', 2: 'ses/tuz.mp3' }, R = (a, b) => a + Math.random() * (b - a);
  let ac = null, out, wet, nb; const buf = {}, tags = {};
  const A = (EP.audio = { on: true, music: true, vol: { m: 1, e: 1, s: 1 } }); // vol: müzik, efekt ve dövüşçü sesi düzeyleri

  A.init = function () {
    if (ac) { if (ac.state !== 'running') { const p = ac.resume(); if (p) p.catch(() => {}); } return; }
    const K = g.AudioContext || g.webkitAudioContext; if (!K) return;
    ac = new K(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 7; lim.attack.value = 0.002; lim.release.value = 0.16; lim.connect(ac.destination); out = ac.createGain(); out.gain.value = A.on ? 0.9 : 0; out.connect(lim);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 1.6, ac.sampleRate); for (const c of [0, 1]) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); } const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = 0.22; wet.connect(cv).connect(out);
    for (const n in SRC) load(n);
  };
  // Sayfa dosyadan açılınca fetch çalışmaz, o zaman <audio> etiketi kullanılır
  async function load(n) { try { if (g.location.protocol === 'file:') throw 0; const r = await fetch(SRC[n]); if (!r.ok) throw 0; buf[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch (e) { const t = (tags[n] = new Audio(SRC[n])); t.preload = 'auto'; } }
  A.setOn = (v) => { A.on = v; if (out) out.gain.value = v ? 0.9 : 0; };

  // --- kayıt çalma ve üretilen katmanlar ---
  function smp(n, vol, o) {
    if (!ac || !A.on) return; o = o || {}; vol *= SRC[n].includes('dovuscu') ? A.vol.s : A.vol.e; const rate = (o.rate || 1) * R(0.95, 1.05);
    if (buf[n]) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; v.gain.value = vol; let q = v; if (ac.createStereoPanner) { q = ac.createStereoPanner(); q.pan.value = Math.max(-0.7, Math.min(0.7, o.pan || 0)); v.connect(q); } s.connect(v); q.connect(out); if (o.wet !== 0) q.connect(wet); if (o.dur) s.start(ac.currentTime + (o.at || 0), o.from, o.dur); else s.start(ac.currentTime + (o.at || 0)); if (o.keep) o.keep.v = v; if (o.cut) { v.gain.setValueAtTime(vol, ac.currentTime + o.cut * 0.6); v.gain.linearRampToValueAtTime(0, ac.currentTime + o.cut); s.stop(ac.currentTime + o.cut + 0.02); } }
    else if (tags[n]) { const t = tags[n].cloneNode(); t.volume = Math.min(1, vol); t.playbackRate = rate; if (o.dur) { t.currentTime = o.from; setTimeout(() => t.pause(), o.dur * 1000 / rate); } const p = t.play(); if (p) p.catch(() => {}); }
  }
  function tone(f0, f1, dur, type, vol, at, w) { if (!ac || !A.on) return; const t = ac.currentTime + (at || 0), o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + dur); q.gain.setValueAtTime(0.0001, t); q.gain.linearRampToValueAtTime(vol * A.vol.e + 0.0001, t + 0.004); q.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(q).connect(out); if (w) q.connect(wet); o.start(t); o.stop(t + dur + 0.02); }
  function noise(dur, f0, f1, vol, type, at, Q) { if (!ac || !A.on) return; const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = nb; s.loop = true; fl.type = type || 'lowpass'; fl.Q.value = Q || 0.7; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); q.gain.setValueAtTime(vol * A.vol.e + 0.0001, t); q.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl).connect(q).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }
  const sub = (v, f, d) => tone(f || 95, 30, d || 0.32, 'sine', v);
  const L = {
    jab: (p) => { smp('yumruk' + (1 + Math.floor(Math.random() * 4)), 0.8, { pan: p }); sub(0.35, 140, 0.12); },
    mid: (p) => { smp('yumruk' + (1 + Math.floor(Math.random() * 4)), 1, { pan: p, rate: 0.82 }); sub(0.6, 110, 0.22); noise(0.09, 4200, 500, 0.22); },
    heavy: (p) => { smp('agir', 1.1, { pan: p }); smp('yumruk1', 0.7, { pan: p, rate: 0.7 }); sub(0.95, 92, 0.5); },
    massive: (p) => { smp('agir', 1.1, { pan: p, rate: 0.85 }); smp('patlama', 0.7, { pan: p, rate: 1.15, cut: 1.6 }); sub(1.1, 80, 0.8); },
    block: (p) => smp('blok', 0.6, { pan: p, cut: 0.4 }), whiff: (p) => smp(Math.random() < 0.5 ? 'savur1' : 'savur2', 0.32, { pan: p, wet: 0 }), whiffBig: (p) => smp('savur1', 0.6, { pan: p, rate: 0.72 }),
    step: () => noise(0.05, 420, 120, 0.14), land: () => { noise(0.1, 600, 90, 0.4); sub(0.25, 90, 0.12); }, slam: (p) => { smp('yere', 0.95, { pan: p }); sub(0.9, 75, 0.4); },
    shoot: (p) => smp('atis', 0.65, { pan: p, cut: 1 }), gas: (p) => smp('gaz', 0.6, { pan: p }), fire: (p) => smp('alev', 0.75, { pan: p }), zap: (p) => smp('simsek', 0.55, { pan: p }), ors: (p) => { smp('ors', 0.75, { pan: p }); sub(0.6, 85, 0.4); }, glass: (p) => smp('kirik', 0.75, { pan: p }), wave: (p) => smp('dalga', 0.95, { pan: p }),
    tokus: (p) => { smp('yumruk2', 0.55, { pan: p, rate: 0.9 }); smp('blok', 0.35, { pan: p, rate: 0.8, cut: 0.25 }); sub(0.4, 105, 0.16); }, // maç sonunda dostça tokuşan yumruklar
    boom: (p) => { smp('patlama', 1.1, { pan: p }); sub(1.1, 70, 1.1); }, beam: (big) => { const d = big ? 1.1 : 0.42; tone(big ? 210 : 420, big ? 70 : 160, d, 'sawtooth', big ? 0.4 : 0.22, 0, 1); tone(big ? 213 : 431, big ? 68 : 150, d, 'square', big ? 0.24 : 0.12, 0, 1); noise(d, 5200, 900, big ? 0.5 : 0.24, 'bandpass', 0, 1.2); smp('simsek', big ? 0.7 : 0.3, { rate: 0.75 }); if (big) sub(1, 90, 1.1); },
    super: () => { smp('super', 0.85, { wet: 0, cut: 1.2 }); sub(1, 60, 0.9); duck(0.25, 0.9); }, ambient: () => {},
    su: (p) => { smp('dalga', 0.5, { pan: p, rate: 1.35, cut: 0.9 }); noise(0.5, 700, 2400, 0.16, 'bandpass', 0, 1.2); }, cam: (p) => { smp('kirik', 0.4, { pan: p, rate: 1.35, cut: 0.6 }); tone(2600, 2300, 0.12, 'triangle', 0.05, 0.02); }, tin: (p) => { for (const [f, a] of [[1760, 0], [2640, 0.03], [3520, 0.06]]) tone(f, f * 0.99, 0.35, 'sine', 0.06, a, 1); smp('atis', 0.35, { pan: p, cut: 0.6 }); }, // su, kırık kristal ve elmas tınısı
    mini: (p) => { smp('atis', 0.42, { pan: p, rate: 1.5, cut: 0.4 }); tone(900, 320, 0.09, 'triangle', 0.14); }, sek: (p) => { smp('blok', 0.4, { pan: p, rate: 1.25, cut: 0.25 }); sub(0.4, 130, 0.14); },
    balon: (p) => { smp('gaz', 0.4, { pan: p, rate: 0.8 }); tone(180, 420, 0.28, 'sine', 0.2); }, kanca: (p) => { for (let i = 0; i < 6; i++) tone(1500 + (i % 2) * 420, 1200, 0.05, 'triangle', 0.09, i * 0.035); smp('savur2', 0.6, { pan: p, rate: 0.8 }); smp('ors', 0.3, { pan: p, rate: 1.5 }); },
    zincir: (p) => { for (let i = 0; i < 9; i++) tone(1900 + (i % 3) * 330, 1500, 0.045, 'triangle', 0.07, i * 0.03); smp('ors', 0.28, { pan: p, rate: 1.7, cut: 0.5 }); smp('savur1', 0.35, { pan: p }); }, canvur: (p) => { smp('ors', 0.5, { pan: p, rate: 1.35, cut: 0.6 }); smp('kirik', 0.35, { pan: p, rate: 1.1, cut: 0.5 }); smp('yumruk2', 0.8, { pan: p }); sub(0.5, 120, 0.2); }, // bar baskını
    ayna: (p) => { for (const [f, a] of [[220, 0], [233, 0.02], [329, 0.1], [349, 0.12]]) tone(f, f * 0.94, 1.1, 'sine', 0.1, a, 1); noise(0.7, 400, 1800, 0.08, 'bandpass', 0, 3); }, hipnoz: () => { for (let i = 0; i < 4; i++) { tone(174, 168, 0.5, 'sine', 0.12, i * 0.42, 1); tone(261, 252, 0.5, 'sine', 0.07, i * 0.42 + 0.05, 1); } duck(0.5, 1.6); },
    tutsu: (p) => { smp('gaz', 0.55, { pan: p, rate: 0.62 }); noise(1.1, 900, 260, 0.14); smp('alev', 0.22, { pan: p, rate: 0.8, cut: 0.8 }); }, uyku: () => { tone(330, 196, 0.9, 'sine', 0.12, 0, 1); tone(247, 147, 1.1, 'sine', 0.1, 0.15, 1); },
    grab: (p) => { smp('blok', 0.5, { pan: p, rate: 1.4, cut: 0.2 }); smp('savur2', 0.4, { pan: p, rate: 0.8 }); }, power: () => { tone(110, 440, 0.45, 'sawtooth', 0.16, 0, 1); tone(165, 660, 0.45, 'triangle', 0.25, 0, 1); noise(0.4, 500, 5000, 0.16, 'bandpass'); },
    recine: () => { tone(260, 90, 0.4, 'sine', 0.3); noise(0.35, 500, 160, 0.2); smp('gaz', 0.3, { rate: 0.7 }); }, react: () => { smp('patlama', 1, { rate: 0.9 }); smp('kirik', 0.8); for (const [i, f] of [196, 294, 392, 587].entries()) tone(f, f, 1.6, 'triangle', 0.16, i * 0.05, 1); duck(0.35, 1.6); },
    ui: () => { noise(0.03, 6000, 3000, 0.1, 'bandpass'); tone(320, 260, 0.05, 'triangle', 0.14); }, pick: () => { smp('blok', 0.4, { rate: 1.5, cut: 0.25 }); tone(130, 130, 0.22, 'sawtooth', 0.1, 0, 1); }, ok: () => { smp('agir', 0.8, { cut: 0.8 }); smp('savur1', 0.5, { rate: 0.8 }); sub(0.8, 80, 0.5); },
    round: () => { sub(0.9, 70, 0.7); smp('yere', 0.4, { rate: 0.7 }); }, go: () => { smp('ors', 0.6, { rate: 0.8 }); smp('agir', 0.9, { rate: 0.9 }); sub(1, 75, 0.6); }, ko: () => { smp('patlama', 1, { rate: 0.8 }); smp('agir', 1.1, { rate: 0.7 }); sub(1.2, 60, 1.4); duck(0.15, 1.6); }, win: () => { for (const [i, f] of [147, 220, 294, 440].entries()) tone(f, f, 1.4, 'sawtooth', 0.07, i * 0.09, 1); },
  };
  A.play = (n, ...a) => { if (ac && A.on && L[n]) L[n](...a); };

  // --- dövüşçünün kendi sesi: aynı anda tek ses çıkarır, önemli olan önemsizi keser ---
  const RANK = { a: 1, b: 2, h: 3, c: 4, k: 5 }, say = [0, 1].map(() => ({ end: 0, rank: 0, last: '', v: null })), foot = [0, 0], was = ['', ''];
  function voice(i, f, kind, vol, p, chance) {
    const now = ac ? ac.currentTime : 0, q = say[i], list = VOX[f.id][kind]; if (!ac || !A.on || Math.random() > (chance ?? 1) || (now < q.end && RANK[kind] <= q.rank)) return;
    let n = Math.floor(Math.random() * list.length); if (list.length > 1 && kind + n === q.last) n = (n + 1) % list.length;
    if (q.v && now < q.end) q.v.gain.setTargetAtTime(0, now, 0.02);
    const [from, dur] = list[n], keep = {}; smp('v' + f.id, vol, { pan: p, from, dur, keep }); Object.assign(q, { end: now + dur + (kind === 'a' ? 0.35 : 0.12), rank: RANK[kind], last: kind + n, v: keep.v });
  }
  function rustle(id, v, p) { const G = GEAR[id]; noise(0.13, 1500, 3200, 0.07 * G.k * v, 'bandpass', 0, 0.8); if (G.m > 0.3) for (const [k, d] of [[1, 0], [1.47, 0.03], [2.1, 0.055]]) tone(G.t * k * R(0.94, 1.06), G.t * k * 0.97, 0.07, 'triangle', 0.022 * G.m * v, d); }
  function footfall(id, v) { const G = GEAR[id]; noise(0.06, 520, 110, 0.15 * G.a * v); tone(105 - G.a * 18, 40, 0.07, 'sine', 0.13 * G.a * v); if (G.m > 0.6) tone(G.t * R(0.9, 1.1), G.t * 0.9, 0.05, 'triangle', 0.016 * G.m * v); }
  A.sample = (id) => { say[0].end = 0; voice(0, { id }, 'a', 0.6, 0, 1); }; // ses düzeyi ekranındaki örnek
  // Motorun olay üretmediği hareketler: yürüyüş adımı, çömelme, doğrulma ve ayağa kalkma
  A.moves = function (s, frozen) {
    if (!ac || !A.on || frozen || s.phase !== 'fight') return;
    for (const i of [0, 1]) {
      const f = s.f[i], p = (f.x - 620) / 900, st = f.st, old = was[i]; was[i] = st;
      if (st === 'walk') { foot[i] += Math.abs(f.vx); if (foot[i] > 62) { foot[i] = 0; footfall(f.id, 0.8); rustle(f.id, 0.45, p); } } else foot[i] = 40;
      if (st === old) continue;
      if (st === 'crouch' || (old === 'crouch' && st === 'idle')) rustle(f.id, 0.8, p); else if (st === 'getup') { rustle(f.id, 1.3, p); footfall(f.id, 1); voice(i, f, 'a', 0.3, p, 0.6); }
    }
  };

  // --- müzik: iki çalar arasında yumuşak geçiş, döngü de aynı geçişi kullanır ---
  const VOL = 0.42; let cur = null, old = [], want = null, dk = 1, dkT = 0, timer = 0;
  function duck(v, sec) { dk = v; dkT = performance.now() + sec * 1000; }
  // iPhone'da <audio> sesi koddan kısılamaz, orada müzik ses düğümünden geçirilir (dosyadan açılınca geçirilemez)
  const kisilmaz = (() => { try { const t = new Audio(); t.volume = 0.5; return Math.abs(t.volume - 0.5) > 0.01; } catch (e) { return false; } })() && g.location.protocol !== 'file:';
  const ayar = (q, v) => { if (q.d) q.d.gain.value = v; else q.t.volume = v; };
  const start = (k) => { const t = new Audio(SONGS[k]); t.preload = 'auto'; let d = null; if (kisilmaz && ac) { d = ac.createGain(); d.gain.value = 0; ac.createMediaElementSource(t).connect(d).connect(ac.destination); } else t.volume = 0; const p = t.play(); if (p) p.catch(() => { if (cur && cur.t === t) cur = null; }); return { t, d, k, v: 0 }; };
  function mix() {
    if (performance.now() > dkT) dk += (1 - dk) * 0.06; const on = A.music && A.on && !document.hidden;
    if (!on) { for (const q of [cur, ...old]) if (q && !q.t.paused) q.t.pause(); return; }
    if (cur && cur.k !== want) { old.push(cur); cur = null; } if (!cur && want != null && ac) cur = start(want); if (!cur) return; if (cur.t.paused && !cur.t.ended && cur.t.currentTime > 0) { const p = cur.t.play(); if (p) p.catch(() => {}); }
    if (cur.t.duration && cur.t.currentTime > cur.t.duration - 2.6) { old.push(cur); cur = start(want); cur.v = 0.5; }
    cur.v = Math.min(1, cur.v + 0.05); ayar(cur, VOL * A.vol.m * cur.v * dk); old = old.filter((q) => { q.v -= 0.035; if (q.v <= 0) { q.t.pause(); q.t.removeAttribute('src'); if (q.d) q.d.disconnect(); return false; } ayar(q, VOL * A.vol.m * q.v * dk); return true; });
  }
  A.song = (k) => { want = k; if (!timer) timer = setInterval(mix, 50); };

  A.onEvent = function (s, e) {
    const f = s.f[e.i], p = ((e.x ?? (f ? f.x : 620)) - 620) / 900;
    if (e.type === 'move') {
      const m = e.m; rustle(f.id, m.tier > 1 ? 1.4 : 1, p);
      if (m.slot === 'super') voice(e.i, f, 'c', 0.95, p); else if (m.slot === 'move' && !m.dmg) voice(e.i, f, 'a', 0.4, p, 0.6); else if (m.special || m.throw || m.grab) voice(e.i, f, 'b', 0.62, p, 0.85); else if (m.tier > 1) voice(e.i, f, 'b', 0.55, p, 0.6); else voice(e.i, f, 'a', 0.45, p, 0.3);
    } else if (e.type === 'jump') { rustle(f.id, 1.2, p); footfall(f.id, 1.1); voice(e.i, f, 'a', 0.32, p, 0.35); } else if (e.type === 'land') { rustle(f.id, 1, p); footfall(f.id, 1.3); } else if (e.type === 'thud') rustle(f.id, 1.8, p); else if (e.type === 'block') rustle(f.id, 1, p);
    switch (e.type) {
      case 'hit': { const sp = e.m.slot === 'super'; if (e.m.slot === 'proj' && e.dmg < 20) break; A.play(sp ? 'massive' : e.heavy ? 'heavy' : e.m.tier > 1 ? 'mid' : 'jab', p); const id = f.id; if (e.m.special || e.m.el) A.play({ H: 'zap', O: 'su', Cl: 'cam', Na: 'fire', Fe: 'ors', Ne: 'cam', C: 'tin', He: 'gas' }[id], p); const D = s.f[e.d]; rustle(D.id, e.heavy ? 1.6 : 1, p); voice(e.d, D, 'h', e.heavy ? 0.7 : 0.55, p, e.heavy || sp ? 1 : e.combo > 2 ? 0.35 : 0.6); break; }
      case 'block': A.play('block', p); break; case 'armor': A.play('ors', p); break; case 'jump': A.play('whiff', p); break; case 'land': A.play('land', p); break; case 'thud': A.play('slam', p); break;
      case 'shoot': A.play({ ball: 'tin', cloud: 'cam', air: 'su', bomba: 'whiffBig', proton: 'mini', balloon: 'balon', su: 'su', kiymik: 'cam', cam: 'cam', cevher: 'whiffBig', tutsu: 'fire' }[e.k] || 'shoot', p); break; case 'sek': A.play('sek', p); break; case 'patla': if (e.k === 'bomba') { A.play('fire', p); A.play('boom', p); } else A.play({ tutsu: 'tutsu', su: 'su', kiymik: 'cam' }[e.k] || 'sek', p); break;
      case 'bar': if (e.k === 'sicra') { A.play('whiffBig', p); voice(e.i, f, 'b', 0.6, p, 0.8); } else if (e.k === 'vur') { A.play('canvur', p); voice(e.d, s.f[e.d], 'h', 0.5, p); } else if (e.k === 'salla') A.play('whiff', p); else A.play('zincir', p); break;
      case 'ayna': A.play('ayna', p); break; case 'buyu': A.play(e.k === 'hipnoz' ? 'hipnoz' : 'uyku'); break; case 'balon': A.play('balon', p); break;
      case 'firlat': A.play('whiffBig', p); if (e.m.grab.carp) { A.play('slam', p); A.play('heavy', p); } break;
      case 'karsi': A.play('sek', p); A.play('whiffBig', p); if (e.proj) A.play('power', p); voice(e.i, f, 'b', 0.6, p, 0.8); break; case 'tepe': A.play('land', p); rustle(f.id, 1.3, p); break; case 'geldi': A.play('ors', p); break;
      case 'grab': A.play('grab', p); break; case 'absorb': case 'ozoneblock': A.play('zap', p); A.play('power'); break; case 'buff': case 'steal': A.play('power'); break;
      case 'debuff': A.play(e.k === 'squeak' ? 'recine' : 'cam', p); break; case 'super': A.play('super'); break; case 'break': A.play('glass', p); A.play('heavy', p); break; case 'clash': A.play('ors', p); A.play('heavy', p); break; case 'escape': A.play('mid', p); A.play('whiffBig', p); break; case 'blink': A.play('cam', p); break; case 'release': A.play('fire', p); break;
      case 'active': { const x = e.m.fx; if (x === 'flood') { A.play('fire', p); A.play('boom', p); } else if (x === 'fusion' || x === 'meteor') { A.play('boom', p); A.play(x === 'fusion' ? 'zap' : 'fire', p); } else if (x === 'bleach') { A.play('glass', p); A.play('power'); } else if (x === 'ozone') { A.play('power'); A.play('wave', p); } else if (x === 'laser') { A.play('cam', p); A.play('whiffBig', p); } else if (e.m.beam || x === 'pillar') { A.play('fire', p); if (x === 'bigbeam') A.play('beam', true); } else if (x === 'bellows') A.play('wave', p); else if (x === 'pop' || x === 'rocket') A.play('zap', p); else if (x === 'flash' || x === 'splash') A.play('fire', p); else if (x === 'fan' || x === 'kule') A.play('cam', p); else if (x === 'sarmal') { A.play('balon', p); A.play('whiffBig', p); } else if (x === 'dalis') { A.play('whiffBig', p); A.play({ H: 'zap', O: 'su', Na: 'fire', Cl: 'cam', Ne: 'cam' }[f.id] || 'whiff', p); } else if (x === 'anvil') A.play('whiffBig', p); else if (x === 'magnet') A.play('kanca', p); else if (e.m.box) A.play(e.m.tier > 1 ? 'whiffBig' : 'whiff', p); break; }
      case 'go': A.play('go'); break; case 'dost': rustle(s.f[0].id, 1, p); rustle(s.f[1].id, 1, p); if (e.k === 'tok') A.play('tokus', p); break; case 'ko': A.play('ko'); if (!e.time) for (const i of [0, 1]) if (e.w !== i) voice(i, s.f[i], 'k', 0.9, 0); break;
    }
  };
})(globalThis);
