---
{
  "status": "done",
  "epic": "optimization.md",
  "priority": 6,
  "after": [
    "engine-diff-reuse-plan-only"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Give the conductor a tool to block until the background harness diff ends, so it stops waiting on a `tail -f … | grep -m1` that runs to the Bash timeout. Labeled `review`: kind `other`, and it touches `.claude/agents/conductor.md` and maybe a deny hook. The retro's own sketch (a log loop) would contradict a rule the user set (`.claude/agents/conductor.md` line 40: *Never wait on any background run with a loop*), so this story takes a tool in its place.

**The change.**

- `npm run engine-diff -- --wait` (and the same on `sweep`, if its background form is used): it blocks until a running `--diff` ends, then prints that run's exit line; with no run in progress it returns at once. The running `--diff` takes a lock or pid file for it. The precedent is `npm run english-helper-recall -- --wait` (`scripts/english-helper-recall.ts` line 11), which takes a shared lock.
- `.claude/agents/conductor.md` line 40 names `--wait` as the way to block on the background harness diff.
- Optional: a second pattern in `scripts/hooks/guard-wait-loop.mjs` that denies `tail -f|-F|--follow … | grep -m|-q`, with the transcript's exact command as a case in `scripts/hooks/guard-wait-loop.test.ts`; its reason names `--wait`.

**Evidence.** `tips-from_grammar-tables-close.md` (under `docs/backlog/ideas/optimization/`; finding line 12, sketch 1 lines 16-21, open question line 25): P1's `timeout 1200 tail -n +1 -f tmp/logs/p1-engine-diff.out | grep -m1 'engine-diff exit'` ran to the 600 s Bash cap, **10.2 critical-path minutes**, the whole of P1's tail. Seen once; the ledger **Runs:** line commit `7aedbd4e` added for `grammar-tables-close` records it as the run's one call that ran to its timeout. Still open: `scripts/hooks/guard-wait-loop.mjs` (lines 20-26) denies only `pgrep -f` inside a loop or `-c` shell, and neither `conductor.md` nor `docs/meta/procedures/conducting.md` names `tail -f`.

**Files:** `scripts/engine-diff.ts` (the lock and `--wait`), `scripts/engine-diff.test.ts`, `.claude/agents/conductor.md`; optionally `scripts/hooks/guard-wait-loop.mjs` and `scripts/hooks/guard-wait-loop.test.ts`. It runs after `engine-diff-reuse-plan-only`, which changes the same two scripts and rewrites the same start-of-phase sentence on `conductor.md` line 40. Read the line numbers above from the code as that story left it, and extend its sentence rather than replace it.

**Open decisions:**

1. **Tool or loop:** `--wait` on the script (recommended by S5), or allow an `until grep -q` loop on a log (the retro's sketch: narrow line 40's loop rule to `pgrep -f`).

   **User decision (2026-12-07):** `--wait` on the script.

2. **The hook:** add the `tail -f` deny pattern or not. OPT-004, an earlier wider pattern on this hook, was reverted.

   **User decision (2026-12-07):** no `tail -f` deny pattern; `--wait` and the conductor sentence carry the fix.

**Definition of Done:** `npm test -- scripts/engine-diff.test.ts` passes with cases for `--wait` with no run (returns at once) and with a run in progress; `npm test -- scripts/hooks/guard-wait-loop.test.ts` if the pattern is added; the script's `--diff` and `--save` output is unchanged; `npm run verify -- --changed` passes with no new errors.
