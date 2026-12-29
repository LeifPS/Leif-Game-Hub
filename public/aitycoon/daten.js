// Alle Spielinhalte: Räume, Möbel, Forschung, Techniken, Märkte, Firmen, Ereignisse, Ziele

/* ---------- Fähigkeiten der Mitarbeiter ---------- */
export const KOENNEN = {
  forschen: { name: 'Forschen', beruf: 'Forschung', kurz: 'Fo' }, bauen: { name: 'Modellbau', beruf: 'Entwicklung', kurz: 'Mo' }, daten: { name: 'Daten', beruf: 'Daten', kurz: 'Da' },
  testen: { name: 'Prüfen', beruf: 'Prüfung', kurz: 'Pr' }, werben: { name: 'Werben', beruf: 'Marketing', kurz: 'We' }, helfen: { name: 'Helfen', beruf: 'Kundendienst', kurz: 'He' },
};
export const EIGENSCHAFTEN = {
  schnell: { name: 'Schnellarbeiter', text: 'Arbeitet 20 % schneller.', gut: 1, arbeit: 1.2 }, genie: { name: 'Genie', text: 'Lernt doppelt so schnell.', gut: 1, lernen: 2 }, team: { name: 'Teamplayer', text: 'Alle im Raum arbeiten 4 % schneller.', gut: 1, team: .04 },
  ausdauer: { name: 'Ausdauernd', text: 'Wird nur halb so schnell müde.', gut: 1, muede: .5 }, froh: { name: 'Frohnatur', text: 'Hat fast immer gute Laune.', gut: 1, laune: 14 }, sauber: { name: 'Gründlich', text: 'Macht nur halb so viele Fehler.', gut: 1, fehler: .5 },
  sparsam: { name: 'Bescheiden', text: 'Verlangt 20 % weniger Gehalt.', gut: 1, gehalt: .8 }, treu: { name: 'Treu', text: 'Kündigt nie.', gut: 1, treu: 1 }, ideen: { name: 'Ideenreich', text: 'Hat doppelt so oft Geistesblitze.', gut: 1, ideen: 2 },
  frueh: { name: 'Mentor', text: 'Kollegen im Raum lernen 25 % schneller.', gut: 1, mentor: .25 }, technik: { name: 'Bastler', text: 'Serverschränke fallen seltener aus.', gut: 1, bastler: 1 }, bekannt: { name: 'Bekannt im Netz', text: 'Bringt jede Woche etwas Hype.', gut: 1, hype: .25 },
  traege: { name: 'Gemütlich', text: 'Arbeitet 15 % langsamer.', gut: 0, arbeit: .85 }, kaffee: { name: 'Kaffeesüchtig', text: 'Wird schneller müde.', gut: 0, muede: 1.5 }, teuer: { name: 'Anspruchsvoll', text: 'Verlangt 25 % mehr Gehalt.', gut: 0, gehalt: 1.25 },
  schusselig: { name: 'Schusselig', text: 'Macht mehr Fehler.', gut: 0, fehler: 1.6 }, brummig: { name: 'Brummig', text: 'Hat oft schlechte Laune.', gut: 0, laune: -12 }, laut: { name: 'Laut', text: 'Kollegen im Raum arbeiten 3 % langsamer.', gut: 0, team: -.03 },
};
export const VORNAMEN = 'Mia Emma Lina Ella Clara Lea Ida Marie Anna Frieda Mathilda Nora Amira Yara Leyla Zeynep Elif Sofia Olga Mai Linh Aiko Priya Carmen Lucía Noah Leon Paul Finn Elias Ben Emil Jonas Theo Anton Oskar Karl Mats Milan Emir Can Yusuf Ivan Marek Hiro Ravi Diego Luca Matteo Samuel Tarek Jannis Till Bruno Hanna Greta Pia Romy Juna Selma Malik Kofi Amara Nils Henrik Svea Astrid'.split(' ');
export const NACHNAMEN = 'Müller Schmidt Weber Wagner Becker Hoffmann Koch Richter Klein Wolf Neumann Schwarz Zimmermann Krüger Lange Krause Lehmann Köhler Maier Vogel Friedrich Keller Yılmaz Kaya Demir Nowak Kowalski Novak Petrov Nguyen Tran Tanaka Sato Patel Singh García López Rossi Ricci Haddad Mensah Okafor Lindberg Berg Jansen Peters Brandt Voigt Sommer Winter Falk Ziegler Arnold Busch Ott Seidel Horn Bauer Engel Thiel Reuter Graf'.split(' ');

/* ---------- Räume ---------- */
export const RAEUME = {
  entwicklung: { name: 'Entwicklung', koennen: 'bauen', min: [3, 3], preis: 420, boden: 'teppichBlau', text: 'Hier entstehen deine Modelle. Das Team plant, baut und verfeinert sie, macht Aufträge und baut Extras.' },
  forschung: { name: 'Forschung', koennen: 'forschen', min: [3, 3], preis: 420, boden: 'teppichGrau', text: 'Sammelt Forschungspunkte. Damit schaltest du fast alles im Spiel frei.' },
  rechen: { name: 'Rechenzentrum', min: [3, 3], preis: 620, boden: 'doppelboden', text: 'Platz für Serverschränke. Ohne Rechenleistung kein Training und keine Kunden. Braucht Kühlung.' },
  daten: { name: 'Datenbüro', koennen: 'daten', min: [3, 3], preis: 420, boden: 'teppichSand', text: 'Sammelt und säubert Trainingsdaten. Gute Daten machen bessere Modelle.' },
  test: { name: 'Prüflabor', koennen: 'testen', min: [3, 3], preis: 560, boden: 'epoxid', text: 'Findet Fehler, bevor es deine Kunden tun, und untersucht, was die Kunden mögen.' },
  marketing: { name: 'Marketing', koennen: 'werben', min: [3, 3], preis: 480, boden: 'teppichPetrol', text: 'Macht deine Modelle bekannt und sorgt für Hype vor dem Start.' },
  support: { name: 'Kundendienst', koennen: 'helfen', min: [3, 3], preis: 440, boden: 'teppichGruen', text: 'Beantwortet Fragen. Ohne Hilfe gehen dir die Kunden wieder weg.' },
  schulung: { name: 'Schulungsraum', min: [3, 3], preis: 520, boden: 'dielen', text: 'Schick Mitarbeiter in Kurse, dann werden sie deutlich besser.' },
  pause: { name: 'Pausenraum', min: [2, 3], preis: 380, boden: 'dielen', text: 'Müde Leute tanken hier Kraft. Je schöner, desto besser die Laune.' },
  wc: { name: 'Toiletten', min: [2, 2], preis: 460, boden: 'fliesen', text: 'Muss sein. Zu wenige Toiletten drücken die Stimmung.' },
  chef: { name: 'Chefbüro', min: [3, 3], preis: 900, boden: 'dielen', text: 'Dein eigenes Büro. Alle arbeiten 5 % schneller, und Investoren nehmen dich ernster.' },
};
/* ---------- Möbel. platz = [Breite, Tiefe] in Metern, sitz = Arbeitsplatz ---------- */
export const MOEBEL = {
  tisch1: { name: 'Einfacher Schreibtisch', platz: [2, 2], preis: 450, sitz: 1, tempo: 1, raeume: ['entwicklung', 'forschung', 'daten', 'test', 'marketing', 'support'], text: 'Ein Arbeitsplatz.' },
  tisch2: { name: 'Profi-Schreibtisch', platz: [2, 2], preis: 2400, sitz: 1, tempo: 1.18, laune: 1, raeume: ['entwicklung', 'forschung', 'daten', 'test', 'marketing', 'support'], braucht: 'ergonomie', text: 'Drei Bildschirme, 18 % schneller.' },
  tisch3: { name: 'Leitplatz', platz: [2, 2], preis: 14000, sitz: 1, tempo: 1.4, laune: 2, raeume: ['entwicklung', 'forschung', 'daten', 'test', 'marketing', 'support'], braucht: 'assistenz', text: 'KI-Assistent eingebaut, 40 % schneller.' },
  tafel: { name: 'Weiße Tafel', platz: [2, 1], preis: 600, bonus: .06, max: 2, raeume: ['entwicklung', 'forschung', 'daten', 'marketing', 'schulung'], text: 'Der ganze Raum arbeitet 6 % schneller. Höchstens 2 zählen.' },
  videowand: { name: 'Videowand', platz: [4, 1], preis: 26000, bonus: .14, max: 1, raeume: ['entwicklung', 'forschung', 'marketing', 'test', 'support'], braucht: 'leitstand', text: 'Der ganze Raum arbeitet 14 % schneller.' },
  regal: { name: 'Bücherregal', platz: [2, 1], preis: 380, bonus: .03, max: 2, schoen: 2, text: 'Etwas schneller, etwas schöner.' },
  pflanze: { name: 'Pflanze', platz: [1, 1], preis: 90, schoen: 3, text: 'Macht den Raum freundlicher.' },
  pflanze2: { name: 'Große Pflanze', platz: [1, 1], preis: 340, schoen: 6, text: 'Macht den Raum viel freundlicher.' },
  teppich: { name: 'Teppich', platz: [3, 2], preis: 260, schoen: 5, flach: 1, text: 'Liegt unter allem und sieht gut aus.' },
  lampe: { name: 'Stehlampe', platz: [1, 1], preis: 160, schoen: 3, text: 'Warmes Licht.' },
  bild: { name: 'Skulptur', platz: [1, 1], preis: 2800, schoen: 11, text: 'Kunst im Büro beeindruckt Besucher.' },
  wasser: { name: 'Wasserspender', platz: [1, 1], preis: 320, kraft: .35, text: 'Leute im Raum werden langsamer müde.' },
  kaffee: { name: 'Kaffeemaschine', platz: [1, 1], preis: 850, kraft: .6, text: 'Leute im Raum werden deutlich langsamer müde.' },
  rack: { name: 'Serverschrank', platz: [1, 2], preis: 9000, rack: 1, raeume: ['rechen'], text: 'Liefert Rechenleistung. Welche Chips drinstecken, bestimmt deine Forschung.' },
  kuehler: { name: 'Klimagerät', platz: [2, 1], preis: 4200, kuehlung: 20, raeume: ['rechen'], text: 'Kühlt 20 kW weg.' },
  kuehler2: { name: 'Flüssigkühlung', platz: [2, 1], preis: 38000, kuehlung: 130, raeume: ['rechen'], braucht: 'fluessig', text: 'Kühlt 130 kW weg.' },
  kuehler3: { name: 'Tauchbecken', platz: [2, 2], preis: 420000, kuehlung: 900, raeume: ['rechen'], braucht: 'tauch', text: 'Kühlt 900 kW weg. Die Chips baden in Öl.' },
  loescher: { name: 'Löschanlage', platz: [1, 1], preis: 3600, schutz: 1, raeume: ['rechen'], text: 'Verhindert Brände in diesem Raum.' },
  pruefstand: { name: 'Prüfstand', platz: [2, 1], preis: 5200, bonus: .12, max: 3, raeume: ['test'], text: 'Das Labor arbeitet 12 % schneller. Höchstens 3 zählen.' },
  roboter: { name: 'Testroboter', platz: [2, 2], preis: 64000, bonus: .3, max: 2, raeume: ['test'], braucht: 'robotik', text: 'Das Labor arbeitet 30 % schneller. Höchstens 2 zählen.' },
  schulbank: { name: 'Schulungsplatz', platz: [1, 2], preis: 520, kurs: 1, raeume: ['schulung'], text: 'Ein Platz in einem Kurs.' },
  sofa: { name: 'Sofa', platz: [2, 1], preis: 700, ruhe: 2, schoen: 4, raeume: ['pause', 'chef'], text: 'Zwei Leute können sich ausruhen.' },
  esstisch: { name: 'Esstisch', platz: [2, 2], preis: 620, ruhe: 4, raeume: ['pause'], text: 'Vier Leute können sich ausruhen.' },
  kueche: { name: 'Küchenzeile', platz: [3, 1], preis: 3800, erholung: .35, max: 1, schoen: 4, raeume: ['pause'], text: 'Pausen wirken 35 % schneller.' },
  kicker: { name: 'Tischkicker', platz: [2, 2], preis: 1400, ruhe: 2, laune: 6, max: 1, raeume: ['pause'], text: 'Bessert die Laune deutlich.' },
  spielautomat: { name: 'Spielautomat', platz: [1, 1], preis: 2600, ruhe: 1, laune: 4, max: 2, raeume: ['pause'], text: 'Bessert die Laune.' },
  kabine: { name: 'Toilettenkabine', platz: [1, 1], preis: 420, wc: 1, raeume: ['wc'], text: 'Reicht für etwa 8 Leute.' },
  becken: { name: 'Waschbecken', platz: [1, 1], preis: 240, schoen: 2, wc: .4, raeume: ['wc'], text: 'Hände waschen nicht vergessen.' },
  cheftisch: { name: 'Cheftisch', platz: [3, 2], preis: 4800, chef: 1, max: 1, raeume: ['chef'], text: 'Ohne Tisch kein Chef.' },
  vitrine: { name: 'Vitrine', platz: [1, 1], preis: 1600, schoen: 5, ruhm: 1, text: 'Zeigt dein bestes Modell. Besucher bringen etwas Hype.' },
};
export const RACKS = [null,
  { name: 'Envidia GTX', chips: 8, pf: 2, kw: 3 }, { name: 'Envidia V100', chips: 16, pf: 4.4, kw: 3.6 }, { name: 'Envidia A100', chips: 32, pf: 9.6, kw: 4.4 }, { name: 'Envidia H100', chips: 32, pf: 21, kw: 5.4 }, { name: 'Envidia NVL72', chips: 72, pf: 46, kw: 6.8 },
  { name: 'Envidia Rubin', chips: 72, pf: 100, kw: 8.2 }, { name: 'Eigener Chip F1', chips: 96, pf: 220, kw: 10 }, { name: 'Eigener Chip F2', chips: 128, pf: 480, kw: 11 }, { name: 'Eigener Chip F3', chips: 192, pf: 1050, kw: 12.5 }, { name: 'Eigener Chip F4', chips: 256, pf: 2300, kw: 14 }];
