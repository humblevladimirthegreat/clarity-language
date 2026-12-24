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

## Open questions

1. **Fix the two hooks now, or in `hook-shell-reader.md`?** (a) Now, as a small fix from the follow-up. (b) In that story, with the `-s` case added to its open cases. **Recommendation:** (b) if the story is to run soon, since it rewrites both functions; otherwise (a), since each refusal of a long call costs 40k to 110k (medium confidence).
