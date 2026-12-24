// Bilgisayar rakip: oyuncuyla aynı tuşları kullanır, hile yapmaz.
(function (g) {
  const EP = (g.EP = g.EP || {});
  const B = EP.B;
  const LV = [
    { react: 26, block: 0.25, act: 0.45, anti: 0.15, combo: 0.15, sup: 0.3, idle: 26 },
    { react: 16, block: 0.55, act: 0.7, anti: 0.45, combo: 0.5, sup: 0.6, idle: 12 },
    { react: 10, block: 0.78, act: 0.92, anti: 0.75, combo: 0.85, sup: 0.95, idle: 4 },
  ];
  // Her dövüşçünün sevdiği mesafe ve uzaktan yaptığı iş
  const STYLE = {
    C: { range: 230, far: 0.5, rush: 0.45 }, H: { range: 150, far: 0.3, rush: 0.7 }, O: { range: 120, far: 0.35, rush: 0.7 },
    Cl: { range: 280, far: 0.8, rush: 0.25 }, Na: { range: 260, far: 0.55, rush: 0.5 }, Fe: { range: 110, far: 0, rush: 0.8 },
    He: { range: 300, far: 0.6, rush: 0.3 }, Ne: { range: 330, far: 0.55, rush: 0.3 },
  };

  EP.makeAI = function (i, level, seed) {
    let r = (seed || 1) >>> 0;
    const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
    const L = LV[level];
    let q = [], seen = '', wait = 0, plan = null, conf = 0;

    return function (s) {
      const f = s.f[i], o = s.f[1 - i];
      if (s.phase !== 'fight') { q = []; return 0; }
      const fw = o.x >= f.x ? B.R : B.L, bk = fw === B.R ? B.L : B.R;
      const dist = Math.abs(o.x - f.x), S = STYLE[f.id], mv = EP.moves[f.id];
      const press = (m, n) => { q = [[0, 1], [m, n || 3], [0, 2]]; };
      const slot = (k) => {
        const m = { sig: B.P | B.K, anti: B.D | B.P | B.K, bond: B.E | B.P, move: B.E | B.K, super: B.S }[k];
        press(m, mv[k].charge ? 6 + Math.floor(rnd() * 40) : 3);
      };

      // yakalanınca kurtulmayı dene
      if (f.st === 'held') { if (f.t === 4 && rnd() < L.block * 0.35) press(B.E | B.P, 3); }
      // isabet ettiyse zincirle
      if (f.st === 'attack' && f.contact && f.hitAt === f.mt && !conf) {
        conf = 1;
        if (rnd() < L.combo) {
          const hit = o.st === 'hit' || o.st === 'launched';
          if (hit && f.bar >= 100 && rnd() < L.sup && f.id !== 'He') slot('super');
          else if (f.move.tier === 1) press(rnd() < 0.5 ? B.K : B.P, 2);
          else if (f.move.tier === 2 || f.move.tier === 3) slot(hit ? (['Fe', 'He', 'Ne', 'Cl'].includes(f.id) ? 'sig' : 'move') : rnd() < 0.5 && mv.bond.grab ? 'bond' : 'sig');
        }
      }
      if (f.st !== 'attack') conf = 0;

      // tehdit algısı, tepki gecikmesiyle
      const threat = o.st === 'attack' && o.move.box ? 'a' + o.move.slot : o.y > 40 && dist < 190 ? 'j' : '';
      const pr = s.proj.find((p) => p.o !== i && (f.x - p.x) * p.vx > 0 && Math.abs(f.x - p.x) < 190);
      const key = threat || (pr ? 'p' + pr.k : '');
      if (key !== seen) { seen = key; wait = key ? Math.round(L.react * (0.7 + rnd() * 0.6)) : 0; plan = null; }
      if (wait > 0) wait--;
      else if (key && !plan && EP.isFree(f)) {
        plan = 1;
        const reach = threat[0] === 'a' ? (o.move.box[1] || 100) + (o.move.slide ? 150 : 40) : 200;
        if (threat === 'j' && rnd() < L.anti) { if (mv.anti) slot('anti'); else { const z = rnd(); if (z < 0.5) q = [[bk, 18]]; else if (z < 0.75) slot('move'); else press(B.K, 2); } }
        else if (threat[0] === 'a' && dist < reach) {
          if (o.move.grab) { if (rnd() < L.block) q = [[B.U | bk, 4], [0, 8]]; }
          else if (f.id === 'Ne' && rnd() < L.block * 0.4) slot('bond');
          else if (rnd() < L.block) q = [[bk, 16 + Math.floor(rnd() * 10)]];
        } else if (pr) {
          if (f.id === 'Ne' && rnd() < L.block * 0.5) slot('bond');
          else if (pr.k === 'cloud' || rnd() < 0.5) { if (rnd() < L.block) q = [[B.U | fw, 4], [0, 10]]; }
          else if (rnd() < L.block) q = [[bk, 18]];
        }
      }

      if (!q.length) decide();
      function decide() {
        if (rnd() > L.act) { q = [[rnd() < 0.5 ? bk : 0, 6 + Math.floor(rnd() * L.idle)]]; return; }
        const x = rnd(), standing = o.y <= 0 && !['down', 'getup', 'launched'].includes(o.st);
        if (f.y > 0) {
          if (dist < 95 && f.vy < 2) press(rnd() < 0.6 ? B.K : B.P, 2);
          else if (f.id === 'He') { x < 0.35 ? slot('sig') : x < 0.5 ? slot('move') : (q = [[dist < 200 ? bk : fw, 8]]); }
          else q = [[0, 3]];
          return;
        }
        if (f.fluid) { q = [[fw, 14]]; return; }
        if (f.bar >= 100 && standing && rnd() < L.sup * 0.5) {
          const rg = { C: 170, H: 160, O: 420, Cl: 270, Na: 220, Fe: 600, He: 300, Ne: 520 }[f.id];
          if (dist < rg && (f.id !== 'Ne' || f.stored > 20 || x < 0.4)) { slot('super'); return; }
        }
        if (!standing) { q = x < 0.4 && f.id === 'Cl' ? null : [[dist > S.range ? fw : dist < 80 ? bk : 0, 10]]; if (!q) slot('sig'); return; }
        const guarding = o.st === 'block' || EP.blocking(o, f.x);
        if (f.id === 'Fe' && dist > 90 && dist < 215 && x < 0.24) { slot('bond'); return; }
        if (dist < 78) {
          if (mv.bond.grab && x < (guarding ? 0.5 : 0.2)) slot('bond');
          else if (x < 0.55) press(rnd() < 0.3 ? B.D | B.P : B.P, 2);
          else if (x < 0.72) press(rnd() < 0.4 ? B.D | B.K : B.K, 2);
          else if (x < 0.82) press(B.E, 2);
          else if (f.id === 'He' || f.id === 'Ne' || f.id === 'Cl') { f.id === 'Ne' ? (q = [[bk, 2], [bk | B.E | B.K, 8], [0, 3]]) : slot('move'); }
          else q = [[bk, 14]];
        } else if (dist < 112) {
          if (x < 0.4) press(B.K, 2);
          else if (x < 0.52) press(B.D | B.K, 2);
          else if (x < 0.62) press(B.E, 2);
          else if (x < 0.72) slot(f.id === 'Fe' || f.id === 'Na' ? 'sig' : 'move');
          else q = [[rnd() < S.rush ? fw : bk, 8]];
        } else if (dist < 240) {
          if (x < S.rush * 0.35 && !['Ne', 'Fe', 'He'].includes(f.id)) slot(f.id === 'Na' ? 'sig' : 'move');
          else if (x < 0.3 && f.id === 'Fe') slot('sig');
          else if (x < (o.st === 'attack' || rnd() < 0.3 ? 0.5 : 0.34)) q = [[B.U | fw, 4], [0, 12]];
          else if (x < 0.5 + S.far * 0.35) slot(f.id === 'Na' && rnd() < 0.5 ? 'bond' : 'sig');
          else q = [[dist < S.range && rnd() > S.rush ? bk : fw, 10 + Math.floor(rnd() * 10)]];
        } else {
          if (x < S.far * 0.6) slot(f.id === 'Na' && rnd() < 0.6 ? 'bond' : 'sig');
          else if (f.id === 'Fe' && x < 0.12 && !f.armor) slot('move');
          else if (f.id === 'He' && x > 0.85) slot('move');
          else if (x > 0.88) q = [[B.U | fw, 4], [0, 16]];
          else q = [[fw, 12 + Math.floor(rnd() * 14)]];
        }
      }
      if (!q.length) return 0;
      const c = q[0];
      if (--c[1] <= 0) q.shift();
      return c[0];
    };
  };
})(globalThis);
