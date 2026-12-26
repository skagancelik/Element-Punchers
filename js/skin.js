// Dövüşçü malzemesi: çizim gibi iki tonlu gölge, bağlama duruşundan giydirilen boyalı doku ve kontur.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  EP.glsl = `
  float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  uniform sampler2D uNz; // hazır gürültü dokusu: kırmızı bir dilim, yeşil bir üst dilim. Sekiz karma hesabı yerine tek okuma
  float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 r=texture2D(uNz,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.).rg; return mix(r.x,r.y,f.z); }
  float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08; }
  float crack(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 o=vec3(h31(i+g),h31(i+g+17.),h31(i+g+41.)); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }
  float hexE(vec2 p){ p*=vec2(1.,1.1547); vec2 r=vec2(1.,1.732); vec2 a=mod(p,r)-r*.5,b=mod(p-r*.5,r)-r*.5; vec2 q=dot(a,a)<dot(b,b)?a:b; q=abs(q); return .5-max(q.x,dot(q,vec2(.5,.866))); }
  float line(float x,float w){ return 1.-smoothstep(w,w+fwidth(x)*1.2+.0008,abs(x)); }
  float st(float e,float x){ float w=fwidth(x)*.8+.0006; return smoothstep(e-w,e+w,x); }
  `;
  const hex = (h) => new T.Color(h);
  EP.nz = { value: (() => { const n = 256, A = new Uint8Array(n * n), D = new Uint8Array(n * n * 4); let r = 7; for (let i = 0; i < n * n; i++) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; A[i] = r >>> 24; } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; D[i * 4] = A[i]; D[i * 4 + 1] = A[((y + 17) & 255) * n + ((x + 37) & 255)]; D[i * 4 + 3] = 255; } const t = new T.DataTexture(D, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })() }; // EP.glsl kullanan her malzeme uNz: EP.nz ister
  // Doku yaprağı (js/doku/*.js): bağlama duruşunda önden ve arkadan gövde, önden ve soldan baş.
  // Kutular piksel [sol, üst, sağ, alt]; body ve head metre cinsinden kapsanan alan
  EP.SHEET = { W: 3840, H: 2160, front: [0, 0, 1330, 2160], back: [1330, 0, 2660, 2160], hf: [2660, 0, 3740, 1080], hs: [2660, 1080, 3740, 2160], body: { x: 0.6158, y0: -0.05, y1: 1.95 }, head: { r: 0.23, y: 1.705, z: -0.01 }, face: { r: 0.145, y: 1.675, z: -0.005, a: 0.96 } }; // face: ayrı yaprak, başın sol yarısı a açısından (55 derece) tek parça; sağ yarı aynasıdır, böylece göz ve ağızda ek yeri olmaz
  const HEAD = `
  varying vec3 vP; varying float vPart; varying float vAO; varying vec3 vNb; varying vec3 vCo; varying float vGl; varying vec3 vHv;
  uniform float uT,uFlash,uFade,uPow,uDark,uHue,uHas,uIn; uniform vec3 uRimC,uFlashC,uPowC,cSkin,cHairA,cHairB,cCloth,cSec,cBoot,cGlow,cIn,cGlove; uniform sampler2D uTex,uFace; uniform float uHasF; uniform vec3 cYk,cBoya; uniform float uBoya; uniform float uSinir; // cYk: dik yakada başka yerin boyası yerine geçen renk
  float cMe=0.; vec3 cEm=vec3(0.);
  `;
  const S = EP.SHEET, f = (v) => v.toFixed(6), box = (b) => `vec4(${f(b[0] / S.W)},${f(1 - b[3] / S.H)},${f((b[2] - b[0]) / S.W)},${f((b[3] - b[1]) / S.H)})`;
  const FN = `
  float hue3(vec3 a,vec3 b){ float x=a.r+a.g+a.b+.02,y=b.r+b.g+b.b+.02; return length(a/x-b/y)+.12*abs(sqrt(x)-sqrt(y)); }
  float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  // saç: h.x perçemin boyu (kökten uca), h.y eni (-1..1), h.z perçemin numarası
  vec3 hair(vec3 c,vec3 h){ float n=n3(vec3(h.y*5.+h.z*61.,h.x*1.7,h.z*17.)),m=n3(vec3(h.y*13.+h.z*37.,h.x*2.6,3.)); vec3 lo=c*mix(vec3(.62,.56,.68),vec3(.8),dot(c,vec3(.33))); vec3 b=mix(lo,c,smoothstep(.22,.62,n*.7+m*.3+h.z*.12)); b*=mix(1.,.74,smoothstep(.62,1.,abs(h.y)))*mix(.78,1.,smoothstep(.0,.22,h.x));
    float g=smoothstep(.16,.0,abs(h.x-.36-.1*h.z-.12*(n-.5)))*smoothstep(.45,.7,m)*smoothstep(.9,.4,abs(h.y)); return mix(b+(b*.55+.035)*g,c*.84,smoothstep(.0,.006,fwidth(h.z))); }
  vec4 pick(vec4 b,vec2 q){ q=clamp(q,.004,.996); return texture2D(uTex,b.xy+q*b.zw); }
  vec4 faceAt(vec3 p){ vec2 q=vec2(abs(p.x)*${f(Math.cos(S.face.a))}-(p.z-(${f(S.face.z)}))*${f(Math.sin(S.face.a))},p.y-${f(S.face.y)})/${f(2 * S.face.r)}+.5; return texture2D(uFace,clamp(q,.004,.996)); }
  // aynalanınca kaşlar ortada birleşmesin: burun kökünün üstünde alın teni görünür
  vec4 face(vec3 p){ float y=p.y-1.6,m=(1.-smoothstep(.0085,.0125,abs(p.x)))*smoothstep(.077,.083,y)*(1.-smoothstep(.101,.108,y))*step(0.,p.z); vec4 a=faceAt(p); return m>0.?mix(a,faceAt(p+vec3(0.,.024,-.001)),m):a; }
  vec4 proj(vec3 p,vec3 n,float k){
    vec3 w=abs(n); float hd=step(1.515,p.y)*step(abs(p.x),.2)*(1.-step(8.5,k)); if(k==1.||k==5.) hd=1.;
    if(hd>.5){ w=pow(w,vec3(k==1.?3.:4.)); vec2 r=vec2(${f(S.head.r)}); float y=(p.y-${f(S.head.y)})/(2.*r.y)+.5; float fr=w.z,sd=w.x+w.y*.25; if(k==1.) fr*=2.2; float t=fr/(fr+sd+1e-4);
      vec4 a=n.z>0.?pick(${box(S.hf)},vec2(p.x/(2.*r.x)+.5,y)):pick(${box(S.back)},vec2(.5-p.x/${f(2 * S.body.x)},(p.y-(${f(S.body.y0)}))/${f(S.body.y1 - S.body.y0)})); vec4 b=pick(${box(S.hs)},vec2(.5-(p.z-(${f(S.head.z)}))/(2.*r.x),y)); return mix(b,a,smoothstep(.3,.7,t)); }
    p.xy-=n.xy*.007; float v=(p.y-(${f(S.body.y0)}))/${f(S.body.y1 - S.body.y0)},u=p.x/${f(2 * S.body.x)},t=smoothstep(-.3,.3,n.z);
    return mix(pick(${box(S.back)},vec2(.5-u,v)),pick(${box(S.front)},vec2(u+.5,v)),t); }
  `;
  const COL = `
    float pk=floor(vPart+.5); vec3 base=cSkin; vec3 nb=normalize(vNb);
    if(pk==3.) base=cBoot; else if(pk==4.){ base=cSec; } else if(pk==5.) base=mix(cHairA,cHairB,smoothstep(1.76,1.6,vP.y+vP.z*.45)); else if(pk==7.) base=cSec; else if(pk==9.) base=cCloth;
    #ifdef LOOSE
      base=vCo; cEm=vCo*max(0.,vGl); if(vGl<-.5){ float q=n3(vec3(-vGl*11.,vCo.g*40.,2.)),e=n3(vec3(-vGl*27.,5.,vCo.r*30.)); base*=mix(.62,1.1,smoothstep(.25,.65,q*.65+e*.35)); } if(uIn*(gl_FrontFacing?1.:-1.)<-.5) base=cIn;
    #else
      if(uHas>.5&&pk!=8.){ vec4 q=pk==1.&&uHasF>.5?face(vP):proj(vP,nb,pk); if(pk==5.) base=hair(base,vHv); else if(pk==2.&&cGlove.r>=0.) base=cGlove; else base=pk==7.&&cYk.r>=0.?mix(q.rgb,cYk,smoothstep(.12,.2,hue3(q.rgb,cYk))*smoothstep(1.3,1.34,vP.y)):q.rgb;
        if(pk==7.&&cBoya.r>=0.) base=cBoya*clamp(dot(q.rgb,vec3(.2126,.7152,.0722))/uBoya,.22,1.5); // üst giysi yeni renge boyanır, kıvrım gölgeleri kalır
        // Boyada kumaşla ten kol ağzında birbirine taşar: kumaş parçasında ten rengi, ten parçasında kumaş rengi kalmaz
        if(pk==9.) base=mix(base,max(base,cCloth*.88),1.-smoothstep(.05,.13,length(vP.xy-vec2(0.,.86)))); // kasıktaki boyalı gölge leke gibi durmasın
        vec2 kl=vec2(abs(vP.x)-.182,1.425-vP.y); if(uSinir>.5&&pk!=5.&&dot(kl,vec2(.581,.814))>.17&&abs(dot(kl,vec2(.814,-.581)))<.12){ float tn=length(base/(base.r+base.g+base.b+.01)-cSkin/(cSkin.r+cSkin.g+cSkin.b+.01)),is=clamp(dot(base,vec3(.4,.5,.1))/.55,0.,1.); if(pk==7.||pk==9.) base=mix(base,(pk==7.?cSec:cCloth)*mix(.72,1.,is),1.-smoothstep(.09,.13,tn)); else if(pk==0.) base=mix(base,cSkin,smoothstep(.12,.17,tn)); } }
      { float k=1.-smoothstep(.05,.13,length(base/(base.r+base.g+base.b+.01)-cSkin/(cSkin.r+cSkin.g+cSkin.b+.01))); if(pk<=1.) base*=mix(vec3(1.),vec3(.95,.86,.8),k); } // ten: sahne ışığında solmasın
      if(pk==6.){ vec3 fn=normalize(cross(dFdx(vP),dFdy(vP))); float k=fract(dot(floor(fn*3.+.5),vec3(.37,.61,.23))); base=mix(vec3(.34,.55,.72),vec3(.95),k); cEm=vec3(.8,.93,1.)*.55*smoothstep(.72,.95,k); }
      if(pk==8.){ base=cGlow; cEm=cGlow*(1.6+uPow); }
    #endif
    if(uHue!=0.&&!(pk<=2.)){ vec3 ax=vec3(.57735); float cs=cos(uHue),sn=sin(uHue); cEm=max(vec3(0.),cEm*cs+cross(ax,cEm)*sn+ax*dot(ax,cEm)*(1.-cs)); base=max(vec3(0.),base*cs+cross(ax,base)*sn+ax*dot(ax,base)*(1.-cs)); }
    base=mix(base,vec3(dot(base,vec3(.35,.5,.15)))*1.5+.12,uFade*.8); cEm*=1.-uFade*.7; diffuseColor.rgb=max(base,.002)*(1.-uDark);`;
  // İki tonlu ışık: gelen ışığın miktarı basamaklanır, renk ortamdan hafifçe alınır
  const TOON = `
    { vec3 li=reflectedLight.directDiffuse/diffuseColor.rgb; float l=max(li.r,max(li.g,li.b)); float ao=smoothstep(.2,.75,vAO); float lit=smoothstep(.30,.42,l*mix(.55,1.,ao)); float hi=smoothstep(1.25,1.45,l);
      #ifndef LOOSE
      lit=max(lit,.8*(1.-smoothstep(.12,.2,length((vP-vec3(0.,.9,.06))*vec3(1.,.8,1.))))); // kasıkta keskin gölge lekesi oluşmasın
      #endif
      vec3 tint=mix(vec3(1.),li/max(l,1e-3),.16); float fc=step(.5,vPart)*step(vPart,1.5); vec3 sh=mix(vec3(.50,.45,.62),reflectedLight.indirectDiffuse/diffuseColor.rgb/max(1e-3,max(max(reflectedLight.indirectDiffuse.r/diffuseColor.r,reflectedLight.indirectDiffuse.g/diffuseColor.g),reflectedLight.indirectDiffuse.b/diffuseColor.b))*.62,.4)*mix(.72,1.,ao);
      sh*=pow(max(diffuseColor.rgb,.004)/max(.004,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))),vec3(.45)); if(vPart>4.5&&vPart<5.5) sh=mix(sh,vec3(.8),.3); sh=mix(sh,vec3(.86,.72,.72),fc*.8); lit=mix(lit,max(lit,.45),fc); vec3 V=normalize(vViewPosition); float nv=saturate(dot(normal,V)); float up=.4+.6*saturate(inverseTransformDirection(normal,viewMatrix).y*.5+.6);
      outgoingLight=diffuseColor.rgb*mix(sh,tint*(1.+.08*hi),lit); outgoingLight+=reflectedLight.directSpecular*cMe*.5;
      outgoingLight+=mix(diffuseColor.rgb,uRimC,.45)*smoothstep(.62,.8,1.-nv)*up*.55*(.3+.7*vAO)*uRim*RIMK; outgoingLight+=cEm+uPowC*uPow*(pow(1.-nv,1.6)*1.4+.04); outgoingLight=mix(outgoingLight,uFlashC*1.25,uFlash); }
    #include <opaque_fragment>`;
  const uni = (D) => ({ uT: { value: 0 }, uFlash: { value: 0 }, uRim: { value: 1 }, uFade: { value: 0 }, uPow: { value: 0 }, uDark: { value: 0 }, uHue: { value: 0 }, uHas: { value: 0 }, uIn: { value: 0 }, cIn: { value: hex('#000000') }, uTex: { value: null }, uFace: { value: null }, uHasF: { value: 0 }, uSinir: { value: D.sinir === 0 ? 0 : 1 }, cBoya: { value: D.boya ? hex(D.boya[0]) : new T.Color(-1, -1, -1) }, uBoya: { value: D.boya ? D.boya[1] : 1 }, cYk: { value: D.yaka ? hex(D.yaka) : new T.Color(-1, -1, -1) }, uRimC: { value: hex(D.rim) }, uFlashC: { value: hex('#ffffff') }, uPowC: { value: hex(D.glow) }, cSkin: { value: hex(D.skin) }, cHairA: { value: hex(D.hair[0]) }, cHairB: { value: hex(D.hair[1]) }, cCloth: { value: hex(D.cloth) }, cSec: { value: hex(D.sec) }, cBoot: { value: hex(D.boot) }, cGlow: { value: hex(D.glow) }, cGlove: { value: D.glove ? hex(D.glove) : new T.Color(-1, -1, -1) } });
  // loose: canlanan kumaş ve saç. Rengi noktalarından gelir, iki yüzü de çizilir
  EP.skinMat = function (D, loose, share) {
    const U = share ? Object.assign({}, share, { uIn: { value: 0 }, cIn: { value: hex('#000000') } }) : uni(D), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, envMapIntensity: 0.6, side: loose ? T.DoubleSide : T.FrontSide }); m.U = U; m.defines.RIMK = loose ? '.12' : '1.'; if (loose) m.defines.LOOSE = 1;
    if (!share && EP.doku && EP.doku[D.id]) { U.uTex.value = EP.sheetTex(D.id); U.uHas.value = 1; if (EP.doku[D.id + '_yuz']) { U.uFace.value = EP.sheetTex(D.id + '_yuz'); U.uHasF.value = 1; } }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; attribute float ao;\n#ifdef LOOSE\nattribute vec4 tone;\n#else\nattribute vec3 hv;\n#endif\nvarying vec3 vP; varying float vPart; varying float vAO; varying vec3 vNb; varying vec3 vCo; varying float vGl; varying vec3 vHv;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifndef LOOSE\nif(part>.5&&part<1.5&&position.y>1.54) objectNormal=normalize(mix(objectNormal,normalize(position-vec3(0.,1.69,-.05)),.88)); else if(part>4.5&&part<5.5) objectNormal=normalize(mix(objectNormal,normalize(position-vec3(0.,1.7,-.03)),.55));\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vNb=normal; vCo=vec3(1.); vGl=0.;\n#ifdef LOOSE\nvPart=9.; vAO=1.; vHv=vec3(0.); vCo=tone.rgb; vGl=tone.a;\n#else\nvPart=part; vAO=ao; vHv=hv;\n#endif');
      s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef ETEK\n{ vec4 on=projectionMatrix*(mvPosition+vec4(0.,0.,.065,0.)); gl_Position.z=on.z/on.w*gl_Position.w; } // kumaş derinlikte birkaç santim öndedir, diz ve baldır içinden görünmez\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRim;\n' + HEAD + FN).replace('#include <color_fragment>', COL).replace('#include <opaque_fragment>', TOON);
    };
    m.customProgramCacheKey = () => 'cizim' + (loose ? 1 : 0); return m;
  };
  const texs = {}; EP.sheetTex = (id) => { if (texs[id]) return texs[id]; const im = new Image(), t = (texs[id] = new T.Texture(im)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = EP.hafif ? 2 : 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.ready = new Promise((ok) => { im.onload = () => { if (EP.hafif && im.width > 2048) { const c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.image = c; } t.needsUpdate = true; ok(); }; im.onerror = ok; }); im.src = EP.doku[id]; return t; };
  // Sahnede olmayan dövüşçülerin dokusu ekran kartından atılır, gerekince kendiliğinden yeniden yüklenir
  EP.freeSheets = (keep) => { for (const k in texs) if (!keep.includes(k.split('_')[0])) texs[k].dispose(); };
  // Kontur: ağın ters yüzü, ekranda sabit kalınlığa yakın büyütülür. Tende ve saçta kendi renginin koyusudur, saçta incelir
  EP.lineMat = (D) => { const dark = (h, k) => hex(h).multiplyScalar(k), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: 0.0019 }, c: { value: hex('#0d0a12') }, cs: { value: dark(D.skin, 0.13) }, ch: { value: dark(D.hair[0], 0.16) } }, vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nuniform float w; uniform vec3 c,cs,ch; attribute float ao; attribute float part; varying vec3 vC; void main(){ vec3 transformed=position; vec3 objectNormal=normal;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\nfloat hd=step(4.5,part)*step(part,5.5),sk=step(part,2.5); vC=mix(mix(c,cs,sk),ch,hd); vec4 q=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize(normalMatrix*objectNormal); q.xyz+=n*w*mix(1.,.6,hd)*mix(1.,.75,step(.5,part)*step(part,1.5))*clamp(-q.z*.3,.35,2.2)*smoothstep(.1,.5,ao); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }' }); return m; };
})(globalThis);
