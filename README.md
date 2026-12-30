# Leif Game Hub

Eine Plattform, auf der alle Spiele an einem Ort liegen, im Stil von Steam und der EA App: Bibliothek links, Empfehlung oben, Cover-Kacheln, eine Seite pro Spiel mit "Spielen"-Knopf und Update-Log. Die Spiele laufen komplett eigenständig auf ihren eigenen Adressen; der Hub öffnet sie nur per iframe (mit "Neuer Tab" als Ausweg).

## Neues Spiel hinzufügen

Einen Eintrag in `public/games.json` ergänzen:

```json
{
  "id": "meinspiel",
  "name": "Mein Spiel",
  "text": "Ein Satz, worum es geht.",
  "url": "https://meinspiel.leifps.workers.dev",
  "repo": "LeifPS/meinspiel",
  "farbe": "#5b8fc9",
  "kategorien": ["Action", "Online"]
}
```

Pflicht sind `id` (kurz, klein, ohne Leerzeichen), `name`, `text`, `url` und `farbe`. Optional:

| Feld | Wirkung |
| --- | --- |
| `url: null` | Spiel erscheint als "Bald" und ist nicht anklickbar |
| `repo` | GitHub-Repo (`Besitzer/name`); ohne Repo gibt es keine Version und keinen Update-Log |
| `privat: true` | Repo ist privat: Commit-Links werden im Hub nicht angezeigt (die Commit-Texte selbst sind trotzdem öffentlich sichtbar!) |
| `offiziell_ab` | Datum (`2026-12-01`): der erste Commit ab diesem Tag wird Version `1.0.0.0` (Offiziell statt Beta) |
| `erschienen` | Datum (`2026-05-07`) für „Erschienen“ auf der Spielseite, wenn es kein `repo` gibt (mit Repo kommt das Datum vom ersten Commit) |
| `version`, `aktualisiert` | Für Spiele ohne `repo`: Version (`"0.1"`) und Datum der letzten Aktualisierung (`2026-11-08`) von Hand; erscheinen auf Kachel und Spielseite wie sonst die Version aus dem Update-Log (der bleibt ohne Repo leer). Mit Repo gelten die Werte aus den Commits |
| `phase: "alpha"` | Spiel gilt als Alpha (Kachel „Alpha 0.x“, roter Status auf der Spielseite); ohne Angabe Beta, ab `1.0.0.0` Offiziell |
| `kategorien` | Filter-Chips und Suche |
| `wiki` | Adresse des Wikis zum Spiel (z. B. `https://tonlinge.leifps.workers.dev/wiki/`): erscheint als Eintrag „Wikis“ in der Seitenleiste (unter Freunde, nur wenn mindestens ein Spiel eines hat), als Karte auf der Seite `#wikis` und als Zeile „Wiki“ auf der Spielseite. Das Wiki öffnet sich unverändert in einem neuen Tab; es gibt bewusst kein gemeinsames Wiki und kein Bearbeiten im Hub |
| `neuerTab` | `true`: Das Spiel läuft nicht im Hub-Rahmen, sondern in einem eigenen Browser-Tab. Nötig für Spiele, die die Anmeldung in einem Cookie halten (ein fremder Rahmen darf es nicht speichern, im Rahmen steht dann „Bitte melde dich an“). „Spielen“ zeigt einen Hinweis mit dem Öffnen-Knopf (ein echter Link, den auch das iPhone nicht blockiert) und merkt das Spiel für „Zuletzt gespielt“ und die Bibliothek; Chat, Lautstärke und Spielstand-Übergabe des Hubs gibt es dort nicht |
| `featured: true` | Spiel steht groß oben auf der Startseite |
| `beschreibung` | Längerer Text auf der Spielseite (sonst `text`) |
| `bild` | Titelbild für Kacheln (Hochformat 3:4, z. B. `screens/meinspiel.webp`); ohne Angabe zeichnet der Hub automatisch ein Platzhalterbild aus `farbe` |
| `banner` | Breites Bild (16:9) für Empfehlung und Kopfbild der Spielseite; ohne Angabe wird `bild` zugeschnitten |

## Versionen und Update-Log

Jedes Spiel hat eine Version **Major.Großes Update.Kleines Update.Patch** (z. B. `1.2.4.1`), jeder Commit des Spiel-Repos ist ein Eintrag im Update-Log.

| Stelle | Bedeutung |
| --- | --- |
| Major | riesige Hauptversionen, z. B. Beta zu Release (`1.0.0.0`) |
| Großes Update | wirklich Neues für den Spieler: neuer Modus, neue Box/Pack/Event/Gebiet/Welt/Boss/Waffen, größere neue Mechanik |
| Kleines Update | sichtbare, aber kleine Verbesserungen: Balancing, kleine Ergänzungen, Spielstand/Konto/Einstellungen, mehrere Fehler zugleich |
| Patch | Kleinkram, Feinschliff, schnelle Hotfixes |

Intern (in `data/levels/*.json`, `public/changelog/*.json`) heißen die Stufen weiter `major` / `minor` / `patch` / `build`; „Großes Update“ ist `minor`, „Kleines Update“ ist `patch`, „Patch“ ist `build`. Maßstab ist immer, **wie viel für den Spieler neu ist**, nicht Code, Aufwand oder Länge der Nachricht: alles, was der Spieler kaum merkt (Technik, Tests, Admin, sofortiges Aktualisieren, reine Optik, einzelne Fehlerbehebungen), ist ein Patch. Die Regeln stehen im Kopf von `tools/changelog.py`. Im November 2026 wurde die gesamte Historie danach neu eingestuft (`--freeze --force --reklassify`); die alten Marker `Minor:`/`Build:` zählen seitdem nicht mehr als Vorgabe.

Alle Spiele starten bei `0.1.0.0` (Beta). Mit `"offiziell_seit": "0.1.0.0"` in `games.json` gilt ein Spiel von Anfang an als offiziell, dann beginnt die Zählung bei `1.1.0.0` (nur mit `python3 tools/changelog.py --force --only <id>` neu berechnen). Angezeigt werden Versionen ohne Nullen am Ende (mindestens zwei Stellen): `0.1.0.0` als `0.1`, `1.2.4.0` als `1.2.4`, `0.1.0.1` bleibt `0.1.0.1`.

### Commit-Nachrichten in den Spiel-Repos

Am Anfang der Commit-Nachricht steht die Art:

```
Großes Update: Neue Insel mit drei Quests
Kleines Update: Kollision an der Brücke repariert
Patch: Tippfehler
Major: Release
1.2.0.0: Genau diese Versionsnummer setzen
```

Die alten Schreibweisen `Minor:` und `Build:` werden weiter erkannt; `Patch:` meint ab jetzt die unterste Stufe (früher `Build:`). Ohne Marker stuft das Skript nach Regeln ein (Schlüsselwörter wie "Fix", "neu", Länge der Nachricht, bei Sammel-Uploads die Zahl der geänderten Zeilen). Das ist eine Schätzung, kein Urteil über jeden einzelnen Commit.

### Wie es automatisch läuft

`.github/workflows/changelog.yml` startet stündlich (und von Hand im Actions-Tab) `tools/changelog.py`:

1. Pro Spiel eine winzige Abfrage (`git ls-remote`), ob es neue Commits gibt. Ohne Neues passiert nichts.
2. Nur bei Neuem wird der Commit-Verlauf geholt (ohne Dateien) und die neuen Commits eingestuft.
3. Ergebnisse landen als statische Dateien in `public/changelog/<id>.json` und `public/versions.json`. Besucher fragen nie GitHub ab, es gibt also kein Rate-Limit-Problem.
4. Die Einstufung jedes Commits wird in `data/levels/<id>.json` eingefroren. Eine Einstufung dort von Hand zu ändern (`major`, `minor` = Großes Update, `patch` = Kleines Update, `build` = Patch oder `skip`) und danach die Action mit "Alles neu berechnen" zu starten, korrigiert die Versionen.

Für ein privates Spiel-Repo braucht die Action ein Secret `GAME_REPOS_TOKEN` (GitHub-Token mit Lesezugriff auf Inhalte dieses Repos).

Lokal: `python3 tools/changelog.py --freeze` (optional `--force`, `--only <id>`). Nach einer Regeländerung die Historie einmalig mit `--freeze --force --reklassify` neu einstufen.

## Logo

`public/logo/` enthält das handgeschriebene "lgh" als Vektor in mehreren Farbvarianten und App-Icons. Aktuell ist die goldene App-Icon-Variante in Gebrauch (`favicon.svg`, `logo/apple-touch-icon.png`, `manifest.webmanifest`, Seitenleiste in `index.html`).

## Lokal ansehen

```
npx wrangler dev
```

oder den Ordner `public/` mit einem beliebigen statischen Server öffnen.

## Dateien

- `public/index.html`: Gerüst und Symbole
- `public/style.css`: Design
- `public/app.js`: Startseite, Spielseite, Update-Log, Spieleansicht
- `public/games.json`: die Spieleliste
- `public/kontakt.html`: Kontakt-Seite
- `public/changelog/`, `public/versions.json`: erzeugte Update-Logs
- `tools/changelog.py`, `data/`: Generator und eingefrorene Einstufungen
- `.github/workflows/changelog.yml`: stündliche Aktualisierung

## Deploy

Cloudflare Worker mit statischen Dateien (`wrangler.jsonc`), automatisch bei jedem Push auf `main`.

## Spielbilder

Jedes Spiel hat in `games.json` ein `icon` (1:1, 512 px, für Kacheln und Bibliothek) und ein `wallpaper` (ca. 5:1, 2000 px breit, mit eingebautem Spielnamen). Der Hub zeigt das Wallpaper auf der Startseite und der Detailseite in voller Breite, ohne Zuschnitt. Die Spielnamen stehen als unsichtbarer Text (`sr-only`) daneben, damit Suche, Screenreader und Seitentitel weiter funktionieren.

Die Wallpapers ohne Titel liegen in `grafik/wallpaper-ohne-titel/`, die Varianten mit Titel in `grafik/wallpaper-mit-titel/` (diese sind dieselben Dateien, die im Hub liegen). Fehlt `wallpaper`, zeigt der Hub die alte Ansicht mit Screenshot (`banner`) bzw. gezeichnetem Platzhalter.

