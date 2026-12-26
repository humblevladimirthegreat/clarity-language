# Grammar exceptions audit: handoff

**Status:** IN PROGRESS (2026-12-26, phase 1 done: the field and its readers)

**Landable cut:** C1: D2 and D4 hold through it

## Work map

- D1 (each `pending` summary verdict that states an exception is held by a field, or stays pending because the engine disagrees): C3, open.
- D2 (each new field has a kind in `KINDS`): C1, holds.
- D3 (each exception outside the summaries is held by a field, or has a `noise` verdict): C2, open.
- D4 (each `idiom` cell of `JOIN_ARITY` names its section, and the list links it): C1, holds.
- D5 (an exception the engine does not enforce or read changes no reading; the mismatch is a decision for the user): C3, open.
- D6 (`grammar-exceptions -- --write`, `grammar-rows -- --check` and the build pass): C3, open.
- D7 (`engine-diff -- --diff` shows no change): C3, open.

Clusters:

- C1 (D2, D4): landable. Done: the cite mark `exceptionTo`, its check, its kind in the list, and the fixed phrases' cites.
- C2 (D3): landable. `exceptionTo` on the cites of the rows that hold the exceptions the pages' prose states, in the row files of `src/grammar/`, with their generated blocks.
- C3 (D1, D5, D6, D7): landable. The pending summary sentences that state an exception; then the generated page, the checks and the engine diff.

Exceptions outside the summaries (C2), each with the page section that states it:

- `can-and-cant.md#can-xa`: the word for *When there is no single verb* takes the ability vowel on `/h/`.
- `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m` and `social-ties.md#genitive`: `om` is the one hook whose `-m` isn't a looser `-l`.
- `joins.md#right-close`: a clause join goes between its clauses, not last.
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
- `join-limits.md#constraints`: the ten numbered limits that "don't follow from any trait", judged `noise` in `src/grammar/joins/universals.ts:405-410` today. Mark the row that holds each limit at its owning section (item 4, `zem` and `zuem`, and item 9, `zaol`, are done in the join grid), and leave the gathering sentences as noise.