export const RACKPREIS = s => Math.round(9000 * Math.pow(1.95, s - 1) / 100) * 100;

/* ---------- Gebäude und Strom ---------- */
export const GEBAEUDE = [
  { name: 'Hinterhof-Büro', w: 14, h: 10, preis: 0, miete: 1800, stock: 0 }, { name: 'Ladenbüro', w: 18, h: 13, preis: 110000, miete: 5200, stock: 1 }, { name: 'Bürohaus', w: 24, h: 15, preis: 900000, miete: 19000, stock: 2 },
  { name: 'Technikhalle', w: 30, h: 18, preis: 7500000, miete: 78000, stock: 3 }, { name: 'Firmensitz', w: 36, h: 21, preis: 55000000, miete: 380000, stock: 5 }, { name: 'Campus', w: 44, h: 24, preis: 400000000, miete: 2200000, stock: 8 },
  { name: 'Rechenhalle', w: 34, h: 20, preis: 0, miete: 32000, halle: 1 }, { name: 'Große Rechenhalle', w: 44, h: 26, preis: 14000000, miete: 130000, halle: 1 }, { name: 'Riesenhalle', w: 54, h: 30, preis: 120000000, miete: 640000, halle: 1 }];
/* Die Zentrale kann in die Höhe wachsen. stock: so viele Stockwerke passen auf dieses Gebäude, n sind schon da */
export const stockPreis = (stufe, n = 0) => { const g = GEBAEUDE[stufe]; return Math.round(g.preis * .6 * (1 + .2 * n) / 1000) * 1000; };
/* Das nächstgrößere Gebäude. Büros im Ausland wachsen bis zur Technikhalle, die Zentrale bis zum Campus. */
export const naechstesHaus = O => { const i = O.stufe + 1, g = GEBAEUDE[i]; return !g || !!g.halle !== !!GEBAEUDE[O.stufe].halle || O.ort && i === 4 ? null : g; };
export const STROM = [
  { name: 'Hausanschluss', kw: 30, preis: 0 }, { name: 'Starkstrom', kw: 90, preis: 18000 }, { name: 'Eigener Trafo', kw: 260, preis: 85000, braucht: 'strom1' }, { name: 'Umspannstation', kw: 700, preis: 420000, braucht: 'strom2' },
  { name: 'Solarpark', kw: 1500, preis: 2200000, braucht: 'solar', oeko: 1 }, { name: 'Windpark am Meer', kw: 3200, preis: 9500000, braucht: 'wind', oeko: 1 }, { name: 'Wasserkraftwerk', kw: 12000, preis: 90000000, braucht: 'fusion', oeko: 1 }];

/* ---------- Daten ---------- */
export const DATEN = {
  text: { name: 'Text', kauf: 1, text: 'Bücher, Artikel, Webseiten' }, code: { name: 'Code', kauf: 1.5, braucht: 'codemodell', text: 'Programme und Anleitungen' }, dialog: { name: 'Gespräche', kauf: 1.8, braucht: 'feedback', text: 'Fragen und gute Antworten' },
  bild: { name: 'Bilder', kauf: 1.6, braucht: 'bildmodell', text: 'Fotos, Skizzen, Diagramme' }, ton: { name: 'Ton', kauf: 1.8, braucht: 'tonmodell', text: 'Sprache und Musik' }, video: { name: 'Videos', kauf: 2.4, braucht: 'videomodell', text: 'Filme und Aufnahmen' }, fach: { name: 'Fachwissen', kauf: 2.6, braucht: 'fachdaten', text: 'Medizin, Recht, Technik' },
};
/* ---------- Modellarten ----------
   Jedes Modell hat genau eine Art mit drei Disziplinen. Abos bündeln dann mehrere Modelle.
   last: Rechenlast je Nutzung, nutz: wie oft Kunden diese Art benutzen, rechnen: Aufwand im Training, ab: ab diesem Weltjahr bauen auch die Computer-Firmen so etwas */
export const ARTEN = {
  chat: { name: 'Sprache', lang: 'Sprachmodell', zusatz: '', text: 'Redet, erklärt und schreibt. Das nutzen fast alle.', felder: ['wissen', 'logik', 'schreiben'], mix: { text: 6, dialog: 2, fach: 1 }, last: 1, nutz: 1, rechnen: 1, ab: 0 },
  code: { name: 'Code', lang: 'Code-Modell', zusatz: 'Code', text: 'Schreibt Programme und findet Fehler. Entwickler zahlen gut.', felder: ['code', 'debug', 'web'], mix: { code: 7, text: 2 }, last: 1.1, nutz: .24, rechnen: 1, ab: .4, braucht: 'codemodell' },
  bild: { name: 'Bild', lang: 'Bildmodell', zusatz: 'Bild', text: 'Malt Bilder und macht Fotos. Kreative lieben es, alle anderen freuen sich.', felder: ['kunst', 'foto', 'schrift'], mix: { bild: 8, text: 1 }, last: 1.4, nutz: .16, rechnen: 1.1, ab: 1.4, braucht: 'bildmodell' },
  ton: { name: 'Ton', lang: 'Tonmodell', zusatz: 'Ton', text: 'Spricht, singt und macht Geräusche.', felder: ['stimme', 'musik', 'klang'], mix: { ton: 8, text: 1 }, last: 1.2, nutz: .15, rechnen: 1, ab: 2.8, braucht: 'tonmodell' },
  video: { name: 'Video', lang: 'Videomodell', zusatz: 'Film', text: 'Dreht kurze Filme. Braucht viel Rechenleistung, bringt viel Geld.', felder: ['szene', 'bewegung', 'dauer'], mix: { video: 7, bild: 2 }, last: 2.4, nutz: .16, rechnen: 1.5, ab: 4.6, braucht: 'videomodell' },
  agent: { name: 'Agent', lang: 'Agent', zusatz: 'Agent', text: 'Erledigt Aufgaben ganz allein. Firmen sind begeistert.', felder: ['planen', 'werkzeug', 'ausdauer'], mix: { dialog: 3, code: 3, text: 2, fach: 2 }, last: 1.6, nutz: .26, rechnen: 1.2, ab: 6, braucht: 'agenten' },
};
/* Disziplinen: darin misst man sich */
export const FELDER = { wissen: 'Wissen', logik: 'Logik', schreiben: 'Schreiben', code: 'Programmieren', debug: 'Fehler finden', web: 'Apps und Seiten', kunst: 'Kunst', foto: 'Fotos', schrift: 'Schrift im Bild', stimme: 'Stimmen', musik: 'Musik', klang: 'Geräusche', szene: 'Szenen', bewegung: 'Bewegung', dauer: 'Lange Clips', planen: 'Planen', werkzeug: 'Werkzeuge nutzen', ausdauer: 'Dranbleiben' };
export const FELDART = Object.fromEntries(Object.entries(ARTEN).flatMap(([a, A]) => A.felder.map(f => [f, a])));
/* Charakter-Regler 0..10: links / rechts */
export const REGLER = { tiefe: ['Schnell', 'Gründlich'], ton: ['Sachlich', 'Locker'], freiheit: ['Vorsichtig', 'Frei'], ideen: ['Genau', 'Einfallsreich'] };
/* ---------- Kundengruppen ---------- */
// will: was die Gruppe unbedingt braucht (zusammen 1), mag: worüber sie sich außerdem freut, in Punkten
export const GRUPPEN = {
  alltag: { name: 'Alltag', ab: 0, anspruch: .7, spar: 1.1, leute: [.35, 420], will: { wissen: .4, schreiben: .45, logik: .15 }, mag: { bild: 30, ton: 20 }, ideal: { tiefe: 3, ton: 8, freiheit: 5, ideen: 6 }, preis: 9, sicher: .5, text: 'Fragen, Rezepte, Reisepläne' },
  schule: { name: 'Schule und Uni', ab: 0, anspruch: .5, spar: 1.25, leute: [.18, 160], will: { wissen: .45, logik: .3, schreiben: .25 }, mag: { bild: 16, code: 14 }, ideal: { tiefe: 7, ton: 6, freiheit: 2, ideen: 4 }, preis: 6, sicher: 1, text: 'Lernen, Hausaufgaben, Referate' },
  entwickler: { name: 'Entwickler', ab: .5, anspruch: 1.3, spar: .9, leute: [.05, 38], will: { code: .5, debug: .3, web: .2 }, mag: { chat: 24, agent: 44 }, ideal: { tiefe: 8, ton: 2, freiheit: 7, ideen: 3 }, preis: 22, sicher: .3, text: 'Programme schreiben und prüfen' },
  kreative: { name: 'Kreative', ab: 1.2, anspruch: 1, spar: 1, leute: [.06, 80], will: { kunst: .5, foto: .3, schrift: .2 }, mag: { ton: 26, video: 40, chat: 14 }, ideal: { tiefe: 5, ton: 7, freiheit: 8, ideen: 10 }, preis: 18, sicher: .2, text: 'Bilder, Plakate, Bücher' },
  firmen: { name: 'Firmen', ab: 2, anspruch: 1.6, spar: .75, leute: [.03, 120], will: { schreiben: .35, wissen: .3, logik: .35 }, mag: { agent: 46, code: 20, bild: 14 }, ideal: { tiefe: 7, ton: 1, freiheit: 3, ideen: 3 }, preis: 34, sicher: .9, text: 'Büroarbeit, Kundenbriefe, Berichte' },
  musiker: { name: 'Musik und Podcasts', ab: 3, anspruch: 1, spar: 1, leute: [.03, 34], will: { musik: .45, stimme: .35, klang: .2 }, mag: { chat: 12, video: 16, bild: 12 }, ideal: { tiefe: 4, ton: 9, freiheit: 7, ideen: 9 }, preis: 17, sicher: .2, text: 'Lieder, Hörbücher, Sprecher' },
  spiele: { name: 'Spielestudios', ab: 4, anspruch: 1.3, spar: .85, leute: [.02, 30], will: { kunst: .35, schreiben: .25, klang: .15, code: .25 }, mag: { video: 24 }, ideal: { tiefe: 4, ton: 9, freiheit: 9, ideen: 9 }, preis: 30, sicher: .1, text: 'Figuren, Welten, Dialoge' },
  film: { name: 'Film und Werbung', ab: 5, anspruch: 1.4, spar: .8, leute: [.015, 26], will: { szene: .45, bewegung: .3, dauer: .25 }, mag: { ton: 34, bild: 26 }, ideal: { tiefe: 7, ton: 6, freiheit: 7, ideen: 9 }, preis: 48, sicher: .4, text: 'Clips, Trailer, Werbespots' },
  medizin: { name: 'Kliniken', ab: 7, anspruch: 1.5, spar: .6, leute: [.01, 26], will: { wissen: .55, logik: .45 }, mag: { bild: 34, agent: 18 }, ideal: { tiefe: 10, ton: 1, freiheit: 0, ideen: 0 }, preis: 70, sicher: 1.6, text: 'Befunde lesen, Akten ordnen' },
  staat: { name: 'Behörden', ab: 10, anspruch: 1.4, spar: .7, leute: [.02, 60], will: { wissen: .3, schreiben: .4, logik: .3 }, mag: { agent: 36, ton: 16 }, ideal: { tiefe: 8, ton: 0, freiheit: 1, ideen: 1 }, preis: 48, sicher: 1.4, text: 'Anträge, Auskunft, Übersetzung' },
  roboter: { name: 'Robotik', ab: 13, anspruch: 1.5, spar: .7, leute: [.01, 80], will: { planen: .4, werkzeug: .3, ausdauer: .3 }, mag: { video: 40, chat: 16 }, ideal: { tiefe: 2, ton: 3, freiheit: 3, ideen: 2 }, preis: 85, sicher: 1.3, text: 'Fabriken, Lager, Lieferdienste' },
};

