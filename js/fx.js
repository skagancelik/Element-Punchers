// Parçacıklar ve hamle efektleri (yalnızca görüntü, kurallara etkisi yok).
(function (g) {
  const EP = (g.EP = g.EP || {});
  const { ball, poly, line } = EP.draw, INK = EP.INK, TAU = Math.PI * 2, S = Math.sin, C = Math.cos;
  let P = [], T = [];
  const R = (a, b) => a + Math.random() * (b - a);
  const fx = (EP.fx = {
    shake: 0,
    clear() { P = []; T = []; fx.shake = 0; },
    add(o) { if (P.length < 260) P.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 30, t: 0, r: 6, col: '#fff', k: 'dot' }, o)); },
    burst(x, y, n, col, sp, o) { for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(0.4, 1) * (sp || 6); fx.add(Object.assign({ x, y, vx: C(a) * v, vy: S(a) * v, col: Array.isArray(col) ? col[i % col.length] : col, r: R(3, 8), life: R(16, 34) }, o)); } },
    text(s, x, y, col, size, life) { T.push({ s, x, y, col, size: size || 26, life: life || 46, t: 0 }); },
    step() {
      for (const p of P) { p.t++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.96; p.vy *= 0.97; }
      P = P.filter((p) => p.t < p.life); for (const q of T) q.t++; T = T.filter((q) => q.t < q.life); fx.shake *= 0.86;
    },
    draw(c) {
      for (const p of P) {
        const k = 1 - p.t / p.life; c.globalAlpha = Math.min(1, k * 1.6);
        if (p.k === 'ring') { c.beginPath(); c.arc(p.x, p.y, p.r + (1 - k) * p.grow, 0, TAU); c.strokeStyle = p.col; c.lineWidth = 9 * k + 1; c.stroke(); }
        else if (p.k === 'star') EP.star(c, p.x, p.y, p.r * (0.5 + k), p.col);
        else if (p.k === 'spike') { c.save(); c.translate(p.x, p.y); c.rotate(p.a || 0); const s = p.r * (0.6 + 0.7 * (1 - k)); c.beginPath(); for (let i = 0; i < 20; i++) { const q = i % 2 ? s * 0.42 : s * (0.8 + 0.3 * S(i * 7)); c.lineTo(C((i * TAU) / 20) * q, S((i * TAU) / 20) * q); } c.closePath(); c.fillStyle = p.col; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, s * 0.32, 0, TAU); c.fill(); c.restore(); }
        else if (p.k === 'puff') { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r * (1.6 - k * 0.6), 0, TAU); c.fill(); }
        else { ball(c, p.x, p.y, p.r * (0.4 + 0.6 * k), p.col, 2.5); }
      }
      c.globalAlpha = 1;
      for (const q of T) { const a = Math.min(1, q.t / 6), z = q.t < 8 ? 0.6 + 0.6 * a : 1.0; c.globalAlpha = Math.min(1, (q.life - q.t) / 12); c.save(); c.translate(q.x, q.y - q.t * 0.7); c.scale(z, z); EP.text(c, q.s, 0, 0, q.size, q.col, false, q.size * 0.28); c.restore(); }
      c.globalAlpha = 1;
    },
  });

  function flame(c, x, y, k, t) { for (const [w, h, col] of [[20, 54, '#ff7a2e'], [13, 36, '#ffb52e'], [6, 19, '#fff0a0']]) { c.beginPath(); c.moveTo(x - w * k, y); c.quadraticCurveTo(x - w * 1.2 * k, y - h * 0.5 * k, x + S(t / 4) * 6 * k, y - h * k); c.quadraticCurveTo(x + w * 1.2 * k, y - h * 0.5 * k, x + w * k, y); c.closePath(); c.fillStyle = col; c.fill(); } }
  EP.drawFire = (c, q, t) => { c.globalAlpha = Math.min(1, q.life / 30); flame(c, q.x, EP.GROUND + 4, 0.8, t); c.globalAlpha = 1; };

  function bolt(c, x0, y0, x1, y1, col, w, t) { const n = 7, pt = []; for (let i = 0; i <= n; i++) pt.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + (i && i < n ? S(i * 9 + t * 1.3) * w : 0)]); line(c, pt, col, 7); line(c, pt, '#fff', 3); }

  // Atışlar (x, y ekran-dünya koordinatı)
  EP.drawProj = function (c, p, t) {
    const x = p.x, y = EP.GROUND - p.y, d = Math.sign(p.vx) || 1, r = p.w / 2;
    c.save(); c.translate(x, y);
    if (p.k === 'ball') { c.rotate((t / 6) * d); ball(c, 0, 0, r + 2, '#fff'); poly(c, [0, 1, 2, 3, 4].map((i) => [C((i * TAU) / 5) * 7, S((i * TAU) / 5) * 7]), '#4a5068', 0); for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; line(c, [[C(a) * 7, S(a) * 7], [C(a) * 13, S(a) * 13]], '#4a5068', 2.5); ball(c, C(a) * 16, S(a) * 16, 3.5, '#4a5068', 0); } }
    if (p.k === 'proton') { c.fillStyle = 'rgba(255,143,177,.5)'; c.beginPath(); c.ellipse(-d * 14, 0, 24, 9, 0, 0, TAU); c.fill(); ball(c, 0, 0, r + 3, '#ff5d8a'); line(c, [[-5, 0], [5, 0]], '#fff', 4); line(c, [[0, -5], [0, 5]], '#fff', 4); }
    if (p.k === 'air') { for (const q of [0, 1, 2]) { c.beginPath(); c.arc(0, 0, r + 3 - q * 6, t / 4 + q, t / 4 + q + 4.6); c.strokeStyle = q ? '#dff3ff' : INK; c.lineWidth = q ? 4 : 11; c.stroke(); if (!q) { c.strokeStyle = '#7cc9ff'; c.lineWidth = 6; c.stroke(); } } c.fillStyle = 'rgba(223,243,255,.6)'; c.beginPath(); c.arc(0, 0, r - 4, 0, TAU); c.fill(); }
    if (p.k === 'cloud') { c.globalAlpha = Math.min(0.88, p.life / 40); const B = [[-36, 2, 20], [-14, -7, 25], [14, -5, 24], [36, 3, 19]]; c.fillStyle = '#5f8420'; for (const b of B) { c.beginPath(); c.arc(b[0], b[1] + S(t / 11 + b[0]) * 3, b[2] + 3, 0, TAU); c.fill(); } c.fillStyle = '#c8e05a'; for (const b of B) { c.beginPath(); c.arc(b[0], b[1] + S(t / 11 + b[0]) * 3, b[2], 0, TAU); c.fill(); } EP.face(c, 0, -5, 0.75, 'a', S(t / 20) > 0.97); }
    if (p.k === 'electron') { const k = r / 13; c.fillStyle = 'rgba(255,225,77,.4)'; c.beginPath(); c.arc(0, 0, r + 11 + S(t) * 2, 0, TAU); c.fill(); ball(c, 0, 0, r, '#ffe14d'); line(c, [[-6 * k, 0], [6 * k, 0]], INK, 4); bolt(c, -d * (r + 4), 0, -d * (r + 38), 0, '#ffc928', 7, t); }
    if (p.k === 'balloon') { line(c, [[0, 20], [S(t / 7) * 5, 33], [-S(t / 7) * 4, 42]], INK, 2.5); c.beginPath(); c.ellipse(0, 0, 19, 22, 0, 0, TAU); EP.draw.shape(c, '#ff7fae'); EP.draw.shine(c, -7, -9, 6); EP.face(c, 3 * d, -2, 0.6, 'h'); }
    c.restore();
  };

  // Hamleye bağlı efektler; c dövüşçünün ayak noktasında ve yönünde (ileri +x)
  EP.drawMoveFx = function (c, f, o, t, front) {
    if (f.ozone && !front) { c.globalAlpha = 0.3 + S(t / 8) * 0.06; ball(c, 0, -62, 66, '#a9c3ff', 0); c.globalAlpha = 1; }
    if (f.fluid && !front) { c.globalAlpha = 0.6; c.fillStyle = '#9ff0ff'; c.beginPath(); c.ellipse(0, 0, 58 + S(t / 5) * 6, 12, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (f.armor && front) { c.globalAlpha = 0.5; c.strokeStyle = '#ff9a2e'; c.lineWidth = 5; c.beginPath(); c.arc(0, -60, 58 + S(t / 4) * 2, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (f.st === 'charge' && front) { const k = f.charge / 50; for (let i = 0; i < 5; i++) { const a = t / 3 + i * 1.26, r = 70 - ((t * 3 + i * 14) % 44); ball(c, C(a) * r, -58 + S(a) * r, 3 + k * 4, '#ffe14d', 2); } c.globalAlpha = 0.2 + k * 0.4; ball(c, 0, -58, 44 + k * 26, '#ffe14d', 0); c.globalAlpha = 1; }
    if (f.st === 'lock' && front) { for (let i = 0; i < 7; i++) { const a = t / 5 + i * 0.9; ball(c, 34 + C(a) * 60, -62 + S(a * 1.3) * 46, 10, i % 2 ? '#4a5068' : '#a9ecff'); } }
    if (f.st !== 'attack' || !front === (f.move.fx !== 'bigbeam' && f.move.fx !== 'flood' && f.move.fx !== 'fusion')) return;
    const m = f.move, q = f.mt - m.s, on = q > 0 && q <= m.a, k = Math.max(0, Math.min(1, q / m.a)), pre = Math.min(1, f.mt / m.s);
    const fade = q > m.a ? Math.max(0, 1 - (q - m.a) / 10) : 1;
    switch (m.fx) {
      case 'burst': if (on || (q > 0 && fade)) { c.globalAlpha = fade; const col = EP.info[f.id].pal; for (let i = 0; i < 6; i++) { const a = -1 + i * 0.38; line(c, [[78 + C(a) * 14, -46 + S(a) * 14], [78 + C(a) * 36, -46 + S(a) * 36]], INK, 10); line(c, [[78 + C(a) * 14, -46 + S(a) * 14], [78 + C(a) * 36, -46 + S(a) * 36]], f.id === 'C' ? '#a9ecff' : col[2], 5); } } break;
      case 'diamond': if (on) { c.globalAlpha = 0.85; for (let i = 0; i < 4; i++) { const y = -60 - i * 26; poly(c, [[30 + i * 3, y - 14], [42 + i * 3, y], [30 + i * 3, y + 14], [18 + i * 3, y]], i % 2 ? '#f2fdff' : '#a9ecff', 3); } } break;
      case 'pop': if (q > 0 && fade) { c.globalAlpha = fade; c.save(); c.translate(14, -122); const s = 34 + k * 24; c.beginPath(); for (let i = 0; i < 22; i++) { const r = i % 2 ? s * 0.6 : s; c.lineTo(C((i * TAU) / 22) * r, S((i * TAU) / 22) * r); } c.closePath(); EP.draw.shape(c, '#ffb52e'); ball(c, 0, 0, s * 0.45, '#fff0a0', 0); EP.text(c, 'PAT!', 0, 0, 22, INK, f.face < 0); c.restore(); } break;
      case 'rocket': if (on) { c.save(); c.translate(-34, -56); c.rotate(-Math.PI / 2); flame(c, 0, 0, 1.3, t * 3); c.restore(); } break;
      case 'bellows': if (q > 0 && fade) { c.globalAlpha = 0.85 * fade; if (f.boost) flame(c, 26, -50, 3.6, t * 2); for (let i = 0; i < 4; i++) { const y = -78 - i * 26 - k * 16; c.beginPath(); c.ellipse(26, y, 14 + i * 7, 7, 0, 0.3, 5.6); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#dff3ff'; c.lineWidth = 5; c.stroke(); } } break;
      case 'fan': if (q > 0 && fade) { c.globalAlpha = 0.8 * fade; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(50 + k * 50 + i * 16, -56, 30 + i * 4, -1, 1); c.strokeStyle = INK; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#f0fab4'; c.lineWidth = 6; c.stroke(); } } break;
      case 'bleach': if (q > 0 && fade) { c.globalAlpha = 0.92 * fade; const w = 310 * Math.min(1, k * 1.4); c.beginPath(); c.moveTo(10, 0); for (let i = 0; i <= 12; i++) c.lineTo(10 + (w * i) / 12, -70 - S(i * 0.9 + t / 3) * 16 - i * 3); c.lineTo(w + 40, 0); c.closePath(); EP.draw.shape(c, '#fff'); for (let i = 0; i < 9; i++) ball(c, 30 + (w * i) / 9, -30 - S(i * 5 + t / 6) * 24, 8 + (i % 3) * 3, '#e6fbff', 3); } break;
      case 'flash': if (on) { c.globalAlpha = 0.85; for (let i = 0; i < 3; i++) bolt(c, -26, -34 - i * 26, -110 - f.power * 60, -30 - i * 28, '#ffc928', 9, t + i * 5); ball(c, 0, -58, 56, 'rgba(255,225,77,.45)', 0); } break;
      case 'splash': if (q > 0 && fade) { c.globalAlpha = fade; const y = f.y; for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + i * 0.13); ball(c, C(a) * (26 + k * 44), y - S(a) * (14 + k * 30), 9 - i % 3, i % 2 ? '#ffc928' : '#48b5ff', 3); } } break;
      case 'anvil': if (q > 0 && fade) { c.globalAlpha = fade; c.beginPath(); c.arc(62, -50, 58, -1.2, 1); c.strokeStyle = INK; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#ffb27a'; c.lineWidth = 9; c.stroke(); } break;
      case 'core': if (on) { c.globalAlpha = 0.75; ball(c, 4, -98, 46, '#ff7a2e', 0); ball(c, 4, -98, 30, '#ffd166', 0); } break;
      case 'magnet': if (q > -8 && q <= m.a) { c.save(); c.translate(66, -58); c.beginPath(); c.arc(0, 0, 20, Math.PI / 2, -Math.PI / 2); c.strokeStyle = INK; c.lineWidth = 21; c.stroke(); c.strokeStyle = '#ff4d5e'; c.lineWidth = 13; c.stroke(); for (const s of [-1, 1]) { line(c, [[2, s * 20], [15, s * 20]], INK, 21); line(c, [[2, s * 20], [15, s * 20]], '#eef3fb', 13); } c.restore(); c.strokeStyle = '#ff8f9a'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { const x = 240 - ((t * 7 + i * 38) % 150); c.globalAlpha = 0.8; c.beginPath(); c.arc(x, -58, 22, 2.2, 4.1); c.stroke(); } } break;
      case 'forge': if (f.mt % 8 < 4) EP.star(c, 26, -96, 15, '#ffb52e'); break;
      case 'laser': case 'bigbeam': {
        const big = m.fx === 'bigbeam', h = big ? 74 : 8, y = big ? -66 : -62, L = big ? 740 : 620;
        if (q <= 0) { c.globalAlpha = 0.7; ball(c, 66, y, (big ? 30 : 12) * pre, '#ff6a3d', 0); ball(c, 66, y, (big ? 17 : 6) * pre, '#fff', 0); }
        else if (fade) { const z = fade * (big ? 1 + S(t) * 0.06 : 1); c.globalAlpha = 0.35 * fade; c.fillStyle = '#ff5a2e'; c.fillRect(58, y - h * z, L, h * 2 * z); c.globalAlpha = fade; c.fillStyle = '#ff6a3d'; c.beginPath(); c.roundRect(58, y - (h * z) / 1.6, L, h * 1.25 * z, h / 2); c.fill(); c.fillStyle = '#fff3e8'; c.beginPath(); c.roundRect(58, y - (h * z) / 3.6, L, (h * z) / 1.8, h / 3); c.fill(); }
        break; }
      case 'pillar': if (q > 0 && fade) { c.globalAlpha = 0.45 * fade; c.fillStyle = '#ff5a2e'; c.fillRect(0, -270, 60, 230); c.globalAlpha = fade; c.fillStyle = '#ff8a5a'; c.fillRect(13, -270, 34, 230); c.fillStyle = '#fff3e8'; c.fillRect(23, -270, 14, 230); } break;
      case 'absorb': if (q > 0 && q <= m.a) { c.strokeStyle = '#ff6a3d'; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.9 - i * 0.25; c.lineWidth = 6 - i; c.beginPath(); c.arc(8, -60, 74 - ((t * 2 + i * 14) % 42), 0, TAU); c.stroke(); } } break;
      case 'fusion': {
        if (q <= 0) { c.globalAlpha = 0.85; const x = 190 * (1 - pre * pre) + 10; ball(c, x, -62, 32, '#ff8fb1'); EP.face(c, x - 6, -64, 0.9, 'a'); c.globalAlpha = pre * 0.6; ball(c, 10, -62, pre * 50, '#fff0a0', 0); }
        else if (fade) { const s = 60 + k * 125; c.globalAlpha = 0.5 * fade; ball(c, 16, -80, s * 1.18, '#ffb52e', 0); c.globalAlpha = fade; c.save(); c.translate(16, -80); c.rotate(t / 20); c.beginPath(); for (let i = 0; i < 32; i++) { const r = i % 2 ? s * 0.8 : s; c.lineTo(C((i * TAU) / 32) * r, S((i * TAU) / 32) * r); } c.closePath(); EP.draw.shape(c, '#ffd13b', 5); c.restore(); ball(c, 16, -80, s * 0.6, '#fff8d8', 0); if (s > 120) EP.face(c, 16, -84, 2, 'h'); }
        break; }
      case 'ozone': if (q > 0 && fade) { c.globalAlpha = 0.6 * fade; for (const r of [70, 95]) { c.beginPath(); c.arc(0, -66, r * (0.6 + k * 0.4), 0, TAU); c.strokeStyle = '#a9c3ff'; c.lineWidth = 10; c.stroke(); } } break;
      case 'flood': {
        const h = 46 * Math.min(1, pre * 1.2) * (q > m.a ? Math.max(0, 1 - (q - m.a) / 26) : 1);
        c.globalAlpha = 0.82; c.beginPath(); c.moveTo(-1300, 12); for (let i = 0; i <= 86; i++) c.lineTo(-1300 + i * 30, 6 - h - S(i + t / 4) * 5); c.lineTo(1300, 12); c.closePath(); c.fillStyle = '#48b5ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#dff3ff'; c.stroke();
        if (q > 0 && fade) { const s = 90 + k * 170; c.globalAlpha = fade; c.save(); c.translate(12, -70); c.beginPath(); for (let i = 0; i < 28; i++) { const r = (i % 2 ? 0.66 : 1) * s * (0.9 + 0.12 * S(i * 5)); c.lineTo(C((i * TAU) / 28) * r, S((i * TAU) / 28) * r * 0.62); } c.closePath(); EP.draw.shape(c, '#ff9a2e', 5); c.restore(); ball(c, 12, -70, s * 0.38, '#fff0a0', 0); EP.text(c, 'BUM!', 12, -70, 50, '#fff', f.face < 0, 12); }
        break; }
      case 'chain': if (on) { for (let i = 0; i < 6; i++) ball(c, -30 - i * 21, -58 + S(t / 3 + i) * 9, 10 - i, i % 2 ? '#a9ecff' : '#4a5068', 3); } break;
      case 'twin': if (on) { c.globalAlpha = 0.45; ball(c, -46, -66, 24, '#7cc9ff'); ball(c, -78, -56, 17, '#7cc9ff'); } break;
      case 'graphite': if (on) line(c, [[-90, -2], [10, -2]], '#3a3f55', 7); break;
      case 'blink': c.globalAlpha = 0.6; ball(c, 0, -60, 46 * Math.max(0, 1 - f.mt / 14), '#ff6a3d', 0); break;
      case 'meteor': if (f.y > 20 && f.mt > 30) { c.save(); c.translate(0, -62); c.rotate(0); flame(c, 0, 20, 4.2, t * 3); c.restore(); } break;
    }
    c.globalAlpha = 1;
  };
  EP.drawMeteorMark = (c, f, t) => { if (f.st === 'attack' && f.move.meteor && f.mt > 16 && f.mt <= f.move.s) { c.globalAlpha = 0.5 + S(t / 3) * 0.2; c.fillStyle = '#ff3d3d'; c.beginPath(); c.ellipse(f.x, EP.GROUND + 4, 88, 15, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } };

  // Motor olaylarını görüntüye çevirir
  EP.onFx = function (s, e) {
    const f = s.f[e.i], G = EP.GROUND, col = (i) => EP.info[s.f[i].id].pal;
    switch (e.type) {
      case 'hit': {
        const y = G - e.y; fx.add({ k: 'spike', x: e.x, y, r: e.heavy ? 46 : 28, col: e.m.el ? '#7dfff0' : '#ffe14d', life: 11, a: R(0, 6) }); fx.burst(e.x, y, e.heavy ? 12 : 6, [col(e.i)[0], '#fff', col(e.d)[0]], e.heavy ? 10 : 6);
        fx.shake = Math.max(fx.shake, e.m.slot === 'super' ? 15 : e.heavy ? 8 : 2.5);
        const a = s.f[e.i].id, d = s.f[e.d].id;
        if (a === 'O' && d === 'Fe' && e.m.el) fx.burst(e.x, y, 8, ['#c4562f', '#8f3a1d'], 5, { g: 0.35 }); // pas pulları
        break; }
      case 'block': fx.add({ k: 'ring', x: e.x, y: G - e.y, r: 10, grow: 34, col: '#9fe8ff', life: 13 }); break;
      case 'armor': fx.add({ k: 'ring', x: e.x, y: G - e.y, r: 20, grow: 44, col: '#ff9a2e', life: 14 }); break;
      case 'absorb': case 'ozoneblock': fx.add({ k: 'ring', x: e.x, y: G - e.y, r: 70, grow: -60, col: e.type === 'absorb' ? '#ff6a3d' : '#a9c3ff', life: 18 }); fx.text(e.type === 'absorb' ? 'EMDİ!' : 'OZON KALKANI!', e.x, G - 150, '#fff', 26); break;
      case 'break': fx.text('GARD KIRILDI!', e.x, G - 150, '#ff5d6c', 32, 60); fx.burst(e.x, G - 70, 16, ['#9fe8ff', '#fff'], 11); fx.shake = 9; break;
      case 'escape': fx.text('KURTULDU!', e.x, G - 150, '#7dfff0', 28); fx.burst(e.x, G - 70, 8, '#7dfff0', 8); break;
      case 'clash': fx.add({ k: 'spike', x: e.x, y: G - e.y, r: 34, col: '#fff', life: 12 }); fx.burst(e.x, G - e.y, 9, ['#ffe14d', '#fff'], 7); break;
      case 'steal': fx.text(e.noble ? 'TEPKİME YOK' : `+${e.n} ELEKTRON`, f.x, G - 165, e.noble ? '#fff' : '#6fe3ff', 28, 60); if (!e.noble) for (let i = 0; i < e.n; i++) fx.add({ x: f.x + f.face * 60, y: G - 70 - i * 20, vx: -f.face * 4, vy: -2, r: 8, col: '#6fe3ff', life: 26 }); break;
      case 'debuff': fx.text(e.k === 'squeak' ? 'CIYK!' : 'SOLDU!', f.x, G - 150, e.k === 'squeak' ? '#ff9ec4' : '#fff', 28, 60); break;
      case 'jump': case 'land': for (const d of [-1, 1]) fx.add({ k: 'puff', x: f.x + d * 12, y: G - 2, vx: d * 2.2, vy: -0.5, r: 8, col: 'rgba(255,255,255,.75)', life: 16 }); break;
      case 'thud': fx.burst(f.x, G - 6, 7, '#fff', 4, { k: 'puff' }); fx.shake = Math.max(fx.shake, 5); break;
      case 'blink': fx.burst(f.x, G - 60, 10, ['#ff6a3d', '#ffd1b8'], 6); break;
      case 'active':
        if (e.m.fx === 'fusion' || e.m.fx === 'flood' || e.m.fx === 'meteor') { fx.shake = 20; fx.burst(f.x, G - 40, 24, e.m.fx === 'flood' ? ['#48b5ff', '#ffc928', '#fff'] : ['#ff9a2e', '#ffe14d', '#fff'], 15); if (e.m.fx === 'meteor') fx.add({ k: 'ring', x: f.x, y: G - 6, r: 30, grow: 150, col: '#ffb52e', life: 22 }); }
        if (e.m.fx === 'graphite') fx.burst(f.x, G - 6, 6, '#3a3f55', 4);
        if (e.m.fx === 'puff') fx.burst(f.x, G - f.y - 20, 6, 'rgba(255,255,255,.8)', 4, { k: 'puff' });
        break;
    }
  };
})(globalThis);
