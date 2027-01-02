import { useEffect, useState } from "react";
import { fallBack, sized } from "../cms/images";

/** Where the picture actually is inside an exported screenshot, as fractions
 *  of its width and height. */
export type Box = { x0: number; x1: number; y0: number; y1: number; /** width ÷ height of the content, in pixels */ ratio: number };

const known = new Map<string, Box | null>();
const pending = new Map<string, Promise<Box | null>>();

/* Website screenshots are often exported as a browser window floating on a
   plain margin. This finds the window: a small copy of the picture is read
   back from a canvas and every pixel that differs from the corner colour
   counts as content. A hair more is trimmed so the window's own rounded
   corners and shadow fall outside the frame. Pictures with no margin come
   back as the whole picture, and anything that can't be read (no CORS, a
   failed load) returns null and is shown untouched. */
export function measureBox(src: string): Promise<Box | null> {
  if (known.has(src)) return Promise.resolve(known.get(src) ?? null);
  const running = pending.get(src);
  if (running) return running;

  const job = new Promise<Box | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      try {
        const W = 240;
        const H = Math.max(1, Math.round((W * img.naturalHeight) / img.naturalWidth));
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        const g = c.getContext("2d", { willReadFrequently: true });
        if (!g) return resolve(null);
        g.drawImage(img, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data;
        const at = (x: number, y: number) => (y * W + x) * 4;
        const k = at(1, 1);
        const [r0, g0, b0] = [d[k], d[k + 1], d[k + 2]];
        /* On a light margin, loose enough to ignore the window's soft drop
           shadow; on a dark one, tight enough to find a dark site's edge. */
        const edge = r0 + g0 + b0 < 240 ? 24 : 60;
        let x0 = W, x1 = -1, y0 = H, y1 = -1;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const i = at(x, y);
            if (Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) > edge) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 < 0) return resolve(null);
        let box: Box = { x0: x0 / W, x1: (x1 + 1) / W, y0: y0 / H, y1: (y1 + 1) / H, ratio: 1 };
        const margin = Math.min(box.x0, box.y0, 1 - box.x1, 1 - box.y1);
        if (margin < 0.02) {
          box = { x0: 0, x1: 1, y0: 0, y1: 1, ratio: 1 };
        } else {
          // Step inside the window's rounded corners, so none of the margin shows.
          // Window mockups on a light margin have big rounded corners and a
          // shadow; section crops on a dark margin barely any.
          const light = edge === 60;
          const sx = (box.x1 - box.x0) * (light ? 0.022 : 0.008);
          const sy = (box.y1 - box.y0) * (light ? 0.016 : 0.012);
          box = { x0: box.x0 + sx, x1: box.x1 - sx, y0: box.y0 + sy, y1: box.y1 - sy, ratio: 1 };
        }
        box.ratio = ((box.x1 - box.x0) * W) / ((box.y1 - box.y0) * H);
        resolve(box);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      // Through the optimizer and refused: try the original once.
      if (!fallBack(img)) resolve(null);
    };
    // A small copy is plenty to find the edges, and costs a fraction of the original.
    img.src = sized(src, 240);
  }).then((box) => {
    known.set(src, box);
    pending.delete(src);
    return box;
  });
  pending.set(src, job);
  return job;
}

/** The content box of a screenshot, once it has been measured. */
export function useContentBox(src: string, enabled = true): Box | null | undefined {
  const [box, setBox] = useState<Box | null | undefined>(() => (known.has(src) ? known.get(src) : undefined));
  useEffect(() => {
    if (!enabled || !src) return;
    let live = true;
    measureBox(src).then((b) => live && setBox(b));
    return () => {
      live = false;
    };
  }, [src, enabled]);
  return box;
}

/** Positions a picture so that its content box fills its frame exactly. */
export function trimStyle(box: Box): React.CSSProperties {
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  return {
    position: "absolute",
    width: `${100 / w}%`,
    height: `${100 / h}%`,
    left: `${(-box.x0 / w) * 100}%`,
    top: `${(-box.y0 / h) * 100}%`,
    maxWidth: "none",
    objectFit: "fill",
  };
}
