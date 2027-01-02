# İkon ve açılış görsellerini ikon/ikon.png dosyasından üretir: python3 ikon.py (Pillow ister)
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BG = (5, 6, 11); art = Image.open('ikon/ikon.png').convert('RGB')
IOS = 'ios/App/App/Assets.xcassets/'; RES = 'android/app/src/main/res/'

def placed(size, share, back):
    """Resmi tuvalin ortasına koyar, kenarlarını yumuşatır."""
    n = round(size * share); a = art.resize((n, n), Image.LANCZOS); m = Image.new('L', (n, n), 0); e = max(2, n // 14)
    ImageDraw.Draw(m).rectangle((e, e, n - e, n - e), fill=255); m = m.filter(ImageFilter.GaussianBlur(e / 2.2))
    back.paste(a, ((back.width - n) // 2, (back.height - n) // 2), m); return back

art.resize((1024, 1024), Image.LANCZOS).save(IOS + 'AppIcon.appiconset/AppIcon-512@2x.png')
art.resize((512, 512), Image.LANCZOS).save('ikon/play-512.png')
placed(2732, 0.3, Image.new('RGB', (2732, 2732), BG)).quantize(256).save(IOS + 'Splash.imageset/splash.png')
for d, k in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    p = f'{RES}mipmap-{d}/'; os.makedirs(p, exist_ok=True); n = int(108 * k); s = int(48 * k)
    fade = Image.blend(art.resize((n, n), Image.LANCZOS).filter(ImageFilter.GaussianBlur(n / 9)), Image.new('RGB', (n, n), BG), 0.45)
    placed(n, 0.86, fade).save(p + 'ic_launcher_foreground.png')
    plain = art.resize((s * 4, s * 4), Image.LANCZOS)
    for name, r in (('ic_launcher', 0.2), ('ic_launcher_round', 0.5)):
        m = Image.new('L', plain.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, s * 4 - 1, s * 4 - 1), int(s * 4 * r), fill=255)
        q = plain.convert('RGBA'); q.putalpha(m); q.resize((s, s), Image.LANCZOS).save(p + name + '.png')
