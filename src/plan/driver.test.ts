/** The driver (docs/meta/plan-executor.md#driver): every way each fixture plan can go, beside a walk of its machine and the loop's own run. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Put } from "./driver.js";
import { endOf, isOver, readLines, readRecord, writeLine, type RecordLine } from "./record.js";
import { driverRun, everyWay, loopRun, plans, startOfGloss, tables, walk } from "./test-walk.js";

/** What the loop can't run: a wait, and a set that reaches a later step. */
const BEYOND = ["wait-send", "wait-answer", "each-then-once", "either-each", "each-backup"];

/** The ids of the driver's plan as the loop's run writes them. */
const asLoop = <T>(value: T): T => JSON.parse(JSON.stringify(value).replaceAll('"plan:', '"p:')) as T;

/** A record as its file gives it back. */
const reread = (start: RecordLine, lines: readonly RecordLine[]): RecordLine[] => readLines([start, ...lines].map(writeLine).join("\n"));

describe("every way a plan can go", () => {
  for (const [name, gloss] of plans) {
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

describe("every place a run can end", () => {
  /** What was called, without the clock times, which count from when a wait began. */
  const callsOf = (lines: readonly RecordLine[]): string[] => lines.flatMap((l) => (l.kind === "call" ? [`${l.at} ${JSON.stringify(l.call)}`] : []));
  for (const [name, gloss] of plans)
    it(`${name}: resumed after each line, the same calls and the same end`, async () => {
      const start = startOfGloss(gloss);
      for (const { result, chosen } of await everyWay((choose) => driverRun(start, choose, 2))) {
        for (let k = 0; k < result.lines.length; k++) {
          const before = reread(start.start, result.lines.slice(0, k)).slice(1);
          const last = before.at(-1);
          const asked: Put[] = [];
          // A state after a set's own step is come to once for each member, so its way is by how often it was left before.
          const met = new Map<string, number>();
          const wayAt = (at: string): string => {
            const here = chosen.filter(([place]) => place === at);
            const past = (kind: "answer" | "went"): number => before.filter((l) => l.kind === kind && l.at === at).length;
            const nth = met.get(at) ?? (here.length > 1 ? Math.max(past("answer"), past("went")) : 0);
            met.set(at, here.length > 1 ? nth + 1 : 0);
            return here[nth]![1];
          };
          const rest = await driverRun(start, wayAt, 2, (put) => void asked.push(put), before);
          if (last?.kind === "call" && !last.query) {
            // Nobody knows whether that call was made: nothing goes on until the person says so.
            assert.deepEqual([asked.map((a) => a.asks), rest.calls, isOver(rest.state)], [["lost"], [], false]);
            continue;
          }
          assert.deepEqual([...callsOf(before), ...callsOf(rest.lines)], callsOf(result.lines), `${JSON.stringify(chosen)} ended after ${k} lines`);
          assert.deepEqual(endOf(rest.state), endOf(result.state));
        }
      }
    });
});
