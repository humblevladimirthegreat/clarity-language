import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { Story } from "./backlog.ts";
import { decide } from "./backlog-decide.ts";
import type { NewPark } from "./backlog-schemas.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import type { Subject } from "./backlog-store-for.ts";
import { EPICS_DIR, STORIES_DIR, epicFile, storyId } from "./plan-paths.ts";
import { git, type GitRun } from "./git-run.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { parkOf } from "./run-queue-life.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

/** git's output in `cwd`, or a throw when it fails. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

const ID = storyId("2026-12-01-pick");
const EPIC = "e.md";
const STORY_REL = `${STORIES_DIR}/${ID}.md`;
const EPIC_REL = `${EPICS_DIR}/${EPIC}`;
const NOW = new Date("2026-12-10T09:00:00.000Z");
const noPause = (): void => {};

const FIRST = "Pick A or B.\n\n   **Recommendation (high):** A.";
const SECOND = "Name the flag.\n\n   *No recommendation.*";
const STORY_TEXT = `---\nepic: e.md\n---\n\nThe part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. ${SECOND}\n`;
const EPIC_TEXT = "# E\n\n**Status:** ready.\n\n## Open decisions\n\n1. Split it?\n\n   **Recommendation (medium):** no.\n";

const PARK: NewPark = {
  at: "2026-12-09T09:00:00.000Z",
  by: "phase",
  decisions: [
    { n: 1, text: FIRST, recommendation: "A.", confidence: "high" },
    { n: 2, text: SECOND, recommendation: null, confidence: null },
  ],
};
const EPIC_PARK: NewPark = {
  at: "2026-12-09T09:00:00.000Z",
  by: "planner",
  decisions: [{ n: 1, text: "Split it?\n\n   **Recommendation (medium):** no.", recommendation: "no.", confidence: "medium" }],
};

const story = (): Story => ({ status: "todo", epic: EPIC, priority: 1, after: [], related: [], size: 1, defer_until: null, id: storyId(ID), body: "The part.\n" });

/** A git whose commit of a tracked file succeeds, or fails with `commit` when given. */
const committing = (commit: string | ReturnType<typeof gitFail> = ""): GitMock =>
  mockGit({ "ls-files": (args) => `100644 ${"1".repeat(40)} 0\t${args.at(-1)}\0`, add: "", commit, "rev-parse HEAD": "c0ffee", "update-index": "" });

/** The `git commit` of `path` with `message`, as `commitFiles` runs it. */
const commitOf = (message: string, path: string): string => `commit --only --quiet -m ${message} -- ${path}`;

/** The commits `run` was asked for. */
const commitsOf = (run: GitMock): string[] => gitCalls(run).filter((c) => c.startsWith("commit "));

