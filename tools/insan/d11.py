# Ham çıktı: düğüm (node) paketleyicisi tools/insan.js için. Kullanım: d11.py <simge>
import sys; sys.path.insert(0,'/tmp/mh/is')
import bpy, pickle, numpy as np, json, math
ID=sys.argv[1]; SC=.9; YER=.035
bpy.ops.wm.open_mainfile(filepath='/tmp/mh/is/na10.blend'); O=bpy.data.objects
V_,J,KB,IFS,B0=pickle.load(open('/tmp/mh/is/na9.pkl','rb')); S_=pickle.load(open('/tmp/mh/is/na9s.pkl','rb'))
def yer(P): P=np.asarray(P,float); return np.stack([P[...,0],P[...,2]+YER,-P[...,1]],-1)*SC
def yonu(P): P=np.asarray(P,float); return np.stack([P[...,0],P[...,2],-P[...,1]],-1)
j={k:yer(v) for k,v in J.items()}; nrm=lambda v:v/np.linalg.norm(v)
# --- kemikler: rig.js düzeni (y kemiğin tersine, z bükülme yönüne)
def cer(d,b):
    y=-nrm(d); z=nrm(b-y*np.dot(b,y)); return np.stack([np.cross(y,z),y,z],1)
def rotY(a): c,s=math.cos(a),math.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
BN=['hips','spine','chest','neck','head']; I3=np.eye(3); KM={}
hip=(j['thigh_l']+j['thigh_r'])/2; hipsP=np.array([0,hip[1]+.025,hip[2]]); ch=np.array([0,j['upperarm_l'][1]-.155,j['spine_03'][2]]); sp=(hipsP+ch)/2+[0,.0,.0]; sp[1]=hipsP[1]+.45*(ch[1]-hipsP[1])
KM['hips']=(hipsP,I3); KM['spine']=(sp,I3); KM['chest']=(ch,I3); KM['neck']=(j['neck_01'],I3); KM['head']=(j['head'],I3)
ol=dict(omur=[(sp-hipsP).tolist(),(ch-sp).tolist(),(j['neck_01']-ch).tolist(),(j['head']-j['neck_01']).tolist()])
for s,q in((1,'L'),(-1,'R')):
    a='_'+q.lower(); S,E,W=j['upperarm'+a],j['lowerarm'+a],j['hand'+a]; t=np.dot(E-S,W-S)/np.dot(W-S,W-S); n=(S+(W-S)*t)-E
    Ra=cer(E-S,n); Rf=cer(W-E,n); mk=j['middle_01'+a]; Rh=cer(mk-W,j['index_01'+a]-j['pinky_01'+a])
    yf=Rf[:,1]; zh=Rh[:,2]-yf*np.dot(Rh[:,2],yf); zh/=np.linalg.norm(zh); fi=math.atan2(np.dot(zh,Rf[:,0]),np.dot(zh,Rf[:,2])); print(q,'bilek burulması',math.degrees(fi))
    KM['arm'+q]=(S,Ra); KM['fore'+q]=(E,Rf); KM['twist'+q]=(E,Rf@rotY(fi*.55)); KM['hand'+q]=(W,Rh)
    for i,f in enumerate(('index','middle','ring','pinky')):
        P=[j[f'{f}_0{k}{a}'] for k in(1,2,3)]+[j[f'{f}_03{a}_uc']]
        for k in range(3): KM[f'f{i}{k}{q}']=(P[k],cer(P[k+1]-P[k],Rh[:,2]))
        if s>0: ol.setdefault('par',[]).append([(Rh.T@(P[0]-W)).tolist(),float(np.linalg.norm(P[1]-P[0])),float(np.linalg.norm(P[2]-P[1]))])
    T1,T2=j['thumb_01'+a],j['thumb_02'+a]; KM['t0'+q]=(T1,Rh); KM['t1'+q]=(T2,Rh)
    H,Kn,A,Bl=j['thigh'+a],j['calf'+a],j['foot'+a],j['ball'+a]; zf=np.array([0,0,1.]); fy=math.atan2((Bl-A)[0],(Bl-A)[2]); Rt=rotY(fy)
    KM['thigh'+q]=(H,cer(Kn-H,zf)); KM['shin'+q]=(Kn,cer(A-Kn,zf)); KM['foot'+q]=(A,Rt); KM['toe'+q]=(Bl,Rt)
    KM['clav'+q]=(j['clavicle'+a],I3)
    if s>0: ol.update(omuz=(S-ch).tolist(),ust=float(np.linalg.norm(E-S)),on=float(np.linalg.norm(W-E)),bas=[(Rh.T@(T1-W)).tolist(),(Rh.T@(T2-T1)).tolist()],kalca=(H-hipsP).tolist(),uyluk=float(np.linalg.norm(Kn-H)),baldir=float(np.linalg.norm(A-Kn)),ayak=float(A[1]),parmak=(Rt.T@(Bl-A)).tolist(),kopru=(KM['clav'+q][0]-ch).tolist(),el=float(np.linalg.norm(mk-W)))
