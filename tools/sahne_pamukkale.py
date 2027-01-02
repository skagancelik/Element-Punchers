"""Pamukkale: gerçek ölçüde traverten havuzları, solda sarkıtlı yamaç, sağda ova. Kullanım: python3 tools/sahne_pamukkale.py <kaynak klasörü>"""
import sys
import numpy as np
from sahne import *

K = pathlib.Path(sys.argv[1]); GUNES = np.array([-0.5, 0.62, 0.55]); GUNES /= np.linalg.norm(GUNES)
Z0 = 3.2  # havuzlar güvertenin arka kenarının hemen altından başlar


def taban(x, d):
    s = (x + 15) * -0.89 + (d - 13) * 0.455 + 1.6 * noise(x * 0.11, d * 0.11, 0, 5); t = (x + 15) * 0.455 + (d - 13) * 0.89  # s: yamacın içine doğru, t: yamaç boyunca
    b = -0.75 + 0.045 * d + 0.0052 * np.maximum(0, s + 20) ** 2 * smooth(70, 30, t) - 0.05 * np.maximum(0, x - 5) - 0.0022 * np.maximum(0, d - 24 - 0.25 * np.maximum(0, -x)) ** 2 * smooth(-6, 8, x)
    return b, s, t


# Havuzlar düzgün bir ızgarada kurulur: önce basamak haritası, sonra her noktanın alt ve üst kenara uzaklığı
import scipy.ndimage as nd
AD = 0.08; gx, gd = np.meshgrid(np.arange(-62, 62, AD), np.arange(1.5, 94, AD))
def harita():
    b, s, t = taban(gx, gd); w = 0.5 * noise(gx * 0.35, gd * 0.35, 0, 2); c1, _, _ = cell(gx * 0.2 + w * 0.5, gd * 0.24 + w * 0.3, 3); c2, _, _ = cell(gx * 0.62 + w, gd * 0.7, 8); g = smooth(-2.0, 0.6, s)
    adim = 0.46; q = b / adim + (1.5 * (0.5 - c1 ** 2 * 1.5) + 0.36 * (0.5 - c2 ** 2 * 1.4)) * (1 - g); k = np.floor(q)
    for _ in range(2): k = nd.median_filter(k, 9)
    for v in np.unique(k):  # çok küçük adacıklar çevresine katılır
        lab, n = nd.label(k == v); al = nd.sum(lab > 0, lab, range(1, n + 1)); kucuk = np.isin(lab, 1 + np.nonzero(al < 1.6 / AD ** 2)[0])
        if kucuk.any(): j = nd.distance_transform_edt(kucuk, return_distances=False, return_indices=True); k = k[j[0], j[1]]
    ua = np.full(k.shape, 99.0); uu = ua.copy()
    for v in np.unique(k): m = k == v; dn = nd.distance_transform_edt(k >= v) * AD; up = nd.distance_transform_edt(k <= v) * AD; ua[m] = dn[m]; uu[m] = up[m]
    oluk = 0.10 * np.abs(noise(gx * 3.2, gd * 3.2, 0, 61)) + 0.05 * np.abs(noise(gx * 8, gd * 8, 0, 62)); W = 0.34 + 0.16 * noise(gx * 0.5, gd * 0.5, 0, 63)
    r = np.clip((W + oluk * 1.6 - uu) / W, 0, 1); duvar = np.sqrt(1 - (1 - r) ** 2) * 0.85 + 0.15 * r  # dolgun, dışa taşan duvar
    dud = ua + 0.05 * noise(gx * 2.5, gd * 2.5, 0, 64); kenar = 0.055 * np.exp(-((dud - 0.17) / 0.10) ** 2) - 0.05 * smooth(0.10, 0.0, dud)
    kuru = noise(gx * 0.10, gd * 0.10, 0, 12) < -0.45; derin = smooth(0.26, 1.5, dud) * (0.34 + 0.12 * noise(gx * 0.6, gd * 0.6, 0, 9)); derin = np.where(kuru, derin * 0.3, derin)
    h = k * adim + kenar - derin * smooth(0, 0.5, uu - W * 0.6); h = h + (k * adim + adim * 0.985 - h) * duvar + 0.012 * noise(gx * 4, gd * 4, 0, 65)
    return h, k, k * adim + 0.022, ~kuru, r, s, t, b, g
