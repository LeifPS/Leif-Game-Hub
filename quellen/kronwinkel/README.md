# Kronwinkel

Das kleinste Königreich der Welt: Ein König oder eine Königin, ein Zelt und ein Lagerfeuer. Daraus wird Stück für Stück eine mittelalterliche Stadt mit Schloss, Bewohnern, Soldaten und Helden. Nachts kommen die Orks.

Ein Aufbauspiel im Browser für iPad, PC und Handy. Der König läuft selbst, schießt von allein auf Orks und baut, indem er sich auf den Bauplatz stellt. Keine Käufe, keine Werbung, keine langen Wartezeiten. Wer eine Nacht verliert, behält alles.

## Inhalt
- Schloss in 10 Stufen, 57 Bauplätze, 63 Gebäudemodelle, 13 Gebiete zum Erobern
- 8 Helden mit eigenen Fähigkeiten, 3 Truppenarten, 3 Turmarten, 10 Waffen, 18 Forschungen, 48 Aufträge
- 9 Ork-Arten und 5 Bosse, ein Babydrache, Feste, Händler, Schatztruhen
- 9 Musikstücke, neu geschrieben und live auf echten Aufnahmen gespielt

## Steuerung
WASD, Pfeiltasten, Klick auf den Boden, Finger (der Stick entsteht unter dem Daumen) oder Gamepad. Leertaste Pfeilsturm, E Ausbauen, F Soldaten rufen, M Karte, H Helden, B Bewohner, L Forschung, Q Auftrag, Esc Einstellungen. Mausrad oder zwei Finger zoomen.

## Aufbau
- `src/regeln` alle Spielregeln ohne Grafik (`daten.js` Inhalte und Zahlen, `welt.js` Ablauf, `karte.js` Landschaft, `wege.js` Wegsuche)
- `src/spiel` Bühne, Landschaft, Figuren, Bewegungen, Effekte, Eingabe
- `src/gfx` Malstil (Shader), `src/modell` Figuren und Bauten als Formeln, `src/klang` Klang und Noten, `src/ui` Oberfläche
- `public` die fertige Seite

## Bauen und prüfen
```
npm install
node werkzeug/modelle.mjs      # nur nach Änderungen an Modellen
bash werkzeug/bau.sh           # public/spiel.js
node werkzeug/bot.mjs 300 .7 1 # Testspieler ohne Grafik: Minuten, Können, Zufall
python3 werkzeug/test.py       # echte Tasten, Klicks und Finger im Browser
```
Spielstand: `localStorage`, Schlüssel `kronwinkel.stand` und `kronwinkel.einst`.

## Quellen
Klänge: Versilian Community Sample Library und VSCO 2 Community Edition (CC0). Schriften: Almendra und Alegreya Sans (SIL OFL). Grafikbibliothek: three.js (MIT). Alles andere ist für dieses Spiel gemacht.
