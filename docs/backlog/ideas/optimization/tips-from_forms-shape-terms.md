# Tips from the run of forms-shape-terms

**Status:** IDEA, 2026-12-19

**Related:** `scripts/forms.ts`, `src/forms/tables.ts`

The run: 1 phase, 2.17M weighted tokens, $6.05, 28 min, and the owner's own minutes were the whole critical path. It ran no subagents and waited 0 minutes on the heavy lock. Its two gaps over 2 minutes were both foreground verifies. The first was the phase's one full `verify` (3.7 min). The second was a `verify --since main` after the fallback fix (2.8 min), which cost about 26k and under 3 minutes, below the threshold. Context grew from 23k to 238k over 97 calls, and the cluster ratio was 2.31 against `CLUSTER_FACTOR` 3.25.

## Problem

Token findings:

1. **Spell lists mapped against the sets in four one-off scripts.** To settle which set each `wordShape` spell list names (95 lists), the owner (a866972f) wrote four scratch scripts over the rows and the form tables, one per question. They were `dump-shapes.ts` (call 16), `spell-sets.ts` (call 23, 3k result), `pairs.ts` (call 37, 2k) and `tables.ts` (call 38, 2k). Calls 23, 37 and 38 cost 21k, 31k and 29k at contexts of 82k to 134k. Calls 37 and 38 asked what call 23's script could have printed in the same run, which would have made them about 60k weighted tokens cheaper. The phase report names this under *Inefficient*. No tool answers "which set or form table spells each of these strings". `npm run forms` drills, maps and tags fragments, and `grammar-sets` only writes and checks the generated files. Each story of `forms-from-rows.md` that ties spellings to sets would write such a script again.

## Sketch

1. Add a lookup mode to `npm run forms` (`scripts/forms.ts`), for example `--sets-of <spelling…>` or `--sets-of --rows`. For each spelling, or each spell list of a row's `wordShape`, it prints the sets and form tables whose members spell it, with each member's job. One line per spelling goes to stdout, and the full listing goes to a log. Only once a second story's run writes the same kind of script. Confidence: medium. One run's 60k barely clears the bar, and the epic may have few such stories left.
   **Tier:** deferred: a later retro finds a phase owner or worker writing a scratch script over `FORM_TABLES` or `formsByJob` to map spellings to sets
   **Probe:** `bash /tmp\/scratch\/[\s\S]*(FORM_TABLES|formsByJob)/`

## Open questions

- Should the lookup take loose spellings, or read the rows' `wordShape` spell lists itself? **Recommendation:** both, loose spellings as arguments and `--rows` for every row's lists, since this run asked both questions. Low confidence.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched heredoc scripts and one guarded `$f` (call 41), and the report (call 96) was followed only by the hand-back (call 97)
OPT-051: not exercised, 20 heredoc Bash calls in P1 (a866972f), none ran to its timeout, and no `deny-stdin-read` or `diagnose-background` fire
OPT-065: helped, one `lookup-chain` fire (15:56, around call 17); later lookups came as chained commands of 2 to 5 greps or slices per call (calls 24-41), with parallel pairs at calls 47-48 and 66-67
OPT-071: no effect, after the fire no run of three or more one-lookup turns; the longest was calls 59-60, two single `sed` slices, about 40k, under the 50k trigger
OPT-109: no effect, `size-before-reading` fired at 15:57 and the owner made about 8 more code slices (calls 24-32) before `outline --cluster` at calls 34-35; no leaves (one cluster of 54 calls, ratio 2.3)
OPT-114: not exercised, no subagent ran and no `sed -i` or `perl -i` ran; the match was the owner's python3 edit of `check.ts` (call 58)
OPT-116: helped, `conducting own-phase` ran alone (call 2), and its saved print was read in one Read with `limit 180` (call 4) after one `wc -l` (5k), with no refused Read or rerun
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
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
