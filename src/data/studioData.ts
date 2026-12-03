export interface HeroSlide {
  id: string;
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  year: string;
  category: string;
  description: string;
  image: string;
  alt: string;
}

export interface MarqueeItem {
  id: string;
  slug: string;
  image: string;
  alt: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  disciplines: string;
  previewImage: string;
  previewAlt: string;
  /** What lands in the client's hands. */
  deliverables: string[];
  /** One measurable line from real work. */
  outcome: { value: string; label: string };
}

export interface CareerItem {
  period: string;
  role: string;
  location: string;
}

export interface MenuDestination {
  number: string;
  label: string;
  /** The page this lives on. */
  page: string;
  /** A section on that page, if it isn't the page itself. */
  targetId?: string;
  previewImage: string;
  previewAlt: string;
}

/** One sheet inside a project file folder. */
export interface FileSheet {
  image: string;
  alt: string;
  code: string;
  title: string;
  detail: string;
}

/** A discipline folder on the table in the Project Files section. */
export interface ProjectFile {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  line: string;
  footer: string;
  summary: string;
  sheets: FileSheet[];
}

export interface ProcessStep {
  number: string;
  title: string;
  duration: string;
  description: string;
  deliverables: string[];
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
  note: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

const IMG = "https://framerusercontent.com/images/";
const full = (id: string) => `${IMG}${id}.jpg?width=2752&height=1536`;
const mid = (id: string) => `${IMG}${id}.jpg?scale-down-to=1024&width=2752&height=1536`;
/** Full-size Framer image URL by id; pair with `srcSetFor` + `sizes`. */
export const framerImage = full;

/** Responsive candidates for a Framer-hosted image, so the browser decodes no
 *  more pixels than the slot needs. Decoding the 2752px originals for small
 *  tiles was the biggest single source of scroll hitches. Pair with `sizes`. */
export function srcSetFor(src: string): string | undefined {
  if (!src.startsWith(IMG)) return undefined;
  const base = src.split("?")[0];
  return [
    `${base}?scale-down-to=512&width=2752&height=1536 512w`,
    `${base}?scale-down-to=1024&width=2752&height=1536 1024w`,
    `${base}?scale-down-to=2048&width=2752&height=1536 2048w`,
    `${base}?width=2752&height=1536 2752w`,
  ].join(", ");
}

export const PRELOADER_FRAMES: { src: string; alt: string }[] = [
  { src: mid("civJJJzJmV1MZqSd3y9nxjXg5c"), alt: "" },
  { src: mid("I1NQ7MhgJZAM7wsCJSvGGj4CFE"), alt: "" },
  { src: mid("iyxHK4kQaDDXe2IkOQ4l8Ht18"), alt: "" },
  { src: mid("P6IQnaavzHj83nHeX0WeLpiy6g"), alt: "" },
  { src: mid("zq4QDpMUDSe8U6vC8q1kuHo"), alt: "" },
  { src: mid("kwFWlnaxm7piVsrjsSS1ywUP7M"), alt: "" },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "01",
    type: "image",
    src: full("kwFWlnaxm7piVsrjsSS1ywUP7M"),
    alt: "Fog over the sea and mountains along the coast",
  },
  {
    id: "02",
    type: "video",
    src: "https://framerusercontent.com/assets/QbMl7Fx0JBpk5ewkU43GeKrvMBM.mp4",
    poster: full("civJJJzJmV1MZqSd3y9nxjXg5c"),
    alt: "Moving sequence from a Wingman Studio brand campaign",
  },
  {
    id: "03",
    type: "image",
    src: full("u8cKOof7zMVEiwvWxmtX5bWJ8Jk"),
    alt: "Mountain landscape above still water",
  },
  {
    id: "04",
    type: "video",
    src: "https://framerusercontent.com/assets/yWx9lQviilS6y3bIy7tHiDIiY.mp4",
    poster: full("u8cKOof7zMVEiwvWxmtX5bWJ8Jk"),
    alt: "Atmospheric motion sequence from a Wingman Studio launch film",
  },
];

