// The optimize a watcher runs after a cloud story's landing (`optimizeLanded`): none unless the retro exited 0, and a
// launcher that fails or does not start only logged, its step still recorded. The watcher's call of it after a landing,
// with the launcher's command line and log, is the *watches* scenes' (`run-story-land.test.ts`).
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { afterEach, describe, it } from "node:test";

import type { StoryState } from "./backlog.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import type { MainCheckout } from "./checkouts.ts";
import { storyId } from "./plan-paths.ts";
import { optimizeLanded } from "./run-story-optimize.ts";
import { LANDED_OPTIMIZE, lone, put, watchFakes } from "./run-story-watch-fakes.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("the optimize after a landing", () => {
  let root: MainCheckout | null = null;
  afterEach(() => {
    forgetStore();
    if (root) rmSync(root, { recursive: true, force: true });
    root = null;
  });

  /** Story `w` landed, done with `state`; the watcher's fakes, and the store's event count before the optimize. */
  const landed = (state: StoryState, optimizeExit?: number | null) => {
    root = tempCheckout("run-story-optimize-");
    put(root, new Map(), [lone("w", { status: "done" })], { w: state });
    return { root, w: watchFakes({ tips: [], branches: {}, ...(optimizeExit === undefined ? {} : { optimizeExit }) }), before: storeFor(root).events().length };
  };
  const LOG = "log tmp/logs/queue/optimize-w.log";

  it("runs none after a retro that did not exit 0, logging why, and changes nothing", async () => {
    const cases: [StoryState, string][] = [
      [{ spent: [{ step: "retro", points: 0, usd: 0, skipped: "one phase, no incident" }] }, "the retro gate skipped its retro (one phase, no incident)"],
      [{ spent: [{ step: "retro", points: 1, exit: 1 }] }, "its retro exited 1"],
      [{ spent: [{ step: "retro", points: 1 }] }, "its retro recorded no exit"],
      [{}, "no retro is recorded"],
    ];
    for (const [state, why] of cases) {
      const l = landed(state);
      await optimizeLanded(l.root, "w", l.w.deps);
      assert.deepEqual([l.w.lines, l.w.optimizes, storeFor(l.root).events().length], [[`watch: w no optimize: ${why}`], [], l.before], why);
      forgetStore();
      rmSync(l.root, { recursive: true, force: true });
    }
  });

  it("logs a launcher that fails or does not start, records its step, and changes nothing else", async () => {
    for (const [exit, line] of [[1, `watch: w optimize exit 1, ${LOG}`], [null, `watch: w optimize did not start, ${LOG}`]] as const) {
      const l = landed({ spent: [{ step: "retro", points: 1, exit: 0 }] }, exit);
      await optimizeLanded(l.root, "w", l.w.deps);
      assert.deepEqual(l.w.lines, [`watch: w optimize started in the main checkout, ${LOG}`, line]);
      const after = storeFor(l.root).events().slice(l.before);
      assert.deepEqual(after.map((e) => [e.by, e.command.kind]), [["watcher", "spend-recorded"]]);
      const record = storeFor(l.root).story(storyId("w"))!;
      assert.deepEqual([record.life.status, record.life.spent!.at(-1)], ["done", { ...LANDED_OPTIMIZE, id: "watcher-1" }]);
      forgetStore();
      rmSync(l.root, { recursive: true, force: true });
    }
  });
});
