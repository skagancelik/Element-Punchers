# Oyun için: gizli yüzler atılır, ağ inceltilir, tek dokuya pişirilir, yüz ifadeleri ve kemik ağırlıkları yazılır
import sys; sys.path.insert(0,'/tmp/mh/is'); HIZLI='hizli' in sys.argv
from insan import *; from dikis import *
import bmesh, numpy as np, json, glob, time
from mathutils import Vector as V
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
from bl_ext.user_default.mpfb.services import ClothesService as CS
from bl_ext.user_default.mpfb.entities.clothes.mhclo import Mhclo
bpy.ops.wm.open_mainfile(filepath='/tmp/mh/is/na8.blend'); O=bpy.data.objects; sc=bpy.context.scene
for o in [o for o in O if o.name.startswith('carpisan') or o.type in('LIGHT','CAMERA')]: O.remove(o)
b=O['Human']; rig=[o for o in O if o.type=='ARMATURE'][0]; J={x.name:list(rig.matrix_world@x.head_local) for x in rig.data.bones}; J.update({x.name+'_uc':list(rig.matrix_world@x.tail_local) for x in rig.data.bones})
def bul(a): return [o for o in O if a in o.name][0]
# --- ifadeler: gövde, kaş, kirpik, diş ayrı ayrı okunur
IF={'kirp':{'eyeBlink':1},'catik':{'browDown':1,'eyeSquint':.55,'noseSneer':.45,'mouthPress':.5,'mouthFrown':.25},'bagir':{'jawOpen':.62,'browDown':.9,'noseSneer':.8,'mouthUpperUp':.55,'mouthLowerDown':.6,'eyeSquint':.35,'mouthStretch':.3},'aci':{'browInnerUp':.5,'eyeBlink':.72,'eyeSquint':.8,'noseSneer':.8,'mouthStretch':.9,'mouthUpperUp':.5,'mouthLowerDown':.5,'jawOpen':.24,'mouthFrown':.4},'dis':{'browDown':1,'eyeSquint':.6,'noseSneer':.7,'mouthUpperUp':.6,'mouthLowerDown':.65,'mouthStretch':.55,'jawOpen':.07},'nefes':{'jawOpen':.16}}
TK={}; 
for f in glob.glob('/tmp/mh/fu/targets/faceunits/*.target'):
    D={}
    for l in open(f):
        q=l.split()
        if len(q)==4 and not l.startswith('#'): D[int(q[0])]=np.array([float(q[1]),-float(q[3]),float(q[2])])*.1
    TK[os.path.basename(f)[:-7]]=D
def evalpos(o):
    ms=[(m,m.show_viewport) for m in o.modifiers]
    for m in o.modifiers: m.show_viewport=False
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); P=np.array([v.co[:] for v in e.data.vertices]); [setattr(m,'show_viewport',v) for m,v in ms]; return P
B0=evalpos(b); n=len(B0); IFB={}
olcu=(B0[:,2].max()-B0[:,2].min()); print('boy',olcu)
for k,t in IF.items():
    D=np.zeros((n,3))
    for a,w in t.items():
        for s in ('','Left','Right'):
            if a+s in TK:
                for i,d in TK[a+s].items():
                    if i<n: D[i]+=d*w
    IFB[k]=D; print(k,np.abs(D).max().round(4))
# parçaya taşıma: en yakın 3 gövde noktası (baş bölgesi)
bas=[i for i in range(13380) if B0[i,2]>1.6]; kd=KDTree(len(bas)); [kd.insert(B0[i],i) for i in bas]; kd.balance()
# göz ve dişin çevresindeki yardımcı noktalar: makehuman yardımcıları (13380 sonrası) göz ve dişi izler
kdh=KDTree(n-13380); [kdh.insert(B0[i],i) for i in range(13380,n)]; kdh.balance()
def ifade(P,yard):
    T=kdh if yard else kd; R={k:np.zeros((len(P),3)) for k in IF}
    for j,p in enumerate(P):
        q=T.find_n(p,4); w=np.array([1/(d+1e-4)**2 for _,_,d in q]); w/=w.sum()
        for k in IF: R[k][j]=sum(IFB[k][i]*a for (_,i,_),a in zip(q,w))
    return R
# --- ağırlık: gövdeden
G={g.index:g.name for g in b.vertex_groups}; KB=[x.name for x in rig.data.bones]; kset=set(KB); AG=np.zeros((13380,len(KB)))
for v in b.data.vertices:
    if v.index<13380:
        for g in v.groups:
            if G[g.group] in kset: AG[v.index,KB.index(G[g.group])]=g.weight
AG/=np.maximum(AG.sum(1,keepdims=True),1e-6)
kg=KDTree(13380); [kg.insert(B0[i],i) for i in range(13380)]; kg.balance()
def agir(P,kisit=None):
    W=np.zeros((len(P),len(KB)))
    for j,p in enumerate(P):
        q=kg.find_n(p,6); w=np.array([1/(d+.004)**2 for _,_,d in q]); w/=w.sum()
        for (_,i,_),a in zip(q,w): W[j]+=AG[i]*a
    if kisit: kisit(P,W)
    return W/W.sum(1,keepdims=True)
