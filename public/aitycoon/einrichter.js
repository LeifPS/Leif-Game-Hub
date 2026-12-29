// Fenster „Gebäude einrichten lassen“: Grundriss vorher ansehen, Schwerpunkt und Geld wählen, dann baut das Team alles auf einmal
import { MOEBEL, RAEUME, GEBAEUDE, FORSCHUNG, STROM } from './daten.js';
import { zellen, DX, DZ } from './plan.js';
import { plane, ZWECKE } from './planer.js';

const FARBE = { entwicklung: '#c5d5e6', forschung: '#d6d0ea', rechen: '#39454c', daten: '#e6d6b4', test: '#cfe3dc', marketing: '#f0cfc0', support: '#cde2bd', schulung: '#e9d9c6', pause: '#f3e3a8', wc: '#cfe5ec', chef: '#e3c9a8' };
const KURZN = { rechen: 'Server', wc: 'WC', pause: 'Pause', schulung: 'Schulung' };
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* Grundriss von oben als Bild. neu: Nummern der Räume, die gerade dazugekommen sind */
export function grundrissBild(S, neu = new Set()) {
  const g = GEBAEUDE[S.stufe], e = 20, W = g.w * e, H = g.h * e, ex = Math.floor(g.w / 2); let h = `<rect x="0" y="0" width="${W}" height="${H}" fill="#ece8df"/>`;
  for (const r of S.raeume) h += `<rect x="${r.x * e}" y="${r.z * e}" width="${r.w * e}" height="${r.h * e}" fill="${FARBE[r.typ]}"/>`;
  for (const m of S.moebel) {
    const M = MOEBEL[m.typ], c = zellen(m.typ, m.x, m.z, m.r), x0 = Math.min(...c.map(q => q.x)), z0 = Math.min(...c.map(q => q.z)), fest = c.filter(q => !q.frei || M.flach), fx = Math.min(...fest.map(q => q.x)), fz = Math.min(...fest.map(q => q.z)), fw = Math.max(...fest.map(q => q.x)) - fx + 1, fh = Math.max(...fest.map(q => q.z)) - fz + 1, R = (f, p = 2, rr = 3) => `<rect x="${fx * e + p}" y="${fz * e + p}" width="${fw * e - 2 * p}" height="${fh * e - 2 * p}" rx="${rr}" fill="${f}"/>`;
    if (m.typ === 'rack') h += R('#11181c', 1.5, 1.5) + `<circle cx="${fx * e + 6}" cy="${fz * e + 6}" r="1.8" fill="#6fe0a8"/>`; else if (M.kuehlung) h += R('#8fb4c0'); else if (M.sitz) { const f = c.filter(q => q.frei), cx = f.reduce((a, q) => a + q.x + .5, 0) / f.length * e, cz = f.reduce((a, q) => a + q.z + .5, 0) / f.length * e; h += R('#8a6a4a', 2, 2) + `<circle cx="${cx}" cy="${cz}" r="5.5" fill="#2b3338"/>`; }
    else if (m.typ.startsWith('pflanze')) h += `<circle cx="${(x0 + .5) * e}" cy="${(z0 + .5) * e}" r="7" fill="#5f9a5a"/>`; else if (m.typ === 'teppich') h += R('#ffffff55', 2, 4); else if (M.ruhe) h += R('#b4623f', 2, 5); else if (M.wc) h += R('#7f9aa5'); else h += R('#a79e8d');
  }
  const wand = (x1, y1, x2, y2, b = 2.4, f = '#22292d') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${f}" stroke-width="${b}" stroke-linecap="square"/>`;
  for (const r of S.raeume) { h += `<rect x="${r.x * e}" y="${r.z * e}" width="${r.w * e}" height="${r.h * e}" fill="none" stroke="#22292d" stroke-width="2.4"/>`; }
  for (const r of S.raeume) { const t = r.tuer, x = t.x * e, y = t.z * e, L = t.s === 0 ? [x + 3, y, x + e - 3, y] : t.s === 2 ? [x + 3, y + e, x + e - 3, y + e] : t.s === 1 ? [x + e, y + 3, x + e, y + e - 3] : [x, y + 3, x, y + e - 3]; h += wand(...L, 4.4, '#ece8df'); }
  h += `<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" fill="none" stroke="#22292d" stroke-width="5"/>` + wand((ex - .4) * e, H - 1, (ex + 1.4) * e, H - 1, 7, '#ece8df');
  for (const r of S.raeume) { const n = KURZN[r.typ] || RAEUME[r.typ].name, lang = n.length * 7.4 + 13, quer = lang > r.w * e - 4 && r.h > r.w, br = (quer ? r.h : r.w) * e - 6, sz = Math.min(13, 13 * br / lang), cx = (r.x + r.w / 2) * e, cy = (r.z + r.h / 2) * e, w = Math.min(lang, br), an = neu.has(r.id); h += `<g${quer ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}><rect x="${cx - w / 2}" y="${cy - 9.5}" width="${w}" height="19" rx="6" fill="${an ? '#d0431b' : '#fffffff0'}"/><text x="${cx}" y="${cy + sz * .35}" font-size="${sz.toFixed(1)}" font-weight="700" text-anchor="middle" fill="${an ? '#fff' : '#1c1f22'}">${n}</text></g>`; }
  return `<svg viewBox="-3 -3 ${W + 6} ${H + 6}" role="img" aria-label="Grundriss mit ${S.raeume.length} Räumen">${h}</svg>`;
}

/* Wie viel Fläche noch leer ist, von 0 bis 1 */
export const freiAnteil = k => { const g = GEBAEUDE[k.ort().stufe]; return 1 - k.sicht.raeume.reduce((a, r) => a + r.w * r.h, 0) / (g.w * g.h); };

