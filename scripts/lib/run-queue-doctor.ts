/**
 * The runner's doctor step at each launch, after the store is prepared: runs the backlog's doctor, applies as `runner`
 * each line's store command that settles it, logs each note, and gives the line the runner stops with when any other
 * line is a `stop`.
 */
import type { Command } from "./backlog-commands.ts";
import { doctor, type DoctorDeps, type DoctorLine, doctorText } from "./backlog-doctor.ts";
import { storeFor } from "./backlog-store-for.ts";
import type { Checkout } from "./checkouts.ts";

/** What the step reads and writes: the log, the store's `apply` as `runner`, and the doctor's deps (the checkout's own by default). */
export type DoctorStepDeps = {
  log: (line: string) => void;
  apply?: (command: Command) => { ok: true } | { ok: false; refusal: string };
  doctor?: Partial<DoctorDeps>;
};

/** A doctor line on one line: its check and subject, the problem, and its fix. */
const oneLine = (line: DoctorLine): string => `${line.check} ${line.subject}: ${line.problem} (fix: ${line.fix})`;

/**
 * Runs the doctor on the checkout at `root`. Each line with a `settle` is applied as `runner` and logged; a refused one
 * stops. Each `note` is logged. Returns null when the runner may go on, else the line it stops with, naming the first
 * mismatch it cannot settle and how many more there are; each of them is logged first. A doctor that throws stops
 * with its message.
 */
export function runDoctor(root: Checkout, deps: DoctorStepDeps): string | null {
  const apply = deps.apply ?? ((command: Command) => storeFor(root).apply(command, "runner"));
  let lines: DoctorLine[];
  try {
    lines = doctor(root, deps.doctor);
    // fallback: the doctor's throw becomes the stop message the launch refuses with
  } catch (e) {
    return `the backlog doctor failed: ${e instanceof Error ? e.message : String(e)}`;
  }
  const stops: string[] = [];
  for (const line of lines) {
    if (line.settle !== undefined) {
      const r = apply(line.settle);
      if (r.ok) {
        deps.log(`doctor settled ${line.check} ${line.subject}: ${line.problem}`);
        continue;
      }
      stops.push(`${oneLine(line)}; the store refused the runner's settle: ${r.refusal}`);
      continue;
    }
    if (line.severity === "note") {
      for (const text of doctorText(line)) deps.log(`doctor: ${text}`);
      continue;
    }
    stops.push(oneLine(line));
  }
  if (!stops.length) return null;
  for (const stop of stops) deps.log(`doctor: stop ${stop}`);
  const more = stops.length > 1 ? `, and ${stops.length - 1} more above` : "";
  return `the backlog doctor found a mismatch the runner cannot settle: ${stops[0]}${more}; npm run backlog -- doctor lists them`;
}
