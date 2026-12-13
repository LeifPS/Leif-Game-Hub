// Oberfläche zum Weihnachtslieder-Raten. Der Server (src/raten.js) führt den Spielstand, hier wird nur gefragt und gezeigt.
// Ton: die offiziellen 30-Sekunden-Vorschauen aus der iTunes-Suche.
const $ = (id) => document.getElementById(id);
// [Titel (= Lösung), Künstler, weitere Schreibweisen des Künstlers für die Suche, weitere gültige Titel]
const LIEDER = [
  ["Last Christmas", "Wham!", ["George Michael"], []],
  ["All I Want for Christmas Is You", "Mariah Carey", [], ["All I Want for Christmas"]],
  ["Rockin Around the Christmas Tree", "Brenda Lee", [], ["Rockin Around", "Around the Christmas Tree"]],
  ["Jingle Bell Rock", "Bobby Helms", [], ["Jingle Bells Rock"]],
  ["Driving Home for Christmas", "Chris Rea", [], ["Driving Home"]],
  ["It's Beginning to Look a Lot Like Christmas", "Michael Bublé", [], ["It's Beginning to Look Like Christmas", "Beginning to Look a Lot Like Christmas"]],
  ["Let It Snow", "Dean Martin", [], ["Let It Snow Let It Snow Let It Snow"]],
  ["Santa Tell Me", "Ariana Grande", [], []],
  ["Underneath the Tree", "Kelly Clarkson", [], ["Underneath the Christmas Tree"]],
  ["Wonderful Christmastime", "Paul McCartney", [], ["Wonderful Christmas Time", "Simply Having a Wonderful Christmas Time"]],
  ["Merry Christmas Everyone", "Shakin' Stevens", [], []],
  ["Merry Xmas Everybody", "Slade", [], []],
  ["Feliz Navidad", "José Feliciano", [], []],
  ["It's the Most Wonderful Time of the Year", "Andy Williams", [], ["Most Wonderful Time of the Year", "The Most Wonderful Time"]],
  ["Step into Christmas", "Elton John", [], []],
  ["Wonderful Dream", "Melanie Thornton", [], ["Holidays Are Coming", "Wonderful Dream Holidays Are Coming"]],
  ["In der Weihnachtsbäckerei", "Rolf Zuckowski", [], ["Weihnachtsbäckerei"]],
  ["Snowman", "Sia", [], []],
  ["Mistletoe", "Justin Bieber", [], []],
  ["One More Sleep", "Leona Lewis", [], []],
  ["Santa Baby", "Eartha Kitt", [], []],
  ["White Christmas", "Bing Crosby", [], []],
  ["Christmas Lights", "Coldplay", [], []],
  ["My Only Wish", "Britney Spears", [], ["My Only Wish This Year"]],
  ["Santa Claus Is Comin to Town", "Jackson 5", ["Jackson Five"], ["Santa Claus Is Coming to Town"]],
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

const FARBEN = ['#ff5d5d', '#4fd1a5', '#ffc857', '#6fa8ff', '#c792ff', '#ff8fc4', '#7ee0f2', '#ffa066'];
const farbe = (i) => FARBEN[Math.max(0, i) % FARBEN.length];
const neu = (art, klasse, text) => {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
};
const kreis = (s) => {
  const k = neu('span', 'kreis', [...s.name][0].toUpperCase());
  k.style.background = farbe(stand.spieler.findIndex((x) => x.id === s.id));
  return k;
};
const wer = (s) => s.name + (s.id === id ? ' (du)' : '');

// Zählt eine Zahl weich hoch
function zaehle(el, von, bis) {
  const t0 = performance.now();
  const schritt = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0 - 500) / 900));
    el.textContent = Math.round(von + (bis - von) * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(schritt);
  };
  el.textContent = von;
  requestAnimationFrame(schritt);
}

