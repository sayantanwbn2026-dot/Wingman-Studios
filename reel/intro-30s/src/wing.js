/* Beats 42–48. Lights out. The three boards are still lit; they lift off the
   canvas, one per beat they slam together as three blades of one wing, and the
   sun comes up behind it. */
import * as THREE from '/node_modules/three/build/three.module.js';
import { b, RES, E, C, bez, clamp, lerp, inv, smooth, tween, spring, decay, kick, keys, rad, rng, TAU } from './core.js';
import { Stroke, col } from './gfx.js';
import { camera, aim, Backdrop, Dots, BLADES } from './kit.js';
import { Text } from './type.js';
import { ZR, RY, boardX, shot, teamIn } from './studio.js';

export const DARK = b(42), HITS = [b(44), b(45), b(46)], LOCK = b(48);
const SOAR = bez(0.45, 0, 0.15, 1);
const RECT = [[-640, 400], [640, 400], [640, -400], [-640, -400]], CEN = BLADES.map((q) => [0, 1].map((k) => q.reduce((a, p) => a + p[k], 0) / 4)), QUAD = BLADES.map((q, i) => q.map(([x, y]) => [x - CEN[i][0], y - CEN[i][1]]));

/* ---- a bevelled slab with four free corners ----------------------------- */
const NA = 7, NB = 5;
class Slab extends THREE.Mesh {
  constructor(map) {
    const ring = 4 * (NA + 1), rows = 2 * (NB + 1), nv = ring * rows + 2 * (ring + 1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('face', new THREE.BufferAttribute(new Float32Array(nv), 1)); g.setAttribute('st', new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
    const idx = []; for (let j = 0; j < rows - 1; j++) for (let i = 0; i < ring; i++) { const a = j * ring + i, c = j * ring + ((i + 1) % ring), d = a + ring, e = c + ring; idx.push(a, d, c, c, d, e); } const f0 = ring * rows, k0 = f0 + ring + 1; for (let i = 0; i < ring; i++) { idx.push(f0, f0 + 1 + i, f0 + 1 + ((i + 1) % ring)); idx.push(k0, k0 + 1 + ((i + 1) % ring), k0 + 1 + i); } g.setIndex(idx);
    const u = { map: { value: map }, uvx: { value: new THREE.Vector4(1, 1, 0, 0) }, camP: { value: new THREE.Vector3() }, tint: { value: col('#ffffff') }, glow: { value: 1 }, wipe: { value: 0 }, sweep: { value: -2 }, gain: { value: 1 }, dawn: { value: 0 }, flash: { value: 0 }, key: { value: 1 }, top: { value: new THREE.Vector3(0, 1, 100) }, bot: { value: new THREE.Vector3(0, -1, 100) }, curve: { value: 0 }, rise: { value: 0 } };
    super(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, depthTest: true, depthWrite: true, transparent: false,
      vertexShader: 'attribute float face; attribute vec2 st; varying vec3 vN, vW, vX, vY; varying vec2 vS, vO; varying float vF; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vX=normalize(modelMatrix[0].xyz); vY=normalize(modelMatrix[1].xyz); vN=mat3(modelMatrix)*normal; vS=st; vO=position.xy; vF=face; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vN, vW, vX, vY; varying vec2 vS, vO; varying float vF; float gN=0.; vec2 gA=vec2(0.,1.); uniform sampler2D map; uniform vec4 uvx; uniform vec3 camP, tint, top, bot; uniform float glow, wipe, sweep, gain, dawn, flash, key, curve, rise;
        float sq(float x){ return x*x; } float box(vec2 p, vec2 c, vec2 h, float s){ vec2 q=abs(p-c)-h; return smoothstep(s,-s,q.x)*smoothstep(s,-s,q.y); }
        float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
        /* what the metal sees: a studio sky, a bright horizon, dark ground, and one moving strip light */
        vec3 env(vec3 r){ float y=r.y; vec3 sky=mix(vec3(1.05,.62,.38)*(.25+.95*rise),vec3(.19,.26,.31)*(.7+.6*rise),smoothstep(.02,.34,y)); sky=mix(sky,vec3(1.25,1.18,1.08),smoothstep(.42,.86,y)*(.55+.45*rise)); vec3 gnd=mix(vec3(.035,.030,.028),vec3(.20,.125,.085)*(.4+rise),smoothstep(-.25,-.9,y)); vec3 c=mix(gnd,sky,smoothstep(-.05,.05,y)); c+=vec3(1.6,.92,.52)*exp(-sq((y-.035)/.045))*(.10+.9*rise)*smoothstep(-1.,.4,r.z+.4);
          float bk=smoothstep(.2,-.9,r.z); c+=vec3(1.2,.62,.32)*dawn*bk*(1.-abs(y))*1.2;
          if(r.z>.03){ vec2 p=r.xy/r.z; vec2 q=mat2(.94,-.34,.34,.94)*p; c+=vec3(1.,.94,.86)*key*(1.15*box(q,vec2(sweep,0.),vec2(.03,4.),.12)+.35*box(q,vec2(sweep-.2,0.),vec2(.01,4.),.035)); } return c; }
        void main(){ vec3 N=normalize(vN), V=normalize(vW-camP); if(vF>.5){ float dt=max(0.,top.z-dot(top.xy,vO)), db=max(0.,bot.z-dot(bot.xy,vO)); float v=(db-dt)/max(db+dt,1.); vec2 ax=normalize(top.xy-bot.xy); v=v*(.55+.45*v*v); gN=v; gA=ax; }
          if(dot(N,V)>0.) N=-N; vec2 gc=floor(vO/1.1); vec3 gr=vec3(h1(gc),h1(gc+17.3),h1(gc+41.7))-.5; if(vF>.5) N=normalize(N+curve*gN*(gA.x*vX+gA.y*vY)); N=normalize(N+gr*.0055); vec3 R=reflect(V,N); float f=pow(clamp(1.+dot(V,N),0.,1.),5.);
          vec3 m=env(R)*mix(tint,vec3(1.),f)*gain; vec3 c=m; float k=0.; if(vF>.5){ vec3 s=texture2D(map,clamp(vS,0.,1.)*uvx.xy+uvx.zw).rgb; float e=(vO.x/1280.+.5)*.9+(.5-vO.y/800.)*.1; float w=smoothstep(wipe*1.3-.15,wipe*1.3-.05,e); vec3 scr=s*glow+env(R)*.05*gain; c=mix(m,scr,w); k=exp(-sq((e-(wipe*1.3-.10))/.022))*step(.001,wipe)*step(wipe,.999); }
          c+=vec3(1.,.84,.66)*k*1.25+vec3(1.,.72,.48)*flash*(vF>.5?.04:.42); gl_FragColor=vec4(c,1.); }` }));
    this.u = u; this.frustumCulled = false; this.ring = ring; this.rows = rows;
  }
  shape(q, r, T, bw) {
    const P = this.geometry.attributes.position.array, M = this.geometry.attributes.normal.array, F = this.geometry.attributes.face.array, S = this.geometry.attributes.st.array, ring = this.ring; bw = Math.min(bw, r * 0.98, T * 0.49);
    /* inward offset lines, clockwise corners TL TR BR BL */
    const n = [], cs = []; for (let i = 0; i < 4; i++) { const a = q[i], c = q[(i + 1) % 4], l = Math.hypot(c[0] - a[0], c[1] - a[1]); n.push([-(c[1] - a[1]) / l, (c[0] - a[0]) / l]); }
    for (let i = 0; i < 4; i++) { const a = n[(i + 3) % 4], c = n[i], d = 1 + a[0] * c[0] + a[1] * c[1]; cs.push([q[i][0] - (a[0] + c[0]) / d * r, q[i][1] - (a[1] + c[1]) / d * r]); }
    const dir = []; for (let i = 0; i < 4; i++) { const a0 = Math.atan2(n[(i + 3) % 4][1], n[(i + 3) % 4][0]); let a1 = Math.atan2(n[i][1], n[i][0]); while (a1 > a0) a1 -= TAU; while (a1 < a0 - Math.PI) a1 += TAU; for (let k = 0; k <= NA; k++) { const a = lerp(a0, a1, k / NA); dir.push([Math.cos(a), Math.sin(a), i]); } }
    let v = 0; const put = (x, y, z, nx, ny, nz, f, sx = 0, sy = 0) => { P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; M[v * 3] = nx; M[v * 3 + 1] = ny; M[v * 3 + 2] = nz; F[v] = f; S[v * 2] = sx; S[v * 2 + 1] = sy; v++; };
    const row = (ins, z, ph, sg) => { const cr = r - ins, s = Math.sin(ph), c = Math.cos(ph) * sg; for (const [x, y, i] of dir) put(cs[i][0] + x * cr, cs[i][1] + y * cr, z, x * s, y * s, c, 0); };
    for (let j = 0; j <= NB; j++) { const ph = (j / NB) * Math.PI / 2; row(bw * (1 - Math.sin(ph)), T / 2 - bw * (1 - Math.cos(ph)), ph, 1); } for (let j = NB; j >= 0; j--) { const ph = (j / NB) * Math.PI / 2; row(bw * (1 - Math.sin(ph)), -T / 2 + bw * (1 - Math.cos(ph)), ph, -1); }
    const uo = (this.uvo || [0, 0]).map((v) => v * (this.uvk || 0)), cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4; for (const [z, sg, f] of [[T / 2, 1, 1], [-T / 2, -1, 0]]) { const pt = (px, py) => put(px, py, z, 0, 0, sg, f, (px + uo[0]) / 1280 + 0.5, (py + uo[1]) / 800 + 0.5); pt(cx, cy); for (const [x, y, i] of dir) pt(cs[i][0] + x * (r - bw), cs[i][1] + y * (r - bw)); }
    this.u.top.value.set(n[0][0], n[0][1], n[0][0] * q[0][0] + n[0][1] * q[0][1]); this.u.bot.value.set(n[2][0], n[2][1], n[2][0] * q[2][0] + n[2][1] * q[2][1]);
    ['position', 'normal', 'face', 'st'].forEach((k) => (this.geometry.attributes[k].needsUpdate = true)); this.geometry.boundingBox ||= new THREE.Box3(); this.geometry.boundingBox.min.set(Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), 0); this.geometry.boundingBox.max.set(Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1])), 0); return this;
  }
}
/* where each board waits before its beat (offset from its place, tilt), and how it winds up */
const WAIT = [{ p: [-70, -215, -40], r: [9, -22, 5], w: [-40, 150, 300], wr: [22, 8, 5], lead: 0.32 }, { p: [-120, -330, -1500], r: [6, -34, -3], w: [-90, -60, -160], wr: [-8, -10, 0], lead: 0.42 }, { p: [1075, -345, -1130], r: [4, -14, 3], w: [90, -60, -160], wr: [-8, 10, 0], lead: 0.42 }];
const UVO = [[-120, 40], [30, 120], [330, -60]], IN = (x) => x * x * x * (0.35 + 0.65 * x);
const skyF = `float sq(float x){ return x*x; } varying vec2 v; uniform float s, dark, hor; uniform vec3 p0, p1; void main(){ float h=v.y-hor; vec2 q=vec2((v.x-.44)*1.7778,h); vec3 pe=vec3(1.0,.47,.24), sl=vec3(.105,.165,.205), nt=vec3(.0055,.0075,.0095);
  vec3 up=mix(pe*(.05+.62*s),sl*(.10+.75*s),smoothstep(0.,.30,h)); up=mix(up,nt*(1.+2.*s),smoothstep(.16,.80,h)); vec3 dn=mix(pe*(.03+.30*s),nt*.8,smoothstep(0.,-.22,h)); vec3 c=mix(dn,up,smoothstep(-.003,.003,h)); float r=length(q*vec2(1.,1.9)); c+=vec3(1.2,.72,.42)*s*(.30*exp(-r*r/.030)+.20*exp(-r*r/.22)); c+=vec3(1.4,.95,.62)*s*.55*exp(-sq(h/.0035))*exp(-sq((v.x-.44)/.36));
  vec2 l=(v-vec2(.5,.55))*vec2(1.7778,1.); float k=pow(clamp(length(l)/1.02,0.,1.),1.7); gl_FragColor=vec4(mix(mix(p0,p1,k),c,dark),1.); }`;
export class Wing {
  constructor(ctx) {
    this.ctx = ctx; const s = (this.scene = new THREE.Scene()); this.cam = camera(30); this.bg = new Backdrop(); this.dots = new Dots(); this.dots.position.z = -240; s.add(this.dots);
    this.bg.m.material.dispose(); this.bg.m.material = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { s: { value: 0 }, dark: { value: 0 }, hor: { value: 0.3 }, p0: { value: col('#f8f6f2') }, p1: { value: col('#e9e4db') } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: skyF }); this.sky = this.bg.m.material.uniforms;
    this.team = new Text('One team.', { size: 430, weight: 600, tracking: -0.05, color: C.ink, align: 'c', order: 6 }); this.team.position.set(0, 462, 0); s.add(this.team);
    /* where the blades will go */
    this.plan = BLADES.map((q) => { const l = new Stroke({ color: '#f7cba4', width: 1.8, order: 4 }); l.userData.p = [...q, q[0]]; s.add(l); return l; });
    this.S = ['brand', 'site', 'growth'].map((k, i) => { const m = new Slab(ctx[k].tex); m.renderOrder = 10; m.uvo = UVO[i]; m.u.tint.value.set(['#d3dccb', '#f1ece3', '#f6d9bf'][i]); s.add(m); return m; });
    /* dust knocked loose by each hit */
    const R = rng(7), n = 150, pos = new Float32Array(n * 3), v = new Float32Array(n * 3), meta = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = i % 3, q = BLADES[k], u = R(), a = [q[3], q[2]], o = [lerp(a[0][0], a[1][0], u), lerp(a[0][1], a[1][1], u)]; pos.set([o[0], o[1] + 20, (R() - 0.5) * 60], i * 3); const th = R() * TAU, sp = 260 + 900 * R() * R(); v.set([Math.cos(th) * sp - 120, Math.sin(th) * sp * 0.8, (R() - 0.2) * 900], i * 3); meta.set([k, 0.35 + 0.6 * R(), 1.6 + 3.4 * R() * R()], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('vel', new THREE.BufferAttribute(v, 3)); g.setAttribute('meta', new THREE.BufferAttribute(meta, 3)); this.dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { x: { value: new THREE.Vector3() }, px: { value: 1 } }, vertexShader: 'attribute vec3 vel, meta; uniform vec3 x; uniform float px; varying float a; void main(){ float q=meta.x<.5?x.x:(meta.x<1.5?x.y:x.z); float l=clamp(q/meta.y,0.,1.); a=q<0.?0.:pow(max(0.,1.-l),1.6); vec3 p=position+vel*(1.-exp(-q*3.2))/3.2+vec3(0.,-90.*q*q,0.); vec4 e=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*e; gl_PointSize=q<0.?0.:max(1.4,meta.z*px*2015./-e.z*1.6); }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=smoothstep(1.,.2,d)*a; gl_FragColor=vec4(vec3(1.7,1.2,.8)*k,k*.4); }' })); this.dust.frustumCulled = false; this.dust.renderOrder = 20; s.add(this.dust);
  }
  update(t) {
    /* the boards as the studio left them, whatever was drawn before */
    if (this.ctx.boards !== 'wing') { const e = DARK; this.ctx.brand.update(e); this.ctx.growth.update(e); this.ctx.site.draw({ w: 1280, h: 800, chrome: 1, px: 0.3 }); this.ctx.boards = 'wing'; }
    const sun = HITS.reduce((s, h, i) => s + [0.2, 0.24, 0.2][i] * smooth(h - 0.02, h + 0.5, t), 0.06 * smooth(b(42.4), b(43.8), t)) + 0.36 * E.sine(inv(b(46.1), b(47.9), t)), D = this.cam.userData.D, dark = 1 - Math.exp(-Math.max(0, t - DARK) / 0.05), hit = Math.max(...HITS.map((h) => decay(t, h, 0.15))), done = HITS.filter((h) => t >= h).length;
    this.S.forEach((m, i) => {
      const T = HITS[i], w = WAIT[i], c = CEN[i], lift = tween(t, DARK + 0.02, 0.96, 0, 1, SOAR), dr = Math.max(0, t - DARK) * 0.62, k = IN(clamp((t - (T - w.lead)) / w.lead)), wu = E.io2(clamp((t - (T - w.lead - 0.3)) / 0.36)), rec = kick(t, T, 1, 0.34, 0.46), wob = Math.sin(dr * 1.5 + i * 2);
      const f = [c[0] + w.p[0] + w.w[0] * wu - 24 * dr, c[1] + w.p[1] + w.w[1] * wu + 14 * wob, w.p[2] + w.w[2] * wu + 40 * dr], row = [boardX(DARK, i), RY, 0], P = row.map((v, j) => lerp(lerp(v, f[j], lift), [c[0], c[1], 0][j], k)), a = w.r.map((v, j) => rad(lerp((v + w.wr[j] * wu) * lift + (j === 1 ? 3 : 2) * wob * lift, 0, k)));
      m.position.set(P[0] + 0, P[1] - rec * 3, P[2] - rec * 26); m.rotation.set(a[0] + rec * 0.018 * (i === 2 ? -1 : 1), a[1] - rec * 0.02, a[2]); const mo = E.io2(clamp((t - (T - (i ? 0.52 : 0.46))) / (i ? 0.48 : 0.44))), q = RECT.map((p, j) => [lerp(p[0], QUAD[i][j][0], mo), lerp(p[1], QUAD[i][j][1], mo)]);
      m.uvk = smooth(0.4, 1, mo); m.shape(q, lerp(26, 7, mo), lerp(4, 58, smooth(0.1, 0.9, lift)), lerp(1.8, 6.5, smooth(0.2, 1, lift))); const u = m.u; u.uvx.value.set(...[this.ctx.brand, this.ctx.site, this.ctx.growth][i].uv);
      u.glow.value = lerp(1, i ? lerp(0.42, 0.85, wu) : 0.85, i ? smooth(DARK, b(43), t) : dark); u.wipe.value = tween(t, T + 0.04, 0.66, 0, 1, E.io2); u.flash.value = decay(t, T, 0.13) * 0.8 + decay(t, LOCK - 0.02, 0.2); u.dawn.value = 0.2 * dark + 0.3 * sun; u.rise.value = sun; u.curve.value = 0.62 * mo; u.gain.value = dark * (0.95 + 0.3 * hit + 0.4 * E.sine(inv(b(46.2), LOCK, t))); u.key.value = 1;
      u.sweep.value = keys(t, [[b(42.2), -2.4], [b(43.96), 2.4, E.sine], [b(43.97), -2.4], [b(44.96), 2.4, E.sine], [b(44.97), -2.4], [b(45.96), 2.4, E.sine], [b(45.97), -2.4], [b(46.1), -2.4], [b(47.95), 2.4, E.sine]]);
    });
    /* the words stay lit for a moment, then lift away with the boards */
    const ink = this.inkC ||= [col(C.ink), col('#fbf1e4')], tc = ink[0].clone().lerp(ink[1], smooth(DARK - 0.004, DARK + 0.03, t)); this.team.visible = t < b(43.6); if (this.team.visible) { this.team.color(tc); this.team.each((i) => { const q = teamIn(t, i), o = E.in2(inv(b(42.32) + i * 0.007, b(42.62) + i * 0.007, t)); return { ...q, a: q.a * (1 - smooth(0.05, 0.95, o)), y: q.y + o * 190 }; }); }
    const cz = keys(t, [[b(42.45), Math.log(shot(DARK).z)], [b(43.9), Math.log(0.95), SOAR], [b(46), Math.log(1.03), E.lin], [LOCK, Math.log(1.1), E.lin]]), yaw = keys(t, [[DARK, 0], [b(44), -27, SOAR], [b(45.8), -21, E.lin], [LOCK, 0, E.io2]]), pit = keys(t, [[DARK, 0], [b(44), 9, SOAR], [b(45.8), 7, E.lin], [LOCK, 0, E.io2]]), sh = HITS.reduce((s, h) => s + kick(t, h, 1, 0.28, 0.42), 0);
    aim(this.cam, { x: keys(t, [[DARK, 0], [b(44), -60, E.io2], [LOCK, 0, E.io2]]), y: 0 + sh * 9, zoom: Math.exp(cz) * (1 + 0.022 * hit), yaw, pitch: pit, roll: keys(t, [[DARK, 0], [b(44), -3.5, E.io2], [LOCK, 0, E.io2]]) + sh * 0.22 }); this.S.forEach((m) => m.u.camP.value.copy(this.cam.position));
    this.dust.material.uniforms.x.value.set(...HITS.map((h) => t - h)); this.dust.material.uniforms.px.value = RES.k;
    this.plan.forEach((l, i) => { const p = tween(t, b(42.9 + i * 0.2), 0.8, 0, 1, E.io3); l.set({ pts: l.userData.p, from: 0, to: p, a: 0.55 * dark * (1 - smooth(HITS[i] - 0.03, HITS[i], t)) }); }); this.dots.u.a.value = 0.24 * (1 - dark);
    this.sky.s.value = sun * (1 + 0.25 * hit); this.sky.dark.value = dark; this.sky.hor.value = 0.29 + pit * 0.004; return [this.bg.layer, { scene: this.scene, camera: this.cam, focus: this.cam.userData.focus, lens: 9 * smooth(DARK, b(43), t) * (1 - smooth(b(46.6), b(47.9), t)) }];
  }
  /* the lens needs a few more points than the motion alone would ask for */
  travel(t) { return t < b(47.4) ? 40 : 0; }
  look(t) { const h = Math.max(...HITS.map((x) => decay(t, x, 0.2))); return { grain: 1.9, bloom: 0.5 * smooth(DARK, b(42.8), t) + 0.4 * h + 0.35 * smooth(b(46.6), LOCK, t), threshold: 0.75, vig: 0.2 * smooth(DARK, b(42.6), t) * (1 - smooth(b(47), LOCK, t)) }; }
}
