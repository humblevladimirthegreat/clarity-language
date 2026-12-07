---
{
  "status": "merging",
  "epic": null,
  "priority": 1.2,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null
}
---
Let the runner run up to four stories at once without overloading the machine: cap how many heavy builds (a full `npm run build`, a full `npm test`, a full `npm run verify`) run at once across every checkout of this repository, measure whether the machine is overloaded, and raise the runner's `parallel` limit from `2` to `4`.

**Design authority:** none (tooling and runner only; build, test and verify output unchanged).

**Why.** The heavy lock (`scripts/lib/heavy-lock.mjs`) lives in each checkout's own git directory, so separate run worktrees never wait on each other (header, lines 5-8). The machine has room for two heavy builds at once (31 GB, 12 cores, 8 GB swap; each full run starts four test shards). Today a third simply runs: with `parallel` at `2`, two run worktrees and a session in the main checkout can already overlap, and more slots make it likelier. A third build risks a test shard killed for memory or heavy swapping, and a full verify that fails that way stops the story. The machine has already swapped: on 2026-12-07 `/proc/vmstat` read `pswpout 624480` (about 2.4 GB written to swap since boot) and `oom_kill 0`.

**Measurement (2026-12-07).** Over 208 conductor phases in `tmp/state/full-runs.jsonl`, heavy builds took 16.9% of phase wall time (793 of 4,697 min), 2.06 min per build on average (385 builds). Per runner slot, counting planner, retro and a re-verify after each rebase, the heavy share is 14-20%. With a cap of 2 and treating slots as independent, a build would find both slots taken about 4% of the time with three slots and about 10% with four, waiting about a minute when it does; at a 30% share, about 9% and 22%. Without a cap, those same moments run three or more builds at once. The method, which part 2's report repeats as `--history`: for each phase entry of `full-runs.jsonl` (entries with a `role` are planners, retros and appliers), open the session transcript `~/.claude/projects/*/<session>.jsonl`, pair each foreground Bash `tool_use` whose command is a heavy run with its `tool_result` by id, sum the time between their timestamps, and divide by the phase's `end` minus `start`. A heavy run is `npm run verify` without `--changed`, `--since`, `--last` or `--baseline --reuse`, `npm run build`, or a bare `npm test`. Calls with `run_in_background` have no result timestamp, so they are counted and left out.

**The change.**

**1. Machine slots for heavy builds.**

- A heavy run holds one of `HEAVY_SLOTS` slot locks (default `2`) in the repository's common git directory (`git rev-parse --git-common-dir`, e.g. `.git/heavy-slots/0.lock`, `1.lock`), which every worktree of the clone shares: the main checkout, run worktrees and unit worktrees. A second clone on the same machine does not share it, and that is fine.
- **Order.** A heavy run takes its checkout's heavy lock first, exclusive as today, then a slot. Waiting for a slot while holding the checkout lock keeps the order the same in every process, so no two runs wait on each other in a cycle. A scoped check (`verify --changed` or `--since`) takes only the checkout lock, shared, as today, and never a slot.
- **First free slot.** A waiting build takes whichever slot frees first. Blocking on one fixed slot file is not enough: it could wait on a long build while the other slot sits free. Use any way of waiting that meets this (for example, trying each slot with `flock -n` in turn, sleeping a few seconds between rounds), and print one waiting line, as the checkout lock does, naming the slot count.
- **Held for the run.** The slot is held for as long as the checkout lock is: the re-run script and every job it spawns inherit it, and a process that sees `HEAVY_LOCK_HELD=1` takes neither lock again (a build's own `npm test`). Signals still reach the script under the locks (`runFlock`'s process group).
- **Tests stay isolated.** When `HEAVY_LOCK_PATH` is set (tests use a temporary file), the slots go beside it, or in a directory that `HEAVY_SLOTS_DIR` names, so a test never contends with a real build. Without `flock` or outside git, nothing is locked, as today.
- **Heavy-run log.** Each heavy run appends one JSON line under `tmp/state/` (path from the tiers in `src/tmp-paths.ts`) when it ends: the checkout, the command, when it asked for a slot, how long it waited, how long it ran, its exit code, and how many slots were held when it started. Part 2's report reads it.

**2. Measuring overload.**

