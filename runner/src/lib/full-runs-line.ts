// One line of `tmp/state/full-runs.jsonl`: a `claude -p` session the runner or `npm run conduct` launched. Schema 1
// lines (no `schema` field) hold the launch and its costs; schema 2 lines add the run's identity, the step's usage, its
// exclusivity, lines by kind, the outcome and the session's agents. Readers take both, through the helpers here.
// Loaded by `runner/src/token-report.mjs` under plain node (type stripping only): no enums, no parameter properties, and
// only `node:*` and package imports, and `./jsonl.ts`, which keeps to the same.
import fs from "node:fs";

import { z } from "zod";

import { parseJsonl } from "./jsonl.ts";

/**
 * How an agent is launched, the runner's run key `transport` (runner/src/lib/run-queue-settings.ts) and a line's
 * `transport`: `process`, as a `claude -p` process of its own; `session`, as a subagent of a driver session, through a
 * launch request (runner/src/lib/launch-requests.ts). Kept here, where plain node may load it, and named by both.
 */
export const TRANSPORTS = ["process", "session"] as const;
export type Transport = (typeof TRANSPORTS)[number];

/** The schema a line written today carries in `schema`; a line with no `schema` is schema 1. */
export const RUN_LINE_SCHEMA = 2;

// Every object here is loose: a key no schema names is kept, so a reader that rewrites a line (`recordEnd`, the
// runner's step fields, `--backfill --write`) writes back every key it read.

/** One rate-limit window at a reading: its used share and when it resets (epoch seconds). */
export const windowSchema = z.looseObject({ used_percentage: z.number(), resets_at: z.number() });

/** The two rate-limit windows at one reading; a window the reading did not hold is null. */
export const usageReadingSchema = z.looseObject({ five_hour: windowSchema.nullable(), seven_day: windowSchema.nullable() });
export type UsageReading = z.infer<typeof usageReadingSchema>;

/** One kind's line counts (`code`, `docs`, `tests` … as `pathKind` in `git-line-stats.ts` names them). */
export const kindLinesSchema = z.looseObject({ added: z.number(), removed: z.number(), moved: z.number() });
export type KindLines = z.infer<typeof kindLinesSchema>;

/**
 * A session's subagents of one type; `peak_context`, the largest context of any one call among them (input plus cache
 * read plus cache write), absent when none of their transcripts could be read.
 */
export const agentLineSchema = z.looseObject({ type: z.string(), count: z.number(), cost_usd: z.number().nullable(), output_tokens: z.number(), model: z.string().nullable(), peak_context: z.number().optional() });
export type AgentLine = z.infer<typeof agentLineSchema>;

/** One planned unit of a phase: its workers (continuations included), their dollars (null when none ran or one is unpriced), output tokens and model. */
export const unitLineSchema = z.looseObject({ id: z.string(), workers: z.number(), cost_usd: z.number().nullable(), output_tokens: z.number(), model: z.string().nullable() });

/**
 * One line of `full-runs.jsonl`, schema 1 or 2, as the runner (`run-queue-procs.ts`, `run-queue-lines.ts`) and
 * `conduct.ts` write it; every field but `proposal` and `session` may be missing, as a line written before the field
 * existed has none. A line missing `proposal` or `session`, or with a field of another type, is refused.
 */
