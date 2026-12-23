import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import type { DrillContext, SavedSet, SetResult } from "../../src/forms/drill.ts";
import { drillSets, drillSetsOn, throwLine, withNewSets, type SetOutcome, type SetWorker } from "./forms-drill-run.ts";

/** The loop never reads the context; only the drill it is handed does. */
const CTX = {} as DrillContext;

/** A set's result with only the fields a test reads. */
function result(set: string): SetResult {
  return { set, texts: 1, differ: 0, first: [] } as unknown as SetResult;
}

describe("drillSets", () => {
  const before = process.exitCode;
  afterEach(() => {
    process.exitCode = before;
  });

  it("records a set's throw in order and goes on, failing the run", async () => {
    const drill = async (set: string): Promise<SetResult> => {
      if (set === "b") throw new Error("no member spells b\nat drillSet");
      return result(set);
    };
    const seen: SetOutcome[] = [];
    const out = await drillSets(["a", "b", "c"], CTX, false, drill, (o) => seen.push(o));
    assert.deepEqual(
      out.map((o) => [o.set, o.result?.set, o.error]),
      [
        ["a", "a", undefined],
        ["b", undefined, "no member spells b"],
        ["c", "c", undefined],
      ],
    );
    assert.deepEqual(seen, out);
    assert.equal(process.exitCode, 1);
    assert.equal(throwLine({ set: "b", error: "no member spells b" }), "b: throws no member spells b");
  });

  it("leaves the exit code alone when no set throws", async () => {
    process.exitCode = undefined;
    const out = await drillSets(["a"], CTX, false, async (set) => result(set));
    assert.equal(out[0]?.result?.set, "a");
    assert.equal(process.exitCode, undefined);
  });
});

describe("drillSetsOn", () => {
  const before = process.exitCode;
  afterEach(() => {
    process.exitCode = before;
  });

  it("starts the largest set first, and gives the outcomes in the sets' order whichever ends first", async () => {
    const started: string[] = [];
    const ends = new Map<string, () => void>();
    const worker: SetWorker = {
      drill: (set) => {
        started.push(set);
        return new Promise((resolve) => ends.set(set, () => resolve(set === "c" ? { set, error: "no" } : { set, result: result(set) })));
      },
    };
    const seen: string[] = [];
    const size = { a: 1, b: 3, c: 2 } as Record<string, number>;
    const run = drillSetsOn([worker, worker], ["a", "b", "c"], (set) => size[set]!, (o) => seen.push(o.set));
    assert.deepEqual(started, ["b", "c"]);
    ends.get("c")!();
    await new Promise(setImmediate);
    assert.deepEqual([started, seen], [["b", "c", "a"], []]);
    ends.get("a")!();
    await new Promise(setImmediate);
    assert.deepEqual(seen, ["a"]);
    ends.get("b")!();
    assert.deepEqual((await run).map((o) => o.set), ["a", "b", "c"]);
    assert.deepEqual(seen, ["a", "b", "c"]);
    assert.equal(process.exitCode, 1);
  });

  it("ends the run when a worker dies", async () => {
    const dead: SetWorker = { drill: () => Promise.reject(new Error("a child exited")) };
    await assert.rejects(drillSetsOn([dead], ["a"]), /a child exited/);
  });
});

describe("withNewSets", () => {
  const saved = (texts: number): SavedSet => ({ verdict: "row-driven", texts, differ: 0, madeOf: "words 1/1", held: [] });

  it("adds only the sets the baseline lacks, in the drill's order, and leaves the other entries as they are", () => {
    const { sets, added } = withNewSets({ b: saved(1), gone: saved(2), d: saved(3) }, { a: saved(4), b: saved(9), c: saved(5), d: saved(9) });
    assert.deepEqual(added, ["a", "c"]);
    assert.deepEqual(Object.entries(sets).map(([set, s]) => [set, s.texts]), [["a", 4], ["b", 1], ["c", 5], ["gone", 2], ["d", 3]]);
  });

  it("adds nothing when the baseline has every set", () => {
    assert.deepEqual(withNewSets({ a: saved(1) }, { a: saved(2) }), { sets: { a: saved(1) }, added: [] });
  });
});
