"""Üretilmiş manzara, zemin, seyirci ve eşya görsellerini oyunun okuduğu js/mekan/<ad>.js dosyalarına çevirir.
Kullanım: python3 tools/mekan.py <görsel klasörü>
Klasörde her mekan için <ad>.png (manzara), z-<ad>.png (zemin), s-<ad>-1.png ve s-<ad>-2.png (seyirci),
varsa p-<ad>.png (eşya) bulunur. Adımlar docs/mekanlar.md içinde."""
import base64, io, json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'js' / 'mekan'
CW, CH, PAY = 256, 512, 6  # seyirci hücresi ve alttaki boşluk


def uri(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def cutouts(path, small, rows=1):
    """Saydam yapraktaki parçaları ayırır, kenarı temizler, saydam bölgeye komşu rengi yayar."""
    a = np.array(Image.open(path).convert('RGBA')); al = a[..., 3]
    lab, n = nd.label(nd.binary_dilation(nd.binary_opening(al[::2, ::2] > 140), iterations=2)); out = []
    A = nd.sum(lab > 0, lab, range(1, n + 1)); C = np.array(nd.center_of_mass(lab > 0, lab, range(1, n + 1))); tall = np.array([q[0].stop - q[0].start for q in nd.find_objects(lab)]); ok = (A > small / 4) & (tall > 0.3 * lab.shape[0] / rows); big = np.nonzero(ok)[0]
    for i in range(n):  # çanta askısı gibi kopuk parçalar en yakın figüre katılır
        if not ok[i] and A[i] > 60: lab[lab == i + 1] = big[np.argmin(((C[big] - C[i]) ** 2).sum(1))] + 1
    for i, s in enumerate(nd.find_objects(lab)):
        if s is None or not ok[i]: continue
        y0, y1, x0, x1 = s[0].start * 2, s[0].stop * 2, s[1].start * 2, s[1].stop * 2; c = a[y0:y1, x0:x1].copy()
        own = np.kron(lab[s] == i + 1, np.ones((2, 2), bool))[:c.shape[0], :c.shape[1]]
        m = np.clip((c[..., 3].astype(np.float32) - 110) / 125, 0, 1) * own; far = nd.distance_transform_edt(m < 0.95, return_distances=False, return_indices=True)
        c[..., :3] = c[far[0], far[1], :3]; c[..., 3] = (m * 255).astype(np.uint8); out.append((y0, x0, Image.fromarray(c)))
    return out


def shrink(im, w, h):
    """Renk ve saydamlığı ayrı küçültür, kenarda koyu çizgi kalmaz."""
    r, g, b, al = im.split(); rgb = Image.merge('RGB', (r, g, b)).resize((w, h), Image.LANCZOS)
    rgb.putalpha(al.resize((w, h), Image.LANCZOS)); return rgb


def crowd(ad):
    sheet = Image.new('RGBA', (CW * 16, CH * 2))
    for n in (1, 2):
        L = cutouts(SRC / f's-{ad}-{n}.png', 6000, 2); mid = 1080
        for row in (0, 1):
            R = sorted((q for q in L if (q[0] + q[2].height / 2 > mid) == bool(row)), key=lambda q: q[1])
            assert len(R) >= 8, (ad, n, row, len(R)); R = R[:8]; k = (CH - PAY - 4) / 1090
            for i, (_, _, im) in enumerate(R):
                al = np.array(im)[..., 3]; feet = np.nonzero(al[int(al.shape[0] * 0.93):].max(0) > 120)[0]; fx = (feet[0] + feet[-1]) / 2 * k
                p = shrink(im, max(1, round(im.width * k)), max(1, round(im.height * k))); x = int(round(min(max(CW / 2 - fx, 1), CW - 1 - p.width))) if p.width < CW - 2 else (CW - p.width) // 2
                cell = Image.new('RGBA', (CW, CH)); cell.paste(p, (x, CH - PAY - p.height)); sheet.paste(cell, (((n - 1) * 8 + i) * CW, row * CH))
    return sheet


def props(ad):
    f = SRC / f'p-{ad}.png'
    if not f.exists(): return None
    L = sorted(cutouts(f, 3000, 2), key=lambda q: q[1]); k = 0.5; P = [shrink(im, round(im.width * k), round(im.height * k)) for _, _, im in L]
    W = sum(p.width + 8 for p in P); H = max(p.height for p in P) + 4; W += -W % 4; H += -H % 4; s = Image.new('RGBA', (W, H)); x = 4; uv = []
    for p in P: s.paste(p, (x, H - 2 - p.height)); uv.append([x, H - 2 - p.height, p.width, p.height]); x += p.width + 8
    return dict(src=uri(s, 86), w=W, h=H, uv=uv)


def bleed(im):
    """Boş hücrelerin rengini komşusundan doldurur, uzaktan bakınca kenar kararmaz."""
    a = np.array(im); far = nd.distance_transform_edt(a[..., 3] < 8, return_distances=False, return_indices=True); a[..., :3] = a[far[0], far[1], :3]; return Image.fromarray(a)


def tile(path):
    """Karşılıklı kenarlardaki farkı içeri doğru dağıtır, döşeme dikişsiz olur."""
    a = np.array(Image.open(path).convert('RGB')).astype(np.float32); n = 64; f = np.linspace(0.5, 0, n)
    for ax in (0, 1):
        a = np.swapaxes(a, 0, ax); d = nd.gaussian_filter1d(a[-1] - a[0], 6, axis=0, mode='wrap')
        a[:n] += d[None] * f[:, None, None]; a[-n:] -= d[None] * f[::-1, None, None]; a = np.swapaxes(a, 0, ax)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


OUT.mkdir(exist_ok=True)
for i, ad in enumerate(['kapadokya', 'pamukkale', 'bogaz', 'efes']):
    D = dict(manzara=uri(Image.open(SRC / f'{ad}.png').convert('RGB'), 82), zemin=uri(tile(SRC / f'z-{ad}.png'), 70), seyirci=uri(bleed(crowd(ad)), 80), esya=props(ad))
    f = OUT / f'{ad}.js'; f.write_text(f'// tools/mekan.py üretti, elle değiştirme.\n(globalThis.EP = globalThis.EP || {{}}).mekan = Object.assign(EP.mekan || {{}}, {{ {i}: {json.dumps(D)} }});\n'); print(ad, f.stat().st_size // 1024, 'KB')
