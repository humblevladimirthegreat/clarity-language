# Tips from argument-told-claims

**Status:** IDEA, 2026-12-23 (retro of `argument-told-claims.md`).
**Related:** `scripts/hooks/guard-long-output.mjs`, `.claude/agents/phase-owner.md`

One phase, its owner alone (`ba60eb08`): 1.78M weighted, $5.54, 24 min. First estimate 1 phase. Context ended at 297k of 300k.

## Problem

1. **The phase owner read code and grammar pages wider than its use while mapping: about 75k weighted tokens avoidable** (medium confidence). These reads carried about 145k, where outlines, the named declarations and the sections' prose would have cost about 70k. All came before the preflight commit (call 56), and were carried to the end of the phase.
   - **Code, about 65k of carry, about 40k avoidable.** `sed -n` slices of files it never edited, several to a command: calls 24, 36, 37, 40, 45, 48 and 49, over `translate-speech-acts.ts`, `translate-next-sentence.ts`, `translate-sake.ts`, `pack.ts`, `store.ts`, `boundaries.ts` and others.
   - **Grammar pages, about 80k of carry, about 35k avoidable.** Sections with their generated row blocks, or a whole page's summaries: `stand-in-roles.md` lines 32-264 (call 13, 24k), `ought-for-a-sake.md` (16, 11k), `word-reach.md` (18, 18k; 28, 10k) and `dependents.md` (31, 17k, with the row lines filtered out by a hand-written `awk`). In call 13, about 6.4k of the 16k characters were comments, mostly row blocks. `outline -- --prose` prints the prose of that range's two sections in about 5.9k characters, and the owner never ran it.

No time finding: the long gaps were the baseline, the scoped checks, `engine-diff` and the full `verify`, each run once for its purpose, with no wait on the heavy lock.

## Sketch

1. **The wide reads as a whole** (confidence: medium on the cause, low on a fix). The open opportunity already holds the fix's shape, a read hook that answers a long code read before the preflight commit with the file's outline. This run adds that most of the slices were in commands that named two to five files.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens`
2. **Name `outline -- --prose` at the first wide grammar read** (confidence: medium). In `scripts/hooks/guard-long-output.mjs`, beside the *Saved output* nudge, add one line of context, once per `phase-owner`, on an unfiltered `cat` or `sed -n 'A,Bp'` of 80 lines or more of a page under `docs/grammar/`: *To learn what a section says, `npm run -s outline -- --prose PAGE#ID` prints it without its row block, tables or example lines; read the file's own lines for those, or to edit it.* It never denies. Add a test with call 13's command, `sed -n '32,264p' docs/grammar/advanced/stand-in-roles.md`. It would not have saved call 13 itself, only the reads after it.
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /sed -n '?\d+,\d+p[^|]*docs\/grammar\//` or `phase-owner: bash /outline -- --prose/`

## Open questions

1. **Should the nudge be a sentence in `phase-owner.md` instead?** (a) The hook: only owners that read a grammar page this way pay for it, but it comes after the first read. (b) A clause in *Choosing your work*: it comes before the first read, but every owner carries it. **Recommendation:** (a) (confidence: medium), since a hook is the earlier carrier.

## Ledger watch

OPT-051: not exercised, about 20 heredoc Bash calls by the phase owner, no `deny-stdin-read` or `diagnose-background` fire, and no call ran to its timeout
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for 0.0 min
OPT-154: no effect, the change edited docs but the owner never ran `--changed --lints`; both scoped checks (calls 75 and 80, 86 s and 31 s) passed first time
OPT-161: not exercised, trigger not met: the recording step (call 74) named no failing test, and the one full `verify` passed (231 s)
OPT-168: not exercised, `outline --cluster` (call 53) printed 3 open follow-ups (lines 15, 39 and 49 of `follow-ups.md`), none of which the change settled; the owner neither widened the story for them nor met an item after the full `verify`
OPT-175: not exercised, the matched grep (call 6) mapped callers and page links; no row id was removed or renamed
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
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-156: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
