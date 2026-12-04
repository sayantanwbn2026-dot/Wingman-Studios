/* Collections: lists used in more than one place on the site. Edited in
   the CMS under "Collections". Seeded from the content the site launched with. */

export const services = {
  items: [
  {
    "number": "01",
    "title": "Web Development",
    "description": "Marketing sites, commerce and web apps built on React, Next.js and a headless CMS your team can edit without filing a ticket. Shipped with tests, analytics and a performance budget we hold ourselves to.",
    "disciplines": "Next.js / Headless CMS / Commerce / Web apps",
    "previewImage": "https://framerusercontent.com/images/F5yWiHfXdEKV58XLl1gYOjqdA8I.jpg?scale-down-to=1024&width=2752&height=1536",
    "previewAlt": "Macbook on a white table",
    "deliverables": [
      "Marketing site or platform",
      "Headless CMS set-up",
      "Performance budget & analytics"
    ],
    "outcome": {
      "value": "97",
      "label": "Median Lighthouse score at launch"
    },
    "timeline": "8–12 weeks",
    "from": "From €25k",
    "caseSlug": "northbound",
    "graphic": "build"
  },
  {
    "number": "02",
    "title": "Branding & Identity",
    "description": "Naming, wordmark, type system, art direction and the guidelines that keep it all intact once twelve other people start using it.",
    "disciplines": "Naming / Identity / Type systems / Guidelines",
    "previewImage": "https://framerusercontent.com/images/epJjNhcHyg2cb2rGKJcizcSX3o.jpg?scale-down-to=1024&width=2752&height=1536",
    "previewAlt": "Art direction and identity study",
    "deliverables": [
      "Name & wordmark",
      "Type and colour system",
      "Guidelines your team will use"
    ],
    "outcome": {
      "value": "0",
      "label": "Guideline exceptions requested at Kvartal in six months"
    },
    "timeline": "4–6 weeks",
    "from": "From €18k",
    "caseSlug": "kvartal",
    "graphic": "brand"
  },
  {
    "number": "03",
    "title": "Marketing & Growth",
    "description": "Positioning and messaging first, then the campaigns that carry it: paid acquisition, SEO, lifecycle email and reporting that answers what actually worked.",
    "disciplines": "Positioning / Paid / SEO / Lifecycle",
    "previewImage": "https://framerusercontent.com/images/pSgwzLdtBy6sGd1kRS87HlEE.jpg?scale-down-to=1024&width=2752&height=1536",
    "previewAlt": "Campaign planning study",
    "deliverables": [
      "Positioning & messaging",
      "Paid, SEO and lifecycle",
      "Reporting that shows its working"
    ],
    "outcome": {
      "value": "−54%",
      "label": "Cost per booked consultation, Lett Health"
    },
    "timeline": "Quarterly",
    "from": "Scoped in week one",
    "caseSlug": "lett-health",
    "graphic": "growth"
  },
  {
    "number": "04",
    "title": "Product & Design Systems",
    "description": "Interface design, prototypes and component libraries built in code — one source of truth for design and engineering instead of two that drift apart.",
    "disciplines": "UI design / Prototypes / Component libraries",
    "previewImage": "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?scale-down-to=1024&width=2752&height=1536",
    "previewAlt": "Interface and product design study",
    "deliverables": [
      "Interface design",
      "Coded component library",
      "Living documentation"
    ],
    "outcome": {
      "value": "4",
      "label": "Squads shipping from one Havn library"
    },
    "timeline": "Scoped in week one",
    "from": "From €60k",
    "caseSlug": "havn",
    "graphic": "system"
  }
],
};

export const testimonials = {
  items: [
  {
    "quote": "They rebuilt the site in ten weeks and then spent a fortnight making sure it actually held up. The checkout stopped losing people in the second week.",
    "name": "Marte Owren",
    "role": "Head of Digital",
    "company": "Northbound"
  },
  {
    "quote": "The identity survived contact with our own team, which is the only test that matters. Six months on, nobody has asked for an exception to the guidelines.",
    "name": "Jonas Helle",
    "role": "Managing Director",
    "company": "Kvartal"
  },
  {
    "quote": "We came for a campaign and got our positioning rewritten first. Annoying for a week, right for everything that followed.",
    "name": "Siri Lund",
    "role": "Marketing Lead",
    "company": "Lett Health"
  }
],
};

