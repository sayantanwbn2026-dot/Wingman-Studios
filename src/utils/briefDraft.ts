/* The contact page keeps the brief being written in this browser (see
   ContactPage). Other parts of the site can start one for the visitor —
   the estimator fills in what was picked, the call picker adds a time. */

export const BRIEF_DRAFT_KEY = "wingman_brief_draft";

export type BriefDraft = {
  name: string;
  email: string;
  company: string;
  needs: string[];
  budget: string;
  timeline: string;
  message: string;
};

const EMPTY: BriefDraft = { name: "", email: "", company: "", needs: [], budget: "", timeline: "", message: "" };

export function readBriefDraft(): BriefDraft {
  try {
    const raw = window.localStorage.getItem(BRIEF_DRAFT_KEY);
    if (!raw) return { ...EMPTY };
    const d = JSON.parse(raw) as Partial<BriefDraft>;
    return { ...EMPTY, ...d, needs: Array.isArray(d.needs) ? d.needs : [] };
  } catch {
    return { ...EMPTY };
  }
}

/** Lays `patch` over the current draft. A message is added below what the
 *  visitor already wrote, never over it. */
export function updateBriefDraft(patch: Partial<BriefDraft>): boolean {
  const cur = readBriefDraft();
  const next: BriefDraft = { ...cur, ...patch };
  if (patch.needs) next.needs = Array.from(new Set([...cur.needs, ...patch.needs]));
  if (patch.message !== undefined) {
    const old = cur.message.trim();
    next.message = !old ? patch.message : old.includes(patch.message) ? cur.message : `${old}\n\n${patch.message}`;
  }
  try {
    window.localStorage.setItem(BRIEF_DRAFT_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
