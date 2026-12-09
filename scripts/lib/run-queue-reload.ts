// When the runner reloads after a story (the story `runner-reload-after-story.md`): the runner's own code, as the closure
// of relative imports from `scripts/run-queue.ts`, the reason a flagged story gives to reload on its new code, the
// reload a merge forces when it raises the backlog store's version above the runner's own, and the code change a story
// without the flag skips instead: a code change alone never reloads the runner.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { importsOf } from "./deps.ts";

/**
 * The runner's code: `entry` and every file it reaches through relative imports (`./`, `../`), a `.js` specifier read
 * as the `.ts` file beside it when that exists. Paths are relative to `root`, with `/`, sorted. Packages and `node:`
 * modules are left out, and so are targets that do not exist. The launcher block at the end of `main()` reads the same
 * files, but a merge that changes it still reloads only the child (story `runner-reload-after-story.md`).
 */
export function runnerCode(root: string, entry = "scripts/run-queue.ts"): string[] {
  const seen = new Set<string>();
  const todo = [resolve(root, entry)];
  while (todo.length) {
    const file = todo.pop()!;
    if (seen.has(file) || !existsSync(file)) continue;
    seen.add(file);
    for (const { spec } of importsOf(file, readFileSync(file, "utf8"))) {
      if (!spec.startsWith("./") && !spec.startsWith("../")) continue;
      let target = join(dirname(file), spec);
      if (target.endsWith(".js") && existsSync(`${target.slice(0, -3)}.ts`)) target = `${target.slice(0, -3)}.ts`;
      if (!seen.has(target)) todo.push(target);
    }
  }
  return [...seen].map((f) => relative(root, f).replace(/\\/g, "/")).sort();
}

/** How many changed runner files a reason names before it counts the rest. */
const NAMED_FILES = 5;

/** Names `files` for a reason, a skip line or the stale-code note: the first five, then `, and N more`. */
function nameFiles(files: string[]): string {
  const more = files.length > NAMED_FILES ? `, and ${files.length - NAMED_FILES} more` : "";
  return `${files.slice(0, NAMED_FILES).join(", ")}${more}`;
}

/** The backlog store's version file, relative to the repo root with `/`: the path `git show` reads it by in a merge commit. */
export const STORE_VERSION_FILE = "scripts/lib/backlog-store-version.json";

/** The store version in the version file's `text` (`{ "version": N }`), or null when it holds no whole number above 0. */
export function storeVersionOf(text: string): number | null {
  try {
    const version = (JSON.parse(text) as { version?: unknown } | null)?.version;
    return typeof version === "number" && Number.isInteger(version) && version > 0 ? version : null;
  } catch {
    return null;
  }
}

/** The store version this process started on, read once when the module loads; null when its file is missing or unreadable. */
export const OWN_STORE_VERSION: number | null = (() => {
  try {
    return storeVersionOf(readFileSync(join(import.meta.dirname, "backlog-store-version.json"), "utf8"));
  } catch {
    return null;
  }
})();

/** The store versions a merge is judged by: the one this runner loaded (`own`) and the one in the merged `main` (`merged`). */
export type StoreVersions = { own: number; merged: number };

/**
 * Whether a merged story reloads the runner, and why. Two things reload it: the story's `"reload": true` (`flag`),
 * and a merged `main` whose store version is above the runner's own (`store.merged > store.own`), whatever the flag
 * says. A code change alone never does, at any `parallel`, and neither does an equal or a lower store version, or no
 * `store` at all. On a reload, `reason` is `story flag`, `store version N above the runner's M`, or both joined by
 * `; `, plus `; the merge changed <files>` when the merge's `changed` files include any of the runner's `code`
 * (sorted, five named and the rest counted), and `skipped` is empty. With no reload, `reason` is null and `skipped`
 * is the runner files the merge changed, sorted, which the runner logs and notes as stale in its lock.
 */
export function reloadDecision(flag: boolean, changed: string[], code: ReadonlySet<string>, store: StoreVersions | null = null): { reason: string | null; skipped: string[] } {
  const hit = changed.filter((f) => code.has(f)).sort();
  const why: string[] = [];
  if (flag) why.push("story flag");
  if (store && store.merged > store.own) why.push(`store version ${store.merged} above the runner's ${store.own}`);
  if (!why.length) return { reason: null, skipped: hit };
  if (hit.length) why.push(`the merge changed ${nameFiles(hit)}`);
  return { reason: why.join("; "), skipped: [] };
}

/** The log line for a code change `id` merged that did not reload the runner (`reloadDecision`). */
export function skipLine(id: string, files: string[]): string {
  return `run-queue: ${id} changed the runner's code (${nameFiles(files)}); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)`;
}

/** The stale-code note `--status` and the runner UI show: the first merge `by` that skipped a reload, and the files so far. */
export function staleLine(by: string, files: string[]): string {
  return `runner code changed since launch (by ${by}: ${nameFiles(files)}); reload to pick it up`;
}
