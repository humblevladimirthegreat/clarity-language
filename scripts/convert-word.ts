/**
 * Place Ageben roots: published rows, or one English word; also the root-tails report and the onset cells.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { invariant } from "../src/assert.js";
import { parseCsv, serializeCsv } from "../src/csv.js";
import { defineCli } from "../src/define-cli.mjs";
import {
  parseCompoundCsv,
  remapTailSuffixVowels,
  retieCompoundRows,
  serializeCompoundCsv,
  validateCompoundRows,
} from "../src/lexicon-compounds.js";
import { resyncClosedRootsSource } from "../src/closed-roots.js";
import { lookupPronunciation } from "../src/cmu-dict.js";
import { placePublishedRoots, pronunciationsFor } from "../src/lexicon-place.js";
import { isJoinOverlayKind, parseOverlayCsv, parsePublishedCsv } from "../src/lexicon-search.js";
import { placeRoot } from "../src/place-root.js";
import {
  holderHostForms,
  invertShapeLastVowels,
  PLACE_KIND,
  planShortLastVowels,
  shapeLastVowelsFromRoots,
  sizeFieldError,
  tailFieldsError,
  validateRootTails,
  type Kind,
  type Shape,
  type Size,
} from "../src/root-tails.js";
import { firstConsonant, placeTailRoots } from "../src/root-tails-place.js";
import { RETIE_MAP_RELATIVE_PATH, serializeRetieMap, type RetiePair } from "../src/retie/map.js";
import {
  AGEBEN_CONSONANTS,
  AGEBEN_VOWELS,
  letterDistribution,
  toAgebenWord,
} from "../src/word-converter.js";
import { REPO_ROOT, dataPath } from "../src/repo-paths.js";
import { printTailsReport } from "./lib/tails-report.js";
import { compoundPartDrift, retieSenseForm, rowMatchesOnly } from "../src/retie/lexicon.js";
import { asSpelling } from "../src/forms/spelling.js";

const publishedPath = dataPath("lexicon-published.csv");

/** Published columns every row fills; `root` may be empty on a row still waiting for one. */
const PUBLISHED_REQUIRED_COLS = ["concrete", "kind"] as const;
/** Published columns this script reads, which the header must have. */
const PUBLISHED_COLS = ["emoji", "concrete", "root", "kind", "shape", "size", "onset", "abstract", "english_by_pos", "core"] as const;
type PublishedCol = (typeof PUBLISHED_COLS)[number];

/** `lexicon-published.csv`, read so that a missing column, an empty required cell or a short row throws. */
function readPublished(): { headers: string[]; rows: Record<string, string>[] } {
  const parsed = parseCsv(readFileSync(publishedPath, "utf8"), publishedPath, { requireCols: PUBLISHED_REQUIRED_COLS });
  const absent = PUBLISHED_COLS.filter((col) => !parsed.headers.includes(col));
  invariant(absent.length === 0, () => `${publishedPath}: header has no column ${absent.join(", ")}`);
  return parsed;
}

/** One published cell, trimmed; `readPublished` has checked the header, so a miss is a bug. */
function cell(row: Record<string, string>, col: PublishedCol): string {
  const value = row[col];
  invariant(value !== undefined, () => `${publishedPath}: row has no ${col} cell`);
  return value.trim();
}
const overlayPath = dataPath("lexicon-overlays.csv");
const compoundsPath = dataPath("lexicon-compounds.csv");
const closedRootsPath = join(REPO_ROOT, "src", "closed-roots.ts");

const OVERLAY_HEADERS = ["sense_form", "pos", "emoji", "kind", "gloss", "definition", "mnemonic", "anchor", "job"];

