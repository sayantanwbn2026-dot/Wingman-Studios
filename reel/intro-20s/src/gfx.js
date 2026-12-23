/* Drawing kit. Everything is linear-light and premultiplied, so sub-frames
   can be averaged into physically correct motion blur. Shadow opacities are
   given the way CSS means them and converted. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { clamp, lerp, TAU } from './core.js';

const NOCLIP = () => new THREE.Vector4(-1e9, -1e9, 1e9, 1e9);
const BASE = { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
export const col = (c) => (c.isColor ? c.clone() : new THREE.Color(c));
const VW = `varying vec2 vW; varying vec2 vP;`;
const CLIP = `uniform vec4 clip; void doClip(){ if(vW.x<clip.x||vW.y<clip.y||vW.x>clip.z||vW.y>clip.w) discard; }`;

const flatV = `${VW} void main(){ vP=position.xy; vec4 w=modelMatrix*vec4(position,1.); vW=w.xy; gl_Position=projectionMatrix*viewMatrix*w; }`;
const flatF = `${VW} ${CLIP} uniform vec3 color; uniform vec3 color2; uniform vec2 gradY; uniform float opacity; uniform float feather;
void main(){ doClip(); vec3 c=color; if(gradY.y!=gradY.x) c=mix(color,color2,smoothstep(gradY.x,gradY.y,vW.y));
  float a=opacity; if(feather>0.) a*=smoothstep(clip.y,clip.y+feather,vW.y)*(1.-smoothstep(clip.w-feather,clip.w,vW.y)); gl_FragColor=vec4(c*a,a); }`;
export function flat(c = '#000', opacity = 1) {
  return new THREE.ShaderMaterial({ ...BASE, vertexShader: flatV, fragmentShader: flatF, uniforms: { color: { value: col(c) }, color2: { value: col(c) }, gradY: { value: new THREE.Vector2(0, 0) }, opacity: { value: opacity }, feather: { value: 0 }, clip: { value: NOCLIP() } } });
}

const unit = new THREE.PlaneGeometry(1, 1); unit.deleteAttribute('normal');
const SD = `float sdRR(vec2 p, vec2 h, float r, float n){ r=min(r,min(h.x,h.y)); vec2 q=abs(p)-h+r; vec2 m=max(q,0.); 
#ifdef SQUIRCLE
float l=pow(pow(m.x,n)+pow(m.y,n),1./n);
#else
float l=length(m);
#endif
return min(max(q.x,q.y),0.)+l-r; }
float cdf(float x){ return .5*(1.+sign(x)*sqrt(1.-exp(-.6366*x*x))); }`;
const panelV = `uniform vec2 size; uniform vec4 pad; ${VW} varying vec2 vU; void main(){ vec2 lo=-.5*size-pad.xy, hi=.5*size+pad.zw; vec2 p=mix(lo,hi,uv); vP=p; vU=p/size+.5; vec4 w=modelMatrix*vec4(p,0.,1.); vW=w.xy; gl_Position=projectionMatrix*viewMatrix*w; }`;
const panelF = `${VW} varying vec2 vU; ${CLIP} ${SD}
uniform vec2 size; uniform float radius, corner, opacity, fillA, mapA, borderW, shadowK, hi; uniform vec3 c0,c1,borderC,shadowC; uniform float borderA; uniform sampler2D map; uniform vec4 uvx; uniform vec4 sh0,sh1,sh2;
float shade(vec4 s, vec2 h){ if(s.w<=0.) return 0.; float d=sdRR(vP-s.xy,h,radius+s.z*.35,2.); float a=s.w*cdf(-d/max(s.z,.5)); return 1.-pow(1.-a,2.2); }
void main(){ doClip(); vec2 h=.5*size; float d=sdRR(vP,h,radius,corner); float w=max(fwidth(d),1e-4); float in_=clamp(.5-d/w,0.,1.);
  vec3 c=mix(c1,c0,clamp(vU.y,0.,1.)); float fa=fillA; 
#ifdef MAP
if(mapA>0.){ vec4 t=texture2D(map,vU*uvx.xy+uvx.zw); c=mix(c,t.rgb,mapA*t.a); fa=max(fa,mapA*t.a); }
#endif
  if(hi>0.){ float e=clamp(1.+d/1.6,0.,1.)*step(-1.6,d)*smoothstep(.35,1.,vU.y); c+=hi*e; }
#ifdef BORDER
  if(borderW>0.){ float bi=clamp(.5+(d+borderW)/w,0.,1.)*borderA; c=mix(c*fa,borderC,bi)/max(fa+(1.-fa)*bi,1e-4); fa=fa+(1.-fa)*bi; }
#endif
  float a=in_*fa; float s=0.;
#ifdef SHADOW
  if(shadowK>0.){ float k0=shade(sh0,h),k1=shade(sh1,h),k2=shade(sh2,h); s=1.-(1.-k0*shadowK)*(1.-k1*shadowK)*(1.-k2*shadowK); s*=1.-in_*step(.001,fillA+mapA); }
#endif
  float A=a+(1.-a)*s; vec3 o=c*a+shadowC*(1.-a)*s; gl_FragColor=vec4(o,A)*opacity; }`;
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;

/* A rounded rectangle with up to three soft shadows, border, gradient, image. */
export class Panel extends THREE.Mesh {
  constructor(o = {}) {
    const u = { size: { value: new THREE.Vector2(100, 100) }, pad: { value: new THREE.Vector4() }, radius: { value: 0 }, corner: { value: 2 }, opacity: { value: 1 }, fillA: { value: 1 }, mapA: { value: 0 }, borderW: { value: 0 }, borderA: { value: 1 }, shadowK: { value: 0 }, hi: { value: 0 }, c0: { value: col('#fff') }, c1: { value: col('#fff') }, borderC: { value: col('#000') }, shadowC: { value: col('#000') }, map: { value: white }, uvx: { value: new THREE.Vector4(1, 1, 0, 0) }, sh0: { value: new THREE.Vector4() }, sh1: { value: new THREE.Vector4() }, sh2: { value: new THREE.Vector4() }, clip: { value: NOCLIP() } };
    super(unit, new THREE.ShaderMaterial({ ...BASE, vertexShader: panelV, fragmentShader: panelF, uniforms: u })); this.u = u; this.frustumCulled = false; this.set(o);
  }
  set(o) {
    const u = this.u;
    if (o.w !== undefined || o.h !== undefined) u.size.value.set(Math.max(0.01, o.w ?? u.size.value.x), Math.max(0.01, o.h ?? u.size.value.y));
    if (o.r !== undefined) u.radius.value = Math.max(0, o.r); if (o.corner !== undefined) u.corner.value = o.corner;
    if (o.fill !== undefined) { if (o.fill === null) u.fillA.value = 0; else if (Array.isArray(o.fill)) { u.c0.value.copy(col(o.fill[0])); u.c1.value.copy(col(o.fill[1])); } else { const c = col(o.fill); u.c0.value.copy(c); u.c1.value.copy(c); } }
    if (o.fillA !== undefined) u.fillA.value = o.fillA;
    if (o.map !== undefined) { u.map.value = o.map || white; u.mapA.value = o.map ? 1 : 0; } if (o.mapA !== undefined) u.mapA.value = o.mapA;
    if (o.uv !== undefined) u.uvx.value.set(...o.uv);
    if (o.border !== undefined) { const [bw, bc, ba = 1] = o.border || [0, '#000', 0]; u.borderW.value = bw; u.borderC.value.copy(col(bc)); u.borderA.value = ba; }
    if (o.shadow !== undefined) { const s = o.shadow || []; let l = 0, bt = 0, rr = 0, t = 0; ['sh0', 'sh1', 'sh2'].forEach((k, i) => { const q = s[i]; if (!q) return u[k].value.set(0, 0, 1, 0); const [y, sig, a, x = 0] = q; u[k].value.set(x, -y, sig, a); const e = sig * 2.7; l = Math.max(l, e - x); rr = Math.max(rr, e + x); bt = Math.max(bt, e + y); t = Math.max(t, e - y); }); u.pad.value.set(Math.max(2, l), Math.max(2, bt), Math.max(2, rr), Math.max(2, t)); u.shadowK.value = s.length ? 1 : 0; }
    if (o.shadowK !== undefined) u.shadowK.value = o.shadowK; if (o.shadowC !== undefined) u.shadowC.value.copy(col(o.shadowC)); if (o.hi !== undefined) u.hi.value = o.hi;
    if (o.a !== undefined) { u.opacity.value = o.a; this.visible = o.a > 0.002; }
    if (o.x !== undefined) this.position.x = o.x; if (o.y !== undefined) this.position.y = o.y; if (o.z !== undefined) this.position.z = o.z; if (o.s !== undefined) this.scale.setScalar(Math.max(1e-4, o.s)); if (o.rot !== undefined) this.rotation.z = o.rot;
    if (o.order !== undefined) this.renderOrder = o.order; if (o.clip !== undefined) o.clip ? u.clip.value.set(...o.clip) : u.clip.value.copy(NOCLIP());
    if (!o.shadow && u.pad.value.x < 2) u.pad.value.set(2, 2, 2, 2);
    /* features are added as they're first used and then stay, so nothing recompiles mid-shot */
    const k = this.key | (u.corner.value > 2.01 ? 1 : 0) | (u.shadowK.value > 0 ? 2 : 0) | (u.mapA.value > 0 ? 4 : 0) | (u.borderW.value > 0 ? 8 : 0); if (k !== this.key) { this.key = k; this.material.defines = { ...(k & 1 && { SQUIRCLE: 1 }), ...(k & 2 && { SHADOW: 1 }), ...(k & 4 && { MAP: 1 }), ...(k & 8 && { BORDER: 1 }) }; this.material.needsUpdate = true; }
    return this;
  }
  get w() { return this.u.size.value.x; } get h() { return this.u.size.value.y; }
}
export const SHADOW = {
  pill: [[1, 1.5, 0.05], [8, 12, 0.06], [34, 46, 0.13]],
  card: [[1, 1.5, 0.05], [6, 10, 0.05], [22, 32, 0.09]],
  window: [[2, 3, 0.05], [18, 26, 0.09], [60, 74, 0.18]],
  lift: [[2, 3, 0.06], [22, 30, 0.12], [90, 96, 0.24]],
  cursor: [[2, 3, 0.18], [6, 9, 0.16]],
};

