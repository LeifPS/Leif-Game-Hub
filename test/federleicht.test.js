import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Raum, FederleichtRaum, MASSE, federleichtWeiche, mmrVon, WEG_ZEIT, PAUSE_PUNKT, PAUSE_ZEITLUPE, VORSTELLUNG } from '../src/federleicht.js';
import { Match, NTS, NH, step, knapp } from '../src/federleicht-core.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
class Ws { constructor() { this.raus = []; this.h = {}; } send(d) { this.raus.push(JSON.parse(d)); } close() { this.zu = 1; } addEventListener(k, f) { this.h[k] = f; } von(t) { return this.raus.filter((m) => m.t === t); } letzte(t) { return this.von(t).at(-1); } sag(m) { this.h.message({ data: JSON.stringify(m) }); } }
const zufallAus = (s) => { let x = s * 7919; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
// Echte Schläge aus einem Bot-Match mit Zeitabstand, Team 0 schlägt auf
function schlaege(n, doubles = false) {
  for (let s = 1; s < 200; s++) {
    const l = [], m = new Match({ doubles, room: MASSE.halle, rnd: zufallAus(s), players: Array.from({ length: doubles ? 4 : 2 }, () => ({ level: 0.7 })), on(k, e) { if (k === 'hit') l.push({ i: m.pl.indexOf(e.pl), t: m.time, p: m.b.p.slice(), v: m.b.v.slice(), w: m.b.w.slice(), n: e.n }); } });
    if (m.auf.team) continue;
    for (let i = 0; i < 4000 && l.length < n && m.phase !== 'dead'; i++) m.tick(1 / 120);
    if (l.length === n) return l;
  }
}
function match(t, q = 1) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 });
  const r = new Raum({ code: 'ABCD', q, sets: 1, punkte: 7, map: 'halle' }), ws = [], S = [];
  for (let i = 0; i < q * 2; i++) { ws.push(new Ws()); S.push(r.beitreten(ws[i], { n: 'S' + i, k: 't' + i, m: 300 + i * 100 })); }
  if (q === 2) S[0].nachricht({ t: 'start' }); else t.mock.timers.tick(1300);
  r.m.auf.team = 0;
  S.forEach((s) => s.nachricht({ t: 'bereit' })); t.mock.timers.tick(VORSTELLUNG);
  return { r, ws, S, a: ws[0], b: ws[1], A: S[0], B: S[1], tick: (ms) => t.mock.timers.tick(ms) };
}
const h = (s) => ({ t: 'h', p: s.p, v: s.v, w: s.w, n: s.n, im: 4 });

test('Federleicht: Kern und Maße stimmen mit dem Spiel überein', () => {
  const spiel = lies('public/federleicht/core.js'), server = lies('src/federleicht-core.js');
  assert.equal(server.slice(server.indexOf('\n') + 1, server.lastIndexOf('export {')).trim(), spiel.slice(0, spiel.indexOf("if(typeof module!='undefined')")).trim());
  const maps = lies('public/federleicht/render.js');
  for (const [k, m] of Object.entries(MASSE)) { const x = new RegExp('\\b' + k + ":\\{name:'[^']+',room:\\{x:([\\d.]+),z0:([\\d.]+),z1:([\\d.]+)\\}").exec(maps); assert.equal(m.x, +x[1]); assert.equal(m.z0, Math.min(+x[2], +x[3])); assert.equal(m.z1, m.z0); }
});

test('Federleicht: Ballwechsel, Schummeln zählt nicht, Punkt nach verpasstem Ball', (t) => {
  const { r, a, b, A, B, tick } = match(t), [s1, s2, s3] = schlaege(3), w = { t: 'w', p: [0.5, 1, 1.8] };
  assert.equal(a.letzte('start').p, 7); assert.equal(a.letzte('nx').f, 0); assert.deepEqual(a.letzte('nx').r, [0, 0]);
  A.nachricht(h(s1)); assert.equal(b.von('h').length, 0, 'Aufschlag ohne Loslassen zählt nicht'); assert.equal(a.von('nx').length, 2, 'und fängt von vorn an');
  B.nachricht(w); assert.equal(a.von('w').length, 0, 'nur der Aufschläger wirft');
  A.nachricht(w); tick(200); A.nachricht(h(s1)); assert.equal(b.von('h').length, 1); assert.equal(b.letzte('h').sv, true); assert.equal(b.letzte('h').n, s1.n);
  B.nachricht(h(s2)); assert.equal(a.von('h').length, 0, 'zu früh: der Ball ist noch gar nicht da');
  tick((s2.t - s1.t) / NTS * 1000);
  A.nachricht(h(s2)); assert.equal(b.von('h').length, 1, 'wer nicht dran ist, schlägt nicht');
  B.nachricht(h({ ...s2, p: [s2.p[0] + 0.5, s2.p[1], s2.p[2]] })); assert.equal(a.von('h').length, 0, 'daneben ist daneben');
  B.nachricht(h({ ...s2, v: [0, 0, 120] })); B.nachricht(h({ ...s2, v: s2.v.map((x) => -x) })); B.nachricht(h({ ...s2, w: [9, 0, 0] })); assert.equal(a.von('h').length, 0, 'unmöglich schnell, falsche Richtung, zu viel Kurve');
  B.nachricht(h(s2)); assert.equal(a.von('h').length, 1);
  tick((s3.t - s2.t) / NTS * 1000); A.nachricht(h(s3)); assert.equal(b.von('h').length, 2); assert.equal(b.letzte('h').r, 2);
  tick(9000); // niemand trifft mehr
  assert.equal(a.von('pt').length, 1); assert.deepEqual(a.letzte('pt'), b.letzte('pt')); assert.equal(r.m.score[0] + r.m.score[1], 1);
  tick(PAUSE_PUNKT + PAUSE_ZEITLUPE); assert.equal(b.von('nx').length, 2); assert.equal(a.letzte('nx').f, a.letzte('pt').w, 'wer punktet, schlägt auf');
});

