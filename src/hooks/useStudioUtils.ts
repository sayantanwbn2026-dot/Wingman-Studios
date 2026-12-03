import { useEffect, useRef, useState } from "react";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export function useStudioTime(withSeconds = true): string {
  const formatNow = () => {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        ...(withSeconds ? { second: "2-digit" } : {}),
        hour12: false,
      }).format(new Date());
    } catch {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      return withSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
    }
  };

  const [time, setTime] = useState<string>(formatNow);

  useEffect(() => {
    setTime(formatNow());
    const interval = window.setInterval(() => {
      setTime(formatNow());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [withSeconds]);

  return time;
}

export function useInViewReveal<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.12
) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

export function scrollToSection(targetId: string, reducedMotion = false) {
  const lenis = typeof window !== "undefined" ? window.__lenis : undefined;

  if (lenis && !reducedMotion) {
    if (targetId === "top") {
      lenis.scrollTo(0);
      return;
    }
    const target = document.getElementById(targetId);
    if (target) {
      lenis.scrollTo(target, { offset: 0 });
      return;
    }
  }

  if (targetId === "top") {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
    return;
  }

  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }
}
