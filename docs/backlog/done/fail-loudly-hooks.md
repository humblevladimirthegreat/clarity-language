---
{
  "epic": "fail-loudly.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
The guard hooks fail closed: a hook that crashes blocks the call and says why, instead of exiting 0 and letting it through. Design: `fail-loudly.md#helpers` (`failClosed`); findings: `fail-loudly.md#findings-hooks`.

## Definition of Done

- `scripts/hooks/` has a `failClosed(main)` wrapper: on a throw it prints the error to stderr and blocks the call with a reason that names the hook and the error.
- Every hook in `scripts/hooks/` whose body was wrapped in a catch that ends in `process.exit(0)` runs under `failClosed`; no hook exits 0 from a catch.
- `deny-run-queue.mjs` keeps `null` for an absent store or record, and denies a claim, with the error in the reason, when `store.db` cannot be read or parsed.
- Tests: a hook whose body throws a `TypeError` blocks the call with the error in its reason; `deny-run-queue` with an unreadable store denies the claim.
- `npm run verify -- --changed` passes.
