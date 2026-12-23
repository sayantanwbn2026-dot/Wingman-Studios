import * as THREE from '/node_modules/three/build/three.module.js';
import { b, W, H, FPS, DUR, RES, clamp, C } from './core.js';
import { loadFonts } from './type.js';
import { Film } from './post.js';
import { paint, Watch } from './kit.js';

export async function boot(canvas, w = W, h = H) {
  RES.k = h / H;
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.debug.checkShaderErrors = true;
  await loadFonts(); const L = new THREE.TextureLoader(), img = (u, cs = THREE.SRGBColorSpace) => new Promise((ok, no) => L.load(`/assets/${u}`, (t) => { t.colorSpace = cs; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; ok(t); }, undefined, no));
  const [sky, peak, matte, fog, stone] = await Promise.all([img('lake_sky.webp'), img('lake_peak.webp'), img('lake_matte.webp', THREE.NoColorSpace), img('fog.jpg'), img('stone.jpg')]); const tex = { sky, peak, matte, fog, stone };
  const film = new Film(r, w, h), S = {}; const ctx = { r, tex, S };
  const mods = await Promise.all([['question', 'Question'], ['same', 'Same'], ['difference', 'Difference'], ['studio', 'Studio'], ['wing', 'Wing'], ['intro', 'Intro']].map(async ([f, c]) => { try { const m = await import(`./${f}.js`); return [f, m[c]]; } catch (e) { if (!/fetch|404|import/i.test(e.message)) throw e; return [f, null]; } }));
  for (const [f, K] of mods) if (K) S[f] = new K(ctx);
  /* which world is on screen when */
  const CUT = [['question', 0, b(11)], ['same', b(11), b(20.75)], ['difference', b(20.75), b(27)], ['studio', b(27), b(42)], ['wing', b(42), b(48)], ['intro', b(48), DUR + 1]];
  const at = (t) => { for (const [n, a, c] of CUT) if (t >= a && t < c && S[n]) return S[n]; return S.question; };
  const world = (t) => { Watch.i++; return at(t).update(t); };
  const look = (t) => { const s = at(t); return s.look ? s.look(t) : { grain: 1.6 }; };
  const motion = (t, dt) => { const s = at(t); return s.speed ? s.speed(t, dt) : null; };
  /* 16 to 48 moments per frame, by how fast the picture is moving: at most 4 pixels of a 4K frame between one and the next */
  const samples = (t, k = 1) => { Watch.mute = true; const s = at(t), px = Math.max(film.travel(t, world), s.travel ? s.travel(t) : 0); Watch.mute = false; return Math.round(clamp(px * (1920 / w) / 1.9, 16, 48) * k / 4) * 4; };
  window.painted = () => { const n = paint.n; paint.n = 0; return n; };
  return { S, film, r, samples, render: (t, o = {}) => { const N = o.N || samples(t); Watch.N = N; Watch.i = -1; Watch.f++; film.frame(t, world, { look, ...o, N }); }, CUT };
}
