# Engine follow-ups, 2026-12-28 (handoff)

**Status:** IN PROGRESS, 2026-12-28, phase 1 done.

**Landable cut:** C9: D5, D6, D7 and D8 hold through it, with C1, C3, C5, C6, C7 and C8 and the first halves of C2 and C4.

Items are numbered by part, in the story's order: 1.1 is the first item of Part 1, 4.5 the last of Part 4.

## Work map

| Id | Done item | Clusters | State |
|----|-----------|----------|-------|
| D1 | Part 1: every item fixed or dropped | C2 (1.1, 1.2, 1.3 left; 1.6 done), C3 (1.4, 1.5 done) | open |
| D2 | Part 1: each fixed item's sentences are a test | C2, C3 | open |
| D3 | Part 2: every item fixed or dropped | C1 (2.1, 2.4, 2.5, 2.6 done), C4 (2.2 done; 2.7 half done; 2.9 left), C10 (2.3, 2.8 left) | open |
| D4 | Part 2: each fix of a check or a claim's frame has a test | C1, C4 | open |
| D5 | Part 3: every item fixed or dropped | C5, C6 | holds |
| D6 | Part 3: each fix has a test, no ending by its letter | C5, C6 | holds |
| D7 | Part 4: every item fixed or dropped | C7, C8, C9 | holds |
| D8 | Part 4: each fix has a test, the ban with a policy | C7, C8, C9 | holds |
| D9 | `engine-diff -- --diff` changes only what a fixed item names | after C2 | open |
| D10 | `round-trip -- --check` and `claims` pass | after C2, C4 and C10 | open |
| D11 | `npm run build` and `npm test` pass | the last full `verify` | open |
| D12 | `npm run verify -- --changed` | the last full `verify` | open |

- C1 (D3, D4): landable, done.
- C2 (D1, D2): landable at each item. 1.6 is done.
- C3 (D1, D2): landable, done.
- C4 (D3, D4): landable at each item. 2.2 and the reach of say words are done.
- C5 (D5, D6): landable, done.
- C6 (D5, D6): landable, done.
- C7 (D7, D8): landable, done.
- C8 (D7, D8): landable, done.
- C9 (D7, D8): landable, done.
- C10 (D3): landable.

## Done items that hold

- D5, D6: `src/english-helper/cases.tsv`, `src/forms/ending-trade.test.ts`, `scripts/lint-form-literals.test.ts`, `scripts/lib/guess-test/*.test.ts`, `src/forms/word-diff.test.ts`. `scripts/retie-docs.ts:137` keeps its letter by its `// form:` reason.
- D7, D8: `src/plan/driver-world.test.ts` (the ban), `machine.test.ts`, `write-plan.test.ts`, `src/game/planner-run.test.ts`, `src/plan/heeding.test.ts`, `src/game/planner-standing.test.ts`; 4.1 and 4.4 under the story's `## Dropped`.

## Closed files

- `src/plan/machine.ts`
- `src/plan/write-plan.ts`
- `src/plan/search.ts`
- `src/plan/estimate.ts`
- `src/plan/relevance.ts`
- `docs/meta/plan-planner.md`
- `src/realize/placement.ts`
- `src/realize/clause-join.ts`
- `src/english-helper/analyze.ts`
- `src/retie/map.ts`
- `scripts/lint-form-literals.ts`
- `scripts/lib/guess-test/ask.ts`
- `scripts/lib/guess-test/judge.ts`
- `src/forms/word-diff.test.ts`
- `src/lint/grammar-absolutes.ts`
- `src/grammar/render.ts`
- `src/grammar/knowing/holder.ts`
- `src/interpret/read-told.ts`
- `docs/meta/procedures/fresh-reader.md`

## Clusters left

