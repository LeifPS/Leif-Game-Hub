// Computer-Firmen haben echte Büros: gebaut nach denselben Regeln wie das eigene
import { Spiel, JAHR } from './kern.js';
import { RIVALEN, GEBAEUDE, FORSCHUNG, RAEUME, RACKS, GRUPPEN, ARTEN } from './daten.js';

const zufall = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const BAND = [[[0, 5], [7, 3]], [[0, 6], [8, 5]], [[0, 6], [8, 7]], [[0, 5], [7, 4], [13, 5]], [[0, 6], [8, 5], [15, 6]], [[0, 6], [8, 4], [12, 4], [18, 6]]], BREIT = [4, 4, 5, 6, 7, 8], ANZAHL = [4, 7, 10, 14, 19, 27];
const kl = (x, a, b) => Math.min(b, Math.max(a, x)), lager = new Map();
export const nachbarStufe = (k, r) => kl(Math.floor(.35 + r.bekannt * 1.3 + Math.max(0, k.weltJahre - r.ab) * .42), 0, 5);
/* Auch die Computer-Firmen bauen mit den Jahren in die Höhe */
const nachbarStock = (k, r, stufe) => kl(Math.floor((k.weltJahre - r.ab - 4) * .24 * (.45 + r.bekannt * .6)), 0, GEBAEUDE[stufe].stock || 0);
const chips = k => kl(1 + Math.floor(k.weltJahre / 2.2), 1, 10);
/* Grundriss einer Computer-Firma, einmal gebaut und gemerkt */
export function nachbarBau(k, id) {
  const r = RIVALEN.find(q => q.id === id), stufe = nachbarStufe(k, r), st = chips(k), hoch = nachbarStock(k, r, stufe), key = id + stufe + '.' + st + '.' + hoch; if (lager.has(key)) return lager.get(key); const q = zufall(id.length * 97 + id.charCodeAt(1) * 13 + stufe);
  const n = Spiel.neu({ name: r.name, farbe: r.farbe, logo: r.logo }), s = n.s; n.schlicht = 1; s.geld = 1e15; s.stufe = stufe; s.bewerber = []; s.leute = []; s.raeume = []; s.moebel = []; for (const f in FORSCHUNG) if (stufe > 1 || !/ergonomie|assistenz|tauch/.test(f)) s.fertig[f] = 1; n.eff(); n.e.rack = st; n.plan.neu();
  const baue = (typ, w) => { const P = n.plan; for (let b = w; b >= (typ === 'wc' ? 2 : 3); b--) for (const [z, d] of BAND[stufe]) for (let x = 0; x <= P.w - b; x++) { if (x <= P.eingang.x && x + b > P.eingang.x) continue; if (!P.kannRaum(typ, x, z, b, d).grund) { const a = n.baueRaum(typ, x, z, b, d); if (a.raum) { n.einrichten(a.raum.id); return true; } return false; } } return false; };
  const art = r.raeume.split(','), l = []; for (let i = 0; i < ANZAHL[stufe]; i++) l.push(art[i % art.length]); l.splice(2, 0, 'pause'); l.splice(4, 0, 'wc'); if (stufe > 2) l.splice(6, 0, 'chef'); for (const t of l) baue(t, t === 'wc' ? 2 : t === 'pause' || t === 'chef' ? 4 : BREIT[stufe] + (t === 'rechen' ? 1 : 0));
  for (let v = 0, da = 0; v < 260 && da < 4 + stufe * 5; v++) { const typ = ['pflanze2', 'sofa', 'pflanze2', 'bild', 'teppich', 'pflanze', 'kicker', 'lampe'][q() * 8 | 0], x = q() * n.plan.w | 0, z = q() * n.plan.h | 0; if (n.plan.raumBei(x, z) || n.plan.kannMoebel(typ, x, z, q() * 4 | 0).grund) continue; if (n.stelle(typ, x, z, 0).moebel) da++; }
  for (const m of s.moebel) if (n.plaetze({ id: m.raum }).includes(m) && q() < .88 && s.leute.length < 90) { const p = n.mensch(RAEUME[n.raum(m.raum).typ].koennen, 50); p.bild = [q() * 5 | 0, q() * 6 | 0, q() * 6 | 0, q() * 10 | 0]; p.platz = m.id; p.raum = m.raum; s.leute.push(p); }
  const raeume = {}; for (const a of s.raeume) raeume[a.typ] = (raeume[a.typ] || 0) + 1; const e = { etagen: hoch, g: { ...n.grundriss(), etagen: hoch, leute: s.leute.map(p => [s.moebel.findIndex(m => m.id === p.platz), ...p.bild]) }, leute: s.leute.length, racks: s.moebel.filter(m => m.typ === 'rack').length, raeume, stufe, chip: st }; e.pf = e.racks * RACKS[st].pf; lager.set(key, e); return e;
}
/* Alles, was man über eine Firma weiß. Computer-Firmen und Spieler sehen gleich aus. */
export function firmenKarte(k, id, grundriss) {
  const m = k.mitspieler.find(q => q.id === id); if (m) return { ...m, sp: 1, arten: m.arten || (m.best ? { chat: [m.modell, m.best] } : {}), reihen: Object.fromEntries(Object.keys(ARTEN).map(a => [a, k.spielerReihen(m, a)])), raeume: grundriss ? zaehle(grundriss) : null, racks: grundriss ? grundriss.moebel.filter(q => q[0] === 'rack').length : null };
  const r = RIVALEN.find(q => q.id === id), v = k.s.rivalen[id]; if (!r || !v?.p) return null; const b = nachbarBau(k, id); let kunden = 0, umsatz = 0; const J = k.weltJahre, reich = kl(.1 + r.bekannt * .32 + (J - r.ab) * .012, .05, .75), gr = []; for (const g in GRUPPEN) { if (J < GRUPPEN[g].ab) continue; const a = k.weltAnteil(g).find(q => q.id === id)?.a || 0, n = k.gruppeGroesse(g, J) * reich * a * .8; kunden += n; umsatz += n * GRUPPEN[g].preis * r.preis * .8; gr.push([g, a]); }
  const arten = {}, reihen = {}; for (const a in ARTEN) { const l = k.rivalReihen(r, a, v.p, J); if (l.length) { reihen[a] = l; arten[a] = l[0]; } }
  return { id, name: r.name, farbe: r.farbe, logo: r.logo, best: v.p, modell: v.name, zeile: r.zeile, arten, reihen, kunden: Math.round(kunden), umsatz: Math.round(umsatz), leute: b.leute, pf: Math.round(b.pf), racks: b.racks, raeume: b.raeume, stufe: b.stufe, etagen: b.etagen, gruppen: gr.sort((a, c) => c[1] - a[1]).slice(0, 3).map(q => q[0]), preis: Math.max(1, Math.round(9 * r.preis)), chip: b.chip };
}
export function zaehle(g) { const z = {}; for (const r of g.raeume) if (RAEUME[r[0]]) z[r[0]] = (z[r[0]] || 0) + 1; return z; }
export const alleFirmen = k => [...k.mitspieler.map(m => m.id), ...RIVALEN.filter(r => k.rivalPunkte(r.id)).map(r => r.id)];