Kein Icon ist KI-generiert. Die Icons von Tonlinge, Foil XI, Ball gegen Ball, Pizzafabrik, Business Empire, Spells, Zahlenwerk, Wasserschlacht, Tippspiel, Tierspiel und Cookie RNG 2 stammen aus den Favicons der Spiele selbst (Vektor bzw. Apple-Touch-Icon, auf 512 px gebracht, Rundungen entfernt). Die übrigen sieben sind aus dem echten Spielcode gerendert: das Spiel läuft lokal im Browser, die Zeichenfunktionen bzw. 3D-Modelle des Spiels werden aufgerufen und das Ergebnis mit einem Hintergrund zusammengesetzt. Schleimmerge (Schleime, Pilz, Schwert), Papierhelden (Held, Waffe, Splitter), ChessRNG (Figuren-Pfade), Erntezeit und Cookie RNG (Emoji des Spiels), Brutjagd (Ei und Tiere aus den three.js-Modellen), Fischerdock (Angler, Angel, Steg, Fisch, Boot und Palme aus den Spiel-Assets). Die früheren KI-Icons liegen in `grafik/icons-ki/`. Nebelmeer und Nebelmeer: Tiefe haben selbst gezeichnete Vektor-Icons (Quellen `grafik/icons-quellen/nebelmeer-icon.svg` und `nebelmeertiefe-icon.svg`, als 512-px-WebP gerendert), weil kein Spielcode zum Rendern vorliegt. Die Screenshots von Nebelmeer stammen aus dem Prototyp, die von Nebelmeer: Tiefe aus dem laufenden Spiel.

Der Spielname steht auf der Detailseite zusätzlich als Überschrift neben dem Icon, in derselben Schrift wie im Wallpaper. Die Schrift kommt aus dem Feld `schrift` in `games.json` (`familie`: fredoka, cinzel, lilita, anton, bangers, bungee, marker, silkscreen, fraunces, almendra, grenze oder hanken; `versalien`; `abstand` in em). Die Schriftdateien liegen selbst gehostet in `public/fonts/`.

## Spielstand-Code

`tools/lgh-modul.js (plus lgh-vorlade.js, Einbau über tools/lgh-einbauen.py)` ist die Vorlage für das Einstellungsmenü mit dem Abschnitt "Spielstand-Code", das in Spielen mit lokalem Spielstand (localStorage) eingebaut wird. Im Hub läuft ein Spiel eingebettet, und Browser speichern dort getrennt vom direkten Spiel-Link. Mit dem Code kopiert man den Spielstand von einem Fenster ins andere. Der Code gehört immer in ein Einstellungsmenü: Hat ein Spiel schon eins, bekommt es dort eine Zeile, die `LGH.oeffnen()` aufruft; sonst erzeugt die Vorlage ein Zahnrad (oder das Spiel zeichnet sein eigenes und setzt `window.LGH_EIGENER_KNOPF = true`). Eigene Schalter (z. B. Ton) kommen über `window.LGH_ZEILEN`. Die Vorlage gehört pro Spiel angepasst (Variable `SPIEL`). Cloud-Spiele und Spiele, die Export/Import schon haben, bekommen sie nicht.

### Spielstand bleibt im Hub erhalten
Browser (vor allem die installierte App auf dem iPhone) behalten den Speicher eingebetteter Seiten nicht zuverlässig. Deshalb bewahrt der Hub den Stand selbst auf: Das Spiel meldet jede Änderung seines `localStorage` per `postMessage` (`{lgh:'stand', spiel, t, d}`) an den Hub (`app.js`, Speicher `lgh.stand.<id>`). Beim Start hängt der Hub den Stand als `#lgh=<Base64url(JSON)>` an die Spieladresse. Das Vorlade-Skript `tools/lgh-vorlade.js` muss ganz vorn im Spiel stehen, es schreibt den Stand in den Speicher und entfernt den Hash, bevor der Spielcode liest. Das Melden steckt in `tools/lgh-modul.js (plus lgh-vorlade.js, Einbau über tools/lgh-einbauen.py)`. Beides gehört in jedes Spiel mit lokalem Spielstand.

Größere Stände (über ca. 100.000 Zeichen Base64) gehen nicht durch die Adresse, sondern über `window.name` (`'lgh:'+JSON`): Der Hub setzt den Namen des Rahmens vor dem Laden, das Vorlade-Skript liest und löscht ihn und meldet `{lgh:'fertig'}`. Bis `fertig` kommt, übernimmt der Hub keine Stände aus diesem Rahmen; bleibt es aus, zeigt er nach 6 s einen Hinweis. Das gilt für alle Spiele außer jenen mit `"uebergabe": "msg"` in `games.json` (siehe unten). Nicht auf echten iPhones getestet.

## Spielmenü (im Spiel)
Im Spiel gibt es keine feste Leiste mehr. Oben links schwebt das LGH-Symbol (`#menue-knopf`), ein Klick (oder Esc, solange der Fokus im Hub liegt) öffnet das Menü (`public/spielmenue.js`, Markup in `index.html`, Stil `.menue*` in `style.css`). Es liegt in der Bühne `#buehne`, damit es auch im Vollbild sichtbar ist. Darin: Weiterspielen, **Chat** (kleine Fassung mit Liste, Nachrichten und Senden; Punkt am Symbol bei neuen Nachrichten, abgefragt über `/api/ungelesen` in `konto.js`), **Lautstärke**, Vollbild (nur wo der Browser es kennt, nicht auf dem iPhone), Neu laden, Spielstände (öffnet Konto → Spielstände), Wiki (wenn das Spiel eines hat), Übersetzen (nur ein Hinweis: der Hub kann ein eingebettetes Spiel nicht selbst übersetzen, der Browser kann es) und Spiel verlassen.

**Lautstärke braucht das Spiel:** Der Hub kann in ein fremdes Spiel nicht hineinregeln. Spiele mit dem aktuellen `lgh-vorlade.js` (enthält den Block aus `tools/lgh-ton.js`) melden `{lgh:'ton-bereit'}` und bekommen dann `{lgh:'ton', v:0..1, stumm:bool}` (beim Start, nach jedem Neuladen und bei jeder Änderung). Das Spiel regelt damit Web Audio (ein gemeinsamer GainNode je AudioContext vor dem Ausgang) und `<audio>`/`<video>`/`new Audio()` (Lautstärke des Spiels mal Hub-Lautstärke). Der Wert des Hubs steht im localStorage (`lgh.ton`) und gilt für alle Spiele. Spiele ohne den Block zeigen im Menü den ausgegrauten Regler mit Hinweis. Den Block in bestehende `lgh-vorlade.js`-Dateien einsetzen: `python3 tools/lgh-ton-einbauen.py <pfad>/lgh-vorlade.js …` (ersetzt einen alten Block; `lgh-einbauen.py` kopiert die Vorlage ohnehin mit dem Block). Nicht erfasst: Sprachausgabe (speechSynthesis).

## Screenshots hinzufügen
Screenshots eines Spiels kommen nach `public/screens/shots/<id>/N.webp` (1600 px breit, WebP) und werden in `games.json` beim Spiel im Feld `screenshots` (Liste, erste Datei ist das Hauptbild) eingetragen. Bei Screenshots vom iPad werden Statusleiste und Browser-Leiste oben abgeschnitten (ohne Tab-Leiste 105 px, mit Tab-Leiste 265 px bei 2388 px Breite) und unten 56 px (Ecken-Markierung).

## Neu im Hub (Startseite)

Unter „Weiterspielen“ steht „Neu im Hub“: bis zu drei **neue Spiele** (erste Version oder `release` höchstens 14 Tage her) und **frische Updates** (letztes Update höchstens 7 Tage her), zusammen höchstens sechs, neueste zuerst. Bei Updates steht die wichtigste Änderung der letzten Tage aus dem Update-Log (höchste Stufe, bei Gleichstand die neueste). Es kommt alles aus `games.json`, `versions.json` und `changelog/*.json`, es gibt nichts zu pflegen. Wer gerade was spielt, zeigt weiter die Freunde-Leiste darüber.

## Einladen („Komm mit spielen“)

Im Chat (oben rechts) und in der Freundesliste gibt es **Einladen**: man wählt ein Spiel (Favoriten und zuletzt Gespieltes stehen oben), und der Freund bekommt im Chat eine Karte mit dem Spiel und dem Knopf **Spielen**. Technisch ist das eine normale Chat-Nachricht mit dem Text `[einladung:spiel-id]` oder `[einladung:spiel-id:RAUMCODE]`; der Hub zeigt sie als Karte (Vorschauen und die Karte im Spiel zeigen „Einladung zu <Spiel>“). Hat das Spiel in der letzten Stunde einen Raumcode gemeldet (`{lgh:'status', raum}`), geht er mit; beim Klick auf Spielen wird er in die Zwischenablage kopiert. Unbekannte Spiel-IDs bleiben einfacher Text. Der Server braucht dafür nichts Eigenes.

## Suche und Sortierung (Startseite)

**Suche:** ohne Groß-/Kleinschreibung, Umlaute, Akzente und Satzzeichen („erntezeit“ findet „Ernte-Zeit“); alle eingegebenen Wörter müssen in Name, Kurztext, Beschreibung oder Tags vorkommen. Treffer sortiert die Qualität: Name beginnt mit dem Suchwort, Name enthält es, Tag, sonst Text.

**Sortierung** (Auswahl neben den Kategorien, wird auf dem Gerät gemerkt): Empfohlen (Reihenfolge in `games.json`, Favoriten zuerst), A–Z (Favoriten zuerst), Zuletzt gespielt, Meine Spielzeit, Beste Bewertung (`GET /api/bewertungen`: Durchschnitt und Anzahl aller Spiele), Zuletzt aktualisiert, Neueste Spiele. Nur bei Empfohlen und A–Z stehen Favoriten oben; Spiele ohne „Spielen“ (Bald, Wartung) stehen sonst immer hinten. Zuletzt gespielt, Spielzeit und Bewertung brauchen das Konto.

## Chat-Gruppen

Auf der Freunde-Seite gibt es den Abschnitt **Gruppen** mit **Neue Gruppe** (Name und Freunde auswählen). Der Gruppenchat (`#gruppe/<id>`) funktioniert wie der Freunde-Chat (neue Nachrichten alle paar Sekunden, eigene löschen, Einladungskarten), zeigt aber den Absender über den Nachrichten; ungelesene Gruppennachrichten zählen im Abzeichen am Freunde-Knopf mit, und im Spiel erscheint dieselbe kleine Karte mit „Antworten“ („Name: Text“). Tippen auf den Gruppennamen öffnet die Gruppeninfo.

Regeln (Server: `src/gruppen.js`, Tabellen `chat_groups`, `chat_group_members`, `chat_group_messages`):
- Wer die Gruppe anlegt, ist **Besitzer**: nur er fügt Mitglieder hinzu (nur eigene bestätigte Freunde), entfernt sie, benennt um oder löscht die Gruppe.
- Jedes Mitglied kann jederzeit **austreten**. Verlässt der Besitzer die Gruppe, wird das am längsten dabeigebliebene Mitglied Besitzer; ist niemand mehr drin, verschwindet die Gruppe mit allen Nachrichten.
- Endet die Freundschaft zwischen Besitzer und Mitglied, ist das Mitglied draußen. Beim Löschen eines Kontos tritt es aus allen Gruppen aus, seine Nachrichten verschwinden.
- Grenzen: 12 Mitglieder pro Gruppe, 20 Gruppen pro Konto, 10 neue Gruppen pro Stunde, 500 Nachrichten pro Gruppe, 500 Zeichen pro Nachricht, gemeinsames Tempolimit mit dem Freunde-Chat (30 Nachrichten pro Minute). Wer neu in eine Gruppe kommt, sieht alte Nachrichten, sie zählen aber nicht als ungelesen.
- API: `GET/POST /api/gruppen`, `GET /api/gruppen/<id>`, `POST …/<id>/mitglied|entfernen|umbenennen|verlassen|loeschen`, `GET/POST …/<id>/chat` (und `…/chat/loeschen`). Im Client steht `#g<id>` an der Stelle des Freundesnamens (`LghKonto.chat.lesen('#g12')`).

