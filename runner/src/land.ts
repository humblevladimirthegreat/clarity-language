// Lands a session's branch on main (docs/meta/procedures/conducting.md#rebasing-onto-main): the one check of the
// branch, made while no runner merge, cloud landing or other session can move main under it. The rebase, the check and
// the merge are `landBranch`'s (runner/src/lib/land-branch.ts), which `npm run optimize` lands through too; its lines and
// exit codes are in its help. A hook (runner/src/hooks/deny-merge-main.mjs) denies a session the merge by hand.
import { pathToFileURL } from "node:url";

import { defineCli } from "./lib/define-cli.mjs";
import { REPO_ROOT } from "./lib/repo-paths.js";
import { checkoutAt, mainOf } from "./lib/checkouts.ts";
import { git, gitRaw } from "./lib/git-run.ts";
import { readStatus, statusLines } from "./lib/git-status.ts";
import { landBranch, LANDING_TRIES, type LandingDeps } from "./lib/land-branch.ts";
import { readProjectSettings, settingsRefusal } from "./lib/project-settings.ts";
import { runCheck } from "./lib/project-checks.ts";
import { childEnv, killActive, pause, track } from "./lib/run-queue-procs.ts";
import { realSetup } from "./lib/setup-sync.ts";
import { MAIN_BRANCH } from "./lib/this-project.ts";
import { parseWorktrees } from "./lib/worktree-gc.ts";

export type LandDeps = LandingDeps & {
  /** The checkout the command starts in, whose branch it lands when none is named. */
  cwd: string;
};

/** The branches another command lands, by prefix, with what lands them. */
const LANDED_ELSEWHERE: readonly [string, string][] = [
  ["run/", "a story's run branch lands with its done step: the runner merges it, or `npm run run-story -- <id> --land`"],
  ["opt/", "`npm run optimize` lands its own branch"],
  ["unit/", "a unit's commits go to its owner's branch: `npm run unit-worktree -- merge <ID>`"],
];

/** Lands branch `named`, or the branch of the checkout `deps.cwd`; returns the exit code. */
export async function land(named: string | undefined, deps: LandDeps): Promise<number> {
  const { root, log, git } = deps;
  const refuse = (reason: string): number => {
    log(`land: FAIL ${reason}`);
    return 1;
  };
  const branch = named ?? git(deps.cwd, "symbolic-ref", "--short", "HEAD").out;
  const { mainBranch: main } = deps.project();
  if (branch === main) return refuse(`${main} lands nowhere: run it in the branch's worktree, or name the branch`);
  const elsewhere = LANDED_ELSEWHERE.find(([prefix]) => branch.startsWith(prefix));
  if (elsewhere) return refuse(`${branch}: ${elsewhere[1]}`);
  const list = git(root, "worktree", "list", "--porcelain");
  if (!list.ok) return refuse(`git worktree list: ${list.out}`);
  const worktrees = parseWorktrees(list.out);
  // git lists the main checkout first.
  if (worktrees[0]?.branch !== main) return refuse(`the main checkout is on ${worktrees[0]?.branch ?? "a detached HEAD"}, not ${main}`);
  const cwd = worktrees.find((w) => w.branch === branch)?.path;
  if (cwd === undefined) return refuse(`no worktree has ${branch || "a branch"} checked out: land it from its own worktree`);
  const status = readStatus(cwd, git);
  if (!status.ok) return refuse(`git status in ${cwd}: ${status.out}`);
  if (status.entries.length) return refuse(`${cwd} has uncommitted changes, which would not land: commit or drop them first\n${statusLines(status.entries)}`);
  const ahead = git(cwd, "rev-list", "--count", `${main}..HEAD`);
  if (!ahead.ok) return refuse(`git rev-list ${main}..HEAD: ${ahead.out}`);
  if (ahead.out === "0") {
    log(`land: ${branch} has no commit that ${main} lacks`);
    return 0;
  }
  const failed = await landBranch(
    {
      branch,
      cwd,
      name: "land",
      writesMessage: branch,
      // Nothing checked the branch as a whole before, so the first round checks all of it. A later one checks it again,
      // with what main brought, only when main changed something the check reads, as the runner's merge does.
      since: ({ attempt, base, movedCode }) => (attempt === 1 ? main : movedCode() ? base : null),
    },
    deps,
  );
  if (failed !== null) {
    const next = failed === `the rebase onto ${main} conflicts` ? `; it was aborted: run \`git rebase ${main}\` in the worktree, settle it, and land again` : "";
    return refuse(`${failed}${next}; nothing landed, and the merge lock is free; ${branch} is in ${cwd}`);
  }
  log(`land: ${branch} landed, ${main} is ${git(root, "rev-parse", "--short", main).out}`);
  log(`land: once done with it: git worktree remove ${cwd} && git branch -d ${branch}`);
  return 0;
}

