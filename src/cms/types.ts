/* Shapes of the content the CMS edits. Page and collection documents are
   typed from their seed (see ./seed); projects are typed here because each
   project page is built from a list of blocks the editor arranges. */

export interface ImageRef {
  image: string;
  alt: string;
}

export interface Fact {
  label: string;
  value: string;
}

export interface ResultItem {
  value: number;
  /** Shown before the number, e.g. "−". */
  prefix?: string;
  /** Shown after the number, e.g. "%" or " min". */
  suffix?: string;
  /** Count down from this number instead of up from zero (e.g. 41 → 3). */
  from?: number;
  label: string;
  note: string;
}

export type Tone = "light" | "dark";

/** The scroll-played drawings available for the "In motion" block. */
export type GraphicKey = "build" | "brand" | "growth" | "system";

export interface GraphicStepText {
  /** Where in the drawing this step starts, 0–1. */
  at: number;
  title: string;
  text: string;
}

interface BlockBase {
  /** Stable id so the editor can reorder blocks safely. */
  id: string;
  /** Hidden blocks stay in the editor but aren't shown on the site. */
  hidden?: boolean;
  /** Short label above the section, e.g. "01 Brief". */
  label?: string;
}

export interface BriefBlock extends BlockBase {
  type: "brief";
  title: string;
  text: string;
  approachLabel: string;
  approach: string;
}

export interface MotionBlock extends BlockBase {
  type: "motion";
  title: string;
  muted: string;
  graphic: GraphicKey;
  caption: string;
  steps: GraphicStepText[];
}

export interface ChaptersBlock extends BlockBase {
  type: "chapters";
  tone: Tone;
  title: string;
  muted: string;
  items: { kicker: string; title: string; text: string; image: string; alt: string }[];
}

export interface GalleryBlock extends BlockBase {
  type: "gallery";
  wide: ImageRef;
  pair: ImageRef[];
  /** Show "Fig. 05  caption" under the pair. */
  captions: boolean;
}

export interface ImageBlock extends BlockBase {
  type: "image";
  image: string;
  alt: string;
  caption: string;
  /** full: edge to edge, one screen tall. wide: inside the margins. */
  size: "full" | "wide";
}

export interface ImagePairBlock extends BlockBase {
  type: "imagePair";
  items: (ImageRef & { caption: string })[];
}

export interface TextBlock extends BlockBase {
  type: "text";
  tone: Tone;
  title: string;
  muted: string;
  /** Paragraphs, one per item. */
  body: string[];
}

export interface ResultsBlock extends BlockBase {
  type: "results";
  title: string;
  muted: string;
  items: ResultItem[];
}

export interface QuoteBlock extends BlockBase {
  type: "quote";
  quote: string;
  name: string;
  role: string;
  company: string;
}

export interface VideoBlock extends BlockBase {
  type: "video";
  src: string;
  poster: string;
  caption: string;
}

export type Block =
  | BriefBlock
  | MotionBlock
  | ChaptersBlock
  | GalleryBlock
  | ImageBlock
  | ImagePairBlock
  | TextBlock
  | ResultsBlock
  | QuoteBlock
  | VideoBlock;

export type BlockType = Block["type"];

export interface Project {
  slug: string;
  title: string;
  client: string;
  year: string;
  /** Discipline shown on cards, filters and the cover, e.g. "Branding". */
  discipline: string;
  /** One line under the title on the project page. */
  headline: string;
  /** Two lines on the home page's selected works. */
  summary: string;
  /** One line used on lists and the "next project" card. */
  outcome: string;
  cover: string;
  coverAlt: string;
  /** The facts row under the headline (Client, Services, Duration, Year…). */
  facts: Fact[];
  /** Label in the cover image's corner. */
  coverCorner: string;
  /** The live site, if it's online: shown as a link at the top of the page. */
  liveUrl?: string;
  /** Page sections, top to bottom. */
  blocks: Block[];
  seo: { title: string; description: string };
}
