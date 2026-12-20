# Tips from the run of forms-fragment-hand-tags

**Status:** IDEA, 2026-12-20 (retro of `forms-fragment-hand-tags.md`: 2 phases, 9.2M weighted, $26.44, 72 min).

## Problem

Token findings:

1. **A leaf brief with an unchecked mapping, so a correction pass.** In phase 1 the owner wrote one hand-tag brief for seven leaves (call 114) from the tagger log's candidates. That log hides the members that are `same` as a `form.letter` member. So the brief said no member owns the `l` of `bl-`/`gl-` (`form.wordMark.hosted` does), and it gave seam `th`, compound `x` and role-compound `w` to the role letters. The owner had looked at exactly these parts while mapping (calls 33-35, `bl-`, `role-letter.ts`, `word-mark.ts`) but never checked them against the form tables' `same` lists. After the seven leaves ended, the owner remapped `'l'` by script and started three correction leaves (calls 122-127; H4, H6 and H7 retag seams, 321 tags). Cost: the three correction leaves took about 811k weighted (229k, 268k and 314k), plus about 210k for the owner's calls 122-127, so **about 1.0M weighted**, and about **7 min on the critical path** (12:32 to 12:39, the 5.7 min gap plus the remap). It should have cost about 20k: one grep of the `same:` lines in `src/grammar/forms/` for the parts the brief maps, or one leaf trying the brief on one page before the other six started.
2. **Every leaf wrote its own tag-file generator.** The recurring shapes show `write scratch/*-tags.mjs` in 3 subagents (7 calls) and its runs in 3 (9 calls). Other leaves wrote the same tool under other names: H6 `mk-tags.py` and `ctx.py` (calls 6, 16, 34), H2 `gen-small.sh`, H5 `gen-tags.mjs` (call 23), H3 `h3-tags.mjs` (calls 20, 44). Each one turns the log's `left` lines for the leaf's pages into the `--apply` file, with a default tag per span and overrides. Writing and fixing these scripts cost about 30k a leaf, so **about 200k weighted** over the 7 leaves (an estimate from H3, H5 and H6). One script from the owner, named in the brief, would have cost about 30k.
3. **Tracing a meta-lint finding back to its rule.** In phase 2, calls 54-60, the owner made seven greps to find where the `identifiers` finding `(no member …)` is raised. The text is built as `` `no member ${ref.name}` `` in `scripts/lib/meta-docs-identifiers.ts`, so a grep for the literal finding text missed it. This cost **about 100k weighted**. It should have cost one lookup, about 15k: `lint-meta-docs --help` names the rules but not the modules they live in.

Time findings: none other than the correction pass's 7 min above. The other gaps were the scoped and full verifies the phases needed. Phase 2 waited 2.6 min on the heavy lock, under the bar.

## Sketch

1. In `.claude/agents/phase-owner.md`, under **Hand off leaves**, add one sentence: "A brief that gives several leaves one judgment recipe (which member a part names, which rule a case takes) is checked against the data it draws on, not only a tool's log of it (for forms, the `same:` lines of the form tables), before the leaves start; a wrong rule in a shared brief costs a correction leaf for each leaf that followed it." Confidence: medium.
   **Tier:** unattended
   **Probe:** `report /correction (pass|leaf|leaves)/i`
2. In the same paragraph, add a clause: "When every leaf would write the same helper (a script that turns a tool's log into its input file), write it once in `tmp/scratch/` and name it in the brief." Confidence: medium.
   **Tier:** unattended
   **Probe:** `worker: edit **/tmp/scratch/*tags*`
3. In the `--help` summary of `scripts/lint-meta-docs.ts`, name the module of each rule whose code lives outside the script (`identifiers` in `scripts/lib/meta-docs-identifiers.ts`, and any others), so that one `--help` takes a finding to its source. This changes help text only, and no code reads it. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /grep .*no (member|declaration)/`
4. Make the tagger's log (`src/forms/tag-fragments.ts`, `leftCandidates`) list, for each candidate, the members that are `same` as it, so that a brief written from the log sees them. Confidence: low. This is the one fragment tagger, and the epic's next story, `forms-fragment-check.md`, writes no hand tags.
   **Tier:** deferred: a later story writes hand tags from the `forms -- --tag-fragments` log

## Open questions

- Should sketch 1 put the check in the brief's carrier, `conducting.md#running-with-subagents` item 2 (*The prompt*), rather than in the agent file? **Recommendation:** use the agent file, since it names a failure and the unattended envelope allows that. Move it into the procedure only if a refill trims the agent file. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the matched calls were scripts with ordinary variables
OPT-051: helped, 7 diagnose-background fires in the wave-1 leaves (H1 to H7), each followed by one wait loop on the task output and no rerun of the verify
OPT-060: not exercised, the P1 owner only tailed and appended to follow-ups.md; no refill ran
OPT-065: no effect, one lookup-chain fire in each owner; the one-lookup chains that came after it still cost about 96k in P1 (calls 28-30, 44-48) and about 276k in P2 (calls 54-60, 70-98)
OPT-068: helped, the 7 leaves' `until grep` wait loops each ended on the verify line with its result (e.g. H4 call 57), and none ran its full 170 s
OPT-071: promote, after its lookup-chain fire the P2 owner's one-lookup chains of 3 or more turns cost about 276k weighted (calls 54-60, 70-98), and the P1 owner's about 96k
OPT-085: not exercised, the 10 workers ran only scoped verifies on doc edits and no `npm test`; the memory guard stopped nothing
OPT-094: not exercised, its one fire (H5 call 7) was on a long grammar page, not a saved tool output; H5 then read a 140-line slice
OPT-120: not exercised, no runner test files ran; the 7 diagnose-background fires were on scoped verifies in leaves
OPT-122: helped, the lookup-chain fires came on chains after the owners' openings (P1 around calls 19-21, P2 around calls 11-13), not at call 3; the cost of the later chains is under OPT-065 and OPT-071
OPT-123: no effect, its trigger was not met: past 150k context the P2 owner made 8 one-search turns (calls 80-83, 95-98), costing about 128k
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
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
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
