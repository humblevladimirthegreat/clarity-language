# Tips from forms-job-role-letters-words

**Status:** IDEA, 2026-12-22 (retro of `forms-job-role-letters-words.md`)

**Related:** `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md#quiet-verification`, `tmp/scratch/widen-scan.mjs` (in the run's worktree)

The run had three phases, one owner each and no subagents: $17.07, 6.2M weighted tokens, 77 minutes.

## Problem

### Tokens

1. **No tool lists the sites a union's literal flip will break at run time.** The story moved `Pos` and a claim's roles from the role letters to their jobs. The compiler catches only some of the sites, so each phase mapped the rest its own way:
   - **P1** made two trial `tsc` flips (of `Pos`, then of a claim's roles; about 4 minutes, as its report says) and wrote `tmp/scratch/widen-scan.mjs` (call 56 and its runs), a TypeScript-checker scan for role values that flow into string contexts.
   - **P2** loosened that scan (calls 27-29). Its 140 sites were mostly false positives from unions that merely hold a word like `verb`, and the owner read them by hand (calls 30-33, about 100k weighted with their carry). Its two full `npm test` runs (calls 55 and 65) then caught the run-time failures the scan had missed.
   - **P3** had not mapped `src/interpret/view.test.ts`, whose access shapes held the letters, so its full `verify` (call 60) failed on it, and the fix with its recheck took calls 61-67.

   In all, about 150k weighted tokens and about 7 critical-path minutes could have been saved. A committed scan, run once a phase, would have cost about 20k and a minute. The next story of the epic, `forms-job-role-letters-structure`, makes the same flip on the parse tree's fields.

### Time

2. **A scoped `verify --changed` came right before the phase's full `verify`.** In P1 it was calls 99 to 103 (2.3 minutes), and in P2 calls 116 to 119 (3.5 minutes). Only a `test-doc-reads --write` and the commit came between, so the scoped run was a repeat: 5.8 critical-path minutes in all, where 0 was needed. `conducting.md#quiet-verification` already says that a cluster whose next check is the full `verify` takes no `verify --changed` (OPT-113, kept). But the agent file's *Check a cluster scoped* line (`.claude/agents/phase-owner.md`, line 15) gives `verify --changed` as every cluster's check and has no such exception. In P1 the owner also decided to hand off only after the scoped check (call 101: "C3 does not fit, so I hand off").

## Sketch

1. Make the scan a tool: `scripts/literal-flip-sites.ts`, with an `npm run literal-flip-sites -- --type <file>#<Type> --map <from=to,…>` script. It would grow out of `widen-scan.mjs`. It overrides the type and its lookup in memory, as the scratch scan does, and lists each string-context use: templates, `+`, string parameters, indexes into a table not keyed by the new members, `in`, comparisons, and `Object.entries` over a keyed record. It reads tests too. It reports only sites whose value's type is the flipped union, not every union that holds one of its words. Confidence: medium.
   **Tier:** needs-user: a new script.
   **Probe:** `phase-owner: edit tmp/scratch/*scan*` or `phase-owner: report /trial .?tsc.? flip|scan missed/i`
2. Tighten the *Check a cluster scoped* line of `.claude/agents/phase-owner.md` with one clause, refining OPT-113: "…before the cluster's commit, except when the full `verify` is the next check (the phase's last cluster, or the last before a hand-off: decide the hand-off before you check): then its `npm test -- FILE` alone." Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

- Should fix 1 be a new script, or a `--flip` mode on `scripts/lint-form-literals.ts`, which already loads the TypeScript checker over the engine folders? A mode keeps one entry point, but that lint fails on spellings, while this tool lists sites for one change. **Recommendation:** a separate script, low confidence.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; P1's `pkill` and `kill` (calls 7-10) deliberately stopped a baseline started without `--harness`, and no gap between sessions was over 2 min
OPT-051: not exercised, 35 heredoc calls across P1-P3, none ran to its timeout, and no `deny-stdin-read` or `diagnose-background` fires
OPT-065: helped, 6 fires (2 a phase); afterwards most lookup turns held 3-5 commands joined in one call (P1 calls 19-28, P2 calls 41-43), and P3 had no flagged chain after its fires
OPT-071: no effect, P1's second fire came at 13:04, in its first minutes; its later one-lookup chain of `.after` readers (calls 70-72, 41k weighted, at 165k context) got no fire
OPT-074: no effect, P1 sized the respell by trial `tsc` flips, not by a grep of the old letters; `view.test.ts`, which held them, was found late by P3's full `verify` (calls 60-67)
OPT-123: not exercised, the longest one-search run past 150k context was 3 turns at 41k weighted (P1 calls 70-72), far under the trigger's 10 turns and 200k
OPT-024: not exercised, probe matched nothing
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
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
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
