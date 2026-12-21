---
{
  "epic": "recall-check-in-runs.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "model": "opus",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "learner"
  ]
}
---
Refresh the English helper's recall baseline: `npm run english-helper-recall -- --check` fails on `main`, which hides a real regression and blocks turning the check back on in runs (`recall-check-back-on`). Moved from `engine-follow-ups-2026-12-14.md` (its Part 1) on 2026-12-14.

**Items:**

- 2026-12-12 (retro of `fail-loudly-find-realize.md`): `npm run english-helper-recall -- --check` fails on `main` with 5 metrics past tolerance: prompt chars median up about 24% on every set (doc 22356 to 27651, checkpoint 22243 to 27460, wild 22704 to 28393), *checkpoint construction recall page* 48.1 to 46.1, and *checkpoint verify precision* 91.6 to 90.9. The baseline in `src/generated/english-helper-baseline.json` dates from 2026-12-03 (`56042a4bc`), and the check has been paused in runs since 2026-12-07 (`recall-check-in-runs.md`). Find the commit that raised the prompt size, then fix it or rewrite the baseline with `-- --write-baseline` on `main`. Until then, every branch's check fails, and telling that apart from a regression takes a second run on `main`.

**State at the refill:** holds: the baseline's last commit is still `56042a4bc`. Since then, `src/english-helper/llm-prompt.ts` changed in three commits; `c1af0b1f8` (agent-summaries S5, 2026-12-07) added the *Section rules* section to the prompt, on by default (49 lines in `llm-prompt.ts`), which accounts for a rise of that size. The other two (`e9de06e6a`, `3790f3c3d`) changed what the helper rejects. The idea `helper-summaries-effect.md` keeps the section rules on by default.

**The change.**
1. On the run branch (it carries `main`), run `npm run english-helper-recall -- --check` and record the five failing metrics.
2. Confirm the prompt rise is `c1af0b1f8`'s: check out its parent and the commit itself in a temp worktree (`git worktree add`) and run the check in each; the prompt chars median rises by about 24% across it. That rise is intended (the section rules are on by default), so it is not a regression to fix.
3. For the two recall metrics (*checkpoint construction recall page*, *checkpoint verify precision*), read the sentences the check lists as moving them; when each is explained by an intended change since `56042a4bc` (the section rules crowding out examples, or a reader change), go on; when one shows a helper bug, fix it in `src/english-helper/` and rerun.
4. `npm run english-helper-recall -- --check --write-baseline`, and name in the handoff each metric that moved and the commit that moved it.

**Files:** `src/generated/english-helper-baseline.json`, and files under `src/english-helper/` only if step 3 finds a bug.

## Definition of Done

- `npm run english-helper-recall -- --check`
- `npm test -- src/english-helper/llm-prompt.test.ts`
- `npm run verify -- --changed`