## Konten, Freunde und mitgeschriebene Spielstände

Der Hub ist ohne Konto gesperrt (Name und Passwort, keine E-Mail). Konten, Freunde und Spielstand-Verlauf liegen in einer Cloudflare-D1-Datenbank `lgh`; der Server ist `src/worker.js` (Logik in `src/konten.js`, Tabellen in `src/schema.js`, Tests mit `npm test`). Er läuft im selben Worker wie die statischen Dateien, nur `/api/*` kommt an (`wrangler.jsonc`, `run_worker_first`). Die Oberfläche ist `public/konto.js` (Anmeldung, Konto-Dialog, Herzschlag, stilles Mitschreiben) und der Abschnitt "Freunde" in `public/app.js` (Route `#freunde`).

- **Passwort:** Der Browser rechnet aus Name und Passwort mit PBKDF2 (210000 Runden) einen Schlüssel und schickt nur diesen; der Server speichert davon einen gesalzenen SHA-256. Es gibt keine Wiederherstellung per E-Mail. Zurücksetzen macht der Betreiber: `node tools/lgh-passwort.mjs <Name> <neues Passwort>` gibt zwei SQL-Zeilen aus, die in der Datenbank `lgh` ausgeführt werden (meldet auch alle Geräte ab).
- **Freunde:** Anfrage per Name, Annehmen/Ablehnen/Entfernen. Der Hub meldet alle 45 s (nur bei sichtbarem Fenster), in welchem Spiel man ist; Freunde sehen "Spielt X" und können mit "Mitspielen" dasselbe Spiel öffnen. Als online gilt, wer in den letzten 100 s gemeldet hat.
- **Freunde (optional pro Spiel):** Ein Spiel kann `parent.postMessage({lgh: 'freunde', spiel: '<id>'}, '*')` senden; der Hub antwortet nur diesem Spiel-Fenster mit `{lgh: 'freunde', liste: [{name, anzeige, online}]}` (oder `liste: null`, wenn niemand angemeldet ist). Das Casino nutzt das für seine Freundesliste.
- **Raumcode (optional pro Spiel):** Ein Spiel kann `parent.postMessage({lgh: 'status', spiel: '<id>', raum: 'ABC123'}, '*')` senden; der Code erscheint bei Freunden neben "Spielt X" (mit "Code kopieren"). Das direkte Beitreten in einen Raum muss das Spiel selbst anbieten, der Hub zeigt nur den Code an.
- **Spielstände:** Bleiben lokal im Hub (`lgh.stand.<id>`) und im Spiel. Zusätzlich lädt der Hub sie still hoch (jede Minute bei Änderung, beim Verlassen des Spiels, beim Wechsel in den Hintergrund und einmal pro Tag und Gerät für alle vorhandenen Stände). Aufbewahrung auf dem Server (`ausduennen` in `src/konten.js`): die neuesten 6 Versionen, dazu pro Tag die letzte Version der vergangenen 14 Tage, insgesamt höchstens 40 je Spiel und Konto; eine Version, die plötzlich auf unter 40 % schrumpft (ab 3000 Byte), verdrängt die vorherige nicht. Dadurch überlebt ein versehentlich leerer Stand mindestens zwei Wochen lang den Verlauf.
- **Zurückholen:** Konto-Menü → „Spielstände sichern und zurückholen“. Dort lassen sich pro Spiel die Server-Versionen mit Datum und Größe zurückholen (zweistufig mit Rückfrage; der bisherige Stand wird vorher lokal als `lgh.stand.<id>.vorher` gesichert, auf dem Server bleibt er als Version erhalten) und eine Sicherung als Datei speichern bzw. aus einer Datei einspielen. Läuft das Spiel gerade, wird es mit dem gewählten Stand neu gestartet; der alte Rahmen darf den Stand nicht mehr überschreiben (`_ignorieren`).
- **Sichtbarkeit:** Konto → Sichtbarkeit. Online-Status (inkl. „zuletzt online“) und gespielte Spiele (inkl. aktuelles Spiel und Raumcode) sind je auf „Niemand“ (0), „Freunde“ (1, Standard) oder „Alle“ (2) stellbar (`users.vis_online`, `users.vis_spiele`, `POST /api/sichtbarkeit`). Der Server liefert Verborgenes gar nicht erst aus (Freundesliste und Profil), das eigene Profil bleibt vollständig. Ohne Freundschaft sieht man ein Profil nur bei Entwicklern oder wenn die Person mindestens eines von beidem auf „Alle“ gestellt hat – und dann nur genau diesen Teil (ohne Spielzeit, Raumcode, Freundeszahl); sonst 404. Zeit und Datum des letzten Spielens sieht immer nur man selbst.
- **Chat und Nachrichten im Spiel:** Nachrichten gehen nur unter bestätigten Freunden (`/api/chat/<name>`, höchstens 500 Zeichen, die letzten 500 pro Paar bleiben). Solange ein Spiel läuft, fragt der Hub alle 8 Sekunden `GET /api/ungelesen` ab (je Freund Zahl und neueste ungelesene Nachricht). Kommt nach dem Spielstart eine neue, erscheint oben rechts über dem Spiel (in der Bühne, daher auch im Vollbild) eine kleine Karte mit „Antworten“ direkt im Spiel, „✕“ und Auto-Ausblenden nach 10 s (ungelesen bleibt sie trotzdem). Antworten markiert den Chat als gelesen. Was schon vor dem Spielstart ungelesen war, löst keine Karte aus (nur die Zahl am Freunde-Knopf).
- **Vollbild:** In der Spieleansicht gibt es überall einen Vollbild-Knopf. Wo der Browser die Fullscreen-API erlaubt (Desktop, Android, iPad), ist es echtes Vollbild. Das iPhone kennt sie nur für Videos; dort blendet der Knopf stattdessen die Leiste aus (`body.pseudo-voll`), das Spiel füllt die ganze Seite, und ein kleiner Knopf oben links holt die Leiste zurück. Die Adressleiste von Safari bleibt dabei (nur als „Zum Home-Bildschirm“-App verschwindet sie).
- **Weiterspielen:** Auf der Startseite (ohne Suche, Kategorie „Alle“) zeigt eine Reihe die letzten 4 gespielten Spiele (Klick startet direkt). Quelle: Zeitpunkt des letzten Spielens aus dem Konto (`playtime.last` über `/api/profil`, geräteübergreifend) plus ein lokaler Merker pro Konto auf dem Gerät (`lgh.zuletzt.<name>`), der beim Start sofort zählt; es gilt der jeweils neuere Zeitpunkt. Ohne bisher gespieltes Spiel erscheint die Reihe nicht.
- **Favoriten:** Ein Stern auf der Kachel (Desktop beim Darüberfahren neben dem Spielen-Knopf, auf dem Handy immer sichtbar) und der Knopf „Favorit“ oben rechts im Titelbild der Detailseite markieren ein Spiel. Favoriten stehen oben in der Bibliothek (mit gelbem Stern, alphabetisch) und am Anfang der Spieleliste auf der Startseite. Gespeichert pro Konto auf dem Server (Tabelle `favorites`, `GET`/`POST /api/favoriten`, höchstens 60), zusätzlich pro Konto auf dem Gerät zwischengespeichert (`lgh.fav.<name>`), damit sie sofort da sind. Die Empfehlung ganz oben (Hero) bleibt davon unberührt.
- **Bewertungen:** Jedes angemeldete Konto kann einem Spiel 1 bis 5 Sterne geben (nur Sterne, keine Texte), aber erst ab **15 Minuten Spielzeit** in diesem Spiel (Spielzeit aus dem Konto, vom Server geprüft: sonst 403 `zu_wenig_spielzeit`; Zurücknehmen geht immer). Der Durchschnitt steht als Zeile „Bewertung: 4,5 ★ (3)“ in den Fakten der Detailseite; die eigene Wahl wird in einem Kasten über „Neuigkeiten und Updates“ abgegeben (dieselbe Zahl nochmal antippen nimmt sie zurück, vor 15 Minuten sind die Sterne gesperrt mit Hinweis, wie viel noch fehlt). Gespeichert in der Tabelle `ratings` (`GET`/`POST /api/bewertung/<spiel>`, `sterne` 0 bis 5, 0 = zurücknehmen). Der Server nimmt nur Spiele an, die in `games.json` stehen; wer was vergeben hat, sieht niemand außer einem selbst. Spiele ohne Spielen-Knopf (noch nicht freigegeben) zeigen keine Bewertung.
- **Profil:** Route `#profil` (eigenes) und `#profil/<name>` (nur für Freunde). Spielzeit und "Zuletzt gespielt" sind privat: Der Server liefert Zeiten und Daten nur für das eigene Profil. Freunde sehen, welche Spiele jemand schon gespielt hat (nur die Namen, alphabetisch), dazu Online-Status, aktuelles Spiel, Freundeszahl und Konto-Alter. Das eigene Profil zeigt Spielzeit pro Spiel (Tabelle `playtime`, gezählt aus dem Herzschlag, Zählung beginnt mit dem Einbau), Online-Status, Konto-Alter und beim eigenen Profil die gesicherten Stände (`GET /api/profil[/<name>]`).
- **Profilbild:** Wahl eines Symbols aus 4.180 (game-icons.net, CC BY 3.0, Quellenseite `credits.html`; `public/icons/<urheber>/<name>.svg`, Liste in `icons/index.json`, gebaut mit `python3 tools/icons-bauen.py <archiv>/icons`) mit eigener Symbolfarbe, Hintergrundfarbe, Zoom und Drehung. Gespeichert in `users.avatar` (JSON `{i, f, b, z, r}`, vom Server streng geprüft, das Symbol muss existieren), ausgeliefert als `av` in `/api/ich`, Anmeldung, Freundesliste und Profil; `POST /api/avatar` ändert es (`av: null` = zurück zum Buchstaben). Gezeichnet per CSS-Maske (`.av-bild`), Auswahl über Konto → Profilbild ändern oder im eigenen Profil; Suche auch mit deutschen Stichwörtern (Liste `DE` in konto.js).
- **Wartung:** Spiele mit `"wartung": true` behalten ihre Detailseite (Kachel und Seitenleiste führen dorthin), der Spielen-Knopf zeigt "Wartung" und ist gesperrt; `#spiel/<id>/play` leitet auf die Detailseite um.
- **Detailseite (Platz):** Reicht die Breite nicht für Titel, Zuletzt gespielt, Spielzeit und Spielen-Knopf in einer Zeile, fällt zuerst die Spielzeit weg (`aktionPassen()` in app.js, Klasse `ohne-zeit`); reicht es dann noch nicht, rutscht der Knopf in die zweite Zeile. Unter 900 px gilt das Handy-Layout.
- **Detailseite:** Neben dem Spielen-Knopf stehen "Zuletzt gespielt" (nur das Datum: Heute, Gestern, 5. Sep, 2. Juli 2024) und "Spielzeit" (jeweils mit Symbol; unter einer Stunde in Minuten, sonst Stunden mit einer Nachkommastelle, z. B. "5,7 Stunden"), sobald man (angemeldet) das Spiel schon gespielt hat. Die Werte kommen aus dem eigenen Profil (`/api/profil`, Tabelle `playtime`), werden höchstens alle 15 Sekunden neu geladen und fehlen ohne Konto oder ohne bisherige Spielzeit. Der Trailer startet beim erneuten Öffnen der Detailseite von vorne.
- **Ein Gerät pro Konto (derzeit AUS, `EIN_GERAET = false`):** Man kann sich auf mehreren Geräten anmelden; Stände werden mitgeschrieben und im Konto-Menü unter „Spielstände“ per Hand zurückgeholt (es gibt keinen automatischen Abgleich zwischen Geräten). Die folgende Beschreibung gilt nur, wenn die Sperre wieder auf `true` steht: Solange `EIN_GERAET = true` in `src/konten.js` gilt, bindet sich ein Konto an das Gerät (Kennung `lgh.geraet` im localStorage, Header `x-geraet`), auf dem es erstellt bzw. zuerst benutzt wurde; Anmelden auf einem anderen Gerät wird mit `anderes_geraet` (403) abgelehnt, weil die Stände noch nicht zwischen Geräten abgeglichen werden. Freigeben (z. B. bei neuem Handy): `node tools/lgh-geraet.mjs <Name>` gibt das SQL aus, das in der Datenbank `lgh` ausgeführt wird. Achtung: Browser-Tab und installierte Home-Bildschirm-App haben auf dem iPhone getrennten Speicher, sie zählen als zwei Geräte.
- **Benutzername ändern:** Konto-Menü → „Benutzernamen ändern“ (`POST /api/benutzername`, braucht das Passwort, weil der Anmeldeschlüssel vom Namen abhängt). Höchstens einmal pro 7 Tage (`NAME_SPERRE`, Spalte `users.name_changed`), nur auf einen freien Namen; Freunde, Stände und Anmeldungen bleiben am Konto. Der alte Name wird sofort frei. Der Anzeigename ist davon unabhängig.
- **Hinweis Gerätewechsel:** Der lokale Stand gehört dem Gerät, nicht dem Konto. Wenn zwei Konten dasselbe Gerät benutzen, landet der Gerätestand bei dem Konto, das gerade angemeldet ist. Das muss beim späteren Einbau des Abgleichs bedacht werden.

