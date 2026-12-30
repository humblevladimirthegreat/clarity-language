# Handoff: claims-follow-ups-2026-12-29

**Status:** IN PROGRESS, 2026-12-30, phase 1 (preflight)
**Landable cut:** none (nothing is built yet)

## Work map

A fresh reader compared all 121 claimed sentences of the 30 sections with their claims (round 1). It found 96 the same; the clusters take the rest, and what the items name outright.

- D1 every item fixed or under `## Dropped`: C1, C2, C3, open
- D2 each listed section's claims try every kind of word its sentence speaks of, or name what is not tried: C1, C2, C3, open
- D3 a fresh reader finds nothing missing, or it is under `## Dropped`: C3, open (round 2, on the changed sentences and the group alone)
- D4 `npm run claims` and `npm run claims -- --solver` pass: C3, open
- D5 `npm run engine-diff -- --diff` shows no change: C3, open
- D6 `npm run build` and `npm test` pass: C3, open (the full `verify`)
- D7 `npm run verify -- --changed`: C3, open (the full `verify`)

- C1 (D1, D2): landable. The word group `closedRoot`, and the claims of topic, hooked joins and hooks, sakes, as-of and islands.
- C2 (D1, D2): landable. The claims of short replies, general claims, when unsure, stage words, stand-ins, pronouns, questions, titles, labels and likeness.
- C3 (D1, D2, D3, D4, D5, D6, D7): landable. The second reader, stamps, the story's `## Dropped`, the whole checks, landing.

## Done items that hold

None.

## Closed files

None.

## Clusters left

- C1: `src/grammar/word-groups.ts`, `src/grammar/topic.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/hooks/core.ts`, `src/grammar/hooks/in-clause.ts`, `src/grammar/sakes/core.ts`, `src/grammar/sakes/stances.ts`, `src/grammar/relations/as-of.ts`, `src/grammar/spans/islands.ts`, `src/grammar/clause/core.ts`
- C2: `src/grammar/fill-ask.ts`, `src/grammar/knowing/moods.ts`, `src/grammar/knowing/core.ts`, `src/grammar/residue/phase.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/pronouns/resume.ts`, `src/grammar/pronouns/pointers.ts`, `src/grammar/questions/core.ts`, `src/grammar/spans/words.ts`, `src/grammar/numbers/core.ts`, `src/grammar/relations/core.ts`
- C3: `data/claim-stamps.csv`, `docs/backlog/stories/claims-follow-ups-2026-12-29.md`, `docs/backlog/follow-ups.md`

## Open files

None.

## Facts

- The readers' brief of the sections as they stood is `tmp/scratch/cfu/brief/` (not tracked).
- Approach: no general change settles these; each sentence lacks something of its own.

## Decisions settled

- Autonomous, general fix or case by case: case by case, since the gaps share a kind of omission and no code.

## Decisions for the user

None.
