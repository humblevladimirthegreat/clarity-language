# Handoff: prose-in-step-judge-beginner

**Status:** IN PROGRESS, 2026-12-17, phase 3 done (the last four leaves judged and merged, then C13 and C14 for them); phase 4 runs C15 and C16.

The story judges every agent summary sentence on the Beginner stage pages, as `prose-in-step.md#summary-verdicts` designs it. Phase 1 built the writer (C0). Phases 2 and 3 judged all 40 stage pages in 20 leaves by grammar family, applied their cites across clusters (C13), confirmed the stamps and ran the generators (C14); the full `verify` passes and `engine-diff --diff` shows 0 differences. Left: the settled differences (C15) and the closing checks and counts (C16).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every Beginner page on a judged list for summaries | C4a, C4b, C9b, C10b | holds |
| D2 | `grammar-rows` reports no Beginner summary sentence without a verdict | C13 | holds |
| D3 | Each noise entry gives its clause, each pending entry what differs | C4a, C4b, C9b, C10b | holds |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C13, C15 | holds for the judged sentences; C15 turns each settled pending entry into a cite |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C4a | holds |
| D6 | Each section whose rows changed has its stamp confirmed | C14, C15 | holds for phases 2 and 3; C15 confirms what it changes |
| D7 | The phase report gives the band's counts, the pending entries added and the rule of each settled difference | C16 | open |
| D8 | `engine-diff --diff` shows only the settled differences | C15, C16 | open: 0 differences now, none settled yet |
| D9 | `verify --changed` passes | C16 | holds at phase 3's end; recheck after C15 |
| D10 | `npm run build` is clean | C16 | open |

## Done items that hold

- D1: `npm run grammar-rows -- --summaries beginner` lists 41 pages, 40 judged; the one not judged is `review.md`, a level review with no agent summaries (`grammar-docs.md#agent-summaries`: level reviews get none), not a stage page.
- D2: the same run, 972 sentences, 0 with no verdict (phase 3).
- D3: every leaf's entries carry their clause; `grammar-rows --check` 0 findings (phase 3).
- D4: `grammar-rows --check` 0 findings over 75 files and 1159 rows; every backed sentence's row has witnesses (phase 3).
- D5: `npm run -s lint:agent-summaries` OK (phase 3).
- D6: the 66 sections of phase 2 and the 14 of phase 3 confirmed (`grammar-rows --render` lists no stale stamp).
- D9: the full `npm run verify` passed at phase 3's end (0 new).

## Closed files

