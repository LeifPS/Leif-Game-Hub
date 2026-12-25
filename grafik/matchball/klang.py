"""Klänge von Matchball -> public/matchball/klang.mp3 und Tabelle (Start, Länge) für game.js.
Schläger, Boden, Schritte und Schuhquietschen entstehen hier (Schwingungsmodell der Besaitung plus kurze Anschläge aus
VSCO 2 Community Edition, CC0); alles Übrige (Menü, Applaus, Effekte) kommt aus der CC0-Klangdatei von Netzkante.
Aufruf: python3 klang.py PFAD_ZU_VSCO2 klang.json"""
import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, glob, re, os, sys, json, subprocess
SR = 44100; V = sys.argv[1]; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public'); R = np.random.default_rng(7)
def lies(p):
    r, d = wf.read(p); d = d.astype(float); d /= np.abs(d).max(); d = d.mean(1) if d.ndim == 2 else d; d = sg.resample_poly(d, SR, r) if r != SR else d; i = np.argmax(np.abs(d) > .04); return d[max(0, i - 20):]
def bp(x, a, b, o=2): return sg.sosfilt(sg.butter(o, [a, min(b, 20000)], 'band', fs=SR, output='sos'), x)
def lp(x, a, o=2): return sg.sosfilt(sg.butter(o, a, 'low', fs=SR, output='sos'), x)
def T(d): return np.arange(int(d * SR)) / SR
def modi(d, L): t = T(d); return sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t / z) for f, a, z, p in L)
def rein(y, x, g, v=0): n = min(len(y) - v, len(x)); y[v:v + n] += g * x[:n]; return y
def fertig(y, s, aus=.01): n = int(aus * SR); y = y.copy(); y[-n:] *= np.linspace(1, 0, n); y[:12] *= np.linspace(0, 1, 12); return y / np.abs(y).max() * s
CL = [lies(p) for p in sorted(glob.glob(V + '/Percussion/Claves1_Hit*'))]; LO = [lies(p) for p in sorted(glob.glob(V + '/Percussion/LogDrumHi_*'))]; PZ = [lies(p) for p in sorted(glob.glob(V + '/Strings/Solo Violin/Pizz/*_A6_f_*'))]; CO = [lies(p) for p in sorted(glob.glob(V + '/Percussion/Conga-HitN*'))]
def bett(d, f, hart):  # Saitenbett: gespannte ovale Membran, Grundton je nach Bespannung, stark gedämpft durch den Kork
    V_ = [(1, 1, .013), (1.42, .55, .010), (1.63, .5, .009), (2.05, .42, .008), (2.31, .34, .007), (2.74, .27, .006), (3.3, .22, .005), (4.1, .16, .004), (5.2, .11, .003)]
    return modi(d, [(f * k * (1 + R.normal() * .012), a * k ** (.35 * hart) * (1 + R.normal() * .12), z * (1.15 - .2 * hart), R.uniform(0, .5)) for k, a, z in V_])
ECHT = []  # aufgenommene Schlägertreffer aus der CC0-Klangdatei von Netzkante
def treffer(hart):
    d = .16; y = np.zeros(int(d * SR)); f = R.uniform(1010, 1160) * (1.08 if hart else 1); t = T(d)
    rein(y, bett(d, f, hart), .6); rein(y, bp(R.normal(size=len(t)), 1800, 11000 if hart else 6500) * np.exp(-t / (.0022 if hart else .0014)), .55 + .55 * hart)  # Kork auf Saite
    c = CL[R.integers(len(CL))]; rein(y, bp(c, 700, 6000) / np.abs(bp(c, 700, 6000)).max() * np.exp(-np.arange(len(c)) / SR / .010), .35)
    z = PZ[R.integers(len(PZ))]; z = bp(z, 900, 9000); rein(y, z / np.abs(z[:8000]).max() * np.exp(-np.arange(len(z)) / SR / .022), .22)  # Nachsirren der Saiten
    rein(y, modi(d, [(R.uniform(255, 300), 1, .016, 0), (R.uniform(520, 600), .5, .012, .3)]), .32 + .30 * hart)  # Rahmen und Schaft
    e = ECHT[R.integers(len(ECHT))]; e = bp(np.interp(np.arange(0, len(e), 1.12 if hart else 1.0), np.arange(len(e)), e), 500, 9000); rein(y, e / np.abs(e).max() * np.exp(-np.arange(len(e)) / SR / .020), .85)
    if hart: k = bp(R.normal(size=len(t)), 500, 3200) * np.exp(-t / .006); rein(y, k / np.abs(k).max(), .6); y = np.tanh(y * 1.5)
    return fertig(y, .92 if hart else .8, .04)
