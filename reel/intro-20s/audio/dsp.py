"""Instruments and processors for the film's score. Everything you hear is
synthesised here: no samples, no libraries, nothing to license."""
import numpy as np, numba as nb
from scipy.signal import butter, sosfilt, sosfiltfilt, oaconvolve, resample_poly
SR = 48000; TAU = 2 * np.pi
db = lambda x: 10 ** (np.asarray(x) / 20)
_N = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
def hz(s): return 440 * 2 ** ((12 * (int(s[-1]) + 1) + _N[s[:-1]] - 69) / 12)
def sec(d): return np.arange(int(round(d * SR))) / SR
def rng(seed): return np.random.default_rng(seed)
def norm(x, p=1.0): m = np.abs(x).max(); return x * (p / m) if m > 0 else x
def pan(x, p=0.0): a = (np.clip(p, -1, 1) + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.41421356
def edge(x, a=0.0006, r=0.004):
    """no clicks at either end of a sound"""
    n = len(x); y = x.copy(); ka = max(1, int(a * SR)); kr = max(1, min(n, int(r * SR))); w = np.linspace(0, 1, ka); v = np.linspace(1, 0, kr) ** 2
    if x.ndim == 2: w = w[:, None]; v = v[:, None]
    y[:ka] *= w[:min(ka, n)]; y[n - kr:] *= v; return y
def bq(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0)
def bezier(x1, y1, x2, y2):
    """the same easing curves the picture uses"""
    s = np.linspace(0, 1, 4001); f = lambda a, c: 3 * a * s * (1 - s) ** 2 + 3 * c * s * s * (1 - s) + s ** 3; X, Y = f(x1, x2), f(y1, y2); return lambda t: np.interp(np.clip(t, 0, 1), X, Y)

@nb.njit(cache=True, fastmath=True)
def svf(x, fc, q, mode):
    """zero-delay state-variable filter; fc moves every sample. 0 low, 1 band, 2 high"""
    n = len(x); y = np.empty(n); a = 0.0; c = 0.0; k = 1.0 / q
    for i in range(n):
        f = fc[i]; f = 23000.0 if f > 23000.0 else (10.0 if f < 10.0 else f); g = np.tan(np.pi * f / 48000.0); a1 = 1.0 / (1.0 + g * (g + k)); v3 = x[i] - c; v1 = a1 * a + g * a1 * v3; v2 = c + g * a1 * a + g * g * a1 * v3; a = 2 * v1 - a; c = 2 * v2 - c
        y[i] = v2 if mode == 0 else (v1 * k if mode == 1 else x[i] - k * v1 - v2)
    return y
def flt(x, fc, q=0.707, mode=0, poles=1):
    f = np.broadcast_to(np.asarray(fc, float), (len(x),)).copy(); ch = [x] if x.ndim == 1 else [x[:, 0].copy(), x[:, 1].copy()]; o = []
    for c in ch:
        for _ in range(poles): c = svf(c, f, q, mode)
        o.append(c)
    return o[0] if x.ndim == 1 else np.stack(o, 1)

@nb.njit(cache=True, fastmath=True)
def _saws(fr, ph, gl, gr, bend, n):
    out = np.zeros((n, 2))
    for m in range(len(fr)):
        p = ph[m]
        for i in range(n):
            dt = fr[m] * bend[i] / 48000.0; p += dt
            if p >= 1.0: p -= 1.0
            v = 2 * p - 1
            if p < dt: t = p / dt; v -= t + t - t * t - 1
            elif p > 1 - dt: t = (p - 1) / dt; v -= t * t + t + t + 1
            out[i, 0] += v * gl[m]; out[i, 1] += v * gr[m]
    return out
def saws(notes, dur, voices=7, spread=14, width=0.9, seed=1, bend=None):
    """detuned saw stack, spread across the stereo field"""
    n = int(round(dur * SR)); r = rng(seed); F, P, L, R = [], [], [], []
    for nt in notes:
        f = hz(nt) if isinstance(nt, str) else nt
        for v in range(voices):
            d = (v / (voices - 1) * 2 - 1) if voices > 1 else 0; g = 1 - 0.35 * abs(d); a = (np.clip(width * d * (1 if v % 2 else -1), -1, 1) + 1) * np.pi / 4; F.append(f * 2 ** (np.sign(d) * abs(d) ** 1.4 * spread / 1200)); P.append(r.random()); L.append(g * np.cos(a)); R.append(g * np.sin(a))
    return _saws(np.array(F), np.array(P), np.array(L), np.array(R), np.ones(n) if bend is None else bend, n) / np.sqrt(len(F))

# ---------------------------------------------------------------- noise
def white(n, seed): return rng(seed).standard_normal(n)
def pink(n, seed):
    X = np.fft.rfft(white(n, seed)); f = np.fft.rfftfreq(n, 1 / SR); X /= np.sqrt(np.maximum(f, 30)); y = np.fft.irfft(X, n); return y / y.std()

# ---------------------------------------------------------------- drums
def kick(f0=50, drop=170, tail=0.10, hold=0.05, click=0.42, drive=1.9, dur=0.45):
    t = sec(dur); f = f0 + drop * np.exp(-t / 0.021) + 1100 * np.exp(-t / 0.0032); e = np.minimum(t / 0.0005, 1) * np.where(t < hold, 1, np.exp(-(t - hold) / tail)); x = np.tanh(drive * np.sin(TAU * np.cumsum(f) / SR) * e) / np.tanh(drive)
    c = bq(white(len(t), 5), 'highpass', 3200) * np.exp(-t / 0.0016) * click * 0.45; return edge(x + c, 0.0002, 0.03)
def thump(f0=52, tail=0.11, dur=0.5):
    """a felt pulse for the quiet passages"""
    t = sec(dur); f = f0 + 46 * np.exp(-t / 0.03); return edge(np.sin(TAU * np.cumsum(f) / SR) * np.minimum(t / 0.004, 1) * np.exp(-t / tail), 0.001, 0.05)
def clap(seed=3, tail=0.085, dur=0.4):
    t = sec(dur); o = []
    for ch in (0, 1):
        n = white(len(t), seed + ch * 11); e = np.zeros(len(t))
        for at, g in ((0, .95), (.0085, .7), (.0172, .85), (.0255, 1)): k = np.maximum(t - at - (.0006 * ch), 0); e = np.maximum(e, (t >= at) * g * np.exp(-k / (.0036 if at < .025 else tail)))
        o.append(flt(n, 1250, 0.85, 1) * e * 1.6 + bq(n, 'bandpass', [2600, 8200]) * e * 0.42)
    s = np.sin(TAU * 1980 * t) * np.exp(-t / 0.0045) * 0.35; return edge(norm(np.stack(o, 1) + s[:, None]), 0.0002, 0.05)
def snap(seed=9, dur=0.25):
    t = sec(dur); n = white(len(t), seed); m = white(len(t), seed + 1); x = flt(n, 2350, 3.2, 1) * np.exp(-t / 0.014) * 2.2 + bq(m, 'highpass', 5200) * np.exp(-t / 0.0035) * .7 + np.sin(TAU * 1720 * t) * np.exp(-t / 0.006) * .5; y = pan(x, 0); y[:, 1] = np.roll(y[:, 1], 14) * .92; return edge(norm(y), 0.0002, 0.04)
def hat(decay=0.028, seed=21, hp=7600, dur=None):
    t = sec(dur or decay * 7 + 0.01); m = sum(np.sign(np.sin(TAU * f * 1.62 * t + p)) for f, p in ((2063, 0), (2799, 1), (3211, 2), (3677, .4), (4153, 1.3), (5411, 2.2))) / 6; o = []
    for c in (0, 1): o.append(bq(white(len(t), seed + c) * 0.75 + m * 0.9, 'highpass', hp, 4))
    return edge(norm(np.stack(o, 1)) * np.exp(-t / decay)[:, None], 0.0004, 0.006)
def shaker(seed=31, dur=0.11):
    t = sec(dur); e = np.minimum(t / 0.009, 1) ** 1.5 * np.exp(-np.maximum(t - .009, 0) / 0.022); return edge(norm(np.stack([bq(white(len(t), seed + c), 'bandpass', [5200, 11500]) for c in (0, 1)], 1)) * e[:, None])
def rim(f=1180, dur=0.12):
    t = sec(dur); return edge(norm(np.sin(TAU * f * t) * np.exp(-t / .009) + .6 * np.sin(TAU * f * 1.61 * t) * np.exp(-t / .006) + .3 * np.sin(TAU * f * .5 * t) * np.exp(-t / .016)), 0.0002)
def crash(dur=2.6, seed=41, tail=0.75):
    t = sec(dur); o = []
    for c in (0, 1): n = white(len(t), seed + c); o.append(bq(n, 'highpass', 4200) * np.exp(-t / tail) + 0.8 * bq(n, 'bandpass', [2200, 6500]) * np.exp(-t / (tail * .35)))
    return edge(norm(np.stack(o, 1)) * np.minimum(t / 0.0015, 1)[:, None], 0.0005, 0.3)
def boom(f0=34, f1=120, tail=0.5, dur=2.0, drive=1.4):
    t = sec(dur); f = f0 + (f1 - f0) * np.exp(-t / 0.075); x = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / tail); return edge(np.tanh(drive * x) / np.tanh(drive), 0.0015, 0.2)

