/**
 * The round trip (docs/meta/realizer.md#round-trip): every doc example read, realized and read again
 * (src/round-trip/round-trip.ts), printed as counts by verdict and by the key each trip is filed under: the key of its
 * first gap or difference, the one triage starts from. Its other modes keep and check the ratchet, list the trips
 * behind a key, tally their reasons, count every gap, judge the rows' preference witnesses, and run on the variant
 * corpus. One text or one gloss: `npm run realize`. A run seeds the parser from the lookahead cache and keeps its trips in
 * the trip cache (scripts/lib/trip-cache-file.ts); `--no-cache` runs with neither.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { readSnapshot, writeSnapshot } from "../src/interpret/accounting-walk.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { useLookaheadCache } from "../src/parse/lookahead-cache.js";
import { gapSite } from "../src/realize/gaps.js";
import { preferLines, preferWitnesses, runCase, writer } from "../src/round-trip/prefer-witnesses.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { grammarFilePath } from "../src/lint/grammar-literals.js";
import {
  allTripGaps,
  checkEnd,
  checkRatchet,
  failed,
  gapRows,
  lowerRatchet,
  ratchetOf,
  roundTrip,
  type Lowered,
  type Ratchet,
  type Trip,
  type TripGaps,
} from "../src/round-trip/round-trip.js";
import { readRatchet, writeRatchet, type RatchetName } from "../src/round-trip/ratchet-files.js";
import type { TripCache } from "../src/round-trip/trip-cache.js";
import { contextRejections, sameAsOriginal, variantCorpus, variantTrips, type ContextRejection } from "../src/round-trip/variants.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.ts";
import { collectTexts, countTrips, diffTrips, formatDiff, formatTexts, formatTrips, tripTexts, type TripCounts } from "./lib/sweep.ts";
import { formatTally, pickTrips, shortLines, tallyTrips, writeLog } from "./lib/trip-triage.ts";
import { readTripCache, saveTripCache, tripCacheFile, tripFingerprint } from "./lib/trip-cache-file.ts";

const keyWord = (word: string): boolean => !word.startsWith("--");
const positive = (value: string) => /^[1-9]\d*$/.test(value) || "a positive whole number";

const cli = defineCli({
  summary:
    "The round trip (docs/meta/realizer.md#round-trip): every doc example read, realized and read again, printed as counts\n" +
    "by verdict and by the key each trip is filed under: the key of its first gap or difference, the one triage starts from.\n" +
    "With no flag (or --diff), after the counts, every trip of each verdict with 10 trips or fewer (`different`,\n" +
    "`unsettled`, rare gaps), with its file:line and key, so they need no --texts run; the whole output is also saved to\n" +
    "tmp/logs/round-trip-last.log, named on the last line. One text or one gloss: `npm run realize -- view TEXT …`.",
  flags: {
    save: { type: "boolean", help: "write the counts to tmp/state/round-trip.json" },
    diff: { type: "boolean", help: "print only the counts that changed since the save (with --save, then save the new counts)" },
    ratchet: {
      type: "boolean",
      help:
        "instead of counts, the ratchet's counts as JSON (`ratchetOf`: the ok list's size, and the failed trips under the\n" +
        "key of every part of every reading). Takes no other flag",
    },
    check: {
      type: "boolean",
      help:
        "--lower's comparison with nothing written (`checkRatchet`): the ok list's size stored → current, each listed trip\n" +
        "no longer ok, each key that rose or is new (with its accepted note) and each that fell; exits 1 on a listed trip no\n" +
        "longer ok or a key that rose or is new, the rises --lower names. Takes no other flag. Saves its output, with the\n" +
        "failed trips behind each key that rose or is new (`risenTexts`), to tmp/logs/round-trip-check.log, named on the\n" +
        "last line, so a rise needs no --texts run",
    },
    lower: {
      type: "boolean",
      help:
        "lower the stored ratchet (src/round-trip/round-trip-ratchet.json, -ratchet-ok.txt and -ratchet-notes.tsv,\n" +
        "`ratchet-files.ts`) to the current run: the ok list gains each new ok trip and drops each one no longer in the\n" +
        "corpus, each stored key only falls, no key is added; prints each change, and any listed trip no longer ok or key\n" +
        "that rose or is new (the ratchet test fails on them). Takes no other flag but --accept and --reason",
    },
    accept: {
      type: "string",
      value: "KEY",
      more: keyWord,
      help:
        "with --lower and --reason: also raise each KEY to its current count and record why in the notes file, so later\n" +
        "--lower runs stop naming the rise: for a key that already had failures, whose trips now get further and stop at a\n" +
        "later item, or a key the file has never held, added at its count (`lowerRatchet`; docs/meta/realizer.md, the\n" +
        "ratchet's rules); refused for a key stored at 0 (under --variants, only when an ok-listed trip failed), one not\n" +
        "above its stored count, and a new one with no failed trips",
    },
    reason: { type: "string", value: "TEXT", more: keyWord, help: "with --accept: why the rise is expected (its words are joined with spaces)" },
    texts: {
      type: "string",
      value: "KEY",
      more: keyWord,
      help:
        "instead of counts, the examples behind each key: a verdict (`gap:noRule`, `skipped:unread`), a key (`claim`,\n" +
        "`edge:force`), or a type that heads keys (`edge`); each text with its count and file; also saved to\n" +
        "tmp/logs/round-trip-texts.log, named on the last line. Takes no other flag",
    },
    detail: {
      type: "string",
      value: "KEY",
      more: keyWord,
      help:
        "as --texts, but each trip in full: verdict, key, file, text, realized gloss and spelling, path, detail, and for a\n" +
        "gap `at:`, the src/realize/ frames that raised it (`gapSite`). Prints the first 20 and saves all to\n" +
        "tmp/logs/round-trip-detail.txt. Takes no other flag but --limit and --per-key",
    },
    limit: { type: "string", value: "N", check: positive, help: "with --detail: print the first N trips (default 20)" },
    "per-key": { type: "string", value: "N", check: positive, help: "with --detail: print at most N trips from each key (then no limit unless --limit)" },
    tally: {
      type: "string",
      value: "KEY",
      more: keyWord,
      help:
        "per key, its trip count, then each reason in the trips' detail lines (`tripReason`: the text after the key or\n" +
        "gloss, the gloss as `…`) with its count and one sample text with its file:line, the commonest first; where triage\n" +
        "of a key starts. Prints the top reasons, saves all to tmp/logs/round-trip-tally.txt. Takes no other flag",
    },
    "all-gaps": {
      type: "boolean",
      help:
        "every gap of every trip, not just the first (`allTripGaps`): prints counts by gap kind, by each gap's own key (not\n" +
        "nested, nested, trips, distinct details) and the commonest noSpell words; saves one line per gap to\n" +
        "tmp/logs/round-trip-gaps.txt. Takes no other flag but --json",
    },
    json: { type: "boolean", help: "with --all-gaps: also save the key table to tmp/state/round-trip-gaps.json" },
    prefer: {
      type: "boolean",
      help:
        "instead of counts, the generated witnesses of the rows' preferences (src/round-trip/prefer-witnesses.ts), for\n" +
        "every grammar file or the FILEs named: one line per row with a `prefer` (its id, its fields, ok or what each\n" +
        "failing witness wrote), all saved to tmp/logs/round-trip-prefer.txt; exits 1 when a row fails. Takes no other flag",
    },
    variants: {
      type: "boolean",
      help:
        "with any of the above but --prefer, run on the variant corpus (src/round-trip/variants.ts) instead of the doc\n" +
        "examples: its ratchet is src/round-trip/variant-ratchet.json, its save and logs are named round-trip-variants*;\n" +
        "the default run also counts the variants that read the same as their original (a lost distinction or an unstated\n" +
        "equivalence) and lists them in tmp/logs/round-trip-variants-same.txt",
    },
    rejected: {
      type: "boolean",
      help:
        "with --variants: instead of counts, the context candidates the parser rejects (a statement example as a question,\n" +
        "denied, after `varn`, or with a `bl-` item later in its list; src/round-trip/variants.ts), for triage: a count per\n" +
        "rejection id, then those with no rejection id apart, each in tmp/logs/round-trip-variants-rejected.txt. They count\n" +
        "in no ratchet. Takes no other flag",
    },
    "no-cache": {
      type: "boolean",
      help:
        "with any of the above: run with no cache, neither seeding the parser from the lookahead cache\n" +
        "(tmp/cache/lookahead.json) nor serving or keeping trips in the trip cache (tmp/cache/round-trip-trips.json, under\n" +
        "--variants round-trip-variants-trips.json; docs/meta/realizer.md#trip-cache). --detail, --all-gaps and --prefer\n" +
        "never use the trip cache",
    },
  },
  args: [
    {
      name: "FILE",
      optional: true,
      variadic: true,
      check: (name: string) => GRAMMAR_FILES.some((f) => f.file === grammarFilePath(name)) || "a file in src/grammar/index.ts",
      help: "with --prefer: a grammar file (`joins/relations.ts`)",
    },
  ],
  exits: {
    0: "the run printed (and its log saved)",
    1: [
      "--check: a listed trip no longer ok, or a key that rose or is new",
      "--prefer: a row fails",
      "--diff: no saved counts to compare with",
    ],
  },
});

const { flags, args: files } = cli.parse(process.argv.slice(2));
/** The flags given, but --variants and --no-cache. */
const given = Object.entries(flags)
  .filter(([name, value]) => name !== "variants" && name !== "no-cache" && value !== undefined && value !== false)
  .map(([name]) => `--${name}`);
