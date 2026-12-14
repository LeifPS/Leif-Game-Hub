// Lieder-Raten (lieder.leifps.de, Oberfläche in public/lieder/): Räume mit Code, öffentliche Raumliste, Playlists.
// Ein Raum = eine Zeile in D1. Der Stand ergibt sich aus der Uhrzeit, auf dem Server läuft kein Timer.
// Lösungen (Titel, Künstler, Tipps der anderen) verlassen den Server erst bei der Auflösung.
export const LIEDER_HOST = 'lieder.leifps.de';
export const VORLAUF_MS = 4000;
export const LOESUNG_MS = 8000;
export const RANG_MS = 6000;
const WEG_MS = 15000;          // wer so lange nicht fragt, zählt beim Warten nicht mehr mit
const RAUS_MS = 120000;        // danach fliegt man aus der Spielerliste
const MAX_SPIELER = 12;
const BUCHSTABEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const MODI = ['titel', 'kuenstler', 'beides'];
const ANZAHLEN = [5, 10, 15, 20];
const ZEITEN = [15, 20, 30, 45];
const FARBEN = 8, FORMEN = 4;

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const norm = (s) => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' und ').replace(/\bxmas\b/g, 'christmas').replace(/\band\b/g, 'und').replace(/[^a-z0-9]+/g, ' ').trim()
  .replace(/^(the|die|der|das) /, '').replace(/ /g, '');
// Kurzer Fingerabdruck eines Liedes für "schon gehört" (gleiche Rechnung in public/lieder/app.js)
export function fingerabdruck(t, k) {
  let h = 2166136261;
  for (const c of norm(kernTitel(t)) + '|' + norm(k)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h.toString(36);
}
const kernTitel = (t) => String(t).replace(/\s*[([][^)\]]*(feat|ft\.|with|remix|remaster|version|edit|mix|live|from|aus )[^)\]]*[)\]]/gi, '').replace(/\s+-\s+.*$/, '').trim() || String(t);

function abstand(a, b) {
  let v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    v = n;
  }
  return v[b.length];
}
export function stimmt(tipp, namen) {
  const t = norm(tipp);
  return t.length > 0 && namen.some((n) => {
    const z = norm(n);
    if (!z || t.length < Math.min(3, z.length)) return false;
    return abstand(t, z) <= (z.length < 5 ? 0 : Math.min(4, Math.max(1, Math.floor(z.length / 7)))) || (t.length >= 12 && z.startsWith(t));
  });
}
// Alle Schreibweisen, die als richtig zählen
export function titelVarianten(t, weitere = []) {
  const v = new Set([t, kernTitel(t), t.replace(/\([^)]*\)/g, ''), t.replace(/[()]/g, ''), ...weitere]);
  const klammer = /^\(([^)]+)\)/.exec(t); if (klammer) v.add(klammer[1]);
  return [...v].map((x) => x.trim()).filter(Boolean);
}
export function kuenstlerVarianten(k, weitere = [], zerlegen = false) {
  const v = new Set([k, ...weitere]);
  if (zerlegen) for (const teil of k.split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\bx\b|\bwith\b|\bund\b|\band\b)\s*/i)) if (teil.trim().length >= 2) v.add(teil.trim());
  return [...v];
}

/* ---------- Ablauf ---------- */
const DAUER = (r) => ({ countdown: VORLAUF_MS, lied: r.einst.zeit * 1000, loesung: LOESUNG_MS, rang: RANG_MS });
const aktiv = (s, jetzt) => jetzt - s.zuletzt < WEG_MS;
const neuesLied = (r) => { for (const s of Object.values(r.spieler)) { s.dran = false; s.tipp = { t: '', k: '' }; s.richtig = { t: false, k: false }; s.treffer = 0; s.bonus = 0; } };

