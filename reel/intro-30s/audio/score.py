"""The score: 40 beats at 120 BPM, E flat. One beat is 24,000 samples, so every
hit starts on the exact sample its picture does.

The question the film opens with ("look the same?") is G, B flat, D, F and stays
open. The answer typed at the end ("Make mine different.") plays the same notes
and the click closes them on E flat."""
import json, sys, os, numpy as np, soundfile as sf
import dsp as d
from dsp import SR, db, hz, sec
HERE = os.path.dirname(os.path.abspath(__file__)); EV = json.load(open(os.path.join(HERE, 'events.json')))
B = SR // 2; N = 40 * B; PAD = 2 * SR; T = lambda beat: int(round(beat * B)); S2B = lambda s: s * 2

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
SOFT, WHIP, DIVE, LIFT, MOVE, ZIP = (d.bezier(*p) for p in ((.16, 1, .3, 1), (.62, 0, .1, 1), (.62, 0, .14, 1), (.3, 0, .12, 1), (.5, 0, .08, 1), (.12, .85, .2, 1)))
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

# ===================================================================== 0–8 the question
play(low, d.thump(52), 0, -9, hl=-20); play(lead, d.bell('Bb5', 1.6, .3, .5), 0, -25, hl=-4)
for q, g in ((1, -15), (2, -14), (3, -14), (4, -9), (5, -11), (6, -10), (7, -10)): play(low, d.thump(54 if q < 4 else 50, .12), q, g)
play(music, d.pad(['Eb3', 'Bb3', 'F4'], 1.6, .9, .4, 620, 11, air=.05), 0.3, -31, hl=-8); play(music, d.pad(['Ab2', 'Eb3', 'C4', 'G4'], 1.0, .12, .25, lambda t: 500 + 900 * np.clip(t, 0, 1.2), 12, air=.06), 4, -27, hl=-8); play(music, d.pad(['Bb2', 'F3', 'C4', 'Eb4'], .92, .1, .08, lambda t: 700 + 2600 * np.clip(t, 0, 1) ** 2, 13, air=.08), 6, -26, hl=-10)
MOTIF = ((1, 'Bb4', .5), (1.5, 'G4', .45), (2, 'C5', .5), (2.5, 'Bb4', .45), (3, 'G4', .5), (3.5, 'Bb4', .55), (4, 'D5', .8), (4.5, 'F5', .7))
def voice(beat, n, v=.6, g=0.0, hl=-11, ec=-15): play(lead, d.felt(n, v, 2.2), beat, -12.5 + g, hl=hl, ec=ec); play(lead, d.mallet(n, .8, .9), beat, -16 + g, rm=-12, ec=ec + 1)
for q, n, v in MOTIF: voice(q, n, v, (v - .6) * 7)
for q, ns, g in ((1, ('Eb3', 'Bb3'), -20), (3, ('C3', 'G3'), -20), (4, ('Ab2', 'Eb3', 'C4'), -15), (6, ('Bb2', 'F3', 'Ab3'), -17)):
    for i, n in enumerate(ns): play(lead, d.felt(n, .42, 2.4, i), q, g, (i - 1) * .3, hl=-10)
for i, t in enumerate(EV['typed']):
    if EV['question'][i] != ' ': play(fx, d.key(i), S2B(t), -14.5 + R.uniform(-2.5, 1.5) + (2.5 if i in (0, 4, 9, 15, 23, 28, 32, 36) else 0), -.3 + .6 * i / 36, rm=-13)
