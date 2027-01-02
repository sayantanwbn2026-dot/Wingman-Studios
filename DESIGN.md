# Wingman Studio — Design System

The rules the website is built on: how it looks, how it moves, and how to add to it without it drifting. If something on the site disagrees with this file, one of them is wrong — fix whichever is, in the same change.

- **Live tokens:** `src/index.css` (colour variables, type classes, spacing, link roll)
- **Inner-page kit:** `src/components/page/kit.tsx`
- **Motion primitives:** `src/motion/primitives.tsx`
- **Scroll graphics:** `src/components/graphics/`
- **Routes and page metadata:** `src/routes.ts`

---

## 1. Principles

1. **Editorial, not decorative.** The site reads like a well-set printed document: generous space, a strict grid, hairline rules, small uppercase labels. Ornament has to carry information.
2. **One type scale, everywhere.** Inner pages reuse the home page's sizes exactly. There are no one-off font sizes.
3. **Warm neutrals, one signal colour.** Everything is a warm grey from paper to near-black. Sage appears only where something is live, current or ready.
4. **Square corners.** Zero border radius across the site — buttons, cards, images, inputs. (Circles are allowed for dots, rings and status indicators.)
5. **Motion explains, then gets out of the way.** Things settle into place; they never bounce. Scroll-driven motion shows how the work happened, at the reader's pace.
6. **Claims are measured.** Figures on the site are results after launch. Copy and graphics never show a number the case studies don't state.
7. **Reduced motion is a first-class version.** Every animated piece has a finished, still state that looks intentional.

---

## 2. Colour

Defined as CSS variables in `src/index.css`. In components we use the hex values directly through Tailwind arbitrary classes (`bg-[#F5F3EF]`), so search for the hex when changing one.

### Light (default surfaces)

| Role | Token | Hex | Use |
|---|---|---|---|
| Canvas | `--bg-canvas` | `#F5F3EF` | Page background, light sections, text on dark |
| Surface | `--bg-surface` | `#ECE9E3` | Hover fills, image placeholders, graphic plates |
| Rule | `--border-subtle` | `#DEDAD3` | Hairlines, borders, empty progress tracks |
| Ink | `--text-primary` | `#2A2926` | Headings, body text, filled buttons |
| Secondary | `--text-secondary` | `#6E6B64` | Lead paragraphs, `(Labels)`, supporting text |
| Muted | `--text-muted` | `#716D66` | Small meta, index numbers, captions (4.6:1 on canvas) |
| Quiet | `--text-quiet` | `#A9A59D` | Index numbers, placeholders, inactive items |

### Dark (alternating sections, overlays)

| Role | Token | Hex | Use |
|---|---|---|---|
| Dark section | `--bg-dark` | `#1C1B19` | Dark sections, menu overlay |
| Deepest | `--ink-darkest` | `#0D0D0C` | Preloader, page-change curtain |
| Text on dark | `--text-on-dark` | `#F5F3EF` | Use with opacity steps: `/60` secondary, `/45` muted, `/12` rules |

### Signal

| Role | Token | Hex | Use |
|---|---|---|---|
| Sage | `--status-sage` | `#8E9A8B` | The one accent. Fills, dots and 2px indicator lines on light (decorative, always beside a number or word); text and lines on dark (5.9:1 on `#1C1B19`) |
| Deep sage | `--accent-ink` | `#52694F` | Sage for small text on light: same hue, 5.4:1 on canvas, 5.0:1 on surface |

**Where sage goes (and nowhere else):**
- **Section labels** — every `(Label)`: deep sage on light, sage on dark.
- **Progress & active state** — hero slideshow bar, services stage ticks and active marker, results underlines (2px), process track rail, voices timer, case-study progress, the About/case pinned-photo tick.
- **Live signals** — studio open dot, "Available for projects", "Ready to send", the passing budget check.
- **The closing line** — the muted half of the contact CTA ("Give it a wingman.") on dark.
- **Text selection** — sage background, darkest text (6.6:1).

Keep it to roughly 5–8% of any screen: one label, one indicator and at most one sage word per view.

### Form errors

`#9A4B3C` — error text and the error underline on form fields. Nowhere else.

**Rules**

- Light and dark sections alternate to pace long pages (Services chapters, case-study process). Never put two dark sections back to back unless one is a full-bleed transition (e.g. Next project).
- Text on dark uses opacity steps of `#F5F3EF`, not new greys.
- Don't introduce a new colour for emphasis. Use ink vs. muted weight within the same heading instead (see *Split headings*); sage is the single accent and follows the list above.

---

## 3. Typography