const others = (...allowed: string[]): string[] => given.filter((name) => !allowed.includes(name));
if (files.FILE.length && !flags.prefer) cli.refuse("a grammar FILE goes with --prefer");
const noCache = flags["no-cache"];
// Before the first parse: the parser starts from the DFA states an earlier run learned (docs/meta/parser-pipeline.md#lookahead-cache).
if (!noCache) useLookaheadCache();
if (flags.prefer) {
  if (given.length > 1 || flags.variants) cli.refuse("--prefer takes grammar files and no other flag");
  printPrefer(files.FILE);
}

/** `--variants`: the variant corpus, with its own ratchet, save and log names. */
const variants = flags.variants;
/** A save or log name, `round-trip` → `round-trip-variants` under `--variants`. */
const named = (name: string): string => (variants ? name.replace("round-trip", "round-trip-variants") : name);
const SAVE = named("round-trip.json");
const RATCHET: RatchetName = variants ? "variant" : "round-trip";
const RARE = 10;

const lists = (["texts", "detail", "tally"] as const).filter((name) => flags[name]);
const listName = lists[0];
const listFlag = listName && `--${listName}`;
const listKeys = listName ? flags[listName]! : [];
if (lists.length > 1) cli.refuse(`${listFlag} takes one or more keys and no other flag`);
for (const name of ["--limit", "--per-key"]) if (given.includes(name) && listFlag !== "--detail") cli.refuse(`${name} goes with --detail`);
if (listFlag && others(listFlag, "--limit", "--per-key").length) cli.refuse(`${listFlag} takes one or more keys and no other flag`);
const limit = flags.limit === undefined ? undefined : Number(flags.limit);
const perKey = flags["per-key"] === undefined ? undefined : Number(flags["per-key"]);
/** `--accept KEY … --reason TEXT` (with --lower): the keys whose rise is recorded, and why. */
const accept = flags.accept ?? [];
const reason = (flags.reason ?? []).join(" ").trim();
if (flags.accept || flags.reason) {
  if (!flags.accept) cli.refuse("--reason goes with --accept KEY …");
  if (!reason) cli.refuse("--accept needs --reason TEXT: why the rise is expected");
  if (!flags.lower) cli.refuse("--accept goes with --lower");
}
const ratchet = flags.ratchet;
const check = flags.check;
const lower = flags.lower;
const alone = ratchet ? "--ratchet" : check ? "--check" : lower ? "--lower" : "";
if (alone && others(alone, ...(lower ? ["--accept", "--reason"] : [])).length) cli.refuse(`${alone} takes no other flag`);

