import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Raum, TennisRaum, MASSE, tennisWeiche, mmrVon, WEG_ZEIT, PAUSE_PUNKT, PAUSE_FEHLER, PAUSE_ZEITLUPE, VORSTELLUNG } from '../src/tennis.js';
import { Match, NTS, NH, step, knapp, BELAG } from '../src/tennis-core.js';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
class Ws { constructor() { this.raus = []; this.h = {}; } send(d) { this.raus.push(JSON.parse(d)); } close() { this.zu = 1; } addEventListener(k, f) { this.h[k] = f; } von(t) { return this.raus.filter((m) => m.t === t); } letzte(t) { return this.von(t).at(-1); } sag(m) { this.h.message({ data: JSON.stringify(m) }); } }
const zufallAus = (s) => { let x = s * 7919; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
// Echte Schläge aus einem Bot-Match mit Zeitabstand, Team 0 schlägt auf
function schlaege(n, doubles = false) {
  for (let s = 1; s < 200; s++) {
    const l = [], m = new Match({ doubles, room: MASSE.sand, rnd: zufallAus(s), players: Array.from({ length: doubles ? 4 : 2 }, () => ({ level: 0.7 })), on(k, e) { if (k === 'hit') l.push({ i: m.pl.indexOf(e.pl), t: m.time, p: m.b.p.slice(), v: m.b.v.slice(), w: m.b.w.slice(), n: e.n }); } });
    if (m.erst || !l) continue;
    for (let i = 0; i < 4000 && l.length < n && m.phase !== 'dead'; i++) m.tick(1 / 120);
    if (l.length === n) return l;
  }
}
function match(t, q = 1) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 });
  const r = new Raum({ code: 'ABCD', q, sets: 1, punkte: 2, map: 'sand' }), ws = [], S = [];
  for (let i = 0; i < q * 2; i++) { ws.push(new Ws()); S.push(r.beitreten(ws[i], { n: 'S' + i, k: 't' + i, m: 300 + i * 100 })); }
  if (q === 2) S[0].nachricht({ t: 'start' }); else t.mock.timers.tick(1300);
  r.m.erst = 0;
  S.forEach((s) => s.nachricht({ t: 'bereit' })); t.mock.timers.tick(VORSTELLUNG);
  return { r, ws, S, a: ws[0], b: ws[1], A: S[0], B: S[1], tick: (ms) => t.mock.timers.tick(ms) };
}
const h = (s) => ({ t: 'h', p: s.p, v: s.v, w: s.w, n: s.n, im: 4 });

test('Tennis: Kern und Maße stimmen mit dem Spiel überein', () => {
  const spiel = lies('public/matchball/core-ten.js'), server = lies('src/tennis-core.js');
  assert.equal(server.slice(server.indexOf('\n') + 1, server.lastIndexOf('export {')).trim(), spiel.slice(0, spiel.indexOf("if(typeof module!='undefined')")).trim());
  const maps = lies('public/matchball/s-ten.js');
  for (const [k, m] of Object.entries(MASSE)) { const x = new RegExp('\\b' + k + ":\\{name:'[^']+',belag:'(\\w+)',room:\\{x:([\\d.]+),z0:([\\d.]+),z1:([\\d.]+)\\}").exec(maps); assert.equal(m.belag, BELAG[x[1]]); assert.equal(m.x, +x[2]); assert.equal(m.z0, Math.min(+x[3], +x[4])); assert.equal(m.z1, m.z0); }
});

test('Tennis: Ballwechsel, Schummeln zählt nicht, Punkt nach verpasstem Ball', (t) => {
  const { r, a, b, A, B, tick } = match(t), [s1, s2, s3] = schlaege(3), w = { t: 'w', p: [0.5, 1.2, 11.9] };
  assert.equal(a.letzte('start').p, 2); assert.equal(a.letzte('nx').f, 0); assert.deepEqual(a.letzte('nx').pk, [0, 0]);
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
  assert.equal(a.von('pt').length, 1); assert.deepEqual(a.letzte('pt'), b.letzte('pt')); assert.equal(r.m.pk[0] + r.m.pk[1], 1);
  tick(PAUSE_PUNKT + PAUSE_ZEITLUPE); assert.equal(b.von('nx').length, 2); assert.equal(a.letzte('nx').pk[a.letzte('pt').w], 1);
});

