// Echte Tests für KI-Modelle: Womit sich die Firmen vergleichen. Name, Aufgaben und ungefähre Schwierigkeit stammen aus der Wirklichkeit,
// die Ergebnisse rechnet das Spiel aus den Punkten in der passenden Disziplin.
import { ARTEN, FELDART, RIVALEN } from './daten.js';

/* [Kennung, Name, Disziplin, was geprüft wird, Mitte der Kurve in Punkten, Breite, Boden in %, Decke in %, so gut sind Menschen in %] */
const T = [
  ['hellaswag', 'HellaSwag', 'schreiben', 'Findet das passende Ende für einen kurzen Text.', 1180, 80, 25, 97, 95.6],
  ['ifeval', 'IFEval', 'schreiben', 'Hält sich genau an Vorgaben, zum Beispiel „höchstens 50 Wörter“.', 1480, 110, 0, 97],
  ['ifbench', 'IFBench', 'schreiben', 'Neue, knifflige Vorgaben, die es vorher noch nicht gab.', 1960, 210, 0, 96],
  ['gdpval', 'GDPval', 'schreiben', 'Echte Büroarbeit aus 44 Berufen. Ab 50 % so gut wie Fachleute.', 2090, 170, 0, 96, 50],
  ['mmlu', 'MMLU', 'wissen', '57 Fächer von Geschichte bis Medizin, zum Ankreuzen.', 1240, 95, 25, 93, 89.8],
  ['gpqa', 'GPQA Diamond', 'wissen', 'Physik, Chemie und Biologie, so schwer, dass auch Suchen kaum hilft.', 1660, 95, 25, 98, 69.7],
  ['simpleqa', 'SimpleQA', 'wissen', 'Kurze Wissensfragen. Wer rät, fällt auf.', 1880, 180, 0, 97],
  ['hle', "Humanity's Last Exam", 'wissen', '2.500 Fragen, die sich Fachleute aus aller Welt als letzte große Prüfung ausgedacht haben.', 2190, 165, 0, 97],
  ['gdppdf', 'GDP.pdf', 'wissen', 'Fachfragen, deren Antwort irgendwo in langen PDF-Dateien steckt.', 2580, 210, 0, 97],
  ['gsm8k', 'GSM8K', 'logik', 'Textaufgaben aus der Grundschule.', 1330, 62, 0, 98],
  ['math', 'MATH', 'logik', 'Aufgaben aus Mathe-Wettbewerben.', 1540, 85, 0, 99],
  ['aime', 'AIME', 'logik', 'Sehr schwerer Mathe-Wettbewerb für Schüler aus den USA.', 1745, 62, 0, 100],
  ['arc2', 'ARC-AGI-2', 'logik', 'Bilderrätsel mit neuen Regeln. Auswendiglernen hilft nicht.', 2100, 85, 0, 98, 60],
  ['arc3', 'ARC-AGI-3', 'logik', 'Kleine Spiele ohne Anleitung. Man muss selbst herausfinden, was zu tun ist.', 2310, 78, 0, 99, 100],
  ['critpt', 'CritPt', 'logik', 'Neue Physik-Aufgaben aus der Forschung, deren Lösung noch nirgends steht.', 2540, 150, 0, 97],
  ['fmop', 'FrontierMath Open Problems', 'logik', 'Offene Fragen der Mathematik, an denen Profis bisher gescheitert sind.', 2980, 230, 0, 96],
  ['humaneval', 'HumanEval', 'code', '164 kleine Programmieraufgaben.', 1380, 90, 0, 99],
  ['lcb', 'LiveCodeBench', 'code', 'Ständig neue Aufgaben aus Programmier-Wettbewerben.', 1760, 115, 0, 96],
  ['scicode', 'SciCode', 'code', 'Programme für die Forschung, Schritt für Schritt.', 2170, 200, 0, 95],
  ['frontiercode', 'FrontierCode', 'code', 'Änderungen an großen Programmen, die ein Fachmann auch annehmen würde.', 2410, 130, 0, 97],
  ['debugbench', 'DebugBench', 'debug', 'Versteckte Fehler in fremden Programmen finden.', 1420, 110, 0, 96],
  ['swe', 'SWE-bench Verified', 'debug', '500 echte Fehler aus bekannten Programmen, die wirklich repariert werden müssen.', 1720, 140, 0, 99],
  ['swepro', 'SWE-bench Pro', 'debug', 'Große Umbauten in echten Projekten, oft über viele Dateien.', 2090, 115, 0, 98],
  ['deepswe', 'DeepSWE', 'debug', 'Lange Aufgaben in 91 echten Projekten.', 2330, 130, 0, 97],
  ['swesweep', 'SWE-sweep', 'debug', 'Findet in 100 echten Projekten Fehler, die ihm niemand gezeigt hat.', 2770, 165, 0, 96],
  ['design2code', 'Design2Code', 'web', 'Baut eine Webseite nach einem Bild nach.', 1540, 140, 0, 95],
  ['swemm', 'SWE-bench Multimodal', 'web', 'Fehler in Oberflächen und Webseiten, die man nur auf Bildern sieht.', 1930, 140, 0, 96],
  ['vibecode', 'Vibe Code Bench', 'web', 'Baut ganze Apps aus einer kurzen Beschreibung.', 2230, 150, 0, 97],
  ['t2icomp', 'T2I-CompBench', 'kunst', 'Malt mehrere Dinge richtig zusammen: Farbe, Form und Ort.', 1500, 130, 0, 94],
  ['geneval', 'GenEval', 'kunst', 'Stimmen Anzahl, Farben und Plätze im Bild?', 1690, 130, 0, 98],
  ['oneig', 'OneIG-Bench', 'kunst', 'Stil, Motive und Ideen, alles zusammen.', 1980, 170, 0, 95],
  ['geneval2', 'GenEval 2', 'kunst', 'Wie GenEval, nur viel schwerer.', 2290, 160, 0, 97],
  ['drawbench', 'DrawBench', 'foto', '200 besonders gemeine Bildwünsche.', 1480, 130, 0, 95],
  ['dpg', 'DPG-Bench', 'foto', 'Lange, genaue Beschreibungen, bei denen jede Kleinigkeit stimmen muss.', 1760, 190, 40, 97],
  ['wise', 'WISE', 'foto', 'Bilder, für die man die Welt kennen muss.', 2120, 180, 0, 95],
  ['mario', 'MARIO-Eval', 'schrift', 'Schreibt Wörter auf Schilder und Plakate.', 1510, 120, 0, 95],
  ['cvtg', 'CVTG-2K', 'schrift', '2.000 Plakate und Straßenschilder mit mehreren Texten.', 1860, 140, 0, 96],
  ['longtext', 'LongText-Bench', 'schrift', 'Ganze Absätze im Bild, ohne Tippfehler.', 2130, 140, 0, 98],
  ['seedtts', 'Seed-TTS-Eval', 'stimme', 'Klingt wie der Sprecher und verschluckt kein Wort.', 1560, 120, 30, 99],
  ['emergent', 'EmergentTTS-Eval', 'stimme', 'Gefühle, Fremdwörter und Fragen richtig betonen.', 2030, 190, 0, 96],
  ['musiccaps', 'MusicCaps', 'musik', 'Macht Musik, die zur Beschreibung passt.', 1580, 130, 0, 94],
  ['songeval', 'SongEval', 'musik', 'Ganze Lieder: Melodie, Aufbau und Gesang.', 2060, 200, 0, 95],
  ['audiocaps', 'AudioCaps', 'klang', 'Geräusche nach Beschreibung, von Regen bis Bahnhof.', 1580, 130, 0, 95],
  ['ttabench', 'TTA-Bench', 'klang', 'Viele Geräusche auf einmal, in der richtigen Reihenfolge.', 2040, 190, 0, 95],
  ['vbench', 'VBench', 'szene', 'Schärfe, Ruhe und Schönheit eines Clips.', 1690, 150, 50, 96],
  ['vbench2', 'VBench 2.0', 'szene', 'Sieht der Film nicht nur gut aus, sondern auch echt?', 2110, 190, 25, 95],
  ['phygen', 'PhyGenBench', 'bewegung', '160 kleine Versuche: Fällt, fließt und schmilzt alles richtig?', 1830, 150, 0, 95],
  ['videophy', 'VideoPhy-2', 'bewegung', 'Sport und Handgriffe, bei denen die Physik stimmen muss.', 2230, 170, 0, 95],
  ['storybench', 'StoryBench', 'dauer', 'Erzählt eine Geschichte über mehrere Szenen.', 1840, 150, 0, 94],
  ['storyeval', 'StoryEval', 'dauer', 'Mehrere Dinge nacheinander, ohne etwas auszulassen.', 2210, 170, 0, 95],
  ['gaia', 'GAIA', 'planen', '466 Alltagsaufgaben mit Suchen, Rechnen und Nachschlagen.', 1830, 130, 0, 96, 92],
  ['tau2', 'τ²-Bench', 'planen', 'Hilft Kunden und hält sich dabei an alle Regeln.', 2030, 110, 0, 99],
  ['tau3', 'τ³-Bench', 'planen', 'Schwierige Kundenfälle in einer Bank.', 2390, 150, 0, 96],
  ['bfcl', 'BFCL', 'werkzeug', 'Ruft das richtige Werkzeug mit den richtigen Angaben auf.', 1800, 170, 0, 94],
  ['osworld', 'OSWorld', 'werkzeug', 'Bedient einen echten Computer mit Maus und Tastatur.', 2010, 110, 0, 96, 72.4],
  ['browsecomp', 'BrowseComp', 'werkzeug', 'Findet Dinge im Netz, nach denen Menschen stundenlang suchen.', 2180, 130, 0, 96, 29.2],
  ['metr', 'METR-Zeithorizont', 'ausdauer', 'So lange braucht ein Profi für Aufgaben, die das Modell in der Hälfte der Fälle allein schafft.', 1800, 0, 0, 0],
  ['vending', 'Vending-Bench', 'ausdauer', 'Führt ein Jahr lang einen Snack-Automaten. Am Ende zählt das Geld in der Kasse.', 1800, 0, 0, 0],
];
export const TESTS = Object.fromEntries(T.map(([id, name, feld, text, mitte, breite, von, bis, mensch], i) => [id, { id, nr: i, name, feld, art: FELDART[feld], text, mitte, breite, von, bis, mensch, einheit: id === 'metr' ? 'h' : id === 'vending' ? '$' : '%' }]));
/* Der erste Test jeder Disziplin ist von Anfang an da, die schwereren erscheinen, sobald die besten Modelle sie knapp anfangen zu lösen */
for (const f in FELDART) { const l = Object.values(TESTS).filter(t => t.feld === f); l.forEach((t, i) => { t.ab = i && t.einheit === '%' ? t.mitte - 1.75 * t.breite : 0; }); }
export const testsFuer = art => Object.values(TESTS).filter(t => t.art === art);

