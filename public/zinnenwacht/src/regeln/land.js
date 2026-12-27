// Die wachsende Karte: Landstücke aus 5 x 5 Feldern, Wege, freie Enden im Nebel
import { LAENDER } from './daten.js';
export const S = 5, FELD = 2; // Felder je Landstück, Größe eines Felds
export class Wuerfel { constructor(s) { this.s = s >>> 0 || 1; } r() { let t = this.s = (this.s + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } i(n) { return Math.floor(this.r() * n); } aus(a) { return a[this.i(a.length)]; } misch(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = this.i(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; } }
// Wege innerhalb eines Stücks. Eingang immer Mitte unten (Richtung Burg), Schreibweise "xz". aus: N, W, O
const P = (s) => s.split(' ').map((q) => [+q[0], +q[1]]);
const FORMEN = [
  { n: 'Gerade', l: 5, w: [P('20 21 22 23 24')], aus: ['N'] }, { n: 'Bogen', l: 9, w: [P('20 21 11 01 02 03 13 23 24')], aus: ['N'] }, { n: 'Schlange', l: 13, w: [P('20 30 40 41 42 32 22 12 02 03 04 14 24')], aus: ['N'] },
  { n: 'Kurve', l: 5, w: [P('20 21 22 32 42')], aus: ['O'] }, { n: 'Weite Kurve', l: 11, w: [P('20 21 11 01 02 03 13 23 33 43 42')], aus: ['O'] }, { n: 'Schleife', l: 13, w: [P('20 10 00 01 02 03 04 14 24 23 22 32 42')], aus: ['O'] },
  { n: 'Gabelung', l: 5, gabel: 1, w: [P('20 21 22 23 24'), P('22 32 42')], aus: ['N', 'O'] }, { n: 'Kreuzweg', l: 5, gabel: 1, w: [P('20 21 22 12 02'), P('22 32 42')], aus: ['W', 'O'] },
  { n: 'Treppe', l: 9, w: [P('20 10 11 12 22 32 33 34 24')], aus: ['N'] }, { n: 'Haken', l: 7, w: [P('20 21 22 23 33 43 42')], aus: ['O'] }, { n: 'Randweg', l: 9, w: [P('20 30 40 41 42 43 44 34 24')], aus: ['N'] },
];
const DR = { N: 0, O: 1, S: 2, W: 3 }, DV = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // Norden = +z
const drehe = ([x, z], d) => { for (let i = 0; i < d; i++) [x, z] = [z, S - 1 - x]; return [x, z]; }; // Uhrzeigersinn: N -> O
const BONUS = { gold: 'Vergrabenes Gold: sofort {n} Gold', ader: 'Goldader für Steinbrüche', quelle: 'Magische Quelle: Türme daneben machen 30 % mehr Schaden', ruine: 'Alte Ruine mit einem Fund', wald: 'Dichter Wald', huegel: 'Hügelland: Türme oben sehen 20 % weiter', see: 'Stiller See: Höfe am Ufer bringen mehr', truhe: 'Vergrabene Truhe: Sie kommt nach der Runde zu deinen Truhen' };
export class Land {
  constructor(id, w, daten) { this.id = id; this.L = LAENDER[id]; this.w = w; this.f = new Map(); this.stuecke = new Map(); this.enden = []; this.ver = 0; if (daten) this.lade(daten); else this.anfang(); }
  k(x, z) { return x + ',' + z; }
  feld(x, z) { return this.f.get(x + ',' + z); }
  anfang() { // Burg in der Mitte des ersten Stücks
    const F = this.neuesStueck(0, 0); for (const c of F) { if (c.x >= 1 && c.x <= 3 && c.z >= 1 && c.z <= 3) { c.t = 'burg'; c.h = 0; } } const m = this.feld(2, 4); m.weg = 1; m.t = 'weg'; m.h = 0; m.nach = null; for (const c of F) if (c.t === 'fels' || c.t === 'wasser') c.t = 'wiese'; this.enden = [{ cx: 0, cz: 1, d: 0, von: [2, 4], l: 1 }];
  }
  neuesStueck(cx, cz, o = {}) {
    const w = this.w, L = this.L, F = []; for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) { const c = { x: cx * S + x, z: cz * S + z, t: 'wiese', h: 0 }; F.push(c); this.f.set(this.k(c.x, c.z), c); }
    const klumpen = (t, n, gr) => { for (let i = 0; i < n; i++) { let c = w.aus(F); for (let k = 0; k < gr; k++) { if (c.t === 'wiese') c.t = t; const nb = F.filter((q) => Math.abs(q.x - c.x) + Math.abs(q.z - c.z) === 1); c = w.aus(nb); } } }, viel = (p) => Math.floor(p * 9 + w.r());
    klumpen('wald', viel(L.wald) + (o.bonus === 'wald' ? 3 : 0), 3); klumpen('fels', viel(L.fels) + (o.bonus === 'ader' ? 1 : 0), 2); if (w.r() < L.wasser * 6 || o.bonus === 'see') klumpen('wasser', 1, o.bonus === 'see' ? 7 : 4); const hn = viel(L.huegel) * (o.bonus === 'huegel' ? 2 : 1) + (o.bonus === 'huegel' ? 2 : 0); for (let i = 0; i < hn; i++) { let c = w.aus(F); for (let k = 0; k < 4; k++) { c.h = 1; c = w.aus(F.filter((q) => Math.abs(q.x - c.x) + Math.abs(q.z - c.z) === 1)); } }
    for (const c of F) if (c.t === 'wasser') c.h = 0; this.stuecke.set(this.k(cx, cz), { cx, cz, bonus: o.bonus || null }); this.ver++; return F;
  }
  formVon(i) { return FORMEN[i]; }
  // Drei Vorschläge für das nächste Stück
  vorschlaege(welle, n = 3) {
    const w = this.w, O = [], E = this.enden.filter((e) => !e.zu); if (!E.length) return O; const formen = w.misch(FORMEN.filter((f) => !f.gabel || (welle >= 3 && E.length < 3)).flatMap((f) => (f.gabel ? [f] : [f, f]))), boni = w.misch(['gold', 'gold', 'ader', 'quelle', 'ruine', 'wald', 'huegel', 'see', ...(!this.truheDa && welle >= 2 && w.r() < .35 ? ['truhe'] : [])]);
    for (const f of formen) { if (O.length >= n) break; if (O.some((o) => o.form === FORMEN.indexOf(f))) continue; const e = E.slice().sort((a, b) => a.l - b.l)[O.length === 2 && E.length > 1 ? 1 : 0], sp = w.r() < .5 ? 1 : 0; for (const s of [sp, 1 - sp]) { if (!this.passt(e, f, s)) continue; const b = boni.pop(), g = b === 'gold' ? 40 + welle * 5 : 0; O.push({ form: FORMEN.indexOf(f), n: f.n, l: f.l, gabel: f.gabel || 0, sp: s, ende: this.enden.indexOf(e), cx: e.cx, cz: e.cz, d: e.d, bonus: b, gold: g + (f.gabel ? 100 : 0), btxt: BONUS[b].replace('{n}', g), saat: w.i(1e9) }); break; } }
    return O;
  }
  lage(e, f, sp) { const m = ([x, z]) => drehe(sp ? [S - 1 - x, z] : [x, z], e.d), ad = f.aus.map((a) => { let d = DR[a]; if (sp && d % 2) d = 4 - d; return (d + e.d) % 4; }); return { w: f.w.map((p) => p.map(m)), ad }; }
  passt(e, f, sp) { if (this.stuecke.has(this.k(e.cx, e.cz))) return false; const { ad } = this.lage(e, f, sp), nein = new Set([this.k(e.cx, e.cz)]); for (const d of ad) { const x = e.cx + DV[d][0], z = e.cz + DV[d][1], q = this.k(x, z); if (this.stuecke.has(q) || nein.has(q) || this.enden.some((o) => o !== e && o.cx === x && o.cz === z)) return false; let frei = 0; for (const v of DV) { const r = this.k(x + v[0], z + v[1]); if (!this.stuecke.has(r) && r !== this.k(e.cx, e.cz) && !this.enden.some((o) => o !== e && this.k(o.cx, o.cz) === r)) frei++; } if (frei < 2) return false; nein.add(q); } return true; }
  lege(o) { // Stück anlegen; liefert neue Felder
    if (o.bonus === 'truhe') this.truheDa = 1;
    const alt = this.w; this.w = new Wuerfel(o.saat); const e = this.enden[o.ende], f = FORMEN[o.form], F = this.neuesStueck(o.cx, o.cz, o), { w, ad } = this.lage(e, f, o.sp), B = [o.cx * S, o.cz * S], neu = []; let vor = e.von, letzt = null;
    w.forEach((p, i) => { if (i) vor = null; for (const [x, z] of p) { const X = B[0] + x, Z = B[1] + z, c = this.feld(X, Z); if (i && !vor) { vor = [X, Z]; continue; } if (!c.weg) { c.weg = 1; c.t = 'weg'; c.h = 0; c.nach = vor; } vor = [X, Z]; } letzt = vor; const d = ad[i]; neu.push({ cx: o.cx + DV[d][0], cz: o.cz + DV[d][1], d, von: letzt, l: e.l + p.length }); });
    for (const c of F) if (c.weg) for (const v of DV) { const n = this.feld(c.x + v[0], c.z + v[1]); if (n && !n.weg && n.h && this.w.r() < .35) n.h = 0; }
    this.enden.splice(o.ende, 1, ...neu); const frei = this.w.misch(F.filter((c) => c.t === 'wiese' || c.t === 'wald')), amWeg = (c) => DV.some((v) => this.feld(c.x + v[0], c.z + v[1])?.weg); if (o.bonus === 'ader') { const c = this.w.misch(F.filter((q) => !q.weg)).sort((a, b) => (b.t === 'fels') - (a.t === 'fels'))[0]; if (c) { c.t = 'ader'; } } if (o.bonus === 'quelle' || o.bonus === 'ruine') { const c = frei.find((q) => o.bonus === 'ruine' || (!amWeg(q) && q.x % S && q.z % S)) || frei[0]; if (c) { c.t = o.bonus; c.h = 0; } }
    this.w = alt; this.ver++; return F;
  }
  // Wegstrecken: für jedes freie Ende eine glatte Linie vom Nebel bis zur Burg
  strecken() {
    return this.enden.map((e) => { const C = []; let c = this.feld(...e.von); const v = DV[e.d]; C.push([(c.x + v[0] * 1.4) * FELD, (c.z + v[1] * 1.4) * FELD]); while (c) { C.push([c.x * FELD, c.z * FELD]); c = c.nach ? this.feld(...c.nach) : null; } const b = C[C.length - 1]; C.push([b[0], b[1] - FELD * .72]); const O = []; for (let i = 0; i < C.length; i++) { const a = C[i], p = C[i - 1], n = C[i + 1]; if (!p || !n) { O.push(a); continue; } const r = .42, A = [a[0] + (p[0] - a[0]) * r, a[1] + (p[1] - a[1]) * r], B = [a[0] + (n[0] - a[0]) * r, a[1] + (n[1] - a[1]) * r]; for (let k = 0; k <= 4; k++) { const t = k / 4; O.push([A[0] * (1 - t) ** 2 + 2 * a[0] * t * (1 - t) + B[0] * t * t, A[1] * (1 - t) ** 2 + 2 * a[1] * t * (1 - t) + B[1] * t * t]); } }
      const L = [0]; for (let i = 1; i < O.length; i++) L.push(L[i - 1] + Math.hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1])); return { P: O, L, l: L[L.length - 1] }; });
  }
  wegRichtung(c) { const n = c.nach && this.feld(...c.nach), v = DV.map((d) => this.feld(c.x + d[0], c.z + d[1])).filter((q) => q?.weg && q.nach && q.nach[0] === c.x && q.nach[1] === c.z); if (!n && !(c.x === 2 && c.z === 4)) return null; const a = n ? [c.x - n.x, c.z - n.z] : [0, 1]; if (v.length > 1) return null; if (v[0] && (v[0].x - c.x !== a[0] || v[0].z - c.z !== a[1])) return null; return a; }
  nachbarn(c, r = 1) { const o = []; for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) if (x || z) { const q = this.feld(c.x + x, c.z + z); if (q) o.push(q); } return o; }
  sichere() { return { tr: this.truheDa || 0, f: [...this.f.values()].map((c) => [c.x, c.z, c.t, c.h, c.weg ? 1 : 0, c.nach || 0]), s: [...this.stuecke.values()], e: this.enden }; }
  lade(d) { this.truheDa = d.tr || 0; for (const [x, z, t, h, weg, nach] of d.f) this.f.set(this.k(x, z), { x, z, t, h, ...(weg ? { weg: 1, nach: nach || null } : {}) }); for (const s of d.s) this.stuecke.set(this.k(s.cx, s.cz), s); this.enden = d.e; }
}
export function ort(st, s, aus = {}) { const { P, L } = st; if (s <= 0) s = 0; if (s >= st.l) s = st.l - 1e-3; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } const t = (s - L[a]) / Math.max(1e-6, L[b] - L[a]), p = P[a], q = P[b]; aus.x = p[0] + (q[0] - p[0]) * t; aus.z = p[1] + (q[1] - p[1]) * t; const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; aus.dx = (q[0] - p[0]) / d; aus.dz = (q[1] - p[1]) / d; return aus; }