# ---------------------------------------------------------------- tuned
def bass(f, dur, bright=1.0, seed=2):
    t = sec(dur + 0.05); g = np.minimum(t / 0.003, 1) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.012)) * (0.55 + 0.45 * np.exp(-t / 0.16)); s = saws([f, f * 1.0035], len(t) / SR, 1, 0, 0, seed)[:len(t), 0]; s = flt(s, 130 + bright * 1500 * np.exp(-t / 0.07) + 260 * bright, 1.1, 0, 2); sub = np.sin(TAU * f * t) + 0.24 * np.sin(TAU * 2 * f * t + .3) + 0.10 * np.sin(TAU * 3 * f * t); return edge(np.tanh(1.25 * (sub * 0.8 + s * 0.75)) * g, 0.001, 0.01)
def sub(f, dur, a=0.01, r=0.12, slide=1.0):
    t = sec(dur + r); fr = f * (1 + (slide - 1) * np.exp(-t / 0.05)); p = TAU * np.cumsum(fr) / SR; g = np.minimum(t / a, 1) * np.where(t < dur, 1, 0.5 + 0.5 * np.cos(np.pi * np.clip((t - dur) / r, 0, 1))); return edge(np.tanh(1.2 * (np.sin(p) + .18 * np.sin(2 * p) + .07 * np.sin(3 * p))) * g, 0.001, 0.01)
