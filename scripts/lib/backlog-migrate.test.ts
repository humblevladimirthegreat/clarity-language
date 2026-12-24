import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { describe, it } from "node:test";

import { EPIC_MOVE_SUBJECT, loadFiles, MIGRATION_SUBJECT, parseStoryFile } from "./backlog-files.ts";
import { type LegacyFixture, type LegacyFixtureOptions, legacyFiles } from "./backlog-legacy-fixture.ts";
import { STORE_VERSION } from "./backlog-store.ts";
import { replay } from "./git-replay.ts";
import { CLEAN, FRESH, NEW_FILE, NOW, SCENES, UNTRACKED } from "./git-scenes/backlog-migrate.ts";
import { DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, epicFile, storyId } from "./plan-paths.ts";
import { mainCheckout } from "./checkouts.ts";

const LAST_LINE = "dry run: no database was written and no file changed";

/** What a reader should find in the fixture built with `opts`, which `legacyFiles` gives with no repository. */
function expected(opts: LegacyFixtureOptions = {}): LegacyFixture {
  const fixture = legacyFiles(opts);
  rmSync(fixture.root, { recursive: true, force: true });
  return fixture;
}

describe("migrateDryRun on the fixture repository", () => {
  const fixture = expected();
  const { result, verbs, before, after } = replay(SCENES, "dryRun").result;
  /** The ids of the fixture's stories whose run parses. */
  const carried = (): string[] => Object.keys(fixture.stories).filter((id) => id !== fixture.misfit.id);

  it("gives every story that loads a record with its status, state, priority, skipRetro and first commit, an epic with a priority a record, and no other; reports the counts and the story it could not carry over, exits 1, and changes no file", () => {
    assert.deepEqual(Object.keys(result.stories).sort(), carried().sort());
    assert.deepEqual([result.events, result.version, result.code], [[], STORE_VERSION, 1]);
    for (const id of carried()) {
      const want = fixture.stories[id]!;
      const { life, ...rest } = result.stories[storyId(id)]!;
      assert.deepEqual([life.status, rest], [want.status, { priority: want.priority, skipRetro: want.skipRetro, created: want.created, staged: {} }], id);
    }
    const planned = result.stories[storyId("planned")]!.life;
    assert.ok(planned.status === "planned");
    assert.deepEqual([planned.phases, planned.phase, planned.spent], [["1", "2"], "1", [{ step: "planning", points: 3 }]], "the state file's values");
    // An epic with a priority gets a record, and an epic with none no record.
    assert.deepEqual(result.epics, { "paced.md": { priority: fixture.epics["paced.md"]!.priority, created: fixture.epics["paced.md"]!.created } });
    assert.equal(fixture.epics["open.md"]!.priority, null);

    // The counts, one fact a line, the story whose state file does not fit its status, and what a write would refuse on.
    const [refused] = result.lines.filter((line) => line.startsWith("  "));
    assert.ok(refused!.startsWith(`  ${fixture.misfit.file}: `), refused);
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

    assert.deepEqual(after, before);
    assert.ok(before.some((line) => line.startsWith(`${STORIES_DIR}/`)));
    assert.deepEqual(verbs, ["rev-parse", "log", "branch"]);
  });
});

