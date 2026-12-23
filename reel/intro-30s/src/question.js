/* Beats 0–12. You ask: "Why does every website look the same?"
   The camera drifts back as the words arrive; the last step reveals the
   search bar. You press go, and the bar becomes a browser. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, E, C, clamp, lerp, inv, smooth, tween, spring, kick, decay, keys, Follow, arc, rad } from './core.js';
import { Panel, Stroke, SHADOW, Glow, circlePts } from './gfx.js';
import { Text, layout } from './type.js';
import { camera, aim, Cursor, ICON, iconSet, Backdrop } from './kit.js';
import { templateParts, WIN } from './site.js';

export const Q = 'Why does every website look the same?', FS = 46, X0 = -452, BASE = -15.5;
/* [first letter, beat]: every word starts on a beat or halfway between two. */
export const WORDS = [[0, 1], [4, 1.5], [9, 2], [15, 3], [23, 4], [28, 4.5], [32, 5], [36, 5.5]];
export const typed = (() => { const o = []; WORDS.forEach(([i, bt], k) => { const e = k + 1 < WORDS.length ? WORDS[k + 1][0] : Q.length, n = e - i, dt = Math.min(0.05, ((k + 1 < WORDS.length ? WORDS[k + 1][1] - bt : 0.5) * 0.4) / n); for (let j = i; j < e; j++) o[j] = b(bt) + (j - i) * dt; }); return o; })();
export const T_CLICK = b(8), T_MORPH = b(8.5), T_SAME = b(10);
/* the slow push while the page is held; the next scene picks the zoom up from here */
export const held = (t) => 1.24 * (1 + 0.012 * smooth(b(5.5), b(10), t) + 0.022 * inv(b(9.6), b(12), t));
const ROWS = [['why does every website ', 'look', ' the same'], ['why does every website ', 'sound', ' the same'], ['why does every website ', 'feel', ' the same']];
const PILL = { w: 1130, h: 116 };

