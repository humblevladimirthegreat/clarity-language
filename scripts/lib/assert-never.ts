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
    shown = String(value);
  }
  throw new Error(`unexpected ${what}: ${shown}`);
}