## Bibliothek und Spielen-Menü

- **Bibliothek (Seitenleiste):** zeigt standardmäßig alle Spiele. Pro Spiel lässt sich „Aus Bibliothek entfernen“ / „Zur Bibliothek hinzufügen“ wählen (`lgh.bibl.<name>` = `{gespielt, aus, ein}`; ein entferntes Spiel kommt wieder, sobald man es erneut spielt; Favoriten sind immer drin). Die Auswahl liegt nur lokal auf dem Gerät.
- **Spielen-Knopf mit Pfeil** (Detailseite): Der schmale Pfeil neben „Spielen“ öffnet ein Menü: In neuem Tab öffnen (bleibt im Hub, `#spiel/<id>/play`), Zu Favoriten, Bibliothek, Spiel teilen (Teilen-Dialog oder Link kopieren).

## dev.leifps.de (Entwickler-Seite)

Vom Betreiber freigegebene Hub-Konten können dort eigene Spiele einreichen; Statistiken sieht jeder zu seinen Spielen. Technisch dasselbe Cloudflare-Projekt und dieselbe Datenbank: Kommt eine Anfrage an einen Host, der mit `dev.` beginnt, liefert `src/konten.js` für `/` die Seite aus `public/dev/` (`index.html`, `dev.js`, `dev.css`, hell in Kobaltblau, Schrift Archivo (OFL) in `public/fonts/`; dunkel und golden ist nur die Vorschau neben dem Formular, weil sie den Hub zeigt). Dieselbe Seite ist auch unter `https://hub.leifps.de/dev/` erreichbar. Die Anmeldung ist eigen (anderer Browser-Speicher), nutzt aber dieselben Konten (`/api/anmelden`); registriert wird im Hub.

**Eingerichtet im Cloudflare-Dashboard (seit 25.12.2026):** benutzerdefinierte Domain `dev.leifps.de` am Worker. Das ist bewusst nicht in `wrangler.jsonc` eingetragen, damit ein Deploy nie an fehlenden DNS-Rechten scheitert.

- **Freigaben** (seit 29.12.2026, Tabelle `dev_rechte`): Einreichen, Bearbeiten und „Adresse prüfen“ gehen nur mit Freigabe (sonst 403 `nicht_freigegeben`), das eigene Spiel löschen geht immer. Der Betreiber (Konto `leif`, beim ersten Aufruf fest an die Konto-Nummer gebunden) verwaltet sie auf `dev.leifps.de/#/freigaben` (`GET`/`POST /api/dev/freigaben`). Wer keine Freigabe hat, sieht auf dev.leifps.de die Bitte, sich bei leifps@icloud.com zu melden (Deutsch, Englisch, Spanisch, Japanisch, Chinesisch; `public/dev/kontakt.js`). Hat so ein Konto schon ein Spiel im Hub, erscheint der Hinweis auch beim Öffnen des Hubs.
- **Spiele deaktivieren** (Tabelle `dev_aus`, `POST /api/dev/schalten`, nur Betreiber): Der Schalter steht ebenfalls auf `#/freigaben`. Ein deaktiviertes Spiel liefert `/api/dev/spiele` niemandem mehr aus; Eintrag und Statistik bleiben.
- **Einreichen** (`POST /api/dev/spiel`, `PUT /api/dev/spiel/<id>`): Titel (2–40), Kurzbeschreibung (5–160), Beschreibung (20–4000), Version (1 bis 4 Zahlen mit Punkten), Tags (1–5), Banner (https-Link, 5:1, 2000×400), Website (https, Ziel des Rahmens; nicht der Hub selbst), Repo (optional), Farbe (optional), 3–20 Screenshots (https-Links), 0–2 YouTube-Trailer, Veröffentlichungstermin (leer = sofort) und weitere Entwickler. Eine Prüfung einzelner Spiele gibt es nicht, nur die Freigabe des Kontos. Höchstens 10 Spiele pro Konto. Die Kennung (`id`) entsteht aus dem Titel und ist eindeutig gegenüber `games.json` und anderen eingereichten Spielen.
- **Kontodaten:** Eingereichte Spiele bekommen auf `{lgh:'freunde'}` und `{lgh:'ausweis'}` immer eine leere Antwort (`istEingereicht` in `app.js`), weil sie niemand vorher prüft.
- **Mit Claude einreichen:** „Auftrag für Claude kopieren“ legt einen fertigen Text in die Zwischenablage (`auftrag()` in `dev.js`). Claude füllt damit das normale Formular im Browser aus; eine eigene Schnittstelle (MCP) gibt es bewusst nicht. Deshalb bleiben alle Felder normale Eingabefelder mit Beschriftung.
- **Kachelbild** ist der erste Screenshot. Vor dem Absenden prüft die Seite, ob Banner und Screenshots wirklich laden.
- **Wege dorthin im Hub:** Konto-Menü und Fuß der Seitenleiste („Eigenes Spiel einreichen“).
- **Mitentwickler** müssen auf ihrem Konto zustimmen (Einladung auf der Seite, Zustimmen/Ablehnen, später Austreten). Erst nach Zustimmung erscheinen sie im Hub als Entwickler und sehen die Statistik. Bearbeiten darf nur, wer das Spiel eingereicht hat.
- **Veröffentlichungstermin:** Bis dahin sehen andere im Hub nur Name und Datum (Kachel mit Countdown, kein Link, keine Bilder). Besitzer und zugestimmte Mitentwickler sehen alles und dürfen das Spiel schon spielen. Zur Zeit des Termins holt der Hub die vollständigen Angaben selbst nach.
- **Im Hub:** `public/app.js` lädt nach der Anmeldung `GET /api/dev/spiele` und stellt die Spiele neben die aus `games.json` (Phase „Alpha“, Version und Datum aus den Angaben, kein Update-Log). Trailer erscheinen als Link zu YouTube (kein Einbetten, keine Fremd-Anfragen). Bilder und Screenshots werden nur verlinkt, nicht hochgeladen.
- **Statistik** (`GET /api/dev/spiel/<id>/statistik`, nur für Beteiligte, nur Summen, nie einzelne Konten): Spieler insgesamt, aktiv in 7/30 Tagen, Wiederkehrer, Spielzeit (gesamt, Durchschnitt, gestaffelt), Favoriten, Bewertungen, Verlauf der letzten 30 Tage (Spieler und Spielzeit je Tag). Der Tagesverlauf stammt aus der Tabelle `spiel_tag`, die der Hub seit dem Start dieser Funktion bei jeder Spielzeit-Meldung füllt (für **alle** Spiele); ältere Tage gibt es nicht.
- **Statistik für Spiele aus `games.json`:** Wer dort als Entwickler steht (ohne Eintrag `leif`), sieht das Spiel auf der Übersicht unter „Weitere Spiele von dir im Hub“ und kann dieselbe Statistik öffnen. Bearbeiten geht dort nicht. Spielzeit aus zusammengelegten Spielen (`vorher`) zählt nicht mit.
- **Website prüfen** (`POST /api/dev/pruefen`): lädt die Seite und gibt Hinweise (erreichbar, einbettbar, Viewport, Hub-Anbindung `lgh-vorlade.js`, Ton-Block, Einstellungsmenü `lgh-modul.js`). Sie sperren nichts.
- **Konto löschen** entfernt auch die eingereichten Spiele des Kontos, seine Mitentwickler-Einträge und seine Tagesstatistik.
- **Vorgaben** für jedes neue Spiel (stehen auch auf der Seite unter „Vorgaben“): Lautstärke vom Hub steuerbar (`tools/lgh-ton.js`), nichts oben links, Spielstand in localStorage mit `lgh-vorlade.js` ganz vorn und Einstellungsmenü mit Spielstand-Code (`tools/lgh-einbauen.py`), Handy/Tablet ohne Scrollen und ohne Hover-Pflicht, einbettbar, kein Canopy. Weitere Vorgaben gehören in die Liste in `public/dev/dev.js` (`seiteVorgaben`) und in `src/dev.js` (`pruefen`), falls sie sich automatisch prüfen lassen.
- Tabellen: `dev_games`, `dev_co`, `spiel_tag` (`src/schema.js`); Logik in `src/dev.js`, Tests in `test/dev.test.js`.

