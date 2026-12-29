// Der Planer richtet ein ganzes Gebäude ein: Er füllt auf, was fehlt, oder ordnet alles neu.
// Er rechnet auf einer Kopie des Spielstands. So sieht man den Grundriss und den Preis, bevor etwas gebaut wird.
import { MOEBEL, RAEUME, RACKS, RACKPREIS, GEBAEUDE, KOENNEN } from './daten.js';
import { DX, DZ } from './plan.js';

/* Wofür das Gebäude gut sein soll: Anteil der Fläche je Raumart */
export const ZWECKE = {
  gemischt: { name: 'Von allem etwas', kurz: 'Gemischt', anteil: { entwicklung: 17, forschung: 18, rechen: 18, daten: 8, test: 7, marketing: 7, support: 9, pause: 6, wc: 3.5, schulung: 4, chef: 2.5 } },
  forschung: { name: 'Schneller forschen', kurz: 'Forschung', anteil: { entwicklung: 20, forschung: 34, rechen: 12, daten: 9, test: 7, marketing: 2, support: 4, pause: 6, wc: 3.5, schulung: 3, chef: 2 } },
  rechnen: { name: 'Mehr Rechenleistung', kurz: 'Rechenleistung', anteil: { entwicklung: 11, forschung: 9, rechen: 55, daten: 5, test: 4, marketing: 3, support: 5, pause: 4, wc: 3, schulung: 0, chef: 0 } },
  kunden: { name: 'Mehr Kunden', kurz: 'Kunden', anteil: { entwicklung: 12, forschung: 11, rechen: 14, daten: 6, test: 7, marketing: 18, support: 20, pause: 6, wc: 3.5, schulung: 2.5, chef: 2 } },
};
const RANG = ['entwicklung', 'forschung', 'rechen', 'wc', 'pause', 'daten', 'support', 'test', 'marketing', 'schulung', 'chef'];
const kl = (x, a, b) => Math.min(b, Math.max(a, x)), preis = (l, k) => l.reduce((a, r) => a + k.raumPreis(r.typ, r.w, r.h), 0);
const breiteMin = (t, h) => { const [a, b] = RAEUME[t].min; return Math.max(a, h >= b ? 0 : b); }, breiteMax = t => ({ wc: 4, chef: 5, pause: 9, schulung: 7 }[t] ?? 12);

/* Der Grundriss: ein breiter Gang vom Eingang nach hinten, dazu Quergänge, an denen links und rechts die Räume liegen */
export function streifen(w, h) {
  const n = Math.max(2, Math.round((h - 1) / 5.4)), nach = Array.from({ length: n - 1 }, (_, i) => i % 2 === 0 || i === n - 2), frei = h - nach.filter(Boolean).length, b = Math.floor(frei / n), plus = frei - b * n, ex = Math.floor(w / 2), l = []; let z = 0;
  for (let i = 0; i < n; i++) { const hoch = b + (i >= n - plus ? 1 : 0); l.push({ x: 0, w: ex - 1, z, h: hoch, seite: 0 }, { x: ex + 1, w: w - ex - 1, z, h: hoch, seite: 1 }); z += hoch + (nach[i] ? 1 : 0); }
  return l;
}

