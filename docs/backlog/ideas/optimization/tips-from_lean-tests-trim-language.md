# Tips from the run of `lean-tests-trim-language.md`

**Status:** IDEA, 2026-12-15, from the retro of `lean-tests-trim-language.md` (one phase, $31.21, 67 min, 10.7M weighted tokens, nine `worker` leaves under one owner).

## Problem

Token findings, most costly first:

1. **Test-trimming leaves were sized at about 40–46k of files and ran to about 200k context** (`leaf-sized-past-its-context`). C1 to C5 (`ab5b688d`, `a64f9908`, `add1b8b7`, `ad5da1b9`, `adf48cb7`), sized at about 39k to 46k by `outline --cluster`, peaked at 175k to 213k. Together they cost 6.7M weighted, about a fifth of it in context past 80k. A trimming leaf also reads the sources under test, writes a probe script for each file's exact values (38 probe scripts across the leaves) and runs coverage, so its context grew about 4× its files' tokens: C6 went from 29k to 135k and C7 from 26k to 159k. Three leaves passed their context threshold. C2 stopped with a coverage loss, and a fresh worker restored it (`a4f68aee`, 55k). C4 stopped after 9 of its 22 files, and a second worker (`a6e7fecd`, 621k) read its brief and files again. Total: about 1M weighted that leaves of about 25k each would have saved (the C2 and C4 continuations, plus carry past about 120k). The phase report's *Inefficient* line names the same cause. The open opportunity `leaf-sized-past-its-context` (`lean-tests-recorded-git.md`) is the same cause.
2. **The coverage guard was written again, and its compare depended on build caches** (both measures). The owner's P1 calls 5–7, 11–15 and 21–23 (about 160k weighted) worked out again how `npm test` shards and reports lcov, and rewrote `tmp/scratch/ltl/cov.ts`. `tips-from_lean-tests-trim-engine.md` sketch 1 proposed a shared script for this, and it is not built yet. The before run had built `dist/parse/llm-examples.json` and `dist/find/docs-grammar-entries.json`, so C7 (`a9f60935`, the last leaf) saw lines as lost that were only served from those caches. It spent calls 64–69 (about 123k, about 4 critical-path minutes) finding this and running coverage twice more. The owner's call 56 (19k) checked the same caches. Total: about 300k weighted and about 4 minutes; a shared script would have cost about 20k.

Time findings:

3. **Test-running leaves went in waves of two** (`test-leaf-cap-serializes-waves`). The nine workers ran from 00:36 to 01:30 (54 minutes): C2+C3, then C2 restore+C4, then C1, C5, C4 rest, C6 and C7 one at a time as a slot freed. The longest leaf ran 16 minutes (C4, C5). The heavy lock was never waited on (0.0 min over 2 runs). Started together, up to `npm run -s unit-cap`, the leaves would have finished in about 16 minutes, plus about 8 for the C4 continuation. Total: about 30 critical-path minutes. This is the second retro to find it (`lean-tests-trim-engine.md`: about 25 minutes). The pack's Phases line hides it: it puts C7 at 59 minutes and the owner at 9. Every subagent transcript's first timestamp is the parent session's (00:31:37), and the critical path is measured from it (a follow-up). C7 really ran 12.8 minutes.

## Sketch

1. **Size a test-rewriting leaf at about 25k of files** (finding 1). Add one sentence to the *Hand off leaves* paragraph of `.claude/agents/phase-owner.md`: "A leaf that trims or rewrites tests also reads their sources, probes values and runs coverage, so its context grows about four times its files' tokens; keep such a leaf to about 25k by `outline --cluster`, and split a larger cluster by file." Confidence: medium (two runs show the growth). Smaller leaves mean more leaves, which costs time under the two-at-a-time cap (finding 3); see the open question. **Tier:** unattended. **Probe:** `report /context threshold/i`
2. **A shared coverage-diff script that controls build caches** (finding 2). Promote `tmp/scratch/ltl/cov.ts` to `scripts/coverage-diff.ts` with an `npm run coverage-diff` entry, as `tips-from_lean-tests-trim-engine.md` sketch 1 says. Add this: `run NAME FILE…` moves `dist/parse/llm-examples.json` and `dist/find/docs-grammar-entries.json` (and any other `dist/` cache a covered module builds on first use) aside for the run and puts them back after, so before and after cover the same code paths. Name it in one sentence of `docs/meta/testing.md#lean-tests`. Confidence: medium. **Tier:** deferred: a later story whose Definition of Done compares coverage before and after (this was the epic's last trimming story). **Probe:** `bash /experimental-test-coverage/`
3. **Let scoped test leaves run past two at once** (finding 3). This is the open opportunity's fix: the cap in `docs/meta/procedures/planning.md#the-unit-cap` and `conducting.md#running-with-subagents` rule 1. A leaf that runs one test file per `npm test` with `TEST_SHARDS=1` could count as one slot of `MAX_WORKERS`, and a leaf that runs coverage over its whole list could count against the two. **Tier:** opportunity: test-leaf-cap-serializes-waves, about 30 critical-path minutes per run with seven or more test-running leaves.

## Open questions

- Sketch 1 against sketch 3: smaller leaves under a two-at-a-time cap add waves. Size by context (sketch 1) now and let the cap change (sketch 3) recover the time, or keep 40k leaves until the cap changes? **Recommendation:** sketch 1 now. A continuation costs both tokens and a serial wave (C4 rest ran 8 minutes alone after C4), so smaller leaves cost little extra time even under the cap. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no owner Bash call ran to its timeout and P1's last call came at its end (67 min)
OPT-051: harm, `deny-stdin-read` denied C4's (`ad5da1b9`) `f=src/parse/gloss-inverse.test.ts && { sed -n 1,58p $f; cat <<'EOF'…`, whose `$f` was set earlier in the same command, so it could not block (one retry); the 4 `diagnose-background` fires in P1 (two sleeps, the baseline verify) were right
OPT-064: no effect, Cluster growth mean ratio 3.87 over 1 span in 1 phase against CLUSTER_FACTOR 2.5 (C8 only; C1–C7 were leaves and read no files in the owner)
OPT-065: helped, `lookup-chain` fired once in P1 after calls 17–19; the owner's next 60 calls had no one-lookup chain of three or more
OPT-071: not exercised, trigger not met: 0 tokens of owner one-lookup chains after P1's fire
OPT-077: no effect, the `grammar-markdown` warning fired once, on C1's (`ab5b688d`) script that edited only `src/grammar` tests whose string literals name `docs/grammar/fixture.md`; no leaf edited `docs/grammar/` Markdown
OPT-085: not exercised, the owner never started a third worker while two ran (two at a time over 9 workers)
OPT-092: not exercised, every `verify --changed` ran in a leaf worktree with uncommitted edits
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
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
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
