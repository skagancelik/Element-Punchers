// Oyunu gerçek tarayıcıda açar, bütün dövüşçüleri dövüştürür ve hata arar. Playwright kurulu olmalı.
// node tools/smoke.js [ekran görüntüsü klasörü]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const dir = process.argv[2]; if (dir) fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), url = 'file://' + path.resolve(__dirname, '../index.html'), errs = [];
  await Promise.all([[['H', 'He', 0], ['C', 'O', 1]], [['Ne', 'Na', 2], ['Cl', 'Fe', 0]]].map(async (list) => {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); let now = 'açılış'; p.on('pageerror', (e) => errs.push(`${now}: ${e.stack}`)); p.on('console', (m) => { if (m.type() === 'error' && /shader|WebGL/i.test(m.text())) errs.push(`${now}: ${m.text().slice(0, 800)}`); });
    await p.goto(url); await p.waitForFunction(() => globalThis.EP && EP.ready, null, { timeout: 90000 });
    for (const [x, y, st] of list) {
      now = `${x}-${y}`; const r = await p.evaluate(([x, y, st]) => {
        const s = EP.debug.start(x, y, 'cpu', st); EP.debug.auto = EP.makeAI(0, 2, 5); let n = 0; const t = performance.now();
        while (EP.state.mode === 'fight' && n++ < 30000) { EP.state.t++; EP.debug.tick(); if (n % 400 === 0) EP.debug.draw(); }
        EP.debug.draw(); return { mode: EP.state.mode, over: s.over, n, ms: Math.round(performance.now() - t) };
      }, [x, y, st]);
      if (r.mode !== 'result' || !r.over) errs.push(`${now}: maç sonuç ekranına ulaşmadı`); console.log(`${now} tamam, ${r.n} kare, ${r.ms} ms`); if (dir) await p.screenshot({ path: path.join(dir, `${now}.png`) });
    }
  }));
  await b.close(); if (errs.length) { console.error(errs.join('\n')); process.exit(1); } console.log('Tarayıcı denemesi hatasız.');
})();
