// Vogelschwärme, die ab und zu über die Stadt ziehen: Möwen, Wildgänse, Schneevögel, Funkenvögel
const { random, sin, cos, abs, PI, min } = Math, ART = { gruenmark: [0, 0, 0, 0], bucht: [0, 0, 0, 0], herbstforst: [.62, .46, .38, .62], frostmark: [.80, .94, 1.25, .5], glutfels: [1.5, .55, .22, .7], sternenhain: [.55, .85, 1.5, .7] };
export class Voegel {
  constructor(app) { this.a = app; this.neu(); }
  neu() { this.s = null; this.warte = 5 + random() * 8; }
  bild(dt) {
    const a = this.a, k = a.kamera.i, B = a.buehne, S = a.sp, ruhig = a.modus !== 'spiel' || S.phase === 'bau' || S.frei && !S.gegner.length; if (!this.s) { if (ruhig) this.warte -= dt; if (this.warte > 0 || !ruhig || k.d < 17) return; const w = random() * PI * 2, n = 5 + ((random() * 3) | 0), d = 26; this.s = { x: k.x - sin(w) * d + cos(w) * (random() - .5) * 14, z: k.z - cos(w) * d - sin(w) * (random() - .5) * 14, w, n, t: 0, y: 5.4 + random() * 2, ph: Array.from({ length: n }, () => random() * 6), dauer: 2 * d / 4.6 }; }
    const s = this.s; s.t += dt; if (!ruhig && s.t < s.dauer - 1.2) s.dauer = s.t + 1.2; if (s.t > s.dauer) { this.s = null; this.warte = 14 + random() * 22; return; } const land = a.sp.land.id, F = ART[land] || ART.gruenmark, rand = min(1, s.t / 1.2, (s.dauer - s.t) / 1.2), w = s.w + sin(s.t * .22) * .12; s.x += sin(w) * 4.6 * dt; s.z += cos(w) * 4.6 * dt;
    for (let i = 0; i < s.n; i++) { const r = (i + 1) >> 1, q = i % 2 ? 1 : -1, hin = r * 1.05, seit = r * .95 * q, x = s.x - sin(w) * hin + cos(w) * seit, z = s.z - cos(w) * hin - sin(w) * seit, gleit = sin(s.t * .9 + s.ph[i]) > .45 ? .12 : 1; B.k('vogel', x, s.y + sin(s.t * 1.6 + s.ph[i]) * .18 - r * .08, z, w, 1.15 * rand + .001, 1, 0, 1, s.t * 6.5 * gleit + s.ph[i], 1, 0, 0, ...F); if (land === 'glutfels' || land === 'sternenhain') if (random() < dt * 5) a.fx.p(x, s.y, z, { l: 1.1, s: .16, art: 4, r: F[0] * 1.2, gr: F[1] * 1.2, b: F[2] * 1.2, vy: -.2 }); }
  }
}