/* ---------- Techniken, die man ins Modell einbaut ---------- */
// fuer: nur für diese Modellarten, ohne Angabe für alle
export const TECHNIK = {
  aufmerksamkeit: { name: 'Transformer', punkte: 45, rechnen: 1.05, text: 'Das Modell achtet auf das Wichtige.' },
  vortraining: { name: 'Großes Vortraining', punkte: 40, rechnen: 1.15, text: 'Erst alles ansehen, dann üben.' },
  feedback: { name: 'Menschliches Feedback', punkte: 40, arbeit: 1.15, felder: { schreiben: 25, kunst: 20, stimme: 20 }, sicher: 6, text: 'Menschen bewerten Ergebnisse, das Modell lernt daraus.' },
  selbsttest: { name: 'Probelauf', fuer: ['code'], punkte: 35, felder: { debug: 60, code: 20 }, last: 1.1, text: 'Startet seine Programme selbst und repariert, was nicht läuft.' },
  diffusion: { name: 'Diffusion', fuer: ['bild', 'video'], punkte: 45, felder: { kunst: 25, foto: 45, szene: 30 }, text: 'Holt das Bild Schritt für Schritt aus dem Rauschen.' },
  gehoer: { name: 'Gutes Gehör', fuer: ['ton'], punkte: 40, felder: { stimme: 45, klang: 30 }, text: 'Hört Betonung, Atem und Raumklang.' },
  drehbuch: { name: 'Drehbuch', fuer: ['video'], punkte: 40, felder: { dauer: 65, szene: 30 }, text: 'Plant den Film erst durch. Figuren sehen dann immer gleich aus.' },
  kontext: { name: 'Langer Kontext', fuer: ['chat', 'code', 'agent'], punkte: 25, last: 1.12, felder: { wissen: 25, code: 20, ausdauer: 25 }, text: 'Merkt sich ganze Bücher auf einmal.' },
  sparsam: { name: 'Sparsames Rechnen', punkte: 0, last: .68, text: 'Antworten kosten ein Drittel weniger Rechenleistung.' },
  experten: { name: 'Expertenmischung', punkte: 45, last: .8, arbeit: 1.1, text: 'Viele kleine Experten statt eines großen Gehirns.' },
  denken: { name: 'Erst denken', fuer: ['chat', 'code', 'agent'], punkte: 35, last: 1.35, felder: { logik: 70, debug: 35, planen: 40 }, text: 'Überlegt sich Zwischenschritte.' },
  werkzeuge: { name: 'Werkzeuge', fuer: ['chat', 'code', 'agent'], punkte: 25, felder: { werkzeug: 60, wissen: 20, web: 20 }, arbeit: 1.1, text: 'Kann suchen, rechnen und Programme starten.' },
  verfassung: { name: 'Feste Werte', punkte: 5, sicher: 14, text: 'Das Modell prüft sich an klaren Regeln.' },
  mehrsinn: { name: 'Alle Sinne', punkte: 30, felder: { schrift: 40, wissen: 15, bewegung: 25 }, team: 1, rechnen: 1.1, text: 'Arbeitet mit deinen anderen Modellen zusammen. Abos mit mehreren Arten gefallen den Kunden besser.' },
  gedaechtnis: { name: 'Langzeitgedächtnis', fuer: ['chat', 'agent', 'code'], punkte: 30, felder: { schreiben: 25, ausdauer: 30 }, treue: .12, text: 'Kennt seine Nutzer. Kunden bleiben länger.' },
  selbstpruefung: { name: 'Selbstprüfung', punkte: 30, fehler: .6, last: 1.1, text: 'Findet eigene Fehler, 40 % weniger Fehler.' },
  destillation: { name: 'Destillation', punkte: 10, last: .6, text: 'Presst Wissen in weniger Platz.' },
  weltmodell: { name: 'Weltmodell', punkte: 60, felder: { bewegung: 70, szene: 40, planen: 50, logik: 25, foto: 30 }, rechnen: 1.2, text: 'Versteht, wie die Welt funktioniert.' },
  einblick: { name: 'Gläsernes Modell', punkte: 15, sicher: 18, fehler: .8, text: 'Du siehst, was das Modell denkt.' },
  schwarm: { name: 'Schwarm', fuer: ['agent', 'code', 'chat'], punkte: 50, felder: { ausdauer: 80, planen: 60, web: 45 }, last: 1.3, text: 'Viele Kopien arbeiten zusammen.' },
  lernen: { name: 'Lernt ständig weiter', punkte: 70, rechnen: 1.1, treue: .1, text: 'Wird jeden Tag ein bisschen besser.' },
  neugier: { name: 'Gründliche Recherche', punkte: 80, felder: { wissen: 40, logik: 40, kunst: 30 }, text: 'Sucht stundenlang nach Quellen und vergleicht sie.' },
  gefuehl: { name: 'Feingefühl', punkte: 50, felder: { schreiben: 70, stimme: 60, musik: 50, szene: 25 }, sicher: 6, text: 'Merkt, wie es dir geht.' },
  bewusst: { name: 'Forschungshelfer', fuer: ['chat', 'code', 'agent'], punkte: 110, rechnen: 1.3, sicher: 6, text: 'Plant kleine Versuche und wertet sie aus.' },
};

/* ---------- Nachtraining: Übungen nach dem großen Training ----------
   Jede Übung kostet Rechenzeit (Anteil am großen Training) und einen Platz im Lehrplan. Wiederholt man sie, bringt sie weniger.
   alle: Punkte in jeder Disziplin, felder: nur dort, wahl: man sucht sich eine Disziplin aus (sonst: was die anderen verlieren),
   sicher: Sicherheit, passt: wie weit der Charakter zur Kundengruppe rückt, fehler und last: Faktoren */
export const LEHREN = {
  beispiele: { name: 'Gute Beispiele', text: 'Schaut sich tausende richtig gute Lösungen an.', alle: 13, rechnen: .07 },
  ueben: { name: 'Gezielt üben', text: 'Eine Disziplin, immer wieder. Die anderen rosten ein bisschen ein.', wahl: 34, sonst: -5, rechnen: .08 },
  manieren: { name: 'Manieren', text: 'Lernt, freundlich zu bleiben und bei Unsinn Nein zu sagen.', alle: 2, sicher: 8, passt: .22, rechnen: .04 },
  bewertung: { name: 'Menschen bewerten', braucht: 'feedback', text: 'Leute vergleichen zwei Antworten, das Modell merkt sich die bessere.', felder: { schreiben: 26, web: 22, kunst: 20, stimme: 24, szene: 18, planen: 12 }, passt: .3, rechnen: .07 },
  geschmack: { name: 'Geschmacksfragen', braucht: 'geschmack', arten: ['bild', 'ton', 'video'], text: 'Künstler sagen, was schön ist und was nur bunt.', felder: { kunst: 36, foto: 14, musik: 36, klang: 14, szene: 30, bewegung: 16 }, rechnen: .08 },
  langtext: { name: 'Lange Texte', braucht: 'kontext', arten: ['chat', 'code', 'agent'], text: 'Liest ganze Bücher und findet am Ende noch den Anfang.', felder: { wissen: 24, web: 24, ausdauer: 30 }, last: 1.03, rechnen: .09 },
  fakten: { name: 'Fakten prüfen', braucht: 'fachdaten', text: 'Schlägt nach, bevor es etwas behauptet. Ein Viertel weniger Fehler.', felder: { wissen: 26, debug: 12, schrift: 24 }, fehler: .75, rechnen: .07 },
  tempo: { name: 'Schneller antworten', braucht: 'sparsam', text: 'Braucht danach ein Siebtel weniger Rechenleistung je Kunde.', alle: -4, last: .86, rechnen: .06 },
  nachdenken: { name: 'Länger nachdenken', braucht: 'denken', arten: ['chat', 'code', 'agent'], text: 'Übt, schwere Aufgaben in Schritte zu zerlegen.', felder: { logik: 38, debug: 28, planen: 30 }, last: 1.06, rechnen: .11 },
  belohnung: { name: 'Lernen mit Belohnung', braucht: 'belohnung', text: 'Probiert tausend Wege aus und merkt sich die, die funktionieren.', alle: 22, rechnen: .16 },
  abwehr: { name: 'Angriffe abwehren', braucht: 'angriff', text: 'Dein Angriffsteam versucht es auszutricksen. Danach klappt das kaum noch.', sicher: 12, fehler: .9, rechnen: .06 },
  lehrer: { name: 'Vom Großen lernen', braucht: 'destillation', text: 'Dein größtes Modell erklärt ihm alles. Hilft vor allem kleinen Modellen.', lehrer: 1, alle: 10, last: .93, rechnen: .1 },
  welten: { name: 'Übungswelten', braucht: 'uebungswelten', arten: ['code', 'agent', 'video', 'bild'], text: 'Klickt sich durch nachgebaute Programme, bis alles sitzt.', felder: { werkzeug: 40, planen: 26, web: 36, code: 18, bewegung: 34, foto: 24 }, rechnen: .15 },
  selbst: { name: 'Modelle unterrichten Modelle', braucht: 'selbstspiel', text: 'Zwei Kopien stellen sich gegenseitig immer schwerere Aufgaben.', alle: 27, rechnen: .2 },
  aufTests: { name: 'Für die Tests lernen', braucht: 'lernrate', text: 'Übt genau die Aufgaben aus den bekannten Tests. Die Ergebnisse sehen toll aus, im Alltag hilft es nicht. Fliegt es auf, glaubt dir erst mal keiner mehr.', test: 62, rechnen: .04 },
  versuche: { name: 'Eigene Versuche', braucht: 'bewusst', text: 'Plant selbst, was es als Nächstes üben sollte.', alle: 32, rechnen: .24 },
};
export const LEHRSTUFE = [1, .66, .44, .3, .2, .14, .1]; // so viel bringt die nächste Wiederholung

