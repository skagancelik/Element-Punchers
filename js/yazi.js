// Üç boyutlu yazı: her harf gerçek bir cisimdir. Ön yüzü, pahlı kenarı ve yan duvarları vardır, ışık alır ve döner. Göstergelerin üstünde ayrı, saydam bir tuvale çizilir.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const DEPTH = 0.17, BEV = 0.022, KUCUK = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' }, UST = { '⁺': '+', '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4' };
  const glyph = (c, w) => { const G = EP.harf[w]; if (KUCUK[c]) return [G[KUCUK[c]], 0.62, -0.13]; if (UST[c]) return [G[UST[c]], 0.62, 0.34]; return [G[c] || G['·'], 1, 0]; };
  const wt = (w) => (w >= 900 ? 900 : 800);
  const measure = (t, w) => { let x = 0; for (const c of t) { const [q, k] = glyph(c, wt(w)); x += (q[0] / 1000) * k; } return x; };

  // Dış çizgiyi noktalara çevirir. Dış halka saat yönünün tersine, delik saat yönüne döner
  function rings(q, k, x, y) {
    const R = q[1].map((L) => {
      const P = []; let a = null; for (const s of L) { if (s.length === 2) P.push([s[0], s[1]]); else { const n = Math.max(3, Math.min(9, Math.round(Math.hypot(s[2] - a[0], s[3] - a[1]) / 22))); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * s[0] + t * t * s[2], u * u * a[1] + 2 * u * t * s[1] + t * t * s[3]]); } } a = P[P.length - 1]; }
      const O = P.filter((p, i) => { const b = P[(i + 1) % P.length]; return Math.hypot(p[0] - b[0], p[1] - b[1]) > 0.5; }); return O.map((p) => [(p[0] / 1000) * k + x, (p[1] / 1000) * k + y]);
    }).filter((P) => P.length > 2);
    const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], b = P[(i + 1) % P.length]; s += p[0] * b[1] - b[0] * p[1]; } return s / 2; }, inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < ((P[j][0] - P[i][0]) * (p[1] - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
    const out = [], hole = []; for (const P of R) (R.filter((Q) => Q !== P && inside(P[0], Q)).length % 2 ? hole : out).push(P);
    return out.map((P) => { if (area(P) < 0) P.reverse(); const H = hole.filter((h) => inside(h[0], P)); for (const h of H) if (area(h) > 0) h.reverse(); return [P, ...H]; });
  }
  function build(t, w) {
    const F = [], B = [], W = [], put = (A, p, n, k) => A.push(p[0], p[1], p[2], n[0], n[1], n[2], k), V2 = (p) => new T.Vector2(p[0], p[1]); let x = 0;
    for (const c of t) {
      const [q, k, dy] = glyph(c, w); for (const S of rings(q, k, x, dy)) {
        const IN = S.map((P) => { const n = P.length, N = P.map((p, i) => { const b = P[(i + 1) % n], dx = b[0] - p[0], d = b[1] - p[1], l = Math.hypot(dx, d); return [d / l, -dx / l]; }), b = BEV * k;
          const I = P.map((p, i) => { const a = N[(i + n - 1) % n], c2 = N[i], mx = a[0] + c2[0], my = a[1] + c2[1], m = Math.max(0.5, (mx * mx + my * my) / 2); return [p[0] - (mx / m) * b, p[1] - (my / m) * b]; });
          const soft = (i, j) => { const a = N[i], c2 = N[j]; if (a[0] * c2[0] + a[1] * c2[1] < 0.75) return a; const l = Math.hypot(a[0] + c2[0], a[1] + c2[1]); return [(a[0] + c2[0]) / l, (a[1] + c2[1]) / l]; };
          for (let i = 0; i < n; i++) { const j = (i + 1) % n, na = soft(i, (i + n - 1) % n), nb = soft(i, j), h = 0.7071, A0 = [...I[i], 0], B0 = [...I[j], 0], A1 = [...P[i], -b], B1 = [...P[j], -b], A2 = [...P[i], -DEPTH * k], B2 = [...P[j], -DEPTH * k], ba = [na[0] * h, na[1] * h, h], bb = [nb[0] * h, nb[1] * h, h], sa = [na[0], na[1], 0], sb = [nb[0], nb[1], 0];
            put(B, A0, ba, 1); put(B, A1, ba, 1.5); put(B, B1, bb, 1.5); put(B, A0, ba, 1); put(B, B1, bb, 1.5); put(B, B0, bb, 1); put(W, A1, sa, 2); put(W, A2, sa, 3); put(W, B2, sb, 3); put(W, A1, sa, 2); put(W, B2, sb, 3); put(W, B1, sb, 2); }
          return I; });
        const all = IN.flat(); for (const f of T.ShapeUtils.triangulateShape(S[0].map(V2), S.slice(1).map((h) => h.map(V2)))) /* üçgenler pahsız çizgiden kurulur: pah, küçük köşe yuvarlaklarını ters çevirebilir */ { const [a, b, c2] = f.map((i) => all[i]), s = (b[0] - a[0]) * (c2[1] - a[1]) - (b[1] - a[1]) * (c2[0] - a[0]); for (const p of s > 0 ? [a, b, c2] : [a, c2, b]) put(F, [p[0], p[1], 0], [0, 0, 1], 0); }
      }
      x += (q[0] / 1000) * k;
    }
    const L = new Float32Array([...F, ...B, ...W]), ib = new T.InterleavedBuffer(L, 7), G = new T.BufferGeometry(); G.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0)); G.setAttribute('normal', new T.InterleavedBufferAttribute(ib, 3, 3)); G.setAttribute('part', new T.InterleavedBufferAttribute(ib, 1, 6)); return { G, m: x };
  }

  EP.makeYazi = function (canvas) {
    let R; try { R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    R.setClearColor(0, 0); R.outputColorSpace = T.LinearSRGBColorSpace; const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 10, 9000), store = new Map(), pool = []; let n = 0, W = 0, H = 0, sc = 1, time = 0, had = true;
    const mat = () => new T.ShaderMaterial({ transparent: true, side: T.FrontSide, uniforms: { col: { value: new T.Vector3() }, al: { value: 1 }, sw: { value: 0 } },
      vertexShader: 'attribute float part; varying vec3 N,P,O; varying float k; void main(){ k=part; O=position; vec4 p=modelViewMatrix*vec4(position,1.); P=p.xyz; N=normalMatrix*normal; gl_Position=projectionMatrix*p; }',
      fragmentShader: `uniform vec3 col; uniform float al,sw; varying vec3 N,P,O; varying float k;
        float studio(vec3 r){ float s=.16+.34*smoothstep(-.5,1.,r.y); s+=1.25*smoothstep(.42,.72,r.y)*smoothstep(-1.,.2,r.z+.4); s+=.7*smoothstep(.55,.85,-r.x)*smoothstep(-.4,.3,r.y); s+=.35*smoothstep(.6,.9,r.x)*smoothstep(-.7,0.,r.y); return s; }
        void main(){ vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n); float e=studio(r),lum=dot(col,vec3(.3,.6,.1)),wht=smoothstep(.72,.95,min(col.r,min(col.g,col.b))); vec3 deep=mix(col*col*.4+col*.05,vec3(.13,.155,.23),wht),c;
          if(k<.5){ float g=clamp(O.y/.7,0.,1.); c=col*mix(.8,1.06,g)+vec3(1.)*(.10*g); float b=abs(fract((O.x*.35+O.y*.25)-sw)-.5); c+=vec3(.55)*smoothstep(.05,0.,b)*(1.-.6*wht); }
          else if(k<1.9){ float o=clamp((k-1.)*2.,0.,1.); c=mix(col,vec3(1.),.35)*(.22+.85*e); c*=mix(1.,.72,o); }
          else { float d=clamp(k-2.,0.,1.); float l=.42+.75*max(0.,n.y)+.32*max(0.,-n.x)+.16*max(0.,n.x)+.12*max(0.,-n.y); c=deep*l*1.3+mix(col,vec3(1.),.3)*e*.05; c*=mix(1.08,.5,d*d); c+=mix(col,vec3(1.),.5)*.22*smoothstep(.07,0.,d); }
          gl_FragColor=vec4(clamp(c,0.,1.),al); }` });
    const Y = { measure,
      begin(w, h, s, t) { if (w !== W || h !== H) { W = w; H = h; R.setSize(W, H, false); } sc = s; const D = 1100 * sc; cam.aspect = W / H; cam.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI; cam.position.z = D; cam.near = D * 0.2; cam.far = D * 3; cam.updateProjectionMatrix(); time = t; n = 0; },
      // m: tuvalin o anki dönüşümü. x, y satır başı; o.rx, o.ry eğim, o.d kalınlık katı
      add(t, x, y, z, col, al, w, m, alpha, o) {
        w = wt(w); const id = w + t; let q = store.get(id); if (!q) { q = build(t, w); store.set(id, q); if (store.size > 140) { const [k0, v] = store.entries().next().value; v.G.dispose(); store.delete(k0); } } else { store.delete(id); store.set(id, q); }
        const wd = q.m * z, X = al === 'right' ? x - wd : al === 'center' ? x - wd / 2 : x; if (alpha > 0.004 && q.m) {
          let p = pool[n]; if (!p) { p = pool[n] = new T.Mesh(q.G, mat()); p.frustumCulled = false; p.matrixAutoUpdate = false; S.add(p); } n++; p.geometry = q.G; p.visible = true; p.renderOrder = n; const U = p.material.uniforms, c = parseInt(col.slice(1), 16); U.col.value.set(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); U.al.value = alpha; U.sw.value = (time * 0.0045) % 1;
          const M = p.matrix, px = al === 'right' ? x : al === 'center' ? x : x, py = y - z * 0.35, k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); // önce harf boyu, sonra (px, py) çevresinde dönüş, sonra tuval dönüşümü
          M.set(m.a, -m.c, 0, m.e - W / 2, -m.b, m.d, 0, H / 2 - m.f, 0, 0, k, 0, 0, 0, 0, 1); A.makeTranslation(px, -py, 0); M.multiply(A); E.set(o.rx || 0, o.ry || 0, 0); M.multiply(A.makeRotationFromEuler(E)); A.makeTranslation(X - px, py - y, 0); M.multiply(A); A.makeScale(z, z, z * (o.d || 1)); M.multiply(A);
        } return wd;
      },
      end() { for (let i = n; i < pool.length; i++) pool[i].visible = false; if (!n && !had) return; had = n > 0; R.render(S, cam); } };
    const A = new T.Matrix4(), E = new T.Euler(); return Y;
  };
})(globalThis);
