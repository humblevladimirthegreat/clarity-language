# Tips from the run of drill-respelled-values-memo

**Status:** IDEA, 2026-12-20, the retro of `drill-respelled-values-memo.md` (1 phase, $1.23, 0.4M weighted tokens, 23 owner minutes, no subagents).

## Problem

1. **A stale drill baseline cost a full `--drill --save`** (P1 a00fab89 calls 25-30: the scoped `--compare` failed on `texts` counts that the before-drill already showed, the owner read `--help`, the baseline's log and the `settle-decision` section, then ran the full drill to save, 7.4 min idle between calls 29 and 30, about 30k tokens with the settle read). `src/forms/drill-baseline.json` lagged `main` by one corpus text: 7 sets' `texts` counts were 1 short, and no verdict or `differ` count moved. A change that added the text on `main` did not save the baseline, and `--save` takes only a full drill (`scripts/forms.ts` line 185). With a current baseline the scoped compare (call 25) would have passed and the phase would have ended about 7.5 minutes sooner. This is the third sighting of the cause: sketch 3 of `tips-from_forms-words-spelled-once.md` (7 min, 60k), and the item it put in `docs/backlog/follow-ups.md` (line 19, needs-user, still open).

Below the bar, noted only: the first before-drill (call 11, 127 s) ran beside the start baseline (call 6), so call 12 timed it again (114 s), about 2 min. The phase owner's *Inefficient* line names it.

## Sketch

1. **Keep the drill baseline current, or tell record lag from a regression.** The fix is the open follow-up: run `npm run forms -- --drill --compare` at the merge gate when `src/parse/`, `src/realize/` or `src/forms/` changes. A cheaper shape is under *Open questions*. Confidence medium. **Tier:** opportunity: stale-drill-baseline, about 7.5 critical-path minutes and 30k weighted tokens in a run that meets it.

## Open questions

1. **Which shape stops the stale baseline?** (a) The merge-gate compare from the follow-up, about 9 min on each merge that touches the engines. (b) `--drill --compare` in `scripts/forms.ts` reports a set whose only change is its `texts` count as a lag in the record and does not count it toward exit 1, so a phase whose own sets did not change verdict or `differ` needs no save. This run met only (b)'s case. (c) A cheap test that fails when the corpus's text count per set differs from the baseline's, without a full drill. **Recommendation:** (b), since it costs nothing per merge and covers the case this run and the follow-up's both met, keeping (a) for a broken trade. Confidence medium. Each of them changes what a check accepts, so each one needs the user.

## Ledger watch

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
OPT-051: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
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
OPT-122: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
