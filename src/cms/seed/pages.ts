/* Page documents. Plain words in, the components add the type, layout and
   motion. Labels are written without brackets — the site sets them as
   "(Label)". Tokens in curly brackets are filled in by the site:
   {email}, {cases}, {archive}, {project}, {name}. */

const SECTION_IDS = [
  "hero",
  "statement",
  "selectedWorks",
  "projectFiles",
  "strip",
  "services",
  "estimator",
  "process",
  "results",
  "studio",
  "voices",
  "clients",
  "faq",
  "cta",
];

export const home = {
  /** Section order and visibility on the home page. */
  /** Five chapters are off by default — each repeated something shown
   *  better elsewhere. Switch any back on under Home → Sections. */
  sections: SECTION_IDS.map((id) => ({ id, visible: !["strip", "estimator", "studio", "clients", "faq"].includes(id) })),
  hero: {
    heading: "Wingman Studio — web development, branding and marketing agency in India",
    tags: ["Web · Brand · Growth"],
    scrollLabel: "Scroll ↓",
    prevLabel: "Prev",
    nextLabel: "Next",
    /** Seconds each slide stays up. */
    interval: 3,
    slides: [
  {
    "type": "image",
    "src": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?width=2752&height=1536",
    "poster": "",
    "alt": "Fog over the sea and mountains along the coast"
  },
  {
    "type": "video",
    "src": "https://framerusercontent.com/assets/QbMl7Fx0JBpk5ewkU43GeKrvMBM.mp4",
    "poster": "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?width=2752&height=1536",
    "alt": "Moving sequence from a Wingman Studio brand campaign"
  },
  {
    "type": "image",
    "src": "https://framerusercontent.com/images/u8cKOof7zMVEiwvWxmtX5bWJ8Jk.jpg?width=2752&height=1536",
    "poster": "",
    "alt": "Mountain landscape above still water"
  },
  {
    "type": "video",
    "src": "https://framerusercontent.com/assets/yWx9lQviilS6y3bIy7tHiDIiY.mp4",
    "poster": "https://framerusercontent.com/images/u8cKOof7zMVEiwvWxmtX5bWJ8Jk.jpg?width=2752&height=1536",
    "alt": "Atmospheric motion sequence from a Wingman Studio launch film"
  }
],
  },
  statement: {
    label: "Studio",
    title: "Websites, brands and campaigns that do their job — and look like they meant to.",
    muted: "We design and build sites, shape identities and run the marketing that puts them in front of the right people. One small team, start to finish.",
    link: { label: "More about us →", href: "/about" },
  },
  selectedWorks: {
    /** Project slugs, in order. */
    projects: ["northbound", "kvartal", "lett-health", "havn"],
    allLabel: "See all works",
    allHref: "/work",
  },
  showreel: {
    visible: true,
    label: "Showreel",
    title: "One line, four disciplines.",
    muted: "Web development, branding, marketing and design systems, drawn from a single hairline.",
    videoLabel: "Wingman Studio showreel: One Line",
    /** Desktop file (1080p) and the lighter file for phones and tablets (720p). */
    src: "/reel/wingman-studio-reel.mp4",
    poster: "/reel/wingman-studio-reel-poster.jpg",
    srcMobile: "/reel/wingman-studio-reel-720.mp4",
    posterMobile: "/reel/wingman-studio-reel-poster-720.jpg",
    soundOn: true,
    soundOnLabel: "Sound on",
    soundOffLabel: "Sound off",
    /** The page pauses on the reel once it's centred; the next scroll goes on. */
    hold: true,
    holdHint: "Scroll on when you're ready",
  },
  projectFiles: {
    label: "Project files",
    title: "Open a file.",
    muted: "Every sheet inside is shipped work, sorted by discipline.",
    wordmark: "Wingman",
    openLabel: "Open file",
    closeLabel: "Close file",
    hintClick: "Click the folder · ← → to browse",
    hintEsc: "Esc to close · ← → next file",
    hintSwipeOpen: "Swipe left to open",
    hintSwipeClose: "Swipe right to close",
  },
  strip: {
    items: [
  {
    "image": "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/I1NQ7MhgJZAM7wsCJSvGGj4CFE.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/P6IQnaavzHj83nHeX0WeLpiy6g.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/zq4QDpMUDSe8U6vC8q1kuHo.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/F5yWiHfXdEKV58XLl1gYOjqdA8I.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "image": "https://framerusercontent.com/images/FcR74TwqXvO6c6TMNidBKdpl8Gw.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  }
],
  },
  services: {
    label: "Services",
    title: "Four disciplines, one team that ships all of them.",
    muted: "No hand-offs between agencies, no brand that the website quietly ignores.",
    link: { label: "Brief us on a project →", href: "/contact" },
    stageLabel: "Discipline",
    moreLabel: "How we work on it →",
  },
  process: {
    label: "Process",
    title: "How a project moves.",
    muted: "Four stages, about twelve weeks, no black boxes.",
    hint: "Scroll to walk through it →",
  },
  results: {
    label: "Results",
    title: "We measure the work.",
    muted: "These are the numbers we are proudest of, and where each one came from.",
  },
  studio: {
    label: "Studio",
    image: "https://framerusercontent.com/images/4upph6pLotT6Yrk2S7Uuh8p6Eww.jpg?width=2752&height=1536",
    alt: "The Wingman Studio team at work in the studio in India",
    title: "We’re Wingman Studio — designers, engineers and marketers in one small team in India.",
    muted: "Founded in 2026, we build websites, brands and campaigns for companies that would rather have a partner than a vendor.",
    career: [
  {
    "period": "2026 — Now",
    "role": "Wingman Studio",
    "location": "India"
  },
  {
    "period": "2016 — 2026",
    "role": "Product & Brand teams",
    "location": "Copenhagen"
  },
  {
    "period": "2012 — 2016",
    "role": "Agency side",
    "location": "Stockholm"
  }
],
    links: [
      { label: "The full story →", href: "/about" },
      { label: "Start a project →", href: "/contact" },
    ],
  },
  voices: {
    label: "Client voices",
    prevLabel: "Previous quote",
    nextLabel: "Next quote",
  },
  clients: {
    label: "Selected clients",
  },
  faq: {
    label: "Questions",
    title: "Before you ask.",
    link: { label: "Something else? Ask us →", href: "/contact" },
  },
};

export const work = {
  context: ["{cases} case studies"],
  title: "Selected work, measured after launch — websites, identities, campaigns and systems.",
  lead: "Each one is written up with what it changed for the people who commissioned it. The numbers come first.",
  ledger: {
    show: true,
    label: "The numbers",
    hint: "Each one opens its case study",
    items: [
      { slug: "northbound", value: 97, prefix: "", suffix: "", from: 0, label: "Median Lighthouse at launch" },
      { slug: "kvartal", value: 60, prefix: "", suffix: "", from: 0, label: "Pages in a book the team uses" },
      { slug: "lett-health", value: 54, prefix: "−", suffix: "%", from: 0, label: "Lower cost per booked consultation" },
      { slug: "havn", value: 3, prefix: "", suffix: "", from: 41, label: "Button styles, down from 41" },
    ],
  },
  allFilter: "All",
  listLabel: "List",
  gridLabel: "Grid",
  /** Which view the index opens on. */
  defaultView: "grid",
  archive: {
    show: true,
    label: "Archive",
    title: "More from the table.",
    muted: "Shorter engagements — full write-ups on request, once the client says we can.",
  },
  /** Words used on every project page. */
  caseStudy: {
    backLabel: "All work",
    caseLabel: "Case",
    figLabel: "Fig.",
    nextLabel: "Next case study",
    liveLabel: "Open the live site",
    screensLabel: "Screens",
    screenNoun: "screen",
    screensNoun: "screens",
    allWorkLink: "All work →",
    startLink: { label: "Start a project like this →", href: "/contact" },
  },
};

export const servicesPage = {
  context: ["Four disciplines, one team"],
  title: "Four disciplines, one team — web, brand, growth and systems under one roof.",
  lead: "So the website never quietly ignores the brand, and the marketing answers to the same numbers as everything else.",
  lineLabel: "One line, four ways in",
  chapter: {
    deliverablesLabel: "What you get",
    timelineLabel: "Typical timeline",
    investmentLabel: "Investment",
    caseLink: "Read the {project} case study →",
  },
  models: {
    label: "Working together",
    title: "Three ways in.",
    muted: "Pick the one that fits how your team already works; we'll say so if another would suit you better.",
    bestForLabel: "Best for",
    items: [
      {
        title: "Fixed-scope project",
        text: "A defined outcome, a fixed price after the first week, and a launch date we hold ourselves to.",
        best: "Identities, sites, replatforms",
      },
      {
        title: "Monthly retainer",
        text: "After launch, or for growth work: a standing slot in our week and a monthly report that shows its working.",
        best: "Campaigns, iteration, SEO",
      },
      {
        title: "Inside your team",
        text: "We sit in your sprints and ship into your repo and your CMS from week one, handing over as we go.",
        best: "Design systems, product teams",
      },
    ],
  },
  /** The process walks through on the home page, and the questions live on
   *  Contact — switch either on here to repeat them. */
  showProcess: false,
  showFaq: false,
};

export const about = {
  context: ["Est. 2026 · India"],
  title: "Wingman Studio is two founders who design, build and market — one small studio in India.",
  lead: "We started it in 2026 so the people who pitch the work are the people who make it. Your brand is the hero; we’re the wingman.",
  frame: {
    image: "https://framerusercontent.com/images/4upph6pLotT6Yrk2S7Uuh8p6Eww.jpg?width=2752&height=1536",
    alt: "The Wingman Studio team at work in the studio in India",
    fig: "Fig. 01",
    corner: "India",
    captionLabel: "The studio",
    caption: "One room, one long table. Strategy, design and code sit within earshot of each other — which is most of the method.",
    aside: "Est. 2026",
  },
  story: {
    label: "01 Story",
    title: "Fourteen years in the making.",
    muted: "Agency side, then client side, then our own studio in 2026.",
    milestones: [
  {
    "year": "2012",
    "title": "Agency side",
    "place": "Stockholm",
    "text": "Where we learned the trade — and how many decks a project can survive before anything ships.",
    "image": "https://framerusercontent.com/images/P6IQnaavzHj83nHeX0WeLpiy6g.jpg?width=2752&height=1536"
  },
  {
    "year": "2016",
    "title": "Product & brand teams",
    "place": "Copenhagen",
    "text": "A decade client-side, inheriting agency work that looked finished and wasn't.",
    "image": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?width=2752&height=1536"
  },
  {
    "year": "2026",
    "title": "Wingman Studio opens",
    "place": "India",
    "text": "One rule: the people who pitch the work are the people who make it. Two founders on every project, with trusted collaborators for film, photography and copy.",
    "image": "https://framerusercontent.com/images/zq4QDpMUDSe8U6vC8q1kuHo.jpg?width=2752&height=1536"
  }
],
  },
  founders: {
    label: "02 Founders",
    title: "Two founders, on every project.",
    muted: "No account managers in between — the people on the first call do the work.",
    writeLabel: "Write to {name}",
  },
  /** The studio wall: a pinboard visitors can rearrange. Positions are in
   *  percent of the board (x from the left, y from the top). */
  wall: {
    show: true,
    label: "03 The wall",
    title: "The studio wall.",
    muted: "Everything pinned above the long table this month. Move things around — tap a swatch to copy its colour.",
    hint: "Drag anything",
    tidyLabel: "Tidy up",
    shuffleLabel: "Mess it up",
    copiedLabel: "Copied",
    items: [
      { kind: "photo", text: "Northbound · launch week", image: "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?width=2752&height=1536", color: "", x: 3, y: 7, rotate: -5 },
      { kind: "note", text: "Ship Thursday.\nNever Friday.", image: "", color: "#ECE9E3", x: 30, y: 4, rotate: 3 },
      { kind: "swatch", text: "Sage", image: "", color: "#8E9A8B", x: 52, y: 10, rotate: -3 },
      { kind: "photo", text: "Kvartal · type on site", image: "https://framerusercontent.com/images/I1NQ7MhgJZAM7wsCJSvGGj4CFE.jpg?width=2752&height=1536", color: "", x: 70, y: 5, rotate: 4 },
      { kind: "card", text: "Brief — Lett Health\n1. Fewer, sharper campaigns\n2. Write the emails nobody wrote\n3. One report everyone reads", image: "", color: "#F5F3EF", x: 5, y: 56, rotate: 2 },
      { kind: "swatch", text: "Ink", image: "", color: "#2A2926", x: 36, y: 50, rotate: 5 },
      { kind: "note", text: "Coffee count\nIIII IIII II", image: "", color: "#8E9A8B", x: 50, y: 58, rotate: -4 },
      { kind: "photo", text: "Havn · 41 buttons, before", image: "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?width=2752&height=1536", color: "", x: 68, y: 52, rotate: -2 },
      { kind: "stamp", text: "Approved", image: "", color: "#8E9A8B", x: 84, y: 40, rotate: -12 },
      { kind: "swatch", text: "Stone", image: "", color: "#DEDAD3", x: 22, y: 36, rotate: -6 },
    ],
  },
};

export const contact = {
  context: ["Open for projects"],
  title: "Tell us what you’re making. A few lines is enough to start.",
  lead: "We reply within one working day, usually with questions — and the first call is always with both founders.",
  write: { label: "Write to us", copy: "Copy address", copied: "Copied" },
  now: {
    label: "In India now",
    open: "Studio open — expect a reply today",
    beforeHours: "Opens at 10:00 — reply this morning",
    weekend: "Closed for the weekend — reply Monday",
    night: "Closed for the night — reply tomorrow morning",
  },
  form: {
    label: "Project brief",
    answered: "answered",
    step1: "About you",
    nameLabel: "Your name",
    emailLabel: "Email",
    companyLabel: "Company",
    optional: "Optional",
    step2: "What do you need?",
    step2Hint: "Pick any that apply.",
    needs: ["Website", "Brand identity", "Marketing & growth", "Design system", "Not sure yet"],
    step3: "Budget",
    step3Hint: "A rough range helps us suggest the right scope.",
    budgets: ["Under €25k", "€25–60k", "€60k+", "Not sure yet"],
    step4: "Timeline",
    timelines: ["As soon as possible", "1–3 months", "3+ months", "Flexible"],
    step5: "Tell us about it",
    messageLabel: "What are you making, and what would make it a success?",
    send: "Send the brief",
    sending: "Sending…",
    sendNote: "Goes straight to both founders. We reply within one working day.",
    draftSaved: "Draft saved on this device",
    clear: "Clear the form",
    errors: {
      name: "Your name, so we know who to reply to.",
      email: "An email address we can reply to.",
      needs: "Pick at least one — “Not sure yet” is fine.",
      message: "A sentence or two about the project.",
    },
    subject: "Project brief",
    sentDirectTitle: "Thanks — your brief is with us.",
    sentDirectText: "We'll reply to {email} within one working day, usually with a few questions.",
    sendAnother: "Send another brief",
    sentTitle: "Your brief is in a new email, ready to send.",
    sentText: "If your email app didn’t open, copy the brief and send it to {email}. Either way, we’ll reply within one working day.",
    copyBrief: "Copy the brief",
    copied: "Copied",
    openAgain: "Open the email again →",
    editBrief: "Edit the brief",
  },
  preview: {
    label: "Your email, drafting",
    window: "New message",
    to: "To",
    subject: "Subject",
    subjectPlaceholder: "your name",
    fields: { name: "Name", email: "Email", company: "Company", needs: "Looking for", budget: "Budget", timeline: "Timeline" },
    drafting: "Drafting",
    ready: "Ready to send",
    send: "Send",
  },
  next: {
    label: "What happens next",
    items: [
      { title: "We reply", text: "Within one working day, usually with a few questions." },
      { title: "A first call", text: "Thirty minutes with both founders. No deck, just your problem." },
      { title: "A written plan", text: "Scope, timeline and a fixed price within a week." },
    ],
  },
  /** Book an intro call: the next few working days, in the visitor's own
   *  time zone. Times are studio time (Studio & SEO → Studio hours). */
  call: {
    show: true,
    label: "Book a call",
    title: "Thirty minutes, both founders.",
    muted: "Pick a time that suits you — it's shown in your time zone. We'll confirm by email.",
    days: 10,
    slots: ["10:30", "12:00", "14:30", "16:30", "18:00"],
    durationLabel: "30 min · video call",
    yourTimeLabel: "your time",
    noSlotsLabel: "No times left on this day — pick another.",
    pickLabel: "Pick a time",
    requestLabel: "Request this time",
    subject: "Intro call — {when}",
    body: "Hi Wingman,\n\nCould we talk on {when} ({studio})?\n\nA little about the project:\n",
  },
  /** The studio's business card: flips over, saves to contacts. */
  card: {
    show: true,
    label: "Our card",
    title: "Take a card.",
    muted: "The old-fashioned way. Turn it over, or save it straight to your phone's contacts.",
    line: "Web · Brand · Growth",
    backTitle: "Say hello",
    hoursLabel: "Studio hours",
    flipLabel: "Turn it over",
    saveLabel: "Save to contacts",
    copyLabel: "Copy email",
    copiedLabel: "Copied",
    phone: "",
  },
  showFaq: true,
};

const legalContext = ["Last updated", "3 December 2026", "India"];

export const privacy = {
  context: legalContext,
  title: "Privacy",
  muted: "in plain words.",
  lead: "What this website collects (very little), what happens to what you send us, and how to ask us to delete it.",
  sections: [
    {
      heading: "What the site collects",
      paragraphs: [
        "This website does not use analytics, advertising trackers or cookies. It keeps a few small notes in your own browser's storage, which never reach us: that you've seen the opening animation (so it doesn't replay on every visit), a copy of the site's words so pages open instantly next time, and the brief on the contact page while you write it, so a closed tab doesn't lose it. Clearing this site's data in your browser removes them all.",
        "Fonts are loaded from Fontshare, images from Framer's content delivery network, and the site's words and uploaded images from Supabase, where the studio edits them. Like any website request, those providers receive your IP address and browser details in order to deliver the files.",
      ],
    },
    {
      heading: "What you send us",
      paragraphs: [
        "When you send the brief on the contact page, what you wrote — your name, email, company and project details — is stored in the studio's database (Supabase), with the page and any campaign link that brought you to the site, so we can reply and keep track of the conversation. We may also be notified of it by email or in our team chat. If sending fails, the brief opens in your own email app instead, and nothing reaches us until you send it.",
        "When you write to us, we keep the conversation to reply, to scope work and, if we work together, for our records. We do not sell it, share it for marketing, or add you to a mailing list.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "Enquiries that don't become projects are deleted within twelve months. Project correspondence is kept for as long as the law requires us to keep business records.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: ["You can ask what we hold about you, ask us to correct it, or ask us to delete it. Write to {email} and we'll reply within a month."],
    },
  ],
  contentsLabel: "Contents",
  link: { label: "Read the terms →", href: "/terms" },
};

export const terms = {
  context: legalContext,
  title: "Terms",
  muted: "of using this site.",
  lead: "The ground rules for this website. Project work is covered by its own written agreement, never by this page.",
  sections: [
    {
      heading: "Using the site",
      paragraphs: [
        "You're welcome to browse, link to and share any page. Please don't copy the site's design, code or content wholesale, or use it to suggest an endorsement we haven't given.",
      ],
    },
    {
      heading: "Work shown here",
      paragraphs: [
        "Case studies are published with our clients' permission. Names, logos and imagery belong to their owners and appear here only to describe work we did for them.",
      ],
    },
    {
      heading: "Accuracy",
      paragraphs: [
        "We keep figures and descriptions accurate to the best of our knowledge at the time of writing. Prices and timelines on the site are typical, not quotes — every project is scoped and priced in writing.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: ["Questions about these terms: {email}."],
    },
  ],
  contentsLabel: "Contents",
  link: { label: "Read the privacy notice →", href: "/privacy-policy" },
};

export const notFound = {
  label: "404",
  context: ["Page not found"],
  title: "This page",
  muted: "flew off.",
  lead: "The link may be old or mistyped. These will get you back on course.",
  links: [
    { label: "Home", text: "Start from the top", href: "/" },
    { label: "Work", text: "Four case studies", href: "/work" },
    { label: "Contact", text: "Tell us what you were looking for", href: "/contact" },
  ],
};
