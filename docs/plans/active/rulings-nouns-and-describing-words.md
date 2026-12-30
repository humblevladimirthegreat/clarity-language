# Handoff: rulings-nouns-and-describing-words

**Status:** IN PROGRESS, 2026-12-29, phase 1 (preflight done)
**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

All quoted ideas hold (checked 2026-12-29 with `parse.mjs`, `reading.mjs probe` and a scan of the 8,695 doc examples and row witnesses that parse). None is dropped.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every idea built or dropped | C1, C2, C3 | open |
| D2 | each sentence of the probe table is a test | C1, C2, C3 | open |
| D3 | no claim pending; `claims`, `claims -- --solver` | C1, C3 | open |
| D4 | own commit and ledger line of decision 2 | C2 | open |
| D5 | `engine-diff -- --diff` | C3 | open |
| D6 | `sweep -- --diff` | C3 | open |
| D7 | `round-trip -- --check` | C3 | open |
| D8 | `npm run build` | C3 | open |
| D9 | `npm test` | C3 | open |
| D10 | `verify -- --changed` | C3 | open |

- C1 (D1, D2, D3): landable. The three parser lines of decision 1 and decision 3, with their pages: `dwudel` after a noun on a pronoun's root; a plain `/ɡ/` word right after the verb, whatever follows it; the ability vowel on a `bl-` role compound; the `gl-` exception on its page.
- C2 (D1, D2, D4): landable. Decision 2, the set-off describing word, with its error, page, `unassigned-reserved.md` line, own commit and ledger line.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10): landable. The four solver lines of decision 1, decision 4 on `joins.md`, then the landing.

Forecast: C1 about 60k, C2 about 30k, C3 about 80k; two phases, as sized.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. **C1** (D1, D2, D3): `src/parse/enforce-binding.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/joins/clauses.ts`, `docs/grammar/beginner/pronouns.md`; `src/grammar/predication/core.ts`, `src/grammar/predication/reach.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/roles/core.ts`, `src/grammar/compounds.ts`, `docs/grammar/beginner/predication.md`, `docs/grammar/beginner/clause.md`, `docs/grammar/beginner/left-bound-adjectives.md`, `docs/grammar/intermediate/viewpoint.md`, `docs/grammar/cheat-sheets/roles.md`; `src/forms/word-shape-fns.ts`, `src/grammar/intention/ability.ts`, `docs/grammar/beginner/can-and-cant.md`; `docs/meta/unassigned-reserved.md`, `src/parse/invalid-forms.test.ts`, `src/forms/vowel-trade.test.ts`
2. **C2** (D1, D2, D4): `src/parse/enforce-structure.ts`, `src/parse/enforce-rows.ts`, `src/grammar/predication/core.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/relations/as-of.ts`, `docs/grammar/beginner/predication.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `docs/backlog/agent-decisions.tsv`
3. **C3** (D1, D2, D3, D5, D6, D7, D8, D9, D10): `src/interpret/translate.ts`, `src/interpret/translate-marks.ts`, `src/interpret/translate-closed.ts`, `src/interpret/translate-members.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/plurality.ts`, `src/grammar/joins/universals.ts`, `src/grammar/roles/parts.ts`, `src/grammar/knowing/moods.ts`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/plurality.md`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/advanced/join-limits.md`

## Open files

none

## Facts

- `viewpoint.md` writes a side word on `/ɡ/` right after the verb (`zebezel vehohel gabuhol blodozel.`), against `predication.md#property-is-adj` and its own `hoduhol bledavol`. With the pick of decision 1 those examples take `/h/` (`zebezel vehohel habuhol blodozel.`), which parses today.
- No doc example sets a describing word off after the verb. Before the verb, only a span hook between two numbers (`gragel oel grazal`) and a stance word (`dahobal thugem gerulol vayebel`, `mood-on-one-adjective.md`) stand between a noun and its describing word: both stay.

## Decisions settled

The story's four, by its picks. Further, all autonomous unless named:

1. **Side words after the verb** (Stated by an owner): settled by `clause.md#role-letters`, a `/ɡ/` word describes the noun before it. `viewpoint.md` and its cheat sheet write the act's side word on `/h/`.
2. **Which error a `/ɡ/` word between the verb and a noun gets** (Following the design): `predicateAfterVerb`, whose message also names `gl-`, so one rule covers every `/ɡ/` word right after the verb.
3. **Decision 2 covers both sides of the verb** (review later, with decision 2): its pick says that a learner has one rule on both sides, and `zazozon vayebel dodozel huzugom gelazem.` is read today as said of Azozon.
