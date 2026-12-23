# store-admission: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: C1. `src/knowledge/admission.ts`, by type and by the pack a batch is for.
- D2: C1. A say record over the `@ id`, read by `checkPermission` as a command.
- D3: C1. `src/knowledge/layer.ts`.
- D4: C1. `sameReadings` over the live entries; the denial read at the match.
- D5: C1. `clashes` and `follows` on `sliceFor` of the entry, tested on the wizard pack.
- D6: C2. `docs/meta/knowledge-store.md`.
- D7: C1 and C2, each checked with `npm run verify -- --changed`.

- C1 (D1, D2, D3, D4, D5): landable. The layer, the gate and their tests: about 45k.
- C2 (D6, D7): landable. The meta page and its row in `AGENTS.md`: about 10k.

Forecast: one phase.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `src/knowledge/store.ts`, `src/knowledge/layer.ts` (new), `src/knowledge/admission.ts` (new), `src/knowledge/admission.test.ts` (new), `src/browser-entries.test.ts`.
- C2 (D6, D7): `docs/meta/knowledge-store.md`, `AGENTS.md`.

## Open files

None.

## Facts

- `checkPermission(turns, { claim, agent, roles: { object: { payload: id } } }, { tables })` reads `d<id> vowurolom hwuvam.` (`d-OPAQUE["id"] | v-have-in-use | h-episode-event-ALLOW-said`) as a grant, and `hwuvum` or `huvum hwuvam` as taking it back.
- An entry that denies on a noun or a quality (`z-{lion} | [g-guard | g-not]`) has the `commitment` `yes` of its own; the matcher's path from the claim without its denial (`positive`, `src/interpret/solve-questions.ts`) gives `denial`.
- `follows` answers `yes` for *X, Hibiscus says* when the store holds X, since the solver claims a told sentence plainly.

## Decisions settled

- **How a confirmation is said** (autonomous): the confirmer says the agent may have the entry in use, so it is one more grant of the permissions state and needs no reader of its own.
- **When a confirmation counts** (autonomous): only from the confirmer, and only when said after its batch was proposed, so a record about a dropped entry never confirms another one with the same id.
- **Methods** (autonomous): confirmed by the user as rules are, the stricter reading of decision 1 and what `ageben-agent.md` recommends with real tools.
- **The wizard exemption** (autonomous): it goes by the pack a batch is proposed for, which the caller names, never by what the batch says of itself.
- **An entry the gate asks about** (autonomous): one that denies a stored claim or clashes has not passed the gates, so it waits for the confirmer whatever its type and world.
- **A told claim and a tool** (autonomous): neither goes to the solver: a source's claim is not the store's, and the solver concludes nothing from a tool's line.
