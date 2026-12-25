"""Spielfiguren als Abstandsfunktionen (weiche Verschmelzung), per Marching Cubes zu Netzen gemacht und an 15 Knochen gehängt.
Ruhehaltung: T-Pose, Blick nach -z, Boden y = 0, Höhe rund 1,78 m. uv.x = Knochen0*16+Knochen1, uv.y = Gewicht von Knochen0."""
from netz3d import *
from skimage.measure import marching_cubes
import fast_simplification
HAUT, TRI, HOSE, SOCKE, SCHUH, SOHLE, BAND, AUGE, HAAR, KRAGEN = range(10)
MATS = [['haut', lin('#d9a07a'), .62, 0, 0], ['trikot', lin('#d6202c'), .78, 0, 70], ['hose', lin('#1b1d22'), .8, 0, 71], ['socke', lin('#f3f4f2'), .9, 0, 0], ['schuh', lin('#f3f4f2'), .45, 0, 0], ['sohle', lin('#d6202c'), .6, 0, 0], ['band', lin('#ffffff'), .9, 0, 0], ['auge', lin('#121418'), .15, 0, 0], ['haar', lin('#3a2417'), .7, 0, 0], ['kragen', lin('#ffffff'), .8, 0, 0]]
MATS = [[*m, 0, 0] for m in MATS]
# Knochen: Segmente für die Gewichtung und Nachbarn
KN = [('becken', [(-.07, .95, 0, .07, .95, 0), (0, .93, 0, 0, 1.06, 0)], (1, 9, 12)), ('brust', [(0, 1.14, 0, 0, 1.40, 0), (-.125, 1.40, 0, .125, 1.40, 0)], (0, 2, 3, 6)), ('kopf', [(0, 1.56, 0, 0, 1.75, 0)], (1,)),
      ('oaR', [(.21, 1.42, 0, .45, 1.42, 0)], (1, 4)), ('uaR', [(.49, 1.42, 0, .72, 1.42, 0)], (3, 5)), ('haR', [(.76, 1.42, 0, .86, 1.42, 0)], (4,)), ('oaL', [(-.21, 1.42, 0, -.45, 1.42, 0)], (1, 7)), ('uaL', [(-.49, 1.42, 0, -.72, 1.42, 0)], (6, 8)), ('haL', [(-.76, 1.42, 0, -.86, 1.42, 0)], (7,)),
      ('obR', [(.10, .84, 0, .105, .53, 0)], (0, 10)), ('ubR', [(.105, .45, 0, .105, .12, 0)], (9, 11)), ('fuR', [(.108, .045, .02, .108, .035, -.13)], (10,)), ('obL', [(-.10, .84, 0, -.105, .53, 0)], (0, 13)), ('ubL', [(-.105, .45, 0, -.105, .12, 0)], (12, 14)), ('fuL', [(-.108, .045, .02, -.108, .035, -.13)], (13,))]
def seg(P, s): a, b = np.array(s[:3]), np.array(s[3:]); d = b - a; t = np.clip((P - a) @ d / (d @ d), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1)
def gewichte(P, nur=None, k=.030):
    D = np.stack([np.min([seg(P, s) for s in segs], 0) for _, segs, _ in KN], 1)
    if nur is not None: D[:, [i for i in range(15) if i not in nur]] = 99
    b0 = D.argmin(1); b1 = np.empty(len(P), int); w = np.empty(len(P))
    for i in range(len(P)):
        n = [j for j in KN[b0[i]][2] if D[i, j] < 90]
        if not n: b1[i] = b0[i]; w[i] = 1; continue
        j = min(n, key=lambda q: D[i, q]); b1[i] = j; w[i] = 1 / (1 + np.exp(-(D[i, j] - D[i, b0[i]]) / k * 1.6))
    return np.c_[(b0 * 16 + b1) / 65535, w]
# ---- Abstandsfunktionen: X ist (…,3) ----
def ell(c, r): c, r = np.array(c), np.array(r); return lambda X: (lambda q: (np.linalg.norm(q, axis=-1) - 1) * r.min() * .5 + (np.linalg.norm(q, axis=-1) - 1) * np.linalg.norm(q * r, axis=-1) / np.maximum(np.linalg.norm(q, axis=-1), 1e-6) * .5)((X - c) / r)
def kap(a, b, r0, r1=None):
    a, b = np.array(a, float), np.array(b, float); r1 = r0 if r1 is None else r1; d = b - a
    def f(X): t = np.clip((X - a) @ d / (d @ d), 0, 1); return np.linalg.norm(X - a - t[..., None] * d, axis=-1) - (r0 + (r1 - r0) * t)
    return f
