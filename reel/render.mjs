/* Wingman Studio reel renderer.
 *   node render.mjs beats            one frame per beat + a contact sheet
 *   node render.mjs at 4.1 6.75 ...  single frames at given times
 *   node render.mjs audio            soundtrack.wav from the page's OfflineAudioContext
 *   node render.mjs full             60 fps, 3 subframes/frame → tmix → H.264, then mux audio
 */
import { chromium } from 'playwright-core';
import ffi from '@ffmpeg-installer/ffmpeg';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, 'out');
fs.mkdirSync(OUT, { recursive: true });
const FF = ffi.path;
const mode = process.argv[2] || 'beats';
const FPS = 60, SUB = 3, DUR = 15;

function ffmpeg(args, opts = {}) {
  const p = spawn(FF, args, { stdio: [opts.stdin ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-20000); });
  p.done = new Promise((res, rej) => p.on('close', c => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}\n${err.slice(-3000)}`)))));
  return p;
}

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(pathToFileURL(path.join(here, 'reel.html')).href);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
const cdp = await page.context().newCDPSession(page);

async function frame(t) {
  await page.evaluate(t => new Promise(r => { window.seek(t); requestAnimationFrame(() => r()); }), t);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, fromSurface: true });
  return Buffer.from(data, 'base64');
}

try {
  if (mode === 'beats') {
    const dir = path.join(OUT, 'beats');
    fs.mkdirSync(dir, { recursive: true });
    for (let k = 0; k < 30; k++) {
      const t = +(k * 0.5 + 0.32).toFixed(3);
      fs.writeFileSync(path.join(dir, `b${String(k).padStart(2, '0')}.png`), await frame(t));
    }
    const sheet = ffmpeg(['-y', '-framerate', '1', '-i', path.join(dir, 'b%02d.png'),
      '-vf', 'scale=480:270,pad=488:278:4:4:0x777777,tile=6x5', '-frames:v', '1', path.join(OUT, 'contact.png')]);
    await sheet.done;
    console.log('beats + contact sheet written');
  } else if (mode === 'at') {
    const dir = path.join(OUT, 'at');
    fs.mkdirSync(dir, { recursive: true });
    for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
    const ts = process.argv.slice(3).map(Number);
    for (let i = 0; i < ts.length; i++) fs.writeFileSync(path.join(dir, `f${String(i).padStart(2, '0')}.png`), await frame(ts[i]));
    const cols = Math.min(4, ts.length), rows = Math.ceil(ts.length / cols);
    const sheet = ffmpeg(['-y', '-framerate', '1', '-i', path.join(dir, 'f%02d.png'),
      '-vf', `scale=640:360,pad=648:368:4:4:0x777777,tile=${cols}x${rows}`, '-frames:v', '1', path.join(OUT, 'at-sheet.png')]);
    await sheet.done;
    console.log('frames + at-sheet written');
  } else if (mode === 'audio') {
    const res = await page.evaluate(() => window.renderAudio());
    fs.writeFileSync(path.join(OUT, 'soundtrack.wav'), Buffer.from(res.wav, 'base64'));
    console.log(`soundtrack.wav written (raw peak ${res.peak.toFixed(3)}, gain ${res.gain.toFixed(3)})`);
  } else if (mode === 'full') {
    /* Subframes go to numbered files, not a pipe: ffmpeg 4.1's PNG pipe parser
       mis-splits concatenated PNGs and silently drops frames. */
    const dir = path.join(os.tmpdir(), 'wingman-reel-subframes');
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const total = DUR * FPS, t0 = Date.now();
    let k = 0;
    const put = png => fs.writeFileSync(path.join(dir, `s${String(k++).padStart(5, '0')}.png`), png);
    /* Measured on this build: tmix emits output j = mix(inputs j+1 … j+SUB) and skips input 0.
       One padding frame first puts frame f's subframes at outputs 3f, so select every SUB-th from 0. */
    put(await frame(DUR - (SUB - 1) / (FPS * SUB)));
    /* one extra frame at the end so the window can flush; the encoder keeps exactly DUR*FPS */
    for (let f = 0; f <= total; f++) {
      for (let s = 0; s < SUB; s++) {
        /* trailing shutter: t−2/180, t−1/180, t — each frame ends on its own time,
           so frame 0 is the still first frame and matches the last one */
        const t = f / FPS - (SUB - 1 - s) / (FPS * SUB);
        put(await frame(((t % DUR) + DUR) % DUR));
      }
      if (f % 60 === 0) console.log(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    const video = path.join(OUT, 'video_noaudio.mp4');
    const enc = ffmpeg(['-y', '-framerate', String(FPS * SUB), '-i', path.join(dir, 's%05d.png'),
      '-vf', `tmix=frames=${SUB}:weights='1 1 1',select='eq(mod(n\\,${SUB})\\,0)',setpts=N/(${FPS}*TB),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
      '-r', String(FPS), '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-tune', 'animation', '-profile:v', 'high',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-frames:v', String(total), '-movflags', '+faststart', video]);
    await enc.done;
    console.log(`encoded ${k} subframes`);
    fs.rmSync(dir, { recursive: true, force: true });
    const wav = path.join(OUT, 'soundtrack.wav');
    const final = path.join(OUT, 'wingman-studio-reel.mp4');
    const mux = ffmpeg(['-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k',
      '-ar', '48000', '-t', String(DUR), '-movflags', '+faststart', final]);
    await mux.done;
    console.log(`done: ${final}`);
  }
} finally {
  await browser.close();
}
