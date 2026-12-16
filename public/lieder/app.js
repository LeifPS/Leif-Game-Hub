// Lieder-Raten: Oberfläche. Den Spielstand führt der Server (src/lieder.js), hier wird gefragt, gezeigt und abgespielt.
// Hörproben und Cover: offene 30-Sekunden-Vorschauen der iTunes-Suche bzw. der iTunes-Charts, geladen im Browser des Gastgebers.
'use strict';
const $ = (id) => document.getElementById(id);
const FARBEN = ['#ff6b6b', '#ffb547', '#ffe066', '#2ee6a6', '#4fd1ff', '#6f8cff', '#c38bff', '#ff8fc4'];
const MODI = [['titel', 'Titel'], ['kuenstler', 'Künstler'], ['beides', 'Beides']];
const ANZAHLEN = [5, 10, 15, 20];
const ZEITEN = [15, 20, 30, 45];
const MODUS_TEXT = { titel: 'Erratet den Titel', kuenstler: 'Erratet, wer singt', beides: 'Titel und Künstler, jedes Feld gibt Punkte' };

const speicher = {
  hol(k, n) { try { const v = localStorage.getItem('lieder.' + k); return v === null ? n : JSON.parse(v); } catch { return n; } },
  setz(k, v) { try { localStorage.setItem('lieder.' + k, JSON.stringify(v)); } catch {} },
};
let id = speicher.hol('id', '');
if (!/^[a-z0-9]{8,24}$/.test(id)) speicher.setz('id', (id = Array.from({ length: 12 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('')));
const profil = { name: speicher.hol('name', ''), farbe: speicher.hol('farbe', Math.floor(Math.random() * 8)), form: speicher.hol('form', 0) };
let gehoert = speicher.hol('gehoert', []);

let katalog = [];
let code = '';              // aktueller Raum
let stand = null;           // letzte Antwort des Servers
let marke = '';             // wechselt bei jedem neuen Bildschirm
let laedt = false;          // Gastgeber holt gerade Lieder
let endeBei = 0;            // performance.now(), wann die aktuelle Phase endet
let tonAus = speicher.hol('tonAus', false);
const audio = $('audio');
const vorladen = new Audio();
vorladen.preload = 'auto';

/* ---------- kleine Helfer ---------- */
const el = (art, klasse, text) => {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
};
function avatar(s, klasse = '') {
  const a = el('div', `avatar f${s.form || 0} ${klasse}`, [...(s.name || '?').trim() || '?'][0].toUpperCase());
  a.style.setProperty('--f', FARBEN[s.farbe || 0]);
  return a;
}
let meldungZeit;
function melde(text, ms = 3200) {
  $('meldung').textContent = text;
  $('meldung').classList.add('an');
  clearTimeout(meldungZeit);
  meldungZeit = setTimeout(() => $('meldung').classList.remove('an'), ms);
}
const tippText = (t, k) => (t && k ? `${t} von ${k}` : t || (k ? 'von ' + k : ''));
const sek = (ms) => (ms / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' s';
const wer = (s) => s.name + (s.id === id ? ' (du)' : '');
const listeVon = (lid) => katalog.find((l) => l.id === lid) || { name: lid, farbe: '#7c6cf0' };
function akzent(farbe) {
  document.documentElement.style.setProperty('--akzent', farbe);
}
const zeigeNur = (teil) => { for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== teil; };

/* ---------- Server ---------- */
async function sende(was, mehr = {}) {
  const r = await fetch('/api/lieder', { method: 'POST', body: JSON.stringify({ id, code, was, ...mehr }) });
  const d = await r.json().catch(() => ({ fehler: 'netz' }));
  if (!r.ok) throw Object.assign(new Error(d.fehler || 'netz'), { status: r.status });
  return d;
}
const profilDaten = () => ({ name: profil.name, farbe: profil.farbe, form: profil.form, gehoert: gehoert.slice(-600) });

async function betreten(c) {
  code = c.toUpperCase();
  try {
    zeige(await sende('mit', profilDaten()));
    adresse();
  } catch (e) {
    code = '';
    melde(e.message === 'kein_raum' ? 'Diesen Raum gibt es nicht.' : e.message === 'voll' ? 'Der Raum ist voll.' : 'Beitreten hat nicht geklappt.');
    zeigeStart();
  }
}
function adresse() {
  const amOrt = location.hostname.startsWith('lieder.');
  const ziel = code ? (amOrt ? '/' + code : '/lieder/?r=' + code) : (amOrt ? '/' : '/lieder/');
  if (location.pathname + location.search !== ziel) history.replaceState(null, '', ziel);
}
const raumLink = () => (location.hostname.startsWith('lieder.') ? location.origin + '/' + code : location.origin + '/lieder/?r=' + code);

let fehlerInFolge = 0;
async function takt() {
  if (code) {
    try {
      zeige(await sende('stand'));
      fehlerInFolge = 0;
    } catch (e) {
      if (e.message === 'unbekannt') await sende('mit', profilDaten()).then(zeige).catch(() => {});
      else if (e.message === 'kein_raum') { melde('Der Raum ist nicht mehr da.'); verlassen(); }
      else if (++fehlerInFolge === 3) melde('Verbindung wackelt, ich versuche es weiter.');
    }
  }
  setTimeout(takt, document.hidden ? 2500 : 600 + Math.random() * 250);
}

/* ---------- Start ---------- */
function zeigeStart() {
  code = ''; stand = null; marke = '';
  $('leiste').hidden = true;
  document.body.classList.remove('leinwand', 'viele');
  zeigeNur('start');
  akzent('#7c6cf0');
  $('coverHg').classList.remove('an');
  audio.pause();
  adresse();
  profilZeichnen();
  raeumeLaden();
}
function profilZeichnen() {
  $('meinAvatar').replaceWith(Object.assign(avatar({ ...profil, name: profil.name || '?' }, 'gross'), { id: 'meinAvatar' }));
  $('farben').replaceChildren(...FARBEN.map((f, i) => {
    const b = el('button', i === profil.farbe ? 'an' : '');
    b.style.background = f; b.type = 'button'; b.setAttribute('aria-label', 'Farbe ' + (i + 1));
    b.onclick = () => { profil.farbe = i; speicher.setz('farbe', i); profilZeichnen(); };
    return b;
  }));
  $('formen').replaceChildren(...[0, 1, 2, 3].map((f) => {
    const b = el('button', f === profil.form ? 'an' : ''); b.type = 'button'; b.setAttribute('aria-label', 'Form ' + (f + 1));
    b.append(avatar({ form: f, farbe: profil.farbe, name: ' ' }));
    b.onclick = () => { profil.form = f; speicher.setz('form', f); profilZeichnen(); };
    return b;
  }));
}
let raeumeZeit;
async function raeumeLaden() {
  clearTimeout(raeumeZeit);
  if (code) return;
  try {
    const liste = await (await fetch('/api/lieder/raeume')).json();
    const marke2 = JSON.stringify(liste);
    if ($('raeume').dataset.m !== marke2) {
      $('raeume').dataset.m = marke2;
      $('raeume').replaceChildren(...(liste.length ? liste.map((r, i) => {
        const b = el('button', 'raum zweit');
        b.style.animationDelay = i * 0.05 + 's';
        const t = el('span'); t.append(el('strong', '', listeVon(r.liste).name), `${r.host} und ${r.spieler - 1 === 1 ? 'eine weitere Person' : r.spieler - 1 + ' weitere'}`);
        if (r.spieler === 1) t.lastChild.textContent = r.host + ' wartet allein';
        b.append(el('b', '', r.code), t, el('em', r.phase === 'warten' || r.phase === 'ende' ? '' : 'spielt', r.phase === 'warten' || r.phase === 'ende' ? 'wartet' : 'spielt'));
        b.onclick = () => nameDa() && betreten(r.code);
        return b;
      }) : [el('div', 'leerhinweis', 'Gerade ist kein Raum offen. Erstelle einen und stelle ihn auf öffentlich.')]));
    }
  } catch {}
  raeumeZeit = setTimeout(raeumeLaden, 4000);
}
function nameDa() {
  profil.name = $('name').value.trim();
  if (!profil.name) { $('name').focus(); $('name').animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); melde('Gib zuerst deinen Namen ein.'); return false; }
  speicher.setz('name', profil.name);
  tonFreischalten();
  return true;
}

/* ---------- Bildschirme ---------- */
function zeige(d) {
  if (!d || !d.code) return;
  stand = d;
  const neueMarke = `${d.runde}.${d.i}.${d.phase}`;
  const frisch = neueMarke !== marke;
  marke = neueMarke;
  endeBei = performance.now() + d.rest;
  const ich = d.spieler.find((s) => s.id === id);
  const binHost = d.host === id;
  $('leiste').hidden = false;
  document.body.classList.toggle('viele', d.spieler.length > 8);
  const leinwand = d.beamer && d.host === id;
  document.body.classList.toggle('leinwand', leinwand);
  $('vollbild').hidden = !leinwand || !document.documentElement.requestFullscreen;
  $('tonKnopf').hidden = d.beamer && !leinwand;
  $('codeChip').textContent = d.code;
  akzent(listeVon(d.einst.liste).farbe);
  zeigeNur({ warten: 'lobby', countdown: 'countdown' }[d.phase] || d.phase);
  ton(d);
  $('coverHg').classList.toggle('an', !!d.loesung && d.phase !== 'ende');
  if (d.loesung && $('coverHg').dataset.h !== d.loesung.h) {
    const hg = $('coverHg'), url = d.loesung.bild, h = d.loesung.h;
    hg.dataset.h = h;
    hg.style.backgroundImage = 'none';
    if (url) { const vor = new Image(); vor.onload = () => { if (hg.dataset.h === h) hg.style.backgroundImage = `url("${url}")`; }; vor.src = url; }
  }
  if (d.loesung && !gehoert.includes(d.loesung.h)) { gehoert = [...gehoert, d.loesung.h].slice(-1500); speicher.setz('gehoert', gehoert); }

  if (d.phase === 'warten') lobby(d, binHost, frisch);
  if (d.phase === 'countdown') {
    $('cdListe').textContent = listeVon(d.einst.liste).name + ', ' + d.anzahl + ' Lieder';
    $('cdModus').textContent = MODUS_TEXT[d.einst.modus];
  }
  if (d.phase === 'lied') lied(d, ich, frisch);
  if (d.phase === 'loesung' && frisch) loesung(d);
  if (d.phase === 'rang' && frisch) {
    const ichR = d.spieler.find((s) => s.id === id);
    const meinPlatz = ichR ? 1 + d.spieler.filter((x) => x.punkte > ichR.punkte).length : 0;
    $('rangKopf').textContent = `Nach Lied ${d.i + 1} von ${d.anzahl}` + (meinPlatz ? `, du bist auf Platz ${meinPlatz} von ${d.spieler.length}` : '');
    rangliste($('rangliste'), d.spieler, true, d.beamer && d.host === id ? 10 : 0);
    $('rangBalken').animate([{ width: '0%' }, { width: '100%' }], { duration: d.rest, fill: 'forwards' });
  }
  if (d.phase === 'ende') ende(d, binHost, frisch);
}

function lobby(d, binHost, frisch) {
  if (frisch) {
    $('codeGross').replaceChildren(...[...d.code].map((b) => el('span', '', b)));
    window.scrollTo({ top: 0 });
  }
  const da = d.spieler.filter((s) => s.da);
  $('anzahlSpieler').textContent = da.length;
  const m = JSON.stringify(d.spieler.map((s) => [s.id, s.name, s.farbe, s.form, s.da, d.host]));
  if ($('spielerGitter').dataset.m !== m) {
    $('spielerGitter').dataset.m = m;
    $('spielerGitter').replaceChildren(...d.spieler.map((s) => {
      const k = el('div', 'spieler' + (s.id === id ? ' ich' : '') + (s.da ? '' : ' weg'));
      k.append(avatar(s), el('span', 'name', wer(s)));
      if (s.id === d.host) k.append(el('small', '', 'Gastgeber'));
      return k;
    }));
  }
  const em = JSON.stringify([d.einst, d.offen, binHost, katalog.length]);
  if ($('lobby').dataset.m !== em) {
    $('lobby').dataset.m = em;
    for (const [box, charts] of [[$('listenFest'), false], [$('listenCharts'), true]]) {
      box.classList.toggle('zu', !binHost);
      box.replaceChildren(...katalog.filter((l) => !!l.charts === charts).map((l) => {
        const b = el('button', 'liste-k' + (l.id === d.einst.liste ? ' an' : ''));
        b.style.setProperty('--f', l.farbe);
        b.append(el('em', '', l.charts ? 'live' : l.anzahl + ' Lieder'), el('strong', '', l.name), el('small', '', l.text));
        b.onclick = () => binHost && einstellen({ liste: l.id });
        return b;
      }));
    }
    const felder = {
      modus: MODI.map(([w, t]) => [w, t, d.einst.modus === w]),
      anzahl: ANZAHLEN.map((n) => [n, String(n), d.einst.anzahl === n]),
      zeit: ZEITEN.map((n) => [n, n + ' s', d.einst.zeit === n]),
      offen: [[false, 'Privat', !d.offen], [true, 'Öffentlich', d.offen]],
    };
    for (const seg of document.querySelectorAll('.segment')) {
      const f = seg.dataset.feld;
      seg.classList.toggle('zu', !binHost);
      seg.replaceChildren(...felder[f].map(([wert, text, an]) => {
        const b = el('button', an ? 'an' : '', text);
        b.onclick = () => binHost && einstellen({ [f]: wert });
        return b;
      }));
    }
  }
  $('startKnopf').hidden = !binHost;
  $('wartetHost').hidden = binHost;
  $('wartetHost').textContent = d.beamer ? 'Gleich geht es an der Tafel los.' : `Warte, bis ${d.spieler.find((s) => s.id === d.host)?.name || 'der Gastgeber'} die Runde startet.`;
  if (d.beamer && binHost) {
    const t = $('beitrittText');
    if (t.dataset.c !== d.code) {
      t.dataset.c = d.code;
      t.replaceChildren('QR-Code scannen oder auf ', el('b', '', location.host), ' den Code eingeben');
    }
  }
  // QR-Code mit dem Raumlink: Handy-Kamera drauf halten und man ist im Raum
  const qrZeigen = d.beamer && binHost && typeof qrcode === 'function';
  $('qr').hidden = !qrZeigen;
  if (qrZeigen && $('qr').dataset.c !== d.code) {
    $('qr').dataset.c = d.code;
    const q = qrcode(0, 'M');
    q.addData(raumLink());
    q.make();
    $('qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  }
  if (!(d.beamer && binHost) && $('beitrittText').dataset.c) { delete $('beitrittText').dataset.c; $('beitrittText').textContent = 'Code eintippen oder Link schicken'; }
  if (!laedt) $('startKnopf').textContent = d.beamer ? (da.length ? `Runde starten (${da.length} dabei)` : 'Warte auf Mitspieler') : da.length < 2 ? 'Runde starten (auch allein)' : 'Runde starten';
  if (!laedt) $('startKnopf').disabled = d.beamer && !da.length;
}
async function einstellen(e) {
  try { zeige(await sende('einstellen', { einst: e })); } catch { melde('Das hat nicht geklappt.'); }
}

function lied(d, ich, frisch) {
  const m = d.einst.modus;
  if (frisch) {
    $('fortschritt').replaceChildren(...Array.from({ length: d.anzahl }, (_, i) => el('i', i < d.i ? 'fertig' : i === d.i ? 'jetzt' : '')));
    $('liedKopf').textContent = `Lied ${d.i + 1} von ${d.anzahl}`;
    $('tippT').value = ''; $('tippK').value = ''; entwurfAlt = '';
    $('tippT').hidden = m === 'kuenstler'; $('tippK').hidden = m === 'titel';
    $('tippT').enterKeyHint = m === 'beides' ? 'next' : 'send';
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => (m === 'kuenstler' ? $('tippK') : $('tippT')).focus(), 300);
  }
  // Auf der Leinwand wird nicht getippt, sie zeigt nur, wie viele schon abgegeben haben
  $('tippForm').hidden = !ich || ich.dran;
  $('abgegeben').hidden = !ich || !ich.dran;
  if (ich) $('meinTipp').textContent = tippText(ich.tipp.t, ich.tipp.k);
  $('tafelHinweis').hidden = !(d.beamer && ich);
  const da = d.spieler.filter((s) => s.da);
  $('abgabeZahl').hidden = !!ich;
  $('abgabeZahl').textContent = `${da.filter((s) => s.dran).length} von ${da.length} haben abgegeben`;
  const fehlt = d.spieler.filter((s) => s.da && !s.dran);
  $('wartetAuf').textContent = !fehlt.length ? '' : fehlt.length > 3 ? `Warte auf ${fehlt.length} Mitspieler` : 'Warte auf ' + fehlt.map((s) => s.name).join(', ');
  const km = JSON.stringify(d.spieler.map((s) => [s.id, s.dran, s.da]));
  if ($('koepfe').dataset.m !== km) {
    $('koepfe').dataset.m = km;
    $('koepfe').replaceChildren(...d.spieler.filter((s) => s.da).map((s) => {
      const k = el('div', 'kopf' + (s.dran ? ' fertig' : ''));
      k.append(avatar(s), el('span', '', s.name));
      return k;
    }));
  }
}

function loesung(d) {
  // Neues Bild-Element statt nur src tauschen: sonst bleibt das alte Cover stehen, bis das neue geladen ist
  const bild = new Image();
  bild.id = 'cover'; bild.alt = ''; bild.className = 'laedt';
  bild.onload = bild.onerror = () => bild.classList.remove('laedt');
  if (d.loesung.bild) bild.src = d.loesung.bild; else bild.onerror();
  $('cover').replaceWith(bild);
  $('lTitel').textContent = d.loesung.t;
  $('lKuenstler').textContent = d.loesung.k;
  const m = d.einst.modus;
  const mit = d.spieler.filter((s) => s.da || s.dran);
  const richtig = mit.filter((s) => s.treffer - s.bonus > 0).length;
  $('statistik').textContent = mit.length > 1 ? `${richtig} von ${mit.length} lagen richtig` : '';
  // Im Leinwand-Raum sieht jeder auf dem Handy zuerst sein eigenes Ergebnis
  const ich = d.spieler.find((s) => s.id === id);
  $('meinErgebnis').hidden = !(d.beamer && ich);
  if (d.beamer && ich) {
    const gut = ich.treffer > 0;
    $('meinErgebnis').className = 'mein-ergebnis ' + (gut ? 'gut' : 'schlecht');
    const platz = 1 + d.spieler.filter((x) => x.punkte > ich.punkte).length;
    $('meinErgebnis').replaceChildren(el('strong', '', gut ? 'Richtig, +' + ich.treffer : ich.dran ? 'Leider falsch' : 'Zu spät'), el('span', '', `Platz ${platz} von ${d.spieler.length}, ${ich.punkte} Punkte`));
  }
  const sortiert = [...d.spieler].filter((s) => s.da || s.dran).sort((a, b) => b.treffer - a.treffer);
  $('tipps').replaceChildren(...sortiert.map((s, i) => {
    const z = el('div', 'zeile' + (s.id === id ? ' ich' : '') + (s.treffer ? ' richtig' : ''));
    z.style.animationDelay = 0.5 + Math.min(i, 10) * 0.12 + 's';
    const mitte = el('div', 'mitte');
    const tipp = tippText(m !== 'kuenstler' ? s.tipp.t : '', m !== 'titel' ? s.tipp.k : '');
    mitte.append(el('small', '', wer(s)), el('strong', '', tipp || 'nichts abgegeben'));
    const rechts = el('div', 'rechts');
    const anzahlRichtig = (s.richtig.t ? 1 : 0) + (s.richtig.k ? 1 : 0);
    let pille;
    if (m === 'beides' && anzahlRichtig === 1) pille = el('span', 'pille halb', s.richtig.t ? 'Titel richtig' : 'Künstler richtig');
    else pille = el('span', 'pille ' + (anzahlRichtig ? 'gut' : 'schlecht'), anzahlRichtig ? 'richtig' : s.dran ? 'falsch' : 'zu spät');
    rechts.append(pille);
    if (s.treffer) rechts.append(el('span', 'plus', '+' + s.treffer));
    if (s.serie >= 2) rechts.append(el('span', 'pille serie', 'Serie ' + s.serie));
    z.append(avatar(s), mitte, rechts);
    return z;
  }));
}

// Rangliste: startet in der Reihenfolge vor dem Lied, zeigt die alten Plätze und schiebt sich dann auf die neuen
function rangliste(box, spieler, schieben, max = 0) {
  const alt = (s) => s.punkte - s.treffer;
  let vorher = [...spieler].sort((a, b) => alt(b) - alt(a));
  let jetzt = [...spieler].sort((a, b) => b.punkte - a.punkte);
  if (max && jetzt.length > max) {
    const oben = new Set(jetzt.slice(0, max).map((s) => s.id));
    jetzt = jetzt.filter((s) => oben.has(s.id)); vorher = vorher.filter((s) => oben.has(s.id));
  }
  const spitze = Math.max(1, jetzt[0]?.punkte || 0);
  const platzAlt = (s) => 1 + spieler.filter((x) => alt(x) > alt(s)).length;
  const platzNeu = (s) => 1 + spieler.filter((x) => x.punkte > s.punkte).length;
  // Vor dem ersten Lied hatte niemand Punkte, da gibt es keinen alten Platz
  const ersteWertung = spieler.every((s) => alt(s) === 0);
  const zeilen = new Map((schieben ? vorher : jetzt).map((s, i) => {
    const z = el('div', 'zeile' + (s.id === id ? ' ich' : ''));
    z.style.animationDelay = Math.min(i, 12) * 0.05 + 's';
    const saeule = el('i', 'saeule'); saeule.style.background = FARBEN[s.farbe];
    saeule.style.width = ((schieben ? alt(s) : s.punkte) / spitze) * 100 + '%';
    const platz = el('span', 'platz', String(schieben ? platzAlt(s) : platzNeu(s)));
    const mitte = el('div', 'mitte'); mitte.append(el('strong', '', wer(s)));
    const info = el('small', 'bewegung');
    if (s.serie >= 2 && schieben) info.textContent = 'Serie ' + s.serie;
    mitte.append(info);
    const rechts = el('div', 'rechts');
    const p = el('span', 'punkte', String(schieben ? alt(s) : s.punkte));
    rechts.append(p);
    if (schieben && s.treffer) rechts.append(el('span', 'plus', '+' + s.treffer));
    z.append(saeule, platz, avatar(s), mitte, rechts);
    if (schieben) hochzaehlen(p, alt(s), s.punkte);
    return [s.id, { z, saeule, s, platz, info }];
  }));
  box.replaceChildren(...[...zeilen.values()].map((x) => x.z));
  if (!schieben) return;
  setTimeout(() => {
    const oben = new Map([...zeilen].map(([k, x]) => [k, x.z.getBoundingClientRect().top]));
    box.append(...jetzt.map((s) => zeilen.get(s.id).z));
    for (const [k, x] of zeilen) {
      x.saeule.style.width = (x.s.punkte / spitze) * 100 + '%';
      const weg = oben.get(k) - x.z.getBoundingClientRect().top;
      if (weg) x.z.animate([{ transform: `translateY(${weg}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.3,.5,1)' });
      const vonPlatz = platzAlt(x.s), nachPlatz = platzNeu(x.s), diff = vonPlatz - nachPlatz;
      x.platz.textContent = nachPlatz;
      if (diff) x.platz.animate([{ transform: 'scale(1.7)', color: diff > 0 ? '#2ee6a6' : '#ff5c7a' }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
      if (!ersteWertung) {
        const pille = el('span', 'pille ' + (diff > 0 ? 'gut' : diff < 0 ? 'schlecht' : 'gleich'),
          diff > 0 ? `${diff} ${diff === 1 ? 'Platz' : 'Plätze'} hoch` : diff < 0 ? `${-diff} ${diff === -1 ? 'Platz' : 'Plätze'} runter` : 'gleich geblieben');
        pille.title = `vorher Platz ${vonPlatz}`;
        x.info.replaceChildren(pille, diff ? ` vorher ${vonPlatz}.` : '');
      }
    }
    const ich = zeilen.get(id);
    if (ich && box.children.length > 6) ich.z.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, 1300);
}
function hochzaehlen(e, von, bis) {
  const t0 = performance.now();
  const schritt = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0 - 600) / 1000));
    e.textContent = Math.round(von + (bis - von) * (1 - (1 - p) ** 3));
    if (p < 1) requestAnimationFrame(schritt);
  };
  e.textContent = von;
  requestAnimationFrame(schritt);
}

function ende(d, binHost, frisch) {
  $('zurueck').hidden = !binHost;
  $('wartetHost2').hidden = binHost;
  $('wartetHost2').textContent = 'Der Gastgeber kann eine neue Runde starten.';
  if (!frisch) return;
  window.scrollTo({ top: 0 });
  const rang = [...d.spieler].filter((s) => s.punkte > 0 || s.da).sort((a, b) => b.punkte - a.punkte);
  const beste = rang.filter((s) => s.punkte === rang[0]?.punkte);
  $('sieger').textContent = !rang.length || !rang[0].punkte ? 'Niemand hat getroffen' : beste.length > 1 ? 'Unentschieden!' : beste[0].id === id ? 'Du gewinnst!' : beste[0].name + ' gewinnt!';
  $('podest').replaceChildren(...[[rang[1], 'p2', 2], [rang[0], 'p1', 1], [rang[2], 'p3', 3]].filter(([s]) => s).map(([s, k, n]) => {
    const st = el('div', 'stufe ' + k);
    const sockel = el('div', 'sockel', String(n)); sockel.append(el('small', '', s.punkte + ' P.'));
    st.append(avatar(s), el('span', 'name', s.name), sockel);
    return st;
  }));
  const ehren = [];
  const serie = [...d.spieler].sort((a, b) => b.besteSerie - a.besteSerie)[0];
  if (serie?.besteSerie >= 2) ehren.push(['Längste Serie', serie.name, serie.besteSerie + ' richtig in Folge']);
  const schnell = d.spieler.filter((s) => s.schnellste !== null).sort((a, b) => a.schnellste - b.schnellste)[0];
  if (schnell) ehren.push(['Schnellste Antwort', schnell.name, 'nach ' + sek(schnell.schnellste)]);
  $('ehren').replaceChildren(...ehren.map(([a, b, c], i) => {
    const e = el('div', 'ehre'); e.style.animationDelay = 1.6 + i * 0.15 + 's';
    e.append(el('small', '', a), el('strong', '', b), el('span', '', c));
    return e;
  }));
  if (rang.length > 3) rangliste($('endstand'), rang.slice(3), false); else $('endstand').replaceChildren();
  $('verlauf').replaceChildren(...(d.verlauf || []).map((l, i) => {
    const k = el('div'); k.style.animationDelay = 0.04 * i + 's';
    const img = el('img'); img.src = l.bild || ''; img.alt = ''; img.loading = 'lazy';
    k.append(img, el('strong', '', l.t), el('span', '', l.k));
    return k;
  }));
  if (rang.length && rang[0].punkte) konfetti();
}
function konfetti() {
  for (let i = 0; i < 90; i++) {
    const k = el('div', 'konfetti');
    k.style.cssText = `left:${Math.random() * 100}%;background:${FARBEN[i % 8]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2.2 + Math.random() * 2.2}s;--x:${Math.random() * 120 - 60}px;--r:${Math.random() * 1400 - 700}deg`;
    document.body.appendChild(k);
    setTimeout(() => k.remove(), 6000);
  }
}

/* ---------- Uhr und Ton ---------- */
function uhr() {
  if (stand) {
    const rest = Math.max(0, endeBei - performance.now());
    if (stand.phase === 'lied') {
      $('ring').style.strokeDashoffset = String(1000 - (rest / stand.dauer) * 1000);
      const s = Math.ceil(rest / 1000);
      if ($('zeit').textContent !== String(s)) $('zeit').textContent = s;
      $('lied').querySelector('.plattenteller').classList.toggle('knapp', s <= 5);
    }
    if (stand.phase === 'countdown') {
      const n = String(Math.max(1, Math.ceil(rest / 1000)));
      if ($('cd').textContent !== n) { $('cd').textContent = n; $('cd').animate([{ transform: 'scale(1.8)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.9,.3,1.3)' }); }
    }
  }
  requestAnimationFrame(uhr);
}
let tonFrei = false;
function tonFreischalten() {
  if (tonFrei) return;
  tonFrei = true;
  // iPhone spielt erst ab, wenn das Abspielen einmal durch einen Tipp ausgelöst wurde
  audio.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  audio.play().catch(() => {});
}
function ton(d) {
  const spielen = d.ton && (d.phase === 'lied' || d.phase === 'loesung') && (!d.beamer || d.host === id);
  $('platte').classList.toggle('laeuft', d.phase === 'lied');
  document.querySelector('.eq.breit').classList.toggle('still', d.phase !== 'lied');
  if (d.naechster && (!d.beamer || d.host === id) && vorladen.dataset.url !== d.naechster) { vorladen.dataset.url = d.naechster; vorladen.src = d.naechster; }
  if (!spielen) { audio.pause(); return; }
  audio.muted = tonAus;
  audio.loop = d.einst.zeit > 30;
  if (audio.dataset.url !== d.ton) {
    audio.dataset.url = d.ton;
    audio.src = d.ton;
    const schon = (d.dauer - d.rest) / 1000;
    if (d.phase === 'lied' && schon > 1.5) audio.addEventListener('loadedmetadata', () => { audio.currentTime = schon % 30; }, { once: true });
  }
  if (audio.paused) audio.play().then(() => ($('tonFrei').hidden = true), () => ($('tonFrei').hidden = d.phase !== 'lied'));
}

/* ---------- Gastgeber: Lieder holen ---------- */
function jsonp(url) {
  return new Promise((ok, nein) => {
    const cb = 'lr' + Math.random().toString(36).slice(2), s = document.createElement('script');
    const weg = () => { clearTimeout(t); s.remove(); delete window[cb]; };
    const t = setTimeout(() => { weg(); nein(new Error('zeit')); }, 9000);
    window[cb] = (d) => { weg(); ok(d); };
    s.onerror = () => { weg(); nein(new Error('netz')); };
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.head.appendChild(s);
  });
}
async function holeJson(url) {
  try { const r = await fetch(url); if (!r.ok) throw 0; return await r.json(); } catch { return jsonp(url); }
}
const schlicht = (s) => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
const SCHLECHT = /karaoke|tribute|instrumental|\blive\b|acoustic|cover|made famous|piano|lullaby|sped up|slowed|8-bit|remix|in the style/i;
async function sucheLied(k) {
  const kern = k.t.replace(/\([^)]*\)/g, '').trim() || k.t.replace(/[()]/g, '');
  const d = await holeJson('https://itunes.apple.com/search?media=music&entity=song&country=de&limit=25&term=' + encodeURIComponent(kern + ' ' + k.k));
  const namen = [k.k, ...(k.ka || [])].map(schlicht).filter(Boolean);
  const nk = schlicht(kern).slice(0, 14);
  const eigen = SCHLECHT.test(k.t);
  const x = (d.results || []).find((x) => x.previewUrl && x.kind === 'song'
    && schlicht(x.trackName).includes(nk)
    && namen.some((n) => schlicht(x.artistName).includes(n))
    && (eigen || !SCHLECHT.test(x.trackName + ' ' + (x.collectionName || ''))));
  return x ? { h: k.h, ton: x.previewUrl, bild: x.artworkUrl100.replace('100x100bb', '400x400bb') } : null;
}
async function charts(genre) {
  const d = await holeJson(`https://itunes.apple.com/de/rss/topsongs/limit=100${genre ? '/genre=' + genre : ''}/json`);
  return (d.feed.entry || []).map((e) => ({
    t: e['im:name'].label, k: e['im:artist'].label,
    ton: (e.link || []).find((l) => l.attributes.rel === 'enclosure')?.attributes.href,
    bild: (e['im:image'] || []).at(-1)?.label.replace(/\d+x\d+bb/, '400x400bb'),
  })).filter((x) => x.ton);
}
async function rundeStarten() {
  if (laedt) return;
  tonFreischalten();
  laedt = true;
  const knopf = $('startKnopf');
  knopf.disabled = true;
  knopf.textContent = 'Lieder werden geladen';
  try {
    const v = await sende('vorschlag');
    let pool;
    if (v.charts) {
      knopf.textContent = 'Charts werden geladen';
      pool = await charts(listeVon(v.einst.liste).genre);
    } else {
      pool = []; let fertig = 0, n = 0;
      const ziel = v.einst.anzahl;
      const arbeiter = async () => {
        while (n < v.kandidaten.length && pool.length < ziel + 2) {
          const k = v.kandidaten[n++];
          const r = await sucheLied(k).catch(() => null);
          if (r) pool.push(r);
          knopf.textContent = `Lieder werden geladen: ${Math.min(ziel, pool.length)} von ${ziel}`;
          fertig++;
        }
      };
      await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    }
    if (pool.length < 3) throw new Error('lieder');
    zeige(await sende('start', { pool }));
  } catch (e) {
    melde('Die Lieder ließen sich nicht laden. Kurz warten und nochmal versuchen.', 4500);
  }
  laedt = false;
  knopf.disabled = false;
  if (stand) lobby(stand, stand.host === id, false);
}

/* ---------- Bedienung ---------- */
$('name').value = profil.name;
$('name').oninput = () => { profil.name = $('name').value.trim(); speicher.setz('name', profil.name); profilZeichnen(); };
$('leinwandKnopf').onclick = async () => {
  tonFreischalten();
  $('leinwandKnopf').disabled = true;
  try { code = ''; const d = await sende('neu', { beamer: true, offen: false, gehoert: gehoert.slice(-600) }); code = d.code; zeige(d); adresse(); }
  catch { melde('Der Raum ließ sich nicht erstellen.'); }
  $('leinwandKnopf').disabled = false;
};
$('vollbild').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
$('erstellen').onclick = async () => {
  if (!nameDa()) return;
  $('erstellen').disabled = true;
  try { code = ''; const d = await sende('neu', { ...profilDaten(), offen: false }); code = d.code; zeige(d); adresse(); }
  catch { melde('Der Raum ließ sich nicht erstellen.'); }
  $('erstellen').disabled = false;
};
$('codeEingabe').oninput = () => { $('codeEingabe').value = $('codeEingabe').value.toUpperCase().replace(/[^A-Z]/g, ''); };
$('beitretenForm').onsubmit = (e) => {
  e.preventDefault();
  const c = $('codeEingabe').value;
  if (c.length !== 4) return melde('Der Code hat vier Buchstaben.');
  if (nameDa()) betreten(c);
};
$('startKnopf').onclick = rundeStarten;
$('zurueck').onclick = () => sende('raum').then(zeige).catch(() => {});
function verlassen() {
  const alt = code;
  code = '';
  if (alt) fetch('/api/lieder', { method: 'POST', body: JSON.stringify({ id, code: alt, was: 'gehen' }), keepalive: true }).catch(() => {});
  zeigeStart();
}
$('gehen').onclick = () => {
  if (stand && !['warten', 'ende'].includes(stand.phase) && !confirm('Raum wirklich verlassen?')) return;
  verlassen();
};
$('codeChip').onclick = () => navigator.clipboard?.writeText(code).then(() => melde('Code ' + code + ' kopiert'));
$('kopieren').onclick = $('codeChip').onclick;
$('teilen').onclick = async () => {
  const url = raumLink();
  if (navigator.share) return navigator.share({ title: 'Lieder-Raten', text: 'Komm in meinen Raum: ' + code, url }).catch(() => {});
  await navigator.clipboard?.writeText(url);
  melde('Link kopiert');
};
function tonKnopf() { $('tonKnopf').textContent = tonAus ? 'Ton aus' : 'Ton an'; audio.muted = tonAus; }
$('tonKnopf').onclick = () => { tonAus = !tonAus; speicher.setz('tonAus', tonAus); tonKnopf(); tonFreischalten(); };
$('tonFrei').onclick = () => audio.play().then(() => ($('tonFrei').hidden = true), () => {});
// Was im Feld steht, geht nebenbei an den Server: läuft die Zeit ab, zählt es trotzdem
let entwurfZeit, entwurfAlt = '';
function entwurfSenden() {
  clearTimeout(entwurfZeit);
  if (!stand || stand.phase !== 'lied') return;
  const d = { runde: stand.runde, i: stand.i, t: $('tippT').value.trim(), k: $('tippK').value.trim() };
  const m = JSON.stringify(d);
  if (m === entwurfAlt) return;
  entwurfAlt = m;
  sende('entwurf', d).catch(() => { entwurfAlt = ''; });
}
for (const f of [$('tippT'), $('tippK')]) {
  f.addEventListener('input', () => {
    clearTimeout(entwurfZeit);
    const rest = endeBei - performance.now();
    entwurfZeit = setTimeout(entwurfSenden, rest < 2500 ? 0 : 350);
  });
  f.addEventListener('blur', entwurfSenden);
}
$('tippT').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && stand?.einst.modus === 'beides' && !$('tippK').value) { e.preventDefault(); $('tippK').focus(); }
});
$('tippForm').onsubmit = async (e) => {
  e.preventDefault();
  const m = stand.einst.modus, t = $('tippT').value.trim(), k = $('tippK').value.trim();
  if (m === 'titel' && !t) return $('tippT').focus();
  if (m === 'kuenstler' && !k) return $('tippK').focus();
  if (m === 'beides' && !t && !k) return $('tippT').focus();
  document.activeElement?.blur();
  try { zeige(await sende('tipp', { i: stand.i, t, k })); } catch { melde('Nicht angekommen, bitte nochmal.'); }
};

/* ---------- Los ---------- */
(async () => {
  tonKnopf();
  try { katalog = await (await fetch('/lieder/listen.json')).json(); } catch {}
  const ausPfad = /^\/([A-Za-z]{4})\/?$/.exec(location.pathname)?.[1] || new URLSearchParams(location.search).get('r');
  zeigeStart();
  if (ausPfad && /^[A-Za-z]{4}$/.test(ausPfad)) {
    $('codeEingabe').value = ausPfad.toUpperCase();
    if (profil.name) betreten(ausPfad);
    else { $('name').focus(); melde('Gib deinen Namen ein und tippe auf Beitreten.'); }
  }
  takt();
  requestAnimationFrame(uhr);
})();
