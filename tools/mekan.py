"""Üretilmiş manzara, zemin, seyirci ve eşya görsellerini oyunun okuduğu js/mekan/<ad>.js dosyalarına çevirir.
Kullanım: python3 tools/mekan.py <görsel klasörü>
Klasörde her mekan için <ad>.png (manzara), z-<ad>.png (zemin), s-<ad>-1.png ve s-<ad>-2.png (seyirci),
varsa p-<ad>.png (eşya) ve u-<ad>.png (balon, paraşüt, tekne) bulunur. Adımlar docs/mekanlar.md içinde."""
import base64, io, json, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'js' / 'mekan'
CW, CH, PAY = 256, 512, 6  # seyirci hücresi ve alttaki boşluk


def uri(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def cutouts(path, small, rows=1, want=0):
    """Saydam yapraktaki parçaları ayırır, kenarı temizler, saydam bölgeye komşu rengi yayar."""
    a = np.array(Image.open(path).convert('RGBA')); al = a[..., 3]
    for _ in range(8 if want else 0):  # birbirine değen iki figürü en ince yerinden ayırır
        m = al[::2, ::2] > 140; q, _n = nd.label(nd.binary_dilation(nd.binary_opening(m), iterations=2)); B = [o for o in nd.find_objects(q) if o[0].stop - o[0].start > 0.3 * q.shape[0] / rows]
        if len(B) >= want: break
        h = [o[0].stop - o[0].start for o in B]; w = [o[1].stop - o[1].start for o in B]; ax = 0 if max(h) > 1.4 * np.median(h) else 1; o = B[int(np.argmax(h if ax == 0 else w))]
        v = m[o].sum(1 - ax); c = len(v) // 3 + int(np.argmin(v[len(v) // 3:-(len(v) // 3)])); c = 2 * (o[ax].start + c); r = [slice(o[0].start * 2, o[0].stop * 2), slice(o[1].start * 2, o[1].stop * 2)]; r[ax] = slice(c - 6, c + 6); al[tuple(r)] = 0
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
    """16 kişi, üç sıra: sağa bakan sakin, sağa bakan coşkulu, karşıya bakan sakin. Sola bakış oyunda aynalanır."""
    sheet = Image.new('RGBA', (CW * 16, CH * 3))
    for n in (1, 2):
        L = sorted(cutouts(SRC / f's-{ad}-{n}.png', 6000, 3, 24), key=lambda q: q[0] + q[2].height); assert len(L) == 24, (ad, n, len(L))
        rows = [sorted(L[r * 8:r * 8 + 8], key=lambda q: q[1]) for r in range(3)]; H = [np.array([q[2].height for q in R]) for R in rows]
        k0 = min(440 / np.percentile(H[0], 80), (CH - PAY - 4) / max(H[0].max(), H[1].max())); K = [k0, k0, k0 * H[0].mean() / H[2].mean()]
        for row, R in enumerate(rows):
            for i, (_, _, im) in enumerate(R):
                k = min(K[row], (CW - 2) / im.width); al = np.array(im)[..., 3]; feet = np.nonzero(al[int(al.shape[0] * 0.93):].max(0) > 120)[0]; fx = (feet[0] + feet[-1]) / 2 * k
                p = shrink(im, max(1, round(im.width * k)), max(1, round(im.height * k))); x = int(round(min(max(CW / 2 - fx, 1), CW - 1 - p.width)))
                cell = Image.new('RGBA', (CW, CH)); cell.paste(p, (max(0, x), CH - PAY - p.height)); sheet.paste(cell, (((n - 1) * 8 + i) * CW, row * CH))
    return sheet


def spans(v, gap):
    """Dolu aralıkları bulur, gap pikselden dar boşlukları yok sayar."""
    z = np.nonzero(v)[0]; c = np.nonzero(np.diff(z) > gap)[0]; return list(zip(z[np.r_[0, c + 1]], z[np.r_[c, len(z) - 1]] + 1))


def flyers(ad):
    """Hareket eden parçalar: balon, yamaç paraşütü, tekne. u-<ad>.png içinde satır satır durur."""
    f = SRC / f'u-{ad}.png'
    if not f.exists(): return None
    im = Image.open(f).convert('RGBA'); al = np.array(im)[..., 3] > 24; P = []
    for y0, y1 in spans(al.sum(1) > 2, 14):
        for x0, x1 in spans(al[y0:y1].sum(0) > 1, 14):
            if (x1 - x0) * (y1 - y0) < 20000: continue
            c = bleed(im.crop((x0, y0, x1, y1))); k = min(1, 0.62 if ad == 'kapadokya' else 0.75); P.append(shrink(c, round(c.width * k), round(c.height * k)))
    X, Y, uv, h = 4, 4, [], 0
    for p in P:
        if X + p.width + 4 > 2048: X, Y, h = 4, Y + h + 8, 0
        uv.append([X, Y, p.width, p.height]); X += p.width + 8; h = max(h, p.height)
    W, H = 2048, Y + h + 4; H += -H % 4; s = Image.new('RGBA', (W, H))
    for p, q in zip(P, uv): s.paste(p, q[:2])
    print(' ', ad, len(P), 'uçan', s.size); return dict(src=uri(bleed(s), 88), w=W, h=H, uv=uv)


# Su yüzeyi: resmin 960x320 küçüğünde çokgen, ikinci alan renk sınaması
SU = {'bogaz': ([(0, 284), (120, 270), (230, 259), (640, 252), (640, 238), (960, 238), (960, 320), (0, 320)], None), 'pamukkale': ([(0, 180), (560, 180), (960, 262), (960, 320), (0, 320)], lambda r, g, b: (g - r > 6) & (b - r > -6) & (g > 105))}


def view(ad):
    """Manzarayı üç katmana ayırır: kara (saydam gökyüzü), ağaçların ardı doldurulmuş gökyüzü, su ve rüzgar maskesi."""
    im = Image.open(SRC / f'{ad}.png').convert('RGB'); a = np.array(im); f = nd.gaussian_filter(a.astype(np.float32), (1, 1, 0))
    g = np.sqrt(sum(nd.sobel(f[..., c], ax) ** 2 for c in range(3) for ax in (0, 1))); lab, _ = nd.label(nd.binary_erosion(g < 26, iterations=2, border_value=1)); t = np.unique(lab[0]); t = t[t > 0]
    sky = nd.binary_dilation(np.isin(lab, t[nd.sum(lab > 0, lab, t) > 20000]), iterations=3); land, _ = nd.label(~sky); body = np.unique(land[-1]); sky |= ~np.isin(land, body[body > 0])  # karaya değmeyen adacıklar buluttur
    al = np.clip(nd.gaussian_filter((~sky).astype(np.float32), 0.9) * 255, 0, 255).astype(np.uint8); front = Image.fromarray(np.dstack([a, al]))
    small = np.array(im.resize((1920, 640), Image.LANCZOS)).astype(np.float32); m = np.array(Image.fromarray((~nd.binary_dilation(~sky, iterations=5)).astype(np.uint8) * 255).resize((1920, 640))) > 250
    near = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); fill = small[near[0], near[1]]; soft = nd.gaussian_filter(fill, (14, 14, 0)); w = nd.gaussian_filter(m.astype(np.float32), 3)[..., None]; w = np.where(m[..., None], w, 0); plate = Image.fromarray(np.clip(small * w + soft * (1 - w), 0, 255).astype(np.uint8))
    q = np.array(im.resize((960, 320), Image.LANCZOS)).astype(np.float32); r, gg, b = q[..., 0], q[..., 1], q[..., 2]; wat = np.zeros((320, 960), np.float32)
    if ad in SU:
        d = Image.new('L', (960, 320)); ImageDraw.Draw(d).polygon(SU[ad][0], fill=255); wat = np.array(d) / 255.0
        if SU[ad][1]: wat = wat * nd.binary_opening(nd.binary_closing(SU[ad][1](r, gg, b), iterations=2), iterations=2)
    lo = np.array(Image.fromarray(al).resize((960, 320))) / 255.0; tree = ((gg > b + 14) & (gg >= r - 8) & (gg < 170)) * lo * (wat < 0.5)
    mask = np.dstack([nd.gaussian_filter(wat, 1.2), np.clip(nd.gaussian_filter(tree.astype(np.float32), 2) * 1.3, 0, 1), np.zeros_like(wat)])
    return dict(manzara=uri(bleed(front), 88), gok=uri(plate, 86), maske=uri(Image.fromarray((mask * 255).astype(np.uint8)), 80))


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


def build(q):
    i, ad = q; D = dict(**view(ad), zemin=uri(tile(SRC / f'z-{ad}.png'), 76), seyirci=uri(bleed(crowd(ad)), 84), esya=props(ad), ucan=flyers(ad))
    f = OUT / f'{ad}.js'; f.write_text(f'// tools/mekan.py üretti, elle değiştirme.\n(globalThis.EP = globalThis.EP || {{}}).mekan = Object.assign(EP.mekan || {{}}, {{ {i}: {json.dumps(D)} }});\n'); return ad, f.stat().st_size // 1024


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        for ad, kb in pool.map(build, enumerate(['kapadokya', 'pamukkale', 'bogaz', 'efes'])): print(ad, kb, 'KB')
