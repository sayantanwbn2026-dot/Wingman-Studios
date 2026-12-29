import type { DocKey } from "../cms/seed";
import type { Block, BlockType, GraphicKey } from "../cms/types";

/* How each piece of content is presented in the CMS: the documents in the
   sidebar, and friendly labels, help text and field types. Fields are
   inferred from the content itself; these hints only refine them. */

export interface DocMeta {
  title: string;
  group: "Pages" | "Collections" | "Site";
  description: string;
  /** The page the live preview opens on. */
  preview: string;
}

export const DOCS: Record<DocKey, DocMeta> = {
  home: { title: "Home", group: "Pages", description: "Every section of the home page, their order and visibility.", preview: "/" },
  work: { title: "Work", group: "Pages", description: "The work index, its numbers board, the archive and words used on every project page.", preview: "/work" },
  servicesPage: { title: "Services", group: "Pages", description: "The services page: masthead, chapter labels and ways of working.", preview: "/services" },
  about: { title: "About", group: "Pages", description: "The about page: statement, studio photograph, story and founders' heading.", preview: "/about" },
  contact: { title: "Contact", group: "Pages", description: "The contact page, the brief form and everything it says.", preview: "/contact" },
  privacy: { title: "Privacy", group: "Pages", description: "The privacy notice.", preview: "/privacy-policy" },
  terms: { title: "Terms", group: "Pages", description: "The terms of use.", preview: "/terms" },
  notFound: { title: "Not found (404)", group: "Pages", description: "What visitors see on a broken link.", preview: "/this-page-does-not-exist" },
  services: { title: "Services", group: "Collections", description: "The four disciplines — used on the home page and the services page.", preview: "/services" },
  testimonials: { title: "Testimonials", group: "Collections", description: "Client quotes in the home page carousel.", preview: "/" },
  faqs: { title: "FAQs", group: "Collections", description: "Questions and answers (home, services and contact).", preview: "/" },
  process: { title: "Process", group: "Collections", description: "The stages of a project (home and services).", preview: "/" },
  clients: { title: "Clients", group: "Collections", description: "The selected clients list on the home page.", preview: "/" },
  stats: { title: "Results numbers", group: "Collections", description: "The four numbers in the home page's Results section.", preview: "/" },
  archive: { title: "Archive", group: "Collections", description: "Smaller projects listed under the work index.", preview: "/work" },
  projectFiles: { title: "Project files", group: "Collections", description: "The folders and sheets on the home page's Project Files table.", preview: "/" },
  team: { title: "Team", group: "Collections", description: "The founders (or team) on the about page.", preview: "/about" },
  estimator: { title: "Project estimator", group: "Collections", description: "The “Price a project” calculator: services, prices, sizes, speeds and add-ons (home and services pages).", preview: "/services" },
  settings: { title: "Studio & SEO", group: "Site", description: "Studio name, email, location, hours, availability, social links and every page's search title and description.", preview: "/" },
  navigation: { title: "Navigation", group: "Site", description: "The menu, its preview images and which pages appear in the header.", preview: "/" },
  footer: { title: "Footer", group: "Site", description: "The footer on every page.", preview: "/" },
  cta: { title: "Closing call to action", group: "Site", description: "“Got a project?” — the dark section at the end of most pages.", preview: "/" },
  ui: { title: "Interface labels", group: "Site", description: "Preloader, page-change curtain and the small labels that follow the cursor.", preview: "/" },
};

export const HOME_SECTIONS: Record<string, string> = {
  hero: "Hero slideshow",
  statement: "Studio statement",
  selectedWorks: "Selected works (+ showreel)",
  projectFiles: "Project files",
  strip: "Moving image strip",
  services: "Services",
  estimator: "Project estimator",
  process: "Process",
  results: "Results numbers",
  studio: "Studio introduction",
  voices: "Client voices",
  clients: "Selected clients",
  faq: "Questions",
  cta: "Closing call to action",
};