test('Federleicht: Doppel teilt den Ball auf beiden Seiten gleich zu', (t) => {
  const { r, ws, S, tick } = match(t, 2), l = schlaege(6, true);
  S[l[0].i].nachricht({ t: 'w', p: [0.5, 1, 1.8] }); tick(200);
  l.forEach((s, k) => { if (k) tick((s.t - l[k - 1].t) / NTS * 1000); S[s.i].nachricht(h(s)); assert.equal(ws[(s.i + 1) % 4].von('h').length, l.slice(0, k + 1).filter((x) => x.i !== (s.i + 1) % 4).length, 'Schlag ' + k + ' von Spieler ' + s.i); });
  assert.equal(r.m.rally, 6);
});

test('Federleicht: Regeln - Aufschlagwechsel, Verlängerung, Deckel', () => {
  const m = new Match({ net: 1, target: 7, bestOf: 1, doubles: true, players: Array(4).fill({ bot: false }) }); m.auf.team = 0; m.rechts = [0, 0]; m.newPoint(1);
  const auf = () => m.pl.indexOf(m.server), p = (w) => { m.point(w, 'x', true); m.next(); };
  assert.equal(auf(), 0); p(0); assert.equal(auf(), 0, 'gleicher Aufschläger bei eigenem Punkt'); p(1); assert.equal(auf() >= 2, true); p(0); assert.equal(auf(), 1, 'danach der Partner');
  const e = new Match({ net: 1, target: 7, bestOf: 1, players: [{ bot: false }, { bot: false }] }); e.score = [6, 6]; e.point(0, 'x', true); assert.equal(e.pending.setWon, -1); e.next(); e.score = [10, 10]; e.point(1, 'x', true); assert.equal(e.pending.setWon, 1); assert.equal(e.pending.done, true);
});

test('Federleicht: Zu langes Warten, Abbruch, Rückkehr und Aufgeben', (t) => {
  const { r, a, b, A, B, tick } = match(t);
  tick(20000); assert.equal(a.letzte('pt').w, 1);
  A.zu(); assert.equal(b.letzte('weg').i, 0); tick(5000);
  assert.equal(b.von('nx').length, 1, 'der nächste Punkt wartet auf alle');
  const a2 = new Ws(); r.beitreten(a2, { n: 'A', k: 't0' }); assert.equal(b.von('da').length, 1); assert.deepEqual(a2.letzte('nx').s, [0, 1]);
  tick(WEG_ZEIT); assert.equal(b.von('end').length, 0);
  const fremd = new Ws(); assert.equal(r.beitreten(fremd, { n: 'X', k: 'tx' }), null); assert.equal(fremd.letzte('fehler').g, 'voll');
  B.nachricht({ t: 'aufgeben' }); assert.equal(a2.letzte('end').w, 0);
});

test('Federleicht: Wer 15 Sekunden weg ist, verliert', (t) => { const { a, B, r, tick } = match(t); B.zu(); tick(WEG_ZEIT); assert.deepEqual(a.letzte('end'), { t: 'end', w: 0, g: 'weg' }); assert.equal(a.von('solo').length, 1);
  const c = new Ws(); r.beitreten(c, { n: 'C', k: 'tc' }); assert.deepEqual(a.letzte('liste').sp, ['S0', 'C']); tick(1300); assert.equal(c.von('start').length, 1); });

test('Federleicht: Match bis zum Ende und Revanche', (t) => {
  const { r, a, b, A, B, tick } = match(t);
  for (let i = 0; i < 40 && !r.erg; i++) { r.wecker('auf'); r.punkt(0, 'Punkt'); tick(PAUSE_PUNKT); }
  assert.deepEqual(r.erg, { w: 0, g: 'fertig' }); assert.equal(a.letzte('nx').s, undefined); assert.equal(a.von('pt').length, 7);
  A.nachricht({ t: 'nochmal' }); assert.equal(a.von('start').length, 1); B.nachricht({ t: 'nochmal' }); assert.equal(b.von('start').length, 2);
});

