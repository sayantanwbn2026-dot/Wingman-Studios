"""The score: 60 beats at 120 BPM, E flat. One beat is 24,000 samples, so every
hit starts on the exact sample its picture does.

The question the film opens with ("look the same?") is G, B flat, D, F and stays
open. The answer typed at the end ("Make mine different.") plays the same notes
and the click closes them on E flat."""
import json, sys, os, numpy as np, soundfile as sf
import dsp as d
from dsp import SR, db, hz, sec
HERE = os.path.dirname(os.path.abspath(__file__)); EV = json.load(open(os.path.join(HERE, 'events.json')))
B = SR // 2; N = 60 * B; PAD = 2 * SR; T = lambda beat: int(round(beat * B)); S2B = lambda s: s * 2

class Bus:
    def __init__(s): s.x = np.zeros((N + PAD, 2))
    def put(s, y, k, g):
        if y.ndim == 1: y = np.stack([y, y], 1)
        if k < 0: y = y[-k:]; k = 0
        n = min(len(y), len(s.x) - k)
        if n > 0: s.x[k:k + n] += y[:n] * g
drums, low, music, lead, fx = (Bus() for _ in range(5)); room, hall, echo, wet = (Bus() for _ in range(4))
def play(bus, y, beat, g, pan=0.0, rm=None, hl=None, ec=None, end=False):
    """g in dB; rm / hl / ec are the sends to the small room, the hall and the echo. end=True: the sound finishes on the beat"""
    if y.ndim == 1: y = d.pan(y, pan)
    elif pan: a = (pan + 1) * np.pi / 4; y = y * np.array([np.cos(a), np.sin(a)]) * 1.414
    k = T(beat) - (len(y) if end else 0); bus.put(y, k, db(g))
    for q, s in ((room, rm), (hall, hl), (echo, ec)):
        if s is not None: q.put(y, k, db(g + s))
cache = {}
def once(name, f):
    if name not in cache: cache[name] = f()
    return cache[name]
R = np.random.default_rng(12)
FS = SR // 100                                                   # speed curves are worked out at 100 Hz steps, then smoothed
def speed(f, a, c, pk=None):
    """how fast something on screen moves between beats a and c, 0..1"""
    n = T(c) - T(a); t = (T(a) + np.arange(n)) / SR; v = np.abs(np.gradient(f(t))); k = np.hanning(481); v = np.convolve(np.pad(v, 240, mode='edge'), k / k.sum(), 'valid'); return v / (pk or v.max())
def table(key):
    e = EV[key]; x = e['from'] + np.arange(len(e['v'])) / e['rate']; return lambda t: np.interp(t, x, e['v'])
def spring(t, t0, r, z): x = np.maximum(t - t0, 0); w = 2 * np.pi / r; wd = w * np.sqrt(1 - z * z); return 1 - np.exp(-z * w * x) * (np.cos(wd * x) + z * w / wd * np.sin(wd * x))
SOFT, SOAR, MOVE, GLIDE = (d.bezier(*p) for p in ((.16, 1, .3, 1), (.45, 0, .15, 1), (.45, 0, .1, 1), (.5, 0, .1, 1)))
def glide(q, dur): t0 = q / 2 - EV['peak'] * dur; return lambda t: GLIDE((t - t0) / dur)      # the camera: fastest exactly on the beat
def sweep(f, a, c, lo, hi, g, **k): v = speed(f, a, c, k.pop('pk', None)); pn = k.pop('pn', None); hl = k.pop('hl', None); play(fx, d.rush(v, lo, hi, *([] if pn is None else [np.linspace(*pn, len(v))]), **k), a, g, hl=hl)
def detents(f, a, c, step, g, lo=2300, hi=3400, seed=0, most=70, bus=None, pn=None):
    """one tick for every step the control travels: the sound of a slider"""
    t = np.arange(T(a), T(c)) / SR; v = f(t); q = np.floor(v / step); k = np.nonzero(np.diff(q))[0]; sp = np.abs(np.gradient(v)) * SR
    last = -9999
    for j, i in enumerate(k):
        if i - last < 170: continue
        last = i; s = min(1, sp[i] / 3800); play(bus or fx, once(('dt', j % 5, round(s, 1)), lambda: d.tick(lo + (hi - lo) * s, .0022, j % 5)), a + i / B, g - 5 * (1 - s) + R.uniform(-1.2, 1.2), pn(v[i]) if pn else 0, rm=-14)
KICK, CLAP, SNAP, HAT, OPEN, SHK = d.kick(), d.clap(), d.snap(), d.hat(.024), d.hat(.105, 23, 7000), d.shaker(); pumps = []
def kick(beat, g=0.0, pump=1.0, y=None): play(drums, KICK if y is None else y, beat, g - 3); pumps.append((T(beat), pump))
CLICK = d.click()

