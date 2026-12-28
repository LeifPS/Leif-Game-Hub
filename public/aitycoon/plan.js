// Raster des Gebäudes: Räume, Wände, Türen, Möbel und Wege. Ohne Grafik, damit es testbar bleibt.
import { MOEBEL, RAEUME, GEBAEUDE } from './daten.js';

// Seiten: 0 = hinten (-z), 1 = rechts (+x), 2 = vorne (+z), 3 = links (-x)
export const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];
// Zellen eines Möbels: fest = blockiert, frei = muss begehbar bleiben (Stuhl, Bedienseite)
const FREI = { tisch1: 1, tisch2: 1, tisch3: 1, rack: 1, schulbank: 1, cheftisch: 1 };
export function zellen(typ, x, z, r) {
  const [w, t] = MOEBEL[typ].platz, aus = [];
  for (let a = 0; a < w; a++) for (let b = 0; b < t; b++) {
    let px, pz; if (r === 0) { px = a; pz = b; } else if (r === 1) { px = t - 1 - b; pz = a; } else if (r === 2) { px = w - 1 - a; pz = t - 1 - b; } else { px = b; pz = w - 1 - a; }
    aus.push({ x: x + px, z: z + pz, frei: !!MOEBEL[typ].flach || (!!FREI[typ] && b === t - 1), a, b });
  }
  return aus;
}
// Mitte des Möbels in Metern (Zellen haben 1 m)
export function mitte(typ, x, z, r) { const [w, t] = MOEBEL[typ].platz, q = r % 2; return { x: x + (q ? t : w) / 2, z: z + (q ? w : t) / 2, ry: [0, -Math.PI / 2, Math.PI, Math.PI / 2][r] }; }

