# Tips from optimization-refill-2026-12-20

**Status:** IDEA, 2026-12-20.
**Related:** `scripts/backlog.ts`, `scripts/lib/story-areas.ts`, `docs/meta/procedures/backlog.md#areas`

The run was one phase of 33 minutes and 4.1M weighted tokens: the owner, three researcher scouts and one worker scout ran at once, then the owner wrote five stories. Most of the cost was the scouts' own survey and profiling, which the task needed. S1's repeated timing pairs on a loaded machine (load 8 to 12) came to about 4 minutes spread over short gaps, under the time bar. The scouts each reading `docs/backlog/epics/optimization.md` again (172k carry) is mostly their charter; only the synthesizer and Definition of Done parts (about a quarter) were not needed, about 40k, also under the bar.

## Problem

1. **Areas found by grepping the area table, one search per turn.** Phase 1, the phase owner, calls 38 to 41. To choose `--areas` for the five stories, the owner grepped and sliced `scripts/lib/story-areas.ts` in four turns in a row, at 138k to 142k context: about 81k weighted tokens. No command prints which area a path belongs to, though `areaOf` in `story-areas.ts` does just that. One call would cost about 20k, so about 60k was avoidable. Any owner or planner that writes a story with `backlog new --areas` meets the same lookup.

## Sketch

1. Add a `--paths <p,...>` flag to `npm run backlog -- areas` (`scripts/backlog.ts`, where the `areas` command is declared) that prints each path with the area `areaOf` gives it, or `none`, and does nothing else. Name it in one clause of `docs/meta/procedures/backlog.md#areas` beside the table. Nothing reads the command's output, so the existing output stays as it is. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /story-areas\.ts/`

## Open questions

1. Should the flag also take the story's planned paths from its body? **Recommendation:** no. Paths on the command line are enough, and a story body names paths in too many shapes. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the owner's one `f=$(ls …)` call (31) returned at once with no timeout
OPT-051: helped, `diagnose-background` fired once for the S4 worker when its `verify --changed` went to the background (call 36), and it waited with one poll loop (37) that read the verdict; its heredoc (call 4) did not hang
OPT-065: helped, after the owner's one fire (call 12) its lookups mostly came several to a turn (calls 13, 27 to 30, 32, 46 to 49), but one 4-turn chain (38 to 41, 81k) remained
OPT-068: helped, S4's `until grep` loop (call 37) ended on the verify line within one call, not at its 170 s limit
OPT-071: promote, the owner made a 4-turn one-lookup chain of about 81k weighted (calls 38 to 41) after its lookup-chain fire at call 12
OPT-080: not exercised, S4 only grepped `english-helper-recall.ts` and ran no recall
OPT-085: not exercised, the owner started one worker beside three researchers and no test-running third worker; the memory guard stopped nothing
OPT-101: no effect, the owner still opened the previous refill's handoff from git (call 10, about 18k) before writing its preflight map, and ran `handoff-check` on its draft (call 15), which passed
OPT-120: not exercised, no phase owner ran runner test files; the probe matched only S4's `diagnose-background` fire
OPT-122: helped, the lookup-chain nudge fired at call 12 on a chain after the owner's opening (calls 1 to 4: launch prompt, procedure, saved output), not at call 3
OPT-123: not exercised, the owner made no lookup chain past 150k context (calls 50 to 61)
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