describe("migrateDryRun in a folder that is no repository", () => {
  const { dated, datedCalls, refused, broken, twins } = replay(SCENES, "noRepo").result;

  it("dates each priority by its clock, still counts it as undated, and exits 0", () => {
    assert.deepEqual(datedCalls, ["rev-parse --is-inside-work-tree"]);
    assert.deepEqual(dated.stories[storyId("lone")], { life: { status: "planned", phases: ["1"], phase: "1" }, priority: { value: 3, by: "user", at: NOW }, skipRetro: false, created: null, staged: {} });
    assert.deepEqual(dated.epics[epicFile("paced.md")], { priority: { value: 2, by: "user", at: NOW }, created: null });
    const shown = ["undated priorities, given the time of this run: 2 (story lone, epic paced.md)", "created, stories: filled 0, missing 1", "could not carry over: 0", "migrate --write would refuse on: 0 cloud record(s), 0 origin/run/* branch(es)"];
    assert.deepEqual([shown.filter((line) => dated.lines.includes(line)), dated.lines.at(-1), dated.code], [shown, LAST_LINE, 0]);
  });

  it("lists each story and epic whose record the rules refuse by its file, gives it no record, and exits 1", () => {
    const { stories, epics, lines, errors, code } = refused;
    assert.deepEqual([stories, epics, code], [{}, {}, 1]);
    assert.equal(errors.length, 2, lines.join("\n"));
    assert.match(errors[0]!, new RegExp(`^ {2}${STORIES_DIR}/lone\\.md: .*priority`));
    assert.match(errors[1]!, new RegExp(`^ {2}${EPICS_READY_DIR}/paced\\.md: .*priority`));
    const at = lines.indexOf("could not carry over: 2");
    assert.deepEqual(lines.slice(at + 1, at + 3), errors);
  });

  it("lists a story file that does not parse by its file, and exits 1", () => {
    const { stories, lines, code } = broken;
    assert.deepEqual([Object.keys(stories), code], [["lone"], 1]);
    const at = lines.indexOf("could not carry over: 1");
    assert.ok(lines[at + 1]!.startsWith(`  ${STORIES_DIR}/broken.md: `), lines.join("\n"));
    assert.equal(lines[at + 2], "backlog problems, not counted above: 0");
  });

  it("lists each file found in a second folder, which it did not read, as a value it could not carry over, and exits 1", () => {
    const { stories, epics, lines, code } = twins;
    assert.deepEqual(stories[storyId("both")], { life: { status: "todo" }, priority: { value: 3, by: "user", at: NOW }, skipRetro: false, created: null, staged: {} });
    assert.deepEqual(epics[epicFile("paced.md")], { priority: { value: 2, by: "user", at: NOW }, created: null });
    const at = lines.indexOf("could not carry over: 2");
    assert.ok(lines[at + 1]!.startsWith(`  ${DONE_STORIES_DIR}/both.md: `), lines[at + 1]);
    assert.ok(lines[at + 1]!.includes(`${STORIES_DIR}/both.md`), lines[at + 1]);
    assert.ok(lines[at + 2]!.startsWith(`  ${EPICS_REFINING_DIR}/paced.md: `), lines[at + 2]);
    assert.equal(lines[at + 3], "backlog problems, not counted above: 0");
    assert.ok(lines.includes("records: 1 stories, 1 epics"), lines.join("\n"));
    assert.equal(code, 1);
  });
});

/** The move on the clean fixture, after its two refusals. */
const written = replay(SCENES, "write");