HR = harita()


def ornek(A, x, d, o=1): return nd.map_coordinates(A.astype(float), [(d - 1.5) / AD, (x + 62) / AD], order=o, mode='nearest')


def yukseklik(x, d):
    b, s, t = taban(x, d); g = smooth(-1.6, 0.8, s); h = ornek(HR[0], x, d); k = ornek(HR[1], x, d, 0); su = ornek(HR[2], x, d, 0); isl = ornek(HR[3], x, d, 0) > 0.5; f = ornek(HR[4], x, d)
    # yamaç: katlı sarkıtlar, boyuna oluklar
    o1 = np.abs(noise(t * 0.36, s * 0.10, 0, 31)); o2 = np.abs(noise(t * 1.1, s * 0.16, 0, 32)); o3 = np.abs(noise(t * 3.1, s * 0.3, 0, 33)); boy = 4.8 * smooth(74, 46, t) * (0.88 + 0.12 * noise(t * 0.12, 0, 0, 40)); sp = s + 2.4 * (o1 - 0.35) + 1.3 * (o2 - 0.3) + 0.5 * (o3 - 0.3) + 0.5 * noise(x * 0.3, d * 0.3, 0, 35)
    r = np.clip(sp / 5.4, 0, 1); kat = r * 3.2 + 0.35 * noise(t * 0.3, 0, 0, 36); fk = kat - np.floor(kat); basamak = (np.floor(kat) + smooth(0.12, 0.72, fk)) / 3.2; pr = mix(smooth(0, 1, r) ** 0.8, np.clip(basamak, 0, 1.1), 0.7)
    ust = 0.05 * np.maximum(0, sp - 5.4) + 0.25 * noise(x * 0.25, d * 0.25, 0, 37); yam = b + boy * pr * smooth(-0.4, 0.5, sp) + ust * smooth(4.5, 7, sp)
    H = mix(h, np.maximum(yam, h * (1 - g) + yam * g), g); return H, su, isl & (g < 0.35), k, f, g, s, t, sp


print('arazi'); X, D = grid(760, 460, 15.5, 74, Z0, 92, 26); H, SU, ISL, KK, F, G, S, TT, SP = yukseklik(X, D); nz, nx = X.shape
P = np.stack([X, H, -D], -1).reshape(-1, 3); I = quads(nz, nx); N = normals(P, I); print('  yön', N[:, 1].mean())
gv = np.array([[-40, -0.02, -3.3], [40, -0.02, -3.3], [40, -0.02, 20], [-40, -0.02, 20]]); V = np.concatenate([P, gv]); VI = np.concatenate([I, np.array([[0, 1, 2], [0, 2, 3]]) + len(P)])
g, a = pisir(P, N, V, VI, GUNES)
# X: güneş, açıklık, ıslaklık, pas lekesi
sg, tt, dd, xx = S.ravel(), TT.ravel(), D.ravel(), X.ravel(); isl = (ISL | (np.roll(ISL, -4, 0))).ravel().astype(float)
leke = np.clip(0.95 * G.ravel() * smooth(-0.15, 0.45, noise(tt * 0.9, sg * 0.1, 0, 51)) + 0.5 * smooth(0.25, 0.7, fbm(xx * 0.35, dd * 0.35, 0, 52)) + 0.6 * smooth(0.1, 0.5, F.ravel()) * (1 - G.ravel()) * smooth(-0.1, 0.6, noise(xx * 0.8, dd * 0.8, 0, 53)), 0, 1)
A = np.stack([g, a, isl, leke], 1); q = sade(P, N, I, A, 62000, kilit=False); ag = dict(kaya=paket(q[0], q[1], q[2], q[3]))

