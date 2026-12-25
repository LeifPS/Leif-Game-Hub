// Zehn Theatermasken für die Schwierigkeiten 1 bis 10, gezeichnet wie der Rest der Bühne.
const Faces = (() => {
  const { mk, lg, rg, P, shape, hatch, edge, GOLD, goldH, scroll, mir } = Art, INK = '#2a0710', CX = 230;
  // c: Maske hell/mittel/dunkel, acc: Schmuckfarbe
  const F = [
    { c: ['#f0fff2', '#b9ecc9', '#5fae8c'], acc: '#3f8f78', eye: 'zu', brow: 0, mouth: 'klein' },
    { c: ['#eafcff', '#8fdcec', '#3b93b4'], acc: '#1f6d8f', eye: 'froh', brow: 6, mouth: 'lachen' },
    { c: ['#ffffff', '#f6e9d8', '#bda394'], acc: '#c22740', eye: 'rund', brow: 4, mouth: 'laecheln' },
    { c: ['#fff6cf', '#f4cf6a', '#c1862b'], acc: '#7a4313', eye: 'skepsis', brow: 0, mouth: 'schief' },
    { c: ['#ffe6cf', '#f3a06a', '#b4502f'], acc: '#4b2a66', eye: 'halb', brow: -8, mouth: 'gerade' },
    { c: ['#ffd9cf', '#e8604a', '#931f2b'], acc: '#1a0d2c', eye: 'wut', brow: -18, mouth: 'boese' },
    { c: ['#ffd3d8', '#c4304a', '#5c0a22'], acc: '#f0c463', eye: 'wut', brow: -26, mouth: 'zaehne', crack: 1 },
    { c: ['#f0d9ff', '#9a58c8', '#3c1660'], acc: '#ff8a5c', eye: 'irr', brow: -26, mouth: 'grinsen' },
    { c: ['#d9e2ff', '#4a5aa8', '#131640'], acc: '#8fd8ff', eye: 'glut', brow: -30, mouth: 'schnabel' },
    { c: ['#ffd98a', '#5a2018', '#160408'], acc: '#ffb43c', eye: 'glut', brow: -36, mouth: 'schlund', crack: 1 }
  ];
  function hut(x) { shape(x, 'M36 150 Q62 74 160 54 Q190 6 230 6 Q270 6 300 54 Q398 74 424 150 Q350 128 296 160 Q230 196 164 160 Q110 128 36 150Z', lg(x, 0, 6, 0, 180, '#4b2a66', '#1a0d2c')); x.strokeStyle = '#8a4f17'; x.lineWidth = 13; const p = P('M40 146 Q110 124 164 158 Q230 194 296 158 Q350 124 420 146'); x.stroke(p); x.strokeStyle = '#f0c463'; x.lineWidth = 8; x.stroke(p); shape(x, 'M230 116 l20 24 -20 24 -20 -24z', '#ff5468', { line: '#f0c463', lw: 5 }); }
  function hinten(x, i, f) {
    if (i === 2) mir(x, CX, x => { for (const [X, Y, r] of [[84, 214, 42], [80, 294, 40], [98, 366, 32]]) { x.fillStyle = rg(x, X - 8, Y - 10, 3, r * 1.2, '#fff', '#ece2ea', '#a796ac'); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(90,70,100,.75)'; x.lineWidth = 6; x.beginPath(); for (let a = 0; a < 9; a += .2) { const q = r * .8 * (1 - a / 10); x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.stroke(); } });
    if (i === 6) for (const [a, l] of [[-.95, 205], [-.58, 222], [-.2, 218], [.2, 218], [.58, 222], [.95, 205]]) { x.save(); x.translate(CX, 230); x.rotate(a); shape(x, `M-20 -90 Q-52 ${-l * .72} 0 ${-l} Q52 ${-l * .72} 20 -90Z`, lg(x, 0, -l, 0, -90, '#ff8a7a', '#7a0d26'), { hatch: INK, gap: 12, ang: .9, a: .35 }); x.fillStyle = '#ffe19a'; x.beginPath(); x.ellipse(0, -l * .8, 11, 19, 0, 0, 7); x.fill(); x.restore(); }
    if (i === 7) for (const [d, c0, c1] of [[-1, '#ff8a5c', '#a8242f'], [1, '#59d0c4', '#0d4a55']]) { x.save(); x.translate(CX, 0); x.scale(d, 1); shape(x, 'M-4 170 Q30 40 130 34 Q206 40 204 158 Q180 98 134 110 Q112 124 118 200Z', lg(x, 0, 30, 200, 160, c0, c1), { hatch: INK, gap: 11, ang: .8, a: .3 }); x.fillStyle = GOLD(x, 150, 190); x.beginPath(); x.arc(202, 170, 21, 0, 7); x.fill(); x.fillStyle = INK; x.fillRect(188, 174, 28, 6); x.restore(); }
    if (i === 8) { shape(x, 'M40 470 Q30 60 230 24 Q430 60 420 470 Q330 440 230 452 Q130 440 40 470Z', lg(x, 40, 0, 420, 0, '#0b0d26', '#232a5e', '#0b0d26'), { hatch: '#8fa4ff', gap: 15, ang: 1.3, a: .2 }); }
    if (i === 9) for (let j = 0; j < 18; j++) { const a = j / 18 * 6.2832, L = j % 2 ? 186 : 226; x.save(); x.translate(CX, 242); x.rotate(a); shape(x, `M-27 -120 C-44 ${-L * .72} 22 ${-L * .76} 0 ${-L} C44 ${-L * .72} 6 ${-L * .66} 27 -120Z`, lg(x, 0, -L, 0, -110, '#fff0a8', '#ff9a2c', '#b3142c')); x.restore(); }
  }
  // teil: 'hinten' nur Haare/Federn/Strahlen, 'vorn' die Maske; zu = Augen geschlossen bzw. bei 9 und 10 aufglühend
  function maske(i, teil, zu) {
    const f = zu && i > 0 && i < 8 ? { ...F[i], eye: 'lid' } : F[i], x = mk(460, 480), dark = i >= 8; if (teil !== 'vorn') hinten(x, i, f); if (teil === 'hinten') return edge(x, 7).canvas;
    x.save(); x.translate(60, 60); const m = P('M60 90 Q64 34 170 30 Q276 34 280 90 Q292 180 262 256 Q226 330 170 344 Q114 330 78 256 Q48 180 60 90Z');
    x.save(); x.translate(170, 185); x.scale(1.2, 1.1); x.translate(-170, -185);
    shape(x, m, lg(x, 60, 30, 290, 330, ...f.c)); hatch(x, m, dark ? '#fff' : INK, { gap: 9, ang: 1.1, a: dark ? .08 : .15, w: 1.8, bend: 30 }); x.save(); x.clip(m); x.fillStyle = 'rgba(30,0,20,.2)'; x.beginPath(); x.moveTo(228, 0); x.quadraticCurveTo(262, 200, 170, 350); x.lineTo(340, 350); x.lineTo(340, 0); x.fill(); x.restore(); x.strokeStyle = '#8a4f17'; x.lineWidth = 13; x.stroke(m); x.strokeStyle = '#f0c463'; x.lineWidth = 7; x.stroke(m);
    x.restore(); x.restore();
    const ink = dark ? '#ffe7b0' : INK; x.lineCap = 'round';
    // Stirnschmuck
    if (![4, 5].includes(i)) { scroll(x, CX - 42, 128, .52, 1, .2, i === 9 ? '#ffb43c' : f.acc); scroll(x, CX + 42, 128, .52, -1, -.2, i === 9 ? '#ffb43c' : f.acc); shape(x, `M${CX} 100 l16 20 -16 20 -16 -20z`, f.acc, { line: '#f0c463', lw: 5 }); }
    if (i < 4) for (const d of [-1, 1]) { x.fillStyle = 'rgba(230,60,80,.34)'; x.beginPath(); x.ellipse(CX + d * 98, 284, 31, 22, 0, 0, 7); x.fill(); }
    // Augen
    mir(x, CX, x => {
      const X = 158, Y = 218; x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 15;
      if (f.eye === 'zu') { x.beginPath(); x.arc(X, Y - 12, 32, .25, 2.9); x.stroke(); x.lineWidth = 8; for (const a of [.8, 1.57, 2.34]) { x.beginPath(); x.moveTo(X + Math.cos(a) * 34, Y - 12 + Math.sin(a) * 34); x.lineTo(X + Math.cos(a) * 50, Y - 12 + Math.sin(a) * 50); x.stroke(); } }
      else if (f.eye === 'lid') { x.lineWidth = 13; x.beginPath(); x.moveTo(X - 38, Y - 2); x.quadraticCurveTo(X, Y + 24, X + 38, Y - 2); x.stroke(); }
      else if (f.eye === 'froh') { x.beginPath(); x.arc(X, Y + 14, 33, 3.4, 6.02); x.stroke(); }
      else if (f.eye === 'rund' || f.eye === 'skepsis') { shape(x, `M${X - 40} ${Y} Q${X} ${Y - 46} ${X + 40} ${Y} Q${X} ${Y + 40} ${X - 40} ${Y}Z`, INK, { line: '#c9952f', lw: 8 }); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 8, Y - 9, 11, 0, 7); x.fill(); }
      else if (f.eye === 'halb') { shape(x, `M${X - 42} ${Y - 8} H${X + 42} Q${X + 26} ${Y + 32} ${X} ${Y + 32} Q${X - 28} ${Y + 32} ${X - 42} ${Y - 8}Z`, INK, { line: '#c9952f', lw: 7 }); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 8, Y + 6, 9, 0, 7); x.fill(); }
      else { const glow = f.eye === 'glut', k = f.eye === 'irr' ? 1.12 : 1; shape(x, `M${X - 46 * k} ${Y - 30} Q${X + 8} ${Y - 22} ${X + 46} ${Y + 14} Q${X + 6} ${Y + 34} ${X - 22} ${Y + 22} Q${X - 44} ${Y + 6} ${X - 46 * k} ${Y - 30}Z`, glow ? '#050208' : INK, { line: glow ? f.acc : '#c9952f', lw: 8 }); if (glow) { x.save(); x.shadowColor = i === 8 ? '#6fc8ff' : '#ff6a1c'; x.shadowBlur = 34; x.fillStyle = i === 8 ? '#dff6ff' : '#fff2b0'; for (let r = 0; r < (zu ? 5 : 2); r++) { x.beginPath(); x.ellipse(X + 2, Y + 2, zu ? 22 : 17, zu ? 15 : 11, .45, 0, 7); x.fill(); } x.restore(); } else { x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 6, Y + 3, f.eye === 'irr' ? 14 : 9, 0, 7); x.fill(); if (f.eye === 'irr') { x.fillStyle = '#ff5468'; x.beginPath(); x.arc(X + 8, Y + 4, 6, 0, 7); x.fill(); } } }
      if (f.eye !== 'skepsis' && f.eye !== 'zu') { x.strokeStyle = ink; x.lineWidth = i >= 5 ? 20 : 13; x.beginPath(); x.moveTo(X - 48, Y - 60 + f.brow); x.quadraticCurveTo(X, Y - 78 + (f.brow < 0 ? -f.brow * .4 : 0), X + 42, Y - 56 - f.brow * .9); x.stroke(); }
    });
    if (f.eye === 'skepsis') { x.strokeStyle = INK; x.lineWidth = 14; x.beginPath(); x.moveTo(112, 176); x.quadraticCurveTo(158, 164, 200, 178); x.stroke(); x.beginPath(); x.moveTo(262, 162); x.quadraticCurveTo(304, 116, 350, 152); x.stroke(); }
    // Nase
    if (f.mouth !== 'schnabel') { x.strokeStyle = ink; x.globalAlpha = .75; x.lineWidth = 8; x.beginPath(); x.moveTo(CX - 20, 292); x.quadraticCurveTo(CX, 312, CX + 20, 292); x.stroke(); x.globalAlpha = 1; }
    // Mund
    const M = 344; x.strokeStyle = ink; x.lineWidth = 14; const line = d => x.stroke(P(d)), lips = '#b3142c';
    if (f.mouth === 'klein') { line(`M${CX - 26} ${M - 6} Q${CX} ${M + 16} ${CX + 26} ${M - 6}`); }
    if (f.mouth === 'lachen') { shape(x, `M${CX - 72} ${M - 18} Q${CX} ${M + 8} ${CX + 72} ${M - 18} Q${CX + 48} ${M + 58} ${CX} ${M + 58} Q${CX - 48} ${M + 58} ${CX - 72} ${M - 18}Z`, '#5a0f1c', { line: INK, lw: 9 }); shape(x, `M${CX - 56} ${M - 6} Q${CX} ${M + 16} ${CX + 56} ${M - 6} L${CX + 46} ${M + 14} Q${CX} ${M + 32} ${CX - 46} ${M + 14}Z`, '#fffbe9'); }
    if (f.mouth === 'laecheln') { shape(x, `M${CX - 50} ${M - 6} Q${CX - 20} ${M - 22} ${CX} ${M - 12} Q${CX + 20} ${M - 22} ${CX + 50} ${M - 6} Q${CX} ${M + 42} ${CX - 50} ${M - 6}Z`, lips); x.lineWidth = 6; line(`M${CX - 56} ${M - 12} Q${CX} ${M + 18} ${CX + 56} ${M - 12}`); }
    if (f.mouth === 'schief') line(`M${CX - 44} ${M + 8} Q${CX + 6} ${M + 10} ${CX + 48} ${M - 16}`);
    if (f.mouth === 'gerade') { line(`M${CX - 48} ${M} H${CX + 48}`); x.lineWidth = 8; line(`M${CX - 16} ${M + 24} H${CX + 16}`); }
    if (f.mouth === 'boese') { line(`M${CX - 58} ${M + 20} Q${CX} ${M - 34} ${CX + 58} ${M + 20}`); x.lineWidth = 8; line(`M${CX - 20} ${M + 28} Q${CX} ${M + 18} ${CX + 20} ${M + 28}`); }
    if (f.mouth === 'zaehne') { shape(x, `M${CX - 74} ${M - 14} Q${CX} ${M - 38} ${CX + 74} ${M - 14} Q${CX + 66} ${M + 34} ${CX + 44} ${M + 38} Q${CX} ${M + 24} ${CX - 44} ${M + 38} Q${CX - 66} ${M + 34} ${CX - 74} ${M - 14}Z`, '#fff3d8', { line: INK, lw: 12 }); x.lineWidth = 7; line(`M${CX - 70} ${M + 6} Q${CX} ${M - 10} ${CX + 70} ${M + 6}`); for (const X of [-44, -15, 15, 44]) line(`M${CX + X} ${M - 24} V${M + 30}`); }
    if (f.mouth === 'grinsen') { shape(x, `M${CX - 98} ${M - 50} Q${CX - 60} ${M + 6} ${CX} ${M + 6} Q${CX + 60} ${M + 6} ${CX + 98} ${M - 50} Q${CX + 74} ${M + 54} ${CX} ${M + 56} Q${CX - 74} ${M + 54} ${CX - 98} ${M - 50}Z`, '#fff3d8', { line: INK, lw: 11 }); x.lineWidth = 6; for (const X of [-60, -36, -12, 12, 36, 60]) line(`M${CX + X} ${M + 2 - Math.abs(X) * .24} L${CX + X * .82} ${M + 52 - Math.abs(X) * .2}`); }
    if (f.mouth === 'schnabel') { shape(x, `M${CX - 62} 262 Q${CX} 226 ${CX + 62} 262 Q${CX + 52} 372 ${CX + 6} 468 Q${CX - 2} 474 ${CX - 8} 466 Q${CX - 52} 372 ${CX - 62} 262Z`, lg(x, CX - 62, 0, CX + 62, 0, '#f6ecd8', '#cdb594', '#6f5847'), { hatch: '#3a2418', gap: 11, ang: .1, bend: 18, a: .35, line: '#8a4f17', lw: 9 }); x.strokeStyle = '#5a3a1c'; x.lineWidth = 6; line(`M${CX} 262 V452`); x.fillStyle = '#f0c463'; for (const d of [-1, 1]) for (const Y of [286, 316]) { x.beginPath(); x.arc(CX + d * 38, Y, 7, 0, 7); x.fill(); } }
    if (f.mouth === 'schlund') { x.save(); x.shadowColor = '#ff5a14'; x.shadowBlur = 26; shape(x, `M${CX - 88} ${M - 30} L${CX - 54} ${M - 6} L${CX - 30} ${M - 30} L${CX} ${M - 4} L${CX + 30} ${M - 30} L${CX + 54} ${M - 6} L${CX + 88} ${M - 30} Q${CX + 70} ${M + 60} ${CX} ${M + 66} Q${CX - 70} ${M + 60} ${CX - 88} ${M - 30}Z`, lg(x, 0, M - 30, 0, M + 66, '#ff5a1c', '#ffd34a', '#fff6c0')); x.restore(); shape(x, `M${CX - 62} ${M + 44} L${CX - 40} ${M + 16} L${CX - 18} ${M + 58} L${CX} ${M + 24} L${CX + 18} ${M + 58} L${CX + 40} ${M + 16} L${CX + 62} ${M + 44} Q${CX} ${M + 82} ${CX - 62} ${M + 44}Z`, '#2a0710'); }
    if (f.crack) for (const d of i === 9 ? ['M296 84 L276 134 L304 168', 'M112 330 L146 308 L140 280', 'M340 300 L316 322 L322 350'] : ['M300 82 L276 130 L306 160 L290 190', 'M118 330 L150 306']) { x.strokeStyle = i === 9 ? '#ffb43c' : '#1a0610'; x.lineWidth = 8; x.lineCap = 'butt'; x.stroke(P(d)); }
    if (i === 0) { shape(x, 'M88 150 Q100 40 232 32 Q350 34 372 150 Q230 104 88 150Z', lg(x, 88, 30, 372, 150, '#6a7fd0', '#33408c'), { hatch: '#fff', gap: 16, ang: .5, a: .22 }); shape(x, 'M300 56 Q400 40 420 150 Q376 116 340 112Z', '#33408c'); x.fillStyle = '#fff6e0'; x.beginPath(); x.arc(420, 164, 24, 0, 7); x.fill(); shape(x, 'M80 146 Q230 92 380 146 Q388 172 372 176 Q230 126 88 176 Q72 170 80 146Z', '#fff6e0'); }
    if (i === 1) { for (let j = -4; j <= 4; j++) { x.fillStyle = j % 2 ? '#e6dcee' : '#fff'; x.strokeStyle = 'rgba(70,60,90,.55)'; x.lineWidth = 4; x.beginPath(); x.ellipse(CX + j * 36, 446 - Math.abs(j) * 9, 25, 30, j * -.12, 0, 7); x.fill(); x.stroke(); } }
    if (i === 3) { shape(x, `M330 306 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0`, INK); }
    if (i === 4 || i === 5) hut(x);
    return edge(x, 7).canvas;
  }
  const cache = {}, bild = (i, t, z) => cache[i + t + (z || '')] ??= maske(i - 1, t, z).toDataURL();
  return { url: i => bild(i, 'alles'), html: i => `<span class="ge g${i}">${[3, 7, 8, 9, 10].includes(i) ? `<img class="h" alt="" src="${bild(i, 'hinten')}">` : ''}<img alt="" src="${bild(i, 'vorn')}"><img class="z" alt="" src="${bild(i, 'vorn', 1)}"></span>`, maske };
})();