export const faqs = {
  items: [
  {
    "question": "What does a project cost?",
    "answer": "Identity work starts around €18k, a marketing site around €25k, and platform or product builds from €60k. We quote a fixed scope after the first week, so the number you see is the number you pay."
  },
  {
    "question": "How long does it take?",
    "answer": "A focused identity runs four to six weeks. A full site is eight to twelve. Platform work depends on how much of your current stack we keep — we tell you that at the end of orientation, not at the end of the project."
  },
  {
    "question": "Do you work with our in-house team?",
    "answer": "Often. We can lead, or sit inside your sprints and hand over as we go. Either way the work lives in your repo and your CMS from the first week, not ours."
  },
  {
    "question": "Who actually does the work?",
    "answer": "The people you meet in the first call. We are a small studio on purpose — two founders on every project, with trusted collaborators for film, photography and copy."
  },
  {
    "question": "Can you take over an existing site?",
    "answer": "Yes, if it's built on something we can reasonably maintain. We'll audit it first and tell you honestly whether to improve it or replace it; we have talked clients out of rebuilds more than once."
  },
  {
    "question": "What happens after launch?",
    "answer": "Two weeks of close monitoring are included. After that, a monthly retainer for continued work, or a documented handover with training for your team."
  }
],
};

export const process = {
  items: [
  {
    "number": "01",
    "title": "Orientation",
    "duration": "Week 1",
    "description": "We read what you already have — analytics, sales calls, the last agency's deck — and talk to the people who answer customer questions all day. You get a written point of view, not a workshop.",
    "deliverables": [
      "Audit",
      "Positioning note",
      "Scope and budget"
    ]
  },
  {
    "number": "02",
    "title": "Direction",
    "duration": "Weeks 2—3",
    "description": "Two routes, each taken far enough to judge: wordmark, type, colour, voice, and a page or screen that shows how it behaves. You pick one, we refine it.",
    "deliverables": [
      "Two routes",
      "Key screens",
      "Messaging"
    ]
  },
  {
    "number": "03",
    "title": "Build",
    "duration": "Weeks 4—9",
    "description": "Design and engineering in the same repo, shipping to a staging URL you can open any day of the week. Weekly demos, no month-long silences.",
    "deliverables": [
      "Design system",
      "Production build",
      "CMS and training"
    ]
  },
  {
    "number": "04",
    "title": "Launch & after",
    "duration": "Ongoing",
    "description": "We launch, watch the numbers for a fortnight and fix what the real world turns up. Then a monthly retainer, or a clean handover with documentation. Your call.",
    "deliverables": [
      "Launch plan",
      "Analytics",
      "Retainer or handover"
    ]
  }
],
};

export const clients = {
  items: [
  {
    "name": "Northbound"
  },
  {
    "name": "Kvartal"
  },
  {
    "name": "Lett Health"
  },
  {
    "name": "Havn Logistics"
  },
  {
    "name": "Grane Atelier"
  },
  {
    "name": "Halden Outerwear"
  },
  {
    "name": "Nord Ceramics"
  },
  {
    "name": "Bevegelse Festival"
  }
],
};

export const stats = {
  items: [
  {
    "value": 97,
    "prefix": "",
    "suffix": "",
    "label": "Median Lighthouse",
    "note": "On launch"
  },
  {
    "value": 54,
    "prefix": "",
    "suffix": "%",
    "label": "Lower cost per booking",
    "note": "Lett Health, 2026"
  },
  {
    "value": 12,
    "prefix": "",
    "suffix": "",
    "label": "Weeks for a full site",
    "note": "Start to launch"
  },
  {
    "value": 2,
    "prefix": "",
    "suffix": "",
    "label": "Founders on every project",
    "note": "Since day one"
  }
],
};

