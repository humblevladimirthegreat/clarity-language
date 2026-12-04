# P3: what the row units reported

The four grammar files under `src/grammar/` hold 98 rows (`grammar-rows --check`: 0 findings; `--lint`: 0). Each list below is input for P4 and for the sitting after it: **Differences** for open decision 3, **Fields** and **Kept as code** for open decision 2. Every repro was run on the engines as they stood at P3; recheck before acting on one.

## join-relations.ts (R1)

26 construction rows: `token.joinRelationG`, `token.joinRelationH` (partner, reads, compare, solve), four `sentence.*.boundJoinTail*` placements, the 20 `overlay.*.{g,h}` rows with their jobs. No family row (a join-relation is no frame). `--page join-relations.md`: 29 of 29 named.

**Differences**

1. *On a join-relation `-n` does not mark a name*: `npm run -s reading -- 'zugedal gan bluwedal.'` gives `pred gan (named) {relation lexReading:joinRelation job:include gan of bluwedal}`. With a verb (`zuhunam gan blazozon vowurol.`) there is no mark.
2. The realizer has no rule for a join-relation without its partner, which the page, parser and reader allow: `npm run -s realize -- view 'zugedal gan.'` gives `gap:noRule … joinRelationWord terms.ts:551`; `'zazozon han vowurol.'` gives `gap:noRule … hostedOf details.ts:181`.
3. P1's D1 and D2 are resolved on the page (it now allows the bare form). Still accepted: `zugedal gan gelazem bluwedal.`, `zazozon han bal vowurol.` (a plain `/b/` is its own role, not the partner); both are accept witnesses.
4. `tokens.ts:446` sends `/th/` to `joinRelationH`, but no overlay row has `th` (`than` is `th-and.named`), so the row says `h` only.
5. The four `boundJoinTail` ids are anchored on this page, but any host uses them (`hewem`, `gewem`, `thahum`).
6. `un.h` glosses `refusing`, `un.g` `against`; one job, `against`.

