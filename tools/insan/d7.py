import sys; sys.argv=['x']
exec(open('/tmp/mh/is/d6.py').read().split('govde=kopya')[0].replace('na5','na6'))
import random
from mathutils import Vector as V, noise, kdtree
from mathutils.bvhtree import BVHTree
random.seed(4)
def sinir(o,n=12,k=.5,filt=lambda c:True):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    kn={v:[e.other_vert(v) for e in v.link_edges if e.is_boundary] for v in bm.verts if v.is_boundary}
    for _ in range(n):
        y={v:(v.co*(1-k)+(q[0].co+q[1].co)*.5*k) for v,q in kn.items() if len(q)==2 and filt(v.co)}
        for v,c in y.items(): v.co=c
    for _ in range(3): bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary and any(w.is_boundary for e in v.link_edges for w in e.verts)],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.to_mesh(o.data); bm.free()
def adalar(o,enaz):
    bm=bmesh.new(); bm.from_mesh(o.data); gor=set()
    for v in list(bm.verts):
        if v in gor: continue
        S=[v]; gor.add(v); i=0
        while i<len(S):
            for e in S[i].link_edges:
                w=e.other_vert(S[i])
                if w not in gor: gor.add(w); S.append(w)
            i+=1
        if len(S)<enaz: bmesh.ops.delete(bm,geom=S,context='VERTS')
    bm.to_mesh(o.data); bm.free()
# atlet: siyah, beli pantolonun içinde
sil(atlet,lambda c:c.z<1.07); sil(atlet,lambda c:c.y>.015 and 1.19<c.z<1.66 and abs(c.x)<.14); duz(atlet,malzeme('siyah','cotton_jersey',(.014,.014,.016),9,.9))
# kemer
gv=kopya(b,'body'); Q=np.array([v.co[:] for v in gv.data.vertices]); O.remove(gv); Q=np.concatenate([Q[(Q[:,2]>1.07)&(Q[:,2]<1.15)&(abs(Q[:,0])<.25)],np.array([v.co[:] for v in O['pantolon'].data.vertices if 1.075<v.co.z<1.14])])[:,:2]; cy=(Q[:,1].min()+Q[:,1].max())/2; Q=Q-[0,cy]
bm=bmesh.new(); H_=[]
for a in range(96):
    th=a/96*2*math.pi; d=np.array([math.cos(th),math.sin(th)]); t_=np.array([-d[1],d[0]]); r=min(np.max(Q@(d*math.cos(x)+t_*math.sin(x)))/math.cos(x) for x in np.linspace(-1,1,41))+.005
    H_.append([bm.verts.new((d[0]*(r+e_),cy+d[1]*(r+e_),z)) for z,e_ in((1.083,-.002),(1.087,0),(1.108,.001),(1.129,0),(1.133,-.002))])
for a in range(96):
    for c in range(4): bm.faces.new((H_[a][c],H_[(a+1)%96][c],H_[(a+1)%96][c+1],H_[a][c+1]))
me_=bpy.data.meshes.new('kemer'); bm.to_mesh(me_); k=O.new('kemer',me_); bpy.context.scene.collection.objects.link(k)
duz(k,malzeme('deri','brown_leather',(.05,.035,.025),8,.8)); kalin(k,.005)
yb=min(v.co.y for v in k.data.vertices if abs(v.co.x)<.03)
bm=bmesh.new()
for x,z,sx,sz in[(0,.027,.066,.007),(0,-.027,.066,.007),(-.03,0,.007,.06),(.03,0,.007,.06),(.005,0,.055,.005)]:
    r=bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,.006,sz),verts=r['verts']); bmesh.ops.translate(bm,vec=(x,yb-.004,1.108+z),verts=r['verts'])
bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.0018,segments=2,affect='EDGES'); me=bpy.data.meshes.new('toka'); bm.to_mesh(me); t=bpy.data.objects.new('toka',me); bpy.context.scene.collection.objects.link(t)
def sade(ad,renk,ruf,met):
    m=bpy.data.materials.new(ad); m.use_nodes=True; q=m.node_tree.nodes['Principled BSDF'].inputs; q['Base Color'].default_value=(*renk,1); q['Roughness'].default_value=ruf; q['Metallic'].default_value=met; return m
