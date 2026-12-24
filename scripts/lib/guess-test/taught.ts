/**
 * The guess test's taught items, made from the grammar rows at run time and never stored: the bar the proposed forms
 * are read against. A row gives one when an example of a section it cites shows a teaching witness
 * (docs/meta/grammar-tables.md#teaching-witnesses) with a word whose pattern no earlier section of the reading path
 * shows. A pattern is the word with its content root, its digits and any foreign or written payload taken out, so
 * `vowurol` is not new after `vezuvel`.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { pageRelPath, pathPages } from "../../../docs/grammar/.vitepress/lib/reading-order.js";
import { parseCsv } from "../../../src/csv.ts";
import { UnspelledWord, wordParts } from "../../../src/forms/parts.ts";
import { expandFiles } from "../../../src/grammar/expand.ts";
import { GRAMMAR_FILES } from "../../../src/grammar/index.ts";
import { GRAMMAR_SETS, membersOf } from "../../../src/grammar/sets.generated.ts";
import { citedExamples, standsIn, teachingTexts, type SectionsOf } from "../../../src/grammar/teaching.ts";
import type { ConstructionRow, GrammarFile, WordRule } from "../../../src/grammar/types.ts";
import { exampleBlocks, splitFreeEnglish } from "../../../src/lint/free-english.ts";
import { pageSections, type PageSections, type Section } from "../../../src/lint/learning-order.ts";
import { stripFormTags } from "../../../src/forms/form-tag.ts";
import { tryParseWord } from "../../../src/parse/try-parse.ts";
import { GRAMMAR_DIR, readData } from "../../../src/repo-paths.ts";
import type { GuessItem } from "./items.ts";

// ── Patterns ──

/** Every closed and overlay word's root with its ending (`agom` of `thagom`): a root in one is no content root. */
let closedStems: ReadonlySet<string> | undefined;
const closedStem = (stem: string): boolean => {
  closedStems ??= new Set(
    Object.keys(GRAMMAR_SETS)
      .filter((set) => /^(?:closed|overlay)\./.test(set))
      .flatMap((set) => membersOf(set))
      .flatMap((form) => [form, form.replace(/^(?:th|bl|[zdbvghwyx])(?=[aeou])/, "")]),
  );
  return closedStems.has(stem);
};

/** Whether a parsed word's root is a content root: its meaning is the dictionary's, and not the closed word's it stands in. */
const isContent = (root: string, ending: string): boolean => !closedStem(root + ending);

/** The content roots of a word the parser has parts for; undefined for one it does not read. */
export function contentRoots(raw: string): string[] | undefined {
  const word = tryParseWord(raw);
  if (!word) return undefined;
  const parts = wordParts(word);
  const ending = parts.find((p) => p.slot === "ending")?.letters ?? "";
  return parts.filter((p) => p.slot === "root" && isContent(p.letters, ending)).map((p) => p.letters);
}

/** The spoken digits' syllables, longest first, as one pattern: a number body made of them alone is a plain number. */
let plainNumber: RegExp | undefined;
const isPlainNumber = (digits: string): boolean => {
  if (/^\d[\d,.]*$/.test(digits)) return true;
  if (!plainNumber) {
    const { rows } = parseCsv(readData("sound-names.csv"), "data/sound-names.csv", { requireCols: ["group", "form"] });
    const syllables = rows.filter((r) => r["group"] === "digits").map((r) => r["form"]!);
    if (syllables.length < 10) throw new Error(`data/sound-names.csv: ${syllables.length} digit rows, not ten`);
    plainNumber = new RegExp(`^(?:${syllables.sort((a, b) => b.length - a.length).join("|")})+$`);
  }
  return plainNumber.test(digits);
};

/** A word's pattern, or undefined for text that is no word. */
export function wordPattern(raw: string): string | undefined {
  const word = tryParseWord(raw);
  if (!word) return undefined;
  let parts;
  try {
    parts = wordParts(word);
  } catch (error) {
    if (!(error instanceof UnspelledWord)) throw error;
    return raw; // fallback: a word the parts table cannot spell keeps its own spelling, so it is new where it first stands
  }
  const root = parts.find((p) => p.slot === "root");
  const ending = parts.find((p) => p.slot === "ending");
  const open = root !== undefined && isContent(root.letters, ending?.letters ?? "");
  return parts
    .map((p) => {
      if (p.slot === "root") return open ? "ROOT" : p.letters;
      if (p.slot === "digits") return isPlainNumber(p.letters) ? "N" : p.letters;
      return p.slot === "span" || p.slot === "foreign" ? p.slot.toUpperCase() : p.letters;
    })
    .join("-");
}

