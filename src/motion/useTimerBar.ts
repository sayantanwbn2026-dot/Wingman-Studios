import { useEffect, useRef } from "react";

/**
 * A line that fills over `ms`, then calls `onDone`. The browser runs the whole
 * thing on the graphics thread; script is only woken once, at the end. While
 * not `running` it waits where it is. Used by the opening slideshow and the
 * client quotes.
 */
export function useTimerBar(
  bar: React.RefObject<HTMLElement | null>,
  ms: number,
  running: boolean,
  /** Changes when a new slide is up, to start over. */
  round: number,
  onDone: () => void
) {
  const line = useRef<Animation | null>(null);
  const live = useRef(running);
  live.current = running;

  useEffect(() => {
    const node = bar.current;
    if (!node) return;
    const a = node.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: ms,
      easing: "linear",
      fill: "forwards",
    });
    if (!live.current) a.pause();
    a.onfinish = onDone;
    line.current = a;
    return () => {
      a.onfinish = null;
      a.cancel();
      line.current = null;
    };
  }, [bar, ms, round, onDone]);

  useEffect(() => {
    if (running) line.current?.play();
    else line.current?.pause();
  }, [running]);
}