if (flags.rejected && (!variants || given.length > 1)) cli.refuse("--rejected goes with --variants and no other flag");

const gapsMode = flags["all-gaps"];
if (gapsMode && others("--all-gaps", "--json").length) cli.refuse("--all-gaps takes only --json");
if (flags.json && !gapsMode) cli.refuse("--json goes with --all-gaps");

// A deep `term()` recursion can fill V8's default 10 frames before the frame that threw; only --detail prints sites.
if (listFlag === "--detail") Error.stackTraceLimit = 50;
const started = Date.now();
if (gapsMode) {
  const tables = loadDefaultTables();
  printGaps(allTripGaps(tables, variants ? variantCorpus(tables) : undefined), flags.json);
  console.log(`\n${((Date.now() - started) / 1000).toFixed(1)} s`);
  process.exit(0);
}
/** The trip cache: none with --no-cache, nor for --detail, whose gap sites need each trip's `error`, which it does not keep. */
const tripCache = noCache || listFlag === "--detail" ? undefined : openTripCache();
const tables = loadDefaultTables();
if (flags.rejected) {
  printRejected(contextRejections(tables, tripCache));
  process.exit(0);
}
const trips = variants ? variantTrips(tables, tripCache) : roundTrip(tables, tripCache);

if (listFlag === "--texts") {
  console.log(formatTexts(tripTexts(trips, listKeys), listKeys, { counted: "trips", none: "trip" }).join("\n"));
  process.exit(0);
}
if (listFlag === "--detail") {
  printDetail(trips, listKeys, limit ?? (perKey ? Infinity : 20), perKey);
  process.exit(0);
}
if (listFlag === "--tally") {
  const tallies = tallyTrips(trips, listKeys);
  const top = formatTally(tallies, 8);
  const file = writeLog(named("round-trip-tally.txt"), formatTally(tallies));
  console.log(shortLines(top, top.length));
  console.log(`\n${tallies.reduce((n, t) => n + t.reasons.length, 0)} reason(s) for ${listKeys.join(", ")}; up to 8 per key shown, all in ${file}`);
  process.exit(0);
}
if (ratchet) {
  const now = ratchetOf(trips);
  console.log(JSON.stringify({ ok: now.ok.length, keys: now.keys }, null, 2));
  process.exit(0);
}
if (check) {
  const { lines, more, failed: rose, risen } = checkRatchet(readRatchet(RATCHET), ratchetOf(trips));
  console.log(lines.join("\n"));
  const file = writeLog(named("round-trip-check.log"), [...lines, ...more, ...risenTexts(trips, risen)]);
  console.log(`\n${checkEnd(rose, file)}`);
  process.exit(rose ? 1 : 0);
}
if (lower) {
  writeLowered(ratchetOf(trips), accept, reason);
  process.exit(0);
}

