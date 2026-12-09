import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { storyText } from "./backlog.ts";
import { type LegacyFixture, legacyFixture } from "./backlog-legacy-fixture.ts";
import { type Migration, migrateDryRun } from "./backlog-migrate.ts";
import { STORE_VERSION } from "./backlog-store.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR } from "./plan-paths.ts";

/** The time the migration's clock gives, which is no commit's time in either checkout. */
const NOW = "2026-02-01T00:00:00.000Z";
const now = (): Date => new Date(NOW);
const LAST_LINE = "dry run: no database was written and no file changed";

/** Every file under `dir`, git's own too, as `path size mtime`, sorted. */
function listing(dir: string, rel = ""): string[] {
  return readdirSync(join(dir, rel), { withFileTypes: true })
    .flatMap((entry) => {
      const path = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return listing(dir, path);
      const stat = lstatSync(join(dir, path));
      return [`${path} ${stat.size} ${stat.mtimeMs}`];
    })
    .sort();
}

describe("migrateDryRun on the fixture backlog", () => {
  let fixture: LegacyFixture;
  let result: Migration;
  let filesBefore: string[];
  let filesAfter: string[];

  before(() => {
    fixture = legacyFixture();
    filesBefore = listing(fixture.root);
    result = migrateDryRun(fixture.root, { now });
    filesAfter = listing(fixture.root);
  });
  after(() => {
    result?.store.close();
    rmSync(fixture.root, { recursive: true, force: true });
  });

  /** The ids of the fixture's stories whose run parses. */
  const carried = (): string[] => Object.keys(fixture.stories).filter((id) => id !== fixture.misfit.id);

  it("gives every story that loads a record, and no other", () => {
    assert.deepEqual(Object.keys(result.store.all().stories).sort(), carried().sort());
    assert.deepEqual(result.store.events(), []);
    assert.equal(result.store.dump().version, STORE_VERSION);
  });

  it("holds each story's status and all its state file holds", () => {
    for (const id of carried()) {
      const want = fixture.stories[id]!;
      const file = join(fixture.root, want.folder, `${id}.state.json`);
      const state = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>) : {};
      assert.deepEqual(result.store.story(id)!.life, { ...state, status: want.status }, id);
    }
    const planned = result.store.story("planned")!.life;
    assert.ok(planned.status === "planned");
    assert.deepEqual(planned.phases, ["1", "2"]);
    assert.equal(planned.phase, "1");
    const done = result.store.story("finished")!.life;
    assert.ok(done.status === "done");
    assert.deepEqual([done.phases, done.finished, done.sessions], [["1"], ["1"], ["s1"]]);
  });

  it("holds each story's priority with who set it and when, its skipRetro and its first commit's time", () => {
    for (const id of carried()) {
      const want = fixture.stories[id]!;
      const record = result.store.story(id)!;
      assert.deepEqual(record.priority, want.priority, id);
      assert.equal(record.skipRetro, want.skipRetro, id);
      assert.equal(record.created, want.created, id);
      assert.deepEqual(record.staged, {}, id);
    }
  });

  it("gives an epic with a priority a record, and an epic with none no record", () => {
    assert.deepEqual(result.store.all().epics, { "paced.md": { priority: fixture.epics["paced.md"]!.priority, created: fixture.epics["paced.md"]!.created } });
    assert.equal(fixture.epics["open.md"]!.priority, null);
    assert.equal(result.store.epic("open.md"), null);
  });

  it("lists the story whose state file does not fit its status, gives it no record, and exits 1", () => {
    assert.equal(result.store.story(fixture.misfit.id), null);
    const at = result.lines.indexOf("could not carry over: 1");
    assert.ok(at >= 0, result.lines.join("\n"));
    assert.ok(result.lines[at + 1]!.startsWith(`  ${fixture.misfit.file}: `), result.lines[at + 1]);
    assert.equal(result.code, 1);
  });

  it("reports the counts, one fact a line, and what a write would refuse on", () => {
    const [refused] = result.lines.filter((line) => line.startsWith("  "));
    assert.deepEqual(result.lines, [
      "stories: 7 (todo 4, planned 1, done 1, not read 1)",
      `stories in ${DONE_STORIES_DIR}/: 1`,
      `stories in ${STORIES_DIR}/: 6`,
      "state files read: 3",
      "story priorities: 5 (user 1, ui 1, agent 1, runner-carryover 1, auditor 1); stories with none: 2",
      "epic priorities: 1 (agent 1)",
      "undated priorities, given the time of this run: 0",
      "stories with skipRetro: 1",
      "epics: 2 (with a priority 1; without 1, which get no record)",
      "created, stories: filled 7, missing 0",
      "created, epics with a priority: filled 1, missing 0",
      "records: 6 stories, 1 epics",
      "could not carry over: 1",
      refused,
      "backlog problems, not counted above: 0",
      "migrate --write would refuse on: 1 cloud record(s) (planned), 1 origin/run/* branch(es) (origin/run/planned)",
      LAST_LINE,
    ]);
  });

  it("changes no file under the root, and leaves git with nothing to report", () => {
    assert.deepEqual(filesAfter, filesBefore);
    assert.ok(filesBefore.some((line) => line.startsWith(".git/")) && filesBefore.some((line) => line.startsWith(`${STORIES_DIR}/`)));
    assert.equal(execFileSync("git", ["status", "--porcelain"], { cwd: fixture.root, encoding: "utf8" }), "");
  });
});