/* ---------- Forschungsbaum ---------- */
// [id, Name, Zweig, Stufe, Voraussetzungen, Wirkung, Text]
export const ZWEIGE = { modell: 'Modelle', training: 'Training', daten: 'Daten', technik: 'Technik', produkt: 'Produkt', sicher: 'Sicherheit', firma: 'Firma' };
const FT = [
  ['aufmerksamkeit', 'Transformer', 'modell', 1, [], { technik: 'aufmerksamkeit' }, 'Die Bauart, mit der alles anfing.'],
  ['groesse1', 'Größere Netze', 'modell', 1, [], { groesse: 5 }, 'Modelle bis 5 Milliarden Parameter.'],
  ['codemodell', 'Code-Modelle', 'modell', 2, ['aufmerksamkeit'], { art: 'code' }, 'Neue Modellart: Deine KI lernt programmieren.'],
  ['groesse2', 'Verteiltes Netz', 'modell', 2, ['groesse1'], { groesse: 14 }, 'Modelle bis 14 Milliarden Parameter.'],
  ['bildmodell', 'Bild-Modelle', 'modell', 2, ['aufmerksamkeit'], { art: 'bild' }, 'Neue Modellart: Deine KI lernt malen.'],
  ['selbsttest', 'Probelauf', 'modell', 3, ['codemodell'], { technik: 'selbsttest' }, 'Code-Modelle testen ihre Programme selbst.'],
  ['diffusion', 'Diffusion', 'modell', 3, ['bildmodell'], { technik: 'diffusion' }, 'Viel schönere Bilder und Filme.'],
  ['groesse3', 'Parallele Schichten', 'modell', 3, ['groesse2'], { groesse: 40 }, 'Modelle bis 40 Milliarden Parameter.'],
  ['tonmodell', 'Ton-Modelle', 'modell', 3, ['bildmodell'], { art: 'ton' }, 'Neue Modellart: Deine KI lernt sprechen und komponieren.'],
  ['gehoer', 'Gutes Gehör', 'modell', 4, ['tonmodell'], { technik: 'gehoer' }, 'Stimmen klingen echt.'],
  ['experten', 'Expertenmischung', 'modell', 4, ['groesse3'], { technik: 'experten' }, 'Viele kleine Experten statt eines großen Gehirns.'],
  ['groesse4', 'Tausend Chips', 'modell', 5, ['experten'], { groesse: 120 }, 'Modelle bis 120 Milliarden Parameter.'],
  ['videomodell', 'Video-Modelle', 'modell', 5, ['diffusion', 'tonmodell'], { art: 'video' }, 'Neue Modellart: Deine KI dreht Filme.'],
  ['mehrsinn', 'Alle Sinne', 'modell', 6, ['gehoer', 'diffusion'], { technik: 'mehrsinn' }, 'Deine Modelle arbeiten zusammen. Abos mit mehreren Arten werden beliebter.'],
  ['drehbuch', 'Drehbuch', 'modell', 6, ['videomodell'], { technik: 'drehbuch' }, 'Längere Filme mit rotem Faden.'],
  ['agenten', 'Agenten', 'modell', 6, ['werkzeuge', 'groesse4'], { art: 'agent' }, 'Neue Modellart: Deine KI erledigt Aufgaben allein.'],
  ['groesse5', 'Zehntausend Chips', 'modell', 7, ['groesse4'], { groesse: 500 }, 'Modelle bis 500 Milliarden Parameter.'],
  ['weltmodell', 'Weltmodell', 'modell', 7, ['videomodell'], { technik: 'weltmodell' }, 'Versteht, wie die Welt funktioniert.'],
  ['schwarm', 'Schwarm', 'modell', 8, ['agenten', 'groesse5'], { technik: 'schwarm' }, 'Viele Kopien arbeiten zusammen.'],
  ['groesse6', 'Billionen-Netze', 'modell', 8, ['groesse5'], { groesse: 2200 }, 'Modelle bis 2.200 Milliarden Parameter.'],
  ['neugier', 'Gründliche Recherche', 'modell', 9, ['schwarm', 'weltmodell'], { technik: 'neugier' }, 'Sucht stundenlang nach Quellen und vergleicht sie.'],
  ['groesse7', 'Hunderttausend Chips', 'modell', 9, ['groesse6'], { groesse: 10000 }, 'Modelle bis 10.000 Milliarden Parameter.'],
  ['bewusst', 'Forschungshelfer', 'modell', 10, ['neugier', 'gefuehl', 'einblick'], { technik: 'bewusst', lehre: 'versuche' }, 'Plant kleine Versuche und wertet sie aus. Neue Übung: Eigene Versuche.'],

  ['vortraining', 'Großes Vortraining', 'training', 1, ['aufmerksamkeit'], { technik: 'vortraining' }, 'Erst alles lesen, dann üben.'],
  ['lernrate', 'Kluge Lernrate', 'training', 2, ['vortraining'], { absturz: .7, alg: 15 }, 'Training stürzt seltener ab. Alle Modelle +15 Punkte.'],
  ['feedback', 'Menschliches Feedback', 'training', 2, ['vortraining'], { technik: 'feedback' }, 'Menschen bewerten Antworten. Neue Datenart: Gespräche.'],
  ['nachtraining', 'Weitertrainieren', 'training', 2, ['vortraining'], { weiter: 1, lehrplatz: 1 }, 'Neue Modelle können auf alten aufbauen, das spart viel Rechenzeit. Dazu eine Übung mehr im Nachtraining.'],
  ['kontext', 'Langer Kontext', 'training', 3, ['feedback'], { technik: 'kontext' }, 'Merkt sich ganze Bücher.'],
  ['lehrplan', 'Lehrplan', 'training', 3, ['nachtraining'], { lehrplatz: 1 }, 'Jedes Modell schafft im Nachtraining eine Übung mehr.'],
  ['sicherung', 'Zwischenstände', 'training', 3, ['lernrate'], { absturz: .5, alg: 15 }, 'Abstürze kosten kaum noch Zeit. Alle Modelle +15 Punkte.'],
  ['sparsam', 'Sparsames Rechnen', 'training', 4, ['kontext'], { technik: 'sparsam' }, 'Antworten werden viel billiger.'],
  ['denken', 'Erst denken, dann reden', 'training', 5, ['kontext', 'sicherung'], { technik: 'denken' }, 'Stark in Logik und Code.'],
  ['geschmack', 'Geschmacksfragen', 'training', 4, ['feedback', 'lehrplan'], { lehre: 'geschmack' }, 'Neue Übung: Künstler bewerten Bilder, Lieder und Filme.'],
  ['belohnung', 'Lernen mit Belohnung', 'training', 5, ['lehrplan', 'kontext'], { lehre: 'belohnung', lehrplatz: 1 }, 'Neue Übung: ausprobieren und belohnt werden. Dazu eine Übung mehr.'],
  ['mischgenau', 'Gemischte Genauigkeit', 'training', 4, ['sicherung'], { trainTempo: .2 }, 'Training läuft 20 % schneller.'],
  ['destillation', 'Destillation', 'training', 6, ['sparsam', 'nachtraining'], { technik: 'destillation' }, 'Großes Wissen in kleinen Modellen.'],
  ['optimierer', 'Neuer Optimierer', 'training', 6, ['mischgenau'], { trainTempo: .25, alg: 25 }, 'Training 25 % schneller, alle Modelle +25 Punkte.'],
  ['uebungswelten', 'Übungswelten', 'training', 7, ['belohnung', 'werkzeuge'], { lehre: 'welten', lehrplatz: 1 }, 'Neue Übung: nachgebaute Programme und Webseiten zum Ausprobieren. Dazu eine Übung mehr.'],
  ['selbstspiel', 'Selbstspiel', 'training', 7, ['denken', 'optimierer'], { alg: 40, lehre: 'selbst' }, 'Alle Modelle +40 Punkte. Neue Übung: Modelle unterrichten Modelle.'],
  ['lernen', 'Ständiges Lernen', 'training', 8, ['selbstspiel', 'gedaechtnis'], { technik: 'lernen', lehrplatz: 2 }, 'Das Modell lernt nach dem Start weiter. Zwei Übungen mehr.'],
  ['autotrain', 'Automatische Einstellungen', 'training', 9, ['lernen', 'uebungswelten'], { trainTempo: .5, alg: 60, lehrplatz: 2 }, 'Training 50 % schneller, alle Modelle +60 Punkte, zwei Übungen mehr.'],

  ['netzsammler', 'Netzsammler', 'daten', 1, [], { sammeln: .3 }, 'Daten sammeln geht 30 % schneller.'],
  ['aufraeumen', 'Daten aufräumen', 'daten', 2, ['netzsammler'], { putzen: 1 }, 'Deine Datenleute können Daten säubern.'],
  ['lizenzen', 'Datenlizenzen', 'daten', 3, ['aufraeumen'], { datenrabatt: .25 }, 'Datenpakete 25 % billiger, weniger Ärger mit Verlagen.'],
  ['fachdaten', 'Fachwissen', 'daten', 4, ['lizenzen'], { }, 'Neue Datenart für Kliniken, Behörden und Firmen.'],
  ['doppelte', 'Doppelte finden', 'daten', 4, ['aufraeumen'], { alg: 20, sammeln: .25 }, 'Sammeln 25 % schneller, alle Modelle +20 Punkte.'],
  ['synthetisch', 'Künstliche Daten', 'daten', 6, ['doppelte', 'feedback'], { synthetik: 1 }, 'Deine beste KI schreibt selbst Trainingsdaten. Bringt täglich Daten.'],
  ['nutzerdaten', 'Lernen von Nutzern', 'daten', 5, ['fachdaten'], { nutzerlernen: 1 }, 'Mit Erlaubnis lernst du aus Gesprächen mit Kunden.'],
  ['welttext', 'Weltbibliothek', 'daten', 7, ['synthetisch'], { sammeln: .6, qualitaet: 6 }, 'Sammeln 60 % schneller, bessere Qualität.'],
  ['sinnesdaten', 'Sensordaten', 'daten', 8, ['welttext', 'robotik'], { sammeln: .8, alg: 30 }, 'Roboter sammeln Daten in der echten Welt.'],
  ['traumdaten', 'Simulierte Welten', 'daten', 9, ['sinnesdaten'], { synthetik: 3, qualitaet: 8 }, 'Übungsdaten aus selbst gebauten Spielwelten.'],

  ['rack2', 'Envidia V100', 'technik', 2, [], { rack: 2 }, 'Echte Rechenkarten statt Spiele-Grafikkarten: doppelt so schnell.'],
  ['strom1', 'Eigener Trafo', 'technik', 2, [], { }, 'Schaltet den Stromanschluss mit 260 kW frei.'],
  ['rack3', 'Envidia A100', 'technik', 3, ['rack2'], { rack: 3 }, 'Chips nur für KI.'],
  ['strom2', 'Umspannstation', 'technik', 4, ['strom1'], { }, 'Schaltet den Stromanschluss mit 700 kW frei.'],
  ['fluessig', 'Flüssigkühlung', 'technik', 4, ['rack3'], { }, 'Neues Möbel: kühlt viel mehr auf weniger Platz.'],
  ['rechenhalle', 'Eigene Rechenhalle', 'technik', 4, ['rack3', 'strom1'], { standorte: 1, halle: 1 }, 'Ein Standort mehr, und du kannst irgendwo auf der Welt eine ganze Halle nur für Server bauen.'],
  ['rack4', 'Envidia H100', 'technik', 4, ['rack3'], { rack: 4 }, 'Noch einmal doppelt so schnell.'],
  ['leitstand', 'Videowand', 'technik', 4, ['rack3'], { }, 'Neues Möbel: große Anzeige für den ganzen Raum.'],
  ['rack5', 'Envidia NVL72', 'technik', 5, ['rack4'], { rack: 5 }, '72 Chips in einem Schrank, die wie ein einziger rechnen.'],
  ['solar', 'Solarpark', 'technik', 5, ['strom2'], { }, 'Sauberer Strom, 1.500 kW. Gut für den Ruf.'],
  ['eigenchip', 'Envidia Rubin', 'technik', 6, ['rack5', 'fluessig'], { rack: 6 }, 'Dieselbe Idee, doppelt so schnell und besser gekühlt.'],
  ['wind', 'Windpark', 'technik', 6, ['solar'], { }, 'Sauberer Strom, 3.200 kW.'],
  ['robotik', 'Testroboter', 'technik', 6, ['leitstand'], { }, 'Neues Möbel fürs Prüflabor.'],
  ['rack7', 'Eigener Chip F1', 'technik', 7, ['eigenchip'], { rack: 7 }, 'Dein erster selbst entworfener Chip, gebaut nur für deine Modelle.'],
  ['tauch', 'Tauchkühlung', 'technik', 7, ['eigenchip'], { }, 'Neues Möbel: Chips baden in Öl.'],
  ['licht', 'Eigener Chip F2', 'technik', 8, ['rack7'], { rack: 8 }, 'Glasfaser statt Kupfer zwischen den Chips. Viel weniger Wartezeit.'],
  ['fusion', 'Wasserkraftwerk', 'technik', 8, ['wind'], { }, 'Ein eigenes Kraftwerk am Fluss: 12.000 kW, Tag und Nacht.'],
  ['licht2', 'Eigener Chip F3', 'technik', 9, ['licht'], { rack: 9 }, 'Speicher und Rechenwerk liegen jetzt übereinander.'],
  ['quanten', 'Eigener Chip F4', 'technik', 10, ['licht2', 'fusion'], { rack: 10 }, 'Der schnellste KI-Chip, den es heute gibt.'],

  ['abos', 'Abos', 'produkt', 1, [], { abos: 2 }, 'Verkaufe deine Modelle: Du kannst zwei Pläne anbieten.'],
  ['app', 'Handy-App', 'produkt', 2, ['abos'], { extra: 'app' }, 'Extra für Pläne: App fürs Handy.'],
  ['api', 'Schnittstelle', 'produkt', 3, ['app'], { api: 1 }, 'Entwickler bezahlen pro Anfrage.'],
  ['dateien', 'Dateien lesen', 'produkt', 3, ['app'], { extra: 'dateien' }, 'Extra für Pläne: Dokumente hochladen.'],
  ['grosskunden', 'Großkunden', 'produkt', 4, ['api'], { grosskunden: 1 }, 'Große Firmen und Ämter fragen bei dir an.'],
  ['suche', 'Websuche', 'produkt', 4, ['dateien'], { extra: 'suche', abos: 3 }, 'Extra für Pläne: sucht im Netz. Drei Pläne möglich.'],
  ['sprache', 'Sprachmodus', 'produkt', 5, ['suche', 'tonmodell'], { extra: 'sprache' }, 'Extra für Pläne: einfach losreden.'],
  ['werkzeuge', 'Werkzeuge', 'produkt', 5, ['suche', 'api'], { technik: 'werkzeuge' }, 'Deine KI darf Programme benutzen.'],
  ['gedaechtnis', 'Langzeitgedächtnis', 'produkt', 6, ['werkzeuge'], { technik: 'gedaechtnis' }, 'Deine KI kennt ihre Nutzer.'],
  ['familie', 'Familienplan', 'produkt', 6, ['sprache'], { extra: 'familie', abos: 4 }, 'Extra: mehrere Leute pro Abo. Vier Pläne möglich.'],
  ['laden', 'KI-Laden', 'produkt', 7, ['gedaechtnis'], { extra: 'laden' }, 'Extra: Nutzer bauen eigene Helfer und teilen sie.'],
  ['geraet', 'Eigenes Gerät', 'produkt', 8, ['laden', 'sprache'], { extra: 'geraet', abos: 5 }, 'Extra: ein kleiner KI-Begleiter für die Tasche. Fünf Pläne möglich.'],
  ['gefuehl', 'Feingefühl', 'produkt', 9, ['geraet'], { technik: 'gefuehl' }, 'Deine KI merkt, wie es dir geht.'],

  ['prueflabor', 'Prüflabor', 'sicher', 1, [], { raum: 'test' }, 'Neuer Raum: findet Fehler vor dem Start.'],
  ['umfragen', 'Kundenstudien', 'sicher', 2, ['prueflabor'], { studien: 1 }, 'Das Labor findet heraus, was Kundengruppen mögen.'],
  ['filter', 'Schutzfilter', 'sicher', 3, ['umfragen'], { sicherPlus: 6 }, 'Alle Modelle sind sicherer.'],
  ['verfassung', 'Feste Werte', 'sicher', 4, ['filter', 'feedback'], { technik: 'verfassung' }, 'Klare Regeln, an die sich das Modell hält.'],
  ['angriff', 'Angriffsteam', 'sicher', 5, ['verfassung'], { testTempo: .3, sicherPlus: 5 }, 'Prüfen geht 30 % schneller.'],
  ['selbstpruefung', 'Selbstprüfung', 'sicher', 6, ['angriff', 'denken'], { technik: 'selbstpruefung' }, 'Das Modell findet eigene Fehler.'],
  ['siegel', 'Prüfsiegel', 'sicher', 7, ['angriff'], { vertrauenPlus: 8, sicherPlus: 6 }, 'Kunden vertrauen dir mehr.'],
  ['einblick', 'Gläsernes Modell', 'sicher', 8, ['selbstpruefung', 'siegel'], { technik: 'einblick' }, 'Du siehst, was das Modell denkt.'],
  ['schalter', 'Unabhängige Prüfer', 'sicher', 9, ['einblick'], { sicherPlus: 14, vertrauenPlus: 6 }, 'Fachleute von außen testen jedes Modell vor dem Start.'],

  ['personal', 'Stellenanzeigen', 'firma', 1, [], { bewerber: 2 }, 'Mehr und bessere Bewerbungen.'],
  ['marketing', 'Marketing', 'firma', 1, ['abos'], { raum: 'marketing' }, 'Neuer Raum: macht deine Modelle bekannt.'],
  ['support', 'Kundendienst', 'firma', 2, ['abos'], { raum: 'support' }, 'Neuer Raum: hilft deinen Kunden.'],
  ['ergonomie', 'Gute Arbeitsplätze', 'firma', 2, ['personal'], { }, 'Neues Möbel: Profi-Schreibtisch.'],
  ['schulung', 'Schulungen', 'firma', 3, ['ergonomie'], { raum: 'schulung' }, 'Neuer Raum: Mitarbeiter lernen in Kursen.'],
  ['investoren', 'Investoren', 'firma', 3, ['marketing'], { investoren: 1 }, 'Verkaufe Anteile gegen viel Geld.'],
  ['beteiligung', 'Beteiligungen', 'firma', 4, ['investoren'], { beteiligung: 1 }, 'Kauf Anteile an Computer-Firmen und verdien jeden Monat mit.'],
  ['ausland', 'Büro im Ausland', 'firma', 4, ['support', 'personal'], { standorte: 2 }, 'Zwei Standorte in der Welt. Jedes Büro öffnet dir einen neuen Markt.'],
  ['werbung2', 'Große Kampagnen', 'firma', 4, ['investoren'], { kampagne: 2 }, 'Plakate und Fernsehwerbung.'],
  ['kultur', 'Firmenkultur', 'firma', 5, ['schulung'], { launePlus: 6 }, 'Alle haben bessere Laune.'],
  ['unis', 'Partner-Universitäten', 'firma', 5, ['investoren', 'support'], { unis: 1 }, 'Bezahl Labore in aller Welt, damit sie für dich mitforschen. Wie viel, stellst du unter Forschung ein.'],
  ['weltfirma', 'Weltfirma', 'firma', 5, ['ausland'], { standorte: 4 }, 'Vier Standorte mehr.'],
  ['uebernahme', 'Übernahmen', 'firma', 6, ['beteiligung', 'werbung2'], { mehrheiten: 3 }, 'Du darfst mehr als die Hälfte einer Firma besitzen, bei bis zu drei Firmen. Dann gehört sie dir.'],
  ['kopfjagd', 'Talentsuche', 'firma', 5, ['schulung', 'investoren'], { bewerber: 4 }, 'Spitzenleute bewerben sich bei dir.'],
  ['assistenz', 'KI im eigenen Haus', 'firma', 6, ['kultur'], { arbeitPlus: .1 }, 'Alle 10 % schneller. Neues Möbel: Leitplatz.'],
  ['werbung3', 'Weltweite Kampagnen', 'firma', 7, ['werbung2', 'kopfjagd'], { kampagne: 3 }, 'Dein Name überall.'],
  ['gruppe', 'Firmengruppe', 'firma', 9, ['uebernahme', 'konzern'], { mehrheiten: 3 }, 'Bis zu sechs Firmen dürfen dir gehören.'],
  ['konzern', 'Konzern', 'firma', 8, ['weltfirma', 'werbung3'], { standorte: 8 }, 'So viele Standorte, wie du willst.'],
  ['automatik', 'Selbst laufende Firma', 'firma', 8, ['assistenz'], { arbeitPlus: .2 }, 'Alle 20 % schneller.'],
  ['ki_chef', 'KI als Kollegin', 'firma', 9, ['automatik'], { arbeitPlus: .35 }, 'Alle 35 % schneller.'],
];
export const STUFENKOSTEN = [0, 24, 85, 340, 1300, 4600, 12500, 34000, 90000, 215000, 560000];
export const FORSCHUNG = Object.fromEntries(FT.map(([id, name, zweig, stufe, braucht, wirkung, text], i) => [id, { id, name, zweig, stufe, braucht, wirkung, text, kosten: Math.round(STUFENKOSTEN[stufe] * (.86 + (i * 37 % 10) * .031)) }]));

