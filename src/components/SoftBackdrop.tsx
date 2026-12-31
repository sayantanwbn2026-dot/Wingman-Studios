import React, { useEffect, useRef } from "react";
import { fallBack, smallImage } from "../cms/images";

/* A photograph turned into soft light, for behind a sharp plate.

   The blur is painted once, at stamp size, and the graphics chip stretches it
   over the frame. It looks the same as a live CSS blur of the full photo, but a
   live blur of a screen-sized picture is the slowest thing a phone can be asked
   to draw, and it was asked for four in a row. */

const W = 96;
const H = 54;

/** Averages copies of `from` along one axis: a box blur, `r` pixels each way. */
function smear(from: HTMLCanvasElement, to: CanvasRenderingContext2D, r: number, dx: number, dy: number) {
  let n = 0;
  for (let i = -r; i <= r; i++) {
    n += 1;
    to.globalAlpha = 1 / n;
    to.drawImage(from, i * dx, i * dy);
  }
  to.globalAlpha = 1;
}

function paint(canvas: HTMLCanvasElement, img: HTMLImageElement) {
  const spare = document.createElement("canvas");
  canvas.width = spare.width = W;
  canvas.height = spare.height = H;
  const a = canvas.getContext("2d");
  const b = spare.getContext("2d");
  if (!a || !b) return false;
  a.imageSmoothingQuality = "high";
  // Fill the stamp the way object-fit: cover would.
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  a.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  // Two passes each way is close enough to a Gaussian to be one.
  for (const r of [3, 2]) {
    smear(canvas, b, r, 1, 0);
    smear(spare, a, r, 0, 1);
  }
  a.fillStyle = "rgba(0, 0, 0, 0.32)";
  a.fillRect(0, 0, W, H);
  return true;
}

export const SoftBackdrop: React.FC<{ src: string; className?: string }> = ({ src, className = "" }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const small = smallImage(src);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !small) return;
    let gone = false;
    let img: HTMLImageElement | null = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (gone || !img) return;
          if (paint(canvas, img)) canvas.style.opacity = "1";
        };
        img.onerror = () => {
          if (img) fallBack(img);
        };
        img.src = small;
      },
      { rootMargin: "1200px 0px" }
    );
    io.observe(canvas);
    return () => {
      gone = true;
      io.disconnect();
    };
  }, [small]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      aria-hidden="true"
      className={`block h-full w-full object-cover transition-opacity duration-700 ease-out ${className}`}
      style={{ opacity: 0 }}
    />
  );
};
