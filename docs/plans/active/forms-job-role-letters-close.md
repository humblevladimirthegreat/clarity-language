# forms-job-role-letters-close

**Status:** IN PROGRESS, 2026-12-22, phase 1 done (C1, C3 and C4 built; the realizer, C2a to C2c, is left).
**Landable cut:** C4: D2, D3, D4a and D5 hold through it.

## Work map

- D1 (a gloss leaf the engines read names its role by job; a shown morph gloss spells the letter through the tables): holds outside `src/realize/`; open for the realizer, C2a, C2b and C2c.
- D2 (messages, morph glosses and the cues of `data/claritish-flows.json` spell the tree's letter): C1, C3, C4; holds.
- D3 (the trade test of `subject` and `object`): C4; holds.
- D4a (the code table section says the set is read by job, with its lookups and the trade test): C4; holds.
- D4b (decision 1 built for `form.roleLetter`, every engine naming the job): open until C2c is in.
- D5 (`npm run engine-diff -- --diff` reports no reading changed): held at phase 1's end; each realizer cluster checks it again.
- C1 (D1, D2): landable. Done.
- C3 (D1, D2): landable. Done.
- C4 (D3, D4a, D5): landable. Done.
- C2a (D1): landable. The meaning view keyed by job, and the realizer's shared leaf writers on `LeafFront`.
- C2b (D1): landable. The lists, details and terms.
- C2c (D1, D4b): landable. The frames, links and what is left, then the realizer's trade check.

Sizes by `outline --cluster` on the whole files: C2a ~141k, C2b ~146k, C2c ~138k. Whole files are the wrong way to read them: phase 1's leaf read all of `src/realize/` before its first edit, reached its threshold and edited nothing. Settle the types first, then convert at the lines the type checker and the greps under **Facts** name, by script, reading slices only. The three share types, so one owner takes them in order and no leaf takes one. Forecast: 3 phases in all.

## Done items that hold

- D2: phase 1's full verify and `src/forms/role-trade.test.ts` (the inspect card case).
- D3: `src/forms/role-trade.test.ts`, 26 doc examples, 2 rejections, 7 glosses read back.
- D4a: `docs/meta/grammar-tables.md`, section `#code-table`.
- D5: 0 differences at phase 1's end, against the fork `cecb623d`.

## Closed files

- `src/parse/leaf-front.ts`
- `src/parse/leaf-front.test.ts`
- `src/parse/role-jobs.ts`
- `src/parse/word-codes.ts`
- `src/parse/gloss-inverse.ts`
- `src/parse/gloss-labels.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/llm-prompt.ts`
- `src/parse/word.peggy`
- `src/forms/role-trade.test.ts`
- `docs/meta/grammar-tables.md`
- `src/game/engine.ts`
- `src/interpret/reply.ts`
- `src/interpret/translate.ts`
- `src/english-helper/analyze.ts`
- `src/mind-map/build.ts`

## Clusters left

1. C2a (D1): `src/realize/meaning.ts`, `src/realize/words.ts`, `src/realize/built.ts`, `src/realize/terms.ts`, `src/realize/claim.ts`, `src/realize/numbers.ts`, `src/realize/acts.ts`, with `src/interpret/equal.ts`, `src/agent/permissions/question.ts`, `src/agent/permissions/check.ts`, `src/agent/permissions/readback.ts`, `src/interpret/inventory-jobs.ts`, `scripts/inventory-jobs.ts`.
2. C2b (D1): `src/realize/lists.ts`, `src/realize/details.ts` and the other `src/realize/details-*.ts`, `src/realize/terms-list.ts` and the other `src/realize/terms-*.ts`.
3. C2c (D1, D4b): `src/realize/frames.ts` and the other `src/realize/frames-*.ts`, `src/realize/body-stand-in.ts`, `src/realize/link-linker.ts`, `src/realize/link-topic-marker.ts`, `src/realize/clause-join.ts`, `src/realize/unpicked.ts`, `src/realize/realize.ts`; then a realizer trade test beside `src/forms/role-trade.test.ts`.

## Open files

- `src/agent/permissions/question.ts`: line 33, the view's `[roleCode(ROLE.subject)]` key becomes `[ROLE.subject]` when the meaning view is keyed by job.
- `src/agent/permissions/check.ts`: its `leaf`, `payloadGloss` and `wordLeaf` calls pass `roleCode(…)`; they pass the job once the realizer's signatures take a `LeafFront`.
- `src/agent/permissions/readback.ts`: its `payloadGloss` call, the same.

## Facts

- `src/parse/leaf-front.ts`: `LeafFront` = `RoleJob | "leftBound" | "hosted"`; `LEFT_BOUND` (gl), `HOSTED` (bl); `ROLE_FRONTS`, `NAME_FRONTS`, `LEAF_FRONTS`; `frontCode(front)` (letters in codes), `frontSpelling(front, inventory)`, `frontOfCode(code)`, `frontOf(word)`, `frontLeaf(front, label)`, `splitLeaf(leaf)`, `leafLabel(leaf)`, `refront(leaf, front)`, `leafPattern(labelSource, fronts?)` (group 1 is the front's code), `frontPattern(fronts?)`. `spellFront` and `spellRole` are gone. `scaleLabel(pos, about)` takes a role.
- A template that interpolates a front (`` `${pos}-…` ``) compiles once `pos` is a `LeafFront` and prints the job word: grep for `${pos}`, `${part}`, `${letter}`, `${front}` after the type change.
- `RolePos` (`src/realize/terms.ts:594`, inline at 566, 571, 584 and `numbers.ts:156`) and `ROLES` (`frames-binder.ts:144`, again at `details-island.ts:15`) become the subject, object and extraNoun jobs. Callbacks carry fronts too: `DetailWriters.phrase`, `StandInWords.phrase`, `clause` and `role`, `HostedWriters.*`, `PlacedDetails.attached`, `named` and `clauseName`, `withAttached`, `detailsAt`'s `part`, `timeHingeGloss`'s `letters`.
- The meaning view's roles are keyed by code (`meaning.ts:287`, `termOrder` at 63). Outside `src/realize/` only `src/interpret/equal.ts:376` (`roleCode(d.values["part"] as RoleJob)`) and `question.ts` depend on it.
- `roleCode(job)` round trips that go with job keys: `claim.ts:260`, `clause-join.ts:82`, `details-aside.ts:36`, `details-place.ts:54`, `details-range.ts:39` and `:47`, `details-hinge.ts:53`, `terms-literal.ts:91`, `terms.ts:506`.
- `[b-` to `[bl-` on a bracketed unit, one helper for all: `terms.ts:269` and `:393`, `details.ts:180`, `lists.ts:269` and `:286`, `body-stand-in.ts:146`, `frames-stance.ts:229`. `terms-range.ts:46` is a `z-` to `g-` `refront`.
- Letters the type checker misses: regexes at `acts.ts:35`, `body-stand-in.ts:25` and `:147`, `claim.ts:39`, `realize.ts:106`; built forms at `terms.ts:538`, `frames-say.ts:34` (`hw…`), `body-stand-in.ts:123` and `:130`; tables `HINGE_LETTER` (`frames-hinge.ts:22`) and `STANCE_WORDS` (`frames-stance.ts:66`); `link-topic-marker.ts:19-20`, `lists.ts:290`, `unpicked.ts:48`; `frames-sake.ts:96`'s `th` may be the sake seam, not the role: check. `values["side"]` `"gl"` is a value the reader sets (`src/interpret/read-context.ts`).
- `joinRelationGloss(job, "g" | "h")` (`src/interpret/inventory-jobs.ts:14`) reads a generated table keyed by letter; its callers are `terms.ts:682` and `details-relation.ts:32`.
- Not role letters: plural `"x"`, `split("x")`, `-x-`, `-th-` inside a label, `family.kind === "x"`, the `/d` of a reading id (a dependent), the vowel tables.
- The solver's golden fixtures (`src/interpret/fixtures/solve-*.lp`) write `ls("t:0.3",z)` as output text; no rule compares an atom with a written letter.
- The game's walkthroughs (`src/game/quests.ts`) stay written gloss, content like a page's.
- Approach check: three clusters of one recipe: kept, the general change (`LeafFront` and its lookup) is built, and the clusters left only follow its type errors.

## Decisions settled

1. **How a gloss leaf holds its job** (autonomous, code shape): a leaf stays text, its front spelled in codes, the tree's own spelling. An engine that builds a front takes a `LeafFront` and writes it with one function, and one that reads a front turns it into one with one function. After a committed trade the code is the traded spelling, so a gloss shown spells the tree's letter. Writing a non-default inventory's letter was turned down: a swap of two fronts cannot be told from one already made, and `glossToAgeben` takes lines in either form.
2. **The learner's text in prose** (autonomous, following the endings): a row's or a prompt's prose that quotes a form stays prose, which the retie respells.
3. **The meaning view's keys** (autonomous, code shape): by the role's job, with the two edits outside `src/realize/`, since no stored data holds the paths and a code key would make every comparison a `roleCode` call.
4. **`joinRelationGloss`** (autonomous, code shape): its table is generated keyed by the role's job (`scripts/inventory-jobs.ts`), and it takes the job.
