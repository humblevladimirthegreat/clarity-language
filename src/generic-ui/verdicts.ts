/**
 * How the gate settles one call from the check's results on each act the call is asked about: one act for each spelling
 * of a path in it (docs/meta/generic-ui.md#the-gate).
 */
import type { PermissionResult } from "../agent/permissions/check.js";

/**
 * The result that forbids the call, if one does. The acts are one act under several names, so a ban that a later leave
 * took back under one name holds under none: *nothing in notes may be read*, then *notes/a.txt may be read*.
 */
export function forbidding(results: readonly PermissionResult[]): PermissionResult | undefined {
  const withdrawn = new Set(results.flatMap((r) => r.records.flatMap((d) => d.withdrew ?? [])));
  return results.find((r) => r.basis === "forbidden" && r.records.some((d) => d.say && !withdrawn.has(d.reading)));
}

/** The result that decides a call nothing forbids: a leave under any name is enough, then a question to ask, then silence. */
export function deciding(results: readonly PermissionResult[]): PermissionResult {
  const left = results.filter((r) => r.basis !== "forbidden");
  return left.find((r) => r.verdict === "allow") ?? left.find((r) => r.verdict === "ask") ?? left[0]!;
}
