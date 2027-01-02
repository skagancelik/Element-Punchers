// Yalnızca deneme derlemesine girer (node hazirla.js --deneme). Açılış ekranını, sonra kendi kendine oynanan bir maçı gösterir.
// "DENEME dur" yazınca çizim 12 saniye bekler, betikler ekran görüntüsünü o arada alır: sanal ekran kartı çizerken görüntü almak takılabiliyor.
(function (g) {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), log = (...a) => console.log('DENEME ' + a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '));
  // Son kareyi okur: ortalama ve en parlak değer (0 ile 255 arası)
  function light(gl) {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, p = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p);
    let sum = 0, top = 0; for (let i = 0; i < p.length; i += 4) { sum += p[i + 1]; if (p[i + 1] > top) top = p[i + 1]; } return { ort: Math.round(sum / (w * h)), enCok: top, w, h };
  }
  async function stop(name) { const D = g.EP.debug; D.hold = true; await nap(400); D.draw(); log('dur', name); await nap(12000); D.hold = false; }
  async function start() {
    while (!g.EP || !g.EP.ready) await nap(200); log('hazır'); const EP = g.EP, V = EP.view; let n = 0; const draw = V.draw; V.draw = (...a) => { n++; draw(...a); };
    setInterval(() => log('nabız', { kare: n, ekran: EP.state.mode, evre: (EP.state.s || {}).phase, saniye: Math.round(performance.now() / 1000) }), 2000);
    await nap(4000); const gl = V.R.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    log('ekran kartı', gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER), { kenarYumusatma: V.yumusak() }); EP.debug.draw(); log('ışık menü', light(gl)); await stop('menu');
    EP.debug.go('demo'); log('maç'); for (let i = 0; i < 80 && !(EP.state.mode === 'fight' && EP.state.s.phase === 'fight'); i++) await nap(500); await nap(5000); EP.debug.hold = true; await nap(400);
    EP.debug.draw(); const l = light(gl); log('ışık', { ...l, hata: gl.getError() }); if (l.enCok < 60) log('HATA sahne karanlık'); await stop('mac'); log('bitti');
  }
  start().catch((e) => log('HATA', String(e && e.stack)));
})(globalThis);
