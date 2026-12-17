# gap-classes-short-replies: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

Story `gap-classes-short-replies.md`, design `engine-gap-classes.md#short-replies`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | the spike: the rebuild tried on the `same` pairs of `reading.shortReply` and on the three items, each reply kind recorded as rebuilt or left to the splice | C2 | open |
| D2 | `rebuildReplies` reads the rebuilt sentence for each kind the spike keeps, and the splice code for those kinds is gone | C2 | open |
| D3 | `yel el blar zahelan vowurol. el blagayul.` gives the reply no `detail place hookJob:extraNoun el of blank blar` | C2 | open |
| D4 | `zalazun d[zazozon vozuyel] varuyol. hal.` and the full sentence are a `same` pair of `reading.shortReply` | C2 | open |
| D5 | a reply that fills a blank in a clause-join member keeps the join, and no member keeps the question's act frame | C2 (after C1) | open |
| D6 | an act word before a clause join gives its act frame to the sentence: `yal vehohel xan vowurol.` and `vehohel xan vowurol.` are `same`, and no variant trip is `different` under `edge:force` | C1 | open |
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

1. **C1, the act frame stays on the sentence** (D6). Files: `src/parse/scope.ts` (`copied`, `collectClause`, lines 608-700), `src/parse/boundaries.ts` and `src/parse/boundaries.test.ts` (the `member` row's `outerFrames` cell), `src/grammar/speech/frames.ts` (the force family's boundary cells), the readers of a member's act frame it breaks (`src/interpret/kinds.ts`, `in-force.ts`, `standing.ts`, `translate-helpers.ts`, `translate-links.ts`, `equal.ts`, `host.ts`, `src/realize/acts.ts`, `frames.ts`, `claim.ts`), `src/interpret/read-clauses.test.ts`, `docs/meta/interpreter.md` (`## Boundaries`), the round-trip ratchet files under `src/round-trip/`.
2. **C2, a reply read as its full sentence** (D1 to D5: D1, D2, D3, D4, D5). Files: `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/read.ts` (the call at line 988, `readClause`), `src/parse/scope.ts` (a scope record for a rebuilt clause), `src/grammar/fill-ask.ts` (the `same` pairs of `reading.shortReply`, lines 91-98), `src/interpret/solve-replies.test.ts`, `src/realize/replies.ts` and `src/realize/replies.test.ts` (`saidPart`, where it leans on the splice's shared objects).
3. **C3, the page** (D7). File: `docs/meta/interpreter.md` (reader rule 9, line 54).
4. **C4, the checks** (D8, D9, D10, D11): `npm run grammar-rows -- --check`, `npm run engine-diff -- --diff`, `npm run round-trip -- --check` (then `--lower`), `npm run verify -- --changed`.

## Open files

None yet.

## Facts

- The start baseline ran with `--harness` on `41c16f047`.
- Today's state of the story's pairs (`sameReadings`, probe `tmp/scratch/gcsr/same.ts`): every one is `different`: D4's pair, D6's pair, and each of the three items against its full sentence.
- A member's act frame comes from `copied(reaching, "member")` in `collectClause` (`src/parse/scope.ts`): the `member` row's `outerFrames` cell is `passes("copy")`, so the turn's edge frames, the act frame among them, are copied into every member's scope record, and `copyScope` (`src/interpret/read-context.ts`) reads them from there.
- A reading's frames come from the resolve stage's scope records, keyed by clause (`ctx.scopes`), sorted by word position (`position`, `src/parse/scope.ts`), so a rebuilt clause needs a scope record of its own.

## Decisions settled

None yet.

Open at preflight, none of them the user's:

1. **Which reply kinds keep the splice.** Class: review later (the epic names it so). Settled by the spike in C2.
2. **How a member's readers learn the sentence's act once the frame is no longer copied into it.** Class: autonomous, *following the grammar* ([clause joins](../../grammar/beginner/joins.md#clause-joins): the act word at the start of the turn is about every clause in it). Settled in C1.
