---
{
  "epic": "agent-ideas.md",
  "after": [
    "engine-follow-ups-2026-12-17"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ],
  "kind": "solver-row",
  "audit": "review"
}
---
Adds the solver rows for four readings the pages teach (a resumed hostless ability word, the *so that* and *whereas* hinges, a hooked join that points back), and pins the speech-act verb with a role of its own and the bare speech-act verb with probes.

**Ideas:**

- `solver-rows-taught-readings.md`, *Solver rows for readings the pages teach*:

  > The reader reads each of these sentences, but the solver either has no row for the frame or encodes it so that a question the page answers comes out *unknown* or wrong. Each fix adds a predicate or an inference, so each is a row to design (`solver.md#adding-a-row`), not a point fix. Checked on 2026-12-18 with `node scripts/reading.mjs probe --program`:
  >
  > | Page | Sentence | What the solver does |
  > |------|----------|----------------------|
  > | `stand-in-roles.md#speech-act-verbs` | `varn zalazun vehohel.` (no `/z/`: *you can make that speech act*) | `holds(varn(d(cl(ehohe(z(alazu))))))`, the same term as with a `/z/`; no reading says the act may be made |
  > | `stand-in-roles.md#speech-act-verbs` | `zazozon balazun varn zalazun vehohel.` (a verb with a role of its own beside its sentence) | `holds(varn(z(azozo),d(cl(…)),b(alazu)))`; the item's own example with a `/d/` (`zazozon dodozel varn zalazun vehohel.`) is now refused as `joinlessRun` |
  > | `can-and-cant.md#ability-fallback` | `zazozon hodaxol. zalazun hodaxor.` (*the same activity, still not named*) | `abl(act(unnamed("t:0.0"),…))` and `abl(act(unnamed("t:0.1"),…))`: the resumed word gets an activity of its own; the reading has no resume link either |
  > | `more-hinges.md` | `zuwen vowurol thovam blarl zalazun vehohel.`, `zazozon vowurol hezem blarl zalazun vezuvel.` | `left t:0.0 noRow overlay:clause_hinge:th` and `noRow overlay:clause_hinge:h` (4 `hezem` texts left in the sweep) |
  > | `hooked-joins.md#hooked-joins-point-back` | `zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.` | the reader binds `zerxual` to `bluzahal`, the latest landmark, but the solver leaves `t:0.2` as `noRow joinSeries:ua` and the `anaphor:landmark` link unused, so no probe checks which landmark it binds |
  >
  > The third of the speech-act readings the item named, `darn` giving the same term as `darl`, is fixed: `darn` now gives `d(sa(a,cl(…)))` and `darl` `d(cl(…))`. The verb-list reading of `vul hahom` that leaves six `more-hinges.md` denials unwritten is a realizer gap the refill's *realizer writers* group fixes.

**State at the refill (2026-12-19):** the bare speech-act verb, the resumed ability word, both hinges and the point-back join hold as the table says (`? zalazun vehohel.` after `varn zalazun vehohel.` is *unknown*; `left t:0.2 noRow joinSeries:ua`). The speech-act verb with a role of its own already gives the act term with its roles and leaves nothing unused, so only a probe is missing; its `/d/` variant is still refused (`joinlessRun`). Page text for each row, verbatim:

- resumed ability word, `can-and-cant.md#ability-fallback`: "it is the same activity, still not named."
- `thovam`, `more-hinges.md#result-hinge`: "This sentence doesn't claim that Alazun runs."
- `hezem`, `dependents.md#hinges`: "*Whereas* = `hezem blarl`: two facts side by side, no expectation, always with a sentence."
- the point-back join, `hooked-joins.md#hooked-joins-point-back`: "the latest landmark of the hook's kind."
- the bare speech-act verb, `stand-in-roles.md#speech-act-verbs`: "Without a subject, the verb leaves open who made the act: `varn zalazun vehohel.` is *It is stated that Alazun sits.*" The page's "so you can make that speech act or report it" says what the verb is for, not a reading of the bare form.

The two hinge quotes settle the idea's question of whether `thovam` and `hezem` claim their clause: `thovam` does not, `hezem` claims both facts.

**Settled by the pages** (reviewed with the user, 2026-12-20; neither is a decision left open):

1. **What a bare speech-act verb claims** (`varn zalazun vehohel.`): the act, with who made it left open, as for any verb with no `/z/` word (`stand-in-roles.md#speech-act-verbs`, quoted above; `no-subject.md#no-subject`). The solver gives a verb with no `/z/` no subject term at all (`unnamed(…)` is minted only for the ability fallback, `src/interpret/translate-ability.ts:104-106`), so today's `holds(varn(d(cl(…))))` is already this reading: no row changes, and an unnamed speaker on this verb alone would give it an encoding no other verb has.
2. **How a resumed ability word finds its activity**: by the ordinary `-r` resume, since `can-and-cant.md#ability-fallback` says the `-r` form "resumes an earlier one" (linking `pronouns.md#resume-r`). So the key is the whole stem, the selector the latest word with it, and the window the conversation since the last goodbye, across turns and speakers; not a new search for the latest hostless ability word.

**The change.** Each row follows `docs/meta/solver.md#adding-a-row`, with a reading probe as its witness.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **Resumed ability word** (settled 2). The reader gives `hodaxor` the resume link any `-r` word gets, to the latest word with its whole stem since the last goodbye (`src/interpret/read-terms.ts:71`, the `-r` resume; check whether the ability vowel is part of that stem, and pin the answer with a probe); translation row 61 reuses that word's `unnamed(Id)` (`src/interpret/translate.ts:466-468`, `src/interpret/translate-ability.ts:105`), so `zazozon hodaxol. zalazun hodaxor.` gives both one activity.
3. **The hinges.** Rows for `overlay:clause_hinge:th` *so that* (`thovam`: an aim, its clause not claimed) and `overlay:clause_hinge:h` (`hezem`: both facts claimed), beside the existing hinge rows: `HINGE_KEYS` (`src/interpret/translate-helpers.ts:352`, today only `th` and `g`) and the `clause_hinge:*` rows of `src/interpret/classes.ts:76-83`.
4. **The point-back join.** The solver reads the bound pronoun's landmark (`anaphor:landmark`, `src/interpret/classes.ts:115`) as the member it names and gives `joinSeries:ua` a row (`src/interpret/classes.ts:103-115`, `src/interpret/translate-body.ts:220-221`), so `zerxual vezuvel` claims something of `bluzahal`.
5. **The speech-act verb with a role of its own.** A probe in the reading tests pinning `holds(varn(z(azozo),d(cl(…)),b(alazu)))`.
6. **The bare speech-act verb** (settled 1). No row change: a probe in the reading tests pinning today's `holds(varn(d(cl(…))))`, with no subject term, and that `? zalazun vehohel.` after it stays *unknown*, since a reported act claims nothing about its sentence.
7. State each row's classification key on its grammar row where the reading is new (`reads.classKey`), and run `npm run sweep -- --diff`.

**Files:** `src/interpret/translate.ts`, `src/interpret/translate-ability.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-speech-acts.ts`, `src/interpret/read-terms.ts`, `src/interpret/classes.ts`, `src/interpret/translate.test.ts`.

## Definition of Done

- `npm run engine-diff -- --diff` changes only this story's rows
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
