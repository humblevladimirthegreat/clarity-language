/**
 * One find pass over one file: argument parsing, query matching, and the
 * per-file scan the CLI runs over each file. `scanFile` returns plain records,
 * which the CLI merges in walk order.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";

import { CliRefusal } from "../define-cli.mjs";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { BatchLineError, readBatchLines } from "./batch.js";
import { cli } from "./cli-args.js";
import { hasEdits, parseIndexedText, parseOrder, planEdits, type EditSpec } from "./edits.js";
import { CURRENT_PARSER, reparseSpan, type Example } from "./examples.js";
import { freeGlossNear } from "./free-gloss.js";
import { matchScopeQuery, scopeStrings, type ScopeParser, type ScopeRecord } from "./scope-diff.js";
import {
  fieldValues,
  hitWord,
  matchesTerm,
  matchSequenceHits,
  parseTerm,
  SEQ_GAP,
  type HitWord,
  type Term,
  type TermKey,
} from "./query.js";
import {
  mergeMaps,
  parseMap,
  rewriteMarkdownSpans,
  rewritePlainSpans,
  type FieldMaps,
} from "./rewrite.js";
import { collectFileSpans, isFindTestFile, listFindFiles, skipWorthListing, type FindQuery } from "./walk.js";

export type FindOutput = "text" | "json" | "count";

/** Everything the CLI arguments say. `args` is the command line `queries` were built from. */
export type FindOptions = {
  args: string[];
  queries: FindQuery[];
  paths: string[];
  /** `--json` or `--count`; `text` when neither is given. */
  output: FindOutput;
  /** `--all`: text output lists every hit instead of `FIND_SHOWN` of them (`output.ts`). */
  all: boolean;
  /** `--map field=from:to`: the letters to rewrite on matched words. */
  maps: FieldMaps | undefined;
  /** `--replace`, `--order`, `--insert-before`, `--insert-after`, `--delete`: empty when none is given. */
  edits: EditSpec;
  /** `--write`: patch the files, not a dry run. */
  write: boolean;
  /** `--tests`: with `--write`, patch test files too. */
  writeTests: boolean;
  /** `--check-ambiguity`: with `--write`, refuse a patch that gives two trees. */
  checkAmbiguity: boolean;
  /** `--same-clause`: every word of a `--seq` hit sits in one clause. */
  sameClause: boolean;
  /** `--values KEY` or `--constructions`: tally values over the matching examples instead of listing hits. */
  list: { kind: "values"; key: TermKey } | { kind: "constructions" } | undefined;
  /** `--diff REV`: compare each matching example's scope order under the parser at REV with the current one. */
  diff: string | undefined;
  /** `--from REV`: match with the parser at REV, check rewrites with the current one; with no edit flag, list what broke. */
  from: string | undefined;
  /** `--jobs N`: worker threads for the pass; undefined is one per spare core, 1 scans inline. */
  jobs: number | undefined;
  /** `--batch FILE`: the file's queries in order, each with the options its line's flags give. */
  batch: BatchQuery[] | undefined;
};

/** One query of a `--batch` file: only `queries`, `sameClause` and `list` of its options are its own. */
export type BatchQuery = { label: string; options: FindOptions };

/** One example a query matched: where it is, its text with the hit words marked, and the hit words. */
export type FindResult = {
  file: string;
  line: number;
  /** Offset of the example in the file. */
  index: number;
  text: string;
  /** `text` with each hit word in `[…]`. */
  shown: string;
  /** The hit words, in word order. */
  words: HitWord[];
  /** Clause numbers of the hit words, ascending, without -1. */
  clauses: number[];
  /** `--from REV` with no edit flag: why the current parser refuses the example (`reparseSpan`). */
  reason?: string;
};
export type FindReplacement = { file: string; line: number; from: string; to: string };
export type FindSkip = { file: string; line: number; text: string };
export type FindReview = { file: string; line: number; raw: string; message: string };
export type FindParseError = { file: string; line: number; reason: string; span: string };
/** A rewritten example with the English gloss beside it (`freeGlossNear`), for a hand check. */
export type FindFreeGloss = { file: string; line: number; from: string; to: string; gloss: string };