const cli = defineCli({
  summary:
    "Places Ageben roots. <english> alone prints the best three-letter root by English echo. With --kind and --shape\n" +
    "(and --size where the kind takes one) it prints the five-letter root-tails root that word would take beside the\n" +
    "published lexicon; with --kind named alone, the place-name root.\n" +
    "--lexicon (with --only or --all) rewrites the published/overlay/compound CSVs and dumps\n" +
    `${RETIE_MAP_RELATIVE_PATH} for npm run retie-docs. A row keeps its root's length; a new row takes an\n` +
    "annealed three-letter root when it is overlay-backed (or a marked pronoun), a place-name root when its kind is\n" +
    "named, and a root-tails five-letter root from its kind and shape otherwise, its middle vowel steered by its size.\n" +
    "A three-letter row also takes its tail from kind and shape (the first vowel is free).\n" +
    "Examples: fishing; knife --kind tool --shape takes-away --size medium; --lexicon --only breaker.",
  flags: {
    kind: { type: "string", value: "KIND", help: "with one English word: the row kind for a five-letter root-tails root (named: a place-name root)" },
    shape: { type: "string", value: "SHAPE", help: "with one English word and --kind: the row shape" },
    size: { type: "string", value: "SIZE", help: "with one English word and --kind: the row size, where the kind takes one" },
    lexicon: {
      type: "boolean",
      help: `re-place published rows, rewriting the published/overlay/compound CSVs and writing ${RETIE_MAP_RELATIVE_PATH}; needs --only or --all`,
    },
    only: {
      type: "string",
      value: "ROWS",
      multiple: true,
      help:
        "limit --lexicon to matching published rows (LITERAL, EMOJI or ROOT; repeatable or comma-separated); every\n" +
        "other root stays put",
    },
    all: {
      type: "boolean",
      help:
        "with --lexicon, re-place every five-letter and place-name row, and rewrite three-letter last vowels and\n" +
        "tail-suffix vowels from kind and shape while keeping the first vowel",
    },
    steps: {
      type: "string",
      value: "N",
      check: (value) => (Number.isInteger(Number(value)) && Number(value) >= 0) || "a whole number",
      help: "with --lexicon, the five-letter annealing steps",
    },
    report: { type: "boolean", help: "print the root-tails report for the published lexicon" },
    onsets: {
      type: "boolean",
      help:
        "fill each empty onset cell (the English label's first consonant, from CMU) on a five-letter tail row, and\n" +
        "list the cells that differ from CMU; --lexicon fills them on the rows it places before placing, and clears\n" +
        "them on a row that lands on another length",
    },
  },
  args: [{ name: "english", optional: true, variadic: true, help: "the English word (several words are joined with spaces)" }],
  exits: {
    0: "the root, report or placement printed (and written, with --lexicon or --onsets)",
    1: ["a kind, shape or size the root tails do not take", "a placement or validation failed"],
  },
});

type CliOptions = {
  lexicon: boolean;
  report: boolean;
  onsets: boolean;
  steps?: number | undefined;
  all: boolean;
  only: string[];
  input: string;
  kind: string;
  shape: string;
  size: string;
};

function parseArgs(argv: string[]): CliOptions {
  const { flags, args } = cli.parse(argv);
  const { lexicon, report, onsets, all } = flags;
  const steps = flags.steps === undefined ? undefined : Number(flags.steps);
  // fallback: optional data, --kind, --shape and --size are optional flags and empty means not given
  const kind = flags.kind ?? "";
  const shape = flags.shape ?? "";
  const size = flags.size ?? "";
  const only = flags.only.flatMap((value) => value.split(",").map((part) => part.trim()).filter(Boolean));
  const input = args.english.join(" ").trim();

  if (report || onsets) {
    if (lexicon || input || (report && onsets)) cli.refuse("--report and --onsets take no other mode or input");
    return { lexicon, report, onsets, all, only, input, kind, shape, size };
  }
  if (steps !== undefined && !lexicon) cli.refuse("--steps requires --lexicon");
  if ((kind || shape || size) && (lexicon || !input)) cli.refuse("--kind, --shape and --size go with one English word");
  if (!lexicon && !input) cli.refuse("missing <english> (or --lexicon, --report, --onsets)");
  if (only.length > 0 && !lexicon) cli.refuse("--only requires --lexicon");
  if (all && !lexicon) cli.refuse("--all requires --lexicon");
  if (all && only.length > 0) cli.refuse("--all and --only are mutually exclusive");
  if (lexicon && !all && only.length === 0) cli.refuse("--lexicon requires --only <row> or --all (re-places the whole lexicon)");

  return { lexicon, report, onsets, steps, all, only, input, kind, shape, size };
}

