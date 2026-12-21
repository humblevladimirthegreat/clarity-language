# Tips from cloud-mark-every-story

**Status:** IDEA, 2026-12-21

**Related:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/context-threshold.mjs`

One phase, one owner, no subagents: 92 API calls, 1.68M weighted tokens, $4.51, 18 min. The run was lean. Two causes came to more than 50k weighted tokens each. No cause cost 5 minutes on the critical path: the only gap over 2 minutes is the 3.8 min full verify that the landing requires.

## Problem

1. **Story fixtures found by a failed verify (~80k weighted).** C2 made `cloud` required on a story file (`scripts/lib/backlog-files.ts`, call 46). The map grepped `new` callers and the files of the `effort` precedent, but not the story fixtures that build a story file: `scripts/lib/backlog.test.ts` and the `backlog` git scene (`scripts/lib/git-scenes/backlog.ts`, also `backlog-store-cli.ts` and `cli-backlog.ts`). The first `verify --changed` (call 78) failed on them. Then came a test run (79), a three-turn lookup chain to find them (80 to 82, 62k at 164k to 166k context), the scene reads (83 and 84), a log read (87) and a second `verify --changed` (90). The fixture edits were needed anyway. The avoidable part is the failed verify, the rerun test, the log read, and running those lookups at 165k context rather than at the map's ~80k: about 80k in all. A grep in the map, or at the first edit of the validator, would have cost one call of about 13k.
2. **One-lookup turns in a chain after the nudge (~90k weighted).** The flagged chains are calls 15 to 18 (25k), 22 to 25 (33k), 26 to 28 (31k) and 80 to 82 (39k), 128k in all. Batched into one turn each, they would have cost about 40k. `lookup-chain` fired twice (20:59 and 21:01, during the map). The chains at 22 to 28 and 80 to 82 came after those fires. OPT-065 and OPT-071 are on trial for this cause, so see their watch lines below.

## Sketch

1. **Path warning on the story-file validator.** Add a `story-field` warning to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs` for `scripts/lib/backlog-files.ts`. Draft text: *story-field: a new or newly required story field breaks every fixture that builds a story file. Before the first verify, grep `scripts/lib/backlog.test.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog-standing.test.ts` and `scripts/lib/git-scenes/` for a field already there (such as `effort:`), edit each hit, then run `record-git -- --all --check`.* Add a test beside the hook's other warning tests. Confidence: medium.
   **Tier:** unattended
   **Probe:** `edit scripts/lib/backlog-files.ts`
2. **The lookup-chain nudge again.** No new change now. If OPT-065 and OPT-071 revert as ineffective, write a refinement: the nudge's text shows a batched call (`grep …; echo ---; grep …`) and names the chain's own last three commands as the ones to join. Confidence: low.
   **Tier:** deferred: OPT-065 and OPT-071 both revert as ineffective (three exercised runs in a row with `no effect`)
   **Probe:** `hook lookup-chain`

## Open questions

1. Should sketch 1 be a path warning or a map step? A map step would be a sentence in `conducting.md` telling the owner to grep the fixtures of a record whose shape it changes. Options: the path warning (fires at the edit, specific to story files), or the map sentence (general, but it is a procedure sentence, and the edit hook is the earlier carrier). **Recommendation:** the path warning, medium confidence. It reaches the owner before the first verify, and it names the files.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the probe hits were plain `$f` loops and heredocs
OPT-051: not exercised, 18 heredoc calls in P1 none hung, 0 deny-stdin-read or diagnose-background fires
OPT-065: no effect, 2 lookup-chain fires in P1's map, then chains at calls 22-25 (33k), 26-28 (31k) and 80-82 (39k)
OPT-071: no effect, the second (re-armed) fire at 21:01 was followed by chains of 31k (calls 26-28) and 39k (calls 80-82)
OPT-080: not exercised, the probe hits were greps naming `english-helper-recall`, and no run of it happened
OPT-108: not exercised, the fixtures were script tests and git scenes rather than engine code, and no leaf ran
OPT-110: helped, P1 raised no store version but one `record-git -- --all --check` (call 76) named the 7 scenes, recorded in one call (77), and no later verify failed on a recording
OPT-118: helped, the npm-test-file warning fired on C2's test edits, fixtures used a made-up epic (`e.md`), and neither `verify --changed` failed the cite-backlog lint or `epic-folders.test.ts`
OPT-120: not exercised, P1 ran no runner test file directly (its three-file run, call 79, did carry `--test-timeout=20000`)
OPT-123: not exercised, past 150k context the longest one-lookup run was 4 turns (calls 80-83, ~82k), short of the trigger's 10 turns and 200k
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
