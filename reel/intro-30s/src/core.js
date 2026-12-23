/* Time, easing and springs. The film is 60 beats at 120 BPM: one beat is
   exactly 30 frames at 60 fps, so every hit can land on a frame. */
export const BPM = 120, BEAT = 60 / BPM, FPS = 60, DUR = 30, W = 1920, H = 1080;
/* output pixels per design pixel: 2 at 4K. Set once, before anything is built. */
export const RES = { k: 1 };
export const b = (n) => n * BEAT;

export const clamp = (x, a = 0, c = 1) => Math.min(c, Math.max(a, x));
export const lerp = (a, c, x) => a + (c - a) * x;
export const inv = (a, c, x) => clamp((x - a) / (c - a));
export const mix2 = (p, q, x) => [lerp(p[0], q[0], x), lerp(p[1], q[1], x)];
export const smooth = (a, c, x) => { const t = inv(a, c, x); return t * t * (3 - 2 * t); };
export const TAU = Math.PI * 2;
export const rad = (d) => (d * Math.PI) / 180;

/* CSS-style cubic bezier, solved by Newton with a bisection fallback. */
export function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, D = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = X(t) - x; if (Math.abs(e) < 1e-6) return Y(t); const d = D(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 30; i++) { const e = X(t); if (Math.abs(e - x) < 1e-6) break; if (x > e) lo = t; else hi = t; t = (lo + hi) / 2; }
    return Y(t);
  };
}
const pw = (n) => ({ in: (x) => x ** n, out: (x) => 1 - (1 - x) ** n, io: (x) => (x < 0.5 ? 2 ** (n - 1) * x ** n : 1 - (-2 * x + 2) ** n / 2) });
export const E = {
  lin: (x) => x,
  in2: pw(2).in, out2: pw(2).out, io2: pw(2).io,
  in3: pw(3).in, out3: pw(3).out, io3: pw(3).io,
  in4: pw(4).in, out4: pw(4).out, io4: pw(4).io,
  in5: pw(5).in, out5: pw(5).out, io5: pw(5).io,
  sine: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
  inExpo: (x) => (x <= 0 ? 0 : (2 ** (10 * x) - 1) / 1023),
  outExpo: (x) => (x >= 1 ? 1 : (1 - 2 ** (-10 * x)) / (1 - 2 ** -10)),
  soft: bez(0.16, 1, 0.3, 1),        // long, settled arrival
  editorial: bez(0.22, 1, 0.36, 1),  // the site's own reveal curve
  split: bez(0.76, 0, 0.24, 1),      // the site's page-turn curve
  whip: bez(0.7, 0, 0.12, 1),        // fast middle, quiet landing
  out: bez(0, 0, 0.2, 1),
  back: (x) => { const c = 1.45; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; },
};
export const tween = (t, t0, d, a = 0, c = 1, e = E.soft) => lerp(a, c, e(clamp((t - t0) / d)));
/* A long camera move that is at its fastest exactly on the beat: it leaves a
   little early and has most of its time to settle. */
const peakOf = (e) => { let m = 0, at = 0; for (let i = 1; i < 2000; i++) { const v = e(i / 2000) - e((i - 1) / 2000); if (v > m) { m = v; at = (i - 0.5) / 2000; } } return at; };
export const GLIDE = bez(0.5, 0, 0.1, 1), PEAK = peakOf(GLIDE);
export const glide = (t, beat, d = 1.1, a = 0, c = 1) => lerp(a, c, GLIDE(clamp((t - b(beat) + PEAK * d) / d)));
export const glideStart = (beat, d = 1.1) => b(beat) - PEAK * d;
/* keys(t, [[time, value], [time, value, easeInto], …]) */
export function keys(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const [t0, v0] = k[i - 1], [t1, v1, e = E.io3] = k[i]; const x = e((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], x)) : lerp(v0, v1, x); }
  return k[k.length - 1][1];
}
/* Closed-form spring (SwiftUI terms: response in seconds, damping 0–1). */
export function spring(t, t0, { from = 0, to = 1, r = 0.4, d = 0.8, v = 0 } = {}) {
  const x = t - t0; if (x <= 0) return from;
  const w = TAU / r, y0 = from - to;
  if (d >= 0.999) return to + (y0 + (v + w * y0) * x) * Math.exp(-w * x);
  const wd = w * Math.sqrt(1 - d * d);
  return to + Math.exp(-d * w * x) * (y0 * Math.cos(wd * x) + ((v + d * w * y0) / wd) * Math.sin(wd * x));
}
/* A quick impulse that rings out: recoil after a hit. Peak ≈ amp. */
export const kick = (t, t0, amp = 1, r = 0.22, d = 0.45) => { const x = t - t0; if (x <= 0) return 0; const w = TAU / r, wd = w * Math.sqrt(1 - d * d); return amp * 1.9 * Math.exp(-d * w * x) * Math.sin(wd * x); };
export const decay = (t, t0, tau = 0.12) => (t < t0 ? 0 : Math.exp(-(t - t0) / tau));

