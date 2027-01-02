// Hamle verileri. Sayılar denge içindir, hamlenin adı ve efekti taşın özelliğinden gelir.
// Birimler: kare (saniyede 60) ve piksel. box = [ön başlangıç, ön bitiş, alt, üst].
(function (g) {
  const EP = (g.EP = g.EP || {});

  // Herkeste ortak temel vuruşlar
  const normals = {
    P:  { n: 'Yumruk', tier: 1, s: 4, a: 3, r: 8, dmg: 32, gd: 6, hs: 14, bs: 10, kb: 4, box: [10, 78, 45, 92], pose: 'punch' },
    K:  { n: 'Tekme', tier: 2, s: 8, a: 4, r: 14, dmg: 55, gd: 10, hs: 19, bs: 13, kb: 7, box: [10, 89, 25, 80], pose: 'kick' },
    E:  { n: 'Taş Vuruşu', tier: 3, s: 15, a: 4, r: 20, dmg: 74, gd: 34, hs: 24, bs: 16, kb: 9, up: 5, el: 1, box: [10, 100, 20, 105], pose: 'slam', fx: 'burst' },
    cP: { n: 'Alçak Yumruk', tier: 1, s: 4, a: 3, r: 8, dmg: 28, gd: 5, hs: 14, bs: 9, kb: 3, box: [10, 74, 10, 55], pose: 'cpunch' },
    cK: { n: 'Çelme', tier: 2, s: 9, a: 4, r: 21, dmg: 50, gd: 9, hs: 18, bs: 13, kb: 5, up: 6, box: [10, 100, 0, 34], pose: 'sweep', low: 1 },
    aP: { n: 'Hava Yumruğu', tier: 1, s: 4, a: 8, r: 6, dmg: 40, gd: 8, hs: 18, bs: 11, kb: 5, air: 1, box: [-10, 62, -10, 70], pose: 'apunch' },
    aK: { n: 'Hava Tekmesi', tier: 2, s: 7, a: 8, r: 8, dmg: 56, gd: 12, hs: 21, bs: 13, kb: 6, air: 1, box: [-10, 78, -25, 50], pose: 'akick' },
    aE: { n: 'Çapraz Dalış', tier: 3, s: 8, a: 26, r: 10, dmg: 64, gd: 18, hs: 20, bs: 13, kb: 6, air: 1, el: 1, dalis: [8.5, 9], box: [-12, 62, -25, 55], pose: 'yumrukdus', fx: 'dalis' },
  };

  // Dövüşçünün ortak vuruşlardan ayrılan yanı. Hızlı olan kısa ve hafif, yavaş olan uzun ve ağır vurur
  const own = {
    C:  { cP: { s: 3, hs: 13 }, E: { s: 14, r: 18, pose: 'dirsek' }, aE: { pose: 'yumrukdus' } },
    H:  { P: { s: 3, r: 8, dmg: 27, hs: 12, bs: 8, pose: 'hizli' }, K: { s: 7, r: 12, dmg: 47, slide: 5, pose: 'high' }, E: { pose: 'geri' }, aK: { s: 5, pose: 'dalis' }, aE: { s: 6, dmg: 54, dalis: [12, 8], pose: 'matkap' } },
    O:  { P: { s: 3, r: 8, dmg: 27, hs: 12, bs: 8, pose: 'mizrak' }, K: { s: 7, r: 13, dmg: 50, pose: 'yan' }, E: { s: 13, dmg: 66, gd: 30, pose: 'cift' }, aE: { dmg: 58, dalis: [7.5, 8], pose: 'kasirga' } },
    Cl: { P: { s: 5, dmg: 34, box: [10, 88, 45, 92], pose: 'pence' }, cK: { s: 10, r: 20, box: [10, 118, 0, 34] }, K: { s: 9, box: [10, 111, 25, 80], pose: 'kirbac' }, E: { pose: 'ciftsav' }, aE: { dalis: [7, 9.5], pose: 'pencedus' } },
    Na: { P: { s: 4, r: 10, dmg: 36, pose: 'hook' }, K: { s: 8, r: 17, dmg: 64, kb: 9, pose: 'knee' }, E: { s: 16, dmg: 84, gd: 38, slide: 4, pose: 'ucanyumruk' }, aK: { pose: 'dizdus' }, aE: { dmg: 70, dalis: [9.5, 10], pose: 'taklatopuk' } },
    Fe: { P: { s: 6, r: 10, dmg: 42, kb: 6, hs: 17, bs: 12, pose: 'tokmak' }, K: { s: 10, r: 16, dmg: 66, gd: 14, kb: 9, pose: 'front' }, E: { s: 18, dmg: 92, gd: 40, arm: [6, 20], pose: 'balyoz' }, cK: { pose: 'ez' }, aP: { pose: 'dirsekdus' }, aK: { pose: 'cifteayak' }, aE: { s: 11, dmg: 80, gd: 26, dalis: [5.5, 12.5], pose: 'cakilma' } },
    He: { P: { pose: 'itme' }, K: { s: 9, dmg: 50, kb: 10, up: 5, pose: 'ciftetekme' }, E: { pose: 'topukdus' }, aP: { a: 12 }, aK: { a: 13, dmg: 52, pose: 'makas' }, aE: { dmg: 58, dalis: [7.5, 6], pose: 'suzulus' } },
    Ne: { P: { s: 4, r: 9, dmg: 30, hs: 14, box: [10, 86, 45, 92], pose: 'back' }, K: { s: 9, r: 15, dmg: 54, box: [10, 107, 25, 80], pose: 'topuk' }, E: { pose: 'amuda' }, cK: { pose: 'firil' }, aE: { dalis: [8, 9], box: [-12, 74, -25, 60], pose: 'bicakdus' } },
  };

  // yuvalar: sig atış, bond tutuş, move hikaye hareketi, anti yükselen vuruş, super.
  // Hepsinin tek tuşu var, iki tuşlu yol da geçer: sig = Y+T, anti = Aşağı+Y+T, bond = E+Y, move = E+T, super = Y+T+E
  const M = {
    C: {
      sig:  { n: 'Seken Elmas', s: 15, a: 1, r: 35, proj: 'ball', pose: 'cast' },
      anti: { n: 'Elmas Aparkat', s: 5, a: 9, r: 32, dmg: 56, gd: 14, hs: 26, bs: 14, kb: 5, up: 11, inv: [0, 7], box: [0, 66, 30, 160], hop: 9, pose: 'upper', fx: 'diamond' },
      bond: { n: 'Dörtlü Kilit', s: 8, a: 12, r: 25, slide: 10.46, grab: { dur: 50, an: [9, 18, 27, 50], geri: 1, poz: 'omuz', yol: [[0, 52, 0, 0, 0, 0], [0.55, 48, 0, 0, 0, 0], [0.7, 30, 26, 30, 0, 0], [0.84, -4, 112, 120, 0, 0], [1, -64, 26, 205, 0, 0]] }, dmg: 142, kb: 7, up: 5, box: [0, 72, 0, 100], pose: 'grab' },
      move: { n: 'Keskin Kayma', s: 7, a: 14, r: 18, dmg: 85, gd: 12, hs: 22, bs: 15, kb: 6, up: 5, slide: 10.5, box: [0, 60, 0, 45], low: 1, pose: 'slide', fx: 'graphite' },
      super:{ n: 'Elli Yedi Yüz', s: 9, a: 16, r: 32, slide: 12, inv: [0, 11], lock: { dur: 76, hits: 9 }, dmg: 250, gd: 40, bs: 20, kb: 12, up: 10, box: [0, 70, 0, 110], pose: 'dash', fx: 'chain' },
    },
    H: {
      sig:  { n: 'Üçlü Kıvılcım', s: 7, a: 13, r: 15, proj: 'proton', shots: [0, 6, 12], kat: [16, 0, -22], pose: 'seri' },
      anti: { n: 'Yük Patlaması', s: 5, a: 6, r: 26, dmg: 75, gd: 12, hs: 24, bs: 14, kb: 6, up: 9, inv: [0, 5], box: [-45, 60, 60, 175], hop: 9, pose: 'takla', fx: 'pop', fire: 1 },
      bond: { n: 'Kül Çeken', s: 8, a: 12, r: 25, slide: 12.55, grab: { dur: 34, an: [34], poz: 'tasi', yol: [[0, 48, 0, 0, 0, 0], [0.2, 46, 6, 0, 0, 0], [0.6, 46, 86, -14, 150, 78], [1, 50, 40, -24, 300, 30]] }, dmg: 86, kb: 11, up: 7, box: [0, 64, 0, 100], pose: 'grab' },
      move: { n: 'Yıldırım Tekme', s: 7, a: 14, r: 22, dmg: 85, gd: 12, hs: 22, bs: 15, kb: 7, up: 5, slide: 14.5, box: [0, 58, 10, 85], airOk: 1, dalis: [11.5, 6], pose: 'ucan', fx: 'rocket', fire: 1 },
      super:{ n: 'Zıt Kutuplar', s: 30, a: 6, r: 34, inv: [0, 30], dmg: 230, gd: 45, hs: 40, bs: 24, kb: 13, up: 12, box: [-150, 190, 0, 230], around: 1, pose: 'charge', fx: 'fusion' },
    },
    O: {
      sig:  { n: 'Su Hortumu', s: 12, a: 1, r: 32, proj: 'air', pose: 'hortum' },
      anti: { n: 'Gayzer', s: 6, a: 9, r: 27, dmg: 59, gd: 12, hs: 24, bs: 14, kb: 5, up: 10, inv: [0, 5], box: [-10, 62, 50, 180], pose: 'korukle', fx: 'bellows' },
      bond: { n: 'Girdap', s: 8, a: 12, r: 25, slide: 10.63, grab: { dur: 48, an: [16, 48], cevir: 2, poz: 'cevir', yol: [[0, 52, 0, 0, 0, 0], [0.25, 74, 10, 66, 0, 0], [1, 84, 18, 78, 0, 0]] }, dmg: 130, steal: 2, kb: 13, up: 6, box: [0, 72, 0, 100], pose: 'grab' },
      move: { n: 'Çifte Dalga', s: 9, a: 18, r: 17, every: 9, dmg: 51, gd: 9, hs: 22, bs: 15, kb: 6, up: 2, slide: 9.5, box: [0, 70, 20, 90], pose: 'kasirga', fx: 'twin' },
      super:{ n: 'Deniz Küresi', s: 14, a: 5, r: 14, inv: [0, 20], dmg: 136, gd: 25, hs: 30, bs: 18, kb: 11, up: 8, box: [-90, 110, 0, 160], around: 1, buff: ['ozone', 270], pose: 'ozone', fx: 'ozone' },
    },
    Cl: {
      sig:  { n: 'Zümrüt Bahçesi', s: 12, a: 1, r: 15, proj: 'cloud', pose: 'savur' },
      bond: { n: 'Yeşil Kıskaç', s: 8, a: 12, r: 25, slide: 8.19, grab: { dur: 42, an: [16, 27, 42], poz: 'bogaz', yol: [[0, 50, 0, 0, 0, 0], [0.3, 48, 12, -4, 0, 0], [0.85, 48, 16, -8, 0, 0], [1, 56, 24, -20, 0, 0]] }, dmg: 96, steal: 1, kb: 10, up: 6, box: [0, 64, 0, 100], pose: 'grab' },
      anti: { n: 'Kristal Kule', s: 7, a: 12, r: 26, dmg: 87, gd: 14, hs: 24, bs: 14, kb: 6, up: 10, inv: [0, 5], hop: 11, hopx: 0.6, box: [-20, 66, -70, 130], pose: 'yuksel', fx: 'kule' },
      move: { n: 'Kıymık Savurma', s: 9, a: 7, r: 14, dmg: 41, gd: 12, hs: 22, bs: 15, kb: 13, box: [10, 125, 10, 100], pose: 'fan', fx: 'fan', push: 1 },
      super:{ n: 'Yeşil Mühür', s: 16, a: 8, r: 30, inv: [0, 16], dmg: 198, gd: 40, hs: 34, bs: 22, kb: 12, up: 9, box: [0, 310, 0, 120], debuff: ['bleach', 420], pose: 'fan', fx: 'bleach' },
    },
    Na: {
      sig:  { n: 'Pirit Küpü', charge: 1, s: 7, a: 1, r: 18, proj: 'bomba', pose: 'firlat' },
      anti: { n: 'Ateş Taklası', s: 5, a: 10, r: 17, dmg: 46, gd: 12, hs: 22, bs: 13, kb: 7, up: 8, inv: [0, 3], hop: 14, hopx: 4.5, box: [-45, 60, -20, 60], around: 1, pose: 'burgu', fx: 'splash' },
      bond: { n: 'Kısa Fitil', s: 8, a: 12, r: 25, slide: 10.94, grab: { dur: 46, an: [12, 46], ates: 1, poz: 'fitil', yol: [[0, 52, 0, 0, 0, 0], [0.3, 48, 0, 0, 0, 0], [0.55, 60, 0, 0, 0, 0], [0.9, 84, 0, 0, -34, 26], [1, 96, 6, -12, -52, 0]] }, dmg: 128, kb: 13, up: 9, box: [0, 68, 0, 100], pose: 'grab' },
      move: { n: 'Kıvılcım Atağı', charge: 1, s: 4, a: 18, r: 14, dmg: 101, gd: 20, hs: 23, bs: 15, kb: 8, up: 5, slide: 11.5, box: [0, 62, 15, 95], pose: 'dash', fx: 'flash' },
      super:{ n: 'Altın Patlama', s: 28, a: 7, r: 36, inv: [0, 28], dmg: 247, gd: 50, hs: 40, bs: 24, kb: 14, up: 13, self: 50, box: [-230, 260, 0, 170], around: 1, pose: 'charge', fx: 'flood' },
    },
    Fe: {
      sig:  { n: 'Dönen Cevher', s: 18, a: 1, r: 29, proj: 'cevher', pose: 'cevher' },
      anti: { n: 'Kutup Kafası', s: 6, a: 8, r: 28, dmg: 77, gd: 14, hs: 25, bs: 14, kb: 5, up: 10, inv: [0, 5], hop: 6, box: [-15, 62, 50, 165], pose: 'head', fx: 'core' },
      bond: { n: 'Mıknatıs Kanca', s: 14, a: 12, r: 28, uza: 1, grab: { dur: 56, an: [16, 56], pull: 15, carp: 1, poz: 'bas', yol: [[0, 52, 0, 0, 0, 0], [0.34, 50, 0, 0, 0, 0], [0.6, 2, 98, 92, 0, 0], [0.8, -4, 101, 92, 0, 0], [1, 66, 8, -80, 0, 0]] }, dmg: 130, kb: 4, up: 6, box: [0, 250, 0, 105], pose: 'magnet', fx: 'magnet' },
      move: { n: 'Cevher Yumruğu', s: 20, a: 5, r: 20, dmg: 101, gd: 36, hs: 28, bs: 18, kb: 12, up: 7, arm: [3, 22], slide: 4, box: [0, 112, 20, 110], pose: 'anvil', fx: 'anvil' },
      super:{ n: 'Göktaşı', s: 42, a: 6, r: 30, inv: [0, 48], meteor: 1, dmg: 329, gd: 45, hs: 40, bs: 24, kb: 10, up: 12, box: [-95, 95, 0, 130], around: 1, pose: 'meteor', fx: 'meteor' },
    },
    He: {
      sig:  { n: 'Reçine Damlası', s: 12, a: 1, r: 27, proj: 'balloon', pose: 'ufle' },
      bond: { n: 'Göğe Çıkış', s: 8, a: 12, r: 25, slide: 12.81, grab: { dur: 72, an: [72], carp: 1, poz: 'ucur', yol: [[0, 48, 0, 0, 0, 0], [0.12, 38, 6, 0, 0, 0], [0.52, 30, 176, 0, 26, 170], [0.68, 24, 176, 170, 34, 168], [1, 20, 6, 180, 60, 0]] }, dmg: 99, kb: 5, up: 7, box: [0, 68, 0, 100], pose: 'grab' },
      anti: { n: 'Reçine Sarmalı', s: 6, a: 20, r: 18, every: 9, dmg: 44, gd: 7, hs: 20, bs: 13, kb: 2, up: 8, inv: [0, 5], hop: 9.5, hopx: 0.8, box: [-50, 58, 0, 135], around: 1, pose: 'sarmal', fx: 'sarmal' },
      move: { n: 'Tütsü Dumanı', s: 16, a: 1, r: 22, proj: 'tutsu', pose: 'tutsu' },
      super:{ n: 'Akan Reçine', s: 10, a: 1, r: 8, inv: [0, 18], buff: ['fluid', 330], pose: 'charge', fx: 'fluid' },
    },
    Ne: {
      sig:  { n: 'Cam Bıçak', s: 13, a: 4, r: 16, dmg: 55, gd: 10, hs: 18, bs: 13, kb: 6, beam: 1, box: [20, 620, 68, 84], pose: 'beam', fx: 'laser' },
      anti: { n: 'Lav Sütunu', s: 6, a: 8, r: 27, dmg: 80, gd: 12, hs: 24, bs: 14, kb: 5, up: 10, inv: [0, 5], beam: 1, box: [0, 58, 40, 260], pose: 'isaret', fx: 'pillar' },
      bond: { n: 'Ayna Kapısı', s: 8, a: 12, r: 25, slide: 11.22, grab: { dur: 54, an: [54], isin: 0.36, carp: 1, poz: 'ayna', yol: [[0, 52, 0, 0, 0, 0], [0.34, 46, 0, 0, 0, 0], [0.36, 190, 236, 150, 0, 0], [0.62, 190, 226, 176, 0, 0], [1, 190, 6, 180, 0, 0]] }, dmg: 133, kb: 4, up: 6, box: [0, 68, 0, 100], pose: 'grab' },
      move: { n: 'Kara Ayna', s: 20, a: 2, r: 12, hipno: [300, 170], pose: 'ayna', fx: 'ayna' },
      super:{ n: 'Yanardağ', s: 20, a: 12, r: 34, inv: [0, 20], dmg: 192, stored: 1.1, gd: 45, hs: 40, bs: 24, kb: 13, up: 9, beam: 1, box: [10, 720, 10, 125], pose: 'beam', fx: 'bigbeam' },
    },
  };
  // Herkeste ortak özel hareketler. tut karşılama, kap başının üstüne çıkanı yakalama, makas tepeden bacakla fırlatma, cevir karşılanan vuruşun sahibini savurma
  const tutus = (o) => Object.assign({ s: 4, a: 10, r: 14, box: [0, 74, -20, 110], pose: 'grab', tier: 4, special: 1, el: 0 }, o);
  const ortak = {
    tut: { n: 'Karşılama', slot: 'tut', tier: 4, special: 1, el: 0, s: 2, a: 14, r: 18, karsi: 1, pose: 'karsila' },
    hava: tutus({ n: 'Havada Kapma', slot: 'hava', dmg: 92, kb: 7, up: 7, grab: { hava: 1, dur: 30, an: [30], carp: 1, poz: 'havakap', yol: [[0, 44, 0, 0, 0, 0], [0.4, 26, 34, 80, 0, 14], [0.7, 6, 58, 190, 0, 20], [1, 62, -240, 300, 0, 16]] } }),
    kap: tutus({ n: 'Ayak Bileğinden Yakalama', slot: 'kap', dmg: 88, kb: 5, up: 6, grab: { dur: 38, an: [38], carp: 1, poz: 'ayak', yol: [[0, 0, 104, 0, 0, 0], [0.3, 6, 112, 40, 0, 0], [0.62, 40, 104, 96, 0, 0], [1, 78, 4, 92, 0, 0]] } }),
    makas: tutus({ n: 'Makas Fırlatma', slot: 'makas', dmg: 84, kb: 7, up: 6, grab: { dur: 36, an: [36], carp: 1, poz: 'makasla', yol: [[0, 0, 0, 0, 0, 104], [0.35, 14, 6, 40, 0, 96], [0.72, 44, 40, 150, 0, 40], [1, 78, 4, 190, 0, 0]] } }),
    cevir: tutus({ n: 'Karşılama', slot: 'cevir', dmg: 66, kb: 9, up: 6, grab: { dur: 28, an: [28], geri: 1, poz: 'aiki', yol: [[0, 56, 0, 0, 0, 0], [0.35, 40, 18, 40, 0, 0], [0.65, -4, 62, 160, 0, 0], [1, -78, 14, 320, 0, 0]] } }),
    ez: { n: 'Tepeden Basma', slot: 'ez', tier: 3, special: 1, el: 0, dmg: 46, gd: 10, hs: 22, bs: 14, kb: 2 },
  };
  // Zıplarken aynı tuşla çıkan çapraz atış. capraz ilk hız [ileri, yukarı]
  const havadan = (id, o) => Object.assign({ n: M[id].sig.n, slot: 'sig', tier: 4, special: 1, el: 0, s: 8, a: 1, r: 14, pose: 'havaat', tepki: 1 }, o);
  const hava = {
    C: havadan('C', { proj: 'ball', capraz: [6, -4] }), H: havadan('H', { proj: 'proton', a: 7, shots: [0, 6], kat: [0, 0], capraz: [9.5, -7] }),
    O: havadan('O', { proj: 'su', capraz: [6.5, -6.5] }), Cl: havadan('Cl', { proj: 'kiymik', capraz: [6, -7] }), Na: havadan('Na', { proj: 'bomba', capraz: [5, -2] }),
    Fe: havadan('Fe', { proj: 'cevher', s: 12, capraz: [11, -5.5] }), He: havadan('He', { proj: 'balloon', capraz: [4, -2.4] }), Ne: havadan('Ne', { proj: 'cam', capraz: [12, -8.5] }),
  };
  // Hikaye tuşunun ikinci işi: yön tuşuyla birlikte ya da havada
  const yon = {
    He: { n: 'Yükseliş', slot: 'move', tier: 4, special: 1, el: 1, s: 3, a: 1, r: 8, float: 1, airOk: 1, pose: 'float', fx: 'puff' },
    Ne: { n: 'Ayna Adımı', slot: 'move', tier: 4, special: 1, el: 1, s: 6, a: 1, r: 10, blink: 165, inv: [2, 11], pose: 'blink', fx: 'blink' },
  };
  for (const id in M) {
    for (const k in M[id]) {
      const m = M[id][k];
      m.tier = k === 'super' ? 5 : 4;
      m.slot = k;
      m.el = k === 'sig' ? 0 : 1;
      m.special = 1;
    }
  }
  for (const k in normals) normals[k].slot = k;
  const kit = {}; for (const id in M) { kit[id] = {}; for (const k in normals) kit[id][k] = Object.assign({}, normals[k], own[id][k]); }

  // Atışlar. g yer çekimi, sek yerden sekme hızı, patla yere değince dönüştüğü atış, don geri çağıran çekim, guc tutunca eklenen hız, balon rakibi içine alıp yükseltme süresi, hayalet başka atışla çarpışmaz
  const projs = {
    ball:     { w: 34, h: 34, y: 62, vx: 6.19, vy: 2, g: 0.42, sek: 7, life: 120, dmg: 67, gd: 10, hs: 21, bs: 14, kb: 7 },
    proton:   { w: 18, h: 18, y: 62, vx: 10.94, life: 80, dmg: 13, gd: 3, hs: 15, bs: 10, kb: 2 },
    air:      { w: 46, h: 104, y: 52, vx: 5.57, bir: 1, life: 90, dmg: 44, gd: 9, hs: 20, bs: 14, kb: 3, up: 10 },
    cloud:    { w: 104, h: 48, y: 24, vx: 2.82, life: 210, dmg: 16, gd: 3, hs: 8, bs: 7, kb: 1, hits: 5, every: 20, drag: 0.981, ground: 1, hayalet: 1 },
    bomba:    { w: 24, h: 24, y: 82, vx: 2.82, guc: 5.4, vy: 7.5, g: 0.38, life: 140, dmg: 59, gd: 12, hs: 22, bs: 15, kb: 7, up: 6, el: 1, gain: 14, patla: 'patlama' },
    patlama:  { w: 132, h: 120, y: 56, vx: 0, life: 9, dmg: 66, gd: 12, hs: 22, bs: 15, kb: 7, up: 6, el: 1, gain: 14, hayalet: 1 },
    balloon:  { w: 36, h: 42, y: 66, vx: 3.67, life: 130, dmg: 46, gd: 8, hs: 20, bs: 13, kb: 5, debuff: ['squeak', 200], wave: 1, bir: 1, up: 3.4, balon: 46 },
    cevher:   { w: 36, h: 36, y: 66, vx: 13.31, don: 0.27, bir: 1, life: 130, dmg: 50, gd: 9, hs: 20, bs: 14, kb: 5, hits: 2, every: 16 },
    su:       { w: 30, h: 30, y: 50, vx: 6.5, g: 0.1, bir: 1, life: 90, dmg: 52, gd: 9, hs: 20, bs: 14, kb: 4, up: 8, patla: 'air' },
    kiymik:   { w: 30, h: 30, y: 50, vx: 6, g: 0.05, life: 90, dmg: 44, gd: 8, hs: 18, bs: 12, kb: 4, patla: 'cloud' },
    tutsu:    { w: 24, h: 24, y: 84, vx: 5, vy: 6.5, g: 0.36, bir: 1, life: 120, dmg: 20, gd: 4, hs: 12, bs: 10, kb: 2, patla: 'duman' },
    duman:    { w: 170, h: 120, y: 60, vx: 0, life: 230, dmg: 0, gd: 0, hs: 0, bs: 0, kb: 0, hayalet: 1 },
    cam:      { w: 40, h: 20, y: 56, vx: 13, life: 70, dmg: 50, gd: 8, hs: 17, bs: 12, kb: 5 },
  };

  // Gövde ayarları: can herkeste eşit (1000)
  const stats = {
    C:  { speed: 4.45, back: 3.06, jump: 14.6, grav: 0.78, jx: 4.4, weight: 1.0,  dmg: 1.002,  reach: 1.0,  guard: 1.0 },
    H:  { speed: 5.34, back: 4.45, jump: 14.0, grav: 0.84, jx: 4.0, weight: 1.25, dmg: 1.035, reach: 0.9,   guard: 1.0 },
    O:  { speed: 3.52, back: 2.99, jump: 14.6, grav: 0.78, jx: 4.9, weight: 1.0,  dmg: 1.205, reach: 1.0,  guard: 1.0 },
    Cl: { speed: 3.54, back: 2.95, jump: 14.4, grav: 0.78, jx: 4.0, weight: 1.0,  dmg: 1.06, reach: 0.95, guard: 1.0 },
    Na: { speed: 4.43, back: 3.4, jump: 14.4, grav: 0.8,  jx: 4.7, weight: 1.05, dmg: 0.984, reach: 1.0,  guard: 1.35 },
    Fe: { speed: 3.79, back: 2.36, jump: 13.2, grav: 0.86, jx: 3.6, weight: 0.6, dmg: 1.155, reach: 1.08, guard: 0.9 },
    He: { speed: 3.64, back: 2.95, jump: 12.4, grav: 0.48, jx: 4.4, weight: 1.3,  dmg: 1.085, reach: 0.95, guard: 1.0 },
    Ne: { speed: 3.31, back: 2.55, jump: 14.2, grav: 0.8,  jx: 4.0, weight: 0.95, dmg: 1.045, reach: 1.02, guard: 0.9 },
  };

  EP.normals = normals;
  EP.kit = kit; // dövüşçünün kendi normal vuruşları
  EP.moves = M;
  EP.ortak = ortak;
  EP.hava = hava;
  EP.yon = yon;
  EP.projs = projs;
  EP.stats = stats;
})(globalThis);
