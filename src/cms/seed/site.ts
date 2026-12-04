/* Site-wide content: studio details, SEO, navigation, footer, the closing
   call to action and every interface label. */

export const settings = {
  studioName: "Wingman Studio",
  /** Shown in the header, menu and page-change curtain. */
  wordmarkSmall: "WINGMAN STUDIO®",
  /** The large wordmark in the hero and footer. */
  wordmark: "WINGMAN STUDIO",
  email: "hello@wingman.studio",
  location: "India",
  descriptor: "Web, brand & growth studio",
  /** Studio hours (India time) — drive the "open now" status on Contact. */
  hours: { open: 10, close: 19, timezone: "Asia/Kolkata", timezoneLabel: "IST" },
  availability: { show: true, label: "Available for projects" },
  social: [
  {
    "label": "Instagram",
    "href": "https://instagram.com"
  },
  {
    "label": "LinkedIn",
    "href": "https://linkedin.com"
  },
  {
    "label": "GitHub",
    "href": "https://github.com"
  }
],
  legal: [
  {
    "label": "Privacy Policy",
    "href": "/privacy-policy"
  },
  {
    "label": "Terms",
    "href": "/terms"
  }
],
  copyright: "© 2026 Wingman Studio",
  seo: {
    siteName: "Wingman Studio",
    /** The live address, e.g. https://wingman.studio — for search engines and
     *  link previews. Empty: the Vercel production address is used. */
    siteUrl: "",
    /** The picture link previews show (WhatsApp, LinkedIn, iMessage…). */
    shareImage: "/og.jpg",
    home: {
      title: "Wingman Studio — Web, brand & growth studio, India",
      description:
        "Wingman Studio designs and builds websites, shapes brand identities and runs the marketing that puts them in front of the right people. A web development, branding and marketing studio in India.",
    },
    work: {
      title: "Work — Wingman Studio",
      description: "Case studies in web development, branding, marketing and design systems from Wingman Studio, a small studio in India.",
    },
    services: {
      title: "Services — Wingman Studio",
      description: "Web development, branding & identity, marketing & growth, and product & design systems — from one small team in India.",
    },
    about: {
      title: "About — Wingman Studio",
      description:
        "Wingman Studio is a small web, brand and growth studio in India: founded in 2026 by two founders who work on every project. Our story and the people behind the work.",
    },
    contact: {
      title: "Contact — Wingman Studio",
      description: "Tell us what you're making. Wingman Studio replies within one working day, usually with questions.",
    },
    privacy: { title: "Privacy — Wingman Studio", description: "How Wingman Studio handles what you send us." },
    terms: { title: "Terms — Wingman Studio", description: "Terms for using the Wingman Studio website." },
    notFound: { title: "Not found — Wingman Studio", description: "This page doesn't exist. Find your way back to Wingman Studio." },
  },
};

export const navigation = {
  /** Pages in the menu (with a preview image each) and, if ticked, the header. */
  items: [
  {
    "number": "01",
    "label": "Home",
    "href": "/",
    "image": "https://framerusercontent.com/images/jo93R83Vd9E0Rh1JcLD6MVV7Zs.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Wingman Studio home preview",
    "inHeader": false
  },
  {
    "number": "02",
    "label": "Work",
    "href": "/work",
    "image": "https://framerusercontent.com/images/HUpzqnIpxDQkfbLKs0w3LMIAg.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Wingman Studio selected work preview",
    "inHeader": true
  },
  {
    "number": "03",
    "label": "Services",
    "href": "/services",
    "image": "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Interface and product design study",
    "inHeader": true
  },
  {
    "number": "04",
    "label": "About",
    "href": "/about",
    "image": "https://framerusercontent.com/images/mRlzVX87wedDEcbUp4gbzYHA.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "About Wingman Studio",
    "inHeader": true
  },
  {
    "number": "05",
    "label": "Contact",
    "href": "/contact",
    "image": "https://framerusercontent.com/images/wsdu6FtKtG9BBt96K4h2Ho7E4.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Wingman Studio contact preview",
    "inHeader": true
  }
],
  menuLabel: "Menu",
  closeLabel: "Close",
  homeLabel: "Wingman Studio home",
  youAreHere: "You are here",
  enquiriesLabel: "Enquiries",
  socialLabel: "Social",
  localTimeLabel: "Local time",
  menuAriaLabel: "Site navigation",
};

export const footer = {
  label: "Contact",
  title: "Let’s work together.",
  copyLabel: "Copy email address",
  copiedLabel: "Email address copied",
  pagesLabel: "Pages",
  socialLabel: "Social",
  legalLabel: "Legal",
  localTimeLabel: "Local time",
  backToTop: "Back to top ↑",
};

export const cta = {
  /** The words that scroll past at the top of the closing section. */
  marquee: ["Web development", "Branding", "Marketing", "Design systems"],
  label: "Next step",
  title: "Got a project?",
  muted: "Give it a wingman.",
  button: { label: "Start a project", href: "/contact" },
  showEmail: true,
  note: "Tell us what you're making and when it needs to be live. We reply within one working day, usually with questions.",
};

export const ui = {
  preloader: {
    title: "WINGMAN STUDIO — WEB · BRAND · GROWTH",
    corner: "India",
    frames: [
  {
    "src": "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "src": "https://framerusercontent.com/images/I1NQ7MhgJZAM7wsCJSvGGj4CFE.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "src": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "src": "https://framerusercontent.com/images/P6IQnaavzHj83nHeX0WeLpiy6g.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "src": "https://framerusercontent.com/images/zq4QDpMUDSe8U6vC8q1kuHo.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  },
  {
    "src": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": ""
  }
],
  },
  transition: { corner: "India · IST" },
  skipLink: "Skip to content",
  /** The search palette: ⌘K / Ctrl K anywhere, or the header and menu. */
  command: {
    show: true,
    label: "Search",
    placeholder: "Search pages, projects and services…",
    empty: "Nothing by that name. Try “brand” or “contact”.",
    pagesGroup: "Pages",
    projectsGroup: "Projects",
    servicesGroup: "Services",
    actionsGroup: "Quick actions",
    copyEmail: "Copy the email address",
    copied: "Email copied",
    startProject: "Start a project",
    estimate: "Price a project",
    bookCall: "Book an intro call",
    footer: "↑↓ to move · ↵ to open · esc to close",
  },
  backToTop: "Back to top",
  cursor: { view: "View →", read: "Read", next: "Next", prev: "Prev", drag: "Drag", dragging: "Dragging", write: "Write", send: "Send", talk: "Let's talk", top: "Top" },
};
