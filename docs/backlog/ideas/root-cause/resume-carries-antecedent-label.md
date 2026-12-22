# A resume carries its antecedent's meaning in one place

**Status:** IDEA, 2026-12-22.

**Related:** [`src/interpret/read-context.ts`](../../../../src/interpret/read-context.ts), [`src/interpret/read.ts`](../../../../src/interpret/read.ts), [`src/realize/terms.ts`](../../../../src/realize/terms.ts), [`src/realize/terms-pronoun.ts`](../../../../src/realize/terms-pronoun.ts), [glosses.md#round-trip](../../../meta/glosses.md#round-trip).

## Problem

A content word on **-r** means the word it resumes (pronouns.md#resume-r). The reader records that word's root on the resume, and the realizer writes `←` and the root's label. For each kind of antecedent whose meaning is not its root's, one more case was added, on both sides:

- a resumed linker carries the linker's gloss (`619291e04`, `reading-realizer` C15b, `linkerLink` in `read.ts`);
- a topic word on **-r** carries the label of the word it resumes (`4a6da2c46`, `reading-realizer` C19c, also `linkerLink`);
- a plain word on **-r** that resumes a relation word carries its gloss in `values.gloss` (`76f255cdd`, `reading-realizer` C22, `resumedRelation` in `read-context.ts`, read by `plainWord` and `thingLeaf`);
- a resume of a degree word carries the degree word's job in `values.degree` (`forms-degree-words` C1b: `resumedDegree` in `read-context.ts`, called from `resumedRelation`, `pronoun` in `read-terms.ts` and `callTerm`; read by four realizer branches: `plainWord`, `predicateWord`, `thingLeaf`, `pronounLeaf`).

Each case walks the same resume-of-a-resume chain to the first word, and the realizer gives each resume route (detail, predicate, thing, pronoun, call, linker) a branch of its own.

## General change

The reader records on every content resume what its first antecedent means, by one function: an overlay's gloss, a linker's gloss, a degree word's job, else its root. Every resume route reads that one record. The realizer then has one resume leaf, `←` and the antecedent's label, which each route calls, so a new kind of antecedent is one case in one place on each side.
