**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (`engine-diff -- --diff`): every cluster; read at the phase's end.
- D2 (`round-trip -- --check`): every cluster.
- D3 (`npm test`): every cluster.
- D4 (`npm run build`): C1, C2, C3 (grammar pages).
- D5 (`verify -- --changed`): every cluster.
- D6 (hand count commutes with the channel): C1.
- D7 (a feeling under a carried NOTIONAL is inside the scene; under a carried channel outside): C3.
- Holder seam `endings` (story's change 5, no Done line of its own, checked by D1): C4.
- Goodbye pages (story's change 3, decision 2): C1 (the evidentiality bullet) and C2.
- C1 (D6, goodbye bullet): landable.
- C2 (goodbye pages): landable.
- C3 (D7): landable.
- C4 (holder seams): landable.

Forecast: C1 ~96k, C2 ~10k, C3 ~38k, C4 ~30k by `outline --cluster`; two phases with the fixed ones, as the story's `size` says.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D6, goodbye bullet): `src/grammar/types.ts:1089-1120` (`MemberRow.cases` gains `member`; also C3's member field, so the file closes here), `src/parse/scope-profiles.ts` (`MemberCase.member`, `PairCase.other`, `caseMatches`), `src/parse/scope-rows.ts:80-90`, `src/grammar/knowing/core.ts:347-406` (the `stance` row's `channel` member: a commuting case with the `number` member, cited `evidentiality.md#hand-depth`), `src/grammar/knowing/channels.ts` (accept witnesses, count first), `docs/grammar/intermediate/evidentiality.md` (`#hand-depth` near line 250; `#carry-forward` goodbye bullet near line 713 and its agent summary).
2. **C2** (goodbye pages): `docs/grammar/beginner/word-endings.md#greeting`, `docs/grammar/intermediate/conversation-length.md#conversation-length`.
3. **C3** (D7): `src/grammar/sakes/core.ts:20` (feeling member), `src/parse/carry.ts` (`ownStanceWords`, `coveredBy` per carried kind), `src/parse/types.ts:785-795` (`BodyCarry.coveredBy`), `src/interpret/read.ts:1365-1387` (`carriedLinks`), `src/interpret/read-carried.test.ts`, `docs/grammar/intermediate/notional.md#follow-up-endings-notional`.
4. **C4** (holder seams; then D1, D2, D3, D4, D5 over the whole branch): `src/grammar/knowing/holder.ts` (rows at 160, 175, 248, 283, after 292; witnesses at 118-119).

## Open files

none.

## Facts

- Today both `zalazun throdol thebam vudurul.` and `zalazun thebam throdol vudurul.` print an order line (`number > channel` and `channel > number`, `(rule)`): the `stance` self pair is text order, and the number's member tag is `number` (`FrameMember`, `src/parse/scope.ts:150`).
- A member case is against a family only (`memberCases`, `src/parse/scope-profiles.ts:211`); `When` is keyed by family, so a case between two members of one family needs the other side's member.
- The carried feeling's escape is `escapes: ["carried"]` on the sake row's `feeling` member; `carry.ts` `ownStanceWords` puts it in the body's `coveredBy`, which `read.ts` `carriedLinks` copies onto every carried link of the body. A link with no `coveredBy` joins the source's frames over the reading's own (`src/interpret/equal.ts:420`).
- The holder, NOTIONAL and channel rows all have `layer: ground`, so the world/ground split is not in the traits.

## Decisions settled

- The four rulings are the user's (story **User decision** lines, 2026-12-20): (b) both orders of a hand count, the goodbye taught on pages, (b) a feeling inside a carried NOTIONAL, (a) drop `endings`.
