# Grammar exceptions audit: handoff

**Status:** IN PROGRESS (2026-12-26, phase 2 done: the exceptions the prose states)

**Landable cut:** C2: D2 and D4 hold through it

## Work map

- D1 (each `pending` summary verdict that states an exception is held by a field, or stays pending because the engine disagrees): C3, open.
- D2 (each new field has a kind in `KINDS`): C1, holds.
- D3 (each exception outside the summaries is held by a field, or has a `noise` verdict): C2, all but two sentences, which C3 takes: the `bozerom grudol` row of `special-values.md#value-exceptions`, and the LIVE sentence of `as-of.md#as-of` (D5).
- D4 (each `idiom` cell of `JOIN_ARITY` names its section, and the list links it): C1, holds.
- D5 (an exception the engine does not enforce or read changes no reading; the mismatch is a decision for the user): C3, open; the mismatches found so far are under *Facts*.
- D6 (`grammar-exceptions -- --write`, `grammar-rows -- --check` and the build pass): C3, open; all three held at the end of C2.
- D7 (`engine-diff -- --diff` shows no change): C3, open; not run yet.

Clusters:

- C1 (D2, D4): landable. Done.
- C2 (D3): landable. Done but for the two sentences above: 52 marks in 27 row files, and 7 `noise` verdicts on sentences that restate an exception or state a lexicon fact.
- C3 (D1, D3, D5, D6, D7): landable. The pending summary sentences that state an exception, the two sentences left of C2, then the engine diff, the checks and the decisions for the user.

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
- `src/grammar/joins/clauses.ts`
- `src/grammar/joins/lists.ts`
- `src/grammar/joins/structure.ts`
- `src/grammar/joins/verbs.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/dependents/linkers.ts`
- `src/grammar/hooks/joined.ts`
- `src/grammar/intention/ability.ts`
- `src/grammar/intention/core.ts`
- `src/grammar/numbers/core.ts`
- `src/grammar/numbers/markers.ts`
- `src/grammar/numbers/roles.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/plurality.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/pronouns/tags.ts`
- `src/grammar/relations/core.ts`
- `src/grammar/residue/contrary.ts`
- `src/grammar/sounds.ts`
- `scripts/grammar-exceptions.ts`
- `scripts/page-readers.ts`
- `scripts/lib/grammar-rows-impact.ts`
- `docs/meta/grammar-tables.md`

## Clusters left

