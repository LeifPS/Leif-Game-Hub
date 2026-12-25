"""Setzt die Einzelbilder aus vorschau.cjs zu public/matchball/vorschau-<Sportart>.webp zusammen (16 je Zeile, 132x96, Reihenfolge wie TEIL in game.js)."""
import sys, glob, os, json, cv2, numpy as np
L = sorted(glob.glob(sys.argv[1] + '/*.png')); Z = -(-len(L) // 16); A = np.zeros((Z * 96, 16 * 132, 3), np.uint8)
for i, p in enumerate(L): y, x = divmod(i, 16); A[y * 96:y * 96 + 96, x * 132:x * 132 + 132] = cv2.resize(cv2.imread(p), (132, 96), interpolation=cv2.INTER_AREA)
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'matchball', 'vorschau-' + sys.argv[2] + '.webp')
cv2.imwrite(P, A, [cv2.IMWRITE_WEBP_QUALITY, 84]); print(len(L), 'Teile', os.path.getsize(P) // 1024, 'KB')
