"""Hellt Blätter auf, die in einer schwarzen Ecke der Lightmap sitzen (Stellen, an denen sich Kronen durchdringen): sie bekommen den Lichtwert eines hellen Nachbarblatts.
Aufruf (nach laub.py): python3 laubputz.py ten/sand"""
import sys, json, base64, struct, os, cv2, numpy as np
from scipy.spatial import cKDTree
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'matchball', sys.argv[1]); d = base64.b64decode(json.load(open(B + '.json'))[0]['b64']); hl = struct.unpack('<I', d[:4])[0]; h = json.loads(d[4:4 + hl]); o = 4 + hl
T = np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('m', 'u1'), ('u', '<u2', 2), ('x', '<u2')]); V = np.frombuffer(d, T, h['v'], o).copy(); n = h['blatt']; X = V[-4 * n:]; L = cv2.imread(B + '.jpg').max(2).astype(float); H, W = L.shape
q = X['u'][::4]; u = q / 65535.; g = L[np.clip((u[:, 1] * H).astype(int), 0, H - 1), np.clip((u[:, 0] * W).astype(int), 0, W - 1)]
s = min(40, np.percentile(g, 60) * .6); gut = np.where(g > s * 1.3)[0]; boese = np.where(g < s)[0]; P = X['p'][::4].astype(float); j = gut[cKDTree(P[gut]).query(P[boese])[1]]; print('Schwelle', s)
u = q.copy(); u[boese] = q[j]; X['u'] = np.repeat(u, 4, 0); V[-4 * n:] = X; json.dump([{'b64': base64.b64encode(d[:o] + V.tobytes() + d[o + h['v'] * 16:]).decode()}], open(B + '.json', 'w')); print(sys.argv[1], len(boese), 'von', n, 'Blättern aufgehellt')
