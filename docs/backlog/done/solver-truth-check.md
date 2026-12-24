---
{
  "epic": "solver-testing.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ]
}
---
Builds `solver-testing.md#truth-check` and `#truth-rule` for the words where the known wrong answers sit: *and*, *or* (exactly one, at least one), *not* and a denied list, *only* and *just*, *except*, *every* and *instead*. When it runs is `solver-testing.md#when`.

Effort is `xhigh` because a truth rule that says what the solver does, and not what the page says, passes every check.

Write each `truth` from the quoted section alone, before reading the row's `solve` field. Where a section leaves the truth of a sentence open, the rule waits and the question goes to the user.

## Definition of Done

- A construction row can hold `truth`, typed as `solver-testing.md#truth-rule` says. `npm run grammar-rows -- --lint` accepts it, `retie-docs` respells its patterns, and a type test shows that a member the world lacks and a pattern whose gaps the truth does not use each fail `tsc` or the row check.
- The rows for *and*, *or*, *not*, a denied list, *only*, *just*, *except*, *every* and *instead* have a `truth`, each quoting one or more whole sentences of its page.
- A command lists every small world, builds every statement and question the rules give, works out each right answer by counting, and compares it with the solver's. It prints each difference with the statement, the question, both answers and a world that shows it.
- An `unknown` where the count says `yes` or `no` is listed as a gap when a part is reported left out, and is a difference when none is.
- A test shows that the checker imports nothing from `src/interpret/translate*` or `src/interpret/solve*`, apart from the one call that asks the solver.
- A test gives the checker a `truth` that is wrong on purpose and shows that it prints the difference.
- `npm test` runs one sentence for each rule. A result is kept for each rule, and a test shows that a changed rule runs alone and that a change to the solver runs them all.
- Each difference found is a line of `solver-testing.md#known`, marked as known in the check. A known line that comes right fails until its mark is taken off.
- `docs/meta/solver.md` has a section on the truth check: what a small world is, how to write a `truth`, what a gap is, and when to do the full run.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **Whether *except* denies the one it takes out.** After *everyone walks, except Azozon*, does Azozon not walk, or does the sentence not say? `hooks.md#except-ul` says only that the claim *holds for A with B taken out*. For times the pages do say: `restrictors.md#always-hual` has the excepted times *left out, not denied*, and *English except when often hints that he doesn't; in Ageben that is context*. The table in `solver-testing.md#known` expects `no` in four lines with `ul`. The solver's `yes` is wrong either way.
   - (a) Left open everywhere, as with `hual`: the right answer about Azozon is `unknown`. `hooks.md#except-ul` and `joins.md#everything-ua` each gain a sentence saying so, and the four lines of the table change to `unknown`.
   - (b) The hook `ul` denies him, and `zazozon zual` and `hual` leave him out. `hooks.md#except-ul` gains a sentence saying so.
   - (c) `ul` and `zazozon zual` both deny him, and only `hual` leaves its times open. Both pages gain a sentence.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). A learner keeps one rule for every *except*. The page's own example already denies Alazun in words when it means to: `zuvayal vowurol. ul zalazun vowurol vul.` The class was unclear, so it takes the stricter one: the story sends an open truth to the user, and the epic's table and the pages point different ways.

   **User decision (2026-12-24):** (a). A learner keeps one rule for every *except*. The page's own example already denies Alazun in words when it means to: `zuvayal vowurol. ul zalazun vowurol vul.` The class was unclear, so it takes the stricter one: the story sends an open truth to the user, and the epic's table and the pages point different ways.

2. **Whether a closed *or* or *not* list speaks of people it does not name.** `joins.md#join-endings` says of every join that `-l` makes the list complete, but its only example is *and*. So take `zazozon zalazun zel vowurol.` (*either Azozon or Alazun walks*): does Ahelan not walk, or does the sentence not say?
   - (a) A closed *or* list (`zel`, `zael`) shuts everyone else out, as *and* does, and a denied list (`zul`) says nothing of the others.
   - (b) Only *and* shuts the others out: *or* and *not* say nothing of them.
   - (c) Every closed list speaks of the rest: `zel` shuts them out, and `zazozon zul vowurol.` also says that everyone else walks.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). What a closed list commits a speaker to is a theme of `purpose.md#open-and-closed-lists`, which says that its items are *the only ones in play*, so a false *either … or* shows up as a wrong claim. For *not*, `joins.md#negation-u` says the denial *reaches only the items in its list, and the rest of the sentence stands*. `joins.md#join-endings` gains an example with `zel`.

   **User decision (2026-12-24):** (a). What a closed list commits a speaker to is a theme of `purpose.md#open-and-closed-lists`, which says that its items are *the only ones in play*, so a false *either … or* shows up as a wrong claim. For *not*, `joins.md#negation-u` says the denial *reaches only the items in its list, and the rest of the sentence stands*. `joins.md#join-endings` gains an example with `zel`.
