import React from "react";
import { useContent } from "../cms/content";
import { Clients } from "../components/Clients";
import { ContactCta } from "../components/ContactCta";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { Estimator } from "../components/Estimator";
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

/* The home page's chapters. Their order, and which ones show, are set in
   the CMS (Home → Sections); the showreel sits inside Selected works. */
const SECTIONS: Record<string, React.FC> = {
  hero: Hero,
  statement: Statement,
  selectedWorks: SelectedWorks,
  projectFiles: ProjectFiles,
  strip: MovingImageStrip,
  services: Services,
  estimator: Estimator,
  process: ProcessTrack,
  results: Results,
  studio: StudioIntro,
  voices: Voices,
  clients: Clients,
  faq: Faq,
  cta: ContactCta,
};

export const HomePage: React.FC = () => {
  const { home } = useContent();
  return (
    <main id="main-content" className="w-full">
      {home.sections
        .filter((s) => s.visible && SECTIONS[s.id])
        .map((s) => {
          const Section = SECTIONS[s.id];
          return (
            <ErrorBoundary key={s.id}>
              <Section />
            </ErrorBoundary>
          );
        })}
    </main>
  );
};