def boden():  # Kork tippt auf, dann rasseln die Federn kurz nach
    d = .22; y = np.zeros(int(d * SR)); k = LO[R.integers(len(LO))]; k = lp(k, 1500); rein(y, k / np.abs(k).max() * np.exp(-np.arange(len(k)) / SR / .014), .8); t = T(d)
    rein(y, modi(d, [(R.uniform(170, 210), 1, .018, 0), (R.uniform(640, 760), .4, .008, 0)]), .6); rein(y, bp(R.normal(size=len(t)), 1500, 7000) * np.exp(-t / .002), .25)
    for i in range(R.integers(2, 4)): v = int((.045 + .038 * i + R.uniform(0, .015)) * SR); n = T(.05); rein(y, bp(R.normal(size=len(n)), 1800, 6500) * np.exp(-n / .006), .09 / (i + 1), v); rein(y, modi(.05, [(R.uniform(500, 700), 1, .006, 0)]), .16 / (i + 1), v)
    return fertig(y, .7, .05)
def schritt():  # Gummisohle auf Schwingboden
    d = .17; t = T(d); y = np.zeros(len(t)); k = lp(CO[R.integers(len(CO))], 420); rein(y, k / np.abs(k).max() * np.exp(-np.arange(len(k)) / SR / .030), .8); rein(y, modi(d, [(R.uniform(78, 98), 1, .035, 0)]), .7); h = np.sin(np.pi * np.clip(t / .035, 0, 1)) ** 1.5; rein(y, bp(R.normal(size=len(t)), 350, 2600) * h, .16); return fertig(y, .8, .05)
def quietsch():  # Haftgleiten: rauer, kurz hochgezogener Ton mit Obertönen
    d = R.uniform(.075, .15); t = T(d); f0 = R.uniform(1150, 1750); f = f0 * (1 + R.uniform(.10, .38) * (t / d) ** R.uniform(.6, 1.6)) * (1 + .012 * lp(R.normal(size=len(t)), 90) / .05); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + k) / k ** .85 for k in range(1, 7)); am = 1 + .55 * lp(R.normal(size=len(t)), 160) / .08; y = y * np.clip(am, .1, 2.5) + .5 * bp(R.normal(size=len(t)), 1500, 6000); y = bp(y, 900, 6500); h = np.minimum(1, t / .010) * np.minimum(1, (d - t) / .030) ** 1.3; return fertig(y * h, .55, .006)
def tennis(hart):
    """Tennisschlag: tiefer gespanntes Saitenbett, dumpfer Filzball, bei harten Schlägen mit Knall"""
    d = .20; y = np.zeros(int(d * SR)); t = T(d); f = R.uniform(455, 530) * (1.10 if hart else 1)
    b = modi(d, [(f * k * (1 + R.normal() * .012), a * (1 + R.normal() * .1), z * 1.25, R.uniform(0, .4)) for k, a, z in ((1, 1, .017), (1.47, .6, .013), (2.02, .42, .010), (2.6, .30, .008), (3.4, .20, .006), (4.6, .13, .004))]); rein(y, b, .75)
    rein(y, modi(d, [(R.uniform(128, 160), 1, .024, 0), (R.uniform(240, 290), .7, .016, .2)]), .62 + .25 * hart)  # Filzball staucht sich
    rein(y, bp(R.normal(size=len(t)), 900, 7500 if hart else 4200) * np.exp(-t / (.0030 if hart else .0020)), .60 + .7 * hart)
    k = LO[R.integers(len(LO))]; k = bp(k, 200, 2600); rein(y, k / np.abs(k).max() * np.exp(-np.arange(len(k)) / SR / .016), .45)
    e = ECHT[R.integers(len(ECHT))]; e = bp(np.interp(np.arange(0, len(e), .62), np.arange(len(e)), e), 250, 6000); rein(y, e / np.abs(e).max() * np.exp(-np.arange(len(e)) / SR / .026), .75)
    z = PZ[R.integers(len(PZ))]; z = bp(z, 700, 5000); rein(y, z / np.abs(z[:8000]).max() * np.exp(-np.arange(len(z)) / SR / .030), .10)
    if hart: q = bp(R.normal(size=len(t)), 350, 2600) * np.exp(-t / .008); rein(y, q / np.abs(q).max(), .7); y = np.tanh(y * 1.6)
    return fertig(y, .92 if hart else .8, .05)
