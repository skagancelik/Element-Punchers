// Arenalar: her katman bir kez çizilir, maç boyunca yalnızca kaydırılır.
(function (g) {
  const EP = (g.EP = g.EP || {});
  const { ball, poly, rr, line } = EP.draw, INK = EP.INK, TAU = Math.PI * 2, GY = (EP.GROUND = 440), S = Math.sin;
  const W = 1240;
  const rnd = (n) => { const x = S(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const grad = (c, y0, y1, a) => { const q = c.createLinearGradient(0, y0, 0, y1); a.forEach((k, i) => q.addColorStop(i / (a.length - 1), k)); return q; };

  function flask(c, x, y, k, col, kind) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.beginPath();
    if (kind) { c.moveTo(-9, -80); c.lineTo(-9, -48); c.lineTo(-36, 0); c.lineTo(36, 0); c.lineTo(9, -48); c.lineTo(9, -80); } else { c.moveTo(-10, -84); c.lineTo(-10, -60); c.arc(0, -31, 31, -1.9, -1.24 + 0, true); c.lineTo(10, -84); }
    c.closePath(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
    c.save(); c.clip(); c.fillStyle = col; c.fillRect(-40, -36, 80, 40); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-40, -36, 80, 5); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-14 + i * 10, -10 - (i % 3) * 8, 3, 0, TAU); c.fill(); } c.restore();
    c.lineWidth = 4 / k; c.strokeStyle = INK; c.stroke(); line(c, [[-14, -84], [14, -84]], INK, 6); c.restore();
  }

  const stages = [
    { name: 'Laboratuvar',
      back(c) {
        c.fillStyle = grad(c, 0, GY, ['#58d3cf', '#a5efe0']); c.fillRect(0, 0, W, 540);
        c.fillStyle = 'rgba(255,255,255,.2)'; for (let x = 0; x < W; x += 74) for (let y = (x / 74) % 2 ? 0 : 37; y < 420; y += 74) c.fillRect(x + 3, y + 3, 68, 68);
        // dev periyodik tablo
        rr(c, 330, 62, 470, 232, 14, '#fff7e6', 5); let n = 0;
        const cols = ['#ff8fb1', '#ffd166', '#7cc9ff', '#c8e05a', '#b79bff', '#ff9d6e', '#7ee0c3'];
        for (let r = 0; r < 7; r++) for (let q = 0; q < 18; q++) {
          if ((r === 0 && q > 0 && q < 17) || (r < 3 && r > 0 && q > 1 && q < 12)) continue;
          c.fillStyle = cols[(q < 2 ? q : q > 16 ? 6 : q > 11 ? 2 + (q % 3) : 5)]; c.fillRect(347 + q * 24.4, 80 + r * 28.6, 21, 25); n++;
        }
        for (const x of [70, 900]) { // pencere
          rr(c, x, 60, 190, 190, 16, '#fff', 5); c.save(); c.beginPath(); c.roundRect(x + 12, 72, 166, 166, 8); c.clip(); c.fillStyle = grad(c, 70, 240, ['#6bb8ff', '#d6f1ff']); c.fillRect(x, 60, 190, 190); c.fillStyle = '#fff'; for (const [a, b, r] of [[50, 120, 20], [76, 110, 26], [104, 122, 19]]) { c.beginPath(); c.arc(x + a, b + 20, r, 0, TAU); c.fill(); } c.fillStyle = '#6fd37a'; c.beginPath(); c.arc(x + 130, 290, 86, 0, TAU); c.arc(x + 30, 300, 80, 0, TAU); c.fill(); c.restore(); line(c, [[x + 95, 72], [x + 95, 238]], '#fff', 9);
        }
      },
      mid(c) {
        rr(c, -20, 332, W + 40, 130, 0, '#ff9d6e', 5); c.fillStyle = '#ffb98f'; c.fillRect(-20, 335, W + 40, 16);
        for (let x = 20; x < W; x += 170) { rr(c, x, 366, 140, 60, 10, '#ffc7a3', 4); ball(c, x + 70, 396, 6, '#fff', 3); }
        const L = [[60, '#ff5d8a', 1, 1.05], [165, '#7a6bff', 0, 0.9], [262, '#4fd65f', 1, 0.75], [470, '#ffb020', 0, 1.2], [585, '#39b9ff', 1, 0.9], [760, '#ff5a5a', 0, 0.85], [850, '#c86bff', 1, 1.15], [1010, '#28c9a4', 0, 1.05], [1130, '#ff8f2e', 1, 0.9]];
        for (const [x, col, k, s] of L) flask(c, x, 334, s, col, k);
        rr(c, 330, 268, 60, 66, 6, '#7a56d8', 4); rr(c, 338, 276, 44, 30, 4, '#c9f7ff', 3); line(c, [[342, 293], [350, 293], [355, 283], [362, 301], [367, 291], [378, 291]], '#ff3d6e', 3);
      },
      floor(c) { c.fillStyle = grad(c, 410, 540, ['#6a57c9', '#4a3a9c']); c.fillRect(0, 410, W, 140); for (let i = -9; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,0)'; c.beginPath(); const a = i * 74; c.moveTo(a + 60, 412); c.lineTo(a + 134, 412); c.lineTo(620 + (a + 134 - 620) * 1.45, 545); c.lineTo(620 + (a + 60 - 620) * 1.45, 545); c.fill(); } line(c, [[0, 411], [W, 411]], INK, 5); },
      amb: ['#ffffff', 'bubble'] },
    { name: 'Neon Sokağı',
      back(c) {
        c.fillStyle = grad(c, 0, GY, ['#2b1a6b', '#a32d9c', '#ff7b6b']); c.fillRect(0, 0, W, 540);
        c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + rnd(i) * 0.7; c.fillRect(rnd(i + 5) * W, rnd(i + 9) * 230, 3, 3); } c.globalAlpha = 1;
        c.fillStyle = 'rgba(255,240,190,.2)'; c.beginPath(); c.arc(860, 130, 88, 0, TAU); c.fill(); ball(c, 860, 130, 62, '#fff0b8', 0); c.fillStyle = '#f2d98a'; for (const [x, y, r] of [[840, 112, 12], [880, 146, 16], [872, 100, 7]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
        for (let i = 0; i < 17; i++) { const x = i * 78 - 20, h = 130 + rnd(i + 2) * 170; c.fillStyle = '#4a2487'; c.fillRect(x, 420 - h, 70, h); c.fillStyle = '#ffd98a'; for (let a = 0; a < 3; a++) for (let b = 0; b < h / 26 - 1; b++) if (rnd(i * 9 + a * 3 + b) > 0.45) c.fillRect(x + 11 + a * 19, 430 - h + b * 26, 10, 13); }
      },
      mid(c) {
        const cols = ['#5a2a9e', '#2f4bb8', '#8c2f8f', '#26728f'], sg = [['Ne', '#ff6a3d'], ['BAĞ KAFE', '#5ff0ff'], ['AÇIK', '#ff5fa8'], ['H₂O BAR', '#7dff9a'], ['Ar', '#c79bff'], ['TUZ', '#ffe14d']];
        for (let i = 0; i < 6; i++) {
          const x = i * 212 - 8, h = 220 + (i % 3) * 40; rr(c, x, 430 - h, 196, h + 20, 8, cols[i % 4], 5); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 160, 434 - h, 33, h);
          for (let a = 0; a < 3; a++) rr(c, x + 18 + a * 48, 446 - h, 34, 34, 5, (a + i) % 2 ? '#ffd98a' : '#372066', 3);
          rr(c, x + 24, 350, 90, 84, 6, '#ffe9b0', 4); rr(c, x + 126, 340, 44, 94, 5, '#2b1650', 4); for (let a = 0; a < 6; a++) { c.fillStyle = a % 2 ? '#fff' : '#ff5d6c'; c.fillRect(x + 16 + a * 17.6, 332, 17.6, 20); } c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x + 16, 332, 105.6, 20);
          const [t, k] = sg[i]; const w = 40 + t.length * 17; rr(c, x + 98 - w / 2, 500 - h, w, 48, 12, '#1a0d33', 4); c.shadowColor = k; c.shadowBlur = 16; c.strokeStyle = k; c.lineWidth = 4; c.beginPath(); c.roundRect(x + 104 - w / 2, 506 - h, w - 12, 36, 8); c.stroke(); EP.text(c, t, x + 98, 526 - h, 24, k); c.shadowBlur = 0;
        }
      },
      floor(c) { c.fillStyle = grad(c, 410, 540, ['#3b2a78', '#1d1245']); c.fillRect(0, 410, W, 140); for (const [x, k] of [[90, '#ff6a3d'], [310, '#5ff0ff'], [520, '#ff5fa8'], [735, '#7dff9a'], [945, '#c79bff'], [1160, '#ffe14d']]) { c.fillStyle = k; c.globalAlpha = 0.2; c.beginPath(); c.ellipse(x, 470, 92, 26, 0, 0, TAU); c.fill(); c.globalAlpha = 0.5; for (let i = 0; i < 4; i++) c.fillRect(x - 40 + i * 9, 430 + i * 15, 70 - i * 12, 3); } c.globalAlpha = 1; line(c, [[0, 411], [W, 411]], INK, 5); },
      amb: ['#ffd98a', 'spark'] },
    { name: 'Tuz Gölü',
      back(c) {
        c.fillStyle = grad(c, 0, 360, ['#5ec8ff', '#ffd3ea', '#ffe9c9']); c.fillRect(0, 0, W, 540);
        ball(c, 260, 110, 46, '#ffe14d', 0); c.fillStyle = 'rgba(255,225,77,.3)'; c.beginPath(); c.arc(260, 110, 66, 0, TAU); c.fill();
        c.fillStyle = '#fff'; for (const [x, y, k] of [[480, 90, 1.2], [820, 140, 1], [1060, 70, 1.3], [90, 190, 0.8]]) for (const [a, b, r] of [[-34, 6, 18], [-8, -6, 26], [24, 2, 20], [44, 9, 12]]) { c.beginPath(); c.arc(x + a * k, y + b * k, r * k, 0, TAU); c.fill(); }
        c.fillStyle = '#b78fe0'; for (let i = 0; i < 8; i++) { c.beginPath(); const x = i * 175 - 40, h = 70 + rnd(i) * 70; c.moveTo(x - 130, 322); c.quadraticCurveTo(x, 322 - h * 2, x + 130, 322); c.fill(); }
        c.fillStyle = grad(c, 318, 420, ['#ff9ec4', '#ff7fae']); c.fillRect(0, 318, W, 120); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 60; i++) c.fillRect(rnd(i) * W, 326 + rnd(i + 40) * 74, 26 + rnd(i + 7) * 40, 3);
      },
      mid(c) {
        const cubeAt = (x, y, s, tilt) => { c.save(); c.translate(x, y); c.rotate(tilt || 0); poly(c, [[0, -s], [s * 0.32, -s * 1.28], [s * 1.32, -s * 1.28], [s, -s]], '#fff', 4); poly(c, [[s, -s], [s * 1.32, -s * 1.28], [s * 1.32, -s * 0.28], [s, 0]], '#cfe0f5', 4); rr(c, 0, -s, s, s, 3, '#f1f7ff', 4); c.restore(); };
        for (const a of [[40, 424, 90], [120, 424, 56], [72, 334, 50, -0.08], [420, 424, 44], [474, 424, 30, 0.1], [690, 424, 60], [930, 424, 104], [1040, 424, 64], [956, 320, 58, 0.06], [1130, 424, 40]]) cubeAt(...a);
        for (const x of [320, 800]) { line(c, [[x, 426], [x, 268]], INK, 13); line(c, [[x, 426], [x, 268]], '#fff', 6); c.beginPath(); c.moveTo(x - 82, 284); c.quadraticCurveTo(x, 196, x + 82, 284); c.closePath(); EP.draw.shape(c, '#ff5d6c', 4); c.beginPath(); c.moveTo(x - 30, 284); c.quadraticCurveTo(x - 14, 238, x, 240); c.quadraticCurveTo(x + 14, 238, x + 30, 284); c.closePath(); EP.draw.shape(c, '#fff', 4); }
        for (const [x, k] of [[590, 1], [640, 0.8]]) { c.save(); c.translate(x, 424); c.scale(k, k); line(c, [[0, 0], [0, -52]], '#e2557f', 5); line(c, [[10, 0], [4, -24], [4, -52]], '#e2557f', 5); c.beginPath(); c.ellipse(4, -64, 26, 17, 0.1, 0, TAU); EP.draw.shape(c, '#ff9ec4', 4); line(c, [[24, -70], [36, -88], [26, -104], [38, -112]], INK, 13); line(c, [[24, -70], [36, -88], [26, -104], [38, -112]], '#ff9ec4', 7); poly(c, [[42, -114], [54, -106], [44, -106]], INK, 1); c.restore(); }
      },
      floor(c) { c.fillStyle = grad(c, 410, 540, ['#fff6fb', '#f3cfe6']); c.fillRect(0, 410, W, 140); c.strokeStyle = 'rgba(200,130,180,.45)'; c.lineWidth = 3; for (let i = 0; i < 30; i++) { const x = (i % 15) * 88 + (i > 14 ? 44 : 0), y = i > 14 ? 500 : 446; c.beginPath(); for (let a = 0; a < 7; a++) c.lineTo(x + Math.cos((a * TAU) / 6) * 48, y + S((a * TAU) / 6) * 20); c.stroke(); } line(c, [[0, 411], [W, 411]], INK, 5); },
      amb: ['#ffffff', 'cube'] },
  ];
  EP.stages = stages;

  EP.buildStage = function (i, scale) {
    const st = stages[i], mk = (fn) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(W * scale); cv.height = Math.ceil(550 * scale); const c = cv.getContext('2d'); c.scale(scale, scale); fn.call(st, c); return cv; };
    return { i, amb: st.amb, L: [[mk(st.back), 0.35], [mk(st.mid), 0.72], [mk(st.floor), 1]] };
  };
  // cam: {x, z}; dünya koordinatında çizer (çağıran zaten ölçekledi)
  EP.drawStage = function (c, b, cam, t) {
    for (const [cv, k] of b.L) c.drawImage(cv, cam.x * (1 - k), 0, W, 550);
    // seyirci atomlar
    for (let i = 0; i < 15; i++) {
      const x = 30 + i * 86, y = 412 - Math.abs(S(t / (11 + (i % 4)) + i * 1.7)) * 13, col = ['#ff8fb1', '#ffd166', '#7cc9ff', '#c8e05a', '#b79bff'][i % 5];
      c.beginPath(); c.arc(x, y, 14, Math.PI, 0); c.lineTo(x + 14, 412); c.lineTo(x - 14, 412); c.closePath(); EP.draw.shape(c, col, 3);
      c.fillStyle = INK; c.fillRect(x - 6, y - 4, 3.4, 5); c.fillRect(x + 3, y - 4, 3.4, 5);
    }
    c.fillStyle = b.amb[0];
    for (let i = 0; i < 14; i++) {
      const q = (t * (0.4 + rnd(i) * 0.5) + i * 90) % 430, x = rnd(i + 3) * W + S(t / 40 + i) * 14, y = 420 - q; c.globalAlpha = 0.55 * (1 - q / 430);
      if (b.amb[1] === 'cube') { c.save(); c.translate(x, y); c.rotate(t / 60 + i); c.fillRect(-4, -4, 8, 8); c.restore(); } else { c.beginPath(); c.arc(x, y, b.amb[1] === 'bubble' ? 5 : 2.5, 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1;
  };
})(globalThis);
