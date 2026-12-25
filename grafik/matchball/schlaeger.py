"""Alle Schlägerformen. Kopfmitte = Ursprung, Griff nach -y, Blatt zeigt nach +z. Maße wie ein echter Badmintonschläger."""
from netz3d import *
RA, RB, SCH, GR, KA, SA, ZI, ZB = range(8)
C, S = np.cos, np.sin
rng = np.random.default_rng(4)
def mats(anim={}, **f):
    d = dict(rahmen='#d6202c', rahmenB='#ffffff', schaft='#23262d', griff='#1b1d22', kappe='#d6202c', saiten='#f2f4f0', zier='#ffcf3f', zierB='#ffffff'); d.update(f)
    e = dict(rahmen=(.28, .25, 0), rahmenB=(.35, .1, 0), schaft=(.25, .4, 0), griff=(.85, 0, 64), kappe=(.35, .1, 0), saiten=(.5, 0, 65), zier=(.4, 0, 0), zierB=(.4, 0, 0))
    return [[k, lin(d[k]), e[k][0], e[k][1], e[k][2], 0, anim.get(k, 0)] for k in e]
def iso(w=.112, h=.145, n=96, a=2.55, spitz=.10):
    t = np.arange(n) / n * TAU - np.pi / 2; x = np.sign(C(t)) * np.abs(C(t)) ** (2 / a) * w; y = np.sign(S(t)) * np.abs(S(t)) ** (2 / a) * h
    return gleich(np.c_[x * (1 - spitz * (.5 - y / h / 2)), y], n)
def runder(P, r, n=96):  # Vieleck mit runden Ecken
    P = np.asarray(P, float); L = []
    for i in range(len(P)):
        a, b, c = P[i - 1], P[i], P[(i + 1) % len(P)]; u = (a - b) / np.linalg.norm(a - b); v = (c - b) / np.linalg.norm(c - b); q = min(r, .45 * np.linalg.norm(a - b), .45 * np.linalg.norm(c - b))
        for t in np.linspace(0, 1, 7): L.append((1 - t) ** 2 * (b + u * q) + 2 * t * (1 - t) * b + t * t * (b + v * q))
    return gleich(np.array(L), n)
def stiel(N, unten, lang=.365, dick=.0036, griff=True):
    y0 = unten
    # Übergang Kopf-Schaft, Schaft, Kegel, Griff, Kappe
    dreh(N, [(.0032, y0 - .042), (.0062, y0 - .030), (.0072, y0 - .010), (.0095, y0 + .002), (.0068, y0 + .006), (0, y0 + .007)], RB, 14)
    dreh(N, [(dick, -lang - .02), (dick, y0 - .03)], SCH, 12)
    if not griff: return
    dreh(N, [(.0040, -lang + .012), (.0050, -lang + .006), (.0092, -lang - .022), (.0112, -lang - .034), (.0118, -lang - .036)], KA, 18)
    dreh(N, [(.0122, -lang - .172), (.0118, -lang - .15), (.0114, -lang - .036), (.0106, -lang - .034)], GR, 8)
    dreh(N, [(0, -lang - .186), (.0105, -lang - .1855), (.0140, -lang - .181), (.0143, -lang - .175), (.0122, -lang - .170)], KA, 18)
def rahmen(N, U, r=.0052, flach=.82, akzent=True, m=RA, z=0):
    P = np.c_[U, np.full(len(U), z)]; schlauch(N, P, r, m, 10, True, flach)
    if akzent:  # farbige Einsätze bei zehn und zwei Uhr
        n = len(U); w = np.arctan2(U[:, 1], U[:, 0])
        for a, b in ((.55, 1.12), (np.pi - 1.12, np.pi - .55)):
            i = np.where((w > a) & (w < b))[0]
            if len(i) > 3: q = P[i[np.argsort(w[i])]]; schlauch(N, q, np.r_[r * .9, np.full(len(q) - 2, r * 1.10), r * .9], RB, 10, False, flach)
def saiten(N, U, ein=.0035, z=0):
    Q = np.asarray(U, float); c = Q.mean(0); d = np.linalg.norm(Q - c, axis=1, keepdims=True); Q = c + (Q - c) * (1 - ein / d)
    if flaeche(Q) < 0: Q = Q[::-1]
    N.add(np.c_[Q, np.full(len(Q), z)], np.tile([0, 0, 1], (len(Q), 1)), dreiecke(Q), SA)
def einfach(U, **k):
    N = Netz(); U = np.asarray(U, float); rahmen(N, U, **k); saiten(N, U); i = np.abs(U[:, 0]) < .02; stiel(N, U[i & (U[:, 1] < 0)][:, 1].min()); return N
def uvp(x, y, ext): return ((x / ext + 1) / 2, (y / ext + 1) / 2)
def ext_von(N): p = N.fertig()[0]; return float(np.abs(p).max()) * 1.0001
F = {}
def form(name, **mk):
    def d(f): F[name] = (f, mk); return f
    return d