export const SELECTED_WORKS: ProjectItem[] = [
  {
    id: "northbound",
    slug: "/work/northbound",
    title: "Northbound",
    year: "2026",
    category: "Web Development",
    description:
      "A headless commerce replatform for an outdoor brand: 180 pages rebuilt, checkout rewritten, and a build that ships in nine minutes instead of an afternoon.",
    image: full("civJJJzJmV1MZqSd3y9nxjXg5c"),
    alt: "Cover image for the Northbound commerce platform case file",
  },
  {
    id: "kvartal",
    slug: "/work/kvartal",
    title: "Kvartal",
    year: "2026",
    category: "Branding",
    description:
      "A full identity for a property developer — naming, wordmark, a type system built for signage, and a 60-page book the sales team actually uses.",
    image: full("I1NQ7MhgJZAM7wsCJSvGGj4CFE"),
    alt: "Cover image for the Kvartal identity case file",
  },
  {
    id: "lett-health",
    slug: "/work/lett-health",
    title: "Lett Health",
    year: "2026",
    category: "Marketing",
    description:
      "Positioning, paid acquisition and a lifecycle programme for a clinic group. Cost per booked consultation down by just over half in two quarters.",
    image: full("iyxHK4kQaDDXe2IkOQ4l8Ht18"),
    alt: "Cover image for the Lett Health growth case file",
  },
  {
    id: "havn",
    slug: "/work/havn",
    title: "Havn",
    year: "2026",
    category: "Product & Systems",
    description:
      "A design system and component library for a logistics product, shared by four squads and documented so nobody has to ask which button is the real one.",
    image: full("kwFWlnaxm7piVsrjsSS1ywUP7M"),
    alt: "Cover image for the Havn design system case file",
  },
];

export const MARQUEE_IMAGES: MarqueeItem[] = [
  { id: "m1", slug: "/work/northbound", image: mid("civJJJzJmV1MZqSd3y9nxjXg5c"), alt: "" },
  { id: "m2", slug: "/work/kvartal", image: mid("I1NQ7MhgJZAM7wsCJSvGGj4CFE"), alt: "" },
  { id: "m3", slug: "/work/lett-health", image: mid("iyxHK4kQaDDXe2IkOQ4l8Ht18"), alt: "" },
  { id: "m4", slug: "/work/havn", image: mid("kwFWlnaxm7piVsrjsSS1ywUP7M"), alt: "" },
  { id: "m5", slug: "/work/fjell", image: mid("P6IQnaavzHj83nHeX0WeLpiy6g"), alt: "" },
  { id: "m6", slug: "/work/rosa", image: mid("zq4QDpMUDSe8U6vC8q1kuHo"), alt: "" },
  { id: "m7", slug: "/work/store-steg", image: mid("F5yWiHfXdEKV58XLl1gYOjqdA8I"), alt: "" },
  { id: "m8", slug: "/work/neste", image: mid("FcR74TwqXvO6c6TMNidBKdpl8Gw"), alt: "" },
];

export const SERVICES: ServiceItem[] = [
  {
    number: "01",
    title: "Web Development",
    description:
      "Marketing sites, commerce and web apps built on React, Next.js and a headless CMS your team can edit without filing a ticket. Shipped with tests, analytics and a performance budget we hold ourselves to.",
    disciplines: "Next.js / Headless CMS / Commerce / Web apps",
    previewImage: mid("F5yWiHfXdEKV58XLl1gYOjqdA8I"),
    previewAlt: "Macbook on a white table",
    deliverables: ["Marketing site or platform", "Headless CMS set-up", "Performance budget & analytics"],
    outcome: { value: "97", label: "Median Lighthouse score at launch" },
  },
  {
    number: "02",
    title: "Branding & Identity",
    description:
      "Naming, wordmark, type system, art direction and the guidelines that keep it all intact once twelve other people start using it.",
    disciplines: "Naming / Identity / Type systems / Guidelines",
    previewImage: mid("epJjNhcHyg2cb2rGKJcizcSX3o"),
    previewAlt: "Art direction and identity study",
    deliverables: ["Name & wordmark", "Type and colour system", "Guidelines your team will use"],
    outcome: { value: "0", label: "Guideline exceptions requested at Kvartal in six months" },
  },
  {
    number: "03",
    title: "Marketing & Growth",
    description:
      "Positioning and messaging first, then the campaigns that carry it: paid acquisition, SEO, lifecycle email and reporting that answers what actually worked.",
    disciplines: "Positioning / Paid / SEO / Lifecycle",
    previewImage: mid("pSgwzLdtBy6sGd1kRS87HlEE"),
    previewAlt: "Campaign planning study",
    deliverables: ["Positioning & messaging", "Paid, SEO and lifecycle", "Reporting that shows its working"],
    outcome: { value: "−54%", label: "Cost per booked consultation, Lett Health" },
  },
  {
    number: "04",
    title: "Product & Design Systems",
    description:
      "Interface design, prototypes and component libraries built in code — one source of truth for design and engineering instead of two that drift apart.",
    disciplines: "UI design / Prototypes / Component libraries",
    previewImage: mid("TUi9hZ9ml7iFjT8UZojOLQR79ws"),
    previewAlt: "Interface and product design study",
    deliverables: ["Interface design", "Coded component library", "Living documentation"],
    outcome: { value: "4", label: "Squads shipping from one Havn library" },
  },
];

