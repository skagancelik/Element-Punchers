"""Onaylanan karakter çizimlerinden seçim ekranı ve can çubuğu portrelerini keser -> js/doku/portre.js
Kullanım: python3 tools/portre.py klasör   (klasörde H.png, He.png ... tam boy çizimler)
Kutu: sol, üst, genişlik; hepsi resim genişliğine oran. Oran 4:5, zemin saydamlaştırılır."""
import base64, io, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

KUTU = {'H': (.33, .012, .40), 'He': (.33, 0, .42), 'C': (.28, 0, .46), 'O': (.30, 0, .40), 'Ne': (.31, .02, .42), 'Na': (.40, 0, .46), 'Cl': (.35, .012, .38), 'Fe': (.26, 0, .50)}


def renk(ad, a):
    """Zümrütün paltosu (Cl) ve piritin yeleği (Na) çizimde eski rengindedir. Işık ve gölge kalır, renk taşa göre değişir."""
    if ad not in ('Cl', 'Na'):
        return a
    q = a / 255; mx, mn = q.max(2), q.min(2); s = (mx - mn) / np.maximum(mx, .01); l = q @ [.3, .59, .11]; y, x = np.mgrid[:a.shape[0], :a.shape[1]]
    if ad == 'Cl':
        k = (q[..., 1] > q[..., 2] * 1.35) & (q[..., 0] > q[..., 2] * 1.25) & (q[..., 1] > q[..., 0] * .74) & (y > 150); T = [(0, .10, .07), (.03, .47, .30), (.62, .96, .80)]
    else:
        k = (s < np.where((x < 190) & (y > 380), .36, .24)) & (l > .36) & (y > 150) & ~((y > 528) & (x > 178) & (x < 345)) & ~((x > 385)); T = [(.16, .09, .02), (.69, .50, .20), (1, .93, .68)]
    m = nd.gaussian_filter(nd.binary_opening(nd.binary_closing(k, iterations=2), iterations=2).astype(float), 1)[..., None]
    t = np.clip(l / (.85 if ad == 'Cl' else 1), 0, 1); c = np.stack([np.interp(t, [0, .55 if ad == 'Cl' else .66, 1], [u[i] for u in T]) for i in range(3)], 2)
    return (q * (1 - m) + c * m) * 255


out = []
for ad, (x, y, w) in KUTU.items():
    im = Image.open(os.path.join(sys.argv[1], ad + '.png')).convert('RGB'); W = im.width
    im = im.crop([int(v * W) for v in (x, y, x + w, y + w * 1.25)]).resize((480, 600), Image.LANCZOS); a = np.asarray(im).astype(float)
    bg = np.median(a[:40, -50:].reshape(-1, 3), axis=0); d = np.abs(a - bg).max(2); tol = 14 if ad in ('He', 'O') else 24; lab, n = nd.label(d < tol)
    size = nd.sum(d < tol, lab, range(1, n + 1)); edge = set(lab[0]) | set(lab[:, 0]) | set(lab[:, -1])  # yalnız kenardan başlayan boşluk zemindir
    back = np.isin(lab, [i for i in range(1, n + 1) if size[i - 1] > 400 and i in edge])
    al = nd.gaussian_filter(nd.binary_erosion(~back, iterations=1).astype(float), .9)
    b = io.BytesIO(); Image.fromarray(np.dstack([renk(ad, a), al * 255]).astype(np.uint8), 'RGBA').save(b, 'WEBP', quality=84, method=6)
    out.append("%s: 'data:image/webp;base64,%s'" % (ad, base64.b64encode(b.getvalue()).decode())); print(ad, len(b.getvalue()) // 1024, 'KB')
open(os.path.join(os.path.dirname(__file__), '..', 'js', 'doku', 'portre.js'), 'w').write('(globalThis.EP = globalThis.EP || {}).portre = {\n  ' + ',\n  '.join(out) + ',\n};\n')