# ===================================================================== 0–10 the question
play(low, d.thump(52), 0, -9, hl=-20); play(lead, d.bell('Bb5', 1.6, .3, .5), 0, -25, hl=-4)
for q, g in ((1, -15), (2, -15), (3, -14), (4, -14), (5, -9), (6, -11), (7, -10), (8, -10), (9, -11)): play(low, d.thump(54 if q < 5 else 50, .12), q, g)
play(music, d.pad(['Eb3', 'Bb3', 'F4'], 2.1, .9, .4, 620, 11, air=.05), 0.3, -31, hl=-8); play(music, d.pad(['Ab2', 'Eb3', 'C4', 'G4'], 1.5, .12, .25, lambda t: 500 + 800 * np.clip(t, 0, 1.5), 12, air=.06), 5, -27, hl=-8); play(music, d.pad(['Bb2', 'F3', 'C4', 'Eb4'], .92, .1, .08, lambda t: 700 + 2600 * np.clip(t, 0, 1) ** 2, 13, air=.08), 8, -26, hl=-10)
MOTIF = ((1, 'Bb4', .5), (1.5, 'G4', .45), (2, 'C5', .5), (3, 'Bb4', .5), (4, 'G4', .5), (4.5, 'Bb4', .55), (5, 'D5', .8), (5.5, 'F5', .7))
def voice(beat, n, v=.6, g=0.0, hl=-11, ec=-15): play(lead, d.felt(n, v, 2.2), beat, -12.5 + g, hl=hl, ec=ec); play(lead, d.mallet(n, .8, .9), beat, -16 + g, rm=-12, ec=ec + 1)
for q, n, v in MOTIF: voice(q, n, v, (v - .6) * 7)
for q, ns, g in ((1, ('Eb3', 'Bb3'), -20), (3, ('C3', 'G3'), -20), (5, ('Ab2', 'Eb3', 'C4'), -15), (7, ('F3', 'Ab3', 'C4'), -20), (8, ('Bb2', 'F3', 'Ab3'), -17)):
    for i, n in enumerate(ns): play(lead, d.felt(n, .42, 2.4, i), q, g, (i - 1) * .3, hl=-10)
START = {0, 4, 9, 15, 23, 28, 32, 36}
for i, t in enumerate(EV['typed']):
    if EV['question'][i] != ' ': play(fx, d.key(i), S2B(t), -14.5 + R.uniform(-2.5, 1.5) + (2.5 if i in START else 0), -.3 + .6 * i / 36, rm=-13)
play(fx, d.pop('Eb4', 1.8, .05), 5, -13, rm=-10); play(fx, d.tick(2900), 5.25, -20, -.4, rm=-10); play(fx, d.pop('Bb4', 1.6, .04), 5.5, -14, .35, rm=-10)
play(fx, d.rush(np.exp(-sec(.3) / .09) * np.minimum(sec(.3) / .02, 1), 500, 4200, seed=140), 6, -14)
for i, n in enumerate(('G5', 'F5', 'Eb5')): play(fx, d.pop(n, 1.3, .028), 6.06 + i * .16, -19, -.3 + .1 * i, rm=-8)
for i in range(20): play(drums, SHK, 5 + i / 4, -30 + i * .5 + (2 if i % 4 == 2 else 0), .2)
for q in (7, 9): play(drums, SNAP, q, -11.5, rm=-8, hl=-16)
play(lead, d.mallet('C5', .8, .7), 7, -20, .1, hl=-9, ec=-14); play(lead, d.mallet('Eb5', .8, .7), 7.5, -21, -.1, hl=-9, ec=-14)
play(fx, CLICK, 8, -6, .3, rm=-12); play(fx, d.pop('Bb3', 1.4, .06), 8, -17, .2, rm=-12)
for i, n in enumerate(('Bb5', 'C6', 'Eb6')): play(fx, d.mallet(n, .3, .3), 8.125 + i * .125, -22, .3, hl=-8)
play(fx, d.rush(np.exp(-sec(.6) / .17) * np.minimum(sec(.6) / .04, 1), 320, 5600, seed=150), 8.5, -10, hl=-14); play(fx, d.pop('Eb3', 1.7, .07), 8.5, -13, rm=-12); play(fx, d.click(.02, .25), 8.5, -9, -.1, rm=-9); play(fx, d.tick(1900, .004), 8.5, -9, .1, rm=-9)
for q, p in [(8.8 + .07 * i, -.6) for i in range(3)] + [(8.94, -.45), (8.99, -.4)] + [(9.04 + .05 * i, .1 + .1 * i) for i in range(4)] + [(9.2, .5)] + [(9.3 + .06 * i, -.1) for i in range(3)]: play(fx, d.tick(2100 + 700 * (q - 8.7), .002, int(q * 50) % 9), q, -21, p, rm=-10)
for i, n in enumerate(('C5', 'Eb5', 'G5')): play(fx, d.pop(n, 1.5, .035), 9.125 + i * .25, -16, (i - 1) * .5, rm=-9)
play(fx, d.swell(.62, 300, 6500, 131, 3.4), 10, -17, end=True)

