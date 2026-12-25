"""Menümusik von Federleicht: eigene Komposition, 32 Takte in D-Dur als nahtlose Schleife.
Instrumente: VSCO 2 Community Edition (CC0). Aufruf: python3 musik.py PFAD_ZU_VSCO2 klang_netzkante.mp3"""
import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, glob, re, os, sys, subprocess
SR = 44100; V = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'federleicht')
BPM = 104; B = 60 / BPM; TAKTE = 32; L = TAKTE * 4 * B
def lies(p):
    r, d = wf.read(p); d = d.astype(float) / (32768. if d.dtype == np.int16 else 2147483648. if d.dtype == np.int32 else 1.); d = d[:, None] if d.ndim == 1 else d; d = np.repeat(d, 2, 1) if d.shape[1] == 1 else d[:, :2]
    if r != SR: d = sg.resample_poly(d, SR, r, axis=0)
    m = np.abs(d).max(1); i = np.argmax(m > m.max() * .03); return d[max(0, i - 60):]
NAMEN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def f0(d, soll):
    x = d[2000:2000 + 32768].mean(1); x = x * np.hanning(len(x)); X = np.abs(np.fft.rfft(x, 262144)); f = np.fft.rfftfreq(262144, 1 / SR); best = None
    for o in (-24, -12, 0, 12, 24):
        for c in np.arange(-.7, .71, .05): g = 440 * 2 ** ((soll + o + c - 69) / 12); s = sum(np.interp(g * k, f, X) / k ** .6 for k in (1, 2, 3, 4)) - .5 * sum(np.interp(g * k, f, X) for k in (.5, 1.5)); best = max(best or (-1, 0), (s, soll + o + c))
    return best[1]
class Inst:
    def __init__(s, muster, g=1., pan=0, dauer=None, aus=.12, oktave=0):
        s.t = []; s.g = g; s.pan = pan; s.dauer = dauer; s.aus = aus
        for p in sorted(glob.glob(os.path.join(V, muster))):
            m = re.search(r'_([A-G])(#?)(\d)', os.path.basename(p)); 
            if not m: continue
            n = 12 * (int(m[3]) + 1) + NAMEN[m[1]] + (1 if m[2] else 0); d = lies(p); r = f0(d, n + oktave); s.t.append((r, d / np.abs(d).max()))
        print(muster, len(s.t), 'Töne', [round(t[0], 1) for t in s.t][:12])
    def ton(s, spur, zeit, n, l, v=1., pan=None):
        nah = min(abs(t[0] - n) for t in s.t); K = [t for t in s.t if abs(t[0] - n) < nah + .3]; r, d = K[int(zeit * 7.3) % len(K)]; k = 2 ** ((n - r) / 12); m = min(len(d) - 2, int((l + s.aus + .6) * SR * k)); y = np.stack([np.interp(np.arange(int(m / k)) * k, np.arange(m + 1), d[:m + 1, c]) for c in (0, 1)], 1)
        le = int((l + s.aus) * SR); y = y[:le].copy(); f = min(len(y), int(s.aus * SR)); y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.6; p = s.pan if pan is None else pan; y *= s.g * v * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * 1.41; i = int(zeit * SR); spur[i:i + len(y)] += y[:len(spur) - i]