export const archive = {
  items: [
  {
    "title": "Store Steg",
    "discipline": "Web Development",
    "detail": "Next.js platform",
      "year": "2026",
    "image": "https://framerusercontent.com/images/F5yWiHfXdEKV58XLl1gYOjqdA8I.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Macbook on a white table"
  },
  {
    "title": "Neste",
    "discipline": "Web Development",
    "detail": "Booking web app",
      "year": "2026",
    "image": "https://framerusercontent.com/images/FcR74TwqXvO6c6TMNidBKdpl8Gw.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "A laptop on a table"
  },
  {
    "title": "Grane",
    "discipline": "Branding",
    "detail": "Atelier rebrand",
      "year": "2026",
    "image": "https://framerusercontent.com/images/epJjNhcHyg2cb2rGKJcizcSX3o.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Art direction and identity study"
  },
  {
    "title": "Nord",
    "discipline": "Branding",
    "detail": "Ceramics house",
      "year": "2026",
    "image": "https://framerusercontent.com/images/zq4QDpMUDSe8U6vC8q1kuHo.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "A wooden chair on a wooden floor"
  },
  {
    "title": "Linnea",
    "discipline": "Branding",
    "detail": "Workshop identity",
      "year": "2026",
    "image": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Two white vases with red flowers in them"
  },
  {
    "title": "Halden",
    "discipline": "Marketing",
    "detail": "Launch campaign",
      "year": "2026",
    "image": "https://framerusercontent.com/images/mRlzVX87wedDEcbUp4gbzYHA.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Campaign photography study"
  },
  {
    "title": "Bevegelse",
    "discipline": "Marketing",
    "detail": "Festival season",
      "year": "2026",
    "image": "https://framerusercontent.com/images/pSgwzLdtBy6sGd1kRS87HlEE.jpg?scale-down-to=1024&width=2752&height=1536",
    "alt": "Campaign planning study"
  }
],
};

export const projectFiles = {
  items: [
  {
    "id": "web",
    "label": "Web Development",
    "title": "File 01",
    "subtitle": "Web development",
    "line": "Wingman Studio · 2026",
    "footer": "Four builds",
    "summary": "Platforms, commerce and web apps. Each sheet is a build we shipped and still maintain.",
    "sheets": [
      {
        "image": "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Northbound commerce platform cover",
        "code": "Build 01",
        "title": "Northbound",
        "detail": "Headless commerce"
      },
      {
        "image": "https://framerusercontent.com/images/F5yWiHfXdEKV58XLl1gYOjqdA8I.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Macbook on a white table",
        "code": "Build 02",
        "title": "Store Steg",
        "detail": "Next.js platform"
      },
      {
        "image": "https://framerusercontent.com/images/FcR74TwqXvO6c6TMNidBKdpl8Gw.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "A laptop on a table",
        "code": "Build 03",
        "title": "Neste",
        "detail": "Booking web app"
      },
      {
        "image": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Havn logistics product cover",
        "code": "Build 04",
        "title": "Havn",
        "detail": "Component library"
      }
    ]
  },
  {
    "id": "branding",
    "label": "Branding",
    "title": "File 02",
    "subtitle": "Branding & identity",
    "line": "Wingman Studio · 2026",
    "footer": "Four identities",
    "summary": "Names, marks and type systems, with the guidelines that keep them standing up in the wild.",
    "sheets": [
      {
        "image": "https://framerusercontent.com/images/I1NQ7MhgJZAM7wsCJSvGGj4CFE.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Kvartal identity cover",
        "code": "Mark 01",
        "title": "Kvartal",
        "detail": "Property identity"
      },
      {
        "image": "https://framerusercontent.com/images/epJjNhcHyg2cb2rGKJcizcSX3o.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Art direction and identity study",
        "code": "Mark 02",
        "title": "Grane",
        "detail": "Atelier rebrand"
      },
      {
        "image": "https://framerusercontent.com/images/zq4QDpMUDSe8U6vC8q1kuHo.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "A wooden chair on a wooden floor",
        "code": "Mark 03",
        "title": "Nord",
        "detail": "Ceramics house"
      },
      {
        "image": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Two white vases with red flowers in them",
        "code": "Mark 04",
        "title": "Linnea",
        "detail": "Workshop identity"
      }
    ]
  },
  {
    "id": "marketing",
    "label": "Marketing",
    "title": "File 03",
    "subtitle": "Marketing & growth",
    "line": "Wingman Studio · 2026",
    "footer": "Four programmes",
    "summary": "Positioning, campaigns and lifecycle work — the numbers each one moved are on the sheet.",
    "sheets": [
      {
        "image": "https://framerusercontent.com/images/P6IQnaavzHj83nHeX0WeLpiy6g.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Snow covered mountain during daytime",
        "code": "Run 01",
        "title": "Lett Health",
        "detail": "−54% cost per booking"
      },
      {
        "image": "https://framerusercontent.com/images/mRlzVX87wedDEcbUp4gbzYHA.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Campaign photography study",
        "code": "Run 02",
        "title": "Halden",
        "detail": "Launch campaign"
      },
      {
        "image": "https://framerusercontent.com/images/pSgwzLdtBy6sGd1kRS87HlEE.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Campaign planning study",
        "code": "Run 03",
        "title": "Bevegelse",
        "detail": "Festival season"
      },
      {
        "image": "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?scale-down-to=1024&width=2752&height=1536",
        "alt": "Lifecycle programme study",
        "code": "Run 04",
        "title": "Kvartal",
        "detail": "Lifecycle email"
      }
    ]
  }
],
};

