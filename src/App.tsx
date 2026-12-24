import React, { useEffect, useState } from "react";
import { CustomCursor } from "./components/CustomCursor";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { BackToTop } from "./components/BackToTop";
import { CommandPalette, loadSearch } from "./components/CommandPalette";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { MenuOverlay } from "./components/MenuOverlay";
import { PageTransition } from "./components/PageTransition";
import { Preloader } from "./components/Preloader";
import { loadRestWhenIdle, usePage } from "./pages";
import { setRouteWarmer, usePath } from "./router";
import { srcSetFor } from "./cms/images";
import { resolve, routeMeta, type Route } from "./routes";
import { useContent } from "./cms/content";
import { ScrollProgressBar } from "./motion/primitives";
import { onPreloaded } from "./motion/stage";
import { useSmoothScroll } from "./motion/useSmoothScroll";

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const path = usePath();
  const content = useContent();
  useSmoothScroll();
  const meta = routeMeta(path, content);

  // Title and description follow the CMS (and the page you're on).
  useEffect(() => {
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);
  }, [meta.title, meta.description]);

  // Unknown addresses show the 404 page; keep them out of search results.
  const notFound = resolve(path, content.projects.map((p) => p.slug)).kind === "notfound";
  useEffect(() => {
    let tag = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (notFound) {
      if (!tag) {
        tag = document.createElement("meta");
        tag.name = "robots";
        document.head.appendChild(tag);
      }
      tag.content = "noindex";
    } else tag?.remove();
  }, [notFound]);

  // What each page shows first, so links can start loading it on touch/hover.
  useEffect(() => {
    const slugs = content.projects.map((p) => p.slug);
    const img = (src: string, sizes: string) => ({ src, srcSet: srcSetFor(src), sizes });
    setRouteWarmer((to) => {
      const r = resolve(to, slugs);
      if (r.kind === "case") {
        const p = content.projects.find((x) => x.slug === r.slug);
        return p?.cover ? [img(p.cover, "100vw")] : [];
      }
      if (r.kind === "work")
        return content.projects.slice(0, 2).filter((p) => p.cover).map((p) => img(p.cover, "(min-width: 810px) 50vw, 100vw"));
      if (r.kind === "home") {
        const first = content.home.hero.slides[0];
        if (!first) return [];
        return first.type === "image" ? [img(first.src, "100vw")] : first.poster ? [{ src: first.poster }] : [];
      }
      return [];
    });
    return () => setRouteWarmer(null);
  }, [content]);

  // Everything else the visitor might open next, once this page has settled.
  useEffect(() => onPreloaded(() => void window.setTimeout(() => loadRestWhenIdle([loadSearch]), 2500)), []);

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
    <div className="min-h-screen w-full bg-[#F5F3EF] text-[#2A2926]">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[9600] focus:bg-[#1C1B19] focus:px-3 focus:py-2 focus:text-[#F5F3EF] type-micro"
      >
        {content.ui.skipLink}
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
      <ErrorBoundary><CommandPalette /></ErrorBoundary>

      {/* The page itself. Keyed by path so each page mounts fresh (its own
          scroll-linked measurements, reveals and timers) under the curtain. */}
      <React.Fragment key={path}>
        <ErrorBoundary><Page route={resolve(path, content.projects.map((p) => p.slug))} /></ErrorBoundary>
      </React.Fragment>

      {/* 9. Shared Contact Footer */}
      <ErrorBoundary><Footer /></ErrorBoundary>
      <BackToTop hidden={menuOpen} />
    </div>
  );
}

const Page: React.FC<{ route: Route }> = ({ route }) => {
  const View = usePage(route.kind);
  // Holds the page's place for the moment its file takes to arrive.
  if (!View) return <main id="main-content" className="min-h-[100svh] w-full" />;
  return <View slug={route.kind === "case" ? route.slug : ""} doc={route.kind === "legal" ? route.doc : "privacy"} />;
};

export default App;