def schlag(muster): return [d / np.abs(d).max() for d in map(lies, sorted(glob.glob(os.path.join(V, muster))))]
def setze(spur, L_, zeit, v, pan=0, k=1., l=None): d = L_[int(zeit * 5.7) % len(L_)]; d = d if k == 1 else np.stack([np.interp(np.arange(int(len(d) / k)) * k, np.arange(len(d)), d[:, c]) for c in (0, 1)], 1); d = d[:int(l * SR)] * np.linspace(1, 0, min(len(d), int(l * SR)))[:, None] ** .7 if l else d; i = int(zeit * SR); d = d * v * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.41; spur[i:i + len(d)] += d[:len(spur) - i]
AK = {'D': [50, 62, 66, 69, 74], 'A/C#': [49, 61, 64, 69, 73], 'Bm7': [47, 62, 66, 69, 74], 'G': [43, 62, 67, 71, 74], 'D/F#': [42, 62, 66, 69, 74], 'Em7': [40, 62, 64, 67, 71], 'A7': [45, 61, 64, 67, 73], 'F#m': [42, 61, 66, 69, 73], 'A': [45, 61, 64, 69, 73], 'Bm': [47, 62, 66, 71, 74], 'E7/G#': [44, 62, 64, 68, 71]}
TEIL_A = ['D', 'A/C#', 'Bm7', 'G', 'D/F#', 'G', 'Em7', 'A7']; TEIL_A2 = ['D', 'A/C#', 'Bm7', 'F#m', 'G', 'D/F#', ('Em7', 'A7'), 'D']; TEIL_B = ['G', 'A', 'F#m', 'Bm', 'G', 'E7/G#', 'A', 'A7']
MEL_A = [[(78, 1), (81, .5), (78, .5), (76, .5), (74, .5), (76, 1)], [(76, 1.5), (73, .5), (69, 1), (0, 1)], [(74, 1), (78, .5), (74, .5), (71, .5), (73, .5), (74, 1)], [(71, 2), (0, .5), (67, .5), (69, .5), (71, .5)], [(69, .5), (74, .5), (78, 1), (81, 1), (78, 1)], [(79, 1.5), (78, .5), (76, .5), (74, .5), (71, 1)], [(76, 1), (79, .5), (76, .5), (74, .5), (73, .5), (71, 1)], [(73, 1), (76, 1), (69, 1), (0, 1)]]
MEL_A2 = MEL_A[:3] + [[(73, 1.5), (74, .5), (76, 1), (78, 1)], [(79, 1), (81, .5), (79, .5), (78, 1), (74, 1)], [(78, 1.5), (76, .5), (74, 1), (69, 1)], [(76, .5), (78, .5), (79, .5), (76, .5), (73, .5), (74, .5), (76, 1)], [(74, 3), (0, 1)]]
MEL_B = [[(71, 1), (74, 1), (79, 2)], [(81, 1.5), (79, .5), (76, 2)], [(78, 1), (76, .5), (73, .5), (69, 2)], [(74, 1), (73, .5), (71, .5), (78, 2)], [(79, 1.5), (81, .5), (83, 2)], [(83, 1), (80, 1), (76, 2)], [(81, 3), (79, .5), (78, .5)], [(76, 2), (73, 1), (76, 1)]]
def main():
    N = int((L + 6) * SR); S = {k: np.zeros((N, 2)) for k in ('tr', 'na')}  # trocken, nass
    harfe = Inst('Strings/Harp/*.wav', .30, -.35, aus=1.2); mar = Inst('Percussion/Marimba/*.wav', .34, .40, aus=.5); glo = Inst('Percussion/Glock/*.wav', .10, .2, aus=1.); floe = Inst('Woodwinds/Flute/expvib/*_1.wav', .26, .05, aus=.16); fst = Inst('Woodwinds/Flute/stac/*v2_rr1.wav', .24, .05, aus=.1); bass = Inst('Strings/Solo Contrabass/Pizz/*rr1*.wav', .52, 0, aus=.25) if glob.glob(os.path.join(V, 'Strings/Solo Contrabass/Pizz/*rr1*.wav')) else Inst('Strings/Solo Contrabass/Pizz/*RR1*.wav', .52, 0, aus=.25); gei = Inst('Strings/Violin Section/Pizz/*1.wav', .26, -.15, aus=.25)
    bd = schlag('Percussion/BDrumNewhit_v2*'); ta = schlag('Percussion/Tamb1-Hit_v1*'); con = schlag('Percussion/Conga-HitN_v1*') or schlag('Percussion/Conga*'); cl = schlag('Percussion/Claves1_Hit*v1*') or schlag('Percussion/Claves*'); tri = schlag('Percussion/Triangle3-HitM_v1*')
    form = [(TEIL_A, MEL_A, 0), (TEIL_A2, MEL_A2, 1), (TEIL_B, MEL_B, 2), (TEIL_A2, MEL_A2, 3)]; rng = np.random.default_rng(2)
    for T, (akk, mel, nr) in enumerate(form):
        for t in range(8):
            t0 = (T * 8 + t) * 4 * B; H = akk[t] if isinstance(akk[t], tuple) else (akk[t], akk[t])
            for b in range(8):
                a = AK[H[b // 4]]; z = t0 + b * B / 2 + (.018 if b % 2 else 0)  # ganz leichter Swing
                muster = [0, 2, 3, 4, 3, 2, 4, 3] if nr != 2 else [0, 1, 3, 2, 4, 3, 2, 3]; n = a[muster[b]] + (12 if muster[b] == 0 else 0)
                harfe.ton(S['na'], z + rng.uniform(0, .006), n, B * 1.6, (.95 if b % 4 == 0 else .62) * (1 if nr else .9))
                if nr != 0 and b in (1, 3, 4, 6) or nr == 0 and t >= 4 and b in (3, 6): mar.ton(S['na'], z, a[2 + (b % 3)] + 12, .3, .55 + .2 * (b == 4))
                if nr in (2, 3) and b % 2 == 1: [gei.ton(S['na'], z + i * .004, x, .25, .55) for i, x in enumerate(a[2:5])]
            g = AK[H[0]][0]; g2 = AK[H[1]][0]
            for z, n, v in ((0, g, 1), (1.5, g, .5), (2, g2 if g2 != g else g + 7, .85), (3.5, g2 + 12 if g2 + 12 < 60 else g2, .5)): bass.ton(S['tr'], t0 + z * B, n if n > 38 else n, .42 * (1.5 if z in (0, 2) else .8), v)
            z = 0
            for n, l in mel[t]:
                if n:
                    if nr == 0 and t < 0: pass
                    I = fst if l <= .5 else floe; o = 0; I.ton(S['na'], t0 + z * B, n + o, l * B * .94, .85 if nr != 2 else .95)
                    if nr == 3: glo.ton(S['na'], t0 + z * B, n + 12, l * B + .4, .7)
                    if nr == 2 and l >= 2: [glo.ton(S['na'], t0 + (z + .5 + k * .5) * B, x + 12, .6, .45) for k, x in enumerate(AK[H[1]][2:5])]
                z += l
            for b in range(8):
                z = t0 + b * B / 2 + (.018 if b % 2 else 0)
                if nr or t >= 4: setze(S['na'], ta, z, (.040 if b % 2 == 0 else .024) * (1.5 if b in (2, 6) else 1), .3, 1.15, .16)
                if b in (0, 5) and (nr or t >= 4): setze(S['tr'], bd, z, .17 if b == 0 else .10, 0, 1.1, .5)
                if b in (2, 6) and nr: setze(S['na'], con, z, .10, -.3, 1.25, .25)
                if nr in (1, 3) and b in (3, 7): setze(S['na'], cl, z, .030, .5, 1.05, .12)
            if t == 0 and nr: setze(S['na'], tri, t0, .05, -.5)
    # Hall: weiches Rauschen, das ausklingt
    n = int(1.5 * SR); r = np.random.default_rng(1).normal(size=(n, 2)) * np.exp(-np.arange(n) / SR * 4.2)[:, None]; r = sg.lfilter(*sg.butter(1, 4200, fs=SR), r, axis=0); r[:int(.012 * SR)] = 0; r /= np.sqrt((r ** 2).sum(0)); nass = S['na'] + S['tr'] * .12; h = np.stack([sg.fftconvolve(nass[:, c], r[:, c])[:N] for c in (0, 1)], 1); y = S['tr'] + S['na'] + .20 * h
    y = sg.sosfilt(sg.butter(2, 45, 'high', fs=SR, output='sos'), y, axis=0); l = int(round(L * SR)); z = y[:l].copy(); rest = y[l:l + 6 * SR]; z[:len(rest)] += rest
    rms = np.sqrt((z ** 2).mean()); z *= .105 / rms; z = np.tanh(z * 1.25) / 1.25; print('Spitze', np.abs(z).max(), 'Länge', L)
    vor = int(.55 * SR); aus = np.concatenate([z[-vor:] * np.linspace(0, 1, vor)[:, None] * 0, z, z[:int(.4 * SR)]]); aus[:vor] = z[-vor:] * .0; aus[4] = .95
    aus[int(.2 * SR):vor] = z[-(vor - int(.2 * SR)):] * np.linspace(0, 1, vor - int(.2 * SR))[:, None]
    wf.write('/tmp/musik.wav', SR, (np.clip(aus, -1, 1) * 32767).astype(np.int16)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/musik.wav', '-c:a', 'libmp3lame', '-b:a', '112k', os.path.join(OUT, 'musik.mp3')], check=True); print('lang:', round(L, 6))
main()