function weiter(r, jetzt) {
  for (;;) {
    const d = DAUER(r)[r.phase], bis = r.start;
    if (r.phase === 'countdown' && jetzt >= bis + d) { r.phase = 'lied'; r.start = bis + d; }
    else if (r.phase === 'lied') {
      const da = Object.values(r.spieler).filter((s) => aktiv(s, jetzt));
      const alle = da.length > 0 && da.every((s) => s.dran);
      if (!alle && jetzt < bis + d) return;
      r.phase = 'loesung';
      r.start = alle ? Math.min(jetzt, bis + d) : bis + d;
      werten(r);
    } else if (r.phase === 'loesung' && jetzt >= bis + d) {
      r.phase = r.i + 1 >= r.lieder.length ? 'ende' : 'rang'; r.start = bis + d;
    } else if (r.phase === 'rang' && jetzt >= bis + d) {
      r.i++; r.phase = 'lied'; r.start = bis + d; neuesLied(r);
    } else return;
  }
}

// Am Ende eines Liedes: Serien fortschreiben
function werten(r) {
  for (const s of Object.values(r.spieler)) {
    if (s.richtig.t || s.richtig.k) {
      s.serie = (s.serie || 0) + 1;
      s.bonus = s.serie >= 2 ? Math.min(100, (s.serie - 1) * 25) : 0;
      s.treffer += s.bonus; s.punkte += s.bonus;
      s.besteSerie = Math.max(s.besteSerie || 0, s.serie);
    } else s.serie = 0;
  }
  const l = r.lieder[r.i];
  r.verlauf.push({ t: l.t, k: l.k, bild: l.bild });
  r.vermeiden = [...r.vermeiden.filter((h) => h !== l.h), l.h].slice(-1500);
}

function sicht(r, ich, jetzt) {
  const l = r.lieder[r.i];
  const offen = ['loesung', 'rang', 'ende'].includes(r.phase);
  const d = DAUER(r)[r.phase] || 0;
  return {
    code: r.code, offen: r.offen, host: r.host, einst: r.einst, ich,
    phase: r.phase, i: r.i, anzahl: r.lieder.length, runde: r.runde,
    rest: d ? Math.max(0, r.start + d - jetzt) : 0, dauer: d,
    ton: ['lied', 'loesung', 'rang'].includes(r.phase) ? l.ton : null,
    naechster: r.phase === 'rang' || r.phase === 'loesung' ? r.lieder[r.i + 1]?.ton || null : null,
    loesung: offen && l ? { t: l.t, k: l.k, bild: l.bild, h: l.h } : null,
    verlauf: r.phase === 'ende' ? r.verlauf : undefined,
    spieler: Object.entries(r.spieler).map(([id, s]) => {
      const zeigen = offen || id === ich;
      return {
        id, name: s.name, farbe: s.farbe, form: s.form, da: aktiv(s, jetzt), dran: s.dran,
        // vor der Auflösung sieht niemand Punkte, Tipps oder ob etwas richtig war
        punkte: offen ? s.punkte : s.punkte - s.treffer, treffer: offen ? s.treffer : 0, bonus: offen ? s.bonus : 0,
        serie: offen ? s.serie || 0 : (s.serie || 0), besteSerie: s.besteSerie || 0, schnellste: s.schnellste || null,
        tipp: zeigen ? s.tipp : { t: '', k: '' }, richtig: offen ? s.richtig : { t: false, k: false },
      };
    }),
  };
}

/* ---------- Playlists ---------- */
const listenCache = new Map();
async function festeListe(env, url, id) {
  if (!/^[a-z0-9-]{1,30}$/.test(id) || id.startsWith('charts')) return null;
  if (listenCache.has(id)) return listenCache.get(id);
  const r = await env.ASSETS.fetch(new Request(new URL(`/lieder/listen/${id}.json`, url)));
  if (!r.ok) return null;
  const l = (await r.json()).map((s) => ({ ...s, h: fingerabdruck(s.t, s.k) }));
  listenCache.set(id, l);
  return l;
}
const guterTon = (u) => typeof u === 'string' && u.length < 400 && /^https:\/\/[a-z0-9.-]+\.(apple|mzstatic)\.com\//i.test(u);
const gutesBild = (u) => typeof u === 'string' && u.length < 400 && /^https:\/\/[a-z0-9.-]+\.(apple|mzstatic)\.com\//i.test(u) ? u : '';