## Bilder ersetzen (Icons, Titelbilder, Wallpaper)

Die Bilder in `public/screens/` (außer `shots/`) werden vom Browser bei jedem Aufruf beim Server nachgefragt und nur neu geladen, wenn sie sich geändert haben (`public/_headers`). Zusätzlich hängt `app.js` die Nummer `BILD_V` an die Bildadressen. Wer ein Bild ersetzt und sicher gehen will, dass wirklich alle es sofort sehen, zählt `BILD_V` in `public/app.js` (und `?v=` bei Favicon und Apple-Touch-Icon in `public/index.html`) hoch.

## Spiel vorübergehend sperren (Wartung)

In `public/games.json` beim Spiel `"wartung": true` eintragen. Das Spiel bleibt in der Liste, ist aber mit dem Hinweis „Wartung“ nicht spielbar (auch nicht über einen direkten Link). Zum Freigeben das Feld wieder entfernen.

### Release mit Countdown

`"release": "2026-11-08T14:00:00+01:00"` (ISO-Zeit mit Zeitzone) hält ein Spiel bis dahin zu, ohne `"wartung"`. Der Spielen-Knopf zeigt „Startet in 06:33“ (Kachel und Seitenleiste „In 06:33“), zählt live herunter und wird zur angegebenen Zeit für alle von selbst zum normalen „Spielen“, auch bei offenen Seiten und ohne Neuladen. Die Uhrzeit kommt vom Server (Date-Header von `games.json`), die Geräteuhr spielt keine Rolle. Vor dem Release steht in den Fakten „Wird veröffentlicht <Datum, Uhrzeit>“, danach „Erschienen <Datum>“ (das Datum von `release`). Das Feld darf danach stehen bleiben; ist die Zeit vorbei, hat es keine Wirkung mehr.

### Große Spielstände (Übergabe per postMessage)

Stände bis ca. 100.000 Zeichen (Base64) gehen weiter über `#lgh=<Base64url>` an die Spieladresse. Größere (z. B. Tierspiel mit tausenden Tieren) gehen nicht mehr durch die Adresse, sondern per `postMessage`: Der Hub setzt `#lgh=msg`, das Spiel fragt mit `{lgh:'hallo'}` nach, bekommt `{lgh:'daten', json}` und meldet `{lgh:'fertig'}` (Vorlade-Skript `tools/lgh-vorlade.js`, der Spielcode startet erst nach `window.__lghBereit`, siehe Tierspiel `index.html`). Bis `fertig` kommt, nimmt der Hub keine Stände von diesem Rahmen an. Schrumpft ein Stand plötzlich stark, bleibt der alte als `lgh.stand.<id>.sicher` erhalten.

## Adressen und einmaliger Umzug

Der Hub läuft auf `https://hub.leifps.de` und `https://leifps.de` (eigene Domain, leifps.de kann per Cloudflare-Weiterleitung auf hub.leifps.de zeigen) und weiterhin auf `https://lgh.leifps.workers.dev`; beide zeigen auf denselben Worker und dieselbe Datenbank. Der Browser-Speicher gehört aber immer zu genau einer Adresse, deshalb liegen Spielstände (`lgh.stand.*`) und die Geräte-Kennung (`lgh.geraet`) auf der neuen Adresse zunächst nicht vor. Beim ersten Anmelden auf leifps.de gibt es darum den Haken "Daten von der alten Adresse übernehmen" (standardmäßig gesetzt): Beim Klick auf "Anmelden" öffnet sich `lgh.leifps.workers.dev/umzug.html` als Pop-up, liest dort die Stände samt `.vorher`/`.sicher` und die Geräte-Kennung und schickt sie per `postMessage` an das öffnende Fenster. Gesendet wird nur an `https://leifps.de` und `https://hub.leifps.de` (fest eingetragen), empfangen nur vom Pop-up der alten Adresse. Vorhandene Stände auf der neuen Adresse werden nie überschrieben. Die Anmeldung (`lgh.konto`) wird nicht übertragen; man meldet sich mit Name und Passwort neu an. Die übernommene Geräte-Kennung sorgt dafür, dass die Gerätesperre (`EIN_GERAET`) das Konto nicht aussperrt. Danach lädt der normale Grundabgleich die Stände wieder hoch. Das Angebot erscheint nur bis zur ersten erfolgreichen Anmeldung auf leifps.de. Nicht getestet: iPhone/Safari und der Home-Bildschirm-Modus (dort hat die installierte App einen eigenen Speicher).

**Abschaltung der alten Adresse:** Auf `lgh.leifps.workers.dev` steht ein Hinweis (Banner und in der Anmeldemaske), dass die Adresse bald nicht mehr unterstützt wird. Ab **Dienstag, 10. November 2026, 15:00 Uhr (Berlin)** leitet der Worker (`src/umzug.js`, Konstante `WEITERLEITUNG_AB`) jeden Seitenaufruf per 302 auf `https://hub.leifps.de` weiter (Pfad und Query bleiben). Ausgenommen sind `/api/*` und `/umzug.html`, damit offene Tabs weiter funktionieren und die einmalige Übernahme der Spielstände beim Anmelden auf der neuen Adresse auch danach noch geht.


## Entwickler und Profile

In `games.json` steht pro Spiel `"entwickler": ["Benutzername", …]` (Namen von Hub-Konten, genau so geschrieben wie das Konto). Fehlt das Feld, gilt `leif`. Die Detailseite zeigt den Anzeigenamen des Kontos (vom Server über `/api/entwickler`, solange er fehlt der Benutzername) als blauen Link auf das Profil; das Profil listet unter "Spiele von @name" alle Spiele, bei denen der Name als Entwickler steht. Profile sieht man sonst nur von Freunden; Konten, die in `games.json` als Entwickler stehen, darf jeder angemeldete Mensch öffnen, dann aber nur mit Name, Bild, "dabei seit" und ihren Spielen (kein Online-Status, keine Spielzeiten, keine Freundeszahl) und mit einem Knopf für die Freundschaftsanfrage. Der Worker liest die Entwicklernamen selbst aus `games.json` (5 Minuten zwischengespeichert).

## Zusatzinhalte (DLCs) und Hexis

Spiele können Zusatzinhalte anbieten, die man mit Hexis (dem Guthaben des Hubs) kauft. Das Hub bleibt ein Werkzeug: Oben steht nur das Sechseck-Symbol (ohne Zahl und ohne Namen), ein Klick darauf zeigt den Stand und die eigenen Zusatzinhalte.

- **Server** (`src/dlc.js`): `KATALOG` (Kennung, Spiel, Name, Kurztext, Preis) ist die einzige Quelle für Preise. Tabellen `wallet` (Guthaben), `wallet_log`, `dlc_owned` (Besitz). `GET /api/dlc` liefert Guthaben, Katalog und Besitz, `POST /api/dlc/kaufen {id}` kauft atomar (Besitz nur, wenn das Guthaben reicht).
- **Aussehen** je DLC steht in `games.json` unter dem Spiel (`dlcs`: `id`, `icon`, `wallpaper` (5:1), `screenshots`, `trailer`, `beschreibung`, `erschienen`). Jeder DLC hat eine eigene Seite `#spiel/<spiel>/dlc/<id>` mit Galerie, Beschreibung, Preis und Bewertung (nur Besitzer, Mindest-Spielzeit zählt im Spiel). Auf der Spieleseite stehen die DLCs unter „Zusatzinhalte“.
- **Im Spiel**: Das Spiel fragt per `postMessage` `{lgh:'dlc', spiel, aktion:'frage'}` und bekommt `{lgh:'dlc', spiel, guthaben, katalog:[{id, name, text, preis, besitz}]}`. Mit `{lgh:'dlc', spiel, aktion:'kaufen', id}` öffnet das Spiel den Kaufdialog des Hubs; bezahlt wird immer im Hub. Das Spiel schaltet Inhalte nur frei, wenn `besitz` wahr ist.
- **Guthaben vergeben** (Verdienen gibt es noch nicht), z. B. mit der Cloudflare-D1-Konsole:
  `INSERT INTO wallet (user_id, amount) SELECT id, 500 FROM users WHERE name_lc = 'leif' ON CONFLICT(user_id) DO UPDATE SET amount = amount + 500;`
- **Startgeschenk**: Jedes Konto, das bis einschließlich 8.11.2026 (Berliner Zeit) angelegt wurde, bekommt beim ersten Abruf von `/api/dlc` einmalig 1000 Hexis (`GESCHENK`, `GESCHENK_BIS` in `src/dlc.js`; die Tabelle `wallet_gift` verhindert doppeltes Vergeben, im Verlauf steht `startgeschenk`). Spätere Konten bekommen nichts. Das Geschenk wird nicht heimlich gutgeschrieben: Der Hub zeigt beim ersten Öffnen einmal den Dialog „Ein Geschenk für dich“ (und einen kleinen Punkt am Guthaben-Symbol, falls man gerade im Spiel ist). Mit „gesehen“ (`POST /api/dlc/gesehen`, auch beim Schließen per Esc) verschwindet er, die Tabelle `wallet_gift_seen` merkt es sich.
- **Keine Zusatzinhalte mehr (seit 8.11.2026):** Runenschmiede (Schleimmerge) und Welt 3 (Brutjagd) sind für alle Spieler freigeschaltet, der Katalog in `src/dlc.js` ist leer, alle Käufe wurden erstattet (Eintrag `erstattung:…` in `wallet_log`). Hexis sind künftig nur für Kosmetik gedacht. Die Kauf-Technik (Katalog, Kaufdialog, Seiten) bleibt im Code und lässt sich mit einem Katalog-Eintrag wieder nutzen, etwa für Kosmetik.

## Lieder-Raten

Musik-Ratespiel für mehrere Handys unter `https://lieder.leifps.de` (auch `hub.leifps.de/lieder/`; `game.leifps.de`, `/raten` und `/all` leiten dorthin weiter). Oberfläche in `public/lieder/` (`index.html`, `style.css`, `app.js`), Server in `src/lieder.js` (`/api/lieder`, Tabelle `lieder_raeume` in D1), Tests in `test/lieder.test.js`.