/** What one file contributes to a pass, in the file's own order. */
export type FileRecord = {
  results: FindResult[];
  /** Edit runs: each word change an edit makes. */
  replacements: FindReplacement[];
  /** Spans an edit could not reach: examples that do not parse, or a test file without `--tests`. */
  skips: FindSkip[];
  /** Edits left undone for a human: a `--replace` name the word lacks, say. */
  reviews: FindReview[];
  /** `--write` spans that did not reparse; the file's other patches are still written. */
  parseErrors: FindParseError[];
  /** Edit runs: each rewritten example (each written one under `--write`) that has a free gloss. */
  freeGlosses: FindFreeGloss[];
  /** `--values` / `--constructions`: how many words (values) or examples (construction IDs) carry each value. */
  tally: Record<string, number>;
};

/** A bad command line or `--batch` line; the CLI refuses it in one line and exits 2. */
export class FindUsageError extends Error {}

/** `--construction` pattern: `/regex/` (unanchored), `prefix*`, or an exact ID. */
function constructionTest(pattern: string): (id: string) => boolean {
  const regex = /^\/(.+)\/$/s.exec(pattern);
  if (regex) {
    let re: RegExp;
    try {
      re = new RegExp(regex[1]!, "u");
    } catch (error) {
      throw new FindUsageError(`bad --construction regex: ${(error as Error).message}`);
    }
    return (id) => re.test(id);
  }
  if (pattern.endsWith("*")) return (id) => id.startsWith(pattern.slice(0, -1));
  return (id) => id === pattern;
}

function term(text: string): Term {
  return usageOf(() => parseTerm(text));
}

/** Runs a value parser that throws a plain `Error`, as a `FindUsageError`. */
function usageOf<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new FindUsageError((error as Error).message);
  }
}

/** True when `options` rewrite examples: `--map` or an edit flag. */
export function isEditRun(options: Pick<FindOptions, "maps" | "edits">): boolean {
  return options.maps !== undefined || hasEdits(options.edits);
}

/**
 * Checks `--order`, the inserts and `--delete` against the run's one `--word` / `--seq` query, and sets
 * `edits.order` from `orderText`, the `--order` value.
 */
function checkHitEdits(options: FindOptions, orderText: string | undefined): void {
  const { edits } = options;
  const indexes = [...edits.insertBefore, ...edits.insertAfter].map((edit) => edit.index).concat(edits.delete);
  if (orderText === undefined && indexes.length === 0) return;
  const hitQueries = options.queries.filter((q) => q.kind === "word" || q.kind === "seq");
  if (orderText !== undefined && !hitQueries.some((q) => q.kind === "seq")) throw new FindUsageError("--order needs --seq");
  if (hitQueries.length !== 1) {
    throw new FindUsageError(
      `--order, --insert-before, --insert-after and --delete take one --word or --seq query; this run has ${hitQueries.length}`,
    );
  }
  const query = hitQueries[0]!;
  const terms = query.kind === "seq" ? query.terms.filter((t) => t !== SEQ_GAP).length : 1;
  if (orderText !== undefined) edits.order = usageOf(() => parseOrder(orderText, terms));
  const past = indexes.find((n) => n > terms);
  if (past !== undefined) {
    const flag = query.kind === "seq" ? `the --seq query has ${terms} term(s)` : "a --word query has one term (1)";
    throw new FindUsageError(`term ${past} is past the hit: ${flag}`);
  }
}

/** The flags a `--batch` line may carry: one run's query flags. On the command line they refuse `--batch`. */
const BATCH_QUERY_FLAGS = new Set([
  "--word",
  "--seq",
  "--same-clause",
  "--construction",
  "--over",
  "--under",
  "--unordered",
  "--values",
  "--constructions",
]);

/** Reads a `--batch` file: each query line's flags parsed as one run's. Throws `FindUsageError` naming FILE:LINE. */
function readBatch(file: string): BatchQuery[] {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) {
    throw new FindUsageError(`--batch: cannot read ${file}: ${(error as Error).message}`);
  }
  try {
    const lines = readBatchLines(text);
    if (lines.length === 0) throw new FindUsageError(`--batch: ${file} holds no query lines (LABEL<TAB>flags…)`);
    return lines.map(({ line, label, args }) => {
      const at = (message: string) => new FindUsageError(`--batch ${file}:${line}: ${message}`);
      const flag = args.find((arg) => arg.startsWith("-") && !BATCH_QUERY_FLAGS.has(arg));
      if (flag) throw at(`${flag} goes on the command line or not at all; a batch line takes only query flags`);
      let options: FindOptions;
      try {
        options = parseFindArgs(args);
      } catch (error) {
        if (error instanceof FindUsageError) throw at(error.message);
        throw error;
      }
      if (options.paths.length) throw at(`${options.paths[0]} is not a flag or its value; paths go on the command line`);
      return { label, options };
    });
  } catch (error) {
    if (error instanceof BatchLineError) throw new FindUsageError(`--batch ${file}:${error.line}: ${error.message}`);
    throw error;
  }
}

