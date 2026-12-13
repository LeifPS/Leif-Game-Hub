// Weihnachtslieder-Raten (public/raten/): gemeinsame Runde für zwei oder mehr Handys.
// Ein Raum = eine Zeile in D1. Der Stand ergibt sich aus der Uhrzeit, es läuft kein Timer auf dem Server.
// Die Auflösung (Künstler, Titel) verlässt den Server erst, wenn die Runde vorbei ist.
export const SPIEL_HOST = 'game.leifps.de';
export const LIED_MS = 30000;   // Ratezeit
export const PAUSE_MS = 6000;   // Auflösung
export const VORLAUF_MS = 4000; // Countdown vor dem ersten Lied
const WEG_MS = 15000;           // wer so lange nicht fragt, zählt nicht mehr mit

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const norm = (s) => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' und ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(the|die|der|das) /, '').replace(/ /g, '');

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
    return abstand(t, z) <= (z.length >= 9 ? 2 : z.length >= 5 ? 1 : 0);
  });
}

// Runden weiterschalten, soweit die Zeit (oder alle Treffer) das verlangen
function weiter(r, jetzt) {
  while (r.phase === 'lied' || r.phase === 'loesung') {
    if (r.phase === 'lied') {
      const aktiv = Object.entries(r.spieler).filter(([, s]) => jetzt - s.zuletzt < WEG_MS);
      const alle = aktiv.length > 0 && aktiv.every(([, s]) => s.treffer);
      if (!alle && jetzt < r.start + LIED_MS) break;
      r.phase = 'loesung';
      r.start = alle ? Math.min(jetzt, r.start + LIED_MS) : r.start + LIED_MS;
    } else {
      if (jetzt < r.start + PAUSE_MS) break;
      if (r.i + 1 >= r.lieder.length) { r.phase = 'ende'; break; }
      r.i++; r.phase = 'lied'; r.start += PAUSE_MS;
      for (const s of Object.values(r.spieler)) { s.treffer = 0; s.tipp = ''; }
    }
  }
}

function sicht(r, ich, jetzt) {
  const lied = r.lieder[r.i];
  const offen = !!lied && (r.phase === 'loesung' || r.phase === 'ende');
  return {
    phase: r.phase, i: r.i, anzahl: r.lieder.length,
    rest: r.phase === 'lied' ? r.start + LIED_MS - jetzt : r.phase === 'loesung' ? r.start + PAUSE_MS - jetzt : 0,
    ton: r.phase === 'lied' || r.phase === 'loesung' ? lied?.ton || null : null,
    loesung: offen ? { kuenstler: lied.kuenstler, titel: lied.titel, bild: lied.bild } : null,
    ich,
    spieler: Object.entries(r.spieler)
      .filter(([, s]) => r.phase !== 'warten' || jetzt - s.zuletzt < WEG_MS)
      .map(([id, s]) => ({ id, name: s.name, punkte: s.punkte, treffer: s.treffer, da: jetzt - s.zuletzt < WEG_MS })),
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
      s = r.spieler[b.id] = { punkte: 0, treffer: 0, tipp: '' };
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
      else { x.punkte = 0; x.treffer = 0; x.tipp = ''; }
    }
    r.phase = 'loesung'; r.i = -1; r.start = jetzt - PAUSE_MS + VORLAUF_MS; // Countdown = verkürzte Pause vor Lied 1
  }
  if (b.was === 'tipp' && r.phase === 'lied' && b.i === r.i && !s.treffer && stimmt(b.text, r.lieder[r.i].namen)) {
    const rest = Math.max(0, r.start + LIED_MS - jetzt);
    s.treffer = 100 + Math.round(100 * rest / LIED_MS);
    s.punkte += s.treffer;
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
    const r = JSON.parse(z.stand);
    const f = aktion(r, b, jetzt);
    if (f) return json({ fehler: f }, 409);
    const w = await db.prepare('UPDATE raten_raeume SET stand = ?, v = v + 1 WHERE raum = ? AND v = ?').bind(JSON.stringify(r), b.raum, z.v).run();
    if (w.meta.changes) return json(sicht(r, b.id, jetzt));
  }
  return json({ fehler: 'belegt' }, 503);
}
