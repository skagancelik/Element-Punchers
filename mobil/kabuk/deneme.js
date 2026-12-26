// Yalnızca deneme derlemesine girer (node hazirla.js --deneme). Açılıştan 12 saniye sonra kendi kendine maç başlatır,
// 30 saniye sonra ekran kartını ve sahnenin gerçekten çizilip çizilmediğini günlüğe yazar.
(function (g) {
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), log = (...a) => console.log('DENEME ' + a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '));
  // Son kareyi okur: ortalama ve en parlak değer (0 ile 255 arası)
  function light(gl) {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, p = new Uint8Array(w * h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p);
    let sum = 0, top = 0; for (let i = 0; i < p.length; i += 4) { sum += p[i + 1]; if (p[i + 1] > top) top = p[i + 1]; } return { ort: Math.round(sum / (w * h)), enCok: top, w, h };
  }
  async function start() {
    while (!g.EP || !g.EP.ready) await nap(200); log('hazır'); await nap(12000); const EP = g.EP, V = EP.view; EP.debug.go('demo'); log('maç'); await nap(18000);
    const gl = V.R.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'); EP.debug.hold = true; await nap(500);
    log('ekran kartı', gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER), gl.getSupportedExtensions().filter((n) => /float|half/.test(n)).join(' '), { hata: gl.getError() });
    const base = { q: 0.7, ms: 0, ay: 2, ab: 2, gol: 1024, gk: 2, bl: 2, yak: false };
    for (const ms of [0, 2, 4]) { V.setQuality({ ...base, ms }); EP.debug.draw(); EP.debug.draw(); const l = light(gl); log('ışık', { ms, ...l, hata: gl.getError() }); if (l.enCok < 60) log('HATA sahne karanlık', { ms }); }
    EP.debug.hold = false; log('yumuşatma', String(V.yumusak())); log('bitti');
  }
  start().catch((e) => log('HATA', String(e && e.stack)));
})(globalThis);
