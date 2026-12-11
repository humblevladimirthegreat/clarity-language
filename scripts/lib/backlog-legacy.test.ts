import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { firstCommit, storyText } from "./backlog.ts";
import { type Legacy, readLegacy } from "./backlog-legacy.ts";
import { type LegacyFixture, legacyFixture } from "./backlog-legacy-fixture.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

describe("readLegacy", () => {
  let fixture: LegacyFixture;
  let legacy: Legacy;
  const status = (): string => execFileSync("git", ["status", "--porcelain"], { cwd: fixture.root, encoding: "utf8" });

  before(() => {
    fixture = legacyFixture();
    legacy = readLegacy(fixture.root);
  });
  after(() => {
    rmSync(fixture.root, { recursive: true, force: true });
  });

  it("returns every story, in the backlog's order, with its folder and its skipRetro", () => {
    assert.deepEqual(legacy.stories.map((s) => s.id), Object.keys(fixture.stories).sort());
    for (const s of legacy.stories) {
      const want = fixture.stories[s.id]!;
      assert.equal(s.folder, want.folder, s.id);
      assert.equal(s.skipRetro, want.skipRetro, s.id);
    }
    assert.deepEqual(legacy.unparsed, []);
    assert.deepEqual(legacy.problems, []);
    assert.deepEqual(legacy.twins, []);
  });

  it("gives each priority its value, who set it and when", () => {
    for (const s of legacy.stories) assert.deepEqual(s.priority, fixture.stories[s.id]!.priority, s.id);
    for (const e of legacy.epics) assert.deepEqual(e.priority, fixture.epics[e.file]!.priority, e.file);
    assert.deepEqual(legacy.undated, []);
  });

  it("tells the five kinds of author apart", () => {
    const by = new Set(legacy.stories.map((s) => s.priority?.by).filter(Boolean));
    assert.deepEqual([...by].sort(), ["agent", "auditor", "runner-carryover", "ui", "user"]);
  });

  it("dates a done story's priority by the commit that set it, not by the move to the done folder", () => {
    const done = legacy.stories.find((s) => s.id === "finished")!;
    assert.equal(done.priority!.at, "2026-01-09T10:00:00.000Z");
    assert.equal(done.created, "2026-01-05T10:00:00.000Z");
  });

  it("gives each file its first commit's time, an open story's exactly as `firstCommit` without renames", () => {
    for (const s of legacy.stories) {
      assert.equal(s.created, fixture.stories[s.id]!.created, s.id);
      if (s.folder !== STORIES_DIR) continue;
      const seconds = firstCommit(fixture.root, join(fixture.root, s.folder, `${s.id}.md`), false);
      assert.equal(s.created, new Date(seconds! * 1000).toISOString(), s.id);
    }
    for (const e of legacy.epics) assert.equal(e.created, fixture.epics[e.file]!.created, e.file);
  });

  it("returns each story's run: the life of one that parses, the file and issues of one that does not", () => {
    for (const s of legacy.stories) {
      if (s.id === fixture.misfit.id) continue;
      assert.ok(s.run.ok, s.id);
      assert.equal(s.run.run.life.status, fixture.stories[s.id]!.status, s.id);
    }
    const planned = legacy.stories.find((s) => s.id === "planned")!.run;
    assert.ok(planned.ok && planned.run.life.status === "planned");
    assert.deepEqual(planned.run.life.phases, ["1", "2"]);
    const done = legacy.stories.find((s) => s.id === "finished")!.run;
    assert.ok(done.ok && done.run.life.status === "done");
    assert.deepEqual(done.run.life.finished, ["1"]);

    const misfit = legacy.stories.find((s) => s.id === fixture.misfit.id)!.run;
    assert.ok(!misfit.ok);
    assert.equal(misfit.problem.file, fixture.misfit.file);
    assert.ok(misfit.problem.issues.length > 0);
  });

  it("returns every epic file with its folder", () => {
    assert.deepEqual(legacy.epics.map((e) => e.file).sort(), Object.keys(fixture.epics).sort());
    for (const e of legacy.epics) assert.equal(e.folder, fixture.epics[e.file]!.folder, e.file);
  });

  it("names the cloud records and the run branches on the remote", () => {
    assert.deepEqual(legacy.blocking, fixture.blocking);
  });

  it("leaves the checkout as it was", () => {
    assert.equal(status(), "");
  });

  it("reads a priority no commit set as the user's, undated", () => {
    const rel = `${STORIES_DIR}/loose.md`;
    writeFileSync(join(fixture.root, rel), storyText({ status: "todo", epic: null, priority: 9, after: [], related: [], size: 1, defer_until: null, id: storyId("loose"), body: "Not committed.\n" }));
    try {
      const again = readLegacy(fixture.root);
      const loose = again.stories.find((s) => s.id === "loose")!;
      assert.equal(loose.created, null);
      assert.deepEqual(loose.priority, { value: 9, by: "user", at: null });
      assert.deepEqual(again.undated, [{ kind: "story", id: "loose" }]);
      assert.equal(status(), `?? ${rel}\n`);
    } finally {
      rmSync(join(fixture.root, rel));
    }
  });
});

