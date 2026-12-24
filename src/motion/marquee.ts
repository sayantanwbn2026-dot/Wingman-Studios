/* An endless strip that the browser moves by itself. The page only steps in to
   hold it, push it or change its pace; it does no work per frame. */

export interface Marquee {
  /** Tell it how far one full round is, in px. Keeps its place. */
  measure: (width: number) => void;
  /** Runs only while on screen and not held. */
  play: (on: boolean) => void;
  /** 1 is the natural pace; negative turns it round. */
  pace: (rate: number) => void;
  /** Move it by hand, in px along the strip. */
  push: (px: number) => void;
  stop: () => void;
}

/* Runs start far into the loop, so turning round never reaches its start. */
const FAR = 10000;

export function createMarquee(node: HTMLElement, pxPerSecond: number, dir: 1 | -1): Marquee {
  let width = 0;
  let playing = false;
  let rate = 1;
  let a: Animation | null = null;
  const ms = () => (width / pxPerSecond) * 1000;

  return {
    measure(w) {
      if (!w || Math.abs(w - width) < 0.5) return;
      const old = ms();
      const at = a && old ? (Number(a.currentTime) || 0) / old : FAR;
      width = w;
      a?.cancel();
      const near = "translate3d(0,0,0)";
      const far = `translate3d(${-w}px,0,0)`;
      a = node.animate([{ transform: dir < 0 ? near : far }, { transform: dir < 0 ? far : near }], {
        duration: ms(),
        iterations: Infinity,
        easing: "linear",
      });
      a.pause();
      a.currentTime = at * ms();
      a.playbackRate = rate;
      if (playing) a.play();
    },
    play(on) {
      playing = on;
      if (on) a?.play();
      else a?.pause();
    },
    pace(r) {
      if (Math.abs(r - rate) < 0.01) return;
      rate = r;
      if (a && playing) a.updatePlaybackRate(r);
      else if (a) a.playbackRate = r;
    },
    push(px) {
      if (!a || !width) return;
      a.currentTime = (Number(a.currentTime) || 0) + ((dir * px) / width) * ms();
    },
    stop() {
      a?.cancel();
      a = null;
    },
  };
}