def box(c, h, r=.01, M=None):
    c, h = np.array(c), np.array(h) - r
    def f(X): q = X - c; q = q if M is None else q @ M; q = np.abs(q) - h; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
    return f
def eb(n, d): n = np.array(n, float); return lambda X: X @ n - d  # behält die Seite mit X·n < d
def ver(k, *F):
    def f(X):
        v = F[0](X)
        for g in F[1:]: w = g(X); h = np.clip(.5 + .5 * (w - v) / k, 0, 1); v = w * (1 - h) + v * h - k * h * (1 - h)
        return v
    return f
def schnitt(*F): return lambda X: np.max([f(X) for f in F], 0)
def ohne(f, *G): return lambda X: np.max([f(X)] + [-g(X) for g in G], 0)
def dazu(*F): return lambda X: np.min([f(X) for f in F], 0)
def spiegel(f): return lambda X: f(X * np.array([-1, 1, 1]))
def wulst(f, a): return lambda X: f(X) - a
def netz(N, f, lo, hi, mat, h=.007, ziel=900, nur=None, k=.03):
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; X = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = f(X)
    v, t, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); v += lo
    if len(t) > ziel: v, t = fast_simplification.simplify(v.astype('f4'), t.astype('i4'), target_reduction=1 - ziel / len(t), agg=3)
    v = v.astype(float); e = 1e-3; nn = np.stack([f(v + np.eye(3)[i] * e) - f(v - np.eye(3)[i] * e) for i in range(3)], 1); g = glatt(v, t); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); g *= np.sign(np.sum(g * nn, 1, keepdims=True) + 1e-9)
    N.add(v, nn * .6 + g * .4, t, mat, gewichte(v, nur, k)); return N

def beide(N, f, lo, hi, mat, nurR, nurL, **k):  # rechte Seite bauen und spiegeln
    netz(N, f, lo, hi, mat, nur=nurR, **k); netz(N, spiegel(f), (-hi[0], lo[1], lo[2]), (-lo[0], hi[1], hi[2]), mat, nur=nurL, **k)

def kopf(N, augen=True, m=HAUT):
    f = ver(.03, ell((0, 1.655, .004), (.080, .108, .098)), ell((0, 1.600, -.022), (.058, .062, .068)), kap((0, 1.44, .014), (0, 1.58, .008), .050)); f = ver(.012, f, ell((0, 1.636, -.100), (.011, .021, .016)), ell((.081, 1.642, .008), (.010, .026, .017)), ell((-.081, 1.642, .008), (.010, .026, .017)))
    netz(N, f, (-.11, 1.44, -.14), (.11, 1.79, .13), m, .0065, 1500, (1, 2))
    if augen:
        for s in (-1, 1):
            kugel(N, (s * .031, 1.660, -.0905), (.0090, .0135, .0065), AUGE, 12, uv=(34 / 65535, 1)); kugel(N, (s * .0285, 1.665, -.0965), (.0026, .0032, .0020), KRAGEN, 6, uv=(34 / 65535, 1)); schlauch(N, [(s * .018, 1.686, -.0955), (s * .032, 1.690, -.0915), (s * .046, 1.685, -.081)], [.0028, .0036, .0020], HAAR, 6, uv=(34 / 65535, 1))
        schlauch(N, [(-.019, 1.597, -.0880), (0, 1.5925, -.0915), (.019, 1.597, -.0880)], [.0016, .0026, .0016], AUGE, 6, uv=(34 / 65535, 1))
def faust(m=HAUT):  # greift um die Achse (.80, y, 0)
    c = .797; F = [ell((.765, 1.42, .010), (.030, .040, .026))]
    for i, y in enumerate((-.030, -.010, .010, .030)):
        a = np.linspace(.35, -3.6, 9); P = [(c + .0225 * np.cos(q), 1.42 + y, .0225 * np.sin(q)) for q in a]; F += [kap(P[j], P[j + 1], .0098 - .0004 * i) for j in range(8)]
    F += [kap((.762, 1.448, .012), (.790, 1.462, -.018), .0112, .0100), kap((.790, 1.462, -.018), (.812, 1.452, -.026), .0100, .0085)]; return ver(.009, *F)
def handL():
    F = [ell((.775, 1.42, 0), (.040, .016, .036))]
    for z, l in ((-.027, .060), (-.009, .072), (.009, .068), (.026, .054)): F += [kap((.800, 1.42, z), (.800 + l * .5, 1.417, z * 1.12), .0095, .0088), kap((.800 + l * .5, 1.417, z * 1.12), (.800 + l, 1.403, z * 1.15), .0088, .0074)]
    F += [kap((.755, 1.418, -.026), (.792, 1.408, -.056), .0115, .0088)]; return ver(.010, *F)
