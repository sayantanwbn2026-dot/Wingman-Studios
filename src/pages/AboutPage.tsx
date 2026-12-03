import React from "react";
import { AboutHero } from "../components/about/AboutHero";
import { Beliefs } from "../components/about/Beliefs";
import { ChapterRail } from "../components/about/ChapterRail";
import { FactSheet } from "../components/about/FactSheet";
import { Join } from "../components/about/Join";
import { Manifesto } from "../components/about/Manifesto";
import { Origin } from "../components/about/Origin";
import { People } from "../components/about/People";
import { StudioHours } from "../components/about/StudioHours";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";

/* About: six chapters, read top to bottom, each reachable from the index in
   the cover and the progress rail. Light and dark grounds alternate so every
   chapter change is felt, and the page closes on the same call to action as
   home — one next step, wherever you finish. */
export const AboutPage: React.FC = () => (
  <>
    <ErrorBoundary><ChapterRail /></ErrorBoundary>
    <main id="main-content" className="w-full">
      <ErrorBoundary><AboutHero /></ErrorBoundary>
      <ErrorBoundary><Manifesto /></ErrorBoundary>
      <ErrorBoundary><Origin /></ErrorBoundary>
      <ErrorBoundary><Beliefs /></ErrorBoundary>
      <ErrorBoundary><People /></ErrorBoundary>
      <ErrorBoundary><StudioHours /></ErrorBoundary>
      <ErrorBoundary><FactSheet /></ErrorBoundary>
      <ErrorBoundary><Join /></ErrorBoundary>
      <ErrorBoundary><ContactCta /></ErrorBoundary>
    </main>
  </>
);
