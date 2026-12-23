/* Two websites, same window. One is the template everybody ships; the other
   is the one worth having. The second is alive: sky, type, peak and water
   are separate layers, and its layout answers to its width. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { RES, clamp, lerp, inv, smooth, E } from './core.js';
import { Panel, Stroke, Area, col, flat, circlePts } from './gfx.js';
import { Text, layout } from './type.js';
import { ICON, iconSet, Watch, target, paint } from './kit.js';

export const WIN = { w: 1280, h: 800, r: 20, chrome: 54 };
const P = (o) => new Panel(o);

/* ---- the template ------------------------------------------------------- */
export function templateParts(base = 0) {
  const g = new THREE.Group(), T = {}, { w, h, chrome } = WIN, top = h / 2; let o = base; const add = (m) => { m.renderOrder = o++; g.add(m); return m; };
  T.page = add(P({ w, h, fill: '#fbfbfc', x: 0, y: 0 }));
  T.bar = add(P({ w, h: chrome, fill: '#f0f0f2', y: top - chrome / 2 })); T.line = add(P({ w, h: 1.5, fill: '#e2e2e6', y: top - chrome }));
  T.dots = [0, 1, 2].map((i) => add(P({ w: 13, h: 13, r: 6.5, fill: '#cfcfd5', x: -w / 2 + 30 + i * 22, y: top - chrome / 2 })));
  T.url = add(P({ w: 430, h: 32, r: 9, fill: '#e4e4e8', y: top - chrome / 2 }));
  T.urlText = new Text('Every brand', { size: 15.5, weight: 500, tracking: 0, color: '#83838b', align: 'c', merged: true, order: o++ }); T.urlText.position.y = top - chrome / 2 - 5.3; g.add(T.urlText);
  const ny = 306;
  T.logo = add(P({ w: 30, h: 30, r: 8, fill: '#c6c6cd', x: -575, y: ny })); T.brand = add(P({ w: 78, h: 10, r: 5, fill: '#d6d6db', x: -508, y: ny }));
  T.links = [0, 1, 2, 3].map((i) => add(P({ w: 58, h: 9, r: 4.5, fill: '#dcdce1', x: -126 + i * 84, y: ny }))); T.cta = add(P({ w: 108, h: 36, r: 10, fill: '#cbcbd1', x: 536, y: ny }));
  T.head = new Text('Same.', { size: 262, weight: 600, tracking: -0.05, color: '#4e4e56', align: 'c', order: o++ }); T.head.position.y = 84; g.add(T.head);
  T.bars = [[520, 24], [400, 2]].map(([bw, y]) => add(P({ w: bw, h: 12, r: 6, fill: '#dadadf', y }))); T.btn = add(P({ w: 156, h: 46, r: 12, fill: '#bdbdc5', y: -48 }));
  T.cards = [-1, 0, 1].map((i) => {
    const c = new THREE.Group(); c.position.set(i * 398, -240, 0); const q = (m) => { m.renderOrder = o++; c.add(m); return m; };
    q(P({ w: 376, h: 268, r: 16, fill: '#efeff2' })); q(P({ w: 344, h: 160, r: 10, fill: '#e1e1e6', y: 38 }));
    const s = new Area({ color: '#cbcbd2', order: o++ }); s.shape([[-70, -26], [-22, 34], [4, 6], [26, 28], [70, -26]]); s.position.y = 26; c.add(s); q(P({ w: 24, h: 24, r: 12, fill: '#cbcbd2', x: 40, y: 78 }));
    q(P({ w: 190, h: 11, r: 5.5, fill: '#d4d4da', x: -77, y: -68 })); q(P({ w: 262, h: 9, r: 4.5, fill: '#dfdfe4', x: -41, y: -94 })); g.add(c); return c;
  });
  T.group = g; return T;
}
export function templateTexture(renderer, S = 1 + RES.k) {
  const { w, h } = WIN, T = templateParts(), s = new THREE.Scene(); s.add(T.group);
  const c = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, -10, 10);
  const big = new THREE.WebGLRenderTarget(w * S, h * S, { type: THREE.HalfFloatType, samples: 4, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, depthBuffer: false });
  const a = renderer.autoClear; renderer.autoClear = true; renderer.setRenderTarget(big); renderer.render(s, c); renderer.setRenderTarget(null); renderer.autoClear = a; return big.texture;
}

