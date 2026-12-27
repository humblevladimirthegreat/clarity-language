# claims-intermediate-rest: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done.
**Landable cut:** C12: D1 to D7, D9 and D10 hold through it (D1, D2, D3, D4, D5, D6, D7, D9, D10).

## Work map

All 149 rule sentences of the 30 pages have claims, compared by readers and stamped, and the pages are listed as claimed. What is left is the time of the parser's claims, and the landing.

- D1 (every rule sentence has a claim or a `noise` verdict): holds
- D2 (a `noise` verdict says why): holds, none was given
- D3 (a reader compared each, in two rounds at most): holds
- D4 (every `untestable` reason says what no tool can check): holds
- D5 (every false claim is fixed in the wording, or `pending`): holds
- D6 (`prose-claims.md#found`): holds
- D7 (the pages are in `claimedPages`): holds
- D8 (no part of the claims takes longer than the build's slowest other job): C13, open: the parser's second part takes longer than `docs:publish`
- D9 (`engine-diff --diff` shows no changed reading): holds, run again if C13 touches an engine
- D10 (`npm run build` passes): holds, by the full `verify`
- D11 (`verify --since origin/main` passes): C13, open: run at the landing

Clusters. C1 to C12 are done.

- C1 (D1, D2, D3, D5): landable, done.
- C2 (D1, D2, D3, D5): landable, done.
- C3 (D1, D2, D3, D5): landable, done.
- C4 (D1, D2, D3, D5): landable, done.
- C5 (D1, D2, D3, D5): landable, done.
- C6 (D1, D2, D3, D5): landable, done.
- C7 (D1, D2, D3, D5): landable, done.
- C8 (D1, D2, D3, D5): landable, done.
- C9 (D1, D2, D3, D5): landable, done.
- C10 (D6, D7, D9, D10): landable, done but for the time and the landing, which C13 takes.
- C11 (D3, D4): landable, done.
- C12 (D1, D3, D5, D7): landable, done.
- C13 (D8, D11): landable. The time of the parser's claims, the epic's `#time`, the landing.

## Done items that hold

- D1: phase 1, `npm run grammar-rows -- --claims` (Intermediate: 354 rule sentences, 0 with no claim)
- D2: phase 1
- D3: phase 1, `npm run grammar-rows -- --check` names no sentence to compare
- D4: phase 1
- D5: phase 1
- D6: phase 1
- D7: phase 1
- D9: phase 1, `npm run engine-diff -- --diff`: 0 differences
- D10: phase 1, the full `verify` (PASS, 0 new)

## Closed files

- every file under `src/grammar/`, `src/grammar/claim-checks.ts` and `src/grammar/claims.ts` among them
- every grammar page
- `docs/meta/grammar-tables.md`, `docs/backlog/follow-ups.md`, `docs/backlog/ideas/root-cause/claim-forms-by-letters.md`

## Clusters left

- C13 (D8, D11): `scripts/lib/claims-shard.ts`, `scripts/lib/claims-shard.test.ts`, `docs/backlog/epics/prose-claims.md`
  1. Find why the parser's fork runs about 70 s longer than the first part on as many words (*Facts*), and fix it.
  2. Time both jobs with no pass kept (`npm run claims -- --no-cache`, `npm run claims -- --solver --no-cache`) against `docs:publish` in a build under the same load; `uptime` first, since other sessions build on this machine.
  3. `prose-claims.md#time`: rows for this story, and the last two paragraphs, which speak of *the two stories left* and 220 sentences: 71 are left, for `claims-advanced`. The comment on `SPLIT` in `scripts/lib/claims-shard.ts` gives times too.
  4. The landing: the epic's Status line gets *Story `claims-intermediate-rest.md` landed <date>.*, then the full `verify`, `npm run verify -- --since origin/main --reuse`, and the steps of `conducting land-story`. The unit worktree C11 is merged: `npm run unit-worktree -- remove C11`.

## Open files

None.

## Facts

- **The time, 2026-12-27, no pass kept.** 3,403 claims for the parser, on 685,600 words, in 2 parts, and 1,535 for the solver, on 117,200 words, in 4:
  - with one process of another session beside it: the solver 96, 104, 104 and 94 s; the parser 100 and 166 s
  - with more beside it (load 5 to 7): the parser 156 and 227 s
  - `docs:publish`: 120 s in this phase's full `verify`, 143 s in the last build before it, 200 s in the baseline, with other work beside it. No run had the machine alone.
- **The two parts hold the same work:** 368,000 and 361,000 words before repeats go, by `dealShares`, which deals claims in turn. So the deal is not the cause.
- **What I suspect, not tested:** in `scripts/lib/claims-shard.ts`, `claimsInParts` finds the words of the fork's claims, sends them, then tries its own part with one `await setImmediate()` a claim. A fork's words are too many for one write, and the rest go out only on those turns, so the fork may still get its claims late. If so, wait until the message is sent (the callback of `child.send`, in `forkJob`) before the first part starts. Log when the fork gets its claims before you change anything.
- `SPLIT.parser` is `{ perPart: 400, fewest: 1, most: 2 }`: `most` is held by memory, about 0.7 GB a fork, and a build peaks at 14.6 of 16 GB.
- Root-cause idea: `claim-forms-by-letters.md`, on `claim-checks.ts`, written with the third widening of that check.
- Approach check: `claim-forms-by-letters.md`: kept, no work left in this story is another case of it.
- Approach check: the `untestable` reasons that name no rejection id: kept, C11 built the general change.

## Decisions settled

- **The user's (2026-12-27): the check reads `bl` and `gl` as part of a word, and a number with its role letter (`w#N`).** Built in C12, with a test for each form.
- **Autonomous (general fix or case by case): the claims are written sentence by sentence,** and a claim can say that a word is none (C11).
- **Autonomous (wording): *At this stage, only a `ra` or `ru` number takes `yo` or `yu`.*** The sentence was false for `w+-5%`, which Advanced teaches; the `_` label's sentence was fixed the same way.
- **Autonomous: no claim tries a number that starts at its point (`g+.5%`).** One reader asked for it and another called it more than the sentence says. No page speaks of it, and a follow-up holds it.
