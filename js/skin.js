// Dövüşçü malzemesi: gerçekçi ten, kumaş, saç ve metal ışığı, bağlama duruşundan giydirilen boyalı doku.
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
  EP.SHEET = { W: 3840, H: 2160, front: [0, 0, 1330, 2160], back: [1330, 0, 2660, 2160], hf: [2660, 0, 3740, 1080], hs: [2660, 1080, 3740, 2160], body: { x: 0.6158, y0: -0.05, y1: 1.95 }, head: { r: 0.23, y: 1.705, z: -0.01 }, face: { r: 0.145, y: 1.675, z: -0.005, a: 0.96 },
    yan: { W: 2048, H: 2048, y0: -0.05, y1: 1.55, z: 0, kol: [0.182, 1.425, -0.02, 0.62], u0: -0.14, u1: 0.72, r: 0.172 } }; // face: ayrı yaprak, başın sol yarısı a açısından (55 derece) tek parça; sağ yarı aynasıdır, böylece göz ve ağızda ek yeri olmaz. yan: üçüncü yaprak, kolsuz gövdenin yandan görünüşü (sol sütun), kolun dıştan ve içten görünüşü (sağ sütunlar); iki yan birbirinin aynasıdır
  const HEAD = `
  varying vec3 vP; varying float vPart; varying float vAO; varying vec3 vNb; varying vec3 vCo; varying float vGl; varying vec3 vHv;
  uniform float uT,uFlash,uFade,uPow,uDark,uHue,uHas,uIn; uniform vec3 uRimC,uFlashC,uPowC,cSkin,cHairA,cHairB,cCloth,cSec,cBoot,cGlow,cIn,cGlove; uniform sampler2D uTex,uFace,uYan; uniform float uHasF,uHasY; uniform vec3 cYk,cBoya; uniform float uBoya; uniform float uSinir; // cYk: dik yakada başka yerin boyası yerine geçen renk
  float cMe=0.; vec3 cEm=vec3(0.);
  `;
  const S = EP.SHEET, f = (v) => v.toFixed(6), box = (b) => `vec4(${f(b[0] / S.W)},${f(1 - b[3] / S.H)},${f((b[2] - b[0]) / S.W)},${f((b[3] - b[1]) / S.H)})`;
  const FN = `
  float hue3(vec3 a,vec3 b){ float x=a.r+a.g+a.b+.02,y=b.r+b.g+b.b+.02; return length(a/x-b/y)+.12*abs(sqrt(x)-sqrt(y)); }
  float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  // saç: h.x perçemin boyu (kökten uca), h.y eni (-1..1), h.z perçemin numarası
  float tel(vec3 h,out float ince){ float w=fwidth(h.y)+fwidth(h.x)*.1,a=n3(vec3(h.y*6.+h.z*61.,h.x*1.3,h.z*17.)),b=n3(vec3(h.y*19.+h.z*37.,h.x*1.8,3.)),c=n3(vec3(h.y*52.+h.z*23.,h.x*2.4,9.)); ince=mix(.5,c,1.-smoothstep(.008,.03,w)); return a*.42+mix(.5,b,1.-smoothstep(.03,.09,w))*.34+ince*.24; }
  vec3 hair(vec3 c,vec3 h){ float e,t=tel(h,e); vec3 b=c*mix(vec3(.36,.33,.37),vec3(1.16,1.14,1.1),smoothstep(.3,.68,t+h.z*.06-.03)); b*=mix(1.,.6,smoothstep(.55,1.,abs(h.y)))*mix(.62,1.,smoothstep(.0,.3,h.x))*mix(1.,1.14,smoothstep(.55,1.,h.x)); return mix(b,c*.8,smoothstep(.0,.006,fwidth(h.z))); }
  vec4 pick(vec4 b,vec2 q){ q=clamp(q,.004,.996); return texture2D(uTex,b.xy+q*b.zw); }
  vec4 faceAt(vec3 p){ vec2 q=vec2(abs(p.x)*${f(Math.cos(S.face.a))}-(p.z-(${f(S.face.z)}))*${f(Math.sin(S.face.a))},p.y-${f(S.face.y)})/${f(2 * S.face.r)}+.5; return texture2D(uFace,clamp(q,.004,.996)); }
  // aynalanınca kaşlar ortada birleşmesin: burun kökünün üstünde alın teni görünür
  vec4 face(vec3 p){ float y=p.y-1.6,m=(1.-smoothstep(.0085,.0125,abs(p.x)))*smoothstep(.077,.083,y)*(1.-smoothstep(.101,.108,y))*step(0.,p.z); vec4 a=faceAt(p); return m>0.?mix(a,faceAt(p+vec3(0.,.024,-.001)),m):a; }
  vec4 proj(vec3 p,vec3 n,float k){
    vec3 w=abs(n); float hd=step(1.515,p.y)*step(abs(p.x),.2)*(1.-step(8.5,k)); if(k==1.||k==5.) hd=1.;
    if(hd>.5){ w=pow(w,vec3(k==1.?3.:4.)); vec2 r=vec2(${f(S.head.r)}); float y=(p.y-${f(S.head.y)})/(2.*r.y)+.5; float fr=w.z,sd=w.x+w.y*.25; if(k==1.) fr*=2.2; float t=fr/(fr+sd+1e-4);
      vec4 a=n.z>0.?pick(${box(S.hf)},vec2(p.x/(2.*r.x)+.5,y)):pick(${box(S.back)},vec2(.5-p.x/${f(2 * S.body.x)},(p.y-(${f(S.body.y0)}))/${f(S.body.y1 - S.body.y0)})); vec4 b=pick(${box(S.hs)},vec2(.5-(p.z-(${f(S.head.z)}))/(2.*r.x),y)); return mix(b,a,smoothstep(.3,.7,t)); }
    p.xy-=n.xy*.007; float v=(p.y-(${f(S.body.y0)}))/${f(S.body.y1 - S.body.y0)},u=p.x/${f(2 * S.body.x)},t=smoothstep(-.3,.3,n.z);
    vec4 c=mix(pick(${box(S.back)},vec2(.5-u,v)),pick(${box(S.front)},vec2(u+.5,v)),t); if(uHasY<.5) return c;
    // yandan görünüş: kolda dış ve iç yüz, gövde ve bacakta yan yüz
    float X=abs(p.x),sx=p.x<0.?-1.:1.; vec2 q=vec2(X,p.y)-vec2(${f(S.yan.kol[0])},${f(S.yan.kol[1])}),a=vec2(${f(Math.sin(S.yan.kol[3]))},${f(-Math.cos(S.yan.kol[3]))}); float e=dot(q,a),o=n.x*sx*-a.y+n.y*a.x,kol=smoothstep(-.03,.03,min(X-.17,p.y-1.4+X))*smoothstep(.02,.1,e);
    vec2 ku=clamp(vec2((p.z+.02)/${f(2 * S.yan.r)}+.5,1.-(e-(${f(S.yan.u0)}))/${f(S.yan.u1 - S.yan.u0)}),.006,.994); vec4 kd=texture2D(uYan,vec2(.5+(o>0.?ku.x:1.+ku.x)*.2,ku.y)),g=texture2D(uYan,vec2(clamp(.5-p.z/.8,.006,.994)*.5,clamp((p.y-(${f(S.yan.y0)}))/${f(S.yan.y1 - S.yan.y0)},.004,.996)));
    float wk=abs(o)/(abs(o)+abs(n.z)+1e-4),wg=abs(n.x)/(abs(n.x)+abs(n.z)+1e-4); if(n.x*sx<0.&&p.y>.9) wg=0.; return mix(mix(c,g,smoothstep(.42,.62,wg)),mix(c,kd,smoothstep(.42,.62,wk)),kol); }
  `;
  const COL = `
    float pk=floor(vPart+.5); vec3 base=cSkin; vec3 nb=normalize(vNb);
    if(pk==3.) base=cBoot; else if(pk==4.){ base=cSec; } else if(pk==5.) base=mix(cHairA,cHairB,smoothstep(1.76,1.6,vP.y+vP.z*.45)); else if(pk==7.) base=cSec; else if(pk==9.) base=cCloth;
    #ifdef LOOSE
      base=vCo; cEm=vCo*max(0.,vGl); if(vGl<-.5){ float q=n3(vec3(-vGl*11.,vCo.g*40.,2.)),e=n3(vec3(-vGl*27.,5.,vCo.r*30.)); base*=mix(.62,1.1,smoothstep(.25,.65,q*.65+e*.35)); } if(uIn*(gl_FrontFacing?1.:-1.)<-.5) base=cIn; if(vGl>-.5){ float kt=n3(vec3(vHv.x*13.,vHv.y*1.6,4.)),ki=n3(vec3(vHv.x*34.+kt*3.,vHv.y*3.4,8.)); base*=mix(.68,1.1,smoothstep(.2,.75,kt*.62+ki*.38)); if(vHv.z>0.) base*=1.-.3*(1.-smoothstep(.0012,.0026,abs(vHv.z-.022))); }
    #else
      if(uHas>.5&&pk!=8.){ vec4 q=pk==1.&&uHasF>.5?face(vP):proj(vP,nb,pk); if(pk==5.) base=hair(base,vHv); else if(pk==2.&&cGlove.r>=0.&&uHasY<.5) base=cGlove; else base=pk==7.&&cYk.r>=0.?mix(q.rgb,cYk,smoothstep(.12,.2,hue3(q.rgb,cYk))*smoothstep(1.3,1.34,vP.y)):q.rgb;
        if(pk==7.&&cBoya.r>=0.) base=cBoya*clamp(dot(q.rgb,vec3(.2126,.7152,.0722))/uBoya,.22,1.5); // üst giysi yeni renge boyanır, kıvrım gölgeleri kalır
        // Boyada kumaşla ten kol ağzında birbirine taşar: kumaş parçasında ten rengi, ten parçasında kumaş rengi kalmaz
        if(pk==9.) base=mix(base,max(base,cCloth*.5),1.-smoothstep(.05,.13,length(vP.xy-vec2(0.,.86)))); // kasıktaki boyalı gölge leke gibi durmasın
        vec2 kl=vec2(abs(vP.x)-.182,1.425-vP.y); if(uSinir>.5&&pk!=5.&&dot(kl,vec2(.581,.814))>.17&&abs(dot(kl,vec2(.814,-.581)))<.12){ float tn=length(base/(base.r+base.g+base.b+.01)-cSkin/(cSkin.r+cSkin.g+cSkin.b+.01)),is=clamp(dot(base,vec3(.4,.5,.1))/.55,0.,1.); if(pk==7.||pk==9.) base=mix(base,(pk==7.?cSec:cCloth)*mix(.72,1.,is),1.-smoothstep(.09,.13,tn)); else if(pk==0.) base=mix(base,cSkin,smoothstep(.12,.17,tn)); }
        if(uSinir>.5&&pk==7.&&vP.y>1.42&&abs(vP.x)<.2){ float tn=length(base/(base.r+base.g+base.b+.01)-cSkin/(cSkin.r+cSkin.g+cSkin.b+.01)); base=mix(base,cSec*mix(.5,1.,clamp(dot(base,vec3(.4,.5,.1))/.5,0.,1.)),1.-smoothstep(.1,.17,tn)); } }
      { float k=1.-smoothstep(.05,.13,length(base/(base.r+base.g+base.b+.01)-cSkin/(cSkin.r+cSkin.g+cSkin.b+.01))); if(pk<=1.) base*=mix(vec3(1.),vec3(.95,.86,.8),k); } // ten: sahne ışığında solmasın
      if(pk==6.){ vec3 fn=normalize(cross(dFdx(vP),dFdy(vP))); float k=fract(dot(floor(fn*3.+.5),vec3(.37,.61,.23))); base=mix(vec3(.34,.55,.72),vec3(.95),k); cEm=vec3(.8,.93,1.)*.55*smoothstep(.72,.95,k); }
      if(pk==8.){ base=cGlow; cEm=cGlow*(1.6+uPow); }
    #endif
    if(uHue!=0.&&!(pk<=2.)){ vec3 ax=vec3(.57735); float cs=cos(uHue),sn=sin(uHue); cEm=max(vec3(0.),cEm*cs+cross(ax,cEm)*sn+ax*dot(ax,cEm)*(1.-cs)); base=max(vec3(0.),base*cs+cross(ax,base)*sn+ax*dot(ax,base)*(1.-cs)); }
    base=mix(base,vec3(dot(base,vec3(.35,.5,.15)))*1.5+.12,uFade*.8); cEm*=1.-uFade*.7; diffuseColor.rgb=max(base,.002)*(1.-uDark);`;
  // Gerçekçi ışık: ten ışığı altından kızararak geçirir, kumaş kenarında hafif tüylenir, saç telleri ve metal parlar
  const PURUZ = `#include <roughnessmap_fragment>
    float ten=0.; { float k=1.-smoothstep(.05,.13,length(base/(base.r+base.g+base.b+.01)-cSkin/(cSkin.r+cSkin.g+cSkin.b+.01)));
    #ifdef LOOSE
      roughnessFactor=vGl<-.5?.46:.84;
    #else
      ten=pk<=2.&&cGlove.r<0.?1.:pk==2.?0.:pk<.5?1.:0.; if(pk==0.) ten=k; if(pk==2.) ten*=k;
      roughnessFactor=pk==5.?.62:pk==3.?.5:pk==4.?mix(.7,.46,uMetal):pk==6.?.08:pk==2.&&ten<.5?mix(.7,.42,uMetal):mix(.86,.5,ten);
    #endif
    }`;
  const METAL = `#include <metalnessmap_fragment>
    #ifndef LOOSE
    if(pk==4.||(pk==2.&&ten<.5)) metalnessFactor=uMetal*.72;
    #endif`;
  const KABART = `#include <normal_fragment_maps>
    { float h=dot(base,vec3(.3,.55,.15)); float px=length(fwidth(vP)); vec3 P=-vViewPosition;
    #ifdef LOOSE
      float g=vGl<-.5?0.:.0045; if(g>0.) h+=(vn(vec3(vHv.xy*560.,1.))-.5)*.1*(1.-smoothstep(.0006,.002,px));
    #else
      float g=pk==4.?.0012:pk==5.?.0022:pk==1.?.0009:mix(.0035,.0016,ten);
      if(pk!=5.&&ten<.5&&pk!=4.) h+=(vn(vP*vec3(520.,520.,300.))-.5)*.1*(1.-smoothstep(.0006,.002,px)); // dokuma
    #endif
      if(g>0.){ vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,normal),b=cross(normal,sx); float det=dot(sx,a)*faceDirection; vec3 gr=sign(det)*(clamp(dFdx(h),-.25,.25)*a+clamp(dFdy(h),-.25,.25)*b)*g; normal=normalize(abs(det)*normal-gr); } }`;
  const ISIK = `
    { vec3 alb=diffuseColor.rgb,V=normalize(vViewPosition); float nv=saturate(dot(normal,V)),ao=mix(.38,1.,smoothstep(.2,.95,vAO));
      vec3 D=reflectedLight.directDiffuse*mix(ao,1.,.55),I=reflectedLight.indirectDiffuse*ao,Sp=reflectedLight.directSpecular*mix(ao,1.,.4)+reflectedLight.indirectSpecular*ao;
      #if NUM_DIR_LIGHTS>0
      { vec3 L=directionalLights[0].direction,H=normalize(L+V); float nl=dot(normal,L); vec3 lc=directionalLights[0].color*.3183;
        float s0=saturate((nl+.35)/1.35),lg=max(D.r,max(D.g,D.b)); // ten: gölge sınırında kızıl geçiş
        D+=alb*lc*ten*vec3(.34,.09,.055)*s0*(1.-saturate(nl*1.15))*ao; D*=mix(vec3(1.),vec3(1.03,.985,.96),ten);
        #ifndef LOOSE
        if(pk==5.){ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); vec3 T=dx*dFdx(vHv.x)+dy*dFdy(vHv.x); T=normalize(T+normal*1e-5); float th=dot(T,H),n=n3(vec3(vHv.y*24.+vHv.z*61.,vHv.x*2.,vHv.z*17.)); th+=(n-.5)*.34; float k=pow(max(0.,1.-th*th),60.)*smoothstep(-.1,.5,nl); Sp=Sp*.35+lc*(alb*1.1+.03)*k*(.15+1.2*n)*ao*vAO*.75; D*=.8+.35*n; }
        #endif
      }
      #endif
      float sh=pow(1.-nv,3.)*(1.-ten); vec3 o=D+I+Sp+alb*sh*(D.g+I.g)*.6; float up=.35+.65*saturate(inverseTransformDirection(normal,viewMatrix).y*.5+.6);
      o+=mix(alb,uRimC,.35)*pow(1.-nv,3.6)*up*.55*(.25+.75*vAO)*uRim*RIMK; outgoingLight=o*1.16+cEm+uPowC*uPow*(pow(1.-nv,1.6)*1.4+.04); outgoingLight=mix(outgoingLight,uFlashC*1.25,uFlash); }
    #include <opaque_fragment>`;
  const uni = (D) => ({ uT: { value: 0 }, uFlash: { value: 0 }, uRim: { value: 1 }, uNz: EP.nz, uMetal: { value: D.metal || 0 }, uFade: { value: 0 }, uPow: { value: 0 }, uDark: { value: 0 }, uHue: { value: 0 }, uHas: { value: 0 }, uIn: { value: 0 }, cIn: { value: hex('#000000') }, uTex: { value: null }, uFace: { value: null }, uHasF: { value: 0 }, uYan: { value: null }, uHasY: { value: 0 }, uSinir: { value: D.sinir === 0 ? 0 : 1 }, cBoya: { value: D.boya ? hex(D.boya[0]) : new T.Color(-1, -1, -1) }, uBoya: { value: D.boya ? D.boya[1] : 1 }, cYk: { value: D.yaka ? hex(D.yaka) : new T.Color(-1, -1, -1) }, uRimC: { value: hex(D.rim) }, uFlashC: { value: hex('#ffffff') }, uPowC: { value: hex(D.glow) }, cSkin: { value: hex(D.skin) }, cHairA: { value: hex(D.hair[0]) }, cHairB: { value: hex(D.hair[1]) }, cCloth: { value: hex(D.cloth) }, cSec: { value: hex(D.sec) }, cBoot: { value: hex(D.boot) }, cGlow: { value: hex(D.glow) }, cGlove: { value: D.glove ? hex(D.glove) : new T.Color(-1, -1, -1) } });
  // loose: canlanan kumaş ve saç. Rengi noktalarından gelir, iki yüzü de çizilir
  EP.skinMat = function (D, loose, share) {
    const U = share ? Object.assign({}, share, { uIn: { value: 0 }, cIn: { value: hex('#000000') } }) : uni(D), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, envMapIntensity: 0.6, side: loose ? T.DoubleSide : T.FrontSide }); m.U = U; m.defines.RIMK = loose ? '.12' : '1.'; if (loose) m.defines.LOOSE = 1;
    if (!share && EP.doku && EP.doku[D.id]) { U.uTex.value = EP.sheetTex(D.id); U.uHas.value = 1; if (EP.doku[D.id + '_yuz']) { U.uFace.value = EP.sheetTex(D.id + '_yuz'); U.uHasF.value = 1; } if (EP.doku[D.id + '_yan']) { const y = U.uYan.value = EP.sheetTex(D.id + '_yan'), k = () => { U.uHasY.value = y.acik ? 1 : 0; }; k(); y.ready.then(k); } }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; attribute float ao;\n#ifdef LOOSE\nattribute vec4 tone; attribute vec3 kk;\n#else\nattribute vec3 hv;\n#endif\nvarying vec3 vP; varying float vPart; varying float vAO; varying vec3 vNb; varying vec3 vCo; varying float vGl; varying vec3 vHv;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n#ifndef LOOSE\nif(part>.5&&part<1.5&&position.y>1.54) objectNormal=normalize(mix(objectNormal,normalize(position-vec3(0.,1.69,-.05)),.12)); else if(part>4.5&&part<5.5) objectNormal=normalize(mix(objectNormal,normalize(position-vec3(0.,1.7,-.03)),.2));\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vNb=normal; vCo=vec3(1.); vGl=0.;\n#ifdef LOOSE\nvPart=9.; vAO=1.; vHv=kk; vCo=tone.rgb; vGl=tone.a;\n#else\nvPart=part; vAO=ao; vHv=hv;\n#endif');
      s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef ETEK\n{ vec4 on=projectionMatrix*(mvPosition+vec4(0.,0.,.065,0.)); gl_Position.z=on.z/on.w*gl_Position.w; } // kumaş derinlikte birkaç santim öndedir, diz ve baldır içinden görünmez\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRim,uMetal;\n' + EP.glsl + HEAD + FN).replace('#include <color_fragment>', COL).replace('#include <roughnessmap_fragment>', PURUZ).replace('#include <metalnessmap_fragment>', METAL).replace('#include <normal_fragment_maps>', KABART).replace('#include <opaque_fragment>', ISIK);
    };
    m.customProgramCacheKey = () => 'cizim' + (loose ? 1 : 0); return m;
  };
  const texs = {}; EP.sheetTex = (id) => { if (texs[id]) return texs[id]; const im = new Image(), t = (texs[id] = new T.Texture(im)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = EP.hafif ? 2 : 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.ready = new Promise((ok) => { im.onload = () => { if (EP.hafif && im.width > 2048) { const c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.image = c; } t.needsUpdate = true; t.acik = true; ok(); }; im.onerror = ok; }); im.src = EP.doku[id]; return t; };
  // Sahnede olmayan dövüşçülerin dokusu ekran kartından atılır, gerekince kendiliğinden yeniden yüklenir
  EP.freeSheets = (keep) => { for (const k in texs) if (!keep.includes(k.split('_')[0])) texs[k].dispose(); };
})(globalThis);
