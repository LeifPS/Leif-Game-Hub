import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { AiTycoonWelt, aitycoonWeiche } from '../src/aitycoon.js';
import { neueWelt, weiter, aktion, glaubhaft, JAHR, ergaenze, ohneAnteile } from '../src/aitycoon-welt.js';
import { nachfolger, linie, erster, bessereNamen } from '../public/aitycoon/namen.js';
import { Spiel } from '../public/aitycoon/kern.js';
import { TESTS, ergebnis, eintrag, wertVon, testWoche, erschienen, folieVomTeam, folienWirkung, feldListe, passend } from '../public/aitycoon/tests.js';
import { plane, setzeUm, streifen, ZWECKE } from '../public/aitycoon/planer.js';
import { KARTE, KB, punkt } from '../public/aitycoon/karte.js';
import { datenblatt, chips, gelernt, verlust } from '../public/aitycoon/datenblatt.js';
import { BAUTEN, FORSCHUNG, GEBAEUDE, KAMPAGNEN, ORTE, PARKS, REGIONEN, RACKS, RIVALEN, STROM, TECHNIK, ZIELE } from '../public/aitycoon/daten.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
// Speicher eines Durable Objects, nachgestellt mit node:sqlite
function umgebung() {
  const db = new DatabaseSync(':memory:');
  const sql = { exec(q, ...p) { if (!p.length && q.includes(';')) { db.exec(q); return { toArray: () => [] }; } const s = db.prepare(q), zeilen = /^\s*select/i.test(q) ? s.all(...p) : (s.run(...p), []); return { toArray: () => zeilen.map((z) => ({ ...z })) }; } };
  const leitungen = [], welt = new AiTycoonWelt({ storage: { sql }, getWebSockets: () => leitungen.filter((s) => !s.zu) }, {});
  return { sql, leitungen, welt, AITYCOON: { idFromName: (n) => n, get: () => welt } };
}
const macher = (env) => async (k, w, d, h = {}) => {
  const r = await aitycoonWeiche(new Request('https://lgh.leifps.workers.dev/api/aitycoon/' + w, { method: d ? 'POST' : 'GET', headers: { 'content-type': 'application/json', origin: 'https://lgh.leifps.workers.dev', ...(k ? { 'x-id': k.id, 'x-schluessel': k.schluessel } : {}), ...h }, body: d ? JSON.stringify(d) : undefined }), env);
  return [r.status, await r.json()];
};

test('Weiche: nur eigener Pfad, fremde Herkunft und fehlende Bindung', async () => {
  assert.equal(await aitycoonWeiche(new Request('https://hub.leifps.de/api/konto'), {}), null);
  assert.equal((await aitycoonWeiche(new Request('https://hub.leifps.de/api/aitycoon/hallo'), {})).status, 503);
  const ruf = macher(umgebung());
  assert.deepEqual(await ruf(null, 'hallo'), [200, { aityc: 1, live: 1 }]);
  assert.equal((await ruf(null, 'neu', {}, { origin: 'https://boese.example' }))[0], 403);
});

test('Firmenkonto, bereinigte Karte und Grundriss', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}), [, b] = await ruf(null, 'neu', {});
  assert.notEqual(a.id, b.id);
  assert.equal((await ruf({ id: a.id, schluessel: 'x' }, 'firmen'))[0], 401);
  await ruf(a, 'karte', { karte: { name: '<b>Leif</b>'.repeat(9), farbe: 'rot', best: 1500, felder: { wissen: 1500, boese: 3 }, kunden: -5, logo: { z: 'fuchs', f: 'schild', m: 'halb', c: 'x' } }, grundriss: { stufe: 1 } });
  const [, l] = await ruf(b, 'firmen'), f = l.find((x) => x.id === a.id);
  assert.equal(l.length, 1); // b hat noch keine Karte
  assert.ok(f.name.length <= 24); assert.equal(f.farbe, '#888888'); assert.equal(f.kunden, 0); assert.ok(!('boese' in f.felder));
  assert.deepEqual(f.logo, { z: 'fuchs', f: 'schild', m: 'halb', c: '#ffffff' });
  assert.ok(!JSON.stringify(l).includes(a.schluessel));
  assert.equal((await ruf(b, 'grundriss?id=' + a.id))[1].stufe, 1);
  await ruf(a, 'karte', { karte: { name: 'Leif' }, grundriss: { voll: 'x'.repeat(320000) } });
  assert.equal((await ruf(b, 'grundriss?id=' + a.id))[1], null); // zu groß: weg statt abgeschnitten
});

test('Selbst gebaute Logos kommen an, kaputte und zu große nicht', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}), t = JSON.stringify([['~A', 50, 47, 82, 88, 0, '#ffffff', 'kraeftig', 0], ['t_schale', 50, 60, 82, 54, 0, '#ffffff', 0, 0]]);
  const logo = async (l) => { await ruf(a, 'karte', { karte: { name: 'Arven', logo: l } }); return (await ruf(a, 'firmen'))[1][0].logo; };
  assert.deepEqual(await logo({ z: 'eigen', f: 'kachel', m: 'ohne', c: '#ffffff', p: '#123456', s: 'firma', w: 'weit', t }), { z: 'eigen', f: 'kachel', m: 'ohne', c: '#ffffff', p: '#123456', s: 'firma', w: 'weit', t });
  for (const x of ['[["~<b>"]]', '[[', '{"a":1}', '"' + 'x'.repeat(8000) + '"', 7]) assert.equal((await logo({ z: 'eigen', f: 'kachel', m: 'ohne', c: '#ffffff', t: x })).t, undefined);
});

