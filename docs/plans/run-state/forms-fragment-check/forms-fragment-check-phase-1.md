PARKED
- Incidents: none. C1 landed: `lint ageben` now fails an untagged fragment, a tag that names no member, and letters that differ from the tag's member or from a sequence tag's joined parts. A page is judged by its path (`isNamedPage`, shared with the tagger), and the message names the tagger and its `--apply`; the tree has 0 issues. The trial (D2) has no set the engines can judge: the oracle refuses each set that sequence tags name (decision 1). Nothing of the trial was written.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 83 test files; 151s)
- Inefficient: three `engine-diff --forms` refusals, one after another (pin, undrilled, drill differs). Reading the oracle's buildable rule first would have given all three at once.
- Same fix again: none
- Approach check: none
- Resized: none (the forecast was one phase, matching `size` 1)

## Open decisions

1. **The trial has no set the engines can judge.** D2 asks for a trade of two members of a set that sequence tags name, judged on the engines. The oracle (`engine-diff --forms`) refuses each such set today: the role letters by their pin, the `form.*` part tables as undrilled, the word endings because the drill finds their trades broken.
   - (a) Move D2 to a new story after `forms-drill-follow-ups-2026-12-20`, which makes the ending set row-driven: it trades `concrete` and `named` (both carry sequence tags with the plural) and judges them with the oracle. The next phase writes that story, takes D2 out of this one, and lands D1 and D3 to D6.
   - (b) Run the trial now on the role letters `b` and `g` (the `bl-` and `gl-` sequence tags): `retie-docs --forms --write` and the build in a scratch worktree, the engines judged only as far as they go, each difference reported as the trade's or the parser's.
   - (c) Run two trials now: the role letters for the retie of sequence tags and the build, and a row-driven set that tags name (such as `parser.JOIN_SERIES`) for the engines' judgement.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Only a set the oracle builds shows the engines read a respelled page as the original, and the ending set is the one sequence-tag set a story already in the backlog makes buildable; the check and the notes land now, so writers get the build's message without waiting. (b) cannot show the engines' half, since the parser still reads some role letters by letter, and (c) proves the two halves on different sets.
