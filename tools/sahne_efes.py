"""Efes: Celsus Kütüphanesi. Duvar, öne çıkan sütunlar ve yanlar gerçek derinliğe yayılmış fotoğraf, avludaki mermer parçaları üç boyutlu.
Kullanım: python3 tools/sahne_efes.py <kaynak klasörü>"""
import sys
import numpy as np, scipy.ndimage as nd
from PIL import ImageDraw
from sahne import *

K = pathlib.Path(sys.argv[1]); KAM = (4900, 1926, 878, 2.5); O = 1700 / 1130; T = lambda x, y: (1100 + x * O, (y - 851) * O)
A = Image.open(K / 'efe-cephe.png').convert('RGB'); B = Image.open(K / 'efe-duvar.png').convert('RGB'); a, b = np.asarray(A).astype(np.float32), np.asarray(B).astype(np.float32); h, w = a.shape[:2]; Y, X = np.mgrid[0:h, 0:w]
def gok(a):  # gökyüzü: mavi, düz, kenara değen ya da üst pencerede duran
    m = nd.binary_opening((a[..., 2] > a[..., 0] + 20) & (a[..., 2] > 120) & (a[..., 1] > a[..., 0]), iterations=2); m = nd.binary_closing(m, iterations=3); lab, n = nd.label(m); al = nd.sum(m, lab, range(1, n + 1)); return nd.binary_dilation(np.isin(lab, 1 + np.nonzero(al > 900)[0]), iterations=2)
ga, gb = gok(a), gok(b); bul = (X > 1000) & (Y < 300); ga |= nd.binary_dilation(ga, iterations=30) & bul & (a.min(2) > 205) & (X < 1150); ga |= (X > 2560) & (Y < 160) & (X < 3300) & (a.min(2) > 185) ; gb |= (X > 1190) & (X < 2660) & (Y < 164)
# öne çıkan parçalar: sütunlar, taşıdıkları kirişler ve alınlıklar
M = Image.new('L', (w, h)); q = ImageDraw.Draw(M); sut = []
def poly(*p): q.polygon([T(*c) for c in p], fill=255)
for x in (93, 190, 348, 466, 636, 752, 911, 1006): poly((x - 17, 1262), (x - 21, 1232), (x + 21, 1232), (x + 17, 1262), (x + 18, 1488), (x + 24, 1494), (x + 25, 1532), (x - 25, 1532), (x - 24, 1494), (x - 18, 1488)); sut.append((x, 1230, 1490, 18))
for x in (97, 196, 342, 440, 480, 620, 660, 757, 905, 1004): poly((x - 13, 996), (x - 17, 968), (x + 17, 968), (x + 13, 996), (x + 14, 1146), (x + 17, 1156), (x - 17, 1156), (x - 14, 1146)); sut.append((x, 968, 1150, 14))
for x0, x1, u0, u1 in ((46, 234, 70, 213), (306, 507, 329, 489), (596, 792, 615, 774), (866, 1047, 892, 1031)): poly((x0, 1150), (x1, 1150), (x1, 1172), (u1, 1196), (u1, 1240), (u0, 1240), (u0, 1196), (x0, 1172))
poly((72, 918), (137, 918), (140, 940), (118, 972), (76, 975)); poly((962, 918), (1029, 912), (1029, 975), (985, 975), (962, 940)); poly((403, 895), (550, 860), (700, 895), (700, 925), (681, 972), (424, 972), (403, 925))
for x0, x1 in ((158, 376), (724, 940)): q.pieslice([*T(x0, 872), *T(x1, 1010)], 180, 360, fill=255); poly((x0, 930), (x1, 930), (x1 - 16, 972), (x0 + 20, 972))
on = (np.asarray(M) > 0) & ~ga; on = nd.binary_opening(on, iterations=2); s_on = np.clip(nd.gaussian_filter(on.astype(np.float32), 1.0) * 1.6 - 0.3, 0, 1)
# arka duvar: öndekilerin altında sütunsuz çizim, dışında asıl fotoğraf; öndekilerin düşürdüğü yumuşak gölge
gen = nd.gaussian_filter(nd.binary_dilation(on, iterations=7).astype(np.float32), 3)[..., None]; duv = a * (1 - gen) + b * gen; golge = np.roll(nd.gaussian_filter(on.astype(np.float32), 16), (10, 14), (0, 1))[..., None]; duv = duv * (1 - 0.42 * golge * gen)
taban = np.interp(np.arange(w), [0, 1040, 1100, 2690, 2720, 3060, 3540, 3840], [1244, 1176, 1164, 1162, 1160, 1220, 1272, 1290])[None]
ust = 560 + 14 * noise(np.arange(w) * 0.05, 0, 0, 3)[None] + 6 * noise(np.arange(w) * 0.3, 0, 0, 4)[None]; orta = (X > 1185) & (X < 2665); g_ = np.where(orta, ga & (gb | on), ga); acik = ~g_ & (Y < taban + 2) & ((X > 1108) | (Y > ust)); acik &= ~((X > 1100) & (X < 1190) & (Y < 548))
lab, n = nd.label(acik); al = nd.sum(acik, lab, range(1, n + 1)); acik = np.isin(lab, 1 + np.nonzero(al > 20000)[0]); s_duv = np.clip(nd.gaussian_filter(acik.astype(np.float32), 1.0) * 1.6 - 0.3, 0, 1)
D0 = KAM[3] * KAM[0] / (taban - KAM[2]); d = np.where(orta | ((X > 1090) & (X < 2720)), mix(46.5, 43.2, smooth(1019, 1162, Y)), D0 + 0.8 * smooth(0, 60, taban - Y))
for x0, y0, x1, y1, k in ((247, 1358, 315, 1516, 1.6), (247, 1268, 315, 1330, 1.6), (510, 1278, 588, 1520, 1.6), (784, 1358, 850, 1516, 1.6), (784, 1268, 850, 1330, 1.6), (136, 1338, 178, 1452, 0.35), (383, 1338, 436, 1452, 0.35), (662, 1338, 712, 1452, 0.35), (925, 1338, 966, 1452, 0.35)): p, r = T(x0, y0), T(x1, y1); d = np.where((X > p[0]) & (X < r[0]) & (Y > p[1]) & (Y < r[1]), d + k, d)
for cx, tepe, en in ((2790, 800, 62), (2980, 720, 74), (3265, 640, 130)): d = d + 2.2 * ((np.abs(X - cx) < en) & (Y > tepe) & (Y < taban))  # kapının kemerleri derin
d1 = np.full((h, w), 44.6, np.float32)
for x, y0, y1, r in sut: p, s = T(x, y0), T(x, y1); u = (X - p[0]) / (r * O); d1 = np.where((np.abs(u) < 1.0) & (Y > p[1]) & (Y < s[1]), 44.9 - 0.32 * np.sqrt(np.maximum(0, 1 - u * u)), d1)
cik = nd.binary_dilation(np.asarray(M) > 0, iterations=2); d1 = d1.astype(np.float32); ag = dict(foto=foto(d, s_duv > 0.02, KAM, 16000, tas=1700, sag=340), on=foto(d1, s_on > 0.02, KAM, 9000, 5, 0))

