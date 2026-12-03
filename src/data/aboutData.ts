import { framerImage } from "./studioData";

/* Content for the About page. Facts here are kept consistent with the rest of
   the site (founded 2019, two founders and four specialists, 68 projects,
   the founders' Stockholm and Copenhagen years). */

export const ABOUT_CHAPTERS = [
  { id: "origin", number: "01", label: "Origin" },
  { id: "beliefs", number: "02", label: "Beliefs" },
  { id: "people", number: "03", label: "People" },
  { id: "hours", number: "04", label: "Hours" },
  { id: "facts", number: "05", label: "Fact sheet" },
  { id: "join", number: "06", label: "Join" },
] as const;

export const ABOUT_MANIFESTO =
  "Your brand is the one people remember. Our job is to make sure it lands: a site that loads before anyone gets bored, an identity your own team can use without us, and marketing that answers to the same numbers as everything else. We fly alongside, not out front.";

export interface Milestone {
  year: string;
  title: string;
  place: string;
  text: string;
  image: string;
}

export const MILESTONES: Milestone[] = [
  {
    year: "2012",
    image: framerImage("P6IQnaavzHj83nHeX0WeLpiy6g"),
    title: "Agency side",
    place: "Stockholm",
    text: "Where the founders learned the trade — and learned how many decks a project can survive before anything ships.",
  },
  {
    year: "2016",
    image: framerImage("kwFWlnaxm7piVsrjsSS1ywUP7M"),
    title: "Product & brand teams",
    place: "Copenhagen",
    text: "Three years on the client side, inheriting agency work that looked finished and wasn't. The lesson stuck: hand over things people can actually run.",
  },
  {
    year: "2019",
    image: framerImage("zq4QDpMUDSe8U6vC8q1kuHo"),
    title: "Wingman Studio opens",
    place: "India",
    text: "Two founders, one rule: the people who pitch the work are the people who make it. Web, brand and growth under one roof, so nothing gets lost between agencies.",
  },
  {
    year: "2026",
    image: framerImage("F5yWiHfXdEKV58XLl1gYOjqdA8I"),
    title: "Six people, 68 projects",
    place: "India",
    text: "Still small on purpose. Two founders, four specialists, and trusted collaborators for film, photography and copy — the same people you meet on the first call.",
  },
];

export interface Belief {
  claim: string;
  practice: string;
}

export const BELIEFS: Belief[] = [
  {
    claim: "The people you meet do the work.",
    practice:
      "No account managers and no hand-off to a junior team after the pitch. You have the founders' numbers from week one.",
  },
  {
    claim: "Show it working, not on slides.",
    practice:
      "Every project runs on a staging URL you can open any day. Weekly demos replace monthly decks.",
  },
  {
    claim: "One team, one set of numbers.",
    practice:
      "Brand, site and marketing answer to the same metrics, so nobody wins their part while the whole loses.",
  },
  {
    claim: "Fixed scope, honest maths.",
    practice:
      "We quote after orientation week. The number you see is the number you pay — and we'll say so if you don't need us.",
  },
  {
    claim: "Leave it runnable.",
    practice:
      "Your repo, your CMS and your accounts from day one, with documentation good enough to replace us.",
  },
];

export const WONT_DO: string[] = [
  "Forty logo options in a pitch deck",
  "Hand you to a junior team after the pitch",
  "Dark patterns to juice a conversion rate",
  "Rebuild what only needed fixing",
  "Retainers that bill for being available",
];

export type Discipline = "Brand" | "Web" | "Growth" | "Strategy";

export interface Person {
  name: string;
  initials: string;
  role: string;
  discipline: Discipline;
  city: string;
  focus: string;
  founder?: boolean;
}

/* PLACEHOLDER TEAM — swap in the real names, roles and cities. The counts
   (two founders, four specialists) match the FAQ and the home page. */
