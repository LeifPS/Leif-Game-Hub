// AI Tycoon: die gemeinsame Welt aller Spieler (Kalender, Computer-Firmen, Firmen der Spieler, Büros zum Besuchen, Handel, Bündnisse, Grüße).
// Ein Durable Object „welt“ mit eigener SQLite-Datenbank. Eigene, namenlose Firmenkonten (id + Schlüssel im Browser), nichts davon hängt am Hub-Konto.
// Das Spiel liegt in public/aitycoon/ und spricht nur mit /api/aitycoon/. Neuigkeiten kommen sofort über den WebSocket /api/aitycoon/live, ohne ihn fragt das Spiel regelmäßig nach.
import { neueWelt, weiter, aktion, glaubhaft, melde, ergaenze, ohneAnteile } from './aitycoon-welt.js';
import { ARTEN, FELDER } from '../public/aitycoon/daten.js';

const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const text = (t, n) => String(t ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), zahl = (v, max = 1e15) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0; };
const farbe = (f, s) => (/^#[0-9a-f]{6}$/i.test(f) ? f : s), liste = (l, n) => (Array.isArray(l) ? l : []).slice(0, n);

/* Firmenlogo: kurze Namen aus festen Listen, Farben und die Teile eines selbst gebauten Logos als Text (Art, Lage, Größe, Farbe). Das Spiel prüft beim Anzeigen jedes Teil noch einmal. */
const logoVon = (l) => { const o = { z: text(l.z, 14), f: text(l.f, 14), m: text(l.m, 14), c: farbe(l.c, '#ffffff') }; if (farbe(l.p)) o.p = l.p; if (l.s) o.s = text(l.s, 10); if (l.w) o.w = text(l.w, 10); if (l.z === 'eigen' && typeof l.t === 'string' && l.t.length <= 7400 && !/[<>\\]/.test(l.t)) try { if (Array.isArray(JSON.parse(l.t))) o.t = l.t; } catch { /* kein gültiges Logo */ } return o; };
/* Andere sehen, was eine Firma hat, aber nicht, woran sie gerade arbeitet */
const ohneArbeit = (g) => { if (g && typeof g === 'object') delete g.arbeit; return g || null; };
/* Visitenkarte einer Firma: nur bekannte Felder, alles begrenzt */
const karteVon = (k) => {
  const felder = {}, arten = {}; for (const f in FELDER) if (k.felder?.[f]) felder[f] = zahl(k.felder[f], 1e5); for (const a in ARTEN) if (Array.isArray(k.arten?.[a])) arten[a] = [text(k.arten[a][0], 24), zahl(k.arten[a][1], 1e5)];
  const reihen = {}; for (const a in ARTEN) { const l = liste(k.reihen?.[a], 5).map((q) => [text(q?.[0], 28), zahl(q?.[1], 1e5), ...(Array.isArray(q?.[2]) && q[2].length === 3 ? [q[2].map((v) => zahl(v, 1e5))] : [])]).filter((q) => q[0] && q[1]); if (l.length) reihen[a] = l; }
  return { name: text(k.name, 24) || 'Firma', farbe: farbe(k.farbe, '#888888'), tag: zahl(k.tag, 1e6), best: zahl(k.best, 1e5), modell: text(k.modell, 40), felder, ...(Object.keys(arten).length ? { arten } : {}), ...(Object.keys(reihen).length ? { reihen } : {}), kunden: zahl(k.kunden), umsatz: zahl(k.umsatz), leute: zahl(k.leute, 1e4), pf: zahl(k.pf), stufe: zahl(k.stufe, 5), ...(k.etagen ? { etagen: zahl(k.etagen, 8) } : {}), preise: zahl(k.preise, 1e4), agi: !!k.agi, vertrauen: zahl(k.vertrauen, 100), forsch: zahl(k.forsch, 1e3), plaene: liste(k.plaene, 5).map((p) => [text(p?.[0], 16), zahl(p?.[1], 1000)]), top: liste(k.top, 3).map((p) => [text(p?.[0], 24), zahl(p?.[1], 1e5)]), bauten: liste(k.bauten, 8).map((b) => text(b, 12)), ...(liste(k.orte, 13).length ? { orte: liste(k.orte, 13).map((o) => text(o, 14)).filter((o) => /^[a-z]{3,14}$/.test(o)) } : {}),
    ...(k.jahr ? { jahr: [text(k.jahr[0], 24), zahl(k.jahr[1], 1e5)] } : {}), ...(k.logo && typeof k.logo === 'object' ? { logo: logoVon(k.logo) } : {}) };
};

export class AiTycoonWelt {
  constructor(ctx, env) {
    this.ctx = ctx; this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS firmen(id TEXT PRIMARY KEY, schluessel TEXT, karte TEXT, grundriss TEXT, zeit INTEGER);
      CREATE TABLE IF NOT EXISTS handel(id TEXT PRIMARY KEY, von TEXT, daten TEXT, stand TEXT, kaeufer TEXT, kname TEXT, zeit INTEGER);
      CREATE TABLE IF NOT EXISTS buendnisse(id TEXT PRIMARY KEY, name TEXT, chef TEXT);
      CREATE TABLE IF NOT EXISTS mitglieder(firma TEXT PRIMARY KEY, buendnis TEXT, name TEXT, wert REAL);
      CREATE TABLE IF NOT EXISTS post(id INTEGER PRIMARY KEY AUTOINCREMENT, an TEXT, von TEXT, name TEXT, text TEXT, zeit INTEGER);
      CREATE TABLE IF NOT EXISTS welt(id TEXT PRIMARY KEY, daten TEXT);
      CREATE TABLE IF NOT EXISTS aktionen(firma TEXT, art TEXT, tag REAL, PRIMARY KEY(firma, art));`);
    try { this.sql.exec('ALTER TABLE firmen ADD COLUMN platz INTEGER'); } catch { /* Spalte gibt es schon */ }
    for (const f of this.alle('SELECT id FROM firmen WHERE karte IS NOT NULL AND platz IS NULL ORDER BY rowid')) this.platz(f.id); // wer zuerst da war, wohnt in der Mitte
    this.takt = new Map(); const w = this.alle("SELECT daten FROM welt WHERE id='welt'")[0]; this.w = w ? ergaenze(JSON.parse(w.daten)) : null;
    if (!this.w) { // Die Welt beginnt dort, wo die älteste Firma schon ist
      this.w = neueWelt(); let tag = 0; for (const f of this.firmen()) { tag = Math.max(tag, Math.min(f.tag || 0, 20000)); this.w.best = Math.max(this.w.best, glaubhaft(f.best || 0, f.tag)); } const best = this.w.best; this.w.best = Math.min(best, 1040); weiter(this.w, tag * .8); this.w.best = best; this.w.bestTag = this.w.tag; weiter(this.w, tag); this.w.news = this.w.news.slice(0, 6); this.sichere();
    }
  }
  alle(q, ...p) { return this.sql.exec(q, ...p).toArray(); }
  sichere() { this.sql.exec("INSERT OR REPLACE INTO welt VALUES('welt',?)", JSON.stringify(this.w)); this.gesichert = this.w.tag; }
  firmen() { return this.alle('SELECT id,karte,zeit,platz FROM firmen WHERE karte IS NOT NULL ORDER BY zeit DESC LIMIT 200').map((f) => { const { tut, ...k } = JSON.parse(f.karte); return { ...k, id: f.id, zeit: f.zeit, platz: f.platz }; }); }
  /* Feste Adresse in der Stadt, für alle gleich. Je 12 Spieler teilen sich einen Stadtteil. Wer 60 Tage nicht da war, macht seinen Platz frei, wenn ihn jemand braucht. */
  freierPlatz() { const ab = Date.now() - 60 * 864e5, weg = new Set(this.alle('SELECT platz FROM firmen WHERE platz IS NOT NULL AND zeit>=?', ab).map((f) => f.platz)); let n = 0; while (weg.has(n)) n++; return n; }
  platz(id) { const da = this.alle('SELECT platz FROM firmen WHERE id=?', id)[0]?.platz; if (da !== null && da !== undefined) return da; const n = this.freierPlatz(); this.sql.exec('UPDATE firmen SET platz=NULL WHERE platz=?', n); this.sql.exec('UPDATE firmen SET platz=? WHERE id=?', n, id); return n; }
  aktive() { const ab = Date.now() - 7 * 864e5; return this.firmen().filter((f) => f.zeit > ab); }

  /* ---------- Welt ---------- */
  weltPaket() { return { tag: this.w.tag, riv: this.w.riv, preis: this.w.preis, news: this.w.news, da: this.da() }; }
  da() { return [...new Set(this.ctx.getWebSockets?.().map((s) => s.deserializeAttachment()?.id).filter(Boolean) || [])]; }
  /* Eine Firma meldet ihr Alter. Der Kalender geht so weit, wie die schnellste gerade spielende Firma gekommen ist. Pausiert jemand, hält er die anderen nicht auf. */
  puls(a, tag) {
    const jetzt = Date.now(); tag = zahl(tag, 1e6); if (a.tag === undefined || tag < a.tag) { a.tag = tag; a.w = this.w.tag; a.zeit = jetzt; return; }
    const schritt = Math.min(tag - a.tag, (jetzt - a.zeit) / 1000 * 2.3 + 6), ziel = a.w + schritt; a.tag = tag; a.zeit = jetzt; if (ziel > this.w.tag) this.vor(ziel); a.w = this.w.tag;
  }
  vor(ziel) {
    const l = weiter(this.w, ziel, () => this.aktive()); if (l.some((e) => e.t === 'preis')) { const ab = Date.now() - 60 * 864e5, da = new Set(this.firmen().filter((f) => f.zeit > ab).map((f) => f.id)); this.ohneAnteile((q) => !da.has(q)); } for (const e of l) this.rundruf(e.t === 'rivale' ? { t: 'rivale', id: e.id, q: this.w.riv[e.id], tag: this.w.tag, n: this.w.news.find((n) => n.id === e.id) } : { ...e, tag: this.w.tag });
    if (l.length || this.w.tag - (this.gesichert || 0) > 6) this.sichere(); if (Math.floor(this.w.tag) !== this.gemeldet) { this.gemeldet = Math.floor(this.w.tag); this.rundruf({ t: 'zeit', tag: this.w.tag }); }
  }
  /* Wer neu anfängt oder 60 Tage nicht da war, gibt seine Firmenanteile zurück */
  ohneAnteile(weg) { const l = ohneAnteile(this.w, weg); for (const q of l) this.rundruf({ t: 'rivale', id: q, q: this.w.riv[q], tag: this.w.tag, still: 1 }); if (l.length) this.sichere(); }
  neueKarte(id, k, alt) {
    if (alt && k.tag < 60 && (alt.tag || 0) > 150) this.ohneAnteile((q) => q === id);
    if (!alt && this.w.tag < 30 && k.tag > 60 && this.firmen().length < 2) { this.w.best = Math.min(1040, k.best); weiter(this.w, k.tag * .8); this.w.best = glaubhaft(k.best, k.tag); this.w.bestTag = this.w.tag; weiter(this.w, k.tag); this.w.news = this.w.news.slice(0, 6); this.rundruf({ t: 'welt', ...this.weltPaket() }); } // eine ältere Firma zieht in die leere Welt ein
    const g = glaubhaft(k.best, k.tag); if (g > this.w.best) { this.w.best = g; this.w.bestTag = this.w.tag; } const n = [];
    if (!alt) n.push(melde(this.w, { art: 'neu', id, wer: k.name })); else { if (k.best > (alt.best || 0) && k.modell && k.modell !== alt.modell) n.push(melde(this.w, { art: 'modell', id, wer: k.name, was: k.modell, p: Math.round(k.best) })); if (k.agi && !alt.agi) n.push(melde(this.w, { art: 'agi', id, wer: k.name })); for (const b of k.bauten) if (!(alt.bauten || []).includes(b)) n.push(melde(this.w, { art: 'bau', id, wer: k.name, was: b })); for (const o of (k.orte || []).filter((q) => !(alt.orte || []).includes(q)).slice(0, 2)) n.push(melde(this.w, { art: 'ort', id, wer: k.name, was: o })); if (k.stufe > (alt.stufe || 0)) n.push(melde(this.w, { art: 'umzug', id, wer: k.name, was: k.stufe })); }
    if (n.length) this.sichere(); return n;
  }

  /* ---------- Live-Verbindung ---------- */
  rundruf(o, ausser) { const t = JSON.stringify(o); for (const s of this.ctx.getWebSockets?.() || []) { const a = s.deserializeAttachment(); if (a?.id && a.id !== ausser) try { s.send(t); } catch { /* schon weg */ } } }
  an(id, o) { let n = 0; for (const s of this.ctx.getWebSockets?.() || []) if (s.deserializeAttachment()?.id === id) try { s.send(JSON.stringify(o)); n++; } catch { /* schon weg */ } return n; }
  webSocketMessage(s, m) {
    try {
      if (typeof m !== 'string' || m.length > 600) return; const d = JSON.parse(m), a = s.deserializeAttachment() || {}, jetzt = Date.now(); if (jetzt - (a.ab || 0) > 10000) { a.ab = jetzt; a.n = 0; } if (++a.n > 40) { s.serializeAttachment(a); return; }
      if (d.t === 'ich') { const f = this.alle('SELECT id FROM firmen WHERE id=? AND schluessel=?', text(d.id, 40), text(d.schluessel, 60))[0]; if (!f) { s.close(4001, 'Unbekanntes Konto'); return; } const neu = !this.da().includes(f.id); a.id = f.id; delete a.tag; s.serializeAttachment(a); s.send(JSON.stringify({ t: 'welt', ...this.weltPaket() })); if (neu) this.rundruf({ t: 'da', id: f.id, an: 1 }, f.id); return; }
      if (!a.id) return;
      if (d.t === 'puls') { this.puls(a, d.tag); s.serializeAttachment(a); return; }
      if (d.t === 'besuch') { const wo = text(d.id, 40); s.serializeAttachment(a); if (wo && wo !== a.id) this.an(wo, { t: 'gast', id: a.id, name: this.name(a.id) }); return; }
      s.serializeAttachment(a);
    } catch { /* kaputte Nachricht */ }
  }
  webSocketClose(s) { const id = s.deserializeAttachment()?.id; try { s.close(); } catch { /* schon zu */ } if (id && !(this.ctx.getWebSockets?.() || []).some((q) => q !== s && q.deserializeAttachment()?.id === id)) this.rundruf({ t: 'da', id, an: 0 }, id); }
  webSocketError(s) { this.webSocketClose(s); }
  name(id) { const f = this.alle('SELECT karte FROM firmen WHERE id=?', id)[0]; return f?.karte ? JSON.parse(f.karte).name : 'Jemand'; }

  /* ---------- Anfragen ---------- */
  async fetch(req) {
    try {
      const u = new URL(req.url), w = u.pathname.replace('/api/aitycoon/', ''), id = req.headers.get('x-id') || '', sch = req.headers.get('x-schluessel') || '', jetzt = Date.now();
      if (w === 'hallo') return j({ aityc: 1, live: 1 });
      const ip = req.headers.get('cf-connecting-ip') || 'x', t = this.takt.get(ip) || { n: 0, ab: jetzt }; if (jetzt - t.ab > 60000) { t.n = 0; t.ab = jetzt; } if (++t.n > 240) return j({ fehler: 'Zu viele Anfragen' }, 429); this.takt.set(ip, t); if (this.takt.size > 5000) this.takt.clear();
      if (w === 'live') { if (req.headers.get('upgrade') !== 'websocket') return j({ fehler: 'websocket' }, 426); if (this.ctx.getWebSockets().length > 300) return j({ fehler: 'Voll' }, 503); const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s); return new Response(null, { status: 101, webSocket: c }); }
      if (w === 'neu') { const n = { id: crypto.randomUUID().slice(0, 13), schluessel: crypto.randomUUID() }; this.sql.exec('INSERT INTO firmen(id,schluessel,karte,grundriss,zeit) VALUES(?,?,?,?,?)', n.id, n.schluessel, null, null, jetzt); return j(n); }
      const ich = this.alle('SELECT id FROM firmen WHERE id=? AND schluessel=?', id, sch)[0]; if (!ich) return j({ fehler: 'Unbekanntes Konto' }, 401);
      const laenge = Number(req.headers.get('content-length') || 0); if (laenge > 400000) return j({ fehler: 'Zu groß' }, 413); const d = req.method === 'POST' ? await req.json() : {};
      switch (w) {
        case 'firmen': return j(this.firmen());
        case 'welt': { if (d.tag !== undefined) { const a = (this.ohneLive ??= new Map()).get(id) || {}; this.puls(a, d.tag); this.ohneLive.set(id, a); if (this.ohneLive.size > 500) this.ohneLive.clear(); } return j({ ...this.weltPaket(), platz: this.alle('SELECT platz FROM firmen WHERE id=?', id)[0].platz ?? this.freierPlatz() }); }
        case 'karte': {
          const s = karteVon(d.karte || {}), plan = JSON.stringify(ohneArbeit(d.grundriss)), vor = this.alle('SELECT karte,grundriss FROM firmen WHERE id=?', id)[0], neuPlan = plan.length > 300000 ? 'null' : plan;
          this.sql.exec('UPDATE firmen SET karte=?,grundriss=?,zeit=? WHERE id=?', JSON.stringify(s), neuPlan, jetzt, id); const platz = this.platz(id), n = this.neueKarte(id, s, vor.karte ? JSON.parse(vor.karte) : null); this.rundruf({ t: 'firma', f: { ...s, id, zeit: jetzt, platz }, plan: vor.grundriss !== neuPlan ? 1 : 0, n }, id); return j({ ok: 1, platz });
        }
        case 'aktion': { // etwas an einer Computer-Firma verändern, höchstens so oft wie im Spiel erlaubt
          const f = this.firmen().find((q) => q.id === id), art = text(d.a, 8) + (['kopf', 'anteil', 'fokus', 'schub'].includes(d.a) ? ':' + text(d.id, 14) : ''), pause = { kopf: 50, offen: 25, anteil: Number(d.n) > 0 ? 13 : -1, fokus: 40, schub: 25 }[d.a]; if (!f || pause === undefined) return j({ fehler: 'Geht nicht' }, 400); const l = this.alle('SELECT tag FROM aktionen WHERE firma=? AND art=?', id, art)[0]; if (l && this.w.tag - l.tag < pause) return j({ fehler: 'Das geht erst später wieder' }, 429);
          const r = aktion(this.w, { a: d.a, id: text(d.id, 14), n: d.n, art: text(d.art, 8) }, f); if (!r) return j({ fehler: 'Das geht bei dieser Firma gerade nicht' }, 409); if (pause > 0) this.sql.exec('INSERT OR REPLACE INTO aktionen VALUES(?,?,?)', id, art, this.w.tag); this.sichere(); for (const q of [].concat(r[1])) this.rundruf({ t: 'rivale', id: q, q: this.w.riv[q], tag: this.w.tag, still: 1 }); if (d.a === 'offen' || r[2]) this.rundruf({ t: 'news', n: this.w.news[0] }); return j({ ok: 1, ant: this.w.riv[text(d.id, 14)]?.ant || [] });
        }
        case 'grundriss': { const f = this.alle('SELECT grundriss FROM firmen WHERE id=?', u.searchParams.get('id'))[0]; return j(ohneArbeit(JSON.parse(f?.grundriss || 'null'))); }
        case 'handel': this.sql.exec('DELETE FROM handel WHERE zeit<?', jetzt - 14 * 864e5); return j(this.alle("SELECT * FROM handel WHERE stand='offen' OR von=? LIMIT 200", id).map((h) => ({ ...JSON.parse(h.daten), id: h.id, von: h.von, stand: h.stand, kaeufer: h.kaeufer, kname: h.kname, zeit: h.zeit })));
        case 'biete': { if (this.alle('SELECT count(*) n FROM handel WHERE von=?', id)[0].n >= 6) return j({ fehler: 'Höchstens 6 Angebote' }, 400); const h = crypto.randomUUID(); this.sql.exec("INSERT INTO handel VALUES(?,?,?,'offen',NULL,NULL,?)", h, id, JSON.stringify({ art: d.art === 'pf' ? 'pf' : 'daten', was: text(d.was, 12), menge: zahl(d.menge), guete: zahl(d.guete, 100), tage: zahl(d.tage, 400), preis: zahl(d.preis), name: text(d.name, 24) }), jetzt); this.rundruf({ t: 'neues', was: 'handel' }, id); return j({ id: h }); }
        case 'nimm': { const h = this.alle("SELECT * FROM handel WHERE id=? AND stand='offen' AND von<>?", d.id, id)[0]; if (!h) return j({ fehler: 'Schon weg' }, 409); this.sql.exec("UPDATE handel SET stand='verkauft',kaeufer=?,kname=? WHERE id=?", id, text(d.name, 24), d.id); this.rundruf({ t: 'neues', was: 'handel' }, id); return j({ ...JSON.parse(h.daten), id: h.id, von: h.von }); }
        case 'handelweg': this.sql.exec('DELETE FROM handel WHERE id=? AND von=?', d.id, id); this.rundruf({ t: 'neues', was: 'handel' }, id); return j({ ok: 1 });
        case 'buendnisse': return j(this.alle('SELECT * FROM buendnisse LIMIT 100').map((b) => ({ ...b, mitglieder: Object.fromEntries(this.alle('SELECT firma,name,wert FROM mitglieder WHERE buendnis=?', b.id).map((m) => [m.firma, { name: m.name, wert: m.wert }])) })));
        case 'gruende': { const b = crypto.randomUUID().slice(0, 8); this.sql.exec('INSERT INTO buendnisse VALUES(?,?,?)', b, text(d.name, 24) || 'Bündnis', id); this.sql.exec('INSERT OR REPLACE INTO mitglieder VALUES(?,?,?,0)', id, b, text(d.ich, 24)); this.rundruf({ t: 'neues', was: 'bund' }, id); return j({ id: b }); }
        case 'trete': if (!this.alle('SELECT id FROM buendnisse WHERE id=?', d.id)[0]) return j({ fehler: 'Gibt es nicht mehr' }, 404); if (this.alle('SELECT count(*) n FROM mitglieder WHERE buendnis=?', d.id)[0].n >= 6) return j({ fehler: 'Bündnis ist voll' }, 400); this.sql.exec('INSERT OR REPLACE INTO mitglieder VALUES(?,?,?,0)', id, d.id, text(d.ich, 24)); this.rundruf({ t: 'neues', was: 'bund' }, id); return j({ ok: 1 });
        case 'verlasse': this.sql.exec('DELETE FROM mitglieder WHERE firma=?', id); this.sql.exec('DELETE FROM buendnisse WHERE id NOT IN (SELECT buendnis FROM mitglieder)'); this.rundruf({ t: 'neues', was: 'bund' }, id); return j({ ok: 1 });
        case 'beitrag': this.sql.exec('UPDATE mitglieder SET wert=max(wert,?),name=? WHERE firma=? AND buendnis=?', zahl(d.wert), text(d.ich, 24), id, d.id); return j({ ok: 1 });
        case 'gruss': if (this.alle('SELECT count(*) n FROM post WHERE von=? AND zeit>?', id, jetzt - 36e5)[0].n >= 20) return j({ fehler: 'Kurz warten' }, 429); this.sql.exec('INSERT INTO post(an,von,name,text,zeit) VALUES(?,?,?,?,?)', text(d.an, 40), id, text(d.name, 24), text(d.text, 60), jetzt); this.an(text(d.an, 40), { t: 'neues', was: 'post' }); return j({ ok: 1 });
        case 'post': { const l = this.alle('SELECT * FROM post WHERE an=?', id); this.sql.exec('DELETE FROM post WHERE an=?', id); return j(l); }
      }
      return j({ fehler: 'Unbekannt' }, 404);
    } catch (e) { return j({ fehler: 'Serverfehler' }, 500); }
  }
}

const HOSTS = /^(lgh\.leifps\.workers\.dev|([a-z]+\.)?leifps\.de|localhost|127\.0\.0\.1)$/;
export async function aitycoonWeiche(request, env) {
  const u = new URL(request.url); if (!u.pathname.startsWith('/api/aitycoon/')) return null;
  if (!env.AITYCOON) return j({ fehler: 'Die gemeinsame Welt ist gerade aus' }, 503);
  if (request.method === 'POST' || request.headers.get('upgrade') === 'websocket') { try { if (!HOSTS.test(new URL(request.headers.get('origin')).hostname)) throw 0; } catch { return j({ fehler: 'Herkunft' }, 403); } }
  return env.AITYCOON.get(env.AITYCOON.idFromName('welt')).fetch(request);
}
