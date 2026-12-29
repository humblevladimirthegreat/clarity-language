// Whether a checkout's node_modules is in step with its own package-lock.json. `lockDrift` compares the lockfile with
// npm's record of what it installed, node_modules/.package-lock.json, and looks for the folder of each package, both
// through the link when node_modules is one; it installs nothing and never opens a package. The runner installs by it
// (.runner/node_modules/story-runner/src/lib/setup-sync.ts), and `verify -- --baseline` refuses by it.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";

/** The fields of a lockfile entry that say which package is installed. */
const PINNED = ["version", "resolved", "integrity"] as const;

/** The folder of the packages, as a lockfile key starts with it. */
const MODULES = "node_modules/";

/** npm's record of what it installed, relative to the checkout (before the link is followed). */
const HIDDEN_LOCK = "node_modules/.package-lock.json";

type LockEntry = { version?: string; resolved?: string; integrity?: string; optional?: boolean };

/** The `packages` of the lockfile at `file`, or null when it is missing or does not parse (an install cut short): either way `npm ci` is due. */
function lockPackages(file: string): Record<string, LockEntry> | null {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as { packages?: Record<string, LockEntry> };
    return parsed.packages ?? {};
  } catch (error) {
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return null;
  }
}

/** The package name of a lockfile key: `node_modules/a/node_modules/@s/b` is `@s/b`; a key with no `node_modules/` is itself. */
function packageName(key: string): string {
  const at = key.lastIndexOf(MODULES);
  return at < 0 ? key : key.slice(at + MODULES.length);
}

/** The real node_modules folder of `checkout`, through the link when it is one; null when there is none. */
function modulesFolder(checkout: string): string | null {
  try {
    return realpathSync(join(checkout, "node_modules"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; // no node_modules, or a link to one that is gone
    return null;
  }
}

/** What `lockDrift` finds: `changed` and `missing` list package names in lockfile order, each once. */
export type LockDrift = { stale: boolean; changed: string[]; missing: string[] };

/**
 * Whether the node_modules of `checkout` is out of step with its package-lock.json. A checkout with no lockfile is in
 * step. It is stale when the hidden lockfile is missing (`changed` names it alone), or when an entry of the lockfile's
 * `packages` other than the root `""` is missing from it, differs in `version`, `resolved` or `integrity`, or has no
 * folder in node_modules, whatever the hidden lockfile says; an entry marked `"optional": true` that the hidden
 * lockfile lacks is one npm skipped on this platform, so it is in step. `missing` holds the packages with no folder,
 * also when the hidden lockfile is missing.
 */
export function lockDrift(checkout: string): LockDrift {
  const lockFile = join(checkout, "package-lock.json");
  if (!existsSync(lockFile)) return { stale: false, changed: [], missing: [] };
  const wanted = lockPackages(lockFile);
  if (wanted === null) return { stale: true, changed: ["package-lock.json"], missing: [] };
  const modules = modulesFolder(checkout);
  const installed = modules === null ? null : lockPackages(join(modules, ".package-lock.json"));
  const noFolder = (key: string): boolean => key.startsWith(MODULES) && (modules === null || !existsSync(join(modules, key.slice(MODULES.length))));
  const changed = new Set<string>();
  const missing = new Set<string>();
  for (const [key, entry] of Object.entries(wanted)) {
    const have = installed?.[key];
    if (key === "" || (have === undefined && entry.optional === true)) continue;
    const gone = noFolder(key);
    if (gone) missing.add(packageName(key));
    if (gone || have === undefined || PINNED.some((field) => have[field] !== entry[field])) changed.add(packageName(key));
  }
  if (installed === null) return { stale: true, changed: [HIDDEN_LOCK], missing: [...missing] };
  return { stale: changed.size > 0, changed: [...changed], missing: [...missing] };
}

/** The first three of `names`, and how many more there are. */
export function firstNames(names: readonly string[]): string {
  return `${names.slice(0, 3).join(", ")}${names.length > 3 ? `, +${names.length - 3} more` : ""}`;
}
