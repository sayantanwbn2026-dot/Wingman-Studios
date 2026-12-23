/* Pieces shared between scenes: camera rig, backdrop, pointers, icons. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { W, H, RES, rad, clamp, lerp, inv, smooth, spring, tween, E, Follow, kick, TAU } from './core.js';
import { Panel, Poly4, Stroke, SHADOW, col, circlePts } from './gfx.js';
import { Text, layout } from './type.js';

/* zoom 1 = one unit per pixel on the z=0 plane */
export function camera(fov = 30) { const c = new THREE.PerspectiveCamera(fov, W / H, 4, 200000); c.userData.D = H / 2 / Math.tan(rad(fov) / 2); return c; }
export function aim(c, { x = 0, y = 0, z = 0, zoom = 1, yaw = 0, pitch = 0, roll = 0 } = {}) {
  const d = c.userData.D / zoom, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(pitch), rad(yaw), rad(roll), 'YXZ'));
  c.quaternion.copy(q); c.position.set(0, 0, d).applyQuaternion(q).add(new THREE.Vector3(x, y, z)); c.userData.focus = d; return c;
}
export class Backdrop {
  constructor() {
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, W / H, 1, 10);
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: col('#fff') }, c: { value: col('#eee') }, p: { value: new THREE.Vector4(0.5, 0.55, 0.9, 1.4) } }, vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: `varying vec2 v; uniform vec3 a,c; uniform vec4 p; void main(){ vec2 q=(v-p.xy)*vec2(1.7778,1.); float r=clamp(length(q)/p.z,0.,1.); gl_FragColor=vec4(mix(a,c,pow(r,p.w)),1.); }` }));
    this.m.frustumCulled = false; this.scene.add(this.m);
  }
  set(a, c, p) { const u = this.m.material.uniforms; u.a.value.copy(col(a)); u.c.value.copy(col(c)); if (p) u.p.value.set(...p); return this; }
  mix(a0, c0, a1, c1, k, p) { const u = this.m.material.uniforms; u.a.value.copy(col(a0)).lerp(col(a1), k); u.c.value.copy(col(c0)).lerp(col(c1), k); if (p) u.p.value.set(...p); return this; }
  get layer() { return { scene: this.scene, camera: this.camera }; }
}

