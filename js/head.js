// Kafa: profil çizgisi, yüz genişliği, burun ve dudak yükseklikleri nokta nokta çizilir, aradaki yüzey bunlardan kurulur.
// Ölçüler metre, orijin kafa kemiği, +z yüzün baktığı yön. Gözler boyanır, ağda yalnızca hafif çukuru vardır.
(function (g) {
  const EP = (g.EP = g.EP || {}), A = EP.body, { cap, ell, fn } = EP.mesh.P, N = 640, Y0 = -0.035, Y1 = 0.225;
  // [y, değer] noktalarından taşma yapmayan yumuşak eğri, tabloya dökülür
  const curve = (L) => {
    L = L.slice().sort((a, b) => a[0] - b[0]); const n = L.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((L[i + 1][1] - L[i][1]) / (L[i + 1][0] - L[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
    const T = new Float64Array(N + 2); for (let q = 0, i = 0; q < N + 2; q++) { const y = Y0 + ((Y1 - Y0) * q) / N; while (i < n - 2 && y > L[i + 1][0]) i++; const h = L[i + 1][0] - L[i][0], t = Math.max(0, Math.min(1, (y - L[i][0]) / h)), a = t * t, b = a * t; T[q] = (2 * b - 3 * a + 1) * L[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * L[i + 1][1] + (b - a) * h * m[i + 1]; }
    return (y) => { const u = ((Math.max(Y0, Math.min(Y1, y)) - Y0) / (Y1 - Y0)) * N, i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i); };
  };
  const G = (v, w) => Math.exp(-(v * v) / (w * w));
  // Eğriler kısa orta yüze göre yazıldı. kat gerçek yüksekliği eğri yüksekliğine çevirir: gözler ve kaşlar 9 mm yukarıda, burun gerçek boyunda durur
  const kat = curve([[-0.035, -0.035], [0.02, 0.02], [0.041, 0.041], [0.0845, 0.0755], [0.099, 0.0885], [0.145, 0.138], [0.225, 0.225]]);
  // o: f kadın, jaw çene köşesi, chin çene ucu genişliği, nose burun, lip dudak, brow kaş kemiği, thick boyun
  const shape = (o) => {
    const { f = 0, jaw = 1, chin = 1, nose = 1, lip = 1, brow = 0 } = o, J = jaw - 1, Q = (chin - 1) * 0.006;
    // burunsuz ve dudaksız yüz profili: alın, göz çukuru, üst çene, dudak altı, çene ucu
    const front = curve([[0.213, 0.004], [0.208, 0.03], [0.198, 0.052], [0.182, 0.07], [0.162, 0.083], [0.14, 0.0905], [0.12, 0.0925], [0.102, f ? 0.0905 : 0.092 + brow * 0.0008], [0.088, 0.0865], [0.074, 0.086], [0.06, 0.0875], [0.045, 0.089], [0.03, 0.0885], [0.018, 0.0875], [0.005, 0.0835], [-0.003, 0.0835], [-0.01, 0.0855], [-0.0165, 0.0835], [-0.0215, 0.076], [-0.0245, 0.062]]);
    const back = curve([[0.213, -0.006], [0.208, -0.035], [0.198, -0.062], [0.18, -0.088], [0.15, -0.108], [0.12, -0.113], [0.09, -0.107], [0.06, -0.09], [0.045, -0.076], [0.034, -0.058], [0.0245, -0.034], [0.014, -0.008], [0.003, 0.016], [-0.007, 0.035], [-0.0155, 0.049], [-0.0215, 0.056], [-0.0245, 0.058]]);
    const width = curve([[0.213, 0.006], [0.208, 0.026], [0.198, 0.044], [0.182, 0.058], [0.162, 0.069], [0.14, 0.0755], [0.118, 0.0775], [0.098, 0.0755], [0.08, 0.0735], [0.066, 0.0718], [0.052, 0.0685 + J * 0.01], [0.038, 0.064 + J * 0.035], [0.024, 0.0575 + J * 0.05], [0.01, 0.047 + J * 0.05], [-0.003, 0.0345 + J * 0.035 + Q * 0.6], [-0.013, 0.0225 + J * 0.02 + Q], [-0.0205, 0.0125 + Q], [-0.0245, 0.004 + Q * 0.5]]);
    // burun: kökten uca hafif kavisli sırt, uçtan dudağa kısa taban
    const b = f ? 0 : 0.0028, rise = curve([[0.1, 0], [0.091, 0.001 + b * 0.5], [0.083, 0.0035 + b], [0.074, 0.0075 + b * 1.2], [0.064, 0.0128 + b], [0.055, 0.0178 + b * 0.6], [0.049, 0.0212 + b * 0.2], [0.0452, 0.0222], [0.042, 0.0204], [0.0393, 0.0152], [0.0365, 0.0085], [0.033, 0.0032], [0.0285, 0.0008], [0.025, 0]].map(([y, v]) => [y, v * (f ? 0.84 : 0.97 + (nose - 1) * 0.6)]));
    const nw = curve([[0.1, 0.007], [0.085, 0.0062], [0.07, 0.0066], [0.058, 0.0078], [0.049, 0.0092], [0.043, 0.0102], [0.037, 0.0098], [0.03, 0.007]].map(([y, v]) => [y, v * (f ? 0.94 : 1.1) * (0.6 + nose * 0.4)]));
    const lips = (x, y) => lip * ((f ? 0.0058 : 0.0046) * G(y - 0.0208, 0.0042) * G(x, 0.0165) + 0.0056 * G(y - 0.0115, 0.0044) * G(x, 0.0145) - 0.0011 * G(y - 0.0163, 0.0022) * G(x, 0.02));
    const relief = (x, y) => rise(y) * G(x, nw(y)) + 0.0045 * nose * G(Math.abs(x) - 0.0105, 0.0048) * G(y - 0.0415, 0.005) + lips(x, y) - 0.0072 * G(Math.abs(x) - 0.029, 0.0155) * G(y - 0.0765, 0.0095) + 0.0036 * G(Math.abs(x) - 0.0315, 0.0125) * G(y - 0.0752, 0.0058) + 0.0016 * G(Math.abs(x) - 0.031, 0.016) * G(y - 0.0865, 0.0032) - 0.0016 * G(Math.abs(x) - 0.0235 - (0.0415 - y) * 0.35, 0.0042) * G(y - 0.03, 0.0105) + (0.0022 * G(Math.abs(x) - 0.043, 0.017) * G(y - 0.055, 0.013)) + (0.0008 + brow * 0.0022) * G(Math.abs(x) - 0.026, 0.02) * G(y - 0.097, 0.007);
    const val = (x, yy, z) => { const y = kat(yy), F = front(y), K = back(y), d = (F - K) / 2, c = (F + K) / 2, w = width(y); let r = z - c; if (r > 0) r -= relief(x, y) * Math.min(1, r / (d * 0.55)); const a = Math.abs(x) / w, e = Math.abs(r) / d, p = r > 0 ? 2.25 : 2; return ((a ** p + e ** p) ** (1 / p) - 1) * Math.min(w, d); };
    return { val, at: (x, y) => { let a = 0.0, b = 0.14; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; val(x, y, m) < 0 ? (a = m) : (b = m); } return a; } };
  };
  A.faceShape = shape;
  // Boyanacak gözün yeri ve biçimi: iç ve dış köşe, kapak yükseklikleri, iris, kaş ve ağız
  A.eyeOf = (o) => (o.f ? { x0: 0.0165, x1: 0.0468, y: 0.0832, tilt: 0.0035, up: 0.0072, dn: 0.0042, ix: 0.0314, iy: 0.0846, ir: 0.0061, by: 0.0985, mouth: 0.0228 } : { x0: 0.017, x1: 0.0462, y: 0.0836, tilt: 0.0022, up: 0.0056, dn: 0.0038, ix: 0.0314, iy: 0.0845, ir: 0.0058, by: 0.0962, mouth: 0.0252 });
  A.head = (o) => {
    const S = shape(o), e = 0.0012, thick = o.thick || 0.05; // değer gerçek uzaklığa eğime bölünerek yaklaştırılır
    const d = (x, y, z) => { const over = Math.max(y - 0.213, -0.0245 - y, 0), v = S.val(x, y, z), a = S.val(x + e, y, z) - v, b = S.val(x, y + e, z) - v, c = S.val(x, y, z + e) - v, q = v / Math.max(0.6, Math.sqrt(a * a + b * b + c * c) / e); return over ? Math.hypot(Math.max(q, 0), over) : q; };
    return [fn('head', d, [-0.09, -0.0255, -0.118], [0.09, 0.214, 0.116], 0.012),
      ell('@head', [0.0745, 0.068, -0.014], [0.0062, 0.031, 0.0168], 0.006, { rot: [0.2, 0.42, -0.12] }), ell('@head', [0.0825, 0.072, -0.0105], [0.0052, 0.0175, 0.0085], 0.004, { sub: 1, rot: [0.2, 0.42, 0] }),
      cap('neck', [0, -0.01, -0.004 - Math.max(0, thick - 0.046)], [0, 0.125, -Math.max(0, thick - 0.046) * 0.9], thick, thick * 0.9, 0.014)];
  };
})(globalThis);
