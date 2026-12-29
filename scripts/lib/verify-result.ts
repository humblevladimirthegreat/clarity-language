/**
 * The result file `npm run verify` writes for the runner's gate, when `VERIFY_RESULT` names one (`checkResultSchema`,
 * .runner/node_modules/story-runner/docs/project-settings.md#checks): each new key with the files it names, and whether a reused full run stands for
 * the whole check. A verify that crashes writes none, so the gate takes its whole failure as one.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { z } from "zod";

import type { checkResultSchema } from "../../.runner/node_modules/story-runner/src/exports/checks.ts";
import { jobOf, type ErrorKey } from "./verify.ts";

/** The variable that names the file; `.runner/project.json` fills it in. */
export const RESULT_ENV = "VERIFY_RESULT";

/** A result as it is written, its defaults left out. */
export type VerifyResult = z.input<typeof checkResultSchema>;

/** The files a new key names: its context, when that is a path, then every place its line was printed for (`FILE:LINE`, `FILE(LINE,COL)`). */
export function keyFiles(key: ErrorKey, places: readonly string[]): string[] {
  const context = key.split(" | ")[1] ?? "";
  const files = places.map((place) => place.replace(/(?::\d+)+$/, "").replace(/\(\d+,\d+\)$/, ""));
  return [...new Set([...(/^\S+\.(?:md|ts|tsx|vue|csv|tsv|json|mjs|js)$/.test(context) ? [context] : []), ...files])];
}

/**
 * The errors of a verify that failed: its new keys `fresh`, a `test` key left to the full `npm test` that follows; the
 * changed test files with no current doc-reads record, `unrecorded`, which count whoever owns them; and, when nothing
 * else explains the failure, the jobs it never reached, `missed`.
 */
export function verifyErrors(fresh: readonly ErrorKey[], locations: ReadonlyMap<ErrorKey, readonly string[]>, { unrecorded = [], missed = [] }: { unrecorded?: readonly string[]; missed?: readonly string[] } = {}): NonNullable<VerifyResult["errors"]> {
  const keys = fresh.map((key) => ({ message: key, files: keyFiles(key, locations.get(key) ?? []), ...(jobOf(key) === "test" ? { later: true } : {}) }));
  const files = unrecorded.join(" ");
  return [
    ...keys,
    ...(unrecorded.length ? [{ message: `${unrecorded.length} changed test file(s) with no current doc-reads record: ${files}; run \`npm run test-doc-reads -- --write ${files}\` and commit the record`, files: [...unrecorded], always: true }] : []),
    ...(!keys.length && !unrecorded.length && missed.length ? [{ message: `did not run: ${missed.join(", ")}` }] : []),
  ];
}

/** Writes `result` at `file`; nothing without one, as in a verify nobody asked a result of. */
export function writeVerifyResult(file: string | undefined, result: VerifyResult): void {
  if (!file) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
}
