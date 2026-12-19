/**
 * Helpers the realizer tests under a traded inventory share (docs/meta/testing.md#lean-tests): tables over only the
 * lexicon rows a test's texts use, and the default tables' gloss index built as setup. The realizer builds a gloss
 * index once per tables object, parsing every form of every root, about three seconds over the whole lexicon; a test
 * that trades an inventory needs only its own texts' roots, so it builds its traded tables over those.
 */
import type { FormInventory } from "./inventory.js";
import { parseCompoundCsv, type CompoundRow } from "../lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv, type OverlayRow, type PublishedRow } from "../lexicon-search.js";
import { createClassifyTablesFromRows, lexiconContentRoots, type ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex } from "../parse/gloss-inverse.js";
import { parseWithTables } from "../parse/parse-core.js";
import { parseWord, type WordParser } from "../parse/word.js";
import { readData } from "../repo-paths.js";

let rows: { published: PublishedRow[]; overlays: OverlayRow[]; compounds: CompoundRow[] } | undefined;

/** The lexicon's rows, parsed once per process. */
function lexiconRows() {
  rows ??= {
    published: parsePublishedCsv(readData("lexicon-published.csv")),
    overlays: parseOverlayCsv(readData("lexicon-overlays.csv")),
    compounds: parseCompoundCsv(readData("lexicon-compounds.csv")),
  };
  return rows;
}

/** The roots the words of `texts` name, read under the default spelling. */
function rootsOf(texts: readonly string[]): Set<string> {
  const words = texts.flatMap((text) => text.split(/[\s.]+/).filter(Boolean));
  return new Set(words.flatMap((word) => lexiconContentRoots(parseWord(word))));
}

/** The published and compound rows of the roots `texts` name, a compound's first root too: the lexicon a test over those texts reads. */
export function rowsOver(texts: readonly string[]): { published: PublishedRow[]; compounds: CompoundRow[] } {
  const roots = rootsOf(texts);
  const { published, compounds } = lexiconRows();
  const kept = compounds.filter((row) => roots.has(row.stem));
  for (const row of kept) roots.add(row.left);
  return { published: published.filter((row) => roots.has(row.root)), compounds: kept };
}

/**
 * Tables over the lexicon rows of `texts` (rowsOver), every overlay row unless `overlays` gives them, and `inventory`,
 * with `wordParser` when the inventory spells words otherwise than the default.
 */
export function tablesOver(
  texts: readonly string[],
  inventory: FormInventory,
  { overlays, wordParser }: { overlays?: OverlayRow[]; wordParser?: WordParser } = {},
): ClassifyTables {
  const { published, compounds } = rowsOver(texts);
  return createClassifyTablesFromRows(published, overlays ?? lexiconRows().overlays, compounds, inventory, wordParser);
}

/**
 * Builds the sentence parser and the default tables' gloss index, once per process. A file that realizes under the
 * default tables registers `before(warmRealizer)` at its top level, so a shard pays the build once, as setup
 * (docs/meta/testing.md#test-hooks).
 */
export function warmRealizer(): void {
  const tables = loadDefaultTables();
  parseWithTables("zazozon vowurol.", tables);
  bareGlossIndex(tables);
}
