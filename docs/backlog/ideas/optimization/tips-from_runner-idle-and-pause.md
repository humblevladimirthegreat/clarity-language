# Tips from the run of runner-idle-and-pause

**Status:** IDEA, 2026-12-19.

The run used six phases against a first estimate of 4, $42.23, 14.9M weighted tokens and 154 owner minutes, with three leaves in phase 1 and owners under `transport` `session`. Most of its overrun is the work itself (runner machinery and its test suites), but two causes repeat across phases: the worktree's `AGENTS.md` loaded a second time in every owner, and runner test runs that hung with no per-test timeout. The one-lookup chains after each owner's `lookup-chain` fire (P4 calls 29-31 99k and 61-63 79k, P5 67-69 84k and 118-120 62k, P6 27-31 117k) meet OPT-071's trigger. Its promote stays deferred, for the user: a second fire per session is outside the unattended envelope (see OPT-071 in the ledger).

Findings 1 and 2 went to the ledger (opportunity `worktree-agents-md-reloaded`, OPT-120); what is left is for the user.

## Open questions

1. Should `scripts/test.mjs` give a run of named files a default per-test timeout (say 60 s), so nobody has to remember the flag? A hang would then cost 1 min with no warning at all. TEST_RUN_TIMEOUT_MS (15 min) caps the whole run, not one test. The options are (a) the warning alone (applied as OPT-120), or (b) a default `--test-timeout` for named-file runs as well, with `0` to turn it off.
   **Recommendation:** (b) as well as (a), medium confidence. It changes `npm test`'s default, so it is for the user: **Tier:** needs-user: changes the default of `npm test` for every caller.

## Sizes

- `runner-pause-now.md`: left at 1, though it should go to 3. `resize` and `resize-candidates --all` both refused: the backlog store is at version 14 and the code at 15 in the main checkout, and 16 in the run worktree. It does the same kind of work as this story: waits and stops in the runner machinery under both transports, the runner's test suites, status and UI, and `queues.md`. Its Definition of Done has eight such items, and this story ran 6 phases against 4. Run `npm run backlog -- resize runner-pause-now 3 --after runner-idle-and-pause` once the store is upgraded.
- No other open story could be listed outside the epic, because `resize-candidates --all` refused in the same way.
