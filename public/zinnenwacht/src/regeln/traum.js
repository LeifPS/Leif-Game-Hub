// Die Traumstadt: frei bauen, nichts kostet etwas, die Burg fällt nie. Gegner, Wetter und Tageszeit bestellt man selbst.
import { Spiel } from './kampf.js'; import { GEGNER } from './daten.js'; import { WETTER } from './wetter.js';
export const TRAUMLAND = 24, ZEITEN = [['Morgen', .03], ['Tag', .35], ['Abend', .74], ['Nacht', 1]];
export class Traum extends Spiel {
  constructor(o, d) { super(o, d); this.frei = 1; this.phase = 'kampf'; this.angebot = null; this.offen = []; this.mehrLand = 0; this.wahlE = 0; this.welle = d?.S?.welle || 5; this.zeitN = d?.zeitN ?? 1; this.wetterN = d?.wetterN || null; this.maxHerzen = 99; this.wt = 0; this.ernteT = 5; this.sternT = 3; this.planen(); this.voll(); this.mods(); }
  voll() { this.gold = this.holz = this.stein = 1e6; this.herzen = this.maxHerzen; }
  planen() { this.plan = { w: this.welle, V: [], L: [], wetter: this.wetterN || null, boss: 0 }; this.wi = 0; }
  sichere() { return { ...super.sichere(), zeitN: this.zeitN, wetterN: this.wetterN }; }
  preis() { return [0, 0, 0]; } ausbauPreis(b) { return b.T && b.st < 3 ? [0, 0, 0] : null; } burgPreis() { return super.burgPreis() ? [0, 0, 0] : null; } forschPreis(k) { return super.forschPreis(k) === null ? null : 0; } kann() { return true; } verkaufWert() { return [0, 0, 0]; }
  starte() { return false; } geschafft() {} biete() {} naechstes() { this.angebot = null; }
  schritt(dt) { super.schritt(dt); this.voll(); this.kraftT = Math.min(this.kraftT, 12); }
  // Neues Land aussuchen
  landWahl() { if (this.land.stuecke.size >= TRAUMLAND) return false; const v = this.land.vorschlaege(this.welle); if (!v.length) return false; this.angebot = { art: 'land', v, rest: [] }; return true; }
  waehle(i) { this.leere(); return super.waehle(i); }
  leere() { for (const g of this.gegner) this.melde('verpufft', g); this.plan.L = []; this.wi = 0; this.gegner = []; this.schuesse = []; this.spaeter = []; for (const u of this.einheiten) u.zi = null; }
  bestelle(id, n, e) { const d = GEGNER[id]; if (!d || this.gegner.length > 90) return 0; n = d.boss ? 1 : n; const P = this.plan, off = P.L.slice(this.wi); for (let i = 0; i < n; i++) off.push({ id, r: this.w.i(this.st.length), e: e && !d.boss && i === 0 ? 1 : 0, t: this.wt + i * (n > 8 ? .32 : .5) }); P.L = off.sort((a, b) => a.t - b.t); this.wi = 0; return n; }
  wetter(n) { this.wetterN = n; this.plan.wetter = n || null; this.mods(); } naechstesWetter() { const L = [null, ...Object.keys(WETTER)]; this.wetter(L[(L.indexOf(this.wetterN) + 1) % L.length]); return this.wetterN; }
}
