# Tips from the run of forms-code-table

**Status:** IDEA, 2026-12-19.

The run used one phase, one session and no subagents: $5.45, 1.95M weighted tokens and 29 min, all on the owner's critical path, with 0.1 min of heavy-lock wait. No new cause reaches 50k weighted tokens or 5 critical-path minutes. The full drill that crashed on `main` (call 17, 5.5 min) and the parser-set drill that replaced it (call 42) both ran in the background while the owner read and edited, so they cost the critical path nothing; the crash is the owner's urgent follow-up. The procedure sections the edit hook printed came to about 6k tokens in context, not the 40k the phase report guessed, since the largest (backlog.md, ~6k tokens at call 36) went over Claude Code's hook-output limit and reached the owner only as a 2KB preview; that misfire is a follow-up. The one-lookup chains after the `lookup-chain` fire (119k) meet OPT-071's trigger and are its `promote` line below, not a separate finding. Cluster growth was 2.5 against `CLUSTER_FACTOR` 3.25 over one span. Effort `high` fitted: the design was settled, and verify passed at its first full run.

## Ledger watch

OPT-011: not exercised, the matches were `$var` and heredoc commands; no Bash call ran to its timeout, and the one file variable (`$sets`, call 74) was guarded by `[ -n "$sets" ]`
OPT-051: helped, 4 diagnose-background fires in P1 (calls 4, 17, 42, 74) each named a process still running on CPU; the owner went on working and read each result later (calls 38, 57, 86) with no rerun; 8 heredoc calls, none timed out; 0 deny-stdin-read fires
OPT-059: not exercised, no `lint meta docs` key failed; the match was a grep for a deleted idea's name (call 81)
OPT-065: no effect, 1 lookup-chain fire in P1 at call 9; the owner's later one-lookup chains still cost 74k (calls 30-33) and 45k (calls 86-88) weighted
OPT-071: promote, after its lookup-chain fire at call 9 the P1 owner's one-lookup chains of three or more turns cost 119k weighted (calls 30-33, 74k; calls 86-88, 45k), over the 50k trigger
OPT-081: not exercised, the crash in the report is the drill's on `main`; no phase ended without a report and none resumed
OPT-083: not exercised, no `mem-guard: stopped` report and no `MEM_GUARD` command
OPT-109: not exercised, size-before-reading did not fire; the P1 owner ran `outline --cluster` at call 13 before its first code read (call 18), and its span's ratio was 2.5
OPT-113: helped, the P1 owner ran `page-readers --write` (call 71) before `verify --changed` (call 73, 2.8 min); the full `verify` (call 85, 218s), after C3's doc edits, passed at its first run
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
OPT-082: not exercised, probe matched nothing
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing

## Sizes

forms-code-table ran 1 phase against `size` 3. Phase 1's map forecast 1 to 2, so the writer missed, not the map. Its cost was threading one code table through the word-code helpers and their callers (`readCode`, `codeMember`, `spellCode`), and no open story does that work. So none was resized:

- `forms-word-drill` (4): left alone. Its work is making every spelling set row-driven in the drill and running the drill in `npm test`, under the `closed.linker` crash this run found. It was cut from the 8-phase `forms-word-grammar`, so its size is not this story's kind of miss.
- `forms-word-shapes` (no size): left alone. It is a generator, and its cost is the differential test against the hand-written grammar.
- `forms-fragment-tags` (2), `forms-fragment-hand-tags` (3) and `forms-fragment-check` (1): left alone. Their work is tagging page fragments and a build check, a hand judgment per fragment that this story did not have.
- Outside the epic: no open story threads one table through engine call paths.
