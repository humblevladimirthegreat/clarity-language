/**
 * Page contracts: each page-shape dependency code has on a grammar page, as data. A reader takes the
 * id or pattern from its contract instead of a literal (`section(markdown, lessonGap.id)`), and
 * `npm run page-readers` lists each contract on the pages it covers, with the files that import it
 * as its readers, and fails when a covered page lacks the part.
 *
 * Page keys are those of `npm run page-refs`: `claritish/x.md` for a Claritish page,
 * `cheat-sheets/x.md` for a cheat sheet, the bare filename for a stage page.
 */

/** Which pages a contract covers. A contract on every page or every stage page is listed once, in grammar-docs.md. */
export type PageSet =
  | { kind: "every page" }
  | { kind: "stage pages" }
  | { kind: "lessons"; except?: readonly string[] }
  | { kind: "cheat sheets" }
  | { kind: "pages"; pages: readonly string[] };

/** The part of a page a contract reads. */
export type PagePart = "h1" | "section" | "anchor" | "tables" | "practice" | "examples" | "marker" | "links";

/** One page-shape dependency: the pages it covers, the part code reads there, and what that part must hold. */
export type PageContract = {
  /** The pages that must have the part. */
  pages: PageSet;
  /** The kind of part code reads (title, section, table, …). */
  part: PagePart;
  /** The section or anchor id (`section`, `anchor`). */
  id?: string;
  /** The pattern the reader matches (`h1`, `practice`, `marker`, `links`). */
  pattern?: RegExp;
  /** The part's name in a read-by line when `part` and `id` do not give it (a marker's text). */
  label?: string;
  /**
   * One English line: what the page must hold. It is written into an HTML comment on the page that
   * readers also scan, so it holds no backticks, no `-->` and no marker text.
   */
  requires: string;
};

export const CLARITISH_FOLDER = "claritish";
export const CHEAT_SHEETS_FOLDER = "cheat-sheets";

/** Files in claritish/ that are not lessons. */
export const CLARITISH_NOT_LESSONS: ReadonlySet<string> = new Set(["index.md", "learn.md", "cheat-sheet.md", "flashcards.md", "editor.md"]);

/** Whether a page key is a Claritish lesson. */
export function isLessonPage(key: string): boolean {
  const prefix = `${CLARITISH_FOLDER}/`;
  return key.startsWith(prefix) && !CLARITISH_NOT_LESSONS.has(key.slice(prefix.length));
}

/** Whether `set` covers the page key. */
export function coversPage(set: PageSet, key: string): boolean {
  const stage = !key.includes("/");
  switch (set.kind) {
    case "every page":
      return true;
    case "stage pages":
      return stage;
    case "lessons":
      return isLessonPage(key) && !(set.except ?? []).includes(key.slice(CLARITISH_FOLDER.length + 1));
    case "cheat sheets":
      return key.startsWith(`${CHEAT_SHEETS_FOLDER}/`);
    case "pages":
      return set.pages.includes(key);
  }
}

// ---------------------------------------------------------------- Claritish lessons

export const lessonTitle: PageContract = {
  pages: { kind: "lessons" },
  part: "h1",
  pattern: /^#\s+(.*?)\s*(?:\{#[\w-]+\})?\s*$/m,
  requires: "the journal editor's lesson title",
};

export const lessonGap: PageContract = {
  pages: { kind: "lessons" },
  part: "section",
  id: "gap",
  requires: "a level-2 section with id gap; each italic phrase in it raises the lesson's cue or is exempt",
};

export const lessonForms: PageContract = {
  pages: { kind: "lessons" },
  part: "anchor",
  id: "forms",
  requires: "the editor's \"Learn this\" link",
};

export const lessonPracticeItems: PageContract = {
  pages: { kind: "lessons" },
  part: "practice",
  pattern: /^\*\*\d+\.\*\* (?:\*(.+?)\*|([^*\s][^(\n]*?))\s*(?:\((.+)\))?\s*\n\n::: details Show answer\n(.+)\n:::/gm,
  requires: "numbered practice items, each a bold number, an italic prompt and an optional note, then the answer in a Show answer details block",
};

/** Lessons whose tables teach a pattern, not drop-ins, so their spans need not be on the cheat sheet. */
export const lessonTables: PageContract = {
  pages: { kind: "lessons", except: ["what-a-feeling-wants.md", "feelings.md"] },
  part: "tables",
  requires: "each table row's spans are on the Claritish cheat sheet",
};

export const lessonOrder: PageContract = {
  pages: { kind: "pages", pages: [`${CLARITISH_FOLDER}/index.md`] },
  part: "links",
  pattern: /\]\(([\w-]+)\.md\)/g,
  label: "lesson links",
  requires: "the order of the links to lessons is the track's lesson order",
};

