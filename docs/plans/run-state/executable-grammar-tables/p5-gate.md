# P5 gate: the four answers, for the user's sitting

Written by the P5d executor, 2026-12-03, after the P5d merge (`grammar-rows --check`: 8 files, 168 rows, 0 findings;
`--lint` 0; full `verify` PASS). Detail per answer is in the files named; recheck any repro before acting on it.

## 1. Does composition hold?

**Yes, wherever a row can state it** (P5c, C1; the proposal's *What P5c built*). The solver's pair guards read
`frameRefs`, the pair exceptions and `composesWith` (`src/interpret/translate-pairs.ts`). 5 pairs composed (holder over
say and over a hinge, MAY over say and over *if* / *only if* / *iff*, *because* over MAY); 22 are exceptions or no
row; 4 stay code (say or a hinge over the holder, guards on three frames at once, *because* under a say wrap). The 23
seam-word pairs were probed and stand. The solver part does not need to fall back to a flat translation table.

## 2. What share of rules fits a row?

`p5b-rows.md`. join-relations.md: all of them, with no named function; 20 member rows became 2 set rows.
discourse-hooks.md: 29 rows, 25 pure data, 4 on kept functions (`hookJob`, `excepted`). holder.md: all 43 ids named;
kept functions `isHolderSeamW`, `orderPair`, and now `isNonHostSeam` (P5d). numeric-derivation.md: word rules 4 of 4,
construction rules 6 of 11 fully and 5 partly, reservations 5 of 5. Rows per page after P5d: join-relations 27,
discourse-hooks 31, holder 26, numeric prefixes 40 (expanded).

## 3. Can the rows state rules inside the word?

**Mostly** (P5c, E4). `src/parse/numeric-rows.test.ts` holds the word grammar to the numeric rows: each accept parses
to a numeric word, each plain reject of the 9 `noWord` rows fails. No code moved: `word.peggy` raises no rejection
id, so the rows check the word grammar rather than drive it. Not stated: bodies that differ only by digit value or
put digits after the tail (`NumberBody`), and the solver's and realizer's number handling.

## 4. Is a language change a table diff, and how noisy is the cite check?

**Partly a table diff.** Each ruling of decision 3 for the two pages, as D1 and D2 counted it:

| Ruling | Row lines | Engine lines | Page sentences | Cites broken | Row alone? |
|---|---|---|---|---|---|
| `-n` hooks rejected (front, after a join, after a linker) | ~66 (6 rows to rejection rows, `discourseHookCall`) | 4 | 1 + summary | 0 | no: no field says where the check runs |
| Calls before or after the hook | 0 (the `same` witness existed) | 0 | table cell + 1 + summary | 0 | **yes** |
| Hook before a clause join rejected | ~20 (`hookBeforeJoin`) | 6 | 1 | 0 | no |
| Hook after a linker is a discourse hook | a few (a cite, 2 accepts, a differ pair) | ~9 | 1 | 0 | no |
| Second hook after a join | a few (`reads`, a pair from `differ` to `same`) | 2 | 1 + summary | 1 (quote moved to another sentence) | no |
| Seam on a non-host rejected (`holderHost`) | ~17 | ~23 (`seamHosts`, `isNonHostSeam`) | 1 | 0 | no: needs a predicate (a lexicon lookup at each cut) |
| Two holders in a clause (`holderTwice`) | ~24 | ~32 (a clause-wide partner reader, `seam: "x"`) | 1 | 0 | no: the row holds it, the engine needed a new reader |
| NOTIONAL no holder host | ~11 (reservation row) − 11 (two pair exceptions gone) | 1 (`HOLDER_HOST_KINDS`) | 0 on holder.md; notional.md lost its holder paragraph and example | 0 (notional.md lost 2 cites with the rows) | **yes**: the set and the row |

So two of eight rulings were a table diff alone. The others needed a few engine lines each, mostly because no field
says *where* in the sentence a slot rule runs (left edge, after a join, after a linker) or reads across a clause.
`engine-diff` moved exactly the records the rulings listed: 269 new substitution records from new witnesses, 9
glosses (a hook after a linker: `including` → `additionally`), and the one removed NOTIONAL-holder example.
Outside the two pages, the rulings also touched notional.md, a cheat-sheet row, `realizer.md`, `solver.md` and five
test files (the orchestrator's follow-up commits), which no row pointed to.

**Cite noise** (`l1-prose.md`): 103 quoted cites tested at each of their page's last 30 revisions (2927 revisions).
49 edits would have broken a cite written to the earlier text (31 reword, 13 move, 5 respelling), from just 14
commits; one restructure (`8d1e17b6`) gave 14. The check fails about once per restructuring commit on a page with
many quotes, and seldom between them.

**Prose check** (`npm run grammar-rows -- --prose PAGE…`, report-only): 42 sentences with an absolute on the four
pages; 9 backed by a row, 2 real disagreements, 6 missing rows, 25 noise (*no* gives 13 of the noise).

## Differences for the sitting, new in P5d (logged, not settled)

- holder.md:353 says hope takes the holder *never with `theguyom`*, but `zalazun theguyomazozon vudurul.` parses:
  hope (`eguyo`) is a published root, not a `/th/` overlay, so `isNonHostSeam` does not see it. Rejecting it means a
  rule over published roots plus a seam letter, which could also reject unlisted compounds (L1; medium).
- holder.md:105 says *`-n` is never a seam*; `zalazun theyonazozon vudurul.` parses, as an unlisted compound
  (`eyo+n+azozo`), not a holder, so the page may hold (L1; uncertain).
- `zazozon vowurol bazozon al.` (a hook with nothing on its right, clause-final) still parses, while the same hook
  before a join is now `hookBeforeJoin` (D1).
- `zazozon vowurol xam ur bazozon zalazun vezuvel.` parses as an extra noun, while `ur bazozon zalazun vezuvel.` is
  `hookResumeNoun` (D1; so before P5d too).
- The solver has no rule for a second discourse hook, at the front (`al el` leaves `edge:hook` unused) or now after a
  join (`sweep`: `unused hookJob:discourse` 0 → 1).
- `holderHostForms` and `holderGrades` (`src/root-tails.ts`, `src/lexicon-place.ts`) read `HOLDER_HOST_KINDS`, so
  they now guard only channel and MAY forms; a future root starting with another `/th/` overlay form plus `l` / `m` /
  `r` could collide with the new `holderHost` rejection. D2 recommends widening that guard to every `/th/` overlay
  form (medium).
- Code the rulings left unreachable: the reader's no-row fallback for a hook (`an` kept its gloss, series and ending;
  no `-n` discourse hook parses now), and the realizer's path for a holder on a notional seam.