/* Field types the editor understands. */
export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "toggle"
  | "image"
  | "video"
  | "media"
  | "link"
  | "select"
  | "project"
  | "projects"
  | "sections"
  | "stringList"
  | "paragraphs"
  | "list"
  | "group"
  | "hidden";

export interface Hint {
  label?: string;
  help?: string;
  kind?: FieldKind;
  options?: { value: string; label: string }[];
  /** For list items: which field names the item in the collapsed row. */
  itemTitle?: string;
  itemNoun?: string;
}

const GRAPHIC_OPTIONS: { value: GraphicKey | "none"; label: string }[] = [
  { value: "build", label: "Website build (storefront, Lighthouse, deploys)" },
  { value: "brand", label: "Identity (grid, wordmark, palette, book)" },
  { value: "growth", label: "Growth (positioning, cost chart, report)" },
  { value: "system", label: "Design system (buttons, tokens, library)" },
];

/* Hints by path. "*" stands for any list position. A hint on a bare key
   (e.g. "alt") applies everywhere that key appears. */
export const HINTS: Record<string, Hint> = {
  // General keys
  label: { label: "Section label", help: "Shown small above the section, in brackets." },
  title: { label: "Heading" },
  muted: { label: "Heading — second part", help: "Follows the heading in grey." },
  lead: { label: "Intro", kind: "textarea" },
  text: { label: "Text", kind: "textarea" },
  description: { label: "Description", kind: "textarea" },
  alt: { label: "Image description", help: "Describes the image for screen readers and search engines." },
  href: { kind: "link", label: "Link to" },
  image: { kind: "image", label: "Image" },
  photo: { kind: "image", label: "Photograph", help: "Leave empty to show the monogram card." },
  cover: { kind: "image", label: "Cover image" },
  previewImage: { kind: "image", label: "Image" },
  previewAlt: { label: "Image description" },
  poster: { kind: "image", label: "Poster (shown before the video plays)" },
  context: { kind: "stringList", label: "Facts row", help: "The small facts across the top of the page." },
  figure: { label: "Big figure" },
  figureLabel: { label: "Figure caption" },
  link: { label: "Link" },
  links: { itemTitle: "label", itemNoun: "link" },
  items: { itemNoun: "item" },
  paragraphs: { kind: "paragraphs", label: "Paragraphs" },
  body: { kind: "paragraphs", label: "Paragraphs" },
  visible: { kind: "toggle", label: "Show this section" },
  show: { kind: "toggle", label: "Show" },
  hidden: { kind: "toggle", label: "Hidden" },

  // Settings
  "settings.wordmarkSmall": { label: "Small wordmark", help: "Header, menu and page-change curtain." },
  "settings.wordmark": { label: "Large wordmark", help: "Across the hero and the footer." },
  "settings.descriptor": { label: "What the studio is (one line)" },
  "settings.hours": { label: "Studio hours", help: "Drives the “open now” status on the contact page." },
  "settings.hours.open": { label: "Opens (hour, 24h)" },
  "settings.hours.close": { label: "Closes (hour, 24h)" },
  "settings.hours.timezone": { label: "Time zone (IANA name)", help: "e.g. Asia/Kolkata. Used for every clock on the site." },
  "settings.hours.timezoneLabel": { label: "Time zone label", help: "Shown next to the clocks, e.g. IST." },
  "settings.availability": { label: "Availability", help: "The “Available for projects” status with the green dot." },
  "settings.social": { itemTitle: "label", itemNoun: "social link" },
  "settings.legal": { itemTitle: "label", itemNoun: "legal link" },
  "settings.seo": { label: "Search titles and descriptions", help: "What Google and link previews show for each page." },
  "ui.command": { label: "Search palette", help: "Opens with ⌘K / Ctrl K, or from the header and the menu." },
  "ui.command.show": { kind: "toggle", label: "Turn search on" },
  "estimator.show": { kind: "toggle", label: "Show the estimator" },
  "estimator.note": { label: "Small print under the slip", kind: "textarea" },
  "estimator.servicesLabel": { label: "Question 1 (services)" },
  "estimator.sizeLabel": { label: "Question 2 (size)" },
  "estimator.speedLabel": { label: "Question 3 (pace)" },
  "estimator.extrasLabel": { label: "Question 4 (add-ons)" },
  "estimator.sendLabel": { label: "“Send as a brief” button" },
  "estimator.resetLabel": { label: "“Start again” button" },
  "estimator.slip": { label: "The estimate slip", help: "The printed slip beside the questions." },
  "estimator.slip.empty": { label: "Shown when nothing is picked" },
  "estimator.currency": { label: "Currency symbol" },
  "estimator.services": { itemTitle: "label", itemNoun: "service" },
  "estimator.services.*.need": { label: "Matches brief answer", help: "The “What do you need?” option on the contact form this ticks." },
  "estimator.services.*.low": { label: "Price from" },
  "estimator.services.*.high": { label: "Price to" },
  "estimator.services.*.weeksLow": { label: "Weeks, at least" },
  "estimator.services.*.weeksHigh": { label: "Weeks, at most" },
  "estimator.sizes": { itemTitle: "label", itemNoun: "size", help: "Cost and time multiply the range: 1 = as listed, 1.5 = half again." },
  "estimator.sizes.*.cost": { label: "Cost ×" },
  "estimator.sizes.*.time": { label: "Time ×" },
  "estimator.speeds": { itemTitle: "label", itemNoun: "pace" },
  "estimator.speeds.*.cost": { label: "Cost ×" },
  "estimator.speeds.*.time": { label: "Time ×" },
  "estimator.speeds.*.timeline": { label: "Matches brief timeline", help: "The timeline answer on the contact form this picks." },
  "estimator.extras": { itemTitle: "label", itemNoun: "add-on" },
  "estimator.extras.*.low": { label: "Price from" },
  "estimator.extras.*.high": { label: "Price to" },
  "estimator.budgets": { itemTitle: "label", itemNoun: "budget band", help: "Which budget answer the brief gets, by the middle of the estimate. 0 = no upper limit." },
  "estimator.budgets.*.upTo": { label: "Up to (0 = no limit)" },
  "estimator.message": { kind: "textarea", label: "Message added to the brief", help: "{lines} what was picked, {range} the estimate, {weeks} the timeline." },
  "settings.seo.siteName": { label: "Site name", help: "Shown after page titles and in link previews." },
  "settings.seo.siteUrl": { label: "Site address", help: "The live address, e.g. https://wingman.studio. Used for the sitemap, search engines and link previews. Leave empty to use the Vercel address. Takes effect on the next deploy." },
  "settings.seo.shareImage": { kind: "image", label: "Share image", help: "The picture shown when a link to the site is shared. 1200 × 630 works best. Takes effect on the next deploy." },
  "settings.seo.*.title": { label: "Title" },
  "settings.seo.*.description": { label: "Description", kind: "textarea" },

  // Navigation
  "navigation.items": { itemTitle: "label", itemNoun: "page", help: "The numbered pages in the full-screen menu." },
  "navigation.items.*.number": { label: "Number" },
  "navigation.items.*.label": { label: "Name" },
  "navigation.items.*.inHeader": { kind: "toggle", label: "Also show in the header (wide screens)" },
  "navigation.items.*.image": { kind: "image", label: "Menu preview image" },

  // Interface
  "ui.preloader.frames": { kind: "hidden" },
  "ui.preloader.corner": { kind: "hidden" },
  "ui.preloader.enterLabel": { kind: "hidden" },
  "ui.preloader.soundOnLabel": { kind: "hidden" },
  "ui.preloader.soundOffLabel": { kind: "hidden" },
  "ui.preloader.title": { label: "Line under the logo" },
  "ui.preloader.duration": { label: "Seconds before the site opens", help: "How long the logo takes to fill. 3 is the intended length; the site never opens before it's ready." },
  "ui.preloader.sound": { kind: "toggle", label: "Play the opening sound", help: "Browsers only allow sound after a tap or key press, so it plays for visitors who tap while it loads." },
  "ui.preloader.volume": { label: "Sound volume (0–1)", help: "Quiet by design; 0.7 is the intended level." },
  "ui.cursor": { label: "Cursor labels", help: "The words that follow the pointer on desktop." },

  // CTA
  "cta.marquee": { kind: "stringList", label: "Scrolling words" },
  "cta.button": { label: "Button" },
  "cta.showEmail": { kind: "toggle", label: "Show the email button" },
  "cta.note": { kind: "textarea" },

  // Home
  "home.hero": { label: "Hero slideshow" },
  "home.statement": { label: "Studio statement" },
  "home.selectedWorks": { label: "Selected works" },
  "home.showreel": { label: "Showreel" },
  "home.projectFiles": { label: "Project files (words)", help: "The folders themselves are under Collections → Project files." },
  "home.strip": { label: "Moving image strip" },
  "home.services": { label: "Services (words)", help: "The services themselves are under Collections → Services." },
  "home.process": { label: "Process (words)", help: "The stages are under Collections → Process." },
  "home.results": { label: "Results (words)", help: "The numbers are under Collections → Results numbers." },
  "home.studio": { label: "Studio introduction" },
  "home.voices": { label: "Client voices (words)", help: "The quotes are under Collections → Testimonials." },
  "home.clients": { label: "Selected clients (words)", help: "The names are under Collections → Clients." },
  "home.faq": { label: "Questions (words)", help: "The questions are under Collections → FAQs." },
  "about.frame": { label: "Studio photograph" },
  "about.story": { label: "Story" },
  "about.founders": { label: "Founders (words)", help: "The people are under Collections → Team." },
  "work.ledger": { label: "Numbers board" },
  "work.archive": { label: "Archive (words)", help: "The projects are under Collections → Archive." },
  "servicesPage.chapter": { label: "Words in each service chapter" },
  "servicesPage.models": { label: "Ways of working" },
  "contact.write": { label: "“Write to us”" },
  "contact.now": { label: "“In India now” — studio status lines" },
  "contact.brief": { label: "“Send a brief”" },
  "contact.form": { label: "The brief form" },
  "contact.preview": { label: "The email preview beside the form" },
  "contact.next": { label: "What happens next" },
  "ui.preloader": { label: "Opening", help: "The dark screen a visitor sees first: the wing fills with light, then the screen splits open on its own. Shown once, then again after twenty minutes away." },
  "ui.transition": { label: "Page-change curtain" },
  "home.sections": { kind: "sections", label: "Sections", help: "Drag the order with the arrows; untick to hide a section." },
  "home.hero.heading": { label: "Page heading (for search engines and screen readers)" },
  "home.hero.tags": { kind: "stringList", label: "Labels above the wordmark" },
  "home.hero.interval": { label: "Seconds per slide" },
  "home.hero.slides": { itemTitle: "alt", itemNoun: "slide" },
  "home.hero.slides.*.type": {
    kind: "select",
    label: "Type",
    options: [
      { value: "image", label: "Image" },
      { value: "video", label: "Video" },
    ],
  },
  "home.hero.slides.*.src": { kind: "media", label: "Image or video file" },
  "home.selectedWorks.projects": { kind: "projects", label: "Projects shown", help: "Each opens full screen as you scroll." },
  "home.showreel.src": { kind: "video", label: "Video (desktop)", help: "MP4. 1080p is plenty." },
  "home.showreel.srcMobile": { kind: "video", label: "Video (phones)", help: "A lighter 720p MP4 keeps phones smooth." },
  "home.showreel.poster": { kind: "image", label: "Poster (desktop)" },
  "home.showreel.posterMobile": { kind: "image", label: "Poster (phones)" },
  "home.showreel.soundOn": { kind: "toggle", label: "Sound on by default" },
  "home.showreel.hold": {
    kind: "toggle",
    label: "Pause the page on the reel",
    help: "On a computer, the page stops once the reel is centred so it's watched, and the next scroll carries on. Phones always scroll freely.",
  },
  "home.showreel.holdHint": { label: "Line shown while the page is paused" },
  "home.strip.items": { itemTitle: "alt", itemNoun: "image" },
  "home.studio.career": { itemTitle: "role", itemNoun: "row" },
  "home.studio.links": { itemTitle: "label", itemNoun: "link" },

  // Work
  "work.context": { help: "{cases} and {archive} fill in the counts." },
  "work.ledger.items": { itemTitle: "label", itemNoun: "number" },
  "work.ledger.items.*.slug": { kind: "project", label: "Project" },
  "work.ledger.items.*.prefix": { label: "Before the number", help: "e.g. − for a fall." },
  "work.ledger.items.*.suffix": { label: "After the number", help: "e.g. % or  min" },
  "work.ledger.items.*.from": { label: "Count from", help: "Counts from this to the number (e.g. 41 → 3). 0 counts up." },
  "work.defaultView": {
    kind: "select",
    label: "Opens on",
    options: [
      { value: "grid", label: "Grid" },
      { value: "list", label: "List" },
    ],
  },
  "work.caseStudy": { label: "Words on every project page" },

  // Services page
  "servicesPage.chapter.caseLink": { help: "{project} is replaced by the project's name." },
  "servicesPage.models.items": { itemTitle: "title", itemNoun: "way of working" },
  "servicesPage.showProcess": { kind: "toggle", label: "Show the process section" },
  "servicesPage.showFaq": { kind: "toggle", label: "Show the questions section" },

  // About
  "about.story.milestones": { itemTitle: "title", itemNoun: "milestone" },
  "about.wall": { label: "The studio wall", help: "A pinboard visitors can rearrange: photos, notes, index cards, colour swatches and a stamp." },
  "about.wall.show": { kind: "toggle", label: "Show the wall" },
  "about.wall.items": { itemTitle: "text", itemNoun: "pinned item" },
  "about.wall.items.*.kind": {
    kind: "select",
    label: "What it is",
    options: [
      { value: "photo", label: "Photograph (with a caption)" },
      { value: "note", label: "Sticky note" },
      { value: "card", label: "Index card (first line is the heading)" },
      { value: "swatch", label: "Colour swatch (tap copies the colour)" },
      { value: "stamp", label: "Stamp" },
    ],
  },
  "about.wall.items.*.text": { label: "Words", kind: "textarea", help: "Caption, note or card text. Swatch: the colour's name." },
  "about.wall.items.*.image": { kind: "image", label: "Photograph", help: "Photos only." },
  "about.wall.items.*.color": { label: "Colour", help: "A hex colour like #8E9A8B — the note's paper, the swatch or the stamp's ink." },
  "about.wall.items.*.x": { label: "Across (% from the left)" },
  "about.wall.items.*.y": { label: "Down (% from the top)" },
  "about.wall.items.*.rotate": { label: "Tilt (degrees)" },
  "contact.call": { label: "Book a call", help: "Visitors pick a day and time (shown in their time zone) and request it by email." },
  "contact.call.show": { kind: "toggle", label: "Show call booking" },
  "contact.call.days": { label: "How many working days ahead" },
  "contact.call.slots": { kind: "stringList", label: "Times offered (studio time, 24h, e.g. 14:30)" },
  "contact.call.subject": { help: "{when} is replaced by the chosen day and time." },
  "contact.call.body": { kind: "textarea", help: "{when} is the time in the visitor's zone, {studio} the same time in studio time." },
  "contact.card": { label: "Business card", help: "Flips over; “Save to contacts” downloads the studio's contact card (from Studio & SEO)." },
  "contact.card.show": { kind: "toggle", label: "Show the card" },
  "contact.card.phone": { label: "Phone number (optional)", help: "Printed on the card and saved with the contact." },
  "about.founders.writeLabel": { help: "{name} is replaced by each person's first name." },

  // Contact
  "contact.form.needs": { kind: "stringList", label: "“What do you need?” options" },
  "contact.form.budgets": { kind: "stringList", label: "Budget options" },
  "contact.form.timelines": { kind: "stringList", label: "Timeline options" },
  "contact.form.sentText": { help: "{email} is replaced by the studio email." },
  "contact.next.items": { itemTitle: "title", itemNoun: "step" },
  "contact.showFaq": { kind: "toggle", label: "Show the questions section" },

  // Legal
  "privacy.sections": { itemTitle: "heading", itemNoun: "section" },
  "terms.sections": { itemTitle: "heading", itemNoun: "section" },
  "privacy.sections.*.paragraphs": { help: "{email} is replaced by the studio email." },
  "terms.sections.*.paragraphs": { help: "{email} is replaced by the studio email." },
  "notFound.links": { itemTitle: "label", itemNoun: "link" },

  // Collections
  "services.items": { itemTitle: "title", itemNoun: "service" },
  "services.items.*.number": { label: "Number" },
  "services.items.*.disciplines": { label: "Specialisms", help: "Separate with “ / ”." },
  "services.items.*.deliverables": { kind: "stringList", label: "What you get" },
  "services.items.*.outcome": { label: "Proof (one number from real work)" },
  "services.items.*.graphic": { kind: "select", label: "Drawing on the services page", options: [...GRAPHIC_OPTIONS, { value: "none", label: "None — show the image instead" }] },
  "services.items.*.caseSlug": { kind: "project", label: "Case study it links to" },
  "services.items.*.from": { label: "Investment" },
  "testimonials.items": { itemTitle: "name", itemNoun: "testimonial" },
  "testimonials.items.*.quote": { kind: "textarea" },
  "faqs.items": { itemTitle: "question", itemNoun: "question" },
  "faqs.items.*.answer": { kind: "textarea" },
  "process.items": { itemTitle: "title", itemNoun: "stage" },
  "process.items.*.deliverables": { kind: "stringList", label: "Deliverables" },
  "clients.items": { itemTitle: "name", itemNoun: "client" },
  "stats.items": { itemTitle: "label", itemNoun: "number" },
  "stats.items.*.prefix": { label: "Before the number" },
  "stats.items.*.suffix": { label: "After the number" },
  "archive.items": { itemTitle: "title", itemNoun: "project" },
  "projectFiles.items": { itemTitle: "label", itemNoun: "folder" },
  "projectFiles.items.*.id": { kind: "hidden" },
  "projectFiles.items.*.label": { label: "Tab name" },
  "projectFiles.items.*.title": { label: "Folder title" },
  "projectFiles.items.*.subtitle": { label: "Folder subtitle" },
  "projectFiles.items.*.line": { label: "Folder small print" },
  "projectFiles.items.*.footer": { label: "Folder footer" },
  "projectFiles.items.*.summary": { label: "Text under the tabs", kind: "textarea" },
  "projectFiles.items.*.sheets": { itemTitle: "title", itemNoun: "sheet" },
  "team.items": { itemTitle: "name", itemNoun: "person" },
  "team.items.*.badge": { label: "Badge on the card" },
  "team.items.*.email": { label: "Email (optional)", help: "Leave empty to use the studio address." },

  // Projects
  "project.liveUrl": {
    label: "Live site address",
    help: "If the project is online, paste its address (https://…). A link to it shows at the top of the project page.",
  },
  "project.facts": { itemTitle: "label", itemNoun: "fact" },
  "project.blocks.*.steps": { itemTitle: "title", itemNoun: "step" },
  "project.blocks.*.steps.*.at": { label: "Starts at (0–1)", help: "How far through the drawing this step begins." },
  "project.blocks.*.items": { itemNoun: "item" },
  "project.blocks.*.pair": { itemTitle: "alt", itemNoun: "image" },
  "project.blocks.*.graphic": { kind: "select", label: "Drawing", options: GRAPHIC_OPTIONS },
  "project.blocks.*.tone": {
    kind: "select",
    label: "Background",
    options: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
    ],
  },
  "project.blocks.*.size": {
    kind: "select",
    label: "Size",
    options: [
      { value: "full", label: "Full screen, edge to edge" },
      { value: "wide", label: "Inside the page margins" },
    ],
  },
  "project.blocks.*.captions": { kind: "toggle", label: "Show figure captions under the pair" },
  "project.blocks.*.src": { kind: "video", label: "Video file" },
  "project.blocks.*.approach": { kind: "textarea" },
  "project.blocks.*.approachLabel": { label: "Approach label" },
  "project.blocks.*.quote": { kind: "textarea" },
  "project.blocks.*.id": { kind: "hidden" },
  "project.blocks.*.type": { kind: "hidden" },
  "project.blocks.*.hidden": { kind: "hidden" },
  "project.blocks.*.label": { label: "Section label", help: "Small, above the section — e.g. “02 Process”." },
  "project.blocks.*.wide": { label: "Full-screen image" },
  "project.blocks.*.items.*.kicker": { label: "Kicker", help: "e.g. First, Then, Finally." },
  "project.blocks.*.items.*.from": { label: "Count from", help: "Counts from this to the number. 0 counts up." },
  "project.blocks.*.items.*.prefix": { label: "Before the number" },
  "project.blocks.*.items.*.suffix": { label: "After the number" },
  "project.facts.*.label": { label: "Label" },
  "project.facts.*.value": { label: "Value" },
};

