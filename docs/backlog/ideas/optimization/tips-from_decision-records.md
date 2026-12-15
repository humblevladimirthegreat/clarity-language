# Tips from the run of decision-records

**Status:** IDEA, 2026-12-15. Retro of `decision-records.md` (epic `decisions.md`), run by `npm run run-queue` in two phases: $17.42, 6.0M weighted tokens, 41 min.

## Problem

1. **A leaf read a saved researcher answer whole.** Phase 2's C4 migration leaf (`a95b7d0b`), call 3, read `~/.claude/projects/…/0d4c49fc…/tool-results/baula8ky4.txt` with no limit. That file is the researcher's 41k-char, 196-line final answer, which ran far past the 250-word summary that `researcher.md` allows. The leaf carried it through 86 more calls, about 123k weighted. Its brief already named the trimmed inputs (`history/report.md`, `decisions.tsv`, the per-item files), which cost the leaf about 3k at call 2. Reading those inputs, plus a sliced look at the saved answer, would have cost about 10k. `guard-long-read.mjs` did not stop the read because it guards only Markdown under `docs/`.
2. **The C4 leaf mapped again what the researcher and the owner had already mapped.** C4 ran 89 API calls and peaked at 187k context. Most of the 337k carry in *Shared reads* is its re-reads of files the owner or the researcher (`afd590b3`) had already read. Those re-reads are about 240k carry: `simplify-joins.md` 82k, `grammar-rulings.md` 54k, its share of `backlog-decisions.ts` about 40k, `follow-ups.md`, `trait-tables.md`, `backlog-data.test.ts` and four smaller files. It also ran repeat citation searches (`git grep` for `[Dd]ecisions? [0-9]` and `#decisions` at calls 32-33, 39-40, 65-67, 74 and 79). The brief handed over the survey folder but no edit list (file, line, old form → new form), so the leaf re-derived the list. Avoidable: about 150k weighted. Time: C4 took 12 of P2's 15 critical-path minutes, and the owner sat idle for 11.3 min waiting on it. A leaf given an edit list would have finished about 5 min sooner.
3. **A worker's one-lookup chains.** In C4, calls 65-67 (3 turns, 45k) and calls 79-82 (4 turns, 66k) each made one small lookup per turn, at 150-170k context. The lookups did not depend on each other. Batched into one turn each, they would have cost about 30k, so about 80k was avoidable. The `lookup-chain` nudge fires only in main sessions (`chainDue` in `scripts/hooks/context-threshold.mjs`), so no worker gets it. Phase 1's owner also had a 66k chain at calls 23-28 *after* its own `lookup-chain` fire. That chain is the trigger of OPT-071 (see *Ledger watch*), not a separate finding here.

No time finding beyond 2. Phase 1's second scoped verify (calls 50 and 57) followed real fixes. The heavy lock never waited (0.0 min over 4 runs), and the 2.2 min gap in P2 had the researcher and C5 running.

## Sketch

1. **Widen `guard-long-read.mjs` to saved tool outputs.** In a subagent, refuse a Read with no `limit` of a file under a `tool-results/` folder of `~/.claude/projects/` that has more than `LIMIT` lines. The message names `grep -n` or a sliced Read, and says the brief's own inputs come first. The file to change is `scripts/hooks/guard-long-read.mjs` (a second test in `guarded` or `refusal`), with a test in `guard-long-read.test.ts` that uses the exact `file_path` from C4's call 3, on a 196-line fixture. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `hook guard-long-read`
2. **Hand a leaf the researcher's edit list, not its survey.** When a researcher's findings feed an editing leaf, the owner asks the researcher for an edit list in a file (path, line, old form → new form) and briefs the leaf with that file. The leaf then reads only the ranges it edits. `conducting.md#run-leaf` already says a prompt carries "the facts it needs from the owner's context". This would tighten that sentence for researcher output. Confidence: low. One run shows it, and part of C4's re-reading was the verbatim check its brief required.
   **Tier:** `opportunity: leaf-redoes-researcher-survey, about 150k weighted tokens and 5 critical-path minutes per run where a researcher feeds an editing leaf`
3. **Give workers the lookup-chain nudge.** Let `chainDue` fire once per worker transcript as well as per main session, keyed by agent id. The file to change is `scripts/hooks/context-threshold.mjs`. OPT-065 is `regressed`, so a wider reach for the same nudge waits on the user's call on that entry. Confidence: medium.
   **Tier:** `opportunity: worker-lookup-chains, about 80k weighted tokens per run`

## Open questions

1. Should the guard in sketch 1 also cover `cat` and `sed` of a saved output (`guard-long-output.mjs`)? C4 used Read, and no Bash read of a saved output showed in this run. **Recommendation:** Read only, for now (medium).

## Ledger watch

OPT-011: not exercised, the probe matched heredocs only; no Bash call ran to its timeout
OPT-051: helped, 3 diagnose-background fires on owners' verify runs moved to the background (P1 baseline, P2 verify); no timeout, rerun or kill followed
OPT-059: no effect, P1's scoped verify failed meta-docs key `cite-backlog` beside an epic-folders test; the owner reran the whole scoped verify (call 57, 18k), not the printed `lint:meta-docs` line (the test failure needed that rerun anyway)
OPT-060: not exercised, no follow-ups refill; P2 read `follow-ups.md` twice for a C4 item
OPT-064: no verdict, mean ratio 5.42 over 3 spans in 2 phases (C1 3.1, C2+C3 2.4, C5 10.7; C4 read no file) against 2.5
OPT-065: no effect, P1 fired, then ran a one-lookup chain of 66k (calls 23-28); P2 fired at its 26k chain (calls 16-18) and ran none after
OPT-071: promote, P1's one-lookup chain of 66k (calls 23-28) came after its lookup-chain fire
OPT-085: not exercised, at most two workers ran at once (C2 with C3, C5 with C4); no nudge fired
OPT-092: not exercised, every `verify --changed` ran on edited files, with no clean-tree FAIL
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
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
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
