PARKED
- Incidents: the story's decision 1 rests on a wrong premise (below); no code or page was edited. The user's part of decision 4 is still to do: on `main`, `forms-tree-trade-trial` does not name this story in its `after`.
- Checks: verify --changed: PASS, 0 new, 0 resolved, 0 baseline still open (run on the handoff before a last edit to its Done ids; no full verify, since only the handoff changed)
- Inefficient: four counting scripts where one would have done; the first two counted by `git blame`, which misses tags on lines edited later.
- Same fix again: none
- Approach check: none
- Resized: none (the forecast is 3 phases against a size of 2)

## Open decisions

1. **Which tags the worklist lists, now that they are counted.** You chose the tags commit `3cca6787a` wrote that the same-form test also lists, expecting about 500. There are 3,769, on 104 pages. That test also looks in the wrong place. It compares a tag with the tables that copy its spelling: every plain ending `-m` is listed because two other tables copy the `-m` ending. The wrong tags have another cause. The compound seam `x`, the plural `x`, the reach seam `th`, the role marker `w` and the single series vowels are recorded as the same form as the *letter*, and the tagger set the letter aside without looking at what stood behind it. The test also misses the wrong `the`, `tho` and `mx` tags the story names, because each spells only one member. How many of the listed tags are wrong is not known until they are read. The tagger would use the same test to refuse a tag (decision 3), so the test you chose would make it refuse most plain endings.
   - (a) Keep the test as decided: 3,769 tags on 104 pages, most of the extra ones plain endings and role letters. The `the`, `tho` and `mx` tags would have to be added to it.
   - (b) Narrow it to the rule-written tags with a real second reading: a member hidden behind the letter, or letters that also spell a seam or marker plus another form (`the`, `tho`, `mx`, `wu`), and the bare tail letters of `root-tails.md`. That is 1,939 tags on 85 pages, about 1,000 lines to read.
   - (c) As (b), without the single vowels `a`, `e`, `o`, `u`: 862 tags on 60 pages. The vowels would keep tags such as `form.forceVowel.and` on the size-series `a` of `label-seams.md`, which a later trade could respell wrongly.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). It covers the classes the story names and leaves out the plain endings, which have no second reading beyond the letter itself. The forecast is 3 phases in all, against about 4 for (a). A later trade of forms then respells the pages' fragments correctly, vowels included, which (c) does not secure.
