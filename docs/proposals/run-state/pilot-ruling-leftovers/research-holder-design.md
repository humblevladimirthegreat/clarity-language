# Research: decision 7's PLAN slot and the *although* marker name

Read-only research for open decision 7 (`pilot-ruling-leftovers.md#od-holder`). Nothing outside this file was edited.

## 1. Should a holder's PLAN get its own `readingFrames` slot?

**Question.** Should only `overlay:plan:th` get a new slot (draft, low confidence)? Or should one slot serve PLAN, WANT and DECISION?

**Evidence.**
- The pages teach the three as one pattern. `want-and-decide.md#whose-intention`: "After a holder, WANT and DECISION are the holder's, just as PLAN is for someone else's plan." The same section gives one question rule for all three: "a bare WANT, PLAN, or DECISION asks about the listener's mind". The same holds with *we*. `evidentiality.md#carry-forward` (quoted at `interpreter.md:449`) also treats them alike: "A sentence that only plans, wants, or decides claims nothing". `interpreter.md:465` lists WANT, PLAN and DECISION together as the stances a holder sits on.
- The solver already treats the three alike in one place. `ZONE_INTENTIONS` (`src/interpret/translate-helpers.ts:30`) maps the three keys to `plan` / `want` / `decision`. Row 14 (`solver.md:160`) gives `Z` = `plan(H)`, `want(H)`, `decision(H)` (R4b decision 3: "a want or a decision is … as a plan"). All three names are already in `RESERVED`.
- The pair table has one row for the whole family: `holder` over `intention` (`src/grammar/holder.ts:273-278`). `FrameMember` (`src/parse/scope.ts:130`) has no plan, want or decision member.
- A probe (`tmp/scratch/holder-intent.probe`) shows the three behave the same today. Each one, alone or under a holder, is `left noRow overlay:{plan,want,decision}:th`. The stack `zuwen thalol thagom thogel vowurol.` is left on `want`.
- The examples are spread across all three. `find.mjs --over holder --under intention`, by the stance's form (approximate): PLAN 19, WANT 14, DECISION 7.
- The meanings differ only in the endings and in time. PLAN is about a later act (`intention.md#plan`). DECISION "carries no time" and its `-m` "makes a claim of its own" (`want-and-decide.md:138,167`). No drafted row writes the endings or the time into the term. The wrap names stay distinct (`plan(T)` / `want(T)` / `decision(T)`), so a shared slot merges nothing. A WANT question cannot match a PLAN fact.
- Attempt (`overlay:attempt:h`) is in the same family but reads differently. It "says the attempt happens" and is "not a stance, no holder" (`try.md:16,44`). It must stay out of any shared slot.

**Options.**
- (i) **PLAN-only slot** (draft). The family-wide `holder over intention` row would carry a `plan(T)` rule that the code applies only to plan. WANT and DECISION would stay left. This brings back the drift `d2.md` found: a table row the translator never consults. A second and third slot would follow later, each a copy of the first.
- (ii) **PLAN-only slot plus a `plan` member** (d2's option ii). This makes the table accurate. WANT and DECISION stay left, although the page teaches them as the same construction.
- (iii) **One intention slot.** Key it on the three `ZONE_INTENTIONS` keys, not the family, so attempt stays out. Take the wrap from that map: `view(H, W(T))` under a holder and `W(T)` alone. Stacks keep today's behaviour: the first stance takes the slot and the rest stay `other` (left). The table and the code then agree. WANT and DECISION read as `want-and-decide.md` teaches them. The cost is two more row texts (want and decision, alone and under a holder) for the user to confirm under decision 1. They match PLAN's apart from the wrap name.

**Recommendation.** (iii), with the want and decision rows drafted for confirmation at the same gate. If the user keeps S4 to PLAN, still build the shared slot, but split the family into members so the table states `noRow` for want and decision. Do not use (i).

**Confidence: medium** (the draft said low). The pages and the existing zone row both treat the three as one construction, and no difference in meaning reaches the term. It is not high for two reasons: (iii) widens S4's rows, which is the user's call, and it is tied to the term-shape choice (`view(H, plan(T))` vs `plan(H, T)`). The zone row's `plan(H)` points toward the second of those.

## 2. Marker name: `although` or `despite`

**Question.** Which name should row B's predicate take for `thezem`?

**Evidence.**
- The parser glosses `thezem` as `th-although` in both uses. The clause use is `zazozon vowurol thezem blerulal.` → `[th-although | bl-rain]`. The noun use is `zazozon vowurol thezem blalazun.` → `[th-although | bl-Alazun]`.
- `dependents.md#hinges` heads the section "Because, although (hinges)". Its table row reads `thezem blarl` *although / even though* (line 126). It uses *despite* only for the noun use (line 143).
- The doc examples split: `thezem` + `blarl` 19, `thezem` + a `bl-` noun 14 (`find.mjs`).
- The solver's convention is that the predicate is the hinge's gloss, as the member id is: "A hinge's member is the one its gloss names" (`hinge.ts:15`). This gives `if`, `iff`, `because`, and `onlyif` from `only-if`. `d3.md` already makes the member id `although`. The parser already names the stack `"although if"` (`src/parse/enforce-structure.ts:124`). `interpreter.md:32` lists *although* in the hinge family.
- English *despite the rain* has more than one Ageben form. One is `uom berulal` (`extra-noun-hooks.md:172-184`, `contrary-to.md:75`, `english.md:269`), whose solver term is already `against(T, Z)`. Another is `gezem` after a noun (`more-hinges.md:120-124`).
- `solver.md` and `glosses.md` have no rule on marker names beyond `RESERVED` (`solver.md:25`).

**Options.**
- `although`: matches the gloss, the member id, the parser's stack name and the page heading. The argument order `although(Cond, Out)` matches `because(C, O)` and `if(C, O)`.
- `despite`: names only the noun use. It is also the English word the pages use for `uom`, which is `against` in the solver, so it invites confusing the two terms. It would be the first hinge predicate that differs from its member id.

**Recommendation: `although`. Confidence: high** (the draft gave no recommendation). Learners never see the name; it appears in programs, goldens and `solver.md`. `although` keeps those three in line with the gloss that readers see, and keeps `thezem` apart from `uom`'s `against`.