def ep(notes, dur=1.4, vel=0.8, seed=4, tau=0.55):
    """soft tine piano"""
    t = sec(dur); y = np.zeros((len(t), 2)); r = rng(seed)
    for i, nt in enumerate(notes):
        f = hz(nt); d = 2 ** (r.uniform(-2, 2) / 1200); tr = 1 + 0.12 * np.sin(TAU * 4.6 * t + i); x = np.sin(TAU * f * d * t + (0.9 * vel * np.exp(-t / 0.28) + .15) * np.sin(TAU * f * t)) * np.exp(-t / tau) + 0.16 * vel * np.sin(TAU * f * 7.0 * t) * np.exp(-t / 0.055); y += pan(x * tr, (i / max(1, len(notes) - 1) * 2 - 1) * 0.45)
    return edge(y / np.sqrt(len(notes)), 0.0015, 0.1)
def stab(notes, dur=0.42, cut=5200, tau=0.10, amp=0.17, seed=6, width=0.95, floor=640, air=0.45):
    """bright saw chord with a snapping filter"""
    t = sec(dur); raw = saws(notes, dur, 7, 15, width, seed)[:len(t)]; x = flt(raw, floor + cut * np.exp(-t / tau), 0.8, 0, 2); x = bq(x, 'highpass', 170); return edge((x + air * bq(raw, 'highpass', 2400) * np.exp(-t / (tau * .8))[:, None]) * (np.minimum(t / 0.0012, 1) * np.exp(-t / amp))[:, None], 0.0004, 0.03)