/** What a reader must have met to work a word out: each part's slot and letters. A content root is left out, since the prompt gives its English, as are plain digits and payloads. */
function partsToMeet(raw: string): string[] | undefined {
  const word = tryParseWord(raw);
  if (!word) return undefined;
  let parts;
  try {
    parts = wordParts(word);
  } catch (error) {
    if (!(error instanceof UnspelledWord)) throw error;
    return [`word ${raw}`]; // fallback: a word the parts table cannot spell is met only as itself
  }
  const ending = parts.find((p) => p.slot === "ending")?.letters ?? "";
  return parts
    .filter((p) => p.slot !== "span" && p.slot !== "foreign" && !(p.slot === "root" && isContent(p.letters, ending)) && !(p.slot === "digits" && isPlainNumber(p.letters)))
    .map((p) => `${p.slot} ${p.letters}`);
}

const met = new Map<string, readonly string[]>();
const shownParts = new Map<string, ReadonlySet<string>>();

/** The parts of a form that no word in the code spans of `text` has in the same slot: a reader of `text` could not know them. */
export function unmetParts(form: string, text: string): string[] {
  let shown = shownParts.get(text);
  if (!shown) {
    const all = new Set<string>();
    for (const span of text.matchAll(/`([^`\n]+)`/g)) {
      for (const w of words(span[1]!)) {
        if (!met.has(w)) met.set(w, partsToMeet(w) ?? []);
        for (const part of met.get(w)!) all.add(part);
      }
    }
    shownParts.set(text, (shown = all));
  }
  return words(form).flatMap((w) => partsToMeet(w) ?? [`word ${w}`]).filter((part) => !shown.has(part));
}

/** The kind of word the shortlist spreads its taught forms over: the role letter and the family of the parse. */
export function wordKind(raw: string): string {
  const word = tryParseWord(raw);
  if (!word) throw new Error(`${raw}: no word`);
  const pos = wordParts(word).find((p) => p.slot === "pos")?.letters ?? "none";
  return `${pos} ${word.family.kind}`;
}

const words = (text: string): string[] => text.split(/\s+/).map((w) => w.replace(/[.,?!]+$/, "")).filter(Boolean);

// ── The reading path ──

type PathPage = PageSections & { markdown: string };

/** The reading path as the items need it: each page's sections, a section's place on the path, and where each pattern is first shown. */
export type ReadingPath = { sectionsOf: SectionsOf; place: (section: Section) => number | undefined; firstShown: ReadonlyMap<string, number> };

/** The path of these pages, given in reading order. What a section shows is every code span of its own text, its summary and row lines included, since a reader sees those too. */
export function readingPath(pages: readonly { page: string; markdown: string }[]): ReadingPath {
  const byName = new Map<string, PathPage>(pages.map(({ page, markdown }) => [page, { ...pageSections(page, markdown), markdown }]));
  const places = new Map<Section, number>();
  const firstShown = new Map<string, number>();
  const patterns = new Map<string, string | undefined>();
  for (const page of byName.values()) {
    page.sections.forEach((section, i) => {
      const place = places.size;
      places.set(section, place);
      if (section.ignored) return;
      const own = stripFormTags(page.markdown.slice(section.offset, page.sections[i + 1]?.offset ?? page.markdown.length));
      for (const span of own.matchAll(/`([^`\n]+)`/g)) {
        for (const w of words(span[1]!)) {
          if (!patterns.has(w)) patterns.set(w, wordPattern(w));
          const pattern = patterns.get(w);
          if (pattern !== undefined && !firstShown.has(pattern)) firstShown.set(pattern, place);
        }
      }
    });
  }
  return { sectionsOf: (page) => byName.get(page), place: (section) => places.get(section), firstShown };
}