def arme(N, r=1., m=HAUT, hand=True, h=.007, ab=0.):
    f = ver(.03, kap((.20, 1.42, 0), (.45, 1.42, 0), .047 * r, .039 * r), kap((.47, 1.42, 0), (.70, 1.42, 0), .040 * r, .0265 * r), ell((.545, 1.42, .003), (.095, .043 * r, .041 * r)), kap((.70, 1.42, 0), (.76, 1.42, 0), .0265 * r, .027 * r))
    f = schnitt(f, eb((-1, 0, 0), -ab)) if ab else f; netz(N, f, (.17, 1.34, -.08), (.80, 1.50, .08), m, h, 1000, (3, 4, 5)); netz(N, spiegel(f), (-.80, 1.34, -.08), (-.17, 1.50, .08), m, h, 1000, (6, 7, 8))
    if hand: netz(N, faust(), (.72, 1.35, -.06), (.86, 1.50, .06), m, .0042, 1700, (5,)); netz(N, spiegel(handL()), (-.90, 1.36, -.09), (-.72, 1.46, .06), m, .0042, 1000, (8,))
def beine(N, m=HAUT, oben=2.):
    f = ver(.03, kap((.100, .88, 0), (.105, .52, 0), .080, .054), kap((.105, .47, 0), (.105, .10, 0), .050, .034), ell((.105, .365, .020), (.046, .115, .046)), ell((.105, .49, -.012), (.047, .050, .046))); f = schnitt(f, eb((0, 1, 0), oben)); beide(N, f, (.0, .10, -.11), (.20, .92, .11), m, (9, 10, 11), (12, 13, 14), h=.0085, ziel=900)
def schuhe(N):
    f = schnitt(ver(.03, ell((.108, .046, -.060), (.046, .046, .118)), ell((.107, .058, .030), (.042, .062, .056)), kap((.106, .09, .022), (.106, .115, .020), .041)), eb((0, -1, 0), -.016), eb((0, 1, 0), .112)); beide(N, f, (.05, .0, -.20), (.17, .125, .11), SCHUH, (11,), (14,), h=.0062, ziel=800)
    s = schnitt(ver(.03, ell((.108, .012, -.060), (.050, .040, .126)), ell((.107, .012, .034), (.045, .040, .060))), eb((0, -1, 0), 0), eb((0, 1, 0), .022)); beide(N, s, (.045, -.01, -.20), (.17, .03, .115), SOHLE, (11,), (14,), h=.0058, ziel=420)
    for s in (-1, 1):
        for k in range(4): schlauch(N, [(s * .108 - .022, .089 - k * .009, -.030 - k * .021), (s * .108, .096 - k * .009, -.032 - k * .021), (s * .108 + .022, .089 - k * .009, -.030 - k * .021)], .0030, KRAGEN, 6, uv=((11 if s > 0 else 14) * 17 / 65535, 1))
def socken(N, y=.205): f = schnitt(kap((.105, .30, .006), (.105, .06, .008), .050, .040), eb((0, 1, 0), y)); beide(N, f, (.04, .05, -.07), (.17, y + .02, .08), SOCKE, (10, 11), (13, 14), h=.007, ziel=360)
def hose(N, m=HOSE, lang=.62, weit=1.):
    f = ver(.045, ell((0, .960, .004), (.158, .110, .112)), kap((.098, .93, .002), (.112, lang, .002), .090 * weit, .099 * weit), kap((-.098, .93, .002), (-.112, lang, .002), .090 * weit, .099 * weit)); f = schnitt(f, eb((0, -1, 0), -lang), eb((0, 1, 0), 1.03)); netz(N, f, (-.24, lang - .02, -.16), (.24, 1.05, .16), m, .009, 1300, (0, 9, 10, 12, 13), .04)
def trikot(N, m=TRI, aermel=.355, saum=.925):
    f = ver(.055, ell((0, 1.300, .002), (.168, .165, .108)), ell((0, 1.070, .004), (.150, .175, .108)), kap((-.150, 1.418, .004), (.150, 1.418, .004), .064), ell((0, .96, .004), (.166, .09, .116))); A = kap((.16, 1.418, .003), (.38, 1.416, .003), .066, .071)
    f = ver(.045, f, A, spiegel(A)); f = schnitt(f, eb((1, 0, 0), aermel), eb((-1, 0, 0), aermel), eb((0, -1, 0), -saum)); f = ohne(f, kap((0, 1.47, -.012), (0, 1.60, .004), .056)); netz(N, f, (-.40, saum - .02, -.16), (.40, 1.52, .16), m, .009, 2400, (0, 1, 3, 6), .042)
    a = np.arange(36) / 36 * TAU; P = np.c_[.060 * np.cos(a), 1.478 + .010 * np.sin(a) - .006, .060 * np.sin(a) - .004]; schlauch(N, P, .0062, KRAGEN, 7, True, uv=(17 / 65535, 1))