/** A single run's options for one query of a `--batch` pass: the shared flags with the query's own. */
export function batchQueryOptions(options: FindOptions, query: BatchQuery): FindOptions {
  const { queries, sameClause, list } = query.options;
  return { ...options, queries, sameClause, list, batch: undefined };
}

/** `args` read through `cli`; a bad argument throws as a `FindUsageError` with the helper's message. */
function readArgs(args: string[]): ReturnType<typeof cli.read> {
  try {
    return cli.read(args);
  } catch (error) {
    if (error instanceof CliRefusal) throw new FindUsageError(error.message);
    throw error;
  }
}

/** Parses find's command line (without `node` and the script), or one `--batch` line. Throws `FindUsageError`. */
export function parseFindArgs(args: string[]): FindOptions {
  const { flags, args: positional, given } = readArgs(args);
  const options: FindOptions = {
    args,
    queries: [],
    paths: positional.paths,
    output: "text",
    all: flags.all,
    maps: undefined,
    edits: { insertBefore: [], insertAfter: [], delete: flags.delete.map(Number) },
    write: flags.write,
    writeTests: flags.tests,
    checkAmbiguity: flags["check-ambiguity"],
    sameClause: flags["same-clause"],
    list: undefined,
    diff: flags.diff,
    from: flags.from,
    jobs: flags.jobs === undefined ? undefined : Number(flags.jobs),
    batch: undefined,
  };
  /** The first query flag on the command line, which `--batch` refuses. */
  let queryFlag: string | undefined;
  /** The scope query the previous flag opened, so `--over F --under G` is one pair. */
  let openScope: Extract<FindQuery, { kind: "scope" }> | undefined;
  // The query flags make queries in command-line order; of the output and tally flags the last one given wins.
  // `given` holds flags only, so a positional between `--over` and `--under` does not split their pair.
  for (const { name, value } of given) {
    if (BATCH_QUERY_FLAGS.has(`--${name}`)) queryFlag ??= `--${name}`;
    if (name === "over" || name === "under") {
      const side = name;
      if (openScope && openScope[side] === undefined) {
        openScope[side] = value as string;
        openScope = undefined;
      } else {
        openScope = { kind: "scope", [side]: value as string };
        options.queries.push(openScope);
      }
      continue;
    }
    openScope = undefined;
    if (name === "word") options.queries.push({ kind: "word", term: term(value as string) });
    else if (name === "seq") {
      const terms = (value as string[]).map((word) => (word === "..." ? SEQ_GAP : term(word)));
      if (!terms.some((t) => t !== SEQ_GAP)) throw new FindUsageError("--seq needs at least one term");
      options.queries.push({ kind: "seq", terms });
    } else if (name === "construction") options.queries.push({ kind: "construction", test: constructionTest(value as string) });
    else if (name === "unordered") options.queries.push({ kind: "unordered" });
    else if (name === "values") options.list = { kind: "values", key: value as TermKey };
    else if (name === "constructions") options.list = { kind: "constructions" };
    else if (name === "json") options.output = "json";
    else if (name === "count") options.output = "count";
  }
  for (const map of flags.map) options.maps = mergeMaps(options.maps ?? {}, usageOf(() => parseMap(map)));
  if (flags.replace !== undefined) options.edits.replace = flags.replace;
  for (const text of flags["insert-before"]) options.edits.insertBefore.push(usageOf(() => parseIndexedText(text, "--insert-before")));
  for (const text of flags["insert-after"]) options.edits.insertAfter.push(usageOf(() => parseIndexedText(text, "--insert-after")));
  /** The `--order` value, checked against the query once every flag is read. */
  const orderText = flags.order;
  const batchFile = flags.batch;
  if (batchFile !== undefined) {
    if (queryFlag) throw new FindUsageError(`--batch: ${queryFlag} goes in the batch file, not on the command line`);
    const editFlag = orderText !== undefined || hasEdits(options.edits);
    if (options.maps || editFlag || options.write || options.writeTests || options.checkAmbiguity || options.diff || options.from) {
      throw new FindUsageError(
        "--batch does not take --map, --replace, --order, --insert-before, --insert-after, --delete, --write, --tests, --check-ambiguity, --diff or --from",
      );
    }
    options.batch = readBatch(batchFile);
    return options;
  }
  checkHitEdits(options, orderText);
  const editing = isEditRun(options);
  const fromListing = options.from !== undefined && !editing;
  if (options.queries.length === 0 && !options.list && !options.diff && !fromListing) {
    throw new FindUsageError(
      "give at least one --word, --seq, --construction, --over/--under or --unordered (or --values KEY / --constructions / --diff REV / --from REV / --batch FILE)",
    );
  }
  if (options.from && options.diff) throw new FindUsageError("--from does not take --diff");
  if (options.diff && (editing || options.list)) {
    throw new FindUsageError("--diff does not take --map, the edit flags, --values or --constructions");
  }
  if (options.list && editing) throw new FindUsageError("--values and --constructions do not take --map or the edit flags");
  if (options.write && !editing) throw new FindUsageError("--write needs --map or an edit flag");
  if (options.writeTests && !options.write) throw new FindUsageError("--tests needs --write");
  return options;
}

