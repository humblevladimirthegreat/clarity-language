/**
 * Reads the account's 5-hour and 7-day usage windows with one minimal haiku call (under $0.001),
 * for the ceiling check before each phase of a run (docs/meta/procedures/runs.md#phase-budget-check),
 * or prints what each labeled phase cost from the saved readings.
 *
 * Each probe overwrites tmp/state/rate-limits.json and appends to tmp/state/rate-limits.jsonl, in
 * the same record shape the status line (scripts/statusline.mjs) writes. The windows are
 * account-wide: every session, subagent and claude.ai chat counts toward them.
 */
import { appendFileSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { defineCli } from "../src/define-cli.mjs";
import { tmpPath } from "../src/tmp-paths.js";
import { usageWindows, type UsageWindow } from "./lib/models/adapters/claude-cli.js";
import { type Reading, HISTORY, deltas } from "./lib/usage-window-deltas.js";

const SNAPSHOT = tmpPath("state", "rate-limits.json");
const cli = defineCli({
  summary:
    "Reads the account's 5-hour and 7-day usage windows with one minimal haiku call (under $0.001) and prints\n" +
    "`5h 6% (resets …) · 7d 44% (resets …)`, saving the reading to tmp/state/rate-limits.json and appending it\n" +
    "to tmp/state/rate-limits.jsonl.",
  flags: {
    label: { type: "string", value: "TEXT", help: 'tag the reading (such as "before phase 2"), for --deltas' },
    json: { type: "boolean", help: "print the saved record instead of the one-line summary" },
    deltas: {
      type: "boolean",
      help: 'what each phase cost: every "after X" reading against the latest earlier "before X" (no probe)',
    },
  },
  exits: {
    0: "the reading (or the deltas) printed",
    1: ["the probe failed, and nothing was written", "the login has no subscription windows, and nothing was written"],
  },
});
const { flags } = cli.parse(process.argv.slice(2));
const label = flags.label;

const when = (epoch: number) =>
  new Date(epoch * 1000).toLocaleString("en-GB", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
const show = (name: string, w?: UsageWindow) => (w ? `${name} ${w.used_percentage}% (resets ${when(w.resets_at)})` : `${name} –`);

async function probe(): Promise<void> {
  const cwd = mkdtempSync(join(tmpdir(), "usage-probe-"));
  try {
    const windows = await usageWindows(cwd);
    const reading: Reading = {
      captured_at: Math.floor(Date.now() / 1000),
      source: "probe",
      session_id: null,
      ...(label ? { label } : {}),
      cost_usd: windows.cost,
      rate_limits: { five_hour: windows.five_hour, seven_day: windows.seven_day },
    };
    mkdirSync(dirname(SNAPSHOT), { recursive: true });
    writeFileSync(`${SNAPSHOT}.tmp`, `${JSON.stringify(reading, null, 2)}\n`);
    renameSync(`${SNAPSHOT}.tmp`, SNAPSHOT);
    appendFileSync(HISTORY, `${JSON.stringify(reading)}\n`);
    console.log(
      flags.json
        ? JSON.stringify(reading, null, 2)
        : `${show("5h", windows.five_hour)} · ${show("7d", windows.seven_day)} · probe $${windows.cost.toFixed(4)}`,
    );
  } catch (error) {
    console.error(`usage-window: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (flags.deltas) deltas();
else await probe();