/* Wie viel Platz jede Raumart bekommt. Wer und was schon da ist, muss auf jeden Fall wieder hineinpassen. */
function bedarf(k, zweck, flaeche, mehr) {
  const A = ZWECKE[zweck].anteil, S = k.sicht, leute = {}, min = {}; for (const l of S.leute) leute[l.beruf] = (leute[l.beruf] || 0) + 1; const alle = S.leute.length, racks = S.moebel.filter(m => m.typ === 'rack').length;
  for (const t of RANG) { const K = RAEUME[t].koennen; let m = 0; if (K) m = (leute[K] || 0) * 5 + (leute[K] ? 3 : 0); if (t === 'rechen') m = racks ? racks * 2.9 + 5 : 0; if (t === 'wc') m = alle > 2 ? Math.max(4, Math.ceil(alle / 8) * 2.6) : 0; if (t === 'pause') m = alle > 3 ? Math.max(9, alle * .6) : 0; if (t === 'schulung') m = S.moebel.filter(q => q.typ === 'schulbank').length * 3; if (t === 'chef') m = S.moebel.some(q => q.typ === 'cheftisch') ? 12 : 0; min[t] = m * (mehr[t] || 1); }
  const viele = Math.floor(flaeche / 13), soll = {}, sonst = t => k.s.raeume.filter(r => r.typ === t && (r.o || 0) !== k.hier).length; /* Chef und Schulung braucht man nur einmal */ let da = RANG.filter(t => (k.raumErlaubt(t) && A[t] > 0 && !(['chef', 'schulung'].includes(t) && sonst(t))) || min[t] > 0); const wichtig = t => min[t] > 0 ? 100 : A[t] + (t === 'wc' || t === 'pause' ? 30 : 0); if (da.length > viele) da = [...da].sort((a, b) => wichtig(b) - wichtig(a)).slice(0, viele);
  let offen = [...da], rest = flaeche; for (let i = 0; i < 12; i++) { const sum = offen.reduce((a, t) => a + (A[t] || 1), 0) || 1, eng = offen.filter(t => rest * (A[t] || 1) / sum < min[t]); if (!eng.length) { for (const t of offen) soll[t] = rest * (A[t] || 1) / sum; break; } for (const t of eng) { soll[t] = min[t]; rest -= min[t]; } rest = Math.max(0, rest); offen = offen.filter(t => !eng.includes(t)); }
  const l = []; for (const t of da) { const a = soll[t] || min[t]; if (!(a > 0)) continue; let n = t === 'rechen' ? Math.round(a / 46) : t === 'wc' ? Math.round(a / 16) : t === 'pause' ? Math.round(a / 34) : ['chef', 'schulung'].includes(t) ? 1 : Math.round(a / 32); if (t === 'entwicklung' && sonst(t) < 3) n = Math.max(n, flaeche > 420 ? 3 : flaeche > 190 ? 2 : 1); n = Math.max(1, n); for (let i = 0; i < n; i++) l.push({ typ: t, a: a / n, erster: !i, muss: min[t] > 0 }); }
  return l;
}

/* Räume auf die Streifen verteilen und so breit machen, dass jeder Streifen voll ist */
function verteile(l, S, zweck) {
  const st = S.map(s => ({ ...s, r: [] })), belegt = s => s.r.reduce((a, r) => a + r.w, 0), rest = [];
  for (const q of [...l].sort((a, b) => (b.erster - a.erster) * 1e4 * (b.a > 0) + b.a - a.a)) {
    const breit = s => kl(Math.round(q.a / s.h), breiteMin(q.typ, s.h), Math.min(breiteMax(q.typ), s.w)), wahl = st.filter(s => s.w - belegt(s) >= breiteMin(q.typ, s.h)).sort((a, b) => (Math.min(b.w - belegt(b), breit(b)) * b.h - (q.typ === 'rechen' ? b.z * 3 : 0) - b.r.filter(r => r.typ === q.typ).length * 6 + (b.w - belegt(b)) * .5) - (Math.min(a.w - belegt(a), breit(a)) * a.h - (q.typ === 'rechen' ? a.z * 3 : 0) - a.r.filter(r => r.typ === q.typ).length * 6 + (a.w - belegt(a)) * .5));
    if (wahl.length) { const s = wahl[0]; s.r.push({ typ: q.typ, w: Math.min(breit(s), s.w - belegt(s)), muss: q.muss }); } else rest.push(q);
  }
  for (const q of rest.filter(x => x.erster)) { // kein Platz mehr: ein großer Raum gibt etwas ab
    const wo = st.map(s => ({ s, g: [...s.r].sort((a, b) => (b.w - breiteMin(b.typ, s.h)) - (a.w - breiteMin(a.typ, s.h)))[0], b: breiteMin(q.typ, s.h) - (s.w - belegt(s)) })).filter(x => x.g && x.g.w - breiteMin(x.g.typ, x.s.h) >= x.b).sort((a, b) => (b.g.w - b.b) - (a.g.w - a.b))[0]; if (!wo) continue; wo.g.w -= Math.max(0, wo.b); wo.s.r.push({ typ: q.typ, w: breiteMin(q.typ, wo.s.h), muss: q.muss }); }
  const fueller = { gemischt: 'forschung', forschung: 'forschung', rechnen: 'rechen', kunden: 'support' }[zweck];
  for (const s of st) { let frei = s.w - belegt(s), i = 0; while (frei > 0 && i++ < 60) { const g = s.r.filter(r => r.w < breiteMax(r.typ)).sort((a, b) => a.w / (ZWECKE[zweck].anteil[a.typ] + 6) - b.w / (ZWECKE[zweck].anteil[b.typ] + 6))[0]; if (!g) break; g.w++; frei--; } if (frei >= 3) s.r.push({ typ: fueller, w: Math.min(frei, 12), neu: 1 }); }
  const aus = []; for (const s of st) { const innen = r => ({ wc: 3, pause: 2, chef: 1 }[r.typ] || 0) - (r.typ === 'rechen' ? 2 : 0), l2 = [...s.r].sort((a, b) => innen(a) - innen(b)); let x = s.seite ? s.x + s.w : 0; for (const r of l2) { if (s.seite) x -= r.w; aus.push({ typ: r.typ, x, z: s.z, w: r.w, h: s.h, muss: r.muss }); if (!s.seite) x += r.w; } } return aus;
}