test('Tennis: Doppel teilt den Ball auf beiden Seiten gleich zu', (t) => {
  const { r, ws, S, tick } = match(t, 2), l = schlaege(6, true);
  S[l[0].i].nachricht({ t: 'w', p: [0.5, 1.2, 11.9] }); tick(200);
  l.forEach((s, k) => { if (k) tick((s.t - l[k - 1].t) / NTS * 1000); S[s.i].nachricht(h(s)); assert.equal(ws[(s.i + 1) % 4].von('h').length, l.slice(0, k + 1).filter((x) => x.i !== (s.i + 1) % 4).length, 'Schlag ' + k + ' von Spieler ' + s.i); });
  assert.equal(r.m.rally, 6);
});

test('Tennis: Regeln - Vorteil, Aufschlagwechsel, zweiter Aufschlag, Tie-Break', () => {
  const neu = (o) => { const m = new Match({ net: 1, target: 3, bestOf: 1, players: [{ bot: false }, { bot: false }], ...o }); m.erst = 0; m.newPoint(1); return m; }, p = (m, w, why = 'Punkt', ra = 3) => { m.rally = ra; m.point(w, why, true); m.next(); };
  const m = neu(); for (let i = 0; i < 3; i++) { p(m, 0); p(m, 1); }
  assert.deepEqual([m.stand_(0), m.stand_(1)], ['40', '40']); p(m, 0); assert.equal(m.stand_(0), 'Vor.'); p(m, 1); assert.equal(m.stand_(0), '40'); p(m, 1); p(m, 1);
  assert.deepEqual(m.score, [0, 1]); assert.deepEqual(m.pk, [0, 0]); assert.equal(m.server.team, 1, 'nach jedem Spiel wechselt der Aufschlag');
  p(m, 0, 'Aufschlag im Aus', 1); assert.equal(m.zwei, 1); assert.deepEqual(m.pk, [0, 0], 'der erste Fehler kostet nichts'); p(m, 0, 'Netzaufschlag', 1); assert.equal(m.zwei, 1, 'Netzaufschlag wird wiederholt'); p(m, 0, 'Aufschlag ins Netz', 1); assert.deepEqual(m.pk, [1, 0], 'Doppelfehler'); assert.equal(m.zwei, 0);
  const e = neu(); e.score = [2, 3]; e.pk = [3, 0]; e.nr = 5; p(e, 0); assert.equal(e.tb, 1, 'bei 3 : 3 kommt der Tie-Break'); const s = []; for (let i = 0; i < 4; i++) { s.push(e.server.team); p(e, i % 2); } assert.deepEqual(s, [0, 1, 1, 0]); p(e, 0); p(e, 0); p(e, 0); assert.equal(e.over, true); assert.deepEqual(e.sets, [1, 0]);
});

test('Tennis: Zu langes Warten, Abbruch, Rückkehr und Aufgeben', (t) => {
  const { r, a, b, A, B, tick } = match(t);
  tick(20000); assert.equal(a.letzte('pt').w, 1);
  A.zu(); assert.equal(b.letzte('weg').i, 0); tick(5000);
  assert.equal(b.von('nx').length, 1, 'der nächste Punkt wartet auf alle');
  const a2 = new Ws(); r.beitreten(a2, { n: 'A', k: 't0' }); assert.equal(b.von('da').length, 1); assert.deepEqual(a2.letzte('nx').pk, [0, 1]);
  tick(WEG_ZEIT); assert.equal(b.von('end').length, 0);
  const fremd = new Ws(); assert.equal(r.beitreten(fremd, { n: 'X', k: 'tx' }), null); assert.equal(fremd.letzte('fehler').g, 'voll');
  B.nachricht({ t: 'aufgeben' }); assert.equal(a2.letzte('end').w, 0);
});

test('Tennis: Wer 15 Sekunden weg ist, verliert', (t) => { const { a, B, r, tick } = match(t); B.zu(); tick(WEG_ZEIT); assert.deepEqual(a.letzte('end'), { t: 'end', w: 0, g: 'weg' }); assert.equal(a.von('solo').length, 1);
  const c = new Ws(); r.beitreten(c, { n: 'C', k: 'tc' }); assert.deepEqual(a.letzte('liste').sp, ['S0', 'C']); tick(1300); assert.equal(c.von('start').length, 1); });

test('Tennis: Match bis zum Ende und Revanche', (t) => {
  const { r, a, b, A, B, tick } = match(t);
  for (let i = 0; i < 40 && !r.erg; i++) { r.wecker('auf'); r.m.rally = 3; r.punkt(0, 'Punkt'); tick(PAUSE_PUNKT); }
  assert.deepEqual(r.erg, { w: 0, g: 'fertig' }); assert.equal(a.letzte('nx').s, undefined); assert.equal(a.von('pt').length, 8);
  A.nachricht({ t: 'nochmal' }); assert.equal(a.von('start').length, 1); B.nachricht({ t: 'nochmal' }); assert.equal(b.von('start').length, 2);
});

