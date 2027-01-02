import sys; sys.path.insert(0,'/tmp/mh/is')
from insan import *; from dikis import *
import numpy as np, time, bmesh
bpy.ops.wm.open_mainfile(filepath='/tmp/mh/is/na5.blend')
O=bpy.data.objects; b=[o for o in O if o.type=='MESH' and 'helper-tights' in o.vertex_groups and len(o.data.vertices)>15000][0]
rig=[o for o in O if o.type=='ARMATURE'][0]; J={x.name:(rig.matrix_world@x.head_local) for x in rig.data.bones}
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(c-a))))
bot=[o for o in O if 'boots' in o.name][0]; atlet=[o for o in O if 'tank' in o.name][0]
def sil(o,f):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[x for x in bm.faces if f(x.calc_center_median())],context='FACES'); bm.to_mesh(o.data); bm.free()
def duz(o,mat):
    o.data.materials.clear(); o.data.materials.append(mat)
    for f in o.data.polygons: f.use_smooth=True
def kalin(o,k,of=1):
    m=o.modifiers.new('Kalin','SOLIDIFY'); m.thickness=k; m.offset=of; m.use_even_offset=False; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.remove(m); o.data=me
govde=kopya(b,'body'); temizle(govde,'carpisan'); carpis(govde); govde.hide_render=True
# pantolon
p=kopya(b,'helper-tights'); kes(p,lambda c:.31<c.z<1.13 and abs(c.x)<.45 and not(abs(c.x)>.27 and c.z>.9)); temizle(p,'pantolon'); bol(p); bol(p)
alt=min(v.co.z for v in p.data.vertices); print('alt',alt)
def cap(c): # bacak ekseninden uzaklaştırma: paça botun üstünde büzgülü, hemen üstü şişkin
    return .012+.046*ss(1.08,.86,c.z)*ss(alt+.02,alt+.16,c.z)+.026*ss(.64,.46,c.z)*ss(alt+.01,alt+.09,c.z)+.008*ss(alt+.05,alt,c.z)
# iç bacakta şişirme az: ağ toplanmasın
me=p.data; ns=[v.normal.copy() for v in me.vertices]
for v,n in zip(me.vertices,ns):
    ic=max(0,-n.x*(1 if v.co.x>0 else -1))*ss(.55,.85,v.co.z); v.co+=n*cap(v.co)*(1-.75*ic)
kumas(p,lambda c:1 if c.z>1.085 or c.z<alt+.03 else 0,kare=45,kutle=.35,bukul=1.2,gergi=12,buyut=.1)
duz(p,malzeme('bej','rough_linen',(.40,.335,.25),7,.95,nk=.45))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/mh/is/na6.blend')
