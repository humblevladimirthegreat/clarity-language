/**
 * Search the docs by English phrase and print the taught Ageben form: the English-side index is
 * src/find/english.ts, the spec is ./cli-args.ts.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { loadDefaultTables } from "../parse/index.js";
import { parsePublishedCsv } from "../lexicon-search.js";
import { dataPath, REPO_ROOT } from "../repo-paths.js";
import { loadEnglishEntries } from "../find/entries-cache.js";
import { listMarkdown } from "../markdown-files.js";
import type { Band } from "../lint/learning-order.js";
import { collectEnglishEntries, collectRootEntries, plainText, searchEnglish, type EntryKind, type SectionHit } from "../find/english.js";
import { cli } from "./cli-args.js";

const { flags, given, args } = cli.parse(process.argv.slice(2));
/** The last of `--json` and `--count` wins, as each sets the output. */
const output: "text" | "json" | "count" = (given.filter((g) => g.name === "json" || g.name === "count").at(-1)?.name as "json" | "count" | undefined) ?? "text";
const stage = flags.stage as Band | undefined;
const kind = flags.kind as EntryKind | undefined;
const limit = Number(flags.limit);
const includeExamples = flags["include-examples"];
// A word that names a file or folder, from where the user ran npm, is a path; any other word is a phrase.
const base = process.env["INIT_CWD"] || process.cwd();
const phrases = args.phrase.filter((word) => !existsSync(resolve(base, word)));
const paths = args.phrase.filter((word) => existsSync(resolve(base, word))).map((word) => resolve(base, word));
if (phrases.length === 0) cli.refuse("give at least one English phrase");

// The default folders come from the shared cache; explicit paths are read fresh.
const entries = paths.length
  ? paths.flatMap((root) => listMarkdown(root).flatMap((file) => collectEnglishEntries(readFileSync(file, "utf8"), relative(process.cwd(), file), loadDefaultTables())))
  : ["docs/grammar", ...(includeExamples ? ["docs/examples"] : [])].filter((dir) => existsSync(join(REPO_ROOT, dir))).flatMap((dir) => loadEnglishEntries(dir));

if (paths.length === 0) entries.push(...collectRootEntries(parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8"))));

const results = phrases.map((phrase) => ({ phrase, sections: searchEnglish(entries, phrase, { stage, kind }).slice(0, limit) }));

function stageName(band: Band | undefined): string {
  return band ? band[0]!.toUpperCase() + band.slice(1) : "";
}

function printSection(section: SectionHit): void {
  const anchor = section.slug ? ` (#${section.slug})` : "";
  console.log(`${section.page} § ${section.title || "(top)"}${anchor}  ${stageName(section.band)}`.trimEnd());
  for (const { entry, via } of section.hits) {
    const english = entry.kind === "example" || entry.kind === "practice" ? `"${plainText(entry.english)}"` : plainText(entry.english);
    const note = via ? `   (via synonym: ${via})` : entry.alias ? "   (lexicon synonym)" : "";
    console.log(`  ${entry.kind.padEnd(8)} \`${entry.form}\`   ${english}${note}   :${entry.line}`);
  }
}

if (output === "json") {
  console.log(
    JSON.stringify(
      results.map(({ phrase, sections }) => ({
        phrase,
        sections: sections.map(({ hits, ...s }) => ({
          ...s,
          hits: hits.map(({ entry: { tokens: _, ...entry }, score, via }) => ({ ...entry, score, via })),
        })),
      })),
      null,
      2,
    ),
  );
} else if (output === "count") {
  for (const { phrase, sections } of results) console.log(phrases.length > 1 ? `${sections.length}\t${phrase}` : sections.length);
} else {
  for (const { phrase, sections } of results) {
    if (phrases.length > 1) console.log(`== ${phrase}`);
    if (sections.length === 0) console.log("no entry");
    sections.forEach(printSection);
    if (phrases.length > 1) console.log();
  }
}