export const PROJECT_FILES: ProjectFile[] = [
  {
    id: "web",
    label: "Web Development",
    title: "File 01",
    subtitle: "Web development",
    line: "Wingman Studio · 2026",
    footer: "Four builds",
    summary:
      "Platforms, commerce and web apps. Each sheet is a build we shipped and still maintain.",
    sheets: [
      {
        image: mid("civJJJzJmV1MZqSd3y9nxjXg5c"),
        alt: "Northbound commerce platform cover",
        code: "Build 01",
        title: "Northbound",
        detail: "Headless commerce",
      },
      {
        image: mid("F5yWiHfXdEKV58XLl1gYOjqdA8I"),
        alt: "Macbook on a white table",
        code: "Build 02",
        title: "Store Steg",
        detail: "Next.js platform",
      },
      {
        image: mid("FcR74TwqXvO6c6TMNidBKdpl8Gw"),
        alt: "A laptop on a table",
        code: "Build 03",
        title: "Neste",
        detail: "Booking web app",
      },
      {
        image: mid("kwFWlnaxm7piVsrjsSS1ywUP7M"),
        alt: "Havn logistics product cover",
        code: "Build 04",
        title: "Havn",
        detail: "Component library",
      },
    ],
  },
  {
    id: "branding",
    label: "Branding",
    title: "File 02",
    subtitle: "Branding & identity",
    line: "Wingman Studio · 2026",
    footer: "Four identities",
    summary:
      "Names, marks and type systems, with the guidelines that keep them standing up in the wild.",
    sheets: [
      {
        image: mid("I1NQ7MhgJZAM7wsCJSvGGj4CFE"),
        alt: "Kvartal identity cover",
        code: "Mark 01",
        title: "Kvartal",
        detail: "Property identity",
      },
      {
        image: mid("epJjNhcHyg2cb2rGKJcizcSX3o"),
        alt: "Art direction and identity study",
        code: "Mark 02",
        title: "Grane",
        detail: "Atelier rebrand",
      },
      {
        image: mid("zq4QDpMUDSe8U6vC8q1kuHo"),
        alt: "A wooden chair on a wooden floor",
        code: "Mark 03",
        title: "Nord",
        detail: "Ceramics house",
      },
      {
        image: mid("iyxHK4kQaDDXe2IkOQ4l8Ht18"),
        alt: "Two white vases with red flowers in them",
        code: "Mark 04",
        title: "Linnea",
        detail: "Workshop identity",
      },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    title: "File 03",
    subtitle: "Marketing & growth",
    line: "Wingman Studio · 2026",
    footer: "Four programmes",
    summary:
      "Positioning, campaigns and lifecycle work — the numbers each one moved are on the sheet.",
    sheets: [
      {
        image: mid("P6IQnaavzHj83nHeX0WeLpiy6g"),
        alt: "Snow covered mountain during daytime",
        code: "Run 01",
        title: "Lett Health",
        detail: "−54% cost per booking",
      },
      {
        image: mid("mRlzVX87wedDEcbUp4gbzYHA"),
        alt: "Campaign photography study",
        code: "Run 02",
        title: "Halden",
        detail: "Launch campaign",
      },
      {
        image: mid("pSgwzLdtBy6sGd1kRS87HlEE"),
        alt: "Campaign planning study",
        code: "Run 03",
        title: "Bevegelse",
        detail: "Festival season",
      },
      {
        image: mid("TUi9hZ9ml7iFjT8UZojOLQR79ws"),
        alt: "Lifecycle programme study",
        code: "Run 04",
        title: "Kvartal",
        detail: "Lifecycle email",
      },
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Orientation",
    duration: "Week 1",
    description:
      "We read what you already have — analytics, sales calls, the last agency's deck — and talk to the people who answer customer questions all day. You get a written point of view, not a workshop.",
    deliverables: ["Audit", "Positioning note", "Scope and budget"],
  },
  {
    number: "02",
    title: "Direction",
    duration: "Weeks 2—3",
    description:
      "Two routes, each taken far enough to judge: wordmark, type, colour, voice, and a page or screen that shows how it behaves. You pick one, we refine it.",
    deliverables: ["Two routes", "Key screens", "Messaging"],
  },
  {
    number: "03",
    title: "Build",
    duration: "Weeks 4—9",
    description:
      "Design and engineering in the same repo, shipping to a staging URL you can open any day of the week. Weekly demos, no month-long silences.",
    deliverables: ["Design system", "Production build", "CMS and training"],
  },
  {
    number: "04",
    title: "Launch & after",
    duration: "Ongoing",
    description:
      "We launch, watch the numbers for a fortnight and fix what the real world turns up. Then a monthly retainer, or a clean handover with documentation. Your call.",
    deliverables: ["Launch plan", "Analytics", "Retainer or handover"],
  },
];

export const STUDIO_STATS: StatItem[] = [
  { value: 97, suffix: "", label: "Median Lighthouse", note: "On launch" },
  { value: 54, suffix: "%", label: "Lower cost per booking", note: "Lett Health, 2026" },
  { value: 12, suffix: "", label: "Weeks for a full site", note: "Start to launch" },
  { value: 2, suffix: "", label: "Founders on every project", note: "Since day one" },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "They rebuilt the site in ten weeks and then spent a fortnight making sure it actually held up. The checkout stopped losing people in the second week.",
    name: "Marte Owren",
    role: "Head of Digital",
    company: "Northbound",
  },
  {
    quote:
      "The identity survived contact with our own team, which is the only test that matters. Six months on, nobody has asked for an exception to the guidelines.",
    name: "Jonas Helle",
    role: "Managing Director",
    company: "Kvartal",
  },
  {
    quote:
      "We came for a campaign and got our positioning rewritten first. Annoying for a week, right for everything that followed.",
    name: "Siri Lund",
    role: "Marketing Lead",
    company: "Lett Health",
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "What does a project cost?",
    answer:
      "Identity work starts around €18k, a marketing site around €25k, and platform or product builds from €60k. We quote a fixed scope after the first week, so the number you see is the number you pay.",
  },
  {
    question: "How long does it take?",
    answer:
      "A focused identity runs four to six weeks. A full site is eight to twelve. Platform work depends on how much of your current stack we keep — we tell you that at the end of orientation, not at the end of the project.",
  },
  {
    question: "Do you work with our in-house team?",
    answer:
      "Often. We can lead, or sit inside your sprints and hand over as we go. Either way the work lives in your repo and your CMS from the first week, not ours.",
  },
  {
    question: "Who actually does the work?",
    answer:
      "The people you meet in the first call. We are a small studio on purpose — two founders on every project, with trusted collaborators for film, photography and copy.",
  },
  {
    question: "Can you take over an existing site?",
    answer:
      "Yes, if it's built on something we can reasonably maintain. We'll audit it first and tell you honestly whether to improve it or replace it; we have talked clients out of rebuilds more than once.",
  },
  {
    question: "What happens after launch?",
    answer:
      "Two weeks of close monitoring are included. After that, a monthly retainer for continued work, or a documented handover with training for your team.",
  },
];

export const STUDIO_PORTRAIT = {
  src: full("4upph6pLotT6Yrk2S7Uuh8p6Eww"),
  alt: "The Wingman Studio team at work in the studio in India",
};

export const CAREER_HISTORY: CareerItem[] = [
  { period: "2026 — Now", role: "Wingman Studio", location: "India" },
  { period: "2016 — 2026", role: "Product & Brand teams", location: "Copenhagen" },
  { period: "2012 — 2016", role: "Agency side", location: "Stockholm" },
];

export const SELECTED_CLIENTS: string[] = [
  "Northbound",
  "Kvartal",
  "Lett Health",
  "Havn Logistics",
  "Grane Atelier",
  "Halden Outerwear",
  "Nord Ceramics",
  "Bevegelse Festival",
];

export const MENU_DESTINATIONS: MenuDestination[] = [
  {
    number: "01",
    label: "Home",
    page: "/",
    previewImage: mid("jo93R83Vd9E0Rh1JcLD6MVV7Zs"),
    previewAlt: "Wingman Studio home preview",
  },
  {
    number: "02",
    label: "Work",
    page: "/work",
    previewImage: mid("HUpzqnIpxDQkfbLKs0w3LMIAg"),
    previewAlt: "Wingman Studio selected work preview",
  },
  {
    number: "03",
    label: "Services",
    page: "/services",
    previewImage: mid("TUi9hZ9ml7iFjT8UZojOLQR79ws"),
    previewAlt: "Interface and product design study",
  },
  {
    number: "04",
    label: "About",
    page: "/about",
    previewImage: mid("mRlzVX87wedDEcbUp4gbzYHA"),
    previewAlt: "About Wingman Studio",
  },
  {
    number: "05",
    label: "Contact",
    page: "/contact",
    previewImage: mid("wsdu6FtKtG9BBt96K4h2Ho7E4"),
    previewAlt: "Wingman Studio contact preview",
  },
];

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "GitHub", href: "https://github.com" },
];

export const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
];

export const STUDIO_EMAIL = "hello@wingman.studio";
