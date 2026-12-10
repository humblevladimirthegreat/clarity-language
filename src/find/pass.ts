/**
 * One find pass over one file: argument parsing, query matching, and the
 * per-file scan the CLI runs over each file. `scanFile` returns plain records,
 * which the CLI merges in walk order.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/index.js";
import { BatchLineError, readBatchLines } from "./batch.js";
import { hasEdits, parseIndexedText, parseOrder, planEdits, type EditSpec, type IndexedText } from "./edits.js";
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
  TERM_KEYS,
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

/** A bad command line; the CLI prints the message with the usage line and exits with `code`. */
export class FindUsageError extends Error {
  constructor(
    message: string,
    readonly code = 2,
  ) {
    super(message);
  }
}

export const FIND_USAGE = `usage: find.mjs [--word TERM] [--seq TERM|... TERM…] [--same-clause] [--construction ID|prefix*|/regex/] [--over F] [--under G] [--unordered] [--diff REV] [--from REV] [--values KEY | --constructions] [--map field=from:to[,…]] [--replace TEMPLATE] [--order PERM] [--insert-before N:TEXT] [--insert-after N:TEXT] [--delete N] [--write] [--tests] [--check-ambiguity] [--batch FILE] [--jobs N] [--json|--count|--all] [paths…]\n  TERM is key=regex[,key!=regex…]; keys: ${TERM_KEYS.join(" ")}; --help lists each key and flag`;

