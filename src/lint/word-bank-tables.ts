/**
 * Checkpoint word-bank tables as a page writes them (**Roots used here**, **New words**, **Review**),
 * and the lexicon roots a bank cell spells.
 */
import { type ClassifyTables, classify, lexiconContentRoots } from "../parse/classify.js";
import type { LexWord } from "../parse/types.js";
import { parseWord, WordParseError } from "../parse/word.js";
import type { PracticeRange } from "./practice-sections.js";

const ROOTS_CAPTION_RE = /^\*\*Roots used here/;
const NEW_WORDS_CAPTION_RE = /^\*\*New words:\*\*/;
const REVIEW_CAPTION_RE = /^\*\*Review:\*\*/;

export function isForeignPayload(family: ReturnType<typeof parseWord>["family"]): boolean {
  return family.kind === "foreign" || (family.kind === "writingSpan" && family.bracket === "<");
}

export function foreignPayload(family: ReturnType<typeof parseWord>["family"]): string | null {
  if (family.kind === "foreign" || family.kind === "writingSpan") return family.payload;
  return null;
}

export type BankRow = {
  lineIndex: number;
  english: string | null;
  ageben: string | null;
  sameEnglish: string | null;
  sameAgeben: string | null;
  /** The Cue cell as written; null when the table has no Cue column. */
  cue: string | null;
};

export type BankTable = { rows: BankRow[]; header: string[]; caption: number; end: number };

export function findRootsTable(lines: string[], start: number, end: number): BankTable | null {
  const table = findBankTable(lines, start, end, ROOTS_CAPTION_RE);
  return table && hasColumns(table.header) ? table : null;
}

/**
 * The first table under a caption matching `captionRe` in `[start, end)`. Rows are read only
 * when the header has English and Ageben columns; `header` is always returned.
 */
export function findBankTable(lines: readonly string[], start: number, end: number, captionRe: RegExp): BankTable | null {
  let caption = -1;
  for (let i = start; i < end; i++) {
    if (captionRe.test(lines[i]!)) {
      caption = i;
      break;
    }
  }
  if (caption < 0) return null;

  let headerIndex = -1;
  for (let i = caption; i < end && i < caption + 6; i++) {
    if (isTableRow(lines[i]!)) {
      headerIndex = i;
      break;
    }
  }
  if (headerIndex < 0) return null;

  const header = splitRow(lines[headerIndex]!);
  const englishCol = header.findIndex((h) => /^english$/i.test(h));
  const agebenCol = header.findIndex((h) => /^ageben$/i.test(h));
  const sameCol = header.findIndex((h) => /^same root as$/i.test(h));
  const cueCol = header.findIndex((h) => /^cue$/i.test(h));

  let i = headerIndex + 1;
  if (i < end && isDividerRow(lines[i]!)) i += 1;
  const rows: BankRow[] = [];
  while (i < end && isTableRow(lines[i]!) && !isDividerRow(lines[i]!)) {
    if (englishCol >= 0 && agebenCol >= 0) {
      const cells = splitRow(lines[i]!);
      const same = sameCol >= 0 ? parseSameRoot(cells[sameCol] ?? "") : { ageben: null, english: null };
      rows.push({
        lineIndex: i,
        english: firstItalic(cells[englishCol] ?? ""),
        ageben: firstAgeben(cells[agebenCol] ?? ""),
        sameEnglish: same.english,
        sameAgeben: same.ageben,
        cue: cueCol >= 0 ? (cells[cueCol] ?? "").trim() : null,
      });
    }
    i += 1;
  }
  return { rows, header, caption, end: i };
}

function hasColumns(header: readonly string[]): boolean {
  return header.some((h) => /^english$/i.test(h)) && header.some((h) => /^ageben$/i.test(h));
}

/** The bank of a converted checkpoint: **New words** and **Review**, above the first `####`. */
export type PracticeBank = {
  newWords: BankTable | null;
  review: BankTable | null;
  /** Line index of a leftover **Roots used here** caption, if any. */
  legacyCaption: number | null;
  /** Line index of the first `####` (the drills), or the range end. */
  drillStart: number;
};

