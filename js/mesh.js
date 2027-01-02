// Gövde heykeltıraşı: kas ve kemik parçaları uzaklık alanında yumuşakça birleştirilir,
// alan tek bir ağa çevrilir ve her nokta en yakın kemiklere bağlanır. Hazır model dosyası yok.
(function (g) {
  const EP = (g.EP = g.EP || {});
  const M = (EP.mesh = {}), hypot = Math.hypot, abs = Math.abs, max = Math.max, min = Math.min, sqrt = Math.sqrt, exp = Math.exp;

  // --- iskelet: dinlenme duruşu metre cinsinden, dövüşçü +z yönüne bakar, sol yanı +x ---
  const ARM = 0.62; // kolların yana açıklığı (radyan)
  M.LEN = { upper: 0.285, fore: 0.255, thigh: 0.43, shin: 0.42, ankle: 0.085 };
  M.JOINT = { hips: [0, 0.96, 0], spine: [0, 1.1, 0], chest: [0, 1.27, -0.01], neck: [0, 1.5, -0.025], head: [0, 1.6, -0.005], shoulder: [0.182, 1.425, -0.02], hip: [0.095, 0.935, 0] };
  const FING = [[0.03, 0.041, 0.027, 0.021, 0.0088], [0.0095, 0.046, 0.03, 0.022, 0.0092], [-0.011, 0.043, 0.028, 0.021, 0.0088], [-0.0305, 0.034, 0.022, 0.018, 0.0077]]; // z, üç boğum, kalınlık
  M.FING = FING;
  // Kemik: ad, konum, z ekseninde dönüş
  M.bones = (function () {
    const L = [], J = M.JOINT, N = M.LEN, add = (n, p, r) => L.push({ n, p, r: r || 0, i: L.length });
    for (const k of ['hips', 'spine', 'chest', 'neck', 'head']) add(k, J[k]);
    for (const s of [1, -1]) {
      const q = s > 0 ? 'L' : 'R', a = ARM * s, dn = (p, d, x, z) => { const c = Math.cos(a), i = Math.sin(a); x = (x || 0) * s; return [p[0] + x * c + d * i, p[1] + x * i - d * c, p[2] + (z || 0)]; };
      const sh = [J.shoulder[0] * s, J.shoulder[1], J.shoulder[2]], el = dn(sh, N.upper), wr = dn(el, N.fore);
      add('arm' + q, sh, a); add('fore' + q, el, a); add('twist' + q, el, a); add('hand' + q, wr, a);
      FING.forEach((f, i) => { let p = dn(wr, 0.088 - (i === 3 ? 0.008 : i === 1 ? -0.003 : 0), 0.004, f[0]); for (let k = 0; k < 3; k++) { add(`f${i}${k}${q}`, p, a); p = dn(p, f[1 + k]); } });
      add('t0' + q, dn(wr, 0.026, -0.006, 0.03), a); add('t1' + q, dn(wr, 0.062, -0.012, 0.054), a);
      const hp = [J.hip[0] * s, J.hip[1], J.hip[2]], kn = [hp[0], hp[1] - N.thigh, 0], an = [kn[0], kn[1] - N.shin, 0];
      add('thigh' + q, hp); add('shin' + q, kn); add('foot' + q, an); add('toe' + q, [an[0], an[1] - 0.05, 0.115]);
    }
    return L;
  })();
  M.bone = {}; for (const b of M.bones) { M.bone[b.n] = b; b.side = b.n.endsWith('L') ? 1 : b.n.endsWith('R') ? -1 : 0; }
  const toBind = (b, v) => { const c = Math.cos(b.r), s = Math.sin(b.r); return [b.p[0] + v[0] * c - v[1] * s, b.p[1] + v[0] * s + v[1] * c, b.p[2] + v[2]]; };

  // --- parçalar ---
  // cap: iki uçlu kapsül, ell: elipsoit, box: yuvarlatılmış kutu. sub: oyar. Koordinatlar kemiğe göredir.
  // Ad '~' ile biterse sol ve sağ için aynalanır; '@' ile başlarsa orta kemikte iki yana aynalanır.
  const P = (M.P = {
    cap: (b, a, c, r0, r1, k, o) => Object.assign({ t: 0, b, a, c, r0, r1: r1 ?? r0, k: k ?? 0.02 }, o),
    ell: (b, a, r, k, o) => Object.assign({ t: 1, b, a, r, k: k ?? 0.02 }, o),
    fn: (b, f, lo, hi, k, o) => Object.assign({ t: 3, b, f, lo, hi, k: k ?? 0.01 }, o), // hazır uzaklık işlevi, dönmeyen kemikte
    box: (b, a, r, q, k, o) => Object.assign({ t: 2, b, a, r, q, k: k ?? 0.01 }, o),
  });
  void P;
  function rot(o) { // yerel dönüş (x, y, z sırasıyla)
    const [x, y, z] = o.rot || [0, 0, 0], A = Math.cos(x), B = Math.sin(x), C = Math.cos(y), D = Math.sin(y), E = Math.cos(z), F = Math.sin(z);
    return [C * E, -C * F, D, A * F + B * E * D, A * E - B * F * D, -B * C, B * F - A * E * D, B * E + A * F * D, A * C];
  }
  function expand(list) {
    const out = [];
    for (const p of list) {
      const both = p.b.endsWith('~'), sym = p.b[0] === '@', base = p.b.replace(/[@~]/g, '');
      for (const s of both || sym ? [1, -1] : [1]) {
        const b = M.bone[base + (both ? (s > 0 ? 'L' : 'R') : '')]; if (!b) throw new Error('kemik yok: ' + p.b);
        const f = (v) => toBind(b, [v[0] * s, v[1], v[2]]), q = { t: p.t, bone: b.i, k: p.k, sub: !!p.sub, ic: !!p.ic, a: null, c: null, r0: 0, r1: 0, r: null, q: 0, m: null, lo: null, hi: null, n: null };
        if (p.t === 0) { q.a = f(p.a); q.c = f(p.c); q.r0 = p.r0; q.r1 = p.r1; const R = max(p.r0, p.r1), [x, y, z] = q.c.map((v, i) => v - q.a[i]); q.lo = [0, 1, 2].map((i) => min(q.a[i], q.c[i]) - R); q.hi = [0, 1, 2].map((i) => max(q.a[i], q.c[i]) + R); q.n = new Float64Array([...q.a, x, y, z, 1 / (x * x + y * y + z * z + 1e-9), q.r0, q.r1 - q.r0]); }
        else if (p.t === 3) { const o = b.p; q.a = o; q.lo = p.lo.map((v, i) => v + o[i]); q.hi = p.hi.map((v, i) => v + o[i]); q.n = o; q.f = p.f; q.tag = p.tag || null; }
        else {
          q.a = f(p.a); q.r = p.r; q.q = p.q || 0; const r = p.rot || [0, 0, 0], m = rot({ rot: [r[0], r[1] * s, r[2] * s] }), c = Math.cos(b.r), i = Math.sin(b.r);
          q.m = [c * m[0] - i * m[3], c * m[1] - i * m[4], c * m[2] - i * m[5], i * m[0] + c * m[3], i * m[1] + c * m[4], i * m[2] + c * m[5], m[6], m[7], m[8]];
          const e = [0, 1, 2].map((j) => abs(q.m[j * 3]) * p.r[0] + abs(q.m[j * 3 + 1]) * p.r[1] + abs(q.m[j * 3 + 2]) * p.r[2] + q.q); q.lo = e.map((v, j) => q.a[j] - v); q.hi = e.map((v, j) => q.a[j] + v); q.n = new Float64Array([...q.a, ...q.m, ...q.r, q.q]);
        }
        out.push(q);
      }
    }
    return out;
  }
  function dist(p, x, y, z) {
    const n = p.n, dx = x - n[0], dy = y - n[1], dz = z - n[2]; // n: konum ve biçim sayıları, düz dizide
    if (p.t === 3) { const q = p.lo, w = p.hi, a = max(q[0] - x, x - w[0], 0), b = max(q[1] - y, y - w[1], 0), c = max(q[2] - z, z - w[2], 0), o = a * a + b * b + c * c; return o > 4e-4 ? sqrt(o) : p.f(dx, dy, dz); }
    if (p.t === 0) { const h = max(0, min(1, (dx * n[3] + dy * n[4] + dz * n[5]) * n[6])), a = dx - n[3] * h, b = dy - n[4] * h, c = dz - n[5] * h; return sqrt(a * a + b * b + c * c) - (n[7] + n[8] * h); }
    const u = n[3] * dx + n[6] * dy + n[9] * dz, v = n[4] * dx + n[7] * dy + n[10] * dz, w = n[5] * dx + n[8] * dy + n[11] * dz, rx = n[12], ry = n[13], rz = n[14];
    if (p.t === 1) { const a = u / rx, b = v / ry, c = w / rz, k0 = sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = sqrt(d * d + e * e + f * f); return k1 < 1e-6 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1; }
    const a = abs(u) - rx, b = abs(v) - ry, c = abs(w) - rz, A = max(a, 0), B = max(b, 0), D = max(c, 0); return sqrt(A * A + B * B + D * D) + min(max(a, b, c), 0) - n[15];
  }

  // Bir parça listesini ağa çevirir. o: { cell, part, soft, rigid }
  M.piece = function (list, o) {
    const pr = expand(list), h = o.cell || 0.011, pad = h * 3 + (h < 0.008 ? 0.016 : 0.047), lo = [9, 9, 9], hi = [-9, -9, -9];
    for (const p of pr) if (!p.sub) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p.lo[i]); hi[i] = max(hi[i], p.hi[i]); }
    for (let i = 0; i < 3; i++) { lo[i] -= h * 3; hi[i] += h * 3; }
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, sy = nx, sz = nx * ny, F = new Float32Array(nx * ny * nz).fill(0.09);
    for (const p of pr) {
      const e = p.sub ? p.k : pad + p.k, a = [0, 1, 2].map((i) => max(0, Math.floor((p.lo[i] - e - lo[i]) / h))), n = [nx, ny, nz], b = [0, 1, 2].map((i) => min(n[i] - 1, Math.ceil((p.hi[i] + e - lo[i]) / h))), k = p.k;
      // Dörder hücrelik öbekler: parçadan uzakta kalan öbek hiç hesaplanmaz, oyuk yalnızca dolu yerin yakınında işlenir
      const S = 4, hr = h * S * 0.87, near = pad + k;
      for (let Z = a[2]; Z <= b[2]; Z += S) for (let Y = a[1]; Y <= b[1]; Y += S) for (let X = a[0]; X <= b[0]; X += S) {
        if (dist(p, lo[0] + (X + 1.5) * h, lo[1] + (Y + 1.5) * h, lo[2] + (Z + 1.5) * h) > (p.sub ? k : near) + hr) continue;
        const x1 = min(b[0], X + S - 1), y1 = min(b[1], Y + S - 1), z1 = min(b[2], Z + S - 1);
        for (let z = Z; z <= z1; z++) for (let y = Y; y <= y1; y++) { let i = z * sz + y * sy + X; for (let x = X; x <= x1; x++, i++) {
          const f = F[i]; if (p.sub && f > 0.06) continue; const d = dist(p, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
          if (p.sub) { const q = max(k - abs(f + d), 0) / k; F[i] = max(f, -d) + q * q * k * 0.25; } else { const q = max(k - abs(f - d), 0) / k; F[i] = min(f, d) - q * q * k * 0.25; }
        } }
      }
    }
    const at = (x, y, z) => { x = (x - lo[0]) / h; y = (y - lo[1]) / h; z = (z - lo[2]) / h; const X = max(0, min(nx - 2, x | 0)), Y = max(0, min(ny - 2, y | 0)), Z = max(0, min(nz - 2, z | 0)), i = Z * sz + Y * sy + X; x -= X; y -= Y; z -= Z;
      return ((F[i] * (1 - x) + F[i + 1] * x) * (1 - y) + (F[i + sy] * (1 - x) + F[i + sy + 1] * x) * y) * (1 - z) + ((F[i + sz] * (1 - x) + F[i + sz + 1] * x) * (1 - y) + (F[i + sz + sy] * (1 - x) + F[i + sz + sy + 1] * x) * y) * z; };
    // yüzey ağı
    const skip = h * 4, id = new Int32Array(F.length).fill(-1), pos = [], idx = [];
    const C = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const i = z * sz + y * sy + x; if (F[i] > skip) continue; let m = 0; for (let c = 0; c < 8; c++) if (F[i + C[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
      let px = 0, py = 0, pz = 0, n = 0;
      for (const [a, b] of ED) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const fa = F[i + C[a]], t = fa / (fa - F[i + C[b]]); px += (a & 1) + ((b & 1) - (a & 1)) * t; py += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      id[i] = pos.length / 3; pos.push(lo[0] + (x + px / n) * h, lo[1] + (y + py / n) * h, lo[2] + (z + pz / n) * h);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = z * sz + y * sy + x; if (F[i] > skip) continue; const s = F[i] < 0;
      if (s !== F[i + 1] < 0) quad(id[i - sy - sz], id[i - sz], id[i], id[i - sy], s);
      if (s !== F[i + sy] < 0) quad(id[i - 1 - sz], id[i - 1], id[i], id[i - sz], s);
      if (s !== F[i + sz] < 0) quad(id[i - 1 - sy], id[i - sy], id[i], id[i - 1], s);
    }
    const V = pos.length / 3, nor = new Float32Array(V * 3), ao = new Float32Array(V), si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), soft = o.soft || 0.014, e = h * 0.9, AO = h < 0.008 ? [0.006, 0.014] : [0.018, 0.045];
    const hv = new Float32Array(V * 3), tags = pr.filter((p) => p.tag), ics = pr.filter((p) => p.ic);
    const byBone = new Map(); for (const p of pr) if (!p.sub) { if (!byBone.has(p.bone)) byBone.set(p.bone, []); byBone.get(p.bone).push(p); }
    const BN = [...byBone.keys()], BP = [...byBone.values()], near = new Float64Array(BN.length);
    for (let v = 0; v < V; v++) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let a = at(x + e, y, z) - at(x - e, y, z), b = at(x, y + e, z) - at(x, y - e, z), c = at(x, y, z + e) - at(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
      nor[v * 3] = a; nor[v * 3 + 1] = b; nor[v * 3 + 2] = c; let q = 0; for (const d of AO) q += 0.5 * max(0, min(1, at(x + a * d, y + b * d, z + c * d) / d)); ao[v] = 0.25 + 0.75 * q; for (const p of ics) if (dist(p, x, y, z) < h * 0.5) ao[v] = 0.12; // kol ağzının içi karanlıktır
      if (tags.length) { // saç: en yakın perçemin boyu, eni ve numarası
        let d = 0.004, w = null; for (const p of tags) { const l = p.lo, u = p.hi; if (x < l[0] - d || y < l[1] - d || z < l[2] - d || x > u[0] + d || y > u[1] + d || z > u[2] + d) continue; const e = dist(p, x, y, z); if (e < d) { d = e; w = p; } } const q = w ? w.tag(x - w.a[0], y - w.a[1], z - w.a[2]) : [0.12, 0, 0.35]; hv[v * 3] = q[0]; hv[v * 3 + 1] = q[1]; hv[v * 3 + 2] = q[2];
      }
      if (o.rigid) { si[v * 4] = M.bone[o.rigid].i; sw[v * 4] = 1; continue; }
      if (BN.length === 1) { si[v * 4] = BN[0]; sw[v * 4] = 1; continue; }
      let best = 9; const far = soft * 9;
      for (let j = 0; j < BN.length; j++) {
        near[j] = 9; const sd = M.bones[BN[j]].side; if (sd && sd * x < -0.0005) continue; let d = 9;
        for (const p of BP[j]) { const q = p.lo, w = p.hi, u = max(q[0] - x, x - w[0], 0), t = max(q[1] - y, y - w[1], 0), r = max(q[2] - z, z - w[2], 0), m = min(d, best + far); if (u * u + t * t + r * r < m * m) d = min(d, dist(p, x, y, z)); }
        near[j] = d; if (d < best) best = d;
      }
      let sum = 0; for (let k = 0; k < 4; k++) { let j = 0; for (let q = 1; q < BN.length; q++) if (near[q] < near[j]) j = q; if (near[j] > 8) break; const w = exp(-(near[j] - best) / soft); near[j] = 9; si[v * 4 + k] = BN[j]; sw[v * 4 + k] = w; sum += w; } for (let k = 0; k < 4; k++) sw[v * 4 + k] /= sum;
    }
    if (o.kivrim) kirisik(pos, nor, ao, o.kivrim);
    return { pos: new Float32Array(pos), nor, ao, hv, si, sw, idx, part: o.part || 0 };
  };

  // Kumaş kıvrımı: yüzey, boyunca sıkışan yerlerde (diz, dirsek, kasık, paça) uzvu çepeçevre saran eğik dalgalarla kabarır. k: genlik (metre)
  const h3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
  const gur = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; const a = x * x * (3 - 2 * x), b = y * y * (3 - 2 * y), c = z * z * (3 - 2 * z), m = (p, q, t) => p + (q - p) * t; return m(m(m(h3(X, Y, Z), h3(X + 1, Y, Z), a), m(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), a), b), m(m(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), a), m(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), a), b), c); };
  const B0 = (v, m, w) => exp(-((v - m) * (v - m)) / (w * w)), yu = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const dalga = (u, v, w, s, g) => { const e = gur(v * 9 + s * 3, u * 7, w * 9), a = u * 27 + v * 11 * Math.tanh(w * 30) + w * 7 + e * 3.4, n = gur(v * 7 + 11, a * 0.62, w * 7 + s * 5), q = 1 - abs(2 * n - 1); return g * (q * q - 0.1); }; // sırt: ince tepe, geniş vadi; kumaş içeri az çöker, altındaki gövde görünmez
  function kivrim(x, y, z) { // kol, bacak ve gövdenin dalgaları sınırda yumuşakça karışır
    const X = abs(x), s = Math.tanh(x * 40), J = M.JOINT, c = Math.cos(ARM), i = Math.sin(ARM), k = yu(-0.025, 0.025, min(X - 0.17, y - 1.0 - (0.4 - X) * 0.4)), b = yu(0.99, 0.95, y); let f = 0;
    if (k > 0) { const ax = X - J.shoulder[0], ay = y - J.shoulder[1], u = ax * i - ay * c; f += k * dalga(u, ax * c + ay * i, z, s, 0.35 + 0.9 * B0(u, 0.285, 0.085) + 0.45 * B0(u, 0.03, 0.05) + 0.6 * B0(u, 0.47, 0.06)); }
    if (k < 1 && b > 0) { const u = 0.97 - y; f += (1 - k) * b * dalga(u, X - 0.095, z, s, (0.35 + 0.8 * B0(u, 0.46, 0.1) + 0.55 * B0(u, 0.08, 0.07) + 0.95 * B0(u, 0.7, 0.085)) * yu(0, 0.06, u + 0.03)); }
    if (k < 1 && b < 1) f += (1 - k) * (1 - b) * dalga((1.5 - y) * 0.8, x, z, 0, 0.3 + 0.75 * B0(y, 1.08, 0.07) + 0.5 * B0(X, 0.16, 0.04) * B0(y, 1.33, 0.07));
    return f;
  }
  function kirisik(pos, nor, ao, k) {
    const e = 0.002; for (let v = 0; v < ao.length; v++) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], f = kivrim(x, y, z), a = nor[v * 3], b = nor[v * 3 + 1], c = nor[v * 3 + 2]; if (ao[v] <= 0.13) continue;
      let p = ((kivrim(x + e, y, z) - f) / e) * k, q = ((kivrim(x, y + e, z) - f) / e) * k, r = ((kivrim(x, y, z + e) - f) / e) * k; const d = p * a + q * b + r * c; p = a - p + d * a; q = b - q + d * b; r = c - r + d * c; const l = hypot(p, q, r);
      pos[v * 3] += a * f * k; pos[v * 3 + 1] += b * f * k; pos[v * 3 + 2] += c * f * k; nor[v * 3] = p / l; nor[v * 3 + 1] = q / l; nor[v * 3 + 2] = r / l; ao[v] *= 0.8 + 0.2 * min(1, max(0, f + 0.5));
    }
  }

  // Parçaları tek geometride toplar. xf: dövüşçüye özel oran değişimi (kemiklerle birlikte uygulanır)
  M.merge = function (T, L) {
    let V = 0, I = 0; for (const q of L) { V += q.ao.length; I += q.idx.length; }
    const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), ao = new Float32Array(V), part = new Float32Array(V), hv = new Float32Array(V * 3), si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), idx = new Uint32Array(I); let v = 0, i = 0;
    for (const q of L) { pos.set(q.pos, v * 3); nor.set(q.nor, v * 3); ao.set(q.ao, v); hv.set(q.hv, v * 3); part.fill(q.part, v, v + q.ao.length); si.set(q.si, v * 4); sw.set(q.sw, v * 4); for (let k = 0; k < q.idx.length; k++) idx[i + k] = q.idx[k] + v; v += q.ao.length; i += q.idx.length; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('ao', new T.BufferAttribute(ao, 1)); G.setAttribute('hv', new T.BufferAttribute(hv, 3)); G.setAttribute('part', new T.BufferAttribute(part, 1)); G.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); G.setIndex(new T.BufferAttribute(idx, 1)); return G;
  };
  // Seyreltilmiş kopya: aynı noktaları kullanır, yalnızca üçgen listesi değişir. c hücresindeki ve aynı yöne bakan noktalar tek noktada toplanır
  M.thin = function (T, G, scale) {
    const P = G.attributes.position.array, N = G.attributes.normal.array, A = G.attributes.part.array, I = G.index.array, n = A.length, rep = new Int32Array(n).fill(-1), cell = new Map();
    for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1]; if (!cell.has(A[a])) cell.set(A[a], []); const L = cell.get(A[a]); if (L.length < 200) L.push(hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2])); } // parçanın kendi örgü sıklığı
    const step = {}; for (const [k, L] of cell) { L.sort((a, b) => a - b); step[k] = L[L.length >> 1] * scale; }
    const H = new Map(), sum = []; const key = (v) => { const c = step[A[v]] || 0.02, x = N[v * 3], y = N[v * 3 + 1], z = N[v * 3 + 2], ax = abs(x), ay = abs(y), az = abs(z), d = ax > ay && ax > az ? (x > 0 ? 0 : 1) : ay > az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; return ((Math.floor((P[v * 3] + 1.5) / c) * 1024 + Math.floor((P[v * 3 + 1] + 0.5) / c)) * 1024 + Math.floor((P[v * 3 + 2] + 1.5) / c)) * 128 + d * 16 + (A[v] & 15); };
    const own = new Int32Array(n); for (let v = 0; v < n; v++) { const k = key(v); let q = H.get(k); if (q === undefined) { q = sum.length; H.set(k, q); sum.push([0, 0, 0, 0, -1, 9]); } own[v] = q; const s = sum[q]; s[0] += P[v * 3]; s[1] += P[v * 3 + 1]; s[2] += P[v * 3 + 2]; s[3]++; }
    for (let v = 0; v < n; v++) { const s = sum[own[v]], d = hypot(P[v * 3] - s[0] / s[3], P[v * 3 + 1] - s[1] / s[3], P[v * 3 + 2] - s[2] / s[3]); if (d < s[5]) { s[5] = d; s[4] = v; } } for (let v = 0; v < n; v++) rep[v] = sum[own[v]][4];
    const out = []; for (let i = 0; i < I.length; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a === b || b === c || a === c) continue;
      const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], wx = P[c * 3] - P[a * 3], wy = P[c * 3 + 1] - P[a * 3 + 1], wz = P[c * 3 + 2] - P[a * 3 + 2];
      const d = (uy * wz - uz * wy) * (N[a * 3] + N[b * 3] + N[c * 3]) + (uz * wx - ux * wz) * (N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1]) + (ux * wy - uy * wx) * (N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]);
      if (d >= 0) out.push(a, b, c); else out.push(a, c, b); // ters dönen üçgen konturu öne çıkarıp siyah nokta yapar
    }
    const g = new T.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(new T.BufferAttribute(new Uint32Array(out), 1)); return g;
  };
  M.ARM = ARM;
})(globalThis);
