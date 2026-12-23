/* Beats 8–15. Same. Same. Same. Same. Each beat the camera jumps back and
   there are more of them. Lights out: "What if yours didn't?" — and we dive
   through the o of "yours" to the one window still lit. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, bez, clamp, lerp, inv, smooth, tween, spring, decay, kick } from './core.js';
import { Text, layout } from './type.js';
import { Glow } from './gfx.js';
import { camera, aim, Backdrop } from './kit.js';
import { Wall, templateTexture, WIN } from './site.js';
import { Z_END } from './question.js';

export const Z_SPLIT = 1.05;
const HIT = [9, 10, 11].map(b), LV = [Z_END, 0.47, 0.168, 0.06], OFF = b(12), DIVE = b(14), LAND = b(15), Q2 = 'What if yours didn’t?', WD = [[0, 12], [5, 12.5], [8, 13], [14, 13.5]];
export const dive = bez(0.62, 0, 0.14, 1);
export class Same {
  constructor(ctx) {
    this.tex = ctx.template ||= templateTexture(ctx.r); const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop(); this.wall = new Wall(this.tex); this.wall.renderOrder = 1; s.add(this.wall); const D = this.cam.userData.D;
    this.z0 = LV[3] * 0.965; this.d0 = D / this.z0; this.dt = this.d0 * 0.5; const k = this.dt / D; this.k = k;
    const o = { size: 176, weight: 500, tracking: -0.04 }, L = layout(Q2, o); this.txt = new Text(Q2, { ...o, color: '#f7f4ee', align: 'c', order: 5 }); this.txt.scale.setScalar(k); s.add(this.txt);
    [8, 9, 10, 11, 12].forEach((i) => { const u = this.txt.g[i].material.uniforms; u.color.value.set(C.dawn); });
    /* line the lit window up exactly behind the o */
    const io = 9, by = -52, ox = L.pos[io] - L.width / 2 + 0.291 * o.size, oy = by + 0.262 * o.size, wx = ox * k * 2, wy = oy * k * 2; this.ij = [Math.round(wx / this.wall.px), Math.round(wy / this.wall.py)]; this.tile = [this.ij[0] * this.wall.px, this.ij[1] * this.wall.py]; this.c = [this.tile[0] - wx, this.tile[1] - wy]; this.by = by;
    this.halo = new Glow({ w: 5200, h: 4200, color: '#ffffff', a: 0, power: 2.6, order: 2 }); this.halo.position.set(this.tile[0], this.tile[1], 0); s.add(this.halo);
  }
  /* the end of the dive, relative to the lit window, for the next scene */
  view(t) { const D = this.cam.userData.D, dz = dive(inv(DIVE, LAND, t)), zoom = Math.exp(lerp(Math.log(this.z0 * 1.05), Math.log(Z_SPLIT), dz)), d = D / zoom, d1 = D / Z_SPLIT, q = clamp((d - d1) / (this.d0 - d1)); return { x: lerp(0, this.c[0] - this.tile[0], q), y: lerp(0, this.c[1] - this.tile[1], q), zoom }; }
  zoom(t) { let z = Math.log(LV[0]); HIT.forEach((h, i) => { z += tween(t, h, 0.5, 0, Math.log(LV[i + 1] / LV[i]), E.soft); }); const last = HIT.filter((h) => t >= h).pop() ?? b(8); z += Math.log(1 - 0.02 * E.out2(inv(last, last + 0.5, t))) * (t < b(12) ? 1 : 1); return z; }
  update(t) {
    const D = this.cam.userData.D, u = this.wall.u, off = clamp((t - OFF) / 0.075), dark = 1 - Math.exp(-Math.max(0, t - OFF) / 0.05);
    u.dim.value = dark; u.lit.value.set(...this.ij); u.litK.value = 1; u.shK.value = 1; const hit = HIT.filter((h) => t >= h).pop() ?? b(8), x = t - hit; u.wave.value.set(x * 34, 0.05 * Math.exp(-x / 0.16));
    const tilt = tween(t, HIT[2], 0.55, 0, 1, E.soft) * (1 - tween(t, OFF, 0.35, 0, 1, E.soft)), dz = dive(inv(DIVE, LAND, t)); let cx = 0, cy = 0, zoom;
    if (t < OFF) zoom = Math.exp(this.zoom(t)); else { const push = 1 + 0.05 * inv(OFF, DIVE, t) * 1; const l0 = Math.log(this.z0 * push), l1 = Math.log(Z_SPLIT); zoom = Math.exp(lerp(l0, l1, dz)); const d = D / zoom, d1 = D / Z_SPLIT, q = clamp((d - d1) / (this.d0 - d1)), sl = tween(t, OFF, 0.25, 0, 1, E.soft); cx = lerp(0, lerp(this.tile[0], this.c[0], q), sl); cy = lerp(0, lerp(this.tile[1], this.c[1], q), sl); }
    u.oth.value = 1 - smooth(0.55, 0.9, dz); u.fade.value.set(tilt > 0.01 ? 11 : 1e9, tilt > 0.01 ? 21 : 1e9);
    aim(this.cam, { x: cx, y: cy, zoom, yaw: -19 * tilt, pitch: 13 * tilt, roll: 3.4 * tilt });
    /* the question, one word an eighth */
    this.txt.visible = t >= OFF - 0.001 && dz < 0.6; if (this.txt.visible) { this.txt.position.set(this.c[0], this.c[1] + this.by * this.k, this.dt); this.txt.each((i) => { let w = 0; while (w + 1 < WD.length && i >= WD[w + 1][0]) w++; const t0 = b(WD[w][1]) + (i - WD[w][0]) * 0.011, q = spring(t, t0, { r: 0.4, d: 0.8 }), a = clamp((t - t0) / 0.07); return { a, y: (1 - q) * -92, r: (1 - q) * 0.07, s: 0.9 + 0.1 * q }; }); }
    this.halo.set({ a: 0.05 * smooth(OFF + 0.05, OFF + 0.5, t) * (1 - smooth(0.6, 0.95, dz)) });
    this.bg.mix('#f3f3f5', '#dcdce0', '#101010', '#070707', dark, [0.5, 0.54, 1.0, 1.7]);
    const f = t < OFF ? D / zoom : D / zoom - this.dt; return [this.bg.layer, { scene: this.scene, camera: this.cam, focus: t < DIVE ? Math.max(500, f) : D / zoom, lens: t >= OFF && t < DIVE ? 120 * smooth(OFF, OFF + 0.2, t) : 0 }];
  }
  look(t) { return { grain: 1.8, bloom: 0.5 * smooth(OFF, OFF + 0.3, t), threshold: 0.75, vig: 0.12 * smooth(OFF, OFF + 0.2, t) }; }
}
