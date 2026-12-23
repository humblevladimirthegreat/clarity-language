# Handoff: stance-word-b-jobs

**Status:** IN PROGRESS, 2026-12-23, end of phase 1.
**Landable cut:** C1: the four rows are one, and the one form newly refused is a counted noun after an attitude on an unpublished root (`thevurom`); no Done item is complete through it, since each also covers C2.

## Work map

Done items, in the order of the story's `## Definition of Done`:

- D1 `engine-diff -- --diff` shows only merged ids and the new refusals: C1 (held: 5,317 changed rejections, all from the four old ids to `hostedJob`), C2. Open.
- D2 `grammar-rows -- --check --render --prose`: C1 (held), C2. Open.
- D3 `round-trip -- --check`: C2. Open.
- D4 `npm test`: C1 (held), C2. Open.
- D5 `npm run build`: C2. Open.
- D6 `verify -- --changed`: C2. Open.

Clusters:

- C1 (D1, D2, D4, D6): landable. Done, phase 1.
- C2 (D1, D2, D3, D4, D5, D6): landable. The refusals, each word's page, *Pick one* 1 of `holder.md` made a *Fix it*, and the rest of the `design-decisions.md` entry.

Forecast: C2 fits one phase.

## Done items that hold

None whole: every item also covers C2. Through C1 the full `verify` passes.

## Closed files

- `src/grammar/agent-rulings.tsv`
- `src/grammar/causation/because.ts`
- `src/grammar/causation/core.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/comparatives/core.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/dependents/stand-ins.ts`
- `src/grammar/feelings/more.ts`
- `src/grammar/hosted-kinds.ts`
- `src/grammar/intention/ability.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/joins/relations.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/knowing/holder.ts`
- `src/grammar/knowing/may.ts`
- `src/grammar/knowing/say.ts`
- `src/grammar/numbers/exponents.ts`
- `src/grammar/relations/as-of.ts`
- `src/grammar/relations/core.ts`
- `src/grammar/relations/of-and-locative.ts`
- `src/grammar/render-reserved.ts`
- `src/grammar/residue/contrary.ts`
- `src/grammar/residue/core.ts`
- `src/grammar/residue/phase.ts`
- `src/grammar/sakes/core.ts`
- `src/grammar/sakes/stances.ts`
- `src/grammar/topic.ts`
- `src/parse/enforce-structure.ts`

## Clusters left

1. **C2** (D1, D2, D3, D4, D5, D6), the refusals and the pages, in this order:
   - `src/parse/enforce-rows.ts`: delete `unruledThing` and its call in `enforceHosted`. That one deletion refuses every thing after a word with no job for it. Then run `npx --no-install tsx tmp/scratch/probe-hosts.ts` if it is still there, and `engine-diff -- --diff`.
   - `src/grammar/knowing/core.ts`, row `hostedJob`: reject witnesses for a noun, a name, a label (`thalom bl_5`, `thagom bl_5`) and a rank number; cites and `agentText` reworded with the pages.
   - The page sentences, which today name only the counted noun, widened to any noun or name: `docs/grammar/intermediate/residue-and-former.md:183`, `docs/grammar/beginner/knowing.md:118`, `docs/grammar/intermediate/notional.md:74`, `docs/grammar/intermediate/mirative.md:139`, `docs/grammar/intermediate/feelings.md:386`, `docs/grammar/beginner/already-still-yet.md:282`, `docs/grammar/intermediate/try.md:99`, `docs/grammar/beginner/can-and-cant.md:320`. MAY and NOTIONAL still take a date.
   - `docs/grammar/advanced/stance-bars.md:160` (WANT: no person, and no label), `docs/grammar/intermediate/want-and-decide.md:284`, `docs/grammar/intermediate/dated-channel.md:229`, `docs/grammar/intermediate/number-roles.md` (a number word on `/th/`, no sentence yet), `docs/grammar/intermediate/holder.md` (a holder on MAY takes nothing, no sentence yet).
   - `docs/grammar/intermediate/holder.md:559-567`: *Pick one* 1 becomes a *Fix it* in the section at 581, in the form of that section's item 1 (`<!-- lint: error -->` before the wrong form).
   - `docs/meta/design-decisions.md`, D-103: add the noun, name and label, and their reason (a name there means a holder). `docs/meta/unassigned-reserved.md` is regenerated.
   - `src/parse/invalid-forms.test.ts` and `src/parse/enforce-rows.test.ts`: a case for each new kind.
   - `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/render.ts`, `src/grammar/expand.ts`: check whether any row still uses a partner's `amountOn` or an `except` pair's `amount`, `amountOn` and `offset`; the four old rows did. Remove the fields no row uses, with their tests, and their lines in `docs/meta/grammar-tables.md`.

## Open files

- `src/parse/enforce-rows.ts`: `unruledThing` (374) and its call (368) go.
- `src/grammar/knowing/core.ts`: the row `hostedJob` (235): witnesses and cites.
- `docs/meta/design-decisions.md`: D-103 gains the nouns.

## Facts

- Approach check: preflight: kept, the story is itself the general change (its decision 1, settled (a)).
- `ConstructionRow.hosted`: `HostedJob[]`, `[]` for none, or `{ when: Slot, jobs }[]`, where `when` picks out the word by itself. The jobs are `HOSTED_JOBS` (`src/grammar/types.ts`).
- `src/grammar/hosted-kinds.ts` (literals only, a lint holds it): `HOSTED_KINDS` (offset, date, label, number, count, name, noun, in that order; `thing: true` on the last five) and `JOB_KINDS` (what each job takes, and its English in the message). The seven time units are there once.
- `enforceHosted(placed, tables)` and `hostedJobsOf(word, tables)` are in `src/parse/enforce-rows.ts`; the one site is the `hUnit` case of `structureVisitor`, which covers a bar's stance word too.
- The attitude, number word and ordinary `/h/` word get their jobs from `sentence.hUnitRule.H`, whose `when` for `/th/` is every stance word with no row of its own, so an unpublished root (`thevurom`) counts as an attitude. C1 already refuses a counted noun after one.
- The jobs have no `grounds`: a forward stand-in (`blarl`) is `standInHost`'s and `groundsChannel`'s, and the rule passes over it.
- A holder on a channel takes a source, an offset and a date (`holder.md`: "The seam word keeps its `/b/` source like any channel"); the story's table leaves out the source. A holder on MAY takes nothing, no date either.
- An as-of resume (`henar`, `thenar`) states `[]`; `asOfResumeBound` refuses its `/b/` first.
- `bl_#3` reads as a date.
- The error's section link is the row's first cite, `dated-channel.md#counting-from-now`, whatever the word; WANT's used to be `want-and-decide.md#whose-intention`. The message names the word's jobs, but the link does not follow the word.

## Decisions settled

- User (2026-12-23), the story's decisions 1, 2 and 3: (a) each.
- Autonomous: the field is a list of jobs on the word's own row; one rejection id, `hostedJob`, decision D-103, in place of `offsetHost`, `dateHost`, `countHost` and `intentionHost`.
- Review later, New learning, to be committed on its own with C2 and logged in the agent decisions ledger: every other thing with no job (a rank number `bl#3`, a pronoun, a quote, a blank, `blarth`) is refused with the nouns, since one rule refuses what no job takes.
