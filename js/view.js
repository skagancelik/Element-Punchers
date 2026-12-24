// Görüntü yönetmeni: sahne, dövüşçü kuklaları, sinema kamerası ve son işlemler (parlama, alan derinliği, renk).
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  const V = (EP.view = {}), wx = EP.wx, PX = EP.PX, v3 = (x, y, z) => new T.Vector3(x, y, z), S = Math.sin, C = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
  const calm = (V.calm = !!(g.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));

  // --- kumaş şeritler: kuşak, atkı ve palto uçları ---
  // Kenarı bordürlü, ortası bezemeli kumaş dokusu
  const weave = {}; function fabric(o) {
    const k = o.col + o.trim; if (weave[k]) return weave[k]; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 128; c.height = 512; x.fillStyle = o.col; x.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 900; i++) { x.fillStyle = i & 1 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; x.fillRect((i * 37) % 128, (i * 91) % 512, 1 + (i % 3), 30); }
    x.strokeStyle = x.fillStyle = o.trim; x.lineWidth = 7; x.strokeRect(7, -20, 114, 522); x.lineWidth = 2; x.strokeRect(17, -20, 94, 510); for (let i = 0; i < 6; i++) { const y = 44 + i * 84; for (const s of [-1, 1]) { x.beginPath(); for (let a = 0; a < 9; a += 0.2) x.lineTo(64 + s * (18 + Math.cos(a) * (20 - a * 2)), y + Math.sin(a) * (20 - a * 2)); x.stroke(); } x.beginPath(); x.moveTo(64, y + 26); x.lineTo(72, y + 42); x.lineTo(64, y + 58); x.lineTo(56, y + 42); x.fill(); }
    const t = (weave[k] = new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  class Ribbon {
    constructor(o, scene, id) { this.o = o; const n = (this.n = o.n); this.p = []; this.q = []; for (let i = 0; i < n; i++) { this.p.push(v3(0, 1, 0)); this.q.push(v3(0, 1, 0)); } const G = (this.G = new T.BufferGeometry()); this.P = new Float32Array(n * 6); this.N = new Float32Array(n * 6); G.setAttribute('position', new T.BufferAttribute(this.P, 3)); G.setAttribute('normal', new T.BufferAttribute(this.N, 3)); const UV = new Float32Array(n * 4); for (let i = 0; i < n; i++) UV.set([0, 1 - i / (n - 1), 1, 1 - i / (n - 1)], i * 4); G.setAttribute('uv', new T.BufferAttribute(UV, 2)); const I = []; for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); G.setIndex(I); this.m = new T.Mesh(G, new T.MeshStandardMaterial({ color: o.col, roughness: 0.75, side: T.DoubleSide, emissive: o.col, emissiveIntensity: o.glow || 0.06 })); if (o.trim) { const m = this.m.material; m.map = m.emissiveMap = fabric(o); m.color.set('#ffffff'); m.emissive.set('#ffffff'); m.roughness = 0.85; m.color.setScalar(0.5); if (!o.glow) m.emissiveIntensity = 0.45; } this.m.castShadow = true; this.m.frustumCulled = false; scene.add(this.m); this.s = id * 1.7; this.fresh = true; }
    tick(bone, face, size, t, wind) {
      const a = v3(...this.o.at).applyMatrix4(bone.matrixWorld), L = this.o.len * size, w = this.o.w * 0.5 * size; if (this.fresh || a.distanceTo(this.p[0]) > 1.2) { this.fresh = false; this.p.forEach((p, i) => { p.set(a.x - face * i * L * 0.4, a.y - i * L * 0.9, a.z - i * 0.01); this.q[i].copy(p); }); }
      for (let i = 1; i < this.n; i++) { const p = this.p[i], q = this.q[i], vx = (p.x - q.x) * 0.93, vy = (p.y - q.y) * 0.93, vz = (p.z - q.z) * 0.9; q.copy(p); p.x += vx - face * 0.0011 + S(t * 0.11 + i * 0.6 + this.s) * 0.0016 + wind; p.y += vy - 0.0042; p.z += vz + S(t * 0.083 + i * 0.5 + this.s * 2) * 0.0011; if (p.y < 0.02) p.y = 0.02; }
      this.p[0].copy(a); this.q[0].copy(a); const d = v3(); for (let k = 0; k < 4; k++) for (let i = 1; i < this.n; i++) { d.copy(this.p[i]).sub(this.p[i - 1]); const l = d.length() || 1e-5, e = (l - L) / l; if (i === 1) this.p[i].addScaledVector(d, -e); else { this.p[i].addScaledVector(d, -e * 0.5); this.p[i - 1].addScaledVector(d, e * 0.5); } }
      for (let i = 0; i < this.n; i++) { const p = this.p[i], k = i / (this.n - 1), W = w * (0.72 + 0.5 * k) * (i === this.n - 1 ? 0.75 : 1), tw = S(t * 0.06 + i * 0.35 + this.s) * 0.5, x = C(1.2 + tw) * W, z = S(1.2 + tw) * W; this.P.set([p.x - x, p.y + 0.004, p.z - z, p.x + x, p.y - 0.004, p.z + z], i * 6); } this.G.attributes.position.needsUpdate = true; this.G.computeVertexNormals();
    }
    dispose() { this.m.removeFromParent(); this.G.dispose(); this.m.material.dispose(); }
  }

  // --- dövüşçü kuklası ---
  class Actor {
    constructor(id, i, alt, scene) {
      const D = (this.D = EP.cast[id]), geo = EP.buildCast(id).geo; this.id = id; this.i = i; this.mat = EP.skinMat(D.surf); this.U = this.mat.U; this.U.uRimC.value.set(D.rim); this.U.uPowC.value.set(D.glow); this.glow = new T.Color(D.glow); if (alt) { this.U.uHue.value = 2.3; const c = this.glow, h = {}; c.getHSL(h); c.setHSL((h.h + 0.36) % 1, h.s, h.l); this.U.uPowC.value.copy(c); this.U.uRimC.value.copy(c).lerp(new T.Color(1, 1, 1), 0.4); }
      this.rig = new EP.Rig(Object.assign({}, D, { geo, mat: this.mat })); this.root = this.rig.root; this.root.scale.setScalar(D.size); scene.add(this.root); this.scene = scene; this.rib = (D.ribbons || []).map((o, k) => new Ribbon(alt ? Object.assign({}, o, { col: '#' + this.glow.clone().multiplyScalar(0.7).getHexString() }) : o, scene, k));
      this.r = { t: i * 37, dist: 0, low: 0, intro: 0, show: null }; this.off = null; this.last = ''; this.pose = null; this.face = i ? -1 : 1; this.ghosts = []; this.gn = 0; this.fist = [v3(), v3()]; this.toe = [v3(), v3()]; this.head = v3(); this.chest = v3(); this.nth = 0; this.tx = 0; this.halo = null;
      const sg = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.blobs = [0, 1, 2].map((k) => { const m = new T.Mesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { a: { value: 0.5 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float a; varying vec2 u; void main(){ float d=max(0.,1.-length(u)); gl_FragColor=vec4(0.,0.,0.,a*d*d*(3.-2.*d)); }' })); m.renderOrder = 1; scene.add(m); return m; }); if (D.halo) { const m = new T.Mesh(new T.TorusGeometry(0.3, 0.012, 10, 60), new T.MeshBasicMaterial({ color: this.glow.clone().multiplyScalar(2.6) })); this.halo = m; scene.add(m); } if (D.twin) { this.orbs = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.075, 20, 14), new T.MeshStandardMaterial({ color: '#1c55c9', emissive: this.glow, emissiveIntensity: 1.3, roughness: 0.2 })); scene.add(m); return m; }); }
    }
    ghost(life) { // hareket izi: anlık duruşun ışıyan kopyası
      if (!this.ghosts.length) for (let k = 0; k < 4; k++) { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: this.glow.clone() }, a: { value: 0 } }, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvarying float f; void main(){ vec3 transformed=position; vec3 objectNormal=normal;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\nvec4 q=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize(normalMatrix*objectNormal); f=pow(1.-abs(dot(n,normalize(-q.xyz))),1.6); gl_Position=projectionMatrix*q; }', fragmentShader: 'uniform vec3 c; uniform float a; varying float f; void main(){ gl_FragColor=vec4(c*(f*1.5+.06)*a,1.); }' }), sk = new T.Skeleton(this.rig.bones, this.rig.skel.boneInverses), o = new T.SkinnedMesh(this.rig.mesh.geometry, m); sk.update(); sk.update = () => {}; o.bind(sk, new T.Matrix4()); o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; this.scene.add(o); this.ghosts.push({ o, t: 0, life: 1 }); }
      const q = this.ghosts[this.gn++ % 4], sk = q.o.skeleton; this.rig.skel.update(); sk.boneMatrices.set(this.rig.skel.boneMatrices.subarray(0, this.rig.bones.length * 16)); if (sk.boneTexture) sk.boneTexture.needsUpdate = true; q.o.matrix.copy(this.rig.mesh.matrixWorld); q.o.visible = true; q.t = q.life = life || 16;
    }
    tick(f, t, frozen) {
      const r = this.r, D = this.D; if (!frozen) { r.t++; if (f.vx) r.dist += Math.abs(f.vx) * PX; }
      const key = r.show || f.st + (f.move && f.st === 'attack' ? f.move.slot + (f.nth || 0) : '') + (f.st === 'crouch' ? 'c' : ''); const p = EP.poseOf(f, r);
      if (key !== this.last) { if (this.pose) { this.off = {}; for (const k of EP.POSE_KEYS) this.off[k] = this.pose[k] - p[k]; } this.last = key; }
      const dec = f.st === 'attack' ? 0.52 : f.st === 'hit' || f.st === 'block' ? 0.4 : 0.78; if (this.off) { let m = 0; for (const k of EP.POSE_KEYS) { this.off[k] *= dec; p[k] += this.off[k]; m = Math.max(m, Math.abs(this.off[k])); } if (m < 0.002) this.off = null; }
      const jit = f.flash > 0 && frozen ? S(t * 2.7) * 0.035 : 0; if (jit) { p.px += jit; p.cl += jit * 60; } this.pose = p; this.rig.apply(p); this.face = f.face; const X = wx(f.x) + (f.ox || 0), Y = f.y * PX + (f.oy || 0);
      this.root.position.set(X, Y, f.oz || 0); this.root.rotation.set(0, f.ry || 0, 0); this.root.scale.set(D.size * f.face, D.size, D.size); this.root.updateMatrixWorld(true); this.tx = X;
      for (const k of [0, 1]) { this.fist[k].copy(this.rig.fist[k]).applyMatrix4(this.root.matrixWorld); this.toe[k].copy(this.rig.toe[k]).applyMatrix4(this.root.matrixWorld); } this.head.copy(this.rig.headAt).applyMatrix4(this.root.matrixWorld); this.chest.copy(this.rig.chestAt).applyMatrix4(this.root.matrixWorld);
      for (const q of this.rib) q.tick(this.rig.B[q.o.b], f.face, D.size, r.t, V.wind || 0); for (const q of this.ghosts) if (q.t > 0) { q.t--; q.o.material.uniforms.a.value = Math.pow(q.t / q.life, 1.4) * 0.9; if (!q.t) q.o.visible = false; }
      this.blobs.forEach((m, k) => { const q = k < 2 ? this.toe[k] : this.chest, h = k < 2 ? q.y : Math.max(0, q.y - 1.2), z = Math.max(0, 1 - h / (k < 2 ? 0.7 : 1.6)); m.position.set(q.x - (k < 2 ? f.face * 0.05 : 0), 0.012 + k * 0.002, q.z); m.scale.set(k < 2 ? 0.55 : 1.7, 1, k < 2 ? 0.34 : 0.9); m.material.uniforms.a.value = z * (k < 2 ? 0.85 : 0.6); });
      if (this.halo) { const b = this.rig.B.head; this.halo.position.set(-0.0, 0.1, -0.16).applyMatrix4(b.matrixWorld); b.getWorldQuaternion(this.halo.quaternion); this.halo.scale.setScalar(D.size * (1 + S(r.t * 0.06) * 0.03)); } if (this.orbs) this.orbs.forEach((o, k) => { const a = r.t * 0.045 + k * Math.PI; o.position.set(this.chest.x - f.face * 0.34 + C(a) * 0.17, this.chest.y + 0.34 + S(r.t * 0.05) * 0.04, this.chest.z - 0.2 + S(a) * 0.17); });
      const U = this.U; U.uT.value = r.t / 60; U.uFlash.value = f.flash > 3 ? 0.4 : U.uFlash.value * 0.6; U.uFade.value += ((f.bleach ? 1 : 0) - U.uFade.value) * 0.1; const pw = f.st === 'charge' ? 0.3 + f.charge / 50 : f.armor ? 0.55 + 0.2 * S(r.t * 0.3) : f.ozone ? 0.5 : f.fluid ? 0.6 : f.bar >= 100 ? 0.22 + 0.16 * S(r.t * 0.16) : f.stored > 5 ? f.stored / 160 : 0; U.uPow.value += ((V.superBy === this.i ? 1.2 : pw) - U.uPow.value) * 0.15;
    }
    visible(v) { this.root.visible = v; for (const m of this.blobs) m.visible = v; for (const q of this.rib) q.m.visible = v; if (this.halo) this.halo.visible = v; if (this.orbs) for (const o of this.orbs) o.visible = v; }
    dispose() { this.root.removeFromParent(); this.rig.skel.dispose(); this.mat.dispose(); for (const m of this.blobs) { m.removeFromParent(); m.material.dispose(); } for (const q of this.rib) q.dispose(); for (const q of this.ghosts) { q.o.removeFromParent(); q.o.skeleton.dispose(); q.o.material.dispose(); } if (this.halo) this.halo.removeFromParent(); if (this.orbs) for (const o of this.orbs) o.removeFromParent(); }
  }
  V.Actor = Actor;

  // --- kurulum ---
  let R, scene, cam, key, rimA, rimB, hemi, arena = null, rt, post = {}, W = 0, H = 0, quality = 1, refl, vcam, actors = [], tickN = 0;
  const fsq = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null), ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), FS = new T.Scene(); fsq.frustumCulled = false; FS.add(fsq);
  const pass = (frag, u) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u;\n' + frag });
  V.init = function (canvas) {
    R = V.R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = true; R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping;
    scene = V.scene = new T.Scene(); cam = V.cam = new T.PerspectiveCamera(30, 16 / 9, 0.1, 200); vcam = new T.PerspectiveCamera();
    key = new T.DirectionalLight(0xffffff, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 3; Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -3, near: 0.5, far: 24 }); scene.add(key, key.target); rimA = new T.DirectionalLight(0xffffff, 3); rimB = new T.DirectionalLight(0xffffff, 3); scene.add(rimA, rimA.target, rimB, rimB.target); hemi = new T.HemisphereLight(0xffffff, 0x222222, 0.5); scene.add(hemi);
    refl = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType });
    const t = () => ({ value: null });
    post.pre = pass('uniform sampler2D t; uniform vec2 px; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=0;i<4;i++){ vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*px; vec3 c=min(texture2D(t,u+o).rgb,vec3(14.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.,2.8,l); float k=1./(1.+l); s+=c*k; w+=k; } gl_FragColor=vec4(s/w,1.); }', { t: t(), px: { value: new T.Vector2() } });
    post.dn = pass('uniform sampler2D t; uniform vec2 px; void main(){ vec3 s=texture2D(t,u).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*px; s+=texture2D(t,u+o).rgb; } gl_FragColor=vec4(s/8.,1.); }', { t: t(), px: { value: new T.Vector2() } });
    post.up = pass('uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 s=vec3(0.); s+=texture2D(t,u+vec2(-2.,0.)*px).rgb+texture2D(t,u+vec2(2.,0.)*px).rgb+texture2D(t,u+vec2(0.,2.)*px).rgb+texture2D(t,u+vec2(0.,-2.)*px).rgb; s+=2.*(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb); gl_FragColor=vec4(s/12.*k+texture2D(b,u).rgb,1.); }', { t: t(), b: t(), px: { value: new T.Vector2() }, k: { value: 0.85 } });
    const LZ = 'uniform float nr,fr; float lin(float d){ return nr*fr/(fr-d*(fr-nr)); }\n';
    post.dof = pass(LZ + 'uniform sampler2D t,d; uniform vec2 px; uniform float fz,rad; float coc(float z){ return smoothstep(1.6,11.,z-fz)+smoothstep(1.4,3.4,fz-z); } void main(){ float z=lin(texture2D(d,u).r),c=coc(z); vec3 s=min(texture2D(t,u).rgb,vec3(8.)); float w=1.; for(int i=0;i<18;i++){ float a=float(i)*2.39996,r=sqrt(float(i)+.5)/4.3; vec2 q=u+vec2(cos(a),sin(a))*px*r*rad*max(c,.15); float zz=lin(texture2D(d,q).r); float k=coc(zz)*step(z-1.5,zz)+.0001; s+=min(texture2D(t,q).rgb,vec3(8.))*k; w+=k; } gl_FragColor=vec4(s/w,min(c,1.)); }', { t: t(), d: t(), px: { value: new T.Vector2() }, fz: { value: 7 }, rad: { value: 5 }, nr: { value: 0.1 }, fr: { value: 200 } });
    post.out = pass(LZ + `uniform sampler2D t,d,b,q; uniform vec2 res,cen; uniform float fz,uT,ab,rb,fl,dim,vig,sp,sat,wh; uniform vec3 tint,lift,flc,spc;
      vec3 aces(vec3 x){ x*=.72; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      vec3 smp(vec2 p){ vec4 f=texture2D(q,p); return mix(texture2D(t,p).rgb,f.rgb,smoothstep(.02,.4,f.a)); }
      void main(){ vec2 c=u-cen; vec3 s; if(rb>.002){ s=vec3(0.); for(int i=0;i<9;i++) s+=smp(u-c*rb*float(i)/8.); s/=9.; } else s=smp(u); if(ab>.0004){ vec2 o=(u-.5)*ab; s.r=smp(u-o).r; s.b=smp(u+o).b; }
        float z=lin(texture2D(d,u).r); float bg=smoothstep(1.4,3.2,z-fz); s*=mix(1.,.80,bg*(1.-dim))*mix(1.,.10,bg*dim); vec3 bl=texture2D(b,u).rgb; s+=min(bl,vec3(5.))*.12;
        if(sp>.01){ vec2 e=(u-cen)*vec2(res.x/res.y,1.); float a=atan(e.y,e.x),r=length(e); float n=h(vec2(floor(a*46.),floor(uT*24.))); float l=smoothstep(.72,1.,n)*smoothstep(.22,.8,r)*sp; s+=spc*l*1.1; }
        s=s*tint+lift; float l=dot(s,vec3(.2126,.7152,.0722)); s=max(vec3(0.),mix(vec3(l),s,sat)); s=mix(s,flc*1.5+s*.4,fl); s=aces(s); s=mix(s,vec3(dot(s,vec3(.33))),wh); vec2 k=u-.5; s*=1.-vig*smoothstep(.25,.85,length(k*vec2(1.15,1.))); s=pow(s,vec3(1./2.2)); s=mix(s,s*s*(3.-2.*s),.28); s+=(h(u*res+fract(uT)*91.)-.5)*.018; gl_FragColor=vec4(s,1.); }`,
      { t: t(), d: t(), b: t(), q: t(), res: { value: new T.Vector2() }, cen: { value: new T.Vector2(0.5, 0.5) }, fz: { value: 7 }, uT: { value: 0 }, ab: { value: 0 }, rb: { value: 0 }, fl: { value: 0 }, dim: { value: 0 }, vig: { value: 0.55 }, sp: { value: 0 }, sat: { value: 1.1 }, wh: { value: 0 }, tint: { value: v3(1, 1, 1) }, lift: { value: v3(0, 0, 0) }, flc: { value: new T.Color(1, 1, 1) }, spc: { value: new T.Color(1, 1, 1) }, nr: { value: 0.1 }, fr: { value: 200 } });
    V.fx = EP.makeFx(V); return V;
  };
  V.setQuality = (q) => { if (q !== quality) { quality = q; W = 0; } }; V.quality = () => quality;
  let force = null, flat = false; // portre çekimi için sabit boy ve boş arka plan
  function resize() {
    const c = R.domElement, w = force ? force[0] : c.clientWidth || innerWidth, h = force ? force[1] : c.clientHeight || innerHeight, pr = force ? 1 : Math.min(g.devicePixelRatio || 1, 2) * quality, cap = Math.min(1, 2560 / (w * pr)), nw = Math.max(64, Math.round(w * pr * cap)), nh = Math.max(64, Math.round(h * pr * cap)); if (nw === W && nh === H) return; W = nw; H = nh; R.setSize(W, H, false); cam.aspect = W / H;
    if (rt) { rt.depthTexture.dispose(); rt.dispose(); post.d.dispose(); for (const x of post.b) x.dispose(); for (const x of post.c) x.dispose(); } rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: quality < 0.7 ? 0 : 4 }); rt.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); const mk = (k) => new T.WebGLRenderTarget(Math.max(2, W >> k), Math.max(2, H >> k), { type: T.HalfFloatType, depthBuffer: false }); post.d = mk(1); post.b = [1, 2, 3, 4, 5, 6].map(mk); post.c = [1, 2, 3, 4, 5].map(mk); refl.setSize(W >> 1, H >> 1);
  }
  const blit = (m, to) => { fsq.material = m; R.setRenderTarget(to); R.render(FS, ocam); };

  V.setArena = function (i) {
    if (arena && arena.i === i) return; if (arena) { scene.remove(arena.group); arena.dispose(); } arena = V.arena = EP.buildArena(i, R); scene.add(arena.group); const D = arena.D; scene.environment = arena.env; scene.fog = new T.FogExp2(D.fog[0], D.fog[1]); scene.background = new T.Color(D.fog[0]); key.color.set(D.key); key.intensity = D.keyI; rimA.color.set(D.rimA); rimB.color.set(D.rimB); rimA.intensity = 3.4; rimB.intensity = 3; hemi.color.set(D.hemi[0]); hemi.groundColor.set(D.hemi[1]); hemi.intensity = D.hemi[2]; const U = post.out.uniforms; U.tint.value.set(...D.grade.tint); U.lift.value.set(...D.grade.lift); U.sat.value = D.grade.sat;
  };
  V.setActors = function (L) { const same = actors.length === L.length && L.every((q, i) => actors[i].id === q.id && actors[i].alt === !!q.alt); if (same) { for (const a of actors) { a.r.show = null; a.r.intro = 0; a.visible(true); for (const q of a.rib) q.fresh = true; a.off = null; a.pose = null; } return actors; } for (const a of actors) a.dispose(); actors = V.actors = L.map((q, i) => { const a = new Actor(q.id, i, q.alt, scene); a.alt = !!q.alt; return a; }); return actors; };
  V.actors = actors;

  // --- kamera ---
  const K = (V.shot = { x: 0, y: 1.2, z: 8, tx: 0, ty: 1.1, tz: 0, fov: 28, roll: 0, shake: 0, punch: 0, cut: null, ab: 0, rb: 0, fl: 0, dim: 0, sp: 0, wh: 0 }), G = {};
  V.cut = (fn, life) => { K.cut = { fn, t: 0, life }; };
  V.kick = (shake, punch, ab) => { if (calm) { shake *= 0.15; punch = 0; ab = 0; } K.shake = Math.max(K.shake, shake); K.punch = Math.max(K.punch, punch || 0); K.ab = Math.max(K.ab, ab || 0); };
  function follow(s) { // yandan görünüş: iki dövüşçüyü kadrajda tutar
    const a = s.f[0], b = s.f[1], x0 = wx(a.x), x1 = wx(b.x), ya = a.y > 400 ? 0 : a.y * PX, yb = b.y > 400 ? 0 : b.y * PX, up = Math.max(ya, yb), d = Math.abs(x0 - x1), asp = cam.aspect, vw = Math.max(d + 2.4, 4.8), vh = Math.max(vw / asp, 2.75 + up * 0.75), z = vh / 2 / Math.tan((28 * Math.PI) / 360), half = (vh * asp) / 2, lim = Math.max(0, 9.6 - half), m = clamp((x0 + x1) / 2, -lim, lim);
    G.x = m * 0.94; G.tx = m; G.y = vh * 0.5 + 0.12 + up * 0.12; G.ty = vh * 0.5 - 0.42 + up * 0.08; G.z = z; G.fov = 28; G.tz = 0; if (asp < 1.15) { G.fov = 44; G.z = Math.max(d + 1.5, 3.7) / asp / 2 / Math.tan((22 * Math.PI) / 180); G.y = 1.6; G.ty = 0.5 + up * 0.3; } G.roll = 0; return G;
  }
  V.follow = follow;
  V.tick = function (s, frozen) { // her oyun karesinde bir kez
    tickN++; const t = tickN; if (s) for (const a of actors) a.tick(s.f[a.i], t, frozen); if (!frozen || !s) V.fx.tick(s); let q; if (K.cut) { q = K.cut.fn(K.cut.t++, G) || G; if (K.cut.t > K.cut.life) { K.cut = null; K.ret = 14; } } else if (s) q = follow(s); else return;
    const k = K.cut ? q.k ?? 1 : K.ret > 0 ? (K.ret--, 0.26) : 0.12; for (const n of ['x', 'y', 'z', 'tx', 'ty', 'tz', 'fov', 'roll']) K[n] += (q[n] - K[n]) * k; decay();
  };
  function decay() { K.shake *= 0.86; K.punch *= 0.84; K.ab *= 0.86; K.rb *= 0.85; K.fl *= 0.8; K.dim += ((V.superBy != null ? 1 : 0) - K.dim) * 0.22; K.sp *= 0.93; }
  V.idleTick = function (q, k) { tickN++; V.fx.tick(null); for (const n of ['x', 'y', 'z', 'tx', 'ty', 'tz', 'fov', 'roll']) K[n] += (q[n] - K[n]) * (k ?? 0.08); decay(); };
  V.menu = function (fs, q, k) { for (const a of actors) a.tick(fs[a.i], tickN, false); V.idleTick(q, k); for (const f of fs) if (!f.hideE) V.fx.shells(f, tickN); };
  V.snap = (q) => { for (const n in q) if (n in K) K[n] = q[n]; K.cut = null; K.ret = 0; };

  function mirror() { // zemin yansıması
    const p = cam.position; vcam.position.set(p.x, -p.y, p.z); const d = v3(0, 0, -1).applyQuaternion(cam.quaternion); const u = v3(0, 1, 0).applyQuaternion(cam.quaternion); vcam.up.set(u.x, -u.y, u.z); vcam.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z); vcam.far = 200; vcam.near = 0.1; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(cam.projectionMatrix);
    const m = arena.ground.material.U.uRM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); m.multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
    const pl = new T.Plane(v3(0, 1, 0), 0.0).applyMatrix4(vcam.matrixWorldInverse), cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = vcam.projectionMatrix, q = new T.Vector4((Math.sign(cp.x) + P.elements[8]) / P.elements[0], (Math.sign(cp.y) + P.elements[9]) / P.elements[5], -1, (1 + P.elements[10]) / P.elements[14]); cp.multiplyScalar(2 / cp.dot(q)); P.elements[2] = cp.x; P.elements[6] = cp.y; P.elements[10] = cp.z + 1 - 0.003; P.elements[14] = cp.w;
    arena.ground.visible = false; const sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(refl); R.clear(); R.render(scene, vcam); R.shadowMap.autoUpdate = sm; arena.ground.visible = true; arena.ground.material.U.uRefl.value = refl.texture;
  }
  V.draw = function (time) {
    resize(); const tt = tickN; const sh = K.shake * 0.01, z = K.z * (1 - K.punch * 0.12); cam.fov = K.fov; cam.position.set(K.x + (S(tt * 2.1) + S(tt * 3.7) * 0.6) * sh, Math.max(0.12, K.y + (S(tt * 2.9 + 1) + S(tt * 4.3) * 0.5) * sh * 0.8), K.tz + (z - K.tz)); cam.up.set(S(K.roll + S(tt * 1.7) * sh * 0.12), 1, 0); cam.lookAt(K.tx + S(tt * 2.3) * sh * 0.6, K.ty + S(tt * 3.1) * sh * 0.5, K.tz); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const cx = K.tx; key.position.set(cx - 2.6, 7, 6.2); key.target.position.set(cx, 0.8, 0); rimA.position.set(cx - 7, 3.6, -5); rimA.target.position.set(cx, 1, 0); rimB.position.set(cx + 7, 3.2, -5); rimB.target.position.set(cx, 1, 0); for (const l of [key, rimA, rimB]) l.target.updateMatrixWorld();
    if (!flat) arena.tick(time, 0); V.fx.draw(time, cam); if (!flat) mirror(); R.setRenderTarget(rt); R.clear(); R.render(scene, cam);
    const fz = cam.position.distanceTo(v3(clamp(cam.position.x, K.tx - 1, K.tx + 1), K.ty, K.cut ? K.tz : 0)); let m = post.pre; m.uniforms.t.value = rt.texture; m.uniforms.px.value.set(1 / W, 1 / H); blit(m, post.b[0]); m = post.dn; for (let i = 1; i < 6; i++) { m.uniforms.t.value = post.b[i - 1].texture; m.uniforms.px.value.set(1 / post.b[i - 1].width, 1 / post.b[i - 1].height); blit(m, post.b[i]); } m = post.up; let last = post.b[5]; for (let i = 4; i >= 0; i--) { m.uniforms.t.value = last.texture; m.uniforms.b.value = post.b[i].texture; m.uniforms.px.value.set(1 / last.width, 1 / last.height); blit(m, post.c[i]); last = post.c[i]; }
    m = post.dof; m.uniforms.t.value = rt.texture; m.uniforms.d.value = rt.depthTexture; m.uniforms.fz.value = fz; m.uniforms.px.value.set(1 / W, 1 / H).multiplyScalar(H / 540); m.uniforms.rad.value = K.cut ? 6.5 : 3.6; blit(m, post.d);
    m = post.out; const U = m.uniforms; U.t.value = rt.texture; U.d.value = rt.depthTexture; U.b.value = post.c[0].texture; U.q.value = post.d.texture; U.res.value.set(W, H); U.fz.value = fz; U.uT.value = time; U.ab.value = K.ab * 0.012; U.rb.value = calm ? 0 : K.rb; U.fl.value = calm ? K.fl * 0.2 : K.fl; U.dim.value = K.dim; U.sp.value = calm ? 0 : K.sp; U.wh.value = K.wh; const c = v3(K.fx ?? K.tx, K.fy ?? K.ty, 0).project(cam); U.cen.value.set(c.x * 0.5 + 0.5, c.y * 0.5 + 0.5); blit(m, null);
  };
  // Dövüşçünün göğüsten yukarı portresini verilen 2B tuvale çizer
  V.portrait = function (cv, id) {
    const keep = Object.assign({}, K), old = actors, bg = scene.background, fog = scene.fog; for (const a of old) a.visible(false); V.fx.clear(); arena.group.visible = false; const a = new Actor(id, 0, false, scene), f = { id, i: 0, x: 620, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', t: 20, bar: 0, stored: 0, charge: 0 };
    a.r.t = 20; f.ry = -0.55; for (let i = 0; i < 3; i++) a.tick(f, i, false); const h = a.head; scene.background = a.glow.clone().multiplyScalar(0.09); scene.fog = null; flat = true; force = [cv.width, cv.height]; W = 0;
    const big = id === 'Fe' || id === 'He' ? 1.1 : 1; Object.assign(K, { x: h.x + 0.5, y: h.y - 0.02, z: 2.75 * big, tx: h.x + 0.05, ty: h.y - 0.14, tz: 0, fov: 15, roll: 0.05, shake: 0, punch: 0, ab: 0, rb: 0, fl: 0, dim: 0, sp: 0, cut: null }); V.draw(2); cv.getContext('2d').drawImage(R.domElement, 0, 0, cv.width, cv.height);
    a.dispose(); flat = false; force = null; W = 0; scene.background = bg; scene.fog = fog; arena.group.visible = true; for (const q of old) q.visible(true); Object.assign(K, keep);
  };
  V.focus = (x, y, col) => { K.fx = x; K.fy = y; if (col) post.out.uniforms.spc.value.set(col); };
  V.flash = (k, col) => { K.fl = Math.max(K.fl, k); post.out.uniforms.flc.value.set(col || '#ffffff'); };
  V.ease = ease; V.lerp = lerp;
})(globalThis);
