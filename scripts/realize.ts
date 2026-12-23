/**
 * Probes for realizer work (docs/meta/round-trip.md#probes): one text's round trip, or one gloss spelled.
 */
import { readFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import { morphGlossLine } from "../src/parse/morph-gloss.js";
import { isParseRejection } from "../src/parse/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { project } from "../src/realize/meaning.js";
import { gapSite } from "../src/realize/gaps.js";
import { spellGloss } from "../src/realize/realize.js";
import { realizeTurn } from "../src/realize/realize-turn.js";
import { isPhrase, readTurn, TurnRejected } from "../src/round-trip/corpus.js";
import { roundTrip, tripEntry } from "../src/round-trip/round-trip.js";
import { tripTexts } from "./lib/sweep.ts";
import { shortLines, writeLog } from "./lib/trip-triage.ts";

const cli = defineCli({
  summary: "Probes for realizer work (docs/meta/round-trip.md#probes): one text's round trip, or one gloss spelled.",
  commands: {
    view: {
      summary:
        "Each text read as one turn, through the round trip: its morph gloss, meaning views, realization and verdict.\n" +
        "Prints the parser's own morph gloss, each reading's meaning view (one JSON line per reading), what the realizer\n" +
        "writes for it (gloss and spelling, or its gap; each spelled after the turn's earlier realized lines, as the round\n" +
        "trip spells it), and the trip's verdict with its key, path and detail, as the round trip would judge it; each gap\n" +
        "also names where it was raised (`at …`, `gapSite`: the first src/realize/ frames that threw it).\n" +
        "Give texts, `-` for one text per line on stdin, or --key.",
      flags: {
        key: {
          type: "string",
          value: "KEY",
          help:
            "the same for every text behind a round-trip key (as `npm run round-trip -- --texts KEY` lists them); prints a\n" +
            "count line and the first 10 texts, clipped; saves all to tmp/logs/realize-view.txt",
        },
        has: {
          type: "string",
          value: "TEXT",
          help: "with --key: only the readings whose meaning-view JSON contains TEXT, and only texts with one",
        },
        short: {
          type: "boolean",
          help: "for each text only its parsed gloss and its trip's verdict and key, the detail clipped to 200 characters; not with --key",
        },
      },
      args: [{ name: "text", optional: true, variadic: true, help: "an Ageben text, read as one turn; `-` alone reads one text per line from stdin" }],
      exits: { 0: "the probes printed" },
    },
    spell: {
      summary: "Each morph gloss spelled as the realizer spells it (`spellGloss`): the Ageben line, or the `noSpell` / `noParse` gap with its detail.",
      args: [{ name: "gloss", variadic: true, help: "a morph gloss" }],
      exits: { 0: "the spellings printed" },
    },
  },
});
const parsed = cli.parse(process.argv.slice(2));
if (!parsed.command) cli.refuse("name a command: view or spell");
const mode = parsed.command;
const viewFlags = parsed.command === "view" ? parsed.flags : { key: undefined, has: undefined, short: false };
const given = parsed.command === "view" ? parsed.args.text : parsed.args.gloss;
const fromStdin = mode === "view" && given.length === 1 && given[0] === "-";
const items = fromStdin ? readFileSync(0, "utf8").split("\n").map((line) => line.trim()).filter(Boolean) : given;
const byKey = viewFlags.key !== undefined;
if (mode === "view") {
  if (byKey && items.length) cli.refuse("view takes texts or --key, not both");
  if (!byKey && !items.length) cli.refuse(fromStdin ? "stdin holds no text" : "view wants a text or --key");
  if (byKey && viewFlags.short) cli.refuse("--short takes texts, not --key");
  if (viewFlags.has !== undefined && !byKey) cli.refuse("--has works only with --key");
  if (byKey && !viewFlags.key) cli.refuse("--key wants a key");
  if (viewFlags.has === "") cli.refuse("--has wants a text");
}
// A deep `term()` recursion can fill V8's default 10 frames before the frame that threw.
if (mode === "view") Error.stackTraceLimit = 50;
const tables = loadDefaultTables();

/** A gap's site, as ` (at fn (file.ts:line) < …)`, or empty when it has none. */
const siteOf = (error?: Error): string => {
  const site = error && gapSite(error);
  return site ? ` (${site})` : "";
};

if (mode === "spell") {
  for (const gloss of items) {
    const out = spellGloss(gloss, "probe", tables);
    console.log("gap" in out ? `${gloss}\n  gap:${out.gap.kind} ${out.gap.detail}${siteOf(out.gap.error)}` : `${gloss}\n  → ${out.ageben}`);
  }
  process.exit(0);
}

if (byKey) {
  const { key, has } = viewFlags as { key: string; has?: string };
  const texts = [...new Set(tripTexts(roundTrip(tables), [key]).map((row) => row.text))];
  const blocks = texts.map((text) => viewLines(text, has)).filter((lines) => lines.length);
  const file = writeLog("realize-view.txt", blocks.flat());
  console.log(blocks.slice(0, 10).map((lines) => shortLines(lines, Infinity)).join("\n"));
  const kept = has ? `, ${blocks.length} with a reading whose view has ${has}` : "";
  console.log(`\n${texts.length} text(s) for ${key}${kept}; ${Math.min(10, blocks.length)} shown, all in ${file}`);
} else {
  for (const text of items) console.log(viewLines(text, undefined, viewFlags.short).join("\n"));
}

/**
 * One text read as one turn: its morph gloss, each reading's meaning view and realization, and the trip. With `has`, only
 * the readings whose view JSON contains it, and no lines at all when none does. With `short`, no views or realizations,
 * and the trip's detail clipped, with no path or site.
 */
function viewLines(text: string, has?: string, short = false): string[] {
  const lines = [`== ${text}`];
  try {
    lines.push(`  parsed gloss: ${morphGlossLine(text, tables)}`);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    lines.push(`  parsed gloss: (none: ${error.message.split("\n")[0]})`);
  }
  let readings;
  try {
    readings = readTurn(text, tables);
  } catch (error) {
    if (!(error instanceof TurnRejected)) throw error;
    return has ? [] : [...lines, `  does not read: ${error.message}`];
  }
  const meanings = project(readings, tables);
  if (short) {
    const { verdict, key, detail } = tripEntry({ ageben: text, source: "probe", readings, meanings }, tables);
    const clipped = detail && detail.length > 200 ? `${detail.slice(0, 200)}…` : detail;
    return [...lines, `  trip: ${verdict} ${key}${clipped ? ` (detail ${clipped})` : ""}`];
  }
  // Each reading spelled after the turn's earlier realized lines, as the round trip spells it, so a resume spells.
  const realized = realizeTurn(meanings, tables, isPhrase(text));
  let kept = 0;
  meanings.forEach((view, i) => {
    const json = JSON.stringify(view);
    if (has && !json.includes(has)) return;
    kept++;
    lines.push(`  view ${i}: ${json}`);
    const out = realized[i]!;
    lines.push("gap" in out ? `  realized ${i}: gap:${out.gap.kind} ${out.gap.key}: ${out.gap.detail}${siteOf(out.gap.error)}` : `  realized ${i}: ${out.gloss} → ${out.ageben}`);
  });
  if (has && !kept) return [];
  const trip = tripEntry({ ageben: text, source: "probe", readings, meanings }, tables);
  const site = trip.error && gapSite(trip.error);
  const extra = [trip.path && `path ${trip.path}`, trip.detail && `detail ${trip.detail}`, site].filter(Boolean).join("; ");
  lines.push(`  trip: ${trip.verdict} ${trip.key}${extra ? ` (${extra})` : ""}`);
  return lines;
}
