/**
 * How the gate settles one call from the check's results on each act the call is asked about: its own, and a second one
 * that a query's input may name, each once for every spelling of a path in it (docs/meta/generic-ui.md#the-gate).
 */
import type { PermissionResult } from "../agent/permissions/check.js";

/**
 * The result that forbids an act, if one does, among the results for its spellings. They are one act under several names,
 * so a ban that a later leave took back under one name holds under none: *nothing in notes may be read*, then
 * *notes/a.txt may be read*. A leave for one of a call's acts takes nothing back for the other.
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

/** How the gate's reason begins for a call that no rule allows, though none bans it. */
export const NOT_ALLOWED = "not allowed";

/** How it begins for a call that a rule bans. */
export const FORBIDDEN = "forbidden";
