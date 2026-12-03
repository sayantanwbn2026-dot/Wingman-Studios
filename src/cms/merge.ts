const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Live values win; anything missing (a field added after the content was
 *  saved) falls back to the base. Lists are taken whole from the live side. */
export function mergeDeep<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (!isObj(base) || !isObj(over)) return over as T;
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(over)) out[k] = mergeDeep((base as Record<string, unknown>)[k], over[k]);
  return out as T;
}
