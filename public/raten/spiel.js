// Oberfläche zum Weihnachtslieder-Raten. Der Server (src/raten.js) führt den Spielstand, hier wird nur gefragt und gezeigt.
// Ton: die offiziellen 30-Sekunden-Vorschauen aus der iTunes-Suche.
const $ = (id) => document.getElementById(id);
// [Suche nach Titel, Künstler wie angezeigt, weitere gültige Antworten]
const LIEDER = [
  ['Last Christmas', 'Wham!', ['Wham', 'George Michael']],
  ['All I Want for Christmas Is You', 'Mariah Carey', ['Carey', 'Mariah']],
  ['Rockin Around the Christmas Tree', 'Brenda Lee', ['Lee']],
  ['Jingle Bell Rock', 'Bobby Helms', ['Helms']],
  ['Driving Home for Christmas', 'Chris Rea', ['Rea']],
  ["It's Beginning to Look a Lot Like Christmas", 'Michael Bublé', ['Buble']],
  ['Let It Snow', 'Dean Martin', ['Martin']],
  ['Santa Tell Me', 'Ariana Grande', ['Grande', 'Ariana']],
  ['Underneath the Tree', 'Kelly Clarkson', ['Clarkson']],
  ['Wonderful Christmastime', 'Paul McCartney', ['McCartney']],
  ['Merry Christmas Everyone', "Shakin' Stevens", ['Stevens', 'Shaking Stevens']],
  ['Merry Xmas Everybody', 'Slade', []],
  ['Feliz Navidad', 'José Feliciano', ['Feliciano']],
  ["It's the Most Wonderful Time of the Year", 'Andy Williams', ['Williams']],
  ['Step into Christmas', 'Elton John', ['Elton']],
  ['Wonderful Dream', 'Melanie Thornton', ['Thornton']],
  ['In der Weihnachtsbäckerei', 'Rolf Zuckowski', ['Zuckowski']],
  ['Snowman', 'Sia', []],
  ['Mistletoe', 'Justin Bieber', ['Bieber']],
  ['One More Sleep', 'Leona Lewis', ['Lewis', 'Leona']],
  ['Santa Baby', 'Eartha Kitt', ['Kitt']],
  ['White Christmas', 'Bing Crosby', ['Crosby']],
  ['Christmas Lights', 'Coldplay', []],
  ['My Only Wish', 'Britney Spears', ['Britney', 'Spears']],
  ['Santa Claus Is Comin to Town', 'Jackson 5', ['Jackson Five', 'The Jacksons', 'Michael Jackson']],
];

const raum = (new URLSearchParams(location.search).get('raum') || 'weihnachten').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || 'weihnachten';
let id = sessionStorage.getItem('raten.id');
if (!id) sessionStorage.setItem('raten.id', (id = Math.random().toString(36).slice(2, 12).padEnd(8, '0')));
$('name').value = localStorage.getItem('raten.name') || '';

let dabei = false, stand = null, rundeAlt = null, sucht = false;
const audio = $('audio');
const STILLE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

