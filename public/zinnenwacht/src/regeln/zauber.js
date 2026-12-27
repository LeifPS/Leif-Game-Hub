// Zauberrollen: Man findet sie mitten in der Runde, hebt bis zu drei davon auf und benutzt jede genau einmal
import { TUERME } from './daten.js';
const { hypot, max, min, floor } = Math; export const ROLLEN = 3;
const Z = (id, n, txt, sel, bild, o = {}) => [id, { id, n, txt, sel, bild, ...o }];
// ort: man tippt auf eine Stelle, r: Größe des Kreises, immer: wirkt auch in der Baupause
export const ZAUBER = Object.fromEntries([
  Z('feuerball', 'Feuerball', 'Ein Feuerball fällt vom Himmel und verbrennt alles im Kreis.', 0, 'meteor', { ort: 1, r: 3.4 }),
  Z('eis', 'Eisige Stille', 'Friert alle Gegner im Kreis 4 Sekunden lang ein.', 0, 'zflocke', { ort: 1, r: 4.2 }),
  Z('herz', 'Herztrank', 'Die Burg heilt 3 Herzen. Ist sie schon heil, bekommt sie eines dazu.', 0, 'herz', { immer: 1 }),
  Z('gold', 'Goldregen', 'Sofort etwas Gold, und 12 Sekunden lang geben Gegner doppelt so viel.', 0, 'ztopf'),
  Z('wirbel', 'Wirbelwind', 'Pustet alle Gegner im Kreis weit den Weg zurück.', 1, 'zwirbel', { ort: 1, r: 3.6 }),
  Z('donner', 'Donnerwetter', 'Blitze treffen die sechs stärksten Gegner, egal wo sie sind.', 1, 'zblitz'),
  Z('wall', 'Steinwall', 'Ein Wall aus Felsen versperrt 11 Sekunden lang den Weg.', 1, 'steinwall', { ort: 1, r: 1.5, weg: 1 }),
  Z('ritter', 'Hornruf', 'Fünf Ritter stürmen aus der Burg und kämpfen 14 Sekunden lang mit.', 1, 'zhorn'),
  Z('schaf', 'Schafzauber', 'Alle Gegner im Kreis werden 7 Sekunden lang zu Schafen. Schafe tun niemandem etwas und halten nur halb so viel aus.', 2, 'schaf', { ort: 1, r: 3.4 }),
  Z('riese', 'Riesentrank', 'Tippe auf einen Turm. Er wird 15 Sekunden lang riesengroß und macht dreifachen Schaden.', 2, 'ztrank', { ort: 1, r: 1.4, turm: 1 }),
  Z('zeit', 'Sanduhr', 'Für alle Gegner auf der Karte bleibt 5 Sekunden lang die Zeit stehen.', 2, 'zuhr'),
  Z('sterne', 'Sternenfall', 'Zwanzig Sternschnuppen stürzen auf die Gegner herab.', 3, 'zstern'),
]);
const GEW = [1, .72, .42, .16];
export const zauberei = {
  // Eine zufällige Rolle, ab: mindestens so selten
  wuerfleRolle(ab = 0, nicht = []) { const L = Object.values(ZAUBER).filter((z) => z.sel >= ab && !nicht.includes(z.id)); let r = this.w.r() * L.reduce((a, z) => a + GEW[z.sel], 0); for (const z of L) { r -= GEW[z.sel]; if (r <= 0) return z.id; } return L[0].id; },
  gibRolle(id, x = 4, z = 7) { if (this.rollen.length >= ROLLEN) { this.gold += 40; this.melde('rolleVoll', id, x, z); return false; } this.rollen.push(id); this.zaehl('rolle'); this.melde('rolle', id, x, z); return true; },
  // Warum es gerade nicht geht, sonst null
  zauberDarf(id, x, z) { const Q = ZAUBER[id]; if (!Q) return 'Diese Rolle gibt es nicht.'; if (this.phase !== 'kampf' && !Q.immer) return 'Das wirkt nur, solange Gegner da sind.'; if (x === undefined) return null; if (Q.weg && !(this.naechsterWeg(x, z)?.d < 2.6)) return 'Der Wall gehört auf den Weg.'; if (Q.turm && !this.turmBei(x, z)) return 'Tippe auf einen Turm.'; return null; },
  turmBei(x, z) { let b = null, d = 2.2; for (const q of this.bauten) if (q.T) { const e = hypot(q.x - x, q.z - z); if (e < d) { d = e; b = q; } } return b; },
  zaubere(i, x, z) {
    const id = this.rollen[i], Q = ZAUBER[id]; if (!Q || this.zauberDarf(id, x ?? 0, z ?? 0) && Q.ort || this.zauberDarf(id)) return false; this.rollen.splice(i, 1); this.zaehl('zauber'); this.zaehl('z_' + id);
    const t = this.t, f = this.staerke(max(1, this.welle)), q = this.magier ||= { sum: 0, zauber: 1 }, spaeter = (d, fn) => this.spaeter.push({ t: t + d, f: fn }), kreis = (fn) => this.ringsum(x, z, Q.r, fn); this.melde('gezaubert', id, x, z);
    switch (id) {
      case 'feuerball': spaeter(.75, () => { kreis((g) => { this.treffe(g, 150 * f, 'feuer', q); this.zuende(g, 14 * f, 4, q); }); this.melde('knall', x, .2, z, Q.r, 'feuer', 2); }); this.melde('fall', x, z, .75); break;
      case 'eis': kreis((g) => { this.treffe(g, 25 * f, 'frost', q); g.stunS = 0; g.eis = 1; this.betaeube(g, 4); this.lahm(g, .45, 7); }); this.melde('knall', x, .2, z, Q.r, 'frost', 2); break;
      case 'herz': if (this.herzen >= this.maxHerzen) { this.maxHerzen++; this.herzen++; } else this.herzen = min(this.maxHerzen, this.herzen + 3); break;
      case 'gold': { const g = 25 + this.welle * 7; this.gold += g; this.zaehl('gold', g); this.goldB = t + 12; this.melde('goldregen', g); break; }
      case 'wirbel': kreis((g) => { this.treffe(g, 20 * f, 'magie', q); g.stoss += 14 * (g.d.boss ? .3 : g.d.p > 5 ? .7 : 1); }); break;
      case 'donner': [...this.gegner].filter((g) => !g.tot && g.l > 0).sort((a, b) => b.l - a.l).slice(0, 6).forEach((g, k) => spaeter(.15 + k * .16, () => { if (g.tot || g.l <= 0) return; this.melde('himmelsblitz', g); this.treffe(g, 230 * f, 'magie', q); this.betaeube(g, 1); })); break;
      case 'wall': { const n = this.naechsterWeg(x, z), o = this.stelle(n.r, n.q); this.waelle.push({ x: o.x, z: o.z, dx: o.dx, dz: o.dz, bis: t + 11, t0: t, pos: this.st.map((s, r) => (r === n.r || n.q <= (this.gem[n.r]?.[r] ?? 0) ? s.l - n.q : -1)) }); break; }
      case 'ritter': for (let k = 0; k < 5; k++) { const b = { x: 4, z: 7, W: { w: 26, sturm: 4 }, T: { art: 'stahl' }, heim: { r: k % this.st.length, q: 5 + k * .7 }, einheit: 1, sum: 0 }; spaeter(.1 + k * .18, () => this.einheit('reiter', b, k, { l: 210 * f, s: 24 * f, t: 1, bis: t + 14 })); } break;
      case 'schaf': kreis((g) => { g.schaf = t + (g.d.boss ? 3 : 7); g.stun = 0; g.schild = 0; g.halter = null; }); break;
      case 'riese': { const b = this.turmBei(x, z); b.riese = t + 15; break; }
      case 'zeit': for (const g of this.gegner) if (!g.tot) { g.stunS = 0; g.stun = max(g.stun, t + (g.d.boss ? 2.5 : 5)); g.stunS = t + 6; } break;
      case 'sterne': for (let k = 0; k < 20; k++) spaeter(.2 + k * .17, () => { const L = this.gegner.filter((g) => !g.tot && g.l > 0 && g.s > .5); if (!L.length) return; const g = L[this.w.i(L.length)]; this.schuesse.push({ art: 'meteor', g: 'meteor', q: { ...q, T: { art: 'feuer', sel: 3 }, x: 4, z: 4, y: 0 }, W: { radius: 2.2, lu: 1 }, dart: 'feuer', s: 85 * f, z: g, x: g.x - 7, y: 20, zz: g.z - 5, x0: g.x - 7, y0: 20, z0: g.z - 5, tx: g.x, ty: .6, tz: g.z, p: 0, T: .8, bogen: 0 }); }); break;
    }
    return true;
  },
};
void TUERME; void floor;
