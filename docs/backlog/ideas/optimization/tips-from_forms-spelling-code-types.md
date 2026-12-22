# Tips from forms-spelling-code-types

**Status:** IDEA, 2026-12-22 (retro of `forms-spelling-code-types.md`).
**Related:** `scripts/forms.ts`, `scripts/hooks/guard-wait-loop.mjs`, [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Two phases, one owner each (P1 `2d32ac12`, P2 `df3b3a85`), no subagents: 3.7M weighted tokens, $11.14, 89 min.

## Problem

Token findings:

1. **Missing imports settled by hand after a scripted edit.** About 130k weighted avoidable, and 3.8 min.
   - P1, calls 50 to 52 (136k): the owner's own `tmp/scratch/imports.py` added the imports `tsc` named, but wrote wrong relative paths. Calls 51 and 52 (83k, at 275k context) went mostly on repairing that.
   - P2, calls 34 to 38: C3's scripted edit left two names unimported. No typecheck ran before `verify --changed`, which reported the `tsc` errors only at the end of its run with 204 test files (221 s). Calls 36 to 38 (79k) fixed them and verified again; about 50k of that was avoidable.

   A tool that adds the imports, or in P2 a typecheck of a few seconds first, would have cost one call a phase.
2. **Sleeping and polling on background drills.** About 100k weighted avoidable. P2, calls 64, 65, 67 and 68 each ran `sleep 60` to `sleep 110` and then read the two drills' task outputs, at 260k to 275k context. They cost about 140k (call 67 shares its 46k with call 66); one blocking wait would have cost about 40k. The owner had tried a single wait at 19:59:56, on `pgrep -f`. `guard-wait-loop` rightly denied it, but its reason names no loop that works on a background task's output.

Time findings:

3. **Three full forms drills where one would do.** About 12 critical-path minutes avoidable in P2, 6.2 of them measured and the rest estimated.
   - Call 41 (19:58) ran the full `--drill --compare`. It found 28 sets whose text counts had grown, with 0 differing.
   - Call 55 (20:02) ran the same drill on the fork commit beside it, to prove the counts had moved on `main`. The two slowed each other. The owner's last other long check, the full verify, ended at 20:06:37. The first drill had reported by 20:10:54 and the second by 20:13:57.
   - Call 70 (20:14:04 to 20:20:19, 6.2 min, nothing else running) ran the drill a third time with `--save`, only to write results call 41 had already computed.

## Sketch

1. Two fixes:
   - (a) In `.claude/agents/phase-owner.md`, *Check a cluster scoped*, add: "After a scripted edit of `.ts` files, run `npm run -s typecheck` before `verify -- --changed`, which reports a type error only after its tests." Confidence: medium. **Tier:** `unattended`. **Probe:** `phase-owner: bash /npm run -s typecheck|tsc --noEmit/`
   - (b) A script that applies TypeScript's own "add all missing imports" fix to the files given. A search of `scripts/` and `package.json` found none today. Confidence: medium. **Tier:** `opportunity: missing-imports-after-scripted-edit, about 80k weighted tokens per run with a type change across many files`
2. In `scripts/hooks/guard-wait-loop.mjs`, add to `REASON` a wait that works: one foreground call, `until grep -q 'exited with code' <task output file>; do sleep 5; done; tail -30 <task output file>`, with a 600000 ms Bash timeout, and no `sleep N; tail` turns. The fork drill's output in this run ended with that line; check that a task exiting 0 ends with it too. What the hook denies does not change. Confidence: medium. **Tier:** `unattended`. **Probe:** `hook guard-wait-loop` or `phase-owner: bash /sleep \d{2,}; .*\/tasks/`
3. In `scripts/forms.ts`, add `--drill --save-last`, which writes `drill-baseline.json` from the last full drill without running one.
   - Every full drill in which no set threw also writes its results to `tmp/state/forms-drill-last.json`, with a key: a hash of the drill's inputs (the tracked files of `src/`, `data/` and `docs/grammar/`, less the baseline file) and whether they had uncommitted changes.
   - `--save-last` refuses when the key differs from the tree now, or when either tree had uncommitted changes in those folders.
   - It prints how many sets moved, and whether only their text counts did.
   - The default output stays as it is. The `--help` text and *The baseline* in `docs/meta/grammar-tables.md` name the flag, and add that growth in text counts alone is checked against the fork by drilling two or three of the moved sets there, not all of them.

   Confidence: high for the flag, medium for the advice on the fork. **Tier:** `unattended`. **Probe:** `bash /forms -- --drill --save/`

## Open questions

1. How should the fork be checked when only text counts moved?
   - (a) a full drill of the fork, as here: complete, and about 8 minutes or more
   - (b) two or three of the moved sets on the fork: a few minutes at most, and it samples the cause

   **Recommendation:** (b), medium: a differing reading would already show in the branch's own full drill.

## Ledger watch

OPT-051: not exercised, about 30 heredoc calls matched the probe; 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no heredoc call ran to its timeout
OPT-065: helped, 1 fire for the P1 owner (19:25:19, during calls 56 to 58, about 99k); no chain of three one-lookup turns came after it (calls 59 to 65)
OPT-071: not exercised, the P1 owner's single fire came near its end, with no later chain to re-arm for
OPT-123: not exercised, past 150k context neither owner made 10 one-search turns in a row; the longest chain seen was 3 (P1 calls 56 to 58, about 99k)
OPT-127: helped, both owners ran `verify -- --changed` before the commits of C1, C2 and C3 (P1 calls 36, 55 and 60; P2 calls 34 and 38); full verifies came only at phase end (P1 call 62, P2 call 60), and the one `--since main` was the landing check (P2 call 76)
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-133: not exercised, probe matched nothing
OPT-134: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