/** `--help`: every key with what it holds and sample values, every flag, and how a construction ID is built. */
export const FIND_HELP = `find.mjs: search docs examples by parse, not spelling; with --map and the edit flags, rewrite matched words.

Keys (TERM is key=regex[,key!=regex…]; each regex must match a whole value; key!=regex: no value matches):
  role         the word's PoS letter, "" outside a role: z, v, th
  ending       the word ending: l, n, rl
  root         content roots, the roots around mid-word x: azozo, alazu, owuro
  family       word family (an x word also its x family): content, joinMarker, hook
  overlay      sense form of the overlay or host overlay: ubol, ahum, ohem
  overlayKind  kind of that overlay in lexicon-overlays.csv: evidential, may, phasal
  frame        any frame the reader gives the word, in any reading (whole-clause, held in another frame, on one
               adjective, noun or list, a stance list's join), FAMILY and FAMILY/MEMBER: stance, stance/channel, binder
  reach        where the reader put each of those frames: clause (a reading's own, whole-clause), nested (held in
               another frame), list (a list term, a stance list's join), adjective (one adjective), noun (one term),
               word (one other describing word); with frame= in one term, both hold of one frame
  unit         kind of the clause unit the word sits in: np, vp, hook
  raw          the spelling as parsed: zazozon, blarl, yel
  series       join-series vowels of a join word: a, ua, uo
  form         hook form, of a hook or the hook in a compound or join: el, ul, oel
  marker       number marker, writing glyph and speech twin both: +, ra, #
  xFamily      mid-word x family: sake, pointer, holder
  reading      how the word is read: ordinary, overlay, restrictor
  scope        reach vowel of an x word, stance vowel of a scope word, reach of a say word: u, o, uo
  answer       answer vowel of a say word: a, o, e
  stance       stance vowel of an x word: a, u, o
  pointer      pointer vowel of an x word: e, o, a
  locus        locus vowels of an x word: e, oe, ua

Flags:
  --word TERM            some word matches TERM
  --seq TERM|... …       neighboring words match the terms in order; ... matches zero or more words
  --same-clause          every word of a --seq hit sits in one clause (the innermost Clause node: body
                         clause, clause-join member, or dependent; words outside every clause never match)
  --construction ID      the parse uses construction ID: an exact ID, a prefix*, or a /regex/
  --over F --under G     some reading's frame order (the reader's order, nested readings included) puts F over G; F and G are
                         FAMILY or FAMILY/MEMBER as --values frame lists them; highlights both words; one
                         side alone matches any partner; each pair is one more query
  --unordered            some reading has a frame pair no rule orders yet (the reader's unordered, nested readings included)
  --diff REV             parse and read the current docs with the parser and reader at commit REV and with the
                         current ones, and list each example whose frame order differs: - pairs only at REV,
                         + pairs only now; other query flags pick the examples (current parse); --count, --json,
                         --all work; REV must be a13f294c or later (the reader copies scope order)
  --from REV             match with the parser and reader at commit REV (as --diff loads them), plan
                         --map and the edit flags on that parse, and reparse each rewritten span with the
                         current parser; takes --map, the edit flags, --write, --tests and
                         --check-ambiguity; with no edit flag, list each example that parses at REV and
                         not now, with the current parser's reason (a query is optional and narrows it;
                         --count, --json work; deliberately wrong examples are left out); not with
                         --diff or --batch
  --values KEY           count each value KEY takes (by word) over the matching examples, or every example
  --constructions        count each construction ID (by example) over the matching examples, or every example
  --map field=from:to,…  rewrite those letters on matched words (dry run; a swap is one map)
  --replace TEMPLATE     replace each matched word with TEMPLATE; {raw} {root} {pos} {ending} and each
                         --map field ({series} {form} …) name the word's parts, after --map; other text
                         is literal; a name the word lacks is a review, not a write
  --order PERM           with one --seq: put the hit's terms in this order, 1-based (2,1 swaps two);
                         words a ... gap matched stay in place
  --insert-before N:TEXT write TEXT before the hit's term N (1-based; 1 for a --word query); repeats
  --insert-after N:TEXT  write TEXT after the hit's term N; repeats
  --delete N             delete the hit's term N with one separator; repeats; --order, the inserts and
                         --delete take one --word or --seq query (other query flags still filter)
                         A hit that overlaps an earlier hit in the same example, a hit word not placed
                         in the span, or one that shares its chunk with another word (a fused compound)
                         is a review, not a write
                         Edits apply to the original parse; each rewritten example with a free (English)
                         gloss is listed under "check the free gloss"; deliberately wrong examples
                         (struck out, reject witnesses, reservation rows, and every example on
                         unassigned-reserved.md and design-decisions.md) are listed, never rewritten
  --write                patch docs, TSV and non-test source (with --map or an edit flag); a span that
                         does not reparse is left
  --tests                with --write, patch *.test.ts too
  --check-ambiguity      with --write, refuse a patch that gives two trees
  --batch FILE           run many queries over one parse: each line of FILE is LABEL<TAB>flags, the
                         flags one run's query flags (--word --seq --same-clause --construction --over
                         --under --unordered --values --constructions), split with '…' and "…" quoting;
                         blank and # lines skipped; paths, --json, --count, --all and --jobs stay on the
                         command line; prints == LABEL and that run's output, or LABEL<TAB>N with
                         --count, or one JSON object keyed by label; for more than a few queries use
                         this, never a shell loop over find.mjs
  --jobs N               worker threads, capped at the file count (default 1: scan inline); output is
                         the same with any N
  --json                 print hits as JSON: each word with its key fields, constructions, overlayKind,
                         frame, reach and clause; each hit with its clause numbers
  --count                print the number of matching examples (or of values with --values)
  --all                  list every hit; by default a listing prints the count (per file), 10 hits
                         spread over the files, and how many more (--json lists every hit; tallies print in full)
  paths…                 files or folders; default docs/grammar and docs/examples; pass src, scripts or a
                         .tsv to walk string literals and TSV cells (src/retie, src/generated and
                         src/find/fixtures are skipped)
Several query flags must all match.

Construction IDs are dotted: a head, then parts. Word IDs come from the word alone: word.family.<family>,
word.reading.<reading>, word.ending.<ending>, word.xFamily.<xFamily>, and overlay.<sense form>.<pos>
(overlay.ubol.th). Parse IDs name a rule or a slot: sentence.* (grammar rules), join.<series>,
restrictor.<job>, hook.<form>, number.*, role.*, pointer.*, scope.*, force.*, sake.*, tone.*, resolve.*
(bindings). List them all with --constructions.

Examples:
  node scripts/find.mjs --word role=v,ending=r
  node scripts/find.mjs --seq family=hook,raw=em 'role!=[zdb]' role=b
  node scripts/find.mjs --same-clause --seq 'frame=binder|occasion' ... overlayKind=evidential --count
  node scripts/find.mjs --construction '/^sentence\\.hUnitRule\\./'
  node scripts/find.mjs --values overlayKind
  node scripts/find.mjs --word frame=stance,reach=adjective
  node scripts/find.mjs --over stance/channel --under occasion
  node scripts/find.mjs --diff HEAD~1 --count
  node scripts/find.mjs --from HEAD --count
  node scripts/find.mjs --batch tmp/scratch/queries.tsv --count, where queries.tsv holds
    # label<TAB>flags
    joins\t--word family=joinMarker
    channel\t--same-clause --seq 'frame=binder|occasion' ... overlayKind=evidential
    roots\t--values root
  node scripts/find.mjs --word family=joinMarker,series=e|o --map series=e:o,o:e --write
  node scripts/find.mjs --from HEAD --seq role=z role=v --order 2,1`;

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

