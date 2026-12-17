# gap-classes-row-checks: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 ended after the preflight (the map's reads and probes reached the context threshold); phase 2 starts at C1.

**Order for phase 2.** C3, C4 and C5 share no file with C1, C2 or C6, and the D1 probe fails no row in their files once decision 2 holds, so they can go to leaves first, all three at once, before the owner opens C1; their reports then cost the owner little context.

Story `gap-classes-row-checks.md`, epic `engine-gap-classes.md#row-checks`.

## Work map

- D1: every accept witness of an allowed row holds a word one of its slots picks out, checked; failing rows settled (the seven `numeric.body.*` rows included). Clusters C1 (the check), C2 (number rows), C6 (other rows, wiring). Open.
- D2: a word row whose form also stands as a numeric prefix names its twin in `numeric-prefixes.ts`; a check holds each pair to the same slots. Clusters C1 (field and check), C2 (the pairs). Open.
- D3: a slot whose row runs at a site of one family states it, checked; `handDepth`, `handDepth.digitless`, `reading.*Scale` say `family: ["number"]`. Clusters C1 (check), C2 (rows). Open.
- D4: a test builds forms from slot values and fails on any rejection with no id; `zazozon waer guzemel.` fails with an id. Cluster C3. Open.
- D5: `daerth`, `blaerth` fail with a rejection id from a row. Cluster C4. Open.
- D6: one predicate names a `bl-` word token, used by the six list loops. Cluster C5. Open.
- D7: the two span sentences parse, the plain span after a hosted span is `blListItem`. Cluster C5. Open.
- D8: `spans-as-words.md` says a span stands as any item of a hosted or landmark list, with a witness on its row. Cluster C5. Open.
- D9: `grammar-rows -- --check` and `unassigned-rows -- --check` pass. Cluster C6 (last). Open.
- D10: `npm run build` passes. Cluster C6 (last). Open.
- D11: `npm run verify -- --changed` passes. Cluster C6 (last). Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the row checks (owner).** `src/grammar/check.ts`, `src/grammar/check.test.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/grammar/types.ts`. Settles the check halves of D1, D2, D3. The checks are written and tested on fixtures, and run by a probe (the untracked `tmp/scratch/d1-probe.ts` held the first draft: every allowed expanded row with slots, each accept witness parsed with `parseWithTables`, its words gathered with `visitResult`'s `word` and `join` handlers and its clause units from `enter`, a hook's job from its unit, then `slotMatches` / `unitMatches`); `checkGrammarFiles` calls them only in C6, once every row passes, so the build stays green between.
2. **C2, the number rows.** `src/grammar/numeric-prefixes.ts`, `src/grammar/numbers/special-values.ts`, `src/grammar/numbers/core.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/numbers/markers.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/knowing/channels.ts`, `src/grammar/comparatives/arity.ts`. Settles the number rows of D1 (the seven `numeric.body.*`, `numeric.approx`, the percent rows, `numberPlural`, `number.errorBoundPoints`), D2's pairs, D3's rows.
3. **C3, `/w/` ids and the slot-forms test (leaf).** `src/grammar/joins/verbs.ts`, `src/grammar/joins/relations.ts`, `src/parse/enforce-failure.ts` or the site that raises the ids, a new `src/grammar/slot-forms.test.ts`. Settles D4.
4. **C4, two vowels with `-rth` (leaf).** `src/parse/word.peggy`, `src/grammar/dependents/stand-in-vowels.ts`, the word-parser tests. Settles D5.
5. **C5, the `bl-` token predicate and spans in lists (leaf).** `src/parse/mark-context.ts`, `src/parse/enforce-word.ts`, `src/parse/grammar/package-rules.ts`, `src/grammar/spans/words.ts`, `docs/grammar/intermediate/spans-as-words.md`, their tests. Settles D6, D7, D8. Size about 82k by `outline --cluster`.
6. **C6, the other rows and the wiring (owner).** The grammar files the D1 probe still fails after C1 and C2 (about 20 rows: `hooks/discourse.ts`, `hooks/core.ts`, `knowing/holder.ts`, `knowing/core.ts`, `endings.ts`, `pronouns/resume.ts`, `pronouns/pointers.ts`, `sakes/core.ts`, `relations/as-of.ts`, `intention/ability.ts`, `feelings/*.ts`, `joins/universals.ts`, others the final check names); then `checkGrammarFiles` calls the C1 checks, `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, build and the full verify. Settles D1, D9, D10, D11.

## Open files

None.

## Facts

- The D1 probe over the 655 allowed rows with slots (2026-12-17): 283 have a slot the parser's slot reader cannot read (`checkSlot` refuses a set with no word part in `SET_PARTS`, `src/parse/slot-match.ts`); of the 372 it reads, 175 fail, about 140 of them because a set row's member row gets the member as its slot's `root` (`memberRow`, `src/grammar/expand.ts`), while `slotRoot` reads a content word's root (`abe` in `thabel`), not the set's part (the sense form `abel`). With that read as the set's part, 33 rows fail.
- The sets with no word part: every `overlay.*` set (part: the sense form, `overlayForm`), `closed.discourseHook`, `parser.EXTRA_NOUN_HOOKS` (the hook form), `closed.pronoun`, and the construction sets `parser.*_CONSTRUCTIONS` (`src/parse/construction-sets.ts`), whose members are construction ids, not spellings (`{ set: "parser.NUMBER_FEATURE_CONSTRUCTIONS", root: "exp.landmark" }` on row `number.exp.landmark`).
- The forms probe (`tmp/scratch/d4-probe.ts`: letters `z d b v x g h w th y`, the ten `parser.JOIN_SERIES` series, endings `l m n r`, in four frames, 1600 sentences) finds 64 rejections with no id, all on `/w/`: `-n` on every series (`wan`, the row `reserved.wJoinRelation`, `noWord` today) and two vowels with `-r` (`waer`; `haer` raises `stackedJoinResume`, whose slots in `joins/verbs.ts` lines 205-210 leave out `w`). Both fail in the sentence grammar before any word-row site runs.
- `daerl` fails with `standInSeries`; `daerth` with the word grammar's raw *Expected "x" or [aeouhwdybgzmnvlr] but "t" found*; `darth` parses (`standInBack.*`). The word parser is generated from `src/parse/word.peggy` by `npm run generate:word`.
- `zazozon hewem bl@<Ann> blodozel bal vezuvel.` parses; `… blodozel bl@<Ann> bal …` and `zazozon vowurol el bl@<Sam> bl@<Ann> bal.` fail `blNoHost`; `zazozon hewem bl@<Sam> b@<Ann> bal vezuvel.` parses as a recipient list; `… blodozel bazozon bal …` is `blListItem`. `mark-context.ts` line 422 groups `B`, `OdoB`, `WritingSpanB` under `"B"`.
- Twins named in comments today: `number.reserved.fromEndSpecial` with `numeric.reserved.rankFromEndSpecial`, `number.reserved.dateSpecial` with `numeric.body.calendarMarker`, `number.reserved.negativeLabelSpecial` with `numeric.reserved.negativeLabelSpecial`.

## Decisions settled

1. **Rows whose slots the slot reader cannot read.** Autonomous (code shape, following the grammar): the check reads them rather than skipping them. `SET_PARTS` gains a word part for each spelling set a slot names (every `overlay.*` set by its sense form, the hook sets by the hook form, `closed.pronoun` by its spelling); a slot naming a construction set is read through the witness parse's construction trace (`parse(text, tables, { constructions: true })`): the witness uses that member's construction id.
2. **A member row's `root` on a set.** Autonomous (following the grammar): where a slot names a set and a `root` that is a member of it, the slot reader reads the set's part for the root, as the set row means it; a join series reads the same as before.
3. **Two vowels with `-rth`.** Autonomous (following the grammar; the story allows either): a third ending, `-rth`, on `reserved.standInSeries`, since `-rth` takes one vowel as `-rl` and `-rm` do (`darth`), and its message names the three.
4. **`/w/` forms with no id.** Autonomous (the epic's design authority: a rejection with no id gains one, no form newly rejected): two vowels with `-r` on `/w/` join `stackedJoinResume`'s slots; `reserved.wJoinRelation` drops `noWord` for a rejection id of its own and a message.
5. **The twin and family rules.** Autonomous (code shape): a word row names its twin in a new row field `prefixTwin` (the twin's id), and the check holds the two rows' slots to the same `body`; a slot that states a `body` states its `family`, since a body alone picks out a number word and a numeric prefix alike.