test('Tennis: Gegnersuche mit MMR-Abstand, Räume nur für die Richtigen', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 });
  const o = new Map(), env = { TENNIS: { idFromName: (n) => n, get: (n) => { if (!o.has(n)) o.set(n, new TennisRaum({}, env)); return { fetch: (u, i) => o.get(n).fetch(new Request(u, i)) }; } } };
  const l = new TennisRaum({}, env), rein = (m, q, r) => { const w = new Ws(); l.verbinden(w, 'suche', new URLSearchParams({ q, r })); w.sag({ t: 'hi', n: 'N' + m, m, o: 'o_blau', f: '512' }); return w; };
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

test('Tennis: ein Satz bis 6, bei 5 : 5 bis 7, bei 6 : 6 Tie-Break, danach ist Schluss', () => {
  const m = new Match({ net: 1, players: [{ bot: false }, { bot: false }] }), spiel = (w) => { const n = m.nr; while (m.nr === n && !m.over) { m.point(w, 'Punkt', true); m.next(); } };
  for (const w of [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]) spiel(w); assert.deepEqual(m.score, [5, 5]);
  spiel(0); assert.deepEqual(m.score, [6, 5]); assert.equal(m.over, false, '6 : 5 reicht nicht');
  spiel(1); assert.deepEqual(m.score, [6, 6]); assert.equal(m.tb, 1);
  for (let i = 0; i < 6; i++) { m.point(0, 'Punkt', true); m.next(); } assert.equal(m.over, false); m.point(0, 'Punkt', true); m.next();
  assert.equal(m.over, true); assert.deepEqual(m.sets, [1, 0], 'kein zweiter Satz');
});

test('Tennis: Eingaben und Herkunft', async () => {
  assert.equal(mmrVon('x'), 250); assert.equal(mmrVon(1e9), 4000);
  const r = new Raum({ q: 1, punkte: 99 }), w = new Ws(); r.beitreten(w, { n: '  <b>\u202e\nViel zu langer Name', k: 'a', s: '../x', f: '9999' });
  assert.equal(r.punkte, 6); assert.ok(r.sp[0].name.length <= 14 && !/[\n\u202e]/.test(r.sp[0].name)); assert.equal(r.sp[0].skin, 'r_klassik'); assert.equal(r.sp[0].figur, '200');
  const env = { TENNIS: { idFromName() {}, get() { throw new Error('darf nicht erreicht werden'); } } };
  assert.equal(await tennisWeiche(new Request('https://hub.leifps.de/api/netzkante/status'), env), null);
  assert.equal((await tennisWeiche(new Request('https://hub.leifps.de/api/tennis/suche'), env)).status, 426);
  assert.equal((await tennisWeiche(new Request('https://hub.leifps.de/api/tennis/status'), {})).status, 503);
});

test('Tennis: Belag verändert den Absprung', () => {
  const hoch = (belag) => { const b = { p: [0, 1, 6], v: [0, -6, -25], w: [0.9, 0, 0] }; let h = 0, auf = 0; for (let i = 0; i < 600; i++) { step(b, NH, { x: 9, z0: 30, z1: 30, belag }, (k) => { if (k === 'floor') auf++; }); if (auf === 1) h = Math.max(h, b.p[1]); } return h; };
  assert.ok(hoch(BELAG.sand) > hoch(BELAG.hart) && hoch(BELAG.hart) > hoch(BELAG.rasen), 'Sand springt am höchsten, Rasen am flachsten');
});

test('Tennis: Zweiter Aufschlag und Pausen im Raum', (t) => {
  const { r, a, tick } = match(t); r.wecker('auf'); r.m.rally = 1; r.m.last = r.m.pl[0]; r.punkt(1, 'Aufschlag zu lang'); assert.equal(a.letzte('pt').zw, 0); assert.equal(a.von('nx').length, 1); tick(PAUSE_FEHLER); assert.equal(a.letzte('nx').zw, 1); assert.deepEqual(a.letzte('nx').pk, [0, 0]);
  r.m.rally = 1; r.punkt(1, 'Aufschlag zu lang'); assert.equal(a.letzte('pt').zw, 1); tick(PAUSE_PUNKT); assert.equal(a.letzte('nx').zw, 0); assert.deepEqual(a.letzte('nx').pk, [0, 1]);
});
