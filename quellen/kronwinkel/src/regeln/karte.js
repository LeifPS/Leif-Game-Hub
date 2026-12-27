// Die Landkarte von Kronwinkel: Höhen, Gebiete, Wege, Wasser, Bäume, Felsen. Eigener Entwurf, wird beim Start gerechnet.
import { zufall, klemm, glatt, fbm, rausch, hypot, misch, sin, cos, abs, min, max, PI, floor } from '../mathe.js'; import { GEBIET, PLATZ, MAUER, BAU } from './daten.js';
export const N = 256, HALB = 128; // Feld: 1 m, Welt von -128 bis 128
export const GID = Object.keys(GEBIET), GNR = Object.fromEntries(GID.map((k, i) => [k, i]));
// Gebiet an einem Punkt: nächster Mittelpunkt, mit weichem Rand. Der Kern ist größer.
const GEW = { kern: 19, zackenberg: 4 };
export function gebietAn(x, z) { const w = (fbm(x * .06 + 7, z * .06, 2) - .5) * 9, v = (fbm(x * .06 - 40, z * .06 + 9, 2) - .5) * 9; let b = 0, d = 1e9; for (let i = 0; i < GID.length; i++) { const g = GEBIET[GID[i]], q = hypot(x + w - g.x, z + v - g.z) - (GEW[GID[i]] || 0); if (q < d) { d = q; b = i; } } return b; }
// Wege als Linienzüge: [Gebiet, Punkte]
export const WEGE = [['kern', [[0, 27], [0, 12], [0, 3], [0, -3]]], ['kern', [[-32, 0], [-14, .6], [0, 3]]], ['kern', [[32, 0], [14, .8], [0, 3]]], ['kern', [[0, -27], [2.5, -19], [6, -13], [6.5, -4], [2.5, 2]]], ['kern', [[-8, 1], [-12, 6], [-16, 7]]], ['kern', [[-1, 12], [-12, 11.5], [-19, 9]]], ['kern', [[1, 11], [9, 9.5], [16, 10]]], ['kern', [[-14, 0], [-19, -8], [-17, -13]]], ['kern', [[15, 0], [19, -8], [16, -13]]],
  ['eichenhain', [[-32, 0], [-42, 3], [-52, 4]]], ['suedfeld', [[0, 27], [1, 38], [4, 53]]], ['flussaue', [[32, 0], [42, 4], [52, 6], [60, 6], [72, 7]]], ['eisenschlucht', [[0, -27], [-1, -38], [2, -52]]], ['grausteig', [[32, 0], [38, -14], [47, -31]]], ['kloster', [[-32, 0], [-38, -18], [-44, -34]]], ['nebelmoor', [[-32, 0], [-37, 20], [-44, 40]]], ['falkenfels', [[42, 4], [42, 22], [45, 40]]], ['hafen', [[72, 7], [82, 9], [92, 8]]], ['weidental', [[4, 53], [2, 72], [2, 90]]], ['burgruine', [[47, -31], [46, -54], [40, -76]]], ['drachenhoehle', [[-44, -34], [-50, -56], [-52, -78]]], ['zackenberg', [[-52, 4], [-72, 1], [-90, 2]]]];
