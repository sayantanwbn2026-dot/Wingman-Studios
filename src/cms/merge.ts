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

type Section = { id: string; visible: boolean };

/** A document as the site should use it: the live value laid over the seed,
 *  plus anything the site has gained since the content was saved. New home
 *  sections join the saved order at their place in the seed, switched on. */
export function mergeDoc<T>(key: string, base: T, over: unknown): T {
  const value = mergeDeep(base, over);
  if (key !== "home" || !isObj(value) || !isObj(base)) return value;
  const seed = (base as { sections?: Section[] }).sections ?? [];
  const live = (value as { sections?: Section[] }).sections;
  if (!Array.isArray(live)) return value;
  const out = [...live];
  seed.forEach((s, i) => {
    if (out.some((x) => x.id === s.id)) return;
    const before = seed.slice(0, i).reverse().find((p) => out.some((x) => x.id === p.id));
    const at = before ? out.findIndex((x) => x.id === before.id) + 1 : 0;
    out.splice(at, 0, { ...s });
  });
  return { ...(value as object), sections: out } as T;
}