@form('iso')
def _(): return einfach(iso())
@form('oval')
def _(): return einfach(iso(.108, .150, a=2.05, spitz=.04))
@form('herz')
def _():
    t = np.arange(240) / 240 * TAU; U = np.c_[16 * S(t) ** 3, 13 * C(t) - 5 * C(2 * t) - 2 * C(3 * t) - C(4 * t)] * [.0078, .0088] + [0, .012]; return einfach(weich(gleich(U, 96), 3), r=.0058, akzent=False)
@form('stern')
def _():
    P = [(.158 * (1 if k % 2 == 0 else .60) * C(np.pi / 2 + k * TAU / 10), .158 * (1 if k % 2 == 0 else .60) * S(np.pi / 2 + k * TAU / 10)) for k in range(10)]; return einfach(runder(P, .022, 120) + [0, .01], akzent=False)
@form('hex')
def _(): return einfach(runder([(.118 * C(a), .150 * S(a)) for a in np.arange(6) * TAU / 6 + np.pi / 6], .02))
@form('schild')
def _(): return einfach(runder([(-.118, .13), (0, .155), (.118, .13), (.112, -.02), (.06, -.11), (0, -.15), (-.06, -.11), (-.112, -.02)], .03), r=.0066)
@form('gem')
def _():
    U = runder([(-.075, .14), (.075, .14), (.125, .065), (0, -.15), (-.125, .065)], .010); N = einfach(U, akzent=False, r=.0060)
    for a, b in (((-.12, .066), (.12, .066)), ((-.075, .137), (-.045, .066)), ((.075, .137), (.045, .066)), ((0, .137), (-.045, .066)), ((0, .137), (.045, .066)), ((-.045, .066), (0, -.14)), ((.045, .066), (0, -.14))): schlauch(N, [(*a, 0), (*b, 0)], .0022, ZI, 6)
    return N
@form('wolke')
def _():
    B = [(-.075, -.03, .055), (-.06, .06, .058), (.0, .095, .062), (.065, .055, .056), (.078, -.035, .052), (.0, -.075, .07)]; a = np.arange(400) / 400 * TAU; c = np.array([0, .0]); R = []
    for w in a:
        d = np.array([C(w), S(w)]); m = 0
        for x, y, r in B:
            q = np.array([x, y]); b = d @ q; k = b * b - q @ q + r * r
            if k > 0: m = max(m, b + k ** .5)
        R.append(d * m)
    return einfach(weich(gleich(np.array(R), 110), 1), r=.0070, akzent=False)
@form('klatsche', rahmen='#19b6c9', kappe='#19b6c9', schaft='#c9ccd2', griff='#19b6c9', saiten='#19b6c9')
def _():
    U = runder([(-.092, -.12), (.092, -.12), (.105, .13), (-.105, .13)], .03); N = Netz(); rahmen(N, U, .0050, 1.1, False)
    for x in np.linspace(-.08, .08, 9): schlauch(N, [(x * .93, -.118, 0), (x * 1.08, .128, 0)], .0021, RA, 6)
    for y in np.linspace(-.095, .105, 10): b = .093 + .012 * (y + .12) / .25; schlauch(N, [(-b, y, 0), (b, y, 0)], .0021, RA, 6)
    saiten(N, U); t = np.linspace(0, 1, 30)
    for s in (-1, 1): schlauch(N, np.c_[s * (.004 + .018 * np.maximum(0, t - .7) ** 1.2 * 3), -.38 + .262 * t, 0 * t], .0022, SCH, 8)
    dreh(N, [(.0122, -.537), (.0118, -.515), (.0114, -.40), (.006, -.365), (0, -.364)], GR, 10); dreh(N, [(0, -.551), (.0105, -.5505), (.0140, -.546), (.0143, -.54), (.0122, -.535)], KA, 18); return N
@form('kescher', rahmen='#2f8a4f', saiten='#e8f2ea', schaft='#8a5a34')
def _():
    U = iso(.112, .140, a=2.0, spitz=0); N = Netz(); rahmen(N, U, .0062, 1, False); t = np.arange(64) / 64 * TAU
    ring = [np.c_[C(t) * .108 * q, S(t) * .135 * q - .02 * (1 - q), np.full(64, -.20 * (1 - q ** 2.2))] for q in np.linspace(1, .06, 14)]; v = np.vstack(ring); tr = gitter(14, 64, False, True); N.add(v, glatt(v, tr), tr, SA)
    stiel(N, -.140, dick=.0058); return N
