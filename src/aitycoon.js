// AI Tycoon: die gemeinsame Welt aller Spieler (Firmen, Büros zum Besuchen, Handel, Bündnisse, Grüße).
// Ein Durable Object „welt“ mit eigener SQLite-Datenbank. Eigene, namenlose Firmenkonten (id + Schlüssel im Browser), nichts davon hängt am Hub-Konto.
// Das Spiel liegt in public/aitycoon/ und spricht nur mit /api/aitycoon/.
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const text = (t, n) => String(t ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), zahl = (v, max = 1e15) => { v = Number(v); return Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0; };

/* Firmenlogo: kurze Namen aus festen Listen, Farben und die Teile eines selbst gebauten Logos als Text (Art, Lage, Größe, Farbe). Das Spiel prüft beim Anzeigen jedes Teil noch einmal. */
const farbe = (f, s) => /^#[0-9a-f]{6}$/i.test(f) ? f : s;
const logoVon = l => { const o = { z: text(l.z, 14), f: text(l.f, 14), m: text(l.m, 14), c: farbe(l.c, '#ffffff') }; if (farbe(l.p)) o.p = l.p; if (l.s) o.s = text(l.s, 10); if (l.w) o.w = text(l.w, 10); if (l.z === 'eigen' && typeof l.t === 'string' && l.t.length <= 7400 && !/[<>\\]/.test(l.t)) try { if (Array.isArray(JSON.parse(l.t))) o.t = l.t; } catch { /* kein gültiges Logo */ } return o; };