play(fx, d.pop('Eb4', 1.8, .05), 4, -13, rm=-10); play(fx, d.tick(2900), 4.25, -20, -.4, rm=-10); play(fx, d.pop('Bb4', 1.6, .04), 4.5, -14, .35, rm=-10)
play(fx, d.rush(np.exp(-sec(.3) / .09) * np.minimum(sec(.3) / .02, 1), 500, 4200, seed=140), 5, -14)
for i, n in enumerate(('G5', 'F5', 'Eb5')): play(fx, d.pop(n, 1.3, .028), 5.06 + i * .125, -19, -.3 + .1 * i, rm=-8)
for i in range(16): play(drums, SHK, 4 + i / 4, -29 + i * .6 + (2 if i % 4 == 2 else 0), .2)
play(drums, SNAP, 5, -11.5, rm=-8, hl=-16); play(drums, SNAP, 7, -11, rm=-8, hl=-16)
play(fx, CLICK, 6, -6, .3, rm=-12); play(fx, d.pop('Bb3', 1.4, .06), 6, -17, .2, rm=-12)
for i, n in enumerate(('Bb5', 'C6', 'Eb6')): play(fx, d.mallet(n, .3, .3), 6.25 + i * .25, -22, .3, hl=-8)
play(fx, d.rush(np.exp(-sec(.5) / .13) * np.minimum(sec(.5) / .03, 1), 320, 5600, seed=150), 7, -10, hl=-14); play(fx, d.pop('Eb3', 1.7, .07), 7, -13, rm=-12)
for q, p in [(7.3 + .06 * i, -.6) for i in range(3)] + [(7.42, -.45), (7.46, -.4)] + [(7.5 + .04 * i, .1 + .1 * i) for i in range(4)] + [(7.62, .5)] + [(7.7 + .05 * i, -.1) for i in range(3)]: play(fx, d.tick(2100 + 900 * (q - 7), .002, int(q * 50) % 9), q, -21, p, rm=-10)
for i, n in enumerate(('C5', 'Eb5', 'G5')): play(fx, d.pop(n, 1.5, .035), 7.625 + i * .125, -16, (i - 1) * .5, rm=-9)
play(fx, d.swell(.5, 300, 6500, 131, 3.4), 8, -17, end=True)

# ===================================================================== 8–12 the same, the same, the same
SAME = ('C3', 'Eb3', 'G3', 'C4')
for i in range(4):
    q = 8 + i; kick(q, -2.5 + .5 * i, .9); play(music, once('flat', lambda: d.flat(SAME, .17, 1700)), q, -5, rm=-12 + 2 * i); play(low, d.bass(hz('C2'), .17, 1.1), q, -9)
    play(drums, CLAP, q, (-16, -11, -8.5, -6.5)[i], rm=-9)
    if i: play(music, d.stab(('C3', 'G3', 'C4', 'Eb4') + (('G4', 'C5') if i > 1 else ()) + (('Eb5', 'G5') if i > 2 else ()), .26, 3600 + 1100 * i, .07, .09, 60 + i), q, (0, -9, -6, -3.5)[i], rm=-8, hl=-15 + i)
    if i:  # every jump: air, and a flurry of new copies
        play(fx, d.rush(speed(lambda t: SOFT((t - q / 2) / .5), q, q + 1), 260, 3800 + 700 * i, seed=160 + i), q, -12 + 1.5 * i)
        for j in range((0, 9, 34, 80)[i]): u = R.random() ** .75; play(fx, once(('fl', j % 12), lambda: d.tick(1500 + 260 * (j % 12), .0019, j % 12)), q + .07 + u * .62, -22 - 3 * u - 1.6 * i, R.uniform(-.95, .95), rm=-9)
    for s in range(1, 4): play(drums, HAT, q + s / 4, -20 + i * 1.5 + (1.5 if s == 2 else 0), .15)
    for s in range(1, 1 + 2 ** i if i else 1): play(music, once('flat', None), q + s / (2 ** (i + 1)), -13 - 1.3 * s * (.5 if i == 3 else 1), (.7 if s % 2 else -.7), rm=-12)

