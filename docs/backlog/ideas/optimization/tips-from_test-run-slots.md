# Tips from the run of test-run-slots

**Status:** IDEA, 2026-12-16.

**Related:** `.claude/agents/phase-owner.md` (*Choosing your work*), `scripts/hooks/procedure-at-edit.mjs` (`WARNINGS`)

The run used one phase with no subagents: $7.10, 1.19M weighted tokens, 16 min, 0 minutes waiting on the heavy lock, and no gaps over 2 min. Neither finding costs critical-path minutes, so there is no time finding. Both findings are near the 50k bar.

## Problem

### Tokens

1. **The preflight map read the files it would edit nearly whole.** Before the preflight commit (call 21), the phase owner (a7aac30f) read `scripts/lib/heavy-lock.mjs` in three ranges covering 664 of its lines (calls 6 to 8, ~10k tokens), `scripts/test.mjs` whole (call 9, ~7k), and `heavy-lock.d.mts`, `nudge-leaf-cap.mjs` and its test whole with `cat` (call 10, ~5k). These five reads carried about 113k weighted tokens through the remaining ~40 calls. The context grew from 22k to 126k before the first edit, and the phase ended at 197k, 8k under the context threshold. Its cluster C2 ran at a growth ratio of 3.8, against a `CLUSTER_FACTOR` of 2.5. Outline plus the ranges the edit scripts anchored on would have carried about 55k, so about **55k was avoidable**. The phase report names this cost as well. `phase-owner.md` already says to "read no file whole until you edit it". The owner kept to the wording, because it did edit these files later, but not to the purpose: the bodies were read before the map was committed, and far beyond the regions the edits touched.
2. **The leaf-cap nudge edit imported a `.ts` file into a hook that plain node runs.** Call 41's edit script had `scripts/hooks/nudge-leaf-cap.mjs` import `scripts/lib/unit-cap.ts`. The hook's test failed, and call 42 redid the edit so that the hook spawns `tsx`. The extra turn at a context of ~184k cost about **50k weighted** (call 42 cost 54k, part of which was OPT-085 lines the first turn could have carried, plus call 41's ~7k carry). Writing the right edit the first time would have cost nothing extra. `procedure-at-edit.mjs` already loads its TypeScript through `tsx/esm/api`, but nothing tells someone editing a hook that this is required.

## Sketch

1. In `.claude/agents/phase-owner.md`, *Choosing your work*, tighten "read no file whole until you edit it" to: build the map from `grep` and `outline` alone, and read no code body before the preflight commit; after it, read only the ranges you will change, since every line you read is carried through every later call. The fix replaces a clause that is already there, and makes no new rule. Confidence: medium.
   **Tier:** unattended
   **Probe:** `report /whole/i`
2. In `scripts/hooks/procedure-at-edit.mjs`, add a `WARNINGS` entry `hook-plain-node`, applied to paths matching `^scripts/hooks/[^/]+\.mjs$`. Its text: "hook-plain-node: hooks run under plain node, so a static import of a `.ts` file fails; load TypeScript through `tsx/esm/api` as procedure-at-edit.mjs does, or spawn `tsx` as nudge-leaf-cap.mjs does." The hook already treats a Bash write (`writeFileSync`) as an edit through `bashEdits`, so the warning would also have reached call 41's edit script. Confidence: medium.
   **Tier:** unattended
   **Probe:** `hook procedure-at-edit` or `edit scripts/hooks/*.mjs`

## Open questions

- Fix 2 could be a test instead: one that imports every `scripts/hooks/*.mjs` under plain node would catch the `.ts` import in seconds. **Recommendation:** use the warning, because it prevents the mistake where the test only catches it. Add the test only if a later retro finds the redo again. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once (P1, at the start baseline `verify`); the owner went on with other work, with no kill, rerun or poll; 0 deny-stdin-read fires; none of the 9 heredoc calls ran to a timeout
OPT-065: helped, lookup-chain fired once, near the end of P1 (about call 45 of 48); the 2 calls after it held no one-lookup chain, though that is thin evidence
OPT-071: not exercised, trigger not met: 0 tokens of one-lookup chains after P1's single fire
OPT-083: not exercised, no `mem-guard: stopped` report; the probe matched `MEM_GUARD` text inside a doc-edit script
OPT-092: not exercised, no `verify --changed` ran on a clean tree; the probe matched text inside the D4 probe script and the doc-edit script, which ran before the commit
OPT-098: not exercised, the phase ran no leaves; the probe matched the report's context-threshold remark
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
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