- **Load sampler.** While the runner runs, it samples the machine every 30 seconds and appends one JSON line under `tmp/state/`: `MemAvailable`, `SwapTotal` and `SwapFree` from `/proc/meminfo`; the change in `pswpin`, `pswpout` and `oom_kill` since the last sample from `/proc/vmstat`; the 1-minute load average from `/proc/loadavg`; the stories under way; and how many heavy slots are held. `/proc/pressure` is missing on this machine's WSL2 kernel, so the sampler does not depend on it. Where a `/proc` file is missing (macOS), it leaves those fields out. The file is trimmed to its last 7 days, so it never grows without bound.
- **What counts as overloaded.** A sample is **overloaded** when any of these hold: `oom_kill` rose; swap-ins over the last interval exceed 1,000 pages a second (the machine is reading swap back, not just parking idle pages); `MemAvailable` is under 10% of `MemTotal`; or the 1-minute load average is over 1.5 times the core count. Keep the thresholds as named constants in one place, each with a comment saying why.
- **Report.** `npm run machine-load -- [--since DATE] [--history]` prints a short summary from the two logs: the share of sampled time at each number of stories under way; the share of time overloaded, and which signal tripped, for each number of stories under way; heavy runs by how many slots were held when they started, with their median and 90th-percentile run time (builds slowing as concurrency rises is overload too); how many heavy runs waited for a slot, the share of all heavy runs, and the total and longest wait; and any `oom_kill`. `--history` adds the transcript measurement above, per phase and per story, for the time before the logs existed. Its full per-run listing goes to a file under `tmp/logs/`, named in the summary.
- **Status.** `npm run run-queue -- --status` and the runner UI's status column show the latest sample (memory available, swap in use, load) and mark it when it is overloaded, with the signal that tripped.

**3. `parallel` up to 4.**

- `parallel` takes `1` to `4` everywhere it is read or written: the settings file parser (`scripts/lib/run-queue-settings.ts`, the `1 | 2` types and the check at line 117), `--parallel N` (`scripts/lib/run-queue-args.ts` lines 32 and 65), the runner UI control (`scripts/runner-ui.ts` line 114 and its page), and `npm run backlog -- next --slots --parallel N` (`scripts/lib/backlog-queue.ts`).
- The slot rules (`scripts/lib/run-queue-slots.ts`) check a candidate against every story under way, not one, and the wording "the second slot" becomes "another slot" in code comments, messages and docs. Merges stay one at a time; optimize still runs only for a story that merges when no other is under way, and a refill only when no other story is under way.
- The workers line reports `parallel` × `MAX_WORKERS`, as it does for `2`. The per-slot worker count is unchanged.
- **Docs:** `docs/meta/procedures/queues.md` (`#slots`, the `parallel` key, `--parallel`, the runner UI paragraph, and a short paragraph on the overload measure: the sampler, its thresholds, the report, and that it is how to judge whether to raise or lower `parallel`), and `docs/meta/procedures/backlog.md` (the `next --slots` row).

**Docs for part 1, in the same change:** the header comment of `scripts/lib/heavy-lock.mjs`; the **Quiet verification** note in `AGENTS.md` ("One heavy build … runs at a time per conductor's checkout … Separate run worktrees never wait on each other" becomes: one per checkout, and at most `HEAVY_SLOTS` across all checkouts); and any procedure page that says run worktrees never wait on each other (`grep -rn "never wait on each other" docs/meta .claude/agents`).

**Order.** Part 1 lands before part 3, so no run can set `parallel` above `2` before the cap exists. Part 2 can run beside either.

**Not in scope:** the runner acting on overload by itself (for example, starting no new story while overloaded, or lowering `parallel`); that is a later story once the report shows how often overload happens. Changing `MAX_WORKERS` per slot.

**Files:** `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.d.mts`, `scripts/lib/heavy-lock.test.ts`; a new sampler and report (for example `scripts/machine-load.ts` with `scripts/lib/machine-load.ts` and its test) and its `package.json` entry; `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-slots.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/runner-status.ts`, `scripts/runner-ui.ts` and `scripts/runner-ui/`, with their tests; `AGENTS.md`; `docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`, and the pages the grep finds.

**Definition of Done:**

- `npm test -- scripts/lib/heavy-lock.test.ts` passes with cases for: two heavy runs from different checkouts with `HEAVY_SLOTS=2` both run at once; a third waits until one of them ends, whichever ends first, and its log line records the wait; with `HEAVY_SLOTS=1`, two checkouts' heavy runs go one at a time; a scoped check never takes a slot; a nested process with `HEAVY_LOCK_HELD=1` takes no slot.
- The machine-load tests pass with cases for: each overload signal tripping on a fixture sample and none tripping on a calm one; the summary built from fixture logs; a sample with the `/proc` files missing.
- The runner's settings, args and slot tests pass with `parallel` `3` and `4` accepted, `5` and `0` refused with the same message in the parser, the flag and the UI, and a candidate held back by the third of three stories under way.
- `npm run machine-load -- --history` runs on this machine and prints a heavy share for phases near the 16.9% above.
- `npm run verify -- --changed` passes with no new errors.
