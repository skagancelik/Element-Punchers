// Dört mekan: Kapadokya, Pamukkale, İstanbul Boğazı, Efes. Her manzara gerçekte durulabilen bir noktadan, haritadaki yönüyle görünür (docs/mekanlar.md), araçlar arena.js içinden gelir.
// Dövüşçü hem açık hem koyu renkli olabildiği için arkaları orta tonda tutulur, haze bunu ayarlar: [renk, güç].
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const { rnd, std, glow, Kit, floor, vista, movers, birds, leaves, traffic, props, mist, points, lazyTex } = EP.build, { isik, kaya, su, agac } = EP.sahne, PI = Math.PI;

  // Ağlı parçalar mekan dosyası gelince eklenir
  const ag = (i, G, fn) => EP.mekanYukle(i).then(() => { if (!G.userData.dead) G.userData.ekle(fn(EP.mekan[i].ag)); }, () => {});

  EP.stages = [
    { name: 'Kapadokya', song: 2, key: '#ffe0bd', keyI: 2.9, rimA: '#ffc890', rimB: '#a9b8ff', hemi: ['#d8cfe0', '#9a7a5c', 0.9], fog: ['#c9a99c', 0.006], haze: ['#5a4a62', 0.2], grade: { tint: [1.02, 1, 0.99], lift: [0.004, 0.002, 0.005], sat: 1.12 },
      build(G) {
        const far = vista(0, { ang: 1.0, hz: 0.46, k: [0.94, 0.9, 0.9], c: '#d9b0a0', sk: 0.07, sh: 0.16 }); far.userData.air = [0.86, 0.66, 0.62];
        // balonlar: önce uzaktakiler, h resim boyuna göre. Yakındakiler yüksekten geçer, dövüşçünün başının arkasına şapka gibi oturmaz
        const B = [[3, 0.05, 0.60, 0.0011, 0.5], [6, 0.055, 0.68, 0.0013, 0.46], [1, 0.05, 0.75, 0.0012, 0.48], [0, 0.06, 0.63, 0.0015, 0.42], [5, 0.065, 0.80, 0.0014, 0.4], [7, 0.055, 0.56, 0.0010, 0.5], [2, 0.09, 0.70, 0.0019, 0.3], [4, 0.1, 0.61, 0.0022, 0.26], [1, 0.095, 0.82, 0.002, 0.28], [5, 0.12, 0.57, 0.0024, 0.2], [0, 0.17, 0.94, 0.0032, 0.1], [3, 0.2, 0.96, 0.0036, 0.06], [6, 0.24, 1.0, 0.0045, 0.02], [2, 0.3, 1.04, 0.006, 0]];
        movers(0, far, B.map(([n, h, y, sp, air], j) => ({ n, h, ph: (j * 0.618) % 1, x0: -0.12, x1: 1.12, y: y - h * 0.4, sp: sp * 1.9, air, bob: 0.012 + h * 0.08, rise: (j % 3 - 1) * 0.07, near: h * 0.8, fire: 1, bank: 0.012 })), [0.95, 0.9, 0.88]);
        G.add(mist('#f0d3c8', 0.42, 64, 3.4, 0, -0.9, -30, 1.4), leaves({ n: 20, c: ['#a8783a', '#7a4a26'], w: 15, z: [-6, 1], s: 0.135, vx: 0.55, vy: 0.3 })); // vadide sabah sisi, terasta kuru yapraklar
        G.add(birds({ n: 9, col: '#6b5a58', tip: '#3a3034', s: 0.2, w: 16, y: [3.2, 5.2], z: [-20, -10], r: 5 }));
        G.add(far, floor(0, { size: 4.6, amt: 0, z: [-7, 7], k: 0.8, c: '#a08a6c', surf: 'fRo=.82-.2*ly; fH=ly*.03;' }));
        const W = 3.72, wall = []; for (let i = -6; i <= 6; i++) wall.push([0, i * W * 0.985, -0.02, -6.75 - Math.abs(i % 2) * 0.03, 0.78, i % 2]);
        G.add(props(0, [...wall, [3, 9.9, 0, -4.4, 2.9], [3, -9.8, 0, -4.4, 2.8, 1], [1, 7.4, 0, -4.4, 1.15], [1, -7.4, 0, -4.4, 1.05, 1]], [0.8, 0.75, 0.7]));
        G.add(points(160, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffdca8', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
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
          const S = new T.Mesh(A.su, su({ isik: I, far, sig: '#c4efe2', der: '#55bdb8', dalga: 2.6, boy: 0.013 })); S.renderOrder = 7; return [R, S, agac(1, lazyTex(1, 'esya', '#000000', { clear: 1, an: 4 }), { list: EP.mekan[1].agac, isik: I, renk: [0.72, 0.74, 0.72] })];
        });
        // ahşap dövüş platformu: ziyaretçi yolunun ucunda, havuzların üstünde kazıklara oturur
        const k = new Kit(), tahta = std({ color: 0x6f5b49, roughness: 0.85, metalness: 0 }), koyu = std({ color: 0x4b3d32, roughness: 0.9, metalness: 0 }), ip = std({ color: 0xa08a66, roughness: 0.95, metalness: 0 });
        G.add(far, floor(1, { size: 1.8, dik: 1, amt: 0, z: [-3.3, 7], k: 0.78, c: '#7d6a58', surf: 'fRo=.88-.3*ly; fH=ly*.03;' }));
        k.box(tahta, 60, 0.05, 0.24, 0, 0.012, -3.24); k.box(koyu, 60, 0.3, 0.1, 0, -0.18, -3.3); for (let i = -10; i <= 10; i++) { const x = i * 2.9 + 1.45; k.cyl(tahta, 0.06, 0.068, 1.02, x, 0.5, -3.2, 0, 0, 0, 10); k.cyl(koyu, 0.066, 0.06, 0.04, x, 1.02, -3.2, 0, 0, 0, 10); k.cyl(koyu, 0.1, 0.1, 2.4, x, -1.3, -3.3, 0, 0, 0, 10); for (const y of [0.5, 0.88]) k.pipe(ip, [0, 1, 2, 3, 4].map((q) => [x + q * 0.725, y - 0.11 * Math.sin((q * PI) / 4), -3.2]), 0.016, 10); }
        k.build(G, true);
        G.add(birds({ n: 5, col: '#e6e8ec', tip: '#8a929c', s: 0.2, w: 14, y: [3, 5], z: [-18, -10], r: 5 }), points(100, { w: 26, h: 6, z0: -9, z1: 2, c: '#dff6ff', k: 0.4, s: 0.016, vy: 0.22 }));
      },
      env: [['#7f93ac'], ['#fff6ea', 6, -3, 7, 5, 6, 4], ['#9fdcff', 5, 7, 2, -4, 5, 5], ['#ffd0a0', 6, -7, 2.5, -3, 4, 6], ['#7fa0a8', 1.4, 0, -5, 0, 14, 14]] },

    { name: 'İstanbul Boğazı', song: 1, key: '#ffe6d2', keyI: 2.8, rimA: '#ff9a6a', rimB: '#7fa8ff', hemi: ['#9c9cc4', '#4a4558', 0.9], fog: ['#6d5a80', 0.005], haze: ['#2f3158', 0.16], grade: { tint: [1.01, 0.99, 1.02], lift: [0.004, 0.003, 0.008], sat: 1.14 },
      build(G) {
        const k = new Kit(), iron = std({ color: 0x15191f, roughness: 0.42, metalness: 0.75 }), bulb = glow('#ffd9a0', 2.4), curb = std({ color: 0x5d6068, roughness: 0.8, metalness: 0 });
        const far = vista(2, { ang: 0.92, hz: 0.262, dx: 0.01, k: [0.86, 0.84, 0.9], c: '#a98aa8', top: 0.262, wv: 0.05, gl: 0.55, sk: 0.05 }); far.userData.air = [0.52, 0.46, 0.6];
        // vapur caminin arkasından çıkar, küçük tekneler önündeki koydan geçer
        movers(2, far, [{ n: 0, h: 0.05, y: 0.247, x0: 0.56, x1: 1.15, sp: 0.006, air: 0.3, clip: 0.568 }, { n: 0, h: 0.115, y: 0.2, x0: 0.7, x1: 1.35, sp: -0.012, air: 0.12, clip: 0.68 }, { n: 2, h: 0.1, y: 0.125, x0: -0.2, x1: 1.2, sp: 0.016, air: 0.04 }, { n: 1, h: 0.085, y: 0.09, x0: -0.2, x1: 1.2, sp: -0.011, air: 0 }].map((q) => Object.assign({ wet: 1, face: -1, bob: 0.0012, near: q.h * 0.6 }, q)), [0.86, 0.82, 0.88]);
        traffic(far, [[0.567, 0.4525], [0.68, 0.4275], [0.766, 0.4065], [0.857, 0.379], [0.909, 0.355], [0.969, 0.332]], 22, 0.024);
        G.add(leaves({ n: 16, c: ['#8a5a30', '#5c3a2c'], w: 15, z: [-3.4, 1], s: 0.135, vx: 0.7, vy: 0.34 })); // köprüde araç ışıkları, rıhtımda çınar yaprakları
        G.add(far, birds({ n: 13, col: '#d9d6e2', tip: '#3c3a46', s: 0.27, w: 15, y: [2.1, 4.4], z: [-15, -5.5], r: 4.4, flap: 8 }));
        G.add(floor(2, { size: 5, amt: 0.85, z: [-3.9, 7], k: 0.72, c: '#64666a', surf: 'float wt=smoothstep(.42,.62,vn(vec3(p.xz*.8,7.))*.7+vn(vec3(p.xz*2.3,2.))*.3); fRo=mix(.5,.1,wt); fRe=mix(.3,.9,wt); fH=ly*.02*(1.-wt*.8); t*=1.-.3*wt;' }));
        // rıhtım kenarı, korkuluk ve fenerler
        k.box(curb, 60, 0.16, 0.42, 0, 0.08, -3.9); for (let i = 0; i < 27; i++) { const x = -19.5 + i * 1.5; k.cyl(iron, 0.026, 0.034, 0.94, x, 0.62, -3.9, 0, 0, 0, 10); k.add(iron, new T.SphereGeometry(0.046, 10, 8), x, 1.1, -3.9); } for (const y of [0.45, 0.75, 1.04]) k.cyl(iron, 0.015, 0.015, 40, 0, y, -3.9, 0, 0, PI / 2, 8);
        for (const x of [-10.6, -5.3, 5.3, 10.6]) { k.cyl(iron, 0.04, 0.075, 3.3, x, 1.7, -3.7, 0, 0, 0, 12); k.cyl(iron, 0.11, 0.17, 0.36, x, 0.18, -3.7, 0, 0, 0, 12); k.cyl(iron, 0.07, 0.07, 0.05, x, 1.15, -3.7, 0, 0, 0, 12); k.cyl(bulb, 0.13, 0.085, 0.3, x, 3.52, -3.7, 0, 0, 0, 6); k.cyl(iron, 0.02, 0.17, 0.14, x, 3.74, -3.7, 0, 0, 0, 6); k.cyl(iron, 0.095, 0.06, 0.06, x, 3.35, -3.7, 0, 0, 0, 6); }
        k.build(G, true);
        G.add(points(120, { w: 26, h: 6, z0: -9, z1: 2, c: '#ffcfa0', k: 0.4, s: 0.016, vy: 0.1, vx: 0.15 }));
      },
      env: [['#5a587c'], ['#fff0e2', 6, -3, 7, 5, 6, 4], ['#ff9a6a', 7, -7, 2, -4, 5, 5], ['#7fa8ff', 6, 7, 3, -3, 4, 6], ['#3a3848', 1, 0, -5, 0, 14, 14]] },

    { name: 'Efes', song: 2, key: '#ffe9c8', keyI: 2.8, rimA: '#ffcf8a', rimB: '#9fc4ff', hemi: ['#c2cce0', '#9a7e60', 0.9], fog: ['#b59a86', 0.005], haze: ['#4b5068', 0.22], grade: { tint: [1.02, 1, 0.98], lift: [0.004, 0.003, 0.003], sat: 1.1 },
      build(G) {
        const far = vista(3, { ang: 0.94, hz: 0.2, dx: -0.005, k: [0.74, 0.72, 0.72], c: '#a9b4c4', sk: 0.08, sh: 0.34 });
        G.add(leaves({ n: 22, c: ['#8f8a3c', '#a87c3a'], w: 16, z: [-9, 1], s: 0.135, vx: 0.5, vy: 0.3 }));
        G.add(far, birds({ n: 12, col: '#8d8a8e', tip: '#3f3c40', s: 0.19, w: 15, y: [2.8, 5.2], z: [-19, -9], r: 4.2, flap: 11, sp: 4 }));
        G.add(floor(3, { size: 5.4, amt: 0, z: [-24, 7], fade: [-12.5, -21], k: 0.68, c: '#9a9284', surf: 'fRo=.72-.3*ly; fRe=.35*smoothstep(.2,.6,ly); fH=ly*.035;' }));
        G.add(props(3, [[3, -7.4, 0, -7.6, 1.0], [3, 8.2, 0, -7.6, 1.0, 1], [2, -9.8, 0, -4.4, 0.95], [2, 10.2, 0, -4.4, 0.95, 1]], [0.76, 0.72, 0.66]));
        G.add(points(140, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffe0b0', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
      },
      env: [['#8d8680'], ['#fff2dc', 6, -3, 7, 5, 6, 4], ['#ffc07a', 6, -7, 2, -4, 5, 5], ['#a9c6ff', 4, 7, 3, -3, 4, 6], ['#8a7258', 1, 0, -5, 0, 14, 14]] },
  ];
})(globalThis);
