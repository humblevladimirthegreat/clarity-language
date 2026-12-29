# Tips from solver-unread-sentences-2026-12-28

**Status:** IDEA, 2026-12-29 (retro of `solver-unread-sentences-2026-12-28.md`).
**Related:** [the watcher](../../../../.runner/node_modules/story-runner/src/lib/run-story-watch.ts), [the edit-time hook](../../../../.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs), [this project's warnings](../../../../scripts/hooks/edit-advice.mjs)

Two phases ran in the cloud, a third cloud launch died at its setup, and session 3f6250d8 built C4 to C7: 7.0M weighted tokens, $20.25. The cloud phases have no transcript here, so only their logs were read. Call numbers are of 3f6250d8. Savings are estimates.

## Problem

Token findings:

1. **The session build did most of its work far past 150k of context, and sent no lookup to a subagent** (high confidence on the cause, low on the saving). About 800k weighted tokens.
   - 123 turns with a context over 150k cost 5.25M. About 2.2M of that is the part above a 150k context. The context reached 375k and 369k, and was compacted after calls 86 and 156.
   - 45 of those turns were lookups in code and pages (such as calls 58 to 61, 69 to 74, 111 to 117, 149 to 154). `session-builds.md#building` says to send a question of more than two dependent lookups to `Explore` past about 150k. The session read that at call 12 and never did it. Its only two subagents compared claims.
   - A phase owner gets a warning from the context hook. A session build gets none.
2. **Taking a dead cloud launch over by hand** (high confidence on the cause, medium on the amount). About 350k weighted tokens and 9 minutes, calls 10 to 29.
   - `run-story --cancel` refuses a launch that fired, and no other command ends one. The session read the runner's code (calls 13 to 16) and, with the user's word, sent `cloud-ended` to the store by a scratch script (calls 17 and 18).
   - The story was then free, but the claim was refused three times (calls 19, 21 and 22), so the queue runner took the story first.
   - The doctor's fix, `git worktree add`, makes a worktree with no `node_modules` links. The runner kept that worktree, and `scripts/npm-ci.mjs` failed in it with `ERR_MODULE_NOT_FOUND`. The session found the missing links itself (calls 27 and 28).
   - The runner's rebase in between (12 minutes) was needed in any case. The 159 minutes before call 17 were the user's answer, and are not counted.

Time findings:

3. **Nobody was told that the cloud session had died** (high confidence). About 137 minutes.
   - The launch at 11:00 ET failed at once: the cloud session has no access to the private repository of the runner, so `npm ci --prefix .runner` ended with git exit 128. The watcher polled until the user asked at 13:48 ET.
   - The watcher's wait for a first push (`FIRST_PUSH_MS`, 30 minutes) counts only while `run/<id>` is not on `origin`. On a launch with `--again`, and after the launch's own push of the record, the branch is there, so `pushed` turns true at the first poll and the wait never ends in a stop.
4. **The whole checks ran before the small ones, on code that then changed** (high confidence on the cause, medium on the saving). About 9 minutes and 200k weighted tokens, calls 200 to 217.
   - The claims, the truth check and the sweep (5.5 minutes, calls 200 and 201) found a fault in a group's label and one in a lone closed verb list. The second batch (4.8 minutes, calls 209 and 210) held the first word test since C6 and C7, which found two unmarked words. Another word test with the tests took up to 5.3 minutes (calls 216 and 217).
   - The word test takes about 30 s, and `claims --solver --only` seconds. Both before the commit of C6 and C7 (call 198) should have left one whole batch.
   - The warnings that say so had been given at 21:56 and 22:08 UTC. The compaction at 22:31 dropped them, and the hook gives each only once a session.

Not findings:

- **C6 and C7 in one commit:** they share files.
- **The handoff's false claim** that no claim waited on Part 1 any more: it cost little, since C7 came upon the one in `src/grammar/restrictors/occasions.ts`.
- **Probes that raced on the shared bundle:** one repeated call. It is in `docs/backlog/follow-ups.md`.
- **The two `timeout` flags** (calls 46 and 195): a typecheck went on in the background beside other work, and neither held the session up.

## Sketch

1. **For finding 1:** `src/hooks/context-threshold.mjs` of the runner's repository gives a session that holds a story's claim (`sessionBuild` names it) one note when its context first passes 150k, and one again after each compaction: send a question of more than two dependent lookups to `Explore`, and put independent lookups in one call. It never says to stop, since a session build has no hand-off.
   - **Confidence:** high on the change, low on the saving: an earlier `lookup-chain` nudge changed little.
   - **Tier:** `needs-user: it changes the runner in its own repository, and gives a session build a note that its procedure now leaves out ("the context hook" is absent)`
   - **Probe:** `bash /run-story -- \S+ --session/`
2. **For finding 2:** two changes in the runner's repository.
   - `run-story <id> --cancel --dead` ends a launch that fired and whose session the user says is dead. With `--session` it claims the story in the same step, so the runner cannot take it in between. It needs the user's word, as `--force` does.
   - The doctor's fix for a missing worktree (`src/lib/backlog-doctor.ts`, two places) names a command that also links the packages, or the take-up links them in a worktree it keeps.
   - **Confidence:** high on the cause, medium on the shape.
   - **Tier:** `needs-user: the runner's machinery (the launch, the take-up and the store's cloud part)`
   - **Probe:** `bash /cloud-ended|--cancel --dead/`
3. **For finding 3:** the watcher (`src/lib/run-story-watch.ts` of the runner's repository) waits for a push by the session, not for the branch: it keeps the tip that the launch pushed, and stops the story when that tip has not moved within the wait after the fire. A test launches with `--again` on a branch that is already there. The user also gives the cloud environment read access to the runner's repository; until then every launch that installs the runner should fail the same way.
   - **Confidence:** high on the cause, medium on the wait (*Open questions*).
   - **Tier:** `needs-user: the runner's machinery, and access that only the user can give`
4. **For finding 4, the lost warnings:** `src/hooks/procedure-at-edit.mjs` of the runner's repository forgets what a context was given once that context is compacted, so the next matching call gets the warning again. It can see the compaction by a `SessionStart` hook with the `compact` source, or by a boundary line in the transcript later than its record.
   - **Confidence:** high on the cause (two compactions, no warning given a second time), medium on the saving. Some 9k characters of sections come back after each compaction.
   - **Tier:** `needs-user: it changes when an existing hook of the runner speaks, in the runner's own repository`
   - **Probe:** `hook procedure-at-edit`

## Open questions

- **How long should the watcher wait for a session's first push?** Phase 2 ran 62 minutes, and the watcher's log shows no push from it before its end. (a) Keep 30 minutes, and have the cloud session push a mark once its setup has passed. (b) Wait about 2 hours, with no new push. **Recommendation:** (a), since it tells a dead session within half an hour and a long phase never trips it (medium confidence).