# ===================================================================== 10–16 the same, the same, the same
SAME = ('C3', 'Eb3', 'G3', 'C4')
for i in range(6):
    q = 10 + i; up = i / 5; big = i in (2, 4); kick(q, -2.5 + 1.5 * up, .9); play(music, once('flat', lambda: d.flat(SAME, .17, 1700)), q, -5, rm=-12 + 1.4 * i); play(low, d.bass(hz('C2'), .17, 1.1), q, -9)
    play(drums, CLAP, q, -16 + 9 * up + (2 if big else 0), rm=-9)
    if i > 1: play(music, d.stab(('C3', 'G3', 'C4', 'Eb4') + (('G4', 'C5') if i > 2 else ()) + (('Eb5', 'G5') if i > 3 else ()), .26, 3600 + 800 * i, .07, .09, 60 + i), q, -10.5 + 1.2 * i + (1.5 if big else 0), rm=-8, hl=-15 + .6 * i)
    for s in range(1, 4): play(drums, HAT, q + s / 4, -21 + i * 1.1 + (1.5 if s == 2 else 0), .15)
    n = (1, 1, 2, 2, 4, 8)[i]
    for s in range(1, n): play(music, once('flat', None), q + s / n, -12 - (.45 if n == 8 else 1.1) * s, (.7 if s % 2 else -.7), rm=-12)
for q, dur, n, g in ((12, 1.15, 14, -10), (14, 1.35, 95, -7.5)):   # every step back: air, and a flurry of new copies
    sweep(glide(q, dur), q - .8, q + 1.6, 240, 4200 + 800 * (q > 12), g, seed=160 + q, power=1.2, hl=-16)
    for j in range(n): u = R.random() ** .8; play(fx, once(('fl', j % 12), lambda: d.tick(1500 + 260 * (j % 12), .0019, j % 12)), q - .45 + u * (1.3 if n < 50 else 1.9), -22 - 2.5 * u - (3 if n > 50 else 0), R.uniform(-.95, .95), rm=-9)
play(fx, d.swell(.9, 300, 7800, 132, 3.2, .006), 16, -13, end=True)

# ===================================================================== 16–22 what if yours didn't
t = sec(.62); f = 34 + 330 * np.exp(-t / .13); x = d.flt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.sin(2 * np.pi * np.cumsum(f) / SR), 180 + 2800 * np.exp(-t / .1), 1.2, 0, 2) * np.exp(-t / .22)
play(fx, d.edge(x, .001, .1), 16, -13, hl=-12); play(fx, d.boom(37, 100, .3, 1.4), 16, -10.5, hl=-18); play(fx, d.click(.03, .5), 16, -7, rm=-6, hl=-10)
play(music, d.pad(('C2', 'G2', 'C3'), 2.6, .3, .3, 260, 21, air=.03), 16.1, -21, hl=-10); play(low, d.sub(hz('C2'), 2.4, .15, .3), 16.2, -20)
for q, ns, v, g in ((16, ('C4', 'G3'), .5, -1), (16.5, ('D4',), .5, -1), (17, ('G4', 'Bb3', 'Eb3'), .72, 1.5), (17.5, ('F4', 'Bb3'), .55, 0), (18.5, ('G4',), .35, -5), (19, ('F4', 'C4'), .35, -5)):
    for i, n in enumerate(ns): play(lead, d.felt(n, v, 2.6, i), q, -11.5 + g - 5 * (i > 0), (0, -.3, .3)[i], hl=-7, ec=-13 if i == 0 else None)
play(lead, d.bell('G5', 1.6, .35, .5), 17, -23, hl=-3); play(lead, d.bell('Bb5', 1.6, .3, .5), 17.02, -27, hl=-3)
for q, g in ((17, -12), (17.25, -17), (18, -12), (18.25, -17), (19, -11), (19.25, -16), (20, -8), (21, -12), (21.5, -15)): play(low, d.thump(48, .13), q, g)
play(fx, d.rush(np.sin(np.linspace(0, np.pi, int(.36 * SR))) ** 2, 400, 2600, seed=165), 19.2, -21, hl=-10)
# one light comes back on, and we go to it
play(fx, d.click(.02, .3), 20, -7, rm=-8, hl=-9); play(fx, d.tick(2300, .004), 20, -13, rm=-9); play(lead, d.bell('Eb6', 1.4, .3, .4), 20, -24, hl=-4)
sweep(glide(20, 1.5), 19, 22, 170, 6000, -6.5, seed=170, power=1.2, hl=-12)
t = sec(1.0); u = GLIDE((t + .036) / 1.5); x = d.saws([hz('Bb2'), hz('F3'), hz('Bb3')], 1.0, 5, 16, .9, 22, 2 ** (t / 1.0) ** 2); x = d.flt(x[:len(t)], 260 + 3200 * np.sin(np.pi * np.clip(t / 1.0, 0, 1)) ** 1.5, .9, 0, 2) * (np.sin(np.pi * np.clip(t / 1.0, 0, 1)) ** .8)[:, None]; play(fx, d.edge(x, .01, .03), 19.5, -17, hl=-10)
play(fx, d.pop('F4', 1.5, .04), 20.7, -21, .4, rm=-9); play(fx, d.tick(2700), 20.95, -26, .4, rm=-9)
play(fx, d.click(.004, .001), 21, -11, .35, rm=-9, hl=-14); play(fx, d.pop('Bb3', 1.3, .05), 21, -20, .3, rm=-9)
slide = table('slide'); at = lambda v: np.clip(v / 900, -.8, .8)
detents(slide, 21.2, 21.97, 3.2, -13, 2000, 2000, pn=at)
play(fx, d.bell('F6', .5, .2, .4), 21.02, -27); play(fx, d.swell(.46, 240, 8200, 133, 2.6, .010), 21.92, -12, end=True)

