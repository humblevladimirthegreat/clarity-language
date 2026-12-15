# engine-follow-ups-2026-12-14

**Status:** IN PROGRESS, 2026-12-14, phase 1 (preflight). Decided by agent: none yet.

## Work map

Each item is a Definition of Done bullet of the story, in its order.

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Part 1: `npm test -- src/define-cli.test.ts` | C1 | open |
| D2 | Part 1: `npm test -- src/interpret/cli.test.ts` | C1 | open |
| D3 | Part 1: `reading ask … --actions y` refuses as `reading ask: --actions needs --as` | C1 | open |
| D4 | Part 1: `cheat-sheet-blocks --print nosuch` names `print` | C1 | open |
| D5 | Part 2: `npm test -- src/define-cli.test.ts src/find/edit-pass.test.ts` | C1 | open |
| D6 | Part 2: `find.mjs --word <query> --replace ''` dry run lists `<word> → ∅`, or refuses with the `--delete` hint | C1 | open |
| D7 | Part 3: `npm test -- src/find/edits.test.ts` | C2 | open |
| D8 | Part 4: `npm test -- src/interpret/read-reply.test.ts` | C3 | open |
| D9 | Part 4: two `zazozon hodaxol.` turns log 2 `overlay:ability:h "hodaxol"` frames | C3 | open |
| D10 | Part 4: `npm run engine-diff -- --diff` | C3, end | open |
| D11 | Part 5: `npm test -- src/parse/morph-gloss.test.ts` | C5 | open |
| D12 | Part 5: `realize -- view 'zazozon huvum wal guzemel.'` is `trip: ok` | C5 | open |
| D13 | Part 5: `npm run engine-diff -- --diff` | C5, end | open |
| D14 | Part 6: `npm test -- src/realize/meaning.test.ts` | C6 | open |
| D15 | Part 6: `npm test -- src/round-trip/round-trip-ratchet.test.ts` | C6 | open |
| D16 | Part 6: no `skipped:project` in `src`, `scripts`, `docs/meta` | C6 | open |
| D17 | Part 7: `npm test -- src/interpret/solve.test.ts` | C4 | open |
| D18 | Part 7: `npm test -- src/interpret/translate-rows.test.ts` | C4 | open |
| D19 | Part 7: `npm run engine-diff -- --diff` | C4, end | open |
| D20 | Part 8: `npm test -- src/game/compose.test.ts` | C7 | open |
| D21 | Part 8: `npm test -- src/game/engine.test.ts` | C7 | open |
| D22 | Part 9: `npm test -- src/lint/grammar-absolutes.test.ts` | C8 | open |
| D23 | Part 10: `npm run verify -- --changed` (`tsc vitepress`) | C9 | open |
| D24 | Part 10: a same-page redirect to `/grammar/spans.html#exact-paraphrase-proper` lands below the nav, as a cross-page one does (checked in headless Chromium, since a run has no one at the dev site) | C9 | open |
| D25 | `npm run verify -- --changed` | end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. No two clusters share a file. C1 goes to a `worker` leaf; the rest the owner takes.

1. **C1** (Parts 1, 2; D1, D2, D3, D4, D5, D6): `src/define-cli.mjs`, `src/define-cli.d.mts`, `src/define-cli.test.ts`, `src/interpret/cli.ts`, `src/interpret/cli.test.ts`, `scripts/cheat-sheet-blocks.ts`, `src/find/cli-args.ts`, `src/find/edit-pass.test.ts`, maybe `src/find/edits.ts`.
2. **C2** (Part 3 and Part 2's comment at `src/find/pass.ts` L263; D7): `src/find/rewrite.ts`, `src/find/pass.ts`, `src/find/edits.test.ts`.
3. **C3** (Part 4; D8, D9, D10): `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`.
4. **C4** (Part 7; D17, D18, D19): `src/interpret/translate.ts`, `src/interpret/solve.test.ts`.
5. **C5** (Part 5; D11, D12, D13): `src/parse/morph-gloss.ts`, `src/parse/morph-gloss.test.ts`, the round-trip ratchet files (`src/round-trip/round-trip-ratchet.json`, `-ok.txt`, `-notes.tsv`) if a trip rises.
6. **C6** (Part 6; D14, D15, D16): `src/round-trip/corpus.ts`, `src/round-trip/round-trip.ts`, `src/realize/meaning.test.ts`, `src/spec/ir.test.ts` if it names the verdict.
7. **C7** (Part 8; D20, D21): `src/game/context.ts`, `src/game/engine.ts`, `src/game/compose.test.ts`.
8. **C8** (Part 9; D22): `src/lint/grammar-absolutes.ts`, `src/lint/grammar-absolutes.test.ts`.
9. **C9** (Part 10; D23, D24): `docs/grammar/.vitepress/theme/Layout.vue`.

10. **End** (D10, D13, D19, D25): the engine diff runs once, after C3, C4 and C5, then the phase's full verify; no file.

## Open files

None.

## Facts

- The start baseline ran with `--harness`, so `npm run engine-diff -- --diff` compares against this phase's start.

## Decisions settled

1. Part 2, `--replace ''`: the story picks an empty template allowed (a flag-level `empty: true` in `defineCli`), unless an empty `to` in the edit pass leaves two separators side by side, in which case the refusal stays with a `use --delete N` hint. Autonomous (code shape: a script flag).
2. Part 8, *Sure.*: one per actor per turn, keyed by speaker, as the story picks. Autonomous (following the wizard's own rule).
3. Parts 4, 5 and 7 carry out what the owning grammar sections already say (a reply's own ability word takes the carried one's place; a `/w/` restrictor after an `/h/` word has no occasions, `restrictors.md`; a say word reaches a whole denied list, `permission-consent.md#say-reach`). Autonomous (following the grammar).
4. Part 10's by-hand check runs in headless Chromium (Playwright is installed), since no one is at the dev site in a run. Autonomous.
