// Bühne von Level 2: fünf Höllenbilder und die Puppe des Gefallenen.
{
  const S = Stage, T = Art.T, F = S.F, { tint, add, mul, clamp, lerp, sm, spr, pr, back, backdrop, pair, hz, limb } = S;
  const glutregen = (e, q, n, a = .8) => { for (let i = 0; i < n; i++) { const z = 1.7 + (i % 6) * .55, u = (i * .618 + q * (.05 + (i % 5) * .012)) % 1, X = ((i * .377) % 1 * 2 - 1) * hz(z) * 1.1 + Math.sin(q * .7 + i) * .09, Y = lerp(F, -S.hh * z * 1.1, u), s = .02 + (i % 4) * .008; spr(T.glow, X, Y, z, s * 2.4, s * 2.4, { c: add(1.6, .55, .12, a * e * Math.sin(u * 3.14)) }); } };
  const nebel = (e, q, c, a) => { for (let i = 0; i < 7; i++) { const z = 2 + (i % 4) * .8, X = (((i * .29 + q * .012 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * 2 - 1) * hz(z) * 1.5; spr(T.glow, X, F - .06, z, 3.2, .55, { c: tint(c[0], c[1], c[2], a * e) }); } };
  const flammen = (t, z, h, y, q, ph, k, e, c) => { const w = Math.max(2.5 * hz(z), 3.2); spr(t, Math.sin(q * 1.57 + ph) * .1, F + y + (1 - e) * 2.2, z, w * 1.12, h * (1 + k * .16 + .05 * Math.sin(q * 6.28 + ph)), { ay: 1, c, sh: .35 }); };
  Object.assign(S.SC, {
    friedhof(e, k, q) {
      backdrop(T.cBack, e, .74, tint(.92 + k * .08, .92, .95));
      return () => {
        const b = back(e), X1 = Math.max(hz(3.4) * .72, 1), X2 = Math.max(hz(2.3) * .92, .95), w = Math.sin(q * .785) * .012; nebel(e, q, [.62, .52, .6], .2);
        for (const [x, z] of [[-1.5, 4.2], [.1, 4.4], [1.6, 4.1]]) spr(T.cStone, x, F + .03 + (1 - b) * 2, z, .95, .78, { ay: 1, c: tint(.6, .56, .68), sh: .3, flip: x > 1 ? -1 : 1 });
        pair(T.cTree, X1 + (1 - b) * 3, F + .03, 3.4, 1.35, 2.6, { ay: 1, c: tint(.72, .66, .76), sh: .35, rot: w }); pair(T.cStone, Math.max(hz(2.5) * .7, .78) + (1 - b) * 3, F + .04, 2.5, .8, .66, { ay: 1, c: tint(.95, .9, .96), sh: .45 }); pair(T.cTree, X2 + .16 + (1 - b) * 3, F + .04, 2.25, 1.2, 2.32, { ay: 1, c: tint(1, .95, .98), sh: .45, rot: -w * 1.4 });
        const h = Math.max(0, Math.sin(q * 1.57)) * .02; spr(T.cRaven, -Math.max(hz(2.5) * .7, .78) - .16, F - .6 - h + (1 - b) * 3, 2.5, .2, .155, { ay: 1, sh: .3 }); spr(T.cRaven, Math.max(hz(3.4) * .5, .7), F - .55 - h * .7 + (1 - b) * 3, 3.6, .2, .155, { ay: 1, flip: -1, c: tint(.7, .65, .75) }); nebel(e, q * 1.3 + 9, [.75, .62, .68], .14);
      };
    },
    krypta(e, k, q) {
      backdrop(T.kBack, e, .8, tint(.85 + k * .2, .85 + k * .2, .82));
      return () => { const b = back(e); pair(T.kCol, Math.max(hz(3.6) * .7, 1.05) + (1 - b) * 3, F + .03, 3.6, .86, 2.46, { ay: 1, c: tint(.62, .68, .56), sh: .4 }); pair(T.kCol, Math.max(hz(2.3) * .9, .94) + (1 - b) * 3, F + .03, 2.3, .74, 2.12, { ay: 1, c: tint(1, 1, .9), c2: tint(.95, 1, .75), sh: .5 }); const sw = Math.sin(q * Math.PI * .5) * .09; for (const [x, z, s] of [[-.62, 3.4, .5], [.62, 3.4, .5], [-.44, 2.5, .46], [.44, 2.5, .46]]) { const X = Math.sign(x) * hz(z) * Math.abs(x) * 1.15; spr(T.kCage, X, -S.hh * z * 1.02 - (1 - b) * 2.4, z, s, s * 1.72, { ay: 0, rot: sw * (x > 0 ? 1 : -1), c: tint(.9, .9, .8), sh: .3 }); } nebel(e, q, [.5, .62, .24], .16); glutregen(e, q, 8, .4); };
    },
    hoelle(e, k, q, sn, t) {
      backdrop(T.hBack, e, .74, tint(.9 + k * .22, .85 + k * .15, .85));
      return () => { // Das Maul schnappt mit der Kick
        const b = back(e), auf = .1 + .16 * (1 - k) + Math.sin(q * 1.57) * .03, W = Math.max(4.1, Math.min(5.4, hz(4.6) * 1.2)), H = W * .643; spr(T.glow, 0, -.1, 4.8, W * .9, W * .7, { c: add(1.4, .5, .1, (.5 + k * .5) * e) }); flammen(T.hF2, 4.75, .95, .1, q, 0, k, b, WHITEISH); spr(T.hUp, 0, F - .2 - auf - (1 - b) * 4, 4.6, W, H, { ay: 1, c: tint(.95 + k * .1, .9, .9), sh: .4 }); spr(T.hLow, 0, F + .5 + (1 - b) * 3, 4.4, W * .98, W * .294, { ay: .72, c: tint(.95, .88, .88), sh: .4 });
        flammen(T.hF1, 3.6, .5, .14, q, 2, k, b, tint(1, .95, .9)); pair(T.hRock, Math.max(hz(2.3) * 1.02, .98) + (1 - b) * 2, F + .04, 2.3, .86, 1.98, { ay: 1, c: tint(1, .95, .95), sh: .5 }); glutregen(e, q, 34); };
    },
    abgrund(e, k, q) {
      backdrop(T.vBack, e, .7, tint(.95 + k * .1, .95, 1));
      return () => { const b = back(e), a = Math.sin(q * Math.PI * .5) * .34; spr(T.vPend, 0, -S.hh * 4.6 * 1.25 - (1 - b) * 4, 4.6, 1.05, 3.25, { ay: 0, rot: a, c: tint(.85, .8, .9), sh: .4 }); for (let i = 0; i < 7; i++) { const u = (i + .5) / 7 * 2 - 1, z = 2.7 + (i % 3) * .7; spr(T.vChain, u * hz(z) * 1.02, -S.hh * z * 1.15 - (1 - b) * 3, z, .15, (1.3 + (i * 5 % 4) * .32) * z * .42, { ay: 0, rot: Math.sin(q * .785 + i) * .03, c: tint(.85, .8, .92), sh: .2 }); } for (let i = -1; i <= 1; i++) spr(T.vCl, i * 2.3 + Math.sin(q * .13) * .25, F + .07 + (1 - b) * 2, 3.9, 2.7, .9, { ay: 1, c: tint(.8, .72, .88), sh: .4 }); pair(T.vCl, hz(2.4) * .98 + (1 - b) * 2, F + .06, 2.4, 1.45, .5, { ay: 1, c: tint(.95, .85, 1), sh: .4 }); spr(T.beam, 0, -1.4, 1.95, 1.4, 2.3, { ay: 0, c: add(.75, .35, .6, .26 * e) }); glutregen(e, q * .6, 14, .5); };
    },
    inferno(e, k, q) {
      backdrop(T.iBack, e, .72, tint(.9 + k * .2, .85 + k * .15, .85));
      return () => { const b = back(e), Y = -.72 - (1 - b) * 3.6, a = q * .2, s = 1 + k * .05; spr(T.glow, 0, Y, 5.2, 6.4 * s, 6.4 * s, { c: add(1.2, .4, .1, .55 * e) }); spr(T.iRay, 0, Y, 5, 4.5 * s, 4.5 * s, { rot: a, c: tint(.75, .6, .6), sh: .35 }); spr(T.iRay, 0, Y, 4.8, 3.7 * (1 + k * .12), 3.7 * (1 + k * .12), { rot: -a * 1.6 + .2, sh: .35 }); spr(T.iSun, 0, Y, 4.7, 1.95 * s, 1.95 * s, { rot: Math.sin(q * 1.57) * .05, sh: .4 }); pair(T.iCl, hz(3.9) * .7 + (1 - b) * 3, -S.hh * 3.9 * .8, 3.9, 2.1, .7, { rot: Math.PI, c: tint(.9, .8, .8), sh: .35 }); flammen(T.hF2, 4, .85, .1, q, 1, k, b, tint(.95, .85, .85)); flammen(T.hF1, 3.2, .6, .12, q, 3, k, b, WHITEISH); pair(T.hRock, Math.max(hz(2.3) * 1.06, 1) + (1 - b) * 2, F + .04, 2.3, .86, 1.98, { ay: 1, sh: .5 }); glutregen(e, q * 1.4, 46, 1); };
    }
  });
  const WHITEISH = tint(1.02, .98, .94), en = S.en, u = 1 / 800;
  // ---------- Der Gefallene ----------
  S.daemon = function (t, q, k, look) {
    const bn = Math.abs(Math.cos(q * Math.PI)) ** 6, B = S.enemyAt(t, q, bn), z = B.z, c = look.c, c2 = look.c2, rot = B.r, bow = en.bow, fall = en.broke >= 0 ? t - en.broke : -1, s1 = back(en.s1), s2 = back(en.s2), glow = (fall >= 0 ? Math.exp(-fall * 1.4) : 1) * (.55 + .45 * k + en.s1 * .3 + en.s2 * .4) * (.92 + .08 * Math.sin(t * 31));
    const loc = (x, y) => { const o = Math.cos(rot), n = Math.sin(rot); y *= B.sq; return [B.x + x * o - y * n, B.y + x * n + y * o]; };
    spr(T.glow, B.x, F - .015, z, 1.2, .22, { c: [0, 0, 0, .68] }); if (en.s1 > .1) spr(T.glow, B.x, F - .5, z + .2, 2, 2.4, { c: add(1, .22, .05, .3 * glow * en.s1) });
    // Flügel
    if (en.s2 > .02 || fall >= 0) { const fl = Math.sin(q * Math.PI) * .1 + k * .05, f = Math.max(0, fall); for (const m of [-1, 1]) { const p = loc(m * .08, -.93); spr(T.dWing, p[0] + m * f * .25, p[1] + f * f * .7, z + .12, 1.06 * s2, .955 * s2, { ax: .042, ay: .67, flip: m, rot: m * (fl - .06 + (1 - s2) * .9 + f * 1.1), c: mul(c, .95), sh: .4 }); } }
    { const N = 8, w = 900 * u * 1.02, h = 960 * u * B.sq; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const pt = (a, b) => { const X = (a / N - .5) * w, Y = -1.05 + b / N * h, f = (b / N) ** 1.6, p = loc(X * (1 + bn * .05 * f + en.s1 * .1 * f) + Math.sin(q * 1.9 + b * .7 + a * .5) * .05 * f - B.lean * .12 * f, Y + Math.sin(q * 2.6 + a * 1.4) * .022 * f + bow * .02); return pr(p[0], p[1], z + .08); }; const a = pt(i, j), b = pt(i + 1, j), d = pt(i + 1, j + 1), e = pt(i, j + 1); GL.quad4(T.dCape, [a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]], [i / N, j / N, (i + 1) / N, (j + 1) / N], mul(c, .85), mul(c, .85)); } }
    spr(T.dLegs, B.x * .4 + en.x * .6, F - .03, z, 480 * u, 520 * u * (1 - bn * .03), { ay: .97, c: c2, c2, sh: .4 });
    const Gm = [S.armGeo(0, t, q, B), S.armGeo(1, t, q, B)];
    const p = loc(0, -.62); spr(T.dTorso, p[0], p[1], z, 660 * u, 800 * u * B.sq * (1 - bow * .12), { rot, c, c2, sh: .4 }); spr(T.dCore, p[0], p[1], z, 660 * u, 800 * u * B.sq, { rot, c: add(1.5, 1.2, 1, glow) });
    for (const s of [0, 1]) { const g = Gm[s], m = s ? 1 : -1, l1 = .285, l2 = .325, dx = g.hd[0] - g.sh[0], dy = g.hd[1] - g.sh[1], D = Math.hypot(dx, dy), d = clamp(D, .06, l1 + l2 - .005), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ba = Math.atan2(dy, dx), kk = sm(g.r), e1 = ba + a * m, e2 = ba - a * m, el = [g.sh[0] + lerp(Math.cos(e1), Math.cos(e2), kk) * l1, g.sh[1] + lerp(Math.sin(e1), Math.sin(e2), kk) * l1], h2 = [g.sh[0] + dx / D * d, g.sh[1] + dy / D * d]; limb(T.dUp, g.sh, el, z, 170 * u, .106, .93, 0, c, m); limb(T.dLow, el, h2, z, 240 * u * (1 + g.r * .12), .095, .84, 0, c, -m); }
    // Kopf
    const tic = Math.max(0, Math.sin(t * 1.3 + Math.sin(t * .7) * 3) - .93) * 1.6, hr = rot * 1.6 + Math.sin(q * Math.PI * .5 + .4) * .03 + B.hit * en.hitS * .18 + (fall < 0 ? tic * Math.sin(t * 40) * .12 : 0) + bow * .06, n = loc(B.lean * .012, -1.05 + bow * .16), hs = 1 + bow * .08, co = Math.cos(hr), si = Math.sin(hr), hl = (x, y) => [n[0] + (x * co - y * si) * hs, n[1] + (x * si + y * co) * hs];
    let P = hl(0, -.17); spr(T.dWig, P[0], P[1], z, 460 * u * .98, 460 * u * .98, { rot: hr, c: mul(c, .95), sh: .4 }); const hh = (.13 + .2 * s1 + .13 * s2) * (fall >= 0 ? Math.max(0, 1 - fall * 1.5) : 1);
    if (hh > .01) for (const m of [-1, 1]) { const h = hl(m * .098, -.285); spr(T.dHorn, h[0], h[1], z, hh * .72, hh, { ax: .38, ay: .95, rot: hr + m * .5, flip: m, c, sh: .35 }); }
    P = hl(0, -.165); const mw = 340 * u * .92, mh = 370 * u * .92; spr(fall >= 0 ? T.dHuman : T.dFace, P[0], P[1], z, mw, mh, { rot: hr, c: fall >= 0 ? tint(1.05, 1.02, 1) : c, sh: .35 }); if (fall >= 0 && fall < 1) spr(T.dFace, P[0], P[1], z, mw, mh, { rot: hr, c: tint(1, 1, 1, 1 - fall) });
    const splitter = (tex, f, m) => spr(tex, P[0] + m * f * .4, P[1] - f * .45 + f * f * 1.8, z - .05, mw, mh, { rot: hr + m * f * 2.6, c, sh: .3 }); const f1 = t - en.t1, f2 = t - en.t2;
    if (fall < 0) { for (const d of [-1, 1]) { const e = hl(d * .065, -.17 - .008); spr(T.glow, e[0], e[1], z, .15, .1, { c: add(1.8, .6, .1, (d < 0 && en.s1 < .5 ? .25 : .8) * glow) }); if (en.s1 > .5) spr(T.flame, e[0], e[1], z, .035, .13 * (.8 + .3 * Math.sin(t * 23 + d) + k * .5), { ay: .82, rot: hr + d * .3, c: add(1.4, .5, .15, .5 * en.s2 + .15) }); } }
    if (en.s1 < .02) spr(T.dMask, P[0], P[1], z, mw, mh, { rot: hr, c, sh: .35 }); else { if (f1 >= 0 && f1 < 2) splitter(T.dMask, f1, 1); if (en.s2 < .02) spr(T.dHalf, P[0], P[1], z, mw, mh, { rot: hr, c, sh: .35 }); else if (f2 >= 0 && f2 < 2) splitter(T.dHalf, f2, -1); }
    return { G: Gm, B, head: hl(0, -.17), bn };
  };
  // Flammen entlang der Klingen
  S.klingenfeuer = function (t, E, k) { const a = en.s1 * (en.broke >= 0 ? Math.exp(-(t - en.broke) * 2) : 1); if (a < .05) return; for (const s of [0, 1]) { const g = E.G[s], K = S.S; for (let i = 0; i < 7; i++) { const f = .12 + i * .13, x = g.hp[0] + (g.tip[0] - g.hp[0]) * f, y = g.hp[1] + (g.tip[1] - g.hp[1]) * f, w = K * (.02 - i * .0012) * (1 + k * .5 + .3 * Math.sin(t * 27 + i * 2 + s)), fl = Math.sin(t * 19 + i * 1.7) * K * .006, h = K * (.03 + .02 * k) * (1 + .5 * Math.sin(t * 33 + i * 3)); S.px(T.flame, [x, y + w * .6], [x + fl, y - h - w], w, w, add(1.3, .7, .3, a * .55), add(1.3, .5, .2, a * .55)); } } };
  S.puppen.daemon = { malen: S.daemon, effekt: S.klingenfeuer, blade: 'dBlade', hilt: 'dHilt', z: 2.3, vorhang: -.475, farben: [[1, .45, .12], [.32, .26, .28], [1, .8, .4]] };
}
