# Tips from the grammar-tables-close run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-close.md`. Two planners ran side by side (tag `a`, and the trial in its own worktree), each with a check and a revision; then the trial check, and phases P1 to P4.
**Related:** [guard-wait-loop.mjs](../../../../scripts/hooks/guard-wait-loop.mjs), [guard-wait-loop.test.ts](../../../../scripts/hooks/guard-wait-loop.test.ts), [conductor.md](../../../../.claude/agents/conductor.md)

## Problem

The run cost about 19.0M weighted tokens over 125 minutes, from 15:50 to 17:55. Planning took 40 minutes and 9.8M: side `a` 5.2M (planner 3.4M with its three read-only explorers, checks 0.5M and 0.4M, revision 0.5M, trial check 0.4M), and the trial side 4.6M. Side `a` waited 5.9 minutes for the trial side to end; the trial is the queue's opt-in `settings.trial`, so that wait is not counted here. The phases took 28, 23, 16 and 17 minutes, and cost 3.5M, 3.0M, 1.2M and 1.5M. No token cause reached 50k weighted on its own: S4's split at the call cap cost about 30k in re-reading, and P4's flag searches in `token-report` about 35k. P2's extra full verify (the `textCites` cite) cost 2.1 critical-path minutes, and was fixed with a one-file `npm test` and one more verify, as OPT-012 asks.

**Time**

1. **A `tail -f | grep -m1` wait ran to its timeout** (**10.2 critical-path minutes**, P1). After the full verify, the P1 conductor waited for its background harness diff (call 54, 16:48:48) with `timeout 1200 tail -n +1 -f tmp/logs/p1-engine-diff.out | grep -m1 'engine-diff exit'`. `grep -m1` matched and exited at once, since engine-diff had written `engine-diff exit 0` at 16:48:50 and sweep ended at 16:49:04. But `tail -f` only dies of SIGPIPE on its next write, and the log never grew again. The call ran to the Bash cap of 600 s, moved to the background at 16:59:14, and the conductor killed it with `pkill` (call 55). P1 ended at 16:59:30. A wait that ended once the match was in would have finished by about 16:49:10, so the cost is about 10.2 minutes, the whole of P1's tail. `guard-wait-loop` denies only `pgrep -f` waits, and neither `conductor.md` nor `conducting.md` names this shape. The conductor needs a blocking wait because a `claude -p` turn may not end on a lone background call (`conductor.md` line 35), so it will reach for one again.

## Sketch

1. **Deny the follow-and-match wait, and name the wait that works.** Two parts:
   - `scripts/hooks/guard-wait-loop.mjs`: a second pattern that denies `tail` in command position with a follow flag (`-f`, `-F`, `--follow`, or a short cluster holding `f`/`F`), piped into `grep` with `-m` or `-q`, with its own reason. The reason says that grep exits at the match, `tail -f` runs until its next write, and the call runs to its timeout. It gives the wait that works: `until grep -q '<exit line>' <log>; do sleep 5; done` under a Bash timeout, or `run_in_background` and its completion notice. Its test in `scripts/hooks/guard-wait-loop.test.ts` uses the exact command above, and passes `tail -n 20 log | grep -m1 x` and `git log --follow f | grep -m1 x`.
   - `.claude/agents/conductor.md`, line 40 (the harness-diff rule): one sentence, *To block until a background harness diff ends, poll its log with `until grep -q '<exit line>' <log>; do sleep 5; done`. Never use `tail -f <log> \| grep -m1 …`: grep exits at the match, but `tail` runs until its next write, which never comes, so the call runs to its 600 s cap.*

   About 25 changed lines in two files, besides the test. It is a wider pattern on an existing deny hook, tested on the transcript's command, plus a sentence in the conductor file. OPT-004, an earlier wider pattern on this hook (`for` loops), was reverted, but this is a different pattern, not that entry again. Confidence **medium**: it fixes the one hang seen, and the harm to watch for is a deny on a `tail -f` that is not a wait.
   **Tier:** needs-user: the wait it names, `until grep -q '<exit line>' <log>; do sleep 5; done`, contradicts `conductor.md` line 40's *Never wait on any background run with a loop* (the hook's reason and the sentence both teach it). The user decides whether that rule covers only `pgrep -f` loops; then the sketch is unattended as written.

## Open questions

1. **Hook, sentence, or both?** The sentence alone costs nothing, but a conductor in a hurry may not reach line 40. The deny alone catches the command but teaches the wait only through its reason. **Recommendation:** both, as sketched; the deny's reason carries the working wait, so a blocked agent goes straight to it (**medium**).
