// Modellnamen: findet die Versionsnummer, egal wo sie steht („GPT-1 Astra“, „Opus 5.1“, „Astra II“), und zählt sie weiter.
import { ARTEN } from './daten.js';

const ENDUNG = /^(.+?)(\s+(?:Pro|Mini|Max|Ultra|Turbo|Plus|Nano|Lite|Light|Flash|Blitz|Micro|Mega|Klein|Groß|XL))$/i;
const ROEMISCH = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'], ZUSATZ = Object.values(ARTEN).map(a => a.zusatz).filter(Boolean);
export const sauber = (n, max = 28) => String(n ?? '').replace(/\s+/g, ' ').trim().slice(0, max).trim();

/* Alle Nummern im Namen. „3D“, „4K“ und „70B“ sind keine Versionen. */
function nummern(n) {
  const l = []; for (const m of n.matchAll(/\d+(?:[.,]\d+)*/g)) if (!/^[dDKB](?!\p{L})/u.test(n.slice(m.index + m[0].length))) l.push({ i: m.index, t: m[0] });
  if (!l.length) for (const m of n.matchAll(/([\s-])(XVI|XIV|XIII|XII|XV|XI|VIII|VII|VI|IV|IX|III|II)(?=$|[\s-])/g)) l.push({ i: m.index + 1, t: m[2], r: 1 });
  return l;
}
/* Die Versionsnummer: die letzte, wenn der Name damit endet, sonst die erste */
export function version(n) { const l = nummern(n), z = l.at(-1); return !z ? null : z.i + z.t.length === n.length ? z : l[0]; }
const zahlVon = v => v.r ? ROEMISCH.indexOf(v.t) : parseFloat(v.t.replace(',', '.'));
/* Nummer in den Namen setzen. Wird er zu lang, wird das Wort davor gekürzt, nie die Nummer. */
export function setze(name, t) {
  const v = version(name), e = !v && ENDUNG.exec(name); let a = v ? name.slice(0, v.i) : (e ? e[1] : name) + ' ', b = v ? name.slice(v.i + v.t.length) : e ? e[2] : '';
  const zuviel = a.length + String(t).length + b.length - 28; if (zuviel > 0) { const w = /[\s-]$/.exec(a)?.[0] || ''; a = a.slice(0, Math.max(1, a.length - w.length - zuviel)).trimEnd() + w; } return sauber(a + t + b);
}
/* Modellreihe: der Name ohne Nummern. „Opus 5“ und „Opus 5.1“ sind eine Reihe, „Sonnet 5“ ist eine andere. */
export function linie(name) { const n = sauber(name, 60); let t = '', p = 0; for (const v of nummern(n)) { t += n.slice(p, v.i) + ' '; p = v.i + v.t.length; } return (t + n.slice(p)).toLowerCase().replace(/[\s\-_.]+/g, ' ').trim() || '#'; }
/* „Funke Bild 2“ ohne „Bild“, und umgekehrt */
export function ohneZusatz(name) { for (const z of ZUSATZ) { const r = name.replace(new RegExp(`(\\s)${z}(?=\\s|$)`), ''); if (r !== name && r.trim()) return r.trim(); } return name; }
export function mitZusatz(name, z) { if (!z) return name; const v = version(name); return v && v.i + v.t.length === name.length && name[v.i - 1] === ' ' ? `${name.slice(0, v.i)}${z} ${v.t}` : `${name} ${z}`; }
/* Der Standardname zu einem Modellnamen: „Funke Bild 2“ gibt „Funke“, „GPT-1 Astra“ bleibt */
export function grundname(name) { const n = ohneZusatz(sauber(name)), v = version(n); return sauber(v && v.i && v.i + v.t.length === n.length && n[v.i - 1] === ' ' ? n.slice(0, v.i) : n, 16); }