export const POINTER = [[0, 0], [29.5, -11.2], [14.2, -14.2], [11.2, -29.5]];
/* A pointer with a name. path(t) → [x, y]; the tag trails it on a spring. */
export class Cursor extends THREE.Group {
  constructor({ name, color = '#1c1b19', text = '#ffffff', out = '#ffffff', size = 1.45, order = 900, path, clicks = [], tagSide = 1, names, maxLag = 64 }) {
    super(); Object.assign(this, { path, clicks, size, tagSide, maxLag });
    this.tip = new Poly4({ pts: POINTER, round: 2.3, outline: 2.5, color, outC: out, shadowK: 1, order: order + 3 }); this.tip.set({ pts: POINTER });
    this.tag = new THREE.Group(); this.names = (names || [name]).map((n, i) => { const t = new Text(n, { size: 17.5, weight: 600, tracking: -0.005, color: text, merged: true, order: order + 2 }); t.position.set(12, -5.9, 0); if (i) t.alpha(0); this.tag.add(t); return t; });
    this.pill = new Panel({ w: this.names[0].w + 24, h: 31, r: 11, fill: color, shadow: SHADOW.cursor, shadowK: 0.8, order: order + 1 }); this.pill.position.x = (this.names[0].w + 24) / 2; this.tag.add(this.pill);
    this.rings = clicks.map(() => new Panel({ w: 40, h: 40, r: 20, fill: null, border: [3, color, 1], order: order - 1 })); this.add(this.tag, this.tip, ...this.rings); this.ringColor = color;
    this.lag = new Follow((t) => path(t), { r: 0.2, d: 0.72 });
  }
  /* press: 0 up … 1 down, contact exactly on the click time */
  press(t) { let k = 0; for (const c of this.clicks) { if (t < c - 0.09) continue; k = Math.max(k, t < c ? E.in2((t - c + 0.09) / 0.09) : 1 - spring(t, c + 0.035, { r: 0.26, d: 0.55 })); } return k; }
  at(t, { a = 1, tagA = 1, ringK = 1, tilt = 0, s = this.size, swap = 0 } = {}) {
    const p = this.path(t), q0 = this.lag.at(t), v = this.lag.vel(t), k = this.press(t), lx = q0[0] - p[0], ly = q0[1] - p[1], lm = this.maxLag * s, lf = 1 / Math.sqrt(1 + (lx * lx + ly * ly) / (lm * lm)), q = [p[0] + lx * lf, p[1] + ly * lf];
    this.visible = a > 0.002; this.tip.position.set(p[0], p[1], 0); this.tip.scale.setScalar(s * (1 - 0.16 * k)); this.tip.rotation.z = tilt; this.tip.set({ a });
    const lean = clamp(-v[0] / 9000, -0.12, 0.12);
    this.tag.position.set(q[0] + 23 * s * this.tagSide, q[1] - 37 * s, 0); this.tag.scale.setScalar(s * (0.6 + 0.4 * tagA) * (1 - 0.05 * k)); this.tag.rotation.z = lean; this.pill.set({ a: a * tagA }); this.names.forEach((n, i) => n.alpha(a * tagA * (this.names.length < 2 ? 1 : i ? smooth(0.45, 1, swap) : 1 - smooth(0, 0.55, swap)))); if (this.names.length > 1) { const pw = lerp(this.names[0].w, this.names[1].w, clamp(swap, 0, 1.1)) + 24; this.pill.set({ w: pw }); this.pill.position.x = pw / 2; }
    this.rings.forEach((r, i) => { const x = (t - this.clicks[i]) / 0.42, on = x >= 0 && x < 1; r.visible = on; if (on) { const e = E.out3(x), d = lerp(14, 104, e) * s * 0.75; r.set({ w: d, h: d, r: d / 2, x: p[0], y: p[1], border: [lerp(5, 1, e), this.ringColor, (1 - x) * 0.55 * ringK * a] }); } });
    return this;
  }
}
/* Icons as strokes, centred on 0,0 in a 24-unit box. */
export const ICON = {
  search: (c, w = 2.1) => { const g = new THREE.Group(); const a = new Stroke({ color: c, width: w, closed: true }); a.set({ pts: circlePts(6.6, 48, -1.6, 1.6).slice(0, -1) }); const s = new Stroke({ color: c, width: w }); s.set({ pts: [[3.3, -3.3], [8.4, -8.4]] }); g.add(a, s); return g; },
  right: (c, w = 2.1) => { const g = new THREE.Group(); const a = new Stroke({ color: c, width: w }); a.set({ pts: [[-7.2, 0], [7, 0]] }); const s = new Stroke({ color: c, width: w }); s.set({ pts: [[1.4, 5.6], [7, 0], [1.4, -5.6]] }); g.add(a, s); return g; },
  tick: (c, w = 2.4) => { const g = new THREE.Group(); const s = new Stroke({ color: c, width: w }); s.set({ pts: [[-6.4, -0.4], [-2, -5], [6.6, 5]] }); g.add(s); return g; },
};
export const iconSet = (g, { a, order, color }) => g.traverse((m) => { if (m.isMesh) { if (a !== undefined) { m.material.uniforms.opacity.value = a; m.visible = a > 0.002; } if (order !== undefined) m.renderOrder = order; if (color) m.material.uniforms.color.value.copy(col(color)); } });

/* The Wingman wing, from the brand file: three blades on one shared edge. */
export const BLADES = [
  [[0, 0], [1144, 0], [1144, 117], [263, 266]],
  [[411, 275], [1144, 152], [1144, 259], [630, 498]],
  [[746, 482], [1144, 297], [1144, 404], [927, 658]],
].map((q) => q.map(([x, y]) => [x - 572, 329 - y]));

