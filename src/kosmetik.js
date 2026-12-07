// Profil-Kosmetik, die man besitzen muss (z. B. aus dem Adventskalender 2026, der wieder entfernt wurde):
// Profilsymbole unter icons/advent/ und Profilrahmen unter public/rahmen/. Wer etwas besitzt, steht in der Tabelle kosmetik.

export const RAHMEN_NAMEN = { tannenzweig: 'Tannenzweig' };

export function kosmetikModul(h) {
  const { antwort } = h;

  async function besitzt(db, uid, art, id) {
    return !!(await db.prepare('SELECT 1 AS x FROM kosmetik WHERE user_id = ? AND art = ? AND id = ?').bind(uid, art, id).first());
  }
  // Profilsymbole unter advent/ nur für Besitzer, alle anderen Symbole für jeden
  async function symbolErlaubt(db, uid, symbol) { return !symbol.startsWith('advent/') || besitzt(db, uid, 'symbol', symbol); }
  async function rahmenErlaubt(db, uid, rahmen) { return besitzt(db, uid, 'rahmen', rahmen); }

  // GET /api/kosmetik: was dieses Konto besitzt (für die Profilbild-Auswahl)
  async function liste(db, s) {
    const r = (await db.prepare('SELECT art, id FROM kosmetik WHERE user_id = ? ORDER BY seit').bind(s.id).all()).results;
    return antwort({
      symbole: r.filter((x) => x.art === 'symbol').map((x) => x.id),
      rahmen: r.filter((x) => x.art === 'rahmen').map((x) => ({ id: x.id, name: RAHMEN_NAMEN[x.id] || x.id })),
    });
  }

  async function kontoWeg(db, uid) { await db.prepare('DELETE FROM kosmetik WHERE user_id = ?').bind(uid).run(); }

  return { symbolErlaubt, rahmenErlaubt, liste, kontoWeg };
}

// Einmalig: Besitz aus den alten Adventskalender-Tabellen übernehmen (Türchen 2 = Schneeflocke, Türchen 5 = Tannenzweig),
// danach die Kalender-Daten (geöffnete Türchen, Minispiel-Rekorde) löschen. Alles in einem Batch (D1: eine Transaktion).
export async function adventAufraeumen(db) {
  const t = await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('advent_open', 'advent_score')").all();
  const namen = t.results.map((x) => x.name);
  if (!namen.length) return;
  const s = [];
  if (namen.includes('advent_open')) {
    s.push(db.prepare("INSERT OR IGNORE INTO kosmetik (user_id, art, id, seit) SELECT user_id, 'symbol', 'advent/schneeflocke', opened FROM advent_open WHERE tag = 2"));
    s.push(db.prepare("INSERT OR IGNORE INTO kosmetik (user_id, art, id, seit) SELECT user_id, 'rahmen', 'tannenzweig', opened FROM advent_open WHERE tag = 5"));
    s.push(db.prepare('DROP TABLE advent_open'));
  }
  if (namen.includes('advent_score')) s.push(db.prepare('DROP INDEX IF EXISTS advent_score_spiel'), db.prepare('DROP TABLE advent_score'));
  try { await db.batch(s); } catch (e) { /* parallel schon erledigt */ }
}
