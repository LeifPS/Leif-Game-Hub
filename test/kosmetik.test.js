import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/konten.js';
import { makeD1 } from './helpers/d1.js';
import { schluessel } from './helpers/schluessel.js';

async function call(env, methode, pfad, body, token) {
  const h = { 'content-type': 'application/json' };
  if (token) h.authorization = 'Bearer ' + token;
  const r = await handle(new Request('https://hub.test' + pfad, { method: methode, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }), env, Date.UTC(2026, 11, 7, 12) );
  return { status: r.status, j: await r.json() };
}
async function konto(env, name) {
  const r = await call(env, 'POST', '/api/registrieren', { name, key: await schluessel(name, 'geheim123'), geraet: 'iPhone' });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  return r.j.token;
}
const FLOCKE = { i: 'advent/schneeflocke', f: '#ffffff', b: '#335577', z: 1, r: 0 };

test('Adventskalender entfernt: Besitz von Schneeflocke und Tannenzweig bleibt, Kalender-Daten sind weg', async () => {
  const db = makeD1();
  // Datenbank mit den alten Kalender-Tabellen: Konto 1 hat Türchen 1, 2 und 5 geöffnet, Konto 2 nur Türchen 1
  await db.batch([
    db.prepare('CREATE TABLE advent_open (user_id INTEGER NOT NULL, tag INTEGER NOT NULL, opened INTEGER NOT NULL, PRIMARY KEY (user_id, tag))'),
    db.prepare('CREATE TABLE advent_score (user_id INTEGER NOT NULL, spiel TEXT NOT NULL, best INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (user_id, spiel))'),
    db.prepare('CREATE INDEX advent_score_spiel ON advent_score(spiel)'),
    db.prepare('INSERT INTO advent_open VALUES (1, 1, 100), (1, 2, 200), (1, 5, 500), (2, 1, 100)'),
    db.prepare("INSERT INTO advent_score VALUES (1, 'geschenke', 30, 100)"),
  ]);
  const env = { DB: db };
  const a = await konto(env, 'Thore'), b = await konto(env, 'Lena');

  const tabellen = (await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'advent%'").all()).results;
  assert.deepEqual(tabellen, []);

  assert.deepEqual((await call(env, 'GET', '/api/kosmetik', undefined, a)).j, { symbole: ['advent/schneeflocke'], rahmen: [{ id: 'tannenzweig', name: 'Tannenzweig' }] });
  assert.deepEqual((await call(env, 'GET', '/api/kosmetik', undefined, b)).j, { symbole: [], rahmen: [] });

  let r = await call(env, 'POST', '/api/avatar', { av: { ...FLOCKE, ra: 'tannenzweig' } }, a);
  assert.equal(r.status, 200); assert.equal(r.j.av.ra, 'tannenzweig');
  assert.equal((await call(env, 'POST', '/api/avatar', { av: { ra: 'tannenzweig' } }, a)).status, 200);   // Rahmen um den Buchstaben
  assert.equal((await call(env, 'POST', '/api/avatar', { av: FLOCKE }, b)).status, 403);
  assert.equal((await call(env, 'POST', '/api/avatar', { av: { ra: 'tannenzweig' } }, b)).status, 403);
  assert.equal((await call(env, 'POST', '/api/avatar', { av: { ra: '<x>' } }, a)).status, 400);
  assert.equal((await call(env, 'GET', '/api/advent', undefined, a)).status, 404);
});

test('Neue Datenbank ohne Kalender-Tabellen läuft normal', async () => {
  const env = { DB: makeD1() };
  const t = await konto(env, 'Leif');
  assert.deepEqual((await call(env, 'GET', '/api/kosmetik', undefined, t)).j, { symbole: [], rahmen: [] });
  const r = await call(env, 'POST', '/api/avatar', { av: { i: 'delapouite/3d-hammer', f: '#ffffff', b: '#335577', z: 1, r: 0 } }, t);
  assert.equal(r.status, 200);
});
