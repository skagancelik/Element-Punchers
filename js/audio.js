// Müzik ve efekt sesleri. Kayıtlar ses/ klasöründe, alt vuruşlar ve boşluğu dolduran katmanlar kodla üretilir.
(function (g) {
  const EP = (g.EP = g.EP || {});
  const WAV = ['yumruk1', 'yumruk2', 'yumruk3', 'yumruk4', 'agir', 'blok', 'savur1', 'savur2', 'yere'], MP3 = ['alev', 'atis', 'dalga', 'gaz', 'kirik', 'ors', 'patlama', 'seyirci', 'simsek', 'super'];
  const SRC = {}; for (const n of WAV) SRC[n] = `ses/${n}.wav`; for (const n of MP3) SRC[n] = `ses/${n}.mp3`;
  const SONGS = { menu: 'ses/menu.mp3', 0: 'ses/lab.mp3', 1: 'ses/neon.mp3', 2: 'ses/tuz.mp3' }, R = (a, b) => a + Math.random() * (b - a);
  let ac = null, out, wet, nb; const buf = {}, tags = {};
  const A = (EP.audio = { on: true, music: true });

  A.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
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
    if (!ac || !A.on) return; o = o || {}; const rate = (o.rate || 1) * R(0.95, 1.05);
    if (buf[n]) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; v.gain.value = vol; let q = v; if (ac.createStereoPanner) { q = ac.createStereoPanner(); q.pan.value = Math.max(-0.7, Math.min(0.7, o.pan || 0)); v.connect(q); } s.connect(v); q.connect(out); if (o.wet !== 0) q.connect(wet); s.start(ac.currentTime + (o.at || 0)); if (o.cut) { v.gain.setValueAtTime(vol, ac.currentTime + o.cut * 0.6); v.gain.linearRampToValueAtTime(0, ac.currentTime + o.cut); s.stop(ac.currentTime + o.cut + 0.02); } }
    else if (tags[n]) { const t = tags[n].cloneNode(); t.volume = Math.min(1, vol); t.playbackRate = rate; const p = t.play(); if (p) p.catch(() => {}); }
  }
  function tone(f0, f1, dur, type, vol, at, w) { if (!ac || !A.on) return; const t = ac.currentTime + (at || 0), o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + dur); q.gain.setValueAtTime(0.0001, t); q.gain.linearRampToValueAtTime(vol, t + 0.004); q.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(q).connect(out); if (w) q.connect(wet); o.start(t); o.stop(t + dur + 0.02); }
  function noise(dur, f0, f1, vol, type, at, Q) { if (!ac || !A.on) return; const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), fl = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = nb; s.loop = true; fl.type = type || 'lowpass'; fl.Q.value = Q || 0.7; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); q.gain.setValueAtTime(vol, t); q.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl).connect(q).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }
  const sub = (v, f, d) => tone(f || 95, 30, d || 0.32, 'sine', v);
  const L = {
    jab: (p) => { smp('yumruk' + (1 + Math.floor(Math.random() * 4)), 0.8, { pan: p }); sub(0.35, 140, 0.12); },
    mid: (p) => { smp('yumruk' + (1 + Math.floor(Math.random() * 4)), 1, { pan: p, rate: 0.82 }); sub(0.6, 110, 0.22); noise(0.09, 4200, 500, 0.22); },
    heavy: (p) => { smp('agir', 1.1, { pan: p }); smp('yumruk1', 0.7, { pan: p, rate: 0.7 }); sub(0.95, 92, 0.5); },
    massive: (p) => { smp('agir', 1.1, { pan: p, rate: 0.85 }); smp('patlama', 0.7, { pan: p, rate: 1.15, cut: 1.6 }); sub(1.1, 80, 0.8); },
    block: (p) => smp('blok', 0.6, { pan: p, cut: 0.4 }), whiff: (p) => smp(Math.random() < 0.5 ? 'savur1' : 'savur2', 0.32, { pan: p, wet: 0 }), whiffBig: (p) => smp('savur1', 0.6, { pan: p, rate: 0.72 }),
    step: () => noise(0.05, 420, 120, 0.14), land: () => { noise(0.1, 600, 90, 0.4); sub(0.25, 90, 0.12); }, slam: (p) => { smp('yere', 0.95, { pan: p }); sub(0.9, 75, 0.4); },
    shoot: (p) => smp('atis', 0.65, { pan: p, cut: 1 }), gas: (p) => smp('gaz', 0.6, { pan: p }), fire: (p) => smp('alev', 0.75, { pan: p }), zap: (p) => smp('simsek', 0.55, { pan: p }), ors: (p) => { smp('ors', 0.75, { pan: p }); sub(0.6, 85, 0.4); }, glass: (p) => smp('kirik', 0.75, { pan: p }), wave: (p) => smp('dalga', 0.95, { pan: p }),
    boom: (p) => { smp('patlama', 1.1, { pan: p }); sub(1.1, 70, 1.1); }, beam: (big) => { const d = big ? 1.1 : 0.42; tone(big ? 210 : 420, big ? 70 : 160, d, 'sawtooth', big ? 0.4 : 0.22, 0, 1); tone(big ? 213 : 431, big ? 68 : 150, d, 'square', big ? 0.24 : 0.12, 0, 1); noise(d, 5200, 900, big ? 0.5 : 0.24, 'bandpass', 0, 1.2); smp('simsek', big ? 0.7 : 0.3, { rate: 0.75 }); if (big) sub(1, 90, 1.1); },
    super: () => { smp('super', 0.85, { wet: 0, cut: 1.2 }); sub(1, 60, 0.9); duck(0.25, 0.9); }, cheer: (v) => smp('seyirci', v || 0.6, { wet: 0 }), ambient: () => {},
    grab: (p) => { smp('blok', 0.5, { pan: p, rate: 1.4, cut: 0.2 }); smp('savur2', 0.4, { pan: p, rate: 0.8 }); }, power: () => { tone(110, 440, 0.45, 'sawtooth', 0.16, 0, 1); tone(165, 660, 0.45, 'triangle', 0.25, 0, 1); noise(0.4, 500, 5000, 0.16, 'bandpass'); },
    squeak: () => { tone(420, 900, 0.16, 'sine', 0.22); tone(900, 620, 0.2, 'sine', 0.2, 0.14); smp('gaz', 0.35, { rate: 1.5 }); }, react: () => { smp('patlama', 1, { rate: 0.9 }); smp('kirik', 0.8); for (const [i, f] of [196, 294, 392, 587].entries()) tone(f, f, 1.6, 'triangle', 0.16, i * 0.05, 1); duck(0.35, 1.6); },
    ui: () => { noise(0.03, 6000, 3000, 0.1, 'bandpass'); tone(320, 260, 0.05, 'triangle', 0.14); }, pick: () => { smp('blok', 0.4, { rate: 1.5, cut: 0.25 }); tone(130, 130, 0.22, 'sawtooth', 0.1, 0, 1); }, ok: () => { smp('agir', 0.8, { cut: 0.8 }); smp('savur1', 0.5, { rate: 0.8 }); sub(0.8, 80, 0.5); },
    round: () => { sub(0.9, 70, 0.7); smp('yere', 0.4, { rate: 0.7 }); }, go: () => { smp('ors', 0.6, { rate: 0.8 }); smp('agir', 0.9, { rate: 0.9 }); sub(1, 75, 0.6); }, ko: () => { smp('patlama', 1, { rate: 0.8 }); smp('agir', 1.1, { rate: 0.7 }); smp('seyirci', 0.8, { at: 0.35, wet: 0 }); sub(1.2, 60, 1.4); duck(0.15, 1.6); }, win: () => { smp('seyirci', 0.55, { wet: 0 }); for (const [i, f] of [147, 220, 294, 440].entries()) tone(f, f, 1.4, 'sawtooth', 0.07, i * 0.09, 1); },
  };
  A.play = (n, ...a) => { if (ac && A.on && L[n]) L[n](...a); };

  // --- müzik: iki çalar arasında yumuşak geçiş, döngü de aynı geçişi kullanır ---
  const VOL = 0.42; let cur = null, old = [], want = null, dk = 1, dkT = 0, timer = 0;
  function duck(v, sec) { dk = v; dkT = performance.now() + sec * 1000; }
  const start = (k) => { const t = new Audio(SONGS[k]); t.preload = 'auto'; t.volume = 0; const p = t.play(); if (p) p.catch(() => { if (cur && cur.t === t) cur = null; }); return { t, k, v: 0 }; };
  function mix() {
    if (performance.now() > dkT) dk += (1 - dk) * 0.06; const on = A.music && A.on && !document.hidden;
    if (!on) { for (const q of [cur, ...old]) if (q && !q.t.paused) q.t.pause(); return; }
    if (cur && cur.k !== want) { old.push(cur); cur = null; } if (!cur && want != null && ac) cur = start(want); if (!cur) return; if (cur.t.paused && !cur.t.ended && cur.t.currentTime > 0) { const p = cur.t.play(); if (p) p.catch(() => {}); }
    if (cur.t.duration && cur.t.currentTime > cur.t.duration - 2.6) { old.push(cur); cur = start(want); cur.v = 0.5; }
    cur.v = Math.min(1, cur.v + 0.05); cur.t.volume = VOL * cur.v * dk; old = old.filter((q) => { q.v -= 0.035; if (q.v <= 0) { q.t.pause(); q.t.removeAttribute('src'); return false; } q.t.volume = VOL * q.v * dk; return true; });
  }
  A.song = (k) => { want = k; if (!timer) timer = setInterval(mix, 50); };

  A.onEvent = function (s, e) {
    const f = s.f[e.i], p = ((e.x ?? (f ? f.x : 620)) - 620) / 900;
    switch (e.type) {
      case 'hit': { const sp = e.m.slot === 'super'; if (e.m.slot === 'proj' && e.dmg < 20) break; A.play(sp ? 'massive' : e.heavy ? 'heavy' : e.m.tier > 1 ? 'mid' : 'jab', p); const id = f.id; if (e.m.special || e.m.el) A.play({ H: 'fire', O: 'gas', Cl: 'gas', Na: 'zap', Fe: 'ors', Ne: 'zap', C: 'mid', He: 'gas' }[id], p); if (e.combo === 4 || e.combo === 7) A.play('cheer', 0.3); break; }
      case 'block': A.play('block', p); break; case 'armor': A.play('ors', p); break; case 'jump': A.play('whiff', p); break; case 'land': A.play('land', p); break; case 'thud': A.play('slam', p); break;
      case 'shoot': A.play(e.k === 'cloud' ? 'gas' : 'shoot', p); if (e.k === 'electron') A.play('zap', p); break;
      case 'grab': A.play('grab', p); break; case 'absorb': case 'ozoneblock': A.play('zap', p); A.play('power'); break; case 'buff': case 'steal': A.play('power'); break;
      case 'debuff': A.play(e.k === 'squeak' ? 'squeak' : 'gas', p); break; case 'super': A.play('super'); break; case 'break': A.play('glass', p); A.play('heavy', p); break; case 'clash': A.play('ors', p); A.play('heavy', p); break; case 'escape': A.play('mid', p); A.play('whiffBig', p); break; case 'blink': A.play('zap', p); break; case 'release': A.play('fire', p); break;
      case 'active': { const x = e.m.fx; if (x === 'flood') { A.play('wave', p); A.play('boom', p); } else if (x === 'fusion' || x === 'meteor') { A.play('boom', p); A.play('fire', p); } else if (x === 'bleach') { A.play('gas', p); A.play('wave', p); } else if (x === 'ozone') { A.play('power'); A.play('zap', p); } else if (e.m.beam || x === 'pillar') A.play('beam', x === 'bigbeam'); else if (x === 'pop' || x === 'rocket' || x === 'burst') A.play('fire', p); else if (x === 'anvil') A.play('whiffBig', p); else if (x === 'magnet') A.play('power'); else if (e.m.box) A.play(e.m.tier > 1 ? 'whiffBig' : 'whiff', p); break; }
      case 'go': A.play('go'); break; case 'ko': A.play('ko'); break;
    }
  };
})(globalThis);