Pending summary sentences that may state an exception (C3), by section; the other pending ones state none (a word's shape, a reading, a composition, a standing order):

- `because-and-iff.md#closed-hinges`: the hinges with no closed form.
- `compounds.md#words-you-look-up-not-build`: the entries that end in a bare tail.
- `compound-families.md#ordinary-compound-order` and `#which-family-is-this` (`word.xFamily.lateral`'s own `pending`, which opens *Exceptions:*).
- `how-you-feel.md#feeling-no-object`: a feeling word alone is a whole sentence (`isLoneSake`), against `shortReplyNoSentence`.
- `stand-in-vowels.md#stand-in-back` and `in-clause-hooks.md#hook-resume`: a greeting is passed over; the goodbye sentence itself still points back.
- `measures-and-percent.md#percent-and-percentage-points`: `g-N` after a unit noun is a negative amount, not a fraction.
- `scope-islands.md#scope-islands`: the binder alone stops at the braces (`sentence.unit.islandUnit` holds the stop).
- `spans-as-words.md#span-noun`: a span on `/v/` has no resume.
- `ranges.md#ranges` (`hookJob.span`) and `in-clause-hooks.md#hook-w` (`sentence.leftEdge.W`): a landmark after the hook keeps it an extra-noun hook.
- `word-reach.md#boxes`: a channel reaches the clause after a hinge's `blarl`.
- `word-reach.md#earlier-covers-later`, `#doubling`, and `speech-moves.md#vocative`: the call, the holder and the channel against text order. The families' traits hold these and the list shows them under *Scope order*, so each sentence can move to its family row's `agentText`.
- `word-reach.md#whose-it-is`: a dependent with its own seam word.
- `numeric-derivation.md#numeric-derivation`: the engine refuses bodies the page allows, so it stays pending.
- `stand-in-vowels.md#stand-in`: the reader leaves the dropped subject empty where the page fills it, so it stays pending.

## Done items that hold

- D2: `KINDS.rule` in `scripts/grammar-exceptions.ts`, with its test (phase 1).
- D4: `src/grammar/joins/arity.test.ts` and `scripts/grammar-exceptions.test.ts` hold every fixed phrase to a cite and a link (phase 1).

## Closed files

- `src/grammar/types.ts`
- `src/grammar/cites.ts`
- `src/grammar/check.ts`
- `src/grammar/render.ts`
- `src/grammar/stamp.ts`
- `src/grammar/joins/arity.ts`
- `scripts/grammar-exceptions.ts`
- `scripts/page-readers.ts`
- `scripts/lib/grammar-rows-impact.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

1. C2: mark the cites of the exceptions listed under the work map, and add a row where none holds the case. Files: the row files under `src/grammar/` that cite those sections (`grep -rn "PAGE.md#ID" src/grammar`), and the pages' generated blocks. Settles D3. Over about 100k, split it by band.
2. C3: the pending summary sentences above, in the files whose `summaries.texts` hold them (`npm run grammar-rows -- --summaries` lists each with its file); then `grammar-exceptions -- --write`, `engine-diff -- --diff` and the full verify. Settles D1, D5, D6 and D7.

## Open files

None.

## Facts

- **The field:** a cite takes `exceptionTo: RULE`, beside its `quote`: `{ anchor, quote, exceptionTo: "clauseJoinSeries" }`. It sits on the row that holds the excepted case. RULE is a construction row's, word rule's or sound row's id, `family F`, or `page.md#id` where no row states the rule. It works on any cite: construction, member, family, pair and sound rows.
- **What the check fails:** an `exceptionTo` with no quote, one naming its own row, and one naming no row, family or section. The quote is held to the page as any quote is, and an `allowed` row's cite needs its teaching witness.
- **No stamp changes:** the mark lies inside `cite`, which stamps leave out. The block gains an `exception to:` line, so run `npm run grammar-rows -- --render --write` after marking rows, the golden (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`), then `npm run grammar-exceptions -- --write`.
- **The list:** kind `rule`, *Rule exceptions*, prints the rule and the page's sentence. `departuresIn(value)` (`src/grammar/cites.ts`) finds the marks. No row file under `src/grammar/` has one yet; the join grid has two (`zem`, `zuem`), so the list counts 69.
- **Not marked:** an exception that another field already lists (a partner's `except`, a scope order, a pair) takes no `exceptionTo`.
- **Search:** `tmp/scratch/exc.ts` (untracked, in this worktree while it stands) lists each sentence and table row worded as an exception with the rows that quote it: 463, of which 100 are on a row, 74 judged and 289 with no verdict, most of them glosses and practice. The 694 form-trigger sentences were read in phase 1, cut to 230 characters each, practice sections left out; the exceptions seen in both are the C2 list.
- **Unchecked:** the C2 and C3 lists come from reading sentences. Only the join rows and `join-limits.md#constraints` were compared with their rows, so check each other case against its row and the engine when its turn comes.
- Forecast: 2 phases, the story's size.

## Decisions settled

- **One field for every case, not one per case** (autonomous, general fix or case by case): the cases share one shape, a row that departs from a rule another row or page states.
- **The field is a mark on the cite, not a field of the row** (autonomous, code shape): the sentence is then quoted once, and the cite check, the teaching-witness rule, the stamps and every kind of row cover it with no code of their own.
- **The new kind counts in the design search's exceptions term** (autonomous, code shape): `design-search.md#cost` counts each line of the list but the solver pairs, and these are exceptions a learner is taught.
- **The list shows the page's own sentence** (autonomous, code shape): a hand-written summary of the exception could misstate it with every check green.
- **`zem` and `zuem` are rule exceptions, not fixed phrases** (autonomous, following the grammar): the pages call them exceptions to the open ending, and the `idiom` mark would print *(idiom)* beside them on a page.
