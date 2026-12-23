# Tips from summaries-rehome-advanced

**Status:** IDEA, 2026-12-23 (retro of `summaries-rehome-advanced.md`).

One phase, one phase owner (`2f942d95`), no subagents: 41 tool calls, 29 API calls, 1.08M weighted, $3.43, 30 min. The story's size and effort (`xhigh`) fitted.

## Problem

Both findings are mostly time:

1. **Waits for the one heavy slot** (P1, calls 7, 35 and 37): **about 11.8 critical-path minutes**, where a free slot costs none.
   - The start baseline waited 2.4 minutes, and the owner later sat 2.5 minutes in `verify -- --wait` (call 33) for it to end.
   - `engine-diff -- --diff` (call 35) waited 6.1 minutes behind builds in `forms-composed-members` and `wizard-log`, and ran 1.2.
   - The full `verify`'s build (call 37) waited 3.2 minutes and ran 3.6.
2. **Two scoped verifies after the full one** (P1, calls 38 to 40): **6.6 critical-path minutes and about 55k weighted avoidable** (83k spent at about 228k context), where one call of a few seconds would do.
   - The full `verify` passed (call 37). The owner then ran the Done item as written, `verify -- --since origin/main`, with no `--reuse`: 183 s, FAIL. After a record commit it ran again: 178 s, PASS. In `summaries-rehome-intermediate-2` the same item with `--reuse` took 6 s.
   - The FAIL was not the story's. OPT-145's commit (`45639fc17`) changed `scripts/hooks/procedure-at-edit.test.ts` on `main` with no doc-reads record, and the check against `origin/main` counted the file as this branch's. OPT-139's commit did the same to `summaries-rehome-beginner`.
   - The missing record caused about half of the cost (calls 39 and 40: 3.4 minutes, 57k); the missing `--reuse` caused the rest.

## Sketch

1. **Count the slot wait under its known cause.** No new fix: the ledger holds this cause, with its status `done`, and this run adds to its total. Confidence: high on the minutes; no basis for a further fix.
   **Tier:** `opportunity: heavy-slot-wait, 11.8 critical-path minutes`
2. **Warn an edit of a test file to record its doc reads.** In `scripts/hooks/procedure-at-edit.mjs`, add an advisory path warning for `*.test.ts` files under `src/` and `scripts/`: before the commit, run `npm run test-doc-reads -- --write FILE…` on each test file you edited and commit the record, since `verify -- --since` fails on a changed test with no current record, in other stories' branches too. Add its case to `scripts/hooks/procedure-at-edit.test.ts`, and record that file. Today the rule reaches a session only as one line inside longer sections, such as `docs/meta/test-caches.md#result-cache`; none of the hook's own warnings names it. Confidence: medium (the missing records are certain; why the applier left them out was not traced).
   **Tier:** `unattended`
   **Probe:** `report /no (?:current )?doc-reads record/` or `bash /test-doc-reads -- --write/`
3. **Reuse the full verify for a `--since` Done item.** This is sketch 3 of `tips-from_summaries-rehome-beginner.md` and sketch 4 of `tips-from_summaries-rehome-intermediate-1.md`, now seen in three runs: have `reuseSince` (`scripts/verify.ts`) make the `unrecordedChanged` check first, then have `.claude/agents/phase-owner.md`, *Check a cluster scoped*, say that such a Done item is checked right after the full `verify` with `--reuse` added. Four other stories name the same item (`summaries-templates`, `summaries-data-homes`, `summaries-sound-lexicon`, `summaries-flip`). Confidence: high.
   **Tier:** `needs-user: it replaces a check a Definition of Done names with a reused result, and changes what --reuse does`
   **Probe:** `phase-owner: bash /verify -- --since (?:origin\/)?main/`

## Open questions

- **Which carrier makes the applier record its tests (sketch 2)?** Either the edit-time warning, or a line in `.claude/agents/optimization-applier.md` (sketch 4 of `tips-from_summaries-rehome-beginner.md`, which waits for the user). **Recommendation:** the warning, since it covers every session that edits a test; add the agent line if an applier's commit still lacks a record after it. Confidence: medium.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no heredoc call ran to its timeout
OPT-065: not exercised, the 1 `lookup-chain` fire (07:45:24) came right after the scoped verify of call 38, on calls that check and verify, not on lookups; no lookup chain followed
OPT-071: not exercised, the same single fire, with no later chain for a second one to catch
OPT-123: not exercised, trigger not met: past 150k context the owner made no run of 10 one-search turns
OPT-141: not exercised, the sections' prose came with the `--by-section` list, and the owner wrote no prose printer
OPT-143: not exercised, the scoped verify (call 38) failed on one missing doc-reads record with 0 new keys, not on hundreds of tests
OPT-144: helped, the owner used `--by-section` and wrote no layout script; reading the list (calls 15 and 16, 42k tokens) carried 164k, against about 180k in `summaries-rehome-intermediate-2`; it was read whole and carried to the phase's end, as there
OPT-145: helped, the three writers and their commits took two turns (calls 32 and 33, 51k) against three (82k), though not the one call it asks for; the golden was committed after `git status` with no diff of it shown, and nothing unmeant came of it (`engine-diff` 0 differences, pages differ only in generated comments)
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
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-139: not exercised, probe matched nothing
OPT-142: not exercised, probe matched nothing
