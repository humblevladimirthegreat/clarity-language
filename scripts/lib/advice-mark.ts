// The mark the advice on `parallel` measures from (docs/meta/procedures/queues.md#overload): a time the runner UI's
// "measure from now" sets, kept in tmp/state/queues/advice-since.json of the main checkout. While it is set the advice
// reads the load and heavy-run logs from it on, in place of the last 24 hours; neither log loses a line.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { writeAtomic } from "./write-atomic.ts";

/** The file that holds the mark. */
export function adviceMarkPath(root: string): string {
  return join(root, tmpRel("state", "queues", "advice-since.json"));
}

/** The mark, or null with none (no file, or one that does not hold a time). */
export function readAdviceMark(root: string): Date | null {
  const file = adviceMarkPath(root);
  if (!existsSync(file)) return null;
  try {
    const read = JSON.parse(readFileSync(file, "utf8")) as { since?: unknown };
    const ms = typeof read.since === "string" ? Date.parse(read.since) : NaN;
    return Number.isNaN(ms) ? null : new Date(ms);
  } catch (e) {
    // A file that is not JSON holds no mark; one cleared between the look and the read is none either.
    if (!(e instanceof SyntaxError) && (e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

/** Sets the mark to `now` when `on`, replacing any, or clears it; answers what it did. */
export function setAdviceMark(root: string, on: boolean, now: Date = new Date()): { ok: boolean; message: string } {
  if (!on) {
    const had = readAdviceMark(root) !== null;
    rmSync(adviceMarkPath(root), { force: true });
    return { ok: true, message: had ? "the advice on parallel reads the last 24 hours again" : "no mark was set" };
  }
  writeAtomic(adviceMarkPath(root), `${JSON.stringify({ since: now.toISOString() }, null, 2)}\n`);
  return { ok: true, message: `the advice on parallel measures from ${now.toISOString()}` };
}