# ===================================================================== 22–42 the difference
CH = {'Eb': ('G3', 'Bb3', 'D4', 'F4'), 'Cm': ('G3', 'Bb3', 'D4', 'Eb4'), 'Fm': ('Ab3', 'C4', 'Eb4', 'G4'), 'Ab': ('G3', 'C4', 'Eb4', 'Bb4'), 'Bb': ('Ab3', 'C4', 'Eb4', 'F4')}
BAR = [(22, 'Eb', 'Eb2', {0: 1, 3: .62, 6: .66}), (24, 'Eb', 'Eb2', {0: 1, 3: .62, 6: .8}), (26, 'Eb', 'Eb2', {0: 1, 3: .6, 6: .7}), (28, 'Cm', 'C2', {0: 1, 3: .62, 6: .7}), (30, 'Cm', 'C2', {0: .95, 3: .62, 6: .78}), (32, 'Fm', 'F2', {0: 1, 3: .62, 6: .76}), (34, 'Fm', 'F2', {0: .95, 3: .62, 6: .8}), (36, 'Ab', 'Ab1', {0: 1, 3: .62, 6: .76}), (38, 'Ab', 'Ab1', {0: 1, 2: .66, 4: .82, 6: .82}), (40, 'Bb', 'Bb1', {0: 1, 2: 1, 4: 1.12})]
LAST = 40
filt = Bus()                                                     # what the slider opens and closes
for q0, c, bn, pat in BAR:
    for s, v in pat.items():
        q = q0 + s / 4; long = s == 0 or q >= LAST; g = 20 * np.log10(v)
        play(filt, once((c, long), lambda: d.stab(CH[c] + ((CH[c][1][:-1] + '4',) if long and CH[c][1][:-1] + '4' not in CH[c] else ()), .72 if long else .3, 9000 if long else 6600, .19 if long else .10, .26 if long else .12, 70 + len(c))), q, -2.5 + g, rm=-13, hl=-17 if long else -21)
        play(filt, once((c, 'ep', long), lambda: d.ep(CH[c], 1.0 if long else .5, .9, 4, .34 if long else .16)), q, -12 + g, rm=-14)
    play(music, d.pad(CH[c], .98, .05, .12, 2400, 30 + int(q0), air=.08), q0, -20, hl=-13)
    for s in range(8 if q0 < LAST else 4):
        m = CH[c][(0, 2, 1, 3, 2, 3, 1, 2)[s]]; m = m[:-1] + str(int(m[-1]) + 1); play(filt, once(('arp', m), lambda: d.pluck(m)), q0 + s / 4, -11.5 - (2.5 if s % 2 else 0), .45 * (-1) ** s, rm=-14, ec=-10)
    f = hz(bn)
    for s, l, o, v in ((0, .30, 1, 1), (3, .13, 2, .74), (5, .06, 1, .55), (6, .20, 1, .9)) if q0 < LAST else ((0, .2, 1, 1), (2, .2, 1, 1), (4, .34, 1, 1)): play(low, d.bass(f * o, l, .8 if q0 < 24 else 1.0), q0 + s / 4, -6.5 + 20 * np.log10(v))
play(low, d.sub(hz('Eb1'), .36, .003, .2, 2.4), 22, -7)
for q in range(22, 42): kick(q, 0 if q in (22, 24, 26, 28, 32, 36, 38, 40) else -.8)
for q in range(23, 42, 2): play(drums, CLAP, q, -4.5, rm=-10, hl=-19); play(drums, SNAP, q, -9, rm=-9)
for q in range(22, 41):
    play(filt, OPEN, q + .5, -11, .12, rm=-16)
    for s, g in ((0, -20), (1, -22), (2, -17), (3, -19)): play(filt, HAT, q + s / 4, g + R.uniform(-1, .6), -.18)
    for s, g in ((.25, -20), (.75, -18)): play(filt, SHK, q + s, g, .45)
