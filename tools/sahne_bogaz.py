"""İstanbul Boğazı: Ortaköy koyu. Rıhtım, evler ve cami gerçek derinliğe yayılmış fotoğraf, deniz ve köprü üç boyutlu (js/mekanlar.js).
Kullanım: python3 tools/sahne_bogaz.py <kaynak klasörü>"""
import sys
import numpy as np, scipy.ndimage as nd
from sahne import *

K = pathlib.Path(sys.argv[1]); KAM = (4700, 2060, 807, 2.1); SU = -1.1  # deniz, rıhtımın bir metre altında
im = Image.open(K / 'bog-on.png').convert('RGBA'); a = np.asarray(im)[..., 3] / 255.0; h, w = a.shape; a = np.clip((a - 0.25) / 0.6, 0, 1); lab, n = nd.label(a > 0.4); al = nd.sum(a > 0.4, lab, range(1, n + 1)); a = a * (nd.binary_dilation(np.isin(lab, 1 + np.nonzero(al > 3000)[0]), iterations=3)); a[:, 2562:] = 0
Y, X = np.mgrid[0:h, 0:w]; alt = np.array([np.nonzero(a[:, x] > 0.5)[0].max() if (a[:, x] > 0.5).any() else 0 for x in range(w)]); son = np.nonzero(alt)[0].max(); alt[son:] = alt[son - 20]; alt = nd.gaussian_filter1d(nd.median_filter(alt, 41).astype(float), 12, mode='nearest')
D0 = (KAM[3] - SU) * KAM[0] / (alt - KAM[2]); print('su kenarı uzaklığı', D0[[0, 400, 900, 1500, 2500]].round(1)); yuk = alt[None] - Y; d = D0[None] + 6 * smooth(30, 62, yuk)
def m_(p): return p / KAM[0] * 80  # pikselden metreye, caminin uzaklığında
# cami: öndeki köşeden iki yana geri çekilen duvarlar, ortada kubbe, önde hünkar kasrı
kose = np.where(X < 1885, (1885 - X) * 0.9, (X - 1885) * 0.75); ana = (X > 1630) & (X < 2200) & (yuk > 60); d = np.where(ana, d + 6 + m_(kose), d); kb = (X > 1700) & (X < 2110) & (Y < 600); d = np.where(kb, D0[None] + 6 + 6 + m_(210) - np.sqrt(np.maximum(0, m_(205) ** 2 - m_(X - 1903) ** 2)) * 0.8, d)
on = (X > 1180) & (X < 1925) & (Y > 690) & (yuk > 60); d = np.where(on, D0[None] + 6 + 3.0 * smooth(1560, 1430, X) + 4.0 * smooth(1440, 1420, X) + 4 * smooth(1880, 1925, X), d)
for cx in (1391, 1586): d = np.where((np.abs(X - cx) < 46) & (Y < 725), D0[None] + 12 - np.sqrt(np.maximum(0, m_(40) ** 2 - m_(X - cx) ** 2)) * 1.5, d)
d = np.where((X < 1180) & (yuk > 60), d + 3 * smooth(60, 160, yuk), d); d = nd.median_filter(d[::2, ::2], 5).repeat(2, 0).repeat(2, 1); ag = dict(foto=foto(d, a > 0.05, KAM, 11000, tas=1000))
sys.argv = ['mekan', str(K)]; import mekan
u = np.asarray(Image.open(K / 'bog-uzak.png').convert('RGB')).astype(np.float32); yy = np.linspace(0, 1, len(u))[:, None, None]; g_ = u.mean(2, keepdims=True); u = g_ + (u - g_) * 0.72; u = mix(u, np.array([150, 128, 146], np.float32), 0.10 + 0.20 * smooth(0.40, 0.55, yy) * (yy < 0.592)); Image.fromarray(np.clip(u, 0, 255).astype(np.uint8)).save(K / 'uzak-hava.png'); D_ = mekan.view('uzak-hava')
D_.update(ag=ag, kam=KAM, foto=saydam(im, a), ucan=json.load(open(K / 'ucan-bogaz.json')), zemin=doku(K / 'rock_tile_floor_d.jpg', 1024, 84, (112, 112, 116)))
yaz('bogaz', 2, D_)
