# Tips from claims-match-sentences

**Status:** IDEA, 2026-12-25 (retro of `claims-match-sentences.md`).
**Related:** [grammar-tables.md](../../../meta/grammar-tables.md#claims-stamps), [conducting.md](../../../meta/procedures/conducting.md#quiet-verification)

Four phases, 15 `researcher` subagents: 11.4M weighted tokens, $37.31, 188 min of phases. The effort (`xhigh`) fitted: a claim narrower than its sentence passes every check, and the readers found five false sentences that way. "Avoidable" below is an estimate; the costs beside it are measured.

## Problem

Tokens:

1. **Readers of word groups searched the grammar for what each group means** (P3 agents *Compare word groups, first half* 404k, *second half* 537k, *Compare changed word groups* 434k; P4 *Compare 7 word groups* 514k): 1.89M weighted tokens, **about 1.1M avoidable** (medium confidence).
   - The seven agents that compared sentences alone from a prepared file cost 112k to 152k each, in 3 or 4 API calls. The four group readers made 12 or 13 API calls and peaked at 152k to 211k of context.
   - Their input gave each group's slot and a few sample words, not all its words, and no definition of its phrases. The P3 brief sent the reader to the page summaries, and one printed about 25 (`a0de58e9`, calls 4 to 13 and 26). The P4 reader grepped the pages for each phrase and spelled candidate words for the parser (`aec66b0e`, calls 4 to 36), and said its answers were inferred, since the file "does not give the full word lists".
   - With every word of a closed group and the defining summaries in the file, about 200k each would do.
2. **Four small reader rounds followed the planned one in P4** (calls 40, 55, 60 and 64: 235k, 136k, 267k and 31k): 669k, plus about 350k of owner turns at 235k to 265k of context (calls 55 to 66). **About 500k and 6 critical-path minutes avoidable** (medium confidence).
   - The same two groups, `closedRoot` and `fixedStance`, kept coming back. The owner listed what a group leaves out only after a reader asked (calls 52, 62 and 66).
   - The round for 2 sentences and 2 groups cost 267k: its brief did not forbid `src/`, so the reader read the group table, the claims and other scratch files, and wrote its own probe (`a92bfc0c`, calls 5, 8, 15, 17 and 18). A reader of the claims' code is also no longer the fresh reader the rule asks for.
   - One second round, sent once every difference was settled by a probe, should have cost about 150k.

## Sketch

2. **For findings 1 and 2, as a tool:** a mode of `scripts/grammar-rows.ts` (`--claims --brief DIR [PAGE#ID|group:ID…]`, in `scripts/lib/grammar-rows-claims.ts`) that writes the readers' input: numbered sentences with their readings, the groups as [*Who compares*](../../../meta/grammar-tables.md#claims-stamps) describes, and the key to the notation. P3 wrote this as a scratch script (`reader-input.ts`, calls 13 to 18) and P4 changed it four times. The four stories of `prose-claims.md` that write claims each ask for the same comparison, and scratch files don't outlive a worktree. (high confidence that it recurs, medium on the size)
   - **Tier:** needs-user: probably more than 80 lines, so outside the unattended size
   - **Probe:** `phase-owner: bash /grammar-rows -- --claims/`

## Open questions

1. **When should sketch 2 be built?** The sentence in *Who compares* (OPT-205) can reach the next claims story; the tool makes it hold without anyone remembering it. **Recommendation:** build it before `claims-beginner.md` starts, perhaps in `claims-not-follow.md`, which already changes `--claims` (medium confidence).
