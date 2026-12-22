# Handoff: generic-ui-two-applications

**Status:** IN PROGRESS, 2026-12-22, phase 1 preflight.
**Landable cut:** none (nothing built yet).

## Work map

- D1 (narrowing by the records: a role's kind, a need, a query in the act's application first): C1, open.
- D2 (narrowing by a wish or a decision): C1, open.
- D3 (narrowing by a turn that names the application; the same form answers the ask): C1, open.
- D4 (a tie asks which application, by name word, and runs nothing before the answer): C1, open.
- D5 (a tie never runs both, by test): C1, open.
- D6 (`docs/meta/generic-ui.md`): C2, open.
- D7 (`engine-diff --diff` shows no reading changed): C2, open.
- D8 (`round-trip --check` and `npm test`): C2, open.

- C1 (D1, D2, D3, D4, D5): not landable (`docs/meta/generic-ui.md` still says two applications are `beyond`).
- C2 (D6, D7, D8): landable.

Forecast: one phase (C1 and C2 together about 75k by `outline --cluster`), as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5): `src/generic-ui/narrow.ts` (new) and its test `src/generic-ui/two-applications.test.ts` (new), `src/generic-ui/host.ts`, `terms.ts`, `query.ts`, `described.ts`, `values.ts`, `test-apps.ts`, `host.test.ts` (the two-applications test, now `beyond`), `src/interpret/host.ts` (`HeldRefusal` takes the line to show) and `src/interpret/run.ts` (`question` shows it).
2. C2 (D6, D7, D8): `docs/meta/generic-ui.md`, `docs/meta/interpreter-hosts.md` (a refused question's own line), then the checks.

## Open files

None.

## Facts

- A grant names a folder as `gwedovonal bl<F>` (*that F holds*): an adjective whose `values` are `built: role`, `part: object`, with `ovona` (contain) as its root, hosting the holder. The same words on a role's noun, on a blank (`dar gwedovonal blavonan`) and as a short reply (`gwedovonal blobohan.`, on `/g/`) name an application.
- The ask: `yel gwedovonal blobohan blovonan blel.` (`y-question | [g-pair-patient-contain | [bl-Obohan | bl-Ovonan | bl-or-exactly-one]]`).

## Decisions settled

- **The person's own word for this command beats the ranking and the stated preference** (autonomous, code shape). The epic lists the steps in order, but a query in the act's own application, or an old wish, must not beat an application the person names now. A record that rules an application out still holds: a named one that is ruled out makes the turn `beyond`, and no other runs in its place.
- **A rule-out only tells applications apart** (autonomous). When every application would be ruled out, none is: with one application the host does not evaluate needs or kinds either, and the tool's own refusal is the turn's.
- **A need rules an application out when the log denies it** (autonomous). What nobody said rules nothing out.
- **What a preference is** (autonomous). The person's own wish or decision about the same act, with the application as its doer (`thalom zobohan vobohal.`) or as what holds a thing in it. The latest one stands; a denied one takes back an earlier one for that application.

## Decisions for the user

None.
