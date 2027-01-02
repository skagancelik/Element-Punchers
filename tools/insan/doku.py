# Pişmiş yaprakları ve saç karolarını oyun dokusuna çevirir
import sys, numpy as np; from PIL import Image, ImageFilter
ID=sys.argv[1]; D='/root/.config/blender/5.3/extensions/.user/user_default/mpfb/data/'; A='/tmp/mh/is/na_%s.png'
r=Image.open(A%'renk').convert('RGB'); o=np.array(Image.open(A%'orm').convert('RGB')); g=np.array(Image.open(A%'golge').convert('L')); k=Image.open(A%'kab').convert('RGB')
# dişler: araları kara çizgi gibi durmasın, parlak ve açık olsun
import json; from PIL import ImageDraw
dm=Image.new('L',r.size,0); dd=ImageDraw.Draw(dm); [dd.polygon([(u*r.size[0],(1-v)*r.size[1]) for u,v in p],fill=255,outline=255) for p in json.load(open('/tmp/mh/is/na_dis.json'))]
m=(np.array(dm.filter(ImageFilter.MaxFilter(5)))>0); rr=np.array(r).astype(float); q=rr[m]; L_=q.mean(1,keepdims=True); ac=(q.max(1)-q.min(1)<60)[:,None]   # diş ile diş eti ayrımı
rr[m]=np.where(ac,np.array([214,204,184])*np.clip(.62+.38*L_/190,0,1.08),q); r=Image.fromarray(np.clip(rr,0,255).astype(np.uint8)); g=g.copy(); g[m]=150+g[m]*.4; o=o.copy(); o[m,1]=70; o[m,2]=0
r.save(f'/tmp/mh/is/{ID}_renk.webp',quality=86,method=6)
K=np.array(k).astype(np.int16); K[K[...,2]<150]=(128,128,255); Image.fromarray(K.astype(np.uint8)).save(f'/tmp/mh/is/{ID}_kab.webp',quality=90,method=6)
o[...,0]=np.array(Image.fromarray(g).filter(ImageFilter.GaussianBlur(1.2))); Image.fromarray(o).resize((1024,1024),Image.LANCZOS).save(f'/tmp/mh/is/{ID}_orm.webp',quality=84,method=6)
T=np.zeros((1024,1024,4),np.uint8)
def koy(im,x,y,w,h,ton=None,guc=1):
    a=np.array(im.convert('RGBA').resize((w,h),Image.LANCZOS)).astype(float)
    if ton: L=a[...,:3].mean(-1); m=L[a[...,3]>60]; a[...,:3]=np.clip(L/ (np.percentile(m,92)+1e-3),0,1)[...,None]*255 if ton=='olc' else 255
    if ton=='duz': a[...,3]=np.clip(a[...,3]*guc,0,255)
    T[y:y+h,x:x+w]=a
koy(Image.open('/tmp/mh/is/sactel.png'),0,0,512,1024); koy(Image.open(D+'hair/short04/short04_diffuse.png'),512,0,512,512,'olc')
koy(Image.open(D+'eyebrows/eyebrow001/eyebrow001.png'),512,768,256,256,'duz',2.2); koy(Image.open(D+'eyelashes/eyelashes01/eyelashes01.png'),768,768,256,256,'duz')
T[...,1]=T[...,2]=T[...,0]; Image.fromarray(T).save(f'/tmp/mh/is/{ID}_sac.webp',quality=84,method=6,exact=True)
b=Image.new('RGB',(1024,1024),(90,90,120)); q=Image.fromarray(T); b.paste(q,(0,0),q); b.save('/tmp/s/sactex.jpg')
