# Wingman Studio CMS

Everything on the website — every word, image, link, list, project page, section order and search title — is edited at **`/admin`**. Nothing visible on the site is hardcoded any more.

---

## Signing in

1. Go to `https://<your-site>/admin`.
2. Sign in with the email and password of your editor account.
3. Forgot it? Use **Forgot your password?** on the sign-in screen; the reset link brings you back to `/admin`.

The **first** account that ever signs in becomes the first editor, and the CMS loads the site's current content into the database automatically. After that, only editors can change anything; add more under **Editors & account**.

---

## Where everything is

| In the sidebar | What it edits |
|---|---|
| **Overview** | Shortcuts, recent saves, anything still unsaved. |
| **Projects** | Every project page. Order (arrows), publish / draft (switch), duplicate, delete, **New project**. |
| **Media** | Upload images and video; copy a file's link; delete files. |
| **Pages → Home** | Section order and visibility, hero slides, statement, selected works, showreel (videos, poster, sound on by default), image strip, and the words of every home section. |
| **Pages → Work** | Masthead, the numbers board, filters and view labels, archive heading, and the words used on every project page. |
| **Pages → Services / About / Contact** | Each page's masthead and words; the contact form's questions, options, errors and confirmation; the studio-status lines. |
| **Pages → Privacy / Terms / Not found** | The legal pages and the 404 page. |
| **Collections** | Lists used in more than one place: Services, Testimonials, FAQs, Process, Clients, Results numbers, Archive, Project files (the folders and their sheets), Team. |
| **Site → Studio & SEO** | Studio name, wordmarks, email, location, hours and time zone, availability, social and legal links, copyright, and each page's search title and description. |
| **Site → Navigation** | The menu pages, their preview images, and which also show in the header. |
| **Site → Footer / Closing call to action / Interface labels** | The footer, the “Got a project?” section, the opening animation, the page-change curtain and the small labels that follow the cursor. |

---

## Editing

- **Live preview.** On wide screens the real site sits beside the form and updates as you type. Clicking into a section scrolls the preview to it. Switch between desktop and phone width at the top of the preview.
- **Save & publish** (or **Ctrl/⌘ + S**) puts changes live straight away. The dot next to a page in the sidebar means it has unsaved changes; they're kept while you move around the CMS, and the browser warns you before closing the tab.
- **Discard** throws away unsaved changes. **History** lists the last 40 saves of that page or project — **Restore** loads one into the editor for you to check, then save. **Original** loads the content the site launched with.
- **Lists** (slides, FAQs, team, sheets…): open an item to edit it; use the arrows to reorder, the copy icon to duplicate, the bin to remove, **Add** to create a new one.
- **Images and video:** click **Choose** to pick from the library, upload, reuse an image already on the site, or paste a link. You can also drop a file straight onto any image field. Photos are resized to 2400px and saved as WebP automatically. Videos: MP4, up to 50 MB.
- **Links:** pick a page or project from the list, or type any address (`https://…`, `mailto:…`).
- **Words in curly brackets** are filled in by the site: `{email}`, `{cases}`, `{archive}`, `{project}`, `{name}`.

---

## Project pages

Open a project from **Projects**. Three tabs:

- **Page sections** — the page builder. The cover is always first; below it, add sections anywhere (**Add section**), open one to edit it, hide it (eye icon) without deleting it, move it, duplicate it or delete it. Section types:
  - **Brief** — the problem, then the approach (it fills in as you scroll).
  - **In motion** — a pinned drawing that plays as you scroll, with numbered steps. Choose one of four drawings; edit every step.
  - **Chapters** — moves in order, each with an image that stays pinned; light or dark.
  - **Gallery** — one full-screen image, then a pair.
  - **Image** — one image, full screen or inside the margins, with a caption.
  - **Image pair** — two images side by side with captions.
  - **Text** — a heading and paragraphs, light or dark.
  - **Results** — numbers that count up (with before/after text, e.g. “−” and “%”, or counting down from a starting number).
  - **Quote** — the client's words, name and role.
  - **Video** — an MP4 with controls.
- **Basics & cover** — title, address (`/work/…`), client, year, discipline, headline, the home-page summary, the one-line outcome, cover image and its description, the corner label, and the facts row (any labels you like).
- **Search & sharing** — the title and description search engines and link previews show.

New projects start as **drafts** (not on the site). Switch to **Published** when ready. The work page, the home page's selected works (choose which under Home → Selected works), the “next project” link and the page itself all follow automatically.

---

## One-time setup (Supabase)

1. **Create the database tables.** In the Supabase dashboard open **SQL Editor**, paste the contents of `supabase/migrations/20261203000000_cms.sql`, and run it. (Optional: also run `supabase/seed.sql` — otherwise the CMS loads the content the first time you sign in.)
2. **Connect the site.** Add two environment variables in Vercel (Project → Settings → Environment Variables), then redeploy:
   - `VITE_SUPABASE_URL` — the project URL (Supabase → Project Settings → API).
   - `VITE_SUPABASE_ANON_KEY` — the **publishable** (anon) key from the same page. It is safe in the browser: the database only lets the public read; only signed-in editors can write.
3. **Create your editor account.** Supabase → **Authentication → Users → Add user**: your email and a password, with **Auto confirm** on.
4. **Lock sign-ups.** Supabase → **Authentication → Sign In / Providers**: turn off **Allow new users to sign up**. Editor accounts are then only ever created by you, in the dashboard.
5. **Password resets.** Supabase → **Authentication → URL Configuration**: set the Site URL to your domain and add `https://<your-site>/admin/` to the redirect URLs.
6. Sign in at `/admin`. The first sign-in makes you the first editor and loads the site's content.

## How it works (for developers)

- `src/cms/` — the content model. `seed/` holds every document as the site launched; `content.tsx` serves content to the site (browser cache → live fetch from Supabase → seed fallback) and accepts drafts from the CMS preview (`?cms-preview`).
- `src/admin/` — the CMS app, built separately (`vite.admin.config.ts`) to `dist/admin/index.html`, so visitors never download it.
- `supabase/migrations/` — tables (`site_documents`, `projects`, `content_versions`, `cms_admins`), row-level security, history triggers and the `media` bucket.
- At build time, page titles and descriptions (and the list of project pages) come from the live CMS when it's reachable, so search engines see current text after each deploy.
- `npm run dev:admin` runs the CMS locally on port 5174; `npm run cms:seed-sql` regenerates `supabase/seed.sql` from the seed.
