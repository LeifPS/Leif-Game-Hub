"""Die vier Tennisplätze. Aufruf: python3 plaetze.py sand [Samples] [Größe]. Werkzeuge kommen aus karten.py."""
import os, sys
os.environ['ZIEL'] = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'matchball', 'ten')
from karten import *
import karten as KA
CXD, CZ, PF = 5.485, 11.885, 6.40
def himmel(K, r=150):
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=r); bmesh.ops.rotate(b, matrix=Matrix.Rotation(math.pi / 2, 3, 'X'), verts=b.verts); bmesh.ops.reverse_faces(b, faces=b.faces); K.bm(b, 'himmel', None, True)
def boden(K, x0, x1, z0, z1, m, y=0, n=1): K.flach([(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)], m)
def netzpfosten(K, m='pfosten'):
    for s in (-1, 1):
        K.z((s * PF, 0, 0), (s * PF, 1.07, 0), .038, m, seg=18); K.z((s * PF, 1.07, 0), (s * PF, 1.095, 0), .043, m, .030, 18); K.q((s * (PF + .055), .72, 0), (.030, .07, .035), 'gewicht', .008); K.z((s * (PF + .085), .72, 0), (s * (PF + .11), .72, 0), .012, 'gewicht', seg=8); K.z((s * (PF + .11), .72, 0), (s * (PF + .11), .84, 0), .008, 'gewicht', seg=6)
        K.z((s * PF, .002, 0), (s * PF, .012, 0), .09, 'gewicht', seg=18)
def wand(K, a, b, h, m, tief=.05, y=0, r=0):
    a, b = np.array([a[0], 0, a[1]], float), np.array([b[0], 0, b[1]], float); d = b - a; L = np.linalg.norm(d); w = math.atan2(-d[2], d[0]); K.q((a + b) / 2 + [0, y + h / 2, 0], (L / 2, h / 2, tief), m, r, Matrix.Rotation(w, 4, 'Y'), None, ('-y',))
def gitterzaun(K, a, b, h, blende=0, m='zaunst', masche='masche', stoff='blende'):
    """Ballfangzaun: Pfosten, Querstangen, feines Gitter (Muster im Shader) und unten eine Sichtblende"""
    a, b = np.array([a[0], 0, a[1]], float), np.array([b[0], 0, b[1]], float); d = b - a; L = np.linalg.norm(d); d /= L; n = max(1, round(L / 3))
    for k in range(n + 1): p = a + d * L * k / n; K.z(p, p + [0, h, 0], .030, m, seg=8); K.k(p + [0, h, 0], .036, m, 8)
    for y in (h - .02, h / 2 if not blende else blende, .10): K.z(a + [0, y, 0], b + [0, y, 0], .018, m, seg=6)
    q = np.array([-d[2], 0, d[0]])
    if blende: K.roh([a + [0, .12, 0] + q * .035, b + [0, .12, 0] + q * .035, b + [0, blende, 0] + q * .035, a + [0, blende, 0] + q * .035], [[0, 1, 2, 3]], stoff); K.roh([b + [0, .12, 0] - q * .035, a + [0, .12, 0] - q * .035, a + [0, blende, 0] - q * .035, b + [0, blende, 0] - q * .035], [[0, 1, 2, 3]], stoff)
    s = .115; y0 = blende or .1  # Drahtgitter als dünne Bänder, im 45-Grad-Winkel
    H = h - y0
    for r in (1, -1):
        for t in np.arange(-H, L, s * 2.2):
            u0, u1 = max(0, t), min(L, t + H)
            if u1 - u0 < .05: continue
            p = a + d * u0 + [0, y0 + ((u0 - t) if r > 0 else H - (u0 - t)), 0]; e = a + d * u1 + [0, y0 + ((u1 - t) if r > 0 else H - (u1 - t)), 0]; w = np.array([0, .0045, 0]); K.roh([p - w, e - w, e + w, p + w], [[0, 1, 2, 3], [3, 2, 1, 0]], masche)
