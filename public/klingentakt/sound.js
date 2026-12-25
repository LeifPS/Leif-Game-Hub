// Song-Uhr und Klingenklänge (alles außer dem Song wird hier berechnet).
const Snd = (() => {
  let ctx, song, src, t0 = 0, mg, lp, sg, haupt, still = false, skew = 0, off = null, vol = .7; const B = {};
  const mkb = (d, f) => { const b = ctx.createBuffer(1, d * ctx.sampleRate | 0, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = f(i / ctx.sampleRate, i); return b; };
  const files = {}; let cur = '';
  // Datei einmal holen, dekodiert liegt immer nur ein Song im Speicher
  async function fetchSong(url, prog) {
    if (files[url]) return files[url]; const r = await fetch(url); if (!r.ok) throw new Error('Song ' + r.status); const total = +r.headers.get('content-length') || 3700000, rd = r.body && r.body.getReader ? r.body.getReader() : null; if (!rd) return files[url] = await r.arrayBuffer();
    const cs = []; let n = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; cs.push(value); n += value.length; if (prog) prog(Math.min(1, n / total)); } const u = new Uint8Array(n); let o = 0; for (const c of cs) { u.set(c, o); o += c.length; } return files[url] = u.buffer;
  }
  async function load(url, firstLoud, prog) {
    if (!ctx) init(); const ab = await fetchSong(url, prog); if (cur === url) return; song = null; cur = url;
    const buf = await new Promise((ok, no) => { const p = ctx.decodeAudioData(ab.slice(0), ok, no); if (p && p.catch) p.catch(no); }); if (cur !== url) return;
    // Browser schneiden den MP3-Vorlauf unterschiedlich ab: am ersten lauten Sample ausrichten
    const a = buf.getChannelData(0), b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a; let i = 0; while (i < buf.sampleRate && Math.abs(a[i] + b[i]) / 2 < .05) i++; skew = i < buf.sampleRate ? i / buf.sampleRate - firstLoud : 0; if (Math.abs(skew) > .15) skew = 0; song = buf;
  }
  function init() {
    const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC({ latencyHint: 'interactive' });
    mg = ctx.createGain(); lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 21000; lp.Q.value = .4; sg = ctx.createGain(); const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -8; cp.ratio.value = 6; cp.attack.value = .002; cp.release.value = .09;
    haupt = ctx.createGain(); haupt.gain.value = still ? 0 : 1; haupt.connect(ctx.destination); mg.connect(lp).connect(haupt); sg.connect(cp).connect(haupt); mg.gain.value = .82; sg.gain.value = vol;
    const TAU = 6.2832, nz = () => Math.random() * 2 - 1;
    const clang = (ps, d, ns) => mkb(d, t => { let s = 0; for (const [f, g, k] of ps) s += Math.sin(TAU * f * t) * g * Math.exp(-t * k); return (s * .5 + nz() * ns * Math.exp(-t * 150)) * Math.min(1, t * 3000); });
    B.c = [0, 1, 2, 3].map(i => { const m = 1 + i * .045; return clang([[2310 * m, .34, 17], [3190 * m, .3, 21], [4470 * m, .3, 26], [5930 * m, .22, 32], [7710 * m, .16, 40], [1240 * m, .16, 24]], .34, .9); });
    B.big = clang([[830, .4, 6], [1270, .34, 7], [1990, .34, 8], [2930, .3, 10], [4210, .26, 13], [6070, .2, 18], [98, .9, 14]], 1.1, 1.1);
    B.miss = mkb(.2, t => (Math.sin(TAU * (150 * t - 210 * t * t)) * .8 + nz() * .25 * Math.exp(-t * 60)) * Math.exp(-t * 20)); B.air = mkb(.13, t => nz() * .3 * Math.sin(Math.min(1, t / .13) * 3.14) ** 2);
    B.knock = mkb(.3, t => (Math.sin(TAU * 118 * t) * .9 + Math.sin(TAU * 236 * t) * .4 + nz() * .5 * Math.exp(-t * 170)) * Math.exp(-t * 24) * Math.min(1, t * 2500)); B.crack = mkb(.7, t => nz() * (Math.exp(-t * 9) * (Math.random() < .12 ? 1 : .12)) + Math.sin(TAU * 70 * t) * Math.exp(-t * 12) * .7);
    { let lo = 0, prev = 0; B.grind = mkb(1, t => { const n = nz(); lo += (n - lo) * .35; const h = lo - prev; prev = lo; return h * .55 * (.75 + .25 * Math.sin(TAU * 11 * t)); }); } // nur Rauschen, kein Ton
  }
  const play = (b, g = 1, when = 0, rate = 1) => { if (!ctx || !b) return; const s = ctx.createBufferSource(), q = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; q.gain.value = g; s.connect(q).connect(sg); s.start(when); return s; };
  let gr = null;
  return {
    load, fetchSong, get ready() { return !!song; }, get ctx() { return ctx; }, get skew() { return skew; }, get dur() { return song ? song.duration : 146; },
    resume() { return ctx.resume(); },
    start(p, lead) { this.stop(); const n = ctx.currentTime + .06; src = ctx.createBufferSource(); src.buffer = song; src.connect(mg); mg.gain.cancelScheduledValues(0); lp.frequency.cancelScheduledValues(0); lp.frequency.setValueAtTime(21000, n); if (p > 0) { mg.gain.setValueAtTime(0, n); mg.gain.linearRampToValueAtTime(.82, n + .5); } else mg.gain.setValueAtTime(.82, n); t0 = n + lead - p; src.start(n + lead, Math.max(0, p + skew)); if (p + skew < 0) t0 += 0; off = null; return n; },
    stop() { if (src) { try { src.stop(); } catch (e) { } src.disconnect(); src = null; } this.grind(false); },
    slow() { const t = ctx.currentTime; if (src) { src.playbackRate.setValueAtTime(1, t); src.playbackRate.linearRampToValueAtTime(.35, t + 1.3); mg.gain.setValueAtTime(mg.gain.value, t); mg.gain.linearRampToValueAtTime(0, t + 1.35); } this.grind(false); },
    // geglättete Songzeit zu einem performance.now()-Zeitpunkt, um die Ausgabeverzögerung bereinigt
    time(pn) { const n = performance.now(), d = ctx.currentTime - n / 1000; if (off === null || Math.abs(d - off) > .06) off = d; else off += (d - off) * .06; const lat = Math.min(.35, ctx.outputLatency || ctx.baseLatency || 0); return pn / 1000 + off - t0 - lat; },
    stumm(b) { still = b; if (haupt) haupt.gain.value = b ? 0 : 1; },
    vol(v) { vol = v; if (sg) sg.gain.value = v; },
    at(t) { return t0 + t; }, clash(m, q, w = 0) { play(B.c[Math.random() * 4 | 0], q ? .34 : .22, w, .96 + Math.random() * .08); }, big(m, w = 0) { play(B.big, .5, w); }, fanfare() { if (!ctx) return; const t = ctx.currentTime, q = ctx.createGain(), b = ctx.createBufferSource(), f = ctx.createBiquadFilter(); b.buffer = B.air; b.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(7000, t + .5); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(.5, t + .25); q.gain.exponentialRampToValueAtTime(.001, t + 1.1); b.connect(f).connect(q).connect(sg); b.start(t); b.stop(t + 1.2); }, howl() { if (!ctx) return; const t = ctx.currentTime, q = ctx.createGain(); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(.3, t + .1); q.gain.exponentialRampToValueAtTime(.001, t + 1.5); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(900, t + .3); f.frequency.exponentialRampToValueAtTime(130, t + 1.4); f.connect(q).connect(sg); for (const d of [1, 1.013, .503]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70 * d, t); o.frequency.linearRampToValueAtTime(118 * d, t + .28); o.frequency.exponentialRampToValueAtTime(42 * d, t + 1.4); o.connect(f); o.start(t); o.stop(t + 1.5); } }, miss() { play(B.miss, .5); const t = ctx.currentTime; lp.frequency.cancelScheduledValues(t); lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(21000, t + .42); }, air() { play(B.air, .5); }, knock(inS) { play(B.knock, .9, ctx.currentTime + inS); }, crack() { play(B.crack, .8); },
    grind(on) { if (on && !gr && ctx) { gr = play(B.grind, .16); gr.loop = true; } else if (!on && gr) { try { gr.stop(); } catch (e) { } gr = null; } }
  };
})();