/** The site's reading path. */
export const sitePath = (): ReadingPath =>
  readingPath(pathPages().map((page) => ({ page, markdown: readFileSync(join(GRAMMAR_DIR, pageRelPath(page)), "utf8") })));

// ── Items ──

/** Why a row gives no item. */
export const NO_ITEM = {
  notAllowed: "the row is a rejection, or has no real reading",
  noWitness: "it has no teaching witness",
  offPath: "its witness stands in no section of the reading path",
  nothingNew: "an earlier section shows the pattern of every word in its witness",
  noEnglish: "the example with its new word has no English under it",
  sameWord: "another row gives the same word",
} as const;
export type NoItem = keyof typeof NO_ITEM;

/** The taught items, and how many rows gave none, by reason. */
export type Taught = { items: GuessItem[]; none: Map<NoItem, number>; rows: number };

type Row = WordRule | ConstructionRow;

/** The item a row gives, or why it gives none: the reason that got furthest. */
function rowItem(row: Row, path: ReadingPath): GuessItem | NoItem {
  if (row.status !== "allowed") return "notAllowed";
  const witnesses = teachingTexts(row.accept);
  if (witnesses.length === 0) return "noWitness";
  let why: NoItem = "offPath";
  for (const { anchor } of citedExamples(row.cite, path.sectionsOf)) {
    const [page, id] = anchor.split("#") as [string, string];
    const at = path.sectionsOf(page)!;
    const section = at.anchors.get(id)!;
    const place = path.place(section);
    if (place === undefined || section.band === undefined) continue;
    const blocks = exampleBlocks(stripFormTags(at.markdown.slice(section.offset, section.end)).replace(/<!--[\s\S]*?-->/g, ""));
    if (why === "offPath") why = "nothingNew";
    for (const witness of witnesses) {
      // A subsection's own place is later than its parent's, so a word first shown there is still this section's.
      const form = words(witness).find((w) => (path.firstShown.get(wordPattern(w) ?? "") ?? -1) >= place);
      if (form === undefined) continue;
      const block = blocks.find((b) => standsIn(witness, [b.ageben.replace(/\s+/g, " ").trim()]));
      const english = block?.free[0] && splitFreeEnglish(block.free[0].text);
      if (!block || !english) {
        why = "noEnglish";
        continue;
      }
      const sentence = block.ageben.replace(/\s+/g, " ").trim();
      return {
        // With the page's note, which says what the English leaves open: *They run. (Alazun)*.
        form, sentence, english: english.note ? `${english.sentence} (${english.note})` : english.sentence, meaning: "", spellings: [form],
        from: { kind: "taught", row: row.id, anchor, band: section.band, wordKind: wordKind(form) },
      };
    }
  }
  return why;
}

/** The taught items of some grammar files on a reading path; `glossOf` gives a form's meaning in its sentence. */
export function taughtItems(files: readonly GrammarFile[], path: ReadingPath, glossOf: (sentence: string, form: string) => string): Taught {
  const rows: Row[] = expandFiles(files).flatMap((f) => [...(f.wordRules ?? []), ...(f.constructions ?? [])]);
  const items: GuessItem[] = [];
  const none = new Map<NoItem, number>();
  const seen = new Set<string>();
  for (const row of rows) {
    let got = rowItem(row, path);
    if (typeof got !== "string" && seen.has(wordPattern(got.form)!)) got = "sameWord";
    if (typeof got === "string") {
      none.set(got, (none.get(got) ?? 0) + 1);
      continue;
    }
    seen.add(wordPattern(got.form)!);
    items.push({ ...got, meaning: glossOf(got.sentence, got.form) });
  }
  return { items, none, rows: rows.length };
}

/** The language's own taught items. */
export const siteTaughtItems = (glossOf: (sentence: string, form: string) => string): Taught => taughtItems(GRAMMAR_FILES, sitePath(), glossOf);

/** The lines that say how many rows gave an item, and how many gave none by reason. */
export const taughtLines = (t: Taught): string[] => [
  `taught forms: ${t.items.length} of ${t.rows} rows give one`,
  ...(Object.keys(NO_ITEM) as NoItem[]).filter((k) => t.none.has(k)).map((k) => `  ${t.none.get(k)}: ${NO_ITEM[k]}`),
];

