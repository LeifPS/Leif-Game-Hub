// Rechenhilfen für Spiel und Werkzeuge
export const { sin, cos, PI, min, max, abs, floor, ceil, sqrt, hypot, atan2, exp, pow, sign, round } = Math;
export const TAU = PI * 2;
export const klemm = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const misch = (a, b, t) => a + (b - a) * t;
export const glatt = (a, b, v) => { const t = klemm((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const misch3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const nah = (a, b, l, dt) => a + (b - a) * (1 - exp(-l * dt));
export const winkelDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export function zufall(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const saat = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
export const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function rausch(x, y) { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10), p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; }
export function fbm(x, y, o = 4, g = .5) { let s = 0, a = 1, n = 0; for (let i = 0; i < o; i++) { s += rausch(x, y) * a; n += a; a *= g; const X = x * 1.6 + y * 1.2 + 17.3; y = y * 1.6 - x * 1.2 + 5.1; x = X; } return s / n; }
export function grate(x, y, o = 4) { let s = 0, a = 1, n = 0, w = 1; for (let i = 0; i < o; i++) { let r = 1 - abs(rausch(x, y) * 2 - 1); r *= r * w; w = klemm(r * 1.6); s += r * a; n += a; a *= .5; const X = x * 1.6 + y * 1.2 + 9.7; y = y * 1.6 - x * 1.2 + 3.3; x = X; } return s / n; }
// Catmull-Rom durch Stützpunkte beliebiger Länge
export function kurve(P, schritt = 2) { const o = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)], n = max(1, ceil(hypot(c[0] - b[0], c[1] - b[1]) / schritt)); for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } o.push(P[P.length - 1].slice()); return o; }
