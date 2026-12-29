// Der „Modellkern“: ein Netz, das mit dem Training wächst und leuchtet. Links kommen Daten herein, rechts sitzen die drei Disziplinen.
import { ARTEN, FELDER } from './daten.js';
const kl = (x, a, b) => Math.min(b, Math.max(a, x)), zuf = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
const cache = new Map();
/* Aufbau des Netzes: größere Modelle haben mehr Schichten und mehr Punkte */
function netz(p) {
  const key = p.id + ':' + p.groesse; if (cache.has(key)) return cache.get(key); const S = kl(4 + Math.round(Math.log2(1 + p.groesse) * .55), 4, 10), schichten = [], kanten = [];
  for (let i = 0; i < S; i++) { const n = kl(4 + Math.round(Math.log2(1 + p.groesse) * .5 + 2 * Math.sin((i + .5) / S * Math.PI) + zuf(p.id + i) * 2), 4, 12); schichten.push([...Array(n)].map((_, k) => ({ x: .08 + .7 * i / (S - 1), y: .5 + (k - (n - 1) / 2) * Math.min(.13, .86 / n) + (zuf(p.id * 3 + i * 17 + k) - .5) * .03, w: zuf(p.id + i * 31 + k * 7) }))); }
  for (let i = 0; i < S - 1; i++) schichten[i].forEach((a, k) => { const B = schichten[i + 1]; for (let j = 0; j < 3; j++) { const z = kl(Math.round(k / schichten[i].length * B.length + (zuf(p.id + i * 91 + k * 13 + j * 5) - .5) * 5), 0, B.length - 1); kanten.push({ a, b: B[z], w: zuf(p.id * 7 + i * 53 + k * 11 + j * 3), i }); } });
  const aus = ARTEN[p.art].felder.map((f, i) => ({ f, x: .9, y: .2 + i * .3 })); for (const [k, a] of schichten[S - 1].entries()) for (const [j, z] of aus.entries()) if ((k + j) % 2 === 0 || schichten[S - 1].length < 6) kanten.push({ a, b: z, w: zuf(k * 19 + j * 7 + p.id), i: S - 1, ziel: z.f });
  const N = { S, schichten, kanten, aus }; if (cache.size > 12) cache.clear(); cache.set(key, N); return N;
}
/* wert(f): 0..1, wie stark die Disziplin ist. an: Rechnet gerade etwas? */
export function kernMalen(cv, p, { farbe, reife, an, werte, ziel, t }) {
  const c = cv.getContext('2d'), B = cv.width, H = cv.height, N = netz(p), X = x => x * B, Y = y => y * H; c.clearRect(0, 0, B, H); c.lineCap = 'round';
  const wach = kl(reife, 0, 1), gr = [[], [], []]; for (const k of N.kanten) { if (k.w > wach * 1.02 + .06) gr[0].push(k); else gr[k.w < wach * .45 ? 2 : 1].push(k); }
  const linie = (l, f, w) => { if (!l.length) return; c.strokeStyle = f; c.lineWidth = w; c.beginPath(); for (const k of l) { c.moveTo(X(k.a.x), Y(k.a.y)); const m = (k.a.x + k.b.x) / 2; c.bezierCurveTo(X(m), Y(k.a.y), X(m), Y(k.b.y), X(k.b.x), Y(k.b.y)); } c.stroke(); };
  linie(gr[0], 'rgba(255,255,255,.055)', 1.2); linie(gr[1], hex(farbe, .32), 1.5); linie(gr[2], hex(farbe, .62), 2.1);
  if (an) { // Lichtpunkte wandern durch die wachen Verbindungen
    c.fillStyle = '#fff'; for (const k of N.kanten) { if (k.w > wach + .12 || (ziel && k.ziel && k.ziel !== ziel)) continue; const q = (t * (.35 + k.w * .3) - k.i * .16 + k.w * 9) % 2.4; if (q < 0 || q > 1) continue; const u = 1 - q, m = (k.a.x + k.b.x) / 2, x = u * u * u * k.a.x + 3 * u * u * q * m + 3 * u * q * q * m + q * q * q * k.b.x, y = u * u * u * k.a.y + 3 * u * u * q * k.a.y + 3 * u * q * q * k.b.y + q * q * q * k.b.y; c.globalAlpha = Math.sin(q * Math.PI) * .9; c.beginPath(); c.arc(X(x), Y(y), B / 300, 0, 7); c.fill(); } c.globalAlpha = 1; }
  for (const S of N.schichten) for (const n of S) { const h = n.w < wach + .08, puls = an && h ? .5 + .5 * Math.sin(t * 2.2 + n.w * 40) : .4; c.beginPath(); c.arc(X(n.x), Y(n.y), B / 150 * (h ? 1.05 + puls * .25 : .8), 0, 7); c.fillStyle = h ? farbe : '#394045'; c.fill(); if (h) { c.globalAlpha = .25 + puls * .45; c.fillStyle = '#fff'; c.beginPath(); c.arc(X(n.x), Y(n.y), B / 420, 0, 7); c.fill(); c.globalAlpha = 1; } }
  const R = H * .072; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const z of N.aus) { const w = kl(werte[z.f] ?? 0, 0, 1), an2 = ziel === z.f; c.lineWidth = H * .017; c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(X(z.x), Y(z.y), R, 0, 7); c.stroke(); c.strokeStyle = an2 ? '#fff' : farbe; c.beginPath(); c.arc(X(z.x), Y(z.y), R, -Math.PI / 2, -Math.PI / 2 + w * Math.PI * 2); c.stroke(); c.fillStyle = hex(farbe, .22 + (an2 ? .3 * (1 + Math.sin(t * 4)) / 2 : 0)); c.beginPath(); c.arc(X(z.x), Y(z.y), R * .76, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.88)'; c.font = `600 ${Math.round(H * .047)}px "Hanken Grotesk", system-ui, sans-serif`; c.fillText(FELDER[z.f], kl(X(z.x), c.measureText(FELDER[z.f]).width / 2 + 4, B - c.measureText(FELDER[z.f]).width / 2 - 8), Y(z.y) + R * 1.75); }
}
