# Tips from focus-epic

**Status:** IDEA, 2026-12-19 (retro of `focus-epic.md`)

**Related:** `scripts/hooks/procedure-at-edit.mjs` (`WARNINGS`), `scripts/hooks/context-threshold.mjs` (`chainDue`), `scripts/lib/run-queue-settings.ts`, `docs/meta/testing.md`

One session (`c5ff2f16`, session build, 34 min, 3.84M weighted, $9.33 recorded) wrote the story, then built it in five clusters at 110k to 304k context. Every turn after about call 30 cost 25k to 40k weighted tokens, so each extra turn was what made the waste. No time cause reached 5 minutes: the three gaps over 2 minutes were the user answering the story's questions (calls 5 to 6), a scoped verify (127 to 128) and the one full verify (135 to 136).

## Problem

1. **A real epic name used as an example in tests and comments (about 173k weighted).** C1 and C2 used `forms-from-rows.md` as the sample `focusEpic` in `run-queue-settings.test.ts` and other files. The scoped verify at call 73 failed the cite-backlog lint and `epic-folders.test.ts`. The repair took calls 74 to 77 (108k). Its `grep -rl scripts/ | xargs sed -i` (call 74) also rewrote the tool-written `scripts/lib/build-job-reads.json`, which nobody noticed until the landing check, and calls 128 to 129 (65k) restored it. A made-up name from the start would have cost nothing. Nothing the session read before writing a fixture says that the lint rejects real backlog names, or that a `sed` across `scripts/` reaches tool-written JSON.
2. **One-lookup chains after the session's only `lookup-chain` fire (about 150k weighted).** The nudge fired once, at call 14 at 101k context, while the story was still being written. After that, three flagged chains ran at 178k to 286k context: calls 46 to 49 (71k), 112 to 114 (60k) and 122 to 125 (92k), 223k in all. Batched, they would have cost about 75k. The same runs of one-lookup turns at high context, with no `Explore` subagent, also filled calls 79 to 83 and 102 to 107. In a main session the nudge is spent before the context grows to where a turn costs 30k. Earlier retros found the same shape after an early fire: `lean-tests-trim-workflow` (150k), `lean-tests-recorded-git` (111k) and `token-report-story-sessions` (163k).
3. **A new settings key changed the recorded git answers of `backlog-store-backup`, and nothing said so beforehand (about 75k weighted).** `focusEpic` adds a row to the store's settings snapshot, so the replay of `backlog-store-backup` scenes failed in the landing's full verify (call 135). The fix took calls 136 to 138 (about 100k): a `verify --last`, a grep of `testing.md`, `npm run record-git -- backlog-store-backup`, a commit and another `--last`. The replay error names the scene and the git input but not the re-record. Recording at C1 would have cost one call, about 25k. The `store` warning in `procedure-at-edit.mjs` names the re-record only for an edit to `scripts/lib/backlog-schemas.ts`, and settings keys live in `scripts/lib/run-queue-settings.ts`.

## Sketch

1. **Example names in fixtures.** Tighten the `npm-test-file` warning in `scripts/hooks/procedure-at-edit.mjs` (it fires on any `*.test.ts` edit) by one sentence: "Name an epic or story in a fixture with a made-up name (`my-epic.md`): the cite-backlog lint and `epic-folders.test.ts` reject a real one. To rename across files, list the files with `git grep -l` and leave out tool-written JSON (`scripts/lib/*.json`)." Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /xargs sed -i/` or `edit scripts/**/*.test.ts`
2. **Hold the main-session `lookup-chain` fire until the context is large.** In `chainDue` (`scripts/hooks/context-threshold.mjs`), a main session with no phase-owner threshold (an interactive session or a session build) counts chains only once its context passes 150k (`contextTokens`, already imported). It still fires once per session, so it stays an advisory nudge that fires at most once per agent. Phase owners keep their current trigger. A test feeds a 3-turn chain at 100k (no fire) and at 160k (fire). Confidence: medium.
   **Tier:** unattended
   **Probe:** `hook lookup-chain`
3. **Re-record warning for a settings key.** Add a path warning in `scripts/hooks/procedure-at-edit.mjs` for `scripts/lib/run-queue-settings.ts`: "A new or renamed settings key changes the store snapshot that the git scenes seeding a store record: run `npm run record-git -- --all --check` and record each module it names (such as `backlog-store-backup`) before the full verify." Confidence: high.
   **Tier:** unattended
   **Probe:** `edit scripts/lib/run-queue-settings.ts`

## Open questions

- **Where the re-record hint goes (sketch 3).** It could be the path warning, or the replay error in `scripts/lib/git-replay.ts`, which would end with "re-record: `npm run record-git -- <module>`" whenever an input differs from the recording. The error would catch every module, not only settings, but it changes a message tests may read. **Recommendation:** the path warning now; make the replay error a follow-up if another module trips the same way (medium).
- **Threshold for sketch 2.** Use 150k, as `session-builds.md` *No hand-off* already does, or the runner's `contextThreshold`. **Recommendation:** 150k, one number across the page and the hook (medium).

## Ledger watch

OPT-065: not exercised, no phase owner; the one `lookup-chain` fire was in the session build near call 14 (101k), and its later one-lookup chains cost 223k (calls 46 to 49, 112 to 114, 122 to 125); judged under sketch 2
OPT-071: not exercised, trigger names a phase owner and this was a session build; its one-lookup chains after the call-14 fire cost 223k, the shape the trigger names
OPT-095: no effect, the session printed `session-builds build` at call 22 and then made about 50 exploration calls at 150k or more (about 1.35M weighted), three flagged one-lookup chains (223k) and no `Explore` subagent
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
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
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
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
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-114: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-116: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