- Leinwand-Modus ("An der Tafel hosten"): das Gerät am Beamer ist Gastgeber, spielt als einziges den Ton, zeigt Code mit QR-Code (`public/lieder/qrcode.js`, qrcode-generator 1.4.4 von Kazuhiko Arase, MIT), Abgaben, Auflösung und Top 10, spielt aber nicht mit. Die Handys zeigen nur Eingabe und das eigene Ergebnis.
- Bis zu 40 Spieler pro Raum. Anwesenheit und angefangene Tipps liegen in einer eigenen Tabelle (`lieder_da`), damit ständiges Nachfragen den Raum nicht blockiert; gespeichert wird der Raum nur, wenn sich am Spiel etwas ändert.
- Was beim Ablauf der Zeit im Feld steht, zählt auch ohne Abschicken (ohne Schnelligkeitspunkte).
- Zwischenstand zeigt, wer wie viele Plätze gestiegen oder gefallen ist.
- Räume mit 4-Buchstaben-Code (`lieder.leifps.de/ABCD`), privat oder öffentlich (öffentliche stehen auf der Startseite).
- Der Gastgeber wählt Playlist, Raten nach Titel, Künstler oder beidem, Anzahl Lieder und Ratezeit. Ein Versuch pro Lied; aufgelöst wird, wenn alle abgegeben haben. Punkte: 100 plus bis zu 100 für Schnelligkeit je richtigem Teil, Serienbonus ab dem zweiten Treffer in Folge.
- Feste Playlists stehen in `tools/lieder_listen.txt` (Format im Kopf von `tools/lieder_listen.py`); nach einer Änderung `python3 tools/lieder_listen.py` ausführen, das schreibt `public/lieder/listen.json` und `public/lieder/listen/*.json`.
- Hörproben und Cover sucht der Browser des Gastgebers beim Rundenstart bei der iTunes-Suche; die Live-Charts kommen aus den iTunes-RSS-Charts pro Genre. Die Lösungen setzt der Server aus seinen eigenen Listen ein.
- Damit sich nichts wiederholt, merkt sich jedes Gerät die gehörten Lieder (Browser-Speicher) und meldet sie beim Beitreten; der Raum wählt zuerst Lieder, die noch niemand gehört hat.

**Einmalig einzurichten (Cloudflare-Dashboard):** Workers & Pages → `lgh` → Domains und Routen → Benutzerdefinierte Domain → `lieder.leifps.de`.

## Klingentakt (liegt direkt im Hub-Repo)

Das Rhythmusspiel Klingentakt liegt wie Matchball ohne eigenes Repo in `public/klingentakt/` und läuft über `https://lgh.leifps.workers.dev/klingentakt/` (eigener Browser-Speicher, getrennt vom Hub). Version und Datum stehen von Hand in `games.json`.

- `game.js`: Ablauf, Steuerung, Wertung und die Liste `DUELLE` (Song, Gegner, Szenen). `chart*.js`: Noten je Duell. `rating.js`: feste Sterne-Formel, `node public/klingentakt/rating.js` zeigt die Sterne aller Maps. `gl.js`, `stage*.js`: Bühne in WebGL. `art.js`, `fencer.js`, `daemon.js`, `ritter.js`, `art4.js`, `faces.js`: alle Zeichnungen, sie entstehen beim Laden. `sound.js`: Song-Uhr und Klingenklänge.
- Neuere Duelle stecken in je vier Dateien mit eigener Kennung (`chart_`, `art_`, `stage_`, `duell_<id>.js`) plus `song_<id>.mp3` und Porträt `gegner_<id>.webp` für den Spielplan. Neue Duelle immer hinten anhängen, weil Spielstände nach Position gespeichert sind.
- `lgh-modul.js` ist angepasst: Es meldet und verpackt nur den Schlüssel `klingentakt`. Beim erneuten Einbauen mit `tools/lgh-einbauen.py` muss diese Änderung wieder hinein.
- Banner, Icon und Screenshots sind aus dem Spiel gerendert.

Musik (steht auch im Spiel hinter dem Notensymbol):

- „Babaroque (Short Ver.)“ von cYsmix, das Stück steht auf Bandcamp unter CC BY-ND 4.0, deshalb ungekürzt lassen
- „Stalemate“ von KzX, Newgrounds 482872, Nutzung mit Namensnennung erlaubt
- „Glorious Morning“ von Waterflame, Newgrounds 91476, CC BY-NC-SA 3.0 (nicht kommerziell)
- „Flamewall“ von Camellia aus „Tera I/O“, vom Künstler für Rhythmusspiele freigegeben, Titel und Name müssen genannt werden
- „At the Speed of Light“ von Dimrain47, Newgrounds 467339, gekürzt; dass es unter CC BY steht, sagt nur ein Fan-Wiki, beim Künstler selbst ist es nicht bestätigt
- „Flow (Cut Ver.)“ von Creo, laut http://faq.creo-music.com/ für kostenlose Spiele ohne Werbung und Käufe mit Nennung erlaubt

## Kronwinkel (liegt direkt im Hub-Repo)

Das Aufbauspiel Kronwinkel liegt ohne eigenes Repo in `public/kronwinkel/` (nur das fertige Spiel) und läuft über `https://lgh.leifps.workers.dev/kronwinkel/`. Version und Datum stehen von Hand in `games.json`. Der ganze Quellcode mit Modell-Rechner und Testspieler liegt in `quellen/kronwinkel/` (eigenes README dort). Nach Änderungen dort `npm install`, `bash werkzeug/bau.sh` und dann `public/` hierher kopieren (ohne `_headers` und `404.html`).

- `lgh-modul.js` ist angepasst: Es meldet nur Schlüssel, die mit `kronwinkel.` beginnen. Das Spiel hat ein eigenes Einstellungsmenü mit Spielstand-Code (`LGH_OHNE_MENUE`).
- Icon, Banner und Screenshots stammen aus dem Spiel selbst.
- Zieht das Spiel später in ein eigenes Repo um, bekommen `url` und `repo` in `games.json` die neuen Werte. Der Spielstand im Hub hängt an der Kennung `kronwinkel` und bleibt erhalten.

## Zinnenwacht (liegt direkt im Hub-Repo)

Das 3D-Tower-Defense Zinnenwacht liegt wie Klingentakt und Matchball ohne eigenes Repo in `public/zinnenwacht/` und läuft über `https://lgh.leifps.workers.dev/zinnenwacht/` (eigener Browser-Speicher, getrennt vom Hub). Version und Datum stehen von Hand in `games.json`. Es gibt keinen Build-Schritt: ES-Module, three.js liegt in `vendor/`.

| Ordner | Inhalt |
| --- | --- |
| `src/regeln/` | Spielregeln ohne Grafik: `daten.js` (Türme, Helden, Gegner, Länder, Truhen), `kampf.js` (Ablauf einer Runde), `land.js` (Karte und Wege), `mehr.js` (Bündnisse, Ereignisse, Prüfungen), `zauber.js`, `wetter.js`, `kosmetik.js`, `sagen.js`, `traum.js` (Traumstadt), `stand.js` (Spielstand) |
| `src/spiel/` | Darstellung und Ablauf auf dem Bildschirm: `welt.js` (Land), `buehne.js` (Türme und Figuren), `regie.js` (Effekte zu den Ereignissen aus den Regeln), `fx.js`, `kamera.js`, `himmel.js`, `bewohner.js`, `schiff.js`, `voegel.js`, `lehre.js` (Einführung) |
| `src/malen/` | die gemalte Darstellung (Shader, Licht, Nachbearbeitung) |
| `src/modell/` | alle Figuren und Bauten als Formen im Code |
| `src/klang/` | Musik als Noten, Geräusche |
| `src/ui/` | Menüs und Anzeigen |
| `daten/` | `modelle.png` und `klang.png`: fertig berechnete Modelle und Instrumente, als Bild verpackt |

- **Modelle:** `daten/modelle.png` entsteht aus den Dateien in `src/modell/`. Nach einer Änderung dort im Hauptordner des Hubs `npm i --no-save meshoptimizer` und dann `node tools/zinnenwacht/modelle.mjs` ausführen.
- **Prüfen:** `node tools/zinnenwacht/bot.mjs` spielt Runden ohne Bild und zeigt, wie weit ein Testspieler kommt. `node tools/zinnenwacht/staerke.mjs` misst, wie viel jeder Turm für sein Geld leistet. `python3 tools/zinnenwacht/spiel.py 1180 820 schritte.txt` spielt im Browser (Playwright) und macht Bilder.
- **Spielstand:** Schlüssel, die mit `zinnenwacht` beginnen: `-stand`, `-runde`, `-traum`, `-spieler`, für weitere Spieler mit angehängter Kennung. `lgh-modul.js` ist angepasst: Es meldet und verpackt nur diese Schlüssel. Beim erneuten Einbauen mit `tools/lgh-einbauen.py` muss diese Änderung wieder hinein.
- **Zahlen:** Türme und Gegner stehen in `daten.js`, die Schwierigkeit der Wellen in `kampf.js` (`staerke`, `planen`). Kosmetik ändert nie die Stärke.
- **Klänge:** Instrumente aus freien Aufnahmen (CC0), alle Melodien sind eigene.
- Symbol, Banner und Screenshots sind aus dem Spiel aufgenommen.

## AI Tycoon (liegt direkt im Hub-Repo)

Das 3D-Aufbauspiel AI Tycoon liegt ohne eigenes Repo in `public/aitycoon/` und läuft über `https://lgh.leifps.workers.dev/aitycoon/`. Version und Datum stehen von Hand in `games.json`. Es gibt keinen Build-Schritt: ES-Module, three.js 0.170 und die Schrift liegen in `vendor/`, es wird nichts von fremden Servern geladen.

| Datei | Inhalt |
| --- | --- |
| `daten.js` | alle Zahlen und Texte: Räume, Möbel, Technik, Forschung, Kundengruppen, Aufträge, Ereignisse, Ziele, Computer-Firmen, Bauwerke |
| `kern.js` | Spielregeln ohne Grafik: Markt und Preise, Modelle, Personal, Forschung, Bank, Assistent, Zeit während man weg ist |
| `haupt.js` | Start, Kamera, Eingaben, Speichern, Ablauf |
| `ui.js`, `index.html` | alle Fenster, Menüs und das Aussehen der Oberfläche |
| `plan.js` | Raster des Gebäudes: Wände, Türen, Möbel, Laufwege (ohne Grafik) |
| `tests.js`, `pruefstand.js` | echte Benchmarks (Name, Aufgaben, Schwierigkeitskurve), Rekorde, Folie bei der Vorstellung; `pruefstand.js` zeichnet sie |
| `planer.js`, `einrichter.js` | „Alles einrichten lassen“: Grundriss planen, Möbel stellen, Vorschau und Fenster dazu |
| `datenblatt.js` | Datenblatt je Modell: Parameter, Kontextfenster, Tempo, Trainingsmenge, FLOP, Verlust |
| `welt.js`, `stadt.js`, `nachbar.js`, `grundriss.js`, `leute.js`, `bausatz.js` | die 3D-Welt: eigenes Büro, Stadt, Büros der anderen, Leute. Die nächsten zwei bis drei Büros sind lebendig (`leben`), beim Hineinzoomen wird daraus das genaue Büro (`zeige` mit Firma) |
| `land.js` | die Landschaften und Wahrzeichen der 13 Orte im Ausland, dazu alle Pflanzen dort |
| `karte.js`, `weltkarte.js` | Weltkarte aus Punkten (aus gemeinfreien Natural-Earth-Daten), Markierungen und Leitungen im Fenster „Standorte“ |
| `symbol.js` | Firmenlogos (Zeichen, Formen, Muster, selbst gebaute Teile) als SVG und als Bild für Schilder und Flaggen, prüft auch Logos von anderen |
| `werkstatt.js`, `nachzeichnen.js` | Logo-Editor; `nachzeichnen.js` macht aus einem Bild scharfe Flächen, das Bild selbst verlässt das Gerät nicht |
| `netz.js` | Verbindung zur gemeinsamen Welt |
| `gemeinsam.js`, `probier.js`, `ton.js` | Hilfen, „Ausprobieren“ (Fragen an ein eigenes Modell), Klänge |

