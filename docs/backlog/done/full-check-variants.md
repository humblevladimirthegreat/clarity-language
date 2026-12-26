---
{
  "epic": "full-check.md",
  "after": [
    "full-check-age"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "check",
  "audit": "review"
}
---
Moves the round trip of the variant corpus out of the build and into `npm run full-check`, as `full-check.md#moves` says.

The build runs `npm run round-trip -- --variants --check` as its `round-trip variants` job whenever the parser, the rows, the reader, the realizer or an example changed. The round trip of the doc examples themselves stays in `npm test` (`src/round-trip/round-trip-ratchet.test.ts`), with its own ratchet.

**The change.**

1. The job leaves `BUILD_JOBS` (`scripts/lib/build-jobs.ts`), `NOT_SCOPED` (`scripts/lib/changed-scope.ts`) and `build-job-reads.json`, and becomes the `round-trip-variants` entry of `scripts/full-check.ts`. Its failures are the lines the job printed: a key that rose or is new, and a listed trip that is no longer ok.
2. What only the job used goes with it: the inherited-from-main keys of `scripts/verify.ts`, `scripts/lib/variant-fork-record.ts` with its test, and `VARIANT_FORK_STORE` (`scripts/lib/shared-store.ts`). `npm run -s deps -- --uses NAME` shows what is left with no user.
3. **The ratchet's own rule changes with it.** A story that changes the realizer no longer has to settle the variants' ratchet. The full check's refill writes a `fault` story for a rise and a `baseline` story for a fall worth locking in. `docs/meta/realizer.md`, `parser-pipeline.md` and `conducting.md` say when the variants run today, and each is brought in line.
4. Before the job leaves, run it once: `main` must pass it, so that the first pass recorded for the check is a true one.

## Definition of Done

- No build and no `verify` runs the variants, and `npm run full-check -- --check round-trip-variants` does.
- A test shows that a rise in one key and a lost ok trip each become a failure of that check that names the key or the trip.
- `npm run -s deps -- --uses` finds no declaration left that only the job used.
- No page under `docs/meta/` and no agent definition says that the build or `verify` runs the variants.
- `scripts/lib/full-check-passes.json` holds a pass for `round-trip-variants`.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
