import test from 'node:test';
import assert from 'node:assert/strict';
import { ratenWeiche, stimmt, LIED_MS, PAUSE_MS, VORLAUF_MS } from '../src/raten.js';
import { makeD1 } from './helpers/d1.js';

test('Antworten: Tippfehler und Artikel', () => {
  assert.ok(stimmt('mariah cary', ['Mariah Carey']));
  assert.ok(stimmt('Buble', ['Michael Bublé', 'Buble']));
  assert.ok(stimmt('wham', ['Wham!']));
  assert.ok(!stimmt('sam', ['Sia']));
  assert.ok(!stimmt('', ['Sia']));
});

test('Runde zu zweit: Lösung erst nach der Runde, Punkte, Ende', async () => {
  const env = { DB: makeD1() };
  let t = 1_000_000;
  const ruf = async (id, was, mehr = {}) => (await ratenWeiche(new Request('https://x.de/api/raten', { method: 'POST', body: JSON.stringify({ raum: 'r', id, was, ...mehr }) }), env, t)).json();
  const lied = (n) => ({ ton: `https://audio-ssl.itunes.apple.com/${n}.m4a`, titel: 'T' + n, kuenstler: 'Chris Rea', namen: ['Chris Rea'] });
  await ruf('aaaaaa', 'mit', { name: 'A' });
  await ruf('bbbbbb', 'mit', { name: 'B' });
  await ruf('aaaaaa', 'start', { lieder: [lied(1), lied(2)] });
  t += VORLAUF_MS;
  let d = await ruf('aaaaaa', 'stand');
  assert.equal(d.phase, 'lied'); assert.equal(d.loesung, null);
  await ruf('bbbbbb', 'stand');
  d = await ruf('aaaaaa', 'tipp', { i: 0, text: 'chris rea' });
  assert.equal(d.spieler[0].punkte, 200); assert.equal(d.phase, 'lied');
  d = await ruf('bbbbbb', 'tipp', { i: 0, text: 'chris rea' });
  assert.equal(d.phase, 'loesung'); assert.equal(d.loesung.titel, 'T1');
  t += PAUSE_MS; d = await ruf('aaaaaa', 'stand');
  assert.equal(d.phase, 'lied'); assert.equal(d.i, 1);
  t += LIED_MS + PAUSE_MS; d = await ruf('aaaaaa', 'stand');
  assert.equal(d.phase, 'ende');
});