const save = flags.save;
const diff = flags.diff;
const before = diff ? readSnapshot<TripCounts>(SAVE) : undefined;
if (diff && !before) {
  console.error(`No saved counts at ${tmpRel("state", SAVE)}; run npm run round-trip -- --save first.`);
  process.exit(1);
}

const counts = countTrips(trips);
const out = [...(before ? formatDiff(diffTrips(before, counts)) : formatTrips(counts)), ...rareVerdicts(trips), ...(variants ? sameLines() : []), "", `${((Date.now() - started) / 1000).toFixed(1)} s${keptLine()}`];
if (save) out.push(`Saved to ${writeSnapshot(SAVE, counts)}`);
console.log(out.join("\n"));
console.log(`Output saved to ${writeLog(named("round-trip-last.log"), out)}`);

/**
 * The mode's trip cache (docs/meta/realizer.md#trip-cache), read under the fingerprint of what a trip reads and saved
 * at exit with the entries this run used; none, said on stderr, when the fingerprint cannot be made.
 */
function openTripCache(): TripCache | undefined {
  const fingerprint = tripFingerprint();
  if (!("key" in fingerprint)) {
    console.error(`No trip cache: ${fingerprint.reason}`);
    return undefined;
  }
  const file = tripCacheFile(named("round-trip-trips.json"));
  const cache = readTripCache(file, fingerprint.key);
  process.on("exit", () => saveTripCache(file, fingerprint.key, cache));
  return cache;
}

/** For the timing line: how many trips the trip cache served. */
function keptLine(): string {
  if (!tripCache) return "";
  const { hits, misses } = tripCache.trips;
  return `, ${hits} of ${hits + misses} trips from the trip cache`;
}

