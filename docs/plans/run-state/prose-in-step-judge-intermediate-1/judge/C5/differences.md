# Differences

## sentence-linkers.md#past-a-period, rule 1

Quote: "No rest (clause join, stand-in) → the same sentence goes on, same act, period after the whole stretch."

Forms (parse.mjs): `zazozon vowurol xam. zalazun veruvol.` is rejected (`clauseSingleItem`); `zazozon vezuyol balazun darl. zodozel veruvol.` and `zazozon vayebel derl. zalazun vowurol.` parse, with the stand-in read as a pronoun with no clause and the next sentence as a claim of its own. After a hinge, `zual gogozel vezuvel thahum blarl. zogozer guzemel.` parses with the next sentence as `blarl`'s grounds (`word.reading.standIn`'s witness; a joins.md and word-reach.md example).

Change: either a reject witness for `darl.` / `derl.` (a forward stand-in with a period right after it), on `word.reading.standIn` or a new rejection, with the engine rejecting it; or the page side, where the summary and prose of #past-a-period say a stand-in's clause may follow its period, as joins.md's `blarl.` example does. Recommendation: open to the owner (low confidence); the `blarl.` example argues for the page side, the bare-pronoun reading of `darl.` for the row side.

## more-hinges.md#result-hinge, rule 6

Quote: "The result really happened."

Forms: `zazozon vowurol hahom blarl zalazun veruvol.` then `? zalazun veruvol.` gives `unknown` (`reading.mjs probe`); the solver leaves `overlay:clause_hinge:h` unread (`noRow`), as it does `thovam`.

Change: `overlay.ahom.h` gains a `solve` entry that claims the result (and the link), with a probe witness; the page stays; the solver gains the row. Recommendation: the row side (high confidence): the page teaches the reading, and the form parses.
