# Saç: saçlı deriden çıkan, uca doğru incelen perçem kartları + ten tonu
import sys; sys.path.insert(0,'/tmp/mh/is')
from insan import *; from dikis import *
import bmesh, random, numpy as np
from mathutils import Vector as V, noise
bpy.ops.wm.open_mainfile(filepath='/tmp/mh/is/na7.blend'); O=bpy.data.objects
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(c-a))))
random.seed(7); rig=[o for o in O if o.type=='ARMATURE'][0]; H0=rig.matrix_world@rig.data.bones['head'].head_local
b=[o for o in O if o.type=='MESH' and 'helper-tights' in o.vertex_groups][0]; alt=[o for o in O if 'short04' in o.name][0]
dg=bpy.context.evaluated_depsgraph_get(); ev=alt.evaluated_get(dg); me=ev.data; mw=alt.matrix_world
merk=V((0,H0.y+.01,H0.z+.085)); print('kafa',H0,merk)
F=[(mw@f.center,(mw.to_3x3()@f.normal).normalized(),f.area) for f in me.polygons]; F=[f for f in F if (f[0]-merk).dot(f[1])>0]
ust=max(f[0].z for f in F); print('ust',ust)
# tel dokusu: u enine, v boyuna; alfa uçta tellere ayrılır
W,Hh=512,1024; rng=np.random.default_rng(3); A=np.zeros((Hh,W)); T=np.zeros((Hh,W)); xs=np.arange(W)
for i in range(105):
    x0=rng.uniform(.04,.96); kk=int(rng.uniform(0,.13)*Hh); uz=rng.uniform(.55,1)*(1-.35*abs(x0-.5)*2); kal=rng.uniform(1.8,4.2); ton=rng.uniform(.45,1); eg=rng.uniform(-.05,.05)
    for r in range(kk,int(uz*Hh)):
        v=r/Hh; x=(.5+(x0-.5)*(1-.55*v**1.6)+eg*v*v)*W; g=kal*(1-(v/uz)**4)+.3; a=max(0,int(x-g)); c=min(W,int(x+g)+1); A[r,a:c]=1; T[r,a:c]=ton*(1-.35*np.abs((np.arange(a,c)-x)/g))
im=bpy.data.images.new('sactel',W,Hh,alpha=True); px=np.zeros((Hh,W,4),np.float32); px[...,0]=px[...,1]=px[...,2]=T; px[...,3]=A; im.pixels.foreach_set(px.ravel()); im.filepath_raw='/tmp/mh/is/sactel.png'; im.file_format='PNG'; im.save(); im.pack()
bm=bmesh.new(); uv=bm.loops.layers.uv.new('UVMap'); col=bm.loops.layers.color.new('ton')
def tutam(p,n,yon,boy,en,kiv,ton):
    S=5; t=yon.cross(n); t=(t if t.length>1e-4 else n.orthogonal()).normalized(); P_=p-n*.009; d=(n*.55+yon*.6).normalized(); hat=[]
    for i in range(S+1):
        v=i/S; w=en*(.3+.7*min(1,v*3.2))*(1-.55*v**1.7)*(.8+.4*math.sin(min(1,v*2.2)*math.pi/2)*.5); q=(d.cross(t)).normalized()
        hat.append([bm.verts.new(P_+t*(w*(j-1))+q*(-.28*w*(1-abs(j-1)))*(-1 if q.dot(n)>0 else 1)) for j in range(3)])
        d=(d+(yon*.28+kiv*.14)*(1 if v<.7 else .4)).normalized(); P_=P_+d*boy/S
    for i in range(S):
        for j in range(2):
            f=bm.faces.new((hat[i][j],hat[i][j+1],hat[i+1][j+1],hat[i+1][j])); f.smooth=True
            for l,(a,c) in zip(f.loops,((j,i),(j+1,i),(j+1,i+1),(j,i+1))): l[uv].uv=(a/2,c/S*.985+.005); l[col]=(ton,ton,ton,1)
al=[f[2] for f in F]; kok=[]
for _ in range(26000):
    c,n,a=random.choices(F,weights=al)[0]; c=c+V([random.uniform(-.006,.006) for _ in range(3)])
    if c.y<merk.y-.02 and c.z<H0.z+.038: continue   # favori kısa kalır
    if c.y<merk.y-.07 and c.z<ust-.075: continue     # alna düşen tek tutam
    if all((c-q).length>.0066 for q,_ in kok): kok.append((c,n))
