---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "forms-vowel-series-codes",
    "forms-composed-members",
    "forms-drill-moves-by-parts",
    "forms-drill-at-boundary"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Makes `npm run forms -- --drill --compare` pass when only the count of doc examples grew, so a story that changes no spelling no longer needs a second drill and a decision of its own to prove it.

It helps only if it lands before the open stories of `forms-from-rows.md` that ask for a passing compare: `forms-vowel-series-codes`, `forms-composed-members` and `forms-drill-moves-by-parts`.

**Ideas:**

- `drill-baseline-counts-corpus.md`, *The drill baseline fails on every doc example main gains*:

  > `npm run forms -- --drill --compare` fails on a set when any field of its saved result moved (`compareLines` in `src/forms/drill.ts` compares the two as JSON), and one field is `texts`, how many doc examples use the set. So the compare fails as soon as `main` gains an example, whatever the engines do, and a story whose Definition of Done asks for it to pass *with the baseline unchanged* cannot meet both halves. Three stories of the epic each proved at the fork from `main` that only the counts had moved, then saved them under a decision of their own:
  >
  > - `forms-spelling-code-types` (*decide the drill baseline's text counts*, 28 sets);
  > - `forms-words-as-parts` (the same, 13 sets);
  > - `forms-opaque-codes` (the same, 20 sets).
  >
  > Each proof costs a second drill of up to 8 minutes, and each decision waits for the user's review.

The same change is sketch 1 of `tips-from_forms-words-as-parts.md`, in more detail, and sketch 2 of `tips-from_forms-opaque-codes.md` points to both. This story closes all three.

**State at the refill (2026-12-22):** holds. `compareLines` (`src/forms/drill.ts:484-493`) compares each set's saved result as JSON, and the `--compare` branch of `scripts/forms.ts` (lines 301-308) exits 1 on any line it returns. A saved result (`SavedSet`, `drill.ts:476`) holds `verdict`, `texts`, `differ`, `madeOf` and `held`.

**Cases so far:** four saves of text counts alone, each a second drill of about 8 minutes; the last three were each logged as a flagged decision of the agent decisions ledger.

- `5c738097d` *drill-respelled-values-memo C1* (7 counts), which the idea leaves out
- `99324af92` *forms-spelling-code-types: decide the drill baseline's text counts* (28)
- `14d866ea4` *forms-words-as-parts: decide the drill baseline's text counts* (13)
- `415dea6c0` *forms-opaque-codes: decide the drill baseline's text counts* (20)

The retros put the cost at about 14 critical-path minutes and 150k weighted tokens for `forms-words-as-parts`, and 8 minutes and 220k for `forms-opaque-codes`.

**Cases still open:** the Definitions of Done of `forms-composed-members`, `forms-drill-moves-by-parts` and `forms-vowel-series-codes` each ask for a passing compare with a baseline that *changes only by the sets this story removes or adds*. `forms-drill-at-boundary` makes the merge run the compare less often, but it still fails on counts when it runs.

**Open stories it would trim:** those four lose a second drill and a decision each. None of them carries this change.

## Open decisions

1. **The general change, or a decision each time.** The compare fails whenever `main` gains an example that uses a set, whatever the engines do.
   - (a) The compare tells growth from a moved result: a set whose `texts` rose, with its verdict, `differ`, `madeOf` and `held` unchanged, is counted in one printed line and fails nothing. One phase, once.
   - (b) Carry on: each story proves with a drill at its fork that only counts moved, saves them, and logs a flagged decision for you to review. No phase of its own, but about a cluster in each of the three open stories.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). A text that is read wrongly still shows in `differ`, and all four saves so far were pure growth. The cost is that the saved counts lag until the next save, so a later fall that stays above the saved count goes unseen.

   **User decision (2026-12-23):** (a). A text that is read wrongly still shows in `differ`, and all four saves so far were pure growth. The cost is that the saved counts lag until the next save, so a later fall that stays above the saved count goes unseen.

2. **When the count falls.** The idea's sketch and the tips disagree. A respeller that stops moving a word would show only as fewer texts.
   - (a) Any fall fails.
   - (b) Only a fall to 0 fails, which already changes the verdict to `unused`.
   - (c) A fall fails unless the whole corpus fell by as many texts.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It keeps the one signal that growth cannot give, no fall has happened yet, and a story that removes examples can name them in its commit. (c) would pass a set that lost a text while an unrelated page lost another.

   **User decision (2026-12-23):** (a). It keeps the one signal that growth cannot give, no fall has happened yet, and a story that removes examples can name them in its commit. (c) would pass a set that lost a text while an unrelated page lost another.

3. **Growth that also covers a new member.** `madeOf` depends on the corpus too. Three sets are not fully covered today (`closed.linker` 8 of 9, `closed.polar` 18 of 19, `overlay.clauseHinge` 22 of 24), so a new example of an uncovered member changes `madeOf` and the members traded.
   - (a) It still fails: the drill now trades another set of members, which is a new result to look at.
   - (b) It passes when the coverage only rose.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It has not happened in the four saves, only three sets can cause it, and a member traded for the first time is what the drill exists to show.

   **User decision (2026-12-23):** (a). It has not happened in the four saves, only three sets can cause it, and a member traded for the first time is what the drill exists to show.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. `compareLines` (`src/forms/drill.ts:484`) returns the moved sets apart from the grown ones. A set has grown when its `texts` rose and the other four fields are equal. Every other difference is a move, a fall in `texts` included. Under 2 (b) or (c), and 3 (b), the test for a move changes as the option says.
3. The `--compare` branch of `scripts/forms.ts` (lines 301-308) prints each moved set as today and one line for the grown ones (`13 sets have more texts than the baseline, results unchanged`), and exits 1 only on a moved set. State the rule in the help of `--drill --compare` (line 59), the flag's own help (line 88) and the exit codes (line 96).
4. Extend the test *names each set whose saved result moved* (`src/forms/drill.test.ts:359-362`): a grown set, a set with fewer texts, a grown set with a new differing text, and a grown set whose `madeOf` changed.
5. Bring *The baseline* in `docs/meta/grammar-tables.md` (line 286) in line.
6. Strike sketch 1 of `tips-from_forms-words-as-parts.md` and sketch 2 of `tips-from_forms-opaque-codes.md`, and `git rm` a file left with no live sketch.

**Files:** `src/forms/drill.ts`, `src/forms/drill.test.ts`, `scripts/forms.ts`, `docs/meta/grammar-tables.md`, and the two tips files.

## Definition of Done

- `npm test -- src/forms/drill.test.ts`
- `npm run forms -- --drill --compare` exits 0 on this branch, with `src/forms/drill-baseline.json` unchanged
- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
