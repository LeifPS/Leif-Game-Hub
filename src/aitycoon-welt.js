// AI Tycoon: die eine Welt, die für alle gleich ist. Kalender und Computer-Firmen, ohne Netz und Speicher, damit es testbar bleibt.
// Alle Zeiten sind Welttage. Der Kalender läuft nur, solange jemand spielt.
import { RIVALEN, welttrend } from '../public/aitycoon/daten.js';

export const JAHR = 336;
const kl = (x, a, b) => Math.min(b, Math.max(a, x)), zw = (R, a, b) => a + R() * (b - a);

export const neueWelt = () => ({ tag: 0, best: 0, bestTag: 0, riv: Object.fromEntries(RIVALEN.map((r) => [r.id, { p: 0, v: 0, name: '', ab: 0, naechst: Math.round(r.ab * JAHR) + 4 }])), preis: null, news: [], nr: 0 });

/* Kommen neue Computer-Firmen ins Spiel, ziehen sie auch in eine laufende Welt ein */
export const ergaenze = (w) => { for (const r of RIVALEN) w.riv[r.id] ??= { p: 0, v: 0, name: '', ab: 0, naechst: Math.max(w.tag + 8 + 30 * r.ab, Math.round(r.ab * JAHR) + 4) }; return w; };

/* Mehr Punkte als das kann eine Firma in diesem Alter nicht ehrlich haben. Schützt die Welt vor erfundenen Zahlen. */
export const glaubhaft = (best, tag) => Math.min(best, welttrend(tag / JAHR) * 1.35 + 250);

/* Wie stark das nächste Modell einer Computer-Firma wird. Sie halten sich an den Kalender und an die beste Spielerfirma. */
export function staerke(w, r, R = Math.random) {
  const top = welttrend(w.tag / JAHR), p = top * (1 + (r.kraft - 1) * .8) + zw(R, -22, 26);
  const unten = w.best > 1300 ? w.best - 85 - 55 * Math.min(1, w.tag / JAHR / 6) + Math.min(180, 105 * (w.tag - w.bestTag) / JAHR) - (1 - r.kraft) * 900 + zw(R, -30, 30) : 0;
  return Math.min(Math.max(p, unten), Math.max(w.best, 1040) + 135 * r.kraft + zw(R, -15, 15));
}

export function melde(w, n) { w.nr++; w.news.unshift({ nr: w.nr, tag: Math.floor(w.tag), ...n }); if (w.news.length > 40) w.news.length = 40; return w.news[0]; }

/* Kalender weiterdrehen. Gibt zurück, was dabei passiert ist: neue Modelle und Preisverleihungen. */
export function weiter(w, ziel, firmen = () => [], R = Math.random) {
  const aus = []; if (!(ziel > w.tag)) return aus;
  for (let runde = 0; runde < 4000; runde++) {
    const r = RIVALEN.reduce((a, q) => (w.riv[q.id].naechst < w.riv[a.id].naechst ? q : a)), q = w.riv[r.id], preisTag = (Math.floor(w.tag / JAHR) + 1) * JAHR, bis = Math.min(q.naechst, preisTag);
    if (bis > ziel) break; w.tag = Math.max(w.tag, bis);
    if (preisTag <= q.naechst) { const p = verleihe(w, firmen()); w.tag = Math.max(w.tag, preisTag) + 1e-6; if (p) aus.push({ t: 'preis', preis: p }); continue; }
    const zurueck = q.chef; delete q.chef; delete q.chefName; delete q.weg; q.v++; q.vp = q.p; // vp: so stark war die Version davor, die kleineren Modellreihen ziehen erst später nach
    q.p = Math.round(kl(staerke(w, r, R), q.p + (w.best > 1200 && q.p > w.best + 150 ? 1 : 6), q.p ? q.p + 170 : 1e6)); q.name = `${r.modell} ${1 + (q.v - 1) * .5}`; q.ab = w.tag; q.naechst = w.tag + Math.round(r.takt * zw(R, 1.6, 2.7));
    melde(w, { art: 'rivale', id: r.id, wer: r.name, was: q.name, p: q.p, ...(zurueck ? { neu: 1 } : {}) }); aus.push({ t: 'rivale', id: r.id });
  }
  w.tag = Math.max(w.tag, ziel); return aus;
}

function verleihe(w, firmen) {
  const l = RIVALEN.filter((r) => w.riv[r.id].p).map((r) => ({ name: r.name, modell: w.riv[r.id].name, p: w.riv[r.id].p }));
  for (const f of firmen) if (f.jahr?.[1]) l.push({ name: f.name, modell: f.jahr[0], p: Math.round(glaubhaft(f.jahr[1], f.tag)), id: f.id });
  if (!l.length) return null; l.sort((a, b) => b.p - a.p); w.preis = { jahr: Math.round(w.tag / JAHR), liste: l.slice(0, 5), sieger: l[0].id || null }; melde(w, { art: 'preis', id: l[0].id || null, wer: l[0].name, was: l[0].modell, jahr: w.preis.jahr }); return w.preis;
}

/* Was Spieler mit Computer-Firmen machen, gilt für alle */
export function aktion(w, a, f) {
  const q = w.riv[a.id], r = RIVALEN.find((x) => x.id === a.id);
  if (a.a === 'kopf') { if (!q?.p) return null; q.naechst = Math.min(q.naechst + 5, w.tag + 220); return ['rivale', a.id]; }
  if (a.a === 'offen') { const p = glaubhaft(f.best || 0, f.tag), l = []; for (const x of RIVALEN) { const z = w.riv[x.id]; if (z.p && z.p < p) { z.p += Math.round(Math.min(30, (p - z.p) * .12)); l.push(x.id); } } melde(w, { art: 'offen', id: f.id, wer: f.name, was: f.modell }); return ['alle', l]; }
  if (a.a === 'kauf') { if (!q?.p || q.chef || !((f.best || 0) >= 1300)) return null; Object.assign(q, { p: 0, weg: Math.floor(w.tag), chef: f.id, chefName: f.name, naechst: w.tag + JAHR }); melde(w, { art: 'kauf', id: f.id, wer: f.name, was: r.name }); return ['rivale', a.id]; }
  return null;
}
