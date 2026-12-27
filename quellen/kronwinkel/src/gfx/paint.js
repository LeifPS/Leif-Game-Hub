// Gemalte Grundtexturen: alles entsteht aus Pinselstrichen auf Canvas, keine Bilddateien
import * as THREE from 'three';
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Ein Pinselabdruck mit Borsten: weiße Maske, wird eingefärbt aufgetragen
function borste(r, w, h, haare, rau) {
  const c = cv(w, h), g = c.getContext('2d');
  for (let i = 0; i < haare; i++) {
    const v = (i + .5) / haare, y = h * (.08 + .84 * v) + (r() - .5) * h * .05, k = Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 2));
    const x0 = w * (.5 - .46 * k) + r() * w * rau * .5, x1 = w * (.5 + .46 * k) - r() * w * rau;
    g.strokeStyle = `rgba(255,255,255,${.35 + r() * .6})`; g.lineWidth = h / haare * (1 + r() * 1.4); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(w * .5, y + (r() - .5) * h * .12, x1, y + (r() - .5) * h * .06); g.stroke();
  }
  return c;
}
function tint(c, col) { const d = cv(c.width, c.height), g = d.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, d.width, d.height); return d; }
function tex(c, o = {}) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = o.aniso || 4; t.colorSpace = THREE.NoColorSpace; t.flipY = !!o.flip; t.needsUpdate = true; return t; }
// Kachelbare Strichkarte: R = Tonwert, G = Farbschwankung, B = feine Borsten
export function strichkarte(seed, n = 512, dir = 0, streu = .5, lang = 1) {
  const r = rng(seed), out = cv(n), og = out.getContext('2d'), ch = [];
  for (let k = 0; k < 3; k++) {
    const c = cv(n), g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
    const b = []; for (let i = 0; i < 6; i++) b.push(borste(r, 128, 40, k === 2 ? 26 : 13, .25));
    const lagen = k === 0 ? [[90, .30], [260, .17], [600, .085]] : k === 1 ? [[60, .36], [200, .2]] : [[500, .16], [900, .07]];
    for (const [m, s] of lagen) for (let i = 0; i < m; i++) {
      const v = Math.floor(255 * Math.min(1, Math.max(0, .5 + (r() - .5) * 1.15))), d = tint(b[i % 6], `rgb(${v},${v},${v})`), L = n * s * lang * (.6 + r() * .8), H = L * (.2 + r() * .16) / lang * 1.2, x = r() * n, y = r() * n, a = dir + (r() - .5) * 2 * streu;
      g.globalAlpha = k === 2 ? .5 : .62;
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (x + ox < -L || x + ox > n + L || y + oy < -L || y + oy > n + L) continue; g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x + ox, y + oy); g.drawImage(d, -L / 2, -H / 2, L, H); }
    }
    ch.push(c.getContext('2d').getImageData(0, 0, n, n).data);
  }
  const im = og.createImageData(n, n); for (let i = 0; i < n * n; i++) { im.data[i * 4] = ch[0][i * 4]; im.data[i * 4 + 1] = ch[1][i * 4]; im.data[i * 4 + 2] = ch[2][i * 4]; im.data[i * 4 + 3] = 255; }
  og.putImageData(im, 0, 0); return tex(out, { aniso: 8 });
}
// Blattbüschel: 4 Varianten nebeneinander. RGB = Tonwert, A = Form
export function blattkarte(seed, art = 'laub') {
  const r = rng(seed), N = 256, c = cv(N * 4, N), g = c.getContext('2d');
  for (let v = 0; v < 4; v++) {
    g.save(); g.beginPath(); g.rect(v * N, 0, N, N); g.clip(); g.translate(v * N + N / 2, N / 2);
    const n = art === 'nadel' ? 120 : art === 'wolke' ? 46 : 78;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, q = Math.sqrt(r()), d = q * N * (art === 'wolke' ? .27 : .37), x = Math.cos(a) * d, y = Math.sin(a) * d * .92, t = .5 + (r() - .5) * .8 - (i < n * .3 ? .22 : 0), col = Math.floor(255 * Math.min(1, Math.max(0, t)));
      g.save(); g.translate(x, y); g.fillStyle = `rgb(${col},${col},${col})`; g.strokeStyle = g.fillStyle;
      if (art === 'laub') { g.rotate(a + (r() - .5) * 1.8); const L = N * (.055 + r() * .05), W = L * (.38 + r() * .2); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -W * 1.5, L, 0); g.quadraticCurveTo(0, W * 1.5, -L, 0); g.fill(); }
      else if (art === 'nadel') { g.rotate(-1.57 + (r() - .5) * 1.5 + x / N * 1.4); const L = N * (.1 + r() * .09); g.lineWidth = 3 + r() * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, (r() - .5) * 9, L, (r() - .5) * 12); g.stroke(); }
      else { const R = N * (.09 + r() * .1); const gr = g.createRadialGradient(0, 0, R * .3, 0, 0, R); gr.addColorStop(0, `rgba(${col},${col},${col},1)`); gr.addColorStop(.86, `rgba(${col},${col},${col},.92)`); gr.addColorStop(1, `rgba(${col},${col},${col},0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, R, R * .8, r() * 3, 0, 7); g.fill(); }
      g.restore();
    }
    g.restore();
  }
  // Ränder ausbluten lassen, damit Mipmaps keinen dunklen Saum bekommen
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = d[i + 1] = d[i + 2] = 128; }
  g.putImageData(im, 0, 0); return tex(c, { clamp: true, flip: true });
}
export function papier(seed, n = 256) { const r = rng(seed), c = cv(n), g = c.getContext('2d'), im = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = 128 + (r() - .5) * 90; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); const o = cv(n), q = o.getContext('2d'); q.filter = 'blur(.7px)'; for (const x of [-n, 0, n]) for (const y of [-n, 0, n]) q.drawImage(c, x, y); return tex(o); }
