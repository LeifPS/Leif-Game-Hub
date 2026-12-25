"""Federbälle. Ursprung = Korkmitte, +y = Flugrichtung (Kork voraus), Federn nach -y. Teile: Kork, Band, Federn, Kiele, Faden, zwei Extras."""
from netz3d import *
KO, BA, FE, KI, FA, E1, E2 = range(7)
C, S = np.cos, np.sin
rng = np.random.default_rng(7)
def mats(**k):
    d = dict(kork=('#f4f1e6', .55, 0, 0), band=('#1f7a4d', .4, 0, 0), feder=('#fbfaf5', .75, 0, 0), kiel=('#efe6cc', .5, 0, 0), faden=('#ffffff', .8, 0, 0), ex1=('#d6202c', .4, 0, 0), ex2=('#ffcf3f', .4, 0, 0)); d.update(k)
    return [[n, lin(v[0]), v[1], v[2], v[3], v[4] if len(v) > 4 else 0, 0] for n, v in d.items()]
def kork(N, r=.0132, m=KO, band=True):
    a = np.linspace(np.pi / 2, 0, 12); dreh(N, [(r * .93, -.0125), (r * 1.0, -.010), (r, 0)] + [(r * C(x), r * S(x)) for x in a[::-1]][1:], m, 28)
    dreh(N, [(0, -.0125), (r * .93, -.0125)], m, 28)
    if band: dreh(N, [(r * 1.012, -.0105), (r * 1.03, -.0095), (r * 1.03, -.0050), (r * 1.012, -.0040)], BA, 28)
def fahne(N, w, r0, r1, y0, y1, breite, dreh_, mat, n=7, q=5, spitz=.35, kiel=True, m2=KI):
    """eine Feder: Fahne mit gewölbter Fläche und Kiel, w = Winkel"""
    d = np.array([C(w), 0, S(w)]); t = np.array([-S(w), 0, C(w)]); t = t * C(dreh_) + d * S(dreh_); a = np.array([d * r0 + [0, y0, 0], d * r1 + [0, y1, 0]]); u = np.linspace(0, 1, n); s = np.linspace(-1, 1, q)
    M = a[0] + (a[1] - a[0]) * (.42 + .58 * u)[:, None]; b = breite * np.minimum(1, (u + .04) * 3.4) ** .6 * np.where(u > 1 - spitz, np.sqrt(np.clip(1 - np.clip((u - 1 + spitz) / spitz, 0, 1) ** 2.4, 0, 1)) * .75 + .25, 1)
    ax = (a[1] - a[0]) / np.linalg.norm(a[1] - a[0]); v = M[:, None] + t * (b[:, None] * s)[..., None] + d * (-.0016 * (s ** 2))[None, :, None] * 1.0; v[-1] -= ax * (.002 * s ** 2)[:, None]
    v = v.reshape(-1, 3); tr = gitter(n, q); nn = glatt(v, tr); nn *= np.sign(np.sum(nn * d, 1, keepdims=True) + 1e-9); N.add(v, nn, tr, mat)
    if kiel: schlauch(N, [a[0], M[0], a[1] - ax * .003], [.00085, .0008, .0004], m2, 5)
F = {}
def form(name, **mk):
    def g(f): F[name] = (f, mk); return f
    return g
@form('feder')
def _():
    N = Netz(); kork(N)
    for k in range(16): fahne(N, k * TAU / 16, .0098, .0325, -.0115, -.0760, .0070, .42, FE)
    for y, r in ((-.030, .0166), (-.041, .0204)): a = np.arange(48) / 48 * TAU; schlauch(N, np.c_[r * C(a), y + .0006 * S(16 * a), r * S(a)], .00075, FA, 5, True)
    return N
@form('nylon', feder=('#f6e23a', .35, 0, 0), kiel=('#e8cf1c', .4, 0, 0), faden=('#e8cf1c', .4, 0, 0), kork=('#ffffff', .4, 0, 0))
def _():
    N = Netz(); kork(N); R = lambda y: .0098 + (y + .0115) / (-.0645) * .0227
    for k in range(20): w = k * TAU / 20; schlauch(N, [(R(y) * C(w), y, R(y) * S(w)) for y in np.linspace(-.0115, -.075, 6)], np.linspace(.0010, .0006, 6), KI, 5)
    for y in (-.024, -.031, -.038, -.046, -.054, -.062, -.069, -.0755): a = np.arange(48) / 48 * TAU; schlauch(N, np.c_[R(y) * C(a), 0 * a + y, R(y) * S(a)], .0007, FA, 5, True)
    dreh(N, [(R(y) - .0004, y) for y in np.linspace(-.075, -.046, 6)], FE, 40); return N
