# Handoff: prose-in-step-judge-intermediate-2

**Status:** IN PROGRESS, 2026-12-18, phase 1 done (C1 to C10); phase 2 takes C11 and C12.

The story judges every agent summary sentence on the 17 Intermediate stage pages of the units *Joining actions* to *How you know*, as `prose-in-step.md#summary-verdicts` designs it. Phase 1 judged them all with eight leaves (C1 to C8), applied the leaves' cites and edits across clusters (C9), and confirmed the stamps and ran the generators (C10). Every sentence now has a verdict. Left: the ten differences the leaves wrote up that a rule of settling covers (C11), then the closing checks and the report's counts (C12).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | Every page this part names is on a judged list for summaries | C1, C2, C3, C4, C5, C6, C7, C8 | holds |
| D2 | `grammar-rows` reports no summary sentence without a verdict on these pages | C1, C2, C3, C4, C5, C6, C7, C8, C9 | holds |
| D3 | Each noise entry gives its clause, each pending entry what differs | C1, C2, C3, C4, C5, C6, C7, C8 | holds |
| D4 | A rule the engine follows and a field can hold is backed by a row with witnesses | C1 to C9, C11 | open (C11 turns settled pending entries into cites) |
| D5 | A sentence its section's prose does not teach is cut; `lint:agent-summaries` passes | C1, C2, C3, C4, C5, C6, C7, C8 | holds |
| D6 | Each section whose rows changed has its stamp confirmed | C10, C11 | open (C10 confirmed phase 1's; C11 confirms its own) |
| D7 | The phase report gives the counts, the pending entries added and the rule of each settled difference | C12 | open |
| D8 | `engine-diff --diff` against the start record shows only the settled differences | C11, C12 | open |
| D9 | `verify --changed` passes | C11, C12 | open (phase 1's full verify passed) |
| D10 | `npm run build` is clean | C12 | open |

## Done items that hold

- D1: phase 1, `npm run grammar-rows -- --summaries` on the 17 pages counts them all as judged (the writer's `judge` lines, C1 to C8).
- D2: phase 1, the same run: 455 sentences, 0 with no verdict.
- D3: phase 1 leaves C1 to C8; each entry has its clause, and each pending entry what differs (listed in `docs/plans/run-state/prose-in-step-judge-intermediate-2/judge/C<n>/pending.md`).
- D5: phase 1, two sentences and two clauses cut; `npm run -s lint:agent-summaries` OK.

## Closed files

- `docs/grammar/intermediate/verb-and-stance-joins.md`
- `docs/grammar/intermediate/list-verbs.md`
- `docs/grammar/intermediate/join-relations.md`
- `docs/grammar/intermediate/try.md`
- `docs/grammar/intermediate/permission-consent.md`
- `docs/grammar/intermediate/spans-as-words.md`
- `docs/grammar/intermediate/quote-contents.md`
- `docs/grammar/intermediate/scope-islands.md`
- `src/grammar/joins/verbs.ts`
- `src/grammar/joins/list-verbs.ts`
- `src/grammar/joins/relations.ts`
- `src/grammar/joins/clauses.ts`
- `src/grammar/joins/lists.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/knowing/say.ts`
- `src/grammar/knowing/core.ts`
- `src/grammar/knowing/may.ts`
- `src/grammar/spans/words.ts`
- `src/grammar/spans/core.ts`
- `src/grammar/spans/islands.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/comparatives/arity.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/dependents/linkers.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/pronouns/tags.ts`
- `src/grammar/questions/core.ts`
- `src/grammar/restrictors/core.ts`

## Clusters left

In order. Each difference is written up, with its forms, what the engine does now, the fixtures and tests that derive the forms, and the change, in `docs/plans/run-state/prose-in-step-judge-intermediate-2/judge/C<n>/differences.md` (item numbers as below). Read the write-up, then take the side and class given here or record why not. Part 1 settled its differences with one settling leaf each on a shared brief (`git show 9da01c0e2`, its `settle-brief.md`), which fits here too with this story's ids; leaves whose files overlap (C11a, C11b, C11c on the causation files; C11g, C11h, C11i on the numbers files) go to one leaf, or one after another.

- **C11, settled differences.** D4, D6, D8, D9.
  - **C11a** (C2 item 1, `because-and-iff.md#unless-and-even-if`): *even if* (`thezem thohem blarl`) gets a solver reading, outcome claimed and condition not (rule 6). Recommended: the solver side. Class: review later (a solver inference no row has). Files: `src/grammar/hinge.ts`, `src/grammar/causation/because.ts`, the solver's hinge translation (`src/interpret/translate*.ts`), `src/interpret/translate.test.ts`.
  - **C11b** (C2 item 2, `cause.md#mechanism`): `thahum thewom` (CAUSE after a hinge) parses with no reading a page gives; `enforceHingeStack` (`src/parse/enforce-structure.ts`) rejects it under `hingeStack` (rule 1, engine side; rule 4 keeps the id). Class: autonomous (following the grammar: `hingeStack` already rejects every stack no page reads). No fixture derives the form. Files: the `hingeStack` row's grammar file, `src/parse/enforce-structure.ts`, `src/parse/invalid-forms.test.ts`.
  - **C11c** (C2 item 3, `cause.md#mechanism`): the solver leaves every CAUSE clause unread, the outcome included (rule 6). Settle at least the outcome as the hinge's own rules claim it; a mechanism or causer marker is a new predicate: review later, or keep it pending when its encoding needs a reading no page states. Files: `src/grammar/causation/core.ts` (`overlay.ewom.th`), the solver translation.
  - **C11d** (C3, `for-a-sake.md#motive-tho-time-horizon`): `hual` after a motive word. The gloss `h-always-except` with no occasion list before it is wrong after any `/th/` word (`restrictorLabel` in `morph-gloss-labels.ts`): fix it, autonomous. The reading (the motive covering *always* by text order, against the page's *usual reason*) has a low-confidence write-up: the owner picks, and a page-side rewording that changes what the page teaches is review later at least. Files: `src/grammar/sakes/stances.ts`, `src/grammar/sakes/core.ts`, `docs/grammar/intermediate/for-a-sake.md`, `src/interpret/translate-sake.test.ts`.
  - **C11e** (C4 item 1, `feelings.md#feeling-strength`): a `/w/` degree word before a `/w/` feeling word grades the feeling, not the `goyom` stimulus (rule 6, reader side, high). Class: autonomous (following the grammar, the general `/w/` rule). Files: `src/grammar/feelings/core.ts` (`sake.emotion`), `src/grammar/feelings/more.ts`, the reader, `src/round-trip/round-trip.test.ts` lines 295-296.
  - **C11f** (C4 item 2, `feelings.md#speaker-attitude`): `zazozon theguyom blral vowurol.` (a forecast with no channel) parses; the parser stops an attitude hosting a time offset, a reject witness on the forecast rows of `src/grammar/knowing/channels.ts` (rule 1, engine side, medium: `evidentiality.md#forecast` gives the form its cost). Class: autonomous (following the grammar). Open width, the owner's call: the attitude only, or every `/th/` word that is not a channel, MAY or an intention (`thevemem blral` parses too). No fixture derives the form. Files: `src/grammar/knowing/channels.ts`, `src/grammar/feelings/more.ts`, the parser's host check.
  - **C11g** (C6 item 1, `number-markers.md#writing-preferred-shorthand`): long values. Page side for one ungrouped run (`d+1234567`; pages already write `g+5400`, `g+101325`): reword the page and summary to *may* be split, a group after the first holds three digits; `number.reserved.shortGroup` (`src/grammar/numbers/exponents.ts`) gains the cite and an accept witness (rule 1, page side; review later, as `prose-in-step-judge-beginner-2` to `-4`). Engine side, low confidence, for a first group of four or more before a comma (`d+1234,567`): a `thousandsGroup` reject witness and `enforceThousandsGroups` on the first group (autonomous). Files: `docs/grammar/intermediate/number-markers.md`, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/exponents.ts`, the parser's group check.
  - **C11h** (C6 item 2, `number-roles.md#number-as-stance-by-marker`): `th+70%` and `th+150` parse with no likelihood reading (`th+70%` glosses `th-70yo`); a new rejection id (`stanceLikelihoodRange`, rule 4: `stanceNumber`'s message would mislead) for a likelihood outside 0 to 100 or with `%`, exempting the special values `th+e`, `th+1e`, `th+0e` (rule 1, engine side; high for `%`, medium for the range). Class: autonomous. No fixture derives the forms. Files: `src/grammar/numbers/roles.ts`, the `/th/` number site of the parser.
  - **C11i** (C7 items 1 and 2, `digitless-exponents.md#exponents` and `#group-separator`): `g+3e0` = `gragel` and `g+5e3,860` = `g+5860`: `number.exponent` (and `number.groups`) gain the `same` pairs, and equal readings (`sameReadings`, `src/interpret/equal.ts`) compare a scalar count by its `numberValue` (rule 5, reader side, medium). Class: autonomous; the open point whether a written exponent is a precision the reading keeps (`g+4e3` against `g+4000`) has no page cost, so the value comparison stands. Files: `src/grammar/numbers/exponents.ts`, `src/grammar/numbers/core.ts`, `src/interpret/equal.ts`, `src/interpret/equal.test.ts`.
  - **C11j** (C7 item 3, `holder.md#what-the-holder-covers`): grounds after `blarl` on the seam word are the speaker's and asserted; the solver leaves them unread under a holder (rule 6, solver side, high). Class: review later if it adds an inference no row has, else autonomous. Files: `src/grammar/knowing/channels.ts` (`stance.channel.grounds`), `src/grammar/knowing/holder.ts`, the solver, `src/interpret/evidence.test.ts`.
  - After each: remove its pending entry, cite the quote on the row that backs it, check with `grammar-rows --check`, `--summaries` and `--prose` on its pages, confirm its stamps, and run `engine-diff --diff`.
- **C12, closing.** The generators after the settling merges, `npm run round-trip -- --check`, `npm run engine-diff -- --diff` (only C11's differences may show), the full `verify`, `npm run build`, and the report's counts from `grammar-rows --summaries` on the 17 pages, with each pending entry added and the rule of each settled difference. D7, D8, D9, D10.

## Open files

- `src/grammar/causation/because.ts`, `src/grammar/causation/core.ts`, `src/grammar/hinge.ts`, `src/grammar/dependents/hinges.ts`: C11a, C11b, C11c; their pending entries (summaries, anchors because-and-iff#unless-and-even-if and cause#mechanism) are in the first two.
- `src/grammar/sakes/stances.ts`, `src/grammar/sakes/core.ts`: C11d; the pending entry on for-a-sake#motive-tho-time-horizon is in the first.
- `src/grammar/feelings/core.ts`, `src/grammar/feelings/more.ts`, `src/grammar/clause/modifiers.ts`: C11e, C11f; the pending entries on feelings#feeling-strength and feelings#speaker-attitude are in the second.
- `src/grammar/knowing/channels.ts`, `src/grammar/knowing/holder.ts`: C11f, C11j; the pending entry on holder#what-the-holder-covers is in the second.
- `src/grammar/numbers/markers.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/numbers/core.ts`, `src/grammar/numbers/measures.ts`: C11g, C11h, C11i; the pending entries on number-markers#writing-preferred-shorthand, number-roles#number-as-stance-by-marker, digitless-exponents#exponents and digitless-exponents#group-separator are in the first three.
- `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/intermediate/cause.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/feelings.md`, `docs/grammar/intermediate/number-markers.md`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/intermediate/digitless-exponents.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/holder.md`: only C11's page edits and stamp confirms.

## Facts

- The pages in reading order: verb-and-stance-joins, list-verbs, join-relations, because-and-iff, cause, for-a-sake, feelings, permission-consent, try, spans-as-words, quote-contents, scope-islands, number-markers, number-roles, digitless-exponents, evidentiality, holder (all `docs/grammar/intermediate/`). Name them with `.md` to `grammar-rows --summaries`.
- Judging files (`summaries.judged`): `joins/verbs.ts` verb-and-stance-joins; `joins/list-verbs.ts`; `joins/relations.ts` join-relations; `causation/because.ts` because-and-iff; `causation/core.ts` cause; `sakes/stances.ts` for-a-sake; `feelings/more.ts` feelings; `knowing/say.ts` permission-consent; `intention/core.ts` try; `spans/words.ts` spans-as-words and quote-contents; `spans/islands.ts` scope-islands; `numbers/markers.ts` number-markers; `numbers/roles.ts` number-roles; `numbers/exponents.ts` digitless-exponents; `knowing/channels.ts` evidentiality; `knowing/holder.ts` holder.
- Counts after phase 1, from `grammar-rows --summaries` on the 17 pages: 455 sentences, 350 backed, 77 noise, 28 pending, 0 with no verdict (457 at the start, 6 backed). By leaf (backed, noise, pending, cut sentences), cross cites included: C1 36, 6, 0, 0; C2 32, 5, 4, 0; C3 25, 9, 1, 0; C4 45, 18, 7, 1; C5 47, 6, 6, 0; C6 59, 12, 5, 0; C7 55, 10, 4, 1; C8 51, 11, 1, 0. Cut: `permission-consent.md#say-words` "Reach unknown → `u` …", the WANT hope sentence of `holder.md#what-the-holder-covers`, and the clauses "(the firmest claim)" (`because-and-iff.md#closed-hinges`) and "(a *part* box)" (`scope-islands.md#scope-islands`).
- The pending entries each leaf added are listed, one per line with what differs, in `judge/C<n>/pending.md` (29 lines; C1 added none). C12 reports them for the user's backlog, less those C11 settles.
- Phase 1 changed no engine code: `engine-diff --diff` showed 0 differences against the start record of `7899b2eb2` (saved by phase 1's baseline, `verify --baseline --reuse --snapshot --harness`). Round-trip ratchet 2475, unchanged. Phase 1's full `verify` passed with 0 new.
- A sentence on how a form sounds is noise, a rule of sound, and a written-form part of it is backed or pending as any rule (agent decision `prose-in-step-judge-beginner-1`). A form that parses and reads naturally where a page rules it out was settled on the page side under rule 1 (`prose-in-step-judge-beginner-2` to `-4`, review later).
- A `--confirm` on a section with no generated row block fails the whole call: confirm only sections with a block. After adding cites or witnesses, rewrite the expand-rows golden (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`) and run `page-readers --write`, each committed alone.
- Settling leaves that add translation-table rows at once take provisional numbers, and the owner numbers them once at the merge (`solve-fns.test.ts` wants rows 1 to N with none missing). Before an engine-side change, `node scripts/find.mjs` over `src` lists the fixtures that derive the forms; each write-up names them already.
- Phase 1's leaves cost 182k to 282k tokens and 16 to 34 minutes each; the leaf cap is 8; the run's context threshold is 300k.

## Decisions settled

None yet: phase 1 met no decision.
