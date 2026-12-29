// Das Datenblatt eines Modells mit Größen, wie man sie von echten Modellen kennt. Alles folgt aus dem, was man im Spiel gebaut hat.
import { RACKS } from './daten.js';

const de = (n, s = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: s, maximumFractionDigits: s });
export const zehner = n => { if (!(n > 0)) return '0'; const e = Math.floor(Math.log10(n)), m = n / 10 ** e; return `${de(m, 1)} × 10<sup>${e}</sup>`; };
export const tokenZahl = n => n >= 1e12 ? `${de(n / 1e12, n < 1e13 ? 1 : 0)} Billionen` : n >= 1e9 ? `${de(n / 1e9)} Milliarden` : n >= 1e6 ? `${de(n / 1e6, n % 1e6 ? 1 : 0)} ${n >= 2e6 ? 'Millionen' : 'Million'}` : de(n);
const hat = (m, ...t) => t.some(q => m.technik.includes(q));

/* So viele Tokens hat es im großen Training gesehen. L ist die Länge des Trainings */
export const tokens = (groesse, L) => 30 * Math.pow(groesse, .78) * 1e10 * L;
/* Woraus es gelernt hat: Bilder, Stunden Ton oder Film, sonst Text in Tokens */
export const gelernt = (art, groesse, L) => { const t = tokens(groesse, L); return art === 'bild' ? [t / 1000, 'Bilder'] : art === 'ton' ? [t / 1.8e5, 'Stunden Ton'] : art === 'video' ? [t / 3.6e6, 'Stunden Film'] : [t, 'Tokens']; };
export const rund = n => { const q = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.round(n / q) * q; };
/* Rechenschritte im Training: Faustregel 6 × Parameter × Tokens. Bei einer Expertenmischung rechnet immer nur ein Teil des Netzes mit */
export const rechenschritte = (m, L) => 6 * m.groesse * 1e9 * tokens(m.groesse, L) * (hat(m, 'experten') ? .35 : 1);
/* Der Verlust: wie oft es beim nächsten Wort danebenliegt. Je kleiner, desto besser */
export const verlust = punkte => .85 + 2.35 * Math.exp(-Math.max(0, punkte - 880) / 900);

export function datenblatt(m, L, last) {
  const z = [], A = m.art, g = m.groesse; z.push(['Parameter', `${de(g)} Milliarden${hat(m, 'experten') ? `, davon rechnen ${de(Math.max(1, Math.round(g * .12)))} gleichzeitig` : ''}`]);
  if (['chat', 'code', 'agent'].includes(A)) { z.push(['Kontextfenster', tokenZahl(hat(m, 'gedaechtnis', 'schwarm', 'neugier') ? (g >= 2000 ? 2e6 : 1e6) : hat(m, 'kontext') ? (g >= 120 ? 200000 : 128000) : g >= 40 ? 32000 : g >= 14 ? 16000 : g >= 5 ? 8000 : 4000) + ' Tokens']); z.push(['Tempo', `etwa ${de(Math.round(Math.max(9, 330 / Math.max(.4, last)) / 5) * 5)} Tokens pro Sekunde`]); }
  if (A === 'bild') z.push(['Auflösung', g >= 500 ? 'bis 4.096 × 4.096' : hat(m, 'diffusion') ? (g >= 40 ? 'bis 2.048 × 2.048' : 'bis 1.024 × 1.024') : 'bis 512 × 512']);
  if (A === 'ton') z.push(['Längste Aufnahme', g >= 500 ? '10 Minuten' : g >= 40 ? '4 Minuten' : hat(m, 'gehoer') ? '90 Sekunden' : '20 Sekunden']);
  if (A === 'video') z.push(['Längster Clip', hat(m, 'drehbuch') ? (g >= 2000 ? '3 Minuten' : '60 Sekunden') : g >= 120 ? '20 Sekunden' : '8 Sekunden'], ['Bildgröße', g >= 500 ? '4K' : g >= 40 ? '1080p' : '720p']);
  const [q, was] = gelernt(A, g, L); z.push(['Gelernt aus', `${tokenZahl(rund(q))} ${was}`], ['Rechenaufwand', `${zehner(rechenschritte(m, L))} FLOP`]); return z;
}
/* Wie viele Chips gerade an etwas rechnen */
export const chips = (pf, st) => Math.max(1, Math.round(pf / RACKS[st].pf * RACKS[st].chips));
