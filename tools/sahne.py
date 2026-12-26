"""Üç boyutlu mekan araçları: gürültü, yükseklik alanı, ışık pişirme, sadeleştirme ve sıkıştırma.
Mekanların kendisi tools/sahne_<ad>.py içindedir, çıktı js/mekan/<ad>.js olur (çözen: js/sahne.js).
Gerekenler: pip install numpy scipy pillow embreex trimesh meshoptimizer"""
import base64, gzip, io, json, pathlib
import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).parent.parent / 'js' / 'mekan'
GOZ = np.array([0.0, 2.0, 9.0])  # kameranın ortalama yeri, ayrıntı buraya olan uzaklığa göre dağıtılır


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t


def _h(ix, iy, iz, s):
    n = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + iz.astype(np.int64) * 2147483647 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffffff) / 0xffffff


def noise(x, y, z=0.0, s=0):
    """Değer gürültüsü, -1 ile 1 arası."""
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)); ix, iy, iz = np.floor(x), np.floor(y), np.floor(z); fx, fy, fz = x - ix, y - iy, z - iz
    u, v, w = (f * f * f * (f * (f * 6 - 15) + 10) for f in (fx, fy, fz)); r = 0
    for a, wa in ((0, 1 - u), (1, u)):
        for b, wb in ((0, 1 - v), (1, v)):
            for c, wc in ((0, 1 - w), (1, w)): r = r + _h(ix + a, iy + b, iz + c, s) * wa * wb * wc
    return r * 2 - 1


def fbm(x, y, z=0.0, s=0, n=4, g=0.5):
    a, f, r, t = 1.0, 1.0, 0, 0
    for i in range(n): r = r + a * noise(x * f, y * f, z * f, s + i * 17); t += a; a *= g; f *= 2.03
    return r / t


def cell(x, y, s=0, j=0.9):
    """En yakın iki tohuma uzaklık ve tohumun kimliği."""
    ix, iy = np.floor(x), np.floor(y); d1 = np.full(np.shape(x), 9.0); d2 = d1.copy(); k = np.zeros(np.shape(x))
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            cx, cy = ix + a, iy + b; px = cx + 0.5 + j * (_h(cx, cy, cx * 0, s) - 0.5); py = cy + 0.5 + j * (_h(cx, cy, cx * 0, s + 9) - 0.5)
            d = np.hypot(x - px, y - py); id_ = _h(cx, cy, cx * 0, s + 21); n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); k = np.where(n, id_, k); d1 = np.where(n, d, d1)
    return d1, d2, k


def grid(nx, nz, w0, w1, z0, z1, oran=60.0):
    """Kameradan uzaklaştıkça seyrelen ızgara. Yarı genişlik w0'dan w1'e büyür."""
    t = np.linspace(0, 1, nz); d = z0 + (z1 - z0) * (np.power(oran, t) - 1) / (oran - 1); k = (d - z0) / (z1 - z0)
    u = np.linspace(-1, 1, nx); X = u[None, :] * (w0 + (w1 - w0) * k[:, None]); Z = np.repeat(d[:, None], nx, 1); return X, Z


def quads(nz, nx, m=None):
    a = np.arange(nz * nx).reshape(nz, nx); p, q, r, s = a[:-1, :-1], a[:-1, 1:], a[1:, :-1], a[1:, 1:]; I = np.stack([p, q, s, p, s, r], -1)
    return (I if m is None else I[m]).reshape(-1, 3)


def normals(P, I):
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; f = np.cross(b - a, c - a); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, I[:, k], f)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)


def pisir(P, N, V, I, gunes, isin=40, gun=10, yay=0.03, uzak=30.0, tohum=1):
    """Nokta başına güneş görünürlüğü ve gökyüzü açıklığı. V, I ışığı kesen bütün geometri."""
    from embreex import rtcore_scene as rs
    from embreex.mesh_construction import TriangleMesh
    sc = rs.EmbreeScene(); TriangleMesh(sc, V[I].astype(np.float32)); r = np.random.default_rng(tohum); O = (P + N * 0.02).astype(np.float32); n = len(P)
    def gor(D, L):
        h = sc.run(O, D.astype(np.float32), distance=np.full(n, L, np.float32), query='OCCLUDED') if False else sc.run(O, D.astype(np.float32), query='DISTANCE'); return (h > L).astype(np.float32)
    G = np.zeros(n)
    for _ in range(gun): d = gunes + r.normal(size=(n, 3)) * yay; d /= np.linalg.norm(d, axis=1, keepdims=True); G += gor(d, 200)
    A = np.zeros(n)
    for _ in range(isin): d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d = N * 1.001 + d; d /= np.linalg.norm(d, axis=1, keepdims=True); A += np.where(d[:, 1] < -0.02, 0.6, 1) * gor(d, uzak)
    return G / gun, A / isin


