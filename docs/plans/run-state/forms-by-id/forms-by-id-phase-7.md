HANDOFF
- Incidents: none. The handoff told phase 7 to remove `hookJob` and `joinRelationJob` from the generator and regenerate. The generator's `HOOK_JOBS` and `JOIN_RELATION_JOBS` have to stay because `read-rows.ts` `MEMBER_JOBS` reads them, so only the unused wrappers in `src/interpret/inventory-jobs.ts` were deleted. `actRow` has no caller in `in-force.ts`: that file has its own `actRow`, not the 9 call sites the handoff named.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 85s). `engine-diff --diff` shows the same 1 known difference.
- Inefficient: the first `own-phase` call printed 45 KB (procedure and handoff together), which was saved to a file and read a second time. Making the C5c stance and polar probes ended the phase before that cluster could start.
- Same fix again: none
