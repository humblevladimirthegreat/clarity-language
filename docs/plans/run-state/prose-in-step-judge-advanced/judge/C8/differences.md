# Differences (leaf C8)

## stand-in-roles.md#sentence-as-subject: the `/ɡ/` word after `zarl`

- **Quote** (agent summary): "The `/ɡ/` word comes before `zarl`, as before any stand-in (dependents.md#dependent-clauses); the following sentence names its own `/z/`." The prose says the same (line 229: "the `/ɡ/` word comes before it, as before any [stand-in](/dependents#dependent-clauses)").
- **Rule:** 1 (a form rule the engine misses).
- **Forms** (`parse.mjs --check-lexicon`, `reading.mjs`):
  - `gamahum zarl zazozon vowurol.`: accepted; `claim verb - | z clause t:0.0/d | pred gamahum`, dependent `vowurol | z zazozon`.
  - `zarl gamahum zazozon vowurol.`: accepted, with the same reading (`pred gamahum` on the main claim, dependent `vowurol | z zazozon`).
  - `zarl gagugom zalazun vehohel.` and `zarn gagugom zalazun vehohel.` read the same as `gagugom zarl …` and `gagugom zarn …`.
  - `zazozon vayebel darl gamahum zalazun vowurol.`: accepted. `gamahum` becomes an adjective of `darl` in the main sentence, and the dependent is `vowurol | z zalazun`.
  - With a strict split, the dependent would open on a plain `/ɡ/`: `gamahum zazozon vowurol.` is rejected ("a plain /ɡ/ word describes the noun before it …", left-bound-adjectives.md).
  - Verbless predication takes either order: `gamahum zodozel.` and `zodozel gamahum.` both parse.
- **What the engine does now:** the resolver binds a plain `/ɡ/` that follows a noun into that noun's unit, and a stand-in is a noun. `splitUnits` (src/parse/sentence-build.ts) then splits after the whole unit, so the `/ɡ/` word stays in the main sentence. In a verbless clause, `markPredicateAdj` makes it the predicate. The stand-in does not end its clause when a `/ɡ/` word follows it.
- **Fixtures and tests that derive these forms** (`find.mjs --seq 'ending=r[lmn]' 'role=g'` over `src` and docs): all are the unpicked marker after `-rm` or an `-rn` noun with no sentence after it:
  - `zazozon vezuyol darm gohevem zalazun vehohel.` in stand-in-vowels.ts rows `overlay.ohevem.g` and `unpickedStandIn`, src/grammar/knowing/core.ts:70, src/interpret/equal.test.ts:146, src/interpret/translate.test.ts:98, src/parse/invalid-forms.test.ts:115, src/parse/morph-gloss.test.ts:228 and src/realize/act-and-denial.test.ts:84-85;
  - `zarn gamahum.` in src/parse/parse.test.ts:271;
  - in the docs, stand-in-vowels.md:112 and :554 (`darm gohevem`).

  No fixture or test derives a plain `/ɡ/` after an `-rl` stand-in with a sentence after it.
- **Page side (recommended, medium confidence):** allow the form. `zarl gamahum zazozon vowurol.` has the plain *X is ADJ* order (noun, then `/ɡ/`, as `zodozel gamahum.`) and reads the same. A `/ɡ/` word right after a stand-in already describes it for `gohevem` (stand-in-vowels.md#stand-in).
  - **Row:** `sentence.npPackage.Odo` (stand-ins.ts) gets `zarl gamahum zazozon vowurol.` as an accept witness and a `same` pair with `gamahum zarl zazozon vowurol.`.
  - **Page:** stand-in-roles.md#sentence-as-subject (line 229 and the summary) says the `/ɡ/` word may also come right after `zarl`, as after any noun.
  - **Cost:** dependents.md#dependent-clauses says "the main sentence stops after `darl`", so that page needs to say that a `/ɡ/` word right after the stand-in describes it (the summary sentence and the `word.reading.standIn` cite). After that edit, the pending entry becomes a cite on `sentence.npPackage.Odo`.
  - **Engine:** no change.
- **Engine side:** a plain `/ɡ/` (not the unpicked marker) right after a forward stand-in that has a sentence after it is no longer bound to the stand-in. The dependent then opens on it and fails as `gamahum zazozon vowurol.` does, or gets a new rejection that says the `/ɡ/` word goes before the stand-in.
  - **Row:** `sentence.npPackage.Odo` gets `zarl gamahum zazozon vowurol.` as a reject witness.
  - **Engine:** the change goes in the unit resolver or `splitUnits` (src/parse/sentence-build.ts). It must keep `darm gohevem` (the unpicked overlay) and `zarn gamahum.` with no sentence after it.
  - **Page:** stays as it is.
