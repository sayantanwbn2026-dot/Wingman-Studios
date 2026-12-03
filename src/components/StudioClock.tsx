import React, { useEffect, useRef } from "react";
import { useContent } from "../cms/content";

const formatters = new Map<string, Intl.DateTimeFormat | null>();

function formatStudioTime(withSeconds: boolean, timeZone: string): string {
  const key = `${timeZone}|${withSeconds}`;
  if (!formatters.has(key)) {
    try {
      formatters.set(
        key,
        new Intl.DateTimeFormat("en-GB", {
          timeZone,
          hour: "2-digit",
          minute: "2-digit",
          ...(withSeconds ? { second: "2-digit" } : {}),
          hour12: false,
        })
      );
    } catch {
      formatters.set(key, null);
    }
  }
  const fmt = formatters.get(key);
  if (fmt) return fmt.format(new Date());
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return withSeconds
    ? `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Studio local time (IST). It writes its own text node instead of holding the
 * time in React state, so the surrounding header, menu or footer never
 * re-renders on the tick. It also stops while `active` is false (e.g. the menu
 * is closed) and while the tab is in the background.
 */
export const StudioClock: React.FC<{
  withSeconds?: boolean;
  active?: boolean;
  className?: string;
}> = ({ withSeconds = true, active = true, className }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const tz = useContent().settings.hours.timezone || "Asia/Kolkata";

  useEffect(() => {
    if (!active) return;
    let timer = 0;
    let last = "";

    const tick = () => {
      const next = formatStudioTime(withSeconds, tz);
      if (next !== last && ref.current) {
        ref.current.textContent = next;
        last = next;
      }
      // Wake just after the next second boundary rather than drifting.
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };

    const onVisibility = () => {
      window.clearTimeout(timer);
      if (!document.hidden) tick();
    };

    tick();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, withSeconds, tz]);

  return (
    <span ref={ref} className={className}>
      {formatStudioTime(withSeconds, tz)}
    </span>
  );
};