def schweissband(N): dreh(N, [(.0300, -.022), (.0335, -.018), (.0335, .018), (.0300, .022)], BAND, 20, ort=(.690, 1.42, 0), achse=(1, 0, 0), uv=(68 / 65535, 1))
FIG = {}
def figur(n, **mk):
    def g(f): FIG[n] = (f, mk); return f
    return g
@figur('std')
def _():
    N = Netz(); kopf(N); arme(N, ab=.31); beine(N, oben=.76); socken(N); schuhe(N); hose(N); trikot(N); schweissband(N); return N
@figur('astro', haut='#f2f4f6', trikot='#eef1f4', hose='#e4e8ec', band='#ff7a1c', auge='#1a2438', schuh='#c9ced6', sohle='#4a5260', kragen='#aab2bd')
def _():
    N = Netz(); beine(N, HOSE); arme(N, 1.55, TRI, h=.008); schuhe(N); trikot(N, aermel=.30, saum=.90); hose(N, lang=.50, weit=1.08)
    netz(N, ell((0, 1.640, 0), (.150, .158, .152)), (-.17, 1.46, -.17), (.17, 1.82, .17), TRI, .009, 1100, (2,)); netz(N, schnitt(ell((0, 1.645, -.030), (.126, .112, .136)), eb((0, 0, 1), -.075)), (-.15, 1.50, -.18), (.15, 1.78, -.06), AUGE, .007, 700, (2,))
    netz(N, box((0, 1.27, .165), (.135, .185, .065), .03), (-.16, 1.06, .08), (.16, 1.48, .25), KRAGEN, .009, 420, (1,)); a = np.arange(40) / 40 * TAU; schlauch(N, np.c_[.106 * np.cos(a), 0 * a + 1.492, .106 * np.sin(a)], .014, BAND, 9, True, uv=(17 / 65535, 1))
    for x0, b in ((.33, 3), (.70, 4)):
        for s in (-1, 1): q = b if s > 0 else b + 3; dreh(N, [(.056 if b == 3 else .044, -.012), (.068 if b == 3 else .052, -.006), (.068 if b == 3 else .052, .006), (.056 if b == 3 else .044, .012)], BAND, 20, ort=(s * x0, 1.42, 0), achse=(1, 0, 0), uv=(q * 17 / 65535, 1))
    netz(N, box((0, 1.28, -.112), (.050, .035, .012), .006), (-.07, 1.23, -.14), (.07, 1.33, -.09), KRAGEN, .006, 200, (1,))
    for x, m in ((-.028, BAND), (0, SOHLE), (.028, AUGE)): kugel(N, (x, 1.283, -.126), (.008, .008, .005), m, 10, uv=(17 / 65535, 1))
    return N
@figur('robo', haut='#8a94a3', trikot='#d6a01c', hose='#3a424f', socke='#8a94a3', schuh='#d6a01c', sohle='#23272e', band='#23272e', auge='#5affe0', kragen='#5b6472')
def _():
    N = Netz(); B = lambda c, h, m, b, r=.012, n=260: netz(N, box(c, h, r), np.array(c) - h - .012, np.array(c) + h + .012, m, .0085, n, (b,)); u = lambda b: (b * 17 / 65535, 1)
    B((0, 1.66, 0), np.array((.095, .080, .085)), TRI, 2, .022, 420); B((0, 1.665, -.078), np.array((.076, .030, .016)), BAND, 2)
    for s in (-1, 1): kugel(N, (s * .034, 1.665, -.095), (.015, .015, .008), AUGE, 14, uv=u(2)); dreh(N, [(.022, -.012), (.022, .012), (0, .012)], KRAGEN, 16, ort=(s * .103, 1.66, 0), achse=(s, 0, 0), uv=u(2), hart=True)
    schlauch(N, [(0, 1.73, 0), (0, 1.80, 0)], .0045, KRAGEN, 8, uv=u(2)); kugel(N, (0, 1.81, 0), .013, AUGE, 12, uv=u(2)); schlauch(N, [(0, 1.44, 0), (0, 1.60, 0)], .034, KRAGEN, 14, uv=u(2))
    B((0, 1.31, 0), np.array((.170, .140, .100)), TRI, 1, .03, 600); B((0, 1.32, -.098), np.array((.075, .060, .010)), BAND, 1)
    for k in range(3): kugel(N, (-.04 + k * .04, 1.33, -.110), (.010, .010, .005), AUGE, 10, uv=u(1))
    schlauch(N, [(0, 1.02, 0), (0, 1.20, 0)], .060, KRAGEN, 18, uv=u(1)); B((0, .955, 0), np.array((.130, .060, .085)), HOSE, 0, .02, 420)
    for s in (-1, 1):
        o = 0 if s > 0 else 3; kugel(N, (s * .205, 1.42, 0), .058, HOSE, 18, uv=u(3 + o)); schlauch(N, [(s * .22, 1.42, 0), (s * .45, 1.42, 0)], .030, HAUT, 14, uv=u(3 + o)); kugel(N, (s * .47, 1.42, 0), .040, HOSE, 16, uv=u(3 + o)); B((s * .595, 1.42, 0), np.array((.095, .042, .042)), TRI, 4 + o, .014)
        o2 = 0 if s > 0 else 3; kugel(N, (s * .10, .895, 0), .062, KRAGEN, 18, uv=u(9 + o2)); schlauch(N, [(s * .10, .88, 0), (s * .105, .52, 0)], .036, HAUT, 14, uv=u(9 + o2)); kugel(N, (s * .105, .49, 0), .050, HOSE, 16, uv=u(9 + o2)); B((s * .105, .285, 0), np.array((.050, .145, .055)), TRI, 10 + o2, .018, 320)
    netz(N, faust(), (.72, 1.35, -.06), (.86, 1.50, .06), HAUT, .0048, 1000, (5,)); netz(N, spiegel(handL()), (-.90, 1.36, -.09), (-.72, 1.46, .06), HAUT, .0048, 700, (8,)); schuhe(N); return N