export class AiTycoonWelt {
  constructor(ctx, env) {
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS firmen(id TEXT PRIMARY KEY, schluessel TEXT, karte TEXT, grundriss TEXT, zeit INTEGER);
      CREATE TABLE IF NOT EXISTS handel(id TEXT PRIMARY KEY, von TEXT, daten TEXT, stand TEXT, kaeufer TEXT, kname TEXT, zeit INTEGER);
      CREATE TABLE IF NOT EXISTS buendnisse(id TEXT PRIMARY KEY, name TEXT, chef TEXT);
      CREATE TABLE IF NOT EXISTS mitglieder(firma TEXT PRIMARY KEY, buendnis TEXT, name TEXT, wert REAL);
      CREATE TABLE IF NOT EXISTS post(id INTEGER PRIMARY KEY AUTOINCREMENT, an TEXT, von TEXT, name TEXT, text TEXT, zeit INTEGER);`);
    this.takt = new Map();
  }
  alle(q, ...p) { return this.sql.exec(q, ...p).toArray(); }
  async fetch(req) {
    try {
      const u = new URL(req.url), w = u.pathname.replace('/api/aitycoon/', ''), id = req.headers.get('x-id') || '', sch = req.headers.get('x-schluessel') || '', jetzt = Date.now();
      if (w === 'hallo') return j({ aityc: 1 });
      const ip = req.headers.get('cf-connecting-ip') || 'x', t = this.takt.get(ip) || { n: 0, ab: jetzt }; if (jetzt - t.ab > 60000) { t.n = 0; t.ab = jetzt; } if (++t.n > 150) return j({ fehler: 'Zu viele Anfragen' }, 429); this.takt.set(ip, t); if (this.takt.size > 5000) this.takt.clear();
      if (w === 'neu') { const n = { id: crypto.randomUUID().slice(0, 13), schluessel: crypto.randomUUID() }; this.sql.exec('INSERT INTO firmen VALUES(?,?,?,?,?)', n.id, n.schluessel, null, null, jetzt); return j(n); }
      const ich = this.alle('SELECT id FROM firmen WHERE id=? AND schluessel=?', id, sch)[0]; if (!ich) return j({ fehler: 'Unbekanntes Konto' }, 401);
      const laenge = Number(req.headers.get('content-length') || 0); if (laenge > 400000) return j({ fehler: 'Zu groß' }, 413); const d = req.method === 'POST' ? await req.json() : {};
      switch (w) {
        case 'firmen': return j(this.alle('SELECT id,karte,zeit FROM firmen WHERE karte IS NOT NULL ORDER BY zeit DESC LIMIT 200').map(f => ({ ...JSON.parse(f.karte), id: f.id, zeit: f.zeit })));
        case 'karte': { const k = d.karte || {}, felder = {}; for (const f of ['wissen', 'logik', 'schreiben', 'code', 'bild', 'ton', 'video', 'agent']) if (k.felder?.[f]) felder[f] = zahl(k.felder[f], 1e5); const s = { name: text(k.name, 24) || 'Firma', farbe: /^#[0-9a-f]{6}$/i.test(k.farbe) ? k.farbe : '#888888', tag: zahl(k.tag), best: zahl(k.best, 1e5), modell: text(k.modell, 40), felder, kunden: zahl(k.kunden), umsatz: zahl(k.umsatz), leute: zahl(k.leute, 1e4), pf: zahl(k.pf), stufe: zahl(k.stufe, 5), preise: zahl(k.preise, 1e4), agi: !!k.agi, vertrauen: zahl(k.vertrauen, 100), forsch: zahl(k.forsch, 1e3), plaene: (Array.isArray(k.plaene) ? k.plaene : []).slice(0, 5).map(p => [text(p?.[0], 16), zahl(p?.[1], 1000)]), top: (Array.isArray(k.top) ? k.top : []).slice(0, 3).map(p => [text(p?.[0], 24), zahl(p?.[1], 1e5)]), bauten: (Array.isArray(k.bauten) ? k.bauten : []).slice(0, 8).map(b => text(b, 12)), ...(k.logo && typeof k.logo === 'object' ? { logo: logoVon(k.logo) } : {}) }; const plan = JSON.stringify(d.grundriss || null); this.sql.exec('UPDATE firmen SET karte=?,grundriss=?,zeit=? WHERE id=?', JSON.stringify(s), plan.length > 300000 ? 'null' : plan, jetzt, id); return j({ ok: 1 }); }
        case 'grundriss': { const f = this.alle('SELECT grundriss FROM firmen WHERE id=?', u.searchParams.get('id'))[0]; return new Response(f?.grundriss || 'null', { headers: { 'content-type': 'application/json' } }); }
        case 'handel': this.sql.exec('DELETE FROM handel WHERE zeit<?', jetzt - 14 * 864e5); return j(this.alle("SELECT * FROM handel WHERE stand='offen' OR von=? LIMIT 200", id).map(h => ({ ...JSON.parse(h.daten), id: h.id, von: h.von, stand: h.stand, kaeufer: h.kaeufer, kname: h.kname, zeit: h.zeit })));
        case 'biete': { if (this.alle('SELECT count(*) n FROM handel WHERE von=?', id)[0].n >= 6) return j({ fehler: 'Höchstens 6 Angebote' }, 400); const h = crypto.randomUUID(); this.sql.exec("INSERT INTO handel VALUES(?,?,?,'offen',NULL,NULL,?)", h, id, JSON.stringify({ art: d.art === 'pf' ? 'pf' : 'daten', was: text(d.was, 12), menge: zahl(d.menge), guete: zahl(d.guete, 100), tage: zahl(d.tage, 400), preis: zahl(d.preis), name: text(d.name, 24) }), jetzt); return j({ id: h }); }
        case 'nimm': { const h = this.alle("SELECT * FROM handel WHERE id=? AND stand='offen' AND von<>?", d.id, id)[0]; if (!h) return j({ fehler: 'Schon weg' }, 409); this.sql.exec("UPDATE handel SET stand='verkauft',kaeufer=?,kname=? WHERE id=?", id, text(d.name, 24), d.id); return j({ ...JSON.parse(h.daten), id: h.id, von: h.von }); }
        case 'handelweg': this.sql.exec('DELETE FROM handel WHERE id=? AND von=?', d.id, id); return j({ ok: 1 });
        case 'buendnisse': return j(this.alle('SELECT * FROM buendnisse LIMIT 100').map(b => ({ ...b, mitglieder: Object.fromEntries(this.alle('SELECT firma,name,wert FROM mitglieder WHERE buendnis=?', b.id).map(m => [m.firma, { name: m.name, wert: m.wert }])) })));
        case 'gruende': { const b = crypto.randomUUID().slice(0, 8); this.sql.exec('INSERT INTO buendnisse VALUES(?,?,?)', b, text(d.name, 24) || 'Bündnis', id); this.sql.exec('INSERT OR REPLACE INTO mitglieder VALUES(?,?,?,0)', id, b, text(d.ich, 24)); return j({ id: b }); }
        case 'trete': if (!this.alle('SELECT id FROM buendnisse WHERE id=?', d.id)[0]) return j({ fehler: 'Gibt es nicht mehr' }, 404); if (this.alle('SELECT count(*) n FROM mitglieder WHERE buendnis=?', d.id)[0].n >= 6) return j({ fehler: 'Bündnis ist voll' }, 400); this.sql.exec('INSERT OR REPLACE INTO mitglieder VALUES(?,?,?,0)', id, d.id, text(d.ich, 24)); return j({ ok: 1 });
        case 'verlasse': this.sql.exec('DELETE FROM mitglieder WHERE firma=?', id); this.sql.exec('DELETE FROM buendnisse WHERE id NOT IN (SELECT buendnis FROM mitglieder)'); return j({ ok: 1 });
        case 'beitrag': this.sql.exec('UPDATE mitglieder SET wert=max(wert,?),name=? WHERE firma=? AND buendnis=?', zahl(d.wert), text(d.ich, 24), id, d.id); return j({ ok: 1 });
        case 'gruss': if (this.alle('SELECT count(*) n FROM post WHERE von=? AND zeit>?', id, jetzt - 36e5)[0].n >= 20) return j({ fehler: 'Kurz warten' }, 429); this.sql.exec('INSERT INTO post(an,von,name,text,zeit) VALUES(?,?,?,?,?)', text(d.an, 40), id, text(d.name, 24), text(d.text, 60), jetzt); return j({ ok: 1 });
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
  if (request.method === 'POST') { try { if (!HOSTS.test(new URL(request.headers.get('origin')).hostname)) throw 0; } catch { return j({ fehler: 'Herkunft' }, 403); } }
  return env.AITYCOON.get(env.AITYCOON.idFromName('welt')).fetch(request);
}