duz(t,sade('tokaM',(.75,.55,.25),.32,1))
bm=bmesh.new(); bm.from_mesh(k.data); bm.free()
# yelek
govde=kopya(b,'body'); temizle(govde,'carpisan'); carpis(govde,dis=.006); govde.hide_render=True; carpis(atlet,dis=.007)
y=kopya(b,'body'); N=J['neck_01']
def ic(c):
    if not 1.13<c.z<1.64 or abs(c.x)>.205+.05*ss(1.4,1.25,c.z): return False
    if c.y<-.02 and abs(c.x)<.075+.02*ss(1.3,1.1,c.z): return False
    return math.hypot(c.x,c.y-(-.01))>.088 if c.z>1.5 else True
kes(y,ic); temizle(y,'yelek'); adalar(y,60); bol(y); sinir(y,40)
bm=bmesh.new(); bm.from_mesh(y.data)
for v in bm.verts:
    if v.is_boundary and v.co.z<1.22 and all(e.other_vert(v).co.z<1.24 for e in v.link_edges if e.is_boundary): v.co.z=1.14
bm.to_mesh(y.data); bm.free()
bm=bmesh.new(); bm.from_mesh(y.data)
for _ in range(30): bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
bm.normal_update(); bm.to_mesh(y.data); bm.free()
disbukey(y,lambda p:ss(-.03,.03,p[1])*ss(1.5,1.4,p[2])*.9+ss(1.3,1.2,p[2])*.6*(p[1]<=-.03))
sis(y,lambda c:.026+.016*ss(1.45,1.15,c.z))
# yaka: boyun kenarını yukarı ve dışa çek
bm=bmesh.new(); bm.from_mesh(y.data)
E0=[e for e in bm.edges if e.is_boundary and all(v.co.z>1.44 and math.hypot(v.co.x,v.co.y)<.17 and abs(v.co.x)<.15 and (v.co.y>-.06 or v.co.z>1.53) for v in e.verts)]
print('yaka',len(E0))
for dz,d in[(.018,.001),(.02,.005),(.02,.011),(.014,.014)]:
    r=bmesh.ops.extrude_edge_only(bm,edges=E0); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; E0=[g for g in r['geom'] if isinstance(g,bmesh.types.BMEdge)and g.is_boundary and g.verts[0] in vs and g.verts[1] in vs]
    for v in vs:
        q=V((v.co.x,v.co.y+.01,0)); q.normalize(); on=ss(-.02,-.09,v.co.y); v.co+=V((0,0,dz*(1-.35*on)))+q*d*(1+.5*on)
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(y.data); bm.free(); bol(y)
print('yelek',len(y.data.vertices))
kumas(y,lambda c:1 if c.z>1.5 else .0,kare=26,kutle=.35,bukul=12,gergi=40,oz=False)
mY=malzeme('pirinc','fabric_leather_01',(.50,.29,.085),5,.8,.5); duz(y,mY); kalin(y,.006)
# el sargısı
mS=malzeme('sargi','hessian_230',(.56,.53,.46),14,1,nk=.12)
for s,ad in((1,'l'),(-1,'r')):
    e=J['lowerarm_'+ad]; w=J['hand_'+ad]; m=J['middle_01_'+ad]; ax=(w-e).normalized(); L=(w-e).length; hx=(m-w).normalized(); HL=(m-w).length
    g=kopya(b,'body'); tg=[g.vertex_groups[x+'_'+ad].index for x in('thumb_01','thumb_02','thumb_03','index_01','middle_01','ring_01','pinky_01')]; bm=bmesh.new(); bm.from_mesh(g.data); d=bm.verts.layers.deform.active
    def iceri(f):
        c=f.calc_center_median()
        if c.x*s<.3: return False
        if sum(sum(v[d].get(i,0) for i in tg) for v in f.verts)/len(f.verts)>.5: return False
        a=(c-e).dot(ax)/L; h=(c-w).dot(hx)/HL
        return a>.55 and h<.93
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if not iceri(f)],context='FACES'); bm.to_mesh(g.data); bm.free(); temizle(g,'sargi_'+ad); adalar(g,30); bol(g); bol(g); sinir(g,16)
    ux=ax.orthogonal().normalized(); uy=ax.cross(ux)
    def kat(c):
        q=c-e; a=q.dot(ax)+.35*(0); an=math.atan2(q.dot(uy),q.dot(ux))/(2*math.pi); f=(a/.021+an)%1; return .0035+.0032*(1-f)**.7*min(1,f*9)+.0008*noise.noise(c*90)
    sis(g,kat); duz(g,mS)
# tenin tonu
for sl in b.data.materials:
    N_=sl.node_tree; pr=[n for n in N_.nodes if n.type=='BSDF_PRINCIPLED']; print(sl.name,[ (n.type,n.name) for n in N_.nodes])
bpy.ops.wm.save_as_mainfile(filepath='/tmp/mh/is/na7.blend')
