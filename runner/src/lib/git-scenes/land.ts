/**
 * The git scenes of `npm run land` (`land`, `runner/src/land.ts`; `land.test.ts`) (`git-scene.ts`): a session's branch
 * `topic` in a worktree of its own, one commit ahead of main. A clean landing, main moving during the check by a file
 * the build reads and by one it does not, a rebase conflict, and an uncommitted file.
 */
import { join } from "node:path";
import { writeFileSync } from "node:fs";

import { land } from "../../land.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { askedScript, LANDING_PROJECT } from "../run-queue-world.ts";

const WT = ".claude/worktrees/topic";
const BASE = { files: { ".gitignore": "tmp/\n.claude/worktrees/\n", "scripts/x.ts": "x\n", "TODO.md": "todo\n" } };
const IGNORE: Ignore[] = [
  { path: "tmp", why: "the merge lock, which holds the landing's pid while it runs" },
  { path: ".claude", why: "the branch's worktree, which git checks out and rebases when recording and replay does not make" },
];

/** What a landing did: its exit code, lines, git calls (`root:` or `wt:`), and npm runs in the worktree. */
export type Landed = { code: number; lines: string[]; calls: string[]; npm: string[] };

/** Lands the branch of worktree `topic`, `during` running at each check with its number, from 1; every npm run passes but a verify when `red`. */
async function landing(c: SceneContext, opts: { named?: string; from?: string; during?: (n: number) => void; red?: boolean } = {}): Promise<Landed> {
  const wt = join(c.root, WT);
  const [lines, calls, npm]: [string[], string[], string[]] = [[], [], []];
  const logged = (run: GitRun): GitRun => (cwd, ...args) => {
    calls.push(`${cwd === c.root ? "root" : "wt"}: ${args.join(" ")}`);
    return run(cwd, ...args);
  };
  let checks = 0;
  const code = await land(opts.named, {
    root: c.root,
    cwd: opts.from ?? wt,
    pid: process.pid,
    log: (line) => lines.push(line),
    git: logged(c.git),
    gitRaw: logged(c.gitRaw),
    project: () => LANDING_PROJECT,
    setup: async () => true,
    check: async (command, _spec, run) => {
      const asked = askedScript(command, run);
      npm.push(asked.join(" "));
      if (asked[0] !== "verify") return 0;
      opts.during?.(++checks);
      return opts.red ? 1 : 0;
    },
    pause: () => {},
  });
  return { code, lines, calls, npm };
}

/** Commits `path` as `text` on main, in the main checkout. */
function commitMain(c: SceneContext, path: string, text: string): void {
  writeFileSync(join(c.root, path), text);
  const r = c.git(c.root, "commit", "-q", "-m", `main changes ${path}`, "--", path);
  if (!r.ok) throw new Error(r.out);
}

/** Branch `topic` in its worktree, one commit ahead of main: an empty one, so the landing leaves main's files as they were, or one that changes `scripts/x.ts`. */
const topic = (changes = false) => (s: SceneSetup): void => {
  s.git("worktree", "add", "-q", "-b", "topic", WT);
  if (changes) s.write({ [`${WT}/scripts/x.ts`]: "x on topic\n" });
  s.git("-C", WT, "commit", "-q", "--all", "--allow-empty", "-m", "topic's work");
};

const scene = <T>(run: (c: SceneContext) => Promise<T>, setup = topic()) => ({ repo: BASE, ignore: IGNORE, setup, run });

export const SCENES = defineScenes("land", {
  /** Main does not move. */
  lands: scene((c) => landing(c)),
  /** The branch named, from the main checkout, and its check fails. */
  red: scene((c) => landing(c, { named: "topic", from: c.root, red: true })),
  /** Main changes `scripts/x.ts` during the first check: a second round, checked. */
  movesCode: scene((c) => landing(c, { during: (n) => n === 1 && commitMain(c, "scripts/x.ts", "x on main\n") })),
  /** Main changes `TODO.md`, which the build does not read, during the first check: a second round, not checked again. */
  movesNotes: scene((c) => landing(c, { during: (n) => n === 1 && commitMain(c, "TODO.md", "todo on main\n") })),
  /** The branch and main both change `scripts/x.ts`. */
  conflict: scene((c) => landing(c), (s) => {
    topic(true)(s);
    s.commit({ "scripts/x.ts": "x on main\n" }, "main moves");
  }),
  /** The worktree holds a file it did not commit. */
  dirty: scene((c) => landing(c), (s) => {
    topic()(s);
    s.write({ [`${WT}/new.md`]: "new\n" });
  }),
  /** The branch has no commit of its own. */
  nothing: scene((c) => landing(c), (s) => void s.git("worktree", "add", "-q", "-b", "topic", WT)),
  /** Run in the main checkout, on main, with no branch named. */
  onMain: scene((c) => landing(c, { from: c.root })),
});
