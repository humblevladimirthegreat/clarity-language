import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import type { BacklogRecords } from "./backlog-commands.ts";
import { doctor, type DoctorDeps } from "./backlog-doctor.ts";
import type { StoryRecord } from "./backlog-record.ts";
import type { JournalEntry } from "./backlog-schemas.ts";
import { DONE_STORIES_DIR, PLANS_ACTIVE_DIR, STORIES_DIR } from "./plan-paths.ts";
import type { GitResult } from "./run-queue-procs.ts";
import { worktreePath } from "./run-queue-procs.ts";
import type { Life } from "./run-queue-life.ts";

const ROOT = "/checkout";

/** A story's record with `life`, and no priority. */
const rec = (life: Life, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created: null, staged: {}, ...more });

const todo = (): Life => ({ status: "todo" });
const done = (): Life => ({ status: "done" });
const planned = (): Life => ({ status: "planned", phases: ["P1"], phase: "P1" });
const running = (): Life => ({ status: "running", phases: ["P1"], phase: "P1", rest: false, finished: [] });
const finishing = (end?: JournalEntry): Life => ({ status: "finishing", phases: ["P1"], finished: ["P1"], ...(end ? { end } : {}) });
const entry = (step: JournalEntry["step"], tip: string): JournalEntry => ({ step, main: "m0", tip, at: "2026-12-01T10:00:00Z" });

/**
 * A fixture: the records, each story's file (in `stories/` or `done/`, or none), its worktree with or without a plan,
 * its branch's tip, and the commits main holds.
 */
type World = {
  stories: Record<string, StoryRecord>;
  files: Record<string, "open" | "done">;
  worktrees: Record<string, { plan: boolean }>;
  branches: Record<string, string>;
  main: string[];
};

/** The doctor's deps reading `w`: its paths exist, and git answers `rev-parse` of a branch and `merge-base --is-ancestor`. */
function depsOf(w: World): DoctorDeps {
  const paths = new Set<string>();
  for (const [id, where] of Object.entries(w.files)) paths.add(join(ROOT, where === "open" ? STORIES_DIR : DONE_STORIES_DIR, `${id}.md`));
  for (const [id, { plan }] of Object.entries(w.worktrees)) {
    paths.add(worktreePath(id, ROOT));
    if (plan) paths.add(join(worktreePath(id, ROOT), PLANS_ACTIVE_DIR, `${id}.md`));
  }
  const git = (_cwd: string, ...args: string[]): GitResult => {
    if (args[0] === "rev-parse") {
      const id = /^refs\/heads\/run\/(.+)\^\{commit\}$/.exec(args.at(-1)!)?.[1];
      const tip = id === undefined ? undefined : w.branches[id];
      return tip === undefined ? { ok: false, out: "", reason: "other" } : { ok: true, out: tip };
    }
    if (args[0] === "merge-base" && args[1] === "--is-ancestor") return w.main.includes(args[2]!) ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
    throw new Error(`unexpected git ${args.join(" ")}`);
  };
  const records: BacklogRecords = { stories: w.stories, epics: {} };
  return { git, exists: (p) => paths.has(p), records: () => records };
}

/** A clean world: one story of each status, each where the store says it is, and one in the cloud with no worktree. */
function clean(): World {
  return {
    stories: {
      todo1: rec(todo()),
      done1: rec(done()),
      plan1: rec(planned()),
      run1: rec(running()),
      fin1: rec(finishing(entry("retro", "t-fin1"))),
      fin2: rec(finishing()),
      cloud1: rec(running(), { cloud: { session: null, url: null, fired: null } }),
    },
    files: { todo1: "open", done1: "done", plan1: "open", run1: "open", fin1: "open", fin2: "open", cloud1: "open" },
    worktrees: { plan1: { plan: false }, run1: { plan: true }, fin1: { plan: false }, fin2: { plan: false } },
    branches: { plan1: "t-plan1", run1: "t-run1", fin1: "t-fin1", fin2: "t-fin2" },
    main: ["m0"],
  };
}

describe("backlog doctor", () => {
  it("finds nothing on a clean backlog", () => {
    assert.deepEqual(doctor(ROOT, depsOf(clean())), []);
  });

  it("gives one line for each mismatch, naming its check and its fix", () => {
    const w = clean();
    Object.assign(w.stories, {
      folder: rec(done()),
      gone: rec(planned()),
      nowt: rec(planned()),
      nobranch: rec(running()),
      noplan: rec(running()),
      journal: rec(finishing(entry("fold", "t-journal"))),
    });
    Object.assign(w.files, { folder: "open", nowt: "open", nobranch: "open", noplan: "open", journal: "open" });
    Object.assign(w.worktrees, { gone: { plan: false }, nobranch: { plan: true }, noplan: { plan: false }, journal: { plan: false } });
    Object.assign(w.branches, { gone: "t-gone", nowt: "t-nowt", noplan: "t-noplan", journal: "t-journal" });
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity]),
      [
        ["folder", "folder", "note"],
        ["story-file", "gone", "stop"],
        ["journal", "journal", "stop"],
        ["branch", "nobranch", "stop"],
        ["plan", "noplan", "stop"],
        ["worktree", "nowt", "stop"],
      ],
    );
    const fix = Object.fromEntries(lines.map((l) => [l.subject, l.fix]));
    assert.equal(fix.folder, `git mv ${STORIES_DIR}/folder.md ${DONE_STORIES_DIR}/folder.md`);
    assert.match(fix.gone!, new RegExp(`^git checkout .*-- ${STORIES_DIR}/gone\\.md$`));
    assert.equal(fix.journal, "git merge --no-ff run/journal");
    assert.equal(fix.nobranch, "git -C .claude/worktrees/nobranch switch -c run/nobranch");
    assert.match(fix.noplan!, new RegExp(`-- ${PLANS_ACTIVE_DIR}/noplan\\.md$`));
    assert.equal(fix.nowt, "git worktree add .claude/worktrees/nowt run/nowt");
  });

  it("reads a journal entry against git: a merge main holds early, a branch moved or lost, and a merge landed past it", () => {
    const w = clean();
    Object.assign(w.stories, {
      early: rec(finishing(entry("verify", "t-early"))),
      moved: rec(finishing(entry("rebase", "t-old"))),
      lost: rec(finishing(entry("audit", "t-lost"))),
      folded: rec(finishing(entry("cleanup", "t-folded"))),
      folder2: rec(finishing(entry("fold", "t-folder2"))),
    });
    Object.assign(w.files, { early: "open", moved: "open", lost: "open", folded: "done", folder2: "done" });
    Object.assign(w.worktrees, { early: { plan: false }, moved: { plan: false }, lost: { plan: false } });
    Object.assign(w.branches, { early: "t-early", moved: "t-new" });
    w.main.push("t-early", "t-folded", "t-folder2");
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity, l.fix]),
      [
        ["journal", "early", "note", "npm run run-queue"],
        ["folder", "folded", "note", "npm run run-queue"],
        ["folder", "folder2", "note", "npm run run-queue"],
        ["journal", "lost", "stop", "git branch run/lost t-lost"],
        ["journal", "moved", "note", "npm run run-queue"],
      ],
    );
  });
});