/** Long-form text fields, regardless of length. */
const LONG = new Set(["text", "muted", "lead", "description", "answer", "quote", "summary", "headline", "approach", "caption", "note", "sentText", "sentDirectText", "sendNote", "submitNote", "line", "outcome", "title"]);

const humanise = (k: string) =>
  k
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/\b([A-Z])([a-z]+)/g, (m, a: string, b: string, i: number) => (i === 0 ? m : a.toLowerCase() + b));

/** Look a hint up for a path like ["home","hero","slides",2,"src"]. */
export function hintFor(path: (string | number)[]): Hint {
  const parts = path.map((p) => (typeof p === "number" ? "*" : p));
  const full = parts.join(".");
  const key = String(parts[parts.length - 1]);
  // Most specific first: the full path, then the path with list positions
  // generalised already, then the bare key.
  return { ...(HINTS[key] ?? {}), ...(HINTS[full] ?? {}) };
}

export function labelFor(path: (string | number)[]): string {
  const h = hintFor(path);
  if (h.label) return h.label;
  const key = path[path.length - 1];
  return typeof key === "number" ? `#${key + 1}` : humanise(String(key));
}

const IMAGE_KEYS = /^(image|cover|photo|previewImage|poster|posterMobile)$/;

export function kindFor(path: (string | number)[], value: unknown): FieldKind {
  const h = hintFor(path);
  if (h.kind) return h.kind;
  const key = String(path[path.length - 1]);
  if (typeof value === "boolean") return "toggle";
  if (typeof value === "number") return "number";
  if (Array.isArray(value)) {
    const sample = value[0];
    if (sample === undefined || typeof sample === "string") return "stringList";
    return "list";
  }
  if (value && typeof value === "object") return "group";
  if (IMAGE_KEYS.test(key)) return "image";
  if (key === "href" || key.endsWith("Href")) return "link";
  if (typeof value === "string" && (LONG.has(key) ? value.length > 60 : value.length > 90)) return "textarea";
  return "text";
}

