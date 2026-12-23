# Permission tool word roots

**Status:** IN PROGRESS, 2026-12-23, phase 1.

**Landable cut:** none (no cluster is on the branch yet).

## Work map

- D1 (the permission and generic UI tests, with a *read* grant that allows and a *see* grant that does not): C1, open
- D2 (`vayebel` and `vuyugol` stay only where they mean seeing or pressing play): C1, open
- D3 (`engine-diff -- --diff`): C1, open
- D4 (`round-trip -- --check`): C1, open
- D5 (`npm test`): C1, open
- D6 (`npm run build`): C1, open
- D7 (`verify -- --changed`): C1, open

Clusters:

- C1 (D1, D2, D3, D4, D5, D6, D7): landable. The two compound rows and what they regenerate, the sense tables, the spelled lines and the two pages; ~56k by `outline --cluster`.

Forecast: one phase, as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6, D7): `data/lexicon-compounds.csv`, `src/agent/permissions/act.ts`, `src/agent/permissions/readback.ts`, `src/agent/permissions/canonical.test.ts`, `src/agent/permissions/check.test.ts`, `src/agent/permissions/question.test.ts`, `src/agent/permissions/readback.test.ts`, `src/generic-ui/fixtures/filesystem.txt`, `src/generic-ui/filesystem.test.ts`, `docs/meta/agent-permissions.md`, `docs/meta/generic-ui.md`

## Open files

None.

## Facts

- `rootOf` in `src/realize/words.ts` already finds a dictionary compound by its gloss (`senseLeaf` with the sense *read* gives `v-read`, root `analayebe`), so the story's step 3 needs no new function: `act.ts`, `readback.ts` and `host.ts` already share `rootOf`. Only comments and the error text say *published root*.
- `vayebel` in `src/generic-ui/mcp-apps.test.ts` is the wizard's *look*, which means seeing, and stays.
- Approach check: three words of one recipe: kept, each is one table cell and all three are in C1.

## Decisions settled

- The user settled the story's five decisions on 2026-12-23, each by option (a).
- Lexicon detail (autonomous): the entries' labels are *run-program* (*program* on *play-button*) and *command* (*laptop* on *traffic-light*, read as *directive*). *run* and *launch* are senses of other roots, and `compound-fill check` finds neither new label taken.
