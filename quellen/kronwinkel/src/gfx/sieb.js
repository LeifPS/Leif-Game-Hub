// Viele gleiche Dinge: Nur was in der Nähe des Bildausschnitts steht, wird überhaupt an die Grafikkarte geschickt
export class Sieb {
  constructor() { this.L = []; this.neu = 1; }
  // m: InstancedMesh, mit: weitere Netze mit denselben Lagen (Umrisse), farbe: Name eines Farbwerts je Ding
  dazu(m, mit = [], farbe) { const n = m.instanceMatrix.count, A = { m, mit, n, M: m.instanceMatrix.array.slice(), F: null, fa: null }; if (farbe) { A.fa = m.geometry.getAttribute(farbe); A.F = A.fa.array.slice(); } m.setMatrixAt = (i, M) => { M.toArray(A.M, i * 16); this.neu = 1; }; this.L.push(A); this.neu = 1; return m; }
  weg(m) { this.L = this.L.filter((a) => a.m !== m); }
  bild(x, z, w) { const s = this.s; if (!this.neu && s && Math.hypot(x - s[0], z - s[1]) < 4 && s[2] === w) return false; if (!s || Math.hypot(x - s[0], z - s[1]) >= 4 || s[2] !== w) this.s = [x, z, w]; this.neu = 0; const [X, Z] = this.s;
    for (const A of this.L) { const q = A.m.instanceMatrix, a = q.array, M = A.M; let k = 0; for (let i = 0; i < A.n; i++) { const o = i * 16, dx = M[o + 12] - X, dz = M[o + 14] - Z; if (dx > w || dx < -w || dz > w * .66 || dz < -w * 1.15) continue; for (let c = 0; c < 16; c++) a[k * 16 + c] = M[o + c]; if (A.F) for (let c = 0; c < 3; c++) A.fa.array[k * 3 + c] = A.F[i * 3 + c]; k++; } A.m.count = k; for (const t of A.mit) t.count = k; q.clearUpdateRanges(); q.addUpdateRange(0, k * 16); q.needsUpdate = true; if (A.F) A.fa.needsUpdate = true; }
    return true; }
}