@form('pfanne', rahmen='#2b2e34', rahmenB='#3a3e46', zier='#f6f3ea', zierB='#f2a21c')
def _():
    N = Netz(); dreh(N, [(0, -.010), (.108, -.010), (.124, .004), (.130, .016), (.133, .016), (.127, .002), (.111, -.015), (0, -.015)], RA, 56, achse=(0, 0, 1))
    a = np.arange(90) / 90 * TAU; r = .072 + .010 * S(3 * a + 1) + .007 * S(5 * a); P = np.c_[r * C(a), r * S(a)]; platte(N, P, -.010, -.0055, ZI); kugel(N, (.010, .008, -.004), (.026, .026, .013), ZB, 24); stiel(N, -.132, dick=.0065); return N
@form('donut', rahmen='#d99a55', rahmenB='#d99a55', zier='#f56ba8')
def _():
    N = Netz(); U = iso(.105, .128, a=2.05, spitz=0); P = np.c_[U, 0 * U[:, 0]]; schlauch(N, P, .023, RA, 18, True); n = len(U); w = np.arange(n) / n * TAU
    ring = []  # Guss oben drauf, mit welligem Rand
    T = np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True); Q = np.cross(T, [0, 0, 1])
    for k in np.linspace(-1, 1, 13):
        g = k * (1.35 + .16 * S(9 * w + (k > 0) * 1.3) + .10 * S(5 * w)); ring.append(P + (Q * S(g)[:, None] + np.array([0, 0, 1]) * C(g)[:, None]) * .0252)
    v = np.vstack(ring); t = gitter(13, n, False, True); nn = v - np.tile(P, (13, 1)); N.add(v, nn, t[:, ::-1], ZI)
    for k in range(70):
        i = rng.integers(n); g = rng.uniform(-1, 1); c = P[i] + (Q[i] * S(g) + np.array([0, 0, 1]) * C(g)) * .0258; f = rng.normal(size=3); o = (Q[i] * S(g) + np.array([0, 0, 1]) * C(g)); f -= o * (f @ o); f /= np.linalg.norm(f); schlauch(N, [c - f * .004, c + f * .004], .0014, ZB, 6, uv=tuple(rng.random(2)))
    saiten(N, U, .02); stiel(N, -.15); return N
@form('katze', rahmen='#e08a3a', rahmenB='#8f4212', zier='#f2a2a8', zierB='#7fc832')
def _():
    N = einfach(iso(.115, .128, a=2.15, spitz=0), r=.0075, akzent=False)
    for s in (-1, 1):
        platte(N, runder([(s * .030, .118), (s * .102, .066), (s * .098, .178)], .012, 30), -.006, .006, RA); platte(N, runder([(s * .046, .118), (s * .090, .086), (s * .088, .155)], .010, 30), -.0072, .0072, ZI)
        kugel(N, (s * .045, .018, 0), (.020, .023, .006), ZB, 18); kugel(N, (s * .045, .018, 0), (.0062, .019, .0076), KA, 12)
        for k in (-1, 0, 1): schlauch(N, [(s * .030, -.036 + k * .004, .003), (s * .085, -.034 + k * .016, .010), (s * .140, -.040 + k * .030, .004)], [.0013, .0011, .0004], RB, 5)
    kugel(N, (0, -.028, 0), (.010, .007, .007), ZI, 12); return N
@form('falter', anim={'zier': 3, 'zierB': 3}, rahmen='#1d1a2b', zier='#ff8a2b', zierB='#ffd766')
def _():
    N = einfach(iso(.085, .140, a=2.0, spitz=0), r=.0050, akzent=False); L = []
    for s in (-1, 1):
        q = lambda P: [(s * x, y) for x, y in P]; o = weich(runder(q([(.088, .02), (.15, .16), (.25, .19), (.27, .10), (.20, .01)]), .05, 48)); u = weich(runder(q([(.088, .0), (.19, -.02), (.22, -.10), (.15, -.15), (.09, -.07)]), .04, 48))
        L += [(o, s, ZI, .002), (u, s, ZI, .002)]
        for U in (o, u): c = U.mean(0); L += [(c + (U - c) * .55, s, ZB, .0032)]
        schlauch(N, [(s * .01, .14, 0), (s * .035, .19, .005), (s * .06, .205, .01)], [.0022, .0018, .0014], RA, 6); kugel(N, (s * .06, .205, .01), .0045, RB, 8)
    M = Netz(); M.join(N); E = 1.0001 * .551
    for U, s, m, d in L: platte(M, U, -d, d, m, uv=uvp(s * .086, .02, E))
    return M
