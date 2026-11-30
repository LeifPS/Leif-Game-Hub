/* Adventskalender 2026 (Seite #advent im Hub). Server: src/advent.js.
   Die Türchen sind Ausschnitte aus dem Hintergrundbild mit aufgemaltem Rahmen und Zahl. Beim Öffnen klappt genau dieses Bildstück
   wie eine echte Tür auf, dahinter liegt das Fach mit dem Inhalt. Was drin ist, liefert der Server erst nach dem Öffnen. */
(function () {
  'use strict';
  // Lage der Türchen in Prozent des Bildes (links, oben, Breite, Höhe). Große Türchen an den Sondertagen sitzen an passenden Orten:
  // 6 Bäckerei (Cookie RNG II), 13 Eisbahn (Ball gegen Ball), 20 Musikbühne (Tonlinge), 24 Santas Werkstatt (Santa Clicker).
  var K = 6.2, H = 9.5;
  var LAGE = {
    1: [1.2, 53, K, H], 2: [23, 33, K, H], 3: [31, 30, K, H], 4: [41, 32, K, H], 5: [38.5, 4, K, H],
    6: [7.8, 36.5, 12.6, 16], 7: [22, 8, K, H], 8: [2, 63, K, H], 9: [55.5, 24, K, H], 10: [46, 50, K, H],
    11: [69.5, 4, K, H], 12: [67.5, 28, K, H], 13: [29, 66, 12, 13], 14: [80, 32, K, H], 15: [90.5, 32, K, H],
    16: [65.5, 71, K, H], 17: [12, 82, K, H], 18: [58, 88, K, H], 19: [83, 17, K, H], 20: [80, 57, 13, 17],
    21: [63.5, 62, K, H], 22: [9, 6, K, H], 23: [53.5, 72, K, H], 24: [52.7, 35, 10.5, 17],
  };
  var SPEZIAL = { 6: 1, 13: 1, 20: 1, 24: 1 };
  var BILD = 'advent/bild.webp?v=1';

  var stand = null, geladenUm = 0, wurzel = null, uhrTimer = null, spielRahmen = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(m, p, b) { return window.LghKonto && LghKonto.advent ? LghKonto.advent(m, p, b) : Promise.resolve({ ok: false, status: 0, j: {} }); }

  // Sekunden bis zum nächsten Türchen, fortgeschrieben seit dem Laden
  function restSek() { return stand && stand.naechstes != null ? Math.max(0, stand.naechstes - Math.floor((Date.now() - geladenUm) / 1000)) : null; }
  function dauerText(s) {
    var t = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    var z = function (n) { return (n < 10 ? '0' : '') + n; };
    var box = function (w, l) { return '<span>' + w + '<small>' + l + '</small></span>'; };
    return (t ? box(t, t === 1 ? 'Tag' : 'Tage') : '') + box(z(h), 'Std') + box(z(m), 'Min') + box(z(x), 'Sek');
  }

  /* ---------- Symbole im Fach ---------- */
  var FACH_ICON = {
    spiel: '<svg viewBox="0 0 24 24"><path d="M7 8h10a4 4 0 0 1 4 4v1.5a3 3 0 0 1-5.4 1.8L14.5 14h-5l-1.1 1.3A3 3 0 0 1 3 13.5V12a4 4 0 0 1 4-4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 10.5v3M6.5 12h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="11" r="1.1" fill="currentColor"/><circle cx="17.6" cy="13" r="1.1" fill="currentColor"/></svg>',
    info: '<svg viewBox="0 0 24 24"><path d="M12 3.4l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.7l6-.8z" fill="currentColor"/></svg>',
    spezial: '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="7" width="18" height="3.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 10 7 12 7zm0 0c1.5-3 5-3.5 5-1.2C17 7 14 7 12 7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  };
  function fachInhalt(t) {
    if (!t) return '';
    if (t.typ === 'symbol') { var u = 'url(icons/' + esc(t.symbol) + '.svg)'; return '<i class="adv-sym" style="-webkit-mask-image:' + u + ';mask-image:' + u + '"></i>'; }
    return FACH_ICON[t.typ] || FACH_ICON.info;
  }

  /* ---------- Aufbau ---------- */
  function tuerHtml(n) {
    var l = LAGE[n], x = l[0], y = l[1], w = l[2], h = l[3];
    var t = stand && stand.tueren[n], heute = stand ? stand.heute : 0;
    var kl = 'adv-tuer' + (SPEZIAL[n] ? ' spezial' : '') + (t ? ' offen' : '') + (!t && n <= heute ? ' bereit' : '') + (n === heute && !t ? ' heute' : '') + (n > heute ? ' zu' : '');
    var bg = 'background-image:url(' + BILD + ');background-size:' + (10000 / w).toFixed(3) + '% ' + (10000 / h).toFixed(3) + '%;background-position:' + (x / (100 - w) * 100).toFixed(3) + '% ' + (y / (100 - h) * 100).toFixed(3) + '%';
    return '<button type="button" class="' + kl + '" data-tag="' + n + '" style="left:' + x + '%;top:' + y + '%;width:' + w + '%;height:' + h + '%" aria-label="Türchen ' + n + (t ? ', geöffnet' : n > heute ? ', noch zu' : '') + '">' +
      '<span class="adv-fach">' + fachInhalt(t) + '</span>' +
      '<span class="adv-blatt"><span class="adv-vorne" style="' + bg + '"><span class="adv-zahl">' + n + '</span></span><span class="adv-hinten"></span></span></button>';
  }
  function kopfText() {
    if (!stand) return 'Lädt …';
    var r = restSek();
    if (stand.heute === 0) return 'Das erste Türchen öffnet sich in <span class="adv-uhr">' + dauerText(r || 0) + '</span>';
    if (r == null) return 'Alle Türchen sind da. Frohe Weihnachten!';
    return 'Nächstes Türchen in <span class="adv-uhr">' + dauerText(r) + '</span>';
  }
  function zeichne() {
    if (!wurzel) return;
    var tueren = '';
    for (var n = 1; n <= 24; n++) tueren += tuerHtml(n);
    wurzel.innerHTML =
      '<div class="adv-kopf"><div><h1 class="adv-titel">Adventskalender</h1><p class="adv-unter" id="adv-unter">' + kopfText() + '</p></div>' +
      '<div class="adv-zaehler" id="adv-zaehler">' + (stand ? Object.keys(stand.tueren).length : 0) + ' / 24 geöffnet</div></div>' +
      '<div class="adv-scroll" id="adv-scroll"><div class="adv-bild" id="adv-bild" style="background-image:url(' + BILD + ')">' + tueren + '<div class="adv-schnee" aria-hidden="true"></div></div></div>' +
      '<p class="adv-hinweis">Jeden Tag geht ein neues Türchen auf. Verpasste Türchen kannst du jederzeit nachholen.</p>';
    var sc = wurzel.querySelector('#adv-scroll');
    if (sc.scrollWidth > sc.clientWidth) {   // schmaler Bildschirm: zum heutigen Türchen (sonst zur Mitte) scrollen
      var ziel = stand && stand.heute ? LAGE[Math.max(1, stand.heute)] : [50, 0, 0, 0];
      sc.scrollLeft = Math.max(0, (ziel[0] + ziel[2] / 2) / 100 * sc.scrollWidth - sc.clientWidth / 2);
    }
    groesse();
  }
  // Zahlen wachsen mit dem Bild mit
  function groesse() { var b = wurzel && wurzel.querySelector('#adv-bild'); if (b) b.style.fontSize = (b.clientWidth / 70).toFixed(2) + 'px'; }

  function tick() {
    if (!wurzel || !document.body.contains(wurzel)) { clearInterval(uhrTimer); uhrTimer = null; return; }
    var u = wurzel.querySelector('#adv-unter'); if (u) u.innerHTML = kopfText();
    var r = restSek();
    if (r === 0 && stand && stand.naechstes != null) { stand.naechstes = null; setTimeout(laden, 1500); }   // neues Türchen ist da
  }

  function laden() {
    return api('GET', '').then(function (res) {
      if (!res.ok) { if (wurzel) wurzel.innerHTML = '<div class="fr-wrap"><h1 class="fr-titel">Adventskalender</h1><p class="fr-sub">' + (res.status === 401 ? 'Melde dich an, um deinen Adventskalender zu öffnen.' : 'Der Kalender konnte gerade nicht geladen werden. Versuch es gleich noch einmal.') + '</p></div>'; return; }
      stand = res.j; geladenUm = Date.now(); zeichne();
    });
  }

  /* ---------- Öffnen ---------- */
  function meldung(text) {
    var d = document.createElement('div'); d.className = 'adv-toast'; d.textContent = text;
    document.body.appendChild(d); setTimeout(function () { d.classList.add('weg'); }, 2200); setTimeout(function () { d.remove(); }, 2700);
  }
  function schneeStoss(el) {
    var b = wurzel.querySelector('#adv-bild'), r = el.getBoundingClientRect(), rb = b.getBoundingClientRect();
    var cx = r.left - rb.left + r.width / 2, cy = r.top - rb.top + r.height / 2;
    var FARB = ['#ffffff', '#ffe08a', '#ffd36b', '#fff4d6', '#ffb347'];
    for (var i = 0; i < 40; i++) {
      var f = document.createElement('span'); f.className = 'adv-flocke'; f.style.setProperty('--fc', FARB[i % FARB.length]);
      var a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 110;
      f.style.left = cx + 'px'; f.style.top = cy + 'px';
      f.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); f.style.setProperty('--dy', (Math.sin(a) * d - 20).toFixed(1) + 'px');
      f.style.setProperty('--s', (0.5 + Math.random()).toFixed(2)); f.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
      b.appendChild(f); setTimeout(function (x) { return function () { x.remove(); }; }(f), 1400);
    }
  }
  function klick(e) {
    var el = e.target.closest ? e.target.closest('.adv-tuer') : null;
    if (!el || !stand) return;
    var n = Number(el.getAttribute('data-tag'));
    if (stand.tueren[n]) { zeigeInhalt(n); return; }
    if (n > stand.heute) {
      el.classList.remove('wackeln'); void el.offsetWidth; el.classList.add('wackeln');
      var tage = n - stand.heute;
      meldung(stand.heute === 0 && n === 1 ? 'Das erste Türchen geht am 1. Dezember auf.' : tage === 1 ? 'Dieses Türchen geht morgen auf.' : 'Dieses Türchen geht erst in ' + tage + ' Tagen auf.');
      return;
    }
    if (el.classList.contains('laedt')) return;
    el.classList.add('laedt');
    api('POST', '/oeffnen', { tag: n }).then(function (res) {
      el.classList.remove('laedt');
      if (!res.ok) { meldung(res.j && res.j.fehler === 'zu_frueh' ? 'Dieses Türchen ist noch nicht dran.' : 'Das hat nicht geklappt. Versuch es gleich noch einmal.'); return; }
      stand = res.j; geladenUm = Date.now();
      var t = stand.tueren[n];
      el.querySelector('.adv-fach').innerHTML = fachInhalt(t);
      el.classList.remove('bereit', 'heute'); el.classList.add('offen', 'gerade');
      schneeStoss(el);
      var z = wurzel.querySelector('#adv-zaehler'); if (z) z.textContent = Object.keys(stand.tueren).length + ' / 24 geöffnet';
      setTimeout(function () { zeigeInhalt(n); }, 950);
    });
  }

  /* ---------- Inhalt eines geöffneten Türchens ---------- */
  function ranglisteHtml(liste) {
    if (!liste || !liste.length) return '<div class="adv-rl-leer">Noch niemand hat gespielt. Sei die oder der Erste!</div>';
    return '<ol class="adv-rl">' + liste.map(function (x, i) {
      return '<li class="' + (x.ich ? 'ich' : '') + '"><span class="adv-rl-platz">' + (i + 1) + '</span>' + LghKonto.avatar('avatar adv-rl-av', x.name, x.anzeige, x.av) + '<span class="adv-rl-name">' + esc(x.anzeige) + (x.ich ? ' (du)' : '') + '</span><b>' + Number(x.punkte).toLocaleString('de-DE') + '</b></li>';
    }).join('') + '</ol>';
  }
  function zeigeInhalt(n) {
    var t = stand.tueren[n]; if (!t) return;
    var h = '<div class="adv-dlg-kopf"><span class="adv-dlg-zahl' + (SPEZIAL[n] ? ' spezial' : '') + '">' + n + '</span><div><div class="adv-dlg-tag">' + n + '. Dezember</div><div class="dlg-titel">' + esc(t.titel) + '</div></div></div>';
    if (t.typ === 'symbol') {
      var u = 'url(icons/' + esc(t.symbol) + '.svg)';
      h += '<div class="adv-sym-vorschau"><i style="-webkit-mask-image:' + u + ';mask-image:' + u + '"></i></div>';
    }
    h += '<p class="adv-dlg-text">' + esc(t.text) + '</p>';
    if (t.typ === 'spiel') {
      var best = stand.bestwerte[t.spiel];
      h += '<div class="adv-best">Dein Rekord: <b id="adv-best">' + (best != null ? Number(best).toLocaleString('de-DE') : '–') + '</b></div>' +
        '<div class="adv-rl-titel">Rangliste mit deinen Freunden</div><div id="adv-rl"><div class="adv-rl-leer">Lädt …</div></div>' +
        '<div class="dlg-fuss adv-dlg-fuss"><button type="button" class="btn btn-ghost" data-zu>Schließen</button><button type="button" class="btn btn-primary" data-spielen>Spielen</button></div>';
    } else if (t.typ === 'symbol') {
      h += '<div class="dlg-fuss adv-dlg-fuss"><button type="button" class="btn btn-ghost" data-zu>Schließen</button><button type="button" class="btn btn-primary" data-profil>Profilbild ändern</button></div>';
    } else {
      h += '<div class="dlg-fuss adv-dlg-fuss"><button type="button" class="btn btn-primary" data-zu>Schließen</button></div>';
    }
    LghKonto.dialog(h, function (dlg, zu) {
      dlg.classList.add('adv-dlg');
      if (t.typ === 'spiel') {
        ranglisteLaden(t.spiel, dlg);
        dlg.querySelector('[data-spielen]').onclick = function () { zu(); spielStarten(n, t); };
      }
      var p = dlg.querySelector('[data-profil]'); if (p) p.onclick = function () { zu(); if (LghKonto.kontoDialog) LghKonto.kontoDialog('bild'); };
    });
  }
  function ranglisteLaden(spiel, dlg) {
    api('GET', '/rangliste/' + spiel).then(function (res) {
      var ziel = dlg.querySelector('#adv-rl'); if (!ziel) return;
      ziel.innerHTML = res.ok ? ranglisteHtml(res.j.liste) : '<div class="adv-rl-leer">Die Rangliste konnte nicht geladen werden.</div>';
    });
  }

  /* ---------- Minispiel im Vollbild ---------- */
  function spielStarten(n, t) {
    var hinter = document.createElement('div');
    hinter.className = 'adv-spiel';
    hinter.innerHTML = '<iframe title="' + esc(t.titel) + '" src="advent/spiele/' + esc(t.spiel) + '.html?v=1"></iframe><button type="button" class="adv-spiel-zu" aria-label="Minispiel schließen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>';
    document.body.appendChild(hinter);
    document.documentElement.classList.add('adv-spiel-offen');
    spielRahmen = hinter.querySelector('iframe');
    function zu() {
      hinter.remove(); spielRahmen = null; document.documentElement.classList.remove('adv-spiel-offen');
      removeEventListener('message', nachricht); document.removeEventListener('keydown', taste);
      zeigeInhalt(n);
    }
    function taste(e) { if (e.key === 'Escape') zu(); }
    function nachricht(e) {
      if (!spielRahmen || e.source !== spielRahmen.contentWindow || !e.data || e.data.lgh !== 'advent-punkte') return;
      var p = Math.floor(Number(e.data.punkte));
      if (!isFinite(p) || p < 0) return;
      api('POST', '/punkte', { spiel: t.spiel, punkte: p }).then(function (res) {
        if (res.ok) stand.bestwerte[t.spiel] = res.j.best;
        if (spielRahmen) spielRahmen.contentWindow.postMessage({ lgh: 'advent-ergebnis', ok: res.ok, best: res.ok ? res.j.best : null, rekord: res.ok && res.j.rekord }, '*');
      });
    }
    hinter.querySelector('.adv-spiel-zu').onclick = zu;
    addEventListener('message', nachricht);
    document.addEventListener('keydown', taste);
  }

  /* ---------- Einstieg (von app.js aufgerufen) ---------- */
  function render(ziel) {
    wurzel = document.createElement('div'); wurzel.className = 'adv';
    ziel.innerHTML = ''; ziel.appendChild(wurzel);
    wurzel.addEventListener('click', klick);
    if (stand) zeichne(); else wurzel.innerHTML = '<div class="adv-kopf"><div><h1 class="adv-titel">Adventskalender</h1><p class="adv-unter">Lädt …</p></div></div>';
    var bereit; try { bereit = LghKonto.bereit(); } catch (x) { bereit = Promise.resolve(); }
    Promise.resolve(bereit).then(laden);
    clearInterval(uhrTimer); uhrTimer = setInterval(tick, 1000);
  }
  addEventListener('resize', groesse);
  // Der Kalender ist im Dezember 2026 sichtbar (Seitenleiste und Startseite), danach verschwindet er
  function aktiv() { var d = new Date(); return d < new Date('2027-01-07T00:00:00+01:00'); }
  window.LghAdvent = { render: render, aktiv: aktiv };
})();