def tribuene(K, P, ox, oz, w, breite, n, luecke=(), y0=1.2, voll=.82, m='sitz', m2='sitz2', front='tuch', stufe=.46, tiefe=.84, gel=True):
    T = Matrix.Translation((ox, 0, oz)) @ Matrix.Rotation(w, 4, 'Y'); Rt = Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a)); K.q(f((0, y0 / 2 - .02, .42)), (breite / 2, y0 / 2 + .02, .02), front, 0, Rt)
    if gel: K.q(f((0, y0 + .85, .45)), (breite / 2, .022, .022), 'gelaender', 0, Rt); [K.z(f((x, y0, .45)), f((x, y0 + .85, .45)), .016, 'gelaender', seg=6) for x in np.linspace(-breite / 2, breite / 2, max(2, int(breite / 1.8)))]
    for k in range(n):
        y = y0 + k * stufe; z = -k * tiefe; K.q(f((0, y - .25, z)), (breite / 2, .25, tiefe / 2), 'stufe', 0, Rt, None, ('-y', '-x', '+x', '-z'))
        for x in np.arange(-breite / 2 + .35, breite / 2 - .2, .58):
            if any(abs(x - g) < .55 for g in luecke): continue
            q = m if (int(x * 1.8 + 60) // 5 + k // 3) % 3 else m2; K.q(f((x, y + .40, z + .02)), (.22, .030, .20), q, 0, Rt, None, ('-y', '-z')); K.q(f((x, y + .64, z - .20)), (.22, .20, .020), q, 0, Rt, None, ('-y', '-z'))
            if R.random() < voll: P.append((*f((x, y + .40, z - .06)), w + math.pi + R.uniform(-.25, .25)))
def person(K, x, y, z, w, m=('hemd', 'haut', 'haare', 'hosed')):
    for (p, tr, teil), q in zip(sitzer(420), m): c, s = math.cos(w), math.sin(w); u = np.c_[p[:, 0] * c + p[:, 2] * s, p[:, 1], -p[:, 0] * s + p[:, 2] * c] + [x, y, z]; K.roh(u, tr.tolist(), q)
def stehend(K, x, z, w, hemd, hose, h=1.62):  # Ballkind, steht am Zaun
    c, s = math.cos(w), math.sin(w); f = lambda a: (x + a[0] * c + a[2] * s, a[1] * h / 1.62, z - a[0] * s + a[2] * c)
    for q in (-1, 1): K.z(f((q * .085, .05, 0)), f((q * .075, .78, 0)), .050, 'haut', .062, 9); K.q(f((q * .085, .035, .04)), (.045, .035, .11), 'weiss', .02, Matrix.Rotation(w, 4, 'Y')); K.z(f((q * .075, .50, 0)), f((q * .065, .84, 0)), .088, hose, .080, 10); K.z(f((q * .19, 1.24, 0)), f((q * .20, .98, .07)), .036, 'haut', .040, 8); K.z(f((q * .15, 1.32, 0)), f((q * .205, 1.12, .02)), .060, hemd, .052, 9); K.z(f((q * .20, .98, .07)), f((q * .06, .93, .20)), .030, 'haut', .033, 8)
    K.k(f((0, 1.08, 0)), (.155, .27, .105), hemd, 16); K.k(f((0, 1.52, .005)), (.085, .108, .098), 'haut', 14); K.k(f((0, 1.555, -.012)), (.094, .094, .102), hose, 14); K.q(f((0, 1.56, .11)), (.065, .008, .06), hose, .006, Matrix.Rotation(w, 4, 'Y'))
def ballkorb(K, x, z, voll=20):
    for a in (-1, 1):
        for b in (-1, 1): K.z((x + a * .13, .02, z + b * .13), (x + a * .13, .82, z + b * .13), .006, 'stahl', seg=5)
    for y in (.52, .60, .68, .76): [K.q((x, y, z + b * .13), (.135, .004, .004), 'stahl') or K.q((x + b * .13, y, z), (.004, .004, .135), 'stahl') for b in (-1, 1)]
    K.q((x, .50, z), (.13, .006, .13), 'stahl')
    for k in range(voll): K.k((x + R.uniform(-.09, .09), .54 + .055 * (k // 6) + R.uniform(0, .02), z + R.uniform(-.09, .09)), .033, 'tball', 9)
def baelle(K, L): [K.k((x, .034 + y, z), .034, 'tball', 12) for x, y, z in L]
def spielerbank(K, x, z, w, m, schirm=None):
    """Bank mit Rückenlehne, Tasche, Handtuch, Flaschen und Sonnenschirm"""
    T = Matrix.Translation((x, 0, z)) @ Matrix.Rotation(w, 4, 'Y'); Rt = Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a))
    for k in range(4): K.q(f((0, .44, -.16 + k * .11)), (.85, .016, .046), 'bankholz', .008, Rt)
    for k in range(3): K.q(f((0, .60 + k * .12, .26 + k * .025)), (.85, .046, .014), 'bankholz', .008, Rt)
    for a in (-.7, .7): K.q(f((a, .21, 0)), (.03, .21, .20), 'stahl', .008, Rt); K.q(f((a, .66, .29)), (.025, .24, .012), 'stahl', .005, Rt)
    K.q(f((-.35, .475, -.02)), (.30, .012, .17), 'weiss', .006, Rt); K.q(f((-.35, .36, -.20)), (.30, .12, .008), 'weiss', .004, Rt); a = f((1.25, 0, -.05)); tasche(K, a[0], a[2], w + .2, m)
    for k in range(3): p = f((.35 + k * .13, .455, .05)); K.z(p, (p[0], p[1] + .19, p[2]), .031, ('flasche', 'weiss', 'flasche')[k], seg=10); K.z((p[0], p[1] + .19, p[2]), (p[0], p[1] + .225, p[2]), .014, m, seg=8)
    if schirm:
        p = f((-1.05, 0, .15)); K.z(p, (p[0], 2.55, p[2]), .022, 'stahl', seg=8); K.z(p, (p[0], .08, p[2]), .22, 'gewicht', seg=16); n = 10; O = (p[0], 2.72, p[2])
        for k in range(n):
            a, b = k * TAU_ / n, (k + 1) * TAU_ / n; A = [(p[0] + 1.25 * math.cos(q), 2.22, p[2] + 1.25 * math.sin(q)) for q in (a, b)]; K.roh([O, *A, (p[0], 2.70, p[2]), *[(v[0], v[1] - .012, v[2]) for v in A], *[(v[0], v[1] - .16, v[2]) for v in A]], [[0, 2, 1], [3, 4, 5], [1, 2, 7, 6], [6, 7, 2, 1]], schirm[k % len(schirm)])
def richterstuhl(K, x, z, m, sitz, h=1.85, dach=None):
    s = 1 if x > 0 else -1
    for a in (-1, 1):
        for b in (-1, 1): K.z((x + a * .46, 0, z + b * .42), (x + a * .24, h, z + b * .26), .026, m, seg=8)
        for q in np.linspace(.18, .85, 4): y = h * q; g = .46 - .22 * q; e = .42 - .16 * q; K.z((x - s * g, y, z - e), (x - s * g, y, z + e), .017, m, seg=6)
        K.z((x + a * .30, h * .5, z - .34), (x + a * .30, h * .5, z + .34), .015, m, seg=6)
    K.q((x, h + .01, z), (.27, .024, .29), sitz, .015); K.q((x + s * .26, h + .36, z), (.020, .30, .28), sitz, .015); [K.q((x - s * .04, h + .27, z + b * .30), (.23, .016, .022), m, .008) for b in (-1, 1)]; K.q((x - s * .36, h + .30, z), (.14, .012, .26), m, .008); K.q((x - s * .34, h + .33, z + .06), (.09, .010, .07), 'dunkel', .004)
    if dach: K.z((x + s * .30, h, z), (x + s * .30, h + 1.35, z), .020, m, seg=8); K.roh([(x + s * .45, h + 1.42, z - .6), (x + s * .45, h + 1.42, z + .6), (x - s * .65, h + 1.30, z + .6), (x - s * .65, h + 1.30, z - .6)], [[0, 1, 2, 3], [3, 2, 1, 0]], dach)
def zypresse(K, x, z, h, r, seed, m='laub2'):
    K.z((x, -.1, z), (x, h * .2, z), .09, 'rinde', seg=6)
    for k in range(6): t = k / 5; blob(K, (x, h * (.16 + .72 * t), z), (r * (1 - .72 * t ** 1.4), h * .16, r * (1 - .72 * t ** 1.4)), m, 2, .16, seed * 7 + k)
def palme(K, x, z, h, seed, r=2.1):
    g = np.random.default_rng(seed); w0 = g.uniform(0, 6.28); b = g.uniform(.4, 1.0); t = np.linspace(0, 1, 9); K.rohr(np.c_[x + b * math.cos(w0) * t ** 2, h * t, z + b * math.sin(w0) * t ** 2], np.linspace(.17, .10, 9), 'rinde', 9); o = np.array([x + b * math.cos(w0), h, z + b * math.sin(w0)])
    for k in range(5): K.k(o + [.16 * math.cos(k * 1.26), -.10, .16 * math.sin(k * 1.26)], .10, 'kokos', 8)
    for k in range(17):
        a = k * 2.4 + g.uniform(-.2, .2); hoch = g.uniform(.05, .95); l = r * g.uniform(.85, 1.12); d = np.array([math.cos(a), 0, math.sin(a)]); q = np.array([-d[2], 0, d[0]]); u = np.linspace(0, 1, 12); M = o + d * (l * u * (1 - .18 * u))[:, None]; M[:, 1] += l * (hoch * u - (.75 + hoch * .75) * u ** 2)
        for i in range(1, 12):
            f = .46 * math.sin(math.pi * min(1, .10 + u[i] * .93)) ** .7
            for s in (-1, 1): e = M[i] + q * s * f + d * .16 - [0, .22 * f + .06, 0]; n = (M[i] - M[i - 1]) * .42; K.roh([M[i] - n, M[i] + n, e], [[0, 1, 2], [2, 1, 0]], 'palme' if k % 3 else 'palme2')
        K.rohr(M, np.linspace(.022, .006, 12), 'palme2', 4)

def sand():
    K = Karte('sand'); M = K.mat; K.fein = {'boden': 1.7, 'boden2': .5, 'wiese': .35}
    M('boden', '#a94f2c', .95, 0, 3); M('boden2', '#a94f2c', .95, 0, 3); M('himmel', '#ffffff', 1, 0, 21, 1, 0); M('ferne', '#6f8f78', 1, 0, 14); M('wiese', '#5c8a34', .95, 0, 15); M('laub', '#4a7d30', .95, 0, 17); M('laub2', '#5e9438', .95, 0, 17); M('hecke', '#3f7430', .95, 0, 17); M('rinde', '#5a4636', .95, 0, 10)
    M('zaunst', '#2f5d46', .5, .3); M('masche', '#3d6b55', .6, .2); M('blende', '#1d5a42', .85, 0, 7); M('schrift', '#f4efe2', .8); M('pfosten', '#1f4c39', .4, .3); M('gewicht', '#20262a', .6); M('stahl', '#aab1b6', .35, .8); M('bankholz', '#b98752', .6, 0, 6); M('weiss', '#f6f4ee', .6); M('streif', '#ffffff', .6); M('tascher', '#c8322a', .7, 0, 7); M('tascheb', '#1f56a8', .7, 0, 7); M('flasche', '#7fc6e8', .2); M('tball', '#d8f02c', .9)
    M('wand', '#f3e8d2', .9, 0, 10); M('ziegel', '#a34a30', .8, 0, 26); M('scheibe', '#a9c6d8', .15, .2); M('rahmen', '#2f5d46', .5); M('deck', '#b08558', .7, 0, 6); M('schirmr', '#d8432e', .85, 0, 7); M('schirmw', '#f8f3e6', .85, 0, 7); M('schirmg', '#2c7a54', .85, 0, 7); M('tisch', '#8a5c38', .6, 0, 6); M('dunkel', '#22262b', .5); M('stein', '#b7b0a2', .9, 0, 4); M('blumer', '#e2456a', .7); M('blumeg', '#f2c83a', .7); M('walze', '#7d8287', .6, .5); M('tafel', '#174a36', .7)
    himmel(K); boden(K, -9.1, 9.1, -18.4, 21, 'boden'); X, Z = 9.2, -18.5
    b = bmesh.new(); bmesh.ops.create_circle(b, cap_ends=True, segments=48, radius=140); bmesh.ops.rotate(b, matrix=Matrix.Rotation(-math.pi / 2, 3, 'X'), verts=b.verts); K.bm(b, 'ferne', Matrix.Translation((0, -.22, 0)), True); boden(K, -46, 46, -62, 46, 'wiese', -.04)
    for k in range(18): w = k * .349; blob(K, (112 * math.sin(w), -3, -112 * math.cos(w)), (30, 11 + 6 * math.sin(k * 2.7), 24), 'ferne', 2, .10, 60 + k, True)
    # Einfassung und Zäune
    for a, b_ in (((-X, Z), (X, Z)), ((X, Z), (X, 21)), ((-X, 21), (-X, Z))): wand(K, a, b_, .10, 'stein', .07)
    gitterzaun(K, (-X, Z), (X, Z), 3.6, 2.05); gitterzaun(K, (X, Z), (X, 21), 3.0, 1.05); gitterzaun(K, (-X, -8.8), (-X, Z), 3.0, 1.05); gitterzaun(K, (-X, 21), (-X, 6.6), 3.0, 1.05); K.text('MATCHBALL', (0, 1.12, Z + .05), 1.06, 'schrift', .006)
    for s in (-1, 1): K.text('TC SANDBERG', (s * 6.35, 1.15, Z + .05), .40, 'schrift', .005)
    # Terrasse mit Clubhaus links
    ty = .34; K.q((-14.6, ty / 2, -1.1), (5.2, ty / 2, 7.4), 'deck', .02, None, None, ('-y',)); [K.q((-9.36 + k * .0, .085, -1.1), (.20, .085, 1.6), 'deck', .01) for k in range(1)]
    K.q((-19.6, 2.0, -1.1), (2.6, 2.0, 8.2), 'wand', 0, None, None, ('-y',)); cx, d1 = -19.6, 9.0
    K.roh([(cx + 4.9, 3.55, d1 - 1.1), (cx + 4.9, 3.55, -d1 - 1.1), (cx, 6.4, -d1 - 1.1), (cx, 6.4, d1 - 1.1), (cx + 4.9, 3.42, d1 - 1.1), (cx + 4.9, 3.42, -d1 - 1.1)], [[0, 1, 2, 3], [4, 5, 1, 0]], 'ziegel'); K.roh([(cx + 2.6, 3.42, d1 - 1.1), (cx + 2.6, 3.42, -d1 - 1.1), (cx + 4.9, 3.42, -d1 - 1.1), (cx + 4.9, 3.42, d1 - 1.1)], [[0, 1, 2, 3], [3, 2, 1, 0]], 'deck'); K.roh([(cx - 2.6, 4, -9.3), (cx + 2.6, 4, -9.3), (cx, 6.2, -9.3)], [[0, 1, 2], [2, 1, 0]], 'wand')
    for z in np.linspace(-9.4, 7.2, 6): K.q((cx + 4.6, 1.9, z), (.075, 1.55, .075), 'rahmen', .01)
    K.q((cx + 4.6, 3.36, -1.1), (.07, .09, 8.3), 'rahmen')
    for z in (-7.4, -4.4, 2.2, 5.2): K.q((cx + 2.62, 2.0, z), (.05, .95, 1.05), 'rahmen', .01); K.q((cx + 2.66, 2.0, z), (.03, .87, .97), 'scheibe'); K.q((cx + 2.70, 2.0, z), (.015, .87, .03), 'rahmen'); K.q((cx + 2.70, 2.2, z), (.015, .02, .97), 'rahmen')
    K.q((cx + 2.62, 1.40, -1.1), (.05, 1.08, .95), 'rahmen', .01); K.q((cx + 2.67, 1.42, -1.1), (.02, 1.0, .86), 'scheibe'); K.q((cx + 2.7, 1.4, -1.1), (.02, 1.0, .03), 'rahmen'); K.text('CLUBHAUS', (cx + 4.70, 3.36, -1.1), .001, 'schrift') if 0 else None
    def parasol(x, z, farben, y=ty, r=1.45):
        K.z((x, y, z), (x, y + 2.5, z), .024, 'stahl', seg=8); n = 10; O = (x, y + 2.62, z)
        for k in range(n): A = [(x + r * math.cos(q), y + 2.12, z + r * math.sin(q)) for q in (k * TAU_ / n, (k + 1) * TAU_ / n)]; K.roh([O, *A, (x, y + 2.60, z), *[(v[0], v[1] - .012, v[2]) for v in A], *[(v[0], v[1] - .17, v[2]) for v in A]], [[0, 2, 1], [3, 4, 5], [1, 2, 7, 6], [6, 7, 2, 1]], farben[k % len(farben)])
    for i, (x, z) in enumerate(((-11.6, -6.6), (-11.8, 3.6), (-13.9, -2.4), (-13.8, 5.0))):
        K.z((x, ty, z), (x, ty + .74, z), .04, 'stahl', seg=8); K.z((x, ty + .74, z), (x, ty + .775, z), .52, 'tisch', seg=26); parasol(x, z, (('schirmr', 'schirmw'), ('schirmg', 'schirmw'))[i % 2])
        for a in range(3): w = a * 2.1 + i; stuhl(K, x + .95 * math.sin(w), z + .95 * math.cos(w), w, 'schirmw' if i % 2 else 'schirmg', y=ty)
        for a in range(3): K.z((x + .22 * math.cos(a * 2 + i), ty + .775, z + .22 * math.sin(a * 2 + i)), (x + .22 * math.cos(a * 2 + i), ty + .90, z + .22 * math.sin(a * 2 + i)), .032, ('schirmr', 'flasche', 'blumeg')[a], seg=10)
    for z in np.arange(-8.2, 6.4, .74):
        if abs(z + 1.1) < 1.7: continue
        K.q((-9.75, ty + .20, z), (.17, .20, .33), 'tisch', .015); [K.k((-9.75 + R.uniform(-.1, .1), ty + .47 + R.uniform(0, .08), z + a), (.10, .085, .10), ('blumer', 'blumeg', 'schirmw')[int(R.integers(3))], 7) for a in (-.2, 0, .2)]; K.k((-9.75, ty + .40, z), (.18, .09, .33), 'hecke', 8)
    # Platzgeräte: Walze, Schleppnetz, Linienbesen, Bälle, Schlauch
    wx, wz = 8.1, -15.9; K.z((wx - .55, .36, wz), (wx + .55, .36, wz), .36, 'walze', seg=26); [K.rohr([(wx + s * .60, .36, wz), (wx + s * .60, .75, wz + .75), (wx + s * .30, 1.02, wz + 1.35)], .02, 'zaunst', 7) for s in (-1, 1)]; K.z((wx - .30, 1.02, wz + 1.35), (wx + .30, 1.02, wz + 1.35), .024, 'dunkel', seg=8)
    K.q((X - .10, 1.35, -9.5), (.03, .05, 1.1), 'bankholz', .01); K.roh([(X - .13, 1.32, -10.6), (X - .13, 1.32, -8.4), (X - .11, .25, -8.3), (X - .11, .25, -10.7)], [[0, 1, 2, 3], [3, 2, 1, 0]], 'masche'); K.z((X - .12, .06, -7.4), (X - .22, 1.5, -7.1), .014, 'bankholz', seg=6); K.z((X - .1, .06, -7.75), (X - .12, .06, -7.05), .05, 'dunkel', seg=10)
    a = np.linspace(0, 6 * math.pi, 70); K.rohr(np.c_[8.55 + .26 * np.cos(a), .03 + a * .006, -13.0 + .26 * np.sin(a)], .014, 'schirmg', 6); ballkorb(K, -8.2, -15.2); ballkorb(K, 7.7, 9.0, 24); baelle(K, [(-7.7, 0, -15.6), (-7.9, 0, -14.7), (7.3, 0, 8.6), (-8.6, 0, 13.4), (8.4, 0, -4.2), (8.55, 0, -4.1), (3.4, 0, -18.1), (-4.9, 0, -18.2)])
    richterstuhl(K, 7.55, 0, 'zaunst', 'schirmw', dach='schirmg'); spielerbank(K, 8.1, -3.4, math.pi / 2, 'tascher', ('schirmr', 'schirmw')); spielerbank(K, 8.1, 3.6, math.pi / 2, 'tascheb', ('schirmg', 'schirmw'))
    # Anzeigetafel zum Klappen
    K.q((-6.4, 2.75, Z - .12), (1.25, .55, .04), 'tafel', .02); [K.q((-6.4 + a, 2.75 + b_, Z - .07), (.17, .20, .012), 'schrift', .006) for a in (-.05, .40, .85) for b_ in (-.24, .24)]; [K.text(t, (-6.4 + a, 2.75 + b_, Z - .055), .30, 'dunkel', .003) for t, a, b_ in (('6', -.05, .24), ('4', .40, .24), ('0', .85, .24), ('3', -.05, -.24), ('6', .40, -.24), ('0', .85, -.24))]; K.text('GAST', (-6.98, 2.99, Z - .07), .17, 'schrift', .003); K.text('HEIM', (-6.98, 2.51, Z - .07), .17, 'schrift', .003)
    # Lichtmasten
    for x, z in ((-9.6, -13.5), (9.6, -13.5), (9.6, 9.5), (-9.6, 11.5)): K.z((x, 0, z), (x, 8.6, z), .075, 'zaunst', .05, 10); K.z((x, 8.5, z), (x - math.copysign(1.5, x), 8.7, z), .035, 'zaunst', seg=8); K.q((x - math.copysign(1.6, x), 8.68, z), (.36, .06, .17), 'weiss', .03)
    # Nachbarplatz rechts und hinten
    boden(K, 10.6, 28, -18, 18, 'boden2', -.01); [K.q((19.3 + a, 0, 0), (.025, .004, 11.9), 'weiss') for a in (-5.46, -4.09, 4.09, 5.46)]; [K.q((19.3, 0, z), (5.485, .004, .03), 'weiss') for z in (-11.86, 11.86)]; [K.q((19.3, 0, z), (4.115, .004, .025), 'weiss') for z in (-6.4, 6.4)]; K.q((19.3, 0, 0), (.025, .004, 6.4), 'weiss'); [K.z((19.3 + s * 6.4, 0, 0), (19.3 + s * 6.4, 1.07, 0), .04, 'pfosten', seg=10) for s in (-1, 1)]; K.q((19.3, .50, 0), (6.4, .46, .006), 'masche'); K.q((19.3, .97, 0), (6.4, .035, .012), 'weiss'); gitterzaun(K, (28.4, -18), (28.4, 18), 3.0, 1.05); gitterzaun(K, (10.6, Z), (28.4, Z), 3.6, 2.05)
    # Hecke und Bäume
    for k in range(26): blob(K, (-9.0 + k * .75, .95, Z - .95), (.58, 1.10 + .10 * (k % 3), .52), 'hecke', 2, .14, 140 + k)
    for i, (x, z, h, r) in enumerate(((-13.5, -14.8, 8.2, 3.2), (-8.2, -24.5, 9.5, 3.6), (-1.5, -26, 8.4, 3.2), (5.4, -24.6, 9.8, 3.7), (12.5, -24, 8.8, 3.4), (20, -23.5, 9.4, 3.6), (30.5, -12, 9, 3.5), (31, -2, 8, 3.2), (30.5, 9, 9, 3.4), (-24, -14, 10, 3.8), (-26, 9, 9, 3.6), (-14, 12.5, 7.6, 3.0), (-16, 24, 9, 3.4), (0, 28, 9, 3.4), (14, 26, 9, 3.5), (-31, -3, 11, 4))): baum(K, x, z, h, r, 20 + i, n=3 if z < -10 and abs(x) < 16 else 2)
    for i, x in enumerate((-33, -21, -13, 9, 24, 36)): zypresse(K, x, -36 - 3 * math.sin(i * 2), 13 + 2 * math.sin(i), 1.7, 300 + i, 'laub')
    netzpfosten(K); K.licht((-26, 30, 12), (0, 0, 0), 4.6, 1.2, (1, .93, .80), 'SUN'); K.fertig(*KA.ARG, welt=((.52, .70, 1), 1.15), rand=2)

def rasen():
    K = Karte('rasen'); M = K.mat; K.fein = {'boden': 2.0, 'publikum': .4, 'stufe': .5}
    M('boden', '#3c6a2a', .95, 0, 32); M('himmel', '#ffffff', 1, 0, 21, 1, 0); M('ferne', '#5d8565', 1, 0, 14); M('laub', '#3f7230', .95, 0, 17); M('laub2', '#528a36', .95, 0, 17); M('hecke', '#2f6428', .95, 0, 17); M('rinde', '#5a4636', .95, 0, 10); M('wandg', '#123f2c', .75, 0, 10); M('leiste', '#f2efe6', .6); M('lila', '#4a2566', .7, 0, 7); M('schrift', '#f4f1e8', .7)
    M('stufe', '#8d9188', .9, 0, 4); M('sitz', '#1c5a3c', .6); M('sitz2', '#4a2a6a', .6); M('publikum', '#ffffff', .9, 0, 16); M('gelaender', '#dfe3e0', .4, .6); M('tuch', '#123f2c', .85, 0, 7); M('dach', '#dfe2dc', .7, 0, 12); M('dachs', '#1c4a36', .6); M('pfosten', '#1b4a34', .5, .1); M('gewicht', '#2a3a30', .6); M('stahl', '#aab1b6', .35, .8); M('bankholz', '#3b6b4c', .6); M('weiss', '#f6f4ee', .6); M('streif', '#ffffff', .6); M('tascher', '#d8d4c8', .7, 0, 7); M('tascheb', '#4a2a6a', .7, 0, 7); M('flasche', '#9fd3ea', .2); M('tball', '#d8f02c', .9); M('dunkel', '#15181b', .5); M('anzeige', '#101512', .4, 0, 9, 1.8, .6)
    M('haut', '#d29a74', .7); M('hemd', '#2a2f52', .8); M('hosed', '#e9e4d6', .8); M('haare', '#33231a', .8); M('blumeb', '#7f86e0', .8, 0, 0); M('blumel', '#c78ad8', .8, 0, 0); M('blumew', '#f0ecf6', .8)
    himmel(K); X, Z = 10.0, -19.0; boden(K, -X, X, Z, 24, 'boden'); b = bmesh.new(); bmesh.ops.create_circle(b, cap_ends=True, segments=48, radius=140); bmesh.ops.rotate(b, matrix=Matrix.Rotation(-math.pi / 2, 3, 'X'), verts=b.verts); K.bm(b, 'ferne', Matrix.Translation((0, -.3, 0)), True)
    # Mauer mit weißer Leiste, davor Hortensien
    def mauer(a, b, h=1.25): wand(K, a, b, h, 'wandg', .10); a_, b_ = np.array(a, float), np.array(b, float); L = np.linalg.norm(b_ - a_); d = b_ - a_; w = math.atan2(-d[1], d[0]); m = (a_ + b_) / 2; K.q((m[0], h + .03, m[1]), (L / 2 + .06, .03, .14), 'leiste', .01, Matrix.Rotation(w, 4, 'Y'))
    mauer((-X, Z), (X, Z)); mauer((X, Z), (X, 24)); mauer((-X, 24), (-X, Z)); K.text('MATCHBALL', (0, .66, Z + .115), .62, 'schrift', .004); K.text('CHAMPIONSHIPS', (-6.2, .66, Z + .112), .30, 'schrift', .004); K.text('GRASS COURT', (6.2, .66, Z + .112), .30, 'schrift', .004)
    def blumen(x0, z0, x1, z1, n):
        for k in range(n):
            t = (k + .5) / n; x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t; blob(K, (x, 1.42, z), (.34, .28, .26), 'hecke', 1, .2, 500 + k)
            for j in range(4): K.k((x + R.uniform(-.26, .26), 1.62 + R.uniform(-.10, .12), z + R.uniform(-.16, .20)), (.12, .10, .12), ('blumeb', 'blumel', 'blumeb', 'blumew')[(k + j) % 4], 7)
    blumen(-9.6, Z - .35, 9.6, Z - .35, 26); blumen(-X - .35, -18.4, -X - .35, 8, 34); blumen(X + .35, 8, X + .35, -18.4, 34)
    P = []; ge = dict(front='tuch', y0=1.75)
    tribuene(K, P, 0, Z - 1.6, 0, 21.6, 9, (-6.6, 0, 6.6), voll=.90, **ge); tribuene(K, P, -X - 1.6, -4.5, math.pi / 2, 27, 9, (-9, 0, 9), voll=.88, **ge); tribuene(K, P, X + 1.6, -4.5, -math.pi / 2, 27, 9, (-9, 0, 9), voll=.88, **ge)
    tribuene(K, P, 0, 26, math.pi, 20, 5, (-5, 5), voll=.8, **ge); print('Publikum', len(P)); leute(K, P)
    # Dächer über den oberen Reihen
    def dach(ox, oz, w, breite):
        T = Matrix.Translation((ox, 0, oz)) @ Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a)); b2 = breite / 2; V = [(-b2, 8.9, -1.6), (b2, 8.9, -1.6), (b2, 8.1, -9.4), (-b2, 8.1, -9.4)]; K.roh([f(v) for v in V], [[0, 1, 2, 3]], 'dach'); K.roh([f((x, y - .22, z)) for x, y, z in V], [[3, 2, 1, 0]], 'dachs'); K.roh([f((-b2, 8.68, -1.6)), f((b2, 8.68, -1.6)), f((b2, 8.95, -1.6)), f((-b2, 8.95, -1.6))], [[0, 1, 2, 3]], 'leiste')
        for s in (-b2, b2): K.roh([f((s, 8.68, -1.6)), f((s, 8.95, -1.6)), f((s, 8.1, -9.4)), f((s, 7.88, -9.4))], [[0, 1, 2, 3], [3, 2, 1, 0]], 'leiste')
        for x in np.linspace(-b2 + .3, b2 - .3, max(3, round(breite / 5))): K.z(f((x, 5.0, -6.9)), f((x, 8.2, -6.9)), .075, 'leiste', seg=10); K.z(f((x, 7.1, -6.9)), f((x, 8.55, -4.0)), .045, 'leiste', seg=8)
        K.roh([f((-b2, 0, -8.6)), f((b2, 0, -8.6)), f((b2, 8.0, -8.6)), f((-b2, 8.0, -8.6))], [[0, 1, 2, 3], [3, 2, 1, 0]], 'wandg')
    dach(0, Z - 1.6, 0, 22.6); dach(-X - 1.6, -4.5, math.pi / 2, 28); dach(X + 1.6, -4.5, -math.pi / 2, 28)
    # Uhr und Anzeigetafeln in den Ecken
    K.q((0, 9.6, Z - 3.2), (.9, .9, .12), 'wandg', .06); K.z((0, 9.6, Z - 3.08), (0, 9.6, Z - 3.05), .72, 'leiste', seg=36); [K.q((.58 * math.sin(k * TAU_ / 12), 9.6 + .58 * math.cos(k * TAU_ / 12), Z - 3.04), (.018, .07, .006), 'dunkel', 0, Matrix.Rotation(-k * TAU_ / 12, 4, 'Z')) for k in range(12)]; K.q((.12, 9.72, Z - 3.03), (.022, .20, .006), 'dunkel', 0, Matrix.Rotation(-.8, 4, 'Z')); K.q((-.17, 9.78, Z - 3.03), (.016, .30, .006), 'dunkel', 0, Matrix.Rotation(.75, 4, 'Z'))
    for s in (-1, 1): Rt = Matrix.Rotation(-s * .55, 4, 'Y'); T = Matrix.Translation((s * 13.6, 5.7, Z - 2.6)) @ Rt; K.q((s * 13.6, 5.7, Z - 2.6), (2.0, 1.25, .12), 'wandg', .05, Rt); K.roh([tuple(T @ Vector(v)) for v in ((-1.85, -1.1, .13), (1.85, -1.1, .13), (1.85, 1.1, .13), (-1.85, 1.1, .13))], [[0, 1, 2, 3]], 'anzeige'); [K.z((s * 13.6 + a, 0, Z - 2.8), (s * 13.6 + a, 4.6, Z - 2.8), .09, 'leiste', seg=10) for a in (-1.2, 1.2)]
    # Bäume hinter den Tribünen
    for i, (x, z, h, r) in enumerate(((-17, -33, 13, 4.6), (-6, -35, 14, 5), (5, -34, 13, 4.8), (16, -33, 14, 5), (27, -27, 13, 4.6), (-28, -26, 14, 5), (-31, -10, 13, 4.6), (31, -10, 13, 4.8), (-30, 8, 13, 4.6), (30, 8, 13, 4.6), (-20, 24, 12, 4.4), (20, 24, 12, 4.4))): baum(K, x, z, h, r, 40 + i, n=3 if z < -26 else 2)
    # Personal und Ausstattung
    richterstuhl(K, 7.7, 0, 'pfosten', 'bankholz', 1.95); person(K, 7.72, 1.97, 0, math.pi / 2); spielerbank(K, 8.9, -3.0, math.pi / 2, 'tascher'); spielerbank(K, 8.9, 3.2, math.pi / 2, 'tascheb')
    for x, z, w in ((-9.1, -12, -math.pi / 2), (9.1, -12, math.pi / 2), (-4.0, -18.2, math.pi), (4.0, -18.2, math.pi), (-9.1, 10.5, -math.pi / 2)): stuhl(K, x, z, w + (0 if abs(x) > 5 else 0), 'bankholz', 'leiste'); person(K, x, .46, z, w)
    for x, z, w in ((-6.9, -.45, 1.45), (-8.6, -18.3, 0), (8.6, -18.3, 0)): stehend(K, x, z, w, 'hemd', 'hosed')
    K.q((9.2, .42, 0.0), (.28, .42, .42), 'weiss', .03); [K.z((9.12, .84, a), (9.12, 1.05, a), .033, 'flasche', seg=10) for a in (-.24, -.12, 0, .12, .24)]; baelle(K, [(-9.6, 0, -18.4), (9.5, 0, -17.9)])
    netzpfosten(K); K.licht((22, 34, -6), (0, 0, 0), 4.4, 1.0, (1, .95, .86), 'SUN'); K.fertig(*KA.ARG, welt=((.55, .72, 1), 1.2), rand=2)

