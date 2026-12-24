# Tips from argument-page

**Status:** IDEA, 2026-12-24 (retro of `argument-page.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md)

One phase, one phase owner (`46d50940`), no subagents: 54 tool calls, 36 API calls, 1.72M weighted, $5.44, 30 min, no wait on the heavy lock. The story's effort (`high`) fitted: a feature with its tests, over a settled design.

## Problem

Tokens:

1. **The owner read code and pages wider than their use before its first code edit** (P1, calls 8 and 11 to 14; cause key `owner-reads-code-whole-while-mapping`): **about 65k weighted avoidable** (medium confidence on the cause, low on the amount).
   - Those five calls carried about 156k. About 100k of that was for files the story never edited, or edited in a few lines: `GlossViewer.vue` and `inspect.md` whole as models (call 11, 29k), `Layout.vue` and two composables (call 12), the first 130 lines and the template of `EnglishHelper.vue` (call 13), `conversation.ts`, `same.ts` and `sides.ts` whole (call 14), `exchange.ts` and `lists.ts` (call 8).
   - Outlines, the props of the two components and the named declarations would have cost about 35k.
   - All were `cat` or `sed -n` in Bash, three to seven files a call. The reads of `build.ts`, `MindMap.vue`, `MindMapOutline.vue` and `MindMapNode.vue` are not counted, since the story changed each of them in many places.

## Sketch

1. **Answer a long code read before the preflight commit with the file's outline.** The open opportunity's fix holds: a read hook that takes each file of a Bash command. This run adds that it should cover `.vue` files, where the useful outline is the props, the emits and the names the script declares. Confidence: low on the shape.
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 65k weighted tokens per run`

## Open questions

None beyond those the opportunity already holds.

## Ledger watch

OPT-051: not exercised, 19 matched heredoc calls, no `deny-stdin-read` or `diagnose-background` fire, none ran to its timeout
OPT-101: not exercised, the preflight did not park; the matched `git log` over `docs/plans/active/` (call 16) looked for a handoff to copy for an ordinary one, and `handoff-check` failed on no id range
OPT-136: helped, the `site-probe` warning came at the first component edit (call 42); the owner started both servers through `node`, stopped the dev server, and started the preview after its build; two browser walks (calls 44 and 51), no rerun for a fault in the probe or its servers
OPT-137: not exercised, trigger not met: no browser probe was rerun for a probe or server fault
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-153: not exercised, no foreign-word fence was written; the one `lint md balance` finding was the new `<ArgumentMap>` tag missing from the lint's list
OPT-154: helped, `--changed --lints` ran first on both clusters and caught findings in 2 lint jobs each time (call 33, 69 s; call 47, 27 s); each full scoped check then passed at once (call 40, 93 s; call 49, 94 s)
OPT-161: not exercised, trigger not met: the recording step named a failing test (call 33), fixed before the full `verify`, which failed only on `eslint`
OPT-175: not exercised, no row id was removed or renamed and no file was added under `src/grammar/`
OPT-181: helped, `docs/plans/active/` was missing at the start (call 3); `mkdir -p` opened the command that wrote the handoff (call 24), which was written once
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
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
