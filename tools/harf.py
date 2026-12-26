"""Barlow Condensed harflerinin dış çizgilerini js/harf.js dosyasına çıkarır, js/yazi.js bunlardan üç boyutlu yazı kurar.
Kullanım: pip install fonttools brotli; python3 tools/harf.py"""
import json, pathlib
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

K = pathlib.Path(__file__).parent.parent
CH = 'ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZabcçdefgğhıijklmnoöpqrsştuüvwxyz0123456789+-–=/.,:;!?()\'’&%·* '
out = {}
for w in (800, 900):
    G = {}
    for part in ('', '-ext'):
        f = TTFont(K / 'css' / 'font' / f'barlow-{w}i{part}.woff2'); cm, gs = f.getBestCmap(), f.getGlyphSet()
        for c in CH:
            if c in G or ord(c) not in cm: continue
            pen = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(pen); L = []
            for op, a in pen.value:
                if op == 'moveTo': L.append([[round(v) for v in a[0]]])
                elif op == 'lineTo': L[-1].append([round(v) for v in a[0]])
                elif op == 'qCurveTo':  # ardışık denetim noktaları arasına ara nokta konur
                    q = list(a)
                    for i in range(len(q) - 1):
                        e = q[i + 1] if i == len(q) - 2 else ((q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2)
                        L[-1].append([round(v) for v in (*q[i], *e)])
            G[c] = [round(gs[cm[ord(c)]].width), L]
    miss = [c for c in CH if c not in G]; print(w, len(G), 'eksik:', miss); out[w] = G
(K / 'js' / 'harf.js').write_text('// tools/harf.py üretti, elle değiştirme. Barlow Condensed (SIL OFL 1.1) harf çizgileri.\n(globalThis.EP = globalThis.EP || {}).harf = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
