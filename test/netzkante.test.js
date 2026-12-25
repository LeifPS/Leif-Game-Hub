import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Raum, NetzkanteRaum, MASSE, netzkanteWeiche, mmrVon, WEG_ZEIT, PAUSE_PUNKT, VORSTELLUNG } from '../src/netzkante.js';
import { Match, NTS } from '../src/netzkante-core.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
class Ws { constructor() { this.raus = []; this.h = {}; } send(d) { this.raus.push(JSON.parse(d)); } close() { this.zu = 1; } addEventListener(k, f) { this.h[k] = f; } von(t) { return this.raus.filter((m) => m.t === t); } letzte(t) { return this.von(t).at(-1); } sag(m) { this.h.message({ data: JSON.stringify(m) }); } }
// Echte Schläge aus einem Bot-Match: Aufschlag und Rückschlag, mit Zeitabstand
function schlaege() {
  for (let s = 1; s < 60; s++) {
    let x = s * 7919; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647, l = [];
    const m = new Match({ room: MASSE.halle, rnd, players: [{ level: 0.6 }, { level: 0.6 }], on(k, e) { if (k === 'hit') l.push({ team: e.pl.team, t: m.time, p: m.b.p.slice(), v: m.b.v.slice(), w: m.b.w.slice() }); } });
    for (let i = 0; i < 600 && l.length < 2; i++) m.tick(1 / 120);
    if (l.length === 2 && m.firstServer === 0) return l;
  }
}
function match(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 });
  const r = new Raum({ code: 'ABCD', q: 1, sets: 1, map: 'halle' }), a = new Ws(), b = new Ws(), A = r.beitreten(a, { n: 'A', k: 'ta', m: 300 }), B = r.beitreten(b, { n: 'B', k: 'tb', m: 400 });
  t.mock.timers.tick(1300); r.m.firstServer = 0;
  A.nachricht({ t: 'bereit' }); B.nachricht({ t: 'bereit' }); t.mock.timers.tick(VORSTELLUNG);
  return { r, a, b, A, B, tick: (ms) => t.mock.timers.tick(ms) };
}
const h = (s) => ({ t: 'h', p: s.p, v: s.v, w: s.w, q: s.p, a: [0, 0], m: 'top', im: 4 });

test('Kern und Maße stimmen mit dem Spiel überein', () => {
  const spiel = lies('public/matchball/core-tt.js'), server = lies('src/netzkante-core.js');
  assert.equal(server.slice(server.indexOf('\n') + 1, server.lastIndexOf('export {')).trim(), spiel.slice(0, spiel.indexOf("if(typeof module!='undefined')")).trim());
  const maps = lies('public/matchball/s-tt.js');
  for (const [k, m] of Object.entries(MASSE)) { const x = new RegExp('\\b' + k + ":\\{name:'[^']+',room:\\{x:([\\d.]+),z0:([\\d.]+),z1:([\\d.]+)\\}").exec(maps); assert.equal(m.x, +x[1]); assert.equal(m.z0, Math.min(+x[2], +x[3])); assert.equal(m.z1, m.z0); }
});

test('Ballwechsel, Punkt nach verpasstem Ball', (t) => {
  const { r, a, b, A, B, tick } = match(t), [s1, s2] = schlaege();
  assert.equal(a.letzte('nx').f, 0);
  A.nachricht(h(s1)); assert.equal(b.von('h').length, 0, 'Aufschlag ohne Hochwerfen zählt nicht');
  A.nachricht({ t: 'w', p: [0, 1, 1.6] }); tick(400); A.nachricht(h(s1)); assert.equal(b.von('h').length, 1);
  B.nachricht(h(s2)); assert.equal(a.von('h').length, 0, 'zu früh: der Ball ist noch gar nicht da');
  tick((s2.t - s1.t) / NTS * 1000);
  A.nachricht(h(s2)); assert.equal(b.von('h').length, 1, 'wer nicht dran ist, schlägt nicht');
  B.nachricht(h({ ...s2, p: [s2.p[0] + 0.5, s2.p[1], s2.p[2]] })); assert.equal(a.von('h').length, 0, 'daneben ist daneben');
  B.nachricht(h({ ...s2, v: [0, 0, 60] })); assert.equal(a.von('h').length, 0, 'unmöglich schnell');
  B.nachricht(h(s2)); assert.equal(a.von('h').length, 1);
  tick(4000); // niemand trifft mehr
  assert.equal(a.von('pt').length, 1); assert.deepEqual(a.letzte('pt'), b.letzte('pt')); assert.equal(r.m.score[0] + r.m.score[1], 1);
  tick(PAUSE_PUNKT); assert.equal(a.von('nx').length, 2);
});

