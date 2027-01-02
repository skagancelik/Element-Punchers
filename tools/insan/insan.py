# MakeHuman tabanından dövüşçü kurar (bpy). Ayarlar karakter sözlüğünden gelir.
import bpy,addon_utils,os,glob,math,sys,logging
from mathutils import Vector
addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
from bl_ext.user_default.mpfb.services import HumanService as H, TargetService as T, LocationService as L
DATA=L.get_user_data(); MP=L.get_mpfb_data()
def yol(tur,ad,uz):
    f=glob.glob(f'{DATA}/{tur}/{ad}/*.{uz}'); assert f,(tur,ad,uz); return sorted(f)[0]
def hedef(b,ad,v):
    f=glob.glob(f'{MP}/targets/*/{ad}.target.gz')+glob.glob(f'/tmp/mh/fu/targets/faceunits/{ad}.target'); assert f,ad
    return T.load_target(b,f[0],weight=v,name=ad)
def kur(C):
    bpy.ops.wm.read_factory_settings(use_empty=True) if False else None
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    m=T.get_default_macro_info_dict(); m.update(C['makro']); m['race']=C.get('irk',{'caucasian':1,'asian':0,'african':0})
    b=H.create_human(macro_detail_dict=m,detailed_helpers=True,extra_vertex_groups=True)
    for k,v in C.get('hedef',{}).items():
        if k.startswith('*'): hedef(b,'l'+k[1:],v); hedef(b,'r'+k[1:],v)
        else: hedef(b,k,v)
    H.set_character_skin(yol('skins',C['ten'],'mhmat'),b,skin_type='GAMEENGINE')
    rig=H.add_builtin_rig(b,C.get('rig','game_engine'))
    P={}
    for tur,ad,tip in C['parca']:
        o=H.add_mhclo_asset(yol(tur,ad,'mhclo'),b,asset_type=tip,subdiv_levels=0,material_type='MAKESKIN'); P[ad]=o
    return b,rig,P
def isik():
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=True; s.cycles.device='CPU'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.4,.5,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
    for p,e,c,z in [((2.2,-3,3),170,(1,.9,.8),1),((-3,-1.5,2),60,(.7,.8,1),2),((-1,3,3),150,(1,.85,.7),1)]:
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=z; o=bpy.data.objects.new('l',l); o.location=p; s.collection.objects.link(o); o.rotation_euler=(Vector((0,0,1.3))-Vector(p)).to_track_quat('-Z','Y').to_euler()
def cek(ad,poz,hed,w=640,h=800,lens=60):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); o.location=poz; o.rotation_euler=(Vector(hed)-Vector(poz)).to_track_quat('-Z','Y').to_euler(); s.camera=o
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.image_settings.file_format='JPEG'; s.render.filepath=f'/tmp/s/{ad}.jpg'; bpy.ops.render.render(write_still=True)
