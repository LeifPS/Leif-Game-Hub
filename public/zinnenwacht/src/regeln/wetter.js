// Wetter: Manche Wellen bringen ihr eigenes Wetter mit. Man sieht es vorher und kann sich darauf einstellen.
import { Wuerfel } from './land.js';
const W = (id, n, txt, bild, w, o = {}) => [id, { id, n, txt, bild, w, lf: 1, ...o }];
// w: Zuschläge wie bei Erlassen, lf: Leben der Gegner, gut: hilft es eher?
export const WETTER = Object.fromEntries([
  W('regen', 'Regen', 'Blitze springen auf zwei Gegner mehr. Feuer macht 25 % weniger Schaden.', 'wregen', { feuer: -.25, nass: 2 }),
  W('nebel', 'Dichter Nebel', 'Türme sehen 12 % weniger weit. Dafür lassen Gegner 30 % mehr Gold fallen.', 'wnebel', { weite: -.12, gold: .3 }),
  W('sonne', 'Strahlende Sonne', 'Alle sind gut gelaunt: Türme arbeiten 15 % schneller.', 'wsonne', { tempo: .15 }),
  W('sturm', 'Gegenwind', 'Der Wind bläst den Gegnern ins Gesicht. Sie sind 12 % langsamer.', 'zwirbel', { bremse: .12 }),
  W('gold', 'Goldene Stunde', 'Gegner geben doppelt so viel Gold, halten aber 15 % mehr aus.', 'ztopf', { gold: 1 }, { lf: 1.15 }),
  W('vollmond', 'Vollmond', 'Magie macht 30 % mehr Schaden. Aber die Gegner sind 7 % schneller.', 'wmond', { magie: .3, bremse: -.07 }),
  W('sterne', 'Sternschnuppennacht', 'Während der Welle fallen Sternschnuppen auf die Gegner.', 'zstern', {}, { stern: 2.6 }),
  W('schnee', 'Schneetreiben', 'Gegner sind 10 % langsamer. Höfe, Holzfäller und Steinbrüche bringen ein Viertel weniger.', 'zflocke', { bremse: .10, ertrag: -.25 }),
  W('asche', 'Ascheregen', 'Feuer macht 25 % mehr Schaden. Türme sehen 6 % weniger weit.', 'lavastein', { feuer: .25, weite: -.06 }),
]);
const LAND = { gruenmark: ['regen', 'sonne', 'nebel', 'sturm', 'gold', 'vollmond'], herbstforst: ['sturm', 'regen', 'nebel', 'gold', 'vollmond', 'sonne'], frostmark: ['schnee', 'nebel', 'sturm', 'gold', 'sterne', 'sonne'], glutfels: ['asche', 'sturm', 'nebel', 'gold', 'regen', 'vollmond'], bucht: ['sonne', 'sturm', 'gold', 'regen', 'nebel', 'vollmond'], sternenhain: ['sterne', 'vollmond', 'nebel', 'gold', 'regen', 'sturm'] };
// Welches Wetter Welle w hat; hängt nur von der Karte ab, nie von dem, was man tut
export function wetterVon(sp, w) { if (sp.pr || w < 3 || w % 5 === 0) return null; const r = new Wuerfel((sp.o.saat ^ (w * 104729 + 17)) >>> 0); r.r(); if (r.r() > .42) return null; const L = LAND[sp.o.land]; return L[r.i(L.length)]; }
