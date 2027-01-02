# Pirit: gövde + atlet + pantolon + kemer. Sonuç na5.blend
import sys; sys.path.insert(0,'/tmp/mh/is')
from insan import *; from dikis import *; from pirit import Na
import numpy as np, time
C=dict(Na); C['makro']=dict(C['makro'],weight=.5); h=dict(C['hedef']); h['stomach-tone-incr']=1; C['hedef']=h
C['parca']=[p for p in Na['parca'] if p[1] not in('mindfront_tank_top_01','cortu_cargo_pants')]+[('clothes','elvs_male_athletic_tank1','Clothes')]
b,rig,P=kur(C)
# kol kasları 1 üstüne
for k in b.data.shape_keys.key_blocks:
    if any(s in k.name for s in('upperarm-muscle','upperarm-shoulder','lowerarm-muscle')): k.slider_max=2; k.value=1.55 if 'pectoral' not in k.name else 1.2
bpy.context.view_layer.update()
J={x.name:(rig.matrix_world@x.head_local) for x in rig.data.bones}; print({k:[round(a,3) for a in J[k]] for k in('pelvis','neck_01','head','upperarm_l','lowerarm_l','hand_l','thigh_l','calf_l','foot_l')})
bot=P['mindfront_shoes_biker_boots_male']; dg=bpy.context.evaluated_depsgraph_get()
print('bot',[round(f(v.co[i] for v in bot.evaluated_get(dg).data.vertices),3) for i in(0,1,2) for f in(min,max)])
bpy.ops.wm.save_as_mainfile(filepath='/tmp/mh/is/na5.blend')