- **Gemeinsame Welt:** `src/aitycoon.js` beantwortet `/api/aitycoon/…`. Ein Durable Object (Bindung `AITYCOON`, Klasse `AiTycoonWelt`) hält Firmenkarten, Grundrisse, Handel, Bündnisse und Grüße in seiner eigenen SQLite-Datenbank. Jeder Browser bekommt beim ersten Start ein namenloses Firmenkonto (Schlüssel `aityc3d-konto`), das hängt nicht am Hub-Konto. Tests in `test/aitycoon.test.js`.
- **Eine Welt für alle:** Kalender, Computer-Firmen, Weltnachrichten und KI-Preis rechnet der Server (`src/aitycoon-welt.js`), nicht das Spiel. Der Kalender läuft nur, solange jemand spielt, so schnell wie die schnellste gerade spielende Firma (`puls`). Die Computer-Firmen halten sich an den Kalender und an die beste Spielerfirma. Neuigkeiten kommen sofort über den WebSocket `/api/aitycoon/live`, ohne ihn fragt das Spiel alle 45 Sekunden nach. Ist der Server nicht erreichbar, führt das Spiel die Computer-Firmen selbst weiter.
- **Modellarten:** Jedes Modell hat genau eine Art (`ARTEN` in `daten.js`: Sprache, Code, Bild, Ton, Video, Agent) mit drei Disziplinen (`FELDER`), eigener Bestenliste (`rang(art)`) und eigenen Kundengruppen (`GRUPPEN.will` braucht die Gruppe, `mag` freut sie zusätzlich). `s.aktiv` sagt, welches Modell je Art in den Abos läuft, `plan.arten`, welche Arten ein Abo enthält. Alte Spielstände teilt `umbau()` beim Laden in Spezialisten auf (`s.v` 2).
- **Modellreihen und Namen:** `namen.js` findet die Versionsnummer im Namen (`nachfolger('GPT-1 Astra')` gibt „GPT-2 Astra“) und die Reihe (`linie()`, der Name ohne Nummern). Die Bestenliste zeigt von jeder Firma alle Reihen, je Reihe nur die beste Version (`meineReihen()`, `rivalReihen()`, `spielerReihen()`). `platz(art)` zählt Modelle, `rang(art)` nur Firmen (für die Ziele). Die Reihen der Computer-Firmen stehen als `linien` in `daten.js` und werden aus dem Weltstand berechnet (`vp` ist die Stärke der vorigen Version).
- **Training:** Phasen eines Projekts: `planung`, `training` (großes Training, läuft mit `p.endlos` bis `stoppe()`), `fertig` (Nachtraining und Feinschliff). `laenge(p)` ist die Länge relativ zum Plan, `laengePunkte(L, c)` die Kurve: gleich viel je Verdopplung, bis die Daten aufgebraucht sind (`frisch(c)`). Übungen stehen in `LEHREN` (`daten.js`), laufen in `p.schule` nacheinander auf freier Rechenleistung (`uebe()`) und belegen Plätze im Lehrplan (`lehrPlaetze()`). `starteUpdate()` baut aus einem fertigen Modell (`m.plan`) die nächste Unterversion. Das Netzbild malt `kernbild.js`. Inhalte enden bewusst bei Technik, die es bis etwa 2028 gibt.
- **Standorte:** `ORTE` und `REGIONEN` stehen in `daten.js`, die eigenen in `s.orte`. Räume und Möbel tragen in `o` die Nummer ihres Standorts, die Zentrale hat keine. `spiel.hier` ist der Ort, den man gerade ansieht, `spiel.sicht` der Spielstand nur mit den Räumen, Möbeln und Leuten von dort (Plan und Grafik kennen nur sie). `mitOrt(o, fn)` baut anderswo, ohne hinzugehen. Strom und Kühlung zählen je Standort (`rechen().orte`). Büros machen eine Region bekannt (`regionTag`, `s.regionen`), das vergrößert jede Kundengruppe (`weltFaktor`). In der Szene stehen die Orte weit weg von der Stadt (`FERN`), `welt.reise()` baut die Landschaft und blendet die Stadt solange aus. Rechenparks (`PARKS`) betreibt ein Partner, man kann sie in Bauabschnitten erweitern (`s.parkA`).
- **Firmenanteile:** Jede Computer-Firma hat 20 Pakete zu je 5 %. Sie stehen im Weltstand (`riv[id].ant`: Kennung, Name, Pakete) und gelten für alle. Ab 11 Paketen gehört die Firma dem Spieler (`besitzer()`): Er wählt den Schwerpunkt (`fokus`) und kann das nächste Modell bezahlen (`schub`, begrenzt durch die Weltspitze). Der Server prüft Menge, Abstand (13 Welttage je Firma) und höchstens sechs Mehrheiten (`aktion()` in `aitycoon-welt.js`). Anteile fallen zurück, wenn jemand neu anfängt oder 60 Tage nicht da war (`ohneAnteile()`). Frühere Übernahmen wandelt `ergaenze()` in 20 Pakete um.
- **Späte Phase:** Partner-Universitäten (`s.unis`, `uniPreis()`, `uniTempo()`) machen Geld zu Forschungstempo. Ist alles erforscht, läuft Grundlagenforschung ohne Ende weiter (`ENDLOS`, `s.endlosN`). `lager()` merkt sich Möbel nach Nummer und Raum, sonst wären Firmen mit tausenden Schränken zu langsam.
- **Echte Benchmarks:** `TESTS` in `tests.js` enthält 58 Tests, die es wirklich gibt, je Disziplin vom leichten zum schweren. `ergebnis(t, punkte)` rechnet Punkte über eine Kurve (`mitte`, `breite`, Boden, Decke) in Prozent um, bei METR in Stunden und bei Vending-Bench in Dollar. Die Kurven sind so gelegt, dass die Weltspitze (`welttrend`) ungefähr dem echten Verlauf von 2020 bis 2026 folgt. Ein schwererer Test erscheint, sobald die besten Modelle ihn knapp anfangen zu lösen (`s.tests`), geknackte zählen nicht mehr (`s.testVoll`). Kleine feste Schwankungen (`streu`) kommen aus Punkten und Name, damit alle in der Welt dieselben Zahlen sehen. `folienWirkung()` bewertet, welche Ergebnisse man bei der Vorstellung zeigt. Die Übung `aufTests` hebt nur die Testergebnisse (`m.testplus`) und fliegt oft auf (`nachpruefen()`).
- **Ganzes Gebäude einrichten:** `plane(k, { art, zweck, teil }, o)` in `planer.js` rechnet auf einer Kopie des Spielstands, `setzeUm(k, plan)` übernimmt das Ergebnis. `voll` baut fehlende Räume in freie Flächen, `neu` packt alles ein und verteilt es auf Streifen links und rechts vom Gang (`streifen()`). Möbel ziehen dabei aus dem Lager (`k.fundus`) kostenlos wieder ein. `besetzung()` findet für jeden freien Schreibtisch die beste Bewerbung.
- **Stockwerke:** Die Zentrale hat `s.etagen` Stockwerke über dem Erdgeschoss. Räume, Möbel und Leute dort tragen in `o` eine negative Nummer (-1 ist der 1. Stock), Standorte im Ausland eine positive. Strom, Miete und Leute zählen mit der Zentrale zusammen (`rechen()`, `ortStand(0)`). `stockMax()` steht je Gebäude in `GEBAEUDE.stock`, beim Umzug ziehen alle Stockwerke mit. Auf dem Bildschirm bleibt das Stockwerk, das man ansieht, auf Höhe null, `setzeTiefe(n)` in `welt.js` senkt dafür die Stadt ab. Andere sehen nur, wie hoch ein Haus ist (`etagen` in der Karte). Auch die Computer-Firmen bauen mit den Jahren höher (`nachbarStock`).
- **Datenblatt:** Alle Werte in `datenblatt.js` folgen aus Größe, Techniken und Trainingslänge. Sie sollen nur die Größenordnung echter Modelle treffen und ändern keine Spielregel.
- **Räume:** `aendereRaum()` ändert die Größe eines Raums, geprüft von `kannRaumGroesse()` (Möbel, Wege, Tür, Nachbarräume).
- **Wirtschaft:** Start mit zwei Gründern ohne Gehalt, Zuschuss der Stadt im ersten Jahr (`zuschussTag`), Heimvorteil für kleine Firmen (`s.heim`), Cloud mietet die Assistenz. Wer im Minus landet, bekommt zinslose Hilfe (`stuetze`), die nur für laufende Kosten reicht (`s.notgeld`), danach steigt ein Investor ein. `welttrend(j)` in `daten.js` ist die Stärke der Weltspitze, auch der Server rechnet damit. Neue Computer-Firmen ziehen über `ergaenze()` in die laufende Welt ein.
- **Feste Adressen:** Der Server gibt jeder Firma beim ersten Speichern eine Platznummer (Spalte `platz`), je 12 Spieler teilen sich einen Stadtteil, die neun Computer-Firmen stehen in jedem. `FIRMENPLATZ` in `stadt.js` macht daraus ein Grundstück, die Reihenfolge dort also nicht mehr ändern. Wer 60 Tage nicht da war, macht seinen Platz frei, wenn ihn jemand braucht. Die Karte erscheint erst, wenn alle Firmen stehen, spätestens nach 7 Sekunden.
- **Was andere sehen:** Räume, Möbel, Leute, Server, fertige Modelle, Kunden und Abos. Woran eine Firma gerade arbeitet (Forschung, Training, Aufgaben), schickt das Spiel nicht mit, und der Server entfernt es auch aus alten Daten (`ohneArbeit`).
- **Faire Welt für Neue:** `rivalMarkt` in `kern.js` lässt eine kleine Firma die Riesen nur so stark spüren wie in einer eigenen Welt, und `aufholen` macht Forschung bis zu 3,4-mal so schnell, solange andere weit vorn sind. Alle spielen mit derselben Schwierigkeit.
- **Spielstand:** Schlüssel, die mit `aityc3d` beginnen. `lgh-modul.js` ist angepasst: Es meldet und verpackt nur diese Schlüssel. Das Spiel hat ein eigenes Einstellungsmenü mit Spielstand-Code (`LGH_OHNE_MENUE`).
- **Nur im Hub:** In `index.html` setzt ein kleines Skript die Klasse `lgh` und den Pfad `/api/aitycoon/`. Mit der Klasse rückt das Firmenzeichen oben links zur Seite, damit das Zeichen des Hubs frei bleibt.
- Symbol, Banner und Screenshots sind aus dem Spiel aufgenommen (Mitspieler auf den Bildern sind Beispiele).