def stadion():
    K = Karte('stadion'); M = K.mat; K.fein = {'boden': 1.9, 'publikum': .35, 'stufe': .5, 'schirm': .2, 'ring': .4, 'beton': .5}
    M('boden', '#2c2a63', .55, 0, 13); M('himmel', '#ffffff', 1, 0, 19, 1, 0); M('beton', '#2a2c38', .9, 0, 4); M('stufe', '#30333f', .9, 0, 4); M('sitz', '#28468a', .6); M('sitz2', '#6a2a8a', .6); M('publikum', '#ffffff', .9, 0, 16); M('gelaender', '#5a616c', .35, .8); M('tuch', '#101226', .9, 0, 7); M('bande', '#0a0d14', .5, 0, 22, 1.7, .55); M('kiste', '#14161f', .5, .1); M('schirm', '#4a5f8a', .4, 0, 9, 1.5, 1.4)
    M('ring', '#c9ced8', .5, .2, 12); M('ringu', '#1a1c28', .8); M('leds', '#4fb4ff', .4, 0, 27, 5, 5); M('ledv', '#c05aff', .4, 0, 27, 5, 5); M('fluter', '#f6f8ff', .3, 0, 0, 14, 20); M('strahler', '#1b1d22', .4, .5); M('traverse', '#9aa1ab', .3, .9); M('pfosten', '#22252e', .4, .3); M('gewicht', '#16181d', .6); M('stahl', '#aab1ba', .3, .9); M('bankholz', '#dfe4ec', .5); M('weiss', '#f0f1ee', .5); M('streif', '#ffffff', .6); M('tascher', '#c8232e', .7, 0, 7); M('tascheb', '#1d8fae', .7, 0, 7); M('flasche', '#8fd0ff', .2, 0, 0, .3); M('tball', '#d8f02c', .9); M('dunkel', '#0e1014', .5)
    M('haut', '#c98f68', .7); M('hemd', '#d8dce8', .8); M('hosed', '#1a1f3a', .8); M('haare', '#2a1a12', .8); M('schrift', '#ffffff', .4, 0, 27, 3.5, 3)
    himmel(K); X, Z = 9.8, -18.8; boden(K, -X - 1, X + 1, Z - 1, 24, 'boden')
    def bande(x0, z0, x1, z1):
        d = np.array([x1 - x0, 0, z1 - z0], float); L = np.linalg.norm(d); d /= L; q = np.array([-d[2], 0, d[0]]); a = np.array([x0, 0, z0], float); w = math.atan2(-d[2], d[0]); c = a + d * L / 2; K.q(c + [0, .44, 0] - q * .06, (L / 2, .44, .055), 'kiste', .01, Matrix.Rotation(w, 4, 'Y')); f = q * .001; K.flach([a + [0, .05, 0] + f, a + d * L + [0, .05, 0] + f, a + d * L + [0, .76, 0] + f, a + [0, .76, 0] + f], 'bande')
    bande(-X, Z, X, Z); bande(X, Z, X, -1.4); bande(X, 1.4, X, 24); bande(-X, 24, -X, Z)
    P = []; tribuene(K, P, 0, Z - 1.5, 0, 24, 8, (-7, 0, 7), voll=.92); tribuene(K, P, -X - 1.5, -3.5, math.pi / 2, 30, 8, (-10, 0, 10), voll=.92); tribuene(K, P, X + 1.5, -3.5, -math.pi / 2, 30, 8, (-10, 0, 10), voll=.92); tribuene(K, P, 0, 26, math.pi, 20, 5, (-5, 5), voll=.8)
    # Logenring zwischen den Rängen, darüber der Oberrang
    for (ox, oz, w, br) in ((0, Z - 1.5, 0, 32), (-X - 1.5, -3.5, math.pi / 2, 38), (X + 1.5, -3.5, -math.pi / 2, 38)):
        T = Matrix.Translation((ox, 0, oz)) @ Matrix.Rotation(w, 4, 'Y'); Rt = Matrix.Rotation(w, 4, 'Y'); f = lambda a: tuple(T @ Vector(a)); K.q(f((0, 5.35, -7.2)), (br / 2, .60, .5), 'kiste', 0, Rt); K.q(f((0, 5.72, -6.68)), (br / 2, .05, .02), 'leds', 0, Rt); K.q(f((0, 5.02, -6.68)), (br / 2, .035, .02), 'ledv', 0, Rt)
        for x in np.arange(-br / 2 + 1, br / 2, 2.0): K.q(f((x, 5.38, -6.69)), (.80, .20, .01), 'schirm' if 0 else 'ringu', 0, Rt)
    n0 = len(P); tribuene(K, P, 0, Z - 9.4, 0, 30, 7, (-9, 0, 9), y0=6.2, voll=.85, stufe=.56, front='beton'); tribuene(K, P, -X - 9.4, -3.5, math.pi / 2, 36, 7, (-12, 0, 12), y0=6.2, voll=.85, stufe=.56, front='beton'); tribuene(K, P, X + 9.4, -3.5, -math.pi / 2, 36, 7, (-12, 0, 12), y0=6.2, voll=.85, stufe=.56, front='beton'); print('Publikum', n0, len(P)); leute(K, P[:n0]); leute(K, P[n0:], ziel=60)
    # Dachring mit Lichtbändern und Flutern
    aussen = [(-27.5, -36), (27.5, -36), (27.5, 24), (-27.5, 24)]; innen = [(-15.5, -25.5), (15.5, -25.5), (15.5, 24), (-15.5, 24)]
    for k in (3, 0, 1):
        a, b, c, d = aussen[k], aussen[(k + 1) % 4], innen[(k + 1) % 4], innen[k]; K.roh([(a[0], 14.2, a[1]), (b[0], 14.2, b[1]), (c[0], 13.0, c[1]), (d[0], 13.0, d[1])], [[3, 2, 1, 0], [0, 1, 2, 3]], 'ringu'); K.roh([(d[0], 12.6, d[1]), (c[0], 12.6, c[1]), (c[0], 13.4, c[1]), (d[0], 13.4, d[1])], [[0, 1, 2, 3], [3, 2, 1, 0]], 'ring'); p, q = np.array([d[0], 12.55, d[1]]), np.array([c[0], 12.55, c[1]]); u = (q - p) / np.linalg.norm(q - p); w = math.atan2(-u[2], u[0]); K.q((p + q) / 2, (np.linalg.norm(q - p) / 2, .06, .06), 'leds', 0, Matrix.Rotation(w, 4, 'Y')); nrm = np.array([-u[2], 0, u[0]]); nrm *= -1 if nrm @ -((p + q) / 2 * [1, 0, 1]) < 0 else 1
        L = np.linalg.norm(q - p); m = max(3, int(L / 4.4))
        for j in range(m):
            o = p + u * L * (j + .5) / m + nrm * .25 - [0, .35, 0]; ziel = np.array([o[0] * .15, 0, o[2] * .55]); r = ziel - o; r /= np.linalg.norm(r); Rt = Vector((0, 0, 1)).rotation_difference(Vector(r)).to_matrix().to_4x4(); K.q(o, (.75, .34, .10), 'strahler', .03, Rt); [K.q(o + r * .105 + np.array(Rt @ Vector((g, 0, 0))), (.20, .27, .006), 'fluter', 0, Rt) for g in (-.48, 0, .48)]
            if j % 2 == 0 or k == 0: K.licht(tuple(o + r * .5), tuple(ziel), 5200, .6, (.95, .97, 1), 'SPOT', 78)
    for x, z in ((-21, -30), (21, -30), (-21, -3), (21, -3), (-21, 16), (21, 16)): K.z((x, 0, z), (x, 13.7, z), .30, 'beton', seg=12)
    [K.roh([(a[0], 0, a[1]), (b[0], 0, b[1]), (b[0], 14.2, b[1]), (a[0], 14.2, a[1])], [[0, 1, 2, 3], [3, 2, 1, 0]], 'beton') for a, b in zip(aussen, aussen[1:] + aussen[:1])]
    # Leinwände unter dem Dach
    K.q((0, 11.0, -25.8), (4.3, 1.75, .12), 'kiste', .03); K.flach([(-4.15, 9.38, -25.66), (4.15, 9.38, -25.66), (4.15, 12.62, -25.66), (-4.15, 12.62, -25.66)], 'schirm')
    for s in (-1, 1): [K.q((s * (4.7 + k * .5), 11.0, -25.7), (.05, 1.5 - k * .32, .05), 'leds' if s < 0 else 'ledv', .02) for k in range(4)]; K.licht((s * 9, 6, -10), (s * 16, 3, -10), 1200, .5, (.30, .45, 1) if s < 0 else (.75, .30, 1), 'SPOT', 120); K.licht((s * 9, 6, 6), (s * 16, 3, 6), 1200, .5, (.75, .30, 1) if s < 0 else (.30, .45, 1), 'SPOT', 120)
    K.licht((0, 6, -14), (0, 4, -24), 1500, .5, (.5, .38, 1), 'SPOT', 130); K.licht((0, 13, 0), (0, 0, 0), 2600, 14, (.72, .80, 1))
    # Personal und Ausstattung
    richterstuhl(K, 7.6, 0, 'stahl', 'bankholz', 1.95); person(K, 7.62, 1.97, 0, math.pi / 2); spielerbank(K, 8.8, -3.1, math.pi / 2, 'tascher', ('leds', 'weiss')); spielerbank(K, 8.8, 3.3, math.pi / 2, 'tascheb', ('ledv', 'weiss'))
    for x, z, w in ((-9.0, -12, -math.pi / 2), (9.0, -12, math.pi / 2), (-4.115, -18.0, math.pi), (1.2, -18.0, math.pi), (-9.0, 10.5, -math.pi / 2)): stuhl(K, x, z, w, 'bankholz'); person(K, x, .46, z, w)
    for x, z, w in ((-6.9, -.45, 1.45), (-7.0, -18.1, 0), (7.0, -18.1, 0)): stehend(K, x, z, w, 'hemd', 'hosed')
    K.q((9.0, .42, 0), (.30, .42, .40), 'dunkel', .03); K.q((8.69, .45, 0), (.005, .25, .3), 'leds'); [K.z((8.95, .84, a), (8.95, 1.05, a), .033, 'flasche', seg=10) for a in (-.24, -.12, 0, .12, .24)]; netzpfosten(K); K.fertig(*KA.ARG, welt=((.3, .36, .7), .08), rand=2)