export const runLineSchema = z.looseObject({
  // Schema 1
  /** The plan's or story's file name: `<id>.md`, or `opt-<id>.md` for an optimization applier. */
  proposal: z.string(),
  session: z.string(),
  tag: z.string().optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  exit: z.number().optional(),
  report: z.string().optional(),
  cost_usd: z.number().optional(),
  turns: z.number().optional(),
  api_ms: z.number().optional(),
  input_tokens: z.number().optional(),
  output_tokens: z.number().optional(),
  cache_read_tokens: z.number().optional(),
  cache_write_tokens: z.number().optional(),
  models: z.record(z.string(), z.number()).optional(),
  /** The models an in-session line's pricing had no price for (`treeCost`), so the line has no `cost_usd`. */
  unpriced_models: z.array(z.string()).optional(),
  /** Null when git could not read HEAD at the launch. */
  head_start: z.string().nullable().optional(),
  head_end: z.string().optional(),
  files_changed: z.number().optional(),
  lines_added: z.number().optional(),
  lines_removed: z.number().optional(),
  lines_modified: z.number().optional(),
  // Schema 2: identity
  schema: z.number().optional(),
  /** `phase`, `retro`, `run-merger` … (an old line may hold `planner`); a schema 1 phase line has none (see `lineRole`). */
  role: z.string().optional(),
  story: z.string().optional(),
  epic: z.string().nullable().optional(),
  run_id: z.string().optional(),
  step: z.string().optional(),
  /** A run merger's: what the conflicted rebase it was started for met (`RebaseConflicts`, `rebase-conflicts.ts`). */
  conflicts: z
    .object({
      paths: z.array(z.string()),
      overlap: z.array(z.object({ path: z.string(), stories: z.array(z.string()), other: z.number() })),
    })
    .optional(),
  /** `P1` on a schema 2 line; a schema 1 line may hold `"1"` or the number 1 (see `phaseLabel`). */
  phase: z.union([z.string(), z.number()]).optional(),
  phase_index: z.number().optional(),
  rest: z.boolean().optional(),
  // Usage
  /** The step's end reading (`stepUsage` in `run-line-join.ts`). */
  usage: usageReadingSchema.optional(),
  points_7d: z.number().nullable().optional(),
  points_5h: z.number().nullable().optional(),
  /** The step's start reading, in the shape the runner writes `usage` (`{ five_hour, seven_day }`). */
  usage_start: usageReadingSchema.optional(),
  /** An old line's phase forecast, in 7-day points; a new line has `forecast_calculated_points`. */
  budget_points: z.number().optional(),
  /** The phase's forecast, in calculated points. */
  forecast_calculated_points: z.number().optional(),
  // Exclusivity
  concurrent: z.number().optional(),
  exclusive: z.boolean().optional(),
  // Lines by kind
  lines: z.record(z.string(), kindLinesSchema).optional(),
  // Outcome
  outcome: z.string().optional(),
  units_planned: z.number().optional(),
  units_done: z.number().optional(),
  commits: z.number().optional(),
  verify: z.string().nullable().optional(),
  // An old planner line's
  phases_planned: z.number().optional(),
  small: z.boolean().optional(),
  // Time and agents
  wall_ms: z.number().optional(),
  heavy_wait_ms: z.number().optional(),
  /** The test-slot wait of the session's checkout and its unit worktrees (`testWaitMs`), as `heavy_wait_ms` is the heavy lock's. */
  test_wait_ms: z.number().optional(),
  /** The heavy lock held exclusive by the session's checkout and its unit worktrees (`heavyHeldMs`): builds, full test runs, `engine-diff`, `npm ci`. */
  heavy_held_ms: z.number().optional(),
  /** Their checkout's lock held shared (`sharedHeldMs`): the scoped checks, each counted, even side by side. */
  shared_held_ms: z.number().optional(),
  /** The largest context of any one call of the session's own, input plus cache read plus cache write; absent when its transcript could not be read. */
  peak_context: z.number().optional(),
  /** On a phase owner's line, when the context hook warned it (its marker under `tmp/cache/context-threshold/`). */
  context_warned: z.literal(true).optional(),
  agents: z.array(agentLineSchema).optional(),
  // An old phase line's units and its conductor's own dollars (`cost_usd` less every subagent's)
  units: z.array(unitLineSchema).optional(),
  conductor_usd: z.number().optional(),
  /** An old phase line's conductor model, the alias it ran on. */
  conductor_model: z.string().optional(),
  // A phase owner's
  /**
   * The alias the phase owner ran on (`conduct`'s `--model`, else its story's `model`, else the tier `deep` through
   * `modelOverrides`, each resolved); missing on a line written before it was kept, which reads as unknown, and on a
   * session build's, whose model is the session's.
   */
  owner_model: z.string().optional(),
  /** The effort the phase owner ran at (`conduct`'s `--effort`, else its story's `effort`); missing on a line written before it was kept, which reads as unknown, and on a session build's, whose effort is the session's. */
  effort: z.string().optional(),
  /** Set on the line of a session launched to fix a handoff that failed the handoff check. */
  handoff_fix: z.boolean().optional(),
  // A launch's transport
  /**
   * How the agent was launched (`TRANSPORTS` of run-queue-settings.ts): `session` on a launch through the driver
   * session, whose line's `session` is then the subagent's agent id; missing on a `claude -p` line, which reads as
   * `process` (`lineTransport`).
   */
  transport: z.enum(TRANSPORTS).optional(),
  /** On a `session` line: the driver session whose subagents folder holds the agent's transcript, when `done` found it. */
  driver_session: z.string().optional(),
});

