# gap-classes-short-replies: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 2 ended: C1 landed (the act frame stays on the sentence). C2, the rebuild, is not started.

Story `gap-classes-short-replies.md`, design `engine-gap-classes.md#short-replies`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | the spike: the rebuild tried on the `same` pairs of `reading.shortReply` and on the three items, each reply kind recorded as rebuilt or left to the splice | C2 | open, not started |
| D2 | `rebuildReplies` reads the rebuilt sentence for each kind the spike keeps, and the splice code for those kinds is gone | C2 | open |
| D3 | `yel el blar zahelan vowurol. el blagayul.` gives the reply no `detail place hookJob:extraNoun el of blank blar` | C2 | open |
| D4 | `zalazun d[zazozon vozuyel] varuyol. hal.` and the full sentence are a `same` pair of `reading.shortReply` | C2 | open |
| D5 | a reply that fills a blank in a clause-join member keeps the join, and no member keeps the question's act frame | C2 | open |
| D6 | an act word before a clause join gives its act frame to the sentence: `yal vehohel xan vowurol.` and `vehohel xan vowurol.` are `same`, and no variant trip is `different` for it under `edge:force` | C1 | holds |
| D7 | `docs/meta/interpreter.md` says how a short reply is read, and names each kind that keeps the splice | C3 | open |
| D8 | `npm run grammar-rows -- --check` passes | C4 | open (0 findings after C1) |
| D9 | `npm run engine-diff -- --diff` shows only short replies changing | C4 | open |
| D10 | `npm run round-trip -- --check` passes | C4 | open (holds at 2434 after C1) |
| D11 | `npm run verify -- --changed` passes | C4 | open |

## Done items that hold

- D6: phase 2, C1. The `same` pair is a witness of row `sentence.clause.midJoin` (`src/grammar/joins/clauses.ts`), which `npm run grammar-rows -- --check` reads. `npm run round-trip -- --variants` gives 12 `different` trips under `edge:force`, none a clause join (Facts).

## Closed files

- `src/parse/boundaries.ts`, `src/parse/boundaries.test.ts`
- `src/grammar/joins/clauses.ts`, `src/grammar/speech/turns.ts`
- `src/interpret/translate-links.ts`, `src/interpret/solve-questions.ts`
- `src/interpret/evaluate.ts`, `src/interpret/run.ts`, `src/interpret/host.ts`
- `src/interpret/coverage.ts`, `src/interpret/coverage.test.ts`
- `src/game/host.ts`, `src/game/compose.test.ts`
- `src/realize/clause-join.ts`
- `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/speech-moves.md` (section stamps only)

## Clusters left