/* Der Nachfolger: „Opus 5“ wird „Opus 6“, „GPT-1 Astra“ wird „GPT-2 Astra“, „Astra“ wird „Astra 2“. Vergebene Namen werden übersprungen. */
export function nachfolger(name, namen = []) {
  const da = new Set(namen.map(n => n.toLowerCase())), l = linie(name), alte = namen.filter(n => linie(n) === l).map(version).filter(Boolean).map(zahlVon); let n = sauber(name);
  for (let i = 0; i < 200; i++) { const v = version(n); if (!v) n = setze(n, 2); else { const x = zahlVon(v), vor = Math.max(0, ...alte.filter(q => q < x)); n = setze(n, v.r ? ROEMISCH[x + 1] || x + 1 : naechste(v.t, x, vor)); } if (!da.has(n.toLowerCase())) return n; }
  return n;
}
function naechste(t, x, vor) {
  const k = t.includes(',') ? ',' : '.', w = t.split(k); if (w.length > 2) { w[w.length - 1]++; return w.join(k); }
  if (w.length === 1) return vor && x - vor === .5 ? x + k + 5 : x + 1; // 2.5, 3 geht weiter mit 3.5
  if (w[1] === '0' && vor && Number.isInteger(vor)) return `${+w[0] + 1}${k}0`; if (w[1] === '5' && vor === +w[0] || w[1] === '9') return `${+w[0] + 1}`; // 4, 4.5 geht weiter mit 5
  return `${w[0]}${k}${+w[1] + 1}`;
}
/* Ein Update: „Opus 5“ wird „Opus 5.1“, „Astra“ wird „Astra 1.1“ */
export function kleinerSchritt(name, namen = []) {
  const da = new Set(namen.map(n => n.toLowerCase())); let n = sauber(name); const v = version(n); n = !v ? setze(n, '1.1') : v.r ? `${n}.1` : setze(n, /[.,]/.test(v.t) ? naechsteStelle(v.t) : v.t + '.1');
  for (let i = 0; i < 99 && da.has(n.toLowerCase()); i++) { const w = version(n); n = setze(n, naechsteStelle(w.t)); } return n;
}
const naechsteStelle = t => { const w = t.split(/[.,]/); w[w.length - 1]++; return w.join(t.includes(',') ? ',' : '.'); };

/* Der erste Name einer Reihe, aus dem Standardnamen */
export function erster(grund, zusatz, namen = [], nr = 1) { const b = mitZusatz(sauber(grund), zusatz), n = version(b) ? b : setze(b, nr); return namen.some(q => q.toLowerCase() === n.toLowerCase()) ? nachfolger(n, namen) : n; }

/* Früher hing die Nummer immer hinten dran: Aus „GPT-1 Astra 2“ wird „GPT-2 Astra“ */
export function bessereNamen(s) {
  let g = sauber(s.modell), n = 0; const l = [...s.modelle, ...s.projekte].sort((a, b) => a.id - b.id); if (/\D-$/.test(g)) { g += '1'; for (const m of l) if (/-\s\d/.test(m.name)) { m.name = m.name.replace(/-\s(\d)/, '-$1'); n++; } s.modell = g; return n; }
  const v = version(g); if (!v || v.r || v.t.length > 4) return 0; const start = zahlVon(v);
  for (const m of l) for (const z of ['', ...ZUSATZ]) { const vorn = z ? `${g} ${z} ` : g + ' '; if (!m.name.startsWith(vorn) || !/^\d{1,3}$/.test(m.name.slice(vorn.length))) continue; const neu = setze(mitZusatz(g, z), start + +m.name.slice(vorn.length) - 1); if (!l.some(q => q !== m && q.name.toLowerCase() === neu.toLowerCase())) { m.name = neu; n++; } break; }
  return n;
}
/* Vorschläge für eine ganz neue Reihe */
export const REIHENNAMEN = ['Astra', 'Nova', 'Komet', 'Zenit', 'Prisma', 'Orion', 'Saga', 'Echo', 'Titan', 'Vega', 'Kolibri', 'Atlas', 'Fjord', 'Lotse', 'Quarz', 'Polaris'];
