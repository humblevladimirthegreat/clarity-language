/**
 * Tooling for the head-by-head compound pass (docs/meta/procedures/lexicon.md, "Adding compounds").
 * Roots are named by seed or English label, never by spelling.
 */
import { readFileSync, writeFileSync } from "node:fs";

import { loadClosedWords } from "../src/closed-words.js";
import {
  DRAFT_HEADERS,
  describeRow,
  draftCompounds,
  headCounts,
  headReport,
  mnemonicPrefix,
  resolveCue,
  senseCoverage,
  type CoverageHit,
  type DraftResult,
  type DraftRow,
  type Lexicon,
} from "../src/compound-fill.js";
import { parseCsv } from "../src/csv.js";
import { defineCli } from "../src/define-cli.mjs";
import { PLAIN_ENDINGS } from "../src/forms/word-endings.js";
import { isCompoundJoin, joinText, type CompoundJoin, parseCompoundCsv, serializeCompoundCsv } from "../src/lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv } from "../src/lexicon-search.js";
import { ensureFrequencyFile, loadFrequencyRanks } from "../src/lexicon-place.js";
import { dataPath } from "../src/repo-paths.js";
import { ensureWordnet, Wordnet } from "../src/wordnet.js";

const compoundsPath = dataPath("lexicon-compounds.csv");
/** Rank for a lemma outside the 50k frequency list, multiword lemmas included. */
const UNRANKED = 50001;

const json = { type: "boolean", help: "print the result as JSON" } as const;
const number = (value: string) => (value.trim() !== "" && !Number.isNaN(Number(value))) || "a number";

const cli = defineCli({
  summary:
    "Tooling for the head-by-head compound pass (docs/meta/procedures/lexicon.md, \"Adding compounds\").\n" +
    "Roots are named by seed or English label, never by spelling.",
  commands: {
    heads: {
      summary: "Heads by compound count; with cues, each head's row and compounds.",
      flags: { json },
      args: [{ name: "cue", optional: true, variadic: true, help: "heads by seed or English label (🐦 bird house); default every head" }],
      exits: { 0: "the heads printed" },
    },
    synsets: {
      summary: "WordNet noun senses of each word, to pick a synset.",
      flags: { json },
      args: [{ name: "word", variadic: true, help: "English words (herb spice)" }],
      exits: { 0: "the senses printed" },
    },
    candidates: {
      summary:
        "Hyponyms of each synset, ranked by word frequency.\n" +
        "A multiword lemma counts as unranked; covered senses are hidden unless --all.\n" +
        "For a broad head (bird.n.01) walk deep with a rank cap: --depth 8 --max-rank 15000.",
      flags: {
        depth: {
          type: "string",
          value: "N",
          default: "1",
          check: number,
          help: "how many hyponym levels below each synset to walk (1: direct hyponyms only)",
        },
        "max-rank": { type: "string", value: "N", check: number, help: "drop candidates ranked past N (default: no cap)" },
        all: { type: "boolean", help: "show senses already covered too" },
        json,
      },
      args: [{ name: "synset", variadic: true, help: "WordNet synsets (herb.n.02 spice.n.02)" }],
      exits: { 0: "the candidates printed" },
    },
    check: {
      summary: "Exact hits of each English word on an existing sense, a closed word's included.",
      flags: { json },
      args: [{ name: "word", variadic: true, help: "English words (basil mint parsley), or `-` alone for one word per line on stdin" }],
      exits: { 0: "the hits printed", 2: "`-` read no word from stdin" },
    },
    draft: {
      summary:
        "Checks each row of a draft CSV and prints the compounds it would make.\n" +
        "The draft CSV has the header\n" +
        "  english,left,join,head,abstract,mnemonic\n" +
        "where `left` and `head` are seeds or English labels and `join` is the left root's ending by its job:\n" +
        `${PLAIN_ENDINGS.join(", ")}.`,
      flags: {
        write: { type: "boolean", help: "append the rows to data/lexicon-compounds.csv, only when no row has an error" },
        json,
      },
      args: [{ name: "draft.csv", path: true, help: "the draft CSV" }],
      exits: { 0: "every row passed (and was appended, with --write)", 1: "a row has an error (nothing written)" },
    },
  },
  exits: { 1: "a lexicon, WordNet or frequency file could not be read or fetched" },
});

function loadLexicon(): Lexicon {
  return {
    published: parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8")),
    compounds: parseCompoundCsv(readFileSync(compoundsPath, "utf8")),
    overlays: parseOverlayCsv(readFileSync(dataPath("lexicon-overlays.csv"), "utf8")),
    closed: loadClosedWords(),
  };
}

