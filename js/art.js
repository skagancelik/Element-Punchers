// Dövüşçü çizimleri: gövde + havada duran eller ve ayaklar (kukla mantığı).
(function (g) {
  const EP = (g.EP = g.EP || {});
  const INK = (EP.INK = '#221640'), PI = Math.PI, TAU = PI * 2;
  const S = Math.sin, lerp = (a, b, t) => a + (b - a) * t, cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const out = (t) => 1 - (1 - t) * (1 - t);

  function shape(c, fill, lw) { c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 4; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
  function ball(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); shape(c, fill, lw); }
  function shine(c, x, y, r) { c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(x, y, r, r * 0.55, -0.7, 0, TAU); c.fill(); }
  function poly(c, pts, fill, lw) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); shape(c, fill, lw); }
  function rr(c, x, y, w, h, r, fill, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); shape(c, fill, lw); }
  function line(c, pts, col, lw) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
  EP.draw = { shape, ball, shine, poly, rr, line };

  // yüz: e = n (normal), a (kızgın), o (acı), h (mutlu), s (üzgün)
  function face(c, x, y, k, e, blink, dark) {
    const gap = 11 * k, w = 8.5 * k, h = 11 * k, ink = dark || INK;
    for (const d of [-1, 1]) {
      const ex = x + d * gap;
      if (e === 'o') { line(c, [[ex - 6 * k, y - 6 * k], [ex + 5 * k, y], [ex - 6 * k, y + 6 * k]].map((p) => (d > 0 ? [2 * ex - p[0], p[1]] : p)), ink, 4 * k); continue; }
      if (e === 'h' || blink) { c.beginPath(); c.arc(ex, y + (e === 'h' ? 3 : 0) * k, 7 * k, PI * 1.1, PI * 1.9); c.strokeStyle = ink; c.lineWidth = 4 * k; c.lineCap = 'round'; c.stroke(); continue; }
      c.beginPath(); c.ellipse(ex, y, w, h, 0, 0, TAU); shape(c, '#fff', 2.5 * k);
      c.fillStyle = ink; c.beginPath(); c.ellipse(ex + 3 * k, y + 1 * k, 4.6 * k, 6.4 * k, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 4.6 * k, y - 2 * k, 1.9 * k, 0, TAU); c.fill();
      if (e === 'a') line(c, [[ex - 9 * k, y - (d < 0 ? 15 : 9) * k], [ex + 9 * k, y - (d < 0 ? 9 : 15) * k]], ink, 5 * k);
      if (e === 's') line(c, [[ex - 7 * k, y - (d < 0 ? 11 : 15) * k], [ex + 7 * k, y - (d < 0 ? 15 : 11) * k]], ink, 4 * k);
    }
    const my = y + 16 * k;
    c.beginPath();
    if (e === 'h') { c.arc(x + 1, my - 2 * k, 8 * k, 0, PI); c.closePath(); shape(c, '#c2304f', 3 * k); }
    else if (e === 'o') { c.ellipse(x, my + 3 * k, 5 * k, 7 * k, 0, 0, TAU); shape(c, '#c2304f', 3 * k); }
    else if (e === 'a') { c.roundRect(x - 8 * k, my - 4 * k, 16 * k, 8 * k, 3 * k); shape(c, '#fff', 3 * k); }
    else { c.arc(x + 1, my + (e === 's' ? 5 : -5) * k, 6 * k, e === 's' ? PI * 1.15 : PI * 0.15, e === 's' ? PI * 1.85 : PI * 0.85); c.strokeStyle = ink; c.lineWidth = 3.2 * k; c.lineCap = 'round'; c.stroke(); }
    c.fillStyle = 'rgba(255,80,110,.35)'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 20 * k, y + 11 * k, 5 * k, 3.4 * k, 0, 0, TAU); c.fill(); }
  }
  EP.face = face;

  function text(c, s, x, y, size, fill, flip, stroke) {
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    c.font = `800 ${size}px "Baloo 2", "Trebuchet MS", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (stroke) { c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = stroke; c.strokeText(s, 0, 0); }
    c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
  }
  EP.text = text;

  // Gövdeler: (0,0) gövdenin ortası, yarıçap yaklaşık 36
  const body = {
    H(c, p, t, e, b) {
      for (const [a, r] of [[-0.5, 15], [0.1, 20], [0.7, 14]]) { c.save(); c.translate(-6, -26); c.rotate(a - 0.5 + S(t / 6 + a) * 0.12); c.beginPath(); c.moveTo(-9, 6); c.quadraticCurveTo(-7, -r, 0, -r - 10); c.quadraticCurveTo(9, -r, 9, 6); shape(c, p[1]); c.restore(); }
      ball(c, 0, 0, 33, p[0]); c.save(); c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.clip(); c.fillStyle = p[1]; c.globalAlpha = 0.35; c.beginPath(); c.arc(-16, 18, 34, 0, TAU); c.fill(); c.restore();
      shine(c, -10, -20, 9); face(c, 7, -3, 1, e, b);
    },
    He(c, p, t, e, b) {
      line(c, [[0, 34], [S(t / 12) * 6, 44], [-S(t / 12) * 5, 52]], INK, 3);
      poly(c, [[-7, 40], [7, 40], [0, 31]], p[1], 3);
      c.beginPath(); c.moveTo(0, 36); c.bezierCurveTo(-52, 12, -40, -42, 0, -42); c.bezierCurveTo(40, -42, 52, 12, 0, 36); shape(c, p[0]);
      shine(c, -18, -23, 10); face(c, 7, -7, 1, e, b);
      c.beginPath(); c.arc(19, -7, 13, 0, TAU); c.strokeStyle = '#7a4a12'; c.lineWidth = 3.5; c.stroke(); line(c, [[31, -2], [35, 14]], '#7a4a12', 2);
      line(c, [[-2, 7], [7, 4], [16, 7]], INK, 4);
      c.save(); c.translate(-6, -42); c.rotate(-0.12); rr(c, -21, -5, 42, 7, 3, '#35205e'); rr(c, -14, -27, 28, 24, 3, '#35205e'); c.fillStyle = '#ff5d6c'; c.fillRect(-12, -11, 24, 5); c.restore();
      poly(c, [[0, 34], [-14, 27], [-14, 42]], '#ff5d6c', 3); poly(c, [[0, 34], [14, 27], [14, 42]], '#ff5d6c', 3);
    },
    C(c, p, t, e, b, o) {
      const d = o.diamond, m = d ? '#a9ecff' : p[0], dk = d ? '#5cc4ec' : p[1], li = d ? '#f2fdff' : p[2];
      const P = [[-30, -22], [-10, -37], [18, -35], [36, -14], [34, 14], [14, 34], [-16, 34], [-36, 12]];
      poly(c, P, m, 0); poly(c, [P[7], P[6], P[5], [-6, 12]], dk, 0); poly(c, [P[0], P[1], [-8, -14]], li, 0); poly(c, [P[4], P[5], [10, 16]], dk, 0); poly(c, P, 'rgba(0,0,0,0)');
      c.fillStyle = '#e8384f'; c.beginPath(); c.moveTo(-33, -17); c.quadraticCurveTo(0, -27, 34, -18); c.lineTo(36, -9); c.quadraticCurveTo(0, -18, -34, -8); c.closePath(); shape(c, '#ff4d5e', 3);
      for (const k of [0, 1]) line(c, [[-33, -13], [-48, -16 + k * 11 + S(t / 7 + k) * 4], [-60, -12 + k * 13 + S(t / 7 + k + 1) * 6]], INK, 9), line(c, [[-33, -13], [-48, -16 + k * 11 + S(t / 7 + k) * 4], [-60, -12 + k * 13 + S(t / 7 + k + 1) * 6]], '#ff4d5e', 4);
      face(c, 8, 1, 1, e, b);
    },
    O(c, p, t, e, b, o) {
      const w = S(t / 14) * 3, e2 = e === 'n' ? 'a' : e === 'a' ? 'n' : e;
      if (o.f && o.f.ozone) { ball(c, -8, -52 + w, 19, '#b8c9ff'); shine(c, -14, -60 + w, 5); face(c, -5, -53 + w, 0.55, 'h', b); }
      ball(c, -17, -13 - w, 25, p[0]); shine(c, -26, -27 - w, 7); face(c, -15, -14 - w, 0.72, e2, S(t / 23) > 0.97);
      ball(c, 11, 9 + w, 27, p[0]); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(16, 15 + w, 18, 0, TAU); c.fill(); shine(c, 0, -6 + w, 7); face(c, 15, 7 + w, 0.8, e, b);
      c.beginPath(); c.arc(-34, 14, 6, 0, TAU); shape(c, p[2], 3);
    },
    Cl(c, p, t, e, b) {
      const P = [[-26, 10, 19], [-22, -14, 19], [0, -26, 21], [23, -13, 19], [26, 11, 19], [0, 20, 22]];
      c.fillStyle = INK; for (const q of P) { c.beginPath(); c.arc(q[0], q[1] + S(t / 15 + q[0]) * 1.5, q[2] + 4, 0, TAU); c.fill(); }
      c.fillStyle = p[0]; for (const q of P) { c.beginPath(); c.arc(q[0], q[1] + S(t / 15 + q[0]) * 1.5, q[2], 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill();
      c.fillStyle = p[2]; for (const q of [[-18, -20, 8], [2, -34, 8]]) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); }
      face(c, 8, -4, 1, e === 'n' ? 'a' : e, b);
      c.save(); c.translate(-8, -42); poly(c, [[-22, 6], [22, 6], [15, -12], [-15, -12]], '#fff', 3); c.fillStyle = '#3f7d4e'; c.fillRect(-4, -9, 8, 12); c.fillRect(-8, -6, 16, 5); c.restore();
    },
    Na(c, p, t, e, b, o) {
      const j = o.f && o.f.st === 'charge' ? S(t * 1.7) * 2.5 : 0, sag = S(t / 16) * 2;
      c.beginPath(); c.moveTo(-30 + j, -26); c.quadraticCurveTo(0, -38 + sag, 31 + j, -27); c.quadraticCurveTo(39, 4, 36, 30); c.quadraticCurveTo(18, 38, 2, 33); c.quadraticCurveTo(-20, 41, -36, 31); c.quadraticCurveTo(-39, 0, -30 + j, -26); shape(c, p[0]);
      c.fillStyle = p[1]; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(-34, 30); c.quadraticCurveTo(-37, 2, -29, -22); c.quadraticCurveTo(-20, 8, -14, 34); c.closePath(); c.fill(); c.globalAlpha = 1;
      shine(c, -14, -21, 8); face(c, 8, 1, 1, e, b);
      // duş bonesi
      c.beginPath(); c.moveTo(-31, -22); c.bezierCurveTo(-34, -58, 32, -60, 32, -23); c.quadraticCurveTo(0, -34, -31, -22); shape(c, '#ffc928'); for (const q of [[-14, -38], [4, -45], [19, -35]]) { c.fillStyle = '#fff3b8'; c.beginPath(); c.arc(q[0], q[1], 4, 0, TAU); c.fill(); }
    },
    Fe(c, p, t, e, b, o) {
      rr(c, -39, -34, 78, 70, 13, p[0]); c.fillStyle = p[1]; c.globalAlpha = 0.6; c.beginPath(); c.roundRect(-37, 12, 74, 22, 10); c.fill(); c.globalAlpha = 1;
      c.fillStyle = p[2]; c.beginPath(); c.roundRect(-31, -29, 44, 7, 4); c.fill();
      if (o.f && o.f.armor) { c.fillStyle = 'rgba(255,120,40,.45)'; c.beginPath(); c.roundRect(-39, -34, 78, 70, 13); c.fill(); }
      for (const q of [[-30, -19], [-30, 26], [30, 26]]) { ball(c, q[0], q[1], 4, p[2], 2); }
      face(c, 8, -7, 1, e, b);
      c.beginPath(); c.moveTo(8, 7); c.bezierCurveTo(20, -1, 31, 5, 38, -4); c.bezierCurveTo(38, 17, 20, 21, 8, 13); c.bezierCurveTo(-4, 21, -22, 17, -22, -4); c.bezierCurveTo(-15, 5, -4, -1, 8, 7); shape(c, '#5b2c1b', 3);
      c.save(); c.translate(0, 34); c.fillStyle = '#c4562f'; c.fillRect(-37, -8, 74, 9); rr(c, -9, -11, 18, 14, 3, '#ffd166', 3); c.restore();
    },
    Ne(c, p, t, e, b, o) {
      const st = o.f ? o.f.stored / 100 : 0.3, fl = S(t / 3) > 0.96 ? 0.6 : 1, off = o.off;
      const col = off ? '#6b4a5a' : p[2];
      if (!off) { const R = 72 + st * 26 + S(t / 9) * 2, q = c.createRadialGradient(0, 0, 28, 0, 0, R); q.addColorStop(0, p[2] + 'cc'); q.addColorStop(1, p[2] + '00'); c.save(); c.globalAlpha *= (0.45 + st * 0.5) * fl; c.fillStyle = q; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore(); }
      rr(c, -36, -36, 72, 72, 19, p[0]);
      const tube = (w, s) => { c.beginPath(); c.roundRect(-29, -29, 58, 58, 13); c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
      tube(7, col); if (!off) tube(2.5, '#fff1e6');
      if (e === 'o') face(c, 5, -4, 0.95, e, 0, '#ffd9c7');
      else {
        c.beginPath(); c.moveTo(-17, -15); c.lineTo(28, -15); c.quadraticCurveTo(27, 3, 16, 3); c.quadraticCurveTo(8, 3, 6, -7); c.quadraticCurveTo(3, 3, -6, 3); c.quadraticCurveTo(-16, 3, -17, -15); shape(c, '#120a1e', 3); line(c, [[-10, -10], [-5, -3]], '#8f7bd0', 3); line(c, [[14, -10], [19, -3]], '#8f7bd0', 3);
        if (e === 'h') { c.beginPath(); c.arc(6, 8, 8, 0, PI); c.closePath(); shape(c, '#fff', 2); } else line(c, e === 'a' ? [[-3, 13], [14, 13]] : [[0, 13], [9, 14], [15, 10]], col, 4);
      }
      line(c, [[-20, -38], [-26, -52]], INK, 5); line(c, [[20, -38], [26, -52]], INK, 5);
    },
  };

  // Poz hesaplama. h: el, f: ayak (ön/arka), r: tüm gövde dönüşü
  function base(t, amp) {
    const b = S(t / 9) * (amp ?? 2.5);
    return { x: 0, y: -62 + b, lean: 0, sx: 1, sy: 1 + b * 0.006, hf: [36, -58 + b * 1.4], hb: [-22, -46 - b], ff: [17, -7], fb: [-17, -7], r: 0, e: 'n', gs: 1 };
  }
  function pose(f, t) {
    const p = base(t + f.i * 20), q = f.t;
    const air = (r) => { p.ff = [20, -20]; p.fb = [-14, -10]; p.r = r || 0; };
    switch (f.st) {
      case 'walk': { const s = (f.x * f.face) / 17; p.ff = [S(s) * 21, -7 - Math.max(0, Math.cos(s)) * 11]; p.fb = [-S(s) * 21, -7 - Math.max(0, -Math.cos(s)) * 11]; p.y -= Math.abs(S(s)) * 4; p.lean = 0.09 * Math.sign(f.vx * f.face); p.hf[0] -= S(s) * 6; p.hb[0] += S(s) * 6; break; }
      case 'crouch': p.y = -42; p.sy = 0.84; p.sx = 1.12; p.hf = [34, -40]; p.hb = [-20, -30]; p.ff = [23, -7]; p.fb = [-23, -7]; break;
      case 'jump': p.lean = f.vx * f.face * 0.02; p.sy = 1 + Math.min(0.14, Math.abs(f.vy) * 0.012); p.sx = 2 - p.sy; p.ff = [14, -26]; p.fb = [-14, -16]; p.hf = [38, -78]; p.hb = [-34, -72]; if (f.float) { p.hf = [22, -118]; p.hb = [-14, -116]; p.e = 'h'; } break;
      case 'block': p.x = -7; p.lean = -0.14; p.hf = [27, -72]; p.hb = [20, -52]; p.e = 'a'; p.gs = 1.1; p.ff = [22, -7]; p.fb = [-26, -7]; break;
      case 'hit': p.lean = -0.38; p.x = -9; p.hf = [20, -92]; p.hb = [-40, -80]; p.e = 'o'; p.sx = 0.93; p.sy = 1.06; break;
      case 'broken': p.lean = S(t / 5) * 0.2; p.hf = [24, -30]; p.hb = [-26, -30]; p.e = 'o'; p.stars = 1; break;
      case 'held': p.lean = S(t / 2) * 0.16; p.e = 'o'; p.hf = [26, -96]; p.hb = [-26, -96]; p.ff = [14 + S(t / 2) * 7, -12]; p.fb = [-14 + S(t / 2) * 7, -12]; break;
      case 'launched': air(-0.5 - Math.min(1.1, q * 0.05)); p.e = 'o'; p.hf = [34, -86]; p.hb = [-34, -84]; break;
      case 'down': case 'ko': p.r = -PI / 2; p.y = -56; p.e = 'o'; p.hf = [-20, -108]; p.hb = [-8, -20]; p.ff = [-8, -4]; p.fb = [10, 0]; p.lie = 1; p.stars = f.st === 'ko'; break;
      case 'getup': { const k = cl(q / 14); p.r = (-PI / 2) * (1 - k); p.y = lerp(-50, -58, k); p.lie = 1 - k; break; }
      case 'win': { const j = Math.abs(S(q / 9)) * 22; p.y -= j; p.hf = [30, -116 - j]; p.hb = [-30, -112 - j]; p.ff[1] -= j; p.fb[1] -= j; p.e = 'h'; break; }
      case 'sad': p.e = 's'; p.y = -56; p.hf = [20, -28]; p.hb = [-20, -28]; break;
      case 'charge': p.y = -52 + S(t * 1.9) * 1.6; p.lean = -0.12; p.hf = [-24, -56]; p.hb = [-34, -44]; p.e = 'a'; p.sx = 1.1; p.sy = 0.9; p.shake = f.charge / 50; break;
      case 'grab': case 'lock': { p.e = 'a'; const n = S(t / 2.2); p.hf = [50, -68 + n * 14]; p.hb = [44, -48 - n * 14]; p.lean = 0.16; p.x = 5; break; }
      case 'attack': attackPose(p, f, t); break;
    }
    return p;
  }
  function attackPose(p, f, t) {
    const m = f.move, w = cl(f.mt / (m.s + 1)), on = f.mt > m.s, a = on ? cl((f.mt - m.s) / Math.max(1, m.a)) : 0, rc = cl((f.mt - m.s - m.a) / m.r);
    // k: 0 hazırlık, 1 tam uzanma, sonra geri dönüş
    const k = on ? 1 - rc * rc : 0, u = on ? 0 : out(w), mix = (p0, wi, hi) => [lerp(lerp(p0[0], wi[0], u), hi[0], k), lerp(lerp(p0[1], wi[1], u), hi[1], k)];
    p.e = 'a';
    const H = p.hf, B = p.hb, F = p.ff, R = p.fb;
    switch (m.pose) {
      case 'punch': case 'apunch': p.hf = mix(H, [6, -62], [78, -68]); p.lean = lerp(-0.1 * u, 0.2, k); p.x = 8 * k; if (m.air) { p.ff = [6, -26]; p.fb = [-18, -20]; } if (k > 0.5) p.gs = 1.35; break;
      case 'cpunch': p.y = -42; p.sy = 0.84; p.sx = 1.12; p.hf = mix([34, -40], [4, -38], [74, -34]); p.ff = [23, -7]; p.fb = [-23, -7]; if (k > 0.5) p.gs = 1.3; break;
      case 'kick': p.ff = mix(F, [4, -36], [90, -58]); p.lean = lerp(0, -0.28, Math.max(u, k)); p.x = -6 * k; p.fs = 1 + k * 0.4; break;
      case 'akick': p.ff = mix(F, [6, -30], [66, -8]); p.fb = [-14, -32]; p.lean = -0.2; p.fs = 1 + k * 0.4; break;
      case 'sweep': p.y = -40; p.sy = 0.82; p.sx = 1.14; p.ff = mix([20, -7], [-6, -10], [92, -9]); p.lean = -0.2 * k; p.hf = [10, -14]; p.hb = [-32, -16]; p.fs = 1 + k * 0.35; break;
      case 'slam': case 'anvil': p.hf = mix(H, [-6, -124], [74, -46]); p.hb = mix(B, [-20, -120], [62, -34]); p.lean = lerp(-0.26 * u, 0.36, k); p.y -= 10 * u; p.gs = 1 + 0.55 * Math.max(u, k); p.x = 9 * k; break;
      case 'upper': case 'head': p.hf = m.pose === 'head' ? mix(H, [20, -30], [26, -40]) : mix(H, [18, -26], [34, -136]); p.y += 12 * u - 14 * k; p.sy = 1 - 0.14 * u + 0.12 * k; p.lean = 0.12 * k; if (m.pose !== 'head') p.gs = 1 + 0.6 * k; p.ff = [12, -7 - 8 * k]; break;
      case 'cast': case 'beam': p.hf = mix(H, [-14, -54], [62, -66]); p.hb = mix(B, [-24, -48], [54, -50]); p.lean = lerp(-0.16 * u, 0.16, k); p.gs = 1 + 0.2 * k; break;
      case 'grab': case 'magnet': p.hf = mix(H, [14, -92], [66, -72]); p.hb = mix(B, [6, -28], [62, -40]); p.lean = 0.18 * k; p.x = 8 * k; break;
      case 'dash': p.r = 0.55 * Math.max(u * 0.4, k); p.hf = mix(H, [-10, -50], [64, -70]); p.hb = [-34, -56]; p.ff = [-18, -12]; p.fb = [-32, -20]; p.gs = 1 + 0.4 * k; break;
      case 'slide': p.r = -0.5 * k; p.y = lerp(-60, -38, Math.max(u, k)); p.ff = mix(F, [10, -8], [58, -9]); p.fb = [30 * k, -6]; p.hf = [2, -66]; p.hb = [-40, -26]; p.fs = 1.2; break;
      case 'fan': p.hf = mix(H, [-28, -92], [68, -58]); p.lean = lerp(-0.2 * u, 0.24, k); break;
      case 'hop': p.sy = 1 - 0.25 * u + 0.15 * k; p.sx = 2 - p.sy; p.hf = [40, -40]; p.hb = [-40, -40]; p.ff = [16, -6]; p.fb = [-16, -6]; break;
      case 'charge': p.hf = [26 * (1 - k) + 48 * k, -76 - 38 * Math.max(u, k)]; p.hb = [-26 - 22 * k, -76 - 38 * Math.max(u, k)]; p.y -= 7 * u + 7 * k; p.shake = 0.5 * (1 - rc); break;
      case 'forge': p.hf = [18, -96 + S(f.mt / 2) * 28]; p.e = 'a'; break;
      case 'guardpose': p.hf = [30, -74]; p.hb = [22, -50]; p.x = -3; p.e = 'n'; p.lean = -0.08; break;
      case 'blink': p.sx = Math.max(0.08, Math.abs(1 - 2 * cl(f.mt / 13))); break;
      case 'float': p.hf = [16, -118]; p.hb = [-12, -116]; p.e = 'h'; break;
      case 'meteor': if (f.y > 20) { p.r = f.mt * 0.4; p.hf = [22, -80]; p.hb = [-22, -80]; } else if (on) { p.y = -48; p.sy = 0.8 + 0.2 * rc; p.sx = 1.2 - 0.2 * rc; } break;
    }
  }
  EP.pose = pose;

  function glove(c, x, y, r, fill, id) {
    if (id === 'Fe') { rr(c, x - r * 1.05, y - r, r * 2.1, r * 2, 6, fill); return; }
    ball(c, x, y, r, fill); c.beginPath(); c.arc(x - r * 0.1, y + r * 0.1, r * 0.55, 0.3, 1.8); c.strokeStyle = 'rgba(34,22,64,.35)'; c.lineWidth = 3; c.stroke();
  }
  function boot(c, x, y, k, fill, lift) { c.save(); c.translate(x, y); if (lift) c.rotate(-0.9 * lift); c.scale(k, k); c.beginPath(); c.moveTo(-11, 7); c.lineTo(-11, -5); c.quadraticCurveTo(-3, -10, 3, -5); c.quadraticCurveTo(17, -5, 17, 7); c.closePath(); shape(c, fill, 4 / k); c.restore(); }

  // Dövüşçüyü ayak noktası (0,0) olacak biçimde çizer
  EP.drawFighter = function (c, f, t, o) {
    o = o || {};
    const id = f.id, I = EP.info[id], pal = o.alt ? I.alt.pal : I.pal, p = pose(f, t);
    const big = id === 'Fe' ? 1.12 : id === 'H' ? 0.94 : 1;
    c.save(); c.scale(f.face * big, big);
    if (p.shake) c.translate(S(t * 2.3) * 3 * p.shake, 0);
    if (p.lie) c.translate(36 * p.lie, 18 * p.lie);
    if (p.r) { c.translate(0, -56); c.rotate(p.r); c.translate(0, 56); }
    if (f.fluid) { c.globalAlpha = 0.72; c.transform(1, 0, S(t / 6) * 0.12, 1, 0, 0); }
    const lift = p.ff[1] < -30 ? 1 : 0;
    boot(c, p.fb[0], p.fb[1], 1, pal[4]); glove(c, p.hb[0], p.hb[1], 11.5 * Math.min(1.2, p.gs), pal[3], id);
    c.save(); c.translate(p.x, p.y); c.rotate(p.lean); c.scale(p.sx, p.sy);
    const m = f.st === 'attack' && f.move, blink = (t + f.i * 57) % 190 < 7;
    body[id](c, pal, t, o.e || p.e, blink, { f, diamond: m && m.fx === 'diamond', off: o.off || (m && m.fx === 'blink') });
    if (o.alt) altHat(c, id);
    c.restore();
    boot(c, p.ff[0], p.ff[1], p.fs || 1, pal[4], lift);
    if (id === 'Cl') fan(c, p.hf[0] + 9, p.hf[1] - 8, m && m.pose === 'fan' ? 1.7 : 0.8);
    glove(c, p.hf[0], p.hf[1], 13 * p.gs, m && m.fx === 'diamond' ? '#a9ecff' : pal[3], id);
    if (id === 'C' && f.st === 'grab') { glove(c, 30, -96, 12, pal[3]); glove(c, 34, -24, 12, pal[3]); } // dört kol, dört bağ
    if (p.stars) for (let i = 0; i < 4; i++) { const a = t / 9 + (i * TAU) / 4; const sx = p.lie ? -14 : 0, sy = p.lie ? -108 : -112; star(c, sx + Math.cos(a) * 30, sy + S(a) * 9, 7, '#ffe14d'); }
    c.restore();
  };
  function fan(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(0, 8); c.arc(0, 8, 30, -2.1, -0.4); c.closePath(); shape(c, '#ff7f9d', 3 / k); for (const a of [-1.7, -1.25, -0.8]) line(c, [[0, 8], [Math.cos(a) * 28, 8 + S(a) * 28]], '#fff', 2); c.restore(); }
  function altHat(c, id) { // izotop kostümü: fazladan nötronlar rozet gibi durur
    for (const [x, y] of [[-26, 26], [-15, 33]]) { ball(c, x, y, 6.5, '#d7dbe8', 3); c.fillStyle = INK; c.fillRect(x - 3, y - 1, 6, 2); }
    if (id === 'C') { c.save(); c.translate(-2, -40); line(c, [[-15, 0], [15, 0]], INK, 13); line(c, [[-15, 0], [15, 0]], '#fff7e0', 7); for (const d of [-1, 1]) { ball(c, d * 17, -4, 4, '#fff7e0', 2); ball(c, d * 17, 4, 4, '#fff7e0', 2); } c.restore(); }
  }
  function star(c, x, y, r, fill) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5 - PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + S(a) * q); } c.closePath(); shape(c, fill, 2.5); }
  EP.star = star;

  // Dış kabuk elektronları: sayı gerçektir, parlaklık süper barını gösterir
  EP.drawElectrons = function (c, f, t, front) {
    if (['ko', 'held'].includes(f.st) && f.st === 'ko') return;
    const n = EP.info[f.id].val, sp = 0.028 + f.bar * 0.0004, full = f.bar >= 100;
    for (let i = 0; i < n; i++) {
      const a = t * sp + (i * TAU) / n, z = S(a);
      if (z > 0 !== !!front) continue;
      const x = Math.cos(a) * 62, y = -64 + z * 17 + Math.cos(a) * 12;
      c.globalAlpha = 0.35 + f.bar * 0.0065;
      if (full) { c.fillStyle = 'rgba(255,240,120,.5)'; c.beginPath(); c.arc(x, y, 11 + S(t / 5) * 2, 0, TAU); c.fill(); }
      ball(c, x, y, full ? 6 : 5, full ? '#fff06a' : '#6fe3ff', 2.5); c.globalAlpha = 1;
    }
  };

  // Bileşik maskotu
  const COL = { H: '#ff8fb1', C: '#5a617c', O: '#7cc9ff', Cl: '#c8e05a', Na: '#e6e3ef', Fe: '#9aa7bb' };
  EP.drawMascot = function (c, k, t, locked) {
    const m = EP.compounds[k], col = (s) => (locked ? '#7b6f9c' : COL[s]); let top = -30;
    c.save(); c.translate(0, S(t / 11) * 2.5); c.rotate(S(t / 17) * 0.05);
    if (m.cube) {
      const [a, b] = m.cube.map(col); top = -44;
      poly(c, [[-34, -26], [-12, -44], [44, -44], [28, -26]], b); poly(c, [[28, -26], [44, -44], [44, 14], [28, 34]], a === b ? '#a7a2bd' : a); rr(c, -34, -26, 62, 60, 5, a === b ? a : '#fff');
      if (!locked) { c.globalAlpha = a === b ? 0.4 : 0.8; for (const [x, y, s] of [[-24, 24, a], [18, 24, b]]) ball(c, x, y, 6, s, 2.5); c.globalAlpha = 1; }
      if (!locked) face(c, -1, -2, 0.95, 'h');
    } else if (m.diamond) {
      top = -34; const d = locked ? '#7b6f9c' : '#a9ecff';
      poly(c, [[-40, -10], [-22, -34], [22, -34], [40, -10], [0, 40]], d); if (!locked) { poly(c, [[-22, -34], [-12, -10], [-40, -10]], '#dff9ff', 2); poly(c, [[22, -34], [12, -10], [40, -10]], '#6fd0f2', 2); face(c, 0, -2, 0.85, 'h'); }
    } else {
      for (const [s, x, y, r] of m.atoms) { ball(c, x, y, r, col(s)); if (!locked) shine(c, x - r * 0.4, y - r * 0.5, r * 0.25); }
      let L = m.atoms[m.atoms.length - 1]; if (m.f === 'H₂' || m.f === 'O₂' || m.f === 'Cl₂' || m.f === 'Na₂C₂' || m.f === 'Na₂O₂' || m.f === 'Fe₂O₃') { const n = m.atoms.length; for (const q of [m.atoms[n - 1], m.atoms[n - 2]]) if (!locked) face(c, q[1], q[2] - 2, q[3] / 36, 'h'); }
      else if (!locked) face(c, L[1], L[2] - 2, L[3] / 33, 'h');
      top = L[2] - L[3]; if (m.f === 'Fe₂O₃') top = -40; if (m.f === 'Fe₃C') top = -46; if (m.f === 'FeCl₃') top = -47;
    }
    if (!locked) hat(c, m.hat, (m.cube ? 4 : m.f === 'HCl' || m.f === 'NaH' ? 8 : 0), top, t);
    c.restore();
    if (locked) text(c, '?', 0, 2, 40, '#fff', false, 6);
  };
  function hat(c, h, x, y, t) {
    c.save(); c.translate(x, y);
    if (h === 'shaker') { rr(c, -13, -20, 26, 22, 4, '#dfe6f2', 3); c.beginPath(); c.arc(0, -20, 13, PI, 0); c.closePath(); shape(c, '#9aa7bb', 3); for (const d of [-5, 0, 5]) { c.fillStyle = INK; c.beginPath(); c.arc(d, -25, 1.6, 0, TAU); c.fill(); } }
    if (h === 'flame') { c.beginPath(); c.moveTo(-11, 2); c.quadraticCurveTo(-15, -14, 0 + S(t / 4) * 3, -28); c.quadraticCurveTo(15, -12, 11, 2); c.closePath(); shape(c, '#ff9a2e', 3); c.beginPath(); c.moveTo(-5, 1); c.quadraticCurveTo(-6, -8, 0, -15); c.quadraticCurveTo(6, -8, 5, 1); c.fillStyle = '#ffe14d'; c.fill(); }
    if (h === 'drop') { c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(14, -6, 9, 0); c.quadraticCurveTo(0, 7, -9, 0); c.quadraticCurveTo(-14, -6, 0, -26); shape(c, '#48b5ff', 3); shine(c, -3, -6, 3); }
    if (h === 'bow') { poly(c, [[0, -3], [-17, -13], [-17, 7]], '#ff5d8a', 3); poly(c, [[0, -3], [17, -13], [17, 7]], '#ff5d8a', 3); ball(c, 0, -3, 5, '#ff8fb1', 3); }
    if (h === 'helmet') { c.beginPath(); c.arc(0, 3, 19, PI, 0); c.closePath(); shape(c, '#ffd13b', 3); rr(c, -24, 0, 48, 6, 3, '#ffd13b', 3); }
    if (h === 'crown') poly(c, [[-17, 2], [-19, -17], [-8, -8], [0, -22], [8, -8], [19, -17], [17, 2]], '#ffd13b', 3);
    if (h === 'soda') { rr(c, -10, -22, 20, 24, 4, '#ff5a5a', 3); line(c, [[2, -22], [8, -36], [16, -38]], '#fff', 4); }
    if (h === 'umbrella') { line(c, [[0, 2], [0, -26]], INK, 3); c.beginPath(); c.arc(0, -16, 22, PI, 0); c.closePath(); shape(c, '#ff8f5a', 3); }
    if (h === 'planet') { ball(c, 0, -12, 13, '#e0623a', 3); c.fillStyle = '#b84322'; c.beginPath(); c.arc(4, -15, 3, 0, TAU); c.arc(-5, -8, 2, 0, TAU); c.fill(); }
    c.restore();
  }
})(globalThis);
