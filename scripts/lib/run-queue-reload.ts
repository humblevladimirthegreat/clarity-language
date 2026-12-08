// When the runner reloads after a story (the story `runner-reload-after-story.md`): the runner's own code, as the closure
// of relative imports from `scripts/run-queue.ts`, the reason a flagged story gives to reload on its new code, and
// the code change a story without the flag skips instead: a code change alone never reloads the runner.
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
 * Whether a merged story reloads the runner: only on the story's `"reload": true` (`flag`), never on a code change
 * alone, at any `parallel`. With the flag, `reason` is `story flag`, plus `; the merge changed <files>` when the
 * merge's `changed` files include any of the runner's `code` (sorted, five named and the rest counted), and `skipped`
 * is empty. Without it, `reason` is null and `skipped` is the runner files the merge changed, sorted, which the runner
 * logs and notes as stale in its lock.
 */
export function reloadDecision(flag: boolean, changed: string[], code: ReadonlySet<string>): { reason: string | null; skipped: string[] } {
  const hit = changed.filter((f) => code.has(f)).sort();
  if (!flag) return { reason: null, skipped: hit };
  return { reason: hit.length ? `story flag; the merge changed ${nameFiles(hit)}` : "story flag", skipped: [] };
}

/** The log line for a code change `id` merged that did not reload the runner (`reloadDecision`). */
export function skipLine(id: string, files: string[]): string {
  return `run-queue: ${id} changed the runner's code (${nameFiles(files)}); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)`;
}

/** The stale-code note `--status` and the runner UI show: the first merge `by` that skipped a reload, and the files so far. */
export function staleLine(by: string, files: string[]): string {
  return `runner code changed since launch (by ${by}: ${nameFiles(files)}); reload to pick it up`;
}