/* ---- the brand mark for "yours": two leaves, a stem and a rising sun ---- */
export function markShapes() {
  const q = (cx, cy, r, a0, a1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const R = 100, l = [...q(-R, 0, R, 0, Math.PI / 2), ...[[-R, R]], ...q(0, R, R, Math.PI, Math.PI * 1.5)], r = l.map(([x, y]) => [-x, y]);
  return { left: l, right: r, sun: { x: 0, y: 128, r: 44 } };
}
export class Mark extends THREE.Group {
  constructor({ leaf = '#ffffff', leaf2, sun = '#f3bf93', order = 0 } = {}) {
    super(); const m = markShapes(); this.l = new Area({ color: leaf, order }).shape(m.left); this.r = new Area({ color: leaf2 || leaf, order }).shape(m.right); this.s = new Panel({ w: m.sun.r * 2, h: m.sun.r * 2, r: m.sun.r, fill: sun, x: m.sun.x, y: m.sun.y, order }); this.add(this.l, this.r, this.s);
  }
  set({ a, leaf, leaf2, sun, order }) { if (a !== undefined) { this.l.set({ a }); this.r.set({ a }); this.s.set({ a }); } if (leaf) { this.l.set({ color: leaf }); this.r.set({ color: leaf2 || leaf }); } if (sun) this.s.set({ fill: sun }); if (order !== undefined) [this.l, this.r, this.s].forEach((x) => (x.renderOrder = order)); return this; }
}

/* ---- yours -------------------------------------------------------------- */
const bp = (w, d, t, p) => (w >= 834 ? lerp(t, d, inv(834, 1280, w)) : lerp(p, t, inv(390, 834, w)));
export class Yours {
  constructor(renderer, tex, { S = 1.6 * RES.k, maxW = 1280, maxH = 830 } = {}) {
    Object.assign(this, { r: renderer, S }); this.rt = target(maxW * S, maxH * S); this.watch = new Watch(12);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10); const s = (this.scene = new THREE.Scene()); let o = 0; const add = (m) => { m.renderOrder = o++; s.add(m); return m; };
    this.sky = add(P({ w: 100, h: 100, map: tex.sky })); this.sun = add(P({ w: 1, h: 1, fill: null }));
    this.word = new Text('Yours.', { size: 300, weight: 600, tracking: -0.052, color: '#fffaf3', align: 'c', order: o++ }); s.add(this.word);
    this.echo = new Text('Yours.', { size: 300, weight: 600, tracking: -0.052, color: '#ffe7d2', align: 'c', order: o++ }); s.add(this.echo);
    this.peak = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { m: { value: tex.peak }, k: { value: tex.matte }, uvx: { value: new THREE.Vector4(1, 1, 0, 0) } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D m,k; void main(){ float a=texture2D(k,v).r; gl_FragColor=vec4(texture2D(m,v).rgb*a,a); }' })));
    this.shade = add(new Area({ color: '#0e1416', a: 0.0 })); this.shadeTop = add(new Area({ color: '#0e1416', a: 0.0 }));
    this.bar = add(P({ w: 100, h: 54, fill: '#f7f5f1' })); this.dots = ['#c98a5e', '#e3b98f', '#8e9a8b'].map((c) => add(P({ w: 13, h: 13, r: 6.5, fill: c }))); this.url = add(P({ w: 430, h: 32, r: 9, fill: '#e9e5dd' }));
    this.urlText = new Text('Yours', { size: 15.5, weight: 600, tracking: 0, color: '#2a2926', align: 'c', merged: true, order: o++ }); s.add(this.urlText);
    this.mark = new Mark({ leaf: '#ffffff', sun: '#ffd7b0', order: o++ }); s.add(this.mark); this.name = new Text('yours', { size: 27, weight: 600, tracking: -0.03, color: '#ffffff', merged: true, order: o++ }); s.add(this.name);
    this.links = ['Collection', 'Journal', 'About'].map((x) => { const t = new Text(x, { size: 17, weight: 500, tracking: -0.005, color: '#ffffff', align: 'c', merged: true, order: o++ }); s.add(t); return t; });
    this.cta = add(P({ w: 118, h: 42, r: 21, fill: '#fffaf3' })); this.ctaText = new Text('Visit', { size: 16.5, weight: 600, tracking: 0, color: '#1c1b19', align: 'c', merged: true, order: o++ }); s.add(this.ctaText);
    this.menu = [0, 1].map(() => add(P({ w: 24, h: 2.6, r: 1.3, fill: '#ffffff' })));
    this.lead = ['Made for the ones', 'who go first.'].map((x) => { const t = new Text(x, { size: 34, weight: 500, tracking: -0.03, color: '#ffffff', merged: true, order: o++ }); s.add(t); return t; });
    this.go = add(P({ w: 196, h: 58, r: 29, fill: '#fffaf3' })); this.goText = new Text('Explore', { size: 20, weight: 600, tracking: -0.01, color: '#1c1b19', merged: true, order: o++ }); s.add(this.goText); this.goIcon = ICON.right('#1c1b19', 2.2); iconSet(this.goIcon, { order: o++ }); s.add(this.goIcon);
    /* second screen: what's under the fold on a phone */
    this.sheet = add(P({ w: 390, h: 900, r: 34, fill: '#f7f5f1' })); this.sheetHead = new Text('New this week', { size: 25, weight: 600, tracking: -0.03, color: '#1c1b19', merged: true, order: o++ }); s.add(this.sheetHead);
    this.tiles = [tex.fog, tex.stone].map((m) => add(P({ w: 160, h: 200, r: 18, map: m, uv: [0.45, 1, 0.25, 0] }))); this.tileText = ['The coast', 'The stone'].map((x) => { const t = new Text(x, { size: 16.5, weight: 600, tracking: -0.01, color: '#1c1b19', merged: true, order: o++ }); s.add(t); return t; }); this.tileSub = ['From dawn', 'From noon'].map((x) => { const t = new Text(x, { size: 14.5, weight: 500, tracking: 0, color: '#8a867e', merged: true, order: o++ }); s.add(t); return t; });
  }
  /* px, py: −1…1 parallax. scroll: px. chrome: 1 browser → 0 phone. */
  draw({ w = 1280, h = 800, px = 0, py = 0, chrome = 1, scroll = 0, zoom = 1, wordK = null, ui = 1, seen = 1.6 * RES.k } = {}) {
    const ch = WIN.chrome * chrome, top = h / 2 - ch, bot = -h / 2, hh = top - bot, cy = (top + bot) / 2 + scroll * 0.55, ph = 1 - inv(390, 834, w);
    const k = Math.max(w / 1536, hh / 864) * 1.035 * zoom, iw = 1536 * k, ih = 864 * k, ox = clamp(-px * 9, -(iw - w) / 2, (iw - w) / 2);
    this.sky.set({ w: iw * 1.012, h: ih * 1.012, x: ox * 0.4, y: cy - py * 1.5 }); this.peak.scale.set(iw, ih, 1); this.peak.position.set(ox, cy - py * 3, 0);
    const yPeak = cy + (432 - 212) * k - py * 3, yWat = cy + (432 - 466) * k - py * 3, size = bp(w, 262, 220, 128), sc = size / 300, base = yPeak - 0.405 * 0.531 * size + 0.02 * size;
    this.word.scale.setScalar(sc); this.word.position.set(ox * 0.62 + 2, base, 0); this.echo.scale.set(sc, -sc, 1); this.echo.position.set(ox * 0.62 + 2, 2 * yWat - base, 0);
    const wet = [-1e9, -1e9, 1e9, 1e9]; this.word.clip(wordK ? [-1e9, yWat, 1e9, 1e9] : wet); this.echo.clip(wordK ? [-1e9, -1e9, 1e9, yWat] : wet);
    if (wordK) { this.word.each(wordK); this.echo.each((i, c, m) => { const o = wordK(i, c, m) || {}; return { ...o, a: (o.a ?? 1) * 0.2 }; }); } else { this.word.each(() => ({ a: 1 })); this.echo.each(() => ({ a: 0.2 })); }
    this.shade.under([[-w / 2, bot + 250], [w / 2, bot + 250]], bot).set({ a: 0 });
    const cb = top + ch / 2; this.bar.set({ w: w + 4, h: Math.max(0.01, WIN.chrome), y: top + WIN.chrome / 2, a: chrome }); this.dots.forEach((d, i) => d.set({ x: -w / 2 + 30 + i * 22, y: top + WIN.chrome / 2, a: chrome })); this.url.set({ w: Math.min(430, w * 0.42), y: top + WIN.chrome / 2, a: chrome }); this.urlText.position.y = top + WIN.chrome / 2 - 5.3; this.urlText.alpha(chrome * ui);
    const ny = top - bp(w, 38, 38, 66) + scroll, m = bp(w, 48, 40, 26), s0 = 0.165; this.mark.scale.setScalar(s0); this.mark.position.set(-w / 2 + m + 16, ny - 13, 0); this.name.position.set(-w / 2 + m + 44, ny - 8.5, 0); this.mark.set({ a: ui }); this.name.alpha(ui);
    const la = smooth(700, 900, w) * ui; this.links.forEach((t, i) => { t.position.set(w / 2 - m - 118 - 58 - (2 - i) * 112, ny - 6, 0); t.alpha(la); }); const ca = smooth(560, 760, w) * ui; this.cta.set({ x: w / 2 - m - 59, y: ny, a: ca }); this.ctaText.position.set(w / 2 - m - 59, ny - 5.7, 0); this.ctaText.alpha(ca); this.menu.forEach((q, i) => q.set({ x: w / 2 - m - 12, y: ny + (i ? -4.4 : 4.4), a: (1 - ca) * ui }));
    const ls = bp(w, 1, 0.94, 0.86), ly = bot + 84 + 58 * smooth(834, 660, w) + scroll; this.lead.forEach((t, i) => { t.scale.setScalar(ls); t.position.set(-w / 2 + m, ly - i * 39 * ls, 0); t.alpha(ui); });
    const gw = bp(w, 184, 184, w - 52), gx = lerp(w / 2 - m - gw / 2, 0, ph), gy = lerp(bot + 66, bot + 58, ph) + scroll; this.go.set({ w: gw, h: 56, r: 28, x: gx, y: gy, a: ui }); this.goText.position.set(gx - 56, gy - 7, 0); this.goText.alpha(ui); this.goIcon.position.set(gx + 52, gy, 0); this.goIcon.scale.setScalar(1.05); iconSet(this.goIcon, { a: ui });
    const sa = scroll > 0.5 ? 1 : 0, sy = bot + scroll - 450 + 16; this.sheet.set({ w: w + 2, x: 0, y: sy, a: sa }); this.sheetHead.position.set(-w / 2 + 26, sy + 450 - 52, 0); this.sheetHead.alpha(sa); this.tiles.forEach((q, i) => { const tw = (w - 66) / 2; q.set({ w: tw, h: 214, x: (i ? 1 : -1) * (tw / 2 + 7), y: sy + 450 - 192, a: sa }); this.tileText[i].position.set((i ? 7 : -tw - 7) + 4, sy + 450 - 328, 0); this.tileText[i].alpha(sa); this.tileSub[i].position.set((i ? 7 : -tw - 7) + 4, sy + 450 - 349, 0); this.tileSub[i].alpha(sa); });
    const c = this.cam; c.left = -w / 2; c.right = w / 2; c.top = h / 2; c.bottom = -h / 2; c.updateProjectionMatrix();
    this.uv = paint(this.r, this.rt, this.scene, c, w, h, Math.min(this.S, seen), this.watch); return this;
  }
  get tex() { return this.rt.texture; }
}

/* ---- the wall ------------------------------------------------------------
   Hundreds of the same page. Each one is dealt from the page one step nearer
   the middle, so the wall grows outwards like a hand of cards. */
export class Wall extends THREE.Mesh {
  constructor(map, { nx = 37, ny = 33, px = 1400, py = 910 } = {}) {
    const g = new THREE.InstancedBufferGeometry(); const p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
    /* outermost first, so a page always comes out from underneath its neighbour */
    const all = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i - (nx - 1) / 2, y = j - (ny - 1) / 2; all.push([x, y, Math.max(Math.abs(x), Math.abs(y))]); } all.sort((a, c) => c[2] - a[2] || Math.hypot(c[0], c[1]) - Math.hypot(a[0], a[1]));
    const ij = all.flatMap(([x, y]) => [x, y]); g.setAttribute('ij', new THREE.InstancedBufferAttribute(new Float32Array(ij), 2)); g.instanceCount = nx * ny;
    const u = { size: { value: new THREE.Vector2(WIN.w, WIN.h) }, step_: { value: new THREE.Vector2(px, py) }, pad: { value: 200 }, radius: { value: WIN.r }, map: { value: map }, deal: { value: new THREE.Vector2(99, 99) }, off_: { value: -1 }, lit: { value: new THREE.Vector2(0, 0) }, litK: { value: 0 }, opacity: { value: 1 }, fade: { value: new THREE.Vector2(1e9, 1e9) }, oth: { value: 1 }, dimC: { value: col('#19191a') } };
    super(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u,
      vertexShader: `attribute vec2 ij; uniform vec2 size, step_, lit, deal; uniform float pad; varying vec2 vP, vU, vS; varying float vL, vR, vA;
        float ease(float x){ x=clamp(x,0.,1.); float y=1.-x; return x<=0.?0.:mix(x*x*(3.-2.*x),1.-y*y*y*y,.72); }
        void main(){ vec2 p=position.xy*(size+2.*pad); vU=p/size+.5; vP=p; float r=length(ij), ring=max(abs(ij.x),abs(ij.y)); vR=r; float isL=1.-step(.5,length(ij-lit)); vL=isL;
          vec2 a=abs(ij); vec2 par=ij-sign(ij)*step(ring-.5,a); float an=ring<.5?0.:fract(atan(ij.y,ij.x)/6.2831853+1.); float x=1.;
          if(ring>.5) x=ring<1.5 ? (deal.x-.06-.03*mod(ij.x+ij.y*3.+4.,8.))/.68 : (deal.y-.12-.052*(ring-2.)-.10*an)/.62;
          float k=ease(x); vA=ring<.5?1.:x<=0.?0.:.001+smoothstep(0.,.45,x); vec2 at=mix(par,ij,k)*step_; gl_Position=projectionMatrix*modelViewMatrix*vec4(p+at,0.,1.); if(vA<=0.) gl_Position=vec4(2.,2.,2.,1.); vS=gl_Position.xy/gl_Position.w; }`,
      fragmentShader: `varying vec2 vP, vU, vS; varying float vL, vR, vA; uniform vec2 size, fade; uniform float radius, off_, litK, opacity, oth; uniform vec3 dimC; uniform sampler2D map; float sd(vec2 p, vec2 h, float r){ vec2 q=abs(p)-h+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; } float cdf(float x){ return .5*(1.+sign(x)*sqrt(1.-exp(-.6366*x*x))); }
        void main(){ vec2 h=.5*size; float d=sd(vP,h,radius), w=max(fwidth(d),1e-4), a=clamp(.5-d/w,0.,1.); vec3 c=vec3(0.); if(a>0.) c=texture2D(map,clamp(vU,0.,1.)).rgb;
          /* the lights go out from the middle, and the pages behind the words disappear completely */
          float dark=1.-exp(-max(0.,off_-.011*vR)/.05), k=dark*(1.-vL*litK); float room=smoothstep(.62,1.25,length(vS*vec2(.6,1.05))); c=mix(c,c*dimC*1.9,k);
          float s0=.09*cdf(-sd(vP+vec2(0.,18.),h,radius+9.)/26.), s1=.17*cdf(-sd(vP+vec2(0.,60.),h,radius+24.)/74.); float s=(1.-pow((1.-s0)*(1.-s1),2.2))*(1.-a)*(1.-k)*min(vA,1.); float f=1.-smoothstep(fade.x,fade.y,vR); float o=opacity*f*mix(oth,1.,vL)*mix(1.,room,k); gl_FragColor=vec4(c*a,a+(1.-a)*s)*o; }` }));
    this.u = u; this.frustumCulled = false; this.px = px; this.py = py;
  }
}