# ===================================================================== 12–16 what if yours didn't
t = sec(.62); f = 34 + 330 * np.exp(-t / .13); x = d.flt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.sin(2 * np.pi * np.cumsum(f) / SR), 180 + 2800 * np.exp(-t / .1), 1.2, 0, 2) * np.exp(-t / .22)
play(fx, d.edge(x, .001, .1), 12, -13, hl=-12); play(fx, d.boom(37, 100, .26, 1.2), 12, -10.5, hl=-18); play(fx, d.click(.03, .5), 12, -7, rm=-6, hl=-10)
play(music, d.pad(('C2', 'G2', 'C3'), 1.36, .3, .1, 260, 21, air=.03), 12.1, -22, hl=-10); play(low, d.sub(hz('C2'), 1.3, .15, .1), 12.2, -20)
for q, ns, v, g in ((12, ('C4', 'G3'), .5, -1), (12.5, ('D4',), .5, -1), (13, ('G4', 'Bb3', 'Eb3'), .72, 1.5), (13.5, ('F4', 'Bb3'), .55, 0)):
    for i, n in enumerate(ns): play(lead, d.felt(n, v, 2.6, i), q, -11.5 + g - 5 * (i > 0), (0, -.3, .3)[i], hl=-7, ec=-13 if i == 0 else None)
play(lead, d.bell('G5', 1.6, .35, .5), 13, -23, hl=-3); play(lead, d.bell('Bb5', 1.6, .3, .5), 13.02, -27, hl=-3)
for q, g in ((12.5, -19), (13, -12), (13.5, -19), (14, -8), (15, -12), (15.5, -15)): play(low, d.thump(48, .13), q, g)
play(fx, d.rush(speed(lambda t: DIVE((t - 7) / .5), 14, 15.2), 170, 6200, seed=170, power=1.2), 14, -6, hl=-12)
t = sec(.5); u = DIVE(t / .5); x = d.saws([hz('Bb2'), hz('F3'), hz('Bb3')], .5, 5, 16, .9, 22, 2 ** (u * 1.0)); x = d.flt(x[:len(t)], 260 + 3800 * np.sin(np.pi * u) ** 1.5, .9, 0, 2) * (np.sin(np.pi * np.clip(t / .5, 0, 1)) ** .8)[:, None]; play(fx, d.edge(x, .01, .03), 14, -15, hl=-10)
play(fx, d.pop('F4', 1.5, .04), 14.72, -21, .4, rm=-9); play(fx, d.tick(2700), 14.95, -26, .4, rm=-9)
play(fx, d.click(.004, .001), 15, -11, .35, rm=-9, hl=-14); play(fx, d.pop('Bb3', 1.3, .05), 15, -20, .3, rm=-9)
slide = table('slide'); at = lambda v: np.clip(v / 900, -.8, .8)
detents(slide, 15.3, 15.96, 3.2, -13, 2000, 2000, pn=at)
play(fx, d.bell('F6', .5, .2, .4), 15.02, -27); play(fx, d.swell(.40, 240, 8200, 133, 2.6, .010), 15.92, -12, end=True)

# ===================================================================== 16–28 the difference
CH = {'Eb': ('G3', 'Bb3', 'D4', 'F4'), 'Cm': ('G3', 'Bb3', 'D4', 'Eb4'), 'Fm': ('Ab3', 'C4', 'Eb4', 'G4'), 'Ab': ('G3', 'C4', 'Eb4', 'Bb4'), 'Bb': ('Ab3', 'C4', 'Eb4', 'F4')}
BAR = [(16, 'Eb', 'Eb2', {0: 1, 3: .62, 6: .66}), (18, 'Eb', 'Eb2', {0: 1, 3: .62, 6: .8}), (20, 'Cm', 'C2', {0: 1, 3: .62, 6: .7}), (22, 'Fm', 'F2', {0: .95, 3: .62, 6: .76}), (24, 'Ab', 'Ab1', {0: 1, 2: .66, 4: .82, 6: .82}), (26, 'Bb', 'Bb1', {0: 1, 2: 1, 4: 1.12})]
filt = Bus()                                                     # what the slider opens and closes
for q0, c, bn, pat in BAR:
    for s, v in pat.items():
        q = q0 + s / 4; long = s == 0 or q >= 26; g = 20 * np.log10(v)
        play(filt, once((c, long), lambda: d.stab(CH[c] + ((CH[c][1][:-1] + '4',) if long and CH[c][1][:-1] + '4' not in CH[c] else ()), .72 if long else .3, 9000 if long else 6600, .19 if long else .10, .26 if long else .12, 70 + len(c))), q, -2.5 + g, rm=-13, hl=-17 if long else -21)
        play(filt, once((c, 'ep', long), lambda: d.ep(CH[c], 1.0 if long else .5, .9, 4, .34 if long else .16)), q, -12 + g, rm=-14)
    play(music, d.pad(CH[c], .98, .05, .12, 2400, 30 + int(q0), air=.08), q0, -21, hl=-14)
    for s in range(8 if q0 < 26 else 4):
        m = CH[c][(0, 2, 1, 3, 2, 3, 1, 2)[s]]; m = m[:-1] + str(int(m[-1]) + 1); play(filt, once(('arp', m), lambda: d.pluck(m)), q0 + s / 4, -11.5 - (2.5 if s % 2 else 0), .45 * (-1) ** s, rm=-14, ec=-10)
    f = hz(bn)
    for s, l, o, v in ((0, .30, 1, 1), (3, .13, 2, .74), (5, .06, 1, .55), (6, .20, 1, .9)) if q0 < 26 else ((0, .2, 1, 1), (2, .2, 1, 1), (4, .34, 1, 1)): play(low, d.bass(f * o, l, .8 if q0 < 18 else 1.0), q0 + s / 4, -6.5 + 20 * np.log10(v))
