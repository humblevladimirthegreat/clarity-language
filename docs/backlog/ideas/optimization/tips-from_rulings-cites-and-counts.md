# Tips from the run of rulings-cites-and-counts

**Status:** IDEA, 2026-12-22

One phase, no subagents: $3.51, 1.13M weighted tokens, 32 minutes, all of it on the critical path. One cause reaches the threshold.

## Problem

1. **A foreign-word fence respelled until the page checks took it** (P1, calls 36-39 of `d9958296`): about 65k weighted tokens and 5 minutes avoidable, of 113k and 9.4 minutes.
   - The first draft (calls 33 and 34) wrote `d<code>` in backticks. The owner took the page lint's errors to mean that it reads `<code>` as an HTML tag.
   - Call 36 changed the word to *count*, and also turned the practice answer from the correct `<code>…&lt;…&gt;…</code>` into backticks with a raw `<count>`.
   - `lint:ageben` passed that answer, so the owner started the scoped verify (call 38). After 275 s it failed on one job, `lint md balance`: Vue reads `<count>` in inline backticks as a tag. Call 39 escaped the line and ran the scoped verify again (139 s).
   - It should have cost one round of page checks and one scoped verify, about 45k and 4 minutes. The `grammar-markdown` warning names neither the escape nor the check that failed. `docs/meta/grammar-docs.md#markdown-hygiene` has the escape. `node scripts/lint-md-balance.mjs` checks every page in about 3 s, but it has no `npm run` name, so the owner's `npm run -s lint:md-balance` in call 39 checked nothing.

Below the threshold, so no sketch: the shell loop over `find.mjs` that passed its 120 s timeout (call 18, about 2 minutes; the `ageben-forms` warning and `read-ageben.md` already forbid it), and the wide greps and page dumps (calls 5, 26 and 43, by estimate under 50k avoidable).

## Sketch

1. **Name the escape and the fast check in the `grammar-markdown` warning** (`WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, with its test). Add, in about two sentences: outside a fenced block, write a foreign-word fence as `<code>d&lt;kimchi&gt;</code>`, never with a raw `<` in backticks, and pick no HTML tag name (such as `code`) as the example word; run `node scripts/lint-md-balance.mjs` (about 3 s) beside `lint:ageben` before the scoped verify. Confidence: high.
   - **Tier:** `unattended`
   - **Probe:** `bash /&lt;|lint-md-balance/`

## Open questions

1. Should `lint-md-balance.mjs` also get an `npm run lint:md-balance` name, like the other page checks?
   - (a) No: the warning gives the `node` command.
   - (b) Yes: one line in `package.json`, and the warning names it.

   **Recommendation (medium):** (a). It is enough for the cause found here, and the edit-time hook already notes a missing script name.

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire, on the `find.mjs` loop of call 18 at its 120 s timeout; the owner started no second copy and did not poll, read the output once (call 24) and put its next queries in one `--batch` (call 25); 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-060: not exercised, no follow-ups refill; the probe matched a read of 11 lines of `follow-ups.md` (call 53)
OPT-120: not exercised, no runner test file ran; the probe matched the `diagnose-background` fire on a `find.mjs` loop
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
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
