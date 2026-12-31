/* Before a build, take a copy of the live content (the same public, read-only
   data every visitor's browser fetches) and bake it into the site. A first
   visit then paints the real projects and words straight away, instead of
   the built-in seed followed by a jump when the live content lands.

   Never fails the build: no network, no keys, a slow database — it writes an
   empty snapshot and the site falls back to the seed exactly as before. */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("..", import.meta.url);
const out = fileURLToPath(new URL("src/cms/snapshot.generated.json", root));

// The same defaults the site uses (src/cms/config.ts), overridable by env.
const config = readFileSync(fileURLToPath(new URL("src/cms/config.ts", root)), "utf8");
const pick = (name) => (config.match(new RegExp(`${name}\\s*=\\s*\\n?\\s*"([^"]+)"`)) || [])[1];
const url = process.env.VITE_SUPABASE_URL || pick("DEFAULT_URL");
const key = process.env.VITE_SUPABASE_ANON_KEY || pick("DEFAULT_ANON_KEY");

const empty = { docs: {}, projects: null, at: null };
const write = (data, note) => {
  writeFileSync(out, JSON.stringify(data));
  console.log(`content snapshot: ${note}`);
};

if (!url || !key || process.env.SKIP_CONTENT_SNAPSHOT) {
  write(empty, "skipped");
} else {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10000);
  try {
    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    const [d, p] = await Promise.all([
      fetch(`${url}/rest/v1/site_documents?select=key,data`, { headers, signal: ctl.signal }),
      fetch(`${url}/rest/v1/projects?select=slug,data&published=eq.true&order=sort.asc`, { headers, signal: ctl.signal }),
    ]);
    if (!d.ok || !p.ok) throw new Error(`HTTP ${d.status}/${p.status}`);
    const rows = await d.json();
    const prow = await p.json();
    const docs = {};
    for (const r of rows) docs[r.key] = r.data;
    const projects = prow.map((r) => ({ ...r.data, slug: r.slug }));
    write({ docs, projects, at: new Date().toISOString() }, `${rows.length} documents, ${projects.length} projects`);
  } catch (e) {
    write(empty, `not taken (${e.message || e}) — the seed will be used`);
  } finally {
    clearTimeout(timer);
  }
}
