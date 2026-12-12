# Tips from the simplify-speech-spans-replies run

**Status:** IDEA, 2026-12-12. Written by the retro of `simplify-speech-spans-replies.md`. `npm run run-queue` ran one phase in two launches. Owner 8ddd6217 started at 12:37 ET (21 min, $2.33, 784k weighted). It committed the preflight handoff and C1/C4, then died at about 12:58 ET with no report, when the runner stopped (the machine crashes the `lean-tests-mock-clock` retro describes). The user relaunched with `--resume` at 15:02. Owner 21f506b8 finished C1 to C5 and landed the story (18 min, $2.95, 1.04M weighted). The 123.7 min between the launches was the runner being down, so it is not counted here.
**Related:** [conduct.ts](../../../../scripts/conduct.ts), [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts), [conducting.md](../../../meta/procedures/conducting.md#resuming)

## Problem

Token findings:

1. **A crashed phase 1 was relaunched as a fresh phase 1.** On `--resume`, the runner started phase 1 again with `rest` false (`story.life.rest` is set only for a parked story). So `buildPrompt` in `scripts/conduct.ts` told owner 21f506b8 *No handoff exists yet: map the story and write the handoff*, although the branch already held that handoff and the C1/C4 commits. The owner had to work out the state for itself:
   - calls 2 to 12, about 118k weighted, plus the carry of what they returned: queue status, `git log`, the handoff, `conducting#resuming` (the pack's one *Procedure miss*), the help of `verify` and `engine-diff`, the engine-diff record files, and a 300-line `git diff` of the crashed commits (7k tokens, 52k of carry)
   - it ran the fresh-phase baseline `verify --baseline --reuse --snapshot --harness` (call 3). That saved a new `engine-diff` start record at post-C1 HEAD over the pre-story one, so it copied the old record aside (calls 7 and 8) and put it back before `engine-diff --diff` (call 53). The save itself took about 2 minutes in the background, off the critical path (the report's *Inefficient* line).

   A "rest of phase 1" prompt would have sent it straight to the handoff, the commits after it, and `#resuming`, with no `--harness`: about 40k. Avoidable: about 75k weighted.

No time finding. Session 21f506b8's four gaps over 2 minutes were commands running (`verify --changed` at call 54, `engine-diff --diff` at 57, the full verify at 64, about 174 s) or a long scripted edit being written. The two one-lookup chains the pack flags (calls 31 to 34, 44k; 58 to 60, 32k) would have cost about 30k less if batched, which is under the bar.

## Sketch

1. **Relaunch a phase whose last launch left no report as its rest.** On `--resume`, when a story's phase has a recorded start but no report or outcome, the runner sets `rest` for it (`scripts/lib/run-queue-phases.ts`, or where `--resume` reads the story's life). `buildPrompt` then gives *This is the rest of phase 1*, and the owner follows `conducting#resuming`, which already says what to read. A narrower backstop in `buildPrompt`: when the handoff file exists on the branch, never say *No handoff exists yet*. Confidence: high.
   **Tier:** needs-user: the runner's machinery (`scripts/conduct.ts`, `scripts/lib/run-queue-*.ts`)
   **Probe:** `report /crashed|no handoff existed/i`

## Open questions

1. **Which signal makes the relaunch a rest?** The options are (a) the runner's own state, a phase start with no end, or (b) the handoff file's presence in `buildPrompt`. (b) is a single-line change and also covers a crash during a `npm run conduct` by hand, but it misses a phase 1 that crashed before its preflight commit (nothing to resume then, so that is harmless). **Recommendation:** both: (a) for the prompt's wording, (b) as the guard. Confidence: medium.
2. **OPT-065's triage line.** The pack ruled OPT-065 out (*probe matched nothing*). But the run worktree's `tmp/state/hook-fires.jsonl` logs `lookup-chain` for both owners (8ddd6217 at 17:37:56, 21f506b8 at 20:03:11, near call 47), and 21f506b8 still made the 3-turn chain at calls 58 to 60 (32k) after its fire. This is the worktree-log gap that `follow-ups.md` already lists. The watch line below is copied unchanged, as the retro must; the user may want to record this run as `no effect` by hand. Confidence: high that it fired.
