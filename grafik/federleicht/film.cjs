// Dreht den Trailer und die Hub-Screenshots im Spiel selbst: feste Zufallsfolge, eigene Uhr, Ton im OfflineAudioContext.
// node film.cjs suche            sucht Ballwechsel, die gut aussehen (schreibt szenen.json)
// node film.cjs film ziel        rendert die Bilder nach ziel/f_00001.jpg und den Ton nach ziel/ton.wav
// node film.cjs bilder ziel      macht die Screenshots 1600x900
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs'), URL_ = process.env.SPIEL || 'http://localhost:8123/federleicht/index.html#test', S = process.env.SZENEN || '/tmp/szenen.json';
const [, , art, ziel, nur] = process.argv, FPS = 30;
const P0 = { seen: 1, sets: 3, pkt: 11, wh: 0, help: 1, vol: 70, mus: 0, gfx: 'hoch', nr: 7, haut: 2, fris: 1 };
// je Szene: Map, Modus, Stärke, Teile, Dauer
const SZ = [
  { k: 'halle', map: 'halle', mode: '1', lvl: 2, d: 5.6, racket: 'r_klassik', out: 'o_rot', fx: 'e_konfetti', tab: 't_map' },
  { k: 'dach', map: 'dach', mode: '1', lvl: 3, d: 5.4, racket: 'r_eq', out: 'o_neon', fx: 'e_blitz', tab: 't_map', spur: 's_komet' },
  { k: 'arena', map: 'arena', mode: '2', lvl: 3, d: 5.6, racket: 'r_seraph', out: 'o_galaxie', fx: 'e_licht', tab: 't_map' },
  { k: 'lupe', map: 'garten', mode: '1', lvl: 2, d: 8.2, racket: 'r_klassik', out: 'o_blau', fx: 'e_federn', tab: 't_map', lupe: 1 },
];
async function seite(b, w, h, dsf = 1) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf }), pg = await c.newPage(); pg.on('pageerror', (e) => console.log('Fehler', e.stack.slice(0, 400)));
  await c.addInitScript((p) => { localStorage.setItem('federleicht', JSON.stringify(p)); window.echt = Math.random; window.saat = (s) => { let x = s >>> 0; Math.random = () => { x = (x + 0x6D2B79F5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }; }, P0);
  await pg.goto(URL_); await pg.waitForFunction(() => window.FL && FL.mode == 'menu', null, { timeout: 120000 }); await pg.evaluate(fs.readFileSync(__dirname + '/testspieler.js', 'utf8'));
  await pg.evaluate(() => { for (const k in FL.snd) if (typeof FL.snd[k] == 'function') { const f = FL.snd[k]; FL.snd[k] = function (...a) { const r = Math.random; Math.random = window.echt; try { return f.apply(this, a); } finally { Math.random = r; } }; } });
  await pg.evaluate(() => { // eigene Uhr für Zeitgeber und CSS-Animationen
    window.VT = 0; const Z = []; window.setTimeout = (f, d = 0) => (Z.push([window.VT + d / 1000, f]), Z.length); window.uhr = (dt) => { window.VT += dt; for (const z of Z) if (z[1] && z[0] <= window.VT) { const f = z[1]; z[1] = null; f(); } for (const a of document.getAnimations()) { if (a.playState == 'running') a.pause(); a.currentTime = (a.vt0 ??= (window.VT, window.VT)) == null ? 0 : (window.VT - a.vt0) * 1000; const E = a.effect?.getComputedTiming?.().endTime; if (E && a.currentTime >= E && isFinite(E)) a.finish(); } };
  });
  return pg;
}
const auf = (pg, s, saat) => pg.evaluate(async ([s, saat]) => { FL.menu(); const P = FL.P; Object.assign(P, { map: s.map, mode: s.mode, lvl: s.lvl, racket: s.racket, out: s.out, fx: s.fx, tab: s.tab, spur: s.spur || 's_std', wh: s.lupe ? 1 : 0, win: 'w_pokal', ball: s.ball || 'b_weiss', net: s.net || 'n_std' }); window.ZLTEST = s.lupe; await FL.toMap(s.map); FL.rk(s.racket); FL.figO(s.out, '210'); saat != null && window.saat(saat); FL.start(); FL.kamSofort(); FL.tick(1 / 60); FL.kamSofort(); FL.tick(1 / 60); Object.assign(FL.ctrl, { tx: 0, ty: -.3, px: 0, py: -.3 }); window.st = mensch({ un: .03 }); }, [s, saat]);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  if (art == 'suche') {
    const pg = await seite(b, 640, 360), alt = fs.existsSync(S) ? JSON.parse(fs.readFileSync(S)) : {};
    for (const s of SZ) {
      if (nur && nur != s.k) continue; let best = null;
      for (let saat = 1; saat <= (s.lupe ? 160 : 90); saat++) {
        await auf(pg, s, saat);
        const r = await pg.evaluate((s) => { const M = FL.M, A = [];  let tot = '', v = 0, t0 = null, lup = 0, smash = 0; for (let i = 0; i < 60 * 15; i++) { if (!FL.WH?.l) st.tick(1 / 60 * .82); FL.tick(1 / 60); if (i % 2) uhr(1 / 30); if (FL.M != M || FL.mode != 'game') break; const t = i / 60; if (M.phase == 'rally' && tot != 'rally') { t0 = t; } if (FL.WH?.l && !lup) lup = t; if (M.phase == 'dead' && tot != 'dead') A.push({ t, t0, ral: M.rally, ich: M.last == FL.me, w: M.score[0] > (A.at(-1)?.s0 ?? 0), s0: M.score[0], v: Math.round(M.stats?.fast || 0), lup: 0, n: M.last?.schlag || '' }); if (lup && A.length) { A.at(-1).lup ||= lup; } if (!FL.WH?.l) lup = 0; tot = M.phase; } return A; }, s);
        for (const a of r) { if (!a.w || !a.ich) continue; const dau = a.t - a.t0; let g = a.ral >= 4 && a.ral <= 9 ? 3 : 0; g += Math.min(3, a.v / 100); if (!s.lupe) g -= Math.abs(dau - (s.d - 1.3)) * .8; else g += a.lup ? 8 : -9; if (!best || g > best.g) best = { ...a, g, saat }; }
      }
      console.log(s.k, JSON.stringify(best)); alt[s.k] = best; fs.writeFileSync(S, JSON.stringify(alt));
    }
  }
  const SC = fs.existsSync(S) ? JSON.parse(fs.readFileSync(S)) : {};
  if (art == 'film') {
    const pg = await seite(b, 1280, 720); await pg.evaluate(() => FL.snd.init()); await pg.waitForFunction(() => FL.ton[4], null, { timeout: 30000 });
    await pg.evaluate(() => { const o = new OfflineAudioContext(2, 48000 * 32, 48000), ac = new Proxy(o, { get: (t, k) => k == 'currentTime' ? window.FT : k == 'state' ? 'running' : typeof t[k] == 'function' ? t[k].bind(t) : t[k] }), m = o.createGain(), c = o.createDynamicsCompressor(), h = o.createConvolver(), g = o.createGain(); c.threshold.value = -9; c.ratio.value = 8; c.attack.value = .001; c.release.value = .12; m.gain.value = .9; m.connect(c).connect(o.destination); h.connect(g).connect(m); window.FT = 0; window.OC = o; FL.ton = [ac, m, h, g]; });
    let n = 0; const alt = nur ? nur.split(',') : null, bild = async (rein) => { const pk = await pg.evaluate((o) => { const r = Math.random; Math.random = window.echt; if (o) FL.frame(); Math.random = r; const M = FL.M, q = FL.mode == 'game' && M.phase == 'dead' && window.vorher != 'dead' ? M.score.join(':') : FL.WH?.l && !window.lu ? 'Lupe' : ''; window.vorher = M.phase; window.lu = FL.WH?.l; return q; }, rein); n++; if (pk) console.log('  Bild', n, pk); if (rein) await pg.screenshot({ path: `${ziel}/f_${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); };
    const schritt = (sp) => pg.evaluate((sp) => { for (let i = 0; i < 2; i++) { if (sp && !FL.WH?.l && FL.mode == 'game') st.tick(1 / 60 * .82); FL.tick(1 / 60); } uhr(1 / 30); window.FT += 1 / 30; }, sp);
    const raum = (m) => pg.evaluate((m) => { FL.ton[2].k = null; const o = FL.ton; const n = OC.createConvolver(), g = OC.createGain(); n.connect(g).connect(o[1]); FL.ton = [o[0], o[1], n, g]; FL.snd.raum(m); }, m);
    for (const s of nur == 'nursieg' ? [] : SZ) {
      const c = SC[s.k]; if (!c) continue; await auf(pg, s, c.saat); await pg.evaluate(() => { const P = FL.P.vol; FL.P.vol = 0; for (let i = 0; i < 300; i++) { st.tick(1 / 60 * .82); FL.tick(1 / 60); } FL.P.vol = P; FL.ballObj_('b_weiss'); FL.M.pl.forEach((p) => { FL.figBild([], p); FL.ballObj_(p.ball); }); }); await pg.waitForTimeout(300); await pg.waitForLoadState('networkidle'); await auf(pg, s, c.saat); await raum(s.map);
      const start = Math.max(0, s.lupe ? c.t - 1.2 : c.t - s.d + 1.25), leise = await pg.evaluate((k) => { const v = FL.ton[1].gain, P = FL.P.vol; FL.P.vol = 0; for (let i = 0; i < k; i++) { if (!FL.WH?.l) st.tick(1 / 60 * .82); FL.tick(1 / 60); if (i % 2) { const z = window.FT; uhr(1 / 30); window.FT = z; } } FL.P.vol = P; }, Math.round(start * 60));
      for (let i = 0; i < s.d * FPS; i++) { await schritt(1); await bild(!alt || alt.includes(s.k)); } console.log(s.k, n);
    }
    // Sammlung: Schläger im Wechsel, ohne Menü
    await pg.evaluate(async () => { FL.menu(); FL.P.map = 'arena'; await FL.toMap('arena'); FL.setPage('coll', 'racket'); document.querySelector('#menu').style.visibility = 'hidden'; }); await raum('arena');
    const R = ['r_hai', 'r_pfanne', 'r_blume', 'r_nachtkatze', 'r_saturn', 'r_gitarre', 'r_seraph', 'r_drache'].filter(Boolean), da = await pg.evaluate((R) => R.filter((k) => FL.RK[k]), R); console.log('Schläger', da);
    for (const k of da) await pg.evaluate((k) => FL.rk(k), k); await pg.waitForLoadState('networkidle');
    for (const k of da) { await pg.evaluate((k) => { FL.setPage('coll', 'racket', k); FL.cam.ox = 0; FL.snd.spiel('klick', .4); }, k); for (let i = 0; i < 13; i++) { await schritt(0); await bild(!alt || alt.includes('sammlung')); } } console.log('Sammlung', n);
    // Sieg
    await pg.evaluate(() => { document.querySelector('#menu').style.visibility = ''; }); await auf(pg, { ...SZ[2], mode: '1', out: 'o_blitz', racket: 'r_saturn' }, 5); await raum('arena');
    await pg.evaluate(() => { const M = FL.M; M.sets = [2, 0]; M.satz = [[11, 7], [11, 8]]; M.score = [11, 8]; M.last = FL.me; FL.me.win = 'w_pokal'; FL.finish(true); }); await pg.addStyleTag({ content: '#erg,#dlg{visibility:hidden!important}' });
    for (let i = 0; i < 10; i++) await pg.evaluate(() => { const z = window.FT; for (let i = 0; i < 2; i++) FL.tick(1 / 60); uhr(1 / 30); window.FT = z; });
    for (let i = 0; i < 3.4 * FPS; i++) { await schritt(0); await bild(!alt || alt.includes('sieg') || alt.includes('nursieg')); } console.log('Sieg', n);
    const w = await pg.evaluate(async () => { const b = await OC.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), o = new Int16Array(l.length * 2); for (let i = 0; i < l.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, l[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, r[i])) * 32767; } const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 30000) s += String.fromCharCode(...u.subarray(i, i + 30000)); return btoa(s); });
    fs.writeFileSync(ziel + '/ton.raw', Buffer.from(w, 'base64'));
  }
  if (art == 'bilder') {
    const pg = await seite(b, 1600, 900), lauf = (sek, sp = 1) => pg.evaluate(([n, sp]) => { for (let i = 0; i < n; i++) { if (sp && !FL.WH?.l && FL.mode == 'game') st.tick(1 / 60 * .82); FL.tick(1 / 60); if (i % 2) uhr(1 / 30); } }, [Math.round(sek * 60), sp]);
    const foto = async (n) => { if (nur && !nur.split(',').includes(String(n))) return; await pg.evaluate(() => FL.frame()); await pg.screenshot({ path: `${ziel}/${n}.png` }); console.log('Bild', n); }, laden = async () => { await pg.waitForTimeout(400); await pg.waitForLoadState('networkidle'); };
    const szene = async (k, dt, n) => { const s = SZ.find((x) => x.k == k), c = SC[k]; await auf(pg, s, c.saat); await lauf(4); await pg.evaluate(() => FL.M.pl.forEach((p) => { FL.figBild([], p); FL.ballObj_(p.ball); })); await laden(); await auf(pg, s, c.saat); await lauf(c.t + dt); await foto(n); };
    await szene('arena', +process.env.A || -.62, 1); await szene('halle', +process.env.H || -.75, 2); await szene('dach', +process.env.D || .28, 4); await szene('lupe', +process.env.G || -1.5, 6);
    await lauf(-(+process.env.G || -1.5) + (+process.env.L || 5.1)); await foto(5);
    const menue = async (map, f, n, sek = 1.2) => { await pg.evaluate(async ([map]) => { FL.P.map = map; await FL.toMap(map); FL.P.mode = '1'; FL.P.coins = 1240; FL.P.own = Object.keys(FL.TEIL).filter((k, i) => i % 3 != 1); FL.menu(); }, [map]); await pg.evaluate(f); await lauf(.5, 0); await pg.evaluate(() => FL.frame()); await laden(); await lauf(sek, 0); await foto(n); };
    await menue('halle', () => { FL.P.mal = 1; FL.setPage('coll', 'out', 'o_dino'); }, 7);
    await menue('garten', () => { FL.setPage('play'); FL.P.R[1] = { mmr: 1284, n: 46, w: 29, streak: 4, peak: 1301, log: [{ w: 1, d: 24, m: 1284, o: 'Nova', s: '2:1' }, { w: 1, d: 22, m: 1260, o: 'Eule', s: '2:0' }, { w: 1, d: 26, m: 1238, o: 'Raven', s: '2:1' }, { w: 1, d: 21, m: 1212, o: 'Tobinho', s: '2:0' }, { w: 0, d: -17, m: 1191, o: 'Kiyo', s: '1:2' }, { w: 1, d: 25, m: 1208, o: 'Skylar', s: '2:0' }, { w: 0, d: -19, m: 1183, o: 'Mango', s: '0:2' }, { w: 1, d: 27, m: 1202, o: 'Velo', s: '2:1' }] }; FL.setPage('rank'); }, 3);
    await menue('dach', () => { FL.setPage('shop'); FL.P.box.p = 1; const O = FL.TEIL.r_drache; FL.rk('r_drache'); for (const k in FL.LOSE) ; window.zieh0 = O; }, 0, .2);
await pg.evaluate(() => { FL.boxAuf('p'); FL.BX.u = FL.TEIL.r_drache; FL.frame(); }); console.log('Zug', await pg.evaluate(() => [FL.BX?.u?.k])); await laden(); await lauf(+process.env.B || 4.6, 0); await foto(8);
    await auf(pg, { ...SZ[1], map: 'halle', out: 'o_holo', racket: 'r_krone' }, 5); await pg.evaluate(() => { const M = FL.M; M.stats.fast = 312; M.stats.longest = 17; M.stats.smash = 11; M.sets = [2, 1]; M.satz = [[11, 8], [9, 11], [11, 6]]; M.score = [11, 6]; M.last = FL.me; FL.me.win = 'w_pokal'; FL.finish(true); }); await laden(); await lauf(+process.env.E || 5.5, 0); await foto(9);
  }
  await b.close();
})();
