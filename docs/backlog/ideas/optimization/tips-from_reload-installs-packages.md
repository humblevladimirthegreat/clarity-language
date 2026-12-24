# Tips from reload-installs-packages

**Status:** IDEA, 2026-12-24 (retro of `reload-installs-packages.md`).
**Related:** [queues.md](../../../meta/procedures/queues.md#granted-commands), `hook-shell-reader.md`

One phase in one session (`d62b1c06`), with no subagents: $5.22, 1.65M weighted tokens, 23 min. Effort `high`: nothing was redone or overturned, since the story had settled the design. By the table in `planning.md#choosing-effort`, a story that changes runner machinery is `xhigh`; this run shows no cost from the lower one.

## Problem

Tokens:

1. **Two deny hooks refused calls that started nothing** (P1, calls 30, 48 and 54): about **235k weighted and 2 critical-path minutes avoidable**, where the right cost is none.
   - Call 30 wrote the C1 and C2 tests by heredoc (20k characters). `grant-run-queue.mjs` read a sample string in a test's body as a run of the hook. The owner sent the content again in calls 31 to 34, one API call of 90k with 9.5k tokens of output, and about 73 s.
   - Call 48 held `npm run -s record-git -- runner-ui`. `deny-run-queue.mjs` took it for a start of the runner UI, since `managerScriptIndex` reads the word after `-s` as that flag's value. Calls 49 to 51 sent it again: 37k.
   - Call 54 held C3's commit and a follow-up whose text describes the first refusal, and `grant-run-queue.mjs` refused it too. The full `verify` (call 55) went out in the same message, so it started on uncommitted work. The owner committed, stopped it, wrote the follow-up again and restarted it: three API calls (56 to 62), 109k and 27 s.
2. **Code read wider than its use while mapping** (P1, calls 9, 10 and 17): about **55k weighted avoidable**.
   - The first 400 lines of `scripts/lib/run-queue-procs.ts` (call 17, 26k of carry). Call 23 then had to grep the same file for `runLogged`. The story uses a few of its functions and changed one line of it: about 3k.
   - `scripts/hooks/deny-run-queue.mjs` whole, about 9k tokens (calls 9 and 10, about 45k of carry). The story did edit it, but an outline and the functions it changed would have cost about 15k.

## Sketch

1. **Have both hooks read only what the shell runs.** The follow-up of `reload-installs-packages`, phase 1, names both faults.
   - `toolDenial` in `scripts/hooks/grant-run-queue.mjs` tests `RUNS_HOOK` on the raw command. Test it on each of the `segments` that `deny-run-queue.mjs` exports, which drop heredoc bodies (checked: a heredoc that only writes a file gives `cat > a.ts` and nothing of its body). A body fed to a shell or to `node` must still be refused, so it needs a test of its own.
   - `managerScriptIndex` in `scripts/hooks/deny-run-queue.mjs` passes over npm's flags that take no value (`-s`, `--silent`) without reading the next word as a value.
   - Tests: the commands of calls 30, 48 and 54, each let through, beside the present refusals.
   - `hook-shell-reader.md` (open) already lists both files and covers the heredoc fault for every hook. Its open cases do not name the `-s` fault.
   - **Confidence:** high on the cause, medium on the fix.
   - **Tier:** needs-user: it narrows two deny hooks that guard the runner
   - **Probe:** `hook grant-run-queue` or `hook deny-run-queue`
2. **Start the full `verify` only once the commit has returned.** A clause in `.claude/agents/phase-owner.md` (*Every phase ends green*): send the full `verify` after the commit's result, not in the same message, since a refused commit leaves it checking uncommitted work. It would have saved about 40k of call 54's 109k; sketch 1 removes the cause here, but a commit can fail for other reasons.
   - **Confidence:** medium
   - **Tier:** deferred: a later retro finds a full `verify` sent in the same message as a commit that failed or was refused
   - **Probe:** `phase-owner: bash /^npm run verify(?! -- )/`
3. **The known cause of wide reads.** One more case for the ledger entry, all by `cat`, `head -c` and `sed -n` in Bash.
   - **Confidence:** medium on the cost, low on the shape of the fix.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens per run

## Open questions

1. **Fix the two hooks now, or in `hook-shell-reader.md`?** (a) Now, as a small fix from the follow-up. (b) In that story, with the `-s` case added to its open cases. **Recommendation:** (b) if the story is to run soon, since it rewrites both functions; otherwise (a), since each refusal of a long call costs 40k to 110k (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call hung
OPT-060: not exercised, not a follow-ups refill; the probe matched the owner reading `follow-ups.md` to add an item
OPT-118: helped, the warning came (20:10:01) before the tests were written; the fixture story is the made-up `foo`, no lint failed on a fixture name, and no rename touched a JSON file
OPT-152: not exercised, the pack has no *Machine stops* section, and the one long wait (5.3 min) was the full `verify` (317 s)
OPT-154: harm, by its **Harm:** line: C3 was committed (call 57) on a `--changed --lints` pass alone (call 53, 57 s) and its page tests by name (call 51); the full `verify` passed later, so nothing slipped through. On C1 and C2 it helped: `--lints` (call 42) found a test-hook fault first, and the scoped check then passed at once (call 43, 79 s)
OPT-161: not exercised, its trigger was not met: the recorded tests passed, and so did the full `verify`
OPT-191: not exercised, the one `--wait` (call 63) was on the full `verify` at the phase's end, with no cluster left to draft
OPT-195: not exercised, its trigger was not met: no list of examples was sorted
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
