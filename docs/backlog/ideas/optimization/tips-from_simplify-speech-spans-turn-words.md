# Tips from simplify-speech-spans-turn-words

**Status:** IDEA, 2026-12-12. Written by the retro of `simplify-speech-spans-turn-words.md`. `npm run run-queue` ran it in two phases (03:29 to 04:08 UTC, $6.41, 2.2M weighted tokens): P1 $4.34 and 24 min (owner alone), P2 $2.07 and 13 min (owner 8 min, style-editor 5 min).

**Related:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`, [optimization ledger](../../../meta/optimization-ledger.md)

## Problem

1. **P1 learned C1's page checks from four scoped verifies, because its grammar-page edits never reached the edit-time warnings** (about 90k weighted tokens and 4 critical-path minutes avoidable). These are P1 owner calls 44 to 51: 149k weighted tokens and 5.5 minutes of `verify --changed` (72 s, 103 s, 76 s and 76 s), all on the critical path. Each run found one more class of error:
   - call 44: a missing cheat-sheet row, a stale read-by block, and *no verdict on a judged page*. This run had committed first, so it checked 0 pages.
   - call 46: two `learning-order` hits (`welazem yemem.`, `!!yael.`, forms taught later on the page). Calls 47 to 50 moved the `#insisting` table to the end of the page.
   - call 50: a rejection id (`turnWordModifier`) in an agent summary.

   The owner made every edit to `docs/grammar/` through Bash: `sed -i`, and node scripts written by heredoc in `tmp/scratch/`. It never used Edit or Write. `callOf` in `scripts/hooks/procedure-at-edit.mjs` reads only the `npm run` names of a Bash call, never the paths it writes. So the `grammar-markdown` warning never fired for P1. That warning carries OPT-020's step: run `grammar-rows --prose` before the scoped verify. No warning names the quick per-page checks either: `npm run -s lint:ageben -- <page>` (2.5 s, which prints learning-order hits) and `npm run -s lint:agent-summaries` (4.6 s). With those checks run before the commit, C1 needed one scoped verify: about 60k and 1.5 minutes.

## Sketch

1. **Let a Bash call that writes a path get that path's edit-time warnings.** In `scripts/hooks/procedure-at-edit.mjs` `callOf`, a Bash call whose command writes files would also return as `edits` each repo-relative path the command names under `docs/`, `src/`, `data/` or `scripts/`. A command writes when it contains `sed -i`, `perl -i`, `writeFileSync`, `open(…, 'w')`, or a `>` / `tee` redirect into the repo. Its `root` comes from the cwd, as it does for a run. The tagged sections and `WARNINGS` then reach a scripted edit once per session, as they reach an Edit. `scripts/hooks/procedure-at-edit.test.ts` tests it with P1's call 40 (`sed -i -E 's#more-turn-words…' docs/grammar/cheat-sheets/talking.md …`) and call 60 (a heredoc'd `tmp/scratch/c2.mjs` that edits `docs/grammar/beginner/firm-soft.md`). Confidence: **medium**.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /sed -i[^|]*docs\/grammar\/|writeFileSync[\s\S]*docs\/grammar\//` or `worker: bash /sed -i[^|]*docs\/grammar\/|writeFileSync[\s\S]*docs\/grammar\//`
2. **Name the per-page checks in the `grammar-markdown` warning** (same file). Add one sentence: "Before the scoped verify, and before you commit (a scoped verify checks only uncommitted pages), run `npm run -s lint:ageben -- <pages>` (seconds; it prints learning-order hits, which are forms used before the page teaches them) and, when you touched an agent summary, `npm run -s lint:agent-summaries`." Confidence: **medium**.
   **Tier:** unattended
   **Probe:** `report /learning.order|agent summar/i`

## Open questions

1. **How wide should sketch 1's write detection be?** One option is the narrow list above. The other counts every path a Bash command names, which also catches reads (`sed -n`, `grep`) and would hand out warnings early. **Recommendation:** the narrow list. A read-only command gets nothing from an edit-time warning, and a once-per-session warning spent on a read is gone by the time the edit comes. Confidence: **medium**.

## Ledger watch

The pack's triage and *Hook fires* read only the main checkout's `tmp/state/`, so they found no session and no fire for this queue run (follow-ups from the retros of `interactive-claims.md` and `simplify-hooks-relations-landmarks.md`). The run worktree's `tmp/state/hook-fires.jsonl` logs 25 fires for its sessions. The lines below whose verdict differs from the triage's come from that log and from the transcripts.

OPT-026: not exercised, a queue run has no runner session
OPT-076: helped, the gate after P1's HANDOFF reused the owner's full verify (`the full npm test is skipped`, 32 s against 2 to 8 min before); P2's one test failure (`backlog-store-backup.test.ts`, ENOENT in /tmp, 6/6 alone) is a flake the skipped run would not have caught
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: helped, `diagnose-background` fired once at P1's start (03:30:04) with no `ps` or poll after it; 0 `deny-stdin-read` fires and no hang over P1's 14 heredoc calls and P2's 2
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: no verdict, mean ratio 6.14 over 5 spans in 2 phases (P1 C1 4.8, C2 5.3, C5 4.0; P2 C4 7.3, C6 9.3) against 2.5, no span under half or over twice the mean; with this run the ledger's runs hold 11 phases, span-weighted mean about 5.3, which supports the raise to 3.75 already proposed in `tips-from_simplify-joins-grammar-changes.md` #2
OPT-065: no effect, `lookup-chain` fired in P1 at 03:30:54 (after the calls 9 to 11 chain) and P1 then made two more flagged chains (calls 29 to 31, 42k; 57 to 59, 44k); P2's fire (03:55:02) was followed by no flagged chain
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, no interactive session in this queue run
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-071: promote, P1's one-lookup chains after its 03:30:54 `lookup-chain` fire cost 86k weighted (calls 29 to 31, 57 to 59), over the 50k trigger
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
