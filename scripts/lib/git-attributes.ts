/**
 * The `merge=` attributes of a `.gitattributes` text, for the runner's merge-safe paths (`mergeSafePatterns`) and the
 * backlog doctor's check that each driver named there is defined in git's config.
 */
/** The merge drivers git has built in, which need no config. */
const BUILTIN_MERGES: ReadonlySet<string> = new Set(["union", "text", "binary"]);

/** Whether `merge` is a driver of the project's own, which git's config must define. */
export const isOwnDriver = (merge: string): boolean => !BUILTIN_MERGES.has(merge);

/** Each pattern line of `.gitattributes` text `attributes` that sets `merge=<name>`, with that name. */
export function mergeAttributes(attributes: string): { pattern: string; merge: string }[] {
  const out: { pattern: string; merge: string }[] = [];
  for (const line of attributes.split("\n")) {
    const [pattern, ...attrs] = line.trim().split(/\s+/);
    if (!pattern || pattern.startsWith("#")) continue;
    const merge = attrs.filter((a) => a.startsWith("merge=")).at(-1)?.slice("merge=".length);
    if (merge) out.push({ pattern, merge });
  }
  return out;
}

/** The drivers `.gitattributes` text `attributes` names that git does not have built in, each once, in file order. */
export function gitAttributeDrivers(attributes: string): string[] {
  return [...new Set(mergeAttributes(attributes).map((a) => a.merge).filter(isOwnDriver))];
}
