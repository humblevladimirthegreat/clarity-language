# Tips from wizard-tools

**Status:** IDEA, 2026-12-23 (retro of `wizard-tools.md`).

One phase, one phase owner (`e7834d80`), no subagents: 54 tool calls, 33 API calls, 1.46M weighted, $4.57, 20 min. The story's effort (`high`) fitted: a feature with its tests, no phase redone, and every `verify` passed the first time.

## Problem

Tokens:

1. **The owner read code bodies wide while mapping**, before its preflight commit (call 32), all by `cat` and `sed -n` in Bash. The reads below cost about 223k of carry, where about 91k would do, so **about 130k weighted avoidable** (high confidence on the cause, medium on the amount, since the needed part is an estimate).
   - **`src/generic-ui/` modules (calls 10 and 11, 44k):** seven modules whole, none edited. `manifest.ts` and `adapter.ts` are what `application.ts` is built on; `stub-server.ts`, `test-apps.ts`, `query.ts`, `values.ts` and `described.ts` needed an outline. About 20k would do.
   - **`src/game/host.ts` (calls 24 and 25, 39k):** lines 153 to 717 and 29 to 60, for five small edits. The outline from call 21 and the functions edited would have cost about 15k.
   - **`src/game/descriptions.test.ts` and `src/generic-ui/mcp.ts` (call 21, 36k):** both whole; the first got a small edit, the second none. About 16k would do.
   - **`context.ts`, `world.ts`, `memory.ts` (call 16, 30k):** only `memory.ts` edited. About 18k would do.
   - **`src/generic-ui/host.ts` (call 26, 26k):** lines 100 to 420, not edited. The `Application` type and the lookup functions would have cost about 6k.
   - **`live.ts`, `gating.ts`, `index.ts`, `quests.ts`, `scene.ts` (call 17, 25k):** none edited. About 6k would do.
   - **`build.ts` and the head of `src/interpret/actions.ts` (call 19, 23k):** 9 lines added to the first, none to the second. About 10k would do.
   - Not counted: `verbs.ts` with `objects.ts` (call 15) and `engine.ts` (call 18), which hold the handlers and the turn the story changed.
   - Also not counted: calls 8, 13 and 14 put several files in one `cat` past the output limit, so the owner printed them again. That added about two turns, under the 50k that counts alone.

Time: no finding. The heavy lock held the run up for 1.6 min. The pack's other 5.2 min, under *shared holds*, is the owner's `verify -- --wait` on its own full `verify`, not a wait on another job.

## Sketch

1. **The ledger's fix for wide reads while mapping still fits**: before the preflight commit, a hook answers a long read of a code file, by Read, `cat` or `sed -n`, with its outline. Every wide read here was in Bash, and several named three to five files in one command, so the hook must take each file of a command. Confidence: high on the cause, low on the fix.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 130k weighted tokens per run`

## Open questions

- **Should that hook deny the read, or let it through with the outline added?** An outline added to a read that still prints saves nothing, and `verbs.ts` was worth reading whole. **Recommendation:** deny once per file, with the outline in the reason, and let a second read of that file through. Confidence: low. A new deny hook is the user's to decide.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire; the matched heredoc calls ran with no hang or timeout
OPT-101: not exercised, no parked handoff; the matched `git log` of `docs/plans/active` (call 28) came before an ordinary preflight handoff
OPT-139: helped, 1 fire, on call 41, which already joined `page-readers -- --write` to the scoped verify with `;` (it passed); call 46 then chained `page-readers`, `lint:fallbacks` and `lint:meta-docs` with `&&`; no later scoped verify ran, since the last clusters went to the full `verify`
OPT-142: helped, 1 fire, on call 37 (`python3 …/tests1.py; timeout 120 npm test …`); the next 3 edit script files (calls 39, 43 and 46) were joined to the command after them with `&&`, though call 43 still ran eslint and the tests after a `;`; no script failed in front of a check
OPT-146: helped, the `test-doc-reads` warning fired once (08:48, on the C1 edits); the owner recorded its changed test files in one `--write` before each group of commits (calls 40 and 46) and committed the record; no `verify -- --since` ran in the phase to test that part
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
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
