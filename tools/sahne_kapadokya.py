"""Kapadokya: panorama terasının önünde vadi, peribacaları, oyma evler ve Kızılçukur yönündeki kıvrımlı sırtlar.
Kullanım: python3 tools/sahne_kapadokya.py <kaynak klasörü>"""
import sys
import numpy as np
from sahne import *

K = pathlib.Path(sys.argv[1]); GUNES = np.array([0.80, 0.46, 0.20]); GUNES /= np.linalg.norm(GUNES)  # doğu sağda ve biraz önde
Z0 = 4.45


def arazi(x, d):
    """Terasın hemen önünde iner, vadi tabanı -13 metre, uzakta kıvrımlı tüf sırtları."""
    kat = np.abs(noise(x * 0.10 + 0.6 * noise(x * 0.05, d * 0.05, 0, 3), d * 0.035, 0, 4)); ince = np.abs(noise(x * 0.42, d * 0.12, 0, 6))
    in_ = smooth(4.2, 30, d + 2.5 * noise(x * 0.12, 0, 0, 7)); h = -0.45 - 0.35 * smooth(4.4, 6, d) - 12.2 * in_ + (kat * 3.4 + ince * 0.9) * smooth(6, 16, d) * smooth(44, 22, d) + 0.7 * noise(x * 0.07, d * 0.07, 0, 5)
    # tüf sırtları: birbirine paralel, tepesi yuvarlak, boyuna oluklu dalgalar
    for dm, en, boy, s in ((70, 11, 8.5, 21), (97, 13, 11.5, 22), (126, 15, 15.5, 23)):
        m = dm + 9 * noise(x * 0.018, 0, 0, s) + 3 * noise(x * 0.07, 0, 0, s + 1); b = boy * (0.72 + 0.4 * noise(x * 0.025, 1, 0, s + 2)) * smooth(-0.95, -0.2, noise(x * 0.012 + 5, 2, 0, s + 3)); u = (d - m) / en; ol = np.abs(noise(x * 0.16, d * 0.02, 0, s + 4)); ol2 = np.abs(noise(x * 0.5, d * 0.05, 0, s + 5)); u = u + 0.75 * (ol - 0.3) + 0.22 * (ol2 - 0.3); h = np.maximum(h, -13 + b * np.clip(1 - np.abs(u) ** 1.5, 0, 1) * (1 - 0.25 * ol))
    return h + 0.10 * fbm(x * 0.6, d * 0.6, 0, 8)


print('arazi'); X, D = grid(620, 420, 15, 118, Z0, 152, 30); H = arazi(X, D); nz, nx = X.shape; PA = np.stack([X, H, -D], -1).reshape(-1, 3); IA = quads(nz, nx); NA = normals(PA, IA)

print('peribacaları'); r = np.random.default_rng(11); CP, CN, CI, CX, NIS = [], [], [], [], []; m = 0
# x, uzaklık, boy, taban yarıçapı, sivrilik, şapka (0 yok)
L = [(-9.5, 27, 11.5, 3.0, 0.9, 1.0), (-13.8, 31, 13.5, 3.6, 0.8, 0), (-6.6, 33, 9.2, 2.5, 1.0, 0.8), (11.5, 26, 10.6, 2.8, 0.9, 1.1), (15.8, 30, 14.0, 3.8, 0.8, 0), (8.6, 35, 9.0, 2.3, 1.0, 0.9), (2.2, 47, 12.0, 3.2, 0.9, 1.1), (-1.8, 51, 14.8, 4.0, 0.8, 0), (5.6, 53, 11.4, 3.0, 0.9, 1.0), (-19, 40, 15.5, 4.4, 0.8, 1.2), (22, 41, 14.8, 4.2, 0.8, 1.1)]
while len(L) < 50:
    d = r.uniform(24, 88); x = r.uniform(-1, 1) * (8 + d * 0.62)
    if abs(x) < 5.5 and d < 44: continue
    if min(np.hypot(x - q[0], d - q[1]) for q in L) < 1.6 + 2 * r.random(): continue
    b = r.uniform(5.5, 12.5) * (0.85 + d / 220); L.append((x, d, b, b * r.uniform(0.24, 0.33), r.uniform(0.75, 1.15), r.uniform(0.6, 0.95) if r.random() < 0.38 else 0))
