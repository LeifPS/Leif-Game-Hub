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