@figur('skelett', haut='#efe9d8', trikot='#efe9d8', hose='#15161a', socke='#efe9d8', schuh='#15161a', sohle='#f2f2ee', auge='#0c0d10', band='#d6202c', haar='#0c0d10')
def _():
    N = Netz(); u = lambda b: (b * 17 / 65535, 1); f = ver(.02, ell((0, 1.675, .010), (.082, .092, .100)), box((0, 1.605, -.040), (.048, .036, .046), .02)); f = ohne(f, ell((.033, 1.665, -.088), (.023, .024, .030)), ell((-.033, 1.665, -.088), (.023, .024, .030)), ell((0, 1.628, -.098), (.010, .014, .020))); netz(N, f, (-.11, 1.55, -.13), (.11, 1.79, .13), HAUT, .0055, 1700, (2,))
    for s in (-1, 1): kugel(N, (s * .033, 1.665, -.070), .020, AUGE, 12, uv=u(2))
    for k in range(6): quader(N, (-.030 + k * .012, 1.597, -.0855 + .004 * abs(k - 2.5) / 2.5), (.0012, .011, .003), AUGE, uv=u(2))
    for k in range(13): y = 1.02 + k * .042; netz(N, ver(.01, ell((0, y, .040), (.024, .015, .020)), ell((0, y, .062), (.009, .009, .016))), (-.04, y - .03, .0), (.04, y + .03, .09), HAUT, .007, 90, (0,) if y < 1.10 else ((1,) if y < 1.5 else (2,)))
    for k in range(7):
        y = 1.42 - k * .040; b = (.100, .128, .143, .150, .150, .142, .126)[k]; t = np.linspace(0, 1, 14)
        for s in (-1, 1): schlauch(N, np.c_[s * b * np.sin(np.pi * t) ** .75, y + .012 - .050 * t, .045 - .135 * t ** .9 - .0], .0082, HAUT, 7, uv=u(1))
    netz(N, box((0, 1.30, -.092), (.016, .105, .007), .006), (-.03, 1.18, -.11), (.03, 1.42, -.07), HAUT, .006, 160, (1,)); schlauch(N, [(-.19, 1.43, .0), (-.08, 1.445, -.035), (0, 1.425, -.060), (.08, 1.445, -.035), (.19, 1.43, 0)], .0095, HAUT, 8, uv=u(1))
    def kn(a, b, r, bn): a, b = np.array(a), np.array(b); netz(N, ver(.02, kap(a, b, r * .62), ell(a, (r * 1.25,) * 3), ell(b, (r * 1.2,) * 3)), np.minimum(a, b) - r * 1.6, np.maximum(a, b) + r * 1.6, HAUT, .006, 240, (bn,))
    for s in (-1, 1):
        o = 0 if s > 0 else 3; kn((s * .20, 1.42, 0), (s * .455, 1.42, 0), .022, 3 + o); kn((s * .485, 1.42, .012), (s * .735, 1.42, .010), .014, 4 + o); kn((s * .485, 1.42, -.012), (s * .735, 1.42, -.010), .013, 4 + o); kn((s * .10, .88, 0), (s * .105, .515, 0), .028, 9 + o); kn((s * .100, .465, 0), (s * .105, .12, 0), .025, 10 + o)
    netz(N, faust(), (.72, 1.35, -.06), (.86, 1.50, .06), HAUT, .0048, 1000, (5,)); netz(N, spiegel(handL()), (-.90, 1.36, -.09), (-.72, 1.46, .06), HAUT, .0048, 700, (8,)); hose(N); schuhe(N); schweissband(N)
    dreh(N, [(.0905, -.016), (.0935, -.012), (.0925, .012), (.0885, .016)], BAND, 30, ort=(0, 1.705, .008), uv=u(2)); return N
