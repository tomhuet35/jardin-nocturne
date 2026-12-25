# synth.py : petit synthétiseur pour les sons de Lumi TD (tout est calculé, aucun échantillon extérieur)
import numpy as np
from scipy import signal

SR = 44100
rng = np.random.default_rng(7)

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(n):
    if isinstance(n, (int, float)): return n
    s = n.strip(); k = NOTE[s[0]]; i = 1
    while i < len(s) and s[i] in '#b': k += 1 if s[i] == '#' else -1; i += 1
    return k + 12 * (int(s[i:]) + 1)
def hz(n): return 440.0 * 2 ** ((midi(n) - 69) / 12)

def n_(d): return max(1, int(round(d * SR)))
def tt(d): return np.arange(n_(d)) / SR

# ---------- enveloppes ----------
def env_ar(n, a=.005, r=.3, curve=4.0):
    """attaque linéaire puis déclin exponentiel jusqu'à la fin"""
    na = max(1, int(a * SR)); e = np.ones(n)
    e[:na] = np.linspace(0, 1, na) if na < n else np.linspace(0, 1, n)[:na]
    if n > na:
        x = np.arange(n - na) / SR
        e[na:] = np.exp(-x / max(r, 1e-4))
    return e
def env_adsr(n, a=.01, d=.1, s=.7, r=.2):
    e = np.zeros(n); na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    ns = max(0, n - na - nd - nr); i = 0
    for seg in (np.linspace(0, 1, na, endpoint=False), np.linspace(1, s, nd, endpoint=False), np.full(ns, s), np.linspace(s, 0, nr)):
        m = min(len(seg), n - i)
        if m <= 0: break
        e[i:i + m] = seg[:m]; i += m
    return e
def fade(x, a=.003, r=.01):
    x = x.copy(); na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x

# ---------- oscillateurs ----------
def phase_of(f, n):
    f = np.broadcast_to(np.asarray(f, float), (n,)) if np.ndim(f) == 0 else np.asarray(f, float)
    return np.cumsum(f) / SR, f / SR
def sine(f, d, ph=0.0):
    n = n_(d); p, _ = phase_of(f, n) if np.ndim(f) else (np.arange(n) * f / SR, None)
    return np.sin(2 * np.pi * (p + ph))
def _blep(t, dt):
    y = np.zeros_like(t)
    m = t < dt; x = t[m] / dt[m]; y[m] = x + x - x * x - 1
    m2 = t > 1 - dt; x = (t[m2] - 1) / dt[m2]; y[m2] = x * x + x + x + 1
    return y
def saw(f, d):
    n = n_(d); p, dt = phase_of(f if np.ndim(f) else np.full(n, f), n); t = p % 1.0
    return 2 * t - 1 - _blep(t, dt)
def square(f, d, pw=.5):
    n = n_(d); p, dt = phase_of(f if np.ndim(f) else np.full(n, f), n); t = p % 1.0
    y = np.where(t < pw, 1.0, -1.0) + _blep(t, dt) - _blep((t + 1 - pw) % 1.0, dt)
    return y
def tri(f, d):
    n = n_(d); p, _ = phase_of(f if np.ndim(f) else np.full(n, f), n); t = p % 1.0
    return 4 * np.abs(t - .5) - 1
def noise(d, color='white'):
    n = n_(d); w = rng.standard_normal(n)
    if color == 'pink':
        b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
        w = signal.lfilter(b, a, w) * 3
    elif color == 'brown':
        w = np.cumsum(w); w = signal.lfilter([1, -1], [1, -.995], w) * .05
    return w / (np.std(w) + 1e-9) * .3
def glide(f0, f1, d, curve='exp'):
    n = n_(d); x = np.linspace(0, 1, n)
    return f0 * (f1 / f0) ** x if curve == 'exp' else f0 + (f1 - f0) * x