@form('fluegel', anim={'zier': 3, 'zierB': 3}, rahmen='#f3efe4', zier='#ffffff', zierB='#f2d9a0')
def _():
    N = einfach(iso(.100, .140, a=2.3), r=.0062, akzent=False); E = 1.0001 * .551
    for s in (-1, 1):
        for reihe, (n, l, m) in enumerate(((8, .19, ZI), (6, .12, ZB))):
            for k in range(n):
                a = 1.25 - k * (1.75 / n) - reihe * .12; b = l * (1 - .055 * k); c = np.array([s * (.098 + .004 * k), .075 - k * .014]); d = np.array([s * C(a), S(a)]); q = np.array([-d[1], d[0]]); t = np.linspace(0, 1, 9)
                kante = .014 * np.sqrt(np.clip(S(np.pi * np.minimum(1, t * .92 + .06)), 0, 1)); bieg = .03 * t ** 2; mitte = c + d * (t * b)[:, None] - np.array([0, 1]) * bieg[:, None]
                U = np.vstack([mitte + q * kante[:, None], (mitte - q * kante[:, None])[::-1]]); platte(N, U, -.0018 + reihe * .003, .0018 + reihe * .003, m, uv=uvp(s * .1, .05, E))
    return N
@form('drache', rahmen='#5a0f0c', rahmenB='#e0a030', zier='#e0a030', zierB='#ffd21f', kappe='#e0a030')
def _():
    U = runder([(-.105, .09), (-.05, .145), (.05, .145), (.105, .09), (.110, -.02), (.06, -.115), (0, -.148), (-.06, -.115), (-.110, -.02)], .03); N = Netz(); rahmen(N, U, .0085, .9, False); saiten(N, U)
    for i in range(0, 96, 5):  # Rückenstacheln
        p = U[i]; d = (U[(i + 1) % 96] - U[i - 1]); n = np.array([d[1], -d[0]]) / np.linalg.norm(d); n *= np.sign(n @ (p - [0, .0]))
        if p[1] > -.12: schlauch(N, [(*(p + n * .004), 0), (*(p + n * .016), 0), (*(p + n * .026 + [0, .006]), 0)], [.0058, .0036, .0004], ZI, 7)
    for s in (-1, 1):
        t = np.linspace(0, 1, 14); schlauch(N, np.c_[s * (.055 + .075 * t + .02 * S(t * 3)), .135 + .10 * t ** 1.6, -.03 * t], .011 * (1 - t) ** .8 + .0004, ZI, 9)
        M = np.array([[C(.45 * s), -S(.45 * s), 0], [S(.45 * s), C(.45 * s), 0], [0, 0, 1]]); kugel(N, (s * .050, .058, 0), (.021, .0085, .0085), ZB, 16, M=M); kugel(N, (s * .050, .058, 0), (.0042, .0088, .0098), KA, 10)
        schlauch(N, [(s * .022, .075, .004), (s * .080, .088, .006)], [.006, .003], RA, 8)
    stiel(N, -.148); return N
@form('saturn', anim={'zier': 6, 'zierB': 6}, rahmen='#c8924a', zier='#e6c48e', zierB='#b8c4dc')
def _():
    N = einfach(iso(.108, .128, a=2.0, spitz=0), r=.0068); ax = np.array([-.325, -.901, .287]); ax /= np.linalg.norm(ax); x = np.cross(ax, [0, 0, 1]); x /= np.linalg.norm(x); z = np.cross(x, ax); t = np.arange(90) / 90 * TAU; E = 1.0001 * .551
    for r0, r1, m in ((.160, .186, ZI), (.191, .204, ZB)):
        k = [np.outer(C(t), x) * r + np.outer(S(t), z) * r + ax * h for r, h in ((r0, .0015), (r1, .0015), (r1, -.0015), (r0, -.0015))]; v = np.vstack(k); tr = gitter(4, 90, True, True); N.add(v, np.vstack([np.tile(ax * s, (90, 1)) for s in (1, 1, -1, -1)]), tr, m, uvp(0, .0012, E))
    return N
@form('sonne', anim={'zier': 1, 'zierB': 2}, rahmen='#ffb020', rahmenB='#ff7a14', zier='#ffc23a', zierB='#ff7a14')
def _():
    N = einfach(iso(.106, .112, a=2.0, spitz=0), r=.0070, akzent=False); E = 1.0001 * .551
    for k in range(12):
        a = k * TAU / 12; d = np.array([C(a), S(a)]); q = np.array([-d[1], d[0]]); platte(N, [d * .121 + q * .014, d * .172, d * .121 - q * .014], -.0035, .0035, ZI, uv=uvp(0, .0012, E))
        b = a + TAU / 24; d = np.array([C(b), S(b)]); q = np.array([-d[1], d[0]]); platte(N, [d * .121 + q * .009, d * .150 + q * .006, d * .121 - q * .009], -.0025, .0025, ZB, uv=uvp(0, .0012, E))
    return N
