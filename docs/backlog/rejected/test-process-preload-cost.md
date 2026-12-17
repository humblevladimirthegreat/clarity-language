# What the process-counting preload costs a full test run

**Status:** REJECTED, 2026-12-16 (user). Reason: the 11 s gap rests on two runs against two at load 9 to 10 beside the runner's builds, noise larger than the gap; what the preload adds that its own timer misses is small, since a bare `node -e 0` with it loaded in `NODE_OPTIONS` took about 4 to 7 ms more a process, under 1 s with its own 0.3 s over a full run's 85 processes. Written by follow-ups refill `follow-ups-refill-2026-12-16` from a follow-up of `lean-tests-process-counts`. The rest of this file is as the idea stood.

**Related:** [testing.md, processes](../../meta/testing.md#test-cost); code `scripts/test.mjs` (`processEnv`, `recordProcesses`), `scripts/lib/test-processes.ts`, `scripts/lib/test-processes-preload.cjs`.

## Problem

A full `npm test` loads a preload into every test process to count the processes each test file starts (`processEnv` in `scripts/test.mjs` adds it to `NODE_OPTIONS`). The preload's own work measured about 0.3 s of CPU over a full run. Yet four alternating full runs, made beside the runner's builds, put the runs with it at about 11 s more CPU (4.5%) and 5 s more on the slowest shard than the runs without it. Either the gap is noise from the busy machine, or the preload costs something its own timer does not see (its load in every child process, the log writes, the `--require` in `NODE_OPTIONS` reaching processes that do not need it). Every full run, and so every phase's verify, pays it if it holds.

## Sketch

1. Measure on a quiet machine (no runner, no other checkout's heavy run): eight full `npm test --no-cache` runs, alternating with and without the preload (a temporary switch in `processEnv`), and compare total CPU (`/usr/bin/time` or the shards' `resourceUsage`) and the slowest shard's wall time.
2. If the gap holds, profile one shard both ways (`--cpu-prof` in a child of the shard) to find where it goes: the preload's `require` in each child, the per-spawn log append, or something the hooks wrap.
3. Then either trim what costs (load the counter lazily, batch the log writes) or count processes only on runs that check them (a `--budgets` run, or once a day), which is the decision below.

## Open questions

1. **Does the gap hold on a quiet machine?** No basis to guess: the 4-run sample was taken beside the runner's builds, which vary more than 4.5%.
2. **If it holds and cannot be trimmed, does every full run still count processes?** Options: (a) keep counting on every full run, (b) count only on `--budgets` runs and the full verify of a story that adds a spawn, (c) count only in the nightly or baseline run. **Recommendation:** (a) unless the cost is above about 3% after trimming, since a count is exact on every run and a rise caught late costs a bisect. Confidence: low.
