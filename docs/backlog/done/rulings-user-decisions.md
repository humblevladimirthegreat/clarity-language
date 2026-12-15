---
{
  "epic": "idea-rulings.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "language"
  ]
}
---
The two rulings the user keeps (the user's word of 2026-12-15): what `oem` claims about a range's end, and where the restrictive relative (*the guard who sits*) is taught. Both open decisions below are settled: 1 (b) with the reworded when-unsure sentence, 2 (a). From the ideas `newcomer-rewrite-leftovers.md` (its F32 (2)) and `dependents-restrictive-relative.md`.

**Why `xhigh`:** each lands on grammar rows and pages across stages, and the lesson's move reorders what a learner meets when.

## `oem` as the when-unsure default for an end

**Design authority:** `ranges.md#ranges`, `ranges.md#number-ranges`, `open-ranges.md`.

The newcomer rewrite recommended `oem` as the when-unsure default for an end. Open decision 1 settles it (b): `oem` keeps its ends in, only roughly placed, as `uem` keeps its end out, so no range form leaves open whether an end is in. `ranges.md#ranges` gains the when-unsure sentence *when you aren't sure exactly where a range stops, soften it with `oem`: its ends stay in, but only roughly placed*, beside the advice in `hooked-joins.md#hooked-joins-time` that *a loose bound is often the honest one*. The range rows state the reading, and `open-ranges.md` follows it (its `zrazal oem zrawal` *about 5 or more* already fits).

## Where the restrictive relative is taught

**Design authority:** `dependents.md#which-noun`, `pronouns.md#resume-r`; `src/grammar/dependents/stand-ins.ts` (two noise entries quote the section).

#### Problem

The follow-up item (`follow-ups.md`, 2026-12-07):

> `docs/grammar/beginner/dependents.md` § `#which-noun` (lines 31–35, `zagayul vehohel. zazozon vezuyol bagayul.`), line 164 (*the dog that runs*) and practice item 5 (lines 541–545) repeat a `-l` noun to mean the same referent, but the parser reads the repeat as a new mention and `pronouns.md#resume-r` says so; the lesson (a restrictive relative clause becomes two sentences about the same noun) needs the `-r` resume, which comes later (pronouns, stage 9).

As the page stood on 2026-12-08, the section is at `dependents.md` lines 25 to 47; its agent summary still says "repeat the full word, with the letter of its role there" (`zagayul vehohel. zazozon vezuyol bagayul.` = *Azozon talks to the guard who sits*), and the *Compare with* line is line 162. A learner who follows the lesson writes a second `-l` noun, which the parser reads as a second guard, so the sentence pair does not say which guard.

Either option keeps the rule that Ageben has no *who / that / which* word and that a one-word description is a `/ɡ/` adjective (`bagayul gonumul`, *an angry guard*). They differ in where the two-sentence relative is taught:

- **(a)** `dependents.md#which-noun` keeps only the one-word adjective, the statement that a clause description needs a second sentence, and the near miss (*tells Alazun that a dog runs*), with a pointer forward in words. The worked pair moves to `pronouns.md` after `#resume-r`, its second sentence picking up the guard with the resume form `#resume-r` teaches, where the learner already knows that `-r` picks up the guard just named. The *Compare with* line and practice item 5 follow it, and the two noise entries in `src/grammar/dependents/stand-ins.ts` (lines 178 and 179) change with the sentences they quote.
- **(b)** The examples switch to names (`zazozon vehohel. zalazun vezuyol bazozon.`), which needs no resume since a name is the same person each time; the section then teaches a non-restrictive relative (*Azozon, who sits*) and drops the *which guard* lesson, so nothing at this stage says how to pick out one of several guards by a clause.

**Settled with this story** (the idea's recommendation, medium): under (a), the dependents section keeps a forward mention in words (*a later lesson shows how to say which guard with a clause*), since the section opens by naming the English construction.

## Definition of Done

- The range rows state that `oem` keeps its ends in, only roughly placed; `ranges.md#ranges` says it with the when-unsure sentence, and `open-ranges.md` follows it.
- The restrictive-relative lesson stands where open decision 2 puts it, its second sentence picking up the guard with a form the learner has met by then, and `npm run lint:ageben` finds no form used before it is taught.
- `dependents.md#which-noun`'s agent summary, its *Compare with* line, practice item 5 and the two noise entries in `src/grammar/dependents/stand-ins.ts` match the section as it then stands.
- `dependents.md#which-noun` says in words that a later lesson shows how to say which guard with a clause, checked with `npm run -s lint:forward-links` if it gains a link.
- Each ruling is a line of `src/grammar/agent-rulings.tsv`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the differences this story's rulings name (`idea-rulings.md#checks`).
- `npm run grammar-rows -- --check` and `npm run unassigned-rows -- --check` pass, and `npm run grammar-rows -- --rulings` reads this story's ledger lines.
- `npm run round-trip -- --check` passes.
- `npm run build` is clean, with each section whose stamp a ruling broke confirmed.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Does `oem` leave open whether an end is in?** The recommendation that `oem` is the when-unsure default for an end held only if `oem` reads as leaving open where the range stops. `ranges.md#ranges` says only *`-m` makes the ends soft, so the range is roughly A through B*, and `#number-ranges` sets `oem` (soft ends) against `uem` (*not quite 5*), which reads more like `oem` still taking its blurred ends in. `open-ranges.md` already has `zrazal oem zrawal` *about 5 or more*; only the when-unsure sentence is missing. Options: (a) `oem` leaves open whether the end is in, and `ranges.md#ranges` gains *when you aren't sure whether an end is in, use `oem`: soft ends leave open exactly where the range stops*, and `open-ranges.md` uses it; (b) `oem` takes its ends in, so there is no neutral form and no default; (c) default to `oel`, which claims the end is in. **Recommendation:** (medium) settle one clause on `ranges.md`, *does `oem` leave open whether the end itself is in?*; if yes, (a), else (b).

   **Research (2026-12-15), how the other ranges mark whether an end is in:**
   - On every range, the hook's vowel claims whether each end is in, never its ending: `oel` both ends in, `uel` the end said second left out, `uol` both out, `ual` only what lies outside (`ranges.md#ranges`). Number ranges do the same (`zragel uel zrazal` = `[3, 5)`), and so do rays in `open-ranges.md#rays`: *at most five* is `zruwal oel zrazal` and *fewer than five* is `zruwal uel zrazal`, a contrast `review-advanced.md` drills (*`oel` keeps the five in, `uel` would leave it out*).
   - The page reads `-m` on the hook as softening each end's position and keeping the vowel's claim: `uem` is *soft exclusion*, *3 up to about 5, not quite 5* (`ranges.md#number-ranges`), so 5 stays out. Read the same way, `oem` keeps its soft ends in. Reading (a) would make `-m` drop the claim on `oel` but keep it on `uel`.
   - One fuzzy end goes on the number, not the hook: `zragel oel zrazam` = *3 to about 5*.
   - Bare orders of magnitude are half-open by definition (`g+e3` = `[10³, 10⁴)`, `digitless-exponents.md`), so they leave no choice.
   - In time and place hooks, `-m` names a looser relation, not an open end: `oem blarl` / `hoemxual` = *in the run-up to*, `oem blohahal` = *in the direction of* (`hooked-joins.md#hooked-joins-time`, `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`). `hooked-joins.md` already advises that *a loose bound is often the honest one*.
   - `knowing.md#when-unsure` makes `-m` the when-unsure choice within an ending set. Which end is in is a choice between vowels (`oel` / `uel`), not endings. The one marker of an unclaimed choice, `wohevem`, sits only before `/th/`, `/h/`, `/ɡ/` or `/w/` words, not before a hook.
   - The engine names `oem` `through.approx` (`src/realize/details.ts`) and reads no end as in or out, so either ruling changes no engine output.

   No range anywhere has a form that leaves open whether an end is in. **Revised recommendation:** (medium-high) (b), with the when-unsure sentence from (a) reworded to match it: *when you aren't sure exactly where a range stops, soften it with `oem`: its ends stay in, but only roughly placed*, beside *a loose bound is often the honest one*. This keeps `oem` and `uem` parallel, gives the newcomer rewrite its when-unsure advice, and adds no reading. A speaker who knows the ends but can't say whether 5 itself is in says `oel`, the everyday range (English *3 to 5* is the same).

   **User decision (2026-12-15):** the revised recommendation: (b), with the reworded when-unsure sentence.
2. **Where the restrictive relative is taught.** (a) Move it to `pronouns.md` after `#resume-r`; (b) keep it in `dependents.md` with names, dropping the restrictive case. **Recommendation:** (medium) (a): it keeps the lesson a learner needs (saying *which* guard) and teaches it where its tool exists, while (b) removes it from the course; dependents keeps the adjective contrast, which is the part a learner can use at that stage. It moves teaching to a later stage, so a learner meets English relative clauses some lessons before they can say a restrictive one.
   **User decision (2026-12-15):** (a).
