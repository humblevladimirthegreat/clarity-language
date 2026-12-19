# Solver rows for readings the pages teach

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` from four follow-up items, each a reading a grammar page teaches that the solver does not hold.

**Related:** [speech-act verbs](../../../grammar/advanced/stand-in-roles.md#speech-act-verbs), [ability fallback](../../../grammar/beginner/can-and-cant.md#ability-fallback), [more hinges](../../../grammar/intermediate/more-hinges.md), [hooked joins that point back](../../../grammar/advanced/hooked-joins.md#hooked-joins-point-back), [adding a solver row](../../../meta/solver.md#adding-a-row).

## Problem

The reader reads each of these sentences, but the solver either has no row for the frame or encodes it so that a question the page answers comes out *unknown* or wrong. Each fix adds a predicate or an inference, so each is a row to design (`solver.md#adding-a-row`), not a point fix. Checked on 2026-12-18 with `node scripts/reading.mjs probe --program`:

| Page | Sentence | What the solver does |
|------|----------|----------------------|
| `stand-in-roles.md#speech-act-verbs` | `varn zalazun vehohel.` (no `/z/`: *you can make that speech act*) | `holds(varn(d(cl(ehohe(z(alazu))))))`, the same term as with a `/z/`; no reading says the act may be made |
| `stand-in-roles.md#speech-act-verbs` | `zazozon balazun varn zalazun vehohel.` (a verb with a role of its own beside its sentence) | `holds(varn(z(azozo),d(cl(…)),b(alazu)))`; the item's own example with a `/d/` (`zazozon dodozel varn zalazun vehohel.`) is now refused as `joinlessRun` |
| `can-and-cant.md#ability-fallback` | `zazozon hodaxol. zalazun hodaxor.` (*the same activity, still not named*) | `abl(act(unnamed("t:0.0"),…))` and `abl(act(unnamed("t:0.1"),…))`: the resumed word gets an activity of its own; the reading has no resume link either |
| `more-hinges.md` | `zuwen vowurol thovam blarl zalazun vehohel.`, `zazozon vowurol hezem blarl zalazun vezuvel.` | `left t:0.0 noRow overlay:clause_hinge:th` and `noRow overlay:clause_hinge:h` (4 `hezem` texts left in the sweep) |
| `hooked-joins.md#hooked-joins-point-back` | `zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.` | the reader binds `zerxual` to `bluzahal`, the latest landmark, but the solver leaves `t:0.2` as `noRow joinSeries:ua` and the `anaphor:landmark` link unused, so no probe checks which landmark it binds |

The third of the speech-act readings the item named, `darn` giving the same term as `darl`, is fixed: `darn` now gives `d(sa(a,cl(…)))` and `darl` `d(cl(…))`. The verb-list reading of `vul hahom` that leaves six `more-hinges.md` denials unwritten is a realizer gap the refill's *realizer writers* group fixes.

## Sketch

One row per frame, each with a reading probe as its witness:

- **A speech-act verb with no `/z/`**: a modal term over the act (`may(varn(…))`, or the term the ability rows use), so `? zalazun vehohel.` stays unknown and a question about the act's possibility follows.
- **A speech-act verb with roles of its own**: the roles go on the act term, as they do now; the row says so and a probe pins it.
- **A resumed hostless ability word**: the reader gives `hodaxor` a resume link to the latest hostless ability word, and translation row 61 reuses that word's `unnamed(Id)`.
- **`thovam` and `hezem`**: rows for *so that* and the `/h/` condition hinge, modelled on the existing `/th/` hinge rows (`overlay:clause_hinge:*` for time).
- **A hooked join that points back**: the solver reads the bound pronoun's landmark (`anaphor:landmark`) as the member it names, so `zerxual vezuvel` claims something of `bluzahal`.

## Open questions

1. **What a bare speech-act verb claims.** (a) A possibility over the act; (b) the act with an unnamed speaker; (c) nothing beyond the content, as now. **Recommendation:** (a), since the page glosses it *you can make that speech act*; confidence medium.
2. **How a resumed ability word finds its activity.** (a) The latest hostless ability word in the turn or the conversation; (b) only in the same turn. **Recommendation:** (a), as other `-r` resumes reach back across turns; confidence medium.
3. **Whether `thovam` and `hezem` claim their clause.** *So that* states an aim, not that the clause happens; the `/h/` condition hinge may be a condition like `thohem`. No page states the solver terms; the user settles them.
4. **One story or several.** Each row is a review-later row of the solver; the five could be one story with a unit each. No open story edits the solver rows now.