# --- düz kopyalar (yüksek)
def yuksek(o,ad):
    for m in o.modifiers: 
        if m.type in('ARMATURE','MASK','COLLISION'): m.show_viewport=False
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q=O.new('Y_'+ad,me); q.matrix_world=o.matrix_world; sc.collection.objects.link(q); q.data.transform(q.matrix_world); q.matrix_world.identity(); 
    for f in me.polygons: f.use_smooth=True
    return q
Y={}
Y['govde']=yuksek(b,'govde')
def tut(o,f,ic='VERTS'):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); L=bm.verts.layers.int.get('no') or bm.verts.layers.int.new('no')
    bm.verts.ensure_lookup_table()
    f(bm); bm.to_mesh(o.data); bm.free()
def numara(bm):
    l=bm.verts.layers.int['no']
    for v in bm.verts: v[l]=v.index
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index>=13380],context='VERTS')
tut(Y['govde'],numara)
for ad,a in(('goz','high-poly'),('dis','teeth_base'),('atlet','tank1'),('bot','biker'),('pantolon','pantolon'),('kemer','kemer'),('toka','toka'),('yelek','yelek'),('sargi','sargi_l'),('sargir','sargi_r')): Y[ad]=yuksek(bul(a),ad)
# gözün saydam dış kabuğu atılır: orada doku boştur, pişirince göz kara çıkar
im_=[i for i in bpy.data.images if 'eye.' in i.name][0]; w_,h_=im_.size; A_=np.empty(w_*h_*4,np.float32); im_.pixels.foreach_get(A_); A_=A_.reshape(h_,w_,4)[...,3]
def kabuk(bm):
    uv=bm.loops.layers.uv.active; S=[]
    for f in bm.faces:
        u=sum((l[uv].uv for l in f.loops),V((0,0)).to_2d())/len(f.loops)
        if A_[min(h_-1,int(u.y%1*h_)),min(w_-1,int(u.x%1*w_))]<.5: S.append(f)
    print('kabuk',len(S),len(bm.faces)); bmesh.ops.delete(bm,geom=S,context='FACES')
tut(Y['goz'],kabuk)
# --- gövdenin görünmeyen yüzleri
ag_=[BVHTree.FromObject(Y[a],bpy.context.evaluated_depsgraph_get()) for a in('atlet','yelek','pantolon','bot','sargi','sargir')]
def orten(bm):
    H=set()
    for f in bm.faces:
        c=f.calc_center_median(); x=abs(c.x)
        if c.z<1.07 and x<.45 and not(x>.3 and c.z>.75): H.add(f); continue
        if any(t.ray_cast(c+f.normal*.0005,f.normal,.05)[0] for t in ag_): H.add(f)
    for _ in range(2): H={f for f in H if all(g in H for e in f.edges for g in e.link_faces)}
    for _ in range(5): H={f for f in H if f.calc_center_median().z<1.38 or all(g in H for e in f.edges for g in e.link_faces)}   # baş dönünce yakanın içinden ten kenarı görünmesin
    print('gizli',len(H),len(bm.faces)); bmesh.ops.delete(bm,geom=list(H),context='FACES')
L={}
def alcak(ad,hedef=None):
    q=Y[ad].copy(); q.data=Y[ad].data.copy(); q.name='A_'+ad; sc.collection.objects.link(q)
    k=sum(len(p.vertices)-2 for p in q.data.polygons)
    if hedef and k>hedef:
        m=q.modifiers.new('D','DECIMATE'); m.ratio=hedef/k; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(q.evaluated_get(dg)); q.modifiers.clear(); q.data=me
    L[ad]=q; return q