@form('tulpe', kork=('#4f9a3a', .5, 0, 0), band=('#3c7a2c', .5, 0, 0), feder=('#e8305a', .55, 0, 0), kiel=('#ffb0c4', .5, 0, 0), ex1=('#ffd23f', .5, 0, 0))
def _():
    N = Netz(); kork(N, band=False)
    for ring, (n, r, b, o) in enumerate(((3, .030, .0225, 0), (3, .027, .0225, .5))):
        for k in range(n):
            w = (k + o) * TAU / n; u = np.linspace(0, 1, 12); s = np.linspace(-1, 1, 9); R = .010 + (r - .010) * S(np.pi * .5 * np.minimum(1, u * 1.35)) - .004 * u ** 3; b2 = b * S(np.pi * (u * .90 + .09)) ** .7; y = -.010 - .072 * u
            v = np.stack([R[:, None] * C(w + s * b2[:, None] / np.maximum(R[:, None], .014)), np.broadcast_to(y[:, None], (12, 9)) + .004 * (s ** 2) * u[:, None], R[:, None] * S(w + s * b2[:, None] / np.maximum(R[:, None], .014))], -1).reshape(-1, 3); t = gitter(12, 9); nn = glatt(v, t); nn *= np.sign(np.sum(nn * v * [1, 0, 1], 1, keepdims=True) + 1e-9); N.add(v, nn, t, FE)
    for k in range(6): w = k * TAU / 6; schlauch(N, [(0, -.012, 0), (.008 * C(w), -.04, .008 * S(w)), (.012 * C(w), -.060, .012 * S(w))], .0008, E1, 5); kugel(N, (.012 * C(w), -.062, .012 * S(w)), .0024, E1, 8)
    return N
@form('schirm', kork=('#8a5a34', .4, 0, 0), feder=('#d6202c', .5, 0, 0), ex1=('#ffffff', .5, 0, 0), kiel=('#c9ccd2', .25, 1, 0))
def _():
    N = Netz(); kork(N, .0095, band=False); schlauch(N, [(0, 0, 0), (0, -.070, 0)], .0016, KI, 8); n = 8; q = 6; u = np.linspace(0, 1, 9)
    for k in range(n):
        s = np.linspace(0, 1, q); w = (k + s) * TAU / n; R = .037 * S(np.pi / 2 * u); y = -.0265 - .042 * (1 - C(np.pi / 2 * u)) + 0; ein = 1 - .10 * S(np.pi * s); v = np.stack([R[:, None] * C(w) * ein, y[:, None] * np.ones(q) - .0 + .006 * S(np.pi * s) * u[:, None] ** 3, R[:, None] * S(w) * ein], -1).reshape(-1, 3); t = gitter(9, q); nn = glatt(v, t); nn *= np.sign(np.sum(nn * (v - [0, -.07, 0]), 1, keepdims=True) + 1e-9); N.add(v, nn, t, FE if k % 2 else E1)
        a = k * TAU / n; schlauch(N, [(R_ * C(a), y_ - .0006, R_ * S(a)) for R_, y_ in zip(R, y)], .0007, KI, 5)
    return N
@form('qualle', kork=('#ff8ad8', .2, 0, 0, .5), feder=('#c86bff', .2, 0, 0, .8), ex1=('#7ff0ff', .3, 0, 0, 1.2), ex2=('#ffd0f4', .3, 0, 0, .8))
def _():
    N = Netz(); a = np.linspace(0, np.pi / 2, 12); dreh(N, [(.030 * S(x) * (1 + .05 * S(6 * x)), .014 - .034 * (1 - C(x))) for x in a] + [(.0285, -.024), (.024, -.023)], KO, 40)
    for k in range(12):
        w = k * TAU / 12; r = .024 if k % 2 else .013; L = .075 if k % 2 else .055; t = np.linspace(0, 1, 14); ph = rng.random() * 6; schlauch(N, np.c_[(r + .004 * S(t * 9 + ph)) * C(w) , -.020 - L * t, (r + .004 * C(t * 9 + ph)) * S(w)], np.linspace(.0022 if k % 2 == 0 else .0012, .0004, 14), E1 if k % 2 else FE, 6)
    for k in range(9): w = k * 2.4; r = .014 + .0015 * k; kugel(N, (r * C(w), .014 - .034 * (1 - np.sqrt(max(0, 1 - (r / .030) ** 2))) , r * S(w)), .0022, E2, 8)
    return N