# göz merkezleri
Pg=yer(V_['goz'][0]); 
for s,q in((1,'L'),(-1,'R')): m=Pg[Pg[:,0]*s>0]; KM['goz'+q]=((m.min(0)+m.max(0))/2,I3); 
ol['goz']=(KM['gozL'][0]-KM['head'][0]).tolist(); ol['kalcaY']=float(hipsP[1])
SIRA=['hips','spine','chest','neck','head']
for q in'LR': SIRA+=['arm'+q,'fore'+q,'twist'+q,'hand'+q]+[f'f{i}{k}{q}' for i in range(4) for k in range(3)]+['t0'+q,'t1'+q,'thigh'+q,'shin'+q,'foot'+q,'toe'+q]
SIRA+=['clavL','clavR','gozL','gozR']; no={k:i for i,k in enumerate(SIRA)}
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
def agirlik(ad,P,W):
    R=np.zeros((len(P),len(SIRA)))
    def ek(k,w): R[:,no[k]]+=w
    for i,k in enumerate(KB):
        w=W[:,i]
        if not w.any(): continue
        a=k[-1].upper(); g=k[:-2]
        if k=='pelvis': ek('hips',w)
        elif k=='spine_01': ek('hips',w*.45); ek('spine',w*.55)
        elif k=='spine_02': ek('spine',w*.65); ek('chest',w*.35)
        elif k=='spine_03': ek('chest',w)
        elif k=='neck_01': ek('neck',w)
        elif k=='head': ek('head',w)
        elif g=='clavicle': ek('clav'+a,w)
        elif g=='upperarm': ek('arm'+a,w)
        elif g=='lowerarm':
            E,H=KM['fore'+a][0],KM['hand'+a][0]; t=np.clip((P-E)@(H-E)/np.dot(H-E,H-E),0,1); tw=ss(.2,.85,t); ek('fore'+a,w*(1-tw)); ek('twist'+a,w*tw)
        elif g=='hand': ek('hand'+a,w)
        elif g=='thigh': ek('thigh'+a,w)
        elif g=='calf': ek('shin'+a,w)
        elif g=='foot': ek('foot'+a,w)
        elif g=='ball': ek('toe'+a,w)
        elif g[:5]=='thumb': ek(('t0' if g[-1]=='1' else 't1')+a,w)
        else:
            f=('index','middle','ring','pinky').index(g[:-3]); ek(f'f{f}{int(g[-1])-1}{a}',w)
    if ad=='goz': R[:]=0; R[P[:,0]>0,no['gozL']]=1; R[P[:,0]<=0,no['gozR']]=1
    ix=np.argsort(-R,1)[:,:4]; w=np.take_along_axis(R,ix,1); return ix,w/w.sum(1,keepdims=True)
POS=[];NOR=[];UV=[];SI=[];SW=[];PT=[];IDX=[];MO={k:[] for k in IFS}; top=0
Yn=np.array([v.normal[:] for v in O['Y_govde'].data.vertices])
for ad,(P,W,R) in V_.items():
    me=O['A_'+ad].data; me.calc_loop_triangles(); uv=me.uv_layers['atlas'].data; N=np.array([v.normal[:] for v in me.vertices]); assert len(P)==len(me.vertices),ad
    if ad=='govde': N=Yn[[d.value for d in me.attributes['no'].data]]
    p3=yer(P); ix,w=agirlik(ad,p3,W); D={}; kaynak=[]; U=[]
    part=dict(govde=1,goz=2,dis=3).get(ad,0)
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.loops[l].vertex_index; u=uv[l].uv; k=(v,round(u[0]*8192),round(u[1]*8192))
            if k not in D: D[k]=len(kaynak); kaynak.append(v); U.append(u[:])
            IDX.append(top+D[k])
    K=np.array(kaynak); POS.append(p3[K]); NOR.append(yonu(N[K])); UV.append(np.array(U)); SI.append(ix[K]); SW.append(w[K]); PT.append(np.full(len(K),part)); top+=len(K)
    for k in IFS: MO[k].append(yonu(R[k][K])*SC)
