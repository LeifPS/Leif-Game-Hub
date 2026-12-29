// Aus dem kurzen Grundriss einer fremden Firma wird wieder ein Büro, in dem Leute arbeiten und herumlaufen können
import { Plan } from './plan.js';
import { GEBAEUDE, RAEUME } from './daten.js';

/* Kommt auch von anderen Spielern, also begrenzen */
export const stockwerke = g => Math.min(GEBAEUDE[g.stufe]?.stock || 0, Math.max(0, g.etagen | 0));
export function ausGrundriss(g, boeden, max = 200) {
  const s = { stufe: g.stufe, strom: 1, tag: 9, bauten: {}, raeume: g.raeume.map(([typ, x, z, w, h, a, b, c, boden], i) => ({ id: i + 1, typ, x, z, w, h, tuer: { x: a, z: b, s: c }, boden: boeden && Object.hasOwn(boeden, boden) ? boden : RAEUME[typ].boden })), moebel: [], leute: [], projekte: [], blitze: [] }, plan = new Plan(s);
  s.moebel = g.moebel.map(([typ, x, z, r, st], i) => ({ id: i + 1, typ, x, z, r, st: st || 1, raum: plan.raumBei(x, z) || 0 })); plan.neu();
  s.leute = (g.leute || []).slice(0, max).map(([p, ...bild], i) => { const m = p >= 0 && s.moebel[p]; return { id: i + 1, bild, platz: m ? p + 1 : null, raum: m?.raum || 0, seit: 0, beruf: RAEUME[s.raeume[(m?.raum || 0) - 1]?.typ]?.koennen || 'bauen', eig: [] }; });
  return { s, plan, etagen: stockwerke(g) };
}
