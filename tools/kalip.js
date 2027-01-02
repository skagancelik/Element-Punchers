// Boyanacak kalıp yaprağını çizer: dövüşçü bağlama duruşunda önden, arkadan ve baş yakından (düzen: js/skin.js EP.SHEET).
// YUZ=1 ise yüz yaprağını çizer: baş sol önden, göz ve ağız yerleri işaretli.
// YAN=1 ise yan yaprağı çizer: kolsuz gövde yandan, kol dıştan ve içten.
// node tools/kalip.js klasör [H He ...]   Doku varsa onunla giydirilmiş halini görmek için: DOKU=1
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [dir, ...ids] = process.argv.slice(2), root = path.resolve(__dirname, '..'); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.error(e.stack)); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 900)); });
  await p.goto('about:blank'); for (const f of ['vendor/three.min', 'mesh', 'body', 'head', 'skin', 'cast']) await p.addScriptTag({ path: `${root}/js/${f}.js` });
  if (process.env.DOKU) for (const f of fs.existsSync(`${root}/js/doku`) ? fs.readdirSync(`${root}/js/doku`) : []) await p.addScriptTag({ path: `${root}/js/doku/${f}` });
  for (const id of ids.length ? ids : ['H', 'He', 'C', 'O', 'Ne', 'Na', 'Cl', 'Fe']) {
    const u = await p.evaluate(async ([id, yuz, yan]) => {
      // Yüzün yerleşim kılavuzu: göz, kaş, burun deliği ve ağız kafanın üstündeki gerçek yerlerine çizilir, ressam bunların üstünden geçer
      const guide = (q, S, D) => {
        const F = EP.body.faceShape(D.face), H = EP.mesh.JOINT.head, f = S.face, sn = Math.sin(f.a), cs = Math.cos(f.a), to = (x, y) => { const z = F.at(x, y); return [(((x * cs - (z + H[2] - f.z) * sn) / (2 * f.r)) + 0.5) * S.W, (0.5 - (y + H[1] - f.y) / (2 * f.r)) * S.H]; };
        const E = EP.body.eyeOf(D.face), path = (L, c, w, fill) => { q.beginPath(); L.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](...to(x, y))); q.lineJoin = q.lineCap = 'round'; if (fill) { q.closePath(); q.fillStyle = c; q.fill(); } else { q.strokeStyle = c; q.lineWidth = w; q.stroke(); } };
        for (const s of [1]) { // öteki yarı oyunda bunun aynası olur
          const lid = (k) => Array.from({ length: 25 }, (_, i) => { const t = i / 24, x = E.x0 + (E.x1 - E.x0) * t; return [s * x, E.y + E.tilt * (t - 0.5) + (k > 0 ? E.up * Math.sin(Math.PI * Math.min(1, t * 1.08) ** 0.86) : -E.dn * Math.sin(Math.PI * t ** 1.2))]; }), U = lid(1), L = lid(-1), box = U.concat(L.slice().reverse());
          path(box, '#fbfaf8', 0, true); q.save(); q.beginPath(); box.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](...to(x, y))); q.clip(); const ring = (R, c) => path(Array.from({ length: 30 }, (_, i) => [s * (E.ix + Math.cos(i * 0.2094) * R), E.iy + Math.sin(i * 0.2094) * R]), c, 0, true); ring(E.ir, D.iris); ring(E.ir * 0.42, '#15101a'); q.restore();
          path(U, '#17121a', 15); path(L, '#7a5548', 4); path([[s * 0.0125, E.by], [s * 0.03, E.by + 0.0075], [s * 0.052, E.by + 0.0085]], D.kas, 24); path([[s * 0.0065, 0.0375], [s * 0.0105, 0.0378]], '#7a4b40', 9);
        }
        path(Array.from({ length: 21 }, (_, i) => [(i / 10 - 1) * E.mouth, 0.0166 - 0.0012 * Math.abs(i / 10 - 1) ** 2]), '#5e3630', 7);
      };
      const T = THREE, S = EP.SHEET, D = EP.cast[id], R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); if (yuz || yan) S.W = S.H = 2048; R.setSize(S.W, S.H, false); R.setClearColor('#c9c9cd'); R.outputColorSpace = T.SRGBColorSpace; R.autoClear = false; R.clear();
      const s = new T.Scene(), m = EP.skinMat(D); if (EP.doku && EP.doku[id]) await EP.sheetTex(id).ready; m.U.uRim.value = 0; s.add(new T.Mesh(yuz ? EP.mesh.merge(T, D.build().filter((q) => q[0] === 'head').map((q) => EP.mesh.piece(q[2], { cell: 0.003, part: 1 }))) : EP.kurCast(id), m), new T.HemisphereLight(0xffffff, 0xffffff, 1)); const k = new T.DirectionalLight(0xffffff, 3); s.add(k, k.target);
      const go = (b, cx, cy, hw, hh, dir) => { const c = new T.OrthographicCamera(-hw, hw, hh, -hh, 0.1, 10); c.position.set(cx + dir[0] * 4, cy, (dir[0] ? S.head.z : 0) + dir[2] * 4); c.lookAt(cx, cy, dir[0] ? S.head.z : 0); k.target.position.set(cx, cy, 0); k.position.set(cx + dir[0] * 3 + dir[2] * 0.7, cy + 2, dir[2] * 3 + dir[0]); const h = S.H - b[3]; R.setViewport(b[0], h, b[2] - b[0], b[3] - b[1]); R.setScissor(b[0], h, b[2] - b[0], b[3] - b[1]); R.setScissorTest(true); R.render(s, c); };
      if (yan) {
        const Y = S.yan, geo = s.children[0].geometry, P = geo.attributes.position, I = geo.index.array, an = Math.sin(Y.kol[3]), ac = Math.cos(Y.kol[3]), kol = [], gov = [], K = geo.attributes.part;
        for (let i = 0; i < I.length; i += 3) { const v = I[i], x = P.getX(v), y = P.getY(v), X = Math.abs(x), e = (X - Y.kol[0]) * an - (y - Y.kol[1]) * ac, k = Math.min(X - 0.17, y - 1.4 + X) > 0 && y < 1.56; if (k && e > -0.02 && x > 0) kol.push(I[i], I[i + 1], I[i + 2]); if (!(k && e > 0.1) && y < 1.545 && K.getX(v) !== 5) gov.push(I[i], I[i + 1], I[i + 2]); }
        const bol = (L, mat) => { const g = geo.clone(); g.setIndex(L); return new T.Mesh(g, mat); }, G = bol(gov, m), A = bol(kol, m); s.remove(s.children[0]); m.side = T.DoubleSide; s.add(G, A); const L = new T.DirectionalLight(0xffffff, 0); s.add(L);
        const bak = (b, hw, hh, c0, yon, up) => { const c = new T.OrthographicCamera(-hw, hw, hh, -hh, 0.1, 10); c.up.set(...up); c.position.set(c0[0] + yon[0] * 4, c0[1] + yon[1] * 4, c0[2] + yon[2] * 4); c.lookAt(...c0); k.target.position.set(...c0); k.position.set(c0[0] + yon[0] * 3, c0[1] + yon[1] * 3 + 1.5, c0[2] + yon[2] * 3 + 0.8); R.setViewport(b[0], 0, b[1], S.H); R.setScissor(b[0], 0, b[1], S.H); R.setScissorTest(true); R.render(s, c); };
        A.visible = false; bak([0, 1024], 0.4, (Y.y1 - Y.y0) / 2, [0, (Y.y0 + Y.y1) / 2, 0], [1, 0, 0], [0, 1, 0]); A.visible = true; G.visible = false;
        const um = (Y.u0 + Y.u1) / 2, o = [Y.kol[0] + an * um, Y.kol[1] - ac * um, Y.kol[2]], uh = (Y.u1 - Y.u0) / 2, w = Math.round(S.W * 0.2); bak([1024, w], Y.r, uh, o, [ac, an, 0], [-an, ac, 0]); bak([1024 + w, w], Y.r, uh, o, [-ac, -an, 0], [-an, ac, 0]);
      } else if (yuz) { const f = S.face; S.head.z = f.z; go([0, 0, S.W, S.H], 0, f.y, f.r, f.r, [Math.sin(f.a), 0, Math.cos(f.a)]); } else { const y = (S.body.y0 + S.body.y1) / 2, hh = (S.body.y1 - S.body.y0) / 2, r = S.head.r; go(S.front, 0, y, S.body.x, hh, [0, 0, 1]); go(S.back, 0, y, S.body.x, hh, [0, 0, -1]); go(S.hf, 0, S.head.y, r, r, [0, 0, 1]); go(S.hs, 0, S.head.y, r, r, [1, 0, 0]); }
      const cv = document.createElement('canvas'); cv.width = S.W; cv.height = S.H; const q = cv.getContext('2d'); q.drawImage(R.domElement, 0, 0); if (yuz) guide(q, S, D); const out = cv.toDataURL('image/png'); R.dispose(); R.forceContextLoss(); return out;
    }, [id, !!process.env.YUZ, !!process.env.YAN]); fs.writeFileSync(path.join(dir, `${id}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(id, 'tamam');
  }
  await b.close();
})();
