/**
 * Reading input that must exist (code-layout.md#fail-loudly): any error, a missing file included, throws an `Error`
 * that names the path. For what may truly be absent (a cache, a lock, an optional report), read with a narrow
 * `ENOENT` catch instead, tested with `hasErrnoCode`. Node only.
 */

import { readdirSync, readFileSync } from "node:fs";

/** True when `error` is a system error with one of `codes` (`ENOENT`, `ESRCH`…): the test a narrow catch rethrows the rest by. */
export function hasErrnoCode(error: unknown, ...codes: string[]): boolean {
  const code = (error as NodeJS.ErrnoException | null | undefined)?.code;
  return typeof code === "string" && codes.includes(code);
}

function failure(what: string, path: string, error: unknown): Error {
  const detail = error instanceof Error ? error.message : String(error);
  return new Error(`cannot ${what} ${path}: ${detail}`, { cause: error });
}

/** The UTF-8 text of a file the caller needs. */
export function readRequired(path: string): string {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    throw failure("read", path, error);
  }
}

/** The entry names of a folder the caller needs, in `readdirSync` order. */
export function listDirRequired(path: string): string[] {
  try {
    return readdirSync(path);
  } catch (error) {
    throw failure("list", path, error);
  }
}