def flat(notes, dur=0.19, cut=1500):
    """the 'same' chord: mono, plain, identical every time"""
    t = sec(dur + 0.03); x = sum(np.sign(np.sin(TAU * hz(n) * t)) * .35 + np.sin(TAU * hz(n) * t) * .8 for n in notes) / len(notes); x = flt(x, cut * (0.55 + .9 * np.exp(-t / .03)), 0.9, 0, 2); return edge(x * np.minimum(t / .001, 1) * np.where(t < dur, .55 + .45 * np.exp(-t / .05), np.exp(-(t - dur) / .006)), 0.0004, 0.006)
def pluck(f, dur=.2, cut=7200, seed=17):
    """one bright sixteenth"""
    return stab([f], dur, cut, .035, .05, seed, .5, 900, .7)
def pad(notes, dur, a=0.6, r=0.5, cut=900, seed=8, voices=5, spread=16, air=0.0):
    t = sec(dur + r); e = np.sin(np.clip(t / a, 0, 1) * np.pi / 2) ** 2 * np.where(t < dur, 1, 0.5 + 0.5 * np.cos(np.pi * np.clip((t - dur) / r, 0, 1))); x = saws(notes, dur + r, voices, spread, 1, seed)[:len(t)]; c = cut(t) if callable(cut) else cut; x = flt(x, c, 0.7, 0, 2)
    if air: x += np.stack([bq(pink(len(t), seed + 50 + k), 'bandpass', [3500, 12000]) for k in (0, 1)], 1) * air
    return edge(x * e[:, None], 0.002, 0.02)
def felt(f, vel=0.6, dur=2.4, seed=0, soft=0.42):
    """upright piano with the felt down: the voice that asks the question"""
    f = hz(f) if isinstance(f, str) else f; t = sec(dur); y = np.zeros((len(t), 2)); r = rng(seed + int(f)); B = 0.00034
    for det, pn in ((-0.8, -0.35), (0.1, 0.05), (0.9, 0.32)):
        for k in range(1, 15):
            fk = f * 2 ** (det / 1200) * k * np.sqrt(1 + B * k * k)
            if fk > 11000: break
            a = k ** -(0.95 + 0.9 * soft) * np.exp(-(fk / (2300 + 6800 * vel)) ** 1.25) * (0.3 + abs(np.sin(np.pi * k * 0.135))); tau = 1.25 * (262 / f) ** 0.45 / (1 + (k - 1) * 0.42); y += pan(a * np.sin(TAU * fk * t + r.uniform(0, .6)) * (0.7 * np.exp(-t / (tau * 0.38)) + 0.3 * np.exp(-t / (tau * 1.5))), pn)
    th = bq(white(len(t), seed + 7), 'lowpass', 900) * np.exp(-t / 0.006) * .5 + np.sin(TAU * 172 * t) * np.exp(-t / 0.012) * .16; y += pan(th * vel * .6, 0); return edge(norm(y) * np.minimum(t / 0.0022, 1)[:, None], 0.0008, 0.3)
def mallet(f, dur=0.9, bright=0.6, seed=0):
    """round, wooden, slightly glassy: the lead"""
    f = hz(f) if isinstance(f, str) else f; t = sec(dur); x = sum(a * np.sin(TAU * f * m * t) * np.exp(-t / d) for m, a, d in ((1, 1, .30), (2, .36, .17), (3.01, .24 * bright, .11), (4.03, .42 * bright, .075), (6.05, .16 * bright, .04), (9.7, .13 * bright, .018))); c = flt(white(len(t), 60 + seed), 3400, 1.4, 1) * np.exp(-t / 0.0022) * .5 * bright; y = pan(x + c, 0); s = np.sin(TAU * f * 1.0022 * t) * np.exp(-t / .3) * .25; y[:, 0] += s; y[:, 1] -= s; return edge(norm(y), 0.0006, 0.08)
