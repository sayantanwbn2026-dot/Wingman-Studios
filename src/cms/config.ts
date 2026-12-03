/* Where the content lives. The publishable key is safe to ship in the page:
   the database only lets anyone *read* published content; every write needs
   a signed-in editor (see supabase/migrations). Environment variables
   override these for other deployments. */
const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

/** The studio's Supabase project. */
const DEFAULT_URL = "https://yebllvfefexyorvgqcqj.supabase.co";
/** Its public (anon) key: read-only for visitors, by design. */
const DEFAULT_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllYmxsdmZlZmV4eW9ydmdxY3FqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTk2NDksImV4cCI6MjExMTg5NTY0OX0.HzUBmjfawGfIlQ_ZQvdPSjufMMO2ATlQVRW6GZLhsu0";

export const SUPABASE_URL: string = env.VITE_SUPABASE_URL || DEFAULT_URL;
export const SUPABASE_ANON_KEY: string = env.VITE_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;

export const CMS_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Public bucket for images and video uploaded from the CMS. */
export const MEDIA_BUCKET = "media";