play(low, d.sub(hz('Eb1'), .36, .003, .2, 2.4), 16, -7)
for q in range(16, 28): kick(q, 0 if q in (16, 18, 20, 24, 26) else -.8)
for q in range(17, 28, 2): play(drums, CLAP, q, -4.5, rm=-10, hl=-19); play(drums, SNAP, q, -9, rm=-9)
for q in range(16, 27):
    play(filt, OPEN, q + .5, -11, .12, rm=-16)
    for s, g in ((0, -20), (1, -22), (2, -17), (3, -19)): play(filt, HAT, q + s / 4, g + R.uniform(-1, .6), -.18)
    for s, g in ((.25, -20), (.75, -18)): play(filt, SHK, q + s, g, .45)
for q, g in ((16.75, -21), (17.5, -24), (18.75, -21), (19.75, -20), (20.75, -21), (22.75, -21), (23.75, -20), (24.75, -21)): play(drums, d.rim(1180 if g < -20.5 else 1420), q, g + 4, -.42, rm=-9)
LINE = ((16, 'Bb4'), (16.5, 'G4'), (17, 'C5'), (17.5, 'Bb4'), (18, 'G4'), (18.5, 'Bb4'), (19, 'Eb5'), (20, 'Bb4'), (20.5, 'G4'), (21, 'C5'), (22, 'Bb4'), (22.5, 'Ab4'), (23, 'C5'), (23.5, 'Eb5'), (24, 'C5'), (24.5, 'Eb5'), (26, 'F5'), (26.5, 'Eb5'), (27, 'Bb5'))
for q, n in LINE: play(filt, d.mallet(n, .7, .95), q, -8.5, .1, rm=-13, ec=-10, hl=-20); play(filt, d.bell(n[:-1] + str(int(n[-1]) + 1), .7, .7, .16), q, -19, -.1, hl=-14)
CR = d.crash(); play(drums, CR, 16, -9, hl=-16); play(drums, CR, 18, -14, .25, hl=-16); play(drums, d.crash(1.4, 45, .4), 20, -15, -.2); play(drums, CR, 26, -11, hl=-14)
# the slider: what you hear opens and shuts with what you see
play(fx, d.rush(speed(slide, 16, 17, 40 / 480), 420, 7200, at(slide((T(16) + np.arange(B)) / SR)), seed=180, power=1.0), 16, -15)
play(fx, d.rush(speed(slide, 17, 18, 40 / 480), 420, 5200, at(slide((T(17) + np.arange(B)) / SR)), seed=184, power=1.0), 17, -17); play(fx, d.rush(speed(slide, 18, 19, 40 / 480), 420, 7200, at(slide((T(18) + np.arange(B)) / SR)), seed=188, power=1.0), 18, -16)
detents(slide, 16, 18.7, 26, -13, 2300, 3600, pn=at); play(music, once('flat', None), 17, -15, .4, rm=-10)
play(fx, CLICK, 19, -5, .3, rm=-12); play(fx, d.rush(speed(lambda t: spring(t, 9.5, .5, .86), 19, 20), 240, 5200, seed=192), 19, -13, hl=-14); play(fx, d.boom(42, 130, .16, .6), 19, -13)
for i, n in enumerate(('Eb5', 'G5', 'Bb5')): play(fx, d.pop(n, 1.5, .045), 19.5 + i * .0625, -12, (-.6, 0, .6)[i], rm=-8, hl=-14)
# the desks: the camera's own speed, left and right
cam = table('shotX'); V = lambda t: cam(t)
for q, s in ((20, 1), (22, -1), (24, -1)): v = speed(V, q - .4, q + .75); play(fx, d.rush(v, 230, 6400, s * np.linspace(-.8, .8, len(v)), seed=200 + q, power=1.25), q - .4, -5, hl=-16)
play(fx, d.tick(2500, .004), 20.5, -9, -.2, rm=-8); play(fx, d.rim(880), 20.5, -11, -.2, rm=-8); play(fx, d.pop('Eb4', 1.35, .05), 20.5, -17, -.2, rm=-10)
play(fx, CLICK, 21, -7, -.2, rm=-12); play(fx, d.rush(np.exp(-sec(.5) / .14) * np.minimum(sec(.5) / .012, 1), 300, 4200, seed=215), 21, -15)
for i, n in enumerate(('G4', 'Bb4', 'D5', 'G5')): play(fx, d.pop(n, 1.45, .06), 21 + i / 4, -11, .1 + .16 * i, rm=-8, hl=-15)
for i in range(8): play(fx, d.tick(1500 + 260 * i, .0028, i), 21 + i / 8, -16 + i * .5, .35, rm=-9)
web = table('webW')
for q in (22.5, 23): play(fx, d.tick(1900, .004), q, -9, .25, rm=-9); play(fx, d.rush(speed(web, q, q + .8, 40 / 480), 500, 5200, seed=220 + int(q), power=1.0), q, -19)
detents(web, 22.5, 23.6, 13, -14, 2200, 3300)
detents(lambda t: 356 * SOFT((t - 11.75) / .62), 23.5, 24.4, 14, -14, 2600, 3000)
for q, n in ((24.5, 'Ab4'), (25, 'C5'), (25.5, 'Eb5')):
    t = sec(.34); f = hz(n) * (1 - .5 * np.exp(-t / .045)) * (1 + .02 * np.sin(2 * np.pi * 5.5 * t)); x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / .11); play(fx, d.edge(x, .002, .05), q, -11.5, .25, rm=-10, hl=-16); play(fx, d.tick(2100, .0035), q, -19, .25, rm=-9)
