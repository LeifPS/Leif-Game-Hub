// Adventskalender 2026 im Hub (siehe public/advent.js). Läuft im Konten-Worker (src/konten.js reicht die Helfer durch).
//
// - Ein Türchen lässt sich ab 0:00 Uhr Berliner Zeit seines Tages öffnen (Serverzeit, das Verstellen der Geräteuhr hilft nicht).
//   Verpasste Türchen kann man jederzeit nachholen.
// - Was hinter einem Türchen steckt, verrät der Server erst, wenn es geöffnet ist (sonst könnte man im Browser vorab nachsehen).
// - Minispiele: beliebig oft spielbar, gespeichert wird der beste Wert. Rangliste nur mit Freunden (und sich selbst).
// - Kosmetik (Profilsymbole, später Rahmen) gehört dem, der das Türchen geöffnet hat.
//
// Neue Türchen: einfach in TUEREN eintragen. typ: 'spiel' (Minispiel unter public/advent/spiele/<spiel>.html),
// 'symbol' (Profilsymbol public/icons/<symbol>.svg), 'info' (Ankündigung, z. B. Freischaltung in einem Spiel), 'spezial' (große Ankündigung).
// link: Spiel-ID aus games.json, dann zeigt das Türchen einen Knopf, der das Spiel öffnet.
// rahmen (+ rahmenName): zusätzlich ein Profilrahmen public/rahmen/<rahmen>.svg für alle, die das Türchen geöffnet haben.

export const ADVENT_START = Date.UTC(2026, 10, 30, 23, 0, 0) / 1000;   // 1.12.2026, 0:00 Uhr Berliner Zeit (UTC+1)
export const ADVENT_JAHR = 2026;

export const TUEREN = {
  1: { typ: 'spiel', spiel: 'geschenke', titel: 'Geschenke fangen', text: 'Fang mit dem Schlitten so viele Geschenke wie möglich. Pass auf die Kohlestücke auf!' },
  2: { typ: 'symbol', symbol: 'advent/schneeflocke', titel: 'Profilsymbol „Schneeflocke“', text: 'Ein neues Symbol für dein Profilbild. Du findest es ganz vorne in der Symbolauswahl.' },
  3: { typ: 'spiel', spiel: 'memory', titel: 'Weihnachts-Memory', text: 'Finde alle Paare so schnell wie möglich. Je weniger Züge, desto mehr Punkte.' },
  5: { typ: 'spiel', spiel: 'schneeball', rahmen: 'tannenzweig', rahmenName: 'Tannenzweig', titel: 'Schneeballwerfen + Rahmen „Tannenzweig“', text: 'Triff die Schneemänner und Wichtel mit Schneebällen, aber lass die Rentiere in Ruhe! Dazu gibt es den Profilrahmen „Tannenzweig“. Du findest ihn beim Profilbild unter „Rahmen“.' },
  4: { typ: 'info', link: 'aurarng', titel: 'Derp RNG: Wetter „Weihnachtszauber“', text: 'In Derp RNG gibt es ab heute ein neues Wetter: den Weihnachtszauber. Er kommt von selbst ungefähr einmal pro Stunde, oder du trinkst im Labor einen Glühpunsch. Nur bei diesem Wetter kannst du die 5 neuen Weihnachts-Auren würfeln, aber nur bis zum 6. Januar!' },
};

export const SPIELE = Object.values(TUEREN).filter((t) => t.typ === 'spiel').map((t) => t.spiel);
const MAX_PUNKTE = 1000000;

// Welcher Adventstag ist gerade (0 = vor dem 1. Dezember, höchstens 24)?
export function adventTag(jetzt) {
  if (jetzt < ADVENT_START) return 0;
  return Math.min(24, Math.floor((jetzt - ADVENT_START) / 86400) + 1);
}
// Sekunden bis zum nächsten Türchen (null, wenn alle offen sind)
function bisNaechstes(jetzt) {
  const t = adventTag(jetzt);
  if (t >= 24) return null;
  return ADVENT_START + t * 86400 - jetzt;
}

