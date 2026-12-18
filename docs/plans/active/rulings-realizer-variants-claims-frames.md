# Handoff: rulings-realizer-variants-claims-frames

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

Story: `rulings-realizer-variants-claims-frames.md`; epic `idea-rulings.md` (audited, `idea-rulings.md#how-a-ruling-lands`).

## Counts at the story's start

Measured 2026-12-18 on `03cb05a21` (the fork from `main`).

- `npm run round-trip -- --all-gaps` (doc examples): 2475 trips judged, 0 with a gap.
- `npm run round-trip -- --variants --all-gaps`: 7076 trips judged, 19 with a gap; 27 gaps, none nested: `hookJob:span` 12 (6 trips), `overlay:likeness:h` 6 (6), `claim` 5 (3), `unit:hook` 3 (3), `wordFamily:say` 1 (1). By kind: `noRule` 19, `noSpell` 8 (`[z-Azozon | g-tired]` 6, `x-and.open` 2).
- `npm run round-trip -- --variants` by verdict: `ok` 7045, `gap:noRule` 19 (filed under `hookJob:span` 6, `shared:scale` 5, `claim` 3, `shared:equative` 2, `anaphor:content` 1, `slot:newMember` 1, `slot:speaker` 1), `different` 12 (all filed under `edge:force`); 12 variants read the same as their original.
- `npm run round-trip -- --variants --check`: holds; `edge:force` 13 → 12 and `joinSeries:u:standalone` 1 → 0 fell (the story's `yel thur zazozon vowurol.` now trips `ok`), ok 7044 → 7045.
- Stored variant ratchet (nonzero keys): `anaphor:content` 1, `claim` 5, `edge:force` 13, `hookJob:extraNoun` 2, `hookJob:span` 6, `joinSeries:u:standalone` 1, `shared:equative` 2, `shared:scale` 6, `slot:newMember` 8, `slot:speaker` 2, `unit:linker` 3. The doc ratchet holds no nonzero key.

Of the 31 failed variant trips, 9 are `gap-classes-realizer-writers`'s by its Definition of Done (*hookJob:span with no hosted phrase*: `hooks.md:122` ×4, `hooks.md:158` ×2; *an unspecified clause of series …*: `joins.md:1036` ×2, `joins.md:1038`), and this story takes the other 22. The story's 2026-12-17 list of ten has changed: the `gap:noParse` trip and the two restrictor trips now pass; the seven likeness and say trips remain; three `unit:hook` trips and twelve `different` trips under `edge:force` are new to it.

## Work map

The 22 trips, by cause (`npm run realize -- view TEXT` shows each):

- **T1, a `-r` hook with a `bl-` word inside a join list** (3 trips, `unit:hook`, *term detail unit:hook*): `zanal aer bluwen thagom zol garolem.` (`bars.md:172`), `zazozon zodozel aer blazozor zal vowurol.` (`list-structure.md:146`), `zodozel zogozel aer blahelan zal vowurol.` (`list-structure.md:154`). The row `hookResumeNoun` rejects `zodozel aer blazozor vezuvel.` but the parser does not run it on a hook inside a list member.
- **T2, a likeness or say word as a rank list's shared word** (7 trips, *… that is not a plain content word*, `plainWord` < `shared` (`terms-list.ts`) < `sharedWord` (`lists.ts`)): `relations.md:161` and `:169` with `zol`, `zaol`, `zoel` for `zal`; `permission-consent.md:225` with `baol`.
- **T3, a blank predicate written as a verb** (3 trips, `fill-ask-jobs.md:39` with `yal`, `yol`, `yul`): the reader puts `gar` in `claim.predicate` as a member-less list; the realizer writes `v-something` (`zodozel var.`). `zodozel gar.` fails the same way.
- **T4, a carried statement act** (3 trips: `sentence-linkers.md:121`, `topic.md:231`, `say-questions.md:198`): a written `yal` carries over a linker or topic to the next sentence as a force frame with `values.carried: "linker"`; the realizer leaves out the first `yal` (implied), so the reread's later sentence has no force frame, and `equal.ts`'s omitted-act rule adds one without `carried` (path `N.frames.K.values.carried`).
- **T5, a blank hook's scope order** (2 trips, `fill-ask-jobs.md:101` with `yal`, `yol`): `yal al blar zodozel vezuvel.` reads the blank's new member over the dog's; the realizer writes `zodozel vezuvel al blar.`, dog over blank (path `0.order.0.over.hosted.kind`). `al blar zodozel vezuvel.` fails the same way.
- **T6, a bare citation after a written `yal`** (2 trips: `questions.md:227` `zalazun veruvol. yal alazun.`, `sentence-linkers.md:163` `zalazun veruvol. yal. uwen.`): with `yal` the name is a claim's subject; the realizer leaves `yal` out and `alazun.` reads as a greeting (`reading:greeting`).
- **T7, a tone mark right after the act word** (1 trip, `questions.md:341` `yal ? zazozon vowurol.`): a `rest` tone after `yal` is not `initial` (`placeTones`, `src/interpret/tones.ts:151`), so it goes on each term; at the sentence's start it goes on the clause.
- **T8, a short reply after a written `yal`** (1 trip, `fill-ask-jobs.md:289` `yal zahelan vowurol. vul.`; also `zahelan vowurol. yal vul.`): under a written statement act `vul.` keeps a force frame and an empty claim; with the act left out it merges as a reply (`read-reply.ts`).

Definition of Done items and their clusters:

- D1 (every start failure not a cause story's ends fixed or ruled): C1 (T1), C2 (T2, T3), C3 (T4, T5), C4 (T6), C5 (T7), C6 (T8); open.
- D2 (no `realizer.md#gaps` entry left open): every cluster; open (none added yet).
- D3 (each non-autonomous ruling a line of `src/grammar/agent-rulings.tsv`): every cluster; open.
- D4 (each new reader field its `interpreter.md` sentence, each `equal.ts` rule its cited sentence): C3, C5, C6; open.
- D5 (counts by key in both runs, before and after): C7; the before counts are above.
- D6 (`round-trip --variants --check` passes, each key lowered or raised named): C7; open.
- D7 (`engine-diff --diff` shows only the rulings' differences; start record saved by the phase-1 baseline `--harness`): C7; open.
- D8 (`grammar-rows --check`, `unassigned-rows --check`, `grammar-rows --rulings`): C1, C7; open.
- D9 (`round-trip --check`): C7; open.
- D10 (`npm run build` clean, broken stamps confirmed): C1, C7; open.
- D11 (`verify --changed`): every cluster; open.

- C1 (D1, D8, D10): landable (a parser rejection with its row's reject witness, on a page that already teaches the rule).
- C2 (D1): landable (realizer writers only).
- C3 (D1, D4): landable (`equal.ts` rules with their `interpreter.md` sentences).
- C4 (D1): landable (realizer act-word choice).
- C5 (D1, D4): landable (reader placement with its sentence).
- C6 (D1, D4): landable (reader reply merge with its sentence).
- C7 (D5, D6, D7, D8, D9, D10, D11): landable (ratchet lowered, checks).

Forecast: 2 phases (the story's `size` was 1): C1 and C2 as leaves and C3 to C5 in phase 1, C6 and C7 with the close in phase 2 if phase 1's context runs out.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, `hookResumeNoun` inside a join list (T1)**, leaf `C1`, settles D1, D2, D3, D8, D10 and D11 for T1: `src/parse/hook-jobs.ts`, `src/parse/enforce-rows.ts` (`enforceUnitListHook`, `UNIT_LIST_HOOK_ROWS`), the site that places a hook on a list member's noun (find it from `hookJob` in `src/parse/`), `src/grammar/hooks/in-clause.ts` (row `hookResumeNoun`: two reject witnesses), `docs/grammar/intermediate/in-clause-hooks.md` (its row block regenerated, stamp `#hook-resume` confirmed), a parser test.
2. **C2, realizer list writers (T2, T3)**, leaf `C2`, settles D1, D2, D3 and D11 for T2 and T3: `src/realize/terms-list.ts`, `src/realize/lists.ts` (`sharedWord`), `src/realize/terms.ts` (`plainWord`, `predicateTerm`), their tests (`terms-list.test.ts`, `terms-blank.test.ts` or a new one).
3. **C3, `equal.ts` (T4, T5)**, settles D1, D3, D4 and D11 for T4 and T5: `src/interpret/equal.ts` (`reading`, about lines 340 to 400; `STATEMENT_ACT` line 36), `src/interpret/equal.test.ts`, `docs/meta/interpreter.md:218-243`.
4. **C4, the statement act before a bare citation (T6)**, settles D1 and D11 for T6: `src/realize/acts.ts` (`forceFrame`, `isGreeting`, about lines 195 to 250), its test.
5. **C5, a tone mark after the act word (T7)**, settles D1, D3, D4 and D11 for T7: `src/interpret/tones.ts:145-170` and where `ToneRecord.initial` is set (`src/parse/scope.ts`), a test, `docs/meta/interpreter.md` reader rules (lines 44 to 55).
6. **C6, a short reply under a written statement act (T8)**, settles D1, D3, D4 and D11 for T8: `src/interpret/read-reply.ts` and where the turn's act frame reaches a later sentence, a test.
7. **C7, close**, settles D2, D5, D6, D7, D8, D9, D10 and D11: `npm run round-trip -- --variants --lower` (`src/round-trip/variant-ratchet.json`, `variant-ratchet-ok.txt`, `variant-ratchet-notes.tsv`, whose `joinSeries:u:standalone` note goes with the key's fall), `npm run round-trip -- --check`, `npm run engine-diff -- --diff`, `grammar-rows -- --check` and `--rulings`, `unassigned-rows -- --check`, the build, the after counts here.

## Open files

None.

## Facts

- The 9 trips left to `gap-classes-realizer-writers` (named under *Counts at the story's start*) stay failing; its Definition of Done names their two details.
- `isStatementAct` (`src/realize/acts.ts`) is true only for a force frame whose values are exactly `series` and `ending`, so a carried `yal` (`carried: "linker"`) is not one; `forceFrame` writes no word for a carried act.
- `equal.ts` adds the statement act to a sentence with no force frame (`STATEMENT_ACT`, `{ series: "a", ending: "l" }`) with the order `actOrder` gives it.
- Comparatives teach a rank list's shared `/h/` word (`zalazun zazozon zol hahunom vowurol.`), so T2's reading is covered.
- The row `hookResumeNoun` (`src/grammar/hooks/in-clause.ts`, status `open`, partner `after z|d|b forbidden adjacent`) cites in-clause-hooks.md#hook-resume: "A hook with `-r` has no noun on its right".

## Decisions settled

1. **The twelve `different` trips under `edge:force` are this story's.** Autonomous: the story takes "the variant corpus's round-trip failures that no cause story takes … under every key", and these are no cause story's (`gap-classes-short-replies` took only an act word before a clause join).
2. **T1: the parser rejects a `-r` hook with a `bl-` word inside a list member, as it does elsewhere.** Autonomous (following the grammar): the row `hookResumeNoun` and in-clause-hooks.md#hook-resume already rule the form out; the parser misses one site.
3. **T2: the realizer writes a likeness overlay or a say word as a rank list's shared word.** Autonomous (following the grammar): the reader reads it, and comparatives teach a shared `/h/` word after a rank join.
4. **T3: the realizer writes a verbless claim's blank predicate on `/ɡ/`.** Autonomous (a realizer bug).
5. **T4: a carried act compares as a written one in `equal.ts`.** Autonomous (following the grammar), citing sentence-linkers.md: the linker "starts the next written sentence under the same act"; a written `yal` and an omitted one already compare the same.
6. **T6: the realizer writes the statement act before a lone bare citation.** Autonomous (following the grammar): `yal` is "usually left out" (speech-moves.md), and a bare citation alone is a greeting (word-endings.md#greeting).
7. **T5, T7, T8** are settled in their clusters; each is recorded here with its class.
