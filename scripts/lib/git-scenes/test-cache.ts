/**
 * The git scenes of `readTree` in `test-cache.ts` (`git-scene.ts`): one checkout per kind of change git can report, each
 * run giving the tree the caches key by beside the files on disk, which no line of git's output has touched.
 */
import { lstatSync, readdirSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import { defineScenes, type Scene, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { blobHash, readTree } from "../test-cache.ts";

/** The committed files, in git's order: `a.md` first, a name with a space, one that opens with one, one with an accent. */
const FILES = { " lead.md": "l\n", "a.md": "a\n", "b.md": "b\n", "d/c.md": "c\n", "sp ace.md": "s\n", "z\u00e9.md": "z\n" };

/** The blob hash of every file under `root` but `.git`, read from the disk alone. */
function onDisk(root: string): Record<string, string> {
  const files: Record<string, string> = {};
  for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    const path = join(root, name);
    const stat = lstatSync(path);
    if (name === ".git" || name.startsWith(".git/") || stat.isDirectory()) continue;
    files[relative(root, path)] = blobHash(stat.isSymbolicLink() ? readlinkSync(path) : readFileSync(path));
  }
  return files;
}

/** What a kind of change does: `git`, run when recording, and `disk`, run again under replay. */
type Change = { git?: (s: SceneSetup) => void; disk?: (root: string) => void };

const write = (root: string, path: string, text = "new\n"): void => writeFileSync(join(root, path), text);

/** A merge both sides of which changed `a.md`, each to a text, or to nothing. */
const conflict = (ours: string | null, theirs: string | null): Change => ({
  git: (s) => {
    const side = (text: string | null): void => {
      if (text === null) s.git("rm", "-q", "a.md");
      else s.write({ "a.md": text });
      s.git("commit", "-qam", "side");
    };
    s.git("switch", "-q", "-c", "theirs");
    side(theirs);
    s.git("switch", "-q", "main");
    side(ours);
    try {
      s.git("merge", "theirs");
      // fallback: a merge that stops on the conflict is the scene, and the check below throws on any other failure
    } catch {}
    if (s.git("ls-files", "-u", "--", "a.md") === "") throw new Error("the merge left no conflict in a.md");
  },
});

const CHANGES = {
  none: {},
  editedFirst: { disk: (root) => write(root, " lead.md") },
  editedSecond: { disk: (root) => write(root, "a.md") },
  editedAll: { disk: (root) => Object.keys(FILES).forEach((path) => write(root, path)) },
  staged: { git: (s) => (s.write({ "a.md": "new\n" }), void s.git("add", "a.md")) },
  stagedThenEdited: { git: (s) => (s.write({ "a.md": "new\n" }), void s.git("add", "a.md")), disk: (root) => write(root, "a.md", "newer\n") },
  untracked: { disk: (root) => (write(root, "d/new.md"), write(root, "new one.md")) },
  deleted: { disk: (root) => rmSync(join(root, "a.md")) },
  deletedStaged: { git: (s) => void s.git("rm", "-q", "a.md") },
  deletedThenRewritten: { git: (s) => void s.git("rm", "-q", "a.md"), disk: (root) => write(root, "a.md") },
  untrackedAgain: { git: (s) => void s.git("rm", "-q", "--cached", "a.md") },
  renamed: { git: (s) => void s.git("mv", "a.md", "c.md") },
  renamedThenEdited: { git: (s) => void s.git("mv", "a.md", "c.md"), disk: (root) => write(root, "c.md") },
  renamedNameReused: { git: (s) => void s.git("mv", "a.md", "c.md"), disk: (root) => write(root, "a.md") },
  renamedThenDeleted: { git: (s) => void s.git("mv", "a.md", "c.md"), disk: (root) => rmSync(join(root, "c.md")) },
  /** A rename git finds in the work tree (` R`): the new name added with `-N`, the old one only gone. */
  renamedByHand: { git: (s) => (s.git("mv", "a.md", "c.md"), s.git("reset", "-q"), void s.git("add", "-N", "c.md")) },
  madeLink: { disk: (root) => (rmSync(join(root, "a.md")), symlinkSync("b.md", join(root, "a.md"))) },
  bothEdited: conflict("ours\n", "theirs\n"),
  deletedByUs: conflict(null, "theirs\n"),
  deletedByThem: conflict("ours\n", null),
} satisfies Record<string, Change>;

/** The kinds of change, by scene name. */
export const KINDS = Object.keys(CHANGES) as (keyof typeof CHANGES)[];

type Read = { tree: Record<string, string>; disk: Record<string, string> };
/** A scene whose run gives its result at once, so `replay` does too. */
type ReadScene = Omit<Scene<Read>, "run"> & { run: (c: SceneContext) => Read };

const scene = (change: Change): ReadScene => ({
  repo: { files: FILES },
  ...(change.git ? { setup: change.git } : {}),
  run: ({ root, clean }: SceneContext) => {
    change.disk?.(root);
    const read = readTree(root, clean.gitRaw);
    if ("error" in read) throw new Error(read.error);
    return { tree: Object.fromEntries(read.tree), disk: onDisk(root) };
  },
});

export const SCENES = defineScenes("test-cache", Object.fromEntries(KINDS.map((kind) => [kind, scene(CHANGES[kind])])) as Record<keyof typeof CHANGES, ReadScene>);
