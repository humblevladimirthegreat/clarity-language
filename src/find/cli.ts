/**
 * Search docs examples by parse, not spelling; with `--map` and the edit flags,
 * rewrite matched words. `node scripts/find.mjs --help` lists every key, flag, and how a
 * construction ID is built.
 */

import { formatCapped } from "./output.js";
import {
  batchQueryOptions,
  FIND_USAGE,
  FindUsageError,
  isEditRun,
  parseFindArgs,
  passFiles,
  type FileRecord,
  type FindOptions,
} from "./pass.js";
import { poolBatch, poolPass, poolScopeDiff } from "./pool.js";
import { FindDiffError, loadRevParser, type RevParser } from "./rev-parser.js";
import { diffScopeRecords, formatScopeDiff } from "./scope-diff.js";

function usage(message: string, code = 2): never {
  if (code === 0) console.log(message);
  else console.error(`${message}\n${FIND_USAGE}`);
  process.exit(code);
}

let options: FindOptions;
try {
  options = parseFindArgs(process.argv.slice(2));
} catch (error) {
  if (error instanceof FindUsageError) usage(error.message, error.code);
  throw error;
}
const { output, all } = options;
const print = (lines: string[]) => {
  if (lines.length) console.log(lines.join("\n"));
};
/** The worker bundle `scripts/find.mjs` builds beside this one. */
const workerUrl = new URL("./worker.bundle.mjs", import.meta.url);

/** The parser at REV for `--diff` or `--from`; a `FindDiffError` prints its message and exits 2. */
async function revParserOrExit(rev: string, flag: string): Promise<RevParser> {
  try {
    return await loadRevParser(rev, undefined, flag);
  } catch (error) {
    if (error instanceof FindDiffError) {
      console.error(error.message);
      process.exit(2);
    }
    throw error;
  }
}

if (options.diff) {
  const rev = options.diff;
  const files = passFiles(options.paths);
  const parser = await revParserOrExit(rev, "--diff");
  let now, atRev, sawScope;
  try {
    ({ now, atRev, sawScope } = await poolScopeDiff(files, options, workerUrl, parser));
  } finally {
    parser.cleanup();
  }
  if (!sawScope) {
    console.error(`--diff: the parser at ${rev} returns no resolve.scope record`);
    process.exit(2);
  }
  const diffs = diffScopeRecords(atRev, now);
  if (output === "json") console.log(JSON.stringify(diffs, null, 2));
  else if (output === "count") console.log(diffs.length);
  else {
    const noun: [string, string] = ["example whose frame order differs", "examples whose frame order differs"];
    print(formatCapped({ items: diffs, render: formatScopeDiff, file: (d) => d.file, noun, all }));
  }
  process.exit(0);
}

/** Tally rows of a `--values` / `--constructions` pass, most frequent first. */
function tallyRows(record: FileRecord): [string, number][] {
  return Object.entries(record.tally).sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

/** What `--json` prints for one pass. */
function jsonValue(record: FileRecord, pass: FindOptions): unknown {
  const { results, replacements, skips, reviews } = record;
  if (pass.list) return Object.fromEntries(tallyRows(record));
  if (isEditRun(pass)) return { replacements, skips, reviews, freeGlosses: record.freeGlosses };
  return results.map(({ shown: _, ...r }) => r);
}

/** What `--count` prints for one pass. */
function countValue(record: FileRecord, pass: FindOptions): number {
  return pass.list ? tallyRows(record).length : record.results.length;
}

/**
 * Prints one pass's text output (stdout): an edit run's replacements and the rewritten examples
 * whose free gloss needs a hand check, with its skips and reviews on stderr.
 */
function printText(record: FileRecord, pass: FindOptions): void {
  const { results, replacements, skips, reviews } = record;
  if (pass.list) {
    for (const [value, n] of tallyRows(record)) console.log(`${String(n).padStart(6)}  ${value === "" ? '""' : value}`);
  } else if (isEditRun(pass)) {
    // An insert has no `from`, a delete no `to`.
    const render = (r: (typeof replacements)[number]) => [`${r.file}:${r.line}  ${r.from || "∅"} → ${r.to || "∅"}`];
    print(formatCapped({ items: replacements, render, file: (r) => r.file, noun: ["replacement", "replacements"], all }));
    const glosses = record.freeGlosses;
    if (glosses.length) {
      const noun = glosses.length === 1 ? "rewritten example" : "rewritten examples";
      console.log(`check the free gloss (${glosses.length} ${noun}):`);
      for (const g of glosses) console.log(`${g.file}:${g.line}  ${g.to}  ${g.gloss}`);
    }
    for (const s of skips) console.error(`${s.file}:${s.line}  skip: ${s.text}`);
    for (const r of reviews) console.error(`${r.file}:${r.line}  review: ${r.raw} (${r.message})`);
  } else if (pass.from) {
    // With no edit flag, a `--from` pass lists what the current parser refuses, with its reason.
    const render = (r: (typeof results)[number]) => [`${r.file}:${r.line}  ${r.shown}  (${r.reason})`];
    const noun: [string, string] = ["broken example", "broken examples"];
    print(formatCapped({ items: results, render, file: (r) => r.file, noun, all }));
  } else {
    const render = (r: (typeof results)[number]) => [`${r.file}:${r.line}  ${r.shown}`];
    print(formatCapped({ items: results, render, file: (r) => r.file, noun: ["example", "examples"], all }));
  }
}

const files = passFiles(options.paths);
const batch = options.batch;
/** `--from REV`: the parser examples are matched with; removed once the pass is done. */
const fromParser = options.from ? await revParserOrExit(options.from, "--from") : undefined;
/** Each pass with the options it ran under: one for a single run, one per query of a `--batch` file. */
let passes: { label?: string; record: FileRecord; options: FindOptions }[];
try {
  passes = batch
    ? (await poolBatch(files, options, workerUrl)).map((record, i) => ({
        label: batch[i]!.label,
        record,
        options: batchQueryOptions(options, batch[i]!),
      }))
    : [{ record: await poolPass(files, options, workerUrl, fromParser), options }];
} finally {
  fromParser?.cleanup();
}
const parseErrors = passes.flatMap((pass) => pass.record.parseErrors);
for (const error of parseErrors) console.error(`${error.file}:${error.line}  ${error.reason}: ${error.span}`);

if (!batch) {
  const { record } = passes[0]!;
  if (output === "json") console.log(JSON.stringify(jsonValue(record, options), null, 2));
  else if (output === "count") console.log(countValue(record, options));
  else printText(record, options);
} else if (output === "json") {
  console.log(JSON.stringify(Object.fromEntries(passes.map((pass) => [pass.label, jsonValue(pass.record, pass.options)])), null, 2));
} else if (output === "count") {
  for (const pass of passes) console.log(`${pass.label}\t${countValue(pass.record, pass.options)}`);
} else {
  for (const pass of passes) {
    console.log(`== ${pass.label}`);
    printText(pass.record, pass.options);
  }
}

if (parseErrors.length) process.exit(1);
