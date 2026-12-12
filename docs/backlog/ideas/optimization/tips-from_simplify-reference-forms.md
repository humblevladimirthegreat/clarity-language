# Tips from the simplify-reference-forms run

**Status:** IDEA, 2026-12-11. Written by the retro after the `npm run run-queue` run of `simplify-reference-forms.md`: two phases, 2026-12-11, P1 21 min and P2 23 min, a rebase of 1 min between them, about 2.9M weighted tokens, $8.53.
**Related:** [context-threshold.mjs](../../../../scripts/hooks/context-threshold.mjs), [count-calls.mjs](../../../../scripts/hooks/count-calls.mjs), [settings.json](../../../../.claude/settings.json), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

## Problem

P1's owner mapped the story, kept C1 and sent C2 and C3 to two worker leaves. P2 did C4, the review item and the style tail, and landed the story. Two causes pass the bar. The 24.6-minute hold between P1 and the rebase is not one of them: the queue held the story off its slot until `simplify-hooks-relations-readings` merged, because the two stories edit the same generated files. Other stories used the slot in that time.

### Tokens

1. **The P1 owner read file bodies for clusters it then gave to leaves** (about 450k weighted tokens; this should have cost about 40k).
   - Calls 13 to 33: about 20 lookups for decisions 6 and 7 (C3's drop rule and C2's counted object), at a context of 55k to 96k. The lookups read `translate.ts`, `steps.ts`, `collectives.md`, `stand-in-vowels.md` and `review-intermediate.md` and ran `parse --at` and `reading probe`. They cost about 300k. Carrying their results through the rest of the session cost about 166k more.
   - Call 45: at 116k, the owner chose to keep C1 and hand C2 and C3 to leaves, because the mapping had used up its context.
   - The leaves then read the same files again. The pack's *Shared reads* lists 11 calls with a carry of 69k, and the owner was the first reader of all 5 files.
   - The knock-on: C1 started at a context of 120k. Its 40 calls ran at 125k to 196k, at about 20k to 45k each. The context hook warned at call 45 and five more times.
   - What it should have cost: sizing C2 and C3 needs one `grep -rl` and one `outline --cluster` each, as the owner did for C1 at call 39 (about 40k). The leaves read the bodies themselves.
   - Why the rule did not stop it: OPT-061's sentence in `phase-owner.md` covers only a cluster left for a later phase. Here the owner decided to use leaves after mapping, not before. OPT-061's report probe also missed P1's line, "110k of context went to mapping before the first edit".

### Time

2. **P2 ran `npm run build` right before its full `verify`** (about 6 critical-path minutes and 41k weighted tokens; this should have cost 0).
   - P1's handoff ended its *Left* list with "C6 style tail and build", so P2's owner ran `npm run build` at call 34. The build ran for 2.65 minutes and exited 1.
   - Calls 35 to 38 (about 41k) then showed that the failures were `main`'s baseline errors. A full verify reports that by itself.
   - The full verify at call 39 then waited 200 s on the heavy slot (`heavy-runs.jsonl`, 02:04). `fail-loudly-parse` had taken the slot while the extra build ran. When the build started at 02:01, the slot had been free.
   - No procedure asks for a separate build: step 6 of a phase's end in `conducting.md` is the full `verify`, which builds.

## Sketch

1. **Nudge a phase owner that maps past 70k with no edit.** In `scripts/hooks/context-threshold.mjs` (and its test), add a once-per-session `additionalContext` for a main session with a threshold (a phase owner). It fires when the context first passes 70k and no call so far has written a repo file outside `docs/plans/` and `tmp/`; use `isWrite` from `count-calls.mjs`, so a Bash `sed -i` or a Python heredoc counts as a write. Suggested text: *"You have mapped to Nk with no edit. Size the clusters you have not started with `grep -rl` and `outline --cluster` alone, send their leaves now with what you know, and read bodies only for the cluster you start: a leaf reads its own."* Log the fire as `map-before-edit`. A hook is the first carrier that can hold this, and it reaches the owner at the point where it decides on leaves. Confidence: medium.
   **Tier:** unattended
   **Probe:** `hook map-before-edit` or `phase-owner: report /(context|tokens?).{0,40}(mapping|preflight)/i`
2. **Nudge a separate build before the full verify.** Add `scripts/hooks/nudge-build-before-verify.mjs` with its test, and register it as a PreToolUse Bash hook in `.claude/settings.json`. When a phase owner's or worker's command runs `npm run build` (`npm run -s build` too, but not `verify`), it adds, once per session: *"`npm run verify` runs the build itself and sorts its errors against the baseline. A separate build before it adds a heavy run of about 2.5 min and holds the heavy slot, so run the full verify instead."* Log the fire as `build-before-verify`. It never denies. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /npm run (-s )?build\b/` or `hook build-before-verify`

## Open questions

- **Where should sketch 1's threshold sit?** The options are a fixed 70k, or a share of the context threshold such as 40%. P2's owner made its first edit at about 50k, and P1's at 111k. **Recommendation:** a fixed 70k for now, and move it by retro evidence (medium).
- **Should OPT-061's probe be widened?** As it stands it misses P1's "context went to mapping before the first edit". The options are to add `edit` to the regex's second group (`/(preflight|work map|mapping?).{0,60}(read|slices|context|edit)/i`), or to leave it and rely on sketch 1's `hook map-before-edit`. **Recommendation:** widen it, so OPT-061's verdicts keep coming in until sketch 1 is judged (medium).
- **Should sketch 2 deny instead of nudge?** A deny is `needs-user`, and a docs-only story may still want the site build alone. **Recommendation:** nudge (high).

## Ledger watch

OPT-026: not exercised, no runner transcript; the queue ran both phases
OPT-051: helped, `diagnose-background` fired 3 times (P1 owner 01:02 on the baseline, C2 leaf 01:15 on its scoped verify, P2 owner 01:47 on the baseline); each went on working and read the output after, with no rerun and no timeout; no `deny-stdin-read` fire, and the 3 matched heredoc scripts of the C2 and C3 leaves ran
OPT-076: helped, the gate after P1 ran `verify --since main --reuse` in 45 s and skipped the full `npm test` on the owner's full run (`a0f1ff5a34e7`); P2 met no failure that the skipped test run would have caught
OPT-065: no effect, `lookup-chain` fired in P1 (01:02:40, early) and P2 (01:48:26); P1 then made flagged one-lookup chains at calls 21 to 23, 31 to 33 and 34 to 40 (124k), and P2 at calls 7 to 9 (24k); the triage missed the fires because they are in the run worktree's `hook-fires.jsonl` (`follow-ups.md`, 2026-12-11)
OPT-071: promote, P1's one-lookup chains after its `lookup-chain` fire cost 124k weighted, about 80k of it in lookups that did not depend on each other (calls 31 to 33 and 34 to 40), over the 50k trigger
OPT-064: no verdict, mean ratio 6.92 over 1 span in 1 phase (P2 C4) against 2.5; P1's C1 was not measured, because its edits were Bash scripts and the start absorbed it (78 calls, 22k to 185k; `follow-ups.md`)
OPT-011: not exercised, the P1 owner's `$g` generator loop ran nothing in zsh but did not hang; no call hit a timeout
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, no interactive session; the queue owners' `lookup-chain` fires are OPT-065's
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
