import React, { useEffect, useRef, useState } from "react";
import { srcSetFor } from "../cms/images";
import { ScrubLayer, type ScrubLayerProps } from "../motion/primitives";

/* An image plate: a toned ground that holds the space (so nothing jumps while
   it loads), then the photograph fades up over it once decoded. Responsive
   candidates keep the browser from decoding more pixels than the slot needs. */
export const Plate: React.FC<{
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Moves the photograph inside its frame as the page scrolls. */
  move?: Pick<ScrubLayerProps, "target" | "offset" | "spring" | "scale" | "y">;
  tone?: "light" | "dark";
  eager?: boolean;
  /** Places the photograph by hand (e.g. trimmed to the window inside a screenshot). */
  imgStyle?: React.CSSProperties;
}> = ({ src, alt, sizes, className = "", imgClassName = "", move, tone = "light", eager = false, imgStyle }) => {
  const ref = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  // A cached image can finish before React attaches onLoad.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  const img = (
    <img
      ref={ref}
      src={src}
      srcSet={srcSetFor(src)}
      sizes={sizes}
      alt={alt}
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      data-critical={eager ? "" : undefined}
      decoding="async"
      onLoad={() => setLoaded(true)}
      style={imgStyle}
      className={`absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-700 ease-out ${
        loaded ? "opacity-100" : "opacity-0"
      } ${imgClassName}`}
    />
  );

  return (
    <div className={`relative overflow-hidden ${tone === "dark" ? "bg-[#2A2926]" : "bg-[#ECE9E3]"} ${className}`}>
      {move ? (
        <ScrubLayer {...move} className="absolute inset-0">
          {img}
        </ScrubLayer>
      ) : (
        img
      )}
    </div>
  );
};