describe("migrateWrite on the fixture repository", () => {
  const fixture = expected(CLEAN);
  const r = written.result;
  const { outcome, before, after } = r;
  const changed = Object.keys(before).filter((path) => path !== UNTRACKED && after[path] !== before[path]).sort();

  it("makes the database in the clone's git folder, says what it did, and carries every value over, a file with no status as todo with no priority", () => {
    assert.deepEqual([outcome.did, outcome.code], ["migrated", 0], outcome.lines.join("\n"));
    assert.match(outcome.lines[0]!, /^moved 2 epic\(s\) into the one epic folder in commit [0-9a-f]{12}$/);
    assert.equal(r.version, STORE_VERSION);
    assert.ok(outcome.lines.includes("records: 7 stories, 1 epics"), outcome.lines.join("\n"));
    assert.ok(outcome.lines.includes(`made the store at ${r.db}: 7 stories, 1 epics`), outcome.lines.join("\n"));
    assert.match(outcome.lines.at(-2)!, /^cut the moved values from 6 story file\(s\) and 1 epic\(s\) and deleted 3 state file\(s\), in commit [0-9a-f]{12}$/);
    assert.equal(outcome.lines.at(-1), "`stories`, `epics` read the same before and after");

    // Every value is carried over: status, state file, priority with who and when, skipRetro and first commit.
    assert.deepEqual(Object.keys(r.stories).sort(), [...Object.keys(fixture.stories), "fresh"].sort());
    for (const [id, want] of Object.entries(fixture.stories)) {
      const state = before[`${want.folder}/${id}.state.json`];
      const record = r.stories[storyId(id)]!;
      assert.deepEqual(record.life, { ...(state === undefined ? {} : (JSON.parse(state) as Record<string, unknown>)), status: want.status }, id);
      assert.deepEqual([record.priority, record.skipRetro, record.created], [want.priority, want.skipRetro, want.created], id);
    }
    assert.deepEqual(r.epics, { "paced.md": { priority: fixture.epics["paced.md"]!.priority, created: fixture.epics["paced.md"]!.created } });
    assert.deepEqual(r.events, []);

    // A file with no status is carried over as todo, with no priority.
    const fresh = r.stories[storyId("fresh")]!;
    assert.deepEqual([fresh.life, fresh.priority, fresh.skipRetro], [{ status: "todo" }, null, false]);
    assert.equal(after[FRESH], NEW_FILE);
  });

  it("cuts the three keys from every story file, touching no other byte but a last key's comma, cuts the Priority line from every epic and deletes every state file", () => {
    const moved = /^ {2}"(?:status|priority|skipRetro)": /;
    const bare = (text: string): string[] => text.split("\n").filter((line) => !moved.test(line)).map((line) => line.replace(/,$/, ""));
    let cut = 0;
    for (const [path, text] of Object.entries(before)) {
      if (!path.endsWith(".md") || !(path.startsWith(`${STORIES_DIR}/`) || path.startsWith(`${DONE_STORIES_DIR}/`))) continue;
      const now = after[path]!;
      const id = path.split("/").at(-1)!.slice(0, -3);
      assert.deepEqual(parseStoryFile(storyId(id), now, false).legacy, [], path);
      assert.deepEqual(bare(now), bare(text), path);
      assert.ok(!now.split("\n").some((line) => moved.test(line)), path);
      if (now !== text) cut++;
    }
    assert.equal(cut, 6);
    // One file whole: the keys' lines are gone and every other line is as it was.
    assert.equal(after[`${STORIES_DIR}/alpha.md`], before[`${STORIES_DIR}/alpha.md`]!.replace('  "status": "todo",\n', "").replace('  "priority": 2,\n', ""));
    assert.deepEqual(loadFiles(mainCheckout(written.root), new Date()).legacy, []);

    // Every epic is in the one folder with the Status its old folder meant, the Priority line cut, and every state file deleted.
    const epics = [`${EPICS_DIR}/paced.md`, `${EPICS_DIR}/open.md`, `${EPICS_READY_DIR}/paced.md`, `${EPICS_REFINING_DIR}/open.md`].map((path) => after[path]);
    assert.deepEqual(epics, [
      before[`${EPICS_READY_DIR}/paced.md`]!.replace("**Priority:** 1.5\n", "**Status:** READY\n\n"),
      before[`${EPICS_REFINING_DIR}/open.md`]!.replace("# open.md\n\n", "# open.md\n\n**Status:** REFINING\n\n"),
      undefined,
      undefined,
    ]);
    assert.deepEqual(Object.keys(before).filter((path) => path.endsWith(".state.json")).sort(), [`${DONE_STORIES_DIR}/finished.state.json`, UNTRACKED, `${STORIES_DIR}/planned.state.json`]);
    assert.deepEqual(Object.keys(after).filter((path) => path.endsWith(".state.json")), []);
  });

  it("commits the epics' move on its own, then exactly the paths it changed, once, on main, and leaves out a state file git does not track, which it deletes", () => {
    const moved = [`${EPICS_DIR}/open.md`, `${EPICS_DIR}/paced.md`, `${EPICS_READY_DIR}/paced.md`, `${EPICS_REFINING_DIR}/open.md`];
    const cut = [...changed.filter((path) => !moved.includes(path)), `${EPICS_DIR}/paced.md`].sort();
    assert.equal(cut.length, 9);
    const writes = r.calls.filter((call) => !["rev-parse", "log", "branch", "ls-files", "symbolic-ref"].includes(call.split(" ")[0]!));
    assert.deepEqual(writes.map((call) => call.split(" -- ")[0]), ["status --porcelain=v1 -z --untracked-files=all", "add --all", `commit --only --quiet -m ${EPIC_MOVE_SUBJECT}`, "add --all", `commit --only --quiet -m ${MIGRATION_SUBJECT}`]);
    assert.deepEqual(writes.map((call) => call.split(" -- ")[1]!.split(" ").sort()), [moved, moved, moved, cut, cut]);
    // git was asked which of the state files it holds, the untracked one among them.
    const tracked = [`${DONE_STORIES_DIR}/finished.state.json`, `${STORIES_DIR}/planned.state.json`];
    assert.ok(r.calls.includes(`ls-files -z -- ${[...tracked, UNTRACKED].sort().join(" ")}`), r.calls.join("\n"));
    assert.equal(r.untracked, false);
    // The story file written after the last commit has no value to cut, and stays out of the commit.
    assert.deepEqual(r.git, { count: "2", parent: false, branch: "main", changed: [...new Set([...cut, ...moved])].sort(), status: `?? ${FRESH}` });
  });

  it("says a second run finds the store at the code's version, asks git only where the store is, and changes nothing", () => {
    const { outcome: again, calls, same } = r.again;
    assert.deepEqual([again.did, again.code], ["current", 0]);
    assert.match(again.lines[0]!, new RegExp(`is at version ${STORE_VERSION}, as this code is: nothing to do$`));
    assert.deepEqual([calls, same], [["rev-parse --git-common-dir"], true]);
  });
});