## Gestaltwandler

Das Spiel hat ein eigenes Repo (`LeifPS/gestaltwandler`, Worker `gestaltwandler`). `public/gestaltwandler/` leitet nur noch von der ersten Adresse dorthin weiter und nimmt einmalig einen dort gespeicherten Spielstand mit.

## Matchball (liegt direkt im Hub-Repo)

Matchball vereint Tischtennis (früher Netzkante), Badminton (früher Federleicht) und Tennis in einem Spiel. Es hat kein eigenes Repo, sondern liegt in `public/matchball/`. Der Hub öffnet es über `https://lgh.leifps.workers.dev/matchball/`: Damit läuft es unter einer anderen Adresse als `hub.leifps.de`, hat also einen eigenen Browser-Speicher und kommt nicht an die Hub-Daten. Wird `lgh.leifps.workers.dev` einmal ganz abgeschaltet, braucht das Spiel vorher eine andere Adresse. Version und Datum stehen von Hand in `games.json` (`version`, `aktualisiert`).

**Eine Sportart je Seitenaufruf.** `index.html` liest `?s=tt|bad|ten` (sonst die zuletzt gespielte aus dem Spielstand, beim ersten Start fragt die Startauswahl) und lädt danach nur deren Dateien. Der Wechsel im Menü lädt die Seite neu.

| Datei | Inhalt |
| --- | --- |
| `core-tt.js`, `core-bad.js`, `core-ten.js` | Physik, Regeln, Laufwege und Bots je Sportart, ohne Grafik |
| `s-tt.js`, `s-bad.js`, `s-ten.js` | Maps, Netz, Feldlinien und Maße je Sportart (`SPORT`) |
| `sporten.js` | Namen, Texte, Satzlängen und Feinwerte je Sportart (`SPORTEN`) |
| `kosmetik.js` | alle 208 Teile (`RK` Schläger, `BL` Bälle, `TR` Outfits, `FX` Punkteffekte, `WN` Siege, `SP` Ballspuren), `ALIAS` für zusammengelegte Teile aus den alten Spielen |
| `figuren.js` | Spielfiguren mit Beinen, Armen und Schlagbewegungen |
| `render.js` | WebGL-Darstellung, für alle Sportarten gleich |
| `game.js` | Steuerung, Menü, Ranked, Boxen, Shop, Online, Zeitlupe und Ton |
| `tt/`, `bad/`, `ten/` | Maps als Blender-Modelle (Base64) mit gebackenem Licht |
| `m/` | Schläger, Bälle, Figuren, Frisuren und Siegmodelle, werden erst geladen, wenn sie gebraucht werden |
| `rang/`, `vorschau-*.webp`, `karte-*.webp` | Abzeichen, Bilder für Shop und Sammlung, Bilder der Startauswahl |

- **Spielstand:** ein Schlüssel `matchball`. Münzen, Boxen, Sammlung, Figur und Ausrüstung gelten überall, unter `S.tt`, `S.bad` und `S.ten` liegen Map, Einstellungen und Ränge je Sportart. Beim ersten Start übernimmt `game.js` die Schlüssel `netzkante` und `federleicht` und lässt sie unverändert liegen.
- **Alte Adressen:** `public/netzkante/` und `public/federleicht/` leiten nur noch weiter. Im Hub sorgt `"vorher": ["netzkante", "federleicht"]` in `games.json` dafür, dass alte Links, Favoriten und Bibliothekseinträge auf Matchball zeigen und die im Hub gesicherten Spielstände beim ersten Start mitgehen. Das geht mit jedem Spiel, das in einem anderen aufgeht. Spielzeit und Bewertungen der alten Spiele werden nicht umgerechnet.
- **Tennis:** Immer ein Satz bis 6 (bei 5 : 5 bis 7, bei 6 : 6 Tie-Break), festgelegt über `fest` und `std` in `sporten.js`. Damit der Ball gut zu treffen ist, zählt ein Schwung bis zu 0,3 s zu früh (`VORLAUF` in `core-ten.js`), und du erreichst weitere Bälle als die Bots (`WEIT`).
- **Kosmetik:** `c` legt die Seltenheit fest: bis 200 gewöhnlich, bis 400 selten, bis 700 episch, bis 1200 legendär, darüber mythisch. Richtschnur: gewöhnlich = Farbe, selten = Muster, episch = besondere Form oder kleine Animation, legendär = große Animation oder bewegte Teile, mythisch = beides. Jedes Teil funktioniert in allen Sportarten. Feld und Netz sind keine Kosmetik, sie gehören zur Map (`netz` in `s-*.js`). Sonderformen der Schläger gibt es je Sportart als eigenes Modell (`m/tt_*`, `m/bad_*`, `m/ten_*`). Bewegte Teile dreht der Shader: Bewegungsart im siebten Materialwert, Drehpunkt in den UV-Daten.
- `lgh-modul.js` ist angepasst: Es meldet und verpackt nur den Schlüssel `matchball`. Beim erneuten Einbauen mit `tools/lgh-einbauen.py` muss diese Änderung wieder hinein.

Alle Quellskripte liegen in `grafik/matchball/`:

- Modelle und Maps (Blender als Python-Modul `bpy`): `schlaeger.py [bad|ten|tt|alle]`, `baelle.py`, `figur.py`, `plaetze.py <sand|rasen|stadion|kueste> <samples> <größe>` (Tennisplätze samt Licht), `karten.py` (Werkzeuge dafür), `laub.py ten/<map> <anzahl>` und danach `laubputz.py ten/<map>` (Blätter), `leinwand.py`, `abzeichen.py`, `bilder.py`, `hub.py` (Icon). Die Maps für Tischtennis und Badminton sind unverändert übernommen, ihre Skripte stehen im Git-Verlauf unter `grafik/federleicht/`.
- Aus dem laufenden Spiel aufgenommen (Playwright): `vorschau.cjs` und `vorschau.py` (Shop-Bilder), `hero.cjs` (Nahaufnahmen), `banner.cjs`, `titel.cjs`, `film.cjs` mit `testspieler.js` und `schnitt.sh` (Trailer und Screenshots).

### Matchball: Ton

Die Klänge liegen hintereinander in `klang.mp3`, die Stellen stehen in `game.js` (`KLANG`). Der Knacks am Dateianfang ist eine Marke, an der das Spiel den Vorlauf des Browsers ausgleicht: nicht wegschneiden. Tischtennis nutzt nur echte Aufnahmen. Badminton- und Tennisschläge, Ballaufprall und Schritte mischen kurze echte Aufnahmen (Klanghölzer, Trommeln, gezupfte Geige, Schlägertreffer) mit berechneten Schwingungen der Besaitung, das Schuhquietschen ist ganz berechnet, ebenso der Nachhall der Orte. `klang.py` baut die Datei aus den früheren Klangdateien von Netzkante und Federleicht (Git-Verlauf), `musik.py` die Musik.

Quellen, alle CC0 (Namensnennung freiwillig):

- Tischtennisball: „Ping-pong ball, bounce #1“ bis „#4“, Joseph Sardin, BigSoundBank.com
- Schläger und Tisch: „Ping Pong Sounds“ von Aj_, OpenGameArt.org
- Holz, Metall, Papier, Glas, Donner, Gong, Feuerwerk: „100 CC0 metal and wood SFX“, „100 CC0 SFX“, „100 CC0 SFX #2“ und „25 CC0 bang / firework SFX“, OpenGameArt.org
- Stoff, Bücher, Riegel, Münzen, Karten: Kenney (kenney.nl), „RPG Sounds“ und „Casino Audio“
- Schwung, Knöpfe, Klick, Metallklang, Blasen, Flamme, Wind, Beifall: „Swishes Sound Pack“, „16 Button Clicks“, „Click“, „4 Metal Dings/Rings“, „Bubble Sound Effects“, „Flare Ignition“, „25 Sounds from Avalanche Minigame“ und „Applause in a large hall or church“, OpenGameArt.org

- Klanghölzer, Trommeln und gezupfte Geige: „VSCO 2 Community Edition“ von Versilian Studios

Die Musik (`musik.mp3`) ist eine eigene Komposition, 32 Takte als nahtlose Schleife, gespielt mit Instrumenten aus VSCO 2 CE (CC0). Sie läuft nur außerhalb der Matches.

### Matchball online

Jede Sportart hat ihren eigenen Raum-Dienst (Durable Object), im Dashboard ist nichts einzurichten:

| Sportart | Datei | Klasse und Bindung | Adressen |
| --- | --- | --- | --- |
| Tischtennis | `src/netzkante.js` | `NetzkanteRaum`, `NETZKANTE` | `/api/netzkante/…` |
| Badminton | `src/federleicht.js` | `FederleichtRaum`, `FEDERLEICHT` | `/api/federleicht/…` |
| Tennis | `src/tennis.js` | `TennisRaum`, `TENNIS` | `/api/tennis/…` |

Jeweils mit `suche`, `neu`, `raum?c=CODE` (alle WebSocket) und `status`. Die alten Namen bleiben, weil sie an den angelegten Durable Objects hängen.

- **Ablauf:** Wer schlägt, schickt den Ballzustand direkt nach dem Treffer. Alle Geräte und der Server rechnen die Flugbahn mit derselben festen Schrittweite. Der Server prüft Reihenfolge, Ort, Zeit und Tempo des Treffers und vergibt allein die Punkte.
- **Verzögerung:** Der wegfliegende Ball läuft beim Schlagenden etwas langsamer, damit er drüben ankommt, wenn auch die Antwort da ist. Der ankommende Ball läuft immer in normalem Tempo.
- **Zeitlupe:** Entscheidet eine Kante, ein Netzroller oder ein hauchdünn ausgegangener Ball den Punkt, schickt der Server `zl: 1` mit und verlängert die Pause um 5,7 s. Beide Geräte zeigen dann die eigene, gleich gerechnete Bahn (`knapp()` und `Spur` in `core-*.js`). Höchstens alle vier Punkte, bei Satz und Match immer.
- **Abbruch:** Nach einem Verbindungsabbruch bleiben 15 Sekunden zum Zurückkommen, danach gewinnt das andere Team. Ein neuer Deploy beendet laufende Matches ohne Wertung.
- **Ranked:** Gesucht wird erst ein echter Gegner. Kommt in 6 bis 14 Sekunden (zufällig) keiner, springt unter 1150 MMR ein Bot ein, er ist im Spiel als Bot gekennzeichnet; ab 1150 MMR (Platin) wird ohne Ende weitergesucht. Die MMR ist erst nach fünf Platzierungsmatches zu sehen. Die MMR liegt im Spielstand des Spielers, der Server übernimmt sie ungeprüft.
- `src/netzkante-core.js`, `src/federleicht-core.js` und `src/tennis-core.js` sind Kopien von `public/matchball/core-tt.js`, `core-bad.js` und `core-ten.js`; `npm test` schlägt an, wenn sie auseinanderlaufen.
