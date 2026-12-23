/** The git scenes of `forms-drill-last.ts` (`git-scene.ts`): a drill's inputs over commits and over uncommitted changes. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { type DrillInputs, drillInputs } from "../forms-drill-last.ts";
import { defineScenes, must, type SceneContext } from "../git-scene.ts";

const BASELINE = "src/forms/drill-baseline.json";
const repo = { files: { "src/a.ts": "a\n", "data/b.csv": "b\n", "docs/grammar/c.md": "c\n", "docs/other.md": "o\n", [BASELINE]: "{}\n" } };

const inputsOf = (c: SceneContext): DrillInputs => drillInputs(c.root, ["src", "data", "docs/grammar"], BASELINE, c.clean.git);

function write(c: SceneContext, files: Readonly<Record<string, string>>): void {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(c.root, path), text);
}

function commit(c: SceneContext, files: Readonly<Record<string, string>>): void {
  write(c, files);
  must(c.git(c.root, "commit", "-q", "--all", "-m", "change"));
}

export const SCENES = defineScenes("forms-drill-last", {
  /** The inputs at first, after a commit of another doc and the baseline, and after a commit of an input. */
  commits: {
    repo,
    run: (c) => {
      const first = inputsOf(c);
      commit(c, { "docs/other.md": "new\n", [BASELINE]: "{ }\n" });
      const outside = inputsOf(c);
      commit(c, { "docs/grammar/c.md": "new\n" });
      return { first, outside, input: inputsOf(c) };
    },
  },
  /** The inputs with the baseline and another doc edited, then with an untracked input too. */
  uncommitted: {
    repo,
    run: (c) => {
      write(c, { [BASELINE]: "{ }\n", "docs/other.md": "new\n" });
      const baseline = inputsOf(c);
      write(c, { "src/new.ts": "n\n" });
      return { baseline, untracked: inputsOf(c) };
    },
  },
});
