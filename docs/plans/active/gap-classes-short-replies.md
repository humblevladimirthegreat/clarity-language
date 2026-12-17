# gap-classes-short-replies: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 3 ended: the first part of C2 landed (a reply is read as its full sentence, a clause rebuilt on the tree, with the splice behind it for what it leaves). The rest of C2 is the realizer's 26 new gaps in `engine-diff` and taking the splice out.

Story `gap-classes-short-replies.md`, design `engine-gap-classes.md#short-replies`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | the spike: the rebuild tried on the `same` pairs of `reading.shortReply` and on the three items, each reply kind recorded as rebuilt or left to the splice | C2 | holds (the list is under Facts) |
| D2 | `rebuildReplies` reads the rebuilt sentence for each kind the spike keeps, and the splice code for those kinds is gone | C2b | open: the kinds are rebuilt, the splice code is still there as their fallback |
| D3 | `yel el blar zahelan vowurol. el blagayul.` gives the reply no `detail place hookJob:extraNoun el of blank blar` | C2 | holds |
| D4 | `zalazun d[zazozon vozuyel] varuyol. hal.` and the full sentence are a `same` pair of `reading.shortReply` | C2 | holds |
| D5 | a reply that fills a blank in a clause-join member keeps the join, and no member keeps the question's act frame | C2 | holds |
| D6 | an act word before a clause join gives its act frame to the sentence: `yal vehohel xan vowurol.` and `vehohel xan vowurol.` are `same`, and no variant trip is `different` for it under `edge:force` | C1 | holds |
| D7 | `docs/meta/interpreter.md` says how a short reply is read, and names each kind that keeps the splice | C3 | open |
| D8 | `npm run grammar-rows -- --check` passes | C4 | open (0 findings after phase 3) |
| D9 | `npm run engine-diff -- --diff` shows only short replies changing | C4 | open: 26 texts go from realized to a gap (C2b) |
| D10 | `npm run round-trip -- --check` passes | C4 | open (holds at 2434 after phase 3) |
| D11 | `npm run verify -- --changed` passes | C4 | open (passed after phase 3's last code commit) |

## Done items that hold

- D1: phase 3. The rebuild was tried on every `same` pair and on the three items; **Facts** lists each kind rebuilt and each left to the splice, with the reason. C3 moves the list to `docs/meta/interpreter.md`.
- D3: phase 3, the test *a filler stands where its blank stood, with its hook and inside a clause join* (`src/interpret/read-reply.test.ts`).
- D4: phase 3. The pair is a `same` pair of row `reading.shortReply` (`src/grammar/fill-ask.ts`), which `npm run grammar-rows -- --check` reads.
- D5: phase 3, the same test: both replies keep the join, the filler is in the member that held the blank, and no member holds an `edge:force` frame.
- D6: phase 2, C1. The `same` pair is a witness of row `sentence.clause.midJoin` (`src/grammar/joins/clauses.ts`).

## Closed files

- `src/parse/boundaries.ts`, `src/parse/boundaries.test.ts`
- `src/grammar/joins/clauses.ts`, `src/grammar/speech/turns.ts`
- `src/interpret/translate-links.ts`, `src/interpret/solve-questions.ts`
- `src/interpret/evaluate.ts`, `src/interpret/run.ts`, `src/interpret/host.ts`
- `src/interpret/coverage.ts`, `src/interpret/coverage.test.ts`
- `src/game/host.ts`, `src/game/compose.test.ts`
- `src/realize/clause-join.ts`
- `src/parse/scope.ts` (C2 exports `isWord` and `wordsUnder`; a rebuilt clause needs no other change there)
- `src/grammar/fill-ask.ts` (D4's `same` pair)
- `src/mind-map/build.ts`
- `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/speech-moves.md`, `docs/grammar/beginner/fill-ask-jobs.md` (section stamps only)
- `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv` (written by `npm run round-trip -- --variants --lower`)

## Clusters left

1. **C2b, the realizer's gaps and the splice out** (D2, D9). Files: `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/read.ts` (the loop at `replyReader`, and the `rebuildReplies` call after it), `src/realize/replies.ts`, `src/realize/meaning.ts` (`project`), `src/realize/replies.test.ts`, `src/interpret/solve-replies.test.ts`. Two steps, in order:
   - the 26 texts `npm run engine-diff -- --diff` lists as *realized to gap* (Facts): find each kind's cause with `npm run realize -- view '<text>'` and the realize job of `engine-diff`, and fix it in the realizer or leave that kind to the splice;
   - then take out of `read-reply.ts` the splice of each kind `reply-clause.ts` rebuilds (Open files).
2. **C3, the page** (D7). File: `docs/meta/interpreter.md`: reader rule 9 (line 54) for the reply, and the host contract for C1 (Open files).
3. **C4, the checks** (D8, D9, D10, D11): `npm run grammar-rows -- --check`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check` (then `--lower`), `npm run verify -- --changed`.

## Open files

- `src/interpret/reply-clause.ts`: the rebuild. Remaining: whatever the 26 gaps need; its header comment names the splice as the fallback, to reword when a kind leaves it.
- `src/interpret/read-reply.ts`: still whole, as the fallback. `rebuildReplies(result, readings, text, skip)` skips the ids in `skip` (the replies `replyReader` rebuilt). Once the gaps are settled, delete what only rebuilt kinds use. A lone `vul` after a claim with no verb needs `loneDenial`, `replyPredicates`, `deny`, `denyPredicate`, `swapShared`, `swap`, `reaches` and `rebuild` with `merge` under it, unless C2b reads the carried clause with `replyReader` and then calls `denyPredicate` on the new reading. `placeW` and `gradeFrame` stay for a `/w/` reply on a `/th/` word, `cite` for a range blank, `placeUser` goes.
- `src/interpret/read.ts`: the loop reads each body as said, then asks `replies(ui, bi, said, marks)`; the `rebuildReplies(result, out, text, full)` call after the loop stays while any kind keeps the splice.
- `src/realize/replies.ts`, `src/realize/meaning.ts`: `saidPart` takes the carried parts from `carriedParts(view)` when the reader rebuilt the reply, and from object identity with the sentence before otherwise; `project` sets `replyTo` both ways. The identity path stays while the splice does.
- `src/interpret/read-reply.test.ts`: five tests were reworded for the rebuild (frame order, the order pair's anchor, no shared objects, `people`); add a test for each kind C2b moves.
- `docs/meta/interpreter.md`, not opened yet. C3 makes both edits in one pass:
  - reader rule 9 (line 54): how a short reply is read, and each kind that keeps the splice;
  - the host contract (`## The host`, line 145): a step's `Action` holds `sentence`, and `refer` is given `sentence`, for a member of a commanded clause join (Facts). The Boundaries section (line 68) lists no cell, so it needs no edit.

## Facts

- The start baseline of phase 3 ran with `--harness`; the record is of `41c16f04`, the fork from `main`.
- **The rebuild is on the tree, not on the text or the reading.** `ParseResult` holds no source text and no tokens, and a word's `at` is its index among the words, so a text rebuild is not possible in the reader. `replyReader(result, ctx, readClause)` (`src/interpret/reply-clause.ts`) returns `(ui, bi, reply, marks) => Reading | undefined`: `reply` is the body's reading as said, and the result is the reading of the rebuilt clause, or none for a sentence that is no reply and for a reply it leaves to the splice. It builds the clause from the earlier clause's units with `edit(value, puts)`, which copies only the path to each swapped part (a unit put as a list is spliced into its unit list), gets scope records from `clauseScopes` over one made-up turn (the reply's left edge, one body), and calls `readClause` with a `Ctx` whose `scopes` are those records, whose `dependents` are empty, and whose `terms`, `lists` and `hookHosts` are `Reread` maps: a word of the rebuilt clause counts as unread until it is read again, and a lookup of a word not yet read finds what the earlier sentences read.
- **Positions.** While the rebuilt clause's scope records are made and it is read, each of its words has `at` set to its place in the rebuilt clause, and each `HUnit.closes` is mapped the same way; both are put back in a `finally`. `Build.keys` gives each word put in a place between two positions of the earlier clause (`place`); every word of the reply in the rebuilt clause must have one (an invariant throws).
- **Later sentences.** After the read, `ctx.terms`, `ctx.lists` and `ctx.hookHosts` take the entries of the reply's own words, so a later pronoun finds a reply's word in the rebuilt reading and a carried word where it was said. `marks` are the lengths of `ctx.pairings` and `ctx.shares` before the body was read as said; the rebuild cuts both back to them.
- **What a rebuilt reply carries** is no longer the earlier reading's objects. `carriedOf(reading)` (`reply-clause.ts`) gives `{ from: ReadingId, parts: Set<object> }`: the frames, stance lists, details and claim terms (a list's members too) that hold no word the reply said; in a turn's later sentence the turn's edge words count as carried. Three consumers read it: `project` (`src/realize/meaning.ts`, which sets `replyTo` and `carriedParts(view)`), `saidPart` (`src/realize/replies.ts`), and the mind map (`src/mind-map/build.ts`, which marks them drawn). `Reading.people` is set from the sentence each person word was said in.
- **D1, kinds rebuilt** (each read by `replyReader`): a blank's filler, where the blank is its phrase's own word, a verb, a predicate, a `/ɡ/` list or an `/h/` word, nested in a dependent or a join member too; an adjective blank on a noun with a one-adjective reply; a hosted `/b/` blank with a one-noun reply; a hook's blank with the reply's hook, which keeps the earlier hook's job; a reply with no blank, on the last main clause alone; a lone `vul` after a clause with a verb; a `/w/` reply whose host is the blank, the predicate adjective, or a `/ɡ/` or `/h/` word or a hook; a citation after `zar`, `dar` or `bar`; `om` + `bl-` alone with one `om` + `bl-` before it.
- **D1, kinds left to the splice**, each with its reason: a lone `vul` after a claim with no verb (the full sentence holds `gul` or `blul`, a word the reply never said); a `/w/` reply that grades a `/th/` word (a clause has no place for `/w/` before `/th/`: `welazem thebam zazozon vowurol.` leaves the `/w/` word unplaced); a `/w/` reply whose host holds no `/w/` words in the tree, such as a verb; a citation after a range blank (the blank is a hook word, and no phrase stands in its place); a reply whose added `/h/` word would land right before the earlier sentence's restrictor and become its occasion (`har zahelan vowurol. hanurul.`); a reply with a dependent of its own after a clause that has one; a reply after one the splice rebuilt (no tree holds what that one says). The review-later decision on this list is not settled until C2b's gaps are.
- **Readings that differ from the full sentence said whole, by design:** a blank answer keeps its `answer` link, which the full sentence has none of, so `sameReadings` says `different` for `yel zar vowurol. zazozon.` against its full sentence; a carried resume keeps the antecedent it had where it was said (`zodozer welazem gelazem. wamezem gelazem.`).
- **Measured after phase 3:** `npm run grammar-rows -- --check` 0 findings; `npm run round-trip -- --check` holds at 2434; `npm run round-trip -- --variants --check` holds, lowered to ok 6732 and `edge:force` 65; `npm run verify -- --changed` passed. The phase's full `verify` failed on three causes, each fixed and checked by its own rerun: the stamp of `fill-ask-jobs.md#short-replies`, three variant trips (`yal / yol / yul har zahelan vowurol. hanurul.`, the occasion case above), and `src/mind-map/audit.test.ts`.
- **`npm run engine-diff -- --diff` after phase 3:** 251 differences: 214 *realize: spelling and gloss changed*, 26 *realize: realized to gap*, 11 *read: output changed* (C1's five and reply texts). The 26, all short replies (`grep 'realized to gap' tmp/logs/engine-diff.txt`):
  - `noParse answer:answer` (5): a `/w/` reply to an asked restrictor, `yel war guzemel zazozon. wal.` and its `wael`, `waol`, `wel` and `wer` variants;
  - `noParse edge:force` (4) and `noParse edge:vocative` (4): a citation with an act word or a call, `yel zar vowurol. yam azozon.`, `yel zar vowurol. yal azozon.`, `yel zar vowurol. yalazun azozon.`;
  - `noSpell lexReading:restrictor` (6): `yel zahelan vowurol vul. har.` and its variants;
  - `noSpell overlay:may:th` (3) and `noSpell edge:force` (2): `yel / yol / yul zodozel gelazem. thomam.`, `yal zodozel gelazem. thomam.`, `yal zahelan vowurol vul. har.`;
  - `noRule slot:newMember` (2): `yal / yol zazozon vowurol ul blar. ul blarl zalazun vezuvel.`
  `npm run realize -- view 'yal zodozel gelazem. thomam.'` gives `trip: ok` and writes `thomam.`, so the gaps are in what the realize job of `engine-diff` does beyond that trip; that job was not read in phase 3.
- **C1 as landed.** The `member` row of `BOUNDARIES` has `outerFrames: passes("nesting", CLAUSE_JOINS)`: a clause-join member's scope record holds none of the turn's edge frames (the act frame, calls, interjections). They are on the sentence's reading alone. A member's tones and binders have columns of their own and are still copied.
- **A member's act, for a reader.** `stepVerb(reading, sentence = reading)` and `eachRoles(reading, sentence = reading)` (`src/interpret/evaluate.ts`) read the force from `sentence`. `commandBeyond(reading, force, host, top = true, sentence = reading)` (`src/interpret/run.ts`) gives each member the outer force. `Action<E>` has `sentence: Reading` (always set), and `ReferCtx<E>` has `sentence?: Reading` (`src/interpret/host.ts`). The game host applies the calls of `action.sentence` and finds the callee on `site.sentence ?? reading` (`src/game/host.ts`).
- `askedClaim` and `askedTerm` (`src/interpret/solve-questions.ts`) are deleted.
- `npm run round-trip -- --variants` gave 12 `different` trips under `edge:force` before and after C1, none a clause join; phase 3's rebuild made five more variant trips ok.
- A scoped verify runs only the tests that read a changed file, so a change to what the reader gives needs the full suite before it counts as green. The probe `npx --no-install tsx tmp/scratch/gcsr/same.ts tmp/scratch/gcsr/pairs0.txt` (each line `A | B`, untracked and maybe gone) prints `sameReadings` for each pair.

## Decisions settled

- **The member cell flips for every edge frame, not for the act frame alone** (autonomous, *following the grammar*; phase 1, landed in phase 2). [Clause joins](../../grammar/beginner/joins.md#clause-joins) says the act word at the start of the turn is about every clause in it, and the boundary table already has the way for that, `nesting`, which `standingOf` reads.
- **The evaluator hands the host the sentence** (autonomous; phase 2). With no copy on a member, the walk reads a member's force from the command it started on, and the host needs the turn's calls for a member's step, so `Action` and `ReferCtx` name the sentence.
- **The rebuild works on the tree** (autonomous; phase 3). The design leaves the level to the spike. A parse holds neither its text nor its tokens, so the reader cannot write the full sentence and parse it; the tree's units are in spoken order and hold the words themselves, so a clause built from them is read by the same `readClause`, with the scope table's own order pairs.
- **A reply the rebuild has no place for falls back to the splice, never to a guess** (autonomous; phase 3). `replyReader` returns none and `rebuildReplies` reads the reply as before, so no reply's reading got worse while the kinds move one at a time.

Open, none of them the user's:

1. **Which reply kinds keep the splice.** Class: review later (the epic names it so). The spike's list is under Facts; it is settled, and logged, once C2b knows whether any of the 26 gaps sends a kind back to the splice.
