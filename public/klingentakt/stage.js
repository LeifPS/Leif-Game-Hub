// Bühne: Kamera, Kulissenwechsel, Boden, Vorhang, Gegner-Puppe, eigene Klinge, Teilchen.
const Stage = (() => {
  const T = Art.T, F = .62, ZE = 2.06, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const back = t => { t = clamp(t); const c = 1.45; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const cam = { x: 0, y: 0, z: 0, roll: 0 }; let W, H, S, cx, cy, hw, hh, L = { gx: .2, gy: .28 };
  let cr = 1, sr = 0;
  function layout(w, h) {
    W = w; H = h; S = Math.min(H, W * 1.5); hw = W / 2 / S; hh = H / 2 / S; cx = W / 2; cy = H / 2 + (hh - .5) * .35 * S;
    L.gx = Math.min(.21, hw * .62); L.gy = .27; const bx = Math.min(.47, hw * .93);
    // Bahn als Bezier mit Bogenlängen-Tabelle
    const P0 = [L.gx * .55, -.33], P1 = [bx * 1.12, -.36], P2 = [bx * 1.12, .06], P3 = [L.gx, L.gy]; const raw = []; let len = [0];
    for (let i = 0; i <= 120; i++) { const t = i / 120, u = 1 - t; raw.push([0, 1].map(k => u * u * u * P0[k] + 3 * u * u * t * P1[k] + 3 * u * t * t * P2[k] + t * t * t * P3[k])); if (i) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); }
    L.pts = []; let j = 0; for (let i = 0; i <= 80; i++) { const q = len[120] * i / 80; while (j < 119 && len[j + 1] < q) j++; const f = (q - len[j]) / (len[j + 1] - len[j] || 1); L.pts.push([lerp(raw[j][0], raw[j + 1][0], f), lerp(raw[j][1], raw[j + 1][1], f)]); }
    const a = L.pts[78], b = L.pts[80], d = Math.hypot(b[0] - a[0], b[1] - a[1]); L.len = len[120]; L.end = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  }
  function lane(side, s) { // Punkt und Richtung auf der Bahn, s=1 ist der Paradepunkt
    const m = side ? 1 : -1; let x, y, dx, dy;
    if (s >= 1) { dx = L.end[0]; dy = L.end[1]; x = L.gx + dx * (s - 1) * L.len; y = L.gy + dy * (s - 1) * L.len; }
    else { const q = clamp(s) * 80, i = Math.min(79, q | 0), f = q - i, a = L.pts[i], b = L.pts[i + 1]; x = lerp(a[0], b[0], f); y = lerp(a[1], b[1], f); dx = b[0] - a[0]; dy = b[1] - a[1]; }
    return [x * m, y, dx * m, dy];
  }
  function pr(x, y, z) { const k = S / (z - cam.z), X = (x - cam.x) * k, Y = (y - cam.y) * k; return [cx + X * cr - Y * sr, cy + X * sr + Y * cr]; }
  const WHITE = [1, 1, 1, 1], tint = (r, g, b, a = 1) => [r * a, g * a, b * a, a], add = (r, g, b, a = 1) => [r * a, g * a, b * a, 0], mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3]];
  const buf = new Float32Array(8), UV = [0, 0, 1, 1];
  // Sprite in der Ebene z; (ax,ay) Ankerpunkt 0..1
  function spr(t, x, y, z, w, h, { rot = 0, ax = .5, ay = .5, c = WHITE, c2, flip = 1, sh = 0, uv = UV, lod = 4.6 } = {}) {
    const co = Math.cos(rot), si = Math.sin(rot);
    const go = (ox, oy, col, col2, l) => { let i = 0; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const X = (u - ax) * w * flip, Y = (v - ay) * h; const p = pr(x + ox + X * co - Y * si, y + oy + X * si + Y * co, z); buf[i++] = p[0]; buf[i++] = p[1]; } GL.quad4(t, buf, uv, col, col2, l); };
    if (sh) go(.035 * z * .6, .04 * z * .6, [0, 0, .02, sh], [0, 0, .02, sh], lod);
    go(0, 0, c, c2 || c, 0);
  }
  const px = (t, a, b, w0, w1, c0, c1, uv = UV) => { // Band von a nach b in Pixeln, Breite w0→w1
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    buf[0] = b[0] + nx * w1; buf[1] = b[1] + ny * w1; buf[2] = b[0] - nx * w1; buf[3] = b[1] - ny * w1; buf[4] = a[0] - nx * w0; buf[5] = a[1] - ny * w0; buf[6] = a[0] + nx * w0; buf[7] = a[1] + ny * w0; GL.quad4(t, buf, uv, c1, c0);
  };
  // Länge des Bandes quer weich (soft-Textur ist in v weich, darum u/v getauscht über dünne Streifen)
  function thread(pts, w, col) { // gemeinsame Normalen, damit keine Nähte entstehen
    const n = pts.length - 1, N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [-dy / d * w, dx / d * w]; });
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], m = N[i], k = N[i + 1]; softQ([a[0] + m[0], a[1] + m[1], a[0] - m[0], a[1] - m[1], b[0] - k[0], b[1] - k[1], b[0] + k[0], b[1] + k[1]], col(i / n), col((i + 1) / n)); }
  }
  let softV; function softQ(q, ca, cb) { softV = softV || T.softV; buf.set(q); GL.quad4(softV, buf, UV, ca, cb); }

  // ---------- Kulissen ----------
  const hz = z => hw * z;
  function backdrop(t, e, hor, L_) { if (Stage.piecesOnly) return; const z = 6, w = Math.max(2.12 * hz(z), 2.12 * hh * z * 1.5, (hh * z + F) / hor * 1.5 * 1.04), h = w / 1.5; spr(t, 0, F - hor * h - (1 - e) * (hh * 2.4 * z), z, w, h, { ay: 0, c: L_, c2: L_ }); }
  const pair = (t, x, y, z, w, h, o) => { spr(t, -x, y, z, w, h, o); spr(t, x, y, z, w, h, { ...o, flip: -1, rot: -(o.rot || 0) }); };
  const SC = {
    garten(e, k, q) {
      const l = tint(.95 + k * .1, 1, 1); backdrop(T.gBack, e, .73, l);
      return () => {
        for (let i = -2; i <= 2; i++) spr(T.gHedge, i * 3.0, F + .05 + (1 - back(e)) * 3, 4.6, 3.05, 1.17, { ay: 1, c: tint(.62, .74, .8), c2: tint(.4, .5, .55), sh: .3 });
        const f = back(e * 1.1 - .1); spr(T.gFount, 0, F + .04 + (1 - f) * 2.5, 3.5, 1.5, .9, { ay: 1, c: tint(.85, .92, .95), sh: .35 });
        for (let i = 0; i < 22; i++) { const a = (q * .23 + i / 22) % 1, d = i % 2 ? 1 : -1, X = d * a * (.34 + (i % 5) * .05), Y = F - .84 - Math.sin(a * Math.PI) * .22 + a * a * .5; spr(T.glow, X, Y + (1 - f) * 2.5, 3.5, .05, .07, { c: add(.6, .95, 1, .7 * (1 - a) * f) }); }
        const b = back(e), w = Math.abs(Math.sin(q * Math.PI)) * .012; const X1 = Math.max(hz(3) * .74, .95), X2 = Math.max(hz(2.2) * .84, .9);
        pair(T.gTopB, X1 + (1 - b) * 3, F + .02, 3, .72, 1.71 * (1 + w), { ay: 1, c: tint(.72, .85, .9), c2: tint(.55, .65, .7), sh: .4, rot: Math.sin(q * Math.PI * .5) * .012 });
        pair(T.gTopA, X2 + (1 - b) * 3, F + .02, 2.2, .66, 1.57 * (1 + w * 1.6), { ay: 1, c: tint(1, 1.02, 1), c2: tint(1.05, .95, .8), sh: .45, rot: -Math.sin(q * Math.PI * .5) * .018 });
        stars(e, q, k, 7);
      };
    },
    palast(e, k, q) {
      backdrop(T.pBack, e, .82, tint(.86 + k * .12, .84 + k * .1, .84 + k * .1));
      return () => {
        const b = back(e), X1 = Math.max(hz(3.6) * .7, 1.05), X2 = Math.max(hz(2.3) * .86, .92);
        pair(T.pCol, X1 + (1 - b) * 3.4, F + .03, 3.6, 1.02, 2.55, { ay: 1, c: tint(.7, .62, .66), sh: .4 });
        pair(T.pCol, X2 + (1 - b) * 3, F + .03, 2.3, .9, 2.25, { ay: 1, c: tint(1, .96, .94), c2: tint(1.08, .92, .8), sh: .5 });
        const sw = Math.sin(q * Math.PI * .5) * .1; for (const [x, y, z, s] of [[-.5, -1.6, 3.8, .9], [.5, -1.6, 3.8, .9], [-.98, -1.05, 2.6, .8], [.98, -1.05, 2.6, .8]]) {
          const X = Math.sign(x) * Math.min(Math.abs(x) * 1.25, hz(z) * .66), Y = Math.min(y, -hh * z * .96) + (1 - b) * -2.4, r = sw * (x > 0 ? 1 : -1) * (z > 3 ? .7 : 1); spr(T.pLamp, X, Y, z, s, s * .875, { ay: 0, rot: r, c: tint(z > 3 ? .8 : 1.05, z > 3 ? .72 : 1, z > 3 ? .66 : .95), sh: .25 });
          for (let i = 0; i < T.candles.length; i++) { const [u, v] = T.candles[i], ax = (u - .5) * s, ay = v * s * .875, co = Math.cos(r), si = Math.sin(r), fx = X + ax * co - ay * si, fy = Y + ax * si + ay * co, fl = .85 + .15 * Math.sin(q * 23 + i * 2.1 + x * 9) + k * .35; spr(T.flame, fx, fy - .012, z, .04 * s, .1 * s * fl, { ay: .8, c: add(1.5, 1.2, .8, e) }); spr(T.glow, fx, fy - .03, z, .5 * s * fl, .5 * s * fl, { c: add(1, .55, .2, .2 * e) }); }
        }
      };
    },
    sturm(e, k, q, sn, t) {
      backdrop(T.sBack, e, .7, tint(.8 + sn * .55, .8 + sn * .55, .85 + sn * .55));
      return () => {
        const b = back(e); if (sn > .25) { const n = Math.floor(q); spr(T.bolt, ((n * 37) % 7 - 3) / 3 * hz(5) * .75, F - 3.2, 5.4, 1.3, 3.1, { ay: .1, c: add(1.3, 1.4, 2, sn * e), flip: n % 2 ? 1 : -1 }); }
        for (let i = -2; i <= 2; i++) spr(T.sCl, i * 1.9 + Math.sin(q * .2 + i) * .3, -hh * 4.8 - .1 + (1 - b) * -2.5 + (i % 2 ? .25 : 0), 4.8, 2.7, 1, { ay: .25, c: tint(.72, .72, .8), sh: .35, rot: Math.PI });
        const wv = (tx, z, h, y, amp, ph, c) => { const w = Math.max(2.5 * hz(z), 3.4), a = q * Math.PI + ph; spr(tx, Math.cos(a) * amp, F + y + Math.sin(a) * amp * .55 - k * .03 + (1 - b) * 2.4, z, w * 1.15, h, { ay: 1, c, sh: .4 }); };
        wv(T.sW1, 5, .95, .1, .12, 0, tint(.75, .8, .9));
        spr(T.ship, Math.sin(q * .13) * hz(4.4) * .55, F - .12 + Math.sin(q * Math.PI * .5) * .1 + (1 - b) * 3, 4.5, 1.25, 1.32, { ay: .92, rot: Math.sin(q * Math.PI * .5 + .9) * .13, c: tint(.92, .9, .95), sh: .4 });
        wv(T.sW2, 4.1, .8, .12, .15, 2, tint(.9, .92, .95)); wv(T.sW3, 3.2, .62, .1, .17, 4, WHITE);
        pair(T.sRock, Math.max(hz(2.3) * 1.02, .98) + (1 - b) * 2, F + .04, 2.3, .86, 1.95, { ay: 1, c: tint(.85 + sn * .3, .85 + sn * .3, .95 + sn * .3), sh: .5 });
        for (let i = 0; i < 26; i++) { const a = (i * .618 + q * .55) % 1, z = 1.8 + (i % 5) * .5; const X = lerp(1, -1, a) * hz(z) * 1.2, Y = -hh * z + ((i * .377 + a * .6) % 1) * hh * 2 * z; spr(T.soft, X, Y, z, .5, .012, { rot: -.5, c: add(.6, .75, 1, .16 * e) }); }
      };
    },
    nacht(e, k, q) {
      backdrop(T.nBack, e, .74, tint(.9, .9, 1));
      return () => {
        const b = back(e); spr(T.moon, 0, -.86 - (1 - b) * 4 + Math.sin(q * .4) * .03, 5.2, 4.1, 4.1, { rot: Math.sin(q * Math.PI * .25) * .03, c: tint(.62, .62, .74) });
        for (let i = -1; i <= 1; i++) spr(T.nCl, i * 2.3 + Math.sin(q * .15) * .3, F + .06 + (1 - b) * 2, 4, 2.7, .9, { ay: 1, c: tint(.8, .8, .95), sh: .4 });
        pair(T.nCl, hz(2.6) * .95 + (1 - b) * 2, F + .06, 2.6, 1.5, .5, { ay: 1, c: tint(.62, .6, .8), sh: .4 }); stars(e, q, k, 9); spr(T.beam, 0, -1.4, 1.9, 1.5, 2.3, { ay: 0, c: add(.55, .55, .95, .34 * e) });
      };
    },
    sonne(e, k, q) {
      backdrop(T.oBack, e, .72, tint(.86 + k * .16, .84 + k * .12, .84));
      return () => {
        const b = back(e), Y = -.72 + (1 - b) * 3.6, s = 1 + k * .05; const a = q * Math.PI / 12; spr(T.glow, 0, Y, 5.2, 6.5 * s, 6.5 * s, { c: add(1, .6, .2, .5 * e) });
        spr(T.ray1, 0, Y, 5, 4.3 * s, 4.3 * s, { rot: a, c: tint(.92, .85, .8), sh: .3 }); spr(T.ray2, 0, Y, 4.8, 3.7 * (1 + k * .09), 3.7 * (1 + k * .09), { rot: -a * 1.5, sh: .35 }); spr(T.sunF, 0, Y, 4.7, 1.62 * s, 1.62 * s, { rot: Math.sin(q * Math.PI * .5) * .06, sh: .3 });
        const w = Math.sin(q * Math.PI * .5) * .09; for (let i = -1; i <= 1; i++) spr(T.oCl2, i * 2.6 - w * 1.5, F + .1 + (1 - b) * 2.2, 4.3, 3, 1, { ay: 1, c: tint(.95, .88, .88), sh: .35 });
        pair(T.oCl, hz(3.3) * .78 + w + (1 - b) * 3, F + .06 - k * .02, 3.3, 2, .68, { ay: 1, c: tint(.98, .93, .9), sh: .4 }); pair(T.oCl, hz(2.2) * 1.0 - w + (1 - b) * 3, F + .05, 2.2, 1.35, .46, { ay: 1, c: tint(1.03, .98, .93), sh: .45 });
        pair(T.oCl2, hz(3.6) * .8 - w, -hh * 3.6 - (1 - b) * 2, 3.6, 2.2, .75, { ay: .3, rot: Math.PI, c: tint(.9, .8, .85), sh: .3 }); stars(e, q, k, 7);
      };
    }
  };
  function stars(e, q, k, n) { for (let i = 0; i < n; i++) { const z = 3.1 + (i % 3) * .5, u = (i + .5) / n * 2 - 1, X = u * hz(z) * .95, dy = .28 + ((i * 7) % 5) * .14, Y = -hh * z + dy * z * .62 - (1 - back(e)) * 2.6 + Math.sin(q * Math.PI * .5 + i * 1.7) * .035, s = .17 + (i % 3) * .035; const a = pr(X, -hh * z * 1.3, z), b = pr(X, Y, z); px(T.white, a, b, .7, .7, tint(.8, .7, .4, .35), tint(.8, .7, .4, .35)); spr(T.star, X, Y, z, s * (1 + k * .14), s * (1 + k * .14), { rot: Math.sin(q * .8 + i) * .25, sh: .2 }); } }
  function floor(c) { const N = 44, M = 10; for (let i = 0; i < N; i++) { const f = u => .9 * Math.pow(6 / .9, u), z1 = f(1 - i / N), z0 = f(1 - (i + 1) / N), s1 = clamp(1.25 - z1 * .17, .2, 1), s0 = clamp(1.25 - z0 * .17, .2, 1); for (let j = 0; j < M; j++) { const u0 = j / M * 2 - 1, u1 = (j + 1) / M * 2 - 1, w1 = hz(z1) * 1.25, w0 = hz(z0) * 1.25, a = pr(u0 * w1, F, z1), b = pr(u1 * w1, F, z1), d = pr(u1 * w0, F, z0), g = pr(u0 * w0, F, z0); const cu = (u0 + u1) / 2, k1 = s1 * (1 - .35 * cu * cu), k0 = s0 * (1 - .35 * cu * cu); buf.set([a[0], a[1], b[0], b[1], d[0], d[1], g[0], g[1]]); GL.floorQ(T.floor, buf, [u0 * w1, z1 * 1.2, u1 * w1, z1 * 1.2, u1 * w0, z0 * 1.2, u0 * w0, z0 * 1.2], mul(c, k1), mul(c, k0)); } } }

  // ---------- Vorhang ----------
  function curtain(o, q) { // o=0 zu, 1 offen
    const Z = .97, N = 30, V = 9, top = -hh * Z * 1.25 - .1, bot = Math.min(F, hh * Z + .16) + .02, Wd = hz(Z) * 1.12 + .05; const cov = lerp(1.02, .1, o);
    for (const d of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < V; j++) {
      const pt = (ii, jj) => { const u = ii / N, v = jj / V, sag = o * (1 - o) * .5 * Math.sin(v * Math.PI) + o * .05 * Math.sin(v * 3.1), X = Wd - (Wd * (cov - sag * .5) + Math.sin(u * 40 + q * 1.3) * .004 * (1 + v)) * (1 - u), wob = Math.sin(q * .9 + u * 7 + v * 3) * .006 * v; return pr(d * (X + wob), lerp(top, bot + Math.sin(u * N * .52) * .006, v), Z); };
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), e = pt(i, j + 1); const f = .5 + .5 * Math.sin(i * 1.26 + d), v = j / V, lit = (.28 + .72 * f * f) * (.42 + .75 * v), hem = j === V - 1; const col = hem ? [1.0 * lit + .1, .66 * lit + .04, .22 * lit, 1] : [.78 * lit + .05, .085 * lit, .13 * lit + .02, 1], c2 = hem ? col : mul(col, 1.06); buf.set([a[0], a[1], b[0], b[1], c[0], c[1], e[0], e[1]]); GL.quad4(T.white, buf, [.2, .2, .8, .8], col, c2);
    }
  }
  function portal(c, k) { const Z = .94, w = Math.min(.19, hw * .17), X = hz(Z); for (const d of [-1, 1]) spr(T.pillar, d * X, -hh * Z * 1.3, Z, w * 1.05, Math.max(hh * 2.6 * Z, w * 3.6), { ax: .92, ay: 0, flip: -d, c, sh: .45, lod: 5 }); const vw = Math.min(X * 2.06, 1.9), vh = vw * 330 / 1400 * .82, y = Math.min(-(hh + (hh - .5) * .35) * Z - .01 + Math.min(0, cam.y + .02), ((Stage.puppen[en.kind] || {}).vorhang || -.425) * Z - vh * .86); const n = X * 2.06 > vw ? 1 : 0; for (let i = -n; i <= n; i++) spr(T.valance, i * vw * .99, y, Z, vw, vh, { ay: 0, c, sh: .45, lod: 5 }); }
  function lights(k, c) { const n = Math.max(5, Math.round(hw * 14)), z = 1.22; for (let i = 0; i < n; i++) { const X = ((i + .5) / n * 2 - 1) * hz(z) * .98; spr(T.glow, X, F - .05, z, .5, .55 * (1 + k * .3), { c: add(c[0], c[1], c[2], .16 + k * .12) }); spr(T.shell, X, F + .005, z, .115, .08, { ay: 1, c: tint(.9, .85, .8) }); } }

  // ---------- Gegner ----------
  const en = { dmg: 0, hitT: -9, hitS: 0, hat: null, broke: -1, bow: 0, x: 0 };
  const strikes = [[], []]; function setStrikes(notes) { strikes[0] = []; strikes[1] = []; for (const n of notes) for (const s of n.s === 2 ? [0, 1] : [n.s]) strikes[s].push([n.t, n.len, n.s === 2]); }
  function near(a, t) { let l = 0, h = a.length; while (l < h) { const m = l + h >> 1; if (a[m][0] <= t) l = m + 1; else h = m; } return l; }
  function reach(s, t) { // 0 Ausgangsstellung … 1 Stich am Paradepunkt, dazu Ausholen
    const a = strikes[s], i = near(a, t), p = a[i - 1], n = a[i]; let r = 0, w = 0;
    if (p) { const e = t - p[0] - p[1]; r = e <= 0 ? 1 : Math.exp(-((e / .085) ** 1.6)); if (p[1] && e <= 0) r = 1 + Math.sin(t * 60) * .012; }
    if (n) { const d = n[0] - t; if (d < .1) r = Math.max(r, (1 - d / .1) ** 3); if (d < .5) w = sm(1 - Math.abs(d - .2) / .3); } return [r, w];
  }
  function enemyAt(t, q, bounce) { const lean = (reach(1, t)[0] - reach(0, t)[0]); const hit = Math.exp(-Math.max(0, t - en.hitT) / .16) * (t >= en.hitT ? 1 : 0); return { x: en.x + lean * .035 + Math.sin(q * Math.PI * .5) * .018, y: F - .045 - bounce * .02 + hit * -.03, z: ((Stage.puppen[en.kind] || {}).z || ZE) + hit * .16, r: lean * .035 + Math.sin(q * Math.PI * .5) * .012 + hit * en.hitS * .1, sq: 1 - bounce * .022 + .008 * Math.sin(q * Math.PI), hit, lean }; }
  function armGeo(s, t, q, B) {
    const m = s ? 1 : -1, [r, w] = reach(s, t), bow = en.bow; const loc = (x, y) => { const c = Math.cos(B.r), n = Math.sin(B.r); y *= B.sq; return [B.x + x * c - y * n, B.y + x * n + y * c]; };
    const sh = loc(m * .158, -.985), rest = [m * (.50 + .05 * w), -.90 - .16 * w + .02 * Math.sin(q * Math.PI + s)], str = [m * .37, -.58]; const hx = lerp(lerp(rest[0], str[0], r), m * .44, bow), hy = lerp(lerp(rest[1], str[1], r), -.62, bow), hd = loc(hx, hy); const hp = pr(hd[0], hd[1], B.z), g = pr(m * L.gx, L.gy, 1);
    let a1 = Math.atan2(g[0] - hp[0], -(g[1] - hp[1])); if (m > 0 && a1 < 0) a1 += TAU; if (m < 0 && a1 > 0) a1 -= TAU; let a0 = m * (.32 - .5 * w) + m * .05 * Math.sin(q * Math.PI * .5); a0 = lerp(a0, m * 2.3, bow); const e = r * r * (3 - 2 * Math.min(1, r)), an = lerp(a0, a1, e), len = lerp(.31, Math.hypot(g[0] - hp[0], g[1] - hp[1]) / S * 1.09, r) * S; return { sh, hd, hp, an, len, r, tip: [hp[0] + Math.sin(an) * len, hp[1] - Math.cos(an) * len] };
  }
  const limb = (t, a, b, z, w, pv, end, L_, c, flip) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), h = d / (end - pv); spr(t, a[0], a[1], z, w, h, { ax: .5, ay: pv, rot: Math.atan2(-dx, dy), c, sh: .4, flip, lod: 4 }); };
  function enemy(t, q, k, look) {
    if (Stage.puppen[en.kind]) return Stage.puppen[en.kind].malen(t, q, k, look);
    const u = 1 / 800, bn = Math.abs(Math.cos(q * Math.PI)) ** 6, B = enemyAt(t, q, bn), z = B.z, c = look.c, c2 = look.c2; const rot = B.r; const loc = (x, y) => { const o = Math.cos(rot), n = Math.sin(rot); y *= B.sq; return [B.x + x * o - y * n, B.y + x * n + y * o]; }; const bow = en.bow;
    spr(T.glow, B.x, F - .015, z, 1.15, .2, { c: [0, 0, 0, .62] });
    // Umhang als Gitter mit Wind
    { const N = 8, w = 900 * u * 1.02, h = 960 * u * B.sq; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const pt = (a, b) => { const X = (a / N - .5) * w, Y = -1.05 + b / N * h, f = (b / N) ** 1.6; const p = loc(X * (1 + bn * .05 * f) + Math.sin(q * 1.7 + b * .55 + a * .3) * .035 * f - B.lean * .12 * f, Y + Math.sin(q * 2.3 + a * 1.1) * .014 * f + bow * .02); return pr(p[0], p[1], z + .08); }; const a = pt(i, j), b = pt(i + 1, j), d = pt(i + 1, j + 1), e = pt(i, j + 1); buf.set([a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]]); GL.quad4(T.fCape, buf, [i / N, j / N, (i + 1) / N, (j + 1) / N], mul(c, .82), mul(c, .82)); } }
    spr(T.fLegs, B.x * .4 + en.x * .6, F - .03, z, 480 * u, 520 * u * (1 - bn * .03), { ay: .97, c: c2, c2, sh: .4 });
    const G = [armGeo(0, t, q, B), armGeo(1, t, q, B)];
    const arm = s => { const g = G[s], m = s ? 1 : -1, l1 = .285, l2 = .325; const dx = g.hd[0] - g.sh[0], dy = g.hd[1] - g.sh[1], d = clamp(Math.hypot(dx, dy), .06, l1 + l2 - .005), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ba = Math.atan2(dy, dx), kk = sm(g.r), e1 = ba + a * m, e2 = ba - a * m, el = [g.sh[0] + lerp(Math.cos(e1), Math.cos(e2), kk) * l1, g.sh[1] + lerp(Math.sin(e1), Math.sin(e2), kk) * l1]; const h2 = [g.sh[0] + dx / Math.hypot(dx, dy) * d, g.sh[1] + dy / Math.hypot(dx, dy) * d]; limb(T.fUp, g.sh, el, z, 170 * u, .106, .93, 0, c, m); limb(T.fLow, el, h2, z, 240 * u * (1 + g.r * .12), .095, .84, 0, c, m); };
    const p = loc(0, -.62); const bodyR = rot + bow * .0; spr(T.fTorso, p[0], p[1], z, 660 * u, 800 * u * B.sq * (1 - bow * .12), { ay: .5, rot: bodyR, c, c2, sh: .4 });
    arm(0); arm(1);
    // Kopf
    const hr = rot * 1.6 + Math.sin(q * Math.PI * .5 + .4) * .03 + B.hit * en.hitS * .16, n = loc(B.lean * .012, -1.05 + bow * .16), hs = 1 + bow * .08, co = Math.cos(hr), si = Math.sin(hr), hl = (x, y) => [n[0] + (x * co - y * si) * hs, n[1] + (x * si + y * co) * hs];
    let P = hl(0, -.17); spr(T.fWig, P[0], P[1], z, 460 * u * .98, 460 * u * .98, { rot: hr, c: mul(c, .92), sh: .4 });
    P = hl(0, -.165); const mw = 340 * u * .92, mh = 370 * u * .92;
    if (en.broke < 0) { spr(T.fMask, P[0], P[1], z, mw, mh, { rot: hr, c, c2: mul(c, .97), sh: .35 }); const st = en.dmg; if (st) spr(T['crack' + Math.min(3, st)], P[0], P[1], z, mw, mh, { rot: hr }); if (look.eyes) for (const d of [-1, 1]) { const e = hl(d * .064, -.17 - .012); spr(T.glow, e[0], e[1], z, .1, .06, { c: add(look.eyes[0], look.eyes[1], look.eyes[2], .55 + k * .6) }); } }
    else { spr(T.fGold, P[0], P[1], z, mw, mh, { rot: hr, c: tint(1.1, 1.05, 1), sh: .3 }); const f = t - en.broke; for (const d of [0, 1]) { const m = d ? 1 : -1; spr(T.fMask, P[0] + m * (.02 + f * .32), P[1] - f * .5 + f * f * 1.7, z - .05 - f * .1, mw / 2, mh, { ax: d ? 0 : 1, rot: hr + m * f * 2.4, uv: d ? [.5, 0, 1, 1] : [0, 0, .5, 1], c }); } }
    const hat = (x, y, r, zz) => { const o = Math.cos(r), i = Math.sin(r), pl = [x + (.05) * o - (-.13) * i, y + .05 * i + (-.13) * o]; spr(T.fPlume, pl[0], pl[1], zz, 420 * u, 300 * u, { ax: .07, ay: .9, rot: r - .25 + Math.sin(q * 2.1) * .06 + bn * .07, c, sh: .3 }); spr(T.fHat, x, y, zz, 640 * u * .92, 300 * u * .92, { rot: r, c, ay: .55, sh: .4 }); };
    if (!en.hat) { P = hl(0, -.335); hat(P[0], P[1], hr, z); } else { const f = t - en.hat.t; if (f < 2.2 && f >= 0) hat(en.hat.x + f * .9, en.hat.y - f * 1.5 + f * f * 1.6, f * 5, z - f * .2); else if (f < 0) { P = hl(0, -.335); hat(P[0], P[1], hr, z); } }
    return { G, B, head: hl(0, -.17), bn };
  }
  function enemyBlades(t, q, E, col, tr = 1) {
    for (const s of [0, 1]) { const g = E.G[s]; // Schwungspur
      const n = 14; let pv = null; for (let i = 0; i < n; i++) { const tt = t - i * .0075, B = enemyAt(tt, q, E.bn), a = armGeo(s, tt, q, B); if (pv) { const f = (1 - i / n) ** 1.6 * .62 * tr, wd = lerp(.92, .62, 1 - i / n), mid = p => [lerp(p.hp[0], p.tip[0], wd), lerp(p.hp[1], p.tip[1], wd)], m0 = mid(pv), m1 = mid(a), c = add(col[s][0], col[s][1], col[s][2], f), z = add(0, 0, 0, 0); if (Math.hypot(pv.tip[0] - a.tip[0], pv.tip[1] - a.tip[1]) > 2) { buf.set([pv.tip[0], pv.tip[1], a.tip[0], a.tip[1], m1[0], m1[1], m0[0], m0[1]]); GL.quad4(T.white, buf, [.3, .3, .7, .7], c, z); } } pv = a; }
      const pk = Stage.puppen[en.kind]; if (pk && pk.klinge) { pk.klinge(g, s, E, t, q); continue; } // eigene Waffe statt Klinge und Griff
      px(T[(Stage.puppen[en.kind] || {}).blade] || T.blade, g.hp, g.tip, S * lerp(.02, .024, g.r), S * lerp(.017, .028, g.r), WHITE, WHITE); const hz_ = E.B.z; spr(T[(Stage.puppen[en.kind] || {}).hilt] || T.hilt, g.hd[0], g.hd[1], hz_, .22, .3, { ay: .76, rot: g.an, sh: .3, flip: s ? 1 : -1 }); }
  }

  // ---------- eigene Klinge ----------
  const me = { a: .1, x: 0, y: 0, len: .5, tgt: 0, until: 0, th: 0, hist: [] };
  function swing(side, t) { me.side = side; me.t0 = t; me.a0 = me.a; me.until = t + .1; if (side === 2) me.th = t; me.hist.length = Math.min(me.hist.length, 3); }
  function myBlade(t, q, dt, held, col) {
    const by = Math.min(.5, hh - (hh - .5) * .35 - .045), ga = Math.atan2(L.gx, by - L.gy) + .02; let tg = Math.sin(q * Math.PI * .5) * .05 + .1; const act = t < me.until || held >= 0, sd = held >= 0 ? held : me.side; let sp = 11;
    if (act) { tg = sd === 2 ? 0 : (sd ? ga : -ga); sp = 62; } me.a += (tg - me.a) * (1 - Math.exp(-sp * dt)); const thr = Math.exp(-Math.max(0, t - me.th) / .13) * (t >= me.th ? 1 : 0), hx = me.a * .1 + (held >= 0 ? Math.sin(t * 90) * .002 : 0), hy = by - thr * .2 - Math.abs(Math.sin(q * Math.PI)) * .008; const h = pr(hx, hy, 1), an = me.a, l = (me.len + thr * .1) * S, tip = [h[0] + Math.sin(an) * l, h[1] - Math.cos(an) * l], mid = [h[0] + Math.sin(an) * l * .62, h[1] - Math.cos(an) * l * .62];
    me.hist.unshift([tip, mid]); if (me.hist.length > 8) me.hist.pop(); for (let i = 0; i < me.hist.length - 1; i++) { const a = me.hist[i], b = me.hist[i + 1], f = (1 - i / 8) ** 1.5 * .26; if (Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]) < 3) continue; buf.set([a[0][0], a[0][1], b[0][0], b[0][1], b[1][0], b[1][1], a[1][0], a[1][1]]); GL.quad4(T.white, buf, [.3, .3, .7, .7], add(.85, .95, 1, f), add(0, 0, 0, 0)); }
    px(T.blade, h, tip, S * .024, S * .019, WHITE, WHITE); spr(T.myHand, hx, hy, 1, .26, .5, { ay: -.268, rot: an * .85, uv: [0, .962, 1, .964] }); spr(T.myHand, hx, hy, 1, .26, .285, { ay: .5, rot: an * .85, sh: .4 });
  }

  // ---------- Teilchen ----------
  const ps = []; function spark(x, y, n, c, sp = 1, dir = null) { for (let i = 0; i < n && ps.length < 700; i++) { const a = dir === null ? Math.random() * TAU : dir + (Math.random() - .5) * 1.9, v = (.25 + Math.random() * 1.25) * sp; ps.push({ k: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .22, l: 0, m: .22 + Math.random() * .4, c, s: .5 + Math.random() }); } }
  function ring(x, y, c, r = .2, m = .32) { ps.push({ k: 1, x, y, l: 0, m, c, r }); } function flare(x, y, c, r = .4, m = .16) { ps.push({ k: 2, x, y, l: 0, m, c, r }); }
  function petals(n) { for (let i = 0; i < n && ps.length < 700; i++) ps.push({ k: 3, x: (Math.random() * 2 - 1) * hw * 1.1, y: -hh * 1.1 - Math.random() * .5, vx: (Math.random() - .5) * .14, vy: .16 + Math.random() * .2, l: 0, m: 5 + Math.random() * 2, z: .8 + Math.random() * .9, r: Math.random() * 6, vr: (Math.random() - .5) * 4, c: Stage.puppen[en.kind] ? Stage.puppen[en.kind].farben[Math.random() * 3 | 0] : Math.random() < .5 ? [.95, .16, .26] : Math.random() < .5 ? [1, .8, .82] : [1, .95, .9] }); }
  function scraps(x, y, n) { for (let i = 0; i < n; i++) ps.push({ k: 4, x, y, vx: (Math.random() - .5) * 1.5, vy: -.35 - Math.random() * .8, l: 0, m: 1.3, r: Math.random() * 6, vr: (Math.random() - .5) * 18, c: Math.random() < .4 ? [1, .97, .9] : Math.random() < .6 ? [.8, .15, .25] : [.95, .75, .3], s: .5 + Math.random() }); }
  function parts(dt) {
    for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.l += dt; const f = p.l / p.m; if (f >= 1) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
      if (p.k === 0) { const dr = Math.exp(-3.4 * dt); p.vx *= dr; p.vy = p.vy * dr + 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = pr(p.x, p.y, 1), b = pr(p.x - p.vx * .06, p.y - p.vy * .06, 1), g = 1 - f; px(T.white, b, a, S * .0008, S * .0034 * p.s * (1 - f * .6), add(0, 0, 0, 0), add(p.c[0] * 1.7, p.c[1] * 1.6, p.c[2] * 1.5, g)); }
      else if (p.k === 1) { const r = p.r * (1 - (1 - f) ** 3); spr(T.ring, p.x, p.y, 1, r * 2, r * 2, { c: add(p.c[0], p.c[1], p.c[2], (1 - f) ** 1.6) }); }
      else if (p.k === 2) spr(T.glow, p.x, p.y, 1, p.r * (1 + f * .5), p.r * (1 + f * .5), { c: add(p.c[0], p.c[1], p.c[2], (1 - f) ** 2) });
      else { p.r += p.vr * dt; if (p.k === 4) p.vy += 2 * dt; p.x += (p.vx + (p.k === 3 ? Math.sin(p.l * 2 + p.r) * .1 : 0)) * dt; p.y += p.vy * dt; const s = p.k === 3 ? .042 : .024 * p.s, a = Math.min(1, (1 - f) * 5); spr(p.k === 3 ? T.petal : T.white, p.x * (p.z || 1), p.y * (p.z || 1), p.z || 1, s, s * (.35 + .65 * Math.abs(Math.sin(p.r * 1.3))), { rot: p.r, c: tint(p.c[0], p.c[1], p.c[2], a) }); } }
  }
  function setCam() { cr = Math.cos(cam.roll); sr = Math.sin(cam.roll); }
  return { puppen: {}, sterne: stars, enemyAt, armGeo, limb, backdrop, pair, hz, back, layout, L, lane, pr, spr, px, thread, cam, setCam, SC, floor, curtain, portal, lights, en, enemy, enemyBlades, setStrikes, reach, me, swing, myBlade, spark, ring, flare, petals, scraps, parts, ps, tint, add, mul, clamp, lerp, sm, WHITE, F, ZE, get S() { return S; }, get hw() { return hw; }, get hh() { return hh; } };
})();
