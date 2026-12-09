/**
 * The round trip (docs/meta/realizer.md#round-trip): every doc example read, realized and read again
 * (src/round-trip/round-trip.ts), printed as counts by verdict and by the key each trip is filed under: the key of its
 * first gap or difference, the one triage starts from.
 *
 * Options: --save  write the counts to tmp/state/round-trip.json
 *          --diff  print only the counts that changed since the save (with --save, then save the new counts)
 *          --ratchet  instead of counts, the ratchet's counts as JSON (`ratchetOf`: the ok list's size, and the failed
 *                  trips under the key of every part of every reading)
 *          --lower  lower the stored ratchet (src/round-trip/round-trip-ratchet.json, -ratchet-ok.txt and
 *                  -ratchet-notes.tsv, `ratchet-files.ts`) to the current run: the ok list gains each new ok trip and
 *                  drops each one no longer in the corpus, each stored key only falls, no key is added; prints each
 *                  change, and any listed trip no longer ok or key that rose or is new (the ratchet test fails on them)
 *          --check  --lower's comparison with nothing written (`checkRatchet`): the ok list's size stored → current,
 *                  each listed trip no longer ok, each key that rose or is new (with its accepted note) and each that
 *                  fell; exits 1 on a listed trip no longer ok or a key that rose or is new, the rises --lower names.
 *                  Takes no other flag. Saves its output, with the failed trips behind each key that rose or is new
 *                  (`risenTexts`), to tmp/logs/round-trip-check.log, named on the last line, so a rise needs no --texts run
 *          --lower --accept KEY … --reason TEXT  also raise each KEY to its current count and record why in the notes
 *                  file, so later --lower runs stop naming the rise: only for a key that already had failures, whose
 *                  trips now get further and stop at a later item (refused for a key at 0 or new)
 *          (no flag, or --diff)  after the counts, every trip of each verdict with 10 trips or fewer (`different`,
 *                  `unsettled`, rare gaps), with its file:line and key, so they need no --texts run; the whole output
 *                  is also saved to tmp/logs/round-trip-last.log, named on the last line
 *          --texts KEY …  instead of counts, the examples behind each key: a verdict (`gap:noRule`, `skipped:unread`),
 *                  a key (`claim`, `edge:force`), or a type that heads keys (`edge`); each text with its count and file;
 *                  also saved to tmp/logs/round-trip-texts.log, named on the last line
 *          --detail KEY …  as --texts, but each trip in full: verdict, key, file, text, realized gloss and spelling,
 *                  path, detail, and for a gap `at:`, the src/realize/ frames that raised it (`gapSite`). Prints the first 20 (`--limit N` for more; `--per-key N` for at most N from each key)
 *                  and saves all to tmp/logs/round-trip-detail.txt
 *          --tally KEY …  per key, its trip count, then each reason in the trips' detail lines (`tripReason`: the text
 *                  after the key or gloss, the gloss as `…`) with its count and one sample text with its file:line, the
 *                  commonest first; where triage of a key starts. Prints the top reasons, saves all to tmp/logs/round-trip-tally.txt
 *          --all-gaps  every gap of every trip, not just the first (`allTripGaps`): prints counts by gap kind, by each
 *                  gap's own key (not nested, nested, trips, distinct details) and the commonest noSpell words; saves one
 *                  line per gap to tmp/logs/round-trip-gaps.txt (with --json, the key table to tmp/state/round-trip-gaps.json)
 *          --prefer [FILE …]  instead of counts, the generated witnesses of the rows' preferences
 *                  (src/round-trip/prefer-witnesses.ts), for every grammar file or the FILEs named (`joins/relations.ts`):
 *                  one line per row with a `prefer` (its id, its fields, ok or what each failing witness wrote), all saved
 *                  to tmp/logs/round-trip-prefer.txt; exits 1 when a row fails. Takes no other flag
 *          --variants  with any of the above, run on the variant corpus (src/round-trip/variants.ts) instead of the doc
 *                  examples: its ratchet is src/round-trip/variant-ratchet.json, its save and logs are named
 *                  round-trip-variants*; the default run also counts the variants that read the same as their original
 *                  (a lost distinction or an unstated equivalence) and lists them in tmp/logs/round-trip-variants-same.txt
 *          --help, -h  print this comment and exit 0, before any other flag is read
 *
 * Run: npm run round-trip
 *      npm run round-trip -- --save
 *      npm run round-trip -- --diff
 *      npm run round-trip -- --check
 *      npm run round-trip -- --variants --check
 *      npm run round-trip -- --variants --all-gaps
 *      npm run round-trip -- --lower
 *      npm run round-trip -- --lower --accept unit:linker --reason "trips get past the stance frame (U12b)"
 *      npm run round-trip -- --texts claim edge
 *      npm run round-trip -- --detail gap:noSpell edge:force --limit 40
 *      npm run round-trip -- --detail edge:force unit:linker --per-key 1
 *      npm run round-trip -- --tally edge:force lexReading:restrictor
 *      npm run round-trip -- --all-gaps [--json]
 *      npm run round-trip -- --prefer joins/relations.ts
 * One text or one gloss: npm run realize -- view TEXT … | view --key KEY [--has TEXT] | spell GLOSS …
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { readSnapshot, writeSnapshot } from "../src/interpret/accounting-walk.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { gapSite } from "../src/realize/gaps.js";
import { preferLines, preferWitnesses, runCase, writer } from "../src/round-trip/prefer-witnesses.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { grammarFilePath } from "../src/lint/grammar-literals.js";
import {
  allTripGaps,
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
import { sameAsOriginal, variantCorpus, variantTrips } from "../src/round-trip/variants.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.ts";
import { collectTexts, countTrips, diffTrips, formatDiff, formatTexts, formatTrips, tripTexts, type TripCounts } from "./lib/sweep.ts";
import { formatTally, pickTrips, shortLines, tallyTrips, writeLog } from "./lib/trip-triage.ts";

const USAGE = "Usage: npm run round-trip -- [--variants] [--save] [--diff] | --ratchet | --check | --lower [--accept KEY … --reason TEXT] | --texts KEY … | --detail KEY … [--limit N] [--per-key N] | --tally KEY … | --all-gaps [--json] | --prefer [FILE …]";

const fail = (message: string): never => {
  console.error(`${message} ${USAGE}`);
  process.exit(1);
};

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  // The help is this file's header comment, without its comment marks.
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, "").trimEnd());
  process.exit(0);
}
if (process.argv[2] === "--prefer") printPrefer(process.argv.slice(3));

/** `--variants` (anywhere before a key list): the variant corpus, with its own ratchet, save and log names. */
const variants = process.argv.slice(2).includes("--variants");
const argv = process.argv.slice(2).filter((a) => a !== "--variants");
/** A save or log name, `round-trip` → `round-trip-variants` under `--variants`. */
const named = (name: string): string => (variants ? name.replace("round-trip", "round-trip-variants") : name);
const SAVE = named("round-trip.json");
const RATCHET: RatchetName = variants ? "variant" : "round-trip";
const RARE = 10;

