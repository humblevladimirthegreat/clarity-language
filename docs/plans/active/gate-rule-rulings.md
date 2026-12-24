# Handoff: gate-rule-rulings

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight)
**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

Both ideas hold, by the code: `gate` in `src/generic-ui/host.ts` passes no `folders` and only `/d/` and `/b/`, and `leftTurns` in `src/agent/permissions/check.ts` names a stacked rule `token.force (noRow)` alone.

- D1 (every idea is built or dropped): C1, C2, C3; open
- D2 (a read in a banned folder is held back by relative path, absolute path, link, and from a list): C1; open
- D3 (`yel dar z<notes> vovonal.` under a ban on reading and on its own verb): C2; open
- D4 (`yul yal … hwovul` is a *norm* alone, and is named with its reason): D4a the kind, C3; D4b the reason in `unread` and `unreadRules`, C4; open
- D5 (`permission-consent.md#say-words`, its row and `ageben-spec.md#statement-kinds`): C3; open
- D6 (each review-later decision has its commit and ledger line): C1, C2, C3, C4; open
- D7 (`engine-diff -- --diff` changes only statement kinds): C5; open
- D8 (`round-trip -- --check`): C5; open
- D9 (`npm run build`): C5; open
- D10 (`npm test`): C5; open
- D11 (`verify -- --changed`): each cluster; open

Clusters:

- C1 (D1, D2, D6): landable
- C2 (D1, D3, D6): landable
- C3 (D1, D4, D5, D6): landable
- C4 (D1, D4, D6): landable
- C5 (D7, D8, D9, D10, D11): landable

Forecast: one to two phases. The files are about 50k tokens to read, C1 and C2 share the host, and C3 and C4 are small.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2, D6, D11), folders and spellings (decisions 2 and 3): `src/generic-ui/adapter.ts`, `src/generic-ui/filesystem.ts`, `src/generic-ui/values.ts`, `src/generic-ui/host.ts`, `src/generic-ui/filesystem.test.ts`, `docs/meta/generic-ui.md`
2. C2 (D1, D3, D6, D11), a query's input (decision 1): `src/generic-ui/manifest.ts`, `src/generic-ui/manifest.test.ts`, `src/generic-ui/host.ts`, `src/generic-ui/fixtures/filesystem.json`, `src/agent/permissions/act.ts`, `src/agent/permissions/command.ts`, `src/generic-ui/filesystem.test.ts`, `docs/meta/generic-ui.md`
3. C3 (D1, D4, D5, D6, D11), a say word under a command or prohibition (decision 4): `src/interpret/kinds.ts`, `src/interpret/kinds.test.ts`, `src/spec/ir.test.ts`, `src/spec/fixtures/ir.spec.ab`, `src/grammar/knowing/say.ts`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/intermediate/more-turn-words.md`, `docs/meta/ageben-spec.md`, `docs/meta/interpreter.md`
4. C4 (D1, D4, D6, D11), the reason in the report (decisions 5 and 6): `src/agent/permissions/check.ts`, `src/agent/permissions/check.test.ts`, `src/generic-ui/host.ts`, `src/generic-ui/host.test.ts`, `docs/meta/agent-permissions.md`, `docs/meta/generic-ui.md`
5. C5 (D7, D8, D9, D10, D11), the landing: `docs/backlog/agent-decisions.tsv` and the checks

## Open files

none

## Facts

- The filesystem server resolves a relative path against each folder it was given, expands `~`, and follows a link that stays inside its folders.

## Decisions settled

The story settles its six decisions (`gate-rule-rulings.md`, *Decisions settled*): 1 to 5 are review later and each lands in a commit of its own with its ledger line; 6 is autonomous and lands with 5. Code shape, autonomous: the act of decision 1 is named on the query's parameter in the binding file, beside `from`, so that it says which input it is about.