export function practiceBank(lines: readonly string[], range: PracticeRange): PracticeBank {
  const drillStart = drillStartOf(lines, range);
  const legacy = findBankTable(lines, range.start, drillStart, ROOTS_CAPTION_RE);
  return {
    newWords: findBankTable(lines, range.start, drillStart, NEW_WORDS_CAPTION_RE),
    review: findBankTable(lines, range.start, drillStart, REVIEW_CAPTION_RE),
    legacyCaption: legacy ? legacy.caption : null,
    drillStart,
  };
}

/** Rows of both groups, **New words** first. */
export function bankRows(bank: PracticeBank): BankRow[] {
  return [...(bank.newWords?.rows ?? []), ...(bank.review?.rows ?? [])];
}

export function drillStartOf(lines: readonly string[], range: PracticeRange): number {
  for (let i = range.start + 1; i < range.end; i++) {
    if (/^#### /.test(lines[i]!)) return i;
  }
  return range.end;
}

function parseSameRoot(cell: string): { ageben: string | null; english: string | null } {
  return { ageben: firstAgeben(cell), english: firstItalic(cell) };
}

function firstItalic(cell: string): string | null {
  const m = cell.match(/\*([^*]+)\*/);
  return m ? m[1]!.trim() : null;
}

function firstAgeben(cell: string): string | null {
  const code = cell.match(/`([^`]+)`/);
  if (code) return decodeEntities(code[1]!.trim());
  const html = cell.match(/<code>([^<]+)<\/code>/i);
  if (html) return decodeEntities(html[1]!.trim());
  return null;
}

export function decodeEntities(text: string): string {
  return text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function isTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.includes("|", 1);
}

function isDividerRow(line: string): boolean {
  return /^\s*\|?\s*:?-{3,}/.test(line);
}

function splitRow(line: string): string[] {
  const t = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return t.split("|").map((cell) => cell.trim());
}

/**
 * Lexicon roots a word spells (published or compound stems): a numeric prefix keeps its stem,
 * a viewpoint lateral its anchor, and a `[…]` / `{…}` / `(…)` span the words inside it.
 * `overlay` marks roots that only host a closed overlay here.
 */
export function vocabUses(word: LexWord, tables: ClassifyTables): { root: string; overlay: boolean }[] {
  const { family } = word;
  if (family.kind === "writingSpan") {
    if (family.bracket === "<") return [];
    const inner: { root: string; overlay: boolean }[] = [];
    for (const chunk of family.payload.split(/\s+/)) {
      const core = chunk.replace(/^[^a-z]+|[^a-z]+$/g, "");
      if (!core) continue;
      try {
        inner.push(...vocabUses(classify(parseWord(core, tables.wordParser), tables), tables));
      } catch (error) {
        // The span lint reports an interior that does not parse.
        if (!(error instanceof WordParseError)) throw error;
      }
    }
    return inner;
  }
  let roots = lexiconContentRoots(word);
  if (family.kind === "x" && family.xFamily === "lateral") roots = [...family.leftRoots, ...(family.rightRoots ?? [])];
  const overlay = Boolean(word.overlay || word.hostOverlay);
  return roots
    .filter((root) => tables.published.has(root) || tables.compounds.has(root))
    .map((root) => ({ root, overlay }));
}

export function bankRoots(ageben: string, tables: ClassifyTables): string[] {
  return bankUses(ageben, tables).map((use) => use.root);
}

/** Lexicon roots a bank cell spells, with `overlay` set where the cell is a closed overlay word on that root. */
export function bankUses(ageben: string, tables: ClassifyTables): { root: string; overlay: boolean }[] {
  const surface = ageben.replace(/[.,!?]+$/, "");
  try {
    const morph = parseWord(surface, tables.wordParser);
    if (isForeignPayload(morph.family)) return [];
    return vocabUses(classify(morph, tables), tables);
  } catch (error) {
    // The English check reports a bank cell that does not parse.
    if (error instanceof WordParseError) return [];
    throw error;
  }
}
