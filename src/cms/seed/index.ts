import * as collections from "./collections";
import * as pages from "./pages";
import * as site from "./site";

/* Every document the CMS edits, as the site launched with it. The live
   content in Supabase is laid over these (see ../content.tsx). */
export const SEED_DOCS = {
  settings: site.settings,
  navigation: site.navigation,
  footer: site.footer,
  cta: site.cta,
  ui: site.ui,
  home: pages.home,
  work: pages.work,
  servicesPage: pages.servicesPage,
  about: pages.about,
  contact: pages.contact,
  privacy: pages.privacy,
  terms: pages.terms,
  notFound: pages.notFound,
  services: collections.services,
  testimonials: collections.testimonials,
  faqs: collections.faqs,
  process: collections.process,
  clients: collections.clients,
  stats: collections.stats,
  archive: collections.archive,
  projectFiles: collections.projectFiles,
  team: collections.team,
  estimator: collections.estimator,
};

export type Docs = typeof SEED_DOCS;
export type DocKey = keyof Docs;