for q, g in ((22.75, -21), (23.5, -24), (24.75, -21), (25.75, -20), (26.75, -21), (28.75, -21), (29.75, -20), (30.75, -21), (32.75, -21), (33.75, -20), (34.75, -21), (36.75, -21), (37.75, -20), (38.75, -21)): play(drums, d.rim(1180 if g < -20.5 else 1420), q, g + 4, -.42, rm=-9)
LINE = ((22, 'Bb4'), (22.5, 'G4'), (23, 'C5'), (23.5, 'Bb4'), (24, 'G4'), (24.5, 'Bb4'), (25, 'Eb5'), (26, 'F5'), (26.5, 'Eb5'), (27, 'Bb4'), (28, 'Eb5'), (28.5, 'C5'), (29, 'G4'), (29.5, 'C5'), (30, 'D5'), (30.5, 'Eb5'), (31, 'G5'), (31.5, 'Eb5'), (32, 'C5'), (32.5, 'Ab4'), (33, 'C5'), (33.5, 'F5'), (34, 'Eb5'), (35, 'C5'), (35.5, 'Ab4'), (36, 'C5'), (36.5, 'Eb5'), (37.5, 'C5'), (38.5, 'Eb5'), (39.5, 'G5'), (40, 'F5'), (40.5, 'Eb5'), (41, 'Bb5'))
for q, n in LINE: play(filt, d.mallet(n, .7, .95), q, -8.5, .1, rm=-13, ec=-10, hl=-20); play(filt, d.bell(n[:-1] + str(int(n[-1]) + 1), .7, .7, .16), q, -19, -.1, hl=-14)
CR = d.crash(); play(drums, CR, 22, -9, hl=-16); play(drums, CR, 24, -13, .25, hl=-16); play(drums, d.crash(1.4, 45, .4), 28, -15, -.2); play(drums, d.crash(1.4, 46, .4), 32, -16, .2); play(drums, d.crash(1.4, 45, .4), 36, -15, -.2); play(drums, CR, 40, -11, hl=-14)
# the slider: what you hear opens with what you see
for q, hi, g, sd in ((22, 7200, -14, 180), (24, 7600, -14.5, 188)): play(fx, d.rush(speed(slide, q, q + 1.8, 40 / 480), 420, hi, at(slide((T(q) + np.arange(T(1.8))) / SR)), seed=sd, power=1.0), q, g); detents(slide, q, q + 1.7, 26, -13, 2300, 3600, pn=at)
for i, n in enumerate(('Eb5', 'G5', 'Bb5', 'D6', 'F6', 'Bb6')): play(fx, d.bell(n, 1.0, .5, .22), 24.2 + i * .1, -20, -.4 + .16 * i, hl=-9)     # the name rises, letter by letter
play(fx, CLICK, 26, -5, .3, rm=-12); play(fx, d.rush(speed(lambda t: spring(t, 13, .8, .92), 26, 27.4), 240, 5200, seed=192), 26, -12, hl=-14); play(fx, d.boom(42, 130, .18, .7), 26, -12)
for i, n in enumerate(('Eb5', 'G5', 'Bb5')): play(fx, d.pop(n, 1.5, .045), 27 + i * .0625, -12, (-.6, 0, .6)[i], rm=-8, hl=-14)
# the desks: the camera's own speed, left and right
cam = table('shotX')
for q, s in ((28, 1), (32, -1), (36, -1)): v = speed(cam, q - .8, q + 1.5); play(fx, d.rush(v, 230, 6000, s * np.linspace(-.8, .8, len(v)), seed=200 + q, power=1.25), q - .8, -6, hl=-16)
detents(lambda t: 170 * np.clip((t - 14.15) / .35, 0, 1), 28.3, 29, 14, -18, 1800, 2400)
play(fx, d.tick(2500, .004), 29, -9, -.2, rm=-8); play(fx, d.rim(880), 29, -11, -.2, rm=-8); play(fx, d.pop('Eb4', 1.35, .05), 29, -17, -.2, rm=-10)
play(fx, CLICK, 30, -7, -.2, rm=-12); play(fx, d.rush(np.exp(-sec(.8) / .22) * np.minimum(sec(.8) / .012, 1), 300, 4200, seed=215), 30, -14.5)
for i, n in enumerate(('G4', 'Bb4', 'D5', 'G5')): play(fx, d.pop(n, 1.45, .06), 30 + i / 2, -11, .1 + .16 * i, rm=-8, hl=-15)
for i in range(8): play(fx, d.tick(1500 + 260 * i, .0028, i), 30 + i / 4, -16 + i * .5, .35, rm=-9)
web = table('webW')
for q in (33, 34): play(fx, d.tick(1900, .004), q, -9, .25, rm=-9); play(fx, d.rush(speed(web, q, q + .99, 40 / 480), 500, 5200, seed=220 + int(q), power=1.0), q, -17.5)
detents(web, 33, 34.9, 13, -14, 2200, 3300)
detents(lambda t: 356 * SOFT((t - 17.5) / .95), 35, 36.2, 14, -14, 2600, 3000)
for q, n in ((37, 'Ab4'), (38, 'C5'), (39, 'Eb5')):
    t = sec(.4); f = hz(n) * (1 - .5 * np.exp(-t / .055)) * (1 + .02 * np.sin(2 * np.pi * 5.5 * t)); x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / .14); play(fx, d.edge(x, .002, .05), q, -11.5, .25, rm=-10, hl=-16); play(fx, d.tick(2100, .0035), q, -19, .25, rm=-9)