export const EXTRAS = { app: { name: 'Handy-App', wert: 26, arbeit: 60 }, dateien: { name: 'Dateien lesen', wert: 20, last: 0.08, arbeit: 110 }, suche: { name: 'Websuche', wert: 28, last: 0.14, arbeit: 220 }, sprache: { name: 'Sprachmodus', wert: 30, last: 0.22, arbeit: 480 }, familie: { name: 'Familienplan', wert: 22, last: 0.18, arbeit: 700 }, laden: { name: 'KI-Laden', wert: 36, last: 0.1, arbeit: 1600 }, geraet: { name: 'Eigenes Gerät', wert: 46, last: 0.12, arbeit: 4200 } };
export const LIMITS = [{ name: 'Wenig', wert: -30, last: .35 }, { name: 'Normal', wert: 0, last: 1 }, { name: 'Viel', wert: 22, last: 2.1 }, { name: 'Unbegrenzt', wert: 38, last: 3.8 }];

/* ---------- Computer-Firmen ---------- */
/* So stark ist die Spitze der Welt nach j Jahren. Auch der Server rechnet damit. */
export const welttrend = j => 1115 + 215 * Math.pow(Math.max(0, j), .6);
/* linien: weitere Modellreihen neben dem Spitzenmodell [Name, Zusatz hinten, Punkte darunter, ab Weltjahr, Arten, Tage bis zum Nachziehen] */
export const RIVALEN = [
  { id: 'offenai', logo: { z: 'tuer', f: 'kachel', m: 'ohne', c: '#ffffff' }, raeume: 'forschung,entwicklung,rechen,support,marketing,daten', name: 'OffenAI', modell: 'GePeTe', farbe: '#5d7f8c', kraft: 1.0, takt: 34, stil: { alltag: 40, schule: 20, firmen: 10 }, arten: { chat: 5, code: -20, bild: -25, ton: -45, video: -20, agent: -5 }, linien: [['GePeTe', 'Mini', 85, .8, 'chat code bild', 16], ['Grübler', '', 30, 2.2, 'chat code', 30], ['GePeTe', 'Nano', 160, 3, 'chat', 34]], preis: 1, bekannt: 1.0, ab: 0, zeile: 'War zuerst da und will es bleiben.' },
  { id: 'antropisch', logo: { z: 'noten', f: 'kreis', m: 'ohne', c: '#f2e3c6' }, raeume: 'forschung,test,entwicklung,rechen,daten,forschung,support', name: 'Antropisch', modell: 'Hymne', farbe: '#a5644a', kraft: .98, takt: 38, stil: { entwickler: 45, firmen: 30, medizin: 20 }, arten: { chat: 0, code: 30, agent: 20 }, linien: [['Sonate', '', 42, .6, 'chat code agent', 14], ['Fabel', '', 16, 6, 'chat code', 36], ['Strophe', '', 112, 1, 'chat code', 28]], preis: 1.1, bekannt: .7, ab: .6, zeile: 'Legt viel Wert auf Sicherheit und Code.' },
  { id: 'gugel', logo: { z: 'kirschen', f: 'blume', m: 'ohne', c: '#b0413e' }, raeume: 'daten,rechen,forschung,entwicklung,rechen,support', name: 'Gugel', modell: 'Zwilling', farbe: '#d9c9a3', kraft: .97, takt: 42, stil: { schule: 35, alltag: 25, staat: 20 }, arten: { chat: 0, code: -40, bild: -5, ton: -35, video: 15, agent: -25 }, linien: [['Zwilling', 'Blitz', 62, 1.4, 'chat code bild agent', 18], ['Edelstein', '', 145, 2, 'chat', 40]], preis: .9, bekannt: 1.1, ab: 1, zeile: 'Hat die meisten Daten der Welt.' },
  { id: 'lamametall', logo: { z: 'lama', f: 'schild', m: 'halb', c: '#ffffff' }, raeume: 'entwicklung,rechen,marketing,daten,forschung', name: 'Lamametall', modell: 'Lama', farbe: '#7f7a9c', kraft: .92, takt: 40, stil: { entwickler: 20, spiele: 35, alltag: 5 }, arten: { chat: -10, code: -30, ton: -50 }, linien: [['Lama', 'Riese', 20, 5, 'chat code', 44], ['Lama', 'Späher', 70, 3, 'chat', 20]], preis: .3, bekannt: .8, ab: 1.8, zeile: 'Verschenkt seine Modelle fast.' },
  { id: 'mistralwind', logo: { z: 'windrad', f: 'sechseck', m: 'ohne', c: '#ffffff' }, raeume: 'entwicklung,forschung,rechen,daten,entwicklung,forschung,support', name: 'Mistralwind', modell: 'Böe', farbe: '#c9962f', kraft: .9, takt: 36, stil: { firmen: 25, staat: 30 }, arten: { chat: 0, code: -15 }, linien: [['Orkan', '', 18, 3.4, 'chat code', 30], ['Brise', '', 84, 2.5, 'chat', 14]], preis: .7, bekannt: .4, ab: 2.5, zeile: 'Klein, schnell, elegant.' },
  { id: 'tiefsuche', logo: { z: 'helm', f: 'kreis', m: 'ring', c: '#bfe3d0' }, raeume: 'rechen,rechen,forschung,rechen,entwicklung', name: 'TiefSuche', modell: 'Tauchgang', farbe: '#33567c', kraft: .93, takt: 44, stil: { entwickler: 30, roboter: 20 }, arten: { chat: 5, code: 10, agent: -15 }, linien: [['Perle', '', 24, 6, 'chat code', 34], ['Schnorchel', '', 80, 4, 'chat code', 16]], preis: .25, bekannt: .5, ab: 4, zeile: 'Sehr sparsam, sehr schlau.' },
  { id: 'mittagsreise', logo: { z: 'koffer', f: 'raute', m: 'schraeg', c: '#f5c243' }, raeume: 'entwicklung,marketing,rechen,test,daten,entwicklung,marketing', name: 'Mittagsreise', modell: 'Leinwand', farbe: '#7b5b66', kraft: .95, takt: 40, stil: { kreative: 40, spiele: 25 }, arten: { bild: 45, video: -10 }, linien: [['Aquarell', '', 30, 3, 'bild', 30], ['Skizze', '', 78, 1.8, 'bild', 12]], preis: 1, bekannt: .5, ab: 1.6, zeile: 'Malt nur, aber wie!' },
  { id: 'elfenlaut', logo: { z: 'noten', f: 'raute', m: 'ring', c: '#ffffff' }, raeume: 'entwicklung,daten,rechen,forschung,marketing,entwicklung', name: 'Elfenlaut', modell: 'Stimme', farbe: '#3d3a4e', kraft: .93, takt: 42, stil: { musiker: 40, spiele: 10 }, arten: { ton: 50 }, linien: [['Melodie', '', 26, 4, 'ton', 28], ['Flüstern', '', 84, 3, 'ton', 14]], preis: .9, bekannt: .35, ab: 3, zeile: 'Klingt echter als echte Leute.' },
  { id: 'laufsteg', logo: { z: 'stern', f: 'schild', m: 'streifen', c: '#ffffff' }, raeume: 'rechen,entwicklung,rechen,marketing,daten,forschung', name: 'Laufsteg', modell: 'Szene', farbe: '#8a4b5e', kraft: .93, takt: 46, stil: { film: 40, kreative: 10 }, arten: { video: 45, bild: -20 }, linien: [['Szene', 'Turbo', 68, 5, 'video', 18]], preis: 1.2, bekannt: .35, ab: 4.8, zeile: 'Dreht Filme ohne Kamera.' },
];
/* Ist alles erforscht, geht es mit Grundlagenforschung weiter, so lange man will */
export const ENDLOS = { klug: ['Klügere Modelle', '+12 Punkte für alle neuen Modelle'], sparsam: ['Sparsamere Modelle', 'Kunden brauchen 6 % weniger Rechenleistung'], tempo: ['Schnelleres Training', 'Alles trainiert 8 % schneller'] };
/* Firmenanteile: Jede Computer-Firma hat 20 Pakete zu je 5 %. Wem mehr als die Hälfte gehört, der bestimmt mit. */
export const PAKETE = 20, MEHRHEIT = 11;
export const MEDIEN = [{ name: 'Technikblatt', blick: 'punkte' }, { name: 'Die Netzwoche', blick: 'passung' }, { name: 'KI-Kompass', blick: 'neu' }, { name: 'Alltag Digital', blick: 'fehler' }, { name: 'Sicher im Netz', blick: 'sicher' }];

