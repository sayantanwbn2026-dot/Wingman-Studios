# Wingman Studio CMS

Everything on the website — every word, image, link, list, project page, section order and search title — is edited at **`/admin`**. Nothing visible on the site is hardcoded any more.

---

## Signing in

1. Go to `https://<your-site>/admin`.
2. Sign in with the email and password of your editor account.
3. Forgot it? Use **Forgot your password?** on the sign-in screen; the reset link brings you back to `/admin`.

Only **editors** can change anything. Nobody can make themselves an editor: an existing editor adds people under **Editors & account** (their account must exist in Supabase first). Five wrong passwords in a row pause sign-in on that browser for 30 seconds, doubling each time.

---

## Where everything is

| In the sidebar | What it edits |
|---|---|
| **Overview** | Shortcuts, recent saves, anything still unsaved. |
| **Projects** | Every project page. Order (arrows), publish / draft (switch), duplicate, delete, **New project**. |
| **Media** | Upload images and video; copy a file's link; delete files. |
| **Pages → Home** | Section order and visibility, hero slides, statement, selected works, showreel (videos, poster, sound on by default), image strip, and the words of every home section. |
| **Pages → Work** | Masthead, the numbers board, filters and view labels, archive heading, and the words used on every project page. |
| **Pages → Services / About / Contact** | Each page's masthead and words; the contact form's questions, options, errors and confirmation; the studio-status lines. About also holds **The studio wall** (the pinboard: photos, notes, index card, colour swatches, stamp — and where each sits). Contact also holds **Book a call** (the times offered, in studio time) and the **Business card**. |
| **Pages → Privacy / Terms / Not found** | The legal pages and the 404 page. |
| **Collections** | Lists used in more than one place: Services, **Project estimator** (the “Price a project” calculator: services and their price ranges, sizes, paces, add-ons, and the budget bands it fills into the brief), Testimonials, FAQs, Process, Clients, Results numbers, Archive, Project files (the folders and their sheets), Team. |
| **Site → Studio & SEO** | Studio name, wordmarks, email, location, hours and time zone, availability, social and legal links, copyright, and each page's search title and description. |
| **Site → Navigation** | The menu pages, their preview images, and which also show in the header. |
| **Site → Footer / Closing call to action / Interface labels** | The footer, the “Got a project?” section, the **opening** (the line under the logo, how many seconds it runs, whether it plays sound and how loud), the page-change curtain, the **search palette** (⌘K / Ctrl K) and the small labels that follow the cursor. |

---

## The opening

Visitors see it on their first visit (and again after twenty minutes away): the wing, large on a dark screen, fills with light as the site loads; after about three seconds a hairline cuts across it and the screen splits open onto the page. Nobody has to press anything, and Esc skips it. A quiet sound plays with the split for visitors who have tapped or pressed a key while it loads; browsers block sound before that, so everyone else gets it silently. To see it again yourself, add `?intro` to any address (e.g. `https://<your-site>/?intro`). The line under the logo, how many seconds it runs, and the sound's on/off and volume are under **Site → Interface labels → Opening**.

## Editing

- **Live preview.** On wide screens the real site sits beside the form and updates as you type. Clicking into a section scrolls the preview to it. Switch between desktop and phone width at the top of the preview.
- **Save & publish** (or **Ctrl/⌘ + S**) puts changes live straight away. The dot next to a page in the sidebar means it has unsaved changes; they're kept while you move around the CMS, and the browser warns you before closing the tab.
- **Discard** throws away unsaved changes. **History** lists the last 40 saves of that page or project — **Restore** loads one into the editor for you to check, then save. **Original** loads the content the site launched with.
- **Lists** (slides, FAQs, team, sheets…): open an item to edit it; use the arrows to reorder, the copy icon to duplicate, the bin to remove, **Add** to create a new one.
- **Images and video:** click **Choose** to pick from the library, upload, reuse an image already on the site, or paste a link. You can also drop a file straight onto any image field. Photos are resized to 2400px and saved as WebP automatically. Videos: MP4, up to 50 MB.
- **Links:** pick a page or project from the list, or type any address (`https://…`, `mailto:…`).
- **Words in curly brackets** are filled in by the site: `{email}`, `{cases}`, `{archive}`, `{project}`, `{name}`.

## Tools that save time

