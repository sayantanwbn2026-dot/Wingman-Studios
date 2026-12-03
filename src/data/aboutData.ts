import { framerImage } from "./studioData";

/* Content for the About page: the story so far, and the two founders.
   Kept consistent with the rest of the site (founded 2019 in India, the
   founders' Stockholm and Copenhagen years, 68 projects). */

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
    title: "Agency side",
    place: "Stockholm",
    text: "Where we learned the trade — and how many decks a project can survive before anything ships.",
    image: framerImage("P6IQnaavzHj83nHeX0WeLpiy6g"),
  },
  {
    year: "2016",
    title: "Product & brand teams",
    place: "Copenhagen",
    text: "Three years client-side, inheriting agency work that looked finished and wasn't.",
    image: framerImage("kwFWlnaxm7piVsrjsSS1ywUP7M"),
  },
  {
    year: "2019",
    title: "Wingman Studio opens",
    place: "India",
    text: "One rule: the people who pitch the work are the people who make it.",
    image: framerImage("zq4QDpMUDSe8U6vC8q1kuHo"),
  },
  {
    year: "2026",
    title: "68 projects in",
    place: "India",
    text: "Still two founders on every project, with trusted collaborators for film, photography and copy.",
    image: framerImage("F5yWiHfXdEKV58XLl1gYOjqdA8I"),
  },
];

export interface Founder {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  line: string;
}

/* PLACEHOLDER NAMES — swap in the founders' real names and roles. */
export const FOUNDERS: Founder[] = [
  {
    name: "Aarav Menon",
    firstName: "Aarav",
    initials: "AM",
    role: "Co-founder · Brand & Strategy",
    line: "Leads positioning, identity and art direction.",
  },
  {
    name: "Ishita Rao",
    firstName: "Ishita",
    initials: "IR",
    role: "Co-founder · Web & Growth",
    line: "Leads engineering, performance and the marketing that runs on it.",
  },
];
