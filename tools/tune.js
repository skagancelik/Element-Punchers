// Hasar çarpanlarını ortalama kazanma oranı 50'ye yaklaşacak biçimde arar: node tools/tune.js [tur] [maç]
// Sonucu yalnızca yazdırır; beğenirsen js/moves.js içindeki stats tablosuna elle geçir.
const { table, avg, ids } = require('./balance.js');
(async () => {
  const d = Object.fromEntries(ids.map((k) => [k, globalThis.EP.stats[k].dmg]));
  const T = +process.argv[2] || 7, N = +process.argv[3] || 40;
  for (let i = 0; i < T; i++) {
    const a = avg((await table(N, 2, d)).out);
    console.log(ids.map((k) => `${k} ${d[k].toFixed(3)}→${a[k].toFixed(0)}`).join('  '));
    for (const k of ids) d[k] = Math.min(1.2, Math.max(0.82, d[k] * (1 - 0.0035 * (a[k] - 50))));
  }
  console.log(JSON.stringify(d));
})();