detents(table('count'), 37, 40.4, 4, -21, 3000, 3000)
for q, n in ((38, 'G5'), (38.5, 'Bb5'), (39, 'Eb6')): play(fx, d.bell(n, 1.0, .6, .24), q, -11, .5, rm=-12, hl=-13)
sweep(glide(40, 1.3), 39.1, 41.8, 200, 5600, -11, seed=230, power=1.0, hl=-12)
for q, g in ((40.5, -10), (41, -8)): play(fx, d.boom(44, 120, .15, .6), q, g)
kick(40.5, -2.5, .7); play(drums, SNAP, 40.5, -15, rm=-8)
play(fx, d.swell(.48, 260, 5200, 134, 2.8), 42, -14, end=True)

# ===================================================================== 42–48 the wing
play(fx, d.boom(34, 110, .5, 2.0), 42, -7.5, hl=-18); play(fx, d.click(.03, .5), 42, -6, rm=-6, hl=-8)
play(music, d.pad(('Bb1', 'F2', 'Bb2', 'Eb3'), 2.95, .4, .05, lambda t: 230 + 260 * np.clip(t, 0, 2) / 1.3 + 5600 * np.clip((t - 2.0) / .95, 0, 1) ** 2, 41, air=.05), 42, -17.5, hl=-9); play(low, d.sub(hz('Bb1'), 2.86, .3, .06), 42.1, -17)
play(music, d.pad(('F3', 'Bb3', 'D4', 'F4', 'C5'), 1.0, .55, .04, lambda t: 500 + 6500 * np.clip(t, 0, 1) ** 1.6, 42, air=.08), 46, -17, hl=-8)      # the sun comes up
sweep(lambda t: SOAR((t - 21.01) / .96), 42, 44, 180, 2600, -17, seed=240, hl=-10)
for i, (q, n, c, ld) in enumerate(((44, 'Bb3', ('Bb2', 'F3', 'Bb3'), .42), (45, 'Eb4', ('Bb2', 'Eb3', 'Bb3', 'Eb4'), .46), (46, 'G4', ('Bb2', 'G3', 'Bb3', 'Eb4', 'G4'), .46))):
    play(fx, d.swell(ld, 260, 5200 + 900 * i, 135 + i, 2.6, .004), q, -11 + i, end=True); play(fx, d.metal(n, 1.8, .5, i), q, -6 + .8 * i, (-.18, .05, .2)[i], rm=-12, hl=-9); play(fx, d.boom(42, 130, .17, .8), q, -9.5, hl=-20); kick(q, -2.5, .8)
    play(music, d.stab(c, .8, 3200 + 1300 * i, .16, .22, 80 + i), q, -5.5 + i, rm=-12, hl=-10); play(fx, d.glint(.66, i, 1900, 6800 + 900 * i, .5), q + .06, -14 + i, (-.3, 0, .3)[i], hl=-6)
for q, n, g in ((43, 'F4', -6), (43.5, 'Bb3', -7)): voice(q, n, .4, g, -8, -13)
for q, g in ((43, -13), (47, -9)): play(low, d.thump(48, .13), q, g)
for i, (q, n) in enumerate(((46.5, 'Bb4'), (46.75, 'D5'), (47, 'F5'), (47.25, 'G5'), (47.5, 'Bb5'), (47.75, 'D6'))): play(lead, d.bell(n, 1.0, .5, .3), q, -19 + i * .8, -.35 + .14 * i, hl=-7, ec=-14)
play(fx, d.glint(.9, 5, 2200, 9200, .6), 46.9, -15, 0, hl=-5)
for i in range(24): s = 42 + i / 4; play(drums, HAT, s, -31 + i * .5 + (2.5 if i % 4 == 2 else 0), .2 * (-1) ** i)
for i in range(1, 16): play(drums, HAT, 47 + i / 16, -26 + i * .7, -.2 * (-1) ** i)
play(fx, d.swell(.96, 240, 9000, 139, 3.0, .006), 48, -10, end=True)

