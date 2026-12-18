# Handoff: prose-in-step-judge-intermediate-1

**Status:** IN PROGRESS, 2026-12-18, phase 1 done (C1 to C10: every sentence judged, cites across clusters applied, stamps confirmed, blocks regenerated, full `verify` green); phase 2 takes C11.

The story judges every agent summary sentence on the 22 Intermediate stage pages of the units *Names and spelling* to *Lists of things* (490 sentences), as `prose-in-step.md#summary-verdicts` designs it. Phase 1 judged all 490 in eight leaves (C1 to C8), applied their cites and edits across clusters and judged `conversation-length.md` in a ninth (C9), then confirmed the 49 sections whose rows changed or whose summary was cut and ran the generators (C10). Left: the 20 differences the leaves found that a rule of settling covers (C11), and the closing checks (C12).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every page this part names is on a judged list for summaries | C1, C2, C3, C4, C5, C6, C7, C8, C9 | holds |
| D2 | `grammar-rows` reports no summary sentence without a verdict on these pages | C1, C2, C3, C4, C5, C6, C7, C8, C9 | holds |
| D3 | Each noise entry gives its clause, each pending entry what differs | C1, C2, C3, C4, C5, C6, C7, C8, C9 | holds |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C11 | open |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C1, C2, C3, C4, C5, C6, C7, C8, C9 | holds |
| D6 | Each section whose rows changed has its stamp confirmed | C10, C11 | open |
| D7 | The phase report gives the counts, the pending entries added and the rule of each settled difference | C12 | open |
| D8 | `engine-diff --diff` against the start record shows only the settled differences | C11, C12 | open |
| D9 | `verify --changed` passes | C11, C12 | open |
| D10 | `npm run build` is clean | C12 | open |

## Done items that hold

- D1: all 22 pages are on a `summaries.judged` list (phase 1, `grammar-rows --summaries` on the 22 pages: `0 with no verdict`).
- D2: `grammar-rows --summaries` on the 22 pages: 490 sentences, 364 backed, 85 noise, 41 pending, 0 with no verdict (phase 1, after C9).
- D3: every entry the leaves wrote carries its clause; `grammar-rows --check` 0 findings (phase 1).
- D5: two summaries cut (`more-turn-words.md#doubled-act`, `topic.md#topic-resets`); `lint:agent-summaries` passes; full `verify` PASS, 0 new (phase 1).

## Closed files

- `docs/plans/run-state/prose-in-step-judge-intermediate-1/judge-brief.md`

## Clusters left

In order.