// Rangliste: startet in der Reihenfolge von vor dem Lied und schiebt sich dann auf die neue
function rangliste(ul, spieler) {
  const alt = [...spieler].sort((a, b) => (b.punkte - b.treffer) - (a.punkte - a.treffer));
  const jetzt = [...spieler].sort((a, b) => b.punkte - a.punkte);
  const spitze = Math.max(1, jetzt[0]?.punkte || 0);
  const zeile = new Map(alt.map((s) => {
    const li = neu('li', s.id === id ? 'ich' : '');
    const balken = neu('i', 'saeule'), punkte = neu('b');
    balken.style.width = ((s.punkte - s.treffer) / spitze) * 100 + '%';
    balken.style.background = farbe(stand.spieler.findIndex((x) => x.id === s.id));
    const name = neu('span', 'name', wer(s));
    li.append(balken, neu('em', 'platz', String(1 + jetzt.filter((x) => x.punkte > s.punkte).length)), kreis(s), name);
    if (s.treffer) li.append(neu('small', 'plus', '+' + s.treffer));
    li.append(punkte);
    zaehle(punkte, s.punkte - s.treffer, s.punkte);
    return [s.id, { li, balken, s }];
  }));
  ul.replaceChildren(...alt.map((s) => zeile.get(s.id).li));
  setTimeout(() => {
    const vorher = new Map([...zeile].map(([k, z]) => [k, z.li.offsetTop]));
    ul.append(...jetzt.map((s) => zeile.get(s.id).li));
    for (const [k, z] of zeile) {
      z.balken.style.width = (z.s.punkte / spitze) * 100 + '%';
      const weg = vorher.get(k) - z.li.offsetTop;
      if (weg) z.li.animate([{ transform: `translateY(${weg}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    }
  }, 900);
}

function konfetti() {
  for (let i = 0; i < 70; i++) {
    const k = neu('div', 'konfetti');
    k.style.cssText = `left:${Math.random() * 100}%;background:${farbe(i)};animation-delay:${Math.random() * 0.8}s;animation-duration:${2 + Math.random() * 2}s`;
    document.body.appendChild(k);
    setTimeout(() => k.remove(), 5000);
  }
}

function spiele(url) {
  if (audio.dataset.url === url) return;
  audio.dataset.url = url;
  audio.src = url;
  audio.play().then(() => ($('tonan').hidden = true), () => ($('tonan').hidden = false));
}

// Baut jeden Bildschirm nur beim Wechsel neu auf, damit Animationen nicht bei jeder Anfrage von vorn beginnen
function zeige(d) {
  stand = d;
  const teil = d.phase === 'countdown' ? 'countdown' : d.phase;
  for (const s of ['anmelden', 'warten', 'countdown', 'lied', 'loesung', 'rang', 'ende']) $(s).hidden = s !== teil;
  const marke = `${d.runde}.${d.i}.${d.phase}`;
  const frisch = marke !== rundeAlt;
  rundeAlt = marke;
  const ich = d.spieler.find((s) => s.id === id);

  if (d.ton) spiele(d.ton);
  else { audio.pause(); delete audio.dataset.url; $('tonan').hidden = true; }
  $('abbruch').hidden = !d.ton && d.phase !== 'countdown';
  $('platte').classList.toggle('dreht', !!d.ton);

  if (d.phase === 'warten') {
    const namen = JSON.stringify(d.spieler.map((s) => s.name));
    if ($('liste').dataset.marke !== namen) {
      $('liste').dataset.marke = namen;
      $('liste').replaceChildren(...d.spieler.map((s) => {
        const li = neu('li', s.id === id ? 'ich' : '');
        li.append(kreis(s), neu('span', 'name', wer(s)), neu('b', '', 'bereit'));
        return li;
      }));
    }
  }
  if (d.phase === 'countdown') {
    const n = String(Math.max(1, Math.ceil(d.rest / 1000)));
    if ($('cd').textContent !== n) { $('cd').textContent = n; $('cd').animate([{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 350); }
  }
  if (d.phase === 'lied') {
    $('kopf').textContent = `Lied ${d.i + 1} von ${d.anzahl}`;
    const sek = Math.ceil(d.rest / 1000);
    $('zahl').textContent = sek;
    $('ring').style.strokeDashoffset = 100 - (d.rest / d.dauer) * 100;
    $('uhr').classList.toggle('knapp', sek <= 5);
    if (frisch) { $('tipp').value = ''; }
    $('form').hidden = ich.dran;
    $('gesendet').hidden = !ich.dran;
    $('meintipp').textContent = ich.tipp;
    const wartet = d.spieler.filter((s) => s.da && !s.dran);
    $('wartet').textContent = ich.dran && wartet.length ? 'Warten auf ' + wartet.map((s) => s.name).join(', ') + ' …' : '';
    const dran = JSON.stringify(d.spieler.map((s) => [s.name, s.dran]));
    if ($('koepfe').dataset.marke !== dran) {
      $('koepfe').dataset.marke = dran;
      $('koepfe').replaceChildren(...d.spieler.map((s) => {
        const e = neu('div', s.dran ? 'kopfchen fertig' : 'kopfchen');
        e.append(kreis(s), neu('small', '', s.name));
        return e;
      }));
    }
  }
  if (d.phase === 'loesung' && frisch) {
    $('cover').src = d.loesung.bild;
    $('titel').textContent = d.loesung.titel;
    $('kuenstler').textContent = d.loesung.kuenstler;
    $('tipps').replaceChildren(...d.spieler.map((s, i) => {
      const li = neu('li', s.treffer ? 'ja' : 'nein');
      li.style.animationDelay = 0.4 + i * 0.25 + 's';
      const t = neu('span', 'name');
      t.append(neu('small', '', wer(s)), neu('strong', '', s.tipp || 'nichts geschrieben'));
      li.append(kreis(s), t, neu('b', '', s.treffer ? '+' + s.treffer : '✗'));
      return li;
    }));
  }
  if (d.phase === 'rang') {
    $('rangkopf').textContent = `Nach Lied ${d.i + 1} von ${d.anzahl}`;
    if (frisch) rangliste($('rangliste'), d.spieler);
    $('gleich').textContent = `Nächstes Lied in ${Math.ceil(d.rest / 1000)} …`;
  }
  if (d.phase === 'ende' && frisch) {
    const rang = [...d.spieler].sort((a, b) => b.punkte - a.punkte);
    const beste = rang.filter((s) => s.punkte === rang[0].punkte);
    $('sieger').textContent = beste.length > 1 ? 'Unentschieden!' : `${beste[0].name} gewinnt!`;
    rangliste($('endstand'), d.spieler);
    konfetti();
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
async function suche([titel, kuenstler, andere, titelAuch]) {
  const url = 'https://itunes.apple.com/search?media=music&entity=song&country=de&limit=15&term=' + encodeURIComponent(titel + ' ' + kuenstler);
  let d;
  try { d = await (await fetch(url)).json(); } catch { d = await jsonp(url); }
  const namen = [kuenstler, ...andere];
  const t = d.results.find((x) => x.previewUrl
    && schlicht(x.trackName).includes(schlicht(titel).slice(0, 8))
    && namen.some((n) => schlicht(x.artistName).includes(schlicht(n)))
    && !/karaoke|tribute|instrumental|cover/i.test(x.trackName + ' ' + x.collectionName));
  return t && { ton: t.previewUrl, titel, kuenstler, namen: [titel, ...titelAuch], bild: t.artworkUrl100.replace('100x100', '300x300') };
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
  if (!$('tipp').value.trim()) return;
  $('tipp').blur();
  await sende('tipp', { i: stand.i, text: $('tipp').value }).catch(() => ($('meldung').textContent = 'Nicht angekommen, nochmal tippen.'));
};
for (let i = 0; i < 28; i++) {
  const f = document.createElement('div');
  f.className = 'flocke'; f.textContent = '❄';
  f.style.cssText = `left:${Math.random() * 95}%;animation-duration:${7 + Math.random() * 9}s;animation-delay:-${Math.random() * 12}s;font-size:${8 + Math.random() * 12}px`;
  document.body.appendChild(f);
}
takt();
