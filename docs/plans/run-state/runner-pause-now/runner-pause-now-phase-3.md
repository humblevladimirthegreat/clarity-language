HANDOFF

- Incidents: none
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 342s)
- Inefficient: one `record-git -- --all --check` run printed its baseline-build chatter into context before a second run sent it to a file; `verify --changed` (115 s) failed on a single tsc arity error in a test helper call, since `typecheck` does not type test files.
- Same fix again: none
- Approach check: none
- Resized: none