@figur('dino', haut='#5fae3c', trikot='#5fae3c', hose='#4f9a30', socke='#5fae3c', schuh='#4f9a30', sohle='#f2ead0', auge='#121418', band='#e8d28a', haar='#e87a1c', kragen='#ffffff')
def _():
    N = Netz(); u = lambda b: (b * 17 / 65535, 1); f = ver(.05, ell((0, 1.29, .01), (.215, .220, .165)), ell((0, 1.05, .02), (.225, .200, .180)), kap((0, 1.40, .01), (0, 1.62, .0), .105), kap((-.13, 1.42, 0), (.13, 1.42, 0), .075)); g = ohne(f, ell((0, 1.17, -.17), (.150, .28, .070))); netz(N, f, (-.30, .84, -.22), (.30, 1.68, .24), TRI, .011, 1900, (0, 1, 2, 3, 6), .05); netz(N, schnitt(wulst(f, .006), ell((0, 1.17, -.19), (.150, .29, .115))), (-.20, .85, -.24), (.20, 1.50, -.05), BAND, .010, 700, (0, 1), .05)
    netz(N, ver(.04, ell((0, 1.735, .010), (.108, .110, .115)), ell((0, 1.700, -.115), (.086, .062, .115)), kap((0, 1.55, .0), (0, 1.68, .0), .100)), (-.15, 1.50, -.26), (.15, 1.87, .15), HAUT, .009, 1600, (2, 1))
    for s in (-1, 1): kugel(N, (s * .062, 1.800, -.055), .036, KRAGEN, 16, uv=u(2)); kugel(N, (s * .068, 1.803, -.080), (.014, .020, .012), AUGE, 12, uv=u(2)); kugel(N, (s * .030, 1.725, -.222), (.008, .006, .006), AUGE, 8, uv=u(2))
    for k in range(9): x = -.064 + k * .016; dreh(N, [(0, -.018), (.0072, 0)], KRAGEN, 6, ort=(x, 1.668, -.118 - .100 * np.sqrt(max(0, 1 - (x / .083) ** 2))), uv=u(2))
    for y, z, h, b, w in ((1.835, .030, .060, 2, .35), (1.775, .108, .062, 2, 1.05), (1.665, .100, .055, 2, 1.45), (1.545, .110, .060, 1, 1.40), (1.415, .165, .066, 1, 1.30), (1.270, .175, .066, 1, 1.55), (1.120, .195, .060, 0, 1.60)):  # Rückenzacken
        Q = Netz(); platte(Q, [(-.045, 0), (.045, 0), (0, h)], -.008, .008, HAAR, uv=u(b)); T = np.eye(4); T[:3, :3] = np.array([[0, 0, 1.], [-np.sin(w), np.cos(w), 0], [np.cos(w), np.sin(w), 0]]); T[:3, 3] = (0, y, z); N.join(Q, T)
    t = np.linspace(0, 1, 16); schlauch(N, np.c_[.03 * np.sin(t * 3), 1.0 - .55 * t ** .8, .14 + .52 * t], .115 * (1 - t) ** .8 + .006, TRI, 14, uv=u(0))
    arme(N, 1.45, TRI, True, .009); f = ver(.03, kap((.105, .88, 0), (.110, .52, 0), .118, .080), kap((.110, .47, 0), (.108, .12, 0), .076, .062)); beide(N, f, (.0, .08, -.15), (.26, .96, .15), HOSE, (9, 10, 11), (12, 13, 14), h=.010, ziel=700)
    f = schnitt(ver(.03, ell((.108, .05, -.050), (.075, .062, .125)), ell((.108, .06, .03), (.070, .075, .07))), eb((0, -1, 0), 0)); beide(N, f, (.02, -.01, -.20), (.20, .15, .12), SCHUH, (11,), (14,), h=.009, ziel=420)
    for s in (-1, 1):
        for k in (-1, 0, 1): kugel(N, (s * .108 + k * .040, .022, -.165 + .012 * abs(k)), (.016, .017, .024), SOHLE, 10, uv=u(11 if s > 0 else 14))
    return N