/* ---------- Kampagnen ---------- */
export const KAMPAGNEN = {
  netz: { name: 'Beiträge im Netz', preis: 1500, arbeit: 14, hype: 9, stufe: 1, text: 'Kurze Clips und lustige Beispiele.' }, podcast: { name: 'Podcast-Tour', preis: 6000, arbeit: 30, hype: 16, stufe: 1, text: 'Du erzählst, warum deine KI toll ist.' },
  messe: { name: 'Messestand', preis: 24000, arbeit: 70, hype: 26, stufe: 1, bekannt: .6, text: 'Alle können dein Modell ausprobieren.' }, plakat: { name: 'Plakate in der Stadt', preis: 120000, arbeit: 160, hype: 34, stufe: 2, bekannt: 1.4, text: 'Dein Name an jeder Haltestelle.' },
  tv: { name: 'Fernsehwerbung', preis: 700000, arbeit: 380, hype: 46, stufe: 2, bekannt: 3, text: 'Zur besten Sendezeit.' }, stadion: { name: 'Stadion-Name', preis: 5e6, arbeit: 900, hype: 60, stufe: 3, bekannt: 6, text: 'Ein ganzes Stadion trägt deinen Namen.' }, mond: { name: 'Werbespot im großen Finale', preis: 9e7, arbeit: 3200, hype: 90, stufe: 3, bekannt: 14, text: 'Dreißig Sekunden, und eine Milliarde Leute sehen zu.' },
};
export const KURSE = { grund: { name: 'Grundkurs', preis: 900, tage: 20, plus: 7, bis: 55 }, aufbau: { name: 'Aufbaukurs', preis: 4200, tage: 30, plus: 9, bis: 78 }, meister: { name: 'Meisterkurs', preis: 22000, tage: 45, plus: 10, bis: 100 } };

/* ---------- Aufträge ---------- */
export const AUFTRAEGE = [
  ['Chatbot für eine Bäckerei', 'bauen', 1], ['Briefe sortieren für die Post', 'daten', .9], ['Rezeptsuche für einen Kochblog', 'bauen', 1.1], ['Fotos beschriften für ein Museum', 'daten', 1], ['Schulkalender aufräumen', 'bauen', .8], ['Umfrage auswerten', 'forschen', 1], ['Übersetzer für ein Hotel', 'bauen', 1.3], ['Vogelstimmen ordnen', 'daten', 1.1], ['Spielfigur zum Reden bringen', 'bauen', 1.4], ['Wetterbericht vorlesen lassen', 'bauen', 1.2], ['Lagerbestand vorhersagen', 'forschen', 1.4], ['Kundenfragen für einen Fahrradladen', 'bauen', 1], ['Stadtplan prüfen', 'testen', 1], ['App auf Fehler testen', 'testen', 1.1], ['Werbetext für einen Zoo', 'werben', .9], ['Landkarten einscannen', 'daten', 1.2], ['Bahnansagen schreiben', 'bauen', 1.1], ['Röntgenbilder ordnen', 'daten', 1.6], ['Spam-Filter für einen Verein', 'bauen', 1], ['Sternenbilder erkennen', 'forschen', 1.6],
];

/* ---------- Ereignisse: Entscheidungen ---------- */
// w = Antworten: [Knopf, Wirkung, Folge]. Wirkung wird in kern.js ausgewertet. $ = skaliert mit Firmengröße
export const EREIGNISSE = [
  { id: 'verlag', ab: 1, titel: 'Ein Verlag beschwert sich', text: 'Ein Verlag sagt, seine Bücher stecken in deinen Trainingsdaten.', w: [['Lizenz kaufen', { geld$: -1.2, vertrauen: 4 }, 'Der Verlag ist zufrieden und empfiehlt dich weiter.'], ['Bücher löschen', { datenAnteil: { text: -.12 }, vertrauen: 2 }, 'Du löschst die Bücher. Etwas Text fehlt jetzt.'], ['Abwarten', { chance: [.5, { vertrauen: -8, geld$: -2 }, 'Der Verlag klagt und gewinnt.', {}, 'Die Sache verläuft im Sand.'] }]] },
  { id: 'schulprojekt', ab: .5, titel: 'Eine Schulklasse fragt an', text: 'Eine 6. Klasse möchte deine Firma besuchen.', w: [['Herzlich willkommen', { vertrauen: 3, laune: 4, arbeitTage: -1 }, 'Die Kinder stellen kluge Fragen. Alle haben gute Laune.'], ['Keine Zeit', { vertrauen: -1 }, 'Schade für die Klasse.']] },
  { id: 'influencer', ab: 1, titel: 'Ein bekannter Streamer testet dich', text: 'Er will dein Modell live vor vielen Leuten ausprobieren.', brauchtModell: 1, w: [['Mitmachen', { chance: [.65, { hype: 26 }, 'Der Stream geht durch die Decke!', { hype: -12, vertrauen: -3 }, 'Dein Modell verhaspelt sich live. Peinlich.'] }], ['Lieber nicht', {}, 'Er nimmt das Modell einer anderen Firma.']] },
  { id: 'stromausfall', ab: .8, titel: 'Stromausfall im Viertel', text: 'Deine Server laufen auf Notstrom.', brauchtRacks: 1, w: [['Generator mieten', { geld$: -.6 }, 'Alles läuft weiter.'], ['Abschalten und warten', { trainTage: -4, zufrieden: -4 }, 'Vier Tage Training verloren.']] },
  { id: 'hitze', ab: 1.5, titel: 'Hitzewelle', text: 'Die Kühlung schafft es kaum noch.', brauchtRacks: 1, w: [['Kühlung aufdrehen', { geld$: -.8 }, 'Teuer, aber alles bleibt kühl.'], ['Rechner drosseln', { trainTage: -6 }, 'Das Training dauert länger.']] },
  { id: 'spende', ab: 2, titel: 'Spendenlauf der Stadt', text: 'Die Stadt sucht Unterstützer.', w: [['Großzügig spenden', { geld$: -1.4, vertrauen: 7, hype: 5 }, 'Dein Name steht auf allen Trikots.'], ['Kleine Spende', { geld$: -.3, vertrauen: 2 }, 'Die Stadt sagt danke.'], ['Nichts geben', {}, 'Du sagst höflich ab.']] },
  { id: 'abwerben', ab: 2, titel: 'Kopfjäger am Telefon', text: 'Eine andere Firma will einen deiner besten Leute.', brauchtLeute: 5, w: [['Gehalt erhöhen', { bester: { gehalt: 1.15, laune: 20 } }, 'Er bleibt und freut sich.'], ['Gut zureden', { chance: [.6, { bester: { laune: 5 } }, 'Das hat gereicht.', { besterWeg: 1 }, 'Er verlässt die Firma.'] }]] },
  { id: 'quatsch', ab: 1, titel: 'Deine KI erzählt Quatsch', text: 'Dein Modell behauptet, Pinguine könnten fliegen. Das Netz lacht.', brauchtModell: 1, w: [['Mitlachen', { hype: 12, vertrauen: -2 }, 'Der Witz wird zum Selbstläufer.'], ['Schnell reparieren', { fehler: -.3, arbeitTage: -3 }, 'Der Fehler ist weg.'], ['Leugnen', { vertrauen: -7 }, 'Keiner glaubt dir.']] },
  { id: 'datenleck', ab: 3, titel: 'Datenleck entdeckt', text: 'Ein Prüfer hat eine Lücke gefunden. Noch weiß es niemand.', brauchtModell: 1, w: [['Sofort öffentlich machen', { vertrauen: 3, zufrieden: -4, hype: -4 }, 'Die Kunden schätzen deine Ehrlichkeit.'], ['Still reparieren', { chance: [.55, {}, 'Niemand merkt etwas.', { vertrauen: -16, zufrieden: -10 }, 'Es kommt heraus. Großer Ärger.'] }]] },
  { id: 'gesetz', ab: 4, titel: 'Neues KI-Gesetz', text: 'Alle Firmen müssen ihre Modelle prüfen lassen.', brauchtModell: 1, w: [['Prüfen lassen', { geld$: -1.8, vertrauen: 6 }, 'Du bestehst die Prüfung.'], ['Übergangsfrist nutzen', { chance: [.6, {}, 'Die Frist reicht gerade so.', { geld$: -4, vertrauen: -6 }, 'Du bekommst eine Strafe.'] }]] },
  { id: 'erfindung', ab: 1.5, titel: 'Geniestreich im Team', text: 'Jemand hat nachts eine tolle Idee gehabt.', brauchtLeute: 3, w: [['Sofort ausprobieren', { forschung: .35 }, 'Ein großer Sprung in der Forschung!'], ['Als Prämie auszahlen', { geld$: -.4, laune: 9 }, 'Das Team feiert.']] },
  { id: 'umzug', ab: 2.5, titel: 'Günstige Restposten', text: 'Eine Firma schließt und verkauft ihre Daten.', w: [['Kaufen', { geld$: -1, datenPaket: 1 }, 'Du bekommst ein großes Datenpaket.'], ['Ablehnen', {}, 'Jemand anderes greift zu.']] },
  { id: 'film', ab: 3, titel: 'Filmteam fragt an', text: 'Sie wollen in deinem Rechenzentrum drehen.', w: [['Zusagen', { geld$: 1.1, hype: 8, trainTage: -2 }, 'Schön ausgeleuchtet sieht alles teurer aus.'], ['Absagen', {}, 'Ruhe ist auch etwas wert.']] },
  { id: 'streik', ab: 3, titel: 'Unmut im Büro', text: 'Das Team findet, es arbeitet zu viel.', brauchtLeute: 8, w: [['Freier Nachmittag für alle', { arbeitTage: -4, laune: 14 }, 'Alle kommen erholt zurück.'], ['Pizza bestellen', { geld$: -.2, laune: 6 }, 'Pizza hilft fast immer.'], ['Weitermachen', { laune: -12 }, 'Die Stimmung sinkt.']] },
  { id: 'vergleich', ab: 2, titel: 'Großer Vergleichstest', text: 'Eine Zeitschrift testet alle Modelle. Willst du vorher noch einmal nachbessern?', brauchtModell: 1, w: [['Nachbessern', { arbeitTage: -5, fehler: -.4, hype: 8 }, 'Dein Modell macht eine gute Figur.'], ['Bleibt, wie es ist', { chance: [.5, { hype: 10 }, 'Der Test läuft gut.', { hype: -6 }, 'Mittelmäßiges Ergebnis.'] }]] },
  { id: 'umwelt', ab: 5, titel: 'Protest gegen Stromverbrauch', text: 'Vor deiner Tür stehen Leute mit Schildern.', brauchtRacks: 6, w: [['Ökostrom kaufen', { geld$: -2, vertrauen: 9 }, 'Die Leute klatschen.'], ['Miteinander reden', { vertrauen: 3, arbeitTage: -1 }, 'Ein gutes Gespräch.'], ['Ignorieren', { vertrauen: -7 }, 'Das kommt schlecht an.']] },
  { id: 'gedicht', ab: 1, titel: 'Deine KI gewinnt einen Wettbewerb', text: 'Jemand hat heimlich ein Gedicht deiner KI eingereicht. Es hat gewonnen.', brauchtModell: 1, w: [['Preis zurückgeben', { vertrauen: 6 }, 'Fair. Alle reden gut über dich.'], ['Feiern', { hype: 18, vertrauen: -4 }, 'Die Schlagzeile sitzt.']] },
  { id: 'praktikum', ab: 1, titel: 'Praktikant mit Talent', text: 'Er baut in der Pause kleine Roboter.', w: [['Einstellen', { neuerMitarbeiter: 1 }, 'Willkommen im Team!'], ['Gutes Zeugnis schreiben', { vertrauen: 2 }, 'Er wird dich weiterempfehlen.']] },
  { id: 'rabatt', ab: 3, titel: 'Chip-Händler ruft an', text: 'Er hat zu viele Serverschränke bestellt.', w: [['Zuschlagen', { rackRabatt: 1 }, 'Serverschränke sind 30 Tage lang 40 % billiger.'], ['Kein Bedarf', {}, 'Er versucht es woanders.']] },
  { id: 'geruecht', ab: 4, titel: 'Falsches Gerücht', text: 'Im Netz steht, deine KI lese heimlich Nachrichten mit.', brauchtModell: 1, w: [['Offen erklären', { arbeitTage: -2, vertrauen: 3 }, 'Die meisten glauben dir.'], ['Einblick geben', { geld$: -1, vertrauen: 9 }, 'Fachleute prüfen alles und bestätigen dich.'], ['Schweigen', { vertrauen: -9 }, 'Das Gerücht wächst.']] },
];

