---
{
  "epic": "follow-ups.md",
  "after": [
    "forms-job-role-letters-words"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes eight follow-ups of the reader, the translator and the interpreter's tools: dated channels and PLAN, the self-answer check, a `/w/` occasion word, `wordValues`' unused parameter, and `reading.mjs log`, `fillAnswers` and `run`.

Parts, in order: Part 1, The reader and the translator; Part 2, Interpreter tools.

Effort `xhigh`: Part 1 changes what the translator writes for dated PLAN and channel claims, a solver encoding that a mistake would pass unseen.

## Part 1: The reader and the translator

**Group:** Kind `other`, tier `review` (a change to output: readings and the solver's programs), cloud `true`, after `forms-job-role-letters-words` (it edits `src/interpret/read-context.ts` and `src/interpret/read-terms.ts`).

**Items:**

- 2026-12-20 (`solver-taught-rows`, phase 1): the self-answer check (`src/interpret/self-answer.ts`) leaves a `zuwen` statement's own question *unknown*, as the probe does for plain `zuwen vowurol.` then `? zuwen vowurol.`: the question's first person seems to be read for another speaker than the statement's. Rows 90 and 91 surfaced it as `self asserted:unknown overlay:clause_hinge:th` 3 to 14 in `npm run sweep -- --diff` (`zuwen vowurol thovam blarl zalazun vehohel.` and three more texts of `dependents.md`, `say-reasons.md` and the linking-clauses cheat sheet); `zazozon …` with the same hinge self-answers *yes*.
- 2026-12-20 (`rulings-zone-stance-words`, phase 1): a date on a channel dates the event in the claim as `dt("lexReading:number","")`, while `h_#22,7` writes `dt("lexReading:number",cd("22","7"))`: the reader's `channelDate` (`src/interpret/read.ts`) gives the claim detail no word, so `Translator.detail` (`src/interpret/translate.ts`) spells its value as the empty string, and `zazozon vowurol thevumalazun bl_#22,7.` does not answer a question with `h_#22,7`. Row 93's `at(Id, When)` carries the value beside it.
- 2026-12-20 (`rulings-zone-stance-words`, phase 1): a date on PLAN without `uom` (`zuwen thagom bl_#22,7 vudurul.`, dated-channel.md#counting-from-now) writes no `at(Id, When)`, though row 93 writes one for PLAN's date after `uom` and for every channel: the intention rows (row 56, `wrapOf` in `src/interpret/translate-say.ts`) do not call `channelFacts`.
- 2026-12-20 (`rulings-replies-ability-restrictors`, phase 1): a `/w/` occasion word before a `/w/` restrictor (`zazozon werulal wal guzemel.`, `restrictors.md#on-the-following-adjective-w`) is read as a `slot:w` degree detail of the adjective, with no occasion list on the `lexReading:restrictor:w` frame, where the page reads it as the restrictor's occasion (*sleepy only when it rains*); the realizer writes it back the same way, so the trip is ok and hides it.
- 2026-12-22 (`forms-job-closed-sets`, phase 6): `wordValues` in `src/interpret/read-context.ts` (near line 185) no longer reads its `tables` parameter, which its 17 callers still pass; drop the parameter.

**State at the refill:**

- Item 15: `reading.mjs probe` answers `? zuwen vowurol.` after `zuwen vowurol.` *unknown*, and the same with `zazozon` *yes*. The cause: `ask` in `src/interpret/self-answer.ts:124` logs the turn as speaker `"speaker"` (line 125) and calls `readQuestion(log, question, tables)` (line 129) with no `speaker`, and `readQuestion` (`src/interpret/log.ts:299`) gives the question's sentences the speaker `options.speaker ?? "\u0000question"` (line 306), so the question's `zuwen` is another person.
- Item 18: the program of `zazozon vowurol thevumalazun bl_#22,7.` holds `at("t:0.0",cd("22","7"))` but the claim's detail `w(dt("lexReading:number",""))`, and `? zazozon vowurol h_#22,7.` answers *unknown*. `channelDate` (`src/interpret/read.ts:264`) pushes the detail with `words: []` (line 270), so `Translator.detail` (`src/interpret/translate.ts:404`) spells its value empty.
- Item 19: the program of `zuwen thagom bl_#22,7 vudurul.` holds no `at(…)` term. In `wrapOf` (`src/interpret/translate-say.ts:122`), only a channel reaches `channelFacts` (line 196; `channelFacts` at line 261); after `uom` the stance path calls it (line 323); PLAN's intention path does not.
- Item 23: `reading.mjs` reads `zazozon werulal wal guzemel.` as `pred guzemel {adjective slot:adj guzemel {degree slot:w werulal} (occasion lexReading:restrictor:w "wal")}`, and `realize -- view` writes it back (`trip: ok claim`). In `src/interpret/read-terms.ts` lines 405 to 420, only a degree word or a special number before the restrictor moves to its frame (`gradesRestrictorHere`, line 390); the comment at line 410 says an occasion word there is the restrictor's, but no code moves one. A restrictor's occasion list is made at `src/interpret/read-context.ts:347`; the realizer writes occasions in `src/realize/frames-occasion.ts` (`occasionWord`, line 36).
- Item 46: `wordValues` (`src/interpret/read-context.ts:186` to 214) reads no `tables`; its 17 callers pass it (`src/interpret/read-clauses.ts:20`; `src/interpret/read-terms.ts:245`, 270, 291, 293, 465, 653, 715, 726, 728, 740; `src/interpret/read.ts:110`, 746; `src/interpret/read-context.ts:296`, 437, 523).

**The change.**

1. (Item 15) Pass `{ speaker: "speaker" }` to `readQuestion` at `src/interpret/self-answer.ts:129`, the speaker `ask` logs the turn under.
2. (Item 18) In `channelDate`, give the pushed detail the label's word (`words: [label.word]`, or whatever field the `number` term keeps its word in), so `Translator.detail` spells `cd("22","7")` as it does for `h_#22,7`.
3. (Item 19) In `wrapOf`'s intention path, call `channelFacts(tr, <PLAN's frame>, ctx)` for a PLAN whose `/b/` holds a date, as the `uom` path does at line 323, so row 93 writes `at(Id, When)`.
4. (Item 23) In the branch at `read-terms.ts:411`, when the word right before the `/w/` restrictor is a `/w/` occasion word (no degree word), take its detail off the adjective and push it onto the restrictor frame's `occasions`; then make `frames-occasion.ts` write a `/w/` restrictor's occasion before it, so `zazozon werulal wal guzemel.` still round-trips.
5. (Item 46) Drop `tables` from `wordValues` and its argument at each of the 17 calls; leave a caller's own `tables` parameter where it still reads it.

**Files:** `src/interpret/self-answer.ts`, `src/interpret/read.ts`, `src/interpret/translate-say.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-context.ts`, `src/interpret/read-clauses.ts`, `src/realize/frames-occasion.ts`, and the tests the steps add.

## Part 2: Interpreter tools

**Group:** Kind `other`, tier `review` (a change to output: `reading.mjs log`), cloud `true`, after none.

**Items:**

- 2026-12-20 (retro of `solver-taught-rows.md`): `formatLog` in `src/interpret/cli.ts:296` glosses each turn alone (`glossOf(e.text, tables)`), so `reading.mjs log` prints a spurious *needs a landmark in play* gloss error for a point-back turn (`zerxual vezuvel.` after `zazozon el blohahal.`) whose landmark an earlier turn set; phase 2 spent a `parse.mjs` batch ruling it out. Gloss each turn with the turns before it in play, or mark the error as a gloss of the line alone.
- 2026-12-20 (`rulings-replies-ability-restrictors`, phase 1): the `fillAnswers` `why` line in `src/interpret/predicate-fns.ts:85` names only the blank's letter; `replyHookMismatch` now also compares the hook.
- 2026-12-21 (`engine-follow-ups-2026-12-20`, phase 1, leaf C10): in `run` (`src/interpret/run.ts`), the branch for a turn that adds neither a rejection nor an entry cannot be reached: `appendTurn`'s `reread` always appends the turn to `entries`, and every other exit adds a rejection, so the message fix of that branch has no test; drop the branch for an invariant, or give `run` a seam for `appendTurn`.

**State at the refill:**

- Item 16: `node scripts/reading.mjs log` on the turns `zazozon el blohahal.` and `zerxual vezuvel.` prints `gloss no gloss: zerxual: a hooked join on hook -r needs a landmark in play …` for the second turn, whose reading links `anaphor:landmark "zerxual"`. `formatLog` (`src/interpret/cli.ts:293`) glosses each turn alone through `glossOf` (line 260, `morphGlossLine(text, tables, { strict: true })`, line 296); `MorphGlossOptions` (`src/parse/morph-gloss.ts:73`) takes no context.
- Item 26: the `why` of `fillAnswers` (`src/interpret/predicate-fns.ts:85`) reads *its letters against the blank's across sentences*, though `fillAnswers` also checks the hook (`replyHookMismatch`, `src/parse/resolve.ts:1195`).
- Item 41: in `run` (`src/interpret/run.ts`), the test at line 401 (`log.rejected.length > session.log.rejected.length || !entry`) has a side no turn reaches, a turn that adds neither a rejection nor an entry, whose error is `"not logged"` (line 404); `appendTurn` (`src/interpret/log.ts:185`) either appends the turn or rejects it.

**The change.**

1. (Item 16) Mark the error as the line's alone: when `glossOf` fails for a turn the log holds, print `gloss (this line alone) no gloss: …`. One way, since the turn parsed in its context and no gloss function takes the turns before it; a gloss in context would need one.
2. (Item 26) Extend the `why` at `predicate-fns.ts:85`: *… its letters against the blank's across sentences, and a hooked `bl-` blank's hook (`replyHookMismatch`)*.
3. (Item 41) Drop the unreachable side for an invariant: when `log.rejected` grew, return the parse outcome as now; when it did not and `entry` is missing, fail through `invariant(cond, message)` (`src/assert.ts`), naming the broken invariant (`appendTurn` neither logged nor rejected the turn). One way: an invariant needs no seam in `run` for a case `appendTurn` cannot make.
4. Update `src/interpret/cli.test.ts` for step 1 if it holds a log's gloss line.

**Files:** `src/interpret/cli.ts`, `src/interpret/cli.test.ts`, `src/interpret/predicate-fns.ts`, `src/interpret/run.ts`.

## Definition of Done

- Part 1: `node scripts/reading.mjs probe <file>` on a probe file the phase writes in `tmp/scratch/` with four cases: `zuwen vowurol.` / `? zuwen vowurol.`; `zazozon vowurol thevumalazun bl_#22,7.` / `? zazozon vowurol h_#22,7.`; and `zazozon vowurol thevumalazun bl_#22,7.` and `zuwen thagom bl_#22,7 vudurul.` with `--terms at` (each `yes`, and an `at(…)` term in both programs)
- Part 1: `node scripts/reading.mjs 'zazozon werulal wal guzemel.'` (`werulal` in the restrictor's occasions)
- Part 1: `npm run realize -- view 'zazozon werulal wal guzemel.'` (`trip: ok`)
- Part 1: `npm run sweep -- --diff` (the 3 to 14 `self asserted:unknown` lines of item 15 gone)
- Part 1: `npm run engine-diff -- --diff`
- Part 2: `npm test -- src/interpret/cli.test.ts`
- Part 2: `npm test -- src/interpret/run.test.ts`
- `npm run verify -- --changed`
