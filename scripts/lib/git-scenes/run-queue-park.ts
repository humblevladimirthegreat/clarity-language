/**
 * The git scenes of the runner's parked stories (`run-queue-park.test.ts`) (`git-scene.ts`): a world on a clone whose
 * main holds epic stories alpha (and beta), alpha's first phase parking it. Its take-up rebases the run branch onto
 * main; a `commit-msg` hook refuses the commit of its run state, or a `pre-rebase` hook its take-up's rebase.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { epicFile, epicPath, runStateDir } from "../plan-paths.ts";
import { parkOf, stopOf } from "../run-queue-life.ts";
import { sendCommand } from "../run-queue-store.ts";
import { SEEDED_VERSION_FILE, world, type World, writeWorldFiles } from "../run-queue-world.ts";

/** As `npm run backlog -- decide` does: answers decision `n` of story `id`'s park in the world's store. */
export function decide(w: World, id: string, n: number): void {
  sendCommand(w.root, { kind: "decision-answered", subject: { kind: "story", id }, n, text: "settled", accepted: true, at: "2026-12-05T10:00:00.000Z" }, "user");
}

/** Story `id`'s park in the world's store. */
export const parkIn = (w: World, id: string) => parkOf(w.run(id).life);

/** A phase report's two open decisions, the first recommending an option, the second none. */
export const TWO = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n2. **Which page.**\n   - (a) this one\n   - (b) that one\n\n   **Class:** review later.\n   **Recommendation (medium):** none.\n";
/** A phase report's one open decision, with a recommendation. */
const ONE = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n";

/** What the `commit-msg` hook prints as it refuses the commit of alpha's run state. */
export const COMMIT_REFUSED = "commit-msg: the run state of alpha.md is refused";

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), and the store version file at this code's version, which each merge reads. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", ...SEEDED_VERSION_FILE } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Writes git hook `name`, running `script`, in the repo at `root`; it returns the hook's path. */
function writeHook(root: string, name: string, script: string): string {
  mkdirSync(join(root, ".git", "hooks"), { recursive: true });
  const file = join(root, ".git", "hooks", name);
  writeFileSync(file, script, { mode: 0o755 });
  return file;
}

/** Epic stories `ids` committed on main and pushed, with `hooks` (name to script) in the repo's hooks folder. */
const onMain =
  (ids: string[], hooks: Record<string, string> = {}) =>
  (s: SceneSetup): void => {
    writeWorldFiles(mainCheckout(s.root), ids);
    s.git("add", "--all");
    s.git("commit", "-q", "-m", "stories");
    s.git("push", "-q", "origin", "main");
    for (const [name, script] of Object.entries(hooks)) writeHook(s.root, name, script);
  };