print('mermer parçaları'); r = np.random.default_rng(3); DP, DI, DW = [], [], []; m3 = 0
def koy(P, I, k):
    global m3
    DP.append(P); DI.append(I + m3); DW.append(np.full(len(P), k)); m3 += len(P)
def cevir(P, ry, rx=0.0): c, s, e, f = np.cos(ry), np.sin(ry), np.cos(rx), np.sin(rx); P = P @ np.array([[1, 0, 0], [0, e, f], [0, -f, e]]); return P @ np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
def kup(w_, h_, dd, s, n=11):
    u = np.linspace(-1, 1, n); P, I = [], []; k = 0
    for ax in range(3):
        for si in (-1, 1): E, F = np.meshgrid(u, u, indexing='ij'); C = np.full_like(E, si); P.append(np.stack({0: (C, E, F), 1: (F, C, E), 2: (E, F, C)}[ax], -1).reshape(-1, 3)); J = quads(n, n); I.append((J[:, ::-1] if si > 0 else J) + k); k += n * n
    P, I = np.concatenate(P), np.concatenate(I); Q = P / (np.abs(P) ** 18).sum(1, keepdims=True) ** (1 / 18); W = Q * np.array([w_, h_, dd]) / 2; p = W * 3 + s * 7.7; kir = smooth(0.25, 0.6, noise(p[:, 0], p[:, 1], p[:, 2], 91)) * (np.abs(P) > 0.75).sum(1) / 3; return W * (1 - 0.22 * kir[:, None]) + 0.012 * noise(p[:, 0] * 5, p[:, 1] * 5, p[:, 2] * 5, 92)[:, None] * Q, I
def silindir(R, L_, s, yiv=0):
    nt, nv = 72, 14; th = np.linspace(0, 2 * np.pi, nt, endpoint=False); v = np.linspace(0, 1, nv); rr = np.concatenate([[0, 0.93], np.full(nv, 1), [0.93, 0]]); xx = np.concatenate([[0, 0], 0.03 + v * 0.94, [1, 1]]); TH, RR = np.meshgrid(th, rr); XX = np.repeat(xx[:, None], nt, 1); RR = RR * R * (1 - yiv * 0.05 * np.abs(np.sin(TH * 12)) * (RR > 0.95)); P = np.stack([(XX - 0.5) * L_, RR * np.sin(TH), RR * np.cos(TH)], -1).reshape(-1, 3); P += 0.02 * R * noise(P[:, 0] * 5 + s, P[:, 1] * 5, P[:, 2] * 5, 93)[:, None] * P / R; n = len(rr); i = np.arange(n * nt).reshape(n, nt); p_, q_, r_, s_ = i[:-1], np.roll(i, -1, 1)[:-1], i[1:], np.roll(i, -1, 1)[1:]; return P, np.stack([p_, s_, q_, p_, r_, s_], -1).reshape(-1, 3)
