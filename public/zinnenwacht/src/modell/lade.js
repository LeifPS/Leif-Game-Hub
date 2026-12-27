// Lädt die gerechneten Modelle und zeichnet beliebig viele Kopien davon in einem Zug
import * as THREE from 'three'; import { schar, tusche, GELENKE } from '../malen/flaechen.js';
const AX = { x: 0, y: 1, z: 2 };
export async function pixelDatei(url) { // Bilddatei als Behälter für Zahlen
  const r = await fetch(url); if (!r.ok) throw new Error('Datei fehlt: ' + url); const b = await r.blob(); let q; try { q = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { void e; q = await new Promise((ja, nein) => { const i = new Image(); i.onload = () => ja(i); i.onerror = nein; i.src = URL.createObjectURL(b); }); }
  const c = document.createElement('canvas'); c.width = q.width; c.height = q.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(q, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, n = d.length / 4, o = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { o[i * 3] = d[i * 4]; o[i * 3 + 1] = d[i * 4 + 1]; o[i * 3 + 2] = d[i * 4 + 2]; } c.width = c.height = 1; const l = new DataView(o.buffer).getUint32(0, true); return o.slice(4, 4 + l);
}
export async function ladeModelle(url) {
  const b = await pixelDatei(url), k = new DataView(b.buffer, b.byteOffset).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + k))), o = {}; let q = 4 + k; const nimm = (n) => { const s = b.slice(q, q + n); q += n + (4 - n % 4) % 4; return s; };
  for (const m of L) {
    const n = m.n, P = nimm(n * 6), p = new Float32Array(n * 3); for (let a = 0; a < 3; a++) { let v = 0; for (let i = 0; i < n; i++) { const t = P[a * n * 2 + i] | P[a * n * 2 + n + i] << 8; v += (t >>> 1) ^ -(t & 1); v = (v << 16) >> 16; p[i * 3 + a] = v * m.mx / 32767; } }
    const N = new Int8Array(nimm(n * 3).buffer), C = nimm(n * 3), J = nimm(n * 3), E = new Int8Array(nimm(n * 3).buffer), nn = new Float32Array(n * 3), c = new Float32Array(n * 3), j = new Float32Array(n * 3), e = new Float32Array(n * 3);
    for (let a = 0; a < 3; a++) for (let i = 0; i < n; i++) { nn[i * 3 + a] = N[a * n + i] / 127; c[i * 3 + a] = C[a * n + i] / 120; j[i * 3 + a] = a < 2 ? J[a * n + i] : J[a * n + i] / 255; e[i * 3 + a] = E[a * n + i] / 127; }
    const I = nimm(m.i * 3), ix = n < 65536 ? new Uint16Array(m.i) : new Uint32Array(m.i); let v = 0; for (let i = 0; i < m.i; i++) { const t = I[i] | I[m.i + i] << 8 | I[m.i * 2 + i] << 16; v += (t >>> 1) ^ -(t & 1); ix[i] = v; } let ix2 = null; if (m.i2) { const Q = nimm(m.i2 * 3); ix2 = n < 65536 ? new Uint16Array(m.i2) : new Uint32Array(m.i2); v = 0; for (let i = 0; i < m.i2; i++) { const t = Q[i] | Q[m.i2 + i] << 8 | Q[m.i2 * 2 + i] << 16; v += (t >>> 1) ^ -(t & 1); ix2[i] = v; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aJ', new THREE.BufferAttribute(j, 3)); g.setAttribute('aE', new THREE.BufferAttribute(e, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.ix2 = ix2 ? new THREE.BufferAttribute(ix2, 1) : null; g.computeBoundingBox(); o[m.name] = { ...m, geo: g, H: m.H || g.boundingBox.max.y };
  }
  return o;
}
export function gelenkWerte(m) { const A = [], B = [], C = [], P = []; for (let i = 0; i < GELENKE; i++) { const g = m.gel?.[i]; A.push(new THREE.Vector4(...(g ? g.p : [0, 0, 0]), g ? AX[g.a || 'x'] : 0)); B.push(new THREE.Vector4(g?.g || 0, g?.o || 0, g?.s || 0, g?.l || 0)); C.push(new THREE.Vector4(g?.d || 0, g?.z || 0, g?.f || 0, g?.lf || 1)); P.push(new THREE.Vector2(g?.e ? m.gel.findIndex((q) => q.n === g.e) : -1, g?.rad || 0)); } return { uJA: { value: A }, uJB: { value: B }, uJC: { value: C }, uJP: { value: P } }; }
// Alle Kopien eines Modells. stelle(i, …) schreibt eine Kopie, zeige(n) legt fest, wie viele zu sehen sind.
export class Schar {
  constructor(m, o = {}) {
    this.m = m; this.kap = 0; this.n = 0; this.gruppe = new THREE.Group(); const u = gelenkWerte(m); this.mat = schar({ u, boden: o.boden, trans: false }); this.tu = tusche(o.dick || .014); Object.assign(this.tu.uniforms, u); this.sm = schar({ u, tiefe: 1 }); Object.assign(this.sm.uniforms, u); this.o = o; this.wachse(o.kap || 8); if (!o.fein) Schar.alle.add(this);
  }
  // Aus der Ferne oder auf schwachen Geräten: dieselben Punkte, aber nur ein Drittel der Dreiecke
  static alle = new Set(); static grob = false; static stufe(v) { if (Schar.grob === v) return; Schar.grob = v; for (const s of Schar.alle) if (s.m.geo.ix2) s.geo.setIndex(v ? s.m.geo.ix2 : s.m.geo.index); }
  wachse(k) {
    const alt = this.geo, a = this.F; this.kap = k; const g = this.geo = new THREE.InstancedBufferGeometry(); for (const q of ['position', 'normal', 'color', 'aJ', 'aE']) g.setAttribute(q, this.m.geo.attributes[q]); g.setIndex(Schar.grob && !this.o.fein && this.m.geo.ix2 || this.m.geo.index); this.F = {}; for (const q of ['iP', 'iS', 'iA', 'iF']) { const f = new Float32Array(k * 4); if (a) f.set(a[q].array); const t = new THREE.InstancedBufferAttribute(f, 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(q, t); this.F[q] = t; } g.instanceCount = this.n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    if (!this.k) { this.k = new THREE.Mesh(g, this.mat); this.u = new THREE.Mesh(g, this.tu); this.k.frustumCulled = this.u.frustumCulled = false; if (this.o.schatten !== 0) this.k.userData.schatten = this.sm; this.gruppe.add(this.k); if (this.o.umriss !== 0) this.gruppe.add(this.u); } else { this.k.geometry = g; this.u.geometry = g; alt.dispose(); }
  }
  stelle(i, x, y, z, w = 0, s = 1, st = 1, neig = 0, da = 1, ph = 0, gang = 0, schlag = 0, ziel = 0, r = 0, g = 0, b = 0, k = 0) { if (i >= this.kap) this.wachse(Math.max(i + 1, this.kap * 2)); const j = i * 4, { iP, iS, iA, iF } = this.F, P = iP.array, S = iS.array, A = iA.array, F = iF.array; P[j] = x; P[j + 1] = y; P[j + 2] = z; P[j + 3] = w; S[j] = s; S[j + 1] = st; S[j + 2] = neig; S[j + 3] = da; A[j] = ph; A[j + 1] = gang; A[j + 2] = schlag; A[j + 3] = ziel; F[j] = r; F[j + 1] = g; F[j + 2] = b; F[j + 3] = k; }
  zeige(n) { this.n = n; this.geo.instanceCount = n; this.gruppe.visible = n > 0; if (n) for (const q in this.F) { const f = this.F[q]; f.clearUpdateRanges(); f.addUpdateRange(0, n * 4); f.needsUpdate = true; } }
  umriss(an) { this.u.visible = !!an; }
}

// Farbvariante eines Modells: f(r, g, b) liefert die neue Farbe oder nichts
export function faerbe(m, f) { const g = new THREE.BufferGeometry(); for (const k in m.geo.attributes) g.setAttribute(k, m.geo.attributes[k]); g.setIndex(m.geo.index); g.boundingBox = m.geo.boundingBox; g.ix2 = m.geo.ix2; const a = m.geo.attributes.color.array, c = new Float32Array(a); for (let i = 0; i < c.length; i += 3) { const n = f(a[i], a[i + 1], a[i + 2]); if (n) { c[i] = n[0]; c[i + 1] = n[1]; c[i + 2] = n[2]; } } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return { ...m, geo: g }; }
// Felsen und Ruinen mit Schnee oder Asche statt Moos
export function landVarianten(M) {
    const gr = (r, g, b) => g > r + .035 && g > b + .03; for (const n of ['fels0', 'fels1', 'fels2', 'ruine']) { M[n + 'S'] = faerbe(M[n], (r, g, b) => (gr(r, g, b) ? [.95, .98, 1.08] : [r * .94, g * 1.0, b * 1.14])); M[n + 'G'] = faerbe(M[n], (r, g, b) => (gr(r, g, b) ? [.42, .32, .38] : [r * .68, g * .60, b * .68])); }
}
