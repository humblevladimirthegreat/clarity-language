# Tips from the run of forms-fragment-tags

**Status:** IDEA, 2026-12-19.

The run took one phase: $11.83, 4.64M weighted tokens and 44 min. The owner ran one `Explore` survey ($5.07, 1.95M weighted, 42% of the run) and four `worker` leaves ($1.25 together).

## Problem

1. **One serial `Explore` survey of about 120 page readers, launched with no `model` or `effort`** (P1, owner call 15, subagent `a0f093b2`). The brief asked one agent to judge every module that reads a grammar page. The agent made 95 API calls, mostly one small grep or `sed -n` per turn. Its context grew to 234k, so each late turn cost about 25k weighted for a result under 1k (calls 84-97, for example). The flags show 12 one-lookup chains in it, worth about 730k together. The launch named neither `model` nor `effort` (`modelNotNamed: true` in its meta), so the survey ran on opus at the owner's effort. `conducting.md#running-with-subagents` step 3 already says an `Explore` launch passes `effort: low`. The agent found the generated list of readers (`page-readers`' `WHOLE_SITE`, and the read-by-site block in `grammar-docs.md`) only partway through. The brief never named that list.
   - **Cost:** 1.95M weighted tokens. The owner sat idle for 12.0 min waiting on it (the gap after call 15, with only the baseline and this agent running), so it held the critical path.
   - **Should have cost:** about 0.7M and 5 min. That means starting from the read-by-site list and splitting the list by folder (`src/lint`, other `src`, `scripts`, `.vitepress`) into three or four `Explore` launches in one message, each at `effort: low` and each staying under about 80k of context.
2. **The owner's one-lookup chains after its `lookup-chain` nudge** (P1). The nudge fired once, near call 23. After that came two more chains:
   - calls 63-70: eight turns hunting where `grammarPath` is defined, about 158k
   - calls 84-90: five lookups on `WHOLE_SITE` and `GRAMMAR_PATH_RE` in `scripts/page-readers.ts`, about 115k

   Each turn was one small grep at a context of 179k to 205k. Batched into two or three turns, they would have cost about 60k, so about 210k was avoidable. This cause is already OPT-071's, and this run meets its trigger (see *Ledger watch*).

No time cause besides the survey reaches 5 critical-path minutes:
- The owner ran the build again at call 92 right before the full `verify` at call 93, which runs the build itself. That cost about 2 to 3 min.
- Each leaf's background `verify --changed` waited on test slots for 4 to 6 min. That came from running four leaves at once under the leaf cap, which the work needed.

## Sketch

1. **Surveys start from a tool's list and run as parallel `Explore` launches.** Add one sentence to `docs/meta/procedures/conducting.md#probe-in-batches`, after its first sentence: *A survey of many files (every reader of a page part, every caller of a helper) starts from the list a tool already prints (for grammar-page readers, the read-by-site block of `grammar-docs.md#read-by-blocks` and `page-readers`' `WHOLE_SITE`). Split that list by folder into two to four `Explore` launches sent in one message, each with `effort: low`, so that no one agent re-sends a context past 100k on every lookup.* Confidence: medium.
   **Tier:** unattended
   **Probe:** `agent Explore`
2. **Refuse an `Explore` launch that names no `model` or no `effort`.** Widen `scripts/hooks/deny-generic-agent.mjs`: an `Agent` call with `subagent_type: "Explore"` and no `model` or no `effort` is denied. The reason quotes `conducting.md#running-with-subagents` step 3 (`effort: low`, with the model the question needs). The test uses this run's call-15 input. Confidence: medium.
   **Tier:** needs-user: the deny would apply to every session, the user's included, and it sets the model and effort of read-only launches (spending)
   **Probe:** `agent Explore`
3. **The owner's later lookup chains**: no new sketch. OPT-071's re-armed `lookup-chain` nudge is the fix, and its `promote` line below applies it.

## Open questions

- **Deny or nudge for a launch with no `model` or `effort`.** A nudge (`additionalContext`) arrives only after the launch has started on the defaults, so it would help only the owner's next launch. A deny makes the owner relaunch at once, for one extra turn. **Recommendation:** the deny, limited to `Explore`, since `worker` launches in this run named both. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout; the probe matched `$f`/`$i` loops that set their variables in the same command, and the owner handed back at call 99 with no leftover task
OPT-051: helped, diagnose-background fired 4 times (one per leaf, on each leaf's first `verify --changed`); each leaf then waited with one or two `until grep` loops and read the verdict, and none killed or reran it; 0 deny-stdin-read fires and no heredoc call ran to a timeout
OPT-060: not exercised, the owner read 12 lines of `follow-ups.md` (call 95) to append one item, not in a refill, and ran no `follow-ups-prune`
OPT-065: no effect, lookup-chain fired once on the P1 owner near call 23; one-lookup chains still followed at calls 63-70 (about 158k) and 84-90 (about 115k)
OPT-068: helped, 5 wait loops in the 4 leaves; each ended on its verify line (C1, C2 and C4 within one 170 s loop; C3's verify ran past one loop and its second loop ended on the line), with no loop running out on a written line
OPT-071: promote, after the P1 owner's lookup-chain fire near call 23, its one-lookup chains at calls 63-70 (about 158k weighted) and 84-90 (about 115k) are each over 50k
OPT-080: not exercised, no `english-helper-recall` run; the probe matched grep and outline commands that name the file
OPT-085: not exercised, the owner started 4 leaves in one message, within the leaf cap; nudge-leaf-cap did not fire
OPT-097: not exercised, all 4 test-running leaves started in one wave (`unit-worktree -- add C1 C2 C3 C4`), so no leaf waited for a later wave
OPT-109: not exercised, size-before-reading did not fire; the owner ran `outline --cluster` at calls 22-23 before choosing its leaves
OPT-114: not exercised, no agent made a later Edit or Write of a file it had rewritten with `sed -i` or `perl -i`, and no Edit or Write was refused
OPT-116: helped, P1's `conducting own-phase` ran alone (call 2), and its saved print was read once with `limit: 180` (call 4), with no refused Read, slice or rerun; one extra `wc -l` turn (call 3, 5k)
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
