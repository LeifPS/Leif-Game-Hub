// Rostbarts Schiff zieht in der Korsarenbucht durch die Wolken. Es fährt nie über Land, und wer es antippt, bekommt einen Gruß.
const { random, sin, cos, atan2, hypot, PI, floor, min, max } = Math, GR = 1.55;
export class Schiff {
  constructor(app) { this.a = app; this.k = null; this.neu(); }
  neu() { this.k = null; this.warte = 2; this.gruss = 0; }
  frei(x, z, r) { const L = this.a.sp.land; if (!L) return false; const X = floor(x / 2 + .5), Z = floor(z / 2 + .5), n = floor(r / 2); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (L.feld(X + i, Z + j)) return false; return true; }
  // Sucht eine gerade Fahrt durchs Bild, bei der überall genug Himmel ist
  kurs(nah) { const k = this.a.kamera.i; for (let v = 0; v < 60; v++) { const w = random() * 2 * PI, d = nah + random() * 14, X = k.x + sin(w) * d, Z = k.z + cos(w) * d, w2 = w + PI / 2 * (random() < .5 ? 1 : -1) + (random() - .5) * .7, L = 44; let ok = true; for (let q = -L; q <= L && ok; q += 3) ok = this.frei(X + sin(w2) * q, Z + cos(w2) * q, 5); if (ok) return { x: X, z: Z, w: w2, q: -L, L }; } return null; }
  // Perlas Schiff saust quer über die Karte
  ueberflug(x, z) { const w = this.a.kamera.i.w + PI / 2; this.f = { x, z, w, t: 0 }; }
  bild(dt) {
    const a = this.a, s = a.sp; if (this.f) { const f = this.f; f.t += dt * (a.halt ? 0 : 1); const u = f.t / 3.4; if (u >= 1) this.f = null; else { const q = (u - .5) * 46, X = f.x + sin(f.w) * q, Z = f.z + cos(f.w) * q, y = 6.4 + (u - .5) ** 2 * 14; a.buehne.k('schiff', X, y, Z, f.w, 1.15, 1, 0, 1, 0, 0, 0, 0); for (let i = 0; i < 2; i++) if (random() < dt * 40) a.fx.p(X - sin(f.w) * 2 + random() - .5, y + .4, Z - cos(f.w) * 2 + random() - .5, { l: 1, s: .7, s2: 1.8, r: 1.05, gr: 1.03, b: 1.06, art: 3, a: .6 }); } } if (s?.land?.id !== 'bucht' && s?.L?.id !== 'bucht') { this.k = null; return; } if (!this.k) { this.warte -= dt; if (this.warte < 0) { this.k = this.kurs(12); this.warte = 1.5; } return; }
    const k = this.k; k.q += dt * 1.9; if (k.q > k.L) { this.k = null; this.warte = 3 + random() * 5; return; } this.pruef = (this.pruef || 0) - dt; if (this.pruef < 0) { this.pruef = 1; if (!this.frei(k.x + sin(k.w) * (k.q + 6), k.z + cos(k.w) * (k.q + 6), 4)) k.weg = 1; }
    k.g = min(1, (k.g || 0) + dt * .5); if (k.weg) { k.g = (k.a = (k.a ?? 1) - dt * .7); if (k.a <= 0) { this.k = null; this.warte = 1; return; } } const g = min(k.g, min(1, (k.L - k.q) / 4)), t = a.zeit ?? performance.now() / 1000, x = k.x + sin(k.w) * k.q, z = k.z + cos(k.w) * k.q, y = -1.15 + sin(t * .7) * .28 - (1 - g) * 5; this.p = { x, y: y + 3.4, z, da: g > .7 }; this.gruss = max(0, this.gruss - dt);
    a.buehne.k('schiff', x, y, z, k.w + sin(t * .4) * .05, GR * max(.05, g), 1, 0, 1, 0, 0, 0, 0);
    if (random() < dt * 14) { const u = (random() - .5) * 2, c = cos(k.w), q = sin(k.w), v = random() * 5 - 3; a.fx.p(x + c * u * 1.3 + q * v, y + .5, z - q * u * 1.3 + c * v, { vx: c * u * .7, vz: -q * u * .7, vy: .2, l: 1.6, s: .8, s2: 2.2, r: 1.05, gr: 1.03, b: 1.06, art: 3, a: .55 }); }
  }
  // Liegt der Tipp auf dem Schiff?
  triff(sx, sy) { if (!this.p?.da || !this.k) return false; const q = this.a.kamera.aufSchirm(this.p.x, this.p.y, this.p.z, this.o ||= {}); return q.da && hypot(q.x - sx, (q.y - sy) * .8) < max(46, 1900 / this.a.kamera.i.d); }
}