export const PEOPLE: Person[] = [
  {
    name: "Aarav Menon",
    initials: "AM",
    role: "Co-founder, Creative Director",
    discipline: "Brand",
    city: "Bengaluru",
    focus: "Identity systems and art direction",
    founder: true,
  },
  {
    name: "Ishita Rao",
    initials: "IR",
    role: "Co-founder, Technical Director",
    discipline: "Web",
    city: "Bengaluru",
    focus: "Headless CMS, performance budgets",
    founder: true,
  },
  {
    name: "Kabir Sethi",
    initials: "KS",
    role: "Brand Designer",
    discipline: "Brand",
    city: "Mumbai",
    focus: "Type, motion and guidelines people use",
  },
  {
    name: "Meera Iyer",
    initials: "MI",
    role: "Growth Lead",
    discipline: "Growth",
    city: "Pune",
    focus: "Paid social, lifecycle email, measurement",
  },
  {
    name: "Rohan Das",
    initials: "RD",
    role: "Frontend Engineer",
    discipline: "Web",
    city: "Kolkata",
    focus: "Interfaces, animation, accessibility",
  },
  {
    name: "Tara Kapoor",
    initials: "TK",
    role: "Strategist & Copywriter",
    discipline: "Strategy",
    city: "New Delhi",
    focus: "Positioning and the words on the page",
  },
];

/* Studio hours in India Standard Time (UTC+5:30), Monday to Friday. */
export const STUDIO_HOURS = { open: 10, close: 19, utcOffsetMinutes: 330 } as const;

export interface Fact {
  label: string;
  value: number | string;
  pad?: number;
  suffix?: string;
  note: string;
}

export const FACTS: Fact[] = [
  { label: "Founded", value: 2019, note: "Two founders, one desk" },
  { label: "People", value: 6, pad: 2, note: "2 founders, 4 specialists" },
  { label: "Projects shipped", value: 68, note: "Sites, identities, campaigns" },
  { label: "Disciplines", value: 4, pad: 2, note: "Web, brand, marketing, systems" },
  { label: "Median Lighthouse", value: 97, note: "At launch" },
  { label: "First reply", value: "< 1 day", note: "Usually with questions" },
  { label: "Base", value: "India", note: "IST · UTC+5:30" },
  { label: "Open roles", value: 0, pad: 2, note: "Collaborators always welcome" },
];

export const HIRING_STEPS = [
  { title: "Write to us", text: "A few lines and two things you made that you're proud of. No cover-letter theatre." },
  { title: "A real conversation", text: "An hour with both founders about the work, not a quiz." },
  { title: "A paid trial", text: "A small, paid piece of real work, so we both find out how it feels." },
];

export interface StudioFrame {
  image: string;
  alt: string;
  caption: string;
  shape: "portrait" | "landscape";
}

/* Studio, in frames: a contact sheet of the room and the work on its walls. */
export const STUDIO_FRAMES: StudioFrame[] = [
  { image: framerImage("iyxHK4kQaDDXe2IkOQ4l8Ht18"), alt: "Two white vases with red flowers on a table", caption: "Flowers on the long table", shape: "portrait" },
  { image: framerImage("FcR74TwqXvO6c6TMNidBKdpl8Gw"), alt: "A laptop open on a table", caption: "Mid-review, Tuesday", shape: "landscape" },
  { image: framerImage("epJjNhcHyg2cb2rGKJcizcSX3o"), alt: "Art direction and identity study", caption: "The wall that's never finished", shape: "portrait" },
  { image: framerImage("mRlzVX87wedDEcbUp4gbzYHA"), alt: "Campaign photography study", caption: "Campaign day", shape: "landscape" },
  { image: framerImage("TUi9hZ9ml7iFjT8UZojOLQR79ws"), alt: "Interface and product design study", caption: "Interface studies", shape: "portrait" },
  { image: framerImage("I1NQ7MhgJZAM7wsCJSvGGj4CFE"), alt: "Identity work for Kvartal", caption: "Kvartal, in print", shape: "landscape" },
];