/** Each matching trip in full; the first `max` on stdout (with `perKey`, at most that many from each key), all in a log file. */
function printDetail(all: readonly Trip[], keys: readonly string[], max: number, perKey?: number): void {
  const hits = pickTrips(all, keys);
  const blocks = hits.map((t) => {
    const site = t.error && gapSite(t.error);
    return [
      `${t.verdict} ${t.key}  ${t.source}`,
      `  text:     ${t.ageben}`,
      ...(t.gloss ? [`  gloss:    ${t.gloss}`] : []),
      ...(t.realized ? [`  realized: ${t.realized}`] : []),
      ...(t.path ? [`  path:     ${t.path}`] : []),
      ...(t.detail ? [`  detail:   ${t.detail}`] : []),
      ...(site ? [`  at:       ${site.slice("at ".length)}`] : []),
    ].join("\n");
  });
  const file = writeLog(named("round-trip-detail.txt"), blocks.join("\n\n").split("\n"));
  const shown = new Set(pickTrips(hits, keys, perKey).slice(0, max));
  const out = blocks.filter((_, i) => shown.has(hits[i]!));
  console.log(out.map((b) => shortLines(b.split("\n"), Infinity)).join("\n\n"));
  console.log(`\n${hits.length} trip(s) for ${keys.join(", ")}; ${out.length} shown${perKey ? ` (at most ${perKey} per key)` : ""}, all in ${file}`);
}

/**
 * Lower the stored ratchet to `now` (`lowerRatchet`), raising the `accept` keys with `reason`, and write the file; the
 * variant ratchet accepts a key stored at 0 when no ok-listed trip failed (its corpus gains texts).
 */
function writeLowered(now: Ratchet, accept: readonly string[], reason: string): void {
  const out = lowerRatchet(readRatchet(RATCHET), now, accept, reason, new Date().toISOString().slice(0, 10), RATCHET === "variant");
  if ("error" in out) cli.refuse(out.error);
  const { next, changes, rose } = out as Exclude<Lowered, { error: string }>;
  writeRatchet(RATCHET, next);
  console.log(changes.length ? `Lowered ${changes.length}: ${changes.join(", ")}` : "Nothing to lower.");
  if (!rose.length) return;
  console.log(`Not lowered (worse than stored): ${rose.join(", ")}`);
  if (rose.some((r) => r.includes(" rose ")))
    console.log(`A key that rose because trips now get further (a later gap, no new failure): record it with --lower --accept KEY … --reason TEXT (notes already accepted are in src/round-trip/${RATCHET}-ratchet-notes.tsv).`);
}

/**
 * For `--check`'s log: the failed trips behind each key that rose or is new, grouped by text. The ratchet counts a
 * trip under each of its part keys, so this matches `partKeys`, not the key a trip is filed under (as `--texts` does).
 */
function risenTexts(all: readonly Trip[], keys: readonly string[]): string[] {
  if (!keys.length) return [];
  const hits = keys.flatMap((key) => all.filter((t) => failed(t) && t.partKeys.includes(key)).map((t) => ({ key, text: `${t.verdict} ${t.key}  ${t.ageben}`, file: t.source })));
  return ["", "failed trips behind each key that rose or is new:", ...formatTexts(collectTexts(hits), keys, { counted: "trips", none: "trip" })];
}

/** The variants that read the same as their original (`sameAsOriginal`): their count, and each in a log. */
function sameLines(): string[] {
  const same = sameAsOriginal(tables, tripCache);
  const file = writeLog(named("round-trip-same.txt"), same.map((v) => `${v.source}\t${v.original}\t${v.ageben}`));
  return ["", `variants that read the same as their original (gloss differs): ${same.length} of ${variantCorpus(tables, tripCache).length}, in ${file}`];
}

/**
 * `--rejected`: the rejected context candidates' count per rejection id, most first, then those with no id, each of
 * these shown up to `RARE`; every one in a log.
 */
function printRejected(rejected: readonly ContextRejection[]): void {
  const byId = new Map<string, ContextRejection[]>();
  const none: ContextRejection[] = [];
  for (const r of rejected) {
    if (r.rejection === null) none.push(r);
    else (byId.get(r.rejection) ?? byId.set(r.rejection, []).get(r.rejection)!).push(r);
  }
  const groups = [...byId].sort(([a, x], [b, y]) => y.length - x.length || a.localeCompare(b));
  const line = (r: ContextRejection): string => `  ${r.source}\t${r.ageben}\t${r.message}`;
  const noId = `no rejection id: ${none.length}`;
  const file = writeLog(named("round-trip-rejected.txt"), [...groups.flatMap(([id, rs]) => [`${id}: ${rs.length}`, ...rs.map(line)]), noId, ...none.map(line)]);
  const shown = [...groups.map(([id, rs]) => `${id}: ${rs.length}`), noId, ...none.slice(0, RARE).map(line)];
  console.log([...shown, "", `${rejected.length} context candidate(s) rejected, each in ${file}`].join("\n"));
}