1. **C2, a reply read as its full sentence** (D1, D2, D3, D4, D5). Size about 73k by `outline --cluster`. Files: `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/read.ts` (the call at line 988, `readClause` at 828), `src/parse/scope.ts` (a scope record for a rebuilt clause: `scopeOf`, `collectClause`, lines 608-661), `src/grammar/fill-ask.ts` (the `same` pairs of `reading.shortReply`, lines 91-98), `src/interpret/solve-replies.test.ts`, `src/realize/replies.ts` and `src/realize/replies.test.ts` (`saidPart`, where it leans on the splice's shared objects).
2. **C3, the page** (D7). File: `docs/meta/interpreter.md`: reader rule 9 (line 54) for the reply, and the host contract for C1 (Open files).
3. **C4, the checks** (D8, D9, D10, D11): `npm run grammar-rows -- --check`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check` (then `--lower`), `npm run verify -- --changed`.

## Open files

- `src/parse/scope.ts`: C1's edit is in (the comment in `collectClause`, line 639). C2 still adds what a rebuilt clause's scope record needs (`scopeOf`, `collectClause`).
- `docs/meta/interpreter.md`, not opened yet. C3 makes both edits in one pass:
  - reader rule 9 (line 54): how a short reply is read, and each kind that keeps the splice;
  - the host contract (`## The host`, line 145): a step's `Action` holds `sentence`, and `refer` is given `sentence`, for a member of a commanded clause join (Facts). The Boundaries section (line 68) lists no cell, so it needs no edit.

## Facts

- The start baseline ran with `--harness` on `41c16f047`, and phase 2 kept that record.
- **C1 as landed.** The `member` row of `BOUNDARIES` has `outerFrames: passes("nesting", CLAUSE_JOINS)`: a clause-join member's scope record holds none of the turn's edge frames (the act frame, calls, interjections). They are on the sentence's reading alone. A member's tones and binders have columns of their own and are still copied.
- **A member's act, for a reader.** A reader that needs a member's act takes it from the sentence. `stepVerb(reading, sentence = reading)` and `eachRoles(reading, sentence = reading)` (`src/interpret/evaluate.ts`) read the force from `sentence`; `shape` passes the command it started on down to each member. `commandBeyond(reading, force, host, top = true, sentence = reading)` (`src/interpret/run.ts`) gives each member the outer force. `Action<E>` has `sentence: Reading` (always set: the step's own reading when it is no member), and `ReferCtx<E>` has `sentence?: Reading` (`src/interpret/host.ts`). The game host applies the calls of `action.sentence` and finds the callee on `site.sentence ?? reading` (`src/game/host.ts`).
- `askedClaim` and `askedTerm` (`src/interpret/solve-questions.ts`) are deleted: no member holds a copy of the question's act word to strip.
- **D5 after C1.** No member holds the question's act frame any more, so a rebuilt reply's members need no cut of it. The top level's `carries` filter is still what drops the question's act frame from the reply.
- **Measured after C1:** `npm run grammar-rows -- --check` has 0 findings; `npm run round-trip -- --check` holds at 2434; `npm run engine-diff -- --diff` shows 5 `read` changes and no `solve` or `realize` change (`yol vehohel xen / xan / xel / xam vowurol.`, `yel zazozon vowurol xam zalazun veruvol.`). These five are C1's and stay in D9's diff beside C2's reply changes. The phase's full `verify` failed on one test, `src/interpret/coverage.test.ts`, which pinned the act word on a member; it is fixed, and `npm run verify -- --changed` passed after the fix.
- Today's state of the story's pairs (`sameReadings`; probe `npx --no-install tsx tmp/scratch/gcsr/same.ts tmp/scratch/gcsr/pairs0.txt`, each line `A | B`, untracked and maybe gone): D6's pair is `same`; D4's pair and each of the three items against its full sentence are `different`. The reply of `yel zar vowurol xal zogozel vehohel. zazozon.` is still an empty claim.
- `npm run round-trip -- --variants` gives 12 `different` trips under `edge:force` before and after C1, and none is a clause join: `fill-ask-jobs.md:37` (three), `fill-ask-jobs.md:99` (two), `fill-ask-jobs.md:287`, `questions.md:224`, `questions.md:337`, `sentence-linkers.md:121`, `sentence-linkers.md:163`, `topic.md:230`, `say-questions.md:198`. They are a statement word the realizer leaves out before a blank, a reply or a linker, and are not this story's, unless C2's rebuild moves the reply ones.
- A reading's frames come from the resolve stage's scope records, keyed by clause (`ctx.scopes`, `src/interpret/read.ts`), and `scopeOf` sorts frames by `position` (the word's `at`, `src/parse/scope.ts` line 223). A rebuilt clause that reuses the question's and the reply's `LexWord`s needs a scope record of its own, and the reply's words sit later in the text than the words they are put before, so `position` needs the rebuilt order.
- C2, what the rebuild has to keep, from phase 1's read of `read-reply.ts` whole: `readClause` writes into `ctx` (`terms`, `lists`, `pairings`, `shares`, `dependents`, `titled`, `hookHosts`), so reading a rebuilt clause must not move a later sentence's pronoun off the question's terms; `recordPeople` keys `reply.people` by term, and a rebuilt reading has new terms, so key the swap by word; a chain of replies builds on the clause the reply before it rebuilt, so keep that clause by reading id; the realizer's `saidPart` (`src/realize/replies.ts`) tells said from carried parts.
- C2, the reply kinds `rebuildReplies` has today, each to be tried: a plain reply with no blank (added to the last main clause, `lastMain`); a blank filler, nested too (`holderOf`); a lone verb for `var`; a lone `vul` (`deny`, `denyPredicate`: `vul` becomes `gul` or `blul` after a claim with no verb, a word the reply never said); a `/w/` reply (`takeW`, `placeW`, `gradeFrame`); a citation for a `zar`, `dar` or `bar` blank (`cite`: a word with no role letter moves to a role); `om` + `bl-` alone (`placeUser`). The lone `vul` after a verbless claim and the citation are the likely splice-keepers, since the full sentence holds a word the reply did not say.
- A scoped verify runs only the tests that read a changed file. The test that failed the full `verify` read none of C1's files by its record, so a change to what the reader gives needs the full suite before it counts as green.

## Decisions settled

- **The member cell flips for every edge frame, not for the act frame alone** (autonomous, *following the grammar*; phase 1, landed in phase 2). [Clause joins](../../grammar/beginner/joins.md#clause-joins) says the act word at the start of the turn is about every clause in it, and the boundary table already has the way for that, `nesting`, which `standingOf` reads. A column for the act frame alone was tried first: it adds a column to all seven rows and to the learner cheat sheet's boundary table (`BOUNDARY_HEADERS`, `scripts/cheat-sheet-blocks.ts`) whose verdicts repeat `outerFrames` in every row. So a call and an interjection before a join also stay on the sentence.
- **The evaluator hands the host the sentence** (autonomous; phase 2). With no copy on a member, the walk reads a member's force from the command it started on, and the host needs the turn's calls for a member's step, so `Action` and `ReferCtx` name the sentence. A parent pointer on `Reading` was the other way: it makes a cycle through `claim.clauses`, and every tool that copies or compares a reading would have to skip it.

Open, none of them the user's:

1. **Which reply kinds keep the splice.** Class: review later (the epic names it so). Settled by the spike in C2.
