"""Proof of sync, measured on the finished MP4 and nothing else.
    python sync.py out/wingman-studio-intro-30s-4k.mp4
For every main hit: the frame where the picture reacts, and the millisecond where the sound attacks."""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

W, H, FPS = 480, 270, 60
ALL = (0, 0, 1, 1)
# cut:   the whole picture changes at once
# start: it was still (or settling) and sets off on the beat
# peak:  a whip or an impact, strongest on the beat
# land:  it was moving and stops dead on the beat
# The last value is the part of the frame to watch, for things too small to move the whole picture.
HITS = [
    (5, 'the search bar pops', 'start', ALL), (5.5, 'the button pops', 'start', (.79, .36, .87, .49)), (8, 'you click', 'land', ALL),
    (8.5, 'the bar becomes a browser', 'start', ALL), (10, '"Same." is stamped', 'land', ALL),
    (12, 'step back 1: nine', 'peak', ALL), (14, 'step back 2: hundreds', 'peak', ALL), (16, 'lights out', 'start', ALL),
    (20, 'one light comes on', 'start', (.4, .38, .6, .62)),
    (22, 'THE DROP: the slider pulls', 'start', ALL), (24, 'fully open', 'start', ALL), (26, 'you press, it fills the screen', 'start', ALL),
    (28, 'whip to Brand', 'peak', ALL), (30, 'colour floods in', 'start', ALL), (32, 'whip to Web', 'peak', ALL), (33, 'resize 1', 'start', ALL), (34, 'resize 2', 'start', ALL), (36, 'whip to Growth', 'peak', ALL),
    (37, 'pull 1', 'start', (.72, .3, .88, .8)), (38, 'pull 2', 'start', (.72, .3, .88, .8)), (39, 'pull 3', 'start', (.72, .3, .88, .8)),
    (40, 'step back', 'peak', ALL), (42, 'lights out', 'start', ALL),
    (44, 'blade 1 slams', 'peak', ALL), (45, 'blade 2 slams', 'peak', ALL), (46, 'blade 3 slams', 'peak', ALL), (48, 'the logo', 'cut', ALL),
    (50, 'the logo makes room', 'peak', ALL), (55, 'the bar takes over', 'start', (.3, .53, .7, .62)), (57, 'the last click', 'start', ALL),
]


def change(v, k, roi):
    """How much frame k differs from the frame before it, 0-255, in the watched area."""
    x0, y0, x1, y1 = int(roi[0] * W), int(roi[1] * H), int(roi[2] * W), int(roi[3] * H)
    return float(np.abs(v[k][y0:y1, x0:x1] - v[k - 1][y0:y1, x0:x1]).mean())


def picture(v, beat, kind, roi, reach=5):
    """Frames between the beat and what the picture does (0 = the exact frame)."""
    f = int(round(beat * FPS / 2)); w = np.arange(f - reach, f + reach + 1); d = {k: change(v, k, roi) for k in range(f - reach - 1, f + reach + 2)}
    if kind in ('peak', 'cut'): k = max(w, key=lambda k: d[k])
    elif kind == 'land': k = min(w, key=lambda k: np.log((d[k + 1] + .05) / (d[k] + .05)))
    else:
        k = max(w, key=lambda k: np.log((d[k] + .05) / (d[k - 1] + .05)))                # the sharpest rise...
        while k - 1 in w and d[k - 1] > 1.15 * d[k - 2] and d[k - 1] > .2 * d[k]: k -= 1    # ...and where that rise began
    return int(k - f), [d[k] for k in sorted(d)]


def attack(a, beat, reach=25):
    """Milliseconds between the beat and the sharpest rise in the sound."""
    m = int(round(beat * 500)); E = lambda i, j: a[max(0, i) * 48:max(0, j) * 48].mean() + 1e-7
    return max(range(-reach, reach + 1), key=lambda o: np.log(E(m + o, m + o + 5) / E(m + o - 8, m + o - 1)))


if __name__ == '__main__':
    raw = lambda *a: subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], *a, '-'], check=True, capture_output=True).stdout
    v = np.frombuffer(raw('-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo'), np.uint8).reshape(-1, H, W).astype(np.float32)
    a = np.frombuffer(raw('-ac', '1', '-ar', '48000', '-f', 'f32le'), np.float32); print(f'{len(v)} frames, {len(a) / 48000:.4f} s of sound')
    a = sosfilt(butter(2, 180, 'highpass', fs=48000, output='sos'), a) ** 2
    print(f'{"beat":>5}  {"":30} picture     sound'); worst = [0, 0]
    for b, name, kind, roi in HITS:
        p, s = picture(v, b, kind, roi)[0], attack(a, b); worst = [max(worst[0], abs(p)), max(worst[1], abs(s))]
        print(f'{b:5g}  {name:30} {p:+d} frames  {s:+3d} ms')
    print(f'worst case: picture {worst[0]} frame(s), sound {worst[1]} ms   (one frame is 16.7 ms)')