export const team = {
  items: [
  {
    "name": "Aarav Menon",
    "firstName": "Aarav",
    "initials": "AM",
    "role": "Co-founder · Brand & Strategy",
    "line": "Leads positioning, identity and art direction.",
    "badge": "Co-founder",
    "photo": "",
    "email": ""
  },
  {
    "name": "Ishita Rao",
    "firstName": "Ishita",
    "initials": "IR",
    "role": "Co-founder · Web & Growth",
    "line": "Leads engineering, performance and the marketing that runs on it.",
    "badge": "Co-founder",
    "photo": "",
    "email": ""
  }
],
};

/** The project estimator (home and services pages). Prices are in the
 *  studio's currency; a project's range is the sum of what's picked, scaled
 *  by size and speed. */
export const estimator = {
  show: true,
  label: "Estimate",
  title: "Price a project.",
  muted: "Pick what you need. The estimate prints as you go.",
  note: "A guide, not a quote. The fixed price comes in writing within a week of the first call.",
  currency: "€",
  servicesLabel: "What do you need?",
  sizeLabel: "How big is it?",
  speedLabel: "How soon?",
  extrasLabel: "Add-ons",
  services: [
    { label: "Website", need: "Website", low: 25000, high: 45000, weeksLow: 8, weeksHigh: 12 },
    { label: "Brand identity", need: "Brand identity", low: 18000, high: 30000, weeksLow: 4, weeksHigh: 6 },
    { label: "Marketing, first quarter", need: "Marketing & growth", low: 12000, high: 24000, weeksLow: 12, weeksHigh: 12 },
    { label: "Design system", need: "Design system", low: 30000, high: 60000, weeksLow: 10, weeksHigh: 14 },
  ],
  sizes: [
    { label: "Lean", note: "One focused thing, done well", cost: 0.75, time: 0.8 },
    { label: "Standard", note: "What most projects are", cost: 1, time: 1 },
    { label: "Ambitious", note: "More pages, markets or moving parts", cost: 1.6, time: 1.35 },
  ],
  speeds: [
    { label: "Usual pace", note: "", cost: 1, time: 1, timeline: "1–3 months" },
    { label: "Fast-track", note: "More people on it at once", cost: 1.2, time: 0.75, timeline: "As soon as possible" },
  ],
  extras: [
    { label: "Copywriting", low: 3000, high: 6000 },
    { label: "Photography & film", low: 4000, high: 9000 },
    { label: "Analytics & reporting set-up", low: 2000, high: 4000 },
  ],
  slip: {
    title: "Estimate",
    numberLabel: "No.",
    validLabel: "Valid for 30 days",
    sizeLine: "Size",
    speedLine: "Pace",
    totalLabel: "Estimated range",
    timelineLabel: "Timeline",
    weeksUnit: "weeks",
    empty: "Pick a service to start the estimate.",
  },
  sendLabel: "Send this as a brief",
  resetLabel: "Start again",
  /** Which budget answer the brief form gets, by the middle of the range. */
  budgets: [
    { upTo: 25000, label: "Under €25k" },
    { upTo: 60000, label: "€25–60k" },
    { upTo: 0, label: "€60k+" },
  ],
  message: "From the estimator: {lines}. Estimated {range}, about {weeks} weeks.",
};