const kopie = (k, o) => { const C = new k.constructor(structuredClone(k.s)); C.weltAn = k.weltAn; C.ich = k.ich; C.geheZu(o); C.geaendert = function () { this.nr++; this.plan.neu(); }; C.ruf = () => {}; C.neu = () => {}; return C; };
const zaehle = (C, o) => { const S = C.sicht, r = C.rechen(), H = r.orte.find(q => q.o === Math.max(0, o)) || {}, typ = {}; for (const q of S.raeume) typ[q.typ] = (typ[q.typ] || 0) + 1; return { raeume: S.raeume.length, typ, sitze: S.moebel.filter(m => MOEBEL[m.typ].sitz).length, racks: S.moebel.filter(m => m.typ === 'rack').length, pf: H.pf || 0, kw: H.kw || 0, moebel: S.moebel.length, tempo: S.moebel.reduce((a, m) => a + (MOEBEL[m.typ].sitz ? MOEBEL[m.typ].tempo : 0), 0) }; };

/* Die Tür muss auf einen Gang führen, nicht in den Raum daneben */
function tuerAmGang(q, alle, P) {
  const innen = (x, z) => alle.some(r => x >= r.x && x < r.x + r.w && z >= r.z && z < r.z + r.h), e = P.eingang; let best = null, bw = 1e9; const pruef = (x, z, s) => { const nx = x + DX[s], nz = z + DZ[s]; if (!P.drin(nx, nz) || innen(nx, nz)) return; const k = Math.abs(nx - e.x) + Math.abs(nz - e.z) + (Math.abs(x + .5 - q.x - q.w / 2) + Math.abs(z + .5 - q.z - q.h / 2)) * .35; if (k < bw) { bw = k; best = { x, z, s }; } };
  for (let x = q.x; x < q.x + q.w; x++) { pruef(x, q.z, 0); pruef(x, q.z + q.h - 1, 2); } for (let z = q.z; z < q.z + q.h; z++) { pruef(q.x, z, 3); pruef(q.x + q.w - 1, z, 1); } return best;
}

