# A thing whose kind nobody knows passes a rule about a kind

**Status:** IDEA, 2026-12-28. Found by `engine-follow-ups-2026-12-28`, phase 1.

**Related:** [generic UI](../../../meta/generic-ui.md), [plan executor](../../../meta/plan-executor.md); code `src/generic-ui/host.ts` (`itemsFor`, `kindOf`, `isOfKind`), `src/generic-ui/adapter.ts` (`About`), `src/game/application.ts` (`raw`).

## Problem

The wizard's world gives the values of a query no kind. So a person's *don't* about a kind of thing is not kept for a set that a query found with no noun, and nothing says so:

- With a ban on going to a room (`zezuyon vavobol oel blurahal hwuvul.`), *go to everything Alazun holds* (`yol vavobol oel blual gwedohurol blalazun.`) goes to a study, when the lookup answers with one.
- With a ban on carrying bells, `yol dual gwedohurol blalazun velobal.` carries one.
- The other way round, *every bell that Alazun holds* also takes his magnifier, since a value counts as of a kind when `isOfKind` only doesn't say no.

A bare kind, *every room*, a list of rooms and *every room that Alazun holds* are all held back (`src/plan/driver-world.test.ts`).

## Sketch

- (a) The adapter also gives the noun of each value, and `kindOf` uses it. The ban then holds, and so do noun filters and yes/no answers.
- (b) The driver asks *may I?* for a member of unknown kind, as `plan-executor.md#permission` does for an answer of unknown kind. This covers plans only.
- Recommended: (a), with (b) for an application that gives no noun (medium).

## Open questions

1. Does the application's format change for (a), or is a noun something the host may ask for with a query?
