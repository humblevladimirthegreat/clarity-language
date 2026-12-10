// One line of `tmp/state/full-runs.jsonl`: a `claude -p` session the runner or `npm run conduct` launched. Schema 1
// lines (no `schema` field) hold the launch and its costs; schema 2 lines add the run's identity, the step's usage, its
// exclusivity, lines by kind, the outcome and the session's agents. Readers take both, through the helpers here.
// Loaded by `scripts/token-report.mjs` under plain node (type stripping only): no enums, no parameter properties, and
// only `node:*` imports.
import fs from "node:fs";

/** The schema a line written today carries in `schema`; a line with no `schema` is schema 1. */
export const RUN_LINE_SCHEMA = 2;

/** One rate-limit window at a reading: its used share and when it resets (epoch seconds). */
export type Window = { used_percentage: number; resets_at: number };

/** The two rate-limit windows at one reading; a window the reading did not hold is null. */
export type UsageReading = { five_hour: Window | null; seven_day: Window | null };

/** One kind's line counts (`code`, `docs`, `tests` … as `pathKind` in `git-line-stats.ts` names them). */
export type KindLines = { added: number; removed: number; moved: number };

/** A session's subagents of one type. */
export type AgentLine = { type: string; count: number; cost_usd: number | null; output_tokens: number; model: string | null };

/** One planned unit of a phase: its workers (continuations included), their dollars (null when none ran or one is unpriced), output tokens and model. */
export type UnitLine = { id: string; workers: number; cost_usd: number | null; output_tokens: number; model: string | null };

/** One line of `full-runs.jsonl`, schema 1 or 2; every field but `proposal` and `session` may be missing. */
export type RunLine = {
  // Schema 1
  /** The plan's or story's file name: `<id>.md`, or `opt-<id>.md` for an optimization applier. */
  proposal: string;
  session: string;
  tag?: string;
  start?: string;
  end?: string;
  exit?: number;
  report?: string;
  cost_usd?: number;
  turns?: number;
  api_ms?: number;
  input_tokens?: number;
  output_tokens?: number;
  cache_read_tokens?: number;
  cache_write_tokens?: number;
  models?: Record<string, number>;
  head_start?: string;
  head_end?: string;
  files_changed?: number;
  lines_added?: number;
  lines_removed?: number;
  lines_modified?: number;
  // Schema 2: identity
  schema?: number;
  /** `phase`, `retro`, `run-merger` … (an old line may hold `planner`); a schema 1 phase line has none (see `lineRole`). */
  role?: string;
  story?: string;
  epic?: string | null;
  run_id?: string;
  step?: string;
  /** `P1` on a schema 2 line; a schema 1 line may hold `"1"` or the number 1 (see `phaseLabel`). */
  phase?: string | number;
  phase_index?: number;
  rest?: boolean;
  // Usage
  usage?: { before: UsageReading | null; after: UsageReading | null };
  points_7d?: number | null;
  points_5h?: number | null;
  /** The step's start reading, in the shape the runner writes `usage` (`{ five_hour, seven_day }`). */
  usage_start?: UsageReading;
  /** An old line's phase forecast, in 7-day points; a new line has `forecast_calculated_points`. */
  budget_points?: number;
  /** The phase's forecast, in calculated points. */
  forecast_calculated_points?: number;
  // Exclusivity
  concurrent?: number;
  exclusive?: boolean;
  // Lines by kind
  lines?: Record<string, KindLines>;
  // Outcome
  outcome?: string;
  units_planned?: number;
  units_done?: number;
  commits?: number;
  verify?: string | null;
  // An old planner line's
  phases_planned?: number;
  small?: boolean;
  // Time and agents
  wall_ms?: number;
  heavy_wait_ms?: number;
  agents?: AgentLine[];
  // An old phase line's units and its conductor's own dollars (`cost_usd` less every subagent's)
  units?: UnitLine[];
  conductor_usd?: number;
  /** An old phase line's conductor model (`fable` under `--fable-override`, else `opus`). */
  conductor_model?: string;
  // A phase owner's
  /** The phase owner's resolved model (`fable` under `--fable-override`, else its `owner` setting's). */
  owner_model?: string;
  /** Set on the line of a session launched to fix a handoff that failed the handoff check. */
  handoff_fix?: boolean;
  [key: string]: unknown;
};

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

/** The lines of the JSONL file `file`; [] when it is missing. A line that is not JSON or has no string `session` is skipped. */
export function readRunLines(file: string): RunLine[] {
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, "utf8")
    .split("\n")
    .flatMap((l) => {
      if (!l.trim()) return [];
      try {
        const o = JSON.parse(l) as RunLine;
        return o && typeof o === "object" && typeof o.session === "string" ? [o] : [];
      } catch {
        return [];
      }
    });
}
