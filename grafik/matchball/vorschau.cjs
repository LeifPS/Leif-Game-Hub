// Rendert die kleinen Vorschaubilder für Shop und Sammlung aus dem Spiel selbst.
// Aufruf: node vorschau.cjs http://localhost:8123/matchball/index.html zielordner tt|bad|ten [nur]   (danach: python3 vorschau.py zielordner tt|bad|ten)
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 528, height: 384 } });
  pg.on('pageerror', (e) => console.log('Fehler', e.message));
  await pg.addInitScript(() => localStorage.setItem('matchball', JSON.stringify({ v: 1, gfx: 'hoch', vol: 0 })));
  await pg.goto(process.argv[2] + '?s=' + process.argv[4] + '#test'); await pg.waitForFunction(() => window.MB && MB.mode == 'menu', null, { timeout: 120000 });
  await pg.evaluate(() => {
    const R = MB.R3, gl = R.gl, cc = gl.clearColor.bind(gl), ds = R.drawStatic, rn = R.render, N = R.net.n; window.V = null;
    gl.clearColor = (r, g, bb, a) => window.V?.leer ? cc(.020, .040, .085, a) : cc(r, g, bb, a);
    R.drawStatic = function (...a) { if (!window.V?.leer) return ds.apply(this, a); };
    R.render = function (sc) { const v = window.V; if (v) { Object.assign(sc, { eye: v.eye, at: v.at, fov: v.fov, ox: 0, oy: 0 }); if (v.dyn) sc.dyn = v.dyn(); if (v.leer) R.net.n = 0; } rn.call(this, sc); R.net.n = N; };
    window.bild = () => { MB.frame(); return document.querySelector('canvas').toDataURL('image/png'); };
  });
  const L = await pg.evaluate(() => Object.entries(MB.KAT).flatMap(([c, [, O]]) => Object.keys(O).map((k) => [c, k]))), nur = process.argv[5], S = process.argv[4], K = { tt: { r: [3.35, .05, 1.27], tab: [[1.35, 1.95, 2.35], [.12, .70, .25], .72], net: [[-.66, 1.16, .95], [.12, .80, 0], .62], fx: [[0, 1.0, 0], .55, 1.05], spur: 1.25, ball: 15 }, bad: { r: [2.05, .19, 1.34], tab: [[4.6, 3.3, 6.4], [.2, 0, 2.2], .72], net: [[-1.5, 1.75, 2.0], [.35, 1.12, 0], .62], fx: [[0, .7, 0], 1, 0], spur: 2.9 }, ten: { r: [1.85, .14, 1.33], tab: [[8.6, 6.0, 12.6], [.3, 0, 3.8], .72], net: [[-2.4, 1.45, 2.5], [.1, .55, 0], .62], fx: [[0, .8, 0], 1.3, 0], spur: 3.0, ball: 9 } }[S];
  for (const [i, [c, k]] of L.entries()) {
    if (nur && !nur.split(',').includes(c)) continue;
    await pg.evaluate(([c, k]) => { MB.pts.length = MB.rings.length = MB.bolts.length = 0; window.V = null; if (c == 'fx') MB.setPage('shop', 'racket', 'r_klassik'); else MB.setPage('shop', c, k); MB.SV.y = 0; }, [c, k]);
    if (c == 'racket' || c == 'ball' || c == 'out') { await pg.evaluate(([c, k]) => c == 'racket' ? MB.rk(k) : c == 'ball' ? MB.ballObj_(k) : MB.puppe([], k, [0, 0, 0]), [c, k]); await pg.waitForTimeout(150); await pg.waitForLoadState('networkidle'); await pg.waitForTimeout(100); }
    const t = (s) => pg.evaluate((s) => { for (let i = 0; i < s * 60; i++) MB.tick(1 / 60); }, s);
    const warte = (o) => pg.waitForFunction(o, k, { timeout: 60000 });
    if (c == 'racket') { await warte((k) => MB.rk(k)); await pg.evaluate(([k, q0]) => { window.V = { leer: 1, eye: [0, 1.2, 4], at: [0, 1.2, 0], fov: .235, dyn: () => { const a = .5, X = [Math.cos(a), -Math.sin(a), 0], Y = [Math.sin(a), Math.cos(a), 0], q = .35, Z = [X[1] * 0 - 0, 0, 1], x = norm(plus(X, [0, 0, -q])), z = norm(cross(x, Y)); return [{ ...MB.rk(k), M: mat4.basis(x, Y, z, [q0[1], q0[2], 0], q0[0]), noShadow: 1 }]; } }; }, [k, K.r]); }
    if (c == 'ball') { await warte((k) => MB.ballObj_(k)); await pg.evaluate(([k, gb]) => { window.V = { leer: 1, eye: [0, 1.2, 4], at: [0, 1.2, 0], fov: .235, dyn: () => { const o = MB.ballObj_(k); if (o.rund) { const Y = norm([.35, .8, .55]), X = norm(cross(Y, [.3, 0, 1])); return [{ ...o, M: mat4.basis(X, Y, cross(X, Y), [0, 1.2, 0], gb), noShadow: 1 }]; } const Y = norm([-.5, -.8, .35]), X = norm(cross(Y, [0, 0, 1])), Z = cross(X, Y), u = Y.map((v, i) => [0, 1.2, 0][i] + v * .13); return [{ ...MB.ballObj_(k), M: mat4.basis(X, Y, Z, u, 7.0), noShadow: 1 }]; } }; }, [k, K.ball]); }
    if (c == 'tab') { await t(.05); await pg.evaluate(([k, q]) => { MB.dress(k, null); window.V = { eye: q[0], at: q[1], fov: q[2], dyn: () => [] }; }, [k, K.tab]); }
    if (c == 'net') { await t(.05); await pg.evaluate(([k, q]) => { MB.dress(null, k); window.V = { eye: q[0], at: q[1], fov: q[2], dyn: () => [] }; }, [k, K.net]); }
    if (c == 'out') { await t(.4); await pg.evaluate((z) => { MB.SV.y = 0; window.V = { leer: 1, eye: [0, 1.25, z + 3.2], at: [0, .98, z], fov: .50 }; }, S == 'tt' ? 2.25 : 1.6); }
    if (c == 'fx') { await pg.evaluate(([k, p]) => { MB.pts.length = MB.rings.length = MB.bolts.length = 0; MB.effect(k, p); }, [k, K.fx[0]]); await pg.waitForTimeout(k == 'e_feuer' ? 950 : 60); await t({ e_blitz: .05, e_gold: .95, e_blueten: 1.3, e_noten: .8, e_falter: .8, e_wirbel: .75, e_portal: .6 }[k] || .4); await pg.evaluate(([k, [, g, y]]) => { const a = y ? { e_feuer: 1.9, e_gold: 1.75, e_blueten: 1.7 }[k] || 1.2 : ({ e_feuer: 2.6, e_gold: 2.7, e_blueten: 2.9 }[k] || 1.15); window.V = { leer: 1, eye: [0, a + .5 * g, y && k == 'e_feuer' ? 2.6 : 6.6 * g], at: [0, a, y && k == 'e_feuer' ? -2.2 : 0], fov: .6, dyn: () => [] }; }, [k, K.fx]); }
    if (c == 'win') { await pg.evaluate((k) => MB.win(k), k); await t(.3); await pg.waitForTimeout(1500); await t({ w_loch: 1.5, w_feuer: 1.1, w_sturm: 1.0 }[k] || 1.7); await pg.evaluate(() => { const v = MB.SCHAU[0].k; window.V = { leer: 1, eye: [v.x + .3, 1.9, v.z + 5.4], at: [v.x + (MB.show?.id == 'w_loch' ? 1.6 : .1), 1.45, v.z], fov: .66 }; }); }
    if (c == 'spur') { await t(1.0); await pg.evaluate((d) => { const L = MB.vorSp.L, p = L[Math.floor(L.length / 2)]; window.V = { leer: 1, eye: [p[0], p[1] + d * .09, p[2] + d], at: p, fov: .46 }; }, K.spur); }
    const d = await pg.evaluate(() => bild()); fs.writeFileSync(`${process.argv[3]}/${String(i).padStart(3, '0')}_${k}.png`, Buffer.from(d.split(',')[1], 'base64'));
    if (c == 'win') await t(6);
  }
  await b.close(); console.log('fertig');
})();
