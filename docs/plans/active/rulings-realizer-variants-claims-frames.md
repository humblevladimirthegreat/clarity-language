# Handoff: rulings-realizer-variants-claims-frames

**Status:** IN PROGRESS, 2026-12-18, phase 2 done (C3, C5, C6, C7): the Definition of Done holds, and the next commit deletes this handoff.
**Landable cut:** C7: D1 to D11 hold through it.

Story: `rulings-realizer-variants-claims-frames.md`; epic `idea-rulings.md` (audited, `idea-rulings.md#how-a-ruling-lands`).

## Counts

**At the story's start** (2026-12-18, `03cb05a21`, the fork from `main`):

- `npm run round-trip -- --all-gaps` (doc examples): 2475 trips judged, 0 with a gap.
- `npm run round-trip -- --variants --all-gaps`: 7076 trips judged, 19 with a gap; 27 gaps, none nested: `hookJob:span` 12 (6 trips), `overlay:likeness:h` 6 (6), `claim` 5 (3), `unit:hook` 3 (3), `wordFamily:say` 1 (1). By kind: `noRule` 19, `noSpell` 8 (`[z-Azozon | g-tired]` 6, `x-and.open` 2).
- `npm run round-trip -- --variants` by verdict: `ok` 7045, `gap:noRule` 19 (filed under `hookJob:span` 6, `shared:scale` 5, `claim` 3, `shared:equative` 2, `anaphor:content` 1, `slot:newMember` 1, `slot:speaker` 1), `different` 12 (all `edge:force`).
- Stored variant ratchet (nonzero keys): `anaphor:content` 1, `claim` 5, `edge:force` 13, `hookJob:extraNoun` 2, `hookJob:span` 6, `joinSeries:u:standalone` 1, `shared:equative` 2, `shared:scale` 6, `slot:newMember` 8, `slot:speaker` 2, `unit:linker` 3; ok list 7044. The doc ratchet holds no nonzero key.

**After phase 1** (commit `C4: npm run round-trip -- --variants --lower`): ok 7044 → 7060; `anaphor:content` 1 → 0, `claim` 5 → 3, `edge:force` 13 → 7, `joinSeries:u:standalone` 1 → 0, `shared:equative` 2 → 0, `shared:scale` 6 → 0, `slot:newMember` 8 → 4, `slot:speaker` 2 → 0; unchanged `hookJob:extraNoun` 2, `hookJob:span` 6, `unit:linker` 3. Failed variant trips left: 16 (`different` 7 under `edge:force`, this story's T4, T5, T7, T8; `gap:noRule` 9, `gap-classes-realizer-writers`'s). The three T1 trips no longer parse, so they leave the corpus. `npm run round-trip -- --check` holds (ok 2475). The *after* counts of both `--all-gaps` runs are C7's to take.

**After phase 2** (commit `C7: npm run round-trip -- --variants --lower`): ok 7060 → 7067; `edge:force` 7 → 0, `hookJob:extraNoun` 2 → 0, `slot:newMember` 4 → 0, `unit:linker` 3 → 0. Left: `claim` 3, `hookJob:span` 6, the 9 trips below, all `gap-classes-realizer-writers`'s. `npm run round-trip -- --variants --check` and `npm run round-trip -- --check` hold (ok 7067, ok 2475).

**At the story's end** (2026-12-18):

- `npm run round-trip -- --all-gaps` (doc examples): 2475 trips judged, 0 with a gap (before: 2475, 0).
- `npm run round-trip -- --variants --all-gaps`: 7076 trips judged, 9 with a gap; 17 gaps, none nested: `hookJob:span` 12 (6 trips), `claim` 5 (3). By kind: `noRule` 9, `noSpell` 8 (`[z-Azozon | g-tired]` 6, `x-and.open` 2). Before: 19 trips, 27 gaps; `overlay:likeness:h` 6, `unit:hook` 3 and `wordFamily:say` 1 went to 0, `claim` 5 stayed 5 (3 trips).
- `npm run round-trip -- --variants` by verdict: `ok` 7067, `gap:noRule` 9, `different` 0 (before: `ok` 7045, `gap:noRule` 19, `different` 12).