def sade(P, N, I, X, hedef, agir=(0.4,) * 3, xagir=0.25, kilit=False):
    """Ekranda görünen hataya göre sadeleştirir: noktalar kameraya uzaklığa bölünmüş uzayda değerlendirilir."""
    import meshoptimizer as mo
    d = P - GOZ; r = np.linalg.norm(d, axis=1, keepdims=True); Q = np.concatenate([d[:, :2] / r, np.log(r)], 1).astype(np.float32)
    A = np.concatenate([N, X], 1).astype(np.float32); w = np.array(list(agir) + [xagir] * X.shape[1], np.float32) * 0.02; out = np.zeros(I.size, np.uint32)
    from meshoptimizer import simplifier as sm; import ctypes as c; u = c.POINTER(c.c_uint); fl = c.POINTER(c.c_float); sm.lib.meshopt_simplifyWithAttributes.argtypes = [u, u, c.c_size_t, fl, c.c_size_t, c.c_size_t, fl, c.c_size_t, fl, c.c_size_t, c.POINTER(c.c_ubyte), c.c_size_t, c.c_float, c.c_uint, fl]
    n = mo.simplify_with_attributes(out, I.reshape(-1).astype(np.uint32), Q, A, w, target_index_count=hedef * 3, target_error=1.0, options=mo.SIMPLIFY_LOCK_BORDER if kilit else 0); J = out[:n].reshape(-1, 3)
    u, inv = np.unique(J.reshape(-1), return_inverse=True); return P[u], N[u], inv.reshape(-1, 3), X[u]