/** The command line: the spec drives parsing, refusal and `--help`. */
export const cli = defineCli({
  summary:
    `Lands a session's branch on ${MAIN_BRANCH} from its own worktree. It waits for the merge lock, which the runner's merges and\n` +
    `the cloud landings hold too, and holding it rebases the branch onto ${MAIN_BRANCH}, runs the project's setup when ${MAIN_BRANCH} changed what it reads, runs and commits the generators that the\n` +
    "project's settings name for after a rebase, runs their check of what the branch changed (`checks.full.since`, else\n" +
    `\`checks.full.command\`) once and fast-forwards ${MAIN_BRANCH}, so nothing that lands makes the check stale. Commit everything first, and run no check or rebase of your own before it. A commit made straight on ${MAIN_BRANCH}\n` +
    `meanwhile starts another round, up to ${LANDING_TRIES}, checked only when it changed something the check reads. The wait and the\n` +
    "check can pass 10 minutes together: run it in the background. It pushes nothing and leaves the worktree.",
  args: [{ name: "branch", optional: true, help: "the branch to land, checked out in a worktree; the current checkout's when left out" }],
  exits: {
    0: ["the branch landed", `the branch has no commit that ${MAIN_BRANCH} lacks`],
    1: [
      "each prints `land: FAIL …`, lands nothing and leaves the branch, its worktree and a free lock:",
      `the branch is ${MAIN_BRANCH}, or one another command lands (run/, opt/, unit/)`,
      "no worktree has the branch checked out, or its worktree has uncommitted changes",
      `the main checkout is not on ${MAIN_BRANCH}`,
      `the rebase onto ${MAIN_BRANCH} conflicts (it is aborted: settle it by hand, then land again)`,
      "the project's settings (.runner/project.json) can't be used",
      "a generator of the settings failed, or the commit of what it wrote was refused",
      "the check failed; its output is in tmp/logs/land-check.log in the worktree",
      "`git merge --ff-only` refused, as when the main checkout holds an uncommitted edit to a file the branch changes",
      `${MAIN_BRANCH} moved after each of the ${LANDING_TRIES} rebases`,
    ],
    2: "a bad argument",
    130: "stopped by Ctrl-C or SIGTERM (the lock left names a dead pid, which the next landing takes over)",
  },
});

async function main(): Promise<void> {
  const { args } = cli.parse(process.argv.slice(2));
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => {
      killActive();
      process.exit(130);
    });
  }
  const root = mainOf(checkoutAt(REPO_ROOT), git);
  const refusal = settingsRefusal(root);
  if (refusal !== null) {
    console.log(`land: FAIL ${refusal}`);
    process.exit(1);
  }
  const project = readProjectSettings(root);
  process.exit(await land(args.branch, { root, cwd: REPO_ROOT, pid: process.pid, log: (line) => console.log(line), git, gitRaw, project: () => project, setup: realSetup, check: (command, spec, run) => runCheck(command, spec, { ...run, env: childEnv(), track }), pause }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
