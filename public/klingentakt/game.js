{
const $ = i => document.getElementById(i), S = Stage, { tint, add, clamp, lerp } = S;
let L, CHART, S16, BEAT, OFF, MAPS, WERT; const bar = b => OFF + b * (CHART.sb || 16) * S16; // gewähltes Duell; Sterne und Gesicht rechnet rating.js aus den Map-Daten
const komma = v => v.toFixed(1).replace('.', ',');
let lv = 0, AP = 1.7, WIN, HP;
const COL = [[.35, 1, .92], [1, .42, .2]], GOLD = [1, .74, .22];
const PTS = [300, 150, 60];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .35 : 1;
// Szenen: Name, Start in Takten, Bühnenlicht, Augenfarbe. ende = letzter Ton, stufen = Takte der Verwandlung
const DUELLE = [
  { song: 'Babaroque', autor: 'cYsmix', gegner: 'Der Maskierte', datei: 'song.mp3', marken: [13, 29, 52, 61, 76.5], hut: 52 * 16, final: 80 * 16, ende: 141.2, nach: 1.4, schluss: 3.1, says: [[0, 'En garde!'], [29, 'Sturm!'], [52, 'Im Dunkeln'], [61, 'Attacke!'], [76.5, 'Finale!']],
    scenes: [
  { k: 'garten', b: -9, floor: [.72, .9, .95, 1], c: tint(.96, .98, .97), c2: tint(1.02, .95, .86), foot: [1, .72, .36] },
  { k: 'palast', b: 13, floor: [1.05, .82, .74, 1], c: tint(1, .97, .94), c2: tint(1.08, .94, .84), foot: [1, .62, .26], tr: .7 },
  { k: 'sturm', b: 29, floor: [.55, .66, 1.05, 1], c: tint(.95, .97, 1.05), c2: tint(.95, .95, 1.05), foot: [.35, .6, 1.2], eyes: [.5, .85, 2], drop: 1 },
  { k: 'nacht', b: 52, floor: [.42, .42, .72, 1], c: tint(.68, .68, .86), c2: tint(.6, .6, .82), foot: [.36, .32, .8], eyes: [1.6, 1.3, 2.2], dark: 1 },
  { k: 'sonne', b: 61, floor: [1.2, .85, .6, 1], c: tint(1.04, .98, .94), c2: tint(1.12, .92, .78), foot: [1.2, .6, .18], tr: .42, eyes: [2, .6, .15], drop: 1 },
  { k: 'garten', b: 76.5, floor: [.8, .9, .9, 1], c: tint(1, 1, .98), c2: tint(1.06, .96, .86), foot: [1, .72, .36] }
    ] },
  { song: 'Stalemate', autor: 'KzX', gegner: 'Der Gefallene', datei: 'song2.mp3', kind: 'daemon', marken: [20, 36, 68, 84, 100], final: 116 * 16, ende: 163.8, nach: .9, schluss: 2.9, stufen: [36, 84], says: [[0, 'En garde!'], [20, 'Hinab'], [36, 'Er erwacht!'], [68, 'Abgrund'], [84, 'Inferno!'], [100, 'Asche']],
    scenes: [
      { k: 'friedhof', b: -9, floor: [.72, .64, .74, 1], c: tint(.95, .9, .96), c2: tint(.9, .82, .9), foot: [.9, .5, .4], eyes: 1 },
      { k: 'krypta', b: 20, floor: [.62, .72, .5, 1], c: tint(.9, .95, .84), c2: tint(.82, .92, .68), foot: [.6, .8, .25], tr: .7 },
      { k: 'hoelle', b: 36, floor: [.95, .52, .44, 1], c: tint(1.08, .96, .92), c2: tint(1.2, .88, .74), foot: [1.4, .5, .12], drop: 1, tr: .7 },
      { k: 'abgrund', b: 68, floor: [.6, .42, .66, 1], c: tint(.86, .76, .92), c2: tint(.74, .6, .86), foot: [.8, .34, .7], dark: 1 },
      { k: 'inferno', b: 84, floor: [1.15, .56, .4, 1], c: tint(1.12, .98, .92), c2: tint(1.25, .88, .7), foot: [1.6, .5, .1], drop: 1, tr: .5 },
      { k: 'friedhof', b: 100, floor: [.85, .72, .76, 1], c: tint(1, .95, .96), c2: tint(1, .9, .9), foot: [1, .6, .5] }
    ] },
  { song: 'Glorious Morning', autor: 'Waterflame', gegner: 'Die Morgenritterin', datei: 'song3.mp3', kind: 'ritter', marken: [16, 32, 48, 64], final: 68 * 24, ende: 107.4, nach: .8, schluss: 2.6, stufen: [32, 48], jubel: 1, says: [[0, 'En garde!'], [16, 'Kathedrale'], [32, 'Helm ab!'], [48, 'Guten Morgen!'], [64, 'Finale!']],
    scenes: [
      { k: 'wacht', b: -9, floor: [.72, .66, .92, 1], c: tint(.92, .9, 1.02), c2: tint(.86, .82, 1), foot: [1, .6, .7], eyes: 1 },
      { k: 'dom', b: 16, floor: [1, .9, .92, 1], c: tint(.98, .95, .97), c2: tint(1.02, .95, .92), foot: [1, .75, .45], tr: .5 },
      { k: 'wolken', b: 32, floor: [.86, .98, 1.12, 1], c: tint(1, 1, 1.02), c2: tint(.95, .98, 1.05), foot: [.7, .9, 1.1], drop: 1, tr: .4 },
      { k: 'aufgang', b: 48, floor: [1.25, .95, .8, 1], c: tint(1.05, 1, .96), c2: tint(1.15, .96, .86), foot: [1.4, .85, .4], drop: 1, tr: .38 },
      { k: 'morgen', b: 64, floor: [1.2, .95, .85, 1], c: tint(1.04, 1, .98), c2: tint(1.08, .96, .92), foot: [1.2, .8, .5] }
    ] },
  { song: 'Flamewall', autor: 'Camellia', gegner: 'Der Alchimist', datei: 'song4.mp3', kind: 'alchemist', marken: [17, 30, 48, 65, 83], final: 98 * 16, ende: 156.71, nach: 1.2, schluss: 4, stufen: [17, 65], jubel: 1, blitz: [.35, .8, 1.5], says: [[0, 'En garde!'], [17, 'Kaltes Feuer!'], [30, 'Bibliothek'], [48, 'Sternwarte'], [65, 'Flammenwand!'], [83, 'Eis und Feuer!']],
    scenes: [
      { k: 'a4Labor', b: -9, floor: [.72, .86, .58, 1], c: tint(.95, .98, .92), c2: tint(.9, .98, .8), foot: [.75, .9, .3], eyes: 1 },
      { k: 'a4Brand', b: 17, floor: [.45, .72, 1, 1], c: tint(.95, 1.02, 1.06), c2: tint(.8, 1, 1.15), foot: [.2, .8, 1.5], drop: 1, tr: .7 },
      { k: 'a4Bibliothek', b: 30, floor: [.95, .86, .74, 1], c: tint(.98, .97, .94), c2: tint(1, .95, .86), foot: [1, .85, .55], tr: .6 },
      { k: 'a4Stern', b: 48, floor: [.78, .76, .5, 1], c: tint(.95, .95, .9), c2: tint(1, .96, .72), foot: [1, .9, .3], tr: .6 },
      { k: 'a4Wand', b: 65, floor: [.4, .7, 1.15, 1], c: tint(1, 1.04, 1.08), c2: tint(.9, 1.05, 1.2), foot: [.2, .9, 1.7], drop: 1, tr: .5 },
      { k: 'a4Eis', b: 83, floor: [.78, .95, 1.02, 1], c: tint(1, 1.02, 1.03), c2: tint(.95, 1.02, 1.08), foot: [.5, 1, 1.3], drop: 1, tr: .42 }
    ] }
];
DUELLE.push(...DUELLE_NEU); DUELLE.forEach((d, i) => d.chart = d.id ? CHARTS[d.id] : LEVEL_CHARTS[i]); let MECH = null; // MECH = eigene Regeln eines Duells: neu, schritt, sicht, drunter, drueber, hinweis
function setDuell(i) { L = DUELLE[i]; CHART = L.chart; ({ s16: S16, off: OFF, maps: MAPS } = CHART); BEAT = S16 * (CHART.sq || 4); WERT = MAPS.map(bewerte); store.d = i; S.en.kind = L.kind || ''; MECH = L.mech || null; $('h7').hidden = !(MECH && MECH.hinweis); $('h7').innerHTML = MECH && MECH.hinweis || ''; $('pm').innerHTML = L.marken.map(b => `<b style="left:${bar(b) / L.ende * 100}%"></b>`).join(''); $('dn').innerHTML = `<b>${L.gegner}</b>„${L.song}“ von ${L.autor}`; $('h5').hidden = !L.kind; $('h6').hidden = !MAPS[4].notes.some(n => n[1] === 3); buildLevels(); }
// Duell wechseln: Vorhang zu, umbauen, Vorhang auf
// auf kleinen Geräten bleibt nur ein zusätzlicher Gegner im Grafikspeicher
let zuletzt = []; const gebaut = {}, klein = Math.min(screen.width, screen.height) < 900 && matchMedia('(pointer:coarse)').matches; function raus(k) { for (const n of gebaut[k] || []) { GL.frei(Art.T[n]); delete Art.T[n]; } delete gebaut[k]; }
let wahl = 0, kette = Promise.resolve(); async function wechsel(i) {
  if (G.st !== 'title') return; i = (i + DUELLE.length) % DUELLE.length; const id = ++wahl, pl = $('play'); pl.disabled = true; G.zu = true; G.loaded = false; const txt = p => { if (id === wahl) pl.textContent = `Bühne wird umgebaut: ${Math.round(p * 100)} %`; }; txt(0);
  await new Promise(r => setTimeout(r, 620)); if (id !== wahl) return; const vorher = kette; let fertig; kette = new Promise(r => fertig = r); await vorher; if (id !== wahl) { fertig(); return; } const d = DUELLE[i], bau = d.kind && !gebaut[d.kind] ? [...ArtTeile[d.kind]] : []; { zuletzt = [d.kind, ...zuletzt.filter(k => k !== d.kind)]; const weg = zuletzt.filter(k => k && gebaut[k] && k !== d.kind).slice((klein ? 1 : 3) - 1); for (const k of weg) { if (k === L.kind) G.leer = true; raus(k); } } const vor = new Set(Object.keys(Art.T)); let ps = 0, pa = bau.length ? 0 : 1; const snd = Snd.load(d.datei, d.chart.firstLoud, v => { ps = v; txt((ps + pa) / 2); }); snd.catch(() => { });
  const nn = bau.length; while (bau.length) { bau[0](); bau.shift(); pa = 1 - bau.length / nn; txt((ps + pa) / 2); await new Promise(r => setTimeout(r, 0)); } if (nn) gebaut[d.kind] = Object.keys(Art.T).filter(k => !vor.has(k)); fertig(); if (id !== wahl) return;
  setDuell(i); G.leer = false; save(); G.t = -4; ruhe(); G.zu = false; try { await snd; } catch (e) { if (id === wahl) pl.textContent = 'Der Song konnte nicht geladen werden'; return; } if (id === wahl) { pl.textContent = 'Vorhang auf'; pl.disabled = false; G.loaded = true; }
}
const ruhe = () => { S.setStrikes([]); Object.assign(S.en, { dmg: 0, hat: null, broke: -1, bow: 0, hitT: -9, s1: G.st === 'title' ? 1 : 0, s2: 0, t1: -99, t2: -99 }); S.ps.length = 0; };
const G = { st: 'load', t: -5, notes: [], hp: 1, pts: 0, combo: 0, max: 0, held: [null, null], down: [0, 0], cur: 1, shake: 0, side: 0, flash: 0, fc: [1, 1, 1], ab: 0, auto: false };
window.__G = G;
let store = {}; try { store = JSON.parse(localStorage.getItem('klingentakt') || '{}'); } catch (e) { } const lvs = () => store.p[store.d][lv]; const save = () => { try { localStorage.setItem('klingentakt', JSON.stringify(store)); } catch (e) { } };
if (!store.m && !store.p) { // ältere Spielstände: eine Stufe → jetzt Map 5, drei Stufen → jetzt Maps 1, 3 und 5
  const o = store.l || [{}, {}, { best: store.best, acc: store.acc, prog: store.prog }]; store.m = [o[0] || {}, {}, o[1] || {}, {}, o[2] || {}]; store.lv = [0, 2, 4][store.lv ?? 0]; for (const k of ['l', 'best', 'acc', 'prog', 'tut']) delete store[k];
}
store.p ??= [store.m, []]; delete store.m; DUELLE.forEach((d, i) => { store.p[i] ??= []; for (let j = 0; j < 5; j++) store.p[i][j] ??= {}; }); store.d = Math.min(store.d || 0, DUELLE.length - 1);
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 15 8.8 22.8 9.4 16.9 14.5 18.7 22.2 12 18 5.3 22.2 7.1 14.5 1.2 9.4 9 8.8Z" fill="#f0c463" stroke="#6b3a10" stroke-width="1.4"/></svg>';
const titel = i => `${WERT[i].name} <span class="st">${komma(WERT[i].sterne)}${STAR}</span>`;
function setLevel(i) { lv = store.lv = clamp(i, 0, MAPS.length - 1); ({ ap: AP, win: WIN, hp: HP } = MAPS[lv]); save(); document.querySelectorAll('#lv button').forEach((b, j) => b.setAttribute('aria-pressed', j === lv)); $('lvn').innerHTML = titel(lv); const r = $('ptick'), g = lvs().prog || 0; r.style.left = g + '%'; r.hidden = !g || g >= 100; for (const e of document.querySelectorAll('.mk')) e.innerHTML = Faces.html(WERT[lv].gesicht); best(); }
function buildLevels() { $('lv').innerHTML = MAPS.map((m, i) => `<button aria-label="${WERT[i].name}, ${komma(WERT[i].sterne)} Sterne">${Faces.html(WERT[i].gesicht)}<span>${komma(WERT[i].sterne)}</span></button>`).join(''); document.querySelectorAll('#lv button').forEach((b, i) => b.onclick = () => setLevel(i)); setLevel(store.lv ?? 0); }
let userOff = (store.off || 0) / 1000; const nf = n => n.toLocaleString('de-DE'); const touch = matchMedia('(hover:none) and (pointer:coarse)').matches;
if (touch) { $('h1').textContent = 'Links parieren: linke Bildhälfte antippen'; $('h2').textContent = 'Rechts parieren: rechte Bildhälfte antippen'; $('keys').innerHTML = '<span><b>Linke</b> Hälfte</span><span><b>Rechte</b> Hälfte</span>'; }

// ---------- Größe ----------
const cv = $('c'); let dpr = 1, quality = 1;
function size() { const w = innerWidth, h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2) * quality; const mx = Math.sqrt(3.4e6 / (w * h * dpr * dpr)); if (mx < 1) dpr *= mx; GL.resize(Math.round(w * dpr), Math.round(h * dpr)); S.layout(GL.W, GL.H); }