# ===================================================================== 48–60 the answer
kick(48, 0); play(drums, CR, 48, -6, hl=-12); play(low, d.sub(hz('Eb1'), .7, .003, .35, 2.0), 48, -11); play(fx, d.boom(42, 125, .2, 1.0), 48, -11)
play(music, d.stab(('Eb3', 'Bb3', 'F4', 'G4', 'Bb4', 'Eb5'), 1.5, 9500, .4, .55, 90, 1, 900), 48, -2.5, rm=-14, hl=-9); play(music, d.ep(('Eb3', 'Bb3', 'G4', 'Bb4'), 2.0, .9, 5, .8), 48, -12, hl=-10)
for i, n in enumerate(('Bb5', 'Eb6', 'G6')): play(lead, d.bell(n, 2.0, .6, .5), 48 + i * .0625, -14 - 2 * i, (i - 1) * .4, hl=-7)
sweep(lambda t: MOVE((t - 24.06) / .78), 48, 49.8, 500, 5200, -15, pn=(-.5, .5), seed=250, hl=-10)
for q, g in ((49, -7), (50, -3.5), (51, -6), (52, -3), (53, -6), (54, -5), (55, -3.5), (56, -6)): kick(q, g, .7)
for q in (49, 51, 53, 55): play(drums, SNAP, q, -9, rm=-8, hl=-15); play(drums, CLAP, q, -14, rm=-9)
for i in range(34): play(drums, SHK, 48 + i / 4, -22 + (3 if i % 4 == 2 else 0), .3); play(drums, HAT, 48 + i / 4, -24 + (4 if i % 4 == 2 else 0), -.25)
AN = [(48, 'Eb2', None, 2), (50, 'Ab1', ('G3', 'C4', 'Eb4', 'Bb4'), 2), (52, 'G1', ('Bb3', 'Eb4', 'G4', 'Bb4'), 2), (54, 'F1', ('Ab3', 'C4', 'Eb4', 'G4'), 1), (55, 'Ab1', ('G3', 'C4', 'Eb4', 'F4'), 1), (56, 'Bb1', ('Ab3', 'C4', 'Eb4', 'F4'), .5), (56.5, 'Bb1', ('Ab3', 'C4', 'D4', 'G4'), .5)]
for q, bn, c, l in AN:
    play(low, d.bass(hz(bn), min(.8, l * .5 - .03), .6), q, -9.5)
    if c: play(music, d.stab(c, .9 * min(1, l + .2), 5600, .22, .3, 95 + int(q)), q, -8.5, rm=-13, hl=-11); play(music, d.ep(c, 1.2, .8, 6, .5), q, -12.5, hl=-12)
    if c and l == 2: play(music, d.ep(c, .8, .6, 6, .3), q + 1.5, -17, hl=-12)
    play(music, d.pad(c or ('Eb3', 'Bb3', 'F4', 'G4'), l * .5 - .02, .04, .16, 1700, 100 + int(q * 2), air=.05), q, -24, hl=-10)
sweep(glide(50, .95), 49.2, 51.2, 380, 4200, -14, seed=255, hl=-12)
for q, n, g in ((50.25, 'G4', -2), (50.5, 'Bb4', -1), (50.75, 'F5', 2), (52, 'G4', -1), (52.25, 'Bb4', 0), (52.5, 'Eb5', 4.5)): voice(q, n, .75, g + 1.5, -10, -14)
play(lead, d.bell('F6', 1.2, .5, .3), 50.75, -24, hl=-7); play(lead, d.bell('Eb6', 1.4, .5, .36), 52.5, -20, hl=-7); play(lead, d.felt('Eb4', .6, 2), 52.5, -14, hl=-10)
play(lead, d.mallet('G5', .8, .5), 53.5, -20, .2, hl=-9, ec=-13); play(lead, d.mallet('F5', .8, .5), 53.75, -21, -.2, hl=-9, ec=-13)
play(fx, d.rush(np.sin(np.linspace(0, np.pi, int(.3 * SR))) ** 2, 500, 3600, seed=258), 54.5, -17); play(fx, d.pop('Eb4', 1.7, .06), 55, -7.5, rm=-10); play(fx, d.rush(np.exp(-sec(.3) / .1) * np.minimum(sec(.3) / .015, 1), 400, 2600, seed=259), 55, -21); play(fx, d.tick(2800), 55.25, -28, -.4, rm=-10)
play(fx, d.pop('Bb4', 1.6, .045), 55.5, -13, .35, rm=-10)
for i, t in enumerate(EV['typedAt']):
    if EV['answer'][i] != ' ': play(fx, d.key(60 + i), S2B(t), -13 + R.uniform(-2, 1.5) + (2 if i in (0, 5, 10) else 0), -.3 + .3 * i / 20, rm=-13)
for q, n, g in ((55.5, 'G4', 0), (56, 'Bb4', 0), (56.25, 'D5', 2)): voice(q, n, .7, g + 1, -11, -40)
play(fx, d.swell(.46, 300, 6500, 137, 3.0, .008), 57, -17, end=True)
play(fx, CLICK, 57, -3.5, .3, rm=-12); kick(57, -1, .6); play(drums, d.crash(2.0, 47, .5), 57, -17, hl=-10); play(low, d.sub(hz('Eb1'), 1.1, .003, .7, 1.6), 57, -11.5); play(low, d.bass(hz('Eb2'), .9, .5), 57, -12)
play(music, d.stab(('Eb3', 'Bb3', 'F4', 'G4', 'Bb4'), 1.5, 6800, .42, .55, 97, 1, 800), 57, -5, rm=-13, hl=-8); play(music, d.ep(('Eb3', 'Bb3', 'Eb4', 'G4', 'Bb4'), 2.6, .8, 7, 1.0), 57, -10.5, hl=-10); play(music, d.pad(('Eb3', 'Bb3', 'F4', 'G4'), 1.45, .1, .6, 1500, 160, air=.05), 57, -23, hl=-8); voice(57, 'Eb5', .85, 4, -9, -40)
play(fx, d.bell('G5', 1.2, .5, .3), 57.5, -13, .3, hl=-9); play(fx, d.bell('Bb5', 1.2, .5, .3), 57.625, -13, .3, hl=-8)
for q in (57.75, 57.875): play(fx, d.tick(2500), q, -31, -.2, rm=-9)
play(lead, d.mallet('F5', .8, .5), 58, -17, .15, hl=-9)
play(lead, d.bell('Eb6', 1.6, .6, .5), 58.5, -10.5, .35, hl=-6); play(lead, d.bell('G5', 1.6, .5, .5), 58.5, -12, .1, hl=-6); play(lead, d.bell('Bb5', 1.6, .5, .45), 58.5, -18, -.2, hl=-6)

