import React from "react";
import { AboutCover } from "../components/about/AboutCover";
import { Founders } from "../components/about/Founders";
import { Story } from "../components/about/Story";
import { StudioWall } from "../components/about/StudioWall";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";

/* About: who we are (with the studio), the story so far, the two founders
   and the wall above the long table — then the same call to action as home. */
export const AboutPage: React.FC = () => (
  <main id="main-content" className="w-full">
    <ErrorBoundary><AboutCover /></ErrorBoundary>
    <ErrorBoundary><Story /></ErrorBoundary>
    <ErrorBoundary><Founders /></ErrorBoundary>
    <ErrorBoundary><StudioWall /></ErrorBoundary>
    <ErrorBoundary><ContactCta /></ErrorBoundary>
  </main>
);