/* A mass on a spring chasing a moving target. Integrated once over the whole
   film with the exact step, then sampled, so any time can be asked for in any
   order and always gives the same answer. */
export class Follow {
  constructor(target, { r = 0.35, d = 0.85, from = 0, to = DUR, hz = 480, x0 } = {}) {
    this.f = from; this.hz = hz;
    const n = Math.ceil((to - from) * hz) + 2, probe = target(from), dim = Array.isArray(probe) ? probe.length : 0;
    this.dim = dim; const D = dim || 1; this.D = D;
    this.a = new Float32Array(n * D);
    const w = TAU / r, dt = 1 / hz, dd = Math.min(d, 0.9995), wd = w * Math.sqrt(1 - dd * dd), ex = Math.exp(-dd * w * dt), cs = Math.cos(wd * dt), sn = Math.sin(wd * dt);
    const x = new Float64Array(D), v = new Float64Array(D);
    const start = x0 ?? probe; for (let k = 0; k < D; k++) x[k] = dim ? start[k] : start;
    for (let i = 0; i < n; i++) {
      const T = target(from + i * dt);
      for (let k = 0; k < D; k++) {
        this.a[i * D + k] = x[k];
        const g = dim ? T[k] : T, y = x[k] - g, c = (v[k] + dd * w * y) / wd;
        x[k] = g + ex * (y * cs + c * sn);
        v[k] = ex * ((c * wd - dd * w * y) * cs - (y * wd + dd * w * c) * sn);
      }
    }
    this.n = n;
  }
  at(t) {
    const u = clamp((t - this.f) * this.hz, 0, this.n - 1.001), i = u | 0, f = u - i, D = this.D;
    if (!this.dim) return lerp(this.a[i], this.a[i + 1], f);
    const o = new Array(D); for (let k = 0; k < D; k++) o[k] = lerp(this.a[i * D + k], this.a[(i + 1) * D + k], f); return o;
  }
  vel(t, h = 1 / 240) { const p = this.at(t + h), q = this.at(t - h); return this.dim ? p.map((x, i) => (x - q[i]) / (2 * h)) : (p - q) / (2 * h); }
}
/* A hand on a mouse: minimum-jerk along a gentle arc. */
export const minJerk = (x) => { x = clamp(x); return x * x * x * (10 - 15 * x + 6 * x * x); };
export function arc(p, q, x, bend = 0.15) {
  const s = minJerk(x), dx = q[0] - p[0], dy = q[1] - p[1], o = Math.sin(Math.PI * s) * bend;
  return [p[0] + dx * s - dy * o, p[1] + dy * s + dx * o];
}
export function rng(seed) { let s = seed >>> 0; return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* Palette. Greys for the world of templates, warm neutrals and sage for the
   studio, dawn colours for "yours". */
export const C = {
  ink: '#1c1b19', ink2: '#2a2926', dark: '#0d0d0c', canvas: '#f5f3ef', surface: '#ece9e3', rule: '#dedad3', muted: '#8a867e', quiet: '#a9a59d', secondary: '#6e6b64',
  sage: '#8e9a8b', sageLt: '#b7c4b2', sageDp: '#52694f', white: '#ffffff', peach: '#f3bf93', dawn: '#f7cba4', clay: '#c98a5e', slate: '#5a6c74',
  g0: '#f3f3f4', g1: '#e8e8ea', g2: '#dcdcdf', g3: '#c9c9ce', g4: '#a5a5ac', g5: '#7c7c84',
};
