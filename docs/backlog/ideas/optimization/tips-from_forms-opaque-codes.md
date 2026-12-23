# Tips from forms-opaque-codes

**Status:** IDEA, 2026-12-23 (retro of `forms-opaque-codes.md`).
**Related:** `scripts/test-times.ts`, `scripts/lib/test-cost.ts`, `scripts/hooks/guard-long-output.mjs`, `scripts/test-doc-reads.ts`, [phase-owner.md](../../../../.claude/agents/phase-owner.md), [testing.md](../../../meta/testing.md)

Seven phases, one owner each (P1 `fcc3982e`, P2 `10b1f2ee`, P3 `15feca9d`, P4 `c0fb6ec7`, P5 `d0b6d80d`, P6 `53f33847`, P7 `9e9b5d63`), no leaves, four rebases: 13.7M weighted tokens, $41.80. The owners ran for about 192 min in all. Costs below are weighted tokens from the token report; "avoidable" figures are estimates.

## Problem

Token findings:

1. **A test already within its budget was tuned, then given a cost row.** About 340k avoidable, and about 9 critical-path minutes. P7, calls 79 to 88, at 343k to 354k of context.
   - `src/forms/boundary.test.ts` took 3.8 s alone, under the 5 s file budget. It took 6.6 s in the full verify, which shared the machine with the full forms drill (call 66).
   - The owner profiled it (call 80), cut the lexicon it builds from (81), compared old and new (82 to 84), dropped that cut and made another (85), then ran a second full verify (86) and added a row to `test-cost-allow.tsv` (87, 88). Calls 80 to 88 cost 383k.
   - `confirmAlone` in `scripts/lib/test-cost.ts` already drops a new file's finding when the file is within budget alone. Only that file's header says so: the budget bullet of `testing.md` speaks of seconds in a full `npm test`.

   One call that timed the file alone and named the rule would have cost about 40k.
2. **The drill baseline fails on text counts that `main` moved.** About 220k avoidable, and about 8 critical-path minutes. P7, calls 72 to 78 (263k): the full drill showed 20 sets with only `texts` moved. The owner drilled those 20 sets at the fork (7.4 min with nothing else running), wrote the counts with a script, and recorded a decision. This is the third story to do so. With the compare passing on counts alone, reading the result would have cost one call.
3. **Code read wider than its use before the first edit.** About 200k avoidable (low confidence on the total), judged from the carry of these calls and the owners' own *Inefficient* lines.
   - P1: the epic whole (calls 3 and 5, 62k), the job tables (26, 28k), a trade test and a page section (32, 23k).
   - P2: `Code`'s call sites listed three times (calls 11, 13, 16, 17 and 30, 137k; the owner puts the waste at about 60k).
   - P3: the shape rules and `word.peggy` nearly whole (calls 11 to 13, 76k).
   - P4: two wide greps and a reread of one's saved output (calls 16, 17 and 23, 84k).
4. **Several files in one `cat` pass Bash's display limit, so they are read twice.** About 100k avoidable (low confidence on the total). Bash saved about 23 outputs of 30 KB or more across the seven owners and showed a 2 KB preview of each. Seven were the `own-phase` print, which is expected. Most of the rest were `cat A B C` or a long `sed -n`, read again by `sed -n` in the next turn: P1 calls 9 and 11, P2 19, P3 10, 14 and 24, P4 13 and 15, P5 9, 13 and 16, P7 9, 12 and 14. Each cost a preview to carry and often a turn at 60k to 150k of context.
5. **A full verify started beside the step that would have shown its failure.** About 70k avoidable, and about 2 minutes. P6 sent `test-doc-reads -- --write` (call 61) and `engine-diff` with the full verify (call 62) in one message. By the owner's report, the recording step had already flagged `src/parse/lookahead-cache.test.ts`, whose path to `tokenize.ts` the C6 move had broken. The full verify then failed on it, and calls 66 to 68 fixed it and verified again. `test-doc-reads` prints `failed while recording (entry kept)` and still exits 0.

Time findings:

6. **A scoped verify of the last cluster just before the full one.** About 9 critical-path minutes avoidable (medium confidence; some of the calls also ran a typecheck or tests).
   - It passed, and the phase's full verify was the next verify, in P1 (call 58, 3.3 min), P3 (call 49, about 4 min) and P4 (call 48, 1.2 min, after the pass at call 47). P2's was under a minute.
   - In P4 (call 43), P5 (call 54, 4.6 min) and P6 (call 57, 3.3 min) it failed first. A full verify would have found those errors at about the same cost, so they are not counted.
   - `conducting.md#quiet-verification` says such a cluster takes no `verify --changed` (`OPT-113`, kept). The *Check a cluster scoped* rule of `phase-owner.md`, added later by `OPT-127`, asks for the scoped check before every cluster's commit and leaves the exception out.

The waits on the shared heavy lock (8.7 min over the run, 4.0 of them in P3, before its `engine-diff`) are already the ledger's `heavy-slot-wait`, marked done, and are left out here.

## Sketch

