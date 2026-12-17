# Handoff: prose-in-step-judge-beginner

**Status:** IN PROGRESS, 2026-12-17, phase 4 done (C15 partway: five differences settled, three leaves merged, generators run, full `verify` PASS); phase 5 runs the rest of C15, then C16.

The story judges every agent summary sentence on the Beginner stage pages, as `prose-in-step.md#summary-verdicts` designs it. Phases 1 to 3 built the writer and judged all 40 stage pages; phase 4 settled five of the differences the judging leaves found. Left: the remaining differences (C15) and the closing checks and counts (C16).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every Beginner page on a judged list for summaries | C4a, C4b, C9b, C10b | holds |
| D2 | `grammar-rows` reports no Beginner summary sentence without a verdict | C13 | holds |
| D3 | Each noise entry gives its clause, each pending entry what differs | C4a, C4b, C9b, C10b | holds |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C13, C15 | holds for the judged and settled sentences; C15 turns each further settled pending entry into a cite |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C4a | holds |
| D6 | Each section whose rows changed has its stamp confirmed | C14, C15 | holds through phase 4; C15 confirms what it changes |
| D7 | The phase report gives the band's counts, the pending entries added and the rule of each settled difference | C16 | open |
| D8 | `engine-diff --diff` shows only the settled differences | C15, C16 | holds now: 8 solve outputs, all prescription sentences of C15s; recheck after C15 |
| D9 | `verify --changed` passes | C16 | holds at phase 4's end (full `verify` PASS); recheck after C15 |
| D10 | `npm run build` is clean | C16 | open (the full `verify` builds; C16 runs it) |

## Done items that hold