def bell(f, dur=1.8, bright=0.7, tau=0.55):
    f = hz(f) if isinstance(f, str) else f; t = sec(dur); x = np.sin(TAU * f * t + bright * 1.1 * np.exp(-t / .13) * np.sin(TAU * f * 4 * t)) * np.exp(-t / tau) + .2 * np.sin(TAU * f * 2.0 * t) * np.exp(-t / (tau * .5)) + .06 * bright * np.sin(TAU * f * 5.4 * t) * np.exp(-t / .07); q = np.sin(TAU * f * 1.0025 * t) * np.exp(-t / tau) * .3; y = pan(x, 0); y[:, 0] += q; y[:, 1] -= q; return edge(norm(y), 0.0006, 0.2)
def metal(f, dur=1.7, tau=0.42, seed=0, bright=0.6):
    """a cast plate meeting another: tuned, short on harshness"""
    f = hz(f) if isinstance(f, str) else f; t = sec(dur); r = rng(90 + seed); y = np.zeros((len(t), 2))
    for i, (m, a) in enumerate(((1, 1), (1.503, .5), (2.0, .62), (2.76, .44), (3.41, .26), (4.12, .34), (5.43, .30), (6.8, .2), (8.93, .16), (11.3, .1))):
        fk = f * m
        if fk < 14000: y += pan(a * (bright if m > 2.5 else 1) * np.sin(TAU * fk * (1 + r.uniform(-.0015, .0015)) * t + r.uniform(0, 3)) * np.exp(-t / (tau / (1 + .34 * (m - 1)))), r.uniform(-.6, .6))
    c = np.stack([bq(white(len(t), seed + k + 3), 'bandpass', [1400, 7600]) for k in (0, 1)], 1) * np.exp(-t / .007)[:, None] * 1.1; return edge(norm(y + c), 0.0003, 0.3)

# ---------------------------------------------------------------- interface
def key(seed, soft=0.0):
    """one keystroke; no two are quite alike"""
    r = rng(1000 + seed); t = sec(0.06); f = r.uniform(1700, 2500); x = np.sin(TAU * f * t) * np.exp(-t / .0024) * .7 + np.sin(TAU * r.uniform(3600, 5200) * t) * np.exp(-t / .0011) * .45 * (1 - soft) + np.sin(TAU * r.uniform(250, 330) * t) * np.exp(-t / .011) * .75 + bq(white(len(t), 2000 + seed), 'highpass', 2600) * np.exp(-t / .0013) * .5 * (1 - .5 * soft); return edge(norm(x), 0.0002, 0.01)
def click(up=0.082, g=0.42):
    """mouse button, down and up"""
    def half(p, s): t = sec(.05); return np.sin(TAU * 1850 * p * t) * np.exp(-t / .0019) + .7 * np.sin(TAU * 3900 * p * t) * np.exp(-t / .001) + .8 * np.sin(TAU * 540 * p * t) * np.exp(-t / .0052) + bq(white(len(t), s), 'highpass', 2200) * np.exp(-t / .0008) * .8
    n = int((up + .06) * SR); y = np.zeros(n); d = norm(half(1, 71)); u = norm(half(1.22, 72)) * g; y[:len(d)] += d; k = int(up * SR); y[k:k + len(u)] += u; return edge(y, 0.0001, .01)
def pop(f, up=1.55, tau=0.045, dur=0.22):
    """something appears"""
    f = hz(f) if isinstance(f, str) else f; t = sec(dur); fr = f * (1 - (1 - 1 / up) * np.exp(-t / .011)); return edge(norm(np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / tau) + .18 * np.sin(2 * TAU * np.cumsum(fr) / SR) * np.exp(-t / (tau * .5))), 0.0012, .03)
