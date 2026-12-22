# forms-job-role-letters-close

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (a gloss leaf the engines read names its role by job; a shown morph gloss spells the letter through the tables): C1 the gloss reader and writer, C2 the realizer, C3 the solver, the reply drafts, the agent permissions, the wizard game and the English helper; open.
- D2 (messages, morph glosses and the cues of `data/claritish-flows.json` spell the tree's letter): C1 for messages, cards and glosses, C3 for the helper; `data/claritish-flows.json` holds no role letter (its cells name rows and columns of the cheat sheet), so it needs no edit; open.
- D3 (the trade test of `subject` and `object`): C4, open.
- D4 (decision 1 built for `form.roleLetter`; the code table section says so): C4, open.
- D5 (`npm run engine-diff -- --diff` reports no reading changed): every cluster, checked before the phase's full verify; open.
- C1 (D1, D2): landable. The leaf front type and its lookup, with every gloss reader and writer of `src/parse/` on it.
- C2 (D1): landable. The realizer's leaves; needs C1's lookup.
- C3 (D1, D2): landable. The solver's places, the reply drafts, the permission leaves, the game and the helper; needs C1's lookup.
- C4 (D3, D4, D5): landable. The trade test and the page that describes it; needs C1 to C3.

The general change that settles every case is C1's type: a leaf's front (`LeafFront`: a `RoleJob`, `leftBound` for `gl`, `hosted` for `bl`) that no bare letter is assignable to, so the type checker lists the sites of C2 and C3.

Sizes by `outline --cluster`: C1 ~77k; C2 ~33 of the 75 files of `src/realize/` (~400k whole, read by slices at the sites the type checker lists, so ~100k); C3 ~78k; C4 ~40k. C2 and C3 share no file with C1 or each other once C1's lookup is in, so they go to leaves. Forecast: 2 phases, the story's size.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2): `src/parse/role-jobs.ts`, `src/parse/word-codes.ts`, `src/parse/gloss-inverse.ts`, `src/parse/gloss-assemble.ts`, `src/parse/gloss-tree.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-built.ts`, `src/parse/gloss-doc-misses.ts`, `src/parse/gloss-leaf.ts`, `src/parse/gloss-leaf-ability.ts`, `src/parse/gloss-leaf-digitless.ts`, `src/parse/gloss-leaf-fraction.ts`, `src/parse/gloss-leaf-greeting.ts`, `src/parse/gloss-leaf-holder.ts`, `src/parse/gloss-leaf-lateral.ts`, `src/parse/gloss-leaf-name.ts`, `src/parse/gloss-leaf-number-label.ts`, `src/parse/gloss-leaf-resume.ts`, `src/parse/gloss-leaf-tag.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-blocks.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/resolve.ts`, `src/parse/inspect.ts`, `src/find/english.ts`.
2. C2 (D1): `src/realize/`.
3. C3 (D1, D2): `src/interpret/translate-although.ts`, `src/interpret/translate-bid.ts`, `src/interpret/translate-sake.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate.ts`, `src/interpret/reply.ts`, `src/agent/permissions/check.ts`, `src/agent/permissions/readback.ts`, `src/game/recast.ts`, `src/game/generate.ts`, `src/game/host.ts`, `src/game/quests.ts`, `src/game/engine.ts`, `src/english-helper/analyze.ts`, `src/mind-map/build.ts`.
4. C4 (D3, D4, D5): `src/forms/role-trade.test.ts` (new), `docs/meta/grammar-tables.md`, `src/parse/code-table.ts`.

## Open files

none

## Facts

- The lookup is `src/parse/role-jobs.ts`: `RoleJob`, `ROLE`, `roleCode(pos)` (the default inventory's spelling), `roleOfCode(code)`, `roleOfCodeIn(code)`, `roleSpelling(pos, inventory)`. Jobs: z `subject`, d `object`, b `extraNoun`, v `verb`, g `adjective`, w `nextDescriber`, h `adverb`, th `stance`, x `joiner`, y `act`.
- A claim's roles in the realizer's meaning view, and a role in a solver atom, a blank id or a reading's text, are keyed by `roleCode`, so after a committed trade they are the traded letters; a site that compares one with a bare `"z"` breaks there.
- Approach check: three clusters of one recipe: kept, the general change (the `LeafFront` type and its lookup) is C1 itself, and the other clusters only follow its type errors.

## Decisions settled

1. **How a gloss leaf holds its job** (autonomous, code shape): a leaf stays text (`z-swan`), and its front is spelled in codes, the tree's own spelling, as grammar-tables.md#code-table says of a gloss. An engine that builds a front takes a `LeafFront` job and writes it with one function, and one that reads a front turns it into a `LeafFront` with one function; neither names letters. After a committed trade the code is the traded spelling, so the gloss a learner sees spells the tree's letter. Writing a job in the text would put job words in every gloss line and fixture and need a second pass before showing it. Writing a non-default inventory's letter was turned down: a swap of two fronts cannot be told from one already made, and `glossToAgeben` takes lines in either form.
2. **The learner's text in prose** (autonomous, following the precedent of the endings): a row's or a prompt's prose that quotes a form (`bl-`) stays prose, which the retie respells; only code that builds a front goes through the lookup.
