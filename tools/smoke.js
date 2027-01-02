// Oyunu gerçek tarayıcıda açar, bütün dövüşçüleri dövüştürür ve hata arar. Playwright kurulu olmalı.
// node tools/smoke.js [ekran görüntüsü klasörü]
// Yükleme sırasında başlık çizilmesin, ekran kartsız makinede beklemeyi uzatır
const HAZIR = () => { if (globalThis.EP && EP.debug) EP.debug.hold = true; return globalThis.EP && EP.ready; };
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const dir = process.argv[2]; if (dir) fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), url = 'file://' + path.resolve(__dirname, '../index.html'), errs = [];
  await Promise.all([[['H', 'He', 0], ['C', 'O', 1]], [['Ne', 'Na', 2], ['Cl', 'Fe', 0]]].map(async (list) => {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); let now = 'açılış'; p.on('pageerror', (e) => errs.push(`${now}: ${e.stack}`)); p.on('console', (m) => { if (m.type() === 'error' && /shader|WebGL/i.test(m.text())) errs.push(`${now}: ${m.text().slice(0, 800)}`); });
    await p.goto(url, { waitUntil: 'commit' }); await p.waitForFunction(HAZIR, null, { timeout: 180000 });
    for (const [x, y, st] of list) {
      now = `${x}-${y}`; const r = await p.evaluate(([x, y, st]) => {
        const s = EP.debug.start(x, y, 'cpu', st); EP.debug.auto = EP.makeAI(0, 2, 5); let n = 0; const t = performance.now();
        while (EP.state.mode === 'fight' && n++ < 30000) { EP.state.t++; EP.debug.tick(); if (n % 400 === 0) EP.debug.draw(); }
        EP.debug.draw(); return { mode: EP.state.mode, over: s.over, n, ms: Math.round(performance.now() - t) };
      }, [x, y, st]);
      if (r.mode !== 'result' || !r.over) errs.push(`${now}: maç sonuç ekranına ulaşmadı`); console.log(`${now} tamam, ${r.n} kare, ${r.ms} ms`); if (dir) await p.screenshot({ path: path.join(dir, `${now}.png`) });
    }
    await p.close();
  }));
  { // demo: maç kendiliğinden biter, başka bir çiftle yenisi başlar
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', (e) => errs.push(`demo: ${e.stack}`)); await p.goto(url, { waitUntil: 'commit' }); await p.waitForFunction(HAZIR, null, { timeout: 180000 });
    const seen = await p.evaluate(async () => {
      EP.debug.hold = true; EP.debug.go('demo'); const L = [], nap = (ms) => new Promise((r) => setTimeout(r, ms)); let old = null;
      for (let t = 0; t < 400 && L.length < 3; t++) { await nap(50); const s = EP.state.s; if (EP.state.mode !== 'fight') continue; if (s !== old) { old = s; L.push(EP.state.sel.join('-')); } for (let i = 0; i < 1500 && EP.state.s === s; i++) { EP.state.t++; EP.debug.tick(); if (s.over && s.pt > 400) break; } }
      return L;
    });
    if (new Set(seen).size < 3) errs.push(`demo: üç ayrı maç bekleniyordu, görülen ${seen}`); console.log(`demo tamam, ${seen.join(', ')}`);
  }
  { // ekrandaki tuşlar: masaüstünde fare, telefonda iki parmak
    const open = async (o) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', (e) => errs.push(`tuşlar: ${e.stack}`)); await p.goto(url, { waitUntil: 'commit' }); await p.waitForFunction(HAZIR, null, { timeout: 180000 }); await p.evaluate(() => { const s = EP.debug.start('C', 'O', 'cpu', 0); while (s.phase === 'intro') EP.debug.tick(); EP.debug.step(5); }); await p.waitForFunction(() => getComputedStyle(document.getElementById('load')).visibility === 'hidden'); return p; };
    const tick = (p) => p.evaluate(() => { EP.debug.tick(); return EP.state.s.f[0].inp; }), mid = async (p, sel) => { const q = await p.locator(sel).first().boundingBox(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; }, want = (n, got, x) => { if (got !== x) errs.push(`tuşlar: ${n}, beklenen ${x}, gelen ${got}`); };
    const p = await open({ viewport: { width: 960, height: 540 } }), m = await mid(p, '#keys .cb'); await p.mouse.move(m.x, m.y); await p.mouse.down(); want('fare atış', await tick(p), 256); await p.mouse.up(); want('fare bırakma', await tick(p), 0);
    for (const [k, v] of [['q', 16], ['w', 32], ['e', 64], ['a', 256], ['s', 1024], ['d', 2048], ['z', 512], ['x', 128], ['ArrowRight', 2]]) { await p.keyboard.down(k); want(k, await tick(p), v); await p.keyboard.up(k); await tick(p); }
    await p.keyboard.press('t'); if (await p.locator('#keys').isVisible()) errs.push('tuşlar: T paneli kapatmadı'); await p.close();
    for (const v of [{ width: 375, height: 640 }, { width: 740, height: 360 }]) {
      const t = await open({ viewport: v, hasTouch: true, isMobile: true }), c = await t.context().newCDPSession(t), send = (type, L) => c.send('Input.dispatchTouchEvent', { type, touchPoints: L.map((q, id) => ({ ...q, id })) });
      const right = await mid(t, '#pad .stick [data-b="2"]'), shot = await mid(t, '#duo i'), y = await mid(t, '#pad .y'); await send('touchStart', [right]); want('sağ', await tick(t), 2); await send('touchStart', [right, shot]); want('sağ ve atış', await tick(t), 258); await send('touchEnd', []); want('bırakma', await tick(t), 0); await send('touchStart', [y]); want('yumruk', await tick(t), 16); await send('touchEnd', []);
      const out = await t.evaluate(() => [...document.querySelectorAll('#pad i')].filter((e) => { const q = e.getBoundingClientRect(); return q.left < 0 || q.top < 0 || q.right > innerWidth || q.bottom > innerHeight; }).length); want('ekrandan taşan tuş', out, 0); await t.close();
    }
    console.log('ekrandaki tuşlar tamam');
  }
  await b.close(); if (errs.length) { console.error(errs.join('\n')); process.exit(1); } console.log('Tarayıcı denemesi hatasız.');
})();