# --- saydam parçalar: saç telleri, kaş, kirpik, kısa dip saç. Doku karoları: [u0,v0,u1,v1]
KARO=dict(sac=(0,0,.5,1),dip=(.5,.5,1,1),kas=(.5,0,.75,.25),kirpik=(.75,0,1,.25)); RENK=dict(dip=(.42,.24,.07),kas=(.16,.08,.025),kirpik=(.012,.008,.006))
HC=yer(np.array(J['head'])+[0,.01,.085]); hp=[[],[],[],[],[],[],[]]; HM={k:[] for k in IFS}; HI=[]; top=0; TU=[]
for ad in('dip','kas','kirpik','sac'):
    a=S_[ad]; x0,y0,x1,y1=KARO[ad]; D={}; kay=[]; U=[]
    for t in a['T']:
        for l,v in t:
            u=a['uv'][l]; k=(v,round(u[0]*4096),round(u[1]*4096))
            if k not in D: D[k]=len(kay); kay.append((v,l)); U.append(u)
            HI.append(top+D[k])
    K=np.array([x[0] for x in kay]); U=np.clip(np.array(U),.002,.998); p3=yer(a['P'])[K]; n3=yonu(a['N'])[K]; r=p3-HC; r/=np.linalg.norm(r,axis=1,keepdims=True); n3=np.where((n3*r).sum(1,keepdims=True)<0,-n3,n3); n3=n3*.45+r*.75 if ad=='sac' else n3*.5+r*.5; n3/=np.linalg.norm(n3,axis=1,keepdims=True)
    if ad=='sac':
        ton=np.array([a['ton'][l] for _,l in kay]); v=U[:,1]; k=(ton*(.55+.45*np.clip(v/.45,0,1)))[:,None]; C=np.array([.34,.18,.04])*(1-np.clip((k-.3)/.8,0,1))+np.array([1.,.66,.17])*np.clip((k-.3)/.8,0,1); TU=[top,len(K)]
    else: C=np.tile(np.array(RENK[ad]),(len(K),1))
    hp[0].append(p3); hp[1].append(n3); hp[2].append(np.stack([x0+U[:,0]*(x1-x0),y0+U[:,1]*(y1-y0)],1)); hp[3].append(C); top+=len(K)
    for k in IFS: HM[k].append(yonu(a['R'][k][K])*SC)
cat=np.concatenate; f32=lambda a:np.asarray(a,np.float32).ravel().tobytes()
out=open(f'/tmp/mh/is/{ID}.bin','wb'); bas={}
def yaz(k,b): bas[k]=[out.tell(),len(b)]; out.write(b)
yaz('p',f32(cat(POS))); yaz('n',f32(cat(NOR))); yaz('u',f32(cat(UV))); yaz('si',cat(SI).astype(np.uint8).tobytes()); yaz('sw',f32(cat(SW))); yaz('pt',cat(PT).astype(np.uint8).tobytes()); yaz('i',np.array(IDX,np.uint32).tobytes())
for k in IFS: yaz('m_'+k,f32(cat(MO[k]))); yaz('hm_'+k,f32(cat(HM[k])))
for k,a in zip(('hp','hn','hu','hc'),hp): yaz(k,f32(cat(a)))
yaz('hi',np.array(HI,np.uint32).tobytes()); out.close()
from mathutils import Matrix
qt=lambda m:(lambda q:np.array([q.x,q.y,q.z,q.w]))(Matrix(m.tolist()).to_quaternion())
json.dump(dict(bas=bas,kemik=[[k,*np.round(KM[k][0],5).tolist(),*np.round(qt(KM[k][1]),5).tolist()] for k in SIRA],olcu=ol,ifade=IFS,tutam=TU),open(f'/tmp/mh/is/{ID}.json','w')); print('nokta',sum(map(len,POS)),'üçgen',len(IDX)//3,'saç',len(HI)//3); print(json.dumps(ol))
