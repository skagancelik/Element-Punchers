# Tek yaprağa dizme ve pişirme: renk, pürüz+metal+gölge, kabartma
import sys; sys.path.insert(0,'/tmp/mh/is')
from insan import *; import numpy as np, bmesh, time
N_=2048
bpy.ops.wm.open_mainfile(filepath='/tmp/mh/is/na9a.blend'); O=bpy.data.objects; sc=bpy.context.scene
L={o.name[2:]:o for o in O if o.name.startswith('A_')}; Y={o.name[2:]:o for o in O if o.name.startswith('Y_')}
bpy.ops.object.select_all(action='DESELECT')
for o in L.values(): o.select_set(True); o.data.uv_layers[0].name='UVMap'; k=o.data.uv_layers.new(name='atlas'); o.data.uv_layers.active=k; k.active_render=True
bpy.context.view_layer.objects.active=L['govde']
def mod(m): bpy.ops.object.mode_set(mode=m)
mod('EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); mod('OBJECT')
OLC=dict(goz=1.5,dis=.8,atlet=.62,bot=.72,pantolon=.8,kemer=.8,toka=1,yelek=.85,sargi=1.,sargir=1.,govde=.85)
for i,(ad,o) in enumerate(L.items()):
    u=o.data.uv_layers['atlas'].data; A=np.array([x.uv[:] for x in u]); S=np.full(len(A),OLC[ad]); K=np.zeros(len(A))
    if ad=='govde':
        P=o.data.vertices; 
        for f in o.data.polygons:
            z=sum(P[v].co.z for v in f.vertices)/len(f.vertices); x=abs(sum(P[v].co.x for v in f.vertices)/len(f.vertices))
            if z>1.655 and x<.2:
                for l in f.loop_indices: S[l]=2.1; K[l]=1
    A=A*S[:,None]; A[:,0]+=i*10+K*5
    for x,a in zip(u,A): x.uv=a
mod('EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(udim_source='CLOSEST_UDIM',rotate=True,rotate_method='ANY',scale=True,margin_method='FRACTION',margin=.0016,shape_method='CONCAVE'); mod('OBJECT')
A=np.concatenate([[x.uv[:] for x in o.data.uv_layers['atlas'].data] for o in L.values()]); print('uv',A.min(0),A.max(0))
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=1; sc.cycles.use_denoising=False
im={k:bpy.data.images.new(k,N_,N_,float_buffer=False,is_data=k!='renk') for k in('renk','orm','kab','golge')}
hm=bpy.data.materials.new('hedef'); hm.use_nodes=True; tn=hm.node_tree.nodes.new('ShaderNodeTexImage'); hm.node_tree.nodes.active=tn
for o in L.values(): o.data.materials.clear(); o.data.materials.append(hm)
mats={m for o in Y.values() for m in o.data.materials}; eski={}
for m in mats: # ten gözeneği
    if m.name.startswith('Human.body'):
        t=m.node_tree; p=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0]; c=t.nodes.new('ShaderNodeTexCoord'); v=t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=620; t.links.new(c.outputs['Object'],v.inputs['Vector']); nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=90; t.links.new(c.outputs['Object'],nz.inputs['Vector']); d=[n for n in t.nodes if n.name=='DiffuseTexture'][0]; bw=t.nodes.new('ShaderNodeRGBToBW'); t.links.new(d.outputs[0],bw.inputs[0])
        a=t.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.5; t.links.new(v.outputs['Distance'],a.inputs[0]); a2=t.nodes.new('ShaderNodeMath'); a2.operation='MULTIPLY_ADD'; a2.inputs[1].default_value=3.; t.links.new(bw.outputs[0],a2.inputs[0]); t.links.new(nz.outputs[0],a2.inputs[2]); t.links.new(a2.outputs[0],a.inputs[2]); b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.16; b.inputs['Distance'].default_value=.0012; t.links.new(a.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],p.inputs['Normal'])
        # kas ve gözenek kabartması (MakeHuman UV'siyle çizilmiş CC0 harita)
        um=t.nodes.new('ShaderNodeUVMap'); um.uv_map=Y['govde'].data.uv_layers[0].name; ni=t.nodes.new('ShaderNodeTexImage'); ni.image=bpy.data.images.load('/root/.config/blender/5.3/extensions/.user/user_default/mpfb/data/skins/mindfront_skin_male_african_middleage/skin_male_african_middleage_NRM.png',check_existing=True); ni.image.colorspace_settings.name='Non-Color'; t.links.new(um.outputs[0],ni.inputs[0]); nm=t.nodes.new('ShaderNodeNormalMap'); nm.uv_map=um.uv_map; nm.inputs['Strength'].default_value=.9; t.links.new(ni.outputs[0],nm.inputs['Color']); t.links.new(nm.outputs[0],b.inputs['Normal'])
        # sakal gölgesi
        q=Y['govde'].data; zg=np.mean([v.co.z for v in Y['goz'].data.vertices]); G_=q.attributes.new('sakal','FLOAT','POINT'); ss=lambda a,c,x:(lambda s:s*s*(3-2*s))(np.clip((x-a)/(c-a),0,1)); X=np.array([v.co[:] for v in q.vertices]); ax=np.abs(X[:,0]); yg=np.min(X[(np.abs(X[:,2]-zg)<.02)&(ax<.1),1])
        ust=zg-.052+.045*ss(.05,.066,ax); M_=ss(0,-.014,X[:,2]-ust)*ss(zg-.155,zg-.125,X[:,2])*ss(yg+.135,yg+.10,X[:,1]); dud=((ax/.029)**2+((X[:,2]-(zg-.074))/.0105)**2); M_*=ss(.8,1.5,dud); M_[X[:,2]<1.5]=0; G_.data.foreach_set('value',M_.astype(np.float32)); print('sakal',int((M_>.5).sum()),zg)
        at=t.nodes.new('ShaderNodeAttribute'); at.attribute_name='sakal'; v2=t.nodes.new('ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value=780; t.links.new(c.outputs['Object'],v2.inputs['Vector']); r2=t.nodes.new('ShaderNodeMapRange'); r2.inputs[1].default_value=.15; r2.inputs[2].default_value=.5; r2.inputs[3].default_value=.78; r2.inputs[4].default_value=.22; t.links.new(v2.outputs['Distance'],r2.inputs[0]); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; t.links.new(at.outputs['Fac'],mu.inputs[0]); t.links.new(r2.outputs[0],mu.inputs[1])
        bc=p.inputs['Base Color'].links[0].from_socket; hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.88; t.links.new(bc,hs.inputs['Color']); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; t.links.new(mu.outputs[0],mx.inputs[0]); t.links.new(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(.11,.065,.04,1); t.links.new(mx.outputs[2],p.inputs['Base Color'])
def yon(kip):
    for m in mats:
        t=m.node_tree; out=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0]; p=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0]
        if m not in eski: eski[m]=out.inputs[0].links[0].from_socket
        if kip is None: t.links.new(eski[m],out.inputs[0]); continue
        e=t.nodes.new('ShaderNodeEmission')
        def al(ad,hd):
            if p.inputs[ad].links: t.links.new(p.inputs[ad].links[0].from_socket,hd)
            else:
                v=p.inputs[ad].default_value; hd.default_value=v if not hasattr(hd.default_value,'__len__') or hasattr(v,'__len__') else (v,v,v,1)
        if kip=='renk': al('Base Color',e.inputs[0])
        else:
            c=t.nodes.new('ShaderNodeCombineColor'); al('Roughness',c.inputs[1]); al('Metallic',c.inputs[2]); t.links.new(c.outputs[0],e.inputs[0])
        t.links.new(e.outputs[0],out.inputs[0])