# ===================================================================== mix
n = N + PAD; k = np.arange(n); tt = k / SR
pump = np.zeros(n)
for p, a in pumps: s = max(0, p - 120); w = np.clip((k[s:p + 13000] - p) / 12000, 0, 1); c = np.where(k[s:p + 13000] < p, (k[s:p + 13000] - s) / 120, .5 + .5 * np.cos(np.pi * w ** .62)); pump[s:p + 13000] = np.maximum(pump[s:p + 13000], c * a)
rev = table('reveal')(np.clip(tt, 10.2, 13.9)); cut = np.where(tt < 11, 22000, np.where(tt > 12.8, 22000, 420 * (22000 / 420) ** np.clip(rev, 0, 1) ** 1.15)); ks = np.hanning(1201); cut = np.exp(np.convolve(np.pad(np.log(cut), 600, mode='edge'), ks / ks.sum(), 'valid'))
F = d.flt(filt.x, cut, .85, 0, 2); mus = music.x + F
vac = np.interp(tt, (0, 10.05, 10.3, 10.5, 10.7, 10.9, 10.965, 10.975, 11, 99), (1, 1, .42, .2, .09, .03, 0, 0, 1, 1)); lead.x *= vac[:, None]; music.x *= vac[:, None]; mus *= vac[:, None]
lead.x += d.pingpong(echo.x, .375, .40, 5, 3600)
HALL = d.room(1.9, 5, .018, .8, 1.3, .5); ROOM = d.room(.42, 9, .002, 1.0, .6, .7)
hl = d.bq(d.verb(hall.x, HALL), 'highpass', 190); rm = d.bq(d.verb(room.x, ROOM), 'highpass', 150)
stems = {'drums': drums.x, 'low': low.x * (1 - .72 * pump)[:, None], 'music': mus * (1 - .56 * pump)[:, None], 'lead': lead.x * (1 - .22 * pump)[:, None], 'fx': fx.x * (1 - .12 * pump)[:, None], 'hall': hl * .85 * np.interp(tt, (0, 10.2, 10.5, 10.75, 10.965, 10.975, 10.998, 99), (1, 1, .4, .16, .05, 0, 1, 1))[:, None] * (1 - .5 * pump)[:, None], 'room': rm * 1.0}
TRIM = json.loads(os.environ.get('TRIM', '{}'))
mix = sum(v * db(TRIM.get(q, 0)) for q, v in stems.items()); mix = d.bq(mix, 'highpass', 26)
side = (mix[:, 0] - mix[:, 1]) / 2; mid = mix.mean(1); side = d.bq(side, 'highpass', 130); side = side + .35 * d.bq(side, 'highpass', 450); mix = np.stack([mid + side, mid - side], 1)   # the low end stays in the middle
mix = d.eq(d.eq(d.eq(mix, 300, -1.8, .8), 1900, 4.4, .6, 'shelf'), 8500, -3.4, .7, 'shelf'); mix, gr = d.glue(mix * db(-3), -9.5, 1.7, .02, .16)
end = np.clip((tt - 29.45) / .54, 0, 1); mix *= (np.cos(np.pi / 2 * end) ** 1.5)[:, None]; mix = mix[:N]
def finish(x, target=-14.0):
    g = target - d.loud(x)[0]
    for _ in range(4): y, s = d.limit(d.clip(x * db(g), 1.0), -1.3); L = d.loud(y)[0]; g += target - L
    return y, s, g
out, s, g = finish(mix); m = int(.004 * SR); out[-m:] *= np.linspace(1, 0, m)[:, None]
print(f'gain {g:+.1f} dB  loudness {d.loud(out)[0]:.2f} LUFS  true peak {20 * np.log10(d.peak4(out)):.2f} dB  limiter {20 * np.log10(s.min()):.1f} dB  glue {gr.max():.1f} dB  length {len(out)}')
sf.write(os.path.join(HERE, 'score.wav'), out, SR, subtype='PCM_24')
if '--stems' in sys.argv: np.savez(os.path.join(HERE, 'stems.npz'), **{q: v[:N].astype(np.float32) for q, v in stems.items()})
