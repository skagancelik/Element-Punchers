// İskeleti duruşa oturtur: omurga, iki kemikli kol ve bacak çözümü, bilek burulması ve parmaklar.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const M = EP.mesh, N = M.LEN, J = M.JOINT, D = Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4(), a = V(), b = V(), c = V(), d = V(), e = V();
  const quat = (o, lean, tilt, yaw) => o.setFromAxisAngle(Z, -lean * D).multiply(q1.setFromAxisAngle(X, tilt * D)).multiply(q2.setFromAxisAngle(Y, yaw * D));
  // y ekseni kemiğin tersine, z ekseni bükülme yönüne bakan dönüş
  function frame(q, dir, bend) { b.copy(dir).negate(); c.copy(bend).addScaledVector(dir, -bend.dot(dir)); if (c.lengthSq() < 1e-8) c.set(0.01, 0, 1).addScaledVector(dir, -(dir.x * 0.01 + dir.z)); c.normalize(); d.crossVectors(b, c); m1.makeBasis(d, b, c); return q.setFromRotationMatrix(m1); }

  EP.Rig = class {
    // cast: { geo, mat, size, arm, leg, wide }
    constructor(C) {
      this.C = C; this.root = new T.Group(); this.bones = M.bones.map((b) => { const o = new T.Bone(); o.position.set(...b.p); o.quaternion.setFromAxisAngle(Z, b.r); o.updateMatrix(); return o; }); this.B = {}; M.bones.forEach((b, i) => (this.B[b.n] = this.bones[i]));
      const inv = this.bones.map((o) => o.matrix.clone().invert()); for (const o of this.bones) this.root.add(o);
      this.skel = new T.Skeleton(this.bones, inv); this.mesh = new T.SkinnedMesh(C.geo, C.mat); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.root.add(this.mesh); this.mesh.bind(this.skel, new T.Matrix4());
      this.pq = new T.Quaternion(); this.cq = new T.Quaternion(); this.hq = new T.Quaternion(); this.sq = new T.Quaternion(); this.v = { p: V(), c: V(), s: V(), t: V(), k: V(), u: V(), w: V(), n: V(), h: V(), d1: V() }; this.bilek = V();
      this.fist = [V(), V()]; this.toe = [V(), V()]; this.headAt = V(); this.chestAt = V();
    }
    apply(p) {
      const B = this.B, v = this.v, C = this.C, aS = C.arm || 1, lS = C.leg || 1, W = C.wide || 1; quat(this.pq, p.pl, p.pt, p.pw); quat(this.cq, p.cl, p.ct, p.cw); quat(this.hq, p.hl, p.ht, p.hw);
      v.p.set(p.px, p.py * lS, p.pz); B.hips.position.copy(v.p); B.hips.quaternion.copy(this.pq);
      this.sq.copy(this.pq).slerp(this.cq, 0.5); const at = (bone, from, off, q) => bone.position.copy(e.set(...off).applyQuaternion(q)).add(from);
      at(B.spine, v.p, [0, 0.14, 0], this.pq); B.spine.quaternion.copy(this.sq); at(B.chest, B.spine.position, [0, 0.17, -0.01], this.sq); B.chest.quaternion.copy(this.cq); v.c.copy(B.chest.position); this.chestAt.copy(v.c);
      at(B.neck, v.c, [0, 0.23, -0.015], this.cq); B.neck.quaternion.copy(this.cq).slerp(this.hq, 0.45); at(B.head, B.neck.position, [0, 0.078, 0.024], B.neck.quaternion); B.head.quaternion.copy(this.hq); B.head.scale.setScalar(C.head || 1.03); this.headAt.copy(e.set(0, 0.08, 0.03).applyQuaternion(this.hq)).add(B.head.position);
      for (const s of [1, -1]) this.limb(p, s, s > 0 ? 'L' : 'R', aS, lS, W);
    }
    limb(p, s, Q, aS, lS, W) {
      const B = this.B, v = this.v, i = s > 0 ? 0 : 1;
      // kol
      v.s.set((J.shoulder[0]) * s * W, J.shoulder[1] - J.chest[1], J.shoulder[2] - J.chest[2]); v.t.set(p[Q + 'x'], p[Q + 'y'], p[Q + 'z']).multiplyScalar(aS); if (p.el && s < 0) v.t.lerp(e.set(p.el[0], p.el[1], p.el[2]).sub(v.c), p.el[3]); // el: sağ elin gövdeden bağımsız hedefi, elq: parmakların ve avucun baktığı yön
      // omuz, uzanan ele doğru biraz kayar
      v.u.copy(v.s).applyQuaternion(this.cq); v.w.copy(v.t).sub(v.u); const far = Math.min(1, v.w.length() / 0.6); v.u.addScaledVector(v.w.normalize(), 0.045 * far * far); v.s.copy(v.u).add(v.c); v.t.add(v.c); v.t.y = Math.max(0.05, v.t.y); // el yere batmaz
      const l1 = N.upper * aS, l2 = N.fore * aS; v.w.copy(v.t).sub(v.s); let L = v.w.length(); const mx = (l1 + l2) * 0.985; if (L > mx) { v.w.multiplyScalar(mx / L); L = mx; } if (L < 0.2) { v.w.multiplyScalar(0.2 / (L || 1)); L = 0.2; } v.t.copy(v.s).add(v.w); const dir = v.w.divideScalar(L);
      const ea = p[Q + 'e'] * D; v.n.set(s, 0, 0).applyQuaternion(this.cq).multiplyScalar(Math.sin(ea)); v.n.y -= Math.cos(ea); v.n.x -= 0.35; v.n.addScaledVector(dir, -v.n.dot(dir)).normalize();
      const ca = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), h = l1 * Math.sqrt(Math.max(0, 1 - ca * ca)); v.k.copy(v.s).addScaledVector(dir, l1 * ca).addScaledVector(v.n, h);
      for (let z = 0; z < 6 && v.k.y < 0.06; z++) { v.n.y += 0.35; v.n.addScaledVector(dir, -v.n.dot(dir)).normalize(); v.k.copy(v.s).addScaledVector(dir, l1 * ca).addScaledVector(v.n, h); } // dirsek yere batmaz, yana kalkar
      a.copy(v.k).sub(v.s).normalize(); v.h.copy(v.t).sub(v.k).normalize(); v.n.negate(); // ön kol dirseğin ters yönüne bükülür
      const up = B['arm' + Q], fo = B['fore' + Q], tw = B['twist' + Q], ha = B['hand' + Q]; up.position.copy(v.s); frame(up.quaternion, a, v.n); fo.position.copy(v.k); frame(fo.quaternion, v.h, v.n);
      const roll = -p[Q + 'r'] * D * s; tw.position.copy(v.k); tw.quaternion.copy(fo.quaternion).multiply(q1.setFromAxisAngle(Y, roll * 0.55)); ha.position.copy(v.k).addScaledVector(v.h, l2); ha.quaternion.copy(fo.quaternion).multiply(q1.setFromAxisAngle(Y, roll));
      if (p.elq && s < 0 && p.el) { b.copy(v.d1.set(...p.elq.d)).normalize().negate(); d.set(...p.elq.n); d.addScaledVector(b, -d.dot(b)).normalize(); c.crossVectors(d, b); m1.makeBasis(d, b, c); ha.quaternion.slerp(q2.setFromRotationMatrix(m1), p.el[3]); tw.quaternion.slerp(q2.copy(ha.quaternion), 0.5 * p.el[3]); q2.setFromUnitVectors(a.set(0, -1, 0).applyQuaternion(tw.quaternion), v.h); tw.quaternion.premultiply(q2); }
      if (s < 0) this.bilek.copy(ha.position);
      const cu = p[Q + 'c']; if (!(p.elq && s < 0)) ha.quaternion.multiply(q1.setFromAxisAngle(Z, s * (1 - cu) * 0.25));
      const hs = this.C.hand || 1; ha.scale.setScalar(hs);
      M.FING.forEach((f, n) => {
        let from = ha, off = e.set(0.004 * s, -(0.088 - (n === 3 ? 0.008 : n === 1 ? -0.003 : 0)), f[0]);
        const sp = (1 - cu) * (1.5 - n) * 0.1, cr = [1.42, 1.62, 1.05].map((m, k) => m * Math.max(0.1 + n * 0.05, cu) * (k === 0 && cu < 0.9 ? 0.8 : 1));
        for (let k = 0; k < 3; k++) { const o = B[`f${n}${k}${Q}`]; o.position.copy(off).multiplyScalar(hs).applyQuaternion(from.quaternion).add(from.position); o.quaternion.copy(from.quaternion).multiply(q1.setFromAxisAngle(Z, -s * cr[k])); if (!k) o.quaternion.multiply(q1.setFromAxisAngle(X, -sp)); o.scale.setScalar(hs); from = o; off = e.set(0, -f[1 + k], 0); }
      });
      const t0 = B['t0' + Q], t1 = B['t1' + Q]; t0.position.set(-0.006 * s, -0.026, 0.03).multiplyScalar(hs).applyQuaternion(ha.quaternion).add(ha.position); t0.quaternion.copy(ha.quaternion).multiply(q1.setFromAxisAngle(Y, s * cu * 0.75)).multiply(q2.setFromAxisAngle(X, cu * 0.35)); t0.scale.setScalar(hs);
      t1.position.set(-0.006 * s, -0.036, 0.024).multiplyScalar(hs).applyQuaternion(t0.quaternion).add(t0.position); t1.quaternion.copy(t0.quaternion).multiply(q1.setFromAxisAngle(X, cu * 0.9)); t1.scale.setScalar(hs);
      this.fist[i].copy(e.set(0, -0.09 * hs, 0).applyQuaternion(ha.quaternion)).add(ha.position);
      // bacak
      const q = Q.toLowerCase(), th = B['thigh' + Q], sh = B['shin' + Q], ft = B['foot' + Q], to = B['toe' + Q], m1l = N.thigh * lS, m2l = N.shin * lS;
      v.s.set(J.hip[0] * s, J.hip[1] - J.hips[1], 0).applyQuaternion(this.pq).add(v.p); v.t.set(p[q + 'x'] * lS, Math.max(N.ankle, p[q + 'y'] * lS - (lS - 1) * N.ankle), p[q + 'z'] * lS); v.w.copy(v.t).sub(v.s); L = v.w.length(); const xl = (m1l + m2l) * 0.992; if (L > xl) { v.w.multiplyScalar(xl / L); L = xl; } if (L < 0.2) { v.w.multiplyScalar(0.2 / (L || 1)); L = 0.2; } v.t.copy(v.s).add(v.w); const ld = v.w.divideScalar(L);
      const yw = p[q + 'w'] * D, pw = p.pw * D, ka = p[q + 'k'] * D; v.n.set(Math.sin(yw) + Math.sin(pw), 0.5, Math.cos(yw) + Math.cos(pw)).normalize(); e.set(s, 0, 0).applyQuaternion(this.pq); v.n.multiplyScalar(Math.cos(ka)).addScaledVector(e, Math.sin(ka)); v.n.addScaledVector(ld, -v.n.dot(ld)).normalize();
      const cb = (m1l * m1l + L * L - m2l * m2l) / (2 * m1l * L), hh = m1l * Math.sqrt(Math.max(0, 1 - cb * cb)); v.k.copy(v.s).addScaledVector(ld, m1l * cb).addScaledVector(v.n, hh); a.copy(v.k).sub(v.s).normalize(); v.h.copy(v.t).sub(v.k).normalize();
      th.position.copy(v.s); frame(th.quaternion, a, v.n); sh.position.copy(v.k); frame(sh.quaternion, v.h, v.n); ft.position.copy(v.t);
      // ayak: yerdeyken yere, havadayken baldıra göre durur
      const pit = p[q + 'p'] * D, air = Math.min(1, Math.max(0, (p[q + 'y'] - 0.22) / 0.2)); ft.quaternion.setFromAxisAngle(Y, yw).multiply(q1.setFromAxisAngle(X, pit)); if (air > 0) { q2.copy(sh.quaternion).multiply(q1.setFromAxisAngle(X, pit * 0.8 + 0.15)); ft.quaternion.slerp(q2, air); }
      to.position.set(0, -0.05, 0.115).applyQuaternion(ft.quaternion).add(ft.position); const bendT = air < 0.5 ? Math.max(0, Math.min(0.9, pit)) : 0; to.quaternion.copy(ft.quaternion).multiply(q1.setFromAxisAngle(X, -bendT)); this.toe[i].copy(to.position);
    }
  };
})(globalThis);