def tick(f=2600, tau=0.0026, seed=0):
    t = sec(.03); return edge(norm(np.sin(TAU * f * t) * np.exp(-t / tau) + .5 * np.sin(TAU * f * 2.31 * t) * np.exp(-t / (tau * .45)) + .25 * white(len(t), 300 + seed) * np.exp(-t / .0005)), 0.0001, .006)
def rush(vel, lo, hi, pn=None, q=0.9, power=1.6, seed=100, body=0.3):
    """moving air that follows the camera: level, colour and position all come from its speed (0..1)"""
    n = len(vel); v = np.clip(vel, 0, 1); fc = lo * (hi / lo) ** v; p = np.zeros(n) if pn is None else np.clip(pn, -1, 1); M = pink(n, seed); o = []
    for c in (0, 1): s = .62 * M + .78 * pink(n, seed + 1 + c); y = flt(s, fc, q, 1) + body * flt(s, fc * .33, .8, 0); o.append(y * (np.cos if c == 0 else np.sin)((p + 1) * np.pi / 4) * 1.414)
    return edge(np.stack(o, 1) * (v ** power)[:, None], .004, .02)
def glint(dur=0.5, seed=0, lo=3200, hi=9800, hump=0.5):
    """light running along an edge"""
    t = sec(dur); u = t / dur; e = np.exp(-((u - hump) / .22) ** 2); r = rng(500 + seed); y = np.zeros((len(t), 2)); f = lo * (hi / lo) ** u
    for i in range(9): d = 2 ** (r.uniform(-7, 7) / 12); y += pan(np.sin(TAU * np.cumsum(np.minimum(f * d, 15000)) / SR + r.uniform(0, 6)) * (0.55 + .45 * np.sin(TAU * r.uniform(14, 30) * t + r.uniform(0, 6))), r.uniform(-.8, .8)) / 9
    n = np.stack([flt(white(len(t), 510 + seed + c), f, 2.2, 1) for c in (0, 1)], 1); return edge((y + .5 * n) * e[:, None], .003, .02)
def swell(dur, lo=300, hi=7000, seed=130, curve=3.0, cut=0.012):
    """breathes in, and stops dead"""
    t = sec(dur); u = t / dur; f = lo * (hi / lo) ** u; y = np.stack([flt(pink(len(t), seed + c), f, .7, 0) for c in (0, 1)], 1); return edge(norm(y) * (u ** curve)[:, None], .002, cut)

# ---------------------------------------------------------------- rooms
def room(rt, seed, pre=0.0, bright=1.0, size=1.0, low=1.0):
    """impulse response with a different decay in every octave"""
    n = int(rt * 1.35 * SR); t = sec(n / SR)[:n]; o = []
    for c in (0, 1):
        y = np.zeros(n)
        for f, k, g in ((90, .9, .55 * low), (180, 1.0, .8 * low), (360, 1.05, 1), (720, 1.0, 1), (1440, .9, .95), (2880, .74, .85 * bright), (5760, .52, .62 * bright), (11000, .33, .4 * bright)): y += bq(white(n, seed + c * 97 + int(f)), 'bandpass', [f / 1.42, min(f * 1.42, 21000)]) * np.exp(-6.91 * t / (rt * k)) * g
        o.append(y * np.minimum(t / (.006 * size), 1) ** .7)
    y = np.stack(o, 1); r = rng(seed)
    for _ in range(12): k = int(r.uniform(.004, .034) * size * SR); y[k, r.integers(0, 2)] += r.choice([-1, 1]) * np.abs(y).max() * r.uniform(.5, 1.3)
    y /= np.sqrt((y ** 2).sum(0).mean()); return np.concatenate([np.zeros((int(pre * SR), 2)), y])
