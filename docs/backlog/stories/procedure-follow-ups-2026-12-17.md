---
{
  "epic": "follow-ups.md",
  "after": [
    "run-background-waits",
    "recall-check-back-on"
  ],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Makes procedure pages, the phase owner's agent file and one open story agree with how runs work now: the leaf cap, where a lasting record goes, a refill's run-state folder at landing, respelling a hook compound, and the rows-reached scope of `simplify-joins-front-joins`. It edits `.claude/agents/phase-owner.md` and procedure steps, so the user reviews it.

Parts, in order: 1, owner and planning procedures; 2, lexicon retie procedure; 3, open story scope from rows reached.

## Part 1: owner and planning procedures

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`test-run-slots`, phase 1): `.claude/agents/phase-owner.md` (*Choosing your work*) still says "When more leaves run tests than may run at once, start the one with the most files first", which read on the two-at-a-time rule that `test-run-slots` replaced with the test slots; leaves now start up to the leaf cap whatever their work, so the sentence should say "more leaves than the leaf cap". The story named no change to that agent file
- 2026-12-16 (retro of hygiene-dead-exports-check.md): the story `hygiene-dead-exports-check.md` asked for D2's measured findings in its handoff, which `land-story` deletes, so the owner kept them only in commit 6b5f268ba; `docs/meta/procedures/planning.md#what-a-plan-holds` (or the Definition of Done guidance) should say that a story wanting a lasting record names a place that outlives landing (its epic, a report under `docs/meta/`), not the handoff.
- 2026-12-18 (retro of `hygiene-refill-2026-12-18.md`): `conducting.md#land-story` (`docs/meta/procedures/conducting.md`, about line 411) says the last commit `git rm`s the story's run-state folder, but `hygiene.md#refill` (step 5 and its last Definition of Done line) wants `docs/plans/run-state/{story}/S.md` committed with the stories, and the 2026-12-14 and 2026-12-18 refills each kept it. Say in `land-story` that a refill's run-state file stays, or have the refill keep its list somewhere else.

**State at the refill:**
- Item 1 holds: `.claude/agents/phase-owner.md:32` (*Choosing your work*) still has "When more leaves run tests than may run at once, start the one with the most files first, so the last wave is not one long leaf alone." `conducting.md:114` (*At once, in worktrees*) says at most the leaf cap of leaves run at once, whatever their work.
- Item 2 holds: `planning.md:56` (*No number to reach*, under `## How a story is built`, anchor `what-a-plan-holds` at line 48) says "A measured result goes in the handoff, before and after", and `conducting.md:411` deletes the handoff at landing. No bullet says where a record the story wants kept goes.
- Item 3 holds: `conducting.md:411` has the last commit `git rm` the handoff and `docs/plans/run-state/<id>/`. `hygiene.md` (epic) step 5 (line 71) and its last Definition of Done line (line 78) commit `S.md` with the stories; `follow-ups.md#refill` commits `W1.md` to `W5.md` the same way. The folders of `follow-ups-refill-2026-12-14`, `-2026-12-16`, `hygiene-refill-2026-12-14` and `-2026-12-18` are all still tracked. The runner's fallback `landLeftoverPlan` (`scripts/lib/run-queue-phases.ts:287`, the `git rm` at line 298) also removes the folder, but only when a last phase left its handoff behind.

**The change.**
1. `.claude/agents/phase-owner.md:32`: replace the sentence with "When more leaves are ready than the leaf cap lets run at once, start the one with the most files first, so the last wave is not one long leaf alone.", with *leaf cap* linked to `planning.md#the-unit-cap` in the file's own link style (paths relative to `.claude/agents/`).
2. `docs/meta/procedures/planning.md:56`: after "A measured result goes in the handoff, before and after.", add: "The handoff is deleted when the story lands (land-story), so a result the story wants kept names a place that outlives landing: its epic, or a report under `docs/meta/`."
3. `docs/meta/procedures/conducting.md:411`: after "`git rm`s the handoff and the story's run-state folder, `docs/plans/run-state/<id>/`, if it has one", add: "A refill story's folder stays: its checkers' and synthesizer's files record what each story quotes and what was left, and the standing epic's refill commits them with the stories." Keep it in the run-state folder rather than move the list elsewhere: four refills already keep theirs there, and both standing epics' refill steps write and commit it there. Leave `landLeftoverPlan` alone (runner machinery; it runs only when a last phase left its handoff, which a refill's DONE does not), and name that case in the handoff as an open follow-up if the owner judges it reachable.

**Files:** `.claude/agents/phase-owner.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/conducting.md`.

## Part 2: lexicon retie procedure

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`rulings-pages-and-data`, phase 1): `retie.md` and `lexicon.md#respelling-a-row` say nothing of a listed hook compound whose hook changes (the twelve *walk* + hook verbs): no `convert-word` step writes its map, so the map was written by hand (`compounds`, each stem without its last letter, `owurolao` → `owurolae`) and passed with `retie-docs -- --map`; a sentence on either page, or a `convert-word` flag that writes the map from the changed compound rows, would give the next such respelling a procedure. `retie-docs --write` also rewrites the story that asks for the respelling, whose text names the old spellings as old.

