import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { STORE_VERSION } from "./backlog-store.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/backlog-store-upgrade-dry-run.ts";

const V = STORE_VERSION;
const HEADER = `dry run of the store upgrade from version ${V} to ${V + 1}; nothing is written`;

describe("upgradeDryRun", () => {
  const cases = replay(SCENES, "cases").result;

  it("upgrades a copy that holds a commit still in the WAL file, prints what would change, and leaves the store's files as they were", () => {
    const { marked, result, kept, version, calls } = cases.wal!;
    assert.equal(marked, true);
    assert.deepEqual(result, {
      lines: [
        HEADER,
        "  rewrote story a and event 1",
        "checkout steps `migrate --write` runs first, not run here:",
        `  from version ${V}: moveTheFiles`,
        "before → after: stories 2 → 2, epics 0 → 0, settings rows 0 → 0, events 2 → 2",
        "records rewritten: story 1, epic 0, settings 0",
        "events rewritten: story 1, epic 0, settings 0",
        "every record of the upgraded copy reads",
      ],
      errors: [],
      code: 0,
    });
    assert.deepEqual([kept, version], [true, V]);
    assert.deepEqual(calls, ["rev-parse --git-common-dir", "rev-parse --git-common-dir"], "the clone is asked for, then the store's folder");
  });

  it("exits 1 naming a record the upgrade leaves unreadable, or the message of a step that throws", () => {
    const { broken, thrown } = cases;
    assert.deepEqual([broken?.code, broken?.lines.slice(0, 2)], [1, [HEADER, "1 record(s) of the upgraded copy do not read:"]]);
    assert.match(broken?.lines[2] ?? "", /^ {2}the stored story a is not valid: /);
    const why = "an upgrade step failed, so `migrate --write` would leave the store as it is: the step broke";
    assert.deepEqual(thrown, { lines: [HEADER, why], errors: [why], code: 1 });
  });

  it("gives one line for a store at the code's version or newer, and none for a clone with no store or a folder in no repository", () => {
    assert.equal(cases.none, null);
    assert.deepEqual(replay(SCENES, "noRepo").result, { result: null, calls: ["rev-parse --git-common-dir"] });
    assert.deepEqual(cases.current, { lines: [`the backlog store is at version ${V}, the code's; nothing to upgrade`], errors: [], code: 0 });
    const newer = `the store is at version ${V + 1} and this code is at version ${V}`;
    assert.deepEqual(cases.newer, { lines: [newer], errors: [newer], code: 1 });
  });

  it("runs from `migrate` with a runner alive, with the code's own steps, while `migrate --write` is refused", () => {
    const { dry, write, after } = cases;
    assert.deepEqual([dry.code, dry.lines[0], dry.lines.at(-1)], [0, `dry run of the store upgrade from version ${V - 1} to ${V}; nothing is written`, "every record of the upgraded copy reads"]);
    assert.deepEqual([write.code, write.lines], [1, [`the backlog store is at version ${V - 1} and this code is at version ${V}: a runner is alive, and it upgrades the store at its next reload`]]);
    assert.equal(after, V - 1);
  });
});
