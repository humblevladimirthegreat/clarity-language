**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

The story's Definition of Done is five checks over the whole change; each holds only once every cluster below is in.

- D1 (`npm run engine-diff -- --diff`): C1, C2, C3, C4; open.
- D2 (`npm run round-trip -- --check`): C1, C2, C3, C4; open.
- D3 (`npm test`): C1, C2, C3, C4; open.
- D4 (`npm run build`): C1, C2, C3, C4; open.
- D5 (`npm run verify -- --changed`): C1, C2, C3, C4; open.

Clusters, one per step of the story's *The change* (step 1's save is the phase's `--harness` baseline; step 6's generators run after each cluster):

- C1 (step 2, a *whose?* reply with another hook): landable.
- C2 (step 3, `-n` on the hostless `oda`): landable.
- C3 (step 4, a lexicon `/w/` word before an `/h/` restrictor refused under `wNoHost`): landable (degree words before a restrictor stay accepted and unread, as on `main`).
- C4 (step 5, a degree word or `wruwul` / `wrawul` before a restrictor read on its occasion frame): landable.

Forecast: C1 ~36k, C2 ~38k, C3 ~34k, C4 ~110k by `outline --cluster` (whole pages counted; only sections are read). Phase 1 takes C1 and C2 as leaves and C3 itself; phase 2 takes C4 and lands. Two phases, the story's `size`.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: `src/parse/resolve.ts` (`fillAnswers`, 1126-1189), `src/grammar/fill-ask.ts` (`replyLetterMismatch` row, 144), `docs/meta/design-decisions.md` (beside D-79), `docs/grammar/beginner/fill-ask-jobs.md#whose`; a leaf.
2. C2: `src/grammar/intention/ability.ts` (`reserved.odaSlot`, 285; `overlay.odam.h` / `.w` / `.v`, 136 / 188 / 202; the `oda` guard note, 103), `docs/meta/unassigned-reserved.md`, `docs/grammar/beginner/can-and-cant.md#ability-fallback`, and the guard in `src/parse/enforce.ts` (`enforceWord`) if the row needs one; a leaf.
3. C3: `src/parse/mark-context.ts` (`wTypeAt`, 477-490; `W_TARGET_HEADS`, 450), a degree-word set in `src/grammar/forms/` (none holds the six yet), `src/grammar/clause/modifiers.ts` (`wNoHost`, 143), `docs/grammar/beginner/restrictors.md#on-the-following-adjective-w`.
4. C4: `src/grammar/restrictors/core.ts` (a new row beside `always` / `onlyWhen`), `src/interpret/read.ts` (`frameDetails`, 74-81: a degree detail before an `/h/` restrictor lands `unread … unplaced` there), `src/interpret/read-terms.ts` (`modifier`, 386-418: the `/w/` restrictor branch, where a degree before `wal` now goes to the adjective), the solver site that reads the occasion frame (`src/interpret/translate-conditions.ts:64`, `translate-body.ts:214`), the realizer site that writes a restrictor, `docs/grammar/beginner/very-and-slightly.md#grading-a-quality` (and its agent summary), `docs/grammar/advanced/special-values.md#special-number-as-verb-and-adverb`. With C4 in, the landing checks D1, D2, D3, D4 and D5 over the whole branch.

## Open files

none.

## Facts

- Probes of 2026-12-20 on the branch's fork: `zazozon vowurol welazem hadurom.` reads `detail adverb unit:h hadurom {degree slot:w welazem}`; `zazozon vowurol welazem hual.` reads `frame occasion lexReading:restrictor "hual"` with `unread slot:w slot:w "welazem" (unplaced)`; `zazozon vowurol wruwul hual.` leaves `unread word.reading.number lexReading:number "wruwul" (unplaced)`, while `wruwul hadurom` reads `{degree lexReading:number wruwul}`; `zazozon wamezem wal guzemel.` and `zazozon werulal wal guzemel.` both read the `/w/` word as `{degree slot:w …}` on `guzemel` with `(occasion lexReading:restrictor:w "wal")`.
- `zazozon werulal vowurol hal.` fails today as `wNoHost: werulal`, raised from `WBeforeOther` (`src/parse/enforce.ts:414`); `wTypeAt` maps a `/w/` run's head through `W_TARGET_HEADS`, and an unmatched head is `Other`.
- `restrictorOccasions` (`src/parse/scope.ts:527`) takes only `/h/` words before an `/h/` restrictor; an `/h/` restrictor is `word.pos === "h" && word.reading === "restrictor"` (`isHRestrictor`, 515).
- Approach check: preflight, three rulings: kept, each is a different change (a reply link, a reserved ending, a host refusal), not one recipe again.

## Decisions settled

- Decisions 1 to 4 are the user's, settled on 2026-12-20 in the story; nothing is left open.