@form('rakete', kork=('#d6202c', .3, .1, 0), band=('#c9ccd2', .3, .6, 0), feder=('#f2f3f5', .3, .1, 0), ex1=('#d6202c', .3, .1, 0), ex2=('#7fd6f0', .1, .2, 0, .6), kiel=('#3a3e46', .3, .8, 0))
def _():
    N = Netz(); x = np.linspace(0, 1, 12); dreh(N, [(.0175 * np.sqrt(1 - t ** 1.8), -.012 + .040 * t) for t in x], KO, 28); dreh(N, [(.0140, -.060), (.0172, -.045), (.0182, -.028), (.0175, -.012)], FE, 28); dreh(N, [(.0184, -.0145), (.0184, -.011)], BA, 28); dreh(N, [(.0085, -.070), (.0135, -.074), (.0100, -.060), (.0140, -.060)][::1], KI, 20)
    for k in range(3): kugel(N, (.0168 * C(k * TAU / 3), -.027, .0168 * S(k * TAU / 3)), (.0058, .0058, .0058), E2, 14); w = (k + .5) * TAU / 3; M = np.array([[C(w), 0, -S(w)], [0, 1, 0], [S(w), 0, C(w)]]); Q = Netz(); platte(Q, runder_([(.014, -.030), (.036, -.064), (.034, -.082), (.013, -.060)]), -.0016, .0016, E1); T = np.eye(4); T[:3, :3] = M; N.join(Q, T)
    return N
def runder_(P): return gleich(weich(gleich(np.array(P, float), 24), 1), 24)
@form('kristall', kork=('#dff4ff', .08, .3, 0, .4), feder=('#7ab8ff', .08, .3, 0, .6), ex1=('#c9a8ff', .08, .3, 0, .8), band=('#e9ae2c', .2, 1, 0))
def _():
    N = Netz()
    def spitz(c, d, l, r, m, k=6):
        d = np.asarray(d, float); d /= np.linalg.norm(d); x = np.cross(d, [.2, .1, 1]); x /= np.linalg.norm(x); y = np.cross(d, x); a = np.arange(k) / k * TAU; R = np.outer(C(a), x) + np.outer(S(a), y); c = np.asarray(c, float); A = c - d * l * .22; B = c + R * r; B2 = c + R * r * .9 + d * l * .55; D = c + d * l
        for i in range(k):
            j = (i + 1) % k
            for T in ((A, B[j], B[i]), (B[i], B[j], B2[j]), (B[i], B2[j], B2[i]), (D, B2[i], B2[j])): T = np.array(T); n = np.cross(T[1] - T[0], T[2] - T[0]); n *= np.sign(n @ (T.mean(0) - c - d * l * .25)); N.add(T, np.tile(n, (3, 1)), [[0, 1, 2]], m)
    spitz((0, -.004, 0), (0, 1, 0), .024, .0125, KO, 8)
    for k in range(8): w = k * TAU / 8; spitz((.008 * C(w), -.016, .008 * S(w)), (C(w) * .42, -1, S(w) * .42), .062 if k % 2 else .050, .0066, FE if k % 2 else E1)
    dreh(N, [(.0125, -.014), (.0138, -.011), (.0138, -.007), (.0125, -.004)], BA, 24); return N
@form('huhn', kork=('#ffd84a', .8, 0, 0), feder=('#ffe88a', .85, 0, 0), kiel=('#ffd84a', .8, 0, 0), ex1=('#f2861c', .5, 0, 0), ex2=('#121316', .15, 0, 0), band=('#e23a3a', .6, 0, 0))
def _():
    N = Netz(); kugel(N, (0, 0, 0), (.0190, .0185, .0190), KO, 26); schlauch(N, [(0, .015, .004), (0, .0245, .0045), (0, .030, .003)], [.0062, .0042, .0004], E1, 8)
    for s in (-1, 1): kugel(N, (s * .0105, .0095, .0125), .0030, E2, 10); kugel(N, (s * .0098, .0112, .0148), .0010, FA, 6); M = np.eye(3); kugel(N, (s * .0215, -.020, -.001), (.0055, .0165, .0095), KI, 14)
    for k in range(3): kugel(N, (0, .006 - k * .0065, .0190 - .001 * k * k), (.0024, .0052, .0044), BA, 10)
    for k in range(14): fahne(N, k * TAU / 14, .0120, .0300, -.009, -.068, .0085, .42, FE, kiel=False)
    return N
