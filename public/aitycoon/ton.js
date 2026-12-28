// Leise Geräusche für die Oberfläche, direkt erzeugt. Keine Musik.
let ctx, laut = .5, aus;
export function setzeLaut(v) { laut = v; if (aus) aus.gain.value = v; }
const an = () => { if (!ctx) { try { ctx = new AudioContext(); aus = ctx.createGain(); aus.gain.value = laut; aus.connect(ctx.destination); } catch { return false; } } if (ctx.state === 'suspended') ctx.resume(); return laut > 0; };
addEventListener('pointerdown', () => { if (laut > 0) an(); }, { passive: true });
function klang(f, d, o = {}) { if (!ctx || laut <= 0) return; const t = ctx.currentTime + (o.nach || 0), g = ctx.createGain(), q = ctx.createOscillator(); q.type = o.typ || 'sine'; q.frequency.setValueAtTime(f, t); if (o.zu) q.frequency.exponentialRampToValueAtTime(o.zu, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.l ?? .12, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + d); q.connect(g).connect(aus); q.start(t); q.stop(t + d + .02); }
function rausch(d, f, l = .1, nach = 0) { if (!ctx || laut <= 0) return; const n = ctx.sampleRate * d | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = .8; g.gain.value = l; s.connect(k).connect(g).connect(aus); s.start(ctx.currentTime + nach); }
export const ton = {
  klick() { rausch(.03, 2600, .1); }, auf() { rausch(.09, 900, .07); }, zu() { rausch(.07, 600, .06); }, hin() { rausch(.09, 240, .35); rausch(.04, 1800, .08); }, fehler() { klang(190, .14, { typ: 'triangle', l: .12 }); klang(150, .18, { typ: 'triangle', l: .1, nach: .08 }); },
  geld() { klang(1320, .09, { l: .05 }); klang(1760, .16, { l: .05, nach: .06 }); }, idee() { klang(880, .12, { l: .07 }); klang(1174, .2, { l: .07, nach: .07 }); }, gut() { [523, 659, 784].forEach((f, i) => klang(f, .32, { l: .06, nach: i * .08 })); }, gross() { [392, 523, 659, 784, 1046].forEach((f, i) => klang(f, .6, { l: .07, nach: i * .11 })); rausch(.7, 5200, .05, .4); }, alarm() { klang(740, .16, { typ: 'square', l: .035 }); klang(560, .2, { typ: 'square', l: .035, nach: .18 }); }, note(i) { klang(440 * 2 ** (i / 12), .22, { l: .07 }); },
};
// Kleine eigene Melodie, je nach Können des Modells
export function melodie(s) {
  if (!an()) return; const T = .24, L = [[67, 1], [72, 1], [76, 1.5], [74, .5], [72, 1], [69, 1], [67, 2], [65, 1], [69, 1], [74, 1.5], [72, .5], [71, 1], [67, 1], [72, 2]], hz = n => 440 * 2 ** ((n - 69) / 12); let t = .05;
  if (s === 0) { for (let i = 0; i < 9; i++) { klang(90 + Math.random() * 1500, .1 + Math.random() * .3, { typ: 'sawtooth', l: .025, nach: Math.random() * 1.2, zu: 60 + Math.random() * 900 }); } rausch(1.1, 900, .12); return; }
  if (s === 1) { for (let i = 0; i < 14; i++) { klang(hz(76 - i * 1.7 + Math.random() * 9), .25, { typ: 'triangle', l: .07, nach: i * .16 + Math.random() * .08 }); if (i % 3 === 0) rausch(.12, 500 + Math.random() * 900, .2, i * .16); } return; }
  for (const [i, [n, d]] of L.entries()) { const f = s === 2 && i % 5 === 3 ? n + 1 : n; klang(hz(f), d * T * 1.9, { typ: 'triangle', l: .09, nach: t }); if (s === 5) klang(hz(f + 12), d * T * 1.3, { l: .018, nach: t }); t += d * T * 1.35; }
  if (s >= 4) [[48, 0], [53, 4], [50, 8], [55, 11], [48, 14]].forEach(([n, b]) => { const u = .05 + b * T * 1.35; klang(hz(n), 1.4, { l: .11, nach: u }); if (s === 5) [0, 7, 12, 16, 19, 16].forEach((q, i) => klang(hz(n + 12 + q - (n === 50 && q === 16 ? 1 : 0) - (n === 50 && q === 0 ? 0 : 0)), .7, { l: .026, nach: u + i * T * .68 })); });
}