@figur('ritter', haut='#aab3be', trikot='#aab3be', hose='#8a939f', socke='#8a939f', schuh='#aab3be', sohle='#3a3f47', auge='#0c0d10', band='#e3b341', haar='#c8232e', kragen='#e3b341')
def _():
    N = Netz(); u = lambda b: (b * 17 / 65535, 1); arme(N, 1.18); beine(N); schuhe(N); hose(N, lang=.70, weit=1.0); trikot(N, aermel=.24, saum=.96)
    netz(N, ver(.02, ell((0, 1.655, 0), (.108, .130, .122)), kap((0, 1.50, 0), (0, 1.62, 0), .088)), (-.13, 1.45, -.15), (.13, 1.81, .15), HAUT, .008, 1100, (2,)); quader(N, (0, 1.672, -.113), (.074, .0065, .020), AUGE, .003, uv=u(2)); quader(N, (0, 1.625, -.118), (.006, .075, .014), BAND, .003, uv=u(2))
    for k in range(4):
        for s in (-1, 1): kugel(N, (s * (.022 + .014 * (k % 2)), 1.625 - .013 * k, -.1105 + .004 * k), (.0036, .0036, .006), AUGE, 6, uv=u(2))
    t = np.linspace(0, 1, 16); schlauch(N, np.c_[0 * t, 1.780 + .085 * np.sin(np.pi * t * .8), -.06 + .28 * t], .034 * np.sin(np.pi * (t * .85 + .12)) + .004, HAAR, 12, uv=u(2))
    for s in (-1, 1):
        o = 0 if s > 0 else 3; netz(N, schnitt(ell((s * .215, 1.415, 0), (.090, .092, .092)), eb((0, -1, 0), -1.385)), (min(s * .11, s * .32), 1.36, -.11), (max(s * .11, s * .32), 1.53, .11), HAUT, .008, 420, (3 + o,)); schlauch(N, np.c_[s * .215 + .088 * np.cos(np.arange(24) / 24 * TAU), 0 * np.arange(24) + 1.388, .090 * np.sin(np.arange(24) / 24 * TAU)], .0062, BAND, 7, True, uv=u(3 + o))
        kugel(N, (s * .47, 1.42, 0), (.045, .052, .052), TRI, 14, uv=u(3 + o)); kugel(N, (s * .105, .49, -.012), (.066, .070, .066), TRI, 16, uv=u(9 + o))
    netz(N, schnitt(ver(.03, box((0, 1.30, -.0), (.150, .140, .124), .06)), eb((0, 0, 1), .03)), (-.18, 1.12, -.15), (.18, 1.47, .05), HAUT, .009, 520, (1,)); a = np.arange(40) / 40 * TAU; schlauch(N, np.c_[.160 * np.cos(a), 0 * a + 1.005, .118 * np.sin(a) + .004], .013, BAND, 8, True, uv=u(0)); return N
# ---- Frisuren: sitzen starr am Kopf ----
HA = {}
def haar(n):
    def g(f): HA[n] = f; return f
    return g
HM = [['haar', lin('#3a2417'), .55, 0, 0, 0, 0], ['ex', lin('#d6202c'), .7, 0, 0, 0, 0]]
SCHAEDEL = ell((0, 1.662, .008), (.090, .112, .106)); K2 = (34 / 65535, 1)
gesicht = lambda y=1.708, z=-.055: (lambda X: np.maximum(X @ np.array([0, .55, .84]) * 1.0 - (y * .55 + z * .84), 0) * 0 + np.maximum(-(X[..., 2] - z - (y - X[..., 1]) * .55), X[..., 1] - y - .035))
def hn(N, f, m=0, ziel=1500, h=.0065, lo=(-.19, 1.40, -.20), hi=(.19, 1.95, .26)): return netz(N, f, lo, hi, m, h, ziel, (2,))
def kappe_(X): return SCHAEDEL(X) + .0035 * np.sin(X[..., 0] * 95 + 9 * X[..., 1]) * np.sin(X[..., 2] * 60) * 1.
STIRN = lambda X: -(X[..., 2] * .62 + (X[..., 1] - 1.712) * .80 + .040)  # alles vor dieser Ebene bleibt frei
@haar('kurz')
def _(): N = Netz(); hn(N, schnitt(ver(.02, kappe_, ell((0, 1.760, -.040), (.070, .030, .060))), dazu(schnitt(STIRN, eb((0, -1, 0), -1.625)), lambda X: 1.728 - X[..., 1] + 0 * X[..., 0]))); return N
@haar('zopf')
def _():
    N = Netz(); hn(N, schnitt(kappe_, dazu(schnitt(STIRN, eb((0, -1, 0), -1.600)), lambda X: 1.732 - X[..., 1]))); t = np.linspace(0, 1, 14); schlauch(N, np.c_[.010 * np.sin(t * 5), 1.725 - .23 * t ** 1.5 + .03 * np.sin(np.pi * t), .108 + .085 * np.sin(np.pi * t * .75)], .030 * np.sin(np.pi * (t * .86 + .12)) ** .7 + .002, 0, 12, uv=K2); a = np.arange(20) / 20 * TAU; schlauch(N, np.c_[.020 * np.cos(a), 1.725 + .020 * np.sin(a), 0 * a + .118], .0065, 1, 7, True, uv=K2); return N
