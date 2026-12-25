"""Kleine Werkzeugkiste für die Modelle von Federleicht: Netze bauen und ins Format von render.js schreiben.
Format: uint32 Kopflänge, JSON-Kopf {v,i,s,ext,mats}, je Ecke 16 Byte (Ort int16x3, Normale int8x3, Material uint8, uv uint16x2), Indizes uint32.
s = erster Index der durchsichtigen Bespannung (nur Schläger)."""
import numpy as np, json, base64, struct, os
OUT = os.environ.get('ZIEL') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'matchball', 'm')
TAU = 2 * np.pi

class Netz:
    def __init__(s): s.p = []; s.n = []; s.m = []; s.u = []; s.i = []; s.k = 0
    def add(s, p, n, tri, mat, uv=None):
        p = np.asarray(p, float); n = np.asarray(n, float); n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        s.p.append(p); s.n.append(n); s.m.append(np.full(len(p), mat) if np.isscalar(mat) else np.asarray(mat))
        s.u.append(np.zeros((len(p), 2)) if uv is None else (np.tile(uv, (len(p), 1)) if np.ndim(uv) == 1 else np.asarray(uv)))
        s.i.append(np.asarray(tri, int).reshape(-1, 3) + s.k); s.k += len(p); return s
    def join(s, o, M=None, mat=None):
        p, n, m, u, i = o.fertig()
        if M is not None: p = p @ M[:3, :3].T + M[:3, 3]; n = n @ np.linalg.inv(M[:3, :3])
        return s.add(p, n, i, m if mat is None else mat, u)
    def fertig(s): return np.vstack(s.p), np.vstack(s.n), np.concatenate(s.m), np.vstack(s.u), np.vstack(s.i)

def glatt(p, tri):
    n = np.zeros_like(p); f = np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]])
    for k in range(3): np.add.at(n, tri[:, k], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def gitter(a, b, zu_a=False, zu_b=False):  # Dreiecke für ein a×b-Raster, optional ringförmig geschlossen
    t = []
    for i in range(a if zu_a else a - 1):
        for j in range(b if zu_b else b - 1):
            q = [i * b + j, i * b + (j + 1) % b, (i + 1) % a * b + j, (i + 1) % a * b + (j + 1) % b]
            t += [[q[0], q[1], q[2]], [q[1], q[3], q[2]]]
    return np.array(t)

def schlauch(N, pfad, r, mat, seg=10, zu=False, flach=1.0, oben=(0, 0, 1), uv=None, enden=True):
    """Rohr entlang eines Pfads. r = Radius oder Liste, flach = Verhältnis Breite quer zu 'oben'"""
    P = np.asarray(pfad, float); n = len(P); r = np.broadcast_to(r, n)
    T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if zu else np.gradient(P, axis=0)
    T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-12)
    up = np.tile(np.asarray(oben, float), (n, 1)); S = np.cross(T, up); l = np.linalg.norm(S, axis=1, keepdims=True)
    S = np.where(l < 1e-3, np.cross(T, [1, 0, 0]), S); S /= np.maximum(np.linalg.norm(S, axis=1, keepdims=True), 1e-12); U = np.cross(S, T)
    a = np.arange(seg) / seg * TAU; c, d = np.cos(a), np.sin(a)
    v = (P[:, None] + r[:, None, None] * (S[:, None] * c[None, :, None] * flach + U[:, None] * d[None, :, None])).reshape(-1, 3)
    nn = (S[:, None] * c[None, :, None] / flach + U[:, None] * d[None, :, None]).reshape(-1, 3)
    N.add(v, nn, gitter(n, seg, zu, True), mat, uv)
    if not zu and enden:
        for e, sg in ((0, -1), (n - 1, 1)):
            ring = v[e * seg:(e + 1) * seg]; N.add(np.vstack([P[e], ring]), np.tile(T[e] * sg, (seg + 1, 1)), [[0, 1 + j, 1 + (j + 1) % seg] for j in range(seg)], mat, uv)
    return N

