# Verbless sentences: follow-ups after the shipped redesign

**Status:** IN PROGRESS. Phase 1 done 2026-12-01 (`6e10313` to `957ad60`; base `0a82fd1`). Phase 2 done 2026-12-01 (`43c9afb` to `a4a2d56`): a lone `vul` reply is traced as `reading.shortReply`; the realizer writes an asked restrictor by its fill-ask gloss first in the body, a stand-in link an extra noun hosts, a lone `vul` reply as `vul.`, and a reply to an asked `/w/` restrictor as that word alone (`wal.`), so `fill-ask-jobs.md` 41 to 54, 181 and 199, `more-occasions.md:100` and `hooks.md:251` round-trip; round trip `ok` 1074 → 1084, seven keys P1 raised accepted (their trips got further; no `ok` trip failed). **Not done:** § 2, the dead-code deletion, waits on a blocking decision (below): its premise does not hold. **Findings of P2:** § 1's three logs leave a part `unused` only because their replies hold no content (a stand-in with nothing after it, `ar` with no landmark before it), as the same full clause does (rows 38 and 39 of `solver.md`); replies with content, `vul.` and `vul. vul.` leave nothing, now pinned in `translate.test.ts`, so translate needed no change. **User decisions:** 2026-12-01, a reply with nothing before it gets no **Fix it** item on `fill-ask-jobs.md`, and a lone `vul.` after a sentence carries that sentence in with a denial. **Decided by agent:** none in P2 (the `wal.` reply row was autonomous, inside `37cce97`). **Deferred, unplanned:** a lone `vul` after a verbless claim (`zodozel gelazem. vul.`) keeps its old `vul()` reading; after a clause join whose gradable word is in an earlier member (`zazozon vowurol hadurom xam zalazun veruvol. welazem.`) the reader puts `welazem` over the whole clause; `zazozon vowurol. herom blarl.` is still a `noRule overlay:clause_hinge:*:while` gap (its stand-in hosts a pronoun and its link has no `to`). Next: the user settles § 2; then, if the branch stays, cut this file to an idea for the deferred items; if it goes, one small unit deletes it.

**Background:** the verbless-sentences redesign shipped in five phases (2026-11-26 to 2026-12-01; phase 5 `944f129` to `34524ae`). [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81) own it now. That run's state sits in `docs/proposals/run-state/verbless-sentences-redesign/`.

**Decided by agent during the redesign** (awaiting the user's review; none flagged): 2026-11-30, verbless bodies the grammar teaches as sentences of their own are not short replies (`predication.md` § 1, *Taught standalone forms*), medium; 2026-11-30, a sentence-final `/ɡ/` after a closed list in a verbless body is the predicate, high; 2026-11-30, a lone clause join keeps its taught standalone reading, medium; 2026-11-30, a verbless reply that `fillAnswers` ties to a blank is `reading.blankAnswer`, homed at `questions.md#fill-ask`, medium (these four are inside `a26c021`); 2026-11-30, a lone `/w/` reply whose host is a `/th/` word brings that word into the reply, medium, `dbb5a58`; 2026-12-01, a hinge or hook whose stand-in clause is the whole body (`thahum blarl zazozon vehohel.`, `ul barl zalazun vezuvel.`) is a short reply, so with nothing before it is rejected (`shortReplyNoSentence`), medium (inside `9b31fe9`).

**Related:** [solver.md](../../meta/solver.md), [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts).

**Depends on:** none. **Order:** none.

## Findings

### 2. Dead code in `fragment()`

The plan held that the verbless-list branch of `fragment()` ([`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts), its last three lines; its doc comment's *R4c decision 5* sentence) could no longer be reached. P2's sweep (`npm run sweep -- --texts fragment`) found it still reached: `zobudal zuel` and `zovobul zuel` (`rank-joins.md` 170, 216, 219), phrases with no end mark, which the short-reply check does not reject (`joinSeries:ue`, 3 left). The B6b branch for a lone stand-in or hook is reached 140 times by phrases. `solver.md` now says a verbless list in a phrase with no end mark is the `fragment` case. The branch is kept until the user decides.

## Implementation plan

No phase is planned. If the user decides to delete the branch, one `proposal-worker` unit (`model: opus`, effort `high`) makes the end-mark-less phrases take another path first, then deletes the branch and its comment sentence. **May edit:** `src/interpret/translate*.ts`, `docs/meta/solver.md`.

## Open decisions

### Delete the verbless-list branch of `fragment()`? (blocking: scope)

**Problem:** the branch is live for end-mark-less phrases (above), so deleting it is no longer dead-code removal: those phrases would lose their `fragment` reading in the solver.

**Options:** (a) keep the branch and close § 2 (the plan's premise was wrong); (b) give those phrases another path, then delete it.

**Recommendation:** (high) (a). The branch reads phrases that the grammar still shows, and nothing in the plan needs it gone. Blocking because it drops a proposal item.

## Background

### Problem

The redesign left small gaps that no plan covered: replies the solver drops (§ 1), dead code (§ 2), and three reply shapes the realizer cannot write (§ 3). Phase 1 fixed the parser's stand-in message and its `/w/` host count after a clause join, and built the reader marks § 3 needs.

### Goals

- Every short reply the grammar teaches translates with no `unused` part, and the three realizer gaps of § 3 round-trip.
- A lone `vul.` after a sentence has a reading, taught on the page (done in P1), and round-trips.

### Non-goals

- No change to what a reply with nothing before it means or whether it is rejected, `vul.` included.
- No new Practice item: the `fill-ask-jobs.md` checkpoint's decision items are at their cap (3), and `causation.md` Fix it 3 already drills the rejection (the user, 2026-12-01).
- The solver's `noRow edge:force` for a logged fill-ask question (seen in the P1 probes) is a separate gap, not this plan's.
