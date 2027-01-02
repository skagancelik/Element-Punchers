"""Gerçekçi büst çizimlerinden seçim ekranı ve can çubuğu portrelerini üretir -> js/doku/portre.js
Kullanım: python3 tools/portre.py klasör   (klasörde H.png, He.png ... 4:5 büst, düz gri zemin). Zemin saydamlaştırılır."""
import base64, io, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

out = []
for ad in ['H', 'He', 'C', 'O', 'Ne', 'Na', 'Cl', 'Fe']:
    im = Image.open(os.path.join(sys.argv[1], ad + '.png')).convert('RGB'); a = np.asarray(im).astype(float)
    bg = np.median(np.concatenate([a[:60, :60].reshape(-1, 3), a[:60, -60:].reshape(-1, 3)]), axis=0); f = nd.gaussian_filter(a, (.8, .8, 0))
    d = np.abs(f - bg).max(2); duz = nd.gaussian_gradient_magnitude(a.mean(2), 1.5) + d * .2; lab, n = nd.label(d < 17); size = nd.sum(d < 17, lab, range(1, n + 1)); kenar = set(lab[0]) | set(lab[:, 0]) | set(lab[:, -1])
    zemin = np.isin(lab, [i for i in range(1, n + 1) if size[i - 1] > 300 and (i in kenar or size[i - 1] > 900 and nd.mean(duz, lab, i) < 2.2)]); uzak = nd.distance_transform_edt(~zemin)
    al = np.where(zemin, 0, np.clip((d - 8) / 34, 0, 1)); al = np.where(uzak > 7, 1, al); al = np.where(zemin & (nd.distance_transform_edt(zemin) < 4), np.clip((d - 8) / 34, 0, 1), al)
    k = np.maximum(al, .25)[..., None]; c = np.where(al[..., None] < 1, np.clip((a - bg * (1 - k)) / k, 0, 255), a)  # kenardaki gri zemin rengi ayıklanır
    im = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA').resize((480, 600), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=84, method=6)
    out.append("%s: 'data:image/webp;base64,%s'" % (ad, base64.b64encode(b.getvalue()).decode())); print(ad, len(b.getvalue()) // 1024, 'KB', bg)
    if len(sys.argv) > 2: q = Image.new('RGB', (480, 600), (150, 60, 90)); q.paste(im, mask=im.split()[3]); q.save(os.path.join(sys.argv[2], 'po_' + ad + '.jpg'))
open(os.path.join(os.path.dirname(__file__), '..', 'js', 'doku', 'portre.js'), 'w').write('(globalThis.EP = globalThis.EP || {}).portre = {\n  ' + ',\n  '.join(out) + ',\n};\n')