def kueste():
    K = Karte('kueste'); M = K.mat; K.fein = {'boden': 1.8, 'wiese': .4, 'fels': .4, 'weisshaus': .6}
    M('boden', '#d9a878', .75, 0, 13); M('himmel', '#ffffff', 1, 0, 18, 1, 0); M('meer', '#ffffff', .1, 0, 29); M('ferne', '#6a5a7a', 1, 0, 28); M('fels', '#b48a6a', .95, 0, 10); M('wiese', '#7a8448', .95, 0, 15); M('weisshaus', '#f6f0e6', .9, 0, 10); M('kappe', '#2a6fb0', .6); M('kuppel', '#2f78c0', .45); M('fensterb', '#ffcf8a', .4, 0, 25, 2.0, 3); M('laden', '#2a6fb0', .7, 0, 6); M('ziegel', '#c0603a', .8, 0, 26); M('stein', '#cbb99c', .9, 0, 4)
    M('laub', '#4f7a34', .95, 0, 17); M('laub2', '#3e6a30', .95, 0, 17); M('bougain', '#e0338a', .9, 0, 17); M('rinde', '#7a604a', .95, 0, 10); M('palme', '#4f8a36', .8); M('palme2', '#6d9a3c', .8); M('kokos', '#5a3a20', .8); M('holz', '#a87a4e', .7, 0, 6); M('topf', '#c46a44', .85, 0, 10); M('stoffw', '#fbf5e8', .9, 0, 7); M('stoffb', '#2a86b8', .9, 0, 7); M('birne', '#ffd58a', .4, 0, 0, 8, 30); M('kabel', '#1c1a18', .8)
    M('pfosten', '#f4f0e8', .5, .1); M('gewicht', '#3a4450', .6); M('stahl', '#8d949d', .4, .8); M('bankholz', '#b98752', .6, 0, 6); M('weiss', '#f6f4ee', .6); M('streif', '#ffffff', .6); M('tascher', '#e0533a', .7, 0, 7); M('tascheb', '#1f7fae', .7, 0, 7); M('flasche', '#7fc6e8', .2); M('tball', '#d8f02c', .9); M('dunkel', '#22262b', .6)
    himmel(K); b = bmesh.new(); bmesh.ops.create_circle(b, cap_ends=True, segments=48, radius=149); bmesh.ops.rotate(b, matrix=Matrix.Rotation(-math.pi / 2, 3, 'X'), verts=b.verts); K.bm(b, 'meer', Matrix.Translation((0, -13, 0)), True); X, Z = 9.6, -18.6; boden(K, -X, X, Z, 21, 'boden')
    for x, z, a, h, t in ((70, -112, 34, 13, 14), (28, -128, 26, 8, 12), (-22, -132, 20, 6, 10), (104, -70, 24, 16, 20), (-60, -118, 30, 15, 16)): blob(K, (x, -14, z), (a, h, t), 'ferne', 3, .16, int(abs(x)), True)
    # Felsen unter dem Platz und seitlich
    K.q((0, -4.2, 1.2), (X + .5, 4.05, 20.2), 'fels', 0, None, None, ('-y', '+y')); g = np.random.default_rng(8)
    for k in range(46): w = k / 46 * TAU_; x, z = (X + 1.6) * max(-1, min(1, 1.35 * math.cos(w))), 1 + 20.6 * max(-1, min(1, 1.3 * math.sin(w))); h_ = g.uniform(1.8, 3.8); blob(K, (x + g.uniform(-.5, 1.2) * np.sign(x), min(g.uniform(-9, -2.2), -1.6 - h_ * 1.3), z + g.uniform(-1, 1)), (g.uniform(1.6, 3.2), h_, g.uniform(1.6, 3)), 'fels', 2, .34, 700 + k)
    # niedrige weiße Mauer rundum mit Pfeilern, nach hinten Glasgeländer zum Meer
    def mauer(a, b, h=.92):
        wand(K, a, b, h, 'weisshaus', .16); a_, b_ = np.array(a, float), np.array(b, float); d = b_ - a_; L = np.linalg.norm(d); w = math.atan2(-d[1], d[0]); m = (a_ + b_) / 2; K.q((m[0], h + .035, m[1]), (L / 2 + .1, .035, .22), 'stein', .015, Matrix.Rotation(w, 4, 'Y')); n = round(L / 5) | 1
        for k in range(n + 1): p = a_ + d * k / n; K.q((p[0], .68, p[1]), (.26, .68, .26), 'weisshaus', .02, None, None, ('-y',)); K.q((p[0], 1.39, p[1]), (.31, .04, .31), 'stein', .015); (K.k((p[0], 1.60, p[1]), .17, 'topf', 14) if k % 2 else None)
    mauer((-X, Z), (X, Z)); mauer((X, Z), (X, 21)); mauer((-X, 21), (-X, -8.5)); mauer((-X, -15), (-X, Z))
    # Dorf links: Häuser an der Steigung mit Kuppeln
    K.roh([(-10, -.05, -24), (-10, -.05, 24), (-46, 11, 24), (-46, 11, -40), (-10, -.05, -24)][:4], [[0, 1, 2, 3], [3, 2, 1, 0]], 'wiese')
    def haus(x, z, b, t, h, y0=0, kuppel=0, w=0):
        K.q((x, y0 + h / 2, z), (b, h / 2, t), 'weisshaus', .06, None, None, ('-y',)); K.q((x, y0 + h + .10, z), (b + .06, .10, t + .06), 'weisshaus', .04)
        if kuppel: bm_ = bmesh.new(); bmesh.ops.create_uvsphere(bm_, u_segments=26, v_segments=14, radius=min(b, t) * .82); bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if v.co.z < -.02], context='VERTS'); K.z((x, y0 + h, z), (x, y0 + h + .6, z), min(b, t) * .85, 'weisshaus', seg=26); K.bm(bm_, 'kuppel', Matrix.Translation((x, y0 + h + .6, z)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')); K.z((x, y0 + h + .55 + min(b, t) * .8, z), (x, y0 + h + 1.5 + min(b, t) * .8, z), .035, 'weisshaus', seg=6); K.q((x, y0 + h + 1.2 + min(b, t) * .8, z), (.03, .03, .18), 'weisshaus')
        for zz in np.arange(-t + .9, t - .5, 1.7):
            y = y0 + h * .56; K.q((x + b + .02, y, z + zz), (.03, .50, .36), 'kappe', .01); K.q((x + b + .045, y, z + zz), (.015, .43, .29), 'fensterb'); [K.q((x + b + .06, y, z + zz + s * .52), (.02, .46, .15), 'laden', .005) for s in (-1, 1)]
        for xx in np.arange(-b + .9, b - .5, 1.7): y = y0 + h * .56; K.q((x + xx, y, z + t + .02), (.36, .50, .03), 'kappe', .01); K.q((x + xx, y, z + t + .045), (.29, .43, .015), 'fensterb')
    haus(-15.8, -14.5, 2.6, 2.6, 3.6, 1.0, 1); haus(-14.8, -6.5, 2.0, 3.2, 3.0, .9); haus(-20.5, -9.5, 2.8, 3.4, 4.2, 2.6); haus(-21, -18.5, 3.0, 2.8, 3.8, 2.8, 1); haus(-16.5, 1.8, 2.4, 2.8, 3.2, 1.2, 1); haus(-22.5, .5, 2.6, 3.4, 4.0, 3.2); haus(-26.5, -13.5, 2.8, 3.0, 4.4, 4.4, 1); haus(-28, -4.5, 2.6, 3.0, 4.0, 5.0); haus(-27.5, -23, 3.0, 3, 4.2, 4.8); haus(-17, 10.5, 2.6, 3.2, 3.4, 1.4); haus(-24, 9, 3, 3.4, 4.2, 3.6, 1); haus(-33.5, -9, 3, 3.6, 4.6, 6.6); haus(-34, -19, 3, 3.4, 4.2, 6.8, 1)
    # Glockenturm
    K.q((-19.2, 5.0, -14.4), (.95, 4.0, .95), 'weisshaus', .03, None, None, ('-y',)); [K.q((-19.2 + a * .72, 9.7, -14.4 + b_ * .72), (.2, .75, .2), 'weisshaus') for a in (-1, 1) for b_ in (-1, 1)]; K.q((-19.2, 10.55, -14.4), (1.02, .12, 1.02), 'weisshaus', .03); K.z((-19.2, 10.6, -14.4), (-19.2, 12.0, -14.4), .82, 'kuppel', .05, 18); K.z((-19.2, 9.35, -14.4), (-19.2, 9.85, -14.4), .34, 'birne' if 0 else 'kokos', .16, 14)
    # Leuchtturm rechts auf einer Klippe
    lx, lz = 34, -44; [blob(K, (lx + 3 * math.sin(k * 2), -12 + k * .9, lz + 3 * math.cos(k * 2)), (9 - k, 4, 8 - k), 'fels', 2, .3, 800 + k) for k in range(5)]; K.z((lx, -6, lz), (lx, 8.5, lz), 1.7, 'weisshaus', 1.15, 24); [K.z((lx, y, lz), (lx, y + 2.1, lz), 1.72 - (y + 6) * .038, 'tascher', 1.64 - (y + 6) * .038, 24) for y in (-2.6, 2.4)]; K.z((lx, 8.5, lz), (lx, 8.75, lz), 1.7, 'kappe', seg=24); K.z((lx, 8.75, lz), (lx, 10.4, lz), .85, 'birne', seg=16); K.z((lx, 10.4, lz), (lx, 11.6, lz), 1.15, 'tascher', .08, 20)
    # Segelboote
    for x, z, s in ((12, -62, 1.0), (24, -84, 1.2), (-6, -92, 1.1), (46, -72, 1.0), (4, -118, 1.3)):
        y = -13; K.k((x, y + .2, z), (2.4 * s, .55 * s, .75 * s), 'weisshaus', 14, True); K.z((x, y, z), (x, y + 7 * s, z), .06, 'holz', seg=5, fern=True); K.roh([(x + .15, y + 1.1, z), (x + .15, y + 6.8 * s, z), (x + 2.5 * s, y + 1.1, z), (x - .15, y + 1.0, z), (x - .15, y + 5.8 * s, z), (x - 1.9 * s, y + .8, z)], [[0, 1, 2], [2, 1, 0], [3, 4, 5], [5, 4, 3]], 'stoffw', True)
    # Pergola mit Bougainvillea an der linken Seite
    for z in (-14.6, -11.8, -9.0): [K.q((x, 1.35, z), (.11, 1.35, .11), 'weisshaus', .02) for x in (-10.1, -12.3)]; K.q((-11.2, 2.78, z), (1.5, .07, .07), 'holz', .01)
    for x in np.linspace(-12.4, -10.0, 7): K.q((x, 2.90, -11.8), (.035, .05, 3.2), 'holz', .005)
    for k in range(20): blob(K, (-11.2 + R.uniform(-1.3, 1.3), 3.05 + R.uniform(-.1, .25), -11.8 + R.uniform(-3.1, 3.1)), (R.uniform(.35, .6), R.uniform(.22, .36), R.uniform(.35, .6)), 'bougain' if k % 3 else 'laub', 2, .3, 820 + k)
    K.q((-11.2, .02, -11.8), (1.9, .02, 3.3), 'stein'); K.q((-12.0, .30, -11.8), (.42, .14, 2.5), 'holz', .02); K.q((-12.0, .50, -11.8), (.40, .07, 2.45), 'stoffw', .05); [K.q((-12.25, .72, z), (.10, .20, .24), m, .06, Matrix.Rotation(.25, 4, 'Z')) for z, m in ((-13.6, 'stoffb'), (-12.6, 'stoffw'), (-10.6, 'stoffb'), (-9.9, 'topf'))]; K.z((-10.8, .02, -11.8), (-10.8, .42, -11.8), .34, 'holz', seg=18); [K.z((-10.8 + a, .42, -11.8 + a), (-10.8 + a, .56, -11.8 + a), .035, 'flasche', seg=10) for a in (-.12, .1)]
    for k in range(13): z = 19 - k * 2.05; blob(K, (-X - .55 + R.uniform(-.1, .1), 1.0 + R.uniform(-.1, .2), z), (.55, .55, .85), 'bougain' if k % 2 else 'laub', 2, .28, 860 + k) if not -15.5 < z < -8 else None
    # Palmen, Zypressen, Töpfe
    for i, (x, z, h) in enumerate(((-11.4, -17.6, 6.8), (11.6, -16.4, 7.4), (12.2, -7.5, 6.4), (11.7, 2.5, 7.2), (-12.6, 5.6, 6.6), (12.3, 11, 6.6), (10.9, -21.6, 5.6))): palme(K, x, z, h, 30 + i); (blob(K, (x, -1.1, z), (2.0, 1.25, 2.0), 'fels', 2, .2, 900 + i) if x > 0 else None)
    for i, (x, z, h) in enumerate(((-13.2, -21.5, 7), (-24.5, -4.6, 7.5), (-17.8, -3.6, 5.5), (-30, -17.5, 8), (-13.6, 14, 6))): zypresse(K, x, z, h + (4 if x < -20 else 0), .75, 330 + i)
    for x, z, s in ((-8.9, -17.8, 1.1), (8.9, -17.8, 1.1), (8.95, -9.5, .9), (-8.95, -8.0, .9), (8.95, 8.2, 1), (-8.95, 9, 1)): K.z((x, 0, z), (x, .48 * s, z), .20 * s, 'topf', .28 * s, 16); K.z((x, .46 * s, z), (x, .52 * s, z), .31 * s, 'topf', seg=16); [blob(K, (x + .12 * math.cos(k * 2.1), (.72 + .16 * k) * s, z + .12 * math.sin(k * 2.1)), .27 * s, 'laub' if k % 2 else 'bougain', 2, .3, int(x * 9 + z * 3 + k) % 97 + 100) for k in range(4)]
    # Lichterketten an Masten
    def kette(a, b, durch, n):
        a, b = np.array(a, float), np.array(b, float); t = np.linspace(0, 1, 22); P = a + (b - a) * t[:, None]; P[:, 1] -= durch * 4 * t * (1 - t); K.rohr(P, .008, 'kabel', 4)
        for k in range(n): u = (k + .5) / n; p = a + (b - a) * u; p[1] -= durch * 4 * u * (1 - u); K.k(p - [0, .08, 0], (.045, .056, .045), 'birne', 8); K.licht(tuple(p - [0, .2, 0]), (p[0], 0, p[2]), 9, .05, (1, .72, .38), 'POINT')
    for x in (-9.25, 9.25):
        for z in (-18.2, -6, 6, 18): K.z((x, 0, z), (x, 5.2, z), .055, 'weisshaus', .045, 10)
        [kette((x, 5.1, a), (x, 5.1, a + 12), .75, 12) for a in (-18, -6, 6)]
    kette((-9.25, 5.1, -18.2), (9.25, 5.1, -18.2), .9, 18); richterstuhl(K, 7.5, 0, 'weisshaus', 'stoffb', dach='stoffw'); spielerbank(K, 8.5, -3.2, math.pi / 2, 'tascher', ('stoffb', 'stoffw')); spielerbank(K, 8.5, 3.4, math.pi / 2, 'tascheb', ('stoffb', 'stoffw')); ballkorb(K, -8.7, -4.0); baelle(K, [(-8.2, 0, -4.5), (-8.4, 0, -3.3), (4.4, 0, -18.1), (8.8, 0, -13)]); K.text('MATCHBALL', (0, .47, Z + .175), .60, 'kappe', .006)
    netzpfosten(K); K.licht((40, 17.5, -52), (0, 0, 0), 9.5, 2.2, (1, .58, .28), 'SUN'); K.fertig(*KA.ARG, welt=((.66, .58, .86), 1.7), rand=2)
if __name__ == '__main__':
    KA.ARG = (int(sys.argv[2]) if len(sys.argv) > 2 else 36, int(sys.argv[3]) if len(sys.argv) > 3 else 2048); import time; t = time.time(); globals()[sys.argv[1]](); print('%.0f s' % (time.time() - t))