**Fields**: `Slot` cannot say a `bl-` hosted prefix, or *a join word* (`set: "parser.JOIN_SERIES"` used; `JOIN_ENDINGS` is not exported and lives in `gloss-inverse.ts`); `Reads` has no field for where the detail attaches (`g` on the noun's term or as the predicate, `h` on the claim); `prefer.preferSlot` is a free string (`beforeVerb`) that nothing checks; no field for a realizer gap, the `(named)` mark, or tying `partner.count: 1` to the placement that fills it. Solver: both token rows `noRule`; the program holds the detail by spelling inside row 1's term (`dt("lexReading:joinRelation","han",alazu,w)`), not by job.

**Kept as code:** none.

## discourse-hooks.ts (R2)

26 construction rows: `sentence.leftEdge.Hook` (the slot template), `sentence.hookUnit.Hook` (after a clause join, class `hookJob:discourse`), `hookDiscourseStack`, `sameRoleSides`, 16 `hook.*` rows with job and solver action, and 6 `open` rows for the `-n` hooks (`an on en un aon aen`). `--page discourse-hooks.md` finds 0 ids (the ids anchor at `hooks.md#discourse-hooks`).

**Differences**

1. *The hook comes after any vocatives and interjections*: `al yazozon zalazun vowurol.` parses and reads the same as `yazozon al zalazun vowurol.`.
2. *No other two-vowel hook opens a sentence*: `aon zalazun vezuvel.`, `aen …`, and `an`, `on`, `en`, `un` parse with a bare gloss; reading `link discourse edge:hook "aon"` with no job; solver `left t:0.0 unused edge:hook`. Also accepted after a clause join.
3. A hook before the join: `zazozon vowurol al xam zalazun vezuvel.` parses as in-clause `including` with nothing on its right.
4. A second hook after a clause join: `zazozon vowurol xam al el zalazun vezuvel.` reads a discourse link for `al` plus `detail hook hookJob:clause el of zalazun`; at the front, `al el …` gives two discourse links. The page states the second hook only at a sentence's opening.
5. A hook after a linker: `xahom al zalazun vezuvel.` reads `al` as an in-clause hook with nothing on its left.
6. A later clause's hook: `zazozon vowurol xam el zalazun vezuvel.` gives `left t:0.0 noRow clauseJoin`; `translate-links.ts` tests only `edge:hook`, so a later-clause hook never keeps, withdraws or excepts.
7. `oer`, `uar`, `uor` at the front fail with `stackedHookResume` (`ranges.md#ranges`), not `hookDiscourseStack`; the `hookDiscourseStack` message is stale (it omits `-m`, `-r`, `aom`, `aem`).
8. `er al …` and `al er …` compare as the same reading, though `interpreter.md:229` says the first covers the second.
9. Not this page's: the reading of `wemem al zalazun vowurol.` shows no trace of `wemem`.

**Fields**: `SlotTemplate` is a strict sequence; the left edge is `(call | polar | w* hook)* (act act? (w* hook)*)? body`, which needs a choice repeated in any order, a group, and an exclusion. `Slot` has no set for act words (`closed.turn` lacks `yam`, `yem`), calls, or the six `-n` hooks, and cannot say *the same role as the phrase after*. Nothing says a hook with `/b/` right after it is another construction (shown by a `differ` pair). One `placement` and one `reads.classKey` per row, so the second slot is a row under `sentence.hookUnit.Hook`, which other pages own: whether a job of a construction gets its own row id is for the sitting. `Reads` has no field for the discourse slot (`sentenceBefore`) or the link's `to` (`reach: "priorSentence"` used); `PLACEHOLDERS` has no id for the `to` reading (`withdraws` written `on(@to)`); no `Compare` value for *the matcher ignores this link*; no field for what a second hook reads as; one cite per row, though the left-edge row rests on three sentences.

**Kept as code:** `hookJob` (`hook-jobs.ts:129`), which job a hook after a join gets; `excepted` (`translate-links.ts`), the solver's work for `ul` / `um`.

## holder.ts (R3)

3 construction rows (`word.xFamily.holder`, `holderSeamW`, `holderSeamSpeaker`), the `holder` family row (`wrap`, `composesWith`, `asks: true`, `inShortReply: "dropped"`, `compare: "byRoot"`, `prefer: { preferSlot: "afterRoles", implied: "carried" }`), and 14 pair exceptions, among them `stance.may` over `holder` (MAY as the seam word). `--page holder.md`: 18 of 43 named; the 25 left are seam-word pairs (stance × 13 families, notional × 12).

**Differences**

1. *Only the seven channels and MAY take a holder*: `zalazun theyumazozon vudurul.` parses as `th-NOTIONAL-Azozon` (the slot uses `parser.HOLDER_HOST_KINDS`).
2. *Each clause has one holder*: `zalazun theyomazozon thebamalazun vudurul.` parses; the solver gives `left noRow xFamily:holder`.
3. A non-host with a seam is not rejected: `zalazun thagomazozon vudurul.` and `zalazun thememazozon vudurul.` parse as unlisted stems, so the *only* claim has no reject witness.
4. The page gives these a meaning under a holder and the solver leaves each `noRow`: a second channel (`zalazun theyomazozon thugem vudurul.`, `overlay:evidential:th`), PLAN (`zazozon thebamazozon thagom vowurol.`), sake (`zazozon vezuyol thawethom theyomazozon.`), *although* (`zazozon vowurol theyomalazun thezem blerulal.`), attitude (`zalazun theguyom theyomazozon vudurul.`, `slot:th`). Also `noRow`, with no page sentence: mirative, ability, phase, residue, contrary, a NOTIONAL host.
5. `solver.md` row 16 lists `{ holds(view(H, neg(T))) } :- on(Id).` for a holder on MAY; for `zalazun thomamazozon vudurul.` the program has only `{ holds(view(H,T)) }` and `holds(may(view(H,T)))`. R4 found the same.
6. Realizer row 77: a carried holder does not read the same as a stated one (`zalazun theyomazozon vudurul. zalazun theyomazozon vezuvel.` against `… zalazun vezuvel.`, `carriedFrame` links); `holder.md#naming-a-holder` says the bare claims go on giving that person's view. Neither `same` nor `differ` states it.
7. `realizer.md` row 73 names PLAN, WANT and DECISION hosts; `zazozon thagomazozon vowurol.` reads `frame unknown lexReading:unknown`.
8. The matcher ignores the holder (m31): against `zalazun theyomazozon vudurul.`, `yel zalazun theyom vudurul.` and four other variants match nothing, while `yel zalazun vudurul.` matches.

**Fields**: (1) the seam-word pairs: `PairException` is solver-only and `MemberRow.cases` reaches only its own family, so holder.ts cannot name the 25 (options: count them once stance and notional rows exist; a holder-row field for the owned set; drop seam cases from `--page holder.md`; R3 leaned to the first or last, medium); (2) no placeholder for the host channel (`via(Id, clues)` stated as `rules: "data"` on `stance.channel` over `holder`); (3) `PairException` cannot say *the member carrying the seam*, and its `over` / `under` runs opposite to the scope order for the holder (R4 wrote holder over MAY for the same pair; the orchestrator kept holder.ts's entry); (4) no slot for the holder stem (vowel-initial root, `-n` / `-r` / `-l` (+`x`), pronoun roots, the speaker root); (5) one `predicate` per row, and the main row needs two; (6) neither `status` fits a rejection row (`allowed` used); (7) `composesWith` is by family: the hinge composes for *if* and *because* only; (8) no field for m31's `filterDropsEnding`; (9) `compare` holds one value (by referent when both sides resolve, else by root); no `Compare` value for *frame values equal* (m29); no gloss-label field (rows 105, 115); `preferSlot` is a free string with no slot vocabulary. `solve.rules` repeats the wrap over row 1.

**Kept as code:** `orderPair`, `isHolderSeamW` (`classify.ts`); `H` stands for `holderOf`.

## every-program.ts (R4)

28 `everyProgram` rows, the solver's `GENERIC` block in order (the `.to` rows are the seven-argument say forms), cited on `solver.md`. `src/grammar/every-program.test.ts` checks that the rows, joined, equal `translate({readings: []}).program` minus `ownProgram` (comments and `fired` / `used` twins dropped), with no switch and with all three. `GENERIC` is not exported; exporting it (`translate.ts`) would let the test compare against it directly.

**Differences**: `solver.md` states only the plain *against* rule; the engine also writes the `fits(Q, T)` form (row cited with no quote).

**Fields**: a trace id on `SolverRule` (`widen`, `place`, `requires`, `bans`, `against`), from which rows could also yield the twins; a condition on `EveryProgramRule` (`VIEW_SAY` is written only when a reading holds a say word in a view); headless constraints (`:- clash(P).` and the `solve.ts` job rules); `PairException` cannot name a pair's other side beyond a family, so holder over an *or* list and the discourse hook rows 42 and 44 cannot be stated.

**Kept as code:** none.