/**
 * The hits of a query, each the indexes of the words it highlights, or null when it does not match.
 * A `--seq` hit holds its non-gap terms' word indexes in term order; a `--word` hit and each word a
 * scope query highlights is `[i]`; a matching `--construction` has no hits.
 */
export function matchQuery(example: Example, query: FindQuery, sameClause = false): number[][] | null {
  switch (query.kind) {
    case "word": {
      const hits = example.words.flatMap((w, i) => (matchesTerm(w, query.term) ? [[i]] : []));
      return hits.length ? hits : null;
    }
    case "seq": {
      const hits = matchSequenceHits(example.words, query.terms, sameClause);
      return hits.length ? hits : null;
    }
    case "construction":
      return example.constructions.some(query.test) ? [] : null;
    case "scope":
    case "unordered":
      return matchScopeQuery(example, query)?.map((i) => [i]) ?? null;
  }
}

function tallyExample(tally: Record<string, number>, example: Example, list: NonNullable<FindOptions["list"]>): void {
  const bump = (value: string) => {
    tally[value] = (tally[value] ?? 0) + 1;
  };
  if (list.kind === "constructions") {
    for (const id of new Set(example.constructions)) bump(id);
    return;
  }
  for (const word of example.words) for (const value of new Set(fieldValues(word, list.key))) bump(value);
}

function highlight(example: Example, hits: Set<number>): string {
  const marked = new Set([...hits].map((i) => example.words[i]!.position));
  return example.text
    .split(/\s+/)
    .map((chunk, i) => (marked.has(i) ? `[${chunk}]` : chunk))
    .join(" ");
}

/** One file read and its examples parsed: what each query of a pass matches against. */
export type ParsedFile = ReturnType<typeof collectFileSpans> & {
  file: string;
  /** The path as reported, relative to the pass's cwd. */
  rel: string;
  original: string;
};

/**
 * Reads `file` and parses its examples once. `cwd` makes the reported path relative. `from` is the
 * parser at `--from` REV with its tables; without it, the current parser parses with `tables`.
 */
export function parseFile(file: string, tables: ClassifyTables, cwd = process.cwd(), from?: ScopeParser): ParsedFile {
  const original = readFileSync(file, "utf8");
  const spans = from ? collectFileSpans(file, original, from.tables, from) : collectFileSpans(file, original, tables);
  return { file, rel: relative(cwd, file), original, ...spans };
}

/**
 * Scans one file: matches every example against all queries and, with `--map`,
 * plans the rewrite. Under `--write` it writes the file itself, so a file must
 * belong to one scanner. `cwd` makes the reported paths relative.
 */
export function scanFile(
  file: string,
  options: FindOptions,
  tables: ClassifyTables,
  cwd = process.cwd(),
  from?: ScopeParser,
): FileRecord {
  return matchFile(parseFile(file, tables, cwd, from), options, tables, from);
}

