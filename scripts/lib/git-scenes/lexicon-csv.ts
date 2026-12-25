/**
 * The git scenes of the lexicon CSV merge driver (`scripts/merge-drivers/lexicon-csv.ts`, `git-scene.ts`): its fallback,
 * git's text merge (`textMerge`, `scripts/merge-drivers/lib.ts`), on three files in a folder that is no repo.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { mergeLexicon } from "../../merge-drivers/lexicon-csv.ts";
import { runDriver, textMerge } from "../../merge-drivers/lib.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";

/** A lexicon CSV's header, a row of it, a whole file, and the base each test merges onto: shared with the test. */
export const HEADER = "emoji,concrete,root,kind,shape,size,onset,abstract,event,mnemonic,english_by_pos,english_aliases,core";
export const row = (root: string, concrete: string, core = "") => `😀,${concrete},${root},mind,holds,,g,${concrete} sense,none,"${concrete}, a mnemonic",,,${core}`;
export const csv = (...rows: string[]) => [HEADER, ...rows].join("\n") + "\n";
export const BASE = csv(row("agebe", "glasses"), row("ugoma", "grin"), row("babe", "ball"));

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

/** The base of each text merge: five lines, so a change to the first and one to the last do not touch. */
const TEXT_BASE = "1\n2\n3\n4\n5\n";

/** Writes base, ours and theirs to `O`, `A` and `B` in `root`, runs `textMerge` on them from `root`, and reads `A` after it. */
function merge(root: string, git: GitRun, ours: string, theirs: string) {
  const [o, a, b] = ["O", "A", "B"].map((name) => join(root, name)) as [string, string, string];
  writeFileSync(o, TEXT_BASE);
  writeFileSync(a, ours);
  writeFileSync(b, theirs);
  const calls: string[] = [];
  const result = inFolder(root, () =>
    textMerge(o, a, b, (cwd, ...args) => {
      calls.push(args.join(" "));
      return git(cwd, ...args);
    }),
  );
  return { result, calls, ours: readFileSync(a, "utf8") };
}

export const SCENES = defineScenes("lexicon-csv", {
  /** Ours and theirs change the first line differently: `git merge-file` conflicts. */
  conflict: { repo: null, run: ({ root, gitRaw }) => merge(root, gitRaw, "1 ours\n2\n3\n4\n5\n", "1 theirs\n2\n3\n4\n5\n") },
  /** Ours changes the first line and theirs the last: `git merge-file` merges them. */
  clean: { repo: null, run: ({ root, gitRaw }) => merge(root, gitRaw, "1 ours\n2\n3\n4\n5\n", "1\n2\n3\n4\n5 theirs\n") },
  /** The driver on a header ours changed: mergeLexicon gives up, and git's text merge takes ours' change. */
  fallback: {
    repo: null,
    run: ({ root, gitRaw }) => {
      const [o, a, b] = ["O", "A", "B"].map((name) => join(root, name)) as [string, string, string];
      writeFileSync(o, BASE);
      writeFileSync(a, BASE.replace("core", "core2"));
      writeFileSync(b, BASE);
      return { status: inFolder(root, () => runDriver("lexicon-csv", [o, a, b], mergeLexicon, gitRaw)), text: readFileSync(a, "utf8") };
    },
  },
});
