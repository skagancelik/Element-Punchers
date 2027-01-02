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

  // Nasıl oynanır sayfasının sonunda gizlilik ve lisanslar: mağazalar gizlilik metnini uygulamanın içinde de ister
  const help = $('helpBody'), note = document.createElement('section'); note.id = 'hukuk';
  note.innerHTML = '<h3>Gizlilik</h3><p>' + EP.ad.join(' ') + ' kişisel veri toplamaz, saklamaz ve paylaşmaz. İnternete bağlanmadan çalışır, reklam ya da izleme aracı içermez. Ayarların ve oyun ilerlemen yalnızca bu cihazda tutulur, uygulamayı silince silinir. Geliştirici: Plademy Oy.</p><details><summary>Açık kaynak lisansları</summary><pre></pre></details>';
  note.querySelector('details').addEventListener('toggle', (e) => { const pre = e.target.querySelector('pre'); if (!pre.textContent) fetch('kabuk/lisanslar.txt').then((r) => r.text()).then((t) => { pre.textContent = t; }).catch(() => {}); });
  new MutationObserver(() => { if (note.parentNode !== help) help.append(note); }).observe(help, { childList: true }); help.append(note);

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
