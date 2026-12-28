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
const stern = (n, a, b) => [...Array(n * 2)].map((_, i) => { const r = i % 2 ? b : a, w = Math.PI * i / n - Math.PI / 2; return `${i ? 'L' : 'M'}${+(50 + Math.cos(w) * r).toFixed(2)} ${+(50 + Math.sin(w) * r).toFixed(2)}`; }).join('') + 'z';
export const FORMEN = { kreis: ['Kreis', k(50, 50, 50)], kachel: ['Kachel', 'M22 0h56a22 22 0 0 1 22 22v56a22 22 0 0 1-22 22H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0z'], sechseck: ['Sechseck', 'M50 0l45 25v50L50 100 5 75V25z'], schild: ['Schild', 'M50 0c14 9 30 12 46 12 2 42-12 72-46 88C16 84 2 54 4 12 20 12 36 9 50 0z'], raute: ['Raute', 'M50 0l50 50-50 50L0 50z'], blume: ['Blume', k(50, 24, 24) + k(76, 50, 24) + k(50, 76, 24) + k(24, 50, 24) + 'M26 26v48h48V26z'], quadrat: ['Quadrat', 'M0 0h100v100H0z'], achteck: ['Achteck', 'M29 0h42l29 29v42l-29 29H29L0 71V29z'], blatt: ['Blatt', 'M0 0h58a42 42 0 0 1 42 42v58H42A42 42 0 0 1 0 58z'], siegel: ['Siegel', stern(16, 50, 44)] };
export const MUSTER = { ohne: ['Glatt', []], halb: ['Geteilt', ['M50 0h50v100H50z']], schraeg: ['Schräg', ['M0 100L100 0v100z']], streifen: ['Streifen', ['M0 0h100v14H0zM0 28h100v14H0zM0 56h100v14H0zM0 84h100v14H0z']], ring: ['Ring', ['M0 0h100v100H0zM50 10a40 40 0 1 0 .1 0z']], verlauf: ['Verlauf', ['V']], quer: ['Boden', ['M0 62h100v38H0z']], strahlen: ['Strahlen', [[...Array(8)].map((_, i) => { const a = i * Math.PI / 4, q = w => `${+(50 + Math.cos(w) * 90).toFixed(1)} ${+(50 + Math.sin(w) * 90).toFixed(1)}`; return `M50 50L${q(a)}L${q(a + Math.PI / 8)}z`; }).join('')]], punkte: ['Punkte', [[...Array(25)].map((_, i) => k(10 + i % 5 * 20, 10 + (i / 5 | 0) * 20, 5)).join('')]], karo: ['Karo', [[...Array(16)].map((_, i) => (i + (i >> 2)) % 2 ? '' : `M${i % 4 * 25} ${(i >> 2) * 25}h25v25h-25z`).join('')]] };
export const TINTEN = ['#ffffff', '#1e2225', '#f5c243', '#f2e3c6', '#bfe3d0', '#ffb39c'];
/* Bausteine für selbst gebaute Logos, zusätzlich zu den Zeichen oben */
export const TEILE = {
  t_kreis: ['Kreis', k(50, 50, 50)], t_ring: ['Ring', k(50, 50, 50) + 'M50 16a34 34 0 1 0 .1 0z'], t_quadrat: ['Viereck', 'M0 0h100v100H0z'], t_rund: ['Rundes Viereck', FORMEN.kachel[1]], t_dreieck: ['Dreieck', 'M50 4l50 88H0z'], t_halb: ['Halbkreis', 'M0 25h100a50 50 0 0 1-100 0z'],
  t_schale: ['Schale', 'M2 26Q50 74 98 26Q50 118 2 26z'], t_bogen: ['Bogen', 'M0 72a50 50 0 0 1 100 0H82a32 32 0 0 0-64 0z'], t_gipfel: ['Gipfel', 'M41 6h18l35 88H75L50 30 25 94H6z'], t_strahl: ['Strahl', 'M0 50L100 40v20z'], t_balken: ['Balken', 'M0 40h100v20H0z'], t_kapsel: ['Kapsel', 'M15 35h70a15 15 0 0 1 0 30H15a15 15 0 0 1 0-30z'],
  t_stern: ['Stern', stern(5, 50, 21)], t_funkel: ['Funkeln', 'M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0z'], t_zacken: ['Zacken', stern(10, 50, 34)], t_plus: ['Plus', 'M36 0h28v36h36v28H64v36H36V64H0V36h36z'], t_pfeil: ['Pfeil', 'M50 0l44 46H67v54H33V46H6z'], t_haken: ['Haken', 'M8 52l16-16 18 18 34-38 16 15-50 54z'],
  t_woge: ['Woge', 'M0 56Q25 26 50 50T100 44V68Q75 96 50 74T0 80z'], t_fluegel: ['Flügel', 'M2 20Q40 24 98 14Q86 34 66 38Q80 40 86 38Q74 56 54 56Q64 60 70 58Q56 76 34 72Q10 60 2 20z'], t_flamme: ['Flamme', 'M52 0Q58 24 76 42Q94 62 82 82Q72 100 50 100Q26 100 17 80Q10 58 28 38Q30 52 40 54Q34 26 52 0z'], t_wolke: ['Wolke', 'M22 80a21 21 0 0 1-2-42a28 28 0 0 1 53-8a25 25 0 0 1 5 50z'], t_sprech: ['Sprechblase', 'M18 8h64a18 18 0 0 1 18 18v32a18 18 0 0 1-18 18H46L24 96V76h-6A18 18 0 0 1 0 58V26A18 18 0 0 1 18 8z'], t_code: ['Klammern', 'M30 16l12 11-23 23 23 23-12 11L-4 50zM70 16L58 27l23 23-23 23 12 11 34-34z'],
};
export const SCHRIFTEN = { kraeftig: ['Kräftig', '', 800, "'Hanken Grotesk',sans-serif", 0], fein: ['Fein', '', 450, "'Hanken Grotesk',sans-serif", 0], weit: ['Weit', '', 700, "'Hanken Grotesk',sans-serif", .16], kursiv: ['Kursiv', 'italic', 800, "'Hanken Grotesk',sans-serif", -.01], serif: ['Edel', '', 700, "Georgia,'Times New Roman',serif", 0], technik: ['Technik', '', 700, "'Courier New',ui-monospace,monospace", -.03] };
export const FLAECHEN = { dunkel: 'Dunkel', firma: 'Firmenfarbe', hell: 'Hell' };
const hex = f => /^#[0-9a-f]{6}$/i.test(f), zahlVon = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const dunkler = (f, d) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(f.slice(i, i + 2), 16) * d))).toString(16).padStart(2, '0')).join('');
export const hell = f => (parseInt(f.slice(1, 3), 16) * .3 + parseInt(f.slice(3, 5), 16) * .59 + parseInt(f.slice(5, 7), 16) * .11) / 255;
export const lesbar = f => hell(f) > .62 ? '#1e2225' : '#ffffff';
const frei = Object.keys(ZEICHEN).filter(z => !ZEICHEN[z][2]);
export const eigeneZeichen = () => [...frei, 'buchstabe'];
/* Ein passendes Symbol ausdenken (gleicher Name, gleiches Symbol) */
export function denkAus(name, farbe = '#e2502b', z = zahlVon(name)) { const F = Object.keys(FORMEN), M = Object.keys(MUSTER); return { z: frei[z % frei.length], f: F[(z >>> 5) % F.length], m: M[(z >>> 9) % M.length], c: hell(farbe) > .62 ? TINTEN[1] : TINTEN[0] }; }