function table(headers: string[], rows: string[][]): string {
  const cell = (s: string) => s.replace(/\|/g, "\\|");
  return [
    `| ${headers.join(" | ")} |`,
    `|${headers.map(() => "---").join("|")}|`,
    ...rows.map((row) => `| ${row.map(cell).join(" | ")} |`),
  ].join("\n");
}

function formatHits(hits: CoverageHit[]): string {
  return hits.map((h) => `${h.kind}: ${h.label} (${h.form})`).join("; ") || "—";
}

function heads(cues: string[], lexicon: Lexicon, json: boolean): number {
  const byRoot = new Map(lexicon.published.map((row) => [row.root, row]));
  const label = (root: string) => (byRoot.get(root) ? describeRow(byRoot.get(root)!) : root);
  if (cues.length === 0) {
    const counts = headCounts(lexicon);
    if (json) {
      console.log(JSON.stringify(counts.map((c) => ({ ...c.row, count: c.count })), null, 2));
    } else {
      console.log(table(["head", "compounds"], counts.map((c) => [describeRow(c.row), String(c.count)])));
    }
    return 0;
  }
  let failed = 0;
  const reports = [];
  for (const cue of cues) {
    const hit = resolveCue(cue, lexicon.published);
    if (!hit.ok) {
      failed++;
      console.error(`${hit.reason}${hit.matches.length ? `: ${hit.matches.map(describeRow).join("; ")}` : ""}`);
      continue;
    }
    const report = headReport(hit.row, lexicon.compounds);
    reports.push(report);
    if (json) continue;
    console.log(`## ${describeRow(hit.row)} (${hit.row.root}, matched by ${hit.via})`);
    if (report.generic) console.log("Generic head: only for a class name no narrower root covers.");
    if (hit.row.englishAliases?.length) console.log(`Aliases: ${hit.row.englishAliases.join("; ")}`);
    console.log("");
    console.log(
      report.headed.length
        ? table(
            ["compound", "left", "join", "stem", "abstract"],
            report.headed.map((c) => [c.concrete, label(c.left), joinText(c.join), c.stem, c.abstract || "—"]),
          )
        : "No compounds on this head yet.",
    );
    if (report.modifying.length) {
      console.log(`\nAs left root: ${report.modifying.map((c) => c.concrete).join(", ")}`);
    }
    console.log("");
  }
  if (json) console.log(JSON.stringify(reports, null, 2));
  return failed ? 1 : 0;
}

function check(words: string[], lexicon: Lexicon, json: boolean): number {
  const rows = words.map((word) => ({ word, hits: senseCoverage(word, lexicon) }));
  if (json) console.log(JSON.stringify(rows, null, 2));
  else console.log(table(["word", "covered by"], rows.map((r) => [r.word, formatHits(r.hits)])));
  return 0;
}

async function synsets(lemmas: string[], json: boolean): Promise<number> {
  const wordnet = new Wordnet(await ensureWordnet());
  const rows = lemmas.flatMap((lemma) =>
    wordnet.lookup(lemma).map((synset, i) => ({
      name: `${lemma.replace(/ /g, "_")}.n.${String(i + 1).padStart(2, "0")}`,
      words: synset.words,
      hyponyms: synset.hyponyms.length,
      gloss: synset.gloss,
    })),
  );
  if (json) console.log(JSON.stringify(rows, null, 2));
  else {
    console.log(
      table(
        ["synset", "words", "direct hyponyms", "gloss"],
        rows.map((r) => [r.name, r.words.join(", "), String(r.hyponyms), r.gloss.split(";")[0]!]),
      ),
    );
  }
  return rows.length ? 0 : 1;
}

type Candidate = {
  word: string;
  synonyms: string[];
  source: string;
  gloss: string;
  rank: number;
  hits: CoverageHit[];
};

