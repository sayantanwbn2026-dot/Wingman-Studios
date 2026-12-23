/* Type as geometry: every letter is cut from Switzer's own outlines, so it
   stays razor sharp from a macro shot to a thumbnail and each glyph can be
   animated on its own. */
import * as THREE from '/node_modules/three/build/three.module.js';
import opentype from '/node_modules/opentype.js/dist/opentype.module.js';
import { flat } from './gfx.js';

const fonts = {}, cache = new Map();
export async function loadFonts() {
  await Promise.all([300, 400, 500, 600, 700, 800, 200, 100, 900].map(async (w) => { fonts[w] = opentype.parse(await (await fetch(`/fonts/switzer-${w}.ttf`)).arrayBuffer()); }));
}
export function outline(w, ch) {
  const g = fonts[w].charToGlyph(ch), sp = new THREE.ShapePath();
  for (const c of g.path.commands) {
    if (c.type === 'M') sp.moveTo(c.x, c.y); else if (c.type === 'L') sp.lineTo(c.x, c.y);
    else if (c.type === 'Q') sp.quadraticCurveTo(c.x1, c.y1, c.x, c.y); else if (c.type === 'C') sp.bezierCurveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
  }
  return sp;
}
function geo(w, ch) {
  const k = w + ch; if (cache.has(k)) return cache.get(k);
  const g = new THREE.ShapeGeometry(outline(w, ch).toShapes(), 14); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g.computeBoundingBox();
  cache.set(k, g); return g;
}
/* Measure without building. Returns glyph pen positions in px. */
export function layout(str, { size = 48, weight = 500, tracking = -0.02 } = {}) {
  const f = fonts[weight], s = size / f.unitsPerEm, gl = [...str].map((c) => f.charToGlyph(c)); let x = 0; const pos = [];
  gl.forEach((g, i) => { pos.push(x); x += g.advanceWidth * s + tracking * size; if (gl[i + 1]) x += f.getKerningValue(g, gl[i + 1]) * s; });
  return { pos, width: x - tracking * size, cap: 0.68 * size, xh: 0.531 * size };
}
/* A line of text. align: 'l' | 'c' | 'r'. y is the baseline. */
export class Text extends THREE.Group {
  constructor(str, o = {}) {
    super();
    const { size = 48, weight = 500, tracking = -0.02, color = '#1c1b19', align = 'l', merged = false, order = 0 } = o;
    Object.assign(this, { str, size, weight, tracking }); const L = layout(str, o); this.w = L.width; this.cap = L.cap; this.xh = L.xh; this.pos = L.pos;
    this.off = align === 'c' ? -L.width / 2 : align === 'r' ? -L.width : 0; const s = size / 1000;
    this.g = []; this.mat = flat(color); this.baseColor = this.mat.uniforms.color.value.clone();
    if (merged) {
      const pts = [], idx = []; let n = 0;
      [...str].forEach((c, i) => { if (c === ' ') return; const g = geo(weight, c), p = g.attributes.position; for (let k = 0; k < p.count; k++) pts.push(p.getX(k) * s + L.pos[i] + this.off, p.getY(k) * s, 0); for (const j of g.index.array) idx.push(j + n); n += p.count; });
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); G.setIndex(idx); const m = new THREE.Mesh(G, this.mat); m.renderOrder = order; this.add(m); this.mesh = m;
    } else [...str].forEach((c, i) => {
      const m = new THREE.Mesh(c === ' ' ? new THREE.BufferGeometry() : geo(weight, c), this.mat.clone()); m.visible = c !== ' '; m.scale.setScalar(s); m.position.x = this.x0(i); m.renderOrder = order;
      m.userData = { i, ch: c, x: this.x0(i), s }; this.g.push(m); this.add(m);
    });
  }
  x0(i) { return this.pos[i] + this.off; }
  alpha(a) { if (this.mesh) this.mat.uniforms.opacity.value = a; else for (const m of this.g) m.material.uniforms.opacity.value = a; this.visible = a > 0.002; return this; }
  color(c) { const k = c.isColor ? c : new THREE.Color(c); if (this.mesh) this.mat.uniforms.color.value.copy(k); else for (const m of this.g) m.material.uniforms.color.value.copy(k); return this; }
  /* per-glyph: fn(i, ch, mesh) → { x, y, s, r, a } offsets */
  each(fn) { for (const m of this.g) { if (m.userData.ch === ' ') continue; const o = fn(m.userData.i, m.userData.ch, m) || {}, s = o.s ?? 1, u = m.userData; m.position.set(u.x + (o.x || 0), o.y || 0, o.z || 0); m.scale.set(u.s * (o.sx ?? s), u.s * (o.sy ?? s), 1); m.rotation.z = o.r || 0; if (o.a !== undefined) { m.material.uniforms.opacity.value = o.a; m.visible = o.a > 0.002; } } return this; }
  order(n) { for (const m of this.children) m.renderOrder = n; return this; }
  /* soft: how far the top and bottom edges take to fade */
  clip(v, soft = 0) { const set = (m) => { m.uniforms.clip.value.set(...v); m.uniforms.feather.value = soft; }; if (this.mesh) set(this.mat); else for (const m of this.g) set(m.material); return this; }
}