// ---------- Ablauf ----------
function show(id) { for (const p of ['title', 'pause', 'fail', 'res']) $(p).classList.toggle('on', p === id); }
function fresh() {
  G.notes = MAPS[lv].notes.map(([t, s, len, m, k, x], i) => ({ t, s, len, m, k, x, i, st: 0, h: [0, 0], d: [0, 0], ziel: s === 3 ? Math.max(3, Math.round(len * [3, 4, 5.5, 6.5, 7.5][lv])) : 0 })); G.dbl = G.notes.filter(n => n.s === 2).length; S.setStrikes(G.notes.filter(n => n.s < 3)); G.wi = null; G.wn = 0; G.wh = 0;
  Object.assign(G, { hp: 1, pts: 0, combo: 0, max: 0, held: [null, null], first: 0, rip: 0, cnt: [0, 0, 0, 0], stray: 0, devs: [], said: 0, petal: 0, hatT: false, failT: 0, done: false, scene: 0 }); Object.assign(S.en, { dmg: 0, hitT: -9, hat: null, broke: -1, bow: 0, s1: 0, s2: 0, t1: L.stufen ? bar(L.stufen[0]) : 1e9, t2: L.stufen ? bar(L.stufen[1]) : 1e9 }); G.ev = 0; S.ps.length = 0; S.me.until = -9; S.me.th = -9; S.me.hist.length = 0; if (MECH && MECH.neu) MECH.neu(G, S, lv); hud(true);
}
async function begin() {
  if (!Snd.ready) return; await Snd.resume(); show(null); fresh(); $('hud').classList.add('on'); $('pbtn').style.display = 'flex'; $('keys').classList.add('on'); setTimeout(() => $('keys').classList.remove('on'), 5200);
  const lead = BEAT * 5; Snd.start(0, lead); for (let i = 0; i < 3; i++) Snd.knock(.06 + BEAT * (1 + i)); G.st = 'play'; G.t = -lead; G.cTgt = 1; G.cur = Math.min(G.cur, .3); store.n = (store.n || 0) + 1; save();
}
function pause() { if (G.st !== 'play' || G.failT) return; G.st = 'pause'; G.pt = G.t; Snd.stop(); G.held = [null, null]; G.down = [0, 0]; for (const n of G.notes) if (n.st === 2) n.st = 3; $('off').value = Math.round(userOff * 1000); setO(); show('pause'); $('pbtn').style.display = 'none'; }
async function cont() { await Snd.resume(); show(null); $('pbtn').style.display = 'flex'; if (G.pt < 0) return begin(); G.st = 'play'; const p = Math.max(0, G.pt - 1.6); for (const n of G.notes) if (!n.st && n.t < G.pt - .02) n.st = 3; Snd.start(p, .25); }
function toTitle() { Snd.stop(); G.st = 'title'; G.t = -4; $('hud').classList.remove('on'); $('pbtn').style.display = 'none'; ruhe(); best(); show('title'); }
function best() { const b = lvs(); $('best').textContent = b.best ? `Bestes Duell: ${nf(b.best)} Punkte, ${b.acc} %` : b.prog ? `Bisher ${b.prog} % geschafft` : 'Noch nicht gespielt'; }
function fail() { G.failT = G.t; G.failP = performance.now(); Snd.slow(); G.combo = 0; hud(); const p = Math.floor(clamp(G.t / L.ende) * 100), old = lvs().prog || 0; if (p > old) { lvs().prog = p; save(); } $('fT').textContent = 'Entwaffnet'; $('fL').innerHTML = titel(lv); $('fP').textContent = `${p} % geschafft. ` + (p > old && old ? 'So weit bist du noch nie gekommen.' : p >= 95 ? 'Das war ganz knapp.' : `Dein weitester Versuch: ${Math.max(p, old)} %.`); if (ausgleich()) $('fP').textContent += ' Takt automatisch angepasst.'; setTimeout(() => { if (G.failT) { G.cTgt = 0; } }, 700); setTimeout(() => { if (G.failT && G.st === 'play') { G.st = 'over'; Snd.stop(); $('hud').classList.remove('on'); show('fail'); $('pbtn').style.display = 'none'; } }, 1500); }
function acc() { const [a, b, c, d] = G.cnt, n = a + b + c + d; return n ? (a + b * .6 + c * .3) / n * 100 : 100; }
function finish() {
  if (G.done) return; G.done = true; G.st = 'res'; G.cTgt = 0; $('hud').classList.remove('on'); $('pbtn').style.display = 'none'; const A = acc(), a1 = A.toFixed(1).replace('.', ','), full = G.cnt[3] === 0, rec = lvs(), nb = G.pts > (rec.best || 0); if (nb) { rec.best = G.pts; rec.acc = a1; } rec.prog = 100; save();
  $('rT').textContent = A > 97 && full ? 'Unantastbar' : A > 93 ? 'Meisterklinge' : A > 85 ? 'Edler Degen' : A > 72 ? 'Gewonnen' : 'Gerade so gewonnen'; $('rS').textContent = nf(G.pts); $('rB').textContent = nb ? 'Neuer Bestwert' : `Bestwert: ${nf(rec.best)}`; $('rL2').innerHTML = titel(lv);
  $('rL').innerHTML = [['Genauigkeit', a1 + ' %'], ['Längste Serie', G.max], ['Perfekt', G.cnt[0]], ['Gut', G.cnt[1]], ['Knapp', G.cnt[2]], ['Verfehlt', G.cnt[3]], ['Gegenstöße', `${G.rip} von ${G.dbl}`]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  const hs = new Array(23).fill(0); for (const d of G.devs) hs[clamp(Math.round(d / .01) + 11, 0, 22)]++; const m = Math.max(1, ...hs); $('hist').innerHTML = hs.map(h => `<i style="height:${h / m * 100}%"></i>`).join('');
  const am = ausgleich(), med = G.med, f = $('fix'); $('tip').textContent = am ? `Du warst im Schnitt ${Math.abs(med)} ms zu ${med > 0 ? 'spät' : 'früh'}. Der Takt ist jetzt angepasst.` : 'Du triffst im Schnitt genau auf den Ton.'; f.hidden = !am; f.textContent = 'Anpassung zurücknehmen'; f.onclick = () => { setOff(userOff * 1000 - am); f.hidden = true; $('tip').textContent = 'Zurückgenommen.'; }; setTimeout(() => G.st === 'res' && show('res'), 900);
}
// gleicht Verzögerungen von Kopfhörer oder Bildschirm aus: mittlere Abweichung der sicheren Treffer, vorsichtig zu 70 %
function ausgleich() { const s = G.devs.filter(d => Math.abs(d) < .1).sort((a, b) => a - b); G.med = 0; if (s.length < 30) return 0; const m = G.med = Math.round(s[s.length >> 1] * 1000), breit = s[Math.floor(s.length * .8)] - s[Math.floor(s.length * .2)]; if (Math.abs(m) < 8 || breit > .09) return 0; const a = Math.round(m * .7); setOff(userOff * 1000 + a); return a; }
function setOff(ms) { store.off = Math.round(clamp(ms, -200, 200)); userOff = store.off / 1000; save(); }
function setO() { const v = +$('off').value; $('offO').textContent = v === 0 ? 'keiner' : `${Math.abs(v)} ms ${v > 0 ? 'später' : 'früher'}`; $('vol').value = Math.round((store.vol ?? .7) * 100); $('volO').textContent = $('vol').value + ' %'; }

// ---------- Anzeige ----------
let hs = -1, hc = -1, hp = -1; const jp = []; for (let i = 0; i < 8; i++) { const e = document.createElement('div'); e.className = 'j'; $('hud').append(e); jp.push(e); } let ji = 0;
function hud(force) {
  if (force) { hs = hc = hp = -1; $('combo').textContent = ''; }
  if (G.pts !== hs) { hs = G.pts; $('score').firstChild.data = nf(G.pts); $('score').lastChild.textContent = acc().toFixed(1).replace('.', ',') + ' %'; }
  if (G.combo !== hc) { hc = G.combo; const e = $('combo'); e.innerHTML = G.combo > 3 ? G.combo + '<small>in Serie</small>' : ''; if (G.combo > 3 && calm === 1) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }
  if (G.hp !== hp) { hp = G.hp; $('life').firstChild.style.transform = `scaleX(${clamp(G.hp)})`; $('life').classList.toggle('low', G.hp < .3); }
}
function word(side, txt, col) { const m = side === 2 ? 0 : side ? 1 : -1, p = S.pr(m * (S.L.gx + .02), S.L.gy - (side === 2 ? .2 : .13), 1), e = jp[ji++ % 8]; e.textContent = txt; e.style.color = col; const x = p[0] / GL.W * innerWidth, y = p[1] / GL.H * innerHeight; e.animate([{ opacity: 0, transform: `translate(${x}px,${y + 8}px) translate(-50%,-50%) scale(.8)` }, { opacity: 1, transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(1.08)`, offset: .18 }, { opacity: 1, transform: `translate(${x}px,${y - 4}px) translate(-50%,-50%)`, offset: .55 }, { opacity: 0, transform: `translate(${x}px,${y - 18}px) translate(-50%,-50%)` }], { duration: 420, easing: 'ease-out' }); }
function say(t) { if (MECH && MECH.still && MECH.still(G.t)) return; const e = $('say'); e.textContent = t; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); }

// ---------- Wertung ----------
const css = ['#fff3c4', '#cfe9ff', '#d9b8a8'];
function hit(n, side, d) {
  const q = Math.abs(d) <= WIN[0] ? 0 : Math.abs(d) <= WIN[1] ? 1 : 2; G.cnt[q]++; G.combo++; G.max = Math.max(G.max, G.combo); G.devs.push(d); const dbl = n.s === 2; G.pts += Math.round(PTS[q] * (dbl ? 2 : 1) * (1 + Math.min(G.combo, 200) / 50)); G.hp = clamp(G.hp + HP.up[q]);
  const c = dbl ? GOLD : COL[side], pw = [1, .7, .45][q], sp = 1 + clamp(G.combo / 120) * .7;
  if (dbl) {
    G.rip++; S.en.hitT = G.t; S.en.hitS = n.i % 2 ? 1 : -1; for (const m of [-1, 1]) { S.spark(m * S.L.gx, S.L.gy, 26 * pw, GOLD, 1.35); S.ring(m * S.L.gx, S.L.gy, GOLD, .2); S.flare(m * S.L.gx, S.L.gy, [1.6, 1.2, .5], .55); } S.scraps(0, -.12, 9); S.flare(0, -.1, [1.4, 1.1, .6], .9, .2); G.shake = 1.5; G.flash = .13 * calm; G.fc = [1, .85, .5]; G.ab = .006; Snd.big(n.m, d < 0 ? Snd.at(n.t) : 0); word(2, q ? 'Gegenstoß' : 'Prachtvoll', '#ffd86b');
    const dm = G.rip >= G.dbl * .74 ? 3 : G.rip >= G.dbl * .42 ? 2 : G.rip >= G.dbl * .18 ? 1 : 0; if (dm > S.en.dmg) { S.en.dmg = dm; Snd.crack(); S.scraps(0, -.32, 22); }
    if (n.k === L.hut) { S.en.hat = { t: G.t, x: S.en.x, y: -.78 }; S.petals(30); }
    if (n.k === L.final) { S.en.broke = G.t; S.en.dmg = 3; Snd.crack(); S.scraps(0, -.32, 70); S.petals(140); G.shake = 3; G.flash = .4 * calm; }
  } else { const m = side ? 1 : -1; S.spark(m * S.L.gx, S.L.gy, (11 + 9 * pw) * sp, [c[0] * .5 + .6, c[1] * .4 + .55, c[2] * .4 + .4], .75 + pw * .4, -Math.PI / 2 + m * .5); if (q < 2) S.ring(m * S.L.gx, S.L.gy, c, .13 + .05 * pw, .26); S.flare(m * S.L.gx, S.L.gy, [c[0] * .6 + .5, c[1] * .6 + .5, c[2] * .6 + .5], .26 + .12 * pw); G.shake = Math.max(G.shake, .42 * pw); G.side = m; Snd.clash(n.m, q < 2, d < 0 ? Snd.at(n.t) : 0); word(side, q ? (d < 0 ? 'Früh' : 'Spät') : 'Perfekt', css[q]); }
  if (G.combo % 100 === 0) { S.petals(46); say(G.combo + ' in Serie'); } hud();
}
function miss(n, side, soft) { if (!soft) { G.cnt[3]++; } G.combo = 0; G.hp += (soft ? HP.drop : HP.miss) * (G.t < bar(4) ? .4 : 1); // Schonfrist im Vorspiel
  G.shake = Math.max(G.shake, 1); G.side = side === 2 ? 0 : side ? -1 : 1; G.flash = .1 * calm; G.fc = [.9, .05, .1]; G.ab = .004; Snd.miss(); word(side, soft ? 'Gelöst' : 'Getroffen', '#ff7a86'); hud(); if (G.hp <= 0 && !G.failT && !G.auto) fail(); }
function press(side, t, id = 1) {
  if (G.st !== 'play' || G.failT) return; G.down[side]++; S.swing(side, G.t); const g = G; let best = null; const wi = G.notes.find(n => n.s === 3 && !n.st && t > n.t - .16 && t < n.t + n.len + .05);
  if (wi) { wi.z = (wi.z || 0) + 1; G.wn = wi.z; G.wh = 1; const m = side ? 1 : -1, voll = wi.z >= wi.ziel; G.pts += Math.round((voll ? 60 : 40) * (1 + Math.min(G.combo, 200) / 50)); G.hp = clamp(G.hp + .004); S.spark(m * S.L.gx, S.L.gy, 7, [1, .85, .4], 1.1, -Math.PI / 2 + m * .5); S.ring(m * S.L.gx, S.L.gy, GOLD, .14, .2); G.shake = Math.max(G.shake, .3); G.side = m; Snd.clash(0, wi.z % 2); if (wi.z === wi.ziel) { word(2, 'Geschafft!', '#ffd86b'); S.petals(24); S.flare(0, S.L.gy - .1, [1.6, 1.2, .5], .8, .3); Snd.big(0); } hud(); return; }
  for (let i = G.first; i < G.notes.length; i++) { const n = G.notes[i]; if (n.t - t > .3) break; if (n.st || n.s === 3 || (n.s !== side && n.s !== 2) || (n.s === 2 && n.h[side])) continue; if (Math.abs(n.t - t) <= WIN[2]) { best = n; break; } }
  if (!best) { const nx = G.notes.some((n, i) => i >= G.first && i < G.first + 8 && !n.st && Math.abs(n.t - t) < .6); Snd.air(); if (nx) { G.hp += HP.stray; G.stray++; hud(); if (G.hp <= 0 && !G.auto) fail(); } return; }
  const d = t - best.t; if (best.s === 2) { best.h[side] = 1; best.d[side] = d; if (best.h[0] && best.h[1]) { best.st = 1; S.swing(2, G.t); const w = Math.abs(best.d[0]) > Math.abs(best.d[1]) ? best.d[0] : best.d[1]; hit(best, 2, w); } return; }
  hit(best, side, d); if (best.len) { best.st = 2; G.held[side] = best; Snd.grind(true); } else best.st = 1;
}
function release(side) { G.down[side] = Math.max(0, G.down[side] - 1); if (G.down[side]) return; const n = G.held[side]; if (n) { G.held[side] = null; if (G.t < n.t + n.len - .13) { n.st = 3; miss(n, side, true); } else { n.st = 1; loose(n, side); } if (!G.held[0] && !G.held[1]) Snd.grind(false); } }
function loose(n, side) { G.pts += Math.round(200 * (1 + Math.min(G.combo, 200) / 50)); G.hp = clamp(G.hp + .02); const m = side ? 1 : -1; S.spark(m * S.L.gx, S.L.gy, 18, [1, .95, .8], 1.1); S.ring(m * S.L.gx, S.L.gy, [1, 1, .9], .17); hud(); }
function step() {
  const t = G.t; if (MECH && MECH.schritt) MECH.schritt(t, G); while (G.first < G.notes.length && G.notes[G.first].st && G.notes[G.first].st !== 2 && G.notes[G.first].t < t - .2) G.first++;
  for (let i = G.first; i < G.notes.length; i++) { const n = G.notes[i]; if (n.t > t) break; if (n.s === 3) { if (!n.st) { G.wi = n; if (G.auto && t > (n.nx || n.t)) { press((n.z || 0) % 2, t); G.down = [0, 0]; n.nx = Math.max(t, n.nx || 0) + .1; } if (t > n.t + n.len) { n.st = 1; G.wi = null; G.combo++; G.max = Math.max(G.max, G.combo); if ((n.z || 0) < n.ziel) { G.hp -= .03; word(2, 'Schneller!', '#ff9c8a'); } hud(); } } continue; } if (G.auto && !n.st) { G.t = t; for (const s of n.s === 2 ? [0, 1] : [n.s]) { press(s, n.t + (G.jit ? G.jit() : 0)); if (!n.len) G.down[s] = 0; } } if (!n.st && t > n.t + WIN[2]) { n.st = 3; miss(n, n.s); if (G.failT) return; } }
  for (const s of [0, 1]) { const n = G.held[s]; if (n && t >= n.t + n.len) { n.st = 1; G.held[s] = null; loose(n, s); if (!G.held[0] && !G.held[1]) Snd.grind(false); if (G.auto) G.down[s] = 0; } else if (n) { const m = s ? 1 : -1; if (Math.random() < .75) S.spark(m * S.L.gx, S.L.gy, 2, [1, .8, .45], .95, -Math.PI / 2 + m * .7); G.shake = Math.max(G.shake, .16); } }
  for (const n of G.notes) if (n.s === 3 && !n.sg && t > n.t - .75 && t < n.t) { n.sg = 1; say('Trommeln!'); }
  while (G.said < L.says.length && t >= bar(L.says[G.said][0]) - (G.said ? .1 : BEAT * 2)) { if (t < bar(L.says[G.said][0]) + 1) say(L.says[G.said][1]); G.said++; }
  if (L.stufen) while (G.ev < 2 && t >= bar(L.stufen[G.ev])) { // Verwandlung
    G.ev++; if (t < bar(L.stufen[G.ev - 1]) + 1) { S.scraps(0, -.3, 50); S.petals(50); S.flare(0, -.25, L.blitz || [2, .7, .2], 1.4, .5); G.shake = 2.6; G.flash = .22 * calm; G.fc = L.blitz ? [.4, .8, 1] : L.jubel ? [1, .85, .5] : [1, .35, .1]; G.ab = .008; Snd.crack(); L.jubel ? Snd.fanfare() : Snd.howl(); } }
  const ab = L.ende + L.nach; if (t > ab) S.en.bow = S.sm((t - ab) / .7); if (t > L.ende + L.schluss) finish();
}

// ---------- Eingabe ----------
const KL = new Set(['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyW', 'KeyX', 'ArrowLeft', 'ShiftLeft']), KR = new Set(['KeyJ', 'KeyK', 'KeyL', 'KeyI', 'KeyO', 'Semicolon', 'ArrowRight', 'ShiftRight']);
const evT = e => Snd.time(e.timeStamp > 1e12 ? performance.now() : Math.min(e.timeStamp, performance.now())) - userOff;
addEventListener('keydown', e => {
  if (e.repeat) { if (KL.has(e.code) || KR.has(e.code)) e.preventDefault(); return; } if (e.target.tagName === 'INPUT' && e.code !== 'Escape') return;
  if ($('quellen').classList.contains('on')) { if (e.code === 'Escape') $('qzu').click(); return; } if ($('plan').classList.contains('on')) { if (e.code === 'Escape') planZu(); return; } if (document.querySelector('#lgh-sc.offen')) return;
  if (G.st === 'play') { if (KL.has(e.code)) { e.preventDefault(); return press(0, evT(e)); } if (KR.has(e.code)) { e.preventDefault(); return press(1, evT(e)); } if (e.code === 'Escape' || e.code === 'KeyP') return pause(); if (e.code === 'KeyR') { G.failT = 0; return begin(); } }
  else if (G.st === 'title' && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) wechsel(store.d + (e.code === 'ArrowDown' ? 1 : -1)); else if (G.st === 'title' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) setLevel(lv + (e.code === 'ArrowRight' ? 1 : -1)); else if (e.code === 'Escape' && G.st === 'pause') cont(); else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR') && e.target.tagName !== 'BUTTON') { if (G.st === 'pause') cont(); else if (['title', 'over', 'res'].includes(G.st) && !$('play').disabled) begin(); }
});
addEventListener('keyup', e => { if (KL.has(e.code)) release(0); else if (KR.has(e.code)) release(1); });
const pt = new Map(); cv.addEventListener('pointerdown', e => { e.preventDefault(); const s = e.pointerType === 'mouse' ? (e.button === 2 ? 1 : 0) : e.clientX > innerWidth / 2 ? 1 : 0; const id = e.pointerId + ':' + (e.pointerType === 'mouse' ? e.button : 0); if (G.st !== 'play') return; pt.set(id, s); press(s, evT(e)); });
const up = e => { const id = e.pointerId + ':' + (e.pointerType === 'mouse' ? e.button : 0); if (pt.has(id)) { release(pt.get(id)); pt.delete(id); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
// zweite Maustaste löst bei gedrückter erster kein pointerdown aus
cv.addEventListener('mousedown', e => { if (!pt.has('1:' + e.button) && G.st === 'play' && !touch && (e.buttons & (e.buttons - 1))) { const s = e.button === 2 ? 1 : 0; pt.set('m' + e.button, s); press(s, evT(e)); } }); addEventListener('mouseup', e => { if (pt.has('m' + e.button)) { release(pt.get('m' + e.button)); pt.delete('m' + e.button); } });
addEventListener('contextmenu', e => { if (!e.target.closest || !e.target.closest('#lgh-sc')) e.preventDefault(); }); addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.card, #lgh-sc')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => document.hidden && pause()); addEventListener('blur', () => { if (window.LGH_SPIEL) pause(); for (const s of [0, 1]) if (G.down[s]) { G.down[s] = 1; release(s); } });
// Einstellungen (nur im Spiele-Hub, dort bringt lgh-modul.js das Menü mit) und Quellen der Musik
if (window.LGH_SPIEL) document.documentElement.classList.add('hub'); Snd.stumm(!!store.stumm); $('gear').onclick = () => window.LGH && LGH.oeffnen(); $('note').onclick = () => $('quellen').classList.add('on'); $('qzu').onclick = () => { $('quellen').classList.remove('on'); $('note').focus(); };
// Spielplan: alle Duelle auf einen Blick
function plan() {
  $('pl').innerHTML = DUELLE.map((d, i) => { const w = d.chart.maps.map(bewerte), p = store.p[i], n = p.filter(r => r.best).length; return `<button data-i="${i}" ${i === store.d ? 'aria-current="true"' : ''} style="--n:${i}"><img src="gegner_${d.id || i + 1}.webp" alt="" width="120" height="120"><span><b>${d.gegner}</b><i>${d.song}</i><em>${komma(w[0].sterne)} bis ${komma(w[4].sterne)}${STAR}</em><u aria-label="${n} von 5 Maps geschafft">${p.slice(0, 5).map((r, j) => `<s class="${r.best ? 'ok' : r.prog ? 'an' : ''}" ${r.prog && !r.best ? `style="--p:${r.prog}%"` : ''}></s>`).join('')}</u></span></button>`; }).join('');
  for (const b of $('pl').children) b.onclick = () => { planZu(); const i = +b.dataset.i; if (i !== store.d) wechsel(i); }; $('plan').classList.add('on'); const c = $('pl').querySelector('[aria-current]'); if (c) { c.scrollIntoView({ block: 'nearest' }); c.focus({ preventScroll: true }); }
}
const planZu = () => { $('plan').classList.remove('on'); $('dn').focus(); }; $('dn').onclick = $('planb').onclick = () => G.st === 'title' && plan(); $('plzu').onclick = planZu; $('plan').onclick = e => { if (e.target === $('plan')) planZu(); };
window.LGH_ZEILEN = () => [{ text: 'Ton', an: !store.stumm, setze: v => { store.stumm = v ? 0 : 1; Snd.stumm(!v); save(); } }];
$('play').onclick = begin; $('dl').onclick = () => wechsel(store.d - 1); $('dr').onclick = () => wechsel(store.d + 1); $('again1').onclick = $('again2').onclick = $('again3').onclick = () => { G.failT = 0; begin(); }; $('cont').onclick = cont; $('quit').onclick = toTitle; for (const e of document.querySelectorAll('.chg')) e.onclick = () => { G.failT = 0; toTitle(); };  $('pbtn').onclick = pause;
$('off').oninput = () => { setOff(+$('off').value); setO(); }; $('vol').oninput = () => { store.vol = $('vol').value / 100; Snd.vol(store.vol); save(); setO(); }; $('vol').onchange = () => Snd.clash(74, true);

// ---------- Zeichnen ----------
function env(str, t, dec) { const x = (t - OFF) / S16, k = Math.floor(x); let v = 0; for (let i = 0; i < 6; i++) { const c = str[k - i]; if (c > 3) v = Math.max(v, c / 9 * Math.exp(-(x - k + i) * S16 / dec)); } return v; }
// Ort einer Note; bei Seitenwechsel kreuzt sie im mittleren Drittel die Bühne
function ort(n, s, s1) { if (n.x !== 1) return S.lane(s, s1); const f = v => { const u = S.sm((v - .3) / .32), a = S.lane(1 - s, v), b = S.lane(s, v); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * .05]; }, a = f(s1), b = f(s1 + .012); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }
// Wirbel: große Sonnenscheibe zwischen den Ringen, füllt sich beim Trommeln
function wirbel(n, t) { const T = Art.T, on = t >= n.t - .16, a = on ? 1 : clamp(1 - (n.t - t) / AP), f = clamp((n.z || 0) / n.ziel), y = S.L.gy - .16, R = lerp(.62, .25, on ? 1 : S.sm(a)) * (1 + G.wh * .08), rest = clamp((t - n.t) / n.len), c = add(1.2, .85, .3, .9 * a); G.wh *= .82; S.spr(T.glow, 0, y, 1, .8, .8, { c: [0, 0, 0, .6 * a] }); S.spr(T.ring, 0, y, 1, R * 1.24, R * 1.24, { c }); S.spr(T.disc0, 0, y, 1, .22, .22, { c: tint(.12, .04, .1, .85 * a) }); for (let i = 0; i < 16; i++) { const w = i / 16 * 6.2832 + t * (1 + f * 5), d = .15 + G.wh * .02, z = i / 16 < f ? 1 : .28; S.spr(T.noteBase, Math.cos(w) * d, y + Math.sin(w) * d, 1, .07, .034, { rot: w, c: tint(1 * z, .8 * z, .32 * z, a) }); } S.spr(T.disc0, 0, y, 1, .21 * f, .21 * f, { c: tint(1, .82, .34, a) }); if (f > 0) S.spr(T.star, 0, y, 1, .13 * (1 + G.wh * .25), .13 * (1 + G.wh * .25), { rot: t * 4, c: tint(1, 1, 1, a) }); if (on) for (const m of [-1, 1]) { S.spr(T.ring, m * S.L.gx, S.L.gy, 1, .135 + .04 * Math.abs(Math.sin(t * 16 + m)), .135 + .04 * Math.abs(Math.sin(t * 16 + m)), { c: add(1.3, .95, .4, .9) }); const k = 1 - rest, b = S.pr(m * .13, y + .16, 1), e = S.pr(m * .13 * (1 - k), y + .16, 1); S.px(T.white, b, e, S.S * .006, S.S * .006, tint(1, .85, .4), tint(1, .85, .4)); } }
function drawNotes(t, q, look) {
  const L = S.L; // weicher Schatten unter Bahn und Ring, damit Noten auf jeder Kulisse lesbar sind
  for (const s of [0, 1]) { const pts = []; for (let i = 0; i <= 26; i++) { const p = S.lane(s, i / 26); pts.push(S.pr(p[0], p[1], 1)); } for (const [w, a] of [[.15, .4], [.08, .6]]) S.thread(pts, S.S * w, f => [0, 0, 0, a * Math.min(1, f * 4)]); }
  for (const s of [0, 1]) { const pts = []; for (let i = 0; i <= 26; i++) { const p = S.lane(s, i / 26); pts.push(S.pr(p[0], p[1], 1)); } const pu = Math.exp(-(q % 1) * 3) * .12, c = COL[s]; S.thread(pts, S.S * .0075, f => { const a = (.13 + pu + .3 * f * f) * Math.min(1, f * 6); return add(c[0] * .6 + .25, c[1] * .6 + .2, c[2] * .6 + .15, a * .75); }); }
  for (const s of [0, 1]) { const m = s ? 1 : -1, d = G.down[s] || t < S.me.until - .02 && S.me.side === s ? 1 : 0, c = COL[s]; for (const [w, a] of [[.6, .75], [.42, .85], [.28, .9], [.2, .8]]) S.spr(Art.T.glow, m * L.gx, L.gy, 1, w, w, { c: [0, 0, 0, a] }); S.spr(Art.T.disc0, m * L.gx, L.gy, 1, .1, .1, { c: [0, 0, 0, .5] }); S.spr(Art.T.guard, m * L.gx, L.gy, 1, .135 * (1 + d * .1), .135 * (1 + d * .1), { rot: q * .1 * m, sh: .4 }); S.spr(Art.T.ring, m * L.gx, L.gy, 1, .105, .105, { c: add(c[0], c[1], c[2], .55 + d * .8) }); if (d) S.spr(Art.T.glow, m * L.gx, L.gy, 1, .17, .17, { c: add(c[0], c[1], c[2], .6) }); }
  const vis = s => { let a = clamp(s / .12); if (look.dark) a *= lerp(1, .1, S.sm((s - .42) / .22)); if (s > 1) a *= clamp(1 - (s - 1) * 7); return a; };
  const T = Art.T, last = []; for (let i = G.first; i < G.notes.length; i++) { const n = G.notes[i]; if (n.t - t > AP) break; last.push(n); }
  for (let j = last.length - 1; j >= 0; j--) {
    const n = last[j], s1 = 1 - (n.t - t) / AP; if (n.st === 1 || n.s < 3 && ( (n.st === 3 && s1 > 1.15))) continue;
    if (n.s < 3 && n.len && (n.st === 0 || n.st === 2)) { const c = COL[n.s], a = n.st === 2 ? 1 : Math.min(1, s1), b = clamp(1 - (n.t + n.len - t) / AP); if (a > b) { const pts = [], N = 18; for (let i = 0; i <= N; i++) { const p = S.lane(n.s, lerp(b, a, i / N)); pts.push(S.pr(p[0], p[1], 1)); } const on = n.st === 2 ? 1.5 + Math.sin(t * 70) * .3 : .8, si = MECH && MECH.sicht ? MECH.sicht(n, s1, t) : 1, dim = f => Math.max(.4, vis(lerp(b, a, f))) * si, act = n.st === 2 ? 1.25 : 1;
      S.thread(pts, S.S * .05, f => tint(.07, .01, .06, .95 * dim(f))); S.thread(pts, S.S * .031, f => tint(c[0] * .8 * act, c[1] * .8 * act, c[2] * .8 * act, dim(f)));
      S.thread(pts, S.S * .024, f => { const v = Math.max(.25, vis(lerp(b, a, f))) * si; return add(c[0], c[1], c[2], .55 * on * v * Math.min(1, f * 7)); }); S.thread(pts, S.S * .008, f => add(1, 1, 1, .6 * Math.min(1, f * 7) * on * Math.max(.3, vis(lerp(b, a, f))) * si));   if (n.t + n.len - t < AP) { const e = S.lane(n.s, b), r = Math.atan2(e[3], e[2]), k = .5 + .3 * b, v = Math.max(.45, vis(b)) * si; S.spr(T.noteBase, e[0], e[1], 1, .075 * k * 1.3, .075 * k * 1.3, { rot: r + Math.PI / 2, c: tint(.07, .01, .06, v) }); S.spr(T.noteBase, e[0], e[1], 1, .075 * k, .062 * k, { rot: r + Math.PI / 2, c: tint(1, 1, .95, v) }); } } if (n.st === 2) continue; }
    const D = n.s === 2; if (n.s === 3) { wirbel(n, t); continue; } if (D && s1 < 1.1) { const a = S.lane(0, s1), b = S.lane(1, s1), v = vis(s1) * (MECH && MECH.sicht ? MECH.sicht(n, s1, t) : 1); S.thread([S.pr(a[0], a[1], 1), S.pr(b[0], b[1], 1)], S.S * .006, f => add(1, .74, .25, .5 * v * (.35 + Math.abs(f - .5) * 1.3))); }
    for (const s of D ? [0, 1] : [n.s]) { if (D && n.h[s]) continue; const p = ort(n, s, s1), v = (n.x === 1 ? Math.max(.75 * clamp(s1 / .12) * (s1 > 1 ? clamp(1 - (s1 - 1) * 7) : 1), vis(s1)) : vis(s1)) * (n.st === 3 ? .35 : 1) * (MECH && MECH.sicht ? MECH.sicht(n, s1, t) : 1); if (v < .01) continue; const c = D ? GOLD : COL[s], r = Math.atan2(p[3], p[2]), k = (.5 + .5 * clamp(s1)) * (D ? 1.22 : 1), w = .135 * k, h = .0675 * k; if (n.x === 1) { for (let j = 5; j > 0; j--) { const o = ort(n, s, Math.max(0, s1 - j * .022)), z = 1 - j / 6; S.spr(T.glow, o[0], o[1], 1, .1 * k * z + .03, .1 * k * z + .03, { c: add(.8, .35, 1.3, .55 * v * z) }); } S.spr(T.ring, p[0], p[1], 1, .135 * k, .135 * k, { rot: t * 3, c: add(.75, .35, 1.3, .9 * v) }); }
      S.spr(T.glow, p[0], p[1], 1, .15 * k, .15 * k, { c: add(c[0], c[1], c[2], .5 * v) }); S.spr(T.noteBase, p[0], p[1], 1, w * 1.16, h * 1.3, { rot: r, ax: .62, c: tint(.08, .02, .06, .8 * v) }); S.spr(T.noteBase, p[0], p[1], 1, w, h, { rot: r, ax: .62, c: tint(c[0] * 1.02, c[1] * 1.02, c[2] * 1.02, v) }); S.spr(T.noteTop, p[0], p[1], 1, w, h, { rot: r, ax: .62, c: tint(1, 1, 1, .92 * v) }); }
  }
}
let lastP = 0, slowN = 0; G.freeze = null;
function frame(pn) { requestAnimationFrame(frame); draw(pn); }
function draw(pn) { if (G.leer) return; // Umbau: der geschlossene Vorhang bleibt stehen
  const dt = Math.min(.05, Math.max(.001, (pn - lastP) / 1000)); if (lastP && G.st === 'play') { slowN = pn - lastP > 24 ? slowN + 1 : Math.max(0, slowN - .4); if (slowN > 70 && quality > .55) { quality *= .8; slowN = 0; size(); } } lastP = pn;
  if (G.st === 'play') { if (G.failT) G.t += dt * Math.max(.25, 1 - (pn - G.failP) / 1300); else { if (G.freeze === null) { const nt = Snd.time(pn) - userOff; G.t = nt; } step(); } }
  else if (G.st !== 'pause' && G.freeze === null) G.t += dt * (G.st === 'over' ? .5 : 1);
  if (G.st === 'title' && G.t > 2) G.t -= BEAT * 8;
  const t0 = G.t; if (L.stufen && G.st !== 'title') { S.en.s1 = clamp((t0 - S.en.t1) / .55); S.en.s2 = clamp((t0 - S.en.t2) / .7); } const t = G.t, q = (t - OFF) / BEAT, playing = G.st === 'play' || G.st === 'pause'; let kick = env(CHART.kick, t, .11), sn = env(CHART.snare, t, .16); if (t < 0) kick = Math.exp(-(((q % 1) + 1) % 1) * 4) * .4;
  let si = 0; for (let i = 0; i < L.scenes.length; i++) if (t >= bar(L.scenes[i].b) - .3) si = i; if (G.st === 'title') si = 0; const cur = L.scenes[si], prev = L.scenes[si - 1], e = clamp((t - bar(cur.b) + .3) / .62), k2 = S.sm(e), mix = (a, b) => a.map((v, i) => lerp(v, b[i], k2)), P = prev || cur; const look = { c: mix(P.c, cur.c), c2: mix(P.c2, cur.c2), eyes: cur.eyes, dark: MAPS[lv].dark && cur.dark && t < bar((L.scenes[si + 1] || { b: 1e6 }).b) - .6 }, foot = mix(P.foot, cur.foot), fl = mix(P.floor, cur.floor), drop = cur.drop ? 1 : 0;
  // Kamera
  G.shake *= Math.exp(-9 * dt); G.flash *= Math.exp(-11 * dt); G.ab *= Math.exp(-9 * dt); G.side *= Math.exp(-7 * dt); const c = S.cam, sh = G.shake * calm; c.x = Math.sin(t * .37) * .02 + G.side * .012 * calm + (Math.random() - .5) * .011 * sh; c.y = Math.sin(t * .51) * .01 + (Math.random() - .5) * .011 * sh + kick * .004 - (G.st === 'title' && S.hh > .6 ? .09 : 0); c.z = (kick * (drop ? .03 : .014) + sh * .02) * calm + (G.st === 'title' ? .06 + Math.sin(t * .3) * .02 : 0); c.roll = (G.side * .006 + Math.sin(q * Math.PI / 4) * (drop ? .012 : .004)) * calm; S.setCam();
  G.cTgt ??= .36; if (G.st === 'title' || G.st === 'load') G.cTgt = G.zu ? 0 : .5; const cr = G.zu ? 7 : G.st === 'over' || G.st === 'res' ? 3.2 : 2.6; G.cur += (G.cTgt - G.cur) * (1 - Math.exp(-cr * dt));
  GL.begin(.05, .015, .03); const q2 = q; let front = null;
  if (e < 1 && prev) { front = S.SC[prev.k](1, kick, q2, prev.k === 'sturm' ? sn : 0, t); }
  const cb = S.SC[cur.k](e < 1 && prev ? k2 : 1, kick, q2, cur.k === 'sturm' ? sn * sn * 1.1 * lerp(1, calm, .7) : sn, t); S.floor(fl);
  if (front) { const o = 1 - S.sm(e * 1.5); if (o > .02) S.SC[prev.k + '_'] ? 0 : prevPieces(prev, o, kick, q2, t); } cb();
  const E = S.enemy(t, q, kick, look); S.lights(kick, foot); if (playing || G.st === 'over') { if (MECH && MECH.drunter) MECH.drunter(t, q, look, G); drawNotes(t, q, look); if (MECH && MECH.drueber) MECH.drueber(t, q, look, G); } S.enemyBlades(t, q, E, COL, cur.tr || .8); const pu = S.puppen[L.kind]; if (pu && pu.effekt) pu.effekt(t, E, kick);
  if (playing || G.st === 'over') S.myBlade(t, q, dt, G.held[0] && G.held[1] ? 2 : G.held[0] ? 0 : G.held[1] ? 1 : -1, COL); S.parts(G.st === 'pause' ? 0 : dt);
  S.curtain(clamp(G.cur), t * 2.2); S.portal([.78 + kick * .1, .74 + kick * .08, .72 + kick * .08, 1], kick);
  const lowHp = playing ? clamp((.3 - G.hp) / .3) : 0; GL.end({ bloom: drop ? .62 : .5, ab: G.ab * calm + (drop ? kick * .0012 : 0), vig: cur.dark ? .8 : .62, sat: G.failT ? lerp(1, .25, clamp((pn - G.failP) / 900)) : 1 - lowHp * .35, dark: G.st === 'pause' ? .5 : 1, flash: G.fc.map(v => v * G.flash), time: t }); if (playing) progress(clamp(t / L.ende));
}
let pLast = -1; function progress(f) { $('pf').style.transform = `scaleX(${f})`; $('pk').style.left = f * 100 + '%'; const p = Math.floor(f * 100); if (p === pLast) return; pLast = p; $('pct').textContent = p + ' %'; for (const b of $('pm').children) b.classList.toggle('ok', p >= parseFloat(b.style.left)); }
function prevPieces(p, o, k, q, t) { const bd = Stage.SC[p.k]; Stage.piecesOnly = true; bd(o, k, q, 0, t)(); Stage.piecesOnly = false; }


// ---------- Laden ----------
(async () => {
  try {
    if (!GL.init(cv)) { $('play').textContent = 'Dein Browser kann kein WebGL 2'; return; }
    if (Math.min(screen.width, screen.height) < 500) Art.setQ(.72); size(); addEventListener('resize', size); let pr = 0, pa = 0; const lab = () => $('play').textContent = `Bühne wird gebaut: ${Math.round((pr * .5 + pa * .5) * 100)} %`;
    const d0 = DUELLE[store.d], snd = Snd.load(d0.datei, d0.chart.firstLoud, v => { pr = v; lab(); }); snd.catch(() => { }); const teile = d0.kind ? [...Art.parts, ...ArtTeile[d0.kind]] : Art.parts; let vor0;
    for (let i = 0; i < teile.length; i++) { if (i === Art.parts.length) vor0 = new Set(Object.keys(Art.T)); teile[i](); pa = (i + 1) / teile.length; lab(); await new Promise(r => setTimeout(r, 0)); }
    if (d0.kind) zuletzt = [d0.kind], gebaut[d0.kind] = Object.keys(Art.T).filter(k => !vor0.has(k)); G.st = 'title'; G.t = -4; G.cur = 0; setDuell(store.d); ruhe(); requestAnimationFrame(frame); await snd; Snd.vol(store.vol ?? .7); $('play').textContent = 'Vorhang auf'; $('play').disabled = false; G.loaded = true;
    Snd.fetchSong(DUELLE[(store.d + 1) % DUELLE.length].datei).catch(() => { }); // nächster Song schon mal im Hintergrund
  } catch (err) { console.error(err); $('play').textContent = 'Der Song konnte nicht geladen werden'; }
})();
Object.assign(window.__G, { draw, fresh, press, release, step, begin, bar, size, setLevel, setD: setDuell, wechsel, duell: () => L });
}