/* Kleine, feste Schwankung: Jedes Modell liegt bei manchen Tests etwas besser als bei anderen */
export const streu = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296 * 2 - 1; };
/* Aus Punkten in einer Disziplin wird ein Ergebnis: % richtig, Stunden oder Dollar */
export function ergebnis(t, p) {
  if (!(p > 0)) return 0; if (t.einheit === 'h') return Math.min(1700, Math.exp((p - t.mitte) * .00615)); if (t.einheit === '$') return Math.max(0, Math.min(60000, 500 + 5.2 * Math.pow(Math.max(0, p - 1480), 1.17)));
  return t.von + (t.bis - t.von) / (1 + Math.exp(-(p - t.mitte) / t.breite));
}
/* Ist der Test ausgereizt? Dann liegen alle guten Modelle fast gleichauf und er sagt nichts mehr aus */
export const ausgereizt = (t, wert) => t.einheit === '%' && wert >= t.von + (t.bis - t.von) * .925;
const de = (n, s) => n.toLocaleString('de-DE', { minimumFractionDigits: s, maximumFractionDigits: s });
export const zeig = (t, w) => t.einheit === 'h' ? (w < 1 ? `${Math.max(1, Math.round(w * 60))} Min.` : w < 40 ? `${de(w, w < 10 ? 1 : 0)} Std.` : w < 160 ? `${de(w / 8, 0)} Arbeitstage` : `${de(w / 160, 1)} Monate`) : t.einheit === '$' ? `${de(Math.round(w / 10) * 10, 0)} $` : `${de(w, 1)} %`;
/* Länge des Balkens von 0 bis 1 */
export const anteil = (t, w) => t.einheit === 'h' ? Math.max(0, Math.min(1, Math.log2(1 + w * 6) / Math.log2(1 + 1700 * 6))) : t.einheit === '$' ? Math.min(1, w / 20000) : w / 100;
export const ARTTESTS = Object.fromEntries(Object.keys(ARTEN).map(a => [a, testsFuer(a)]));

