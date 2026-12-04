/* The opening sound, synthesised rather than loaded: nothing to download, and
   every part of it is scheduled on the audio clock so it lands on the frame
   it belongs to.

     0.00s  a fine glass tick        — the hairline cuts across the wing
     0.10s  a breath of air, rising  — the screen parts; loudest at 0.80s,
                                       the moment the halves move fastest
     1.08s  a soft, low open chord   — the site lands, then rings out

   Kept quiet on purpose (a compressor under it, nothing above -12 dBFS at
   full volume). Works on an AudioContext or an OfflineAudioContext, so the
   same score can be rendered to a file for review. */

export const OPENING_CUE = {
  tick: 0,
  airStart: 0.1,
  airPeak: 0.8,
  airEnd: 1.7,
  bloom: 1.08,
} as const;

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
const roomCache = new WeakMap<BaseAudioContext, AudioBuffer>();

/** Two seconds of soft (pinkish) stereo noise, the two sides independent. */
function noise(c: BaseAudioContext): AudioBuffer {
  const hit = noiseCache.get(c);
  if (hit) return hit;
  const len = Math.floor(c.sampleRate * 2.2);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    // Paul Kellet's economy pink filter.
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
    }
  }
  noiseCache.set(c, buf);
  return buf;
}

/** A small, soft room: decaying stereo noise, darkened as it fades. */
function room(c: BaseAudioContext): AudioBuffer {
  const hit = roomCache.get(c);
  if (hit) return hit;
  const len = Math.floor(c.sampleRate * 2.4);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      // Darker as it decays: a one-pole low-pass that closes over time.
      const k = 0.55 - 0.45 * t;
      lp += k * ((Math.random() * 2 - 1) - lp);
      const fadeIn = Math.min(1, i / (c.sampleRate * 0.004));
      d[i] = lp * Math.pow(1 - t, 3.2) * fadeIn;
    }
  }
  roomCache.set(c, buf);
  return buf;
}

type Bus = { dry: AudioNode; wet: AudioNode };

function bus(c: BaseAudioContext, volume: number, at: number): Bus {
  const master = c.createGain();
  master.gain.value = Math.max(0, Math.min(1, volume)) * 0.62;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 18;
  comp.ratio.value = 3;
  comp.attack.value = 0.004;
  comp.release.value = 0.3;
  master.connect(comp).connect(c.destination);

  const verb = c.createConvolver();
  verb.buffer = room(c);
  const wet = c.createGain();
  wet.gain.value = 0.32;
  wet.connect(verb).connect(master);

  // Let go of the graph once the last tail has rung out.
  const done = c.createConstantSource?.();
  if (done) {
    done.onended = () => {
      try {
        master.disconnect();
        wet.disconnect();
      } catch {
        /* already gone */
      }
    };
    done.start(at);
    done.stop(at + 5);
  }
  return { dry: master, wet };
}

function send(node: AudioNode, b: Bus, dry: number, wet: number, c: BaseAudioContext) {
  const d = c.createGain();
  d.gain.value = dry;
  node.connect(d).connect(b.dry);
  const w = c.createGain();
  w.gain.value = wet;
  node.connect(w).connect(b.wet);
}

/** The hairline catching: two high partials and a breath of click. */
function tick(c: BaseAudioContext, b: Bus, t: number) {
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  for (const [f, a] of [
    [1568, 0.05],
    [2349.3, 0.026],
    [3136, 0.011],
  ] as const) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = a;
    o.connect(g).connect(env);
    o.start(t);
    o.stop(t + 0.36);
  }
  send(env, b, 1, 0.6, c);

  const click = c.createBufferSource();
  click.buffer = noise(c);
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 4200;
  const cg = c.createGain();
  cg.gain.setValueAtTime(0.0001, t);
  cg.gain.exponentialRampToValueAtTime(0.09, t + 0.002);
  cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  click.connect(hp).connect(cg);
  send(cg, b, 1, 0.2, c);
  click.start(t, 0.3);
  click.stop(t + 0.05);
}

/** Air: band-passed noise that opens up as the halves accelerate, then
 *  closes as they slow — loudest at the fastest frame. */
function air(c: BaseAudioContext, b: Bus, start: number, peak: number, end: number) {
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 0.75;
  bp.frequency.setValueAtTime(240, start);
  bp.frequency.exponentialRampToValueAtTime(1700, peak);
  bp.frequency.exponentialRampToValueAtTime(420, end);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 5600;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(0.85, peak);
  // Eases off with the halves, then lingers faintly under the chord.
  g.gain.exponentialRampToValueAtTime(0.2, peak + (end - peak) * 0.33);
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  src.connect(bp).connect(lp).connect(g);
  send(g, b, 1, 0.3, c);
  src.start(start, Math.random() * 0.4);
  src.stop(end + 0.05);
}

/** The landing: an open D chord (D, A, E — no third, so it neither cheers
 *  nor mourns), soft attack, long ring, darkening as it fades; a whisper
 *  of low weight underneath. */
function bloom(c: BaseAudioContext, b: Bus, t: number) {
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.4;
  lp.frequency.setValueAtTime(2600, t);
  lp.frequency.exponentialRampToValueAtTime(700, t + 2.6);
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 0.09);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 3.0);
  lp.connect(env);
  send(env, b, 0.85, 0.55, c);

  for (const [f, a] of [
    [146.83, 0.05],
    [293.66, 0.05],
    [440, 0.032],
    [659.25, 0.016],
  ] as const) {
    for (const cents of [-4, 4]) {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.detune.value = cents;
      const g = c.createGain();
      g.gain.value = a;
      o.connect(g).connect(lp);
      o.start(t);
      o.stop(t + 3.1);
    }
  }

  const thump = c.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(84, t);
  thump.frequency.exponentialRampToValueAtTime(46, t + 0.22);
  const tg = c.createGain();
  tg.gain.setValueAtTime(0.0001, t);
  tg.gain.exponentialRampToValueAtTime(0.055, t + 0.006);
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  thump.connect(tg);
  send(tg, b, 1, 0.1, c);
  thump.start(t);
  thump.stop(t + 0.45);
}

/** Schedules the whole effect with its first sound at `t0` (audio clock). */
export function scheduleOpening(c: BaseAudioContext, t0: number, volume = 0.6) {
  const b = bus(c, volume, t0);
  tick(c, b, t0 + OPENING_CUE.tick);
  air(c, b, t0 + OPENING_CUE.airStart, t0 + OPENING_CUE.airPeak, t0 + OPENING_CUE.airEnd);
  bloom(c, b, t0 + OPENING_CUE.bloom);
}

/** How late what's scheduled now will reach the ears (speakers, Bluetooth),
 *  so the picture can wait for the sound instead of running ahead of it. */
export function outputDelay(c: AudioContext): number {
  const d = (c.outputLatency || 0) + (c.baseLatency || 0);
  return Number.isFinite(d) ? Math.min(0.3, Math.max(0, d)) : 0;
}