for o in O: o.hide_render=True
PAY=dict(pantolon=.012,yelek=.006,sargi=.004,sargir=.004,atlet=.006,bot=.004,kemer=.004,toka=.003,govde=.002,goz=.002,dis=.002)
for kip,tip,orn in(('renk','EMIT',1),('orm','EMIT',1),('kab','NORMAL',1),('golge','AO',24)):
    t=time.time(); yon(kip if tip=='EMIT' else None); tn.image=im[kip]; sc.cycles.samples=orn
    if kip=='golge':
        w=sc.world or bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.25
    ilk=True
    for ad,o in L.items():
        for y in Y.values(): y.hide_render=(y is not Y[ad]) if kip!='golge' else False
        o.hide_render=False; bpy.ops.object.select_all(action='DESELECT'); Y[ad].hide_select=False; Y[ad].select_set(True); o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type=tip,use_selected_to_active=True,cage_extrusion=PAY[ad],max_ray_distance=PAY[ad]*2.5,margin=8,use_clear=ilk,normal_space='TANGENT'); ilk=False; o.hide_render=True
    im[kip].filepath_raw=f'/tmp/mh/is/na_{kip}.png'; im[kip].file_format='PNG'; im[kip].save(); print(kip,round(time.time()-t,1))
import json; o=L['dis']; u=o.data.uv_layers['atlas'].data; json.dump([[u[l].uv[:] for l in f.loop_indices] for f in o.data.polygons],open('/tmp/mh/is/na_dis.json','w'))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/mh/is/na10.blend')