/** `scanFile` for a `--batch` pass: the file parsed once, then one record per batch query, in batch order. */
export function scanFileBatch(file: string, options: FindOptions, tables: ClassifyTables, cwd = process.cwd()): FileRecord[] {
  const parsed = parseFile(file, tables, cwd);
  return (options.batch ?? []).map((query) => matchFile(parsed, batchQueryOptions(options, query), tables));
}

/** Writes a file's patched spans, and adds what the rewrite could not place or parse to the record. */
function writePatches(parsed: ParsedFile, patches: { example: Example; nextSource: string }[], tables: ClassifyTables, checkAmbiguity: boolean, record: FileRecord): void {
  const { file, rel, original } = parsed;
  const out = file.endsWith(".md")
    ? rewriteMarkdownSpans(original, patches, tables, checkAmbiguity)
    : rewritePlainSpans(original, patches, tables, checkAmbiguity);
  for (const error of out.parseErrors) {
    record.parseErrors.push({ file: rel, line: error.line, reason: error.reason, span: error.span });
  }
  for (const gloss of out.unplacedGloss) {
    record.reviews.push({ file: rel, line: gloss.line, raw: gloss.from, message: `unplaced gloss → ${gloss.to}` });
  }
  for (const pair of out.rejectedGloss) {
    record.reviews.push({ file: rel, line: pair.line, raw: pair.ageben, message: "gloss pair not reglossed: the parser rejects its Ageben" });
  }
  if (out.text !== original) writeFileSync(file, out.text);
  // A span that did not reparse was left as written: its gloss needs no check.
  const failed = new Set(out.parseErrors.map((error) => error.line));
  record.freeGlosses = record.freeGlosses.filter((gloss) => !failed.has(gloss.line));
}

/**
 * `scanFile` on a file already parsed: the record `options` give, and under `--write` the patched file.
 * `from` is the parser `parsed` came from (`--from` REV); `tables` are always the current ones, which
 * check each rewritten span and, with `from` and no `--map`, each matching example (only the broken are kept).
 */
export function matchFile(parsed: ParsedFile, options: FindOptions, tables: ClassifyTables, from?: ScopeParser): FileRecord {
  const { queries, maps, edits, write, writeTests, checkAmbiguity, sameClause, list } = options;
  const record = emptyRecord();
  const editing = isEditRun(options);
  /** The one `--word` / `--seq` query whose hits `--order`, the inserts and `--delete` index. */
  const editQuery = queries.findIndex((q) => q.kind === "word" || q.kind === "seq");
  const { file, rel, original, examples, unparsed } = parsed;
  const lineOf = (index: number) => original.slice(0, index).split("\n").length;
  if (maps) {
    for (const span of unparsed) {
      if (skipWorthListing(span, queries, maps, from?.tables ?? tables)) {
        record.skips.push({ file: rel, line: lineOf(span.index), text: span.text });
      }
    }
  }
  const filePatches: { example: Example; nextSource: string }[] = [];
  const freeGlosses: FindFreeGloss[] = [];
  const skipTestWrite = write && !writeTests && isFindTestFile(file);
  let skippedTestPatch = false;
  for (const example of examples) {
    const matches = queries.map((q) => matchQuery(example, q, sameClause));
    if (matches.some((m) => m === null)) continue;
    if (list) {
      tallyExample(record.tally, example, list);
      continue;
    }
    const reason = from && !editing ? reparseSpan(example.source, example.cls, tables, checkAmbiguity) : null;
    // The broken listing leaves out a deliberately wrong example: it is meant not to parse.
    if (from && !editing && (reason === null || example.fixed)) continue;
    const hits = new Set(matches.flatMap((m) => m!.flat()));
    const hitWords = [...hits].sort((a, b) => a - b).map((i) => hitWord(example.words[i]!));
    const line = lineOf(example.index);
    record.results.push({
      file: rel,
      line,
      index: example.index,
      text: example.text,
      shown: highlight(example, hits),
      words: hitWords,
      clauses: [...new Set(hitWords.map((w) => w.clause))].filter((c) => c >= 0).sort((a, b) => a - b),
      ...(reason === null ? {} : { reason }),
    });
    if (!editing) continue;
    const rewritten = planEdits(example, editQuery < 0 ? [] : matches[editQuery]!, edits, maps ?? {}, [...hits]);
    if (skipTestWrite) {
      if (rewritten.nextSource !== example.source) skippedTestPatch = true;
      continue;
    }
    for (const review of rewritten.reviews) {
      record.reviews.push({ file: rel, line, raw: review.raw, message: review.message });
    }
    for (const change of rewritten.replacements) {
      record.replacements.push({ file: rel, line, from: change.from, to: change.to });
    }
    if (rewritten.nextSource !== example.source) {
      filePatches.push({ example, nextSource: rewritten.nextSource });
      const gloss = freeGlossNear(file, original, example);
      if (gloss !== null) {
        freeGlosses.push({ file: rel, line, from: example.source.trim(), to: rewritten.nextSource.trim(), gloss });
      }
    }
  }
  if (skippedTestPatch) {
    record.skips.push({ file: rel, line: 1, text: "test file; pass --tests" });
  }
  record.freeGlosses = freeGlosses;
  if (write && editing && filePatches.length) writePatches(parsed, filePatches, tables, checkAmbiguity, record);
  return record;
}

