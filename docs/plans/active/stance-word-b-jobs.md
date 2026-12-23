# Handoff: stance-word-b-jobs

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight: map written, nothing edited yet).
**Landable cut:** none (no cluster is built yet).

## Work map

Done items, in the order of the story's `## Definition of Done`:

- D1 `engine-diff -- --diff` shows only merged ids and the new refusals: C1 (the merge, nothing else), C2 (the refusals). Open.
- D2 `grammar-rows -- --check --render --prose`: C1, C2. Open.
- D3 `round-trip -- --check`: C2. Open.
- D4 `npm test`: C1, C2. Open.
- D5 `npm run build`: C2. Open.
- D6 `verify -- --changed`: C1, C2. Open.

Clusters:

- C1 (D1, D2, D4, D6): landable. The field `hosted` on every stance and `/h/` word's row, its check and its render line, and the one row that reads it in place of `offsetHost`, `dateHost`, `countHost` and `intentionHost`, with no change in what parses.
- C2 (D1, D2, D3, D4, D5, D6): landable. The refusals (a noun, a name, a label and every other thing after a word with no job for one), each word's page, *Pick one* 1 of `holder.md` made a *Fix it*, and the `design-decisions.md` entry.

Forecast: 2 phases, 3 at most (the story's size is 3): C1 is about 50 one-line field edits by script over 14 row files, with the rule and its tests; C2 is about 14 grammar pages, by section and not whole. No resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D1, D2, D4, D6), the field and the one rule:
   - `src/grammar/types.ts` (`ConstructionRow`, `Partner`), `src/grammar/check.ts`, `src/grammar/render.ts`, `src/grammar/expand.ts` if a set row needs it
   - rows that state the field: `src/grammar/knowing/channels.ts`, `src/grammar/knowing/may.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/knowing/say.ts`, `src/grammar/residue/core.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/residue/phase.ts`, `src/grammar/intention/core.ts`, `src/grammar/intention/ability.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/causation/core.ts`, `src/grammar/causation/because.ts`, `src/grammar/relations/core.ts`, `src/grammar/relations/of-and-locative.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/joins/relations.ts`, `src/grammar/topic.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/sakes/core.ts`
   - the four rows become one: `src/grammar/knowing/core.ts`, `src/grammar/intention/core.ts`
   - the parser: `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`
   - tests and views: `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `src/grammar/fixtures/expand-rows.jsonl`, `src/grammar/ids.generated.ts`, `src/grammar/agent-rulings.tsv`, `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md`, `docs/meta/grammar-tables.md`
   - summary orders that name an old id: `src/grammar/comparatives/core.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/feelings/more.ts`, `src/grammar/numbers/exponents.ts`, `src/grammar/sakes/stances.ts`
2. **C2** (D1, D2, D3, D4, D5, D6), the refusals and the pages:
   - `docs/grammar/intermediate/holder.md`, `docs/grammar/beginner/knowing.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/mirative.md`, `docs/grammar/intermediate/feelings.md`, `docs/grammar/intermediate/residue-and-former.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/try.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/intermediate/want-and-decide.md`, `docs/grammar/advanced/stance-bars.md`, `docs/grammar/intermediate/dated-channel.md`, `docs/grammar/intermediate/number-roles.md`
   - `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, and the witnesses of the merged row

## Open files

None.

## Facts

- Approach check: preflight: kept, the story is itself the general change (its decision 1, settled (a)).
- What parses today, probed over 36 host words (2026-12-23). A thing (noun, name, label, counted noun, pronoun, quote, blank, back stand-in `blarth`, rank number `bl#3`) parses after every host but WANT, PLAN and DECISION; `countHost` refuses only the counted noun. WANT also takes `bl#3`; PLAN gives it `channelRankOffset`.
- `bl_#3` reads as a date (`_#`), so it goes with the dates.
- A holder on a channel keeps its `/b/` source (`holder.md`: "The seam word keeps its `/b/` source like any channel"), so it takes a source, an offset and a date: the story's table leaves the source out. It takes no `blarl` (`standInHost`). A holder on MAY takes nothing today, no date either.
- A forward stand-in (`blarl`) is `standInHost`'s and `groundsChannel`'s to refuse, so the one rule passes over it.
- The reading of an unpublished root on `/th/` (`thevurom`) is `unknown`, not `ordinary`, so `countHost` misses it today.

## Decisions settled

- User (2026-12-23), the story's decisions 1, 2 and 3: (a) each. One field and one rule; a noun or a name after a word with no job for it is refused; so is a digit label after WANT and PLAN.
- Autonomous: the field is a list of jobs on the word's own row, and an empty list is *none*. The error names the kind refused and the jobs the word has.
- Review later, New learning, to be committed with C2: every other thing with no job (a rank number `bl#3`, a pronoun, a quote, a blank, `blarth`) is refused with the nouns, since one rule refuses what no job admits.
