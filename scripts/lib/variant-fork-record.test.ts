// The `round-trip variants` keys at the fork from main (variant-fork-record.ts): found in the store by the fork's
// engine-inputs key, else computed once and filed; on a fake git over a temp store, so no round-trip and no snapshot runs.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import type { GitRun } from "./git-run.ts";
import { forkVariantKeys, lockPlan } from "./variant-fork-record.ts";

const common = mkdtempSync(join(tmpdir(), "variant-fork-"));
after(() => rmSync(common, { recursive: true, force: true }));

/** A fake git: HEAD `head` forks from main at `fork`, and each commit's root folder holds the one blob `trees` gives it. */
function fakeGit(head: string, fork: string, trees: Record<string, string>): GitRun {
  return (_cwd, ...args) => {
    const [cmd, ...rest] = args;
    if (cmd === "rev-parse" && rest[0] === "--git-common-dir") return { ok: true, out: `${common}\n` };
    if (cmd === "rev-parse" && rest[0] === "HEAD") return { ok: true, out: `${head}\n` };
    if (cmd === "merge-base" && rest[0] === head && rest[1] === "main") return { ok: true, out: `${fork}\n` };
    const tree = cmd === "ls-tree" ? /^(\w+):$/.exec(rest[0]!) : null;
    if (tree && trees[tree[1]!]) return { ok: true, out: `100644 blob ${trees[tree[1]!]}\tsrc.ts\n` };
    return { ok: false, out: `unexpected git ${args.join(" ")}`, reason: "other" };
  };
}

/** A compute that records each commit it ran on. */
function fakeCompute(keys: string[]) {
  const ran: string[] = [];
  return { ran, compute: async (sha: string) => (ran.push(sha), keys) };
}

describe("the fork-point record of round-trip variants", () => {
  const trees = { fork1: "aaa", fork2: "aaa", fork3: "bbb" };
  const inSlot = { HEAVY_LOCK_HELD: "1", TEST_SLOT_HELD: "1" };

  it("computes the keys once on a miss, and finds them again for another fork with the same inputs key with no run", async () => {
    const first = fakeCompute(["round-trip variants | rose | x"]);
    const one = await forkVariantKeys("/repo", { git: fakeGit("head1", "fork1", trees), compute: first.compute, env: inSlot });
    assert.deepEqual(first.ran, ["fork1"]);
    assert.deepEqual([one?.source, one?.keys], ["computed", ["round-trip variants | rose | x"]]);
    const second = fakeCompute([]);
    const two = await forkVariantKeys("/repo", { git: fakeGit("head2", "fork2", trees), compute: second.compute, env: inSlot });
    assert.deepEqual(second.ran, []);
    assert.deepEqual([two?.fork, two?.source, two?.keys], ["fork2", "stored", ["round-trip variants | rose | x"]]);
    assert.match(two!.line, /from the clone's store \(computed on fork1\)/);
  });

  it("runs the compute for a fork with another inputs key, under the store's lock outside a slot", async () => {
    const third = fakeCompute([]);
    const three = await forkVariantKeys("/repo", { git: fakeGit("head3", "fork3", trees), compute: third.compute, env: {} });
    assert.deepEqual(third.ran, ["fork3"]);
    assert.deepEqual([three?.source, three?.keys], ["computed", []]);
  });

  it("has no record with no main to fork from", async () => {
    const none = fakeCompute([]);
    assert.equal(await forkVariantKeys("/repo", { git: fakeGit("head4", "", trees), compute: none.compute, env: inSlot }), undefined);
    assert.deepEqual(none.ran, []);
  });

  it("computes in a held heavy slot with no lock, and otherwise takes a slot only, never the checkout lock", () => {
    assert.deepEqual(lockPlan(inSlot, true), { lock: false, env: inSlot });
    assert.deepEqual(lockPlan({ HEAVY_LOCK_HELD: "1", X: "y" }, true), { lock: true, env: { X: "y", HEAVY_CHECKOUT_HELD: "1" } });
    assert.deepEqual(lockPlan({}, false), { lock: true, env: {} });
  });
});
