---
{
  "epic": null,
  "after": [],
  "related": [
    "rulings-realizer-variants-claims-frames"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
Run the variant round-trip check in the build, so `verify` and the runner's gate catch a rise in `src/round-trip/variant-ratchet.json` when the change that causes it lands, and widen the scoped selection of the doc-example ratchet test to the parser and the grammar rows.

**Design authority:** the build job, the scope rule, the ratchet note and the documentation changes below, and only those. No reading, form, realizer rule or ratchet count changes, except the one accepted key step 3 names.

## Why

The doc-example ratchet is a test (`src/round-trip/round-trip-ratchet.test.ts`, about 11 s), so the gate's full `npm test` holds it. The variant ratchet (`npm run round-trip -- --variants --check`, about 105 s) has no test, no build job and no scope rule: it runs only when a story's Definition of Done names it. `rulings-realizer-places` landed rises that way, and the open stories `rulings-realizer-labels`, `rulings-realizer-unread-forms` and `rulings-realizer-placement` each need the check to pass, while `rulings-realizer-gaps` and `rulings-realizer-doc-residue`, which run before them, never run it. A trip's result depends on the parser and rows, the reader, the realizer and the corpus (grammar page examples and lexicon data), so the check is selected by those inputs, not by realizer changes alone.

Separately, `changedScope` (`scripts/lib/changed-scope.ts`, `ROUND_TRIP_FOLDERS` about line 137) selects the doc-example ratchet test in `verify --changed` only for code under `src/interpret/`, `src/realize/` and `src/round-trip/` (plus its recorded reads: the lexicon CSVs, `docs/grammar/`, and `src/parse/default-tables.ts`, which it imports). A change elsewhere in `src/parse/` or under `src/grammar/` meets it only at the gate.

## The change

1. **A build job.** Add `round-trip variants` to `BUILD_JOBS` in `scripts/lib/build-jobs.ts` (the jobs list, about lines 93 to 140), running `scripts/round-trip.ts --variants --check` with `tsx` as the other jobs do. Leave it to the build job cache (`docs/meta/test-caches.md#build-job-cache`), so it is skipped (`↷ round-trip variants (cached)`) when its inputs are unchanged, and record its reads with `npm run build-job-reads -- --write "round-trip variants"`. Its failure output must give `verify` one key per rise or lost ok trip, under the job's label, so `verify` reports only rises new against the baseline: read how `verify` turns a job's error lines into keys (`scripts/verify.ts`) and shape the check's failure lines (`checkRatchet`, `src/round-trip/round-trip.ts` about line 288) to fit, with a test. Confirm that `verify --since main` and the gate's `verify --since main --reuse` (`phaseGate`, `scripts/lib/run-queue-phases.ts`) run the job when its inputs changed. If the record shows the check reading `tmp/` outside `tmp/cache/` (a saved earlier run it compares with), the job would always run, about 105 s a build: give `--check` no such read, or a flag that skips it, so the job can be cached. The runner calls `verify` as a fresh process, so the runner needs no reload.
2. **The scope rule.** Add `src/parse/` and `src/grammar/` to `ROUND_TRIP_FOLDERS`, update its doc comment, and cover both in `scripts/lib/changed-scope.test.ts`.
3. **Main passes first.** Measure `npm run round-trip -- --variants --check` at the start, since `rulings-realizer-gaps` may have moved counts. On 2026-12-17 its one failure was the new key `joinSeries:u:standalone` (1 trip, `yel thur zazozon vowurol.`, `gap:noParse`), which `rulings-realizer-variants-claims-frames` names and fixes. Record it with `npm run round-trip -- --variants --lower --accept joinSeries:u:standalone --reason …`, the reason naming that story, so the key is held at 1 and any further rise still fails; that story's fix lowers it to 0 and the next `--lower` drops the note. Sort any other rise as `docs/meta/realizer.md` says: a new text is coverage, accepted; a listed ok trip that no longer round-trips is a regression, which this story does not accept. Lower everything that fell.
4. **The rule and the help text.** In `docs/meta/realizer.md` (the ratchet rules, about lines 52 to 60), rule 7 gains the case step 3 uses: a key the ratchet has never held whose failing trips an open story names may be accepted, its reason naming that story. Say there that the build runs the variant check. In `scripts/round-trip.ts`, the `--accept` help (about line 79) still says a new key is refused; make it match `lowerRatchet` and the rules.

## Follow-up items

- 2026-12-17 (`rulings-realizer-places`, phase 3; user): `npm run round-trip -- --variants --check` still fails on `main` on one new key, `joinSeries:u:standalone` (1: `yel thur zazozon vowurol.`, `verb-and-stance-joins.md:514`, `gap:noParse`), which `--lower` cannot add and `--accept` refuses; the other rises were accepted as coverage in `src/round-trip/variant-ratchet-notes.tsv`. The trip is one of the ten `rulings-realizer-variants-claims-frames` names, but `rulings-realizer-labels`, `-unread-forms` and `-placement` run first and each needs `--variants --check` to pass, so the first of them meets it. No test runs the variant check; consider having the runner's gate run it once it passes.
- 2026-12-17 (`rulings-realizer-places`, phase 3): **urgent:** a check fails on main. The variant ratchet is behind on `main`: at `d291e6604`, `npm run round-trip -- --variants --check` fails with `edge:force` 53 → 70, `hookJob:span` 41 → 42 and a new key `joinSeries:u:standalone` (1: `yel thur zazozon vowurol.`, `verb-and-stance-joins.md:514`), and 18 new ok trips of `notional.md` and `say-reasons.md` are unrecorded. The story's branch shows the same trips and adds none, so it left the ratchet as it was. No test runs the variant check, so a story that changes a page's examples can land with it risen: sort the rises (`tmp/logs/round-trip-variants-check.log` after a run), then `--variants --lower`, and consider having the runner's gate run the check.

## Definition of Done

- `npm run build` runs a `round-trip variants` job that fails on a variant-ratchet rise or a lost ok trip, and prints `↷ round-trip variants (cached)` when its inputs are unchanged; its record is in `scripts/lib/build-job-reads.json`.
- A test shows each rise and lost ok trip of the variant check becoming its own `verify` key under the job's label.
- `changedScope` selects `src/round-trip/round-trip-ratchet.test.ts` for a code change under `src/parse/` and under `src/grammar/`, with a test.
- `npm run round-trip -- --variants --check` and `npm run round-trip -- --check` pass on the branch, and the handoff names each key lowered or accepted, with its reason.
- `docs/meta/realizer.md` says the build runs the variant check and states the accept case of step 4, and the `--accept` help of `npm run round-trip` matches `lowerRatchet`.
- `npm run verify -- --since main` passes.
