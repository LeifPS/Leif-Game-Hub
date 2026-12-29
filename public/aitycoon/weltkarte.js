// Die Weltkarte im Fenster „Standorte“: Punkte für das Land, leuchtende Märkte, Leitungen zu den eigenen Standorten
import { KARTE, KB, KH, punkt } from './karte.js';
import { ORTE, REGIONEN, PARKS } from './daten.js';
export { punkt, KB, KH };
export const HEIMAT = [52.5, 13.4]; // hier steht die Zentrale auf der Karte
const hex = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`, kl = (x, a, b) => Math.min(b, Math.max(a, x));
const B2R = Object.fromEntries(Object.entries(REGIONEN).map(([r, q]) => [q.b, r]));
let grund = null, sig = ''; // die Punkte ändern sich selten und werden deshalb nur bei Bedarf neu gemalt
function punkte(B, H, farbe, zugang, wahl) {
  const s = [B, farbe, wahl, ...Object.keys(REGIONEN).map(r => Math.round((zugang[r] || 0) * 40))].join(); if (s === sig) return grund; sig = s; grund ??= document.createElement('canvas'); grund.width = B; grund.height = H; const c = grund.getContext('2d'), q = B / KB, r0 = q * .33;
  const stapel = {}; KARTE.forEach((z, j) => { for (let i = 0; i < z.length; i++) if (z[i] !== '.') (stapel[z[i]] ??= []).push(i, j); });
  for (const b in stapel) { const R = B2R[b], z = R ? zugang[R] || 0 : 0, an = wahl && R === wahl; c.fillStyle = '#33434b'; const l = stapel[b], p = (f, r) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < l.length; i += 2) { const x = (l[i] + .5) * q, y = (l[i + 1] + .5) * q; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); }; p(R ? an ? '#6b7f88' : '#42545d' : '#2c3a41', r0 * (an ? 1.12 : 1)); if (z > .02) p(hex(farbe, .16 + z * .78), r0 * (1 + z * .18)); }
  return grund;
}
export function weltkarteMalen(cv, k, { t, wahl, tempo }) {
  const s = k.s, c = cv.getContext('2d'), B = cv.width, H = cv.height, P = (a, b) => { const [x, y] = punkt(a, b); return [x / KB * B, y / KH * H]; }, W = ORTE.find(o => o.id === wahl); c.clearRect(0, 0, B, H); c.drawImage(punkte(B, H, s.farbe, s.regionen, W?.region), 0, 0);
  for (const m of k.mitspieler) for (const id of m.orte || []) { const O = ORTE.find(q => q.id === id); if (!O) continue; const [x, y] = P(...O.wo), w = k.mitspieler.indexOf(m) * 1.1; c.fillStyle = m.farbe; c.beginPath(); c.arc(x + Math.cos(w) * B * .012, y + Math.sin(w) * B * .012, B * .0034, 0, 7); c.fill(); }
  const [hx, hy] = P(...HEIMAT), bogen = (z, i, stark, gestrichelt) => { const [x, y] = z, mx = (hx + x) / 2, my = Math.min(hy, y) - Math.hypot(x - hx, y - hy) * .26 - 6; c.strokeStyle = hex(s.farbe, stark); c.lineWidth = B / 750; c.setLineDash(gestrichelt ? [B / 220, B / 160] : []); c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(mx, my, x, y); c.stroke(); c.setLineDash([]); if (!tempo) return; for (let n = 0; n < 2; n++) { let u = (t * .16 + i * .37 + n * .5) % 1; if (n) u = 1 - u; const v = 1 - u, X = v * v * hx + 2 * v * u * mx + u * u * x, Y = v * v * hy + 2 * v * u * my + u * u * y; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, B / 430, 0, 7); c.fill(); c.globalAlpha = 1; } };
  s.orte.forEach((o, i) => bogen(P(...ORTE.find(q => q.id === o.ort).wo), i, .75)); PARKS.forEach((p, i) => { if (s.parks?.[p.id]) bogen(P(...p.wo), i + 5, .45, 1); }); if (W && !s.orte.some(o => o.ort === W.id)) bogen(P(...W.wo), 3, .4, 1);
  const ring = (x, y, i) => { const u = (t * .5 + i * .21) % 1; c.strokeStyle = hex(s.farbe, (1 - u) * .8); c.lineWidth = B / 600; c.beginPath(); c.arc(x, y, B * (.006 + u * .016), 0, 7); c.stroke(); }; if (tempo) { ring(hx, hy, 0); s.orte.forEach((o, i) => ring(...P(...ORTE.find(q => q.id === o.ort).wo), i + 1)); }
}