describe("migrateWrite refuses, changing nothing and running no git command that writes", () => {
  const LAST = "migrate --write refused: no database was written and no file changed";
  const { runnerAlive, notMain } = written.result;
  const unchanged = (r: { writes: string[]; same: boolean; db: string[] }): void => assert.deepEqual([r.writes, r.same, r.db], [[], true, []]);

  it("with a cloud record and a run branch on the remote", () => {
    const r = replay(SCENES, "refuseBlocking").result;
    assert.deepEqual([r.outcome.did, r.outcome.code], ["refused", 1]);
    assert.deepEqual(r.outcome.lines, [
      "a story in the cloud would bring its old-format state back when it lands: planned",
      "a run branch on origin would bring its old-format state back when it lands: origin/run/planned",
      LAST,
    ]);
    unchanged(r);
  });

  it("when one value cannot be carried over", () => {
    const r = replay(SCENES, "refuseMisfit").result;
    const { outcome } = r;
    assert.deepEqual([outcome.did, outcome.code, outcome.lines[0], outcome.lines.at(-1)], ["refused", 1, "could not carry over: 1", LAST]);
    assert.ok(outcome.lines[1]!.startsWith(`  ${STORIES_DIR}/misfit.state.json: `), outcome.lines[1]);
    unchanged(r);
  });

  it("while another runner is alive", () => {
    assert.equal(runnerAlive.outcome.did, "refused");
    assert.match(runnerAlive.outcome.lines[0]!, /^a runner is alive in /);
    unchanged(runnerAlive);
  });

  it("on a branch that is not main", () => {
    assert.equal(notMain.outcome.did, "refused");
    assert.match(notMain.outcome.lines[0]!, /is on `run\/else`, and the files are committed on `main`$/);
    unchanged(notMain);
  });
});

