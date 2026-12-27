// Figuren als weiche Körper: Teile verschmelzen (Smooth-Union), daraus wird ein Netz mit Farbe und Knochengewichten.
// Teil: {t:'e'|'c'|'b', p:[x,y,z], r:[rx,ry,rz]|radius, q:[x,y,z,r2] (Kapselende), rot:[rx,ry,rz], c:[r,g,b], k:Weichheit, b:Knochen, cut:true, mir:true}
const { min, max, abs, sqrt, cos, sin, hypot } = Math;
function rotM(r) { if (!r) return null; const [a, b, c] = r, ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c); return [cb * cc, cb * sc, -sb, sa * sb * cc - ca * sc, sa * sb * sc + ca * cc, sa * cb, ca * sb * cc + sa * sc, ca * sb * sc - sa * cc, ca * cb]; }
export function spiegeln(teile) { const o = []; for (const p of teile) { o.push(p); if (p.mir) { const m = { ...p, mir: 0, p: [-p.p[0], p.p[1], p.p[2]] }; if (p.q) m.q = [-p.q[0], p.q[1], p.q[2], p.q[3]]; if (p.w) m.w = [-p.w[0], p.w[1], p.w[2]]; if (p.rot) m.rot = [p.rot[0], -p.rot[1], -p.rot[2]]; if (p.b) m.b = p.b.replace(/L(\d?)$/, 'R$1'); if (p.b2) m.b2 = p.b2.replace(/L(\d?)$/, 'R$1'); o.push(m); } } return o; }
function vorb(teile) { return teile.map((p) => ({ ...p, M: rotM(p.rot), k: p.k ?? .06 })); }
function dist(p, x, y, z) {
  let X = x - p.p[0], Y = y - p.p[1], Z = z - p.p[2];
  if (p.t === 'c') { const ax = p.q[0] - p.p[0], ay = p.q[1] - p.p[1], az = p.q[2] - p.p[2], L = ax * ax + ay * ay + az * az, h = min(1, max(0, (X * ax + Y * ay + Z * az) / L)), r = p.r + ((p.q[3] ?? p.r) - p.r) * h; return hypot(X - ax * h, Y - ay * h, Z - az * h) - r; }
  if (p.t === 'd') { const [ax, ay, az] = p.p, bx = p.q[0] - ax, by = p.q[1] - ay, bz = p.q[2] - az, cx = p.w[0] - ax, cy = p.w[1] - ay, cz = p.w[2] - az, d00 = bx * bx + by * by + bz * bz, d01 = bx * cx + by * cy + bz * cz, d11 = cx * cx + cy * cy + cz * cz, d20 = X * bx + Y * by + Z * bz, d21 = X * cx + Y * cy + Z * cz, den = d00 * d11 - d01 * d01 || 1e-9, v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den; if (v >= 0 && w >= 0 && v + w <= 1) return hypot(X - bx * v - cx * w, Y - by * v - cy * w, Z - bz * v - cz * w) - p.r; const seg = (x, y, z, ex, ey, ez) => { const h = min(1, max(0, (x * ex + y * ey + z * ez) / (ex * ex + ey * ey + ez * ez))); return hypot(x - ex * h, y - ey * h, z - ez * h); }; return min(seg(X, Y, Z, bx, by, bz), seg(X, Y, Z, cx, cy, cz), seg(X - bx, Y - by, Z - bz, cx - bx, cy - by, cz - bz)) - p.r; }
  if (p.M) { const M = p.M, a = M[0] * X + M[1] * Y + M[2] * Z, b = M[3] * X + M[4] * Y + M[5] * Z, c = M[6] * X + M[7] * Y + M[8] * Z; X = a; Y = b; Z = c; }
  if (p.t === 'y') { const h = p.r[1], rr = p.rr ?? .05, a = hypot(X, Z) - (p.r[0] + (p.r[2] - p.r[0]) * min(1, max(0, (Y + h) / (2 * h)))) + rr, b = abs(Y) - h + rr; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - rr; }
  if (p.t === 'b') { const rr = p.rr ?? .03, a = abs(X) - p.r[0] + rr, b = abs(Y) - p.r[1] + rr, c = abs(Z) - p.r[2] + rr; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - rr; }
  const [a, b, c] = p.r, k0 = hypot(X / a, Y / b, Z / c), k1 = hypot(X / a / a, Y / b / b, Z / c / c); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1;
}
export function feld(T, x, y, z) { let d = 1e3; for (const p of T) { if (p.mal) continue; const e = dist(p, x, y, z); if (p.cut) { const h = max(p.k - abs(d + e), 0) / p.k; d = max(d, -e) + h * h * p.k * .25; } else { const h = max(p.k - abs(d - e), 0) / p.k; d = min(d, e) - h * h * p.k * .25; } } return d; }
function eigen(T, x, y, z, bi) {
  let d = 1e3, c = [1, 1, 1], sl = 0; const w = {}; let ws = 0;
  for (const p of T) {
    const e = dist(p, x, y, z);
    if (p.mal) { const s = p.s ?? .03, m = min(1, max(0, .5 - e / s)); if (m > 0) c = c.map((v, i) => v + (p.c[i] - v) * m); if (m > .5) sl = p.sl || 0; continue; }
    if (p.cut) { d = max(d, -e); if (p.c) { const m = min(1, max(0, .5 - e / .02)); c = c.map((v, i) => v + (p.c[i] - v) * m); } continue; }
    const kk = min(p.k, p.ck ?? .05), h = min(1, max(0, .5 + .5 * (d - e) / kk)); if (p.c) c = c.map((v, i) => v + (p.c[i] - v) * h); if (h > .5) sl = p.sl || 0;
    d = min(d, e);
    if (p.b) { const g = p.hart ? Math.exp(-max(e + .012, 0) * p.hart) : Math.exp(-max(e, 0) * 16 - max(0, e + .01) * 10); let gb = g, h2 = 0; if (p.b2) { const ax = p.q[0] - p.p[0], ay = p.q[1] - p.p[1], az = p.q[2] - p.p[2]; h2 = min(1, max(0, ((x - p.p[0]) * ax + (y - p.p[1]) * ay + (z - p.p[2]) * az) / (ax * ax + ay * ay + az * az))); h2 = h2 * h2 * (3 - 2 * h2); gb = g * (1 - h2); w[p.b2] = (w[p.b2] || 0) + g * h2; } w[p.b] = (w[p.b] || 0) + gb; ws += g; }
  }
  const l = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, b) => a + b[1], 0) || 1;
  return { c, sl, bi: [0, 1, 2, 3].map((i) => (l[i] ? bi[l[i][0]] : 0)), bw: [0, 1, 2, 3].map((i) => (l[i] ? l[i][1] / s : i || l.length ? 0 : 1)) };
}
// Surface Nets
export function netz(teile, step = .035, bones = { root: 0 }) {
  const T = vorb(spiegeln(teile)), rnd = .04 + step * 1.25, lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3];
  for (const p of T) { if (p.mal || p.cut) continue; const R = p.t === 'd' ? p.r : p.t === 'c' ? max(p.r, p.q[3] ?? 0) : p.t === 'b' || p.t === 'y' ? hypot(...p.r) : max(...p.r); for (const q of p.t === 'd' ? [p.p, p.q, p.w] : p.t === 'c' ? [p.p, p.q] : [p.p]) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], q[i] - R - rnd); hi[i] = max(hi[i], q[i] + R + rnd); } }
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / step) + 2), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  // Nur Teile rechnen, die in der Nähe des jeweiligen Blocks liegen
  const Q = 6, bxn = Math.ceil(nx / Q), byn = Math.ceil(ny / Q), bzn = Math.ceil(nz / Q), BL = new Array(bxn * byn * bzn), hr = Q * step * .5 * 1.7321;
  for (let c = 0; c < bzn; c++) for (let b = 0; b < byn; b++) for (let a = 0; a < bxn; a++) { const X = lo[0] + (a + .5) * Q * step, Y = lo[1] + (b + .5) * Q * step, Z = lo[2] + (c + .5) * Q * step; BL[a + bxn * (b + byn * c)] = T.filter((p) => dist(p, X, Y, Z) < hr * 1.35 + step * 2.5 + (p.mal ? p.s ?? .03 : p.k) + (p.t === 'e' ? .10 : .02)); }
  const nahe = (i, j, k) => BL[((i / Q) | 0) + bxn * (((j / Q) | 0) + byn * ((k / Q) | 0))];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, k)] = feld(nahe(i, j, k), lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const V = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], slo = [], si = [], sw = [], idx = [];
  const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const g = []; let m = 0; for (let c = 0; c < 8; c++) { const v = F[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; g.push(v); if (v < 0) m |= 1 << c; } if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, q = 0; for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
    const TN = nahe(i, j, k); let X = lo[0] + (i + x / q) * step, Y = lo[1] + (j + y / q) * step, Z = lo[2] + (k + z / q) * step; const h = step * .4; let N;
    for (let it = 0; it < 2; it++) { const f = feld(TN, X, Y, Z), a = feld(TN, X + h, Y, Z) - feld(TN, X - h, Y, Z), b = feld(TN, X, Y + h, Z) - feld(TN, X, Y - h, Z), c = feld(TN, X, Y, Z + h) - feld(TN, X, Y, Z - h), L = hypot(a, b, c) || 1; N = [a / L, b / L, c / L]; if (it < 1) { const g2 = max(L / (2 * h), .5), s = max(-step * .5, min(step * .5, f / g2)); X -= N[0] * s; Y -= N[1] * s; Z -= N[2] * s; } }
    const e = eigen(TN, X, Y, Z, bones); V[id(i, j, k)] = pos.length / 3; pos.push(X, Y, Z); nor.push(...N); col.push(...e.c); slo.push(e.sl); si.push(...e.bi); sw.push(...e.bw);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = F[id(i, j, k)] < 0;
    if (a !== F[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], a);
    if (a !== F[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], a);
    if (a !== F[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], a);
  }
  return { pos, nor, col, slo, si, sw, idx };
}
