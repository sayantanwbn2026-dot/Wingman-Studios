/* Where the content lives. The publishable key is safe to ship in the page:
   the database only lets anyone *read* published content; every write needs
   a signed-in editor (see supabase/migrations). Environment variables
   override these for other deployments. */
const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const SUPABASE_URL: string = env.VITE_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY: string = env.VITE_SUPABASE_ANON_KEY || "";

export const CMS_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Public bucket for images and video uploaded from the CMS. */
export const MEDIA_BUCKET = "media";
