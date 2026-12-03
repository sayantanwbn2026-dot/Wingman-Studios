import { framerImage, PROJECT_FILES, SELECTED_WORKS, TESTIMONIALS, type Testimonial } from "./studioData";

/* Case studies: one per selected work. Copy is written from the claims the
   home page already makes about each project (pages rebuilt, build times,
   cost per booking, squads on the library), so the two never disagree.
   Replace with the real project details as they're cleared for publication. */

export interface CaseChapter {
  title: string;
  text: string;
  image: string;
  alt: string;
}

export interface CaseResult {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  note: string;
}

export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  year: string;
  discipline: string;
  services: string[];
  duration: string;
  /** One-line outcome shown in lists. */
  outcome: string;
  headline: string;
  cover: string;
  coverAlt: string;
  brief: string;
  approach: string;
  chapters: CaseChapter[];
  /** A full-bleed image, then a pair. */
  gallery: { wide: { image: string; alt: string }; pair: { image: string; alt: string }[] };
  results: CaseResult[];
  quote?: Testimonial;
}

const img = framerImage;
const work = (id: string) => SELECTED_WORKS.find((w) => w.id === id)!;
const quoteFor = (company: string) => TESTIMONIALS.find((t) => t.company === company);

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "northbound",
    title: "Northbound",
    client: "Northbound Outdoor",
    year: "2026",
    discipline: work("northbound").category,
    services: ["Headless commerce", "Next.js build", "Checkout", "Performance"],
    duration: "10 weeks",
    outcome: "Build time from an afternoon to nine minutes",
    headline:
      "A headless commerce replatform for an outdoor brand — 180 pages rebuilt, checkout rewritten, and a build that ships in nine minutes instead of an afternoon.",
    cover: work("northbound").image,
    coverAlt: work("northbound").alt,
    brief:
      "Northbound had outgrown a theme-based store. Every campaign meant a developer, every deploy took an afternoon, and the checkout quietly lost people on mobile.",
    approach:
      "We moved the catalogue to a headless CMS the marketing team could run themselves, rebuilt the storefront in Next.js against a strict performance budget, and rewrote checkout from the payment step backwards.",
    chapters: [
      {
        title: "Content the team can run",
        text: "A content model built around how Northbound actually sells — seasons, activities, kits — so a campaign page is an afternoon's editing, not a ticket.",
        image: img("F5yWiHfXdEKV58XLl1gYOjqdA8I"),
        alt: "Laptop on a white table showing the new storefront",
      },
      {
        title: "A storefront on a budget",
        text: "Every template shipped with a performance budget enforced in CI. 180 pages rebuilt, a median Lighthouse score of 97 at launch.",
        image: img("FcR74TwqXvO6c6TMNidBKdpl8Gw"),
        alt: "A laptop open on a table during build review",
      },
      {
        title: "Checkout, rewritten",
        text: "Three steps became one screen with saved details. We watched it for a fortnight after launch and fixed what real customers turned up.",
        image: img("TUi9hZ9ml7iFjT8UZojOLQR79ws"),
        alt: "Interface studies for the checkout flow",
      },
    ],
    gallery: {
      wide: { image: img("u8cKOof7zMVEiwvWxmtX5bWJ8Jk"), alt: "Mountain landscape above still water from the Northbound campaign" },
      pair: [
        { image: img("civJJJzJmV1MZqSd3y9nxjXg5c"), alt: "Northbound campaign still" },
        { image: img("kwFWlnaxm7piVsrjsSS1ywUP7M"), alt: "Fog over the sea and mountains along the coast" },
      ],
    },
    results: [
      { value: 180, label: "Pages rebuilt", note: "In ten weeks" },
      { value: 9, suffix: " min", label: "Build time, down from an afternoon", note: "Every deploy" },
      { value: 97, label: "Median Lighthouse at launch", note: "Mobile" },
    ],
    quote: quoteFor("Northbound"),
  },
  {
    slug: "kvartal",
    title: "Kvartal",
    client: "Kvartal Property",
    year: "2026",
    discipline: work("kvartal").category,
    services: ["Naming", "Wordmark", "Type system", "Guidelines"],
    duration: "6 weeks",
    outcome: "No guideline exceptions requested in six months",
    headline:
      "A full identity for a property developer — naming, wordmark, a type system built for signage, and a 60-page book the sales team actually uses.",
    cover: work("kvartal").image,
    coverAlt: work("kvartal").alt,
    brief:
      "A new developer with a strong site and no name to sell it under. The identity had to work on a hoarding at forty metres and in a sales deck at forty centimetres.",
    approach:
      "We started with the name, built the wordmark from the signage up, and wrote guidelines as answers to the questions the sales team would actually ask.",
    chapters: [
      {
        title: "A name with a place in it",
        text: "Kvartal — the quarter. Short enough for a hoarding, specific enough to own, and easy to say in every language the buyers speak.",
        image: img("epJjNhcHyg2cb2rGKJcizcSX3o"),
        alt: "Art direction and identity study",
      },
      {
        title: "Type built for signage",
        text: "A type system drawn for distance first: generous apertures, a heavy weight for wayfinding, and a text cut that survives a photocopier.",
        image: img("I1NQ7MhgJZAM7wsCJSvGGj4CFE"),
        alt: "Kvartal identity in print",
      },
      {
        title: "A book people open",
        text: "Sixty pages, organised by task rather than by asset. The most-used page is “I need a sign by Friday”.",
        image: img("zq4QDpMUDSe8U6vC8q1kuHo"),
        alt: "A wooden chair on a wooden floor in the sales suite",
      },
    ],
    gallery: {
      wide: { image: img("mRlzVX87wedDEcbUp4gbzYHA"), alt: "Campaign photography for the Kvartal launch" },
      pair: [
        { image: img("epJjNhcHyg2cb2rGKJcizcSX3o"), alt: "Identity study detail" },
        { image: img("iyxHK4kQaDDXe2IkOQ4l8Ht18"), alt: "Two white vases with red flowers in the show apartment" },
      ],
    },
    results: [
      { value: 60, label: "Pages in a book the team uses", note: "Guidelines" },
      { value: 0, label: "Guideline exceptions requested", note: "In six months" },
      { value: 6, suffix: " wks", label: "From brief to launch", note: "Name to signage" },
    ],
    quote: quoteFor("Kvartal"),
  },
  {
    slug: "lett-health",
    title: "Lett Health",
    client: "Lett Health Clinics",
    year: "2026",
    discipline: work("lett-health").category,
    services: ["Positioning", "Paid acquisition", "Lifecycle email", "Reporting"],
    duration: "2 quarters",
    outcome: "Cost per booked consultation down 54%",
    headline:
      "Positioning, paid acquisition and a lifecycle programme for a clinic group. Cost per booked consultation down by just over half in two quarters.",
    cover: work("lett-health").image,
    coverAlt: work("lett-health").alt,
    brief:
      "Lett Health came to us for a campaign. Their ads were competing on price against clinics twice their size, and every booking cost more than the last.",
    approach:
      "We rewrote the positioning before touching the media plan — then rebuilt paid search around the questions patients actually ask, and added the follow-up emails nobody had written.",
    chapters: [
      {
        title: "Positioning first",
        text: "Interviews with the receptionists who answer the phone all day gave us the line: the clinic that tells you what's wrong before it sells you anything.",
        image: img("pSgwzLdtBy6sGd1kRS87HlEE"),
        alt: "Campaign planning study",
      },
      {
        title: "Paid, rebuilt",
        text: "Fewer, sharper campaigns organised by symptom rather than service, each landing on a page that answers the question it was searched with.",
        image: img("mRlzVX87wedDEcbUp4gbzYHA"),
        alt: "Campaign photography study",
      },
      {
        title: "The emails nobody wrote",
        text: "A lifecycle programme for the gap between booking and appointment — the week where most no-shows used to happen.",
        image: img("P6IQnaavzHj83nHeX0WeLpiy6g"),
        alt: "Snow covered mountain in daylight from the campaign",
      },
    ],
    gallery: {
      wide: { image: img("iyxHK4kQaDDXe2IkOQ4l8Ht18"), alt: "Two white vases with red flowers in a Lett Health clinic" },
      pair: [
        { image: img("pSgwzLdtBy6sGd1kRS87HlEE"), alt: "Campaign planning wall" },
        { image: img("P6IQnaavzHj83nHeX0WeLpiy6g"), alt: "Campaign still of a snow-covered mountain" },
      ],
    },
    results: [
      { value: 54, suffix: "%", label: "Lower cost per booked consultation", note: "Two quarters" },
      { value: 2, label: "Quarters to get there", note: "2026" },
      { value: 1, label: "Report everyone reads", note: "Monthly" },
    ],
    quote: quoteFor("Lett Health"),
  },
  {
    slug: "havn",
    title: "Havn",
    client: "Havn Logistics",
    year: "2026",
    discipline: work("havn").category,
    services: ["Interface design", "Component library", "Documentation"],
    duration: "12 weeks",
    outcome: "Four squads shipping from one library",
    headline:
      "A design system and component library for a logistics product, shared by four squads and documented so nobody has to ask which button is the real one.",
    cover: work("havn").image,
    coverAlt: work("havn").alt,
    brief:
      "Four product squads, three versions of every button, and a design file nobody trusted. Shipping a new screen meant a week of arguing about spacing.",
    approach:
      "We audited every screen, agreed the decisions once, and built the components in code — so the library in the repo is the source of truth and the design file follows it.",
    chapters: [
      {
        title: "An honest audit",
        text: "Every screen in the product, printed and pinned. Forty-one button styles became three, and the squads chose them together.",
        image: img("TUi9hZ9ml7iFjT8UZojOLQR79ws"),
        alt: "Interface and product design study",
      },
      {
        title: "Built in code",
        text: "Components written in the squads' own stack, with tokens for colour, type and spacing — one source of truth instead of two that drift.",
        image: img("FcR74TwqXvO6c6TMNidBKdpl8Gw"),
        alt: "A laptop on a table during a component review",
      },
      {
        title: "Documentation as a product",
        text: "Usage notes written for the person in a hurry: when to use it, when not to, and the one example to copy.",
        image: img("F5yWiHfXdEKV58XLl1gYOjqdA8I"),
        alt: "MacBook on a white table showing the documentation site",
      },
    ],
    gallery: {
      wide: { image: img("kwFWlnaxm7piVsrjsSS1ywUP7M"), alt: "Fog over the sea and mountains along the coast" },
      pair: [
        { image: img("TUi9hZ9ml7iFjT8UZojOLQR79ws"), alt: "Component library detail" },
        { image: img("u8cKOof7zMVEiwvWxmtX5bWJ8Jk"), alt: "Mountain landscape above still water" },
      ],
    },
    results: [
      { value: 4, label: "Squads shipping from one library", note: "Since launch" },
      { value: 3, label: "Button styles, down from 41", note: "After the audit" },
      { value: 12, suffix: " wks", label: "Audit to adoption", note: "Including docs" },
    ],
  },
];

export const caseStudy = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);

/** Smaller projects without a written case study yet, from the project files. */
export const ARCHIVE = PROJECT_FILES.flatMap((file) =>
  file.sheets
    .filter((s) => !CASE_STUDIES.some((c) => c.title === s.title))
    .map((s) => ({ title: s.title, discipline: file.label, detail: s.detail, image: s.image, alt: s.alt }))
).filter((p, i, all) => all.findIndex((q) => q.title === p.title) === i);