describe("readLegacy where git has no history", () => {
  let root: MainCheckout;
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" });

  before(() => {
    root = tempCheckout("backlog-legacy-bare-");
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, "lone.md"), storyText({ status: "todo", epic: "paced.md", priority: 3, after: [], related: [], size: 1, defer_until: null, id: storyId("lone"), body: "A story.\n" }));
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), "# paced.md\n\n**Priority:** 2\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n");
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  /** Every priority the user's and undated, no first commit, and no branch. */
  const unhistoried = (): void => {
    const legacy = readLegacy(root);
    assert.deepEqual(legacy.stories.map((s) => [s.id, s.priority, s.created]), [["lone", { value: 3, by: "user", at: null }, null]]);
    assert.deepEqual(legacy.epics.map((e) => [e.file, e.priority, e.created]), [["paced.md", { value: 2, by: "user", at: null }, null]]);
    assert.deepEqual(legacy.undated, [
      { kind: "story", id: "lone" },
      { kind: "epic", id: "paced.md" },
    ]);
    assert.deepEqual(legacy.blocking, { cloud: [], branches: [] });
    assert.deepEqual(legacy.problems, []);
  };

  // The second test turns the first one's folder into a repository, so the two run in this order.
  it("reads a folder that is no repository", () => {
    assert.throws(() => git("rev-parse", "--is-inside-work-tree"), /not a git repository/);
    unhistoried();
  });

  it("reads a repository with no commit yet", () => {
    git("init", "-q", "-b", "main");
    git("config", "user.name", "t");
    git("config", "user.email", "t@t");
    git("config", "commit.gpgsign", "false");
    git("config", "core.hooksPath", "/dev/null");
    unhistoried();
    assert.throws(() => git("rev-parse", "--verify", "HEAD"), /Needed a single revision/);
  });
});

describe("readLegacy on a file found in two folders", () => {
  let root: MainCheckout;
  let legacy: Legacy;

  before(() => {
    root = tempCheckout("backlog-legacy-twin-");
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR]) mkdirSync(join(root, dir), { recursive: true });
    const story = (status: "todo" | "done", priority: number): string => storyText({ status, epic: null, priority, after: [], related: [], size: 1, defer_until: null, id: storyId("both"), body: "A story.\n" });
    writeFileSync(join(root, STORIES_DIR, "both.md"), story("todo", 3));
    writeFileSync(join(root, DONE_STORIES_DIR, "both.md"), story("done", 8));
    writeFileSync(join(root, STORIES_DIR, "single.md"), storyText({ status: "todo", epic: null, priority: null, after: [], related: [], size: 1, defer_until: null, id: storyId("single"), body: "A story.\n" }));
    const epic = (priority: number): string => `# paced.md\n\n**Priority:** ${priority}\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n`;
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), epic(2));
    writeFileSync(join(root, EPICS_REFINING_DIR, "paced.md"), epic(7));
    legacy = readLegacy(root);
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("reads a story from the open folder and names the done folder's file as its twin", () => {
    assert.deepEqual(legacy.stories.map((s) => [s.id, s.folder, s.priority?.value ?? null]), [
      ["both", STORIES_DIR, 3],
      ["single", STORIES_DIR, null],
    ]);
    const both = legacy.stories[0]!.run;
    assert.ok(both.ok && both.run.life.status === "todo");
    assert.deepEqual(legacy.twins.filter((t) => t.kind === "story"), [{ kind: "story", id: "both", file: `${DONE_STORIES_DIR}/both.md`, kept: `${STORIES_DIR}/both.md` }]);
  });

  it("reads an epic from the ready folder and names the refining folder's file as its twin", () => {
    assert.deepEqual(legacy.epics.map((e) => [e.file, e.folder, e.priority?.value ?? null]), [["paced.md", EPICS_READY_DIR, 2]]);
    assert.deepEqual(legacy.twins.filter((t) => t.kind === "epic"), [{ kind: "epic", id: "paced.md", file: `${EPICS_REFINING_DIR}/paced.md`, kept: `${EPICS_READY_DIR}/paced.md` }]);
  });

  it("keeps a twin out of the problems", () => {
    assert.equal(legacy.twins.length, 2);
    assert.deepEqual(legacy.problems, []);
  });
});
