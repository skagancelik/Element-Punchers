// Oyunu gerçek tarayıcıda açar, bütün dövüşçüleri dövüştürür ve hata arar. Playwright kurulu olmalı.
// node tools/smoke.js [ekran görüntüsü klasörü]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const dir = process.argv[2]; if (dir) fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), url = 'file://' + path.resolve(__dirname, '../index.html'), errs = [];
  await Promise.all([['H', 'He', 0], ['C', 'O', 1], ['Ne', 'Na', 2], ['Cl', 'Fe', 0]].map(async ([x, y, st]) => {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => errs.push(`${x}-${y}: ${e.stack}`));
    await p.goto(url); await p.waitForFunction(() => globalThis.EP && EP.debug);
    const r = await p.evaluate(([x, y, st]) => {
      const s = EP.debug.start(x, y, 'cpu', st); EP.debug.auto = EP.makeAI(0, 2, 5); let n = 0, t = 0;
      while (EP.state.mode === 'fight' && n++ < 30000) { EP.state.t++; EP.debug.tick(); if (EP.state.mode === 'fight' && n % 3 === 0) { const a = performance.now(); EP.debug.draw(); t += performance.now() - a; } }
      return { mode: EP.state.mode, over: s.over, ms: (t / (n / 3)).toFixed(2) };
    }, [x, y, st]);
    if (r.mode !== 'result' || !r.over) errs.push(`${x}-${y}: maç sonuç ekranına ulaşmadı`); console.log(`${x}-${y} tamam, kare çizimi ${r.ms} ms`);
    if (dir) await p.screenshot({ path: path.join(dir, `${x}-${y}.png`) });
  }));
  await b.close(); if (errs.length) { console.error(errs.join('\n')); process.exit(1); } console.log('Tarayıcı denemesi hatasız.');
})();
