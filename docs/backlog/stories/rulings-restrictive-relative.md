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
Teach the restrictive relative (*the guard who sits*) where the `-r` resume it needs exists. From the idea `dependents-restrictive-relative.md` (2026-12-08), a follow-up item that `simplify-page-fixes.md` P2 skipped (its item 6) as a grammar decision. Not ready until the user settles open decision 1.

**Design authority:** `dependents.md#which-noun`, `pronouns.md#resume-r`; `src/grammar/dependents/stand-ins.ts` (two noise entries quote the section).

**Why `xhigh`:** the owner settles rulings that land on grammar rows with their parser, page, `unassigned-reserved.md` and `design-decisions.md` edits, which an audited epic leaves to it.

## Problem

The follow-up item (`follow-ups.md`, 2026-12-07):

> `docs/grammar/beginner/dependents.md` § `#which-noun` (lines 31–35, `zagayul vehohel. zazozon vezuyol bagayul.`), line 164 (*the dog that runs*) and practice item 5 (lines 541–545) repeat a `-l` noun to mean the same referent, but the parser reads the repeat as a new mention and `pronouns.md#resume-r` says so; the lesson (a restrictive relative clause becomes two sentences about the same noun) needs the `-r` resume, which comes later (pronouns, stage 9).

As the page stood on 2026-12-08, the section is at `dependents.md` lines 25 to 47; its agent summary still says "repeat the full word, with the letter of its role there" (`zagayul vehohel. zazozon vezuyol bagayul.` = *Azozon talks to the guard who sits*), and the *Compare with* line is line 162. A learner who follows the lesson writes a second `-l` noun, which the parser reads as a second guard, so the sentence pair does not say which guard.

Either option keeps the rule that Ageben has no *who / that / which* word and that a one-word description is a `/ɡ/` adjective (`bagayul gonumul`, *an angry guard*). They differ in where the two-sentence relative is taught:

- **(a)** `dependents.md#which-noun` keeps only the one-word adjective, the statement that a clause description needs a second sentence, and the near miss (*tells Alazun that a dog runs*), with a pointer forward in words. The worked pair moves to `pronouns.md` after `#resume-r`, its second sentence picking up the guard with the resume form `#resume-r` teaches, where the learner already knows that `-r` picks up the guard just named. The *Compare with* line and practice item 5 follow it, and the two noise entries in `src/grammar/dependents/stand-ins.ts` (lines 178 and 179) change with the sentences they quote.
- **(b)** The examples switch to names (`zazozon vehohel. zalazun vezuyol bazozon.`), which needs no resume since a name is the same person each time; the section then teaches a non-restrictive relative (*Azozon, who sits*) and drops the *which guard* lesson, so nothing at this stage says how to pick out one of several guards by a clause.

**Settled with this story** (the idea's recommendation, medium): under (a), the dependents section keeps a forward mention in words (*a later lesson shows how to say which guard with a clause*), since the section opens by naming the English construction.

## Definition of Done

- The restrictive-relative lesson stands where open decision 1 puts it, its second sentence picking up the guard with a form the learner has met by then, and `npm run lint:ageben` finds no form used before it is taught.
- `dependents.md#which-noun`'s agent summary, its *Compare with* line, practice item 5 and the two noise entries in `src/grammar/dependents/stand-ins.ts` match the section as it then stands.
- Under (a), `dependents.md#which-noun` says in words that a later lesson shows how to say which guard with a clause, checked with `npm run -s lint:forward-links` if it gains a link.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.

## Open decisions

1. **Where the restrictive relative is taught.** (a) Move it to `pronouns.md` after `#resume-r`; (b) keep it in `dependents.md` with names, dropping the restrictive case. **Recommendation:** (medium) (a): it keeps the lesson a learner needs (saying *which* guard) and teaches it where its tool exists, while (b) removes it from the course; dependents keeps the adjective contrast, which is the part a learner can use at that stage. It moves teaching to a later stage, so a learner meets English relative clauses some lessons before they can say a restrictive one. Left to the user at the user's word of 2026-12-15.
