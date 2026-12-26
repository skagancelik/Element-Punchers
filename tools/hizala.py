"""Boyanan yüzü kalıbın dış çizgisine oturtur: ressam model resmi birkaç piksel kaydırabilir.
Kullanım: python3 tools/hizala.py kalip.png boyanmis.png cikti.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd, optimize as op


def mask(p):
    a = np.asarray(Image.open(p).convert('RGB').resize((512, 512), Image.LANCZOS)).astype(int); bg = a[3:20, 3:60].reshape(-1, 3).mean(0)
    m = nd.binary_fill_holes(nd.binary_opening(np.abs(a - bg).max(2) > 16, iterations=2)); return nd.gaussian_filter(m.astype(float), 2)


K, A = mask(sys.argv[1]), mask(sys.argv[2]); W = np.ones_like(K); W[:430, :260] = 3  # yüz tarafı daha önemli
mat = lambda v: (np.array([[1 + v[0] / 100, v[1] / 100], [v[2] / 100, 1 + v[3] / 100]]), np.array([v[4], v[5]]))


def fark(v):
    M, s = mat(v); o = 256 - M @ np.array([256, 256]) + s
    return (W * np.abs(nd.affine_transform(A, M, o, order=1, mode='nearest') - K)).mean() + 1e-6 * np.square(v[:4]).sum()


r = op.minimize(fark, [0] * 6, method='Powell', options=dict(maxiter=40, xtol=.01, ftol=1e-5)); M, s = mat(r.x); print('fark', round(fark([0] * 6), 4), '->', round(r.fun, 4))
im = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((2048, 2048))); o = 1024 - M @ np.array([1024, 1024]) + s * 4
Image.fromarray(np.stack([nd.affine_transform(im[..., k], M, o, order=1, mode='nearest') for k in range(3)], 2)).save(sys.argv[3])