function pct(count: number, total: number): string {
  if (total === 0) {
    return "0.0%";
  }
  return `${((100 * count) / total).toFixed(1)}%`;
}

async function convertLexicon(only: string[], steps?: number): Promise<void> {
  const { headers, rows } = readPublished();
  const overlays = parseOverlayCsv(readFileSync(overlayPath, "utf8"));
  const compoundRows = parseCompoundCsv(readFileSync(compoundsPath, "utf8"));
  const used = new Set<string>();
  for (const row of compoundRows) {
    if (row.stem) used.add(row.stem);
  }

  const selected = rows.filter((row) => rowMatchesOnly(row, only));
  if (only.length > 0 && selected.length === 0) {
    throw new Error(`--only matched no published rows: ${only.join(", ")}`);
  }
  // --all rewrites three-letter last vowels in place (first vowel stays); --only places the rows it names.
  const allMode = only.length === 0;
  const isTarget = (row: Record<string, string>) =>
    only.length > 0 ? rowMatchesOnly(row, only) : cell(row, "root").length !== 3;

  const shapeLastVowels = allMode ? shapeLastVowelsFromRoots(rows.map((row) => ({
    root: cell(row, "root"),
    shape: cell(row, "shape"),
  }))) : new Map();
  const vowelToShape = allMode ? invertShapeLastVowels(shapeLastVowels) : new Map();
  const overlayBlocked = new Set(
    overlays.filter((overlay) => isJoinOverlayKind(overlay.kind) && overlay.senseForm).map((overlay) => overlay.senseForm),
  );

  // Old root → emoji, taken before any row is respelled, to check compound parts afterwards.
  const emojiByOldRoot = new Map(
    rows.filter((row) => cell(row, "root")).map((row) => [cell(row, "root"), cell(row, "emoji")]),
  );
  const assigned: string[] = [];
  const oldToNewByEmoji = new Map<string, { oldRoot: string; newRoot: string }>();
  const retiePairs: RetiePair[] = [];
  let skipped = 0;
  let failed = 0;
  let changed = 0;
  let kept = 0;

  if (allMode) {
    const planned = planShortLastVowels(
      rows.map((row) => ({
        root: cell(row, "root"),
        kind: cell(row, "kind"),
        shape: cell(row, "shape"),
        emoji: cell(row, "emoji"),
        concrete: cell(row, "concrete"),
      })),
      overlayBlocked,
    );
    const byOld = new Map(planned.pairs.map((pair) => [pair.oldRoot, pair]));
    for (const row of rows) {
      const previous = cell(row, "root");
      const pair = byOld.get(previous);
      if (!pair) continue;
      row["root"] = pair.newRoot;
    }
    for (const pair of planned.pairs) {
      retiePairs.push(pair);
      if (pair.emoji) oldToNewByEmoji.set(pair.emoji, { oldRoot: pair.oldRoot, newRoot: pair.newRoot });
      changed += 1;
      console.log(`CHG  ${pair.literal} ${pair.oldRoot} -> ${pair.newRoot}`);
    }
  }

  const overlaySenseBefore = overlays.map((overlay) => overlay.senseForm);
  const overlayErrors: string[] = [];
  const retieOverlaysFor = (emojis: ReadonlySet<string> | null) => {
    for (const overlay of overlays) {
      if (isJoinOverlayKind(overlay.kind) || !overlay.emoji) continue;
      if (emojis && !emojis.has(overlay.emoji)) continue;
      const mapped = oldToNewByEmoji.get(overlay.emoji);
      if (!mapped || mapped.oldRoot === mapped.newRoot) continue;
      if (overlay.senseForm.startsWith(mapped.newRoot)) continue;
      const next = retieSenseForm(overlay.senseForm, overlay.pos, mapped.oldRoot, mapped.newRoot);
      if (next == null) {
        overlayErrors.push(`${overlay.senseForm} (${overlay.pos}): does not spell ${mapped.oldRoot}; respell it to ${mapped.newRoot} by hand`);
        continue;
      }
      overlay.senseForm = asSpelling(next);
    }
  };
  retieOverlaysFor(new Set([...oldToNewByEmoji.keys()]));

  for (const row of rows) {
    const root = cell(row, "root");
    if (!root) {
      continue;
    }
    if (!isTarget(row)) {
      used.add(root);
    }
  }

  const targets = rows.filter(isTarget);
  for (const row of targets) {
    if (!cell(row, "concrete")) skipped += 1;
  }
  // The placer aims for the onset cell; a target that may take five letters and has none gets it from CMU.
  const pron = await pronunciationsFor(rows.map((row) => ({ concrete: cell(row, "concrete") })));
  let onsetsChanged = 0;
  for (const row of targets) {
    if (cell(row, "onset") || !mayTakeOnset(row)) continue;
    const onset = onsetFor(pron, row);
    if (!onset) continue;
    row["onset"] = onset;
    onsetsChanged++;
  }
  const placed = await placePublishedRoots(
    targets.flatMap((row) => {
      const concrete = cell(row, "concrete");
      if (!concrete) return [];
      return [{
        emoji: cell(row, "emoji"),
        concrete,
        abstract: cell(row, "abstract"),
        englishByPos: cell(row, "english_by_pos"),
        root: cell(row, "root"),
        kind: cell(row, "kind"),
        shape: cell(row, "shape"),
        size: cell(row, "size"),
        onset: cell(row, "onset"),
        core: !!cell(row, "core"),
      }];
    }),
    overlays,
    {
      blocked: used,
      kept: rows
        .filter((row) => !isTarget(row) && cell(row, "root"))
        .map((row) => ({ emoji: cell(row, "emoji"), root: cell(row, "root") })),
      compounds: allMode ? retieCompoundRows(compoundRows, new Map(retiePairs.map((pair) => [pair.oldRoot, pair.newRoot]))).rows : compoundRows,
      tailSteps: steps,
      pron,
    },
  );
  // a seedless row is keyed by its concrete label
  const byKey = new Map(placed.map((item) => [item.emoji || item.concrete, item]));
  for (const row of targets) {
    const literal = cell(row, "concrete");
    if (!literal) continue;
    const previous = cell(row, "root");
    const neu = byKey.get(cell(row, "emoji") || literal)?.root;
    if (!neu) {
      failed += 1;
      console.error(`no placement for ${literal}`);
      continue;
    }
    row["root"] = neu;
    if (neu.length !== 5 && cell(row, "onset")) {
      row["onset"] = "";
      onsetsChanged++;
    }
    assigned.push(neu);
    if (row["emoji"]) oldToNewByEmoji.set(row["emoji"], { oldRoot: previous, newRoot: neu });
    if (neu !== previous) {
      changed += 1;
      retiePairs.push({
        emoji: cell(row, "emoji"),
        literal,
        oldRoot: previous,
        newRoot: neu,
      });
      console.log(`CHG  ${literal} ${previous} -> ${neu}`);
    } else {
      kept += 1;
      if (only.length > 0) console.log(`KEEP ${literal} ${neu}`);
    }
  }

  retieOverlaysFor(null);
  if (overlayErrors.length > 0) {
    throw new Error(`Overlay sense forms the retie could not respell:\n${overlayErrors.join("\n")}`);
  }
  const overlaysChanged = overlays.some((overlay, index) => overlay.senseForm !== overlaySenseBefore[index]);

  const rootMap = new Map(retiePairs.map((pair) => [pair.oldRoot, pair.newRoot]));
  let retiedCompounds = retieCompoundRows(compoundRows, rootMap);
  if (allMode) {
    const suffixed = remapTailSuffixVowels(retiedCompounds.rows, vowelToShape);
    retiedCompounds = {
      rows: suffixed.rows,
      changes: [...retiedCompounds.changes, ...suffixed.changes],
    };
  }
  const publishedRoots = new Set(
    rows.map((row) => cell(row, "root")).filter(Boolean),
  );
  const compoundErrors = [
    ...validateCompoundRows(retiedCompounds.rows, publishedRoots),
    ...compoundPartDrift(compoundRows, retiedCompounds.rows, emojiByOldRoot, rows),
  ];
  if (compoundErrors.length > 0) {
    // fallback: optional data, a compound error may name no row or stem
    const detail = compoundErrors.map((e) => `row ${e.row ?? "?"} ${e.stem ?? ""}: ${e.reason}`).join("\n");
    throw new Error(`Invalid lexicon-compounds.csv after retie:\n${detail}`);
  }

  // Closed roots named in code follow their emoji's new spelling (src/closed-roots.ts).
  const closedSource = readFileSync(closedRootsPath, "utf8");
  const closed = resyncClosedRootsSource(
    closedSource,
    new Map(rows.map((row) => [cell(row, "emoji"), cell(row, "root")])),
  );
  if (closed.missing.length > 0) {
    throw new Error(`src/closed-roots.ts names emoji with no published row: ${closed.missing.join(" ")}`);
  }
  const placedRows = parsePublishedCsv(serializeCsv(headers, rows));
  const tailErrors = validateRootTails(placedRows, holderHostForms(overlays));
  if (tailErrors.length > 0) {
    throw new Error(`Root tails after placement:\n${tailErrors.map((e) => `  ${e.key}: ${e.reason}`).join("\n")}`);
  }

  if (changed > 0 || onsetsChanged > 0) {
    writeFileSync(publishedPath, serializeCsv(headers, rows));
  }
  if (overlaysChanged) {
    writeFileSync(
      overlayPath,
      serializeCsv(
        OVERLAY_HEADERS,
        overlays.map((overlay) => ({
          sense_form: overlay.senseForm,
          pos: overlay.pos,
          emoji: overlay.emoji,
          kind: overlay.kind,
          gloss: overlay.gloss,
          definition: overlay.definition,
          mnemonic: overlay.mnemonic,
          anchor: overlay.anchor,
          // fallback: optional data, an overlay row may have no job
          job: overlay.job ?? "",
        })),
      ),
    );
  }
  if (retiedCompounds.changes.length > 0) {
    writeFileSync(compoundsPath, serializeCompoundCsv(retiedCompounds.rows));
  }
  if (closed.changes.length > 0) {
    writeFileSync(closedRootsPath, closed.text);
  }

  const retieMapPath = join(REPO_ROOT, RETIE_MAP_RELATIVE_PATH);
  mkdirSync(dirname(retieMapPath), { recursive: true });
  const compoundStems = compoundRows.flatMap((row, i) => {
    const newStem = retiedCompounds.rows[i]!.stem;
    return newStem === row.stem ? [] : [{ oldStem: row.stem, newStem }];
  });
  writeFileSync(retieMapPath, serializeRetieMap(retiePairs, undefined, compoundStems));

  const dist = letterDistribution(assigned.length > 0 ? assigned : rows.map((r) => cell(r, "root")).filter(Boolean));
  console.log(`assigned: ${assigned.length}`);
  console.log(`skipped: ${skipped}`);
  console.log(`failed: ${failed}`);
  console.log(`roots kept: ${kept}`);
  console.log(`roots changed: ${changed}`);
  console.log(`compound fields retied: ${retiedCompounds.changes.length}`);
  console.log(`closed roots in code respelled: ${closed.changes.map((c) => `${c.emoji} ${c.from} -> ${c.to}`).join(", ") || "none"}`);
  console.log(`retie map: ${RETIE_MAP_RELATIVE_PATH}`);
  if (assigned.length > 0) {
    console.log("");
    console.log(`vowels (${dist.vowelTokens} tokens):`);
    for (const v of AGEBEN_VOWELS) {
      console.log(`  ${v}  ${dist.vowels[v]}  ${pct(dist.vowels[v], dist.vowelTokens)}`);
    }
    console.log(`consonants (${dist.consonantTokens} tokens):`);
    for (const c of AGEBEN_CONSONANTS) {
      console.log(`  ${c}  ${dist.consonants[c]}  ${pct(dist.consonants[c], dist.consonantTokens)}`);
    }
    console.log(`letters: ${dist.letters}`);
  }
  printTailsReport(placedRows);
}

