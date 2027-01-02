// Dövüş motoru: çizimden bağımsız ve kararlı (aynı girdiler aynı maçı verir).
(function (g) {
  const EP = (g.EP = g.EP || {});
  const B = (EP.B = { L: 1, R: 2, U: 4, D: 8, P: 16, K: 32, E: 64, S: 128, SIG: 256, ANTI: 512, BOND: 1024, MOVE: 2048, TUT: 4096 });
  const ONE = { sig: B.SIG, anti: B.ANTI, bond: B.BOND, move: B.MOVE, tut: B.TUT }; // özel hareketin tek tuşu, iki tuşlu yol da geçerli
  const STAGE = (EP.STAGE = 1240);
  const HP = (EP.HP = 1000);
  EP.GOVDE = 70; // iki dövüşçünün gövdeleri arasındaki en kısa uzaklık
  const EDGE = 48; // duvara en yakın durulabilecek yer
  const ROUND_FRAMES = 60 * 60;
  const TOL = 5; // iki tuşun aynı anda sayılması için kare toleransı
  const GROUP = { C: 'seri', H: 'seri', O: 'kapan', Cl: 'kapan', Na: 'ozel', Fe: 'ozel', He: 'sabir', Ne: 'sabir' }; // süper barı kime ne zaman çok dolar: art arda vurunca, tutunca, özel hareketle, darbe yiyip gard alınca

  function fighter(id, i) {
    return {
      id, i, x: i ? STAGE / 2 + 150 : STAGE / 2 - 150, y: 0, vx: 0, vy: 0, face: i ? -1 : 1,
      hp: HP, bar: 0, guard: 100, st: 'idle', t: 0, move: null, mt: 0, hitAt: -99, contact: 0, nhit: 0,
      stun: 0, pr: { P: 99, K: 99, E: 99, S: 99, sig: 99, anti: 99, bond: 99, move: 99, tut: 99 }, used: {}, prev: 0, inp: 0, chain: 0,
      armor: 0, ozone: 0, fluid: 0, squeak: 0, balon: 0, bleach: 0, stored: 0, combo: 0, float: 0, airAct: 0,
      charge: 0, power: 0, inv: 0, tepeT: 0, passT: 0, flash: 0, baskin: 0, buyu: '', buyuN: 0, duman: 0, uyanik: 0,
    };
  }

  EP.create = function (a, b) {
    const s = { f: [fighter(a, 0), fighter(b, 1)], proj: [], fires: [], ev: [], phase: 'intro', pt: 0, time: ROUND_FRAMES,
      stop: 0, round: 1, wins: [0, 0], winner: -1, last: null, frame: 0, over: false };
    return s;
  };

  EP.nextRound = function (s) {
    s.f = s.f.map((o, i) => Object.assign(fighter(o.id, i), { bar: Math.min(o.bar, 100) }));
    s.proj = []; s.fires = []; s.phase = 'intro'; s.pt = 0; s.time = ROUND_FRAMES; s.round++; s.winner = -1; s.last = null; s.stop = 0;
  };

  const free = (f) => f.st === 'idle' || f.st === 'walk' || f.st === 'crouch';
  EP.isFree = free;
  const ev = (s, type, o) => s.ev.push(Object.assign({ type }, o));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function gain(f, n) { if (!f.bleach) f.bar = Math.min(100, f.bar + n); }

  function setSt(f, st) { f.st = st; f.t = 0; }

  function start(s, f, m) {
    if (m.slot === 'super') { f.bar = 0; s.stop = 26; ev(s, 'super', { i: f.i, n: m.n }); }
    f.move = m; f.mt = 0; f.took = 0; f.contact = 0; f.nhit = 0; f.hitAt = -99; f.power = 0;
    if (m.charge) { setSt(f, 'charge'); f.charge = 0; } else setSt(f, 'attack');
    if (f.y <= 0) f.vx = 0; else if (m.tier > 2) f.face = s.f[1 - f.i].x >= f.x ? 1 : -1; // havadan atış ve dalış hep rakibe döner
    ev(s, 'move', { i: f.i, m });
  }

  function read(f, inp) {
    for (const [k, b] of [['l', B.L], ['r', B.R]]) { if (inp & b && !(f.prev & b)) f.pr[k] = 0; else if (!(f.pr[k] > 98)) f.pr[k] = (f.pr[k] === undefined ? 98 : f.pr[k]) + 1; }
    for (const k of ['P', 'K', 'E', 'S']) {
      if (inp & B[k] && !(f.prev & B[k])) { f.pr[k] = 0; f.used[k] = 0; } else if (f.pr[k] < 99) f.pr[k]++;
    }
    for (const k in ONE) {
      if (inp & ONE[k] && !(f.prev & ONE[k])) { f.pr[k] = 0; if (k === 'bond' && f.st === 'held') f.pr.E = f.pr.P = 0; } else if (f.pr[k] < 99) f.pr[k]++;
    }
    f.prev = inp; f.inp = inp;
  }

  // Zıplarken aynı tuşlar havanın karşılığını yapar: atış çapraz iner, tutuş havada kapar, geri kalanı çapraz dalar
  const inAir = (f, n) => (n === 'sig' ? EP.hava[f.id] : n === 'bond' ? EP.ortak.hava : n === 'move' || n === 'anti' ? EP.kit[f.id].aE : null);
  // Hikaye tuşu Obsidyen ve Kehribar'da iki iş yapar: düz basınca büyü, yön tuşuyla birlikte ya da havada eski hareket
  const yonlu = (f, m, air) => (m && m.slot === 'move' && EP.yon[f.id] && (air || f.inp & (B.L | B.R)) ? EP.yon[f.id] : m);
  function wanted(f) {
    const p = f.pr.P <= TOL, k = f.pr.K <= TOL, e = f.pr.E <= TOL, mv = EP.moves[f.id], air = f.y > 0;
    let slot = null, one = null;
    for (const n in ONE) if (f.pr[n] <= TOL && (mv[n] || n === 'tut') && (!one || f.pr[n] < f.pr[one])) one = n;
    if ((f.pr.S <= TOL || (p && k && e)) && f.bar >= 100) slot = 'super';
    else if (one) slot = one;
    else if (p && k) slot = f.inp & B.D && mv.anti ? 'anti' : 'sig';
    else if (e && p) slot = 'bond';
    else if (e && k) slot = 'move';
    if (slot) {
      const m = yonlu(f, mv[slot] || EP.ortak[slot], air);
      return !air || m.airOk ? m : inAir(f, slot);
    }
    const N = EP.kit[f.id], low = f.inp & B.D;
    if (e && !f.used.E) return air ? N.aE : N.E;
    if (k && !f.used.K) return air ? N.aK : low ? N.cK : N.K;
    if (p && !f.used.P) return air ? N.aP : low ? N.cP : N.P;
    return null;
  }

  function consume(f, m) {
    if (m.special) for (const k in f.pr) { f.pr[k] = 99; f.used[k] = 1; }
    else for (const k in f.pr) if (f.pr[k] <= TOL) f.used[k] = 1;
  }

  function control(s, f, o) {
    const inp = f.inp, st = EP.stats[f.id], air = f.y > 0;
    let w = wanted(f); if (w && w.proj && EP.projs[w.proj].bir && s.proj.some((p) => p.o === f.i && EP.projs[p.k].bir)) w = null; // küre, hortum ve cevher aynı anda tektir
    if (f.st === 'tepe') return tepede(s, f, o); if (f.st === 'bar') return;
    if (o.st === 'tepe' && o.t > 5 && (free(f) || f.st === 'block') && (f.pr.bond <= TOL || f.pr.tut <= TOL || (f.pr.E <= TOL && f.pr.P <= TOL))) { consume(f, EP.ortak.kap); return yakala(s, f, o, EP.ortak.kap); } // başının üstündekini yakalar
    if (w) {
      const cur = f.st === 'attack' ? f.move : null;
      let ok = false;
      if (free(f)) ok = true;
      else if (f.st === 'jump') ok = w.special ? !w.float || f.airAct < 2 : f.airAct < 3;
      else if (cur) {
        const kara = f.mt <= TOL && !f.contact && w.tier > cur.tier && w.tier >= 4;
        const cancel = f.contact && f.mt - f.hitAt < 16 && !air && !cur.grab && (w.tier > cur.tier || (w.tier === 1 && cur.tier === 1 && f.chain < 2));
        ok = kara || cancel;
        if (cancel && w.tier === 1) f.chain++;
      } else if (f.st === 'charge' && w.slot === 'super') ok = true;
      if (ok) {
        if (free(f)) f.chain = 0;
        if (air) f.airAct++;
        consume(f, w);
        start(s, f, w);
        return;
      }
    }
    if (f.st === 'charge') {
      f.charge = Math.min(50, f.charge + 1);
      const need = f.move.slot === 'sig' ? B.P | B.K : B.K | B.E;
      if ((inp & need) !== need && !(inp & ONE[f.move.slot]) && f.charge > 3) { f.power = f.charge / 50; setSt(f, 'attack'); f.mt = 0; ev(s, 'release', { i: f.i }); }
      return;
    }
    if (free(f)) {
      f.face = o.x >= f.x ? 1 : -1;
      const l = inp & B.L, r = inp & B.R, spd = f.fluid ? 1.7 : 1;
      if (inp & B.U) {
        setSt(f, 'jump'); f.vy = st.jump; f.y = 0.1; f.airAct = 0; f.float = 0;
        f.vx = (r ? 1 : 0) * st.jx - (l ? 1 : 0) * st.jx; ev(s, 'jump', { i: f.i });
      } else if (inp & B.D) { if (f.st !== 'crouch') setSt(f, 'crouch'); f.vx = 0; }
      else if (l !== 0 || r !== 0) {
        if (l && r) { f.vx = 0; if (f.st !== 'idle') setSt(f, 'idle'); }
        else {
          const d = r ? 1 : -1;
          f.vx = d * (d === f.face ? st.speed : st.back) * spd * (f.duman > 20 ? 0.7 : 1);
          if (f.st !== 'walk') setSt(f, 'walk');
        }
      } else { f.vx = 0; if (f.st !== 'idle') setSt(f, 'idle'); }
    } else if (f.st === 'jump' && f.float > 0) {
      const d = (inp & B.R ? 1 : 0) - (inp & B.L ? 1 : 0);
      f.vx += clamp(d * 4.6 - f.vx, -0.5, 0.5);
      if (inp & B.D) f.float = 0;
    }
  }

  // Rakibi eline alır, tutuş m.grab ile sürer
  function yakala(s, f, o, m) {
    o.st = 'held'; o.t = 0; o.vx = o.vy = 0; o.move = null; o.esc = 0; o.combo = 0; o.float = 0; o.balon = 0; o.pr.E = o.pr.P = 99;
    f.move = m; f.mt = m.s + 1; f.st = 'grab'; f.t = 0; f.vx = f.vy = 0; f.contact = 1; f.hitAt = f.mt; s.stop = Math.max(s.stop, 5); ev(s, 'grab', { i: f.i, d: o.i, m });
  }
  // Rakibin üstünde durmak. Üstteki basar, bacağıyla fırlatır ya da sıçrar; alttaki tutabilir, vurabilir ya da zıplayıp düşürür
  const BOY = (f) => (f.st === 'crouch' ? 72 : 104);
  function sicra(s, f, d, vy) { const st = EP.stats[f.id]; setSt(f, 'jump'); f.vy = vy || st.jump * 0.8; f.vx = d * st.jx; f.airAct = 0; f.tepeT = 40; ev(s, 'jump', { i: f.i }); }
  function tepeyeCik(s, f, o) {
    if (f.st !== 'jump' || f.tepeT || f.float || f.vy > 0 || Math.abs(f.x - o.x) > 46 || o.y > 0 || o.fluid || o.inv || !(free(o) || o.st === 'block')) return;
    const h = BOY(o); if (f.y > h + 12 || f.y < h - 22) return;
    setSt(f, 'tepe'); f.vx = f.vy = 0; f.y = h; ev(s, 'tepe', { i: f.i });
  }
  function tepede(s, f, o) {
    const inp = f.inp, d = (inp & B.R ? 1 : 0) - (inp & B.L ? 1 : 0), basti = (k) => f.pr[k] <= TOL;
    if (o.y > 0 || !(free(o) || o.st === 'block' || o.st === 'attack' || o.st === 'charge')) return sicra(s, f, o.y > 0 ? -o.face : d);
    if (f.t < 9) return;
    if (basti('bond')) { consume(f, EP.ortak.makas); f.face = o.face; return yakala(s, f, o, EP.ortak.makas); }
    if (['P', 'K', 'E', 'sig', 'move', 'anti'].some(basti)) {
      const m = EP.ortak.ez; consume(f, m); strike(s, f, o, m, { dir: f.face, dmg: m.dmg, gd: m.gd, hs: m.hs, bs: m.bs, kb: m.kb, x: o.x, y: 96, tepe: 1 }); if (f.st === 'tepe') sicra(s, f, d || f.face); return;
    }
    if (inp & B.U) { if (f.baskin) return sicra(s, f, d, EP.stats[f.id].jump); f.baskin = 1; setSt(f, 'bar'); f.vx = f.vy = 0; f.barx = clamp(o.x, 150, STAGE - 150); f.bary = f.y; f.barx0 = f.x; f.bart = EP.BAR.SURE; f.barn = 0; f.vur = -99; ev(s, 'bar', { k: 'sicra', i: f.i, d: o.i }); return; }
    if (f.t > 75 || inp & B.D) sicra(s, f, d || f.face);
  }

  // Rakip öbür yana geçtiği anda dövüşçü ona döner. Yalnızca vuruşun hazırlığı ve etkin kareleri yönünü korur
  function don(f, o) {
    const m = f.st === 'attack' && f.move; if (!(free(f) || f.st === 'jump' || f.st === 'charge' || f.st === 'block' || f.st === 'getup' || f.st === 'tepe' || (m && !m.grab && f.mt > m.s + m.a))) return;
    if (f.st !== 'tepe' && Math.abs(o.x - f.x) > 2) f.face = o.x > f.x ? 1 : -1;
  }

  // Bar baskını: rakibin başından yukarı sıçrayıp onun can barına tutunur, yumruk ya da tekme tuşuyla bara vurur.
  // Süre bitince tutamak kopar. Rakip zıplayıp vurarak indirir ya da sağa sola basarak barı sallayıp süreyi kısaltır. Bir rauntta bir kez yapılır ve raundu bitiremez
  EP.BAR = { CIK: 16, SURE: 150, ARA: 15, Y: 150, DMG: 17, SALLA: 7 };
  function barda(s, f, o) {
    const Q = EP.BAR, u = Math.min(1, f.t / Q.CIK), e = 1 - (1 - u) * (1 - u); f.vx = f.vy = 0; f.x = f.barx0 + (f.barx - f.barx0) * e; f.y = f.bary + (Q.Y - f.bary) * e;
    if (f.t < Q.CIK) return; if (f.t === Q.CIK) ev(s, 'bar', { k: 'tut', i: f.i, d: o.i });
    if (o.y <= 0 && (o.pr.l === 0 || o.pr.r === 0) && !['down', 'ko', 'hipno'].includes(o.st)) { f.bart -= Q.SALLA; f.salla = 10; ev(s, 'bar', { k: 'salla', i: f.i, d: o.i }); } if (f.salla > 0) f.salla--;
    if (['P', 'K', 'E'].some((k) => f.pr[k] <= TOL && !f.used[k]) && f.t - f.vur >= Q.ARA) {
      for (const k of ['P', 'K', 'E']) f.used[k] = 1; f.vur = f.t; f.barn++;
    }
    if (f.t === f.vur + 5) { const n = Math.min(o.hp - 1, Math.round(Q.DMG * EP.stats[f.id].dmg)); o.hp -= n; if (n > 0) gain(f, 1.5); s.stop = Math.max(s.stop, 3); ev(s, 'bar', { k: 'vur', i: f.i, d: o.i, dmg: n, n: f.barn, y: f.y + 120, x: f.x }); }
    if (--f.bart <= 0 || (f.inp & B.D && f.t > Q.CIK + 4)) { const kop = f.bart <= 0; setSt(f, 'jump'); f.vy = 1; f.vx = -o.face * 1.5; f.airAct = 1; f.tepeT = 60; ev(s, 'bar', { k: kop ? 'kop' : 'birak', i: f.i, d: o.i }); }
  }

  // Büyü: hipnoz (Obsidyen) ve uyku (Kehribar'ın dumanı). Büyülenen kıpırdamaz, tuşlara basarak daha çabuk uyanır
  function buyule(s, o, tur, n) { Object.assign(o, { move: null, vx: 0, buyu: tur, buyuN: 0, stun: n, duman: 0, combo: 0, charge: 0 }); setSt(o, 'hipno'); ev(s, 'buyu', { i: o.i, k: tur }); }
  function uyan(s, f) { f.buyu = ''; f.uyanik = EP.UYANIK; }
  EP.UYANIK = 420; // uyanan dövüşçü bu kadar kare yeniden büyülenmez

  function advance(s, f, o) {
    const st = EP.stats[f.id];
    f.t++;
    if (f.st === 'attack') {
      const m = f.move; f.mt++;
      const act = f.mt > m.s && f.mt <= m.s + m.a;
      if (f.mt === m.s + 1) begin(s, f, o, m);
      if (m.shots && act && m.shots.includes(f.mt - m.s - 1)) shoot(s, f, m, m.shots.indexOf(f.mt - m.s - 1)); // ardışık atış
      if (m.dalis && f.y > 0 && f.contact && f.mt === f.hitAt + 1) { f.vy = 6; f.vx = -f.face * 2.4; } // dalış isabet edince geri seker
      if (m.dalis && f.y > 0 && act && !f.contact) { f.vx = f.face * m.dalis[0]; f.vy = -m.dalis[1]; } // havadan çapraz dalış
      if (m.slide && f.y <= 0) f.vx = act && !(f.contact && !m.every && !m.lock) ? f.face * m.slide * (1 + f.power * 0.5) : f.vx * 0.8;
      if (m.meteor) meteor(f, o, m);
      if (f.mt > m.s + m.a + m.r) {
        f.move = null; f.y > 0 ? setSt(f, 'jump') : setSt(f, 'idle');
      }
    } else if (f.st === 'hit' || f.st === 'block' || f.st === 'broken') {
      if (f.y <= 0) f.vx *= 0.86;
      if (--f.stun <= 0 && f.y <= 0) { setSt(f, 'idle'); f.combo = 0; }
    } else if (f.st === 'down') {
      f.vx *= 0.8;
      if (f.t > 26) { setSt(f, 'getup'); }
    } else if (f.st === 'getup') {
      if (f.t > 14) { setSt(f, 'idle'); f.inv = 8; f.combo = 0; }
    } else if (f.st === 'tepe') { f.y += (BOY(o) - f.y) * 0.5; f.x += (o.x - f.x) * 0.5; }
    else if (f.st === 'bar') barda(s, f, o);
    else if (f.st === 'hipno') { f.vx *= 0.8; f.stun -= 1 + (Object.values(f.pr).some((v) => v === 0) ? 2 : 0); if (f.stun <= 0 && f.y <= 0) { setSt(f, 'idle'); f.combo = 0; } }
    else if (f.st === 'grab') grab(s, f, o);
    if (f.buyu && f.st !== 'hipno') uyan(s, f);
    else if (f.st === 'lock') lock(s, f, o);

    // yerçekimi
    if (f.y > 0 || f.vy > 0) {
      if (f.st !== 'held' && f.st !== 'grab' && f.st !== 'tepe' && f.st !== 'bar' && !(f.st === 'attack' && f.move.meteor)) {
        let gr = f.st === 'launched' ? (f.balon > 0 ? 0.045 : 0.62) : st.grav; // balonun içindeki ağır ağır yükselir
        if (f.float > 0) { f.float--; gr = f.vy < 0.4 ? 0.02 : 0.35; if (f.vy < -0.6) f.vy = -0.6; }
        f.vy -= gr; f.y += f.vy;
        if (f.y <= 0) {
          f.y = 0; f.vy = 0; f.float = 0;
          if (f.st === 'launched') { setSt(f, f.hp <= 0 ? 'ko' : 'down'); ev(s, 'thud', { i: f.i }); }
          else if (f.st === 'jump') { setSt(f, 'idle'); f.vx = 0; ev(s, 'land', { i: f.i }); }
          else if (f.st === 'attack' && f.move.air) { f.move = null; setSt(f, 'idle'); f.vx = 0; }
          else if (f.st === 'attack') f.vx = 0;
        }
      }
    }
    if (f.st !== 'held') f.x = clamp(f.x + f.vx, EDGE, STAGE - EDGE);
    for (const k of ['armor', 'ozone', 'fluid', 'squeak', 'balon', 'bleach', 'inv', 'passT', 'flash', 'tepeT', 'uyanik']) if (f[k] > 0) f[k]--;
    if (f.st !== 'block' && f.guard < 100) f.guard = Math.min(100, f.guard + 0.22);
    if (f.stored > 0 && s.frame % 6 === 0) f.stored = Math.max(0, f.stored - 0.7);
  }

  function shoot(s, f, m, n) {
    const d = EP.projs[m.proj], pow = f.power;
    if (m.proj === 'cloud') { // en çok iki bulut
      const mine = s.proj.filter((p) => p.o === f.i && p.k === 'cloud');
      if (mine.length > 1) mine[0].life = 0;
    }
    s.proj.push({ k: m.proj, o: f.i, x: f.x + f.face * 46, y: f.y + d.y + (m.kat ? m.kat[n] : 0), vx: ((m.capraz ? m.capraz[0] : d.vx) + (m.capraz ? 0 : d.guc || 0) * pow) * f.face * (d.guc ? 1 : 1 + pow * 0.6), vy: m.capraz ? m.capraz[1] : d.vy || 0, yon: f.face, capraz: m.capraz ? 1 : 0, life: d.life, hits: d.hits || 1, cd: 0, t: 0,
      dmg: d.dmg * (1 + pow * 0.6), w: d.w * (1 + pow * 0.5), h: d.h * (1 + pow * 0.5), pow });
    if (m.tepki) { f.vy = Math.max(f.vy, 3.4); f.vx *= 0.6; } // havadan atınca kısa süre asılı kalır
    ev(s, 'shoot', { i: f.i, k: m.proj });
  }

  function begin(s, f, o, m) {
    if (m.proj && !m.shots) shoot(s, f, m, 0);
    if (m.buff) { f[m.buff[0]] = m.buff[1]; ev(s, 'buff', { i: f.i, k: m.buff[0] }); }
    if (m.hop) { f.vy = m.hop; f.y = Math.max(f.y, 0.1); f.vx = f.face * (m.hopx || 1.6); }
    if (m.float) { f.vy = Math.max(f.vy, f.airAct > 1 ? 5 : 8.5); f.y = Math.max(f.y, 0.1); f.float = 70; f.airAct++; }
    if (m.blink) {
      const d = f.inp & (f.face > 0 ? B.L : B.R) ? -1 : 1;
      f.x = clamp(f.x + f.face * d * m.blink, EDGE, STAGE - EDGE);
      f.face = o.x >= f.x ? 1 : -1; ev(s, 'blink', { i: f.i });
    }
    if (m.hipno) { // bakışını ayırmayan, yerdeki ve gard almayan rakip aynaya kapılır
      const d = (o.x - f.x) * f.face, bakar = (f.x - o.x) * o.face > 0, acik = free(o) || o.st === 'attack' || o.st === 'charge';
      const ok = d > 0 && d < m.hipno[0] && o.y <= 0 && bakar && acik && !blocking(o, f.x) && o.st !== 'crouch' && !o.uyanik && !invuln(o) && !karsilar(o); ev(s, 'ayna', { i: f.i, d: o.i, ok }); if (ok) buyule(s, o, 'hipnoz', m.hipno[1]);
    }
    if (m.self) f.hp = Math.max(1, f.hp - m.self);
    if (m.fire) s.fires.push({ x: f.x, life: 200 });
    if (m.push) for (const p of s.proj) if (p.o === f.i && p.k === 'cloud') { p.vx = f.face * 7; p.life = Math.max(p.life, 120); }
    ev(s, 'active', { i: f.i, m });
  }

  function meteor(f, o, m) {
    if (f.mt <= 18) { f.y += 34; f.vy = 0; f.vx = 0; }
    else if (f.mt < m.s - 14) { f.x += clamp(o.x - f.x, -9, 9); }
    else if (f.mt <= m.s) f.y = Math.max(0, 612 * (1 - (f.mt - (m.s - 14)) / 14));
    else f.y = 0;
  }

  // Tutuşun yolu: G.yol satırları [oran, rakibin önde uzaklığı, yüksekliği, dönüşü (derece), tutanın ilerlemesi, tutanın yüksekliği]
  // G.cevir varsa rakip tutanın çevresinde o kadar tur atar. Yakalanan son darbeyle bırakılır.
  function grabAt(G, p) {
    const Y = G.yol; let k = 1; while (k < Y.length - 1 && p > Y[k][0]) k++;
    const a = Y[k - 1], b = Y[k], u = clamp((p - a[0]) / (b[0] - a[0]), 0, 1), e = u * u * (3 - 2 * u); return a.map((v, i) => v + (b[i] - v) * e);
  }
  function grab(s, f, o) {
    const m = f.move, G = m.grab, p = Math.min(1, f.t / G.dur);
    if (o.st !== 'held') { setSt(f, f.y > 0 ? 'jump' : 'idle'); f.move = null; return; }
    if (f.t <= 1) { f.gx = f.x; f.gd = o.x - f.x; f.gy = G.hava ? f.y : 0; f.gh = o.y; }
    if (G.isin && f.t === Math.ceil(G.isin * G.dur)) { ev(s, 'blink', { i: o.i, renk: f.i }); }
    const [, dx, dy, r, fx, fy] = grabAt(G, p), th = (G.cevir || 0) * Math.PI * 2 * Math.pow(p, 1.5), b = Math.min(1, f.t / (G.pull || 5)), yan = f.face * dx * Math.cos(th);
    f.vx = f.vy = 0; f.x = clamp(f.gx + f.face * fx, EDGE, STAGE - EDGE); f.y = f.gy + fy;
    o.x = clamp(f.x + f.gd * (1 - b) + yan * b, EDGE, STAGE - EDGE); o.y = Math.max(0, f.gy + dy + (G.hava || m.slot === 'cevir' ? (f.gh - f.gy) * (1 - b) : 0)); o.face = -f.face;
    o.don = r; o.derin = dx * Math.sin(th); f.tur = o.tur = th; f.gp = p; // yalnızca görüntü okur
    // ilk karelerde kurtulma
    if (f.t < 10 && m.slot !== 'cevir' && (o.pr.E < 6 || o.pr.P < 6) && !(o.esc > 0)) {
      o.esc = 1;
      if (o.pr.E < 6 && o.pr.P < 6) {
        for (const q of [f, o]) { q.st = q.y > 0 ? 'jump' : 'block'; q.t = 0; q.stun = 16; q.move = null; q.vy = 0; q.tepeT = 30; }
        f.vx = -f.face * 9; o.vx = f.face * 9; ev(s, 'escape', { x: (f.x + o.x) / 2, y: 70 });
        return;
      }
    }
    const n = G.an.indexOf(f.t); if (n < 0) return;
    const last = n === G.an.length - 1, dir = f.face * (G.geri ? -1 : 1);
    hurt(s, f, o, m, m.dmg / G.an.length, { last, x: o.x, y: o.y + 60, throw: 1 });
    if (last) {
      if (G.geri) o.x = clamp(f.x + f.face * dx, EDGE, STAGE - EDGE);
      o.st = 'launched'; o.t = 0; o.vx = dir * m.kb * EP.stats[o.id].weight; o.vy = m.up; o.y = Math.max(o.y, 0.1); if (G.carp) s.stop = 9; ev(s, 'firlat', { i: f.i, d: o.i, m });
      if (m.steal) { gain(f, 12 + m.steal * 7); ev(s, 'steal', { i: f.i, n: m.steal }); }
      else gain(f, 14);
      f.st = 'attack'; f.mt = m.s + m.a + Math.round(m.r * 0.45); f.contact = 1; if (G.hava) { f.vy = 3; f.vx = 0; }
    }
  }

  function lock(s, f, o) {
    const m = f.move, L = m.lock;
    if (o.st !== 'held') { setSt(f, 'idle'); f.move = null; return; }
    f.vx = 0; o.x += (clamp(f.x + f.face * 60, EDGE, STAGE - EDGE) - o.x) * 0.4; o.y = 0;
    const step = Math.floor(L.dur / L.hits);
    if (f.t % step === 0) {
      const n = f.t / step, last = n >= L.hits;
      hurt(s, f, o, m, m.dmg / L.hits, { last, x: o.x, y: 40 + (n % 3) * 25, throw: 1 });
      if (last) {
        o.st = 'launched'; o.t = 0; o.vx = f.face * m.kb * EP.stats[o.id].weight; o.vy = m.up; o.y = 0.1;
        f.st = 'attack'; f.mt = m.s + m.a + 8; f.contact = 1;
      }
    }
  }

  // Can düşürme ve bar kazancı
  function hurt(s, a, d, m, dmg, o) {
    const scale = o.throw ? 1 : Math.max(0.4, Math.pow(0.86, d.combo));
    dmg *= EP.stats[a.id].dmg * scale * (a.squeak ? 0.78 : 1) * (a.ozone ? 1.28 : 1) * (d.fluid ? 0.55 : 1) * (a.stored > 5 && !m.stored ? 1 + a.stored / 400 : 1);
    dmg = Math.max(1, Math.round(dmg));
    d.hp -= dmg; d.flash = 6; d.agir = m.slot === 'super' ? 1 : dmg > 70 ? 0.8 : dmg > 42 ? 0.45 : 0.15; d.combo++; // agir: darbenin ağırlığı, yalnızca görüntü okur
    if (m.slot !== 'super') {
      const G = GROUP[a.id];
      gain(a, dmg * (G === 'seri' ? 0.1 : G === 'sabir' ? 0.075 : 0.085) + (G === 'seri' && d.combo > 1 ? 2 : 0));
    }
    gain(d, dmg * (GROUP[d.id] === 'sabir' ? 0.085 : 0.055));
    ev(s, 'hit', { i: a.i, d: d.i, dmg, m, x: o.x, y: o.y, heavy: dmg > 70, combo: d.combo, capraz: o.p ? o.p.capraz : 0 });
    if (d.hp <= 0) {
      d.hp = 0;
      if (s.phase === 'fight') {
        s.last = { m, el: !!(m.el || o.el), by: a.i };
        if (!o.throw || o.last) { d.st = 'launched'; d.t = 0; d.vy = Math.max(6, m.up || 0); d.y = Math.max(d.y, 0.1); d.vx = a.face * 7; }
      }
    }
    return dmg;
  }

  function invuln(f) {
    if (f.inv > 0 || f.st === 'down' || f.st === 'getup' || f.st === 'ko' || f.st === 'held' || f.st === 'win' || (f.st === 'launched' && f.combo > 7)) return true; // havada sonsuza kadar tutulamaz
    const m = f.st === 'attack' && f.move;
    return !!(m && m.inv && f.mt >= m.inv[0] && f.mt <= m.inv[1]) || f.st === 'grab' || f.st === 'lock';
  }

  function blocking(f, ax) {
    if (f.y > 0) return false;
    if (f.st === 'block') return true;
    if (!free(f)) return false;
    const back = ax >= f.x ? B.L : B.R, fwd = ax >= f.x ? B.R : B.L;
    return !!(f.inp & back) && !(f.inp & fwd);
  }
  EP.blocking = blocking;
  // Alçak vuruş ayakta, havadan gelen vuruş eğilerek durdurulamaz
  const lowGuard = (f) => !!(f.inp & B.D);
  const guards = (f, ax, m) => blocking(f, ax) && !(m.low && !lowGuard(f)) && !(m.air && lowGuard(f));

  // Karşılama: yumruk ve tekmenin sahibi kendi hızıyla arkaya savrulur, atış elde döner ve geri gider (yukarı tuşuyla yukarı, aşağı tuşuyla yere). Süper ve tutuş karşılanamaz
  const karsilar = (d) => d.st === 'attack' && d.move.karsi && d.mt > d.move.s && d.mt <= d.move.s + d.move.a;
  function karsila(s, a, d, m, o) {
    const p = o.p, yon = a.x >= d.x ? 1 : -1; gain(d, 10); d.inv = 8; d.face = yon; s.stop = 9;
    if (d.id === 'Ne') { d.stored = Math.min(100, d.stored + 30); } // Obsidyen karşıladığının gücünü saklar
    ev(s, 'karsi', { i: d.i, x: d.x + yon * 34, y: p ? clamp(p.y, 40, 130) : d.y + 80, proj: p ? p.k : m.beam ? 'cam' : 0 });
    if (p) {
      const q = EP.projs[p.k], v = Math.max(6, Math.abs(p.vx)) * 1.25; p.o = d.i; p.yon = yon; p.life = Math.max(p.life, 90); p.cd = 0; p.hits = Math.max(1, p.hits); p.x = d.x + yon * 40; p.vy = q.g ? 5 : 0; p.vx = yon * v; p.capraz = 0;
      if (!q.hayalet && q.y > 60) { if (d.inp & B.U) { p.vx = yon * v * 0.6; p.vy = 9; p.capraz = 1; } else if (d.inp & B.D) { p.vx = yon * v * 0.7; p.vy = -5; p.capraz = 1; } }
      d.mt = d.move.s + 1; return 'karsi'; // arka arkaya gelen atışları da karşılar
    }
    if (m.beam) { const q = EP.projs.cam; s.proj.push({ k: 'cam', o: d.i, x: d.x + yon * 40, y: 76, vx: yon * q.vx, vy: 0, yon, life: q.life, hits: 1, cd: 0, t: 0, dmg: q.dmg, w: q.w, h: q.h, pow: 0 }); return 'karsi'; }
    yakala(s, d, a, EP.ortak.cevir); return 'karsi';
  }

  // Bir vuruşun sonucu
  function strike(s, a, d, m, o) {
    const dir = o.dir;
    if (karsilar(d) && m.slot !== 'super' && !o.tepe) return karsila(s, a, d, m, o);
    if (m.beam && d.ozone) { o.dmg *= 0.5; ev(s, 'ozoneblock', { i: d.i, x: d.x, y: d.y + 60 }); } // su küresi ışının yarısını emer
    if (guards(d, a.x, m)) {
      d.guard -= (o.gd || 0) * EP.stats[d.id].guard;
      d.st = 'block'; d.t = 0; d.low = lowGuard(d); d.stun = o.bs; d.vx = dir * o.kb * 0.8;
      if (m.special || o.proj) { d.hp = Math.max(1, d.hp - Math.round(o.dmg * 0.1)); }
      gain(a, 2); gain(d, GROUP[d.id] === 'sabir' ? 3 : 1.5);
      if (!o.proj) a.vx = a.y > 0 ? a.vx : -dir * 2;
      s.stop = Math.max(s.stop, 4);
      if (d.guard <= 0) { d.guard = 100; d.st = 'broken'; d.stun = 62; d.combo = 0; s.stop = 12; ev(s, 'break', { i: d.i, x: d.x, y: 70 }); }
      else ev(s, 'block', { i: d.i, x: d.x - dir * 24, y: o.y });
      return 'block';
    }
    const arm = d.armor > 0 || (d.st === 'attack' && d.move.arm && d.mt >= d.move.arm[0] && d.mt <= d.move.arm[1] && (o.proj || !d.took)); // hamle zırhı tek darbe taşır, ikincisi kırar
    if (arm && m.slot !== 'super') {
      hurt(s, a, d, m, o.dmg * 0.7, o); d.combo = 0; s.stop = 6; if (!o.proj) d.took = 1; if (d.armor) d.armor = Math.max(0, d.armor - 70);
      ev(s, 'armor', { i: d.i, x: d.x, y: d.y + 60 });
      return 'armor';
    }
    const was = d.y > 0;
    hurt(s, a, d, m, o.dmg, o);
    s.stop = Math.max(s.stop, m.slot === 'super' ? 14 : o.dmg > 70 ? 12 : o.dmg > 42 ? 7 : 4); // darbe ağırlaştıkça duraklama uzar
    if (d.hp <= 0) { s.stop = 16; return 'hit'; }
    if (d.st === 'hipno' && d.buyu === 'hipnoz' && !o.proj && m.tier <= 2 && d.buyuN < 3 && d.stun > 8) { d.buyuN++; d.vx = 0; d.sars = s.frame; return 'hit'; } // hipnoz ilk üç hafif vuruşta bozulmaz
    d.move = null; d.float = 0; d.face = -dir || d.face;
    const kb = dir * o.kb * EP.stats[d.id].weight;
    if (o.up || was || d.combo > 9) { d.st = 'launched'; d.t = 0; d.vy = (o.up || 4) * (EP.stats[d.id].weight > 1.2 ? 1.08 : 1); d.y = Math.max(d.y, 0.1); d.vx = kb * 0.7; }
    else { d.st = 'hit'; d.t = 0; d.stun = o.hs; d.vx = kb; }
    d.balon = 0; if (o.balon) { d.balon = o.balon; d.vx = dir * 0.7; ev(s, 'balon', { i: d.i }); }
    if (o.debuff) { d[o.debuff[0]] = o.debuff[1]; ev(s, 'debuff', { i: d.i, k: o.debuff[0] }); }
    return 'hit';
  }

  const overlap = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];
  function hurtbox(f) {
    const h = f.st === 'crouch' || (f.st === 'attack' && (f.move.slot === 'cP' || f.move.slot === 'cK' || f.move.pose === 'slide')) ? 66 : 104;
    return [f.x - 25, f.x + 25, f.y, f.y + h];
  }
  EP.hurtbox = hurtbox;
  function hitbox(f, m) {
    const b = m.box, r = m.special ? 1 : EP.stats[f.id].reach, hi = m.fx === 'bellows' && f.boost ? 90 : 0;
    const uz = m.uza ? clamp((f.mt - m.s) / m.a, 0, 1) : 1; // uzayan kanca
    const x0 = f.x + f.face * b[0], x1 = f.x + f.face * b[1] * r * uz;
    return [Math.min(x0, x1), Math.max(x0, x1), f.y + b[2], f.y + b[3] + hi];
  }
  EP.hitbox = hitbox;

  function attacks(s) {
    const hits = [];
    for (const f of s.f) {
      if (f.st !== 'attack') continue;
      const m = f.move, o = s.f[1 - f.i];
      if (!m.box || f.mt <= m.s || f.mt > m.s + m.a) continue;
      if (m.fx === 'bellows') f.boost = s.fires.some((q) => Math.abs(q.x - f.x) < 190);
      if (f.contact && !(m.every && f.nhit < 2 && f.mt - f.hitAt >= m.every)) continue;
      if (invuln(o) || !overlap(hitbox(f, m), hurtbox(o))) continue;
      hits.push([f, o, m]);
    }
    const ikili = hits.length > 1; for (const [f, o, m] of hits) {
      // aynı karede yakalanan vuramaz, yakalayan da vurulamaz
      if (f.st === 'held' || o.st === 'held' || o.st === 'grab' || o.st === 'lock') continue;
      const dir = m.around ? (o.x >= f.x ? 1 : -1) : f.face;
      if (m.grab) {
        const uygun = m.grab.hava ? o.y > 0 && (o.st === 'jump' || o.st === 'attack' || o.st === 'hit' || (o.st === 'launched' && o.combo < 4 && o.y > 24)) : o.y <= 0 && (free(o) || o.st === 'attack' || o.st === 'charge' || o.st === 'broken' || o.st === 'hipno');
        if (!uygun || o.fluid || ikili) continue;
        yakala(s, f, o, m);
        continue;
      }
      const pow = f.power, dmg = (m.dmg + (m.stored ? f.stored * m.stored : 0)) * (1 + pow * 0.55);
      if (m.lock && f.move !== m) continue;
      if (m.lock && !blocking(o, f.x) && !karsilar(o)) {
        o.st = 'held'; o.t = 0; o.vx = o.vy = 0; o.move = null; o.combo = 0; f.st = 'lock'; f.t = 0; f.contact = 1; f.hitAt = f.mt; s.stop = 8;
        continue;
      }
      f.contact = 1; f.hitAt = f.mt; f.nhit++;
      const r = strike(s, f, o, m, { dir, dmg, gd: m.gd * (1 + pow * 0.8), hs: m.hs || 24, bs: m.bs, kb: m.kb, up: m.up, x: (f.x + f.face * 40 + o.x) / 2, y: clamp((Math.max(f.y + m.box[2], o.y) + Math.min(f.y + m.box[3], o.y + 100)) / 2, 10, 400), debuff: m.debuff });
      if (m.stored) f.stored = 0;
      if (r === 'hit' && GROUP[f.id] === 'ozel' && m.special && m.slot !== 'super') gain(f, 7);
    }
  }

  function patla(s, p, d) { ev(s, 'patla', { x: p.x, y: Math.max(20, p.y), k: p.k, i: p.o }); p.k = d.patla; const q = EP.projs[p.k]; Object.assign(p, { w: q.w * (1 + p.pow * 0.4), h: q.h, y: q.y, vx: q.hayalet ? 0 : q.vx * Math.sign(p.vx), vy: 0, life: q.hits ? 110 : q.life, dmg: q.dmg, hits: q.hits ? 3 : 1, cd: 0, t: 0 }); }

  EP.DUMAN = 38; // dumanın içinde bu kadar kare kalan uyur
  function projectiles(s) {
    for (const p of s.proj) {
      let d = EP.projs[p.k];
      p.t++; p.life--; p.x += p.vx;
      if (d.drag) p.vx *= d.drag;
      if (d.don) { p.vx -= p.yon * d.don; const a = s.f[p.o]; if (p.vx * p.yon < 0) { p.y += (a.y + 66 - p.y) * 0.06; p.vy = 0; if (Math.abs(p.x - a.x) < 44 || (p.x - a.x) * p.yon < 0) { p.life = 0; ev(s, 'geldi', { i: p.o }); continue; } } } // mıknatıs atışı geri çeker
      if (d.g) { // yer çekimli atış: seker ya da yere değince patlar
        p.vy -= d.g; p.y += p.vy;
        if (p.y < p.h / 2 && p.vy < 0) { if (d.sek) { p.y = p.h / 2; p.vy = d.sek; ev(s, 'sek', { x: p.x, k: p.k }); } else { patla(s, p, d); } }
      }
      else if (p.vy) { p.y += p.vy; if (p.y < p.h / 2 && p.vy < 0) { p.y = p.h / 2; p.vy = 0; if (!d.wave && !d.don && p.capraz) { p.life = 0; ev(s, 'sek', { x: p.x, k: p.k }); } } if (p.y > 640) p.life = 0; }
      if (d.wave) p.y += Math.sin(p.t / 9) * 1.5 + (p.y > 75 ? -1.5 : 0);
      if (p.cd > 0) p.cd--;
      d = EP.projs[p.k]; if (p.x < -60 || p.x > STAGE + 60) { if (d.don) p.vx = -p.yon * 2; else p.life = 0; }
      if (p.life <= 0) continue;
      const a = s.f[p.o], o = s.f[1 - p.o];
      if (p.k === 'duman') { // içinde kalan ağır ağır uyuşur, çıkan ayılır
        if (o.st !== 'hipno' && !o.uyanik && o.y < 90 && Math.abs(o.x - p.x) < p.w / 2 && !invuln(o) && (o.duman += 2) >= 2 * EP.DUMAN) { if (o.y <= 0 && o.st !== 'launched' && o.st !== 'tepe') { buyule(s, o, 'uyku', 96); p.life = Math.min(p.life, 30); } else o.duman = 2 * EP.DUMAN; } continue;
      }
      const box = [p.x - p.w / 2, p.x + p.w / 2, p.y - p.h / 2, p.y + p.h / 2];
      for (const q of s.proj) {
        if (q.o === p.o || q.life <= 0 || EP.projs[p.k].hayalet || EP.projs[q.k].hayalet) continue;
        if (overlap(box, [q.x - q.w / 2, q.x + q.w / 2, q.y - q.h / 2, q.y + q.h / 2])) { p.life = q.life = 0; ev(s, 'clash', { x: (p.x + q.x) / 2, y: p.y }); }
      }
      if (p.life > 0 && p.k === 'balloon' && o.st === 'attack' && o.move.box && !o.move.grab && !o.move.beam && o.mt > o.move.s && o.mt <= o.move.s + o.move.a && overlap(box, hitbox(o, o.move))) { p.life = 0; ev(s, 'clash', { x: p.x, y: p.y }); } // balon vurulunca patlar
      if (p.life <= 0 || p.cd > 0 || invuln(o) || o.st === 'launched' || p.o !== a.i || !overlap(box, hurtbox(o))) continue;
      const m = { slot: 'proj', el: d.el, special: 1, dmg: p.dmg };
      const r = strike(s, a, o, m, { proj: 1, p: p.k === 'patlama' ? null : p, dir: d.hayalet ? (o.x >= p.x ? 1 : -1) : Math.sign(p.vx) || 1, dmg: p.dmg, gd: d.gd, hs: d.hs, bs: d.bs, kb: d.kb, x: o.x, y: clamp(p.y, 20, 300), debuff: d.debuff, el: d.el, up: d.up, balon: d.balon });
      if (r === 'karsi') continue;
      if (d.patla === 'duman' && r !== 'karsi') { patla(s, p, d); continue; }
      if (d.patla ) ev(s, 'patla', { x: p.x, y: p.y, k: p.k, i: p.o });
      if (p.k === 'cloud') s.stop = 0;
      if (r === 'hit' && d.gain) gain(a, d.gain);
      p.cd = d.every || 0;
      if (--p.hits <= 0) p.life = 0;
    }
    s.proj = s.proj.filter((p) => p.life > 0);
    for (const f of s.f) if (f.duman > 0) f.duman--;
    for (const q of s.fires) q.life--;
    s.fires = s.fires.filter((q) => q.life > 0);
  }

  function separate(s) {
    const [a, b] = s.f;
    const solid = (f) => !['launched', 'ko', 'held', 'grab', 'lock', 'tepe', 'bar'].includes(f.st), yerde = a.st === 'down' || b.st === 'down' || a.st === 'getup' || b.st === 'getup', G = yerde ? 52 : EP.GOVDE;
    const fl = a.fluid ? a : b.fluid ? b : null, dx = Math.abs(a.x - b.x);
    if (fl) {
      const o = s.f[1 - fl.i];
      if (dx < 46 && Math.abs(a.y - b.y) < 80 && !fl.passT && !invuln(o) && o.st !== 'launched' && Math.abs(fl.vx) > 1 && s.phase === 'fight') {
        fl.passT = 34;
        strike(s, fl, o, { slot: 'super', el: 1, special: 1 }, { dir: Math.sign(fl.vx), dmg: 52, gd: 14, hs: 18, bs: 12, kb: 2, x: o.x, y: 50, el: 1 });
      }
      return;
    }
    if (!solid(a) || !solid(b) || Math.abs(a.y - b.y) > 84 || dx >= G) return;
    const push = Math.min((G - dx) / 2, 8), // üst üste düşünce bir anda ışınlanmaz, birkaç karede ayrılır
       d = a.x < b.x || (a.x === b.x && a.face > 0) ? 1 : -1;
    a.x = clamp(a.x - d * push, EDGE, STAGE - EDGE); b.x = clamp(b.x + d * push, EDGE, STAGE - EDGE);
    const left = Math.min(G - Math.abs(a.x - b.x), 16);
    if (left > 0 && (a.x <= EDGE || a.x >= STAGE - EDGE || b.x <= EDGE || b.x >= STAGE - EDGE)) { if (a.x <= EDGE || a.x >= STAGE - EDGE) b.x = clamp(b.x + d * left, EDGE, STAGE - EDGE); else a.x = clamp(a.x - d * left, EDGE, STAGE - EDGE); }
  }

  function endRound(s, w) {
    s.phase = 'ko'; s.pt = 0; s.winner = w;
    if (w >= 0) s.wins[w]++; else { s.wins[0]++; s.wins[1]++; }
    if (s.wins[0] >= 2 || s.wins[1] >= 2) {
      s.over = true;
      if (s.wins[0] === s.wins[1]) { // çifte beraberlik: canı çok olan, o da eşitse son vuran
        const k = s.f[0].hp === s.f[1].hp ? (s.last ? s.last.by : 0) : s.f[0].hp > s.f[1].hp ? 0 : 1;
        s.wins[1 - k]--; s.winner = k;
      } else s.winner = s.wins[0] > s.wins[1] ? 0 : 1; // son raunt berabere bitse bile maçın galibi bellidir
    }
    ev(s, 'ko', { w, time: s.time <= 0, final: s.over });
  }

  // Raunt sonu: dövüşçüler dosttur. Kazanan yaklaşıp elini uzatır, yenilen kalkar, yumruk tokuştururlar.
  // Süre bitip kimse düşmediyse dokunmadan, yumruğunu göğsüne koyup selamlaşırlar.
  // rol: 0 kazanan, 1 yenilen, 2 ikisi birden düştüyse eli uzatacak olan da yerden kalkar
  EP.DOST = { ARA: 66, YURU: 34, TUT: 52, KALK: 86, TOK: 116, SON: 160 };
  EP.dost = function (s) {
    const [x, y] = s.f, w = (s.eli = s.winner >= 0 ? s.winner : x.hp !== y.hp ? +(y.hp > x.hp) : s.last ? s.last.by : 0); // berabere rauntta son vuran el uzatır
    const W = s.f[w], L = s.f[1 - w], A = EP.DOST.ARA, tek = L.hp > 0, iki = W.hp <= 0; s.phase = 'dost'; s.pt = iki ? -46 : 0; s.stop = 0; s.proj = []; s.fires = [];
    L.x = clamp(L.x, EDGE + 40, STAGE - EDGE - 40); if (L.x + L.face * (A + 90) < EDGE || L.x + L.face * (A + 90) > STAGE - EDGE) L.face *= -1; W.face = -L.face; const d = (W.x - L.x) * L.face; if (d < A + 20 || d > A + 90) W.x = L.x + L.face * (A + (d < A + 20 ? 20 : 90));
    for (const f of [W, L]) { const yer = f.hp <= 0; setSt(f, 'dost'); Object.assign(f, { y: 0, vx: 0, vy: 0, inv: 0, flash: 0, armor: 0, ozone: 0, fluid: 0, bleach: 0, rol: f === L ? 1 : iki ? 2 : 0, tek, yer }); }
  };
  function dost(s) {
    const t = s.pt, D = EP.DOST, W = s.f[s.eli], L = s.f[1 - s.eli], h = L.x + L.face * D.ARA, k = D.YURU - t; W.dt = L.dt = t; W.tut = L.tut = (h + L.x) / 2;
    W.vx = t > 0 && k >= 0 ? (h - W.x) / (k + 1) : 0; W.x += W.vx; if (t === D.TUT && !W.tek) ev(s, 'dost', { k: 'tut', x: W.tut }); if (t === D.TOK) ev(s, 'dost', { k: W.tek ? 'selam' : 'tok', x: W.tut });
  }

  EP.step = function (s, i0, i1) {
    s.ev.length = 0; s.frame++; s.pt++;
    const go = s.phase === 'fight';
    read(s.f[0], go ? i0 : 0); read(s.f[1], go ? i1 : 0);
    if (s.phase === 'intro') { if (s.pt > 100) { s.phase = 'fight'; s.pt = 0; ev(s, 'go'); } }
    if (s.phase === 'dost') return dost(s);
    if (s.stop > 0) { s.stop--; for (const f of s.f) for (const k in f.pr) if (f.pr[k] <= TOL && f.pr[k] > 0) f.pr[k]--; return; }
    // sıra her karede değişir, böylece hiçbir taraf öncelikli olmaz
    const ord = s.frame & 1 ? s.f : [s.f[1], s.f[0]];
    for (const f of ord) control(s, f, s.f[1 - f.i]);
    for (const f of ord) advance(s, f, s.f[1 - f.i]);
    for (const f of s.f) if (f.hp > 0) don(f, s.f[1 - f.i]);
    if (s.phase === 'fight') {
      for (const f of ord) tepeyeCik(s, f, s.f[1 - f.i]);
      attacks(s); projectiles(s);
    } else s.proj = s.proj.filter((p) => { p.x += p.vx; p.t++; return p.life-- > 0; });
    separate(s);
    if (s.phase === 'fight') {
      s.time--;
      const d0 = s.f[0].hp <= 0, d1 = s.f[1].hp <= 0;
      if (d0 || d1) endRound(s, d0 && d1 ? -1 : d0 ? 1 : 0);
      else if (s.time <= 0) endRound(s, s.f[0].hp === s.f[1].hp ? -1 : s.f[0].hp > s.f[1].hp ? 0 : 1);
    } else if (s.phase === 'ko') {
      for (const f of s.f) {
        if (f.hp <= 0 && !['launched', 'ko'].includes(f.st)) { f.st = f.y > 0 ? 'launched' : 'ko'; f.t = 0; }
        else if (f.hp > 0 && s.pt > 50 && free(f)) setSt(f, f.i === s.winner ? 'win' : 'sad');
      }
    }
  };
  EP.GROUP = GROUP;
})(globalThis);
