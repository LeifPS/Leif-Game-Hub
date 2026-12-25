// Rendert die kleinen Vorschaubilder für Shop und Sammlung aus dem Spiel selbst.
// Aufruf: node vorschau.cjs http://localhost:8123/federleicht/index.html zielordner   (danach: python3 vorschau.py zielordner vs.json)
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 528, height: 384 } });
  pg.on('pageerror', (e) => console.log('Fehler', e.message));
  await pg.addInitScript(() => localStorage.setItem('federleicht', JSON.stringify({ seen: 1, map: 'halle', gfx: 'hoch', vol: 0 })));
  await pg.goto(process.argv[2] + '#test'); await pg.waitForFunction(() => window.FL && FL.mode == 'menu', null, { timeout: 120000 });
  await pg.evaluate(() => {
    const R = FL.R3, gl = R.gl, cc = gl.clearColor.bind(gl), ds = R.drawStatic, rn = R.render, N = R.net.n; window.V = null;
    gl.clearColor = (r, g, bb, a) => window.V?.leer ? cc(.020, .040, .085, a) : cc(r, g, bb, a);
    R.drawStatic = function (...a) { if (!window.V?.leer) return ds.apply(this, a); };
    R.render = function (sc) { const v = window.V; if (v) { Object.assign(sc, { eye: v.eye, at: v.at, fov: v.fov, ox: 0, oy: 0 }); if (v.dyn) sc.dyn = v.dyn(); if (v.leer) R.net.n = 0; } rn.call(this, sc); R.net.n = N; };
    window.bild = () => { FL.frame(); return document.querySelector('canvas').toDataURL('image/png'); };
  });
  const L = await pg.evaluate(() => Object.entries(FL.KAT).flatMap(([c, [, O]]) => Object.keys(O).map((k) => [c, k]))), nur = process.argv[4];
  for (const [i, [c, k]] of L.entries()) {
    if (nur && !nur.split(',').includes(c)) continue;
    await pg.evaluate(([c, k]) => { FL.pts.length = FL.rings.length = FL.bolts.length = 0; window.V = null; if (c == 'fx') FL.setPage('shop', 'racket', 'r_klassik'); else FL.setPage('shop', c, k); FL.SV.y = 0; }, [c, k]);
    if (c == 'racket' || c == 'ball' || c == 'out') { await pg.evaluate(([c, k]) => c == 'racket' ? FL.rk(k) : c == 'ball' ? FL.ballObj_(k) : FL.puppe([], k, [0, 0, 0]), [c, k]); await pg.waitForTimeout(150); await pg.waitForLoadState('networkidle'); await pg.waitForTimeout(100); }
    const t = (s) => pg.evaluate((s) => { for (let i = 0; i < s * 60; i++) FL.tick(1 / 60); }, s);
    const warte = (o) => pg.waitForFunction(o, k, { timeout: 60000 });
    if (c == 'racket') { await warte((k) => FL.rk(k)); await pg.evaluate((k) => { window.V = { leer: 1, eye: [0, 1.2, 4], at: [0, 1.2, 0], fov: .235, dyn: () => { const a = .5, X = [Math.cos(a), -Math.sin(a), 0], Y = [Math.sin(a), Math.cos(a), 0], q = .35, Z = [X[1] * 0 - 0, 0, 1], x = norm(plus(X, [0, 0, -q])), z = norm(cross(x, Y)); return [{ ...FL.rk(k), M: mat4.basis(x, Y, z, [.19, 1.34, 0], 2.05), noShadow: 1 }]; } }; }, k); }
    if (c == 'ball') { await warte((k) => FL.ballObj_(k)); await pg.evaluate((k) => { window.V = { leer: 1, eye: [0, 1.2, 4], at: [0, 1.2, 0], fov: .235, dyn: () => { const Y = norm([-.5, -.8, .35]), X = norm(cross(Y, [0, 0, 1])), Z = cross(X, Y), u = Y.map((v, i) => [0, 1.2, 0][i] + v * .13); return [{ ...FL.ballObj_(k), M: mat4.basis(X, Y, Z, u, 7.0), noShadow: 1 }]; } }; }, k); }
    if (c == 'tab') { await t(.05); await pg.evaluate((k) => { FL.dress(k, null); window.V = { eye: [4.6, 3.3, 6.4], at: [.2, 0, 2.2], fov: .72, dyn: () => [] }; }, k); }
    if (c == 'net') { await t(.05); await pg.evaluate((k) => { FL.dress(null, k); window.V = { eye: [-1.5, 1.75, 2.0], at: [.35, 1.12, 0], fov: .62, dyn: () => [] }; }, k); }
    if (c == 'out') { await t(.4); await pg.evaluate(() => { FL.SV.y = 0; window.V = { leer: 1, eye: [0, 1.25, 1.6 + 3.2], at: [0, .98, 1.6], fov: .50 }; }); }
    if (c == 'fx') { await pg.evaluate((k) => { FL.pts.length = FL.rings.length = FL.bolts.length = 0; FL.effect(k, [0, .7, 0]); }, k); await pg.waitForTimeout(k == 'e_feuer' ? 950 : 60); await t({ e_blitz: .05, e_gold: .95, e_blueten: 1.3, e_noten: .8, e_falter: .8, e_wirbel: .75, e_portal: .6 }[k] || .4); await pg.evaluate((k) => { window.V = { leer: 1, eye: [0, 1.9, 6.6], at: [0, { e_feuer: 2.6, e_gold: 2.7, e_blueten: 2.9 }[k] || 1.15, 0], fov: .6, dyn: () => [] }; }, k); }
    if (c == 'win') { await pg.evaluate((k) => FL.win(k), k); await t(.3); await pg.waitForTimeout(1500); await t({ w_loch: 1.5, w_feuer: 1.1, w_sturm: 1.0 }[k] || 1.7); await pg.evaluate(() => { const v = FL.SCHAU[0].k; window.V = { leer: 1, eye: [v.x + .3, 1.9, v.z + 5.4], at: [v.x + (FL.show?.id == 'w_loch' ? 1.6 : .1), 1.45, v.z], fov: .66 }; }); }
    if (c == 'spur') { await t(1.0); await pg.evaluate(() => { const L = FL.vorSp.L, p = L[Math.floor(L.length / 2)]; window.V = { leer: 1, eye: [p[0], p[1] + .25, p[2] + 2.9], at: p, fov: .46 }; }); }
    const d = await pg.evaluate(() => bild()); fs.writeFileSync(`${process.argv[3]}/${String(i).padStart(3, '0')}_${k}.png`, Buffer.from(d.split(',')[1], 'base64'));
    if (c == 'win') await t(6);
  }
  await b.close(); console.log('fertig');
})();