test('Federleicht: Gegnersuche mit MMR-Abstand, Räume nur für die Richtigen', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 });
  const o = new Map(), env = { FEDERLEICHT: { idFromName: (n) => n, get: (n) => { if (!o.has(n)) o.set(n, new FederleichtRaum({}, env)); return { fetch: (u, i) => o.get(n).fetch(new Request(u, i)) }; } } };
  const l = new FederleichtRaum({}, env), rein = (m, q, r) => { const w = new Ws(); l.verbinden(w, 'suche', new URLSearchParams({ q, r })); w.sag({ t: 'hi', n: 'N' + m, m, o: 'o_blau', f: '512' }); return w; };
  const a = rein(1200, 1, 1), b = rein(1700, 1, 1), c = rein(1200, 2, 1), d = rein(1200, 1, 0);
  assert.equal(l.wartend.length, 4);
  for (let i = 0; i < 12; i++) t.mock.timers.tick(1000);
  await new Promise((r) => setImmediate(r)); await new Promise((r) => setImmediate(r));
  assert.deepEqual(l.wartend.map((e) => e.ws), [c, d]);
  const ra = a.letzte('raum'), rb = b.letzte('raum'); assert.equal(ra.c, rb.c); assert.notEqual(ra.k, rb.k);
  const raum = o.get('raum:' + ra.c).raum, x = new Ws(); raum.beitreten(x, { k: 'geraten' }); assert.equal(x.letzte('fehler').g, 'fremd');
  assert.equal(raum.sp[0].out, 'o_blau'); assert.equal(raum.sp[0].figur, '512');
  c.h.close(); assert.equal(l.wartend.length, 1);
});

test('Federleicht: Eingaben und Herkunft', async () => {
  assert.equal(mmrVon('x'), 250); assert.equal(mmrVon(1e9), 4000);
  const r = new Raum({ q: 1, punkte: 99 }), w = new Ws(); r.beitreten(w, { n: '  <b>\u202e\nViel zu langer Name', k: 'a', s: '../x', f: '9999' });
  assert.equal(r.punkte, 11); assert.ok(r.sp[0].name.length <= 14 && !/[\n\u202e]/.test(r.sp[0].name)); assert.equal(r.sp[0].skin, 'r_klassik'); assert.equal(r.sp[0].figur, '200');
  const env = { FEDERLEICHT: { idFromName() {}, get() { throw new Error('darf nicht erreicht werden'); } } };
  assert.equal(await federleichtWeiche(new Request('https://hub.leifps.de/api/netzkante/status'), env), null);
  assert.equal((await federleichtWeiche(new Request('https://hub.leifps.de/api/federleicht/suche'), env)).status, 426);
  assert.equal((await federleichtWeiche(new Request('https://hub.leifps.de/api/federleicht/status'), {})).status, 503);
});

test('Federleicht: Federball bremst stark und fällt mit rund 6,8 m/s', () => {
  const b = { p: [0, 2.6, 5], v: [0, -8, -80], w: [0, 0, 0] }; let t = 0; while (b.p[2] > 0) { step(b, NH, null); t += NH; }
  assert.ok(Math.hypot(...b.v) < 40, 'nach 5 m ist mehr als das halbe Tempo weg');
  const f = { p: [3, 40, 3], v: [0, 0, 0], w: [0, 0, 0] }; for (let i = 0; i < 1000; i++) step(f, NH, null); assert.ok(Math.abs(f.v[1] + 6.8) < 0.1);
});

test('Federleicht: Zeitlupe nur bei knappen Bällen', () => {
  const flug = (z) => { const m = new Match({ net: 1, players: [{ bot: false }, { bot: false }] }); m.phase = 'rally'; m.rally = 3; m.remoteHit(m.pl[0], { p: [0, 1, 3], v: [0, 0, 0], w: [0, 0, 0], n: 'clear' });
    m.b.p = [0, 0.9, z]; m.b.v = [0, -5, 0]; m.spur.ort(m.b, 0); m.spur.l[0][3] = 3; for (let i = 0; i < 400 && m.phase !== 'fin'; i++) { step(m.b, NH, m.room, (x, y, w, v) => m.event(x, y, w, v)); m.spur.ort(m.b, NH); } return [knapp(m.spur, { auf: false, dbl: false, sx: 1 }, false), m.fin]; };
  const [nah, f1] = flug(-6.72); assert.equal(nah?.art, 'aus'); assert.ok(nah.mm >= 15 && nah.mm <= 25); assert.equal(f1.team, 1);
  const [drin, f2] = flug(-6.69); assert.equal(drin?.art, 'drin'); assert.equal(f2.team, 0);
  assert.equal(flug(-5)[0], null); assert.equal(flug(-7.2)[0], null);
});