# ---------- filtres ----------
def lp(x, fc, order=2): return signal.sosfilt(signal.butter(order, min(fc, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2): return signal.sosfilt(signal.butter(order, max(fc, 10), 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [max(lo, 10), min(hi, SR * .45)], 'band', fs=SR, output='sos'), x)
def svf(x, fc, q=.7, mode='lp'):
    """filtre à variable d'état, fréquence de coupure qui peut varier (fc tableau)"""
    n = len(x); fc = np.broadcast_to(np.asarray(fc, float), (n,)) if np.ndim(fc) == 0 else np.asarray(fc, float)
    g = np.tan(np.pi * np.clip(fc, 20, SR * .45) / SR); k = 1 / q
    a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2
    y = np.zeros(n); ic1 = ic2 = 0.0
    lo = mode == 'lp'; bnd = mode == 'bp'
    for i in range(n):
        v3 = x[i] - ic2; v1 = a1[i] * ic1 + a2[i] * v3; v2 = ic2 + a2[i] * ic1 + a3[i] * v3
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2
        y[i] = v2 if lo else (v1 if bnd else x[i] - k * v1 - v2)
    return y

# ---------- instruments ----------
def partials(f, d, parts, a=.002, click=0.0, bright=1.0):
    """somme de partiels (rapport, amplitude, durée de déclin relative)"""
    n = n_(d); t = np.arange(n) / SR; y = np.zeros(n)
    for r, amp, dec in parts:
        fr = f * r
        if fr > SR * .45: continue
        y += amp * (bright ** (r > 1.5)) * np.sin(2 * np.pi * fr * t + rng.random() * 6.28) * np.exp(-t / (d * dec))
    na = max(1, int(a * SR)); y[:na] *= np.linspace(0, 1, na)
    if click: y[:int(.004 * SR)] += click * hp(noise(.004), 3000)[:int(.004 * SR)] * np.linspace(1, 0, int(.004 * SR))
    return fade(y, a, .02)
def musicbox(f, d=1.6): return partials(f, d, [(1, 1, .45), (2.0, .3, .18), (3.0, .12, .1), (5.43, .1, .04), (8.9, .05, .025)], a=.001, click=.15)
def celesta(f, d=1.4): return partials(f, d, [(1, 1, .4), (2.0, .4, .16), (3.0, .15, .08), (4.07, .07, .05)], a=.002, click=.05)
def glock(f, d=1.2): return partials(f, d, [(1, 1, .45), (2.76, .45, .14), (5.40, .22, .06), (8.93, .1, .03)], a=.0008, click=.1)
def bell(f, d=2.0): return partials(f, d, [(1, 1, .5), (2.0, .6, .3), (2.4, .4, .25), (3.0, .3, .2), (4.5, .2, .1), (5.9, .12, .06)], a=.001)
def marimba(f, d=.9):
    y = partials(f, d, [(1, 1, .32), (3.93, .3, .08), (9.2, .1, .03)], a=.001)
    th = lp(noise(.03), 900) * np.linspace(1, 0, n_(.03)) * .6
    y[:len(th)] += th[:len(y)]; return y
def woodblock(f=900, d=.12): return partials(f, d, [(1, 1, .35), (1.48, .6, .25), (2.7, .3, .12)], a=.0005, click=.3)
def pluck(f, d=1.5, bright=.6, damp=.996):
    """corde pincée (Karplus-Strong accordée finement)"""
    n = n_(d); P = SR / f; N = int(np.floor(P - .5)); w = P - .5 - N
    exc = noise(P / SR + .002)[:N + 2] * 3
    exc = lp(exc, 800 + 9000 * bright) if bright < 1 else exc
    x = np.zeros(n); x[:len(exc)] = exc[:n]
    a = np.zeros(N + 3); a[0] = 1; a[N] -= damp * .5 * (1 - w); a[N + 1] -= damp * .5; a[N + 2] -= damp * .5 * w
    y = signal.lfilter([1], a, x)
    y = y / (np.max(np.abs(y[:n_(.05)])) + 1e-9)
    return fade(y * np.exp(-np.arange(n) / SR / (d * .6)), .001, .03)
def flute(f, d, vib=.006, breath=.05):
    n = n_(d); t = np.arange(n) / SR
    v = 1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .15) / .3, 0, 1)
    p = np.cumsum(f * v) / SR
    y = np.sin(2 * np.pi * p) + .18 * np.sin(4 * np.pi * p) + .06 * np.sin(6 * np.pi * p)
    y += breath * bp(noise(d), f * 1.5, f * 4)
    return y * env_adsr(n, .06, .1, .85, min(.12, d * .3))
def pad(fs, d, a=.6, r=.8, cut=1800, det=.006, voices=3):
    n = n_(d); y = np.zeros(n)
    for f in fs:
        for k in range(voices):
            dd = 1 + det * (k - (voices - 1) / 2)
            y += saw(f * dd, d) * .3
    y = lp(y, cut, 2) / max(1, len(fs))
    return y * env_adsr(n, a, .2, .85, min(r, d * .5))
