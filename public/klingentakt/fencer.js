// Der Maskierte: Gliederpuppe aus Papier. Maße in Pixeln, 800 px = 1 Bühneneinheit.
(() => {
  const { mk, lg, rg, P, shape, hatch, edge, put, GOLD, goldH, scroll, mir, rr, seed } = Art;
  const INK = '#2a0710';
  const rivet = (x, X, Y) => { x.fillStyle = '#6b3a10'; x.beginPath(); x.arc(X, Y, 11, 0, 7); x.fill(); x.fillStyle = rg(x, X - 3, Y - 3, 1, 10, '#fff6cf', '#e0a63f', '#8a4f17'); x.beginPath(); x.arc(X, Y, 8.5, 0, 7); x.fill(); };
  function braid(x, d, w = 12) { const p = P(d); x.lineWidth = w; x.strokeStyle = '#8a4f17'; x.stroke(p); x.lineWidth = w * .62; x.strokeStyle = '#f0c463'; x.stroke(p); x.lineWidth = w * .3; x.strokeStyle = '#fff3c4'; x.setLineDash([2, w * .9]); x.stroke(p); x.setLineDash([]); }

  function cape() {
    const x = mk(900, 960), p = P('M330 30 Q450 -6 570 30 Q700 110 790 420 Q880 720 870 900 Q800 936 740 890 Q690 940 620 896 Q560 944 500 900 Q450 940 400 900 Q340 944 280 896 Q210 940 160 890 Q100 936 30 900 Q20 720 110 420 Q200 110 330 30Z');
    shape(x, p, lg(x, 0, 0, 900, 0, '#1d1030', '#3a1c4e', '#160b26', '#3a1c4e', '#1d1030'));
    x.save(); x.clip(p); for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1; x.strokeStyle = i % 2 ? 'rgba(6,2,14,.6)' : 'rgba(160,110,200,.28)'; x.lineWidth = 15; x.beginPath(); x.moveTo(450 + u * 100, 20); x.bezierCurveTo(450 + u * 200, 300, 450 + u * 370, 600, 450 + u * 440, 960); x.stroke(); } x.restore();
    braid(x, 'M870 900 Q800 936 740 890 Q690 940 620 896 Q560 944 500 900 Q450 940 400 900 Q340 944 280 896 Q210 940 160 890 Q100 936 30 900', 13); put('fCape', edge(x, 5));
  }
  function legs() {
    const x = mk(480, 520);
    mir(x, 240, x => {
      shape(x, 'M226 20 H120 Q92 120 116 214 L190 224 Q222 120 226 20Z', lg(x, 90, 0, 230, 0, '#6e0f24', '#b32338', '#5a0a1c'), { hatch: INK, gap: 8, ang: 1.4, a: .35 });
      shape(x, 'M118 204 L192 214 L188 238 L116 228Z', GOLD(x, 204, 238));
      shape(x, 'M120 228 L186 238 Q196 300 178 350 Q172 400 176 440 H128 Q132 390 118 340 Q104 290 120 228Z', lg(x, 110, 0, 190, 0, '#fffaf0', '#f0e3d0', '#a99384'), { hatch: '#6b5148', gap: 7, ang: 0, bend: 8, a: .28 });
      shape(x, 'M182 436 Q190 470 170 486 Q110 500 62 492 Q56 470 96 458 Q124 448 126 432Z', lg(x, 60, 0, 190, 0, '#3a2230', '#17090f')); shape(x, 'M150 478 H184 V504 H156Z', '#d8232f'); shape(x, 'M112 440 h46 v26 h-46z', goldH(x, 112, 158), { line: INK, lw: 2 }); shape(x, 'M124 447 h22 v12 h-22z', '#17090f');
    }); put('fLegs', edge(x, 4));
  }
  function torso() {
    const x = mk(660, 800);
    // Weste
    shape(x, 'M250 60 H410 L430 560 Q330 610 230 560Z', lg(x, 230, 0, 430, 0, '#e9d3a8', '#fff7e2', '#d8bd8c')); x.strokeStyle = 'rgba(190,130,40,.8)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { x.beginPath(); x.arc(330 + d * 46, 130 + i * 48, 15, d > 0 ? .4 : Math.PI - .4, d > 0 ? 4.4 : Math.PI - 4.4, d < 0); x.stroke(); }
    for (let i = 0; i < 9; i++) { x.fillStyle = '#8a4f17'; x.beginPath(); x.arc(330, 190 + i * 40, 9.5, 0, 7); x.fill(); x.fillStyle = '#ffe9a6'; x.beginPath(); x.arc(328, 188 + i * 40, 6, 0, 7); x.fill(); }
    // Rock
    mir(x, 330, x => {
      const c = P('M282 44 Q190 40 118 84 Q92 120 112 210 Q146 320 150 400 Q90 560 26 720 Q90 780 190 768 Q262 740 276 640 Q292 420 268 250 Q262 130 282 44Z');
      shape(x, c, lg(x, 30, 0, 290, 0, '#7a0d26', '#c22740', '#e8455a', '#9c1730')); hatch(x, c, INK, { gap: 9, ang: 1.25, a: .3, w: 1.8 });
      x.save(); x.clip(c); x.fillStyle = lg(x, 0, 380, 0, 780, 'rgba(60,0,20,0)', 'rgba(50,0,24,.55)'); x.fillRect(0, 380, 660, 420); x.strokeStyle = 'rgba(40,0,14,.55)'; x.lineWidth = 9; for (const [a, b] of [[176, 84], [204, 150], [232, 214]]) { x.beginPath(); x.moveTo(a, 410); x.quadraticCurveTo(a - 10, 600, b, 790); x.stroke(); } x.restore();
      braid(x, 'M282 50 Q262 130 268 250 Q292 420 276 640 Q262 736 190 764 Q92 776 32 722', 17); scroll(x, 222, 690, .6, 1, -.5, '#f0c463'); scroll(x, 214, 170, .5, 1, 1.1, '#f0c463'); scroll(x, 236, 520, .5, 1, 1.4, '#f0c463');
      for (let i = 0; i < 6; i++) { x.fillStyle = '#ffe9a6'; x.beginPath(); x.arc(244 + Math.sin(i) * 3, 260 + i * 46, 8, 0, 7); x.fill(); x.fillStyle = '#8a4f17'; x.beginPath(); x.arc(245 + Math.sin(i) * 3, 262 + i * 46, 4, 0, 7); x.fill(); }
      shape(x, 'M74 92 Q120 40 196 52 Q200 92 150 106 Q100 120 74 92Z', GOLD(x, 48, 116), { line: INK, lw: 2.5 }); for (let i = 0; i < 7; i++) { x.strokeStyle = i % 2 ? '#f0c463' : '#b87a28'; x.lineWidth = 7; x.beginPath(); x.moveTo(80 + i * 11, 98 + i * 1.5); x.lineTo(74 + i * 11, 140 + (i % 3) * 5); x.stroke(); }
    });
    // Jabot
    for (let i = 5; i >= 0; i--) { const w = 34 + i * 12, y = 46 + i * 33; const p = new Path2D(); p.moveTo(330, y - 14); for (let j = 0; j <= 6; j++) { const u = j / 6 * 2 - 1; p.quadraticCurveTo(330 + (u - .16) * w * 1.1, y + 60 - Math.abs(u) * 14, 330 + u * w, y + 38 - Math.abs(u) * 16); } p.closePath(); shape(x, p, lg(x, 330 - w, 0, 330 + w, 0, '#d9cfe0', '#ffffff', '#cbbfd2'), { line: 'rgba(90,60,90,.6)', lw: 2 }); }
    shape(x, 'M286 20 Q330 40 374 20 L378 56 Q330 78 282 56Z', '#fffdf6', { line: 'rgba(90,60,90,.6)', lw: 2 }); put('fTorso', edge(x, 5));
  }
  function arms() {
    let x = mk(170, 340); shape(x, 'M52 24 Q85 4 118 24 Q146 90 134 200 Q130 280 112 316 Q85 334 58 316 Q40 280 36 200 Q24 90 52 24Z', lg(x, 30, 0, 140, 0, '#8c1029', '#e0405a', '#7a0d26'), { hatch: INK, gap: 9, ang: .3, bend: 14, a: .32 }); braid(x, 'M40 214 Q85 232 132 214', 12); rivet(x, 85, 36); put('fUp', edge(x, 4));
    x = mk(240, 380); shape(x, 'M84 20 Q120 4 156 20 Q172 90 164 170 H76 Q68 90 84 20Z', lg(x, 70, 0, 170, 0, '#8c1029', '#e0405a', '#7a0d26'), { hatch: INK, gap: 9, ang: .3, bend: 14, a: .32 });
    for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#e6dcee' : '#fff'; x.strokeStyle = 'rgba(90,60,90,.55)'; x.lineWidth = 2; x.beginPath(); x.ellipse(66 + i * 18, 258 + Math.sin(i * 1.05) * 9, 17, 34, (i - 3) * -.12, 0, 7); x.fill(); x.stroke(); }
    shape(x, 'M44 130 Q120 158 196 130 L212 226 Q120 262 28 226Z', lg(x, 28, 0, 212, 0, '#5a0a1c', '#a81c34', '#4a0818')); braid(x, 'M46 134 Q120 162 194 134', 13); braid(x, 'M32 222 Q120 256 208 222', 13); for (const X of [74, 120, 166]) { x.fillStyle = '#ffe9a6'; x.beginPath(); x.arc(X, 190, 9, 0, 7); x.fill(); }
    shape(x, 'M88 276 Q120 262 152 276 Q170 310 158 346 Q140 370 112 366 Q84 358 82 326Z', lg(x, 80, 0, 160, 0, '#fff8e8', '#d8c3a4', '#8a705a'), { line: INK, lw: 2 }); x.strokeStyle = 'rgba(60,30,20,.7)'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(90, 310 + i * 13); x.lineTo(126, 306 + i * 14); x.stroke(); } rivet(x, 120, 36); put('fLow', edge(x, 4));
    // Degenkorb und Klinge, Griffmitte bei (120,250), Klinge nach oben
    x = mk(240, 330); x.lineWidth = 11; const g = GOLD(x, 100, 300); shape(x, 'M108 180 h24 v120 h-24z', lg(x, 108, 0, 132, 0, '#1b1020', '#5b4468', '#1b1020')); shape(x, 'M120 292 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0', g, { line: INK, lw: 2 }); x.strokeStyle = g; x.beginPath(); x.moveTo(20, 176); x.quadraticCurveTo(70, 200, 120, 182); x.quadraticCurveTo(170, 164, 220, 190); x.stroke(); x.beginPath(); x.moveTo(206, 184); x.bezierCurveTo(236, 240, 190, 290, 138, 292); x.stroke(); shape(x, 'M44 168 Q120 80 196 168 Q160 212 120 212 Q80 212 44 168Z', g, { line: '#4a260b', lw: 3 }); x.strokeStyle = 'rgba(74,38,11,.7)'; x.lineWidth = 3; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(120 + i * 6, 208); x.quadraticCurveTo(120 + i * 22, 160, 120 + i * 14, 128); x.stroke(); } shape(x, 'M112 60 h16 v70 h-16z', '#dfe8f2'); put('hilt', edge(x, 3));
    x = mk(64, 512); x.fillStyle = '#eef6ff'; x.beginPath(); x.moveTo(32, 0); x.lineTo(43, 44); x.lineTo(47, 512); x.lineTo(17, 512); x.lineTo(21, 44); x.fill(); x.fillStyle = '#7f93ad'; x.beginPath(); x.moveTo(32, 0); x.lineTo(43, 44); x.lineTo(47, 512); x.lineTo(33, 512); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(29, 60, 4, 452); put('blade', x);
  }
  function mask(x, gold) {
    const f = P('M60 90 Q64 34 170 30 Q276 34 280 90 Q292 180 262 256 Q226 330 170 344 Q114 330 78 256 Q48 180 60 90Z');
    shape(x, f, gold ? lg(x, 60, 0, 280, 60, '#fff0b0', '#f0b840', '#9a5a18') : lg(x, 50, 0, 290, 60, '#ffffff', '#fff8ec', '#d9c7c0', '#a58f94')); hatch(x, f, gold ? '#6b3208' : '#7d6670', { gap: 8, ang: 1.1, a: .16, w: 1.6, bend: 30 });
    x.save(); x.clip(f); x.fillStyle = gold ? 'rgba(120,50,0,.35)' : 'rgba(120,90,110,.28)'; x.beginPath(); x.moveTo(184, 110); x.quadraticCurveTo(206, 210, 200, 226); x.quadraticCurveTo(184, 238, 170, 232); x.lineTo(172, 120); x.fill(); x.fillRect(236, 0, 60, 400); x.restore();
    mir(x, 170, x => {
      if (!gold) { shape(x, 'M62 92 Q66 50 168 44 V100 Q150 100 146 124 Q104 96 74 128 Q60 112 62 92Z', lg(x, 60, 40, 170, 130, '#c22740', '#7a0d26')); braid(x, 'M168 100 Q150 102 146 126 Q104 96 74 130', 8); scroll(x, 116, 82, .34, 1, .2, '#ffe19a'); }
      shape(x, gold ? 'M84 156 Q112 122 146 156 Q112 146 84 156Z' : 'M82 150 Q110 122 148 152 Q124 176 98 170 Q84 164 82 150Z', '#14060d'); x.strokeStyle = gold ? '#7a3a0c' : '#c9952f'; x.lineWidth = 5; x.stroke(P(gold ? 'M84 156 Q112 122 146 156' : 'M78 150 Q110 114 152 152 Q124 184 96 176 Q80 168 78 150Z'));
      x.fillStyle = 'rgba(224,60,80,.35)'; x.beginPath(); x.ellipse(100, 218, 24, 16, 0, 0, 7); x.fill();
    });
    x.strokeStyle = gold ? '#7a3a0c' : 'rgba(90,60,70,.75)'; x.lineWidth = 4; x.beginPath(); x.moveTo(152, 226); x.quadraticCurveTo(170, 244, 188, 226); x.stroke();
    if (gold) { shape(x, 'M112 256 Q170 288 228 256 Q206 316 170 318 Q134 316 112 256Z', '#5a0f1c', { line: '#7a3a0c', lw: 4 }); shape(x, 'M122 266 Q170 290 218 266 L212 278 Q170 298 128 278Z', '#fffbe9'); }
    else { shape(x, 'M136 276 Q156 262 170 270 Q184 262 204 276 Q186 304 170 304 Q154 304 136 276Z', '#b3142c'); x.strokeStyle = '#4a0614'; x.lineWidth = 3; x.beginPath(); x.moveTo(136, 276); x.quadraticCurveTo(170, 288, 204, 276); x.stroke(); shape(x, 'M212 232 q10 0 10 10 q0 10 -10 10 q-10 0 -10 -10 q0 -10 10 -10z', '#14060d'); }
  }
  function head() {
    let x = mk(460, 460); mir(x, 230, x => { for (const [X, Y, r] of [[82, 250, 50], [78, 336, 46], [96, 408, 36]]) { shape(x, `M${X - r} ${Y} a${r} ${r * .86} 0 1 0 ${r * 2} 0 a${r} ${r * .86} 0 1 0 ${-r * 2} 0`, rg(x, X - 10, Y - 12, 3, r * 1.2, '#ffffff', '#ece2ea', '#a796ac'), { line: 'rgba(80,60,90,.6)', lw: 2.5 }); x.strokeStyle = 'rgba(90,70,100,.65)'; x.lineWidth = 3; x.beginPath(); for (let a = 0; a < 11; a += .2) { const q = r * .86 * (1 - a / 12); x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q * .84); } x.stroke(); } }); shape(x, 'M96 230 Q90 80 230 70 Q370 80 364 230 Q360 330 300 380 H160 Q100 330 96 230Z', lg(x, 90, 0, 370, 0, '#cfc2d2', '#fff', '#b7a7bc')); put('fWig', edge(x, 4));
    x = mk(340, 370); mask(x, false); put('fMask', edge(x, 4)); x = mk(340, 370); mask(x, true); put('fGold', edge(x, 4, '#fff3cf'));
    for (const [k, ps] of [['crack1', ['M176 40 L160 84 L182 112 L158 150', 'M182 112 L214 128']], ['crack2', ['M176 40 L160 84 L182 112 L158 150 L176 200 L148 240 L166 288', 'M182 112 L236 140 L270 118', 'M176 200 L222 214 L262 252', 'M158 150 L108 190 L70 178']], ['crack3', ['M176 34 L160 84 L182 112 L158 150 L176 200 L148 240 L166 288 L156 338', 'M182 112 L236 140 L282 112', 'M176 200 L222 214 L272 262 L226 300', 'M158 150 L108 190 L56 170', 'M148 240 L104 262 L84 246', 'M108 190 L100 230 L72 236', 'M236 140 L242 186 L222 214']]]) { x = mk(340, 370); for (const d of ps) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3; x.save(); x.translate(2.5, 2); x.stroke(P(d)); x.restore(); x.strokeStyle = '#1a0610'; x.lineWidth = 5.5; x.stroke(P(d)); } put(k, x); }
    // Dreispitz
    x = mk(640, 300); const h = P('M30 210 Q60 120 200 90 Q240 20 320 20 Q400 20 440 90 Q580 120 610 210 Q520 176 430 226 Q320 292 210 226 Q120 176 30 210Z'); shape(x, h, lg(x, 0, 20, 0, 280, '#4b2a66', '#1a0d2c', '#0e0618')); hatch(x, h, '#a884cf', { gap: 11, ang: .1, bend: 40, a: .25 }); shape(x, 'M30 210 Q120 176 210 226 Q320 292 430 226 Q520 176 610 210 Q560 190 500 150 Q410 150 320 214 Q230 150 140 150 Q80 190 30 210Z', lg(x, 0, 150, 0, 280, '#3a1c56', '#150a24')); braid(x, 'M34 206 Q84 188 140 150 Q230 150 320 214 Q410 150 500 150 Q556 188 606 206', 14); shape(x, 'M320 128 q26 0 26 28 q0 28 -26 28 q-26 0 -26 -28 q0 -28 26 -28z', GOLD(x, 128, 184), { line: INK, lw: 2 }); x.fillStyle = '#ff5468'; x.beginPath(); x.arc(320, 156, 12, 0, 7); x.fill(); put('fHat', edge(x, 4));
    x = mk(420, 300); seed(12); const sp = t => [30 + 350 * t, 270 - 250 * Math.sin(t * 1.9)]; for (let i = 0; i < 46; i++) { const t = i / 45, [X, Y] = sp(t), l = 34 + 48 * Math.sin(t * 3); for (const d of [-1, 1]) { x.strokeStyle = i % 3 ? '#ffffff' : '#ffd9de'; x.lineWidth = 9; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 20, Y + d * l * .6, X + 36 + rr(-6, 6), Y + d * l + 14); x.stroke(); } } x.strokeStyle = '#c9a0a8'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i < 30; i++) { const [X, Y] = sp(i / 29); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); put('fPlume', edge(x, 3, '#e8a9b4'));
  }
  function hand() { // eigene Hand mit Degen, Griff unten
    const x = mk(420, 460); shape(x, 'M120 460 Q128 380 150 336 H270 Q292 380 300 460Z', lg(x, 120, 0, 300, 0, '#0d3f4a', '#2b8f93', '#0d3f4a'), { hatch: '#04202a', gap: 9, ang: .2, bend: 12, a: .35 });
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#e6dcee' : '#fff'; x.strokeStyle = 'rgba(70,60,90,.55)'; x.lineWidth = 2; x.beginPath(); x.ellipse(130 + i * 20, 344 + Math.sin(i * .8) * 10, 20, 40, (i - 4) * -.1, 0, 7); x.fill(); x.stroke(); }
    shape(x, 'M160 320 Q150 250 176 226 H244 Q276 250 262 320 Q210 344 160 320Z', lg(x, 150, 0, 270, 0, '#fff8e8', '#dcc8a8', '#8a705a'), { line: '#2a1510', lw: 2.5 }); x.strokeStyle = 'rgba(60,30,20,.7)'; x.lineWidth = 3.5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(168, 252 + i * 24); x.quadraticCurveTo(210, 262 + i * 24, 252, 250 + i * 24); x.stroke(); }
    const g = GOLD(x, 60, 330); x.strokeStyle = g; x.lineWidth = 15; x.beginPath(); x.moveTo(40, 196); x.quadraticCurveTo(130, 230, 210, 200); x.quadraticCurveTo(290, 172, 382, 206); x.stroke(); x.beginPath(); x.moveTo(346, 198); x.bezierCurveTo(376, 270, 330, 330, 262, 330); x.stroke();
    shape(x, 'M84 196 Q210 40 336 196 Q280 250 210 250 Q140 250 84 196Z', g, { line: '#4a260b', lw: 3.5 }); for (let i = -4; i <= 4; i++) { x.strokeStyle = 'rgba(74,38,11,.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(210 + i * 8, 246); x.quadraticCurveTo(210 + i * 32, 180, 210 + i * 16, 122); x.stroke(); } scroll(x, 160, 196, .42, 1, .2, '#fff0b8'); scroll(x, 260, 196, .42, -1, -.2, '#fff0b8'); shape(x, 'M199 40 h22 v84 h-22z', '#dfe8f2'); put('myHand', edge(x, 3));
  }
  Art.parts.push(cape, legs, torso, arms, head, hand);
})();
