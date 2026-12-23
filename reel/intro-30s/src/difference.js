/* Beats 20.75–27. A second pointer arrives, "Wingman", takes the handle, and on
   the drop pulls the difference across: first the light, then the name. Then
   you click, and it fills the screen. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, bez, clamp, lerp, inv, smooth, tween, spring, decay, arc, Follow } from './core.js';
import { Panel, Stroke, Glow, SHADOW } from './gfx.js';
import { Text } from './type.js';
import { camera, aim, Backdrop, Cursor } from './kit.js';
import { Yours, WIN, templateTexture } from './site.js';
import { Z_SPLIT, NIGHT } from './same.js';

export const WM = '#5d7a57', FULL = 1.54, SPLIT = [-70, -118];
export const GRAB = b(21), DROP = b(22), OPEN = b(24), PRESS = b(26), SPLIT_AT = b(27);
const ZIP = bez(0.16, 0.84, 0.16, 1), HALF = -96, SWEEP = 1.0;
/* where the handle is: x from the window's centre */
export const slide = (t) => { let x = 652; x += 18 * smooth(b(21.2), b(21.97), t); x += tween(t, DROP, SWEEP, 0, HALF - 670, ZIP); x += 16 * Math.sin(Math.PI * inv(b(23), b(24), t)) ** 2; x += tween(t, OPEN, SWEEP, 0, -740 - HALF, ZIP); return x; };
export const reveal = (t) => clamp((640 - slide(t)) / 1280);
/* the site filling the frame; the studio scene picks it up from here */
export function opening(t) { const open = spring(t, PRESS, { r: 0.8, d: 0.92 }), k = clamp(open); return { open, k, h: lerp(800, 720, k), chrome: 1 - k, zoom: lerp(Z_SPLIT * 1.022, FULL, open) * (1 + 0.012 * smooth(PRESS + 0.1, b(28.6), t)), px: 0.6 * inv(b(24), b(28.6), t), site: 1 + 0.045 * E.sine(inv(b(22), b(29), t)) }; }
export class Difference {
  constructor(ctx) {
    this.ctx = ctx; this.site = ctx.site ||= new Yours(ctx.r, ctx.tex); const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop(); const tpl = (ctx.template ||= templateTexture(ctx.r));
    this.gl = [new Glow({ w: 2600, h: 2000, color: '#7d98a3', order: 0, power: 2.1 }), new Glow({ w: 2600, h: 2000, color: '#f0a873', order: 0, power: 2.1 }), new Glow({ w: 2600, h: 2000, color: '#ffffff', order: 0, power: 2.4 })]; s.add(...this.gl);
    const win = { w: WIN.w, h: WIN.h, r: WIN.r }; this.A = new Panel({ ...win, map: tpl, order: 2 }); this.B = new Panel({ ...win, map: this.site.tex, order: 3 }); s.add(this.A, this.B);
    this.line = new Panel({ w: 3.4, h: 872, r: 1.7, fill: '#ffffff', order: 6 }); this.lineGlow = new Glow({ w: 170, h: 1050, color: '#ffe9d4', power: 2.2, order: 5 }); s.add(this.lineGlow, this.line);
    this.knob = new Panel({ w: 78, h: 78, r: 39, fill: '#ffffff', shadow: SHADOW.card, order: 7 }); s.add(this.knob); this.chev = [-1, 1].map((d) => { const k = new Stroke({ color: C.ink, width: 3.6, order: 8 }); k.set({ pts: [[d * 9, 9], [d * 18, 0], [d * 9, -9]] }); s.add(k); return k; });
    this.lab = new THREE.Group(); this.labT = new Text('The difference', { size: 24, weight: 600, tracking: -0.02, color: C.ink, align: 'c', merged: true, order: 10 }); this.labT.position.y = -8.2; this.labP = new Panel({ w: this.labT.w + 44, h: 48, r: 24, fill: '#ffffff', shadow: SHADOW.card, order: 9 }); this.lab.add(this.labP, this.labT); s.add(this.lab);
    this.lagX = new Follow(slide, { r: 0.7, d: 0.7, to: 16 }); this.labX = new Follow(slide, { r: 0.36, d: 0.66, to: 16 });
    const hold = (t) => [slide(t) + 16, -20], from = [1190, -600], rest = SPLIT;
    this.wing = new Cursor({ name: 'Wingman', color: WM, text: '#ffffff', clicks: [GRAB], order: 920, size: 1.6, path: (t) => { if (t < GRAB) return arc(from, hold(GRAB), inv(b(19.9), GRAB, t), 0.16); if (t < b(24.5)) return hold(t); return arc(hold(b(24.5)), rest, inv(b(24.5), b(26.2), t), -0.14); } });
    const go = [560, -338]; this.go = go; this.you = new Cursor({ name: 'You', color: '#ffffff', text: C.ink, out: C.ink, clicks: [PRESS], order: 910, size: 1.6, path: (t) => arc([960, -680], go, inv(b(24.5), b(25.84), t), -0.16) }); s.add(this.wing, this.you);
  }
  update(t) {
    this.ctx.boards = 'difference'; const x = slide(t), rv = reveal(t), D = this.cam.userData.D, O = opening(t), open = O.open, hit = Math.max(decay(t, DROP, 0.24), decay(t, OPEN, 0.24) * 0.8), dragging = t >= GRAB && t < b(24.6);
    const v = t < b(22.4) ? this.ctx.S.same.view(t) : { zoom: Z_SPLIT, yaw: 0, pitch: 0, roll: 0 }, pull = x - this.lagX.at(t), yaw = clamp(pull * 0.0125, -8, 8) * (1 - open);
    /* the name rises from behind the ridge, letter by letter, once the page is open */
    const wordK = (i) => { const t0 = OPEN + 0.06 + i * 0.05, q = spring(t, t0, { r: 0.86, d: 0.86 }); return { y: (1 - q) * -196, a: clamp((t - t0) / 0.1) }; };
    const look = clamp(pull / 420, -1, 1);
    this.site.draw({ w: 1280, h: O.h, px: -look * 0.9 * (1 - O.k) + O.px, chrome: O.chrome, wordK: t < b(26) ? wordK : null, zoom: O.site });
    const z = (t < PRESS ? v.zoom * (1 + 0.022 * E.sine(inv(b(22), b(26), t))) : O.zoom) * (1 + 0.016 * hit * (1 - O.k)) * (1 + 0.014 * E.sine(inv(b(21), b(22), t)) * (1 - tween(t, DROP, 0.8, 0, 1, E.soft)));
    aim(this.cam, { x: 0, y: 0, zoom: z, yaw: yaw + v.yaw, pitch: v.pitch, roll: -yaw * 0.08 + v.roll });
    const cut = clamp(x, -644, 644); this.A.set({ a: 1, r: lerp(WIN.r, 0, clamp(open)), clip: [-1e9, -1e9, cut, 1e9] }); this.B.set({ h: O.h, uv: this.site.uv, a: t < DROP - 0.05 ? 0 : 1, r: lerp(WIN.r, 0, clamp(open)), clip: [cut, -1e9, 1e9, 1e9] }); this.A.visible = cut > -643;
    /* light from the screen on the room */
    const g = rv * (1 - 0.6 * clamp(open)); this.gl[0].set({ x: -620, y: 90, a: 0.19 * g }); this.gl[1].set({ x: 640, y: -30, a: 0.28 * g + 0.10 * hit * rv }); this.gl[2].set({ x: 0, y: 0, a: 0.05 * (1 - rv) * smooth(b(20) - 0.09, b(20) + 0.2, t) });
    /* handle */
    const ko = spring(t, b(20.7), { r: 0.44, d: 0.66 }), ka = clamp((t - b(20.7)) / 0.1) * (1 - smooth(b(24.3), b(24.9), t)), pr = dragging ? 0.92 : 1;
    /* the line is thin and quick, so draw the band it sweeps while the shutter is open: separate copies would show as stripes */
    const f0 = Math.floor(t * 60 + 1e-4) / 60, xa = slide(f0), xb = slide(f0 + 1 / 120), lw = 3.4 + Math.abs(xb - xa); this.line.set({ x: (xa + xb) / 2, w: lw, a: ka * 3.4 / lw, h: 872 * clamp(ko, 0, 1.05) });
    this.lineGlow.set({ x, a: (0.12 + 0.55 * hit) * ka * (t >= DROP ? 1 : 0.4) });
    this.knob.set({ x, a: ka, s: ko * pr * (1 + 0.10 * hit) }); this.chev.forEach((c) => c.set({ x, a: ka, s: ko * pr })); this.lab.position.set(this.labX.at(t), -449 + (1 - spring(t, b(20.95), { r: 0.48, d: 0.68 })) * -50, 0); const la = clamp((t - b(20.95)) / 0.1) * (1 - smooth(b(24.2), b(24.8), t)); this.labP.set({ a: la }); this.labT.alpha(la); this.lab.rotation.z = clamp((this.labX.at(t) - x) * 0.0008, -0.16, 0.16);
    this.wing.at(t, { a: smooth(b(19.95), b(20.3), t) }); this.you.at(t, { a: smooth(b(24.5), b(24.75), t) * (1 - smooth(b(26.2), b(26.6), t)) });
    this.bg.set(...NIGHT); return [this.bg.layer, { scene: this.scene, camera: this.cam, focus: D / z, lens: 0 }];
  }
  look(t) { const h = Math.max(decay(t, DROP, 0.3), 0.7 * decay(t, OPEN, 0.3)); return { grain: 1.8, bloom: 0.42 + 0.5 * h, threshold: 0.8, vig: 0.12 * (1 - smooth(PRESS, b(27), t)), expo: 1 + 0.09 * h }; }
}