async function candidates(
  synsets: string[],
  options: { depth: number; maxRank: number; all: boolean },
  lexicon: Lexicon,
  json: boolean,
): Promise<number> {
  await ensureFrequencyFile();
  const freq = loadFrequencyRanks();
  const wordnet = synsets.length ? new Wordnet(await ensureWordnet()) : undefined;
  const found = new Map<string, Candidate>();
  const add = (words: string[], source: string, gloss: string) => {
    const lemmas = words.filter((w) => w === w.toLowerCase());
    const word = lemmas[0];
    if (!word || found.has(word)) return;
    const hits = lemmas.flatMap((w) => senseCoverage(w, lexicon));
    const best = Math.min(...lemmas.map((w) => freq.get(w) ?? UNRANKED));
    found.set(word, { word, synonyms: lemmas.slice(1), source, gloss, rank: best, hits });
  };

  let failed = 0;
  for (const name of synsets) {
    const roots = wordnet!.lookup(name);
    if (roots.length === 0) {
      failed++;
      console.error(`No WordNet noun synset for ${name}`);
      continue;
    }
    for (const root of roots) {
      for (const child of wordnet!.hyponyms(root, options.depth)) {
        add(child.words, `${name}${child.depth > 1 ? ` (depth ${child.depth})` : ""}`, child.gloss);
      }
    }
  }

  const list = [...found.values()].sort((a, b) => a.rank - b.rank || a.word.localeCompare(b.word));
  const ranked = list.filter((c) => c.rank <= options.maxRank);
  const shown = options.all ? ranked : ranked.filter((c) => c.hits.length === 0);
  if (json) {
    console.log(JSON.stringify(shown, null, 2));
  } else {
    console.log(
      table(
        ["word", "rank", "also", "source", "gloss", ...(options.all ? ["covered by"] : [])],
        shown.map((c) => [
          c.word,
          String(c.rank),
          c.synonyms.join(", ") || "—",
          c.source,
          c.gloss.split(";")[0]!.slice(0, 80),
          ...(options.all ? [formatHits(c.hits)] : []),
        ]),
      ),
    );
    const covered = ranked.length - ranked.filter((c) => c.hits.length === 0).length;
    if (!options.all && covered) console.log(`\n${covered} candidate(s) already covered; --all shows them.`);
  }
  return failed ? 1 : 0;
}

function draft(path: string, write: boolean, lexicon: Lexicon, json: boolean): number {
  const { headers, rows } = parseCsv(readFileSync(path, "utf8"), path);
  if (headers.join(",") !== DRAFT_HEADERS.join(",")) {
    throw new Error(`Draft header must be ${DRAFT_HEADERS.join(",")} (got ${headers.join(",")})`);
  }
  const drafts = rows.map((r) => Object.fromEntries(DRAFT_HEADERS.map((h) => [h, r[h] ?? ""])) as DraftRow);
  const results = draftCompounds(drafts, lexicon);
  /** A draft with no mnemonic: how one opens, where its roots and its join are known. */
  const opening = ({ leftRow, headRow, draft: { join } }: DraftResult): string => (leftRow && headRow && isCompoundJoin(join.trim()) ? `(${mnemonicPrefix(leftRow, join.trim() as CompoundJoin, headRow)} is …)` : "—");
  const bad = results.filter((r) => r.errors.length);

  if (json) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    console.log(
      table(
        ["English", "left", "boundary", "head", "stem", "abstract", "mnemonic", "problems"],
        results.map((r) => [
          r.draft.english,
          r.leftRow ? describeRow(r.leftRow) : r.draft.left,
          r.draft.join,
          r.headRow ? describeRow(r.headRow) : r.draft.head,
          r.compound?.stem ?? "—",
          r.draft.abstract || "—",
          r.draft.mnemonic || opening(r),
          [...r.errors.map((e) => `**${e}**`), ...r.warnings].join("; ") || "—",
        ]),
      ),
    );
  }

  if (!write) return bad.length ? 1 : 0;
  if (bad.length) {
    console.error(`\nNot written: ${bad.length} draft row(s) have errors.`);
    return 1;
  }
  const next = [...lexicon.compounds, ...results.map((r) => r.compound!)];
  writeFileSync(compoundsPath, serializeCompoundCsv(next));
  console.error(
    `\nAppended ${results.length} row(s) to data/lexicon-compounds.csv. ` +
      "Next: npm run check-compounds, npm test.",
  );
  return 0;
}

async function main(): Promise<number> {
  const parsed = cli.parse(process.argv.slice(2));
  const lexicon = loadLexicon();

  switch (parsed.command) {
    case "synsets":
      return synsets(parsed.args.word, parsed.flags.json);
    case "heads":
      return heads(parsed.args.cue, lexicon, parsed.flags.json);
    case "check": {
      const rest = parsed.args.word;
      const words = rest.length === 1 && rest[0] === "-"
        ? readFileSync(0, "utf8").split("\n").map((w) => w.trim()).filter(Boolean)
        : rest;
      if (words.length === 0) cli.refuse("check: `-` read no word from stdin");
      return check(words, lexicon, parsed.flags.json);
    }
    case "candidates": {
      const { depth, "max-rank": maxRank, all, json } = parsed.flags;
      return candidates(parsed.args.synset, { depth: Number(depth), maxRank: Number(maxRank ?? Infinity), all }, lexicon, json);
    }
    case "draft":
      return draft(parsed.args["draft.csv"], parsed.flags.write, lexicon, parsed.flags.json);
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  },
);
