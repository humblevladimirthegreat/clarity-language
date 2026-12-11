# Tips from follow-ups-refill-2026-12-11

**Status:** IDEA, 2026-12-11, retro of `follow-ups-refill-2026-12-11.md` (one phase, $10.74, 19 min).

**Related:** `scripts/backlog.ts`, `scripts/lib/backlog-standing.ts`, [backlog.md](../../../meta/procedures/backlog.md#follow-ups)

## Problem

### 1. The writers spent their greps showing that stale items were stale (about 190k weighted tokens)

`docs/backlog/follow-ups.md` held 184 items. The five area writers dropped 35 of them as already fixed, obsolete or covered: area 2 dropped 3, area 3 dropped 6, area 4 dropped 17 and area 5 dropped 9. Most of these can be recognised from the item's text and the tree:

- **Named files that are gone.** 8 items in area 4 named only `scripts/brief.ts`, `scripts/lib/brief-rules.ts`, `scripts/lib/brief-plan.ts` or `plan-check`, all deleted in 96898f8f6. Area 3 had 3 more about the gone planner and carryover. Each writer proved the deletion again: area 4 calls 19–21 (`git log --diff-filter=D`, `ls scripts | grep brief`, plus a full `npx tsc --noEmit` for a third item), and area 3's chains at calls 11–13 and 21–24 (about 45k).
- **Repeats.** 3 items said `scripts/run-queue.test.ts` was past the 1500-line ceiling, 2 named the same `scripts/test.mjs` shard count, and 2 named the same `view-spell.test.ts:113` failure. Each was checked again with `wc -l` or `git log` before the writer dropped it.
- **Fixed by a later story.** Area 4 calls 10–18 (about 90k including carry) traced `test.mjs`, `token-report-story.ts` and the session-cost `tsc` error back to the commits that fixed them.

Summed over the drop checks in the four areas, this is about 190k weighted tokens, of the phase's 3.43M. It should have cost about 60k. If each item that names only deleted files or repeats an earlier item had arrived marked, a writer would need one line to drop it, and the greps would go to the items still open. The phase report's *Inefficient* line names this cause. `follow-ups-prune` removes only items that a story already quotes, so it catches none of these.

## Sketch

### 1. `follow-ups-prune --stale`: list items that name only deleted paths, and repeated items

- `scripts/backlog.ts` and `scripts/lib/backlog-standing.ts`: add a `--stale` report mode to `follow-ups-prune`. It writes nothing, and the `--write` output that the runner reads stays the same. It prints one line for each `## Items` bullet whose repo paths in backticks are all untracked today, naming the commit that deleted each path (`git log --diff-filter=D -1 --format=%h -- <path>`). It also prints one line for each bullet that names the same path and line, or the same path and the same line-count claim, as an earlier bullet. Add a test in `scripts/backlog.test.ts` using a fixture item that names a deleted file.
- `docs/meta/procedures/backlog.md#follow-ups`, in the refill paragraph: one sentence saying that before the owner splits items into areas, it runs `npm run backlog -- follow-ups-prune --stale` and puts each listed item into its area file marked *likely obsolete (<commit>)* or *repeat of <item>*. The writer then drops the item after one check, without searching for the cause again.
- Confidence: **medium**. The deleted-path rule alone covers 11 of the 35 drops, and the repeat rule covers 4 more. Items fixed by a later story still need a writer's check.
- **Tier:** unattended
- **Probe:** `phase-owner: read docs/backlog/follow-ups.md` or `phase-owner: bash /follow-ups-prune/`

## Open questions

1. Should `--stale` remove the deleted-path items itself, inside the runner's `--write` pass? Options: (a) list them only, as sketched; (b) remove them during `--write`. Some items say that a file was deleted and that a page still cites it, so (b) would drop live items. **Recommendation:** (a), **high**.
2. Should the line-count rule also check claims like *X is N lines, past the ceiling* against today's `wc -l`? That would have caught the 3 `run-queue.test.ts` repeats even without the repeat rule. **Recommendation:** leave it out until a later refill drops more of these, **low**.

## Ledger watch

OPT-026: not exercised, a queue run with no runner transcript among the story's sessions
OPT-050: not exercised, 5 scoped `npm test | tail` runs (owner, writers 2 to 5), each passed on its first run, so no failure footer was read
OPT-051: not exercised, about 10 heredoc Bash calls by writers 2, 4 and 5, none timed out or moved to the background, 0 hook fires
OPT-057: helped, one phase owner landed the 1-point refill in one phase for $10.05 and 19 min (owner 9 min, then the slowest writer 10 min), against the planned run of `calculated-points.md` at $21.98 and 52 min; no handoff, 0 file-closure reads, peak context 107k with no threshold fire; the handoff check misreading the refill's DoD cost 5 owner calls (about 48k), not a fix session
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-058: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