export class Question {
  constructor() {
    const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop();
    this.L = layout(Q, { size: FS, weight: 500, tracking: -0.022 });
    /* dropdown, below the bar */
    this.drop = new Panel({ w: PILL.w, h: 10, r: 34, corner: 2.4, fill: '#ffffff', border: [1, '#000000', 0.05], shadow: SHADOW.pill, order: 1 }); s.add(this.drop);
    this.rows = ROWS.map((r, i) => { const g = new THREE.Group(), hi = new Panel({ w: PILL.w - 28, h: 66, r: 20, fill: '#f0f0f2', order: 2 }), ic = ICON.search('#a5a5ac', 2); iconSet(ic, { order: 3 }); ic.position.x = -500; ic.scale.setScalar(1.12); let x = X0; const parts = r.map((q, k) => { const t = new Text(q, { size: 28, weight: k === 1 ? 700 : 400, tracking: -0.015, color: k === 1 ? '#1c1b19' : '#5c5c64', merged: true, order: 3 }); t.position.set(x, -9.6, 0); x += layout(q, { size: 28, weight: k === 1 ? 700 : 400, tracking: -0.015 }).width + 28 * -0.015; g.add(t); return t; }); g.add(hi, ic); s.add(g); return { g, hi, ic, parts }; });
    /* window that grows out of the bar */
    this.win = new Panel({ w: 10, h: 10, r: 58, corner: 2, fill: '#ffffff', shadow: SHADOW.window, order: 5 }); s.add(this.win);
    this.T = templateParts(8); s.add(this.T.group); this.T.group.visible = false;
    /* the bar */
    this.pill = new Panel({ ...PILL, r: 58, fill: '#ffffff', border: [1.2, '#000000', 0.06], shadow: SHADOW.pill, order: 60 }); s.add(this.pill);
    this.glass = ICON.search('#7c7c84', 2.1); iconSet(this.glass, { order: 62 }); this.glass.position.x = -500; s.add(this.glass);
    this.text = new Text(Q, { size: FS, weight: 500, tracking: -0.022, color: C.ink, order: 64 }); this.text.position.set(X0, BASE, 0); s.add(this.text);
    this.caret = new Panel({ w: 3.4, h: 54, r: 1.7, fill: C.ink, order: 65 }); s.add(this.caret);
    this.btn = new Panel({ w: 84, h: 84, r: 42, fill: C.ink, order: 66 }); this.btn.position.x = PILL.w / 2 - 58; s.add(this.btn);
    this.arrow = ICON.right('#ffffff', 2.3); iconSet(this.arrow, { order: 67 }); this.arrow.position.x = this.btn.position.x; s.add(this.arrow);
    this.load = new Stroke({ color: '#ffffff', width: 5, order: 67 }); this.load.position.x = this.btn.position.x; s.add(this.load);
    this.pulse = new Panel({ w: 10, h: 10, r: 5, fill: null, border: [2, C.ink, 1], order: 3 }); s.add(this.pulse);
    /* caret and camera are masses chasing what has been typed */
    const end = (j) => (j < 0 ? 0 : (this.L.pos[j + 1] ?? this.L.width + 2)); const count = (t) => { let n = 0; while (n < Q.length && t >= typed[n]) n++; return n; }; this.count = count;
    this.cx = new Follow((t) => X0 + end(count(t) - 1) + 3, { r: 0.085, d: 1, to: 7 });
    const wEnd = WORDS.map(([i], k) => this.L.pos[(k + 1 < WORDS.length ? WORDS[k + 1][0] : Q.length) - 1] + (k + 1 < WORDS.length ? 0 : FS * 0.5));
    const stage = (t) => { if (t < b(1)) return [X0 + 3, -1, 5.2 - t * 0.35]; let k = 0; t += 0.16; while (k + 1 < WORDS.length && t >= b(WORDS[k + 1][1])) k++; if (k >= 6) return [0, -66, 1.24]; const w = wEnd[k]; return [X0 + w / 2, 0, clamp(1500 / (w + 58), 1.9, 5)]; };
    this.shot = new Follow((t) => { const [x, y, z] = stage(t); return [x, y, Math.log(z)]; }, { r: 0.86, d: 0.96, to: 8 });
    /* you */
    const from = [1010, -690], hover = [560, -330], at = [this.btn.position.x + 6, -8], rest = [742, -452];
    const path = (t) => { if (t < b(5.4)) return from; if (t < b(6.4)) return arc(from, hover, inv(b(5.4), b(6.9), t), -0.08); return t < T_CLICK + 0.16 ? mixArc(from, hover, at, t) : arc(at, rest, inv(T_CLICK + 0.16, T_CLICK + 1.3, t), 0.12); };
    const mixArc = (p, q, r, t) => { const u = arc(p, q, inv(b(5.4), b(6.9), t), -0.08), v = arc(q, r, inv(b(6.4), b(7.84), t), 0.1), k = smooth(b(6.45), b(6.9), t); return [lerp(u[0], v[0], k), lerp(u[1], v[1], k)]; };
    this.you = new Cursor({ name: 'You', color: C.ink, text: '#ffffff', path, clicks: [T_CLICK], order: 900 }); s.add(this.you);
    this.hov = ROWS.map((_, i) => new Follow((t) => { const p = path(t), y = -58 - 26 - 33 - i * 70; return t > b(6) && t < T_CLICK + 0.05 && Math.abs(p[1] - y) < 35 ? 1 : 0; }, { r: 0.16, d: 1, to: 7 }));
  }
  update(t) {
    const n = this.count(t), press = this.you.press(t);
    /* letters: each one lands with a small drop */
    this.text.each((i) => { const x = t - typed[i]; if (x < 0) return { a: 0 }; const k = spring(x, 0, { r: 0.24, d: 0.72 }); return { a: clamp(x / 0.05), y: (1 - k) * 8, s: 0.86 + 0.14 * k }; });
    const m = spring(t, T_MORPH, { r: 0.62, d: 0.88 }), wo = spring(t, T_MORPH, { r: 0.7, d: 0.86 }), winH = lerp(PILL.h, WIN.h, wo);
    /* the bar pops around the sentence on the downbeat of bar 2 */
    const p = spring(t, b(5), { r: 0.48, d: 0.7 }), pa = clamp((t - b(5)) / 0.07);
    const pw = lerp(lerp(1050, PILL.w, p), 430, m), phh = lerp(lerp(70, PILL.h, p), 32, m), py = (winH / 2 - WIN.chrome / 2) * smooth(0, 0.55, m) * clamp(m * 1.6) + 0;
    this.pill.set({ w: pw, h: phh, r: lerp(phh / 2, 9, clamp(m)), y: py, a: pa * (t < T_SAME ? 1 : 0), fill: mixHex('#ffffff', '#e4e4e8', clamp(m)), shadowK: clamp(1 - m * 1.6) , border: [1.2, '#000000', 0.06 * clamp(1 - m)] });
    const ta = 1 - tween(t, T_MORPH, 0.16, 0, 1, E.lin); this.text.position.set(lerp(X0, X0 * 0.38, clamp(m)), py + lerp(BASE, -6, clamp(m)), 0); this.text.scale.setScalar(lerp(1, 0.38, clamp(m))); if (t >= T_MORPH) this.text.each((i) => ({ a: ta })); this.text.visible = ta > 0.01;
    const ia = clamp((t - b(5.25)) / 0.1) * ta, is = spring(t, b(5.25), { r: 0.42, d: 0.66 }); iconSet(this.glass, { a: ia }); this.glass.scale.setScalar(1.75 * (0.5 + 0.5 * is) * lerp(1, 0.5, clamp(m))); this.glass.position.set(lerp(-500, -190, clamp(m)), py, 0);
    /* caret: solid while typing, otherwise it blinks on the beat */
    const typing = t >= b(1) - 0.02 && t < b(5.5) + 0.3, bl = typing ? 1 : t < b(1) ? 1 - smooth(0.25, 0.29, t) * (1 - smooth(0.44, 0.48, t)) : (Math.floor(t / 0.5) % 2 === 0 ? 1 : 0), drop = spring(t, 0, { r: 0.3, d: 0.62 });
    this.caret.set({ x: this.cx.at(t), y: 0, h: 54 * (t < b(1) ? 0.35 + 0.65 * drop : 1) * (1 + 0.1 * decay(t, typed[Math.max(0, n - 1)], 0.05) * (n > 0 ? 1 : 0)), w: 3.4, a: bl * (t < T_CLICK ? 1 : 0) });
    const pr = t / 0.6; this.pulse.visible = pr < 1; if (pr < 1) { const e = E.out4(pr); this.pulse.set({ w: lerp(6, 148, e), h: lerp(6, 148, e), r: lerp(3, 74, e), x: X0 + 3, border: [lerp(2.4, 0.3, e), C.ink, (1 - pr) * 0.32] }); }
    /* the button, pressed on beat 6 */
    const bs = spring(t, b(5.5), { r: 0.46, d: 0.6 }), ba = clamp((t - b(5.5)) / 0.06) * ta, dip = press * 0.15, s = (0.4 + 0.6 * bs) * (1 - dip) * lerp(1, 0.3, clamp(m)); const bx = lerp(PILL.w / 2 - 58, 190, clamp(m)); this.btn.set({ x: bx, y: py, s, a: ba });
    const go = tween(t, T_CLICK, 0.24, 0, 1, E.in3); this.arrow.position.set(bx + go * 46, py, 0); this.arrow.scale.setScalar(1.72 * s); iconSet(this.arrow, { a: ba * (1 - smooth(0.35, 0.95, go)) });
    const sp = clamp((t - T_CLICK - 0.12) / 0.1) * ba; this.load.set({ a: sp }); if (sp > 0) { const q = (t - T_CLICK) * 2, a0 = -q * 6.6, len = lerp(0.7, 4.2, 0.5 - 0.5 * Math.cos(q * 6.283)); this.load.set({ pts: circlePts(19, 40, 0, 0, a0, a0 - len) }); this.load.position.set(bx, py, 0); this.load.scale.setScalar(s); }
    /* suggestions: one word changes, the answer doesn't */
    const dO = spring(t, b(6), { r: 0.54, d: 0.84 }), dC = tween(t, T_CLICK + 0.03, 0.2, 0, 1, E.io3), dk = clamp(dO) * (1 - dC), H = 3 * 70 + 30; this.drop.set({ h: Math.max(2, (dO * (1 - dC)) * (H + 58)), y: -(dO * (1 - dC)) * (H + 58) / 2 + 0, a: clamp((t - b(6)) / 0.06) * (1 - smooth(0.8, 1, dC)) });
    this.rows.forEach((r, i) => { const q = spring(t, b(6) + 0.05 + i * 0.125, { r: 0.5, d: 0.8 }), a = clamp((t - b(6) - 0.05 - i * 0.125) / 0.12) * (1 - smooth(0.0, 0.5, dC)); r.g.visible = a > 0.003; r.g.position.set(0, -58 - 26 - 33 - i * 70 + (1 - q) * 26, 0); r.parts.forEach((x) => x.alpha(a)); iconSet(r.ic, { a }); const h = this.hov[i].at(t); r.hi.set({ a: h * a, w: PILL.w - 28 - (1 - h) * 24 }); });
    /* the browser */
    const T = this.T; const on = t >= T_MORPH && t < T_SAME + 1.4; this.win.visible = on; T.group.visible = on;
    if (on) {
      const w = lerp(pw, WIN.w, wo), h = lerp(phh, WIN.h, clamp(wo, 0, 2)), dy = h / 2 - WIN.h / 2, rec = kick(t, T_SAME, 0.016, 0.3, 0.42); this.win.set({ w, h, r: lerp(58, WIN.r, clamp(wo)), y: 0, x: 0, a: clamp((t - T_MORPH) / 0.03), fill: '#fbfbfc' }); const g = 1 - rec; this.win.scale.setScalar(g); T.group.scale.setScalar(g); this.pill.scale.setScalar(g);
      const clip = [-w / 2 * g, -h / 2 * g, w / 2 * g, h / 2 * g]; const pop = (m2, bt, amp = 0.2, base = 1) => { const q = spring(t, b(bt), { r: 0.38, d: 0.66 }), a = clamp((t - b(bt)) / 0.07); m2.set ? m2.set({ a: a * base, s: 1 - amp + amp * q, clip }) : 0; return [q, a]; };
      T.page.set({ a: 0 }); [T.bar, T.line].forEach((x) => x.set({ a: smooth(0.35, 0.85, wo) , clip })); T.bar.set({ r: 0 }); T.dots.forEach((x, i) => { pop(x, 8.9 + i * 0.09); x.position.y = WIN.h / 2 - WIN.chrome / 2 + dy; }); T.bar.position.y = WIN.h / 2 - WIN.chrome / 2 + dy; T.line.position.y = WIN.h / 2 - WIN.chrome + dy; const ut = smooth(T_MORPH + 0.22, T_MORPH + 0.4, t); T.url.set({ a: t >= T_SAME ? 1 : 0 }); T.urlText.alpha(ut).order(63); T.urlText.position.y = WIN.h / 2 - WIN.chrome / 2 - 5.3 + dy;
      pop(T.logo, 9); pop(T.brand, 9.07); T.links.forEach((x, i) => pop(x, 9.125 + i * 0.07)); pop(T.cta, 9.42); T.bars.forEach((x, i) => pop(x, 9.5 + i * 0.09)); pop(T.btn, 9.69); T.cards.forEach((c, i) => { const bt = 9.125 + i * 0.25, q = spring(t, b(bt), { r: 0.42, d: 0.68 }), a = clamp((t - b(bt)) / 0.07); c.scale.setScalar(0.84 + 0.16 * q); c.position.y = -240 - (1 - q) * 40; c.children.forEach((x) => { const u = x.material.uniforms; u.opacity.value = a; x.visible = a > 0.003; u.clip.value.set(...clip); }); });
      /* "Same." is stamped: it accelerates and makes contact on the beat */
      const st = clamp((t - (T_SAME - 0.14)) / 0.14), sc = lerp(1.7, 1, E.in3(st)); T.head.alpha(clamp((t - (T_SAME - 0.14)) / 0.1)); T.head.scale.setScalar(t < T_SAME ? sc : 1); T.head.position.y = 84 - (sc - 1) * 90;
    }
    this.you.at(t, { a: smooth(b(5.4), b(5.6), t) * (1 - smooth(b(9), b(9.6), t)) });
    const [cx, cy, lz] = this.shot.at(t), k0 = 1 - smooth(b(3), b(5.3), t), drift = held(t) / 1.24; aim(this.cam, { x: cx, y: cy * (1 - smooth(b(8), b(9.8), t)), zoom: Math.exp(lz) * drift * (1 + 0.012 * press), yaw: -9 * k0, pitch: 3.2 * k0, roll: -0.7 * k0 });
    this.bg.set('#f6f6f7', '#dfdfe3', [0.5, 0.56, 0.98, 1.7]);
    return [{ ...this.bg.layer }, { scene: this.scene, camera: this.cam, focus: this.cam.userData.focus, lens: 22 * k0 }];
  }
}
const mixHex = (a, c, k) => new THREE.Color(a).lerp(new THREE.Color(c), k);
