import React from "react";
import { AboutCover } from "../components/about/AboutCover";
import { Founders } from "../components/about/Founders";
import { Story } from "../components/about/Story";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";

/* About: three sections — who we are (with the studio), the story so far,
   and the two founders — then the same call to action as home. */
export const AboutPage: React.FC = () => (
  <main id="main-content" className="w-full">
    <ErrorBoundary><AboutCover /></ErrorBoundary>
    <ErrorBoundary><Story /></ErrorBoundary>
    <ErrorBoundary><Founders /></ErrorBoundary>
    <ErrorBoundary><ContactCta /></ErrorBoundary>
  </main>
);
