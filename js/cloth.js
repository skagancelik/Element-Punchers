// Canlanan kumaş ve saç: etek ve palto (ızgara), saç tutamı ve kuşak (zincir). Yalnızca görüntüdür.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const v3 = (x, y, z) => new T.Vector3(x, y, z), S = Math.sin, C = Math.cos, a = v3(), d = v3(), b = v3(), n = v3(), s = v3();
  const rgb = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  const mesh = (scene, mat, V, I) => { const G = new T.BufferGeometry(); for (const [k, q] of [['position', 3], ['normal', 3], ['tone', 4], ['kk', 3]]) G.setAttribute(k, new T.BufferAttribute(new Float32Array(V * q), q)); G.setIndex(I); const m = new T.Mesh(G, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };

  // Etek: kalçaya bağlı koni. Her nokta hem kendi biçimine döner hem de hızını ve bacakları hisseder
  EP.Skirt = class {
    constructor(o, scene, D, share, hue) {
      this.o = o; const c = (this.c = o.cols), r = (this.r = o.rows), full = o.a[1] - o.a[0] > 6.2; this.full = full; this.mat = EP.skinMat(D, true, share); this.mat.defines.ETEK = 1; if (o.inside) { this.mat.U.uIn.value = 1; this.mat.U.cIn.value.set(o.inside); }
      const I = []; for (let j = 0; j < r - 1; j++) for (let i = 0; i < (full ? c : c - 1); i++) { const p = j * c + i, q = j * c + ((i + 1) % c); I.push(p, p + c, q, q, p + c, q + c); } this.m = mesh(scene, this.mat, c * r, I);
      this.rest = []; this.p = []; this.q = []; const A = rgb(o.col), B = rgb(o.hem || o.col), tone = this.m.geometry.attributes.tone.array, kk = this.m.geometry.attributes.kk.array; // kk: kumaşın kendi koordinatı (metre) ve uca uzaklık
      for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
        const v = j / (r - 1), t = o.a[0] + ((o.a[1] - o.a[0]) * i) / (full ? c : c - 1), pl = 1 + S(t * 7 + 0.6) * 0.075 * v + S(t * 11) * 0.03 * v, rx = (o.r[0] + o.flare * v ** 0.85) * pl, rz = (o.r[1] + o.flare * v ** 0.85) * pl;
        this.rest.push(v3(S(t) * rx, o.y - o.len * v, C(t) * rz)); this.p.push(v3()); this.q.push(v3()); const k = o.hem && j >= r - 1 - Math.max(0, Math.round((o.hemW || 0) / (o.len / r))) ? B : A, sh = 0.93 + 0.07 * S(t * 7 + 0.6); kk.set([t * (o.r[0] + o.flare * 0.6), o.len * v, o.len * (1 - v)], (j * c + i) * 3); tone.set([k[0] * sh, k[1] * sh, k[2] * sh, 0], (j * c + i) * 4);
      }
      this.w = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) this.w.push(this.rest[j * c + i].distanceTo(this.rest[j * c + ((i + 1) % c)])); this.fresh = true; this.L = o.len / (r - 1);
      if (o.edge) { const E = []; for (let j = 0; j < r - 1; j++) for (let k = 0; k < 5; k++) { const p = j * 5 + k, q = j * 5 + ((k + 1) % 5); E.push(p, p + 5, q, q, p + 5, q + 5); } this.e = mesh(scene, new T.MeshBasicMaterial({ color: new T.Color(o.edge).multiplyScalar(3.2) }), r * 5, E); this.e.castShadow = false; if (hue) this.e.material.color.set(hue).multiplyScalar(3); }
    }
    tick(rig, size, t, wind, legs, face) {
      if (this.o.inside) this.mat.U.uIn.value = face; // sola dönen dövüşçü aynalanır, kumaşın içi dışı yer değiştirir
      const { c, r, p, q, rest, o } = this, M = rig.B.hips.matrixWorld, fresh = this.fresh, st = o.stiff || 0, dik = M.elements[5] > 0.7 * size && M.elements[13] > 0.66 * size; this.fresh = false; a.setFromMatrixPosition(M); if (!fresh && a.distanceTo(this.at) > 1.2) { this.fresh = true; } (this.at = this.at || v3()).copy(a); const re = fresh || this.fresh; this.fresh = false;
      for (let j = 0; j < r; j++) { const v = j / (r - 1), k = j === 0 ? 1 : 0.32 * (1 - v) ** 2 + 0.035 + st * 0.5; for (let i = 0; i < c; i++) { const z = j * c + i, P = p[z], Q = q[z]; a.copy(rest[z]).applyMatrix4(M); if (re || j === 0) { P.copy(a); Q.copy(a); continue; } const vx = (P.x - Q.x) * 0.93, vy = (P.y - Q.y) * 0.93, vz = (P.z - Q.z) * 0.9; Q.copy(P); P.x += vx + wind + S(t * 0.07 + i * 0.5 + j * 0.4) * 0.0007 * v; P.y += vy - 0.0016 * (1 - (o.light || 0)); P.z += vz + S(t * 0.053 + i * 0.9) * 0.0006 * v; const l = dik ? P.y - Math.max(a.y, 0.03) - 0.08 : 0; P.lerp(a, l > 0 ? Math.min(0.4, k + l * 1.3) : k); } } // ayağa kalkınca belde toplanan kumaş aşağı iner
      const O = this.dis || (this.dis = Array.from({ length: c }, () => v3())); for (let i = 0; i < c; i++) O[i].set(rest[(r - 1) * c + i].x, 0, rest[(r - 1) * c + i].z).transformDirection(M);
      for (let it = 0; it < 3; it++) {
        for (let j = 1; j < r; j++) for (let i = 0; i < c; i++) { const z = j * c + i, P = p[z];
          d.copy(P).sub(p[z - c]); const l = d.length() || 1e-5, L = this.L * size; P.addScaledVector(d, -(l - L * 1.03) / l * (l > L ? 1 : 0.3));
          for (const g of legs) { b.copy(g.b).sub(g.a); d.copy(P).sub(g.a); const u = d.dot(b) / g.l2, h = Math.max(0, Math.min(1, u)); d.addScaledVector(b, -h); const m = d.length(), R = g.r0 + (g.r1 - g.r0) * h;
            if (h === u && m < R * 2.2) { // bacak kumaşın içinde kalır: nokta her zaman eteğin dışına doğru itilir, bacağın öbür yanına kaçmaz
              n.copy(O[i]).addScaledVector(b, -O[i].dot(b) / g.l2); const w = n.length(); if (w > 0.35) { n.divideScalar(w); const k = d.dot(n), y = m * m - k * k; if (y < R * R) { const x = Math.sqrt(R * R - y) - k; if (x > 0) P.addScaledVector(n, Math.min(x, 0.12)); } continue; } }
            if ((g === legs[0] || g === legs[1]) && b.dot(O[i]) > 0.55 * Math.sqrt(g.l2)) { d.copy(P).sub(g.b); const k = d.dot(O[i]), y = d.lengthSq() - k * k; if (y < R * R && k > -0.35) { const x = Math.sqrt(R * R - y) - k; if (x > 0) P.addScaledVector(O[i], Math.min(x, 0.12)); } continue; } // diz eteğe doğru bükülünce kumaş dizin üstünde kalır
            if (m < R && m > 1e-5) P.addScaledVector(d, (R - m) / m); } if (P.y < 0.03) P.y = 0.03; }
        for (let j = 1; j < r; j++) for (let i = 0; i < (this.full ? c : c - 1); i++) { const P = p[j * c + i], Q = p[j * c + ((i + 1) % c)], L = this.w[j * c + i] * size; d.copy(Q).sub(P); const l = d.length() || 1e-5, e = l > L * 1.12 ? (l - L * 1.12) / l : l < L * 0.55 ? (l - L * 0.55) / l : 0; if (e) { P.addScaledVector(d, e * 0.5); Q.addScaledVector(d, -e * 0.5); } }
      }
      if (!dik && o.len > 0.4) for (const g of legs.slice(0, 2)) { b.copy(g.b).sub(g.a); const l = Math.sqrt(g.l2), R = g.r1 * 1.12; for (let i = 0; i < c; i++) if (b.dot(O[i]) > 0.1 * l) for (let j = 1; j < r; j++) { // yerden kalkarken diz hızla öne çıkar: çevresindeki kumaş dizin önünde kapak gibi durur, kısa önlük dize varmaz
        const P = p[j * c + i]; d.copy(P).sub(g.b); const k = d.dot(O[i]), y = Math.sqrt(Math.max(0, d.lengthSq() - k * k)), w = y < R * 1.7 ? 1 : 1 - (y - R * 1.7) / R; if (w > 0 && k < R && k > -0.5) P.addScaledVector(O[i], (R - k) * w); } }
      for (let z = c; z < p.length; z++) if (p[z].y - q[z].y > 0.014) q[z].y = p[z].y - 0.014; // çekilen kumaş yukarı fırlamaz
      const G = this.m.geometry, X = G.attributes.position.array; for (let z = 0; z < p.length; z++) { X[z * 3] = p[z].x; X[z * 3 + 1] = p[z].y; X[z * 3 + 2] = p[z].z; } G.attributes.position.needsUpdate = true; G.computeVertexNormals(); this.m.material.side = T.DoubleSide;
      if (this.e) { const Y = this.e.geometry.attributes.position.array; for (let j = 0; j < r; j++) { const P = p[j * c + (o.edgeAt ? c - 1 : 0)]; for (let k = 0; k < 5; k++) { const w = k * 1.2566; Y.set([P.x + C(w) * 0.0068, P.y, P.z + S(w) * 0.0068], (j * 5 + k) * 3); } } this.e.geometry.attributes.position.needsUpdate = true; }
    }
    show(v) { this.m.visible = v; if (this.e) this.e.visible = v; }
    dispose() { for (const m of [this.m, this.e]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
  };

  // Tutam: ucu incelen saç ya da yassı kuşak. Geniş yüzü kameraya döner
  EP.Strand = class {
    constructor(o, scene, D, share, k) {
      this.o = o; const N = (this.n = o.n), K = (this.K = 6), I = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < K; j++) { const p = i * K + j, q = i * K + ((j + 1) % K); I.push(p, q, p + K, q, q + K, p + K); } this.m = mesh(scene, EP.skinMat(D, true, share), N * K, I);
      this.p = Array.from({ length: N }, () => v3()); this.q = Array.from({ length: N }, () => v3()); const A = rgb(o.col), B = rgb(o.tip || o.col), tone = this.m.geometry.attributes.tone.array; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const h = (i / (N - 1)) ** 1.6, l = 0.9 + 0.1 * C(j * 1.047 + 0.6); tone.set([0, 1, 2].map((c) => (A[c] + (B[c] - A[c]) * h) * l).concat(o.flat ? 0 : -1 - (0.5 + 0.5 * C(j * 1.0472))), (i * K + j) * 4); } this.s = k * 1.7; this.fresh = true;
    }
    tick(rig, face, size, t, wind) {
      const o = this.o, N = this.n, B = rig.B[o.b], L = o.len * size, p = this.p, q = this.q, lift = o.lift || 0, wv = o.wave || 0.4; a.set(...o.at).applyMatrix4(B.matrixWorld); const kick = o.kick || (lift > 0.8 ? [0, 0.35, -1] : [0, -1, -0.3]); s.set(...kick).normalize().transformDirection(B.matrixWorld);
      if (this.fresh || a.distanceTo(p[0]) > 1.2) { this.fresh = false; for (let i = 0; i < N; i++) { p[i].copy(a).addScaledVector(s, L * i); p[i].y -= (1 - lift) * i * i * L * 0.05; p[i].x -= face * i * L * 0.2; q[i].copy(p[i]); } }
      for (let i = 1; i < N; i++) { const P = p[i], Q = q[i], x = (P.x - Q.x) * 0.93, y = (P.y - Q.y) * 0.93, z = (P.z - Q.z) * 0.9, h = i / N; Q.copy(P); P.x += x - face * (o.flat && !lift ? 0.0004 : 0.0014) + S(t * 0.075 + i * 0.55 + this.s) * 0.0011 * wv + wind; P.y += y - 0.0042 * (1 - lift) + S(t * 0.06 + i * 0.7 + this.s * 1.3) * 0.0013 * wv; P.z += z + S(t * 0.053 + i * 0.5 + this.s * 2) * 0.001 * wv; if (i < 4 && !(o.flat && !o.lift)) P.addScaledVector(s, 0.006 * (1 - h) * size); if (P.y < 0.03) P.y = 0.03; }
      p[0].copy(a); q[0].copy(a); for (let k = 0; k < 4; k++) for (let i = 1; i < N; i++) { d.copy(p[i]).sub(p[i - 1]); const l = d.length() || 1e-5, e = (l - L) / l; if (i === 1) p[i].addScaledVector(d, -e); else { p[i].addScaledVector(d, -e * 0.5); p[i - 1].addScaledVector(d, e * 0.5); } }
      const G = this.m.geometry, X = G.attributes.position.array, Y = G.attributes.normal.array, K = this.K; for (let i = 0; i < N; i++) {
        const h = i / (N - 1); d.copy(p[Math.min(N - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize(); b.set(S(t * 0.02 + this.s + i * 0.2) * 0.5, 0.1, 1); s.crossVectors(d, b).normalize(); n.crossVectors(s, d);
        const w = (o.flat ? 0.5 * (0.75 + 0.5 * h) : 0.5 * (0.55 + 1.9 * h * (1 - h)) * (1 - h ** 3) + 0.004) * o.w * size, th = o.flat ? 0.0035 : w * 0.42; for (let j = 0; j < K; j++) { const f = j * 1.0472, x = C(f), y = S(f), z = (i * K + j) * 3; X[z] = p[i].x + s.x * x * w + n.x * y * th; X[z + 1] = p[i].y + s.y * x * w + n.y * y * th; X[z + 2] = p[i].z + s.z * x * w + n.z * y * th; const u = x * (o.flat ? 0.1 : 0.6), v = y >= 0 ? Math.max(y, 0.2) : Math.min(y, -0.2), l = Math.hypot(u, v); Y[z] = (s.x * u + n.x * v) / l; Y[z + 1] = (s.y * u + n.y * v) / l; Y[z + 2] = (s.z * u + n.z * v) / l; }
      } G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true;
    }
    show(v) { this.m.visible = v; }
    dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
  };
})(globalThis);