**Typeface:** [Switzer](https://www.fontshare.com/fonts/switzer) from Fontshare, weights 300 / 400 / 500. Fallback: `-apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif`. Kerning and ligatures on; antialiased.

### Type classes (`src/index.css`)

Breakpoints: phone < 810, tablet 810–1199, desktop ≥ 1200.

| Class | Phone | Tablet | Desktop | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|---|---|
| `type-giga` | ≤ 86px | ≤ 138px | ≤ 228px | 400 | 0.85 | −0.045em | Footer wordmark only |
| `type-display` | ≤ 56px | 88px | 120px | 400 | 0.92 | −0.035em | Home hero |
| `type-editorial-lg` | 40px | 52px | 64px | 300 | 1.02 | −0.025em | Large light statements |
| `type-lead` | 22px | 28px | 32px | 400 | 1.22 | −0.02em | Lead paragraphs, page-cover intros |
| `type-body` | 15px | 15px | 15px | 400 | 1.45 | −0.005em | Body copy |
| `type-small` | 13px | 13px | 13px | 400 | 1.4 | 0 | Supporting text, links, captions |
| `type-micro` | 11px | 11px | 11px | 500 | 1.3 | 0.04em, uppercase | Labels, meta, buttons, chips |

### Inner-page sizes (`TYPE` in `kit.tsx`)

These are the home page's own sizes, named so inner pages can't invent new ones.

| Key | Value | Lifted from | Use |
|---|---|---|---|
| `TYPE.title` | `clamp(44px, 5.4vw, 92px)`, lh 0.92, −0.045em | Home Services headings | Page titles (`PageCover`), chapter titles. Beside a project plate (Selected works) the same voice runs a step smaller, `clamp(36px, 4.9vw, 84px)`, so a name fits between the gutter and the plate; 40px on phones |
| `TYPE.item` | 20 / 24 / 28px, lh 1.15, −0.02em | Archive row | Section heads, list items, step titles |
| `TYPE.quote` | `clamp(26px, 3.3vw, 48px)`, lh 1.12, −0.03em | Voices quotes | Client quotes |
| `TYPE.number` | `clamp(56px, 7vw, 112px)`, 300, lh 0.85, −0.06em, tabular | Results figures | Big result numbers |

### Patterns

- **Split headings.** A heading is often one thought in two tones: the claim in ink, the qualification in muted. `"Selected work," / "measured after launch."` Use the `muted` prop on `PageCover`, `SectionHead` and `MaskedTitle`; don't change size or weight between the halves.
- **Labels in brackets.** Section labels are `type-micro` in deep sage (`#52694F`; sage `#8E9A8B` on dark), wrapped in brackets: `(Services)`, `(02 In motion)`. Numbered when the page is a sequence.
- **Index numbers.** Two digits, tabular, quiet grey: `01`, `02`. Use `pad2()`.
- **Figures.** Any number that changes or lines up in a column gets `tabular-nums`.
- **Measure.** Body copy max ~62ch; leads ~46ch; quotes ~24ch.
- **Never** set body copy below 13px, or use weights other than 300/400/500.

---

## 4. Layout

### Grid

- **12 columns** from 810px up, single column below.
- The signature split is **4 / 8**: a label or index on the left four columns, content on the right eight. Page covers, section heads, case-study briefs, the legal pages and the 404 all use it.
- Feature chapters use **6 / 6** (`col-span-6` + `col-span-6 col-start-7`) with the picture filling its half, or, where the visual is a fixed-shape drawing (the services chapters), a flex pair that hugs the drawing so no gap opens between it and the words.
- Column gap: `gap-3` (12px). Row gaps between blocks: `gap-6` to `gap-16`.

### Breakpoints

| Name | Min width | What changes |
|---|---|---|
| Phone | 0 | Single column, 14px gutters, 96px section padding |
| Tablet | 810px | 12-col grid, 20px gutters, 160px section padding, tablet type |
| Wide | 1024px | Pinned chapters and sticky columns switch on; contact preview appears |
| Desktop | 1200px | Desktop type; header shows the full nav |

### Spacing utilities (`src/index.css`)

| Class | Phone | ≥ 810px |
|---|---|---|
| `editorial-gutter` | 14px left/right | 20px left/right |
| `section-py` | 96px top/bottom | 160px top/bottom |
| `section-pt` / `section-pb` | 96px | 160px |

Page content starts under the fixed header: `pt-[72px]` phone, `pt-[88px]` tablet and up. Sticky columns sit at `top-[96px]`.

### Rules and surfaces

- Sections and lists are divided by 1px hairlines (`border-[#DEDAD3]`, or `border-[#F5F3EF]/12` on dark). No shadows, except the custom cursor and the Project Files folder.
- Images sit on a `#ECE9E3` plate (`#2A2926` on dark) so space is held before they load.
- Aspect ratios: **4:5** portrait plates (chapters, graphics), **4:3** founder cards, full-bleed **16:9-ish** gallery images.

### Layers (z-index)

| Layer | z |
|---|---|
| Section internals | 3–5 |
| Header | 40 |
| Menu overlay | 50 |
| Work list cursor preview | 60 |
| Preloader | 9200 |
| Page-change curtain | 9300 |
| Custom cursor, scroll progress bar | 9500 |
| Skip link (focused) | 9600 |

---

## 5. Components

### Global

| Component | File | Notes |
|---|---|---|
| Header | `components/Header.tsx` | Fixed. Wordmark · availability · nav (≥1200) · Menu. Text takes the tone of the section underneath (`#F5F3EF` on dark, `#1C1B19` on light), read when a section crosses the header, not on every scroll step. Current page underlined with `aria-current`. Hides on scroll down, returns on scroll up. Once the page leaves the top, a bar in the section's own colour fades in behind it: frosted (72–78% + 14px blur) with a mouse, solid on phones, where a live blur over a scrolling page is the costliest thing on screen. No blend modes. Fixed chrome carries `data-chrome` so the tone probe skips it. |
| Menu overlay | `components/MenuOverlay.tsx` | Full-screen dark list, numbered `01–05`, image preview per item; stops Lenis while open. |
| Page transition | `components/PageTransition.tsx` | Curtain slides up (280ms) while its contents slide down by as much, so it reads as a wipe but the graphics chip runs it alone; it names the destination with its menu number, lifts off (400ms). Easing `cubic-bezier(0.76, 0, 0.24, 1)`. |
| Opening (preloader) | `index.html` (`#wm-boot`) + `components/Preloader.tsx` + `motion/openingSound.ts` | Painted by the HTML before any script. Dark screen, the wing large in the centre (58vw on phones, up to 440px on desktop), the studio name small beneath it. The wing draws in outline, then fills with light from the left over the set time (CMS, 3s by default; a compositor wipe made of two opposing `translateX` slides); the fill holds short of full until the fonts and first-screen media are in (never past 6s). No button: it opens by itself; Esc skips. Opening: a 1px hairline crosses from the centre (260ms) → the screen splits along it, halves out top and bottom (from 200ms, 1250ms), each carrying its half of the wing, while the line parts to the edges and `#main-content` settles from scale 1.06 (1600ms, `cubic-bezier(0.22, 1, 0.36, 1)`); the header fades in last. The two halves hold two copies of the logo, positioned so together they read as one. The root background is dark during the opening (so the strip kept for the scrollbar is dark too) and fades to canvas with the split. Sound, synthesised and scheduled on the audio clock: glass tick at 0, air peaking at 0.80s (fastest frame of the split), open D chord landing at 1.08s; peak −11 dBFS at volume 0.7. It plays only if the visitor has tapped or pressed a key during loading (browser rule); the picture is timed to when the sound reaches the speakers (output latency + display lag). Shown on a first visit and again after 20 minutes away (`?intro` forces it); never with reduced motion or in the CMS preview. |
| Custom cursor | `components/CustomCursor.tsx` | Fine pointers only. Any element can set `data-cursor-label="Read"` to show a label. |
| Scroll progress | `motion/primitives.tsx` → `ScrollProgressBar` | 2px hairline at the very top. |
| Footer | `components/Footer.tsx` | Studio name, email and location; page/social/legal links; `type-giga` wordmark; copyright and Back to top. |
| RollingText | `components/RollingText.tsx` | The signature link hover: the label rolls up and is replaced by a copy from below (320ms). Use for every text link. |
| Plate | `components/Plate.tsx` | Image with toned placeholder, fade-in and `srcSet`. Always pass `sizes`, counted for the crop: the photos are 16:9, so a 4:5 frame needs ~2.2× its own width and a 3:4 one ~2.4×. `move` drifts the photo inside its frame. |
| SoftBackdrop | `components/SoftBackdrop.tsx` | A photo turned into soft light behind a sharp plate (Selected works). Blurred once at stamp size on a canvas and stretched, never with a live `filter: blur`. |
| WingMark | `components/WingMark.tsx` | The wing logo; `unfold` animates it open. |

### Mastheads

Work, Services and Contact all follow the About cover's structure, each with its own element underneath, and `PageCover` (the legal pages and the 404) uses the same structure: no page opens with display-size type. Each one proves its title with the page's own material:

- **Work** — set like the About cover (statement in lead type on the right two-thirds), then a results board: one headline figure per case study counting in (`CountUp` with `from`/`prefix`), each a link to the study, cover sliding in on hover.
- **Services** — set like the About cover (statement in lead type on the right two-thirds, no display title), then "one team" drawn as one hairline that branches into the four disciplines (SVG measured from the real column positions), a faint signal travelling down each branch, hover lights a branch; a left-edge trunk with ticks below 1024px.
- **Contact** — built like the About cover (context row, the ask in lead type on the right two-thirds, no display-size type), then one quiet row of two cells: the address with Copy, and the studio right now (IST clock, open/closed, when to expect a reply).

All three share `ContextRow` (with an optional live sage dot) and `MaskedTitle`.

### Inner-page kit (`components/page/kit.tsx`)

| Component | What it does |
|---|---|
| `PageCover` | Context row (label + up to three facts), split title with masked word reveal, lead paragraph, optional children. Every inner page starts with it. |
| `SectionHead` | `(Label)` on the left four columns, split `TYPE.item` heading on the right eight, optional count. |
| `MaskedTitle` | Words rise out of their own masks in sequence the first time they are seen. |
| `ExpandingPlate` | Image that grows from 84% to full width as it scrolls in, with figure number, corner tag and caption row. |
| `ScrubText` | Paragraph whose words light up from 18% to full opacity as you scroll through it. For approaches and quotes. |
| `StickyChapters` | Three chapters: photo stack pinned on one side and clip-wiping between images, text on the other; the active chapter gets a sage tick. Like the About story, the photo fills its half and is never taller than the screen below the header (`.fit-pinned`), and the list keeps measured room after its last chapter (`usePinnedTail`), so the photo stays whole while every chapter is read. One chapter per scroll gesture (`useStopLock`). |

### Scroll graphics (`components/graphics/`)

Product-style motion graphics drawn in SVG and played by scroll. One per discipline and case study:

| Key | Component | Story |
|---|---|---|
| `build` | `BuildGraphic` | Northbound: storefront assembles → budget sweep → Lighthouse 97 → build 4h10m → 9 min → deploy toast |
| `brand` | `BrandGraphic` | Kvartal: construction grid → wordmark onto cap height/baseline → palette → signage type → 60-page book |
| `growth` | `GrowthGraphic` | Lett Health: positioning typed → cost per booking −54% over two quarters → channels → monthly report |
| `system` | `SystemGraphic` | Havn: 41 button styles collapse to 3 → tokens → code → one library to four squads |

Shared rules (`graphics/shared.tsx`):

- Every graphic is one **400 × 500 SVG** (the 4:5 plate), driven by a single `MotionValue` from 0 to 1. Nothing re-renders while it plays.
- Two tones, `light` and `dark`, from `PALETTES` — the site colours, nothing new.
- Build pieces with `useSeg(progress, start, end)` (eased 0→1 over a slice of the scroll) and `useLerp`. Use `LiveText` for counters and `Panel` for cards that rise in.
- Each graphic exports its `*_STEPS` (title, text, progress at which it starts). Steps must use the same facts as the case study.
- `GraphicStory` pins a graphic for ~3.8 screens beside its steps (clickable to jump). Below 1024px the step list collapses to a segmented progress strip plus one caption (`StepStrip`) so the drawing keeps its size on short phones; `.graphic-fit` sizes the plate from `100svh`. `useScrubProgress` plays one as it scrolls past (Services on phones).
- Register new graphics in `GRAPHICS`, `GRAPHIC_FOR_CASE` and `GRAPHIC_FOR_SERVICE` in `graphics/index.tsx`.

### Buttons, chips, fields

- **Primary button:** ink fill (`#2A2926`), canvas text, `type-micro`, min-height 44px, square, arrow icon `ArrowUpRight`. On dark, inverted.
- **Secondary button:** 1px border in ink (or `#F5F3EF` on dark), transparent fill.
- **Chips / filters:** `type-micro`, 1px `#DEDAD3` border, min-height 40px; selected = ink fill. Toggle with `aria-pressed`.
- **Segmented toggle:** shared sliding pill (`layoutId`), e.g. Work's List / Grid.
- **Fields:** label above in `type-micro`, borderless input with a 1px bottom rule that draws in ink on focus and `#9A4B3C` on error. Errors are plain sentences linked with `aria-describedby`.
- **Touch targets:** at least 40px (44px for primary actions).

---

## 6. Motion

### Tokens

| Token | Value | Use |
|---|---|---|
| `EASE_EDITORIAL` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default for everything that settles |
| Curtain ease | `cubic-bezier(0.76, 0, 0.24, 1)` | Page-change curtain, full-screen wipes |
| Reveal | 0.85s, 14px rise | `Reveal` — blocks settling into view |
| Stagger | 0.07s step, 0.7s per item | `Stagger` / `StaggerItem` — lists |
| Link roll | 320ms | `RollingText` |
| Hover fills | 300–500ms | Background and colour changes |
| Viewport trigger | once, 18% visible, −8% bottom margin | All scroll-in reveals |
| Parallax spring | stiffness 260, damping 42, mass 0.35 | `Parallax`, `ParallaxMedia`, `useSectionProgress` |
| Graphic spring | stiffness 170, damping 32, mass 0.35 | Scroll graphics |

### Scroll

- **Lenis** smooth scrolling with a mouse (`motion/useSmoothScroll.ts`), `lerp 0.1`, driven from Framer Motion's frame loop so scroll and scroll-linked transforms update in the same tick; the loop sleeps when the page is still. Phones and tablets scroll natively (`motion/nativeScroll.ts`, the same `scrollTo / stop / start`) and never download Lenis. Off with reduced motion.
- Scroll to anchors with `scrollToSection(id, reduced)`; use `window.__lenis.scrollTo()` for programmatic jumps.

### Keeping phones smooth

The rule: **while a thumb is scrolling, the page runs as little script as possible, and at rest it runs none.**

- **One scroll engine** (`motion/scroll.ts`). Never add a `scroll` listener or framer's `useScroll`: use `ScrubLayer` (transform/opacity tied to scroll), `useScrollProgress` (when a value is really needed) or `onPageScroll`. On phones `ScrubLayer` hands its keyframes to the browser (`ScrollTimeline`), which plays them without the page.
- **Reveals are CSS** (`motion/reveal.ts` + the REVEALS section of `index.css`): one observer sets `data-in`; keyframes do the rest.
- **Anything endless or timed is run by the browser**: CSS keyframes or `element.animate` (`motion/marquee.ts`, `motion/useTimerBar.ts`). A framer `repeat: Infinity` is script on every frame, for ever, even inside something hidden.
- **On touch, no** `backdrop-filter`, live `filter: blur` or `mix-blend-mode` over anything that scrolls. Use a solid colour or a picture prepared once.
- **Waiting text is moved flat** (`translateY`, not `translate3d`): each 3D-moved word holds a graphics layer of its own.
- Shimmers, dots and timers stop off screen or cost nothing there.
- **Build heavy sections up front**, with `contain: layout paint style`. `content-visibility: auto` puts the work off until the section is almost in view, which lands as one long stall under the thumb (measured on the project folder: 50–90 ms against none).
- **Fetch nothing under a moving thumb.** Other pages' files load only once the scroll has rested (`loadRestWhenIdle`).

### What moves, and how

- **Settle, don't slide.** Rises are 8–16px. Nothing overshoots or bounces.
- **Masks over fades** for headings: words rise out of a clipped line.
- **Clip-path wipes** for images arriving (bottom-up) and for page changes.
- **Parallax** stays under ~90px of travel; images are oversized so no edge ever shows.
- **Scrubbed motion** (ScrubText, ExpandingPlate, graphics) is tied to scroll position so the reader controls the pace, and it reverses when scrolling back.
- **Counters** count up once in view (`CountUp`) or follow scroll (`LiveText`).
- **Pinned sections** must say they're scrollable ("Scroll to play ↓") and show progress (step rails, the figure progress line).
- **The home Process track locks** (`useStepLock` in `ProcessTrack.tsx`, desktop only): on entering it, Lenis stops and each wheel flick, swipe or arrow key moves exactly one stage, gliding in 560ms. A gesture ends after a 110ms pause in the wheel, or when the wheel surges well above the last flick's dying momentum, so a fresh flick counts at once while one long swipe still moves one stage; a flick made in the first 45% of a step is queued and runs straight after, so quick flicks chain. The flick that carries the page in only lands it on the intro. Past the last stage (or before the first) it lets go and the page scrolls on. `html { scrollbar-gutter: stable }` keeps the layout from shifting while the scroll is stopped. Phones get the stages as a vertical list, no lock.
- Only animate `transform`, `opacity` and SVG `pathLength` during scroll. Never animate layout properties.
- **Websites are shown the way they're used** (`SiteTour` in `components/page/SiteTour.tsx`): on a website project, wide screens with a pointer get one quiet browser window held still while its screens turn over, one per scroll gesture, with the numbered list of screens beside it (the active one in ink with a sage tick, each one a button that goes to it) and a thin progress rail under the window. Each screenshot is trimmed to the browser window inside it (`useContentBox` reads a small copy back from a canvas and finds where the margin stops), so the site fills the frame edge to edge whatever margin it was exported with. Phones, reduced motion and non-website projects get the composed chapter below. On /work, pointing at a website's card turns its cover into its home page in the same window.

- **A website's "Inside the site" chapters are told beside the site** (`SiteChapters` in `components/page/SiteTour.tsx`): one wide browser window held on the left (the address in its bar, "01 / 03" on the right), the points on the right, one per scroll gesture. Each point turns the window to its own screen, trimmed to the site inside the exported picture, and the window eases to that screen's own shape so nothing is cropped or letterboxed. The trim reads the picture's margin: on a light margin it steps well inside a mockup window's rounded corners and shadow, on a dark margin it finds even a dark site's edge. Phones put each screen in a small window above its point. Branding projects keep their photographs (`StickyChapters`).

- **Pictures that follow one another on a project page become one chapter** (`Screens` in `CaseStudyPage.tsx`): a tinted band with a quiet head (the live address when the project has one, otherwise the count), then a rhythm of one wide picture and a pair beside it, each numbered, each taking the picture's own shape between set bounds so nothing is cropped harder than it must be. Pictures sit 8px apart, captions tuck under them on a hairline. It replaces page after page of identical full-width blocks.

- **Lists with a picture pinned beside them step one point per gesture** (`useStopLock`, used by the home Services stage, the case-study chapters and the About story; desktop pointer only). Only a scroll the visitor made themselves catches it — a jump made by the page (a menu link, back to top, ⌘K) passes straight through, and the showreel hold works the same way. Entering the list stops Lenis on the nearest point; each flick, swipe of the wheel or arrow key moves exactly one, gliding in 520ms with the same gesture rules as the process track. One gesture past either end lets the page go. Without it the pinned picture changed two or three times inside a single flick.

- **The showreel holds the page once** (`useHoldLock`, desktop pointer only, switchable in the CMS): as the frame reaches the middle of the screen the page settles on it with a quiet "scroll on when you're ready" line, and the next gesture carries on in the direction it was pushed. It only catches again once the frame is well off the screen.

- **A picture pinned beside a column of text** (`.fit-pinned` / `.fit-shape`) is as wide as its column and as tall as the screen below the header allows, so on a short screen the crop turns squarer instead of the picture shrinking into the corner away from the words.

- `clip-path` is for one-shot transitions (image wipes, page changes, the menu), never for scroll-scrubbed reveals of large surfaces: it repaints the whole element every frame. Scrubbed reveals use **curtains** — page-coloured blocks at the edges that `scaleX` away (Showreel, Project Files, Next project). They stand in front of the frame, not inside it, so its edge never shows past them.

### Reduced motion

`useReducedMotion()` (`hooks/useStudioUtils`) is checked by every animated component:

- Reveals render in place; masks and wipes are skipped.
- Lenis is off; parallax layers are static.
- Pinned graphics render finished (`progress = 1`) beside the full list of steps, without pinning.
- CSS animations are reduced to a single 0.01ms frame globally.

---

## 7. Interaction

- **Cursor labels** on things you can open: `data-cursor-label="Read"`, `"Open file"`, `"Let's talk"`.
- **Pointer previews** only with a fine pointer at ≥1024px (`(hover: hover) and (pointer: fine)`). Touch devices get a version that doesn't depend on hover (Work opens on Grid on every device; List is a toggle away).
- **Swipe on touch:** where a click opens and closes something, touch adds a horizontal swipe for the same action — Project Files opens on swipe left and closes on swipe right. The element sets `touch-action: pan-y` so vertical scrolling stays native, needs ~56px of mostly horizontal travel (less for a quick flick), and swallows the tap that ends a swipe. Hints change to match the device ("Swipe left to open" vs. "Click the folder").
- **Words on the hero photographs** sit on two shades (`Hero.tsx`), sized to the words, that hold small type at 4.5:1 on a near-white picture. Check any change against a pale slide, not only a dark one.
- **Swipe** also turns the hero's slides and the client quotes (`hooks/useSwipe.ts`).
- **Press:** on touch, whatever is pressed dims at once (`index.css`, TOUCH). `data-press="none"` opts out.
- **Hover:** text links roll; rows fill with `#ECE9E3` and nudge their title 8px right; arrows slide in.
- **Current state:** `aria-current` plus a visible underline or ink weight; sage only for live/ready status.
- **Forms:** the Contact brief validates on submit, scrolls to the first problem, and composes an email (`mailto:`) — nothing is posted anywhere. The live preview beside it is decorative (`aria-hidden`).
- **Tap targets** are at least 40px tall on touch. Small text links grow with padding under `pointer-coarse:` (the footer lists), or with padding and an equal negative margin so the layout doesn't move.
- **Carousels** always offer every way in: tabs (ARIA arrow/Home/End keys), previous/next buttons named for where they lead, a pager, arrow keys while the pointer is over the stage, and swipe on touch. They wrap round, and content slides in from the side you asked for (Project Files).
- **Back and forward** return the reader to the exact scroll position they left (saved in `history.state`).
- **Back to top:** a fixed 44px button bottom-right after two screens of scroll; it steps aside near the footer and while the menu is open. Below 1024px it shows only while scrolling up, so it never sits over what's being read.
- **Forms keep their work:** the Contact brief is saved on the device as it's typed (`localStorage`, wrapped in try/catch) and offers "Clear the form".
- **Showreel sound is on by default.** If the browser refuses autoplay with sound (no interaction yet), the reel plays muted and the sound comes on at the visitor's first click, tap or key press — unless they've muted it with the button, which always wins.
- **Video** has play/pause, sound, and full screen (button or double-click; Esc exits). Full screen takes the whole frame with its controls; iPhone Safari falls back to the native player.
- **Copy actions** confirm inline ("Copied") with `aria-live="polite"`.

---

## 8. Accessibility

- Skip link to `#main-content` on every page; each page has one `<main id="main-content">` and one `h1`.
- Focus ring: 1px `currentColor` outline, 4px offset (`:focus-visible`). Never remove it.
- Every section is labelled (`aria-labelledby` to its heading, or `aria-label`).
- Graphics are `role="img"` with an `aria-label` describing what they show; decorative motion is `aria-hidden`.
- Colour contrast: every piece of small text on a light ground passes 4.5:1. Body text is `#2A2926` or `#6E6B64` on `#F5F3EF` (4.8:1); index numbers, figure marks, captions and placeholders are `#716D66` (4.6:1); on the tinted ground `#ECE9E3` small text steps up to `#64615A` (5.1:1). `#8A867E` and `#A9A59D` are kept for icons (3:1 is enough for a non-text mark) and for text on the dark ink, where they read well. On dark, small text is at least `#F5F3EF` at 60%. Tap targets are at least 44px on touch screens and 24px with a mouse.
- Never start a line with an em dash: join it to the word before with `&nbsp;`.
- Filters hide non-matching items from assistive tech (`aria-hidden`, `tabIndex={-1}`), not just visually.

---

## 9. Voice and content

- Plain, specific, first person plural ("we"). Short sentences. British spelling (colour, organise).
- Lead with what changed, then how. Prefer a measured result to an adjective.
- Labels are nouns in brackets; buttons are verbs with an arrow: "Start a project →", "Read the Northbound case study →".
- Numbers: figures for anything measured (`54%`, `9 min`, `12 weeks`); words for small counts in prose ("four squads").
- Location and time: India, IST. Founded 2026.
- **Source of truth for claims:** `src/data/caseStudies.ts` and `src/data/studioData.ts`. Copy, results and graphics read from or match these.

---

## 10. Pages

| Route | File | Anatomy |
|---|---|---|
| `/` | `pages/HomePage.tsx` | Hero → Statement → Selected works (with the showreel) → Project files → Services → Process (locked) → Results → Voices → Contact CTA. Image strip, Estimator, Studio, Clients and FAQ are built but off by default (CMS → Home → Sections). |
| `/work` | `pages/WorkPage.tsx` | Cover → filters + List/Grid → archive → CTA |
| `/work/<slug>` | `pages/CaseStudyPage.tsx` | Cover + facts + expanding plate → 01 Brief → 02 In motion (graphic) → 03 Process (dark, sticky chapters) → gallery → 04 Results → client quote → Next project |
| `/services` | `pages/ServicesPage.tsx` | Cover + index → one chapter per discipline (alternating light/dark, graphic pinned; what you get, timeline, investment) → Three ways in → Price a project (estimator) → CTA. Process and FAQ can be switched back on in the CMS. |
| `/about` | `pages/AboutPage.tsx` | Cover + studio frame → Story (dark; on desktop a pinned photo, never taller than the screen below the header, with measured room after the last entry so it stays whole while every entry is read — `usePinnedTail`) → Founders → CTA |
| `/contact` | `pages/ContactPage.tsx` | Cover → five-step brief + live email preview → studio details → FAQ |
| `/privacy-policy`, `/terms` | `pages/LegalPage.tsx` | Cover → sticky contents + sections (template text) |
| anything else | `pages/NotFoundPage.tsx` | Cover + three ways back |

The menu numbers pages `01 Home · 02 Work · 03 Services · 04 About · 05 Contact`; the page curtain shows the same number.

---

## 11. How to add things

### A new page

1. Add the route to `Route`, `resolve()` and `routeMeta()` in `src/routes.ts` (title, description, menu number, label).
2. Add it to `STATIC_ROUTES` so the build writes `dist/<route>/index.html`.
3. Add its file to `src/pages/index.ts` (and to `PAGE_FILES` in `vite.config.ts`, so its script is named in the page).
4. Start with `PageCover`; build sections from `SectionHead`, the type classes and `TYPE`; end with `ContactCta` or a clear next step.
5. Link to it with `linkProps("/path")` (from `src/router.ts`) so navigation uses the curtain.

### A new case study

1. Add an entry to `CASE_STUDIES` in `src/data/caseStudies.ts` (brief, approach, three chapters, gallery, three results, optional quote). The route and static file follow automatically.
2. Optionally map it to a graphic in `GRAPHIC_FOR_CASE`; without one, the In motion chapter is skipped.

### A new scroll graphic

1. Create `graphics/<Name>Graphic.tsx`: a `Canvas` 400 × 500, colours from `PALETTES[tone]`, every moving value from `useSeg` / `useLerp` / `useTransform` on the `progress` prop.
2. Export `<NAME>_STEPS` with the same facts as its case study.
3. Register it in `GRAPHICS` (and the case/service maps).
4. Check it at progress 0, mid-way and 1, in both tones, at 390px and 1440px, and with reduced motion.

---

## 12. Engineering notes

- **Stack:** React 19, Vite 7, Tailwind v4, Framer Motion 12, Lenis, TypeScript (strict, no unused locals).
- **Build:** styles (and any imported images) are inlined into each page; the script is split into the libraries (`react`, `motion`), what every page shares (`base`) and one file per page, all hashed in `/assets` and served with `Cache-Control: immutable` for a year. Each page's HTML names its own files, so they load alongside the first; the rest follow while the site is idle, so moving around never waits. If a file is gone because a newer version was deployed while a tab was open, the router falls back to an ordinary page load, which picks up the new version. Fonts load without holding up the first frame, with a local fallback scaled to Switzer's measurements. A build plugin copies the page per route with the right `<title>` and description; icons, the share image and the scripts are linked from the site root so every copy finds them.
- **No JavaScript:** a `<noscript>` note gives the studio name and email.
- **Images** load from the Framer CDN through `framerImage()` / `srcSetFor()` with explicit `sizes`.
- **Performance:** no `will-change` on lists of small elements; scroll-linked values are motion values, not React state; heavy sections are wrapped in `ErrorBoundary` so one failure can't blank a page.
- **Video:** the reel has two encodes. Phones and anything under 1200px get the 720p file (H.264 Main, ~1 MB); desktop gets 1080p. Nothing but the poster loads until the section is within ~900px of the viewport, and it only plays while visible.
- **Blur:** never put a large live `filter: blur()` on a full-screen element that moves. Blur a quarter-size copy and scale it up 4× (Selected Works backdrop) — it looks the same and costs a fraction.
- **Services chapters** are one viewport each at ≥1024px: the drawing is sized from the screen height (`.svc-fit`), the text column is compact (title `clamp(34px,3.4vw,54px)`, body 16–17px), and spacing tightens below 800px tall. Checked at 1024×768, 1280×720, 1366×768, 1440×900 and 1920×1080.
- **Phones:** no horizontal overflow at 360px; viewport-height sections use `svh` so the browser bar doesn't resize them mid-scroll; pinned sections must fit a 360 × 640 screen.
- **Checks before pushing:** `npx tsc --noEmit -p . && npm run build`, then look at the changed pages at 360px, 390px and 1440px.

---

## 13. Content and the CMS

All content lives in the CMS (`/admin`, see `CMS.md`). Components never hold copy, images, links or lists — they read them with `useContent()` from `src/cms/content.tsx`. When adding anything visible:

- Add its words and media to the right document in `src/cms/seed/` (pages, collections or site), in plain words. Labels are written without brackets — components add `(Label)`.
- Read it in the component from `useContent()`; links go through `CmsLink` so in-site paths route with the curtain and outside links open normally.
- Add a hint in `src/admin/schema.ts` if the field needs a friendly label, help text or a special editor (image, video, link, project picker, select).
- New project-page layouts are new block types: add the type in `src/cms/types.ts`, a renderer in `CaseStudyPage.tsx`, and a template and description in `schema.ts`.

The CMS follows this design system: Switzer only, the same palette and type classes, hairlines, square corners, sage only for live/saved states. One exception: documents that leave the studio (invoices, and the agreement set in Figma) are set in Geist, because Switzer has no ₹ and no even-width figures.
