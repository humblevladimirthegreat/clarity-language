/**
 * Calculated points: a dollar figure turned into usage-window points at the time it is read.
 * Records store USD, split by **cell** (a model family and a transport, `opus/session`) where they can; every reader
 * converts with `calculatedPoints`, so a new rate reprices all of them.
 * Browser-safe: it imports nothing, so the runner UI bundles it for the page.
 */

/** How an agent was launched: as a `claude -p` process of its own, or as a subagent of a driver session. */
export type RateTransport = "process" | "session";

/** Dollars by cell, `<family>/<transport>` (`opus/session`). */
export type Cells = Record<string, number>;

/**
 * Usage-window points per USD, by cell. Fitted from 2026-12-04 to 2026-12-19: every API call in this machine's
 * transcripts (runner, driver session and interactive sessions alike) priced at `token-report`'s prices, by model and
 * by entrypoint (`sdk-cli` is `process`), against the 7-day readings of `rate-limits.jsonl` over intervals of 3, 6 and
 * 12 hours, with no reset inside one. Two of 44 six-hour intervals rose well past their dollars (use from outside this
 * machine, which no transcript here records); without them the fit leaves 0.53 points rms per interval, near the 0.41
 * that whole-point readings allow. Fable uses about twice the window per dollar that Opus does, and a `-p` process
 * about 1.35 (opus) to 1.5 (fable) times what a driver session's subagent does; each rate is good to about ±8%.
 * Sonnet and haiku spent too little to fit: they are taken to use the window as their price says, half and a quarter
 * of opus's per token, so a dollar of either converts at opus's rates.
 */
const OPUS_RATES = { session: 0.035, process: 0.047 } as const;
export const POINTS_PER_USD: Readonly<Record<string, Readonly<Record<RateTransport, number>>>> = {
  opus: OPUS_RATES,
  fable: { session: 0.066, process: 0.1 },
  sonnet: OPUS_RATES,
  haiku: OPUS_RATES,
};

/** The family whose rates a family this table does not know yet converts at. */
export const FALLBACK_FAMILY = "opus";

/** The transport a record that keeps no cells converts at: every record before cells were kept ran as `process`. */
export const FALLBACK_TRANSPORT: RateTransport = "process";

/** A model's family, `opus` from `claude-opus-5-5` or `opus`; the name itself when no family it knows is in it. */
export function rateFamily(model: string): string {
  return ["opus", "fable", "sonnet", "haiku"].find((f) => model.includes(f)) ?? model;
}

/** The cell of dollars spent on `model` launched by `transport`. */
export function cellOf(model: string, transport: RateTransport): string {
  return `${rateFamily(model)}/${transport}`;
}

/** The points per USD of `cell`; a family this table does not know at `FALLBACK_FAMILY`'s. A cell with no transport throws. */
export function rateOf(cell: string): number {
  const [family = "", transport] = cell.split("/");
  if (transport !== "process" && transport !== "session") throw new Error(`calculated points: cell ${JSON.stringify(cell)} names no transport`);
  // fallback: a model family newer than this table converts at opus's until it is fitted
  const rates = POINTS_PER_USD[family] ?? POINTS_PER_USD[FALLBACK_FAMILY]!;
  return rates[transport];
}

/**
 * The cells of one session line: its dollars by model (`models`), each in its family's cell under `transport`, scaled
 * to `usd` when they do not sum to it; all of `usd` in `fallbackModel`'s cell when the line keeps no models.
 */
export function lineCells(usd: number, models: Record<string, number> | undefined, transport: RateTransport, fallbackModel = FALLBACK_FAMILY): Cells {
  const entries = Object.entries(models ?? {}).filter(([, v]) => Number.isFinite(v) && v > 0);
  const sum = entries.reduce((a, [, v]) => a + v, 0);
  if (!(sum > 0)) return usd > 0 ? { [cellOf(fallbackModel, transport)]: usd } : {};
  const cells: Cells = {};
  for (const [model, v] of entries) addCell(cells, cellOf(model, transport), (v / sum) * usd);
  return cells;
}

/** Adds `usd` to `cell` of `cells`, in place. */
export function addCell(cells: Cells, cell: string, usd: number): void {
  if (Number.isFinite(usd) && usd !== 0) cells[cell] = (cells[cell] ?? 0) + usd;
}

/** The sum of two splits, as a new one. */
export function addCells(a: Cells | undefined, b: Cells | undefined): Cells {
  const out: Cells = { ...(a ?? {}) };
  for (const [cell, usd] of Object.entries(b ?? {})) addCell(out, cell, usd);
  return out;
}

/** A split with each cell rounded to the cent and empty cells dropped. */
export function roundCells(cells: Cells): Cells {
  const out: Cells = {};
  for (const [cell, usd] of Object.entries(cells)) {
    const r = Math.round(usd * 100) / 100;
    if (r !== 0) out[cell] = r;
  }
  return out;
}

/**
 * The calculated points of `usd` dollars split as `cells`: each cell at its rate, and whatever of `usd` the cells do
 * not cover (all of it, for a record that keeps none) at `fallback`'s rate, the fallback family under `process`.
 */
export function calculatedPoints(usd: number, cells?: Cells, fallback = cellOf(FALLBACK_FAMILY, FALLBACK_TRANSPORT)): number {
  let points = 0;
  let covered = 0;
  for (const [cell, v] of Object.entries(cells ?? {})) {
    points += v * rateOf(cell);
    covered += v;
  }
  const rest = usd - covered;
  return points + (Math.abs(rest) < 0.005 ? 0 : rest * rateOf(fallback));
}

/** Points written to two decimals with their unit: `0.24 pts`. */
export function formatPoints(points: number): string {
  return `${points.toFixed(2)} pts`;
}