- **C11, settled differences.** The 20 differences in `docs/plans/run-state/prose-in-step-judge-intermediate-1/judge/C<n>/differences.md` (C1 3, C2 4, C3 2, C5 2, C6 5, C8 1, C9 3; each with its anchor, quote, rule, checked forms, what the engine does now and the proposed change). Each settled one: the row, the page and the engine in one commit ([changing a family with rows](../../meta/grammar-tables.md#changing)), its pending entry removed (it becomes a cite), its section's stamp confirmed, then the generators. A page-side or new-reading choice is a review-later decision with its own commit and ledger line, as `prose-in-step-judge-beginner-2` to `-4` were; a difference that needs a reading no page states, or meets a blocking test, parks. The differences fall in file-disjoint families, so they suit leaves (the beginner story ran them as C15a to C15s): C1 (`endings.ts`: the `-rn` edge, capitals folded by `lowerNative`, a join on `-n` with no name reading), C2 (`predication/core.ts`, `plurality.ts`: a `hal` same pair, rule 5; `zayam`, `hewum` / `hewul`, who the `-x` associates are, rule 6), C3 (`speech/tone.ts`: a mark at the start covers the whole clause and does not give way to a later mark, rule 6), C5 (`dependents/hinges.ts`: the solver leaves `hahom` unread, rule 6; `dependents/linkers.ts`: `darl.` with a period right after it parses, rule 1, low confidence), C6 (`topic.ts`, `pronouns/resume.ts`: four under rule 6, and `hohahar`, a place on `/h/`, rule 1, the leaf recommending the reject side at medium), C8 (`joins/structure.ts`: `set-joins.md#named-phrase-n` has no row and `zobodel zubudal zan` no name reading, rule 6), C9 (`compounds.ts`: the departure, shared-limit and running-scale sentences of `conversation-length.md`, rule 6). Also in files the branch changes, fix when its leaf meets them: the stale prose pending entry in `src/grammar/speech/more-turns.ts` on "repeat only the opening act word" (`turnMidSentence` and `actStackThird` exist now); the prose pending entry in `src/grammar/topic.ts` on the aside sentence, which the `asideTopic` row now backs; the `thoher` prose cite on `resolve.content.bound`, whose witness the reader leaves unread. Files: the grammar files above, their pages, and the engine code each needs (`src/parse/`, `src/interpret/`, `src/realize/`). D4, D6, D8, D9.
- **C12, closing.** `npm run engine-diff -- --diff` (only C11's settled differences may show), the full `verify`, `npm run build`, and the counts for the report from `npm run grammar-rows -- --summaries` on the 22 pages, with every pending entry left (the `pending.md` files under the same `judge/` folder, less those C11 settled) and the rule of each settled difference. Delete the run-state folder `docs/plans/run-state/prose-in-step-judge-intermediate-1/` when the story lands. D7, D8, D9, D10.

## Open files

None. Every grammar file and page phase 1 edited is committed, with its stamps confirmed and its generated and read-by blocks written; C11 reopens only the rows its differences name.

## Facts

- The pages in reading order: phonotactics, letter-names, proper-names, place-name-roots, conversation-length, longer-chains, label-reach, more-turn-words, tone-marks, polar-inventory, fill-ask-roles, sentence-linkers, more-hinges, stand-in-vowels, topic, resume-sense, tag-pronouns, collectives, list-structure, rank-joins, set-joins, universals-domains (all `docs/grammar/intermediate/`). Name them with `.md` to `grammar-rows --summaries`.
- Judging files (`summaries.judged`): `endings.ts` phonotactics, letter-names, proper-names, place-name-roots; `compounds.ts` conversation-length; `clause/modifiers.ts` longer-chains; `predication/core.ts` label-reach; `speech/more-turns.ts`; `speech/tone.ts`; `questions/polar.ts`; `fill-ask.ts`; `dependents/linkers.ts`; `dependents/hinges.ts`; `dependents/stand-in-vowels.ts`; `topic.ts`; `pronouns/resume.ts`; `pronouns/tags.ts`; `plurality.ts` collectives; `joins/structure.ts` list-structure, rank-joins, set-joins; `joins/universals.ts` universals-domains.
- Counts by leaf (backed, noise, pending, cut), sentences: C1 35, 27, 9, 0 (4 pages; 11 pending entries, two on a clause of a backed sentence); C2 49, 6, 4, 0 (one more pending entry on a clause of a backed `label-reach.md#how-firmly-a-kind-holds` sentence); C3 27, 8, 5, 1; C4 40, 2, 0, 0; C5 44, 9, 11, 0; C6 48, 6, 6, 1; C7 63, 13, 0, 0; C8 53, 13, 3, 0; C9 (conversation-length) 5, 1, 3, 0. Backed counts include the cites across clusters. C12 reports the totals from `grammar-rows --summaries`, not this sum.
- The pending entries each leaf added are listed, one per line with what differs, in `judge/C<n>/pending.md` (C4 and C7 added none).
- Phase 1 changed no engine code: rows gained witnesses, teaching marks, `same` and `differ` pairs, `noTeaching` reasons and cites only, so `engine-diff --diff` should show nothing yet. The start record is on `47cc27948`, saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`). Round-trip ratchet: 2473, unchanged.
- After C10, `grammar-rows --render` shows no stale stamp; a `--confirm` on a section with no generated row block fails the whole call (`topic.md#topic-resets` did), so confirm only sections with a block.
- A sentence on how a form sounds is noise, a rule of sound, and a written-form part of it is backed or pending as any rule (agent decision `prose-in-step-judge-beginner-1`). A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 (`prose-in-step-judge-beginner-2` to `-4`, review later).
- Leaves cost 165k to 224k tokens and 13 to 23 minutes each; the leaf cap is 8; the run's context threshold is 200k.

## Decisions settled

1. **Which file judges `phonotactics.md` and `letter-names.md`.** No file's `prose.judged` lists them and no row cited them. `src/grammar/endings.ts`, which already judges `phonology.md`'s summaries and holds its word-edge rows, lists them in `summaries.judged`. Class: autonomous (code shape).
