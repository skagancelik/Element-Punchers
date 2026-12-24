// Boyanacak kalıp yaprağını çizer: dövüşçü bağlama duruşunda önden, arkadan ve baş yakından (düzen: js/skin.js EP.SHEET).
// YUZ=1 ise saçsız yüz yaprağını çizer (önden ve yandan).
// node tools/kalip.js klasör [H He ...]   Doku varsa onunla giydirilmiş halini görmek için: DOKU=1
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [dir, ...ids] = process.argv.slice(2), root = path.resolve(__dirname, '..'); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', (e) => console.error(e.stack)); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 900)); });
  await p.goto('about:blank'); for (const f of ['vendor/three.min', 'mesh', 'body', 'skin', 'cast']) await p.addScriptTag({ path: `${root}/js/${f}.js` });
  if (process.env.DOKU) for (const f of fs.existsSync(`${root}/js/doku`) ? fs.readdirSync(`${root}/js/doku`) : []) await p.addScriptTag({ path: `${root}/js/doku/${f}` });
  for (const id of ids.length ? ids : ['H', 'He', 'C', 'O', 'Ne', 'Na', 'Cl', 'Fe']) {
    const u = await p.evaluate(async ([id, yuz]) => {
      const T = THREE, S = EP.SHEET, D = EP.cast[id], R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); if (yuz) { S.W = 3072; S.H = 1536; } R.setSize(S.W, S.H, false); R.setClearColor('#c9c9cd'); R.outputColorSpace = T.SRGBColorSpace; R.autoClear = false; R.clear();
      const s = new T.Scene(), m = EP.skinMat(D); if (EP.doku && EP.doku[id]) await EP.sheetTex(id).ready; m.U.uRim.value = 0; s.add(new T.Mesh(yuz ? EP.mesh.merge(T, D.build().filter((q) => q[0] === 'head').map((q) => EP.mesh.piece(q[2], { cell: 0.003, part: 1 }))) : EP.buildCast(id).geo, m), new T.HemisphereLight(0xffffff, 0xffffff, 1)); const k = new T.DirectionalLight(0xffffff, 3); s.add(k, k.target);
      const go = (b, cx, cy, hw, hh, dir) => { const c = new T.OrthographicCamera(-hw, hw, hh, -hh, 0.1, 10); c.position.set(cx + dir[0] * 4, cy, (dir[0] ? S.head.z : 0) + dir[2] * 4); c.lookAt(cx, cy, dir[0] ? S.head.z : 0); k.target.position.set(cx, cy, 0); k.position.set(cx + dir[0] * 3 + dir[2] * 0.7, cy + 2, dir[2] * 3 + dir[0]); const h = S.H - b[3]; R.setViewport(b[0], h, b[2] - b[0], b[3] - b[1]); R.setScissor(b[0], h, b[2] - b[0], b[3] - b[1]); R.setScissorTest(true); R.render(s, c); };
      if (yuz) { const f = S.face; S.head.z = f.z; go([0, 0, 1536, 1536], 0, f.y, f.r, f.r, [0, 0, 1]); go([1536, 0, 3072, 1536], 0, f.y, f.r, f.r, [1, 0, 0]); } else { const y = (S.body.y0 + S.body.y1) / 2, hh = (S.body.y1 - S.body.y0) / 2, r = S.head.r; go(S.front, 0, y, S.body.x, hh, [0, 0, 1]); go(S.back, 0, y, S.body.x, hh, [0, 0, -1]); go(S.hf, 0, S.head.y, r, r, [0, 0, 1]); go(S.hs, 0, S.head.y, r, r, [1, 0, 0]); }
      const out = R.domElement.toDataURL('image/png'); R.dispose(); R.forceContextLoss(); return out;
    }, [id, !!process.env.YUZ]); fs.writeFileSync(path.join(dir, `${id}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(id, 'tamam');
  }
  await b.close();
})();
