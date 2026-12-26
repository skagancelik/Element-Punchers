// Hamle verileri. Sayılar denge içindir, hamlenin ne olduğu kimyadan gelir.
// Birimler: kare (saniyede 60) ve piksel. box = [ön başlangıç, ön bitiş, alt, üst].
(function (g) {
  const EP = (g.EP = g.EP || {});

  // Herkeste ortak temel vuruşlar
  const normals = {
    P:  { n: 'Yumruk', tier: 1, s: 4, a: 3, r: 8, dmg: 32, gd: 6, hs: 14, bs: 10, kb: 4, box: [10, 78, 45, 92], pose: 'punch' },
    K:  { n: 'Tekme', tier: 2, s: 8, a: 4, r: 14, dmg: 55, gd: 10, hs: 19, bs: 13, kb: 7, box: [10, 98, 25, 80], pose: 'kick' },
    E:  { n: 'Element Vuruşu', tier: 3, s: 15, a: 4, r: 20, dmg: 74, gd: 34, hs: 24, bs: 16, kb: 9, up: 5, el: 1, box: [10, 100, 20, 105], pose: 'slam', fx: 'burst' },
    cP: { n: 'Alçak Yumruk', tier: 1, s: 4, a: 3, r: 8, dmg: 28, gd: 5, hs: 14, bs: 9, kb: 3, box: [10, 74, 10, 55], pose: 'cpunch' },
    cK: { n: 'Çelme', tier: 2, s: 9, a: 4, r: 21, dmg: 50, gd: 9, hs: 18, bs: 13, kb: 5, up: 6, box: [10, 100, 0, 34], pose: 'sweep', low: 1 },
    aP: { n: 'Hava Yumruğu', tier: 1, s: 4, a: 8, r: 6, dmg: 40, gd: 8, hs: 18, bs: 11, kb: 5, air: 1, box: [-10, 62, -10, 70], pose: 'apunch' },
    aK: { n: 'Hava Tekmesi', tier: 2, s: 7, a: 8, r: 8, dmg: 56, gd: 12, hs: 21, bs: 13, kb: 6, air: 1, box: [-10, 78, -25, 50], pose: 'akick' },
  };

  // Dövüşçünün ortak vuruşlardan ayrılan yanı. Hızlı olan kısa ve hafif, yavaş olan uzun ve ağır vurur
  const own = {
    C:  { cP: { s: 3, hs: 13 }, E: { s: 14, r: 18 } },
    H:  { P: { s: 3, r: 8, dmg: 27, hs: 12, bs: 8 }, K: { s: 7, r: 12, dmg: 47, slide: 5, pose: 'high' }, aK: { s: 5 } },
    O:  { P: { s: 3, r: 8, dmg: 27, hs: 12, bs: 8 }, K: { s: 7, r: 13, dmg: 50 }, E: { s: 13, dmg: 66, gd: 30 } },
    Cl: { P: { s: 5, dmg: 34, box: [10, 88, 45, 92], pose: 'palm' }, cK: { s: 10, r: 20, box: [10, 118, 0, 34] }, K: { s: 9, box: [10, 108, 25, 80] } },
    Na: { P: { s: 4, r: 10, dmg: 36, pose: 'hook' }, K: { s: 8, r: 17, dmg: 64, kb: 9, pose: 'knee' }, E: { s: 16, dmg: 84, gd: 38 } },
    Fe: { P: { s: 6, r: 10, dmg: 42, kb: 6, hs: 17, bs: 12, pose: 'cross' }, K: { s: 10, r: 16, dmg: 66, gd: 14, kb: 9, pose: 'front' }, E: { s: 18, dmg: 92, gd: 40, arm: [6, 20] } },
    He: { K: { s: 9, dmg: 50, kb: 10, up: 5 }, aP: { a: 12 }, aK: { a: 13, dmg: 52 } },
    Ne: { P: { s: 4, r: 9, dmg: 30, hs: 14, box: [10, 86, 45, 92], pose: 'back' }, K: { s: 9, r: 15, dmg: 54, box: [10, 112, 25, 80], pose: 'high' } },
  };

  // yuvalar: sig = Y+T, anti = Aşağı+Y+T, bond = E+Y, move = E+T, super = Y+T+E
  const M = {
    C: {
      sig:  { n: 'Fulleren Topu', s: 14, a: 1, r: 31, proj: 'ball', pose: 'cast' },
      anti: { n: 'Elmas Aparkat', s: 5, a: 9, r: 32, dmg: 70, gd: 14, hs: 26, bs: 14, kb: 5, up: 11, inv: [0, 7], box: [0, 66, 30, 160], hop: 9, pose: 'upper', fx: 'diamond' },
      bond: { n: 'Dörtlü Bağ', s: 6, a: 3, r: 26, grab: { dur: 44, hits: 4 }, dmg: 124, kb: 9, up: 7, box: [0, 72, 0, 100], pose: 'grab' },
      move: { n: 'Grafit Kayışı', s: 7, a: 14, r: 18, dmg: 68, gd: 12, hs: 22, bs: 15, kb: 6, up: 5, slide: 10.5, box: [0, 60, 0, 45], low: 1, pose: 'slide', fx: 'graphite' },
      super:{ n: 'Zincir', s: 9, a: 16, r: 32, slide: 12, inv: [0, 11], lock: { dur: 76, hits: 9 }, dmg: 220, gd: 40, bs: 20, kb: 12, up: 10, box: [0, 70, 0, 110], pose: 'dash', fx: 'chain' },
    },
    H: {
      sig:  { n: 'Proton Atışı', s: 8, a: 1, r: 22, proj: 'proton', pose: 'cast' },
      anti: { n: 'Alev Patlaması', s: 5, a: 6, r: 26, dmg: 64, gd: 12, hs: 24, bs: 14, kb: 6, up: 9, inv: [0, 5], box: [-45, 60, 60, 175], pose: 'upper', fx: 'pop', fire: 1 },
      bond: { n: 'Tek Bağ', s: 4, a: 3, r: 22, grab: { dur: 20, hits: 1 }, dmg: 100, kb: 10, up: 6, box: [0, 64, 0, 100], pose: 'grab' },
      move: { n: 'Roket', s: 7, a: 15, r: 17, dmg: 82, gd: 12, hs: 22, bs: 15, kb: 7, up: 5, slide: 14.5, box: [0, 52, 20, 85], pose: 'dash', fx: 'rocket', fire: 1 },
      super:{ n: 'Füzyon', s: 30, a: 6, r: 34, inv: [0, 30], dmg: 250, gd: 45, hs: 40, bs: 24, kb: 13, up: 12, box: [-150, 190, 0, 230], around: 1, pose: 'charge', fx: 'fusion' },
    },
    O: {
      sig:  { n: 'Hava Topu', s: 11, a: 1, r: 28, proj: 'air', pose: 'cast' },
      anti: { n: 'Körük', s: 6, a: 9, r: 27, dmg: 70, gd: 12, hs: 24, bs: 14, kb: 5, up: 10, inv: [0, 5], box: [-10, 62, 50, 180], pose: 'upper', fx: 'bellows' },
      bond: { n: 'Elektron Kapma', s: 6, a: 3, r: 26, grab: { dur: 32, hits: 2 }, dmg: 114, steal: 2, kb: 9, up: 6, box: [0, 72, 0, 100], pose: 'grab' },
      move: { n: 'İkiz Hücumu', s: 9, a: 18, r: 19, every: 9, dmg: 44, gd: 9, hs: 22, bs: 15, kb: 6, up: 2, slide: 9.5, box: [0, 66, 20, 90], pose: 'dash', fx: 'twin' },
      super:{ n: 'Ozon', s: 14, a: 5, r: 14, inv: [0, 20], dmg: 110, gd: 25, hs: 30, bs: 18, kb: 11, up: 8, box: [-90, 110, 0, 160], around: 1, buff: ['ozone', 270], pose: 'ozone', fx: 'ozone' },
    },
    Cl: {
      sig:  { n: 'Zehir Bulutu', s: 12, a: 1, r: 12, proj: 'cloud', pose: 'cast' },
      bond: { n: 'Elektron Kapma', s: 6, a: 3, r: 25, grab: { dur: 28, hits: 1 }, dmg: 112, steal: 1, kb: 10, up: 6, box: [0, 64, 0, 100], pose: 'grab' },
      move: { n: 'Sis Yelpazesi', s: 9, a: 7, r: 17, dmg: 55, gd: 12, hs: 22, bs: 15, kb: 13, box: [10, 125, 10, 100], pose: 'fan', fx: 'fan', push: 1 },
      super:{ n: 'Ağartma', s: 16, a: 8, r: 30, inv: [0, 16], dmg: 215, gd: 40, hs: 34, bs: 22, kb: 12, up: 9, box: [0, 310, 0, 120], debuff: ['bleach', 420], pose: 'fan', fx: 'bleach' },
    },
    Na: {
      sig:  { n: 'Sarı Şimşek', charge: 1, s: 4, a: 18, r: 11, dmg: 84, gd: 20, hs: 23, bs: 19, kb: 8, up: 5, slide: 11.5, box: [0, 62, 15, 95], pose: 'dash', fx: 'flash' },
      bond: { n: 'Elektron Fırlatma', charge: 1, s: 7, a: 1, r: 16, proj: 'electron', pose: 'cast' },
      move: { n: 'Fışkırma', s: 5, a: 10, r: 17, dmg: 64, gd: 12, hs: 22, bs: 13, kb: 7, up: 8, inv: [0, 3], hop: 14, hopx: 4.5, box: [-45, 60, -20, 60], around: 1, pose: 'hop', fx: 'splash' },
      super:{ n: 'Su Baskını', s: 28, a: 7, r: 36, inv: [0, 28], dmg: 268, gd: 50, hs: 40, bs: 24, kb: 14, up: 13, self: 50, box: [-230, 260, 0, 170], around: 1, pose: 'charge', fx: 'flood' },
    },
    Fe: {
      sig:  { n: 'Örs Yumruğu', s: 20, a: 5, r: 23, dmg: 84, gd: 36, hs: 28, bs: 18, kb: 12, up: 7, arm: [3, 22], slide: 4, box: [0, 112, 20, 110], pose: 'anvil', fx: 'anvil' },
      anti: { n: 'Çekirdek Kafası', s: 6, a: 8, r: 28, dmg: 76, gd: 14, hs: 25, bs: 14, kb: 5, up: 10, inv: [0, 5], hop: 6, box: [-15, 62, 50, 165], pose: 'head', fx: 'core' },
      bond: { n: 'Mıknatıs Kapanı', s: 17, a: 5, r: 30, grab: { dur: 40, hits: 1, pull: 1 }, dmg: 134, kb: 9, up: 8, box: [0, 225, 0, 105], pose: 'magnet', fx: 'magnet' },
      move: { n: 'Dövme', s: 10, a: 1, r: 14, buff: ['armor', 247], pose: 'forge', fx: 'forge' },
      super:{ n: 'Göktaşı', s: 42, a: 6, r: 30, inv: [0, 48], meteor: 1, dmg: 265, gd: 45, hs: 40, bs: 24, kb: 10, up: 12, box: [-95, 95, 0, 130], around: 1, pose: 'meteor', fx: 'meteor' },
    },
    He: {
      sig:  { n: 'Basınç Küresi', s: 14, a: 1, r: 22, proj: 'balloon', airOk: 1, pose: 'cast' },
      bond: { n: 'Asil Tahliye', s: 6, a: 3, r: 25, grab: { dur: 46, hits: 1, lift: 1 }, dmg: 112, kb: 5, up: 3, box: [0, 68, 0, 100], pose: 'grab' },
      move: { n: 'Yükseliş', s: 3, a: 1, r: 8, float: 1, airOk: 1, pose: 'float', fx: 'puff' },
      super:{ n: 'Süperakışkan', s: 10, a: 1, r: 8, inv: [0, 18], buff: ['fluid', 330], pose: 'charge', fx: 'fluid' },
    },
    Ne: {
      sig:  { n: 'Lazer', s: 12, a: 4, r: 18, dmg: 66, gd: 10, hs: 18, bs: 13, kb: 6, beam: 1, box: [20, 620, 68, 84], pose: 'beam', fx: 'laser' },
      anti: { n: 'Işık Sütunu', s: 6, a: 8, r: 27, dmg: 72, gd: 12, hs: 24, bs: 14, kb: 5, up: 10, inv: [0, 5], beam: 1, box: [0, 58, 40, 260], pose: 'upper', fx: 'pillar' },
      bond: { n: 'Emilim', s: 3, a: 24, r: 8, counter: 1, pose: 'guardpose', fx: 'absorb' },
      move: { n: 'Yanıp Sönme', s: 6, a: 1, r: 9, blink: 165, inv: [2, 11], pose: 'blink', fx: 'blink' },
      super:{ n: 'Tam Parlaklık', s: 20, a: 12, r: 34, inv: [0, 20], dmg: 185, stored: 1.1, gd: 45, hs: 40, bs: 24, kb: 13, up: 9, beam: 1, box: [10, 720, 10, 125], pose: 'beam', fx: 'bigbeam' },
    },
  };
  for (const id in M) {
    for (const k in M[id]) {
      const m = M[id][k];
      m.tier = k === 'super' ? 5 : 4;
      m.slot = k;
      m.el = k === 'bond' || k === 'move' || k === 'super' ? 1 : 0;
      m.special = 1;
    }
  }
  for (const k in normals) normals[k].slot = k;
  const kit = {}; for (const id in M) { kit[id] = {}; for (const k in normals) kit[id][k] = Object.assign({}, normals[k], own[id][k]); }

  // Atışlar
  const projs = {
    ball:     { w: 34, h: 34, y: 62, vx: 6.6, life: 120, dmg: 58, gd: 10, hs: 21, bs: 14, kb: 7 },
    proton:   { w: 20, h: 20, y: 60, vx: 11, life: 80, dmg: 43, gd: 6, hs: 16, bs: 11, kb: 5 },
    air:      { w: 38, h: 38, y: 60, vx: 9, life: 110, dmg: 62, gd: 9, hs: 20, bs: 14, kb: 7 },
    cloud:    { w: 104, h: 48, y: 24, vx: 2.6, life: 210, dmg: 13, gd: 3, hs: 8, bs: 7, kb: 1, hits: 5, every: 20, drag: 0.982, ground: 1 },
    electron: { w: 26, h: 26, y: 62, vx: 9, life: 100, dmg: 70, gd: 10, hs: 21, bs: 14, kb: 7, el: 1, gain: 14 },
    balloon:  { w: 36, h: 42, y: 66, vx: 3.15, life: 130, dmg: 48, gd: 8, hs: 20, bs: 13, kb: 5, debuff: ['squeak', 200], wave: 1 },
  };

  // Gövde ayarları: can herkeste eşit (1000)
  const stats = {
    C:  { speed: 4.01, back: 3.1, jump: 14.6, grav: 0.78, jx: 4.4, weight: 1.0,  dmg: 0.871,  reach: 1.0,  guard: 1.0 },
    H:  { speed: 5.18, back: 4.2, jump: 14.0, grav: 0.84, jx: 4.0, weight: 1.25, dmg: 0.804,  reach: 0.9,  guard: 1.0 },
    O:  { speed: 3.95, back: 3.2, jump: 14.6, grav: 0.78, jx: 4.9, weight: 1.0,  dmg: 1.057,  reach: 1.0,  guard: 1.0 },
    Cl: { speed: 3.45, back: 3.4, jump: 14.4, grav: 0.78, jx: 4.0, weight: 1.0,  dmg: 1.05, reach: 0.95, guard: 1.0 },
    Na: { speed: 4.2, back: 3.0, jump: 14.4, grav: 0.8,  jx: 4.7, weight: 1.05, dmg: 1.035, reach: 1.0,  guard: 1.35 },
    Fe: { speed: 3.44, back: 2.3, jump: 13.2, grav: 0.86, jx: 3.6, weight: 0.6, dmg: 1.116, reach: 1.08, guard: 0.9 },
    He: { speed: 3.54, back: 3.4, jump: 12.4, grav: 0.48, jx: 4.4, weight: 1.3,  dmg: 1.25, reach: 0.95, guard: 1.0 },
    Ne: { speed: 3.4, back: 2.9, jump: 14.2, grav: 0.8,  jx: 4.0, weight: 0.95, dmg: 0.932, reach: 1.02, guard: 0.9 },
  };

  EP.normals = normals;
  EP.kit = kit; // dövüşçünün kendi normal vuruşları
  EP.moves = M;
  EP.projs = projs;
  EP.stats = stats;
})(globalThis);
