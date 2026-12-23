# Wizard mysteries: working out what happened from what witnesses say

**Status:** IDEA, 2026-12-22. Moved out of `wizard-adventure.md` (user, 2026-12-22), where it was a subsystem of the wizard game.  
**Related:** the game it belongs to (`wizard-adventure.md`); events and witnesses in the log (`wizard-engine.md#log`); `evidenceOf` in [evidence.ts](../../../src/interpret/evidence.ts) and [knowledge views](../../meta/interpreter-hosts.md#knowledge-views); the [solver's jobs](../../meta/solver-jobs.md); the puzzle generator of `logic-grids.md`; `various-interpreter-applications.md`.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

Ageben makes a speaker mark how they know a thing, and the learner sees that only in examples. Nothing yet makes the mark matter: a player should be misled by a witness who only heard it, and notice why.

## Sketch

A detective subsystem of the wizard game, for the language's bias-awareness theme: the player works out what happened from what witnesses say, and the skill is knowing how each witness knows. It opens with [evidentiality](/evidentiality#evidentiality), and causal accusations wait for [causation](/causation).

- **Witnesses mark their source.** Every claim carries how the witness knows it ([evidentiality](/evidentiality#evidentiality), [evidence strength](/evidentiality#evidence-strength), [second-hand and further](/evidentiality#hand-depth)). A confident witness who only heard it is the classic trap.
- **Interviews are information gaps.** The player asks [who, where, when and why](/fill-ask-jobs), and can ask a witness for their [source](/evidentiality#source). Two witnesses may each hold half of a fact.
- **Biased witnesses.** Some witnesses have a stake in the outcome (their [sakes](/for-a-sake#whose-stake)), and the case gives the player a way to find that out. Learning that a witness has a reason to blame someone, without assuming they are lying, is the lesson.
- **Accusations are sentences.** To close a case the player states what caused what, with [*because*](/because-and-iff) and [fault](/fault#fault), and marks how they know it. The engine checks the claim against the case's hidden facts. A true claim stated with too much certainty from weak evidence is accepted, but a character points out the overreach.
- **Wrong accusations cost story, not grammar.** An accused innocent is hurt and says so, and the case continues; the player apologizes and keeps going. This keeps the game's rule of no penalty for language errors: the cost is for a wrong judgment, not a wrong sentence.
- **Generated cases.** A case is a small hidden event graph (who did what, who saw, heard or inferred which part), and witnesses' lines come from it through the same generator as narration. In the interpreter's terms the hidden events are logged claims, each witness holds the part of that log they saw or were told, and a witness's line is one of those claims under the evidence `evidenceOf` reads for how they came by it. An interview is a question matched against one witness's log; checking an accusation is a match against the hidden claims, and overreach is a stance on the player's sentence stronger than the evidence `evidenceOf` finds behind it. Authored cases carry the main thread; generated ones are errands that review what is due.
- **The journal holds the evidence**, each claim with its witness and the channel and source `evidenceOf` reads, so the player reasons from a record rather than memory.
- **Solver-built mysteries** [solver]. A generated case has exactly one solution at a chosen difficulty, with the puzzle generator of `logic-grids.md`. Each witness concludes only from what they saw or were told (their evidence as `evidenceOf` reads it), so a witness can be honestly wrong and can mark a claim as inferred. A fault accusation is checked by switching the named cause off and solving again.
- **A familiar that hints with a question** [solver]. When the player is stuck in an interview or an information gap, the familiar asks the question whose answer would narrow things most, in Ageben within the player's reach. The hint is input the player can reuse. The same measure lets a character remark on how much the player's own question settled.
- **Characters who push back on reasoning** [solver]. A character answers an argument with *that follows only if also …*, and can say which of their own beliefs rest only on what someone told them (no first-hand item in `evidenceOf`). A puzzle of freeing a character from a belief with no evidence can then be generated.

## Open questions

1. **What comes first.** (a) One authored case, by hand; (b) the generator. **Recommendation:** (a): it shows whether questioning witnesses is fun before anything is generated, and it is the generator's first test. Confidence **medium**.
