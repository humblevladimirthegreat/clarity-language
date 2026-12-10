import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { blockers } from "./backlog-blockers.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import type { Park } from "./backlog-schemas.ts";
import type { Life } from "./run-queue-life.ts";

const T0 = "2026-12-01T08:00:00.000Z";
const AT = "2026-12-07T10:00:00.000Z";

const rec = (life: Life): StoryRecord => ({ life, priority: null, skipRetro: false, created: T0, staged: {} });
const epicRec = (park?: Park): EpicRecord => ({ priority: null, created: T0, ...(park ? { park } : {}) });

const park: Park = { at: T0, by: "planner", decisions: [{ n: 1, text: "1. **Which?**", recommendation: "this", confidence: "medium" }] };
const lifted: Park = { ...park, decisions: [{ ...park.decisions[0]!, answer: { text: "this", accepted: true, at: AT } }], lifted: AT };
const stop = { reason: "phase 1 failed", at: AT };
const held = { by: "b", paths: ["x.ts"], why: "footprint" as const, at: "2026-12-01" };
const planned: Life = { status: "planned", phases: ["1"], phase: "1", rest: false };
const done: Life = { status: "done", phases: ["1"], finished: ["1"] };

describe("blockers", () => {
  it("are none for a story with no park, stop or hold", () => {
    assert.deepEqual(blockers(rec(planned), null), []);
    assert.deepEqual(blockers(rec(planned), epicRec()), []);
  });

  it("list the story's park, its epic's, its stop and its hold, in that order", () => {
    const all = rec({ ...planned, park, stop, held });
    assert.deepEqual(blockers(all, epicRec(park)), [
      { kind: "parked", on: "story", park },
      { kind: "parked", on: "epic", park },
      { kind: "stopped", stop },
      { kind: "held", held },
    ]);
  });

  it("pass over a lifted park, the story's or the epic's", () => {
    assert.deepEqual(blockers(rec({ ...planned, park: lifted, held }), epicRec(lifted)), [{ kind: "held", held }]);
  });

  it("read a stop marked parked as a stop", () => {
    const parkedStop = { ...stop, parked: true };
    assert.deepEqual(blockers(rec({ ...planned, stop: parkedStop }), null), [{ kind: "stopped", stop: parkedStop }]);
  });

  it("are none for a done story, whatever its epic", () => {
    assert.deepEqual(blockers(rec(done), epicRec(park)), []);
  });
});