def dreh(N, prof, mat, seg=32, uv=None, achse=None, ort=(0, 0, 0), hart=False):
    """Drehkörper um y. prof = [(r,y)] von unten nach oben; hart = Kanten nicht glätten"""
    P = np.asarray(prof, float); L = [P[i:i + 2] for i in range(len(P) - 1)] if hart else [P]
    for Q in L:
        d = np.gradient(Q, axis=0); a = np.arange(seg + 1) / seg * TAU; c, s = np.cos(a), np.sin(a)
        v = np.stack([Q[:, None, 0] * c, np.broadcast_to(Q[:, None, 1], (len(Q), seg + 1)), Q[:, None, 0] * s], -1).reshape(-1, 3)
        n = np.stack([d[:, None, 1] * c, np.broadcast_to(-d[:, None, 0], (len(Q), seg + 1)), d[:, None, 1] * s], -1).reshape(-1, 3)
        M = np.eye(3)
        if achse is not None:
            y = np.asarray(achse, float); y /= np.linalg.norm(y); x = np.cross(y, [0, 0, 1]);
            if np.linalg.norm(x) < 1e-3: x = np.cross(y, [1, 0, 0])
            x /= np.linalg.norm(x); M = np.stack([x, y, np.cross(x, y)], 1)
        N.add(v @ M.T + np.asarray(ort), n @ M.T, gitter(len(Q), seg + 1), mat, uv)
    return N

def kugel(N, c, r, mat, seg=20, uv=None, M=None):
    r = np.broadcast_to(r, 3); a = np.linspace(0, np.pi, seg // 2 + 1); b = np.linspace(0, TAU, seg + 1)
    d = np.stack([np.sin(a)[:, None] * np.cos(b), np.broadcast_to(np.cos(a)[:, None], (len(a), len(b))), np.sin(a)[:, None] * np.sin(b)], -1).reshape(-1, 3)
    v, n = d * r, d / r
    if M is not None: v, n = v @ M.T, n @ M.T
    N.add(v + np.asarray(c), n, gitter(len(a), len(b)), mat, uv); return N

def quader(N, c, h, mat, r=.0, uv=None, M=None):
    """Quader mit gerundeten Kanten (Radius r)"""
    h = np.asarray(h, float); f = np.array([-1, -.98, 1 - 1e-9, .98, 1]) if r <= 0 else np.array([-1, -.9, 0, .9, 1])
    for a in range(3):
        for s in (-1, 1):
            b, c2 = (a + 1) % 3, (a + 2) % 3; k = np.array([-1, -.5, 0, .5, 1]); G = np.zeros((25, 3)); G[:, a] = s
            G[:, b] = np.repeat(k, 5); G[:, c2] = np.tile(k, 5)
            def q(x, H): return np.where(np.abs(x) == 1, x * H, np.where(np.abs(x) == .5, np.sign(x) * (H - r), 0))
            v = np.stack([q(G[:, i], h[i]) if i != a else np.full(25, s * h[i]) for i in range(3)], -1)
            if r > 0:
                kern = np.clip(v, -(h - r), h - r); n = v - kern; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); v = kern + n * r
            else: n = np.zeros((25, 3)); n[:, a] = s
            t = gitter(5, 5)
            if s > 0: t = t[:, ::-1]
            if M is not None: v, n = v @ M.T, n @ M.T
            N.add(v + np.asarray(c), n, t[:, ::-1], mat, uv)
    return N

def platte(N, umriss, z0, z1, mat, matr=None, uv=None, loch=None):
    """Umriss (geschlossen, 2D) zu einer Platte ausziehen, Deckflächen per Ohrenschnitt"""
    U = np.asarray(umriss, float); n = len(U)
    if flaeche(U) < 0: U = U[::-1]
    t = np.array(dreiecke(U))
    for z, s in ((z0, -1), (z1, 1)):
        N.add(np.c_[U, np.full(n, z)], np.tile([0, 0, s], (n, 1)), t if s > 0 else t[:, ::-1], mat, uv)
    d = np.roll(U, -1, 0) - U; nn = np.c_[d[:, 1], -d[:, 0]]; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
    w = np.sum(nn * np.roll(nn, 1, 0), 1) > .6; nv = np.where(w[:, None], nn + np.roll(nn, 1, 0), nn)
    m = mat if matr is None else matr
    for i in range(n):
        j = (i + 1) % n; a, b = (nv[i] if w[i] else nn[i]), (nv[j] if w[j] else nn[i])
        N.add([[*U[i], z0], [*U[j], z0], [*U[i], z1], [*U[j], z1]], [[*a, 0], [*b, 0], [*a, 0], [*b, 0]], [[0, 1, 2], [1, 3, 2]], m, uv)
    return N

