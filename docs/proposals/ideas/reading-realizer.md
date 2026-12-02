# Reading realizer (the rest)

**Status:** IDEA, 2026-12-02. The meaning view, the realizer, the round trip over doc examples and variants, and equal readings compared on the meaning view shipped through the plan `reading-realizer.md` (phases 1 to 23, 2026-11-25 to 2026-12-02); [realizer.md](../../meta/realizer.md) owns them, with [equal readings](../../meta/interpreter.md#equal-readings). What is left is the trips that still fail. User decision 2026-12-02: every recommendation of the 21 entries under [gaps](../../meta/realizer.md#gaps) is accepted, as amended in review; the plan `realizer-gaps.md` holds them and carries them out, together with the user's decision of the same date on the standalone multi-vowel `/th/` `-r` join. Nothing here waits on the user.  
**Decided by agent:** 2026-12-02: the standalone `/th/` join frames get no `scope-profiles.ts` change; the user's *pair check* is a `scope.test.ts` case (`thal` with MAY paired by text order), since the stance profile's text-order rows already pair them both ways as the section says, and adding the standalone anchor to the profile also cited it on unrelated stance pairs (medium, not flagged, `9a3a2aa2`). The other option: a standalone row in the stance profile, scoped so it cites only these joins. 2026-11-25: the realizer writes number gloss labels itself in `src/realize/numbers.ts`, from the stem the view keeps, instead of widening the import allowlist to the glosser's `numberLabel` (medium, not flagged, `caac6e3`). The other option: add `numberLabel` from `src/parse/morph-gloss-labels.ts` to the allowlist. That function reads no word, but widening the allowlist is a weaker check.  
**Related:** [realizer.md](../../meta/realizer.md) ([gaps](../../meta/realizer.md#gaps), [variants](../../meta/realizer.md#variants)), [interpreter.md](../../meta/interpreter.md#equal-readings), `src/realize/`, `src/round-trip/`; the plans `realizer-gaps.md` and `executable-grammar-tables.md`

## Problem

The round trip is meant to show that a reading keeps every distinction the grammar makes: every failure should end fixed in the reader, as a stated equivalence in `equal.ts`, or as a logged grammar gap. At the plan's end (2026-12-02) some failures still end nowhere:

- **Doc examples:** 2108 `ok` of 2174. `gap:noRule` 51 (`slot:newMember` 9; `claim`, `overlay:evidential:th`, `overlay:may:th`, `shared:scale` 4 each; `lexReading:restrictor`, `overlay:clause_hinge:th`, `overlay:residue:h`, `unit:h` 3 each; 11 more keys with 1 or 2), `gap:noSpell` 8 (`edge:vocative` 3, `hookJob:span` 2, `overlay:clause_hinge:h` 2, `unit:writingSpan` 1), `skipped:unread` 6, `different` 1 (`zrawaxolamal vuzuvem.`, already a *Gaps* entry).
- **Variants:** 5393 `ok` of 6198. `gap:noRule` 595, `gap:noSpell` 105, `different` 94 (triaged in [variants](../../meta/realizer.md#variants)), `gap:noParse` 11. 48 variants read the same as their original.
- **Grammar gaps:** the 21 entries under [gaps](../../meta/realizer.md#gaps) are decided and are `realizer-gaps.md`'s to land. The counts above are from before it runs; take new ones when it closes.

## Sketch

Run more residue units, as the plan's phases 12 to 22 did: start from `npm run round-trip -- --all-gaps` (and `--variants --all-gaps`), size a unit at about 40 calls on one set of pages, and triage each failure per [realizer.md](../../meta/realizer.md): a reader field (with its `interpreter.md` sentence) before the realizer rule that needs it, an `equal.ts` rule only with a cited grammar sentence, a *Gaps* entry where the page is silent. Two reader notes that need no realizer work yet:

- A plain `/w/` resume the resolver binds hosts its pronoun term (`zazozon welazem gugowul. zalazun welazer gerulol.`, resume-sense.md:48); the trip is `ok` from `values.root`, so the pronoun path is optional.
- Number details `+-`, `#-`, `h+e-` carry `values.marker` apart from `values.number`; no trip reaches them yet.

## Open questions

- **Reading the preference fields.** The plan `executable-grammar-tables.md` states the realizer's [canonical choices](../../meta/realizer.md#canonical-choices) as preference fields on its rows and checks the realizer's code against them, but leaves the code as it is. Should the realizer read the fields instead of its own tables? No recommendation yet; it depends on that plan's pilot, which counts how many of the choices fit a field.
- **Moving `reply.ts`, the solver or the wizard onto the realizer** (a non-goal of the plan): worth a plan of its own once the `noRule` count is small? No recommendation yet; it depends on which consumer needs Ageben from meaning first.

## Background

### Original problem

The checks on the reader are structural. Every construction id has a row, every word lands in exactly one place ([`coverage.ts`](../../../src/interpret/coverage.ts), ratchet at 0 / 0), and the solver accounting checks that each part is used. None of them shows that a reading keeps every distinction the grammar makes. A word can be placed while its ending, its series vowel or its reach is dropped from the reading, and nothing notices until a tool built on the reader gives a wrong answer.

Tools are about to be built on the reader. Each one that finds a gap is tempted to read the spelling itself, which [parse or reading](../../meta/interpreter.md#parse-or-reading) forbids. A check that proves the reading is complete is needed before they are built. Producing Ageben from meaning is also something several of those tools need: replies, solver output, canonical forms for learners, drill generation.

### Goals

- A **meaning view**: a projection of readings with no word pointers, no construction ids and no spellings beyond declared identities. It defines what a reading means.
- A **realizer** that turns a meaning view into a morph gloss, then into Ageben through `glossToAgeben`, with one canonical text per reading.
- A **round trip** over every doc example: read, project, realize, read again, judged by `sameReadings` against the original. It runs in `npm test` with a ratchet, and `npm run round-trip` counts it the way `npm run sweep` counts the solver.
- A **variant corpus**: doc examples with one letter slot changed (series, form, marker, scope, answer, stance, pointer, locus), so each value a slot can take is tried, not only the ones the docs happen to use.
- Every round-trip failure ends in one of three places: fixed in the reader, a stated equivalence in `equal.ts`, or a logged grammar gap.
- A meta note, `docs/meta/realizer.md`, owns the meaning view, the canonical choices, the round trip and the gap log.

### Non-goals

- Parser changes. If a round trip needs one, the unit stops and reports.
- Settling a meaning the grammar leaves open. Such a gap is logged with a recommendation and skipped.
- Style options (word order variants, pronoun or name, spelled or numeric). The realizer writes one canonical text. Options are a later proposal.
- Moving `reply.ts`, the solver or the wizard onto the realizer. They can switch once it is complete; each switch is its own change.
- Showing the realizer on the site.
- The other completeness checks discussed with this one: grammar-anchor coverage, a generated family-by-position grid, self-entailment over the corpus, and a lint on spelling tests in consumers. Each can be its own idea; this plan does not depend on them.

