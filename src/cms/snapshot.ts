/// <reference types="vite/client" />
import type { RemoteContent } from "./content";

/* The live content as it was when the site was built (see
   scripts/snapshot-content.mjs). Optional: when the build couldn't take one,
   or in a fresh checkout, this is null and the seed is used. */
const found = import.meta.glob<{ default: RemoteContent & { at: string | null } }>("./snapshot.generated.json", { eager: true });
const snap = Object.values(found)[0]?.default;

export const SNAPSHOT: RemoteContent | null =
  snap && (Object.keys(snap.docs ?? {}).length || snap.projects?.length) ? { docs: snap.docs ?? {}, projects: snap.projects ?? null } : null;
