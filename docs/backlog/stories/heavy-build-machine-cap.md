---
{
  "status": "todo",
  "epic": null,
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null
}
---
Cap how many heavy builds (a full `npm run build`, a full `npm test`, a full `npm run verify`) run at once across every checkout of this repository, so a third waits for a free slot instead of sharing the machine's memory with two others.

**Design authority:** none (tooling only; build, test and verify output unchanged).

**Why.** The heavy lock (`scripts/lib/heavy-lock.mjs`) lives in each checkout's own git directory, so separate run worktrees never wait on each other (header, lines 5-8). The machine has room for two heavy builds at once (31 GB, 12 cores; each full run starts four test shards). Today a third simply runs: with `parallel` at `2`, two run worktrees and a session in the main checkout can already overlap, and a higher `parallel` makes it likelier. A third build risks a test shard killed for memory or heavy swapping, and a full verify that fails that way stops the story. A wait costs about half a build.

**Measurement (2026-12-07).** Over 208 conductor phases in `tmp/state/full-runs.jsonl`, heavy builds took 16.9% of phase wall time (793 of 4,697 min), 2.06 min per build on average (385 builds). Per runner slot, counting planner, retro and a re-verify after each rebase, the heavy share is 14-20%. At that rate, with a cap of 2, a build would find both slots taken about 4% of the time with three slots and about 10% with four, waiting about a minute when it does. Without a cap, those same moments run three builds at once.

**The change.**

- **Machine slots.** A heavy run holds one of `HEAVY_SLOTS` slot locks (default `2`) in the repository's common git directory (`git rev-parse --git-common-dir`, e.g. `.git/heavy-slots/0.lock`, `1.lock`), which every worktree of the clone shares: the main checkout, run worktrees and unit worktrees. A second clone on the same machine does not share it, and that is fine.
- **Order.** A heavy run takes its checkout's heavy lock first, exclusive as today, then a slot. Waiting for a slot while holding the checkout lock keeps the order the same in every process, so no two runs wait on each other in a cycle. A scoped check (`verify --changed` or `--since`) takes only the checkout lock, shared, as today, and never a slot.
- **First free slot.** A waiting build takes whichever slot frees first. Blocking on one fixed slot file is not enough: it could wait on a long build while the other slot sits free. Use any way of waiting that meets this (for example, trying each slot with `flock -n` in turn, sleeping a few seconds between rounds), and print one waiting line, as the checkout lock does, naming the slot count.
- **Held for the run.** The slot is held for as long as the checkout lock is: the re-run script and every job it spawns inherit it, and a process that sees `HEAVY_LOCK_HELD=1` takes neither lock again (a build's own `npm test`). Signals still reach the script under the locks (`runFlock`'s process group).
- **Tests stay isolated.** When `HEAVY_LOCK_PATH` is set (tests use a temporary file), the slots go beside it, or in a directory that `HEAVY_SLOTS_DIR` names, so a test never contends with a real build. Without `flock` or outside git, nothing is locked, as today.
- **Record waits.** Each heavy run that had to wait for a slot appends one JSON line under `tmp/state/` (path from the tiers in `src/tmp-paths.ts`): when it started waiting, how long it waited, the checkout, and the slot count. This is the evidence for any later change to `parallel`. A run that did not wait writes nothing.

**Docs to update in the same change:** the header comment of `scripts/lib/heavy-lock.mjs`; the **Quiet verification** note in `AGENTS.md` ("One heavy build … runs at a time per conductor's checkout … Separate run worktrees never wait on each other" becomes: one per checkout, and at most `HEAVY_SLOTS` across all checkouts); and any procedure page that says run worktrees never wait on each other (`grep -rn "never wait on each other" docs/meta .claude/agents`).

**Not in scope:** raising the runner's `parallel` above `2` (`docs/meta/procedures/queues.md#slots`); that waits on the wait log this story adds.

**Files:** `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.d.mts`, `scripts/lib/heavy-lock.test.ts`, `AGENTS.md`, and the procedure pages the grep finds.

**Definition of Done:** `npm test -- scripts/lib/heavy-lock.test.ts` passes with cases for: two heavy runs from different checkouts with `HEAVY_SLOTS=2` both run at once; a third waits until one of them ends, whichever ends first, and logs its wait; with `HEAVY_SLOTS=1`, two checkouts' heavy runs go one at a time; a scoped check never takes a slot; a nested process with `HEAVY_LOCK_HELD=1` takes no slot. `npm run verify -- --changed` passes with no new errors.
