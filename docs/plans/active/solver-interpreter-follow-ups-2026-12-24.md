# Solver and interpreter follow-ups: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 2 done.
**Landable cut:** C4: D3 and D4 hold through it, and items 1 to 5, 7 and 8 of D1 and D2.

## Work map

Item numbers count the story's bullets, Part 1 first (1 to 8), then Part 2 (9 to 15). All 15 were probed at the start and reproduced; items 1 and 15 are under the story's `## Dropped`.

- D1 (Part 1, every item fixed or dropped): items 1 to 5, 7 and 8 done in C1 to C4; item 6 in C5; open.
- D2 (Part 1, each fixed item's sentences are a test): as D1; open.
- D3 (Part 2, every item fixed or dropped): C6 to C11; holds.
- D4 (Part 2, each fixed item's sentences are a test, or the page says why): C6 to C11; holds.
- D5 (`npm run engine-diff -- --diff` changes only what a fixed item names): 2 differences after C4, both of a fixed item (item 4's `zual gogozel vezuvel thahum blarl. zogozer guzemel.`, item 8's `zazozon zalazun zal growamol.`); run again after the last cluster.
- D6 (`npm run round-trip -- --check` and `npm test` pass): both pass in phase 2's full `verify`; run again after the last cluster.
- D7 (`npm run verify -- --changed`): each cluster; open.

Clusters:

- C1 (D1, D2; items 1 and 2): landable. Done.
- C2 (D1, D2; item 3): landable. Done.
- C3 (D1, D2; item 4): landable. Done.
- C4 (D1, D2; items 5, 7 and 8): landable. Done.
- C5 (D1, D2; item 6): landable. An *if* hinge over several bound tags.
- C6 (D3, D4; item 9): landable. Done.
- C7 (D3, D4; item 10): landable. Done.
- C8 (D3, D4; item 11): landable. Done.
- C9 (D3, D4; item 12): landable. Done.
- C10 (D3, D4; item 13): landable. Done.
- C11 (D3, D4; items 14 and 15): landable. Done.

Forecast: one more phase, for C5, one past the story's size of 2.

## Done items that hold

- D3: items 9 to 14 fixed, item 15 under `## Dropped`.
- D4: `in-force.test.ts`, `match.test.ts`, `ask.test.ts`, `solve-fill.test.ts`, `index-roots.test.ts`, `labels.test.ts`, `run.test.ts`, `normalize.test.ts`, `equal.test.ts`, `standing.test.ts`, `src/search/search.test.ts`; item 15 on `docs/meta/interpreter.md#standing`.

## Closed files

- `src/interpret/in-force.ts`
- `src/interpret/match.ts`
- `src/interpret/labels.ts`
- `src/interpret/normalize.ts`
- `src/interpret/standing.ts`
- `src/interpret/reply.ts`
- `src/interpret/run.ts`
- `src/interpret/solve.ts`
- `src/interpret/steps.ts`
- `src/interpret/translate-ability.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/translate-links.ts`
- `src/knowledge/index-roots.ts`
- `docs/meta/interpreter.md`
- `docs/meta/interpreter-hosts.md`
- `docs/meta/structural-search.md`
- `src/interpret/translate-next-sentence.ts`
- `src/interpret/translate-members.ts`
- `src/interpret/translate-members.test.ts`
- `src/interpret/translate-speech-acts.test.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read-terms.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/joins/structure.ts`
- `src/grammar/relations/same-role.ts`

## Clusters left

- C5 (D1, D2, D5, D6, D7): `src/interpret/translate-conditions.ts` (`hinge`, `hingeParts`, `hingeSlots`), `src/interpret/translate-body.ts` (`universalBody`, `secondSet`, `setLiterals`), `src/interpret/translate-facts.ts` (`everyHingeMembers`), `src/interpret/translate-types.ts` (`Ctx.every`, `EveryHinge`), the row of the universal hinge in `src/grammar/` (`npm run solve-rows` finds it), `data/packs/core/`, `src/interpret/translate-universals.test.ts`

## Open files

- `src/interpret/translate-body.ts`: C5's edits only.
- `src/interpret/translate-universals.test.ts`: C5's test; `askNew(log texts, question)` asks a question with a new noun of its own.

## Facts

- **Item 6, the sentence:** `zual zwal dual dwol vohurol thohem blarl zwar dwor velobal.` is left as `noRow joinSeries:everythingBut`. Two things refuse it in `src/interpret/translate-body.ts`. A `zual` with a tag and no kind is a *ranged* set (`universalSet`, row 88), and `rangeRow` keeps a ranged set off a hinge; `ctx.every`, which `hingeParts` needs, is set only for a kind with no leftovers. And `secondSet` (the frame `frames.universalToo`, its variable `Y`, its premises from `setLiterals`) gives a hinge nothing to run over.
- **How a hinge over one set works:** `universalBody` puts `X` in the list's place and sets `ctx.every = { list, kind }`. `hingeParts` takes each pronoun of the condition whose antecedent the set binds (`boundBy`, `resumesKind`) as `X`. `hingeSlots` names the slots `c(Id,X)` and `o(Id,X)`. `hinge` pushes to `tr.everyHinges`, and `everyHingeMembers` builds each member's two slots, their pool terms and its conditional, for each individual with `isa(M, K)` in `tr.terms`.
- **What C5 has to add:** slots over both variables, `c(Id,X,Y)` and `o(Id,X,Y)`, built only for the bindings that some claim of the log gives, as the item says (every pair or triple of individuals would grow the program fast). The matcher can give them: match the condition's claim, its bound pronouns as blanks, against each pooled claim.
- **The core pack** (`data/packs/core/`): its rule about giving follows one participant only (someone who is given something holds something). Once C5 has a row, write it over both, so that she holds what she was given.
- **`src/interpret/translate-universals.test.ts`:** `askNew(log texts, question)` asks a question with a new noun of its own.
- **C3:** a hinge's or a channel's next sentence is put in the frame's `hosted` before the program is written (`fillStandIns`), so a hinge over two sets gets the `thohem blarl.` form with nothing more to do. A sentence the hinge says as so (*because*) is claimed on its own when its hinge has no row.
- **C4:** `unrowed` in `src/interpret/translate.ts` refuses a claim with a denied list on a detail that the claim is not denied through (`undeniedLandmark`). `Translator.term` reads the link of each pronoun in a list it writes as `ls(..)`.
- **An ability in a condition has no row since C2**, so a hinge or a *because* over one is left whole.
- **C1:** a set's owner is `detail(X, D)` in the body, from `kindOwners` in `translate-body.ts`; a hinge or a holder's view over such a set has no row.
- **After a row edit:** `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, then `npm run grammar-rows -- --render --write`, then `--confirm` the sections it names. `npm run solve-rows` prints the table; `docs/meta/solver.md` holds no copy.
- **Probe files:** `node scripts/reading.mjs probe FILE`, one file per cluster; people are `zazozon`, `zalazun`, `zahelan`.

## Decisions settled

- Item 1 is dropped (autonomous, *Following the grammar*): `universals-domains.md#not-every` makes a second `/ɡ/` word after `zual` and its kind a property of every member.
- An ability is written in a clause of an *and* join and in a content sentence, and has no row in a condition, an *or* item or a step (autonomous, *Following the grammar*): its term there would say the act.
- A blank's own words limit what it binds, and the solver's fill job joins the claim that says them of the filler (autonomous, *Following the grammar*, `interpreter.md#matching`).
- A clause of a rank join is `scoped` in standing, not claimed (autonomous, medium): `verb-and-stance-joins.md#vp-clause-forms` gives a priority and never says that the clauses happen.
- A quote's words stay *told by someone* (autonomous, medium): no table or page says which verbs are of saying.
- An answer names someone else's *I* only when the log has a name for them, and is left out otherwise (autonomous, *Following the grammar*, `here-there.md#deixis`).
- After a period, only the same speaker's next plain sentence is a hinge's clause (autonomous, *Following the grammar*, `sentence-linkers.md#past-a-period`): a new act word, a linker or another speaker's sentence takes no part. The time hinges follow the same rule.
- A denied landmark after a word that is no extra-noun hook has no row, rather than a denial of the one place (autonomous, medium): no page says what `blul` denies after `hedam` *between*, and the item allows either. It covers `habam` *before* and `ue` lists too, which gave the same wrong *yes*.
- Item 5's list closes with `zol`, a rank and no *or*, so its test asks the ranked sentence back; the denial that leaves *he ran* is tested on `zel` (autonomous, *Following the grammar*, `rank-joins.md#rank-joins`).
- A joined subject with any kin number relates each member to each other one (autonomous, *Following the grammar*, `generations.md#kin-generations`).
- `xan` and `xun` stay apart from `xevewom` in a command (autonomous, *Following the grammar*): `sentence-linkers.md#sentence-linkers` says that `xevewom` stops nothing.