@form('kristall', anim={'zier': 4}, rahmen='#a878ff', rahmenB='#d8c4ff', zier='#b48aff', zierB='#7ab8ff')
def _():
    N = Netz(); U = runder([(-.09, .10), (-.02, .150), (.06, .135), (.112, .05), (.10, -.06), (.03, -.142), (-.05, -.130), (-.115, -.03)], .008); rahmen(N, U, .0068, .9, False); saiten(N, U); E = 1.0001 * .551
    def spitz(c, d, l, r, m, uv=None):
        d = np.asarray(d, float); d /= np.linalg.norm(d); x = np.cross(d, [.2, .1, 1]); x /= np.linalg.norm(x); y = np.cross(d, x); a = np.arange(6) / 6 * TAU; R = np.outer(C(a), x) + np.outer(S(a), y); c = np.asarray(c, float); A = c - d * l * .25; B = c + R * r; D = c + d * l
        for i in range(6):
            for T in ((A, B[(i + 1) % 6], B[i]), (D, B[i], B[(i + 1) % 6])): T = np.array(T); n = np.cross(T[1] - T[0], T[2] - T[0]); N.add(T, np.tile(n, (3, 1)), [[0, 1, 2]], m, uv)
    for k in range(17):
        a = -.9 + k * (np.pi + 1.8) / 16; i = np.argmin(np.abs(np.angle(np.exp(1j * (np.arctan2(U[:, 1], U[:, 0]) - a))))); p = np.array([*U[i], 0]); d = np.array([C(a), S(a), rng.uniform(-.5, .5)]); spitz(p, d, rng.uniform(.03, .062), rng.uniform(.006, .011), ZB)
    for k in range(7): a = k / 7 * TAU + .3; c = (C(a) * rng.uniform(.17, .20), S(a) * rng.uniform(.17, .2), rng.uniform(-.03, .03)); spitz(c, rng.normal(size=3), .016, .006, ZI, uvp(c[0], c[1], E))
    stiel(N, -.142); return N
@form('zahnrad', anim={'zier': 1, 'zierB': 2}, rahmen='#c99a45', rahmenB='#8a6a3a', zier='#c98f3a', zierB='#b9c0c9')
def _():
    def zahn(r, n, t): return np.array([(q * C(a), q * S(a)) for k in range(n) for a, q in ((k * TAU / n, r), ((k + .22) * TAU / n, r + t), ((k + .5) * TAU / n, r + t), ((k + .72) * TAU / n, r))])
    N = Netz(); U = iso(.108, .118, a=2.0, spitz=0); saiten(N, U); rahmen(N, U, .0062, 1, False); n = 22
    for k in range(n): a = k * TAU / n; p = np.array([C(a) * .114, S(a) * .124]); d = np.array([C(a), S(a)]); q = np.array([-d[1], d[0]]); platte(N, [p + q * .009 - d * .004, p + q * .006 + d * .013, p - q * .006 + d * .013, p - q * .009 - d * .004], -.005, .005, RA)
    E = 1.0001 * .551
    for (x, y), r, z, m in (((.098, .100), .030, 11, ZI), ((-.106, .080), .022, 9, ZB), ((-.075, -.105), .026, 10, ZI), ((.112, -.060), .018, 8, ZB)): platte(N, zahn(r, z, .006) + [x, y], .006, .012, m, uv=uvp(x, y, E)); dreh(N, [(0, .015), (r * .3, .015), (r * .32, .011)][::-1], RB, 14, ort=(x, y, 0), achse=(0, 0, 1), uv=uvp(x, y, E))
    stiel(N, -.122); return N
@form('krone', rahmen='#f0b32c', rahmenB='#b0122a', zier='#b0122a', zierB='#7fd6f0')
def _():
    U = runder([(-.112, .070), (.112, .070), (.108, -.04), (.055, -.120), (0, -.145), (-.055, -.120), (-.108, -.04)], .03); N = Netz(); saiten(N, U); rahmen(N, U, .0062, 1, False)
    P = [(-.122, .062)]
    for k in range(5): x = -.122 + k * .061; P += [(x, .165 + (.02 if k == 2 else 0)), (x + .0305, .108)] if k < 4 else [(x, .165)]
    P += [(.122, .062)]; platte(N, P, -.007, .007, RA)
    for k in range(5): kugel(N, (-.122 + k * .061, .172 + (.02 if k == 2 else 0), 0), .0105, ZI if k % 2 == 0 else ZB, 14)
    for k in range(4): kugel(N, (-.0915 + k * .061, .084, 0), (.0085, .0085, .0100), ZB if k % 2 == 0 else ZI, 12)
    stiel(N, -.145); return N
@form('blatt', rahmen='#4f8f2e', rahmenB='#7a5a2a', saiten='#cfe88a', zier='#6fb03a')
def _():
    t = np.linspace(0, 1, 50); w = .115 * S(np.pi * t ** .85) ** .85; U = np.vstack([np.c_[w, -.15 + .33 * t], np.c_[-w, -.15 + .33 * t][::-1]]); U = gleich(weich(U, 1), 110); N = einfach(U, r=.0056, akzent=False); schlauch(N, [(0, -.15, 0), (0, .03, .002), (0, .17, 0)], [.004, .0028, .001], ZI, 8)
    for k in range(6):
        y = -.10 + k * .042; b = np.interp((y + .03 + .15) / .33, t, w) * .93
        for s in (-1, 1): schlauch(N, [(0, y, 0), (s * b * .5, y + .022, 0), (s * b, y + .034, 0)], [.0021, .0017, .0010], ZI, 6)
    return N
