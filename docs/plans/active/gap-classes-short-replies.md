# gap-classes-short-replies: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 ended: the map, and C1 tried and taken back out. No engine change is committed.

Story `gap-classes-short-replies.md`, design `engine-gap-classes.md#short-replies`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | the spike: the rebuild tried on the `same` pairs of `reading.shortReply` and on the three items, each reply kind recorded as rebuilt or left to the splice | C2 | open, not started |
| D2 | `rebuildReplies` reads the rebuilt sentence for each kind the spike keeps, and the splice code for those kinds is gone | C2 | open |
| D3 | `yel el blar zahelan vowurol. el blagayul.` gives the reply no `detail place hookJob:extraNoun el of blank blar` | C2 | open |
| D4 | `zalazun d[zazozon vozuyel] varuyol. hal.` and the full sentence are a `same` pair of `reading.shortReply` | C2 | open |
| D5 | a reply that fills a blank in a clause-join member keeps the join, and no member keeps the question's act frame | C2 (after C1) | open |
| D6 | an act word before a clause join gives its act frame to the sentence: `yal vehohel xan vowurol.` and `vehohel xan vowurol.` are `same`, and no variant trip is `different` for it under `edge:force` | C1 | open: tried, one reader left to fix (Open files) |
| D7 | `docs/meta/interpreter.md` says how a short reply is read, and names each kind that keeps the splice | C3 | open |
| D8 | `npm run grammar-rows -- --check` passes | C4 | open |
| D9 | `npm run engine-diff -- --diff` shows only short replies changing | C4 | open |
| D10 | `npm run round-trip -- --check` passes | C4 | open |
| D11 | `npm run verify -- --changed` passes | C4 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the act frame stays on the sentence** (D6). Files: `src/parse/boundaries.ts`, `src/parse/boundaries.test.ts`, `src/parse/scope.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/speech/turns.ts`, `src/interpret/translate-links.ts`, `src/interpret/kinds.ts`, `src/interpret/actions.ts`, `src/interpret/host.ts`, `src/game/compose.test.ts`, `docs/grammar/beginner/joins.md` and `docs/grammar/beginner/speech-moves.md` (section stamps only), `scripts/lib/test-doc-reads.json`. Its edits are under Open files.
2. **C2, a reply read as its full sentence** (D1, D2, D3, D4, D5). Files: `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/read.ts` (the call at line 988, `readClause` at 828), `src/parse/scope.ts` (a scope record for a rebuilt clause: `scopeOf`, `collectClause`, lines 608-660), `src/grammar/fill-ask.ts` (the `same` pairs of `reading.shortReply`, lines 91-98), `src/interpret/solve-replies.test.ts`, `src/realize/replies.ts` and `src/realize/replies.test.ts` (`saidPart`, where it leans on the splice's shared objects).
3. **C3, the page** (D7). File: `docs/meta/interpreter.md` (reader rule 9, line 54).
4. **C4, the checks** (D8, D9, D10, D11): `npm run grammar-rows -- --check`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check` (then `--lower`), `npm run verify -- --changed`.

## Open files

Phase 1 made C1's edits, found six tests failing, and restored every file, so the tree is as `main` left it. The edits, to make again (the diff may still be at `tmp/scratch/gcsr/c1.patch`, untracked; `git apply` it if it is there):

- `src/parse/boundaries.ts`, the `member` row (line 74): `outerFrames: passes("copy", CLAUSE_JOINS)` becomes `passes("nesting", CLAUSE_JOINS)`. Nothing else in the file changes.
- `src/parse/boundaries.test.ts`, line 29: `["member", "outerFrames", "copy", true]` becomes `["member", "outerFrames", "copy", false]` and `["member", "outerFrames", "nesting", true]`, with its comment; then `npm run test-doc-reads -- --write src/parse/boundaries.test.ts`.
- `src/parse/scope.ts`, the comment in `collectClause` (line 637): the turn's edge frames stay on the sentence and reach each member by nesting.
- `src/grammar/joins/clauses.ts`, row `sentence.clause.midJoin`: after `reject: [],` (line 232) add `same: [["yal vehohel xan vowurol.", "vehohel xan vowurol."]]`; in its row 50 `program` (line 206), the words *the act word's copy on each member, and on each clause of a list on the left, is stripped as the outer one is* no longer hold: no member holds a copy.
- `src/grammar/speech/turns.ts`, line 316: *On a clause list (row 50) the outer word and its copy on each member are used* no longer holds, the same way.
- `src/interpret/translate-links.ts`, the comment on `clauseList` (lines 373-374): the same wording.
- `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/speech-moves.md`: `npm run grammar-rows -- --confirm 'joins.md#clause-joins' 'speech-moves.md#speech-act-statement-question-command'` after the two row edits (it rewrites only the stamps).
- **Still to fix, the reason C1 came back out:** a member's reader that takes the act from the member's own frames. `statementKind` (`src/interpret/kinds.ts`, line 132) reads `reading.frames`, so a member of a commanded join is no command any more. Failing with the edits in: `src/game/compose.test.ts` (*runs a three-step xan sequence in order, with one Sure.*, *stops at a refused middle step, and the first step stays done*, *runs a xen backup after a refusal*, under *clause joins*) and the tests named *points back by resume: carry a book, then give the book to me gives the book carried* and *every and pointing back* (find their file with `grep -rl`). The member needs its sentence's act: find where the host walks a commanded join's members (`src/interpret/actions.ts`, `src/interpret/host.ts`, `src/game/`) and give each member the outer reading's act frames there, or give `statementKind` the enclosing reading.

## Facts

- The start baseline ran with `--harness` on `41c16f047`; phase 1 committed only this handoff.
- Today's state of the story's pairs (`sameReadings`; probe `npx --no-install tsx tmp/scratch/gcsr/same.ts FILE`, each line `A | B`, untracked): every one is `different`: D4's pair, D6's pair, and each of the three items against its full sentence.
- A member's act frame comes from `copied(reaching, "member")` in `collectClause` (`src/parse/scope.ts`): the `member` row's `outerFrames` cell is `passes("copy")`, so the turn's edge frames (calls, the act frame, interjections) are copied into every member's scope record, and `copyScope` (`src/interpret/read-context.ts`) reads them from there. A member's tones and binders have columns of their own and keep `copy`.
- **With C1's edits in**, measured in phase 1: D6's pair is `same`; `npm run grammar-rows -- --check` has 0 findings; `npm run round-trip -- --check` holds at 2434; `npm run engine-diff -- --diff` shows 5 `read` changes and no `solve` or `realize` change (`yol vehohel xen / xan / xel / xam vowurol.`, `yel zazozon vowurol xam zalazun veruvol.`). Read from the code and not run on its own: `standingOf` (`src/interpret/standing.ts`, line 313) takes an outer reading's frames for a member where the cell says `nesting`, and `clauseList` (`translate-links.ts`, line 385) tests the outer reading's act. The scoped verify that ran the six failing tests ran only the tests that read a changed file, so the full suite has not run with the edits in. The reply of `yel zar vowurol xal zogozel vehohel. zazozon.` is still an empty claim: that is C2's.
- `npm run round-trip -- --variants` gives 12 `different` trips under `edge:force` before and after C1, and none is a clause join: `fill-ask-jobs.md:37` (three), `fill-ask-jobs.md:99` (two), `fill-ask-jobs.md:287`, `questions.md:224`, `questions.md:337`, `sentence-linkers.md:121`, `sentence-linkers.md:163`, `topic.md:230`, `say-questions.md:198`. They are a statement word the realizer leaves out before a blank, a reply or a linker. D6 asks that none be `different` *for the clause join*, which holds; the 12 are not this story's, unless C2's rebuild moves the reply ones.
- A reading's frames come from the resolve stage's scope records, keyed by clause (`ctx.scopes`, `src/interpret/read.ts`), and `scopeOf` sorts frames by `position` (the word's `at`, `src/parse/scope.ts` line 223). A rebuilt clause that reuses the question's and the reply's `LexWord`s needs a scope record of its own, and the reply's words sit later in the text than the words they are put before, so `position` needs the rebuilt order.
- C2, what the rebuild has to keep, from reading `read-reply.ts` whole: `readClause` writes into `ctx` (`terms`, `lists`, `pairings`, `shares`, `dependents`, `titled`, `hookHosts`), so reading a rebuilt clause must not move a later sentence's pronoun off the question's terms; `recordPeople` keys `reply.people` by term, and a rebuilt reading has new terms, so key the swap by word; a chain of replies builds on the clause the reply before it rebuilt, so keep that clause by reading id; the realizer's `saidPart` (`src/realize/replies.ts`) tells said from carried parts.
- C2, the reply kinds `rebuildReplies` has today, each to be tried: a plain reply with no blank (added to the last main clause, `lastMain`); a blank filler, nested too (`holderOf`); a lone verb for `var`; a lone `vul` (`deny`, `denyPredicate`: `vul` becomes `gul` or `blul` after a claim with no verb, a word the reply never said); a `/w/` reply (`takeW`, `placeW`, `gradeFrame`); a citation for a `zar`, `dar` or `bar` blank (`cite`: a word with no role letter moves to a role); `om` + `bl-` alone (`placeUser`). The lone `vul` after a verbless claim and the citation are the likely splice-keepers, since the full sentence holds a word the reply did not say.

## Decisions settled

- **The member cell flips for every edge frame, not for the act frame alone** (autonomous, *following the grammar*; phase 1, not yet landed). [Clause joins](../../grammar/beginner/joins.md#clause-joins) says the act word at the start of the turn is about every clause in it, and the boundary table already has the way for that, `nesting`, which `standingOf` reads. A column for the act frame alone was tried first: it adds a column to all seven rows and to the learner cheat sheet's boundary table (`BOUNDARY_HEADERS`, `scripts/cheat-sheet-blocks.ts`) whose verdicts repeat `outerFrames` in every row. So a call and an interjection before a join also stay on the sentence.

Open, none of them the user's:

1. **Which reply kinds keep the splice.** Class: review later (the epic names it so). Settled by the spike in C2.