/* An endless dotted canvas. Clicks send a ripple through the dots. */
export class Dots extends THREE.Mesh {
  constructor({ w = 26000, h = 14000, gap = 44, r = 2.1, color = '#1c1b19', a = 0.24, order = -5 } = {}) {
    const g = new THREE.PlaneGeometry(w, h), u = { gap: { value: gap }, rad_: { value: r }, color: { value: col(color) }, a: { value: a }, rip: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -1e5, 0)) }, wid: { value: 90 }, fade: { value: new THREE.Vector4(0, 0, 1e9, 1e9) }, hole: { value: new THREE.Vector4(0, 0, 1, 1) }, holeK: { value: 0 } };
    super(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `float sq(float x){ return x*x; } varying vec2 vP; uniform float gap, rad_, a, wid; uniform vec3 color; uniform vec4 rip[6]; uniform vec4 fade, hole; uniform float holeK; void main(){ vec2 p=vP; float e=0.; for(int i=0;i<6;i++){ vec2 q=vP-rip[i].xy; float l=length(q); float k=rip[i].w*exp(-sq((l-rip[i].z)/wid)); e+=k; p-=q/max(l,1.)*k*16.; } vec2 g=(fract(p/gap+.5)-.5)*gap; float w=max(length(vec2(dFdx(vP.x),dFdy(vP.y))),1e-4); float r=rad_*(1.+e*1.7); float c=clamp(.5-(length(g)-r)/w,0.,1.)*min(1.,sq(r/(w*.5))); float f=1.-smoothstep(fade.z,fade.w,length(vP-fade.xy)); vec2 hk=(vP-hole.xy)/hole.zw; hk*=hk; float keep=1.-holeK*(1.-smoothstep(.62,1.18,sqrt(sqrt(dot(hk,hk))))); float o=c*min(.9,a*(keep+e*mix(1.5,3.2,keep)))*f; gl_FragColor=vec4(color*o,o); }` }));
    this.u = u; this.frustumCulled = false; this.renderOrder = order;
  }
  /* hits: [[time, x, y, strength]] */
  ripples(t, hits, speed = 1900, life = 0.75) { let n = 0; for (const [t0, x, y, k = 1] of hits) { const q = t - t0; if (q < 0 || q > life || n > 5) continue; const e = 1 - (1 - q / life) ** 2; this.u.rip.value[n++].set(x, y, e * speed * life * 0.5 + 20, k * (1 - q / life) ** 1.5); } while (n < 6) this.u.rip.value[n++].set(0, 0, -1e5, 0); return this; }
}
/* Rolling digits, like a counter. */
export class Odo extends THREE.Group {
  constructor({ size = 100, weight = 500, tracking = -0.04, color = '#1c1b19', slots = 3, order = 0 } = {}) {
    super(); const wd = Math.max(...'0123456789'.split('').map((d) => layout(d, { size, weight, tracking: 0 }).width)) + tracking * size; Object.assign(this, { wd, size, n: slots, H: size * 0.98 });
    this.s = Array.from({ length: slots }, () => [...'0123456789'].map((d) => { const m = new Text(d, { size, weight, tracking: 0, color, align: 'c', merged: true, order }); this.add(m); return m; }));
  }
  /* clip: the window the digits roll through, in the parent's coordinates. soft: how far its top and bottom edges take to fade */
  set(v, { a = 1, clip = null, soft = 0, roll = true } = {}) {
    let ns = 1; for (let k = 1; k < this.n; k++) ns += smooth(10 ** k * 0.96, 10 ** k * 1.02, v);
    this.s.forEach((D, k) => { const x = v / 10 ** k, fr = x - Math.floor(x), pos = roll ? (k === 0 ? x % 10 : (Math.floor(x) % 10) + smooth(1 - 1 / 10 ** Math.min(k, 1), 1, fr)) : Math.floor((k ? x : Math.round(v)) + 1e-6) % 10, d0 = Math.floor(pos + 1e-6) % 10, f = roll ? Math.max(0, pos - Math.floor(pos + 1e-6)) : 0, vis = k === 0 ? 1 : smooth(10 ** k * 0.96, 10 ** k * 1.02, v), px = (ns - 1 - k) * this.wd + this.wd / 2; D.forEach((m, d) => { const on = d === d0 ? 1 - 0 : d === (d0 + 1) % 10 && f > 0.001 ? 1 : 0; m.alpha(on * a * vis); if (on) m.position.set(px, d === d0 ? f * this.H : (f - 1) * this.H, 0); if (clip) m.clip(clip, soft); }); });
    this.w = ns * this.wd; return this;
  }
}
/* An artboard drawn to its own texture, so it can be a flat board now and a
   slab of metal later. */
/* Has anything in this little scene moved, by an amount anyone could see?
   Compared with what was last drawn, so nothing can drift. Slow things are
   held to an eighth of a pixel; fast ones to a fifth of their travel while
   the shutter is open, up to a pixel and a quarter. And never more than q new
   drawings inside one frame. */
