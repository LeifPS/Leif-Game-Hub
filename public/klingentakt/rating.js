// STERNE-FORMEL v1: jede Map bekommt 1,0 bis 10,0 Sterne, nur aus ihren Daten, ohne Meinung.
// Befehl:  node rating.js [chart.js]      (ohne Datei: alle Level)
// Map = { ap: Vorlauf s, win: [Perfekt, Gut, Knapp] s, hp: { miss }, dark, notes: [[Zeit s, Seite 0/1/2, Haltedauer s], ...] }
//
// 1. Jede Note erzeugt Belastung:
//      (0,12 / Abstand zur letzten Note)^0,9  +  0,8 * (0,22 / Pause derselben Hand)^1,1
//      + 0,25 bei Rhythmuswechsel  + 0,3 bei Seitenwechsel  + 0,35 bei Doppelschlag  + 0,4 wenn die andere Hand gerade hält
// 2. Belastung sammelt sich an und klingt mit 1,2 s ab. Pro Sekunde zählt die Spitze.
// 3. Die härtesten Sekunden zählen am meisten (Gewicht 0,94^Rang).
// 4. Mal Genauigkeit, Vorlauf, Strenge, Länge und Dunkelheit.
// 5. Sterne = 1 + 9 * (1 - e^-(x/K)^P). K und P sind einmal geeicht und bleiben fest, sonst wären Maps nicht vergleichbar.
const STERNE = { K: 13.473, P: .962 };
const STUFEN = ['Kinderspiel', 'Leicht', 'Normal', 'Knifflig', 'Schwer', 'Sehr schwer', 'Extrem', 'Wahnsinn', 'Albtraum', 'Unmöglich'];
function belastung(m) {
  const n = m.notes, last = [-9, -9], ende = [-9, -9], sek = {}; let s = 0, tv = null, dv = null;
  for (const [t, seite, len, , , wechsel] of n) {
    if (seite === 3) { s *= Math.exp(-len / 1.2); tv = t + len; dv = null; continue; } // Wirbel: freies Trommeln, zählt nicht
    const dt = tv === null ? 2 : Math.max(.04, t - tv), hs = seite === 2 ? [0, 1] : [seite], ds = Math.max(.05, Math.min(...hs.map(h => t - Math.max(last[h], ende[h]))));
    let i = Math.pow(.12 / dt, .9) + .8 * Math.pow(.22 / ds, 1.1);
    if (dv && Math.abs(Math.log2(dt / dv)) > .25) i += .25 * Math.min(1, .3 / dt);
    if (wechsel) i += .3; if (seite === 2) i += .35; else if (ende[1 - seite] > t + .02) i += .4;
    s = s * Math.exp(-dt / 1.2) + i; const k = Math.floor(t); sek[k] = Math.max(sek[k] || 0, s);
    for (const h of hs) { last[h] = t; ende[h] = t + (len || 0); } tv = t; dv = dt;
  }
  let a = 0, g = 0; Object.values(sek).sort((x, y) => y - x).forEach((v, r) => { const w = Math.pow(.94, r); a += v * w; g += w; });
  const dauer = n.length ? n[n.length - 1][0] - n[0][0] : 0;
  return g ? a / g * Math.pow(.045 / m.win[0], .5) * Math.pow(1.3 / m.ap, .3) * Math.pow(Math.abs(m.hp.miss) / .08, .15) * Math.pow(Math.min(300, Math.max(20, dauer)) / 120, .1) * (m.dark ? 1.05 : 1) : 0;
}
function bewerte(m) { const st = Math.round((1 + 9 * (1 - Math.exp(-Math.pow(belastung(m) / STERNE.K, STERNE.P)))) * 10) / 10, gesicht = Math.min(10, Math.max(1, Math.round(st))); return { sterne: st, gesicht, name: STUFEN[gesicht - 1] }; }
if (typeof module !== 'undefined' && typeof window === 'undefined') {
  module.exports = { bewerte, belastung, STUFEN };
  if (require.main === module) {
const fs = require('fs'), path = require('path'), files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(__dirname).filter(f => /^chart\d*\.js$/.test(f)).map(f => path.join(__dirname, f));
    for (const f of files) for (const C of new Function('const LEVEL_CHARTS = [];' + fs.readFileSync(f, 'utf8') + ';return LEVEL_CHARTS')()) { console.log(path.basename(f)); C.maps.forEach((m, i) => { const r = bewerte(m); console.log(`  Map ${i + 1}: ${r.sterne.toFixed(1).replace('.', ',')} Sterne  Gesicht ${r.gesicht} (${r.name})  ${m.notes.length} Noten  Belastung ${belastung(m).toFixed(3)}`); }); }
  }
}
