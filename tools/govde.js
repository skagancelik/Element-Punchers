// Dövüşçü ağlarını önceden kurar ve js/govde/<simge>.js olarak yazar. Oyun açılırken ağ kurmak zorunda kalmaz.
// mesh.js, body.js, head.js ya da cast.js değişince yeniden çalıştırılır (test bunu denetler).
// meshoptimizer yalnızca burada gerekir: npm i --no-save meshoptimizer && node tools/govde.js [simge...]
// MESHOPT=/yol/node_modules/meshoptimizer/index.js ile başka klasördeki kopya da kullanılabilir.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), js = (f) => path.join(__dirname, '../js', f);
const KAYNAK = ['mesh.js', 'body.js', 'head.js', 'cast.js'], damga = () => { const h = crypto.createHash('sha1'); for (const f of KAYNAK) h.update(fs.readFileSync(js(f), 'utf8').replace(/\r/g, '')); return h.digest('hex').slice(0, 12); };
const HEDEF = [9000, 38000, 120000]; // üçgen sayısı: yansıma ve gölge, dövüş, yakın çekim

// 16 bitlik diziyi komşu farkına çevirir, alt ve üst baytları ayırır: sıkıştırma böyle iyi çalışır (çözen: js/govde.js)
function plan(A, n, w) { const L = A.length / w, B = Buffer.alloc(A.length * 2); let o = 0; for (let c = 0; c < w; c++) { let p = 0; const lo = o, hi = o + L; for (let i = 0; i < L; i++) { let d = (A[i * w + c] - p) & 65535; p = A[i * w + c]; d = d & 32768 ? ((~d & 32767) << 1) | 1 : d << 1; B[lo + i] = d & 255; B[hi + i] = d >> 8; } o += L * 2; } return B; }
async function main(ids) {
  const O = await import(process.env.MESHOPT ? 'file://' + process.env.MESHOPT : 'meshoptimizer'), S = O.MeshoptSimplifier, E = O.MeshoptEncoder; await S.ready; await E.ready; S.useExperimentalFeatures = true;
  globalThis.THREE = require(js('vendor/three.min.js')); for (const f of ['mesh.js', 'body.js', 'head.js', 'cast.js']) require(js(f)); const EP = globalThis.EP, im = damga(); fs.mkdirSync(js('govde'), { recursive: true });
  for (const id of ids.length ? ids : Object.keys(EP.cast)) {
    const G = EP.kurCast(id), a = (k) => G.attributes[k].array, P = a('position'), N = a('normal'), H = a('hv'), AO = a('ao'), PT = a('part'), SI = a('skinIndex'), SW = a('skinWeight'), n = AO.length, W = 9, X = new Float32Array(n * W), r = (k, s) => { const x = Math.sin(k * 127.1 + s) * 43758.5453; return x - Math.floor(x); };
    for (let v = 0; v < n; v++) { let p = 0, q = 0; for (let k = 0; k < 4; k++) { p += SW[v * 4 + k] * r(SI[v * 4 + k], 1.7); q += SW[v * 4 + k] * r(SI[v * 4 + k], 8.3); } X.set([N[v * 3], N[v * 3 + 1], N[v * 3 + 2], H[v * 3], H[v * 3 + 1], H[v * 3 + 2], AO[v], p, q], v * W); } // son iki sayı: kemiklere bağlanışın özeti, eklemlerde nokta kalsın diye
    const src = Uint32Array.from(G.index.array), out = [], info = [];
    for (const t of HEDEF) {
      const [I, err] = S.simplifyWithAttributes(src, P, 3, X, W, [0.35, 0.35, 0.35, 0.5, 0.35, 2, 0.35, 0.8, 0.8], null, t * 3, 0.05, []), idx = Uint32Array.from(I), [remap, m] = E.reorderMesh(idx, true, false); if (m > 65535) throw new Error('nokta çok: ' + m); // idx yerinde yeni sıraya geçer
      const Q = new Int32Array(m * 3), n3 = new Int32Array(m * 3), h3 = new Int32Array(m * 3), si = Buffer.alloc(m * 4), sw = Buffer.alloc(m * 4), one = Buffer.alloc(m * 2);
      for (let v = 0; v < n; v++) { const k = remap[v]; if (k >= m) continue; for (let c = 0; c < 3; c++) { Q[k * 3 + c] = Math.round((P[v * 3 + c] + 1.5) * 16000); n3[k * 3 + c] = Math.round(N[v * 3 + c] * 127); h3[k * 3 + c] = Math.round(Math.max(-1, Math.min(1, H[v * 3 + c])) * 32767); } one[k] = Math.round(AO[v] * 255); one[m + k] = PT[v]; const w = [0, 1, 2, 3].map((c) => Math.round(SW[v * 4 + c] * 255)); w[0] += 255 - w[0] - w[1] - w[2] - w[3]; for (let c = 0; c < 4; c++) { si[m * c + k] = w[c] ? SI[v * 4 + c] : 0; sw[m * c + k] = w[c]; } }
      const code = new Int32Array(idx.length); let top = 0; idx.forEach((x, i) => { code[i] = top - x; if (x === top) top++; }); if (top !== m) throw new Error('sıra bozuk');
      out.push(plan(Q, m, 3), plan(n3, m, 3), plan(h3, m, 3), one, si, sw, plan(code, code.length, 1)); info.push(m, idx.length); process.stdout.write(`${id} ${idx.length / 3} üçgen, ${m} nokta, hata ${err.toFixed(4)}\n`);
    }
    const z = zlib.gzipSync(Buffer.concat(out), { level: 9 }); fs.writeFileSync(js(`govde/${id}.js`), `(globalThis.EP = globalThis.EP || {}).govde = Object.assign(EP.govde || {}, { ${id}: { im: '${im}', n: [${info}], z: '${z.toString('base64')}' } });\n`); console.log(id, (z.length * 1.333 / 1e6).toFixed(2), 'MB');
  }
}
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });
module.exports = { damga };
