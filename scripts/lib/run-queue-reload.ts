// When the runner reloads after a story (the story `runner-reload-after-story.md`): the runner's own code, as the closure
// of relative imports from `scripts/run-queue.ts`, and the reason a merged story gives to reload on its new code.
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

/**
 * Why the runner reloads after a merged story, or null when it does not (story `runner-reload-after-story.md`): the
 * story's `"reload": true` (`flag`), and the merge's `changed` files that are in the runner's `code`, sorted, five
 * named and the rest counted. Both reasons are joined with `; `.
 */
export function reloadReason(flag: boolean, changed: string[], code: ReadonlySet<string>): string | null {
  const reasons: string[] = [];
  if (flag) reasons.push("story flag");
  const hit = changed.filter((f) => code.has(f)).sort();
  if (hit.length) {
    const more = hit.length > NAMED_FILES ? `, and ${hit.length - NAMED_FILES} more` : "";
    reasons.push(`the merge changed ${hit.slice(0, NAMED_FILES).join(", ")}${more}`);
  }
  return reasons.length ? reasons.join("; ") : null;
}