for q, n in ((25, 'G5'), (25.25, 'Bb5'), (25.5, 'Eb6')): play(fx, d.bell(n, 1.0, .6, .24), q, -11, .5, rm=-12, hl=-13)
play(fx, d.rush(speed(lambda t: SOFT((t - 13) / .8), 26, 27.6), 200, 5600, seed=230, power=1.0), 26, -12, hl=-12)
for q, g in ((26.5, -10), (27, -8)): play(fx, d.boom(44, 120, .15, .6), q, g)
kick(26.5, -2.5, .7); play(drums, SNAP, 26.5, -15, rm=-8)
play(fx, d.swell(.42, 260, 5200, 134, 2.8), 28, -14, end=True)

# ===================================================================== 28–32 the wing
play(fx, d.boom(34, 110, .45, 1.8), 28, -7.5, hl=-18); play(fx, d.click(.03, .5), 28, -6, rm=-6, hl=-8)
play(music, d.pad(('Bb1', 'F2', 'Bb2', 'Eb3'), 1.93, .35, .05, lambda t: 230 + 260 * np.clip(t, 0, 1.6) + 5200 * np.clip((t - 1.45) / .5, 0, 1) ** 2, 41, air=.05), 28, -18, hl=-9); play(low, d.sub(hz('Bb1'), 1.86, .3, .06), 28.1, -17)
play(fx, d.rush(speed(lambda t: LIFT((t - 14) / .49), 28, 29.1), 180, 2600, seed=240), 28, -17, hl=-10)
for i, (q, n, c, ld) in enumerate(((29, 'Bb3', ('Bb2', 'F3', 'Bb3'), .30), (30, 'Eb4', ('Bb2', 'Eb3', 'Bb3', 'Eb4'), .40), (31, 'G4', ('Bb2', 'G3', 'Bb3', 'Eb4', 'G4'), .40))):
    play(fx, d.swell(ld, 260, 5200 + 900 * i, 135 + i, 2.6, .004), q, -11 + i, end=True); play(fx, d.metal(n, 1.8, .5, i), q, -6 + .8 * i, (-.18, .05, .2)[i], rm=-12, hl=-9); play(fx, d.boom(42, 130, .17, .8), q, -9.5, hl=-20); kick(q, -2.5, .8)
    play(music, d.stab(c, .8, 3200 + 1300 * i, .16, .22, 80 + i), q, -5.5 + i, rm=-12, hl=-10); play(fx, d.glint(.46, i, 1900, 6800 + 900 * i, .5), q + .04, -14 + i, (-.3, 0, .3)[i], hl=-6)
