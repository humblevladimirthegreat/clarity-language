# Tips from forms-no-copied-tables

**Status:** IDEA, 2026-12-23 (retro of `forms-no-copied-tables.md`).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [phase-owner.md](../../../../.claude/agents/phase-owner.md), [verify.ts](../../../../scripts/verify.ts)

One phase, one phase owner (`4f44dabd`), no subagents: 57 tool calls, 29 API calls, 1.01M weighted, $3.17, 37 min. The story's effort (`high`) fitted: the design was settled, and the owner chose how to build it.

## Problem

Tokens:

1. **A mapping grep cut at 80 lines hid 510 hits on grammar pages, so the first full `verify` failed** (P1, call 8, paid for at calls 49 to 56): **about 140k weighted tokens and 7 critical-path minutes.**
   - Call 6 searched `src scripts docs data` for `JOIN_SERIES`, and its 169 KB of output was saved to a file. Call 8 filtered that file to 864 lines and piped it to `head -80`. All 80 lines were from `src/`; the 510 lines from `docs/grammar/` came later, and nothing in the output said that it was cut.
   - The owner renamed the jobs without the pages' `data-form=` tags: 460 tags on 31 pages. The scoped checks passed (calls 45 and 51), and the full `verify` failed after 3.5 min on `lint ageben` (`fragment-tag`).
   - Calls 51 to 56 cost 164k at a context of about 200k. Respelling the tags in C1's script would have cost about 20k.
   - Minutes: 3.5 for the failed `verify`, about 1 to respell and commit, and 2.8 waiting for the heavy lock before the second `verify` (the first had not waited).
   - `phase-owner.md` (*Choosing your work*) already asks for one `grep -rlE` over `src`, `scripts`, `data` and `docs` before a spelling change. The owner searched those folders, and lost the answer to `head`.

Time:

2. **A scoped check ran although the check before it had already failed** (P1, calls 38 and 51): **about 6.8 critical-path minutes.**
   - Calls 37 and 38 went out in one message. Call 37 failed three tests of `scripts/lib/design-search/` with `no spelling set parser.JOIN_SERIES_CONSTRUCTIONS`. Call 38 then ran `verify -- --changed` on the same code: 4.1 min, the same three tests, and one more with the same kind of failure (the boundary test).
   - Call 51 read the failed full `verify`'s log and, after a `;`, ran `verify -- --since main --reuse`. A failed run has nothing to reuse (`no reuse: the full run of 876947502e6a has 125 key(s) new against the baseline; running the scoped check`), so it ran the scoped check for 159 s. It printed PASS on the commit the full run had just failed.
   - Both should have cost nothing.

## Sketch

1. **Warn when a saved search is cut by `head`.** In `WARNINGS` of `scripts/hooks/procedure-at-edit.mjs`, add a `command` warning (`cut-search`) for a Bash call that pipes a grep of a `tool-results/` file into `head`, with a test on call 8's exact command. Text: *a search cut by `head` hides whole folders without saying so: count the hits per folder first (`cut -d/ -f1,2 FILE | sort | uniq -c`), then print the folders that matter.* The warning reaches the owner with the cut output, in time to count before it edits. Confidence: medium.
   The scoped check's own gap (a change to a form table does not run `lint ageben` on every page) is already an urgent item of `follow-ups.md`, written by the phase owner, so this file proposes no second fix for it.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /tool-results\/.*\| *head -/`

2. **Say that a later check waits for the earlier one to pass.** In `.claude/agents/phase-owner.md`, *Check a cluster scoped*: change "is checked right after that full `verify`" to "is checked once that full `verify` has passed", with the reason that `--reuse` after a failed run runs the whole scoped check. In the same bullet, say to send the cluster's `npm test -- FILE` and `verify -- --changed` as one call joined by `&&` with no pipe between them, never as two calls of one message. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /verify -- --since \S+ --reuse/` or `phase-owner: bash /verify -- --changed/`

3. **Let `verify --since REV --reuse` fail at once on a failed full run of the same commit.** In `reuseSince` (`scripts/verify.ts`), when the record serves `HEAD` and its keys hold some new against the baseline, print them and exit 1, in place of running a scoped check that can pass on a commit known to fail. Add a test. Confidence: medium; the runner's gate reads this mode too, so check what it does with the exit first.
   **Tier:** `needs-user: it changes what an existing verify mode does by default, which no unattended kind covers`
   **Probe:** `phase-owner: bash /verify -- --since \S+ --reuse/`

## Open questions

- **How wide should sketch 1's warning match?** (a) Only a grep of a saved `tool-results/` file piped to `head`; (b) any recursive grep piped to `head`. **Recommendation:** (a), medium: a saved file means the output was long, so a cut loses much, while (b) would often spend its one fire on a harmless lookup.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 8 heredoc calls, none ran to its timeout
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for both long waits (69 s behind `hygiene-split-cli-tests`, 167 s behind `resume-antecedent-label`)
OPT-154: no effect, the change edited `docs/meta/grammar-tables.md` and the owner ran no `--lints`; it ran `lint:meta-docs` by name (call 45), and the one scoped check that failed (call 38) failed only on tests
OPT-157: no effect, the owner saved with a full `--drill --save` (call 43, 104 s), then ran a second full drill to compare (call 48, 120 s) and did not use `--save-last`
OPT-161: not exercised, trigger not met: the full `verify` failed on `lint ageben`, not on a test; the recording step of call 37 did name three failing tests, which the scoped check of call 38 then failed on
OPT-162: not exercised, the change removed a set and added none, and no `--save` ran with `--compare`
OPT-164: helped, the `pinned-lines` warning came at 18:04:38, the owner ran both pinned tests before C1's commit (call 37), both passed, and neither failed later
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
OPT-108: not exercised, probe matched nothing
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
OPT-147: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-167: not exercised, probe matched nothing
