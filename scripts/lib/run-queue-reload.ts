// When the runner reloads after a story (the story `runner-reload-after-story.md`): the runner's own code, as the closure
// of relative imports from `scripts/run-queue.ts`, the reason a merged story gives to reload on its new code, and,
// above `parallel` 1, the code change it skips instead (story `runner-no-auto-reload-parallel.md`).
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

/**
 * Why the runner reloads after a merged story, or null when it does not (story `runner-reload-after-story.md`): the
 * story's `"reload": true` (`flag`), and the merge's `changed` files that are in the runner's `code`, sorted, five
 * named and the rest counted. Both reasons are joined with `; `. Above `parallel` 1 the runner asks it only for a story
 * with the flag (`reloadDecision`), whose reason then also names any runner files the merge changed.
 */
export function reloadReason(flag: boolean, changed: string[], code: ReadonlySet<string>): string | null {
  const reasons: string[] = [];
  if (flag) reasons.push("story flag");
  const hit = changed.filter((f) => code.has(f)).sort();
  if (hit.length) reasons.push(`the merge changed ${nameFiles(hit)}`);
  return reasons.length ? reasons.join("; ") : null;
}

/**
 * Whether a merged story reloads the runner, at the runner's `parallel` (story `runner-no-auto-reload-parallel.md`).
 * At `parallel` 1, or with the story's `flag`, `reason` is `reloadReason`'s and `skipped` is empty. Above 1 without
 * the flag a code change alone does not reload: `reason` is null and `skipped` is the runner files the merge changed,
 * sorted, which the runner logs and notes as stale in its lock.
 */
export function reloadDecision(flag: boolean, changed: string[], code: ReadonlySet<string>, parallel: number): { reason: string | null; skipped: string[] } {
  if (flag || parallel <= 1) return { reason: reloadReason(flag, changed, code), skipped: [] };
  return { reason: null, skipped: changed.filter((f) => code.has(f)).sort() };
}

/** The log line for a code change `id` merged that did not reload the runner at `parallel` (`reloadDecision`). */
export function skipLine(id: string, files: string[], parallel: number): string {
  return `run-queue: ${id} changed the runner's code (${nameFiles(files)}); no reload at parallel ${parallel}, so the runner goes on with its launch code until a reload (--reload or the runner UI)`;
}

/** The stale-code note `--status` and the runner UI show: the first merge `by` that skipped a reload, and the files so far. */
export function staleLine(by: string, files: string[]): string {
  return `runner code changed since launch (by ${by}: ${nameFiles(files)}); reload to pick it up`;
}
