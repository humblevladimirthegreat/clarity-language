# Grammar exceptions audit: handoff

**Status:** IN PROGRESS (2026-12-26, phase 1, preflight)

**Landable cut:** none (nothing is built yet)

## Work map

The work list is about 45 exceptions, nearly all one recipe: a row already holds the case, with witnesses and a quote, and no field says the row departs from another rule, so the list misses it. The general change is one field, `exceptionTo`, on construction rows, members of a `members` group, family rows and sound rows: the rule it departs from (a row id, `family F`, or the anchor of the section that states the rule) and the cite of the sentence that states the exception.

- D1 (each `pending` summary verdict that states an exception is held by a field, or stays pending because the engine disagrees): C3, open.
- D2 (each new field has a kind in `KINDS`): C1, open.
- D3 (each exception outside the summaries is held by a field, or has a `noise` verdict): C2, open.
- D4 (each `idiom` cell of `JOIN_ARITY` names its section, and the list links it): C1, open.
- D5 (an exception the engine does not enforce or read changes no reading; the mismatch is a decision for the user): C3, open.
- D6 (`grammar-exceptions -- --write`, `grammar-rows -- --check` and the build pass): C3, open.
- D7 (`engine-diff -- --diff` shows no change): C3, open.

Clusters:

- C1 (D2, D4): landable. The field and its readers: `src/grammar/types.ts`, `src/grammar/check.ts`, `src/grammar/render.ts`, `src/grammar/stamp.ts`, `src/grammar/teaching.ts`, `src/grammar/expand.ts`, `scripts/grammar-exceptions.ts` and its test, `src/grammar/joins/arity.ts`, `scripts/lib/design-search/exceptions.ts`, `scripts/lib/grammar-rows-impact.ts`, `docs/meta/grammar-tables.md`, `docs/meta/design-search.md`.
- C2 (D3): landable. `exceptionTo` on the rows of the exceptions the pages' prose states, in the row files of `src/grammar/`, with their generated blocks.
- C3 (D1, D5, D6, D7): landable. The pending summary sentences that state an exception move to the row that now holds it; then the generated page, the checks and the engine diff.

Exceptions outside the summaries (C2), each with the page section that states it:

- `can-and-cant.md#can-xa`: the word for *When there is no single verb* takes the ability vowel on `/h/`.
- `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` and `social-ties.md#genitive`: `om` is the one hook whose `-m` isn't a looser `-l`.
- `joins.md#right-close`: a clause join goes between its clauses, not last.
- `joins.md#unspecified-member-r-phrase` and `set-joins.md#set-joins-with-one-item-or-none`: standalone `zem` and `zuem` against open `-m`.
- `plurality.md#associative` (a pointer with `-x` after a joined list) and `plurality.md#person-role-x` (`awanx`).
- `spans.md#pos` (no cite or opaque span on `/th/`) and `spans.md#y-spans` (`#` marks a cite as not Ageben).
- `because-and-iff.md#closed-hinges`: `thahul`.
- `contrary-to.md#contrary-to-stance`: hope is the one attitude after `uom`.
- `evidentiality.md#carry-forward`: the one place a written `yal` changes the meaning.
- `holder.md#what-the-holder-covers`: the grounds on the seam word stay yours.
- `in-clause-hooks.md#hook-resume`: `aer` never comes before the verb.
- `list-structure.md#respectively`: `wohevem` before a join word; a plain `/ɡ/` after an item's `/b/`.
- `number-roles.md#a-number-in-other-roles`: the cells marked †.
- `phonotactics.md`, `numbers.md#counts`: the number word's cluster and its stress; a final `th`.
- `proper-names.md#proper-name--n`: `-n` on `/y/` makes a call.
- `ranges.md#ranges`: `uol`, `aor`, and a first word that is a landmark.
- `resume-sense.md#resume-sense`: words whose `-r` is no resume.
- `tag-pronouns.md#naming-with-a-tag`: `-m` on a tag makes a share.
- `viewpoint.md#a-side-of-a-facing-person`: a sake root is never a direction.
- `as-of.md#as-of`: LIVE at the snapshot.
- `hooked-joins.md#hooked-joins-endings`: no `-n`.
- `join-limits.md#allowed-joins-by-pos`: `thuar`; `-n` on `/x/` makes a sequence.
- `special-values.md`: `xrawum`'s discourse form; the struck point under `/x/`.
- `list-structure.md#a-word-for-the-whole-list`, `verb-and-stance-joins.md#stance-joins`: nothing is SHARED after a `/ɡ/`, `/h/` or `/th/` join.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: the field and its readers, with the fixed phrases' anchors. Settles D2 and D4.
2. C2: the rows of the exceptions the prose states. Settles D3.
3. C3: the pending summary sentences, the generated page, the checks and the engine diff. Settles D1, D5, D6 and D7.

## Open files

None.

## Facts

- `tmp/scratch/exc.ts` lists every sentence and table row worded as an exception with the rows that quote it (463: 100 on a row, 74 judged, 289 with no verdict, most of them glosses and practice). It is a scratch file and is gone with the worktree.
- The form-trigger report has 694 sentences; all were read in phase 1, and the exceptions among them are in the list above.
- Forecast: 2 phases, the story's size.

## Decisions settled

- **One field for every case, not one per case** (autonomous, general fix or case by case): the cases share one shape, a row that departs from a rule another row or page states, so one checked field and one kind list them all.
- **The new kind counts in the design search's exceptions term** (autonomous, code shape): `design-search.md#cost` counts each line of the list but the solver pairs, and these are exceptions a learner is taught.
- **The list shows the page's own sentence** (autonomous, code shape): the quote is checked against the page, where a hand-written summary of the exception could misstate it with every check green.
