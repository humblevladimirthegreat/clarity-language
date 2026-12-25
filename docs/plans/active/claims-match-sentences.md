# Handoff: claims-match-sentences

**Status:** IN PROGRESS, 2026-12-24, phase 2 done.

**Landable cut:** C4: D1, D2, D3, D4, D5, D6, D7, D8, D11, D13 and D15 hold through it.

## Work map

- D1 (groups are one typed table, a fill names one, `tsc` refuses an unknown one): holds.
- D2 (a sentence's group phrase needs a fill of that group; an unknown phrase fails): holds.
- D3 (a limit with no backing, a quote not in the sentence, a limit the sentence states): holds.
- D4 (a listed rule leaves its words out, another rule breaks the claim, a rule that refuses nothing fails): holds.
- D5 (the same for the first of two frames, and for a claim the solver answers): holds.
- D6 (every claim of the trial is on the new form, nothing narrowed another way): holds.
- D7 (each claim false over its group is fixed in the wording or `pending`): holds as C4 left it; C5's reader may find a word left out that a reader of the sentence would try, which reopens it.
- D8 (`--claims` prints each reading; a test holds one of each kind): holds.
- D9 (stamps: a changed sentence, claim or group fails until confirmed, a new root fails nothing): the tests hold; `--check` reads no stamp until C5 writes the first ones, so C5, open.
- D10 (a reader that wrote none of them compares every sentence and group; the differences listed here): C5, open.
- D11 (a page edit runs no claim's words, a changed claim runs alone): holds.
- D12 (time with no pass kept): C6, open.
- D13 (`docs/meta/grammar-tables.md`): holds.
- D14 (`prose-claims.md#found`): C7, open.
- D15 (`npm run engine-diff -- --diff`): held at C4's end, with 0 differences; run it again only if C5 changes `src/parse/`, `src/interpret/` or a row.
- D16 (`npm run build`): C7, open.
- D17 (`npm run verify -- --since origin/main`): C7, open.

Clusters:

- C4 (D6, D7): landable. Done.
- C5 (D9, D10): landable.
- C6 (D12): landable.
- C7 (D14, D16, D17): landable.

Forecast: 3 phases, as the story's size says; phase 3 takes C5 to C7.

## Done items that hold

- D1: phase 1; `src/grammar/claims.test.ts`, *the claim types refuse what no claim can mean*.
- D2: phase 1; the same file, *a sentence's forms are tried or in a frame, and what it says of a group has a fill of that group*.
- D3: phase 1; the same file, *a limit is in the sentence, and leaves a word out*.
- D4: phase 1; the same file, *a rule the claim lists leaves its words out …*.
- D5: phase 1; the same file, *the first of two frames …*, and `src/grammar/claims-solved.test.ts`.
- D6: phase 2; the gate `onGroups` is gone, so the checks of `src/grammar/claim-checks.ts` read every sentence, and `npm run claims` has 0 failures.
- D7: phase 2; no new false claim: the 3 pending ones are those of the trial, and every other word left out has a rule or a reason.
- D8: phase 1; `src/grammar/claim-reading.test.ts`.
- D11: phase 1; `scripts/lib/claims-run.test.ts`.
- D13: phase 1; the sections `#claims`, `#claims-groups`, `#claims-left-out`, `#claims-reading` and `#claims-stamps`, with the `…x` rule under `#claims-words` from phase 2.
- D15: phase 2; `tmp/logs/engine-diff.txt`, 0 differences.

## Closed files

- `src/grammar/types.ts`
- `src/grammar/claims.ts`
- `src/grammar/claim-checks.ts`
- `src/grammar/claim-words.ts`
- `src/grammar/claim-reading.ts`
- `src/grammar/claim-reading.test.ts`
- `src/grammar/claim-stamps.ts`
- `src/grammar/claim-stamps.test.ts`
- `src/grammar/claims.test.ts`
- `src/parse/slot-match.ts`
- `scripts/lib/claims-run.ts`
- `scripts/lib/claims-run.test.ts`
- `scripts/grammar-rows.ts`
- `scripts/grammar-rows.test.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

1. C5 (D9, D10): `data/claim-stamps.csv`, `scripts/lib/grammar-rows-claims.ts` (the early return of `stampLines` on an empty file goes), and the claims, groups and sentences a reader finds different: the `claims` lines of the grammar files under `src/grammar/`, `src/grammar/word-groups.ts`, and the grammar pages.
2. C6 (D12): `scripts/claims.ts`, `scripts/lib/build-jobs.ts`, `src/grammar/claims-solved.test.ts`. Perhaps nothing to change: see **Facts**.
3. C7 (D14, D16, D17): `docs/backlog/epics/prose-claims.md` (its `#found`), `docs/meta/grammar-docs.md` if it says how a claim is written.

## Open files

- `src/grammar/word-groups.ts`: open for what C5's reader finds.
- `scripts/lib/grammar-rows-claims.ts`: `stampLines` returns nothing while `data/claim-stamps.csv` has no line; C5 takes that out.

## Facts

**How a claim is written** is in `docs/meta/grammar-tables.md#claims-groups` and `#claims-left-out`. `as` is a role job, `hosted` (`bl-`), `beforeNoun` (`gl-`) or `bare`, and is left out for a group with one place. Each claim is one line of its grammar file, so a claim is found by its quote with `grep -n`.

**For C5.** `npm run grammar-rows -- --claims [PAGE]` writes each reading to `tmp/logs/grammar-rows-claims.txt`: give the readers that text and nothing else, split by page over a few subagents, since it covers 163 sentences and 348 claims. `npm run grammar-rows -- --confirm-claims PAGE|PAGE#ID|group:ID` stamps. A changed claim is checked with `npm run claims` (26 s with no pass kept, a few seconds after) and, when it has `given`, `npm test -- src/grammar/claims-solved.test.ts` (about 60 s).

**Where C4 dropped a limit.** The converter dropped each old limit that the sentence does not state, so many claims are now wider than before. Expect *the claim says more* for some, such as those on sake words (`sakes.md`, `for-a-sake.md`: every stance vowel, where the old fills had two), and settle each by a limit with a quote or by leaving it.

**Groups added in phase 2:** `rangeHook`, `hookedJoin`, `restrictor`, `stance` (the overlay stances; `thWord` keeps *any `/th/` word*), `heldChannel`, `timeHinge`, `closedRoot`, `compound`, `nameInstance`, `abilityWord`, `prefixedWord`, `errorBound`. `contentWord` also has the phrases *word* and *listed occasion*, and the places `adverb`, `stance` and `nextDescriber`. `lateral` is now the words with the `th` seam alone (`seam: "th"`, which `src/parse/slot-match.ts` learned to read; no row uses it).

**Words left out that the reader should judge** (a rule explains each, but would someone who read the sentence try it?): `hostedJob` on numbers after a relation root, `locative-relations.md#locative-relations` (`al blral` is taken, `hegalom blral` is refused); `hingeStack`, `dependents.md#hinges`; `zoneKind`, `contrary-to.md#contrary-to-stance`; `degreeNumber` and the other `/w/` rules, `stacked-markers.md#stacked-markers`; `channelOffsetSign`, `dated-channel.md#counting-from-now`.

**Rules listed without a judgment of their own:** the converter listed every rule of a first frame (`firstLeavesOut`), and in every claim the five rules that refuse a word because it points back to nothing the frame has said: `numberResumeUnbound`, `resumeSenseName`, `asOfResumeUnbound`, `tagUnbound`, `topicUnbound`.

**For C6.** With no pass kept, `npm run claims` took 25.7 s on its own, on the new claims. In this phase's baseline build, `claims` ended after 55.0 s and the slowest job, `test`, after 222.9 s (`tmp/logs/build-last.log`); that run had every pass kept, so measure one with `tmp/cache/claims.json` moved aside before D12 is called held. The solver's 5 parts took 9 to 14 s each.

**For C7.** No sentence was reworded in C4, so `prose-claims.md#found` gets only what C5 finds. Three gaps of the parser, the reader and the solver are in `docs/backlog/follow-ups.md` under this story's name.

The start baseline of phase 2 was built with `--harness`.

## Decisions settled

- Autonomous, code shape: a word's place in the frame (`as`) is no limit, since the frame is what puts the word there.
- Autonomous, code shape: *refused wherever it stands* is `enforceWord`, the parser's own check of one word, and not a list kept by hand.
- Autonomous, code shape: the words the first frame refuses are listed apart (`firstLeavesOut`) from those the second refuses (`leftOut`), because a word the first refuses is one the sentence says nothing of, and one the second refuses may make it false.
- Autonomous, code shape: stamps are lines of `data/claim-stamps.csv`, sorted by section, and not part of a claim, so that the stories of `prose-claims.md` that run side by side rarely meet in one line.
- Autonomous, writing: a noun, verb or adjective is a word on `-l`, `-m` (a noun also on `-n`), since a word on `-r` is a pointer. `contentWord` takes every ending.
- Autonomous, code shape: a frame that writes `-x` right after its gap (`…x`) is tried only on words with no `-x` of their own, like the letter a place gives, and not by a limit in each claim.
- Autonomous, writing: a phrase that compares with a group and claims nothing of it (*as any displaced `-r` differs*), and *no hinge*, are in `NO_GROUP`.
- Autonomous, code shape: a slot can ask for the lateral seam (`seam: "th"`), since no other field tells `gewuhothazozon` from the compound `gewuhoxazozon`.
