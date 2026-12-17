**Status:** IN PROGRESS, 2026-12-17, phase 1 ended; phase 2 fixes C5 and lands the story.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 | C1 | holds |
| D2 | C1 | holds |
| D3 | C2 | holds |
| D4 | C2 | holds |
| D5 | C2 | holds |
| D6 | C2 | holds |
| D7 | C5 | open: the invariant throws on a parsable reply |
| D8 | C3 | holds |
| D9 | C3 | holds |
| D10 | C2 | holds, as settled in decision 4 |
| D11 | C1, C2, C3 | holds |
| D12 | C5 | held at phase 1's end; recheck after C5 |
| D13 | C5 | held at phase 1's end; recheck after C5 |

## Done items that hold

- D1, D2: phase 1 C1; `src/interpret/solve-places.test.ts`.
- D3, D4, D5, D6: phase 1 C2; `src/interpret/read-reply.test.ts` and `reading.mjs` probes.
- D8, D9: phase 1 C3; row `landmarkListDenial` accepts.
- D10: `src/interpret/solve-claims.test.ts` (decision 4); `npm run sweep -- --diff` kept 5504 -> 5515, no new `noRow`.
- D11: phase 1's full verify (coverage test) passed.

## Closed files

- `docs/grammar/beginner/hooks.md`
- `docs/grammar/beginner/fill-ask-jobs.md`
- `docs/grammar/intermediate/set-joins.md`
- `docs/grammar/beginner/clause.md`
- `src/grammar/hooks/core.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/joins/lists.ts`
- `src/grammar/clause/core.ts`
- `src/parse/enforce-word.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/solve-questions.ts`
- `src/interpret/solve-places.test.ts`
- `src/interpret/solve-claims.test.ts`
- `src/interpret/solve-fns.test.ts`
- `src/parse/construction-trace.ts`
- `src/parse/construction-registry.test.ts`
- `src/realize/replies.ts`

## Clusters left

1. **C5, the one-predicate rule's gaps (D7, D12, D13).** `node scripts/reading.mjs "zalazun gorel blazozon el blohahal. vul."` throws the invariant at `src/interpret/read-reply.ts:564` (*no verb and no predicate*): the parser counts it a claim, but the reader puts the place on the subject, so `replyPredicates` finds neither the IDENTITY pair nor the place. Settle it in the reader (`src/interpret/read-terms.ts`) or in `replyPredicates`, so the reply denies one predicate per the Design; add the case to the D7 test in `src/interpret/read-reply.test.ts`; probe IDENTITY and `/ɡ/` claims with a place hook in one batch. Also `saysG` in `src/parse/verbless.ts` does not check that the shared `/ɡ/` ends the sentence, though its comment says so: `zoledel zagedal zal gerulol el blohahal.` is a `/ɡ/` claim to the parser while the reader denies its landmark; make the two agree. Then `npm run engine-diff -- --diff`, `npm run sweep -- --diff`, the full verify, and the landing.

## Open files

- `src/interpret/read-reply.ts`: `replyPredicates` and the two invariants at ~560-565.
- `src/interpret/read-reply.test.ts`: the one-predicate test.
- `src/parse/verbless.ts`: `saysG`.

## Facts

- New rows: `reading.placeDenial` (`src/grammar/hooks/core.ts`, classKey `joinSeries:u`, solve table row 75) and `landmarkListDenial` (`src/grammar/joins/lists.ts`, classKey `wordFamily:joinMarker`, predicate `enforceLocks`). Neither has `summary` or `taughtAt`: no parse emits their ids, and `lint:ageben` fails a registry construction used on no page.
- The solver writes a verbless place claim whose `firstPlace` landmark is a `u` list as `neg(be(z(..),w(dt(Hook,..,Landmark,..))))` per landmark (`deniableTerms` in `translate-helpers.ts`; `replaceTerm` swaps the landmark inside its place detail); a whole-list denial goes through row 4.
- `replyPredicates` (read-reply.ts): a `/ɡ/` word, `/ɡ/` list or IDENTITY pair in `claim.predicate`, denied by `deny()`; an empty denial already said is taken first; a place claim's `hookJob:extraNoun` detail (or one shared on the subject list), its landmark wrapped in `deny()` and its binder frames dropped; a shared `/ɡ/` only with no predicate and no place, moved to `predicate: [vul(word)]`.
- The realizer writes a landmark denial with a bare join (`zazozon el blohahal bul.`), which reads the same; `engine-diff` lists it under `realize: added`. Its other changes are the story's forms and their hook variants (243 differences at phase 1's end, log `tmp/logs/engine-diff.txt`).
- Every changed section's stamp was confirmed after the style pass; C5 changes no grammar page unless its fix needs one.

## Decisions settled

1. **What `blul` on a place claim's landmark claims.** The user's decision (2026-12-17): (a) plain denial, *Azozon isn't at the house*, nothing said about where Azozon is.
2. **Where decision 1 is built.** Autonomous, Following the grammar. The reading keeps the `u` join on the landmark list term, as verb and `/ɡ/` denials sit on their own terms; the solver's translation writes the plain denial.
3. **Which `bl-` join may follow a landmark list's bare join.** Autonomous, Following the grammar: only a `bl-` join of the `u` series (`blul`), as the story's Design says; any other `bl-` word there keeps `blNoHost`.
4. **A lone `vul` after a place statement.** Autonomous, Following the grammar: after `["zazozon el blohahal.", "vul."]` the solver answers `both` (the reply denies the statement, a clash), as after `zazozon vowurol. vul.`; D10's `yes` holds after the question form. The test asserts `both` for the statement.
5. **A denied shared `/ɡ/`.** Autonomous, Following the grammar (leaf C2, medium): it moves off the subject list into the predicate as `vul(word)`, denied for each member, as a denied verb is on a list subject.
