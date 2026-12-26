// Uygulamaya özel ek: tarayıcı sürümünde yoktur. Oyun dosyalarına dokunmadan arka plana geçiş, geri tuşu ve titreşimi bağlar.
(function (g) {
  const EP = g.EP, $ = (id) => document.getElementById(id), cap = g.Capacitor;

  // Uygulama arka plana geçince maç durur. Telefonda pencere olayı her zaman gelmediği için görünürlük izlenir.
  document.addEventListener('visibilitychange', () => { if (document.hidden) g.dispatchEvent(new Event('blur')); });

  // Android geri tuşu (MainActivity çağırır). false dönerse uygulama arka plana geçer.
  g.uygulamaGeri = function () {
    if (!EP.ready || !$('title').hidden) return false;
    const fighting = EP.state.mode === 'fight' && !EP.state.paused;
    if (fighting) $('pauseBtn').click(); else g.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
    return true;
  };

  // Titreşim: güçlü vuruşta güçlü, küçük vuruşta hafif. Kendi kendine oynayan Demo modunda titremez.
  const buzz = (style) => { if (cap && cap.nativePromise) cap.nativePromise('Haptics', 'impact', { style }).catch(() => {}); };
  const sound = EP.audio.onEvent; let last = 0;
  EP.audio.onEvent = function (s, e) {
    sound(s, e); if (EP.state.kind === 'demo') return;
    const now = performance.now(), m = e.m || {}; let style = '';
    if (e.type === 'ko') style = 'HEAVY'; else if (e.type === 'hit' && !(m.slot === 'proj' && e.dmg < 20)) style = e.heavy || m.slot === 'super' ? 'HEAVY' : m.tier > 1 ? 'MEDIUM' : 'LIGHT';
    if (!style || now - last < 70) return;
    last = now; buzz(style);
  };
})(globalThis);