/** A world of epic stories `ids` on the scene's repo, with usage 10, its first phase parking on the decisions of `body`, which its later reports leave out. */
function parkWorld(c: SceneContext, ids: string[], body: string): World {
  const w = world(ids, { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  w.usage = [10];
  w.outcomes = ["PARKED"];
  w.reportBody = body;
  w.afterPhase = (count) => {
    if (count === 1) w.reportBody = "";
  };
  return w;
}

/** Story `id`'s git calls in its run worktree from call `from` on, `phase` put in where the git log stood at `mark`. */
function runCalls(w: World, id: string, from: number, mark: number): string[] {
  const wt = w.deps.worktree(id);
  return w.git.flatMap((call, i) => [...(i === mark ? ["phase"] : []), ...(i >= from && call.cwd === wt ? [call.args.join(" ")] : [])]);
}

/** Marks where the git log stands once the next phase from now ends. */
function markNextPhase(w: World): () => number {
  const start = w.phases.length;
  let mark = -1;
  w.afterPhase = (count) => {
    if (count === start + 1) mark = w.git.length;
  };
  return () => mark;
}

/** Commits a change on main, as the user's answers landing there do, so a take-up's rebase has something to take in. */
function userCommits(c: SceneContext): void {
  writeFileSync(join(c.root, "answers.md"), "settled\n");
  for (const r of [c.git(c.root, "add", "answers.md"), c.git(c.root, "commit", "-q", "-m", "the user's answers")]) if (!r.ok) throw new Error(r.out);
}

const scene = <T>(ids: string[], run: (c: SceneContext) => Promise<T>, hooks: Record<string, string> = {}) => ({
  repo: BASE,
  origin: true,
  ignore: IGNORE,
  setup: onMain(ids, hooks),
  run,
});

export const SCENES = defineScenes("run-queue-park", {
  /**
   * Alpha's first phase parks on two decisions while beta runs and merges; a launch with one answered leaves it parked,
   * --resume or not; once both are, the next launch takes it up, rebases onto main and reruns the phase.
   */
  takeUp: scene(["alpha", "beta"], async (c) => {
    const w = parkWorld(c, ["alpha", "beta"], TWO);
    // An earlier phase's report lies beside the parking one, so the park moves both.
    const earlier = join(w.deps.worktree("alpha"), "tmp", "state", "full-runs", "alpha-phase-0.md");
    w.afterPhase = (count) => {
      if (count === 1) writeFileSync(earlier, "DONE\n");
    };
    const exit = await new QueueRun(w.deps, { resume: false }).run();
    const alpha = w.run("alpha");
    const first = {
      earlierLeft: existsSync(earlier),
      exit,
      phases: [...w.phases],
      status: alpha.life.status,
      stop: stopOf(alpha.life),
      park: parkIn(w, "alpha"),
      beta: w.story("beta").status,
      mainGit: w.mainGit.map((a) => [...a]),
      reportOnMain: existsSync(join(runStateDir(w.root, "alpha"), "alpha-phase-1.md")),
      reportInRun: existsSync(join(runStateDir(w.deps.worktree("alpha"), "alpha"), "alpha-phase-1.md")),
      epic: readFileSync(epicPath(w.root, epicFile("alpha-epic.md")), "utf8"),
      lines: [...w.lines],
    };
    decide(w, "alpha", 2);
    const open = [await new QueueRun(w.deps, { resume: true }).run(), await new QueueRun(w.deps, { resume: false }).run()];
    const openPhases = [...w.phases];
    decide(w, "alpha", 1);
    const lifted = parkIn(w, "alpha")?.lifted;
    const from = w.git.length;
    const mark = markNextPhase(w);
    const marked = w.afterPhase;
    let restored = false;
    w.afterPhase = (count) => {
      marked?.(count);
      restored ||= existsSync(earlier);
    };
    const last = await new QueueRun(w.deps, { resume: false }).run();
    return { w, first, open, openPhases, lifted, last, restored, inRun: runCalls(w, "alpha", from, mark()) };
  }),
  /** Alpha parks; the commit of its run state on the run branch is refused by a `commit-msg` hook, and beta runs on. */
  commitRefused: scene(
    ["alpha", "beta"],
    async (c) => {
      const w = parkWorld(c, ["alpha", "beta"], TWO);
      w.afterPhase = null;
      return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
    },
    { "commit-msg": `#!/bin/sh\nif grep -q '^run state of alpha.md' "$1"; then echo '${COMMIT_REFUSED}' >&2; exit 1; fi\n` },
  ),
  /**
   * Alpha parks on one decision; once it is answered and main has moved, a `pre-rebase` hook refuses the take-up's
   * rebase. With the hook gone, a plain launch leaves the stop, and --resume takes alpha up, rebases and reruns the phase.
   */
  rebaseRefused: scene(["alpha"], async (c) => {
    const w = parkWorld(c, ["alpha"], ONE);
    const parked = await new QueueRun(w.deps, { resume: false }).run();
    decide(w, "alpha", 1);
    userCommits(c);
    const hook = writeHook(c.root, "pre-rebase", "#!/bin/sh\necho 'pre-rebase: refused' >&2\nexit 1\n");
    const refusedFrom = w.git.length;
    const refused = await new QueueRun(w.deps, { resume: false }).run();
    const afterRefusal = {
      stop: stopOf(w.run("alpha").life)?.reason,
      lifted: parkIn(w, "alpha")?.lifted,
      cleared: w.store.events().some((e) => e.command.kind === "park-cleared"),
      phases: [...w.phases],
      inRun: runCalls(w, "alpha", refusedFrom, -1),
    };
    rmSync(hook);
    const plain = await new QueueRun(w.deps, { resume: false }).run();
    const afterPlain = { phases: [...w.phases], lifted: parkIn(w, "alpha")?.lifted };
    const from = w.git.length;
    const mark = markNextPhase(w);
    const resumed = await new QueueRun(w.deps, { resume: true }).run();
    return { w, parked, refused, afterRefusal, plain, afterPlain, resumed, inRun: runCalls(w, "alpha", from, mark()) };
  }),
});