print('tutam',len(kok))
for c,n in kok:
    h=ss(H0.z+.02,ust-.02,c.z); on=ss(merk.y,merk.y-.09,c.y); ark=ss(merk.y,merk.y+.09,c.y); yan=V((c.x,0,0)).normalized() if abs(c.x)>.01 else V((0,0,0))
    gur=V((noise.noise(c*22),noise.noise(c*22+V((9,0,0))),noise.noise(c*22+V((0,9,0)))))
    k_=noise.noise(c*17+V((3,3,3))); ileri=on*h*(1 if k_>.02 else 0)   # öndeki bazı perçemler alna döner
    yon=(V((0,.75+.1*ark,-.42-.25*ark))*(1-h)+V((0,.62-.15*on,.62))*h+yan*(.30*h+.12)+gur*.62+V((.35*(1 if c.x>-.01 else -.6),-1.15,-.15))*ileri).normalized()
    boy=(.036+.046*h+.014*on*h)*random.uniform(.7,1.3); tutam(c,n,yon,boy,.0056*(.8+.5*h)*random.uniform(.8,1.25),gur*.8+V((0,.25*h*(1-ileri),-.35*(1-h)-.9*ileri)),random.uniform(.66,1.12))
for _ in range(300): # aralara ince, dağınık teller
    c,n=random.choice(kok); h=ss(H0.z+.02,ust-.02,c.z); on=ss(merk.y,merk.y-.09,c.y); yan=V((c.x,0,0)).normalized() if abs(c.x)>.01 else V((0,0,0)); gur=V([random.uniform(-1,1) for _ in range(3)])*.55
    yon=(V((0,.6,-.45))*(1-h)+V((0,.6-.2*on,.6))*h+yan*(.35*h+.1)+gur).normalized(); tutam(c,n,yon,(.026+.045*h)*random.uniform(.7,1.3),.0024,gur+V((0,0,-.5*(1-h))),random.uniform(.8,1.2))
m2=bpy.data.meshes.new('sac'); bm.to_mesh(m2); s=O.new('sac',m2); bpy.context.scene.collection.objects.link(s)
m=bpy.data.materials.new('sacM'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']; i=N.new('ShaderNodeTexImage'); i.image=im; a=N.new('ShaderNodeAttribute'); a.attribute_name='ton'; u=N.new('ShaderNodeUVMap'); u.uv_map='UVMap'; L.new(u.outputs[0],i.inputs[0]); sx=N.new('ShaderNodeSeparateXYZ'); L.new(u.outputs[0],sx.inputs[0])
r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.10,.038,.008,1); r.color_ramp.elements[1].color=(.86,.52,.15,1); r.color_ramp.elements[1].position=.95
k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; L.new(i.outputs[0],k.inputs[0]); L.new(a.outputs['Fac'],k.inputs[1]); g=N.new('ShaderNodeMapRange'); g.inputs[3].default_value=.35; g.inputs[4].default_value=1; g.inputs[2].default_value=.45; L.new(sx.outputs[1],g.inputs[0]); k2=N.new('ShaderNodeMath'); k2.operation='MULTIPLY'; L.new(k.outputs[0],k2.inputs[0]); L.new(g.outputs[0],k2.inputs[1]); L.new(k2.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color']); L.new(i.outputs[1],p.inputs['Alpha']); p.inputs['Roughness'].default_value=.42; s.data.materials.append(m)
# alttaki kısa saç dip rengi, kaşlar koyu kumral, ten bronz
def boya(o,renk,k=1):
    for sl in o.data.materials:
        t=sl.node_tree; pr=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0]; ln=pr.inputs['Base Color'].links
        x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=k; x.inputs[7].default_value=(*renk,1)
        if ln: t.links.new(ln[0].from_socket,x.inputs[6])
        t.links.new(x.outputs[2],pr.inputs['Base Color']); yield pr
for pr in boya(b,(.80,.56,.41)): pr.inputs['Roughness'].default_value=.52
for sl in alt.data.materials:
    t=sl.node_tree; pr=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0]
    for l in list(pr.inputs['Base Color'].links): t.links.remove(l)
    pr.inputs['Base Color'].default_value=(.20,.10,.03,1); pr.inputs['Roughness'].default_value=.7
for o in O:
    if 'eyebrow' in o.name:
        for sl in o.data.materials:
            t=sl.node_tree; pr=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0]
            for l in list(pr.inputs['Base Color'].links): t.links.remove(l)
            pr.inputs['Base Color'].default_value=(.14,.065,.02,1)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/mh/is/na8.blend')
isik(); z=H0
if len(sys.argv)<2: cek('m0',(1.2,-4.6,1.3),(0,0,.95),560,900,80); cek('m2',(-2.5,3.8,1.4),(0,0,.95),560,900,80)
cek('m3',(.5,-1.2,1.85),(0,0,1.76),560,720,75); cek('m4',(1.3,-.15,1.85),(0,0,1.76),560,720,75)
