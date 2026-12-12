# simplify-speech-spans-boxes handoff

**Status:** IN PROGRESS, 2026-12-12, phase 1 preflight. *Decided by agent:* none yet.

Story `simplify-speech-spans-boxes.md`; design `simplify-speech-spans.md#boxes`. The box glossary is [word-reach#boxes](../../grammar/intermediate/word-reach.md#boxes): kinds **part** (clause in a join, island), **argument** (dependent), **speech** (quote, aside), each with *reaches in* and *stays out*. No row field in `src/grammar/` states a box trait, so no trait row is added.

## Work map

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | Each box states its trait values and cites C's box section, keeping only its named exceptions | C1, C2, C3, C4 | open |
| D2 | Slot-vs-comment reason for the letter sets (spans#pos) | C1 | open |
| D3 | Tone reach over a box (tone-marks#showing-your-tone) | C5 | open |
| D4 | `@` / `^@` beside `-n` / `-ln` (spans-as-words#one-of-a-title) | C2 | open |
| D5 | Anchors in `src/grammar/spans/` follow the pages | C1, C2, C3 | open |
| D6 | No reading changes | all | open |
| D7 | `npm run -s lint:forward-links` clean | end | open |
| D8 | `npm run verify -- --changed` passes | end | open |
| D9 | `npm run build` clean | end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1**: `docs/grammar/beginner/spans.md` (#writing, #loans, #asides-th, #pos), `src/grammar/spans/core.ts`. D1, D2, D5.
2. **C2**: `docs/grammar/intermediate/spans-as-words.md` (#span-noun, #one-of-a-title), `docs/grammar/intermediate/quote-contents.md` (#quote-acts, #topic-quotes shrink to exceptions), `src/grammar/spans/words.ts`. D1, D4, D5.
3. **C3**: `docs/grammar/intermediate/scope-islands.md` (#scope-islands), `src/grammar/spans/islands.ts`. D1, D5.
4. **C4**: `docs/grammar/advanced/span-nesting.md` (#nesting). D1.
5. **C5**: `docs/grammar/intermediate/tone-marks.md` (#showing-your-tone: a mark before a bracket or brace covers the box). D3. Keep every sentence `src/grammar/speech/tone.ts`, `feelings/more.ts`, `trait-badge.ts` and `spans/islands.ts` quote.
6. **C6** (only if a box has no row): `docs/grammar/intermediate/word-reach.md` #boxes tables, `src/grammar/word-reach.ts` quotes. Then D7, D8, D9.

## Open files

None.

## Facts

- `src/grammar/knowing/holder.ts` lines 283-284 cite `quote-contents.md#quote-acts` and `spans.md#asides-th` by anchor only (no quote): keep both heading ids.
- `src/grammar/spans/words.ts` lines 139-143 quote sentences of quote-contents #quote-acts and #topic-quotes in `noRow` entries; reword them with the page.
- Keep every heading id on the six pages; many `src/parse`, `src/interpret` and `src/realize` files cite them by id.

## Decisions settled

None yet.
