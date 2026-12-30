/* dev.leifps.de – Entwickler-Seite des Leif Game Hub. Eigene Anmeldung (dieselben Konten wie im Hub), Hash-Routen:
   #/ Übersicht · #/neu · #/spiel/<id>/bearbeiten · #/spiel/<id>/statistik · #/vorgaben · #/freigaben (nur Betreiber) */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var HUB = 'https://hub.leifps.de';
  var KEY = 'lgh.dev.konto';
  var konto = null;
  try { konto = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
  var daten = null;   // Antwort von /api/dev/meine

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }

  var FEHLER = {
    titel: 'Der Titel braucht 2 bis 40 Zeichen.', text: 'Die Kurzbeschreibung braucht 5 bis 160 Zeichen.', beschreibung: 'Die Beschreibung braucht 20 bis 4000 Zeichen.',
    tags: 'Bitte 1 bis 5 Tags angeben, je 2 bis 20 Zeichen.', banner: 'Der Banner-Link muss mit https:// beginnen.', website: 'Die Website muss ein https://-Link sein.',
    website_hub: 'Die Website darf nicht der Hub selbst sein.', repo: 'Das Repo bitte als Besitzer/name angeben, z. B. LeifPS/meinspiel.',
    screenshots: 'Es braucht mindestens 3 und höchstens 20 Screenshot-Links (https://).', trailer: 'Trailer müssen YouTube-Links sein (höchstens 2).',
    release: 'Das Veröffentlichungsdatum ist ungültig.', version: 'Die Version besteht aus Zahlen mit Punkten, z. B. 0.1 oder 1.2.0.', mitentwickler: 'Höchstens 5 Mitentwickler.',
    mitentwickler_unbekannt: 'Diesen Mitentwickler gibt es im Hub nicht', mitentwickler_selbst: 'Du kannst dich nicht selbst als Mitentwickler eintragen.',
    zu_viele_spiele: 'Du hast schon 10 Spiele eingereicht – das ist das Maximum.', zu_viele: 'Gerade zu viele Anfragen – bitte kurz warten.',
    nur_besitzer: 'Das darf nur, wer das Spiel eingereicht hat.', nicht_beteiligt: 'Dafür bist du nicht als Entwickler eingetragen.', unbekannt: 'Das gibt es nicht (mehr).',
    zu_gross: 'Die Eingabe ist zu groß.', nicht_freigegeben: 'Dein Konto ist zum Einreichen nicht freigegeben. Bitte melde dich bei leifps@icloud.com.',
    konto_unbekannt: 'Dieses Konto gibt es im Hub nicht.', nur_betreiber: 'Das darf nur der Betreiber.'
  };
  // Zu welchem Feld im Formular ein Fehler gehört (die Meldung erscheint dann direkt dort)
  var FELD = { titel: 'titel', text: 'text', beschreibung: 'beschr', tags: 'tags', banner: 'banner', website: 'web', website_hub: 'web', repo: 'repo', screenshots: 'shots', trailer: 'trailer', release: 'release', version: 'version', mitentwickler: 'mit', mitentwickler_unbekannt: 'mit', mitentwickler_selbst: 'mit' };
  function fehlerText(j) { var t = FEHLER[j && j.fehler] || 'Das hat nicht geklappt.'; return j && j.name ? t + ': @' + j.name : t; }

  /* ---------- Server ---------- */
  function api(methode, pfad, body) {
    var kopf = { 'content-type': 'application/json' };
    if (konto) kopf.authorization = 'Bearer ' + konto.token;
    return fetch(pfad, { method: methode, headers: kopf, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && konto) { abmelden(); }
        return { ok: r.ok, status: r.status, j: j };
      });
    }, function () { return { ok: false, status: 0, j: { fehler: 'netz' } }; });
  }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function schluessel(name, pw) {   // wie im Hub: PBKDF2 aus Name und Passwort; nur dieser Schlüssel geht an den Server
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 210000, salt: enc.encode('lgh1:' + name.normalize('NFC').toLowerCase()) }, k, 256);
    }).then(hex);
  }
  function abmelden() { try { localStorage.removeItem(KEY); } catch (e) { } konto = null; daten = null; route(); }

  /* ---------- Rahmen ---------- */
  var nachricht = null;   // einmalige Meldung nach dem Speichern oder Löschen, erscheint über der Übersicht
  function rahmen(inhalt, aktiv) {
    app.innerHTML = '';
    var nav = function (h, id, text) { return '<a href="' + h + '"' + (aktiv === id ? ' class="aktiv" aria-current="page"' : '') + '>' + text + '</a>'; };
    var k = el('<header class="kopf"><div class="innen"><a class="marke" href="#/"><img src="/logo/lgh-weiss.svg" alt=""><span>LGH Entwickler</span></a>' +
      '<nav aria-label="Bereiche">' + nav('#/', 'start', 'Meine Spiele') + (daten && !daten.darf ? '' : nav('#/neu', 'neu', 'Spiel einreichen')) + (daten && daten.betreiber ? nav('#/freigaben', 'freigaben', 'Freigaben') : '') + nav('#/vorgaben', 'vorgaben', 'Vorgaben') + '</nav>' +
      '<div class="rechts"><span class="wer">@' + esc(konto.name) + '</span><a href="' + HUB + '" target="_blank" rel="noopener">Zum Hub</a><button type="button" data-aus>Abmelden</button></div></div></header>');
    k.querySelector('[data-aus]').addEventListener('click', function () { api('POST', '/api/abmelden', {}).then(abmelden); });
    var m = document.createElement('main'); m.appendChild(inhalt);
    app.appendChild(k); app.appendChild(m); window.scrollTo(0, 0);
    return m;
  }
  function meldung(art, text) { return el('<div class="meldung neu ' + art + '" role="status">' + esc(text) + '</div>'); }
  function frage(titel, text, knopf, ja) {
    var d = el('<dialog><h2>' + esc(titel) + '</h2><p>' + esc(text) + '</p><div class="knoepfe"><button type="button" class="btn gefahr" data-ja>' + esc(knopf) + '</button><button type="button" class="btn" data-nein>Abbrechen</button></div></dialog>');
    d.querySelector('[data-ja]').addEventListener('click', function () { d.close(); ja(); });
    d.querySelector('[data-nein]').addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  }

  /* ---------- Anmeldung ---------- */
  function seiteAnmelden() {
    app.innerHTML = '';
    var bild = function (id) { return '<img src="/screens/' + id + '-wallpaper.webp" alt="">'; };
    var s = el('<div class="eingang"><div class="links"><div><h1>Bring dein Spiel in den Hub</h1><p>Du gibst die Adresse an, unter der es schon läuft. Dazu ein paar Angaben und Bilder, fertig.</p></div>' +
      '<div class="stapel" aria-hidden="true">' + ['tonlinge', 'matchball', 'cookierng2', 'spells'].map(bild).join('') + '</div></div>' +
      '<div class="rechts"><div><img src="/logo/icon-blau.svg" alt=""><h2>Mit Hub-Konto anmelden</h2>' +
      '<form autocomplete="on"><div class="feld"><label for="n">Benutzername</label><input id="n" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>' +
      '<div class="feld"><label for="p">Passwort</label><input id="p" name="password" type="password" autocomplete="current-password" required></div>' +
      '<div class="fehlertext" role="alert"></div><button class="btn haupt" type="submit">Anmelden</button></form>' +
      '<p class="leise klein">Noch kein Konto? Leg es im <a href="' + HUB + '" target="_blank" rel="noopener">Hub</a> an und melde dich danach hier an.</p></div></div></div>');
    var f = s.querySelector('form'), fe = s.querySelector('.fehlertext'), b = s.querySelector('button');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); fe.textContent = ''; b.disabled = true; b.textContent = 'Einen Moment …';
      var name = f.username.value.trim().replace(/^@/, '').normalize('NFC');
      schluessel(name, f.password.value).then(function (key) { return api('POST', '/api/anmelden', { name: name, key: key, geraet: 'dev.leifps.de' }); }).then(function (r) {
        if (!r.ok) {
          b.disabled = false; b.textContent = 'Anmelden';
          fe.textContent = r.status === 429 ? 'Zu viele Versuche. Warte kurz und versuche es dann noch einmal.' : r.status === 401 ? 'Name oder Passwort stimmt nicht.' : 'Der Server antwortet gerade nicht. Versuche es gleich noch einmal.';
          return;
        }
        konto = { token: r.j.token, name: r.j.name };
        try { localStorage.setItem(KEY, JSON.stringify(konto)); } catch (e) { }
        route();
      });
    });
    app.appendChild(s);
    f.username.focus({ preventScroll: true });
  }

  /* ---------- Auftrag für Claude: Text zum Kopieren. Claude füllt damit das Formular im Browser aus (keine eigene Schnittstelle) ---------- */
  function auftrag(adresse) {
    return 'Reiche mein Spiel im Leif Game Hub ein. Das geht auf https://dev.leifps.de/#/neu, fülle dort im Browser das Formular aus.\n\n' +
      'Mein Spiel läuft hier: ' + (adresse || '(Adresse hier eintragen)') + '\n\n' +
      'So gehst du vor:\n' +
      '1. Sieh dir das Spiel an, damit die Texte stimmen. Erfinde nichts.\n' +
      '2. Öffne die Seite. Bin ich dort nicht angemeldet, sag mir Bescheid. Ich melde mich selbst an.\n' +
      '3. Fülle die Pflichtfelder aus:\n' +
      '   - Titel: 2 bis 40 Zeichen\n   - Version: Zahlen mit Punkten, z. B. 0.1\n   - Adresse des Spiels: https-Link\n   - Kurzbeschreibung: ein Satz, 5 bis 160 Zeichen\n   - Beschreibung: 20 bis 4000 Zeichen\n   - Tags: 1 bis 5, mit Komma getrennt\n' +
      '   - Banner: direkter https-Link zu einem Bild im Format 5:1 (2000 x 400) mit dem Titel im Bild\n   - Screenshots: 3 bis 20 direkte https-Links zu Bildern\n' +
      '4. Frag mich nach Bild-Links, wenn du keine hast.\n' +
      '5. Klick auf „Adresse prüfen“ und sag mir, was dort steht.\n' +
      '6. Zeig mir alle Angaben und warte auf mein Ja. Klick erst dann auf „Einreichen“, denn das Spiel ist danach sofort für alle im Hub.\n\n' +
      'Kannst du keinen Browser bedienen? Dann schreib mir alle Angaben einzeln auf, damit ich sie selbst einfügen kann.';
  }
  function auftragKopieren(knopf, adresse) {
    var alt = knopf.textContent, ok = function () { knopf.textContent = 'Kopiert, jetzt bei Claude einfügen'; setTimeout(function () { knopf.textContent = alt; }, 3000); };
    var nein = function () {   // Zwischenablage gesperrt: Text zum Markieren zeigen
      var d = el('<dialog><h2>Auftrag für Claude</h2><p>Markiere den Text und kopiere ihn.</p><textarea readonly style="min-height:240px"></textarea><div class="knoepfe" style="margin-top:16px"><button type="button" class="btn">Schließen</button></div></dialog>');
      d.querySelector('textarea').value = auftrag(adresse); d.querySelector('button').addEventListener('click', function () { d.close(); }); d.addEventListener('close', function () { d.remove(); });
      document.body.appendChild(d); d.showModal(); d.querySelector('textarea').select();
    };
    try { navigator.clipboard.writeText(auftrag(adresse)).then(ok, nein); } catch (e) { nein(); }
  }

  /* ---------- Übersicht ---------- */
  function datum(iso) { var d = new Date(iso); return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr'; }
  function laden(cb) {
    api('GET', '/api/dev/meine').then(function (r) { if (r.ok) { daten = r.j; cb(); } else if (r.status !== 401) { rahmen(meldung('fehler', 'Deine Spiele konnten nicht geladen werden. Lade die Seite neu.'), 'start'); } });
  }
  function seiteStart() {
    laden(function () {
      var w = document.createElement('div'), voll = daten.spiele.filter(function (s) { return s.ich_besitzer; }).length >= daten.max;
      if (nachricht) { w.appendChild(meldung('gut', nachricht)); nachricht = null; }
      (daten.einladungen || []).forEach(function (e) {
        var k = el('<div class="meldung einladung"><span><b>@' + esc(e.von) + '</b> möchte dich als Mitentwickler von „' + esc(e.titel) + '“ eintragen.</span><span class="knoepfe"><button class="btn haupt" data-ja type="button">Zustimmen</button><button class="btn" data-nein type="button">Ablehnen</button></span></div>');
        k.querySelector('[data-ja]').addEventListener('click', function () { api('POST', '/api/dev/spiel/' + e.spiel + '/einladung', { an: true }).then(seiteStart); });
        k.querySelector('[data-nein]').addEventListener('click', function () { api('POST', '/api/dev/spiel/' + e.spiel + '/einladung', { an: false }).then(seiteStart); });
        w.appendChild(k);
      });
      var hub = daten.hub || [];
      if (!daten.darf) w.appendChild(kontaktKasten());
      if (!daten.darf && !daten.spiele.length && !hub.length) { rahmen(w, 'start'); return; }
      if (!daten.spiele.length && !hub.length) {
        var l = el('<section class="leer"><h1>Reich dein erstes Spiel ein</h1><p>Es muss schon irgendwo im Internet laufen. Halte die Adresse, einen Banner und mindestens drei Screenshots als Bild-Links bereit.</p>' +
          '<div class="knoepfe"><a class="btn haupt" href="#/neu">Spiel einreichen</a><button class="btn" type="button" data-ki>Auftrag für Claude kopieren</button></div><p class="klein leise">Mit dem Auftrag füllt Claude das Formular für dich aus, wenn es deinen Browser bedienen darf.</p></section>');
        l.querySelector('[data-ki]').addEventListener('click', function () { auftragKopieren(this, ''); });
        w.appendChild(l); rahmen(w, 'start'); return;
      }
      w.appendChild(el('<div class="titelzeile"><h1>Meine Spiele</h1>' + (!daten.darf ? '' : voll ? '<p>Mehr als ' + daten.max + ' Spiele pro Konto gehen nicht.</p>' : '<a class="btn haupt" href="#/neu">Spiel einreichen</a>') + '</div>'));
      var r = el('<div class="regal"></div>');
      daten.spiele.forEach(function (s) {
        var live = s.live !== false && !s.aus, id = esc(s.id);
        var k = el('<article class="spiel"><div class="banner"><img src="' + esc(s.banner) + '" alt=""></div><div class="daten"><h2>' + esc(s.name) + '</h2>' +
          '<div class="stand ' + (live ? 'live">Im Hub' : s.aus ? 'bald">Vom Betreiber deaktiviert' : 'bald">Erscheint am ' + esc(datum(s.release))) + (s.version ? ', Version ' + esc(s.version) : '') + '</div>' +
          '<p class="leise">' + esc(s.text) + '</p>' + (s.ich_besitzer ? '' : '<p class="klein leise">Du bist Mitentwickler, eingereicht hat es @' + esc(s.besitzer) + '.</p>') + '<div class="knoepfe">' +
          (s.ich_besitzer ? (daten.darf ? '<a class="btn" href="#/spiel/' + id + '/bearbeiten">Bearbeiten</a>' : '<button class="btn gefahr" type="button" data-weg>Löschen</button>') : '') + '<a class="btn" href="#/spiel/' + id + '/statistik">Statistik</a>' +
          (live ? '<a class="btn" href="' + HUB + '/#spiel/' + id + '" target="_blank" rel="noopener">Im Hub ansehen</a>' : '') +
          (s.ich_besitzer ? '' : '<button class="btn gefahr" type="button" data-aus>Austreten</button>') + '</div></div></article>');
        var au = k.querySelector('[data-aus]'), weg = k.querySelector('[data-weg]');
        if (weg) weg.addEventListener('click', function () { frage('„' + s.name + '“ löschen?', 'Das Spiel verschwindet aus dem Hub, die Statistik auch. Das lässt sich nicht rückgängig machen.', 'Spiel löschen', function () { api('DELETE', '/api/dev/spiel/' + s.id).then(function (r) { if (r.ok) nachricht = '„' + s.name + '“ ist gelöscht.'; seiteStart(); }); }); });
        if (au) au.addEventListener('click', function () { frage('Austreten?', 'Du stehst dann nicht mehr als Entwickler bei „' + s.name + '“ und siehst die Statistik nicht mehr.', 'Austreten', function () { api('POST', '/api/dev/spiel/' + s.id + '/austreten', {}).then(seiteStart); }); });
        r.appendChild(k);
      });
      if (daten.spiele.length) w.appendChild(r);
      else w.appendChild(el('<p class="leise">Hier eingereicht hast du noch nichts. Zu deinen anderen Spielen im Hub siehst du unten die Statistik.</p>'));
      if (hub.length) {
        w.appendChild(el('<div class="hubkopf"><h2>Weitere Spiele von dir im Hub</h2><p class="leise">Sie wurden nicht hier eingereicht, deshalb gibt es nur die Statistik. Die mit der meisten Spielzeit stehen vorn.</p></div>'));
        var g = el('<div class="hubspiele"></div>');
        hub.forEach(function (s) {
          g.appendChild(el('<a href="#/spiel/' + esc(s.id) + '/statistik"><span class="banner">' + (s.banner ? '<img src="' + esc(s.banner) + '" alt="" loading="lazy">' : '') + '</span><b>' + esc(s.name) + '</b><span class="leise klein">' + (s.spieler ? s.spieler + ' Spieler, ' + dauer(s.spielzeit) + ' gespielt' : 'Noch nicht gespielt') + '</span></a>'));
        });
        w.appendChild(g);
      }
      rahmen(w, 'start');
    });
  }

  /* ---------- Ohne Freigabe: Bitte um Kontakt in fünf Sprachen (public/dev/kontakt.js) ---------- */
  function kontaktKasten() { return el('<section class="leer kontakt neu"><h1>leifps@icloud.com</h1>' + window.LghKontakt.html() + '</section>'); }

  /* ---------- Freigaben (nur Betreiber) ---------- */
  function seiteFreigaben() {
    laden(function () {
      if (!daten.betreiber) { location.hash = '#/'; return; }
      var w = el('<div class="text"><div><h1>Wer darf einreichen?</h1><p class="leise" style="margin-top:12px">Nur diese Konten können Spiele in den Hub stellen und ändern. Nimmst du jemandem die Freigabe, bleiben seine Spiele im Hub.</p></div>' +
        '<form class="feld"><label for="fg-name">Benutzername aus dem Hub</label><div class="mitknopf"><input id="fg-name" type="text" placeholder="@name" autocapitalize="none" autocomplete="off" spellcheck="false" required><button class="btn haupt" type="submit">Erlauben</button></div><span class="fehlertext" role="alert"></span></form>' +
        '<section><h2>Freigegeben</h2><div class="freiliste" data-frei></div></section><section data-ohne-teil><h2>Spiel eingereicht, aber keine Freigabe</h2><div class="freiliste" data-ohne></div></section>' +
        '<section data-spiele-teil><h2>Eingereichte Spiele</h2><p class="leise klein" style="margin-top:6px">Deaktivierte Spiele sieht im Hub niemand. Gelöscht wird dabei nichts.</p><div class="freiliste" data-spiele></div></section></div>');
      var fe = w.querySelector('.fehlertext'), ein = w.querySelector('input');
      function zeile(name, info, knopf, tun) {
        var z = el('<div class="freizeile neu"><span><b>@' + esc(name) + '</b>' + (info ? ' <span class="leise klein">' + esc(info) + '</span>' : '') + '</span>' + (knopf ? '<button type="button" class="btn">' + knopf + '</button>' : '') + '</div>');
        if (knopf) z.querySelector('button').addEventListener('click', tun);
        return z;
      }
      function zeigen(r) {
        if (!r.ok) { fe.textContent = FEHLER[r.j.fehler] || 'Das hat nicht geklappt.'; return false; }
        fe.textContent = '';
        var a = w.querySelector('[data-frei]'), b = w.querySelector('[data-ohne]'); a.innerHTML = ''; b.innerHTML = '';
        r.j.frei.forEach(function (x) { a.appendChild(zeile(x.name, x.betreiber ? 'Das bist du' : '', x.betreiber ? '' : 'Entziehen', function () { setzen(x.name, false); })); });
        r.j.ohne.forEach(function (x) { b.appendChild(zeile(x.name, x.spiel, 'Erlauben', function () { setzen(x.name, true); })); });
        w.querySelector('[data-ohne-teil]').hidden = !r.j.ohne.length;
        var c = w.querySelector('[data-spiele]'); c.innerHTML = '';
        r.j.spiele.forEach(function (x) {
          var z = el('<div class="freizeile neu"><span><b>' + esc(x.titel) + '</b> <span class="leise klein">von @' + esc(x.von) + (x.aus ? ', deaktiviert' : '') + '</span></span><button type="button" class="btn">' + (x.aus ? 'Aktivieren' : 'Deaktivieren') + '</button></div>');
          z.querySelector('button').addEventListener('click', function () { api('POST', '/api/dev/schalten', { spiel: x.id, an: x.aus }).then(zeigen); });
          c.appendChild(z);
        });
        w.querySelector('[data-spiele-teil]').hidden = !r.j.spiele.length;
        return true;
      }
      function setzen(name, an) { return api('POST', '/api/dev/freigaben', { name: name, an: an }).then(zeigen); }
      w.querySelector('form').addEventListener('submit', function (ev) { ev.preventDefault(); setzen(ein.value, true).then(function (ok) { if (ok) ein.value = ''; }); });
      rahmen(w, 'freigaben');
      api('GET', '/api/dev/freigaben').then(zeigen);
    });
  }

  /* ---------- Formular ---------- */
  function lokalZeit(iso) { if (!iso) return ''; var d = new Date(iso), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function zeilen(t) { return String(t || '').split(/[\n,]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function istHttps(u) { return /^https:\/\/[^\s/]+\.[^\s]+/i.test(u); }
  function bildLaedt(u) {   // true, wenn der Link ein Bild liefert (höchstens 12 s)
    return new Promise(function (ok) {
      var im = new Image(), t = setTimeout(function () { ok(false); }, 12000);
      im.onload = function () { clearTimeout(t); ok(im); }; im.onerror = function () { clearTimeout(t); ok(false); }; im.src = u;
    });
  }
  function bildUrl(u) { return 'url("' + u.replace(/["\\\n]/g, encodeURIComponent) + '")'; }
  var hubTags = null;   // Tags, die es im Hub schon gibt (häufigste zuerst), als Vorschläge
  function tagsHolen() {
    if (hubTags) return Promise.resolve(hubTags);
    return fetch('/games.json').then(function (r) { return r.json(); }).then(function (d) {
      var z = {}; (d.games || []).forEach(function (g) { (g.kategorien || []).forEach(function (k) { z[k] = (z[k] || 0) + 1; }); });
      hubTags = Object.keys(z).sort(function (a, b) { return z[b] - z[a]; }).slice(0, 14); return hubTags;
    }).catch(function () { return []; });
  }
  function seiteFormular(id) {
    laden(function () {
      if (!daten.darf) { rahmen(kontaktKasten(), 'neu'); return; }
      if (!id) { formular(null); return; }
      var s = daten.spiele.filter(function (x) { return x.id === id && x.ich_besitzer; })[0]; if (!s) { location.hash = '#/'; return; } formular(s);
    });
  }
  function formular(s) {
    var neu = !s, tut = neu ? 'Einreichen' : 'Speichern';
    var feld = function (id, name, eingabe, info) { return '<div class="feld"><label for="f-' + id + '">' + name + '</label>' + eingabe + (info ? '<span class="info">' + info + '</span>' : '') + '</div>'; };
    var w = el('<div><div class="titelzeile"><div><h1>' + (neu ? 'Spiel einreichen' : esc(s.name) + ' bearbeiten') + '</h1><p>' +
      (neu ? 'Dein Spiel bleibt, wo es ist. Der Hub öffnet es unter der Adresse, die du hier angibst.' : 'Änderungen sind nach dem Speichern sofort im Hub.') + '</p></div>' +
      (neu ? '<button class="btn" type="button" data-ki>Auftrag für Claude kopieren</button>' : '') + '</div>' +
      '<div class="editor"><form class="formular" id="formular" novalidate>' +
      '<fieldset><legend>Das Spiel</legend>' +
      '<div class="zwei">' + feld('titel', 'Titel', '<input id="f-titel" type="text" maxlength="40" required>') + feld('version', 'Version', '<input id="f-version" type="text" maxlength="20" placeholder="0.1" required>', 'Bei jedem Update hochzählen.') + '</div>' +
      '<div class="feld"><label for="f-web">Adresse des Spiels</label><div class="mitknopf"><input id="f-web" type="url" placeholder="https://meinspiel.example.com" required><button class="btn" type="button" id="b-pruef">Adresse prüfen</button></div><span class="info">Hier läuft dein Spiel schon. Die Adresse muss mit https:// anfangen.</span><ul class="pruefung" id="pruefung" aria-live="polite"></ul></div>' +
      '<div class="feld"><div class="kopfzeile"><label for="f-text">Kurzbeschreibung</label><span class="zahl" id="z-text"></span></div><input id="f-text" type="text" maxlength="160" required><span class="info">Ein Satz: Was macht man in dem Spiel?</span></div>' +
      '<div class="feld"><div class="kopfzeile"><label for="f-beschr">Beschreibung</label><span class="zahl" id="z-beschr"></span></div><textarea id="f-beschr" maxlength="4000" required></textarea><span class="info">Mindestens 20 Zeichen. Steht auf der Spielseite.</span></div>' +
      '<div class="feld"><label for="f-tags">Tags</label><input id="f-tags" type="text" placeholder="Idle, Angeln, Sammeln" required><span class="info">1 bis 5, mit Komma getrennt. Oder antippen:</span><div class="vorschlaege" id="v-tags"></div></div></fieldset>' +
      '<fieldset><legend>Bilder</legend>' +
      feld('banner', 'Banner', '<input id="f-banner" type="url" placeholder="https://…/banner.png" required>', 'Link zu einem breiten Bild, 2000 × 400 Pixel, mit dem Titel im Bild.') .replace(/<\/div>$/, '<span class="info" id="i-banner" role="status"></span></div>') +
      '<div class="feld" id="shots"><span class="bez">Screenshots</span><span class="info">3 bis 20 direkte Links zu Bildern. Der erste erscheint auch auf der Kachel.</span><div id="shotliste"></div><div><button class="btn" type="button" id="b-shot">Weiterer Screenshot</button></div></div></fieldset>' +
      '<fieldset><legend>Freiwillige Angaben</legend>' +
      '<div class="zwei gleich">' + feld('trailer1', 'Trailer auf YouTube', '<input id="f-trailer1" type="url" placeholder="https://youtu.be/…">') + feld('trailer2', 'Zweiter Trailer', '<input id="f-trailer2" type="url" placeholder="https://youtu.be/…">') + '</div>' +
      '<div class="zwei">' + feld('release', 'Veröffentlichen am', '<input id="f-release" type="datetime-local">', 'Leer heißt sofort. Vorher sehen andere nur Titel und Datum.') + feld('farbe', 'Farbe', '<input id="f-farbe" type="color" value="#5b8fc9">') + '</div>' +
      feld('mit', 'Weitere Entwickler', '<input id="f-mit" type="text" placeholder="@name, @name">', 'Benutzernamen aus dem Hub, höchstens 5. Sie müssen hier erst zustimmen.') +
      feld('repo', 'GitHub-Repo', '<input id="f-repo" type="text" placeholder="Besitzer/name">') + '</fieldset></form>' +
      '<aside class="neben" aria-label="Vorschau und Abschluss"><h2>So sieht es im Hub aus</h2><div class="hub" id="hub" aria-hidden="true"></div>' +
      '<div class="abschluss"><div id="fehlt"></div><div class="fehlertext" role="alert" id="f-fehler"></div><div class="knoepfe"><button class="btn haupt" type="submit" form="formular" id="b-los">' + tut + '</button><a class="btn" href="#/">Abbrechen</a>' +
      (neu ? '' : '<button class="btn gefahr" type="button" id="b-del">Spiel löschen</button>') + '</div></div></aside></div></div>');
    var f = w.querySelector('form'), q = function (i) { return w.querySelector('#f-' + i); }, wert = function (i) { return q(i).value.trim(); };

    /* Screenshots: eine Zeile je Link. Mehrere Links auf einmal eingefügt werden auf Zeilen verteilt */
    var liste = w.querySelector('#shotliste');
    function shots() { return [].map.call(liste.querySelectorAll('input'), function (i) { return i.value.trim(); }).filter(Boolean); }
    function nummern() { [].forEach.call(liste.children, function (z, i) { z.querySelector('input').setAttribute('aria-label', 'Screenshot ' + (i + 1)); var b = z.querySelector('.bild'); if (!b.style.backgroundImage && !b.classList.contains('kaputt')) b.textContent = i + 1; z.querySelector('.weg').hidden = liste.children.length <= 3; }); w.querySelector('#b-shot').hidden = liste.children.length >= 20; }
    function shotBild(z) {
      var u = z.querySelector('input').value.trim(), b = z.querySelector('.bild'); z._u = u; b.style.backgroundImage = ''; b.classList.remove('kaputt'); b.textContent = ''; nummern();
      if (!istHttps(u)) return;
      bildLaedt(u).then(function (ok) { if (z._u !== u) return; b.textContent = ok ? '' : 'Kein Bild'; b.classList.toggle('kaputt', !ok); if (ok) b.style.backgroundImage = bildUrl(u); });
    }
    function shotZeile(u, still) {
      if (liste.children.length >= 20) return null;
      var z = el('<div class="shot' + (still ? '' : ' neu') + '"><div class="bild"></div><input type="url" placeholder="https://…/bild.png"><button type="button" class="weg" aria-label="Screenshot entfernen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>');
      var i = z.querySelector('input'), t; i.value = u || '';
      i.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { shotBild(z); }, 350); });
      i.addEventListener('paste', function (ev) {
        var l = String((ev.clipboardData || { getData: function () { return ''; } }).getData('text')).split(/[\s,]+/).filter(Boolean); if (l.length < 2) return;
        ev.preventDefault(); i.value = l.shift(); shotBild(z);
        l.forEach(function (x) { var frei = [].filter.call(liste.children, function (y) { return !y.querySelector('input').value.trim(); })[0]; if (frei) { frei.querySelector('input').value = x; shotBild(frei); } else shotZeile(x); }); stand();
      });
      z.querySelector('.weg').addEventListener('click', function () { z.remove(); nummern(); stand(); });
      liste.appendChild(z); shotBild(z); return z;
    }
    w.querySelector('#b-shot').addEventListener('click', function () { var z = shotZeile(''); if (z) z.querySelector('input').focus(); });

    if (s) {
      q('titel').value = s.name; q('version').value = s.version || ''; q('text').value = s.text; q('beschr').value = s.beschreibung || ''; q('tags').value = (s.kategorien || []).join(', ');
      q('banner').value = s.banner; q('web').value = s.url; q('repo').value = s.repo || ''; q('release').value = lokalZeit(s.release); q('farbe').value = s.farbe || '#5b8fc9';
      (s.trailer || []).slice(0, 2).forEach(function (v, i) { q('trailer' + (i + 1)).value = 'https://youtu.be/' + v; });
      q('mit').value = (s.mitentwickler || []).map(function (m) { return '@' + m.name; }).join(', ');
      (s.shots || []).forEach(function (u) { shotZeile(u, true); });
    }
    while (liste.children.length < 3) shotZeile('', true);

    /* Was noch fehlt: dieselben Regeln wie auf dem Server (src/dev.js) */
    function luecken() {
      var l = [], n = shots().filter(istHttps).length, tg = zeilen(wert('tags')), le = function (t) { return Array.from(t).length; };
      if (le(wert('titel')) < 2) l.push(['titel', 'Titel']);
      if (!/^v?\s*\d{1,4}(\.\d{1,4}){0,3}$/i.test(wert('version'))) l.push(['version', 'Version']);
      if (!istHttps(wert('web'))) l.push(['web', 'Adresse']);
      if (le(wert('text')) < 5) l.push(['text', 'Kurzbeschreibung']);
      if (le(wert('beschr')) < 20) l.push(['beschr', 'Beschreibung']);
      if (!tg.length || tg.length > 5) l.push(['tags', tg.length ? 'Höchstens 5 Tags' : 'Tags']);
      if (!istHttps(wert('banner'))) l.push(['banner', 'Banner']);
      if (n < 3) l.push(['shots', n === 2 ? '1 Screenshot' : (3 - n) + ' Screenshots']);
      return l;
    }
    var FEHLT = { titel: 'titel', version: 'version', web: 'website', text: 'text', beschr: 'beschreibung', tags: 'tags', banner: 'banner', shots: 'screenshots' };

    /* Vorschau: wird bei jeder Eingabe neu gefüllt, Bilder nur ausgetauscht, wenn sich der Link ändert */
    var hub = w.querySelector('#hub');
    hub.innerHTML = '<div class="h-banner"></div><div class="h-innen"><div class="h-kopf"><div class="h-titel"></div><div class="h-spielen">Spielen</div></div><div class="h-spalten"><div><div class="h-shot"></div><div class="h-leiste"></div></div><div><div class="h-kurz"></div><dl><div><dt>Status</dt><dd data-v></dd></div><div><dt>Entwickler</dt><dd>' + esc(konto.name) + '</dd></div></dl></div></div><div class="h-lang"></div><div class="h-tags"></div><div class="h-kachel"><div class="kb"></div><div><b></b><span></span></div></div></div>';
    var h = function (x) { return hub.querySelector(x); };
    function setz(e, text, sonst) { e.textContent = text || sonst; e.classList.toggle('h-leer', !text); }
    function stand() {
      var titel = wert('titel'), sh = shots().filter(istHttps), ba = wert('banner'), tg = zeilen(wert('tags')).slice(0, 5);
      hub.style.setProperty('--f', q('farbe').value);
      if (hub._b !== ba) { hub._b = ba; h('.h-banner').innerHTML = ''; if (istHttps(ba)) { var im = new Image(); im.alt = ''; im.onerror = function () { im.remove(); }; im.src = ba; h('.h-banner').appendChild(im); } }
      if (hub._s !== sh.join(' ')) {
        hub._s = sh.join(' '); h('.h-shot').style.backgroundImage = sh[0] ? bildUrl(sh[0]) : ''; h('.h-shot').textContent = sh[0] ? '' : 'Screenshots'; h('.h-kachel .kb').style.backgroundImage = sh[0] ? bildUrl(sh[0]) : '';
        h('.h-leiste').innerHTML = ''; [0, 1, 2, 3, 4].forEach(function (i) { var e = document.createElement('i'); if (sh[i]) e.style.backgroundImage = bildUrl(sh[i]); h('.h-leiste').appendChild(e); });
      }
      setz(h('.h-titel'), titel, 'Titel'); setz(h('.h-kurz'), wert('text'), 'Kurzbeschreibung'); setz(h('.h-lang'), wert('beschr'), 'Beschreibung');
      h('[data-v]').textContent = 'Alpha ' + wert('version').replace(/^v\s*/i, ''); setz(h('.h-kachel b'), titel, 'Titel'); h('.h-kachel span').textContent = tg.join(', ');
      h('.h-tags').innerHTML = tg.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
      [['text', 160], ['beschr', 4000]].forEach(function (x) { var n = Array.from(q(x[0]).value).length, z = w.querySelector('#z-' + x[0]); z.textContent = n + ' / ' + x[1]; z.classList.toggle('voll', n >= x[1]); });
      [].forEach.call(w.querySelectorAll('#v-tags button'), function (b) { b.setAttribute('aria-pressed', zeilen(wert('tags')).some(function (t) { return t.toLowerCase() === b.textContent.toLowerCase(); })); });
      var l = luecken(), fz = w.querySelector('#fehlt'), schl = l.map(String).join('|');
      if (fz._l !== schl) {
        fz._l = schl; fz.innerHTML = l.length ? '<p class="klein leise" style="margin-bottom:8px">Das fehlt noch:</p><ul class="fehlt"></ul>' : '<p class="klein leise">Alle Pflichtangaben sind da.' + (neu ? ' Nach dem Einreichen ist das Spiel sofort im Hub, außer du hast ein Datum gewählt.' : '') + '</p>';
        l.forEach(function (x) { var li = el('<li><button type="button">' + esc(x[1]) + '</button></li>'); li.firstChild.addEventListener('click', function () { hin(x[0]); }); fz.querySelector('ul').appendChild(li); });
      }
    }
    function eingabeVon(name) { return name === 'shots' ? [].filter.call(liste.querySelectorAll('input'), function (i) { return !istHttps(i.value.trim()); })[0] || liste.querySelector('input') : q(name === 'trailer' ? 'trailer1' : name); }
    function hin(name) { var i = eingabeVon(name); i.focus({ preventScroll: true }); i.closest('.feld').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    function feldFehlerWeg() {
      w.querySelector('#f-fehler').textContent = '';
      [].forEach.call(w.querySelectorAll('.falsch'), function (x) { x.classList.remove('falsch'); var t = x.querySelector('.fehlertext'); if (t) t.remove(); });
    }
    function feldFehler(name, text) { var x = eingabeVon(name).closest('.feld'); x.classList.add('falsch'); x.appendChild(el('<span class="fehlertext neu" role="alert">' + esc(text) + '</span>')); hin(name); }

    var tb; q('banner').addEventListener('input', function () { clearTimeout(tb); tb = setTimeout(bannerInfo, 350); });
    function bannerInfo() {
      var u = wert('banner'), i = w.querySelector('#i-banner'); i.textContent = ''; if (!istHttps(u)) return;
      bildLaedt(u).then(function (im) {
        if (wert('banner') !== u) return; if (!im) { i.textContent = 'Unter diesem Link liegt kein Bild.'; return; }
        var v = im.naturalWidth / im.naturalHeight; if (Math.abs(v - 5) > 0.15) i.textContent = 'Das Bild ist ' + im.naturalWidth + ' × ' + im.naturalHeight + '. Im Format 5:1 wird nichts abgeschnitten.';
      });
    }
    tagsHolen().then(function (l) {
      l.forEach(function (t) {
        var b = el('<button type="button" aria-pressed="false">' + esc(t) + '</button>');
        b.addEventListener('click', function () { var z = zeilen(wert('tags')), i = z.map(function (x) { return x.toLowerCase(); }).indexOf(t.toLowerCase()); if (i >= 0) z.splice(i, 1); else if (z.length < 5) z.push(t); q('tags').value = z.join(', '); stand(); });
        w.querySelector('#v-tags').appendChild(b);
      }); stand();
    });
    w.querySelector('#b-pruef').addEventListener('click', function () {
      var ul = w.querySelector('#pruefung'), b = this; ul.innerHTML = '<li>Wird geprüft …</li>'; b.disabled = true;
      api('POST', '/api/dev/pruefen', { website: wert('web') }).then(function (r) {
        b.disabled = false; ul.innerHTML = '';
        if (!r.ok) { ul.appendChild(el('<li class="nein">' + esc(FEHLER[r.j.fehler] || 'Die Prüfung hat nicht geklappt. Versuche es noch einmal.') + '</li>')); return; }
        r.j.pruefungen.forEach(function (p) { ul.appendChild(el('<li class="neu ' + (p.ok ? 'ja' : 'nein') + '">' + (p.ok ? '' : '<b>Nicht erfüllt:</b> ') + esc(p.text) + (p.ok || !p.hinweis ? '' : '<br><span class="leise klein">' + esc(p.hinweis) + '</span>') + '</li>')); });
        ul.appendChild(el('<li class="leise klein">Einreichen kannst du trotzdem. Was dahinter steckt, steht in den <a href="#/vorgaben" target="_blank">Vorgaben</a>.</li>'));
      });
    });
    var ki = w.querySelector('[data-ki]'); if (ki) ki.addEventListener('click', function () { auftragKopieren(ki, wert('web')); });
    var del = w.querySelector('#b-del');
    if (del) del.addEventListener('click', function () {
      frage('„' + s.name + '“ löschen?', 'Das Spiel verschwindet aus dem Hub, die Statistik auch. Das lässt sich nicht rückgängig machen. Unter seiner eigenen Adresse läuft es weiter.', 'Spiel löschen', function () { api('DELETE', '/api/dev/spiel/' + s.id).then(function (r) { if (r.ok) { nachricht = '„' + s.name + '“ ist gelöscht.'; location.hash = '#/'; } else w.querySelector('#f-fehler').textContent = fehlerText(r.j); }); });
    });
    f.addEventListener('input', stand);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); feldFehlerWeg();
      var l = luecken(); if (l.length) return feldFehler(l[0][0], FEHLER[FEHLT[l[0][0]]]);
      var b = w.querySelector('#b-los'), rel = q('release').value ? new Date(q('release').value) : null;
      var body = {
        titel: wert('titel'), version: wert('version'), text: wert('text'), beschreibung: q('beschr').value, tags: zeilen(wert('tags')), banner: wert('banner'), website: wert('web'), repo: wert('repo'), screenshots: shots(),
        trailer: [wert('trailer1'), wert('trailer2')].filter(Boolean), release: rel && !isNaN(rel) ? rel.toISOString() : '', farbe: q('farbe').value, mitentwickler: zeilen(q('mit').value.replace(/@/g, ''))
      };
      b.disabled = true; b.textContent = 'Bilder werden geprüft …';
      var fertig = function () { b.disabled = false; b.textContent = tut; };
      // Erst prüfen, ob die Bilder wirklich laden: sonst stünde das Spiel mit leeren Flächen im Hub
      Promise.all([body.banner].concat(body.screenshots).map(function (u) { return istHttps(u) ? bildLaedt(u) : true; })).then(function (ok) {
        var i = ok.indexOf(false);
        if (i >= 0) { fertig(); return feldFehler(i ? 'shots' : 'banner', (i ? 'Unter dem Link von Screenshot ' + i : 'Unter diesem Link') + ' liegt kein Bild. Nimm den direkten Link zur Bilddatei.'); }
        b.textContent = 'Wird gespeichert …';
        return api(neu ? 'POST' : 'PUT', neu ? '/api/dev/spiel' : '/api/dev/spiel/' + s.id, body).then(function (r) {
          fertig();
          if (r.ok) { nachricht = '„' + body.titel + '“ ist ' + (rel && rel > new Date() ? 'gespeichert und erscheint am ' + datum(body.release) + '.' : neu ? 'jetzt im Hub.' : 'gespeichert.'); location.hash = '#/'; return; }
          var fe = FELD[r.j && r.j.fehler]; if (fe) return feldFehler(fe, fehlerText(r.j));
          w.querySelector('#f-fehler').textContent = r.status ? fehlerText(r.j) : 'Keine Verbindung zum Server. Deine Eingaben sind noch da, versuche es gleich noch einmal.';
        });
      });
    });
    bannerInfo(); stand();
    rahmen(w, neu ? 'neu' : 'start');
  }

  /* ---------- Statistik ---------- */
  function dauer(sek) { if (sek < 60) return sek + ' s'; if (sek < 3600) return Math.round(sek / 60) + ' Min'; var h = sek / 3600; return (h < 10 ? h.toFixed(1).replace('.', ',') : Math.round(h)) + ' Std'; }
  function balken(tage, feld, fmt) {
    var W = 640, H = 150, L = 34, B = 20, n = tage.length, max = Math.max.apply(null, tage.map(function (t) { return t[feld]; }).concat([1]));
    var bw = (W - L) / n, s = '<svg class="diagramm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Verlauf der letzten 30 Tage"><line class="achse" x1="' + L + '" y1="' + (H - B) + '" x2="' + W + '" y2="' + (H - B) + '"/>';
    s += '<text x="0" y="12">' + esc(fmt(max)) + '</text><text x="0" y="' + (H - B) + '">0</text>';
    tage.forEach(function (t, i) {
      var h = Math.round((t[feld] / max) * (H - B - 18)), x = L + i * bw;
      s += '<rect class="balken" x="' + (x + 1).toFixed(1) + '" y="' + (H - B - h) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + h + '" rx="2" style="animation-delay:' + i * 8 + 'ms"><title>' + esc(t.tag + ': ' + fmt(t[feld])) + '</title></rect>';
    });
    s += '<text x="' + L + '" y="' + (H - 4) + '">' + esc(tage[0].tag.slice(5).split('-').reverse().join('.')) + '.</text><text x="' + W + '" y="' + (H - 4) + '" text-anchor="end">' + esc(tage[n - 1].tag.slice(5).split('-').reverse().join('.')) + '.</text></svg>';
    return s;
  }
  function seiteStatistik(id) {
    laden(function () {
      var sp = daten.spiele.concat(daten.hub || []).filter(function (x) { return x.id === id; })[0];
      if (!sp) { location.hash = '#/'; return; }
      api('GET', '/api/dev/spiel/' + id + '/statistik').then(function (r) {
        if (!r.ok) { rahmen(meldung('fehler', fehlerText(r.j)), 'start'); return; }
        var d = r.j, g = d.gestaffelt, bw = d.bewertung;
        var k = function (zahl, text) { return '<div><dt>' + esc(text) + '</dt><dd>' + esc(zahl) + '</dd></div>'; };
        var reihe = function (l, von) { return '<div class="verteilung">' + l.map(function (z) { return '<div class="z"><span>' + z[0] + '</span><div class="s"><i style="width:' + (von ? Math.round(z[1] / von * 100) : 0) + '%"></i></div><span>' + z[1] + '</span></div>'; }).join('') + '</div>'; };
        rahmen(el('<div><div class="titelzeile"><div><h1>' + esc(sp.name) + '</h1><p>' + (d.veroeffentlicht ? 'Du siehst nur Summen, nie einzelne Spieler.' : 'Noch nicht veröffentlicht, deshalb gibt es kaum Zahlen.') + '</p></div><a class="btn" href="#/">Zurück zu meinen Spielen</a></div>' +
          '<dl class="werte">' + k(d.spieler, 'Spieler') + k(d.aktiv7, 'in den letzten 7 Tagen') + k(d.aktiv30, 'in den letzten 30 Tagen') + k(d.wiederkehrer, 'kamen an einem anderen Tag wieder') + k(dauer(d.spielzeit), 'Spielzeit zusammen') + k(dauer(d.schnitt), 'Spielzeit pro Spieler') + k(d.favoriten, 'Favoriten') + k(bw.anzahl ? String(bw.schnitt).replace('.', ',') : '–', bw.anzahl === 1 ? 'Sterne bei 1 Bewertung' : 'Sterne bei ' + bw.anzahl + ' Bewertungen') + '</dl>' +
          '<div class="paar"><section><h2>Spieler pro Tag</h2>' + balken(d.tage, 'spieler', function (v) { return String(v); }) + '</section><section><h2>Spielzeit pro Tag</h2>' + balken(d.tage, 'sekunden', dauer) + '</section>' +
          '<section><h2>Wie lange gespielt wird</h2>' + reihe([['unter 15 Min', g.unter15], ['15–60 Min', g.min15bis60], ['1–5 Std', g.std1bis5], ['über 5 Std', g.ueber5std]], d.spieler) + '</section><section><h2>Bewertungen</h2>' + reihe([5, 4, 3, 2, 1].map(function (n) { return [n + (n === 1 ? ' Stern' : ' Sterne'), bw.verteilung[n - 1]]; }), bw.anzahl) + '</section></div>' +
          '<p class="klein leise" style="margin-top:36px">' + (d.tageSeit ? 'Tage werden seit ' + esc(d.tageSeit.split('-').reverse().join('.')) + ' gezählt.' : 'Die Tage zählen ab dem ersten Spielen.') + ' Bewerten geht ab 15 Minuten Spielzeit.</p></div>'), 'start');
      });
    });
  }

  /* ---------- Vorgaben ---------- */
  function seiteVorgaben() {
    var p = function (t, x) { return '<div><dt>' + t + '</dt><dd>' + x + '</dd></div>'; };
    rahmen(el('<div class="text"><div><h1>Was dein Spiel können soll</h1><p class="leise" style="margin-top:12px">Vieles davon testet „Adresse prüfen“ im Formular. Einreichen kannst du auch, wenn noch etwas fehlt.</p></div>' +
      '<section><h2>Damit es im Hub läuft</h2><dl>' +
      p('Einbetten erlauben', 'Der Hub öffnet dein Spiel in einem Rahmen. Die Seite darf das nicht mit <code>X-Frame-Options</code> oder <code>frame-ancestors</code> verbieten.') +
      p('Oben links frei lassen', 'Dort sitzt der Menüknopf des Hubs.') +
      p('Handy und Tablet', 'Hoch- und Querformat, ohne Scrollen, und nichts darf nur per Mauszeiger gehen.') +
      p('Kein Canopy', 'Es wird in keinem Spiel im Hub verwendet.') + '</dl></section>' +
      '<section><h2>Damit Ton und Spielstand funktionieren</h2><dl>' +
      p('Hub-Anbindung einbauen', 'Lade das <a href="https://github.com/LeifPS/Leif-Game-Hub" target="_blank" rel="noopener">Hub-Repo</a> und führe <code>python3 tools/lgh-einbauen.py index.html spiel-id</code> aus. Das baut die nächsten drei Punkte ein.') +
      p('Spielstand', 'Er liegt im Browser (<code>localStorage</code>). Das Skript <code>lgh-vorlade.js</code> muss ganz vorn im <code>&lt;head&gt;</code> stehen, damit der Hub ihn aufhebt.') +
      p('Lautstärke', 'Der Regler im Hub steuert dein Spiel. Einen eigenen Ton-Schalter braucht es trotzdem.') +
      p('Einstellungen', 'Ein Menü mit dem Spielstand-Code, damit man den Stand auf ein anderes Gerät mitnehmen kann.') + '</dl></section>' +
      '<section><h2>Bilder</h2><dl>' +
      p('Banner', '2000 × 400 Pixel, der Titel steht im Bild.') + p('Screenshots', 'Mindestens 3, höchstens 20, am besten im Querformat und direkt aus dem Spiel.') +
      p('Nur Links', 'Bilder werden nicht hochgeladen. Sie müssen schon im Internet liegen, zum Beispiel neben deinem Spiel oder im GitHub-Repo.') + '</dl></section></div>'), 'vorgaben');
  }

  /* ---------- Routen ---------- */
  function route() {
    if (!konto) { seiteAnmelden(); return; }
    var h = location.hash.replace(/^#\/?/, ''), t = h.split('/');
    if (h === '' ) return seiteStart();
    if (h === 'neu') return seiteFormular(null);
    if (h === 'freigaben') return seiteFreigaben();
    if (h === 'vorgaben') return seiteVorgaben();
    if (t[0] === 'spiel' && /^[a-z0-9_-]+$/.test(t[1] || '')) {
      if (t[2] === 'bearbeiten') return seiteFormular(t[1]);
      if (t[2] === 'statistik') return seiteStatistik(t[1]);
    }
    seiteStart();
  }
  window.addEventListener('hashchange', route);
  route();
})();