for j, (x, d, boy, R, siv, sap) in enumerate(L):
    nt, nv = (112, 92) if d < 60 else (72, 60); th = np.linspace(0, 2 * np.pi, nt, endpoint=False)[None, :]; v = np.linspace(0, 1, nv)[:, None]; g0 = float(arazi(np.array([x]), np.array([d]))[0]) - 0.8; T2 = boy + 0.8; c, s = np.cos(th), np.sin(th); qx, qz = c * 1.1 + j * 7.3, s * 1.1
    kap = 0.84 + 0.03 * np.sin(j) if sap else 2.0; gv = np.clip(v / (kap if sap else 1), 0, 1); rad = R * ((1 - gv) ** siv * (0.76 if sap else 0.95) + (0.25 if sap else 0.04)) * (1 + 0.55 * np.exp(-v * 9)) * (1 + 0.16 * np.cos(2 * th + j * 1.9) + 0.07 * np.cos(3 * th + j))
    ol = np.abs(noise(qx * 2.2, qz * 2.2, v * 0.8, 71)); ol2 = np.abs(noise(qx * 5.5, qz * 5.5, v * 2.0, 72)); bas = noise(0, 0, v * 11 + j, 73); ol3 = np.abs(noise(qx * 11, qz * 11, v * 3.5, 78)); bas = np.sign(bas) * np.abs(bas) ** 0.6; rad = rad * (1 - 0.46 * smooth(0.34, 0, ol) * (1 - 0.35 * v) - 0.20 * smooth(0.3, 0, ol2) - 0.09 * smooth(0.3, 0, ol3) + 0.10 * bas * smooth(0.05, 0.3, v) + 0.05 * noise(qx * 3, qz * 3, v * 14, 79) + 0.10 * noise(qx, qz, v * 3, 74))
    if sap:  # bazalt şapka: köşeli, altı düz, ucu küt bir külah
        u = np.clip((v - kap) / (1 - kap), 0, 1); w = R * 0.45 * sap; kos = 1 + 0.26 * np.abs(noise(qx * 1.3 + 3, qz * 1.3, 0.3, 75)) + 0.10 * noise(qx * 4, qz * 4, u * 3, 76); pr = np.where(u < 0.10, mix(R * 0.25, w, smooth(0, 0.10, u)), w * np.where(u < 0.34, 1 - 0.10 * (u - 0.1), 0.976 - 1.18 * np.maximum(u - 0.34, 0) ** 0.9)); rad = np.where(v >= kap, np.maximum(pr, w * 0.10) * kos, rad)
    eg = 0.05 * R * v * np.array([np.sin(j * 3.1), np.cos(j * 1.7)]).reshape(2, 1, 1); px = x + rad * c + eg[0] * 4; pz = -(d) + rad * s + eg[1] * 4; py = g0 + v * T2 + (0.10 * rad * c * np.sin(j * 5.3) * (v >= kap) if sap else 0); P = np.stack([px, np.broadcast_to(py, px.shape), pz], -1).reshape(-1, 3); P = np.concatenate([P, [[P[-nt:, 0].mean(), P[-nt:, 1].max() + 0.02 * boy, P[-nt:, 2].mean()]]])
    a = np.arange(nv * nt).reshape(nv, nt); p, q, rr, ss = a[:-1], np.roll(a, -1, 1)[:-1], a[1:], np.roll(a, -1, 1)[1:]; I = np.stack([p, ss, q, p, rr, ss], -1).reshape(-1, 3); tp = a[-1]; I = np.concatenate([I, np.stack([tp, np.full(nt, nv * nt), np.roll(tp, -1)], -1)]); N = normals(P, I)
    if (N[: nt * nv // 2, 0] * np.broadcast_to(c, (nv, nt)).ravel()[: nt * nv // 2]).mean() < 0: I = I[:, ::-1]; N = -N
    kx = np.concatenate([np.broadcast_to(np.where(v >= kap, 1.0, 0.0), (nv, nt)).ravel(), [1.0 if sap else 0]]); CP.append(P); CN.append(N); CI.append(I + m); CX.append(kx); m += len(P)
    if d < 62 and (j < 11 or r.random() < 0.5):  # oyma pencere ve kapılar
        for _ in range(int(r.integers(3, 8))): NIS.append((j, r.uniform(0.18, 0.62), r.uniform(0.5, 2.6), boy))
    L[j] = (x, d, boy, R, siv, sap)
CPa, CNa, CIa, CXa = np.concatenate(CP), np.concatenate(CN), np.concatenate(CI), np.concatenate(CX)

print('oyuklar')
def nis(P, N, w, h):
    f = N * [1, 0.15, 1]; f /= np.linalg.norm(f); sag = np.cross([0, 1, 0], f); sag /= np.linalg.norm(sag); up = np.cross(f, sag); a = np.linspace(0, np.pi, 7); kon = [(-w / 2, 0), (w / 2, 0)] + [(np.cos(t) * w / 2, h * 0.62 + np.sin(t) * h * 0.38) for t in a]; o = P + f * 0.05; Q = np.array([o + sag * p + up * q for p, q in kon]); I = np.array([[0, k, k + 1] for k in range(1, len(kon) - 1)]); return Q, np.tile(f, (len(Q), 1)), I
OP, ON, OI = [], [], []; m2 = 0
for j, v, t, boy in NIS:
    P, N = CP[j], CN[j]; nt = 112 if L[j][1] < 60 else 72; nv = (len(P) - 1) // nt; k = int(v * nv) * nt + int(((t / (2 * np.pi)) % 1) * nt); yer = P[k]
    if yer[1] > 2.5 + 0.0 * boy and L[j][5]: continue
    w = 0.55 + 0.5 * ((j * 37 + int(t * 100)) % 10) / 10; q = nis(yer, N[k], w, w * 1.7); OP.append(q[0]); ON.append(q[1]); OI.append(q[2] + m2); m2 += len(q[0])
OP, ON, OI = np.concatenate(OP), np.concatenate(ON), np.concatenate(OI)

print('duvar'); DP, DI = [], []; m3 = 0
def tas(cx, cy, cz, w, h, dd, s):
    n = 7; u = np.linspace(-1, 1, n); P, I = [], []; a = np.arange(n * n).reshape(n, n); k = 0
    for ax in range(3):
        for si in (-1, 1): A, B = np.meshgrid(u, u, indexing='ij'); C = np.full_like(A, si); Q = np.stack({0: (C, A, B), 1: (B, C, A), 2: (A, B, C)}[ax], -1).reshape(-1, 3); J = quads(n, n) if si > 0 else quads(n, n)[:, ::-1]; J = J[:, ::-1]; P.append(Q); I.append(J + k); k += n * n
    P = np.concatenate(P); I = np.concatenate(I); l8 = (np.abs(P) ** 16).sum(1, keepdims=True) ** (1 / 16); Q = P / l8; S = np.array([w, h, dd]) / 2; W = Q * S; pp = W * 5 + s * 13.7; W = W * (1 + 0.07 * noise(pp[:, 0], pp[:, 1], pp[:, 2], 91)[:, None]) + 0.012 * noise(pp[:, 0] * 4, pp[:, 1] * 4, pp[:, 2] * 4, 92)[:, None] * Q; e = (_r.uniform(-1, 1, 3)) * [0.03, 0.06, 0.02]; W[:, 0], W[:, 2] = W[:, 0] + W[:, 2] * e[1], W[:, 2] - W[:, 0] * e[1]; W[:, 1] += W[:, 0] * e[2]; return W + [cx, cy, cz], I
_r = np.random.default_rng(5); DW = []
for sira, (y0, h) in enumerate(((0.0, 0.25), (0.23, 0.22))):
    for arka in (0, 1):
        x = -24 + _r.uniform(0, 0.4)
        while x < 24: w = _r.uniform(0.34, 0.78); hh = h * _r.uniform(0.92, 1.12); P, I = tas(x + w / 2, y0 + hh / 2, -4.08 - 0.27 * arka, w * 1.02, hh, 0.30, len(DP)); DP.append(P); DI.append(I + m3); m3 += len(P); DW.append(np.full(len(P), _r.uniform(0, 1))); x += w
DP, DI, DW = np.concatenate(DP), np.concatenate(DI), np.concatenate(DW); ND = normals(DP, DI)
_, inv = np.unique(np.round(DP / 0.002).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); T_ = np.zeros((inv.max() + 1, 3)); np.add.at(T_, inv, ND); ND = T_[inv]; ND /= np.linalg.norm(ND, axis=1, keepdims=True)  # kenarda ortak yön

print('ışık'); gv = np.array([[-40, -0.01, -4.4], [40, -0.01, -4.4], [40, -0.01, 20], [-40, -0.01, 20]]); V = np.concatenate([PA, CPa, DP, gv]); VI = np.concatenate([IA, CIa + len(PA), DI + len(PA) + len(CPa), np.array([[0, 1, 2], [0, 2, 3]]) + len(PA) + len(CPa) + len(DP)]); al = [PA, CPa, OP, DP]; g, a = pisir(np.concatenate(al), np.concatenate([NA, CNa, ON, ND]), V, VI, GUNES, isin=36, uzak=26); b = np.cumsum([len(q) for q in al])[:-1]; gA, gC, gO, gD = np.split(g, b); aA, aC, aO, aD = np.split(a, b)
# ek: güneş, açıklık, şapka ya da oyuk (0.5 üstü oyuk), kızıllık
def kizil(P): return smooth(-0.35, 0.5, noise(P[:, 0] * 0.02, -P[:, 2] * 0.03, 0, 95) + 0.9 * smooth(60, 125, -P[:, 2]) - 0.35)
bitki = np.clip(smooth(0.72, 0.93, NA[:, 1]) * smooth(-0.1, 0.35, fbm(PA[:, 0] * 0.22, PA[:, 2] * 0.22, 0, 96)), 0, 1); q = sade(PA, NA, IA, np.stack([gA, aA, bitki, kizil(PA)], 1), 38000); ag = dict(kaya=paket(*q))
q = sade(CPa, CNa, CIa, np.stack([gC, aC, CXa * 0.45, kizil(CPa)], 1), 46000); P, N, I, XX = q; n0 = len(P); P, N, I, XX = np.concatenate([P, OP]), np.concatenate([N, ON]), np.concatenate([I, OI + n0]), np.concatenate([XX, np.stack([gO, aO, np.ones(len(OP)), np.zeros(len(OP))], 1)]); ag['baca'] = paket(P, N, I, XX)
q = sade(DP, ND, DI, np.stack([gD, aD, DW, DW * 0], 1), 26000); ag['duvar'] = paket(*q)

print('ağaç'); r = np.random.default_rng(8); T = []
for j in range(900):
    d = 7 + 92 * r.random() ** 1.3; x = r.uniform(-1, 1) * (12 + d * 0.62); h = float(arazi(np.array([x]), np.array([d]))[0]); e = abs(float(arazi(np.array([x + 0.6]), np.array([d]))[0]) - h) / 0.6
    if e > 0.45 or min(np.hypot(x - q[0], d - q[1]) - q[3] * 1.25 for q in L) < 0: continue
    dal = noise(x * 0.09, d * 0.09, 0, 97)
    if d < 22: tur = r.choice([5, 6, 7], p=[.4, .35, .25])
    elif dal > 0.12: tur = r.choice([0, 1, 2, 3, 4], p=[.28, .24, .22, .1, .16])
    else: tur = r.choice([4, 5, 7, 2], p=[.2, .45, .3, .05])
    boy = {0: 8, 1: 7.5, 2: 3.6, 3: 4.6, 4: 3.2, 5: 1.0, 6: 0.55, 7: 1.0}[int(tur)] * r.uniform(0.7, 1.15); T.append([round(float(x), 2), round(h - 0.12, 2), round(-d, 2), round(boy, 2), int(tur)])
    if len(T) >= 210: break
print('  ', len(T))

print('resim'); sys.argv = ['mekan', str(K)]; import mekan
u = np.asarray(Image.open(K / 'kap-uzak.png').convert('RGB')).astype(np.float32); yy = np.linspace(0, 1, len(u))[:, None, None]; u = mix(u, np.array([224, 178, 170], np.float32), 0.10 + 0.22 * smooth(0.52, 0.62, yy)); Image.fromarray(np.clip(u, 0, 255).astype(np.uint8)).save(K / 'uzak-hava.png'); D_ = mekan.view('uzak-hava')
D_.update(ag=ag, agac=T, esya=kesme(K / 'kap-agac.png'), kaya=doku(K / 'sandstone_cracks_d.jpg', 1024, 82, (205, 182, 158)), kayaN=doku(K / 'sandstone_cracks_n.jpg', 1024, 88), zemin=doku(K / 'sandstone_blocks_08_d.jpg', 1024, 84, (178, 152, 122)), zeminN=doku(K / 'sandstone_blocks_08_n.jpg', 1024, 88))
yaz('kapadokya', 0, D_)