def sirala(I, *dizi):
    """Üçgenleri ve noktaları kart önbelleğine göre sıralar."""
    import meshoptimizer as mo
    n = len(dizi[0]); u = np.linalg.norm(dizi[0][I].mean(1) - GOZ, axis=1); L = np.array_split(I[np.argsort(u)], max(1, len(I) // 1500)); a = np.zeros(I.size, np.uint32); o = 0  # yakından uzağa öbekler, arkada kalan kaya boşuna boyanmaz
    for q in L: b = np.zeros(q.size, np.uint32); mo.optimize_vertex_cache(b, q.reshape(-1).astype(np.uint32), vertex_count=n); a[o:o + q.size] = b; o += q.size
    seen = np.full(n, -1, np.int64); u, ilk = np.unique(a, return_index=True); order = u[np.argsort(ilk)]; seen[order] = np.arange(len(order))
    return seen[a].reshape(-1, 3), *[q[order] for q in dizi]


def _plan(A):
    A = np.asarray(A).reshape(len(A), -1).astype(np.int64); d = np.diff(A, axis=0, prepend=0) & 65535; z = np.where(d & 32768, ((~d & 32767) << 1) | 1, d << 1) & 65535; return b''.join((z[:, c] & 255).astype(np.uint8).tobytes() + (z[:, c] >> 8).astype(np.uint8).tobytes() for c in range(A.shape[1]))


def paket(P, N, I, X):
    """Konum 16 bit, normal 8 bit, X alanları 8 bit (0 ile 1 arası). Çözen: js/sahne.js."""
    I, P, N, X = sirala(I, P, N, X); lo, hi = P.min(0), P.max(0); s = np.maximum(hi - lo, 1e-6); q = np.round((P - lo) / s * 65535)
    J = I.reshape(-1); top = np.maximum.accumulate(np.concatenate([[-1], J]))[:-1] + 1; code = top - J; lo16, hi16 = code & 65535, code >> 16
    B = _plan(q) + _plan(np.round(N * 127)) + _plan(np.round(np.clip(X, 0, 1) * 255)) + _plan(lo16) + hi16.astype(np.uint8).tobytes()
    z = gzip.compress(B, 9); print('   ', len(I), 'üçgen', len(P), 'nokta', len(z) // 1024, 'KB'); return dict(n=len(P), t=len(I), k=X.shape[1], lo=lo.round(4).tolist(), s=s.round(4).tolist(), z=base64.b64encode(z).decode())


def uri(im, q=84):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def doku(yol, n=1024, q=82, renk=None):
    """Döşenebilir doku. renk verilirse ortalaması o renge çekilir."""
    im = Image.open(yol).convert('RGB').resize((n, n), Image.LANCZOS)
    if renk is not None: a = np.asarray(im).astype(float); a = np.clip(a * (np.array(renk) / a.mean((0, 1))), 0, 255); im = Image.fromarray(a.astype(np.uint8))
    return uri(im, q)


def kesme(yol, k=0.5, small=7000):
    """Saydam yapraktaki ağaç ve çalıları soldan sağa tek şeride dizer."""
    import sys; sys.argv = ['mekan', '.']; import mekan
    P = sorted(mekan.cutouts(yol, small, 8), key=lambda q: q[1]); im = [mekan.bleed(mekan.shrink(p[2], round(p[2].width * k), round(p[2].height * k))) for p in P]; x, uv, h = 4, [], max(p.height for p in im) + 8; s = Image.new('RGBA', (sum(p.width + 8 for p in im) + 8, h))
    for p in im: uv.append([x, h - 4 - p.height, p.width, p.height]); s.paste(p, (x, h - 4 - p.height)); x += p.width + 8
    print('  parça', len(im), s.size); return dict(src=uri(mekan.bleed(s), 88), w=s.width, h=s.height, uv=uv)


def foto(d, m, k, hedef, ad=8, tas=0, sag=None):
    """tas: iki yanda aynalanarak taşan piksel sayısı, sag: sağda aynalanan şeridin eni. Fotoğrafı gerçek derinliğe yayar. d: her pikselin kameraya uzaklığı, m: görünen pikseller, k: (f, cx, ufuk satırı, göz yüksekliği).
    Doku yeri konumdan geri hesaplanır (js/sahne.js içindeki foto), bu yüzden gözün durduğu yerden bakınca fotoğraf hiç bozulmaz."""
    import scipy.ndimage as nd
    def yay(q):
        if not tas: return q
        w = q.shape[1]; j = np.abs(np.arange(-tas, w + tas)); f = j - (w - 1); g = sag or w; return q[:, np.where(f > 0, w - 1 - (g - np.abs(f % (2 * g) - g)), j)]
    d, m = yay(d), yay(m); f, cx, hy, ey = k; cx = cx + tas; h, w = d.shape; py, px = np.arange(0, h + 1, ad), np.arange(0, w + 1, ad); X, Y = np.meshgrid(px, py); D = d[np.minimum(Y, h - 1), np.minimum(X, w - 1)]
    H = nd.maximum_filter(m.astype(np.uint8), ad + 1)[ad // 2::ad, ad // 2::ad][:len(py) - 1, :len(px) - 1] > 0; I = quads(len(py), len(px), H)[:, ::-1]; P = np.stack([(X - cx) / f * D, ey - (Y - hy) / f * D, GOZ[2] - D], -1).reshape(-1, 3); u, inv = np.unique(I, return_inverse=True); P, I = P[u], inv.reshape(-1, 3); N = normals(P, I); q = sade(P, N, I, np.zeros((len(P), 1)), hedef, agir=(0.8,) * 3, kilit=True); return paket(*q)


def saydam(im, a, q=86):
    """Fotoğrafa saydamlık ekler, kesilen yerin çevresine komşu rengi yayar."""
    import scipy.ndimage as nd
    r = np.asarray(im.convert('RGB')); uz, yer = nd.distance_transform_edt(a < 0.98, return_indices=True); c = r[yer[0], yer[1]].copy(); c[uz > 16] = r[a >= 0.98].mean(0); return uri(Image.fromarray(np.dstack([c, (a * 255).astype(np.uint8)])), q)


def yaz(ad, i, d):
    f = OUT / f'{ad}.js'; f.write_text(f'// tools/sahne_{ad}.py üretti, elle değiştirme.\n(globalThis.EP = globalThis.EP || {{}}).mekan = Object.assign(EP.mekan || {{}}, {{ {i}: {json.dumps(d, separators=(",", ":"))} }});\n'); print(ad, round(f.stat().st_size / 1e6, 2), 'MB')
