HANDOFF

- Incidents: two faults that C5's sample test and recordings showed, both fixed in the runner's clone. A death in a `post-merge` hook left `MERGE_HEAD` in the main checkout, so every later merge was refused (`quitMerge`, `run-queue-phases.ts`). `record-git` read this machine's own folder, which names the clone since C1, so one scene no longer recorded (`ownEnv`, `own-project.mjs`). C6 did not start: my context was 250k and its size is 101k. Its design and a script that sorts the ledger's entries are in the handoff.
- Checks: verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open (docs-only here). In the runner's clone `npm run check`: exit 0, 2,714 pass, 0 fail, at 61b9013, not pushed.
- Inefficient: about 60k of reads that C6 will need again (the optimizations page and the two agents); two closed files read again for their shapes (`runner-landing.ts`, `runner-worktree.ts`), whose signatures are now in the handoff; five runs of the 35 s to 2 min sample test.
- Same fix again: none
- Approach check: none
- Resized: none