/** A row that has, or may be placed on, a five-letter tail root: not `named`, and five letters or none yet. */
function mayTakeOnset(row: Record<string, string>): boolean {
  const root = cell(row, "root");
  return cell(row, "kind") !== PLACE_KIND && (root.length === 5 || !root);
}

/** The `onset` cell CMU gives a row's concrete label: the Ageben letter of its first consonant, empty when CMU lacks the label or it has none. */
function onsetFor(pron: ReadonlyMap<string, string>, row: Record<string, string>): string {
  // fallback: optional data, empty when CMU lacks the label or it has no consonant (see the doc line)
  return firstConsonant(pron.get(cell(row, "concrete")) ?? "") ?? "";
}

/** `--onsets`: fill each empty onset cell on a five-letter tail row from CMU; list the filled cells that differ from it (a cell is kept: it may correct CMU). */
async function fillOnsets(): Promise<void> {
  const { headers, rows } = readPublished();
  const targets = rows.filter((row) => cell(row, "root").length === 5 && mayTakeOnset(row));
  const pron = await pronunciationsFor(targets.map((row) => ({ concrete: cell(row, "concrete") })));
  let filled = 0;
  const none: string[] = [];
  for (const row of targets) {
    const fromCmu = onsetFor(pron, row);
    const onset = cell(row, "onset");
    if (!onset) {
      if (fromCmu) {
        row["onset"] = fromCmu;
        filled++;
      } else none.push(cell(row, "concrete"));
    } else if (fromCmu && onset !== fromCmu) {
      console.log(`DIFF ${cell(row, "concrete")} onset ${onset} (CMU ${fromCmu})`);
    }
  }
  if (filled > 0) writeFileSync(publishedPath, serializeCsv(headers, rows));
  console.log(`filled ${filled} onset cell(s); ${none.length} five-letter row(s) with no CMU first consonant${none.length ? `: ${none.join(", ")}` : ""}`);
}

