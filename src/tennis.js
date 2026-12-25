// Matchball online, Tennis: Gegnersuche, Räume mit Code und Schiedsrichter.
// Eine Durable-Object-Klasse, zwei Rollen: das Objekt "suche" bringt Wartende zusammen, "raum:CODE" ist ein Match.
// Der Schläger meldet den Ballzustand direkt nach seinem Treffer. Der Server rechnet die Flugbahn mit derselben Physik nach
// (tennis-core.js), prüft, ob der Treffer überhaupt möglich war, und vergibt die Punkte. Clients behaupten nie einen Punkt.
import { Match, step, knapp, NH, NTS, SCHLAG, BELAG } from './tennis-core.js';

// Maße wie MAPS in public/matchball/s-ten.js, vorn und hinten gleich tief (jeder sieht sich selbst vorn, also muss es gedreht passen)
const RAEUME = { sand: { x: 9.1, z0: 18.4, z1: 18.4, belag: BELAG.sand }, rasen: { x: 9.8, z0: 18.8, z1: 18.8, belag: BELAG.rasen }, stadion: { x: 9.7, z0: 18.6, z1: 18.6, belag: BELAG.hart }, kueste: { x: 9.4, z0: 18.4, z1: 18.4, belag: BELAG.hart } };
export const MASSE = RAEUME;
const MAPS = Object.keys(RAEUME);
const BUCHSTABEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const PAUSE_PUNKT = 1900, PAUSE_FEHLER = 1400, PAUSE_ZEITLUPE = 5700, VORSTELLUNG = 2700, AUFSCHLAG_ZEIT = 20000, WEG_ZEIT = 15000, LADE_ZEIT = 25000;
const MAX_WARTENDE = 200, MAX_NACHRICHT = 700, MAX_PRO_SEKUNDE = 60;

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const zufall = (n) => { const a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map((x) => BUCHSTABEN[x % BUCHSTABEN.length]).join(''); };
const zahl = (x, a, b, s) => { x = Number(x); return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : s; };
const vek = (a, max) => Array.isArray(a) && a.length === 3 && a.every((x) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= max);
const TEMPO = 72; // schneller als der härteste Aufschlag im Spiel (60 m/s) geht nicht
// Der Aufschlag kommt von hinter der eigenen Grundlinie, geworfen aus der Hand, getroffen über dem Kopf
const aufschlagOrt = (p, pl) => { if (!vek(p, 20)) return false; const z = p[2] * (pl.team ? -1 : 1); return Math.abs(p[0]) < 5.8 && z > 10.6 && z < 15 && p[1] > 0.3 && p[1] < 3.6; };
const nameVon = (s) => String(s ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Spieler';
const teil = (s, a, ersatz) => (new RegExp('^' + a + '_[a-z0-9]{1,24}$').test(s) ? s : ersatz);
// Schläger, Punkteffekt, Sieganimation, Ballspur, Ball, Feld, Netz, Outfit und Figur (Hautton, Frisur, Haarfarbe) aus der Anmeldung
const aussehen = (m) => ({ skin: teil(m.s, 'r', 'r_klassik'), fx: teil(m.x, 'e', 'e_funken'), sieg: teil(m.g, 'w', 'w_regen'), spur: teil(m.u, 's', 's_std'), ball: teil(m.b, 'b', 'b_weiss'), tab: teil(m.l, 't', 't_map'), net: teil(m.e, 'n', 'n_std'), out: teil(m.o, 'o', 'o_rot'), figur: /^[0-5][0-7]\d$/.test(m.f) ? String(m.f) : '200' });
export const mmrVon = (x) => Math.round(zahl(x, 0, 4000, 250));

const HOSTS = /^(lgh\.leifps\.workers\.dev|([a-z]+\.)?leifps\.de|localhost|127\.0\.0\.1)$/;

export async function tennisWeiche(request, env) {
  const u = new URL(request.url);
  if (!u.pathname.startsWith('/api/tennis/')) return null;
  const was = u.pathname.slice(12);
  if (!env.TENNIS) return json({ ok: false, fehler: 'online_aus' }, 503);
  const objekt = (n) => env.TENNIS.get(env.TENNIS.idFromName(n));
  if (was === 'status') return objekt('suche').fetch('https://intern/status');
  if (request.headers.get('upgrade') !== 'websocket') return json({ fehler: 'websocket' }, 426);
  const o = request.headers.get('origin');
  try { if (!HOSTS.test(new URL(o).hostname)) throw 0; } catch (e) { return json({ fehler: 'herkunft' }, 403); }
  const weiter = (name, pfad) => objekt(name).fetch(new Request('https://intern/' + pfad + u.search, request));
  if (was === 'suche') return weiter('suche', 'suche');
  if (was === 'raum') {
    const c = String(u.searchParams.get('c') || '').toUpperCase();
    return /^[A-Z]{4,12}$/.test(c) ? weiter('raum:' + c, 'raum') : json({ fehler: 'code' }, 400);
  }
  if (was === 'neu') {
    for (let i = 0; i < 6; i++) {
      const c = zufall(4), r = await objekt('raum:' + c).fetch('https://intern/anlegen', { method: 'POST', body: JSON.stringify({ code: c, q: u.searchParams.get('q'), sets: u.searchParams.get('z'), punkte: u.searchParams.get('p'), map: u.searchParams.get('k') }) });
      if (r.ok) return weiter('raum:' + c, 'raum');
    }
    return json({ fehler: 'voll' }, 503);
  }
  return json({ fehler: 'unbekannt' }, 404);
}

export class TennisRaum {
  constructor(ctx, env) { this.env = env; this.wartend = []; this.raum = null; }

  async fetch(request) {
    const u = new URL(request.url), pfad = u.pathname.slice(1);
    if (pfad === 'status') return json({ ok: true, wartend: this.wartend.length });
    if (pfad === 'anlegen') {
      if (this.raum && !this.raum.leer()) return json({ fehler: 'belegt' }, 409);
      this.raum = new Raum(await request.json());
      return json({ ok: true });
    }
    const paar = new WebSocketPair(), ws = paar[1];
    ws.accept();
    this.verbinden(ws, pfad, u.searchParams);
    return new Response(null, { status: 101, webSocket: paar[0] });
  }

  verbinden(ws, pfad, q) {
    let n = 0, sek = 0, ziel = null;
    const zu = () => { if (ziel) { const z = ziel; ziel = null; z.zu(); } };
    ws.addEventListener('close', zu);
    ws.addEventListener('error', zu);
    ws.addEventListener('message', (e) => {
      const s = Math.floor(Date.now() / 1000);
      if (s !== sek) { sek = s; n = 0; }
      if (++n > MAX_PRO_SEKUNDE || typeof e.data !== 'string' || e.data.length > MAX_NACHRICHT) return;
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (!m || typeof m !== 'object') return;
      if (ziel) return ziel.nachricht(m);
      if (m.t !== 'hi') return;
      if (pfad === 'suche') ziel = this.suchen(ws, q, m);
      else if (!this.raum) { senden(ws, { t: 'fehler', g: 'weg' }); schliessen(ws); }
      else ziel = this.raum.beitreten(ws, m);
    });
  }

  // ---- Gegnersuche ----
  suchen(ws, q, m) {
    if (this.wartend.length >= MAX_WARTENDE) { senden(ws, { t: 'fehler', g: 'voll' }); schliessen(ws); return null; }
    const e = { ws, q: q.get('q') === '2' ? 2 : 1, r: q.get('r') === '1', name: nameVon(m.n), ...aussehen(m), mmr: mmrVon(m.m), seit: Date.now() };
    this.wartend.push(e);
    this.paaren();
    this.takt();
    return { nachricht: (x) => { if (x.t === 'p') senden(ws, { t: 'po', c: x.c }); }, zu: () => { this.wartend = this.wartend.filter((x) => x !== e); } };
  }

  takt() {
    if (this.uhr || !this.wartend.length) return;
    this.uhr = setTimeout(() => { this.uhr = null; this.paaren(); this.takt(); }, 1000);
  }

  // Erlaubter MMR-Abstand wächst mit der Wartezeit, nach 20 s ist jeder recht
  paaren(jetzt = Date.now()) {
    const weit = (e) => { const s = (jetzt - e.seit) / 1000; return s > 20 || !e.r ? Infinity : 150 + s * 40; };
    for (const r of [true, false]) for (const q of [1, 2]) {
      const w = this.wartend.filter((e) => e.r === r && e.q === q).sort((a, b) => a.mmr - b.mmr), n = q * 2;
      for (let i = 0; i + n <= w.length;) {
        const g = w.slice(i, i + n), d = g[n - 1].mmr - g[0].mmr;
        if (g.every((e) => weit(e) >= d)) { this.zusammen(g, q, r); w.splice(i, n); } else i++;
      }
      for (const e of w) senden(e.ws, { t: 'q', n: w.length });
    }
  }

  async zusammen(g, q, r) {
    this.wartend = this.wartend.filter((e) => !g.includes(e));
    if (q === 2) g = [g[0], g[3], g[1], g[2]]; // Stärkster mit Schwächstem
    const code = zufall(10), spieler = g.map((e) => ({ tok: zufall(16), name: e.name, skin: e.skin, fx: e.fx, sieg: e.sieg, spur: e.spur, ball: e.ball, tab: e.tab, net: e.net, out: e.out, figur: e.figur, mmr: e.mmr }));
    try {
      const a = await this.env.TENNIS.get(this.env.TENNIS.idFromName('raum:' + code)).fetch('https://intern/anlegen', { method: 'POST', body: JSON.stringify({ code, q, r, sets: 1, punkte: 4, spieler }) });
      if (!a.ok) throw new Error('raum');
      g.forEach((e, i) => senden(e.ws, { t: 'raum', c: code, k: spieler[i].tok }));
    } catch (x) { g.forEach((e) => senden(e.ws, { t: 'fehler', g: 'voll' })); }
  }
}

const senden = (ws, d) => { try { ws && ws.send(typeof d === 'string' ? d : JSON.stringify(d)); } catch (e) { /* Verbindung ist schon weg */ } };
const schliessen = (ws) => { try { ws && ws.close(1000); } catch (e) { /* schon zu */ } };

// ---- Raum: ein Match mit 2 oder 4 Spielern ----
export class Raum {
  constructor(o) {
    this.code = o.code; this.q = Number(o.q) === 2 ? 2 : 1; this.n = this.q * 2; this.r = !!o.r;
    this.sets = [1, 3, 5].includes(Number(o.sets)) ? Number(o.sets) : 3;
    this.punkte = [2, 3, 4, 6].includes(Number(o.punkte)) ? Number(o.punkte) : 3; // Spiele je Satz
    this.map = MAPS.includes(o.map) ? o.map : MAPS[Math.floor(Math.random() * MAPS.length)];
    this.fest = !!o.spieler; // aus der Gegnersuche: nur diese Spieler, keine Revanche
    this.sp = (o.spieler || []).map((s) => ({ ...s, ws: null, rtt: 80, weg: null }));
    this.m = null; this.uhren = {}; this.erg = null; this.angelegt = Date.now();
    if (this.fest) this.wecker('laden', LADE_ZEIT, () => this.ladenVorbei());
  }
  leer() { return !this.sp.some((s) => s.ws || s.weg) && Date.now() - this.angelegt > 30000; }
  wecker(k, ms, f) { clearTimeout(this.uhren[k]); this.uhren[k] = f ? setTimeout(f, ms) : null; }
  alle(d, ausser) { const t = JSON.stringify(d); for (const s of this.sp) if (s !== ausser) senden(s.ws, t); }

  beitreten(ws, m) {
    const tok = String(m.k || '').slice(0, 40);
    let s = tok && this.sp.find((x) => x.tok === tok);
    if (!s) {
      const g = this.fest ? 'fremd' : this.sp.length >= this.n || this.m ? 'voll' : !tok ? 'code' : null;
      if (g) { senden(ws, { t: 'fehler', g }); schliessen(ws); return null; }
      s = { tok, name: nameVon(m.n), ...aussehen(m), mmr: mmrVon(m.m), rtt: 80, weg: null };
      this.sp.push(s);
      if (this.erg) { this.erg = null; for (const x of this.sp) x.noch = 0; } // jemand rückt nach: zurück in die Raumliste
    } else if (s.ws) { const alt = s.ws; s.ws = null; schliessen(alt); }
    s.ws = ws;
    const wieder = s.weg; if (s.weg) { clearTimeout(s.weg); s.weg = null; }
    if (this.erg) senden(ws, { t: 'end', w: this.erg.w, g: this.erg.g });
    else if (this.m) { // zurück im laufenden Match, der nächste Punkt gleicht alles ab
      if (!wieder) senden(ws, this.startText(s));
      this.alle({ t: 'da', i: this.sp.indexOf(s) }, s);
      if (this.stand === 'offen') { senden(ws, this.standText()); }
      if (this.stand === 'wartet') this.weiter();
    } else if (this.fest) { if (this.sp.every((x) => x.ws)) this.beginnen(); }
    else { this.liste(); if (this.q === 1 && this.sp.length === 2) this.wecker('los', 1200, () => this.beginnen()); }
    return { nachricht: (x) => { if (s.ws === ws) this.nachricht(s, x); }, zu: () => { if (s.ws === ws) this.getrennt(s); } };
  }

  liste() { this.sp.forEach((s, i) => senden(s.ws, { t: 'liste', c: this.code, i, q: this.q, map: this.map, z: this.sets, p: this.punkte, sp: this.sp.map((x) => x.name) })); }

  getrennt(s) {
    s.ws = null;
    if (!this.m || this.erg) { // vor oder nach dem Match: einfach raus
      if (this.fest) { if (!this.m && !this.erg) s.weg = setTimeout(() => { s.weg = null; this.ladenVorbei(); }, WEG_ZEIT); return; }
      this.sp = this.sp.filter((x) => x !== s); this.wecker('los');
      if (this.erg) this.alle({ t: 'solo' }); else this.liste();
      return;
    }
    const i = this.sp.indexOf(s);
    this.alle({ t: 'weg', i, ms: WEG_ZEIT });
    s.weg = setTimeout(() => { s.weg = null; this.ende(1 - Math.floor(i / this.q), 'weg'); }, WEG_ZEIT);
  }

  ladenVorbei() { if (this.m && this.stand !== 'laden' || this.erg) return; this.erg = { w: -1, g: 'abbruch' }; this.alle({ t: 'end', w: -1, g: 'abbruch' }); }

  nachricht(s, m) {
    const i = this.sp.indexOf(s);
    switch (m.t) {
      case 'p': s.rtt = zahl(m.r, 5, 500, s.rtt); return senden(s.ws, { t: 'po', c: m.c, r: this.sp.map((x) => Math.round(x.rtt)) });
      case 'r': if (this.m && vek(m.p, 20) && Array.isArray(m.k)) this.alle({ t: 'r', i, p: m.p, k: [zahl(m.k[0], -20, 20, 0), zahl(m.k[1], -20, 20, 0)] }, s); return;
      case 'bereit': if (this.stand === 'laden') { s.ok = 1; if (this.sp.every((x) => x.ok)) this.los(); } return;
      case 'w': return this.wurf(s, i, m);
      case 'h': return this.treffer(s, i, m);
      case 'aufgeben': if (this.m && !this.erg) this.ende(1 - Math.floor(i / this.q), 'weg'); return;
      case 'mischen': if (!this.m && !this.fest && i === 0) { for (let j = this.sp.length - 1; j > 1; j--) { const k = 1 + Math.floor(Math.random() * j); [this.sp[j], this.sp[k]] = [this.sp[k], this.sp[j]]; } this.liste(); } return;
      case 'start': if (!this.m && !this.fest && i === 0 && this.sp.length === this.n) this.beginnen(); return;
      case 'nochmal': if (this.erg && !this.fest) { s.noch = 1; this.alle({ t: 'noch', n: this.sp.filter((x) => x.noch).length }); if (this.sp.length === this.n && this.sp.every((x) => x.noch)) { this.erg = null; this.beginnen(); } } return;
    }
  }

  // ---- Ablauf ----
  startText(s) {
    return { t: 'start', i: this.sp.indexOf(s), q: this.q, r: this.r, z: this.sets, p: this.punkte, map: this.map, f: this.m.erst, fr: !this.fest, k: s.tok, c: this.code, sp: this.sp.map((x) => ({ n: x.name, s: x.skin, x: x.fx, g: x.sieg, u: x.spur, b: x.ball, l: x.tab, e: x.net, o: x.out, f: x.figur, m: x.mmr })) };
  }
  beginnen() {
    if (this.m && !this.erg && this.stand !== 'aus' || this.sp.length !== this.n) return;
    this.erg = null; this.wecker('los');
    this.m = new Match({ net: 1, doubles: this.q === 2, bestOf: this.sets, target: this.punkte, room: RAEUME[this.map], players: this.sp.map(() => ({ bot: false })) });
    this.stand = 'laden';
    for (const s of this.sp) { s.ok = 0; s.noch = 0; }
    for (const s of this.sp) senden(s.ws, this.startText(s));
    this.wecker('laden', LADE_ZEIT, () => { if (this.stand === 'laden') this.los(); });
  }
  los() { this.wecker('laden'); this.stand = 'wartet'; this.wecker('punkt', VORSTELLUNG, () => this.weiter()); this.erster = 1; }

  standText() { const m = this.m; return { t: 'nx', s: m.score, pk: m.pk, z: m.sets, n: m.setNo, f: m.erst, nr: m.nr, tb: m.tb, zw: m.zwei }; }

  // Nächster Punkt, sobald alle da sind
  weiter() {
    if (this.erg || this.stand !== 'wartet' || this.sp.some((s) => !s.ws)) return;
    const m = this.m;
    if (!this.erster) { m.next(); if (m.over) { this.alle({ t: 'nx' }); return this.ende(m.pending.setWon, 'fertig', 1); } } else m.newPoint();
    this.erster = 0; this.wurfZeit = 0; this.bahn = null; this.stand = 'offen';
    this.alle(this.standText());
    this.wecker('auf', AUFSCHLAG_ZEIT, () => { if (this.stand === 'offen') this.punkt(1 - m.server.team, 'Zeit abgelaufen'); });
  }

  wurf(s, i, m) {
    if (this.stand !== 'offen' || this.m.pl.indexOf(this.m.server) !== i || !aufschlagOrt(m.p, this.m.server)) return;
    this.wurfZeit = Date.now();
    this.alle({ t: 'w', i, p: m.p }, s);
  }

  treffer(s, i, h) {
    const m = this.m, jetzt = Date.now();
    if (!m || this.erg || !vek(h.p, 20) || !vek(h.v, TEMPO) || !vek(h.w, 1600) || Math.abs(h.w[0]) > 1.6 || Math.abs(h.w[1]) > 1.6 || h.w[2] !== 0) return;
    const pl = m.pl[i], dir = pl.team ? 1 : -1;
    if (Math.hypot(...h.v) > TEMPO || h.v[2] * dir < 0.1) return;
    const auf = this.stand === 'offen';
    if (auf) {
      if (m.server !== pl) return;
      if (!this.wurfZeit || !aufschlagOrt(h.p, pl)) return senden(s.ws, this.standText()); // ungültig: der Aufschläger fängt noch einmal an
    } else if (this.stand !== 'ball' || m.hitter !== pl || !this.moeglich(h.p, jetzt - this.seit)) return;
    this.wecker('auf'); this.wecker('punkt');
    this.stand = 'ball'; this.seit = jetzt;
    m.phase = auf ? 'toss' : 'rally'; m.fin = null;
    const k = m.k, r = m.rally, n = Object.hasOwn(SCHLAG, h.n) ? h.n : 'flach', im = zahl(h.im, 0, 100, 5);
    m.remoteHit(pl, { p: h.p, v: h.v, w: h.w, n, im, sv: auf });
    this.alle({ t: 'h', i, p: h.p, v: h.v, w: h.w, n, im, sv: auf, k, r }, s);
    // Bahn bis zum Boden vorausrechnen, falls niemand mehr trifft. Getroffen werden darf nur auf der eigenen Seite, ein Aufschlag erst nach dem Aufspringen
    this.bahn = [];
    let t = 0;
    while (t < 8 && m.phase !== 'fin') { step(m.b, NH, m.room, (a, b, c, d) => m.event(a, b, c, d)); m.spur.ort(m.b, NH); t += NH; if (m.phase === 'rally' && m.b.p[2] * dir > 0 && (m.bn || m.rally > 1)) this.bahn.push([t, m.b.p[0], m.b.p[1], m.b.p[2]]); }
    const f = m.fin || { team: 1 - pl.team, why: 'Aus' }; m.fin = null;
    const naechster = this.sp[m.pl.indexOf(m.hitter)];
    // Wer dran ist, sieht den Ball um seine Laufzeit später: so lange warten, bevor der Punkt zählt
    this.wecker('punkt', t / NTS * 1000 + (this.bahn.length ? naechster.rtt + 250 : 60), () => this.punkt(f.team, f.why, true));
  }

  // Lag der Ball zu dieser Zeit ungefähr dort?
  moeglich(p, ms) {
    if (!this.bahn) return false;
    for (const b of this.bahn) if (b[0] / NTS * 1000 < ms + 220 && Math.hypot(p[0] - b[1], p[1] - b[2], p[2] - b[3]) < 0.12) return true;
    return false;
  }

  // Knappe Punkte (Linie, hauchdünn im Aus, Netzroller) zeigen alle in Zeitlupe (zl: 1), dafür ist die Pause länger.
  // Höchstens alle vier Punkte, bei Satz und Match immer
  punkt(team, why, flug) {
    this.wecker('auf'); this.stand = 'wartet'; this.bahn = null;
    const m = this.m, art = { auf: m.rally === 1, dbl: m.doubles, sx: -m.sx }, vor = { s: m.score.slice(), pk: m.pk.slice(), tb: m.tb, zw: m.zwei }; // Stand vor dem Punkt, gezählt wird auf jedem Gerät gleich
    m.point(team, why, true);
    const satz = m.pending.setWon >= 0;
    this.seitZl = (this.seitZl ?? 9) + 1;
    const zl = flug && (satz || this.seitZl > 3) && knapp(m.spur, art, satz) ? 1 : 0;
    if (zl) this.seitZl = 0;
    this.alle({ t: 'pt', w: team, g: why, ...vor, ra: m.rally, zl });
    this.wecker('punkt', (m.pending.fehler || m.pending.let ? PAUSE_FEHLER : PAUSE_PUNKT) + (zl ? PAUSE_ZEITLUPE : 0), () => this.weiter());
  }

  ende(w, g, still) {
    if (this.erg) return;
    this.erg = { w, g }; this.stand = 'aus';
    for (const k of Object.keys(this.uhren)) this.wecker(k);
    for (const s of this.sp) { clearTimeout(s.weg); s.weg = null; s.noch = 0; }
    if (!still) this.alle({ t: 'end', w, g });
    if (!this.fest) { this.m = null; this.sp = this.sp.filter((s) => s.ws); if (this.sp.length < this.n) this.alle({ t: 'solo' }); }
  }
}