@form('hai', rahmen='#5a7f9c', rahmenB='#dfe8ee', zier='#ffffff', zierB='#0e1114')
def _():
    U = iso(.116, .140, a=2.2, spitz=.0); N = Netz(); rahmen(N, U, .0105, .95, False); saiten(N, U, .006)
    for i in range(0, 96, 4):  # Zähne nach innen
        p = U[i]; d = U[(i + 1) % 96] - U[i - 1]; d /= np.linalg.norm(d); n = np.array([-d[1], d[0]]); n *= -np.sign(n @ p); platte(N, [p + n * .005 + d * .0085, p + n * .031, p + n * .005 - d * .0085], -.0022, .0022, ZI)
    for s in (-1, 1): platte(N, runder([(s * .108, .03), (s * .180, -.045), (s * .115, -.045)], .010, 24), -.0045, .0045, RA); kugel(N, (s * .075, .130, .005), (.009, .009, .008), ZB, 12); kugel(N, (s * .077, .133, .012), .0028, ZI, 8)
    platte(N, runder([(-.045, .138), (.05, .138), (.025, .215)], .012, 24), -.005, .005, RA); stiel(N, -.142); return N
@form('blume', rahmen='#ff7fb0', rahmenB='#ffd23f', zier='#ff9cc4', zierB='#ffd23f', schaft='#4f9a3a', griff='#3c7a2c')
def _():
    N = einfach(iso(.092, .098, a=2.0, spitz=0), r=.0062, akzent=False)
    for k in range(9):
        a = k * TAU / 9 + np.pi / 2; d = np.array([C(a), S(a)]); q = np.array([-d[1], d[0]]); t = np.linspace(0, 1, 12); b = .034 * S(np.pi * (t * .86 + .10)) ** .8; r = .098 + .085 * t
        for s, m in ((1, ZI),):
            A = np.outer(r, d) ; P0 = np.c_[A + q * b[:, None], .016 * t ** 2]; P1 = np.c_[A, .016 * t ** 2 - .006 * S(np.pi * t)]; P2 = np.c_[A - q * b[:, None], .016 * t ** 2]; v = np.vstack([P0, P1, P2]); tr = gitter(3, 12); n = glatt(v, tr); n *= np.where(n[:, 2:] < 0, -1, 1); N.add(v, n, tr, m); N.add(v - [0, 0, .0015], -n, tr[:, ::-1], m)
    for s in (-1, 1): t = np.linspace(0, 1, 10); w = .018 * S(np.pi * t); U = np.vstack([np.c_[s * (.004 + .075 * t) - s * w * .5, -.22 + .05 * t + w], np.c_[s * (.004 + .075 * t) + s * w * .5, -.22 + .05 * t - w][::-1]]); platte(N, U, -.0015, .0015, SCH)
    return N
@form('gitarre', rahmen='#8a3a14', rahmenB='#f2d9a0', saiten='#f6e6b8', schaft='#2a1a10', griff='#2a1a10', zier='#c8682a', zierB='#15110e')
def _():
    t = np.arange(240) / 240 * TAU; y = S(t); w = .118 * np.sqrt(np.clip(1 - y ** 2, 0, 1)) * (1.0 - .16 * np.exp(-((y - .22) / .20) ** 2) - .16 * np.clip(y - .2, 0, 1)) ; U = weich(gleich(np.c_[w * np.sign(C(t)), -y * .150], 120), 3); N = Netz(); rahmen(N, U, .0085, 1.7, False); saiten(N, U)
    a = np.arange(40) / 40 * TAU; schlauch(N, np.c_[.034 * C(a), .034 * S(a) - .03, 0 * a], .0035, RB, 8, True); quader(N, (0, .075, .004), (.036, .006, .005), ZB, .002)
    quader(N, (0, -.27, .002), (.0125, .125, .007), SCH, .003)
    for k in range(9): quader(N, (0, -.165 - k * .023, .0095), (.0128, .0009, .0012), RB)
    for x in np.linspace(-.008, .008, 4): schlauch(N, [(x, .075, .011), (x, -.40, .012)], .0006, RB, 4)
    platte(N, runder([(-.014, -.39), (.014, -.39), (.024, -.45), (.017, -.505), (-.017, -.505), (-.024, -.45)], .008, 40), -.006, .007, ZI)
    for s in (-1, 1):
        for k in range(3): schlauch(N, [(s * .018, -.425 - k * .028, 0), (s * .034, -.425 - k * .028, 0)], .0022, RB, 6); kugel(N, (s * .037, -.425 - k * .028, 0), (.0035, .007, .0045), RB, 8)
    return N
