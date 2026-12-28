# Worker: this project

## Lexicon and forms
<!-- when: adds=scope -->

- Lexicon choices (a root's sense, alias or gloss) are yours to make without asking. Unless your prompt hands it to you, write no new form and change no reading: if an item needs one, skip it and report it.

## Working here
<!-- when: adds=working -->

- For a grammar section's rules, read its agent summary first (`npm run -s outline -- FILE --summaries`), then only the prose ranges it leaves open.
- **The checks here.** End with `npm run verify -- --changed --allow-generate` (Bash timeout 175000 ms, in the Bash tool's `timeout` parameter, never a shell `timeout` around `verify`, `engine-diff` or `sweep`, which kills the check while it waits for the heavy lock or a test slot, so the rerun queues again) even when your prompt lists other checks: they add to it, as does `npm test -- FILE` for code you changed. "No verify" in a prompt means no full verify; skip the scoped check only when the prompt names `--changed` itself. Never run the full `npm run verify`, `npm run build` or a bare `npm test`: the phase owner runs the one full verify after the merge, and only one heavy run holds the machine at a time. The phase owner saved the baseline; do not re-save it. Run `engine-diff -- --diff` once, after your last engine or row edit, not after each edit: every run holds the machine's one heavy slot while the other leaves wait.
- On a FAIL, read only the new lines; `npm run verify -- --last` prints them all again without a rerun, and its `rerun:` line names every failing test file. The scoped check also runs the tests that import a file you changed; a failing one your prompt does not list follows the *Scope* rule for files it does not list. A stale generated block (a cheat-sheet block, a page's read-by block, or a grammar-rows block) that your edit explains is counted as expected; never run their `--write` yourself, since the phase owner refreshes the blocks after the merge.
- The first scoped check (or `engine-diff --diff`) may wait several minutes for the phase's baseline or `engine-diff` save, which the parent checkout holds; `engine-diff --diff` may also compute its base record once, which it says on stderr, and needs no `--save` before it. A scoped check or an `npm test -- FILE` may also wait for a test slot, which the machine's test runs share, and says so on stderr (`waiting for a test slot`); the same rule holds. A call moves to the background when its timeout passes, so a timeout longer than 175000 ms, even one your prompt names, blocks your turn past your 5-minute prompt cache. Send a long check alone in its message: the Bash calls of one message run one after another, and the turn lasts their sum. After the move the check is still running: do not start it again and do not `tail -f` its output. Wait for its `verify[^:]*: (PASS|FAIL)` line in calls of at most 170 s (this limit is for the wait loop alone), `timeout 170 bash -c 'until grep -qE "verify[^:]*: (PASS|FAIL)" <output file>; do sleep 5; done'`, then read the verify line.

## Reporting here
<!-- when: adds=stop-and-report -->

- Lexicon: the choices you made, or none