// Zufällige Auswahl, schon Gehörtes zuletzt (das am längsten Zurückliegende zuerst)
function auswahl(pool, vermeiden, n) {
  const pos = new Map(vermeiden.map((h, i) => [h, i]));
  const mischen = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const neu = mischen(pool.filter((s) => !pos.has(s.h)));
  const alt = pool.filter((s) => pos.has(s.h)).sort((a, b) => pos.get(a.h) - pos.get(b.h));
  return [...neu, ...alt].slice(0, n);
}

/* ---------- Aktionen ---------- */
function farbeForm(s, b) {
  s.name = String(b.name || '').trim().slice(0, 16) || s.name || 'Jemand';
  if (Number.isInteger(b.farbe) && b.farbe >= 0 && b.farbe < FARBEN) s.farbe = b.farbe;
  if (Number.isInteger(b.form) && b.form >= 0 && b.form < FORMEN) s.form = b.form;
}
function gehoert(r, b) {
  if (!Array.isArray(b.gehoert)) return;
  const neu = b.gehoert.filter((h) => typeof h === 'string' && /^[0-9a-z]{1,8}$/.test(h)).slice(-600);
  const schon = new Set(r.vermeiden);
  r.vermeiden = [...neu.filter((h) => !schon.has(h)), ...r.vermeiden].slice(-1500);
}
function neuerSpieler(r, b, jetzt) {
  return { name: 'Jemand', farbe: Object.keys(r.spieler).length % FARBEN, form: 0, punkte: 0, serie: 0, besteSerie: 0, schnellste: null, dran: false, tipp: { t: '', k: '' }, richtig: { t: false, k: false }, treffer: 0, bonus: 0, zuletzt: jetzt };
}
const istHost = (r, b) => r.host === b.id;