export class Plan {
  constructor(s) { this.s = s; this.neu(); }
  neu() {
    const s = this.s, g = GEBAEUDE[s.stufe]; this.w = g.w; this.h = g.h; this.n = g.w * g.h;
    this.raum = new Int32Array(this.n).fill(0); this.fest = new Uint8Array(this.n); this.belegt = new Int32Array(this.n); this.teppich = new Int32Array(this.n); this.tueren = new Set();
    for (const r of s.raeume) { for (let x = r.x; x < r.x + r.w; x++) for (let z = r.z; z < r.z + r.h; z++) this.raum[this.i(x, z)] = r.id; if (r.tuer) this.tueren.add(this.kante(r.tuer.x, r.tuer.z, r.tuer.s)); }
    for (const m of s.moebel) for (const c of zellen(m.typ, m.x, m.z, m.r)) { const i = this.i(c.x, c.z); if (MOEBEL[m.typ].flach) this.teppich[i] = m.id; else { this.belegt[i] = m.id; if (!c.frei) this.fest[i] = 1; } }
    this.eingang = { x: Math.floor(g.w / 2), z: g.h - 1 };
  }
  i(x, z) { return z * this.w + x; }
  drin(x, z) { return x >= 0 && z >= 0 && x < this.w && z < this.h; }
  kante(x, z, s) { // eindeutiger Schlüssel einer Zellkante
    if (s === 1) return `${x + 1},${z},3`; if (s === 2) return `${x},${z + 1},0`; return `${x},${z},${s}`;
  }
  raumBei(x, z) { return this.drin(x, z) ? this.raum[this.i(x, z)] : -1; }
  offen(x, z, s) { // darf man von Zelle x,z über Seite s gehen?
    const nx = x + DX[s], nz = z + DZ[s]; if (!this.drin(nx, nz)) return false;
    if (this.fest[this.i(nx, nz)]) return false;
    return this.raum[this.i(x, z)] === this.raum[this.i(nx, nz)] || this.tueren.has(this.kante(x, z, s));
  }
  // Breitensuche: Entfernungen ab Start, optional nur innerhalb eines Raums
  flut(sx, sz, nurRaum = null) {
    const d = new Int32Array(this.n).fill(-1); if (!this.drin(sx, sz)) return d; const q = [this.i(sx, sz)]; d[q[0]] = 0;
    for (let k = 0; k < q.length; k++) { const x = q[k] % this.w, z = (q[k] / this.w) | 0; for (let s = 0; s < 4; s++) if (this.offen(x, z, s)) { const j = this.i(x + DX[s], z + DZ[s]); if (d[j] < 0 && (nurRaum == null || this.raum[j] === nurRaum)) { d[j] = d[q[k]] + 1; q.push(j); } } }
    return d;
  }
  weg(ax, az, bx, bz) { // Liste von Zellen von a nach b
    if (!this.drin(ax, az) || !this.drin(bx, bz)) return null; const d = this.flut(bx, bz), aus = [[ax, az]]; if (d[this.i(ax, az)] < 0) return null;
    let x = ax, z = az; while (d[this.i(x, z)] > 0) { let ok = false; for (let k = 0; k < 4; k++) { const s = (k + (aus.length & 1) * 1) % 4, nx = x + DX[s], nz = z + DZ[s]; if (this.offen(x, z, s) && d[this.i(nx, nz)] === d[this.i(x, z)] - 1) { x = nx; z = nz; aus.push([x, z]); ok = true; break; } } if (!ok) return null; }
    return aus;
  }
  // ---- Prüfen ----
  tuerSuchen(x, z, w, h, id) { // beste Tür: am Flur und nah am Eingang
    const d = this.flut(this.eingang.x, this.eingang.z); let best = null, bw = 1e9; const cx = x + w / 2, cz = z + h / 2;
    const pruef = (a, b, s) => { const nx = a + DX[s], nz = b + DZ[s]; if (!this.drin(nx, nz)) return; const j = this.i(nx, nz); if (this.raum[j] !== 0 || d[j] < 0) return; const eck = Math.abs(a + .5 - cx) + Math.abs(b + .5 - cz), k = d[j] + eck * .35; if (k < bw) { bw = k; best = { x: a, z: b, s }; } };
    for (let a = x; a < x + w; a++) { pruef(a, z, 0); pruef(a, z + h - 1, 2); } for (let b = z; b < z + h; b++) { pruef(x, b, 3); pruef(x + w - 1, b, 1); } return best;
  }
  kannRaum(typ, x, z, w, h) {
    const m = RAEUME[typ].min; if (Math.min(w, h) < Math.min(...m) || Math.max(w, h) < Math.max(...m)) return { grund: `Mindestens ${m[0]} × ${m[1]} Meter` };
    if (x < 0 || z < 0 || x + w > this.w || z + h > this.h) return { grund: 'Außerhalb des Gebäudes' };
    for (let a = x; a < x + w; a++) for (let b = z; b < z + h; b++) if (this.raum[this.i(a, b)]) return { grund: 'Da ist schon ein Raum' };
    const e = this.eingang; if (e.x >= x && e.x < x + w && e.z >= z && e.z < z + h) return { grund: 'Der Eingang muss frei bleiben' };
    for (let a = x; a < x + w; a++) for (let b = z; b < z + h; b++) this.raum[this.i(a, b)] = -9;
    const tuer = this.tuerSuchen(x, z, w, h); let grund = tuer ? null : 'Der Raum braucht eine Tür zum Flur';
    if (!grund) { const d = this.flut(e.x, e.z); for (const r of this.s.raeume) if (r.tuer) { const nx = r.tuer.x + DX[r.tuer.s], nz = r.tuer.z + DZ[r.tuer.s]; if (this.raumBei(nx, nz) !== 0 || d[this.i(nx, nz)] < 0) { grund = 'Der Weg zu einem anderen Raum wäre versperrt'; break; } } }
    for (let a = x; a < x + w; a++) for (let b = z; b < z + h; b++) this.raum[this.i(a, b)] = 0;
    return grund ? { grund } : { tuer };
  }
  kannTuer(r, x, z, s) { const nx = x + DX[s], nz = z + DZ[s]; if (this.raumBei(x, z) !== r.id || this.raumBei(nx, nz) !== 0) return false; if (this.fest[this.i(x, z)]) return false; const d = this.flut(this.eingang.x, this.eingang.z); if (d[this.i(nx, nz)] < 0) return false; const alt = r.tuer; r.tuer = { x, z, s }; const ok = this.raumBegehbar(r); r.tuer = alt; return ok; }
  raumBegehbar(r) { // alle Sitz- und Bedienzellen von der Tür erreichbar?
    if (this.fest[this.i(r.tuer.x, r.tuer.z)]) return false; const d = this.flut(r.tuer.x, r.tuer.z, r.id);
    for (const m of this.s.moebel) if (m.raum === r.id && !MOEBEL[m.typ].flach) { const cs = zellen(m.typ, m.x, m.z, m.r), fr = cs.filter(c => c.frei); if (fr.length) { if (!fr.some(c => d[this.i(c.x, c.z)] >= 0)) return false; } else if (MOEBEL[m.typ].ruhe || MOEBEL[m.typ].wc >= 1 || MOEBEL[m.typ].kraft) { if (!cs.some(c => [0, 1, 2, 3].some(s => { const nx = c.x + DX[s], nz = c.z + DZ[s]; return this.raumBei(nx, nz) === r.id && d[this.i(nx, nz)] >= 0; }))) return false; } }
    return true;
  }
  kannMoebel(typ, x, z, r, ohne = 0) {
    const M = MOEBEL[typ], cs = zellen(typ, x, z, r); let id = null;
    for (const c of cs) { if (!this.drin(c.x, c.z)) return { grund: 'Außerhalb des Gebäudes' }; const q = this.raum[this.i(c.x, c.z)]; if (id === null) id = q; else if (id !== q) return { grund: 'Passt nicht über eine Wand' }; const b = M.flach ? this.teppich[this.i(c.x, c.z)] : this.belegt[this.i(c.x, c.z)]; if (b && b !== ohne) return { grund: 'Hier steht schon etwas' }; }
    const raum = this.s.raeume.find(q => q.id === id);
    if (M.raeume) { if (!raum) return { grund: 'Gehört in: ' + M.raeume.map(q => RAEUME[q].name).join(', ') }; if (!M.raeume.includes(raum.typ)) return { grund: 'Gehört in: ' + M.raeume.map(q => RAEUME[q].name).join(', ') }; }
    if (M.flach) return { raum: id };
    // probeweise hinstellen
    const alt = []; for (const c of cs) { const i = this.i(c.x, c.z); alt.push([i, this.fest[i]]); if (!c.frei) this.fest[i] = 1; }
    const neu = { id: -1, typ, x, z, r, raum: id }; this.s.moebel.push(neu); let ok = true;
    if (raum) ok = this.raumBegehbar(raum); else { const e = this.eingang; if (this.fest[this.i(e.x, e.z)]) ok = false; else { const d = this.flut(e.x, e.z); for (const q of this.s.raeume) if (q.tuer && d[this.i(q.tuer.x + DX[q.tuer.s], q.tuer.z + DZ[q.tuer.s])] < 0) { ok = false; break; } } }
    this.s.moebel.pop(); for (const [i, f] of alt) this.fest[i] = f;
    return ok ? { raum: id } : { grund: 'Der Weg wäre versperrt' };
  }
}
