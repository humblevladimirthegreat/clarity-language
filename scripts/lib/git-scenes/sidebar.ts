/**
 * The git scenes of the sidebar JSON merge driver (`scripts/merge-drivers/sidebar.ts`, `git-scene.ts`): its fallback
 * to git's text merge (`textMerge`, `scripts/merge-drivers/lib.ts`) on a side that is not JSON, on three files in a
 * folder that is no repo. The sidebar fixtures live here, so the scene's hash covers them; the test imports them.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { runDriver } from "../../merge-drivers/lib.ts";
import { mergeSidebar } from "../../merge-drivers/sidebar.ts";
import { defineScenes } from "../git-scene.ts";

type Item = { text: string; link: string };
type Unit = { text: string; items: Item[] };
type Sidebar = { orientation: Item[]; beginnerUnits: Unit[]; intermediateUnits: Unit[]; advancedUnits: Unit[]; claritishLessons: Item[]; recipePages: Item[] };

/** An item named `name`, a unit of such items, a sidebar of units, and its file's text: shared with the test. */
export const item = (name: string): Item => ({ text: name.toUpperCase(), link: `/${name}` });
export const unit = (text: string, ...items: string[]): Unit => ({ text, items: items.map(item) });
export const sidebar = (beginner: Unit[], intermediate: Unit[] = [unit("Middle", "m1")]): Sidebar => ({
  orientation: [{ text: "Why Ageben", link: "/" }],
  beginnerUnits: beginner,
  intermediateUnits: intermediate,
  advancedUnits: [],
  claritishLessons: [item("lesson")],
  recipePages: [],
});
export const text = (data: Sidebar): string => `${JSON.stringify(data, null, 2)}\n`;
/** The base each test merges onto. */
export const BASE = sidebar([unit("First words", "phonology", "words", "sentences"), unit("Second", "s1", "s2")]);

/** The side the fallback scene's ours holds: the base with a line that is not JSON. */
export const NOT_JSON = `${text(BASE)}not json\n`;

/** Runs `fn` with `root` as the process's folder, where the text merge runs git, so the recording names no checkout. */
function inFolder<T>(root: string, fn: () => T): T {
  const from = process.cwd();
  process.chdir(root);
  try {
    return fn();
  } finally {
    process.chdir(from);
  }
}

export const SCENES = defineScenes("sidebar", {
  /** The driver on an ours that is not JSON: mergeSidebar gives up, and git's text merge takes ours' change. */
  fallback: {
    repo: null,
    run: ({ root, gitRaw }) => {
      const [o, a, b] = ["O", "A", "B"].map((name) => join(root, name)) as [string, string, string];
      writeFileSync(o, text(BASE));
      writeFileSync(a, NOT_JSON);
      writeFileSync(b, text(BASE));
      return { status: inFolder(root, () => runDriver("sidebar", [o, a, b], mergeSidebar, gitRaw)), text: readFileSync(a, "utf8") };
    },
  },
});