@haar('lang')
def _(): N = Netz(); hn(N, schnitt(ohne(ver(.03, ell((0, 1.668, .010), (.098, .116, .112)), ell((0, 1.565, .040), (.104, .125, .078))), ell((0, 1.60, -.075), (.070, .17, .095))), dazu(STIRN, lambda X: 1.735 - X[..., 1])), ziel=1900); return N
@haar('locken')
def _():
    N = Netz(); r = np.random.default_rng(3); F = []
    for k in range(64):
        z = 1 - 2 * (k + .5) / 64; w = k * 2.39996; d = np.array([np.sqrt(1 - z * z) * np.cos(w), z, np.sqrt(1 - z * z) * np.sin(w)]); p = np.array([0, 1.675, .014]) + d * [.100, .112, .108]
        if d[1] < -.35 or (d[2] < -.35 and d[1] < .52): continue
        F.append(ell(p, (r.uniform(.026, .036),) * 3))
    hn(N, ver(.010, ell((0, 1.690, .022), (.090, .100, .096)), *F), ziel=2400); return N
@haar('iro')
def _():
    N = Netz(); hn(N, schnitt(SCHAEDEL, dazu(schnitt(STIRN, eb((0, -1, 0), -1.63)), lambda X: 1.735 - X[..., 1])), 1, 900); hn(N, ver(.012, *[kap((0, 1.735 + .035 * np.cos(a) - .0, .012 - .095 * np.sin(a)), (0, 1.690 + .200 * np.cos(a), .012 - .215 * np.sin(a)), .021, .004) for a in np.linspace(-1.45, .95, 10)]), 0, 1300); return N
@haar('muetze')
def _():
    N = Netz(); hn(N, schnitt(ell((0, 1.672, .008), (.096, .122, .112)), eb((0, -1, 0), -1.712)), 1, 800); hn(N, schnitt(ell((0, 1.716, -.110), (.080, .014, .105)), eb((0, 0, 1), -.070)), 1, 420, .0050); hn(N, schnitt(SCHAEDEL, STIRN, eb((0, -1, 0), -1.610), eb((0, 1, 0), 1.720)), 0, 700); kugel(N, (0, 1.796, .008), (.010, .006, .010), 0, 8, uv=K2); return N
@haar('band')
def _():
    N = Netz(); hn(N, schnitt(ver(.03, kappe_, ell((0, 1.775, .000), (.062, .036, .080))), dazu(schnitt(STIRN, eb((0, -1, 0), -1.625)), lambda X: 1.730 - X[..., 1]))); a = np.arange(48) / 48 * TAU; schlauch(N, np.c_[.0925 * np.cos(a), 1.712 + .010 * np.sin(a), .008 + .1065 * np.sin(a)], .0125, 1, 8, True, flach=.42, oben=(0, 1, 0), uv=K2); return N
@haar('dutt')
def _():
    N = Netz(); hn(N, schnitt(kappe_, dazu(schnitt(STIRN, eb((0, -1, 0), -1.605)), lambda X: 1.735 - X[..., 1]))); hn(N, ver(.01, ell((0, 1.800, .060), (.042, .040, .042)), ell((.018, 1.812, .052), (.028, .026, .028)), ell((-.016, 1.794, .078), (.028, .026, .028))), 0, 600); a = np.arange(20) / 20 * TAU; schlauch(N, np.c_[.034 * np.cos(a), 1.772 + 0 * a - .012 * np.sin(a), .050 + .030 * np.sin(a)], .0065, 1, 7, True, uv=K2); return N
if __name__ == '__main__':
    import sys
    for k, (f, mk) in FIG.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        M = [[m[0], lin(mk[m[0]]) if m[0] in mk else m[1], *m[2:]] for m in MATS]; schreibe('figur_' + k, f(), M)
    for k, f in HA.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        schreibe('haar_' + k, f(), HM)
