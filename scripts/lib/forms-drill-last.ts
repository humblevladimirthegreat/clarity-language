/** What `npm run forms -- --drill --save-last` (scripts/forms.ts) checks before it saves the last full drill's results as the baseline. */
import { createHash } from "node:crypto";

import type { SavedSet } from "../../src/forms/drill.ts";
import { cleanGit, type GitRun } from "./git-run.ts";
import { readStatus } from "./git-status.ts";

/** What a drill ran on: a hash of its committed input files, and whether any had uncommitted changes. */
export type DrillInputs = { key: string; dirty: boolean };

/** The inputs under `folders` in the checkout, less the `baseline` file, which a drill only writes; throws when git fails. */
export function drillInputs(root: string, folders: readonly string[], baseline: string, git: GitRun = cleanGit.git): DrillInputs {
  const run = (...args: string[]): string => {
    const r = git(root, ...args);
    if (!r.ok) throw new Error(`git ${args[0]} failed in ${root} (${r.reason}): ${r.out}`);
    return r.out;
  };
  const files = run("ls-tree", "-r", "HEAD", "--", ...folders).split("\n").filter((line) => !line.endsWith(`\t${baseline}`));
  const status = readStatus(root, git, "--untracked-files=all", "--", ...folders, `:(exclude)${baseline}`);
  if (!status.ok) throw new Error(`git status failed in ${root} (${status.reason}): ${status.out}`);
  return { key: createHash("sha1").update(files.join("\n")).digest("hex"), dirty: status.entries.length > 0 };
}

/** Why the last drill's results cannot be saved for the tree as it is now; undefined when they can. */
export function saveLastRefusal(last: DrillInputs, now: DrillInputs): string | undefined {
  if (last.dirty) return "the last full drill ran with uncommitted changes in its inputs";
  if (now.dirty) return "the drill's inputs have uncommitted changes";
  return last.key === now.key ? undefined : "the drill's inputs changed since the last full drill";
}

/** How many sets moved between two saved results, and whether only their text counts did. */
export function movedSummary(was: Readonly<Record<string, SavedSet>>, now: Readonly<Record<string, SavedSet>>): string {
  const same = (set: string, over: { texts?: number }): boolean => JSON.stringify({ ...was[set], ...over }) === JSON.stringify({ ...now[set], ...over });
  const moved = [...new Set([...Object.keys(was), ...Object.keys(now)])].filter((set) => !same(set, {}));
  const other = moved.filter((set) => !same(set, { texts: 0 }));
  return `${moved.length} sets moved, ${other.length} of them in more than the text count`;
}