/* A soft light. */
const glowF = `varying vec2 vU; uniform vec3 color; uniform float opacity, power; void main(){ float r=length(vU-.5)*2.; float g=pow(max(0.,1.-r),power); gl_FragColor=vec4(color*g*opacity,g*opacity*cover); }`;
export class Glow extends THREE.Mesh {
  constructor({ w = 100, h = 100, color = '#fff', a = 1, power = 2, cover = 0, order = 0 } = {}) {
    super(unit, new THREE.ShaderMaterial({ ...BASE, vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: glowF.replace('uniform float opacity', 'uniform float cover; uniform float opacity'), uniforms: { color: { value: col(color) }, opacity: { value: a }, power: { value: power }, cover: { value: cover } } }));
    this.scale.set(w, h, 1); this.renderOrder = order;
  }
  set({ x, y, w, h, a, color }) { if (x !== undefined) this.position.x = x; if (y !== undefined) this.position.y = y; if (w !== undefined) this.scale.x = w; if (h !== undefined) this.scale.y = h; if (a !== undefined) { this.material.uniforms.opacity.value = a; this.visible = a > 0.001; } if (color !== undefined) this.material.uniforms.color.value.copy(col(color)); return this; }
}

/* Four free corners, rounded, with an outline and a soft shadow: a pointer,
   or a blade of the wing, or anything between the two. */