@form('ahorn', rahmen='#c2461a', rahmenB='#7a2a10', zier='#8a2a10')
def _():
    P = [(0, .185), (.028, .120), (.062, .135), (.055, .085), (.135, .100), (.112, .052), (.150, .030), (.088, -.020), (.095, -.062), (.035, -.070), (.012, -.140), (-.012, -.140), (-.035, -.070), (-.095, -.062), (-.088, -.020), (-.150, .030), (-.112, .052), (-.135, .100), (-.055, .085), (-.062, .135), (-.028, .120)]
    N = einfach(runder(P, .010, 150), r=.0056, akzent=False)
    for a in ((0, .150), (.095, .070), (-.095, .070), (.070, -.035), (-.070, -.035)): schlauch(N, [(0, -.135, .001), (a[0] * .35, -.135 + (a[1] + .135) * .55, .002), (*a, 0)], [.0034, .0024, .0009], ZI, 6)
    return N
@form('pizza', rahmen='#c98a3a', rahmenB='#c98a3a', saiten='#f2c14a', zier='#c02a1c', zierB='#4f8f2e')
def _():
    t = np.linspace(np.pi * .5 + .52, np.pi * 2.5, 90); U = np.vstack([np.c_[C(t), S(t)] * .132, [(0, .004)]]); U = gleich(weich(gleich(U, 140), 1), 130); N = Netz(); rahmen(N, U, .0098, 1.0, False); saiten(N, U, .008)
    for x, y, r in ((.060, -.030, .021), (-.058, -.050, .020), (-.066, .040, .018), (.004, -.092, .019), (.052, .040, .017), (-.004, -.036, .018)): dreh(N, [(0, .0046), (r * .9, .0042), (r, .0010), (r, -.0010), (r * .9, -.0042), (0, -.0046)][::-1], ZI, 20, ort=(x, y, 0), achse=(0, 0, 1))
    for x, y, a in ((.030, .010, .4), (-.030, .0, 1.7), (.020, -.066, 2.6), (-.090, -.004, .9), (.090, .002, 2.1)): platte(N, runder([(x + C(a) * .013, y + S(a) * .013), (x + C(a + 1.6) * .006, y + S(a + 1.6) * .006), (x - C(a) * .013, y - S(a) * .013), (x - C(a + 1.6) * .006, y - S(a + 1.6) * .006)], .003, 20), -.0032, .0032, ZB)
    stiel(N, -.134); return N
@form('geist', rahmen='#f2f4fa', rahmenB='#c8d0e6', saiten='#e8ecf8', zier='#15161d', zierB='#ff9ab8')
def _():
    t = np.linspace(0, np.pi, 50); oben = np.c_[C(t) * .108, .035 + S(t) * .118]; x = np.linspace(-.108, .108, 60)[1:-1]; unten = np.c_[x, -.118 - .020 * np.abs(S((x + .108) / .216 * np.pi * 3))]; N = einfach(weich(gleich(np.vstack([oben, unten]), 130), 2), r=.0066, akzent=False)
    for s in (-1, 1): kugel(N, (s * .038, .050, 0), (.0135, .021, .0075), ZI, 16); kugel(N, (s * .062, .012, 0), (.011, .0065, .0055), ZB, 12)
    kugel(N, (0, .004, 0), (.011, .015, .0065), ZI, 14); return N
@form('uhr', anim={'zier': 1}, rahmen='#c99a45', rahmenB='#8a6a3a', saiten='#f4ecd6', zier='#1b1d22', zierB='#c99a45')
def _():
    N = Netz(); U = iso(.122, .126, a=2.0, spitz=0); rahmen(N, U, .0092, 1.0, False); saiten(N, U); E = 1.0001 * .551
    for k in range(12): a = k * TAU / 12; d = np.array([C(a), S(a)]); q = np.array([-d[1], d[0]]); l = .026 if k % 3 == 0 else .014; platte(N, [d * .112 + q * .0028, d * .112 - q * .0028, d * (.112 - l) - q * .0028, d * (.112 - l) + q * .0028], -.0024, .0024, RB)
    platte(N, [(-.0032, -.016), (.0032, -.016), (.0016, .094), (-.0016, .094)], -.0034, .0034, ZI, uv=uvp(0, .0001, E)); platte(N, [(-.0040, -.012), (.0040, -.012), (.0022, .060), (-.0022, .060)], -.0030, .0030, RB); kugel(N, (0, 0, 0), (.009, .009, .006), RA, 14)
    dreh(N, [(.006, .134), (.0085, .138), (.0085, .150), (.006, .153), (0, .153)], RA, 14); a = np.arange(28) / 28 * TAU; schlauch(N, np.c_[.013 * C(a), .166 + .013 * S(a), 0 * a], .0024, RB, 7, True); stiel(N, -.128); return N
