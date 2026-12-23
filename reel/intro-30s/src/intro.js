/* Beats 48–60. Daylight. The wing is the mark, the name slides out from
   behind it: you're the hero, we're the wingman. It ends where it began: you, typing, in a search bar.
   Only this time you aren't alone. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, DUR, bez, clamp, lerp, inv, smooth, tween, spring, decay, kick, arc, Follow, glide } from './core.js';
import { Panel, Area, Stroke, SHADOW, circlePts, col } from './gfx.js';
import { Text, layout } from './type.js';
import { camera, aim, Backdrop, Dots, Cursor, ICON, iconSet, BLADES } from './kit.js';
import { WM } from './difference.js';

const NAME = 'WINGMAN STUDIO', LW = 1240, K = LW / 647, FS = 64 * K, MS = (96 * K) / 1144, T0 = b(48), GO = b(57), ASIDE = 50, BAR_AT = 55;
const MOVE = bez(0.45, 0, 0.1, 1);
/* one line, animated word by word: words = [[first letter, beat]] */
const words = (T, t, W, { rise = 1.05, out = null, st = 0.018, r = 0.62, d = 0.84 } = {}) => T.each((i) => { let k = 0; while (k + 1 < W.length && i >= W[k + 1][0]) k++; const t0 = b(W[k][1]) + (i - W[k][0]) * st, q = spring(t, t0, { r, d }), a = clamp((t - t0) / 0.1), o = out === null ? 0 : E.in2(clamp((t - out - i * 0.005) / 0.2)); return { a: a * (1 - smooth(0.1, 0.95, o)), y: (1 - q) * -T.size * rise * 0.62 + o * T.size * 0.3, s: 0.9 + 0.1 * q }; });
export const TYPED = 'Make mine different.', TW = [[0, 55.5], [5, 56], [10, 56.25]];
export const typedAt = (() => { const o = []; TW.forEach(([i, bt], k) => { const e = k + 1 < TW.length ? TW[k + 1][0] : TYPED.length, dt = Math.min(0.04, ((k + 1 < TW.length ? TW[k + 1][1] - bt : 0.62) * 0.44) / (e - i)); for (let j = i; j < e; j++) o[j] = b(bt) + (j - i) * dt; }); return o; })();
const BAR = { w: 1010, h: 116, y: -34 };
export class Intro {
  constructor() {
    const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop(); this.dots = new Dots(); s.add(this.dots); this.lock = new THREE.Group(); s.add(this.lock);
    this.mark = new THREE.Group(); BLADES.forEach((q) => { const a = new Area({ color: C.ink, order: 21 }); a.shape(q); this.mark.add(a); }); this.lock.add(this.mark); this.name = new Text(NAME, { size: FS, weight: 400, tracking: -0.03, color: C.ink, order: 20 }); this.lock.add(this.name); this.nx = -LW / 2 + 118 * K; this.mx = -LW / 2 + 48 * K; this.gw = [...NAME].map((c) => layout(c, { size: FS, weight: 400, tracking: 0 }).width);
    
    const o = { size: 158, weight: 600, tracking: -0.048, align: 'c', order: 24 }; this.a = new Text('You’re the hero.', { ...o, color: C.ink }); this.c = new Text("We’re the wingman.", { ...o, color: C.ink }); this.a.position.y = 12; this.c.position.y = -170; [10, 11, 12, 13, 14, 15, 16, 17].forEach((i) => this.c.g[i].material.uniforms.color.value.copy(col(WM))); s.add(this.a, this.c);
    /* the bar again */
    this.bar = new THREE.Group(); s.add(this.bar); this.pill = new Panel({ w: BAR.w, h: BAR.h, r: 58, fill: '#ffffff', border: [1.2, '#2a1a0c', 0.07], shadow: SHADOW.pill, shadowC: '#2a1a0c', order: 40 }); this.glow = new Panel({ w: BAR.w, h: BAR.h, r: 58, fill: null, border: [4, WM, 1], order: 41 }); this.glass = ICON.search('#8a867e', 2.1); iconSet(this.glass, { order: 42 }); this.glass.position.x = -BAR.w / 2 + 64; this.glass.scale.setScalar(1.75);
    const to = { size: 46, weight: 500, tracking: -0.022, order: 43 }; this.tx = -BAR.w / 2 + 112; this.ty = new Text(TYPED, { ...to, color: C.ink }); this.TL = layout(TYPED, to); this.ty.position.set(this.tx, -15.5, 0); this.caret = new Panel({ w: 3.4, h: 54, r: 1.7, fill: C.ink, order: 44 });
    this.bx = BAR.w / 2 - 58; this.btn = new Panel({ w: 84, h: 84, r: 42, fill: C.ink, order: 44, x: this.bx }); this.btn2 = new Panel({ w: 84, h: 84, r: 42, fill: WM, order: 45, x: this.bx }); this.arrow = ICON.right('#ffffff', 2.3); iconSet(this.arrow, { order: 46 }); this.tick = ICON.tick('#ffffff', 2.7); iconSet(this.tick, { order: 46 }); this.bar.add(this.pill, this.glow, this.glass, this.ty, this.caret, this.btn, this.btn2, this.arrow, this.tick);
    const fo = { size: 36, weight: 500, tracking: -0.022, order: 30 }; this.desc = new Text('Web, brand & growth studio', { ...fo, color: '#7d776d' }); this.url = new Text('wingman.studio', { ...fo, color: C.ink, weight: 600 }); const fw = this.desc.w + 74 + this.url.w; this.desc.position.set(-fw / 2, -226, 0); this.url.position.set(fw / 2 - this.url.w, -226, 0); this.rule = new Panel({ w: 1.8, h: 30, fill: '#1c1b19', fillA: 0.22, x: -fw / 2 + this.desc.w + 37, y: -214, order: 30 }); s.add(this.desc, this.url, this.rule);
    this.count = (t) => { let n = 0; while (n < TYPED.length && t >= typedAt[n]) n++; return n; }; const end = (n) => (n <= 0 ? 0 : this.TL.pos[n] ?? this.TL.width + 2); this.cx = new Follow((t) => this.tx + end(this.count(t)) + 3, { r: 0.085, d: 1, from: b(54), to: DUR + 0.2 });
    const at = [this.bx + 8, BAR.y - 10], fly = (t) => [Math.sin((t - GO) * 1.15) * 6 * smooth(b(57.8), b(59), t), Math.cos((t - GO) * 0.95) * 5 * smooth(b(57.8), b(59), t)]; const pY = (t) => { const p = arc([1080, -620], at, inv(b(55.5), b(56.84), t), -0.14), f = fly(t); return [p[0] + f[0], p[1] + f[1]]; };
    this.you = new Cursor({ name: 'You', color: C.ink, path: pY, clicks: [GO], order: 900, size: 1.6 }); const F = [122, 40], pW = (t) => { const y = pY(t - 0.05), q = arc([1120, 330], [at[0] + F[0], at[1] + F[1]], inv(b(57.2), b(58.5), t), -0.2), k = smooth(b(58), b(58.6), t); return [lerp(q[0], y[0] + F[0], k), lerp(q[1], y[1] + F[1], k)]; }; this.wing = new Cursor({ name: 'Wingman', color: WM, path: pW, order: 910, size: 1.6 }); s.add(this.you, this.wing);
  }
  update(t) {
    /* the mark steps aside and pulls the name out from behind itself */
    const m = MOVE(clamp((t - T0 - 0.06) / 0.78)), ms = Math.exp(lerp(Math.log(1.1), Math.log(MS), m)), mx = this.mx * m, right = mx + 572 * ms; this.mark.scale.setScalar(ms); this.mark.position.set(mx, 0, 0);
    const up = glide(t, ASIDE, 0.95), dn = glide(t, BAR_AT, 0.95), ls = lerp(lerp(1, 0.4, up), 0.56, dn), ly = lerp(lerp(0, 268, up), 176, dn); this.lock.scale.setScalar(ls); this.lock.position.set(0, ly, 0);
    this.name.each((i) => { const n = NAME.length, q = i >= 0 ? spring(t, T0 + 0.14 + (n - 1 - i) * 0.014, { r: 0.68, d: 0.9 }) : 0, xf = this.nx + this.name.pos[i], xs = right - this.gw[i] - 14; return { x: lerp(xs, xf, q) - this.name.pos[i], y: -0.34 * FS, a: 1 }; }); this.name.clip(t < b(49.6) ? [right + 3, -1e9, 1e9, 1e9] : [-1e9, -1e9, 1e9, 1e9]); this.name.visible = t > T0 + 0.05;
    this.a.visible = t > b(50) && t < b(55.5); if (this.a.visible) words(this.a, t, [[0, 50.25], [7, 50.5], [11, 50.75]], { out: b(54.42) }); this.c.visible = t > b(51.9) && t < b(55.6); if (this.c.visible) words(this.c, t, [[0, 52], [6, 52.25], [10, 52.5]], { out: b(54.5) });
    /* the bar */
    const p = spring(t, b(BAR_AT), { r: 0.54, d: 0.76 }), pa = clamp((t - b(BAR_AT)) / 0.08), pr = this.you.press(t); this.bar.visible = pa > 0.002; this.bar.position.set(0, BAR.y - (1 - p) * 60, 0); this.bar.scale.setScalar(1 - 0.012 * pr); this.pill.set({ w: lerp(620, BAR.w, p), h: lerp(80, BAR.h, p), r: 60, a: pa }); const gl = (t - GO) / 0.9, ge = E.out3(clamp(gl)); this.glow.set({ w: BAR.w + 90 * ge, h: BAR.h + 90 * ge, r: 60 + 45 * ge, border: [lerp(6, 1, ge), WM, clamp(1 - gl) * 0.7], a: gl > 0 && gl < 1 ? 1 : 0 });
    const inn = clamp((t - b(55.25)) / 0.1); iconSet(this.glass, { a: inn }); this.ty.each((i) => { const x = t - typedAt[i]; if (x < 0) return { a: 0 }; const k = spring(x, 0, { r: 0.24, d: 0.72 }); return { a: clamp(x / 0.05), y: (1 - k) * 8, s: 0.86 + 0.14 * k }; });
    const bl = t < GO ? 1 : 0; this.caret.set({ x: this.cx.at(t), a: inn * bl, h: 54 * (0.4 + 0.6 * inn) });
    const bs = spring(t, b(55.5), { r: 0.46, d: 0.6 }), ba = clamp((t - b(55.5)) / 0.07), sc = (0.4 + 0.6 * bs) * (1 - 0.14 * pr), gk = E.out4(clamp((t - GO) / 0.42)); this.btn.set({ s: sc, a: ba }); this.btn2.set({ w: 84 * gk, h: 84 * gk, r: 42 * gk, s: sc, a: t >= GO ? 1 : 0 }); const go = tween(t, GO, 0.24, 0, 1, E.in3), tk = spring(t, b(57.5), { r: 0.44, d: 0.58 }), ta = clamp((t - b(57.5)) / 0.07); this.arrow.position.set(this.bx + go * 44, 0, 0); this.arrow.scale.setScalar(1.72 * sc); iconSet(this.arrow, { a: ba * (1 - smooth(0.3, 0.9, go)) }); this.tick.position.set(this.bx, 0, 0); this.tick.scale.setScalar(1.85 * sc * (0.3 + 0.7 * tk)); iconSet(this.tick, { a: ta });
    const f0 = t > b(57.4); this.desc.visible = this.url.visible = f0; if (f0) { words(this.desc, t, [[0, 57.5], [5, 57.625], [11, 57.75], [13, 57.75], [20, 57.875]], { st: 0.009 }); words(this.url, t, [[0, 58]], { st: 0.016 }); } this.rule.set({ a: smooth(b(57.75), b(58.1), t), h: 30 * spring(t, b(57.75), { r: 0.54, d: 0.8 }) + 0.01 });
    this.you.at(t, { a: smooth(b(55.5), b(55.75), t) }); this.wing.at(t, { a: smooth(b(57.2), b(57.45), t) });
    this.dots.ripples(t, [[T0, 0, 0, 1.5], [b(50.75), 400, 70, 0.7], [b(52.5), 300, -110, 1], [b(BAR_AT), 0, BAR.y, 0.9], [GO, this.bx, BAR.y, 1.7], [b(58.5), this.bx + 122, BAR.y + 40, 0.8]]); const H = this.dots.u.hole.value, hl = (i, v) => H.setComponent(i, lerp(lerp(v[0], v[1], up), v[2], dn)); hl(0, [0, 0, 0]); hl(1, [0, 60, -22]); hl(2, [840, 900, 700]); hl(3, [190, 400, 340]); this.dots.u.holeK.value = smooth(b(48.4), b(49.2), t); const push = 1 + 0.03 * E.sine(inv(b(48.2), b(51), t)) * (1 - up) + 0.032 * E.sine(inv(b(55), b(60.6), t)) + 0.034 * inv(b(50), b(55), t) * up * (1 - dn); aim(this.cam, { zoom: push * (1 + 0.012 * decay(t, T0, 0.2)) });
    this.bg.set('#f9f7f3', '#e9e4db', [0.5, 0.54, 1.02, 1.7]); return [this.bg.layer, { scene: this.scene, camera: this.cam, focus: 2000, lens: 0 }];
  }
  look(t) { return { grain: 1.6, expo: 1 + 0.16 * decay(t, T0, 0.09) }; }
}
