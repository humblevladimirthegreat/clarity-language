/**
 * The unit cap: how many units of a phase's wave may run at once on this machine (docs/meta/procedures/planning.md#the-unit-cap).
 * `AGEBEN_MAX_UNITS` sets it; unset or empty, it is 4, which fits the cloud machine's memory.
 */
import { findPhase, parsePlan } from "./brief-plan.ts";

export const UNIT_CAP_ENV = "AGEBEN_MAX_UNITS";
export const DEFAULT_UNIT_CAP = 4;

/** This machine's unit cap, from `AGEBEN_MAX_UNITS`; throws on a value that is not a whole number of at least 1. */
export function unitCap(env: NodeJS.ProcessEnv = process.env): number {
  const raw = env[UNIT_CAP_ENV]?.trim();
  if (!raw) return DEFAULT_UNIT_CAP;
  if (!/^[1-9]\d*$/.test(raw)) throw new Error(`${UNIT_CAP_ENV} must be a whole number of at least 1, not "${raw}"`);
  return Number(raw);
}

/** Why a phase whose wave holds `units` units does not fit `cap`, or null when it fits. A tail does not count: it runs after the merge. */
export function overCap(phase: string, units: number, cap: number): string | null {
  if (units <= cap) return null;
  return `phase ${phase} runs ${units} units at once, over this machine's unit cap of ${cap} (${UNIT_CAP_ENV}, default ${DEFAULT_UNIT_CAP})`;
}

/** `overCap` for the phase `arg` names in a plan's text (`1`, `P1`); null when it fits or the plan has no such phase. */
export function phaseOverCap(planText: string, arg: string, cap: number): string | null {
  const phase = findPhase(parsePlan(planText), arg);
  return phase ? overCap(arg, phase.wave.length, cap) : null;
}