export function adventModul(h) {
  const { antwort, fehler, lies, gesperrt, zaehle } = h;

  async function stand(db, s, jetzt) {
    const offen = (await db.prepare('SELECT tag, opened FROM advent_open WHERE user_id = ? ORDER BY tag').bind(s.id).all()).results;
    const best = (await db.prepare('SELECT spiel, best FROM advent_score WHERE user_id = ?').bind(s.id).all()).results;
    const bestwerte = {};
    for (const b of best) bestwerte[b.spiel] = b.best;
    const tueren = {};
    for (const o of offen) if (TUEREN[o.tag]) tueren[o.tag] = { ...TUEREN[o.tag], geoeffnet: o.opened };
    return { jahr: ADVENT_JAHR, heute: adventTag(jetzt), naechstes: bisNaechstes(jetzt), jetzt, tueren, bestwerte };
  }

  async function oeffnen(request, db, s, jetzt) {
    const { b } = await lies(request);
    const tag = b && Number(b.tag);
    if (!Number.isInteger(tag) || tag < 1 || tag > 24) return fehler(400, 'eingabe');
    if (tag > adventTag(jetzt)) return fehler(403, 'zu_frueh', { warte: ADVENT_START + (tag - 1) * 86400 - jetzt });
    if (!TUEREN[tag]) return fehler(409, 'noch_leer');   // sollte nicht passieren: Türchen ist dran, aber noch nicht eingetragen
    await db.prepare('INSERT OR IGNORE INTO advent_open (user_id, tag, opened) VALUES (?, ?, ?)').bind(s.id, tag, jetzt).run();
    return antwort({ ok: true, ...(await stand(db, s, jetzt)) });
  }

  async function geoeffnetesSpiel(db, s, spiel) {
    const tag = Object.keys(TUEREN).find((k) => TUEREN[k].typ === 'spiel' && TUEREN[k].spiel === spiel);
    if (!tag) return false;
    return !!(await db.prepare('SELECT 1 AS x FROM advent_open WHERE user_id = ? AND tag = ?').bind(s.id, Number(tag)).first());
  }

  async function punkte(request, db, s, jetzt) {
    const { b } = await lies(request);
    if (!b || typeof b.spiel !== 'string' || !SPIELE.includes(b.spiel)) return fehler(400, 'spiel');
    const p = Number(b.punkte);
    if (!Number.isInteger(p) || p < 0 || p > MAX_PUNKTE) return fehler(400, 'punkte');
    if (!(await geoeffnetesSpiel(db, s, b.spiel))) return fehler(403, 'nicht_geoeffnet');
    const k = 'advent:' + s.id, sp = await gesperrt(db, k, jetzt);
    if (sp) return fehler(429, 'zu_viele', { warte: sp });
    await zaehle(db, k, jetzt, 120, 60, 600);   // 120 Runden je 10 Minuten reichen weit
    const alt = await db.prepare('SELECT best FROM advent_score WHERE user_id = ? AND spiel = ?').bind(s.id, b.spiel).first();
    const neu = !alt || p > alt.best;
    if (neu) await db.prepare('INSERT INTO advent_score (user_id, spiel, best, updated) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, spiel) DO UPDATE SET best = excluded.best, updated = excluded.updated').bind(s.id, b.spiel, p, jetzt).run();
    return antwort({ ok: true, best: neu ? p : alt.best, rekord: neu });
  }

  // Rangliste: man selbst und alle angenommenen Freunde, die das Spiel schon gespielt haben
  async function rangliste(db, s, spiel) {
    if (!SPIELE.includes(spiel)) return fehler(400, 'spiel');
    const r = await db.prepare(
      "SELECT u.name AS name, u.display AS display, u.avatar AS avatar, sc.best AS best FROM advent_score sc JOIN users u ON u.id = sc.user_id " +
      "WHERE sc.spiel = ?2 AND (sc.user_id = ?1 OR sc.user_id IN (SELECT CASE WHEN a = ?1 THEN b ELSE a END FROM friends WHERE (a = ?1 OR b = ?1) AND status = 'accepted')) " +
      'ORDER BY sc.best DESC, sc.updated ASC LIMIT 50').bind(s.id, spiel).all();
    return antwort({ spiel, liste: r.results.map((x) => ({ name: x.name, anzeige: x.display || x.name, av: h.avParse(x.avatar), punkte: x.best, ich: x.name === s.name })) });
  }

  async function route(request, db, s, jetzt, m, unter, arg) {
    if (!unter && m === 'GET') return antwort(await stand(db, s, jetzt));
    if (unter === 'oeffnen' && m === 'POST') return await oeffnen(request, db, s, jetzt);
    if (unter === 'punkte' && m === 'POST') return await punkte(request, db, s, jetzt);
    if (unter === 'rangliste' && m === 'GET' && arg) return await rangliste(db, s, arg);
    return fehler(404, 'unbekannt');
  }

  // Darf dieses Konto das Profilsymbol benutzen? Symbole unter advent/ nur, wenn das passende Türchen offen ist.
  async function symbolErlaubt(db, uid, symbol) {
    if (!symbol.startsWith('advent/')) return true;
    const tag = Object.keys(TUEREN).find((k) => TUEREN[k].typ === 'symbol' && TUEREN[k].symbol === symbol);
    if (!tag) return false;
    return !!(await db.prepare('SELECT 1 AS x FROM advent_open WHERE user_id = ? AND tag = ?').bind(uid, Number(tag)).first());
  }

  // Darf dieses Konto den Profilrahmen tragen? Rahmen gibt es nur aus geöffneten Türchen.
  async function rahmenErlaubt(db, uid, rahmen) {
    const tag = Object.keys(TUEREN).find((k) => TUEREN[k].rahmen === rahmen);
    if (!tag) return false;
    return !!(await db.prepare('SELECT 1 AS x FROM advent_open WHERE user_id = ? AND tag = ?').bind(uid, Number(tag)).first());
  }

  async function kontoWeg(db, uid) {
    await db.batch([
      db.prepare('DELETE FROM advent_open WHERE user_id = ?').bind(uid),
      db.prepare('DELETE FROM advent_score WHERE user_id = ?').bind(uid),
    ]);
  }

  return { route, symbolErlaubt, rahmenErlaubt, kontoWeg };
}
