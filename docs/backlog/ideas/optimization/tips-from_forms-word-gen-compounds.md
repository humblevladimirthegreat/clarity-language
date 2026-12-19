# Tips from forms-word-gen-compounds

**Status:** IDEA, 2026-12-19. Retro of the one-phase run of `forms-word-gen-compounds.md` (2.79M weighted, 31 min, $7.94). No finding reached 50k avoidable weighted tokens or 5 critical-path minutes. The work map's reads (about 45k of results, owner-only, cluster ratio 1.01) fed the edits of the one phase that did all the work. The two extra generator rounds (calls 103-110) were test-driven fixes to new code. The 3.4 min gap was the full verify itself (200 s). The one lookup chain over 50k is OPT-071's trigger, below.

## Sizes

- `forms-number-shapes`: 4 to 3. It is the same kind of work: shape rows become the generated word grammar, checked by a differential test. This story built the generator from scratch and still ran in one phase at size 3. The number body adds glyph tables, three named functions and the overlap check, so 3 and not the ratio's 2.
- `forms-word-gen-words`: left at 2. It is the same series, but it must add the five constructs the generator refuses, plus `of` checks for six functions (the follow-up item lists them), across 21 rules and the probes. This run filled one context to 277k after five context-threshold nudges, so the extra work makes one phase too tight.
- `forms-fragment-check`, `forms-fragment-hand-tags`: left alone. The work differs: they tag fragments on pages and do not generate grammar.
- No open story outside the epic does this kind of work.