/** The trips behind each verdict with at most `RARE` of them (not `ok`, not skipped), so they need no `--texts` run. */
function rareVerdicts(all: readonly Trip[]): string[] {
  const byVerdict = new Map<string, Trip[]>();
  for (const t of all) if (failed(t)) (byVerdict.get(t.verdict) ?? byVerdict.set(t.verdict, []).get(t.verdict)!).push(t);
  const lines: string[] = [];
  for (const [verdict, list] of [...byVerdict].sort(([a], [b]) => a.localeCompare(b))) {
    if (list.length > RARE) continue;
    lines.push(`${verdict} (${list.length}):`, ...list.map((t) => `  ${clip(`${t.ageben}  ${t.source}  ${t.key}`)}`));
  }
  return lines.length ? ["", `verdicts with ${RARE} trips or fewer, each trip:`, ...lines] : [];
}

/** The `--all-gaps` summary on stdout; one line per gap in a log, and with `json` the key table in tmp/state. */
function printGaps(all: readonly TripGaps[], json: boolean): void {
  const gaps = all.flatMap((trip) => trip.gaps.map((gap) => ({ ...gap, trip })));
  const top = (gap: { nested: boolean }): boolean => !gap.nested;
  const lines = gaps.map((g) => `${g.key}  ${g.kind}  ${g.nested ? "nested" : "-"}  ${g.detail}  ‖ ${clip(`${g.trip.source} ${g.trip.ageben}`)}`);
  const file = writeLog(named("round-trip-gaps.txt"), lines);
  const kinds = new Map<string, [number, number]>();
  for (const g of gaps) {
    const n = kinds.get(g.kind) ?? kinds.set(g.kind, [0, 0]).get(g.kind)!;
    n[g.nested ? 1 : 0]++;
  }
  const rows = gapRows(all);
  const words = new Map<string, number>();
  for (const g of gaps) if (g.kind === "noSpell" && !g.detail.includes(": ")) words.set(g.detail.replace(/_[\d,]+/g, "_N"), (words.get(g.detail.replace(/_[\d,]+/g, "_N")) ?? 0) + 1);
  const pad = (n: number): string => String(n).padStart(6);
  console.log(
    [
      `trips judged: ${all.length}, with at least one gap: ${all.filter((t) => t.gaps.length).length}`,
      `gaps: ${gaps.length}, not nested: ${gaps.filter(top).length}`,
      "",
      "by kind (not nested, nested):",
      ...[...kinds].sort((a, b) => b[1][0] - a[1][0]).map(([kind, [n, m]]) => `${pad(n)}${pad(m)}  ${kind}`),
      "",
      `by key, top 40 of ${rows.length} (not nested, nested, trips, details):`,
      ...rows.slice(0, 40).map((r) => `${pad(r.gaps)}${pad(r.nested)}${pad(r.trips)}${pad(r.details)}  ${r.key}`),
      "",
      `noSpell words, top 30 of ${words.size} (digits as _N):`,
      ...[...words].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 30).map(([word, n]) => `${pad(n)}  ${word}`),
      "",
      `One line per gap in ${file}`,
    ].join("\n"),
  );
  if (!json) return;
  const out = tmpPath("state", named("round-trip-gaps.json"));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(rows, null, 2)}\n`);
  console.log(`Key table saved to ${tmpRel("state", named("round-trip-gaps.json"))}`);
}

/** `--prefer [FILE …]`: each row's preference witnesses judged (`preferLines`), on stdout and in a log; exits 1 on a failing row. */
function printPrefer(names: readonly string[]): never {
  const files = names.length ? GRAMMAR_FILES.filter((f) => names.some((n) => f.file === grammarFilePath(n))) : GRAMMAR_FILES;
  const tables = loadDefaultTables();
  const written = writer(tables);
  const rows = preferWitnesses(files, tables, written);
  const { lines, failed } = preferLines(rows, (c) => runCase(c, tables, written));
  const out = [...lines, "", `${rows.length} row(s) with a prefer, ${failed} failing`];
  console.log(out.join("\n"));
  console.log(`Output saved to ${writeLog("round-trip-prefer.txt", out)}`);
  process.exit(failed ? 1 : 0);
}