/* ---------- Wer schafft wie viel? ----------
   Ein Eintrag q ist ein Modell in der Bestenliste: n Name, p Punkte, wer die Firma, m das eigene Modell, f die Punkte je Disziplin (soweit bekannt) */
export function feldListe(k, art) {
  const l = []; for (const r of RIVALEN) for (const [n, p] of k.rivalReihen(r, art)) l.push({ id: r.id, n, p, wer: r.name, farbe: r.farbe, logo: r.logo });
  for (const m of k.mitspieler) for (const [n, p, f] of k.spielerReihen(m, art)) l.push({ id: m.id, n, p, f, wer: m.name, farbe: m.farbe, logo: m.logo, sp: 1 });
  for (const m of k.meineBesten(art)) l.push({ id: 'ich', n: m.name, p: m.gesamt, m, wer: k.s.name, farbe: k.s.farbe, logo: k.s.logo, ich: 1 }); return l.sort((a, b) => b.p - a.p);
}
export const eintrag = m => ({ id: 'ich', n: m.name, p: m.gesamt, m, ich: 1, roh: !m.id }); // roh: noch nicht erschienen, also noch ohne Messfehler
const feldPunkte = (t, q) => q.m ? (q.m.felder[t.feld] ?? q.p) + (q.m.testplus || 0) : q.f?.[ARTEN[t.art].felder.indexOf(t.feld)] || q.p + streu(q.id + t.feld) * 24;
export const wertVon = (t, q) => ergebnis(t, feldPunkte(t, q) + (q.roh ? 0 : streu(q.p + t.id) * 11));
/* Das beste Ergebnis bei einem Test. ohne: eigene Modelle nicht mitzählen */
export function bestwert(k, t, ohne, l = feldListe(k, t.art)) { let b = null; for (const q of l) { if (ohne && q.ich) continue; const w = wertVon(t, q); if (!b || w > b.w) b = { q, w }; } return b; }
export const erschienen = (k, art) => ARTTESTS[art].filter(t => k.s.tests[t.id] !== undefined);
/* Die Tests, die für ein Modell mit so vielen Punkten etwas aussagen: je Disziplin der passende und der nächstschwerere */
export function passend(k, art, p, mehr = 1) { const da = erschienen(k, art), aus = []; for (const f of ARTEN[art].felder) { const l = da.filter(t => t.feld === f); if (!l.length) continue; let i = l.findIndex(t => t.einheit !== '%' || p < t.mitte + t.breite * 1.9); if (i < 0) i = l.length - 1; aus.push(...l.slice(i, i + 1 + mehr)); } return aus; }
/* Womit man sich vergleicht: das nächstbessere und das nächstschlechtere Modell der anderen */
export function gegner(k, art, p) { const l = feldListe(k, art).filter(q => !q.ich), i = l.findIndex(q => q.p < p); const o = i < 0 ? l.slice(-2) : l.slice(Math.max(0, i - 1), i + 1); return o.length < 2 && l.length > 1 ? l.slice(0, 2) : o; }

