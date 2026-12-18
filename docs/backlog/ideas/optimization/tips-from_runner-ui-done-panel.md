# Tips from the run of runner-ui-done-panel

**Status:** IDEA, 2026-12-18.

The run used one phase, $22.19, 8.43M weighted tokens and 59 min: the owner (a subagent of the driver session, effort `xhigh`) mapped for 58 calls to 172k of context, ran C1 and C2 as leaves side by side (about 20 min), then C3 as a leaf alone (about 18 min), then ran the full verify and fixed three things it found at 220k to 262k of context.

## Problem

Token findings:

1. **The owner read the bodies of clusters it then gave to leaves.** Phase-owner calls 9-12, 16-28, 35-38, 45 and 53 read slices of every cluster's code. That included C2's (`heavy-lock.mjs` three slices, `token-report-story.ts`, `run-line.ts`, `context-threshold.mjs`, `session-agents.ts`, `launch-driver.ts`), which the map had marked a leaf from the start. The owner sized clusters with `outline --cluster` only at calls 39-46, after those reads. Mapping reached 172k against the handoff's forecast of about 80k. The owner then gave C1 and C3, which the handoff still called "the owner's", to leaves too. Those slices carried about 320k weighted through the owner's later calls, and the leaves read 19 of the same files again (the pack's *Shared reads*: 555k carry, owner first). Avoidable: about 450k. Sizing and choosing leaves first, with `outline --cluster` and `grep`, would have cost about 100k. `phase-owner.md` (*Hand off leaves*) already says to decide on leaves before reading any bodies, and the owner did not follow it.
2. **A store-version raise has no step that finds the git recordings it changes.** C1 raised the store to version 12. It found 8 scene modules by grep and recorded them again (C1 calls 122-127, about 125k), but missed `push-main`. The owner's full verify then failed on it, and the owner traced and re-recorded it at 223k-227k of context (calls 81-82 and 87-90, about 125k). Total about 250k. `npm run record-git -- --all --check` names every recording that differs, in one call costing about 30k.
3. **Leaves made one small lookup a turn** (open opportunity `worker-lookup-chains`). The pack flags C2 with 5 chains (calls 83-86, 99-104, 112-115, 123-125, 170-172; 201k), C1 with 3 (83k) and C3 with 2 (85k): 369k in all, where batching would have cost about 150k. Avoidable: about 220k.
4. **C3's DOM test broke another test in its shard.** `scripts/runner-ui-done.test.ts` installed its own happy-dom window and did not put back the global `fetch`. `runner-ui-polls.test.ts` then failed in the same shard. C3's scoped `verify --changed` passed. The full verify caught the failure, and the owner diagnosed and fixed it at 231k-254k of context (calls 95-115, about 600k). The owner's fix, the shared window `scripts/lib/runner-ui-test-dom.ts`, removes this cause for the runner UI's tests. About 400k of the diagnosis would have cost far less in the leaf.

Time findings:

5. **C3 waited for C1 and C2 to land, though it needed only their record shapes.** The handoff made C3 "landable once C1 and C2 are on the branch". The owner sat idle 19.9 min while C1 and C2 ran (gap at 13:56), then 17.7 min while C3 ran alone (gap at 14:18). C3 reads the done record's `changes` and `mergeWaitMs` (C1's schema) and the run line's peaks (C2's schema). The owner could have committed those schema edits first, a few lines settled in the preflight's decisions, and started C3 beside C1 and C2. Avoidable: about 18 critical-path minutes, at low confidence, since C3 may have leaned on more of C1's code than its schema.

## Sketch

1. Add a nudge to `scripts/hooks/context-threshold.mjs`, which already tracks a phase owner's calls. At an owner's eighth Read or `sed -n` slice of a code file before its first `outline -- --cluster` call, it says once, logged as `size-before-reading`: "Size the clusters with `outline --cluster` and choose the leaves now: a leaf reads its files again, so read no more of a leaf's bodies." It is advisory, fires once per owner and never denies. Confidence medium. **Tier:** unattended. **Probe:** `hook size-before-reading` or `phase-owner: bash /outline -- --cluster/`
2. In `scripts/hooks/procedure-at-edit.mjs`, add a clause to the `store` warning (about lines 50-51): "a raise also changes the recordings of every git scene that seeds a store: run `npm run record-git -- --all --check` and record each module it names." This is an advisory path warning. Confidence medium. **Tier:** unattended. **Probe:** `edit scripts/lib/backlog-store-version.json`
3. Make `chainDue` in `scripts/hooks/context-threshold.mjs` fire once per worker transcript as well, keyed by agent id. This is the opportunity's own fix. Confidence medium. **Tier:** opportunity: worker-lookup-chains, about 220k weighted tokens this run
4. Add a path warning in `scripts/hooks/procedure-at-edit.mjs` for `scripts/runner-ui*.test.ts`: "install the page's window with `scripts/lib/runner-ui-test-dom.ts`, so the runner UI's DOM tests share one window and put back the globals they replace." Confidence low: the helper may already be enough. **Tier:** deferred: a later retro finds a test that replaced a global and broke another test in its shard. **Probe:** `edit scripts/runner-ui*.test.ts`
5. Add a sentence under *Choosing your work* in `.claude/agents/phase-owner.md`: "A cluster that builds only on another's record shape waits for that shape, not for its code: commit the schema edit first and start the cluster beside the rest." Confidence low. **Tier:** deferred: a later retro finds an owner idle for 10 min or more on leaves while a cluster that needed only their schemas waited. **Probe:** `report /landable once/i`

## Open questions

- Sketch 1: should the nudge fire on a count of slices or on a context size before the first `outline --cluster` (say 100k)? A count fires earlier, in time to change the map, but also fires for an owner that keeps every cluster. **Recommendation:** the count, since its advice costs that owner nothing; confidence medium.

## Ledger watch

OPT-011: not exercised, the probe matched the owner's `for u in C1 C2` loop (call 61), which set its variable in the same command and ran in seconds; no Bash call ran to its timeout
OPT-051: helped, diagnose-background fired once (owner call 4, the start baseline moved to the background) and the owner went on mapping without killing, rerunning or polling it; 0 deny-stdin-read fires; none of the 40+ worker heredoc calls ran to a timeout
OPT-055: helped, C1's three edits of `backlog-schemas.ts` got the `store` warning and the raise to 12 went in with its step; the owner had already settled the raise by hand in preflight (calls 34-35, about 32k)
OPT-065: no effect, lookup-chain fired once on the owner at about call 11; its one-lookup chains after the fire still cost 107k (calls 39-43, 69k; calls 45-47, 38k)
OPT-071: promote, after the owner's lookup-chain fire (about call 11) its one-lookup chains of three or more turns cost 107k (calls 39-43 and 45-47), over the 50k trigger
OPT-085: not exercised, the owner never ran more than two leaves at once (C1 and C2, then C3) under a leaf cap of 8
OPT-092: helped, the owner's `verify --changed` right after a commit (call 92) was followed by `verify -- --since main` (call 93), not by another `--changed`; the leaves ran `--changed` before committing
OPT-093: not exercised, the probe matched greps and a follow-up line naming `full-runs.jsonl`; no `token-report --story` or triage ran from the run worktree
OPT-095: not exercised, the owner printed the `session-builds` procedure while mapping the merge paths (call 15); no session build ran
OPT-105: helped, mean cluster ratio 2.94 over 3 spans in 1 phase beside 3.25, and the forecast of one phase held
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