test('Handel: ein Angebot wird nur einmal verkauft', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}), [, b] = await ruf(null, 'neu', {});
  const [, h] = await ruf(a, 'biete', { art: 'daten', was: 'text', menge: 50, guete: 70, preis: 900, name: 'Leif' });
  assert.equal((await ruf(a, 'nimm', { id: h.id }))[0], 409);
  const zwei = await Promise.all([ruf(b, 'nimm', { id: h.id, name: 'Mia' }), ruf(b, 'nimm', { id: h.id, name: 'Mia' })]);
  assert.equal(zwei.filter((x) => x[0] === 200).length, 1);
  assert.equal((await ruf(a, 'handel'))[1][0].kname, 'Mia');
  await ruf(b, 'handelweg', { id: h.id }); assert.equal((await ruf(a, 'handel'))[1].length, 1);
  await ruf(a, 'handelweg', { id: h.id }); assert.equal((await ruf(a, 'handel'))[1].length, 0);
  for (let i = 0; i < 6; i++) await ruf(a, 'biete', { art: 'daten', was: 'text', menge: 1, preis: 1 });
  assert.equal((await ruf(a, 'biete', { art: 'daten', was: 'text', menge: 1, preis: 1 }))[0], 400);
});

test('Bündnis und Grüße', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}), [, b] = await ruf(null, 'neu', {});
  const [, g] = await ruf(a, 'gruende', { name: 'Nordlicht', ich: 'Leif' });
  await ruf(b, 'trete', { id: g.id, ich: 'Mia' }); await ruf(b, 'beitrag', { id: g.id, wert: 77, ich: 'Mia' });
  assert.equal((await ruf(a, 'buendnisse'))[1][0].mitglieder[b.id].wert, 77);
  await ruf(a, 'verlasse', {}); await ruf(b, 'verlasse', {}); assert.equal((await ruf(a, 'buendnisse'))[1].length, 0);
  await ruf(a, 'gruss', { an: b.id, text: 'Tolles Büro!', name: 'Leif' });
  assert.equal((await ruf(b, 'post'))[1][0].text, 'Tolles Büro!'); assert.equal((await ruf(b, 'post'))[1].length, 0);
});