/* Einmal in der Woche: neue Tests erscheinen, gelöste zählen nicht mehr, Rekorde werden notiert */
export function testWoche(k, still) {
  const s = k.s, neu = [], voll = []; for (const art in ARTTESTS) {
    const l = feldListe(k, art), top = l[0]?.p || 0; if (!top && !k.arten().includes(art)) continue; for (const t of ARTTESTS[art]) {
      if (s.tests[t.id] === undefined) { if (top < t.ab) continue; s.tests[t.id] = Math.round(k.wtag); neu.push(t); } const b = bestwert(k, t, 0, l); if (!b) continue; const v = s.testBest[t.id] ??= [], a = v.at(-1); if (!a || b.w > a[1] + (t.einheit === '%' ? .25 : a[1] * .04)) { v.push([Math.round(k.wtag), Math.round(b.w * 10) / 10, b.q.n, b.q.wer, b.q.farbe, b.q.ich ? 1 : 0]); if (v.length > 40) v.splice(1, 1); }
      if (s.testVoll[t.id] === undefined && ausgereizt(t, b.w)) { s.testVoll[t.id] = Math.round(k.wtag); voll.push([t, b]); }
    }
  }
  if (still || neu.length + voll.length > 4) return; const meins = t => s.modelle.some(m => m.art === t.art); for (const t of neu) if (meins(t)) k.neu(`Neuer Test: ${t.name}. ${t.text}`); for (const [t, b] of voll) if (meins(t)) k.neu(`${t.name} ist geknackt: ${b.q.n} schafft ${zeig(t, b.w)}. Ab jetzt zählen schwerere Tests.`);
}

