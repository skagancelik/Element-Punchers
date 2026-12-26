// Dört mekan: Kapadokya, Pamukkale, İstanbul Boğazı, Efes. Her manzara gerçekte durulabilen bir noktadan, haritadaki yönüyle görünür (docs/mekanlar.md), araçlar arena.js içinden gelir.
// Dövüşçü hem açık hem koyu renkli olabildiği için arkaları orta tonda tutulur, haze bunu ayarlar: [renk, güç].
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const { rnd, std, glow, Kit, floor, vista, movers, birds, leaves, feet, mist, points, lazyTex } = EP.build, { isik, kaya, su, agac, balon, foto, yuzen, isiklar, yapi } = EP.sahne, PI = Math.PI;

  // Ağlı parçalar mekan dosyası gelince eklenir. Listede öndeki önce çizilir, arkasında kalan boyanmaz
  const ag = (i, G, fn) => EP.mekanYukle(i).then(() => { if (!G.userData.dead) G.userData.ekle(fn(EP.mekan[i].ag).map((m, j) => { m.renderOrder = m.renderOrder || 1 + j * 0.1; return m; })); }, () => {});

  EP.stages = [
    { name: 'Kapadokya', song: 2, key: '#ffe0bd', keyI: 2.9, rimA: '#ffc890', rimB: '#a9b8ff', hemi: ['#d8cfe0', '#9a7a5c', 0.9], fog: ['#c9a99c', 0.006], haze: ['#5a4a62', 0.2], grade: { tint: [1.02, 1, 0.99], lift: [0.004, 0.002, 0.005], sat: 0.98 },
      kam: 0.6,
      build(G) {
        const I = isik({ gunY: [0.8, 0.46, 0.2], gunR: '#ffd8b0', gunK: 1.35, gokR: '#c3b4d8', gokK: 0.5, yerR: '#d8a07c', yerK: 0.25, sis: '#d6a9a4', sisK: 0.0036 }), rep = { s: T.RepeatWrapping, t: T.RepeatWrapping, an: 8 };
        const far = vista(0, { R: 170, ang: 1.15, hz: 0.45, k: [0.94, 0.9, 0.9], c: '#d9b0a0', sk: 0.07, sh: 0.12 }); far.userData.air = [0.86, 0.66, 0.62];
        // boya: tüfün yatay katmanları, uzakta kızıl, düzlükte kuru ot. X.z şapkada bazalt, 0.5 üstü oyma kapı ve pencere
        const kat = 'float kt=vn(vec3(W.x*.05,W.y*1.1+W.z*.03,1.)),kc=vn(vec3(W.x*.02,W.y*.34,5.)); c=mix(vec3(.86,.80,.73),c*1.12,.5); c=mix(c,mix(c*vec3(1.08,1.02,.92),c*vec3(1.05,.72,.60),smoothstep(.35,.65,kc)),.25+.6*X.w); c*=.86+.28*kt;';
        ag(0, G, (A) => {
          const map = lazyTex(0, 'kaya', '#cdb69e', rep), nor = lazyTex(0, 'kayaN', '#8080ff', Object.assign({ veri: 1 }, rep)), M = (boya, x) => kaya(Object.assign({ isik: I, map, nor, olcek: 0.3, orta: 0.66, puruz: 1, iri: 1.3, boya }, x));
          return [new T.Mesh(A.duvar, M('c=mix(vec3(.66,.60,.52),c,.6)*(.7+.45*X.z);', { olcek: 1.1, puruz: 1.1 })), new T.Mesh(A.baca, M(kat + 'if(X.z>.75) c=vec3(.05,.035,.03); else c=mix(c,vec3(.36,.32,.30)*(.7+.6*kt),smoothstep(.12,.3,X.z));')), new T.Mesh(A.kaya, M(kat + 'c=mix(c,vec3(.36,.33,.20)*(.7+.6*vn(vec3(W.xz*1.7,3.))),X.z*.72);')), agac(0, lazyTex(0, 'esya', '#000000', { clear: 1, an: 4 }), { list: EP.mekan[0].agac, isik: I, renk: [0.82, 0.74, 0.7] })];
        });
        // sıcak hava balonları: gerçek derinlikte, vadinin üstünde ağır ağır sağa sürüklenir
        const R = ['#b3272d', '#e2a02c', '#24539b', '#efe3cc', '#d8612a', '#2d7f73', '#7b2f63', '#f0c24b'], B = [[-17, 9.5, -62, 3.4, 0, 3, 0], [6, 4.6, -78, 3.6, 2, 3, 1], [27, 13, -88, 4, 4, 7, 0], [-32, 4, -96, 4, 5, 3, 2], [38, 6.5, -120, 4.4, 6, 7, 0], [15, 10.5, -132, 4.6, 0, 7, 1], [-48, 15, -128, 4.6, 2, 7, 0], [58, 17, -140, 5, 4, 3, 2], [48, 11, -148, 5, 1, 2, 1]];
        G.add(balon({ isik: I, list: B.map(([x, y, z, r, a, b, tur], j) => ({ x, y, z, r, a: R[a], b: R[b], tur, vx: 0.22 + 0.03 * (j % 4), w: 60 - z * 1.25 })) }));
        G.add(mist('#f0cfc4', 0.3, 110, 7, 0, -9, -58, 1.2), leaves({ n: 16, c: ['#a8783a', '#7a4a26'], w: 15, z: [-3.6, 1], s: 0.135, vx: 0.55, vy: 0.3 })); // vadide sabah sisi, terasta kuru yapraklar
        G.add(birds({ n: 7, col: '#6b5a58', tip: '#3a3034', s: 0.2, w: 16, y: [3.2, 5.2], z: [-24, -12], r: 5 }));
        G.add(far, floor(0, { size: 3.4, amt: 0, z: [-4.42, 7], k: 0.8, c: '#a08a6c', surf: 'float le=vn(vec3(p.xz*1.1,5.)),l2=vn(vec3(p.xz*5.,8.)); t=mix(vec3(ly),t,.55); t=mix(t,t*t*1.5,.75)*(.74+.42*le+.18*l2)*vec3(1.,.95,.88); fRo=.88-.2*ly; fH=ly*.05;' }));
        G.add(points(120, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffdca8', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
      },
      env: [['#8d8088'], ['#fff0dc', 6, -3, 7, 5, 6, 4], ['#ffb27a', 6, 7, 2, -4, 5, 5], ['#aebcff', 4, -7, 3, -3, 4, 6], ['#8a6a50', 1, 0, -5, 0, 14, 14]] },

    { name: 'Pamukkale', song: 0, key: '#fff0dc', keyI: 2.7, rimA: '#ffd9a6', rimB: '#8fdcff', hemi: ['#bcd6ee', '#8a969c', 0.85], fog: ['#a9b2c4', 0.006], haze: ['#5d7890', 0.14], grade: { tint: [1, 1, 1.01], lift: [0.002, 0.004, 0.006], sat: 1.14 },
      kam: 0.55,
      build(G) {
        const I = isik({ gunY: [-0.5, 0.62, 0.55], gunR: '#ffe9c8', gunK: 1.08, gokR: '#a9c4e4', gokK: 0.36, yerR: '#ffe6c4', yerK: 0.2, sis: '#8fa9c8', sisK: 0.0042 }), rep = { s: T.RepeatWrapping, t: T.RepeatWrapping, an: 8 };
        const far = vista(1, { R: 160, ang: 1.15, hz: 0.368, k: [0.8, 0.82, 0.86], c: '#7d9cc4', sk: 0.05, sh: 0.2 }); far.userData.air = [0.5, 0.62, 0.82];
        movers(1, far, [{ n: 3, h: 0.05, y: 0.64, sp: -0.004, air: 0.35 }, { n: 1, h: 0.065, y: 0.58, sp: 0.005, air: 0.3 }, { n: 4, h: 0.085, y: 0.66, sp: 0.0075, air: 0.16 }, { n: 0, h: 0.12, y: 0.6, sp: -0.011, air: 0.05 }].map((q) => Object.assign({ x0: 0.3, x1: 1.12, bob: 0.02, sway: 0.012, near: q.h, turn: 1, face: 1, bank: 0.09, rise: -0.04 }, q)), [0.86, 0.87, 0.92]);
        ag(1, G, (A) => {
          const R = new T.Mesh(A.kaya, kaya({ isik: I, map: lazyTex(1, 'kaya', '#d0c8b8', rep), nor: lazyTex(1, 'kayaN', '#8080ff', Object.assign({ veri: 1 }, rep)), olcek: 0.42, orta: 0.62, puruz: 0.75, boya: `c=mix(vec3(.72,.69,.63),c,.62); float lk=X.w*(.75+.5*vn(vec3(W.x*1.3-W.z*.9,W.y*.35,2.))); c=mix(c*vec3(1.02,1.,.96),c*vec3(.95,.76,.52),clamp(lk,0.,1.)*.85); c=mix(c,c*vec3(.86,.93,.93),X.z*.6); yas=X.z;` }));
          const S = new T.Mesh(A.su, su({ isik: I, far, sig: '#c4efe2', der: '#55bdb8', dalga: 2.6, boy: 0.013, gok: ['.60,.74,.76', 0.6] })); S.renderOrder = 7; return [R, S, agac(1, lazyTex(1, 'esya', '#000000', { clear: 1, an: 4 }), { list: EP.mekan[1].agac, isik: I, renk: [0.72, 0.74, 0.72] })];
        });
        // ahşap dövüş platformu: ziyaretçi yolunun ucunda, havuzların üstünde kazıklara oturur
        const k = new Kit(), tahta = std({ color: 0x6f5b49, roughness: 0.85, metalness: 0 }), koyu = std({ color: 0x4b3d32, roughness: 0.9, metalness: 0 }), ip = std({ color: 0xa08a66, roughness: 0.95, metalness: 0 });
        G.add(far, floor(1, { size: 1.8, dik: 1, amt: 0, z: [-3.3, 7], k: 0.78, c: '#7d6a58', surf: 'fRo=.88-.3*ly; fH=ly*.03;' }));
        k.box(tahta, 60, 0.05, 0.24, 0, 0.012, -3.24); k.box(koyu, 60, 0.3, 0.1, 0, -0.18, -3.3); for (let i = -10; i <= 10; i++) { const x = i * 2.9 + 1.45; k.cyl(tahta, 0.06, 0.068, 1.02, x, 0.5, -3.2, 0, 0, 0, 10); k.cyl(koyu, 0.066, 0.06, 0.04, x, 1.02, -3.2, 0, 0, 0, 10); k.cyl(koyu, 0.1, 0.1, 2.4, x, -1.3, -3.3, 0, 0, 0, 10); for (const y of [0.5, 0.88]) k.pipe(ip, [0, 1, 2, 3, 4].map((q) => [x + q * 0.725, y - 0.11 * Math.sin((q * PI) / 4), -3.2]), 0.016, 10); }
        k.build(G, true);
        G.add(birds({ n: 5, col: '#e6e8ec', tip: '#8a929c', s: 0.2, w: 14, y: [3, 5], z: [-18, -10], r: 5 }), points(100, { w: 26, h: 6, z0: -9, z1: 2, c: '#dff6ff', k: 0.4, s: 0.016, vy: 0.22 }));
      },
      env: [['#7f93ac'], ['#fff6ea', 6, -3, 7, 5, 6, 4], ['#9fdcff', 5, 7, 2, -4, 5, 5], ['#ffd0a0', 6, -7, 2.5, -3, 4, 6], ['#7fa0a8', 1.4, 0, -5, 0, 14, 14]] },

    { name: 'İstanbul Boğazı', song: 1, key: '#ffe6d2', keyI: 2.8, rimA: '#ff9a6a', rimB: '#7fa8ff', hemi: ['#a6a6bc', '#55505c', 0.9], fog: ['#6d5a80', 0.005], haze: ['#2f3158', 0.16], grade: { tint: [1.01, 0.99, 1.02], lift: [0.004, 0.003, 0.008], sat: 1.02 },
      kam: 0.1,
      build(G) {
        const k = new Kit(), iron = std({ color: 0x15191f, roughness: 0.42, metalness: 0.75 }), bulb = glow('#ffd9a0', 2.4), curb = std({ color: 0x5d6068, roughness: 0.8, metalness: 0 });
        const I = isik({ gunY: [-0.5, 0.35, 0.8], gunR: '#ffb58e', gunK: 0.35, gokR: '#a79ac8', gokK: 0.85, yerR: '#4a4868', yerK: 0.6, sis: '#8c7a94', sisK: 0.0016 });
        const far = vista(2, { R: 330, ang: 1.0, hz: 0.417, k: [0.86, 0.84, 0.9], c: '#a98aa8', sk: 0.05 }); far.userData.air = [0.52, 0.46, 0.6];
        // 15 Temmuz Şehitler Köprüsü: caminin arkasından geçip uzaklaşır. at(f): Avrupa kulesinden (0) Asya kulesine (1) yol çizgisi
        const kop = new Kit(), celik = yapi({ isik: I, c: '#74788a' }), A0 = [-38, -96], A1 = [118, -285], L = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), dx = (A1[0] - A0[0]) / L, dz = (A1[1] - A0[1]) / L, yon = -Math.atan2(dz, dx), at = (f, y, s) => [A0[0] + dx * L * f - dz * (s || 0), y, A0[1] + dz * L * f + dx * (s || 0)], yol = (f) => 9.3 + 1.6 * Math.sin(PI * Math.min(1, Math.max(0, f))) - 2.2 * Math.max(0, f), kab = (f) => 11.6 + 12.4 * (2 * f - 1) * (2 * f - 1);
        for (let i = -8; i < 44; i++) { const f = (i + 0.5) / 36, p = at(f, yol(f)); kop.box(celik, L / 36 + 0.02, 0.55, 3.4, p[0], p[1], p[2], 0, yon, 0); } for (const f of [0, 1]) { for (const s of [-1.9, 1.9]) { const p = at(f, 0, s); kop.box(celik, 1.1, 26, 0.9, p[0], 11.5, p[2], 0, yon, 0); } for (const y of [13.6, 19, 24]) { const p = at(f, y); kop.box(celik, 0.8, 1, 3.6, p[0], p[1], p[2], 0, yon, 0); } }
        const lamba = []; for (const s of [-1.75, 1.75]) { const P = []; for (let i = 0; i <= 30; i++) P.push(at(i / 30, kab(i / 30), s)); kop.pipe(celik, P, 0.13, 60); kop.pipe(celik, [at(0, 24, s), at(-0.12, 17.2, s), at(-0.24, 10.8, s)], 0.13, 8); kop.pipe(celik, [at(1, 24, s), at(1.1, 16, s), at(1.2, 8, s)], 0.13, 8); for (let i = 1; i < 30; i++) { const f = i / 30, a = yol(f), b = kab(f), p = at(f, (a + b) / 2, s); if (b - a > 0.5) kop.cyl(celik, 0.035, 0.035, b - a, p[0], p[1], p[2], 0, 0, 0, 4); if (s > 0) lamba.push(at(f, b + 0.2, s)); } }
        kop.build(G); G.add(isiklar({ yol: [0, 0.25, 0.5, 0.75, 1, 1.15].map((f) => at(f, yol(f) + 0.35)), gid: 26, sp: 0.016, s: 1, dur: lamba, renk: [0.6, 0.5, 0.62] }));
        // rıhtım, evler ve cami; önlerinde yansımalarıyla deniz
        ag(2, G, (A) => {
          const f = lazyTex(2, 'foto', '#000000', { clear: 1, an: 8, s: T.MirroredRepeatWrapping }), a = [-23.8, -41.8], b = [13.4, -76.3], nx = b[1] - a[1], nz = a[0] - b[0]; f.generateMipmaps = true;
          const dz = new T.PlaneGeometry(900, 330, 1, 1), n = dz.attributes.position.count, e = new Float32Array(n * 4).fill(1); dz.rotateX(-PI / 2); dz.translate(0, -1.1, -168.9); dz.setAttribute('ek', new T.BufferAttribute(e, 4));
          const S = new T.Mesh(dz, su({ i: 2, isik: I, far, sig: '#22304e', der: '#1b2744', dalga: 0.62, boy: 0.075, yan: 0.95, on: f, onY: [nx, 0, nz, nx * a[0] + nz * a[1]], onK: 1.15 })); S.renderOrder = 7; S.frustumCulled = false; return [new T.Mesh(A.foto, foto({ i: 2, map: f, isik: I, k: [0.9, 0.86, 0.9], yak: 0.9 })), S];
        });
        G.add(yuzen({ i: 2, map: lazyTex(2, 'ucan', '#000000', { clear: 1, an: 4 }), isik: I, k: [0.86, 0.82, 0.88], list: [{ n: 0, h: 5.5, z: -150, x0: 20, x1: 120, sp: 1.5, ph: 0.2 }, { n: 0, h: 7, z: -120, x0: 16, x1: 100, sp: -1.9, ph: 0.55 }, { n: 2, h: 1.9, z: -34, x0: -32, x1: 36, sp: 0.75, ph: 0.75 }, { n: 1, h: 1.7, z: -24, x0: -26, x1: 28, sp: -0.5, ph: 0.3 }].map((q) => Object.assign({ y: -1.12, yon: -1 }, q)) }));
        G.add(leaves({ n: 16, c: ['#8a5a30', '#5c3a2c'], w: 15, z: [-3.4, 1], s: 0.135, vx: 0.7, vy: 0.34 })); // köprüde araç ışıkları, rıhtımda çınar yaprakları
        G.add(far, birds({ n: 13, col: '#d9d6e2', tip: '#3c3a46', s: 0.27, w: 15, y: [2.1, 4.4], z: [-15, -5.5], r: 4.4, flap: 8 }));
        G.add(floor(2, { size: 5, amt: 0.85, z: [-3.9, 7], k: 0.72, c: '#64666a', surf: 'float wt=smoothstep(.42,.62,vn(vec3(p.xz*.8,7.))*.7+vn(vec3(p.xz*2.3,2.))*.3); fRo=mix(.5,.1,wt); fRe=mix(.3,.9,wt); fH=ly*.02*(1.-wt*.8); t*=(1.-.3*wt)*vec3(1.04,1.,.88);' }));
        // rıhtım kenarı, korkuluk ve fenerler
        k.box(curb, 60, 0.16, 0.42, 0, 0.08, -3.9); for (let i = 0; i < 27; i++) { const x = -19.5 + i * 1.5; k.cyl(iron, 0.026, 0.034, 0.94, x, 0.62, -3.9, 0, 0, 0, 10); k.add(iron, new T.SphereGeometry(0.046, 10, 8), x, 1.1, -3.9); } for (const y of [0.45, 0.75, 1.04]) k.cyl(iron, 0.015, 0.015, 40, 0, y, -3.9, 0, 0, PI / 2, 8);
        for (const x of [-10.6, -5.3, 5.3, 10.6]) { k.cyl(iron, 0.04, 0.075, 3.3, x, 1.7, -3.7, 0, 0, 0, 12); k.cyl(iron, 0.11, 0.17, 0.36, x, 0.18, -3.7, 0, 0, 0, 12); k.cyl(iron, 0.07, 0.07, 0.05, x, 1.15, -3.7, 0, 0, 0, 12); k.cyl(bulb, 0.13, 0.085, 0.3, x, 3.52, -3.7, 0, 0, 0, 6); k.cyl(iron, 0.02, 0.17, 0.14, x, 3.74, -3.7, 0, 0, 0, 6); k.cyl(iron, 0.095, 0.06, 0.06, x, 3.35, -3.7, 0, 0, 0, 6); }
        k.build(G, true);
        G.add(points(120, { w: 26, h: 6, z0: -9, z1: 2, c: '#ffcfa0', k: 0.4, s: 0.016, vy: 0.1, vx: 0.15 }));
      },
      env: [['#5a587c'], ['#fff0e2', 6, -3, 7, 5, 6, 4], ['#ff9a6a', 7, -7, 2, -4, 5, 5], ['#7fa8ff', 6, 7, 3, -3, 4, 6], ['#3a3848', 1, 0, -5, 0, 14, 14]] },

    { name: 'Efes', song: 2, key: '#ffe9c8', keyI: 2.8, rimA: '#ffcf8a', rimB: '#9fc4ff', hemi: ['#c2cce0', '#9a7e60', 0.9], fog: ['#b59a86', 0.005], haze: ['#4b5068', 0.22], grade: { tint: [1.02, 1, 0.98], lift: [0.004, 0.003, 0.003], sat: 1.1 },
      kam: 0,
      build(G) {
        const I = isik({ gunY: [-0.55, 0.62, 0.56], gunR: '#ffe4bd', gunK: 1.15, gokR: '#b4c6e2', gokK: 0.42, yerR: '#e8d2ae', yerK: 0.25, sis: '#b7bfcc', sisK: 0.0016 }), rep = { s: T.RepeatWrapping, t: T.RepeatWrapping, an: 8 };
        const far = vista(3, { R: 200, ang: 1.2, hz: 0.36, k: [0.76, 0.75, 0.76], c: '#a9b4c4', sk: 0.08, sh: 0.24 });
        // kütüphanenin duvarı, önünde sütunlar ve kirişler, avluda mermer parçaları
        ag(3, G, (A) => {
          const t = (n) => lazyTex(3, n, '#000000', { clear: 1, an: 8, s: T.MirroredRepeatWrapping }), R = [new T.Mesh(A.on, foto({ i: 3, map: t('foto2'), isik: I, k: [0.84, 0.81, 0.78] })), new T.Mesh(A.foto, foto({ i: 3, map: t('foto'), sag: 340 / 3840, isik: I, k: [0.8, 0.78, 0.76] }))];
          R.unshift(new T.Mesh(A.tas, kaya({ isik: I, map: lazyTex(3, 'kaya', '#c4baaa', rep), nor: lazyTex(3, 'kayaN', '#8080ff', Object.assign({ veri: 1 }, rep)), olcek: 0.8, orta: 0.7, puruz: 0.8, boya: 'c=mix(vec3(.74,.70,.63),c,.6)*(.82+.24*X.z);' })), agac(3, lazyTex(3, 'esya', '#000000', { clear: 1, an: 4 }), { list: EP.mekan[3].agac, isik: I, renk: [0.74, 0.74, 0.72] }), feet(EP.mekan[3].yer)); return R;
        });
        G.add(leaves({ n: 18, c: ['#8f8a3c', '#a87c3a'], w: 16, z: [-9, 1], s: 0.135, vx: 0.5, vy: 0.3 }));
        G.add(far, birds({ n: 10, col: '#8d8a8e', tip: '#3f3c40', s: 0.19, w: 15, y: [2.8, 5.2], z: [-26, -9], r: 4.2, flap: 11, sp: 4 }));
        G.add(floor(3, { size: 5.4, amt: 0, z: [-34.6, 7], w: 90, k: 0.68, c: '#9a9284', surf: 'fRo=.72-.3*ly; fRe=.35*smoothstep(.2,.6,ly); fH=ly*.035;' }));
        G.add(points(140, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffe0b0', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
      },
      env: [['#8d8680'], ['#fff2dc', 6, -3, 7, 5, 6, 4], ['#ffc07a', 6, -7, 2, -4, 5, 5], ['#a9c6ff', 4, 7, 3, -3, 4, 6], ['#8a7258', 1, 0, -5, 0, 14, 14]] },
  ];
})(globalThis);
