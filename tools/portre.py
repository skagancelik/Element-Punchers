"""Onaylanan karakter çizimlerinden seçim ekranı ve can çubuğu portrelerini keser -> js/doku/portre.js
Kullanım: python3 tools/portre.py klasör   (klasörde H.png, He.png ... tam boy çizimler)
Kutu: sol, üst, genişlik; hepsi resim genişliğine oran. Oran 4:5, zemin saydamlaştırılır."""
import base64, io, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

KUTU = {'H': (.33, .012, .40), 'He': (.33, 0, .42), 'C': (.28, 0, .46), 'O': (.30, 0, .40), 'Ne': (.31, .02, .42), 'Na': (.40, 0, .46), 'Cl': (.35, .012, .38), 'Fe': (.26, 0, .50)}
out = []
for ad, (x, y, w) in KUTU.items():
    im = Image.open(os.path.join(sys.argv[1], ad + '.png')).convert('RGB'); W = im.width
    im = im.crop([int(v * W) for v in (x, y, x + w, y + w * 1.25)]).resize((480, 600), Image.LANCZOS); a = np.asarray(im).astype(float)
    bg = np.median(a[:40, -50:].reshape(-1, 3), axis=0); d = np.abs(a - bg).max(2); tol = 14 if ad in ('He', 'O') else 24; lab, n = nd.label(d < tol)
    size = nd.sum(d < tol, lab, range(1, n + 1)); edge = set(lab[0]) | set(lab[:, 0]) | set(lab[:, -1])  # yalnız kenardan başlayan boşluk zemindir
    back = np.isin(lab, [i for i in range(1, n + 1) if size[i - 1] > 400 and i in edge])
    al = nd.gaussian_filter(nd.binary_erosion(~back, iterations=1).astype(float), .9)
    b = io.BytesIO(); Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8), 'RGBA').save(b, 'WEBP', quality=84, method=6)
    out.append("%s: 'data:image/webp;base64,%s'" % (ad, base64.b64encode(b.getvalue()).decode())); print(ad, len(b.getvalue()) // 1024, 'KB')
open(os.path.join(os.path.dirname(__file__), '..', 'js', 'doku', 'portre.js'), 'w').write('(globalThis.EP = globalThis.EP || {}).portre = {\n  ' + ',\n  '.join(out) + ',\n};\n')
