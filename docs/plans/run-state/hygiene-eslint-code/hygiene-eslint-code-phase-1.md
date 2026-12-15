PARKED
- Incidents: new *Decided by agent* entries (neither flagged): `eqeqeq` ignores `== null` (high); `no-unused-vars` runs on `.mjs` only, since `tsc`'s `noUnusedLocals` covers `.ts` and the core rule gave 13 false findings there (medium). Every Definition of Done item holds (D1 to D5). The park is the story's planned blocking decision on `no-floating-promises`. Two `no-control-regex` disable comments that no config used were dropped. Timings: job before 1.3 s; after 10.7 to 13.6 s cold, 0.7 s warm; type-aware 17 to 20 s cold.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 68s)
- Inefficient: one type-aware timing rerun, because the first config sent `.mjs` files through the project service and they failed to parse.

## Open decisions

1. **`no-floating-promises`**: a dependency, or custom code in its place?
   a. Add `@typescript-eslint/eslint-plugin` and a type-aware ESLint block: each build pays about 18 s, since a typed rule's result cannot be trusted from the cache.
   b. No dependency: generalize the dropped-promise rule in `scripts/lint-unused-results.ts`, which already runs in the `lint typed` job's shared TypeScript program, at almost no extra build time.
   c. Neither: land the story as it stands.
   **Recommendation:** (medium) b: the type checker already runs once per build, so a promise rule there costs nothing per build, while (a) adds about 18 s to every build.
