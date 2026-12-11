/**
 * The `merge=` attributes of a `.gitattributes` text, for the runner's merge-safe paths (`mergeSafePatterns`) and the
 * backlog doctor's check that each driver named there is defined in git's config.
 */
import { DRIVERS } from "./install.mjs";

/** The merge drivers git has built in, which need no config. */
const BUILTIN_MERGES: ReadonlySet<string> = new Set(["union", "text", "binary"]);

/** The names of the repo's own merge drivers, which `install.mjs` defines. */
export const REPO_DRIVERS: ReadonlySet<string> = new Set(DRIVERS.map((d) => d.name));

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
  return [...new Set(mergeAttributes(attributes).map((a) => a.merge).filter((m) => !BUILTIN_MERGES.has(m)))];
}
