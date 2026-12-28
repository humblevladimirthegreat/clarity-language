// What a run branch's rebase onto main met when it conflicted (`readConflicts`), recorded on the run merger's line in
// tmp/state/full-runs.jsonl as `conflicts` (`queues.md#sessions-and-costs`), so the merger's cost can be traced to the
// paths it settled and to the stories on main that changed them. Read mid-rebase, before the runner's abort.
import type { GitRun } from "./git-run.ts";
import { changedFiles } from "./run-queue-procs.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** A path both the run branch and main changed since their merge base, with the stories of main's commits that changed it. */
export type OverlapPath = {
  path: string;
  /** The stories whose commits on main changed the path, by each commit subject's `<id>:` prefix, in first-seen order (newest first). */
  stories: string[];
  /** Main's commits that changed the path with no `<id>:` prefix (a hand commit). */
  other: number;
};

/**
 * A conflicted rebase: `paths`, the files git left unmerged at the first commit that conflicted (a later commit's
 * conflicts, which the run merger meets, are not seen); `overlap`, every path both sides changed since the merge base,
 * a superset of the paths any commit of the rebase can conflict on.
 */
export type RebaseConflicts = { paths: string[]; overlap: OverlapPath[] };

/** A story id at the head of a commit subject (`<id>: …`), or null. */
const SUBJECT_STORY = /^([a-z0-9][a-z0-9-]*): /;

/**
 * The conflicts of the rebase stopped in `cwd`: the unmerged paths there, and the paths `branch` and `main` both changed
 * since `base`, given `mainPaths` (main's changed paths since `base`), each with main's commits on it. Throws when git
 * fails.
 */
export function readConflicts(cwd: string, base: string, branch: string, mainPaths: readonly string[], run: GitRun): RebaseConflicts {
  const paths = changedFiles(cwd, ["--diff-filter=U"], run);
  const onMain = new Set(mainPaths);
  const both = changedFiles(cwd, [base, branch], run).filter((p) => onMain.has(p));
  return { paths, overlap: both.length ? overlapSources(cwd, base, both, run) : [] };
}

/** Each of `paths` with the stories and hand commits of `base..main` that changed it, from one `git log`. */
function overlapSources(cwd: string, base: string, paths: readonly string[], run: GitRun): OverlapPath[] {
  const log = run(cwd, "log", "--no-merges", "-z", "--name-only", "--format=%x01%s", `${base}..${MAIN_BRANCH}`, "--", ...paths);
  if (!log.ok) throw new Error(`git log ${base}..${MAIN_BRANCH} failed: ${log.out}`);
  const by = new Map(paths.map((p) => [p, { path: p, stories: [] as string[], other: 0 }]));
  // Each commit is `\x01<subject>\0` then a newline and its paths, each ending in NUL; the next commit's \x01 follows.
  for (const chunk of log.out.split("\x01").filter(Boolean)) {
    const end = chunk.indexOf("\0");
    const subject = end < 0 ? chunk : chunk.slice(0, end);
    const story = SUBJECT_STORY.exec(subject)?.[1] ?? null;
    for (const path of (end < 0 ? "" : chunk.slice(end + 1)).split("\0").map((p) => p.replace(/^\n/, "")).filter(Boolean)) {
      const entry = by.get(path);
      if (!entry) continue;
      if (story === null) entry.other++;
      else if (!entry.stories.includes(story)) entry.stories.push(story);
    }
  }
  return [...by.values()];
}