test('Zu langes Warten, Abbruch, Rückkehr und Aufgeben', (t) => {
  const { r, a, b, A, B, tick } = match(t);
  tick(20000); assert.equal(a.letzte('pt').w, 1);
  A.zu(); assert.equal(b.letzte('weg').i, 0); tick(5000);
  assert.equal(b.von('nx').length, 1, 'der nächste Punkt wartet auf alle');
  const a2 = new Ws(); r.beitreten(a2, { n: 'A', k: 'ta' }); assert.equal(b.von('da').length, 1); assert.deepEqual(a2.letzte('nx').s, [0, 1]);
  tick(WEG_ZEIT); assert.equal(b.von('end').length, 0);
  const fremd = new Ws(); assert.equal(r.beitreten(fremd, { n: 'X', k: 'tx' }), null); assert.equal(fremd.letzte('fehler').g, 'voll');
  B.nachricht({ t: 'aufgeben' }); assert.equal(a2.letzte('end').w, 0);
});

test('Wer 15 Sekunden weg ist, verliert', (t) => { const { r, a, B, tick } = match(t); B.zu(); tick(WEG_ZEIT); assert.deepEqual(a.letzte('end'), { t: 'end', w: 0, g: 'weg' }); assert.equal(a.von('solo').length, 1);
  const c = new Ws(); r.beitreten(c, { n: 'C', k: 'tc' }); assert.deepEqual(a.letzte('liste').sp, ['A', 'C']); tick(1300); assert.equal(c.von('start').length, 1); });

test('Match bis zum Ende und Revanche', (t) => {
  const { r, a, b, A, B, tick } = match(t);
  for (let i = 0; i < 40 && !r.erg; i++) { r.wecker('auf'); r.punkt(0, 'Punkt'); tick(PAUSE_PUNKT); }
  assert.deepEqual(r.erg, { w: 0, g: 'fertig' }); assert.equal(a.letzte('nx').s, undefined); assert.equal(a.von('pt').length, 11);
  A.nachricht({ t: 'nochmal' }); assert.equal(a.von('start').length, 1); B.nachricht({ t: 'nochmal' }); assert.equal(b.von('start').length, 2);
});

test('Gegnersuche: MMR-Abstand, getrennte Listen, Räume nur für die Richtigen', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 });
  const o = new Map(), env = { NETZKANTE: { idFromName: (n) => n, get: (n) => { if (!o.has(n)) o.set(n, new NetzkanteRaum({}, env)); return { fetch: (u, i) => o.get(n).fetch(new Request(u, i)) }; } } };
  const l = new NetzkanteRaum({}, env), rein = (m, q, r) => { const w = new Ws(); l.verbinden(w, 'suche', new URLSearchParams({ q, r })); w.sag({ t: 'hi', n: 'N' + m, m }); return w; };
  const a = rein(1200, 1, 1), b = rein(1700, 1, 1), c = rein(1200, 2, 1), d = rein(1200, 1, 0);
  assert.equal(l.wartend.length, 4);
  for (let i = 0; i < 12; i++) t.mock.timers.tick(1000);
  await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
  assert.deepEqual(l.wartend.map((e) => e.ws), [c, d]);
  const ra = a.letzte('raum'), rb = b.letzte('raum'); assert.equal(ra.c, rb.c); assert.notEqual(ra.k, rb.k);
  const raum = o.get('raum:' + ra.c).raum, x = new Ws(); raum.beitreten(x, { k: 'geraten' }); assert.equal(x.letzte('fehler').g, 'fremd');
  c.h.close(); assert.equal(l.wartend.length, 1);
});

