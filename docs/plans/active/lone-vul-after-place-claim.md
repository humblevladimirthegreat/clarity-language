**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 | C1 | open |
| D2 | C1 | open |
| D3 | C2 | open |
| D4 | C2 | open |
| D5 | C2 | open |
| D6 | C2 | open |
| D7 | C2 | open |
| D8 | C3 | open |
| D9 | C3 | open |
| D10 | C2, C4 | open |
| D11 | C1, C2, C3, C4 | open |
| D12 | C4 | open |
| D13 | C4 | open |

C1, C2 and C3 share no file, so each runs as a leaf; C4 is the owner's close.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, a place claim denied with `blul` (D1, D2, D11).** `src/grammar/hooks/core.ts` (a new row near the extra-noun rows, ~190-240), `src/interpret/translate-body.ts:1-60` (`deniedLists`), `src/interpret/translate.ts:340-445` (`detail`, `claim`), `src/interpret/translate.ts:796-1010` (`body`, `substituted`), `src/interpret/translate-helpers.ts:340-380` (`claimTerms`, `placeOf`, `replaceTerm`), a solver test file of its own (not `solve-claims.test.ts`), `docs/grammar/beginner/hooks.md:409-507` (extra noun) and `:572-735` (Practice).
2. **C2, the lone `vul` reply (D3, D4, D5, D6, D7, D10, D11).** `src/interpret/read-reply.ts` (`rebuildReplies` 434-477, `deny` 277-290, header 1-25), `src/interpret/read-reply.test.ts`, `src/parse/verbless.ts` (`verblessClaim`), `src/grammar/fill-ask.ts:30-120` (row `reading.shortReply`), `docs/grammar/beginner/fill-ask-jobs.md:178-327` and Practice `:328-492`, `src/interpret/solve-claims.test.ts:41-47`.
3. **C3, whole-list denial of a landmark list (D8, D9, D11).** `src/parse/enforce-word.ts:160-232` (the hosted-list loop that throws `blNoHost`), a new row in `src/grammar/joins/lists.ts` (near `sentence.bCoordPart.standaloneJoin`, ~562), `src/grammar/clause/core.ts:256-269` (`reserved.blNoHost`, rejects kept), `src/parse/enforce-rows.test.ts` if it lists the row, `docs/grammar/intermediate/set-joins.md:54-104` and Practice `:259-398`.
4. **C4, the owner's close (D10, D11, D12, D13).** Merge the leaves, `npm run grammar-rows -- --render --write` and the other post-merge generators, the style tail on the three sections, `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the full `verify`.

## Open files

none.

## Facts

- The start record for `engine-diff` and `sweep` was saved by this phase's start baseline (`--harness`).
- Today `zazozon el blohahal blul.` reads `detail place hookJob:extraNoun el of list blul(blohahal)`: the detail's `hosted` is a list term with `values {series: u, ending: l}`, one part, and a `joinSeries:u` polarity frame. The solver writes it as `be(z(azozo),w(dt("hookJob:extraNoun","el",ls(<id>,place),w)))`, so it answers `yes` to `zazozon el blohahal.` and to `zazozon el blohahal blur.`: the denial is lost.
- `zazozon el blohahal blezahol blal blul.` parses today as `blul(blal(blohahal, blezahol))` (a `bCoord` with a standalone `bl-` join); `… bal blul.` throws `blNoHost` in `enforce-word.ts` because a bare `/b/` join sets `list = false` and the next `bl-` word has no host.
- `rebuildReplies` returns at `if (!main.verb && main.predicate.length !== 1) return;` (read-reply.ts:455). A place claim keeps its landmark in `claim.details` (`firstPlace(claim)` in `src/interpret/host.ts:306`), and a shared `/ɡ/` sits on the subject list term as a `shared distribute adjective` detail.
- `deny(vul, term)` in read-reply.ts wraps a term in the reply's `vul` list, or, for a list, appends an empty part with the reply's join (whole-list denial), or replaces a denial already there.

## Decisions settled

1. **What `blul` on a place claim's landmark claims.** The user's decision (2026-12-17): (a) plain denial, *Azozon isn't at the house*, nothing said about where Azozon is.
2. **Where decision 1 is built.** Autonomous, Following the grammar. The reading keeps the `u` join on the landmark list term, as verb and `/ɡ/` denials sit on their own terms, so the reply's rebuilt reading and the one-sentence form are the same structure; the plain denial is built in the solver's translation, which writes a verbless place claim whose landmark is a `u` list as the denial of the place claim (each member denied, *neither … nor*; a whole-list denial after a join, *not both*).
3. **Which `bl-` join may follow a landmark list's bare join.** Autonomous, Following the grammar: only a `bl-` join of the `u` series (`blul`), as the story's Design says; any other `bl-` word there keeps `blNoHost`.