The 9 trips that are `gap-classes-realizer-writers`'s by its Definition of Done: *hookJob:span with no hosted phrase* (`hooks.md:122` ×4, `hooks.md:158` ×2) and *an unspecified clause of series …* (`joins.md:1036` ×2, `joins.md:1038`).

## Work map

The 22 trips of this story, by cause (`npm run realize -- view TEXT` shows each):

- **T1** (done, C1): a `-r` hook with a `bl-` word on a join-list member's noun; the parser now rejects it (`hookResumeNoun`).
- **T2** (done, C2): a likeness or say word as a rank list's shared word.
- **T3** (done, C2): a blank predicate, now written on `/ɡ/` (`zodozel gar.`).
- **T4, a carried statement act** (3 trips: `sentence-linkers.md:121` `yal zodozel vowurol. xezem zogozel veruvol.`, `topic.md:231` `yal zodozel vowurol. xazozon zazozon veruvol.`, `say-questions.md:198` `yel zazozon vowurol. yal zazozon vowurol. xugohum zalazun vehohel.`): a written `yal` carries over a linker or topic as a force frame with `values.carried: "linker"`; the realizer leaves the first `yal` out, so the reread's later sentence has no force frame, and `equal.ts`'s omitted-act rule adds one without `carried` (path `N.frames.K.values.carried`).
- **T5, a blank hook's scope order** (2 trips, `fill-ask-jobs.md:101`: `yal al blar zodozel vezuvel.`, `yol al blar zodozel vezuvel.`): the reader puts the blank's new member over the dog's (`order` 0 over 1); the realizer writes `zodozel vezuvel al blar.`, dog over blank (path `0.order.0.over.hosted.kind`). `al blar zodozel vezuvel.` fails the same way; `yel al blar zodozel vezuvel.` trips `ok` (the asked blank is written first).
- **T6** (done, C4): the statement act before a lone bare citation.
- **T7, a tone mark right after the act word** (1 trip, `questions.md:341` `yal ? zazozon vowurol.`): `initial` is set only when the token before a free-standing mark is none or a period (`src/parse/enforce-word.ts:107`), so after `yal` the `rest` tone goes on each term (`placeTones`, `src/interpret/tones.ts:151`); at the sentence's start it is a clause frame (`turnTones`, `src/parse/scope.ts:773`). tone-marks.md: a free-standing mark with a space colors "the words after it, up to the end of the sentence or the next mark that has a space after it", so both color the same body words.
- **T8, a short reply under a written statement act** (1 trip, `fill-ask-jobs.md:289` `yal zahelan vowurol. vul.`; `zahelan vowurol. yal vul.` fails too): under a written `yal` the sentence `vul.` keeps a force frame (no `carried` value) and an empty claim (`verb` a member-less `u` list); with the act left out it merges as a reply (`claim.roles.z` Ahelan, `replyTo`, `src/interpret/read-reply.ts`).

Definition of Done items and their clusters:

- D1 (every start failure not a cause story's ends fixed or ruled): C1, C2, C4 done (T1, T2, T3, T6); C3 (T4, T5), C5 (T7), C6 (T8) open.
- D2 (no `realizer.md#gaps` entry left open): holds so far (none added); C7 checks it at the end.
- D3 (each non-autonomous ruling a ledger line): holds so far (every phase-1 decision autonomous); C3, C5, C6 add a line for any ruling that is not.
- D4 (each new reader field its `interpreter.md` sentence, each `equal.ts` rule its cited sentence): C3, C5, C6; open.
- D5 (counts by key in both runs, before and after): C7; the before counts are above.
- D6 (`round-trip --variants --check` passes, each key lowered or raised named): C7; open.
- D7 (`engine-diff --diff` shows only the rulings' differences): C7; open (phase 1's diff below).
- D8 (`grammar-rows --check`, `unassigned-rows --check`, `grammar-rows --rulings`): C7; open.
- D9 (`round-trip --check`): C7; open.
- D10 (`npm run build` clean, broken stamps confirmed): C7; open (`in-clause-hooks.md#hook-resume` confirmed in C1).
- D11 (`verify --changed`): every cluster; holds through C4.

- C1 (D1): landable (a parser rejection with its row's reject witnesses, on a page that already teaches the rule); done.
- C2 (D1): landable (realizer writers only); done.
- C3 (D1, D3, D4): landable (`equal.ts` rules with their `interpreter.md` sentences).
- C4 (D1): landable (realizer act-word choice); done.
- C5 (D1, D3, D4): landable (reader placement with its sentence).
- C6 (D1, D3, D4): landable (reader reply merge with its sentence).
- C7 (D2, D5, D6, D7, D8, D9, D10, D11): landable (ratchet lowered, checks).

## Done items that hold

- D2: no entry added under `realizer.md#gaps` (phase 1).
- D3: no ruling so far needs a ledger line; each phase-1 decision is autonomous (phase 1, *Decisions settled*).
- D11: `npm run verify -- --changed` passed for C1, C2 and C4 (phase 1).

## Closed files

- `src/parse/hook-jobs.ts`
- `src/parse/sentence-build.ts`
- `src/parse/enforce-rows.test.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/fixtures/expand-rows.jsonl`
- `docs/grammar/intermediate/in-clause-hooks.md`
- `src/realize/terms-list.ts`
- `src/realize/terms-list.test.ts`
- `src/realize/terms.ts`
- `src/realize/replies.ts`
- `src/realize/acts.ts`
- `src/realize/act-and-denial.test.ts`

## Clusters left

1. **C3, `equal.ts` (T4, T5)**, settles D1, D3, D4 and D11 for T4 and T5: `src/interpret/equal.ts` (`reading`, about lines 340 to 400; `STATEMENT_ACT` line 36; the first-mentions filter uses `isNounFirstMention`), `src/interpret/equal.test.ts`, `docs/meta/interpreter.md:218-243` (*Equal readings*). T4's recommended ruling: a force frame's `carried` value is not compared, since a carried act is the later sentence's own act (sentence-linkers.md: the linker "starts the next written sentence under the same act"), and a written `yal` already compares as an omitted one. T5 is open: (a) an `equal.ts` rule that an unspecified member (`-r`, *something*: `blar`, joins.md#unspecified-member-r-phrase) commutes with a first-mention noun, as two first mentions do, needing a cited sentence; or (b) the realizer writes a hook whose new member scopes over the subject before the subject (its placement, `src/realize/details*.ts`, `body-order.ts`), as the asked blank already is. Settle it by the audited rules (`conducting.md#audited-runs`).
2. **C5, a tone mark after the act word (T7)**, settles D1, D3, D4 and D11 for T7: `src/parse/enforce-word.ts:100-115` (the `initial` test) or `src/parse/scope.ts:769-790` (`turnTones`), `src/interpret/tones.ts:145-170`, a test, `docs/meta/interpreter.md` reader rules (lines 44 to 55) and `src/parse/types.ts:705-715` (the `initial` doc comment). Likely: a free-standing mark preceded in its sentence only by left-edge `/y/` words (an act word) is `initial` too, so it frames the clause as at the start.
3. **C6, a short reply under a written statement act (T8)**, settles D1, D3, D4 and D11 for T8: `src/interpret/read-reply.ts` and where a written `yal`'s force frame reaches the later sentence of its turn, a test.
4. **C7, close**, settles D2, D5, D6, D7, D8, D9, D10 and D11: `npm run round-trip -- --variants --lower` (`src/round-trip/variant-ratchet.json`, `variant-ratchet-ok.txt`, `variant-ratchet-notes.tsv`), `npm run round-trip -- --check`, both `--all-gaps` runs for the after counts here, `npm run engine-diff -- --diff`, `grammar-rows -- --check` and `--rulings`, `unassigned-rows -- --check`, the build.

## Open files

None.

## Facts

- `src/realize/acts.ts`: `isStatementAct(frame, tables)` is true only for an `edge:force` frame whose values are exactly `series` and `ending` (`closed.turn.statement`), with no party or inner frames, so a carried `yal` (`carried: "linker"`) or one with `endsCarry` is not one; `forceFrame` writes no word for a frame with `values.carried === "linker"`, and writes the statement act when it is stacked, not implied, or `wouldGreet(slots)` (the claim is one bare named citation or the speaker word, nothing else).
- `equal.ts` adds the statement act (`STATEMENT_ACT`, `{ family: "force", key: "edge:force", values: { series: "a", ending: "l" } }`) to a sentence with no force frame, with the order `actOrder` gives it against each frame.
- C1: the parser runs `enforceUnitListHook` on a hook pair inside a join-list member in `buildNpCoord` (`src/parse/sentence-build.ts`), with the job from `itemHookJob(word)` (`src/parse/hook-jobs.ts`: `resume` for `-r`, else `extraNoun`). The row `hookResumeNoun` gained the reject witnesses `zazozon zodozel aer blohahal zal vowurol.` and `zanal aer bluwen thagom zol garolem.`; `unassigned-rows -- --write` rewrote one line of `docs/meta/unassigned-reserved.md`.
- C2: `listWriters().shared` (`src/realize/terms-list.ts`) writes `overlay:likeness:h` through `relationWord` (`details-likeness.ts`) and `wordFamily:say` through `sharedSay` (`sayGloss`, `frames-say.ts`); `predicateUnit` (`src/realize/terms.ts`) writes a member-less predicate list as its join on `/ɡ/`; `saidPart` (`src/realize/replies.ts`) moves a reply's join-only denied predicate list into the verb slot (`zodozer gelazem. vul.`).
- Phase 1's `engine-diff --diff` (base `03cb05a2`): 49 `sub: accept to reject`, every one a `-r` hook with a `bl-` word inside a join list (`hookResumeNoun`, C1); `realize`: 7 gap to realized (T2), 6 spelling changed (T3, and T6's `yal` kept, including `yel zar vowurol. yal azozon.`), 3 added and 3 removed (the variant forms T1 swapped). No other difference.
- The doc corpus holds no failing trip; every remaining failure is a variant.

## Decisions settled

1. **The twelve `different` trips under `edge:force` are this story's.** Autonomous: the story takes "the variant corpus's round-trip failures that no cause story takes … under every key", and these are no cause story's (`gap-classes-short-replies` took only an act word before a clause join).
2. **T1: the parser rejects a `-r` hook with a `bl-` word inside a list member, as it does elsewhere.** Autonomous (following the grammar): the row `hookResumeNoun` and in-clause-hooks.md#hook-resume ("A hook with `-r` has no noun on its right") already rule the form out; the parser missed one site.
3. **T2: the realizer writes a likeness overlay or a say word as a rank list's shared word.** Autonomous (following the grammar): the reader reads it, and comparatives teach a shared `/h/` word after a rank join (`zalazun zazozon zol hahunom vowurol.`).
4. **T3: the realizer writes a verbless claim's blank predicate on `/ɡ/`.** Autonomous (a realizer bug).
5. **T6: the realizer writes the statement act before a lone bare citation.** Autonomous (following the grammar): `yal` is "usually left out" (speech-moves.md#speech-act-beginner), and a bare named citation alone is a greeting (word-endings.md#greeting; `greetingHead` needs a bare left edge).
6. **T4: a carried act compares as the act itself** (C3). Autonomous (following the grammar): an `/x/` word "continues the speech move you already started …, so the new sentence keeps that move's speech act" (speech-moves.md#continue-x); `equal.ts` drops the force frame's `carried` (`actValues`).
7. **T5: *something* commutes with a first-mention noun** (C3, option (a)). Autonomous (combining readings): `-r` on an `a` join "stands for one member of its list that you aren't naming" (joins.md#unspecified-member-r-phrase), a new one as a first-mention noun is, and two such commute; `zer`, `zor`, `zur` and an *every* phrase keep their entries (`isFirstMention`, `equal.ts`). Option (b), the realizer writing the hook first, is left: `al bler zodozel vezuvel.` still trips `different` (a follow-up).
8. **T7: a free-standing mark after only the opening `/y/` words frames the whole clause** (C5). Autonomous (following the grammar): such a mark colors "the words after it, up to the period" (tone-marks.md#showing-your-tone), the same body words as one at the start; the parser's `initial` (`startsBody`, `src/parse/enforce-word.ts`) and the realizer's sentence mark after the leading `/y/` words (`toneMarked`, `src/realize/claim.ts`). Engine diff: `read: output changed` on the four doc texts with a mark after the act word.
9. **T8: a lone `vul` under a written statement act is a reply** (C6). Autonomous (following the grammar): "A reply that opens with any statement word still fills the blank" (word-reach.md#past-the-period); `loneDenial` (`src/interpret/read-reply.ts`) lets a statement act frame through.