/* ---------- Ziele ---------- */
export const EINSTIEG = [
  { id: 'e1', titel: 'Entwirf dein erstes Modell', text: 'Deine zwei Gründer warten schon. Unten auf „Modelle“, dann „Neues Modell“. Den Rest macht das Team.', test: s => s.projekte.length || s.modelle.length, lohn: 3000 },
  { id: 'e2', titel: 'Bau ein Forschungsbüro', text: 'Während das Modell entsteht: Unten auf „Bauen“, „Forschung“ wählen und im Gebäude ein Rechteck aufziehen.', test: s => s.raeume.some(r => r.typ === 'forschung'), lohn: 3000 },
  { id: 'e3', titel: 'Stell zwei Schreibtische hinein', text: 'Klick den Raum an und wähle „Möbel“. Schreibtische sind Arbeitsplätze.', test: (s, k) => k.sitze('forschung') >= 2, lohn: 1500 },
  { id: 'e4', titel: 'Stell zwei Leute für Forschung ein', text: 'Unten auf „Personal“, dann „Bewerbungen“. Achte auf den Wert bei Forschen.', test: s => s.leute.filter(l => l.beruf === 'forschen').length >= 2, lohn: 3000 },
  { id: 'e5', titel: 'Such dir eine Forschung aus', text: 'Unten auf „Forschung“. „Größere Netze“ macht dein nächstes Modell schlauer.', test: s => s.forscht || Object.keys(s.fertig).length > 2, lohn: 2000 },
  { id: 'e6', titel: 'Veröffentliche dein erstes Modell', text: 'Erst lernt das Modell alles auf einmal, dann übt es gezielt nach. Schau ihm unter „Modelle“ dabei zu. Gefällt es dir, drück auf „Vorstellen“.', test: s => s.modelle.length, lohn: 6000 },
  { id: 'e7', titel: 'Biete ein Abo an', text: 'Unten auf „Verkauf“, dann „Angebot“. Ein guter Preis für den Anfang: etwa 8 €.', test: s => s.plaene.length, lohn: 5000 },
  { id: 'e8', titel: 'Nimm einen Auftrag an', text: 'Unten auf „Verkauf“, dann „Aufträge“. Das bringt schnelles Geld, während die ersten Kunden kommen.', test: s => s.auftraege.length || s.statistik.auftraege, lohn: 2000 },
  { id: 'e9', titel: 'Erreiche 500 Kunden', text: 'Das geht jetzt von allein. Bau inzwischen weiter aus.', test: (s, k) => k.kunden() >= 500, lohn: 6000 },
  { id: 'e10', titel: 'Baue ein besseres Modell', text: 'Eigentlich hört man damit nie auf. Neue Forschung, mehr Daten und ein eingespieltes Team machen es besser.', test: s => s.statistik.modelle >= 2, lohn: 8000 },
  { id: 'e11', titel: 'Bau Toiletten und einen Pausenraum', text: 'Müde und unzufriedene Leute arbeiten langsam.', test: s => s.raeume.some(r => r.typ === 'wc') && s.raeume.some(r => r.typ === 'pause'), lohn: 6000 },
  { id: 'e12', titel: 'Gib einem Raum eine Aufgabe', text: 'Klick einen Raum an und sag unter „Aufgabe“, woran er arbeiten soll. Ohne Vorgabe macht er, was gerade ansteht.', test: s => (s.statistik.aufgabe || 0) >= 1, lohn: 2000 },
  { id: 'e13', titel: 'Bring eine zweite Modellart heraus', text: 'Erforsche Code- oder Bild-Modelle. Jede Art hat eigene Kunden und eine eigene Rangliste, und deine Abos werden mehr wert.', test: s => Object.keys(s.erf).length >= 2, lohn: 20000 },
  { id: 'e14', titel: 'Bau ein eigenes Rechenzentrum', text: 'Mit eigenen Serverschränken und Kühlung sparst du die teure Cloud.', test: s => s.moebel.some(m => m.typ === 'rack'), lohn: 12000 },
  { id: 'e15', titel: 'Erreiche 5.000 Kunden', text: 'Bessere Modelle, passender Preis, etwas Werbung.', test: (s, k) => k.kunden() >= 5000, lohn: 20000 },
];
export const ZIELE = [
  ...[[250, '250 Kunden', 3e3], [1000, '1.000 Kunden', 8e3], [3000, '3.000 Kunden', 15e3], [1e4, '10.000 Kunden', 4e4], [3e4, '30.000 Kunden', 9e4], [1e5, '100.000 Kunden', 2e5], [1e6, '1 Million Kunden', 1.5e6], [1e7, '10 Millionen Kunden', 1.2e7], [5e7, '50 Millionen Kunden', 2e8], [2.5e8, '250 Millionen Kunden', 1e9], [1e9, 'Eine Milliarde Kunden', 5e9]].map(([n, t, l], i) => ({ id: 'k' + n, titel: t, test: (s, k) => k.kunden() >= n, stand: (s, k) => k.kunden() / n, lohn: l })),
  ...[[1150, 8e3], [1200, 15e3], [1300, 4e4], [1400, 1e5], [1600, 5e5], [1800, 2e6], [2000, 8e6], [2250, 3e7], [2500, 1e8], [2750, 3e8], [3000, 1e9], [3250, 3e9], [3500, 1e10]].map(([n, l], i) => ({ id: 'p' + n, titel: `Ein Modell mit ${n.toLocaleString('de-DE')} Punkten`, test: s => s.best >= n, stand: s => s.best ? (s.best - 850) / (n - 850) : 0, lohn: l })),
  ...[[6, 8e3], [10, 3e4], [25, 2e5], [50, 2e6], [80, 1.5e7]].map(([n, l], i) => ({ id: 'l' + n, titel: `${n} Mitarbeiter mit Schreibtisch`, test: s => s.leute.filter(l => l.platz).length >= n, stand: s => s.leute.filter(l => l.platz).length / n, lohn: l })),
  ...[[10, 1e4], [20, 3e4], [100, 1e5], [1000, 1e6], [10000, 1.2e7], [100000, 1.5e8], [1e6, 1e9], [1e7, 8e9]].map(([n, l], i) => ({ id: 'r' + n, titel: `${n.toLocaleString('de-DE')} PF Rechenleistung`, test: (s, k) => k.rechen().eigen >= n, stand: (s, k) => k.rechen().eigen / n, lohn: l })),
  ...[[5, 5e3], [10, 2e4], [20, 6e4], [30, 2e5], [60, 4e6], [90, 1e8], [112, 5e9]].map(([n, l], i) => ({ id: 'f' + n, titel: n > 111 ? 'Alles erforscht' : `${n} Forschungen`, test: s => Object.keys(s.fertig).length >= n, stand: s => Object.keys(s.fertig).length / n, lohn: l })),
  { id: 'lob', titel: '25-mal jemanden gelobt', test: s => (s.statistik.lob || 0) >= 25, stand: s => (s.statistik.lob || 0) / 25, lohn: 2e4 }, { id: 'bonus', titel: '20 Boni gezahlt', test: s => (s.statistik.bonus || 0) >= 20, stand: s => (s.statistik.bonus || 0) / 20, lohn: 5e4 },
  ...[[1, 'Ein Stockwerk obendrauf', 4e4], [3, 'Drei Stockwerke', 3e6], [8, 'Der höchste Turm der Stadt', 2e8]].map(([n, t, l]) => ({ id: 'sw' + n, titel: t, test: s => (s.etagen || 0) >= n, stand: s => (s.etagen || 0) / n, lohn: l })),
  ...[[1, 'Ein Büro im Ausland', 8e4], [3, 'Drei Standorte', 1e6], [6, 'Sechs Standorte', 1.5e7], [10, 'Zehn Standorte', 2e8], [13, 'Auf der ganzen Welt zu Hause', 1e9]].map(([n, t, l]) => ({ id: 'st' + n, titel: t, test: s => (s.orte || []).length >= n, stand: s => (s.orte || []).length / n, lohn: l })), ...[[1, 'Ein neuer Markt erobert', 3e5], [4, 'Vier neue Märkte erobert', 2e7], [8, 'Alle Märkte der Welt erobert', 5e8]].map(([n, t, l]) => ({ id: 'mk' + n, titel: t, test: s => Object.values(s.regionen || {}).filter(z => z >= .7).length >= n, stand: s => Object.values(s.regionen || {}).filter(z => z >= .7).length / n, lohn: l })),
  ...[[1, 'Der erste Firmenanteil', 2e5], [10, 'Zehn Pakete Firmenanteile', 4e6], [40, 'Vierzig Pakete Firmenanteile', 8e7]].map(([n, t, l]) => ({ id: 'an' + n, titel: t, test: (s, k) => k.allePakete() >= n, stand: (s, k) => k.allePakete() / n, lohn: l })), ...[[1, 'Eine Computer-Firma gehört dir', 2e7], [3, 'Drei Computer-Firmen gehören dir', 2e8], [6, 'Sechs Computer-Firmen gehören dir', 2e9]].map(([n, t, l]) => ({ id: 'ub' + n, titel: t, test: (s, k) => k.mehrheiten() >= n, stand: (s, k) => k.mehrheiten() / n, lohn: l })),
  { id: 'lizenz', titel: '4 Firmen nutzen deinen Bauplan', test: s => (s.bau || []).some(b => b.kunden.length >= 4), stand: s => Math.max(0, ...(s.bau || []).map(b => b.kunden.length)) / 4, lohn: 3e5 }, { id: 'uebung', titel: 'Ein Bauplan mit Übung 95', test: s => (s.bau || []).some(b => b.u >= 95), stand: s => Math.max(0, ...(s.bau || []).map(b => b.u)) / 95, lohn: 1e5 },
  /* Echte Tests */
  ...[['mmlu', 85, '85 % bei MMLU', 2e4], ['gsm8k', 90, '90 % bei GSM8K', 3e4], ['humaneval', 80, '80 % bei HumanEval', 5e4], ['swe', 50, 'Jeden zweiten Fehler repariert: 50 % bei SWE-bench Verified', 3e5], ['gpqa', 75, 'Besser als Fachleute: 75 % bei GPQA Diamond', 3e5], ['geneval', 90, '90 % bei GenEval', 1.5e6], ['vending', 1e4, '10.000 $ bei Vending-Bench', 2e6], ['swe', 90, '90 % bei SWE-bench Verified', 2e6], ['osworld', 75, 'Bedient Computer besser als Menschen: 75 % bei OSWorld', 3e6], ['metr', 8, 'Ein ganzer Arbeitstag ohne Hilfe bei METR', 3e6], ['arc2', 60, 'So gut wie Menschen: 60 % bei ARC-AGI-2', 4e6], ['hle', 50, "Die Hälfte von Humanity's Last Exam", 6e6], ['frontiercode', 80, '80 % bei FrontierCode', 4e7], ['critpt', 70, '70 % bei CritPt', 6e7], ['metr', 160, 'Ein ganzer Monat Arbeit ohne Hilfe bei METR', 6e7]].map(([i, w, t, l]) => ({ id: 't_' + i + w, titel: t, test: (s, k) => k.testWert(i) >= w, stand: (s, k) => k.testWert(i) / w, lohn: l })),
  ...[[1, 'Der erste Weltrekord bei einem Test', 5e4], [10, 'Zehn Weltrekorde', 3e6], [40, 'Vierzig Weltrekorde', 1e8]].map(([n, t, l]) => ({ id: 'wr' + n, titel: t, test: s => (s.statistik.rekorde || 0) >= n, stand: s => (s.statistik.rekorde || 0) / n, lohn: l })),
  { id: 'spitze', titel: 'Die Nummer 1 in einer Modellart', test: (s, k) => s.best > 0 && s.tag > 400 && k.rang() === 1, lohn: 0, ruhm: 6 }, { id: 'spitze3', titel: 'Die Nummer 1 in drei Modellarten', test: (s, k) => s.tag > 400 && Object.keys(ARTEN).filter(a => k.bestes(a) && k.rang(a) === 1).length >= 3, lohn: 0, ruhm: 15 }, { id: 'zehn', titel: 'Eine 10 in der Presse', test: s => s.modelle.some(m => m.presse?.some(p => p.note >= 10)), lohn: 0, ruhm: 8 }, { id: 'preis', titel: 'Gewinne den KI-Preis', test: s => s.preise > 0, lohn: 0, ruhm: 10 }, ...[[2, 'Zwei Modellarten im Angebot', 2e4], [3, 'Drei Modellarten im Angebot', 1e5], [4, 'Vier Modellarten im Angebot', 6e5], [6, 'Alle sechs Modellarten im Angebot', 2e7]].map(([n, t, l]) => ({ id: 'a' + n, titel: t, test: s => Object.keys(s.aktiv).length >= n, stand: s => Object.keys(s.aktiv).length / n, lohn: l })),
  ...[['code', 6e4], ['bild', 6e4], ['ton', 2e5], ['video', 1e6], ['agent', 2e6]].map(([a, l]) => ({ id: 'top_' + a, titel: `Unter den drei besten Firmen bei ${ARTEN[a].name}`, test: (s, k) => !!k.bestes(a) && k.rang(a) <= 3, lohn: l })),
  ...[[1e8, '100 Millionen', 5e7], [1e9, '1 Milliarde', 6e8], [1e10, '10 Milliarden', 5e9]].map(([n, t, l]) => ({ id: 'um' + n, titel: `${t} € Einnahmen in einem Monat`, test: (s, k) => k.einnahmenTag() * 30 >= n, stand: (s, k) => k.einnahmenTag() * 30 / n, lohn: l })),
  { id: 'spitze6', titel: 'Die Nummer 1 in allen sechs Modellarten', test: (s, k) => s.tag > 400 && Object.keys(ARTEN).every(a => k.bestes(a) && k.rang(a) === 1), stand: (s, k) => Object.keys(ARTEN).filter(a => k.bestes(a) && k.rang(a) === 1).length / 6, lohn: 1e9, ruhm: 20 },
  ...[[5, 8e3], [15, 5e4], [40, 5e5], [100, 1e7]].map(([n, l]) => ({ id: 'ue' + n, titel: `${n} Übungen im Nachtraining`, test: s => (s.statistik.lehren || 0) >= n, stand: s => (s.statistik.lehren || 0) / n, lohn: l })), { id: 'lang4', titel: 'Ein Training viermal so lang wie geplant', test: s => (s.statistik.laengstes || 0) >= 4, stand: s => (s.statistik.laengstes || 0) / 4, lohn: 6e4 }, { id: 'upd', titel: 'Drei Updates für dasselbe Modell', test: s => (s.statistik.updates3 || 0) >= 1, lohn: 5e4 },
];
export const BOEDEN = { teppichGrau: 'Grauer Teppich', teppichBlau: 'Blaugrauer Teppich', teppichPetrol: 'Petrol-Teppich', teppichSand: 'Sand-Teppich', teppichGruen: 'Grüner Teppich', teppichRot: 'Roter Teppich', dielen: 'Holzdielen', terrazzo: 'Terrazzo', fliesen: 'Fliesen', epoxid: 'Glatter Boden', doppelboden: 'Technikboden' };

