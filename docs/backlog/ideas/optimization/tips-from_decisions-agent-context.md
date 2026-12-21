# Tips from decisions-agent-context

**Status:** IDEA, 2026-12-21, retro of `decisions-agent-context.md` (one phase, 15 min, 1.0M weighted, $2.87).

## Problem

1. **The meta-docs content lint's fix line does not name the allowlist a changed threshold lives in.** P1's owner moved the worker context threshold from 300k to 200k tokens in `scripts/agent-rules.json`; the scoped verify (call 53) failed the `history` rule (token count) on the new value. The group's fix line says only "delete or reword the sentence", so the owner tried rewording first (call 55: backticks round the span), undid it (call 57) and only then found `CONTENT_ALLOW` in `scripts/lib/meta-docs-content.ts` and the allowlist test in `scripts/lib/meta-docs-content.test.ts` that quotes the old span, by grepping `tmp/logs/verify-last.log` and slicing both files (calls 54, 56, 58 to 61), then ran a third scoped test round (call 62). Calls 53 to 62 cost about 155k weighted tokens and three check rounds; with a fix line naming the entry and its test, it would have been one failed verify and one edit of both, about 45k. Avoidable: about 110k weighted tokens. (Not on the critical path beyond a minute or two: the scoped checks were short.)

## Sketch

1. In `scripts/lint-meta-docs.ts`, give the `content` entry of `FIX_LINES` a second clause: when the span is a threshold or timeout a rule states and the change moved its value, change its `CONTENT_ALLOW` entry in `scripts/lib/meta-docs-content.ts` (and the allowlist test in `meta-docs-content.test.ts` that quotes it) rather than rewording the sentence. Its test is the existing one over `FIX_LINES`, if any, updated to the new text. Confidence: medium.
   **Tier:** needs-user: it changes a lint's printed fix line, which is not on the *Unattended* list of kinds, and touches how an allowlist is meant to grow (`conducting.md`'s *Weaker checks* class names adding to an allowlist).
   **Probe:** `edit scripts/lib/meta-docs-content.ts` or `report /token-count lint/i`

## Open questions

1. Should the hint live in the fix line, or should the finding itself say so when its span differs from an existing `CONTENT_ALLOW` entry of the same rule and file only by its number (for example "(token count; `CONTENT_ALLOW` holds 300k tokens for this file)")? The second is narrower and fires only on a moved value, so it never invites a new allowlist entry for a real history marker. **Recommendation:** the per-finding note, medium confidence; the fix line is the cheaper fallback.

## Ledger watch

OPT-051: not exercised, the one heredoc (P1 owner call 74, a report written with `cat > … <<'EOF'`) ran at once; no `deny-stdin-read` or `diagnose-background` fire
OPT-065: helped, one `lookup-chain` fire in P1's owner (about call 14); its later lookups came as compound commands of two or three lookups each (calls 36 to 39), no one-lookup chain of more than 3 turns
OPT-071: no effect, after the one fire a 3-turn one-lookup chain (P1 owner calls 59 to 61, about 43k weighted) went un-nudged; the story edited this hook during the run, so its trial starts with the next run
OPT-118: helped, P1's owner edited `context-threshold.test.ts` (4 edits) and `count-calls.test.ts` (5) with made-up fixture ids (`x-p2-a`); no scoped verify failed cite-backlog or `epic-folders.test.ts`, and its `sed -i` touched only `scripts/agent-rules.json`, a source file
OPT-122: helped, the `lookup-chain` fire came after P1's opening (about call 14, not call 3), on a real chain of one-search turns (calls 13 to 15)
OPT-123: not exercised, P1's owner peaked at 141k context, under 150k
OPT-011: not exercised, probe matched nothing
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
