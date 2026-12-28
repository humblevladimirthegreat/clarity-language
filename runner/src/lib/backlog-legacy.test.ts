import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { readLegacy } from "./backlog-legacy.ts";
import { legacyFiles } from "./backlog-legacy-fixture.ts";
import { gitFail, mockGit } from "./git-mock.ts";
import { replay } from "./git-replay.ts";
import { SCENES, STORY, storyFile } from "./git-scenes/backlog-legacy.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("readLegacy on the fixture repository", () => {
  // What a reader should find, which `legacyFiles` gives with no repository; the scene reads the fixture's repository.
  const fixture = legacyFiles();
  rmSync(fixture.root, { recursive: true, force: true });
  const { legacy, calls, status } = replay(SCENES, "fixture").result;

  it("gives every story and epic its folder, its priority with who set it and when, and its first commit, and leaves the checkout as it was", () => {
    assert.deepEqual(
      legacy.stories.map((s) => ({ id: s.id, folder: s.folder, priority: s.priority, skipRetro: s.skipRetro, created: s.created })),
      Object.keys(fixture.stories)
        .sort()
        .map((id) => {
          const { folder, priority, skipRetro, created } = fixture.stories[id]!;
          return { id, folder, priority, skipRetro, created };
        }),
    );
    assert.deepEqual(
      legacy.epics.map((e) => ({ file: e.file, folder: e.folder, priority: e.priority, created: e.created })).sort((a, b) => a.file.localeCompare(b.file)),
      Object.keys(fixture.epics)
        .sort()
        .map((file) => ({ file, ...fixture.epics[file]! })),
    );
    assert.deepEqual([legacy.unparsed, legacy.problems, legacy.twins, legacy.undated], [[], [], [], []]);
    assert.equal(status, "");
  });

  it("returns each story's run: the life of one that parses, the file and issues of one that does not", () => {
    for (const s of legacy.stories) {
      if (s.id === fixture.misfit.id) continue;
      assert.ok(s.run.ok, s.id);
      assert.equal(s.run.run.life.status, fixture.stories[s.id]!.status, s.id);
    }
    const planned = legacy.stories.find((s) => s.id === "planned")!.run;
    const done = legacy.stories.find((s) => s.id === "finished")!.run;
    assert.ok(planned.ok && planned.run.life.status === "planned" && done.ok && done.run.life.status === "done");
    assert.deepEqual([planned.run.life.phases, done.run.life.finished], [["1", "2"], ["1"]]);

    const misfit = legacy.stories.find((s) => s.id === fixture.misfit.id)!.run;
    assert.ok(!misfit.ok && misfit.problem.issues.length > 0);
    assert.equal(misfit.problem.file, fixture.misfit.file);
  });

  it("names the cloud records and the run branches on the remote, and runs only git commands that read", () => {
    assert.deepEqual(legacy.blocking, fixture.blocking);
    assert.deepEqual([...new Set(calls.map((call) => call.split(" ")[0]))], ["rev-parse", "log", "branch"]);
  });
});

