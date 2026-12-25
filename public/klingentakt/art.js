// Alle Kulissen und Figuren werden hier beim Laden gezeichnet: Papiertheater, Kupferstich-Schraffur, heller Schnittrand.
const Art = (() => {
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a);
  const T = {}; let Q = 1;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * Q); c.height = Math.round(h * Q); const x = c.getContext('2d'); x.scale(Q, Q); x.lineJoin = x.lineCap = 'round'; x.W = w; x.H = h; return x; };
  const lg = (x, x0, y0, x1, y1, ...s) => { const g = x.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => g.addColorStop(i / (s.length - 1), c)); return g; };
  const rg = (x, cx, cy, r0, r1, ...s) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); s.forEach((c, i) => g.addColorStop(i / (s.length - 1), c)); return g; };
  const P = d => new Path2D(d);
  const mir = (x, cx, f) => { f(x); x.save(); x.translate(cx * 2, 0); x.scale(-1, 1); f(x); x.restore(); };
  // Schraffur in eine Form
  function hatch(x, path, col, { ang = -.6, gap = 7, w = 1.3, bend = 0, box = [0, 0, x.W, x.H], a = .35 } = {}) {
    x.save(); x.clip(path); x.globalAlpha = a; x.strokeStyle = col; const [X, Y, WW, HH] = box, L = Math.hypot(WW, HH);
    x.translate(X + WW / 2, Y + HH / 2); x.rotate(ang);
    for (let i = -L / 2; i < L / 2; i += gap) { x.lineWidth = w * (.6 + .8 * Math.abs(Math.sin(i * .37))); x.beginPath(); x.moveTo(-L / 2, i); x.quadraticCurveTo(0, i + bend, L / 2, i); x.stroke(); }
    x.restore();
  }
  function shape(x, d, fill, o = {}) {
    const p = typeof d === 'string' ? P(d) : d; x.fillStyle = fill; x.fill(p);
    if (o.hatch) hatch(x, p, o.hatch, o);
    if (o.shade) { x.save(); x.clip(p); x.fillStyle = o.shade; x.fillRect(0, 0, x.W, x.H); x.restore(); }
    if (o.line) { x.strokeStyle = o.line; x.lineWidth = o.lw || 2.5; x.stroke(p); }
    return p;
  }
  // heller Papierrand rund um alles Gezeichnete
  function edge(x, r = 5, col = '#f3e6c8') {
    const s = x.canvas, o = mk(x.W, x.H), m = mk(x.W, x.H);
    m.drawImage(s, 0, 0, x.W, x.H); m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, x.W, x.H);
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; o.drawImage(m.canvas, Math.cos(a) * r, Math.sin(a) * r, x.W, x.H); }
    o.drawImage(s, 0, 0, x.W, x.H); grain(o); return o;
  }
  let gr; function grain(x) {
    if (!gr) { gr = document.createElement('canvas'); gr.width = gr.height = 256; const g = gr.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); }
    x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(gr, 'repeat'); x.globalAlpha = .75; x.fillRect(0, 0, x.W, x.H); x.restore(); return x;
  }
  const put = (k, x) => { T[k] = GL.tex(x.canvas); T[k].aw = x.W; T[k].ah = x.H; };
  const GOLD = (x, y0, y1) => lg(x, 0, y0, 0, y1, '#fbe39a', '#d99a33', '#8a4f17', '#e9b552', '#7a4313');
  const goldH = (x, x0, x1) => lg(x, x0, 0, x1, 0, '#7a4313', '#e9b552', '#fff0b8', '#cf8d2c', '#6b3a10');
  // Akanthus-Schnörkel
  function scroll(x, px, py, s, dir, rot, col) {
    x.save(); x.translate(px, py); x.rotate(rot); x.scale(s * dir, s); x.strokeStyle = col; x.fillStyle = col;
    x.lineWidth = 5; x.beginPath(); for (let a = 0; a < 9.4; a += .15) { const r = 3 + a * 3.1; const X = Math.cos(a) * r, Y = Math.sin(a) * r; a ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.quadraticCurveTo(-60, 34, -96, 6); x.stroke();
    for (const [a, l, w] of [[2.6, 34, 10], [3.3, 40, 12], [4.1, 34, 10], [1.8, 24, 8]]) { x.save(); x.rotate(a); x.translate(28, 0); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -w, l, 0); x.quadraticCurveTo(l * .5, w, 0, 0); x.fill(); x.restore(); }
    x.restore();
  }

  function fx() {
    let x = mk(128, 128); x.fillStyle = rg(x, 64, 64, 0, 64, 'rgba(255,255,255,1)', 'rgba(255,255,255,.42)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,.03)', 'rgba(255,255,255,0)'); x.fillRect(0, 0, 128, 128); put('glow', x);
    x = mk(8, 8); x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 8); put('white', x);
    x = mk(64, 64); x.fillStyle = lg(x, 0, 0, 0, 64, 'rgba(255,255,255,0)', 'rgba(255,255,255,.35)', '#fff', 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)'); x.fillRect(0, 0, 64, 64); put('soft', x);
    x = mk(64, 8); x.fillStyle = lg(x, 0, 0, 64, 0, 'rgba(255,255,255,0)', 'rgba(255,255,255,.5)', '#fff', 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)'); x.fillRect(0, 0, 64, 8); put('softV', x);
    x = mk(64, 64); x.fillStyle = '#fff'; x.fillRect(0, 6, 64, 52); put('band', x);
    x = mk(256, 256); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 7; x.shadowColor = '#fff'; x.shadowBlur = 16; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.stroke(); put('ring', x);
    // Klingenglanz: die Note, Spitze zeigt nach rechts
    x = mk(256, 128); x.save();
    shape(x, 'M14 64 Q90 34 168 22 Q206 44 244 64 Q206 84 168 106 Q90 94 14 64Z', '#fff');
    x.restore(); put('noteBase', x);
    x = mk(256, 128);
    shape(x, 'M40 64 Q104 46 170 36 L232 64Z', '#ffffff'); shape(x, 'M40 64 Q104 82 170 92 L232 64Z', 'rgba(255,255,255,.45)');
    shape(x, 'M150 64 L172 50 L198 64 L172 78Z', 'rgba(20,10,20,.85)'); put('noteTop', x);
    x = mk(128, 128); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); put('disc0', x);
    // Zierring am Paradepunkt (Degenkorb)
    x = mk(320, 320); x.translate(160, 160);
    for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.fillStyle = GOLD(x, -150, -90); x.beginPath(); x.moveTo(0, -152); x.quadraticCurveTo(18, -128, 9, -108); x.lineTo(-9, -108); x.quadraticCurveTo(-18, -128, 0, -152); x.fill(); x.rotate(Math.PI / 8); x.beginPath(); x.arc(0, -120, 6, 0, 7); x.fill(); x.restore(); }
    x.lineWidth = 13; x.strokeStyle = lg(x, 0, -110, 0, 110, '#fff0b8', '#d99a33', '#7a4313', '#e9b552'); x.beginPath(); x.arc(0, 0, 100, 0, 7); x.stroke();
    x.lineWidth = 2.5; x.strokeStyle = '#4a260b'; x.beginPath(); x.arc(0, 0, 107.5, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 92, 0, 7); x.stroke(); put('guard', x);
    x = mk(64, 64); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(62, 14, 58, 48, 32, 62); x.bezierCurveTo(4, 50, 6, 16, 32, 2); x.fill(); x.fillStyle = 'rgba(90,0,20,.28)'; x.beginPath(); x.moveTo(32, 8); x.quadraticCurveTo(42, 34, 32, 58); x.quadraticCurveTo(24, 34, 32, 8); x.fill(); put('petal', x);
    x = mk(64, 160); x.fillStyle = rg(x, 32, 100, 0, 56, '#fff', '#ffe9a6', 'rgba(255,150,40,.7)', 'rgba(255,90,10,0)'); x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(38, 50, 58, 76, 54, 108); x.bezierCurveTo(50, 142, 14, 142, 10, 108); x.bezierCurveTo(6, 78, 28, 52, 32, 6); x.fill(); put('flame', x);
    x = mk(256, 512); x.fillStyle = lg(x, 0, 0, 0, 512, 'rgba(255,255,255,.75)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,0)'); x.beginPath(); x.moveTo(112, 0); x.lineTo(144, 0); x.lineTo(250, 512); x.lineTo(6, 512); x.fill(); put('beam', x);
  }

  function star(x, cx, cy, r, n = 8, k = .42) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r * (i % 4 ? .8 : 1); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); }
  function cloudPath(w, h, n, base) {
    const p = new Path2D(); p.moveTo(8, base); let px = 8, py = base - 12; p.lineTo(px, py);
    for (let i = 0; i < n; i++) { const u = (i + 1) / n, nx = 8 + (w - 16) * u, ny = i === n - 1 ? base - 12 : base - 12 - Math.sin(u * Math.PI) * (h * .62) * rr(.72, 1.1); const d = Math.hypot(nx - px, ny - py); p.arc((px + nx) / 2, (py + ny) / 2, d / 2, Math.atan2(py - ny, px - nx), Math.atan2(ny - py, nx - px), false); px = nx; py = ny; }
    p.lineTo(w - 8, base); p.closePath(); return p;
  }
  function cloud(k, w, h, c0, c1, ln, seedV) {
    seed = seedV; const x = mk(w, h), p = cloudPath(w, h, 7, h - 16); shape(x, p, lg(x, 0, h * .1, 0, h, c0, c1));
    x.save(); x.clip(p); x.strokeStyle = ln; for (let i = 0; i < 13; i++) { const cx = rr(.06, .94) * w, cy = rr(.35, .95) * h, r0 = rr(16, h * .22); x.globalAlpha = .5; for (let j = 0; j < 4; j++) { x.lineWidth = 2.6 - j * .4; x.beginPath(); x.arc(cx, cy, r0 - j * 7 > 3 ? r0 - j * 7 : 3, Math.PI * .95 + j * .16, Math.PI * 1.9 - j * .1); x.stroke(); } } x.restore();
    put(k, edge(x, 5));
  }

  function garden() {
    let x = mk(1536, 1024); x.fillStyle = lg(x, 0, 0, 0, 760, '#071b2c', '#0f4254', '#2f8079', '#a9c9a0'); x.fillRect(0, 0, 1536, 1024);
    seed = 5; for (let i = 0; i < 130; i++) { x.globalAlpha = rr(.25, .9); x.fillStyle = '#eafbe6'; const r = rr(1, 3.2); star(x, R() * 1536, R() * 520, r * 1.7, 4, .3); x.fill(); } x.globalAlpha = 1;
    x.fillStyle = rg(x, 1110, 250, 60, 380, 'rgba(255,246,205,.55)', 'rgba(210,240,200,.12)', 'rgba(255,255,255,0)'); x.fillRect(700, 0, 836, 700);
    const m = P('M1210 250 A100 100 0 1 1 1010 250 A100 100 0 1 1 1210 250'); shape(x, m, '#fbf2cf', { hatch: '#c9b36f', gap: 9, ang: .5, bend: 24, box: [1010, 150, 200, 200], a: .4 });
    x.strokeStyle = 'rgba(220,240,215,.28)'; for (let i = 0; i < 26; i++) { x.lineWidth = rr(1, 3); const y = rr(200, 640), X = rr(-100, 1500), l = rr(120, 460); x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + l * .3, y - 12, X + l * .6, y + 12, X + l, y); x.stroke(); }
    // Schloss in der Ferne
    const c = '#17404a'; x.fillStyle = c; x.fillRect(388, 590, 760, 160); x.fillRect(660, 530, 216, 200); x.beginPath(); x.moveTo(640, 534); x.lineTo(768, 440); x.lineTo(896, 534); x.fill(); x.beginPath(); x.ellipse(768, 470, 52, 58, 0, Math.PI, 0); x.fill(); x.fillRect(762, 380, 12, 50); for (const X of [388, 1080]) { x.fillRect(X, 556, 70, 180); x.beginPath(); x.moveTo(X - 10, 560); x.quadraticCurveTo(X + 35, 480, X + 80, 560); x.fill(); }
    x.fillStyle = '#ffd98a'; for (let i = 0; i < 22; i++) { const X = 406 + i * 33.4; if (R() < .8) { x.globalAlpha = rr(.55, 1); x.fillRect(X, 628, 12, 26); if (R() < .7) x.fillRect(X, 676, 12, 26); } } x.globalAlpha = 1;
    x.fillStyle = lg(x, 0, 730, 0, 1024, '#1f5a50', '#0b2b2c'); x.fillRect(0, 740, 1536, 284); put('gBack', grain(x));
    // Heckenbogen
    x = mk(1200, 460); let p = P('M10 450 V190 Q10 160 40 160 H250 Q260 60 360 60 T470 160 H730 Q740 60 840 60 T950 160 H1160 Q1190 160 1190 190 V450 H900 V260 Q840 190 780 260 V450 H420 V260 Q360 190 300 260 V450Z');
    shape(x, p, lg(x, 0, 40, 0, 460, '#2f8a63', '#0e3f3b')); leaves(x, p, 1200, 460, 520); put('gHedge', edge(x, 4));
    // Formschnitt: Spirale und Kegel im Kübel
    for (const [k, f] of [['gTopA', 0], ['gTopB', 1]]) {
      x = mk(420, 1000); let q = new Path2D();
      if (f) { q.moveTo(210, 30); q.bezierCurveTo(250, 250, 330, 500, 372, 720); q.quadraticCurveTo(210, 770, 48, 720); q.bezierCurveTo(90, 500, 170, 250, 210, 30); }
      else { for (const [cy, r] of [[610, 156], [380, 120], [196, 84], [76, 46]]) { q.moveTo(210 + r, cy); q.ellipse(210, cy, r, r * .82, 0, 0, 7); } q.rect(196, 60, 28, 680); }
      shape(x, q, lg(x, 60, 0, 360, 0, '#3fa273', '#1d6a54', '#0a3436')); leaves(x, q, 420, 760, 420);
      if (f) { x.save(); x.clip(q); x.strokeStyle = '#072a2c'; x.lineWidth = 17; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(20, 230 + i * 112); x.quadraticCurveTo(220, 260 + i * 112, 400, 130 + i * 112); x.stroke(); } x.restore(); }
      shape(x, 'M190 716 h40 v60 h-40z', '#4b2c1c'); shape(x, 'M92 770 H328 L316 806 H104Z', goldH(x, 92, 328)); shape(x, 'M112 806 H308 Q300 930 262 960 H158 Q120 930 112 806Z', lg(x, 112, 0, 308, 0, '#f1e4cc', '#cdb594', '#6f5847'), { hatch: '#4b3325', gap: 8, ang: 1.57, a: .3 }); shape(x, 'M140 960 H280 V990 H140Z', goldH(x, 140, 280));
      scroll(x, 185, 880, .55, 1, 0, '#8a5a20'); scroll(x, 235, 880, .55, -1, 0, '#8a5a20'); put(k, edge(x, 5));
    }
    // Brunnen
    x = mk(700, 420); const st = lg(x, 100, 0, 600, 0, '#f4ead6', '#c9bda8', '#6d7770'); shape(x, 'M320 110 H380 L396 210 H304Z', st); shape(x, 'M210 96 Q350 150 490 96 Q470 142 350 146 Q230 142 210 96Z', st, { hatch: '#39514f', gap: 6, a: .4 }); shape(x, 'M290 210 H410 L440 330 H260Z', st, { hatch: '#39514f', gap: 7, ang: 1.5, a: .35 }); shape(x, 'M60 316 Q350 372 640 316 L610 396 Q350 420 90 396Z', st, { hatch: '#39514f', gap: 7, a: .4 }); shape(x, 'M350 20 Q376 50 364 96 H336 Q324 50 350 20Z', st); put('gFount', edge(x, 4));
    x = mk(150, 150); x.fillStyle = GOLD(x, 20, 130); star(x, 75, 75, 66); x.fill(); x.fillStyle = 'rgba(255,250,220,.65)'; star(x, 75, 75, 32); x.fill(); put('star', edge(x, 3));
  }
  function leaves(x, p, w, h, n) { x.save(); x.clip(p); for (let i = 0; i < n; i++) { const X = R() * w, Y = R() * h, r = rr(6, 15); x.strokeStyle = R() < .5 ? 'rgba(180,240,180,.33)' : 'rgba(2,24,26,.5)'; x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r, 3.4, 5.9); x.stroke(); } x.restore(); }

  function palace() {
    let x = mk(1536, 1024); x.fillStyle = lg(x, 0, 0, 0, 1024, '#4a1330', '#a23b3a', '#f0a25a', '#7a2c35'); x.fillRect(0, 0, 1536, 1024);
    // Fluchtpunkt-Galerie: hinten zuerst, damit jede Wand die dahinter verdeckt
    const cx = 768, cy = 560; x.fillStyle = rg(x, cx, cy, 10, 700, '#fff8d2', '#ffcf7a', '#e8874a', '#a23b3a'); x.fillRect(0, 0, 1536, 1024);
    for (let i = 6; i >= 0; i--) {
      const s = Math.pow(.7, i), t = i / 6, iw = 620 * s, top = cy - 330 * s, y1 = cy + 420 * s, h1 = 346 + t * 40;
      const a = new Path2D(); a.rect(-50, -50, 1636, y1 + 50); a.moveTo(cx - iw, y1); a.lineTo(cx - iw, top); a.ellipse(cx, top, iw, iw * .62, 0, Math.PI, 0); a.lineTo(cx + iw, y1); a.closePath();
      x.fillStyle = lg(x, 0, top - iw, 0, y1, `hsl(${h1},60%,${17 + t * 40}%)`, `hsl(${h1 + 6},62%,${27 + t * 38}%)`); x.fill(a, 'evenodd'); hatch(x, a, '#2a0512', { gap: 9, ang: 1.57, a: .13 * (1 - t) + .02 });
      for (const [w, c] of [[30, '#6b2f12'], [22, '#e2a544'], [8, '#fff0b8']]) { x.lineWidth = w * s; x.strokeStyle = c; x.beginPath(); x.moveTo(cx - iw, y1); x.lineTo(cx - iw, top); x.ellipse(cx, top, iw, iw * .62, 0, Math.PI, 0); x.lineTo(cx + iw, y1); x.stroke(); }
      for (const d of [-1, 1]) { x.fillStyle = `hsla(${h1},50%,${10 + t * 30}%,.55)`; x.fillRect(cx + d * iw * 1.02 - (d < 0 ? 46 * s : 0), top, 46 * s, y1 - top); x.fillStyle = '#e2a544'; x.fillRect(cx + d * iw - 34 * s, top - 16 * s, 68 * s, 26 * s); scroll(x, cx + d * iw * .8, top - iw * .56, .9 * s, -d, d * .4, '#f0c463'); }
      // Schachbrettboden zwischen zwei Bögen
      const s2 = s * .7, y2 = cy + 420 * s2; for (let k = -7; k < 7; k++) { x.fillStyle = (k + i) % 2 ? `hsl(${h1},46%,${16 + t * 34}%)` : `hsl(${28 + t * 10},70%,${58 + t * 20}%)`; const g = 175; x.beginPath(); x.moveTo(cx + k * g * s, y1); x.lineTo(cx + (k + 1) * g * s, y1); x.lineTo(cx + (k + 1) * g * s2, y2); x.lineTo(cx + k * g * s2, y2); x.fill(); }
    }
    x.fillStyle = lg(x, 0, 980, 0, 1024, '#3a0c1c', '#1c0610'); x.fillRect(0, 980, 1536, 44); x.fillStyle = rg(x, cx, cy - 20, 10, 380, 'rgba(255,248,210,.85)', 'rgba(255,205,120,.28)', 'rgba(255,150,80,0)'); x.fillRect(300, 100, 940, 840); put('pBack', grain(x));
    // Säule mit Draperie
    x = mk(480, 1200); const sh = lg(x, 130, 0, 350, 0, '#6b2032', '#d98a72', '#ffe1bf', '#c06a5a', '#4a1328');
    shape(x, 'M140 190 H340 L350 1040 H130Z', sh); x.save(); x.clip(P('M140 190 H340 L350 1040 H130Z')); x.strokeStyle = 'rgba(60,8,24,.45)'; x.lineWidth = 6; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(150 + i * 27, 190); x.lineTo(145 + i * 28, 1040); x.stroke(); } x.restore();
    shape(x, 'M96 80 H384 L366 122 H114Z', GOLD(x, 80, 122)); shape(x, 'M114 122 H366 Q356 200 330 206 H150 Q124 200 114 122Z', GOLD(x, 110, 210), { line: '#5b2d0c' }); scroll(x, 140, 152, .72, 1, .1, '#7a4313'); scroll(x, 340, 152, .72, -1, -.1, '#7a4313'); shape(x, 'M240 118 Q270 160 240 202 Q210 160 240 118Z', '#fff0b8');
    shape(x, 'M112 1040 H368 L384 1084 H96Z', GOLD(x, 1040, 1084)); shape(x, 'M84 1084 H396 V1180 H84Z', lg(x, 84, 0, 396, 0, '#8c3440', '#e9a582', '#5a1a2c'), { hatch: '#3a0c1c', gap: 8, a: .3 });
    const dr = P('M20 40 Q180 130 330 60 Q420 30 462 20 Q440 190 330 250 Q280 420 210 520 Q240 700 170 860 Q100 800 108 640 Q120 420 60 300 Q10 170 20 40Z'); shape(x, dr, lg(x, 20, 0, 420, 300, '#1d7f7a', '#0d4a55', '#29a08f', '#0a3a48')); x.save(); x.clip(dr); x.strokeStyle = 'rgba(3,28,38,.55)'; for (let i = 0; i < 13; i++) { x.lineWidth = 7; x.beginPath(); x.moveTo(40 + i * 34, 20); x.bezierCurveTo(60 + i * 22, 260, 60 + i * 14, 420, 118 + i * 8, 880); x.stroke(); } x.restore(); x.strokeStyle = '#f0c463'; x.lineWidth = 9; x.setLineDash([2, 14]); x.stroke(dr); x.setLineDash([]); put('pCol', edge(x, 5));
    // Kronleuchter
    x = mk(640, 560); x.strokeStyle = GOLD(x, 0, 460); x.lineWidth = 10; x.beginPath(); x.moveTo(320, 0); x.lineTo(320, 150); x.stroke(); shape(x, 'M320 120 Q360 170 340 220 Q386 280 340 350 Q352 400 320 440 Q288 400 300 350 Q254 280 300 220 Q280 170 320 120Z', GOLD(x, 120, 440), { line: '#5b2d0c' });
    const ch = [[70, 250], [160, 300], [250, 325], [390, 325], [480, 300], [570, 250]]; x.lineWidth = 9; for (const [X, Y] of ch) { x.strokeStyle = GOLD(x, 200, 420); x.beginPath(); x.moveTo(320, 380); x.bezierCurveTo((X + 320) / 2, 470, X, Y + 110, X, Y); x.stroke(); shape(x, `M${X - 24} ${Y} H${X + 24} Q${X + 14} ${Y + 24} ${X} ${Y + 26} Q${X - 14} ${Y + 24} ${X - 24} ${Y}Z`, GOLD(x, Y, Y + 26)); shape(x, `M${X - 8} ${Y - 58} h16 v58 h-16z`, '#fff3d6'); }
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; x.setLineDash([.1, 13]); for (const [a, b, d] of [[70, 320, 110], [320, 570, 110], [160, 480, 170]]) { x.beginPath(); x.moveTo(a, 262); x.quadraticCurveTo((a + b) / 2, 262 + d, b, 262); x.stroke(); } x.setLineDash([]); shape(x, 'M320 440 Q338 470 320 500 Q302 470 320 440Z', '#e9fbff'); T.candles = ch.map(([X, Y]) => [X / 640, (Y - 62) / 560]); put('pLamp', edge(x, 3));
  }

  function storm() {
    let x = mk(1536, 1024); x.fillStyle = lg(x, 0, 0, 0, 900, '#0d0b2b', '#26246b', '#3f5fb0', '#9fc4d8'); x.fillRect(0, 0, 1536, 1024);
    seed = 21; for (let i = 0; i < 46; i++) { const X = R() * 1536, Y = rr(0, 620), r = rr(40, 150); x.strokeStyle = R() < .5 ? 'rgba(190,210,255,.17)' : 'rgba(8,4,40,.35)'; x.lineWidth = rr(3, 9); x.beginPath(); for (let a = 0; a < 8; a += .2) { const q = r * (1 - a / 9); x.lineTo(X + Math.cos(a + i) * q * 1.5, Y + Math.sin(a + i) * q * .6); } x.stroke(); }
    x.fillStyle = rg(x, 768, 640, 10, 560, 'rgba(230,246,255,.75)', 'rgba(140,190,240,.25)', 'rgba(80,90,200,0)'); x.fillRect(0, 100, 1536, 924); put('sBack', grain(x));
    // Wellenreihen
    const wave = (k, h, c0, c1, ln) => { const x = mk(1536, h); const p = new Path2D(); const n = 6, w = 1536 / n; p.moveTo(-20, h); p.lineTo(-20, h * .5); for (let i = -1; i < n + 1; i++) { const X = i * w; p.lineTo(X, h * .55); p.bezierCurveTo(X + w * .35, h * .5, X + w * .5, h * .2, X + w * .62, h * .1); p.bezierCurveTo(X + w * .86, h * .0, X + w * .98, h * .22, X + w * .86, h * .3); p.bezierCurveTo(X + w * .84, h * .2, X + w * .72, h * .24, X + w * .78, h * .42); p.quadraticCurveTo(X + w * .86, h * .54, X + w, h * .55); } p.lineTo(1556, h); p.closePath(); shape(x, p, lg(x, 0, 0, 0, h, c0, c1)); x.save(); x.clip(p); x.strokeStyle = ln; for (let i = -1; i < n + 1; i++) for (let j = 0; j < 7; j++) { const X = i * w; x.globalAlpha = .75 - j * .08; x.lineWidth = 5 - j * .4; x.beginPath(); x.moveTo(X - 10, h * (.63 + j * .1)); x.bezierCurveTo(X + w * .4, h * (.6 + j * .1), X + w * .5, h * (.32 + j * .1), X + w * .7, h * (.24 + j * .12)); x.stroke(); } x.restore(); put(k, edge(x, 5, '#f4f1e4')); };
    wave('sW1', 300, '#5e8fd0', '#27408f', '#cfe6f5'); wave('sW2', 320, '#2f6cc0', '#152a70', '#a9d3ef'); wave('sW3', 340, '#1d4d9e', '#0c1550', '#8fc2ea');
    cloud('sCl', 900, 330, '#5b5bb0', '#1c1a55', '#b9c4ff', 91);
    // Schiff
    x = mk(720, 760); shape(x, 'M70 520 Q360 610 640 500 Q650 440 690 410 L660 560 Q610 690 520 700 H220 Q120 680 70 520Z', lg(x, 0, 480, 0, 700, '#c4713a', '#5a2418'), { hatch: '#2d0d0c', gap: 13, ang: .02, bend: 40, a: .6 }); x.strokeStyle = '#f0c463'; x.lineWidth = 10; x.beginPath(); x.moveTo(74, 530); x.quadraticCurveTo(360, 620, 650, 510); x.stroke(); for (let i = 0; i < 6; i++) { x.fillStyle = '#ffcf6b'; x.fillRect(190 + i * 62, 606 + Math.sin(i * .6) * 8, 24, 22); }
    for (const [X, t] of [[220, 150], [370, 50], [510, 170]]) { x.fillStyle = '#4a2015'; x.fillRect(X - 6, t, 12, 460 - (X > 500 ? 60 : 0)); }
    const sail = (X, y, w, h) => shape(x, `M${X - w} ${y} H${X + w} Q${X + w * 1.25} ${y + h * .6} ${X + w * 1.05} ${y + h} Q${X} ${y + h * .8} ${X - w * .95} ${y + h} Q${X - w * .8} ${y + h * .5} ${X - w} ${y}Z`, lg(x, X - w, 0, X + w, 0, '#cfae86', '#fff4dc', '#e2c49a'), { hatch: '#7a5236', gap: 11, ang: 1.5, a: .35 });
    sail(220, 180, 62, 110); sail(220, 310, 80, 150); sail(370, 80, 70, 120); sail(370, 220, 98, 210); sail(510, 200, 56, 110); sail(510, 320, 72, 130); shape(x, 'M370 50 Q420 30 460 56 Q430 66 370 74Z', '#e0384a'); put('ship', edge(x, 5));
    // Felsen
    x = mk(520, 1200); seed = 8; const rk = P('M0 1200 V120 L70 60 L150 150 L190 110 L260 300 L240 420 L330 520 L300 660 L400 800 L370 930 L470 1040 L500 1200Z'); shape(x, rk, lg(x, 0, 0, 480, 0, '#1b1850', '#3b3d8c', '#7f8fd0'), { hatch: '#0a0830', gap: 12, ang: 1.05, a: .55, w: 2.4 }); hatch(x, rk, '#c4d0ff', { gap: 34, ang: .9, a: .25, w: 3 }); put('sRock', edge(x, 5));
    // Blitz
    x = mk(300, 700); x.strokeStyle = '#fff'; x.shadowColor = '#a9c4ff'; x.shadowBlur = 26; seed = 77; const bolt = (X, Y, l, w, d) => { x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); for (let i = 0; i < l; i++) { X += rr(-34, 34) + d; Y += rr(26, 58); x.lineTo(X, Y); if (w > 4 && R() < .35) { const sx = X, sy = Y; x.stroke(); bolt(sx, sy, 4, w * .45, R() < .5 ? -22 : 22); x.lineWidth = w; x.beginPath(); x.moveTo(sx, sy); } } x.stroke(); }; bolt(150, 10, 15, 9, 0); put('bolt', x);
  }

  function face(x, cx, cy, r, ink, lip) { // Kupferstich-Gesicht für Mond und Sonne
    x.save(); x.translate(cx, cy); x.scale(r / 100, r / 100); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 3.4;
    for (const d of [-1, 1]) { x.save(); x.scale(d, 1); x.beginPath(); x.moveTo(18, -30); x.quadraticCurveTo(38, -46, 62, -28); x.stroke(); x.beginPath(); x.moveTo(20, -12); x.quadraticCurveTo(38, -26, 56, -10); x.quadraticCurveTo(38, 0, 20, -12); x.fillStyle = '#fffbe9'; x.fill(); x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(38, -13, 6.5, 0, 7); x.fill(); x.lineWidth = 1.8; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(52, 22, 8 + i * 5, -.6, 1.3); x.stroke(); } x.lineWidth = 3.4; x.restore(); }
    x.beginPath(); x.moveTo(-6, -24); x.quadraticCurveTo(-13, 12, -14, 20); x.quadraticCurveTo(-8, 30, 0, 27); x.quadraticCurveTo(10, 31, 14, 20); x.stroke();
    x.fillStyle = lip; x.beginPath(); x.moveTo(-26, 46); x.quadraticCurveTo(-9, 36, 0, 42); x.quadraticCurveTo(9, 36, 26, 46); x.quadraticCurveTo(0, 66, -26, 46); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-26, 46); x.quadraticCurveTo(0, 52, 26, 46); x.stroke(); x.beginPath(); x.arc(0, 66, 10, .5, 2.6); x.stroke(); x.restore();
  }
  function night() {
    let x = mk(900, 900); x.fillStyle = rg(x, 450, 450, 300, 450, 'rgba(180,200,255,.55)', 'rgba(120,130,255,.12)', 'rgba(80,80,200,0)'); x.fillRect(0, 0, 900, 900);
    const c = P('M770 450 A320 320 0 1 1 130 450 A320 320 0 1 1 770 450'); shape(x, c, rg(x, 380, 360, 40, 380, '#fffdf0', '#e6e4f2', '#8f93c9'), { hatch: '#5a5f9e', gap: 11, ang: .4, bend: 90, a: .32, box: [130, 130, 640, 640], line: '#f7efd4', lw: 8 }); face(x, 450, 460, 230, '#3b3f7a', '#b58ac4'); put('moon', grain(x));
    x = mk(1536, 1024); x.fillStyle = lg(x, 0, 0, 0, 1024, '#05040f', '#120f33', '#2a2358', '#0a0818'); x.fillRect(0, 0, 1536, 1024); seed = 3; for (let i = 0; i < 240; i++) { x.globalAlpha = rr(.15, .85); x.fillStyle = R() < .3 ? '#ffd6f0' : '#dfe4ff'; star(x, R() * 1536, R() * 1024, rr(2, 6), 4, .28); x.fill(); } x.globalAlpha = 1; put('nBack', grain(x));
    cloud('nCl', 900, 300, '#3a3272', '#110d2d', '#8c84d6', 47);
  }
  function sun() {
    let x = mk(1536, 1024); x.fillStyle = rg(x, 768, 430, 40, 1000, '#fff3b0', '#ffb43c', '#e2492f', '#7d1238', '#3a0a2c'); x.fillRect(0, 0, 1536, 1024); x.globalAlpha = .12; x.strokeStyle = '#5a0a1c'; x.lineWidth = 3; for (let i = 0; i < 180; i++) { const a = i / 180 * 6.283; x.beginPath(); x.moveTo(768 + Math.cos(a) * 260, 430 + Math.sin(a) * 260); x.lineTo(768 + Math.cos(a) * 1200, 430 + Math.sin(a) * 1200); x.stroke(); } x.globalAlpha = 1; put('oBack', grain(x));
    const rays = (k, n, r0, r1, c0, c1, wavy) => { const x = mk(1024, 1024); x.translate(512, 512); for (let i = 0; i < n; i++) { x.save(); x.rotate(i / n * 6.2832); const w = Math.PI * r0 / n * .92, L = i % 2 ? r1 * .8 : r1; const p = new Path2D(); p.moveTo(-w, -r0); if (wavy) { p.bezierCurveTo(-w * 1.5, -(r0 + L) * .45, w * .8, -(r0 + L) * .55, 0, -L); p.bezierCurveTo(w * 1.9, -(r0 + L) * .56, 0, -(r0 + L) * .45, w, -r0); } else { p.lineTo(0, -L); p.lineTo(w, -r0); } p.closePath(); x.fillStyle = lg(x, -w, 0, w, 0, c0, c1); x.fill(p); x.strokeStyle = 'rgba(110,40,8,.55)'; x.lineWidth = 2.5; x.stroke(p); x.beginPath(); x.moveTo(0, -r0); x.lineTo(0, -L * .9); x.stroke(); x.restore(); } x.setTransform(Q, 0, 0, Q, 0, 0); put(k, edge(x, 4, '#fff3cf')); };
    rays('ray1', 24, 200, 500, '#ffdf7a', '#d8842a', false); rays('ray2', 16, 180, 440, '#fff0ae', '#efa63c', true);
    x = mk(600, 600); const c = P('M570 300 A270 270 0 1 1 30 300 A270 270 0 1 1 570 300'); shape(x, c, rg(x, 240, 220, 20, 330, '#fffbe0', '#ffd866', '#e08a26'), { hatch: '#9a4c12', gap: 10, ang: .4, bend: 80, a: .3, line: '#9a4c12', lw: 7 }); face(x, 300, 306, 205, '#7a2f0c', '#d8433a'); put('sunF', edge(x, 5, '#fff3cf'));
    cloud('oCl', 1000, 340, '#fff6e2', '#f0a08a', '#c2505a', 133); cloud('oCl2', 900, 300, '#ffdcb0', '#d9605a', '#8a2142', 57);
  }

  function frame() {
    // Bühnenboden (Dielen), wird perspektivisch gelegt
    let x = mk(1024, 1024); seed = 31; for (let i = 0; i < 16; i++) { const h = rr(20, 32), l = rr(24, 34); x.fillStyle = `hsl(${h},42%,${l}%)`; x.fillRect(i * 64, 0, 64, 1024); x.strokeStyle = 'rgba(20,6,4,.35)'; for (let j = 0; j < 7; j++) { x.lineWidth = rr(1, 2.5); x.beginPath(); const X = i * 64 + rr(6, 58); x.moveTo(X, 0); x.bezierCurveTo(X + rr(-8, 8), 340, X + rr(-8, 8), 680, X, 1024); x.stroke(); } x.fillStyle = 'rgba(8,2,2,.75)'; x.fillRect(i * 64, 0, 4, 1024); const y = R() * 1024; x.fillRect(i * 64, y, 64, 4); x.fillStyle = '#c9a15a'; for (const d of [-14, 14]) { x.beginPath(); x.arc(i * 64 + 32, y + d, 4, 0, 7); x.fill(); } } put('floor', grain(x)); if (GL.repeat) GL.repeat(T.floor);
    // Portalsäule
    x = mk(360, 1300); shape(x, 'M60 0 H330 V1300 H60Z', lg(x, 60, 0, 330, 0, '#2a0712', '#8a1a2c', '#c23a3f', '#5d0f20')); shape(x, 'M250 0 H345 V1300 H250Z', goldH(x, 250, 345), { line: '#4a260b', lw: 4 }); shape(x, 'M20 0 H76 V1300 H20Z', goldH(x, 20, 76), { line: '#4a260b', lw: 4 });
    for (let i = 0; i < 7; i++) { const y = 100 + i * 190; scroll(x, 164, y, .78, 1, .3, '#e9b552'); scroll(x, 164, y + 92, .78, -1, -.3, '#cf8d2c'); shape(x, `M297 ${y - 30} Q328 ${y + 10} 297 ${y + 50} Q266 ${y + 10} 297 ${y - 30}Z`, '#7d1426', { line: '#fff0b8', lw: 4 }); } put('pillar', grain(x));
    // Giebel mit Kartusche
    x = mk(1400, 330); shape(x, 'M0 0 H1400 V150 Q1240 160 1130 226 Q960 160 860 220 Q700 300 540 220 Q440 160 270 226 Q160 160 0 150Z', lg(x, 0, 0, 0, 260, '#5d0f20', '#a8242f', '#5d0f20')); x.strokeStyle = GOLD(x, 100, 290); x.lineWidth = 20; x.beginPath(); x.moveTo(0, 150); x.quadraticCurveTo(160, 160, 270, 226); x.quadraticCurveTo(440, 160, 540, 220); x.quadraticCurveTo(700, 300, 860, 220); x.quadraticCurveTo(960, 160, 1130, 226); x.quadraticCurveTo(1240, 160, 1400, 150); x.stroke(); x.lineWidth = 6; x.strokeStyle = '#e9b552'; for (let i = 0; i < 70; i++) { const X = 10 + i * 20, b = 158 + 60 * Math.abs(Math.sin(X / 1400 * Math.PI * 3)) + (X > 520 && X < 880 ? 40 * Math.sin((X - 520) / 360 * Math.PI) : 0); x.beginPath(); x.moveTo(X, b); x.lineTo(X, b + 34); x.stroke(); }
    for (const d of [0, 1]) for (let i = 0; i < 4; i++) scroll(x, d ? 1400 - (110 + i * 130) : 110 + i * 130, 78, .82, d ? -1 : 1, i % 2 ? .5 : -.4, i % 2 ? '#cf8d2c' : '#f0c463');
    shape(x, 'M700 10 Q800 10 800 100 Q800 190 700 226 Q600 190 600 100 Q600 10 700 10Z', GOLD(x, 0, 230), { line: '#4a260b', lw: 4 }); shape(x, 'M700 34 Q776 34 776 102 Q776 172 700 200 Q624 172 624 102 Q624 34 700 34Z', '#4a0c1c'); x.strokeStyle = '#fff0b8'; x.lineWidth = 9; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(700 - d * 44, 160); x.lineTo(700 + d * 44, 62); x.stroke(); x.beginPath(); x.arc(700 - d * 38, 151, 15, 0, 7); x.stroke(); } put('valance', edge(x, 3));
    // Muschel-Rampenlicht
    x = mk(200, 140); for (let i = -4; i <= 4; i++) { x.save(); x.translate(100, 132); x.rotate(i * .3); x.fillStyle = i % 2 ? '#d99a33' : '#f3cf78'; x.beginPath(); x.moveTo(-6, 0); x.quadraticCurveTo(-26, -86, 0, -118); x.quadraticCurveTo(26, -86, 6, 0); x.fill(); x.strokeStyle = '#6b3a10'; x.lineWidth = 3; x.stroke(); x.restore(); } put('shell', edge(x, 2));
  }
  return { T, cloud, mk, lg, rg, P, shape, hatch, edge, grain, put, GOLD, goldH, scroll, mir, star, rr, seed: s => seed = s, setQ: q => Q = q, parts: [fx, frame, garden, palace, storm, night, sun] };
})();
