// Dreht den Trailer und die Hub-Screenshots im Spiel selbst: feste Zufallsfolge, eigene Uhr, Ton im OfflineAudioContext.
// node film.cjs suche            sucht Ballwechsel, die gut aussehen (schreibt szenen.json)
// node film.cjs film ziel        rendert die Bilder nach ziel/f_00001.jpg und den Ton nach ziel/ton.wav
// node film.cjs bilder ziel      macht die Screenshots 1600x900
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs'), URL_ = process.env.SPIEL || 'http://localhost:8123/matchball/index.html', S = process.env.SZENEN || '/tmp/szenen.json';
const [, , art, ziel, nur] = process.argv, FPS = 30;
const P0 = { v: 1, sport: 'tt', S: { tt: { seen: 1 }, bad: { seen: 1 }, ten: { seen: 1 } }, wh: 0, vol: 70, mus: 0, gfx: 'hoch', nr: 7, haut: 2, fris: 1 };
// je Szene: Sportart, Map, Modus, Stärke, Teile, Dauer
const SZ = [
  { k: 'tt', s: 'tt', map: 'arena', mode: '1', lvl: 1, d: 4.6, racket: 'r_eq', out: 'o_neon', fx: 'e_blitz', tab: 't_map', spur: 's_komet' },
  { k: 'bad', s: 'bad', map: 'dach', mode: '1', lvl: 3, d: 4.8, racket: 'r_klassik', out: 'o_rot', fx: 'e_konfetti', tab: 't_map' },
  { k: 'ten', s: 'ten', map: 'sand', mode: '1', lvl: 1, d: 5.4, racket: 'r_klassik', out: 'o_blau', fx: 'e_funken', tab: 't_map' },
  { k: 'doppel', s: 'ten', map: 'stadion', mode: '2', lvl: 2, d: 5.2, racket: 'r_seraph', out: 'o_galaxie', fx: 'e_licht', tab: 't_map' },
  { k: 'lupe', s: 'ten', map: 'kueste', mode: '1', lvl: 1, d: 8.0, racket: 'r_klassik', out: 'o_blau', fx: 'e_funken', tab: 't_map', lupe: 1 },
  { k: 'lupett', s: 'tt', map: 'halle', mode: '1', lvl: 2, d: 8.0, racket: 'r_klassik', out: 'o_rot', fx: 'e_funken', tab: 't_map', lupe: 1, nurbild: 1 },
];
async function seite(b, sp, w, h, dsf = 1) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf }), pg = await c.newPage(); pg.on('pageerror', (e) => console.log('Fehler', e.stack.slice(0, 400)));
  await c.addInitScript((p) => { localStorage.setItem('matchball', JSON.stringify(p)); window.echt = Math.random; window.saat = (s) => { let x = s >>> 0; Math.random = () => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }; }, P0);
  await pg.goto(URL_ + '?s=' + sp + '#test'); await pg.waitForFunction(() => window.MB && MB.mode == 'menu', null, { timeout: 120000 }); await pg.evaluate(fs.readFileSync(__dirname + '/testspieler.js', 'utf8'));
  await pg.evaluate(() => { for (const k in MB.snd) if (typeof MB.snd[k] == 'function') { const f = MB.snd[k]; MB.snd[k] = function (...a) { const r = Math.random; Math.random = window.echt; try { return f.apply(this, a); } finally { Math.random = r; } }; } });
  await pg.evaluate(() => { // eigene Uhr für Zeitgeber und CSS-Animationen
    window.VT = 0; const Z = []; window.setTimeout = (f, d = 0) => (Z.push([window.VT + d / 1000, f]), Z.length); window.uhr = (dt) => { window.VT += dt; for (const z of Z) if (z[1] && z[0] <= window.VT) { const f = z[1]; z[1] = null; f(); } for (const a of document.getAnimations()) { if (a.playState == 'running') a.pause(); a.currentTime = (a.vt0 ??= (window.VT, window.VT)) == null ? 0 : (window.VT - a.vt0) * 1000; const E = a.effect?.getComputedTiming?.().endTime; if (E && a.currentTime >= E && isFinite(E)) a.finish(); } };
  });
  return pg;
}
const auf = (pg, s, saat) => pg.evaluate(async ([s, saat]) => { MB.menu(); const P = MB.P; Object.assign(P, { map: s.map, mode: s.mode, lvl: s.lvl, racket: s.racket, out: s.out, fx: s.fx, tab: s.tab, spur: s.spur || 's_std', wh: s.lupe ? 1 : 0, win: 'w_pokal', ball: s.ball || 'b_weiss', net: s.net || 'n_std' }); window.ZLTEST = s.lupe; await MB.toMap(s.map); MB.rk(s.racket); MB.figO(s.out, '210'); saat != null && window.saat(saat); MB.start(); MB.kamSofort(); MB.tick(1 / 60); MB.kamSofort(); MB.tick(1 / 60); Object.assign(MB.ctrl, { tx: 0, ty: -.3, px: 0, py: -.3 }); if (MB.S == 'tt') { const q = Math.random; window.saat(saat * 7 + 3); MB.M.rnd = Math.random; window.saat(saat * 11 + 5); window.st = mensch({ un: .03 }); Math.random = q; } else window.st = mensch({ un: .03 }); }, [s, saat]);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  if (art == 'suche') {
    const alt = fs.existsSync(S) ? JSON.parse(fs.readFileSync(S)) : {};
    for (const s of SZ) {
      if (nur && !nur.split(',').includes(s.k)) continue; const pg = await seite(b, s.s, 640, 360); let best = null;
      for (let saat = 1; saat <= (s.lupe ? 160 : 90); saat++) {
        await auf(pg, s, saat);
        const r = await pg.evaluate((s) => { const M = MB.M, A = []; let tot = '', t0 = 0, v = 0, t = 0; const s0 = M.on; M.on = (k, e) => { if (k == 'hit') v = Math.max(v, e.speed); if (k == 'point') A.push({ t, t0, ral: e.rally, ich: M.last == MB.me, w: e.team == 0, why: e.why, v: Math.round(v), lup: 0 }); s0(k, e); };
          for (let i = 0; i < 60 * (s.s == 'ten' ? 24 : 15); i++) { t = i / 60; if (!MB.WH?.l) st.tick(1 / 60 * .82); MB.tick(1 / 60); if (i % 2) uhr(1 / 30); if (MB.M != M || MB.mode != 'game') break; if (M.phase == 'rally' && tot != 'rally') { t0 = t; v = 0; } if (MB.WH?.l && A.length && !A.at(-1).lup) { A.at(-1).lup = t; A.at(-1).art = MB.WH.r.art; A.at(-1).mm = MB.WH.r.mm; } tot = M.phase; } return A; }, s);
        for (const a of r) { if (!a.w || !a.ich) continue; const dau = a.t - a.t0; let g = a.ral >= 4 && a.ral <= 9 ? 3 : 0; g += Math.min(3, a.v / (s.s == 'tt' ? 20 : s.s == 'ten' ? 50 : 100)); if (/netz/.test(a.why)) g -= 1; if (!s.lupe) g -= Math.abs(dau - (s.d - 1.3)) * .8; else g += a.lup ? (a.art == 'drin' || a.art == 'kante' ? 12 : 6) : -9; if (!best || g > best.g) best = { ...a, g, saat }; }
      }
      console.log(s.k, JSON.stringify(best)); alt[s.k] = best; fs.writeFileSync(S, JSON.stringify(alt)); await pg.close();
    }
  }
  if (art == 'pruef') { const [k, saat] = nur.split(','), s = SZ.find((x) => x.k == k), pg = await seite(b, s.s, +ziel || 640, 360); for (let z = 0; z < 3; z++) { await auf(pg, s, +saat); console.log(await pg.evaluate(() => { const A = [], M = MB.M, s0 = M.on; let t; M.on = (k, e) => { if (k == 'point') A.push([+t.toFixed(2), e.team, e.why]); if (k == 'hit' && A.length < 1) A.push([+t.toFixed(3), +e.speed.toFixed(2)]); s0(k, e); }; for (let i = 0; i < 900; i++) { t = i / 60; if (!MB.WH?.l) st.tick(1 / 60 * .82); MB.tick(1 / 60); if (i % 2) uhr(1 / 30); } return JSON.stringify(A); })); } }
  const SC = fs.existsSync(S) ? JSON.parse(fs.readFileSync(S)) : {};
  if (art == 'film') { // alle Abschnitte nacheinander; je Abschnitt eine eigene Seite mit eigener Tonspur ab ihrer Startzeit
    let n = 0; const alt = nur ? nur.split(',') : null, spur = new Float32Array(48000 * 34 * 2);
    const neu = async (sp) => { const pg = await seite(b, sp, 1280, 720); await pg.evaluate(() => MB.snd.init()); await pg.waitForFunction(() => MB.ton[4], null, { timeout: 30000 });
      await pg.evaluate(() => { const o = new OfflineAudioContext(2, 48000 * 14, 48000), ac = new Proxy(o, { get: (t, k) => k == 'currentTime' ? window.FT : k == 'state' ? 'running' : typeof t[k] == 'function' ? t[k].bind(t) : t[k] }), m = o.createGain(), c = o.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 8; c.attack.value = .001; c.release.value = .12; m.gain.value = .9; m.connect(c).connect(o.destination); const h = o.createConvolver(), g = o.createGain(); h.connect(g).connect(m); window.FT = 0; window.OC = o; MB.ton = [ac, m, h, g]; }); return pg; };
    const raum = (pg, m) => pg.evaluate((m) => { const o = MB.ton, n = OC.createConvolver(), g = OC.createGain(); n.connect(g).connect(o[1]); MB.ton = [o[0], o[1], n, g]; MB.snd.raum(m); }, m);
    const bild = async (pg, k) => { const rein = !alt || alt.includes(k); await pg.evaluate((o) => { const r = Math.random; Math.random = window.echt; if (o) MB.frame(); Math.random = r; }, rein); n++; if (rein) await pg.screenshot({ path: `${ziel}/f_${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); };
    const schritt = (pg, sp) => pg.evaluate((sp) => { for (let i = 0; i < 2; i++) { if (sp && !MB.WH?.l && MB.mode == 'game') st.tick(1 / 60 * .82); MB.tick(1 / 60); } uhr(1 / 30); window.FT += 1 / 30; }, sp);
    const zu = async (pg, n0) => { const w = await pg.evaluate(async () => { const b = await OC.startRendering(), u = new Uint8Array(new Float32Array([...b.getChannelData(0)]).buffer), v = new Uint8Array(new Float32Array([...b.getChannelData(1)]).buffer), f = (u) => { let s = ''; for (let i = 0; i < u.length; i += 30000) s += String.fromCharCode(...u.subarray(i, i + 30000)); return btoa(s); }; return [f(u), f(v)]; }); w.forEach((q, c) => { const B = Buffer.from(q, 'base64'), F = new Float32Array(B.buffer, B.byteOffset, B.length / 4), o = Math.round(n0 / FPS * 48000), l = Math.min(F.length, Math.round((n - n0) / FPS * 48000) + 4800); for (let i = 0; i < l; i++) spur[(o + i) * 2 + c] += F[i] * Math.min(1, (l - i) / 4800); }); await pg.close(); };
    for (const s of SZ) {
      if (s.nurbild) continue; const c = SC[s.k], n0 = n, pg = await neu(s.s); await auf(pg, s, c.saat); await pg.evaluate(() => { const P = MB.P.vol; MB.P.vol = 0; for (let i = 0; i < 300; i++) { st.tick(1 / 60 * .82); MB.tick(1 / 60); } MB.P.vol = P; MB.M.pl.forEach((p) => { MB.figBild([], p); MB.ballObj_(p.ball); }); }); await pg.waitForTimeout(300); await pg.waitForLoadState('networkidle'); await auf(pg, s, c.saat); await raum(pg, s.map);
      const start = Math.max(0, s.lupe ? c.t - 1.6 : c.t - s.d + 1.3); await pg.evaluate((k) => { const P = MB.P.vol; MB.P.vol = 0; for (let i = 0; i < k; i++) { if (!MB.WH?.l) st.tick(1 / 60 * .82); MB.tick(1 / 60); if (i % 2) uhr(1 / 30); } MB.P.vol = P; }, Math.round(start * 60));
      for (let i = 0; i < s.d * FPS; i++) { await schritt(pg, 1); await bild(pg, s.k); } console.log(s.k, n); await zu(pg, n0);
    }
    for (const [sp, map, R] of [['tt', 'arena', ['r_hai', 'r_pizza', 'r_drache']], ['bad', 'arena', ['r_drache', 'r_pfanne', 'r_saturn']], ['ten', 'stadion', ['r_saturn', 'r_gitarre', 'r_seraph']]]) { // Sammlung: dieselben Schläger in allen drei Sportarten
      const n0 = n, pg = await neu(sp); await pg.evaluate(async (m) => { MB.menu(); MB.P.map = m; await MB.toMap(m); MB.setPage('coll', 'racket'); document.querySelector('#menu').style.visibility = 'hidden'; }, map); await raum(pg, map); const da = await pg.evaluate((R) => R.filter((k) => MB.RK[k]), R); console.log(sp, da); for (const k of da) await pg.evaluate((k) => MB.rk(k), k); await pg.waitForTimeout(300); await pg.waitForLoadState('networkidle');
      for (const k of da) { await pg.evaluate((k) => { MB.setPage('coll', 'racket', k); MB.cam.ox = 0; MB.snd.spiel('klick', .4); }, k); for (let i = 0; i < 11; i++) { await schritt(pg, 0); await bild(pg, 'sammlung'); } } await zu(pg, n0);
    } console.log('Sammlung', n);
    { const n0 = n, s = { ...SZ[2], map: 'sand', out: 'o_blitz', racket: 'r_saturn' }, pg = await neu('ten'); await auf(pg, s, 5); await raum(pg, 'sand'); await pg.evaluate(() => { const M = MB.M; M.sets = [2, 0]; M.satz = [[6, 4], [6, 3]]; M.last = MB.me; MB.me.win = 'w_pokal'; MB.finish(true); }); await pg.addStyleTag({ content: '#erg,#dlg{visibility:hidden!important}' });
      for (let i = 0; i < 10; i++) await pg.evaluate(() => { for (let i = 0; i < 2; i++) MB.tick(1 / 60); uhr(1 / 30); }); await pg.waitForTimeout(500); await pg.waitForLoadState('networkidle'); for (let i = 0; i < 3.2 * FPS; i++) { await schritt(pg, 0); await bild(pg, 'sieg'); } console.log('Sieg', n); await zu(pg, n0); }
    const o = new Int16Array(spur.length); for (let i = 0; i < o.length; i++) o[i] = Math.max(-1, Math.min(1, spur[i])) * 32767; fs.writeFileSync(ziel + '/ton.raw', Buffer.from(o.buffer));
  }
  if (art == 'bilder') {
    let pg, ps; const will = (n) => !nur || nur.split(',').includes(String(n)), an = async (sp) => { if (ps == sp) return; await pg?.close(); ps = sp; pg = await seite(b, sp, 1600, 900); }, lauf = (sek, sp = 1) => pg.evaluate(([n, sp]) => { for (let i = 0; i < n; i++) { if (sp && !MB.WH?.l && MB.mode == 'game') st.tick(1 / 60 * .82); MB.tick(1 / 60); if (i % 2) uhr(1 / 30); } }, [Math.round(sek * 60), sp]);
    const foto = async (n) => { await pg.evaluate(() => MB.frame()); await pg.screenshot({ path: `${ziel}/${n}.png` }); console.log('Bild', n); }, laden = async () => { await pg.waitForTimeout(500); await pg.waitForLoadState('networkidle'); };
    const szene = async (k, dt, n) => { if (!will(n)) return; const s = SZ.find((x) => x.k == k), c = SC[k]; await an(s.s); await auf(pg, s, c.saat); await lauf(4); await pg.evaluate(() => MB.M.pl.forEach((p) => { MB.figBild([], p); MB.ballObj_(p.ball); })); await laden(); await auf(pg, s, c.saat); await lauf((s.lupe ? c.lup : c.t) + dt); await foto(n); };
    const menue = async (sp, map, f, n, sek = 1.2) => { if (!will(n)) return; await an(sp); await pg.evaluate(async ([map]) => { MB.P.map = map; await MB.toMap(map); MB.P.mode = '1'; MB.P.coins = 1240; MB.P.own = Object.keys(MB.TEIL).filter((k, i) => i % 3 != 1); MB.menu(); }, [map]); await pg.evaluate(f); await lauf(.5, 0); await pg.evaluate(() => MB.frame()); await laden(); await lauf(sek, 0); await foto(n); };
    const E = (k, d) => +(process.env[k] || d);
    await szene('ten', E('T', -.55), 1); await szene('doppel', E('D', -.6), 4); await szene('lupe', E('L', 3), 5);
    await menue('ten', 'rasen', () => { MB.P.mal = 1; MB.setPage('coll', 'out', 'o_dino'); }, 7);
    await szene('tt', E('A', -.35), 2); await menue('tt', 'halle', () => { MB.setPage('play'); MB.P.R[1] = { mmr: 1284, n: 46, w: 29, streak: 4, peak: 1301, log: [{ w: 1, d: 24, m: 1284, o: 'Nova', s: '2:1' }, { w: 1, d: 22, m: 1260, o: 'Eule', s: '2:0' }, { w: 1, d: 26, m: 1238, o: 'Raven', s: '2:1' }, { w: 1, d: 21, m: 1212, o: 'Tobinho', s: '2:0' }, { w: 0, d: -17, m: 1191, o: 'Kiyo', s: '1:2' }, { w: 1, d: 25, m: 1208, o: 'Skylar', s: '2:0' }, { w: 0, d: -19, m: 1183, o: 'Mango', s: '0:2' }, { w: 1, d: 27, m: 1202, o: 'Velo', s: '2:1' }] }; MB.setPage('rank'); }, 9);
    await szene('bad', E('B', -.62), 3);
    if (will(8)) { await menue('bad', 'arena', () => { MB.setPage('shop'); }, 8, .2); await pg.evaluate(() => { MB.P.box.p = 1; MB.rk('r_drache'); MB.boxAuf('p'); MB.BX.u = MB.TEIL.r_drache; MB.frame(); }); await laden(); await lauf(E('Z', 4.6), 0); await foto(8); }
    if (will(6)) { await pg?.close(); const c = await b.newContext({ viewport: { width: 1600, height: 900 } }); pg = await c.newPage(); await pg.goto(URL_); await pg.waitForLoadState('networkidle'); await pg.waitForTimeout(6000); await pg.screenshot({ path: ziel + '/6.png' }); }
  }
  await b.close();
})();
