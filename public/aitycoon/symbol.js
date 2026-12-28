// Firmensymbole: Form, Muster, Zeichen und zwei Farben. Einmal als SVG für die Oberfläche, einmal als Zeichnung für Schilder und Fahnen.
const k = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
/* f: Fläche, s: Strich, h: Fläche im Hintergrundton, l: Strich im Hintergrundton, r: so oft im Kreis gedreht */
export const ZEICHEN = {
  blitz: ['Blitz', [['f', 'M57 12L27 55h19l-7 33 34-45H53z']]],
  berg: ['Berg', [['f', 'M10 78L39 30l13 20 9-13 29 41z'], ['h', 'M39 30l8 13-8 6-7-6z']]],
  welle: ['Wellen', [['s', 'M14 36c12-15 24-15 36 0s24 15 36 0', 9], ['s', 'M14 60c12-15 24-15 36 0s24 15 36 0', 9]]],
  auge: ['Auge', [['f', 'M8 50c22-34 62-34 84 0-22 34-62 34-84 0z'], ['h', k(50, 50, 17)], ['f', k(50, 50, 9)]]],
  krone: ['Krone', [['f', 'M14 30l18 18 18-30 18 30 18-18-8 46H22z'], ['l', 'M24 67h52', 4]]],
  rakete: ['Rakete', [['f', 'M50 8c15 13 20 31 17 52H33C30 39 35 21 50 8z'], ['h', k(50, 37, 7)], ['f', 'M31 46L17 69l15-3zM69 46l14 23-15-3z'], ['f', 'M42 66h16l-8 26z']]],
  blatt: ['Blatt', [['f', 'M20 80C10 38 38 12 86 14c4 48-22 76-66 66z'], ['l', 'M20 80C34 58 48 44 66 34', 5]]],
  wuerfel: ['Würfel', [['f', 'M50 10l34 18-34 18-34-18z'], ['f', 'M13 34l34 18v38L13 71z'], ['f', 'M87 34L53 52v38l34-19z']]],
  planet: ['Planet', [['f', k(50, 50, 24)], ['s', 'M20 66C2 74 6 62 26 48M74 36c20-14 24-8 6 8C62 59 38 70 20 66', 6]]],
  netz: ['Netz', [['s', 'M50 22L22 46l12 34h32l12-34zM50 22v32M22 46l28 8 28-8M34 80l16-26 16 26', 4], ['f', k(50, 20, 9) + k(21, 46, 9) + k(79, 46, 9) + k(34, 80, 9) + k(66, 80, 9) + k(50, 54, 8)]]],
  mond: ['Mond', [['f', 'M62 14a38 38 0 1 0 24 56A32 32 0 0 1 62 14z'], ['f', k(74, 36, 5)]]],
  sonne: ['Sonne', [['f', k(50, 50, 18)], ['s', 'M50 10v12', 8, 8]]],
  tropfen: ['Tropfen', [['f', 'M50 8c20 26 29 39 29 53a29 29 0 0 1-58 0C21 47 30 34 50 8z'], ['l', 'M36 62a14 14 0 0 0 13 14', 5]]],
  herz: ['Herz', [['f', 'M50 86C14 60 8 42 14 28c8-18 29-17 36 2 7-19 28-20 36-2 6 14 0 32-36 58z']]],
  kranich: ['Vogel', [['f', 'M8 34l38 14 26-36 0 32 20 8-24 6-16 28-12-28z']]],
  fisch: ['Fisch', [['f', 'M10 50c17-28 46-28 62 0-16 28-45 28-62 0z'], ['f', 'M66 50l26-21v42z'], ['h', k(28, 45, 4.5)]]],
  katze: ['Katze', [['f', 'M18 16l18 16h28l18-16v40c0 20-14 32-32 32S18 76 18 56z'], ['h', k(36, 54, 5) + k(64, 54, 5)], ['h', 'M45 65h10l-5 6z']]],
  baum: ['Tanne', [['f', 'M50 8l24 30H63l18 24H56v24H44V62H19l18-24H26z']]],
  kompass: ['Kompass', [['s', k(50, 50, 36), 7], ['f', 'M70 30L57 57 30 70l13-27z'], ['h', k(50, 50, 5)]]],
  schluessel: ['Schlüssel', [['s', k(32, 38, 17), 10], ['s', 'M45 50l37 34M66 70l9-10M76 79l8-9', 9]]],
  spirale: ['Spirale', [['s', 'M50 50c0-9 14-8 15 3 2 15-17 22-29 13C19 54 25 28 47 24c26-4 42 20 36 42-4 12-13 19-22 22', 8]]],
  fuchs: ['Fuchs', [['f', 'M12 16l24 17h28l24-17-5 40-33 32-33-32z'], ['h', 'M12 16l24 17-9 10zM88 16L64 33l9 10z'], ['h', k(38, 53, 4.5) + k(62, 53, 4.5)], ['h', 'M44 72h12l-6 8z']]],
  roboter: ['Roboter', [['s', 'M50 12v14', 6], ['f', k(50, 11, 6)], ['f', 'M28 26h44a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10H28a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10z'], ['h', k(37, 48, 7) + k(63, 48, 7)], ['l', 'M38 66h24', 5]]],
  diamant: ['Diamant', [['f', 'M28 18h44l20 24-42 46L8 42z'], ['l', 'M8 42h84M36 42l14 46 14-46-14-24z', 4]]],
  pilz: ['Pilz', [['f', 'M8 52C10 26 28 12 50 12s40 14 42 40z'], ['f', 'M38 58h24l5 30H33z'], ['h', k(34, 34, 6) + k(56, 26, 5) + k(70, 40, 6)]]],
  zahnrad: ['Zahnrad', [['s', 'M50 8v18', 15, 8], ['f', k(50, 50, 29)], ['h', k(50, 50, 12)]]],
  // nur für Computer-Firmen
  tuer: ['Tür', [['s', 'M26 86V14h48v72M14 86h72', 7], ['f', 'M30 17l30 12v64l-30-8z'], ['h', k(52, 58, 4)]], 1],
  noten: ['Noten', [['s', 'M36 74V26l40-10v48', 7], ['s', 'M36 38l40-10', 7], ['f', k(27, 75, 12) + k(67, 65, 12)]], 1],
  kirschen: ['Kirschen', [['s', 'M32 58C34 38 44 24 62 14M68 62C70 44 68 28 62 14', 5], ['f', k(30, 70, 17) + k(68, 74, 17)], ['f', 'M62 14c10-8 22-6 28 4-10 6-20 6-28-4z']], 1],
  lama: ['Lama', [['f', 'M38 90V50c-12 2-22-2-22-10 0-7 8-10 18-12l2-18 9 13h5l8-13 2 18c12 5 18 16 18 32v30z'], ['h', k(38, 34, 4)]], 1],
  windrad: ['Windrad', [['f', 'M50 50V12c20 0 32 14 28 30z', 0, 4], ['h', k(50, 50, 7)]], 1],
  helm: ['Taucherhelm', [['f', k(50, 42, 31)], ['f', 'M18 70h64l6 18H12z'], ['h', k(50, 42, 18)], ['s', 'M50 26v32M34 42h32', 5]], 1],
  koffer: ['Koffer', [['s', 'M36 38V24h28v14', 7], ['f', 'M18 36h64a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V44a8 8 0 0 1 8-8z'], ['h', 'M30 74a20 20 0 0 1 40 0z'], ['l', 'M20 58l8 5M50 44v9M80 58l-8 5', 5]], 1],
};
export const FORMEN = { kreis: ['Kreis', k(50, 50, 50)], kachel: ['Kachel', 'M22 0h56a22 22 0 0 1 22 22v56a22 22 0 0 1-22 22H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0z'], sechseck: ['Sechseck', 'M50 0l45 25v50L50 100 5 75V25z'], schild: ['Schild', 'M50 0c14 9 30 12 46 12 2 42-12 72-46 88C16 84 2 54 4 12 20 12 36 9 50 0z'], raute: ['Raute', 'M50 0l50 50-50 50L0 50z'], blume: ['Blume', k(50, 24, 24) + k(76, 50, 24) + k(50, 76, 24) + k(24, 50, 24) + 'M26 26v48h48V26z'] };
export const MUSTER = { ohne: ['Glatt', []], halb: ['Geteilt', ['M50 0h50v100H50z']], schraeg: ['Schräg', ['M0 100L100 0v100z']], streifen: ['Streifen', ['M0 0h100v14H0zM0 28h100v14H0zM0 56h100v14H0zM0 84h100v14H0z']], ring: ['Ring', ['M0 0h100v100H0zM50 10a40 40 0 1 0 .1 0z']] };
export const TINTEN = ['#ffffff', '#1e2225', '#f5c243', '#f2e3c6', '#bfe3d0', '#ffb39c'];
const hex = f => /^#[0-9a-f]{6}$/i.test(f), zahlVon = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const dunkler = (f, d) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(f.slice(i, i + 2), 16) * d))).toString(16).padStart(2, '0')).join('');
export const hell = f => (parseInt(f.slice(1, 3), 16) * .3 + parseInt(f.slice(3, 5), 16) * .59 + parseInt(f.slice(5, 7), 16) * .11) / 255;
const frei = Object.keys(ZEICHEN).filter(z => !ZEICHEN[z][2]);
export const eigeneZeichen = () => [...frei, 'buchstabe'];
/* Ein passendes Symbol ausdenken (gleicher Name, gleiches Symbol) */
export function denkAus(name, farbe = '#e2502b', z = zahlVon(name)) { const F = Object.keys(FORMEN), M = Object.keys(MUSTER); return { z: frei[z % frei.length], f: F[(z >>> 5) % F.length], m: M[(z >>> 9) % M.length], c: hell(farbe) > .62 ? TINTEN[1] : TINTEN[0] }; }
/* Was von anderen kommt, wird geprüft */
export function pruefe(s, name, farbe) { if (!s || typeof s !== 'object') return denkAus(name, farbe); const d = denkAus(name, farbe); return { z: s.z === 'buchstabe' || Object.hasOwn(ZEICHEN, s.z) ? s.z : d.z, f: Object.hasOwn(FORMEN, s.f) ? s.f : d.f, m: Object.hasOwn(MUSTER, s.m) ? s.m : 'ohne', c: hex(s.c) ? s.c : d.c }; }
const erster = n => (String(n || '?').trim().match(/[\p{L}\p{N}]/u)?.[0] || '?').toUpperCase();
export function symbol(s, farbe, name, px = 40) {
  farbe = hex(farbe) ? farbe : '#888888'; s = pruefe(s, name, farbe); const G = dunkler(farbe, .8), hg = farbe; const teil = ([a, d, w, r]) => { const e = a === 'f' ? `<path d="${d}" fill="${s.c}"/>` : a === 'h' ? `<path d="${d}" fill="${hg}"/>` : `<path d="${d}" fill="none" stroke="${a === 's' ? s.c : hg}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; return r ? [...Array(r)].map((_, i) => `<g transform="rotate(${360 / r * i} 50 50)">${e}</g>`).join('') : e; };
  const E = erster(name).replace(/[&<>"]/g, '?'); const innen = s.z === 'buchstabe' ? `<text x="50" y="76" text-anchor="middle" font-family="'Hanken Grotesk',sans-serif" font-weight="800" font-size="76" fill="${s.c}">${E}</text>` : ZEICHEN[s.z][1].map(teil).join(''); const g = s.f === 'raute' || s.f === 'blume' ? .5 : s.f === 'kachel' ? .68 : .6;
  return `<svg class="fsy" width="${px}" height="${px}" viewBox="-2 -2 104 104" aria-hidden="true"><path d="${FORMEN[s.f][1]}" fill="${farbe}"/>${MUSTER[s.m][1].length ? `<g style="clip-path:path('${FORMEN[s.f][1]}')"><path d="M0 0h100v100H0z" fill="none"/><path d="${MUSTER[s.m][1][0]}" fill="${G}" fill-rule="evenodd"/></g>` : ''}<g transform="translate(${50 - 50 * g} ${50 - 50 * g + (s.f === 'schild' ? -3 : 0)}) scale(${g})">${innen}</g></svg>`;
}
export function male(g, s, farbe, name, x, y, px) {
  farbe = hex(farbe) ? farbe : '#888888'; s = pruefe(s, name, farbe); const hg = farbe; g.save(); g.translate(x, y); g.scale(px / 100, px / 100); const form = new Path2D(FORMEN[s.f][1]); g.fillStyle = farbe; g.fill(form); if (MUSTER[s.m][1].length) { g.save(); g.clip(form); g.fillStyle = dunkler(farbe, .8); g.fill(new Path2D(MUSTER[s.m][1][0]), 'evenodd'); g.restore(); }
  const q = s.f === 'raute' || s.f === 'blume' ? .5 : s.f === 'kachel' ? .68 : .6; g.translate(50 - 50 * q, 50 - 50 * q + (s.f === 'schild' ? -3 : 0)); g.scale(q, q); if (s.z === 'buchstabe') { g.fillStyle = s.c; g.font = "800 76px 'Hanken Grotesk',sans-serif"; g.textAlign = 'center'; g.fillText(erster(name), 50, 76); } else for (const [a, d, w, r] of ZEICHEN[s.z][1]) for (let i = 0; i < (r || 1); i++) { g.save(); if (r) { g.translate(50, 50); g.rotate(Math.PI * 2 / r * i); g.translate(-50, -50); } const p = new Path2D(d); if (a === 'f' || a === 'h') { g.fillStyle = a === 'f' ? s.c : hg; g.fill(p); } else { g.strokeStyle = a === 's' ? s.c : hg; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p); } g.restore(); } g.restore();
}