async function aktion(r, b, jetzt, env, url) {
  for (const [id, x] of Object.entries(r.spieler)) if (jetzt - x.zuletzt > RAUS_MS && id !== b.id) delete r.spieler[id];
  let s = r.spieler[b.id];
  if (b.was === 'mit' || b.was === 'neu') {
    if (!s) {
      if (Object.keys(r.spieler).length >= MAX_SPIELER) return { fehler: 'voll' };
      s = r.spieler[b.id] = neuerSpieler(r, b, jetzt);
    }
    farbeForm(s, b); gehoert(r, b);
  }
  if (!s) return { fehler: 'unbekannt' };
  s.zuletzt = jetzt;
  // Gastgeber weg? Der nächste Anwesende übernimmt
  if (!r.spieler[r.host] || !aktiv(r.spieler[r.host], jetzt)) {
    const nf = Object.entries(r.spieler).find(([, x]) => aktiv(x, jetzt));
    if (nf) r.host = nf[0];
  }
  weiter(r, jetzt);
  const ruhig = r.phase === 'warten' || r.phase === 'ende';

  if (b.was === 'gehen') { delete r.spieler[b.id]; if (r.host === b.id) r.host = Object.keys(r.spieler)[0] || ''; return {}; }
  if (b.was === 'einstellen' && istHost(r, b) && ruhig) {
    const e = b.einst || {};
    if (typeof e.liste === 'string' && /^[a-z0-9-]{1,30}$/.test(e.liste)) r.einst.liste = e.liste;
    if (MODI.includes(e.modus)) r.einst.modus = e.modus;
    if (ANZAHLEN.includes(e.anzahl)) r.einst.anzahl = e.anzahl;
    if (ZEITEN.includes(e.zeit)) r.einst.zeit = e.zeit;
    if (typeof e.offen === 'boolean') r.offen = e.offen;
  }
  if (b.was === 'vorschlag' && istHost(r, b) && ruhig) {
    if (r.einst.liste.startsWith('charts')) return { extra: { charts: true } };
    const l = await festeListe(env, url, r.einst.liste);
    if (!l) return { fehler: 'liste' };
    return { extra: { kandidaten: auswahl(l, r.vermeiden, r.einst.anzahl + 10).map((x) => ({ h: x.h, t: x.t, k: x.k, ka: x.ka })) } };
  }
  if (b.was === 'start' && istHost(r, b) && ruhig) {
    if (!Array.isArray(b.pool) || b.pool.length > 120) return { fehler: 'eingabe' };
    let pool;
    if (r.einst.liste.startsWith('charts')) {
      pool = b.pool.filter((x) => x && guterTon(x.ton) && typeof x.t === 'string' && typeof x.k === 'string').map((x) => {
        const t = x.t.slice(0, 120), k = x.k.slice(0, 120);
        return { h: fingerabdruck(t, k), t: kernTitel(t), k, ton: x.ton, bild: gutesBild(x.bild), nt: titelVarianten(t), nk: kuenstlerVarianten(k, [], true) };
      });
    } else {
      const l = await festeListe(env, url, r.einst.liste);
      if (!l) return { fehler: 'liste' };
      const nachH = new Map(l.map((x) => [x.h, x]));
      pool = b.pool.filter((x) => x && nachH.has(x.h) && guterTon(x.ton)).map((x) => {
        const d = nachH.get(x.h);
        return { h: d.h, t: d.t, k: d.k, ton: x.ton, bild: gutesBild(x.bild), nt: titelVarianten(d.t, d.ta), nk: kuenstlerVarianten(d.k, d.ka) };
      });
    }
    const doppelt = new Set();
    pool = pool.filter((x) => !doppelt.has(x.h) && doppelt.add(x.h));
    if (pool.length < Math.min(3, r.einst.anzahl)) return { fehler: 'lieder' };
    r.lieder = auswahl(pool, r.vermeiden, r.einst.anzahl);
    r.verlauf = [];
    for (const [id, x] of Object.entries(r.spieler)) {
      if (!aktiv(x, jetzt)) delete r.spieler[id];
      else Object.assign(x, { punkte: 0, serie: 0, besteSerie: 0, schnellste: null });
    }
    neuesLied(r);
    r.phase = 'countdown'; r.i = 0; r.start = jetzt; r.runde++;
  }
  if (b.was === 'tipp' && r.phase === 'lied' && b.i === r.i && !s.dran) {
    const l = r.lieder[r.i], m = r.einst.modus;
    const t = String(b.t || '').trim().slice(0, 80), k = String(b.k || '').trim().slice(0, 80);
    if (!(m === 'kuenstler' ? k : t)) return {};
    s.dran = true; s.tipp = { t, k };
    const ms = jetzt - r.start, wert = 100 + Math.round(100 * Math.max(0, r.einst.zeit * 1000 - ms) / (r.einst.zeit * 1000));
    if (m !== 'kuenstler' && stimmt(t, l.nt)) { s.richtig.t = true; s.treffer += wert; }
    if (m !== 'titel' && stimmt(k, l.nk)) { s.richtig.k = true; s.treffer += wert; }
    s.punkte += s.treffer;
    if (s.treffer && (s.schnellste === null || ms < s.schnellste)) s.schnellste = ms;
  }
  if (b.was === 'abbrechen' && istHost(r, b) && !ruhig) { r.phase = 'warten'; r.lieder = []; r.i = 0; }
  if (b.was === 'raum' && istHost(r, b) && r.phase === 'ende') { r.phase = 'warten'; r.lieder = []; r.i = 0; }
  weiter(r, jetzt);
  return {};
}

const infoVon = (r, jetzt) => JSON.stringify({
  host: r.spieler[r.host]?.name || '', liste: r.einst.liste, spieler: Object.values(r.spieler).filter((s) => aktiv(s, jetzt)).length, phase: r.phase,
});

async function tabelle(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS lieder_raeume (code TEXT PRIMARY KEY, stand TEXT NOT NULL, v INTEGER NOT NULL, offen INTEGER NOT NULL, aktiv INTEGER NOT NULL, info TEXT NOT NULL)').run();
}

