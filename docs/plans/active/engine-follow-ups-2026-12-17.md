**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight)

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

Each part of the story is one cluster, except Parts 6 and 7, which share `src/parse/construction-trace.ts` and so make one cluster (C6). Cluster ids: C1 Part 1, C2 Part 2, C3 Part 3, C4 Part 4, C5 Part 5, C6 Parts 6 and 7, C7 Part 8, C8 Part 9, C9 Part 10.

- D1 (Part 1, `translate-climate.test.ts`): C1, open
- D2 (Part 1, `sweep --diff` shows only the climate `noRow` down): C1, open
- D3 (Part 1, `engine-diff --diff`): C1, open (read at the phase's end)
- D4 (Part 2, `solve-claims.test.ts`): C2, open
- D5 (Part 2, `sweep --diff`): C2, open
- D6 (Part 3, `scripts/lib/sweep.test.ts`): C3, open
- D7 (Part 3, `sweep --diff` shows `denied:unknown` down under the four keys, no `asserted` key moved): C3, open
- D8 (Part 4, `view.test.ts`, `view-audit.test.ts`, `cli.test.ts`): C4, open
- D9 (Part 4, `reading.mjs … | grep -c 'one group'` prints 1): C4, open
- D10 (Part 5, `engine.test.ts`, `run.test.ts`): C5, open
- D11 (Part 6, `find.mjs --construction number.exp.bareOom` lists a `growubal` example): C6, open
- D12 (Part 6, `find.mjs --construction number.exp.landmark` lists none with `growubal`): C6, open
- D13 (Part 6, `construction-registry.test.ts`): C6, open
- D14 (Part 7, `parse.mjs --at dependents.md#dependent-clauses …` names no `join.a`): C6, open
- D15 (Part 7, `cli-report.test.ts`): C6, open
- D16 (Part 7, `engine-diff --diff`): C6, open (read at the phase's end)
- D17 (Part 8, `fast-first.test.ts`): C7, open
- D18 (Part 8, `engine-diff --diff`, any changed parse reported here): C7, open (read at the phase's end)
- D19 (Part 9, `parse.mjs` prints `d-#1,000-x-draft`): C8, open
- D20 (Part 9, `realize -- spell` writes both back): C8, open
- D21 (Part 9, `morph-gloss.test.ts`): C8, open
- D22 (Part 9, `engine-diff --diff` shows only the rank glosses changed): C8, open (read at the phase's end)
- D23 (Part 10, `deps -- src/forms/parts.ts` shows no import of `src/find/`): C9, open
- D24 (Part 10, `respell.test.ts`, `retie.test.ts`): C9, open
- D25 (Part 10, `engine-diff --diff` shows no change): C9, open (read at the phase's end)
- D26 (`verify --changed`): C7, the owner's last cluster, with the phase's checks, open

- C1 (D1, D2, D3): landable.
- C2 (D4, D5): landable.
- C3 (D6, D7): landable.
- C4 (D8, D9): landable.
- C5 (D10): landable.
- C6 (D11, D12, D13, D14, D15, D16): landable (the trace and the row's `accept` example change no parse, so no page goes with them).
- C7 (D17, D18, D26): landable.
- C8 (D19, D20, D21, D22): landable (the glosser change and the page glosses it moves are in the one cluster).
- C9 (D23, D24, D25): landable.

**Forecast:** one phase, as the story's `size` says. By `outline --cluster`: C1 ~12k, C2 ~9k, C3 ~8k, C7 ~5k (the owner's, ~34k), and the leaves C4 ~44k, C5 ~21k, C6 ~38k, C8 ~23k, C9 ~47k, which run in unit worktrees at once and stay out of the owner's context. The story names each change and file, so the map takes no phase of its own; C6's row edit is one `accept` example, which the merge's `grammar-rows --render --write` settles, so no close phase. No resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (owner): `src/interpret/translate-climate.ts`, `src/interpret/translate-climate.test.ts`, `src/interpret/fixtures/solve-climate.txt`, `src/interpret/fixtures/solve-climate.lp`. Settles D1, D2, D3.
2. C2 (owner): `src/interpret/solve-questions.ts`, `src/interpret/solve-claims.test.ts`, and the translator file that encodes a pointer adjective if the fix lies there. Settles D4, D5.
3. C3 (owner): `src/interpret/self-answer.ts`, `scripts/lib/sweep.test.ts`. Settles D6, D7.
4. C7 (owner): `src/parse/allstar/atn.ts`, `src/parse/allstar/fast-first.test.ts`. Settles D17, D18, and D26 with the phase's checks.
5. C4 (leaf): `src/interpret/fixtures/view-cases.txt`, `src/interpret/view-audit.test.ts`, `src/interpret/view.test.ts`, `src/interpret/cli.ts`, `src/interpret/cli.test.ts`. Settles D8, D9.
6. C5 (leaf): `src/interpret/log.ts`, `src/interpret/run.ts`, `src/game/engine.ts`, `src/game/engine.test.ts`, `src/interpret/run.test.ts`. Settles D10.
7. C6 (leaf): `src/parse/construction-trace.ts`, `src/grammar/numbers/exponents.ts`, `src/parse/cli.ts`, `src/parse/cli-report.test.ts`. Settles D11 to D16 (D11, D12, D13, D14, D15, D16).
8. C8 (leaf): `src/parse/morph-gloss-labels.ts`, the gloss inverse file it needs (`src/parse/gloss-inverse.ts` or `src/realize/numbers.ts`), `src/parse/morph-gloss.test.ts`, `docs/grammar/advanced/numeric-derivation.md`, `docs/grammar/intermediate/digitless-exponents.md`. Settles D19, D20, D21, D22.
9. C9 (leaf): `src/find/rewrite.ts`, `src/parse/written-forms.ts` (new), `src/forms/parts.ts`, `src/forms/respell.ts`, `src/forms/retie.ts`, `src/parse/tokenize.ts`, `src/retie/rebuild.ts`, `src/find/edits.ts`, `src/tts/numbers.ts`, `src/forms/respell.test.ts`, `src/forms/retie.test.ts`. Settles D23, D24, D25.

The leaves C4, C5, C6, C8 and C9 start at once after this preflight commit; the owner takes C1, C2, C3 and C7 after their merge, then runs the sweep and engine diffs and the phase's full verify.

## Open files

None.

## Facts

- The start baseline ran with `--harness`, so `engine-diff --diff` has its start record (the branch's fork from `main`, `b45dde80f`).
- Probe of 2026-12-19: `parse.mjs` glosses `drobathemomomoxobewom` as `d-#-1,000-x-draft` and `grobathemomomol` as `g-#-1,000.spelled`; `realize -- spell` writes `d-#-1,000-x-draft` and `[z-seat | g-#-2,3] | v-exist` (the latter to `zuzohel g#2,3 vuzuvem.`) and gives `gap:noSpell` for `d-#1,000-x-draft` and `g-#2,3`.
- No decision the story leaves open is the user's: Part 1's row is autonomous or review-later by the sweep diff (`docs/meta/solver.md#adding-a-row`), and Parts 2 and 7 name the side to fix after a probe.

## Decisions settled

None yet.
