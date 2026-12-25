// Göstergelerin üç boyutlu çizim takımı. Levhalar gerçek köşeleriyle döndürülüp perspektifle izdüşürülür.
(function (g) {
  const EP = (g.EP = g.EP || {}), S = Math.sin, C = Math.cos, F0 = 900;
  const mix = (c, k) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };

  EP.makeHud = function (cx) {
    const H = { sc: 1, W: 960, H: 540, mix }, font = (z, w) => `italic ${w || 800} ${z}px "Barlow Condensed","Arial Narrow",Impact,sans-serif`;
    // Levha düzlemi: (px, py) çevresinde döner. yaw iç ucu uzaklaştırır, pitch kalınlığın altını ya da üstünü gösterir
    H.plane = (o) => {
      const { px, py, yaw = 0, pitch = 0, vx = H.W / 2, vy = py, oz = 0, dx = 0, dy = 0, mir } = o, cy = C(yaw), sy = S(yaw), cp = C(pitch), sp = S(pitch);
      return (x, y, z = 0) => { const a = x - px, b = y - py, X = a * cy + z * sy, Z = -a * sy + z * cy, Y = b * cp - Z * 0 - z * sp, k = F0 / (F0 - Z * 1 - b * sp - oz), q = vx + (px + X + dx - vx) * k; return [mir ? H.W - q : q, vy + (py + Y + dy - vy) * k, k]; };
    };
    const path = (P) => { cx.beginPath(); P.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath(); }; H.path = path;
    // Kalın levha: görünen yan yüzler, ışıklı ön yüz, üst kenarda parlama. f: [üst, orta, alt] renkleri
    H.slab = (pl, poly, z, d, f, side, o) => {
      o = o || {}; const A = poly.map((p) => pl(p[0], p[1], z)), B = poly.map((p) => pl(p[0], p[1], z - d)), s = Math.sign(area(A)), n = A.length, wind = Math.sign(area(poly));
      if (o.drop) { cx.save(); cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = o.drop * H.sc; cx.shadowOffsetY = o.drop * 0.45 * H.sc; cx.fillStyle = '#05060b'; path(B); cx.fill(); cx.restore(); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, Q = [A[j], A[i], B[i], B[j]]; if (Math.sign(area(Q)) !== s) continue; const ex = poly[j][0] - poly[i][0], ey = poly[j][1] - poly[i][1], l = Math.hypot(ex, ey) || 1, up = (-ex * wind) / l; cx.fillStyle = mix(side, up < 0 ? 0.34 * -up - 0.05 : -0.28 - 0.3 * up); path(Q); cx.fill(); cx.strokeStyle = cx.fillStyle; cx.lineWidth = 0.6; cx.stroke(); }
      let y0 = 1e9, y1 = -1e9; for (const p of A) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const G = cx.createLinearGradient(0, y0, 0, y1); if (f.length === 3) { G.addColorStop(0, f[0]); G.addColorStop(0.44, f[1]); G.addColorStop(0.5, f[2]); G.addColorStop(1, f[1]); } else f.forEach((c, i) => G.addColorStop(i / (f.length - 1), c));
      if (o.glow) { cx.save(); cx.shadowColor = o.glow; cx.shadowBlur = (o.blur || 14) * H.sc; } cx.fillStyle = G; path(A); cx.fill(); if (o.glow) cx.restore();
      if (o.rim !== 0) { cx.lineWidth = o.rw || 1.1; cx.strokeStyle = o.rim || 'rgba(255,255,255,.55)'; cx.beginPath(); cx.moveTo(A[0][0], A[0][1]); cx.lineTo(A[1][0], A[1][1]); cx.stroke(); } return A;
    };
    H.hole = (pl, poly, z) => { const A = poly.map((p) => pl(p[0], p[1], z)); let y0 = 1e9, y1 = -1e9; for (const p of A) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const G = cx.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, '#010204'); G.addColorStop(0.5, '#0b0d15'); G.addColorStop(1, '#20242f'); cx.fillStyle = G; path(A); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.16)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(A[2][0], A[2][1]); cx.lineTo(A[3][0], A[3][1]); cx.stroke(); };
    // Eğik dörtgen: k kenarın yatıklığı
    H.quad = (x, y, w, h, k) => [[x + k * h, y], [x + w + k * h, y], [x + w, y + h], [x, y + h]];
    // Resmi levhanın üç köşesine oturtur
    H.image = (im, sx, sy, sw, sh, a, b, c) => { cx.save(); cx.transform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, (c[0] - a[0]) / sh, (c[1] - a[1]) / sh, a[0], a[1]); cx.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh); cx.restore(); };
    // Dört yüzlü taş: kazanılınca parlar ve döner
    H.gem = (x, y, r, on, t) => { const w = r * (on ? 0.35 + 0.65 * Math.abs(C(t * 0.03)) : 1), c = on ? '#ffb31a' : '#2a2f3d', P = [[x, y - r], [x + w, y], [x, y + r], [x - w, y]], m = [x - w * 0.18, y - r * 0.16]; cx.save(); cx.shadowColor = on ? '#ff9a1a' : 'rgba(0,0,0,.8)'; cx.shadowBlur = (on ? 12 : 5) * H.sc; cx.shadowOffsetY = on ? 0 : 2 * H.sc; cx.fillStyle = '#05060b'; path(P); cx.fill(); cx.restore(); [0.15, -0.45, -0.2, 0.62].forEach((k, i) => { cx.fillStyle = mix(c, k); path([P[i], P[(i + 1) % 4], m]); cx.fill(); }); cx.lineWidth = 1.2; cx.strokeStyle = on ? '#fff2c4' : 'rgba(255,255,255,.45)'; path(P); cx.stroke(); };

    // Yazı: üç boyutlu tuvale gönderilir (yazi.js). Orası açılamadıysa düz yazılır. o: {rx, ry, d} eğim ve kalınlık
    H.text = (t, x, y, z, col, al, w, o) => {
      o = o || { rx: y + cx.getTransform().f / H.sc < H.H / 2 ? -0.24 : 0.24, ry: al === 'left' ? -0.1 : al === 'right' ? 0.1 : 0 }; if (H.yazi) return H.yazi.add(t, x, y, z, col, al, w || 800, cx.getTransform(), cx.globalAlpha, o);
      cx.font = font(z, w); cx.textAlign = 'left'; const m = cx.measureText(t).width, X = al === 'right' ? x - m : al === 'center' ? x - m / 2 : x; cx.lineJoin = 'round'; cx.lineWidth = z * 0.1; cx.strokeStyle = '#05060b'; cx.strokeText(t, X, y); cx.fillStyle = col; cx.fillText(t, X, y); return m;
    };
    return H;
  };
})(globalThis);
