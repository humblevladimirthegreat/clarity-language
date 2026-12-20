# Handoff: highlight-layer

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (shared list walk; mind map tests unchanged): C1, open.
- D2 (`src/highlight/` builds the flat annotation list, four marks): C2, open.
- D3 (reads only `linkLayer` and `topicStretches`, never the parse tree): C2, open.
- D4 (`npm run highlight -- '<text>'`): C3, open.
- D5 (test: one closed `a` fence over two names and the join): C2, open.
- D6 (test: `xel` fence stacked inside an `xal` fence): C2, open.
- D7 (test: open `xam` fence, `thevemem` in the first segment): C2, open.
- D8 (test: no fence across the period; `xal.` draws nothing): C2, open.
- D9 (test: `xel` fence over a dependent's two clauses): C2, open.
- D10 (test: topic markers, stretches; introducing, changing and returning told apart): C2, open.
- D11 (test: role pointer `zwuzer` links to the list): C2, open.
- D12 (test: character ranges with a span, several sentences, `SELF`; unmapped words give none): C2, open.
- D13 (nothing reachable from `src/highlight/` imports `node:` or a `load*()` helper): C2, open.
- D14 (`docs/meta/structure-highlighting.md`, its `AGENTS.md` row, `mind-map.md` names the shared module): C4, open.
- D15 (`npm test` passes): every cluster; checked at the phase's end.

- C1 (D1): landable.
- C2 (D2, D3, D5, D6, D7, D8, D9, D10, D11, D12, D13): landable.
- C3 (D4): landable.
- C4 (D14): landable.

Forecast: C1 ~27k, C2 ~60k (mostly new code), C3 ~15k, C4 ~15k; about 2 phases, as the story's `size` says. No resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D1): `src/interpret/list-walk.ts` (new), `src/mind-map/build.ts`, `src/mind-map/build.test.ts` (run only, no expectation changed).
2. **C2** (D2, D3, D5, D6, D7, D8, D9, D10, D11, D12, D13): `src/highlight/annotate.ts`, `src/highlight/ranges.ts`, `src/highlight/index.ts`, `src/highlight/highlight.test.ts` (all new); `src/interpret/topic-stretches.ts` (an `opened` field on `TopicStretch`); reads `src/mind-map/links.ts`, `src/interpret/types.ts`, `src/parse/tokenize.ts`, `src/learner-name.ts`; `src/browser-entries.test.ts` if D13's check goes there.
3. **C3** (D4): `src/highlight/cli.ts`, `src/highlight/cli-args.ts`, `scripts/highlight.mjs` (all new), `package.json`.
4. **C4** (D14): `docs/meta/structure-highlighting.md` (new), `AGENTS.md`, `docs/meta/mind-map.md`.
5. **The close** (D15): the phase's full `verify` and `npm test` once C1 to C4 are in.

## Open files

none.

## Facts

- The mind map's brackets come from `Builder.list` in `src/mind-map/build.ts`, reached from `Builder.reading` (a clause-join reading, `claim.clauses` with no verb or predicate), `Builder.verbs` (a verb list of two or more) and `Builder.term` (a list with members); `bracketOf` is keyed by the list term.
- The builder's text positions are `wordAt`, `minOf`, `termAt`, `frameAt`, `detailAt`, `readingAt` and its wording `termWords` (build.ts lines 37 to 109).
- `linkLayer(readings)` in `src/mind-map/links.ts` returns `{ links: { kind, from, to, orTo? }[], shared, pairs }`, each `Source` a reading id, a term or a `LexWord`.
- `topicStretches(readings, inventory)` in `src/interpret/topic-stretches.ts` returns `TopicStretch[]` (`{ topic: { link, root?, label? } | null, readings, pronouns }`); it does not say whether a stretch was opened by an introduction, a return or a clearing.
- `SELF` slots are filled with `fillSelf(text)` from `src/learner-name.ts` (`zSELFn` gets the default root) before parsing, so ranges are mapped back to the unfilled text.

## Decisions settled

- **Where the shared walk lives** (Autonomous, code shape): `src/interpret/list-walk.ts`, beside `topic-stretches.ts`, which the mind map and the highlighter already share. It holds the builder's text positions, its wording words, and the walk over what each reading, term, detail and frame holds, which the builder's methods read their parts through and the highlighter walks for every list term; a new field that holds terms is taught there once.
- **Telling topic markers apart** (Autonomous, code shape): `TopicStretch` gains `opened`, the effect that opened the stretch (`introduce`, `return`, `clear`, or absent for the first stretch before any topic). The highlighter marks a first introduction `introduce`, a later one `change`, a return `return` and a clearing `clear`, so the story's *introducing, changing and returning* and the epic's *introducing, returning and clearing* are all told apart.
