import React from "react";
import { Clients } from "../components/Clients";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Faq } from "../components/Faq";
import { Hero } from "../components/Hero";
import { MovingImageStrip } from "../components/MovingImageStrip";
import { ProcessTrack } from "../components/ProcessTrack";
import { ProjectFiles } from "../components/ProjectFiles";
import { Results } from "../components/Results";
import { SelectedWorks } from "../components/SelectedWorks";
import { Services } from "../components/Services";
import { Statement } from "../components/Statement";
import { StudioIntro } from "../components/StudioIntro";
import { Voices } from "../components/Voices";

/* Main narrative — each chapter hands over to the next. */
export const HomePage: React.FC = () => (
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
);
