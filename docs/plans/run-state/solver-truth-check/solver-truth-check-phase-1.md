PARKED

- Incidents: phase 1 saw four target rows' `solve:` lines before writing their draft truths, against the story's order: each page's generated row block prints them. The handoff names the rows, says to recheck their drafts, and gives the command that leaves the blocks out.
- Checks: `verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 0 pages, 4 test files; 77s)`; the only change is the handoff, so no full `verify` ran
- Inefficient: `joins.md` sections read raw, row blocks included, where `outline --prose` would have done.
- Same fix again: none
- Approach check: kept, preflight: each rule is a page's own sentence as data, and the one checker is the general change
- Resized: none; the forecast is two more phases, so size 3 stands

## Open decisions

1. **Whether *except* denies the one it takes out.** After *everyone walks, except Azozon*, does Azozon not walk, or does the sentence not say? `hooks.md#except-ul` says only that the claim *holds for A with B taken out*. For times the pages do say: `restrictors.md#always-hual` has the excepted times *left out, not denied*, and *English except when often hints that he doesn't; in Ageben that is context*. The table in `solver-testing.md#known` expects `no` in four lines with `ul`. The solver's `yes` is wrong either way.
   - (a) Left open everywhere, as with `hual`: the right answer about Azozon is `unknown`. `hooks.md#except-ul` and `joins.md#everything-ua` each gain a sentence saying so, and the four lines of the table change to `unknown`.
   - (b) The hook `ul` denies him, and `zazozon zual` and `hual` leave him out. `hooks.md#except-ul` gains a sentence saying so.
   - (c) `ul` and `zazozon zual` both deny him, and only `hual` leaves its times open. Both pages gain a sentence.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). A learner keeps one rule for every *except*. The page's own example already denies Alazun in words when it means to: `zuvayal vowurol. ul zalazun vowurol vul.` The class was unclear, so it takes the stricter one: the story sends an open truth to the user, and the epic's table and the pages point different ways.
2. **Whether a closed *or* or *not* list speaks of people it does not name.** `joins.md#join-endings` says of every join that `-l` makes the list complete, but its only example is *and*. So take `zazozon zalazun zel vowurol.` (*either Azozon or Alazun walks*): does Ahelan not walk, or does the sentence not say?
   - (a) A closed *or* list (`zel`, `zael`) shuts everyone else out, as *and* does, and a denied list (`zul`) says nothing of the others.
   - (b) Only *and* shuts the others out: *or* and *not* say nothing of them.
   - (c) Every closed list speaks of the rest: `zel` shuts them out, and `zazozon zul vowurol.` also says that everyone else walks.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). What a closed list commits a speaker to is a theme of `purpose.md#open-and-closed-lists`, which says that its items are *the only ones in play*, so a false *either … or* shows up as a wrong claim. For *not*, `joins.md#negation-u` says the denial *reaches only the items in its list, and the rest of the sentence stands*. `joins.md#join-endings` gains an example with `zel`.