print('su'); c = 3; ix = np.arange(0, nx, c); iz = np.arange(0, nz, c); sub = np.ix_(iz, ix); kk, su, hh, isl, xx, dd = KK[sub], SU[sub], H[sub], ISL[sub], X[sub], D[sub]; W = hh < su - 0.015; Pw, Iw, Dw = [], [], []; m = 0
g2, a2 = g.reshape(nz, nx)[sub], a.reshape(nz, nx)[sub]; Lw = []
for k in np.unique(kk[isl & W]):
    M = (kk == k) & isl; up = np.zeros_like(M)
    for dz in (-1, 0, 1):
        for dx in (-1, 0, 1): up |= np.roll(np.roll(M, dz, 0), dx, 1)
    U = M | (up & (kk > k)); q = U[:-1, :-1] & U[1:, :-1] & U[:-1, 1:] & U[1:, 1:]; w = (W & M); q &= w[:-1, :-1] | w[1:, :-1] | w[:-1, 1:] | w[1:, 1:]
    if q.sum() < 3: continue
    J = quads(*xx.shape, q); u, inv = np.unique(J, return_inverse=True); y = su[M].flat[0]; Pw.append(np.stack([xx.ravel()[u], np.full(len(u), y), -dd.ravel()[u]], 1)); Dw.append(np.clip((y - hh.ravel()[u]) / 0.4, 0, 1)); Lw.append(np.stack([g2.ravel()[u], a2.ravel()[u]], 1)); Iw.append(inv.reshape(-1, 3) + m); m += len(u)
Pw, Iw, Dw, Lw = np.concatenate(Pw), np.concatenate(Iw), np.concatenate(Dw), np.concatenate(Lw); ag['su'] = paket(Pw, np.tile([0, 1, 0], (len(Pw), 1)), Iw, np.concatenate([Dw[:, None], Lw], 1))

print('ağaç'); r = np.random.default_rng(4); T = []  # yamacın üstündeki sıra: x, y, z, boy, tür
for j in range(60):
    t = r.uniform(-14, 62); s = 6.2 + r.uniform(0, 7); x = -15 - 0.89 * s + 0.455 * t; d = 13 + 0.455 * s + 0.89 * t
    if d < 6: continue
    h, *_ = yukseklik(np.array([[x]]), np.array([[d]])); tur = r.choice([0, 1, 2, 3, 4, 5, 6, 7], p=[.12, .13, .12, .2, .14, .12, .09, .08]); boy = {0: 7.5, 1: 7.5, 2: 7, 3: 7.5, 4: 7, 5: 7, 6: 1.8, 7: 3.2}[int(tur)] * r.uniform(0.75, 1.15); T.append([round(float(x), 2), round(float(h[0, 0]) - 0.1, 2), round(float(-d), 2), round(boy, 2), int(tur)])

print('resim'); sys.argv = ['mekan', str(K)]; import mekan
u = np.asarray(Image.open(K / 'pam-uzak.png').convert('RGB')).astype(np.float32); yy = np.linspace(0, 1, len(u))[:, None, None]; gri = u.mean(2, keepdims=True); u = gri + (u - gri) * 0.72; u = mix(u, np.array([176, 194, 214], np.float32), 0.16 + 0.26 * smooth(0.30, 0.62, yy) * smooth(1.0, 0.68, yy))  # uzaklık havası
Image.fromarray(u.astype(np.uint8)).save(K / 'uzak-hava.png'); D_ = mekan.view('uzak-hava'); P_ = mekan.cutouts(K / 'pam-agac.png', 40000, 2); P_.sort(key=lambda q: (q[0] > 900, q[1])); im = [mekan.bleed(mekan.shrink(p[2], round(p[2].width * 0.5), round(p[2].height * 0.5))) for p in P_]; xw = 4; uv = []; hh = max(p.height for p in im) + 8; sheet = Image.new('RGBA', (sum(p.width + 8 for p in im) + 8, hh))
for p in im: uv.append([xw, hh - 4 - p.height, p.width, p.height]); sheet.paste(p, (xw, hh - 4 - p.height)); xw += p.width + 8
print('  parça', len(im), sheet.size); D_.update(ucan=json.load(open(K / 'ucan-pamukkale.json')), ag=ag, agac=T, esya=dict(src=uri(mekan.bleed(sheet), 88), w=sheet.width, h=sheet.height, uv=uv), kaya=doku(K / 'rock_boulder_dry_d.jpg', 1024, 82, (226, 220, 208)), kayaN=doku(K / 'rock_boulder_dry_n.jpg', 1024, 88), zemin=doku(K / 'weathered_brown_planks_d.jpg', 1024, 84), zeminN=doku(K / 'weathered_brown_planks_n.jpg', 1024, 88))
yaz('pamukkale', 1, D_)
