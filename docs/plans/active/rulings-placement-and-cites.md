**Status:** IN PROGRESS, 2026-12-21, phase 1 preflight
**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

- D1 (`npm run engine-diff -- --diff`): every cluster; checked at the phase's end.
- D2 (`npm run round-trip -- --check`): every cluster; checked at the phase's end.
- D3 (`zazozon guzemel ar.` parses as subject, predicate and hook; the two-sentence example resolves the hook to the house): C2, open.
- D4 (`--rejections` refuses the malformed close marks and an unmarked cite no Ageben, accepts `d[abezum#]` and `z[odoze]`): C3, open.
- D5 (`npm test`): every cluster; the phase's full verify.
- D6 (`npm run build`): every cluster; the phase's full verify.
- D7 (`npm run verify -- --changed`): every cluster.

The change's step 2 (hosted relations) is C1, step 3 (aside) and step 5 (cite) are C3, step 4 (point-back hook) is C2.

- C1 (change step 2): landable.
- C2 (D3, change step 4): landable.
- C3 (D4, change steps 3 and 5): landable.

Forecast: C1 ~25k, C2 ~25k, C3 ~37k by `outline --cluster`; the three share no file and run as leaves side by side, so phase 1 aims to land the story, within its `size` of 2.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1 (D1, D2, D5, D6, D7 in part), hosted `/h/` likeness and of-relations right before the verb: `docs/grammar/beginner/clause.md` (adverb sentence near 293, `#extra-nouns` rows 456-472), `docs/grammar/intermediate/of-relations.md` (29, 53-54, 133), `src/grammar/clause/core.ts` (`overlay.ewem.h`, near 282), `src/grammar/relations/of-and-locative.ts` (`overlay.obom.h`, near 47).
2. C2 (D3; D1, D2, D5, D6, D7 in part), point-back hook with no verb: `docs/grammar/intermediate/in-clause-hooks.md` (`#hook-resume`, near 290), `docs/grammar/intermediate/fill-ask-jobs.md` (`#short-replies`, only if a line says otherwise), `src/grammar/hooks/in-clause.ts` (`hookJob.resume`, 135-143), `src/parse/verbless.ts` (`verblessKind`, 200), `src/parse/enforce-structure.ts` (`shortReplyNoSentence`, 940), `src/realize/body-order.ts` (`PLACEMENT_FALLBACKS.resumes`, 91), their tests.
3. C3 (D4; D1, D2, D5, D6, D7 in part), aside place and a cite's inside: `docs/grammar/beginner/spans.md` (`#y-spans` summary near 219, `#asides-th` near 269), `docs/grammar/advanced/span-nesting.md` (`#close-forms-complete-editorial-close-all`), `src/grammar/spans/core.ts` (comment 218, `spanSlot.aside` 239-260, `closedSpanBracket` 398, `closeMarkOrder` 433), `src/parse/enforce.ts` (`enforceSpanClosers`, 108), `src/parse/parse-core.ts`, `src/interpret/read-terms.ts` (`quoteReadings` 171, `fragmentParts` 208) and its tests, `docs/meta/unassigned-reserved.md`, `docs/meta/design-decisions.md`.

## Open files

none

## Facts

- The four decisions are the user's, settled on 2026-12-20 in the story's **Decisions**; nothing is left open.
- Probe at preflight (`parse.mjs --rejections`): `zazozon guzemel ar.` and `zazozon gadamul guzemel er.` are refused `shortReplyNoSentence`; `zazozon vowurol al blohahal. zalazun guzemel ar.` reads `[z-Alazun | g-sleepy] | in.there` (a short reply); `zazozon ar guzemel.` reads `z-Azozon | in.there | g-sleepy`; `d[abezum##]`, `d[abezum#|#]`, `d[abe|zum]` and `d[tree]` parse as `d-CITE["…"]`; `d[tree#]`, `d[abezum#]`, `d[abez#]`, `z[odoze]`, `y[odoze]`, `y@[azozon alazun]` parse.
- A cite's inside is parsed in the reader, not the parser: `quoteReadings` (`src/interpret/read-terms.ts:171`) runs `tryParseWithTables(text, tables, { cite: true })` and falls back to `fragmentParts`, else logs `quoteParse` as unread.
- Approach check: preflight: kept, the four rulings are different work (two page lines with witness moves, a parser and realizer change, a new rejection), not one recipe.

## Decisions settled

none by an owner; the user settled decisions 1 to 4 on 2026-12-20.
