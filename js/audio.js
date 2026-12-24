// Bütün sesler kodla üretilir, dosya yok.
(function (g) {
  const EP = (g.EP = g.EP || {});
  let ac = null, out, musicBus, nb, timer = 0, next = 0, step = 0, song = 0;
  const A = (EP.audio = { on: true, music: true });
  A.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const K = g.AudioContext || g.webkitAudioContext; if (!K) return;
    ac = new K(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    out = ac.createGain(); out.gain.value = A.on ? 0.55 : 0; out.connect(comp); musicBus = ac.createGain(); musicBus.gain.value = 0.3; musicBus.connect(out);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  A.setOn = (v) => { A.on = v; if (out) out.gain.value = v ? 0.55 : 0; };
  function tone(f0, f1, dur, type, vol, at, bus) { if (!ac) return; const t = at || ac.currentTime, o = ac.createOscillator(), q = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); q.gain.setValueAtTime(vol ?? 0.3, t); q.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(q).connect(bus || out); o.start(t); o.stop(t + dur + 0.02); }
  function noise(dur, f0, f1, vol, at, bus, type) { if (!ac) return; const t = at || ac.currentTime, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = nb; s.loop = true; fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); q.gain.setValueAtTime(vol, t); q.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl).connect(q).connect(bus || out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }
  const L = {
    hit() { noise(0.11, 2600, 300, 0.6); tone(230, 70, 0.12, 'triangle', 0.6); }, heavy() { noise(0.24, 3400, 160, 0.9); tone(170, 38, 0.28, 'sine', 0.95); },
    block() { tone(620, 420, 0.07, 'square', 0.16); noise(0.05, 5000, 2000, 0.25); }, whiff() { noise(0.09, 900, 2600, 0.16, 0, 0, 'bandpass'); },
    jump() { tone(260, 560, 0.13, 'triangle', 0.24); }, land() { noise(0.07, 700, 150, 0.25); }, shoot() { tone(720, 240, 0.2, 'sawtooth', 0.16); noise(0.14, 3000, 700, 0.2); },
    beam() { tone(1300, 500, 0.28, 'sawtooth', 0.15); tone(1310, 480, 0.28, 'square', 0.08); }, boom() { noise(0.7, 2400, 60, 1); tone(120, 28, 0.7, 'sine', 1); }, pop() { tone(420, 1300, 0.06, 'square', 0.25); noise(0.09, 5200, 900, 0.5); },
    grab() { tone(300, 640, 0.1, 'square', 0.18); tone(640, 320, 0.12, 'square', 0.14, ac && ac.currentTime + 0.1); }, absorb() { tone(300, 1200, 0.25, 'sine', 0.35); },
    squeak() { tone(1500, 2300, 0.12, 'sine', 0.3); tone(2300, 1300, 0.18, 'sine', 0.3, ac && ac.currentTime + 0.12); },
    super() { [392, 523, 659, 1046].forEach((f, i) => tone(f, f * 1.01, 0.22, 'square', 0.2, ac && ac.currentTime + i * 0.055)); noise(0.5, 400, 6000, 0.25); },
    ui() { tone(680, 820, 0.06, 'square', 0.13); }, ok() { tone(523, 523, 0.07, 'square', 0.16); tone(784, 784, 0.13, 'square', 0.16, ac && ac.currentTime + 0.07); },
    bell() { tone(1180, 1160, 0.8, 'triangle', 0.4); tone(1770, 1750, 0.5, 'sine', 0.2); }, ko() { tone(520, 60, 0.9, 'sawtooth', 0.35); L.boom(); },
    win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, f, 0.2, 'square', 0.17, ac && ac.currentTime + i * 0.12)); }, magic() { [880, 1108, 1318, 1760, 2217].forEach((f, i) => tone(f, f, 0.35, 'sine', 0.2, ac && ac.currentTime + i * 0.07)); },
  };
  A.play = (n) => { if (ac && A.on && L[n]) L[n](); };

  // Küçük bir adım dizici: menü ve dövüş için iki şarkı
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const SONGS = [
    { bpm: 108, bass: [48, 0, 55, 0, 45, 0, 52, 0, 41, 0, 48, 0, 43, 0, 50, 55], lead: [76, 0, 79, 0, 84, 0, 79, 76, 72, 0, 76, 0, 81, 0, 76, 0, 77, 0, 81, 0, 84, 0, 81, 77, 79, 0, 83, 0, 86, 83, 79, 0], drum: 0 },
    { bpm: 142, bass: [45, 45, 57, 45, 45, 57, 45, 57, 41, 41, 53, 41, 43, 43, 55, 43], lead: [69, 0, 72, 76, 0, 76, 74, 72, 74, 0, 76, 0, 69, 0, 0, 67, 65, 0, 69, 72, 0, 72, 71, 69, 71, 0, 74, 0, 79, 0, 76, 74], drum: 1 },
  ];
  function sched() {
    if (!ac || !A.music) return; const s = SONGS[song], d = 60 / s.bpm / 2;
    if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      const b = s.bass[(step >> (s.drum ? 0 : 1)) % 16], l = s.lead[step % 32];
      if (b && (s.drum || !(step & 1))) tone(N(b), N(b), d * 0.9, 'triangle', 0.75, next, musicBus);
      if (l && (step >> 5) % 4 !== 3) tone(N(l), N(l), d * 0.8, 'square', 0.17, next, musicBus);
      if ((step >> 5) % 2) tone(N((l || 72) - 12), N((l || 72) - 12), d * 0.4, 'square', 0.07, next, musicBus);
      if (s.drum) { if (step % 4 === 0) tone(150, 45, 0.12, 'sine', 0.9, next, musicBus); if (step % 4 === 2) noise(0.1, 4200, 900, 0.5, next, musicBus); noise(0.03, 9000, 7000, 0.15, next, musicBus, 'highpass'); } else if (step % 4 === 2) noise(0.04, 8000, 6000, 0.2, next, musicBus, 'highpass');
      step++; next += d;
    }
  }
  A.song = function (i) { if (i !== song) { song = i; step = 0; } if (!timer) timer = setInterval(sched, 60); };

  A.onEvent = function (s, e) {
    switch (e.type) {
      case 'hit': A.play(e.heavy || e.m.slot === 'super' ? 'heavy' : 'hit'); break;
      case 'block': case 'armor': A.play('block'); break;
      case 'jump': A.play('jump'); break; case 'land': case 'thud': A.play('land'); break;
      case 'shoot': A.play(e.k === 'balloon' ? 'pop' : 'shoot'); break;
      case 'grab': A.play('grab'); break; case 'absorb': case 'ozoneblock': case 'buff': A.play('absorb'); break;
      case 'debuff': A.play(e.k === 'squeak' ? 'squeak' : 'absorb'); break;
      case 'super': A.play('super'); break; case 'break': case 'clash': A.play('pop'); break;
      case 'active': { const x = e.m.fx; A.play(['fusion', 'flood', 'meteor'].includes(x) ? 'boom' : e.m.beam ? 'beam' : x === 'pop' ? 'pop' : e.m.box ? 'whiff' : ''); break; }
      case 'go': A.play('bell'); break; case 'ko': A.play('ko'); break;
    }
  };
})(globalThis);