describe("migrateWrite undoes a move that went wrong, deleting the database and putting every file back", () => {
  const { head, differs, throws, refused, refusedUntracked } = replay(SCENES, "undo").result;
  const FAILED = "migrate --write failed: the database was deleted and every file put back as it was";
  const undone = (r: { outcome: { did: string; code: number; lines: string[] }; gone: boolean; same: boolean }): void =>
    assert.deepEqual([r.outcome.did, r.outcome.code, r.outcome.lines.at(-1), r.gone, r.same], ["failed", 1, FAILED, true, true], r.outcome.lines.join("\n"));

  it("when a view reads differently after the move, naming the difference", () => {
    undone(differs);
    assert.deepEqual(differs.outcome.lines, ["`next --count 10` reads differently after the migration, at line 2: before `2. audited`, after `2. carried`", FAILED]);
    assert.deepEqual(differs.resets, [`reset -q --soft ${head}`, `reset -q ${head}`]);
  });

  it("when a step fails after the commit", () => {
    undone(throws);
    assert.equal(throws.outcome.lines[0], "reading the views after the move failed: the view broke");
    assert.deepEqual(throws.resets, [`reset -q --soft ${head}`, `reset -q ${head}`]);
  });

  it("when git refuses the commit, putting the index back and taking no commit back, a state file git does not track included", () => {
    for (const r of [refused, refusedUntracked]) {
      undone(r);
      assert.match(r.outcome.lines[0]!, /^committing the files failed: git commit failed/);
      assert.deepEqual(r.resets, [`reset -q ${head}`]);
    }
  });
});

describe("migrateWrite on a clone with nothing to move, or with a database", () => {
  const r = replay(SCENES, "nothingToMove").result;
  const NEXT = STORE_VERSION + 1;

  it("makes an empty store when no file holds an old-format value, and commits nothing", () => {
    const { outcome, version, calls } = r.empty;
    assert.deepEqual([outcome.did, outcome.code], ["empty", 0], outcome.lines.join("\n"));
    assert.deepEqual(outcome.lines, [`the backlog's files hold no status, priority or state file to move: made an empty store at ${r.db}`]);
    assert.deepEqual([r.emptyStore, version], [{ stories: {}, epics: {}, settings: {} }, STORE_VERSION]);
    assert.deepEqual(calls.filter((c) => /^(add|commit|reset|update-index)\b/.test(c)), []);
  });

  it("upgrades a store of an older version with the steps, when no runner is alive", () => {
    assert.deepEqual([r.upgraded.outcome, r.upgraded.version], [{ did: "upgraded", lines: [`upgraded the backlog store at ${r.db} from version ${STORE_VERSION} to ${NEXT}`], code: 0 }, NEXT]);
  });

  it("runs the checkout steps on the main checkout before the store's, and a step that throws leaves the store as it was", () => {
    const { failed, stepped } = r;
    assert.deepEqual([failed.outcome.did, failed.outcome.code, failed.seen, failed.version], ["failed", 1, [], STORE_VERSION]);
    assert.match(failed.outcome.lines[0]!, /failed, and the store is as it was: a file is dirty$/);
    assert.deepEqual(stepped.outcome.lines, ["moved the files", `upgraded the backlog store at ${r.db} from version ${STORE_VERSION} to ${NEXT}`]);
    assert.deepEqual(stepped.seen, ["checkout true", "store"]);
  });

  it("leaves an older store alone while a runner is alive", () => {
    assert.deepEqual([r.runnerAlive.outcome, r.runnerAlive.version], [{ did: "refused", lines: [`the backlog store is at version ${STORE_VERSION} and this code is at version ${NEXT}: a runner is alive, and it upgrades the store at its next reload`], code: 1 }, STORE_VERSION]);
  });

  it("reports an upgrade with no step as failed, the store as it was", () => {
    assert.deepEqual([r.noStep.outcome.did, r.noStep.outcome.code, r.noStep.version], ["failed", 1, STORE_VERSION]);
    assert.match(r.noStep.outcome.lines[0]!, /there is no upgrade step from store version/);
  });

  it("refuses a store newer than the code", () => {
    assert.deepEqual(r.newer.outcome, { did: "refused", lines: [`the backlog store is at version ${NEXT} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`], code: 1 });
  });
});
