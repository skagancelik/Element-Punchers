// Dövüşçü malzemesi: ten, kumaş, metal, çatlak ve ışıyan boru desenleri doğrudan ekran kartında hesaplanır.
(function (g) {
  const EP = (g.EP = g.EP || {}), T = g.THREE; if (!T) return;
  EP.glsl = `
  float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08; }
  float crack(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 o=vec3(h31(i+g),h31(i+g+17.),h31(i+g+41.)); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }
  float hexE(vec2 p){ p*=vec2(1.,1.1547); vec2 r=vec2(1.,1.732); vec2 a=mod(p,r)-r*.5,b=mod(p-r*.5,r)-r*.5; vec2 q=dot(a,a)<dot(b,b)?a:b; q=abs(q); return .5-max(q.x,dot(q,vec2(.5,.866))); }
  float line(float x,float w){ return 1.-smoothstep(w,w+fwidth(x)*1.2+.0008,abs(x)); }
  float st(float e,float x){ float w=fwidth(x)*.8+.0006; return smoothstep(e-w,e+w,x); }
  `;
  const HEAD = `
  varying vec3 vP; varying float vPart; varying float vAO; varying vec3 vNb;
  uniform float uT,uFlash,uRim,uFade,uPow,uDark,uHue; uniform vec3 uRimC,uFlashC,uPowC;
  float cRo=.6,cMe=0.,cH=0.,cFac=0.; vec3 cEm=vec3(0.);
  `;
  const FN = `
  // kol boyunca uzaklık (omuzdan), kolda değilse -1
  float armT(vec3 p){ vec2 q=vec2(abs(p.x)-.182,p.y-1.425); float t=dot(q,vec2(.581,-.814)),d=abs(dot(q,vec2(.814,.581))); return (t>-.02&&d<.085+.02*step(.3,t))?t:-1.; }
  vec3 skin(vec3 p,vec3 c){ float n=fbm(p*38.),v=vn(p*9.); cRo=.46+n*.16; cH=vn(p*420.)*.00022+n*.0006; vec3 k=c*(.86+.24*n); k=mix(k,k*vec3(1.12,.8,.74),smoothstep(.45,.75,v)*.35); return k; }
  vec3 cloth(vec3 p,vec3 c,float s){ float w=sin(p.x*s)*sin(p.y*s)*sin(p.z*s*.7+1.); cRo=.82; cMe=0.; float f=fbm(vec3(p.x*9.,p.y*3.,p.z*9.)); cH=w*.0004+f*.006; return c*(.72+.42*f+.06*w); }
  vec3 leather(vec3 p,vec3 c){ float k=crack(p*130.); cRo=.46+.2*vn(p*30.); cH=min(k,.35)*.0012+fbm(p*14.)*.004; return c*(.75+.3*fbm(p*22.)); }
  vec3 metal(vec3 p,vec3 c,float r){ float n=fbm(p*vec3(26.,70.,26.)); cMe=1.; cRo=r+.2*(n-.4); cH=fbm(p*60.)*.0008; return c*(.8+.3*n); }
  vec3 fiber(vec3 p,vec3 c){ vec2 q=vec2(p.x+p.z,p.y)*110.; float a=step(.5,fract((floor(q.x)+floor(q.y))*.25)); vec2 f=fract(q); float b=a>.5?sin(f.x*3.14):sin(f.y*3.14); cRo=mix(.24,.5,a); cMe=.35; cH=b*.0011; return c*(.55+.6*b*(.6+.4*a)); }
  vec3 eye(vec3 p,vec3 ir,float gl){ vec2 q=vec2(abs(p.x)-.0276,p.y-1.6658); float d=length(q)*1000.; cRo=.08; vec3 c=vec3(.82,.8,.78)*smoothstep(15.,7.,d); c=mix(c,ir*(.5+.6*smoothstep(1.5,5.5,d)),1.-smoothstep(5.6,6.3,d)); c=mix(c,vec3(.01),1.-smoothstep(2.1,2.7,d)); cEm+=ir*gl*(1.-smoothstep(4.,6.6,d))*smoothstep(1.8,2.6,d); return c; }
  // Kenar: yüzeyin en kıvrık yerleri. Zırhta aşınma ve yaldız buraya düşer
  float edg(){ return smoothstep(45.,150.,length(fwidth(vNb))/max(length(fwidth(vP)),1e-5))*smoothstep(.45,.8,vAO); }
  // Kıvrım bezeme: karo başına bir sarmal ve çember
  float fil(vec2 q){ vec2 i=floor(q),f=fract(q)-.5; float s=mod(i.x+i.y,2.)*2.-1.,r=length(f),a=atan(f.y,f.x*s),w=fwidth(q.y)+fwidth(q.x)*.5; float v=abs(fract(r*3.1-a/6.2832)-.5); float o=(1.-smoothstep(.11,.17+w*2.,v))*step(r,.44)*smoothstep(.04,.1,r); return max(o,1.-smoothstep(.022,.05+w,abs(r-.47)))*(1.-smoothstep(.12,.4,w)); }
  // Pul dizisi: her pulun alt ucu yükselir
  float scl(vec2 q){ q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q); float d=length(vec2((f.x-.5)*1.2,(1.-f.y)*.92)); return d>.8?.12:d/.8; }
  vec3 plate(vec3 p,vec3 c,vec3 tr,float r){ vec3 m=metal(p,c,r); float e=edg(),d=smoothstep(.8,.35,vAO); float sc=line(vn(p*vec3(140.,12.,140.))-.5,.01)*.35; m=mix(m,tr,e*.9); cRo=clamp(mix(cRo,.2,e)+d*.3+sc*.2,.05,1.); return m*(1.-d*.6)*(1.-sc*.25); }
  vec3 engr(vec3 p,vec3 c,vec3 tr,float r,float s){ vec3 m=plate(p,c,tr,r); float w=fil(vec2(p.x+p.z*.7,p.y)*s); w*=smoothstep(.46,.64,vn(p*6.5+5.))*step(p.y,1.5); cH-=w*.0011; return mix(m,m*.35+tr*.3,w*.6); }
  vec3 broc(vec3 p,vec3 c,vec3 tr,float s){ float w=fil(vec2(p.x+p.z*.8,p.y)*s); vec3 m=cloth(p,c,620.); w*=.5; cMe=w; cRo=mix(.74,.34,w); cH+=w*.0007; return mix(m,tr,w*.8); }
  vec3 mail(vec3 p,vec3 c){ vec2 q=vec2(p.x+p.z,p.y)*150.; float h=sin(q.x)*sin(q.y+1.57*step(0.,sin(q.x))); cMe=.85; cRo=.4; cH=h*.0007; return c*(.6+.4*h); }
  // Dikişli dövüş tulumu: panel derzleri ve ince kabartma örgü
  vec3 suit(vec3 p,vec3 c){ float x=hexE(vec2(p.x+p.z,p.y)*70.),t=armT(p); cRo=.5; cMe=.08; float sm=t>0.?line(p.z+.02,.0022):line(abs(p.x)-(.055+.25*abs(p.y-1.18)),.0022)+line(p.z-.0,.0022)*step(.1,abs(p.x)); cH=.0009*st(.07,x)-sm*.002+fbm(vec3(p.x*9.,p.y*3.,p.z*9.))*.004; return c*(.7+.4*fbm(p*12.))*(1.-.6*saturate(sm)); }
  `;
  // surf: vec3 surf(vec3 p, float k) gövdesi. k parça numarası (body.js PART)
  EP.skinMat = function (surf) {
    const U = { uT: { value: 0 }, uFlash: { value: 0 }, uRim: { value: 1 }, uFade: { value: 0 }, uPow: { value: 0 }, uDark: { value: 0 }, uHue: { value: 0 }, uRimC: { value: new T.Color(0.6, 0.8, 1) }, uFlashC: { value: new T.Color(1, 1, 1) }, uPowC: { value: new T.Color(1, 0.8, 0.3) } };
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0, envMapIntensity: 1 }); m.U = U;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; attribute float ao; varying vec3 vP; varying float vPart; varying float vAO; varying vec3 vNb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vPart=part; vAO=ao; vNb=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + EP.glsl + FN + 'vec3 surf(vec3 p,float k){\n' + surf + '\n}')
        .replace('#include <color_fragment>', 'float pk=floor(vPart+.5); vec3 base=surf(vP,pk); if(uHue!=0.){ vec3 ax=vec3(.57735); float cs=cos(uHue),sn=sin(uHue); cEm=max(vec3(0.),cEm*cs+cross(ax,cEm)*sn+ax*dot(ax,cEm)*(1.-cs)); if(pk>1.5) base=max(vec3(0.),base*cs+cross(ax,base)*sn+ax*dot(ax,base)*(1.-cs)); } base=mix(base,vec3(dot(base,vec3(.35,.5,.15)))*1.5+.12,uFade*.8); cEm*=1.-uFade*.7; diffuseColor.rgb=max(base,0.)*(1.-uDark);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(cRo,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=clamp(cMe,0.,1.);')
        .replace('#include <normal_fragment_maps>', `
          if(cFac>.5){ vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); normal=normalize(mix(normal,fn,.85)); }
          { vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1)*faceDirection; float fd=smoothstep(.0032,.0006,length(dx)); vec3 gr=sign(dt)*(dFdx(cH)*r1+dFdy(cH)*r2)*fd; normal=normalize(abs(dt)*normal-gr); }`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=cEm;')
        .replace('#include <aomap_fragment>', 'float aoV=smoothstep(.12,1.,vAO); reflectedLight.indirectDiffuse*=aoV; reflectedLight.indirectSpecular*=aoV; reflectedLight.directDiffuse*=mix(.45,1.,aoV); reflectedLight.directSpecular*=mix(.3,1.,aoV);')
        .replace('#include <opaque_fragment>', `
          { float fr=1.-saturate(dot(normal,normalize(vViewPosition))); float up=.35+.65*saturate(inverseTransformDirection(normal,viewMatrix).y*.5+.6);
            outgoingLight+=uRimC*pow(fr,3.2)*uRim*up*(.35+.65*vAO); outgoingLight+=uPowC*uPow*(pow(fr,1.6)*1.6+.05); outgoingLight=mix(outgoingLight,uFlashC*2.2,uFlash); }
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => surf; return m;
  };
})(globalThis);
