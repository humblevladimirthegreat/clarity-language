/**
 * The runner's gate after a phase that hands off (docs/meta/procedures/queues.md#the-gate): the full `npm test`
 * passes (or the owner's full run that verify reused had no `test` key), and `npm run verify -- --since main --reuse`
 * has no new error in a file the handoff lists under
 * *Closed files*. A new error in a file a cluster left still names, or under *Open files*, does not count; a new
 * error that names no file counts, since it may be any file's. Its `test` keys are left to `npm test`.
 */
import { tmpRel } from "../../src/tmp-paths.ts";
import { testFailureLines } from "./build-output.ts";
import { h2Sections, sectionPaths } from "./handoff-check.ts";

/** The line that opens the full list of new keys at the end of `tmp/logs/verify-last.log` (`verify.ts`, `--last`). */
export const NEW_KEYS_MARK = "$ verify: new since the baseline";
/** The full `npm test`'s log, and verify's, in the checkout they ran in. */
export const TEST_LOG = tmpRel("logs", "test-last.log");
export const VERIFY_LOG = tmpRel("logs", "verify-last.log");
/** The failing tests' lines a gate issue quotes from the test log; the rest are counted. */
const TEST_LINES = 30;
/** The new keys a gate issue quotes; the rest are counted. */
const KEYS_SHOWN = 10;

/** Where the runner leaves a failed gate's issues for the one fix session (`conduct.ts --fix-gate`), one per line. */
export function gateRel(name: string, phase: string): string {
  return tmpRel("state", "full-runs", `${name}-phase-${phase}-gate.txt`);
}

/** One new key from the closing list of a verify log, with every file it names: its context, then its `at` places. */
export type NewKey = { key: string; files: string[] };

/** The new keys a verify log lists after its {@link NEW_KEYS_MARK}; null when it holds no such list (verify did not finish). */
export function newVerifyKeys(log: string): NewKey[] | null {
  const at = log.lastIndexOf(`\n${NEW_KEYS_MARK}`);
  if (at < 0) return null;
  const out: NewKey[] = [];
  for (const line of log.slice(at + 1).split("\n").slice(1)) {
    const where = /^ {4}at (.+)$/.exec(line);
    if (where && out.length) {
      const places = where[1]!.split(", ").filter((p) => !p.startsWith("…"));
      const last = out[out.length - 1]!;
      for (const place of places) addFile(last.files, place.replace(/(?::\d+)+$/, "").replace(/\(\d+,\d+\)$/, ""));
      continue;
    }
    const key = /^ {2}(\S.*?) \| (.*)$/.exec(line);
    if (!key) continue;
    const files: string[] = [];
    const context = key[2]!.split(" | ")[0]!;
    if (/^\S+\.(?:md|ts|tsx|vue|csv|tsv|json|mjs|js)$/.test(context)) addFile(files, context);
    out.push({ key: line.trim(), files });
  }
  return out;
}

function addFile(files: string[], file: string): void {
  if (!files.includes(file)) files.push(file);
}

/** Whether `file` (repo-relative, or relative to a folder below it) is the path `named` or under it. */
function namedBy(file: string, named: string): boolean {
  return file === named || file.startsWith(`${named}/`) || named.endsWith(`/${file}`);
}

/**
 * The new keys of verify log `log` that fail the gate for the handoff `handoff`: a key naming a closed file that no
 * cluster left or open file names, or naming no file; never a `test` key. `held`: the rest, left to the clusters.
 */
export function closedFileErrors(log: string, handoff: string): { failing: string[]; held: number } | null {
  const keys = newVerifyKeys(log);
  if (keys === null) return null;
  const sections = h2Sections(handoff);
  const left = [...sectionPaths(sections.get("Clusters left") ?? []), ...sectionPaths(sections.get("Open files") ?? [])];
  const closed = sectionPaths(sections.get("Closed files") ?? []).filter((path) => !left.includes(path));
  const failing: string[] = [];
  let held = 0;
  for (const { key, files } of keys) {
    if (key.startsWith("test | ")) continue;
    if (!files.length || files.some((file) => closed.some((path) => namedBy(file, path)))) failing.push(key);
    else held += 1;
  }
  return { failing, held };
}

/** The gate's issue for a failing `npm test`, quoting its failing tests from the text `log` of the test log in checkout `root` (null: none). */
export function testIssue(log: string | null, root: string): string {
  const lines = log === null ? [] : testFailureLines(log, root);
  const shown = lines.slice(0, TEST_LINES).join(" / ");
  const more = lines.length > TEST_LINES ? ` (… ${lines.length - TEST_LINES} more lines)` : "";
  return `the full \`npm test\` fails${shown ? `: ${shown}${more}` : ""}; its output is in \`${TEST_LOG}\``;
}

/** The gate's issue for verify's new errors in closed files, or for a verify that left no list of them. */
export function verifyIssue(failing: string[] | null): string {
  const command = "`npm run verify -- --since main`";
  if (failing === null) return `${command} failed and \`${VERIFY_LOG}\` holds no list of new errors`;
  const shown = failing.slice(0, KEYS_SHOWN).join("; ");
  const more = failing.length > KEYS_SHOWN ? ` (… ${failing.length - KEYS_SHOWN} more: \`npm run verify -- --last\`)` : "";
  return `${command} has ${failing.length} new error(s) in closed files or naming no file: ${shown}${more}`;
}