/* ---------- Die Welt: Regionen und Standorte ----------
   b: Buchstabe auf der Karte, w: Größe des Markts (1 = Heimatmarkt), mag: wovon es dort besonders viele gibt */
export const REGIONEN = {
  europa: { name: 'Europa', b: 'e', w: .9, mag: { firmen: 1.3, staat: 1.4, medizin: 1.2 }, text: 'Viele Sprachen, strenge Regeln, treue Kunden.' },
  nordamerika: { name: 'Nordamerika', b: 'n', w: 1.2, mag: { entwickler: 1.7, firmen: 1.5, film: 1.8, spiele: 1.3 }, text: 'Hier sitzen die meisten Entwickler und Filmstudios.' },
  ostasien: { name: 'Ostasien', b: 'o', w: 1.4, mag: { spiele: 2, kreative: 1.6, roboter: 2.2, schule: 1.3 }, text: 'Fabriken, Spielestudios und Leute, die alles sofort ausprobieren.' },
  suedasien: { name: 'Süd- und Südostasien', b: 's', w: 1.5, mag: { schule: 1.8, entwickler: 1.7, alltag: 1.1, firmen: .7 }, text: 'Der größte Markt der Welt, und er wächst am schnellsten.' },
  lateinamerika: { name: 'Lateinamerika', b: 'l', w: .7, mag: { musiker: 2.2, alltag: 1.2, kreative: 1.2 }, text: 'Musik, Fußball und sehr viele Sprachnachrichten.' },
  afrika: { name: 'Afrika', b: 'a', w: .8, mag: { schule: 1.7, medizin: 1.5, alltag: 1.1 }, text: 'Die jüngste Bevölkerung der Welt, fast alles läuft übers Handy.' },
  golf: { name: 'Naher Osten', b: 'g', w: .4, mag: { staat: 3, firmen: 1.8, film: 1.3 }, text: 'Behörden mit großen Plänen und großem Budget.' },
  ozeanien: { name: 'Australien und Ozeanien', b: 'u', w: .25, mag: { firmen: 1.6, film: 1.6, medizin: 1.6 }, text: 'Klein, aber zahlungskräftig.' },
};
/* Orte, an denen man ein eigenes Gebäude haben kann. Büros öffnen einen Markt, Hallen sind für Server da.
   strom: Preis je kW gegenüber zu Hause, kuehl: so gut hilft das Wetter beim Kühlen */
export const ORTE = [
  { id: 'paris', name: 'Paris', land: 'Frankreich', region: 'europa', bild: 'stadt', wo: [48.9, 2.3], preis: 320000, miete: 1.1, strom: 1, kuehl: 1 },
  { id: 'bengaluru', name: 'Bengaluru', land: 'Indien', region: 'suedasien', bild: 'tropen', wo: [13, 77.6], preis: 480000, miete: .6, strom: .8, kuehl: .9 },
  { id: 'saopaulo', name: 'São Paulo', land: 'Brasilien', region: 'lateinamerika', bild: 'tropen', wo: [-23.5, -46.6], preis: 420000, miete: .7, strom: .8, kuehl: .95 },
  { id: 'nairobi', name: 'Nairobi', land: 'Kenia', region: 'afrika', bild: 'savanne', wo: [-1.3, 36.8], preis: 360000, miete: .5, strom: .9, kuehl: 1 },
  { id: 'sanfrancisco', name: 'San Francisco', land: 'USA', region: 'nordamerika', bild: 'kueste', wo: [37.8, -122.4], preis: 1400000, miete: 2.4, strom: 1.1, kuehl: 1.05 },
  { id: 'tokio', name: 'Tokio', land: 'Japan', region: 'ostasien', bild: 'grossstadt', wo: [35.7, 139.7], preis: 1200000, miete: 2, strom: 1.2, kuehl: 1 },
  { id: 'dubai', name: 'Dubai', land: 'Emirate', region: 'golf', bild: 'wueste', wo: [25.2, 55.3], preis: 1700000, miete: 1.8, strom: .7, kuehl: .75 },
  { id: 'sydney', name: 'Sydney', land: 'Australien', region: 'ozeanien', bild: 'kueste', wo: [-33.9, 151.2], preis: 900000, miete: 1.5, strom: 1, kuehl: 1 },
  { id: 'lahti', name: 'Lahti', land: 'Finnland', halle: 1, bild: 'wald', wo: [61, 25.7], preis: 1800000, miete: .8, strom: .5, kuehl: 1.6, text: 'Kühle Seeluft spart fast die halbe Kühlung.' },
  { id: 'teruel', name: 'Teruel', land: 'Spanien', halle: 1, bild: 'ebene', wo: [40.3, -1.1], preis: 2400000, miete: .6, strom: .4, kuehl: .9, text: 'Wind und Sonne im Überfluss, der Strom ist billig.' },
  { id: 'quebec', name: 'Saguenay', land: 'Kanada', halle: 1, bild: 'schnee', wo: [48.4, -71.1], preis: 6000000, miete: .8, strom: .35, kuehl: 1.8, text: 'Wasserkraft und lange Winter. Besser kühlt nur der Nordpol.' },
  { id: 'johor', name: 'Johor', land: 'Malaysia', halle: 1, bild: 'tropen', wo: [1.6, 103.6], preis: 9000000, miete: .5, strom: .6, kuehl: .8, text: 'Mitten in Asien, dicke Datenkabel, aber warm.' },
  { id: 'utah', name: 'Millard County', land: 'USA, Utah', halle: 1, bild: 'wueste', wo: [39.3, -112.6], preis: 22000000, miete: .4, strom: .45, kuehl: .85, text: 'Platz ohne Ende. Nachts wird es kalt, das hilft.' },
];

/* ---------- Rechenparks: ganze Felder voller Server, in Bauabschnitten erweiterbar. Die baut und betreibt ein Partner, hinein kann man nicht. ---------- */
export const PARKS = [
  { id: 'fjord', name: 'Rechenpark am Fjord', racks: 60, wo: [60.5, 6], braucht: 'strom2', text: 'Norwegen. Kaltes Meerwasser kühlt, Wasserkraft liefert Strom.' }, { id: 'island', name: 'Vulkan-Rechenpark', racks: 160, wo: [64.3, -19], braucht: 'eigenchip', text: 'Island. Heiße Quellen treiben alles an.' },
  { id: 'wueste', name: 'Wüsten-Rechenpark', racks: 420, wo: [31, -6.5], braucht: 'wind', text: 'Marokko. Spiegel bis zum Horizont.' }, { id: 'meer', name: 'Rechenpark im Meer', racks: 1100, wo: [43.5, -11], braucht: 'tauch', text: 'Vierzig Meter tief, die Fische gucken zu.' },
  { id: 'orbit', name: 'Rechenpark in der Prärie', racks: 3000, wo: [32.3, -99.8], braucht: 'fusion', text: 'Texas. Nur Wind, Gras und Hallen bis zum Horizont.' }, { id: 'mond', name: 'Gigawatt-Campus', racks: 9000, wo: [33.4, -112.8], braucht: 'quanten', text: 'Arizona. Braucht so viel Strom wie eine Großstadt.' }];

/* ---------- Bauwerke, die man der Stadt schenkt: stehen mit deinem Symbol in der Welt ---------- */
export const BAUTEN = [
  { id: 'park', name: 'Stadtpark mit See', preis: 80000, tage: 30, stufe: 0, text: 'Enten, Bänke, viel Grün. Deine Leute gehen mittags hin.', wirkung: 'Alle sind dauerhaft besser gelaunt' },
  { id: 'tram', name: 'Straßenbahn', preis: 1.2e6, tage: 50, stufe: 1, text: 'Hält direkt vor deiner Tür. Jetzt kommen Leute aus der ganzen Stadt.', wirkung: 'Mehr und bessere Bewerbungen' },
  { id: 'museum', name: 'KI-Museum', preis: 1.4e7, tage: 70, stufe: 2, text: 'Schulklassen bestaunen dein allererstes Modell.', wirkung: 'Bekanntheit +12, Vertrauen bleibt höher' },
  { id: 'stadion', name: 'Stadion', preis: 9e7, tage: 90, stufe: 3, text: '40.000 Plätze, und überall hängt dein Symbol.', wirkung: 'Hype hält fast doppelt so lange' },
  { id: 'turm', name: 'Fernsehturm', preis: 7e8, tage: 120, stufe: 4, text: 'Sieht man aus jeder Straße der Stadt.', wirkung: 'Du erreichst 12 % mehr Leute' },
  { id: 'rakete', name: 'Raketenstartplatz', preis: 6e9, tage: 160, stufe: 5, text: 'Jeden Monat bringt eine Rakete mit deinem Symbol Satelliten nach oben.', wirkung: 'Bekanntheit +25, jeder Start bringt Hype' },
];
/* ---------- Was die Assistenz übernehmen kann ---------- */
export const ASSISTENZ = [
  ['reparieren', 'Reparaturen und Feuer', 'Kaputte Schränke werden nach zwei Tagen repariert, Feuer wird gelöscht.'],
  ['loben', 'Lob verteilen', 'Wer schlecht gelaunt ist, bekommt regelmäßig ein Lob.'],
  ['blitze', 'Geistesblitze einsammeln', 'Bevor eine Idee verloren geht, schreibt die Assistenz sie auf.'],
  ['cloud', 'Cloud anpassen', 'Mietet immer gerade so viel Rechenleistung, dass kein Kunde warten muss.'],
  ['auftraege', 'Aufträge annehmen', 'Nimmt den besten Auftrag an, den dein Team rechtzeitig schafft.'],
  ['kurse', 'Leute in Kurse schicken', 'Besetzt freie Schulungsplätze, solange genug Geld da ist.'],
];
