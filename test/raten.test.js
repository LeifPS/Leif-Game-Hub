import test from 'node:test';
import assert from 'node:assert/strict';
import { ratenWeiche, stimmt, LIED_MS, LOESUNG_MS, RANG_MS, VORLAUF_MS } from '../src/raten.js';
import { makeD1 } from './helpers/d1.js';

test('Antworten: Tippfehler, Xmas, Anfang langer Titel', () => {
  assert.ok(stimmt('last chrismas', ['Last Christmas']));
  assert.ok(stimmt('merry christmas everybody', ['Merry Xmas Everybody']));
  assert.ok(stimmt('all i want for christmas', ['All I Want for Christmas Is You']));
  assert.ok(stimmt('feliz navidad', ['Feliz Navidad']));
  assert.ok(!stimmt('christmas', ['Christmas Lights']));
  assert.ok(!stimmt('white christmas', ['Last Christmas']));
});

test('Ein Versuch, Tipps erst nach allen sichtbar, Rangliste, Ende', async () => {
  const env = { DB: makeD1() };
  let t = 1_000_000;
  const ruf = async (id, was, mehr = {}) => (await ratenWeiche(new Request('https://x.de/api/raten', { method: 'POST', body: JSON.stringify({ raum: 'r', id, was, ...mehr }) }), env, t)).json();
  const lied = (n) => ({ ton: `https://audio-ssl.itunes.apple.com/${n}.m4a`, titel: 'Last Christmas', kuenstler: 'Wham!', namen: ['Last Christmas'] });
  const von = (d, id) => d.spieler.find((s) => s.id === id);
  await ruf('aaaaaa', 'mit', { name: 'A' });
  await ruf('bbbbbb', 'mit', { name: 'B' });
  let d = await ruf('aaaaaa', 'start', { lieder: [lied(1), lied(2)] });
  assert.equal(d.phase, 'countdown');
  t += VORLAUF_MS; await ruf('bbbbbb', 'stand');
  d = await ruf('aaaaaa', 'tipp', { i: 0, text: 'falsch' });
  d = await ruf('aaaaaa', 'tipp', { i: 0, text: 'last christmas' });
  assert.equal(von(d, 'aaaaaa').tipp, 'falsch');
  d = await ruf('bbbbbb', 'stand');
  assert.equal(d.phase, 'lied'); assert.equal(d.loesung, null); assert.equal(von(d, 'aaaaaa').tipp, '');
  d = await ruf('bbbbbb', 'tipp', { i: 0, text: 'last christmas' });
  assert.equal(d.phase, 'loesung'); assert.equal(von(d, 'aaaaaa').tipp, 'falsch');
  assert.equal(von(d, 'bbbbbb').punkte, 200); assert.equal(von(d, 'aaaaaa').punkte, 0);
  t += LOESUNG_MS; d = await ruf('aaaaaa', 'stand');
  assert.equal(d.phase, 'rang');
  t += RANG_MS; d = await ruf('aaaaaa', 'stand');
  assert.equal(d.phase, 'lied'); assert.equal(d.i, 1); assert.equal(von(d, 'bbbbbb').punkte, 200);
  t += LIED_MS + LOESUNG_MS; d = await ruf('aaaaaa', 'stand');
  assert.equal(d.phase, 'ende');
});