describe("migrateDryRun where git has no history", () => {
  let root: string;
  const spent = [{ step: "plan", points: 3 }];

  before(() => {
    root = mkdtempSync(join(tmpdir(), "backlog-migrate-bare-"));
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, "lone.md"), storyText({ status: "planned", epic: "paced.md", priority: 3, after: [], related: [], size: 1, defer_until: null, id: "lone", body: "A story.\n" }));
    writeFileSync(join(root, STORIES_DIR, "lone.state.json"), `${JSON.stringify({ phases: ["1"], phase: "1", spent })}\n`);
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), "# paced.md\n\n**Priority:** 2\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n");
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  // The second test adds a file to the first one's folder, so the two run in this order.
  it("dates each priority by its clock, still counts it as undated, and exits 0", () => {
    const { store, lines, code } = migrateDryRun(root, { now });
    try {
      assert.deepEqual(store.story("lone"), { life: { status: "planned", phases: ["1"], phase: "1", spent }, priority: { value: 3, by: "user", at: NOW }, skipRetro: false, created: null, staged: {} });
      assert.deepEqual(store.epic("paced.md"), { priority: { value: 2, by: "user", at: NOW }, created: null });
      assert.ok(lines.includes("undated priorities, given the time of this run: 2 (story lone, epic paced.md)"), lines.join("\n"));
      assert.ok(lines.includes("created, stories: filled 0, missing 1"), lines.join("\n"));
      assert.ok(lines.includes("could not carry over: 0"), lines.join("\n"));
      assert.ok(lines.includes("migrate --write would refuse on: 0 cloud record(s), 0 origin/run/* branch(es)"), lines.join("\n"));
      assert.equal(lines.at(-1), LAST_LINE);
      assert.equal(code, 0);
    } finally {
      store.close();
    }
  });

  it("lists a story file that does not parse by its file, and exits 1", () => {
    writeFileSync(join(root, STORIES_DIR, "broken.md"), "No frontmatter here.\n");
    const { store, lines, code } = migrateDryRun(root, { now });
    try {
      assert.deepEqual(Object.keys(store.all().stories), ["lone"]);
      const at = lines.indexOf("could not carry over: 1");
      assert.ok(at >= 0, lines.join("\n"));
      assert.ok(lines[at + 1]!.startsWith(`  ${STORIES_DIR}/broken.md: `), lines[at + 1]);
      assert.ok(lines.includes("backlog problems, not counted above: 0"), lines.join("\n"));
      assert.equal(code, 1);
    } finally {
      store.close();
    }
  });
});

describe("migrateDryRun on a file found in two folders", () => {
  let root: string;

  before(() => {
    root = mkdtempSync(join(tmpdir(), "backlog-migrate-twin-"));
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR]) mkdirSync(join(root, dir), { recursive: true });
    const story = (status: "todo" | "done", priority: number): string => storyText({ status, epic: null, priority, after: [], related: [], size: 1, defer_until: null, id: "both", body: "A story.\n" });
    writeFileSync(join(root, STORIES_DIR, "both.md"), story("todo", 3));
    writeFileSync(join(root, DONE_STORIES_DIR, "both.md"), story("done", 8));
    writeFileSync(join(root, DONE_STORIES_DIR, "both.state.json"), `${JSON.stringify({ phases: ["1"], finished: ["1"] })}\n`);
    const epic = (priority: number): string => `# paced.md\n\n**Priority:** ${priority}\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n`;
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), epic(2));
    writeFileSync(join(root, EPICS_REFINING_DIR, "paced.md"), epic(7));
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("lists each file it did not read as a value it could not carry over, and exits 1", () => {
    const { store, lines, code } = migrateDryRun(root, { now });
    try {
      assert.deepEqual(store.story("both"), { life: { status: "todo" }, priority: { value: 3, by: "user", at: NOW }, skipRetro: false, created: null, staged: {} });
      assert.deepEqual(store.epic("paced.md"), { priority: { value: 2, by: "user", at: NOW }, created: null });
      const at = lines.indexOf("could not carry over: 2");
      assert.ok(at >= 0, lines.join("\n"));
      assert.ok(lines[at + 1]!.startsWith(`  ${DONE_STORIES_DIR}/both.md: `), lines[at + 1]);
      assert.ok(lines[at + 1]!.includes(`${STORIES_DIR}/both.md`), lines[at + 1]);
      assert.ok(lines[at + 2]!.startsWith(`  ${EPICS_REFINING_DIR}/paced.md: `), lines[at + 2]);
      assert.equal(lines[at + 3], "backlog problems, not counted above: 0");
      assert.ok(lines.includes("records: 1 stories, 1 epics"), lines.join("\n"));
      assert.equal(code, 1);
    } finally {
      store.close();
    }
  });
});
