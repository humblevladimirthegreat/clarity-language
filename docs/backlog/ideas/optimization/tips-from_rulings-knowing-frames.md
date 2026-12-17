# Tips from rulings-knowing-frames

**Status:** IDEA, 2026-12-17 (retro of `rulings-knowing-frames.md`, a queue run of 9 phases and 2 gate-fix sessions, 14.4M weighted tokens, $78.77)

**Related:** [conducting.md](../../../meta/procedures/conducting.md), [engine-diff.ts](../../../../scripts/engine-diff.ts), [run-queue-phases.ts](../../../../scripts/lib/run-queue-phases.ts)

## Problem

1. **Two gate-fix sessions went to test failures that `main` had too** (about 485k weighted tokens and 11 critical-path minutes, plus a gate rerun each). After phase 6 (fix a4bf02b5, 262k, 6 min) the full `npm test` failed in the git-replay tests (`backlog-store-backup`, `push-main`, `run-queue-fable`, `run-queue-standing`, `run-story-watch`). The branch touched none of them: `main` had raised the store to version 10 and re-recorded them in `51dada92f`, after the branch's base. The session re-recorded them by hand (calls 6 to 13). It also fetched `conducting#rebasing-onto-main` itself (call 9, *Procedure misses*). After phase 7 (fix a9db2a5c, 223k, 5 min), `scripts/backlog-data.test.ts` failed on the phase-cap decision that the runner's park wrote into the story file with no bold title. That test fails on `main` too, as the session's report says. Neither failure came from the story's work, so neither needed a session: the first needed a rebase onto `main`, and the second needed only a gate that ignores failures `main` has too.
2. **Every later phase read the whole handoff and the whole story at its start** (about 835k weighted tokens carried, of which about 400k could have been saved). By phase 9 the handoff had grown to 58k characters (~14.5k tokens): *Facts* ~5.8k, *Decisions settled* ~3.4k, *Done items that hold* ~2.5k, *Closed files* ~0.8k. The story was 24k characters (~7k tokens). P2 calls 3 and 4 (80k carried), P3 call 5 (85k, a `cat` of both that was saved and then read with `limit`), P4 call 4 (153k, the same), P5 call 4 (64k), P6 calls 5 and 6 (120k), P7 call 5 (84k), P8 call 6 (119k) and P9 calls 3 and 4 (130k) each read both files in full. An owner needs the handoff's *Status*, *Work map*, *Clusters left*, *Open files*, *Facts* and *Decisions for the user*, and needs only the Definition of Done items of its own clusters from the story. Read that way, the start costs about half as much. `conducting.md` says only "A later phase reads the story, the handoff and the files of its own clusters", so each owner read both files whole. The phase-owner advice in `guard-long-read` never reached the `cat` calls.
3. **Owners parsed `tmp/logs/engine-diff.txt` with throwaway grep chains** (about 13 calls at ~25k each, ~325k weighted tokens; one summary call per phase would have cost ~130k, so ~200k could have been saved). The calls were P2 52 to 54, P3 (2 calls), P4 (1), P5 53 to 56, P6 (1), P7 (2) and P9 (1). Each owner wrote its own grep, `sed` and `uniq -c` to answer the same two questions: how many differences there are of each kind and change (`sub: rejection changed`, `sub: accept to reject`, ...), grouped by their `before -> after` with the hashes stripped, and which of them involve a given word. `engine-diff --diff` prints a count per kind with five examples, which answers neither question.

## Sketch

1. **Gate on new failures only, and rebase before a fix session** (`scripts/lib/run-queue-phases.ts`, `scripts/lib/phase-gate.ts`). When the gate's full `npm test` fails only in files the branch did not change, rebase the branch onto `main` and rerun those files. Drop the files that also fail on `main`, as OPT-104's change does. Start a fix session only for what is left. Confidence: medium. **Tier:** needs-user: the runner's machinery; it extends OPT-104's change (see *Open questions*). **Probe:** `report /gate fix/i`
   - 1b. Add `resume` to the `<!-- when: task=rebase -->` line of `conducting.md#rebasing-onto-main`, so a gate-fix session that loads `own-phase resume` gets the rebase rule. Confidence: medium. **Tier:** unattended. **Probe:** `report /gate fix/i`