def aufsprung(art):
    """Tennisball springt auf: hart = trockenes Pock, sand = gedämpft mit Körnern, rasen = weich"""
    d = .20; y = np.zeros(int(d * SR)); t = T(d); f = R.uniform(150, 178)
    rein(y, modi(d, [(f, 1, .030, 0), (f * 2.1, .55, .018, .2), (f * 3.4, .30, .010, 0), (R.uniform(850, 980), .22, .007, 0)]), .9)
    k = LO[R.integers(len(LO))]; k = lp(k, 1100); rein(y, k / np.abs(k).max() * np.exp(-np.arange(len(k)) / SR / .020), .5); n = R.normal(size=len(t))
    if art == 'hart': rein(y, bp(n, 1200, 7000) * np.exp(-t / .0022), .55)
    if art == 'sand': y = lp(y, 1500); rein(y, bp(n, 2200, 9000) * np.exp(-t / .020) * (1 + .7 * np.sin(2 * np.pi * 63 * t)), .16)
    if art == 'rasen': y = lp(y, 900); rein(y, bp(n, 1500, 5000) * np.exp(-t / .010), .10)
    return fertig(y, .75, .05)
def rutsch():  # Rutschen und Schritte auf Sand
    d = R.uniform(.20, .30); t = T(d); h = np.minimum(1, t / .02) * np.exp(-np.maximum(0, t - .06) / .07); return fertig(bp(R.normal(size=len(t)), 1300, 7500) * h * np.clip(1 + .6 * lp(R.normal(size=len(t)), 60) / .05, .2, 2.4), .5, .05)
def lade(pfad, tabelle):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pfad, '-ac', '1', '-ar', str(SR), '/tmp/alt.wav'], check=True); _, a = wf.read('/tmp/alt.wav'); a = a / 32768; t0 = np.argmax(np.abs(a[:int(.3 * SR)])) - 4
    return {n: [a[t0 + int(v * SR):t0 + int((v + d + .02) * SR)] for v, d in L] for n, L in tabelle.items()}
def main():
    lies_t = lambda s: json.loads(re.search(r'const KLANG=(\{.*?\});', open(P + '/' + s + '/game.js', encoding='utf8').read())[1])
    TN, TF = lies_t('netzkante'), lies_t('federleicht'); nk, fl = lade(P + '/netzkante/klang.mp3', TN), lade(P + '/federleicht/klang.mp3', TF); ECHT[:] = [x[max(0, np.argmax(np.abs(x) > .1 * np.abs(x).max()) - 15):] for n in ('hit', 'hart') for x in nk[n]]
    K = dict(fl); D = {n: [d for _, d in L] for n, L in TF.items()}
    for n in ('hit', 'hart', 'boden'): K[n + '_tt'] = nk[n]; D[n + '_tt'] = [d for _, d in TN[n]]
    K['tisch'] = nk['tisch']; D['tisch'] = [d for _, d in TN['tisch']]
    for n, L in {'hit_ten': [tennis(0) for _ in range(6)], 'hart_ten': [tennis(1) for _ in range(6)], 'auf_hart': [aufsprung('hart') for _ in range(4)], 'auf_sand': [aufsprung('sand') for _ in range(4)], 'auf_rasen': [aufsprung('rasen') for _ in range(4)], 'rutsch': [rutsch() for _ in range(5)]}.items(): K[n] = L; D[n] = [len(x) / SR for x in L]
    aus = [np.zeros(int(.3 * SR))]; aus[0][4] = .98; z = len(aus[0]); tab = {}
    for n, L in K.items():
        for x, d in zip(L, D[n]): tab.setdefault(n, []).append([round(z / SR, 5), round(d, 4)]); p = np.zeros(int(.06 * SR)); aus += [x, p]; z += len(x) + len(p)
    wf.write('/tmp/klang.wav', SR, (np.clip(np.concatenate(aus), -1, 1) * 32767).astype(np.int16)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/klang.wav', '-c:a', 'libmp3lame', '-b:a', '112k', P + '/matchball/klang.mp3'], check=True); json.dump(tab, open(sys.argv[2], 'w'), separators=(',', ':')); print({k: len(v) for k, v in tab.items()}, round(z / SR, 1), 's')
main()