/* ---------- Die Folie bei der Vorstellung ----------
   Man sucht selbst aus, welche Ergebnisse man zeigt. Nur die guten zu zeigen fällt auf, eine abgeschnittene Achse noch mehr. */
export function folienTests(k, p) { return passend(k, p.art, p.gesamt, 1); }
export function folienWerte(k, q, ids) { const G = gegner(k, q.m.art, q.p), vor = q.m.folie ? k.modell(q.m.folie.alt) : k.bestes(q.m.art), alt = vor && vor !== q.m ? eintrag(vor) : null; return ids.map(id => { const t = TESTS[id], g = G.map(x => ({ q: x, w: wertVon(t, x) })); return { t, w: wertVon(t, q), alt: alt && { q: alt, w: wertVon(t, alt) }, g, d: anteil(t, wertVon(t, q)) - Math.max(0, ...g.map(x => anteil(t, x.w))) }; }); }
export const folieVomTeam = (k, q) => folienWerte(k, q, folienTests(k, { art: q.m.art, gesamt: q.p }).map(t => t.id)).sort((a, b) => b.d - a.d).slice(0, 3).map(x => x.t.id);
export function folienWirkung(k, q, folie) {
  const ids = (folie?.ids || []).filter(id => TESTS[id]?.art === q.m.art).slice(0, 4), alle = folienWerte(k, q, folienTests(k, { art: q.m.art, gesamt: q.p }).map(t => t.id)), da = folienWerte(k, q, ids); if (!da.length) return { hype: 0, vertrauen: 0, chance: 0, art: 'leer' };
  let hype = 0; for (const x of da) hype += Math.max(-2, Math.min(5, x.d * 42 + 1.2)); const schwach = da.filter(x => x.d < -.02).length, weg = alle.filter(x => x.d < -.05 && !ids.includes(x.t.id)).length; let vertrauen = 0, art = 'normal'; if (schwach && hype > -3) { vertrauen = 1.6; art = 'ehrlich'; } else if (!schwach && weg >= 2) { vertrauen = -1.4; art = 'rosinen'; }
  if (folie.schnitt) { hype = Math.max(hype, 0) * 1.5 + 4; vertrauen -= 1; art = 'schnitt'; } return { hype: Math.round(hype * 10) / 10, vertrauen, chance: folie.schnitt ? .4 : 0, art };
}
