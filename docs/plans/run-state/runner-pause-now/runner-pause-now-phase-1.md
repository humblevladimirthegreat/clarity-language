HANDOFF
- Incidents: none
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 97s)
- Inefficient: the preflight map read about 190k of context before the first edit (`run-queue-phases.ts` and `queues.md` slices, the stop-now and procs bodies), which left room for C1 alone; three full verifies, two of them failing: one on a test-file type error, since `npm run -s typecheck` does not type test files, and one on the store version that `backlog-store-startup.test.ts` pins, which a grep of the git answers for version 16 did not list.
- Same fix again: `docs/backlog/ideas/root-cause/optional-record-field-version-raise.md` already existed; C1's raise to store version 17 (an empty step, 26 modules recorded again) was added to its cases.
- Approach check: kept, preflight: the map builds one end and one watch that every step uses, not a case per step; kept, `optional-record-field-version-raise.md`: no cluster left raises the store version again.
- Resized: runner-pause-now from 1 to 3 (map forecast: C4's runner steps, six steps to end and rerun under two transports, ~110k, plus C2, C3, the C5 leaf and the docs); no stories of an epic, since it is a lone story.
