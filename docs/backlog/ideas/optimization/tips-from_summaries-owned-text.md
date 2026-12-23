# Tips from the run of `summaries-owned-text.md`

**Status:** IDEA, 2026-12-22
**Related:** `scripts/hooks/procedure-at-edit.mjs`, `.claude/agents/phase-owner.md`

## Problem

The run took 2 phases, 3.1M weighted tokens, $9.59 and 55 minutes, with no subagents. P1 is session `79f4382a`, P2 is `b5f2cb43`.

1. **The owner read code in long slices while mapping: about 150k weighted avoidable** (cause key `owner-reads-code-whole-while-mapping`, medium confidence on the total).
   - P1, calls 9 to 30, before its first code edit: a saved output read in slices to its end (calls 19, 27 and 30, about 57k of carry with what else they printed), both retie modules (22 and 24, 35k), the proof page whole (14, 26k), `expand.ts` whole (25, 29k), and `types.ts`, `check.ts` and two lints (11 and 13, 58k). The owner's report puts the mapping at about 200k. Outlines and the named functions would have cost about 110k less.
   - P2, calls 13 to 25: `grammar-rows.ts` in slices again (17 to 19, 74k of carry), beside files it did edit. About 40k avoidable.
2. **Three scoped verifies failed on checks that take seconds: about 115k weighted and 5.4 minutes** (high confidence on the cause).
   - P1 call 36 (2.7 min) failed on `lint fallbacks` (three literal defaults) and `lint meta docs` (cites of `#owned-text`, not written yet).
   - P2 call 53 (1.4 min) and call 55 (1.3 min) failed on `page readers` alone, over one line: the new `scripts/lib/grammar-rows-own-text.ts` was not on `WHOLE_SITE`. Both commands had just run `page-readers -- --write | tail -3; …; verify -- --changed`. The first tool printed the problem and set exit code 1, but the pipe and the `;` hid it, so the verify started anyway.
   - Run alone, `page-readers` takes 2 s, `lint:meta-docs` on one file 3 s and `lint:fallbacks` 10 s. The three failures should have cost under a minute, with one verify a cluster.
3. **P2 checked its last work more often than the rules ask: about 5.2 minutes** (medium confidence).
   - Call 62 ran `verify -- --changed` (64 s) on C5, two docs pages, and the full `verify` (call 65) was the next check. `conducting.md#checks` says such a cluster takes no scoped verify.
   - Call 66 wrote the epic's count line after the full `verify`, in the commit that deletes the handoff, then ran `verify -- --since origin/main` over the whole branch (225 s, and 22 s waiting for memory). The edit could have gone in ahead of the full `verify`.

## Sketch

1. **Problem 1.** No new sentence: `phase-owner.md` already says to read no file whole while mapping, and a nudge for a near cause was reverted. Add this run to the open opportunity. Confidence: medium.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 150k weighted tokens per run
2. **Problem 2.** Add a warning `page-readers` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with `runs: (name) => name === "page-readers"`, and a test in `scripts/hooks/procedure-at-edit.test.ts`. Text, roughly: "page-readers: `--write` exits 1 on a problem it cannot write, such as a new file that names a grammar path and is not on `WHOLE_SITE` in `scripts/page-readers.ts`, and `verify` then fails on it too. Before a scoped verify, chain the quick checks with `&&` and no pipe: `npm run -s page-readers -- --write && npm run -s lint:fallbacks && npm run -s lint:meta-docs -- <changed files> && npm run -s verify -- --changed`." All three failed commands ran `page-readers`, so the warning would have come with each session's first one. Confidence: high.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /page-readers -- --write[\s\S]*verify -- --changed/`
3. **Problem 3.** In `.claude/agents/phase-owner.md`, extend *Check a cluster scoped*: "Make every other edit, an epic's line included, before the full `verify`; the last commit then only deletes the handoff and needs no further verify. A last cluster whose next check is the full `verify` takes no `--changed`." P1 already worked so: its report says only the handoff changed after its checks. The full `verify` still covers every edit. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /verify -- --since origin\/main/`

## Open questions

- **Should `page-readers --write` print the line that matched?** Its problem names the file and not the text, and P2 edited the module (call 55) before it added the list entry (call 56).
  - (a) leave the message and rely on sketch 2
  - (b) add the matched line number to it

  **Recommendation:** (a), medium confidence: the message already names `WHOLE_SITE`, and the warning stops the slow part.

## Ledger watch

OPT-051: harm, 1 `deny-stdin-read` fire (P2 call 44) on `f=$(ls docs/grammar/*/knowing.md); sed -n 176p $f` beside a heredoc; the page exists, so it would not have blocked; 1 retry, about 26k; 0 heredoc calls hung
OPT-108: not exercised, no leaves ran; the match is P1's report naming its fixture pages
OPT-138: helped, P1 call 36 put `grammar-rows -- --check --render --prose --lint` before its verify with `&&`; P2 ran the row check (call 57) before C4's verify (call 59, passed), though in an earlier call; 0 of the run's scoped verifies failed on `grammar rows` or the golden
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
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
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
