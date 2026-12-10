/**
 * Reading an old plan (from before phase owners: units, waves, a phase list), read-only, for the tools that still
 * read old runs: `run-stats` and `token-report`. Nothing writes such a plan any more.
 */
import { assertNever } from "./assert-never.ts";
import { findPhase, parsePlan } from "./brief-plan.ts";

/**
 * A phase of an old plan, as `planPhases` reads it: one with units (`units` counts the wave and the tail; `wave` only
 * the units that ran at once), one that says it has none (`no units`, `no unit`) so its conductor worked alone, or a
 * folded `Done` bullet, which names no units and says neither.
 */
export type RunPhase = { name: string } & ({ kind: "units"; units: number; wave: number } | { kind: "conductor" } | { kind: "folded" });

/** The phases of an old plan, by the names `conduct` took: `P1` when the plan writes `**P1`, else `1`. */
export function planPhases(text: string): RunPhase[] {
  const plan = parsePlan(text);
  return plan.phases.map((p): RunPhase => {
    const prefixed = new RegExp(`^\\s*[-*]\\s+\\*\\*P${p.id}\\b`, "m").test(text);
    const name = prefixed ? `P${p.id}` : p.id;
    const units = p.wave.length + p.tail.length;
    // A phase that says `no wave` but names a tail ran that tail: it has units.
    if (units > 0) return { name, kind: "units", units, wave: p.wave.length };
    return { name, kind: p.noWave ? "conductor" : "folded" };
  });
}

/** How many units an old plan's phase ran (the wave and the tail), 0 when it had none. */
export function phaseUnits(p: RunPhase): number {
  switch (p.kind) {
    case "units":
      return p.units;
    case "conductor":
    case "folded":
      return 0;
    default:
      return assertNever(p, "phase kind");
  }
}

/** The unit ids of phase `phase` in an old plan's text, its wave then its tail; [] when the plan does not list the phase. */
export function phaseUnitIds(text: string, phase: string): string[] {
  const found = findPhase(parsePlan(text), phase);
  return found ? [...found.wave, ...found.tail] : [];
}