- D1: `npm run grammar-rows -- --summaries beginner`: 41 pages, 40 judged; the one not judged is `review.md`, a level review with no agent summaries.
- D2: the same run at phase 4's end, 973 sentences, 0 with no verdict.
- D3: every entry carries its clause; `grammar-rows --check` 0 findings (phase 3; phase 4's rows checked per file).
- D4: `grammar-rows --check` 0 findings (phase 3); phase 4's settled sentences are cites on rows with witnesses.
- D5: `npm run -s lint:agent-summaries` OK (phase 4).
- D6: `grammar-rows --render` lists no stale stamp after phase 4's confirms and generators.
- D8: `engine-diff --diff` at phase 4's end, record from `7b80f002` (the fork from `main`): 8 differences, all `solve: output changed` on prescription sentences (`zazozon vezuyol thawethem blwuzor.` and the like), C15s's settled change.
- D9: the full `npm run verify` PASS, 0 new, at phase 4's end.

## Closed files

- `src/grammar/add-verdicts.ts`
- `src/grammar/add-verdicts.test.ts`
- `src/grammar/mark-teaching.ts`
- `src/lint/grammar-literals.ts`
- `scripts/grammar-rows.ts`
- `docs/meta/grammar-tables.md`
- `src/grammar/speech/turns.ts`
- `docs/grammar/beginner/speech-moves.md`
- `src/grammar/plurality.ts`
- `src/grammar/joins/lists.ts`
- `src/grammar/joins/clauses.ts`
- `src/interpret/equal.ts`
- `src/interpret/equal.test.ts`
- `src/interpret/read.test.ts`
- `src/grammar/sakes/stances.ts`
- `src/interpret/solve-fns.ts`
- `src/interpret/solve-fns.test.ts`
- `src/interpret/translate-sake.test.ts`
- `src/grammar/numbers/core.ts`
- `src/parse/enforce-word.ts`
- `docs/meta/design-decisions.md`
- `docs/grammar/beginner/digit-strings.md`

## Clusters left

In order. Each difference is written up in `docs/plans/run-state/prose-in-step-judge-beginner/judge/<ID>/differences.md` (quote, forms checked, engine now, change); settle it per `grammar-tables.md#settling` and `#changing`, remove its `pending` entry, cite the row in its place, confirm the stamps. C15a, C15b and C15c share no file and may run as leaves at once; C15d shares the reader with nothing else left once C15c's files are kept out of it, so it waits for C15c.

- **C15a, page side.** C4b `causation.md#if` (rule 1, page side: `overlay.ohem.th` gains `thohem blerulal zazozon vowurol.` as an `accept` witness; summary and prose say the outcome-first order is the usual one and a pair with a `bl-` noun may also come first, only `blarl` staying last; a review-later decision, its own commit and ledger line). C11a item 1 `social-ties.md#genitive` (rule 2: `hookJob.genitive` gains the accept witness `zazozon devemul om blalazun vayebel.`; the page and summary say what the form means rather than that it is no sentence). Files: `docs/grammar/beginner/causation.md`, `src/grammar/causation/core.ts`, `docs/grammar/beginner/social-ties.md`, `src/grammar/relations/core.ts`, `docs/backlog/agent-decisions.tsv`. D4, D6.
- **C15b, the unspecified-member scope.** C7's finding: the `joins.md#everything-ua` table (line 662, *A join with ending `-r` ... Yes*) and the summary say any `-r` join brings in a new member, but only `a` joins (`dar`, `zarx`) get `slot:newMember`; `der`, `dor`, `dur` do not. Rule 6: the scope stage gives every one-vowel `-r` join the key, unless a page says otherwise. Files: `src/parse/scope.ts`, `src/grammar/joins/universals.ts`, `docs/grammar/beginner/joins.md` (stamp lines only). D6, D8.
- **C15c, spans.** C8a's seven items on `spans.md`: 1 a one-word `d@[onuren]` (rule 1 page side, review later, medium); 2 `@~` order (rule 1 page side and a `same` pair on `span.mark.~`, review later, medium); 3 which bracket (rule 2, the page says what each bracket does, autonomous); 4 a bare cite claims the exact words (rule 6, a `reads` or `solve` statement on `sentence.npPackage.WritingSpan`); 5 to 7 what a `th(…)`, `h(…)`, `g(…)` and `w(…)` aside comments on (rule 6, the reader attaches each so, with `differ` pairs). Files: `docs/grammar/beginner/spans.md`, `src/grammar/spans/core.ts`, `src/grammar/spans/words.ts`, `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/interpret/translate-aside.ts`, `docs/backlog/agent-decisions.tsv` (C15a's ledger lines first: run C15c's decisions after C15a's merge, or add the lines in one commit after both). D4, D6, D8.
- **C15d, reader links.** C9a `here-there.md#deixis` (rule 6, `bluwen` after `darl` names the reporter, inside a cite span the quoted person) and C12 `thanks-and-sorry.md#saying-thanks` / `#saying-sorry` (rule 6, whose stake a lone sake word is about). Settled choices under **Decisions settled** 6 and 7. Files: `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/types.ts`, `src/interpret/classes.ts`, `src/interpret/translate.ts`, `src/interpret/translate-sake.ts`, `src/mind-map/links.ts`, `src/realize/link-remade.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/sakes/core.ts`, the hooks grammar file holding C9a's pending entry, the feelings grammar file holding C12's four pending entries. D4, D6, D8.
- **C16, closing.** `npm run engine-diff -- --diff` (only C15's settled changes), the full `verify`, `npm run build`, and for the report the band's counts from `npm run grammar-rows -- --summaries beginner`, the pending entries from each `judge/<ID>/pending.md` plus those this story leaves pending, and the rule of each difference settled. D7, D8, D9, D10.

## Open files

None partway. Every phase-4 change is committed.

## Facts

- **State at phase 4's end:** full `verify` PASS, 0 new; `round-trip --lower` nothing to lower; `grammar-rows --summaries beginner` 973 sentences, 662 backed, 260 noise, 51 pending, 0 with no verdict.
- **Settled in phase 4, for the report** (rule of each): C3a `speech-moves.md#vocative`, rule 8 (the prose and summary reworded: the call goes before the clause, so before a stance word, cited on `turnMidSentence`; the scope half stays pending on the `call` family's `orderCite`); C7 note, the `clause-sequence.md#clause-sequence` act-word prose sentence cited on `turnMidSentence` (the engine already followed it); C5b `plurality.md#associative`, rule 6 (`word.plural.z`: a `-x` pointer over a joined list gets `group: "list"` beside `plural: "x"`, in `pronoun()` of `read-terms.ts`); C7 `joins.md#unspecified-member-r-phrase`, rule 5 (`sentence.gCoordPart.gJoinClose` `same` pair; `closedAdjectiveRow` in `equal.ts` compares a closed plain `gal` adjective list as the separate adjectives, `gam` still differs); C8b `ought-for-a-sake.md` and `for-a-sake.md#whose-stake`, rule 6 with rule 7's encoding (`sake.stance.e` `solve: prescriptionRow`, translation row 77 in `translate-sake.ts`, `holds(sake(T, Who, S, e, E))` with `Who` the `bl-` party else the speaker; 4 pending entries became cites); C10a `digit-strings.md#time`, rule 1 engine side (closed row `number.reserved.dateFields`, rejection `dateFields`, four or more groups after `_#`, run in `enforce-word.ts` after `number.reserved.dateSpecial`; design decision D-101).
- **The C9a attempt** (C15r, backed out): a new link kind `speaker`, key `slot:speaker`, on the row reading `uwen` (`src/grammar/pronouns/resume.ts`): no `to` outside a quote, inside a cite span `to` the reading that tells the quote; it also needed the kind registered in `src/interpret/classes.ts`, `src/mind-map/links.ts` and `src/realize/link-remade.ts`. With no `translate.ts` handling it, 62 solve outputs went `left t:0.0 unused slot:speaker`. The backed-out files are in `tmp/scratch/c15r-aside/` of this checkout (untracked; a guide, not a source).
- **The C12 gap** (C15s): the reader gives a lone sake word (`thawetham.`, `thawethum blawan.`) no link to the turn it answers, unlike the `edge:polar` link `prevTo` sets in `read.ts` (near line 909), so the solver has no event `T`.
- **Hand-back files:** `docs/plans/run-state/prose-in-step-judge-beginner/judge/<ID>/` holds each judging leaf's `pending.md` and `differences.md`. Every `c13.tsv` and `c13-hand.md` is applied: running one again writes its cites twice.
- **A new cite on an `allowed` construction row** under an anchor none of its quoted cites names needs a teaching witness of the row in that section, or a `noTeaching` reason keyed by the anchor (`grammar-tables.md#teaching-witnesses`).
- **After a row change:** `npm run grammar-rows -- --render` writes the stale list to `tmp/logs/grammar-rows-stamps.txt`, each with its `confirm:` line; `--confirm` takes several `PAGE#ID` in one call; a leaf may confirm its own sections. The merge's `--generate` runs `grammar-sets`, `grammar-rows --render`, `unassigned-rows`, `page-readers`, `cheat-sheet-blocks` and `realizer-tables`, each committed alone; a new rejection id leaves `ids.generated.ts` stale (tsc red) until `grammar-sets --write`.
- **The engine-diff record** is of the fork from `main` (`7b80f002` now); a leaf that thinks it stale must not re-save it in the parent. Two phase-4 leaves re-saved theirs in their own worktrees.
- **Counts by judging leaf** (backed, noise, pending, cut): C1 24, 44, 14, 0; C2 53, 15, 0, 2; C3a 46, 6, 2, 0; C3b 34, 2, 0, 0; C4a 22, 8, 0, 1; C4b 16, 7, 4, 0; C5a 42, 15, 1, 0; C5b 49, 5, 1, 1; C6a 38, 10, 2, 1; C6b 15, 22, 1, 1; C7 49, 20, 3, 0; C8a 27, 6, 9, 0; C8b 28, 9, 1, 1; C9a 50, 24, 1, 1; C9b 22, 5, 4, 0; C10a 21, 11, 2, 0; C10b 10, 6, 0, 0; C11a 38, 13, 2, 1; C11b 31, 8, 2, 0; C12 42, 24, 7, 0. C16 reports the band's totals from `grammar-rows --summaries beginner`, not this sum.
- **Pending entries no settling rule covers, for the report's list:** C4b's `fault.md#fault` (MAY right before `thahul` covers the whole claim; the solver, by ruling R4b-5 on the `stance.may` over `hinge.because` pair in `src/grammar/knowing/may.ts`, hedges only the cause link; the page disagrees with a ruling, so it is the user's); C11a item 2 (Decisions settled 8).
- **Leaves cost** 79k to 187k tokens and 11 to 29 minutes each in phase 4; the leaf cap is 8.

## Decisions settled

1. **Which file judges `phonology.md`'s summaries.** `src/grammar/endings.ts`, which judges the next page. Class: autonomous (code shape).
2. **A bulk writer rather than hand edits.** A `grammar-rows` flag with a test, since the Intermediate and Advanced stories need it too. Class: autonomous (code shape).
3. **A sentence on how a form sounds or sings.** Noise, with the clause *a rule of sound: the parser reads written forms, so no written form is ruled out*; where the rule also fixes a written form, a row backs that part, or it is pending. Class: review later (ledger line `prose-in-step-judge-beginner-1`, its own commit).
4. **Leaves by grammar family.** The judging clusters were split into narrower leaves by family, since their sizes passed 100k. Class: autonomous (code shape).
5. **The call and the stance word (C3a).** The row keeps `turnMidSentence` and `#vocative` is reworded (rule 8), since `#turn-y` puts every `/y/` word before the body and the parser rejects `thomam yalazun zawan vowurol.`. Class: autonomous (pages and tools in line).
6. **C9a's solver side.** Option (a) of C15r: the reader's `speaker` link, and `translate.ts` uses it, taking the quote's teller as the speaker inside a quote, so no solve output is left over the new key; a value on the speaker term instead would leave the speaker unresolved for the solver. Class: autonomous (following the grammar: here-there.md#deixis teaches the reading).
7. **C12's event.** Option (a) of C15s: the reader links a claimless sake frame to the previous reading as it does for polar words, and rows 48 and 58 write `sake(T_prev, Who, S, V, E)`; a sakes/core.ts row states the `party` reading with its `classKey`. Class: autonomous (following the grammar: thanks-and-sorry.md teaches whose sake is met).
8. **C11a item 2, a tie word after a joined subject, stays pending.** Rule 6 covers the reading, but the engine cannot tell a tie root (`gamayam`) from a plain adjective (`gamahum`) without a lexicon marker no field holds, and choosing that data format is beyond this story; the entry stays pending and goes on the report's list. Class: autonomous (deferral, no form or reading changed).
