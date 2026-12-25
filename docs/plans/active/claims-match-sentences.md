# Handoff: claims-match-sentences

**Status:** IN PROGRESS, 2026-12-24, phase 1 done.

**Landable cut:** none (the claims are on the old fills until C4, and nobody has compared one until C5).

## Work map

- D1 (groups are one typed table, a fill names one, `tsc` refuses an unknown one): holds.
- D2 (a sentence's group phrase needs a fill of that group; an unknown phrase fails): holds.
- D3 (a limit with no backing, a quote not in the sentence, a limit the sentence states): holds.
- D4 (a listed rule leaves its words out, another rule breaks the claim, a rule that refuses nothing fails): holds.
- D5 (the same for the first of two frames, and for a claim the solver answers): holds.
- D6 (every claim of the trial is on the new form, nothing narrowed another way): C4, open.
- D7 (each claim false over its group is fixed in the wording or `pending`): C4, open.
- D8 (`--claims` prints each reading; a test holds one of each kind): holds.
- D9 (stamps: a changed sentence, claim or group fails until confirmed, a new root fails nothing): the tests hold; `--check` reads no stamp until C5 writes the first ones, so C5, open.
- D10 (a reader that wrote none of them compares every sentence and group; the differences listed here): C5, open.
- D11 (a page edit runs no claim's words, a changed claim runs alone): holds.
- D12 (time with no pass kept): C6, open.
- D13 (`docs/meta/grammar-tables.md`): holds.
- D14 (`prose-claims.md#found`): C7, open.
- D15 (`npm run engine-diff -- --diff`): C7, open.
- D16 (`npm run build`): C7, open.
- D17 (`npm run verify -- --since origin/main`): C7, open.

Clusters:

- C1 (D1, D3, D4, D5, D11): not landable (the claims are still on the old fills, which the new checks pass over).
- C2 (D2): not landable (the check is off for a sentence whose claims are on the old fills).
- C3 (D8, D9): not landable (no claim is confirmed yet).
- C4 (D6, D7): not landable (its claims wait for C5's stamps).
- C5 (D9, D10): landable.
- C6 (D12): landable.
- C7 (D14, D15, D16, D17): landable.

Forecast: 3 phases, as the story's size says. Phase 1 did C1 to C3, phase 2 takes C4, phase 3 takes C5 to C7.

## Done items that hold

- D1: phase 1; `src/grammar/claims.test.ts`, *the claim types refuse what no claim can mean*.
- D2: phase 1; the same file, *a sentence's forms are tried or in a frame, and what it says of a group has a fill of that group*.
- D3: phase 1; the same file, *a limit is in the sentence, and leaves a word out*.
- D4: phase 1; the same file, *a rule the claim lists leaves its words out …*.
- D5: phase 1; the same file, *the first of two frames …*, and `src/grammar/claims-solved.test.ts`.
- D8: phase 1; `src/grammar/claim-reading.test.ts`.
- D11: phase 1; `scripts/lib/claims-run.test.ts`.
- D13: phase 1; the sections `#claims`, `#claims-groups`, `#claims-left-out`, `#claims-reading` and `#claims-stamps`.

## Closed files

- `src/grammar/types.ts`
- `src/grammar/claim-words.ts`
- `src/grammar/claim-reading.ts`
- `src/grammar/claim-reading.test.ts`
- `src/grammar/claim-stamps.ts`
- `src/grammar/claim-stamps.test.ts`
- `src/grammar/claims.test.ts`
- `scripts/lib/claims-run.ts`
- `scripts/lib/claims-run.test.ts`
- `scripts/grammar-rows.ts`
- `scripts/grammar-rows.test.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

1. C4 (D6, D7): the `claims` of the 60 grammar files under `src/grammar/` that have one, `src/grammar/word-groups.ts` (groups and phrases still to add), and the pages whose sentence turns out false. Then the gate `onGroups` goes from `src/grammar/claims.ts` and `src/grammar/claim-checks.ts`.
2. C5 (D9, D10): `data/claim-stamps.csv`, `scripts/lib/grammar-rows-claims.ts` (the early return of `stampLines` on an empty file goes), and the claims and sentences a reader finds different.
3. C6 (D12): `scripts/claims.ts`, `scripts/lib/build-jobs.ts`, `src/grammar/claims-solved.test.ts`.
4. C7 (D14, D15, D16, D17): `docs/backlog/epics/prose-claims.md` (its `#found`), `docs/meta/grammar-docs.md` if it says how a claim is written.

## Open files

- `src/grammar/claims.ts`: `onGroups` and its one use in `resultOf` (the first frame's refusal passed over for a claim with no group) go at C4's end.
- `src/grammar/claim-checks.ts`: `if (!tried.some(onGroups)) return problems;` in `sentenceProblems` goes at C4's end.
- `src/grammar/word-groups.ts`: phrases no group has yet are in **Facts**.
- `scripts/lib/grammar-rows-claims.ts`: `stampLines` returns nothing while `data/claim-stamps.csv` has no line; C5 takes that out.
- `src/grammar/claims-solved.test.ts`: `PARTS` splits the solver's claims into 5 tests, since one test ran about 60 s, the limit of a named run. Wider fills in C4 add to that; raise it, or split the file, when a part passes about 30 s.

## Facts

**How a claim is written** is in `docs/meta/grammar-tables.md#claims-groups` and `#claims-left-out`. In short: `fill: [{ group: "noun", as: "subject", only: [{ said: "on `-n`", endings: ["named"] }] }]`, with `leftOut`, `firstLeavesOut` (claims of two frames) and `unanswered: [{ …slot, why }]` (`given` claims) beside the frames. `as` is a role job, `hosted` (`bl-`), `beforeNoun` (`gl-`) or `bare`, and is left out for a group with one place. `kindsFor(pick, options)` gives a pick's words.

**The pool holds no word that breaks a rule on its own** (`enforceWord`), so `-x` on `/h/`, `/th/` and `/w/`, `-ln` off a name and the like never need leaving out.

**The converter** is `tmp/scratch/convert.ts` (not tracked; it stays in this worktree):

- `npx --no-install tsx tmp/scratch/convert.ts [--only 3,5]` maps every old fill to its group, its place and the limits left over, tries it with the parser in memory and prints what is wrong by sentence number. It takes about 55 s for all 163. `--write` rewrites each claim's line in its grammar file.
- `tmp/scratch/convert-overrides.ts`, not written yet, is `export default { 63: [{ works: …, fill: […] }, …] }`: it replaces the claims of a sentence by its number, each without its `cite`.
- The numbers are the order of `bySentence(claimsOf(GRAMMAR_SOURCES))`, and `tmp/scratch/claims-s2.txt` lists the sentences with their old fills in short form (`ORD` is an ordinary open root on no plural, `-PRON` no pronoun). Numbers move once a claim is written, so write all of them in one run.
- It widens a fill on its own: the old limits on endings (`concrete`, `named`) and on plural are dropped wherever the group has more.
- It asks the parser alone, never the solver: run `npm test -- src/grammar/claims-solved.test.ts` after `--write`.

60 of the 163 sentences convert with nothing to settle. The other 103 are in `tmp/scratch/convert-2.txt`: 90 limits to settle (84 with no quote, 6 that leave no word out), 31 group phrases with no fill of the group or no group, 22 forms that no wider word holds, and the rules to list for the first frames of the `worksIn` claims on `thWord`, `wWord`, `landmark` and `hook` (`numberResumeUnbound`, `resumeSenseName`, `asOfResumeUnbound`, `tagUnbound`, `topicUnbound`, `degreeNumber`, `blNoHost` and others).

**Phrases that still name no group:** *other range hooks* (#24), *any other word* (#69, #135), *any other root* (#75, #76, #77), *every other closed root* (#79), *each listed occasion* and *each takes* (#115), *any compound* (#158), *any displaced `-r`* (#162).

**Already seen to be true beyond the old fill:** with every noun ending, plurals and content roots, each frame on an open noun, verb, adjective or adverb held, but for the rules above. In `x…` frames the linkers `xahol` and `xahom` are refused by `linkerNoSentence`, or by `topicUnbound` where `zalen` follows, and `xaler` by `topicOfTopic`.

**Commands:** `npm run grammar-rows -- --claims [PAGE]` writes each reading to `tmp/logs/grammar-rows-claims.txt` (C5 gives a reader that text and nothing else). `npm run grammar-rows -- --confirm-claims PAGE|PAGE#ID|group:ID` stamps. With no pass kept, `npm run claims` took 24 s on the old fills.

The start baseline was built with `--harness`, so `engine-diff -- --diff` has its record. Phase 1 changed no parser file.

## Decisions settled

- Autonomous, code shape: a word's place in the frame (`as`) is no limit, since the frame is what puts the word there.
- Autonomous, code shape: *refused wherever it stands* is `enforceWord`, the parser's own check of one word, and not a list kept by hand.
- Autonomous, code shape: the words the first frame refuses are listed apart (`firstLeavesOut`) from those the second refuses (`leftOut`), because a word the first refuses is one the sentence says nothing of, and one the second refuses may make it false.
- Autonomous, code shape: stamps are lines of `data/claim-stamps.csv`, sorted by section, and not part of a claim, so that the stories of `prose-claims.md` that run side by side rarely meet in one line.
- Autonomous, writing: a noun, verb or adjective is a word on `-l`, `-m` (a noun also on `-n`), since a word on `-r` is a pointer. `contentWord` takes every ending.
