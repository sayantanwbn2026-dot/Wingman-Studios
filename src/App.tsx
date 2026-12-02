import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Clients } from "./components/Clients";
import { ContactCta } from "./components/ContactCta";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { CustomCursor } from "./components/CustomCursor";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { MenuOverlay } from "./components/MenuOverlay";
import { MovingImageStrip } from "./components/MovingImageStrip";
import { Preloader } from "./components/Preloader";
import { ProcessTrack } from "./components/ProcessTrack";
import { ProjectFiles } from "./components/ProjectFiles";
import { Results } from "./components/Results";
import { SelectedWorks } from "./components/SelectedWorks";
import { Services } from "./components/Services";
import { Statement } from "./components/Statement";
import { StudioIntro } from "./components/StudioIntro";
import { Voices } from "./components/Voices";
import { ScrollProgressBar } from "./motion/primitives";
import { useSmoothScroll } from "./motion/useSmoothScroll";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false },
  },
});

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  useSmoothScroll();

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

      {/* Shared Fixed Header & Dark Navigation Experience */}
      <Header menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Main narrative — each chapter hands over to the next */}
      <main id="main-content" className="w-full">
        {/* 01 Intro: full-bleed cover */}
        <ErrorBoundary><Hero /></ErrorBoundary>

        {/* 02 Studio: who we are in two sentences */}
        <ErrorBoundary><Statement /></ErrorBoundary>

        {/* 04 Work: four case studies */}
        <ErrorBoundary><SelectedWorks /></ErrorBoundary>

        {/* 05 Files: interactive project folders */}
        <ErrorBoundary><ProjectFiles /></ErrorBoundary>

        {/* Interlude: tilted image strip */}
        <ErrorBoundary><MovingImageStrip /></ErrorBoundary>

        {/* 06 Services: pinned, scroll-synced showcase */}
        <ErrorBoundary><Services /></ErrorBoundary>

        {/* 07 Process: pinned horizontal walk-through */}
        <ErrorBoundary><ProcessTrack /></ErrorBoundary>

        {/* 08 Results: counted, sourced */}
        <ErrorBoundary><Results /></ErrorBoundary>

        {/* Studio and team */}
        <ErrorBoundary><StudioIntro /></ErrorBoundary>

        {/* 09 Voices: client quotes */}
        <ErrorBoundary><Voices /></ErrorBoundary>

        {/* Clients */}
        <ErrorBoundary><Clients /></ErrorBoundary>

        {/* 10 Questions */}
        <ErrorBoundary><Faq /></ErrorBoundary>

        {/* Closing call to action */}
        <ErrorBoundary><ContactCta /></ErrorBoundary>
      </main>

      {/* 9. Shared Contact Footer */}
      <ErrorBoundary><Footer /></ErrorBoundary>
    </div>
    </QueryClientProvider>
  );
}

export default App;
