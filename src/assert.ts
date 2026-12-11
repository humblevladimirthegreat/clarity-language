/**
 * Assertions for states the code was not written for (code-layout.md#fail-loudly). Browser-safe: no Node APIs.
 */

/**
 * The exhaustiveness check for a `switch` over a union: call `assertNever(x)` in the default branch, so the type
 * checker fails when a new member is added and not handled, and a value that slips past the types at run time
 * (a hand-edited file, a cast) throws an `Error` naming it instead of falling through.
 */
export function assertNever(value: never, what = "value"): never {
  let shown: string;
  try {
    shown = JSON.stringify(value) ?? String(value);
  } catch {
    // fallback: a value JSON cannot show (a cycle, a BigInt) is still named, by String()
    shown = String(value);
  }
  throw new Error(`unexpected ${what}: ${shown}`);
}

/** Throws an `Error` with `message` unless `cond` holds; narrows `cond` for the code after it. */
export function invariant(cond: unknown, message: string | (() => string)): asserts cond {
  if (!cond) throw new Error(typeof message === "function" ? message() : message);
}
