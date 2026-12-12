# simplify-speech-spans-turn-words

**Status:** IN PROGRESS, 2026-12-11, phase 1 done (C1, C2, C3, C5). *Decided by agent:* none.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Turn-edge template (`simplify-speech-spans.md#turn-edge`) on its page | C2, C1, C3, C5 | holds |
| D2 | Stacked act words as one rule and table | C1 | holds |
| D3 | Intensity table's restating half, polar row stating today's D-31 ban | C1, C3 | holds |
| D4 | `/y/` endings split cites epic A | C2, C3 | holds |
| D5 | Reply-opening `yul` is one reading | C4 | open |
| D6 | `?`-on-stack line gone (`simplify-page-fixes` is in `docs/backlog/done/`) | C1 | holds |
| D7 | Code anchors, `scripts/lib/test-doc-reads.json`, inbound links follow the pages | C1–C5, C6 | open (C4's quotes, C6's re-record) |
| D8 | No reading changes | C4, C6 | open |
| D9 | `npm run -s lint:forward-links` clean | C6 | open |
| D10 | `npm run verify -- --changed` passes | C6 | open |
| D11 | `npm run build` clean | C6 | open |

## Done items that hold

- D1: phase 1, C2 (`speech-moves.md#turn-edge`), cited by more-turn-words `#stacked-acts`, firm-soft `#firm-or-soft-act` (hook slot), polar-inventory `#answer-command` (polar slot), spans `#y-spans`; `lint:forward-links` clean.
- D2: phase 1, C1; `npm run verify` PASS.
- D3: phase 1, C1 (`more-turn-words.md#insisting`) and C3 (polar-inventory `!!` paragraph cites it).
- D4: phase 1, C2 (paragraph after the four-pairs table on `firm-soft.md#firm-or-soft-act`, citing `knowing.md#ending-traits`) and C3 (`polar-inventory.md#polar-endings` cites it).
- D6: phase 1, C1: the `?` rule paragraph of the old `#stacked-questions` is gone, with its noise and pending entries.

## Closed files

- `docs/grammar/intermediate/more-turn-words.md`
- `docs/grammar/beginner/speech-moves.md`
- `docs/grammar/beginner/firm-soft.md`
- `docs/grammar/intermediate/polar-inventory.md`
- `docs/grammar/beginner/spans.md`
- `docs/grammar/cheat-sheets/talking.md`
- `docs/grammar/say-questions.md`
- `docs/grammar/intermediate/review-intermediate.md`
- `docs/meta/design-decisions.md`
- `src/grammar/speech/more-turns.ts`
- `src/grammar/speech/frames.ts`
- `src/grammar/questions/polar.ts`
- `src/grammar/spans/core.ts`
- `src/parse/scope-rows.test.ts`

## Clusters left

1. **C4** reply `yul` (D5, D7, D8): `docs/grammar/beginner/questions.md` (the `#fill-ask` H3, lines 120-289; its agent summary), `src/grammar/questions/core.ts` (any `quote` of a rewritten sentence).
2. **C6** checks (D7, D8, D9, D10, D11): `npm run test-doc-reads -- --write` for any test C4 edits; `npm run -s lint:forward-links`; `npm run verify -- --changed`; `npm run build`; the style tail (`style-editor`) over the sections the story changed: more-turn-words `#stacked-acts` (with `#every-pair`, `#stacked-endings`) and `#insisting`, speech-moves `#turn-edge`, the endings and hook paragraphs of firm-soft `#firm-or-soft-act`, polar-inventory `#answer-command` and `#polar-endings` first paragraphs, spans `#y-spans` first paragraph, and C4's paragraph.

## Open files

- `docs/grammar/beginner/questions.md`: only its generated row block changed so far. Remaining edit: the paragraph at line 213 (*The prohibition word `yul` before a citation rules that one out. After a fill-ask, …. Anywhere else, it bans the thing …*) becomes one reading, *don't let it be X* for whatever is at hand, with the two cases as two examples (`yel zar vowurol. yul azozon.` and the one after it), per the epic's reply-yul section. Update the `#fill-ask` agent summary to match.

## Facts

- Turn-edge template: `speech-moves.md#turn-edge`, an H4 at the end of the `#speech-act-statement-question-command` H3: slots calls and reactions → act word (left out for a plain statement) → body; a `/y/` word after the body starts the next turn (`#turn-y`). Later pages add their slot and link `/speech-moves#turn-edge` (beginner pages after speech-moves may link it; check with `lint:forward-links`).
- Intensity table: `more-turn-words.md#insisting`, its own H3 before Practice. Stacked act words: `more-turn-words.md#stacked-acts` with H4s `#every-pair` (the 4×4 table) and `#stacked-endings`. `#rhetorical`, `#quiz`, `#stacked-questions` are retired, with `movedFrom` entries to `stacked-acts`; no code or page cites them.
- Endings split home: `firm-soft.md#firm-or-soft-act`, citing `knowing.md#ending-traits`.
- Grammar rows cite page sentences as `{ anchor, quote }`, and sentences with an absolute on a judged page need a verdict (`prose.noise` / `prose.pending`); `questions.md` is judged by `src/grammar/questions/core.ts` and `polar.ts`. After editing a quote, run `npm run grammar-rows -- --render --write` and `npm run page-readers -- --write`, and commit the render on its own.
- Reply-opening `yul` rows: `src/grammar/questions/core.ts` accepts `yel zar vowurol. yul azozon.` (line ~96) and `yul azozon.` (lines ~192, ~225); the paragraph at `questions.md:213` has no direct quote in `src/` (a grep for its first sentence finds none), but check partial quotes before rewording.

## Decisions settled

- Template home `speech-moves.md#turn-edge`, an H4 after the act words are taught, not `#vocative` or `#turn-y` (autonomous): the template names calls, reactions and act words, which the page teaches after `#turn-y` and `#vocative`; placing it after all three keeps the page from previewing its own later H3s.
- Intensity table as its own H3 `#insisting` at the end of more-turn-words (autonomous): under `#doubled-act` it used `welazem yemem` before `#describe-turn-word` teaches it (lint ageben learning-order). Its polar row states the ban and its reason with no example form, since `!!yael` is taught on tone-marks, after this page; polar-inventory, after tone-marks, shows `!!yael` and cites the table.
- speech-moves' reaction section keeps its own ending sentence and does not cite the endings split (autonomous): firm-soft comes after speech-moves in reading order, so the link would be a forward link; the sentence already states the root-word half.
- The 4×4 table marks *whether an answer is owed* per row, by the first word (nothing / an answer / the act / not doing it), since the real act alone decides it (autonomous).
