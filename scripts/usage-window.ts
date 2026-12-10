/**
 * Reads the account's 5-hour and 7-day usage windows with one minimal haiku call (under $0.001),
 * for the ceiling check before each phase of a run (docs/meta/procedures/runs.md#phase-budget-check).
 *
 *   npm run usage-window                        print `5h 6% (resets …) · 7d 44% (resets …)`
 *   npm run usage-window -- --label "before phase 2"   tag the reading, for --deltas
 *   npm run usage-window -- --json              print the saved record instead
 *   npm run usage-window -- --deltas            what each phase cost: every "after X" reading
 *                                               against the latest earlier "before X" (no probe)
 *   npm run usage-window -- --help (or -h)      print this header and exit 0 (no probe)
 *
 * Each probe overwrites tmp/state/rate-limits.json and appends to tmp/state/rate-limits.jsonl, in
 * the same record shape the status line (scripts/statusline.mjs) writes. The windows are
 * account-wide: every session, subagent and claude.ai chat counts toward them. Exits 1 when the
 * probe fails or the login has no subscription windows, and then writes nothing.
 */
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { tmpPath } from "../src/tmp-paths.js";
import { usageWindows, type UsageWindow } from "./lib/claude-cli.js";
import { type Reading, HISTORY, deltas } from "./lib/usage-window-deltas.js";

const SNAPSHOT = tmpPath("state", "rate-limits.json");
const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(name);
if (flag("--help") || flag("-h")) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, "").trimEnd());
  process.exit(0);
}
const labelAt = argv.indexOf("--label");
const label = labelAt >= 0 ? argv[labelAt + 1] : undefined;
if (labelAt >= 0 && !label) {
  console.error('Usage: npm run usage-window -- [--label TEXT] [--json] | --deltas');
  process.exit(1);
}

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
      flag("--json")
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

if (flag("--deltas")) deltas();
else await probe();
