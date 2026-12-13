// Weihnachtslieder-Raten (public/raten/): gemeinsame Runde für zwei oder mehr Handys.
// Ein Raum = eine Zeile in D1. Der Stand ergibt sich aus der Uhrzeit, es läuft kein Timer auf dem Server.
// Die Auflösung (Titel, Künstler, Tipps der anderen) verlässt den Server erst, wenn die Runde vorbei ist.
export const SPIEL_HOST = 'game.leifps.de';
export const LIED_MS = 30000;   // Ratezeit
export const LOESUNG_MS = 7000; // Auflösung: Titel und alle Tipps
export const RANG_MS = 5000;    // Zwischen-Rangliste
export const VORLAUF_MS = 4000; // Countdown vor dem ersten Lied
const WEG_MS = 15000;           // wer so lange nicht fragt, zählt nicht mehr mit

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const norm = (s) => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' und ').replace(/\bxmas\b/g, 'christmas').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(the|die|der|das) /, '').replace(/ /g, '');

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
  return t.length >= 3 && namen.some((n) => {
    const z = norm(n);
    // lange Titel: mehr Tippfehler erlaubt, und der Anfang reicht, wenn er lang genug ist
    return abstand(t, z) <= (z.length < 5 ? 0 : Math.min(4, Math.max(1, Math.floor(z.length / 7)))) || (t.length >= 12 && z.startsWith(t));
  });
}

const neuesLied = (r) => { for (const s of Object.values(r.spieler)) { s.treffer = 0; s.tipp = ''; s.dran = false; } };

// Phasen weiterschalten: countdown -> lied -> loesung -> rang -> lied ... -> loesung -> ende
function weiter(r, jetzt) {
  for (;;) {
    const bis = r.start;
    if (r.phase === 'countdown' && jetzt >= bis + VORLAUF_MS) { r.phase = 'lied'; r.start = bis + VORLAUF_MS; }
    else if (r.phase === 'lied') {
      const aktiv = Object.values(r.spieler).filter((s) => jetzt - s.zuletzt < WEG_MS);
      const alle = aktiv.length > 0 && aktiv.every((s) => s.dran);
      if (!alle && jetzt < bis + LIED_MS) return;
      r.phase = 'loesung';
      r.start = alle ? Math.min(jetzt, bis + LIED_MS) : bis + LIED_MS;
    } else if (r.phase === 'loesung' && jetzt >= bis + LOESUNG_MS) {
      r.phase = r.i + 1 >= r.lieder.length ? 'ende' : 'rang'; r.start = bis + LOESUNG_MS;
    } else if (r.phase === 'rang' && jetzt >= bis + RANG_MS) {
      r.i++; r.phase = 'lied'; r.start = bis + RANG_MS; neuesLied(r);
    } else return;
  }
}

const DAUER = { countdown: VORLAUF_MS, lied: LIED_MS, loesung: LOESUNG_MS, rang: RANG_MS };

function sicht(r, ich, jetzt) {
  const lied = r.lieder[r.i];
  const offen = ['loesung', 'rang', 'ende'].includes(r.phase);
  return {
    phase: r.phase, i: r.i, anzahl: r.lieder.length, runde: r.runde || 0,
    rest: DAUER[r.phase] ? Math.max(0, r.start + DAUER[r.phase] - jetzt) : 0,
    dauer: DAUER[r.phase] || 0,
    ton: ['lied', 'loesung', 'rang'].includes(r.phase) ? lied.ton : null,
    loesung: offen ? { kuenstler: lied.kuenstler, titel: lied.titel, bild: lied.bild } : null,
    ich,
    // nur zum Auswählen neuer Lieder, also nicht während einer Runde
    gespielt: r.phase === 'warten' || r.phase === 'ende' ? r.gespielt || [] : undefined,
    spieler: Object.entries(r.spieler)
      .filter(([, s]) => r.phase !== 'warten' || jetzt - s.zuletzt < WEG_MS)
      .map(([id, s]) => ({
        id, name: s.name, dran: !!s.dran, da: jetzt - s.zuletzt < WEG_MS,
        // vor der Auflösung darf niemand sehen, was die anderen geschrieben haben oder ob es richtig war
        punkte: offen ? s.punkte : s.punkte - (s.treffer || 0),
        treffer: offen ? s.treffer || 0 : 0,
        tipp: offen || id === ich ? s.tipp || '' : '',
      })),
  };
}

const gutesLied = (l) => l && typeof l.ton === 'string' && /^https:\/\/[a-z0-9.-]+\.apple\.com\//i.test(l.ton)
  && typeof l.titel === 'string' && typeof l.kuenstler === 'string' && Array.isArray(l.namen) && l.namen.length > 0;