- `src/grammar/add-verdicts.ts`
- `src/grammar/add-verdicts.test.ts`
- `src/grammar/mark-teaching.ts`
- `src/lint/grammar-literals.ts`
- `scripts/grammar-rows.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

In order.

- **C15, settled differences.** Each `judge/<ID>/differences.md` under `docs/plans/run-state/prose-in-step-judge-beginner/` (C3a, C4b, C5b, C7, C8a, C8b, C9a, C10a, C11a, C12; about 21k characters in all, C8a's the largest at 6k): settle the ones a rule of `grammar-tables.md#settling` covers, the row, the page and the engine in one commit each, removing the pending entry and citing the row in its place; one that needs a decision goes to the user. Also C7's note: the pending entry of `src/grammar/joins/clauses.ts` on `clause-sequence.md#clause-sequence` ("An act word, the `/y/` word ...") can become a cite on `turnMidSentence`, which has the section's teaching witness and rejection. And C7's finding that only `a` joins on `-r` (`dar`, `zarx`) bring in a new member, `der`, `dor` and `dur` not, though the `joins.md#everything-ua` table says any join on `-r` does. Map the differences by the engine files each touches before choosing leaves; two that touch one file go to one cluster. Files: as each needs. D4, D6, D8.
- **C16, closing.** `npm run engine-diff -- --diff` (it must show only C15's settled changes), the full `verify`, `npm run build`, and for the report the band's counts from `npm run grammar-rows -- --summaries beginner`, the pending entries from each `judge/<ID>/pending.md`, and the rule of each difference C15 settled. D7, D8, D9, D10.

## Open files

None partway. Every leaf's grammar files, pages, cites across clusters, stamps and generated blocks are committed.

## Facts

- **State at phase 3's end:** full `verify` PASS, 0 new; `engine-diff --diff` 0 differences (record from `203a21d1`, the fork from `main`); `round-trip --lower` nothing to lower; `grammar-rows --summaries beginner` 972 sentences, 657 backed, 260 noise, 55 pending, 0 with no verdict.
- **Hand-back files:** `docs/plans/run-state/prose-in-step-judge-beginner/judge/<ID>/` holds each leaf's `c13.tsv`, `c13-hand.md`, `confirm.txt`, `pending.md` and `differences.md`, where it wrote one. Every `c13.tsv` and `c13-hand.md` of phases 2 and 3 is applied: running one again writes its cites twice.
- **The writer** (`npm run grammar-rows -- --add-verdicts [FILE…] --from TSV`): lines `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE`, `judge<TAB>PAGE[<TAB>FILE]`, `noise<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`, `pending<TAB>ANCHOR<TAB>QUOTE<TAB>WHY`. It wraps a `cite` written as one object in an array and gives a row with no `cite` one.
- **A new cite on an `allowed` construction row** under an anchor none of its quoted cites names needs a teaching witness of the row in that section, or a `noTeaching` reason keyed by the anchor (`grammar-tables.md#teaching-witnesses`).
- **After a row change:** `npm run grammar-rows -- --render` writes the stale list to `tmp/logs/grammar-rows-stamps.txt`, each with its `confirm:` line; `--confirm` takes several `PAGE#ID` in one call. Then the generators, each committed alone: `grammar-sets --write`, `grammar-rows --render --write`, `unassigned-rows --write`, `page-readers --write`, `cheat-sheet-blocks --write`, `realizer-tables --write`. A reservation row whose first cite anchor is new needs a `PLACEMENT` key in `src/grammar/render-reserved.ts` before `unassigned-rows --write`.
- **Counts by leaf** (backed, noise, pending, cut): C1 24, 44, 14, 0; C2 53, 15, 0, 2; C3a 46, 6, 2, 0; C3b 34, 2, 0, 0; C4a 22, 8, 0, 1; C4b 16, 7, 4, 0; C5a 42, 15, 1, 0; C5b 49, 5, 1, 1; C6a 38, 10, 2, 1; C6b 15, 22, 1, 1; C7 49, 20, 3, 0; C8a 27, 6, 9, 0; C8b 28, 9, 1, 1; C9a 50, 24, 1, 1; C9b 22, 5, 4, 0; C10a 21, 11, 2, 0; C10b 10, 6, 0, 0; C11a 38, 13, 2, 1; C11b 31, 8, 2, 0; C12 42, 24, 7, 0. Backed counts include the c13 lines. C16 reports the band's totals from `grammar-rows --summaries beginner`, not this sum.
- **Differences the leaves found**, by settling rule: C3a rule 8; C4b rule 1 (`causation.md#if`: a hinge pair with a `bl-` noun before the outcome parses and reads as the pair after it; the leaf recommends the page side, medium confidence: an `accept` witness on `overlay.ohem.th` and the page saying the pair may also come first, only `blarl` staying last); C5b rule 6 (a pointer `-x` over a joined list as one group); C7 rule 5 (`gal` after an adjective row and the bare row read differently); C8a three under rule 1 (`d@[onuren]`, `@~`, which bracket for which words) and four under rule 6; C8b rule 6 (whose stake a prescription serves); C9a rule 6 (`bluwen` after `darl` and inside `d[…]`); C10a rule 1 (`h_#22,7,2,026` read as a four-field date); C11a rule 2, and rule 6, which needs a decision first (no lexicon field marks tie roots); C12 rule 6 (whose stake a lone sake word is about).
- **A pending entry no settling rule covers** (C4b, for the report's pending list, not C15): `fault.md#fault` says MAY right before `thahul` covers the whole claim, while the solver, by ruling R4b-5 (the `stance.may` over `hinge.because` pair in `src/grammar/knowing/may.ts`), keeps the outcome and the condition claimed and hedges only the cause link; the page disagrees with a ruling, so it is the user's.
- **Leaves cost** 117k to 230k tokens and 11 to 23 minutes each; the leaf cap is 8.

## Decisions settled

1. **Which file judges `phonology.md`'s summaries.** `src/grammar/endings.ts`, which judges the next page. Class: autonomous (code shape).
2. **A bulk writer rather than hand edits.** A `grammar-rows` flag with a test, since the Intermediate and Advanced stories need it too. Class: autonomous (code shape).
3. **A sentence on how a form sounds or sings.** Noise, with the clause *a rule of sound: the parser reads written forms, so no written form is ruled out*; where the rule also fixes a written form, a row backs that part, or it is pending. Class: review later (ledger line `prose-in-step-judge-beginner-1`, its own commit).
4. **Leaves by grammar family.** C3 to C11 were split into narrower leaves (C3a, C3b, C5a, C5b, C6a, C6b, C8a, C8b, C9a, C9b, C10a, C10b, C11a, C11b; C4 into C4a, C4b), each owning one family's files, since the cluster sizes passed 100k and the cites per file showed the families separate. Class: autonomous (code shape).
