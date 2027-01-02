// Bilgisayara karşı bilgisayar maçlarıyla denge tablosu.
// node tools/balance.js [eşleşme başına maç=60] [zorluk 0-2=2]
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');
require('../js/moves.js'); require('../js/engine.js'); require('../js/ai.js');
const EP = globalThis.EP, ids = Object.keys(EP.moves);

function match(a, b, seed, lv, st) {
  const s = EP.create(a, b), A = EP.makeAI(0, lv, seed * 7919 + 1), Z = EP.makeAI(1, lv, seed * 104729 + 5);
  for (let n = 0; n < 60 * 400; n++) {
    EP.step(s, A(s), Z(s));
    if (s.phase === 'fight') st.time++;
    if (s.phase === 'ko' && s.pt > 5) {
      st.rounds++; if (s.time <= 0) st.timeouts++; else if (s.last && s.last.el) st.els++;
      if (s.over) return s.winner;
      EP.nextRound(s);
    }
  }
  throw new Error('maç bitmedi: ' + a + ' ' + b);
}
function pairs(list, N, lv) {
  const st = { time: 0, rounds: 0, timeouts: 0, els: 0 };
  const out = list.map(([a, b]) => {
    let w = 0;
    for (let k = 0; k < N; k++) w += k % 2 ? match(b, a, k + 1, lv, st) === 1 : match(a, b, k + 1, lv, st) === 0;
    return [a, b, (100 * w) / N];
  });
  return { out, st };
}
async function table(N, lv, dmg) {
  const all = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => all.push([a, b])));
  const n = Math.max(1, Math.min(4, os.cpus().length - 1));
  const res = await Promise.all([...Array(n)].map((_, i) => new Promise((ok, no) => {
    const w = new Worker(__filename, { workerData: { list: all.filter((_, k) => k % n === i), N, lv, dmg } });
    w.on('message', ok); w.on('error', no);
  })));
  const st = { time: 0, rounds: 0, timeouts: 0, els: 0 };
  for (const r of res) for (const k in st) st[k] += r.st[k];
  return { out: res.flatMap((r) => r.out), st };
}
function avg(out) {
  const t = {}; for (const [a, b, p] of out) { (t[a] ??= []).push(p); (t[b] ??= []).push(100 - p); }
  return Object.fromEntries(ids.map((k) => [k, t[k].reduce((x, y) => x + y) / t[k].length]));
}
if (!isMainThread) {
  const { list, N, lv, dmg } = workerData;
  if (dmg) for (const k in dmg) EP.stats[k].dmg = dmg[k];
  parentPort.postMessage(pairs(list, N, lv));
} else if (require.main === module) (async () => {
  const { out, st } = await table(+process.argv[2] || 60, +(process.argv[3] ?? 2));
  const tab = {};
  for (const [a, b, p] of out) { (tab[a] ??= {})[b] = Math.round(p); (tab[b] ??= {})[a] = Math.round(100 - p); }
  console.table(tab, ids);
  console.log('ortalama:', Object.entries(avg(out)).map(([k, v]) => k + ' ' + Math.round(v)).join('  '));
  const w = out.map(([a, b, p]) => [Math.abs(p - 50), `${a}-${b} ${Math.round(p)}`]).sort((x, y) => y[0] - x[0]);
  console.log('en dengesiz:', w.slice(0, 8).map((x) => x[1]).join(', '), '| 60/40 dışı:', w.filter((x) => x[0] > 10).length + '/' + w.length);
  console.log('raunt sn', (st.time / st.rounds / 60).toFixed(1), '| süre biten %', ((100 * st.timeouts) / st.rounds).toFixed(0), '| taş hamlesiyle biten %', ((100 * st.els) / st.rounds).toFixed(0));
})();
module.exports = { table, avg, ids };