@form('krone', kork=('#b0122a', .6, 0, 0), band=('#f0b32c', .2, 1, 0), feder=('#f0b32c', .2, 1, 0), ex1=('#d6202c', .1, .3, 0, .4), ex2=('#5b9dff', .1, .3, 0, .4))
def _():
    N = Netz(); kork(N, .0150, band=False); n = 10; m = 60; a = np.arange(m + 1) / m * TAU; z = np.abs(((a / TAU * n) % 1) * 2 - 1); u = np.linspace(0, 1, 6)
    R = lambda y: .0165 + (-.010 - y) / .058 * .0165
    for off, sg in ((0, 1), (-.0016, -1)):
        yu = -.040 - .032 * (1 - z) ** 1.0; Y = -.010 + (yu + .010) * u[:, None]; v = np.stack([(R(Y) + off) * C(a), Y, (R(Y) + off) * S(a)], -1).reshape(-1, 3); t = gitter(6, m + 1); nn = np.stack([np.broadcast_to(C(a), Y.shape), 0 * Y + .28, np.broadcast_to(S(a), Y.shape)], -1).reshape(-1, 3) * sg; N.add(v, nn, t, FE)
    dreh(N, [(.0162, -.018), (.0195, -.0165), (.0192, -.0095), (.0160, -.008)], BA, 40)
    for k in range(n): w = (k + .5) * TAU / n; r = R(-.0745) ; kugel(N, (r * C(w), -.0745, r * S(w)), .0036, E1 if k % 2 else E2, 10); r = R(-.028) + .0004; kugel(N, (r * C(w), -.030, r * S(w)), (.0030, .0036, .0030), E2 if k % 2 else E1, 10)
    return N
@form('muffin', kork=('#f7a8c8', .35, 0, 0), feder=('#8a5a34', .8, 0, 0), band=('#ffffff', .5, 0, 0), ex1=('#d6202c', .15, 0, 0), kiel=('#e8d2b0', .8, 0, 0))
def _():
    N = Netz(); t = np.linspace(0, 1, 90); w = t * TAU * 3.2; r = .0225 * (1 - t) ** .75; schlauch(N, np.c_[r * C(w), -.014 + .030 * t, r * S(w)], .0082 * (1 - t * .55), KO, 12); dreh(N, [(.021, -.016), (.018, .000), (.010, .012), (0, .018)], KO, 24); kugel(N, (0, .021, 0), .0068, E1, 14); schlauch(N, [(0, .026, 0), (.002, .033, .001)], .0007, FE, 5)
    m = 80; a = np.arange(m + 1) / m * TAU; f = 1 + .035 * np.sign(S(20 * a)) * np.abs(S(20 * a)) ** .5; u = np.linspace(0, 1, 4); v = np.stack([(.0295 - .0085 * u[:, None]) * f * C(a), np.broadcast_to((-.014 - .042 * u)[:, None], (4, m + 1)), (.0295 - .0085 * u[:, None]) * f * S(a)], -1).reshape(-1, 3); tr = gitter(4, m + 1); nn = glatt(v, tr); nn *= np.sign(np.sum(nn * v * [1, 0, 1], 1, keepdims=True)); N.add(v, nn, tr, FE); dreh(N, [(0, -.056), (.0205, -.056)], FE, 40)
    for k in range(34): a = rng.random() * TAU; y = rng.uniform(0, .85); R = .0245 * (1 - y) ** .75 + .0045; p = np.array([R * C(a), -.012 + .032 * y, R * S(a)]); d = rng.normal(size=3) * .0022; schlauch(N, [p - d, p + d], .0009, BA, 5)
    return N
if __name__ == '__main__':
    for k, (f, mk) in F.items(): schreibe('ball_' + k, f(), mats(**mk))
