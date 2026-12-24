# Handoff: form-guess-runs

**Status:** IN PROGRESS (2026-12-24), phase 1, parked: `shortlist` failed the story's rule, and the next step is the user's.

**Landable cut:** C1: D1, D5, D6 and D7 hold through it.

## Work map

- D1 (`shortlist` ran and decided whether the others do): C1, holds.
- D2 (`strong` and `possible` ran in full, or the story parked): C2 and C3, waits on the decision.
- D3 (`guess-results.md`): C4, the `shortlist` part written.
- D4 (`00-summary.md` opens with the new shortlist): C4, open.
- D5 (no paid call outside the **Paid runs** line): C1, holds so far.
- D6 (no grammar page, row or engine changed): C1, holds so far.
- D7 (`npm run verify -- --since origin/main` passes): C1, holds so far.

- C1 (D1, D5, D6, D7): landable.
- C2 (D2): not landable (its results not written up).
- C3 (D2): not landable (its results not written up).
- C4 (D3, D4): landable.

## Done items that hold

- D1: phase 1 ran `shortlist`; the weak ideas were guessed 3 of 9 times and the taught forms 5 of 25, so it failed and `strong` and `possible` did not run.
- D5: phase 1 made one paid run, `--set shortlist`.
- D6: phase 1 changed only files under `docs/backlog/`, this handoff and `NO_REPORT` in `scripts/lib/guess-test/items.ts`, which now lists `guess-results.md`.
- D7: phase 1's check passed.

## Closed files

none

## Clusters left

1. C2 (D2): `npm run guess-test -- --set strong --story form-guess-runs --over-cap`, when the decision allows it. No tracked file. Under option (a), first the new bar, in `scripts/lib/guess-test/sets.ts` and `scripts/lib/guess-test/taught.ts` with their tests and `docs/meta/procedures/fresh-reader.md`, then `--set shortlist` again.
2. C3 (D2): `npm run guess-test -- --set possible --story form-guess-runs --over-cap`, when the decision allows it. No tracked file.
3. C4 (D3, D4): `docs/backlog/ideas/unassigned-audit/guess-results.md` and `docs/backlog/ideas/unassigned-audit/00-summary.md`.

## Open files

- `docs/backlog/ideas/unassigned-audit/guess-results.md`: the results of `strong` and `possible` in *The runs* and *The ideas*, or, when neither runs, its opening paragraph and those two rows.

## Facts

- The replies and reports are in this worktree's `tmp/state/guess-test/` (gitignored): `replies.jsonl` (189 replies) and `shortlist.md`. A rerun of the same command pays only for replies it lacks. Never delete them, and never pass `--fresh`.
- `shortlist` was estimated at $83.13 and cost $58.72, of which the judge took $0.71. It moved the 7-day window from 30% to 32% (the account's other work included). The runner's ceiling is 75%.
- Dry-run estimates of 2026-12-24: `strong` $146.96 (322 asked, 35 not), `possible` $164.71 (383 asked, 50 not). Readers `claude-sonnet-5-5`, judge `claude-opus-5-5`.
- The judge got 0 of 24 known pairs wrong. Strong ideas were guessed 13 of 17 times.
- The prompts are not the cause of the failure, and the one rerun the story allows with changed prompts was not used. The stems of `gebem`, `haver`, `thagor`, `helam` and `wewom` appear nowhere in the summaries their readers were given (checked with `contextOf`), and none of the five was guessed.
- `pickItems` in `scripts/lib/guess-test/sets.ts` picks the taught forms with `spreadTaught(taught.filter(askable), count)`. `contextOf` in `ask.ts` gives a taught form the path up to its own section and an idea the whole path.
- Phase 1 took no start baseline. Option (a) edits code, so start one before its first edit.

## Decisions settled

- **An estimate over twice the story's (autonomous).** `shortlist` was estimated at $83 against the story's $35, so the story asks for the cause before the run. There are two, and neither is a fault in the batches. Taught forms can't share a call, since each one's summaries stop before its own section (`fresh-reader.md#guess-test`, **Cost**), so 26 of them take 156 of the 180 calls that carry summaries. And the estimator counts about 226,000 tokens for the whole path's summaries, where the story counted 140,000. The **Paid runs** line covers the set, so the run went ahead.
- **No rerun with changed prompts (autonomous).** The story allows one. The failure comes from which taught forms are asked and when, which no wording changes, so a rerun would have cost about as much again and said the same.

## Decisions for the user

1. **What to do now that the shortlist failed its check.** The story runs `strong` and `possible` only when the taught forms are guessed more often than the weak ideas. They were not: 5 of 25 taught forms (20%) against 3 of 9 weak ideas (33%). The fault is in the comparison. A taught form is asked just before the section that introduces it, so it often holds a stem or a rule its readers had no way to know, while an idea is made only of parts already taught. The judge is sound (none of 24 known pairs wrong), and strong ideas were guessed far more often than weak ones (13 of 17). Still, that second comparison was not the check set before the run, and its groups are small. The results are in `docs/backlog/ideas/unassigned-audit/guess-results.md`.
   - (a) Make the bar fair, then check again. This story changes the command so that `shortlist` compares the ideas only with taught forms made of parts that earlier sections teach, and runs it again. The replies on the ideas are recorded, so only the new taught forms are paid for: at most about $60 by the estimator. `strong` and `possible` run only when it passes the same rule.
   - (b) Run `strong` and `possible` now, with no taught bar. The estimates are $147 and $165; `shortlist` cost about 70% of its own. The ideas are then ranked only against each other.
   - (c) Stop here. The story lands with the results of `shortlist` alone, and the 705 other ideas stay untested.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (a). It costs about a fifth of the two larger sets, and it tells you what share of guesses is good for this language, which (b) never does. (b) is defensible, since strong and weak ideas already come apart. The rule for passing stays as written, so a second failure would end the paid runs.
