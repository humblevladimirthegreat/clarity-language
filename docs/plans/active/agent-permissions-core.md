# agent-permissions-core: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

The permissions check with exact payloads, `agent-tool-permissions.md#library`; the forecast is 2 phases (C1 ~35k, C2 ~20k by `outline --cluster` and the new files' expected size), which matches the story's `size`.

## Work map

- D1 (the check: log, tool call, options → verdict and records; exported from `src/agent/ageben.ts`): C1, open.
- D2 (decision 1: four action classes on published roots, payload byte for byte): C1, open.
- D3 (decision 10: nearest root for read and run, a follow-up each): C1, open.
- D4 (decision 5: the silence setting for `none` and `unsettled`): C1, open.
- D5 (decision 6: *their call* allows on the rule or person ending, silence on the tacit one): C1, open.
- D6 (an unparsed or `beyond` sentence changes no verdict and is reported): C1, open.
- D7 (the tests): C1, open.
- D8 (`docs/meta/agent-permissions.md` and its `AGENTS.md` row): C2, open.
- D9 (`npm run verify -- --changed`): C2, open (the phase's final check).

- C1 (D1, D2, D3, D4, D5, D6, D7): landable.
- C2 (D8, D9): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D1, D2, D3, D4, D5, D6, D7): `src/agent/permissions/check.ts` (new), `src/agent/permissions/check.test.ts` (new), `src/agent/ageben.ts` (an export line after the imports, ~line 18), `docs/backlog/follow-ups.md` (two items: a root for *read*, a root for *run a program*), `scripts/lib/test-doc-reads.json` (by `npm run test-doc-reads -- --write`).
2. **C2** (D8, D9): `docs/meta/agent-permissions.md` (new), `AGENTS.md` (editor notes table, a row after `ageben-spec.md`), `scripts/lib/story-areas.ts` (the `engine` area's docs list, ~line 136), and whatever `lint meta docs` asks of a new meta page (`scripts/lib/meta-docs-sizes.json`).

## Open files

none.

## Facts

From the preflight probes (`sayStands` over `buildLog`, 2026-12-19):

- The act's sentence is *NAME «payload» VERB*: subject `z` + the agent's name, the payload as an opaque span on `d` (`d<src/a.ts>`, glossed `d-OPAQUE["src/a.ts"]`), the verb on `v-…l`. A `/ɡ/` span after the verb does not parse.
- The agent is named by an Ageben name word (`azozon`): a policy turn names it in a role (`zazozon d<src/a.ts> varuyol hwuval.`, the say's `who` is `rules`), and a person reaches it by name in a role or with a call and *you* (`yazozon zawan d<src/a.ts> varuyol hwuvam.`; a later turn's `zawan` keeps the call). Every case of the verdict table came out as expected with it. A log speaker key does not work as the agent's id: a question's `zuwen` is the constant `speaker`, and *you* to another speaker fits only once that speaker has spoken. A call with an opaque name (`y@<claude>`) writes the listener as `z("y@<claude>")`, which does not fit `z@<claude>` (`lit("claude")`): a gap, left out of this story.
- A payload holding `>` cannot be written as an opaque span (the parser rejects it), so the check fails closed on it.
- A sentence with a span before the verb that has no row (`zazozon g<x> varuyol hwuvam.`) is logged and comes back in `sayStands`'s `left` as `word.family.writingSpan` / `noRow`.
- `sayStands` from `solve-browser.ts` (lazy solver) bundles into the agent bundle and runs from outside the repo (probed with esbuild under the bundle's options: ~3 MB, `verdict` returned).
- Roots: read `ayebe` (*eye*, `v:see`), write `aruyo`, run `uyugo` (*play-button*), send `oboha` (*post-box*, aliases *send*).

## Decisions settled

1. **The agent's id is an Ageben name word** (Autonomous, Code shape): the probes show names fit every say record a policy or a person writes, and a speaker key fits none from a policy.
2. **Read takes `ayebe` (*eye*, v: *see*), run takes `uyugo` (*play-button*: it begins the action)** (Autonomous, following decision 10 of `agent-tool-permissions.md#open-decisions`): the nearest senses in the lexicon; a follow-up each.
3. **A refused solve (program too large, Clingo failure) denies, with the reason** (Autonomous, following `agent-tool-permissions.md#library`'s *failing closed*).
4. **A payload the span cannot hold (`>`) denies, with the reason** (Autonomous, failing closed).