for i in range(16): s = 28 + i / 4; play(drums, HAT, s, -30 + i * .7 + (2.5 if i % 4 == 2 else 0), .2 * (-1) ** i)
for i in range(1, 8): play(drums, HAT, 31.5 + i / 16 if i < 8 else 32, -23 + i * 1.1, -.2 * (-1) ** i)
play(fx, d.swell(.74, 240, 9000, 139, 3.0, .006), 32, -10, end=True)

# ===================================================================== 32–40 the answer
kick(32, 0); play(drums, CR, 32, -6, hl=-12); play(low, d.sub(hz('Eb1'), .7, .003, .35, 2.0), 32, -11); play(fx, d.boom(42, 125, .2, 1.0), 32, -11)
play(music, d.stab(('Eb3', 'Bb3', 'F4', 'G4', 'Bb4', 'Eb5'), 1.5, 9500, .4, .55, 90, 1, 900), 32, -2.5, rm=-14, hl=-9); play(music, d.ep(('Eb3', 'Bb3', 'G4', 'Bb4'), 2.0, .9, 5, .8), 32, -12, hl=-10)
for i, n in enumerate(('Bb5', 'Eb6', 'G6')): play(lead, d.bell(n, 2.0, .6, .5), 32 + i * .0625, -14 - 2 * i, (i - 1) * .4, hl=-7)
play(fx, d.rush(speed(lambda t: MOVE((t - 16.05) / .44), 32, 33.1), 500, 5200, np.linspace(-.5, .5, T(33.1) - T(32)), seed=250), 32, -15, hl=-10)
for q, g in ((33, -7), (34, -3.5), (35, -3), (36, -3.5), (37, -6)): kick(q, g, .7)
for q in (33, 35, 37): play(drums, SNAP, q, -9, rm=-8, hl=-15); play(drums, CLAP, q, -14, rm=-9)
for i in range(22): play(drums, SHK, 32 + i / 4, -22 + (3 if i % 4 == 2 else 0), .3); play(drums, HAT, 32 + i / 4, -24 + (4 if i % 4 == 2 else 0), -.25)
AN = [(32, 'Eb2', None, 2), (34, 'Ab1', ('G3', 'C4', 'Eb4', 'Bb4'), 1), (35, 'G1', ('Bb3', 'Eb4', 'G4', 'Bb4'), 1), (36, 'Ab1', ('G3', 'C4', 'Eb4', 'F4'), 1), (37, 'Bb1', ('Ab3', 'C4', 'Eb4', 'F4'), .5), (37.5, 'Bb1', ('Ab3', 'C4', 'D4', 'G4'), .5)]
for q, bn, c, l in AN:
    play(low, d.bass(hz(bn), l * .5 - .03, .6), q, -9.5)
    if c: play(music, d.stab(c, .9 * min(1, l + .2), 5600, .22, .3, 95 + int(q)), q, -8.5, rm=-13, hl=-11); play(music, d.ep(c, 1.2, .8, 6, .5), q, -12.5, hl=-12)
    play(music, d.pad(c or ('Eb3', 'Bb3', 'F4', 'G4'), l * .5 - .02, .04, .16, 1700, 100 + int(q * 2), air=.05), q, -25, hl=-10)
