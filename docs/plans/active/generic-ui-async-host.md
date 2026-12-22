# generic-ui-async-host: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (handler and refer may return a promise; run, evaluate, plan and the standing orders await them): C1, open.
- D2 (a host that answers at once behaves as before: wizard and interpreter tests unchanged in what they expect): C1, open.
- D3 (a refused step whose handler answers later stops the sequence and starts its backup: a test with a delayed handler): C1, open.
- D4 (a step ends the turn with *which application?* or *may I?*, beside `refer`'s *which one?*: a test for each): C1, open.
- D5 (a short reply to any of the three resumes the command; a turn that does not reply drops it: a test for each): C1, open.
- D6 (`docs/meta/interpreter-hosts.md#the-host` states the contract as built): C2, open.
- D7 (`npm run engine-diff -- --diff` shows no reading changed): C3, open.
- D8 (`npm run round-trip -- --check` and `npm test` pass): C3, open.

- C1 (D1, D2, D3, D4, D5): landable (code and tests; the meta page lagging ties nothing).
- C2 (D6): landable.
- C3 (D7, D8): landable (checks only).

Forecast: C1 ~80k by `outline --cluster` (all the code and its tests, one cluster because the async change and the ask touch the same four modules), C2 ~5k, C3 the end checks. Two phases, as the story's `size` says: phase 1 C1, phase 2 C2 and C3 if C1 leaves too little context.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1 to D5 by id: D1, D2, D3, D4, D5): `src/interpret/host.ts` (types 84-193: `Handler`, `HandlerResult`, `Host.refer`, `Host.handler`, `Session`, `referentOf`), `src/interpret/evaluate.ts` (`referRole` 246, `membersOf` 262, `plan` 291, `evaluate` 319-411), `src/interpret/run.ts` (`TurnResult` 89, `command` 268, `boundOf` 315, `run` 381-451), `src/interpret/standing-orders.ts` (`referentsOf` 156, `fire` 213, `checkStanding` 237-261), `src/interpret/reply.ts` (`ReplyShape` 33), `src/game/engine.ts` (120-140, 250-265: a direct `host.refer!` call that reads `.kind`), tests `src/interpret/evaluate.test.ts` (`plan` calls at 161, 170, 344, 357), `src/interpret/standing-orders.test.ts` (254), a new `src/interpret/run-ask.test.ts`.
2. C2 (D6): `docs/meta/interpreter-hosts.md` (5-24, the host section).
3. C3 (D7, D8): no file; `engine-diff --diff`, `round-trip --check`, the full `verify`.

## Open files

None.

## Facts

- The loop is already async: `run`, `evaluate`, `askVerdict` and `checkStanding` are `async`, and `verdict` is awaited. What is synchronous today: `refer` in `referRole`, `membersOf`, `boundOf` and `referentOf`; `handler` in `evaluate`'s `step`; `plan`.
- A short reply after a command reads as the command's claim with the reply's words put in, force `statement` (`balazun.` after `yol bazozon varal.` reads verb `ara`, `/b/` Alazun); `yaol.` / `yuol.` read as an empty claim with a `polar` link whose `to` is the command's reading id. The interpreter's own replies are not logged, so a short reply reaches back to the person's command.
- Approach check: not called for (the work list is not several cases of one recipe).

## Decisions settled

1. **Resuming by a suspended walk.** Autonomous (code shape). When a step asks, `evaluate` returns at once with what ran so far and keeps the walk waiting on the answer; the session holds it as `pending`, and the next turn either answers it (the walk goes on from the step that asked, with the same referents) or drops it (the walk ends with no host call and no backup). A replay from the start would call `refer` again on a world the earlier steps changed.
2. **An asked turn's outcome.** Autonomous (code shape). It stays `refused`, as *which one?* is today, its reason the question's, with a new `asked` field naming the question, so a host that reads `outcome` keeps working.
3. **The rest of an asked turn waits with it.** Autonomous (following the epic's *ends the turn*): the readings after the asking command run after it resumes, and are dropped with it.
4. **A turn that does not parse keeps the question open.** Autonomous: it is not logged, so it is not a turn of the conversation; any other turn that is not a reply drops the command.
5. **An ask inside a standing order's firing is dropped,** the firing refused with the question's reason: nobody said the firing's turn. Autonomous.
6. **`referentOf` with a `refer` that answers later** gives no referent (a promise is not one string); such a host gives `referent` for `ask`. Autonomous.