- **Search everything (Ctrl/⌘ + K, or the box at the top of the sidebar).** Type any words you remember — from a heading, an FAQ, a project section, a search description — and pick a result. The CMS opens the right page or project, unfolds the list item or page section that holds it, puts the cursor in that exact field and flashes it. It also finds screens, pages and projects by name.
- **Review changes.** Every unsaved edit across the whole CMS in one list, field by field: the old text struck through, the new text under it. Publish one place or **Publish all** at once, or throw away what you don't want. The number beside it in the sidebar is how many places are waiting.
- **Find & replace.** Change a phone number, a price, a client's new name or an old email everywhere at once — every page, collection, setting and project. Each match is shown with its new version; untick any that should stay. Options: match capitals, whole words only. Replacing only changes the drafts, then takes you to Review changes to publish.
- **Unsaved work is backed up in your browser.** Every edit is copied as you type. If the tab closes, the browser crashes or the sign-in runs out, the next time you open the CMS (same browser, same account) a bar offers to **Bring them back**. If someone else saved the same page in between, it says so, so you can check before publishing.
- **Health check.** Reads all the content, including unsaved edits, and lists what to fix: broken links (to pages that don't exist), links to draft projects, lists that point at unpublished projects, insecure `http://` links and images, wrong email addresses, missing or too-long search titles and descriptions, pictures with no description, placeholder social links, leftover placeholder text, and the site address if it isn't set. **Fix** opens the field. The number beside it in the sidebar is the count (red when something is broken). It re-checks as you type.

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

## Back office: leads and client work

**Leads** (sidebar → Back office → Leads). Every brief sent from the contact page lands here as **New**, with what they need, budget, timeline, the page they arrived on and the campaign that brought them (UTM tags). The number beside Leads counts new leads plus follow-ups that are due (red when something is overdue).
- **Reply** opens your email with a ready reply ("Thanks for the brief… a few questions… would a 30-minute call suit you?") and moves the lead to *Replied*.
- Set the **stage** (New → Replied → Call booked → Proposal sent → Won / Lost / Spam), the **likely value**, the **next step and its date**, and notes. Stage changes are logged automatically in **History**; add calls, emails and meetings there too.
- **Add a lead** for referrals, calls and WhatsApp enquiries. **Export CSV** for spreadsheets or your accountant.
- **Start the project** marks the lead Won and creates its client project with the contact, the fee and the brief carried over.

**Showreel** (Home → Showreel). Besides the film itself, the page can pause on the reel once it's centred, so visitors watch it instead of scrolling past; the next scroll carries on. Switch it off with **Pause the page on the reel**. Phones always scroll freely.

**Client work** (sidebar → Back office → Client work). Live projects on a board by stage — Agreement, Kick-off, Design, Build, Launch, Care — with Done and Paused below. Each project has:
- the **five deliverables** from the project agreement (rename, add, set due dates, tick them off as delivered),
- **payments** split **40 / 30 / 30** from the fee, with *Invoiced today* and *Paid today* buttons,
- **links** (Figma, Drive, repository, staging) and notes.
The overview shows active projects, what's next to invoice, what's invoiced but unpaid, and deliverables due this week.

**Invoices** (sidebar → Back office → Invoices).
- **First time:** open **Billing details** and fill in the studio's address, GSTIN and PAN (if you have them), bank account or UPI, SWIFT for clients abroad, usual payment days and terms. They go on every invoice; only editors can see them.
- **Make one:** press **Make invoice** beside a payment in a client project (the client, amount and next number are filled in), or **New invoice** for anything else.
- **Fill it in** on the left and watch the page on the right. Drafts save themselves. A short list says what's still missing.
- **PDF** or **Word** downloads it. The PDF is exactly what the preview shows; the Word file can be edited, but edits made there don't come back to the CMS.
- **GST** is suggested from the two states: CGST + SGST in your own state, IGST elsewhere, 0% for exports, or none. Check it with your accountant. The heading says "Tax invoice" only when GST applies and your GSTIN is filled in.
- **Mark as sent** locks the invoice and keeps the details it was sent with; **Mark as paid** records the date. Both update the payment in the client project. The CMS doesn't email the invoice: download it and send it yourself.
- Only drafts can be deleted. A sent invoice is **cancelled** instead, so the numbering has no unexplained gaps. **Duplicate** starts a new draft from any invoice.
- Numbers run per financial year (April to March), like `WS/26-27/001`. Change the prefix in Billing details, or any draft's number by hand.

### Turning it on (once)

1. **Database:** in Supabase → SQL editor, run `supabase/migrations/20261216000000_agency.sql` (or `supabase db push`). It adds the `leads`, `lead_activity` and `client_projects` tables. Visitors can only *add* a lead — never read one; everything else is for CMS editors. It also limits briefs to 3 an hour per email address and 60 an hour overall.
   Then run `supabase/migrations/20261227000000_invoices.sql` the same way. It adds the `invoices` and `billing_profile` tables, open to CMS editors only.
2. **Notifications (optional, recommended):** in Vercel → Project → Settings → Environment Variables, add:
   - `RESEND_API_KEY` — from resend.com (free tier is plenty), after verifying your domain there;
   - `LEAD_NOTIFY_TO` — where new briefs go, e.g. `hello@wingman.studio` (comma-separate several);
   - `LEAD_FROM` — the sender, e.g. `Wingman Studio <leads@wingman.studio>`;
   - `LEAD_AUTOREPLY=1` — also sends the visitor a short "we've got your brief" email;
   - `LEAD_WEBHOOK_URL` — a Slack, Discord or Google Chat incoming-webhook address, to get each brief in your team chat.
   Redeploy after adding them.

Until step 1 is done, the contact form still works: if the brief can't be stored, it opens in the visitor's email app as before.

**How a brief travels:** contact form → `/api/lead` (a Vercel function: checks it, stores it, notifies you) → if that's unavailable, straight into Supabase → if that fails too, the visitor's email app. Bots are filtered by a hidden field and by how fast the form was filled in.

## One-time setup (Supabase)

Done: the Supabase project **Wingman Studios** (`yebllvfefexyorvgqcqj`, Mumbai) holds the tables, security rules, history, the `media` bucket and all of the site's content. Your account is the editor. The site and the CMS are connected in `src/cms/config.ts`.

Still worth doing in the Supabase dashboard:

1. **Turn off public sign-ups.** **Authentication → Sign In / Providers**: switch off **Allow new users to sign up**. Strangers could only ever create a powerless account (they can't become editors), but there's no reason to let them.
2. **Password resets.** **Authentication → URL Configuration**: set the Site URL to your domain and add `https://<your-site>/admin/` to the redirect URLs.
3. **Leaked-password check** (paid plans): **Authentication → Providers → Email**: turn on **Prevent use of leaked passwords**.
4. In the CMS, **Site → Studio & SEO → Search titles and descriptions**: set **Site address** to your domain once it's live (e.g. `https://wingman.studio`), then redeploy. It's used for the sitemap, Google and link previews (until then the Vercel address is used). While you're there, replace the placeholder social links (they point at instagram.com, linkedin.com and github.com themselves) with the studio's own profiles, or remove them. Until a link points at a profile (e.g. `https://instagram.com/wingman.studio`), the site leaves it out of the footer and menu, and hides the Social group when none are left.

**Adding another editor:** create their account in **Authentication → Users → Add user** (with **Auto Confirm User** on), then add their email in the CMS under **Editors & account**.

**Locked out (no editors left):** in the Supabase **SQL Editor**, run
`insert into public.cms_admins (user_id, email) select id, email from auth.users where email = 'you@example.com';`

**A new Supabase project:** run every file in `supabase/migrations/` in order, then `supabase/seed.sql`, in its SQL Editor; set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the anon/publishable key) in Vercel; create your account and run the line above to make it the editor; redeploy.

## Security

- The database only lets visitors **read** published content; every write checks that the signed-in account is an editor (row-level security, tested against a signed-in stranger: every write is refused).
- Uploads are checked by their real contents (not the file name) and must be JPG, PNG, WebP, GIF, AVIF, SVG, MP4, WebM or PDF; SVGs with scripts are refused.
- Links typed into the CMS can only be site pages, `https://`, `mailto:` or `tel:` — anything else (e.g. `javascript:`) is made harmless.
- `vercel.json` sends security headers on every page: a content security policy, no framing by other sites, no MIME sniffing, HTTPS only.
- There are no secret keys in the code: the key in `src/cms/config.ts` is Supabase's public one, which can only do what the security rules allow.

## How it works (for developers)

- `src/cms/` — the content model. `seed/` holds every document as the site launched; `content.tsx` serves content to the site (browser cache → the build's snapshot of the live content → live fetch from Supabase → seed fallback) and accepts drafts from the CMS preview (`?cms-preview`).
- `scripts/snapshot-content.mjs` runs before every build and bakes the published content into the site, so a first visit paints your real projects at once instead of the seed followed by a jump. Edits you publish still show straight away (the live fetch replaces the snapshot); the snapshot just catches up on the next deploy. If the database can't be reached during a build, it quietly falls back to the seed.
- Pictures you upload are kept full size in Supabase storage; on the live site they're resized by Vercel's image optimizer (`images` in `vercel.json`, `src/cms/images.ts`) to the width each spot needs. If the optimizer ever refuses, every picture falls back to its original by itself.
- `src/admin/` — the CMS app, built separately (`vite.admin.config.ts`) to `dist/admin/` (a page plus hashed files in `dist/admin/assets/`), so visitors never download it. The PDF and Word writers load only when an invoice is exported.
- `src/admin/invoice/` — the invoice itself: `model.ts` (sums, GST, numbering), `layout.ts` (the A4 page), which both the preview (`Sheets.tsx`) and `pdf.ts` draw from, and `docx.ts` (the Word version; change it together with `layout.ts`).
- `supabase/migrations/` — tables (`site_documents`, `projects`, `content_versions`, `cms_admins`), row-level security, history triggers and the `media` bucket.
- At build time, page titles and descriptions (and the list of project pages) come from the live CMS when it's reachable, so search engines see current text after each deploy. The build also writes `robots.txt`, `sitemap.xml` (when the site address is known), canonical links, the share image, `llms.txt` (a plain-text map of the site for AI tools) and the studio's structured data on the home page (name, address, email, logo, and any social links that point at a real profile).
- The opening preloader is part of `index.html`, so it paints before any script runs; `src/components/Preloader.tsx` takes it over and opens it once the set time has passed (3 seconds by default) and the fonts and first image on screen have loaded; it never waits longer than 6 seconds.
- `npm run dev:admin` runs the CMS locally on port 5174; `npm run cms:seed-sql` regenerates `supabase/seed.sql` from the seed.
