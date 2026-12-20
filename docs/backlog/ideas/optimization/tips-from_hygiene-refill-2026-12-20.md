# Tips from hygiene-refill-2026-12-20

**Status:** IDEA, 2026-12-20.

## Problem

1. **The whole backlog tree read to find one epic's open stories.** At P1 call 11 the phase owner ran `npm run -s backlog -- graph 2>&1 | head -80` next to two greps: about 8k tokens of result, mostly other epics and done stories, carried for the 50 calls after it (53k weighted). Call 12 ran `graph` again with `grep -vE '\bdone\b'` to get what it needed (1k of result, in a 36k turn). The run cost about 60k weighted where `npm run -s backlog -- graph --epic hygiene` (a flag that exists, which `auditor.md` already uses) would have given the epic's stories in about 1k of result and one call. The refill page tells the owner to skip work that is "already an open story of the epic" and does not say how to list them.

The run had no time finding: its one gap over 2 minutes was the first `verify --since main` (call 54). The verify run again for the dead link (calls 55 to 58) cost about 56k weighted and under 2 minutes, but most of that was the fix the link needed, not waste.

## Sketch

1. In `docs/meta/procedures/standing-epics.md#refill`, in the paragraph that starts "The refill's work finds the epic's work", add one clause: find the epic's open stories with `npm run -s backlog -- graph --epic <epic>`, not with the whole tree. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /backlog -- graph(?! --epic)/`

## Ledger watch

OPT-011: not exercised, no Bash call in P1 ran to its timeout and nothing was left running in the background
OPT-051: harm, deny-stdin-read fired at P1 call 48 on `grep -c '^-__' $o` while the same command had set `o=` before it, so the grep would not have read stdin; the rerun (call 49) cost 25k weighted
OPT-065: helped, lookup-chain fired after P1 call 10, and call 11 put three lookups in one command
OPT-071: promote, after the fire at P1 call 10 a three-turn one-lookup chain (calls 20 to 22) cost 53k weighted, over the 50k trigger
OPT-122: helped, lookup-chain fired after P1 call 10, past the owner's opening (calls 1 to 9) and not at call 3
OPT-123: not exercised, past 150k context (P1 calls 49 to 61) the owner made only two one-search lookup turns in a row (calls 55 and 56)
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
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