function emptyRecord(): FileRecord {
  return { results: [], replacements: [], skips: [], reviews: [], parseErrors: [], freeGlosses: [], tally: {} };
}

/** Concatenates file records in the order given (walk order). */
export function mergeRecords(records: FileRecord[]): FileRecord {
  const merged = emptyRecord();
  for (const record of records) {
    merged.results.push(...record.results);
    merged.replacements.push(...record.replacements);
    merged.skips.push(...record.skips);
    merged.reviews.push(...record.reviews);
    merged.parseErrors.push(...record.parseErrors);
    merged.freeGlosses.push(...record.freeGlosses);
    for (const [value, n] of Object.entries(record.tally)) merged.tally[value] = (merged.tally[value] ?? 0) + n;
  }
  return merged;
}

/** Walk order of the files under `paths` (default docs/grammar), each file once. */
export function passFiles(paths: string[]): string[] {
  const roots = paths.length ? paths : ["docs/grammar"].filter((dir) => existsSync(dir));
  return [...new Set(roots.flatMap((root) => listFindFiles(root)))];
}

/**
 * One `--diff` pass: every example in `files` parsed with `parser`, as scope strings. With `filter`,
 * only examples matching all of `options.queries` (the current pass; the pass at REV keeps every example).
 */
export function scopePass(
  files: string[],
  options: Pick<FindOptions, "queries" | "sameClause">,
  parser: ScopeParser = { tables: loadDefaultTables(), ...CURRENT_PARSER },
  filter = true,
  cwd = process.cwd(),
): ScopeRecord[] {
  return files.flatMap((file) => scopeFile(file, options, parser, filter, cwd));
}

/** `scopePass` over one file: what a worker returns for it. */
export function scopeFile(
  file: string,
  options: Pick<FindOptions, "queries" | "sameClause">,
  parser: ScopeParser,
  filter = true,
  cwd = process.cwd(),
): ScopeRecord[] {
  const out: ScopeRecord[] = [];
  const original = readFileSync(file, "utf8");
  const rel = relative(cwd, file);
  const { examples } = collectFileSpans(file, original, parser.tables, parser);
  for (const example of examples) {
    if (filter && options.queries.some((q) => matchQuery(example, q, options.sameClause) === null)) continue;
    const line = original.slice(0, example.index).split("\n").length;
    out.push({ file: rel, line, index: example.index, text: example.text, ...scopeStrings(example) });
  }
  return out;
}

/** Runs one pass over `files` and merges the records in that order; `from` is the `--from` REV parser. */
export function runPass(
  files: string[],
  options: FindOptions,
  tables: ClassifyTables = loadDefaultTables(),
  from?: ScopeParser,
): FileRecord {
  return mergeRecords(files.map((file) => scanFile(file, options, tables, process.cwd(), from)));
}

/** `runPass` for a `--batch` pass: each file parsed once, one merged record per batch query, in batch order. */
export function runBatchPass(files: string[], options: FindOptions, tables: ClassifyTables = loadDefaultTables()): FileRecord[] {
  return mergeBatchRecords(files.map((file) => scanFileBatch(file, options, tables)), options.batch?.length ?? 0);
}

/** Per-file batch records (each one record per query) merged into one record per query, in file order. */
export function mergeBatchRecords(perFile: FileRecord[][], queryCount: number): FileRecord[] {
  return Array.from({ length: queryCount }, (_, q) => mergeRecords(perFile.map((records) => records[q]!)));
}
