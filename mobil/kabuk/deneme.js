// Yalnızca deneme derlemesine girer (node hazirla.js --deneme): açılıştan 12 saniye sonra kendi kendine maç başlatır.
(function (g) {
  const t = setInterval(() => { if (!g.EP || !g.EP.ready) return; clearInterval(t); console.log('DENEME hazır'); setTimeout(() => { g.EP.debug.go('demo'); console.log('DENEME maç'); }, 12000); }, 200);
})(globalThis);
