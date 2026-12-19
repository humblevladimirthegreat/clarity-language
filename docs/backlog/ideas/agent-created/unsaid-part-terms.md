# Solver terms for an unsaid part's filler and a content pointer

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item on the solver's encoding.

**Related:** [interpreter, reader rules](../../../meta/interpreter.md), [solver](../../../meta/solver.md), [`scripts/reading.mjs`](../../../../scripts/reading.mjs) (`probe`).

## Problem

A pointer to a part a sentence left unsaid has no solver term of its own:

- 2026-12-17 (`rulings-realizer-gaps`, phase 4): the solver writes a pointer to an unsaid part as the term of its event's verb, so after `dugedel vayebel. zwuzur veruvol.` the question `zayeber veruvol.` is answered *yes* (`node scripts/reading.mjs probe`); the reader now marks such a pointer (`names` `part`, interpreter.md reader rule 6) and equal readings keeps its part, but the translator has no term for the one who filled an unsaid part (a share's `part(E, P)` is the doing, not the doer), nor for a content pointer with no word to read (`dwuher`, `dwuger`).

Still so on 2026-12-18: `node scripts/reading.mjs probe` on that log answers `zayeber veruvol.` (*the seeing ran*) `yes because t:0.1`, where `zwuzur` glosses `←episode-agent.unsaid` (*whoever saw it*). The doer of the cookie's seeing and the seeing itself get one term.

## Sketch

Give the translator a term for the filler of an unsaid part of event `E`, distinct from `E` and from `part(E, P)`: for example a Skolem-style `filler(E, agent)` that `isa` and later pointers can name, and the same for a content pointer with no word to read (`dwuher`, `dwuger`). The probe above then answers *unknown*, and what later turns say of `zwuzur` gathers on the filler, not on the seeing.

## Open questions

1. **The term's encoding.** (a) A function term `filler(E, Part)`; (b) a fresh constant per pointer, joined by an equality rule to later pointers to the same part; (c) reuse `part(E, P)` with a role argument. **Recommendation:** none: the choice shapes every rule that reads a part, and the solver pages own it; it needs the owner of the solver encoding (`solver.md`) to choose, with a probe per option.
2. **Content pointers.** Whether `dwuher` and `dwuger` (a content with no word to read) take the same term as an agent's filler or one of their own.