def flaeche(U): x, y = U[:, 0], U[:, 1]; return .5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)
def dreiecke(U):
    I = list(range(len(U))); T = []
    def kr(a, b, c): return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    g = 0
    while len(I) > 3 and g < 20000:
        g += 1; ok = False
        for k in range(len(I)):
            a, b, c = I[k - 1], I[k], I[(k + 1) % len(I)]; A, B, C = U[a], U[b], U[c]
            if kr(A, B, C) <= 1e-14: continue
            if any(kr(A, B, U[q]) >= 0 and kr(B, C, U[q]) >= 0 and kr(C, A, U[q]) >= 0 for q in I if q not in (a, b, c)): continue
            T.append([a, b, c]); I.pop(k); ok = True; break
        if not ok: I.pop(0)
    if len(I) == 3: T.append(I)
    return T

def schreibe(name, N, mats, trans=None, ordner=None):
    """mats = [[Name,[r,g,b] linear,Rauheit,Metall,Muster,Leuchten,Bewegung]]; trans = Materialnummer der durchsichtigen Bespannung"""
    p, n, m, u, i = N.fertig() if isinstance(N, Netz) else N
    fn = np.cross(p[i[:, 1]] - p[i[:, 0]], p[i[:, 2]] - p[i[:, 0]]); k = np.sum(fn * n[i].sum(1), 1) < 0; i = i.copy(); i[k] = i[k][:, ::-1]  # Umlaufsinn passend zur Normale
    mi = m[i[:, 0]]; s = None
    if trans is not None: o = np.argsort(mi == trans, kind='stable'); i = i[o]; s = int((mi != trans).sum() * 3)
    # nur benutzte Ecken, gleiche zusammenlegen
    ext = float(np.abs(p).max()) * 1.0001; V = np.zeros(len(p), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('u', '<u2', 2), ('x', '<u2')])
    V['p'] = np.round(p / ext * 32767); V['n'] = np.round(np.clip(n, -1, 1) * 127); V['m'] = m; V['u'] = np.round(np.clip(u, 0, 1) * 65535)
    W, inv = np.unique(V, return_inverse=True); i = inv.reshape(-1)[i]; ok = (i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 0] != i[:, 2]); i = i[ok]
    if s is not None: s = int(ok[:s // 3].sum() * 3)
    # Reihenfolge nach erstem Gebrauch, freundlich zum Grafikspeicher
    f = i.reshape(-1); _, erst = np.unique(f, return_index=True); ordn = f[np.sort(erst)]; neu = np.empty(len(W), int); neu[ordn] = np.arange(len(ordn)); W = W[ordn]; i = neu[i]
    h = json.dumps({'v': len(W), 'i': int(i.size), 's': s, 'ext': ext, 'mats': mats}, separators=(',', ':')).encode(); h += b' ' * (-(4 + len(h)) % 4)
    d = struct.pack('<I', len(h)) + h + W.tobytes() + i.astype('<u4').tobytes()
    with open(os.path.join(ordner or OUT, name + '.json'), 'w') as fz: fz.write('[{"b64":"' + base64.b64encode(d).decode() + '"}]')
    print(f'{name:22s} {len(W):6d} Ecken {i.size // 3:6d} Dreiecke {len(d) // 1024:5d} KB'); return len(d)

def lin(h): c = np.array([int(h[k:k + 2], 16) / 255 for k in (1, 3, 5)]); return [round(float(x), 5) for x in np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)]
def kurve(f, n=96): t = np.arange(n) / n; return np.array([f(x) for x in t])
def gleich(U, n, zu=True):  # Punkte gleichmäßig auf der Kurve verteilen
    U = np.asarray(U, float); Q = np.vstack([U, U[:1]]) if zu else U; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]
    t = np.linspace(0, d[-1], n + 1)[:-1] if zu else np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, Q[:, k]) for k in range(U.shape[1])], 1)
def weich(U, k=2):
    for _ in range(k): U = .5 * U + .25 * (np.roll(U, 1, 0) + np.roll(U, -1, 0))
    return U