const dPunkt = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = klemm(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz)); return hypot(px - a[0] - dx * t, pz - a[1] - dz * t); };
const glattZug = (P) => { const o = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6, f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o; };
const ZUG = WEGE.map(([g, P]) => [g, glattZug(P)]);
export const wegAbstand = (x, z) => { let d = 99; for (const [, P] of ZUG) for (let i = 0; i + 1 < P.length; i++) { const q = dPunkt(x, z, P[i], P[i + 1]); if (q < d) d = q; } return d; };
export const FLUSS = (z) => 65 + sin(z * .045) * 5 + sin(z * .11 + 1) * 1.6; const TEICH = [[27, 76, 9], [-20, 74, 6.5], [-72, -50, 8], [20, -90, 5.5], [-52, 50, 6.5], [-37, 34, 4], [-58, 38, 4.5], [-46, 58, 4]];
export const WASSER = -.62;
// Lager der Orks: ein flacher Platz am Ende jedes Weges
export function bauKarte() {
  const H = new Float32Array((N + 1) * (N + 1)), G = new Uint8Array((N + 1) * (N + 1)), W = new Float32Array((N + 1) * (N + 1)), id = (i, j) => i + j * (N + 1), r = zufall(4711);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = i - HALB, z = j - HALB; G[id(i, j)] = gebietAn(x, z); W[id(i, j)] = wegAbstand(x, z); }
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = i - HALB, z = j - HALB, k = id(i, j), R = hypot(x, z * 1.04); let h = (fbm(x * .035, z * .035, 4) - .5) * 5.2 + (fbm(x * .012 + 9, z * .012, 2) - .5) * 5; h *= glatt(27, 58, hypot(x, z * 1.15)); // Dorf ist flach
    h *= .35 + .65 * glatt(1.5, 9, W[k]); // Wege sind flach
    for (const g of GID) { if (g === 'kern') continue; const q = GEBIET[g], d = hypot(x - q.x, z - q.z); h = misch(h * .35 + .15, h, glatt(9, 19, d)); }
    h = max(h, -.32 + h * .08); for (const p of PLATZ) { if (p.geb === 'kern') continue; const d = hypot(x - p.x, z - p.z); if (d < 9) h = misch(.12, h, glatt(4, 9, d)); }
    // Rand: Berge, nur im Osten Meer
    const rand = glatt(99, 122, R + (fbm(x * .05, z * .05, 3) - .5) * 14), ost = glatt(.25, .8, x / max(R, 1)) * glatt(74, 44, abs(z - 6)); h += rand * (1 - ost) * (9 + 9 * fbm(x * .06, z * .06, 3)); if (ost > 0) h = misch(h, -2.6, ost * glatt(95, 107, x + (fbm(z * .07, 3, 2) - .5) * 7));
    // Schluchten und Felsen im Norden
    const nf = glatt(34, 52, -z) * glatt(44, 26, abs(x - 2)) * glatt(7, 13, abs(x - 2 + sin(z * .1) * 2)) * glatt(90, 78, -z); h += nf * (3.6 + 3 * fbm(x * .11, z * .11, 3));
    const zb = hypot(x + 94, z - 2); h += glatt(24, 15, zb) * 1.6 * glatt(4, 11, W[k]);
    // Fluss
    if (G[k] === GNR.nebelmoor) h = max(h, -1.3) * .55 + .05;
    const f = abs(x - FLUSS(z)); if (x < 86) h = misch(-1.75, h, glatt(2.6, 7.2, f)); for (const [tx, tz, tr] of TEICH) { const d = hypot(x - tx, z - tz) + (rausch(x * .4, z * .4) - .5) * 1.8; h = misch(-1.2, h, glatt(tr * .55, tr * 1.15, d)); }
    H[k] = h;
  }
  const an = (A, x, z) => { const i = klemm(x + HALB, 0, N - .001), j = klemm(z + HALB, 0, N - .001), a = floor(i), b = floor(j), u = i - a, v = j - b, k = id(a, b); return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + N + 1] * (1 - u) + A[k + N + 2] * u) * v; };
  const K = { H, G, W, hoch: (x, z) => an(H, x, z), weg: (x, z) => an(W, x, z), geb: (x, z) => G[id(klemm(Math.round(x + HALB), 0, N), klemm(Math.round(z + HALB), 0, N))] };
  // Begehbarkeit: 1 = gesperrt (Wasser, Steilhang)
  const B = K.B = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i - HALB + .5, z = j - HALB + .5, a = K.hoch(x, z), s = max(abs(K.hoch(x + 1, z) - K.hoch(x - 1, z)), abs(K.hoch(x, z + 1) - K.hoch(x, z - 1))); if (a < WASSER + .12 || s > 2.5 || hypot(x, z) > 121) B[i + j * N] = 1; const br = abs(x - FLUSS(6.2)) < 7.5 && abs(z - 6.2) < 1.35; if (br) B[i + j * N] = 0; }
  K.bruecke = { x: FLUSS(6.2), z: 6.2 }; K.hoehe = (x, z) => { const h = K.hoch(x, z), q = abs(x - K.bruecke.x); if (abs(z - 6.2) < 1.7 && q < 8) return max(h, .12 + Math.cos(min(1, q / 7.6) * 1.5) * .72); return h; };
  // Dinge verteilen
  const frei = (x, z, q) => { for (const p of PLATZ) if (hypot(x - p.x, z - p.z) < (BAU[p.typ].r || 1.5) + q + (p.typ === 'acker' ? 1.2 : 0)) return false; if (p2(x, z) < q) return false; for (const g of GID) { if (g === 'kern') continue; const c = GEBIET[g]; if (hypot(x - c.x, z - c.z) < 8 + q) return false; } return true; }, p2 = (x, z) => abs(hypot(x / MAUER.rx, z / MAUER.rz) - 1) * 26 - 1.0;
  const D = K.dinge = { baum: [], fels: [], erz: [], klein: [], busch: [] }, nahe = (L, x, z, q) => L.some((b) => hypot(b.x - x, b.z - z) < q);
  const DICHTE = { kern: .30, eichenhain: 1.35, grausteig: .35, suedfeld: .22, flussaue: .5, kloster: .85, eisenschlucht: .30, nebelmoor: .75, falkenfels: .8, hafen: .30, weidental: .28, burgruine: .6, drachenhoehle: .35, zackenberg: .20 };
  const ART = { kern: ['laub', 'laub', 'apfel'], eichenhain: ['eiche', 'eiche', 'laub'], grausteig: ['tanne', 'laub'], suedfeld: ['laub', 'apfel'], flussaue: ['birke', 'laub'], kloster: ['tanne', 'eiche', 'birke'], eisenschlucht: ['tanne'], nebelmoor: ['weide', 'weide', 'tot'], falkenfels: ['ahorn', 'ahorn', 'birke'], hafen: ['birke', 'laub'], weidental: ['apfel', 'laub', 'birke'], burgruine: ['tanne', 'tot'], drachenhoehle: ['tot', 'tanne'], zackenberg: ['tot'] };
  for (let v = 0; v < 9000; v++) { const x = (r() - .5) * 246, z = (r() - .5) * 246, R = hypot(x, z); if (R > 122) continue; const g = GID[K.geb(x, z)], h = K.hoch(x, z); if (h < WASSER + .35) continue; const we = K.weg(x, z), im = hypot(x / MAUER.rx, z / MAUER.rz) < 1; const torn = min(hypot(x, z - 32), hypot(x + 35, z - 2), hypot(x - 35, z - 4), hypot(x, z + 31)); if (we < (torn < 10 ? 5.2 : torn < 15 ? 3.6 : 2.1) || !frei(x, z, .9)) continue; const cl = fbm(x * .07 + 3, z * .07 + 8, 2), d = DICHTE[g] * (R > 104 ? 1.9 : 1) * (im ? .22 : 1) * (.35 + 1.5 * glatt(.42, .62, cl)); if (r() > d * .62) continue; if (nahe(D.baum, x, z, R > 104 ? 2.1 : im ? 4.2 : 2.6)) continue; const A = ART[g]; D.baum.push({ x, z, y: h - .05, art: A[floor(r() * A.length)], g: (.85 + r() * .4) * (R > 104 ? 1.25 : 1), ry: r() * 6.28, geb: K.geb(x, z), r: R }); if (D.baum.length > 760) break; }
  // Garantierte Bäume und Steine nahe am Start
  for (const [x, z] of [[-6.5, 5.4], [-9.8, 6.4], [-11.6, 2.6], [5.6, 9.2], [-3.2, -1.6 + 13.8], [12.6, 1.6], [-20, 6.8], [-21.5, 2]]) if (!nahe(D.baum, x, z, 1.6) && K.weg(x, z) > 1.2) D.baum.push({ x, z, y: K.hoch(x, z) - .05, art: 'laub', g: .92 + r() * .2, ry: r() * 6, geb: 0, r: 9 });
  const FD = { kern: 16, grausteig: 46, eisenschlucht: 34, falkenfels: 18, kloster: 14, burgruine: 24, drachenhoehle: 26, zackenberg: 34, eichenhain: 9, flussaue: 9, hafen: 14, suedfeld: 5, weidental: 6, nebelmoor: 9 }; for (const g in FD) { let n = 0, v = 0; const c = GEBIET[g]; while (n < FD[g] && v++ < 500) { const a = r() * 6.28, q = (g === 'kern' ? 13 + r() * 24 : 5 + r() * 21), x = c.x + cos(a) * q, z = c.z + sin(a) * q; if (GID[K.geb(x, z)] !== g || K.hoch(x, z) < WASSER + .3 || K.weg(x, z) < 2.1 || !frei(x, z, .8) || nahe(D.fels, x, z, 2.6) || nahe(D.baum, x, z, 1.7)) continue; const erz = (g === 'eisenschlucht' && n % 2) || (g === 'burgruine' && n % 3 === 0) || (g === 'zackenberg' && n % 3 === 0); D.fels.push({ x, z, y: K.hoch(x, z) - .06, art: erz ? 'erz' + (n % 2) : 'stein' + (n % 3), g: .75 + r() * .5, ry: r() * 6.28, geb: K.geb(x, z), erz }); n++; } }
  for (let v = 0; v < 2600; v++) { const x = (r() - .5) * 236, z = (r() - .5) * 236, h = K.hoch(x, z); if (hypot(x, z) > 114) continue; const g = GID[K.geb(x, z)]; if (h < WASSER - .2 || K.weg(x, z) < 1.7 || !frei(x, z, .2)) continue; const nass = h < WASSER + .45; if (nass) { if (r() < .75) D.klein.push({ x, z, y: max(h, WASSER - .1), art: 'schilf', g: .8 + r() * .5, ry: r() * 6 }); continue; } const wald = g === 'eichenhain' || g === 'nebelmoor' || g === 'kloster', a = wald && r() < .28 ? 'pilz' : 'blume'; if (g === 'drachenhoehle' || g === 'zackenberg') continue; const n = a === 'blume' ? 2 + floor(r() * 4) : 1; for (let q = 0; q < n; q++) { const X = x + (r() - .5) * 1.8, Z = z + (r() - .5) * 1.8; D.klein.push({ x: X, z: Z, y: K.hoch(X, Z), art: a, g: .75 + r() * .5, ry: r() * 6, f: floor(rausch(x * .05, z * .05) * 5) }); } if (D.klein.length > 2300) break; }
  return K;
}
void PI;