**State at the refill:** holds. `lexicon.md#respelling-a-row` (`docs/meta/procedures/lexicon.md:173`, steps 1 to 4 at lines 178 to 181) starts every retie from `convert-word --lexicon`, whose map (`tmp/state/lexicon-retie-map.json`, line 35) covers only respelled roots. The map's `compounds` list (`compounds?: CompoundStemPair[]`, `src/retie/map.ts:24`, read at line 86 as `{ oldStem, newStem, emoji? }`) is what the hand-written map used; `retie-docs` takes another map with `--map PATH` (`scripts/retie-docs.ts:89`). `retie.md` (*Pages the retie skips*, lines 39 to 53) says "Proposals and plans are retied" and that a page opts out with `<!-- retie: skip -->` (line 53); nothing names the story that asks for the respelling.

**The change.**
1. `docs/meta/procedures/lexicon.md`, *Respelling a row* (line 173): after step 1, add a paragraph: a listed compound whose hook changes while its root stays (the *walk* + hook verbs of `data/lexicon-compounds.csv`, such as `owurolao` → `owurolae`) gets no map from `convert-word`; write one under `tmp/state/` with a `compounds` list of `{ "oldStem", "newStem" }`, each stem the compound without its last letter, as `src/retie/map.ts` reads it, and pass it to steps 2 and 3 as `npm run retie-docs -- --map PATH`. A sentence rather than a `convert-word` flag: the flag needs its own design (which compound rows changed, against which revision), and the case has come up once; the flag can be an idea if it recurs.
2. `docs/meta/procedures/retie.md`, *Pages the retie skips* (line 53): add "The story that asks for a respelling names the old spellings as old: put `<!-- retie: skip -->` on it before `--write`, or `--write` rewrites them."

**Files:** `docs/meta/procedures/lexicon.md`, `docs/meta/procedures/retie.md`.

## Part 3: open story scope from rows reached

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`grammar-rows-impact`, phase 1): `simplify-joins-front-joins.md`'s *Pages:* and *Code:* paragraphs may leave out what `npm run grammar-rows -- --impact` on the `src/grammar/joins/` files (all but `arity.ts`) reaches: the sections its join rows cite on `clause-sequence.md`, `clause.md` (`#which-covers-which`, `#extra-nouns`, `#adverbs-h`, `#who-acts-and-the-action`), `collectives.md#verbs-v`, `dependents.md#dependent-clauses`, `fill-ask-jobs.md#where`, `in-clause-hooks.md#hook-resume`, `intention.md#plan`, `locative-relations.md`, `predication.md#identity`, `stand-in-vowels.md#stand-in` and `tag-pronouns.md#naming-with-a-tag`; the hand-written engine tables `src/parse/scope-profiles.ts` (binder, polarity, stance), `src/parse/boundaries.ts` (its cells citing `joins.md#clause-joins`, `joins.md#everything-ua`, `universals-domains.md#bound-tags`) and `src/parse/discourse-slots.ts`; the row files whose witnesses use a join id (`clause/modifiers.ts`, `comparatives/*`, `hooks/*`, `relations/*`, `restrictors/*`, `spans/islands.ts` and more: rerun `--impact` for the list); and, if a section moves, the links into it. Check each against the story's design and add those it reaches.

**State at the refill:** holds. `docs/backlog/stories/simplify-joins-front-joins.md` (todo, not ready until decisions 11 to 20 of `simplify-joins.md#open-decisions` are settled) lists its pages and code in one paragraph at line 27; none of `clause-sequence`, `fill-ask-jobs`, `tag-pronouns`, `scope-profiles`, `boundaries.ts` or `discourse-slots` appears in it. `planning.md:61` (*Rows reached*) now asks a story that changes a row to start its page and code list from `grammar-rows -- --impact`; the story predates that bullet.

**The change.**
1. In `docs/backlog/stories/simplify-joins-front-joins.md`, *First units* (line 25): add "and `npm run grammar-rows -- --impact` on the `src/grammar/joins/` rows the story changes (`planning.md#what-a-plan-holds`, *Rows reached*), whose report starts the list of pages and code below". Then add to the line 27 paragraph, after *Code:*, one sentence naming the engine tables the report reaches (`src/parse/scope-profiles.ts`, `src/parse/boundaries.ts`, `src/parse/discourse-slots.ts`) and "the pages and row files the report lists". Add the report to the story rather than list every section by hand: the story's own design decisions 11 to 20 are still open and set which of them it reaches, and the report re-run at the story's start reads today's rows.
2. Cite `planning.md` in backticks, as the story cites its other pages; add no link.

**Files:** `docs/backlog/stories/simplify-joins-front-joins.md`.

## Definition of Done

- Part 1: `grep -c "run tests than may run at once" .claude/agents/phase-owner.md` prints 0
- Part 1: `npm run -s lint:meta-docs`
- Part 2: `npm run -s lint:meta-docs`
- Part 3: `npm test -- scripts/backlog.test.ts`
- `npm run verify -- --changed`
