import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { CustomCursor } from "./components/CustomCursor";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { MenuOverlay } from "./components/MenuOverlay";
import { PageTransition } from "./components/PageTransition";
import { Preloader } from "./components/Preloader";
import { AboutPage } from "./pages/AboutPage";
import { HomePage } from "./pages/HomePage";
import { PAGE_TITLES, usePath } from "./router";
import { ScrollProgressBar } from "./motion/primitives";
import { useSmoothScroll } from "./motion/useSmoothScroll";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false },
  },
});

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const path = usePath();
  useSmoothScroll();

  useEffect(() => {
    document.title = PAGE_TITLES[path];
  }, [path]);

  // Land on a section when the page is opened with one in the URL (/#faq).
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) (window.__lenis ? window.__lenis.scrollTo(el, { immediate: true }) : el.scrollIntoView());
    }, 60);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
    <div className="min-h-screen w-full bg-[#F5F3EF] text-[#2A2926]">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[9600] focus:bg-[#1C1B19] focus:px-3 focus:py-2 focus:text-[#F5F3EF] type-micro"
      >
        Skip to content
      </a>

      {/* Hairline scroll progress */}
      <ScrollProgressBar />

      {/* Once-per-session Dark Introductory Preloader */}
      <ErrorBoundary><Preloader /></ErrorBoundary>

      {/* Pointer-Only Contextual Cursor */}
      <ErrorBoundary><CustomCursor /></ErrorBoundary>

      {/* Page-change curtain */}
      <PageTransition />

      {/* Shared Fixed Header & Dark Navigation Experience */}
      <Header menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* The page itself. Keyed by path so each page mounts fresh (its own
          scroll-linked measurements, reveals and timers) under the curtain. */}
      <React.Fragment key={path}>{path === "/about" ? <AboutPage /> : <HomePage />}</React.Fragment>

      {/* 9. Shared Contact Footer */}
      <ErrorBoundary><Footer /></ErrorBoundary>
    </div>
    </QueryClientProvider>
  );
}

export default App;