1. C3 (D1, D3, D5, D6, D7), first part: the pending summary sentences. For each: move its `says` from the file's `summaries.texts` (or drop the `pending` key where the sentence already sits in a row's `agentText`) to the `agentText` of the row that holds the case, change its entry in the section's `order` from `pending#NAME` to `ROW#NAME`, and give that row a cite of the learner sentence with `exceptionTo`. The row and rule named here are proposals from reading; none is written yet.
   - `because-and-iff.md#closed-hinges` (`src/grammar/causation/because.ts:364`): row `standInHost` (`src/grammar/dependents/stand-ins.ts:222`), sentence *The other hinges (…) have no closed form …*, rule that section. Drop the sentence's `noise` verdict in the same file.
   - `compounds.md#words-you-look-up-not-build`, `few-entries-end` (`src/grammar/compounds.ts:267`): row `word.family.content`, sentence *A few dictionary words end in a bare tail …*, witness `zebahehal`, rule that section.
   - `compound-families.md#ordinary-compound-order` (`src/grammar/compounds.ts:270`) and `#which-family-is-this` (`word.xFamily.lateral`'s `agentText`, `src/grammar/roles/core.ts:443`): row `word.xFamily.role`, sentence *A role compound can take a compound as its stem, but it is never one piece of another compound*, rule `word.xFamily.compound`. The sake-root part is marked already, on `word.xFamily.sake` at `viewpoint.md#a-side-of-a-facing-person`; the part on a direction root's `e` is not.
   - `how-you-feel.md#feeling-no-object` (`src/grammar/feelings/core.ts:208`): sentence *A feeling word alone on `/th/` … is still a whole sentence*, rule `shortReplyNoSentence`; row `word.xFamily.sake` or `sake.emotion` (`src/grammar/feelings/core.ts:12`), not chosen.
   - `stand-in-vowels.md#stand-in-back` (`src/grammar/dependents/stand-in-vowels.ts:672` and `:673`): row `word.reading.standInBack`, sentences on the goodbye sentence itself and on a hello.
   - `in-clause-hooks.md#hook-resume` (`src/grammar/hooks/in-clause.ts:636`): row `hookJob.resume`, sentence *In the goodbye sentence itself, a hook with `-r` still points back …*.
   - `in-clause-hooks.md#hook-w` (`src/grammar/hooks/in-clause.ts:26`): row `sentence.hookUnit.W`, sentence *With a `bl-` word right after it, a hook at the front is still an extra-noun hook …*, rule `sentence.leftEdge.W`. `ranges.md#ranges` (`:384`): row `sentence.hookUnit.ExtraNoun`, sentence *With a `bl-` word right after them …*, rule `hookJob.span`.
   - `measures-and-percent.md#percent-and-percentage-points` (`src/grammar/numbers/measures.ts:299`), and the D3 row of `special-values.md#value-exceptions`: sentence *`g-N` right after a noun divides, unless the noun is a measure unit …*, rule the fractions section; row not chosen.
   - `scope-islands.md#scope-islands` (`src/grammar/spans/islands.ts:393`): `sentence.unit.islandUnit` quotes *The binder is what stops at the braces …* already, so it needs the mark alone.
   - `spans-as-words.md#span-noun` (`src/grammar/spans/words.ts:231`): row `reserved.spanResume` (`src/grammar/spans/core.ts`), sentence *A span on `/v/` has no resume pronoun*.
   - `word-reach.md` (`src/grammar/word-reach.ts`): the scope-order ones, `covers-holder-s`, `free-call-changes`, `fixed-pairs-one`, `channel-and-remark` and the `#doubling` one, and `speech-moves.md#vocative` (`src/grammar/speech/turns.ts:758`), to their family row's `agentText`, with no `exceptionTo`: the list shows those exceptions under *Scope order*. `dependent-with-seam` (`:95`): row `word.xFamily.holder`, rule `family holder`; `whose-it-is` has a `prose.pending` twin at `:48`, and `holder.md` one more. In `#boxes` (`:88`), only *a channel is different …* is an exception: split it off.
   - `numeric-derivation.md#numeric-derivation` and `stand-in-vowels.md#stand-in` (`one-control-rule`, `stand-in-is`) stay pending: the engine differs (D5).
2. C3 (D5, D6, D7), its end: the generated files as in C2 (*Facts*), `engine-diff -- --diff`, the full verify, the D5 decisions, and the final report's list of each exception with its outcome.

## Open files

- `src/grammar/causation/because.ts`: the `thahul` mark is in; C3's first item is left.
- `src/grammar/dependents/stand-in-vowels.ts`: the `-rth` word-shape mark is in; the two stand-in-back items are left.
- `src/grammar/hooks/in-clause.ts`: the range and `aer` marks are in; the three hook items are left.
- `src/grammar/compounds.ts`: two `noise` verdicts are in; the two compound items are left.
- `src/grammar/spans/core.ts`: the `/th/` and `#` marks are in; `reserved.spanResume` is left.
- `src/grammar/spans/islands.ts`: the one-island mark is in; the binder's is left.
- `src/grammar/sakes/core.ts`: the sake-root mark is in; the lone feeling word may go here.
- `src/grammar/speech/turns.ts`: the `/y/` name mark is in; the call sentence is left.
- `src/grammar/knowing/channels.ts`: the `yal`, grounds and hand-count marks are in; C3 may need it for the sentence that a channel reaches past a hinge's `blarl`.

## Facts

- **The field:** a cite takes `exceptionTo: RULE` beside its `quote`, on the row that holds the excepted case. RULE is a construction row's, word rule's or sound row's id, `family F`, or `page.md#id` where no row states the rule. It may not name its own row, so a row that holds both the rule and its exception names the section.
- **A quote** is one or more whole sentences, or a whole table row without its outer bars, form tags left out.
- **An `allowed` row's quoted cite** needs a teaching witness in that section, or a `noTeaching` reason. `npm run grammar-rows -- --adopt-examples --from TSV` writes both. C2 took eleven `noTeaching` reasons, for sentences whose section shows no example.
- **Folded rows:** a mark on the shared `cite` of a row with `members` spreads to every member, so put it in the member's own `cite`. An `eachMember` row has no such place: `overlay.plan.stance` carries the `thagor` mark for all three endings.
- **After marking:** the golden (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`), `grammar-rows -- --render --write`, `grammar-exceptions -- --write`, `page-readers -- --write`. A mark changes no stamp; a new accept witness does, and the section then needs `--confirm`.
- **The list** has 121 entries, 54 of them rule exceptions.
- **Checked against the engine in C2:** a pointer on `-x` after a joined list means the list, and after one person it does not; a written `yal` ends a carried channel; `thuar` parses in a question and is refused in a statement; the solver takes a seam word's grounds as said by you and a hinge's dependent under a holder as not; `xruwul`, `xromowal` and `d[tree#]` parse. The other marks were matched to their row by its text and quotes, with no probe of their own; the rows' witnesses pass.
- **Seen for C3:** `thezel`, `hezel` and `harul` are refused before `blarl`; `zebahehal`, `zwuzodozexowurol` and `thawethumum.` parse; `-rth` passes over a hello. Not shown: the goodbye sentence itself (the probe's sentences did not parse), and a channel's reach past a hinge's `blarl` (the solver has no row for `thebam`, so its *unknown* says nothing).
- **Mismatches for D5 so far:** (1) `as-of.md#as-of` says channel words *apart from LIVE at the snapshot* count from speech-now. The reader and the gloss treat `thugem` beside `henam` as they treat `thebam`, and a search of the pages for *LIVE at* finds no other sentence; the page has no example of it. (2) `numeric-derivation.md#numeric-derivation`: the engine refuses number bodies the page allows. (3) `stand-in-vowels.md#stand-in`: the reader leaves empty the dropped subject the page fills. The last two are from their `pending` reasons, not probed here.
- **Not looked into:** the `holder` family's boundary cell for `grounds` (`src/grammar/knowing/holder.ts:356`) says `passes` by link, where the page leaves the grounds out of the holder's view. The solver answers as the page says.
- **Scratch scripts** (untracked, in this worktree while it stands), under `tmp/scratch/`: `marks.ts FILE [--dry]` writes marks from lines `ROW ;; ANCHOR ;; START OF THE SENTENCE ;; RULE` (`-` for a plain cite), as in `c2.txt`; `sec.ts page.md#id…` prints a section's sentences with the rows that quote each; `row.ts [--page=REGEX] ID…` prints rows. Run them with `npx --no-install tsx`.
- Forecast: 2 phases, the story's size; C3 makes a third.

## Decisions settled

- **One field for every case, not one per case** (autonomous, general fix or case by case): the cases share one shape, a row that departs from a rule another row or page states.
- **The field is a mark on the cite, not a field of the row** (autonomous, code shape): the sentence is then quoted once, and the cite check, the teaching-witness rule, the stamps and every kind of row cover it with no code of their own.
- **The new kind counts in the design search's exceptions term** (autonomous, code shape): `design-search.md#cost` counts each line of the list but the solver pairs, and these are exceptions a learner is taught.
- **The list shows the page's own sentence** (autonomous, code shape): a hand-written summary of the exception could misstate it with every check green.
- **`zem` and `zuem` are rule exceptions, not fixed phrases** (autonomous, following the grammar): the pages call them exceptions to the open ending, and the `idiom` mark would print *(idiom)* beside them on a page.
- **An exception stated twice is marked once** (autonomous, code shape): the row that holds it takes the mark at one section, and a sentence elsewhere that restates it takes a plain cite or a `noise` verdict, so the list has one line for it. The one kept twice is that nothing is SHARED after a clause, adverb or stance join, which two pages state in their own words.
- **The join limits are marked at their owning sections** (autonomous, code shape): the gathering list on `join-limits.md#constraints` keeps its `noise` verdicts. The limit on a `/ɡ/` with a `/b/` (SHARED only for legal ownership) stays `noise`: its verdict says the form is allowed after any join, so it is advice on meaning.
