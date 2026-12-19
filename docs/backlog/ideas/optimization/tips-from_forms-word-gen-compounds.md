# Tips from forms-word-gen-compounds

**Status:** IDEA, 2026-12-19. Retro of the one-phase run of `forms-word-gen-compounds.md` (2.79M weighted, 31 min, $7.94). No finding reached 50k avoidable weighted tokens or 5 critical-path minutes. The work map's reads (about 45k of results, owner-only, cluster ratio 1.01) fed the edits of the one phase that did all the work. The two extra generator rounds (calls 103-110) were test-driven fixes to new code. The 3.4 min gap was the full verify itself (200 s). The one lookup chain over 50k is OPT-071's trigger, below.

## Ledger watch

OPT-011: not exercised, the probe matched a literal `peg$` in a grep and a heredoc template string; no Bash call ran to its timeout
OPT-051: not exercised, 3 heredocs (calls 37, 85, 131) ran clean, no deny-stdin-read or diagnose-background fire
OPT-065: helped, lookup-chain fired once after chain 14-17 (32k); the owner's next lookups came in parallel batches (calls 18-20, 22-24, 30-31, 34-35)
OPT-071: promote, after the fire, phase owner P1 ran a four-turn one-lookup chain at 255-257k context (calls 111-114: grep, Read, grep, Read of `check.test.ts`) costing about 111k weighted, over the 50k trigger
OPT-109: not exercised, size-before-reading did not fire; the owner ran `outline --cluster` at call 29 after about 15k of body reads (calls 18-24)
OPT-116: helped, `conducting own-phase` ran alone (call 2), and its saved print was read once with a `limit` (call 4) after one `wc -l`, with no refused Read or rerun
OPT-118: not exercised, the test edits (`lint-form-literals.test.ts`, `check.test.ts`) named no epic or story, did no rename, and verify passed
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
OPT-114: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing

## Sizes

- `forms-number-shapes`: 4 to 3. It is the same kind of work: shape rows become the generated word grammar, checked by a differential test. This story built the generator from scratch and still ran in one phase at size 3. The number body adds glyph tables, three named functions and the overlap check, so 3 and not the ratio's 2.
- `forms-word-gen-words`: left at 2. It is the same series, but it must add the five constructs the generator refuses, plus `of` checks for six functions (the follow-up item lists them), across 21 rules and the probes. This run filled one context to 277k after five context-threshold nudges, so the extra work makes one phase too tight.
- `forms-fragment-check`, `forms-fragment-hand-tags`: left alone. The work differs: they tag fragments on pages and do not generate grammar.
- No open story outside the epic does this kind of work.