test('Verdrahtung: Bindung, Migration, Export und Spielseite', () => {
  const w = lies('wrangler.jsonc'), i = lies('src/worker.js'), s = lies('public/aitycoon/index.html');
  assert.match(w, /"name": "AITYCOON", "class_name": "AiTycoonWelt"/); assert.match(w, /"new_sqlite_classes": \["AiTycoonWelt"\]/);
  assert.match(i, /export \{ AiTycoonWelt \} from '\.\/aitycoon\.js'/); assert.match(i, /aitycoonWeiche\(request, env\)/);
  assert.ok(s.indexOf('lgh-vorlade.js') < s.indexOf('haupt.js')); assert.match(s, /\/api\/aitycoon\//);
  assert.doesNotMatch(s, /https:\/\/(cdn|fonts)\./); // alles liegt im Hub, nichts wird von fremden Servern geladen
});

/* ---------- eine Welt für alle ---------- */
class Leitung { constructor(env) { this.raus = []; this.env = env; env.leitungen.push(this); } send(t) { this.raus.push(JSON.parse(t)); } close() { this.zu = 1; } serializeAttachment(a) { this.a = structuredClone(a); } deserializeAttachment() { return this.a ? structuredClone(this.a) : null; } sag(o) { this.env.welt.webSocketMessage(this, JSON.stringify(o)); } von(t) { return this.raus.filter((m) => m.t === t); } }

test('Welt: Computer-Firmen bringen Modelle heraus, werden stärker und bleiben in Reichweite der besten Spielerfirma', () => {
  const w = neueWelt(); weiter(w, 300); assert.ok(w.riv.offenai.p > 1000); assert.equal(w.riv.tiefsuche.p, 0); const vor = w.riv.offenai.p; w.best = 1648; w.bestTag = 300; weiter(w, 900);
  assert.ok(w.riv.offenai.p > vor); for (const r of RIVALEN) assert.ok(w.riv[r.id].p <= 1648 + 160); assert.equal(Math.floor(w.tag), 900); assert.equal(w.preis.jahr, 2); assert.ok(w.news.length <= 40); assert.equal(weiter(w, 500).length, 0); assert.equal(Math.floor(w.tag), 900);
});
test('Welt: erfundene Zahlen machen die Computer-Firmen nicht unbesiegbar', () => { assert.ok(glaubhaft(99999, 300) < 2200); assert.equal(glaubhaft(1500, 900), 1500); });
test('Firmenanteile: höchstens 20 Pakete, Mehrheit bestimmt mit, alte Übernahmen bleiben Eigentum', () => {
  const w = neueWelt(); weiter(w, 700); const a = { id: 'a', name: 'A', best: 1500 }, b = { id: 'b', name: 'B', best: 1500 }, q = w.riv.offenai, kauf = (f, n, id = 'offenai') => aktion(w, { a: 'anteil', id, n }, f);
  assert.equal(kauf(a, 3), null); assert.equal(kauf(a, -1), null); assert.equal(kauf({ ...a, best: 900 }, 1), null); for (let i = 0; i < 5; i++) assert.ok(kauf(a, 2)); assert.deepEqual(q.ant, [['a', 'A', 10]]); assert.equal(aktion(w, { a: 'fokus', id: 'offenai', art: 'code' }, a), null); // genau die Hälfte reicht nicht
  assert.equal(kauf(a, 1)[2], 'mehrheit'); assert.equal(w.news[0].art, 'mehrheit'); assert.ok(aktion(w, { a: 'fokus', id: 'offenai', art: 'code' }, a)); assert.equal(q.fokus, 'code'); assert.equal(aktion(w, { a: 'fokus', id: 'offenai', art: 'quatsch' }, a), null); assert.equal(aktion(w, { a: 'schub', id: 'offenai' }, b), null); assert.ok(aktion(w, { a: 'schub', id: 'offenai' }, a)); assert.equal(q.schub, 30);
  for (let i = 0; i < 4; i++) assert.ok(kauf(b, 2)); assert.equal(kauf(b, 2), null); assert.ok(kauf(b, 1)); assert.equal(q.ant.reduce((s, x) => s + x[2], 0), 20); weiter(w, w.tag + 120); assert.equal(q.schub, undefined); assert.ok(q.p > 0 && q.ant.length === 2); assert.ok(kauf(a, -2)); assert.equal(q.fokus, undefined);
  assert.deepEqual(ohneAnteile(w, (x) => x === 'b'), ['offenai']); assert.deepEqual(q.ant, [['a', 'A', 9]]);
  const alt = neueWelt(); weiter(alt, 900); Object.assign(alt.riv.gugel, { p: 0, chef: 'x', chefName: 'X', weg: 880, naechst: 1216 }); ergaenze(alt); assert.deepEqual(alt.riv.gugel.ant, [['x', 'X', 20]]); assert.ok(alt.riv.gugel.p >= 1000 && alt.riv.gugel.chef === undefined);
});
test('Firmenanteile im Spiel: Preis steigt mit jedem Paket, Kaufen und Verkaufen bringt keinen Gewinn', () => {
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), s = k.s, w = neueWelt(); weiter(w, 900); s.tag = 900; s.best = 1500; k.weltStand({ tag: w.tag, riv: w.riv }, 'ich1'); s.geld = 1e12; assert.equal(k.anteilGrund('gugel'), 'Erst „Beteiligungen“ erforschen'); s.fertig.beteiligung = 1; k.eff();
  assert.ok(k.anteilPreis('gugel', 2) > k.anteilPreis('gugel') * 2); const geld = s.geld; assert.ok(k.handleAnteil('gugel', 2)); assert.ok(k.anteilGrund('gugel').startsWith('Die nächsten Anteile')); assert.ok(k.dividende() > 0); assert.ok(k.handleAnteil('gugel', -2)); assert.ok(s.geld < geld); assert.equal(k.meinAnteil('gugel'), 0);
  s.rivalen.gugel.ant = [['ich1', 'Arven', 10]]; s.anteilTag = {}; assert.ok(k.anteilGrund('gugel').includes('Übernahmen')); s.fertig.uebernahme = 1; k.eff(); const leute = s.bewerber.length, vor = k.anteile('alltag').find((e) => e.id === 'gugel').a; assert.ok(k.handleAnteil('gugel', 1)); assert.equal(k.besitzer('gugel').ich, true); assert.equal(s.bewerber.length, leute + 6); assert.ok(k.anteile('alltag').find((e) => e.id === 'gugel').a < vor);
});
test('Späte Phase: Universitäten kosten nur, was locker drin ist, Grundlagenforschung hat drei Richtungen', () => {
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), s = k.s; s.unis = 16; s.geld = 1e6; assert.ok(k.uniStufe() < 4 && k.uniPreis() * 1.3 <= s.geld); assert.ok(k.uniPreis(16) > 1e11); s.geld = 1e13; assert.equal(k.uniTempo(), 1 + .12 * 16); s.geld = -5; assert.equal(k.uniPreis(), 0);
  for (const f in FORSCHUNG) s.fertig[f] = 1; s.forscht = null; s.schlange = []; k.eff(); const vor = k.e.trainTempo, alg = k.e.alg; s.endlosWahl = 'tempo'; k.forsche(k.endlosKosten() + 1); assert.equal(s.endlos, 1); assert.ok(k.e.trainTempo > vor && k.e.alg === alg); s.endlosWahl = 'klug'; k.forsche(k.endlosKosten() + 1); assert.equal(k.e.alg, alg + 12); assert.deepEqual(s.endlosN, { klug: 1, sparsam: 0, tempo: 1 });
});
test('Firmenanteile über den Server: alle sehen sie, wer neu anfängt, gibt sie zurück', async () => {
  const env = umgebung(), ruf = macher(env), neu = async () => (await ruf(null, 'neu', {}))[1], a = await neu(), b = await neu(); for (const [q, n] of [[a, 'A'], [b, 'B']]) await ruf(q, 'karte', { karte: { name: n, best: 1500, modell: n + ' 1', tag: 800 }, grundriss: null });
  const [st, r] = await ruf(a, 'aktion', { a: 'anteil', id: 'offenai', n: 2 }); assert.equal(st, 200); assert.deepEqual(r.ant, [[a.id, 'A', 2]]); assert.equal((await ruf(a, 'aktion', { a: 'anteil', id: 'offenai', n: 2 }))[0], 429); assert.equal((await ruf(b, 'aktion', { a: 'anteil', id: 'offenai', n: 1 }))[0], 200); assert.equal((await ruf(b, 'aktion', { a: 'anteil', id: 'offenai', n: -1 }))[0], 200);
  assert.deepEqual((await ruf(b, 'welt', {}))[1].riv.offenai.ant, [[a.id, 'A', 2]]); await ruf(a, 'karte', { karte: { name: 'A2', tag: 3 }, grundriss: null }); assert.equal((await ruf(b, 'welt', {}))[1].riv.offenai.ant, undefined);
});
test('Live: alle sehen denselben Stand, der Kalender folgt der schnellsten Firma und nicht der Summe', async () => {
  const env = umgebung(), ruf = macher(env), [, a] = await ruf(null, 'neu', {}), [, b] = await ruf(null, 'neu', {}), A = new Leitung(env), B = new Leitung(env);
  A.sag({ t: 'puls', tag: 5 }); assert.equal(A.raus.length, 0); // ohne Anmeldung passiert nichts
  A.sag({ t: 'ich', ...a }); B.sag({ t: 'ich', ...b }); assert.deepEqual(A.von('welt')[0].riv, B.von('welt')[0].riv); assert.deepEqual(A.von('da')[0], { t: 'da', id: b.id, an: 1 });
  const falsch = new Leitung(env); falsch.sag({ t: 'ich', id: a.id, schluessel: 'x' }); assert.ok(falsch.zu);
  A.sag({ t: 'puls', tag: 100 }); B.sag({ t: 'puls', tag: 3 }); const t0 = env.welt.w.tag;
  for (let i = 1; i <= 4; i++) { A.sag({ t: 'puls', tag: 100 + i * 3 }); B.sag({ t: 'puls', tag: 3 + i * 3 }); } assert.ok(Math.abs(env.welt.w.tag - t0 - 12) < 3.1, String(env.welt.w.tag)); assert.ok(B.von('zeit').length > 0);
  A.sag({ t: 'puls', tag: 5000 }); assert.ok(env.welt.w.tag < t0 + 30); // Zeitsprünge zählen nicht
  env.welt.vor(200); const r = A.von('rivale'); assert.ok(r.length > 0); assert.deepEqual(r, B.von('rivale')); assert.equal(r.at(-1).n.wer, RIVALEN.find((x) => x.id === r.at(-1).id).name);
  await ruf(a, 'karte', { karte: { name: 'Arven', best: 1200, modell: 'Skip 3', tag: 300, tut: ['trainiert Skip 4', .5], jahr: ['Skip 3', 1200] }, grundriss: { stufe: 1, arbeit: [[0, 'Geheim', .5]] } }); const f = B.von('firma')[0]; assert.equal(f.f.name, 'Arven'); assert.equal(f.plan, 1); assert.equal(f.f.tut, undefined); assert.deepEqual((await ruf(b, 'grundriss?id=' + a.id))[1], { stufe: 1 }); assert.ok(!JSON.stringify((await ruf(b, 'firmen'))[1]).includes('trainiert')); // woran jemand arbeitet, bleibt geheim
  await ruf(a, 'karte', { karte: { name: 'Arven', best: 1200, modell: 'Skip Ultra', tag: 301 }, grundriss: { stufe: 1 } }); assert.equal(B.von('firma').at(-1).f.modell, 'Skip Ultra'); assert.equal((B.von('firma').at(-1).n || []).length, 0); // umbenennen ist keine Neuigkeit
  assert.equal(f.n[0].art, 'neu'); assert.equal(A.von('firma').length, 0);
  await ruf(a, 'karte', { karte: { name: 'Arven', best: 1300, modell: 'Skip 4', tag: 310 }, grundriss: { stufe: 1 } }); assert.equal(B.von('firma').at(-1).plan, 0); assert.equal(B.von('firma').at(-1).n[0].was, 'Skip 4');
  B.sag({ t: 'besuch', id: a.id }); assert.equal(A.von('gast')[0].id, b.id); await ruf(b, 'gruss', { an: a.id, text: 'Hallo', name: 'Mia' }); assert.equal(A.von('neues').at(-1).was, 'post');
  assert.equal((await ruf(a, 'aktion', { a: 'anteil', id: 'offenai', n: 2 }))[0], 200); assert.deepEqual(B.von('rivale').at(-1).q.ant, [[a.id, 'Arven', 2]]); assert.equal((await ruf(a, 'aktion', { a: 'kauf', id: 'antropisch' }))[0], 400); assert.equal((await ruf(b, 'aktion', { a: 'kopf', id: 'x' }))[0], 400);
  B.zu = 1; env.welt.webSocketClose(B); assert.deepEqual(A.von('da').at(-1), { t: 'da', id: b.id, an: 0 });
  const neu = new AiTycoonWelt({ storage: { sql: env.sql }, getWebSockets: () => [] }, {}); assert.equal(neu.w.riv.offenai.ant[0][1], 'Arven'); // übersteht einen Neustart
});
test('Modellarten: jede Art kommt mit Name und Punkten an, Unbekanntes nicht', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}); await ruf(a, 'karte', { karte: { name: 'Arven', best: 1300, modell: 'Skip 3', tag: 90, arten: { chat: ['Skip 3', 1300], bild: ['Skip Bild 1<script>', 1210], zauber: ['X', 9] }, felder: { wissen: 1310, kunst: 1220, quatsch: 5 } }, grundriss: { stufe: 1 } });
  const f = (await ruf(a, 'firmen'))[1][0]; assert.deepEqual(Object.keys(f.arten), ['chat', 'bild']); assert.equal(f.arten.chat[1], 1300); assert.equal(f.arten.bild[1], 1210); assert.deepEqual(f.felder, { wissen: 1310, kunst: 1220 });
});
test('Bestenliste: alle Modellreihen einer Firma kommen an, begrenzt und gesäubert', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}); await ruf(a, 'karte', { karte: { name: 'Arven', best: 1300, modell: 'Opus 5', tag: 90, arten: { chat: ['Opus 5', 1300] }, reihen: { chat: [['Opus 5', 1300], ['Sonnet 5', 1260], ['Leer', 0], 7, ['A', 1], ['B', 2]], bild: 'x', zauber: [['X', 9]] } }, grundriss: { stufe: 1 } });
  assert.deepEqual((await ruf(a, 'firmen'))[1][0].reihen, { chat: [['Opus 5', 1300], ['Sonnet 5', 1260], ['A', 1]] });
  const w = neueWelt(); weiter(w, 400); assert.ok(w.riv.offenai.vp > 0 && w.riv.offenai.vp < w.riv.offenai.p);
});
test('Modellnamen: die Nummer zählt dort weiter, wo sie steht', () => {
  for (const [alt, neu, da = []] of [['GPT-1 Astra', 'GPT-2 Astra'], ['Opus 5', 'Opus 6'], ['Opus 5.1', 'Opus 5.2'], ['Opus 5.9', 'Opus 6'], ['GPT-3.5', 'GPT-4', ['GPT-3']], ['Astra', 'Astra 2'], ['Astra 2 Pro', 'Astra 3 Pro'], ['Astra II', 'Astra III'], ['Kino 3D', 'Kino 3D 2'], ['Funke Bild 2', 'Funke Bild 3'], ['Opus 5', 'Opus 7', ['Opus 6']]]) assert.equal(nachfolger(alt, [alt, ...da]), neu);
  assert.equal(linie('Opus 5.1'), linie('Opus 5')); assert.notEqual(linie('Opus 5'), linie('Sonnet 5')); assert.equal(erster('GPT-1 Astra', 'Bild'), 'GPT-1 Astra Bild'); assert.equal(erster('Funke', 'Bild'), 'Funke Bild 1');
  const s = { modell: 'GPT-1 Astra', modelle: [{ id: 1, name: 'GPT-1 Astra' }, { id: 2, name: 'GPT-1 Astra 2' }, { id: 3, name: 'GPT-1 Astra Bild 1' }], projekte: [{ id: 4, name: 'Opus 2' }] }; bessereNamen(s); assert.deepEqual([...s.modelle, ...s.projekte].map((m) => m.name), ['GPT-1 Astra', 'GPT-2 Astra', 'GPT-1 Astra Bild', 'Opus 2']);
});
test('Training: läuft, bis man es stoppt, jede Verdopplung bringt weniger, sobald die Daten ausgehen', () => {
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }); k.s.geld = 1e8; const e = k.entwurf('chat'); k.schliesseLuecke(e); const p = k.starte(e).projekt; p.phase = 'training'; p.endlos = 1;
  p.gerechnet = p.b.rechnen; const a = k.jetzt(p).gesamt, F = k.frisch(p); p.gerechnet *= 3; const b = k.jetzt(p).gesamt; p.gerechnet *= 12; const c = k.jetzt(p).gesamt; assert.ok(b > a && F >= 1); assert.ok(c - b < b - a + 40); for (let i = 0; i < 3; i++) k.tagVor(); assert.equal(p.phase, 'training'); delete p.absturz; assert.ok(k.stoppe(p.id)); assert.equal(p.phase, 'fertig');
  assert.ok(p.schule.length > 0 && p.schule.length <= k.lehrPlaetze(p)); const vor = k.jetzt(p).gesamt; while (p.schule.length) k.uebe(p, k.lehrAufwand(p, p.schule[0])); assert.ok(k.jetzt(p).gesamt > vor); assert.equal(k.lehreDazu(p.id, 'belohnung'), false);
  const m = k.veroeffentliche(p.id); assert.ok(m.plan); const u = k.starteUpdate(m.id); assert.equal(u.name, m.name + '.1'); assert.equal(k.updateGrund(m), 'Läuft schon'); assert.equal(k.lehrPlaetze(u), k.lehrPlaetze(p) + 2); k.veroeffentliche(u.id); assert.equal(k.naechsterName('chat'), 'Skip 2');
});
test('Kein Sci-Fi: die Technik endet bei dem, was es bis etwa 2028 gibt', () => { const l = [RACKS, STROM, PARKS, BAUTEN, ZIELE, ...[FORSCHUNG, TECHNIK, KAMPAGNEN].map((o) => Object.values(o))].flat().filter(Boolean).flatMap((q) => [q.name, q.titel, q.text]).join(' | '); assert.deepEqual(l.match(/Quant\w*|\bFusion\w*|Weltraum\w*|\bMond\b|Lichtrechner|allgemeine KI|Traum\w*|Gehirngröße/gi), null); });
test('Räume: lassen sich vergrößern, Möbel und Wege bleiben heil', () => {
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), r = k.s.raeume[0], geld = (k.s.geld = 50000), leute = k.s.leute.length;
  const wo = [[0, 0, 1, 0], [0, 0, 0, 1], [-1, 0, 1, 0], [0, -1, 0, 1]].map(([x, z, w, h]) => [r.x + x, r.z + z, r.w + w, r.h + h]).find((q) => !k.kannRaumGroesse(r.id, ...q).grund); assert.ok(wo);
  assert.ok(k.aendereRaum(r.id, ...wo).raum); assert.deepEqual([r.x, r.z, r.w, r.h], wo); assert.ok(k.s.geld < geld); assert.equal(k.s.leute.filter((l) => l.platz).length, leute); assert.ok(k.kannRaumGroesse(r.id, r.x, r.z, 1, 1).grund); assert.ok(k.kannRaumGroesse(r.id, -3, 0, 9, 9).grund);
});
test('Standorte: Büro im Ausland öffnet einen Markt, die Halle rechnet mit eigenem Strom', () => {
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), s = k.s; assert.equal(k.ortGrund('paris'), 'Erst „Büro im Ausland“ erforschen'); s.geld = 5e8; for (const f of ['ausland', 'rechenhalle', 'support', 'marketing', 'rack2', 'rack3', 'strom1', 'strom2']) s.fertig[f] = 1; k.eff(); assert.equal(k.standorteMax(), 3);
  const zuHause = s.raeume.length, o = k.eroeffne('paris', true); assert.ok(o && k.hier === 0); assert.equal(k.sicht.raeume.length, zuHause); assert.ok(s.raeume.some((r) => r.o === o.id && r.typ === 'support')); assert.equal(k.ortGrund('paris'), 'Gehört dir schon');
  for (let i = 0; i < 6; i++) { const m = k.mensch(['helfen', 'werben', 'daten'][i % 3], 60); s.bewerber.push(m); k.stelleEin(m.id); } const markt = k.weltFaktor('alltag'); for (let i = 0; i < 90; i++) { k.tagVor(); s.ereignis = null; } assert.ok(s.regionen.europa > .1); assert.ok(k.weltFaktor('alltag') > markt);
  const vor = k.rechen().eigen, h = k.eroeffne('lahti', true), r = k.rechen(), q = r.orte.find((x) => x.o === h.id); assert.ok(r.eigen > vor + 50 && q.racks > 50); assert.ok(q.kw <= q.max); assert.equal(r.kwSoll, r.orte[0].kw); // zu Hause zählt nur der eigene Anschluss
  assert.ok(k.geheZu(h.id)); assert.equal(k.plan.w, GEBAEUDE[6].w); assert.ok(k.vergroessere()); assert.equal(h.stufe, 7); assert.ok(k.geheZu(0)); assert.equal(k.plan.w, GEBAEUDE[s.stufe].w); const geld = s.geld; assert.ok(k.schliesseOrt(h.id)); assert.ok(s.geld > geld); assert.ok(!s.raeume.some((x) => x.o === h.id));
  const neu = new Spiel(JSON.parse(JSON.stringify(s))); assert.equal(neu.hier, 0); assert.equal(neu.sicht.raeume.length, zuHause);
});
test('Weltkarte: jeder Ort liegt an Land in seiner Region', () => {
  for (const o of ORTE) { const [x, y] = punkt(...o.wo), nah = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) nah.push(KARTE[Math.floor(y) + j]?.[Math.floor(x) + i]); assert.ok(o.region ? nah.includes(REGIONEN[o.region].b) : nah.some((b) => b && b !== '.'), o.name); } assert.ok(KARTE.every((z) => z.length <= KB));
});
test('Standorte der anderen kommen sauber an', async () => {
  const env = umgebung(), ruf = macher(env), a = (await ruf(null, 'neu', {}))[1]; await ruf(a, 'karte', { karte: { name: 'A', tag: 5, orte: ['paris', '<b>', 7, 'lahti'] }, grundriss: null }); assert.deepEqual((await ruf(a, 'firmen'))[1][0].orte, ['paris', 'lahti']);
});
test('Welt: neue Computer-Firmen ziehen auch in eine laufende Welt ein', () => {
  const w = neueWelt(); weiter(w, 700); delete w.riv.elfenlaut; delete w.riv.laufsteg; ergaenze(w); assert.ok(w.riv.elfenlaut.naechst > 700); weiter(w, 2400); assert.ok(w.riv.elfenlaut.p > 1000 && w.riv.laufsteg.p > 1000);
});
test('Stadt: jede Firma behält ihren Platz, egal wer zuletzt gespielt hat', async () => {
  const env = umgebung(), ruf = macher(env), k = (name) => ({ karte: { name, best: 1000, modell: name + ' 1', tag: 5 }, grundriss: { stufe: 1 } }), neu = async () => (await ruf(null, 'neu', {}))[1], a = await neu(), b = await neu(), c = await neu();
  assert.equal((await ruf(a, 'welt', {}))[1].platz, 0); assert.equal((await ruf(a, 'karte', k('A')))[1].platz, 0); assert.equal((await ruf(b, 'welt', {}))[1].platz, 1); assert.equal((await ruf(b, 'karte', k('B')))[1].platz, 1); assert.equal((await ruf(c, 'karte', k('C')))[1].platz, 2);
  for (const q of [c, a, b, a]) await ruf(q, 'karte', k('X')); const wo = async (q) => Object.fromEntries((await ruf(q, 'firmen'))[1].map((f) => [f.id, f.platz])); assert.deepEqual(await wo(a), { [a.id]: 0, [b.id]: 1, [c.id]: 2 }); assert.deepEqual(await wo(c), await wo(a));
  env.sql.exec('UPDATE firmen SET zeit=? WHERE id=?', Date.now() - 61 * 864e5, b.id); const d = await neu(); assert.equal((await ruf(d, 'karte', k('D')))[1].platz, 1); assert.equal((await ruf(b, 'karte', k('B')))[1].platz, 3); // lange weg: Platz wird frei, beim Wiederkommen gibt es einen neuen
  env.sql.exec('UPDATE firmen SET platz=NULL WHERE platz>=?', 0); new AiTycoonWelt({ storage: { sql: env.sql }, getWebSockets: () => [] }, {}); assert.deepEqual(await wo(a), { [a.id]: 0, [b.id]: 1, [c.id]: 2, [d.id]: 3 }); // Firmen von früher bekommen ihren Platz nach dem Alter
});
test('Live: Verbindung nur von den eigenen Seiten', async () => { const env = umgebung(); assert.equal((await aitycoonWeiche(new Request('https://hub.leifps.de/api/aitycoon/live', { headers: { upgrade: 'websocket', origin: 'https://boese.example' } }), env)).status, 403); });
test('Einrichten: das ganze Gebäude auf einmal, jeder Raum ist erreichbar und niemand verliert seinen Platz', () => {
  for (const g of GEBAEUDE.filter((q) => !q.halle)) { const l = streifen(g.w, g.h); assert.ok(l.every((q) => q.x >= 0 && q.z >= 0 && q.x + q.w <= g.w && q.z + q.h <= g.h && q.h >= 4 && q.w >= 6), g.name); }
  for (const art of ['voll', 'neu']) for (const zweck in ZWECKE) {
    const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), s = k.s; for (const f of ['prueflabor', 'support', 'marketing', 'schulung', 'rack2', 'rack3', 'ergonomie']) s.fertig[f] = 1; k.eff(); s.geld = 5e7; k.vergroessere(); k.vergroessere(); s.geld = 3e6; const leute = s.leute.length, p = plane(k, { art, zweck, teil: .5 });
    assert.ok(p.ok && !p.leer); assert.equal(s.raeume.length, 1); assert.ok(p.kosten > 0 && p.kosten <= p.budget); assert.ok(setzeUm(k, p)); assert.equal(s.geld, 3e6 - p.kosten); assert.ok(s.raeume.length > 6 && s.raeume.some((r) => r.typ === 'wc') && s.raeume.some((r) => r.typ === 'rechen')); assert.equal(s.leute.filter((l) => l.platz).length, leute);
    const P = k.plan, w = P.flut(P.eingang.x, P.eingang.z); for (const r of s.raeume) { assert.ok(P.raumBegehbar(r), r.typ); const t = r.tuer, [x, z] = [[0, -1], [1, 0], [0, 1], [-1, 0]][t.s]; assert.ok(w[P.i(t.x + x, t.z + z)] >= 0, r.typ + ' hat keinen Weg'); } assert.equal(new Set(s.moebel.map((m) => m.id)).size, s.moebel.length); for (let i = 0; i < 20; i++) { k.tagVor(); s.ereignis = null; }
  }
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }); k.s.geld = 1e6; setzeUm(k, plane(k, { art: 'neu', zweck: 'forschung', teil: .6 })); for (let i = 0; i < 9; i++) k.s.bewerber.push(k.mensch('forschen', 50)); const { l } = k.besetzung(); assert.ok(l.length > 1); assert.equal(k.besetze(), l.length); assert.ok(k.s.leute.every((q) => q.platz));
});
test('Benchmarks: echte Tests, die Kurven passen zur Wirklichkeit und werden mit der Zeit geknackt', () => {
  const t = Object.values(TESTS), w = (id, j) => ergebnis(TESTS[id], 1115 + 215 * Math.pow(j, .6)); assert.ok(t.length >= 50); assert.equal(new Set(t.map((q) => q.name)).size, t.length); for (const q of t) for (let p = 900; p < 3600; p += 90) assert.ok(ergebnis(q, p + 90) >= ergebnis(q, p), q.name);
  assert.ok(w('mmlu', .5) < 65 && w('mmlu', 3) > 85); assert.ok(w('swe', 4) > 20 && w('swe', 4) < 45); assert.ok(w('hle', 10) > 12 && w('hle', 10) < 30 && w('hle', 20) > 65 && w('hle', 20) < 85); assert.ok(w('metr', 20) > 30 && w('metr', 20) < 50); for (const q of t) assert.ok(ergebnis(q, 2770) > ergebnis(q, 1300)); // Stand Ende 2026 liegt etwa bei Jahr 20
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), s = k.s; s.geld = 1e8; assert.ok(!s.tests.hle); for (const r of RIVALEN) Object.assign(s.rivalen[r.id], { p: 2300, v: 9, name: r.modell + ' 5', ab: 1, naechst: 1e9 }); s.tag = 336 * 15; testWoche(k, 1); assert.ok(s.tests.hle !== undefined && s.testVoll.gsm8k !== undefined && erschienen(k, 'chat').length > 8);
});
test('Benchmarks: Folie, Weltrekord und wer für die Tests lernt, fliegt auf', () => {
  const k = Spiel.neu({ name: 'Arven', farbe: '#ff5a2a', modell: 'Skip' }), s = k.s; s.geld = 1e8; for (const f of ['vortraining', 'lernrate', 'groesse1', 'groesse2']) s.fertig[f] = 1; k.eff(); Object.assign(s.rivalen.offenai, { p: 1150, v: 2, name: 'GePeTe 1.5', ab: 1, naechst: 1e9 }); testWoche(k, 1);
  const e = k.entwurf('chat'); k.schliesseLuecke(e); const p = k.starte(e).projekt; p.phase = 'training'; p.gerechnet = p.b.rechnen; k.trainingEnde(p); p.fein = 1; p.fehlerWeg = p.fehlerDa; p.lehre = [{ l: 'aufTests' }]; p.schule = [];
  const v = k.vorschau(p, 1), q = eintrag({ name: p.name, art: 'chat', gesamt: v.gesamt, felder: v.felder }), ids = folieVomTeam(k, q); assert.ok(ids.length); assert.ok(folienWirkung(k, q, { ids }).hype > 0); assert.equal(folienWirkung(k, q, { ids, schnitt: true }).chance > 0, true); assert.equal(folienWirkung(k, q, { ids: [] }).hype, 0);
  const m = k.veroeffentliche(p.id, { art: 'live', folie: { ids } }); assert.ok(m.testplus > 40 && m.rekorde.length > 0 && m.folie.ids.length); assert.ok(s.statistik.rekorde > 0); const t = passend(k, 'chat', m.gesamt)[0], hoch = wertVon(t, eintrag(m)); s.nachpruef = [[m.id, s.tag, 1]]; const vt = s.vertrauen; k.nachpruefen(); assert.ok(!m.testplus && m.entlarvt !== undefined && s.vertrauen < vt); assert.ok(wertVon(t, eintrag(m)) < hoch); assert.equal(s.nachpruef.length, 0);
  assert.equal(k.meineReihen().chat[0][2].length, 3); k.mitspieler = [{ id: 'x', name: 'Mia', farbe: '#112233', reihen: { chat: [['Mio 1', 1300, [1320, 1290, 1280]]] } }]; assert.ok(feldListe(k, 'chat').some((x) => x.n === 'Mio 1' && x.f));
});
test('Disziplinen der eigenen Modelle kommen beim Server an', async () => {
  const env = umgebung(), ruf = macher(env), a = (await ruf(null, 'neu', {}))[1]; await ruf(a, 'karte', { karte: { name: 'A', tag: 5, best: 1300, reihen: { chat: [['Skip 1', 1300, [1310, 1290, 'x']], ['Skip 0', 1200, [1]]] } }, grundriss: null }); assert.deepEqual((await ruf(a, 'firmen'))[1][0].reihen.chat, [['Skip 1', 1300, [1310, 1290, 0]], ['Skip 0', 1200]]);
});