def verb(x, ir): return np.stack([oaconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
def pingpong(x, d=0.375, fb=0.38, n=5, cut=3800):
    y = np.zeros_like(x); s = bq(bq(x.mean(1), 'lowpass', cut), 'highpass', 260); k = int(round(d * SR)); g = 1.0
    for i in range(1, n + 1):
        if i * k >= len(x): break
        side = 0 if i % 2 else 1; y[i * k:, side] += s[:len(s) - i * k] * g; y[i * k:, 1 - side] += s[:len(s) - i * k] * g * .25; g *= fb; s = bq(s, 'lowpass', cut)
    return y

# ---------------------------------------------------------------- finishing
def loud(x):
    """BS.1770 integrated loudness"""
    from scipy.signal import lfilter
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0); w, h = int(.4 * SR), int(.1 * SR); c = np.vstack([np.zeros((1, 2)), np.cumsum(y ** 2, 0)]); z = np.array([(c[i + w] - c[i]).sum() / w for i in range(0, len(x) - w + 1, h)]); L = -.691 + 10 * np.log10(np.maximum(z, 1e-12)); g = z[L > -70]; r = -.691 + 10 * np.log10(g.mean()) - 10; return -.691 + 10 * np.log10(z[(L > -70) & (L > r)].mean()), L
def peak4(x): return np.abs(resample_poly(x, 4, 1, axis=0)).max()
@nb.njit(cache=True)
def _env(p, a, r):
    e = 0.0; o = np.empty(len(p))
    for i in range(len(p)): k = a if p[i] > e else r; e = k * e + (1 - k) * p[i]; o[i] = e
    return o
def eq(x, f, g, q=0.8, kind='peak'):
    from scipy.signal import lfilter
    A = 10 ** (g / 40); w = TAU * f / SR; c, sn = np.cos(w), np.sin(w); a = sn / (2 * q); k = 2 * np.sqrt(A) * a
    if kind == 'peak': bb, aa = [1 + a * A, -2 * c, 1 - a * A], [1 + a / A, -2 * c, 1 - a / A]
    else: bb, aa = [A * ((A + 1) + (A - 1) * c + k), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - k)], [(A + 1) - (A - 1) * c + k, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - k]
    return lfilter(np.array(bb) / aa[0], np.array(aa) / aa[0], x, axis=0)
def glue(x, thr=-15, ratio=2.0, att=0.012, rel=0.14, knee=6):
    p = _env((bq(x, 'highpass', 90) ** 2).mean(1), np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))); L = 10 * np.log10(p + 1e-12) + 3 - thr; g = np.where(L < -knee / 2, 0, np.where(L > knee / 2, L, (L + knee / 2) ** 2 / (2 * knee))) * (1 - 1 / ratio); return x * db(-g)[:, None], g
def clip(x, c=0.9):
    """rounds the tops of the drums, oversampled so it stays clean"""
    y = resample_poly(x, 4, 1, axis=0); a = np.abs(y); k = c * .72; o = np.where(a > k, k + (c - k) * np.tanh((a - k) / (c - k)), a) * np.sign(y); return resample_poly(o, 1, 4, axis=0)[:len(x)]
@nb.njit(cache=True)
def _hold(g, w):
    n = len(g); o = np.empty(n)
    for i in range(n):
        m = g[i]
        for j in range(max(0, i - w), min(n, i + w + 1)):
            if g[j] < m: m = g[j]
        o[i] = m
    return o
def limit(x, ceil=-1.2, look=0.0016, rel=0.07):
    """look-ahead true-peak limiter"""
    c = db(ceil); u = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); u = u[:len(x) * 4].reshape(-1, 4).max(1); g = np.minimum(1, c / np.maximum(u, 1e-9)); w = int(look * SR); h = _hold(g, w); r = 1 - _env(1 - h, 0.0, np.exp(-1 / (rel * SR))); k = np.hanning(2 * w + 1); k /= k.sum(); s = np.convolve(np.pad(np.minimum(r, h), w, mode='edge'), k, 'valid'); return x * s[:, None], s