play(fx, d.rush(speed(lambda t: MOVE((t - 16.72) / .46), 33.44, 34.4), 380, 4200, seed=255), 33.44, -14, hl=-12)
for q, n, g in ((33.75, 'G4', -2), (33.875, 'Bb4', -1), (34, 'F5', 2), (34.75, 'G4', -1), (34.875, 'Bb4', 0), (35, 'Eb5', 4.5)): voice(q, n, .75, g + 1.5, -10, -14)
play(lead, d.bell('F6', 1.2, .5, .3), 34, -24, hl=-7); play(lead, d.bell('Eb6', 1.4, .5, .36), 35, -20, hl=-7); play(lead, d.felt('Eb4', .6, 2), 35, -14, hl=-10)
play(fx, d.rush(np.sin(np.linspace(0, np.pi, int(.2 * SR))) ** 2, 500, 3600, seed=258), 35.76, -17); play(fx, d.pop('Eb4', 1.7, .06), 36, -7.5, rm=-10); play(fx, d.rush(np.exp(-sec(.3) / .08) * np.minimum(sec(.3) / .015, 1), 400, 2600, seed=259), 36, -22); play(fx, d.tick(2800), 36.24, -28, -.4, rm=-10)
play(fx, d.pop('Bb4', 1.6, .045), 37, -13, .35, rm=-10)
for i, t in enumerate(EV['typedAt']):
    if EV['answer'][i] != ' ': play(fx, d.key(60 + i), S2B(t), -13 + R.uniform(-2, 1.5) + (2 if i in (0, 5, 10) else 0), -.3 + .3 * i / 20, rm=-13)
for q, n, g in ((37, 'G4', 0), (37.25, 'Bb4', 0), (37.5, 'D5', 2)): voice(q, n, .7, g + 1, -11, None or -40)
play(fx, d.swell(.46, 300, 6500, 137, 3.0, .008), 38, -17, end=True)
play(fx, CLICK, 38, -3.5, .3, rm=-12); kick(38, -1, .6); play(drums, d.crash(2.0, 47, .5), 38, -17, hl=-10); play(low, d.sub(hz('Eb1'), .7, .003, .5, 1.6), 38, -11.5); play(low, d.bass(hz('Eb2'), .6, .5), 38, -12)
play(music, d.stab(('Eb3', 'Bb3', 'F4', 'G4', 'Bb4'), 1.3, 6800, .34, .45, 97, 1, 800), 38, -5, rm=-13, hl=-8); play(music, d.ep(('Eb3', 'Bb3', 'Eb4', 'G4', 'Bb4'), 2.0, .8, 7, .75), 38, -10.5, hl=-10); voice(38, 'Eb5', .85, 4, -9, -40)
play(fx, d.bell('G5', 1.2, .5, .3), 38.25, -13, .3, hl=-9); play(fx, d.bell('Bb5', 1.2, .5, .3), 38.375, -13, .3, hl=-8)
for q in (38.5, 38.625): play(fx, d.tick(2500), q, -31, -.2, rm=-9)
play(lead, d.mallet('F5', .8, .5), 38.75, -17, .15, hl=-9)
play(lead, d.bell('Eb6', 1.6, .6, .5), 39, -10.5, .35, hl=-6); play(lead, d.bell('G5', 1.6, .5, .5), 39, -12, .1, hl=-6); play(lead, d.bell('Bb5', 1.6, .5, .45), 39.0, -18, -.2, hl=-6)