/** A blank copy of a value, for "Add" in lists. */
export function blankOf<T>(v: T): T {
  if (typeof v === "string") return "" as T;
  if (typeof v === "number") return 0 as T;
  if (typeof v === "boolean") return false as T;
  if (Array.isArray(v)) return [] as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = blankOf(x);
    return out as T;
  }
  return v;
}

/* Project page blocks -------------------------------------------------- */
export const BLOCKS: Record<BlockType, { name: string; about: string }> = {
  brief: { name: "Brief", about: "The problem in a sentence, then the approach — the approach fills in as you scroll." },
  motion: { name: "In motion", about: "A pinned, scroll-played drawing with numbered steps beside it." },
  chapters: { name: "Chapters", about: "Moves in the order they happened, each with an image that stays pinned." },
  gallery: { name: "Gallery", about: "One full-screen image, then a pair set against each other." },
  image: { name: "Image", about: "A single image, full screen or inside the margins, with a caption." },
  imagePair: { name: "Image pair", about: "Two images side by side, each with a caption." },
  text: { name: "Text", about: "A heading and paragraphs, light or dark." },
  results: { name: "Results", about: "Numbers that count up, each with a label and a note." },
  quote: { name: "Quote", about: "What the client said, with their name and role." },
  video: { name: "Video", about: "An MP4 that plays muted on a loop, with controls." },
};

