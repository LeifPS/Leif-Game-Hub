import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/konten.js';
import { ADVENT_START, adventTag } from '../src/advent.js';
import { makeD1 } from './helpers/d1.js';
import { schluessel } from './helpers/schluessel.js';

let uhr = ADVENT_START * 1000 - 3600 * 1000;   // 30.11., 23:00 Uhr Berliner Zeit
async function call(env, methode, pfad, body, token) {
  const h = { 'content-type': 'application/json' };
  if (token) h.authorization = 'Bearer ' + token;
  const r = await handle(new Request('https://hub.test' + pfad, { method: methode, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }), env, uhr);
  return { status: r.status, j: await r.json() };
}
async function konto(env, name) {
  const r = await call(env, 'POST', '/api/registrieren', { name, key: await schluessel(name, 'geheim123'), geraet: 'iPhone' });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  return r.j.token;
}

test('Adventstag nach Berliner Zeit', () => {
  assert.equal(adventTag(ADVENT_START - 1), 0);
  assert.equal(adventTag(ADVENT_START), 1);
  assert.equal(adventTag(ADVENT_START + 86400 - 1), 1);
  assert.equal(adventTag(ADVENT_START + 86400), 2);
  assert.equal(adventTag(ADVENT_START + 40 * 86400), 24);
});

test('Türchen öffnen: nicht zu früh, Inhalt erst nach dem Öffnen, nachholen geht', async () => {
  const env = { DB: makeD1() };
  uhr = ADVENT_START * 1000 - 3600 * 1000;
  const t = await konto(env, 'Thore');
  let r = await call(env, 'GET', '/api/advent', undefined, t);
  assert.equal(r.j.heute, 0); assert.equal(r.j.naechstes, 3600); assert.deepEqual(r.j.tueren, {});
  r = await call(env, 'POST', '/api/advent/oeffnen', { tag: 1 }, t);
  assert.equal(r.status, 403); assert.equal(r.j.fehler, 'zu_frueh');

  uhr = (ADVENT_START + 2 * 86400 + 10) * 1000;   // 3. Dezember
  r = await call(env, 'POST', '/api/advent/oeffnen', { tag: 4 }, t);
  assert.equal(r.status, 403);
  r = await call(env, 'POST', '/api/advent/oeffnen', { tag: 2 }, t);
  assert.equal(r.status, 200);
  assert.equal(r.j.heute, 3);
  assert.deepEqual(Object.keys(r.j.tueren), ['2']);
  assert.equal(r.j.tueren[2].symbol, 'advent/schneeflocke');
  r = await call(env, 'POST', '/api/advent/oeffnen', { tag: 1 }, t);   // nachholen
  assert.deepEqual(Object.keys(r.j.tueren).sort(), ['1', '2']);
  assert.equal((await call(env, 'POST', '/api/advent/oeffnen', { tag: 'x' }, t)).status, 400);
});

test('Punkte und Rangliste nur mit Freunden', async () => {
  const env = { DB: makeD1() };
  uhr = (ADVENT_START + 10) * 1000;
  const a = await konto(env, 'Leif'), b = await konto(env, 'Thore'), c = await konto(env, 'Fremd');
  // noch nicht geöffnet: keine Punkte
  assert.equal((await call(env, 'POST', '/api/advent/punkte', { spiel: 'geschenke', punkte: 10 }, a)).status, 403);
  for (const t of [a, b, c]) await call(env, 'POST', '/api/advent/oeffnen', { tag: 1 }, t);
  assert.equal((await call(env, 'POST', '/api/advent/punkte', { spiel: 'geschenke', punkte: 10 }, a)).j.rekord, true);
  let r = await call(env, 'POST', '/api/advent/punkte', { spiel: 'geschenke', punkte: 5 }, a);
  assert.equal(r.j.rekord, false); assert.equal(r.j.best, 10);
  await call(env, 'POST', '/api/advent/punkte', { spiel: 'geschenke', punkte: 30 }, b);
  await call(env, 'POST', '/api/advent/punkte', { spiel: 'geschenke', punkte: 99 }, c);
  assert.equal((await call(env, 'POST', '/api/advent/punkte', { spiel: 'memory', punkte: 5 }, a)).status, 403);
  assert.equal((await call(env, 'POST', '/api/advent/punkte', { spiel: 'geschenke', punkte: -1 }, a)).status, 400);
  // Freundschaft Leif–Thore
  assert.equal((await call(env, 'POST', '/api/freunde/anfrage', { name: 'Thore' }, a)).status, 200);
  assert.equal((await call(env, 'POST', '/api/freunde/annehmen', { name: 'Leif' }, b)).status, 200);
  r = await call(env, 'GET', '/api/advent/rangliste/geschenke', undefined, a);
  assert.deepEqual(r.j.liste.map((x) => [x.name, x.punkte, x.ich]), [['Thore', 30, false], ['Leif', 10, true]]);
});

test('Adventssymbol nur mit geöffnetem Türchen', async () => {
  const env = { DB: makeD1() };
  uhr = (ADVENT_START + 86400 + 10) * 1000;
  const t = await konto(env, 'Leif');
  const av = { i: 'advent/schneeflocke', f: '#ffffff', b: '#335577', z: 1, r: 0 };
  assert.equal((await call(env, 'POST', '/api/avatar', { av }, t)).status, 403);
  await call(env, 'POST', '/api/advent/oeffnen', { tag: 2 }, t);
  const r = await call(env, 'POST', '/api/avatar', { av }, t);
  assert.equal(r.status, 200); assert.equal(r.j.av.i, 'advent/schneeflocke');
});

test('Profilrahmen nur mit geöffnetem Türchen, auch ohne Symbol', async () => {
  const env = { DB: makeD1() };
  uhr = (ADVENT_START + 4 * 86400 + 10) * 1000;   // 5. Dezember
  const t = await konto(env, 'Leif');
  assert.equal((await call(env, 'POST', '/api/avatar', { av: { ra: 'tannenzweig' } }, t)).status, 403);
  await call(env, 'POST', '/api/advent/oeffnen', { tag: 5 }, t);
  let r = await call(env, 'POST', '/api/avatar', { av: { ra: 'tannenzweig' } }, t);
  assert.equal(r.status, 200); assert.deepEqual(r.j.av, { ra: 'tannenzweig' });
  r = await call(env, 'POST', '/api/avatar', { av: { i: 'advent/schneeflocke', f: '#ffffff', b: '#335577', z: 1, r: 0, ra: 'tannenzweig' } }, t);
  assert.equal(r.status, 403);   // Schneeflocke (Türchen 2) noch nicht geöffnet
  await call(env, 'POST', '/api/advent/oeffnen', { tag: 2 }, t);
  r = await call(env, 'POST', '/api/avatar', { av: { i: 'advent/schneeflocke', f: '#ffffff', b: '#335577', z: 1, r: 0, ra: 'tannenzweig' } }, t);
  assert.equal(r.status, 200); assert.equal(r.j.av.ra, 'tannenzweig');
  assert.equal((await call(env, 'GET', '/api/ich', undefined, t)).j.av.ra, 'tannenzweig');
  assert.equal((await call(env, 'POST', '/api/avatar', { av: { ra: 'gibts-nicht' } }, t)).status, 403);
  assert.equal((await call(env, 'POST', '/api/avatar', { av: { ra: '<x>' } }, t)).status, 400);
});
