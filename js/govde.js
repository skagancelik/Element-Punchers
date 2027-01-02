// Dövüşçü yükleme: hazır ağ (js/govde/<simge>.js) ve boyalı doku (js/doku) gerektiğinde getirilir. Hazır ağları tools/govde.js üretir.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  // hafif: telefonda dokular yarı boyda tutulur, yer ve zaman kazanılır
  EP.hafif = !!(g.matchMedia && matchMedia('(pointer: coarse)').matches);
  const betik = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), hazir = {}, ag = {};

  // Bayt düzlemlerini ve komşu farklarını geri açar (yazan: tools/govde.js)
  function ac(D, o, L, w) { const A = new Int32Array(L * w); for (let c = 0; c < w; c++) { let p = 0; const lo = o.i, hi = lo + L; for (let i = 0; i < L; i++) { const z = D[lo + i] | (D[hi + i] << 8); p = (p + (z & 1 ? ~(z >> 1) : z >> 1)) & 65535; A[i * w + c] = (p << 16) >> 16; } o.i += L * 2; } return A; }
  async function coz(q) {
    const B = Uint8Array.from(atob(q.z), (c) => c.charCodeAt(0)), D = new Uint8Array(await new Response(new Blob([B]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), o = { i: 0 }, out = [];
    for (let k = 0; k < q.n.length; k += 2) {
      const m = q.n[k], c = q.n[k + 1], P = ac(D, o, m, 3), N = ac(D, o, m, 3), H = ac(D, o, m, 3), one = D.subarray(o.i, (o.i += m * 2)), si = D.subarray(o.i, (o.i += m * 4)), sw = D.subarray(o.i, (o.i += m * 4)), X = ac(D, o, c, 1);
      const pos = new Float32Array(m * 3), n4 = new Int8Array(m * 4), h4 = new Int16Array(m * 4), e4 = new Uint8Array(m * 4), i4 = new Uint8Array(m * 4), w4 = new Uint8Array(m * 4), idx = new Uint16Array(c);
      for (let v = 0; v < m; v++) { for (let a = 0; a < 3; a++) { pos[v * 3 + a] = (P[v * 3 + a] & 65535) / 16000 - 1.5; n4[v * 4 + a] = N[v * 3 + a]; h4[v * 4 + a] = H[v * 3 + a]; } e4[v * 4] = one[v]; e4[v * 4 + 1] = one[m + v]; for (let a = 0; a < 4; a++) { i4[v * 4 + a] = si[m * a + v]; w4[v * 4 + a] = sw[m * a + v]; } }
      let top = 0; for (let i = 0; i < c; i++) { const x = top - (X[i] & 65535); idx[i] = x; if (x === top) top++; }
      const G = new T.BufferGeometry(), E = new T.InterleavedBuffer(e4, 4); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(n4, 4, true)); G.setAttribute('hv', new T.BufferAttribute(h4, 4, true)); G.setAttribute('ao', new T.InterleavedBufferAttribute(E, 1, 0, true)); G.setAttribute('part', new T.InterleavedBufferAttribute(E, 1, 1)); G.setAttribute('skinIndex', new T.BufferAttribute(i4, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(w4, 4, true)); G.setIndex(new T.BufferAttribute(idx, 1)); out.push(G);
    }
    return { low: out[0], mid: out[1], geo: out[2] };
  }
  // Ağ: low yansıma ve gölge, mid dövüş, geo yakın çekim. Hazırı yoksa yerinde kurulur, bu bir iki saniye sürer
  EP.buildCast = (id) => ag[id] || (ag[id] = (() => { const geo = EP.kurCast(id); return { geo, mid: EP.mesh.thin(T, geo, 2), low: EP.mesh.thin(T, geo, 4.5) }; })());
  EP.dovuscuYukle = (id) => hazir[id] || (hazir[id] = (async () => {
    if (EP.INSAN.includes(id)) try { await betik(`js/insan/${id}.js`).catch(() => betik(`js/insan/${id}.js`)); await EP.insanYukle(id); return; } catch (e) { console.warn('insan modeli açılmadı', id, e); } // açılmazsa eski gövde kurulur
    await Promise.all([`govde/${id}`, `doku/${id}`, `doku/${id}_yuz`, `doku/${id}_yan`].map((f) => betik(`js/${f}.js`).catch(() => betik(`js/${f}.js`)).catch(() => {})));
    const q = EP.govde && EP.govde[id]; if (q && !ag[id]) { try { ag[id] = await coz(q); } catch (e) { /* eski tarayıcı: buildCast kurar */ } q.z = null; } EP.buildCast(id);
    await Promise.race([Promise.all(['', '_yuz', '_yan'].filter((x) => EP.doku && EP.doku[id + x]).map((x) => EP.sheetTex(id + x).ready)), wait(15000)]);
  })());
})(globalThis);
