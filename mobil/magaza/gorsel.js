// Mağaza ekran görüntülerini oyunun kendisinden üretir: node mobil/magaza/gorsel.js <çıktı klasörü> [iphone|ipad|android|oneCikan ...]
// Oyunun görünüşü değişince yeniden çalıştırılır. Playwright ister.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const CIHAZ = {
  iphone: { viewport: { width: 956, height: 440 }, deviceScaleFactor: 3 }, // 2868x1320, 6,9 inç
  ipad: { viewport: { width: 1376, height: 1032 }, deviceScaleFactor: 2 }, // 2752x2064, 13 inç
  android: { viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 }, // 1920x1080
  oneCikan: { viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 }, // Google Play öne çıkan görseli, düğmesiz açılış ekranı
};
// Dövüş anları: iki dövüşçü, mekan, beklenen vuruş, vuruştan sonra kaç kare
const AN = [['H', 'O', 2, 'super', 26], ['Na', 'He', 0, 'proj', 16], ['C', 'Cl', 3, 'proj', 14], ['Fe', 'C', 1, 'super', 60]];
const HAZIR = () => { if (globalThis.EP && EP.debug) EP.debug.hold = true; return globalThis.EP && EP.ready; };
(async () => {
  const [dir, ...want] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  await Promise.all((want.length ? want : Object.keys(CIHAZ)).map(async (name) => {
    fs.mkdirSync(path.join(dir, name), { recursive: true }); const c = await b.newContext({ ...CIHAZ[name], hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(180000);
    p.on('pageerror', (e) => { console.error(name, e.message); process.exitCode = 1; });
    await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(HAZIR); await p.addStyleTag({ content: '#tools,#pad{display:none!important}*{transition:none!important;animation-duration:1ms!important;animation-delay:0s!important}' });
    const shot = async (n) => { await p.waitForTimeout(400); await p.screenshot({ path: path.join(dir, name, n + '.png'), type: 'png' }); };
    await p.evaluate(() => { EP.debug.open.title(); EP.debug.menu(60); EP.state.t += 90; EP.debug.menu(60); }); if (name === 'oneCikan') await p.addStyleTag({ content: '#title button{visibility:hidden!important}' }); await shot('0-acilis');
    if (name === 'oneCikan') return c.close();
    await p.evaluate(() => { EP.state.kind = 'cpu'; EP.debug.open.select(); EP.debug.menu(120); }); await shot('5-secim');
    for (const [i, [x, y, st, slot, after]] of AN.entries()) {
      const ok = await p.evaluate(async ([x, y, st, slot, after]) => {
        const D = EP.debug, s = D.start(x, y, 'cpu', st), hit = EP.audio.onEvent; let found = false; D.auto = EP.makeAI(0, 2, 5); D.draw();
        EP.audio.onEvent = (q, e) => { if (e.type === 'hit' && e.m && e.m.slot === slot) found = true; hit(q, e); };
        for (let n = 0; n < 9000 && !found && EP.state.mode === 'fight'; n++) { EP.state.t++; D.tick(); if (n % 300 === 0) await new Promise((r) => setTimeout(r)); }
        EP.audio.onEvent = hit; for (let n = 0; n < after; n++) { EP.state.t++; D.tick(); } D.step(1); D.step(1); return found;
      }, [x, y, st, slot, after]);
      if (!ok) console.log(`${name} ${x}-${y}: beklenen vuruş gelmedi`); await shot(`${i + 1}-${x}-${y}`);
    }
    await c.close();
  }));
  await b.close();
})();
