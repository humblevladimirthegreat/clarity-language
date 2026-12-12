PARKED
- Incidents: `scripts/lib/test-cost-allow.tsv` (closed) changed twice: verify-snapshot's row reworded, since its tests no longer use a git repo, and token-report's row moved to the new `token-report-script.test.ts`. No leaf ran. C21 and C22 are done and committed. D5 is 18.4 s against 15 s, and D6 still has story tests in the per-test warnings. As the handoff says, the phase parks on how to read both.
- Checks: verify: PASS, 0 new, 0 resolved, 16 baseline still open (baseline only: lint ageben; 77s)
- Inefficient: my first `npm test -- --times` printed through `tail`, which showed only the fastest tests, so I parsed `tmp/logs/test-last.log` afterwards. I also tried token-report's spawn test with no repo, and it failed.

## Open decisions

1. **How to read D5.** This measure counts every test file that runs `git init` or `git clone`: 37 files, 92.9 s before the story. It is now 18.4 s across 34 files. The story's 15 s is 30 % of the epic's 50 s; 30 % of 92.9 s is 27.9 s.
   - (a) Hold this measure to 15 s. Another phase cuts about 3.5 s more, from backlog-migrate (4.0 s), unit-worktree (2.8 s) and the files near 1 s.
   - (b) Hold this measure to 30 % of its before figure, 27.9 s. D5 holds at 18.4 s.
   **Recommendation:** (b), medium confidence. The 15 s was 30 % of a 12-file measure, and full-run seconds move with the machine's load (about 9 in this run).
2. **How to read D6.** These story tests are in the per-test warnings at load 9:
   - `backlog.test.ts` backup/restore, 1.1 s.
   - Three modules' one real-repo tests, 0.5 to 0.6 s each, all under 0.4 s when run alone.
   - (a) A module's one real-repo test may show in the warnings when it is under 0.5 s alone. Backup/restore moves onto a mocked git, since `backlog-store-backup.test.ts` already tests the real clone. That needs `backlog.ts`'s `snapshotGit` to take its `input` from the caller.
   - (b) All of them may show.
   - (c) None may show: (a), plus allow rows or further cuts for the three.
   **Recommendation:** (a), medium confidence. D2 keeps one real-repo test per module, and each costs less than the budget when run alone.