const polyF = `${VW} ${CLIP} uniform vec2 v[4]; uniform float round_, outline, opacity; uniform vec3 color, outC; uniform vec4 sh0,sh1; uniform float shadowK;
float cdf(float x){ return .5*(1.+sign(x)*sqrt(1.-exp(-.6366*x*x))); }
float sd(vec2 p){ float d=dot(p-v[0],p-v[0]); float s=1.; int j=3; for(int i=0;i<4;i++){ vec2 a=v[i], bb=v[j]; vec2 e=bb-a; vec2 w=p-a; vec2 q=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.); d=min(d,dot(q,q)); bvec3 c=bvec3(p.y>=a.y,p.y<bb.y,e.x*w.y>e.y*w.x); if(all(c)||all(not(c))) s=-s; j=i; } return s*sqrt(d); }
void main(){ doClip(); float d=sd(vP)-round_; float w=max(fwidth(d),1e-4); float body=clamp(.5-d/w,0.,1.), all_=clamp(.5-(d-outline)/w,0.,1.); vec3 c=mix(outC,color,body); float s=0.; if(shadowK>0.){ float a=sh0.w*cdf(-(sd(vP-sh0.xy)-round_-outline)/sh0.z), b2=sh1.w*cdf(-(sd(vP-sh1.xy)-round_-outline)/sh1.z); s=1.-pow((1.-a)*(1.-b2),2.2); s*=shadowK*(1.-all_); } float A=all_+(1.-all_)*s; gl_FragColor=vec4(c*all_,A)*opacity; }`;
const polyV = `uniform vec4 box; ${VW} void main(){ vec2 p=mix(box.xy,box.zw,uv); vP=p; vec4 w=modelMatrix*vec4(p,0.,1.); vW=w.xy; gl_Position=projectionMatrix*viewMatrix*w; }`;
export class Poly4 extends THREE.Mesh {
  constructor(o = {}) {
    const u = { v: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) }, box: { value: new THREE.Vector4() }, round_: { value: 0 }, outline: { value: 0 }, opacity: { value: 1 }, color: { value: col('#000') }, outC: { value: col('#fff') }, sh0: { value: new THREE.Vector4(0, -2, 3, 0.2) }, sh1: { value: new THREE.Vector4(0, -7, 9, 0.18) }, shadowK: { value: 0 }, clip: { value: NOCLIP() } };
    super(unit, new THREE.ShaderMaterial({ ...BASE, vertexShader: polyV, fragmentShader: polyF, uniforms: u })); this.u = u; this.frustumCulled = false; this.set(o);
  }
  set(o) {
    const u = this.u;
    if (o.round !== undefined) u.round_.value = o.round; if (o.outline !== undefined) u.outline.value = o.outline; if (o.shadowK !== undefined) u.shadowK.value = o.shadowK;
    if (o.pts) { let a = 1e9, c = 1e9, d = -1e9, e = -1e9; o.pts.forEach((p, i) => { u.v.value[i].set(p[0], p[1]); a = Math.min(a, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[0]); e = Math.max(e, p[1]); }); const m = u.round_.value + u.outline.value + (u.shadowK.value > 0 ? 34 : 3); u.box.value.set(a - m, c - m - (u.shadowK.value > 0 ? 10 : 0), d + m, e + m); }
    if (o.color !== undefined) u.color.value.copy(col(o.color)); if (o.outC !== undefined) u.outC.value.copy(col(o.outC)); if (o.a !== undefined) { u.opacity.value = o.a; this.visible = o.a > 0.002; } if (o.order !== undefined) this.renderOrder = o.order;
    if (o.x !== undefined) this.position.x = o.x; if (o.y !== undefined) this.position.y = o.y; if (o.s !== undefined) this.scale.setScalar(o.s); return this;
  }
}

