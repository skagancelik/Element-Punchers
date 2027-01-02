// Fırlatılan ve yerden çıkan şeylerin modelleri: yontulmuş taşlar, reçine, su, pirit, mıknatıs taşı, cam bıçak, tütsü.
// Saydam taşların içi ışın izleyerek çizilir: ışın taşa girer, iç yüzlerden yansır, geçtiği yol kadar renk alır.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const S = Math.sin, C = Math.cos, PI = Math.PI, TAU = PI * 2, v3 = (x, y, z) => new T.Vector3(x, y, z);
  const sal = (n) => { const q = S(n * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q); };

  // Yüz düzlemlerinden dışbükey taş. L: [x, y, z, uzaklık] satırları
  function yontma(L) {
    const P = L.map(([x, y, z, d]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, d]; }), pos = [], nor = [], uv = [];
    for (const [nx, ny, nz, d] of P) {
      const n = v3(nx, ny, nz), u = v3(Math.abs(ny) > 0.9 ? 1 : 0, Math.abs(ny) > 0.9 ? 0 : 1, 0).cross(n).normalize(), w = n.clone().cross(u); let Q = [[-9, -9], [9, -9], [9, 9], [-9, 9]].map(([a, b]) => n.clone().multiplyScalar(d).addScaledVector(u, a).addScaledVector(w, b));
      for (const [ax, ay, az, e] of P) { if (ax === nx && ay === ny && az === nz) continue; const s = (p) => p.x * ax + p.y * ay + p.z * az - e, R = []; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], sa = s(a), sb = s(b); if (sa <= 1e-6) R.push(a); if ((sa < -1e-6 && sb > 1e-6) || (sa > 1e-6 && sb < -1e-6)) R.push(a.clone().lerp(b, sa / (sa - sb))); }); Q = R; if (Q.length < 3) break; }
      for (let i = 1; i < Q.length - 1; i++) for (const p of [Q[0], Q[i], Q[i + 1]]) { pos.push(p.x, p.y, p.z); nor.push(nx, ny, nz); uv.push(p.dot(u), p.dot(w)); }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.userData.P = P; return G;
  }
  const kat = (L) => { const A = { position: [], normal: [], uv: [] }; for (let q of L) { if (q.index) q = q.toNonIndexed(); for (const k in A) A[k].push(...q.attributes[k].array); } const G = new T.BufferGeometry(); for (const k in A) G.setAttribute(k, new T.Float32BufferAttribute(A[k], k === 'uv' ? 2 : 3)); return G; };

  const ORTAM = `
  vec3 ortam(vec3 d){ float h=d.y; vec3 c=mix(vec3(.72,.78,.86),vec3(.13,.3,.66),smoothstep(0.,.75,h)); vec3 y=mix(vec3(.36,.29,.22),vec3(.06,.05,.045),smoothstep(.05,-.75,h)); c=mix(y,c,smoothstep(-.16,.14,h)); c*=.62+.75*smoothstep(.34,.66,vn(d*2.6+4.)); float s=dot(d,vec3(-.42,.72,.55)); return c+vec3(5.2,4.7,3.9)*smoothstep(.955,.985,s)+vec3(.5,.45,.38)*smoothstep(.6,1.,s); }`;
  // Saydam taş. em: birim yolda soğurma (renk), em2: kenarda başka renk, kir: içindeki izler, ior, isi: kendi ışığı
  function camsi(P, o) {
    const n = P ? P.length : 0, U = { uNz: EP.nz, uT: { value: 0 }, em: { value: v3(...o.em) }, em2: { value: v3(...(o.em2 || o.em)) }, isi: { value: v3(...(o.isi || [0, 0, 0])) }, kir: { value: o.kir ?? 0.5 }, al: { value: o.al ?? 1 } }; if (P) U.pl = { value: P.map((q) => new T.Vector4(...q)) };
    return new T.ShaderMaterial({ uniforms: U, transparent: o.al != null, vertexShader: `varying vec3 p,n,k; varying float sd; varying mat3 W; uniform float uT; ${o.dalga ? EP.glsl.split('float fbm')[0] : ''}
      void main(){ mat4 M=modelMatrix; sd=0.;
      #ifdef USE_INSTANCING
        M=M*instanceMatrix; sd=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*5.3)*20.;
      #endif
        vec3 q=position; ${o.dalga ? 'q*=1.+(vn(position*1.7+uT*1.9)-.5)*' + o.dalga.toFixed(2) + ';' : ''} p=q; n=normal; k=(inverse(M)*vec4(cameraPosition,1.)).xyz; W=mat3(M); gl_Position=projectionMatrix*viewMatrix*M*vec4(q,1.); }`,
      fragmentShader: `uniform float uT,kir,al; uniform vec3 em,em2,isi; ${P ? `uniform vec4 pl[${n}];` : ''} varying vec3 p,n,k; varying float sd; varying mat3 W;
      ` + EP.glsl + ORTAM + `
      const float I=${(o.ior || 1.57).toFixed(3)}; float fr(float c){ float f=(I-1.)/(I+1.); f*=f; return f+(1.-f)*pow(1.-clamp(c,0.,1.),5.); }
      void main(){ vec3 v=normalize(p-k), N=normalize(n); ${o.cizik ? `{ float a=${o.cizik}; N=normalize(N+W[0]*0.+vec3(1.,0.,1.)*(vn(vec3(a*34.,p.y*.6,sd))-.5)*.22*(1.-abs(N.y))); }` : ''} ${o.puruz ? `N=normalize(N+(vec3(vn(p*3.1+sd),vn(p*3.1+9.+sd),vn(p*3.1+21.+sd))-.5)*${o.puruz.toFixed(2)});` : ''}
        if(dot(v,N)>0.) N=-N; float F=fr(-dot(v,N)); vec3 o=ortam(normalize(W*reflect(v,N)))*F, r=refract(v,N,1./I), q=p, Tr=vec3(1.), A=vec3(0.);
        for(int b=0;b<${o.b || 3};b++){ float t=9.; vec3 m=vec3(0.,1.,0.);
          ${P ? `for(int i=0;i<${n};i++){ float d=dot(pl[i].xyz,r); if(d>1e-4){ float s=(pl[i].w-dot(pl[i].xyz,q))/d; if(s>-1e-3&&s<t){ t=s; m=pl[i].xyz; } } }` : 't=max(0.,-2.*dot(q,r)); m=normalize(q+r*t);'}
          t=clamp(t,0.,4.); vec3 c=q+r*t*.5; float z=fbm(c*vec3(3.2,1.7,3.2)+sd), e=smoothstep(.25,.8,length(c.xz));
          float is=smoothstep(.5,.72,z)*kir; Tr*=exp(-mix(em,em2,e)*t); Tr*=1.-.6*is; A+=Tr*is*${o.izRenk || 'vec3(.16,.2,.17)'};
          ${o.icerik || ''}
          q+=r*t; vec3 x=refract(r,-m,I); float f=1.; if(dot(x,x)>.01){ f=fr(dot(x,m)); A+=Tr*(1.-f)*ortam(normalize(W*x)); } Tr*=f; r=reflect(r,-m); }
        A+=Tr*ortam(normalize(W*r))*.5; o+=A*(1.-F)+isi*(.35+.65*F+${o.nabiz ? '.4*sin(uT*14.+p.y*5.)' : '0.'}); gl_FragColor=vec4(o,${o.al != null ? 'clamp(al+F*.8,0.,1.)' : '1.'}); }` });
  }

  // --- biçimler ---
  const hal = (n, d, y, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * TAU; return [C(a), y, S(a), typeof d === 'function' ? d(i) : d]; });
  const pirlanta = () => yontma([[0, 1, 0, 0.52], ...hal(8, 0.79, 0.95), ...hal(8, 0.86, 0.5, PI / 8), ...hal(16, 0.985, 0), ...hal(8, 0.8, -1.12), ...hal(8, 0.855, -0.95, PI / 8)]);
  // beril: altı köşeli uzun kristal. Yüzleri eşit değildir, tepesi hafif eğik
  const beril = (k) => yontma([...hal(6, (i) => 0.78 + 0.22 * sal(i + k * 9), 0, k), ...Array.from({ length: 6 }, (_, i) => { const a = k + 0.5 + (i / 6) * TAU, e = 0.13 + 0.05 * sal(i * 3 + k); return [C(a) * e, 1, S(a) * e, 0.975 + 0.035 * sal(i + k * 4)]; }), [0, -1, 0, 0.05]]);
  const turmalin = () => yontma([...hal(3, 0.84, 0), ...hal(6, 0.9, 0, 0.35), ...hal(3, 0.97, 0, PI / 3), ...hal(3, 1.55, 0.62, 0.2), ...hal(3, 1.66, 0.75, 1.2), ...hal(3, 1.75, -0.95, 0.9), [0, -1, 0, 2.1]]);
  // pirit: on iki beşgen yüzlü kristal ile içine girmiş küpler. İkisi de doğadaki biçimleridir
  function pirit() {
    const P = []; for (const s of [-1, 1]) for (const t of [-1, 1]) P.push([2 * s, t, 0, 0.97], [0, 2 * s, t, 0.97], [t, 0, 2 * s, 0.97]); for (const s of [-1, 1]) P.push([s, 0, 0, 0.93], [0, s, 0, 0.93], [0, 0, s, 0.93]);
    const L = [yontma(P)], kup = yontma([[1, 0, 0, 1], [-1, 0, 0, 1], [0, 1, 0, 1], [0, -1, 0, 1], [0, 0, 1, 1], [0, 0, -1, 1]]);
    for (const [x, y, z, r, a, b] of [[0.72, 0.42, 0.3, 0.42, 0.5, 0.9], [-0.55, 0.5, 0.45, 0.36, 1.2, 0.3], [0.2, -0.75, 0.4, 0.4, 0.7, 1.9], [-0.6, -0.4, -0.5, 0.45, 2.1, 0.6], [0.1, 0.3, 0.86, 0.26, 0.4, 0.2], [0.45, 0.1, -0.75, 0.4, 1.7, 1.1]]) L.push(kup.clone().applyMatrix4(new T.Matrix4().compose(v3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(a, b, a * b)), v3(r, r * 0.9, r * 1.1)))); return kat(L);
  }
  function kaya(seed, d, k) { const G = new T.IcosahedronGeometry(1, d), p = G.attributes.position, u = v3(); const yz = Array.from({ length: 9 }, (_, i) => v3(sal(seed + i) - 0.5, sal(seed + i + 20) - 0.5, sal(seed + i + 40) - 0.5).normalize()); for (let i = 0; i < p.count; i++) { u.fromBufferAttribute(p, i).normalize(); let r = 1; for (const q of yz) r = Math.min(r, 0.74 / Math.max(0.3, u.dot(q))); r += k * (S(u.x * 9 + seed) * S(u.y * 8 + 2) * S(u.z * 10 + 1)) * 0.5; p.setXYZ(i, u.x * r, u.y * r, u.z * r); } G.computeVertexNormals(); if (d > 2) { const N = {}, q = G.attributes.normal, h = (i) => p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); for (let i = 0; i < p.count; i++) { const e = (N[h(i)] ??= v3()); e.x += q.getX(i); e.y += q.getY(i); e.z += q.getZ(i); } for (const k in N) N[k].normalize(); for (let i = 0; i < p.count; i++) { const e = N[h(i)]; q.setXYZ(i, e.x, e.y, e.z); } } return G; }
  // mıknatıs taşı: iki ucunda demir tozundan dikenler durur
  function dikenler() { const L = []; for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1, a = sal(i) * TAU, b = Math.pow(sal(i + 300), 0.7) * 1.05, d = v3(s * C(b), S(b) * C(a), S(b) * S(a)), l = (0.5 - b * 0.26) * (0.6 + 0.6 * sal(i + 90)), q = new T.ConeGeometry(0.028, l, 4).translate(0, l / 2, 0), yon = d.clone().add(v3(s * 0.4, (sal(i + 7) - 0.5) * 0.3, 0)).normalize(); L.push(q.applyMatrix4(new T.Matrix4().compose(d.multiplyScalar(0.76), new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), yon), v3(1, 1, 1)))); } return kat(L); }
  // obsidyen bıçak: iki yüzünden yonga yonga alınmış ince yaprak
  function bicak() {
    const nx = 22, ny = 7, pos = [], uv = [], I = [], en = (x) => 0.2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x + 0.12) / (x > -0.12 ? 1.12 : 0.88), 2.2)), 0.8);
    for (const yz of [1, -1]) for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const x = -1 + (2 * i) / nx, t = (j / ny) * 2 - 1, w = en(x) * (1 + (sal(i * 3 + (t > 0 ? 50 : 0)) - 0.5) * 0.28), y = w * t, c = Math.max(0, 1 - Math.abs(t)); pos.push(x, y, yz * (0.055 * c * Math.min(1, w * 9) + 0.014 * S(i * 1.9 + yz * 2) * c)); uv.push(x, y); }
    const s = (nx + 1) * (ny + 1); for (const k of [0, 1]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = k * s + i * (ny + 1) + j, b = a + ny + 1; I.push(...(k ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(I); const q = G.toNonIndexed(); q.computeVertexNormals(); return q;
  }
  const kabart = (f, n = 128) => { const D = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.max(0, Math.min(255, f(x / n, y / n) * 255)); D.set([v, v, v, 255], (y * n + x) * 4); } const t = new T.DataTexture(D, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };

  const lib = {}, al = (k, f) => (lib[k] ??= f());
  const M = (EP.tasM = {
    elmas: () => al('elmas', () => { const G = pirlanta(); return [G, camsi(G.userData.P, { ior: 2.2, em: [0.1, 0.04, 0.01], kir: 0, b: 4 })]; }),
    zumrut: (k = 0, koyu = 0) => al('z' + k + koyu, () => { const G = beril(k); return [G, camsi(G.userData.P, { ior: 1.58, em: [1.9, 0.16, 0.82], kir: 0.8, izRenk: 'vec3(.34,.62,.44)', isi: [0.0, 0.03, 0.012], b: 3 })]; }),
    akuamarin: () => al('a', () => { const G = turmalin(); return [G, camsi(G.userData.P, { ior: 1.58, em: [0.75, 0.12, 0.06], kir: 0.3, isi: [0.0, 0.02, 0.03], b: 3 })]; }),
    turmalin: () => al('t', () => { const G = turmalin(); return [G, camsi(G.userData.P, { ior: 1.63, em: [0.06, 1.25, 0.5], em2: [1.5, 0.2, 0.75], kir: 0.45, cizik: 'atan(p.z,p.x)', isi: [0.2, 0.02, 0.09], nabiz: 1, izRenk: 'vec3(.5,.2,.3)' })]; }),
    kehribar: () => al('k', () => [new T.IcosahedronGeometry(1, 5), camsi(null, { ior: 1.54, em: [0.16, 0.72, 2.9], kir: 0.55, puruz: 0.12, dalga: 0.3, b: 2, isi: [0.05, 0.016, 0], izRenk: 'vec3(.62,.3,.05)',
      icerik: 'if(b==0){ for(int i=0;i<7;i++){ float a=float(i)*2.4; vec3 h=vec3(cos(a)*.5,-.55+float(i)*.18,sin(a)*.45); float s=clamp(dot(h-q,r),0.,t), d=length(q+r*s-h), R=.045+.03*fract(a*3.7); A+=Tr*vec3(1.3,.85,.35)*smoothstep(R,R*.75,d)*(smoothstep(R*.35,R,d)*.8+.06); } vec3 h=vec3(.08,.05,.1); vec3 u=q+r*clamp(dot(h-q,r),0.,t)-h; u.x*=.42; float d=length(u); A*=1.-.55*smoothstep(.3,.02,d); Tr*=1.-.8*smoothstep(.13,.07,d+(vn(u*22.)-.5)*.09); }' })]),
    su: () => al('su', () => [new T.IcosahedronGeometry(1, 5), camsi(null, { ior: 1.33, em: [0.42, 0.1, 0.05], kir: 0.3, puruz: 0.45, dalga: 0.55, al: 0.72, b: 2, izRenk: 'vec3(.5,.62,.66)' })]),
    pirit: () => al('p', () => [pirit(), new T.MeshStandardMaterial({ color: '#b9a273', metalness: 1, roughness: 0.34, envMapIntensity: 1.35, bumpScale: 0.5, emissive: '#ff8a1a', emissiveIntensity: 0, bumpMap: kabart((x, y) => 0.5 + 0.28 * S(y * TAU * 5 + S(x * TAU) * 0.25) * (0.5 + 0.5 * S(y * TAU * 2)) + (sal(Math.floor(y * 32)) - 0.5) * 0.2) })]),
    miknatis: () => al('m', () => [kaya(3, 12, 0.14), new T.MeshStandardMaterial({ color: '#4b4a4c', metalness: 0.78, roughness: 0.5, envMapIntensity: 1.5, bumpScale: 2.4, bumpMap: kabart((x, y) => { let v = 0; for (const [f, k] of [[7, 0.5], [17, 0.3], [41, 0.2]]) v += k * (0.5 + 0.5 * S(x * TAU * f + 3 * S(y * TAU * (f - 4)))* C(y * TAU * f + 2 * S(x * TAU * 3))); return v; }) })]),
    diken: () => al('d', () => [dikenler(), new T.MeshStandardMaterial({ color: '#77757a', metalness: 0.9, roughness: 0.42, envMapIntensity: 1.3 })]),
    bicak: () => al('b', () => [bicak(), new T.MeshStandardMaterial({ color: '#0b090d', metalness: 0.25, roughness: 0.1, envMapIntensity: 1.9, bumpScale: 0.25, bumpMap: kabart((x, y) => { const d = Math.hypot(x - 0.5, y - 1.2), e = Math.hypot(x - 0.1, y + 0.3); return 0.5 + 0.2 * S(d * 60) + 0.15 * S(e * 48); }) })]),
    toprak: () => al('tk', () => [kaya(8, 1, 0.3).toNonIndexed(), (() => { const m = new T.MeshStandardMaterial({ color: '#7a6a58', roughness: 0.95, flatShading: true }); return m; })()]),
    kor: () => al('kr', () => [kaya(5, 4, 0.3), new T.ShaderMaterial({ uniforms: { uNz: EP.nz, uT: { value: 0 } }, vertexShader: 'varying vec3 p,n,v; void main(){ p=position; n=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); v=normalize(cameraPosition-q.xyz); gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: 'uniform float uT; varying vec3 p,n,v;\n' + EP.glsl + ORTAM + 'void main(){ vec3 N=normalize(n); float a=fbm(p*2.2+vec3(0.,uT*.5,0.)), c=crack(p*2.3); vec3 k=mix(vec3(.03,.018,.012),vec3(.35,.13,.025),smoothstep(.35,.7,a))*(.35+.9*max(0.,dot(N,normalize(vec3(-.42,.72,.55))))); float i=smoothstep(.07,.0,c)*smoothstep(.42,.66,a)*.7+smoothstep(.56,.78,a+.1*sin(uT*3.+p.x*4.))*.6; k+=mix(vec3(1.6,.22,.02),vec3(3.2,1.5,.35),i)*i; k+=ortam(reflect(-normalize(v),N))*.05; gl_FragColor=vec4(k,1.); }' })]),
  });

  // Toprağı yarıp çıkan kristal öbeği. n: kristal sayısı. koy(x, büyüme, t) her karede yerleştirir
  const O = new T.Object3D();
  function obek(grup, n, tas) {
    const kr = [0, 1].map((k) => { const m = new T.InstancedMesh(...M.zumrut(k), n); m.castShadow = true; m.frustumCulled = false; grup.add(m); return m; }), tp = new T.InstancedMesh(...M.toprak(), tas); tp.castShadow = tp.receiveShadow = true; tp.frustumCulled = false; grup.add(tp);
    const yer = (m, i) => { O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
    return { kr, tp, yer };
  }
  const W = 0.74, AD = 0.15; // yarı genişlik ve kök aralığı
  function bahce(q, x, buyu) { // ilerledikçe önde yeni kök yarılıp büyür, arkadaki geri çekilir
    const n0 = Math.ceil((x - W) / AD), say = [0, 0]; let ti = 0;
    for (let i = 0; i < 11; i++) { const n = n0 + i, dx = n * AD - x, k = Math.abs(dx) < W ? Math.min(1, (W - Math.abs(dx)) * 3.6) * buyu : 0, e = k * k * (3 - 2 * k), z0 = (sal(n + 0.3) - 0.42) * 0.62, ana = sal(n + 0.7);
      for (let j = 0; j < 5; j++) { const s = sal(n * 7 + j), an = j * 2.3 + ana * 6, eg = j ? 0.3 + 0.5 * s : 0.12, h = (j ? 0.16 + 0.26 * s : 0.42 + 0.34 * ana) * e, r = (j ? 0.03 + 0.03 * s : 0.062 + 0.026 * ana) * (0.35 + 0.65 * e), t = (n * 5 + j) & 1; O.position.set(n * AD + C(an) * r * (j ? 1.5 : 0), -0.03, z0 + S(an) * r * (j ? 1.5 : 0)); O.rotation.set(S(an) * eg, an * 2, -C(an) * eg, 'XZY'); O.scale.set(Math.max(1e-4, r * (k > 0 ? 1 : 0)), Math.max(1e-4, h), Math.max(1e-4, r * (k > 0 ? 1 : 0))); q.yer(q.kr[t], say[t]++); }
      for (let j = 0; j < 4; j++) { const s = sal(n * 3 + j + 0.5), an = j * 1.57 + s * 2, r = (0.022 + 0.04 * s) * Math.min(1, k * 3); O.position.set(n * AD + C(an) * 0.11, 0.008, z0 + S(an) * 0.1); O.rotation.set(s * 6, an, s * 3, 'XYZ'); O.scale.set(Math.max(1e-4, r * 1.3), Math.max(1e-4, r * 0.7), Math.max(1e-4, r)); q.yer(q.tp, ti++); } }
    q.kr.forEach((m, t) => { m.count = say[t]; m.instanceMatrix.needsUpdate = true; }); q.tp.count = ti; q.tp.instanceMatrix.needsUpdate = true;
  }
  function kule(q, k) { // yerden fışkıran kule: ortada uzun, kenarlara doğru yatık
    const e = k * k * (3 - 2 * k), say = [0, 0]; for (let i = 0; i < 17; i++) { const b = i / 16, an = i * 2.4, d = 0.03 + b * 0.34, s = sal(i + 3), r = 0.15 - b * 0.085 + s * 0.02, t = i & 1; O.position.set(C(an) * d, -0.06, S(an) * d); O.rotation.set(S(an) * (0.06 + b * 0.62), an * 1.7, -C(an) * (0.06 + b * 0.62), 'XZY'); O.scale.set(r, Math.max(1e-4, (2.1 - b * 1.55) * (0.85 + 0.3 * s) * e), r); q.yer(q.kr[t], say[t]++); }
    for (let i = 0; i < 22; i++) { const s = sal(i + 40), an = i * 2.4, r = 0.03 + 0.06 * s; O.position.set(C(an) * (0.3 + 0.28 * s), 0.01, S(an) * (0.28 + 0.2 * s)); O.rotation.set(s * 9, an, s * 5, 'XYZ'); O.scale.set(r * 1.4 * e + 1e-4, r * 0.8 * e + 1e-4, r * e + 1e-4); q.yer(q.tp, i); }
    q.kr.forEach((m, t) => { m.count = say[t]; m.instanceMatrix.needsUpdate = true; }); q.tp.count = 22; q.tp.instanceMatrix.needsUpdate = true;
  }

  const ag = (q, s) => { const m = new T.Mesh(...q); m.castShadow = true; if (s) m.scale.setScalar(s); return m; };
  // Atışın modeli. Boyu 1 yarıçapa göredir
  EP.atisModel = (k) => {
    const o = new T.Group();
    if (k === 'ball') o.add(ag(M.elmas(), 1.08));
    else if (k === 'proton') { const m = ag(M.turmalin(), 0.62); m.rotation.z = -PI / 2; o.add(m); }
    else if (k === 'balloon') o.add(ag(M.kehribar(), 1));
    else if (k === 'su') o.add(ag(M.su(), 1));
    else if (k === 'bomba') { const q = M.pirit(); o.add(ag([q[0], (o.userData.m = q[1].clone())], 1.1)); }
    else if (k === 'cevher') { o.add(ag(M.miknatis(), 1.05), ag(M.diken(), 1.05)); }
    else if (k === 'kiymik') for (let i = 0; i < 4; i++) { const m = ag(M.zumrut(i & 1)); m.scale.set(0.3 - i * 0.035, 2.5 - i * 0.45, 0.3 - i * 0.035); m.position.set([0, 0.5, -0.5, 0.15][i], [-1.3, -0.9, -1.1, -0.6][i], [0, 0.2, -0.15, 0.5][i]); m.rotation.set(0.06 * i, i * 1.9, [0, -0.13, 0.15, -0.05][i]); o.add(m); }
    else if (k === 'tutsu') o.add(ag(M.kor(), 1));
    else if (k === 'cloud') o.userData.q = obek(o, 30, 44);
    return o;
  };
  // Rakibin can barı, üç boyutlu: demir çerçeve içinde cam tüp, altında tutunulacak ray, üstünde zincirler
  EP.canBari = () => {
    const g = new T.Group(), L = 1.5, R0 = 0.085, demir = new T.MeshStandardMaterial({ color: '#8d95a6', metalness: 1, roughness: 0.3, envMapIntensity: 1.4 }), koyu = new T.MeshStandardMaterial({ color: '#3a4050', metalness: 0.95, roughness: 0.42, envMapIntensity: 1.3 }), ek = (G, m, x, y, z, r) => { const q = new T.Mesh(G, m); q.position.set(x, y, z); if (r) q.rotation.set(...r); q.castShadow = true; g.add(q); return q; }, yat = [0, 0, PI / 2];
    ek(new T.CylinderGeometry(0.024, 0.024, L + 0.22, 20), demir, 0, 0, 0, yat); // ray
    for (const s of [-1, 1]) { ek(new T.CylinderGeometry(R0 + 0.035, R0 + 0.035, 0.09, 28), koyu, s * (L / 2 + 0.03), 0.22, 0, yat); ek(new T.TorusGeometry(R0 + 0.034, 0.012, 10, 32), demir, s * (L / 2 - 0.015), 0.22, 0, [0, PI / 2, 0]); ek(new T.CylinderGeometry(0.02, 0.026, 0.22, 14), koyu, s * (L / 2 + 0.05), 0.11, 0); ek(new T.SphereGeometry(0.042, 20, 14), demir, s * (L / 2 + 0.12), 0, 0); }
    const ic = new T.ShaderMaterial({ uniforms: { uNz: EP.nz, uT: { value: 0 }, hp: { value: 1 }, iz: { value: 1 }, c: { value: new T.Color() }, vur: { value: 0 }, yon: { value: 1 } }, vertexShader: 'varying vec3 p,n,v; void main(){ p=position; n=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); v=normalize(cameraPosition-q.xyz); gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: 'uniform float uT,hp,iz,vur,yon; uniform vec3 c; varying vec3 p,n,v;\n' + EP.glsl + ORTAM + `void main(){ vec3 N=normalize(n), V=normalize(v); float x=.5-p.y*yon/${L.toFixed(2)}; float dal=.006*sin(p.x*40.+uT*9.)+.01*vur*sin(uT*50.+p.x*60.); float dol=smoothstep(.004,-.004,x-hp+dal), f=dot(N,V); float a=fbm(vec3(p.y*5.-uT*.7,p.x*9.,p.z*9.+uT*.3)); vec3 s=c*(.35+1.5*pow(max(f,0.),1.6))*(.65+.7*a); s+=c*smoothstep(.02,.0,abs(x-hp+dal))*1.6; vec3 bo=vec3(.02,.022,.03)+.05*pow(1.-f,2.); bo=mix(bo,vec3(1.7,.25,.16)*(.5+.5*a),smoothstep(.004,-.004,x-iz)); vec3 o=mix(bo,s,dol); float F=.04+.96*pow(1.-max(f,0.),4.); o+=ortam(reflect(-V,N))*(F*.55+.03); gl_FragColor=vec4(o,1.); }` });
    ek(new T.CylinderGeometry(R0, R0, L, 36, 1, true), ic, 0, 0.22, 0, yat);
    const bk = new T.InstancedMesh(new T.TorusGeometry(0.03, 0.0085, 8, 16).scale(1, 1.45, 1), demir, 76); bk.frustumCulled = false; bk.castShadow = true; for (let i = 0; i < 76; i++) { const s = i & 1 ? 1 : -1, n = i >> 1; O.position.set(s * (L / 2 + 0.03), 0.36 + n * 0.064, 0); O.rotation.set(0, n & 1 ? PI / 2 : 0, 0); O.scale.setScalar(1); O.updateMatrix(); bk.setMatrixAt(i, O.matrix); } g.add(bk);
    // B: { x, y, z el, sars, hp, yon }. Tutan el rayın arka ucundadır, çubuğun dolu yanı yumruğun önüne düşer
    const koy = (B, t, can) => { const U = ic.uniforms, w = S(t * 1.1) * 0.05 * B.sars + S(t * 0.07) * 0.02, of = 0.42 * B.yon; g.rotation.set(S(t * 0.8) * 0.06 * B.sars, 0, w); g.position.set(B.x + C(w) * of, B.y + S(w) * of, B.z); U.uT.value = t / 60; U.hp.value = can; U.iz.value = B.hp; U.vur.value = B.sars; U.yon.value = B.yon; U.c.value.set(can < 0.25 ? '#ff3520' : '#ff9d10'); };
    return { g, koy };
  };
  EP.atis = { obek, bahce, kule, sal };
  EP.ORTAM = ORTAM;
})(globalThis);
