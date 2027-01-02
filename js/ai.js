// Bilgisayar rakip: oyuncuyla aynı tuşları kullanır, hile yapmaz.
(function (g) {
  const EP = (g.EP = g.EP || {});
  const B = EP.B;
  const LV = [
    { react: 26, block: 0.25, act: 0.45, anti: 0.15, combo: 0.15, sup: 0.3, idle: 26, learn: 0.25, punish: 0.2, tut: 0.04, dal: 0.2 },
    { react: 16, block: 0.55, act: 0.7, anti: 0.45, combo: 0.5, sup: 0.6, idle: 12, learn: 0.95, punish: 0.7, tut: 0.1, dal: 0.4 },
    { react: 10, block: 0.78, act: 0.92, anti: 0.75, combo: 0.85, sup: 0.95, idle: 4, learn: 1, punish: 0.9, tut: 0.17, dal: 0.55 },
  ];
  // Her dövüşçünün sevdiği mesafe ve uzaktan yaptığı iş
  const STYLE = {
    C: { range: 230, far: 0.5, rush: 0.45 }, H: { range: 150, far: 0.3, rush: 0.7 }, O: { range: 120, far: 0.35, rush: 0.7 },
    Cl: { range: 280, far: 0.8, rush: 0.25 }, Na: { range: 260, far: 0.55, rush: 0.5 }, Fe: { range: 110, far: 0.3, rush: 0.8 },
    He: { range: 300, far: 0.6, rush: 0.3 }, Ne: { range: 330, far: 0.55, rush: 0.3 },
  };

  // sov: Demo modunda açık, bar baskınını, hipnozu ve dumanı sık yapar, bunlara karşı da gevşek davranır
  EP.makeAI = function (i, level, seed, sov) {
    let r = (seed || 1) >>> 0;
    const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
    const L = sov ? { ...LV[level], dal: 0.75, anti: 0.15, tut: 0.06 } : LV[level];
    let q = [], seen = '', seenP = null, wait = 0, plan = null, conf = 0, hit = 0, cik = 0;
    // Rakibin son hareketleri. Aynısı üst üste gelirse alışkanlık sayılır ve ona göre davranılır
    const mem = []; let last = null, lastT = 0;

    return function (s) {
      const f = s.f[i], o = s.f[1 - i];
      if (s.phase !== 'fight') { q = []; return 0; }
      const fw = o.x >= f.x ? B.R : B.L, bk = fw === B.R ? B.L : B.R;
      const dist = Math.abs(o.x - f.x), S = STYLE[f.id], mv = EP.moves[f.id];
      const now = o.st === 'attack' || o.st === 'charge' ? o.move : o.st === 'jump' ? 'jump' : null, nt = o.st === 'attack' ? o.mt : o.t;
      if (now && (now !== last || nt < lastT)) { if (now !== 'jump' && now.air && mem.length) mem[mem.length - 1] = 'jump'; else mem.push(now === 'jump' ? 'jump' : now.slot === 'cP' ? 'P' : now.slot); if (mem.length > 7) mem.shift(); }
      last = now; lastT = nt;
      const hab = {}; for (const k of mem) hab[k] = (hab[k] || 0) + 1;
      const know = (k) => (hab[k] >= 3 ? Math.min(1, (hab[k] - 1) / 4) * L.learn : 0); // 0 ile 1 arası: bu hareketi ne kadar bekliyor
      const press = (m, n) => { q = [[0, 1], [m, n || 3], [0, 2]]; };
      const slot = (k) => {
        const m = { sig: B.P | B.K, anti: B.D | B.P | B.K, bond: B.E | B.P, move: B.E | B.K, super: B.S }[k];
        press(m, mv[k].charge ? 6 + Math.floor(rnd() * 40) : 3);
      };

      // Rakibin tepesinde ya da rakip kendi tepesindeyken: üstteki basar ya da fırlatır, alttaki yakalamaya çalışır
      if (f.st === 'tepe') { if (f.t === 12 + Math.round(L.react * 0.6)) press(!f.baskin && rnd() < (sov ? 1 : 0.55) ? B.U : rnd() < 0.5 ? B.BOND : rnd() < 0.7 ? B.K : B.U | fw, 2); const c = q[0]; if (!c) return 0; if (--c[1] <= 0) q.shift(); return c[0]; }
      if (o.st === 'tepe' && o.t === 6 + Math.round(L.react * 0.7) && (EP.isFree(f) || f.st === 'block')) { if (rnd() < (sov ? 0.1 : 0.2 + L.block * 0.7)) press(B.BOND, 3); else if (sov) q = [[0, 10]]; else q = [[B.U | bk, 4]]; }
      // Bar baskını: tutunan tempoyla vurur, alttaki zıplayıp indirir ya da barı sallar
      if (f.st === 'bar') { const n = f.t % (16 + Math.round(L.react * 0.5)); return f.t > EP.BAR.CIK && n < 2 ? B.P : 0; }
      if (o.st === 'bar' && (EP.isFree(f) || f.st === 'jump')) {
        if (sov && o.t < 105) { q = []; return 0; }
        if (f.y > 0) { if (!q.length && dist < 90 && f.y > 50) press(B.K, 2); } else if (o.t === 8 + Math.round(L.react * 1.4) || (o.t > 30 && o.t % 40 === 0)) { q = rnd() < 0.35 + L.block * 0.5 ? (dist < 70 ? (mv.anti && rnd() < 0.35 ? [[B.ANTI, 3]] : [[B.U, 3], [0, 7], [B.K, 3], [0, 6]]) : [[fw, 6], [B.U | fw, 3], [0, 7], [B.K, 3], [0, 6]]) : Array.from({ length: 8 }, (_, k) => [k & 1 ? fw : bk, 4]); }
        else if (!q.length) q = [[dist > 60 ? fw : 0, 4]];
        const c = q[0]; if (!c) return 0; if (--c[1] <= 0) q.shift(); return c[0];
      }
      if (f.st === 'hipno') { q = []; return f.t % Math.round(7 + L.react * 0.6) < 2 ? B.P : 0; } // tuşlara basarak uyanır
      if (o.st === 'hipno' && EP.isFree(f) && f.y <= 0 && !q.length) { // büyülenene yaklaşır: hipnozda yumruk dizer, uykuda tek ağır vuruş yapar
        if (dist > 84) q = [[fw, 3]]; else if (o.buyu === 'hipnoz' && o.buyuN < 3 && o.stun > 16) press(B.P, 2); else if (f.bar >= 100 && f.id !== 'He' && rnd() < L.sup) slot('super'); else rnd() < 0.5 ? press(B.E, 2) : slot('bond');
      }
      // Dumanın içindeyse çıkar
      const du = s.proj.find((p) => p.k === 'duman' && p.o !== i && Math.abs(p.x - f.x) < p.w / 2 + 8); if (du && f.y <= 0 && EP.isFree(f) && f.duman > L.react * (sov ? 4 : 1.3)) { const d = f.x >= du.x ? B.R : B.L, duvar = d === B.R ? f.x > EP.STAGE - 130 : f.x < 130; q = []; return duvar ? (d === B.R ? B.L : B.R) | (f.t % 20 < 3 ? B.U : 0) : d; }
      // yakalanınca kurtulmayı dene
      if (f.st === 'held') { if (f.t === 4 && rnd() < L.block * 0.35) press(B.E | B.P, 3); }
      // isabet ettiyse zincirle
      if (f.st === 'attack' && f.contact && f.hitAt === f.mt && !conf) {
        conf = 1;
        if (rnd() < L.combo) {
          const hit = o.st === 'hit' || o.st === 'launched';
          if (hit && f.bar >= 100 && rnd() < L.sup && f.id !== 'He') slot('super');
          else if (f.move.tier === 1) press(rnd() < 0.5 ? B.K : B.P, 2);
          else if (f.move.tier === 2 || f.move.tier === 3) slot(hit ? (['He', 'Ne', 'Cl'].includes(f.id) ? 'sig' : 'move') : rnd() < 0.5 ? 'bond' : 'sig');
        }
      }
      if (f.st !== 'attack') conf = 0;

      // Boşluk cezası: rakibin hamlesi bitmeden yetişecek en ağır vuruşu seçer
      const rem = o.st === 'attack' ? o.move.s + o.move.a + o.move.r - o.mt : 0, over = o.st === 'attack' && !o.move.grab && o.mt > o.move.s + (o.move.box && !f.contact ? o.move.a : 0);
      function punish() {
        const c = [], N = EP.kit[f.id], add = (m, go, d) => { if (!m || (!m.box && !m.proj) || m.charge && m.proj) return; const run = m.slide ? m.slide * Math.min(m.a, 9) : 0, way = m.proj ? 330 : m.box[1] * (m.special ? 1 : EP.stats[f.id].reach) + 20, t = m.s + 2 + (m.proj ? (dist - 46) / EP.projs[m.proj].vx : run ? Math.max(0, dist - way) / m.slide : 0); if (dist < way + run && t < rem) c.push([d, go]); };
        if (f.bar >= 100) add(mv.super, () => slot('super'), 200);
        add(mv.sig, () => slot('sig'), mv.sig.proj ? 40 : 69); add(mv.move, () => slot('move'), 66); if (o.y <= 0) add(mv.bond, () => slot('bond'), 100); if (o.y > 20 && mv.anti && dist < 85) c.push([90, () => slot('anti')]);
        add(N.E, () => press(B.E, 2), 74); add(N.K, () => press(B.K, 2), 60); add(N.cK, () => press(B.D | B.K, 2), 50); add(N.P, () => press(B.P, 2), 32);
        if (!c.length) return false; c.sort((x, y) => y[0] - x[0]); c[0][1](); return true;
      }
      if (over && EP.isFree(f) && f.y <= 0) { if (hit !== o.move) { hit = o.move; if (rnd() < Math.max(L.punish, know(o.move.slot)) && (q = [], !punish()) && rem > 12 && dist > 90) q = [[fw, Math.min(10, rem - 8)]]; } } else if (!over) hit = 0;

      // Yumruğu art arda basana karşı menzilinin dışına çekilip daha uzun tekmeyle vurur
      if (know('P') > 0.4 && EP.isFree(f) && f.y <= 0 && o.y <= 0 && dist < 125 && (!q.length || q[0][0] === bk)) {
        const way = (id, k) => EP.kit[id][k].box[1] * EP.stats[id].reach + 20, pw = way(o.id, 'P'), kw = way(f.id, 'K') + (EP.kit[f.id].K.slide ? 14 : 0);
        if (dist > pw - 1 && dist < kw - 3 && rnd() < L.punish * 0.4) press(B.K, 2); else if (dist <= pw && o.st === 'attack') q = [[bk, 3]];
      }

      // Bilinen atışın hazırlığını görünce üstünden atlayarak içeri girer
      if (o.st === 'attack' && o.move.proj && o.move.proj !== 'cloud' && o.move.proj !== 'air' && o.mt <= o.move.s && EP.isFree(f) && dist > 110 && dist < 300 && know(o.move.slot) > 0.4) {
        const v = EP.projs[o.move.proj].vx, at = o.move.s - o.mt + Math.max(0, dist - 90) / (v + EP.stats[f.id].jx); if (v > 5 ? at > 7 && at < 15 : at > 11 && at < 22) { q = [[B.U | fw, 4], [0, 8]]; }
      }

      // tehdit algısı, tepki gecikmesiyle
      const threat = o.st === 'attack' && (o.move.box || (o.move.hipno && !f.uyanik)) ? 'a' + o.move.slot : o.y > 40 && dist < 190 ? 'j' : '';
      const mv0 = 'sig';
      const pr = s.proj.filter((p) => p.o !== i && (f.x - p.x) * Math.sign(p.vx) > -44 && (Math.abs(f.x - p.x) < 190 || Math.abs((f.x - p.x) / p.vx) < 34 * know(mv0))).sort((a, b) => Math.abs(f.x - a.x) - Math.abs(f.x - b.x))[0];
      const key = threat || (pr ? 'p' + pr.k : '');
      if (key !== seen || (pr && !threat && pr !== seenP)) { seen = key; seenP = pr; wait = key ? Math.round(L.react * (0.7 + rnd() * 0.6) * (1 - 0.8 * know(threat[0] === 'a' ? o.move.slot : threat === 'j' ? 'jump' : mv0))) : 0; plan = null; }
      if (wait > 0) wait--;
      else if (key && !plan && (EP.isFree(f) || f.st === 'block')) {
        plan = 1; const kn = know(threat[0] === 'a' ? o.move.slot : threat === 'j' ? 'jump' : mv0), sure = Math.max(L.block, kn), gb = (threat[0] === 'a' && o.move.low ? B.D : 0) | bk;
        const reach = threat[0] === 'a' ? ((o.move.box ? o.move.box[1] : o.move.hipno[0]) || 100) + (o.move.slide ? 150 : 40) : 200;
        if (threat === 'j' && rnd() < Math.max(L.anti, kn)) { if (mv.anti && dist < 100) slot('anti'); else { const z = rnd() * (kn > 0.4 ? 0.5 : 1); if (z < 0.5) q = [[bk, 18]]; else press(B.K, 2); } }
        else if (threat[0] === 'a' && dist < reach) {
          if (o.move.hipno) { if (rnd() < (sov ? 0.25 : sure)) q = [[bk, Math.max(4, o.move.s - o.mt + 6)]]; } // gözünü aynadan kaçırır
          else if (!o.move.grab && o.move.slot !== 'super' && o.mt < o.move.s + 2 && rnd() < L.tut * (f.id === 'Ne' ? 2 : 1)) q = [[0, Math.max(1, o.move.s - o.mt - 4)], [B.TUT, 3], [0, 14]]; // vuruşu karşılar
          else if (o.move.grab) { if (rnd() < sure) { if (o.move.slide && dist < 110 && o.mt < o.move.s && rnd() < 0.5) press(B.P, 2); else q = [[B.U | bk, 4], [0, 8]]; } }
          else if (o.move.beam && o.move.slot === 'sig') { const left = o.move.s + o.move.a - o.mt + 1; if (left > 0 && rnd() < sure) q = kn > 0.4 && left > 9 && rnd() < 0.6 ? [[B.U | fw, 4], [0, 10]] : [[B.D | bk, left], [fw, kn > 0.4 ? 24 : 14]]; } // ışının altına eğilir, sonra yaklaşır
          else if (rnd() < sure) q = [[gb, 14 + Math.floor(rnd() * 8)]];
        } else if (pr && pr.k === 'balloon' && f.y <= 0 && rnd() < Math.max(L.block * 0.6, kn)) { // balonu vurup patlatır
          const g = Math.abs(f.x - pr.x); if (g > 118) { plan = null; q = [[fw, 1]]; } else { press(B.P, 2); if (kn > 0.4) q.push([0, 11], [fw, 26]); } // tekrarlayana patlattığı gibi koşar
        } else if (pr && kn > 0.4 && pr.k !== 'cloud' && rnd() > L.tut) { // atış tekrarlayanın üstünden atlar, geç kaldıysa gard alır
          const eta = (Math.abs(f.x - pr.x) - 44) / (Math.abs(pr.vx) + EP.stats[f.id].jx); if (pr.k === 'air') { plan = null; q = [[eta > 1.5 ? fw : bk, 1]]; } else if (Math.abs(pr.vx) > 5 && dist > 120 && dist < 330 && eta > 6.5 && eta < 15) q = [[B.U | fw, 4], [0, 8]]; else { plan = null; q = [[eta > 2 ? fw : bk, 1]]; }
        } else if (pr) {
          if (pr.k !== 'patlama' && rnd() < L.tut * (f.id === 'Ne' ? 2.4 : 1.3)) { const eta = (Math.abs(f.x - pr.x) - 44) / Math.max(1, Math.abs(pr.vx)); if (eta > 11) { plan = null; q = [[0, 2]]; } else q = [[B.TUT, 3], [0, 12]]; } // atışı geri çevirir
          else if (pr.k === 'cloud' || pr.k !== 'air' && rnd() < 0.5) { if (rnd() < sure) q = [[B.U | fw, 4], [0, 10]]; }
          else if (rnd() < sure) q = [[bk, 18]];
        }
      }

      if (!EP.isFree(f) && f.st !== 'jump' && f.st !== 'charge' && f.st !== 'attack' && f.st !== 'held') { q = f.st === 'block' && plan ? [[(o.st === 'attack' && o.move.low ? B.D : 0) | bk, 2]] : []; return q.length ? q[0][0] : 0; } // sersemken plan biriktirmez
      if (!q.length) decide();
      function decide() {
        if (rnd() > L.act) { q = [[rnd() < 0.5 ? bk : 0, 6 + Math.floor(rnd() * L.idle)]]; return; }
        const mine = s.proj.filter((p) => p.o === i).length, full = f.id === 'Cl' ? mine > 1 : !!mv.sig.proj && EP.projs[mv.sig.proj].bir && mine > 0; // iki bulut varken üçüncüyü, küre ya da hortum sürerken ikincisini atmaz
        const x = rnd(), standing = o.y <= 0 || (o.st === 'attack' && !o.move.air) && !['down', 'getup', 'launched'].includes(o.st);
        if (f.y > 0) {
          if (cik && f.vy > -14) { q = [[dist > 14 ? fw : 0, 1]]; return; } // rakibin başına inmeye çalışıyor
          if (o.y > 30 && dist < 84 && x < L.dal * 0.7) { press(B.BOND, 2); return; } // havada kapar
          if (dist > 70 && dist < 250 && f.vy < 5 && f.y > 45 && standing && x < L.dal) { rnd() < (dist > 150 ? 0.6 : 0.25) && !full ? press(B.SIG, 2) : press(B.E, 2); return; } // çapraz atış ya da dalış
          if (f.id === 'H' && f.vy < 2 && f.y > 45 && dist > 90 && dist < 250 && standing && x < 0.4) { slot('move'); return; } // havadan dalış
          if (dist < 116 && f.vy < 3) press(rnd() < 0.6 ? B.K : B.P, 2);
          else if (f.id === 'He') { x < 0.35 && !full ? slot('sig') : x < 0.5 ? slot('move') : (q = [[dist < 200 ? bk : fw, 8]]); }
          else q = [[0, 3]];
          return;
        }
        cik = 0;
        if (!f.baskin && o.y <= 0 && f.id !== 'He' && rnd() < L.dal * 0.7) { const J = EP.stats[f.id], t = (J.jump + Math.sqrt(Math.max(0, J.jump ** 2 - 2 * J.grav * 108))) / J.grav; if (sov && standing && o.st !== 'attack' && Math.abs(dist - J.jx * t) < 90 && Math.abs(dist - J.jx * t) >= 24) { q = [[dist > J.jx * t ? fw : bk, 3]]; return; } if (Math.abs(dist - J.jx * t) < 24) { cik = 1; q = [[B.U | fw, 3], [0, 2]]; return; } }
        if (f.fluid) { q = [[fw, 14]]; return; }
        if (f.bar >= 100 && standing && rnd() < L.sup * 0.5) {
          const rg = { C: 170, H: 160, O: 420, Cl: 270, Na: 220, Fe: 600, He: 300, Ne: 520 }[f.id];
          if (dist < rg && (f.id !== 'Ne' || f.stored > 20 || x < 0.4)) { slot('super'); return; }
        }
        if (o.st === 'launched' && o.y > 14 && o.combo < 6 && f.bar < 100 && rnd() < L.combo) { // havadaki rakibi düşmeden yakalar
          if (dist < 96 && o.y < 105) { press(rnd() < 0.5 ? B.K : B.E, 2); return; } if (o.balon > 6 && dist < 260) { q = [[fw, 6]]; return; }
        }
        if (!standing) { q = x < 0.4 && f.id === 'Cl' ? null : [[dist > S.range ? fw : dist < 80 ? bk : 0, 10]]; if (!q) slot('sig'); return; }
        if (know(mv0) > 0.4 && dist > 150) { // sürekli atış yapana karşı kendi hamlesine dalmaz, gard ala ala yaklaşır
          if (mv.sig.proj && !pr && dist > 280 && x < 0.25) slot('sig'); else q = [[fw, 3]]; return;
        }
        const guarding = o.st === 'block' || EP.blocking(o, f.x);
        if (f.id === 'Fe' && dist > 90 && dist < 235 && x < 0.24) { slot('bond'); return; }
        const buyu = !o.uyanik && o.st !== 'hipno' && (f.id === 'Ne' ? dist > 100 && dist < 250 && x < (sov ? 0.5 : 0.1) : f.id === 'He' ? dist > 120 && dist < 330 && x < (sov ? 0.6 : 0.2) && !s.proj.some((p) => p.o === i && (p.k === 'duman' || EP.projs[p.k].bir)) : 0); if (buyu) { q = [[0, 1], [B.MOVE, 3], [0, 2]]; return; }
        if (dist < 78) {
          if (x < (know('tut') > 0.3 ? 0.7 : guarding ? 0.5 : 0.2)) slot('bond');
          else if (x < 0.55) press(rnd() < 0.3 ? B.D | B.P : B.P, 2);
          else if (x < 0.72) press(rnd() < 0.4 ? B.D | B.K : B.K, 2);
          else if (x < 0.82) press(B.E, 2);
          else if (f.id === 'He' || f.id === 'Ne' || f.id === 'Cl') { f.id === 'Ne' ? (q = [[bk, 2], [bk | B.E | B.K, 8], [0, 3]]) : f.id === 'He' ? (q = [[bk, 2], [bk | B.E | B.K, 4], [0, 3]]) : slot('move'); }
          else q = [[bk, 14]];
        } else if (dist < 112) {
          if (x < 0.4) press(B.K, 2);
          else if (x < 0.52) press(B.D | B.K, 2);
          else if (x < 0.62) press(B.E, 2);
          else if (x < 0.72) slot(f.id === 'Na' && rnd() < 0.5 ? 'anti' : f.id === 'He' ? 'anti' : 'move');
          else q = [[rnd() < S.rush ? fw : bk, 8]];
        } else if (dist < 240) {
          if (x < S.rush * 0.35 && !['Ne', 'Fe', 'He'].includes(f.id)) slot(rnd() < 0.3 && dist < 170 ? 'bond' : 'move');
          else if (x < 0.12 && f.id === 'Fe') slot('move');
          else if (x < (o.st === 'attack' || rnd() < 0.3 ? 0.5 : 0.34)) q = [[B.U | fw, 4], [0, 12]];
          else if (x < 0.5 + S.far * 0.35 && !full) slot(f.id === 'Na' && rnd() < 0.5 ? 'move' : 'sig');
          else q = [[dist < S.range && rnd() > S.rush ? bk : fw, 10 + Math.floor(rnd() * 10)]];
        } else {
          if (x < S.far * 0.6 && !full) slot('sig');
          else if (f.id === 'He' && x > 0.85) q = [[fw, 2], [fw | B.E | B.K, 4], [0, 3]];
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
