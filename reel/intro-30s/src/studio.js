/* Beats 27–42. One pointer becomes three: Brand, Web, Growth. The camera
   whips from desk to desk on one canvas, then steps back: one team. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, clamp, lerp, inv, smooth, tween, spring, decay, kick, arc, Follow, bez, glide } from './core.js';
import { Panel, Stroke, SHADOW, col } from './gfx.js';
import { Text } from './type.js';
import { camera, aim, Backdrop, Cursor, Dots, Odo, ICON, iconSet, seenAt } from './kit.js';
import { Brand, Growth, handleAt, sunAt, knobAt, spin, PICK, SNAP, FILL, PULL } from './boards.js';
import { Yours, WIN } from './site.js';
import { opening, WM, SPLIT, SPLIT_AT } from './difference.js';

const GAP = 1760, ROW = 1372, Z = 1.16; export const ZR = 0.43, RY = -118, OUT = b(40), DESK = [28, 32, 36], SIZE = [b(33), b(34)], FLICK = b(35);
const ZIP = bez(0.16, 0.84, 0.18, 1);
export const pan = (t, bt) => glide(t, bt, 1.06);
export const rowK = (t) => glide(t, 40, 1.3);
export const boardX = (t, i) => (i - 1) * lerp(GAP, ROW, rowK(t));
export function shot(t) {
  const [p1, p2, p3] = DESK.map((q) => pan(t, q)), k = rowK(t); let x = -GAP * p1 + GAP * p2 + GAP * p3; x *= 1 - k; const bump = Math.sin(Math.PI * p1) * (p1 < 1) + Math.sin(Math.PI * p2) * (p2 < 1) + Math.sin(Math.PI * p3) * (p3 < 1);
  let z = lerp(opening(t).zoom, Z, p1) * (1 - 0.15 * bump); z *= 1 + 0.03 * (inv(b(28.6), b(32), t) * (1 - p2) + inv(b(32.6), b(36), t) * (1 - p3) + inv(b(36.6), b(40), t)); z = Math.exp(lerp(Math.log(z), Math.log(ZR * (1 + 0.03 * inv(b(40), b(42), t))), k)); return { x, y: 0, z };
}
export const webW = (t) => 1280 - tween(t, SIZE[0], 0.8, 0, 446, ZIP) - tween(t, SIZE[1], 0.8, 0, 444, ZIP) + glide(t, 40, 1.1) * 890;
/* "One team." one word a beat. The wing scene carries the same words into the dark. */
export const teamIn = (t, i) => { const t0 = b(i < 3 ? 40.5 : 41) + (i - (i < 3 ? 0 : 4)) * 0.028, q = spring(t, t0, { r: 0.62, d: 0.8 }); return { a: clamp((t - t0) / 0.1), y: (1 - q) * -190, s: 0.88 + 0.12 * q }; };
export class Studio {
  constructor(ctx) {
    this.ctx = ctx; this.site = ctx.site ||= new Yours(ctx.r, ctx.tex); this.brand = ctx.brand ||= new Brand(ctx.r); this.growth = ctx.growth ||= new Growth(ctx.r); const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop(); const S = { shadow: SHADOW.window, shadowC: '#2a1a0c' };
    this.dots = new Dots(); this.dots.position.z = -240; s.add(this.dots); const g = (this.g = [0, 1, 2].map(() => { const q = new THREE.Group(); s.add(q); return q; }));
    this.pB = new Panel({ w: 1280, h: 800, r: 26, map: this.brand.tex, order: 2, ...S }); g[0].add(this.pB);
    this.bez = new Panel({ w: 1280, h: 800, r: 26, fill: '#171715', order: 2, ...S }); this.pW = new Panel({ w: 1280, h: 800, r: 26, map: this.site.tex, order: 3, shadow: SHADOW.window, shadowC: '#2a1a0c' }); this.isl = new Panel({ w: 112, h: 32, r: 16, fill: '#0c0c0b', order: 4 }); g[1].add(this.bez, this.pW, this.isl);
    this.hand = new Panel({ w: 11, h: 92, r: 5.5, fill: '#ffffff', border: [2.4, WM, 1], shadow: SHADOW.cursor, order: 5 }); this.edge = [0, 1].map(() => { const e = new Panel({ w: 3, h: 800, r: 1.5, fill: WM, order: 4 }); g[1].add(e); return e; }); g[1].add(this.hand);
    this.badge = new Panel({ w: 128, h: 50, r: 16, fill: C.ink, order: 6 }); this.bn = new Odo({ size: 27, weight: 600, tracking: -0.01, color: '#ffffff', slots: 4, order: 7 }); this.bp = new Text('px', { size: 27, weight: 500, tracking: -0.01, color: '#b7b1a6', merged: true, order: 7 }); g[1].add(this.badge, this.bn, this.bp);
    this.pG = new Panel({ w: 1280, h: 800, r: 26, map: this.growth.tex, order: 2, ...S }); g[2].add(this.pG);
    this.toast = [['New enquiry', 'from search'], ['New enquiry', 'from social'], ['New enquiry', 'from a friend']].map(([a, c], i) => { const q = new THREE.Group(), o = 10 + i * 5, p = new Panel({ w: 344, h: 96, r: 26, fill: '#ffffff', shadow: SHADOW.card, shadowC: '#3a1c08', order: o }), d = new Panel({ w: 54, h: 54, r: 27, fill: i === 2 ? WM : i ? C.clay : C.ink, x: -124, order: o + 1 }), ic = ICON.tick('#ffffff', 2.6); iconSet(ic, { order: o + 2 }); ic.position.x = -124; ic.scale.setScalar(1.3); const x = new Text(a, { size: 25.5, weight: 600, tracking: -0.02, color: C.ink, merged: true, order: o + 2 }), y = new Text(c, { size: 20.5, weight: 500, tracking: -0.01, color: C.muted, merged: true, order: o + 2 }); x.position.set(-82, 6, 0); y.position.set(-82, -24, 0); q.add(p, d, ic, x, y); g[2].add(q); return { q, p, d, ic, x, y }; });
    this.title = new Text('One team.', { size: 430, weight: 600, tracking: -0.05, color: C.ink, align: 'c', order: 1 }); this.title.position.set(0, 462, 0); s.add(this.title);
    /* the three of them */
    const mk = (name, path, clicks, o) => { const c = new Cursor({ name: 'Wingman', names: ['Wingman', name], color: WM, text: '#ffffff', path, clicks, order: 900 + o * 10, size: 2 }); s.add(c); return c; };
    const at = (i, p) => [(i - 1) * GAP + p[0], p[1]], burst = (t, d) => { const q = spring(t, SPLIT_AT, { r: 0.6, d: 0.68 }); return [SPLIT[0] + d[0] * q, SPLIT[1] + d[1] * q]; };
    const under = (i) => { const c = [this.cB, this.cW, this.cG][i], S0 = (2 * Z) / (ZR * 1.02); return [-(23 + (c ? c.names[1].w + 24 : 90) / 2) * S0, RY - 352]; };
    const rowP = (t, i, p) => { const q = under(i), k = rowK(t), x = p[0] - (i - 1) * GAP; return [(i - 1) * lerp(GAP, ROW, k) + lerp(x, q[0], k), lerp(p[1], q[1], k)]; };
    const T0 = PICK, pB = (t) => { const a = burst(t, [-330, 118]), h = at(0, handleAt(Math.max(t, T0))), h0 = at(0, handleAt(T0)), sn = at(0, [sunAt[0] + 6, sunAt[1] - 6]), r = at(0, [-128, -250]); if (t < T0) { const k = smooth(b(27.2), T0, t); return [shot(t).x + lerp(a[0], h0[0] - shot(T0).x, k), lerp(a[1], h0[1], k) + Math.sin(Math.PI * k) * 40]; } if (t < b(29.16)) return h; if (t < FILL + 0.08) return arc(at(0, handleAt(b(29.16))), sn, inv(b(29.14), b(29.93), t), -0.22); return rowP(t, 0, arc(sn, r, inv(FILL + 0.08, b(31.6), t), 0.2)); };
    const eX = (t) => webW(t) / 2 + 4, pW = (t) => { const a = burst(t, [40, -92]), g0 = [646, -40]; if (t < b(30)) return a; if (t < SIZE[0]) return arc([520, -440], g0, inv(b(31.9), b(32.86), t), 0.16); if (t < b(34.56)) return [eX(t) + 2, -40]; const p = arc([eX(b(34.56)) + 2, -40], [92, -170], inv(b(34.54), b(34.96), t), 0.1), fl = [p[0], p[1] + tween(t, FLICK, 0.62, 0, 210, E.soft)]; return rowP(t, 1, fl); };
    const pG = (t) => { const a = burst(t, [330, 118]); if (t < b(30)) return a; const k0 = at(2, knobAt(Math.max(t, b(36.86)))); if (t < b(36.88)) return arc(at(2, [250, -470]), k0, inv(b(35.9), b(36.86), t), -0.2); return rowP(t, 2, k0); };
    this.cB = mk('Brand', pB, [FILL], 0); this.cW = mk('Web', pW, [SIZE[0]], 1); this.cG = mk('Growth', pG, [PULL[0][0]], 2);
    this.lean = new Follow((t) => shot(t).x, { r: 0.46, d: 0.86, from: b(26.5), to: b(42) });
    this.hits = [[SPLIT_AT, ...SPLIT, 0.0], [SNAP, -GAP - 390, -200, 0.8], [FILL, -GAP - 262, 100, 1.5], [SIZE[0], 640, 0, 1], [SIZE[1], 420, 0, 1.1], ...PULL.map(([T], i) => [T, GAP + 520, i * 130 - 100, 1.1]), [OUT, 0, 0, 1.6], [b(41), 0, 100, 1]];
  }
  travel(t) { return t > b(36) && t < b(41) ? spin(t) : 0; }
  update(t) {
    this.ctx.boards = 'studio'; const { x, z } = shot(t), D = this.cam.userData.D, k = rowK(t), O = opening(t), w = webW(t), off = clamp((x - this.lean.at(t)) / 900, -1, 1) * (1 - k), cs = (2 * Z) / z, v0 = t < b(30);
    const vis = [t < b(33) || t > b(39.2), t < b(29) || (t > b(31) && t < b(37)) || t > b(39.2), t > b(35)];
    const sn = seenAt(z); if (vis[0]) { this.brand.update(t, sn); this.pB.set({ uv: this.brand.uv }); } if (vis[2]) { this.growth.update(t, sn); this.pG.set({ uv: this.growth.uv }); }
    const ph = smooth(620, 392, w), h = v0 ? O.h : 800, r = v0 ? 26 * pan(t, 28) : lerp(26, 62, ph), scr = tween(t, FLICK, 0.95, 0, 356, E.soft) * (1 - glide(t, 39.6, 0.7)); if (vis[1]) { this.site.watch.q = Math.abs(webW(t + 1 / 120) - w) > 5 || (t > FLICK && t < FLICK + 0.35) ? 14 : 6; this.site.draw({ seen: sn, w, h, chrome: v0 ? O.chrome : 1 - ph, px: v0 ? O.px : -0.3 + 0.6 * inv(b(31.6), b(36), t), zoom: v0 ? O.site : 1, scroll: scr }); this.pW.set({ w, h, r, uv: this.site.uv, shadowK: v0 ? 1 : 1 - ph }); }
    this.g.forEach((q, i) => { q.visible = vis[i]; q.position.set(boardX(t, i), RY * k, 0); }); const lift = [0, 1, 2].map((i) => 1 + 0.018 * kick(t, OUT + 0.12 + i * 0.06, 1, 0.6, 0.6)); this.g.forEach((q, i) => q.scale.setScalar(lift[i]));
    this.bez.set({ w: w + 26 * ph, h: 800 + 26 * ph, r: lerp(26, 74, ph), a: v0 ? 0 : ph }); this.isl.set({ y: h / 2 - 34, a: v0 ? 0 : smooth(0.75, 1, ph), s: 0.4 + 0.6 * ph });
    const ew = smooth(b(32.3), b(32.75), t) * (1 - smooth(b(34.5), b(34.85), t)), gr = Math.max(decay(t, SIZE[0], 0.18), decay(t, SIZE[1], 0.18)); this.hand.set({ x: w / 2, a: ew, s: 1 + 0.18 * gr }); this.edge.forEach((e, i) => e.set({ x: (i ? 1 : -1) * w / 2, a: ew * 0.9 })); const ba = ew, by = -400; this.badge.set({ y: by, a: ba, w: 132, s: 1 + 0.1 * gr }); this.bn.set(Math.round(w), { a: ba, roll: false }); const nw = this.bn.w + 40; this.bn.position.set(-nw / 2, by - 9.4, 0); this.bp.position.set(-nw / 2 + this.bn.w + 9, by - 9.4, 0); this.bp.alpha(ba);
    this.toast.forEach((T, i) => { const t0 = b(38 + i * 0.5), q = spring(t, t0, { r: 0.6, d: 0.76 }), up = [0, 1, 2].filter((j) => j > i).reduce((a, j) => a + spring(t, b(38 + j * 0.5), { r: 0.56, d: 0.8 }), 0), a = clamp((t - t0) / 0.09) * (1 - smooth(b(41.3), b(41.8), t)); T.q.visible = a > 0.003; T.q.position.set(574 + (1 - q) * 210, -300 + up * 112, 0); T.q.scale.setScalar(0.9 + 0.1 * q); T.p.set({ a }); T.d.set({ a }); iconSet(T.ic, { a }); T.x.alpha(a); T.y.alpha(a); });
    this.title.visible = t > b(40.2); if (this.title.visible) this.title.each((i) => teamIn(t, i));
    const sp = t < SPLIT_AT ? 0 : spring(t, SPLIT_AT, { r: 0.4, d: 0.76 }), swap = smooth(0, 0.9, sp), pop = 1 + 0.14 * decay(t, SPLIT_AT, 0.18); [this.cB, this.cW, this.cG].forEach((c, i) => c.at(t, { s: cs * lerp(1.6 / 2 * (1.5 / Z) , 1, smooth(SPLIT_AT, b(28.1), t)) * pop, swap, a: (i === 1 && t > b(29) && t < b(31.8)) || (i === 2 && t > b(29) && t < b(35.8)) || (i === 0 && t > b(33) && t < b(39.2)) || (i === 1 && t > b(37) && t < b(39.2)) ? 0 : 1 - smooth(b(41.4), b(41.95), t) }));
    this.dots.ripples(t, this.hits); const yaw = clamp(off * 9, -7, 7); aim(this.cam, { x, y: 0, zoom: z, yaw, roll: -yaw * 0.12 });
    this.bg.set('#f8f6f2', '#e9e4db', [0.5, 0.55, 1.02, 1.7]); return [this.bg.layer, { scene: this.scene, camera: this.cam, focus: D / z, lens: 0 }];
  }
  look() { return { grain: 1.6 }; }
}
