// Dört mekan: Kapadokya, Pamukkale, İstanbul Boğazı, Efes. Her manzara gerçekte durulabilen bir noktadan, haritadaki yönüyle görünür (docs/mekanlar.md), araçlar arena.js içinden gelir.
// Dövüşçü hem açık hem koyu renkli olabildiği için arkaları orta tonda tutulur, haze bunu ayarlar: [renk, güç].
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const { rnd, std, glow, Kit, floor, vista, movers, birds, props, mist, crowd, points } = EP.build, PI = Math.PI;
  // Seyirci sırası: ortada boşluk bırakır, [ilk x, aralık, kişi, z] sıraları iki yana dizilir
  const rows = (L) => { const P = []; L.forEach(([x0, st, n, z], r) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const k = r * 97 + i * 2 + (s > 0 ? 1 : 0); P.push([s * (x0 + i * st + (rnd(k) - 0.5) * st * 0.35), 0, z - rnd(k + 40) * 0.28]); } }); return P.sort((a, b) => a[2] - b[2]); };

  EP.stages = [
    { name: 'Kapadokya', song: 2, key: '#ffe0bd', keyI: 2.9, rimA: '#ffc890', rimB: '#a9b8ff', hemi: ['#d8cfe0', '#9a7a5c', 0.9], fog: ['#c9a99c', 0.006], haze: ['#5a4a62', 0.2], grade: { tint: [1.02, 1, 0.99], lift: [0.004, 0.002, 0.005], sat: 1.12 },
      build(G) {
        const far = vista(0, { ang: 1.0, hz: 0.46, k: [0.94, 0.9, 0.9], c: '#d9b0a0', sk: 0.07 }); far.userData.air = [0.86, 0.66, 0.62];
        // balonlar: önce uzaktakiler, h resim boyuna göre
        const B = [[3, 0.05, 0.60, 0.0011, 0.5], [6, 0.055, 0.68, 0.0013, 0.46], [1, 0.05, 0.75, 0.0012, 0.48], [0, 0.06, 0.63, 0.0015, 0.42], [5, 0.065, 0.80, 0.0014, 0.4], [7, 0.055, 0.56, 0.0010, 0.5], [2, 0.09, 0.70, 0.0019, 0.3], [4, 0.1, 0.61, 0.0022, 0.26], [1, 0.095, 0.82, 0.002, 0.28], [5, 0.12, 0.57, 0.0024, 0.2], [0, 0.17, 0.72, 0.0032, 0.1], [3, 0.2, 0.6, 0.0036, 0.06], [6, 0.24, 0.66, 0.0045, 0.02], [2, 0.3, 0.6, 0.006, 0]];
        movers(0, far, B.map(([n, h, y, sp, air], j) => ({ n, h, ph: (j * 0.618) % 1, x0: -0.12, x1: 1.12, y: y - h * 0.4, sp: sp * 1.9, air, bob: 0.012 + h * 0.08, rise: (j % 3 - 1) * 0.07, near: h * 0.8, fire: 1, bank: 0.012 })), [0.95, 0.9, 0.88]);
        G.add(birds({ n: 9, col: '#6b5a58', tip: '#3a3034', s: 0.2, w: 16, y: [3.2, 5.2], z: [-20, -10], r: 5 }));
        G.add(far, floor(0, { size: 4.6, amt: 0, z: [-7, 7], k: 0.8, c: '#a08a6c', surf: 'fRo=.82-.2*ly; fH=ly*.03;' }));
        const W = 3.72, wall = []; for (let i = -6; i <= 6; i++) wall.push([0, i * W * 0.985, -0.02, -6.75 - Math.abs(i % 2) * 0.03, 0.78, i % 2]);
        G.add(props(0, [...wall, [3, 9.9, 0, -4.4, 2.9], [3, -9.8, 0, -4.4, 2.8, 1], [1, 7.4, 0, -4.4, 1.15], [1, -7.4, 0, -4.4, 1.05, 1]], [0.8, 0.75, 0.7]));
        const c = crowd(0, rows([[1.6, 0.8, 12, -5.2], [2.0, 0.86, 12, -6.0]]), [0.78, 0.74, 0.72]); G.add(c);
        G.add(points(160, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffdca8', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
        return { crowd: c };
      },
      env: [['#8d8088'], ['#fff0dc', 6, -3, 7, 5, 6, 4], ['#ffb27a', 6, 7, 2, -4, 5, 5], ['#aebcff', 4, -7, 3, -3, 4, 6], ['#8a6a50', 1, 0, -5, 0, 14, 14]] },

    { name: 'Pamukkale', song: 0, key: '#fff0dc', keyI: 2.7, rimA: '#ffd9a6', rimB: '#8fdcff', hemi: ['#bcd6ee', '#8a969c', 0.85], fog: ['#a9b2c4', 0.006], haze: ['#35566f', 0.34], grade: { tint: [1, 1, 1.01], lift: [0.002, 0.004, 0.006], sat: 1.14 },
      build(G) {
        const far = vista(1, { ang: 0.98, hz: 0.34, k: [0.74, 0.75, 0.78], c: '#7d9cc4', top: 0.44, wv: 0.035, gl: 0.5, sk: 0.06 }); far.userData.air = [0.55, 0.66, 0.82];
        movers(1, far, [{ n: 3, h: 0.06, y: 0.64, sp: -0.004, air: 0.35 }, { n: 1, h: 0.075, y: 0.58, sp: 0.005, air: 0.3 }, { n: 4, h: 0.1, y: 0.62, sp: 0.0075, air: 0.16 }, { n: 0, h: 0.14, y: 0.55, sp: -0.011, air: 0.05 }, { n: 2, h: 0.19, y: 0.5, sp: 0.015, air: 0 }].map((q) => Object.assign({ x0: 0.42, x1: 1.12, bob: 0.02, sway: 0.012, near: q.h, turn: 1, face: 1, bank: 0.09, rise: -0.04 }, q)), [0.86, 0.87, 0.92]);
        G.add(far, floor(1, { size: 5.2, amt: 0.55, z: [-13, 7], fade: [-7.2, -10.5], k: 0.66, c: '#b5b4a4', surf: 'float wt=smoothstep(.02,.13,t.b-t.r+.02*n); fRo=mix(.62,.06,wt); fRe=mix(.25,.95,wt); fH=mix(ly*.05,.0016*sin(p.x*9.+uT*1.7+4.*vn(p*2.+uT*.3)),wt); t=mix(t,t*vec3(.62,.86,.95),wt); fEm=vec3(.1,.3,.35)*wt*pow(vn(vec3(p.xz*5.,uT*.8)),5.)*.4;' }));
        G.add(birds({ n: 5, col: '#e6e8ec', tip: '#8a929c', s: 0.2, w: 14, y: [3, 5], z: [-18, -10], r: 5 }));
        const c = crowd(1, rows([[3.1, 0.98, 9, -5.2], [3.6, 1.15, 8, -6.3]]), [0.7, 0.71, 0.74]); G.add(c);
        G.add(mist('#dff2fa', 0.13, 60, 1.6, 0, 0.7, -7.2, 1.6), points(140, { w: 26, h: 6, z0: -9, z1: 2, c: '#dff6ff', k: 0.4, s: 0.018, vy: 0.22 }));
        return { crowd: c };
      },
      env: [['#7f93ac'], ['#fff6ea', 6, -3, 7, 5, 6, 4], ['#9fdcff', 5, 7, 2, -4, 5, 5], ['#ffd0a0', 6, -7, 2.5, -3, 4, 6], ['#7fa0a8', 1.4, 0, -5, 0, 14, 14]] },

    { name: 'İstanbul Boğazı', song: 1, key: '#ffe6d2', keyI: 2.8, rimA: '#ff9a6a', rimB: '#7fa8ff', hemi: ['#9c9cc4', '#4a4558', 0.9], fog: ['#6d5a80', 0.005], haze: ['#2f3158', 0.16], grade: { tint: [1.01, 0.99, 1.02], lift: [0.004, 0.003, 0.008], sat: 1.14 },
      build(G) {
        const k = new Kit(), iron = std({ color: 0x15191f, roughness: 0.42, metalness: 0.75 }), bulb = glow('#ffd9a0', 2.4), curb = std({ color: 0x5d6068, roughness: 0.8, metalness: 0 });
        const far = vista(2, { ang: 0.92, hz: 0.262, dx: 0.01, k: [0.86, 0.84, 0.9], c: '#a98aa8', top: 0.262, wv: 0.05, gl: 0.55, sk: 0.05 }); far.userData.air = [0.52, 0.46, 0.6];
        // vapur caminin arkasından çıkar, küçük tekneler önündeki koydan geçer
        movers(2, far, [{ n: 0, h: 0.05, y: 0.247, x0: 0.56, x1: 1.15, sp: 0.006, air: 0.3, clip: 0.568 }, { n: 0, h: 0.115, y: 0.2, x0: 0.7, x1: 1.35, sp: -0.012, air: 0.12, clip: 0.68 }, { n: 2, h: 0.1, y: 0.125, x0: -0.2, x1: 1.2, sp: 0.016, air: 0.04 }, { n: 1, h: 0.085, y: 0.09, x0: -0.2, x1: 1.2, sp: -0.011, air: 0 }].map((q) => Object.assign({ wet: 1, face: -1, bob: 0.0012, near: q.h * 0.6 }, q)), [0.86, 0.82, 0.88]);
        G.add(far, birds({ n: 13, col: '#d9d6e2', tip: '#3c3a46', s: 0.27, w: 15, y: [2.1, 4.4], z: [-15, -5.5], r: 4.4, flap: 8 }));
        G.add(floor(2, { size: 5, amt: 0.85, z: [-3.9, 7], k: 0.72, c: '#64666a', surf: 'float wt=smoothstep(.42,.62,vn(vec3(p.xz*.8,7.))*.7+vn(vec3(p.xz*2.3,2.))*.3); fRo=mix(.5,.1,wt); fRe=mix(.3,.9,wt); fH=ly*.02*(1.-wt*.8); t*=1.-.3*wt;' }));
        // rıhtım kenarı, korkuluk ve fenerler
        k.box(curb, 60, 0.16, 0.42, 0, 0.08, -3.9); for (let i = 0; i < 27; i++) { const x = -19.5 + i * 1.5; k.cyl(iron, 0.026, 0.034, 0.94, x, 0.62, -3.9, 0, 0, 0, 10); k.add(iron, new T.SphereGeometry(0.046, 10, 8), x, 1.1, -3.9); } for (const y of [0.45, 0.75, 1.04]) k.cyl(iron, 0.015, 0.015, 40, 0, y, -3.9, 0, 0, PI / 2, 8);
        for (const x of [-10.6, -5.3, 5.3, 10.6]) { k.cyl(iron, 0.04, 0.075, 3.3, x, 1.7, -3.7, 0, 0, 0, 12); k.cyl(iron, 0.11, 0.17, 0.36, x, 0.18, -3.7, 0, 0, 0, 12); k.cyl(iron, 0.07, 0.07, 0.05, x, 1.15, -3.7, 0, 0, 0, 12); k.cyl(bulb, 0.13, 0.085, 0.3, x, 3.52, -3.7, 0, 0, 0, 6); k.cyl(iron, 0.02, 0.17, 0.14, x, 3.74, -3.7, 0, 0, 0, 6); k.cyl(iron, 0.095, 0.06, 0.06, x, 3.35, -3.7, 0, 0, 0, 6); }
        k.build(G, true); const c = crowd(2, rows([[2.7, 0.72, 13, -3.15]]), [0.8, 0.76, 0.82]); G.add(c);
        G.add(points(120, { w: 26, h: 6, z0: -9, z1: 2, c: '#ffcfa0', k: 0.4, s: 0.016, vy: 0.1, vx: 0.15 }));
        return { crowd: c };
      },
      env: [['#5a587c'], ['#fff0e2', 6, -3, 7, 5, 6, 4], ['#ff9a6a', 7, -7, 2, -4, 5, 5], ['#7fa8ff', 6, 7, 3, -3, 4, 6], ['#3a3848', 1, 0, -5, 0, 14, 14]] },

    { name: 'Efes', song: 2, key: '#ffe9c8', keyI: 2.8, rimA: '#ffcf8a', rimB: '#9fc4ff', hemi: ['#c2cce0', '#9a7e60', 0.9], fog: ['#b59a86', 0.005], haze: ['#4b5068', 0.22], grade: { tint: [1.02, 1, 0.98], lift: [0.004, 0.003, 0.003], sat: 1.1 },
      build(G) {
        const far = vista(3, { ang: 0.94, hz: 0.2, dx: -0.005, k: [0.74, 0.72, 0.72], c: '#a9b4c4', sk: 0.08 });
        G.add(far, birds({ n: 12, col: '#8d8a8e', tip: '#3f3c40', s: 0.19, w: 15, y: [2.8, 5.2], z: [-19, -9], r: 4.2, flap: 11, sp: 4 }));
        G.add(floor(3, { size: 5.4, amt: 0, z: [-24, 7], fade: [-12.5, -21], k: 0.68, c: '#9a9284', surf: 'fRo=.72-.3*ly; fRe=.35*smoothstep(.2,.6,ly); fH=ly*.035;' }));
        G.add(props(3, [[3, -7.4, 0, -7.6, 1.0], [3, 8.2, 0, -7.6, 1.0, 1], [2, -9.8, 0, -4.4, 0.95], [2, 10.2, 0, -4.4, 0.95, 1]], [0.76, 0.72, 0.66]));
        const c = crowd(3, rows([[3.3, 0.8, 11, -5.5], [3.0, 0.9, 10, -6.5]]), [0.78, 0.75, 0.7]); G.add(c);
        G.add(points(140, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffe0b0', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
        return { crowd: c };
      },
      env: [['#8d8680'], ['#fff2dc', 6, -3, 7, 5, 6, 4], ['#ffc07a', 6, -7, 2, -4, 5, 5], ['#a9c6ff', 4, 7, 3, -3, 4, 6], ['#8a7258', 1, 0, -5, 0, 14, 14]] },
  ];
})(globalThis);
