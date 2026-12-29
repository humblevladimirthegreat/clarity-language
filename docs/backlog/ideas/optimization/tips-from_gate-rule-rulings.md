# Tips from gate-rule-rulings

**Status:** IDEA, 2026-12-24 (retro of `gate-rule-rulings.md`).
**Related:** [conducting.md](../../../../.runner/node_modules/story-runner/docs/conducting.md#quiet-verification)

One phase in one session (`c219dac1`), with no subagents: $4.65, 1.5M weighted tokens, 28 min. The effort (`high`) fitted: the refill had settled the six decisions, so the owner chose only how to build them, and nothing was overturned.

## Problem

Tokens:

1. **A shared fixture edited without running the other tests that read it** (P1, call 43, found at call 55): about **65k weighted and 2.5 critical-path minutes avoidable**.
   - C3 added two sentences to `src/spec/fixtures/ir.spec.ab` and removed one. Six test files read it. The owner ran one of them, `ir.test.ts`, and committed C3 (call 46) with no `verify -- --changed`, which `.claude/agents/phase-owner.md` (*Check a cluster scoped*) asks for before each cluster's commit.
   - The full `verify` (call 55, 222 s) then failed on 8 tests that pin the fixture's ids and counts. Calls 56 to 59 found the cause, put the sentences back and checked again: 127k weighted and 3.7 minutes, 1.7 of them waiting for the heavy lock.
   - In C3 the same correction would have cost about two calls (60k) and a minute. The scoped check does select these tests: call 58, on the same fixture, ran all six.
2. **Files read wider than their use while mapping** (P1, calls 19, 23, 26 and 28): about **65k weighted avoidable**.
   - The MCP filesystem server's `lib.js`, `path-utils.js` and `index.js`, read in long ranges (call 23, 33k of carry), then again by grep and slice beside other reads (calls 26 and 28, 23k together). The question was how the server resolves a path and follows a link, which `validatePath` and its two helpers answer: about 15k.
   - The first 24,000 characters of `src/grammar/knowing/say.ts` (call 19, 34k of carry), for one cited sentence, one agent line and one example: about 8k.

## Sketch

1. **Warn at the edit of a fixture.** In `runner/src/hooks/procedure-at-edit.mjs`, add a path warning `shared-fixture` beside `unwalked-fixture`, for a file in a `fixtures/` folder under `src/`: `shared-fixture: other tests may read this file and pin its ids, counts or lines. List them with git grep -l 'FILE NAME' -- '*.test.ts' and run them all before the commit; verify -- --changed selects the recorded ones, but only while the edit is uncommitted.` Add a case to `runner/src/hooks/procedure-at-edit.test.ts`. The hook does see this run's edit: `bashEdits` on call 43's command lists the fixture. About 18 of the 123 fixtures have two or more recorded readers.
   - **Confidence:** high on the cause, medium on the fix: the owner already had the rule about the scoped check and skipped it, but a warning comes at the edit itself.
   - **Tier:** unattended
   - **Probe:** `edit src/**/fixtures/*` or `bash /(?:open\(|sub\(|p=)['"]src\/[^'"]*fixtures\//`
2. **The known cause of wide reads.** This run adds a case the ledger entry does not name: a package's code under `node_modules/`, read by `sed -n` and `cat` in Bash. An outline hook should cover it too.
   - **Confidence:** medium on the cost, low on the shape of the fix.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens per run

## Open questions

1. **Should the warning name the readers itself?** (a) A fixed text with the `git grep` to run. (b) The hook looks the file up in `scripts/lib/test-doc-reads.json` and lists its tests, and stays silent when there is only one. **Recommendation:** (a) first, medium confidence: it is a few lines and needs no lookup in the hook. (b) is quieter, and worth it if a later retro finds the warning ignored or fired on fixtures with one reader.

## Ledger watch

OPT-051: not exercised, the matched heredoc calls ran with no hang or timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-108: not exercised, trigger not met: no leaf ran; the probe matched the report's words on the owner's own fixture edit
OPT-152: not exercised, no *Machine stops* section; the two long lock waits (4.2 and 1.7 min) match the baseline and the build of `tooling-notes-follow-ups-2026-12-24` in `heavy-runs.jsonl`
OPT-154: not exercised, the owner ran no `--lints`; its one `verify -- --changed` (call 58, 56 s) and its one scoped `--since` check (call 41, 146 s) passed first time, and no check failed on a lint job
OPT-161: not exercised, trigger not met: the full `verify` failed on spec tests that no recording step had run
OPT-175: not exercised, no row id was removed or renamed and no file was added under `src/grammar/`; the matched grep was part of the mapping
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
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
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
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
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