export class Watch {
  constructor(q = 8) { this.v = []; this.p = []; this.g = new Map(); this.gp = new Map(); this.q = q; this.at = ''; }
  moved(scene, extra = []) {
    if (Watch.mute && this.v.length) return false; const slot = Watch.f + ':' + Math.floor((Watch.i * Math.min(this.q, Watch.N)) / Watch.N);
    scene.updateMatrixWorld(); const v = [...extra], tl = extra.map(() => 2), G = [], P = 2, K = 3; let id = 0;
    const num = (x) => { v.push(x); tl.push(Math.abs(x) <= 1.001 ? K : P); }, walk = (o) => {
      id++; if (!o.visible) return; if (o.isMesh) {
        const e = o.matrixWorld.elements; v.push(id, e[0], e[1], e[4], e[5], e[12], e[13], o.renderOrder); tl.push(0, 1, 1, 1, 1, P, P, 0);
        const u = o.material.uniforms; for (const n in u) { const x = u[n].value; if (typeof x === 'number') num(x); else if (!x || x.isTexture) continue; else if (x.isColor) { v.push(x.r, x.g, x.b); tl.push(K, K, K); } else if (x.isVector2) { num(x.x); num(x.y); } else if (x.isVector3) { num(x.x); num(x.y); num(x.z); } else if (x.isVector4) { num(x.x); num(x.y); num(x.z); num(x.w); } }
        G.push([o.id, o.geometry.attributes.position]);
      } for (const c of o.children) walk(c); }; walk(scene);
    /* 0: exact, 1: scale (×1000 px), 2: pixels, 3: colour */
    let hit = v.length !== this.v.length, px = 0, ck = 0; const go = new Map(G), same = v.length === this.p.length, U = [1e3, 1e3, 1];
    if (same) { for (let i = 0; i < v.length; i++) { const d = Math.abs(v[i] - this.p[i]); if (tl[i] === 3) ck = Math.max(ck, d); else if (tl[i]) px = Math.max(px, d * U[tl[i]]); } for (const [k, a] of G) { const q = this.gp.get(k); if (q && a && q !== a && q.count === a.count) for (let i = 0; i < a.array.length; i++) px = Math.max(px, Math.abs(a.array[i] - q.array[i])); } }
    const N = Watch.N, TP = Math.min(1.25, Math.max(0.12 / RES.k, (px * N) / 5)), TK = Math.min(0.04, Math.max(0.0033, (ck * N) / 6));
    if (!hit) for (let i = 0; i < v.length; i++) { const d = Math.abs(v[i] - this.v[i]); if (d > (tl[i] === 3 ? TK : tl[i] ? TP / U[tl[i]] : 1e-6)) { hit = true; break; } }
    if (!hit) for (const [k, a] of G) { const q = this.g.get(k); if (q === a) continue; if (!q || !a || q.count !== a.count) { hit = true; break; } for (let i = 0; i < a.array.length; i++) if (Math.abs(a.array[i] - q.array[i]) > TP) { hit = true; break; } if (hit) break; }
    this.p = v; this.gp = go; if (hit && slot === this.at) hit = false; if (hit) { this.v = v; this.g = go; this.at = slot; } return hit;
  }
}
Watch.N = 16; Watch.i = 0; Watch.f = 0; Watch.mute = false;
/* An artboard drawn to a texture, at the size it is seen and only when it changes. */
export class Board {
  constructor(r, { w = 1280, h = 800, S = 1.6 * RES.k, q = 6 } = {}) { Object.assign(this, { r, w, h, S }); this.rt = target(w * S, h * S); this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -50, 50); this.o = 0; this.watch = new Watch(q); this.uv = [1, 1, 0, 0]; }
  add(m, o) { const k = o ?? this.o++; m.traverse ? m.traverse((x) => { if (x.isMesh) x.renderOrder = k; }) : 0; this.scene.add(m); return m; }
  render(seen = 1.6 * RES.k) { this.uv = paint(this.r, this.rt, this.scene, this.cam, this.w, this.h, Math.min(this.S, seen), this.watch); return this; }
  get tex() { return this.rt.texture; }
}
export const target = (w, h) => new THREE.WebGLRenderTarget(Math.round(w), Math.round(h), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, samples: 4 });
export function paint(r, rt, scene, cam, w, h, S, watch) {
  const vw = Math.min(rt.width, Math.round(w * S)), vh = Math.min(rt.height, Math.round(h * S)); if (watch.moved(scene, [vw, vh, w, h])) { rt.viewport.set(0, 0, vw, vh); rt.scissor.set(0, 0, vw, vh); rt.scissorTest = true; r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(true, false, false); r.render(scene, cam); r.setRenderTarget(null); paint.n++; watch.uv = [(vw - 1) / rt.width, (vh - 1) / rt.height, 0.5 / rt.width, 0.5 / rt.height]; }
  return watch.uv;
}
paint.n = 0;
/* texels per board pixel for a board seen at this zoom */
export const seenAt = (z) => (Math.ceil(clamp(z * 1.12, 0.86, 1.6) * 20) / 20) * RES.k;
