/* Beats 11–21. Same. On each hit the camera glides back and the page deals out
   copies of itself: one, nine, hundreds. Lights out: "What if yours didn't?"
   Then one page comes back on, and we go to it. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, bez, clamp, lerp, inv, smooth, tween, spring, glide, glideStart, PEAK } from './core.js';
import { Text } from './type.js';
import { Glow } from './gfx.js';
import { camera, aim, Backdrop } from './kit.js';
import { Wall, templateTexture } from './site.js';
import { held } from './question.js';

export const Z_SPLIT = 1.05, NIGHT = ['#121211', '#060606', [0.5, 0.52, 1.0, 1.6]];
export const DEAL = [12, 14], LV = [0.46, 0.087], OFF = b(16), LIT = b(20), IN = 1.5;
const Q2 = 'What if yours didn’t?', WD = [[0, 16], [5, 16.5], [8, 17], [14, 17.5]], OUT = b(19.2);
/* log zoom: held, step, step, then the long way in */
export const flyIn = (t) => glide(t, 20, IN);
const wallZ = (t) => { const z = Math.log(held(Math.min(t, b(12)))); return z + glide(t, DEAL[0], 1.15) * Math.log(LV[0] / held(b(12))) + glide(t, DEAL[1], 1.35) * Math.log(LV[1] / LV[0]) + Math.log(1 - 0.03 * inv(b(12.6), b(14), t)) * (1 - glide(t, DEAL[1], 1.35)) - 0.06 * inv(b(14.8), b(19.8), t); };
export class Same {
  constructor(ctx) {
    this.tex = ctx.template ||= templateTexture(ctx.r); const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop(); this.wall = new Wall(this.tex); this.wall.renderOrder = 1; s.add(this.wall);
    this.txt = new Text(Q2, { size: 184, weight: 500, tracking: -0.042, color: '#f7f4ee', align: 'c', order: 5 }); s.add(this.txt); [8, 9, 10, 11, 12].forEach((i) => this.txt.g[i].material.uniforms.color.value.set(C.dawn));
    this.halo = new Glow({ w: 2600, h: 2000, color: '#ffffff', a: 0, power: 2.4, order: 2 }); s.add(this.halo);
  }
  /* the end of the flight, for the scene that follows */
  view(t) { const tilt = glide(t, 14.2, 2.1) * (1 - glide(t, 19.8, 1.5)), q = tilt * (1 - 0.34 * inv(b(14), b(20), t)); return { x: 0, y: 0, zoom: Math.exp(lerp(wallZ(t), Math.log(Z_SPLIT), flyIn(t))), yaw: -24 * q, pitch: 15 * q, roll: 4 * q, tilt }; }
  update(t) {
    const D = this.cam.userData.D, u = this.wall.u, fly = flyIn(t), lit = 1 - Math.exp(-Math.max(0, t - LIT) / 0.045), v = this.view(t), tilt = v.tilt;
    u.deal.value.set(t - glideStart(DEAL[0], 1.15), t - glideStart(DEAL[1], 1.35)); u.off_.value = t - OFF; u.lit.value.set(0, 0); u.litK.value = lit; u.oth.value = 1 - smooth(0.5, 0.86, fly);
    u.fade.value.set(tilt > 0.01 ? 11 : 1e9, tilt > 0.01 ? 21 : 1e9);
    aim(this.cam, v); const cam = this.cam, dist = cam.userData.focus * 0.5;
    /* the question floats halfway between you and the wall, always facing you */
    this.txt.visible = t >= OFF - 0.001 && t < b(19.8); if (this.txt.visible) {
      const k = (dist / D) * (1 + 0.035 * inv(OFF, OUT, t) + 0.16 * E.in3(inv(OUT, b(19.8), t))); this.txt.quaternion.copy(cam.quaternion); this.txt.scale.setScalar(k); this.txt.position.set(0, -58 * (dist / D), -dist).applyQuaternion(cam.quaternion).add(cam.position);
      this.txt.each((i) => { let w = 0; while (w + 1 < WD.length && i >= WD[w + 1][0]) w++; const t0 = b(WD[w][1]) + (i - WD[w][0]) * 0.022, q = spring(t, t0, { r: 0.62, d: 0.84 }), a = clamp((t - t0) / 0.14), o = E.in2(inv(OUT + i * 0.005, OUT + 0.17 + i * 0.005, t)); return { a: a * (1 - smooth(0.1, 0.9, o)), y: (1 - q) * -104 + o * 70, r: (1 - q) * 0.06, s: 0.92 + 0.08 * q }; });
    }
    this.halo.set({ a: 0.05 * lit }); const dark = 1 - Math.exp(-Math.max(0, t - OFF) / 0.05); this.bg.mix('#f3f3f5', '#dcdce0', NIGHT[0], NIGHT[1], dark, NIGHT[2]);
    return [this.bg.layer, { scene: this.scene, camera: this.cam, focus: this.cam.userData.focus, lens: 0 }];
  }
  look(t) { return { grain: 1.8, bloom: 0.42 * smooth(OFF, OFF + 0.3, t), threshold: 0.8, vig: 0.12 * smooth(OFF, OFF + 0.2, t) }; }
}