function aktion(r, b, jetzt) {
  let s = r.spieler[b.id];
  if (b.was === 'mit') {
    const name = String(b.name || '').trim().slice(0, 16) || 'Jemand';
    if (!s) {
      for (const [id, x] of Object.entries(r.spieler)) if (jetzt - x.zuletzt > 120000) delete r.spieler[id];
      if (Object.keys(r.spieler).length >= 8) return 'voll';
      s = r.spieler[b.id] = { punkte: 0, treffer: 0, tipp: '', dran: false };
    }
    s.name = name;
  }
  if (!s) return 'unbekannt';
  s.zuletzt = jetzt;
  weiter(r, jetzt);
  if (b.was === 'start' && (r.phase === 'warten' || r.phase === 'ende')) {
    if (!Array.isArray(b.lieder) || b.lieder.length < 1 || b.lieder.length > 10 || !b.lieder.every(gutesLied)) return 'lieder';
    r.lieder = b.lieder.map((l) => ({ ton: l.ton, titel: l.titel.slice(0, 120), kuenstler: l.kuenstler.slice(0, 120), bild: String(l.bild || '').slice(0, 300), namen: l.namen.slice(0, 8).map(String) }));
    for (const [id, x] of Object.entries(r.spieler)) {
      if (jetzt - x.zuletzt > WEG_MS) delete r.spieler[id];
      else x.punkte = 0;
    }
    r.gespielt = [...(b.vonVorn ? [] : r.gespielt || []), ...r.lieder.map((l) => l.titel)].slice(-1000);
    neuesLied(r);
    r.phase = 'countdown'; r.i = 0; r.start = jetzt; r.runde = (r.runde || 0) + 1;
  }
  // Jeder hat pro Lied genau einen Versuch
  const text = String(b.text || '').trim().slice(0, 60);
  if (b.was === 'tipp' && text && r.phase === 'lied' && b.i === r.i && !s.dran) {
    s.dran = true; s.tipp = text;
    if (stimmt(text, r.lieder[r.i].namen)) {
      s.treffer = 100 + Math.round(100 * Math.max(0, r.start + LIED_MS - jetzt) / LIED_MS);
      s.punkte += s.treffer;
    }
  }
  if (b.was === 'abbrechen') { r.phase = 'warten'; r.lieder = []; r.i = 0; }
  weiter(r, jetzt);
  return null;
}

export async function ratenWeiche(request, env, jetzt = Date.now()) {
  const u = new URL(request.url);
  // game.leifps.de zeigt direkt das Spiel (Custom Domain im Cloudflare-Dashboard, wie bei logic.leifps.de)
  if (u.hostname === SPIEL_HOST && (u.pathname === '/' || u.pathname === '/index.html') && env.ASSETS) return env.ASSETS.fetch(new Request(new URL('/raten/', request.url), request));
  if (u.pathname !== '/api/raten') return null;
  if (request.method !== 'POST') return json({ fehler: 'methode' }, 405);
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== u.host) return json({ fehler: 'herkunft' }, 403);
  let b;
  try { const t = await request.text(); if (t.length > 20000) throw 0; b = JSON.parse(t); } catch { return json({ fehler: 'eingabe' }, 400); }
  if (!/^[a-z0-9]{1,20}$/.test(b?.raum || '') || !/^[a-z0-9]{6,20}$/.test(b.id || '')) return json({ fehler: 'eingabe' }, 400);
  const db = env.DB;
  await db.prepare('CREATE TABLE IF NOT EXISTS raten_raeume (raum TEXT PRIMARY KEY, stand TEXT NOT NULL, v INTEGER NOT NULL)').run();
  await db.prepare('INSERT OR IGNORE INTO raten_raeume VALUES (?, ?, 0)').bind(b.raum, JSON.stringify({ phase: 'warten', i: 0, start: 0, lieder: [], spieler: {} })).run();
  // Zwei Handys schreiben gleichzeitig: nur speichern, wenn niemand dazwischenkam, sonst neu lesen
  for (let versuch = 0; versuch < 8; versuch++) {
    const z = await db.prepare('SELECT stand, v FROM raten_raeume WHERE raum = ?').bind(b.raum).first();
    let r = JSON.parse(z.stand);
    if (r.fassung !== 2) r = { fassung: 2, phase: 'warten', i: 0, start: 0, lieder: [], spieler: {} };
    const f = aktion(r, b, jetzt);
    if (f) return json({ fehler: f }, 409);
    const w = await db.prepare('UPDATE raten_raeume SET stand = ?, v = v + 1 WHERE raum = ? AND v = ?').bind(JSON.stringify(r), b.raum, z.v).run();
    if (w.meta.changes) return json(sicht(r, b.id, jetzt));
  }
  return json({ fehler: 'belegt' }, 503);
}
