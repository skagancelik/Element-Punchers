// Gerçek insan modelinden gelen dövüşçüyü paketler: js/insan/<simge>.js (ağ, kemik, yüz ifadesi, dokular).
// Girdiyi tools/insan/ içindeki Blender betikleri üretir. Kullanım: MESHOPT=... node tools/insan.js <simge> <girdi klasörü>
const fs = require('fs'), path = require('path'), zlib = require('zlib');
async function main(id, kl) {
  const O = await import(process.env.MESHOPT ? 'file://' + process.env.MESHOPT : 'meshoptimizer'), S = O.MeshoptSimplifier, E = O.MeshoptEncoder; await S.ready; await E.ready; S.useExperimentalFeatures = true;
  const J = JSON.parse(fs.readFileSync(path.join(kl, id + '.json'))), B = fs.readFileSync(path.join(kl, id + '.bin')), al = (k, T) => { const [o, l] = J.bas[k]; return new T(B.buffer.slice(B.byteOffset + o, B.byteOffset + o + l)); };
  const out = [], yaz = (b) => out.push(Buffer.from(b.buffer, b.byteOffset, b.byteLength));
  // Komşu farkı ve bayt düzlemi: 16 bitlik sayılar böyle iyi sıkışır
  const plan = (A, w) => { const L = A.length / w, D = Buffer.alloc(A.length * 2); let o = 0; for (let c = 0; c < w; c++) { let p = 0; for (let i = 0; i < L; i++) { let d = (A[i * w + c] - p) & 65535; p = A[i * w + c]; d = d & 32768 ? ((~d & 32767) << 1) | 1 : d << 1; D[o + i] = d & 255; D[o + L + i] = d >> 8; } o += L * 2; } out.push(D); };
  const P = al('p', Float32Array), N = al('n', Float32Array), U = al('u', Float32Array), I = al('i', Uint32Array), SI = al('si', Uint8Array), SW = al('sw', Float32Array), PT = al('pt', Uint8Array), n = PT.length;
  // üç sıklık, tek nokta dizisi: geo bütün, mid dövüş, low gölge ve yansıma
  const W = 6, X = new Float32Array(n * W); for (let v = 0; v < n; v++) X.set([N[v * 3], N[v * 3 + 1], N[v * 3 + 2], U[v * 2] * 4, U[v * 2 + 1] * 4, PT[v]], v * W);
  const LOD = [[9000, 0.06], [24000, 0.02]].map(([t, e]) => { const [q, err] = S.simplifyWithAttributes(I, P, 3, X, W, [0.3, 0.3, 0.3, 0.6, 0.6, 1], null, t * 3, e, []); console.log('üçgen', q.length / 3, 'hata', err.toFixed(4)); return Uint32Array.from(q); });
  const tum = Uint32Array.from(I), [re, m] = E.reorderMesh(tum, true, false); if (m > 65535) throw new Error('nokta çok ' + m); const sira = (A, w, T) => { const Q = new T(m * w); for (let v = 0; v < n; v++) if (re[v] < m) for (let c = 0; c < w; c++) Q[re[v] * w + c] = A(v, c); return Q; };
  plan(sira((v, c) => Math.round((P[v * 3 + c] + 1.5) * 16000), 3, Int32Array), 3); yaz(sira((v, c) => Math.round(N[v * 3 + c] * 127), 3, Int8Array)); plan(sira((v, c) => Math.round(U[v * 2 + c] * 32768), 2, Int32Array), 2); yaz(sira((v, c) => SI[v * 4 + c], 4, Uint8Array)); yaz(sira((v, c) => Math.round(SW[v * 4 + c] * 255), 4, Uint8Array)); yaz(sira((v) => PT[v], 1, Uint8Array));
  const L3 = [...LOD.map((q) => q.map((x) => re[x])), tum], ni = L3.map((q) => q.length); for (const q of L3) plan(Int32Array.from(q), 1);
  const mor = (k, r, say) => { const A = al(k, Float32Array), d = []; for (let v = 0; v < A.length / 3; v++) { const t = r ? r[v] : v; if (t < say && Math.hypot(A[v * 3], A[v * 3 + 1], A[v * 3 + 2]) > 0.00015) d.push([t, v]); } d.sort((a, b) => a[0] - b[0]); plan(Int32Array.from(d.map((q) => q[0])), 1); yaz(Int16Array.from(d.flatMap(([, v]) => [0, 1, 2].map((c) => Math.round(A[v * 3 + c] * 400000))))); return d.length; };
  const nm = J.ifade.map((k) => mor('m_' + k, re, m));
  // saç: üç sıralı yüzey şeritleri
  const hp = al('hp', Float32Array), hn = al('hn', Float32Array), hu = al('hu', Float32Array), hc = al('hc', Float32Array), hi = al('hi', Uint32Array), h = hp.length / 3; if (h > 65535) throw new Error('saç noktası çok ' + h);
  plan(Int32Array.from(hp, (x) => Math.round((x + 1.5) * 16000)), 3); yaz(Int8Array.from(hn, (x) => Math.round(x * 127))); plan(Int32Array.from(hu, (x) => Math.round(x * 32768)), 2); yaz(Uint8Array.from(hc, (x) => Math.round(Math.sqrt(Math.min(1, x)) * 255)));
  const Y = new Float32Array(h * 5); for (let v = 0; v < h; v++) Y.set([hn[v * 3], hn[v * 3 + 1], hn[v * 3 + 2], hu[v * 2] * 2, hu[v * 2 + 1]], v * 5); const [hm] = S.simplifyWithAttributes(hi, hp, 3, Y, 5, [0.05, 0.05, 0.05, 0.1, 0.1], null, 13000 * 3, 0.05, []); console.log('saç', hi.length / 3, hm.length / 3); plan(Int32Array.from(hi), 1); plan(Int32Array.from(hm), 1);
  const nh = J.ifade.map((k) => mor('hm_' + k, null, h)), z = zlib.gzipSync(Buffer.concat(out), { level: 9 }), img = (k) => 'data:image/webp;base64,' + fs.readFileSync(path.join(kl, `${id}_${k}.webp`)).toString('base64');
  const yol = path.join(__dirname, `../js/insan/${id}.js`), q = { n: [m, ...ni, h, hi.length, hm.length], nm, nh, ifade: J.ifade, kemik: J.kemik, olcu: J.olcu, renk: img('renk'), kab: img('kab'), orm: img('orm'), sac: img('sac'), z: z.toString('base64') }; fs.mkdirSync(path.dirname(yol), { recursive: true });
  fs.writeFileSync(yol, `(globalThis.EP = globalThis.EP || {}).insan = Object.assign(EP.insan || {}, { ${id}: ${JSON.stringify(q)} });\n`); console.log(id, m, 'nokta', (fs.statSync(yol).size / 1e6).toFixed(2), 'MB');
}
main(...process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });
