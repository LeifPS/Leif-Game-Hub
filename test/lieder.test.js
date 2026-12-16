import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { liederWeiche, stimmt, titelVarianten, kuenstlerVarianten, fingerabdruck, VORLAUF_MS, LOESUNG_MS, RANG_MS } from '../src/lieder.js';
import { makeD1 } from './helpers/d1.js';

test('Antworten', () => {
  assert.ok(stimmt('last chrismas', titelVarianten('Last Christmas')));
  assert.ok(stimmt('dont you', titelVarianten("Don't You (Forget About Me)")));
  assert.ok(stimmt('dont you forget about me', titelVarianten("Don't You (Forget About Me)")));
  assert.ok(stimmt('satisfaction', titelVarianten("(I Can't Get No) Satisfaction")));
  assert.ok(stimmt('u2', kuenstlerVarianten('U2')));
  assert.ok(stimmt('pink', kuenstlerVarianten('P!nk', ['Pink'])));
  assert.ok(stimmt('bruno mars', kuenstlerVarianten('Lady Gaga & Bruno Mars', [], true)));
  assert.ok(stimmt('espresso', titelVarianten('Espresso (feat. X)')));
  assert.ok(!stimmt('christmas', titelVarianten('Christmas Lights')));
  assert.equal(fingerabdruck('Hello (Remastered 2011)', 'Adele'), fingerabdruck('Hello', 'Adele'));
});

const liste = JSON.parse(readFileSync(new URL('../public/lieder/listen/weihnachten.json', import.meta.url)));
const env = { DB: makeD1(), ASSETS: { fetch: async (r) => new Response(JSON.stringify(liste)) } };
let t = 5_000_000;
const ruf = async (b) => { const r = await liederWeiche(new Request('https://lieder.leifps.de/api/lieder', { method: 'POST', body: JSON.stringify(b) }), env, t); return [r.status, await r.json()]; };
const von = (d, id) => d.spieler.find((s) => s.id === id);

test('Raum, Einstellungen, Beides-Modus, Serie, Ende', async () => {
  const [, a] = await ruf({ was: 'neu', id: 'aaaaaaaa', name: 'Leif', offen: true, farbe: 2 });
  const code = a.code;
  assert.match(code, /^[A-Z]{4}$/);
  let [st] = await ruf({ was: 'mit', code, id: 'bbbbbbbb', name: 'Tom' });
  assert.equal(st, 200);
  const raeume = await (await liederWeiche(new Request('https://x/api/lieder/raeume'), env, t)).json();
  assert.equal(raeume[0].code, code); assert.equal(raeume[0].spieler, 2);
  // nur der Gastgeber darf einstellen
  await ruf({ was: 'einstellen', code, id: 'bbbbbbbb', einst: { anzahl: 5 } });
  let [, d] = await ruf({ was: 'einstellen', code, id: 'aaaaaaaa', einst: { liste: 'weihnachten', modus: 'beides', anzahl: 5, zeit: 20 } });
  assert.equal(d.einst.anzahl, 5); assert.equal(d.einst.modus, 'beides');
  [, d] = await ruf({ was: 'vorschlag', code, id: 'aaaaaaaa' });
  assert.equal(d.kandidaten.length, 15);
  const pool = d.kandidaten.map((k) => ({ h: k.h, ton: 'https://audio-ssl.itunes.apple.com/' + k.h + '.m4a', bild: 'https://is1-ssl.mzstatic.com/x.jpg' }));
  pool.push({ h: 'falsch', ton: 'https://evil.com/x.m4a' });
  [, d] = await ruf({ was: 'start', code, id: 'aaaaaaaa', pool });
  assert.equal(d.phase, 'countdown'); assert.equal(d.anzahl, 5);
  for (let i = 0; i < 5; i++) {
    t += i === 0 ? VORLAUF_MS : LOESUNG_MS + RANG_MS;
    [, d] = await ruf({ was: 'stand', code, id: 'bbbbbbbb' });
    assert.equal(d.phase, 'lied'); assert.equal(d.loesung, null);
    // Lösung über den Fingerabdruck in der Liste nachschlagen (nur im Test)
    const ton = d.ton, l = liste.find((x) => ton.includes(fingerabdruck(x.t, x.k)));
    [, d] = await ruf({ was: 'tipp', code, id: 'aaaaaaaa', i, t: l.t, k: l.k });
    [, d] = await ruf({ was: 'tipp', code, id: 'aaaaaaaa', i, t: 'nochmal', k: '' });
    assert.equal(von(d, 'aaaaaaaa').tipp.t, l.t); if (i === 0) assert.equal(von(d, 'aaaaaaaa').punkte, 0);
    [, d] = await ruf({ was: 'stand', code, id: 'bbbbbbbb' });
    assert.equal(von(d, 'aaaaaaaa').tipp.t, '');
    [, d] = await ruf({ was: 'tipp', code, id: 'bbbbbbbb', i, t: 'keine ahnung', k: 'wer auch immer' });
    assert.equal(d.phase, 'loesung'); assert.equal(d.loesung.t, l.t);
    assert.deepEqual(von(d, 'aaaaaaaa').richtig, { t: true, k: true });
    assert.equal(von(d, 'aaaaaaaa').serie, i + 1);
  }
  t += LOESUNG_MS;
  [, d] = await ruf({ was: 'stand', code, id: 'aaaaaaaa' });
  assert.equal(d.phase, 'ende'); assert.equal(d.verlauf.length, 5);
  // 5 x 400 Punkte + Serienbonus 25+50+75+100
  assert.equal(von(d, 'aaaaaaaa').punkte, 2000 + 250); assert.equal(von(d, 'aaaaaaaa').besteSerie, 5);
  assert.equal(von(d, 'bbbbbbbb').punkte, 0);
  // nächste Runde: die gespielten Lieder kommen nicht wieder vor
  const gespielt = new Set(d.verlauf.map((x) => fingerabdruck(x.t, x.k)));
  [, d] = await ruf({ was: 'raum', code, id: 'aaaaaaaa' });
  assert.equal(d.phase, 'warten');
  [, d] = await ruf({ was: 'vorschlag', code, id: 'aaaaaaaa' });
  assert.ok(d.kandidaten.every((k) => !gespielt.has(k.h)));
});

test('Unbekannter Raum, fremde Herkunft', async () => {
  const [st] = await ruf({ was: 'mit', code: 'ZZZZ', id: 'cccccccc' });
  assert.equal(st, 404);
  const r = await liederWeiche(new Request('https://lieder.leifps.de/api/lieder', { method: 'POST', headers: { origin: 'https://boese.de' }, body: '{}' }), env, t);
  assert.equal(r.status, 403);
});

test('20 Spieler gleichzeitig: alle Tipps kommen an, Anwesenheit ohne Raum-Schreiben', async () => {
  const ids = Array.from({ length: 20 }, (_, i) => 'spieler' + String(i).padStart(3, '0'));
  const [, a] = await ruf({ was: 'neu', id: ids[0], name: 'S0' });
  const code = a.code;
  await Promise.all(ids.slice(1).map((id, i) => ruf({ was: 'mit', code, id, name: 'S' + (i + 1) })));
  let [, d] = await ruf({ was: 'stand', code, id: ids[0] });
  assert.equal(d.spieler.length, 20);
  await ruf({ was: 'einstellen', code, id: ids[0], einst: { liste: 'weihnachten', anzahl: 5 } });
  [, d] = await ruf({ was: 'vorschlag', code, id: ids[0] });
  const pool = d.kandidaten.map((k) => ({ h: k.h, ton: 'https://audio-ssl.itunes.apple.com/' + k.h + '.m4a' }));
  await ruf({ was: 'start', code, id: ids[0], pool });
  t += VORLAUF_MS;
  const v0 = (await env.DB.prepare('SELECT v FROM lieder_raeume WHERE code = ?').bind(code).first()).v;
  await ruf({ was: 'stand', code, id: ids[3] });
  t += 500; await ruf({ was: 'stand', code, id: ids[3] }); await ruf({ was: 'stand', code, id: ids[3] });
  const v1 = (await env.DB.prepare('SELECT v FROM lieder_raeume WHERE code = ?').bind(code).first()).v;
  assert.ok(v1 - v0 <= 1, 'reines Abfragen speichert den Raum nicht jedes Mal');
  const antworten = await Promise.all(ids.map((id) => ruf({ was: 'tipp', code, id, i: 0, t: 'Last Christmas', k: '' })));
  assert.ok(antworten.every(([st]) => st === 200));
  [, d] = await ruf({ was: 'stand', code, id: ids[0] });
  assert.equal(d.phase, 'loesung');
  assert.equal(d.spieler.filter((s) => s.dran).length, 20);
  const raeume = await (await liederWeiche(new Request('https://x/api/lieder/raeume'), env, t)).json();
  assert.ok(raeume.every((r) => r.code !== code), 'privater Raum steht nicht in der Liste');
});

test('Nicht abgeschickt: was beim Ablauf im Feld steht, zählt', async () => {
  const [, a] = await ruf({ was: 'neu', id: 'eeeeeeee', name: 'E' });
  const code = a.code;
  await ruf({ was: 'mit', code, id: 'ffffffff', name: 'F' });
  await ruf({ was: 'einstellen', code, id: 'eeeeeeee', einst: { liste: 'weihnachten', anzahl: 5, zeit: 20 } });
  let [, d] = await ruf({ was: 'vorschlag', code, id: 'eeeeeeee' });
  await ruf({ was: 'start', code, id: 'eeeeeeee', pool: d.kandidaten.map((k) => ({ h: k.h, ton: 'https://audio-ssl.itunes.apple.com/' + k.h + '.m4a' })) });
  t += VORLAUF_MS;
  [, d] = await ruf({ was: 'stand', code, id: 'eeeeeeee' });
  const l = liste.find((x) => d.ton.includes(fingerabdruck(x.t, x.k)));
  await ruf({ was: 'entwurf', code, id: 'eeeeeeee', runde: d.runde, i: 0, t: 'falsch', k: '' });
  await ruf({ was: 'entwurf', code, id: 'eeeeeeee', runde: d.runde, i: 0, t: l.t, k: '' });
  await ruf({ was: 'entwurf', code, id: 'ffffffff', runde: d.runde, i: 0, t: 'quatsch', k: '' });
  [, d] = await ruf({ was: 'stand', code, id: 'ffffffff' });
  assert.equal(d.phase, 'lied');
  t += 20000; t += 10;
  [, d] = await ruf({ was: 'stand', code, id: 'ffffffff' });
  assert.equal(d.phase, 'loesung');
  assert.equal(von(d, 'eeeeeeee').richtig.t, true); assert.equal(von(d, 'eeeeeeee').punkte, 100);
  assert.equal(von(d, 'ffffffff').tipp.t, 'quatsch'); assert.equal(von(d, 'ffffffff').punkte, 0);
  const z = await env.DB.prepare('SELECT stand FROM lieder_raeume WHERE code = ?').bind(code).first();
  assert.ok(!z.stand.includes('entwurf'));
});

test('Beides-Modus: nur Künstler abgeben zählt', async () => {
  const [, a] = await ruf({ was: 'neu', id: 'gggggggg', name: 'G' });
  const code = a.code;
  await ruf({ was: 'einstellen', code, id: 'gggggggg', einst: { liste: 'weihnachten', modus: 'beides', anzahl: 5 } });
  let [, d] = await ruf({ was: 'vorschlag', code, id: 'gggggggg' });
  await ruf({ was: 'start', code, id: 'gggggggg', pool: d.kandidaten.map((k) => ({ h: k.h, ton: 'https://audio-ssl.itunes.apple.com/' + k.h + '.m4a' })) });
  t += VORLAUF_MS;
  [, d] = await ruf({ was: 'stand', code, id: 'gggggggg' });
  const l = liste.find((x) => d.ton.includes(fingerabdruck(x.t, x.k)));
  [, d] = await ruf({ was: 'tipp', code, id: 'gggggggg', i: 0, t: '', k: l.k });
  assert.equal(d.phase, 'loesung');
  assert.deepEqual(von(d, 'gggggggg').richtig, { t: false, k: true });
  assert.ok(von(d, 'gggggggg').punkte >= 100);
});

test('Leinwand-Modus: Gastgeber spielt nicht mit, bleibt Gastgeber, steuert die Runde', async () => {
  const [, a] = await ruf({ was: 'neu', id: 'tafel000', beamer: true, offen: true });
  const code = a.code;
  assert.equal(a.beamer, true); assert.equal(a.spieler.length, 0);
  await ruf({ was: 'mit', code, id: 'kind0001', name: 'K1' });
  await ruf({ was: 'mit', code, id: 'kind0002', name: 'K2' });
  let [st, d] = await ruf({ was: 'stand', code, id: 'tafel000' });
  assert.equal(st, 200); assert.equal(d.spieler.length, 2); assert.equal(d.host, 'tafel000');
  [, d] = await ruf({ was: 'einstellen', code, id: 'kind0001', einst: { anzahl: 5 } });
  assert.equal(d.einst.anzahl, 10);
  await ruf({ was: 'einstellen', code, id: 'tafel000', einst: { liste: 'weihnachten', anzahl: 5 } });
  [, d] = await ruf({ was: 'vorschlag', code, id: 'tafel000' });
  [, d] = await ruf({ was: 'start', code, id: 'tafel000', pool: d.kandidaten.map((k) => ({ h: k.h, ton: 'https://audio-ssl.itunes.apple.com/' + k.h + '.m4a' })) });
  assert.equal(d.phase, 'countdown');
  t += VORLAUF_MS;
  [st, d] = await ruf({ was: 'tipp', code, id: 'tafel000', i: 0, t: 'x' });
  assert.equal(st, 200); assert.equal(d.spieler.length, 2);
  await ruf({ was: 'tipp', code, id: 'kind0001', i: 0, t: 'x' });
  [, d] = await ruf({ was: 'tipp', code, id: 'kind0002', i: 0, t: 'y' });
  assert.equal(d.phase, 'loesung');
  t += 60000;
  [, d] = await ruf({ was: 'stand', code, id: 'kind0001' });
  assert.equal(d.host, 'tafel000');
});
