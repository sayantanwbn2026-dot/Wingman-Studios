/* The two boards that aren't the website: an identity being drawn true, and
   a line being pulled upwards. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, clamp, lerp, inv, smooth, tween, spring, decay, kick, minJerk } from './core.js';
import { Panel, Stroke, Area, cubic, circlePts, col } from './gfx.js';
import { Text } from './type.js';
import { Board, Odo } from './kit.js';

export const PAPER = '#fcfbf8', GREEN = '#2f4037', CREAM = '#fbf3e6', PEACH = '#f3bf93';
/* ---- brand -------------------------------------------------------------- */
export const M = { x: -262, y: -205, k: 2.4 }, PICK = b(28.3), SNAP = b(29), FILL = b(30);
const H0 = [-55.23, 0], OFF = [-34, -60];
export const handleOff = (t) => { const k = minJerk((t - PICK) / (SNAP - PICK)), r = t > SNAP ? kick(t, SNAP, 0.045, 0.26, 0.45) : 0; return [OFF[0] * (1 - k - r), OFF[1] * (1 - k - r)]; };
export const handleAt = (t) => { const o = handleOff(t); return [M.x + M.k * (H0[0] + o[0]), M.y + M.k * (H0[1] + o[1])]; };
export const sunAt = [M.x, M.y + M.k * 128];
export class Brand extends Board {
  constructor(r) {
    super(r); const A = (m) => this.add(m);
    this.paper = A(new Panel({ w: 1290, h: 810, fill: PAPER })); this.flood = [PEACH, '#8e9a8b', GREEN].map((c) => A(new Panel({ w: 10, h: 10, r: 5, fill: c })));
    this.guides = [[-100, 0, 100], [100, 0, 100], [0, 100, 100], [0, 128, 44]].map(([x, y, q]) => { const s = A(new Stroke({ color: '#b9b2a5', width: 1.6 })); s.userData.p = circlePts(q * M.k, 90, M.x + x * M.k, M.y + y * M.k, Math.PI * 0.5, Math.PI * 2.5); return s; });
    this.axes = [[[M.x, -360], [M.x, 330]], [[M.x - 330, M.y], [M.x + 330, M.y]]].map((p) => { const s = A(new Stroke({ color: '#b9b2a5', width: 1.4, caps: false })); s.set({ pts: p }); return s; });
    this.leaf = [1, -1].map(() => A(new Area({ color: CREAM }))); this.line = [1, -1].map(() => A(new Stroke({ color: C.ink, width: 4.2 })));
    this.sun = A(new Panel({ w: 88 * M.k, h: 88 * M.k, r: 44 * M.k, fill: PEACH, x: sunAt[0], y: sunAt[1] })); this.sunL = A(new Stroke({ color: C.ink, width: 4.2, closed: true })); this.sunL.set({ pts: circlePts(44 * M.k, 80, ...sunAt).slice(0, -1) });
    this.arm = [0, 1].map(() => A(new Stroke({ color: C.sageDp, width: 2.2 }))); this.node = [0, 1].map(() => A(new Panel({ w: 17, h: 17, r: 3, fill: '#ffffff', border: [3, C.sageDp, 1] }))); this.grip = [0, 1].map(() => A(new Panel({ w: 19, h: 19, r: 9.5, fill: C.sageDp, border: [3, '#ffffff', 1] })));
    this.aa = [100, 200, 300, 400, 500, 600, 700, 800, 900].map((w) => { const x = new Text('Aa', { size: 372, weight: w, tracking: -0.045, color: CREAM, align: 'c', merged: true }); this.add(x); return x; });
    this.sw = [CREAM, PEACH, C.clay, '#7f9a8c'].map((c) => A(new Panel({ w: 98, h: 180, r: 49, fill: c })));
  }
  update(t, seen) {
    const o = handleOff(t), k = M.k, X = (p) => [M.x + p[0] * k, M.y + p[1] * k], h2 = [H0[0] + o[0], H0[1] + o[1]]; const c1 = cubic([0, 0], [0, 55.23], [-44.77, 100], [-100, 100], 30), c2 = cubic([-100, 100], [-100, 44.77], h2, [0, 0], 34), leaf = [...c1, ...c2.slice(1, -1)], L = leaf.map(X), R = leaf.map(([x, y]) => X([-x, y]));
    const f = t - FILL, fl = clamp(f / 0.05), on = tween(t, b(27.7), 0.62, 0, 1, E.io3), done = smooth(0.02, 0.12, f), s = 1;
    this.flood.forEach((p, i) => { const q = clamp((f - i * 0.07) / 0.8), r = lerp(44 * k * 0.9, 1240, E.out4(q)); p.set({ w: r * 2, h: r * 2, r, x: sunAt[0], y: sunAt[1], a: f - i * 0.07 > 0 ? 1 : 0 }); });
    const gc = new THREE.Color('#bdb6a9').lerp(new THREE.Color('#ffffff'), done), ga = lerp(1, 0.2, done); this.guides.forEach((g, i) => g.set({ pts: g.userData.p, from: 0, to: tween(t, b(27.75 + i * 0.16), 0.62, 0, 1, E.io3), color: gc, a: ga })); this.axes.forEach((g) => g.set({ color: gc, a: ga * smooth(b(27.7), b(28.2), t) }));
    const pop = spring(t, FILL, { r: 0.52, d: 0.58 }); [L, R].forEach((p, i) => { this.leaf[i].shape(p).set({ a: fl, color: CREAM }); this.line[i].set({ pts: [...p, p[0]], from: 0, to: on, a: 1 - fl }); const g = this.leaf[i], z = 0.93 + 0.07 * pop; g.scale.setScalar(z); g.position.set(M.x * (1 - z), M.y * (1 - z), 0); });
    this.sun.set({ a: fl, s: 0.55 + 0.45 * spring(t, FILL, { r: 0.5, d: 0.52 }) }); this.sunL.set({ a: (1 - fl) * smooth(b(28), b(28.5), t) });
    const ea = (1 - smooth(FILL - 0.2, FILL - 0.04, t)) * smooth(b(28), b(28.3), t), P = [X([0, 0]), X([-100, 100])], G = [X(h2), X([-100, 44.77])]; this.arm.forEach((a, i) => a.set({ pts: [P[i], G[i]], a: ea })); this.node.forEach((a, i) => a.set({ x: P[i][0], y: P[i][1], a: ea })); this.grip.forEach((a, i) => a.set({ x: G[i][0], y: G[i][1], a: ea, s: i ? 0.8 : 1 + 0.35 * decay(t, SNAP, 0.14) }));
    const wi = clamp(Math.floor((t - FILL) / b(0.25) + 1e-6), 0, 7), wq = t >= b(32) - 1e-6 ? 5 : t < FILL ? 0 : wi, rise = spring(t, FILL + 0.03, { r: 0.58, d: 0.74 }), aa = clamp((t - FILL - 0.03) / 0.1); this.aa.forEach((x, i) => { x.position.set(340, -22 + (1 - rise) * -120, 0); x.alpha(i === wq + (t < b(32) - 1e-6 ? 1 : 0) ? aa : 0); });
    this.sw.forEach((p, i) => { const t0 = b(30 + i * 0.5), q = spring(t, t0, { r: 0.5, d: 0.62 }), a = clamp((t - t0) / 0.07); p.set({ x: 340 + (i - 1.5) * 116, y: -232 + (q - 1) * 90, h: Math.max(98, lerp(98, 180, q)), a }); });
    return this.render(seen);
  }
}
/* ---- growth ------------------------------------------------------------- */
const N = 15, X0 = -548, X1 = 520, Y0 = -330, HH = 560, NO = [0.13, 0.17, 0.12, 0.19, 0.15, 0.2, 0.16, 0.21, 0.17, 0.22, 0.18, 0.23, 0.19, 0.22, 0.2];
export const PULL = [[b(37), 0.34], [b(38), 0.34], [b(39), 0.32]];
const G = (t, dl = 0, r = 0.56, d = 0.68) => PULL.reduce((a, [T, k]) => a + k * spring(t, T + dl, { r, d }), 0);
const ptY = (i, g) => Y0 + HH * (NO[i] * (1 - 0.45 * g) + g * 0.8 * Math.pow(i / (N - 1), 2.15)), ptX = (i) => lerp(X0, X1, i / (N - 1));
export const count = (t) => lerp(12, 148, clamp(G(t, 0.02, 0.5, 1), 0, 1));
/* how far the counter's last digit rolls while the shutter is open, so the blur gets enough samples */
export const spin = (t) => Math.abs(count(t + 1 / 120) - count(t)) * 192;
export const knobAt = (t) => [X1, ptY(N - 1, G(t))];
export class Growth extends Board {
  constructor(r) {
    super(r); const A = (m) => this.add(m); this.bg = A(new Panel({ w: 1290, h: 810, fill: ['#fae3ca', '#f0b88c'] }));
    this.rule = [0, 1, 2, 3].map((i) => A(new Panel({ w: 1160, h: 1.6, fill: C.ink, fillA: 0.09, y: Y0 + i * 150 }))); this.bars = NO.map((_, i) => A(new Panel({ w: 48, h: 10, r: 14, fill: '#ffffff', fillA: 0.5 }))); this.line = A(new Stroke({ color: C.ink, width: 8.5 }));
    this.halo = A(new Panel({ w: 80, h: 80, r: 40, fill: C.ink, fillA: 0.12 })); this.knob = A(new Panel({ w: 38, h: 38, r: 19, fill: '#ffffff', border: [8, C.ink, 1] }));
    this.lab = new Text('Enquiries', { size: 38, weight: 500, tracking: -0.025, color: C.ink, merged: true }); this.add(this.lab); this.lab.position.set(-566, 296, 0); this.lab.alpha(0.66); this.num = new Odo({ size: 196, weight: 500, tracking: -0.05, slots: 3 }); this.add(this.num); this.num.position.set(-578, 118, 0);
  }
  update(t, seen) {
    this.watch.q = spin(t) > 3 ? 99 : 6; const g = G(t), pts = []; for (let i = 0; i < N; i++) pts.push([ptX(i), ptY(i, G(t, (N - 1 - i) * 0.011))]); const P = []; for (let i = 0; i < N - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(N - 1, i + 2)]; for (let k = 0; k < 10; k++) { const u = k / 10, u2 = u * u, u3 = u2 * u; P.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u3))); } } P.push(pts[N - 1]);
    const inn = tween(t, b(35.6), 0.85, 0, 1, E.io3); this.line.set({ pts: P, from: 0, to: inn }); const e = trimEnd(P, inn); this.knob.set({ x: e[0], y: e[1], s: 1 + 0.3 * Math.max(...PULL.map(([T]) => decay(t, T, 0.15))) }); this.halo.set({ x: e[0], y: e[1], s: 1 + 0.9 * Math.max(...PULL.map(([T]) => decay(t, T, 0.26))), a: 1 });
    this.bars.forEach((p, i) => { const up = spring(t, b(35.7) + i * 0.034, { r: 0.6, d: 0.74 }), y = Math.max(16, (pts[i][1] - Y0 - 30) * up); p.set({ x: ptX(i), h: y, y: Y0 + y / 2 }); });
    /* the edges fade just outside a digit at rest: crisp when still, soft when spinning */
    const v = count(t); this.num.set(Math.abs(v - Math.round(v)) < 0.04 && spin(t) < 2 ? Math.round(v) : v, { clip: [-640, 118 - 44, 640, 118 + 184], soft: 44 });
    return this.render(seen);
  }
}
function trimEnd(P, k) { if (k >= 1) return P[P.length - 1]; const x = lerp(P[0][0], P[P.length - 1][0], k); for (let i = 1; i < P.length; i++) if (P[i][0] >= x) { const u = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return [x, lerp(P[i - 1][1], P[i][1], u)]; } return P[P.length - 1]; }
