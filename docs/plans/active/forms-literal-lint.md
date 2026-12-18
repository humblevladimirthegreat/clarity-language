# forms-literal-lint: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).

## Work map

- D1 (the lint reports no finding): C1 and C2.
- D2 (`Ending` and `SpeechMarker` hold no spelling): C1.
- D3 (the build fails a form literal): C3.
- D4 (grammar tables states the by-id rule and the lint; the lint's messages cite it): C4.
- D5 (what the build checks names the lint): C4.
- D6 (`engine-diff --diff` gives zero differences): C1 and C2, checked at the phase's end.
- D7 (`verify --changed` passes): every cluster.

Forecast: one phase (C1 and C2 about 35k by `outline --cluster`, C3 and C4 slices of about 10k); `size` 1 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- **C1, the spoken number markers.** New `src/grammar/forms/number-marker.ts` (`form.numberMarker`), `src/forms/tables.ts`, `src/grammar/forms/span-endpoint-kind.ts`, `src/grammar/types.ts` (`FormTable.members` readonly), new `src/parse/number-marker.ts`, `src/parse/types.ts:28-37`, `src/parse/gloss-leaf-number-label.ts` (`MARKER_SPEECH`, `blankCandidates`), `src/parse/number-body.ts:12-25,128-132`, `src/parse/resolve.ts:195-203`, `src/parse/mark-context.ts:124-128,191-198`, `src/parse/morph-gloss-labels.ts:431-485`, `src/round-trip/fields.ts:67,108`. Settles D1 (the marker findings) and D2.
- **C2, `rth` and the restrictors.** `src/parse/classify.ts:62-92,164-171,201-208`, `src/parse/morph-gloss-labels.ts:225`, `src/realize/body-stand-in.ts:64,94-98`, `src/realize/claim.ts:483`, `src/realize/link-stand-in.ts:16`. Settles D1 (the rest), and with C1 D6 (`engine-diff --diff` zero).
- **C3, the lint in the build.** `package.json` (`lint:form-literals`), `scripts/lib/build-jobs.ts:98`, `scripts/lib/changed-scope.ts:59`. Settles D3.
- **C4, the docs.** `docs/meta/grammar-tables.md` (a by-id section after `#inventories`, line 118), `docs/meta/doc-style.md#what-the-build-checks`, `scripts/lint-form-literals.ts:2,133`. Settles D4 and D5; D7 (`verify --changed`) holds once every cluster is in.

## Open files

None yet.

## Facts

- `formOfJob`, `jobOfFormIn`, `membersByJob`, `perInventory`, `defaultFormInventory` are in `src/forms/inventory.ts`; a `form.*` part is held by the inventory (`membersByJob(inventory, "form.digit")`) but has no type in `src/grammar/sets.generated.ts`.
- `parser.SPAN_ENDPOINT_KIND` holds the spoken markers `ra` `ru` `ro` `ruo` `re` `roe` `rue` (jobs `plusSpoken`, `minusSpoken`, `rankSpoken`, `rankFromEndSpoken`, `labelSpoken`, `labelRankSpoken`, `negativeLabelSpoken`); `rua` (`+-`, the error bound) is in no set. `ParserWordEndingConstructionsMember` is exactly today's `Ending`.
- `RESTRICTOR_CORE` is every `parser.JOIN_SERIES` member on the `concrete` or `abstract` ending, plus the one-vowel series (`and`, `or-exactly-one`, `not`, `rank/more`) on `resume`: 24 members.

## Decisions settled

1. **The spoken markers' inventory.** A new part `form.numberMarker` holds the eight spoken markers by job (`plus`, `minus`, `rank`, `rankFromEnd`, `label`, `labelRank`, `negativeLabel`, `errorBound`), the spoken members of `parser.SPAN_ENDPOINT_KIND` name it by `same`, and `SpeechMarker` is derived from it. Class: autonomous, Code shape: the epic's inventories list number markers as a form table, no spelling moves, and `rua` gets no range-end reading. The written markers stay symbols mapped to these jobs, below the lint's length.
2. **Where no inventory reaches.** A function whose callers carry no inventory takes a trailing `inventory: FormInventory = defaultFormInventory()`, read at call time; callers that hold tables pass theirs. Class: autonomous, Code shape.
3. **The restrictor cores.** `isRestrictor` reads the series' and ending's jobs instead of a list of 24 spellings; `engine-diff` proves it the same. Class: autonomous, Following the grammar.
