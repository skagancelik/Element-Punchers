// Dört mekan: Kapadokya, Pamukkale, İstanbul Boğazı, Efes. Manzara, zemin ve seyirciler gerçek yerlerin fotoğraflarına bakılarak üretildi (docs/mekanlar.md), araçlar arena.js içinden gelir.
// Dövüşçü hem açık hem koyu renkli olabildiği için arkaları orta tonda tutulur, haze bunu ayarlar: [renk, güç].
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const { rnd, std, glow, Kit, floor, vista, props, mist, crowd, points } = EP.build, PI = Math.PI;
  // Seyirci sırası: ortada boşluk bırakır, [ilk x, aralık, kişi, z] sıraları iki yana dizilir
  const rows = (L) => { const P = []; L.forEach(([x0, st, n, z], r) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const k = r * 97 + i * 2 + (s > 0 ? 1 : 0); P.push([s * (x0 + i * st + (rnd(k) - 0.5) * st * 0.35), 0, z - rnd(k + 40) * 0.28]); } }); return P.sort((a, b) => a[2] - b[2]); };

  EP.stages = [
    { name: 'Kapadokya', song: 2, key: '#ffe0bd', keyI: 2.9, rimA: '#ffc890', rimB: '#a9b8ff', hemi: ['#d8cfe0', '#9a7a5c', 0.9], fog: ['#c9a99c', 0.006], haze: ['#5a4a62', 0.2], grade: { tint: [1.02, 1, 0.99], lift: [0.004, 0.002, 0.005], sat: 1.12 },
      build(G) {
        G.add(vista(0, { ang: 1.24, hz: 0.45, k: [0.92, 0.88, 0.88], c: '#c9a49a' }), floor(0, { size: 4.6, amt: 0, z: [-7, 7], k: 0.8, c: '#a08a6c', surf: 'fRo=.82-.2*ly; fH=ly*.03;' }));
        const W = 3.72, wall = []; for (let i = -5; i <= 5; i++) wall.push([0, i * W * 0.985, -0.02, -4.55 - Math.abs(i % 2) * 0.03, 0.72, i % 2]);
        G.add(props(0, [...wall, [2, -5.4, 0, -5.9, 2.25], [2, 6.3, 0, -5.9, 2.2, 1], [3, 9.6, 0, -4.1, 2.9], [3, -9.4, 0, -4.1, 2.8, 1], [1, 4.35, 0, -4.1, 1.15], [1, -7.0, 0, -4.0, 1.05, 1]], [0.8, 0.75, 0.7]));
        const c = crowd(0, rows([[1.7, 0.74, 14, -5.35], [2.1, 0.8, 13, -6.1]]), [0.78, 0.74, 0.72]); G.add(c);
        G.add(points(160, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffdca8', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
        return { crowd: c };
      },
      env: [['#8d8088'], ['#fff0dc', 6, -3, 7, 5, 6, 4], ['#ffb27a', 6, 7, 2, -4, 5, 5], ['#aebcff', 4, -7, 3, -3, 4, 6], ['#8a6a50', 1, 0, -5, 0, 14, 14]] },

    { name: 'Pamukkale', song: 0, key: '#fff0dc', keyI: 2.7, rimA: '#ffd9a6', rimB: '#8fdcff', hemi: ['#bcd6ee', '#8a969c', 0.85], fog: ['#a9b2c4', 0.006], haze: ['#35566f', 0.34], grade: { tint: [1, 1, 1.01], lift: [0.002, 0.004, 0.006], sat: 1.14 },
      build(G) {
        G.add(vista(1, { ang: 1.2, hz: 0.24, k: [0.66, 0.68, 0.72], c: '#7d95ad' }));
        G.add(floor(1, { size: 5.2, amt: 0.55, z: [-13, 7], fade: [-7.5, -11.5], k: 0.6, c: '#b5b4a4', surf: 'float wt=smoothstep(.02,.13,t.b-t.r+.02*n); fRo=mix(.62,.06,wt); fRe=mix(.25,.95,wt); fH=mix(ly*.05,.0016*sin(p.x*9.+uT*1.7+4.*vn(p*2.+uT*.3)),wt); t=mix(t,t*vec3(.62,.86,.95),wt); fEm=vec3(.1,.3,.35)*wt*pow(vn(vec3(p.xz*5.,uT*.8)),5.)*.4;' }));
        const c = crowd(1, rows([[3.1, 0.98, 9, -5.2], [3.6, 1.15, 8, -6.3]]), [0.7, 0.71, 0.74]); G.add(c);
        G.add(mist('#dff2fa', 0.16, 60, 2.6, 0, 1.1, -7.2, 0.9), mist('#dff2fa', 0.14, 40, 1.4, 0, 0.45, -2, 1.6), points(140, { w: 26, h: 6, z0: -9, z1: 2, c: '#dff6ff', k: 0.4, s: 0.018, vy: 0.22 }));
        return { crowd: c };
      },
      env: [['#7f93ac'], ['#fff6ea', 6, -3, 7, 5, 6, 4], ['#9fdcff', 5, 7, 2, -4, 5, 5], ['#ffd0a0', 6, -7, 2.5, -3, 4, 6], ['#7fa0a8', 1.4, 0, -5, 0, 14, 14]] },

    { name: 'İstanbul Boğazı', song: 1, key: '#ffe6d2', keyI: 2.8, rimA: '#ff9a6a', rimB: '#7fa8ff', hemi: ['#9c9cc4', '#4a4558', 0.9], fog: ['#6d5a80', 0.005], haze: ['#2f3158', 0.16], grade: { tint: [1.01, 0.99, 1.02], lift: [0.004, 0.003, 0.008], sat: 1.14 },
      build(G) {
        const k = new Kit(), iron = std({ color: 0x15191f, roughness: 0.42, metalness: 0.75 }), bulb = glow('#ffd9a0', 2.4), curb = std({ color: 0x5d6068, roughness: 0.8, metalness: 0 });
        G.add(vista(2, { ang: 0.98, hz: 0.235, sea: 0.195, dx: 0.09, k: [0.98, 0.95, 0.98], c: '#8a6f86' }));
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
        G.add(vista(3, { ang: 0.9, hz: 0.22, dx: 0.02, k: [0.78, 0.76, 0.76], c: '#a89a8a' }));
        G.add(floor(3, { size: 5.4, amt: 0, z: [-24, 7], fade: [-12.5, -21], k: 0.68, c: '#9a9284', surf: 'fRo=.72-.3*ly; fRe=.35*smoothstep(.2,.6,ly); fH=ly*.035;' }));
        G.add(props(3, [[0, -6.2, 0, -7.4, 4.3], [0, 7.4, 0, -7.4, 4.3, 1], [1, -8.6, 0, -7.2, 2.2], [1, 9.8, 0, -7.2, 2.1, 1], [4, 5.6, 0, -7.9, 2.9], [3, -4.6, 0, -7.6, 1.1], [2, -10.6, 0, -4.4, 1.05], [2, 10.8, 0, -4.4, 1.05, 1], [5, -12, 0, -7.8, 1.2], [5, 13, 0, -7.8, 1.2, 1]], [0.76, 0.72, 0.66]));
        const c = crowd(3, rows([[3.3, 0.8, 11, -5.5], [3.0, 0.9, 10, -6.5]]), [0.78, 0.75, 0.7]); G.add(c);
        G.add(points(140, { w: 28, h: 6, z0: -10, z1: 2.2, c: '#ffe0b0', k: 0.4, s: 0.016, vy: 0.08, vx: 0.2 }));
        return { crowd: c };
      },
      env: [['#8d8680'], ['#fff2dc', 6, -3, 7, 5, 6, 4], ['#ffc07a', 6, -7, 2, -4, 5, 5], ['#a9c6ff', 4, 7, 3, -3, 4, 6], ['#8a7258', 1, 0, -5, 0, 14, 14]] },
  ];
})(globalThis);