1. C2, the rest (D1, D2, D9): `src/interpret/read.ts`, `src/interpret/read-reply.ts`, `src/interpret/coverage.ts`, `src/interpret/coverage.test.ts`, `src/parse/` (the resolve stage's `pointBacks`, for 1.3), `src/grammar/hooks/in-clause.ts`, `docs/meta/interpreter.md`. Order: 1.3, 1.2, 1.1.
2. C4, the rest (D3, D4, D10): `src/grammar/claims.ts`, `src/grammar/claim-words.ts`, `src/grammar/word-groups.ts`, `src/grammar/claims.test.ts`, `src/grammar/numeric-prefixes.ts`, `src/grammar/questions/polar.ts`, `scripts/lib/claims-solver.ts`, `docs/meta/grammar-tables.md`.
3. C10 (D3, D10, and at the story's end D11, D12): `src/grammar/word-reach.ts`, the rows of `hooked-joins.md`, `usually-vs-must.md`, `stand-in-roles.md` and `spans.md`, `src/grammar/dependents/stand-in-vowels.ts` and `src/grammar/pronouns/resume.ts` (their claims only), `data/claim-stamps.csv`.

The three share no file, so they can go to leaves at once. A leaf took four items of `src/interpret/` and finished one: give C2 no more than these three.

## Open files

- `src/grammar/claims.ts`: `wrongAnswer` should pass over only the `edge:force` left out by a sentence that is itself a question or a command (then the two `pending` claims of `src/grammar/questions/polar.ts:373` go); a `widen` field on solver claims, handed to `follows` in `scripts/lib/claims-solver.ts:85` (then the `untestable` of `src/grammar/numeric-prefixes.ts:1137` goes).
- `src/grammar/claim-words.ts`: `rootSpellings` gives a compound no `-ln` word (then drop the comment on `nameInstance` in `src/grammar/word-groups.ts`); `prefixedWord` finds no word with no root named: have `ownWords` spell `prefixedSpellings` on a common root where a slot has `body` and no root, not in the pool, which would change every noun group.
- `src/grammar/word-groups.ts`: merge `xCompound` into `compound`, keeping `except: { body: {} }`; its uses are at `src/grammar/numeric-prefixes.ts:1130` and `1132`.
- `src/grammar/numeric-prefixes.ts`: `reader.prompt` of `word.xFamily.numeric` (line 219) says that the word is a kind of the stem; the page no longer does.
- `src/interpret/read.ts`: `hookResumeLink` returns early when `ctx.pointBacks` has no landmark for the hook (1.3); `reportDropped` reads only `missing` of `coverage()`, never `doubled` (1.1).
- `src/interpret/read-reply.ts`: the two `invariant` calls on a lone `vul` (1.2), about lines 677 and 678.

## Facts

- 1.3: `ctx.pointBacks` comes from the resolve stage (`ResolveInfo.pointBacks`), so the cause may lie under `src/parse/`. Check every extra-noun hook's landmark, not `om` alone.
- 1.2: rule 9 of the reader rules in `interpreter.md` says that a lone `vul` after a claim with no verb keeps the splice (`rebuildReplies`). `fill-ask-jobs.md#short-replies` says that it denies where the sentence before would put a denial. When the page doesn't settle where that is, it is a decision.
- 1.1: `coverage()` (`src/interpret/coverage.ts`) returns `{ missing, doubled }`; `placements` skips a second place only for hosted terms (`hostedSeen`, `hostedHere`) and for words that an enclosing place holds; `coverage.test.ts` pins that one term object in two claim places is doubled.
- `LeftOut = { reading, construction, key?, reason }` (`src/interpret/translate-types.ts:47`); `force.question` and `force.command` are the `edge:force` rows, `force.later` a stacked act (`src/interpret/standing.ts:201`); `options.widen` is the switch in `src/interpret/solve-questions.ts:151`. `claims-solver.ts` cuts `left` down to construction names, so the reading's id is lost there.
- A claim's gap can name an ending by its job, as `…-resume`, and a slot can name a say word's reach, as `reach: ["close"]`.
- Probes, run with `npx --no-install tsx`: `tmp/scratch/claims-try.mts ./FILE.mts` tries the claims of a module, `tmp/scratch/show.ts` prints raw readings (`NORMAL=1` for normal ones).
- What the reader of the stamped claims found missing, for C10: `stand-in-vowels.md#stand-in` tries no *never the listener* by name, and not that `durl` / `durm` forbid the act or that another stand-in gives no instruction; `pronouns.md#generic-pronoun` tries `ro` ranks on plain digits only; `resume-sense.md#how-english-approximates-r` tries no closed root on `/d/`, `/b/` or `/y/`. What C10 leaves out of these goes into one follow-up.
- 2.8's `hooked-joins.md` sentence waits for the first open question of `rulings-pending-claims.md`: put that part under `## Dropped`.
- New claims need a reader that did not write them (`grammar-tables.md#claims-stamps`), an agent of type `worker` that reads the brief's three files alone.
- `round-trip -- --variants --check` rose on three keys of *(denied)* variants (`lexReading:restrictor` 20 to 24, `overlay:former_climate:adverb` 7 to 8, `shared:ordinary` 52 to 55); whether `main` has them too was not tried. No build runs it.

## Decisions settled

- The forecast is 2 phases, the story's `size`: no resize (autonomous).
- 1.4: the realizer writes the hook, since `in-clause-hooks.md#hook-resume` lets a point-back hook stand right before the verb or that piece (autonomous, stated by the owner).
- 1.6: `durl` / `durm` with a plain `/b/` counts as telling someone *not to*, and a list of people in `/b/` as one plain `/b/` (autonomous, following `stand-in-vowels.md#stand-in`).
- 2.1: the topic takes no `-x` on the generic pronoun, since `topic.md` lets `/x/` take it like any noun; `/y/`, `/ɡ/` and `/v/` stay as they were (autonomous).
- 2.6: the cell stays `passes`, and its new `only` says which grounds: those on a second channel (autonomous).
- 3.2: a reading with brackets is judged on the asked part alone, a known pair as a whole sentence (autonomous); the page's two sentences are ledger line `engine-follow-ups-2026-12-28-1` (blocking, accepted at high).
- 4.3: the plan asks one question whose answer is the one thing meant, and its steps point back to it (autonomous).
- 4.5: where acts are as good as each other, fewer ways of the same length are listed for two goals (autonomous: the page says that one act stands for the others).
