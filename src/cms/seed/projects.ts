import type { Project } from "../types";

/* The four case studies, exactly as the site showed them before the CMS.
   Each page is a list of blocks the CMS can add to, reorder and hide. */
export const SEED_PROJECTS: Project[] = [
  {
    "slug": "northbound",
    "title": "Northbound",
    "client": "Northbound Outdoor",
    "year": "2026",
    "discipline": "Web Development",
    "headline": "A headless commerce replatform for an outdoor brand — 180 pages rebuilt, checkout rewritten, and a build that ships in nine minutes instead of an afternoon.",
    "summary": "A headless commerce replatform for an outdoor brand: 180 pages rebuilt, checkout rewritten, and a build that ships in nine minutes instead of an afternoon.",
    "outcome": "Build time from an afternoon to nine minutes",
    "cover": "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?width=2752&height=1536",
    "coverAlt": "Cover image for the Northbound commerce platform case file",
    "coverCorner": "Web Development",
    "liveUrl": "",
    "facts": [
      {
        "label": "Client",
        "value": "Northbound Outdoor"
      },
      {
        "label": "Services",
        "value": "Headless commerce, Next.js build, Checkout, Performance"
      },
      {
        "label": "Duration",
        "value": "10 weeks"
      },
      {
        "label": "Year",
        "value": "2026"
      }
    ],
    "blocks": [
      {
        "id": "brief",
        "type": "brief",
        "label": "01 Brief",
        "title": "The brief.",
        "text": "Northbound had outgrown a theme-based store. Every campaign meant a developer, every deploy took an afternoon, and the checkout quietly lost people on mobile.",
        "approachLabel": "Approach",
        "approach": "We moved the catalogue to a headless CMS the marketing team could run themselves, rebuilt the storefront in Next.js against a strict performance budget, and rewrote checkout from the payment step backwards."
      },
      {
        "id": "motion",
        "type": "motion",
        "label": "02 In motion",
        "title": "The work, in motion.",
        "muted": "Scroll to play it through.",
        "graphic": "build",
        "caption": "Northbound · build",
        "steps": [
          {
            "at": 0,
            "title": "The storefront, rebuilt",
            "text": "180 pages on a content model the marketing team runs themselves."
          },
          {
            "at": 0.4,
            "title": "A budget on every page",
            "text": "Performance checked in CI on every template — a median Lighthouse score of 97 on mobile."
          },
          {
            "at": 0.6,
            "title": "Deploys in minutes",
            "text": "From an afternoon to nine minutes, on every deploy."
          }
        ]
      },
      {
        "id": "process",
        "type": "chapters",
        "label": "03 Process",
        "tone": "dark",
        "title": "How it came together.",
        "muted": "Three moves, in the order we made them.",
        "items": [
          {
            "kicker": "First",
            "title": "Content the team can run",
            "text": "A content model built around how Northbound actually sells — seasons, activities, kits — so a campaign page is an afternoon's editing, not a ticket.",
            "image": "https://framerusercontent.com/images/F5yWiHfXdEKV58XLl1gYOjqdA8I.jpg?width=2752&height=1536",
            "alt": "Laptop on a white table showing the new storefront"
          },
          {
            "kicker": "Then",
            "title": "A storefront on a budget",
            "text": "Every template shipped with a performance budget enforced in CI. 180 pages rebuilt, a median Lighthouse score of 97 at launch.",
            "image": "https://framerusercontent.com/images/FcR74TwqXvO6c6TMNidBKdpl8Gw.jpg?width=2752&height=1536",
            "alt": "A laptop open on a table during build review"
          },
          {
            "kicker": "Finally",
            "title": "Checkout, rewritten",
            "text": "Three steps became one screen with saved details. We watched it for a fortnight after launch and fixed what real customers turned up.",
            "image": "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?width=2752&height=1536",
            "alt": "Interface studies for the checkout flow"
          }
        ]
      },
      {
        "id": "gallery",
        "type": "gallery",
        "wide": {
          "image": "https://framerusercontent.com/images/u8cKOof7zMVEiwvWxmtX5bWJ8Jk.jpg?width=2752&height=1536",
          "alt": "Mountain landscape above still water from the Northbound campaign"
        },
        "pair": [
          {
            "image": "https://framerusercontent.com/images/civJJJzJmV1MZqSd3y9nxjXg5c.jpg?width=2752&height=1536",
            "alt": "Northbound campaign still"
          },
          {
            "image": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?width=2752&height=1536",
            "alt": "Fog over the sea and mountains along the coast"
          }
        ],
        "captions": true
      },
      {
        "id": "results",
        "type": "results",
        "label": "04 Results",
        "title": "What changed.",
        "muted": "Measured after launch, not promised before it.",
        "items": [
          {
            "value": 180,
            "prefix": "",
            "suffix": "",
            "label": "Pages rebuilt",
            "note": "In ten weeks"
          },
          {
            "value": 9,
            "prefix": "",
            "suffix": " min",
            "label": "Build time, down from an afternoon",
            "note": "Every deploy"
          },
          {
            "value": 97,
            "prefix": "",
            "suffix": "",
            "label": "Median Lighthouse at launch",
            "note": "Mobile"
          }
        ]
      },
      {
        "id": "quote",
        "type": "quote",
        "label": "Client",
        "quote": "They rebuilt the site in ten weeks and then spent a fortnight making sure it actually held up. The checkout stopped losing people in the second week.",
        "name": "Marte Owren",
        "role": "Head of Digital",
        "company": "Northbound"
      }
    ],
    "seo": {
      "title": "Northbound — Web Development case study — Wingman Studio",
      "description": "A headless commerce replatform for an outdoor brand — 180 pages rebuilt, checkout rewritten, and a build that ships in nine minutes instead of an afternoon."
    }
  },
  {
    "slug": "kvartal",
    "title": "Kvartal",
    "client": "Kvartal Property",
    "year": "2026",
    "discipline": "Branding",
    "headline": "A full identity for a property developer — naming, wordmark, a type system built for signage, and a 60-page book the sales team actually uses.",
    "summary": "A full identity for a property developer — naming, wordmark, a type system built for signage, and a 60-page book the sales team actually uses.",
    "outcome": "No guideline exceptions requested in six months",
    "cover": "https://framerusercontent.com/images/I1NQ7MhgJZAM7wsCJSvGGj4CFE.jpg?width=2752&height=1536",
    "coverAlt": "Cover image for the Kvartal identity case file",
    "coverCorner": "Branding",
    "liveUrl": "",
    "facts": [
      {
        "label": "Client",
        "value": "Kvartal Property"
      },
      {
        "label": "Services",
        "value": "Naming, Wordmark, Type system, Guidelines"
      },
      {
        "label": "Duration",
        "value": "6 weeks"
      },
      {
        "label": "Year",
        "value": "2026"
      }
    ],
    "blocks": [
      {
        "id": "brief",
        "type": "brief",
        "label": "01 Brief",
        "title": "The brief.",
        "text": "A new developer with a strong site and no name to sell it under. The identity had to work on a hoarding at forty metres and in a sales deck at forty centimetres.",
        "approachLabel": "Approach",
        "approach": "We started with the name, built the wordmark from the signage up, and wrote guidelines as answers to the questions the sales team would actually ask."
      },
      {
        "id": "motion",
        "type": "motion",
        "label": "02 In motion",
        "title": "The work, in motion.",
        "muted": "Scroll to play it through.",
        "graphic": "brand",
        "caption": "Kvartal · identity",
        "steps": [
          {
            "at": 0,
            "title": "A name with a place in it",
            "text": "Kvartal — the quarter. Short enough for a hoarding, easy to say in every language the buyers speak."
          },
          {
            "at": 0.4,
            "title": "Type built for signage",
            "text": "Drawn for distance first: generous apertures and a heavy weight for wayfinding."
          },
          {
            "at": 0.66,
            "title": "A book people open",
            "text": "Sixty pages organised by task. No exceptions requested in six months."
          }
        ]
      },
      {
        "id": "process",
        "type": "chapters",
        "label": "03 Process",
        "tone": "dark",
        "title": "How it came together.",
        "muted": "Three moves, in the order we made them.",
        "items": [
          {
            "kicker": "First",
            "title": "A name with a place in it",
            "text": "Kvartal — the quarter. Short enough for a hoarding, specific enough to own, and easy to say in every language the buyers speak.",
            "image": "https://framerusercontent.com/images/epJjNhcHyg2cb2rGKJcizcSX3o.jpg?width=2752&height=1536",
            "alt": "Art direction and identity study"
          },
          {
            "kicker": "Then",
            "title": "Type built for signage",
            "text": "A type system drawn for distance first: generous apertures, a heavy weight for wayfinding, and a text cut that survives a photocopier.",
            "image": "https://framerusercontent.com/images/I1NQ7MhgJZAM7wsCJSvGGj4CFE.jpg?width=2752&height=1536",
            "alt": "Kvartal identity in print"
          },
          {
            "kicker": "Finally",
            "title": "A book people open",
            "text": "Sixty pages, organised by task rather than by asset. The most-used page is “I need a sign by Friday”.",
            "image": "https://framerusercontent.com/images/zq4QDpMUDSe8U6vC8q1kuHo.jpg?width=2752&height=1536",
            "alt": "A wooden chair on a wooden floor in the sales suite"
          }
        ]
      },
      {
        "id": "gallery",
        "type": "gallery",
        "wide": {
          "image": "https://framerusercontent.com/images/mRlzVX87wedDEcbUp4gbzYHA.jpg?width=2752&height=1536",
          "alt": "Campaign photography for the Kvartal launch"
        },
        "pair": [
          {
            "image": "https://framerusercontent.com/images/epJjNhcHyg2cb2rGKJcizcSX3o.jpg?width=2752&height=1536",
            "alt": "Identity study detail"
          },
          {
            "image": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?width=2752&height=1536",
            "alt": "Two white vases with red flowers in the show apartment"
          }
        ],
        "captions": true
      },
      {
        "id": "results",
        "type": "results",
        "label": "04 Results",
        "title": "What changed.",
        "muted": "Measured after launch, not promised before it.",
        "items": [
          {
            "value": 60,
            "prefix": "",
            "suffix": "",
            "label": "Pages in a book the team uses",
            "note": "Guidelines"
          },
          {
            "value": 0,
            "prefix": "",
            "suffix": "",
            "label": "Guideline exceptions requested",
            "note": "In six months"
          },
          {
            "value": 6,
            "prefix": "",
            "suffix": " wks",
            "label": "From brief to launch",
            "note": "Name to signage"
          }
        ]
      },
      {
        "id": "quote",
        "type": "quote",
        "label": "Client",
        "quote": "The identity survived contact with our own team, which is the only test that matters. Six months on, nobody has asked for an exception to the guidelines.",
        "name": "Jonas Helle",
        "role": "Managing Director",
        "company": "Kvartal"
      }
    ],
    "seo": {
      "title": "Kvartal — Branding case study — Wingman Studio",
      "description": "A full identity for a property developer — naming, wordmark, a type system built for signage, and a 60-page book the sales team actually uses."
    }
  },
  {
    "slug": "lett-health",
    "title": "Lett Health",
    "client": "Lett Health Clinics",
    "year": "2026",
    "discipline": "Marketing",
    "headline": "Positioning, paid acquisition and a lifecycle programme for a clinic group. Cost per booked consultation down by just over half in two quarters.",
    "summary": "Positioning, paid acquisition and a lifecycle programme for a clinic group. Cost per booked consultation down by just over half in two quarters.",
    "outcome": "Cost per booked consultation down 54%",
    "cover": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?width=2752&height=1536",
    "coverAlt": "Cover image for the Lett Health growth case file",
    "coverCorner": "Marketing",
    "liveUrl": "",
    "facts": [
      {
        "label": "Client",
        "value": "Lett Health Clinics"
      },
      {
        "label": "Services",
        "value": "Positioning, Paid acquisition, Lifecycle email, Reporting"
      },
      {
        "label": "Duration",
        "value": "2 quarters"
      },
      {
        "label": "Year",
        "value": "2026"
      }
    ],
    "blocks": [
      {
        "id": "brief",
        "type": "brief",
        "label": "01 Brief",
        "title": "The brief.",
        "text": "Lett Health came to us for a campaign. Their ads were competing on price against clinics twice their size, and every booking cost more than the last.",
        "approachLabel": "Approach",
        "approach": "We rewrote the positioning before touching the media plan — then rebuilt paid search around the questions patients actually ask, and added the follow-up emails nobody had written."
      },
      {
        "id": "motion",
        "type": "motion",
        "label": "02 In motion",
        "title": "The work, in motion.",
        "muted": "Scroll to play it through.",
        "graphic": "growth",
        "caption": "Lett Health · growth",
        "steps": [
          {
            "at": 0,
            "title": "Positioning first",
            "text": "The line came from the receptionists who answer the phone all day."
          },
          {
            "at": 0.3,
            "title": "Cost per booking, halved",
            "text": "Fewer, sharper campaigns organised by symptom. Down 54% in two quarters."
          },
          {
            "at": 0.68,
            "title": "One report everyone reads",
            "text": "Bookings, cost and no-shows — monthly, in plain words."
          }
        ]
      },
      {
        "id": "process",
        "type": "chapters",
        "label": "03 Process",
        "tone": "dark",
        "title": "How it came together.",
        "muted": "Three moves, in the order we made them.",
        "items": [
          {
            "kicker": "First",
            "title": "Positioning first",
            "text": "Interviews with the receptionists who answer the phone all day gave us the line: the clinic that tells you what's wrong before it sells you anything.",
            "image": "https://framerusercontent.com/images/pSgwzLdtBy6sGd1kRS87HlEE.jpg?width=2752&height=1536",
            "alt": "Campaign planning study"
          },
          {
            "kicker": "Then",
            "title": "Paid, rebuilt",
            "text": "Fewer, sharper campaigns organised by symptom rather than service, each landing on a page that answers the question it was searched with.",
            "image": "https://framerusercontent.com/images/mRlzVX87wedDEcbUp4gbzYHA.jpg?width=2752&height=1536",
            "alt": "Campaign photography study"
          },
          {
            "kicker": "Finally",
            "title": "The emails nobody wrote",
            "text": "A lifecycle programme for the gap between booking and appointment — the week where most no-shows used to happen.",
            "image": "https://framerusercontent.com/images/P6IQnaavzHj83nHeX0WeLpiy6g.jpg?width=2752&height=1536",
            "alt": "Snow covered mountain in daylight from the campaign"
          }
        ]
      },
      {
        "id": "gallery",
        "type": "gallery",
        "wide": {
          "image": "https://framerusercontent.com/images/iyxHK4kQaDDXe2IkOQ4l8Ht18.jpg?width=2752&height=1536",
          "alt": "Two white vases with red flowers in a Lett Health clinic"
        },
        "pair": [
          {
            "image": "https://framerusercontent.com/images/pSgwzLdtBy6sGd1kRS87HlEE.jpg?width=2752&height=1536",
            "alt": "Campaign planning wall"
          },
          {
            "image": "https://framerusercontent.com/images/P6IQnaavzHj83nHeX0WeLpiy6g.jpg?width=2752&height=1536",
            "alt": "Campaign still of a snow-covered mountain"
          }
        ],
        "captions": true
      },
      {
        "id": "results",
        "type": "results",
        "label": "04 Results",
        "title": "What changed.",
        "muted": "Measured after launch, not promised before it.",
        "items": [
          {
            "value": 54,
            "prefix": "",
            "suffix": "%",
            "label": "Lower cost per booked consultation",
            "note": "Two quarters"
          },
          {
            "value": 2,
            "prefix": "",
            "suffix": "",
            "label": "Quarters to get there",
            "note": "2026"
          },
          {
            "value": 1,
            "prefix": "",
            "suffix": "",
            "label": "Report everyone reads",
            "note": "Monthly"
          }
        ]
      },
      {
        "id": "quote",
        "type": "quote",
        "label": "Client",
        "quote": "We came for a campaign and got our positioning rewritten first. Annoying for a week, right for everything that followed.",
        "name": "Siri Lund",
        "role": "Marketing Lead",
        "company": "Lett Health"
      }
    ],
    "seo": {
      "title": "Lett Health — Marketing case study — Wingman Studio",
      "description": "Positioning, paid acquisition and a lifecycle programme for a clinic group. Cost per booked consultation down by just over half in two quarters."
    }
  },
  {
    "slug": "havn",
    "title": "Havn",
    "client": "Havn Logistics",
    "year": "2026",
    "discipline": "Product & Systems",
    "headline": "A design system and component library for a logistics product, shared by four squads and documented so nobody has to ask which button is the real one.",
    "summary": "A design system and component library for a logistics product, shared by four squads and documented so nobody has to ask which button is the real one.",
    "outcome": "Four squads shipping from one library",
    "cover": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?width=2752&height=1536",
    "coverAlt": "Cover image for the Havn design system case file",
    "coverCorner": "Product & Systems",
    "liveUrl": "",
    "facts": [
      {
        "label": "Client",
        "value": "Havn Logistics"
      },
      {
        "label": "Services",
        "value": "Interface design, Component library, Documentation"
      },
      {
        "label": "Duration",
        "value": "12 weeks"
      },
      {
        "label": "Year",
        "value": "2026"
      }
    ],
    "blocks": [
      {
        "id": "brief",
        "type": "brief",
        "label": "01 Brief",
        "title": "The brief.",
        "text": "Four product squads, three versions of every button, and a design file nobody trusted. Shipping a new screen meant a week of arguing about spacing.",
        "approachLabel": "Approach",
        "approach": "We audited every screen, agreed the decisions once, and built the components in code — so the library in the repo is the source of truth and the design file follows it."
      },
      {
        "id": "motion",
        "type": "motion",
        "label": "02 In motion",
        "title": "The work, in motion.",
        "muted": "Scroll to play it through.",
        "graphic": "system",
        "caption": "Havn · system",
        "steps": [
          {
            "at": 0,
            "title": "An honest audit",
            "text": "Every screen printed and pinned: forty-one button styles in production."
          },
          {
            "at": 0.3,
            "title": "Three, chosen together",
            "text": "Decided once, built in code, with tokens for colour, type and spacing."
          },
          {
            "at": 0.66,
            "title": "Four squads, one library",
            "text": "Every squad ships from the same components, documented for the person in a hurry."
          }
        ]
      },
      {
        "id": "process",
        "type": "chapters",
        "label": "03 Process",
        "tone": "dark",
        "title": "How it came together.",
        "muted": "Three moves, in the order we made them.",
        "items": [
          {
            "kicker": "First",
            "title": "An honest audit",
            "text": "Every screen in the product, printed and pinned. Forty-one button styles became three, and the squads chose them together.",
            "image": "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?width=2752&height=1536",
            "alt": "Interface and product design study"
          },
          {
            "kicker": "Then",
            "title": "Built in code",
            "text": "Components written in the squads' own stack, with tokens for colour, type and spacing — one source of truth instead of two that drift.",
            "image": "https://framerusercontent.com/images/FcR74TwqXvO6c6TMNidBKdpl8Gw.jpg?width=2752&height=1536",
            "alt": "A laptop on a table during a component review"
          },
          {
            "kicker": "Finally",
            "title": "Documentation as a product",
            "text": "Usage notes written for the person in a hurry: when to use it, when not to, and the one example to copy.",
            "image": "https://framerusercontent.com/images/F5yWiHfXdEKV58XLl1gYOjqdA8I.jpg?width=2752&height=1536",
            "alt": "MacBook on a white table showing the documentation site"
          }
        ]
      },
      {
        "id": "gallery",
        "type": "gallery",
        "wide": {
          "image": "https://framerusercontent.com/images/kwFWlnaxm7piVsrjsSS1ywUP7M.jpg?width=2752&height=1536",
          "alt": "Fog over the sea and mountains along the coast"
        },
        "pair": [
          {
            "image": "https://framerusercontent.com/images/TUi9hZ9ml7iFjT8UZojOLQR79ws.jpg?width=2752&height=1536",
            "alt": "Component library detail"
          },
          {
            "image": "https://framerusercontent.com/images/u8cKOof7zMVEiwvWxmtX5bWJ8Jk.jpg?width=2752&height=1536",
            "alt": "Mountain landscape above still water"
          }
        ],
        "captions": true
      },
      {
        "id": "results",
        "type": "results",
        "label": "04 Results",
        "title": "What changed.",
        "muted": "Measured after launch, not promised before it.",
        "items": [
          {
            "value": 4,
            "prefix": "",
            "suffix": "",
            "label": "Squads shipping from one library",
            "note": "Since launch"
          },
          {
            "value": 3,
            "prefix": "",
            "suffix": "",
            "label": "Button styles, down from 41",
            "note": "After the audit"
          },
          {
            "value": 12,
            "prefix": "",
            "suffix": " wks",
            "label": "Audit to adoption",
            "note": "Including docs"
          }
        ]
      }
    ],
    "seo": {
      "title": "Havn — Product & Systems case study — Wingman Studio",
      "description": "A design system and component library for a logistics product, shared by four squads and documented so nobody has to ask which button is the real one."
    }
  }
];
