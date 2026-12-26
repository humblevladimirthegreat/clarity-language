/**
 * The cases a slow test file leaves to `npm run full-check` (docs/meta/testing.md#full-check-cases): `npm test` runs the
 * few the file names, and a run with {@link EVERY_CASE_ENV} set runs them all.
 */

/** Set, each test file that leaves cases to the full check runs every one. It turns the result cache off (`CACHE_OFF_ENV`, test-cache.ts). */
export const EVERY_CASE_ENV = "TEST_EVERY_CASE";

/**
 * The cases of `cases` to run now: all of them with {@link EVERY_CASE_ENV} set, else those `kept` names, each with why
 * `npm test` keeps it. A case nobody named is so left to the full check. Throws on a kept name no case has, which would
 * otherwise drop out of `npm test` unseen.
 */
export function casesToRun<T>(cases: readonly T[], nameOf: (one: T) => string, kept: Readonly<Record<string, string>>, env: NodeJS.ProcessEnv = process.env): T[] {
  const names = new Set(cases.map(nameOf));
  const gone = Object.keys(kept).filter((name) => !names.has(name));
  if (gone.length) throw new Error(`no case is named ${gone.map((name) => `\`${name}\``).join(", ")}: name a case the file still has, or drop it from the kept ones`);
  return cases.filter((one) => env[EVERY_CASE_ENV] || Object.hasOwn(kept, nameOf(one)));
}
