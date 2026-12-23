# Tips from design-search-letters-and-landing

**Status:** IDEA, 2026-12-23 (retro of `design-search-letters-and-landing.md`).

One phase, one phase owner (`cd3e46d3`), no subagents: 51 tool calls, 26 API calls, 1.25M weighted, $4.05, 29 min. The story's effort (`high`) fitted.

## Problem

Tokens:

1. **Code read whole, or in long slices, while mapping** (P1, calls 5, 7, 10, 16 to 18, 21 and 22, all `cat`, `sed -n` or `grep` in Bash). The context stood at 187k before the first code edit. These reads carried about 181k weighted; outlines and the declarations the story used would have carried about 70k. **About 110k weighted avoidable** (medium confidence: the carry is measured, the share needed is judged).
   - Call 5 (28k): a grep for nine names over all of `src`, `scripts` and `docs/meta`, printing each line. `grep -l`, or the design-search and retie folders alone, would have done.
   - Calls 7, 21 and 22 (56k): `inventory.ts`, `letter.ts`, `drill.ts`, `forms.ts`, `fixture-design.ts` and parts of others, none of them edited; the owner needed a few signatures.
   - Calls 10, 16 and 17 (68k): most of `scripts/design-search.ts`, `scripts/retie-docs.ts` and `src/forms/map.ts`. The edits to the first and last touched 27 and 9 lines, and `move-decl` made the `retie-docs.ts` move by declaration name.
   - Call 18 (29k): `retie.ts` and `corpus.ts`, not edited, beside `retie-data.ts`, which was.

## Sketch

1. **Another sighting of an open opportunity.** `.claude/agents/phase-owner.md` (*Choosing your work*) already says to read no file whole until it is edited, and a nudge for a near cause (OPT-109) was reverted for no effect, so another sentence or nudge is unlikely to help. The fix the opportunity names is still the one to weigh: before the preflight commit, a hook answers a long read of a code file with its outline. Every read here went through Bash, so a hook on the Read tool alone, such as `scripts/hooks/guard-long-read.mjs`, would have caught none of them. Confidence: high on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 110k weighted tokens per run`

## Open questions

1. Should such a hook spare files the owner is about to edit? Options: (a) answer every long code read before the preflight commit with the outline; (b) spare the files the story's Definition of Done names. **Recommendation:** (a), with a read of a named range of declarations let through, since here three of the wide reads were of files that took small edits (low confidence).

## Ledger watch

OPT-051: not exercised, about 13 heredoc calls by the phase owner, none hung or timed out; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-139: no effect, the warning fired once in C1 (call 36), yet call 46 joined `page-readers -- --write`, the two lints and the scoped verify with `;` and `| tail`; the quick checks passed, and that verify failed on `lint inventory sides` alone (130 s), a check the warning does not name
OPT-142: no effect, the warning fired once, on call 50 (`python3 …/handoff.py; npm run -s handoff-check …`); the script succeeded, so the `;` cost nothing, and no edit script ran after it to show a change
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
OPT-138: not exercised, probe matched nothing
OPT-140: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
