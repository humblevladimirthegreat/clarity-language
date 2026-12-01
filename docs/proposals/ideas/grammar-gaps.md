# Grammar gaps: what is left

**Status:** IDEA, 2026-12-01. Cut down from the plan `grammar-gaps.md` when its seven phases finished on 2026-12-01: the grammar gaps, the verbless replies and the depiction relation shipped, and their grammar pages, [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-84) own them. What is left is two blocking questions and the gaps the run found but did not fix. The style review of the run's prose is unit GG1 in `grammar-newcomer-rewrite.md`.

**Related:** [joins.md](../../grammar/intermediate/joins.md), [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md), [evidentiality.md § hand depth](../../grammar/intermediate/evidentiality.md#hand-depth), [unassigned-reserved.md](../../meta/unassigned-reserved.md), `src/interpret/read.ts`.

## Problem

Gaps the run found and left, for the user (D9: the run logged them instead of fixing them):

*Phase 1:* a solver question that uses a pronoun (`? zodozer …`) is always `unknown`, since each reading has its own pronoun id; a question that asks a whole-list denial is `unknown` even when the log holds the same sentence; a range blank (`aor`) takes a citation reply that the reader does not rebuild.

*Phase 2:* the solver has no row for a sake frame (`noRow lexReading:sake`); say-reasons.md:170 and :178 still fail round-trip on a clause term; the round-trip ratchet already stood above its stored values for about 25 keys before phase 2 (such as `unit:linker`, `slot:newMember`, `lexReading:standIn`), and nobody has accepted or lowered them; after phase 4, about 30 keys stand above (such as `claim` 116 → 144, `slot:newMember` 130 → 180, `unit:linker` 43 → 72).

*Phase 5:* the solver has no row for a reported question, so `zazozon vanam derl zar vowurol.` is now left as `unused blank` (it used to encode *someone walks*); a sentence-initial `xun` (`xun zazozor vowurol.`) is read as a linker and not denied; a bare number blank inside `derl` still goes to the outer ask under a question and is not collected under a statement; a `/w/` resume glosses the nearest word on its root, so `zazozon welazem gelazem. zalazun welazer gugowul.` glosses `w-←big`.

*Phase 6:* relations.md Ageben → English 2 uses `hewem blarl`, though the drill allowlist row says no `blarl`.

## Sketch

None yet. Each gap above is its own small item; the two questions below need the user first.

## Open questions

1. **V3: what a trailing stand-in with nothing after it reads as** (blocking). The plan said `zazozon vowurol. herom blarl.` is a stand-in that hosts a pronoun, and asked the reader to link it to the pronoun's antecedent and the solver to add the `overlay:clause_hinge:*:while` row. Its premise does not hold. The parse gives `blarl` no antecedent, and no anaphor is listed. joins.md:284 says a clause-final stand-in points to the **next** sentence, and stand-in-vowels.md teaches a back-pointing stand-in as a *Fix it* error (`darth` is the right form). Also, the `/h/` `while` hinge is a detail, not a frame, so even `zazozon vowurol herom blarl. zalazun vehohel.` gets no link to the next sentence (`hostedTerm` in `read.ts` links only frame hinges). Options: (a) give a clause-final `blarl` on a `/h/` hinge the same next-sentence link the frame hinges get, and add the `while` row. V3's own example, with no next sentence, then stays unread. (b) Read a stand-in with no following sentence as pointing back, which contradicts stand-in-vowels.md. (c) Reject a hinge stand-in with no sentence after it, which restricts the language. Blocking: (b) contradicts a grammar page, and (c) restricts the language. **Recommendation:** (medium) (a), and leave the trailing form as it is until the user rules on (c). No later phase builds on V3.

2. **INTUITION with `th#N` (blocking, 2026-12-01, phase 7).** [evidentiality.md](../../grammar/intermediate/evidentiality.md#hand-depth) says INTUITION takes no `th#N`, in prose only, but the parser accepts `zalazun thabem throdol vudurul.` (`th-INTUITION | th-2nd-hand`), so the page has no Fix it item for it. Options: (a) the parser rejects the pairing, with an `unassigned-reserved.md` entry and a Fix it item; (b) leave it as prose-only guidance. Blocking, since (a) restricts the language. **Recommendation:** (medium) (a): the page already calls the pairing unused, and a rejection lets the checkpoint drill it.