/** Parses find's command line (without `node` and the script). Throws `FindUsageError`. */
export function parseFindArgs(args: string[]): FindOptions {
  if (args.includes("--help") || args.includes("-h")) throw new FindUsageError(FIND_HELP, 0);
  const options: FindOptions = {
    args,
    queries: [],
    paths: [],
    output: "text",
    all: false,
    maps: undefined,
    edits: { insertBefore: [], insertAfter: [], delete: [] },
    write: false,
    writeTests: false,
    checkAmbiguity: false,
    sameClause: false,
    list: undefined,
    diff: undefined,
    from: undefined,
    jobs: undefined,
    batch: undefined,
  };
  let batchFile: string | undefined;
  /** The `--order` value, checked against the query once every flag is read. */
  let orderText: string | undefined;
  /** The first query flag on the command line, which `--batch` refuses. */
  let queryFlag: string | undefined;
  /** The scope query the previous flag opened, so `--over F --under G` is one pair. */
  let openScope: Extract<FindQuery, { kind: "scope" }> | undefined;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (BATCH_QUERY_FLAGS.has(arg)) queryFlag ??= arg;
    if (arg === "--over" || arg === "--under") {
      const value = args[i + 1];
      if (!value || value.startsWith("--")) throw new FindUsageError(`${arg} needs a frame: FAMILY or FAMILY/MEMBER`);
      i++;
      const side = arg === "--over" ? "over" : "under";
      if (openScope && openScope[side] === undefined) {
        openScope[side] = value;
        openScope = undefined;
      } else {
        openScope = { kind: "scope", [side]: value };
        options.queries.push(openScope);
      }
      continue;
    }
    openScope = undefined;
    if (arg === "--unordered") options.queries.push({ kind: "unordered" });
    else if (arg === "--diff") {
      if (!args[i + 1] || args[i + 1]!.startsWith("--")) throw new FindUsageError("--diff needs a commit");
      options.diff = args[++i]!;
    } else if (arg === "--from") {
      if (!args[i + 1] || args[i + 1]!.startsWith("--")) throw new FindUsageError("--from needs a commit");
      options.from = args[++i]!;
    } else if (arg === "--word") {
      if (!args[i + 1]) throw new FindUsageError("--word needs a term");
      options.queries.push({ kind: "word", term: term(args[++i]!) });
    } else if (arg === "--seq") {
      const terms: Term[] = [];
      while (args[i + 1] && (args[i + 1] === "..." || (args[i + 1]!.includes("=") && !args[i + 1]!.startsWith("--")))) {
        const next = args[++i]!;
        terms.push(next === "..." ? SEQ_GAP : term(next));
      }
      if (!terms.some((t) => t !== SEQ_GAP)) throw new FindUsageError("--seq needs at least one term");
      options.queries.push({ kind: "seq", terms });
    } else if (arg === "--construction") {
      if (!args[i + 1]) throw new FindUsageError("--construction needs an ID");
      options.queries.push({ kind: "construction", test: constructionTest(args[++i]!) });
    } else if (arg === "--map") {
      if (!args[i + 1]) throw new FindUsageError("--map needs field=from:to");
      try {
        options.maps = mergeMaps(options.maps ?? {}, parseMap(args[++i]!));
      } catch (error) {
        throw new FindUsageError((error as Error).message);
      }
    } else if (arg === "--replace") {
      if (args[i + 1] === undefined) throw new FindUsageError("--replace needs a template");
      options.edits.replace = args[++i]!;
    } else if (arg === "--order") {
      if (!args[i + 1] || args[i + 1]!.startsWith("--")) throw new FindUsageError("--order needs term numbers, as 2,1");
      orderText = args[++i]!;
    } else if (arg === "--insert-before" || arg === "--insert-after") {
      if (!args[i + 1]) throw new FindUsageError(`${arg} needs N:TEXT`);
      const edit: IndexedText = usageOf(() => parseIndexedText(args[++i]!, arg));
      (arg === "--insert-before" ? options.edits.insertBefore : options.edits.insertAfter).push(edit);
    } else if (arg === "--delete") {
      const value = args[++i];
      if (!value || !/^[1-9]\d*$/.test(value)) throw new FindUsageError("--delete needs a 1-based term number");
      options.edits.delete.push(Number(value));
    } else if (arg === "--values") {
      const key = args[i + 1] as TermKey | undefined;
      if (!key || !(TERM_KEYS as readonly string[]).includes(key)) {
        throw new FindUsageError(`--values needs a key: ${TERM_KEYS.join(" ")}`);
      }
      i++;
      options.list = { kind: "values", key };
    } else if (arg === "--constructions") options.list = { kind: "constructions" };
    else if (arg === "--jobs") {
      const value = args[++i];
      if (!value || !/^[1-9]\d*$/.test(value)) throw new FindUsageError("--jobs needs a positive whole number");
      options.jobs = Number(value);
    } else if (arg === "--batch") {
      if (!args[i + 1] || args[i + 1]!.startsWith("--")) throw new FindUsageError("--batch needs a file");
      batchFile = args[++i]!;
    } else if (arg === "--same-clause") options.sameClause = true;
    else if (arg === "--write") options.write = true;
    else if (arg === "--tests") options.writeTests = true;
    else if (arg === "--check-ambiguity") options.checkAmbiguity = true;
    else if (arg === "--json") options.output = "json";
    else if (arg === "--count") options.output = "count";
    else if (arg === "--all") options.all = true;
    else if (arg.startsWith("--")) throw new FindUsageError(`unknown flag ${arg}`);
    else options.paths.push(arg);
  }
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
  if (write && editing && filePatches.length) {
    const out = file.endsWith(".md")
      ? rewriteMarkdownSpans(original, filePatches, tables, checkAmbiguity)
      : rewritePlainSpans(original, filePatches, tables, checkAmbiguity);
    for (const error of out.parseErrors) {
      record.parseErrors.push({ file: rel, line: error.line, reason: error.reason, span: error.span });
    }
    for (const gloss of out.unplacedGloss) {
      record.reviews.push({ file: rel, line: gloss.line, raw: gloss.from, message: `unplaced gloss → ${gloss.to}` });
    }
    if (out.text !== original) writeFileSync(file, out.text);
    // A span that did not reparse was left as written: its gloss needs no check.
    const failed = new Set(out.parseErrors.map((error) => error.line));
    record.freeGlosses = freeGlosses.filter((gloss) => !failed.has(gloss.line));
  }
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

/** Walk order of the files under `paths` (default docs/grammar and docs/examples), each file once. */
export function passFiles(paths: string[]): string[] {
  const roots = paths.length ? paths : ["docs/grammar", "docs/examples"].filter((dir) => existsSync(dir));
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
