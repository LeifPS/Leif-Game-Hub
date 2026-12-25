"""Gibt Bäumen, Hecken und Büschen im Garten echte Blätter: verteilt kleine Blattflächen auf den fertig gebackenen Kronen.
Jedes Blatt übernimmt Licht und Normale der Stelle, auf der es sitzt, deshalb muss nichts neu gebacken werden.
Aufruf (nach karten.py garten): python3 laub.py garten 11000"""
import sys, json, base64, struct, os, numpy as np
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'matchball', sys.argv[1] + '.json'); N = int(sys.argv[2]); R = np.random.default_rng(4)
d = base64.b64decode(json.load(open(P))[0]['b64']); hl = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + hl]); o = 4 + hl; T = np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('u', '<u2', 2), ('x', '<u2')])
assert not h.get('blatt'), 'Blätter sind schon drin'
V = np.frombuffer(d, T, h['v'], o); I = np.frombuffer(d, '<u4', h['i'], o + h['v'] * 16).reshape(-1, 3); namen = [m[0] for m in h['mats']]; print(namen, h['ext'], h['s']); f = h['ext'] / 32767
gr = {namen.index(n): g for n, g in (('laub', .185), ('laub2', .185), ('hecke', .085), ('busch', .085), ('bougain', .085)) if n in namen}
F = I[np.isin(V['m'][I[:, 0]], list(gr))]; p = V['p'][F] * f; A = np.linalg.norm(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), axis=1) / 2; mit = p.mean(1); mat = V['m'][F[:, 0]]; s = np.array([gr[m] for m in mat])
# nähere Kronen bekommen mehr und kleinere Blätter, Rückseiten weg vom Feld kaum welche
nor = V['n'][F].mean(1) / 127.; nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9; zu = -mit * [1, .2, 1]; dist = np.linalg.norm(zu, axis=1); w = A / s ** 1.6 * np.clip(.35 + (nor * zu).sum(1) / dist, .02, 1.2) / np.maximum(6, dist) ** 1.1; w /= w.sum()
k = R.choice(len(F), N, p=w); b = R.dirichlet((1, 1, 1), N); pos = (p[k] * b[..., None]).sum(1); n = (V['n'][F[k]] / 127. * b[..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; uv = (V['u'][F[k]] * b[..., None]).sum(1); x = V['x'][F[k, 0]]
g = s[k] * R.uniform(.7, 1.35, N) * np.clip(dist[k] / 13, .8, 1.5); q = R.normal(size=(N, 3)); q[:, 1] -= .5; t = np.cross(n, q); t /= np.linalg.norm(t, axis=1, keepdims=True); u = np.cross(t, n); a = n * R.uniform(.25, .95, N)[:, None] + u; a /= np.linalg.norm(a, axis=1, keepdims=True); c = np.cross(a, t); g = g[:, None]
E = np.stack([pos - n * .02, pos + a * g * .55 + t * g * .33 + c * g * .10, pos + a * g * 1.15, pos + a * g * .55 - t * g * .33 + c * g * .10], 1).reshape(-1, 3)
X = np.zeros(4 * N, T); X['p'] = np.clip(np.round(E / f), -32767, 32767); nn = np.repeat(n * .8 + R.normal(size=(N, 3)) * .28, 4, 0); X['n'] = np.round(nn / np.linalg.norm(nn, axis=1, keepdims=True) * 127); mm = mat[k].copy(); L = [namen.index('laub'), namen.index('laub2')]; la = np.isin(mm, L); mm[la] = R.choice(L, la.sum()); X['m'] = np.repeat(mm, 4); X['u'] = np.repeat(np.round(uv), 4, 0); X['x'] = np.repeat(x, 4)
J = (h['v'] + np.arange(N)[:, None] * 4 + np.array([[0, 1, 2, 0, 2, 3]])).reshape(-1); h['v'] += 4 * N; h['i'] += 6 * N; h['blatt'] = N
assert h['s'] is None; kopf = json.dumps(h, separators=(',', ':')).encode(); kopf += b' ' * (-(4 + len(kopf)) % 4); d = struct.pack('<I', len(kopf)) + kopf + V.tobytes() + X.tobytes() + I.astype('<u4').tobytes() + J.astype('<u4').tobytes(); json.dump([{'b64': base64.b64encode(d).decode()}], open(P, 'w')); print(N, 'Blätter', len(d) // 1024, 'KB')
