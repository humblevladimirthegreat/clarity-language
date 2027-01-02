import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fewAtOnce } from "./few-at-once.ts";

const tick = (): Promise<void> => new Promise((r) => setImmediate(r));

describe("fewAtOnce", () => {
  it("starts the next once one ends, never more than it is told at a time, and keeps the list's order", async () => {
    const most = async (atOnce: number): Promise<number> => {
      let now = 0;
      let top = 0;
      const run = async (n: number): Promise<string> => {
        top = Math.max(top, ++now);
        for (let i = n; i < 5; i++) await tick();
        now--;
        return `shard ${n}`;
      };
      assert.deepEqual(await fewAtOnce([1, 2, 3, 4, 5], run, atOnce), ["shard 1", "shard 2", "shard 3", "shard 4", "shard 5"]);
      return top;
    };
    assert.deepEqual([await most(1), await most(3), await most(Infinity)], [1, 3, 5]);
  });

  it("starts no more after a failure, and lets those under way end", async () => {
    const ended: number[] = [];
    const one = async (n: number): Promise<void> => {
      if (n === 0) throw new Error("cut off");
      await tick();
      ended.push(n);
    };
    await assert.rejects(fewAtOnce([0, 1, 2, 3, 4, 5], one, 3), /cut off/);
    assert.deepEqual(ended, [1, 2]);
  });
});
