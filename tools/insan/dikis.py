# Gövdeden kıyafet keser, kumaş benzetimiyle oturtur
import bpy,bmesh,numpy as np,math
from mathutils import Vector
def kopya(b,grup):
    """Şekil anahtarları uygulanmış, yalnızca bir vertex grubunu içeren ağ"""
    gi=b.vertex_groups[grup].index; dg=bpy.context.evaluated_depsgraph_get()
    gizli=[(m,m.show_viewport) for m in b.modifiers]
    for m in b.modifiers: m.show_viewport=False
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(b.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    for m,v in gizli: m.show_viewport=v
    o=bpy.data.objects.new(grup+'_k',me); bpy.context.scene.collection.objects.link(o); o.matrix_world=b.matrix_world
    for g in b.vertex_groups: o.vertex_groups.new(name=g.name) if g.name not in o.vertex_groups else None
    bm=bmesh.new(); bm.from_mesh(me); d=bm.verts.layers.deform.active; bmesh.ops.delete(bm,geom=[v for v in bm.verts if gi not in v[d]],context='VERTS'); bm.to_mesh(me); bm.free(); return o
def kes(o,tut):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if not tut(f.calc_center_median())],context='FACES'); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
def bol(o,n=1):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=n,use_grid_fill=True,smooth=.6); bm.to_mesh(o.data); bm.free()
def sis(o,f):
    me=o.data; n=[v.normal.copy() for v in me.vertices]
    for v,k in zip(me.vertices,n): v.co+=k*f(v.co)
def temizle(o,ad):
    for g in list(o.vertex_groups): o.vertex_groups.remove(g)
    o.data.materials.clear(); o.name=ad
    for m in list(o.modifiers): o.modifiers.remove(m)
def carpis(o,ic=.004,dis=.006):
    bpy.context.view_layer.objects.active=o; m=o.modifiers.new('Collision','COLLISION'); o.collision.thickness_outer=dis; o.collision.thickness_inner=ic; o.collision.cloth_friction=12
def kumas(o,pin,kare=40,kutle=.3,bukul=.5,gergi=15,buyut=0,hava=1,oz=True,basinc=0):
    g=o.vertex_groups.new(name='pin')
    for v in o.data.vertices:
        w=pin(v.co); 
        if w>0: g.add([v.index],min(1,w),'REPLACE')
    m=o.modifiers.new('Cloth','CLOTH'); s=m.settings; s.quality=8; s.mass=kutle; s.bending_stiffness=bukul; s.tension_stiffness=s.compression_stiffness=gergi; s.shear_stiffness=gergi/3; s.air_damping=hava; s.vertex_group_mass='pin'; s.shrink_min=-buyut
    if basinc: s.use_pressure=True; s.uniform_pressure_force=basinc
    c=m.collision_settings; c.collision_quality=3; c.distance_min=.004; c.use_self_collision=oz; c.self_distance_min=.004
    sc=bpy.context.scene; sc.frame_start=1; sc.frame_end=kare; m.point_cache.frame_end=kare
    for f in range(1,kare+1): sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.remove(m); o.data=me; sc.frame_set(1)
def malzeme(ad,doku,renk,olcek=6,kaba=1,metal=0,nk=1,karis=.85):
    m=bpy.data.materials.new(ad); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']
    c=N.new('ShaderNodeTexCoord'); k=N.new('ShaderNodeMapping'); k.inputs['Scale'].default_value=(olcek,)*3; L.new(c.outputs['Object'],k.inputs[0])
    def t(x,cs):
        i=N.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'/tmp/mh/ph/{doku}_{x}.jpg',check_existing=True); i.image.colorspace_settings.name=cs; i.projection='BOX'; i.projection_blend=.3; L.new(k.outputs[0],i.inputs[0]); return i
    d=t('d','sRGB'); h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=0; L.new(d.outputs[0],h.inputs['Color']); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='OVERLAY'; x.inputs[0].default_value=karis; x.inputs[6].default_value=(*renk,1); L.new(h.outputs[0],x.inputs[7]); L.new(x.outputs[2],p.inputs['Base Color'])
    r=t('r','Non-Color'); u=N.new('ShaderNodeMath'); u.operation='MULTIPLY'; u.inputs[1].default_value=kaba; L.new(r.outputs[0],u.inputs[0]); L.new(u.outputs[0],p.inputs['Roughness']); p.inputs['Metallic'].default_value=metal
    n=t('n','Non-Color'); b=N.new('ShaderNodeBump'); g=N.new('ShaderNodeRGBToBW'); L.new(d.outputs[0],g.inputs[0]); L.new(g.outputs[0],b.inputs['Height']); b.inputs['Strength'].default_value=.35*nk; b.inputs['Distance'].default_value=.002; L.new(b.outputs[0],p.inputs['Normal']); return m

def disbukey(o,agirlik,dz=.02,pay=1.0):
    """Yatay kesitlerde çukurları doldurur: kumaş sırt oluğuna ya da kalça arasına girmez"""
    P=np.array([v.co[:] for v in o.data.vertices]); Y=P.copy(); cy=P[:,1].mean()
    for i,p in enumerate(P):
        w=agirlik(p)
        if w<=0: continue
        S=P[abs(P[:,2]-p[2])<dz][:,:2]-[0,cy]; d=p[:2]-[0,cy]; r=np.hypot(*d); d/=r; t=np.array([-d[1],d[0]])
        a=S@d; b=S@t; S_=S[a>0]; a=a[a>0]; b=b if len(b)==len(a) else (S_@t); ang=np.linspace(-1.1,1.1,45); h=min(np.max(S_@(d*math.cos(x)+t*math.sin(x)))/math.cos(x) for x in ang if abs(x)<1.2)
        Y[i,:2]=p[:2]+d*max(0,h*pay-r)*w
    for v,q in zip(o.data.vertices,Y): v.co=q
