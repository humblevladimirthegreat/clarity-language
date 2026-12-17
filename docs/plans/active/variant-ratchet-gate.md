# Handoff: variant-ratchet-gate

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 (build job, cached, recorded): C2.
- D2 (each rise and lost ok trip its own `verify` key, with a test): C1.
- D3 (`changedScope` selects the ratchet test for `src/parse/` and `src/grammar/`): C2.
- D4 (`--variants --check` and `--check` pass; keys lowered or accepted named here): C3.
- D5 (`docs/meta/realizer.md` and the `--accept` help): C1 (help), C4 (doc).
- D6 (`npm run verify -- --since main` passes): C4, at the phase end.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C3, the variant ratchet on the branch: `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv` (written by `npm run round-trip -- --variants --lower [--accept KEY --reason …]`). Settles D4.
2. C1, the check's failure lines: `src/round-trip/round-trip.ts:288-318` (`checkRatchet`), `src/round-trip/round-trip.test.ts`, `scripts/round-trip.ts:55-90,236-241` (help, `--check` printing), `scripts/lib/verify.test.ts` (keys test). Settles D2 and the help half of D5.
3. C2, the job and its selection: `scripts/lib/build-jobs.ts:93-140`, `scripts/lib/build-job-reads.json`, `scripts/lib/changed-scope.ts:130-140` (`ROUND_TRIP_FOLDERS`), `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts:397-445` (`runChanged`, so `--since` runs the job when its build-cache key is not a pass). Settles D1, D3.
4. C4, docs: `docs/meta/realizer.md:52-62`, `docs/meta/testing.md` (build job cache, if it lists jobs). Settles the doc half of D5; then the full verify and `verify --since main`, D6.

## Open files

none.

## Facts

- `verify` keys a failed job's lines with `lintKeys` (`scripts/lib/verify.ts`): a header line keys as `label | <its first clause, digits as N>`, an indented line as `label | <header context> | <text>`; every non-noise line of a failed job is a key.
- `verify --since` runs scoped jobs (`scopedJobs`, `LINT_JOBS`) without the build job cache; the build (`scripts/build.mjs`) uses `planJobs` / `saveResults` of `scripts/lib/build-job-cache.ts`.
- `lowerRatchet` already accepts a key the file never held (`new → N` note); only the help text says otherwise.

## Decisions settled

none yet.