export function planerFenster(ui, o, art) {
  const k = ui.k, halle = GEBAEUDE[k.ort(o).stufe].halle; if (k.hier !== o) k.mitOrt(o, () => 0); const frei = k.mitOrt(o, () => freiAnteil(k)), leer = k.mitOrt(o, () => k.sicht.raeume.length) < 2;
  ui.pl = { o, art: art || (frei > .5 ? 'neu' : 'voll'), zweck: ui.pl?.zweck || 'gemischt', teil: ui.pl?.teil || .5, halle, leer }; ui.dialog('<div class="plan3" id="plan3"></div>', { k: 'planf', start: () => male(ui), ende: () => { ui.pl = null; } });
}
export function planerWahl(ui, was, wert) { const P = ui.pl; if (!P) return; P[was] = was === 'teil' ? +wert : wert; male(ui); }

function male(ui) {
  const P = ui.pl, k = ui.k, s = k.s, B = document.getElementById('plan3'); if (!B || !P) return; const { geld, zahl, kurz, knopf } = ui.wz, name = P.o ? k.ortName(P.o) : GEBAEUDE[s.stufe].name, chip = (w, v, t, an) => `<button class="chip2" data-a="pl:${w}:${v}" aria-pressed="${an}">${t}</button>`;
  const p = plane(k, { art: P.halle ? 'voll' : P.art, zweck: P.zweck, teil: P.teil }, P.o); P.p = p; let bild = '', fakt = '', text = '';
  if (p.ok) {
    const alt = new Set(s.raeume.map(r => r.id)), S = p.C.sicht, neu = new Set(P.art === 'neu' ? [] : S.raeume.filter(r => !alt.has(r.id)).map(r => r.id)); bild = grundrissBild(S, neu);
    const pfeil = (n, a, b, f = zahl) => a === b && !b ? '' : `<div><b>${f(b)}</b><span>${n}${a !== b ? `, vorher ${f(a)}` : ''}</span></div>`; fakt = `<div class="planz">${pfeil(p.nach.raeume === 1 ? 'Raum' : 'Räume', p.vor.raeume, p.nach.raeume)}${pfeil('Schreibtische', p.vor.sitze, p.nach.sitze)}${pfeil('Serverschränke', p.vor.racks, p.nach.racks)}${p.nach.racks ? pfeil('PF Leistung', p.vor.pf, p.nach.pf, kurz) : ''}</div>`;
    const l = []; if (p.neues.tische) l.push(`${zahl(p.neues.tische)} Schreibtische werden gegen bessere getauscht.`); if (p.neues.chips) l.push(`${zahl(p.neues.chips)} Schränke bekommen neue Chips.`); if (p.strom) l.push(`Der Stromanschluss wächst um ${zahl(p.strom)} kW.`);
    const O = p.C.ort(P.o), sn = STROM[O.strom + 1]; if (p.nach.racks && p.nach.kw > p.C.stromKw(Math.max(0, P.o)) * .86 && sn?.braucht && !k.hat(sn.braucht)) l.push(`Für noch mehr Schränke fehlt Strom. Dafür brauchst du die Forschung „${FORSCHUNG[sn.braucht].name}“.`);
    if (p.leer) text = `<p class="leise">${frei2(k, P.o) < .3 || P.halle ? 'Hier ist schon alles voll. Mehr Platz bekommst du mit einem größeren Gebäude.' : 'Für dieses Geld gibt es gerade nichts mehr zu tun.'}</p>`; else text = l.map(x => `<p>${x}</p>`).join(''); if (p.warnung) text += `<p class="rot">${p.warnung}</p>`;
  } else text = `<p class="rot">${esc(p.grund)}.</p>`;
  const ok = p.ok && !p.leer, preis = !ok ? 'Nichts zu bauen' : p.kosten > 0 ? `Für ${geld(p.kosten)} bauen` : `Umbauen, du bekommst ${geld(-p.kosten)}`;
  B.innerHTML = `<div class="pkopf"><div><small class="dk">${esc(name)}</small><h2>${P.halle ? 'Halle füllen lassen' : 'Gebäude einrichten lassen'}</h2></div><button class="xzu" data-a="dzu" aria-label="Schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="planl"><div class="planb">${bild}</div><div class="plano">${P.halle ? '' : `<div class="fgr"><h4>Was soll das Team tun?</h4><div class="planw"><button data-a="pl:art:voll" aria-pressed="${P.art === 'voll'}"><b>Auffüllen</b><span>Deine Räume bleiben, freie Flächen werden genutzt.</span></button><button data-a="pl:art:neu" aria-pressed="${P.art === 'neu'}"><b>Alles neu ordnen</b><span>Alles wird umgeräumt, damit möglichst viel hineinpasst.</span></button></div></div><div class="fgr"><h4>Wovon mehr?</h4><div class="chips">${Object.entries(ZWECKE).map(([i, z]) => chip('zweck', i, z.kurz, P.zweck === i)).join('')}</div></div>`}<div class="fgr"><h4>Höchstens ausgeben</h4><div class="chips">${[.25, .5, .75, .95].map(t => chip('teil', t, geld(Math.round(s.geld * t)), Math.abs(P.teil - t) < .01)).join('')}</div></div>${fakt}${text}</div></div><div class="planfu">${knopf('Abbrechen', 'dzu', { k: 'hell' })}${knopf(preis, 'plok', { aus: !ok })}</div>`;
}
const frei2 = (k, o) => k.mitOrt(o, () => freiAnteil(k));