test('Stockwerke: bauen, einrichten, umziehen, zusammen zählen', () => {
  const k = Spiel.neu(), s = k.s; assert.equal(k.stockMax(), 0); assert.ok(!k.baueStock()); s.geld = 1e12; k.vergroessere(); k.vergroessere();
  assert.equal(k.stockMax(), GEBAEUDE[2].stock); let n = 0; while (k.baueStock()) n++; assert.equal(n, k.stockMax()); assert.equal(s.etagen, n);
  const p = plane(k, { art: 'neu', zweck: 'gemischt', teil: .5 }, -1); assert.ok(p.ok, p.grund); assert.ok(setzeUm(k, p)); assert.ok(s.raeume.some((r) => r.o === -1)); assert.ok(setzeUm(k, plane(k, { art: 'neu', zweck: 'gemischt', teil: .5 }, -2))); assert.equal(s.raeume.filter((r) => r.typ === 'chef').length, 1); // nur ein Chefbüro im ganzen Haus
  const oben = s.raeume.filter((r) => r.o === -1).length; assert.ok(k.rechen().orte.every((q) => q.o >= 0)); k.geheZu(-1); assert.equal(k.sicht.raeume.length, oben); k.geheZu(0); assert.ok(k.vergroessere()); assert.equal(s.raeume.filter((r) => r.o === -1).length, oben);
  for (const r of s.raeume.filter((q) => !(q.o > 0))) assert.ok(r.x >= 0 && r.z >= 0 && r.x + r.w <= GEBAEUDE[s.stufe].w && r.z + r.h <= GEBAEUDE[s.stufe].h, r.typ);
  for (let i = 0; i < 60; i++) { k.tagVor(); s.ereignis = null; } assert.ok(Number.isFinite(s.geld));
});
test('Stockwerke kommen über den Server bei den anderen an, höchstens acht', async () => {
  const ruf = macher(umgebung()), [, a] = await ruf(null, 'neu', {}); await ruf(a, 'karte', { karte: { name: 'Turm', etagen: 99 }, grundriss: { stufe: 3, etagen: 3 } });
  assert.equal((await ruf(a, 'firmen'))[1][0].etagen, 8); assert.equal((await ruf(a, 'grundriss?id=' + a.id))[1].etagen, 3);
});
test('Datenblatt: echte Größenordnungen, für jede Modellart', () => {
  for (const art of ['chat', 'code', 'bild', 'ton', 'video', 'agent']) for (const groesse of [2, 40, 500, 10000]) for (const technik of [[], ['experten', 'kontext', 'diffusion', 'gehoer', 'drehbuch', 'gedaechtnis']]) { const z = datenblatt({ art, groesse, technik }, 1, 1); assert.ok(z.length >= 4); assert.doesNotMatch(JSON.stringify(z), /NaN|undefined|Infinity/); }
  assert.ok(gelernt('chat', 40, 1)[0] > 1e12 && gelernt('chat', 40, 1)[0] < 2e13); assert.ok(verlust(1100) > verlust(2400)); assert.ok(RACKS.slice(1).every((r) => r.chips > 0)); assert.ok(chips(141, 3) > 50);
});
