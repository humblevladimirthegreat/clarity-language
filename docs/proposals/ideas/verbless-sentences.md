# Verbless sentences: replies the reader still reads the old way

**Status:** IDEA, 2026-12-01. The verbless-sentences redesign and its follow-ups shipped (2026-11-26 to 2026-12-01; follow-ups `6e10313` to `a4a2d56`): existence takes `vuzuvem`, a subject plus a predicate is a claim, every other verbless body is a short reply, and a lone `vul.` after a sentence carries that sentence in with a denial. [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md), [solver.md](../../meta/solver.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81) own it. **User decisions:** 2026-12-01, a reply with nothing before it gets no **Fix it** item on `fill-ask-jobs.md`; a lone `vul.` after a sentence carries that sentence in with a denial; the verbless-list branch of `fragment()` in [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts) stays, because end-mark-less phrases on `rank-joins.md` (`zobudal zuel`, `zovobul zuel`) still reach it. Run state: `docs/proposals/run-state/verbless-sentences-redesign/` and `docs/proposals/run-state/verbless-sentences/`.  
**Decided by agent during the redesign** (awaiting the user's review; none flagged): 2026-11-30, verbless bodies the grammar teaches as sentences of their own are not short replies (`predication.md` § 1, *Taught standalone forms*), medium; 2026-11-30, a sentence-final `/ɡ/` after a closed list in a verbless body is the predicate, high; 2026-11-30, a lone clause join keeps its taught standalone reading, medium; 2026-11-30, a verbless reply that `fillAnswers` ties to a blank is `reading.blankAnswer`, homed at `questions.md#fill-ask`, medium (these four are inside `a26c021`); 2026-11-30, a lone `/w/` reply whose host is a `/th/` word brings that word into the reply, medium, `dbb5a58`; 2026-12-01, a hinge or hook whose stand-in clause is the whole body (`thahum blarl zazozon vehohel.`, `ul barl zalazun vezuvel.`) is a short reply, so with nothing before it is rejected (`shortReplyNoSentence`), medium (inside `9b31fe9`); 2026-12-01, a reply to an asked `/w/` restrictor is written as that word alone (`wal.`), high, autonomous (inside `37cce97`).  
**Related:** [`read-reply.ts`](../../../src/interpret/read-reply.ts), [`read.ts`](../../../src/interpret/read.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`translate.ts`](../../../src/interpret/translate.ts).

Not design authority. Each item carries out a reading the grammar pages already give; none adds a form.

## Problem

Three reply shapes still read the way they did before the redesign, so the tools disagree with the grammar on them:

1. **A lone `vul` after a verbless claim** (`zodozel gelazem. vul.`) keeps its old `vul()` reading. The user's 2026-12-01 decision says a lone `vul.` after a sentence carries that sentence in with a denial, and a verbless claim is a sentence, but the reader has no denied verbless claim to build.
2. **A `/w/` reply after a clause join whose gradable word sits in an earlier member** (`zazozon vowurol hadurom xam zalazun veruvol. welazem.`): the reader puts `welazem` over the whole clause, and the parser and reader disagree on which member hosts it.
3. **A stand-in that hosts a pronoun** (`zazozon vowurol. herom blarl.`) is still a `noRule overlay:clause_hinge:*:while` gap in the solver: its link has no `to`.

## Sketch

These fixes are guesses from the follow-up run's notes; none has been probed.

1. Give the reader a denied verbless claim: the carried-in claim with its predicate denied, as a denied verb is for a verbal sentence. The realizer then writes it back as `vul.` after the claim.
2. Make the reader's `/w/` host search walk the join's members the way the parser's host count does since the follow-ups, so both pick the member that holds the gradable word.
3. Let the stand-in's link take the pronoun's antecedent as its `to`, then add the solver row for the `while` hinge it reaches.

## Open questions

- **Item 1: what does a denied verbless claim deny?** Options: (a) the predicate alone, as `vul` denies a verb; (b) the whole claim. No basis to choose yet: probing how the reader denies a verbal sentence after `vul.` (`npm run reading`) would show which one keeps a learner on one rule.
- **Items 2 and 3** carry out readings the pages already give and leave nothing to decide that is visible now.
