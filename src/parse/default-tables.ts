/** The classify tables read from the lexicon files in `data/`, built once per process. Node only: the site builds its own. */

import { readData } from "../repo-paths.js";
import type { CompoundRow } from "../lexicon-compounds.js";
import { type ClassifyTables, createClassifyTables } from "./classify.js";

let defaultTables: ClassifyTables | null = null;

/** The classify tables built from the published, overlay and compound lexicon files, read once and kept. */
export function loadDefaultTables(): ClassifyTables {
  if (defaultTables) return defaultTables;
  defaultTables = createClassifyTables(
    readData("lexicon-published.csv"),
    readData("lexicon-overlays.csv"),
    readData("lexicon-compounds.csv"),
  );
  return defaultTables;
}

/** Whether `root` is a dictionary root of the tree (`data/lexicon-published.csv`), as the default tables read it. */
export function isTreeRoot(root: string): boolean {
  return loadDefaultTables().published.has(root);
}

/** The tree's compound rows (`data/lexicon-compounds.csv`), as the default tables read them. */
export function treeCompounds(): Iterable<CompoundRow> {
  return loadDefaultTables().compounds.values();
}