export async function liederWeiche(request, env, jetzt = Date.now()) {
  const u = new URL(request.url);
  const host = u.hostname.toLowerCase();
  // alte Adressen des Spiels
  if (host === 'game.leifps.de') return Response.redirect('https://' + LIEDER_HOST + '/', 302);
  if (/^\/(raten|all)(\/|$)/.test(u.pathname)) return Response.redirect('https://' + LIEDER_HOST + '/', 302);
  if (host === LIEDER_HOST && !u.pathname.startsWith('/api/') && (u.pathname === '/' || u.pathname === '/index.html' || /^\/[A-Za-z]{4}\/?$/.test(u.pathname)) && env.ASSETS) {
    const r = await env.ASSETS.fetch(new Request(new URL('/lieder/', request.url), request));
    const h = new Headers(r.headers); h.set('cache-control', 'no-cache');
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (!u.pathname.startsWith('/api/lieder')) return null;
  const db = env.DB;
  await tabelle(db);
  if (u.pathname === '/api/lieder/raeume' && request.method === 'GET') {
    const { results } = await db.prepare('SELECT code, info FROM lieder_raeume WHERE offen = 1 AND aktiv > ? ORDER BY aktiv DESC LIMIT 20').bind(jetzt - 20000).all();
    return json(results.map((z) => ({ code: z.code, ...JSON.parse(z.info) })).filter((z) => z.spieler > 0));
  }
  if (u.pathname !== '/api/lieder' || request.method !== 'POST') return json({ fehler: 'methode' }, 405);
  const origin = request.headers.get('origin');
  try { if (origin && new URL(origin).host !== u.host) return json({ fehler: 'herkunft' }, 403); } catch { return json({ fehler: 'herkunft' }, 403); }
  let b;
  try { const t = await request.text(); if (t.length > 60000) throw 0; b = JSON.parse(t); } catch { return json({ fehler: 'eingabe' }, 400); }
  if (!b || !/^[a-z0-9]{8,24}$/.test(b.id || '')) return json({ fehler: 'eingabe' }, 400);

  if (b.was === 'neu') {
    await db.prepare('DELETE FROM lieder_raeume WHERE aktiv < ?').bind(jetzt - 2 * 86400000).run();
    for (let versuch = 0; versuch < 20; versuch++) {
      const code = Array.from({ length: 4 }, () => BUCHSTABEN[Math.floor(Math.random() * BUCHSTABEN.length)]).join('');
      const r = { fassung: 1, code, host: b.id, offen: b.offen === true, einst: { liste: 'alle', modus: 'titel', anzahl: 10, zeit: 30 }, phase: 'warten', i: 0, start: 0, runde: 0, lieder: [], verlauf: [], vermeiden: [], spieler: {} };
      await aktion(r, b, jetzt, env, request.url);
      const w = await db.prepare('INSERT OR IGNORE INTO lieder_raeume VALUES (?, ?, 0, ?, ?, ?)').bind(code, JSON.stringify(r), r.offen ? 1 : 0, jetzt, infoVon(r, jetzt)).run();
      if (w.meta.changes) return json(sicht(r, b.id, jetzt));
    }
    return json({ fehler: 'belegt' }, 503);
  }
  const code = String(b.code || '').toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) return json({ fehler: 'eingabe' }, 400);
  // Zwei Handys schreiben gleichzeitig: nur speichern, wenn niemand dazwischenkam, sonst neu lesen
  for (let versuch = 0; versuch < 8; versuch++) {
    const z = await db.prepare('SELECT stand, v FROM lieder_raeume WHERE code = ?').bind(code).first();
    if (!z) return json({ fehler: 'kein_raum' }, 404);
    const r = JSON.parse(z.stand);
    const vorher = r.spieler[b.id]?.zuletzt;
    const ergebnis = await aktion(r, b, jetzt, env, request.url);
    if (ergebnis.fehler) return json({ fehler: ergebnis.fehler }, 409);
    // Reine Abfragen nur gelegentlich speichern (sonst bei jedem Abfragen ein Schreibvorgang)
    const s = r.spieler[b.id];
    let unveraendert = false;
    if (s && vorher && jetzt - vorher < 4000) { s.zuletzt = vorher; unveraendert = JSON.stringify(r) === z.stand; s.zuletzt = jetzt; }
    if (unveraendert) return json({ ...sicht(r, b.id, jetzt), ...ergebnis.extra });
    const w = await db.prepare('UPDATE lieder_raeume SET stand = ?, v = v + 1, offen = ?, aktiv = ?, info = ? WHERE code = ? AND v = ?')
      .bind(JSON.stringify(r), r.offen ? 1 : 0, jetzt, infoVon(r, jetzt), code, z.v).run();
    if (w.meta.changes) return json({ ...sicht(r, b.id, jetzt), ...ergebnis.extra });
  }
  return json({ fehler: 'belegt' }, 503);
}