for x, z, tur, ry in ((-8.4, -5.6, 0, 0.3), (-9.6, -7.4, 1, -0.2), (-7.2, -10.5, 2, 0.9), (-11.5, -11, 0, 0.8), (-10.2, -14, 1, 0.1), (8.8, -5.8, 2, -0.5), (10.2, -7.6, 0, 0.5), (7.9, -10.8, 1, 0.35), (11.8, -11.5, 2, 1.2), (10.6, -15, 0, -0.3), (-13.6, -18, 1, 0.3), (13.2, -20, 0, 0.7)):
    s = len(DP); k = r.uniform(0, 1)
    if tur == 0: hh = r.uniform(0.5, 0.75); P, I = kup(r.uniform(1.0, 1.5), hh, r.uniform(0.6, 0.8), s); P = cevir(P, ry) + [x, hh / 2 - 0.02, z]
    elif tur == 1:  # iki parça: altta kaide, üstte korniş
        P, I = kup(1.7, 0.42, 0.75, s); koy(cevir(P, ry) + [x, 0.2, z], I, k); P, I = kup(1.15, 0.36, 0.62, s + 5); P = cevir(P, ry + 0.25) + [x + 0.1, 0.58, z]
    else: R = r.uniform(0.34, 0.42); P, I = silindir(R, r.uniform(1.2, 1.9), s, 1); P = cevir(P, ry) + [x, R - 0.03, z]
    koy(P, I, k)
P, I, W = np.concatenate(DP), np.concatenate(DI), np.concatenate(DW); N = normals(P, I); _, inv = np.unique(np.round(P / 0.002).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); S = np.zeros((inv.max() + 1, 3)); np.add.at(S, inv, N); N = S[inv]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
if ((P - np.array([ [0, 0.3, 0] ]))[:, 1] * N[:, 1]).mean() < 0: I = I[:, ::-1]; N = -N
GUNES = np.array([-0.55, 0.62, 0.56]); GUNES /= np.linalg.norm(GUNES); gv = np.array([[-40, 0, -40], [40, 0, -40], [40, 0, 20], [-40, 0, 20]]); g, ac = pisir(P, N, np.concatenate([P, gv]), np.concatenate([I, np.array([[0, 1, 2], [0, 2, 3]]) + len(P)]), GUNES, uzak=8); q = sade(P, N, I, np.stack([g, ac, W, W * 0], 1), 11000); ag['tas'] = paket(*q)
# avlunun zemininde taşların gölgesi: küçük bir karanlık haritası yerine her taşın altına yumuşak leke
yer = [[round(float(p[:, 0].mean()), 2), 0, round(float(p[:, 2].mean()), 2), round(float(np.ptp(p[:, 0])) * 1.5, 2), round(float(np.ptp(p[:, 2])) * 1.7, 2)] for p in DP]

T_ = []; r = np.random.default_rng(6)  # duvarın üstünde ve ardında ağaçlar
for j in range(46):
    z = r.uniform(-62, -36); sol = r.random() < 0.72; x = r.uniform(-32, -7.5) if sol else r.uniform(9, 36); y = 2.9 + (-36 - z) * 0.13 + (abs(x) - 8) * 0.08
    if not sol: y -= 1.4
    t = int(r.choice([0, 1, 2, 3, 5], p=[.22, .24, .18, .10, .26])); T_.append([round(x, 2), round(y - 0.5, 2), round(z, 2), round({0: 3.4, 1: 2.8, 2: 5.6, 3: 5.0, 5: 1.5}[t] * r.uniform(0.75, 1.15), 2), t])
for x, z, b_, t in ((-9.0, -8.6, 0.55, 6), (-7.7, -5.2, 0.45, 6), (9.6, -6.6, 0.5, 6), (11.2, -9.6, 0.42, 7), (-11.6, -9.4, 0.42, 7), (8.6, -12.2, 0.5, 6), (17.6, -17.5, 4.6, 0), (22.0, -20.5, 3.6, 1), (15.2, -16.8, 1.2, 5)): T_.append([x, -0.02, z, b_, t])
sys.argv = ['mekan', str(K)]; import mekan
D_ = mekan.view('efe-uzak'); D_.update(ag=ag, kam=KAM, agac=T_, yer=yer, esya=kesme(K / 'efe-agac.png'), foto=saydam(Image.fromarray(np.clip(duv, 0, 255).astype(np.uint8)), s_duv, 76), foto2=saydam(A, s_on, 80), kaya=doku(K / 'marble_rock_01_d.jpg', 1024, 82, (196, 186, 170)), kayaN=doku(K / 'marble_rock_01_n.jpg', 1024, 86), zemin=uri(mekan.tile(K / 'z-efes.png'), 78))
yaz('efes', 3, D_)
