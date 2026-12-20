import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import type { DrillContext, SetResult } from "../../src/forms/drill.ts";
import { drillSets, throwLine, type SetOutcome } from "./forms-drill-run.ts";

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