/* Alles einpacken und nach dem neuen Grundriss wieder aufbauen. Möbel, Schränke und Aufgaben ziehen mit um. */
function neuOrdnen(C, zweck, budget, mehr) {
  const s = C.s, S = C.sicht, G = GEBAEUDE[C.ort().stufe], alt = S.raeume, moebel = S.moebel, altPreis = preis(alt, C), str = streifen(G.w, G.h), fl = str.reduce((a, q) => a + q.w * q.h, 0); let neu = verteile(bedarf(C, zweck, fl, mehr), str, zweck);
  const rang = r => RANG.indexOf(r.typ) - (r.muss ? 100 : 0) + neu.filter(q => q.typ === r.typ).indexOf(r) * 4, kosten = l => Math.max(0, preis(l, C) - altPreis) + altPreis * .1; const ord = [...neu].sort((a, b) => rang(a) - rang(b)); while (ord.length > 1 && kosten(ord) > budget * .62 && !ord.at(-1).muss) ord.pop(); neu = neu.filter(r => ord.includes(r)); const k0 = kosten(neu); if (k0 > budget) return { grund: 'Dafür reicht das Geld noch nicht' };
  s.raeume = s.raeume.filter(r => !alt.includes(r)); s.moebel = s.moebel.filter(m => !moebel.includes(m)); C.nr++; C.plan.neu(); const fundus = {}; for (const m of moebel) (fundus[m.typ] ??= []).push(m); for (const t in fundus) fundus[t].sort((a, b) => (a.st || 0) - (b.st || 0));
  const frueher = {}; for (const r of [...alt].sort((a, b) => a.w * a.h - b.w * b.h)) (frueher[r.typ] ??= []).push(r); const gebaut = [];
  for (const q of [...neu].sort((a, b) => b.w * b.h - a.w * a.h)) { const tuer = tuerAmGang(q, neu, C.plan); if (!tuer) continue; const da = frueher[q.typ]?.pop(), r = da ? Object.assign(da, { x: q.x, z: q.z, w: q.w, h: q.h, tuer }) : { id: ++s.id, typ: q.typ, x: q.x, z: q.z, w: q.w, h: q.h, tuer, boden: RAEUME[q.typ].boden, aufgabe: 'auto', ...(C.hier ? { o: C.hier } : {}) }; s.raeume.push(r); gebaut.push(r); C.plan.neu(); }
  C.zahle(-k0, 'Bauen'); return { fundus, gebaut };
}

/* Freie Flächen mit fehlenden Räumen füllen, alles andere bleibt, wie es ist */
function auffuellen(C, zweck, budget) {
  const G = GEBAEUDE[C.ort().stufe], P = C.plan, ex = P.eingang.x, fl = G.w * G.h * .78, soll = bedarf(C, zweck, fl, {}), zahl = {}, da = {}; for (const r of C.sicht.raeume) da[r.typ] = (da[r.typ] || 0) + 1; const start = C.s.geld; let n = 0;
  const offen = soll.filter(q => { zahl[q.typ] = (zahl[q.typ] || 0) + 1; return zahl[q.typ] > (da[q.typ] || 0); }).sort((a, b) => (b.erster - a.erster) * 50 + RANG.indexOf(a.typ) - RANG.indexOf(b.typ));
  for (const q of offen) {
    const min = RAEUME[q.typ].min, L = []; for (let w = min[0]; w <= 11; w++) for (let h = min[0]; h <= 8; h++) if (Math.max(w, h) >= Math.max(...min) && Math.max(w, h) <= Math.min(w, h) * 2.4 && w * h >= Math.min(q.a * .55, 24) && w * h <= q.a * 1.15 + 2) L.push([w, h]);
    const da2 = P.raum, W = P.w, H = P.h, k = []; for (const [w, h] of L) for (let z = 0; z + h <= H; z++) for (let x = 0; x + w <= W; x++) { if (x < ex + 1 && x + w > ex - 1) continue; let ok = true; for (let b = z; b < z + h && ok; b++) for (let a = x; a < x + w; a++) if (da2[P.i(a, b)] || P.belegt[P.i(a, b)]) { ok = false; break; } if (!ok) continue; let an = 0; const zu = (a, b) => !P.drin(a, b) || da2[P.i(a, b)] > 0; for (let a = x; a < x + w; a++) an += zu(a, z - 1) + zu(a, z + h); for (let b = z; b < z + h; b++) an += zu(x - 1, b) + zu(x + w, b); k.push([an / (2 * (w + h)) * 10 - Math.abs(w * h - q.a) / q.a * 5 - (an >= 2 * (w + h) ? 99 : 0), x, z, w, h]); }
    k.sort((a, b) => b[0] - a[0]); for (const [, x, z, w, h] of k.slice(0, 60)) { if (P.kannRaum(q.typ, x, z, w, h).grund) continue; const kosten = C.raumPreis(q.typ, w, h); if (start - C.s.geld + kosten > budget * .6) break; C.baueRaum(q.typ, x, z, w, h); n++; break; }
  } return n;
}