const listFlag = argv.find((a) => a === "--texts" || a === "--detail" || a === "--tally");
const at = listFlag ? argv.indexOf(listFlag) : -1;
let listKeys = at >= 0 ? argv.slice(at + 1) : [];
/** Take `--NAME N` (detail only) out of the key list: its positive whole number, or undefined when absent. */
const countFlag = (name: string): number | undefined => {
  const i = listKeys.indexOf(name);
  if (i < 0) return undefined;
  if (listFlag !== "--detail") fail(`${name} goes with --detail.`);
  const n = Number(listKeys[i + 1]);
  if (!Number.isInteger(n) || n < 1) fail(`${name} takes a positive whole number.`);
  listKeys = [...listKeys.slice(0, i), ...listKeys.slice(i + 2)];
  return n;
};
const limit = countFlag("--limit");
const perKey = countFlag("--per-key");
let args = at >= 0 ? argv.slice(0, at) : argv;
/** `--accept KEY … --reason TEXT` (with --lower): the keys whose rise is recorded, and why. */
let accept: string[] = [];
let reason = "";
const acceptAt = args.indexOf("--accept");
const reasonAt = args.indexOf("--reason");
if (acceptAt >= 0 || reasonAt >= 0) {
  if (acceptAt < 0 || reasonAt < acceptAt) fail("--accept KEY … --reason TEXT: --reason comes after the keys.");
  accept = args.slice(acceptAt + 1, reasonAt);
  reason = args.slice(reasonAt + 1).join(" ").trim();
  if (!accept.length || accept.some((a) => a.startsWith("--"))) fail("--accept takes one or more keys.");
  if (!reason) fail("--accept needs --reason TEXT: why the rise is expected.");
  args = args.slice(0, acceptAt);
  if (!args.includes("--lower")) fail("--accept goes with --lower.");
}
const bad = args.filter((a) => !["--save", "--diff", "--ratchet", "--check", "--lower", "--all-gaps", "--json"].includes(a));
if (bad.length) fail(`Unknown argument ${bad[0]}.`);
if (listFlag && (!listKeys.length || args.length)) fail(`${listFlag} takes one or more keys and no other flag.`);
const ratchet = args.includes("--ratchet");
const check = args.includes("--check");
const lower = args.includes("--lower");
const alone = ratchet ? "--ratchet" : check ? "--check" : lower ? "--lower" : "";
if (alone && args.length > 1) fail(`${alone} takes no other flag.`);

