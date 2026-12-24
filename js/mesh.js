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
        const f = (v) => toBind(b, [v[0] * s, v[1], v[2]]), q = { t: p.t, bone: b.i, k: p.k, sub: p.sub, tag: p.tag };
        if (p.t === 0) { q.a = f(p.a); q.c = f(p.c); q.r0 = p.r0; q.r1 = p.r1; q.R = max(p.r0, p.r1); q.lo = [0, 1, 2].map((i) => min(q.a[i], q.c[i]) - q.R); q.hi = [0, 1, 2].map((i) => max(q.a[i], q.c[i]) + q.R); }
        else {
          q.a = f(p.a); q.r = p.r; q.q = p.q || 0; const r = p.rot || [0, 0, 0], m = rot({ rot: [r[0], r[1] * s, r[2] * s] }), c = Math.cos(b.r), i = Math.sin(b.r);
          q.m = [c * m[0] - i * m[3], c * m[1] - i * m[4], c * m[2] - i * m[5], i * m[0] + c * m[3], i * m[1] + c * m[4], i * m[2] + c * m[5], m[6], m[7], m[8]];
          const e = [0, 1, 2].map((j) => abs(q.m[j * 3]) * p.r[0] + abs(q.m[j * 3 + 1]) * p.r[1] + abs(q.m[j * 3 + 2]) * p.r[2] + q.q); q.lo = e.map((v, j) => q.a[j] - v); q.hi = e.map((v, j) => q.a[j] + v);
        }
        out.push(q);
      }
    }
    return out;
  }
  function dist(p, x, y, z) {
    if (p.t === 0) {
      const bx = p.c[0] - p.a[0], by = p.c[1] - p.a[1], bz = p.c[2] - p.a[2], ax = x - p.a[0], ay = y - p.a[1], az = z - p.a[2], h = max(0, min(1, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz + 1e-9)));
      return hypot(ax - bx * h, ay - by * h, az - bz * h) - (p.r0 + (p.r1 - p.r0) * h);
    }
    const m = p.m, dx = x - p.a[0], dy = y - p.a[1], dz = z - p.a[2], u = m[0] * dx + m[3] * dy + m[6] * dz, v = m[1] * dx + m[4] * dy + m[7] * dz, w = m[2] * dx + m[5] * dy + m[8] * dz, r = p.r;
    if (p.t === 1) { const a = u / r[0], b = v / r[1], c = w / r[2], k0 = sqrt(a * a + b * b + c * c), d = a / r[0], e = b / r[1], f = c / r[2], k1 = sqrt(d * d + e * e + f * f); return k1 < 1e-6 ? -min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1; }
    const a = abs(u) - r[0], b = abs(v) - r[1], c = abs(w) - r[2]; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - p.q;
  }

  // Bir parça listesini ağa çevirir. o: { cell, part, soft, rigid }
  M.piece = function (list, o) {
    const pr = expand(list), h = o.cell || 0.011, pad = h * 3 + 0.03, lo = [9, 9, 9], hi = [-9, -9, -9];
    for (const p of pr) if (!p.sub) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p.lo[i]); hi[i] = max(hi[i], p.hi[i]); }
    for (let i = 0; i < 3; i++) { lo[i] -= h * 3; hi[i] += h * 3; }
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, sy = nx, sz = nx * ny, F = new Float32Array(nx * ny * nz).fill(0.09);
    for (const p of pr) {
      const e = p.sub ? p.k : pad + p.k, a = [0, 1, 2].map((i) => max(0, Math.floor((p.lo[i] - e - lo[i]) / h))), n = [nx, ny, nz], b = [0, 1, 2].map((i) => min(n[i] - 1, Math.ceil((p.hi[i] + e - lo[i]) / h))), k = p.k;
      for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) { let i = z * sz + y * sy + a[0]; for (let x = a[0]; x <= b[0]; x++, i++) {
        const d = dist(p, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h), f = F[i];
        if (p.sub) { const q = max(k - abs(f + d), 0) / k; F[i] = max(f, -d) + q * q * k * 0.25; } else { const q = max(k - abs(f - d), 0) / k; F[i] = min(f, d) - q * q * k * 0.25; }
      } }
    }
    const at = (x, y, z) => { x = (x - lo[0]) / h; y = (y - lo[1]) / h; z = (z - lo[2]) / h; const X = max(0, min(nx - 2, x | 0)), Y = max(0, min(ny - 2, y | 0)), Z = max(0, min(nz - 2, z | 0)), i = Z * sz + Y * sy + X; x -= X; y -= Y; z -= Z;
      return ((F[i] * (1 - x) + F[i + 1] * x) * (1 - y) + (F[i + sy] * (1 - x) + F[i + sy + 1] * x) * y) * (1 - z) + ((F[i + sz] * (1 - x) + F[i + sz + 1] * x) * (1 - y) + (F[i + sz + sy] * (1 - x) + F[i + sz + sy + 1] * x) * y) * z; };
    // yüzey ağı
    const id = new Int32Array(F.length).fill(-1), pos = [], idx = [];
    const C = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const i = z * sz + y * sy + x; let m = 0; for (let c = 0; c < 8; c++) if (F[i + C[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
      let px = 0, py = 0, pz = 0, n = 0;
      for (const [a, b] of ED) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const fa = F[i + C[a]], t = fa / (fa - F[i + C[b]]); px += (a & 1) + ((b & 1) - (a & 1)) * t; py += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      id[i] = pos.length / 3; pos.push(lo[0] + (x + px / n) * h, lo[1] + (y + py / n) * h, lo[2] + (z + pz / n) * h);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = z * sz + y * sy + x, s = F[i] < 0;
      if (s !== F[i + 1] < 0) quad(id[i - sy - sz], id[i - sz], id[i], id[i - sy], s);
      if (s !== F[i + sy] < 0) quad(id[i - 1 - sz], id[i - 1], id[i], id[i - sz], s);
      if (s !== F[i + sz] < 0) quad(id[i - 1 - sy], id[i - sy], id[i], id[i - 1], s);
    }
    const V = pos.length / 3, nor = new Float32Array(V * 3), ao = new Float32Array(V), si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), soft = o.soft || 0.014, e = h * 0.9;
    const byBone = new Map(); for (const p of pr) if (!p.sub) { if (!byBone.has(p.bone)) byBone.set(p.bone, []); byBone.get(p.bone).push(p); }
    for (let v = 0; v < V; v++) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let a = at(x + e, y, z) - at(x - e, y, z), b = at(x, y + e, z) - at(x, y - e, z), c = at(x, y, z + e) - at(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
      nor[v * 3] = a; nor[v * 3 + 1] = b; nor[v * 3 + 2] = c; let q = 0; for (const [d, w] of o.cell < 0.008 ? [[0.006, 0.5], [0.014, 0.5]] : [[0.018, 0.5], [0.045, 0.5]]) q += w * max(0, min(1, at(x + a * d, y + b * d, z + c * d) / d)); ao[v] = 0.25 + 0.75 * q;
      if (o.rigid) { si[v * 4] = M.bone[o.rigid].i; sw[v * 4] = 1; continue; }
      const L = []; let best = 9; for (const [bn, ps] of byBone) { const sd = M.bones[bn].side; if (sd && sd * x < -0.0005) continue; let d = 9; for (const p of ps) d = min(d, dist(p, x, y, z)); L.push([d, bn]); best = min(best, d); }
      L.sort((p, r) => p[0] - r[0]); let sum = 0; for (let k = 0; k < 4 && k < L.length; k++) { const w = exp(-(L[k][0] - best) / soft); si[v * 4 + k] = L[k][1]; sw[v * 4 + k] = w; sum += w; } for (let k = 0; k < 4; k++) sw[v * 4 + k] /= sum;
    }
    return { pos: new Float32Array(pos), nor, ao, si, sw, idx, part: o.part || 0 };
  };

  // Parçaları tek geometride toplar. xf: dövüşçüye özel oran değişimi (kemiklerle birlikte uygulanır)
  M.merge = function (T, L) {
    let V = 0, I = 0; for (const q of L) { V += q.ao.length; I += q.idx.length; }
    const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), ao = new Float32Array(V), part = new Float32Array(V), si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), idx = new Uint32Array(I); let v = 0, i = 0;
    for (const q of L) { pos.set(q.pos, v * 3); nor.set(q.nor, v * 3); ao.set(q.ao, v); part.fill(q.part, v, v + q.ao.length); si.set(q.si, v * 4); sw.set(q.sw, v * 4); for (let k = 0; k < q.idx.length; k++) idx[i + k] = q.idx[k] + v; v += q.ao.length; i += q.idx.length; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('ao', new T.BufferAttribute(ao, 1)); G.setAttribute('part', new T.BufferAttribute(part, 1)); G.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); G.setIndex(new T.BufferAttribute(idx, 1)); return G;
  };
  M.ARM = ARM;
})(globalThis);