export const claritishSheetTables: PageContract = {
  pages: { kind: "pages", pages: [`${CLARITISH_FOLDER}/cheat-sheet.md`] },
  part: "tables",
  requires: "the sheet's tables are the reference set of drop-ins; flows name its sections and columns",
};

// ---------------------------------------------------------------- cheat sheets

export const cheatSheetParadigms: PageContract = {
  pages: { kind: "cheat sheets" },
  part: "tables",
  requires: "each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost",
};

// ---------------------------------------------------------------- recipe pages

export const recipeTables: PageContract = {
  pages: { kind: "pages", pages: ["say-amounts.md", "say-people-places.md", "say-questions.md", "say-reasons.md", "say-tense.md"] },
  part: "tables",
  requires: "a recipe table has an Ageben column of code-span forms and an English or Reading column, italic English, for the design search's long recipes",
};

/** The pages the English helper's prompt takes its *ways to say it* from (src/english-helper/load.ts `loadReference`). */
export const translationRecipes: PageContract = {
  pages: { kind: "pages", pages: ["english.md", ...["amounts", "people-places", "questions", "reasons", "tense"].map((job) => `say-${job}.md`)] },
  part: "tables",
  requires: "a recipe row has its English in italics and its Ageben in code spans, for the English helper's prompt",
};

// ---------------------------------------------------------------- flashcard letters

export const rootTailTables: PageContract = {
  pages: { kind: "pages", pages: ["root-tails.md"] },
  part: "tables",
  requires: "tables headed Second consonant, Last vowel and Middle vowel give each tail letter and size vowel, wording before a colon, for flashcard letter lines",
};

export const roleLetterTable: PageContract = {
  pages: { kind: "pages", pages: ["cheat-sheets/consonants.md"] },
  part: "section",
  id: "role-letters",
  requires: "a table headed Letter gives each role letter in a code span and its job, wording before a colon, for flashcard letter lines",
};

// ---------------------------------------------------------------- every page

export const pageTitle: PageContract = {
  pages: { kind: "every page" },
  part: "h1",
  pattern: /^# (.+)$/m,
  requires: "the first H1 is the page's title in the grammar map (the filename when there is none)",
};

export const stageSections: PageContract = {
  pages: { kind: "stage pages" },
  part: "section",
  pattern: /^### (.+)$/,
  label: "H3 headings",
  requires: "each H3 heading outside code fences, Practice aside, is listed as a section in the grammar map",
};

// ---------------------------------------------------------------- editor front matter

/** A page's checkpoint allowlist row (docs/meta/procedures/drill-generation.md#allowlist). Read by key (`id`). */
export const checkpointFrontMatter: PageContract = {
  pages: { kind: "every page" },
  part: "marker",
  id: "checkpoint",
  pattern: /^checkpoint:/m,
  label: "checkpoint front matter",
  requires: "the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them",
};

/** The retired pages and fragments that redirect to this page (docs/meta/grammar-docs.md#page-skeleton). Read by key. */
export const movedFromFrontMatter: PageContract = {
  pages: { kind: "every page" },
  part: "marker",
  id: "movedFrom",
  pattern: /^ {2}- from:/m,
  label: "movedFrom entries",
  requires: "each retired page or fragment that redirects here, as from, with to for the fragment it lands on",
};

// ---------------------------------------------------------------- stage pages

export const cheatSheetMarker: PageContract = {
  pages: { kind: "stage pages" },
  part: "marker",
  pattern: /<!--\s*cheat-sheet:\s*(\S+)\s*-->/g,
  label: "cheat-sheet markers",
  requires: "each marker names a sheet id and sits right before a table whose forms are on that sheet",
};

export const tableSourceMarker: PageContract = {
  pages: { kind: "stage pages" },
  part: "marker",
  pattern: /<!--\s*table-source:\s*([^>]*?)\s*-->/g,
  label: "table-source markers",
  requires: "each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data",
};

/** A generated table's opening marker (docs/meta/procedures/cheat-sheets.md#cheat-sheets): its source, then its parameters. */
export const generatedTable: PageContract = {
  pages: { kind: "stage pages" },
  part: "marker",
  pattern: /<!--\s*generated:\s*([\w-]+)((?:\s+[\w-]+=\S+)*)\s*-->/g,
  label: "generated tables",
  requires: "each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source",
};

/** The one page a single-page contract covers. */
export function onlyPage(contract: PageContract): string {
  if (contract.pages.kind !== "pages" || contract.pages.pages.length !== 1) throw new Error("onlyPage: the contract covers more than one page");
  return contract.pages.pages[0]!;
}