const gapsMode = args.includes("--all-gaps");
if (gapsMode && args.some((a) => a !== "--all-gaps" && a !== "--json")) fail("--all-gaps takes only --json.");
if (args.includes("--json") && !gapsMode) fail("--json goes with --all-gaps.");

// A deep `term()` recursion can fill V8's default 10 frames before the frame that threw; only --detail prints sites.
if (listFlag === "--detail") Error.stackTraceLimit = 50;
const started = Date.now();
if (gapsMode) {
  const tables = loadDefaultTables();
  printGaps(allTripGaps(tables, variants ? variantCorpus(tables) : undefined), args.includes("--json"));
  console.log(`\n${((Date.now() - started) / 1000).toFixed(1)} s`);
  process.exit(0);
}
const tables = loadDefaultTables();
const trips = variants ? variantTrips(tables) : roundTrip(tables);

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
  const { lines, failed: rose, risen } = checkRatchet(readRatchet(RATCHET), ratchetOf(trips));
  console.log(lines.join("\n"));
  const file = writeLog(named("round-trip-check.log"), [...lines, ...risenTexts(trips, risen)]);
  console.log(rose ? `\nThe ratchet rose: the trips behind each rise are in ${file}.` : `\nThe ratchet holds. Output saved to ${file}`);
  process.exit(rose ? 1 : 0);
}
if (lower) {
  writeLowered(ratchetOf(trips), accept, reason);
  process.exit(0);
}

const save = args.includes("--save");
const diff = args.includes("--diff");
const before = diff ? readSnapshot<TripCounts>(SAVE) : undefined;
if (diff && !before) {
  console.error(`No saved counts at ${tmpRel("state", SAVE)}; run npm run round-trip -- --save first.`);
  process.exit(1);
}

const counts = countTrips(trips);
const out = [...(before ? formatDiff(diffTrips(before, counts)) : formatTrips(counts)), ...rareVerdicts(trips), ...(variants ? sameLines() : []), "", `${((Date.now() - started) / 1000).toFixed(1)} s`];
if (save) out.push(`Saved to ${writeSnapshot(SAVE, counts)}`);
console.log(out.join("\n"));
console.log(`Output saved to ${writeLog(named("round-trip-last.log"), out)}`);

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

/** Lower the stored ratchet to `now` (`lowerRatchet`), raising the `accept` keys with `reason`, and write the file. */
function writeLowered(now: Ratchet, accept: readonly string[], reason: string): void {
  const out = lowerRatchet(readRatchet(RATCHET), now, accept, reason, new Date().toISOString().slice(0, 10));
  if ("error" in out) fail(out.error);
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
  const same = sameAsOriginal(tables);
  const file = writeLog(named("round-trip-same.txt"), same.map((v) => `${v.source}\t${v.original}\t${v.ageben}`));
  return ["", `variants that read the same as their original (gloss differs): ${same.length} of ${variantCorpus(tables).length}, in ${file}`];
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
  const bad = names.filter((n) => n.startsWith("--") || !GRAMMAR_FILES.some((f) => f.file === grammarFilePath(n)));
  if (bad.length) fail(bad[0]!.startsWith("--") ? "--prefer takes grammar files and no other flag." : `No file in src/grammar/index.ts is ${bad[0]}.`);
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
