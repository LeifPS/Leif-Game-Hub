"""Klänge von Federleicht -> public/federleicht/klang.mp3 und Tabelle (Start, Länge) für game.js.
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
def main():
    alt = json.loads(re.search(r'const KLANG=(\{.*?\});', open(P + '/netzkante/game.js', encoding='utf8').read())[1]); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', P + '/netzkante/klang.mp3', '-ac', '1', '-ar', str(SR), '/tmp/alt.wav'], check=True); _, a = wf.read('/tmp/alt.wav'); a = a / 32768.; t0 = np.argmax(np.abs(a[:int(.25 * SR)])) - 4
    ECHT[:] = [x[max(0, np.argmax(np.abs(x) > .1 * np.abs(x).max()) - 15):] for n in ('hit', 'hart') for v, d in alt[n] for x in [a[t0 + int(v * SR):t0 + int((v + d) * SR)]]]
    K = {'hit': [treffer(0) for _ in range(7)], 'hart': [treffer(1) for _ in range(6)], 'boden': [boden() for _ in range(5)], 'schritt': [schritt() for _ in range(6)], 'quietsch': [quietsch() for _ in range(7)]}
    for n, L in alt.items():
        if n not in K and n != 'tisch': K[n] = [a[t0 + int(v * SR):t0 + int((v + d + .02) * SR)] for v, d in L]
    aus = [np.zeros(int(.3 * SR))]; aus[0][4] = .98; z = len(aus[0]); tab = {}
    for n, L in K.items():
        for i, x in enumerate(L): d = alt[n][i][1] if n in alt and n not in ('hit', 'hart', 'boden') else len(x) / SR; tab.setdefault(n, []).append([round(z / SR, 5), round(d, 4)]); p = np.zeros(int(.06 * SR)); aus += [x, p]; z += len(x) + len(p)
    wf.write('/tmp/klang.wav', SR, (np.clip(np.concatenate(aus), -1, 1) * 32767).astype(np.int16)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/klang.wav', '-c:a', 'libmp3lame', '-b:a', '112k', P + '/federleicht/klang.mp3'], check=True); json.dump(tab, open(sys.argv[2], 'w'), separators=(',', ':')); print({k: len(v) for k, v in tab.items()}, z / SR)
main()
