// Göstergelerin üç boyutlu çizim takımı. Levhalar gerçek köşeleriyle döndürülüp perspektifle izdüşürülür, yazılar kalınlaştırılıp saklanır.
(function (g) {
  const EP = (g.EP = g.EP || {}), S = Math.sin, C = Math.cos, F0 = 900;
  const mix = (c, k) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };

  EP.makeHud = function (cx) {
    const H = { sc: 1, W: 960, H: 540, mix }, font = (z, w) => `italic ${w || 800} ${z}px "Barlow Condensed","Arial Narrow",Impact,sans-serif`, store = new Map();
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

    // Kabartma yazı. off: arka yüzün ne kadar kaydığı; verilmezse ekranın ortasına doğru perspektif
    H.text = (t, x, y, z, col, al, w, off) => {
      const d = z * 0.2 + 2, o = off || [Math.max(-0.34, Math.min(0.34, (H.W / 2 - x) / F0)) * d * 1.5, (y < H.H / 2 ? 1 : 0.55) * d * 0.62], k = [t, z, col, w, o[0].toFixed(1), o[1].toFixed(1), H.sc.toFixed(3)].join('|'); let q = store.get(k);
      if (!q) {
        const c = document.createElement('canvas'), p = c.getContext('2d'); p.font = font(z, w); const m = p.measureText(t).width, pad = z * 0.24 + 8 + Math.max(Math.abs(o[0]), Math.abs(o[1])), s = H.sc; c.width = Math.ceil((m + pad * 2) * s); c.height = Math.ceil((z * 1.12 + pad * 2) * s); q = { c, pad, m, by: pad + z * 0.86 };
        p.setTransform(s, 0, 0, s, pad * s, q.by * s); p.font = font(z, w); p.lineJoin = 'round'; const n = Math.min(26, Math.max(3, Math.ceil(Math.max(Math.abs(o[0]), Math.abs(o[1])) * s * 0.8))), lw = Math.max(2, z * 0.055);
        p.lineWidth = lw + 1.5; for (let i = n; i > 0; i--) { const e = i / n; if (i === n) { p.shadowColor = 'rgba(0,0,0,.75)'; p.shadowBlur = z * 0.12 * s; p.shadowOffsetY = z * 0.05 * s; } p.strokeStyle = p.fillStyle = mix(col, -0.62 - 0.26 * e); p.strokeText(t, o[0] * e, o[1] * e); p.fillText(t, o[0] * e, o[1] * e); p.shadowColor = 'transparent'; p.shadowBlur = p.shadowOffsetY = 0; }
        p.lineWidth = lw; p.strokeStyle = 'rgba(5,6,12,.92)'; p.strokeText(t, 0, 0); const b = Math.max(0.6, z * 0.016); p.fillStyle = '#ffffff'; p.fillText(t, -b * 0.7, -b); p.fillStyle = mix(col, -0.6); p.fillText(t, b * 0.7, b);
        const G = p.createLinearGradient(0, -z * 0.7, 0, z * 0.02); G.addColorStop(0, mix(col, 0.7)); G.addColorStop(0.46, mix(col, 0.16)); G.addColorStop(0.52, mix(col, -0.16)); G.addColorStop(1, mix(col, -0.02)); p.fillStyle = G; p.fillText(t, 0, 0);
        store.set(k, q); if (store.size > 90) store.delete(store.keys().next().value);
      }
      const X = al === 'right' ? x - q.m : al === 'center' ? x - q.m / 2 : x; cx.drawImage(q.c, X - q.pad, y - q.by, q.c.width / H.sc, q.c.height / H.sc); return q.m;
    };
    return H;
  };
})(globalThis);
