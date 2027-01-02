// Gerçek insan modelinden gelen dövüşçü: ağ, kemik ölçüsü, yüz ifadesi ve dokular js/insan/<simge>.js içindedir (tools/insan.js üretir).
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  EP.INSAN = ['Na']; // yeni modele geçen dövüşçüler
  const hazir = {}, S = Math.sin, cl = (v) => Math.max(0, Math.min(1, v));
  const doku = (src, renk, hafif) => { const im = new Image(), t = new T.Texture(im); t.colorSpace = renk ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = hafif ? 2 : 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.ready = new Promise((ok) => { im.onload = () => { if (hafif && im.width > 1024) { const c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.image = c; } t.needsUpdate = true; ok(); }; im.onerror = ok; }); im.src = src; return t; };
  async function ac(q) {
    const B = Uint8Array.from(atob(q.z), (c) => c.charCodeAt(0)), D = new Uint8Array(await new Response(new Blob([B]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); let o = 0;
    const plan = (L, w) => { const A = new Int32Array(L * w); for (let c = 0; c < w; c++) { let p = 0; for (let i = 0; i < L; i++) { const z = D[o + i] | (D[o + L + i] << 8); p = (p + (z & 1 ? ~(z >> 1) : z >> 1)) & 65535; A[i * w + c] = p; } o += L * 2; } return A; }, ham = (n) => D.slice(o, (o += n));
    const [m, nl, nm, ng, h, hg, hk] = q.n, at = (A, n, k) => new T.BufferAttribute(A, n, k), yer = (A) => Float32Array.from(A, (x) => x / 16000 - 1.5);
    const P = at(yer(plan(m, 3)), 3), N = at(new Int8Array(ham(m * 3).buffer), 3, true), U = at(Float32Array.from(plan(m, 2), (x) => x / 32768), 2), SI = at(ham(m * 4), 4), sw = ham(m * 4), SW = new Float32Array(m * 4), PT = at(ham(m), 1); for (let v = 0; v < m; v++) { let t = 0; for (let c = 0; c < 4; c++) t += sw[v * 4 + c]; for (let c = 0; c < 4; c++) SW[v * 4 + c] = sw[v * 4 + c] / t; }
    const SWa = at(SW, 4), ix = [nl, nm, ng].map((n) => at(new Uint16Array(plan(n, 1)), 1)), mor = (n, say) => { const I = plan(n, 1), b = ham(n * 6), A = new Int16Array(b.buffer), R = new Float32Array(say * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) R[I[i] * 3 + c] = A[i * 3 + c] / 400000; return at(R, 3); };
    const M = q.nm.map((n) => mor(n, m)), geo = (i, mo) => { const G = new T.BufferGeometry(); G.setAttribute('position', P); G.setAttribute('normal', N); G.setAttribute('uv', U); G.setAttribute('skinIndex', SI); G.setAttribute('skinWeight', SWa); G.setAttribute('part', PT); G.setIndex(ix[i]); if (mo) { G.morphAttributes.position = M; G.morphTargetsRelative = true; } return G; };
    const r = { low: geo(0), mid: geo(1, 1), geo: geo(2, 1) };
    const hp = at(yer(plan(h, 3)), 3), hn = at(new Int8Array(ham(h * 3).buffer), 3, true), hu = at(Float32Array.from(plan(h, 2), (x) => x / 32768), 2), hc = at(Float32Array.from(ham(h * 3), (x) => (x / 255) ** 2), 3), hi = [hg, hk].map((n) => at(new Uint16Array(plan(n, 1)), 1)), HM = q.nh.map((n) => mor(n, h)), bas = q.kemik.findIndex((k) => k[0] === 'head'), hs = new Uint8Array(h * 4), hw = new Float32Array(h * 4); for (let v = 0; v < h; v++) { hs[v * 4] = bas; hw[v * 4] = 1; }
    const sac = (i, mo) => { const G = new T.BufferGeometry(); G.setAttribute('position', hp); G.setAttribute('normal', hn); G.setAttribute('uv', hu); G.setAttribute('color', hc); G.setAttribute('skinIndex', at(hs, 4)); G.setAttribute('skinWeight', at(hw, 4)); G.setIndex(hi[i]); if (mo) { G.morphAttributes.position = HM; G.morphTargetsRelative = true; } return G; }; r.sac = [sac(1), sac(1), sac(0, 1)]; // kaş ve kirpik yalnızca yakın çekimde oynar
    return r;
  }
  EP.insanYukle = (id) => hazir[id] || (hazir[id] = (async () => {
    const q = EP.insan[id], r = await ac(q); q.z = null; r.kemik = q.kemik; r.olcu = q.olcu; r.ifade = q.ifade; r.doku = { renk: doku(q.renk, 1, EP.hafif), kab: doku(q.kab, 0, EP.hafif), orm: doku(q.orm, 0, EP.hafif), sac: doku(q.sac, 0, 0) }; await Promise.all(Object.values(r.doku).map((t) => t.ready)); EP.insanAg[id] = r; return r;
  })());
  EP.insanAg = {};

  // --- malzeme: fiziksel ışık, üstüne ten geçirgenliği, kenar ışığı ve oyunun parlama durumları
  const BAS = 'uniform float uT,uFlash,uRim,uFade,uPow,uDark,uHue; uniform vec3 uRimC,uFlashC,uPowC; varying float vPart;\n', ton = `
    if(uHue>.01&&vPart<.5){ float a=uHue; vec3 k=vec3(.57735); diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb*cos(a)+cross(k,diffuseColor.rgb)*sin(a)+k*dot(k,diffuseColor.rgb)*(1.-cos(a))); }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*1.5+.05,uFade*.75); diffuseColor.rgb*=1.-uDark;`;
  const SON = (sac) => `
    { vec3 V=normalize(vViewPosition); float nv=saturate(dot(normal,V)); vec3 alb=diffuseColor.rgb; float ten=${sac ? '0.' : 'step(.5,vPart)*(1.-step(1.5,vPart))'};
      #if NUM_DIR_LIGHTS>0
      { vec3 L=directionalLights[0].direction; float nl=dot(normal,L); vec3 lc=directionalLights[0].color*.3183;
        outgoingLight+=alb*lc*ten*vec3(.24,.085,.055)*saturate((nl+.4)/1.4)*(1.-saturate(nl*1.1));
        ${sac ? 'vec3 H=normalize(L+V); vec3 up=normalize(vYon); float th=dot(up,H); outgoingLight+=lc*(alb*1.5+.02)*pow(max(0.,1.-th*th),40.)*smoothstep(-.1,.5,nl)*vTel*.8;' : ''} }
      #endif
      float up=.35+.65*saturate(inverseTransformDirection(normal,viewMatrix).y*.5+.6);
      outgoingLight+=mix(alb,uRimC,.3)*pow(1.-nv,3.6)*up*.42*uRim; outgoingLight+=uPowC*uPow*(pow(1.-nv,1.6)*1.3+.03); outgoingLight=mix(outgoingLight,uFlashC*1.25,uFlash); }
    #include <opaque_fragment>`;
  const AO = `{ float ao=vPart>1.5?(vPart<2.5?.8:mix(.25,1.,texture2D(aoMap,vAoMapUv).r)):mix(.3,1.,smoothstep(0.,.85,texture2D(aoMap,vAoMapUv).r)); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(ao,1.,.6); reflectedLight.directSpecular*=mix(ao,1.,.3); }`;
  EP.insanMat = function (D, r) {
    const h = (x) => new T.Color(x), v = (x) => ({ value: x }), U = { uT: v(0), uFlash: v(0), uRim: v(1), uFade: v(0), uPow: v(0), uDark: v(0), uHue: v(0), uRimC: v(h(D.rim)), uFlashC: v(h('#ffffff')), uPowC: v(h(D.glow)) }, d = r.doku;
    const m = new T.MeshStandardMaterial({ map: d.renk, normalMap: d.kab, roughnessMap: d.orm, metalnessMap: d.orm, aoMap: d.orm, roughness: 1, metalness: 1, aoMapIntensity: 0.9, envMapIntensity: 0.8 }); m.normalScale.set(1, 1); m.U = U;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; varying float vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart=part;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + BAS).replace('#include <map_fragment>', '#include <map_fragment>\n' + ton).replace('#include <aomap_fragment>', AO).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vPart>1.5) roughnessFactor=vPart<2.5?.07:.3;').replace('#include <opaque_fragment>', SON(0)); }; m.customProgramCacheKey = () => 'insan';
    const k = new T.MeshStandardMaterial({ map: d.sac, vertexColors: true, roughness: 0.55, metalness: 0, envMapIntensity: 0.55, side: T.DoubleSide, alphaTest: 0.3, alphaToCoverage: true });
    k.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYon; varying float vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart=9.; vYon=normalize((modelViewMatrix*vec4(normal.x*.3,1.,normal.z*.3-.25,0.)).xyz);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYon; float vTel=1.;\n' + BAS).replace('#include <map_fragment>', '#include <map_fragment>\nvTel=texture2D(map,vMapUv).r;\n' + ton.replace('vPart<.5', 'true')).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(!gl_FrontFacing) normal=-normal; // iki yüz de dışa bakan ışığı alır').replace('#include <opaque_fragment>', SON(1)); }; k.customProgramCacheKey = () => 'insansac'; k.U = U; m.sac = k;
    const at = m.dispose.bind(m); m.dispose = () => { at(); k.dispose(); }; return m;
  };
  // Duruma göre yüz: kirp göz kapağı, catik kaş ve burun, bagir, aci, dis sıkılmış diş, nefes aralık ağız
  EP.yuzIfade = function (f, r, t, i) {
    const h = { kirp: 0, catik: 0.55, bagir: 0, aci: 0, dis: 0, nefes: 0.25 + 0.25 * S(t * 0.09) }, st = f.st;
    if (r.show) { h.catik = 0.45; h.nefes = 0.15; }
    if (st === 'attack' && f.move) { const a = f.move.s || 6, b = a + (f.move.a || 3) + 5, agir = (f.move.dmg || f.move.d || 50) >= 60; if (f.t < a) { h.dis = 0.55; h.catik = 0.8; } else if (f.t < b) { h[agir ? 'bagir' : 'dis'] = 1; h.nefes = 0; } } else if (st === 'grab' || st === 'bar') { h.dis = 0.9; h.nefes = 0; } else if (st === 'charge' || st === 'block' || st === 'lock') { h.dis = 0.75; h.nefes = 0; }
    else if (st === 'hit' || st === 'launched' || st === 'held' || st === 'broken') { h.aci = 1; h.catik = 0; h.nefes = 0; } else if (st === 'ko' || st === 'down') { h.kirp = f.t > 14 || st === 'ko' ? 1 : 0; h.catik = 0; h.aci = st === 'down' ? 0.5 : 0.15; } else if (st === 'hipno') { h.kirp = f.buyu === 'uyku' ? 1 : 0.35; h.catik = 0; }
    const k = (t + i * 53) % 173; if (k < 7) h.kirp = Math.max(h.kirp, 1 - Math.abs(k - 3) / 3.5); if (h.aci) h.kirp = Math.min(h.kirp, 0.3); return h;
  };
})(globalThis);
