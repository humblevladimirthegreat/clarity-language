/** The driver (docs/meta/plan-executor.md#driver): every way each fixture plan can go, beside a walk of its machine and the loop's own run. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { endOf, readLines, readRecord, writeLine, type RecordLine } from "./record.js";
import { driverRun, everyWay, loopRun, plans, startOfGloss, tables, walk } from "./test-walk.js";

/** The plans that wait, which no run takes yet. */
const WAITS = ["wait-send", "wait-answer"];
/** What the loop can't run: a set that reaches a later step. */
const BEYOND = ["each-then-once", "either-each", "each-backup"];

/** The ids of the driver's plan as the loop's run writes them. */
const asLoop = <T>(value: T): T => JSON.parse(JSON.stringify(value).replaceAll('"plan:', '"p:')) as T;

/** A record as its file gives it back. */
const reread = (start: RecordLine, lines: readonly RecordLine[]): RecordLine[] => readLines([start, ...lines].map(writeLine).join("\n"));

describe("every way a plan can go", () => {
  for (const [name, gloss] of plans) {
    if (WAITS.includes(name)) continue;
    it(`${name}: the machine's way, the loop's calls, and the same end from the record`, async () => {
      const start = startOfGloss(gloss);
      const beyond: boolean[] = [];
      for (const size of JSON.stringify(start.machine).includes('"moreMembers"') ? [0, 1, 2] : [1]) {
        const driven = await everyWay((choose) => driverRun(start, choose, size));
        const walked = await everyWay((choose) => walk(start.machine, choose, size));
        assert.deepEqual(driven.map(({ result: { end, undone, calls }, chosen }) => ({ result: { end, undone, calls }, chosen })), walked);
        for (const { result, chosen } of driven) {
          assert.deepEqual(endOf(readRecord(reread(start.start, result.lines), tables)), endOf(result.state));
          const ran = await loopRun(gloss, chosen, size);
          beyond.push(!ran);
          if (ran) assert.deepEqual(asLoop({ calls: result.calls, made: result.made }), { calls: ran.calls, made: ran.made }, JSON.stringify(chosen));
        }
      }
      assert.deepEqual([...new Set(beyond)], [BEYOND.includes(name)]);
    });
  }
});
