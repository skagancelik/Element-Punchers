// Duruşlar ve hareketler. Bir duruş; leğen, göğüs, baş açıları ile el ve ayak hedeflerinden oluşur,
// dirsek ve dizleri rig.js bu hedeflerden hesaplar. Yalnızca görüntüdür, kurallara etkisi yoktur.
//
// Eksenler: +x rakibe, +y yukarı, +z kameraya doğru. Uzunluklar metre, açılar derece.
//   px py pz        leğenin yeri            pl pt pw   leğen: öne eğim, kameraya yatış, dönüş (0 kameraya, 90 rakibe bakar)
//   cl ct cw        göğüs                   hl ht hw   baş
//   L* R*           eller, göğse göre yer (x y z), bilek dönüşü r, parmak kapanması c (1 yumruk), dirseğin dışa açılması e
//   l* r*           ayak bilekleri, yere göre yer (x y z), burun aşağı p, dönüş w, dizin dışa açılması k
(function (g) {
  const EP = (g.EP = g.EP || {}), S = Math.sin, PI = Math.PI;
  const K = ['px', 'py', 'pz', 'pl', 'pt', 'pw', 'cl', 'ct', 'cw', 'hl', 'ht', 'hw', 'Lx', 'Ly', 'Lz', 'Lr', 'Lc', 'Le', 'Rx', 'Ry', 'Rz', 'Rr', 'Rc', 'Re', 'lx', 'ly', 'lz', 'lp', 'lw', 'lk', 'rx', 'ry', 'rz', 'rp', 'rw', 'rk'];
  const base = { px: 0, py: 0.84, pz: 0, pl: 4, pt: 0, pw: 46, cl: 12, ct: 0, cw: 42, hl: 8, ht: 0, hw: 68, Lx: 0.33, Ly: 0.13, Lz: -0.02, Lr: 25, Lc: 1, Le: 18, Rx: 0.16, Ry: 0.1, Rz: 0.19, Rr: 25, Rc: 1, Re: 22, lx: 0.27, ly: 0.085, lz: -0.1, lp: 0, lw: 72, lk: 8, rx: -0.31, ry: 0.105, rz: 0.12, rp: 12, rw: 28, rk: 12 };
  const mix = (a, b, k) => { const o = {}; for (const q of K) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
  const P = (o, b) => Object.assign({}, b || base, o);

  const crouch = P({ px: -0.03, py: 0.5, pl: 14, pw: 52, cl: 26, cw: 46, hl: 4, Lx: 0.28, Ly: 0.12, Rx: 0.17, Ry: 0.09, rx: -0.27, ry: 0.15, rp: 42, lk: 22, rk: 26 });
  const air = P({ py: 0.95, pl: 6, cl: 14, Lx: 0.3, Ly: 0.02, Lz: -0.12, Rx: 0.1, Ry: 0.0, Rz: 0.28, lx: 0.2, ly: 0.42, lz: -0.09, lp: 35, rx: -0.16, ry: 0.27, rz: 0.1, rp: 55, rw: 45 });
  const lying = P({ px: -0.05, py: 0.13, pl: -88, pw: 66, cl: -86, cw: 68, hl: -78, ht: 8, hw: 30, Lx: 0.02, Ly: -0.02, Lz: -0.42, Lc: 0.35, Le: 60, Rx: -0.16, Ry: -0.03, Rz: 0.42, Rc: 0.35, Re: 60, lx: 0.74, ly: 0.1, lz: -0.14, lp: -60, lw: 80, rx: 0.52, ry: 0.11, rz: 0.2, rp: -30, rw: 60, rk: 45 });
  // yıkılmış: bir kolu başının üstüne savrulmuş, dizi yana düşmüş, başı yana dönük
  const yikik = P({ px: -0.05, py: 0.12, pl: -92, pw: 44, cl: -90, ct: 6, cw: 76, hl: -84, ht: 20, hw: 104, Lx: -0.35, Ly: 0, Lz: -0.42, Lr: 60, Lc: 0.28, Le: 80, Rx: 0.08, Ry: -0.1, Rz: 0.56, Rr: 80, Rc: 0.22, Re: 70, lx: 0.86, ly: 0.09, lz: -0.2, lp: -66, lw: 120, lk: 20, rx: 0.44, ry: 0.1, rz: 0.3, rp: -8, rw: 20, rk: 2 });
  const tall = P({ py: 0.925, pl: 0, pw: 28, cl: -3, cw: 22, hl: 0, hw: 40, Lx: 0.2, Ly: -0.44, Lz: -0.02, Lr: 10, Le: 35, Rx: -0.2, Ry: -0.44, Rz: 0.14, Rr: 10, Re: 35, lx: 0.16, lz: -0.06, lw: 50, rx: -0.17, ry: 0.085, rz: 0.06, rp: 0, rw: 5 });

  // Vuruşlar: [hazırlık, vuruş] ya da [hazırlık, vuruş, takip]
  const A = {
    jab: [P({ px: -0.04, cw: 58, Lx: 0.2, Ly: 0.1 }), P({ px: 0.15, py: 0.81, pl: 10, pw: 34, cl: 17, cw: 14, hl: 10, Lx: 0.63, Ly: 0.13, Lz: 0.03, Lr: 88, Le: 40, Rx: 0.14, Ry: 0.16, Rz: 0.14, lx: 0.4, rp: 26 })],
    cross: [P({ px: -0.05, pw: 30, cw: 18, Rx: -0.02, Ry: 0.08, Rz: 0.26, Re: 45 }), P({ px: 0.2, py: 0.79, pl: 12, pw: 82, cl: 21, cw: 112, hl: 8, hw: 74, Lx: 0.1, Ly: 0.12, Lz: -0.1, Rx: 0.62, Ry: 0.12, Rz: 0.0, Rr: 90, Re: 38, lx: 0.42, rx: -0.3, ry: 0.15, rp: 42, rw: 66 })],
    kick: [P({ px: 0.05, py: 0.88, pl: -4, pw: 80, cl: -2, cw: 66, rx: 0.16, ry: 0.72, rz: 0.24, rp: 30, rw: 70, rk: 55, Rx: 0.1, Rz: 0.25, lw: 50, lx: 0.1 }), P({ px: 0.18, py: 0.9, pl: -20, pt: 10, pw: 122, cl: -26, ct: 8, cw: 92, hl: -2, hw: 80, Lx: 0.16, Ly: 0.12, Lz: -0.14, Rx: -0.26, Ry: -0.16, Rz: 0.3, Re: 55, lx: 0.08, lz: -0.03, lw: 10, rx: 1.25, ry: 1.16, rz: 0.06, rp: 18, rw: 96, rk: 30 })],
    slam: [P({ px: -0.06, py: 0.86, pl: -6, pw: 30, cl: -14, cw: 14, hl: 2, Lx: 0.4, Ly: 0.1, Lz: 0.06, Rx: -0.24, Ry: 0.4, Rz: 0.26, Rr: 0, Re: 70 }), P({ px: 0.3, py: 0.7, pl: 22, pw: 84, cl: 36, cw: 116, hl: 14, hw: 74, Lx: -0.12, Ly: -0.1, Lz: -0.26, Rx: 0.6, Ry: -0.02, Rz: 0.03, Rr: 60, Re: 45, lx: 0.55, lk: 14, rx: -0.34, ry: 0.17, rp: 48, rw: 66 })],
    cpunch: [P({ Lx: 0.18 }, crouch), P({ px: 0.08, cw: 16, cl: 30, Lx: 0.63, Ly: 0.02, Lz: 0.03, Lr: 88, Le: 40 }, crouch)],
    sweep: [P({ pw: 20, cw: 10, rx: -0.4, rz: 0.26 }, crouch), P({ px: -0.06, py: 0.36, pl: -22, pw: 104, cl: -8, ct: -14, cw: 86, hl: 4, hw: 80, Lx: -0.12, Ly: -0.42, Lz: -0.3, Lc: 0.2, Rx: 0.22, Ry: 0.08, Rz: 0.24, lx: -0.02, ly: 0.12, lz: -0.14, lp: 40, lw: 40, lk: 45, rx: 1.12, ry: 0.13, rz: 0.12, rp: -10, rw: 60, rk: 20 })],
    apunch: [P({ Rx: -0.06, Ry: 0.28, Rz: 0.28, cw: 26 }, air), P({ pl: 20, cl: 32, cw: 110, pw: 78, Rx: 0.52, Ry: -0.2, Rz: 0.02, Rr: 80, Lx: -0.02, Ly: 0.0, Lz: -0.28 }, air)],
    akick: [P({ rx: 0.12, ry: 0.72, rz: 0.2, rk: 45, pw: 80 }, air), P({ px: 0.08, pl: -26, pw: 108, cl: -20, cw: 74, hl: 4, Lx: 0.26, Ly: 0.16, Rx: -0.24, Ry: -0.06, Rz: 0.34, lx: 0.12, ly: 0.52, lp: 50, rx: 0.98, ry: 0.5, rz: 0.06, rp: 10, rw: 92 }, air)],
    upper: [P({ px: 0.0, py: 0.56, pl: 16, pw: 26, cl: 32, cw: 8, Lx: 0.3, Ly: 0.14, Rx: 0.0, Ry: -0.34, Rz: 0.24, Rr: 0, ry: 0.15, rp: 40, lk: 18 }), P({ px: 0.16, py: 0.98, pl: -4, pw: 96, cl: -10, cw: 122, hl: -18, hw: 80, Lx: -0.02, Ly: -0.2, Lz: -0.24, Rx: 0.26, Ry: 0.6, Rz: 0.06, Rr: 170, Re: 12, lx: 0.22, ly: 0.12, lp: 26, rx: 0.2, ry: 0.58, rz: 0.14, rp: 45, rw: 90, rk: 10 })],
    cast: [P({ px: -0.1, py: 0.76, pl: 2, pw: 84, cl: 8, cw: 108, hw: 84, Lx: -0.02, Ly: -0.22, Lz: 0.24, Lr: 60, Lc: 0.35, Le: 20, Rx: -0.16, Ry: -0.2, Rz: 0.3, Rr: -40, Rc: 0.35, Re: 50 }), P({ px: 0.2, py: 0.72, pl: 14, pw: 62, cl: 22, cw: 60, hl: 6, Lx: 0.56, Ly: 0.06, Lz: 0.02, Lr: 30, Lc: 0.12, Le: 30, Rx: 0.56, Ry: -0.02, Rz: 0.1, Rr: 30, Rc: 0.12, Re: 30, lx: 0.5, rx: -0.4, ry: 0.14, rp: 34, rw: 50 })],
    grab: [P({ Lx: 0.2, Rx: 0.0, Rz: 0.3, Lc: 0.2, Rc: 0.2 }), P({ px: 0.2, py: 0.8, pl: 12, cl: 20, cw: 62, Lx: 0.54, Ly: 0.12, Lz: -0.06, Lc: 0.3, Le: 50, Rx: 0.54, Ry: 0.1, Rz: 0.12, Rc: 0.3, Re: 50, lx: 0.44, rp: 30 })],
    slide: [crouch, P({ px: -0.12, py: 0.2, pl: -52, pw: 76, cl: -34, cw: 62, hl: -2, hw: 78, Lx: 0.34, Ly: 0.12, Lz: -0.1, Rx: -0.34, Ry: -0.34, Rz: 0.2, Rc: 0.2, lx: 0.74, ly: 0.12, lz: -0.04, lp: 14, lw: 88, rx: 0.34, ry: 0.13, rz: 0.2, rp: 20, rw: 70, rk: 62 })],
    dash: [P({ px: -0.12, py: 0.64, pl: 20, pw: 30, cl: 30, cw: 16, Rx: -0.2, Ry: 0.0, Rz: 0.3, rp: 45 }), P({ px: 0.14, py: 0.74, pl: 46, pw: 88, cl: 52, cw: 114, hl: 14, hw: 84, Lx: -0.3, Ly: -0.04, Lz: -0.2, Rx: 0.62, Ry: 0.02, Rz: 0.02, Rr: 90, Re: 40, lx: 0.3, ly: 0.2, lp: 25, rx: -0.68, ry: 0.32, rz: 0.1, rp: 72, rw: 80 })],
    fan: [P({ pw: 84, cw: 116, Rx: -0.1, Ry: 0.1, Rz: 0.38, Rc: 0.1, Lx: -0.05, Ly: 0.1, Lz: 0.24, Lc: 0.1, cl: 6 }), P({ px: 0.14, py: 0.78, pw: 38, cw: 16, cl: 16, Lx: 0.58, Ly: 0.12, Lz: -0.1, Lc: 0.05, Lr: -60, Le: 60, Rx: 0.42, Ry: 0.02, Rz: 0.32, Rc: 0.05, Rr: -60, Re: 60, lx: 0.42 })],
    charge: [P({ py: 0.66, pl: 8, pw: 30, cl: 24, cw: 24, hl: 18, hw: 50, Lx: 0.18, Ly: -0.16, Lz: 0.12, Rx: 0.0, Ry: -0.16, Rz: 0.26, Le: 60, Re: 60, lk: 20, rk: 24 }), P({ py: 0.9, pl: -8, pw: 26, cl: -20, cw: 20, hl: -20, hw: 46, Lx: 0.46, Ly: 0.16, Lz: -0.3, Lc: 0, Rx: -0.42, Ry: 0.16, Rz: 0.34, Rc: 0, Le: 30, Re: 30, lx: 0.32, rx: -0.34 })],
    // Kollarını yana açıp başının üstünde kapatır, ozon kalkanı onunla birlikte kurulur
    ozone: [P({ py: 0.74, pl: 4, pw: 22, cl: 10, cw: 14, hl: 10, hw: 40, Lx: 0.5, Ly: -0.12, Lz: -0.3, Lc: 0.1, Lr: 40, Rx: -0.46, Ry: -0.12, Rz: 0.34, Rc: 0.1, Rr: 40, Le: 40, Re: 40, lx: 0.3, rx: -0.34 }), P({ py: 0.93, pl: -4, pw: 20, cl: -14, cw: 12, hl: -14, hw: 38, Lx: 0.2, Ly: 0.62, Lz: -0.06, Lc: 0, Lr: 150, Rx: -0.2, Ry: 0.62, Rz: 0.16, Rc: 0, Rr: 150, Le: 30, Re: 30, lx: 0.2, rx: -0.22, rp: 20 })],
    // Kişiye özel normal vuruşlar: avuç, dirsek, ters yumruk, ön tekme, yüksek tekme, uçan diz
    palm: [P({ px: -0.06, pw: 70, cw: 84, Lx: 0.06, Ly: 0.0, Lz: 0.12, Lc: 0.2 }), P({ px: 0.2, py: 0.74, pl: 14, pw: 40, cl: 22, cw: 18, hl: 12, Lx: 0.68, Ly: 0.05, Lz: 0.02, Lr: 0, Lc: 0.05, Le: 60, Rx: -0.02, Ry: -0.1, Rz: 0.24, Rc: 0.3, lx: 0.5, rx: -0.38, rp: 34 })],
    hook: [P({ px: -0.04, py: 0.78, pw: 24, cw: 8, cl: 18, Rx: 0.0, Ry: 0.02, Rz: 0.3, Re: 80 }), P({ px: 0.18, py: 0.76, pl: 12, pw: 92, cl: 18, cw: 124, hl: 10, hw: 76, Lx: 0.08, Ly: 0.14, Lz: -0.12, Rx: 0.46, Ry: 0.14, Rz: -0.1, Rr: 40, Re: 88, lx: 0.42, rx: -0.3, ry: 0.15, rp: 42, rw: 70 })],
    back: [P({ px: -0.02, pw: 80, cw: 96, hw: 76, Lx: 0.0, Ly: 0.12, Lz: 0.22, Lr: 0, Le: 70 }), P({ px: 0.1, py: 0.86, pl: 0, pw: 26, cl: -2, cw: 0, hl: 2, hw: 70, Lx: 0.66, Ly: 0.18, Lz: -0.06, Lr: -60, Le: 50, Rx: -0.2, Ry: -0.28, Rz: 0.12, Rc: 0.2, lx: 0.32 })],
    front: [P({ px: 0.0, py: 0.87, pl: -8, cl: -4, rx: 0.28, ry: 0.78, rz: 0.1, rp: 10, rw: 80, lx: 0.04 }), P({ px: 0.16, py: 0.86, pl: -16, pw: 70, cl: -14, cw: 60, hl: 6, Lx: 0.2, Ly: 0.0, Rx: 0.0, Ry: -0.06, Rz: 0.3, lx: 0.0, lw: 60, rx: 1.12, ry: 0.86, rz: 0.04, rp: -38, rw: 84, rk: 6 })],
    high: [P({ px: 0.04, py: 0.9, pl: -8, pw: 84, cl: -8, cw: 60, rx: 0.12, ry: 0.86, rz: 0.26, rp: 40, rw: 80, rk: 60, lx: 0.06, lw: 30 }), P({ px: 0.12, py: 0.92, pl: -34, pt: 14, pw: 130, cl: -42, ct: 10, cw: 100, hl: -16, hw: 82, Lx: 0.1, Ly: 0.0, Lz: -0.26, Rx: -0.34, Ry: -0.2, Rz: 0.28, lx: 0.02, ly: 0.12, lp: 30, lw: 0, rx: 1.12, ry: 1.52, rz: 0.04, rp: 30, rw: 98, rk: 30 })],
    knee: [P({ px: 0.0, py: 0.82, cl: 18, Lx: 0.42, Ly: 0.2, Rx: 0.4, Ry: 0.18, Lc: 0.3, Rc: 0.3, rx: -0.4, rp: 40 }), P({ px: 0.34, py: 0.98, pl: -14, pw: 86, cl: 4, cw: 74, hl: 16, Lx: 0.1, Ly: -0.14, Lz: -0.1, Rx: 0.04, Ry: -0.18, Rz: 0.2, lx: 0.02, ly: 0.16, lp: 44, rx: 0.52, ry: 0.72, rz: 0.06, rp: 60, rw: 88, rk: 4 })],
    hop: [crouch, P({ py: 1.0, pl: 12, cl: 24, Lx: 0.22, Ly: -0.26, Lz: -0.2, Rx: -0.06, Ry: -0.26, Rz: 0.34, Lc: 0.1, Rc: 0.1, Le: 60, Re: 60, lx: 0.18, ly: 0.62, rx: -0.02, ry: 0.56, lp: 40, rp: 50 }, air)],
    anvil: [P({ px: -0.12, py: 0.8, pl: -6, pw: 16, cl: -8, cw: -14, hl: 4, Lx: 0.36, Ly: 0.12, Lz: 0.12, Rx: -0.36, Ry: 0.16, Rz: 0.24, Re: 78, rx: -0.42 }), P({ px: 0.34, py: 0.7, pl: 20, pw: 96, cl: 30, cw: 132, hl: 10, hw: 74, Lx: -0.2, Ly: 0.0, Lz: -0.22, Rx: 0.62, Ry: 0.08, Rz: -0.06, Rr: 60, Re: 70, lx: 0.62, lk: 16, rx: -0.36, ry: 0.17, rp: 48, rw: 72 })],
    head: [P({ py: 0.56, pl: 20, cl: 36, hl: 34, Lx: 0.05, Ly: -0.3, Lz: -0.22, Rx: -0.24, Ry: -0.3, Rz: 0.24 }), P({ px: 0.12, py: 1.0, pl: 16, pw: 70, cl: 22, cw: 74, hl: 34, hw: 84, Lx: -0.18, Ly: -0.3, Lz: -0.28, Rx: -0.36, Ry: -0.3, Rz: 0.26, lx: 0.06, ly: 0.16, lp: 50, rx: -0.2, ry: 0.28, rp: 60 })],
    magnet: [P({ px: -0.1, cw: 20, pw: 30, Rx: -0.1, Ry: 0.2, Rz: 0.32, Rc: 0, Lx: 0.4, Lc: 0 }), P({ px: 0.08, py: 0.78, pl: 0, pw: 70, cl: 2, cw: 92, hl: 4, Lx: 0.1, Ly: -0.08, Lz: -0.2, Rx: 0.62, Ry: 0.14, Rz: 0.04, Rc: 0, Rr: 0, lx: 0.42, rx: -0.42 })],
    forge: [P({ py: 0.8, pw: 24, cl: -12, cw: 18, hl: 2, Lx: 0.46, Ly: 0.1, Lz: -0.2, Rx: -0.4, Ry: 0.1, Rz: 0.3, Le: 70, Re: 70 }), P({ py: 0.76, pw: 26, cl: 14, cw: 22, hl: 14, hw: 44, Lx: 0.16, Ly: -0.02, Lz: 0.24, Lr: 0, Rx: 0.02, Ry: -0.02, Rz: 0.3, Rr: 0, Le: 78, Re: 78, lx: 0.32, rx: -0.36 })],
    beam: [P({ px: -0.06, py: 0.74, pw: 40, cl: 4, cw: 32, Lx: 0.16, Ly: 0.0, Lz: 0.2, Lc: 0.3, Rx: 0.02, Ry: 0.0, Rz: 0.3, Rc: 0.3, Le: 60, Re: 60, lx: 0.4, rx: -0.42 }), P({ px: 0.02, py: 0.72, pl: 2, pw: 64, cl: 4, cw: 66, hl: 8, Lx: 0.58, Ly: 0.06, Lz: 0.03, Lc: 0, Lr: 20, Rx: 0.58, Ry: -0.03, Rz: 0.08, Rc: 0, Rr: 20, lx: 0.46, rx: -0.52, ry: 0.13, rp: 28, rw: 50 })],
    guardpose: [P({ py: 0.78, Lx: 0.26, Rx: 0.2 }), P({ px: -0.02, py: 0.74, pl: 4, pw: 50, cl: 14, cw: 50, hl: 18, Lx: 0.3, Ly: 0.16, Lz: 0.12, Lr: 60, Le: 40, Rx: 0.34, Ry: 0.14, Rz: -0.02, Rr: 60, Re: 40, lx: 0.36, rx: -0.38 })],
    blink: [P({ py: 0.6, pl: 16, cl: 30, Lx: 0.1, Ly: -0.1, Lz: 0.1, Rx: 0.0, Ry: -0.1, Rz: 0.2, hl: 24 }, crouch), P({ py: 0.7, pl: 10, cl: 16 })],
    float: [P({ py: 0.7, cl: 22 }), P({ py: 1.0, pl: -4, pw: 34, cl: -10, cw: 28, hl: 2, hw: 58, Lx: 0.46, Ly: -0.06, Lz: -0.2, Lc: 0.1, Rx: -0.36, Ry: -0.06, Rz: 0.32, Rc: 0.1, lx: 0.06, ly: 0.2, lz: -0.05, lp: 60, rx: -0.12, ry: 0.36, rz: 0.06, rp: 62, rk: 20 })],
    meteor: [P({ py: 0.5, Ly: -0.2, Ry: -0.2, cl: 36, hl: 20 }, crouch), P({ px: 0.05, py: 0.46, pl: 26, pw: 70, cl: 46, cw: 104, hl: 20, hw: 70, Lx: -0.26, Ly: 0.1, Lz: -0.3, Rx: 0.22, Ry: -0.52, Rz: 0.04, Rr: 40, Re: 40, lx: 0.4, lk: 20, rx: -0.44, ry: 0.13, rp: 52, rw: 40, rk: 20 })],
  };
  const fall = P({ py: 1.0, pl: 60, pw: 80, cl: 70, cw: 108, hl: 40, hw: 80, Lx: -0.3, Ly: 0.2, Lz: -0.26, Rx: 0.36, Ry: -0.48, Rz: 0.02, lx: -0.5, ly: 1.2, lp: 60, rx: -0.3, ry: 1.0, rp: 60 });

  const N = {
    crouch, air, lying, tall, fall,
    block: P({ px: -0.06, py: 0.8, pl: -2, pw: 42, cl: 2, cw: 38, hl: 16, hw: 62, Lx: 0.25, Ly: 0.2, Lz: 0.04, Lr: 0, Le: 8, Rx: 0.24, Ry: 0.16, Rz: 0.12, Rr: 0, Re: 8, lx: 0.24, rx: -0.4 }),
    hitHigh: P({ px: -0.12, py: 0.8, pl: -10, pw: 30, cl: -32, ct: 6, cw: 4, hl: -50, ht: 14, hw: 28, Lx: 0.3, Ly: -0.02, Lz: -0.26, Lc: 0.5, Rx: -0.02, Ry: -0.06, Rz: 0.4, Rc: 0.5, Le: 50, Re: 60, lx: 0.3, rx: -0.44, rp: 4 }),
    hitLow: P({ px: -0.16, py: 0.74, pl: 22, pw: 52, cl: 50, cw: 56, hl: 34, hw: 74, Lx: 0.12, Ly: -0.26, Lz: 0.06, Lc: 0.6, Rx: 0.06, Ry: -0.28, Rz: 0.16, Rc: 0.6, Le: 30, Re: 40, lx: 0.24, rx: -0.42 }),
    fly: P({ px: 0, py: 0.62, pl: -66, pw: 56, cl: -84, cw: 36, hl: -104, ht: 10, hw: 30, Lx: 0.26, Ly: 0.32, Lz: -0.3, Lc: 0.3, Rx: 0.12, Ry: 0.36, Rz: 0.36, Rc: 0.3, Le: 40, Re: 50, lx: 0.7, ly: 0.82, lz: -0.12, lp: 20, rx: 0.56, ry: 0.56, rz: 0.16, rp: 30, rk: 30 }),
    kneel: P({ px: 0, py: 0.44, pl: 6, pw: 44, cl: 34, cw: 34, hl: 50, hw: 50, Lx: 0.3, Ly: -0.4, Lz: -0.1, Lc: 0.4, Rx: 0.06, Ry: -0.36, Rz: 0.26, Rc: 0.4, lx: 0.3, lk: 14, rx: -0.36, ry: 0.12, rz: 0.1, rp: 80, rw: 50 }),
    dizzy: P({ py: 0.8, pl: 4, cl: 28, hl: 40, ht: 10, Lx: 0.28, Ly: -0.36, Lz: -0.06, Lc: 0.4, Rx: 0.1, Ry: -0.4, Rz: 0.22, Rc: 0.4, lk: 16, rk: 20 }),
    held: P({ py: 0.98, pl: -6, cl: -10, cw: 50, hl: -22, hw: 60, Lx: 0.22, Ly: 0.2, Lz: -0.02, Lc: 0.5, Rx: 0.2, Ry: 0.2, Rz: 0.1, Rc: 0.5, Le: 60, Re: 60, lx: 0.12, ly: 0.2, lp: 55, rx: -0.14, ry: 0.26, rp: 60 }),
    // maç sonu: oturan doğrulur, diz çöken elini uzatır, ayaktaki eğilip kaldırır, tokuşturur ya da selam verir
    otur: P({ px: -0.12, py: 0.17, pl: -34, pw: 50, cl: -6, cw: 46, hl: 18, hw: 56, Lx: -0.2, Ly: -0.4, Lz: -0.3, Lc: 0.15, Le: 40, Rx: 0.16, Ry: -0.2, Rz: 0.24, Rc: 0.5, Re: 40, lx: 0.5, ly: 0.085, lp: 0, lk: 12, rx: 0.4, ry: 0.085, rz: 0.16, rp: 0, rw: 60, rk: 20 }),
    uzat: P({ px: 0.0, py: 0.46, pl: 4, pw: 50, cl: 14, cw: 52, hl: -10, hw: 74, Lx: 0.18, Ly: -0.4, Lz: -0.06, Lc: 0.4, Rx: 0.42, Ry: 0.12, Rz: 0.14, Rr: 60, Rc: 0.35, Re: 40, lx: 0.24, lk: 14, rx: -0.34, ry: 0.12, rz: 0.1, rp: 80, rw: 50 }),
    kaldir: P({ px: 0.02, py: 0.8, pl: 20, pw: 54, cl: 32, cw: 58, hl: 30, hw: 72, Lx: -0.04, Ly: -0.4, Lz: -0.16, Lc: 0.5, Le: 36, Rx: 0.42, Ry: -0.2, Rz: 0.14, Rr: 60, Rc: 0.35, Re: 40, lx: 0.24, lz: -0.08, lw: 70, rx: -0.3, ry: 0.11, rz: 0.08, rp: 14, rw: 40 }),
    dostca: P({ cl: 1, hl: 4, hw: 70, cw: 50, pw: 44, Rx: 0.4, Ry: 0.0, Rz: 0.14, Rr: 60, Rc: 0.35, Re: 40, lw: 66, rw: 30 }, tall),
    tokus: P({ px: 0.03, cl: 7, hl: 6, hw: 72, cw: 58, pw: 48, Rx: 0.44, Ry: 0.06, Rz: 0.12, Rr: 88, Rc: 1, Re: 34, lx: 0.2, lw: 66, rw: 30 }, tall),
    selam: P({ cl: 8, hl: 24, hw: 66, cw: 46, pw: 42, Rx: 0.1, Ry: 0.0, Rz: 0.17, Rr: 80, Rc: 1, Re: 56, lw: 66, rw: 30 }, tall),
    // kazanma duruşları: ciddi, gülmeyen
    armsCross: P({ cl: -6, hl: 2, hw: 34, cw: 16, pw: 18, Lx: 0.0, Ly: -0.03, Lz: 0.25, Lr: 60, Le: 40, Rx: 0.08, Ry: -0.07, Rz: 0.28, Rr: 60, Re: 40 }, tall),
    fistUp: P({ cl: -8, hl: -6, hw: 44, Rx: 0.0, Ry: 0.62, Rz: 0.12, Rr: 0, Re: 20 }, tall),
    point: P({ cw: 70, pw: 50, cl: 4, hl: 10, hw: 70, Rx: 0.6, Ry: 0.08, Rz: 0.08, Rr: 60, Rc: 0.75 }, tall),
    flex: P({ cl: -4, hl: 4, hw: 30, cw: 6, pw: 12, Lx: 0.42, Ly: 0.3, Lz: 0.1, Lr: 0, Le: 85, Rx: -0.42, Ry: 0.3, Rz: 0.12, Rr: 0, Re: 85, py: 0.88, lx: 0.3, rx: -0.3 }, tall),
  };

  // Dövüşçüye özel duruş: d temel duruşa eklenir, bob zıplama, sp hız, hang havada asılı durma.
  // y yürüyüş: a adım açıklığı, n adım boyu, k ayak kaldırma, e öne eğilme, s omuz salınımı, z zıplama
  const ST = {
    // Karbon: boksör, dengeli ve sakin
    C: { d: {}, bob: 0.014, sp: 1, win: 'armsCross', y: { a: 0.13, n: 0.46, k: 1, e: 5, s: 5, z: 0.016 } },
    // Hidrojen: parmak ucunda seken kısa mesafe koşucusu, dar basar, eller yukarıda
    H: { d: { py: 0.045, pl: 6, cl: 2, hl: 2, pw: 14, cw: 16, lx: -0.1, rx: 0.12, lp: 16, ly: 0.02, rp: 22, ry: 0.05, Lx: -0.04, Ly: 0.05, Rx: 0.02, Ry: 0.03 }, bob: 0.05, sp: 2.3, win: 'point', y: { a: 0.2, n: 0.8, k: 1.9, e: 16, s: 9, z: 0.055 } },
    // Oksijen: eskrimci gibi yan durur, öndeki açık el mesafeyi ölçer, arkadaki göğsünün önünde bekler
    O: { d: { pw: 30, cw: 36, hw: 8, Lx: 0.2, Ly: -0.05, Lz: 0.02, Lc: -0.95, Lr: -20, Rx: 0.02, Ry: -0.14, Rz: 0.05, Rc: -0.55, Rr: -10, Re: 34, lx: 0.13, rx: -0.12, py: -0.06, cl: -6 }, bob: 0.018, sp: 1.1, win: 'fistUp', y: { a: 0.17, n: 0.6, k: 0.6, e: 3, s: 2, z: 0.004 } },
    // Klor: iki büklüm, kolları sarkık, sinsi
    Cl: { d: { py: -0.13, pl: 12, cl: 26, hl: 4, Lx: 0.14, Ly: -0.3, Lz: -0.06, Lc: -0.72, Rx: 0.12, Ry: -0.36, Rz: 0.1, Rc: -0.72, Le: 44, Re: 46, lx: 0.1, rx: -0.1, lk: 16, rk: 16 }, bob: 0.02, sp: 0.6, win: 'point', y: { a: 0.21, n: 0.74, k: 0.7, e: 8, s: 11, z: 0.012 } },
    // Sodyum: çenesi yumruklarının arkasında, yerinde duramaz
    Na: { d: { Lx: 0.0, Ly: 0.05, Lz: 0.0, Rx: 0.02, Ry: 0.07, Rz: -0.01, cl: 12, hl: 12, py: -0.05, pw: -8, cw: -6, lx: -0.05, rx: 0.05 }, bob: 0.034, sp: 1.9, win: 'flex', y: { a: 0.09, n: 0.32, k: 0.8, e: 10, s: 13, z: 0.024 } },
    // Demir: geniş basar, göğsü açık, yumrukları kalçasının yanında
    Fe: { d: { cl: -12, pl: -4, hl: 6, pw: -14, cw: -20, hw: -8, Lx: 0.02, Ly: -0.3, Lz: -0.18, Rx: -0.2, Ry: -0.34, Rz: 0.16, Le: 34, Re: 38, lx: 0.1, rx: -0.12, lz: -0.06, rz: 0.08, py: -0.03 }, bob: 0.009, sp: 0.5, win: 'armsCross', y: { a: 0.17, n: 0.52, k: 1.6, e: 4, s: 10, z: 0.03 } },
    // Helyum: yere basmaz, avuçları açık
    He: { d: { py: 0.04, cl: -10, pl: -4, Lx: 0.1, Ly: -0.16, Lz: -0.1, Lc: -0.9, Lr: 60, Rx: -0.14, Ry: -0.34, Rz: 0.1, Rc: -0.85, Rr: 60, lx: -0.16, lp: 44, rx: 0.16, rp: 48, ry: 0.12, rk: 14 }, bob: 0.036, sp: 0.5, hang: 0.14, win: 'armsCross' },
    // Neon: dimdik, bir eli belinde, öndeki eliyle meydan okur
    Ne: { d: { cl: -14, pl: -4, cw: -4, hl: -4, Lx: 0.16, Ly: 0.02, Lc: -0.95, Lr: 40, Rx: -0.24, Ry: -0.38, Rz: 0.06, Rc: -0.5, Re: 78, py: 0.05, lx: -0.1, rx: 0.12, rp: -8, ry: -0.015 }, bob: 0.008, sp: 0.7, win: 'armsCross', y: { a: 0.15, n: 0.62, k: 0.9, e: 0, s: 7, z: 0.01 } },
  };
  EP.stance = ST;
  const ease = (k) => k * k * (3 - 2 * k), out = (k) => 1 - Math.pow(1 - k, 3), cl = (v) => Math.max(0, Math.min(1, v));

  function idle(id, t) {
    const s = ST[id], b = P({}); for (const k in s.d) b[k] += s.d[k]; const w = t * 0.085 * s.sp, q = S(w), r = S(w - 0.8);
    b.py += q * s.bob; b.cl += r * 1.6; b.Ly += r * 0.012; b.Ry += S(w - 1.2) * 0.014; b.Lx += S(w * 0.5) * 0.012; b.Rx += S(w * 0.5 + 1) * 0.01; b.hl -= r; b.px += S(w * 0.5) * 0.014;
    if (s.hang) { b.ly += s.hang + q * 0.02; b.ry += s.hang + 0.05 + q * 0.03; b.py += s.hang; } return b;
  }
  const walkFoot = (ph, a) => { ph -= Math.floor(ph); if (ph < 0.6) return [a - (2 * a * ph) / 0.6, 0]; const k = (ph - 0.6) / 0.4; return [-a + 2 * a * ease(k), S(k * PI)]; };

  // f: motorun dövüşçüsü, r: görüntü tarafının notları { t, dist, hitLow, side }
  EP.poseOf = function (f, r) {
    const id = f.id, t = r.t, st = f.st, i0 = idle(id, t), hang = ST[id].hang || 0;
    if (r.show) return r.show === 'idle' ? i0 : N[r.show] ? breathe(P({}, N[r.show]), t) : i0;
    switch (st) {
      case 'idle': return r.intro > 0 ? mix(i0, breathe(P({}, N.tall), t), ease(cl(r.intro))) : i0;
      case 'walk': {
        const Y = ST[id].y, fw = f.vx * f.face > 0, run = Math.abs(f.vx) > 5.8, a = run ? 0.25 : Y && Y.a, ph = r.dist / (run ? 0.9 : Y ? Y.n : 1); if (hang) { i0.pl += fw ? 12 : -8; i0.cl += fw ? 14 : -8; i0.rx -= fw ? 0.14 : -0.1; i0.lx -= fw ? 0.06 : -0.06; return i0; }
        const [x, h] = walkFoot(fw ? ph : -ph, a), [y, j] = walkFoot((fw ? ph : -ph) + 0.5, a), w = S(ph * PI * 2); i0.lx += x; i0.ly += h * (run ? 0.16 : 0.07 * Y.k); i0.lp += h * 18; i0.rx += y; i0.ry += j * (run ? 0.2 : 0.08 * Y.k); i0.rp += j * 26; i0.py += Math.abs(w) * Y.z - 0.02;
        i0.cl += fw ? (run ? 16 : Y.e) : -3; i0.pl += fw ? (run ? 10 : Y.e * 0.6) : -2; i0.cw += w * Y.s; i0.pw -= w * Y.s * 0.8; i0.Lx -= w * Y.s * 0.006; i0.Rx += w * Y.s * 0.006; return i0; }
      case 'crouch': { const c = P({}, crouch); for (const k of ['Lc', 'Rc']) if (ST[id].d[k]) c[k] += ST[id].d[k]; c.py += S(t * 0.08) * 0.008; return c; }
      case 'jump': { const c = P({}, f.float > 0 ? A.float[1] : air), k = cl((f.vy + 8) / 16); if (!f.float) { c.ly += 0.14 * k; c.ry += 0.1 * k; c.Ly += 0.12 * (1 - k); c.Ry += 0.16 * (1 - k); c.pl += f.vx * f.face * 2; } return c; }
      case 'charge': { const c = P({}, A.charge[0]), z = f.charge / 50; c.py -= z * 0.06; c.px += S(t * 2.3) * 0.008 * (1 + z); c.Rx -= z * 0.1; c.cw -= z * 10; return c; }
      case 'attack': return attack(f, t);
      case 'grab': return grabbing(f, t);
      case 'lock': { const n = Math.floor(f.t / 8), k = cl((f.t % 8) / 3), q = [A.jab, A.cross, A.kick, A.jab, A.upper, A.cross][n % 6]; return mix(q[0], q[1], out(k)); }
      case 'hit': case 'broken': {
        if (st === 'broken') { const c = P({}, N.dizzy); c.cl += S(t * 0.09) * 9; c.ct += S(t * 0.07) * 12; c.ht += S(t * 0.07 + 1) * 16; c.px += S(t * 0.07) * 0.05; return c; }
        const p = r.low ? N.hitLow : N.hitHigh, k = cl(f.stun / 14); return mix(i0, p, ease(k)); }
      case 'block': return mix(i0, f.low ? P({ Lx: 0.2, Ly: 0.2, Rx: 0.24, Ry: 0.16, Le: 60, Re: 60 }, crouch) : N.block, f.stun > 3 ? 1 : f.stun / 3);
      case 'held': { const c = P({}, N.held); c.lx += S(t * 0.4) * 0.06; c.rx -= S(t * 0.4) * 0.06; c.hl += S(t * 0.5) * 5; return c; }
      case 'launched': { const k = cl(0.5 - f.vy / 14), c = mix(N.fly, lying, ease(k)); c.py = 0.5 - 0.35 * k + 0.12; c.ly = c.py + 0.25 * (1 - k); c.ry = c.py + 0.1 * (1 - k); return c; }
      case 'down': { const c = P({}, lying), b = Math.max(0, 1 - f.t / 12); c.py += S(cl(f.t / 12) * PI) * 0.12; c.ly += b * 0.25; c.ry += b * 0.3; return c; }
      case 'ko': { // yere çarpıp seker, sonra kolu ve dizi ağırlığıyla düşer, gövde oturur
        const n = f.t, c = mix(lying, yikik, ease(cl((n - 4) / 20))), z = S(cl(n / 13) * PI) * 0.15 + S(cl((n - 13) / 9) * PI) * 0.045, kol = 1 - Math.pow(cl((n - 8) / 20), 3), diz = 1 - Math.pow(cl((n - 10) / 26), 2.4); c.py += z; c.Ly += 0.44 * kol; c.Ry += 0.3 * kol; c.ly += z + 0.2 * (1 - cl(n / 14)); c.ry += z + 0.26 * diz; c.rk -= 50 * diz; c.hl += 12 * S(cl((n - 6) / 16) * PI); c.cl += S(t * 0.03) * 0.5; return c; }
      case 'getup': { const k = cl(f.t / 14); return k < 0.6 ? mix(lying, crouch, ease(k / 0.6)) : mix(crouch, i0, ease((k - 0.6) / 0.4)); }
      case 'win': return mix(i0, breathe(P({}, N[ST[id].win]), t), ease(cl(f.t / 22)));
      case 'dost': return dostane(f, t, r);
      case 'sad': return mix(i0, breathe(P({}, N.kneel), t), ease(cl(f.t / 30)));
    }
    return i0;
  };
  // Maç sonunun duruşu. tut: elin gideceği ortak nokta (x sahne pikseli, y ve z metre, u bileğin noktadan geri payı, k gücü), eller view.js içinde orada buluşur
  function dostane(f, t, r) {
    const D = EP.DOST, n = f.dt || 0, g = (a, b) => ease(cl((n - a) / (b - a))), dur = (q) => breathe(P({}, N[q]), t), ayak = dur('dostca'); ayak.Rx = -0.2; ayak.Ry = -0.44; if (f.son) return ayak; let c;
    if (f.rol) { // yenilen: doğrulur, diz çöker, tutunup kalkar
      const b = f.rol === 2 ? -46 : f.yer ? 0 : -60, u = (a, z) => g(b + a, b + z); c = f.yer ? mix(mix(yikik, N.otur, u(4, 26)), f.rol === 2 || f.tek ? N.kneel : N.uzat, u(26, 48)) : mix(N.kneel, f.tek ? N.kneel : N.uzat, g(20, 44));
      if (f.rol === 2) c = mix(c, ayak, u(40, 62)); else c = mix(c, f.tek ? ayak : N.dostca, g(f.tek ? 52 : D.TUT + 6, D.KALK));
    } else { c = N.tall; if (Math.abs(f.vx) > 0.4) c = mix(ayak, EP.poseOf(Object.assign({}, f, { st: 'walk' }), r), cl(Math.min(n, D.YURU - n) / 6)); else c = ayak; }
    if (f.tek) return mix(c, dur('selam'), g(94, 114));
    if (f.rol !== 1) c = mix(mix(c, N.kaldir, g(D.YURU - 4, D.TUT - 2)), N.dostca, g(D.TUT + 6, D.KALK));
    const geri = P({ Rx: 0.16, Ry: -0.06, Rz: 0.2, Rc: 1, Rr: 88, cw: 38 }, N.dostca), v = g(D.KALK + 4, D.KALK + 18), w = g(D.TOK - 9, D.TOK); c = mix(mix(c, geri, v), dur('tokus'), w); c.cl -= 3 * S(cl((n - D.TOK) / 9) * PI); c.hl += 8 * S(cl((n - D.TOK - 12) / 22) * PI); // tokuşma sekmesi ve kısa baş selamı
    const k1 = g(D.TUT - 12, D.TUT) * (1 - v), kk = g(D.TUT + 6, D.KALK); c.tut = k1 > w ? { x: f.tut, y: 0.86 + 0.24 * kk + 0.03 * S(cl((n - D.KALK + 8) / 10) * PI * 2), z: 0.16, u: 0.055, k: k1 } : { x: f.tut, y: 1.2, z: 0.14, u: 0.118 + 0.02 * S(cl((n - D.TOK) / 9) * PI), k: w }; return c;
  }
  function breathe(b, t) { const r = S(t * 0.06); b.cl -= r * 1.5; b.py += r * 0.004; b.Ly += r * 0.008; b.Ry += r * 0.008; return b; }
  const ES = { punch: ['jab', 'cross'], palm: ['palm', 'cross'], hook: ['jab', 'hook'], back: ['back', 'cross'], cross: ['cross', 'jab'] }; // art arda yumrukta eller sırayla vurur
  EP.vurusPozu = (f) => { const e = ES[f.move.pose]; return e ? e[f.chain & 1 || f.nth & 1 ? 1 : 0] : f.move.pose; };
  function attack(f, t) {
    const m = f.move, key = EP.vurusPozu(f), q = A[key] || A.jab, mt = f.mt, i0 = idle(f.id, t), bas = m.air || f.y > 30 ? air : key === 'cpunch' || key === 'sweep' ? crouch : i0;
    if (key === 'meteor') { if (mt < 10) return mix(i0, q[0], out(mt / 10)); if (mt < m.s - 2) return P({}, fall); }
    if (mt <= m.s) {
      const k = mt / Math.max(1, m.s), w = m.s > 8 ? 0.62 : 0.5; if (k < w) return mix(bas, q[0], out(k / w)); const z = (k - w) / (1 - w), c = mix(q[0], q[1], z * z * z);
      if (m.s > 12) c.px += S(mt * 1.9) * 0.006; return c; }
    if (mt <= m.s + m.a) { const c = P({}, q[1]), k = (mt - m.s) / m.a; if (m.a > 5) { const w = S(mt * 0.9) * 0.012; c.Rx += w; c.Ry += w; if (key === 'dash') { c.cw += S(mt * 0.5) * 4; } if (key === 'beam' || key === 'charge') { c.px -= 0.03 * k; c.cl -= 2 * S(mt * 1.7); } } return c; }
    const k = (mt - m.s - m.a) / m.r, c = mix(q[1], bas, ease(cl((k - 0.22) / 0.78))); // vuruşun devamı kısa süre asılı kalır
    return c;
  }
  function grabbing(f, t) {
    const G = f.move.grab, h = G.dur / G.hits, k = (f.t % h) / h, c = P({}, A.grab[1]);
    if (G.lift) { const u = cl(f.t / G.dur); c.Ly += 0.45 * u; c.Ry += 0.45 * u; c.cl -= 24 * u; c.hl -= 20 * u; c.py += 0.06 * u; return c; }
    if (k < 0.55) { c.Rx = 0.54 - 0.62 * ease(k / 0.55); c.Rc = 1; c.cw = 62 - 36 * (k / 0.55); return c; } const z = out(cl((k - 0.55) / 0.4)); c.Rx = -0.08 + 0.7 * z; c.Ry = 0.1; c.Rc = 1; c.Rr = 80; c.cw = 26 + 90 * z; c.pw = 46 + 34 * z; c.cl = 20 + 8 * z; void t; return c;
  }
  EP.POSE_KEYS = K; EP.mixPose = mix; EP.poses = Object.assign({ stance: base }, N); EP.attackPoses = A;
})(globalThis);