def strings(fs, d, a=.25, r=.4, cut=2600):
    n = n_(d); t = np.arange(n) / SR; y = np.zeros(n)
    for f in fs:
        for k in range(4):
            v = 1 + .004 * np.sin(2 * np.pi * (5 + k * .3) * t + k)
            y += saw(f * (1 + .004 * (k - 1.5)) * v, d) * .25
    y = lp(hp(y, 120), cut) / max(1, len(fs))
    return y * env_adsr(n, a, .15, .9, min(r, d * .4))
def brass(f, d, bright=1.0):
    n = n_(d); e = env_adsr(n, .05, .12, .8, min(.15, d * .3))
    y = saw(f * (1 + .002 * np.sin(2 * np.pi * 5 * np.arange(n) / SR)), d)
    return lp(y, 600 + 2500 * bright) * e
def bass(f, d, pluckiness=.25):
    n = n_(d); y = .7 * tri(f, d) + .5 * sine(f, d)
    return lp(y, 900) * env_adsr(n, .005, pluckiness, .55, min(.08, d * .3))
def kick(d=.35, f0=110, f1=45, amp=1.0):
    n = n_(d); f = glide(f0, f1, min(d, .12)); f = np.concatenate([f, np.full(n - len(f), f1)])[:n]
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ar(n, .002, d * .35)
def shaker(d=.08, amp=.5): return amp * hp(noise(d), 5000) * env_ar(n_(d), .01, d * .3)
def tom(f=160, d=.4): return kick(d, f * 1.6, f, .9) + .15 * bp(noise(d), 200, 1200) * env_ar(n_(d), .001, .05)
def brush(d=.25, amp=.4): return amp * bp(noise(d, 'pink'), 1500, 7000) * env_ar(n_(d), .004, d * .25)
def triangle_inst(d=1.2): return partials(hz('E7'), d, [(1, 1, .5), (2.1, .5, .3), (3.3, .3, .2)], a=.001) * .5
def timpani(f, d=1.2):
    y = partials(f, d, [(1, 1, .35), (1.5, .5, .25), (1.99, .35, .2), (2.44, .2, .15)], a=.002)
    return y + lp(noise(d), 300) * env_ar(n_(d), .002, .05) * .4

# ---------- espace ----------
def pan2(x, p=0.0):
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)])
_IR = {}
def ir(rt=2.0, lpf=5500, seed=3):
    k = (rt, lpf, seed)
    if k in _IR: return _IR[k]
    r = np.random.default_rng(seed); n = int(rt * SR * 1.1); t = np.arange(n) / SR
    out = []
    for ch in range(2):
        x = r.standard_normal(n) * np.exp(-6.9 * t / rt)
        x = lp(x, lpf, 1)
        for d_, g in ((.011, .5), (.019, .4), (.027, .3), (.037, .25)):
            i = int((d_ + ch * .003) * SR); x[i] += g * 8
        x[:int(.008 * SR)] *= np.linspace(0, 1, int(.008 * SR))
        out.append(x / np.sqrt(np.sum(x ** 2)))
    _IR[k] = np.stack(out); return _IR[k]
def reverb(st, rt=2.0, mix=.22, lpf=5500):
    h = ir(rt, lpf); n = st.shape[1]
    wet = np.stack([signal.fftconvolve(st[0], h[0])[:n], signal.fftconvolve(st[1], h[1])[:n]])
    return st * (1 - mix * .5) + wet * mix

# ---------- table de mixage ----------
class Mix:
    def __init__(self, d): self.y = np.zeros((2, n_(d)))
    def add(self, x, t, g=1.0, p=0.0):
        s = pan2(x * g, p) if x.ndim == 1 else x * g
        i = int(round(t * SR))
        if i >= self.y.shape[1] or i + s.shape[1] <= 0: return
        a = max(0, -i); i = max(0, i); m = min(s.shape[1] - a, self.y.shape[1] - i)
        self.y[:, i:i + m] += s[:, a:a + m]
def master(st, peak=.89, drive=1.0):
    st = st - np.mean(st, axis=1, keepdims=True)
    if drive != 1.0: st = np.tanh(st * drive) / np.tanh(drive)
    m = np.max(np.abs(st)) + 1e-9; return st * (peak / m)
