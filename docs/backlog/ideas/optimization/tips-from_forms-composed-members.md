# Retro of `forms-composed-members.md`

**Status:** IDEA, 2026-12-23. The run took 5 phases, 9.0M weighted tokens, $27.54 and 188 phase minutes, all in the owners' own contexts.

## Problem

1. **Code read wider than its use before the first edit** (about 530k weighted tokens of carry; about 175k would have done; about 350k avoidable, medium confidence). The cause is the open opportunity `owner-reads-code-whole-while-mapping`.
   - P1: `scripts/grammar-sets.ts` whole (call 18, 32k), though only C3 needed it and P3 built that; outlines of seven modules in one print (21, 31k); 102 lines of `grammar-tables.md` (16, 32k).
   - P2: `drill.ts` and `drill-sets.ts` whole (7 and 8, 102k), a 330-line slice of a saved grep and outline output (14, 49k), six trade and boundary test files (16 and 22, 97k), and the held-back entries of `drill-baseline.json` (17, 42k). Its context was at 212k at its first table edit, and it ended at 354k.
   - P3: `drill-sets.ts` and `respell.ts` whole (10 and 11, 101k); its report says neither needed more than a comment.
   - P4: one grep of every `SERIES` reader (22, 40k).
2. **`engine-diff` and the full `verify` queue for the heavy slot one after the other** (11.8 critical-path minutes). A phase's end runs both, and each takes its own ticket, so the second joins the back of the queue behind other stories' builds. The second wait was 5.6 min in P2 (after call 54), 5.0 min in P4 (56) and 1.2 min in P5 (39). In P1 and P3 no other story was ahead and it cost nothing. One hold for both would have cost one wait. The run waited 36.8 minutes on the slot in all; the rest is the price of one slot shared by several stories.
3. **A hung test run sat until Bash's 10-minute limit** (10.5 critical-path minutes; under 2 would have done). P3 call 42 ran several test folders with `--test-timeout=60000`. `src/forms/hook-compound-trade.test.ts` hung with its `esbuild` child dead. The limit did not stop it: the file does its trade in top-level `await`s, before any test starts, so probably no test was running for the limit to end (medium confidence). The owner then found and killed it within 20 seconds, and the file passed alone in 1 s.
4. **A cluster committed with no scoped check, then drilled and diffed before the full verify** (about 8 critical-path minutes). P5 committed C9 (call 31) after `npm test` and `typecheck` only. It ran the full drill and `engine-diff` (32 and 34), and then the full verify failed on `lint inventory sides` (39), a lint `verify --changed` runs. The fix meant a scoped check and a second `engine-diff` and drill (41, 8.1 min, 5.6 of them waiting for the slot). A scoped check before the commit takes about 2 minutes. P2 did the same with C7 (call 53): its full verify failed on 9 keys, the same lint among them, but it repeated no `engine-diff`. `phase-owner.md` says a last cluster *whose next check is that full `verify`* takes no `--changed`, and names no `engine-diff` or drill in between.

P3's full verify also failed, on a stale `grammar-exceptions` block. That needs no fix: `6dcde7f2a` (`scoped-lints-from-build-jobs`) has since put the job in the scoped check.

## Sketch

1. **Whole reads.** Count this run under the opportunity; its recorded fix (a hook that answers a long code read with the file's outline) still fits. Confidence: low on the fix.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 350k weighted tokens
2. **One hold for both checks.** Give `verify` a flag that runs `engine-diff --diff` first under the same heavy slot and prints both verdicts, so the pair takes one ticket (`scripts/verify.ts`, `scripts/lib/heavy-lock.mjs`), and name it in `conducting.md#harness-diff`. Confidence: medium on the cause, low on the shape.
   - **Tier:** opportunity: separate-heavy-tickets, about 12 critical-path minutes
3. **A wall-clock limit on a run of several test files.** In the `npm-test-file` warning of `scripts/hooks/procedure-at-edit.mjs`, change *several files with `--test-timeout=20000`* to *several files as `timeout 300 npm test -- --test-timeout=20000 FILE…`*, and add that a hang in a file's top-level `await` can outlast `--test-timeout`. Update its test in `scripts/hooks/procedure-at-edit.test.ts` if it pins that text. This refines OPT-120. It halves such a hang rather than ending it. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `hook diagnose-background` or `phase-owner: bash /timeout \d+ npm test -- --test-timeout/`
4. **Scoped check before an `engine-diff` or a drill.** In `.claude/agents/phase-owner.md`, *Check a cluster scoped*, replace *A last cluster whose next check is that full `verify` takes no `--changed`.* with *A last cluster whose next check is that full `verify` takes no `--changed`; one that runs `engine-diff` or a drill first takes it before its commit, since a fix after the full `verify` reruns them.* `conducting.md#quiet-verification` already allows only the commit, the post-merge steps and `round-trip` between, so it needs no change. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /engine-diff -- --diff/` or `phase-owner: bash /forms -- --drill/`

## Open questions

1. **What stops a test file that hangs outside any test?** (a) The warning's `timeout 300`, sketch 3. (b) `scripts/test.mjs` stops a named run whose shard has printed nothing for some minutes and names the file; it needs no agent to remember it, but it must not stop a slow, silent file. **Recommendation:** (a) now, and (b) if a later retro finds another such hang (medium).

## Sizes

- `forms-drill-moves-by-parts`: 3 to 5. It is the same work in the same files (the drill, the respeller, the trade tests, the form tables), with readers to change across the engines for 28 tables that become lists of jobs and two sets of renamed jobs.
- `forms-drill-at-boundary`: left at 1. It changes one path list of the runner's merge, its test and two doc sections.
- `forms-tree-trade-trial`: left at 1. It is a scratch trial that merges nothing.
- Stories outside the epic: left alone. By their part lines, none threads form-table members through the drill and the engines' readers.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P3, the hung test run at its 600 s limit); the owner started no second copy, named the hung file and killed the run in 3 calls and 20 s; 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-060: not exercised, no follow-ups refill ran; the 2 matched reads were of the file's last items
OPT-065: helped, 4 `lookup-chain` fires (P1, P2, P3 twice); the token report flagged no chain, and later lookups were mostly several searches to a call
OPT-071: helped, 4 fires, the second in P3 at its last calls; no chain flagged after any of them
OPT-098: not exercised, the run started no leaf
OPT-120: no effect, P3's first run carried `--test-timeout=60000` and still sat to its 600 s Bash limit on a hung file; nothing was bisected file by file
OPT-123: not exercised, no owner past 150k made 10 one-search lookup turns
OPT-128: helped, P3 confirmed its 7 stale sections in one `--confirm` (call 52) with no `--render` loop; it did not reread their prose, since only the rows' hook column names had changed
OPT-146: helped, the owners recorded their changed test files, and 0 verifies failed on a missing record; P1, P2 and P5 recorded after the cluster's commit, in a commit of its own
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