const id = () => Math.random().toString(36).slice(2, 9);

export function newBlock(type: BlockType): Block {
  switch (type) {
    case "brief":
      return { id: id(), type, label: "Brief", title: "The brief.", text: "", approachLabel: "Approach", approach: "" };
    case "motion":
      return {
        id: id(),
        type,
        label: "In motion",
        title: "The work, in motion.",
        muted: "Scroll to play it through.",
        graphic: "build",
        caption: "",
        steps: [
          { at: 0, title: "", text: "" },
          { at: 0.4, title: "", text: "" },
          { at: 0.66, title: "", text: "" },
        ],
      };
    case "chapters":
      return {
        id: id(),
        type,
        label: "Process",
        tone: "dark",
        title: "How it came together.",
        muted: "",
        items: [
          { kicker: "First", title: "", text: "", image: "", alt: "" },
          { kicker: "Then", title: "", text: "", image: "", alt: "" },
        ],
      };
    case "gallery":
      return { id: id(), type, wide: { image: "", alt: "" }, pair: [{ image: "", alt: "" }, { image: "", alt: "" }], captions: true };
    case "image":
      return { id: id(), type, image: "", alt: "", caption: "", size: "full" };
    case "imagePair":
      return { id: id(), type, items: [{ image: "", alt: "", caption: "" }, { image: "", alt: "", caption: "" }] };
    case "text":
      return { id: id(), type, label: "", tone: "light", title: "", muted: "", body: [""] };
    case "results":
      return {
        id: id(),
        type,
        label: "Results",
        title: "What changed.",
        muted: "",
        items: [{ value: 0, prefix: "", suffix: "", from: 0, label: "", note: "" }],
      };
    case "quote":
      return { id: id(), type, label: "Client", quote: "", name: "", role: "", company: "" };
    case "video":
      return { id: id(), type, src: "", poster: "", caption: "" };
  }
}

export const blankProject = () => ({
  slug: "new-project",
  title: "New project",
  client: "",
  year: String(new Date().getFullYear()),
  discipline: "",
  headline: "",
  summary: "",
  outcome: "",
  cover: "",
  coverAlt: "",
  coverCorner: "",
  facts: [
    { label: "Client", value: "" },
    { label: "Services", value: "" },
    { label: "Duration", value: "" },
    { label: "Year", value: String(new Date().getFullYear()) },
  ],
  blocks: [newBlock("brief"), newBlock("gallery"), newBlock("results")],
  seo: { title: "", description: "" },
});
