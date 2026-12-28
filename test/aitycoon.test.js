import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { AiTycoonWelt, aitycoonWeiche } from '../src/aitycoon.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
// Speicher eines Durable Objects, nachgestellt mit node:sqlite
function umgebung() {
  const db = new DatabaseSync(':memory:');
  const sql = { exec(q, ...p) { if (!p.length && q.includes(';')) { db.exec(q); return { toArray: () => [] }; } const s = db.prepare(q), zeilen = /^\s*select/i.test(q) ? s.all(...p) : (s.run(...p), []); return { toArray: () => zeilen.map((z) => ({ ...z })) }; } };
  const welt = new AiTycoonWelt({ storage: { sql } }, {});
  return { AITYCOON: { idFromName: (n) => n, get: () => welt } };
}
const macher = (env) => async (k, w, d, h = {}) => {
  const r = await aitycoonWeiche(new Request('https://lgh.leifps.workers.dev/api/aitycoon/' + w, { method: d ? 'POST' : 'GET', headers: { 'content-type': 'application/json', origin: 'https://lgh.leifps.workers.dev', ...(k ? { 'x-id': k.id, 'x-schluessel': k.schluessel } : {}), ...h }, body: d ? JSON.stringify(d) : undefined }), env);
  return [r.status, await r.json()];
};

test('Weiche: nur eigener Pfad, fremde Herkunft und fehlende Bindung', async () => {
  assert.equal(await aitycoonWeiche(new Request('https://hub.leifps.de/api/konto'), {}), null);
  assert.equal((await aitycoonWeiche(new Request('https://hub.leifps.de/api/aitycoon/hallo'), {})).status, 503);
  const ruf = macher(umgebung());
  assert.deepEqual(await ruf(null, 'hallo'), [200, { aityc: 1 }]);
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