2. **Read the handoff and the story by section** (`docs/meta/procedures/conducting.md`, the *A later phase* paragraph of `own-phase`). Tighten its first sentence to say that a later phase lists the handoff's headings with `npm run -s outline`, reads *Status*, *Work map*, *Clusters left*, *Open files*, *Facts* and *Decisions for the user*, and skips *Done items that hold*, *Closed files* and *Decisions settled* until a step needs one. From the story it reads the Definition of Done and the sections its clusters cite, never the whole file and never with `cat`. Confidence: medium. **Tier:** unattended. **Probe:** `phase-owner: bash /cat docs\/(plans\/active|backlog\/stories)\//` or `phase-owner: read docs/plans/active/*.md`
3. **A summary mode for the engine diff's log** (`scripts/engine-diff.ts`). Add `--summary [WORD]`: it reads `tmp/logs/engine-diff.txt` without running the engines, and prints one line per `kind: change` and `before -> after` pair, hashes stripped, with its count. Given a WORD, it keeps only the lines whose sentence holds that word and prints up to five sentences for each pair. The `--diff` output and the log do not change. The bullet on the harness diff in `conducting.md` names the flag once. Confidence: medium. **Tier:** unattended. **Probe:** `phase-owner: bash /tmp\/logs\/engine-diff\.txt/`

## Open questions

- **OPT-104's trigger was met, but the triage ruled it out.** Its probe, `report /gate.{0,60}(from|on) .main/i`, did not match the phase-7 report: "`main` itself fails this test until the branch merges" puts `main` before "fails". Both gate-fix sessions here are the cause it waits for. The watch line below copies the triage unchanged, as the retro must. Options: (a) the user promotes OPT-104 by hand and widens its probe to `report /gate fix/i`; (b) sketch 1 replaces it as a new entry that names OPT-104 in its **Cause:**. **Recommendation:** (a), with the rebase step of sketch 1 added to its change. Confidence: medium.
- **Sketch 2 or a smaller handoff.** Another option is to cap the handoff's size in `handoff-check`, for example by warning when *Facts* passes 4k tokens. **Recommendation:** start with the wording, since a cap may push facts out that a later phase then rereads from closed files. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout (no `timeout` flag); its 48 probe matches are `for f in` loops and heredoc scripts that ended normally
OPT-051: not exercised, all 10 `diagnose-background` fires came on each owner's deliberate `run_in_background` start baseline, not on a call past its timeout; no `deny-stdin-read` fire
OPT-065: no effect, 11 fires, one per owner at its chain's third turn; P3 (a8b3c250) went on with 5 one-lookup turns after its fire (calls 18 to 22, 86k), and P5 (a1c9305f) with 1 (call 56, 24k)
OPT-071: promote, P3's one-lookup chain after its lookup-chain fire ran calls 18 to 22 and cost 86k weighted tokens (trigger 50k)
OPT-092: not exercised, 20 `verify --changed` calls in 9 phases, none on a clean tree (no *nothing uncommitted* FAIL)
OPT-094: no effect, 3 denies on saved outputs (P1 calls 2 to 3, P3 calls 4 to 5, P4 calls 3 to 4), each followed by a whole reread with `limit` (7k, 13k, 21k): the outputs were the handoff and story, which each owner read whole anyway (sketch 2)
OPT-098: not exercised, no phase handed a test-rewriting cluster to a leaf; the match is P8's report passing the threshold in its own cluster
OPT-102: helped, 7 owners ran probe files (P1, P4 to P9) and none ran `reading.mjs` or `find.mjs --help` before its first one; 5 ran it later, beside other lookups (P3 with no probe file)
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