describe("readLegacy on one story and one epic", () => {
  /** Every priority the user's and undated, and no first commit. */
  const unhistoried = (branches: string[]): unknown => ({
    stories: [["lone", { value: 3, by: "user", at: null }, null]],
    epics: [["paced.md", { value: 2, by: "user", at: null }, null]],
    undated: [
      { kind: "story", id: "lone" },
      { kind: "epic", id: "paced.md" },
    ],
    blocking: { cloud: [], branches },
    problems: [],
  });

  it("takes each priority from the last commit that changed its line and each first commit from the file's oldest, and lists the run branches on the remote", () => {
    const { read, calls } = replay(SCENES, "history").result;
    assert.deepEqual(read, {
      stories: [["lone", { value: 3, by: "ui", at: "2026-01-01T10:00:00.000Z" }, "2025-12-31T10:00:00.000Z"]],
      // The newest commit first: the agent's is the epic's, the user's older one is not.
      epics: [["paced.md", { value: 2, by: "agent", at: "2026-01-02T10:00:00.000Z" }, "2026-01-01T10:00:00.000Z"]],
      undated: [],
      blocking: { cloud: [], branches: ["origin/run/a", "origin/run/b"] },
      problems: [],
    });
    const verbs = calls.map((call) => call.split(" ").slice(0, 2).join(" "));
    assert.deepEqual(verbs, ["rev-parse --is-inside-work-tree", "rev-parse --verify", "log --relative", "log --format=%ct", "log --relative", "log --follow", "branch -r"]);
    assert.ok(calls[2]!.endsWith(`-- ${STORY}`) && calls[5]!.endsWith(`-- ${EPICS_READY_DIR}/paced.md`), calls.join("\n"));
  });

  it("reads a priority no commit set as the user's, undated", () => {
    assert.deepEqual(replay(SCENES, "untracked").result, unhistoried([]));
  });

  it("reads a folder that is no repository without asking for its history or its branches", () => {
    const { lone, calls } = replay(SCENES, "noRepo").result;
    assert.deepEqual([lone, calls], [unhistoried([]), ["rev-parse --is-inside-work-tree"]]);
  });

  it("reads a repository with no commit yet without asking for its history, but for its branches", () => {
    const { read, calls } = replay(SCENES, "noCommit").result;
    assert.deepEqual([read, calls], [unhistoried(["origin/run/x"]), ["rev-parse --is-inside-work-tree", "rev-parse --verify HEAD", "branch -r"]]);
  });

  it("throws when a git command fails for any other reason", () => {
    const { head, branches, log } = replay(SCENES, "fails").result;
    assert.match(head!, /^Error: git rev-parse --verify HEAD failed in .* \(other\): fatal: unexpected line in \.git\/packed-refs: not a line$/);
    assert.match(branches!, /^Error: git branch -r failed in .* \(other\): fatal: unknown field name: nonsense$/);
    assert.match(log!, /^Error: git log -G"priority": failed in .* \(other\): fatal: bad object HEAD$/);
    // A git that does not start is no answer git gives: the one failure handed in by hand.
    const root = tempCheckout("backlog-legacy-spawn-");
    try {
      mkdirSync(join(root, STORIES_DIR), { recursive: true });
      writeFileSync(join(root, STORY), storyFile("lone", "todo", 3));
      assert.throws(() => readLegacy(root, mockGit({ "rev-parse --is-inside-work-tree": gitFail("git did not start", "spawn") })), /^Error: git rev-parse --is-inside-work-tree failed in .* \(spawn\): git did not start$/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("readLegacy on a file found in two folders", () => {
  const { twins } = replay(SCENES, "noRepo").result;

  it("reads a story from the open folder and names the done folder's file as its twin", () => {
    assert.deepEqual(twins.stories.map((s) => [s.id, s.folder, s.priority?.value ?? null]), [
      ["both", STORIES_DIR, 3],
      ["single", STORIES_DIR, null],
    ]);
    const both = twins.stories[0]!.run;
    assert.ok(both.ok && both.run.life.status === "todo");
  });

  it("reads an epic from the ready folder, and names each twin apart from the problems", () => {
    assert.deepEqual(twins.epics.map((e) => [e.file, e.folder, e.priority?.value ?? null]), [["paced.md", EPICS_READY_DIR, 2]]);
    assert.deepEqual(twins.twins, [
      { kind: "story", id: "both", file: `${DONE_STORIES_DIR}/both.md`, kept: `${STORIES_DIR}/both.md` },
      { kind: "epic", id: "paced.md", file: `${EPICS_REFINING_DIR}/paced.md`, kept: `${EPICS_READY_DIR}/paced.md` },
    ]);
    assert.deepEqual(twins.problems, []);
  });
});