async function sende(was, mehr = {}) {
  const r = await fetch('/api/raten', { method: 'POST', body: JSON.stringify({ raum, id, was, ...mehr }) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.fehler);
  zeige(d);
  return d;
}
const mitmachen = () => sende('mit', { name: $('name').value });

async function takt() {
  try {
    if (dabei) await sende('stand');
    if (!sucht) $('meldung').textContent = '';
  } catch (e) {
    if (e.message === 'unbekannt') await mitmachen().catch(() => {});
    else $('meldung').textContent = 'Keine Verbindung, ich versuche es weiter …';
  }
  setTimeout(takt, 700);
}

function zeilen(ul, spieler, text) {
  const neu = spieler.map((s) => [s.name + (s.id === id ? ' (du)' : '') + (s.da ? '' : ' 💤'), text(s), s.treffer && stand.phase !== 'ende' ? 'ja' : '']);
  const marke = JSON.stringify(neu);
  if (ul.dataset.marke === marke) return;
  ul.dataset.marke = marke;
  ul.replaceChildren(...neu.map(([a, b, klasse]) => {
    const li = document.createElement('li');
    li.className = klasse;
    for (const t of [a, b]) li.appendChild(document.createElement('span')).textContent = t;
    return li;
  }));
}

function spiele(url) {
  if (audio.dataset.url === url) return;
  audio.dataset.url = url;
  audio.src = url;
  audio.play().then(() => ($('tonan').hidden = true), () => ($('tonan').hidden = false));
}

function zeige(d) {
  stand = d;
  const teil = d.phase === 'warten' ? 'warten' : d.phase === 'ende' ? 'ende' : 'spiel';
  for (const s of ['anmelden', 'warten', 'spiel', 'ende']) $(s).hidden = s !== teil;
  const rang = [...d.spieler].sort((a, b) => b.punkte - a.punkte);
  if (teil === 'warten') { zeilen($('liste'), d.spieler, () => '✓'); audio.pause(); }
  if (teil === 'ende') {
    audio.pause();
    const beste = rang.filter((s) => s.punkte === rang[0].punkte);
    $('sieger').textContent = beste.length > 1 ? '🤝 Unentschieden!' : `🏆 ${beste[0].name} gewinnt!`;
    zeilen($('endstand'), rang, (s) => s.punkte + ' Punkte');
  }
  if (teil !== 'spiel') return;
  const raten = d.phase === 'lied', vorher = d.i < 0;
  const ich = d.spieler.find((s) => s.id === id);
  $('kopf').textContent = vorher ? 'Gleich geht es los …' : `Lied ${d.i + 1} von ${d.anzahl}`;
  $('zahl').textContent = Math.max(0, Math.ceil(d.rest / 1000));
  $('balken').firstChild.style.width = raten ? Math.max(0, d.rest / 300) + '%' : '0%';
  $('form').hidden = !raten || !!ich.treffer;
  zeilen($('stand'), rang, (s) => s.treffer ? `+${s.treffer} · ${s.punkte}` : String(s.punkte));
  if (raten) {
    spiele(d.ton);
    if (rundeAlt !== d.i) { rundeAlt = d.i; $('tipp').value = ''; $('aufloesung').replaceChildren(); }
    if (ich.treffer && !$('aufloesung').textContent) $('aufloesung').textContent = '✅ Richtig!';
  } else if (d.loesung && !vorher && $('aufloesung').dataset.i !== d.ton) {
    $('aufloesung').dataset.i = d.ton;
    const bild = new Image(); bild.src = d.loesung.bild; bild.alt = '';
    const k = document.createElement('h2'); k.textContent = d.loesung.kuenstler;
    const t = document.createElement('p'); t.textContent = d.loesung.titel;
    $('aufloesung').replaceChildren(bild, k, t);
  }
}

// iTunes-Suche; fällt auf JSONP zurück, falls der Browser die normale Anfrage blockiert (kommt auf iPhones vor)
function jsonp(url) {
  return new Promise((ok, nein) => {
    const cb = 'it' + Math.random().toString(36).slice(2), s = document.createElement('script');
    const weg = () => { clearTimeout(t); s.remove(); delete window[cb]; };
    const t = setTimeout(() => { weg(); nein(new Error('zeit')); }, 8000);
    window[cb] = (d) => { weg(); ok(d); };
    s.onerror = () => { weg(); nein(new Error('netz')); };
    s.src = url + '&callback=' + cb;
    document.head.appendChild(s);
  });
}
const schlicht = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
async function suche([titel, kuenstler, andere]) {
  const url = 'https://itunes.apple.com/search?media=music&entity=song&country=de&limit=15&term=' + encodeURIComponent(titel + ' ' + kuenstler);
  let d;
  try { d = await (await fetch(url)).json(); } catch { d = await jsonp(url); }
  const namen = [kuenstler, ...andere];
  const t = d.results.find((x) => x.previewUrl
    && schlicht(x.trackName).includes(schlicht(titel).slice(0, 8))
    && namen.some((n) => schlicht(x.artistName).includes(schlicht(n)))
    && !/karaoke|tribute|instrumental|cover/i.test(x.trackName + ' ' + x.collectionName));
  return t && { ton: t.previewUrl, titel: t.trackName, kuenstler, namen, bild: t.artworkUrl100.replace('100x100', '300x300') };
}

async function starte(knopf) {
  knopf.disabled = sucht = true;
  $('meldung').textContent = 'Lieder werden geholt …';
  try {
    const topf = [...LIEDER];
    for (let i = topf.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [topf[i], topf[j]] = [topf[j], topf[i]]; }
    const lieder = [];
    for (let k = 0; lieder.length < 10 && k < 16 && k < topf.length; k++) {
      const l = await suche(topf[k]).catch(() => null);
      if (l) lieder.push(l);
      $('meldung').textContent = `Lieder werden geholt … ${lieder.length}/10`;
    }
    if (lieder.length < 10) throw new Error('lieder');
    await sende('start', { lieder });
    $('meldung').textContent = '';
    sucht = false;
  } catch {
    $('meldung').textContent = 'Die Lieder ließen sich nicht laden. Kurz warten und nochmal tippen.';
    setTimeout(() => (sucht = false), 5000);
  }
  knopf.disabled = false;
}

// Ein Tipp auf einen Knopf schaltet den Ton frei (iPhone spielt sonst nichts ab)
function tonFrei() {
  if (audio.dataset.url) return;
  audio.src = STILLE;
  audio.play().catch(() => {});
}

$('mit').onclick = async () => {
  if (!$('name').value.trim()) return $('name').focus();
  localStorage.setItem('raten.name', $('name').value.trim());
  tonFrei();
  try { await mitmachen(); dabei = true; } catch (e) { $('meldung').textContent = e.message === 'voll' ? 'Der Raum ist voll.' : 'Das hat nicht geklappt, nochmal tippen.'; }
};
$('start').onclick = () => { tonFrei(); starte($('start')); };
$('nochmal').onclick = () => { tonFrei(); starte($('nochmal')); };
$('abbruch').onclick = () => confirm('Runde für alle abbrechen?') && sende('abbrechen').catch(() => {});
$('tonan').onclick = () => audio.play().then(() => ($('tonan').hidden = true), () => {});
$('teilen').onclick = async () => {
  if (navigator.share) return navigator.share({ url: location.href }).catch(() => {});
  await navigator.clipboard.writeText(location.href);
  $('meldung').textContent = 'Link kopiert';
};
$('form').onsubmit = async (e) => {
  e.preventDefault();
  const d = await sende('tipp', { i: stand.i, text: $('tipp').value }).catch(() => null);
  if (d && d.phase === 'lied' && !d.spieler.find((s) => s.id === id).treffer) {
    $('tipp').classList.remove('wackel'); void $('tipp').offsetWidth; $('tipp').classList.add('wackel');
    $('tipp').select();
  }
};
for (let i = 0; i < 18; i++) {
  const f = document.createElement('div');
  f.className = 'flocke'; f.textContent = '❄';
  f.style.cssText = `left:${Math.random() * 95}%;animation-duration:${7 + Math.random() * 9}s;animation-delay:-${Math.random() * 12}s;font-size:${8 + Math.random() * 12}px`;
  document.body.appendChild(f);
}
takt();