/* ---------- selbst gebaute Logos ----------
   s.t ist eine Liste als Text: [Art, x, y, Breite, Höhe, Drehung, Farbe, Zusatz, Gruppe]. Art: ein Baustein, "~Text" (Zusatz: Schrift), "/Punkte" (gezeichnet, Zusatz: Strichdicke, 0 = Fläche) oder "#Umrisse" (aus einem Bild nachgezeichnet). */
export const MAX_TEXT = 7400, MAX_TEILE = 24;
export const kodiere = l => l.map(([x, y]) => [x, y].map(v => Math.max(0, Math.min(1295, Math.round(v * 10) + 100)).toString(36).padStart(2, '0')).join('')).join('');
const dekodiere = t => { const l = []; for (let i = 0; i + 4 <= t.length; i += 4) l.push([(parseInt(t.slice(i, i + 2), 36) - 100) / 10, (parseInt(t.slice(i + 2, i + 4), 36) - 100) / 10]); return l; };
const zw = (v, a, b, s) => { v = Number(v); return Number.isFinite(v) ? Math.round(Math.min(b, Math.max(a, v)) * 10) / 10 : s; };
const gelesen = new Map();
export function liesTeile(t) {
  if (typeof t !== 'string' || !t || t.length > MAX_TEXT) return null; if (gelesen.has(t)) return gelesen.get(t); let l = null;
  try { const q = JSON.parse(t); if (Array.isArray(q)) { l = q.slice(0, MAX_TEILE).filter(e => Array.isArray(e) && typeof e[0] === 'string' && (Object.hasOwn(TEILE, e[0]) || Object.hasOwn(ZEICHEN, e[0]) || /^~[\p{L}\p{N} .&!?+'’-]{1,12}$/u.test(e[0]) || /^\/([0-9a-z]{4}){1,400}$/.test(e[0]) || /^#[0-9a-z.]{12,7000}$/.test(e[0]))).map(e => [e[0], zw(e[1], -60, 160, 50), zw(e[2], -60, 160, 50), zw(e[3], -400, 400, 50), zw(e[4], -400, 400, 50), zw(e[5], -360, 360, 0), hex(e[6]) ? e[6] : '#ffffff', e[0][0] === '~' ? Object.hasOwn(SCHRIFTEN, e[7]) ? e[7] : 'kraeftig' : zw(e[7], 0, 40, 0), zw(e[8], 0, 999, 0)]); if (!l.length) l = null; } } catch { l = null; }
  if (gelesen.size > 300) gelesen.clear(); gelesen.set(t, l); return l;
}
/* Was von anderen kommt, wird geprüft */
export function pruefe(s, name, farbe) {
  if (!s || typeof s !== 'object') return denkAus(name, farbe); const d = denkAus(name, farbe), t = s.z === 'eigen' ? liesTeile(s.t) : null;
  return { z: t ? 'eigen' : s.z === 'buchstabe' || Object.hasOwn(ZEICHEN, s.z) ? s.z : d.z, f: Object.hasOwn(FORMEN, s.f) ? s.f : d.f, m: Object.hasOwn(MUSTER, s.m) ? s.m : 'ohne', c: hex(s.c) ? s.c : d.c, ...(t ? { t: s.t } : {}), ...(hex(s.p) ? { p: s.p } : {}), ...(s.s !== 'dunkel' && Object.hasOwn(FLAECHEN, s.s) ? { s: s.s } : {}), ...(s.w !== 'kraeftig' && Object.hasOwn(SCHRIFTEN, s.w) ? { w: s.w } : {}) };
}
const erster = n => (String(n || '?').trim().match(/[\p{L}\p{N}]/u)?.[0] || '?').toUpperCase();
/* Zeichnung als einfache Liste: Matrix, Pfad oder Text, Farbe, Strichdicke. Daraus entstehen SVG und Leinwand gleich. */
const mal = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const lage = (x, y, w, sx, sy) => { const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180); return mal([c * sx, s * sx, -s * sy, c * sy, x, y], [1, 0, 0, 1, -50, -50]); };
const zeichenOps = (M, z, c, hg) => ZEICHEN[z][1].flatMap(([a, d, w, r]) => [...Array(r || 1)].map((_, i) => { const m = r ? mal(M, lage(50, 50, 360 / r * i, 1, 1)) : M, f = a === 'f' || a === 's' ? c : hg; return a === 'f' || a === 'h' ? { m, d, f } : { m, d, s: f, w }; }));
const zug = (l, zu) => { if (l.length < 3) return 'M' + l.map(p => p.map(v => +v.toFixed(2)).join(' ')).join('L') + (l.length < 2 ? 'h.01' : ''); const mi = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = v => +v.toFixed(2); if (zu) { const s = mi(l.at(-1), l[0]); return `M${r(s[0])} ${r(s[1])}` + l.map((p, i) => { const q = mi(p, l[(i + 1) % l.length]); return `Q${r(p[0])} ${r(p[1])} ${r(q[0])} ${r(q[1])}`; }).join('') + 'z'; } let d = `M${r(l[0][0])} ${r(l[0][1])}`; for (let i = 1; i < l.length - 1; i++) { const q = i === l.length - 2 ? l[i + 1] : mi(l[i], l[i + 1]); d += `Q${r(l[i][0])} ${r(l[i][1])} ${r(q[0])} ${r(q[1])}`; } return d; };
/* Umriss: sanfte Knicke werden rund, echte Ecken bleiben */
const umriss = l => { const n = l.length, r = v => +v.toFixed(2); let d = ''; for (let i = 0; i < n; i++) { const a = l[(i + n - 1) % n], p = l[i], b = l[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], A = Math.hypot(...u) || 1e-6, B = Math.hypot(...v) || 1e-6, knick = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / A / B))); if (knick > .75 || knick < .02) { d += `${d ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`; continue; } const s = Math.min(A / 2, 7) / A, t = Math.min(B / 2, 7) / B; d += `${d ? 'L' : 'M'}${r(p[0] - u[0] * s)} ${r(p[1] - u[1] * s)}Q${r(p[0])} ${r(p[1])} ${r(p[0] + v[0] * t)} ${r(p[1] + v[1] * t)}`; } return d + 'z'; };
const bahnen = new Map();
export function teilOps(e, hg) {
  const [a, x, y, b, h, w, c, z] = e; if (a[0] === '~') return [{ m: mal(lage(x, y, w, b / 100, h / 100), [1, 0, 0, 1, 50, 86]), t: a.slice(1), f: c, stil: z }];
  if (a[0] === '/') { const l = dekodiere(a.slice(1)).map(([p, q]) => [(p - 50) * b / 100 + 50, (q - 50) * h / 100 + 50]), m = lage(x, y, w, 1, 1), d = zug(l, !z); return [z ? { m, d, s: c, w: z } : { m, d, f: c }]; }
  if (a[0] === '#') { let d = bahnen.get(a); if (!d) { d = a.slice(1).split('.').filter(q => q.length >= 12).map(q => umriss(dekodiere(q))).join(''); if (bahnen.size > 200) bahnen.clear(); bahnen.set(a, d); } return [{ m: lage(x, y, w, b / 100, h / 100), d, f: c, eo: 1 }]; }
  const m = lage(x, y, w, b / 100, h / 100); return TEILE[a] ? [{ m, d: TEILE[a][1], f: c, eo: 1 }] : zeichenOps(m, a, c, hg);
}
const inhalt = (s, farbe, name) => { if (s.z === 'eigen') return liesTeile(s.t).flatMap(e => teilOps(e, farbe)); const g = ['raute', 'blume'].includes(s.f) ? .5 : s.f === 'kachel' || s.f === 'quadrat' ? .68 : .6, m = [g, 0, 0, g, 50 - 50 * g, 50 - 50 * g + (s.f === 'schild' ? -3 : 0)]; return s.z === 'buchstabe' ? [{ m: mal(m, [.76, 0, 0, .76, 50, 76]), t: erster(name), f: s.c, stil: s.w || 'kraeftig' }] : zeichenOps(m, s.z, s.c, farbe); };
const esc = t => t.replace(/[&<>"]/g, q => `&#${q.charCodeAt(0)};`), rund = m => m.map(v => +v.toFixed(3)).join(' ');
export const svgOps = l => l.map(o => { const T = `transform="matrix(${rund(o.m)})"`; if (o.t !== undefined) { const S = SCHRIFTEN[o.stil] || SCHRIFTEN.kraeftig; return `<text ${T} text-anchor="middle" font-family="${S[3]}" font-weight="${S[2]}"${S[1] ? ` font-style="${S[1]}"` : ''}${S[4] ? ` letter-spacing="${S[4] * 100}"` : ''} font-size="100" fill="${o.f}">${esc(o.t)}</text>`; } return o.s ? `<path ${T} d="${o.d}" fill="none" stroke="${o.s}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path ${T} d="${o.d}" fill="${o.f}"${o.eo ? ' fill-rule="evenodd"' : ''}/>`; }).join('');
/* Masken und Verläufe liegen einmal gemeinsam in der Seite, damit jedes Symbol dieselben benutzt */
const defs = new Set(); let dort = null; const def = (id, t) => { if (defs.has(id) || typeof document === 'undefined') return id; if (!dort) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'; document.body.append(s); dort = s; } defs.add(id); dort.insertAdjacentHTML('beforeend', t); return id; };
export const maske = f => `url(#${def('lgf-' + f, `<clipPath id="lgf-${f}"><path d="${FORMEN[f][1]}"/></clipPath>`)})`;
export function symbolInnen(s, farbe, name, ohneInhalt) {
  farbe = hex(farbe) ? farbe : '#888888'; s = pruefe(s, name, farbe); const G = s.p || dunkler(farbe, s.m === 'verlauf' ? .55 : .8), M = MUSTER[s.m][1], F = FORMEN[s.f][1], id = `v${farbe.slice(1)}${G.slice(1)}`, auf = s.m === 'verlauf', I = ohneInhalt ? '' : svgOps(inhalt(s, farbe, name));
  if (auf) def(id, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${farbe}"/><stop offset="1" stop-color="${G}"/></linearGradient>`);
  return `<path d="${F}" fill="${auf ? `url(#${id})` : farbe}"/>${M.length && !auf || s.z === 'eigen' ? `<g clip-path="${maske(s.f)}">${M.length && !auf ? `<path d="${M[0]}" fill="${G}" fill-rule="evenodd"/>` : ''}${s.z === 'eigen' ? I : ''}</g>` : ''}${s.z === 'eigen' ? '' : I}`;
}
export function symbol(s, farbe, name, px = 40) { return `<svg class="fsy" width="${px}" height="${px}" viewBox="-2 -2 104 104" aria-hidden="true">${symbolInnen(s, farbe, name)}</svg>`; }
export function male(g, s, farbe, name, x, y, px) {
  farbe = hex(farbe) ? farbe : '#888888'; s = pruefe(s, name, farbe); const G = s.p || dunkler(farbe, s.m === 'verlauf' ? .55 : .8), M = MUSTER[s.m][1]; g.save(); g.translate(x, y); g.scale(px / 100, px / 100); const form = new Path2D(FORMEN[s.f][1]); g.fillStyle = farbe;
  if (s.m === 'verlauf') { const v = g.createLinearGradient(0, 0, 0, 100); v.addColorStop(0, farbe); v.addColorStop(1, G); g.fillStyle = v; } g.fill(form); if (M.length && s.m !== 'verlauf') { g.save(); g.clip(form); g.fillStyle = G; g.fill(new Path2D(M[0]), 'evenodd'); g.restore(); } if (s.z === 'eigen') g.clip(form);
  for (const o of inhalt(s, farbe, name)) { g.save(); g.transform(...o.m); if (o.t !== undefined) { g.fillStyle = o.f; schrift(g, o.stil, 100); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(o.t, 0, 0); } else if (o.s) { g.strokeStyle = o.s; g.lineWidth = o.w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(o.d)); } else { g.fillStyle = o.f; g.fill(new Path2D(o.d), o.eo ? 'evenodd' : 'nonzero'); } g.restore(); } g.restore();
}
/* Firmenname im gewählten Stil */
export function schrift(g, stil, px) { const S = SCHRIFTEN[stil] || SCHRIFTEN.kraeftig; g.font = `${S[1]} ${S[2]} ${px}px ${S[3]}`.trim(); if ('letterSpacing' in g) g.letterSpacing = S[4] * px + 'px'; }
export const wort = (name, stil) => stil === 'weit' ? String(name).toUpperCase() : String(name);
export const schriftCss = stil => { const S = SCHRIFTEN[stil] || SCHRIFTEN.kraeftig; return `font-family:${S[3].replace(/"/g, "'")};font-weight:${S[2]};font-style:${S[1] || 'normal'};letter-spacing:${S[4]}em`; };
export const flaeche = (stil, farbe) => stil === 'firma' ? [farbe, lesbar(farbe)] : stil === 'hell' ? ['#f7f6f3', '#1e2225'] : ['#26292c', '#ffffff'];
/* Firmenschild: Symbol und Name nebeneinander */
export function maleSchild(g, W, H, name, farbe, logo) { const [hg, vg] = flaeche(logo?.s, farbe), gross = logo?.s === 'firma'; g.fillStyle = hg; g.fillRect(0, 0, W, H); const q = H * (gross ? .9 : .74); male(g, logo, farbe, name, H * .13, (H - q) / 2, q); g.fillStyle = vg; schrift(g, logo?.w, H * .56); g.textAlign = 'left'; g.textBaseline = 'middle'; const x = H * .13 + q + H * .2; g.fillText(wort(name, logo?.w), x, H * .54, W - x - H * .15); }