/** The five-letter root one English word would take beside the published lexicon, which stays put; a place-name root for `--kind named`. */
function tailRootFor(input: string, kind: string, shape: string, size: string): string {
  if (kind === PLACE_KIND) {
    if (shape || size) throw new Error(`a ${PLACE_KIND} row has no shape or size`);
    return placeRoot(lookupPronunciation(input));
  }
  const error = tailFieldsError(kind, shape) ?? sizeFieldError(kind as Kind, size);
  if (error) throw new Error(error);
  const published = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
  const overlays = parseOverlayCsv(readFileSync(overlayPath, "utf8"));
  const shortRoots = new Set(published.map((row) => row.root).filter((root) => root.length === 3));
  const kept = published.filter((row) => row.root.length === 5);
  const blocked = new Set(overlays.filter((o) => isJoinOverlayKind(o.kind)).map((o) => o.senseForm));
  const { roots } = placeTailRoots({
    rows: [
      { kind: kind as Kind, shape: shape as Shape, size: (size || undefined) as Size | undefined, cmu: lookupPronunciation(input) },
      ...kept.map((row) => ({ cmu: "", fixed: row.root })),
    ],
    shortRoots,
    holderHosts: holderHostForms(overlays),
    blocked,
    compounds: [],
    steps: 0,
  });
  return roots[0]!;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (options.report) {
    printTailsReport(parsePublishedCsv(readFileSync(publishedPath, "utf8")));
    return;
  }
  if (options.onsets) {
    await fillOnsets();
    return;
  }
  if (options.lexicon) {
    await convertLexicon(options.only, options.steps);
    return;
  }
  console.log(options.kind ? tailRootFor(options.input, options.kind, options.shape, options.size) : toAgebenWord(options.input));
}

try {
  await main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
}