1. `scripts/test-times.ts`: add `--alone FILE`, which times one test file by itself with `timeAlone` (`scripts/lib/test-cost.ts`) and prints its seconds, the budget, and either *within budget: no tuning and no row needed* or *over: make it faster or add a row*. Name the flag in *The check* bullet of `docs/meta/testing.md`, with the rule it applies: a new file over its budget in a full run but within it alone is no finding. Confidence: high on the cause, medium on the flag. **Tier:** `unattended`. **Probe:** `phase-owner: bash /test-cost-allow\.tsv|test-times .*--alone/`
2. Already written down twice: `drill-baseline-counts-corpus.md` and sketch 1 of `tips-from_forms-words-as-parts.md` both have `--drill --compare` print a grown `texts` count without failing. Build it before the next story of the epic runs, since `forms-composed-members`, `forms-drill-moves-by-parts` and `forms-vowel-series-codes` each ask for a passing compare. Confidence: high. **Tier:** `needs-user: it loosens what makes a check fail, and changes a file under src/`. **Probe:** `bash /forms(\.ts)? (-- )?--drill.*--compare/`
3. No new sentence: `phase-owner.md` already says to read no file whole until it is edited. A fix would be the read hook the open opportunity describes. Confidence: low on the fix. **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 200k weighted tokens per run of seven phases`
4. `scripts/hooks/guard-long-output.mjs`: when a `phase-owner`'s `cat` prints files to the transcript whose sizes add up to over 30,000 characters, add one line of context, once per agent (`firstFire`, as `guard-long-read.mjs` does): Bash will save this output and show 2 KB of it, so split the files over parallel calls or read the ranges you need. It never denies. Confidence: medium. **Tier:** `unattended`. **Probe:** `hook guard-long-output`
5. `scripts/test-doc-reads.ts`: exit 1 when a test failed while recording, and end that line with `run npm test -- FILE before the full verify`. A phase owner then chains the two as `test-doc-reads -- --write FILE… && npm run verify`. Confidence: medium. **Tier:** `deferred: a later retro finds a full verify that failed on a test the recording step had named`. **Probe:** `phase-owner: bash /test-doc-reads -- --write/`
6. `.claude/agents/phase-owner.md`, *Check a cluster scoped*: after "before the cluster's commit", add "except the phase's last cluster when the full `verify` comes next, which takes only its `npm test -- FILE` (`conducting.md#quiet-verification`)". Confidence: medium. **Tier:** `unattended`. **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

1. How does the last cluster get checked before its commit (sketch 6)?
   - (a) By its `npm test -- FILE` alone, then the full verify, as `conducting.md` says now. A failure is fixed in a second commit.
   - (b) By `verify --changed`, as the owners did. Three of the seven phases found a real failure there, before the commit.

   **Recommendation:** (a), medium. The full verify would have found the same failures for about the same minutes, and the passing runs were repeats.

## Ledger watch

OPT-039: not exercised, the one `git worktree add --detach` (P7 call 74) was for a forms drill at the fork, with no round-trip comparison
OPT-051: not exercised, about 128 heredoc calls matched the probe; 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no call flagged as a timeout
OPT-065: helped, 1 fire (P4, 23:27:59) after three one-lookup turns (calls 44 to 46, about 108k); no such chain followed in calls 47 to 54, and call 51's lookup went out beside the full verify
OPT-071: not exercised, P4's single fire had no later chain for a second fire to catch
OPT-082: not exercised, P7 call 19 looked for the committed `test-times.tsv`; no owner met the missing-times message of `test-times`
OPT-094: not exercised, the one `guard-long-read` fire was a nudge to an owner (P7, 00:44:56), and no subagent ran
OPT-101: not exercised, no phase parked; P1 calls 10 and 42 looked up earlier stories' handoffs for an ordinary one
OPT-123: not exercised, no owner past 150k of context was seen making 10 one-search turns in a row; the one chain the hook caught was 3 (P4 calls 44 to 46)
OPT-125: helped, P6 deleted three test files in C10 and then recorded only the changed tests that still exist, by name (call 61); P4's bare `--write` (call 48) followed no deleted test
OPT-130: not exercised, the one `guard-long-read` fire was a nudge to an owner, with no refusal and so no outline
OPT-138: no effect, P6 ran the row check ahead of its tests in one command (call 35), but P3 ran `grammar-rows -- --render --write` with no `--check` before its scoped verify (call 49); that verify passed
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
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
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing

## Sizes

The story was first sized at 4, forecast at 6 by phase 1's map, and ran 7; the user added D12 after phase 5, which became cluster C10. The map was close, so the miss was the writer's. What drove the cost was turning about 250 sites that read letters into lookups by job, across four engines, at about one phase a cluster.

- `forms-vowel-series-codes`: 2 to 3. It does the same to about 220 sites of the seam vowels, and also changes the grammar rows and construction ids. The interior check this story built should list many of the sites, so it needs less than the ratio's 4.
- `forms-composed-members`: left at 3. Its work is a new member kind in the form tables and the readers of members' parts, not a type threaded through the engines.
- `forms-drill-moves-by-parts`: left at 2. It replaces the drill's move rules and some form tables, a different kind of work.
- `forms-drill-at-boundary`: left at 1. It changes when the merge runs the drill, with its test and docs.
- `forms-tree-trade-trial`: left at 1. It is a trial in a scratch worktree.
- `design-search-whole-inventory` and `design-search-letters-and-landing`: left at 2 each. They change one tool, with no engine call path to thread.
- The other open stories do unrelated work.
