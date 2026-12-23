/* The camera's shutter and lens. Each finished frame is the average of many
   moments inside its exposure (real motion blur), many points on the lens
   (real depth of field) and many sub-pixel offsets (antialiasing), summed in
   32-bit linear light. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { FPS, H } from './core.js';

const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const V = `varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (frag, uniforms, extra = {}) => { const m = new THREE.Mesh(tri, new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return { s, u: uniforms }; };
const cam = new THREE.Camera(), K = 4;

export class Film {
  constructor(renderer, w, h) {
    this.r = renderer; this.w = w; this.h = h; renderer.autoClear = false;
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, generateMipmaps: false };
    this.sub = Array.from({ length: K }, () => new THREE.WebGLRenderTarget(w, h, { ...o, samples: 4 }));
    this.acc = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.FloatType, depthBuffer: false });
    /* the glow is as wide on a 4K frame as on a small one */
    this.q = Math.max(1, Math.round(h / H)); this.b = [2, 4, 8, 16, 32].map((d) => d * this.q).map((d) => [0, 1].map(() => new THREE.WebGLRenderTarget(Math.ceil(w / d), Math.ceil(h / d), { ...o, depthBuffer: false })));
    const add = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true };
    this.sum = pass(`varying vec2 v; uniform sampler2D a,b,c,d; uniform vec4 k; vec4 ok(vec4 c){ return vec4(isnan(c.r)||isinf(c.r)?0.:c.r,isnan(c.g)||isinf(c.g)?0.:c.g,isnan(c.b)||isinf(c.b)?0.:c.b,1.); } void main(){ gl_FragColor=ok(texture2D(a,v))*k.x+ok(texture2D(b,v))*k.y+ok(texture2D(c,v))*k.z+ok(texture2D(d,v))*k.w; }`, { a: { value: this.sub[0].texture }, b: { value: this.sub[1].texture }, c: { value: this.sub[2].texture }, d: { value: this.sub[3].texture }, k: { value: new THREE.Vector4() } }, add);
    this.down = pass(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 s=vec3(0.); for(int i=-1;i<=1;i+=2) for(int j=-1;j<=1;j+=2) s+=texture2D(t,v+vec2(i,j)*px).rgb*.25; if(th>0.){ float l=max(s.r,max(s.g,s.b)); s*=smoothstep(th,th*2.2,l); } gl_FragColor=vec4(s,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.blur = pass(`varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=texture2D(t,v).rgb*.2270270270; s+=(texture2D(t,v+d*1.3846153846).rgb+texture2D(t,v-d*1.3846153846).rgb)*.3162162162; s+=(texture2D(t,v+d*3.2307692308).rgb+texture2D(t,v-d*3.2307692308).rgb)*.0702702703; gl_FragColor=vec4(s,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.out = pass(`varying vec2 v; uniform sampler2D t,b0,b1,b2,b3,b4; uniform float bloom,vig,grain,seed,expo,tone; uniform vec2 res;
      vec3 oetf(vec3 c){ c=clamp(c,0.,1.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      vec3 film(vec3 x){ vec3 y=max(vec3(0.),x); return (y*(2.51*y+.03))/(y*(2.43*y+.59)+.14); }
      void main(){ vec3 c=texture2D(t,v).rgb; if(bloom>0.) c+=bloom*(texture2D(b0,v).rgb*.30+texture2D(b1,v).rgb*.26+texture2D(b2,v).rgb*.20+texture2D(b3,v).rgb*.14+texture2D(b4,v).rgb*.10);
        c*=expo; vec2 q=(v-.5)*vec2(res.x/res.y,1.); c*=1.-vig*smoothstep(.35,1.15,length(q)); if(tone>0.) c=mix(c,film(c*.92),tone);
        vec3 s=oetf(c); vec2 p=floor(v*res); float n=h(p+seed*vec2(37.1,17.7))+h(p.yx+seed*vec2(11.3,91.7)+5.3)-1.; gl_FragColor=vec4(s+n*grain/255.,1.); }`,
      { t: { value: this.acc.texture }, b0: { value: this.b[0][0].texture }, b1: { value: this.b[1][0].texture }, b2: { value: this.b[2][0].texture }, b3: { value: this.b[3][0].texture }, b4: { value: this.b[4][0].texture }, bloom: { value: 0 }, vig: { value: 0 }, grain: { value: 1 }, seed: { value: 0 }, expo: { value: 1 }, tone: { value: 0 }, res: { value: new THREE.Vector2(w, h) } });
  }
  go(p, target) { this.r.setRenderTarget(target); this.r.render(p.s, cam); }
  /* How far does anything travel on screen while the shutter is open? */
  travel(t, world, shutter = 0.5) {
    const P = [], q = new THREE.Vector4(), m = new THREE.Matrix4(), W2 = this.w / 2, H2 = this.h / 2; let far = 0;
    [0, 1].forEach((e) => { const L = world(t + (shutter / FPS) * e); let n = 0; L.forEach((l) => { l.camera.aspect = this.w / this.h; l.camera.updateProjectionMatrix(); l.camera.updateMatrixWorld(); l.scene.updateMatrixWorld(); const pv = m.multiplyMatrices(l.camera.projectionMatrix, l.camera.matrixWorldInverse).clone();
      const walk = (o, vis) => { vis = vis && o.visible; if (o.isMesh && !o.isInstancedMesh) { const k = o.uuid; let bx; const u = o.material.uniforms; if (u && u.size && u.pad?.value?.isVector4) { const s = u.size.value; bx = [-s.x / 2, -s.y / 2, s.x / 2, s.y / 2]; } else if (u && u.box) { const s = u.box.value; bx = [s.x, s.y, s.z, s.w]; } else { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox; bx = s && isFinite(s.min.x) ? [s.min.x, s.min.y, s.max.x, s.max.y] : null; }
          if (bx) { const pv2 = new THREE.Matrix4().multiplyMatrices(pv, o.matrixWorld), pts = [[0, 1], [2, 1], [0, 3], [2, 3]].map(([a, c]) => { q.set(bx[a], bx[c], 0, 1).applyMatrix4(pv2); return [q.x / q.w * W2, q.y / q.w * H2, q.w]; }); if (e === 0) P[k] = vis ? pts : null; else if (vis && P[k]) { const A = P[k], xs = [...A, ...pts].map((p) => p[0]), ys = [...A, ...pts].map((p) => p[1]); if (Math.min(...xs) < W2 && Math.max(...xs) > -W2 && Math.min(...ys) < H2 && Math.max(...ys) > -H2) pts.forEach((p, i) => { if (p[2] > 0 && A[i][2] > 0) far = Math.max(far, Math.min(400, Math.hypot(p[0] - A[i][0], p[1] - A[i][1]))); }); } } } o.children.forEach((c) => walk(c, vis)); }; walk(l.scene, true); }); }); return far;
  }
  /* world(t) → list of { scene, camera, focus, lens, bg } to draw in order */
  frame(t, world, { N = 16, shutter = 0.5, look = () => ({}), seed = 0 } = {}) {
    const r = this.r, a1 = 0.7548776662466927, a2 = 0.5698402909980532, a3 = 0.8191725133961645, a4 = 0.6710436067037893, fr = (x) => x - Math.floor(x);
    r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear(true, false, false);
    let q = 0; const flush = () => { if (!q) return; const k = this.sum.u.k.value; k.set(q > 0 ? 1 / N : 0, q > 1 ? 1 / N : 0, q > 2 ? 1 / N : 0, q > 3 ? 1 / N : 0); this.go(this.sum, this.acc); q = 0; };
    for (let i = 0; i < N; i++) {
      const ts = t + (shutter / FPS) * ((i + 0.5) / N), jx = fr(0.5 + i * a1) - 0.5, jy = fr(0.5 + i * a2) - 0.5, rr = Math.sqrt(fr(0.5 + i * a3)), th = fr(0.5 + i * a4) * Math.PI * 2;
      const layers = world(ts); r.setRenderTarget(this.sub[q]); r.setClearColor(layers[0].bg ?? 0x000000, 1); r.clear(true, true, false);
      layers.forEach((L, j) => {
        const c = L.camera; c.aspect = this.w / this.h; c.updateProjectionMatrix(); const e = c.projectionMatrix.elements;
        const dx = (L.lens || 0) * rr * Math.cos(th), dy = (L.lens || 0) * rr * Math.sin(th), f = L.focus || 1000;
        e[8] += (2 * jx) / this.w - (e[0] * dx) / f; e[9] += (2 * jy) / this.h - (e[5] * dy) / f; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
        const p = c.position.clone(); if (dx || dy) { c.translateX(dx); c.translateY(dy); } c.updateMatrixWorld();
        if (j) r.clear(false, true, false); r.render(L.scene, c); c.position.copy(p);
      });
      if (++q === K) flush();
    }
    flush();
    const k = look(t), u = this.out.u; u.bloom.value = k.bloom ?? 0; u.vig.value = k.vig ?? 0; u.grain.value = k.grain ?? 1.6; u.expo.value = k.expo ?? 1; u.tone.value = k.tone ?? 0; u.seed.value = seed % 997;
    if (u.bloom.value > 0) {
      let src = this.acc; this.b.forEach(([x, y], i) => { this.down.u.t.value = src.texture; { const f = i ? 0.5 : 0.5 * this.q; this.down.u.px.value.set(f / src.width, f / src.height); } this.down.u.th.value = i ? 0 : k.threshold ?? 0.8; this.go(this.down, x); this.blur.u.t.value = x.texture; this.blur.u.d.value.set(1 / x.width, 0); this.go(this.blur, y); this.blur.u.t.value = y.texture; this.blur.u.d.value.set(0, 1 / x.height); this.go(this.blur, x); src = x; });
    }
    this.go(this.out, null);
  }
}