/** One line of `full-runs.jsonl`, as `runLineSchema` reads it; a key it does not name is kept as unknown. */
export type RunLine = z.infer<typeof runLineSchema>;

/**
 * A phase's label as schema 2 writes it: a number or digit string `n` (with an optional letter) → `P<n>`; `P<n>` and
 * `P<n><letter>` kept; `Phase 3` → `P3`; any other string kept; undefined for no phase.
 */
export function phaseLabel(raw: unknown): string | undefined {
  if (typeof raw === "number") return Number.isFinite(raw) ? `P${raw}` : undefined;
  if (typeof raw !== "string") return undefined;
  const text = raw.trim();
  if (!text) return undefined;
  const m = /^(?:p|phase\s*)?(\d+[a-z]?)$/i.exec(text);
  return m ? `P${m[1]}` : text;
}

/** The line's role: its `role`, else `phase` for a line with a phase (a schema 1 phase line), else `unknown`. */
export function lineRole(line: Pick<RunLine, "role" | "phase">): string {
  if (typeof line.role === "string" && line.role) return line.role;
  return line.phase !== undefined && line.phase !== null && line.phase !== "" ? "phase" : "unknown";
}

/** How the line's agent was launched: its `transport`, else `process`, as every line before the session transport was. */
export const lineTransport = (line: Pick<RunLine, "transport">): Transport => line.transport ?? "process";

/** A phase session's role: an old run's conductor reads as one too, so old and new runs group alike. */
export const PHASE_OWNER = "phase-owner";

/** A session's role from its run line: a phase line (schema 2's `phase`, or a schema 1 line with a phase and no role) is the phase owner. */
export const sessionRole = (line: Pick<RunLine, "role" | "phase">): string => (lineRole(line) === "phase" ? PHASE_OWNER : lineRole(line));

/** The line's story: its `story`, else its `proposal` without `.md` (and, for an optimization applier, without `opt-`). */
export function lineStory(line: Pick<RunLine, "story" | "proposal" | "role">): string {
  if (typeof line.story === "string" && line.story) return line.story;
  const id = String(line.proposal ?? "").replace(/\.md$/, "");
  return line.role === "optimization-applier" ? id.replace(/^opt-/, "") : id;
}

/** A parsed JSON value as `runLineSchema` reads it, in the value's key order; null when the schema refuses it. */
function runLineOf(raw: unknown): RunLine | null {
  const parsed = runLineSchema.safeParse(raw);
  if (!parsed.success || typeof raw !== "object" || raw === null) return null;
  // The parsed line in the text's key order, so a reader that writes the line back leaves its keys where they were.
  return { ...raw, ...parsed.data };
}

/**
 * One line of the JSONL file as `runLineSchema` reads it; null for a blank line, one that is not JSON, or one the
 * schema refuses. For a writer that rewrites the file (`recordEnd`, the runner's step fields), which keeps such a line
 * as it was; a reader uses `readRunLines`, which throws on one.
 */
export function parseRunLine(text: string): RunLine | null {
  if (!text.trim()) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    // fallback: a writer keeps a line it cannot read as it was, and readRunLines throws on the same line
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  return runLineOf(raw);
}

/**
 * The lines of the JSONL file `file`; [] when it is missing (no run has been recorded). A cut-off last line, one a
 * writer is still appending, is dropped; any other line that is not JSON, or that the schema refuses, throws naming
 * the file and the line.
 */
export function readRunLines(file: string): RunLine[] {
  if (!fs.existsSync(file)) return [];
  return parseJsonl(fs.readFileSync(file, "utf8"), file).map((raw, i) => {
    const line = runLineOf(raw);
    if (line === null) throw new Error(`${file}:${i + 1}: not a run line: ${runLineSchema.safeParse(raw).error?.message ?? "not an object"}`);
    return line;
  });
}
