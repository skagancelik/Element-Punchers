// Gerçek üç boyutlu mekan parçaları: kaya, su, ağaç. Ağlar ve pişirilmiş ışık tools/sahne_<ad>.py ile üretilir, js/mekan/<ad>.js içinde durur.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  // Bayt düzlemlerini açar (yazan: tools/sahne.py içindeki paket)
  function ac(D, o, L, w, isaret) { const A = isaret ? new Int16Array(L * w) : new Uint16Array(L * w); for (let c = 0; c < w; c++) { let p = 0; const lo = o.i, hi = lo + L; for (let i = 0; i < L; i++) { const z = D[lo + i] | (D[hi + i] << 8); p = (p + (z & 1 ? ~(z >> 1) : z >> 1)) & 65535; A[i * w + c] = p; } o.i += L * 2; } return A; }
  async function coz(q) {
    const B = Uint8Array.from(atob(q.z), (c) => c.charCodeAt(0)), D = new Uint8Array(await new Response(new Blob([B]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), o = { i: 0 }, n = q.n, t = q.t * 3;
    const p = ac(D, o, n, 3), N = ac(D, o, n, 3, 1), x = ac(D, o, n, q.k), lo = ac(D, o, t, 1), hi = D.subarray(o.i, o.i + t), pos = new Float32Array(n * 3), nr = new Int8Array(n * 4), X = new Uint8Array(n * 4), I = n > 65535 ? new Uint32Array(t) : new Uint16Array(t);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = q.lo[k] + (p[i * 3 + k] / 65535) * q.s[k]; nr[i * 4 + k] = N[i * 3 + k]; } for (let k = 0; k < q.k; k++) X[i * 4 + k] = x[i * q.k + k]; }
    let top = 0; for (let i = 0; i < t; i++) { const v = top - (lo[i] | (hi[i] << 16)); I[i] = v; if (v === top) top++; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nr, 4, true)); G.setAttribute('ek', new T.BufferAttribute(X, 4, true)); G.setIndex(new T.BufferAttribute(I, 1)); G.computeBoundingSphere(); return G;
  }
  EP.agCoz = (D) => Promise.all(Object.keys(D.ag).map(async (k) => { D.ag[k] = await coz(D.ag[k]); }));

  const VS = 'attribute vec4 ek; varying vec3 W,N; varying vec4 X; void main(){ W=position; N=normal; X=ek; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const SIS = 'uniform vec3 sis; uniform float sisK; vec3 hava(vec3 c,float d){ return mix(c,sis,1.-exp(-d*sisK)); }';
  // Mekanın ışığı: gun güneş yönü ve rengi, gok ve yer dolgu ışığı, sis uzaklık rengi
  function isik(o) { const c = (h, k) => new T.Color(h).multiplyScalar(k || 1); return { gunY: { value: new T.Vector3(...o.gunY).normalize() }, gunR: { value: c(o.gunR, o.gunK) }, gokR: { value: c(o.gokR, o.gokK) }, yerR: { value: c(o.yerR, o.yerK) }, sis: { value: c(o.sis) }, sisK: { value: o.sisK } }; }
  const ISIK = 'uniform vec3 gunY,gunR,gokR,yerR; vec3 isik(vec3 n,float s,float a){ return gunR*max(0.,dot(n,gunY))*s+(gokR*(.55+.45*n.y)+yerR*(.5-.5*n.y))*a; }';

  // Kaya: iki yönden giydirilen gerçek taş dokusu. boya: c renk, W konum, n yön, X ek alanlar üstünde çalışan mekana özel satırlar
  function kaya(o) {
    const m = new T.ShaderMaterial({ uniforms: Object.assign({ uNz: EP.nz, uT: { value: 0 }, map: { value: o.map }, nor: { value: o.nor } }, o.isik), vertexShader: VS, fragmentShader: `uniform sampler2D map,nor; uniform float uT; varying vec3 W,N; varying vec4 X; ${SIS} ${ISIK}\n${EP.glsl}
      void main(){ vec3 n=normalize(N); float ust=smoothstep(.45,.8,abs(n.y)); vec2 a=W.xz*${o.olcek.toFixed(3)},b=vec2(W.x-W.z*.7,W.y)*${o.olcek.toFixed(3)}; vec3 V=cameraPosition-W; float uz=length(V); V/=uz;
        vec3 c=mix(texture2D(map,b).rgb,texture2D(map,a).rgb,ust), iri=mix(texture2D(map,b*.17+.3).rgb,texture2D(map,a*.17+.3).rgb,ust); c*=mix(vec3(1.),iri*${(1 / (o.orta || 0.6)).toFixed(2)},.7);
        vec2 q=mix(texture2D(nor,b).xy,texture2D(nor,a).xy,ust)*2.-1.; q*=${(o.puruz || 1).toFixed(2)}*smoothstep(70.,10.,uz); vec3 t1=normalize(vec3(1.,0.,-.7)*(1.-ust)+vec3(1.,0.,0.)*ust),t2=mix(vec3(0.,1.,0.),vec3(0.,0.,-1.),ust); n=normalize(n+t1*q.x+t2*q.y);
        float yas=0.; ${o.boya || ''}
        vec3 r=c*isik(n,X.x,X.y); float s=pow(max(0.,dot(n,normalize(gunY+V))),60.); r+=gunR*s*yas*X.x*.35; gl_FragColor=vec4(hava(r,uz),1.); }` }); return m;
  }
  // Su: derinliğe göre renk, manzaranın yansıması, güneş pırıltısı. ek: derinlik, güneş, açıklık
  function su(o) {
    const f = o.far.userData.su; return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Object.assign({ uNz: EP.nz, uT: { value: 0 }, map: { value: f.map }, sky: { value: f.sky }, sig: { value: new T.Color(o.sig) }, der: { value: new T.Color(o.der) } }, o.isik), vertexShader: VS, fragmentShader: `uniform sampler2D map,sky; uniform float uT; uniform vec3 sig,der; varying vec3 W,N; varying vec4 X; ${SIS} ${ISIK}\n${EP.glsl}
      void main(){ vec3 V=cameraPosition-W; float uz=length(V); V/=uz; vec2 p=W.xz*${(o.dalga || 3).toFixed(2)}; float e=.05,t=uT*.55;
        float h0=vn(vec3(p,t))+.5*vn(vec3(p*2.3+4.,t*1.6)),hx=vn(vec3(p+vec2(e,0.),t))+.5*vn(vec3((p+vec2(e,0.))*2.3+4.,t*1.6)),hz=vn(vec3(p+vec2(0.,e),t))+.5*vn(vec3((p+vec2(0.,e))*2.3+4.,t*1.6)); float k=${(o.boy || 0.012).toFixed(4)}/(1.+uz*.02);
        vec3 n=normalize(vec3((h0-hx)/e*k,1.,(h0-hz)/e*k)); vec3 R=reflect(-V,n); R.y=abs(R.y)+.004; float u=${(0.5 + (f.dx || 0)).toFixed(3)}+atan(R.x,-R.z)*${(1 / f.ang).toFixed(4)},v=${f.hz.toFixed(3)}+R.y/length(R.xz)*${(3 / f.ang).toFixed(4)}; vec4 m=texture2D(map,vec2(u,min(v,.98))); vec3 s=mix(texture2D(sky,vec2(u,min(v,.96))).rgb,m.rgb,m.a)*${(o.yan || 0.9).toFixed(2)};
        s=mix(s,vec3(.60,.74,.76),.6); float fr=.03+.62*pow(1.-max(0.,dot(n,V)),3.6); float d=X.x; vec3 c=mix(sig,der,smoothstep(.1,.95,d))*isik(vec3(0.,1.,0.),X.y,X.z); float cau=pow(1.-abs(2.*vn(vec3(W.xz*2.6+h0*.5,uT*.4))-1.),7.); c*=1.+cau*.5*X.y*(1.-d*.5);
        c=mix(c,s*mix(.55,1.,X.z),fr); c+=gunR*pow(max(0.,dot(R,gunY)),420.)*X.y*2.5; float a=mix(smoothstep(0.,.10,d)*.9,1.,fr); gl_FragColor=vec4(hava(c,uz),a); }` });
  }
  // Ağaç ve çalı: gerçek derinliğe dikilen kesme resimler. list: [x, y, z, boy, tür]
  function agac(i, map, o) {
    const E = EP.mekan[i].esya, P = [], U = [], K = [], I = []; o.list.slice().sort((a, b) => a[2] - b[2]).forEach(([x, y, z, h, n], j) => { const [a, b, w, k] = E.uv[n], W = (h * w) / k / 2, q = P.length / 3, ters = j % 2, u0 = (ters ? a + w : a) / E.w, u1 = (ters ? a : a + w) / E.w, v0 = 1 - (b + k) / E.h, v1 = 1 - b / E.h, t = 0.82 + 0.3 * EP.build.rnd(j + 5); P.push(x - W, y, z, x + W, y, z, x - W, y + h, z, x + W, y + h, z); U.push(u0, v0, u1, v0, u0, v1, u1, v1); for (let s = 0; s < 4; s++) K.push(t, s > 1 ? 1 : 0, j); I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setAttribute('k', new T.Float32BufferAttribute(K, 3)); G.setIndex(I);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, uniforms: Object.assign({ map: { value: map }, uT: { value: 0 }, renk: { value: new T.Color(...o.renk) } }, o.isik), vertexShader: 'attribute vec3 k; uniform float uT; varying vec2 u; varying vec3 q; varying float d; void main(){ u=uv; q=k; vec3 p=position; p.x+=k.y*.05*(sin(uT*1.3+k.z*2.)+.5*sin(uT*2.9+k.z)); vec4 v=modelViewMatrix*vec4(p,1.); d=-v.z; gl_Position=projectionMatrix*v; }', fragmentShader: `uniform sampler2D map; uniform vec3 renk; varying vec2 u; varying vec3 q; varying float d; ${SIS} void main(){ vec4 t=texture2D(map,u); float a=t.a; if(a<.4) discard; vec3 c=hava(t.rgb*renk*q.x*mix(.7,1.05,q.y),d); gl_FragColor=vec4(c,clamp((a-.4)/.3,0.,1.)); }` }); const M = new T.Mesh(G, m); M.frustumCulled = false; return M;
  }
  EP.sahne = { isik, kaya, su, agac };
})(globalThis);