# ===================================================================== mix
n = N + PAD; k = np.arange(n); tt = k / SR
pump = np.zeros(n)
for p, a in pumps: s = max(0, p - 120); w = np.clip((k[s:p + 13000] - p) / 12000, 0, 1); c = np.where(k[s:p + 13000] < p, (k[s:p + 13000] - s) / 120, .5 + .5 * np.cos(np.pi * w ** .62)); pump[s:p + 13000] = np.maximum(pump[s:p + 13000], c * a)
rev = table('reveal')(np.clip(tt, 7, 10.5)); cut = np.where(tt < 8, 22000, np.where(tt > 9.0 + .3, 22000, 420 * (22000 / 420) ** np.clip(rev, 0, 1) ** 1.15)); ks = np.hanning(1201); cut = np.exp(np.convolve(np.pad(np.log(cut), 600, mode='edge'), ks / ks.sum(), 'valid'))
F = d.flt(filt.x, cut, .85, 0, 2); mus = music.x + F
vac = np.interp(tt, (0, 7.05, 7.3, 7.5, 7.7, 7.9, 7.965, 7.975, 8, 99), (1, 1, .42, .2, .09, .03, 0, 0, 1, 1)); lead.x *= vac[:, None]; music.x *= vac[:, None]; mus *= vac[:, None]
lead.x += d.pingpong(echo.x, .375, .40, 5, 3600)
HALL = d.room(1.9, 5, .018, .8, 1.3, .5); ROOM = d.room(.42, 9, .002, 1.0, .6, .7)
hl = d.bq(d.verb(hall.x, HALL), 'highpass', 190); rm = d.bq(d.verb(room.x, ROOM), 'highpass', 150)
stems = {'drums': drums.x, 'low': low.x * (1 - .72 * pump)[:, None], 'music': mus * (1 - .56 * pump)[:, None], 'lead': lead.x * (1 - .22 * pump)[:, None], 'fx': fx.x * (1 - .12 * pump)[:, None], 'hall': hl * .85 * np.interp(tt, (0, 7.2, 7.5, 7.75, 7.965, 7.975, 7.998, 99), (1, 1, .4, .16, .05, 0, 1, 1))[:, None] * (1 - .5 * pump)[:, None], 'room': rm * 1.0}
TRIM = json.loads(os.environ.get('TRIM', '{}'))
mix = sum(v * db(TRIM.get(q, 0)) for q, v in stems.items()); mix = d.bq(mix, 'highpass', 26)
side = (mix[:, 0] - mix[:, 1]) / 2; mid = mix.mean(1); side = d.bq(side, 'highpass', 130); side = side + .35 * d.bq(side, 'highpass', 450); mix = np.stack([mid + side, mid - side], 1)   # the low end stays in the middle
mix = d.eq(d.eq(d.eq(mix, 300, -1.8, .8), 1900, 4.4, .6, 'shelf'), 8500, -3.4, .7, 'shelf'); mix, gr = d.glue(mix * db(-3), -9.5, 1.7, .02, .16)
end = np.clip((tt - 19.62) / .37, 0, 1); mix *= (np.cos(np.pi / 2 * end) ** 1.5)[:, None]; mix = mix[:N]
def finish(x, target=-14.0):
    g = target - d.loud(x)[0]
    for _ in range(4): y, s = d.limit(d.clip(x * db(g), 1.0), -1.3); L = d.loud(y)[0]; g += target - L
    return y, s, g
out, s, g = finish(mix); m = int(.004 * SR); out[-m:] *= np.linspace(1, 0, m)[:, None]
print(f'gain {g:+.1f} dB  loudness {d.loud(out)[0]:.2f} LUFS  true peak {20 * np.log10(d.peak4(out)):.2f} dB  limiter {20 * np.log10(s.min()):.1f} dB  glue {gr.max():.1f} dB  length {len(out)}')
sf.write(os.path.join(HERE, 'score.wav'), out, SR, subtype='PCM_24')
if '--stems' in sys.argv: np.savez(os.path.join(HERE, 'stems.npz'), **{q: v[:N].astype(np.float32) for q, v in stems.items()})