/* Tische und Chips auf den neuesten Stand bringen, solange Geld übrig ist */
function modernisiere(C) {
  const frei = () => C.s.geld - (C.boden || 0), o = { tische: 0, chips: 0 }; for (const r of C.sicht.raeume) if (r.typ === 'rechen') { const k = C.aufruestPreis(r.id), n = C.inRaum(r.id).filter(m => m.typ === 'rack' && m.st < C.e.rack).length; if (k && k < frei() * .8 && C.ruesteAuf(r.id)) o.chips += n; }
  for (const typ of ['tisch3', 'tisch2']) if (C.hat(MOEBEL[typ].braucht)) for (const m of C.sicht.moebel) if (MOEBEL[m.typ].sitz && MOEBEL[m.typ].tempo < MOEBEL[typ].tempo) { const k = MOEBEL[typ].preis - MOEBEL[m.typ].preis * .5; if (k > frei() * .12) break; C.zahle(-k, 'Bauen'); m.typ = typ; o.tische++; }
  C.nr++; return o;
}

/* Rechnet einen Umbau durch. opt: { art: 'voll' | 'neu', zweck, teil: Anteil des Geldes } */
export function plane(k, opt, o = k.hier) {
  const zweck = ZWECKE[opt.zweck] ? opt.zweck : 'gemischt', budget = Math.max(0, Math.round(k.s.geld * kl(opt.teil ?? .6, 0, 1))), halle = !!GEBAEUDE[k.ort(o).stufe].halle, vor = zaehle(k.hier === o ? k : kopie(k, o), o); let best = null; const mehr = {};
  for (let runde = 0; runde < 7; runde++) {
    const C = kopie(k, o), geld0 = C.s.geld; C.boden = geld0 - budget; let F = {}, gebaut = null; const strom0 = C.stromKw(), ziel = Math.max(C.sicht.moebel.filter(m => m.typ === 'rack').length, 0), leute = {}; for (const l of C.sicht.leute) leute[RAEUMFUER[l.beruf]] = (leute[RAEUMFUER[l.beruf]] || 0) + 1;
    if (halle) C.fuelle(o); else {
      if (opt.art === 'neu') { const q = neuOrdnen(C, zweck, budget, mehr); if (q.grund) return { grund: q.grund, vor }; F = q.fundus; gebaut = q.gebaut; } else auffuellen(C, zweck, budget);
      C.fundus = F; const R = [...C.sicht.raeume].sort((a, b) => (a.typ === 'rechen') - (b.typ === 'rechen') || RANG.indexOf(a.typ) - RANG.indexOf(b.typ)); if (zweck === 'rechnen') R.reverse();
      const nochRacks = () => C.sicht.raeume.filter(r => r.typ === 'rechen').length; let i = nochRacks(); for (const r of R) { if (r.typ !== 'rechen') { C.einrichten(r.id); continue; }
        const je = RACKS[C.e.rack].kw * (1 + .25 / (C.ortInfo()?.kuehl || 1)), kw = () => C.rechen().orte.find(q => q.o === Math.max(0, C.hier)).kw, alt = F.rack?.length || 0, platz = Math.ceil(r.w * r.h * .36); C.einrichten(r.id, alt, 1); if (F.rack?.length) { i--; continue; } while (kw() + platz * je * .6 > C.stromKw() && C.s.geld - C.boden > C.stromPreis() * 2.2 && C.stromKaufen()); const frei = Math.floor((C.stromKw() - kw()) / je); if (frei > 0) C.einrichten(r.id, Math.min(80, frei)); i--; }
    }
    const neues = modernisiere(C); /* Was keinen Platz mehr fand: Schönes darf in jeden Raum, der Rest wird verkauft */ let verkauft = 0; for (const t in F) for (const m of F[t].splice(0)) { if (MOEBEL[t].schoen && !MOEBEL[t].raeume) { let da = 0; C.fundus = { [t]: [m] }; for (const r of C.sicht.raeume) if (C.stelleInRaum(r, t, 1)) { da = 1; break; } if (da) continue; } verkauft++; if (t !== 'rack' && !MOEBEL[t].sitz || opt.art !== 'neu') C.zahle((t === 'rack' ? RACKPREIS(m.st) : MOEBEL[t].preis) * .5, 'Bauen'); else (F.weg ??= []).push(m); }
    const weg = F.weg || [], racksWeg = weg.filter(m => m.typ === 'rack').length; for (const m of weg) C.zahle((m.typ === 'rack' ? RACKPREIS(m.st) : MOEBEL[m.typ].preis) * .5, 'Bauen'); C.fundus = null; C.boden = 0; C.verteile(); const nach = zaehle(C, o), sitz = {}; for (const m of C.sicht.moebel) if (MOEBEL[m.typ].sitz) { const t = C.raum(m.raum)?.typ; sitz[t] = (sitz[t] || 0) + 1; }
    const fehlt = Object.keys(leute).filter(t => (sitz[t] || 0) < leute[t]), eng = racksWeg > 0 || fehlt.length, erg = { ok: 1, C, vor, nach, kosten: Math.round(geld0 - C.s.geld), budget, halle, strom: C.stromKw() - strom0, neues, verkauft, racksWeg, ohneTisch: fehlt.reduce((a, t) => a + leute[t] - (sitz[t] || 0), 0), stufe: C.ort().stufe, o, opt };
    erg.minus = racksWeg * 3 + erg.ohneTisch * 5; if (!best || erg.minus < best.minus) best = erg; if (opt.art !== 'neu' || halle || !eng) break; if (racksWeg) mehr.rechen = (mehr.rechen || 1) * 1.22; for (const t of fehlt) mehr[t] = (mehr[t] || 1) * 1.3;
  }
  const b = best; b.leer = b.nach.raeume === b.vor.raeume && b.nach.moebel === b.vor.moebel && !b.neues.tische && !b.neues.chips && opt.art !== 'neu'; if (opt.art === 'neu' && b.minus > 0 && b.ohneTisch + b.racksWeg > 0 && b.nach.racks < b.vor.racks) b.warnung = `${b.vor.racks - b.nach.racks} Serverschränke passen nicht mehr hinein und werden verkauft.`; else if (b.ohneTisch && b.ohneTisch > Math.max(0, k.sicht.leute.filter(l => !l.platz).length)) b.warnung = `${b.ohneTisch} Leute haben danach keinen Schreibtisch.`; return b;
}
const RAEUMFUER = Object.fromEntries(Object.keys(KOENNEN).map(f => [f, Object.keys(RAEUME).find(t => RAEUME[t].koennen === f)]));

/* Den Plan in das echte Spiel übernehmen */
export function setzeUm(k, p) {
  if (!p?.ok || p.leer || p.kosten > 0 && !k.kannZahlen(p.kosten)) return false; const s = k.s, c = p.C.s, O = k.ort(p.o), Q = p.C.ort(p.o); s.raeume = c.raeume; s.moebel = c.moebel; s.id = Math.max(s.id, c.id); O.strom = Q.strom; if (c.vertrauen > s.vertrauen) s.vertrauen = c.vertrauen; k.zahle(-p.kosten, 'Bauen');
  const L = new Map(c.leute.map(l => [l.id, l])); for (const l of s.leute) { const q = L.get(l.id); if (q) { l.platz = q.platz; l.raum = q.raum; } } k.nr++; k.geaendert(); return true;
}