# ---- Aus denselben Formen entstehen auch Tennisschläger und besondere Tischtennisschläger ----
def tennis():
    """Tennis: gleicher Kopf, aber kräftiger Rahmen, offenes Herz, kurzer dicker Griff. Danach alles auf echte Größe (68,5 cm)."""
    q = open(__file__, encoding='utf8').read(); q = q[:q.index("# ---- Aus denselben")].replace('1.0001 * .551', '1.0001 * .452').replace('def stiel(', 'def stiel_alt(').replace('def rahmen(', 'def rahmen_alt(')
    g = {'__name__': 'tennis', '__file__': __file__}
    def stiel(N, unten, dick=0, **k):
        t = np.linspace(0, 1, 16); b = .052 if unten < -.12 else .044; Q = np.vstack(N.p); q = Q[np.abs(np.abs(Q[:, 0]) - b) < .008]; oben = max(unten + .016, min(q[:, 1].min() + .010, .05)) if len(q) else unten + .016
        for s in (-1, 1): schlauch(N, np.c_[s * (b * (1 - t ** 1.25) + .0085 * t ** 1.25), oben + (-.262 - oben) * t, 0 * t], np.r_[np.full(3, .0078), np.full(13, .0084)], RB if s < 0 else RA, 10, False, 1.25)
        if oben < unten + .04: t = np.linspace(-1, 1, 14); schlauch(N, np.c_[t * b * .92, unten + .004 - .018 * (1 - t ** 2), 0 * t], .0062, RA, 9, False, 1.2)
        dreh(N, [(.0125, -.292), (.0140, -.284), (.0150, -.262), (.0100, -.250), (0, -.249)], KA, 18); dreh(N, [(.0168, -.436), (.0160, -.420), (.0150, -.300), (.0142, -.286)], GR, 8); dreh(N, [(0, -.452), (.0150, -.4515), (.0185, -.446), (.0186, -.438), (.0165, -.432)], KA, 18)
    def rahmen(N, U, r=.0052, flach=.82, akzent=True, m=RA, z=0): g['rahmen_alt'](N, U, r * 1.55, flach * 1.25, akzent, m, z)
    exec(compile(q, 'tennis', 'exec'), g); g['stiel'] = stiel; g['rahmen'] = rahmen; return g
def tt():
    """Tischtennis: Kopf verkleinert, volle Platte statt Saiten, kurzer Holzgriff."""
    q = open(__file__, encoding='utf8').read(); q = q[:q.index("# ---- Aus denselben")].replace('1.0001 * .551', '1.0001 * .300').replace('def stiel(', 'def stiel_alt(').replace('def saiten(', 'def saiten_alt(')
    g = {'__name__': 'tt', '__file__': __file__}
    def stiel(N, unten, dick=0, **k): dreh(N, [(.0130, -.292), (.0215, -.288), (.0220, -.270), (.0175, -.215), (.0170, -.170), (.0215, unten - .012), (.0220, unten + .010), (0, unten + .012)], GR, 16); dreh(N, [(0, -.300), (.0190, -.299), (.0222, -.293), (.0222, -.284), (.0200, -.280)], KA, 16)
    def saiten(N, U, ein=.0035, z=0): platte(N, U, -.0065, .0065, SA)
    exec(compile(q, 'tt', 'exec'), g); g['stiel'] = stiel; g['saiten'] = saiten; return g
TTFORM = ['klatsche', 'blatt', 'kescher', 'hai', 'blume', 'gitarre', 'krone', 'falter']
def eigen(name, g, ende):  # Klatsche und Gitarre haben eigene Stiele: der Teil unter dem Kopf wird gestaucht
    p = g['F'][name][0]()
    if name in ('klatsche', 'gitarre'):
        for t in p.p: y = t[:, 1]; u = y < -.15; t[u, 1] = -.15 + (y[u] + .15) * (ende - .15) / (.551 - .15)
    return p
if __name__ == '__main__':
    import sys
    nur = sys.argv[2:]
    for art, g, sk, L in (('bad', globals(), 1, None), ('ten', tennis(), 1.17, None), ('tt', tt(), .60, TTFORM)):
        if len(sys.argv) > 1 and sys.argv[1] not in (art, 'alle'): continue
        for k, (f, mk) in g['F'].items():
            if L and k not in L or nur and k not in nur: continue
            N = f() if art == 'bad' else eigen(k, g, .452 if art == 'ten' else .300); M = mats(**mk)
            if art == 'tt': M[SA][2:5] = [.55, 0, 0]
            if sk != 1: N.p = [q * sk for q in N.p]
            schreibe(f'{art}_{k}', N, M, None if art == 'tt' else SA)