g=alcak('govde'); tut(g,orten)
# baş ayrı ada: dokuda daha çok yer alsın
for ad,h in(('goz',None),('dis',1500),('atlet',3200),('bot',5200),('pantolon',7600),('kemer',None),('toka',None),('yelek',7600),('sargi',1700),('sargir',1700)): alcak(ad,h)
for ad,q in L.items(): print(ad,sum(len(p.vertices)-2 for p in q.data.polygons))
# --- uv: her parçanın kendi açılımı, sonra tek yaprağa dizilir
bpy.context.view_layer.update()
def sec(L_):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L_]; bpy.context.view_layer.objects.active=L_[0]
for ad in('kemer','toka','yelek'):
    q=L[ad]
    while q.data.uv_layers: q.data.uv_layers.remove(q.data.uv_layers[0])
    q.data.uv_layers.new(name='UVMap'); sec([q]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(84),island_margin=.002,correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.wm.save_as_mainfile(filepath='/tmp/mh/is/na9a.blend')
import pickle
# ağ noktalarının ifadesi ve ağırlığı
V_={}
for ad,q in L.items():
    P=np.array([v.co[:] for v in q.data.vertices])
    if ad=='govde':
        no=[d.value for d in q.data.attributes['no'].data]; W=AG[no]; R={k:IFB[k][no] for k in IF}
    else:
        def kis(P,W,ad=ad):
            if ad in('goz','dis'): W[:]=0; W[:,KB.index('head')]=1
            if ad=='yelek' or ad=='atlet':
                for s in'lr':
                    i=KB.index('upperarm_'+s); c=KB.index('clavicle_'+s); W[:,c]+=W[:,i]*.55; W[:,i]*=.45
                for k in('neck_01','head'): i=KB.index(k); W[:,KB.index('spine_03')]+=W[:,i]*(.8 if k=='neck_01' else 1); W[:,i]*=(.2 if k=='neck_01' else 0)
            if ad in('kemer','toka'): W[:]=0; W[:,KB.index('pelvis')]=1
            if ad.startswith('sargi'):
                for i,k in enumerate(KB):
                    if k[:5] in('index','middl','ring_','pinky'): W[:,KB.index('hand_'+k[-1])]+=W[:,i]*.7; W[:,i]*=.3
        W=agir(P,kis)
        if ad=='pantolon': # ağ kasığında ağırlık yumuşar, bacak açılınca üçgen gibi sivrilmez
            ke=np.array([e.vertices[:] for e in q.data.edges]); dg_=np.maximum(np.bincount(ke.ravel(),minlength=len(P)),1)[:,None]; k_=np.clip((P[:,2]-.55)/.25,0,1)[:,None]
            for _ in range(60):
                T_=np.zeros_like(W); np.add.at(T_,ke[:,0],W[ke[:,1]]); np.add.at(T_,ke[:,1],W[ke[:,0]]); W=W*(1-.6*k_)+T_/dg_*.6*k_
            # bacak arası: sol ve sağ bacağın payı kıvrıma göre değil yere göre yumuşakça bölünür
            i_,j_=KB.index('thigh_l'),KB.index('thigh_r'); orta=P[np.abs(P[:,0])<.012]; zc=np.percentile(orta[:,2],3); print('ag',zc)
            T_=W[:,i_]+W[:,j_]; s_=np.clip(P[:,0]/.18+.5,0,1); s_=s_*s_*(3-2*s_); k2=np.clip((P[:,2]-(zc-.16))/.13,0,1)*np.clip((.13-np.abs(P[:,0]))/.06,0,1)
            W[:,i_]=W[:,i_]*(1-k2)+T_*s_*k2; W[:,j_]=W[:,j_]*(1-k2)+T_*(1-s_)*k2
            kd_=KDTree(len(P)); [kd_.insert(V(q_),n_) for n_,q_ in enumerate(P)]; kd_.balance(); kom=[[x_[1] for x_ in kd_.find_range(V(q_),.035)] for q_ in P]; k3=np.clip((P[:,2]-(zc-.2))/.12,0,1)[:,None]
            for _ in range(5): W=W*(1-k3)+np.array([W[x_].mean(0) for x_ in kom])*k3
            ust_=P[:,2].max(); b_=np.clip((P[:,2]-(ust_-.13))/.09,0,1); b_=(b_*b_*(3-2*b_))[:,None]; W*=1-b_; W[:,KB.index('pelvis')]+=b_[:,0]; print('bel',ust_)   # kemerin altı leğenle birlikte döner
        R=ifade(P,True) if ad in('dis',) else {k:np.zeros((len(P),3)) for k in IF}
    V_[ad]=(P,W,R)
pickle.dump((V_,J,KB,list(IF),B0[:13380]),open('/tmp/mh/is/na9.pkl','wb'))
alfa={}
for ad,a in(('kas','eyebrow'),('kirpik','eyelashes'),('dip','short04'),('sac','sac')):
    q=yuksek(bul(a),ad); P=np.array([v.co[:] for v in q.data.vertices]); R=ifade(P,False) if ad in('kas','kirpik') else {k:np.zeros((len(P),3)) for k in IF}
    me=q.data; me.calc_loop_triangles(); uv=me.uv_layers[0].data; T=[[(l,me.loops[l].vertex_index) for l in t.loops] for t in me.loop_triangles];
    if ad=='kirpik': gz=V_['goz'][0][:,2].mean(); T=[x for x in T if np.mean([P[v][2] for _,v in x])>gz]   # alt kirpik uzaktan leke gibi durur
    c=me.color_attributes[0].data if me.color_attributes else None
    alfa[ad]=dict(P=P,R=R,N=np.array([v.normal[:] for v in me.vertices]),T=T,uv=np.array([u.uv[:] for u in uv]),ton=np.array([x.color[0] for x in c]) if c else None)
pickle.dump(alfa,open('/tmp/mh/is/na9s.pkl','wb')); print('tamam')
