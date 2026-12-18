# Tips from the run of gap-classes-context-variants.md

**Status:** IDEA, 2026-12-18. The retro of a one-phase run (two launches around a park for decision 1): 1.5M weighted tokens, $4.41, 24 min critical path. It found no cause of avoidable cost over 50k weighted tokens or 5 critical-path minutes. The largest were a 4-turn lookup chain (P1 launch 1, calls 27-30, 46k) and 4.5 min of waiting on the heavy lock over 3 runs. It holds only the ledger watch and the sizes.

## Ledger watch

- OPT-011: not exercised, no Bash call ran to its timeout in either P1 launch (63 + 29 calls), and no leftover background task held up an exit
- OPT-051: no effect, 2 `diagnose-background` fires (P1 launch 1 call 3, launch 2 call 5), each on the baseline `verify --baseline`, which ran on purpose while the owner kept working; no heredoc call ran to a timeout, and 0 `deny-stdin-read` fires
- OPT-065: no effect, 2 `lookup-chain` fires (P1 launch 1 at call ~6, launch 2 at call ~23); later lookups were mostly batched in one command, but chains still followed: launch 1 calls 27-30 (4 turns, 46k), launch 2 calls 24-26 (3 turns, ~28k)
- OPT-071: no effect, its trigger was not met: the longest one-lookup chain after a `lookup-chain` fire cost 46k weighted (P1 launch 1 calls 27-30), under 50k
- OPT-109: no effect, 1 `size-before-reading` fire (P1 launch 1 at call ~10); the owner made about 14 more code reads (calls 16-30: kinds.ts, corpus.ts, self-answer.ts at 200 lines, trip-cache.ts at 126 lines) before `outline --cluster` at call 31, and kept every cluster itself with no leaves
- OPT-113: not exercised, no `verify --changed` ran; the probe matched only the handoff text and a commit message (P1 ran `verify --since main` once, then the full `verify` after the park)
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-106: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing

## Sizes

- `gap-classes-realizer-writers` (size 3, ratio 1): left alone. Its work is different. It threads one set of writers through the frame realizers and makes nested content realize across engine call paths, while this story grew the variant corpus and its ratchet and report. Phase 1's forecast of 1 held because this story was small, and that tells nothing about the other story.
- Every open story outside the epic: left alone, since none does this story's work (context variants in the round-trip corpus).