test('Eingaben und Herkunft', async () => {
  assert.equal(mmrVon('x'), 250); assert.equal(mmrVon(1e9), 4000);
  const r = new Raum({ q: 1 }), w = new Ws(); r.beitreten(w, { n: '  <b>\u202e\nViel zu langer Name', k: 'a', s: '../x' });
  assert.ok(r.sp[0].name.length <= 14 && !/[\n\u202e]/.test(r.sp[0].name)); assert.equal(r.sp[0].skin, 'r_klassik');
  const env = { NETZKANTE: { idFromName() {}, get() { throw new Error('darf nicht erreicht werden'); } } };
  assert.equal(await netzkanteWeiche(new Request('https://hub.leifps.de/api/konto'), env), null);
  assert.equal((await netzkanteWeiche(new Request('https://hub.leifps.de/api/netzkante/suche'), env)).status, 426);
  assert.equal((await netzkanteWeiche(new Request('https://hub.leifps.de/api/netzkante/status'), {})).status, 503);
});

test('Netzkante: Kantenball zählt als Tisch und springt weg, Seite zählt nicht', async () => {
  const { step } = await import('../src/netzkante-core.js');
  const fall = (z, vz) => { const e = [], b = { p: [0, 0.80, z], v: [0, -3, vz], w: [0, 0, 0] }; for (let i = 0; i < 40; i++) step(b, 0.002, null, (k) => e.push(k)); return [e, b]; };
  const [mitte, a] = fall(1.0, 0); assert.deepEqual(mitte.slice(0, 1), ['table']); assert.ok(Math.abs(a.v[2]) < 0.01);
  const [kante, b] = fall(1.382, 0); assert.deepEqual(kante.slice(0, 2), ['kante', 'table']); assert.ok(b.v[2] > 0.5);
  const [aus] = fall(1.395, 0); assert.ok(!aus.includes('table'));
});

test('Netzkante: Zeitlupe nur bei knappen Bällen', async () => {
  const { Match, step, knapp, NH } = await import('../src/netzkante-core.js');
  const flug = (z) => { const m = new Match({ net: 1, players: [{ bot: false }, { bot: false }] }); m.phase = 'rally'; m.k = m.pl[0].team === m.sv.team ? 0 : 1; m.remoteHit(m.pl[0], { p: [0, 1, 1.5], v: [0, 0, 0], w: [0, 0, 0] });
    m.b.p = [0, 0.9, z]; m.b.v = [0, -3, -0.01]; m.spur.ort(m.b, 0); m.spur.l[0][3] = 1.5; for (let i = 0; i < 400 && m.phase !== 'fin'; i++) { step(m.b, NH, m.room, (x, y, w, v) => m.event(x, y, w, v)); m.spur.ort(m.b, NH); } return knapp(m.spur, m.fin?.why, true); };
  const nah = flug(-1.396); assert.equal(nah?.art, 'aus'); assert.ok(nah.mm >= 4 && nah.mm <= 8);
  assert.equal(flug(-1.6), null);
  assert.equal(flug(-1.38)?.art, 'kante');
});

test('Netzkante: eigene Kante beim Aufschlag löst keine Zeitlupe aus', async () => {
  const { knapp } = await import('../src/netzkante-core.js');
  const ort = (z) => [0.1, 0, 0.779, z, 0, 0, 0], l = [[0, 0, 1, 1.6, 0, 0, 0], ort(1.38), ort(1.2)];
  assert.equal(knapp({ l, m: [{ k: 'kante', s: 1, x: 0.01, i: 1 }] }, 'Aufschlagfehler', true), null);
  assert.equal(knapp({ l: [l[0], ort(-1.38), ort(-1.5)], m: [{ k: 'kante', s: -1, x: 0.01, i: 1 }] }, 'Ass', true).art, 'kante');
});
