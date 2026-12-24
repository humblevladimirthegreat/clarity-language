PARKED

- Incidents: fixed closed files `src/grammar/summary-homes.ts` and `scripts/grammar-sets.ts` (a data cue now prints its word with its one role letter, `wubam`; advice that opens in italics gets its capital). `src/forms/map.ts` did not know a member's `cue`, which phase 1 had added; fixed. One small commit failed `lint:fallbacks`; the next two commits fixed it. No leaves were started.
- Checks: `verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 201s)`, before the handoff commit; `engine-diff -- --diff` gave 0 differences.
- Inefficient: one scoped verify (281 s) ran on a failing test, because a pipe to `tail` hid the exit code.
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **Review of the summary sentences the data homes replace.** 353 agent-summary sentences wait to be replaced by text rendered from the data. The full list, old beside new, is `tmp/out/summary-homes-review.md` in the run worktree (`npm run grammar-rows -- --homes` writes it again). Agent summaries are read by agents, not learners. By kind:
   - Readings (146): moved word for word.
   - Advice (140): 14 the same, 126 reworded into *when → form* lines, such as "One of the ten fits → the pair; unsure → leave the pair out."
   - Cues (46): 18 the same, 28 reworded. Seven sections lose their "same root as …" cue and get the mnemonic from the data instead, for example `relations.md#exchange`: "same root as `ehal` *currency exchange*" becomes "`eham` = currency arrows swap one for another; in-exchange-for is the other side of the swap in /b/".
   - Contrasts (1): `number-roles.md#number-as-degree` takes the near miss of the row that rejects a factor there.
   - Pointers (20): dropped. Most only name a table; `numeric-derivation.md#numeric-derivation` also lists which bodies have a table of their own.

   Two things the story did not say: the reading sentences are kept out of the translation prompt, though they sit in the row's reader note; and the flashcard mnemonics of `ewem` and `ewel` (*like*, *like nothing else*) now have one wording each, where they had several.
   - (a) Accept the report: every sentence is replaced as listed.
   - (b) Keep some: name the sentences (by section) that keep their owned text; the rest are replaced.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The choices and readings all carry over and the page lints pass on the result. The main loss is the "same root as" wording of some cues, and the mnemonic that takes its place tells the same picture.