/* A stroked path, rebuilt when it changes. pts: [[x,y],…] */
export class Stroke extends THREE.Mesh {
  constructor({ color = '#000', width = 3, a = 1, order = 0, caps = true, closed = false } = {}) { super(new THREE.BufferGeometry(), flat(color, a)); Object.assign(this, { width, caps, closed }); this.renderOrder = order; this.frustumCulled = false; }
  set(o) { const u = this.material.uniforms; if (o.a !== undefined) { u.opacity.value = o.a; this.visible = o.a > 0.002; } if (o.color !== undefined) u.color.value.copy(col(o.color)); if (o.width !== undefined) this.width = o.width; if (o.pts) this.path(o.pts, o.from ?? 0, o.to ?? 1); if (o.clip) u.clip.value.set(...o.clip); if (o.x !== undefined) this.position.x = o.x; if (o.y !== undefined) this.position.y = o.y; if (o.s !== undefined) this.scale.setScalar(Math.max(1e-4, o.s)); if (o.rot !== undefined) this.rotation.z = o.rot; return this; }
  path(P, from = 0, to = 1) {
    if (this.closed) P = [...P, P[0]];
    if (from > 0 || to < 1) P = trim(P, from, to);
    const pos = [], idx = [], n = P.length, h = this.width / 2; if (n < 2) { this.geometry.setIndex([]); this.geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); return; }
    const nor = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)]; let a = p, c = q; if (this.closed && from <= 0 && to >= 1) { a = i === 0 ? P[n - 2] : p; c = i === n - 1 ? P[1] : q; } const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; let k = 1; if (i > 0 && i < n - 1) { const ux = P[i][0] - P[i - 1][0], uy = P[i][1] - P[i - 1][1], ul = Math.hypot(ux, uy) || 1; const dt = Math.abs((ux * dx + uy * dy) / (ul * l)); k = 1 / Math.max(0.45, dt); } nor.push([(-dy / l) * h * k, (dx / l) * h * k]); }
    for (let i = 0; i < n; i++) { pos.push(P[i][0] + nor[i][0], P[i][1] + nor[i][1], 0, P[i][0] - nor[i][0], P[i][1] - nor[i][1], 0); if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    if (this.caps && !(this.closed && from <= 0 && to >= 1)) for (const e of [0, n - 1]) { const c0 = pos.length / 3; pos.push(P[e][0], P[e][1], 0); const s = 14; for (let i = 0; i <= s; i++) { const a = (i / s) * TAU; pos.push(P[e][0] + Math.cos(a) * h, P[e][1] + Math.sin(a) * h, 0); if (i) idx.push(c0, c0 + i, c0 + i + 1); } }
    this.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.geometry.setIndex(idx);
  }
}
export function trim(P, from, to) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = L[L.length - 1], a = clamp(from) * T, c = clamp(to) * T, o = []; if (c <= a) return [];
  const at = (s) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]; };
  o.push(at(a)); for (let i = 0; i < P.length; i++) if (L[i] > a && L[i] < c) o.push(P[i]); o.push(at(c)); return o;
}
/* Filled polygon from points (fan), for areas under a curve etc. */
export class Area extends THREE.Mesh {
  constructor({ color = '#000', a = 1, order = 0 } = {}) { super(new THREE.BufferGeometry(), flat(color, a)); this.renderOrder = order; this.frustumCulled = false; }
  under(P, y0) { const pos = [], idx = []; P.forEach((p, i) => { pos.push(p[0], p[1], 0, p[0], y0, 0); if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }); this.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.geometry.setIndex(idx); return this; }
  shape(pts, holes = []) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))); s.holes = holes.map((h) => new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1])))); this.geometry.dispose(); this.geometry = new THREE.ShapeGeometry(s); return this; }
  set(o) { const u = this.material.uniforms; if (o.a !== undefined) { u.opacity.value = o.a; this.visible = o.a > 0.002; } if (o.color !== undefined) u.color.value.copy(col(o.color)); if (o.color2 !== undefined) u.color2.value.copy(col(o.color2)); if (o.gradY) u.gradY.value.set(...o.gradY); return this; }
}
export const circlePts = (r, n = 72, cx = 0, cy = 0, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export function cubic(p0, p1, p2, p3, n = 28) { return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }); }
export function group(...kids) { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; }
