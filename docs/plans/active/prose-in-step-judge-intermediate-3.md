# Handoff: prose-in-step-judge-intermediate-3

**Status:** IN PROGRESS, 2026-12-18, phase 1 done (C1 to C10); phase 2 takes C11 and C12.

**Landable cut:** C10: D1, D2, D3, D5, D6, D9 and D11 hold through it.

Every agent summary sentence on the 21 pages has a verdict: `grammar-rows --summaries` gives 459 sentences, 329 backed, 91 noise, 39 pending, 0 with no verdict; the Intermediate band has 0 with no verdict (1,405 sentences). Phase 1's full `verify` passed (0 new). Left: three differences a rule of settling covers (C11), three small verdict fixes the leaves noticed in files the branch changes (C11), and the closing checks and counts (C12). Forecast: phase 2 ends the story.

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every page this part names is on a judged list for summaries | C1, C2, C3, C4, C5, C6, C7, C8 | holds |
| D2 | `grammar-rows` reports no summary sentence without a verdict on these pages | C1 to C9 | holds |
| D3 | Each noise entry gives its clause, each pending entry what differs | C1, C2, C3, C4, C5, C6, C7, C8 | holds |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C11 | open (the three differences) |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C1, C3 | holds |
| D6 | Each section whose rows changed has its stamp confirmed | C10, C11 | holds through C10; C11 confirms its own |
| D7 | The phase report gives the counts, the pending entries added and the rule of each settled difference | C12 | open |
| D8 | `engine-diff --diff` against the start record shows only the settled differences | C11, C12 | open |
| D9 | `verify --changed` passes | every cluster | holds through C10 |
| D10 | `npm run build` is clean | C12 | open (clean in phase 1's full verify; recheck after C11) |
| D11 | `grammar-rows` reports no summary sentence without a verdict on any Intermediate stage page | C1 to C9 | holds |

- C1 (D1, D2, D3, D5, D11): not landable (done; its cross cites came in C9 and its stamps in C10).
- C2 (D1, D2, D3, D11): not landable (done; as C1).
- C3 (D1, D2, D3, D5, D11): not landable (done; as C1).
- C4 (D1, D2, D3, D11): not landable (done; as C1).
- C5 (D1, D2, D3, D11): not landable (done; as C1).
- C6 (D1, D2, D3, D11): not landable (done; as C1).
- C7 (D1, D2, D3, D11): not landable (done; as C1).
- C8 (D1, D2, D3, D11): not landable (done; as C1).
- C9 (D2, D4, D11): not landable (done; its new witnesses broke stamps that C10 confirmed).
- C10 (D6, D9): done; landable.
- C11 (D4, D6, D8): landable after each settled difference's commit.
- C12 (D7, D8, D9, D10): landable.

## Done items that hold

- D1, D2, D11: `npm run grammar-rows -- --summaries intermediate` in phase 1 after C9: 0 with no verdict on the 61 pages, and each of the 21 pages judged.
- D3: the leaves' entries (C1 to C8), each noise with its clause and each pending with what differs.
- D5: three clauses cut (`in-clause-hooks.md#hook-resume`, `ranges.md#number-ranges`, `same-role-words.md#same-role-words`); `lint:agent-summaries` passed in phase 1's full verify.
- D6: C10 confirmed the 39 sections whose rows changed or whose summary was cut; the full verify found no stale stamp.
- D9: phase 1's full `verify`: PASS, 0 new.

## Closed files

- src/grammar/clause/modifiers.ts
- src/grammar/comparatives/arity.ts
- src/grammar/comparatives/core.ts
- src/grammar/compounds.ts
- src/grammar/dependents/linkers.ts
- src/grammar/dependents/stand-ins.ts
- src/grammar/feelings/core.ts
- src/grammar/fill-ask.ts
- src/grammar/hooks/discourse.ts
- src/grammar/intention/core.ts
- src/grammar/joins/clauses.ts
- src/grammar/joins/lists.ts
- src/grammar/joins/relations.ts
- src/grammar/joins/structure.ts
- src/grammar/joins/universals.ts
- src/grammar/knowing/core.ts
- src/grammar/numbers/core.ts
- src/grammar/numbers/exponents.ts
- src/grammar/numbers/measures.ts
- src/grammar/numbers/roles.ts
- src/grammar/predication/core.ts
- src/grammar/pronouns/pointers.ts
- src/grammar/questions/core.ts
- src/grammar/relations/core.ts
- src/grammar/relations/same-role.ts
- src/grammar/residue/core.ts
- src/grammar/restrictors/core.ts
- src/grammar/restrictors/occasions.ts
- src/grammar/roles/core.ts
- src/grammar/sakes/bars.ts
- src/grammar/spans/islands.ts
- src/grammar/speech/more-turns.ts
- src/grammar/speech/tone.ts
- src/grammar/speech/turns.ts
- src/grammar/topic.ts
- src/grammar/word-reach.ts
- docs/grammar/intermediate/in-clause-hooks.md
- docs/grammar/intermediate/discourse-hooks.md
- docs/grammar/intermediate/more-occasions.md
- docs/grammar/intermediate/ranges.md
- docs/grammar/intermediate/viewpoint.md
- docs/grammar/intermediate/role-parts.md
- docs/grammar/intermediate/compound-families.md
- docs/grammar/intermediate/of-relations.md
- docs/grammar/intermediate/same-role-words.md
- docs/grammar/intermediate/measures-and-percent.md
- docs/grammar/intermediate/comparative-arity.md
- docs/grammar/intermediate/bars.md
- docs/grammar/intermediate/vague-amounts.md
- docs/grammar/intermediate/residue-and-former.md
- docs/grammar/intermediate/dated-channel.md
- docs/grammar/intermediate/mirative.md
- docs/grammar/intermediate/notional.md
- docs/grammar/intermediate/want-and-decide.md
- docs/grammar/intermediate/word-reach.md

## Clusters left

- **C11, settled differences and small verdict fixes.** Settle each difference by `grammar-tables.md#settling` and `#changing` (the row, the page and the engine in one commit each, its pending entry removed, its stamp confirmed), sorting each into its class first (`conducting.md#decision-classes`; part 2 landed its settlings as review-later agent decisions, *(agent, medium)*). The full write-ups, with forms and tests, are `docs/plans/run-state/prose-in-step-judge-intermediate-3/judge/C3/differences.md` and `.../judge/C6/differences.md`. D4, D6, D8.
  - **C11a, source before goal** (`locative-relations.md#locative-relations`, rule 1): `zazozon oel bledavol vowurol ul blezahol.` parses and reads as two place extras; no row rejects it. Leaf recommends the page side (medium): the page's *write the source before the goal* becomes the usual order, `sentence.hookUnit.ExtraNoun` gains the goal-first accept witness and a cite of the reworded sentence; no engine change. Files: `src/grammar/hooks/core.ts` (row at line 194), `src/grammar/relations/of-and-locative.ts` (pending entry, line 206), `docs/grammar/intermediate/locative-relations.md`.
  - **C11b, a hook on a noun** (`locative-relations.md#locative-relations`, rule 6): the summary says `zagayul al blabahal vehohel.` is *the guard in a bank* (the hook describes the noun); the reader makes it a clause extra (a hook describes a noun only right after a `/b/` landmark or recipient, the rule `sentence.hookUnit.ExtraNoun` cites at `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`). The leaf says `hooks.md`'s host rule says *right after a noun it describes that noun*, and the engine side moves every pre-verb extra-noun hook after a subject; it recommends asking the user, leaning to the page side (low). Settle which page owns the rule first: when `hooks.md` or `extra-noun-hooks.md` states it one way, the other side is *Stated by an owner* (autonomous); when they disagree, it is the user's (park with it). Files: as C11a, plus the reader when the engine changes. Pending entry: `relations/of-and-locative.ts` line 207.
  - **C11c, MAY right before `thezem`** (`contrary-to.md#contrary-to-holder`, rule 6): the page teaches that MAY right before `thezem` hedges only the expectation, as a holder there does; the reader reads it as MAY anywhere, and the solver leaves it unsolved (solver row 21 in `src/grammar/dependents/hinges.ts`, near line 73). Leaf recommends the engine side (medium): a `stance.may` × `hinge.although` pair exception beside the holder one in `src/grammar/knowing/holder.ts` (line 25 comment, witness line 99), the reader marking `reach: "expectation"` as `copyScope` does for a holder, the solver rule `holds(may(although(Cond, Out))) :- on(Id).` with `holds(Out)` and `holds(Cond)` kept, and the realizer keeping MAY right before `thezem` (`placeStanceWords`). Tests that move: `src/interpret/translate-although.test.ts:55`, `src/round-trip/round-trip.test.ts:239`. Then the summary's pending entry (`src/grammar/residue/contrary.ts` line 365) and the prose noise entry (line 316) become a cite.
  - **C11d, small verdict fixes the leaves noticed** (each in a file the branch changes, `<id> follow-up: …`): the prose noise entry *In Ageben, C never applies to B alone* (`src/grammar/hooks/in-clause.ts` line 453) could become a cite, since a `same` pair now proves it (leaf C1); the two prose pending entries on `role-parts.md#reach` (`src/grammar/roles/parts.ts` lines 308-309) look backable: `word.xFamily.role` rejects `zwzeduyol`, and `role.scope.a` (`src/grammar/predication/reach.ts` line 191) would take the cite (leaf C4). Optional: drop any that needs more than a cite and a witness.
- **C12, closing.** `npm run engine-diff -- --diff` (only C11's changes may show), the full `verify`, `npm run build`, then the counts for the report from `npm run grammar-rows -- --summaries` on the 21 pages and on `intermediate`, the pending entries added (the leaves' lists are `docs/plans/run-state/prose-in-step-judge-intermediate-3/judge/C*/pending.md`, 45 lines; drop those C11 settled), and the rule of each settled difference. D7, D8, D9, D10.

## Open files

None.

## Facts

- The pages in reading order: in-clause-hooks, discourse-hooks, more-occasions, ranges, locative-relations, viewpoint, role-parts, compound-families, of-relations, same-role-words, measures-and-percent, comparative-arity, bars, vague-amounts, contrary-to, residue-and-former, dated-channel, mirative, notional, want-and-decide, word-reach (all `docs/grammar/intermediate/`).
- Per-leaf counts (backed / noise / pending): C1 in-clause-hooks, ranges, compound-families 47 / 6 / 4; C2 discourse-hooks, more-occasions 43 / 8 / 2; C3 locative-relations, of-relations, same-role-words 47 / 13 / 2; C4 viewpoint, role-parts 37 / 19 / 0; C5 comparative-arity, bars, vague-amounts 55 / 16 / 0; C6 contrary-to, residue-and-former, mirative, notional 43 / 8 / 1; C7 dated-channel, want-and-decide 29 / 8 / 0; C8 measures-and-percent, word-reach 28 / 13 / 30 (word-reach's 27 pending are scale sentences whose rule lives only in a family trait, a boundary cell or reader code: a family row's cite backs no sentence). Phase 1's totals: 329 backed, 91 noise, 39 pending.
- The leaves' hand-back files (cross cites, cross-hand edits, sections confirmed, pending lists, differences) are committed under `docs/plans/run-state/prose-in-step-judge-intermediate-3/judge/C1/` to `C8/`.
- A closed page's generated row blocks and stamp lines may still be rewritten by `grammar-rows --render --write` and `--confirm` when a C11 row change shows there; that is no reopening.
- A `--confirm` on a section with no generated row block fails the whole call: confirm only sections with a block (`grammar-rows --render` lists the stale ones in `tmp/logs/grammar-rows-stamps.txt`).
- A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 in the earlier judging stories (`prose-in-step-judge-beginner-2` to `-4`, review later).
- Settling leaves that add translation-table rows at once take provisional numbers, and the owner numbers them once at the merge (`solve-fns.test.ts` wants rows 1 to N with none missing); renumber every `fromRow(ctx, N, …)` in code too, not only comments. A new predicate id goes in `PREDICATE_FNS`.
- The start record for `engine-diff --diff` was saved by phase 1's baseline (`verify --baseline --reuse --snapshot --harness`, on `c34bbe998`). Phase 1 changed no engine code, only rows' witnesses, pairs, cites and verdicts.
- Round-trip after C10: 2475 → 2475.

## Decisions settled

None yet.
