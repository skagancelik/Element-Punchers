"""Boyanmış kalıp yaprağını oyunun okuyacağı dokuya çevirir.
Kullanım: python3 tools/doku.py boyanmis.png H kalip.png   ->  js/doku/H.js
          python3 tools/doku.py yuz.png H_yuz boyanmis.png   ->  js/doku/H_yuz.js (ten rengi gövde yaprağına eşitlenir)
Arka planı bulur, konturu kırpar ve renkleri dışa taşırır; böylece ağın kenarı arka plan rengine düşmez.
Resim, sayfa dosyadan açılınca da çalışsın diye betiğin içine gömülür."""
import base64, io, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, name = sys.argv[1:3]
face = name.endswith('_yuz')
im = Image.open(src).convert('RGB').resize((2048, 1024) if face else (3072, 1728), Image.LANCZOS)
a = np.asarray(im).astype(np.int16)
bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)]), axis=0)
flat = np.abs(a - bg).max(2) < 13
lab, n = nd.label(flat)
size = nd.sum(flat, lab, range(1, n + 1))
back = np.isin(lab, 1 + np.flatnonzero(size > 500))
if not face and len(sys.argv) > 3:  # küçük gri leke, kalıpta da boşsa arka plandır, değilse kumaşa aittir
    k = np.asarray(Image.open(sys.argv[3]).convert('RGB').resize((3072, 1728), Image.NEAREST)).astype(np.int16)
    back |= flat & (np.abs(k - k[2, 2]).max(2) < 4)
fg = nd.binary_erosion(~back, iterations=4)
if not face:  # gövdede kenarın açık renkli çizgisi de atılır, ince parçalar korunur
    deep = nd.binary_erosion(fg, iterations=4); deep[:, 2128:] = fg[:, 2128:]
    fg = np.where(nd.binary_dilation(deep, iterations=7), deep, fg)
idx = nd.distance_transform_edt(~fg, return_distances=False, return_indices=True)
out = a[idx[0], idx[1]].astype(np.uint8)
if face and len(sys.argv) > 3:
    ref = np.asarray(Image.open(sys.argv[3]).convert('RGB').resize((3840, 2160)))
    want = np.median(ref[680:712, 3105:3140].reshape(-1, 3), axis=0)  # önden yüz görünüşünde yanak
    have = np.median(out[480:560, 380:440].reshape(-1, 3), axis=0)
    print('ten', have, '->', want)
    out = np.clip(out * (want / have), 0, 255).astype(np.uint8)
buf = io.BytesIO(); Image.fromarray(out).save(buf, 'WEBP', quality=86, method=6)
path = os.path.join(os.path.dirname(__file__), '..', 'js', 'doku', name + '.js'); os.makedirs(os.path.dirname(path), exist_ok=True)
open(path, 'w').write("(globalThis.EP = globalThis.EP || {}).doku = Object.assign(EP.doku || {}, { %s: 'data:image/webp;base64,%s' });\n" % (name, base64.b64encode(buf.getvalue()).decode()))
print(name, len(buf.getvalue()) // 1024, 'KB')
