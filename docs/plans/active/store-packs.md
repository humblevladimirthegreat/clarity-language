# Handoff: store-packs

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (a browser-safe `src/knowledge/` loads a pack, spells each line from its gloss, gives one log): C1, open
- D2 (types read from `statementKind`, `standingOf`, `commitment`; a test pins one entry of each): C1, open
- D3 (a tool entry is a function of a manifest loaded with `loadManifest`): C1, open
- D4 (the live store is what `inForce` returns; a withdrawn entry still resolves by id): C1, open
- D5 (the sidecar's fields; any other is refused): C1, open
- D6 (the root index, `widen` on and off): C1, open
- D7 (a command generates the wizard pack; every entry spells, parses and reads): C2, open
- D8 (structural search over a pack, unchanged; one query of the wizard pack): C2, open
- D9 (`docs/meta/knowledge-store.md` and its `AGENTS.md` row): C3, open
- D10 (`verify --changed` passes): C3, and each cluster before its commit

Clusters, forecast at two phases or fewer (story size 3, not far enough off to resize):

- C1 (D1, D2, D3, D4, D5, D6): landable. New `src/knowledge/` files and tests, `src/game/quests.ts` (its name slots move to a shared helper), `src/browser-entries.test.ts`.
- C2 (D7, D8): landable. New `src/game/pack.ts`, its test, `scripts/wizard-pack.ts`, `data/packs/wizard/`, `package.json`, `src/game/live.ts` (exports its tables).
- C3 (D9, D10): landable. New `docs/meta/knowledge-store.md`, `AGENTS.md`, `docs/meta/wizard-game.md`.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6): `src/knowledge/`, `src/game/quests.ts`, `src/browser-entries.test.ts`
- C2 (D7, D8): `src/game/pack.ts`, `src/game/pack.test.ts`, `src/game/live.ts`, `scripts/wizard-pack.ts`, `data/packs/wizard/`, `package.json`
- C3 (D9, D10): `docs/meta/knowledge-store.md`, `AGENTS.md`, `docs/meta/wizard-game.md`

## Open files

none

## Facts

- Every line of `actions-wizard.txt` glosses (`morphGlossLine`) and spells back (`glossToAgeben` with `bareGlossIndex`) as itself, less the final period.
- A log keeps readings only for the turns in its window, so a pack's log is made of one-turn logs joined, each entry read alone.
- `statementKind` gives `fact` for a denial, an ability (*can*) and an *if* claim, whose `commitment` is `denial` or `no`: the epic's typing table names none of them.

## Decisions settled

- **What the typing table leaves out** (review later, medium): a `fact`-kind entry is a rule when a step is `scoped` or `conditional`, and otherwise a fact, whatever its commitment. Each entry carries its `commitment` and its owner, so only a `yes` with no owner is used as the bare claim. An entry that no row types is refused at load. Options were to refuse denials, abilities and *if* claims, which would leave out most core rules of the next story, or to keep them with no type, which no search by type would find.
- **A pack's files** (review later, medium): `data/packs/<name>/` holds `pack.json` (name, layer, roots, closed), `*.gloss` entry files, a `<file>.binding.json` beside an entry file that makes it a manifest, and `sidecar.json`. A name in a gloss is a `{concrete}` slot, as in wizard content.
- **An entry reads alone** (autonomous): a neighbour never changes what an entry says, as its identity by meaning will need.
- **The wizard pack's facts** (autonomous): the player is the pack's speaker (*I*), as the sandbox's default player is; what a thing can have done to it, its kind and its size are facts too, since the pack's world is closed and the tools' needs ask for them.