describe("decide", () => {
  let root: MainCheckout;
  const deps = (run: GitRun = committing()): { git: GitRun; now: () => Date; pause: (ms: number) => void } => ({ git: run, now: () => NOW, pause: noPause });
  const answers = (subject: Subject): number => storeFor(root).events(subject).filter((e) => e.command.kind === "decision-answered").length;
  const storyPark = () => parkOf(storeFor(root).story(storyId(ID))!.life);

  beforeEach(() => {
    root = tempCheckout("backlog-decide-");
    for (const [rel, text] of [[STORY_REL, STORY_TEXT], [EPIC_REL, EPIC_TEXT]] as const) {
      mkdirSync(join(root, rel, ".."), { recursive: true });
      writeFileSync(join(root, rel), text);
    }
    seedRoot(root, [story()], {}, { [EPIC]: 1 });
    const parked = storeFor(root).apply({ kind: "parked", subject: { kind: "story", id: ID }, park: PARK }, "runner");
    assert.ok(parked.ok, JSON.stringify(parked));
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  it("run twice for one decision, adds one answer line and one event", () => {
    // The one real repository of this file, for the wiring of the commit.
    must(root, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
    must(root, "add", "-A");
    must(root, "commit", "-q", "-m", "fixture");
    const commits = (): number => Number(must(root, "rev-list", "--count", "HEAD"));
    const first = decide(root, { target: ID, n: 1, answer: { accept: true } }, "user", deps(git));
    assert.ok(first.ok, JSON.stringify(first));
    assert.ok(first.commit);
    assert.deepEqual(first.answered, [1]);
    assert.equal(first.lifted, false);
    assert.equal(must(root, "log", "-1", "--format=%s"), `${ID}: user decision 1`);
    const second = decide(root, { target: ID, n: 1, answer: { text: "B, after all" } }, "user", deps(git));
    assert.ok(second.ok, JSON.stringify(second));
    assert.equal(second.commit, null);
    assert.deepEqual(second.already, [1]);
    const text = readFileSync(join(root, STORY_REL), "utf8");
    assert.equal(text.match(/\*\*User decision \(2026-12-10\):\*\* A\./g)?.length, 1);
    assert.ok(!text.includes("B, after all"));
    assert.equal(answers({ kind: "story", id: ID }), 1);
    assert.equal(commits(), 2);
    assert.deepEqual(storyPark()!.decisions[0]!.answer, { text: "A.", accepted: true, at: NOW.toISOString() });
  });

  it("--accept-all refuses a decision with no recommendation, writing nothing", () => {
    const run = committing();
    const r = decide(root, { target: ID, n: "all", answer: { accept: true } }, "user", deps(run));
    assert.deepEqual(r, { ok: false, reason: "decision 2 has no recommendation to accept" });
    assert.deepEqual(gitCalls(run), []);
    assert.equal(readFileSync(join(root, STORY_REL), "utf8"), STORY_TEXT);
    assert.equal(answers({ kind: "story", id: ID }), 0);
  });

  it("--accept-all makes one commit and lifts the park", () => {
    const run = committing();
    const one = decide(root, { target: ID, n: 2, answer: { text: "--quiet" } }, "user", deps(run));
    assert.ok(one.ok, JSON.stringify(one));
    const all = decide(root, { target: ID, n: "all", answer: { accept: true } }, "user", deps(run));
    assert.ok(all.ok, JSON.stringify(all));
    assert.deepEqual([all.answered, all.already, all.lifted], [[1], [2], true]);
    assert.deepEqual(commitsOf(run), [commitOf(`${ID}: user decision 2`, STORY_REL), commitOf(`${ID}: user decisions`, STORY_REL)]);
    assert.equal(storyPark()!.lifted, NOW.toISOString());
    assert.equal(answers({ kind: "story", id: ID }), 2);
  });

  it("the last answer on an epic's park removes it, with the answer and the Status clause in one commit", () => {
    const parked = storeFor(root).apply({ kind: "parked", subject: { kind: "epic", id: EPIC }, park: EPIC_PARK }, "runner");
    assert.ok(parked.ok, JSON.stringify(parked));
    const run = committing();
    const r = decide(root, { target: EPIC, n: 1, answer: { text: "yes, in two" } }, "user", deps(run));
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(r.lifted, true);
    assert.equal(storeFor(root).epic(epicFile(EPIC))!.park, undefined);
    assert.deepEqual(commitsOf(run), [commitOf(`${EPIC}: user decision 1`, EPIC_REL)]);
    const text = readFileSync(join(root, EPIC_REL), "utf8");
    assert.ok(text.includes("   **User decision (2026-12-10):** yes, in two"), text);
    assert.ok(text.includes(`**Status:** ready. User decision (2026-12-10), ${EPIC}, decision 1: yes, in two.`), text);
  });

  it("a file that holds the answer gets no commit, and the store gets the answer", () => {
    const answered = STORY_TEXT.replace("**Recommendation (high):** A.\n", "**Recommendation (high):** A.\n\n   **User decision (2026-12-08):** A.\n");
    writeFileSync(join(root, STORY_REL), answered);
    const run = committing();
    const r = decide(root, { target: ID, n: 1, answer: { text: "A." } }, "user", deps(run));
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(r.commit, null);
    assert.deepEqual(r.answered, [1]);
    assert.deepEqual(gitCalls(run), []);
    assert.equal(readFileSync(join(root, STORY_REL), "utf8"), answered);
    assert.equal(storyPark()!.decisions[0]!.answer?.text, "A.");
  });

  it("refuses a target with no park and a number out of range, writing nothing", () => {
    const run = committing();
    assert.deepEqual(decide(root, { target: EPIC, n: 1, answer: { text: "x" } }, "user", deps(run)), { ok: false, reason: "epic `e.md` is not parked" });
    assert.deepEqual(decide(root, { target: ID, n: 3, answer: { text: "x" } }, "user", deps(run)), { ok: false, reason: `story \`${ID}\`'s park has decisions 1 to 2, not 3` });
    assert.equal(decide(root, { target: "2026-12-01-none", n: 1, answer: { text: "x" } }, "user", deps(run)).ok, false);
    assert.deepEqual(gitCalls(run), []);
    for (const [rel, text] of [[STORY_REL, STORY_TEXT], [EPIC_REL, EPIC_TEXT]]) assert.equal(readFileSync(join(root, rel!), "utf8"), text);
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "decision-answered").length, 0);
  });

  it("a refused commit stops before the store and leaves the file as it was", () => {
    const r = decide(root, { target: ID, n: 1, answer: { accept: true } }, "user", deps(committing(gitFail("hook said no"))));
    assert.deepEqual(r, { ok: false, reason: `the commit of ${STORY_REL} failed, so the store is unchanged: git commit failed (other): hook said no` });
    assert.equal(readFileSync(join(root, STORY_REL), "utf8"), STORY_TEXT);
    assert.equal(answers({ kind: "story", id: ID }), 0);
    assert.equal(storyPark()!.decisions[0]!.answer, undefined);
  });
});
