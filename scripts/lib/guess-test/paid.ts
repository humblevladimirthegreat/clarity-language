/**
 * When the guess test may make its paid calls (docs/meta/procedures/fresh-reader.md): never under `npm run verify`,
 * and inside a run only for a story whose file on `main` says that the user authorized the set. The file is read from
 * `main`, so a phase owner can't authorize its own run by editing the story on its branch.
 */
import { insideRun, verifyRefusal } from "../fresh-reader.ts";
import type { GitRun } from "../git-run.ts";
import { runBranch, STORIES_DIR } from "../../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

/** What a story's `**Paid runs:**` line covers. */
export type PaidRuns = { sets: string[]; overCap: boolean };

/** The words a line needs, as the procedure page gives them. */
const AUTHORIZED = /(?<!\bnot )\bauthorized by the user\b/i;
const SETS = /`npm run guess-test` on the sets? ((?:(?:, | and |, and )?`[a-z]+`)+)/;
const OVER_CAP = /(?:,|\band) a set whose estimate is over the spending cap\b/;

/** What the story's `**Paid runs:**` line covers: the sets named right after *on the sets*, and none it names elsewhere. */
export function paidRuns(story: string): PaidRuns | undefined {
  const line = story.split("\n").find((l) => l.startsWith("**Paid runs:**"));
  if (line === undefined || !AUTHORIZED.test(line)) return undefined;
  const sets = [...(SETS.exec(line)?.[1] ?? "").matchAll(/`([a-z]+)`/g)].map((m) => m[1]!);
  return { sets, overCap: OVER_CAP.test(line) };
}

/** A run as the refusal reads it. */
export type PaidRequest = {
  env: NodeJS.ProcessEnv;
  dryRun: boolean;
  /** The set asked for; undefined for forms named one by one. */
  set: string | undefined;
  /** Whether the items come from a file other than the audit's. */
  otherItems: boolean;
  overCap: boolean;
  story: string | undefined;
  root: string;
  git: GitRun;
};

/** Why the command must not go on; undefined when it may. */
export function paidRefusal(r: PaidRequest): string | undefined {
  const verify = verifyRefusal(r.env);
  if (verify) return verify;
  if (r.dryRun || !insideRun(r.env)) return undefined;
  const inside = "refuses to run inside a run";
  if (r.story === undefined) return `${inside} without --story ID: it makes paid calls, and the user decides each one`;
  const branch = r.git(r.root, "branch", "--show-current");
  if (!branch.ok || branch.out.trim() !== runBranch(r.story)) return `${inside} for --story ${r.story}: this checkout is not on its branch, ${runBranch(r.story)}`;
  const file = r.git(r.root, "show", `refs/heads/main:${STORIES_DIR}/${r.story}.md`);
  if (!file.ok) return `${inside}: main has no story ${r.story} (${file.out.trim()})`;
  const paid = paidRuns(file.out);
  if (!paid) return `${inside}: on main, story ${r.story} has no **Paid runs:** line that says the user authorized them`;
  if (r.set === undefined || !paid.sets.includes(r.set)) return `${inside}: on main, the **Paid runs:** line of ${r.story} names ${paid.sets.join(", ") || "no set"}, not ${r.set ?? "forms given one by one"}`;
  if (r.otherItems) return `${inside} with --items: the **Paid runs:** line covers the audit's items`;
  if (r.overCap && !paid.overCap) return `${inside} with --over-cap: on main, the **Paid runs:** line of ${r.story} does not cover a set whose estimate is over the spending cap`;
  return undefined;
}
