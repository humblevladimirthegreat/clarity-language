# Verbless sentences: follow-ups after the shipped redesign

**Status:** IDEA, 2026-12-01. The verbless-sentences redesign shipped in five phases (2026-11-26 to 2026-12-01; phase 5 `944f129` to `34524ae`): existence takes `vuzuvem`, a subject plus a predicate is a claim, and every other verbless body is a short reply (D1 to D15, N1 to N8, O1, O2, settled by the user 2026-11-26 and 2026-11-30). [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81) own it now. Final gate: round trip `ok` 706 → 1074 against the run-start save. **Decided by agent** (awaiting the user's review; none flagged): 2026-11-30, verbless bodies the grammar teaches as sentences of their own are not short replies (`predication.md` § 1, *Taught standalone forms*), medium; 2026-11-30, a sentence-final `/ɡ/` after a closed list in a verbless body is the predicate, high; 2026-11-30, a lone clause join keeps its taught standalone reading, medium; 2026-11-30, a verbless reply that `fillAnswers` ties to a blank is `reading.blankAnswer`, homed at `questions.md#fill-ask`, medium (these four are inside `a26c021`); 2026-11-30, a lone `/w/` reply whose host is a `/th/` word brings that word into the reply, medium, `dbb5a58`; 2026-12-01, a hinge or hook whose stand-in clause is the whole body (`thahum blarl zazozon vehohel.` *Because Azozon sits.*, `ul barl zalazun vezuvel.`) is a short reply, so with nothing before it is rejected (`shortReplyNoSentence`), as D10 lists *Because of X.* among the replies, medium (inside the F2b-3 commit `9b31fe9`; earlier F2b-3 workers had accepted it).

**Related:** [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), [realizer.md § gaps](../../meta/realizer.md#gaps), [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`resolve.ts`](../../../src/parse/resolve.ts), [`read-reply.ts`](../../../src/interpret/read-reply.ts).

## Problem

The redesign left small gaps that no plan covers:

1. **Solver.** After a sentence, the short replies `herom blarl.`, `huxal blarl.` and `zarx ar.` leave their parts marked `unused` in translate, so the solver drops what the reply said.
2. **Dead code.** The verbless-list branch of `fragment()` (`src/interpret/translate-helpers.ts`, about line 247) can no longer be reached, since a verbless list with nothing before is now rejected.
3. **Parser message.** `clauseText` prints a hinge's stand-in twice in the `shortReplyNoSentence` message (`thahum blarl blarl zazozon vehohel`): once as hosted, once as the dependent's.
4. **Chain hosts.** A chain of replies that starts at a clause join counts the join's members as one part, so `wReplyHost` may find two hosts where the reader finds one.
5. **Reader marks for the realizer** (listed under `realizer.md` § gaps): the asked `har` / `war` restrictor is not marked as the fill-ask's blank, so `yel har zahelan vowurol. hanurul.` (`fill-ask-jobs.md:41-54`, `:181`) cannot round-trip; the stand-in link of `hooks.md:251`; a lone `vul.` after a clause carries nothing in.
6. **Practice.** The `fill-ask-jobs.md` checkpoint has no **Fix it** item for a reply with nothing before it (`gelazem.`): its decision items are at their cap (3). `causation.md` Fix it 3 drills the rejection instead.

## Sketch

- 1: give the translate step the reply's own parts the way it takes a full clause's, through the rebuilt reading.
- 2 and 3: delete the branch; print each stand-in once.
- 4: count a join's members as separate parts in `rebuiltGradable`.
- 5: the reader puts `values.ask` on the asked restrictor frame, and the realizer writes it with `fillAskGloss`, first in the body; the stand-in link spells as its hook plus the `-l` copy of the blank; a lone `vul.` carries the clause before, with the denial.

## Open questions

- **A Fix it item for `gelazem.` alone.** Options: (a) leave it to `causation.md`; (b) replace *Pick one* 1 of `fill-ask-jobs.md` with it; (c) raise the cap. **Recommendation:** (medium) (a), since one checkpoint already drills the rejection and the cap keeps the Beginner checkpoint short.
- **A lone `vul.` after a clause.** Should it carry the clause in, as *(She) doesn't*? **Recommendation:** (medium) yes, as D4 already carries a denial into a reply.
